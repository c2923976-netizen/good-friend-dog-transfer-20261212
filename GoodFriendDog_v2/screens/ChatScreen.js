// screens/ChatScreen.js 和另一个狗的主人聊天 就像 iPhone 信息对话。
// 帕拉姆:id(朋友)。 会议在聊天中以小灰纸条出现; 我的泡沫是
// 右边有白色文字,左边是亮灰色, 旁边是狗的照片。
// 输入信息或点击快速回复。
//
// 如何到达这里: 消息标签, 点击聊天行, 或"信件 - - - - - - - - - - - -所有者", 有关狗的结果/
// 朋友的页面。,他们叫,他们叫 navigation.navigate所以这个屏幕知道谁是朋友,我猜是的
// 此屏幕上隐藏的标签栏(设置于 App.js)所以信息箱有空间。
// DATA:读FRIENDS(模拟数据:姓名、照片), tag.chats (和
// 和 tag.lastMet修改 : : : : : openChat(d) 将聊天标记为已读,
// sendMessage并添加我的信息(演示“其他所有人”答案为1.5秒)。
// 入门要点：
// - 路线参数: route.params.id 是屏幕打开时通过的朋友 ID。我们通过
//   仅用身份识别,然后在一个数据源中查查朋友()FRIENDS.find).
// - 国家: `tag` (虚拟狗牌)和 (虚拟狗牌 `text` (在框中键入的内容)。
// - useRef:“ref”是指用于滚动列表的屏幕上元素的控点。
// - 以样式函数 ({ 按下 } } ) 要求的 样式函数 ({ 按下 } } ) = >...: 小按钮淡化 (不透明 0.6),
//   手指在他们身上,就像 iOS 按钮。
// - 样式页:看底部,仿照苹果的邮件应用(苹果的邮件应用)底部(苹果的邮件应用)iOS 风格,2026年12月。
import { useEffect, useRef, useState } from "react"; // 反应钩:效果、参考和状态
// 键盘避免查看 键盘打开时, 键盘会将内容推上, 所以盒子会保持可见。
// 平台告诉我们我们运行的是哪个系统(“ios”、“android”或“web”)。
import { Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 屏幕内嵌的构件
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 应用程序的共享颜色
// 朋友的狗(他们有狗页);, 朋友的狗(他们有狗页);, 朋友的狗(他们有狗页); 朋友的狗(他们有狗页); 朋友的狗(他们 chatPerson(d) = 任何人可以聊天,包括Lucky的所有人
import { Linking as MapLink, Alert as MapAlert } from "react-native";
import { FRIENDS, chatPerson, ownerPhotoOf } from "../data/mock";
// 业主的全图(照片或缩写)
import OwnerAvatar from "../components/OwnerAvatar";
import { getTag, onTagChange, openChat, sendMessage } from "../data/tagSimulator"; // 选项卡 函数: 读、听、打开聊天、发送
// 嗡嗡声=手机短短的振动(网络上没有) 声
import { buzz } from "../components/Haptics";

// 即时回答,作为文本框上方的薯片(一个自答器发送)。
const QUICK = ["👋 Hi!", "🐾 Walk soon?", "📍 Parco Sempione?", "❤️ Thanks"]; // 快速文本数组

// 用于可应用图标样式的小助手: 被按下时可见 60 % (该图标的样式) iOS ) 变色)
// { 按住} 从可按键中获取 { 按住} 并返回样式列表。
const fade = (style) => ({ pressed }) => [style, { opacity: pressed ? 0.6 : 1 }]; // 函数,使样式函数成为样式函数

// = 有关如何打开此屏幕的 = 的 ISA 路径( 包括 params); 导航 = 屏幕之间的移动。
export default function ChatScreen({ route, navigation }) { // 屏幕,导出为,导出为 App.js 能够使用
  // 返回第一个朋友的代号与我们被给定的代号相符。
  const friend = chatPerson(route.params.id); // 我们聊天, 查查我们被给的 身份
  const [tag, setTag] = useState(getTag()); // 狗牌副本, 保存在状态
  // 信件框中键入的内容( 开始为空)。
  const [text, setText] = useState("");
  // 向滚动查看器的控点, 所以我们可以把它滚动到底部, 从代码。
  const scroll = useRef(null);

  // 当屏幕出现时运行(如果朋友身份改变,则再次运行):
  // 并告诉它哪个聊天是开放的(所以它未读的徽章可以清除)。
  useEffect(() => { // 屏幕被画出后运行
    onTagChange(setTag); // 在每个狗牌更改上重新拖过
    openChat(friend.id); // 此聊天在屏幕上: 其消息会读取
    // 离开时清理:不再有聊天, 所以新的答案就算为未读。
    return () => openChat(null);
  }, [friend.id]); // 只有在朋友更改时才再次运行

  // 朋友的留言 朋友的留言 `|| []` = 如果还没有空列表,则使用空列表( 避免崩溃)。
  const chat = tag.chats[friend.id] || [];

  // 发送消息。 发送按钮、 键盘发送键和快速回复所使用的信息。
  function send(words) { // 发送给此朋友的单词
    // 字符串 () 删除起始和结束处的空格; 空信件没有发送。
    const clean = words.trim();
    if (clean === "") return; // 键入无任何内容:停止在此
    sendMessage(friend.id, clean); // 将消息添加到聊天中
    // 发送后空空盒子。
    setText("");
  }

  // 当框为空时为真实( 然后按钮发送一个爪子而不是文本)。
  const empty = text.trim() === "";

  // 劳尤特,从上到下:,
  // 1. 头(浅灰条):蓝色 ", " 背面,朋友的照片,所有人+狗名,橙爪按钮。,
  // 2. 信息(可滚动、白色):上部的内幕,然后是每条信息。
  // 3. 页脚(浅灰条):一排快速回复,然后是四舍五入文本框和圆发单键。, 草图。
  // 只需要在 iPhone;在其它系统中,我们通过未定义的(=无)。
  return ( // 绘制整个屏幕
    <KeyboardAvoidingView style={styles.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      {/* 头页:背页 照片 主人和狗狗 爪子打开狗的页面 */}
      <View style={styles.header}>
        {/* 后后轮是 iOS 蓝色( 蓝色),蓝色(theme.link),像每 iPhone 后边按钮按钮按钮 */}
        <Pressable
          onPress={() => { // 点击:
            buzz("light"); // 小振动
            navigation.goBack(); // 关闭聊天, 回到列表
          }}
          accessibilityLabel="Back to chats"
          hitSlop={8}
          style={fade(styles.headerIcon)} // 按下时淡化
        >
          <Ionicons name="chevron-back" size={28} color={theme.link} />
        </Pressable>
        {/* 与一个人聊天, 而不是与狗聊天 */}
        <OwnerAvatar name={friend.ownerName} photo={ownerPhotoOf(tag, friend)} size={36} />
        {/* numberOfLines{{{{{{{{{{{{{{{{{{{{{{{{},将长文本切为“... */}
        <View style={styles.flex}>
          <Text style={styles.headerName} numberOfLines={1}>{friend.ownerName}</Text>
          {/* 以: 当他们的应用程序打开(服务器上), 其它狗和我们相遇时, 以“ 在线” 的名称命名 */}
          <Text style={styles.headerSub} numberOfLines={1}>
            {tag.server.online.includes(friend.id) ? "Online" : friend.name + (tag.lastMet[friend.id] ? " · met " + tag.lastMet[friend.id] : "")}
          </Text>
        </View>
        {/* Paw: 跳到朋友标签上打开狗的页面
            标签内屏幕内; 初始: 假将“ 朋友” 列表保存在标签下, 所以 Back 工作。 */}
        {/* 只有朋友的狗才有页面(但幸运者除外,友的电话与幸运者老板聊天时)。
            FRIENDS.some”这个是朋友的代号吗??????????? */}
        {FRIENDS.some((f) => f.id === friend.id) ? ( // 仅对朋友狗使用爪子按钮
          <Pressable
            onPress={() => { // 点击:
              buzz("light"); // 小振动
              navigation.navigate("Friends", { screen: "FriendDetail", params: { id: friend.id }, initial: false }); // 打开朋友标签中的狗页面
            }}
            accessibilityLabel={"Open " + friend.name} // 屏幕阅读器表示 e.g"打开贝拉"
            hitSlop={8}
            style={fade(styles.headerIcon)} // 按下时淡化
          >
            <Ionicons name="paw" size={24} color={theme.tint} />
          </Pressable>
        ) : null}
      </View>

      {/* 信息, 最最新的在底部( 自动滚动) */}
      {/* onContentSizeChange 每当列表增长( 新消息) 时, 都会运行。 `scroll.current && ...`
          表示“只有当滚动View 存在时, 滚动到结尾时”。 */}
      <ScrollView
        ref={scroll} // 连接控点到此滚动查看
        style={styles.flex}
        contentContainerStyle={styles.messages}
        onContentSizeChange={() => scroll.current && scroll.current.scrollToEnd({ animated: true })} // 列表中显示最新消息
      >
        {/* 最顶端聊天的Intro: 整圆照片+这是谁 */}
        <View style={styles.intro}>
          {/* 老板的大全局,他们的狗的照片在角落 */}
          <View>
            <OwnerAvatar name={friend.ownerName} photo={ownerPhotoOf(tag, friend)} size={76} />
            <Image source={friend.photo} style={styles.introDog} />
          </View>
          <Text style={styles.introName}>{friend.ownerName}</Text>
          {/* 由手添加在信件,“+” () 中friend.added或通过狗牌相遇 */}
          <Text style={styles.introSub}>
            {friend.name}'s owner · {friend.added ? "added as a contact" + (friend.ownerPhone ? " · " + friend.ownerPhone : "") : friend.joined ? "joined the Good Friend Dog chat" : "you met with Good Friend Dog"}
          </Text>
        </View>

        {/* 每条消息(m)一项目。有三种类型,按 m.from:
            “活动”=中间的会文(小灰色文字,类似) iOS 日期标签))))
            "我" =我的橙色的右侧泡泡,"他们" =他们的灰色泡泡 左边的灰色泡泡 他们的狗的照片。
            密钥={m.id}给每个项目提供一个独有的名称,以便它跟踪列表。 */}
        {chat.map((m) => { // 每信件一项目
          // 一次会面(「Lucky相遇X」):集灰色音符,时间。
          if (m.from === "event") { // 会议记录,不是泡沫
            return ( // 绘制中心灰色便条
              <View key={m.id} style={styles.event}>
                <Text style={styles.eventText}>{m.text}</Text>
                <Text style={styles.eventTime}>{m.time}</Text>
              </View>
            );
          }
          // 如果我寄了真的话,下面的年刊 选右边,颜色和照片,我看,
          // - 地雷[无照片,右边有橙色泡泡;他们——>照片,左边有灰色泡泡。
          const mine = m.from === "me";
          const pin = /^Spotted (.+) · https:\/\/maps\.apple\.com\/\?ll=(-?\d{1,2}\.\d{6}),(-?\d{1,3}\.\d{6})$/.exec(m.text);
          return ( // 绘制一个泡泡线
            <View key={m.id} style={[styles.line, mine ? styles.lineMine : null]}>
              {mine ? null : <OwnerAvatar name={friend.ownerName} photo={ownerPhotoOf(tag, friend)} size={28} />}
              <View style={mine ? styles.mine : styles.theirs}>
                {pin ? <Text accessibilityRole="link" style={[mine ? styles.mineText : styles.theirsText,{textDecorationLine:"underline"}]}
                  onPress={() => MapLink.openURL("https://maps.apple.com/?ll="+pin[2]+","+pin[3]).catch(()=>MapAlert.alert("Maps unavailable",pin[2]+", "+pin[3]))}>
                  {"📍 Spotted "+pin[1]+" · Open in Maps"}
                </Text> : <Text style={mine ? styles.mineText : styles.theirsText}>{m.text}</Text>}
              </View>
              {/* 失败= 服务器无法连接到服务器, 因此其他电话没有接( 红色, 类似) iOS) */}
              {m.failed ? <Ionicons name="alert-circle" size={20} color={theme.danger} accessibilityLabel="Not delivered" /> : null}
            </View>
          );
        })}
      </ScrollView>

      {/* 快速回复+信息框 */}
      <View style={styles.footer}>
        {/* 一条侧轮轮式薯片行;每个芯片都将其文本直接发送 */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.quickRow} keyboardShouldPersistTaps="handled">
          {QUICK.map((q) => ( // 快速回复一个芯片
            <Pressable
              key={q} // 文本是独特的, 所以它作为关键
              onPress={() => { // 点击:
                send(q); // sendMessage plays the "send" vibration // 发送此快速回复
              }}
              accessibilityLabel={"Send " + q} // 屏幕阅读器表示 e.g"送感谢"
              style={fade(styles.quick)} // 按下时淡化
            >
              <Text style={styles.quickText}>{q}</Text>
            </Pressable>
          ))}
        </ScrollView>
        {/* 文本框:值=状态中值;, 数值=状态中值; 数值=状态中值 onChangeText = 省去每个按键状态。
            onSubmitEditing =键盘的 Send/Enter 键发送消息。 */}
        <View style={styles.inputRow}>
          <TextInput
            value={text} // 显示所键入的内容
            onChangeText={setText} // 保存状态中每个按键键
            placeholder="Message"
            placeholderTextColor={theme.muted}
            style={styles.input}
            onSubmitEditing={() => send(text)} // 键键 Enter Enter 发送文本
            returnKeyType="send" // 键盘键键键上写着“发送”
            accessibilityLabel="Message"
          />
          {/* 空框:发送一个爪子(“类似”的版本)。了:圆橙
              以白箭头向上指向的发送按钮 iPhone 信息。 */}
          {/* 动作和外观都使用一个永久的:空框 - > pawer, 否则 - > 箭头在圆形中 */}
          <Pressable
            onPress={() => { // 点击:
              send(empty ? "🐾" : text); // 图标,否则
            }}
            accessibilityLabel="Send"
            hitSlop={6}
            style={fade(empty ? styles.pawButton : styles.sendButton)} // 平平平的圆圈
          >
            {empty ? <Text style={styles.paw}>🐾</Text> : <Ionicons name="arrow-up" size={20} color="#FFFFFF" />}
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

// 类型 (iPhone 信息外观))
const styles = StyleSheet.create({ // 立即创建所有样式
  // 整页白; 弹性:1 = 填充剩余空间( 用于信件列表 )。
  page: { flex: 1, backgroundColor: theme.card },
  flex: { flex: 1 },
  // 页眉栏:列内项目, 浅灰色 (# F9F9F9, 和 iOS 色)下有线条。
  // paddingTop 状态栏的空位。
  header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingTop: topSpace(50),
    paddingBottom: 8,
    paddingHorizontal: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: theme.separator,
    backgroundColor: "#F9F9F9",
  },
  headerIcon: { width: 40, height: 40, alignItems: "center", justifyContent: "center" },
  headerPhoto: { width: 36, height: 36, borderRadius: 18 },
  headerName: { fontSize: 17, fontWeight: "600", color: theme.text },
  headerSub: { fontSize: 13, color: theme.muted },
  // 信息列表和介绍。 borderRadius =宽度的一半使圆形照片。
  messages: { paddingHorizontal: 12, paddingVertical: 12, gap: 4 },
  intro: { alignItems: "center", gap: 2, paddingVertical: 18 },
  introPhoto: { width: 76, height: 76, borderRadius: 38 },
  // 狗狗的小照片 主人的大图(右下角,白环) 狗狗狗
  introDog: { position: "absolute", right: -4, bottom: -4, width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: "#FFFFFF" },
  introName: { fontSize: 20, fontWeight: "600", color: theme.text, marginTop: 8 },
  introSub: { fontSize: 13, color: theme.muted, textAlign: "center" },
  // 会议注释:小以灰色文字(12 pt),如日期/时间标签 iPhone 信息。
  event: { alignItems: "center", marginVertical: 10, gap: 1 },
  eventText: { fontSize: 12, fontWeight: "600", color: theme.muted, textAlign: "center" },
  eventTime: { fontSize: 12, color: theme.muted },
  // 一条留言 lineMine 将我的气泡推向右边(),我用气泡推向右边()),我用气泡推向右边(justifyContent: "灵活终端 " )。
  // 泡泡最多是宽的长信息包,而不是填满屏幕。
  // 角半径 18 = 圆圆 iMessage 气泡。
  line: { flexDirection: "row", alignItems: "flex-end", gap: 6 },
  lineMine: { justifyContent: "flex-end" },
  small: { width: 28, height: 28, borderRadius: 14 },
  mine: { backgroundColor: theme.tint, borderRadius: 18, paddingHorizontal: 12, paddingVertical: 7, maxWidth: "75%" },
  mineText: { fontSize: 17, color: "#FFFFFF" },
  theirs: { backgroundColor: "#E9E9EB", borderRadius: 18, paddingHorizontal: 12, paddingVertical: 7, maxWidth: "75%" },
  theirsText: { fontSize: 17, color: theme.text },
  // 页脚:页页:页页页页:页页页:页页页:页页页: iOS 输入栏 - 浅灰色 (# F9F9F9),上面有一根发线。里面:快速复录芯片, 里面: 芯片, 里面:
  // 然后四舍五入的文字框和发送按钮。 paddingBottom 保持它不为,它不为它 iPhone 后台栏。
  footer: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.separator, paddingBottom: 26, backgroundColor: "#F9F9F9" },
  quickRow: { gap: 6, paddingHorizontal: 12, paddingTop: 8 },
  // 快速修复芯片:一个白色胶囊, 上面有一条头发边框和橙色文字。
  quick: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.separator, backgroundColor: theme.card, paddingHorizontal: 12, height: 32, justifyContent: "center" },
  quickText: { fontSize: 15, color: theme.tint },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 12, paddingTop: 8 },
  // 文字框:白色,角半径18, 一条线条边框。 outlineStyle 网络焦点环是没有隐藏的 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑
  input: { flex: 1, height: 36, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, borderColor: theme.separator, backgroundColor: theme.card, paddingHorizontal: 14, fontSize: 17, color: theme.text, outlineStyle: "none" },
  // 发送按钮: 橙色圆( 32 pt, 3) borderRadius 掌上方没有圆形。面的缩略图没有圆形。
  sendButton: { width: 32, height: 32, borderRadius: 16, backgroundColor: theme.tint, alignItems: "center", justifyContent: "center" },
  pawButton: { width: 32, height: 32, alignItems: "center", justifyContent: "center" },
  paw: { fontSize: 24 },
});
