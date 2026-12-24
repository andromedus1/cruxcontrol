---
description: CruxControl high-level architecture — modules, data flow, conventions, dependencies, risks
type: planning
kind: planning
updated: 2026-12-20
nav_priority: high
summary: >
  High-level architecture for a Kilter-first climbing-board platform: typed board
  definitions and namespaced identities, independent catalog providers and
  controller profiles, on-demand local catalogs, and a Fullride 7x10 first slice.
  The first consented Kilter community catalog browser is integrated for an older
  offline snapshot, with explicit download consent and offline query support.
  Signed-in Android devices can check for and explicitly install newer
  Boardsesh-derived versions from a private endpoint.
  Current-source coverage, freshness, and public binary distribution remain unproven.
  The dedicated Android wall console reuses the existing native package.
  Personal-device collaboration and iPhone delivery are deferred.
  An experimental Capacitor package uses native BLE on Android and iOS. iOS retains
  browser-managed library storage; Android injects a native SQLite library and has
  passed synthetic emulator restore, edit/save, process-relaunch, and same-signature
  update checks. Portable-file recovery and bounded operator-assisted cloud recovery
  pass synthetic emulator proofs. Integrated Android automatic backup and app recovery
  also pass synthetic acceptance. Recorded phone preservation/import/backup checks
  and owner-observed Fullride acceptance pass. Independent review is complete and
  required CI passes; merge and delivery remain separate. Firebase Auth and the
  authenticated GCS gateway are selected for Android dogfood. Native application
  transport is implemented and the service deployed; live transport acceptance passes.
decisions:
  - "CruxControl is an offline-first React + Vite SPA distributed as a static, backendless, installable PWA; an optional lazy runtime service opens the local SQLite catalog through a serialized wa-sqlite AccessHandlePoolVFS worker."
  - "Board definition, catalog provider, and controller profile are independent boundaries connected by an installation registry."
  - "Provider-native records and provenance are retained beside the normalized read model; catalogs install per provider/layout rather than as one universal bundled database."
  - "BLE byte I/O is isolated behind Web Bluetooth in the PWA and experimental native adapters in the Capacitor Android/iOS package; both reuse API-level-2 and API-level-3 Aurora codecs selected from the connected controller identity."
  - "The deferred iPhone path reuses the controller transport boundary; simulator backup round-trip is proven, while iPhone real-board BLE, real-device storage pressure and native authentication remain unverified before invited-sharing service implementation resumes."
  - "Catalog acquisition and local browsing compose existing provider, storage, renderer and controller boundaries without depending on invited access or native iPhone proof."
  - "The first browser explicitly installs and reads an older Fullride snapshot; two OPFS slots and IndexedDB receipt metadata provide bounded recovery, with no automatic source refresh or claim of current coverage."
  - "The generated immutable Fullride definition is the shared geometry, placement identity, role, and LED-mapping authority; private builds may resolve exact-ID/revision calibrated raster artwork while schematics remain the distributable fallback."
  - "Locally authored climbs and playlists use the platform library adapter: independent versioned IndexedDB repositories on web and iOS, and one native SQLite database on Android; climb storage owns unrestricted Draft/Finished and recoverable-Trash lifecycle outside provider catalogs."
  - "Playlist portability uses a strict versioned snapshot envelope in URL fragments or JSON files; imports preview before creating fresh local records and compensate partial failures."
  - "Portable backup uses a manual bounded file with missing-only restore (atomic on Android, per-store on web/iOS); real authored climbs require verified account-protected online backup, clean-install recovery and physical owner-phone/Fullride acceptance, with portable files as a separate second path."
  - "Kilter Android Fullride screenshot import analyzes transient pixels on-device, reviews definition-mapped holds locally, and writes ordinary 40-degree drafts while skipping exact duplicates across active climbs and Trash."
  - "PWA updates use an app-owned prompt-mode Workbox registration, shared Web Locks admission, and explicit safe activation gated by local workspace, mutation, play-through, and BLE session lifetimes."
  - "Provider sync remains a separate incremental shared_syncs module; ML trains offline in Python and runs browser inference through ONNX Runtime Web."
  - "The deferred invited library separates authenticated publication and immutable source revisions from retained platform-local copies; production service selection remains conditional on a hosting/session proof."
---

# CruxControl — Architecture

High-level only. This document owns module boundaries, data flow, cross-cutting
conventions, and dependencies. Detailed per-module design lives in epic and
feature item bodies in `.work/`, not here. Capabilities are in
[SPEC.md](SPEC.md); rationale is in [VISION.md](VISION.md).

## Module Map

1. **Board Domain & Installation Registry** — provider-neutral identities for
   board definitions, immutable layout revisions, installations, climbs, roles,
   grades, and capabilities. It binds a local installation to compatible catalog
   and controller adapters. The first generated definition contains all 305
   controllable Fullride 7x10 placements, source geometry, semantic role presets,
   supported angles, and placement-to-LED identities.
2. **Data Layer** — on-demand local SQLite catalogs via `wa-sqlite`
   (`AccessHandlePoolVFS`) in a runtime-owned Web Worker, behind domain query ports.
   The app does no catalog storage I/O at ordinary startup; first catalog entry opens
   the service. A serialized worker owns the pool across navigation, and an origin
   Web Lock coordinates access. Installation stages a validated candidate in one of
   two OPFS slots, then commits IndexedDB receipt metadata as the slot authority. The
   previous slot remains available for bounded recovery; OPFS and IndexedDB do not
   share an atomic transaction. Unsupported OPFS/worker environments report the
   catalog unavailable. Native records and provenance sit beside a normalized read
   model. Locally authored climb and playlist aggregates use the shared `AppLibrary`
   boundary. The PWA and iOS package use independent browser-managed IndexedDB
   repositories with versioned codecs and atomic optimistic updates; the Android package
   injects one persistent native SQLite database with serialized revision transactions.
   Climb storage additionally owns explicit lifecycle commands. Library backup uses the
   same strict codecs on every platform; web and iOS use a bounded stability check across
   their two stores, while Android captures a coherent whole-library snapshot in one
   database transaction. Android restores both aggregates atomically with a durable
   verification barrier; web/iOS retain the per-store outcome contract. Portable
   restore remains a local file workflow.
3. **Catalog Providers** — source-specific import/sync adapters. Kilter is first;
   later Aurora-family and MoonBoard providers are separately researched. Network,
   auth, reconciliation, and policy metadata remain outside domain and UI code.
   The PWA and private Android APK consume the approved older offline Fullride snapshot
   with explicit download consent. Android packaging requires an explicit local artifact
   input; compile-only APKs omit the catalog. An isolated Android 36 arm64 / WebView 133
   APK passed exact-byte delivery, consented install/query through the ordinary module
   Worker and SQLite WASM, and airplane-mode reopen/list resolution using OPFS and Web
   Locks. This proves packaged offline catalog operation for that test stack, not general
   Android parity or board control. The binary remains private and public distribution
   approval is unresolved. The bundled snapshot's source freshness is unknown and it never
   refreshes itself, and the query surface does not establish current or complete
   official-app coverage. Kilter
   catalog work proceeds independently of invited sharing and native iPhone proof.
   The catalog build tooling (`web/scripts/build-catalog-snapshot.py` and
   `web/scripts/catalog/`) derives the Fullride artifact from Boardsesh's public Kilter
   snapshots: it pins hardware to the generated board definition's layout revision,
   rewrites role codes to product-7 ids by name, preserves upstream UUID spelling and
   frames, records every upstream identity's status, and emits a schema-3 manifest. With
   a previous artifact it carries forward every app-visible climb missing upstream
   (`climbs.upstream_removed_at`), assigns the next version, and fails closed through
   update guards before writing. A weekly scheduled workflow (enabled 2026-10-20) publishes
   accepted versions create-only to a private catalog bucket via keyless CI identity;
   the separate `privateCatalog` function serves the latest manifest and artifacts to
   admitted Firebase accounts and has no access to the vault. The app's same-origin
   install path accepts schema 2
   (legacy) and schema 3 (`boardsesh-kilter`) manifests; a schema-3 offer must match the
   installed definition's layout revision. One presentation module derives source
   wording, provenance and the rating scale from the installed manifest.
   Signed-in updates reach Android through a `CatalogUpdateSource` port
   (`web/src/catalog/update-source.ts`): the native `PrivateCatalog` plugin calls
   `privateCatalog` (compiled-in endpoint, enabled only for release-configured native
   auth) with the Firebase session the vault uses, so tokens never reach JavaScript. It
   stages the manifest and a size- and SHA-256-verified artifact (checked against the
   manifest and `X-Catalog-SHA256`) under app-private `noBackupFilesDir/catalog/`, renaming
   atomically after an account/epoch check, and keeps only the staged manifest and the
   newest artifact. `CatalogAssetWebViewClient` serves exactly those files at
   same-origin `/catalog/private/manifest.json` and `/catalog/private/<file>`, so the
   catalog service reuses the bundled install path (same-origin, hash-checked, A/B slots)
   with a different base path. The service owns cadence (3.5 days, or forced from
   Manage), dismissal, the never-downgrade and layout-revision rules, and prefers a remote
   offer for a signed-in first install. The web/PWA and iOS runtimes use
   `noCatalogUpdates` (always unconfigured).
4. **Controller Profiles & Transports** — profiles own discovery and command
   encoding; transports own platform I/O. The first pair is Aurora API level 2/3 over
   Web Bluetooth: deterministic framing/checksum/multi-packet encoding, serialized
   Nordic UART writes, explicit connection lifecycle, light/clear operations, and
   bounded latest-frame-wins preview. A collapsed, local-only capacity diagnostic uses
   the same queue with bounded cases, optional inter-write pacing, sanitized timing
   traces, hard timeout/disconnect, and explicit clear/reconnect recovery; it does not
   infer hardware limits from encoder speed. The existing API-2 policy shares that queue:
   normal writes use 20 ms pacing, static scenes are bounded to one 127-light packet,
   and the editor's absolute-time animation scheduler sends complete scenes of at most
   20 lights at up to 2 FPS with one frame in flight and stale deadlines coalesced. Since
   omitted lights replace rather than preserve the previous scene, sparse delta frames
   are forbidden. Refused playback never rewrites saved assignments. The Capacitor
   package supplies `NativeBleByteTransport` behind the same port. Its own
   composition root injects native I/O into the shared controller and library runtime;
   browser inspection of prototype assets exposes unsupported control. A storyboard-
   backed scene delegate forwards cold and warm URLs through Capacitor's existing
   application delegate proxy. Device
   selection is explicit and session-only. Android retains the active link on pause,
   blocks new batches and retries the same device once on resume after a reported
   loss during pause or the first three seconds after resume. iOS disconnects on pause and requires explicit reconnect.
   Copied buffers, FIFO batches, generation checks, discovered write modes, and native
   operation timeouts enforce the transport contract. Real iPhone delivery remains unverified.
5. **Board Renderer** — definition-driven geometry, role colors, and selection.
   For the exact Fullride ID and revision, the private/local prototype resolves one
   immutable, affinely calibrated reference-image underlay beneath 305 semantic
   placement groups. A renderer-only dark-background color treatment keeps bright LED
   rings legible without changing the immutable source or calibration. The shared
   independently authored schematic SVG artwork remains
   mounted until the raster loads and is the complete error, other-definition, and
   distributable fallback. Coordinates, hit testing, focus, overlays, and LED mapping
   always come from the generated definition; pixels never become domain geometry.
6. **Climb Browser** — the implemented source-neutral My Climbs/Drafts/Trash
   list/detail surface drives the renderer and controller for locally authored climbs.
   `CruxControlWorkspace` groups `BoardControlBar` and `ScreenAwakeControl` in a
   persistent header above navigation and editing. The connection bar owns explicit
   Connect/Reconnect actions. Mobile climb detail retains a connection row within its
   modal; desktop detail and playlist play-through use the workspace header without a
   duplicate row. Climb detail and editing share automatic scene lighting
   through `useEditorLighting`; view changes never request a Bluetooth chooser.
   The Kilter catalog surface opens its runtime service on first entry and shows
   explicit Manage/download consent. Its parameterized SQLite adapter combines name,
   angle, inclusive grade bounds, minimum rating within the installed manifest's scale
   (0–3 legacy, `qualityScale` for schema 3), minimum distinct ascensionists
   at that angle and literal setter-substring search across the installed catalog
   before pagination. Rating and sends sort descending, rounded displayed grade sorts
   ascending or descending, and name sorts case-insensitively ascending; rating is
   the default and UUID ascending breaks ties in every mode.
   Cursor v2 binds snapshot/layout revision, all normalized filters, sort and page
   size, plus the final inspected sort rank/value and UUID. Explicit keys for invalid
   statistics preserve continuation through projection-rejected rows. Each request
   inspects at most 250 candidates for a default 25-row page; stale or mismatched
   cursors are rejected, and no total-result count is claimed.
   `CatalogBrowser` owns committed query state; `CatalogFilterDialog` owns the draft
   grade/rating/sends/setter sheet. Apply validates and commits together; Cancel,
   Escape and native Back discard the draft. Reset affects the draft, and applied
   chips remove individual committed criteria. Query changes invalidate selection,
   page history and stale responses before publishing new results. Name, angle and
   sort remain beside results; filter persistence across restart is not guaranteed.
   Catalog rows supply rating/send metrics through an optional shared viewer slot
   without changing authored records, and reuse read-only detail and lighting.
   The adapter probes the optional `climbs.upstream_removed_at` column once per
   snapshot; dated climbs project `upstreamRemovedOn`, which shared rows, detail and
   playlist rows render as a "Removed upstream" badge. Install validation accepts the
   column's absence and rejects non-date markers.
   Hold selection, hold count, grade-consensus accuracy, personal sent/liked state,
   other remaining official filters and provider-climb URLs remain deferred. The
   older snapshot retains unknown freshness and has no auto-refresh.
7. **Route Editor** — a reducer-driven responsive workspace edits unrestricted local
   climbs, coalesces lifecycle-aware autosaves, exposes conflict/failure recovery, and
   composes the renderer with `useEditorLighting`. Connected-board scene changes are
   debounced for 180 ms and sent through the controller's latest-frame-wins preview
   queue; a connected transition also schedules the current scene. Scene-content keys
   prevent metadata edits or repository refreshes from restarting unchanged scenes.
   Effects preflight capacity before their initial queued frame and start scheduling
   only after that frame is applied. Retry lighting is shown only for blocked or failed
   lighting while animation is not running. Automatic lighting never initiates
   connection. Provider adapters own future
   source-native encoding and optional publication. Versioned effect
   groups share one two-pass pure frame engine: assignment effects render first, procedural
   spatial layers target definition geometry without fake assignments, and semantic role
   holds are reasserted last when a spatial background exists. Assignment-only effects
   intentionally animate explicitly assigned role holds. Version 1 dispatch preserves
   existing saved recipes; version-2
   spatial presets default to 90–150-second closed themed trajectories, and explicit
   upgrades preserve authored settings except the version and max(old period, new default).
   Prepared geometry and bounded per-group held-frame/path reuse avoid repeated spatial work.
   The Add a preset picker offers fourteen v2 backgrounds, including Curious Bumblebee; the bee uses a
   seeded six-stop hover/flight/dart tour and independent body/wing palette slots. Stable
   tide/spiral samples carry their target bands through loop joins, reverse paths retain
   actor ordering, and Pong plans each paddle to its own wall contact.
   API-2 decorative colors avoid exact encoded role colors and black after quantization; this
   protects encoded bytes rather than promising perceptual contrast. Saved recipe snapshots,
   dynamic target masks, deterministic footprints, and a conservative reserve plan feed the
   existing complete-scene BLE scheduler. Empty spatial scenes are valid animation frames.
   The snapshot-backed spatial registry supports fifteen kinds, including the v2-only
   Fireflies, Shooting Stars, Jellyfish, and Embers. These four recipes carry only
   their kind; shared group fields own palette, period, intensity, reserve, seed, and
   targets. Their default reserves are 8/6/9/10 lights and their default periods are
   120 seconds. Strict draft and portable-playlist codecs reject v1 snapshots of
   v2-only kinds. The sparse renderer prepares Matrix lanes from full board geometry
   and masks intended cells without relocating them. Saved columns define its lane
   pool, with at most three simultaneous trails sharing the ten-light default as
   4/3/3; new Matrix groups use three columns and a 90-second period. The v2 Matrix
   renderer changes without migrating saved records or rewriting authored settings;
   original v1 rendering remains intact. Frogger is excluded from the picker; its registry entry,
   editor controls, codecs, and version-1/version-2 renderers remain available for saved
   recipes and imports. Browser playback is foreground-only. Direct clear, disconnect,
   visibility loss, leaving the relevant view, and capacity diagnostics cancel scheduling.
   On return to foreground visibility, the hook reapplies the selected scene through
   the same guarded `lightDraft` path, retaining connection, capacity, and applied-frame
   checks before animation resumes. Hidden pages never schedule background animation.
8. **Screenshot Import** — a local-only Kilter Android Fullride adapter hashes and
   analyzes selected PNGs sequentially, maps detected role rings through the immutable
   board definition, and presents an editable review before using the existing climb
   repository. Source bitmaps, canvas pixels, and object URLs are transient and never
   persisted or uploaded. A built-in 16-climb migration carries only checksum-linked
   titles and role/placement facts. Confirmed climbs are ordinary 40° drafts; exact
   content duplicates in active storage or Trash are skipped.
9. **Future: Logbook & Sessions** — local store of ascents/attempts/sessions with
   analytics; optional push to the Kilter API via the Sync Engine.
10. **Playlists** — an implemented platform-local repository behind `AppLibrary`
   (separate browser-managed IndexedDB databases on the PWA and iOS, one native SQLite
   database shared with climbs on Android), a responsive management surface, and
   exact-order board play-through for named, annotated,
   manually ordered local/provider climb references. Runtime resolution preserves
   unavailable Trash, missing, or incompatible-board entries without cross-database
   writes. Play-through keeps position ephemeral and delegates preview and automatic
   lighting to the shared climb-detail/controller boundary. Management and unavailable
   play-through views retain connection access through the workspace header. Available local
   entries expose Edit through the existing route editor; the workspace retains the
   source playlist ID and optional entry key in memory so Back resumes that list or
   play-through entry without changing persisted membership or navigation schemas.
   Portable export snapshots resolvable local climb content without sender-local IDs
   and preserves namespaced provider references in a strict independently versioned
   envelope. Fragment URLs are used only below the bounded URL limit; lossless JSON
   files remain available for every valid export. Android link sharing is disabled
   without a reachable public host; native file sharing remains available. Import performs a write-free
   compatibility preview, then creates fresh climbs in order and the fresh playlist
   last, with reverse-order compensation for partial failure. A CruxControl-local
   construct (no Kilter counterpart).
11. **Library Backup & Recovery** — the library workspace exports a versioned, bounded
   local JSON file containing all saved climb rows across installations (including orphan
   and Trash rows) and all playlist rows with ordered shared references, IDs, revisions,
   timestamps, metadata, and effect recipes. Web and iOS export read both independent
   stores twice with a bounded stability check and ask users to finish other-tab edits;
   they cannot provide a cross-database atomic snapshot. Android uses one native
   transaction for a coherent read of both aggregates. Restore validates the whole file,
   then adds missing IDs, skips identical records, and blocks differing IDs without overwrite or
   replacement IDs. Android commits both aggregates atomically and holds recovery
   until post-commit verification completes. Web/iOS stores commit independently,
   so a playlist failure after a committed climb batch is reported as a partial
   outcome for retry; no compensating deletion is used. Bounds are 25 MiB UTF-8,
   10,000 climbs, 1,000 playlists, and 100,000 references. The workflow operates on
   saved contents in the existing origin and does not rewrite schemas or upload data.
12. **PWA Update Admission** — the app owns the native service-worker registration and
   observes waiting/installing workers from the Workbox-generated prompt-mode output.
   `skipWaiting` and `clientsClaim` remain false and registration injection is disabled so
   no unmanaged helper can reload another tab. Each admitted tab holds a shared Web Lock;
   explicit apply releases it and requests the same lock exclusively with `ifAvailable`.
   Apply is gated by editor, modal/import/backup, pending mutation, dirty-list,
   play-through, visibility, and BLE session/operation state. A competing tab leaves the
   requester protected until it can reacquire shared admission. Unsupported Web Locks
   retain the waiting worker and direct the user to close and reopen. Controller identity
   is captured across admission; a changed controller blocks the workspace and requires an
   explicit reload. After activation is posted, timeout keeps editing disabled and the
   exclusive lease held until reload or close; only the requesting tab reloads when its
   captured worker controls it.
13. **Future: ML Pipeline** — offline (Python): feature extraction from the catalog →
    training dataset → grade-prediction model. Exports a model for in-browser
    inference (ONNX Runtime Web / WASM); feeds prediction + recommendation features back
    into the app.

## Intended independent preservation boundary

The [preservation epic](../.work/archive/epic-library-preservation.md) owns an
independent recovery boundary for private authored libraries. It must reuse the
versioned whole-library contracts where sound, support automatic private online
backup and portable files, retain prior versions and verify recovery after local
origin/device loss. The web and iOS stores need a bounded consistency check across
their independent databases; Android can read both aggregates in one local transaction.
The Android design binds protection receipts to committed aggregate revisions and
retains immutable copies; account recovery must work on an independent installation.
An empty installation cannot supply deletion authority over retained backups.
The intended trust boundary permits service-managed encryption with recoverable
owner accounts; it does not require operator-blind encryption or a separate
user-managed decryption key. Account recovery must not depend on the lost device.

This boundary is separate from group publication and provider catalogs. Platform-local
authoring remains authoritative for offline work: browser-managed IndexedDB on the PWA
and iOS, and app-private SQLite on Android. Android's native database provides a coherent
local snapshot, but a copy on the same device is not independent recovery. Backup
availability and sign-in cannot gate local reads or saves. Acknowledged protection must
identify the saved revision represented in an independently verified copy. Native
Firebase Auth with Credential Manager and a narrow authenticated GCS gateway are
selected for Android dogfood, reusing the existing project resources. The bounded
proof passes synthetic operator-assisted cloud download and portable-file import
into an independent installation. The native account/file transport is implemented
and the application service deployed; live transport acceptance passes. A configured
`library-v1` release APK passes non-debuggable and proof-surface exclusion checks.
Android account/status/history surfaces, foreground automatic backup and integrated
cloud recovery UI pass synthetic emulator acceptance: automatic edits and order,
offline restart/reconnection, pending-upload process death, and separate empty-install
app recovery. Structured cloud recovery, cancellation, conflict blocking and relaunch
also pass. Recorded phone checks verify preservation, imports and automatic private
backup. The owner confirms Fullride lighting, clear, effects, connected playlist
play-through, background/reopen, disconnect/reconnect and offline use. These are
owner observations, not instrumented radio measurements. Catalog-specific playlist
lighting, Trash/restore actions and angle changes lack scenario-specific physical
evidence; catalog playlist resolution has software/emulator coverage. Independent
review is complete and required CI passes; merge and delivery remain separate.

The application design separates a `library-v1` namespace with 512 immutable
25 MiB copies (`00000`–`00511`) from the unchanged 32-slot proof pool. Four bounded
`acceptance-v1/r001`–`r004` pools use the application algorithm outside user history.
Server readback must verify each acknowledged copy. Native transfer uses files in
`noBackupFilesDir` and bounded bridge chunks rather than whole-file bridge payloads.
Capacity exhaustion pauses uploads; there is no automatic pruning. Service costs
are usage-priced, with no fixed $25/month plan; existing $5 budget alerts are not caps.

The automatic-backup durable-state checkpoint is implemented with a preserving
SQLite v1-to-v2 migration; synthetic emulator upgrades preserve complete libraries
and playlist ordering through restart. The coordinator and UI are implemented.
A SQLite aggregate revision and durable pending record bind
an exact receipt to saved work. Atomic whole-library restore and a verification
barrier precede renewed uploads. Foreground scheduling coalesces changes for 30
seconds with a 60-second maximum wait; it makes no Android background-execution
promise. Status, Manage, account, history and recovery surfaces expose exact
protected revisions, pending offline changes, retained-copy capacity and retry.
Transient failures retry at 5/15/60 seconds and on foreground/network changes.
A rejected upload keeps its sealed bytes without a timed retry. If retry still
rejects it, only a newer nonempty revision can replace it after a fresh unchanged
listing confirms the slot remains empty. The app seals and verifies the new
stage before atomically replacing the pending reference. An exact remote match
still requires verified readback. See the [gateway release check](../prototypes/firebase-vault/README.md#refresh-the-existing-library-gateway). Recovery reviews a retained copy and blocks uploads until atomic restore
and verification complete. Local recovery verification runs before network and
account admission and can retry offline or signed out; an actual content mismatch
keeps the recovery hold. An admitted library that becomes empty while retained
history exists returns to discovery rather than uploading an empty replacement.
At 512 retained versions, new copies pause without
pruning while ordinary offline saving remains available.
The PWA needs no retrofit for this Android milestone; iOS retains IndexedDB.
Browser/native file-delivery and scheduling limits need proof before promising automatic
file copies.

The Android package disables OS Auto Backup and excludes app data domains from the legacy
backup rules and Android 12+ cloud-backup/device-transfer rules. Merged-manifest and
resource inspection of a private APK confirmed those rules are packaged. This is an
explicit app policy, not evidence that every OEM transfer path has been tested. Future
recovery admission must treat any unexpected nonempty or OS-restored library as untrusted
until deliberate account or portable-file recovery resolves it; it cannot authorize an
upload.

Everyday use with real authored climbs requires verified automatic private online
protection, clean-install recovery, physical owner-phone/Fullride acceptance and
required review/delivery checks. Owner-controlled
portable-file recovery is an independent second path and does not satisfy the online gate
by itself.

## Data Flow

### Dedicated wall console (target)

Use the existing React workspace and the Android build in `prototypes/ios/`.
One foreground controller session drives the Fullride through the existing native
BLE adapter. The tablet owns the working SQLite library. Changing climbers changes
local attribution only. Keep catalog installation, owner authentication and backup
independent of that selection. No server or second client participates in lighting.
Treat a phone handoff as a verified one-time restore. Keep one active writer and
check backup ownership and retention before enabling uploads on a second install.

### Deferred personal-device collaboration

The shared contribution library is not implemented. Its design must distinguish
  explicit publication and group updates from platform-local authoring and personal
playlists. It should reuse existing versioned snapshot validation, board-definition
compatibility, renderer/controller composition, and local recovery mechanisms.
The verified [invited-library comparison](../.research/analysis/briefs/invited-offline-library.md)
conditionally recommends an Access-protected Worker API with D1 and retains Supabase
as an alternative. The first access capability must validate the actual account,
hostname, mobile session, and protected API routes before production selection.
The [iOS client comparison](../.research/analysis/briefs/ios-shared-client.md)
recommends proving a Capacitor shell before considering a native-view UI migration.

### Existing native package

An isolated [experimental Capacitor shell](../prototypes/ios/README.md) packages the
existing screens under a separate app identity. Its dedicated entry point composes
native BLE and lifecycle plugins, disables PWA generation, and omits service-worker
registration and the update coordinator. The normal browser entry retains update admission.
On iOS, climbs and playlists still use browser-managed IndexedDB. On Android, the same
shared runtime injects an `AppLibrary` backed by one persistent native SQLite
database; strict codecs and revision checks are shared with the browser repositories, and
`readSnapshot` reads both aggregates in one native transaction. The database uses WAL and
FULL synchronization. Android emulator checks have verified synthetic restore, edit/save,
force-stop/relaunch, and same-signature update preservation. Separately, the private catalog
APK passed the offline worker flow described in Catalog Providers on Android 36 / WebView
133. Separate phone checks and owner-observed Fullride acceptance pass within the
limits stated in the independent preservation boundary; synthetic automatic online backup
and integrated recovery also pass. The Capacitor configuration sets
`loggingBehavior` to `none` to suppress bridge payload logs; inspection of a private APK
confirmed the bundled setting, and fresh Logcat windows during export, recovery/edit, and
relaunch contained neither the synthetic marker nor the full backup payload. The iOS
simulator has separately passed
synthetic-data startup, scene/lifecycle, safe-area, focus, application-update preservation,
and a complete Save to Files backup/restore
round trip. Real-board BLE, real-device storage pressure, and authentication remain
unverified on iOS. The observed startup screenshot showed status-bar and app-control safe
areas without overlap.
Access design must account for the native origin and session return path; its existing
same-origin web units are held for revision. Backup handoff is platform-specific: iOS
writes UTF-8 JSON in the app cache and passes the Filesystem URI to Share; successful
sharing removes that cache copy, while cancellation or rejection retains it until the next
export preflight for a nested destination. Android uses Storage Access Framework
`ACTION_CREATE_DOCUMENT` and reports success only after the selected provider's UTF-8
output stream closes. Picker cancellation is distinct from failure. If activity
recreation interrupts a save before the output stream opens, the library remains
unchanged, although the provider may leave an empty destination; the current-source
Android flow passed isolated-emulator checks: exports were read back from the selected
Downloads provider, one restored offline into a separate empty installation with an exact
canonical comparison, and the recovered library's edit survived force-stop/relaunch. A
same-signature update also preserved the source library. This synthetic local-provider
proof does not establish a cloud upload, physical-phone behavior, or every OEM transfer
path. Native bootstrap/update integration still requires explicit adapters or proof,
rather than assuming all browser facilities carry over.
The intended boundary uses current membership authorization, explicit retry-safe
publication, stable contribution identities, and immutable source revisions.
Locally retained copies record source provenance without surrendering local ownership;
source updates require explicit acceptance, and withdrawal never deletes personal data.
The static PWA and local repositories remain the client foundation. Existing portable
file imports do not establish ongoing shared identity. No collaboration service is
implemented or provisioned yet.

### Current and established module flows

```
Provider source ──▶ Catalog adapter ──▶ native + normalized local catalog
Signed-in Android: privateCatalog ──▶ PrivateCatalog plugin (verified, app-private)
  └──▶ same-origin /catalog/private/ ──▶ catalog service (explicit Install) ──▶ A/B install
                                                │
Board definition ──▶ Installation registry ─────┼──▶ Browser / Editor / Logbook
         │                                      │              │
         └──────────────────────────────▶ Renderer              ▼
                                                   controller command
                                                           │
                               Controller profile ◀────────┘
                                         │
                             Byte transport ──▶ Physical board
                             ├─ Web Bluetooth (PWA)
                             └─ Native BLE (Android owner-observed Fullride acceptance; physical iPhone untested)

Editor ──▶ Local climb repository ──▶ platform AppLibrary adapter
  │               (versioned + optimistic)       ├─ PWA / iOS: browser-managed IndexedDB
  │                                               └─ Android: native SQLite database
  ├──▶ Renderer ──▶ SVG board surface
  ├──▶ Saved effect snapshots ──▶ two-pass frame engine ──▶ role-protected scene
  └──▶ Light controller ──▶ existing capacity policy ──▶ controller profile / transport

Kilter screenshot PNG ──▶ transient local analysis ──▶ editable definition-mapped review
                                                        └──▶ deduplicated 40° draft ──▶ Local climb repository
Supplied 16-climb facts (no pixels) ────────────────────┘

Lists ──▶ Local playlist repository ──▶ same platform AppLibrary adapter
  └──▶ read-time climb resolver ──▶ available / Trash / missing entry view
  │                                └──▶ ephemeral play-through ──▶ Renderer / controller
  ├──▶ portable snapshot envelope ──▶ fragment URL / JSON file
  └──◀ preview + compatibility gate ── imported envelope
                 └──▶ fresh climb copies, then fresh playlist (compensated on failure)

Library workspace ──▶ backup service ──▶ bounded local JSON file
  ├─ PWA / iOS: bounded two-store stability check
  ├─ Android: one-transaction native readSnapshot
  └──◀ imported file ──▶ full review/conflict gate ──▶ platform missing-only restore

App runtime ──▶ update coordinator ──▶ prompt-mode Workbox registration
  └──▶ shared admission lock ──▶ workspace safety gates ──▶ exclusive apply ──▶ requester reload
```

Local climb reads and writes are fully offline. Installed catalog reads are local;
manifest metadata and snapshot download require network only after opening Manage and
choosing the explicit download action. On signed-in Android, opening the catalog or
returning to the foreground may run the cadence-gated update check, which fetches only
the private manifest; downloading and installing a new version always wait for an
explicit tap. Nothing replaces the installed catalog automatically.
Network and device I/O stays behind adapters, including catalog providers,
controller transports, the private vault and native portable-file delivery. Domain,
rendering, browsing, editing, and logging remain testable without hardware or network.

## Conventions

- **Ports & adapters at real edges.** Provider APIs, catalog storage, and controller
  transports sit behind typed interfaces; UI/domain never call Web Bluetooth,
  `fetch`, `wa-sqlite`, or provider-native SQL directly.
- **Three-axis composition.** Board definitions, catalog providers, and controller
  profiles vary independently and meet only through an explicit installation.
- **Namespaced immutable identity.** Links and user data reference provider + source
  ID + layout revision, never a bare climb ID or mutable display name.
- **Preserve source truth.** Normalized tables are query projections. Native payloads,
  grades, versions, attribution, and provenance remain available for reconciliation.
- **Single source of truth.** The local SQLite catalog is the community read model.
  Platform-local library storage is authoritative for authored climbs, playlists, metadata,
  and ordered references: separate browser-managed IndexedDB databases on the PWA and iOS,
  and one native SQLite database in the Android package. The future logbook store owns
  personal activity.
- **Local backup semantics.** Backup captures saved records from the existing climb and
  playlist stores, including Trash, orphan rows, other installations, shared references,
  revisions, and recipes. Web and iOS export stability checks are bounded because their
  stores cannot share one transaction; Android reads the two aggregates in one native
  transaction. Restore validates before writes and preserves IDs. Android restores
  atomically with a verification barrier; web/iOS treat a playlist failure after
  a committed climb batch as a reportable partial result for retry.
- **Safe update admission.** A waiting worker never activates or reloads a tab on arrival.
  The coordinator protects the lifetime of editing, dialogs, imports, backups, repository
  mutations, list play-through, and BLE sessions/operations, then uses shared Web Locks
  for normal tabs and an exclusive `ifAvailable` lease for explicit apply. Admission and
  controller identity are checked at the version boundary; activation timeout remains
  protected until the user reloads or closes the tab. Browsers without Web Locks use the
  natural waiting lifecycle with close-and-reopen recovery.
- **Generated over hand-written.** Catalog data, feature tables, and the model
  come from pipelines, not manual curation.
- **Offline-first.** Every read works without network; sync is a background
  reconciliation, not a precondition.
- **Image-minimizing imports.** Screenshot recognition runs entirely in the client;
  decoded bitmap/canvas resources are released after analysis, while selected File
  references and object-URL evidence remain only through review. None enter durable
  storage or network I/O; only the confirmed climb aggregate reaches the platform
  library adapter.
- **Static-first distribution.** The web app is a client-side, installable PWA
  configured for future static hosting on Cloudflare Workers (Static Assets); live
  deployment still requires operator setup and acceptance. The production app has no
  shared collaboration database. Android integrates account-protected backup through
  the [private-vault service](../prototypes/firebase-vault/README.md), with bounded
  Firebase authentication and recovery infrastructure selected for Android dogfood.
  Native application transport is implemented and the service deployed; live
  transport acceptance passes. The Android coordinator and recovery UI are integrated,
  with separate empty-install recovery verified on synthetic emulators.
  The PWA and iOS prototype use
  browser-local storage; the experimental Android package uses its app-private SQLite
  library. Each client's local storage remains independent. The current hardware edge
  is the board over BLE. A
  future provider adapter may connect to the Kilter sync API, and a narrowly scoped
  service is allowed for independent private recovery, the deferred invited
  contribution library or a provider constraint demonstrated by research. A private
  backup service holds owner-private recovery copies; group access never grants
  access to them. Any collaboration service owns explicit
  group contributions and necessary access data, not private drafts or playlists.

## Key Dependencies

The architecture's intended dependency set. React, Vite, wa-sqlite, Comlink, and
vite-plugin-pwa are installed; ONNX Runtime Web arrives with its ML feature.

| Dependency                                  | Role                                                                                                                                                                                                           |
| ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| React 19 + Vite 6 (TypeScript)              | Client-only SPA framework + build tooling                                                                                                                                                                      |
| `wa-sqlite` (`AccessHandlePoolVFS`)         | In-browser SQLite catalog read path in a Web Worker; catalog IndexedDB fallback is deferred                                                                                                                    |
| Browser IndexedDB                           | Independent versioned, atomic, browser-local authorities for climbs (Draft/Finished/Trash lifecycle) and playlist aggregates on the PWA and iOS package                                                          |
| `vite-plugin-pwa` (Workbox)                 | Service worker + manifest — offline shell and installability; prompt-mode waiting worker consumed by the app-owned update coordinator                                                                        |
| Web Locks API                               | Shared per-tab admission and exclusive, `ifAvailable` update apply coordination                                                                                                                               |
| Web Bluetooth API                           | Explicit Android/desktop Chromium session and Nordic UART writes to the board                                                                                                                                  |
| Capacitor 8.4.3 + BLE 8.3.0 + App 8.1.1      | Experimental iOS/Android package: bundled shared UI, native byte transport, foreground lifecycle; no background BLE mode                                                                                       |
| Capacitor Community SQLite 8.1.1             | Android app-private library database behind `AppLibrary`, with serialized revision transactions and a coherent snapshot; synthetic automatic backup/app recovery and owner-phone/Fullride acceptance pass; independent review is complete and required CI passes; merge and delivery remain separate                   |
| Playwright                                  | Production-build Chromium smoke for climb lifecycle persistence and responsive editor behavior                                                                                                                 |
| BoardLib (Python)                           | Legacy bootstrap and sync-protocol reference; not a verified current catalog source                                                                                                                            |
| Kilter sync API                             | Legacy protocol reference; current availability and coverage are unverified                                                                                                                                   |
| ONNX Runtime Web (WASM)                     | In-browser grade-prediction inference (GBT→ONNX export)                                                                                                                                                        |
| Cloudflare Workers (Static Assets)          | Distribute the installable PWA to friends; no app server. Deployed via GitHub Actions + `cloudflare/wrangler-action`, CI-gated. See [cloudflare-deploy brief](../.research/briefs/cloudflare-deploy/parent.md) |
| Climbdex / Grip Connect / fake_kilter_board | Reference implementations (search, BLE, protocol)                                                                                                                                                              |

**Framework: React 19 + Vite 6, TypeScript, client-only SPA** — chosen for
distribution robustness (static bundle, no server runtime, deepest ecosystem for
Web Bluetooth + in-browser SQLite + ONNX inference). No SSR is used (Web Bluetooth
requires a client context). See [briefs/foundation-pwa-sqlite.md](briefs/foundation-pwa-sqlite.md).

## Biggest Risks

- **Loss of irreplaceable local work.** Browser-local repositories, the Android app-private
  database, and manual exports do not guarantee recovery after origin eviction, app/device
  loss or failed migration.
  Intended protection combines independent versioned online backup, portable files,
  honest pending/offline status and verified restore drills. Local persistence
  permission alone is insufficient. Portable-file and bounded operator-assisted cloud
  recovery pass synthetic emulator proofs. Android automatic backup and recovery UI
  pass integrated empty-install acceptance on synthetic emulators; phone preservation/backup
  checks and owner-observed Fullride acceptance also pass. The local native SQLite store
  is on the same device and does not meet that independent recovery boundary.

- **Web Bluetooth reliability** across OS/browser versions — deterministic transport and
  renderer coverage exercises mapping, light/clear, animation, and the existing API-2
  envelope. The 127-light static and 20-light/2-FPS animation profile remains unchanged
   and applies only to that configured controller path; device-level acceptance for other
   firmware, browsers, and API levels still requires its own evidence.
- **Sync API drift / auth.** The Kilter API is undocumented and may change;
  personal data (ascents/bids) is auth-gated.
- **ML signal quality.** Whether hold-placement features predict consensus grade
  well enough to be useful is an open empirical question — validate early.
- **Layout specificity.** The Fullride definition is now generated, immutable, and
  validated with 305 controllable placements; renderer/editor/controller seams consume
  it through typed contracts. Every future board still needs its own sourced,
  revisioned definition and compatibility declaration.
- **Provider access and rights.** APIs and exports are unstable, and technical access
  does not establish redistribution permission. Every provider needs explicit policy,
  provenance, refresh, and deletion handling. The private Fullride renderer currently
  bundles a supplied Kilter reference image for local use only; public distribution is
  gated on permission or replacement. Removing its exact-ID/revision resolver restores
  the self-contained schematic path without a data migration.
- **False universality.** Aurora-family controllers share machinery, but layouts,
  firmware generations, and MoonBoard protocols differ. Compatibility is declared
  and tested per controller profile.
- **Catalog scale.** Multiple community catalogs can exceed practical bundle/browser
  limits, so catalogs are partitioned and installed per provider/layout.
- **iOS control and preservation.** A future iPhone client would need proven native
  BLE, local persistence and authentication. Framework documentation does not establish
  board compatibility or storage survival. Retain shared protocol/domain behavior;
  test native lifecycle, export/restore and origin migration without altering the
  existing personal library. Web-only browse mode does not fulfill iPhone control.

## History

- [Original north-star ideation doc (superseded)](architecture/history/north-star.md).
