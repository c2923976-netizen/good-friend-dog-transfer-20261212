// screens/SettingsScreen.js — My Dog 样式中的设置, 设置 iOS:
//   苹果的设置应用: 大标题, 顶端的配置文件卡, 分类列表,
//     细色的折叠图标、灰色值、切入式、 iOS 开关
//   使用一排,将它转成一排,在手指上时,它会闪亮灰色(就像真的 iPhone 列表), 和 列表, ), 列表, 和, 列表,
//     而不是行缩缩
//
// 这闪闪闪的
//   A 回到 My Dog“链接”和大“设置”标题,然后将白卡分组(2026年12月的团队请求::): : : : :
//   设置为应用程序、 狗牌硬件及其连接的设置 : 、 和
//   - 账户卡(账户屏幕:姓名、电话、电子邮件和我的狗),
//   - " DOG " 号 TAG:狗牌 ID, 显示的光, 电池, 板链接( ESP32 或虚拟) 狗牌演示, 狗牌
//   - 萨利: Node-RED 连接( 地址, “ 我”, 连接/ 断开),
//   - 振动开关,版本,
//   - 测试:两个假通知的演示按钮,我猜是的,我
//
// 使用者怎么到这里的
//   My Dog 选项卡,右上方的齿轮(), 上面的navigation.navigate(“定居”)))
//   开着它, My Dog, 如此 navigation.goBack(b) 返回那里。
//
// 数据变化/变化和变化
//   读取虚拟狗牌( ) (W) )data/tagSimulator.js:所有者姓名、所选狗名、标记号、模式、电池、服务器。
//   更改 connectServer / disconnectServer 和两个演示函数; 振动 Haptics.js.
//
// 主要选举(用方字)
//   - 屏幕组件:返回布局( JSX)的函数。
//   - 导航:让我们回去或者打开账户屏幕。
//   - 国家()useState:记得诸如“添加狗形式是否打开”之类的东西。
//   - 签署狗牌:一份国家标记副本,由 onTagChange.
//   - 压缩样式函数: 样式={({ 按下} } = >...} 给手指以不同的外观
//     向下(灰色行背景或淡化链接)。
//   - 样式示: 外观在 `styles` 底部。

// useRef = 保持一个在不引起一个数值的情况下在不引起一个数值的情况下在重新抽签中存活的值(用于开关动画) = = 用于开关动画
import { useEffect, useRef, useState } from "react"; // 反应钩钩:在绘制后运行代码, 保存值, 记住状态NameNameName
// 动动= React Native平滑移动工具( 开关 knob 滑动)
import { Animated, Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 屏幕内嵌的构件
import { Ionicons } from "@expo/vector-icons"; // 现成图标(先锋、云、灯泡...)
// 虚拟狗牌:读读它,听它, 以及屏幕可调用的函数
import { getTag, onTagChange, friendMeetsLucky, friendGoesLost, connectServer, disconnectServer, activeDog, joinAsNewUser } from "../data/tagSimulator"; // 此屏幕使用的标记函数
// 每一个可以聊天(在服务器区域“我”)和四个标记模式(名称+光色)的人均可以聊天(在服务器区域中为“我”)
import { CHAT_PEOPLE, chatPerson, TAG_MODES } from "../data/mock"; // 个人列表、 查找助手、 四个标记模式
// USE_REAL_TAG = 设置ESP32 董事会地址+密钥时为真。env.local
import { USE_REAL_TAG } from "../services/tagService"; // 真实/假:真的ESP32董事会连接吗?!!
import OwnerAvatar from "../components/OwnerAvatar"; // 整张图片: 业主的照片或首字母
// 后按钮 = iOS "‹ My Dog"左上方的链接
import BackButton from "../components/BackButton"; // 蓝色后后端链接组件
// 嗡嗡声=手机短短振动(网络上没有) 声= 手机上短振动(网络上没有)
import { buzz, setVibrations, vibrationsOn } from "../components/Haptics"; // 振动、开/关开开开关开关振动、读开/关
// 应用程序共享 iOS 颜色(theme.tint 是橙色口音, theme.link 会 iOS 蓝蓝)蓝蓝色蓝色蓝色
import { theme, topSpace } from "../theme"; // 整个应用程序的共享颜色

// 苹果在它自己的设置应用程序中使用的颜色, 保存在一个对象中, 以便更容易重新使用。
// 大部分来自 theme.js,所以这个屏幕与应用程序的其余部分相匹配。
import { FIXED_SERVER } from "../services/server";

const IOS = { // 用于保持此屏幕颜色的一个对象
  bg: theme.background, // iOS 组合背景( 浅灰色)( 淡灰色)( 淡
  card: theme.card, // 白白组白组白
  label: theme.text, // 黑文字文字
  gray: theme.muted, // 灰色值和提示
  separator: theme.separator, // 行之间线条线
  blue: theme.link, // iOS 蓝色: 仅用于文本链接( 后、 编辑、 完成、 取消)
  tint: theme.tint, // 程序所用的橙色口口口口: 勾勾, 添加狗, 填充添加按钮
  green: "#34C759", // iOS 系统绿色:打开开关时开关
  highlight: "#E5E5EA", // 灰色一行旋转,然后按下
};

// iOS 开关,像系统一样抽动 脂肪51×31片, 系统开关绿,
// 横穿幻灯片的白色空格(动画、W- 移动规则)
// 方案:价值(出/出) onChange 标签(屏幕阅读器):
function IosSwitch({ value, onChange, label }) { // 小型组件: iOS 打开/关闭开关/关闭开关
  // x 是一个移动数字: 0 = 关闭, 1 = 开。 useRef 保持原样 保持不变保持 Animated.Value 横跨重新草原。
  const x = useRef(new Animated.Value(value ? 1 : 0)).current; // 开始于 1 时, 0 时关闭;. put = 值本身
  // 每次每次 `value` 变化(结尾处的[值]),春季x 0 或 1。
  // useNativeDriver:假的,因此动画也在网上工作。
  useEffect(() => { // 绘制开关后运行下面的代码
    Animated.spring(x, { toValue: value ? 1 : 0, friction: 7, tension: 140, useNativeDriver: false }).start(); // x 向 1 (on) 或 0 (off) 的弹簧移动
  }, [value]); // 仅在值变化时才重新运行
  // 将 x (0. 1. 1) 内插转换成我们可以绘制的东西: knob 的位置 (2. 22)
  // 和音轨颜色(灰色. green), 所以两者都与 x 一起移动。
  const knobX = x.interpolate({ inputRange: [0, 1], outputRange: [2, 22] }); // 2 px( 关闭) 到 22 px( 关闭) 的 knob 幻灯片
  const track = x.interpolate({ inputRange: [0, 1], outputRange: ["#E9E9EA", IOS.green] }); // 音轨颜色从灰色淡化为绿色
  // 调试会将相反值 (! value) 发送到父值; 父值将其保存在狗牌中。
  return ( // 开关长什么样
    <Pressable onPress={() => onChange(!value)} accessibilityRole="switch" accessibilityState={{ checked: value }} accessibilityLabel={label}>
      <Animated.View style={[styles.switchTrack, { backgroundColor: track }]}>
        <Animated.View style={[styles.switchKnob, { transform: [{ translateX: knobX }] }]} />
      </Animated.View>
    </Pressable>
  );
}

// 灰色的“ 压抑” 看上去与每个可调适的行相同 :
// ({ 按下 } ) = >. 被按下调用 ; 而手指在下方 `pressed` 确实如此。
const rowHighlight = ({ pressed }) => (pressed ? styles.pressed : null); // 样式样式函数: 仅按住时为灰色
// 淡化的“ 压住” 寻找小文本链接( 编辑 / Done/ 取消): 0. 3 透明, 如 iOS.
const linkFade = ({ pressed }) => ({ opacity: pressed ? 0.3 : 1 }); // 样式样式函数:按下时淡化

// 组合列表的一行: 折叠图标 / 标签 / 值/ 控 / 切换
// Props: 图标 + 颜色 (小方)、 标签、 值 (右边灰色文字)
// 任何额外的事情, 玉米, e.g. 开关)) onPress (使行可以应用),最后(在它下面没有行)。
function Row({ icon, color, label, value, right, onPress, last }) { // 设置组的一行内容
  // 以一行的外观, 存储在一个变量中, 这样我们就可以在下面使用它两次。
  // `value ? <Text/> : null` = 仅在存在一个时绘制灰色值;前置(,)相同。
  const body = ( // 将行的绘图保存在变量中
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: color }]}>
        <Ionicons name={icon} size={18} color="#FFFFFF" />
      </View>
      <View style={[styles.rowRight, last ? null : styles.separator]}>
        <Text style={styles.label}>{label}</Text>
        {value ? <Text style={styles.value}>{value}</Text> : null}
        {right}
        {onPress ? <Ionicons name="chevron-forward" size={17} color={theme.chevron} /> : null}
      </View>
    </View>
  );
  // 无 无 onPress:一整行(无可开动)。否则,它就被折成灰色的可加印件
  // 紧紧地按下,手指触摸时,用小“选择”振动。
  if (!onPress) return body; // 空无可调用: 显示平直行
  return ( // 使整行都可适用
    <Pressable onPress={onPress} onPressIn={() => buzz("select")} accessibilityLabel={label} style={rowHighlight}>
      {body}
    </Pressable>
  );
}

// 每个服务器状态的外观相似: 单词 + dot 颜色 ()iOS 绿/橙/红/灰) ) 绿/橙/红/灰)
const SERVER_LOOK = { // 查询表格:状态名称 - > 单词+颜色
  online: { text: "Connected", color: "#34C759" }, // 服务器应答: 绿色
  connecting: { text: "Connecting…", color: "#FF9500" }, // 等待答复:橙色
  offline: { text: "Not reachable", color: "#FF3B30" }, // 服务器没有回答: 红色
  off: { text: "Off (demo chats)", color: "#8E8E93" }, // 服务器关闭关闭: 灰色
};

// 连接到这通电话 Node-RED 膝上型计算机上的服务器,这样所有者就可以真正聊天了。
// 地址和“ 我 ” 是保存在这里的草稿; 连接将它们发送到标记( I ) (T) 上connectServer).
// Props: 狗牌( 现场虚拟狗牌)。
function ServerSection({ tag }) { // 观察员集团的组成部分
  const s = tag.server; // s = 标记服务器的短名
  // 草稿: 按下连接前键入/ 选择的草稿
  const [url, setUrl] = useState(s.url); // 草稿草稿地址,从保存的地址开始
  const [me, setMe] = useState(s.me); // 人id 的“我”
  const look = SERVER_LOOK[s.status]; // 单词+当前状态的颜色
  const on = s.status !== "off"; // 除非服务器被关闭
  // REAL USERS: join as a new person with my own name (Node-RED gives me a new id)
  const [myName, setMyName] = useState(""); // the name I type
  const [myDogName, setMyDogName] = useState(""); // my dog's name
  const [joining, setJoining] = useState(false); // true while waiting for the server
  async function join() { // Join button
    setJoining(true);
    const ok = await joinAsNewUser(on ? s.url : url, myName, myDogName); // the connected address, or the typed one
    setJoining(false);
    if (ok) { setMyName(""); setMyDogName(""); }
  }
  const meJoined = chatPerson(s.me) && chatPerson(s.me).joined ? chatPerson(s.me) : null; // I joined with my own name
  // 选择手机是谁 如果已经连接了 立刻联系到那个人 来
  function pickMe(id) { // 当人行被窃听时呼叫
    setMe(id); // 记住新选择新选择
    try { globalThis.localStorage?.removeItem("gfd-user"); } catch {} // REAL USERS: a team row replaces the joined identity after a reload too
    if (on) connectServer(s.url, id); // 已经连接过吗? recontact 身份已重新连接
  }
  // 应用程序现已打开的其他所有者姓名()e.g阳 阳 ) )???????
  const onlineNames = s.online.map((id) => (chatPerson(id) ? chatPerson(id).ownerName : "?")).join(", "); // ids - > 所有人名,与逗号相连接
  if (tag.chatProfile) {
    return (
      <View>
        <View style={styles.groupHead}><Text style={styles.groupTitle}>CHAT PROFILE</Text></View>
        <View style={styles.group}>
          <Row icon="person" color={IOS.tint} label={tag.chatProfile.name} value={tag.chatProfile.dog} />
          <Row icon="cloud" color="#5856D6" label="Server" value={look.text} />
          <Pressable accessibilityRole="button" onPress={disconnectServer} style={rowHighlight}>
            <View style={styles.actionRow}><Text style={[styles.actionText, {color:theme.danger}]}>Sign out</Text></View>
          </Pressable>
        </View>
        <Text style={styles.foot}>{s.url}{onlineNames ? "\nOnline now: " + onlineNames : ""}</Text>
      </View>
    );
  }
  return ( // 绘制 ERVER 区域
    <View>
      <View style={styles.groupHead}>
        <Text style={styles.groupTitle}>SERVER</Text>
      </View>
      <View style={styles.group}>
        {/* 状态行: 彩色点+字词,例如 iOS 连接 Wi-Fi 设置设置 */}
        <Row
          icon="cloud"
          color="#5856D6"
          label="Server"
          right={ // 右侧右侧:一个彩色点+状态单词
            <View style={styles.statusBox}>
              <View style={[styles.statusDot, { backgroundColor: look.color }]} />
              <Text style={styles.value}>{look.text}</Text>
            </View>
          }
        />
        {/* 地址:膝上型计算机的 IPv4 地址+:1880 (膝上型计算机的配置显示 IPv4) */}
        <View style={styles.row}>
          <View style={[styles.rowRight, styles.separator, styles.noIcon]}>
            <Text style={styles.fieldLabel}>Address</Text>
            <TextInput
              editable={!FIXED_SERVER}
              value={FIXED_SERVER || url} // 显示草稿地址
              onChangeText={setUrl} // 每次键键每按键都更新草稿
              placeholder="192.168.1.20:1880"
              placeholderTextColor="#C7C7CC"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              style={styles.fieldInput}
              accessibilityLabel="Server address"
            />
          </View>
        </View>
        {/* 每个人和他们的狗都是主人,我叫它"狗"",我叫"狗"CHAT_PEOPLE 内 mock.js) */}
        {CHAT_PEOPLE.map((p) => ( // 每人可适用一行 每人 每人
          <Pressable key={p.id} onPress={() => pickMe(p.id)} onPressIn={() => buzz("select")} accessibilityLabel={"I am " + p.ownerName} style={rowHighlight}>
            <View style={styles.dogRow}>
              <Image source={p.photo} style={styles.personPhoto} />
              <View style={[styles.personRight, styles.separator]}>
                <Text style={styles.label} numberOfLines={1}>
                  {p.ownerName}
                  <Text style={styles.value}>{"  · " + p.name}</Text>
                </Text>
                {(on ? s.me : me) === p.id ? <Ionicons name="checkmark" size={22} color={IOS.tint} /> : null}
              </View>
            </View>
          </Pressable>
        ))}
        {/* REAL USERS: the person I joined as (shown with a tick, like the team rows above) */}
        {meJoined ? (
          <View style={styles.dogRow}>
            <Image source={meJoined.photo} style={styles.personPhoto} />
            <View style={[styles.personRight, styles.separator]}>
              <Text style={styles.label} numberOfLines={1}>
                {meJoined.ownerName}
                <Text style={styles.value}>{"  · " + meJoined.name}</Text>
              </Text>
              <Ionicons name="checkmark" size={22} color={IOS.tint} />
            </View>
          </View>
        ) : null}
        {/* REAL USERS: or join as a new person: my name + my dog's name */}
        <View style={styles.row}>
          <View style={[styles.rowRight, styles.separator, styles.noIcon]}>
            <Text style={styles.fieldLabel}>My name</Text>
            <TextInput value={myName} onChangeText={setMyName} placeholder="e.g. Sara" placeholderTextColor="#C7C7CC" style={styles.fieldInput} accessibilityLabel="My name" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={[styles.rowRight, styles.separator, styles.noIcon]}>
            <Text style={styles.fieldLabel}>My dog</Text>
            <TextInput value={myDogName} onChangeText={setMyDogName} placeholder="e.g. Pepper" placeholderTextColor="#C7C7CC" style={styles.fieldInput} accessibilityLabel="My dog's name" />
          </View>
        </View>
        <Pressable onPress={join} onPressIn={() => buzz("light")} disabled={joining || myName.trim() === ""} accessibilityLabel="Join the chat with my name" style={rowHighlight}>
          <View style={styles.actionRow}>
            <Text style={[styles.actionText, myName.trim() === "" ? { color: "#C7C7CC" } : null]}>{joining ? "Joining…" : "Join as new user"}</Text>
          </View>
        </Pressable>
        {/* 连接(蓝色,像 iOS 断开( red) 断开 */}
        <Pressable
          onPress={() => (on ? disconnectServer() : connectServer(url, me))} // 连接连接? 断开; 其它方式连接草稿
          onPressIn={() => buzz("light")} // 手指触摸时的小振动 冰
          accessibilityLabel={on ? "Disconnect from the server" : "Connect to the server"} // 屏幕阅读器字词匹配按钮
          style={rowHighlight}
        >
          <View style={styles.actionRow}>
            <Text style={[styles.actionText, on ? { color: theme.danger } : null]}>{on ? "Disconnect" : "Connect"}</Text>
          </View>
        </Pressable>
      </View>
      {/* 组( 组) 下的灰色脚注iOS 样式:谁在网上,或如何启动服务器 */}
      <Text style={styles.foot}>
        {s.status === "online" // 连接: 谈论谁在网上
          ? onlineNames !== "" // 网上还有谁吗?????
            ? "Online now: " + onlineNames // 5: 列出他们的名字
            : "Connected. Open the app on a second phone as another owner to chat." // 尚未为人: 解释如何测试
          : "On the laptop: server folder → npm start. Phones must be on the same Wi-Fi as the laptop."}
      </Text>
    </View>
  );
}

// 屏幕本身; { 导航} 来自于反应导航。
export default function SettingsScreen({ navigation }) { // 屏幕,导出为,导出为 App.js 能够使用
  // 订阅虚拟狗牌:一份状态副本, 以及狗牌调用 setTag 每一变化
  // (useEffect 以 [ ] = 做一次, 当屏幕显示时)Name
  const [tag, setTag] = useState(getTag()); // 狗牌副本, 保存在状态
  useEffect(() => { // 屏幕打开时:
    onTagChange(setTag); // 狗牌电话 setTag 每一变化的变动
  }, []); // [ ] = 仅运行一次
  // 当电池组在 {{} (用于红空电池图标) 下时为真实
  const low = tag.battery < 10;
  // 程序(其狗牌是描述在 TAG)
  const dog = activeDog(tag);
  // 狗牌现在显示什么: 模式的名称和光颜色( )TAG_MODES 内 mock.js)
  const modeNow = TAG_MODES.find((m) => m.id === tag.mode) || TAG_MODES[0]; // 查找当前模式;, = 返回到第一个模式
  // / 关闭的振动( APP组)。 保持状态, 开关重拖; 重拖; 关闭 Haptics.js 用于 muzz () 的提醒。
  const [vibrate, setVibrate] = useState(vibrationsOn()); // 开始时打开/关闭保存值
  function changeVibrate(on) { // 以真实或假的开关,的开关所召的开关所应答的,
    setVibrations(on); // 线对 Haptics.js,所以每个嗡嗡声都服从
    setVibrate(on); // 更新状态, 切换重拖草
    if (on) buzz("success"); // 转过身去时 有点"有用"的嗡嗡声
  }

  // 版面布局:一个滚动页面,背链接、标题和若干白组
  return ( // 绘制整个屏幕
    <ScrollView style={styles.page} contentContainerStyle={styles.screen}>
      {/* iOS 图标:蓝色后向链接 () 花goBack = 关闭屏幕,显示屏幕下的屏幕)。
          后按钮已经说"回到"""""""回到"回到"回到""" My Dog"到屏幕阅读器。 */}
      <BackButton label="My Dog" onPress={() => navigation.goBack()} />
      <Text style={styles.title}>Settings</Text>

      {/* 您的账户( 如苹果账户) : 您自己的名、 电话、 电子邮件 { 账户屏幕 */}
      {/* `ownerName || "Your name"` 显示尚未输入名称的占位符 */}
      {/* 白色组别保持不变; 只有内部的行在按下时会变成灰色。 */}
      <View style={styles.group}>
        <Pressable onPress={() => navigation.navigate("Account")} onPressIn={() => buzz("light")} accessibilityLabel="Your account" style={rowHighlight}>
          <View style={styles.profile}>
            <OwnerAvatar name={tag.profile.ownerName} photo={tag.profile.ownerPhoto} size={60} />
            <View style={styles.flex}>
              <Text style={styles.name}>{tag.profile.ownerName || "Your name"}</Text>
              <Text style={styles.sub} numberOfLines={1}>
                Account, my dogs
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={theme.chevron} />
          </View>
        </Pressable>
      </View>

      {/* (MYDOGS 移至账户屏幕, 2026年12月: 设置仅为应用程序设置, 狗牌硬件)Name
          和它的连接。“ 狗相遇” / “ 软狗” 开关被提前移除了: 每个警告显示 */}

      {/* TAG:狗项圈上的硬件。它是什么,它显示什么,它的电池, 以及它是如何被应用的。 */}
      <View>
        <View style={styles.groupHead}>
          <Text style={styles.groupTitle}>{dog.name.toUpperCase()}'S TAG</Text>
        </View>
        <View style={styles.group}>
          <Row icon="pricetag" color="#FF9500" label="Tag ID" value={tag.tagId} />
          {/* 标记现在显示的光光现在显示狗牌显示为:狗牌颜色 + 模式名称( 只读; 更改时) 的点 My Dog) */}
          <Row
            icon="bulb"
            color={modeNow.led} // 方形颜色 = 标记的光颜色
            label="Light"
            right={ // 右侧的 dot + 模式名称
              <View style={styles.statusBox}>
                <View style={[styles.statusDot, { backgroundColor: modeNow.led }]} />
                <Text style={styles.value}>{modeNow.label}</Text>
              </View>
            }
          />
          {/* 狗牌报告级别( 只读; 狗牌演示有低电池测试) */}
          <Row
            icon={low ? "battery-dead" : tag.battery < 50 ? "battery-half" : "battery-full"} // 空、 半或完整电池图图标
            color={low ? "#FF3B30" : "#34C759"} // 红色低时,绿色绿色
            label="Battery"
            value={tag.battery + "%"} // + "%" 将80变成 "80"
          />
          {/* 应用程序是如何与狗牌交谈的: 真正的ESP32 版板( 其地址+键在 )。env.local, USE_REAL_TAG)
              或虚拟狗牌 data/tagSimulator.js (dmo) 任 (mo) */}
          {/* Board: "ESP32 · online" when the real tag reports through the Node-RED server (tag.hardware) */}
          <Row icon="hardware-chip" color="#30B0C7" label="Board" value={tag.hardware.online ? "ESP32 · online" : tag.server.status !== "off" ? "ESP32 · not connected" : USE_REAL_TAG ? "ESP32 board" : "Virtual tag"} last />
        </View>
        <Text style={styles.foot}>
          {USE_REAL_TAG // 棋盘/虚拟狗牌的注释不同
            ? "Mode changes are sent to the board on the same Wi-Fi." // 链接的 版面
            : "No board set up: the app uses a virtual tag. Add the board's address to .env.local to link it."}
        </Text>
      </View>

      {/* 续:::::::::::::::::: Node-RED 膝上型计算机上的服务器(电话之间的真聊天, 董事会的标记模式) */}
      <ServerSection tag={tag} />

      {/* APP: 应用程序本身的设置 */}
      <View>
        <View style={styles.groupHead}>
          <Text style={styles.groupTitle}>APP</Text>
        </View>
        <View style={styles.group}>
          {/* 振振度: iOS 打开或关闭应用程序中的每个按键都打开或关闭( 上IosSwitch上) */}
          <Row icon="phone-portrait" color="#FF2D55" label="Vibrations" right={<IosSwitch value={vibrate} onChange={changeVibrate} label="Vibrations" />} />
          {/* 版本来自 app.json (案文) */}
          <Row icon="information-circle" color="#8E8E93" label="Version" value="1.0.0" last />
        </View>
      </View>

      {/* 测试:演示按钮,这样团队就可以在没有第二通电话的情况下显示通知 */}
      <View>
        <View style={styles.groupHead}>
          <Text style={styles.groupTitle}>TESTING</Text>
        </View>
        <View style={styles.group}>
          {/* 手机收到通知 手机收到通知 */}
          <Row icon="notifications" color="#FF3B30" label="Test notification" onPress={friendMeetsLucky} />
          {/* 手机收到警报 手机收到警报 */}
          <Row icon="alert" color="#FF3B30" label="Test lost alert" onPress={friendGoesLost} last />
        </View>
      </View>
    </ScrollView>
  );
}

// 屏幕的外观 StyleSheet.create 让 JSX 使用样式={ 、styles.name}.
const styles = StyleSheet.create({ // 立即创建所有样式
  // 页面、标题、白组(后链接由 BackButton 绘制)Name
  page: { flex: 1, backgroundColor: IOS.bg },
  screen: { paddingHorizontal: 16, paddingTop: topSpace(50), paddingBottom: 30, gap: 20 },
  // 大标题: 34 粗体,左对齐()iOS负边距拉近后端连接。
  title: { fontSize: 34, fontWeight: "bold", color: IOS.label, marginTop: -12, marginBottom: -6 },
  // 白色组: 圆形12, 无阴影; 溢出“ 隐藏” 使灰色按键在角中保持亮点。
  group: { backgroundColor: IOS.card, borderRadius: 12, overflow: "hidden" },
  // 灰色 指在手指上时 圆形可吃的一行转
  pressed: { backgroundColor: IOS.highlight },
  profile: { flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 16, paddingVertical: 12 },
  flex: { flex: 1 },
  name: { fontSize: 22, fontWeight: "600", color: IOS.label },
  sub: { fontSize: 14, color: IOS.gray, marginTop: 2 },
  // 一行:左边图标方形,右边其余(标签、价值、切分),右侧有细线
  row: { flexDirection: "row", alignItems: "center", paddingLeft: 16 },
  icon: { width: 29, height: 29, borderRadius: 7, alignItems: "center", justifyContent: "center", marginRight: 14 },
  rowRight: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44, paddingRight: 16 },
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: IOS.separator },
  label: { flex: 1, fontSize: 17, color: IOS.label },
  // iOS 开关: 51 × 31 片片, 带有 27 px 白白点( 点的阴影是真影的一部分) iOS 交换机) ) ) Name Name
  switchTrack: { width: 51, height: 31, borderRadius: 16, justifyContent: "center" },
  switchKnob: {
    width: 27,
    height: 27,
    borderRadius: 14,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOpacity: 0.2,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 2 },
  },
  value: { fontSize: 17, color: IOS.gray },
  // 标题、狗排、 "+添加狗"行和添加表格
  // 部分标题:13页,灰色,首都()iOS)
  groupHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 16, marginBottom: 6 },
  groupTitle: { fontSize: 13, color: IOS.gray, letterSpacing: 0.2 },
  groupLink: { fontSize: 15, color: IOS.blue },
  dogRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 16 },
  dogPhoto: { width: 44, height: 44, borderRadius: 22 },
  dogRight: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 64, paddingRight: 16 },
  dogName: { fontSize: 17, fontWeight: "600", color: IOS.label },
  dogSub: { fontSize: 13, color: IOS.gray, marginTop: 1 },
  addRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 26, minHeight: 50 },
  addText: { fontSize: 17, color: IOS.tint },
  addForm: { padding: 16, gap: 10 },
  // 窗体中的文字框: iOS 灰灰填灰,半径 10, 灰灰填灰填灰, 半
  addInput: { height: 42, borderRadius: 10, backgroundColor: IOS.bg, paddingHorizontal: 12, fontSize: 17, color: IOS.label, outlineStyle: "none" },
  addButtons: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 18 },
  cancel: { fontSize: 17, color: IOS.blue },
  // 填满橙色胶囊(应用程序的色; 缩到 0.4, 名称为空)
  addButton: { backgroundColor: IOS.tint, borderRadius: 999, paddingHorizontal: 20, height: 36, justifyContent: "center" },
  addButtonOff: { opacity: 0.4 },
  addButtonText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
  // 观察科
  statusBox: { flexDirection: "row", alignItems: "center", gap: 6 },
  statusDot: { width: 9, height: 9, borderRadius: 5 },
  noIcon: { marginLeft: 0 },
  fieldLabel: { width: 80, flexShrink: 0, fontSize: 17, color: IOS.label },
  // minWidth 0 允许在框内放一个长的地址滚动; outlineStyle 网络焦点环隐藏着"没有人"
  fieldInput: { flex: 1, minWidth: 0, fontSize: 17, color: IOS.label, textAlign: "right", paddingVertical: 10, outlineStyle: "none" },
  personPhoto: { width: 32, height: 32, borderRadius: 16 },
  personRight: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 48, paddingRight: 16 },
  actionRow: { minHeight: 46, justifyContent: "center", paddingHorizontal: 16 },
  actionText: { fontSize: 17, color: IOS.blue },
  foot: { fontSize: 13, color: IOS.gray, paddingHorizontal: 16, marginTop: 6 },
});
