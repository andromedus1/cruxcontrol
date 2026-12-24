// Read-only. Print only counts per revision and status. Do not persist raw entries.
import { createRequire } from 'node:module';
import { PROJECT_ID, FUNCTION_NAME, FUNCTION_OPTIONS } from './gateway/settings.mjs';

async function check() {
  if (!process.env.XDG_CONFIG_HOME) throw new Error('Use the existing isolated Firebase CLI configuration.');
  const auth = createRequire(import.meta.url)('firebase-tools/lib/auth.js');
  const account = auth.getProjectDefaultAccount(process.cwd());
  if (!account?.tokens?.refresh_token) throw new Error('Firebase CLI sign-in is required.');
  const token = await auth.getAccessToken(account.tokens.refresh_token, ['https://www.googleapis.com/auth/cloud-platform'])
    .catch(() => null);
  if (!token?.access_token) throw new Error('Could not refresh the operator login.');
  const since = new Date(Date.now() - 7 * 86400000).toISOString();
  const filter = [
    'resource.type="cloud_run_revision"',
    `resource.labels.location="${FUNCTION_OPTIONS.region}"`,
    `resource.labels.service_name="${FUNCTION_NAME.toLowerCase()}"`,
    `timestamp>="${since}"`,
    '((httpRequest.requestMethod="PUT" AND httpRequest.requestUrl:"/library-v1/snapshots/") OR jsonPayload.event="vault-rejected")',
  ].join(' AND ');
  let pageToken;
  const counts = {};
  do {
    const result = await fetch('https://logging.googleapis.com/v2/entries:list', {
      method: 'POST', redirect: 'error', signal: AbortSignal.timeout(30000),
      headers: { Authorization: 'Bearer ' + token.access_token, 'Content-Type': 'application/json' },
      body: JSON.stringify({resourceNames: ['projects/' + PROJECT_ID], filter, pageSize: 500, pageToken}),
    });
    if (!result.ok) throw new Error('Cloud Logging HTTP ' + result.status);
    const page = await result.json();
    for (const entry of page.entries ?? []) {
      const revision = entry.resource.labels.revision_name;
      const code = entry.jsonPayload?.code;
      const label = entry.httpRequest?.requestMethod === 'PUT' ? 'HTTP ' + entry.httpRequest.status
        : ['INVALID_BACKUP', 'DIGEST_REQUIRED', 'DIGEST_MISMATCH'].includes(code) ? code : 'other rejection';
      const key = revision + ' ' + label;
      counts[key] = (counts[key] ?? 0) + 1;
    }
    pageToken = page.nextPageToken;
  } while (pageToken);
  console.log({ since, counts });
}
await check().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
