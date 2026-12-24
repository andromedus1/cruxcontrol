import { expect, test } from '@playwright/test';

test.use({ hasTouch: true });

for (const [width, height] of [[600, 960], [960, 600]] as const) {
  test(`scrolls over the fitted editor and beside a zoomed board at ${width}×${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.getByRole('button', { name: 'Create climb' }).click();
    const board = page.locator('.route-editor__board .board-renderer__viewport');
    const selected = board.locator('[data-assignment]:not([data-assignment="none"])');
    const touch = await page.context().newCDPSession(page);
    const title = page.getByLabel('Board zoom', { exact: true });
    async function center() {
      await board.evaluate(el => el.scrollIntoView({ block: 'center' }));
      const box = (await board.boundingBox())!;
      return { ...box, cx: box.x + box.width / 2, cy: height * 0.45 };
    }
    async function drag(x: number, y: number, pinch = false, direction = 1) {
      for (let i = 0; i <= 8; i++) {
        const d = i * 12;
        await touch.send('Input.dispatchTouchEvent', {
          type: i === 0 ? 'touchStart' : 'touchMove',
          touchPoints: pinch ? [{ x: x - 50 - d, y }, { x: x + 50 + d, y }] : [{ x, y: y + d * direction }],
        });
      }
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
    // A tap during a native fling stops the fling. Wait for the actual scroll
    // to finish before measuring the target for the next gesture.
    async function waitForRest() {
      await page.evaluate(() => new Promise<void>(resolve => {
        let last = window.scrollY;
        let still = 0;
        function measure() {
          still = window.scrollY === last ? still + 1 : 0;
          last = window.scrollY;
          if (still >= 6) resolve();
          else requestAnimationFrame(measure);
        }
        requestAnimationFrame(measure);
      }));
    }
    const pageY = () => page.evaluate(() => window.scrollY);
    const fit = await center();
    const before = await pageY();
    await drag(fit.cx, fit.cy);
    await expect.poll(pageY).toBeLessThan(before - 30);
    await waitForRest();
    const after = await pageY();
    await drag(fit.cx, fit.cy + 96, false, -1);
    await expect.poll(pageY).toBeGreaterThan(after + 30);
    await waitForRest();
    await expect(selected).toHaveCount(0);
    const hold = page.getByRole('button', { name: /^Hold 1, Unselected/ });
    await hold.evaluate(el => el.scrollIntoView({ block: 'center' }));
    const box = (await hold.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
    await expect(selected).toHaveCount(1);

    const start = await center();
    await drag(start.cx, start.cy, true);
    await expect(title).not.toHaveText('100%');
    const zoom = await center();
    expect(zoom.height).toBeCloseTo(fit.height, 0);
    expect(zoom.x).toBeGreaterThanOrEqual(28);
    expect(width - zoom.x - zoom.width).toBeGreaterThanOrEqual(28);
    const top = await pageY();
    await board.evaluate(el => { el.scrollTop = 180; });
    await drag(zoom.cx, zoom.cy);
    expect(await board.evaluate(el => el.scrollTop)).toBeLessThan(150);
    expect(await pageY()).toBe(top);
    for (const x of [zoom.x - 18, zoom.x + zoom.width + 18]) {
      const edge = await center();
      const from = await pageY();
      await drag(x, edge.cy);
      await expect.poll(pageY).toBeLessThan(from - 30);
      await waitForRest();
    }
    await expect(selected).toHaveCount(1);
    await page.getByRole('button', { name: 'Fit', exact: true }).click();
    await expect(title).toHaveText('100%');
  });
}
