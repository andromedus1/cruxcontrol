# CruxControl

CruxControl is a local-first app for creating climbs, browsing the Kilter community
catalog, and controlling a home **Kilter Fullride 7x10**. The installable web app runs
in Android and desktop Chromium, connects through Web Bluetooth, and stores personal
climbs and lists in browser storage. An experimental Capacitor package targets Android
with native BLE, one native SQLite library database, and optional automatic private
online backup. That Android app has passed owner-observed acceptance on a physical
phone and Fullride and is in everyday use, with the original climb library imported
and protected by verified portable and online backups. Local use needs no account or
application server.

## Next milestone

[One Android tablet at the wall](.work/active/epics/epic-wall-console.md) will
let everyone use the same Fullride and local library. Tablet layout and hardware
acceptance are pending. The existing phone stays in use until a verified handoff.
See the [roadmap](.work/backlog/roadmap-next-milestones.md) for deferred work.

## What works now

- Create unrestricted climbs on a recognizable 305-hold board, use the four Kilter
  roles or any of the controller's 256 packed colors, and autosave locally.
- Move climbs between **Draft**, **Finished**, and recoverable **Trash** without losing
  their identity or contents. Trash remains until you explicitly choose **Delete forever**.
- Organize climbs into multiple named lists, reorder them, play through them on the
  board, and share complete lists by bounded URL or JSON file. Edit a local climb from
  a list and return to the same list or play-through entry. Play-through announces the
  climb and position and moves keyboard focus to the enabled navigation button when
  reaching either end. Dismissing the device's share sheet reports cancellation without
  an error alert.
- Download and restore a bounded whole-library JSON backup containing saved climbs,
  Trash, orphan climbs, all installations, playlists, shared memberships, IDs, revisions,
  timestamps, and animation recipes. Recovery adds missing IDs, skips identical records,
  and pauses on conflicts without overwriting current data. Android restores both
  aggregates atomically with a verification barrier. On web/iOS, a playlist-store
  failure after a committed climb batch is reported as partial and can be retried
  with the retained file.
- Installed PWA updates wait for an explicit **Update and reload** action. The app keeps
  the workspace available while a new worker waits, but blocks applying it while an editor,
  list task, import/backup flow, pending library write, play-through, or board session is
  active. **Later** dismisses the banner while retaining an update entry; tabs coordinate
  through a shared browser lock, and browsers without Web Locks use close-and-reopen
  recovery instructions.
- Browse Kilter community climbs compatible with the configured Fullride, installed only
  after explicit consent. Signed-in Android installs a Boardsesh-derived catalog that is
  rebuilt weekly with append-only safety checks, checks for new versions about twice a
  week (or on demand), shows the changes, and installs only when you tap; climbs removed
  upstream stay available with a "Removed upstream" badge. The web app and signed-out
  devices use the bundled, explicitly older offline snapshot without live updates.
  Filter by name, angle, grade range, minimum rating, minimum distinct ascensionists
  at the selected angle, and setter; sort by rating, sends, difficulty, or name; and
  light any result on the board. Filters run over the whole installed catalog with
  stable 25-row pagination. Catalog climbs can be added to lists, and catalog absence
  or failure leaves authored climbs and lists available.
- Move from a viewed climb to the next or previous one in My Climbs or catalog results
  (continuing across catalog pages) by swiping left or right, with the ‹ › buttons and
  position in the detail header, or with the arrow keys. Play-through accepts the same
  swipes and keys. The board relights where you stop, and the ends announce "First
  climb" or "Last climb".
- Import Kilter Fullride screenshots through a local review-and-correction flow, or
  import the supplied set of 16 climbs as ordinary 40° drafts. Screenshot pixels are
  never uploaded or persisted.
- In the PWA, connect the physical board from a supported Android or desktop Chromium
  browser. Selected climbs, saved effects, and hold/effect edits then light automatically.
  Connect/Reconnect remains
  an explicit action in the persistent workspace header beside **Keep screen awake**.
  **Retry lighting** appears when lighting is blocked or fails and animation is not running.
  The existing API-2 profile supports complete static scenes of up to 127 lights and complete
  animated scenes of up to 20 lights at 2 FPS; unsafe scenes are preserved but refused
  rather than silently truncated.
- Save and edit assignment effects and independent background presets, including
  Ocean Tide, Tie-dye Spiral, Matrix Rain, Snake, Beach Ball, Pac-Man, Pong, Bird
  Flock, Frogger, a fading circled inverted pentagram, and Curious Bumblebee. Version-2
  presets default to 90–150-second closed themed loops; Bumblebee adds wandering
  hover, flight, and dart phases with independently editable Body and Wings colors.
  Saved v1 recipes keep their original renderer until explicitly upgraded. Semantic route
  holds remain recognizable and animation capacity is preflighted before board playback,
  while intentionally empty frames remain valid animation output.

The installed PWA must remain in the foreground while an animation is playing. Page
visibility loss, disconnect, clear, or leaving the relevant view stops playback safely.
Returning to the foreground automatically lights the selected scene again when the
board is still connected and the normal capacity checks permit playback.
The persistent header groups board connection and the app-wide **Keep screen awake**
toggle above the library navigation and editor. A mobile climb-details dialog also
keeps connection controls accessible inside the dialog. **Keep screen awake** prevents
automatic screen timeout while the app is visible on supported browsers.
It starts off for each app session and requests screen wakefulness again when you
return to the app if still enabled. The device can
deny or release the request; the control shows its status and offers **Retry screen
awake**. Keeping the screen on uses more battery. Animation does not run in the
background or while the screen is manually locked.

The calibrated Fullride hold photograph is private, user-supplied source material for
local use. Public distribution requires permission or replacement artwork; the
definition-driven schematic renderer remains the distributable fallback. The original
Kilter reference documents and screenshot sources are also private inputs and are not
application assets.

The Boardsesh-derived catalog is community data, not official Kilter data, and is
distributed only to admitted signed-in accounts. The remaining official filters (hold
selection, hold count, personal sent/liked state), catalog updates on the web app and
iPhone, and public distribution of a catalog binary remain open. Invited shared libraries, publication to Kilter, logbook/session tracking, grade
prediction, recommendations, iOS board control, and other board models remain future
work. See [docs/VISION.md](docs/VISION.md) for the
broader direction.

Catalog `.db.gz` files are gzip download artifacts. Hosts must serve the gzip bytes
as `application/gzip`, with absent or `identity` HTTP `Content-Encoding`; a transport
compression layer must encode that representation again rather than merely label
its existing gzip bytes. The Vite development and preview servers enforce identity
for these paths. The installer checks compressed and raw sizes and the SHA-256 of the exact
downloaded gzip bytes;
do not bypass those checks to accommodate an incorrectly configured host.

## Wall art and slideshows

Choose **Lists → Import list → Wall art collection**. Review the pictures and
choose **Import as new list** once for each collection you want. Each creates
eight editable 40° local entries with fresh IDs. These are display pictures
only. They are bundled offline and stay outside the library until confirmed.

| Collection preview | Examples | Portable file |
| --- | --- | --- |
| [Winter Lights](examples/winter-lights.png) | North Star, Snow Day, Eight Nights | [JSON](examples/winter-lights.json) |
| [Spring Bloom](examples/spring-bloom.png) | First Tulip, Glasswing, After Rain | [JSON](examples/spring-bloom.json) |
| [Summer Skies](examples/summer-skies.png) | Sail Away, Surf Break, Campfire | [JSON](examples/summer-skies.json) |
| [Autumn Glow](examples/autumn-glow.png) | Maple Gold, Jack Lantern, Owl at Dusk | [JSON](examples/autumn-glow.json) |
| [After Hours](examples/after-hours.png) | Northern Veil, Orbit, Neon Diamond | [JSON](examples/after-hours.json) |

Choose **Play list**, set seconds per slide and press **Start slideshow**.
The default is ten seconds. Use **Keep screen awake** for continuous display.
Hiding the app pauses advance. Each slide is a separate still, so a static
picture can exceed the 20-light animation limit. See [tablet delivery](docs/TABLET.md).

## Development

CruxControl is a client-only React 19 + Vite 6 TypeScript PWA. The repository also
contains research, future catalog/ML foundations, and the agile-workflow substrate;
the deployed artifact is `/web`.

```text
/web       TypeScript PWA
/ml        Future Python grade-prediction pipeline
/docs      Foundation docs, briefs, and knowledge index
/.research Research corpus and source attestations
/.work     Delivery substrate and current work state
/.github   CI and gated Cloudflare deployment
```

From the repository root:

```bash
npm install
npm run dev
npm run build
npm test
npm run typecheck
npm run lint
npm run format
npm -w web run test:e2e  # build first
```

Node 20 or newer is required (see `.nvmrc`). `/web` is an npm workspace; `/ml` is a
separate Python project.

An experimental [Capacitor shell](prototypes/ios/README.md) packages the existing
screens for iOS and Android in a separate Node 22+ project. It reuses the shared
controller and requires explicit connection. The iOS prototype keeps the browser
library stores; Android injects the same library interfaces over one native SQLite
database and packages the older Kilter catalog snapshot. Synthetic emulator runners
verify restore, edit/save, force-stop relaunch, same-signature release updates, and
empty-install recovery from a portable backup file. On a physical phone, the owner has
confirmed Fullride lighting, clear, effects, connected playlist play-through,
background/reopen, disconnect/reconnect, and offline use, along with library
preservation across app updates. These are owner observations rather than instrumented
radio measurements; catalog-entry lighting from playlists, Trash/restore actions, and
angle changes have no scenario-specific physical evidence yet. A verified signing-key
backup protects future updates, not library contents.
The iPhone simulator has passed a complete Save to Files backup and restore round
trip; real-board operation, real-device storage pressure, and authentication remain
open before iOS support can ship.

Native Firebase Auth and a narrow authenticated GCS gateway are selected for Android
dogfood after a bounded operator-assisted recovery proof. Native account/file
transport is implemented and the service deployed; live transport acceptance passes.
Android foreground automatic backup, account/status/history surfaces and recovery
UI are implemented. Protection identifies the exact saved revision acknowledged by
server readback; offline edits remain pending with retry available. The service
retains 512 immutable whole-library copies and pauses at capacity without pruning.
Synthetic acceptance passes automatic edits and playlist order, offline restart and
reconnection, pending-upload process death, and separate empty-install app recovery.
Structured cloud recovery, cancellation, conflict blocking and relaunch also pass, and
the owner's real library is now backed up through this path. The live backup resources
hold real data; see [docs/DEPLOY.md](docs/DEPLOY.md) before changing them.

### Implementation highlights

- One immutable Fullride definition owns all 305 placement identities, coordinates,
  LED positions, supported angles, and semantic role presets.
- The web app and iOS prototype use independent versioned IndexedDB repositories for
  local climbs and lists, including optimistic revisions, lifecycle recovery,
  portable list snapshots, whole-library backup, and offline use. Workspace reads
  report corrupt or unsupported climb records while
  keeping healthy climbs and Trash available and leaving unreadable records untouched.
  Climbs and lists refresh independently; a list read failure retains previously loaded
  lists and offers **Retry loading lists** in Lists.
- The Android shell injects those repository contracts over one native SQLite database.
  Its serialized transactions retain optimistic revisions and expose one coherent
  whole-library snapshot; this remains local storage, not an independent recovery copy.
- Library backup uses a 25 MiB file limit with limits of 10,000 climbs, 1,000
  playlists, and 100,000 playlist references. On web and iOS, export checks for
  changes across the two stores and asks you to finish edits in other tabs; the
  bounded check does not form one cross-database atomic snapshot. Android captures
  its one-database snapshot transactionally. Portable export remains a manual local
  file workflow without an account requirement; Android additionally supports
  account-protected foreground online backup. Backup reads
  remain strict: unreadable records block export rather than producing an incomplete
  backup. The backup file cannot salvage corrupt raw records.
- A version-dispatched pure frame engine drives both screen preview and BLE output. It
  preserves v1 snapshots, uses prepared definition geometry and per-group held-frame/path
  reuse for v2, and leaves saved recipes editable as the preset library evolves. Stable
  target samples carry tide bands and spiral geometry through loop joins; actor ordering
  and Pong paddle contacts remain coherent when direction reverses.
- API-2 and API-3 codecs, Web Bluetooth transport, latest-frame controller arbitration,
  and the existing capacity policy sit behind typed boundaries. V2 decorative colors avoid
  exact encoded role colors and black after API-2 conversion; this is byte-level protection,
  not a perceptual distinction guarantee.
- The installable Workbox app shell is precached. An app-owned update coordinator keeps new
  workers waiting, admits one tab for explicit activation, and reloads only the requesting
  tab after its worker takes control. Animation remains deliberately foreground-bound
  because mobile browsers suspend background work.

Automated checks include Vitest tests, strict TypeScript, ESLint, production PWA build
checks, and Playwright Chromium browser workflows. A real three-generation Workbox fixture
checks that a climb survives legacy generation A's natural waiting transition to generation
B and generation B's explicit safe apply to generation C. CI runs the browser workflows
against the production build and retains traces and screenshots from failures for seven days.
Automated transport and renderer tests use deterministic fakes for repeatability. Prior
Android/API-2 physical checks cover the current effects dogfooding and conservative controller
profile; API-3 and other device, browser, and controller-profile acceptance remain unmeasured.

## Deployment

The web app is configured to deploy to **Cloudflare Workers (Static Assets)** through a
gated GitHub Actions job that runs only after green `main` CI and only once the
`ENABLE_DEPLOY` repository variable is set. That opt-in is not currently enabled, so
there is no public installation URL yet. One-time setup and safety controls are
documented in [docs/DEPLOY.md](docs/DEPLOY.md).

Query current delivery state with `.work/bin/work-view --ready`.
