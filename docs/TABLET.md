# First session on the Galaxy Tab A11

The goal is to light a test climb and try a short playlist on the SM-X133.
The existing Android app is the baseline. The landscape mockup is a design study.

## Install on the new tablet

1. Start with a clean tablet setup. Leave the phone app and its storage intact.
   Confirm the model in About tablet, install available Android and WebView
   updates, then enable Bluetooth.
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
4. Stay signed out of CruxControl initially. Leave the owner's backup account
   and phone library alone. Use disposable test records. The bundled catalog is
   the older snapshot and requires explicit installation consent.

## At the wall

- Disconnect the phone from the board. Tap Connect on the tablet, allow Nearby
  devices and choose the Fullride. Verify the selected angle against the wall.
- Create two distinct test climbs, check the lights against the selected holds,
  wait for saved status and finish each one. Add both to a playlist. Play through,
  swipe in both directions, clear the lights and try reconnecting.
- Try portrait and landscape. Check hold selection near edges, name entry with the
  keyboard open, the distance to the next control and grade readability from the mat.
- Sleep and wake the tablet, then reopen the app with Wi-Fi off and Bluetooth on.
  Verify the climbs, list order, installed catalog and lighting after reconnecting.
- Record what felt awkward, orientation, Android version and any failure steps in
  the [wall console item](../.work/active/epics/epic-wall-console.md). Omit personal
  library contents, credentials and device identifiers.

## Before keeping real work

Keep the phone as the authoritative library until an agreed transfer. Decide what
guests may see. Check backup account ownership, retention and restore behavior
before allowing tablet uploads. Verify portable export and clean-install recovery
on a separate test installation. Follow the [preservation rules](../AGENTS.md#phone-updates-and-library-preservation)
for a fresh validated backup and exact post-transfer comparison. Verify automatic
private protection on the tablet and keep the phone intact for rollback.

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
