// screens/LostScreen.js — My Dog ,丢失模式(黑色屏幕)
//
// 狗的"我的狗不见了"页面: 闪闪失的LOST徽章,狗用照片
// 红色雷达脉冲 最后一次看到它的地方 被警告的那个人 最新的陌生人点击和按钮 红色雷达脉冲 红色雷达脉冲
// 你怎么来的:,你怎么样???,你怎么样?,你怎么样? My Dog 正常 / 丢失到"Lost"。 这标志着狗丢失了 和呼叫
// navigation.navigate将屏幕按在 My Dog 堆叠。
// 读到活跃狗, 玉米 tag.lostTaps (火警轻触) 还有那条狗的朋友(),你这狗myFriends)来自虚拟狗牌
// 更改:, 改, 改, 改, 改 改 改 :, 改 改。 改 someoneTapsLostTag(演示按钮)和;和;和;和;和;和;和;和; markFound(圆形按钮)
// 入门要点：
// - 州+州+ useEffect狗牌的现场复制件,所以一个新的陌生人的点击立即出现。
// - 地图+加入:将朋友名单变成一行名。
// - 泰拉里:当没有人去挖掘的时候,请显示" -""。
// - 导航: goBack(至) My Dog,导航(“实况映射”) 查看地图。
// - 风格牌: 黑屏,有红口音, 黑屏,
//
// iOS STYLE (Dec 2026, 团队请求) : 这个屏幕看起来像 iOS 暗模式:纯黑页, 黑白模式: 纯黑页面, 黑模式: 纯黑页面
// 黑色黑灰色 (# 1C1C1E), 以半径 12 和 发线分隔符 (# 38383A) 的 黑灰色 (# 1C1C1E
// 灰色 (# 8E8E93) 次要文字和 LOST 口音的暗色模式红#FF453A。
import { useEffect, useState } from "react"; // 反应钩:状态和运行时效果
import { Image, ScrollView, StyleSheet, Text, View } from "react-native"; // 构建构件
// 线性Gradient = 红色在照片底部(照片的一部分)上方淡化。
import { LinearGradient } from "expo-linear-gradient";
// 闪光灯 = 闪光灯; PopIn = 弹出;脉冲光灯 = 雷达环。
import { BlinkLed, PopIn, PulseRings } from "../components/Motion";
import { theme, topSpace } from "../theme"; // 共享颜色和间距
import { getTag, onTagChange, someoneTapsLostTag, markFound, activeDog, myFriends } from "../data/tagSimulator"; // 虚拟狗牌工具NameName
import InfoRow from "../components/InfoRow"; // 1个标签+值行
import PillButton from "../components/PillButton"; // 大圆四重键
import BackButton from "../components/BackButton"; // "‹ My Dog" 后链接

// 缩 iOS 红色的暗色(比红的光色亮一点,所以黑色上读得很清楚)。
const DARK_RED = "#FF453A";

export default function LostScreen({ navigation }) { // 屏幕; 屏幕之间的导航移动
  // 虚拟狗牌副本:陌生人的窃听器到达这里 (W5S1, W5S2)
  const [tag, setTag] = useState(getTag()); // 以标记开始,现在它就是
  useEffect(() => { // 第一次绘图后运行一次
    onTagChange(setTag); // 狗牌更改时重新拖曳( )e.g新的陌生人掌声),我...,我...,我...,我...
  }, []); // [ ]=仅一次

  // 收到警告的朋友:这只狗的朋友(每只狗都有自己的)、地图+加入 (W3S2)
  // 地图将每个朋友对象变为其名字; 并加粘胶到“ Bella, Rex, Milo”。 还没有朋友 ` -'。
  const alerted = myFriends(tag).map((f) => f.name).join(", ") || "—";
  // 陌生人自控清单;最新的清单为第一(图表[0])。
  const taps = tag.lostTaps;

  // 劳尤特,从上到下:,
  // 1. 上排: " < My Dog"后按钮,空隙,闪亮红灯 + "LOST"。
  // 2. 标题大标题为 " Find < dog name > "。
  // 3. 狗的照片上印着红环,在后面推动,底部有红色色色。
  // 4. 黑组卡:最后一次看到/警告/挂盘。
  // 5. 按钮:地图, 发现, 模版陌生人的敲击。
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen}>
      <View style={styles.content}>
        {/* 返回到 My Dog狗狗一直失落(开关是这么说的)直到找到 */}
        <View style={styles.badgeRow}>
          <BackButton label="My Dog" onPress={() => navigation.goBack()} dark />
          {/* 具有弹性的空盒子: 1 =将 LOST 徽章推向右边缘的弹簧 */}
          <View style={styles.flex} />
          <BlinkLed color={DARK_RED} speed={500} size={10} />
          <Text style={styles.badge}>LOST</Text>
        </View>
        <PopIn>
          <Text style={styles.title}>Find {activeDog(tag).name}</Text>
        </PopIn>

        {/* 后面那张红色雷达脉冲的照片 */}
        {/* activeDog(gag) = 目前所选的狗; photoRunning 是它运行中的照片 */}
        <View style={styles.photoArea}>
          <View style={styles.ringsLayer}>
            <PulseRings color={DARK_RED} size={300} fast />
          </View>
          <Image source={activeDog(tag).photoRunning} style={styles.photo} />
          <LinearGradient colors={["rgba(0,0,0,0)", "rgba(120,0,10,0.55)"]} style={styles.photoFade} />
        </View>

        {/* 黑卡,录音带:" -"如果还没有人被窃听, 新的窃听器的位置和时间。,  */}
        <View style={styles.listCard}>
          <InfoRow label="Last seen" value={activeDog(tag).lastSeen} dark />
          <InfoRow label="Alerted" value={alerted} dark />
          <InfoRow label="Taps" value={taps.length === 0 ? "—" : taps[0].place + ", " + taps[0].time} dark last />
        </View>

        {/* 现场地图显示最后的位置和水龙头 */}
        <PillButton title="Map" kind="outlineDark" onPress={() => navigation.navigate("LiveMap")} />

        {/* 不带硬件的演示:假装陌生人敲狗牌 */}
        {/* 按钮文字还显示到目前为止有多少个点击 */}
        <PillButton title={"Demo: stranger tap (" + taps.length + ")"} kind="outlineDark" onPress={someoneTapsLostTag} />

        {/* 找到: 狗牌返回正常状态, 返回 My Dog */}
        {/* 在一个按键中两步: 告诉狗牌找到狗, 然后关闭此屏幕 */}
        <PillButton
          title="Found"
          kind="light"
          onPress={() => { // 找到按钮被窃听
            markFound(); // 狗安全了 狗牌留下 迷路模式
            navigation.goBack(); // 关闭此屏幕并返回到 My Dog
          }}
        />
      </View>
    </ScrollView>
  );
}

// 黑屏幕、红口音、 黑屏幕,红口音, 黑屏幕, 红口音, iOS 深色色)。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.black },
  // paddingTop 50=与其他屏幕相同的顶部空间。
  content: { padding: theme.space, paddingTop: topSpace(50), paddingBottom: 30, gap: 14 },
  // 后面的按钮和LOST徽章的首列,我...,我...,我...,
  badgeRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  flex: { flex: 1 },
  badge: { fontSize: 13, fontWeight: "600", color: DARK_RED, letterSpacing: 0.5 },
  // iOS 大标题: 34 粗、 黑白。
  title: { fontSize: 34, fontWeight: "bold", color: "#FFFFFF" },
  // 照片区域:环层是“绝对的”,所以它坐在照片后面,以中位。
  // rgba(...) 颜色有第4位数 = 直观数量 (0 = 隐形, 1 = 固体)。
  photoArea: { height: 190, justifyContent: "center", alignItems: "center" },
  ringsLayer: { position: "absolute" },
  // 照片:四舍五入 iOS 身份证(第12号线),无边界。
  photo: { width: "100%", height: 190, borderRadius: theme.radius },
  photoFade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 90, borderBottomLeftRadius: theme.radius, borderBottomRightRadius: theme.radius },
  // 黑卡: 豆豆 豆腐 iOS 黑色- 模式群群的颜色 # 1C1C1E ()theme.darkCard),半径12。
  // Infow 信息记录( 与 `dark`绘制白标签、灰色值和“3638383A”线条。
  listCard: { backgroundColor: theme.darkCard, borderRadius: theme.radius, overflow: "hidden" },
});
