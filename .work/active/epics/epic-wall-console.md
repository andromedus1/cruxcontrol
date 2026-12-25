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
updated: 2026-12-24
---

# Dedicated Android wall console

## Session handoff, 2026-12-24

Andrew reported a good session at the wall and is happy with the tablet as it
stands. Continue using the handheld A11 as the primary controller. No install
or library import is pending. For future in-place updates from the laptop,
follow the [tablet checklist](../../../docs/TABLET.md).

PRs #49–53 are on main through `9a0e706`. They cover artwork packs, slideshow,
Snake and other effects, playlist controls and navigation, Bluetooth continuity,
backup compatibility, [editor scrolling](../features/editor-board-scrolling.md)
and manual Disconnect. The live [gateway codec](../../backlog/idea-vault-codec-drift.md)
matches. Confirm a fresh tablet backup receipt separately.

Resume with Andrew’s next observations. Run `.work/bin/work-view --stage review`
for the six feature checklists before recording specific device results.

## Target and first install

Samsung Galaxy Tab A11 Wi-Fi, gray international SM-X133, 4 GB RAM and 64 GB
storage. [Samsung specifications](https://www.samsung.com/ph/business/tablets/galaxy-tab-a/galaxy-tab-a11-gray-64gb-sm-x133nzaaxtc/)
list an 8.7-inch 1340 × 800 panel and Bluetooth 5.3. Measure the actual WebView
viewport with system bars and keyboard before choosing breakpoints. Design for handheld use in both
orientations and an optional case kickstand. No permanent mount is planned.

Use the [first-session checklist](../../../docs/TABLET.md) with the existing
private release. Phone acceptance and the landscape mockup do not establish
tablet acceptance. On December 22 the shared web editor passed touch creation,
hold assignment, finish and reload in isolated Chromium sessions at 1340×800,
1072×600, 893×493, 800×1240 and 640×1032 CSS pixels. The editor required
vertical scrolling. Check reach and board visibility on device.

## First session

Andrew and a guest use one tablet to play through a list on the Fullride. Start
with the existing Android shell. Preserve the editor, effects, swipe navigation,
catalog filters, portable sharing and independent recovery paths.

### Setup results, 2026-12-23

- Release 33 installed on the SM-X133 running Android 16. The installed APK
  digest matched the verified build and its signer matched the phone's recorded signer.
- The first board scan returned no results with Location off, despite granted
  permissions. With Location on, the tablet connected to the Fullride. The merged
  manifest does not declare `neverForLocation` on `BLUETOOTH_SCAN`.
- Whole-library transfer passed. The tablet export matched the phone export
  exactly, apart from one unnamed trashed draft created on the tablet.
- The tablet signed in to the phone's backup account and then asked which library
  to use. The final **Online copy checked** state was not observed.
- Still open: confirm online protection, catalog install, lights against displayed
  holds, playlist play-through, both orientations, sleep/wake and offline use.
- Follow-up: [tablet wording and Location guidance](../../backlog/idea-tablet-wording-location-guidance.md).

### Handheld session, 2026-12-24

Andrew reports that automatic backup appears to work, the Kilter catalog is
available, and he lit climbs from the tablet. Location enabled board discovery.
This establishes everyday use on the Fullride. Offline use, both orientations,
exact LED matching and the current protection status still need separate checks.

- [Back navigation](../features/idea-tablet-back-navigation.md) keeps View and
  Edit in the selected list. Verify hardware Back and visible controls on device.
- [Snake](../features/idea-snake-closed-loop.md) uses a simple cycle in v2.
  Older recipes retain their growth settings.
- [Playlist and backup controls](../features/idea-tablet-playlist-controls.md)
  prioritize playback. “Review backup history” indicates a pending decision.
- [Connection continuity](../features/idea-tablet-ble-continuity.md) retains
  the Android link. Test app switching and screen lock separately on the A11.

### Holiday display

Andrew uses an Images playlist as wall art. See [slideshow and winter
pictures](../features/holiday-slideshow.md) and [Snake](../features/idea-snake-closed-loop.md).
Keep new background studies within ten lights so ordinary climbs still fit.

## Mockups

[Landscape play-through](../../../.mockups/screens/epic-wall-console/index.html)
uses sample data and simulated lighting. Review reach, contrast, board size and
the distinction between selecting a climb and lighting it. The first production
slice should preserve the existing connected auto-light and explicit Connect behavior.

## Acceptance plan

- Compare the mock and current build on a representative landscape viewport,
  then verify legibility, thumb reach and kickstand readability on the chosen tablet.
  Check Bluetooth support, charging, wake behavior and offline cold start.
- With a separate synthetic test install, install a catalog, disconnect the network, create and
  reopen a climb, play an ordered list and hand off without losing position.
  Confirm the selected climb, angle and connection remain visible.
- At the wall, verify explicit connect, light, next/previous, effects, clear,
  interruption, sleep/resume and reconnect. Show failed lighting honestly and
  keep browsing available. Use one connected controller at a time.
- Decide how to restrict owner actions and which existing records guests may see.
  Profiles supply attribution only. Check backup ownership, retention and restore
  on a separate test installation before any real transfer.
- For the authorized [one-time handoff](../../../docs/TABLET.md), validate a fresh whole-library backup outside
  Git. Verify IDs, revisions, drafts, finished climbs, Trash, recipes, playlists
  and ordered memberships after restore and update. Check catalog references
  separately. Confirm automatic private protection and independent recovery.
  After verification retire the phone from daily use. Preserve it for rollback.
  Only the tablet controls the wall and receives edits.

Local profiles and attempt tracking follow the controller slice. No production
changes, hardware purchase or library migration are implied by mockup review.
