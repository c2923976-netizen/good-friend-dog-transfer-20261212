// components/InfoRow.js - 白列表组中一行 "标签... 值", iOS 设置样式样样样式
// 末行:最后一行下没有线条。 onPress:使行成为可应用的。
//
// 白种人中,里有种种里有种种里有种种种 e.g在朋友的页面或“丢失屏”屏幕上
// 数个信息记录堆叠成一个 iPhone- 定局式列表: 、
// 左边黑色标签,右边灰色标签() 豆 豆腐iOS 价值"细胞,44pt 高, 酸, 酸, 酸, 酸, 酸, 酸, 酸, 酸, 酸, 酸, 酸, 酸
// 和以文字开头的发线线的单线和线条(缩进 16 pt, 类似) iOS).
//
// 给初学者的要点
// - Props(输入):标签=左边的文字,值=右边的文字,
//   valueColor = 数值的可选颜色() = 数值的可选颜色 (%)e.g蓝色的电话号码),最后=对底线正确, 是底线
//   黑暗 = 黑屏幕上的真实, 黑屏上的真实, 黑屏上的真实, 暗 暗 = 真实, 黑屏上的真实 onPress = 可选;然后,行在触碰时突出显示灰色。
// - 组件只显示其给定的,没有其自身状态。
import { Pressable, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { theme } from "../theme"; // 应用程序的共享颜色

export default function InfoRow({ label, value, valueColor, last, dark, onPress }) { // 输入,以名称拆包
  // 值的颜色 : 、 花粉 valueColor 如果给定的话, 黑暗时有亮灰色, 其它 iOS 二次灰色。
  const color = valueColor ? valueColor : dark ? theme.darkMuted : theme.muted;
  // 列在内部。 线在内框上绘制, 所以从左侧开始16 ptiOS )) (内置)
  const inside = ( // 将行的内容保存在可变变量中,再使用在下面
    <View style={[styles.inner, last ? null : dark ? styles.lineDark : styles.line]}>
      <Text style={dark ? styles.labelDark : styles.label}>{label}</Text>
      {/* 颜色中的值,如果过长,切到一行 */}
      <Text style={[styles.value, { color: color }]} numberOfLines={1}>
        {value}
      </Text>
    </View>
  );
  // 不可应用: 一个普通的框。 应用的: 一个按下时背景会变灰的按键。
  if (!onPress) return <View style={styles.row}>{inside}</View>; // 不可应用: 普通框, 停止此站
  return ( // 可用版本
    <Pressable onPress={onPress} accessibilityLabel={label + " " + value} style={({ pressed }) => [styles.row, pressed ? (dark ? styles.pressedDark : styles.pressed) : null]}>
      {/* 按下时显示灰色亮点( 暗屏幕上显示暗灰色) */}
      {inside}
    </Pressable>
  );
}

// 外表 和 长相 justifyContent “ 空间” 将标签推到左边缘, 值推到右边缘。
const styles = StyleSheet.create({
  row: { paddingLeft: 16 },
  pressed: { backgroundColor: "#D1D1D6" },
  pressedDark: { backgroundColor: "#3A3A3C" },
  inner: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", minHeight: 44, paddingRight: 16, gap: 12 },
  line: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator },
  lineDark: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: "#38383A" },
  label: { fontSize: 17, color: theme.text },
  labelDark: { fontSize: 17, color: "#FFFFFF" },
  value: { fontSize: 17, flexShrink: 1, textAlign: "right" },
});
