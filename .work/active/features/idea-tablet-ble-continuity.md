---
id: idea-tablet-ble-continuity
created: 2026-12-24
updated: 2026-12-24
tags: [ble]
kind: feature
stage: review
parent: epic-wall-console
depends_on: []
release_binding: null
---

# Keep the Fullride connected through interruptions

On the Galaxy Tab A11 the board connection drops when the app loses focus or
the screen turns off. Andrew wants to continue the session without repeated
manual connection steps. Keep the useful Keep screen awake control.

## Implementation

Android retains an established link through pause. New scenes wait for the
foreground and stale queued batches expire. A native loss during pause permits
one retry for the same board on resume. Respect Disconnect and runtime close.
Native tests exercise these transitions. Verify lock and app switching on hardware.

## Review

Android can deliver the disconnect callback after resume. Allow three seconds
for that report, bound to the retained connection generation. Test both callback
orders, expiry, a second drop and explicit disconnect.

## Manual disconnect

The shared connection row now offers Disconnect in place of Connect when
paired. It remains accessible from climb details and the editor, cancels
active diagnostics and leaves the current selection intact. Test explicit
disconnect, delayed callbacks after wake, a later pause and deliberate pairing.
