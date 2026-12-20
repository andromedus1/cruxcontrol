---
id: epic-wall-console
kind: epic
stage: drafting
tags: [ui, ble, data]
parent: null
depends_on: []
release_binding: null
gate_origin: null
created: 2026-12-20
updated: 2026-12-20
---

# Dedicated Android wall console

## First session

Andrew and a guest use one tablet to play through a list on the Fullride. Start
with the existing Android shell. Preserve the editor, effects, swipe navigation,
catalog filters, portable sharing and independent recovery paths.

## Mockups

[Landscape play-through](../../../.mockups/screens/epic-wall-console/index.html)
uses sample data and simulated lighting. Review reach, contrast, board size and
the distinction between selecting a climb and lighting it. The first production
slice should preserve the existing connected auto-light and explicit Connect behavior.

## Acceptance plan

- Compare the mock and current build on a representative landscape viewport,
  then verify legibility, touch reach and mounting position on the chosen tablet.
  Check Bluetooth support, charging, wake behavior and offline cold start.
- With a synthetic library, install a catalog, disconnect the network, create and
  reopen a climb, play an ordered list and hand off without losing position.
  Confirm the selected climb, angle and connection remain visible.
- At the wall, verify explicit connect, light, next/previous, effects, clear,
  interruption, sleep/resume and reconnect. Show failed lighting honestly and
  keep browsing available. Use one connected controller at a time.
- Decide how to restrict owner actions and which existing records guests may see.
  Profiles supply attribution only. Check backup ownership, retention and restore
  on a separate test installation before any real transfer.
- For a separately approved handoff, validate a fresh whole-library backup outside
  Git. Verify IDs, revisions, drafts, finished climbs, Trash, recipes, playlists
  and ordered memberships after restore and update. Check catalog references
  separately. Confirm automatic private protection and independent recovery.
  Keep the original phone intact for rollback and avoid concurrent edits.

Local profiles and attempt tracking follow the controller slice. No production
changes, hardware purchase or library migration are implied by mockup review.
