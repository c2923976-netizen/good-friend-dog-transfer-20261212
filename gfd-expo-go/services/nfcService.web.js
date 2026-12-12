// services/nfcService.web.js - the web version of the NFC reader (Expo picks this file on the web,
// services/nfcService.js in the phone app). Same two functions, so TapScreen doesn't care where it runs.
// Team request (11 Dec 2026): the Tap panel is REAL NFC only - the old "Demo scan" button is gone.
//
// Browsers read NFC with "Web NFC" (window.NDEFReader):
//   - works in Chrome on an Android phone, on an https page (GitHub Pages) or on localhost
//   - NOT on iPhone (Safari / Chrome on iOS have no Web NFC): use the Good Friend Dog app (Xcode build) there
//   - NOT on http://<laptop IP>:8081 (Chrome only allows NFC on secure https pages)
// The browser must never pretend that a scan worked: every problem becomes a clear error message.
import { parseTagRecord } from "./nfcRecord"; // accepts "GFD-7A21" or a trusted /gfd/nfc/GFD-7A21 link

let current = null; // the scan that is running now: { controller, cancelled, timedOut }

// true when this browser can read NFC tags
export function webNfcAvailable() {
  return typeof window !== "undefined" && "NDEFReader" in window;
}

// Stop a running scan (Cancel button, leaving the Tap tab). An AbortController stops reader.scan().
export async function cancelNfcScan() {
  if (!current) return;
  current.cancelled = true;
  current.controller.abort();
}

// Wait for one NFC tag and return its dog tag ID, e.g. "GFD-7A21".
export async function readDogTag(trustedOrigins = []) {
  if (!webNfcAvailable()) {
    if (typeof window !== "undefined" && window.isSecureContext === false) {
      throw new Error("NFC only works on the https page (or in the app).");
    }
    throw new Error("This browser can't read NFC. Use Chrome on Android, or the Good Friend Dog app on iPhone.");
  }
  if (current) throw new Error("A scan is already running.");
  const session = { controller: new AbortController(), cancelled: false, timedOut: false };
  current = session;
  let timer;
  try {
    const reader = new window.NDEFReader();
    // A Promise that settles when a tag is read, the read fails, or the scan is stopped.
    const tagRead = new Promise((resolve, reject) => {
      reader.onreading = (event) => {
        try { resolve(tagIdFrom(event.message.records, trustedOrigins)); } catch (e) { reject(e); }
      };
      reader.onreadingerror = () => reject(new Error("Could not read this tag. Hold it still and try again."));
      session.controller.signal.addEventListener("abort", () => {
        reject(new Error(session.timedOut ? "Scan timed out. Please try again." : "Scan cancelled."));
      });
    });
    tagRead.catch(() => {}); // if we never wait for it (scan failed to start), don't log an "unhandled" error
    // Give up after 30 s, like the phone app
    timer = setTimeout(() => { session.timedOut = true; session.controller.abort(); }, 30000);
    try {
      await reader.scan({ signal: session.controller.signal }); // the first time Chrome asks "Allow NFC?"
    } catch (e) {
      if (session.cancelled || session.timedOut) throw new Error(session.timedOut ? "Scan timed out. Please try again." : "Scan cancelled.");
      if (e && e.name === "NotAllowedError") throw new Error("Allow NFC for this page, then tap Scan again.");
      if (e && e.name === "NotReadableError") throw new Error("Turn on NFC in your phone settings.");
      if (e && e.name === "NotSupportedError") throw new Error("This phone does not support NFC.");
      throw new Error("Could not start NFC. Please try again.");
    }
    return await tagRead;
  } finally {
    clearTimeout(timer);
    if (!session.controller.signal.aborted) session.controller.abort(); // stop listening once we have a tag
    if (current === session) current = null;
  }
}

// Turn the tag's NDEF records into a dog tag ID (one text or URL record, like the phone app).
function tagIdFrom(records, trustedOrigins) {
  const values = (records || [])
    .filter((r) => r.recordType === "text" || r.recordType === "url")
    .map((r) => new TextDecoder(r.encoding || "utf-8").decode(r.data));
  if (values.length !== 1) throw new Error("Use a tag with one Good Friend Dog NDEF text or URL record.");
  const value = values[0].trim();
  // The sticker may hold this web app's own link: https://…/good-friend-dog/?tag=GFD-7A21
  try {
    const url = new URL(value);
    const tag = url.searchParams.get("tag");
    if (url.origin === window.location.origin && tag && /^GFD-[A-Z0-9]{4,32}$/.test(tag)) return tag;
  } catch (e) { /* not a link: plain text such as "GFD-7A21" */ }
  return parseTagRecord(value, trustedOrigins);
}
