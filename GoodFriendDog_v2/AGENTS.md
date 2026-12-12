# Good Friend Dog — notes for coding agents

Group project for the **Creative Programming Design (CPD)** course, A.Y. 2026/27.
A React Native (Expo SDK 57) app for a smart dog tag. Dogs meet on walks, their tags
recognise each other (like dogs sniffing), and the app keeps friends, check-ins and
meetups. The hardware tag and the Node-RED server are not ready yet, so a virtual tag
(`data/tagSimulator.js`) stands in for them.

## Hard rules

1. **JavaScript only.** Every file is `.js`. No TypeScript, no other languages.
2. **The slides-only rule has been lifted by the team (Dec 2026).** Any React Native /
   Expo feature or well-known library may be used (animations, timers, persistence,
   gradients, icons, maps, fetch...). Prefer Expo-compatible packages and keep the code
   readable for the team. The list below is what the existing code was originally limited to:
   - Components: `View`, `Text`, `Image` (with `require`), `ScrollView`, `Button`,
     `Pressable`, `TextInput` (`value`, `onChangeText`, `placeholder`), `FlatList`
     (`data`, `keyExtractor`, `renderItem`).
   - `StyleSheet.create`, Flexbox (`flexDirection`, `justifyContent`, `alignItems`,
     `flex`, `gap`), margin/padding, `borderRadius`, `borderWidth`, colours, font size/weight.
   - Hooks: `useState`, `useEffect(() => {...}, [])` only.
   - Props and callback props (data down, events up). Update state with a NEW array/object
     (spread, `map`, `filter`), never `push` or in-place changes.
   - Navigation: `NavigationContainer`, `createNativeStackNavigator`,
     `createBottomTabNavigator`, `navigation.navigate(name, params)`, `route.params`,
     `navigation.goBack()`, `screenOptions={{ headerShown: false }}`, `options` with title.
   - Pass only the `id` in params and `find` the item in one data source.
   - Empty / loading / error states; `accessibilityLabel` on buttons.
   - Plain JavaScript from Weeks 1–3 (functions, arrow functions, objects, arrays,
     destructuring, spread, `map`/`filter`/`find`, ternary, `Math.random`, `Date`).
   (Formerly not used: Animated, timers, Context/Redux, AsyncStorage, `Pressable` style
   functions, SVG, gradients, shadows, `position: "absolute"`, extra npm packages. These are
   now allowed.) The live map was the first exception: `screens/LiveMapScreen.web.js` uses `leaflet` +
   `react-leaflet` (OpenStreetMap) and `setInterval` for live tracking; it runs on the web only.
   `screens/LiveMapScreen.js` is the slides-only fallback for the phone app (APK). Keep the
   exception inside those two files.
3. Comment the code like the existing files: short comments that name the slide a
   pattern comes from, e.g. `(W6S1, E2)`. Everyone in the team must be able to explain it.
4. Keep the folder structure: `App.js`, `theme.js`, `data/`, `components/`, `screens/`
   (later `services/` for Node-RED calls, as in W6S1 slide 25).

## Run

```
npm install
npx expo start          # course app on Android: scan the QR code
npx expo start --web    # browser; on a phone: http://<laptop IPv4>:8081
```

Quick compile check: `npx expo export --platform web --output-dir <temp folder>`.

## Structure

| File | Role |
|---|---|
| `App.js` | 5 bottom tabs; stacks inside My Dog, Friends, Tap |
| `theme.js` | colours and spacing (orange brand, Apple-like greys) |
| `data/mock.js` | data contract as mock data: `myDog`, `FRIENDS`, `TAG_MODES`, `CHECKINS`, `LAST_INTERACTION` |
| `data/tagSimulator.js` | virtual tag: state + functions + change callbacks (stand-in for hardware/Node-RED) |
| `components/` | `Segmented`, `PillButton`, `InfoRow`, `DogRow`, `BackButton`, `FurCard`, `RoundButton`, `Brand`, `Motion` |
| `components/Brand.js` | SVG brand art (`react-native-svg`): `DogLogo` (two dog faces merged, Finder-style; also the app icon, `assets/logo/gfd-logo.svg`), `PuzzleDogs` (two halves that spring together; `joined` prop), `GhostDog` (peeking dog silhouette). The PDF logo tried on 11 Dec was rolled back at the team's request (kept in `assets/logo/pdf-version/`) |
| `components/Motion.js` | Animated helpers: `PressScale` (squeeze on touch), `BlinkLed`, `PopIn`, `Confetti`, `PulseRings` |
| `components/PillButton.js` | iOS filled button (`primary` / `danger` / `light` / `outlineDark`), radius 14, fades when pressed |
| `components/FurCard.js` | plain white iOS card (radius 12), grey while pressed |
| `components/RoundButton.js` | round light-orange icon button (Ionicons) |
| `components/PhoneFrame.js` | web only, window ≥ 500 px wide: draws the app inside an iPhone frame (status bar, Dynamic Island, home indicator). On a phone it renders the app full screen. `App.js` tells it which screens are dark (`DARK_SCREENS`) |
| `screens/MyDogScreen.js` | My Dog: photo, tag preview (4 modes), cards, Report lost |
| `screens/EditProfileScreen.js` | edit profile, link tag ID, Normal/Lost, Save & Sync + sync status |
| `screens/LostScreen.js` | Lost mode, stranger taps, Mark as found |
| ~~`screens/TagDemoScreen.js`~~ | Removed (Dec 2026): the real tag hardware is built. The other demo functions (Settings › TESTING, smart replies, demo map walk, stranger tap…) are kept on purpose. |
| `screens/LiveMapScreen.web.js` | Live OpenStreetMap: Lucky moving (trail), friends, lost circle, stranger taps |
| `screens/LiveMapScreen.js` | Phone app: real map with `react-native-maps` (same features as the web map) |
| `data/fun.js` | creative features: `sniffMatch` (personality %), `BARKS`, `badges(tag)`, `PUZZLE_SIZE` |
| `components/PuzzleBoard.js` | Friendship Puzzle: friend photo in 4 pieces, 1 per meeting, 4 = Best Friends |
| `screens/FriendsListScreen.js` / `FriendDetailScreen.js` | friends list with search → detail (by id) |
| `screens/TapScreen.js` / `DogResultScreen.js` | scan a tag → result `{ id, interactionId }` |
| `screens/MessagesScreen.js` | Messages tab, like iOS Messages: "Chats" title, search, round avatars, one row per dog met (owner, last message, time, unread dot) |
| `screens/ChatScreen.js` | one chat `{ id }`: meetings in the middle, iOS Messages look: my bubbles orange right, theirs grey #E9E9EB left, quick replies, text box + send (paw when empty); tab bar hidden here |
| `screens/CheckInsScreen.js` | check-ins with Walks / Vet filter (walk photos, vet booking link) + `WalkCalendar` (5-week grid, total days, streak) |
| `components/TagScreen.js` | the tag's screen as a blinking colour per mode; matching OLED text for all four modes |
| `screens/WelcomeScreen.js` | splash only: puzzle dogs join into the logo + the app name, then the app opens by itself (tap to skip). `App.js` shows it before the tabs (`entered` state) |
| `screens/TipsScreen.js` | My Dog › Tips: search box + topic chips + expandable tip cards (`route.params.query` optional) |
| `data/explore.js` | map `MAP_FILTERS` + `PLACES` (parks, vets, lost alert), `TIPS`, `tipOfTheDay()` |
| `components/WalkCalendar.js` | walk-streak calendar (demo pattern for past days; today = walk check-in made today) |

Ideas from a reference video ("Fluffies" pet app), kept in our own orange theme and logo:
splash + role pick, search bar + dated daily tip on My Dog, map quick-filter buttons + pin photo card
(`LiveMapScreen.web.js`), check-in calendar.

Navigation names: tabs `My Dog`, `Friends`, `Tap`, `Messages`, `Check-ins`;
stack screens `MyDogHome`, `EditProfile`, `Lost`, `TagDemo`, `LiveMap`, `Tips`, `Settings`,
`FriendsList`, `FriendDetail`, `TapHome`, `DogResult`, `MessagesList`, `Chat`.
Open a chat from anywhere: `navigation.navigate("Messages", { screen: "Chat", params: { id }, initial: false })`.

## The virtual tag (`data/tagSimulator.js`)

- State object `tag`: `tagId`, `mode` (`friend` | `identity` | `lost` | `checkin`),
  `screen` text, `led` colour, `ledText`, `sound`, `battery`, `lostTaps`, `checkins`, `log`.
- Functions: `getTag()`, `onTagChange(callback)`, `setMode(id)`, `syncProfile(profile)`
  → `"synced"` | `"failed"` (fails under 10 % battery), `scanNearbyTag()` →
  `{ id, interactionId }`, `checkIn(place, type)`, `someoneTapsLostTag()`, `markFound()`,
  `setBattery(level)`, `moveDog(seconds)` (a realistic walk: ~1.2–1.8 m/s, small random turns,
  sniff stops, stays inside Parco Sempione; the web map calls it every second). Also `location`,
  `trail` (last points, not drawn), `walkedMetres`, and `FRIEND_SPOTS` for the map. Creative features: `meets` (puzzle pieces per
  friend id), `barks`, `meetFriend(id)`, `sendBark(friendId, bark)`.
- Screens subscribe with:
  ```js
  const [tag, setTag] = useState(getTag());
  useEffect(() => { onTagChange(setTag); }, []);
  ```
- Week 7 plan: keep these function names and move the real Node-RED calls into
  `services/`, so the screens do not change.

## Flowchart the app follows

- Tab 1 My Dog: enter/edit profile, link tagId, switch Normal/Lost, Save & Sync,
  show sync status (Profile saved / Tag syncing / Synced / Sync failed).
- Tab 2 Tap: scan (or simulate) a tag → server lookup + interaction record →
  DogResult with `{ dogId, interactionId }`; goBack returns.
- Tab 4 Messages (replaced History, Dec 2026): a chat with the owner of every dog met, newest
  meeting first (`tag.recent`). Every scan / meet (`metNow` in `tagSimulator.js`) writes
  "🐾 Lucky met X · puzzle n/4" into that chat and moves it to the top; DogResult's
  "Message <owner>" button and FriendDetail's Message / Walk open the chat.
- Server (Node-RED): stores dog profiles, tagId ↔ dogId, interactions, meetups,
  tag sync status. Tag device: readable tagId; shows status, text, light, sound.

## Look & motion: iOS style (Dec 2026, team request: "every bit of the app")

The app follows Apple's iOS design (light mode). The old canvas look (orange gradients, dark-brown
text, gradient chips, squeeze-on-press) is gone. Rules (`theme.js` holds the values):
- Grouped background `#F2F2F7`, white groups radius 12, no shadows, hairline separators `#C6C6C8`
  inset 16, rows 44–48 high, body text 17, label black, secondary grey `#8A8A8E`, large titles 34 bold.
- One accent: `theme.tint` orange `#E8782F` (filled buttons, icons, selected things), `theme.tintLight`
  for tinted buttons. `theme.primary` / `theme.link` = iOS blue, only for text links, Back, Edit, Cancel.
- Buttons: `PillButton` (filled, radius 14, height 50, fades when pressed), `BackButton` (chevron + label).
  Rows are `Pressable` with a grey highlight while pressed; `buzz()` gives the haptic tick.
  `Segmented` = iOS segmented control. Sheets slide up with a grabber and Cancel · Title · Action.
- Dark screens (Lost, photo viewer) use iOS dark mode: black, cards `#1C1C1E`.
- Tab bar: standard iOS bar (not floating, no glass), active colour `#E8782F`. Animations use the `Animated` API with
`useNativeDriver: false` (so they also run on the web). Libraries: `expo-linear-gradient`,
`react-native-svg`, `@expo/vector-icons`.

Vibrations (iPhone / Android app only; nothing on the web): `components/Haptics.js` → `buzz(kind)` with
`expo-haptics`. Every `PressScale` buzzes "light" when touched (`haptic` prop, "none" to turn off),
`PillButton` "medium" ("heavy" for danger), a tag scan and a finished puzzle buzz "success".

Simplified (Dec 2026, team request): removed Lucky's Day, the welcome role choice, Sniff Match and Barks on friend pages; trimmed on-screen text hard (short labels, no helper sentences). Kept: map filters, walk calendar, tips, puzzle.

Note (Dec 2026): a design round based on a team review (Tap-first glass tab bar, Settings tab, inline
profile editing…) was tried and rolled back at the team's request. This is the version before it.


Update (Dec 2026): My Dog has no Profile card (the photo opens the profile) and no last check-in card; the bottom buttons are plain white rows (Live map, Tag demo, Report lost). A gear at the top right opens `screens/SettingsScreen.js` (notification switches, tag ID, battery, demo "a dog meets Lucky"). Meeting notifications: `scanNearbyTag()` and `friendMeetsLucky()` add an entry to `tag.alerts`; `components/AlertBanner.js` (mounted in `App.js`) slides it down for both owners (in W7 Node-RED pushes it to the other owner's phone). `setNotify(kind, on)` with kind `meet` | `lost`.


Messages + iOS Settings (Dec 2026): Messages is its own tab (the My Dog bell was removed). State: `tag.chats` (friend id → messages `{ id, from: "me" | "them" | "event", text, time }`), `tag.unread` (friend id → count; the red badge on the tab). `openChat(id | null)` marks the chat on screen as read; `sendMessage(friendId, text)` (the other owner answers after 1.5 s, demo; if that chat is not open the answer also slides down as a notification). `tag.alerts` only feeds `AlertBanner`; tapping a banner opens that chat. `SettingsScreen` follows Apple's Settings (profile card, grouped rows, squircle icons, iOS switches) plus an App Store-style app card. `DogLogo` uses a unique gradient id per instance (a shared id broke the logo on some screens).

Team review, second pass (Dec 2026, `dog_friend.pptx`), kept in the current look (no glass, normal tab bar):
- Tag = colour per mode (`components/TagScreen.js`: green Friend, blue Identity, red Lost, yellow Check-in,
  blinking); mode-specific OLED text. Used on My Dog, Tag demo, Dog result.
- My Dog: white card with Vaccine / Owner / Phone, edited on the page (Edit → Done) → `setProfile(changes)`,
  stored in `tag.profile` (owner name + phone) and on the chosen dog (`vaccine`). All three rows are edited
  on My Dog (owner and phone can also be edited in Settings › account). Text boxes use `minWidth: 0` and the
  labels `flexShrink: 0`, so long text scrolls inside the box instead of leaving the card.
- `CheckInRow` gets the dog's photo as a `dogPhoto` prop (a child component has no `tag`; using
  `activeDog(tag)` inside it crashed the Check-ins tab).
- Settings top card = your account (initials avatar `components/OwnerAvatar.js`, like Apple Account) →
  `screens/AccountScreen.js` (stack screen `Account`): name, phone, email, saved as you type (`setProfile`).
  Edit profile (tap the dog photo) has the dog's fields only (name, breed, age, tag ID, Normal/Lost).
- Several dogs (Settings › MY DOGS, iOS style): tap a dog to show it (blue tick), Edit → red minus to remove
  (never the last one), "+ Add a dog" (name + breed; `assets/dogs/new-dog.png` paw picture, a random tag ID).
  State: `tag.dogs`, `tag.activeDogId`; functions `switchDog(id)`, `addDog(name, breed)`, `removeDog(id)`,
  `updateDog(changes)`, `activeDog(tag)` / `getMyDog()`. Screens read the dog with `activeDog(tag)` instead of
  `myDog` (which is now only the first dog's seed data). Chats are the owner's, shared by all dogs; everything
  else is per dog (see "Per-dog state" below).
- Check-ins: Walks / Vet only (no All). Walks show their `photos` + a camera tile (`addWalkPhoto(id)`, demo
  stand-in photos); vet visits have "Book / Change Appointment" → an in-app iOS sheet (`BookingSheet` in
  `CheckInsScreen.js`: day list + "Other", time segmented control, Clinic Website, Remove) → `setNextVet(day, time)`.
  (The old `Linking.openURL` left the app on the iPhone, so the vet card seemed to disappear.)
- Friend page: Call removed; Message (chat) + "Plan a walk" (day / time / place chips → `mailto:` the owner's
  `ownerEmail` with the invitation written). A red "X is lost" card with Map / Found when `tag.lostFriend` is that dog.
- Lost friend alert: `friendGoesLost()` / `friendFound()` (Settings › Test lost alert); the banner title is red and
  opens the friend's page.
- Top band behind the status bar, same colour as the tab bar (`PhoneFrame` `band` prop; on a phone its height is the
  safe-area top inset, `SafeAreaProvider` in `App.js`). Black on dark screens. **Removed 11 Dec 2026** (team: "that black thing on the top blocking the interface"): `App.js` no longer passes `band`; screens use `topSpace(n)` from `theme.js` for their top gap, and `FRAMED` (theme.js) decides frame / no frame once at load.

App feedback (Dec 2026), six points:
- Dog photo: camera button on the My Dog photo and on the Edit profile avatar → `components/pickPhoto` →
  `setDogPhoto(photo)` (also the Lost screen photo). `pickPhoto.web.js` opens the browser's file picker (max 1200 px
  JPEG data URL); `pickPhoto.js` (phone app) opens the photo library with `expo-image-picker` (plugin + permission text in
  `app.json`; a native package, so the APK must be rebuilt).
- Tag card on My Dog ("LUCKY'S TAG" + battery): the light the tag shows now + the four colours with what each means
  (`MODE_MEANING`); tapping one sends it to the tag. While lost the others are dimmed (the tag stays red until Found).
- Friends are dogs: Friends list says "n dogs Lucky has met", rows "Breed · Owner's dog"; friend page "Lucky's friend
  since …" and an OWNER group.
- Settings › Tag battery is read only (the level the tag reports); the low-battery test is in the Tag demo.
- Normal / Lost switch under the photo on My Dog (`setStatus("normal" | "lost")`, stored on the dog). It replaced the
  Report lost row and the switch in Edit profile. `setMode("lost")` goes through `setStatus`; other modes are ignored
  while lost; `markFound()` = `setStatus("normal")`. The Lost screen has a back link (the dog stays lost).
- Photos: `screens/GalleryScreen.js` (stack screen `Gallery` in My Dog and Friends, params `{ id, back }`): 3-column grid,
  Add tile for my dogs, tap → big view with like / remove / previous / next. Data: `gallery` on each dog (`myDog`,
  `FRIENDS` in `mock.js`), `dogGallery(tag, id)`, `addGalleryPhoto`, `removeGalleryPhoto`, `toggleLike` (`tag.likes`).
  `components/PhotoStrip.js` shows the first four on My Dog and friend pages. Seed photos in `assets/gallery/` are stills
  from the team's ad. `PressScale` got an `outerStyle` prop (size of the touch area, e.g. a grid cell).

TAG design (Dec 2026, `GoodFriendDog-TAG-English.pdf`): tag colours are now sage `#3E7032` Friend, lavender
`#4650A0` Identity, coral `#B23A2A` Lost, apricot `#BF6114` Check-in (`TAG_COLOURS`, `MODE_LOOK`, `TAG_MODES`).
My Dog's tag card is white with `components/TagModePicker.js`. Since the team's sketch (Dec 2026) the modes are
**book pages**: the chosen mode is one big card (~2/3 of the bar: white icon circle, "TAG", big name, meaning), the
others are thin page edges (11 % of the bar, 30–44 px, icon only) stacked left (modes before) and right (modes
after), each tucked 18 px under its neighbour. Bar 84 px tall. `PanResponder` drags one `Animated.Value` (0..3);
one page turn = the finger moving (bar − 4 edges), so the page edge follows the finger; rubber band at the ends,
a haptic click per page, spring to the nearest page on release (a flick carries on). Tapping an edge opens it.
The meaning line under the bar on My Dog was removed (it is on the open page now).

## Server: Node-RED (Dec 2026)

- `../server/` = the Node-RED server (local install, `npm start`, port 1880, listens on all networks). Read `server/README.md`.
  `flows.json` has the endpoints: chat (`/gfd/messages`), ping, tag mode and battery (`/gfd/tag/:tagId/...`).
- `services/server.js` = every server call (`fetch` with a timeout): `ping`, `postMessage`, `fetchInbox`, `postTagMode`.
  `DEFAULT_SERVER` / `DEFAULT_ME` come from `.env` (`EXPO_PUBLIC_SERVER_URL`, `EXPO_PUBLIC_ME`).
- `tagSimulator.js`:
  - `tag.server = { url, me, status: "off" | "connecting" | "online" | "offline", online: [ids] }`.
  - `connectServer(url, me)` pings, puts the demo chats aside, then polls `pollServer()` every 2 s.
  - `disconnectServer()` brings the demo chats back.
  - With the server on, `sendMessage` posts to the server; there's no fake answer, and a failed send marks the bubble `failed`.
  - `applyMode` also posts the current `tag.tagId`'s mode, so the board can poll `GET /gfd/tag/:tagId`.
- People = dog ids. `CHAT_PEOPLE` / `chatPerson(id)` in `mock.js` = Lucky's owner (1) plus `FRIENDS`.
  - Messages, Chat and AlertBanner use `chatPerson`, so a teammate's phone set to "I am Ma Wenjun" can chat with Lucky's owner.
  - The paw (dog page) button only shows for `FRIENDS`.
- Settings › SERVER: status, Address, "I am" list, Connect/Disconnect, "Online now".
- Codex's direct board link (`services/tagService.js`, `USE_REAL_TAG`) is separate and unchanged.
- Tested (7 Dec): two browser tabs as Huanxu An and Ma Wenjun chatted both ways, and the tag mode reached the server.

## Real tag hardware link (Dec 2026)

- **Board:** `hardware/S3/GoodFriendDogTagS3`, ESP32-S3.
  - The board reads Wi-Fi and the server address from the git-ignored `arduino_secrets.h`.
  - It polls `GET /gfd/tag/<tagId>?shown=<mode>` every 1.5 s. That fetches the app's mode, and `shown` reports what its LED and OLED show.
  - OLED shows Lucky and tag ID in Identity, HELLO FRIEND! in Friend, CHECKED IN in Check-in, and I AM LOST / PLEASE TAKE / ME HOME in Lost.
- **Node-RED** (`gfd_tagget_fn`) stores `boardMode` + `boardSeen` and answers with `now`.
- **App:**
  - `pollServer` → `pollHardware()` → `fetchTag` sets `tag.hardware = { online, mode }`. `online` means the board was seen in the last 6 s.
  - `components/RealTagStatus.js` shows the reported mode and OLED text for Identity, Friend, Check-in and Lost, or a disconnected indicator.
  - Settings › Board shows "ESP32 · online".

## Per-dog state and owner photo (Dec 2026)

- Each dog has its own tag and history. `PER_DOG` in `tagSimulator.js` lists the fields: `tagId`, `mode`,
  `screen`, `led`, `ledText`, `sound`, `battery`, `lostTaps`, `checkins`, `nextVet`, `meets`, `location`,
  `trail`, `walkedMetres`. The dog on show keeps them at the top of `tag`, so screens still read
  `tag.checkins`, `tag.battery`... `switchDog(id)` packs them into the old dog's `state` and unpacks the new
  dog's (or `freshDogState(dog)` for a new dog), so every screen refreshes by itself. Chats stay shared.
- Friends = `myFriends(tag)` (dogs with `meets > 0` for this dog). Always read `tag.meets[id] || 0`.
- Check-ins has a MY DOGS strip (`MyDogsStrip` in `CheckInsScreen.js`): every dog from `tag.dogs` with breed and
  walk count (`walksOf` reads `tag.checkins` for the dog on show, `dog.state.checkins` for the others); tap = `switchDog`.
  The booking sheet slides with `Animated.timing` + `Easing.out(Easing.cubic)` (no spring bounce).
- `WalkCalendar` has a `demo` prop: the made-up past walks only show for the seed dog (`walkHistory: true`).
- Owner photo: `tag.profile.ownerPhoto`, set in Settings › account (`pickPhoto` → `setProfile`).
  `OwnerAvatar({ name, photo, size })` shows it everywhere (Settings, Account, My Dog owner row).

## Team suggestions (9 Dec 2026, `suggestions.docx`)

- Friend's dog lost → Found on its page: `friendFound()` also sends that owner a "has been found" chat message
  (`sendMessage(id, text, demoAnswer)`; a real message when the server is on).
- (Second round, `suggestions2.docx`) The Settings › Dog meets / Lost dogs switches were removed (`tag.notify`,
  `setNotify` gone); every alert shows. The walk-row badge in Check-ins was removed (it looked like the friend's owner).
  While lost, My Dog shows a red "Lucky is lost" card (Open / Found) under the switch. `TagModePicker`: picks go
  through `pick(id, fromSwipe)` (deferred with `setTimeout`, a click within 400 ms after a swipe is ignored) and a
  0.9 s safety net snaps the pages onto the chosen mode; `confirm.js` allows one question at a time.
- Smart demo replies: with the server off, the other owner's answer comes from `data/smartReply.js`
  (`smartReply(text, friend, myDogName, last)`): keyword rules (walk + time/day, place, thanks, sorry, vet, food,
  photo, how are you, hi, bye, lost, questions) with the dogs' names, never the same answer twice in a row.
  No AI and no internet (the team chose offline rules over the Claude API). `ANSWERS` is gone.
- Settings = the app, the tag hardware and its connections (team request): account card, `<DOG>'S TAG`
  (Tag ID, Light = current mode, Battery, Board = "ESP32 board" when `USE_REAL_TAG` else "Virtual tag", Tag demo),
  SERVER, APP (Vibrations switch → `setVibrations` / `vibrationsOn` in `components/Haptics.js`; Version), TESTING.
  MY DOGS (pick / add / remove) moved to `AccountScreen.js`.
- Messages: an orange person-add button next to "Chats" opens a New contact form (owner, dog, phone) →
  `addContact(ownerName, dogName, phone)` in `tagSimulator.js` (returns the id; adds to `tag.contacts`, top of
  `tag.recent`, empty chat) and opens the chat. Added people live in `mock.js` (`addChatPerson`, found by
  `chatPerson`), have `added: true` and the paw picture; Chat says "added as a contact". Not saved after a reload.
- Phone map: `screens/LiveMapScreen.js` is now a real map with `react-native-maps` (in Expo Go): dog, trail,
  friends, places, filters, lost circle, stranger taps, Live / Follow / Next GPS point. The web keeps Leaflet.
- Tag light: `TagScreen` fills the whole screen with the colour and pulses it, with the mode's icon + name in white;
  the Tag demo case is dark grey. Tag colours made darker (team request): Friend `#3E7032`, Identity `#4650A0`,
  Lost `#B23A2A`, Check-in `#BF6114`.
- Owners, not dogs: Messages and Chat show `OwnerAvatar` (owner photo or initials) via `ownerPhotoOf(tag, person)` in
  `mock.js`, with a small dog photo in the corner.
- Lost by accident: `components/confirm.js` (`Alert.alert` on phones, `window.confirm` on the web). My Dog asks
  "Report Lucky lost?" before Lost; while lost, Normal or any other tag colour asks "Lucky is found?" and leaves Lost.

## NFC sticker (Dec 2026)

- The real dog tag carries a passive NFC sticker (not connected to the ESP32).
  - **Expo Go + Node-RED:** the sticker stores `http://<laptop IP>:1880/gfd/nfc/<tagId>`.
    - Node-RED (`gfd_nfc_*` in `server/flows.json`) saves the touch (global `nfcTaps`) and answers with a page.
    - That page opens `exp://<laptop IP>:8081/--/?tag=<tagId>`.
    - The sticker must be rewritten if the laptop's IP changes.
  - **Web:** `https://c2923976-netizen.github.io/good-friend-dog/?tag=<tagId>`.
- `services/nfcLink.js` `listenForNfcTags(onTag)`:
  - On the web it reads `?tag=` once and cleans the address.
  - In Expo Go it uses `Linking.getInitialURL()` plus the `"url"` event.
- `App.js` (`onReady`) then calls `scanNfcTag(tagId)` and opens Tap › DogResult `{ id, interactionId }`.
  - `scanNfcTag` is in `tagSimulator.js` and shares `recordScan(friend)` with `scanNearbyTag`: Friend light, +1 puzzle piece, alert, chat line.
- On the web, `readNfcTag()` also skips the welcome screen.
- DogResult: dog, breed · age, MET + Friend light, puzzle, OWNER (name, phone, email), DOG (tag, vaccine),
  "Add <owner> to Contacts" (`components/saveContact.web.js` = vCard download; `saveContact.js` = Share sheet), Message.
- No "NFC" label is shown on the page (user request).
- **Real in-app NFC scan (11 Dec 2026, team NFC handoff, see `../NFC-SETUP.md`):** Tap › Scan (phone app only, not Expo Go)
  reads one NDEF text record (`GFD-7A21`…) with `react-native-nfc-manager` (`services/nfcService.js`; `.web.js` = Web NFC,
  Chrome on Android over https; iPhone browsers show "use the app"). No demo scan any more (team request, 11 Dec). `postNfcScan` → Node-RED `POST /gfd/interactions/scan`
  (tab "NFC Scan", registry `nfcProfiles`, 30 s duplicate window) → `applyNfcMeeting` in `tagSimulator.js`.
  The other phone gets the "meet" message through `pollServer`. Tests: `node ../server/test-nfc.cjs`, `node ../server/test-nfc-ui.js`.

## Assets

Dog photos in `assets/dogs/` are stand-ins from Wikimedia Commons (licences need
credit). Replace them with the team's own photos before the final presentation.

## Hardware

- Board: Seeed Studio XIAO ESP32C3. The Arduino ESP32 board package 3.3.12 was used.
- First upload: open ../hardware/GoodFriendDogHello/GoodFriendDogHello.ino in Arduino IDE.
  Select XIAO_ESP32C3 and the board's USB serial port (COM11 on the test PC).
  Use a data-capable USB-C cable and connect only the main board for this test.
- Verify: open Serial Monitor at 115200 baud. The board prints Hello, Lucky! once per second.
  This was verified after upload. This board has no programmable onboard LED.
- Peripheral pins and Node-RED endpoints have not been assigned yet.
- RGB firmware: ../hardware/GoodFriendDogRgb/GoodFriendDogRgb.ino. Proposed wiring:
  D10 red, D1 green, D2 blue, each through its own 220 ohm resistor; common cathode to GND.
  Serial at 115200: i identity, f friend, l lost, x found, c check-in, d colour demo.
  In lost mode the firmware uses 250 ms on and 250 ms off until Found.
  The upload was verified on COM11. In the temporary single-channel test, the LED
  visibly flashed green after the lost command. The channel mapping and actual
  colours still need confirmation.
- OLED bench test: JMD0.96A-2, I2C address 0x3C verified on COM11.
  OLED GND to GND, VCC to 3V3, SCL to D5, and SDA to D4.
  hardware/GoodFriendDogOled displays HELLO, LUCKY! using the built-in Wire library.
