// components/PillButton.js - 应用程序的主按钮, 豆腐, iOS 样式( 如 Apple 应用程序中的大按钮)。
// 等同: "初级" (填满橙子)、 "危险" (填满红色)、 "光" (点: 浅橙子,加橙子文字),
//       "outlineDark" (灰色, 黑屏)
//
// 几乎每个大按钮 都用在应用程序上 ("Save-E同步","一百二十","扫描")"""""""""""
// 共有的部件意味着每个按钮看起来和感觉都一样, 改变这里改变它们。
//
// iOS STYLE (2026年12月2026日,小组请求):圆圆矩形(角半径14, 50 pt 高),案文
// 17 pt 半圆形,没有梯度,没有彩色光亮。手指在它上面,它会暗淡一点( 有点暗 ) ( 指向点 )iOS 突出( 突出)( 突出)
// 手机发出小声(哈皮), 手机发出小声(
//
// 给初学者的要点
// - 方案:标题=按钮文字,我...,我...,我...,我...,我...,我...,我...,我... onPress = 开关时发生的情况,种类= 何种颜色样式(见 Look)。
// - 外观是一个小表格:每种表格,背景和文字颜色。仅向上看, 包括, 和 花样, 背景和文字
//   而不是看很多的 if/else。
// - 压强型的风格可以是 { 按住 } 的函数: 我们推低不透明。
import { Pressable, StyleSheet, Text } from "react-native"; // React Native 构建构件
import { theme } from "../theme"; // 应用程序的共享颜色
import { buzz } from "./Haptics"; // 即时短声

// 四个颜色样式: bg = 背景颜色, text = 文本颜色。
const LOOK = { // 查询表格:类型 - > 颜色
  primary: { bg: theme.tint, text: "#FFFFFF" }, // 填充橙色白文本橙色
  danger: { bg: theme.danger, text: "#FFFFFF" }, // 红色填充, 用于严重动作红色红色红红
  light: { bg: theme.tintLight, text: "#C25A16" }, // 橙色文字,橙色淡橙色
  outlineDark: { bg: "#2C2C2E", text: "#FFFFFF" }, // 黑色屏幕的黑灰色
};

export default function PillButton({ title, onPress, kind }) { // 输入,以名称拆包
  // 选择的样式, 或橙色“ 初级”, 如果种类丢失或未知。
  const look = LOOK[kind] || LOOK.primary;
  // 一种机极(红色“危险”按钮的保镖),然后是父母的 onPress.
  // `pressed ? 0.7 : 1` =70 % 手指下下方可见 iOS (着重))
  return ( // 绘制什么画
    <Pressable
      onPress={() => { // 点击:
        buzz(kind === "danger" ? "heavy" : "medium"); // 红按钮的硬键按铃
        if (onPress) onPress(); // 如果给孩子父母一方,请管理父母的行动
      }}
      accessibilityLabel={title} // 屏幕阅读器说什么
      accessibilityRole="button" // 告诉屏幕阅读器这是按钮
      style={({ pressed }) => [styles.button, { backgroundColor: look.bg, opacity: pressed ? 0.7 : 1 }]} // 显示时可见70 百分位时
    >
      {/* Look 的文字颜色 */}
      <Text style={[styles.text, { color: look.text }]}>{title}</Text>
    </Pressable>
  );
}

// 外观(StyleSheet.create 类似工作 CSS).
const styles = StyleSheet.create({
  button: { height: 50, borderRadius: 14, alignItems: "center", justifyContent: "center", paddingHorizontal: 20 },
  text: { fontSize: 17, fontWeight: "600" },
});
