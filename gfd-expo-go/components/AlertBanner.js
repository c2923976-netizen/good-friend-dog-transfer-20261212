// components/AlertBanner.js - 通知从上往下滑动,就像电话通知。
// 显示最新条目 tag.alerts (data/tagSimulator.js), e.g"幸运的遇见可可", 甜甜圈,
// 把它打开,打开朋友的门, 5秒后它就自己藏起来。
//
// 表示: 的花 的 花 花 花 花 花 花 花 花 花 花 花 花 花 花 App.js 将它放在每张屏幕上, 横幅可以滑到任何地方。
//
// 给初学者的要点
// - 方案: onOpen = 函数自 App.js等旗帜被敲响时 我们用警示声叫它
//   和 App.js 打开右侧聊天/朋友页面(“活动上演”、W5S2)
// - 国家()useState) `alert`:什么警报正在显示。改变它会重新标语。
// - Animated.Value `y`:横幅的上下有多远。
//   动画动画让横幅滑动,而不是跳跃。
// - useRef:一个在重新拖线之间保持一个值的框,在修改时不进行重新拖线。
//   屏幕上显示的不是好东西:最后一次警报识别码和隐藏计时器。
import { useEffect, useRef, useState } from "react"; // 反应钩钩:在绘制后运行代码, 保存值, 记住状态NameNameName
import { Animated, Image, Pressable, StyleSheet, Text, View } from "react-native"; // React Native 横幅的建筑块
// 虚拟狗牌 : :!!!!!!! getTag(a) 读取其现在的数据; 、 和 、 和 其 数据 ; 、 和 其 数据 ; onTagChange每次狗牌更改时,都呼叫 $ 5。
import { getTag, onTagChange } from "../data/tagSimulator";
// 寻找警示中狗的照片 和狗友名单 狗友们
// chatPerson(d) 找到任何可以聊天的业主,包括Lucky的业主(队友的手机、服务器)
import { chatPerson } from "../data/mock";
import { topSpace } from "../theme"; // how far below the top the banner sits (follows the real status bar)
import { DogLogo } from "./Brand"; // 我们的应用程序标识, 被作为小应用程序图标绘制
// 嗡嗡声=手机短短的振动(网络上没有) 声
import { buzz } from "./Haptics";

// 绘制横幅(或无,无警示时)。
export default function AlertBanner({ onOpen }) { // onOpen 来源 App.js 当旗帜被揭去的时候,旗被揭去,
  const [alert, setAlert] = useState(null); // 屏幕上的警报,或无效
  // 开始隐藏, 顶部上方有 180 px。
  const y = useRef(new Animated.Value(-180)).current;
  // 当应用程序打开时, 已经显示在信箱中的信件不弹出
  // (长期:如果有警报,请记住最新的代号,否则为0),我记得,如果有警报,请记住最新的代
  const lastId = useRef(getTag().alerts.length ? getTag().alerts[0].id : 0);
  // 保持5秒计时器的代号, 等新的警报到来后, 我们就可以取消它。
  const timer = useRef(null);

  // 250米后,将横幅滑回看不到的地方useNativeDriver:假的,因此它也在网上工作
  function hide() {
    Animated.timing(y, { toValue: -180, duration: 250, useNativeDriver: false }).start(); // 开始 () 实际播放幻灯片上动画
  }

  // 狗牌 滑下(如果打开了这种类型的), 狗牌中的新警告下滑下; 5 秒后 滑上
  // useEffect 使用一次运行, 在第一个抽取之后: 我们开始监听狗牌。
  useEffect(() => {
    onTagChange((tag) => { // 给狗牌一个函数,让狗牌符可以调用每次更改
      // 警报[0]是最新的警报。
      const newest = tag.alerts[0];
      // 没有任何警告,或我们已显示的警告,那末,你们不要做任何一件事,(“返回”),因为你们早早地将功绩留驻。, 或我们已显示的。
      if (!newest || newest.id === lastId.current) return;
      lastId.current = newest.id; // 记得这个id id 所以同样的警报 从来没有两次弹出
      setAlert(newest); // 将警戒状态设定为状态, 重新标语
      buzz(newest.kind === "lost" ? "lost" : newest.kind === "chat" ? "message" : newest.kind === "meet" ? "meet" : "success"); // a different vibration for each kind of alert
      // 弹出到y= 0(屏幕上),弹出小一点。
      Animated.spring(y, { toValue: 0, friction: 8, useNativeDriver: false }).start();
      // 取消旧的隐藏计时器( 如果有的话), 并开始一个新的 5 秒。
      clearTimeout(timer.current);
      timer.current = setTimeout(hide, 5000);
    });
  }, []); // [ ]= 仅运行一次此效果

  // 尚未显示的无 显示: 返回 null 时不绘制任何。
  if (!alert) return null;
  // 寻找这个警告(为照片)的友狗。
  const friend = chatPerson(alert.friendId);

  // 横幅:a Animated.View 上上下上下移动 下 `y` (translateY = 垂直转换)
  // 持有像A类的可按卡 iOS 通知: 左侧的小应用程序图标, 挂图,
  // 然后右手边有个粗体的标题,上面写着"现在", 上面写着"现在", 朋友的照片就坐在右边。。,我朋友的照片就坐在右边。
  // 敲卡时会消退一点(不透明0.8),就像敲真的 iPhone 通知。
  // “ 丢失” 提醒( 永久添加) 标题会将“ 丢失” 提醒标题变成红色( 长期添加) styles.titleLost或无额外))),或无
  return ( // 绘制什么画
    <Animated.View style={[styles.wrap, { transform: [{ translateY: y }] }]}>
      <Pressable
        accessibilityLabel={"Notification: " + alert.title} // 屏幕阅读器对这个横幅说什么
        onPressIn={() => buzz("light")} // 手指一碰手指,小小滴滴
        onPress={() => { // 并打开右侧聊天
          hide(); // 将横幅向外滑动
          onOpen(alert); // 线对 App.js 警报被窃听(活动)
        }}
        style={({ pressed }) => [styles.card, { opacity: pressed ? 0.8 : 1 }]} // 手指在手指上时,稍稍淡色,
      >
        {/* 应用程序图标:我们的标志在圆角小方形( 缩略图) (App 图标: 徽标) 、 iOS 应用程序图标为四舍五入方形) */}
        <View style={styles.icon}>
          <DogLogo size={38} />
        </View>
        <View style={styles.info}>
          {/* 标题行:左侧粗体标题,右侧灰色为“现在” */}
          <View style={styles.top}>
            <Text style={[styles.title, alert.kind === "lost" ? styles.titleLost : null]} numberOfLines={1}>
              {alert.title}
            </Text>
            <Text style={styles.time}>now</Text>
          </View>
          <Text style={styles.text} numberOfLines={2}>
            {alert.text}
          </Text>
        </View>
        {/* 朋友的照片,小照片,右边右边(像一张附在 iOS 通知) */}
        <Image source={friend.photo} style={styles.photo} />
      </Pressable>
    </Animated.View>
  );
}

// StyleSheet.create:每个片段的外观(类似) CSS on a web page).
const styles = StyleSheet.create({
  // “绝对位置”+,我,我,我,我,我...,我...,我... zIndex 50: 浮在每屏幕上方, 而不是在布局中出现。
  wrap: { position: "absolute", top: topSpace(48), left: 8, right: 8, zIndex: 50 },
  // 缩 iOS 通知卡: 白色, 95 秒( 0. 95 = 极微微直透), 角半径22, 角半径22, 白色
  // 和柔柔的阴影,和柔软的阴影, iOS 横幅上有一个横幅,所以从后面的屏幕上显露出来。
  // * 阴影色、强度、模糊和折叠。
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 22,
    paddingVertical: 12,
    paddingHorizontal: 14,
    shadowColor: "#000000",
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  // 应用程序图标: 一个圆形正方形( 弧9), 剪贴其内部的标识
  icon: { width: 38, height: 38, borderRadius: 9, overflow: "hidden" },
  // 文本列在图标和照片之间取自空格
  info: { flex: 1 },
  // 标题行:标题和“现”并排(标题和“现”并排)(标题和标题并排)(标题和标题和“现”并flexDirection "罗")
  top: { flexDirection: "row", alignItems: "center", gap: 6 },
  // 粗体15pt标题( 长标题为"...", 而不是将" 现在就" 推开)
  title: { flex: 1, fontSize: 15, fontWeight: "600", color: "#000000" },
  titleLost: { color: "#FF3B30" }, // iOS 丢失狗的红色系统红色
  time: { fontSize: 13, color: "#8A8A8E" },
  // 讯息:15pt,黑色,最多两行
  text: { fontSize: 15, color: "#000000", marginTop: 1 },
  // 朋友右边的照片:一个圆形小广场
  photo: { width: 36, height: 36, borderRadius: 8 },
});
