---
description: CruxControl vision, audience and boundaries
type: planning
kind: planning
updated: 2026-12-22
nav_priority: high
summary: >
  One dedicated Android tablet runs Andrew's home Kilter Fullride 7x10.
  Climbers share the wall, the controller and a recoverable local library.
decisions:
  - "Optimize the next release for a handheld Android tablet at one wall."
  - "Keep offline sessions independent of guest accounts and personal phones."
  - "Retain independent owner backups, portable files and source-aware catalog updates."
  - "Preserve existing clients and extension points while deferring personal-device collaboration."
---

# CruxControl — Vision

Andrew, his partner and friends should be able to walk up to the Fullride, pick a
problem and start climbing. Pass one tablet between climbers or set it on its kickstand. The next
climber can see what is lit, take a turn or choose another climb without pairing
a phone. When the network goes down, the session continues.

## At the wall

- Make the grade, angle and connection easy to read from a step away. Give
  chalky hands generous controls for the actions repeated between attempts.
- Keep the board visible while exploring the installed Kilter catalog, creating
  climbs, playing a list or editing light effects.
- Let people climb without identifying themselves. Later, local profiles can
  keep each person's attempts, sends and training history together.
- Treat the tablet as a shared space. Decide which personal material belongs
  there before importing a library. Keep recovery and account controls with the owner.

## What we build on

The existing Android phone app controls the Fullride, stores climbs and lists in
SQLite and supports private online backup and portable recovery. Its signed-in
catalog receives optional updates from a weekly Boardsesh-derived build. A tablet
needs its own proof of usability, Bluetooth reliability and recovery.

Keep the phone intact for rollback after the one-time library transfer. Keep authored
work portable, respect source permissions and retain the existing board, catalog
and transport boundaries. The tablet must remain useful without a running Herdr
server or a network connection after setup.

## Scope

Focus on one wall. Separate personal clients, an invited publishing service, public
distribution and other board manufacturers can be revisited if the audience changes.
The PWA, iOS prototype, research and sharing designs remain available for reuse.

See the [roadmap](../.work/backlog/roadmap-next-milestones.md),
[principles](PRINCIPLES.md), [capabilities](SPEC.md) and [architecture](ARCHITECTURE.md).
