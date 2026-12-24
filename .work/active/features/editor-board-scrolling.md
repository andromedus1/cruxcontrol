---
id: editor-board-scrolling
kind: feature
stage: review
tags: [ui]
parent: epic-wall-console
depends_on: []
release_binding: null
created: 2026-12-24
updated: 2026-12-24
---

# Scroll past the board in Edit climb

Allow vertical page swipes across the fitted board and on both side margins
at any zoom. Preserve hold taps, pinch, zoomed panning and Fit. Check with
touch input in both tablet orientations. Leave climb detail swipes unchanged.

## Mockups

[Editor side margins and fitted scroll](../../../.mockups/screens/editor-board-scrolling/index.html)

## Checks

Chromium touch input covers both swipe directions, a hold tap, pinch, zoomed
pan, both scroll margins and Fit at 600×960 and 960×600. A native fling can
consume a tap, so the test waits for scrolling to settle before targeting
the hold. Confirm thumb reach and responsiveness on the actual SM-X133.
