---
id: idea-tablet-playlist-controls
created: 2026-12-24
updated: 2026-12-24
tags: [ui]
kind: feature
stage: review
parent: epic-wall-console
depends_on: []
release_binding: null
---

# Make Play list immediately reachable on the Tab A11

Andrew regularly plays lists and rarely changes their metadata. Today the name
and notes editor pushes Play list down the screen. Put playback first. Move
editing, sharing and deletion behind a menu. Compact each climb row so View,
Edit, Move up, Move down and Remove no longer consume most of the available space.

Routine backup history controls also use persistent screen space. Andrew suggested
a familiar three-dot menu for secondary actions. Consider the rest of the app
during the same screen-space review.

## Implementation

Play list and View stay visible. List and row actions expand inline through
⋮. Portrait uses a horizontal selector. The workspace ⋮ opens backup management
while errors and unresolved backup decisions remain visible. Synthetic five-pack
checks cover portrait and landscape.

## Mockups

[Compact list actions](../../../.mockups/screens/idea-tablet-playlist-controls/index.html)

## Review

Guard unsaved list changes on tab switches as well as Android Back. Remove
the warning when the list becomes clean. Keep real backup errors visible.
