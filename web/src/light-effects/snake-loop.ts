import type { PreparedSpatialGeometry, SpatialPoint } from './spatial-geometry';

// Grow a simple grid cycle by replacing an edge with the other three sides
// of an unused square. Neither the tail nor the closing step needs to reverse.
export function snakeLoop(
  geometry: PreparedSpatialGeometry,
  eligible: readonly SpatialPoint[],
  frames: number,
  seed: number,
): readonly SpatialPoint[] {
  if (!eligible.length) return [];
  const pool = new Set(eligible);
  const neighbors = (point: SpatialPoint) => geometry.neighbors.get(point.id) ?? [];
  let longest = [eligible[0]!];
  // Try several starting edges so blocked corners don't trap the whole effect.
  for (let attempt = 0; attempt < Math.min(eligible.length, 12); attempt++) {
    const start = eligible[(Math.abs(seed % eligible.length) + attempt * 17) % eligible.length]!;
    const next = neighbors(start).find((point) => pool.has(point));
    if (!next || frames < 4) continue;
    const ring = [start, next];
    const used = new Set(ring);
    let cursor = 0;
    let misses = 0;
    while (ring.length + 2 <= frames && misses < ring.length) {
      const a = ring[cursor]!;
      const b = ring[(cursor + 1) % ring.length]!;
      let extended = false;
      for (const c of neighbors(a)) {
        if (used.has(c) || !pool.has(c)) continue;
        const d = neighbors(b).find((p) => !used.has(p) && pool.has(p) && neighbors(c).includes(p));
        if (!d) continue;
        ring.splice(cursor + 1, 0, c, d);
        used.add(c);
        used.add(d);
        extended = true;
        break;
      }
      misses = extended ? 0 : misses + 1;
      cursor = (cursor + 1) % ring.length;
    }
    if (ring.length >= 4 && ring.length > longest.length) longest = ring;
    if (longest.length >= frames - 1) break;
  }
  return longest;
}

// A food hold stays put until the head reaches it. At maximum length the
// snake uses the entire reserve. Shed one tail segment per step before wrapping.
export function snakeGrowth(step: number, circuit: number, limit: number) {
  const maximum = Math.min(limit, Math.floor(circuit / 2));
  const initial = Math.min(3, Math.max(1, maximum - 1));
  const meals = maximum - initial;
  const stride = Math.max(1, Math.floor((circuit - meals) / (meals + 1)));
  // Put the first meal close enough to see a bite soon after starting.
  const first = Math.min(6, stride);
  const eaten = step < first ? 0 : Math.min(meals, 1 + Math.floor((step - first) / stride));
  return {
    length: Math.min(initial + eaten, initial + circuit - step),
    food: eaten < meals ? first + eaten * stride : null,
  };
}
