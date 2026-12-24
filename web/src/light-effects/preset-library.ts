import { lightEffectGroupId, type SpatialEffectKind, type SpatialLightEffectGroup, type SpatialRecipe } from '../board-renderer/types';
import { apiLevel3Color } from '../domain/boards/colors';

export interface SpatialPreset { readonly kind: SpatialEffectKind; readonly label: string; readonly footprint: number; readonly palette: readonly number[]; readonly periodMs: number; readonly recipe: SpatialRecipe }

export const SPATIAL_PRESETS: readonly SpatialPreset[] = Object.freeze([
  { kind: 'ocean-tide', label: 'Ocean tide', footprint: 12, palette: [0x16, 0x2b, 0x3e, 0xbf, 0xe8], periodMs: 120_000, recipe: { kind: 'ocean-tide', direction: 'in', foam: 0.25 } },
  { kind: 'tie-dye-spiral', label: 'Tie-dye spiral', footprint: 12, palette: [0xe0, 0xf0, 0x1f, 0x1b, 0x83, 0xc3], periodMs: 120_000, recipe: { kind: 'tie-dye-spiral', direction: 'clockwise', arms: 3 } },
  { kind: 'matrix-rain', label: 'Matrix rain', footprint: 10, palette: [0x04, 0x0c, 0x1c], periodMs: 90_000, recipe: { kind: 'matrix-rain', direction: 'down', columns: 3 } },
  { kind: 'snake', label: 'Snake', footprint: 7, palette: [0x1c, 0x18], periodMs: 150_000, recipe: { kind: 'snake', direction: 'forward', bodyLength: 7, grow: true } },
  { kind: 'beach-ball', label: 'Beach ball', footprint: 4, palette: [0xfc, 0xe3, 0x1f], periodMs: 90_000, recipe: { kind: 'beach-ball', velocityX: 1, velocityY: 0.73, size: 4 } },
  { kind: 'pac-man', label: 'Pac-Man', footprint: 7, palette: [0xfc, 0x83], periodMs: 150_000, recipe: { kind: 'pac-man', direction: 'forward', mouthBeat: 2 } },
  { kind: 'pong', label: 'Pong', footprint: 6, palette: [0xff, 0x1b], periodMs: 90_000, recipe: { kind: 'pong', direction: 'forward', paddleSize: 2 } },
  { kind: 'bird-flock', label: 'Bird flock', footprint: 8, palette: [0xbf, 0x6f], periodMs: 120_000, recipe: { kind: 'bird-flock', direction: 'left', quietFraction: 0.35 } },
  { kind: 'frogger', label: 'Frogger', footprint: 10, palette: [0x1c, 0xc0, 0xa0], periodMs: 120_000, recipe: { kind: 'frogger', lanes: 4 } },
  { kind: 'pentagram', label: 'Fading pentagram', footprint: 20, palette: [0x20, 0xc0], periodMs: 120_000, recipe: { kind: 'pentagram', fadeRate: 1 } },
  { kind: 'bumblebee', label: 'Curious bumblebee', footprint: 5, palette: [0xfc, 0x1b], periodMs: 120_000, recipe: { kind: 'bumblebee', hoverFraction: 0.4 } },
  { kind: 'fireflies', label: 'Fireflies', footprint: 8, palette: [0xbc], periodMs: 120_000, recipe: { kind: 'fireflies' } },
  { kind: 'shooting-stars', label: 'Shooting stars', footprint: 6, palette: [0x97], periodMs: 120_000, recipe: { kind: 'shooting-stars' } },
  { kind: 'jellyfish', label: 'Jellyfish', footprint: 9, palette: [0xd3], periodMs: 120_000, recipe: { kind: 'jellyfish' } },
  { kind: 'embers', label: 'Embers', footprint: 10, palette: [0xf5], periodMs: 120_000, recipe: { kind: 'embers' } },
  { kind: 'twin-satellites', label: 'Twin satellites', footprint: 6, palette: [0x1f, 0xe3], periodMs: 120_000, recipe: { kind: 'twin-satellites' } },
  { kind: 'snow-flurry', label: 'Snow flurry', footprint: 8, palette: [0xff, 0x9f], periodMs: 120_000, recipe: { kind: 'snow-flurry' } },
  { kind: 'radar-sweep', label: 'Radar sweep', footprint: 6, palette: [0x1c, 0xff], periodMs: 120_000, recipe: { kind: 'radar-sweep' } },
  { kind: 'candlelight', label: 'Candlelight', footprint: 9, palette: [0xf0, 0xfc, 0xf6], periodMs: 120_000, recipe: { kind: 'candlelight' } },
]);

export function createSpatialPreset(kind: SpatialEffectKind, seed = Date.now()): SpatialLightEffectGroup {
  const preset = SPATIAL_PRESETS.find((candidate) => candidate.kind === kind);
  if (!preset) throw new RangeError(`Unknown spatial preset ${kind}`);
  return Object.freeze({
    model: 'spatial', id: lightEffectGroupId(`effect-${crypto.randomUUID()}`), recipeVersion: 2,
    recipe: Object.freeze({ ...preset.recipe }), seed: Math.trunc(seed),
    palette: Object.freeze(preset.palette.map(apiLevel3Color)), periodMs: preset.periodMs,
    intensity: 1, footprint: preset.footprint,
    target: Object.freeze({ scope: 'unused' as const, include: Object.freeze([]), exclude: Object.freeze([]) }),
  });
}

/** Upgrade a saved v1 recipe without changing any authored controls or identity. */
export function upgradeSpatialPreset(group: SpatialLightEffectGroup): SpatialLightEffectGroup {
  if (group.recipeVersion === 2) return group;
  const preset = SPATIAL_PRESETS.find(({ kind }) => kind === group.recipe.kind);
  const periodMs = Math.max(group.periodMs, preset?.periodMs ?? group.periodMs);
  return Object.freeze({ ...group, recipeVersion: 2 as const, periodMs });
}
