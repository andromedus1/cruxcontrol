import { expect, it } from 'vitest';
import { activeInstallationId, createAppInstallationRegistry } from '../app/installations.ts';
import { encodeApiLevel2Packets, quantizeApiLevel3ColorForApiLevel2 } from '../board-control/api-level-2-codec.ts';
import { decodePortablePlaylist } from './portable-codec.ts';
import { planPlaylistImport } from './portable-import.ts';
import { wallArt } from './wall-art.ts';

const installation = createAppInstallationRegistry().require(activeInstallationId);
const leds = new Map(installation.definition.placements.map(p => [p.id, p.native.ledPosition]));

it.each(wallArt)('$title is an importable eight-picture Fullride collection', async pack => {
  const decoded = decodePortablePlaylist(JSON.parse((await pack.load()).default));
  const plan = planPlaylistImport(decoded, installation);
  expect(plan.localCopyCount).toEqual(8);
  expect(plan.providerReferenceCount).toEqual(0);
  expect(decoded.playlist.name).toEqual(pack.title + ' • Images');
  for (const entry of decoded.playlist.entries) {
    if (entry.kind !== 'local-snapshot') throw Error('Expected a local snapshot');
    const picture = entry.snapshot;
    expect(picture.status).toBe('finished');
    expect(picture.effectGroups).toEqual([]);
    expect(picture.assignments.length).toBeGreaterThan(0);
    const scene = picture.assignments.map(({ placementId, appearance }) => {
      if (appearance.kind !== 'custom') throw Error('Expected a decorative color');
      const ledPosition = leds.get(placementId);
      if (ledPosition == null) throw Error('Unknown LED');
      expect(quantizeApiLevel3ColorForApiLevel2(appearance.color)).toBeGreaterThan(0);
      return { ledPosition, color: appearance.color };
    });
    expect(encodeApiLevel2Packets(scene)).toHaveLength(1);
  }
});
