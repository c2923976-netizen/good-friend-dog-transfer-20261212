Update the Good Friend Dog web app on GitHub Pages with the latest version of the app (new: the swipeable TAG bar).

Where things are
- App source (Expo SDK 57, JavaScript only; read its AGENTS.md first): `C:\Users\anhua\Desktop\CPD\Group Project\GoodFriendDog_v2` (not a git repo).
- GitHub Pages repo (branch `main`, origin https://github.com/c2923976-netizen/good-friend-dog.git):
  `C:\Users\anhua\Desktop\CPD\Group Project\gfd-pages-repo-publish`. It holds ONLY the built site: `index.html`,
  `404.html` (copy of index.html), `.nojekyll`, `favicon.ico`, `metadata.json`, `_expo/`, `assets/`.
  Live at https://c2923976-netizen.github.io/good-friend-dog/ (sub-path `/good-friend-dog/`).
- app.json already has `"experiments": { "baseUrl": "/good-friend-dog" }` — keep it.

What changed since the last upload (do not rewrite it, just ship it)
- `components/TagModePicker.js`: the TAG bar on My Dog now moves like the iPhone app switcher — PanResponder drags one
  Animated.Value (0..3) with the finger, rubber band at the ends, haptic click per mode, spring to the nearest mode on
  release (a flick carries on), bar shrinks slightly while held, `userSelect: "none"` so a mouse drag doesn't select text.
  Taps on icons/parts still work; while the dog is Lost a swipe springs back to Lost.

Steps
1. In GoodFriendDog_v2 run `npx expo export --platform web --output-dir <new empty temp folder>`. Check the new
   index.html loads `/good-friend-dog/_expo/...`.
2. In gfd-pages-repo-publish delete `_expo/`, `assets/`, `index.html`, `metadata.json`, `favicon.ico` (never touch
   `.git/`), copy the whole export in, copy `index.html` to `404.html`, keep `.nojekyll`.
3. Test locally: copy the build into `<temp>/good-friend-dog/`, run `npx serve <temp>`, open
   http://localhost:3000/good-friend-dog/. Check My Dog loads, swipe the TAG bar left and right with the mouse
   (it follows, snaps to a mode, the line under it changes), tap a mode, Normal/Lost switch, Photos → gallery,
   a friend page, Settings. No 404s or errors in the console.
4. `git add -A`, `git commit -m "Web app: swipeable TAG bar (iOS app-switcher style)"`, `git push origin main`.
   No force-push. If rejected, `git pull --rebase`; on a conflict stop and tell me.
5. After 1–2 minutes hard-refresh https://c2923976-netizen.github.io/good-friend-dog/ and confirm the TAG bar swipes.

Report the commit hash, the live URL and anything that failed. Only the built site goes into this repo — no app
source, node_modules, keys or personal files.
