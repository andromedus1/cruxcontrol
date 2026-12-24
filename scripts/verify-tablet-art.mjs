// Run on the laptop, offline. Neither input is modified. Do not log personal data.
import { readFileSync, realpathSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { canonicalSnapshot, decodeLibraryBackup } from '../web/src/library-backup/codec.ts';
import { decodePortablePlaylist } from '../web/src/playlists/portable-codec.ts';
import { createPortablePlaylist } from '../web/src/playlists/portable-export.ts';

const packs = ['winter-lights', 'spring-bloom', 'summer-skies', 'autumn-glow', 'after-hours'];
function requireMatch(ok, reason) {
  if (!ok) throw new Error(reason);
}

function verify(before, after) {
  const oldDrafts = new Set(before.drafts.map(d => d.id));
  const oldLists = new Set(before.playlists.map(p => p.id));
  const retained = {
    drafts: after.drafts.filter(d => oldDrafts.has(d.id)),
    playlists: after.playlists.filter(p => oldLists.has(p.id)),
  };
  requireMatch(canonicalSnapshot(retained) === canonicalSnapshot(before), 'Existing library changed');
  const added = after.drafts.filter(d => !oldDrafts.has(d.id));
  const lists = after.playlists.filter(p => !oldLists.has(p.id));
  const remaining = new Set(added.map(d => d.id));
  const expectedNames = new Set();

  for (const slug of packs) {
    const file = new URL('../examples/' + slug + '.json', import.meta.url);
    const expected = decodePortablePlaylist(JSON.parse(readFileSync(file, 'utf8'))).playlist;
    const present = before.playlists.some(p => p.name === expected.name);
    if (present) {
      console.log(slug, 'already present, preserved unchanged. Check custom edits separately.');
      continue;
    }
    expectedNames.add(expected.name);
    const matches = lists.filter(list => list.name === expected.name);
    requireMatch(matches.length === 1, slug + ' missing or duplicated');
    const list = matches[0];
    for (const ref of list.entries) {
      requireMatch(ref.kind === 'local' && remaining.delete(ref.id), slug + ' needs distinct new local members');
    }
    const actual = createPortablePlaylist(list, added).playlist;
    requireMatch(isDeepStrictEqual(actual, expected), slug + ' contents or order differ');
  }
  requireMatch(remaining.size === 0 && lists.length === expectedNames.size, 'Unexpected additional records');
  requireMatch(added.every(d => !d.trashedAt && d.installationId === 'home-fullride-7x10'), 'Check artwork installation and Trash');
  console.log('Original library preserved. Verified', lists.length, 'new lists and', added.length, 'new pictures.');
}

const [beforeFile, afterFile] = process.argv.slice(2);
requireMatch(beforeFile && afterFile, 'Expected two exports: after update before art, then after importing all packs');
requireMatch(realpathSync(beforeFile) !== realpathSync(afterFile), 'Use independent exports');
const load = file => decodeLibraryBackup(readFileSync(file, 'utf8'));
verify(load(beforeFile), load(afterFile));
