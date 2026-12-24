import { describe, expect, it } from 'vitest';
import { kilterFullride7x10Definition as definition } from '../domain/boards/definitions/kilter-fullride-7x10';
import { createSpatialPreset } from './preset-library';
import { prepareSpatialGeometry } from './spatial-geometry';
import { renderSpatialGroup } from './spatial-frame';
import { snakeGrowth, snakeLoop } from './snake-loop';

const geometry = prepareSpatialGeometry(definition);

describe('Snake loop', () => {
  it('visits distinct eligible holds around a closed path, even with route obstacles', () => {
    const pool = geometry.points.filter((_, i) => i % 19 !== 0);
    for (const seed of [0, 17, 129, -17, 5201]) {
      const path = snakeLoop(geometry, pool, 300, seed);
      expect(path.length).toBeGreaterThan(50);
      expect(new Set(path).size).toBe(path.length);
      path.forEach((point, index) => {
        expect(pool.includes(point)).toBe(true);
        expect(geometry.neighbors.get(point.id)).toContain(path[(index + 1) % path.length]);
      });
    }
  });

  it('holds a single light instead of reversing on an isolated line', () => {
    const line = geometry.points.filter(point => point.y === geometry.points[0]!.y);
    expect(snakeLoop(geometry, line, 300, 0)).toHaveLength(1);
    expect(snakeLoop(geometry, [], 300, 0)).toEqual([]);
  });

  it('keeps the meal ahead of the head and the total within each reserve', () => {
    for (let limit = 1; limit <= 20; limit++) {
      for (let circuit = 4; circuit <= 164; circuit += 2) {
        let prior = snakeGrowth(0, circuit, limit);
        for (let i = 0; i < circuit; i++) {
          const { length, food } = snakeGrowth(i, circuit, limit);
          if (length + Number(food !== null) > limit) throw Error('Exceeded reserve');
          if (food !== null && (food <= i || food >= circuit)) throw Error('Food off path');
          if (prior.food === i && length !== prior.length + 1) throw Error('Missed meal');
          if (prior.food !== i && food !== prior.food) throw Error('Food moved before contact');
          prior = { length, food };
        }
      }
    }
  });

  it.each(['forward', 'reverse'] as const)('eats four stationary lights going %s', direction => {
    const group = { ...createSpatialPreset('snake', 42),
      recipe: { kind: 'snake' as const, bodyLength: 7, direction, grow: true } };
    const assignments = [{ placementId: definition.placements[1]!.id,
      appearance: { kind: 'role' as const, role: 'start' as const } }];
    const at = (frame: number) => renderSpatialGroup(definition, assignments, group, frame * 500);
    let length = 3;
    let food = at(0).at(-1)!.placementId;
    for (let frame = 0; frame < 300; frame++) {
      const ids = at(frame).map(light => light.placementId);
      expect(ids).not.toContain(assignments[0]!.placementId);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeLessThanOrEqual(7);
      if (length === 7) continue;
      if (ids[0] === food) {
        length++;
        if (length < 7) food = ids.at(-1)!;
      }
      expect(ids).toHaveLength(length + Number(length < 7));
      if (length < 7) expect(ids.at(-1)).toBe(food);
    }
    expect(length).toBe(7);
    expect(at(300)).toEqual(at(0));
  });
});
