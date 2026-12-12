// components/BackButton.js 至 iOS "后"链接: 与 navigation.goBack() (W6S1, E1)
//
// 屏幕左上方的屏幕 被某些东西
// (朋友的页面, 编辑、 失落屏幕、 剪贴、 失落屏幕) iPhone蓝后按钮 : : 花生酱 : 花生酱 :
// 和您返回的屏幕名称。
//
// 给初学者的要点
// - 组件是一个函数,它返回要绘制什么。其他文件将它作为狗牌: < backButton.../ > 使用。
// Props 即它输入的输入。 这个按钮不知道如何自己返回: 屏幕通行证
//   onPress (中 ()= >) navigation.goBack因此每个屏幕上都使用同一个按钮。
// - 压力 = 任何你能调用的东西。 它的风格可以是 { 按住 } 的函数 : : : iOS 链接稍稍淡淡 淡化
//   指甲在它的上面,汁在它的上面。
import { Pressable, StyleSheet, Text } from "react-native"; // React Native 构建构件
import { Ionicons } from "@expo/vector-icons"; // 现有和现有的 iOS- 风格图标( 切换)
// 应用程序的共享颜色( 共) 豆腐 豆腐 豆theme.link 是 iOS 蓝色)蓝色)蓝色
import { theme } from "../theme";

// Props: 标签 = 我们返回到的屏幕名称 () ()e.g. "朋友", onPress 拍拍时会发生什么
// 暗: 在黑屏幕上(LOS) 链接是亮亮的 iOS 蓝色深色,蓝,蓝,蓝,蓝,蓝,蓝, 蓝蓝色,
// 光线:在照片上方,链接为白色。
export default function BackButton({ label, onPress, dark, light }) {
  // 颜色: 照片上白色, 黑色上黑色的深色模式蓝色, 普通 iOS 否则,为蓝色。
  const color = light ? "#FFFFFF" : dark ? "#0A84FF" : theme.link;
  return ( // 绘制什么画
    <Pressable
      style={({ pressed }) => [styles.button, { opacity: pressed ? 0.3 : 1 }]} // 手指在它上面, 慢慢淡到 30 英里, 类似 iOS
      onPress={onPress} // 屏幕决定了什么是敲敲
      accessibilityLabel={"Back to " + label} // 屏幕阅读器说什么
      hitSlop={8} // 使每侧的龙头区域 8 px 更大
    >
      <Ionicons name="chevron-back" size={26} color={color} style={styles.chevron} />
      <Text style={[styles.text, { color: color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({ // 按钮的外观
  // 44高:足够大,用手指敲 (W6S1, slide 28). marginLeft - 8: 类似 iOS, 切入,
  // 坐在屏幕边缘的距离比屏幕边缘下面的文字更近一点。
  button: { height: 44, flexDirection: "row", alignItems: "center", alignSelf: "flex-start", marginLeft: -8 },
  chevron: { marginRight: -2 },
  text: { fontSize: 17 },
});
