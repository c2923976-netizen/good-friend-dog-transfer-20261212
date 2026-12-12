// components/RealTagStatus.js — what the REAL tag (ESP32 board) shows right now (Dec 2026)
//
// The board reports its mode. Show the matching OLED message.
// This small row shows it under the tag card on My Dog, so you can see the hardware follow the app.
//
// Props: tag = the app's tag state (we read tag.server.status and tag.hardware).

import { TAG_MODES } from "../data/mock";
import { StyleSheet, Text, View } from "react-native";
import { TAG_COLOURS } from "./TagScreen"; // the 4 tag colours (same as the LED)

// Words for each mode (the board sends the mode id, e.g. "checkin")
const NAMES = { friend: "Friend", identity: "Identity", lost: "Lost", checkin: "Check-in" };

export default function RealTagStatus({ tag }) {
  const hw = tag.hardware;
  // Server not connected: the app cannot reach the board at all
  if (tag.server.status === "off") {
    return <Text style={styles.hint}>Real tag: connect the server in Settings</Text>;
  }
  // Server on, but the board has not reported in the last 6 s (no Wi-Fi, unplugged...)
  if (!hw.online) {
    return (
      <View style={styles.row}>
        <View style={[styles.dot, { backgroundColor: "#C7C7CC" }]} />
        <Text style={[styles.text, { flexShrink: 1 }]}>Real tag not connected</Text>
      </View>
    );
  }
  // Board online: its LED colour + what its screen shows
  return (
    <View style={styles.row}>
      <View style={[styles.dot, { backgroundColor: TAG_COLOURS[hw.mode] || "#C7C7CC" }]} />
      <Text style={[styles.text, { flexShrink: 1 }]}>
        Real tag: {NAMES[hw.mode] || hw.mode} light · screen {hw.mode === "lost" ? "I AM LOST" : TAG_MODES.find(m => m.id === hw.mode)?.screen}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // dot + text in one centred line
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  // a small round "LED" in the tag colour
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { fontSize: 13, color: "#3C3C43" },
  hint: { fontSize: 12, color: "#8E8E93", textAlign: "center" },
});
