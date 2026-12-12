You are working on Good Friend Dog, an Expo SDK 57 React Native app (also runs on the web, and on iOS) for a smart dog tag.
Read AGENTS.md first and follow its hard rules: JavaScript only (.js), keep the folder structure (App.js, theme.js,
data/, components/, screens/), short comments naming the course slide a pattern comes from, update state with NEW
objects/arrays (spread, map, filter), every button wrapped in PressScale, Animated with useNativeDriver: false.
Do not install packages without asking. The virtual tag lives in data/tagSimulator.js (screens subscribe with
useState(getTag()) + onTagChange(setTag)).

Implement (or check that the code already does) the following. They answer a round of user feedback and the team's
TAG design (GoodFriendDog-TAG-English.pdf).

1. Dog profile photo
   - Camera button on the My Dog photo card (top right) and a camera badge on the Edit profile avatar.
   - components/pickPhoto.web.js: hidden <input type="file" accept="image/*">, shrink to max 1200 px with a canvas,
     resolve { uri: jpeg data URL } or null on cancel.
   - components/pickPhoto.js (iOS/Android): expo-image-picker (installed): requestMediaLibraryPermissionsAsync, then
     launchImageLibraryAsync({ mediaTypes: ["images"], allowsEditing: true, quality: 0.8 }) → { uri } or null.
     app.json has the "expo-image-picker" plugin with a photosPermission text.
   - tagSimulator: setDogPhoto(photo) sets photo and photoRunning on the active dog.

2. What the TAG is for: My Dog has a white "LUCKY'S TAG" card (live LED dot + battery %) with
   components/TagModePicker.js:
   - Cream strip (#FFF4E6, border #FFE0B8, radius 22) with 4 coloured icon squares on top
     (MaterialCommunityIcons account-multiple, card-account-details, map-marker-question, calendar-check)
     and a "TAG" bar below split into 5 equal units: the chosen mode is 2 units ("TAG" + white pill with its name in
     its colour), every other mode 1 unit; modes before the chosen one show white "TAG", modes after it show their
     name pill. Parts overlap 12 px with rounded ends; the chosen part is on top. Positions/widths animate with one
     Animated.Value (interpolate over 0..3). Tap an icon or part to choose. dimOthers fades the others.
   - Below: "<Mode>  <meaning>" (Friend: Meets a friend, Identity: Every day, Lost: Reported lost, Check-in: Park
     or vet) and "Tap a mode to set the light on the tag".
   - Tag colours everywhere (TAG_COLOURS in components/TagScreen.js, MODE_LOOK in tagSimulator, TAG_MODES in mock):
     Friend #3E7032, Identity #4650A0, Lost #B23A2A, Check-in #BF6114.

3. Friends are dogs: Friends list subtitle "<n> dogs <my dog> has met", rows "<breed> · <owner>'s dog"; friend page
   subtitle "<breed> · <my dog>'s friend since <date>" and an "OWNER" group (Name, Phone, Email).

4. Settings › "Tag battery" is read only (the level the tag reports, icon by level, no onPress). The low-battery
   test stays in the Tag demo (setBattery).

5. Normal / Lost: a two-part switch under the photo on My Dog (Normal = green on light green, Lost = white on red).
   tagSimulator.setStatus("normal" | "lost") stores status on the active dog and sets the tag mode (lost / identity,
   clears lostTaps when found). setMode("lost") goes through setStatus; other modes are ignored while lost;
   markFound() = setStatus("normal"); switchDog applies that dog's status; syncProfile keeps the current status.
   Remove the Report lost row and the Normal/Lost control from Edit profile. Lost screen gets a "‹ My Dog" back
   link (BackButton dark prop, #0A84FF) so the owner can leave while the dog stays lost.

6. Photo gallery
   - Data: gallery: [{ id, photo, date }] on myDog and each FRIENDS entry (mock.js; seed photos in assets/gallery/),
     tag.likes = { photoId: true }. Functions: dogGallery(tag, dogId), addGalleryPhoto(photo, dogId),
     removeGalleryPhoto(photoId, dogId), toggleLike(photoId).
   - screens/GalleryScreen.js, stack screen "Gallery" in the My Dog and Friends stacks, params { id, back }:
     "<name>'s photos", count (+ "shared by <owner>" for friends), 3-column grid, "Add" tile for my own dogs,
     tap → full-screen black viewer with close, date, like heart, remove (own dogs), previous / next.
   - components/PhotoStrip.js: white card "Photos  <count> ›" with the first 4 photos (+n on the last) on My Dog
     and on each friend page.
   - PressScale has an outerStyle prop for the touch area (grid cells).

When done: run `npx expo export --platform web --output-dir <temp folder>` (and --platform android) to check it
compiles, keep AGENTS.md's notes in step with any change, and list what you changed and anything you could not test.
