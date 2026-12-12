# Good Friend Dog: build the native iPhone app on a Mac with Xcode

Instructions for **Codex on the Mac**. Read all of it before you change anything.
The person working with you is a student with beginner-level coding. Keep answers short, and say how long each step takes.

## What this is

- **Good Friend Dog** is a group project for the CPD course (A.Y. 2026/27): an app for a smart dog tag.
- Built with **Expo SDK 57**, React Native 0.86, and **JavaScript only** (no TypeScript).
- Goal: a **native iPhone app**, installed from Xcode onto the team's iPhones. It must run **without the Mac** once installed (a Release build, with the JavaScript inside the app).
- The app chats with other users through the team's **Node-RED server** (folder `server/`).

## What's in the zip

| Folder / file | What it is |
|---|---|
| `GoodFriendDog_v2/` | The app. Start with `AGENTS.md` inside it: the code map and the team's rules. |
| `server/` | The Node-RED server: `flows.json` (all `/gfd/...` addresses), `settings.js`, `package.json` |
| `HANDOFF-MAC-XCODE.md` | This file |
| `NFC-SETUP.md` | How the real NFC scan works, how to write the NFC tags, and the tests (from the team's NFC handoff) |

Not included on purpose: `node_modules/` (run `npm install`), `.env.local` (it holds a private key, never recreate it with real values), saved chats, and the ESP32 firmware (separate work).

## Rules (from the team)

1. **JavaScript only.** Don't convert files to TypeScript.
2. **Don't rewrite working code: add to it.** Many files have machine-translated Chinese comments. Leave them, and write new comments in short, plain English for beginners.
3. **Ask the student before installing anything** (Homebrew, CocoaPods, Node, Xcode extras), and say what and why.
4. **Never type passwords, Apple ID details, keys or Wi-Fi passwords.** The student signs in to Xcode themselves.
5. **Keep the look:** light iOS style, orange accent `#E8782F`, normal (not floating) tab bar, no "liquid glass".
6. Hardware data always goes **board → Node-RED → app**. Don't add a direct app ↔ board link.
7. Don't touch `services/tagService.js` / `EXPO_PUBLIC_TAG_URL` (an old direct link the team turned off).

## Already prepared (on Windows, Dec 2026)

- `app.json`:
  - name `Good Friend Dog`, bundle ID `cn.edu.xjtu.cpd.goodfrienddog`
  - `infoPlist` allows plain **http** to the Node-RED server (`NSAllowsArbitraryLoads`, `NSAllowsLocalNetworking`) and has local network + location usage texts
  - photo permission text through the `expo-image-picker` plugin
- **Vibrations** (`components/Haptics.js`, `expo-haptics`) only work in a native app, so they are new to test on the iPhone. `buzz(kind)`:
  - Taps: `light` / `medium` / `heavy` / `select`
  - Moments: `message` (chat received), `send`, `meet` (two dogs met), `lost` (3 heavy knocks + alarm), `found`, `friendLight` / `identityLight` / `checkinLight` (tag colour changed), `connected` / `disconnected` (server or real tag), `failed`
  - The patterns are played from `data/tagSimulator.js` and `components/AlertBanner.js`. Settings › Vibrations turns them all off.
- **Real NFC scanning (new, 11 Dec 2026)**, from the team's NFC handoff, merged into this version:
  - Tap › **Scan** opens iOS's own NFC sheet ("Hold your phone near the dog tag."). The tag holds ONE NDEF text record with the dog's tag ID: Lucky `GFD-3F9C`, Mochi `GFD-7A21`, Bobo `GFD-2C08`, Coco `GFD-9B55`.
  - The app sends it to Node-RED `POST /gfd/interactions/scan`. The server finds the dog, saves the meeting and puts a "meet" message in both owners' chats. Only a meeting the server confirmed is shown (green rings, puzzle dogs join, dog card, banner, "meet" vibration).
  - Errors are shown under the button (own tag, unknown tag, NFC off, server offline). Scan again to retry.
  - Files: `services/nfcService.js` (phone), `services/nfcService.web.js` (web: Web NFC in Chrome on Android over https; iPhone browsers can't read NFC, so test on the app), `services/nfcRecord.js`, `applyNfcMeeting` in `data/tagSimulator.js`, `cacheNfcDog` in `data/mock.js`, `screens/TapScreen.js`.
  - The Tap panel is **real NFC only**: there is no "Demo scan" button any more (team request, 11 Dec 2026).
  - Native package **`react-native-nfc-manager` 4.3.1** (in `package.json`). It is **not installed on Windows** (the team's choice), so `npm install` on the Mac is its first install. Its config plugin is added by **`app.config.js` only when the package is installed**: after `npm install`, run `npx expo config --type prebuild | grep -i nfc` and check it shows up before step 5. **Expo Go can't run it**: it needs this native build.
  - Node-RED: a second flow tab **"NFC Scan - W7 HTTP and JSON"** (seeds the 4 team dogs in `nfcProfiles` once). Tests: `node server/test-nfc.cjs` and `node server/test-nfc-ui.js` (both pass on Windows).
  - Not taken from the handoff on purpose: its app name "Good Friend Dog NFC" and Android package `com.goodfrienddog.nfc`, and its `package-lock.json` (it pointed to a Chinese npm mirror). Our name and bundle ID stay.
- **Changes on 11 Dec 2026** (after the first version of this zip):
  - **Logo:** back to the two puzzle dogs on orange (`components/Brand.js`: `DogLogo`, `PuzzleDogs`). The app icon, splash and Android icons in `assets/` were redrawn from it. A PDF logo was tried and rolled back; its files are only kept in `assets/logo/pdf-version/` (not used).
  - **No blank band at the top:** the grey/black strip behind the status bar was removed (`App.js` no longer passes `band` to `PhoneFrame`). Each screen's top gap now comes from `topSpace(n)` in `theme.js`: on the iPhone it uses the real status bar height (`initialWindowMetrics` from `react-native-safe-area-context`, 47 if unknown). **Check on the iPhone** that every large title (My Dog, Friends, Tap, Chats, Check-ins, Settings) sits just below the clock / Dynamic Island, not under it and without a big gap. If one is off, change only the number in that screen's `topSpace(...)`.
- **Real users:** Settings › Server › "Join as new user" (name + dog) → Node-RED `POST /gfd/users`. Everyone who joined appears in Messages.
  - To reset before a demo: `curl -X DELETE http://<server>:1880/gfd/users`

Before NFC, the iOS JavaScript bundle passed `expo export --platform ios` on Windows. With NFC, the web build, the iOS JavaScript bundle and both NFC tests pass on Windows (without the package, Scan only says it needs the native build). **No native iOS build has been made yet: that's your job.**

## Steps

### 1. Check the Mac (5 min)
```bash
xcodebuild -version        # needs a recent Xcode from the App Store (Expo SDK 57 / RN 0.86)
node -v                    # needs Node 20 or newer (22 LTS is best)
pod --version              # CocoaPods: Expo uses it for the iOS libraries
```
If something is missing, tell the student what to install and **wait for their OK**.
- Xcode: App Store, then open it once and accept its components.
- Node: nodejs.org LTS installer.
- CocoaPods: `brew install cocoapods`.

### 2. Install the app's packages (3–5 min)
```bash
cd GoodFriendDog_v2
npm install
npx expo install --check     # tells you if any package version doesn't match SDK 57; fix with: npx expo install --fix
npx expo export --platform ios --output-dir /tmp/gfd-ios-check   # quick check: the JavaScript (with NFC) builds for iOS
```
`react-native-nfc-manager` is not part of Expo, so `expo install --check` may not list it: keep version 4.3.1.

### 3. Start Node-RED (2 min; on this Mac, or keep using the Windows laptop)
```bash
cd ../server
npm install
npm start                    # port 1880; keep this Terminal open
```
Then in another Terminal: `curl http://localhost:1880/gfd/ping` should answer `{"ok":true,...}`.
The Mac's IP address is under System Settings › Wi-Fi › Details, or run `ipconfig getifaddr en0`.

### 4. Tell the app where the server is (1 min)
Create `GoodFriendDog_v2/.env` with **only** these two lines (they are not secret):
```
EXPO_PUBLIC_SERVER_URL=http://<server IP>:1880
EXPO_PUBLIC_ME=1
```
The app then connects by itself when it starts. The address can also be changed later in the app: Settings › Server › Address.
The address is built into the app, so if the server's IP changes (another Wi-Fi), rebuild or type the new address in Settings.

### 5. Make the Xcode project (2–5 min)
```bash
cd GoodFriendDog_v2
npx expo prebuild --platform ios --clean
```
This creates `ios/` (Xcode workspace + Pods) from `app.json`. Don't hand-edit `ios/`: change `app.json` and run prebuild again.

### 6. Signing in Xcode (the student does this, 5 min)
```bash
open ios/*.xcworkspace
```
- Xcode › Settings › Accounts: the student adds their Apple ID (a free one is fine).
- Click the project › target **GoodFriendDog** › Signing & Capabilities: tick "Automatically manage signing" and pick their **Team**.
- **NFC needs a capability:** the `react-native-nfc-manager` plugin adds **Near Field Communication Tag Reading** (entitlement `com.apple.developer.nfc.readersession.formats`) and the `NFCReaderUsageDescription` text. Check that it appears under Signing & Capabilities.
  - A **free (Personal Team) Apple ID usually can't sign NFC Tag Reading.** If Xcode says the capability or provisioning profile isn't supported, tell the student: they need a paid Apple Developer team (or the university's). Only as a last resort, to build everything else, run `npm uninstall react-native-nfc-manager` (then `app.config.js` leaves the plugin out), run step 5 again, and say clearly that NFC is then off.
- If the bundle ID is taken, change it in `app.json` (e.g. `cn.edu.xjtu.cpd.goodfrienddog.<initials>`) and repeat step 5.
- iPhone setup:
  - Plug it in with USB and tap "Trust".
  - Settings › Privacy & Security › **Developer Mode** › on (the phone restarts).

### 7. Build a Release app onto the iPhone (10–20 min the first time)
```bash
npx expo run:ios --device --configuration Release
```
Pick the iPhone from the list. **Release** puts the JavaScript inside the app, so it opens without the Mac.
- The first time it opens: Settings › General › VPN & Device Management › trust the developer.
- With a **free** Apple ID the app stops opening after **7 days**: build it again. A paid Apple Developer account lasts a year.
- To install on the second demo iPhone: plug it in and run the same command (also turn on Developer Mode there).

For quick changes while coding (Debug, needs the Mac's Metro server running): `npx expo run:ios --device`.

### 8. Test on the iPhones (10 min)
1. Both iPhones and the Node-RED computer on the **same Wi-Fi**.
   - Some university Wi-Fi blocks devices from reaching each other. If so, use a phone hotspot that everything joins.
2. The first time, iOS asks for **Local Network** access: tap Allow. If it was denied: Settings › Good Friend Dog › Local Network.
3. On each phone: My Dog › gear (Settings) › Server should say **Connected**. Type a name and dog name › **Join as new user**.
4. Messages: open the other person and send a message. It arrives in about 2 s, and the receiving phone vibrates "ta-tap".
5. Vibrations to feel:
   - My Dog › Normal/Lost switch › Lost: three heavy knocks. Back to Normal: success.
   - Swipe the tag colours: each mode feels different.
   - Settings › TESTING (test notification / lost alert).
6. Live map: `react-native-maps` uses Apple Maps on iOS, so no API key is needed.
7. **Top of the screens:** open each tab. The large title should start just below the clock / Dynamic Island, with no empty strip above it.
8. **NFC scan** (iPhone 7 or newer; NFC is always on in iPhones, there's no switch):
   - Write the tags first (any NFC writer app, e.g. NXP TagWriter): ONE **Text** record, e.g. `GFD-7A21` for Mochi. Don't lock the tags.
   - The scanning phone must use a **team identity** that owns a dog in the NFC registry: Settings › Server › "I am" **Huanxu An** (Lucky, id 1). Users who joined with a new name (101, 102 …) get "This dog is not registered…", which is expected.
   - Tap › Scan › hold the top edge of the iPhone on Mochi's tag. Mochi's card appears, the puzzle dogs join, a banner slides down and the phone vibrates "meet". Tap the card → DogResult → Message.
   - The other phone ("I am" Ma Wenjun) gets the meeting banner and a chat note within ~2 s.
   - Scan the same tag again within 30 s: no extra puzzle piece. Scan Lucky's own tag: "This is your own dog tag." Server off: "Connect the server in Settings first."
   - The old URL stickers (`http://<server>:1880/gfd/nfc/<tagId>`, opened by Safari) still work separately.

### 9. Report back
Tell the student, in a few short lines: what works, what doesn't, and the exact error text for anything that failed. Don't commit or push unless the student asks.

## If something goes wrong

| Problem | Fix |
|---|---|
| `pod install` fails | `cd ios && pod repo update && pod install`, or run step 5 again with `--clean` |
| "No signing certificate" / "Failed to register bundle identifier" | Step 6: pick a Team; change the bundle ID if it's taken |
| App opens, Server says "Not reachable" | Same Wi-Fi? `curl http://<server IP>:1880/gfd/ping` from the Mac. Allow Local Network on the iPhone. Check the Address in Settings |
| "Untrusted Developer" | Settings › General › VPN & Device Management › trust |
| Red error screen in Debug | Metro not running: use the Release build for demos |
| Package version warnings | `npx expo install --fix` |
| Tap › Scan says "NFC needs the Good Friend Dog development build, not Expo Go." | The app was opened in Expo Go, or built before `npm install` added `react-native-nfc-manager`: run step 5 and step 7 again |
| Signing error about NFC / "Personal development teams do not support the NFC Tag Reading capability" | Needs a paid Apple Developer team (see step 6) |
| Scan: "Use a tag with one Good Friend Dog NDEF text or URL record." | Rewrite the tag with exactly one Text record like `GFD-7A21` |
| Scan: "The server returned an invalid meeting…" | The Node-RED server is an old copy: `npm start` in this zip's `server/` folder (it has the NFC tab) |
