import assert from 'node:assert/strict';
import { test } from 'node:test';
import { codecIdentity, compareLiveCodec } from './codec-identity.mjs';

test('the codec probe uses an unauthenticated GET and distinguishes drift from missing evidence', async () => {
  const expected = await codecIdentity();
  for (const [value, status] of [[expected, 'match'], ['0'.repeat(64), 'drift'], [null, 'unreported']]) {
    const result = await compareLiveCodec(async (url, options) => {
      assert.match(url, /privateVaultProof\/library-v1\/snapshots$/);
      assert.equal(options.credentials, 'omit');
      assert.equal(options.headers, undefined);
      assert.equal(options.body, undefined);
      assert.equal(options.method ?? 'GET', 'GET');
      return new Response(null, { status: 401, headers: value ? { 'X-CruxControl-Codec': value } : {} });
    });
    assert.deepEqual(result, { expected, status });
  }
  await assert.rejects(compareLiveCodec(async () => new Response(null, {status: 503})), /503/);
});
