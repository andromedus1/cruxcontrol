---
id: roadmap-next-milestones
created: 2026-09-12
updated: 2026-12-22
tags: []
---

# One Android tablet for the home Fullride

Andrew chose a dedicated tablet for the wall. Prioritize the shared, local session.
Use Android to reuse the proven phone app, native BLE, SQLite, backup and catalog.
Target the Samsung Galaxy Tab A11 Wi-Fi (SM-X133, 8.7 inches, 4 GB RAM, 64 GB).
Use it handheld with an optional case kickstand. Support both orientations.
Andrew authorized a [one-time library transfer](../../docs/TABLET.md) from the
phone. After verification the tablet is the sole controller and library writer.
Keep the phone intact for rollback. Owner access policy remains open.

## Delivery order

1. [Wall console](../active/epics/epic-wall-console.md). Review a standalone
   landscape mockup, test the current Android build on the tablet, then
   adapt the existing workspace. Verify the actual tablet and wall before cutover.
2. Local climber switching and [logbook](../active/epics/epic-logbook.md).
   Revisit the logbook's single-user assumptions, include a guest path and
   extend both backup formats before relying on real session history.
3. Training sessions and circuits. Consider [rating confidence](idea-confidence-weighted-rating-sort.md),
   [grade prediction](epic-grade-prediction.md), [recommendations](epic-recommendations.md)
   and [interactive lighting](idea-party-mode.md) as follow-ons.

## Preserved options

- [iPhone control](epic-ios-controller-bridge.md) and [invited contributions](epic-shared-climb-library.md)
  are deferred with their work items, evidence, research and mockups intact.
  If personal clients become useful again, move the relevant family back to active,
  rebase its links and review physical BLE, durable storage and native authentication
  before resuming [access](epic-shared-climb-library-invited-access.md).
  Keep building Android from the shared package in `prototypes/ios/`.
- Keep portable playlist sharing and the PWA available. Public hosting, artwork
  redistribution and [other providers](epic-multi-board-providers.md) remain separate decisions.
- The [prior roadmap](https://github.com/andromedus1/cruxcontrol/blob/599888c7af9999a6a446eb1a16ac491d43de6a4a/.work/backlog/roadmap-next-milestones.md)
  records earlier priority decisions, phone release 33, catalog delivery, backup
  evidence and the original resumption sequence.
