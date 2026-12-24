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

# Playlist slideshow and winter wall pictures

Andrew keeps an Images playlist for static artwork. Offer a separate importable
collection of editable examples. Use ordinary playlist playback with an optional
timer, adjustable cadence, pause and looping. Keep manual navigation available.
Keep the existing foreground, lighting and capacity checks.

## Mockups

[Winter Lights](../../../.mockups/screens/holiday-slideshow/index.html) previews
the eight pictures, slideshow controls, a growing Snake with a stationary target
and four motion studies for backgrounds using ten lights or fewer.

## Implementation

The [example list](../../../examples/winter-lights.json) contains eight editable
40° static pictures, 49–96 holds each. The import creates new IDs. The slideshow
uses the existing play-through selection, so animation and static lighting keep
their own limits. Cadence resets when leaving play-through. The timer pauses
on visibility loss or unavailable entries. Connected hardware acceptance is pending.

## Motion studies

The mockup offers Twin satellites (6), Snow flurry (8), Radar sweep (6), and
Candlelight (9). These are previews only. The 20-light total leaves 14, 12, 14
and 11 lights respectively for climbs. Check readability against real route
colors before selecting any for production.

## Checks

An isolated Chromium run using the release 33 web source at f5d2811 imported
all eight entries in order and opened the final picture for editing. The new
browser test also exercised automatic advance, pause and edit. The full
17-test browser workflow suite passed. Verify on-device BLE separately.
