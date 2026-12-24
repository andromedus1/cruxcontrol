---
id: holiday-slideshow
kind: feature
stage: review
tags: [ui, ble]
parent: epic-wall-console
depends_on: []
release_binding: null
created: 2026-12-24
updated: 2026-12-24
---

# Playlist slideshow and seasonal wall pictures

Andrew keeps an Images playlist for static artwork. Offer a separate importable
collection of editable examples. Use ordinary playlist playback with an optional
timer, adjustable cadence, pause and looping. Keep manual navigation available.
Keep the existing foreground, lighting and capacity checks.

## Mockups

[Winter Lights](../../../.mockups/screens/holiday-slideshow/index.html) previews
the five collections, slideshow controls, a growing Snake with a stationary target
and four motion studies for backgrounds using ten lights or fewer.

## Implementation

[Five collections](../../../README.md#wall-art-and-slideshows) provide 40 editable
40° static pictures, 26–102 holds each. The built-in selector previews them
offline with the existing portable import workflow. The import creates new IDs. The slideshow
uses the existing play-through selection, so animation and static lighting keep
their own limits. Cadence resets when leaving play-through. The timer pauses
on visibility loss or unavailable entries. Connected hardware acceptance is pending.

## Four additional effects

The preset picker offers Twin satellites (6), Snow flurry (8), Radar sweep (6), and
Candlelight (9). The 20-light total leaves 14, 12, 14
and 11 lights respectively for climbs. Check readability against real route
colors during physical acceptance.

## Checks

An isolated Chromium run using the release 33 web source at f5d2811 imported
all eight entries in order and opened the final picture for editing. The new
browser test also exercised automatic advance, pause and edit. The full
18-test browser workflow suite passed. Verify on-device BLE separately.

## Tablet delivery

Andrew will update from a GitHub-synchronized laptop with the tablet connected.
At that session, compare pre/post tablet exports first, then import all five
collections once at Andrew’s request. Verify the resulting export with
`scripts/verify-tablet-art.mjs`. No automatic writes on update. See the
[update checklist](../../../docs/TABLET.md#update-the-existing-tablet-from-the-laptop).
All 40 scenes pass the Fullride import plan and single API-2 packet check.
Offline Chromium verified five write-free previews and a single confirmed import.


The new effects use the existing v2 sparse renderer. Coverage includes editor
save/reopen, protected holds, reduced reserves, API-2 colors, portable imports and
whole-library backups. The delivery verifier accepted five new lists and 40 new
pictures on synthetic data, and rejected changed original records and reordered
artwork. Signed APK installation and Fullride checks require the laptop session.
