# Good Friend Dog server (Node-RED)

The server lets the app's users really talk to each other. It also stores each tag's mode, so the ESP32C3 tag
can read it. It runs on one laptop. Phones on the **same Wi-Fi** reach it.

## Start it (every time)

```powershell
cd "C:\Users\anhua\Desktop\CPD\Group Project\server"
npm install    # only the first time on a new computer
npm start
```

- Wait for `Started flows`. To see the flows (the server's program), open http://localhost:1880.
- **The first time**, Windows asks whether to allow Node.js on the network. Allow it for **Private networks**
  only (home Wi-Fi or a phone hotspot). Without this, phones can't reach the laptop.
- Find the laptop's address: run `ipconfig` and look for the IPv4 address, e.g. `192.168.1.20`.
- To stop it, press Ctrl+C in that window.

## Connect the app

On each phone (Expo Go) or in the web version on the laptop, open Settings › SERVER:
1. Address: `<laptop IPv4>:1880` (on the laptop itself, `localhost:1880` also works).
2. I am: pick who this phone is (Huanxu An · Lucky, Ma Wenjun · Mochi, ...). Two phones must pick two different people.
3. Tap Connect. The status shows **Connected**, and the footnote lists who else is online.

Messages now go through the server: there are no pretend answers any more. Disconnect brings back the demo chats.

To make the app connect by itself, create `GoodFriendDog_v2/.env`. That file is not uploaded to GitHub.
```
EXPO_PUBLIC_SERVER_URL=http://192.168.1.20:1880
EXPO_PUBLIC_ME=1
```

**Note:** the public GitHub Pages website (https) can't reach a laptop server (http). Browsers block that
mix. Use Expo Go on the phones, or the web version running on the laptop (`npx expo start --web`).

## Addresses (endpoints), see `flows.json`

| Method + address | Sends / answers |
|---|---|
| `GET /gfd/ping` | `{ ok: true }` |
| `POST /gfd/messages` | `{ id, from, to, text }` (from / to = dog ids 1–4) |
| `GET /gfd/messages?me=1&since=0` | `{ messages, online, time }` |
| `POST /gfd/tag/<tagId>/mode` | `{ mode }` = `friend` / `identity` / `lost` / `checkin` |
| `GET /gfd/tag/<tagId>` | `{ tagId, mode, battery, updated }` (the board polls this) |
| `POST /gfd/tag/<tagId>/battery` | `{ battery: 0–100 }` (sent by the board) |

Data is saved in `context/` (not uploaded) and survives a restart.
