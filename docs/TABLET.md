# Galaxy Tab A11 wall controller

The SM-X133 is the working library and controller. Use it handheld in portrait
or landscape, or prop it up on the case kickstand. Keep the old phone intact as a
fallback. Its library may now be stale.

## Update the existing tablet from the laptop

1. Fetch GitHub and confirm the chosen revision includes the intended changes.
   For the artwork update, check for `web/src/playlists/wall-art.ts` and all five
   JSON and PNG pairs in `examples/`. Use the laptop's retained private signing
   credentials, Firebase config and catalog input. Keep all private files outside
   Git. No need to copy the pictures separately.
   Run `node prototypes/firebase-vault/check-live-codec.mjs` before installation.
   Investigate drift or a missing fingerprint with the
   [gateway procedure](../prototypes/firebase-vault/README.md#refresh-the-existing-library-gateway).
2. Target the confirmed SM-X133 only. Verify the installed native package
   `io.github.andromedus1.cruxcontrol.prototype`, version and signer. Wait for saves,
   leave the editor and play-through, disconnect the board and check online backup.
   On the compact layout use **⋮** beside the workspace tabs, then
   **Save or recover a backup file**. In **Back up & restore** choose **Save library backup file**. Save and validate
   a fresh tablet export in a private laptop directory before the update.
3. Use the [private release recipe](../prototypes/ios/README.md#android-interaction-and-retained-private-signing)
   with a higher version code and the same application ID and signer. Verify the
   APK, signer, non-debuggable release variant, catalog, backup scope and receipt.
   Install in place with `adb -s "$TABLET" install -r "$APK"`. Stop on mismatch.
   Never uninstall, clear storage, downgrade, or restore the phone export over
   the current tablet library.
4. Reopen and export the tablet library to a **second** file. Use the comparison
   below with the pre-update and post-update files. Require an exact match before
   adding artwork. Verify the existing Images list, catalog and backup state.
5. For a routine update, stop here after confirming online protection. Leave
   all existing art and edits intact. Only for the first art setup, import
   **all five** collections. Under **Lists → Import list →
   Wall art collection**, choose each of Winter Lights, Spring Bloom, Summer Skies,
   Autumn Glow and After Hours. Review eight new pictures per pack, then choose
   **Import as new list** once per missing pack. Check for prior imports first.
   Preserve existing lists and edits. If an import looks partial, stop and reconcile
   it before retrying. Leave Andrew’s original Images list intact.
6. Before editing any pictures, export again to a third private file. In the
   laptop checkout with Node 22, compare the post-update, pre-art export with
   the final export using the command below. It checks original records, exact
   content and order for newly added lists, and unexpected additions. With no
   previous imports the expected change is five playlists and 40 pictures.
   Review any already-present collections separately. Check online protection
   for the updated library and retain all three exports outside Git.

```bash
node --experimental-strip-types scripts/verify-tablet-art.mjs "$AFTER_EXPORT" "$ART_EXPORT"
```

## Disconnect the board

Tap **Disconnect** where **Connect** appeared beside **Keep screen awake**.
On a narrow screen with climb details open, use the connection row in the
details panel. Wait for **Board disconnected**. If Android could not confirm
the release, tap **Retry disconnect**. Disconnect sends no lights-off command.
Switching apps or locking the screen keeps the board disconnected until you
choose **Connect** again.

## Smoke test the release

- Confirm the app finds the board with Location enabled. Use **Play list** on
  Winter Lights, choose 5 seconds and start the slideshow. Check Next, Pause,
  wraparound and a sample from each collection. Keep the screen awake while
  presenting. Backgrounding pauses the timer. Check the following separately.
- With a climb lit, switch apps and return, then lock and unlock with Keep
  screen awake off. After each, check connection and light a different climb.
  Android keeps an established link and tries once on resume if the device
  reported a drop while paused or within three seconds of wake. A manual disconnect must survive both tests.
  Force-closing the process ends the session.
- In Lists choose a non-first list and a non-first row. View, edit, save and
  press Back twice. Expect the same climb and slideshow interval with the timer
  paused, then the selected row in its list. Repeat
  with Android Back. Direct Edit from the row’s ⋮ returns straight to the list.
  Check the same return from a local detail and a filtered Kilter page.
- Use a separate test draft for animation testing after the export comparison.
  With the owner operating the board, try Snake with Eat and grow, Twin satellites
  (6), Snow flurry (8), Radar sweep (6) and Candlelight (9) **one at a time**.
  Leave at most 11 climb holds for this test so even the largest preset fits the
  20-light animated limit. The display pictures exceed that limit on their own.
  Do not add an animation to an imported picture for this test.
- Verify saved effects reopen. Keep release 33 and its backup for reference.
  It cannot read recipes created with the four new preset kinds.

## Compare two exports

From the repository root with Node 22, set `BEFORE_EXPORT` to the first private
file. Leave `AFTER_EXPORT` unset for initial validation, then set it to the
independent second export for the exact check before importing any collections.

```bash
node --experimental-strip-types --input-type=module - "${BEFORE_EXPORT:?}" "${AFTER_EXPORT:-}" <<'JS'
import { readFileSync, realpathSync } from 'node:fs';
import { canonicalSnapshot, decodeLibraryBackup } from './web/src/library-backup/codec.ts';
const [before, after] = process.argv.slice(2);
const load = path => decodeLibraryBackup(readFileSync(path, 'utf8'));
const source = load(before);
console.log('Source records:', source.drafts.length, 'climbs,', source.playlists.length, 'playlists');
if (!source.drafts.length && !source.playlists.length) throw Error('Unexpected empty source library');
if (after) {
  if (realpathSync(before) === realpathSync(after)) throw Error('Need a separate tablet export');
  if (canonicalSnapshot(source) !== canonicalSnapshot(load(after))) throw Error('Stop. Libraries differ.');
  console.log('Exact library match');
}
JS
```

## At the wall

- Disconnect the phone from the board. Confirm Location is on, or the scan returns
  nothing. Tap Connect on the tablet, allow Nearby
  devices and choose the Fullride. Verify the selected angle against the wall.
- Select two existing climbs and compare the lights with the displayed holds.
  Open an existing playlist. Play through,
  swipe in both directions, clear the lights and try reconnecting.
- Try portrait and landscape. Check hold selection near edges, name entry with the
  keyboard open, the distance to the next control and grade readability from the mat.
- Sleep and wake the tablet, then reopen the app with Wi-Fi off and Bluetooth on.
  Verify the climbs, list order, installed catalog and lighting after reconnecting.
- Record what felt awkward, orientation, Android version and any failure steps in
  the [wall console item](../.work/active/epics/epic-wall-console.md). Omit personal
  library contents, credentials and device identifiers.

## Initial setup and phone migration reference

These steps apply only to first installation on an empty tablet. Skip them
for routine updates.

### Install on the new tablet

1. Start with a clean tablet setup. Leave the phone app and its storage intact.
   Confirm the model in About tablet, install available Android and WebView
   updates, then enable Bluetooth and Location. Release 33 finds no board while
   Location is off, even when every app permission is granted.
2. Use the private, signed release 33 from the trusted Android build machine.
   Look for `prototypes/ios/android/app/build/outputs/apk/release/app-release.apk`
   and its adjacent `.apk.build.json` receipt. Confirm version 33, source
   `f5d2811`, matching SHA-256 and the retained release signer. See the
   [release recipe](../prototypes/ios/README.md#android-interaction-and-retained-private-signing)
   if a rebuild is needed. Keep the APK and receipt private and outside Git.
3. Transfer only the verified APK over USB file transfer to Downloads. On the
   tablet open My Files → Downloads and tap the APK. If needed, temporarily
   allow installs from My Files, then revoke that permission after installation.
   [Samsung installation help](https://www.samsung.com/us/support/troubleshoot/TSG10001914/)
   covers Auto Blocker and source permissions. Stop if Android reports an existing
   installation or signature conflict. Never uninstall to force an update.
4. Keep the tablet signed out of CruxControl and empty through the comparison.
   If a library already exists, export and validate it separately and pause for
   reconciliation. Recovery adds missing records and retains existing extras.

### One-time library transfer

1. Identify the actual phone app and tablet separately. With USB debugging,
   target every command to the confirmed device. Verify the phone package
   `io.github.andromedus1.cruxcontrol.prototype`, version and signing certificate.
   If the private APK is missing, inspect the installed phone package with
   `adb -s "$PHONE" shell pm path io.github.andromedus1.cruxcontrol.prototype`.
   For a single release 33 base APK, copy that path read-only with `adb pull`
   targeting the phone. Check the signer, package, version and non-debuggable
   status before installation. A split install requires all matching parts.
   Never copy app-private storage or credentials.
2. Wait for saves and check private backup status. Disconnect the phone from
   the board. In **Back up & restore** choose **Save library backup file**.
   Keep a fresh copy in a restricted folder outside Git on the laptop. Validate
   it above and check the counts against the source. Freeze phone edits.
3. Transfer the validated file privately to the tablet. Under **Back up & restore**
   choose **Recover from a file**. Confirm the review matches the expected counts
   with zero conflicts. Add the climbs and playlists. Stop on any discrepancy.
4. Reopen the tablet app, export again to a separate file and compare both
   exports above. This checks IDs, revisions, drafts, finished climbs, Trash,
   effects and ordered playlist memberships. Never clear either device to retry.
5. After an exact match, confirm the owner's backup account and retention,
   add that Google account in Android Settings and sign in on the tablet. When
   Manage asks for a library choice, select **Use this phone's library**; there
   it means the tablet. Wait for **Online copy checked** and keep the
   portable backup. Install the catalog separately and check catalog entries
   in playlists, angle and board connection. Keep the phone unchanged and
   disconnected as a fallback. After tablet edits, take a fresh tablet backup
   before any rollback. The old phone copy will be stale.

### Check release 33 on the original build Mac

Run from the repository root with the Android build environment loaded. This
reads the build outputs locally without connecting to a device. Compare the
printed signer SHA-256 with the independently retained release certificate
before transfer. A matching receipt alone cannot authenticate the sender.

```bash
(
  set -eu
  apk=prototypes/ios/android/app/build/outputs/apk/release/app-release.apk
  tools="${ANDROID_HOME:-$HOME/Library/Android/sdk}/build-tools/36.0.0"
  python3 - "$apk" <<'PY'
import hashlib, json, pathlib, sys
apk = pathlib.Path(sys.argv[1])
receipt = json.loads(pathlib.Path(str(apk) + ".build.json").read_text())
expected = {
    "sourceCommit": "f5d2811860f08b600fd2c4618271443f1880bb7e",
    "variant": "release", "privateCatalog": True,
    "apkSha256": hashlib.sha256(apk.read_bytes()).hexdigest(),
}
if str(receipt["versionCode"]) != "33" or any(receipt[k] != v for k, v in expected.items()):
    sys.exit("Stop and inspect the APK and receipt.")
if not receipt["sourceClean"] or receipt["vault"]["scope"] != "library-v1":
    sys.exit("Review the build inputs and backup configuration before use.")
print("Release 33 receipt matches", expected["apkSha256"])
PY
  "$tools/apksigner" verify --print-certs "$apk"
  badging=$("$tools/aapt" dump badging "$apk")
  printf '%s\n' "$badging" | grep -F "package: name='io.github.andromedus1.cruxcontrol.prototype' versionCode='33'"
  if printf '%s\n' "$badging" | grep -q application-debuggable; then exit 1; fi
  open -R "$apk"
)
```
