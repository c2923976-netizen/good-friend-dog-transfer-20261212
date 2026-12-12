import { Linking, Platform } from "react-native";

// The sticker holds an HTTP URL. The Node-RED page opens this app URL after a tap.
export function parseMeetingLink(link) {
  const match = /^cn\.edu\.xjtu\.cpd\.goodfrienddog:\/\/meeting\?tag=(GFD-[A-Z0-9]{4,32})&request=([A-Za-z0-9-]{8,100})$/.exec(link || "");
  return match ? { tagId: match[1], requestId: match[2] } : null;
}

export function readNfcTag() {
  if (Platform.OS !== "web" || typeof window === "undefined") return null;
  const tagId = new URLSearchParams(window.location.search).get("tag");
  return /^GFD-[A-Z0-9]{4,32}$/.test(tagId || "") ? tagId : null;
}

export function listenForNfcTags(onTag) {
  if (Platform.OS === "web") {
    const tagId = readNfcTag();
    if (tagId) {
      const url = new URL(window.location.href);
      url.searchParams.delete("tag");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
      onTag({ tagId });
    }
    return () => {};
  }
  let active = true;
  const handle = (link) => {
    const meeting = parseMeetingLink(link);
    if (active && meeting) onTag(meeting);
  };
  const subscription = Linking.addEventListener("url", ({ url }) => handle(url));
  Linking.getInitialURL().then(handle).catch(() => {});
  return () => {
    active = false;
    subscription.remove();
  };
}
