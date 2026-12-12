# Good Friend Dog: connect the ESP32 tag and the app through Node-RED, on a Mac

Instructions for **Codex on the Mac**. Read all of it before you change anything.
The person working with you is a student with beginner-level coding. Keep answers short, and say how long each step takes.

**Goal:** on the Mac, run the Node-RED server and connect the ESP32 tag to it. Then connect **both versions of the app** to that server, so they work with the real tag:
- **A. the local app**: the native iPhone app built with Xcode (see `HANDOFF-MAC-XCODE.md` for building it)
- **B. Expo Go**: the same code, run from the Mac with `npx expo start`

Then add one feature: **the tag's OLED screen shows a matching message in every tag mode** (today it only lights up in Lost). That's step 6.

```
iPhone app (Xcode build or Expo Go) ──HTTP/JSON──▶ Node-RED on the Mac (:1880) ◀──HTTP/JSON── ESP32-S3 tag
```

For how and why it works, read `Node-RED-Guide-GoodFriendDog.pdf` (11 pages) in this folder.

## What's in the zip

| Folder / file | What it is |
|---|---|
| `GoodFriendDog_v2/` | The app. Its `AGENTS.md` is the code map and the team's rules. |
| `server/` | Node-RED: `flows.json` (every `/gfd/...` address), `settings.js`, `package.json`, tests |
| `hardware/S3/GoodFriendDogTagS3/` | The tag's firmware: `GoodFriendDogTagS3.ino`, `arduino_secrets.example.h` (template), `partitions.csv`, `pack-stage-web.js` |
| `hardware/S3/README.md` | Board, wiring and pins |
| `HANDOFF-MAC-ESP32-NODERED.md` | This file |
| `HANDOFF-MAC-XCODE.md` | How to build the native iPhone app (needed for A) |
| `NFC-SETUP.md` | The real NFC scan |
| `Node-RED-Guide-GoodFriendDog.pdf` | Beginner guide: app ↔ Node-RED ↔ ESP32 |

Not included on purpose: `node_modules/`, any `.env` / `.env.local`, and **`arduino_secrets.h`** (the Wi-Fi password: the student creates it on the Mac).

## Rules (from the team)

1. **JavaScript only** for the app and server. **Don't rewrite working code: add to it.** Leave the machine-translated Chinese comments; new comments in short, plain English.
2. **Ask the student before installing anything** (Arduino IDE, the ESP32 board package, a USB driver, Homebrew, Node), and say what and why.
3. **Never type, print or copy passwords, Apple ID details, keys or the Wi-Fi password.** The student types the Wi-Fi password into `arduino_secrets.h` themselves. You may check that `YOUR-WIFI-PASSWORD` is gone without printing the line.
4. **Hardware data always goes board → Node-RED → app.** Never add a direct app ↔ board link. Don't touch `services/tagService.js` / `EXPO_PUBLIC_TAG_URL` (an old direct link the team turned off). The firmware's "Stage mode" (the tag's own Wi-Fi) is not part of this job.
5. **The buzzer must stay silent.** Never send the Serial letter `b`. Ask the student to unplug the buzzer's **GPIO 7** wire before testing (friend / check-in / lost also beep).
6. Don't change macOS firewall or network settings, and don't stop processes you didn't start, without asking. Don't commit or push unless asked.

## How the pieces talk (short)

| Who | Asks | How often | Address |
|---|---|---|---|
| App | sends a new tag mode | when you tap a colour / Lost / Normal | `POST /gfd/tag/<tagId>/mode` `{ "mode": "lost" }` |
| Tag | "what should I show?" + reports what it shows (+ GPS) | every 1.5 s | `GET /gfd/tag/<tagId>?shown=<mode>[&lat=..&lng=..]` |
| App | "what does the real tag show?" | every 2 s | `GET /gfd/tag/<tagId>` → `boardMode`, `boardSeen`, `location`, `now` |
| App | chat, users, NFC meetings | every 2 s / on demand | `/gfd/messages`, `/gfd/users`, `POST /gfd/interactions/scan` |

- The tag only obeys a **new** `updated` timestamp. Right after starting it only accepts lost / identity.
- The app counts the tag as **online** if `now − boardSeen < 6000` ms.
- **Tag ID:** the firmware has `const char* tagId = "GFD-3F9C";` (Lucky). The app must show **Lucky** (tag ID `GFD-3F9C`) as the dog on show, or the app and the tag talk about two different tags.

## Steps

### 1. One network for everything (5 min)
- The ESP32-S3 joins **2.4 GHz only**. Best: the student's iPhone **Personal Hotspot** with **Maximise Compatibility** on.
- The Mac joins the hotspot. **Keep the iPhone's Personal Hotspot screen open** while new devices join (the iPhone hides the hotspot from new devices otherwise).
- Campus Wi-Fi often blocks devices from reaching each other: use the hotspot.
- If the Mac runs a VPN / proxy app (Clash, etc.), ask the student to turn it off: it can catch traffic to the Mac's own address.

### 2. Start Node-RED on the Mac (5 min)
```bash
cd server
npm install          # first time only (asks for nothing; Node 20+ needed: check node -v)
npm start            # wait for "Started flows"; keep this Terminal open
```
- macOS may ask "Allow incoming network connections for node?": the student clicks **Allow**.
- In a second Terminal:
```bash
ipconfig getifaddr en0                                   # the Mac's IP, e.g. 172.20.10.4
curl http://localhost:1880/gfd/ping                      # {"ok":true,...}
curl http://$(ipconfig getifaddr en0):1880/gfd/ping      # same answer on the network address
```
- Write the IP down. Below it's called **`<MAC_IP>`**. It can change when the Mac reconnects: check it every session.
- From the iPhone, open Safari at `http://<MAC_IP>:1880/gfd/ping`. If it doesn't load, fix the network first (step 1): nothing else will work.

### 3. Flash the ESP32 (15–20 min the first time)
- **Ask first**, then install if missing: Arduino IDE 2, then Boards Manager › **esp32 by Espressif Systems** (3.x).
- Board: **ESP32S3 Dev Module**. Plug the USB-C cable into the port labelled **COM** (a CH343 USB chip).
  - Port on a Mac: something like `/dev/cu.wchusbserial…` or `/dev/cu.usbserial…`. If no port appears, the Mac may need the WCH CH34x driver: **ask the student before installing it**.
- Secrets file, in `hardware/S3/GoodFriendDogTagS3/`:
  ```bash
  cp arduino_secrets.example.h arduino_secrets.h
  ```
  The student opens `arduino_secrets.h` and types:
  ```cpp
  const char* wifiName = "<hotspot name, exact, e.g. iPhone>";
  const char* wifiPassword = "<they type it>";
  const char* serverUrl = "http://<MAC_IP>:1880";   // no "/" at the end
  ```
  You may fill in **`serverUrl`** yourself (not secret). Leave the name and password to the student.
- Keep `#define USE_DIRECT_LAB_WIFI 0` in the .ino (1 = an old campus-Wi-Fi test with a Windows IP).
- Upload. Open the Serial Monitor at **115200** baud and restart the board. Within ~30 s expect:
  ```
  Joining Wi-Fi "iPhone"...
  Wi-Fi connected, tag address 172.20.10.x, asking http://<MAC_IP>:1880
  ```
- Check: `curl http://localhost:1880/gfd/tag/GFD-3F9C` shows `"boardMode":"identity"` and `now − boardSeen` under 2000.
- **Note:** if the tag can't join the Wi-Fi within about 20 s it prints *"Laptop Wi-Fi not found: stage mode only"* and stops trying. Fix the network, then **restart the tag**.
- Arduino CLI alternative (only if it's installed): `arduino-cli compile --upload -p <port> --fqbn esp32:esp32:esp32s3 hardware/S3/GoodFriendDogTagS3`

### 4A. The local app (Xcode build) → Node-RED (5 min, after the build)
- Build the app with `HANDOFF-MAC-XCODE.md`. Before building, create `GoodFriendDog_v2/.env` with **only** these two lines (not secret):
  ```
  EXPO_PUBLIC_SERVER_URL=http://<MAC_IP>:1880
  EXPO_PUBLIC_ME=1
  ```
  The address is built into the app. If `<MAC_IP>` changes later, type the new one in Settings (below) or rebuild.
- On the iPhone: allow **Local Network** the first time. Then My Dog › ⚙ Settings › **SERVER**: Address `<MAC_IP>:1880`, **I am: Huanxu An · Lucky**, **Connect** → **Connected**.
- In this build, Tap › **Scan** reads real NFC tags (see `NFC-SETUP.md`).

### 4B. Expo Go → Node-RED (5 min)
```bash
cd GoodFriendDog_v2
npm install                  # first time only
npx expo start               # NOT --web; Metro on port 8081
```
- The iPhone needs **Expo Go** from the App Store, matching **SDK 57** (Expo Go tells you if it doesn't).
- Scan the QR code with the iPhone Camera, or in Expo Go › "Enter URL manually": `exp://<MAC_IP>:8081`.
- If the iPhone can't load it on the hotspot, check `http://<MAC_IP>:8081` in Safari first. `npx expo start --tunnel` needs an extra package: **ask before installing**.
- Then Settings › SERVER exactly as in 4A (the `.env` file also works here: restart `npx expo start` after creating it).
- **Expo Go can't do the in-app NFC scan** (it has no `react-native-nfc-manager`). Tap › Scan explains that. Everything else works: tag colours, Lost/Normal, "Real tag" status, chat, map, vibrations.

### 5. Test the functions (10 min; buzzer wire unplugged)
Do this once with the Xcode app and once with Expo Go. Watch the real tag and the app.

| # | In the app | The real tag | The app shows |
|---|---|---|---|
| 1 | My Dog: tap **Friend** | green 3 s, then blue breathing | "Real tag: Friend light", then "Identity light" |
| 2 | My Dog: tap **Check-in** | 2 orange blinks, then blue | Check-in, then Identity |
| 3 | Switch **Normal → Lost** (confirm) | red flashing + OLED "I AM LOST, PLEASE TAKE ME HOME" | "Real tag: Lost light · screen "I AM LOST"" |
| 4 | While lost, tap **Friend** | stays red | stays Lost |
| 5 | Unplug USB and plug back in (while lost) | comes back **still lost** (saved in its memory) | Lost again after a few seconds |
| 6 | Switch back to **Normal** (found) | blue breathing, OLED off | Identity, screen off |
| 7 | Settings › Board | — | "ESP32 · online" |
| 8 | Serial Monitor: type `l` + Enter, then `x` + Enter | red, then blue | "Real tag: Lost light", then Identity (this is the tag → app direction) |
| 9 | Unplug the tag for 10 s | — | "Real tag not connected"; Board "ESP32 · not connected" |
| 10 | Live map (with a GPS module and a fix) | — | the dot follows the GPS, "GPS LIVE" |
| 11 | Xcode app only: Tap › Scan Mochi's NFC tag (`GFD-7A21`) | — | Mochi's card + puzzle; a second phone as "Ma Wenjun" gets the meeting message |

Serial letters for tests: `i` identity · `f` friend · `l` lost · `x` found · `c` check-in. **Never `b`.**

Server checks you can run any time:
```bash
curl http://localhost:1880/gfd/tag/GFD-3F9C                                   # everything the server knows about Lucky's tag
curl -X POST -H "Content-Type: application/json" -d '{"mode":"friend"}' \
  http://localhost:1880/gfd/tag/GFD-3F9C/mode                                 # pretend to be the app
cd server && node test-nfc.cjs && node test-nfc-ui.js                         # NFC tests (both should PASS)
```

### 6. New feature: the OLED screen shows every tag mode (45–60 min)
Do this **after** step 5 works, so you know the link is fine before changing the firmware.

**Today:** the 128 × 64 OLED (SSD1306, I2C, SDA GPIO 8, SCL GPIO 9, address 0x3C or 0x3D) is only switched **on in Lost** and shows "I AM LOST / PLEASE TAKE / ME HOME". In every other mode it's off. The letters are hand-made pixel columns in `lostMessage[][]`, drawn once in `startScreen()`. `setMode()` only sends 0xAF (on) / 0xAE (off).

**Wanted:** the screen always matches the mode the app set:

| Mode (app) | LED (unchanged) | OLED shows (big = double-size letters) |
|---|---|---|
| Identity (normal) | blue breathing | big **LUCKY**, small **GFD-3F9C**, small **TAP PHONE HERE** |
| Friend | green 3 s | big **HELLO**, big **FRIEND!** |
| Check-in | 2 orange blinks | big **CHECKED**, big **IN** |
| Lost | red flashing | unchanged: **I AM LOST / PLEASE TAKE / ME HOME** |

How (add to the code, don't rewrite it):
1. **Firmware** (`GoodFriendDogTagS3.ino`):
   - Add a small **5 × 7 font** table (A–Z, 0–9, space, `-`, `!`), 5 bytes per character, in the same column format as `lostMessage` (bit 0 = top dot). This replaces hand-making new pixel columns for each word.
   - Add `drawLine(text, page, big)`: it centres the text and draws it small (1 page high) or big (2 pages high, reusing the doubling loop in `startScreen()`), and `clearScreen()` (the existing "blank" loop).
   - Add `showModeScreen(Mode m)`: clear, then draw that mode's lines from the table above. Keep Lost looking the same.
   - In `setMode()`: call `showModeScreen(next)` on **every** mode change and keep the screen **on** (0xAF). Leave the "save Lost in memory" line as it is.
   - The dog name and tag ID come from one place: use `tagId` and add `const char* dogName = "LUCKY";` next to it.
   - Draw only when the mode changes, never in `loop()` every time (I2C is slow and the LED must stay smooth).
   - New comments in short, plain English. Keep the existing Chinese comments.
2. **App** (so the app says what the real screen shows):
   - `data/mock.js` `TAG_MODES`: set `screen` for identity `"LUCKY · TAP PHONE HERE"`, friend `"HELLO FRIEND!"`, check-in `"CHECKED IN"`; lost stays.
   - `components/RealTagStatus.js` line ~36: instead of `hw.mode === "lost" ? "\"I AM LOST\"" : "off"`, show the `screen` text of the matching `TAG_MODES` entry (shorten Lost to "I AM LOST").
   - Check that `components/TagScreen.js` (the drawn tag in the app) still looks right with the new words; if it now shows text in every mode, keep it on one or two lines.
   - Update the matching lines in `GoodFriendDog_v2/AGENTS.md` (the "Real tag" note) and the comment at the top of `RealTagStatus.js`.
3. **Test**, buzzer wire still unplugged:

| # | Do | OLED shows | App shows |
|---|---|---|---|
| S1 | Restart the tag (not lost) | LUCKY / GFD-3F9C / TAP PHONE HERE | "Real tag: Identity light · screen "LUCKY · TAP PHONE HERE"" |
| S2 | App: tap Friend | HELLO / FRIEND! for 3 s, then back to LUCKY | Friend, then Identity texts |
| S3 | App: tap Check-in | CHECKED / IN, then LUCKY | Check-in, then Identity |
| S4 | App: Lost | I AM LOST / PLEASE TAKE / ME HOME | screen "I AM LOST" |
| S5 | Unplug and replug while lost | still the Lost message | Lost |
| S6 | App: Normal | LUCKY screen again | Identity |
| S7 | Serial `f`, `c`, `l`, `x` | the matching screen each time | the matching status each time |

   The LED must breathe as smoothly as before. If the screen is missing, the tag must still work and print "OLED not found".

### 7. Report back
Tell the student in a few short lines: which rows of step 5 passed for the Xcode app and for Expo Go, which rows S1–S7 passed, and the exact error text of anything that failed.

## If something goes wrong

| Problem | Fix |
|---|---|
| Serial stops at `Joining Wi-Fi "…"...` | Hotspot screen open on the iPhone; Maximise Compatibility on; exact name/password (the student checks); restart the tag |
| `No Wi-Fi settings: Node-RED link off` | `arduino_secrets.h` missing next to the .ino: step 3 |
| `Server request failed: start=yes, status=-1` | Tag can't reach the Mac: `serverUrl` (http://, current `<MAC_IP>`, :1880), Node-RED running, macOS firewall allowed node, VPN off |
| `Laptop Wi-Fi not found: stage mode only` | The tag gave up after ~20 s: fix the network, then restart the tag |
| No serial port on the Mac | Use the **COM** USB-C port and a data cable; maybe the CH34x driver (ask first) |
| App: "Not reachable" | Same hotspot? Safari test `http://<MAC_IP>:1880/gfd/ping`; Local Network allowed (Xcode app); address typo |
| App changes, tag doesn't | Settings › Server not Connected, or the dog on show isn't Lucky / `GFD-3F9C` |
| Tag works, app says "Real tag not connected" | App and tag use different server IPs or tag IDs |
| Expo Go won't load the project | iPhone and Mac on the same network; `exp://<MAC_IP>:8081`; Expo Go up to date for SDK 57 |
| Everything worked yesterday | The Mac's IP changed: update the app's Address, `serverUrl` in `arduino_secrets.h` (re-upload), and `.env` |
