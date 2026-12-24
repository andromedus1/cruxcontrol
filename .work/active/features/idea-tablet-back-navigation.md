---
id: idea-tablet-back-navigation
created: 2026-12-24
updated: 2026-12-24
tags: [ui]
kind: feature
stage: review
parent: epic-wall-console
depends_on: []
release_binding: null
---

# Return to the previous screen after opening a climb

On the Galaxy Tab A11, leaving a climb can take Andrew to the main climb list
instead of where he came from. For example, open a playlist, open a climb, edit
it and go back. The playlist context is lost. Sweep all ways of opening a climb
and make Back return to the immediately preceding view throughout the app.

## Implementation

View starts play-through at the selected local or catalog record. Direct Edit
returns to list management. Editing during playback preserves the list and
entry. Local and catalog details already dismiss inside their own viewer.
Android Back dispatch and browser coverage exercise the playlist paths.

## Review

Retain the slideshow interval across editing, pause its timer, and focus the
current row on exit. Check menu and metadata Back priority before release.
