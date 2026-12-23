---
id: idea-tablet-wording-location-guidance
created: 2026-12-23
updated: 2026-12-23
tags: [ui, ble]
---

# Tablet wording and Location guidance

Found during the first Galaxy Tab A11 session with release 33.

- Backup status and recovery text says "this phone" on the tablet, including the
  **Use this phone's library** choice. Use wording that fits any device.
- With Location off, a board scan returns nothing and gives no reason. Detect that
  state and explain it, or assess declaring `neverForLocation` on `BLUETOOTH_SCAN`
  and confirm on hardware that the board is still found with Location off.
