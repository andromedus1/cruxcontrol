---
description: Product and engineering principles governing CruxControl decisions
type: planning
kind: planning
updated: 2026-12-20
nav_priority: high
summary: >
  Durable decision rules for building CruxControl as a Kilter-first,
  offline-first, source-faithful climbing-board platform.
decisions:
  - "Complete a Fullride 7x10 vertical slice before expanding implementation breadth."
  - "Keep board definitions, catalog providers, and controller protocols independent."
  - "Preserve native data and provenance; normalized fields are a read model, not a replacement source of truth."
  - "Prefer local and static operation, earning backend and native-shell complexity only when a capability requires it; independent private recovery is such a capability."
  - "Real authored climbs require verified automatic online protection and clean-install recovery; retain portable files as an independent second path."
  - "Treat measured board capacity, protected climb roles, and foreground-only browser animation as safety contracts rather than presentation details."
---

# CruxControl — Principles

## Product principles

### Finish one board before supporting every board

The Kilter Fullride 7x10 is the proving ground and first release boundary. Universal
contracts are designed in where retrofitting would be expensive—identity, layout
revision, provenance, and edge adapters—but additional board implementations do not
delay a useful Kilter product.

### The wall session is the product

Design for one Android tablet shared at the Fullride. A guest should be able to
take the next turn without a phone, sign-in, or a change of Bluetooth controller.
Keep owner recovery and destructive actions separate from everyday controls.
Make it easy to find or create a climb, light it, record the result and move on. Features that increase device handling or network dependence
must justify that friction.

### Climbers own their work and history

Drafts, playlists, attempts, ascents, and notes remain locally available and
exportable. Provider sync is optional and must never be the sole copy of user-created
data. Browser-managed storage and native app-private SQLite are both local copies;
neither establishes recovery across origin, app, or device loss. Keep independently
recoverable versions and portable copies; verify restoration rather than inferring it
from export success. Clearly distinguish locally
saved changes from changes included in a verified independent backup. Offline edits
remain usable while awaiting protection, with that exposure made explicit.
Do not admit real authored climbs to everyday use until automatic online protection and
clean-install recovery from that online backup are verified. Keep portable-file recovery
as an independent second path; it does not waive that gate.

### Native communities remain legible

Show native board names, layout revisions, grades, setters, identifiers, and
attribution. Cross-board normalization helps search and analytics but must not erase
meaning or imply precision that the source community did not provide.

## Engineering principles

### Separate the three changing axes

Board definitions describe physical truth. Catalog providers describe where climbs
and activity come from. Controller profiles describe how a physical board is driven.
No adapter owns all three merely because one vendor currently supplies them together.

### Contracts before additional providers

Add the first Kilter adapter against typed domain contracts. Validate those contracts
with the working vertical slice, then add another provider. Avoid a premature plugin
framework; use explicit registries and typed adapters until repeated implementations
show the right generalization.

### Local-first, backend-later

Static distribution, browser-local catalogs, and platform-local user data are the default.
The PWA and iOS package use browser-managed IndexedDB for authored climbs and playlists;
the Android package injects the same library boundary over one native SQLite database.
Platform-local storage keeps offline reads and saves available, but does not replace
independent recovery.
CI-generated provider snapshots are acceptable. Add a narrowly scoped service only
for a demonstrated constraint such as protected credentials, browser-incompatible
access, independent private backup/recovery, or live multi-user coordination. Private
backup and group publication are distinct capabilities and authorization boundaries.

### Preserve before normalizing

Store provider-native IDs, payload versions, grades, and provenance beside normalized
query fields. Imports are idempotent and reversible, and a provider update cannot
silently orphan user history.

### Capability detection over platform assumptions

Boards and clients advertise what they can do: browse, control, edit, publish, import,
or sync. Unsupported capabilities degrade explicitly. In particular, iOS browsing is
not mistaken for iOS Web Bluetooth support.

### Preserve physical truth under animation

Never silently thin, truncate, or rewrite a saved design to fit a measured board
capacity. Refuse or slow playback with an explicit explanation, keep semantic climb
roles exact and visually protected from decorative effects, and require the controlling
browser page to remain in the foreground because background timer suspension is a
platform constraint, not a reliable animation mode.

### Evidence governs access

Public reachability, technical feasibility, and permission to redistribute are
different facts. Each provider adapter documents its acquisition authority,
attribution, refresh behavior, and deletion obligations before release.

### Test contracts without depending on scarce hardware

Protocol encoders, provider reconciliation, layout validation, and domain behavior
must be deterministic in CI. Hardware smoke tests complement these tests; they do not
replace them.
