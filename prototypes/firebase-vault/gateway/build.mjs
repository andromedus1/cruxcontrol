import assert from 'node:assert/strict';
import { relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { codecFiles, codecIdentity } from '../codec-identity.mjs';
import { build } from 'esbuild';
import { readdir } from 'node:fs/promises';
const define = { __VAULT_CODEC__: JSON.stringify(await codecIdentity()) };
const { metafile } = await build({ define, metafile: true, entryPoints: [new URL('index.mjs', import.meta.url).pathname],
  outfile: new URL('lib/index.mjs', import.meta.url).pathname,
  bundle: true, platform: 'node', target: 'node22', format: 'esm', packages: 'external' });
const source = fileURLToPath(new URL('../../../web/src/', import.meta.url));
const inputs = Object.keys(metafile.inputs).map(file => relative(source, resolve(file)))
  .filter(file => !file.startsWith('..')).sort();
assert.deepEqual(inputs, codecFiles, 'Update the shared codec fingerprint inputs before releasing');
if (process.argv.includes('--tests')) {
  const files = (await readdir(new URL('.', import.meta.url))).filter(name => name.endsWith('.test.mjs'));
  await build({ define, entryPoints: files.map(name => new URL(name, import.meta.url).pathname),
    outdir: new URL('lib/', import.meta.url).pathname, outExtension: { '.js': '.mjs' },
    bundle: true, platform: 'node', target: 'node22', format: 'esm', packages: 'external' });
}
