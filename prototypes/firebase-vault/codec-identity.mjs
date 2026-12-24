// Source fingerprint only. The gateway build verifies this list against esbuild's graph.
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { PROJECT_ID, FUNCTION_NAME, FUNCTION_OPTIONS } from './gateway/settings.mjs';

export const codecFiles = [
  'board-renderer/types.ts',
  'domain/boards/colors.ts', 'domain/boards/identity.ts',
  'drafts/codec.ts', 'drafts/errors.ts', 'drafts/types.ts',
  'installations/contracts.ts', 'library-backup/codec.ts',
  'playlists/codec.ts', 'playlists/errors.ts', 'playlists/types.ts',
];

export async function codecIdentity() {
  const hash = createHash('sha256');
  for (const file of codecFiles) {
    const source = await readFile(new URL('../../web/src/' + file, import.meta.url), 'utf8');
    hash.update(file).update('\0').update(source.replaceAll('\r\n', '\n')).update('\0');
  }
  return hash.digest('hex');
}

export async function compareLiveCodec(request = fetch) {
  const expected = await codecIdentity();
  const url = `https://${FUNCTION_OPTIONS.region}-${PROJECT_ID}.cloudfunctions.net/${FUNCTION_NAME}/library-v1/snapshots`;
  // A 401 exposes only the build identity, without accessing any owner's records.
  const response = await request(url, { redirect: 'error', credentials: 'omit', signal: AbortSignal.timeout(10000) });
  await response.body?.cancel();
  if (response.status !== 401) throw new Error('Unexpected gateway status ' + response.status);
  const observed = response.headers.get('x-cruxcontrol-codec');
  return { expected, status: !observed ? 'unreported' : observed === expected ? 'match' : 'drift' };
}
