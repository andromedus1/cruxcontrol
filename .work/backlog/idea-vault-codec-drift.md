---
id: idea-vault-codec-drift
created: 2026-12-24
updated: 2026-12-24
tags: [data]
---

Release 34 reports invalid-backup on the tablet. The gateway from 8d07975
rejects app snapshots containing Twin satellites, Snow flurry, Radar sweep or
Candlelight. The repeated pending upload can block later revisions. Catch future app and gateway codec drift
and allow a newer local revision to supersede a rejected pending snapshot.

## Verification

Synthetic library PUTs against the handler and decoder from 8d07975 reject
the four new presets. All 19 pass current PUT and readback. CI exercises this
matrix. Signed releases compare the live codec header when available. The app
keeps a rejected stage until a newer revision is safely staged after remote
reconciliation.

On 2026-12-24, `node prototypes/firebase-vault/check-live-codec.mjs` reported
a match against main at `9a0e706`. No codec redeploy is indicated by this check.
For remaining checks see the
[gateway runbook](../../prototypes/firebase-vault/README.md#refresh-the-existing-library-gateway).
Verify the production revision, upload logs and tablet receipt before closing.
