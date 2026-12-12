// theme.js - 同一地点的颜色和间距 (W6S1, slide 26)
// 与画布设计相同的颜色(受苹果启发的:浅灰色,接近黑色,一个蓝色)。
//
// 而不是在20个屏幕中输入“#F5F5F7”,每个屏幕都写着:
// theme.background如果团队以后想要一个新的颜色,它会在这里改变一次,
// 整个应用程序如下。 屏幕和组件将它带来:
//   {主题} 从“./主题”导入 {主题} ;
//
// 给初学者的要点：
// - "出口"将档案中的东西 提供给其他文件(它们"进口"它)
// - “常态” 造一个总是指向相同事物的名称( 这里: 主题对象 )。
// - 对象 {关键: 值,...} 是一组标签值。 theme.primary 读其中之一。
// - 颜色以十六字码写成: "#"+红色、绿色、蓝色,每个字母/数字为两个字母/数字
//   (00=无,FF=满) "#FF/ 6"是白色, "#000"是黑色。

// 主题对象:颜色名称(它们用于什么) $ $ $ $ $ $ $ $ $ $ $ $ $
// iOS 样式 (Dec 2026, 团队请求) : 下面的颜色是苹果自己的 iOS 系统颜色( 光模式), 花粉
// 所以每个屏幕看起来都像真的 iPhone 应用软件的单一口音(“tint”)是品牌橙色。,请查看InfoFinland上的。
export const theme = { // 一个共享对象: 每一个屏幕都在这里读取颜色和大小
  tint: "#E8782F", // 应用程序的口音颜色 ()iOS “ tint” : 填充按钮、 图标、 选中的标签、 开关
  tintLight: "#FDEBDD", // 光线背景上的色( ) 、 和 树枝 )iOS “ 点” 按钮) Name Name, Name, Name,
  primary: "#007AFF", // iOS 系统蓝色: 文本链接, “ 后”, “ 编辑” / “ 完成 ”
  link: "#007AFF", // iOS 系统蓝色:链接(电话号码、电子邮件)
  background: "#F2F2F7", // iOS 组合背景背景: 白色列表后面的浅灰色
  card: "#FFFFFF", // 白: 列表组和卡片
  text: "#000000", // iOS 标签:标题和文本
  muted: "#8A8A8E", // iOS 二级标签:字幕、提示
  line: "#E5E5EA", // 灰色: 细线和空轨道
  separator: "#C6C6C8", // iOS separatrator: 列表行之间的线条
  fill: "#E3E3E8", // iOS 填充: 搜索字段、 灰色按钮、 分割控件跟踪
  chevron: "#C4C4C7", // 相容行末的“,”
  dark: "#1D1D1F", // 黑卡卡卡
  darkCard: "#1C1C1E", // 黑屏幕上的卡片
  darkMuted: "#A1A1A6", // 深色时灰色文字
  black: "#000000", // 黑屏幕( LST, 塔布)
  danger: "#FF3B30", // iOS 系统红色:LOST,删除
  dangerLight: "#FF3B30", // 红色点和 LOST 开关
  success: "#248A3D", // 绿色文字:疫苗、行走
  successLight: "#34C759", // iOS 绿色系统系统:点、开关, 绿色: 点
  successBg: "#E8F5EC", // 绿绿光图标框绿色绿绿图标框
  infoBg: "#E5F0FC", // 光蓝图标框
  tagScreen: "#EDEBE3", // 狗牌的电子纸张屏幕
  // 大小(数字,不是颜色),不是颜色 React Native a 直径表示“点”, 意思是“点”, 意思是“点”, 意思
  // 大小在每部电话屏幕上都一样。
  space: 16, // iOS 边边边差:通常的差/围绕事物的草草草/:
  radius: 12, // iOS 集成群的列表角()borderRadius)
  radiusLarge: 16, // 大牌圆圆角
};

// ---- Space for the status bar at the top of each screen (team feedback 11 Dec 2026: "remove the blank on the top") ----
// The screens were designed with ~50 px at the top for the FAKE status bar of the desktop iPhone frame.
// On a real phone that left an empty band, so the space now follows the device:
//   desktop browser (phone frame)  -> 50 px, the fake status bar (same as before)
//   phone browser                  -> 10 px, the browser already shows its own bar above the page
//   phone app (Expo / Xcode)       -> the real status bar's height (about 47-59 px on an iPhone)
import { Dimensions, Platform } from "react-native"; // window size + where we run
// initialWindowMetrics.insets.top = the phone's status bar / notch height when the app starts (null on the web)
import { initialWindowMetrics } from "react-native-safe-area-context";
// FRAMED = draw the fake iPhone? Decided ONCE when the page loads, and PhoneFrame uses this same value,
// so the frame and the screens' top space always agree (resizing the window keeps the choice until a reload).
export const FRAMED = Platform.OS === "web" && Dimensions.get("window").width >= 500;
const phoneTop = initialWindowMetrics ? initialWindowMetrics.insets.top : 0; // 0 if unknown
const STATUS_BAR = FRAMED ? 50 : Platform.OS === "web" ? 10 : phoneTop || 47;
// topSpace(54) = "54 px in the design" turned into the right space for this device (never less than 4)
export function topSpace(designed) {
  return Math.max(4, designed - 50 + STATUS_BAR);
}
