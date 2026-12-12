// screens/TapScreen.js - 狗牌“塔普”:扫描(或模拟扫描)狗狗牌(流程图,塔布2)
// 虚拟狗牌答案, 如服务器在 W7: { id 中将会回答 : { id : : : @ info: status interactionId } (data/tagSimulator.js).
//
// 如何到达这里:底边栏中的“塔普”标签(第一个屏幕,“塔普家”)。
// 数据:电话 scanNearbyTag(在虚拟狗牌上,在附近挑选一只狗,记录会议
// 返回 {id,} 并返回 {id, {(punzzle piece, chat note, notice, notice) 和 {id,} 和 返回 { interactionId 阅读《联合国协会之友》
// 狗的名字和照片。
// 入门要点：
// - 状态: `scan` 记住上次扫描结果(或无效=尚未找到)。
//   整个屏幕开关在“准备”和“运行”之间,取决于它。
// - 两种情况中的颜色、文字和按钮由(a 或 b 或 c) 选择。
// - 使用参数导航: 点击结果打开 DogResult 仅使用代号。
// - 样式示示:黑屏幕 iOS 黑色模式风格, 平面橙色圆形" orb"。
//
// iOS STYLE (Dec 2026, 团队请求) : 此屏幕保持黑色( 黑色) 如 iOS 暗模式:纯黑页, 黑白模式: 纯黑页, 黑白模式: 纯黑页, 黑 模式: 纯黑 黑 模式:
// 结果是的暗灰色 (# 1C1C1E) 组列, 白色文本, 灰色 (# 8E8E93) 次要文本。
// 圆形圆形为平坦的橙色圆形(无梯度,无发光)。
import { useEffect, useRef, useState } from "react"; // useState =屏幕的内存; useEffect/useRef for the NFC scan
import { Alert, AppState, Image, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"; // 构建构件
import { theme, topSpace } from "../theme"; // 共享颜色和间距
import { FRIENDS } from "../data/mock"; // 朋友狗(寻找扫描狗的名字和照片)
import { getTag, activeDog, applyNfcMeeting, applyNfcLost } from "../data/tagSimulator"; // 假装读取附近狗牌 + REAL NFC helpers
// REAL NFC (team NFC handoff, Dec 2026): read the dog tag's NFC sticker, then save the meeting on Node-RED.
import { readDogTag, cancelNfcScan } from "../services/nfcService";
import { parseTagRecord } from "../services/nfcRecord";
import { postNfcScan } from "../services/server";
const MANUAL_TAG_ENTRY = Platform.OS === "ios" && process.env.EXPO_PUBLIC_GFD_IOS_MANUAL_TAG === "1";
import PillButton from "../components/PillButton"; // 大圆四重键
import { PuzzleDogs } from "../components/Brand"; // 两只狗一起点击两只狗两只狗一起点击两
// 脉冲 = 长长和长长和长发的雷达状环, 一遍又一遍。
import { PulseRings } from "../components/Motion";
// 嗡嗡=使电话振动(在网上什么也不做)。
import { buzz } from "../components/Haptics";

export default function TapScreen({ navigation }) { // 屏幕; 导航打开其他屏幕
  // 空: 准备扫描; 对象 {id, { interactionId }}: 找到了狗牌
  const [scan, setScan] = useState(null);
  // REAL NFC: phase = "ready" | "scanning" (waiting for a tag) | "loading" (saving on the server) | "found" | "error"
  const [phase, setPhase] = useState("ready");
  const [error, setError] = useState(""); // the message shown when a scan fails
  const operation = useRef(0); // bumps on every new scan / cancel, so an old scan can't change the screen
  const busy = useRef(false); // true while a scan is running (ignore double taps)
  // Stop a running scan (Cancel button, leaving the tab, or the app going to the background).
  const stop = () => {
    operation.current += 1;
    cancelNfcScan();
    setPhase("ready");
  };
  useEffect(() => {
    const blur = navigation.addListener("blur", stop); // left the Tap tab
    const state = AppState.addEventListener("change", (value) => { if (value === "background") stop(); }); // app hidden
    return () => { blur(); state.remove(); operation.current += 1; cancelNfcScan(); };
  }, [navigation]);

  // Tap › Scan on the phone app (W7: loading / error / data): read one NFC tag, then POST it to Node-RED,
  // which finds the dog and records the meeting. Only a meeting the server confirmed is shown.
  async function startScan(enteredTag) {
    if (busy.current) return;
    busy.current = true;
    const token = ++operation.current;
    setError(""); setScan(null);
    try {
      const state = getTag();
      if (state.server.status !== "online") throw new Error("Connect the server in Settings first.");
      const dogId = activeDog(state).id;
      const origins = [new URL(state.server.url).origin]; // a URL tag is only trusted on our own server
      const publicOrigin = process.env.EXPO_PUBLIC_NFC_ORIGIN;
      if (publicOrigin) origins.push(new URL(publicOrigin).origin);
      let scannedTagId;
      if (enteredTag === undefined) {
        setPhase("scanning");
        scannedTagId = await readDogTag(origins);
      } else {
        scannedTagId = parseTagRecord(enteredTag, origins);
      }
      if (token !== operation.current) return; // cancelled meanwhile
      const currentState = getTag();
      if (activeDog(currentState).id !== dogId || currentState.server.me !== state.server.me || currentState.server.url !== state.server.url) {
        throw new Error("Your dog or server changed. Please scan again.");
      }
      setPhase("loading");
      const result = await postNfcScan(state.server.url, {
        myDogId: dogId, me: state.server.me, scannedTagId,
        requestId: "scan-" + Date.now() + "-" + Math.random().toString(36).slice(2),
      });
      if (token !== operation.current) return;
      if (result.lost) {
        const lostDog = applyNfcLost(result);
        setScan({ id: lostDog.id, lost: true });
        setPhase("found");
        navigation.navigate("DogResult", {id: lostDog.id});
        return;
      }
      const confirmedDog = applyNfcMeeting(result, dogId); // puzzle piece, chat note, banner (+ "meet" vibration)
      setScan({ id: confirmedDog.id, interactionId: result.interactionId });
      setPhase("found");
    } catch (e) {
      if (token === operation.current) { setError(e.message || "Could not scan this tag. Please try again."); setPhase("error"); buzz("failed"); }
    } finally { busy.current = false; }
  }

  function promptForTag() {
    Alert.prompt(
      "Enter dog tag code",
      "Use the code on the tag, for example GFD-7A21.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Find dog", onPress: (code) => startScan((code || "").trim().toUpperCase()) },
      ],
      "plain-text",
    );
  }

  // 一旦找到狗牌, 就会是真实的。
  const found = scan !== null;
  // 找到的狗,在扫描之前,我们还需要一个狗物件,我们用第一朋友,我们用一个狗物件
  // 是一个无害占位符( 找不到任何占位符, 则不显示)。
  const dog = found ? FRIENDS.find((f) => f.id === scan.id) : FRIENDS[0];

  // 劳尤特,从上到下:,
  // 1. 标题大标题“标记狗牌”(左对齐,例如 iOS).
  // 2. 圆形:用两只拼图狗在平橙圆后面的脉冲环。
  // 3. 状况案文: "准备"或"狗名"。
  // 4. 发现时:黑组列,上面有狗的照片和名字(图解打开结果)。
  // 5. 一个按钮: "扫描 " (准备就绪)或 " 再次扫描 " (发现时)。
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen}>
      <View style={styles.content}>
        <Text style={styles.title}>Tap a tag</Text>

        {/* 圆形:雷达环+两个谜狗,分开扫描,在发现时单击一起单击 */}
        {/* 每 `found ? A : B` 下方“ 发现” 外观之间的开关( 绿环、 加入的狗) Name Name Name Name
            和"准备"的外观( 脉冲环, 脉冲快速, 狗分开。 环层是
            位于“绝对”位置(见 ringsLayer in the styles). */}
        <View style={styles.circleArea}>
          <View style={styles.ringsLayer}>
            {/* #30D158 = iOS 绿色深色;绿色;绿色;绿色;绿色; 绿色; 绿色; 绿色; 绿色; 绿色; theme.tint 品牌橙色 */}
            <PulseRings color={found ? (scan.lost ? "#FF3B30" : "#30D158") : theme.tint} size={250} fast={!found} />
          </View>
          <View style={styles.orb}>
            {/* 输入={found}:只发现狗牌后狗才会一起点击 */}
            <PuzzleDogs size={96} joined={found && !scan.lost} />
          </View>
        </View>

        {/* 状态线条: 找到绿狗名时, 灰色“ 准备”, 否则 */}
        <Text style={found ? [styles.statusFound, scan.lost && {color:"#C52B26"}] : styles.statusReady}>
          {found ? (scan.lost ? dog.name + " is lost" : "✓ " + dog.name) : phase === "scanning" ? "Hold your phone near the NFC tag" : phase === "loading" ? "Loading dog profile…" : MANUAL_TAG_ENTRY ? "Touch your iPhone to the dog’s NFC tag" : "Ready"}
        </Text>

        {/* 结果行, 仅当找到时 (“: null” = 表示没有其它的绘制 )。
            像个 iOS 列表行:当手指在它上时,背景会转轻灰色。 */}
        {found ? ( // 只有在扫描成功后
          <Pressable
            style={({ pressed }) => [styles.resultCard, pressed ? styles.resultPressed : null]} // 按下时的灰色, 淡灰色
            // 只通过 ID; 交互 ID 随之而来(流程图: {} { { { { {} {} dogId, interactionId })
            onPress={() => { // 所调取的输出行
              buzz("light"); // 电话上的小窃听器, 和应用程序中的其他行一样
              navigation.navigate("DogResult", { // 使用这些参数的打开结果屏幕 :
                id: dog.id, // 哪个狗狗哪条狗
                interactionId: scan.interactionId, // 某会( W7 中的服务器)
              });
            }}
            accessibilityLabel={"Open " + dog.name} // e.g"打开贝拉"
          >
            <Image source={dog.photo} style={styles.resultPhoto} />
            <View style={styles.resultInfo}>
              <Text style={styles.resultName}>{dog.name}</Text>
              <Text style={styles.resultSub}>{dog.breed}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </Pressable>
        ) : null}

        {/* 按钮。
            "Scan"问了附近狗的虚拟狗牌 并储存了答案在州,
            重新画出屏幕的“发现”外观,我看,我看 */}
        {/* REAL NFC: the error text (own tag, unknown tag, NFC off, server offline…) — tap Scan to try again */}
        {error ? <Text accessibilityRole="alert" style={styles.statusReady}>{error}</Text> : null}
        {phase === "scanning" ? ( // waiting for a tag: Cancel stops the NFC reader
          <PillButton title="Cancel" kind="outlineDark" onPress={stop} />
        ) : phase === "loading" ? ( // the server is saving the meeting
          <Text style={styles.statusReady}>Saving the meeting…</Text>
        ) : found ? ( // 找到 %“ 再次扫描” ; 尚未找到 %“ 扫描”
          <PillButton title={MANUAL_TAG_ENTRY ? "Enter another code" : "Scan again"} kind="outlineDark" onPress={() => { setScan(null); setPhase("ready"); setError(""); }} />
        ) : MANUAL_TAG_ENTRY ? (
          <>
            <Text style={styles.statusReady}>If an NFC notification appears, tap it to open the dog’s profile.</Text>
            <PillButton title="Enter tag code" kind="outlineDark" onPress={promptForTag} />
          </>
        ) : (
          <PillButton title="Scan" onPress={() => startScan()} />
        )}
      </View>
    </ScrollView>
  );
}

// STYLES( 雷达屏幕, 屏幕) iOS 色色)。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.black },
  // paddingTop 50 = 与其他屏幕的大标题相同的顶部空间。
  content: { padding: theme.space, paddingTop: topSpace(50), gap: 14 },
  // iOS 大标题: 34 个粗体, 左对齐, 黑白。
  title: { fontSize: 34, fontWeight: "bold", color: "#FFFFFF" },
  // 以圆形球为中心的一个300高区域。 ringsLayer 绝对是"绝对" 所以戒指就坐着
  // 而不是放在圆形体的上下。
  circleArea: { height: 300, justifyContent: "center", alignItems: "center" },
  ringsLayer: { position: "absolute" },
  // 圆形:平平橙圆() 花 花生酱borderRadius 150人的一半,没有影子。
  orb: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: theme.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  // 状态文字 : iOS 准备时暗灰色 iOS 发现时暗色绿色色色
  statusReady: { textAlign: "center", fontSize: 15, color: "#8E8E93" },
  statusFound: { textAlign: "center", fontSize: 15, fontWeight: "600", color: "#30D158" },
  // 结果一行:照片、姓名/印记(缩写:1取中间间距)和一行“,”切换。
  // #1C1C1E = the iOS 黑色- 模式对卡卡的组式色; 半径 12 和 12 一样 iOS 组。
  resultCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: theme.darkCard,
    borderRadius: theme.radius,
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  // 突出显示时按下()iOS ) 暗色模式行亮点) : : : : : :
  resultPressed: { backgroundColor: "#3A3A3C" },
  resultPhoto: { width: 52, height: 52, borderRadius: 10 },
  resultInfo: { flex: 1 },
  resultName: { fontSize: 17, fontWeight: "600", color: "#FFFFFF" },
  resultSub: { fontSize: 15, color: "#8E8E93", marginTop: 2 },
  // 缩 iOS 切换行( dark-mode 灰色) 的末尾的切换行。
  arrow: { fontSize: 26, color: "#5A5A5E" },
});
