// screens/TipsScreen.js — My Dog 提示:搜索框+专题芯片+小卡(来自“假”视频) 、
// 从搜索栏打开 My Dog { 查问} (用户键入的文本), 或没有参数。
//
// 看着(看)iOS2026年12月:灰色, 2026年12月: a灰色 iOS 搜索字段,一列主题胶囊,您可以滑过侧面
// (所选的一张是橙色的加白白文字)
// 并用切换盘打开和关闭(下划线=关闭,上划线=打开)。
//
// 你怎么到这里的:,你怎么到这儿来的?,你怎么到这儿来?,你怎么到 My Dog ,搜索栏(“Tips”)或每日提示卡
// (导航("Tips",{查询:), {查询: tip.title }),因此搜索框开始填满)。
// DATA:读取TIPS和 TIP_TOPICS 调自 data/explore.js (固定列表)在此屏幕外没有更改任何内容。!。
// 入门要点：
// - 任择路线参数: route.params 可能失踪了,所以在读之前先检查一下,我看看,我看看
// - 国家: `search` (文字在框中), `topic` (选用的芯片)和 `openId` (该卡被扩展)。
// - 两次过滤(主题,然后是单词)以构建显示的列表;绘制芯片和卡片的地图。
// - 电话: 选中的芯片对普通芯片, 打开的卡片对封闭的卡片, 空的留言对列表。
// - 水平滚动( 横向道具) 让芯片左转和右转, 而不是包装。
// - 压缩样式函数: 样式={({ 按下} } = >...} 给予按下显示的外观( 灰卡、 淡色芯片)。
// - 样式牌:看看底部。
import { useState } from "react"; // useState =屏幕的内存
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 构建构件
import { Ionicons } from "@expo/vector-icons"; // 图标集
import { theme, topSpace } from "../theme"; // 共享颜色和间距
import { TIPS, TIP_TOPICS } from "../data/explore"; // 提示和主题名称
import BackButton from "../components/BackButton"; // "‹ My Dog" 后链接
// Popin=牌牌相对显示,并有一个小的淡入(见 Motion.js)
import { PopIn } from "../components/Motion";
// 嗡嗡声=手机短短振动(网络上没有) 声= 手机上短振动(网络上没有)
import { buzz } from "../components/Haptics";

export default function TipsScreen({ route, navigation }) { // 可能随{ 查询} 移动的路径
  // 开始搜索的文本: 如果一个文本被通过, 则查询参数, 否则是空的。
  // 检查中 检查 `route.params &&` 屏幕打开时, 屏幕上没有参数, 首先避免崩溃。
  const start = route.params && route.params.query ? route.params.query : "";
  const [search, setSearch] = useState(start); // 搜索框中的文本
  const [topic, setTopic] = useState("All"); // 选择主题芯片 (开头“ 全部” )
  const [openId, setOpenId] = useState(0); // 打开的提示( 0 = 零)

  // 按主题过滤, 然后按输入的字( 标题、 文本和标记) 键入的字
  // 单词:将搜索分为单词,并短短两个字母或更少两个字母,如“a”、“to”等。
  const words = search.trim().toLowerCase().split(" ").filter((w) => w.length > 2);
  // 首先过滤器: 当选择“ 全部” 时, 保留每个提示, 否则只保留该主题。
  // 第二过滤器:如果在标题、正文或标记中出现任何搜索词(. some), 则保持提示。
  // 没有输入单词 - > 保留每个提示。
  const shown = TIPS.filter((t) => topic === "All" || t.topic === topic).filter((t) => {
    if (words.length === 0) return true; // 空搜索: 保持此提示
    const text = (t.title + " " + t.body + " " + t.tags).toLowerCase(); // 在一个小写字符串中所有提示字词
    return words.some((w) => text.includes(w)); // 如果里面至少有一个搜索字, 保留它
  });

  // 劳尤特,从上到下:,
  // 1. "< My Dog"后按钮和"狗提示"标题。
  // 2. 搜索框(在有文本时用x来清除)。
  // 3. 侧轮轮行(选定的是橙色)的芯片。,我覺得這是個小題。
  // 4. 提示卡(打开/关闭的塔)或“不给提示...”信息。
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        {/* goBack() 返回至 My Dog */}
        <BackButton label="My Dog" onPress={() => navigation.goBack()} />
        <Text style={styles.title}>Dog tips</Text>

        {/* iOS 字段: 灰填、放大镜、文本框、以及只有文本时的清除(x)按钮 */}
        <View style={styles.searchBox}>
          <Ionicons name="search" size={17} color={theme.muted} />
          <TextInput
            value={search} // 框中,框中显示以状态保存的文本
            onChangeText={setSearch} // 每个按键都会保存新文本
            placeholder="How to help a lost dog?"
            placeholderTextColor={theme.muted} // 灰色提示文字
            style={styles.searchInput}
            accessibilityLabel="Search dog tips"
          />
          {search !== "" ? ( // x 仅显示需要清除的文本
            <Pressable onPress={() => setSearch("")} onPressIn={() => buzz("light")} accessibilityLabel="Clear search" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })} hitSlop={8}>
              <Ionicons name="close-circle" size={17} color={theme.muted} />
            </Pressable>
          ) : null}
        </View>

        {/* 专题薯片 */}
        {/* 每个主题的胶囊在一行中可以滑过侧道( 同步滚动视图)。
            选中的一款( Topic = = t) 填充该应用程序的橙色色, 并有白文本 ;
            其他人是 iOS 灰色, 黑色文字。 showsHorizontalScrollIndicator隐藏滚动条。 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips} style={styles.chipScroll}>
          {TIP_TOPICS.map((t) => ( // 每个专题名称一个芯片
            <Pressable
              key={t} // 独有的密钥: 专题名称
              onPress={() => setTopic(t)} // 选择此主题
              onPressIn={() => buzz("select")} // 手指一碰手指,就微小振动
              accessibilityLabel={"Show " + t + " tips"} // e.g健康提示 健康提示
              style={({ pressed }) => [styles.chip, topic === t ? styles.chipOn : styles.chipOff, { opacity: pressed ? 0.6 : 1 }]} // 如果选中, 则按下时淡色橙色
            >
              <Text style={topic === t ? styles.chipTextOn : styles.chipText}>{t}</Text>
            </Pressable>
          ))}
        </ScrollView>

        {/* 找不到任何 - > 帮助信息;否则每提示一张 */}
        {shown.length === 0 ? ( // 无匹配提示
          <Text style={styles.empty}>No tip for "{search}". Try "walk", "vet" or "lost".</Text>
        ) : (
          shown.map((tip, i) => { // 每小费一张卡; i = 它的位置 (0, 1, 2..)
            // 这是开张牌吗???
            const open = openId === tip.id;
            // 偷用一张开张的卡片,就关闭了它(他用它来标记), 玉米, 玉米,openId 向后 -0; 敲敲一个闭着的打开它
            // 并关闭任何其他的,因为只有一个ID被记起
            // 仅打开时显示上箭头。 牌在手指上时会变亮灰色( )iOS).
            return ( // 此提示的卡片盘
              <PopIn key={tip.id} delay={i * 50}>
                <Pressable
                  onPress={() => setOpenId(open ? 0 : tip.id)} // 打开,关闭此卡片
                  onPressIn={() => buzz("light")} // 触碰时光光振动
                  accessibilityLabel={tip.title} // 大声读取脚尖标题
                  style={({ pressed }) => [styles.tip, pressed ? styles.tipPressed : null]} // 按下灰色时按下
                >
                  <View style={styles.tipTop}>
                    <Text style={styles.topic}>{tip.topic.toUpperCase()}</Text>
                    <Ionicons name={open ? "chevron-up" : "chevron-down"} size={17} color={theme.chevron} />
                  </View>
                  <Text style={styles.tipTitle}>{tip.title}</Text>
                  {open ? <Text style={styles.tipBody}>{tip.body}</Text> : null}
                </Pressable>
              </PopIn>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

// 性爱。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(54), gap: 12, paddingBottom: 30 },
  // 大标题: 34 粗体,左对齐()iOS)
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  // iOS 搜索字段:灰色填充 ()theme.fill角半径10,36点高,没有边界,我说
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    height: 36,
    borderRadius: 10,
    paddingHorizontal: 8,
    backgroundColor: theme.fill,
  },
  // outlineStyle 隐藏网络焦点环的“无” ; 高度36 填满灰色字段。
  searchInput: { flex: 1, fontSize: 17, color: theme.text, height: 36, outlineStyle: "none" },
  // 芯片的侧侧行。负差使行滑到屏幕边缘;
  // 地盘把第一个芯片重新放回标题,我猜是的,我猜是的,我猜是
  chipScroll: { marginHorizontal: -theme.space },
  chips: { flexDirection: "row", gap: 8, paddingHorizontal: theme.space },
  // 圆圆端(999号卫星)32点高
  chip: { borderRadius: 999, paddingHorizontal: 14, height: 32, justifyContent: "center" },
  chipOn: { backgroundColor: theme.tint }, // 选择的:填充应用程序的橙色色
  chipOff: { backgroundColor: theme.fill }, // 未选中 : iOS 灰色灰色
  chipText: { fontSize: 15, fontWeight: "500", color: theme.text },
  chipTextOn: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
  empty: { color: theme.muted, fontSize: 15, textAlign: "center", marginTop: 20 },
  // 提示卡: 白色四舍五入组( 弧线 12), 无阴影。 tipTop 左转左转右转左转右转左转左转右转右转右转左转右转右转
  tip: {
    backgroundColor: theme.card,
    borderRadius: theme.radius,
    padding: 16,
    gap: 6,
  },
  // 按下时, 灰色 牌转转 ()iOS 列表突出显示)
  tipPressed: { backgroundColor: "#E5E5EA" },
  tipTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  // 专题词:小橙类首都(应用软件的音色)
  topic: { fontSize: 12, fontWeight: "600", color: theme.tint, letterSpacing: 0.5 },
  tipTitle: { fontSize: 17, fontWeight: "600", color: theme.text },
  tipBody: { fontSize: 15, lineHeight: 21, color: "#3C3C43" },
});
