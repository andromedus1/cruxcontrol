import { compareLiveCodec } from '../../firebase-vault/codec-identity.mjs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join, resolve } from 'node:path';
import { CATALOG_COMPRESSED_LIMIT } from '../../../web/src/data/catalog/manifest.ts';
import { boundedFile, prepareAndroidCatalog, readCatalogManifest, validateCatalogBytes } from './prepare-android-catalog.mjs';
import { checkAndroidCatalog, checkAndroidCatalogApk } from './check-android-catalog.mjs';
import { checkAndroidVaultApk } from './check-android-vault.mjs';
import { androidBuildOptions, requireSigningEnvironment } from './android-build-options.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const manifestFile = resolve(root, '../../web/public/catalog/manifest.json');
const dist = resolve(root, '../../web/dist-ios-prototype');
const assets = join(root, 'android/app/src/main/assets/public');
const { sourceFile, syncOnly, versionCode, variant } = androidBuildOptions(process.argv.slice(2));
function sourceBoundary() {
  const status = execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: root, encoding: 'utf8' }).split('\n').filter(Boolean);
  return {
    sourceCommit: execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim(),
    trackedClean: status.length === 0,
    trackedIndexClean: status.every(line => line[0] === ' '),
    trackedWorktreeClean: status.every(line => line[1] === ' '),
    at: new Date().toISOString(),
  };
}
const buildStarted = sourceBoundary();
if (variant !== 'debug') requireSigningEnvironment(process.env);
let vaultCodec;
if (variant === 'release') {
  vaultCodec = await compareLiveCodec().catch(() => ({ status: 'unreachable' }));
  if (vaultCodec.status === 'drift') throw new Error('Vault codec drift. Update the private gateway before release.');
  if (vaultCodec.status !== 'match') console.warn('Vault codec could not be verified. Check the deployed bundle before installation.', vaultCodec.status);
}
if (variant === 'signedProof') console.warn('SYNTHETIC SIGNED PROOF ONLY: WebView debugging enabled. Never distribute this variant for daily authoring.');
if (sourceFile) {
  // Reject before a web build or any package mutation. The committed manifest is
  // authoritative, and is never rewritten to accommodate another input.
  const manifest = await readCatalogManifest(manifestFile);
  validateCatalogBytes(await boundedFile(sourceFile, CATALOG_COMPRESSED_LIMIT), manifest);
} else console.warn('COMPILE-ONLY Android package: catalog omitted explicitly; this APK is not a dogfood build.');
const run = (file, args, cwd = root) => execFileSync(file, args, { cwd, stdio: 'inherit' });
run('npm', ['run', 'build']);
if (sourceFile) await prepareAndroidCatalog({ sourceFile, manifestFile, destinationDirectory: join(dist, 'catalog') });
else await rm(join(dist, 'catalog'), { recursive: true, force: true });
run(join(root, 'node_modules/.bin/cap'), ['sync', 'android']);
if (sourceFile) console.log('Synced catalog verified', await checkAndroidCatalog(assets, manifestFile));
if (!syncOnly) {
  const task = `assemble${variant[0].toUpperCase()}${variant.slice(1)}`;
  run('./gradlew', [task, ...(versionCode ? [`-PprototypeVersionCode=${versionCode}`] : [])], join(root, 'android'));
  const apk = join(root, `android/app/build/outputs/apk/${variant}/app-${variant}.apk`);
  if (sourceFile) console.log('Final private APK verified', await checkAndroidCatalogApk(apk, manifestFile));
  const vault = await checkAndroidVaultApk(apk, variant);
  console.log('Android vault packaging verified', vault);
  const buildFinished = sourceBoundary();
  const sourceCommit = buildStarted.sourceCommit;
  const sourceClean = buildStarted.trackedClean && buildFinished.trackedClean && buildStarted.sourceCommit === buildFinished.sourceCommit;
  await writeFile(`${apk}.build.json`, JSON.stringify({ sourceCommit, sourceClean, buildStarted, buildFinished, variant, versionCode: versionCode ?? '1', privateCatalog: Boolean(sourceFile), vault, vaultCodec, apkSha256: createHash('sha256').update(await readFile(apk)).digest('hex') }, null, 2));
}
