// components/Segmented.js 至 iOS 单项控制:一列选择,选中一个(过滤器、状态), 包括: 选择一列, 选择一列(过滤器、
// 数据向下( 选项、 选中), 事件向上( 选项、 选择), 事件向上( 选项)onSelect:回调道道道道道道 (W5S2, E3).
//
// 声明: 和 的 的 的 的 e.g在报到和其他“选择一个”开关上的行走/输气过滤器。
// 看上去跟 iPhone片段控制:灰色轨道(弧线9),白, 白, 白, 白, 白, 白, 白,
// 选择选项上略有阴影的“ 厚度”, 其它选项之间则有细微的分隔符。
//
// 给初学者的要点
// - Props: 选项 = 列表, 如 [{ id: "walk", 标签 : "Walks" },..], 选中 = ID, 即现在
//   onSelect = 我们用黑屏幕的 ID 、 暗 = 颜色调用一个函数。
// - 此组件有 NO 状态: 它不记得选择本身。 父屏幕保留它
//   (与 useState), passes it down as `selected`,并在更新,然后更新,当,当,当,当,当 onSelect 被调用。
//   家长总是知道当前选择(“数据下降,事件上升”)。
import { Pressable, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { theme } from "../theme"; // 应用程序的共享颜色
import { buzz } from "./Haptics"; // 即时短声

export default function Segmented({ options, selected, onSelect, dark }) { // 输入,以名称拆包
  // 选择选项的位置,用于将分隔符隐藏在它旁边()iOS 隐藏在洞里。
  const chosen = options.findIndex((o) => o.id === selected); // 数字数( 0, 1, 2..)
  // options.map. 绘制每个选项的可按性; 键 = 列表项目的独特名称 React 需要。
  // 在每个选项的左侧绘制一个分隔符,但第一个选项除外,而不是选定选项旁边的分隔符。
  return ( // 绘制什么画
    <View style={dark ? styles.trackDark : styles.track}>
      {options.map((option, i) => { // 每个选项都按下
        const on = option.id === selected; // 此选项是被选中的吗?
        const divider = i > 0 && i !== chosen && i - 1 !== chosen; // 仅分隔两个未选中选项
        return ( // 绘制此选项
          <Pressable
            key={option.id} // 列表项目需要的 React 名独名
            style={[styles.item, on ? (dark ? styles.itemOnDark : styles.itemOn) : null]} // 选择选项上的白拇指
            onPress={() => { // 点击:
              if (!on) buzz("select"); // 仅在选择真正更改时选中
              onSelect(option.id); // 告诉父( 活动) 哪个选项被窃取( 活动上)
            }}
            accessibilityLabel={option.label} // 屏幕阅读器说什么
          >
            {/* 仅在需要时才使用薄薄分线 */}
            {divider ? <View style={[styles.divider, dark ? styles.dividerDark : null]} /> : null}
            {/* 选定选项上的粗体文字; 深屏幕上的白色文字 */}
            <Text style={[styles.label, on ? styles.labelOn : null, dark ? (on ? styles.labelOnDark : styles.labelDark) : null]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// 外观(StyleSheet.create 类似工作 CSS).
// 音轨 = 灰色四轮背景;项目 = 一种选项;;;;; ; ; ; ; ; ; ; itemOn = 选择的选项(白拇指)。
const styles = StyleSheet.create({
  track: { flexDirection: "row", backgroundColor: "#EEEEEF", borderRadius: 9, padding: 2 },
  trackDark: { flexDirection: "row", backgroundColor: "#2C2C2E", borderRadius: 9, padding: 2 },
  // 弹性:每个孩子1个:平等部分 (W4S2, E5)
  item: { flex: 1, height: 30, borderRadius: 7, justifyContent: "center", alignItems: "center" },
  itemOn: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOpacity: 0.12,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  itemOnDark: { backgroundColor: "#636366" },
  divider: { position: "absolute", left: 0, top: 8, bottom: 8, width: 1, backgroundColor: "#C7C7CC" },
  dividerDark: { backgroundColor: "#48484A" },
  label: { fontSize: 13, fontWeight: "500", color: theme.text },
  labelOn: { fontWeight: "600" },
  labelDark: { color: "#FFFFFF" },
  labelOnDark: { color: "#FFFFFF", fontWeight: "600" },
});
