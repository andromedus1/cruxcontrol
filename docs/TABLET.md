# First session on the Galaxy Tab A11

Transfer the phone library once, then use the SM-X133 as the sole controller.
Use it handheld in portrait or landscape, or prop it up on the case kickstand.
The existing Android app is the baseline. The landscape mockup is a design study.

## Install on the new tablet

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

## One-time library transfer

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
   it below and check the counts against the source. Freeze phone edits.
3. Transfer the validated file privately to the tablet. Under **Back up & restore**
   choose **Recover from a file**. Confirm the review matches the expected counts
   with zero conflicts. Add the climbs and playlists. Stop on any discrepancy.
4. Reopen the tablet app, export again to a separate file and compare both
   exports below. This checks IDs, revisions, drafts, finished climbs, Trash,
   effects and ordered playlist memberships. Never clear either device to retry.
5. After an exact match, confirm the owner's backup account and retention,
   add that Google account in Android Settings and sign in on the tablet. When
   Manage asks for a library choice, select **Use this phone's library**; there
   it means the tablet. Wait for **Online copy checked** and keep the
   portable backup. Install the catalog separately and check catalog entries
   in playlists, angle and board connection. Keep the phone unchanged and
   disconnected as a fallback. After tablet edits, take a fresh tablet backup
   before any rollback. The old phone copy will be stale.

From the repository root using Node 22, set `PHONE_EXPORT` to the private file
path. Leave `TABLET_EXPORT` unset for the initial check, then set it to the
independent tablet export and repeat. The command reads files without editing them.

```bash
node --experimental-strip-types --input-type=module - "${PHONE_EXPORT:?}" "${TABLET_EXPORT:-}" <<'JS'
import { readFileSync, realpathSync } from 'node:fs';
import { canonicalSnapshot, decodeLibraryBackup } from './web/src/library-backup/codec.ts';
const [phone, tablet] = process.argv.slice(2);
const load = path => decodeLibraryBackup(readFileSync(path, 'utf8'));
const source = load(phone);
console.log('Phone records:', source.drafts.length, 'climbs,', source.playlists.length, 'playlists');
if (!source.drafts.length && !source.playlists.length) throw Error('Unexpected empty phone library');
if (tablet) {
  if (realpathSync(phone) === realpathSync(tablet)) throw Error('Need a separate tablet export');
  if (canonicalSnapshot(source) !== canonicalSnapshot(load(tablet))) throw Error('Stop. Libraries differ.');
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

## Check release 33 on the original build Mac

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
