// screens/FriendDetailScreen.js - 阅读了身份识别并发现朋友在单一数据源中 (W6S1, E2)
//
// 这闪闪闪的
//   一位朋友(你狗见过的狗): 上面有一张大照片,名字和品种,
//   红色的“丢失”卡(只有狗丢失),“消息”和“计划”一个“行走键”,“行走键”“行走键”和“计划”
//   漫步计划者(打开时),朋友的照片,友谊谜团,
//   和最后一起走走 和最后的步行路线
//   iOS 样式( Dec 2026) : 灰页, 白组, 圆角为橙色( ) Name, 时间轴: 时间轴:theme.tint图标和
//   按钮,例如 iPhone联系应用程序
//
// 使用者怎么到这里的
//   朋友选项卡,在列表中点击狗。列表打开此屏幕
//   navigation.navigate("朋友", {id}),所以只有朋友的ID 被传递;
//   我们在这里读到 route.params.id 自己去查查那个朋友 来 来
//
// 数据变化/变化和变化
//   阅读朋友的朋友(朋友)data/mock.js和虚拟狗牌 狗在表演的散步,
//   (data/tagSimulator.js)用于会议、照片和失去警示的标记。,
//   meetFriend (再次与会议) friendFound 计划步行打开电子邮件应用程序。。。,请您在电子邮件应用程序上打开一个单程。
//
// 主要选举(用方字)
//   - 屏幕组件:返回布局( JSX)的函数。
//   - route.params:前一个屏幕发送的少量数据包(此处,id)。
//   - 导航:打开其他屏幕(聊天、地图、画廊、报到)或返回。
//   - 国家()useState狗牌副本和行走规划师的选择。
//   - 签署狗牌: onTagChange(setTag)保持拼图和丢失牌的最新状态。
//   - 以样式函数 ({ 按下 } } ) = >. 来按住样式函数 ({ 按下 } ) = >.: 按钮淡化 (不透明 0.6)
//     手指在它们身上时 灰色光亮 就像在 iPhone.
//   - 样式示: 外观在 `styles` 底部。

import { useEffect, useState } from "react"; // 反应钩:状态(模拟)和效果(运行一次)
import { Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"; // 构建构件
import { theme } from "../theme"; // 共享颜色和间距
import { FRIENDS } from "../data/mock"; // 友狗列表(我们唯一的数据源)
import { getTag, onTagChange, meetFriend, friendFound, activeDog, dogGallery } from "../data/tagSimulator"; // 虚拟狗牌工具NameName
// 嗡嗡声=手机短短的振动(网络上没有) 声
import { buzz } from "../components/Haptics";
import PhotoStrip from "../components/PhotoStrip"; // 前几张照片的前几行

// 快速选取"计划散步"
const WALK_DAYS = ["Today", "Tomorrow", "Saturday", "Sunday"]; // 日日薯片
const WALK_TIMES = ["09:00", "18:00", "19:30"]; // 时间芯片时间时间
const WALK_PLACES = ["Parco Sempione", "Parco Lambro", "Giardini Montanelli"]; // 薯片(米兰的公园)

// 带有小标签(采摘时橙色)的一排首选薯片( 摘取时的橙色)
// 方案:标签 (“ Day” )、 选项 (选择列表)、 价值 (现在所选的)
// onPick 也称“被利用的选择”。 options.map 选择抽取一个芯片;
// `value === o ? on : off` 选择所选芯片的橙色样式。
// iOS 外观: 普通胶囊 - 选中的是一个有白文字的橙色, 其他的则有黑色文字的浅灰色。
function Chips({ label, options, value, onPick }) { // 将 iv 拆入
  return ( // 此组件绘图
    <View style={styles.chipBlock}>
      <Text style={styles.chipLabel}>{label}</Text>
      <View style={styles.chipRow}>
        {options.map((o) => ( // 列表中每个选择的芯片
          <Pressable
            key={o} // 反应需要每个项目独一的键; 文本本身是独特的
            onPress={() => { // 当芯片被挖掘时运行
              buzz("select"); // 微微振动作为反馈
              onPick(o); // 告诉父母谁选择了选择被启用
            }}
            accessibilityLabel={label + " " + o} // 屏幕阅读器怎么说??????? e.g"今日", 花花一现, 花一现
            style={({ pressed }) => [value === o ? styles.chipOn : styles.chip, { opacity: pressed ? 0.6 : 1 }]} // 如果选中, 则橙色; 按下时淡化
          >
            <Text style={value === o ? styles.chipTextOn : styles.chipText}>{o}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
// 进口量增加(它们与顶部的进口量相同: ) 、 和 JavaScript 将全部导入移动到起始点)
import BackButton from "../components/BackButton"; // "朋友"后回连接
import InfoRow from "../components/InfoRow"; // 1个标签+值行
import PuzzleBoard from "../components/PuzzleBoard"; // 友谊谜题图片
import PillButton from "../components/PillButton"; // 大圆四重键
import { PopIn } from "../components/Motion"; // 让内容与动画一起弹出
import { Ionicons } from "@expo/vector-icons"; // 图标集

// 按钮, 类似 NAME 命令 iPhone 联系人卡: 、
// 圆角(弧线12)、橙色图标和内部小橙色标签的浅橙色瓷砖。
// Props: 图标 (象牙名称)、 标签 (图标下文字), : 图标 (象牙 onPress (敲击声),我...,我...,我...,我...,我...,我...,我...
// 压压时,它会逐渐减到60 23 iOS 电话会轻轻地敲打。
function Action({ icon, label, onPress }) { // 一个小的可重复使用的按键组件
  return ( // 此组件绘图
    <Pressable
      onPress={() => { // 当被监听......
        buzz("light"); // 提供光振动
        onPress(); // ...然后采取 行动,父母给我们的
      }}
      accessibilityLabel={label} // 屏幕阅读器读取标签
      style={({ pressed }) => [styles.action, { opacity: pressed ? 0.6 : 1 }]} // 按下时淡色到 60 % 时淡化到 60 %
    >
      <Ionicons name={icon} size={22} color={theme.tint} />
      <Text style={styles.actionLabel}>{label}</Text>
    </Pressable>
  );
}

// 屏幕本身 { 路由} 持有 朋友列表 发送的参数 { 导航} 打开屏幕。
export default function FriendDetailScreen({ route, navigation }) {
  // 找到和我们被派遣的身分相符的朋友( 找到返回第一个身份) Name Name Name Name
  const friend = FRIENDS.find((f) => f.id === route.params.id);

  // 虚拟狗牌保留会议( 拼图拼图)
  // 订阅:一份状态副本, 狗牌调用 setTag 每一变更, 和 和
  const [tag, setTag] = useState(getTag()); // 以标记开始,现在它就是
  useEffect(() => { // 第一次绘图后运行一次
    onTagChange(setTag); // 狗牌更改时重新绘制此屏幕
  }, []); // [ ]=仅一次

  // 最后一次和这位朋友散步: 表演中的狗的登入, 其短信上写着朋友的名字(过滤器,W5S2)。
  // tag.checkins 狗是属于表演中的狗的 所以换狗也会改变这张卡片,我...,我...
  const walks = tag.checkins.filter((c) => c.type === "walk" && c.sub.includes(friend.name)); // 散步,提到这个朋友
  // 聊天时间在另一个标签上 所以我们去"信件"标签上
  // 告诉它要显示哪个内部屏幕(“ EXT”) 的参数 ({ id })。
  // 首字母首字母缩写: 假将信件列表保留在下面, 所以从聊天中返回到列表。
  const openChat = () => navigation.navigate("Messages", { screen: "Chat", params: { id: friend.id }, initial: false }); // 跳到这个朋友的聊天

  // 计划步行(团队评审):日、时、地、地、发电子邮件给其他业主
  const [planning, setPlanning] = useState(false); // 漫步规划师是否打开? (在开始关)
  const [day, setDay] = useState(WALK_DAYS[1]); // 默认选择天“ 托rrrow”
  const [time, setTime] = useState(WALK_TIMES[1]); // 默认选择时间, 默认为“ 18: 00 ”
  const [place, setPlace] = useState(WALK_PLACES[0]); // 选中的公园, 默认情况下第一个
  // 发送电子邮件 : 撰写主题和消息, 然后打开电子邮件应用程序。
  // 邮件链接打开了该地址的新电子邮件; encodeURIComponent 创造空间, 甜甜圈, 蜜蜂,
  // “ ” 和线条折号 (\n) 安全放置到链接中。
  function sendInvite() { // 创建邀请电子邮件并打开
    const subject = "Walk: " + activeDog(tag).name + " & " + friend.name; // e.g幸运的 贝拉 幸运的
    const body = // 电子邮件文本, 粘结在碎片中
      "Hi " + friend.ownerName.split(" ")[0] + ",\n\nShall we walk " + activeDog(tag).name + " and " + friend.name + " together?\n\n" + // 贺卡+问题
      "Day: " + day + "\nTime: " + time + "\nPlace: " + place + "\n\n" + tag.profile.ownerName; // + 我的名字
    Linking.openURL("mailto:" + friend.ownerEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body)); // 打开电子邮件应用程序
    setPlanning(false); // 再次关闭规划器关闭
  }

  // 版面布局: 1 滚动页面, 上面照片, 然后是内容栏
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen}>
      {/* 上面的全宽处都是英雄照片( 普通照片, 不得淡化 : : : : : : iOS 样式) */}
      <Image source={friend.photo} style={styles.hero} />
      <View style={styles.content}>
        {/* 后回链接 : : : goBack() 返回到友友名单 */}
        <BackButton label="Friends" onPress={() => navigation.goBack()} />

        <PopIn>
          <Text style={styles.title}>{friend.name}</Text>
          {/* 朋友是狗,主人是你给的留言 */}
          <Text style={styles.sub}>
            {friend.breed} · {(tag.meets[friend.id] || 0) > 0 ? activeDog(tag).name + "'s friend since " + friend.friendsSince : "Not met by " + activeDog(tag).name + " yet"}
          </Text>
        </PopIn>

        {/* 这朋友的狗不见了,地图上印着红卡 */}
        {/* 仅绘制时 tag.lostFriend 地图跳到 My Dog 选项卡的
            实况映射屏幕; 发现狗牌显示狗安全( 牌子会消失)。 */}
        {tag.lostFriend === friend.id ? ( // 这个朋友是迷路的狗吗????
          <PopIn style={styles.lostCard}>
            <View style={styles.lostTop}>
              <Ionicons name="alert-circle" size={22} color="#FFFFFF" />
              <Text style={styles.lostTitle}>{friend.name} is lost</Text>
            </View>
            <Text style={styles.lostText}>Last seen near Parco Sempione</Text>
            <View style={styles.lostButtons}>
              {/* 两个小白胶囊按钮; 按钮按下时淡化 */}
              <Pressable
                onPress={() => { // 启用了地图按钮
                  buzz("light"); // 光振 校
                  navigation.navigate("My Dog", { screen: "LiveMap", initial: false }); // 打开在 My Dog 选项选项
                }}
                accessibilityLabel="Open the map" // 由屏幕阅读器大声朗读
                style={({ pressed }) => [styles.lostButton, { opacity: pressed ? 0.6 : 1 }]} // 按下时淡化
              >
                <Ionicons name="map" size={16} color={theme.danger} />
                <Text style={styles.lostButtonText}>Map</Text>
              </Pressable>
              <Pressable
                onPress={() => { // 找到按钮已调用
                  buzz("light"); // 光振 校
                  friendFound(); // 告诉狗牌 狗是安全的(红卡走掉),我告诉你,我说
                }}
                accessibilityLabel={friend.name + " is found"} // e.g. "血被找到"
                style={({ pressed }) => [styles.lostButton, { opacity: pressed ? 0.6 : 1 }]} // 按下时淡化
              >
                <Ionicons name="checkmark" size={16} color={theme.danger} />
                <Text style={styles.lostButtonText}>Found</Text>
              </Pressable>
            </View>
          </PopIn>
        ) : null}

        {/* 消息: 此狗在信件标签栏中的聊天; 计划散步: 发电子邮件给所有者 */}
        <PopIn delay={80} style={styles.actions}>
          <Action icon="chatbubble" label="Message" onPress={openChat} />
          {/* !planning flips true/false, so the same button opens and closes the planner */}
          <Action icon="walk" label="Plan a walk" onPress={() => setPlanning(!planning)} />
        </PopIn>

        {/* 计划散步: 选择日期、时间和地点 电子邮件应用程序以邀请函形式打开 */}
        {/* `planning ? card : null` = 只有在“ 计划散步” 被窃听后( 切换) 才能显示牌 */}
        {planning ? ( // 只有当计划者开着的时候,
          <PopIn style={styles.planCard}>
            {/* 每条芯片都显示州的选择, 并保留新选的设置器 */}
            <Chips label="Day" options={WALK_DAYS} value={day} onPick={setDay} />
            <Chips label="Time" options={WALK_TIMES} value={time} onPick={setTime} />
            <Chips label="Place" options={WALK_PLACES} value={place} onPick={setPlace} />
            <PillButton title="Send email" onPress={sendInvite} />
          </PopIn>
        ) : null}

        {/* 狗的主人分享的照片 */}
        {/* 塔普打开了画廊 上面有朋友的身份和后链接标签 */}
        <PhotoStrip
          photos={dogGallery(tag, friend.id)} // 这张朋友的照片来自狗牌
          onPress={() => navigation.navigate("Gallery", { id: friend.id, back: friend.name })} // 打开整个画廊
          empty="No photos yet"
          accessibilityLabel={"Open " + friend.name + "'s photos"} // e.g张开贝拉的照片
        />

        {/* 友谊谜题:每次会议一块 */}
        {/* tag.meets[friend.id= 狗遇到多少次;“再次见面”加上一个(演示) = */}
        <View style={styles.funCard}>
          {/* `|| 0` 如果狗狗从未相遇,则零块(尚未储存人数) */}
          <PuzzleBoard photo={friend.photo} name={friend.name} pieces={tag.meets[friend.id] || 0} size={44} />
          <PillButton title="Meet again" kind="light" onPress={() => meetFriend(friend.id)} />
        </View>

        {/* 业主的详细联系方式(最后一行下没有线) */}
        <Text style={styles.groupTitle}>OWNER</Text>
        <View style={styles.card}>
          <InfoRow label="Name" value={friend.ownerName} />
          <InfoRow label="Phone" value={friend.ownerPhone} valueColor={theme.link} />
          <InfoRow label="Email" value={friend.ownerEmail} valueColor={theme.link} last />
        </View>

        {/* 最后的步行:如果他们从未一起走过,就一无所有;否则,他们将第一次步行到
            列表中(行 [0], 最新列表)。它是一白色 iOS 列(绿色图标,文字,“,”);,行;,行,行,行,行,行,行,行,行,行,行,行,行,行
            点击它打开检查到的标签。 键入时该行会变成灰色。 */}
        {walks.length === 0 ? null : ( // 一起走,一起
          <Pressable
            onPress={() => { // 启用行已启用
              buzz("light"); // 光振 校
              navigation.navigate("Check-ins"); // 转到“报到标签”
            }}
            accessibilityLabel="Open check-ins" // 由屏幕阅读器大声朗读
            style={({ pressed }) => [styles.walkRow, pressed ? styles.rowPressed : null]} // 按下时显示时的灰色突出灰色突出亮点
          >
            <View style={styles.walkIcon}>
              <Ionicons name="paw" size={18} color="#FFFFFF" />
            </View>
            <View style={styles.walkInfo}>
              <Text style={styles.walkLabel}>Last walk</Text>
              <Text style={styles.walkPlace}>{walks[0].place}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.chevron} />
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

// 此屏幕的外观( 用作样式={)styles.name上文)
const styles = StyleSheet.create({
  // (页页)页(页)页页iOS 灰色组)和顶部照片
  screen: { flex: 1, backgroundColor: theme.background },
  hero: { width: "100%", height: 300 },
  content: { padding: theme.space, gap: 14 },
  // 大标题: 34 pt 粗体,左对齐()iOS)
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  sub: { fontSize: 15, color: theme.muted, marginTop: 4 },
  // / 计划一个边边边边边的行进牌( 反形:1 = 相等宽度, 间距=空格)
  actions: { flexDirection: "row", gap: 10 },
  action: { flex: 1, height: 58, borderRadius: theme.radius, backgroundColor: theme.tintLight, alignItems: "center", justifyContent: "center", gap: 3 },
  actionLabel: { fontSize: 12, fontWeight: "500", color: theme.tint },
  // 白组( 半径12, 无阴影) 和上面的灰 13 pt 的大信头
  card: { backgroundColor: theme.card, borderRadius: theme.radius, overflow: "hidden" },
  groupTitle: { fontSize: 13, color: theme.muted, letterSpacing: 0.2, marginBottom: -8, marginLeft: 16 },
  // 友情谜题卡:白色、四面、平( 无阴影)( 无
  funCard: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 16, gap: 10 },
  // 最后一行:一行的白组(小于44) rowPressed = the iOS 灰色突出灰色突出亮点
  walkRow: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 60, paddingHorizontal: 16, paddingVertical: 8, backgroundColor: theme.card, borderRadius: theme.radius },
  rowPressed: { backgroundColor: "#E5E5EA" },
  // 爪子后面的小绿色圆形小圆方形(如 iOS 设置图标)
  walkIcon: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: theme.successLight,
    justifyContent: "center",
    alignItems: "center",
  },
  walkInfo: { flex: 1 },
  walkLabel: { fontSize: 13, color: theme.muted },
  walkPlace: { fontSize: 17, color: theme.text },
  // 红牌丢失了, 牌牌和白按钮
  lostCard: { backgroundColor: theme.danger, borderRadius: theme.radius, padding: 16, gap: 6 },
  lostTop: { flexDirection: "row", alignItems: "center", gap: 8 },
  lostTitle: { fontSize: 17, fontWeight: "600", color: "#FFFFFF" },
  lostText: { fontSize: 15, color: "#FFE5E3" },
  lostButtons: { flexDirection: "row", gap: 8, marginTop: 6 },
  lostButton: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: "#FFFFFF", borderRadius: 999, paddingHorizontal: 14, height: 34 },
  lostButtonText: { fontSize: 15, fontWeight: "600", color: theme.danger },
  // 流动计划卡及其芯片()flexWrap 让芯片继续放在下一行)
  planCard: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 16, gap: 14 },
  chipBlock: { gap: 6 },
  // 以CAPITALS为代表的 iOS 栏栏标题
  // (textTransform 标签本身只保留“日”、“时”、“周”、“周”等字。
  chipLabel: { fontSize: 13, color: theme.muted, textTransform: "uppercase" },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  // 电池:未选= iOS 灰色填充黑色文字; 选中 = 橙色, 白文字
  chip: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: theme.fill, justifyContent: "center" },
  chipOn: { height: 32, paddingHorizontal: 14, borderRadius: 16, backgroundColor: theme.tint, justifyContent: "center" },
  chipText: { fontSize: 15, color: theme.text },
  chipTextOn: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
});
