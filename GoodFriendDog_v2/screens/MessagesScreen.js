// screens/MessagesScreen.js 与狗主的谈话已经相遇, 玉米,
// 立如立 iPhone信息应用: 大标题、 搜索字段、 一列圆形的星形, 然后一列
// 每次聊天一行。 安装一个聊天打开它( 聊天Screen, 与朋友的 id。 每次会议都会将聊天移动到顶端。
//
// 如何到达这里: 在底边的栏子上“ 信条” 标签( 其第一个屏幕, “ 信条” )。
// DATA:从虚拟狗牌读取:,我读了,我 tag.recent (朋友身份,新会议第一次),我先走了,我先走了,我走了 tag.chats
// (每个朋友的讯息), 豆, 豆, 豆, 豆, 豆, 豆, 豆, 豆, 豆, 豆, tag.unread (每个朋友未读数)和 (不计数, 朋友) 和 (不计数 ) tag.lastMet朗读 FFRIND 的
// 和照片。 在此不修改任何内容; 打开它读取的聊天标记( 在 查特斯克里恩 )。
// 入门要点：
// - 州: `tag` (虚拟狗牌的实时副本)和 `query` (搜索文本)。
// - 地图+查找:将 ids 列表转换为朋友对象列表;过滤:应用搜索。
// - 再次绘制阿凡达和聊天行的地图。 字条未读时显示粗体文字/ 点。
// - 使用参数导航:打开导航(“ Chatt ”) 的聊天。
// - 以样式函数({ 按下 } } ) = >... 要求: 一行在手指上时会变浅灰色
//   (和 iOS 突出显示; 等离子体会稍稍淡化。
// - 样式示: 白色白花花花花花 iOS 信件看 () ()iOS 风格,2026年12月。
// - 添加联系人(Dec 2026):标题旁边的橙色人与“+”按钮打开一个小形式
//   (业主的名字,他们的狗,手机),我叫它,我叫它,我叫它 addContact(以) tagSimulator.js 新的谈话开始
import { useEffect, useState } from "react"; // 反应钩: 绘制后运行代码, 记住状态
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 屏幕内嵌的构件
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 应用程序的共享颜色
// chatPerson(d) 能够聊天的所有人(Lucky的主人或朋友的主人),其狗的身份证上找到
import { chatPerson, ownerPhotoOf } from "../data/mock";
// 业主的全图(照片或缩写)
import OwnerAvatar from "../components/OwnerAvatar";
// addContact = 增加手持的另一个所有人(标题旁边的“+”)
import { getTag, onTagChange, addContact } from "../data/tagSimulator";
import { PopIn } from "../components/Motion"; // PopIn = 小淡化滑动动画
// 嗡嗡声=手机短短的振动(网络上没有) 声
import { buzz } from "../components/Haptics";

// 聊天的最后一行, 如 Messessage 显示在名称下NameNameName
// 普通助手函数( 不是元素) : 获得最后一条消息( 或者没有) 并返回文本。
// 还没有消息 - > "说嗨","; 我的信息 - > "你:..."; 他们的信息 - > 仅是文本。
function preview(message) { // 工具: 聊天的灰色预览线
  if (!message) return "Say hi 👋"; // 尚未发消息
  if (message.from === "me") return "You: " + message.text; // 我的信息开头是"你"
  return message.text; // 他们的讯息:只是文字
}

export default function MessagesScreen({ navigation }) { // 屏幕,导出为,导出为 App.js 能够使用
  const [tag, setTag] = useState(getTag()); // 狗牌副本, 保存在状态
  const [query, setQuery] = useState(""); // 搜索文本( 开始为空)
  useEffect(() => { // 第一次抽取后运行
    onTagChange(setTag); // 在每个狗牌更改上重新拖过
  }, []); // [ ] = 仅运行一次

  // ADD A Contact(团队请求,2026年12月):“Chts”旁边的“+”打开了一种小形式。
  // 加 = 窗体打开了吗? 3个草稿是框中输入的。
  const [adding, setAdding] = useState(false); // 附加联系人表单是否打开?
  const [ownerName, setOwnerName] = useState(""); // 输入型名所有者名称
  const [dogName, setDogName] = useState(""); // 输入型狗名
  const [phone, setPhone] = useState(""); // 电话号码 号 号 号
  // 所有人的名字是我们唯一必须拥有的(trim () 移除结尾的空格)。
  const canAdd = ownerName.trim() !== "";
  // 关闭窗体并空空框(由取消和添加后使用)窗体
  function closeForm() { // 关闭窗体并重置窗体
    setAdding(false); // 隐藏窗体窗体窗
    setOwnerName(""); // 空名称框
    setDogName(""); // 空的狗框狗
    setPhone(""); // 空 电话框
  }
  // 添加: 保存狗牌中的联系人, 关闭窗体并立即打开新( 空) 聊天
  function saveContact() { // 被调用添加按钮调用
    if (!canAdd) return; // 名称无:不做任何事情
    const id = addContact(ownerName.trim(), dogName.trim(), phone.trim()); // 保存;;; 保存; 保存; 保存; 保存; 保存 addContact 返回新的聊天 ID
    buzz("success"); // 快乐振动
    closeForm(); // 隐藏窗体,然后空空窗体窗体
    navigation.navigate("Chat", { id: id }); // 打开新聊天栏
  }

  // 狗们相会,最近一次是第一次(地图+发现,W6S1),然后是搜索(过滤器,W5S2),
  // q = 搜索文本,不含外表和小字母(因此“BELLA” 找到“Bella”。
  const q = query.trim().toLowerCase();
  // 步骤1(地图图):每个 tag.recent 成为朋友的完全朋友对象。
  // 第2步(过滤器):如果搜索为空或狗名或主人名,则保留朋友
  // 名称包含搜索文本。 `||` 意指“或”。
  const friends = tag.recent // 开始于 ID, 最新的会议第一次
    // chatPerson 也知道Lucky的主人(当手机是队友、Set、服务器),
    .map((id) => chatPerson(id)) // 每项 id - > 对象对象
    .filter((f) => f && (q === "" || f.name.toLowerCase().includes(q) || f.ownerName.toLowerCase().includes(q))); // 只保留匹配搜索的

  // 用于 avatars 和 列的 小箭头函数: 打开与此朋友 id 的聊天。
  const open = (id) => navigation.navigate("Chat", { id: id });

  // 劳尤特,从上到下:,
  // 1. 大“小标题”标题(34页,粗34页,左对齐,如 iOS).
  // 2. iOS 搜索字段(灰色、圆角、放大镜)。
  // 3. 一条横跨两侧的圆狗阿瓦塔(绿点=今天开会)。
  // 4. 如果搜索结果与搜索结果完全不符,“找不到聊天”。
  // 5. 每场聊天一排:橙色未读点、照片、主人(+狗)、时间+ "、最后信息、
  //    文本下一条细线(从文本开始处开始,例如, iOS).
  return ( // 绘制整个屏幕
    <ScrollView style={styles.page} contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      {/* 标题行: 左侧“ 查”, 右侧的橙“ 添加联系人” 按钮( 类似) iOS共弦按钮) */}
      <View style={styles.titleRow}>
        <View style={{flex:1}}>
          <Text style={styles.title}>Chats</Text>
          {tag.chatProfile ? <Text style={{color:"#68686F", fontSize:14, marginBottom:5}} numberOfLines={1}>Signed in as {tag.chatProfile.name} · {tag.chatProfile.dog}</Text> : null}
        </View>
        <Pressable
          onPress={() => (adding ? closeForm() : setAdding(true))} // 打开窗体,如果是打开的,则关闭窗体
          onPressIn={() => buzz("light")} // 触碰时小振动
          accessibilityLabel={adding ? "Close add contact" : "Add a contact"} // 屏幕阅读器字词匹配按钮
          hitSlop={10}
          style={({ pressed }) => ({ opacity: pressed ? 0.4 : 1 })} // 被按下时淡化时淡化
        >
          <Ionicons name={adding ? "close-circle" : "person-add"} size={26} color={theme.tint} />
        </Pressable>
      </View>

      {/* 添加-联系人表单 `adding`:业主名(需要)、他们的狗、电话(可选择的)。
          灰色圆形框, 如搜索字段; 取消( 蓝色链接) 和 Add( 橙色胶囊, 淡化到输入名称)。 */}
      {adding ? ( // 仅添加时仅添加窗体窗体
        <View style={styles.addCard}>
          <Text style={styles.addTitle}>New contact</Text>
          <TextInput value={ownerName} onChangeText={setOwnerName} placeholder="Owner's name" placeholderTextColor={theme.muted} autoCapitalize="words" style={styles.addInput} accessibilityLabel="Owner's name" />
          <TextInput value={dogName} onChangeText={setDogName} placeholder="Their dog's name" placeholderTextColor={theme.muted} autoCapitalize="words" style={styles.addInput} accessibilityLabel="Their dog's name" />
          <TextInput value={phone} onChangeText={setPhone} placeholder="Phone (optional)" placeholderTextColor={theme.muted} keyboardType="phone-pad" style={styles.addInput} accessibilityLabel="Phone number" />
          <View style={styles.addButtons}>
            <Pressable onPress={closeForm} accessibilityLabel="Cancel" hitSlop={8} style={({ pressed }) => ({ opacity: pressed ? 0.3 : 1 })}>
              <Text style={styles.cancel}>Cancel</Text>
            </Pressable>
            <Pressable
              onPress={saveContact} // 添加 kop : 保存联系人
              accessibilityLabel="Add this contact"
              style={({ pressed }) => [styles.addButton, !canAdd ? { opacity: 0.4 } : pressed ? { opacity: 0.6 } : null]} // 淡化到键入名称时,按下时淡化
            >
              <Text style={styles.addButtonText}>Add</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* 搜索 iOS 搜索字段:灰盒,半径10,36 高 */}
      <View style={styles.search}>
        <Ionicons name="search" size={17} color={theme.muted} />
        <TextInput value={query} onChangeText={setQuery} placeholder="Search" placeholderTextColor={theme.muted} style={styles.searchInput} accessibilityLabel="Search chats" />
      </View>

      {/* 狗群聚集在圆形圆点上(绿点=今天) */}
      {/* 字符串(...) 将“ 最后一次相遇” 值转换成文本, 这样我们就可以检查是否以“ 今天” 开头 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.avatars}>
        {friends.map((f) => ( // 一人聊天一人
          <Pressable
            key={f.id} // React 列表的独一密钥
            onPress={() => { // 点击:
              buzz("light"); // 小振动
              open(f.id); // 打开此聊天
            }}
            accessibilityLabel={"Chat about " + f.name} // 屏幕阅读器说 e.g有关贝拉的教
            style={({ pressed }) => [styles.avatarItem, { opacity: pressed ? 0.6 : 1 }]} // 被按下时淡化时淡化
          >
            <View>
              {/* 他们的狗在角落里有一张照片 */}
              <OwnerAvatar name={f.ownerName} photo={ownerPhotoOf(tag, f)} size={60} />
              <Image source={f.photo} style={styles.dogBadge} />
              {/* 绿色点: 今天开会, 或者( 服务器上) 他们的应用程序现在打开 */}
              {String(tag.lastMet[f.id]).startsWith("today") || tag.server.online.includes(f.id) ? <View style={styles.online} /> : null}
            </View>
            {/* 业主的名(空间的分隔,第一个单词) */}
            <Text style={styles.avatarName} numberOfLines={1}>{f.ownerName.split(" ")[0]}</Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* 空状态: 仅在搜索未闲聊时显示 */}
      {friends.length === 0 ? <Text style={styles.empty}>No chats found</Text> : null}

      {/* 每一聊天单一行:未读点 照片 拥有者 时间 / 最后信息 */}
      {friends.map((f, i) => { // 每聊天一行(一=其位置)
        // 朋友的留言( 空列表, 若尚未)。
        const chat = tag.chats[f.id] || [];
        // 最后一条消息:位置长度 - 1, 因为计数开始于 0。
        const last = chat[chat.length - 1];
        // 存在未读信件时为真 - > 粗略预览和橙色点。
        const unread = tag.unread[f.id] > 0;
        // 底线的正数: 底线下没有线条( 仅次于此)iOS ) 样式)
        const lastRow = i === friends.length - 1;
        // PopIn 延迟 i * * 50: 以上一行之后每行显示50米( 递归效应)。
        // { 按下 } { : 手指向下 : 浅灰色 (# E5E5EA)。
        return ( // 绘制此聊天行
          <PopIn key={f.id} delay={i * 50}>
            <Pressable
              onPress={() => { // 点击:
                buzz("select"); // 小振动
                open(f.id); // 打开此聊天
              }}
              accessibilityLabel={"Open chat with " + f.ownerName} // 此行的屏幕阅读器单词
              style={({ pressed }) => [styles.row, pressed ? styles.rowPressed : null]} // 按下灰色时按下
            >
              {/* 照片左边的未读点位于照片左侧, iOS 信息。
                  读取时, 相同大小的空框会保持照片排队。 */}
              <View style={unread ? styles.dot : styles.noDot} />
              {/* 主人的照片(或首字母),不是狗的照片,不是狗的照片 */}
              <View style={styles.avatar}>
                <OwnerAvatar name={f.ownerName} photo={ownerPhotoOf(tag, f)} size={46} />
              </View>
              {/* 文本列带有单线, 因此行从文本下开始 */}
              <View style={[styles.textBox, lastRow ? null : styles.separator]}>
                <View style={styles.topLine}>
                  <Text style={styles.name} numberOfLines={1}>
                    {f.ownerName}
                    <Text style={styles.dog}>{"  · " + f.name}</Text>
                  </Text>
                  <Text style={styles.time}>{last ? last.time : ""}</Text>
                  <Ionicons name="chevron-forward" size={16} color={theme.chevron} />
                </View>
                <Text style={[styles.preview, unread ? styles.previewUnread : null]} numberOfLines={2}>
                  {preview(last)}
                </Text>
              </View>
            </Pressable>
          </PopIn>
        );
      })}
    </ScrollView>
  );
}

// 性( 类型) (iPhone 信息看起来白色)。
const styles = StyleSheet.create({ // 立即创建所有样式
  page: { flex: 1, backgroundColor: theme.card },
  screen: { paddingTop: topSpace(54), paddingBottom: 30 },
  // 大标题: 34 pt 粗体,左对齐 iOS “大标题”)。
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  // 标题 + “ 添加联系人” 按钮, 在一个行中( 空间间间将它们推向两端)
  titleRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16 },
  // 添加接触表:标题下的浅灰卡
  addCard: { marginHorizontal: 16, marginTop: 10, padding: 14, gap: 10, borderRadius: 12, backgroundColor: theme.background },
  addTitle: { fontSize: 15, fontWeight: "600", color: theme.text },
  addInput: { height: 40, borderRadius: 10, backgroundColor: theme.card, paddingHorizontal: 12, fontSize: 17, color: theme.text, outlineStyle: "none" },
  addButtons: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 18 },
  cancel: { fontSize: 17, color: theme.link },
  addButton: { backgroundColor: theme.tint, borderRadius: 999, paddingHorizontal: 20, height: 36, justifyContent: "center" },
  addButtonText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  // 搜索字段:图标+文本框,在 iOS 灰色填充。 outlineStyle 网络上没有"没有人"隐藏蓝焦点环,我...,我...,我...,我...,我...,我...,我...,我...
  search: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: theme.fill, borderRadius: 10, marginHorizontal: 16, marginTop: 8, paddingHorizontal: 8, height: 36 },
  searchInput: { flex: 1, fontSize: 17, color: theme.text, outlineStyle: "none" },
  // 甲人行, 草 `online` 绿色点被钉在照片角落 周围有白色环,我看看
  avatars: { paddingHorizontal: 12, paddingVertical: 14, gap: 6 },
  avatarItem: { alignItems: "center", width: 72, gap: 6 },
  avatarBig: { width: 60, height: 60, borderRadius: 30 },
  // 贴在车主的阿凡达(右上角、白环)的狗小照片 白环
  dogBadge: { position: "absolute", right: -2, top: -2, width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: "#FFFFFF" },
  online: { position: "absolute", right: 1, bottom: 1, width: 16, height: 16, borderRadius: 8, backgroundColor: theme.successLight, borderWidth: 3, borderColor: theme.card },
  avatarName: { fontSize: 12, color: theme.muted },
  empty: { fontSize: 17, color: theme.muted, textAlign: "center", marginTop: 30 },
  // 聊天排队 rowPressed = the iOS 触摸时显示灰色亮点。
  row: { flexDirection: "row", alignItems: "center", paddingLeft: 4 },
  rowPressed: { backgroundColor: "#E5E5EA" },
  // 未读点( 橙色, 应用程序的色) 和聊天时使用的空位。 都宽 12 个。
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: theme.tint, marginHorizontal: 1 },
  noDot: { width: 12 },
  avatar: { width: 46, height: 46, borderRadius: 23, marginHorizontal: 10 },
  // 文字栏: 弹性 1 = 占行的其余部分。
  textBox: { flex: 1, paddingVertical: 10, paddingRight: 16, gap: 2 },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator },
  // 单行中命名+时间+切分仪。 flexShrink 名字上写着"...", 时间可以看得见。
  topLine: { flexDirection: "row", alignItems: "center", gap: 6 },
  name: { flex: 1, flexShrink: 1, fontSize: 17, fontWeight: "600", color: theme.text },
  dog: { fontSize: 15, fontWeight: "normal", color: theme.muted },
  time: { flexShrink: 0, fontSize: 15, color: theme.muted },
  // 最后一条消息:灰色 15 pt,最多两行。 previewUnread 当有新事物时, 添加到顶部。
  preview: { fontSize: 15, color: theme.muted },
  previewUnread: { color: theme.text },
});
