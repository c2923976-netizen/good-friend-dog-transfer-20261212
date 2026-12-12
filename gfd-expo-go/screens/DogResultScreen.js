// screens/DogResultScreen.js - 踢踏、狗结果:另一只狗和互动
// 帕拉姆:id(狗)和 interactionId (流程图: 以 { 导航 { 运行 ) dogId, interactionId }).
//
// 连接卡 扫描 窃听结果卡 录音卡 电话
// navigation.navigate("狗",{id,]{id,] ("狗"),我...,我...,我...,我...,我.........,我 interactionId ),它推这个屏幕 在塔普堆。
// DATA:读取狗 从FRIENDS(模拟数据) 使用该id, tag.meets (每
// ) 友人)。 它不会改变任何事物; 扫描已经记录了会议。
// (interactionId 被通过但尚未显示; W7 中,它会识别服务器上的会议
// 入门要点：
// - 路路参数:只有ID在屏幕之间行走;我们用狗的狗狗狗 FRIENDS.find.
// - 州+ useEffect:保留一个虚拟狗牌的实时副本(此应用程序的标准模式)。
// - 小型可重复使用部件( 背盘按钮、 信息记录、 皮尔按钮... ) 保持文件简短。
// - 样式示示:用来自的颜色 theme.js.
//
// iOS STYLE (Dec 2026, 团队请求): 灰色分组页 ()theme.background))))),白组
// 12 半径无阴影, 小型灰 UPPERCASASE 标签, 如 iPhone 设置信头, 木头
// 和橙色的品牌() 和 橙theme.tint仅作为口音。
import { useEffect, useState } from "react"; // 反应钩:状态和运行时效果
import { Image, ScrollView, StyleSheet, Text, View } from "react-native"; // 构建构件
// 主题 = 应用程序共享颜色和间距(一个可以改变整个外观的地方)。
import { theme } from "../theme";
import { FRIENDS } from "../data/mock"; // 朋友狗(我们唯一的数据源)
// TagScreen 绘制物理狗牌显示的颜色( 每个模式闪烁的颜色)。
import LostHelp from "../components/LostHelp";
import TagScreen from "../components/TagScreen";
import { getTag, onTagChange } from "../data/tagSimulator"; // 读取虚拟狗牌并跟随其更改
// 谜语Board = 友谊谜:朋友的照片四张,每次会议一张。
import PuzzleBoard from "../components/PuzzleBoard";
import BackButton from "../components/BackButton"; // ",踢踏"后链接
// InfoRow = 白卡内的一个“ 标签.. ” 值行。
import InfoRow from "../components/InfoRow";
import PillButton from "../components/PillButton"; // 大圆四重键
// 线性Gradicent 仅用于照片软底部淡化( 照片的一部分, 而不是装饰)。
import { LinearGradient } from "expo-linear-gradient";
import { PuzzleDogs } from "../components/Brand"; // two dog halves (our logo art)
// BlinkLed = 闪烁的小型光; PopIn = 短暂延迟后打开的显示内容。
import { BlinkLed, PopIn } from "../components/Motion";
// NFC sticker feature (Dec 2026): save the other owner to the phone's Contacts (.web.js on the web)
import { saveContact } from "../components/saveContact";

export default function DogResultScreen({ route, navigation }) { // 持有 TapScreen 发送的参数
  // 找到在路线参数上 我们收到的身份识别器的扫描犬 找到扫描犬
  const dog = FRIENDS.find((f) => f.id === route.params.id);
  // 当这只狗被报告丢失时, 真实的( 然后显示红色的“ Lost” 徽章)。
  const lost = dog.status === "lost";
  const [report,setReport] = useState(null);
  const found = report?.dog === dog ? report.request : null;
  // "Add to Contacts" button: becomes "Contact card opened ✓" after a tap
  const [contactSaved, setContactSaved] = useState(false);

  // 虚拟狗牌中的拼图拼图(本次会议已添加了一个) 、
  // 标准模式: 以当前标记开始, 每当标记更改时重新绘制。
  const [tag, setTag] = useState(getTag()); // 本地保存的狗牌状态
  useEffect(() => { // 第一次绘图后运行一次
    onTagChange(setTag); // 狗牌电话 setTag 屏幕重新草图
  }, []); // [ ]=仅一次

  // 劳尤特,从上到下:,
  // 1. 狗的大照片,该照片将淡入灰色页。
  // 2. 后键(“塔普”)和(如果丢失)红色“丢失”徽章。
  // 3. 狗名(大标题)和繁殖。
  // 4. “MET”组:拼图狗+闪绿灯+显示朋友(绿色)的狗牌。
  // 5. 谜组:橙色 " +1 " 拼图和友谊谜题板。,我
  // 6. 白组:所有人姓名和疫苗日期。
  // 7. 橙色按钮给所有人发短信。
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen}>
      {/* 热血的光照逐渐淡入页面 */}
      {/* 梯度从直观到页面颜色, 并坐在照片底边缘的顶端绿色 */}
      <View>
        <Image source={dog.photo} style={styles.hero} />
        <LinearGradient colors={["rgba(242,242,247,0)", theme.background]} style={styles.heroFade} />
      </View>
      <View style={styles.content}>
        <View style={styles.topRow}>
          {/* goBack() 返回到磁屏 */}
          <BackButton label="Tap" onPress={() => navigation.goBack()} />
          {/* 食堂:只当狗失落时显示红色警徽,否则就什么都不(null) */}
          {lost && !found ? <Text style={styles.badgeLost}>● Lost</Text> : null}
        </View>

        <View>
          <Text style={styles.title}>{dog.name}</Text>
          <Text style={styles.sub}>{dog.breed} · {dog.age} years</Text>
        </View>

        {/* “ MET” 组; 屏幕打开后80米内弹出 */}
        {lost ? <LostHelp key={dog.tagId + "-" + dog.lostSince} dog={dog} navigation={navigation} found={found} onFound={request => setReport({dog,request})} /> : <>
        <PopIn delay={80} style={styles.groupCard}>
          <View style={styles.darkTop}>
            <View style={styles.ledRow}>
              {/* 这两只拼图狗, 一起点击 */}
              <PuzzleDogs size={34} joined />
              <Text style={styles.groupLabel}>MET</Text>
            </View>
            <BlinkLed color="#3E7032" speed={900} size={10} />
          </View>
          {/* 两个狗牌都点亮绿色:朋友 */}
          <TagScreen mode="friend" />
        </PopIn>

        {/* 新建拼图拼图 */}
        {/* tag.meets[dog.id=幸运碰到这只狗多少次 = 显示多少块 = = = = = 幸运遇到了这只狗 = 显示多少块块 = */}
        <PopIn delay={160} style={styles.groupCard}>
          <Text style={styles.newPiece}>🧩 +1</Text>
          <PuzzleBoard photo={dog.photo} name={dog.name} pieces={tag.meets[dog.id] || 0} size={44} />
        </PopIn>

        {/* 白种人组。 `last` 最后一行中指“在“单线”下没有“单线”“单线”“单线”“ */}
        {/* OWNER group: who to contact (name, phone, email) */}
        </>}
        <Text style={styles.sectionLabel}>OWNER</Text>
        <View style={styles.card}>
          <InfoRow label="Name" value={dog.ownerName} />
          <InfoRow label="Phone" value={dog.ownerPhone} />
          <InfoRow label="Email" value={dog.ownerEmail} last />
        </View>

        {/* DOG group: tag ID and vaccine */}
        <Text style={styles.sectionLabel}>DOG</Text>
        <View style={styles.card}>
          <InfoRow label="Tag" value={dog.tagId} />
          <InfoRow label="Vaccine" value={dog.vaccineValidUntil} valueColor={theme.success} last />
        </View>

        {/* Add the owner to the phone's Contacts (a contact card on the web, the Share sheet in the app) */}
        <PillButton
          title={contactSaved ? "Contact card opened ✓" : "Add " + dog.ownerName.split(" ")[0] + " to Contacts"}
          kind="light"
          onPress={() => { saveContact(dog); setContactSaved(true); }}
        />

        {/* 见面后,两位老板可以聊天:在“消息”标签中打开这只狗的聊天 */}
        {/* ("")[0] 采用业主的名 ("Marco Rossi" - > "Marco")。
            导航( “ 消息” ) { 屏幕 : “ 电子 ”,...} 开关标签并打开内部聊天; / 屏幕 :
            首字母缩写: 假将聊天列表保留在下面, 所以返回返回到它。 */}
        <PillButton title={"Message " + dog.ownerName.split(" ")[0]} onPress={() => navigation.navigate("Messages", { screen: "Chat", params: { id: dog.id }, initial: false })} />
      </View>
    </ScrollView>
  );
}

// 颜色来自 theme.js 可能的话,所有屏幕都匹配。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  // 穿过整个宽度的英雄照片; 淡色被置于上面, 位置为“ 绝对”
  // (从正常布局中取出,并钉在左、右和下边缘)。
  hero: { width: "100%", height: 280 },
  heroFade: { position: "absolute", left: 0, right: 0, bottom: 0, height: 90 },
  content: { padding: theme.space, paddingBottom: 30, gap: 14 },
  // 左侧的后退按钮,右侧的徽章(空格间将它们分开)。
  topRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  // 红色的"Lost"胶囊:,我...,我...,我 iOS 红色文字, 以非常浅红色背景为单位。
  badgeLost: {
    fontSize: 13,
    fontWeight: "600",
    color: theme.danger,
    backgroundColor: "#FFE5E3",
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
    overflow: "hidden",
  },
  // 姓名(姓名)iOS 大标题:34个粗体)和繁殖(第二灰色)。
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  sub: { fontSize: 17, color: theme.muted, marginTop: 2 },
  // 白白 iOS 组内有一些嵌入布( 用于“ MET” 和拼图组)。
  groupCard: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 16, gap: 12 },
  // “MET”组的顶行:左侧有狗+标签,右侧有闪光。
  darkTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  // 小型灰 UPPERCASE 标签,例如 iOS 区域标题(13 pt)。
  groupLabel: { fontSize: 13, fontWeight: "600", color: theme.muted, letterSpacing: 0.5 },
  ledRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  // InfoRows 的白组( 列自带毛线和毛线)。
  card: { backgroundColor: theme.card, borderRadius: theme.radius, overflow: "hidden" },
  // ”+1,在品牌橙色: 本次会议的新拼图。
  newPiece: { fontSize: 17, fontWeight: "600", color: theme.tint },
  // Grey group titles (OWNER, DOG), like iPhone Settings
  sectionLabel: { fontSize: 13, color: theme.muted, marginLeft: 16, marginBottom: -8, letterSpacing: 0.3 },});
