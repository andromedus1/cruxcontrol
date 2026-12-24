---
id: idea-vault-codec-drift
created: 2026-12-24
updated: 2026-12-24
tags: [data]
---

Release 34 reports invalid-backup on the tablet. The gateway from 8d07975
rejects app snapshots containing Twin satellites, Snow flurry, Radar sweep or
Candlelight. The repeated pending upload can block later revisions. Check live
logs and redeploy the current gateway. Catch future app and gateway codec drift
and allow a newer local revision to supersede a rejected pending snapshot.
