// App.js — Good Friend Dog (组3)第二版 5个标签,其中3个里面有堆 (W6S1, E4)
//
// 导航图图
//   My Dog     我的DogHome 编辑文件,我的DogHome 迷失,我的DogHome ~ 画廊 {id }
//   朋友:朋友名单 朋友 朋友 细节 id * 艺廊 * id * 朋友 朋友
//   录音: 塔普·哈姆里·杜格·里特 {id, {d interactionId }
//   消息: 消息列表( 聊天, 像送信者一样) { 聊天 { id }
//   报到:一个屏幕
//
// 此文件要用于什么: App 是主组件。 index.js 开始,每屏幕
// 应用软件的内侧显示。决定:,我决定:,我决定:
//   1. 先显示欢迎( splash) 屏幕, 再显示真正的应用程序; : : : :
//   2. 底部的5个标签,每个标签内可打开哪些屏幕;
//   3. 在每个屏幕上贴上通知横幅,以滑落;
//   4. 信件标签上未读信件的红色编号(baco)。
//
// 给初学者的要点：
// - “组件”是指其名称以大写字母开头并返回
//   以JSX书写的绘图(JSX)画(JSX)(JSX)画(JSHTML- 类似标签的标签,例如 <_##########Tab.Screen ... />).
// - “属性”是指您给其狗牌中一个组件的值,比如设置:,你应该知道, 你
//   欢迎光临欢迎 onDone{...} / > 给欢迎Screen一个叫做 propen 的道具 onDone.
//   数据通过道具向下下传入数据;函数道具(“回召”)让孩子告诉
//   父(父)知道发生了一些事情(活动会起伏)。
// - “国家”(“国家”)(“国家”);, useState是一个值,一个元素的元素在重新绘制之间会记住。当您更改它时
//   与“ 设置... ” 函数相配合, 反应会再次用新值来绘制组件。
// - "useEffect() = > {...}, []" 运行过某种代码一次, 位于组件首出现后。
// - 导航:“塔布导航器”是底部的标签栏。“塔克导航器”是,
//   在一个标签内放上屏幕: 打开屏幕, 屏幕放上, 后退取下来。

// React导航库的导航构件:默导航库
//   导航容器: 包绑所有导航并记录屏幕打开的跟踪
//   createNavigationContainerRef: 从屏幕外导航的“手”
//   getFocusedRouteNameFromRoute:告诉 标签页码中打开的屏幕
import { NavigationContainer, createNavigationContainerRef, getFocusedRouteNameFromRoute } from "@react-navigation/native";
// 屏幕导航器堆叠式导航器( 每标签页一)
import { createNativeStackNavigator } from "@react-navigation/native-stack";
// 应用程序底端的制表栏下的制表栏
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
// 一组现成的图标(掌、人、聊天泡泡...),
import { Ionicons } from "@expo/vector-icons";
// 反应“ hooks ” : useState = 记住一个值, = 记住一个值, useEffect = 显示组件时运行代码
import { useEffect, useState } from "react";
// StyleSheet.hairlineWidth = 屏幕可以绘制的最薄线( 用于标签栏的顶线)
import { Alert, StyleSheet } from "react-native";
// 虚拟狗狗牌:, 好吃的, 好吃的 getTag(现在读), onTagChange(要求了解每项变化
import { activeDog, applyNfcLost, applyNfcMeeting, getTag, onTagChange, scanNfcTag } from "./data/tagSimulator";
import { postNfcScan } from "./services/server";
// NFC sticker: read "?tag=GFD-..." from the web link the sticker opened (services/nfcLink.js)
import { readNfcTag, listenForNfcTags } from "./services/nfcLink";
// 手机顶端的栏( 时, 电池, 电池) : 让我们选择暗或光文字
import { StatusBar } from "expo-status-bar";
// 测量“安全区”(实际电话中由Notch/状态栏占用的空间)
import { SafeAreaProvider } from "react-native-safe-area-context";
// 我们自己的组件: 在宽广的网络窗口上 它在 iPhone 图片
import PhoneFrame from "./components/PhoneFrame";

// 应用程序的每个屏幕。 屏幕中的每个文件/ 输出一个屏幕组件。
import MyDogScreen from "./screens/MyDogScreen"; // My Dog 主页主页
import EditProfileScreen from "./screens/EditProfileScreen"; // 编辑狗的配置文件 +同步
import LostScreen from "./screens/LostScreen"; // "我的黑狗不见了"页面
import FriendsListScreen from "./screens/FriendsListScreen"; // 友狗列表
import FriendDetailScreen from "./screens/FriendDetailScreen"; // 朋友的页面
import TapScreen from "./screens/TapScreen"; // 扫描标记
import DogResultScreen from "./screens/DogResultScreen"; // 扫描结果
import ChatScreen from "./screens/ChatScreen"; // 与所有者进行一次聊天
import CheckInsScreen from "./screens/CheckInsScreen"; // 步行和兽医看病
import LiveMapScreen from "./screens/LiveMapScreen"; // LiveMapScreen.web.js 网上
import DemoLoginScreen from "./screens/DemoLoginScreen";
import WelcomeScreen from "./screens/WelcomeScreen"; // 启动时启动屏幕
import TipsScreen from "./screens/TipsScreen"; // 搜索时的狗提示
import SettingsScreen from "./screens/SettingsScreen"; // 应用程序、标记和服务器设置
import AccountScreen from "./screens/AccountScreen"; // 房主账户+我的狗
import MessagesScreen from "./screens/MessagesScreen"; // 聊天列表
import GalleryScreen from "./screens/GalleryScreen"; // 一条狗的相光网
// 从上向下幻灯片的通知( 通知)e.g"幸运的相遇可可") 鸡尾酒 鸡
import AlertBanner from "./components/AlertBanner";

// 做标签导航员 Tab.Navigator 是一个横线, 每一个 Tab.Screen 是一个标签。
const Tab = createBottomTabNavigator();

// 让通知横幅( 标签栏外) 打开朋友的页面
// 为什么: 普通屏幕得到 `navigation` 免费的,但旗子不是屏幕, 而不是屏幕, 树枝,
// 所以它需要这个“ ref”( 与下面的导航容器连接的控点)。
const navigationRef = createNavigationContainerRef();

// Tab 图标( 标签栏图标( 离子; 未选中标签时“ 外线 ” )
// 对象: 标签名 图标名称。 带有空格或破折线的名称需要引号( )My Dog").
const TAB_ICONS = {
  "My Dog": "paw", // 一只爪子给狗自己买单
  Friends: "people", // 朋友名单中的人
  Tap: "radio", // 扫描标记的无线电无线电波
  Messages: "chatbubbles", // 聊天用语音泡泡
  "Check-ins": "calendar", // 散步和兽医探访日历
};
// 每张标签上有一个有多个屏幕的书架导航器。
// 每堆书架都记得自己的历史, 所以切换标签不会失去你的位置。
const MyDogStack = createNativeStackNavigator(); // 屏幕的堆叠 My Dog 选项卡
const FriendsStack = createNativeStackNavigator(); // 用于 FAF 标签的屏幕堆叠
const TapStack = createNativeStackNavigator(); // 用于 Tap 标签的屏幕堆叠
const MessagesStack = createNativeStackNavigator(); // 信件标签页的屏幕堆列

// 标签栏的外观:标准 iOS 选项卡栏(Dec 2026,团队请求)。
// - backgroundColor #F9F9F9:苹果几乎白条形
// - 上上(上)的发线()StyleSheet.hairlineWidth =屏幕可以绘制的最细的线条)
//   iOS 单单单单词灰色 #C6C6C8"
// - 没有阴影( 高0 开 Android, shadowOpacity 0 开于 iPhone / Web,无圆形或浮动栏
const TAB_BAR = {
  backgroundColor: "#F9F9F9",
  borderTopWidth: StyleSheet.hairlineWidth,
  borderTopColor: "#C6C6C8",
  elevation: 0,
  shadowOpacity: 0,
};
// 标签图标下的单词: 10 pt, 中等重量 (500), 例如 iOS
const TAB_LABEL = { fontSize: 10, fontWeight: "500" };

// 屏幕绘制他们自己的大标题和后键,
// 以至堆叠隐藏其头目的: 木头 headerShown: 虚假 (W6S1, E4)

// 狗牌1: My Dog 编辑配置文件 = 同步、 丢失模式、 虚拟狗牌( 不带硬件的演示)Name
// 返回堆叠的小组件。 每一个 < screen > 都有: :
//   名称: 打开它所用的名称, 花生酱, e.g. navigation.navigate("Lost") ("Lost"),我...,我...,我...
//   组件:要绘制的屏幕组件
// 列表中的第一个屏幕( MyDogHome) 是标签打开时显示的屏幕。
function MyDogTab() { // 排 My Dog 选项卡的堆叠
  return ( // 此标签中的屏幕列表
    <MyDogStack.Navigator screenOptions={{ headerShown: false }}>
      {/* MyDogHome 位居第一, 所以当标签打开时显示的页面 */}
      <MyDogStack.Screen name="MyDogHome" component={MyDogScreen} />
      {/* 敲狗的照片打开 */}
      <MyDogStack.Screen name="EditProfile" component={EditProfileScreen} />
      {/* 当狗被切换到丢失时打开 */}
      <MyDogStack.Screen name="Lost" component={LostScreen} />
      {/* 虚拟狗牌演示 */}
      {/* 步行行走的现场地图 */}
      <MyDogStack.Screen name="LiveMap" component={LiveMapScreen} />
      {/* 狗提示, 从搜索栏中 */}
      <MyDogStack.Screen name="Tips" component={TipsScreen} />
      {/* 右上方的齿轮图标 */}
      <MyDogStack.Screen name="Settings" component={SettingsScreen} />
      {/* 设置中的账户卡 */}
      <MyDogStack.Screen name="Account" component={AccountScreen} />
      {/* 我的狗的照片我狗的照片 */}
      <MyDogStack.Screen name="Gallery" component={GalleryScreen} />
    </MyDogStack.Navigator>
  );
}

// 4:聊天 和朋友的身份证聊天
// (列表用 parms { id } 打开“ 字”, 查特 - 缩写 route.params.id)
function MessagesTab() { // 信件标签牌的堆叠
  return ( // 此标签中的屏幕列表
    <MessagesStack.Navigator screenOptions={{ headerShown: false }}>
      {/* 第一个屏幕:聊天列表列表 */}
      <MessagesStack.Screen name="MessagesList" component={MessagesScreen} />
      {/* 一次公开聊天 */}
      <MessagesStack.Screen name="Chat" component={ChatScreen} />
    </MessagesStack.Navigator>
  );
}

// 标签 2: 列表 详细 详细
// 图片库也在这里列出, 所以朋友的照片在朋友标签中打开
function FriendsTab() { // 朋友标签的堆叠
  return ( // 此标签中的屏幕列表
    <FriendsStack.Navigator screenOptions={{ headerShown: false }}>
      {/* 第一屏幕: 朋友狗列表 */}
      <FriendsStack.Screen name="FriendsList" component={FriendsListScreen} />
      {/* 以 { id } 打开一个朋友的页面 : { */}
      <FriendsStack.Screen name="FriendDetail" component={FriendDetailScreen} />
      {/* 朋友的照片 */}
      <FriendsStack.Screen name="Gallery" component={GalleryScreen} />
    </FriendsStack.Navigator>
  );
}

// Tab 3: 扫描狗牌 结果
function TapTab() { // 挂贴标签的堆叠
  return ( // 此标签中的屏幕列表
    <TapStack.Navigator screenOptions={{ headerShown: false }}>
      {/* 第一个屏幕:扫描仪 */}
      <TapStack.Screen name="TapHome" component={TapScreen} />
      {/* 扫描犬,打开 {id}, 和 {id} 的 interactionId } */}
      <TapStack.Screen name="DogResult" component={DogResultScreen} />
    </TapStack.Navigator>
  );
}

// 屏幕显示, 屏幕现在显示, 屏幕在嵌套导航状态中被发现NameName
// 中:导航“状态”(说明哪个标签和哪个屏幕是打开的)。
// 外:用户正在查看的屏幕名称, e.g. "Lost".
// 为什么 : 标签含有堆叠, 所以州有内部状态( 类似文件夹中的文件夹)。
// state.routes 是屏幕列表, state.index 哪个是打开的。
// 如果屏幕有其自身的内部状态( ) ( ), 则屏幕本身有内部状态 ( )route.state)))函数自号召它,该函数呼唤它自己
// (这叫“递增”)直到它到达最深的屏幕。
function focusedRouteName(state) { // 返回显示屏幕的名称
  const route = state.routes[state.index]; // 此级别打开屏幕
  return route.state ? focusedRouteName(route.state) : route.name; // 如果屏幕有内部屏幕, 深更深
}

// 黑色背景的屏幕: 状态栏文字在屏幕上变白
const DARK_SCREENS = ["Tap", "TapHome", "Lost"];

// 主要的部件
// (index.js 将它导入为 App。 它不使用道具, 返回整个 app。
export default function App() {
  // 状态: 显示中的屏幕名称(每次用户浏览时更新)
  const [screenName, setScreenName] = useState("MyDogHome");
  const [entered, setEntered] = useState(() => readNfcTag() !== null);
  const [profile, setProfile] = useState(() => getTag().chatProfile);
  const [pendingMeeting, setPendingMeeting] = useState(null);
  const [navigationReady, setNavigationReady] = useState(false);

  useEffect(() => listenForNfcTags((meeting) => {
    setPendingMeeting(meeting);
    setEntered(true);
  }), []);

  useEffect(() => {
    if (!profile || !navigationReady || !pendingMeeting) return;
    const { tagId, requestId } = pendingMeeting;
    setPendingMeeting(null);
    const openDog = (params) => navigationRef.navigate("Tap", {
      screen: "DogResult", params, initial: false,
    });
    if (!requestId) {
      const demo = scanNfcTag(tagId);
      if (demo) openDog(demo);
      return;
    }
    const snapshot = getTag();
    const { url, me, status } = snapshot.server;
    if (!url || status === "off") {
      Alert.alert("无法记录见面", "请先在 Settings → Server 连接 Node-RED，然后重新打开狗牌。");
      return;
    }
    const dogId = activeDog(snapshot).id;
    postNfcScan(url, { me, myDogId: dogId, scannedTagId: tagId, requestId })
      .then((result) => {
        const current = getTag();
        if (current.server.url !== url || current.server.me !== me) {
          throw new Error("The selected server or owner changed. Open the tag again.");
        }
        const dog = result.lost ? applyNfcLost(result) : applyNfcMeeting(result, dogId);
        openDog({ id: dog.id, interactionId: result.interactionId });
      })
      .catch((error) => Alert.alert("无法记录见面", error.message));
  }, [profile, navigationReady, pendingMeeting]);
  // 如果当前屏幕是暗幕之一, 则为真实( 包括 = " 它是否在列表中?" )
  const dark = DARK_SCREENS.includes(screenName);
  // 信件标签栏上徽章未读信件
  const [unread, setUnread] = useState(0);
  // 第一次 App 出现时运行一次(空 [] 表示“ 只一次” )。
  useEffect(() => {
    // 计数:一个小函数,将所有未读数字加在一起。
    // t.unread 像是 {3: 1: 2: 0} (朋友id 未读数)。
    // Object.values 仅取数字[1, 0]; 将数字加起来, 从 0开始。
    const count = (t) => Object.values(t.unread).reduce((sum, n) => sum + n, 0);
    // 现在就设置徽章,从开始的狗牌开始
    setUnread(count(getTag()));
    // “ 订阅” : 给狗牌一个听众( 它会调用每个更改的函数)。
    // 所以每当消息到来或聊天被读到 徽章号码就会自动更新 周刊号码会自动更新 来
    return onTagChange((t) => {
      setUnread(count(t));
      setProfile(t.chatProfile);
      if (!t.chatProfile) setNavigationReady(false);
    });
  }, []); // [ ]=仅一次

  // 在用户“进入”之前:只显示欢迎屏幕。
  // 欢迎欢迎呼呼呼Screen onDone 当它完成的时候,那些集合,已输入真理;, 和 树木, 木偶,
  // 再次反应绘图 App, 此时使用下面的代码( 标签)。
  if (!entered) { // 还在飞吗?????
    return ( // 只绘制欢迎屏幕
      <PhoneFrame darkStatus={false}>
        <StatusBar style="dark" />
        {/* onDone 输入到真实的设置, 将打开到以下真实应用程序 */}
        <WelcomeScreen onDone={() => setEntered(true)} />
      </PhoneFrame>
    );
  }

  if (!profile) {
    return <SafeAreaProvider>
      <PhoneFrame darkStatus={false}>
        <StatusBar style="dark" />
        <DemoLoginScreen />
      </PhoneFrame>
    </SafeAreaProvider>;
  }

  // 真正的应用程序。从外部到以下各处:
  //   安全区域保护者 电话iPhone 图片在网上) 导航容器
  //   → Tab.Navigator 并提醒班纳一切之上。
  // `band` 无值与带={ true} 相同: 在状态栏后面绘制彩色条。
  return (
    // 安全区域保护者:让最顶级乐队知道手机的状态栏有多高
    <SafeAreaProvider>
    <PhoneFrame darkStatus={dark}>
    {/* 实际电话: 深或光状态栏文字 */}
    {/* 暗暗的? "光": "dark" 白白的文字 黑的文字 黑的文字 其它的 */}
    <StatusBar style={dark ? "light" : "dark"} />
    {/* onStateChange 每次用户移动到另一个屏幕时, 用户每次运行运行到另一个屏幕: 我们保存它的名称在状态NameNameNameNameNameNameNameNameNameNameNameName */}
    {/* onReady runs once, when navigation can be used: if an NFC sticker opened the app, */}
    {/* record the meeting (green light, +1 puzzle piece, chat line) and open that dog's page in the Tap tab. */}
    <NavigationContainer
      ref={navigationRef}
      onStateChange={(state) => setScreenName(focusedRouteName(state))}
      onReady={() => {
        const state = navigationRef.getRootState();
        if (state) setScreenName(focusedRouteName(state));
        setNavigationReady(true);
      }}
    >
      {/* headerShown: 假 标签页上没有第二个页眉 (W6S1, slide 23) */}
      {/* screenOptions 函数:对每个标签(路由)进行反应导航, */}
      {/* 返回该标签的设置: 颜色、 图标、 是否隐藏栏 */}
      <Tab.Navigator
        screenOptions={({ route }) => ({ // 每个标签一次调用一次; 路径 = 该标签
          headerShown: false, // 屏幕绘制自己的标题
          // 选中的标签: App 的橙色色色; 其他标签 : iOS 灰色
          tabBarActiveTintColor: "#E8782F", // 选定标签栏的颜色
          tabBarInactiveTintColor: "#999999", // 其它标签牌的颜色
          tabBarLabelStyle: TAB_LABEL, // 图标下的小文字(上面定义的)图标(上面定义的)
          // 在一个聊天的标签栏隐藏,像信使(为信件提供更多空间)
          tabBarStyle: getFocusedRouteNameFromRoute(route) === "Chat" ? { display: "none" } : TAB_BAR,
          // 图标:一个函数,该函数获取颜色、大小和是否选中此标签。
          // 选中 “ paw ” ; 未选中 “ paw” + “ 外线” = “ paw- outline” (空形状)
          tabBarIcon: ({ color, size, focused }) => (
            <Ionicons name={TAB_ICONS[route.name] + (focused ? "" : "-outline")} size={size} color={color} />
          ),
        })}
      >
        {/* 五个标签, 左向右。 其中三个持有堆叠( MyDogTab, FriendTab...) */}
        {/* 信件徽章: 未读 # 0? 未读 : 未定义 _ 显示数字, 仅当有 之一时 */}
        <Tab.Screen name="My Dog" component={MyDogTab} />
        <Tab.Screen name="Friends" component={FriendsTab} />
        <Tab.Screen name="Tap" component={TapTab} />
        <Tab.Screen name="Messages" component={MessagesTab} options={{ tabBarBadge: unread > 0 ? unread : undefined, tabBarBadgeStyle: { backgroundColor: "#FF3B30" } }} />
        {/* 报到只有一个屏幕, 所以不需要堆叠 */}
        <Tab.Screen name="Check-ins" component={CheckInsScreen} />
      </Tab.Navigator>
    </NavigationContainer>
    {/* 通知()e.g“ 幸运地遇见可可, ” ) 滑过每个屏幕; 点击那聊天 */}
    {/* onOpen 是一个回调道具: 警告银行家使用用户所调用的提醒调用它 */}
    <AlertBanner
      onOpen={(alert) => { // 警报=被窃听的通知
        // 安全检查: 如果导航未完成启动, 什么都不做
        if (!navigationRef.isReady()) return;
        // 导航(“Tab”, {屏幕, 参数 }) 在另一个标签中打开屏幕。
        // 首首首端: 假的将标签首个屏幕保存在下面, 所以 Back 仍然有效。
        // 一只丢失的狗 狗的页面(红卡+地图);会议或信息 聊天
        if (alert.kind === "lost") navigationRef.navigate("Friends", { screen: "FriendDetail", params: { id: alert.friendId }, initial: false }); // 朋友的页面丢失提示
        else navigationRef.navigate("Messages", { screen: "Chat", params: { id: alert.friendId }, initial: false }); // 否则,聊天
      }}
    />
    </PhoneFrame>
    </SafeAreaProvider>
  );
}
