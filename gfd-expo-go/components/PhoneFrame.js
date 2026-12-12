// components/PhoneFrame.js - 让网络预览看起来像电话应用程序
// 在宽浏览器窗口(笔记本、投影机)上,应用程序被画入 iPhone- 大小框架形
// 具有状态栏、动态岛和主标, 所以它从来没有像网站那样延伸。
// 电话(用真电话)Expo 要么去,或者一个小于500 px的电话浏览器)它什么都不用:全屏。
//
// 声明: 说 App.js 将全能应用包包在其中 : <PhoneFrame... >{the app} </PhoneFrame>。
//
// 给初学者的要点
// - 方案:
//     儿童=整个应用程序(不管) App.js 将 < PhoneFrame > 安装在内部)
//     darkStatus = 暗屏上的真(在暗屏上) (= 真实) = 暗屏上的真 (在暗屏上) (在暗屏上) (在暗屏上) (e.g:状态栏文字变白, 黑带
//     选项卡 = 真正在状态栏后面绘制一条实条,因此包含滚动内容
//                  时钟和电池图标下不运行
// - Platform.OS 表示我们运行的地方 (“网 ”, “ios”, “and middroid” )。 useWindowDimensions给窗口的
//   和宽度和高度,并在窗口调整大小时使组件重拖。
// - 状态栏、动态岛和家用栏是FAKE(仅形状和文字)——它们只是
//   使网络演示看起来像 iPhone9: 41 表示苹果总是在图片中显示的时间。
import { StyleSheet, Text, useWindowDimensions, View } from "react-native"; // React Native 积积积块+窗口大小
import { LinearGradient } from "expo-linear-gradient"; // 颜色淡化的框(橙色页)
import { Ionicons } from "@expo/vector-icons"; // 现制图标(信号、wifi、电池)
import { FRAMED } from "../theme";
import { DogLogo } from "./Brand"; // 我们的应用程序标识

// iPhone 点数15 屏幕大小
// (BEZEL = 屏幕周围的黑边;所有四个都用于以下面样式大小框架)
const SCREEN_W = 393; // 屏幕宽度( 点)
const SCREEN_H = 852; // 点中的屏幕高度
const BEZEL = 12; // 黑色边框的厚度
const HOME_STRIP = 24; // 与主指标指示

export default function PhoneFrame({ children, darkStatus, band }) { // 输入,以名称拆包
  // {宽度、高度}=破坏:将这两个值从对象中除去 useWindowDimensions(b) 返回。
  const { width, height } = useWindowDimensions();

  // Native devices and narrow browsers render the app without a preview frame.
  if (!FRAMED) {
    return <View style={styles.full}>{children}</View>;
  }

  // 窗口短时, 整个手机都会缩小( 时间短时) (S): 时间短时,e.g. 笔记本电脑屏幕)
  // Math.min 选择最小的:1( 不超过实际大小), 适合高度, 和
  // 和宽度的合适性( 每一差值为40 px差)。 结果被用作缩放系数。
  const scale = Math.min(1, (height - 40) / (SCREEN_H + BEZEL * 2), (width - 40) / (SCREEN_W + BEZEL * 2)); // 缩放因数: 缩放手机, 使其与窗口相匹配
  // “ink” =状态栏文字和图标的颜色: 黑屏幕上的白色, 否则是近黑。
  const ink = darkStatus ? "#FFFFFF" : "#1D1D1F"; // 黑屏幕上的白文字, 近黑色, 否则

  // 网络版本:橙色梯度页面,左侧有(宽窗上的)品牌文字,
  // 电话是黑圆箱, 屏内,里,里,里,里,里,里,里,里,
  // 应用先绘制,然后在带/状态栏绘制后,以“绝对”的位置绘制, 请您先绘制应用程序,然后绘制带/状态栏,然后绘制带/状态栏,并绘制“
  // 所以它们浮在上面 pointerEvents 上面没有"" 水龙头通过下面的应用程序,我用它,我
  return ( // 宽窗口: 绘制假 iPhone
    <LinearGradient colors={["#FFF4E6", "#FFE0B8", "#F7C08A"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.page}>
      {/* 电话左侧的牌(只有当有房间:一个宽于900 px的窗口) Name */}
      {width > 900 ? ( // 只有在窗口宽度时才绘制品牌
        <View style={styles.side}>
          <DogLogo size={64} />
          <Text style={styles.sideTitle}>Good Friend Dog</Text>
          <Text style={styles.sideSub}>Dogs say hello with their tags.{"\n"}Interactive prototype · CPD Group 3</Text>
        </View>
      ) : null}

      {/* 电话,按上面的尺寸放大 */}
      <View style={[styles.phone, { transform: [{ scale: scale }] }]}>
        <View style={styles.screen}>
          {/* 应用程序本身,在状态栏覆盖和主机带之间 */}
          <View style={styles.app}>{children}</View>

          {/* 状态栏后面的顶端带, 与底部的制表符栏相同颜色( 团队审查) :
              其下的内容内容滚动卷, 时间和电池电池组可以读取 */}
          {band ? <View pointerEvents="none" style={[styles.band, darkStatus ? styles.bandDark : null]} /> : null}

          {/* 状态栏: 左侧时间, 右侧信号/ wifi / 电池电池 */}
          <View pointerEvents="none" style={styles.statusBar}>
            {/* 语体颜色跟随墨水 */}
            <Text style={[styles.time, { color: ink }]}>9:41</Text>
            <View style={styles.island} />
            <View style={styles.icons}>
              <Ionicons name="cellular" size={15} color={ink} />
              <Ionicons name="wifi" size={16} color={ink} />
              <Ionicons name="battery-full" size={22} color={ink} />
            </View>
          </View>

          {/* 家庭主指标 */}
          <View style={[styles.homeStrip, { backgroundColor: darkStatus ? "#000000" : "#FFFFFF" }]}>
            <View style={[styles.homeBar, { backgroundColor: ink }]} />
          </View>
        </View>
      </View>
    </LinearGradient>
  );
}

// 外观(StyleSheet.create 类似工作 CSS).
const styles = StyleSheet.create({ // 框架框架的外观
  // 弹性1=填满整个屏幕
  full: { flex: 1 },
  // 状态栏后面的条形,漂浮在应用软件上(位置绝对, 固定在顶部)。
  band: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 50,
    zIndex: 10, // 以(通知)旗下()()()zIndex 50)
    backgroundColor: "#F9F9F9", // 灰色与 iOS 底部的 选项栏栏栏栏底底
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: "rgba(0,0,0,0.06)",
  },
  bandDark: { backgroundColor: "#000000", borderBottomColor: "rgba(255,255,255,0.08)" },
  // 电话周围的网页:品牌文字和电话并排,以中心为中心,70 px分开。
  page: { flex: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 70, overflow: "hidden" },
  side: { width: 260, gap: 12 },
  sideTitle: { fontSize: 34, fontWeight: "bold", color: "#3A1F0B" },
  sideSub: { fontSize: 16, lineHeight: 24, color: "#7A4524" },
  // 电话机身:屏幕大小+双侧的贝泽,深灰色,四面环绕,有软阴影。
  phone: {
    width: SCREEN_W + BEZEL * 2,
    height: SCREEN_H + BEZEL * 2,
    padding: BEZEL,
    borderRadius: 64,
    backgroundColor: "#1D1D1F",
    borderWidth: 2,
    borderColor: "#4A4A4F",
    shadowColor: "#50280A",
    shadowOpacity: 0.35,
    shadowRadius: 40,
    shadowOffset: { width: 0, height: 24 },
  },
  // 玻璃:溢出“隐藏”将应用程序切至圆形屏幕角。
  screen: { flex: 1, borderRadius: 52, overflow: "hidden", backgroundColor: "#F5F5F7" },
  // 应用程序在底部将屏幕高度减主带条。
  app: { height: SCREEN_H - HOME_STRIP },
  // 假状态栏:时间、动态岛、图标、分布在顶部。
  statusBar: {
    zIndex: 11,
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 30,
  },
  time: { fontSize: 16, fontWeight: "bold", width: 70 },
  // 动态岛:在状态栏中间的黑药丸形状。
  island: { width: 120, height: 34, borderRadius: 17, backgroundColor: "#000000", marginTop: 4 },
  icons: { flexDirection: "row", alignItems: "center", gap: 5, width: 70, justifyContent: "flex-end" },
  homeStrip: { height: HOME_STRIP, alignItems: "center", justifyContent: "center" },
  homeBar: { width: 134, height: 5, borderRadius: 3, opacity: 0.85 },
});
