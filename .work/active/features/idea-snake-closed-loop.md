---
id: idea-snake-closed-loop
created: 2026-12-24
updated: 2026-12-24
tags: [ble, ui]
kind: feature
stage: review
parent: epic-wall-console
depends_on: []
release_binding: null
---

# Keep Snake from doubling back through itself

The Snake lighting effect should move like the classic game. Keep its body from
overlapping itself as it travels. Give it a long loop that returns to its starting
point without retracing the body, including where the animation repeats.

## Mockups

[Snake in the motion selector](../../../.mockups/screens/holiday-slideshow/index.html)
shows the stationary target and growth option.

## Implementation

New v2 Snake groups start with Eat and grow enabled. The default seven-light
budget includes the food. The head follows eligible orthogonal edges around a
simple cycle, including the closing edge. The body grows from three to seven
and contracts before the join. Existing v2 recipes keep fixed length unless
enabled. V1 and other presets retain their renderers. A disconnected selection
without a usable loop displays one stationary light if any hold is eligible.
Verify timing, target contrast and loop closure on the Fullride before delivery.

## Checks

Synthetic tests cover unique paths, blocked holds, forward and reverse meals,
the closing step, the editor toggle and the light budget. Physical appearance
and target contrast still need owner review.
