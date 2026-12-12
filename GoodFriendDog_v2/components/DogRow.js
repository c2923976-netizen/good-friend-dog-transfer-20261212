// components/DogRow.js - 一条狗排成一排 iOS 列表:圆形照片、姓名、灰色线和“,”。
//
// 显示它显示的: 朋友名单(和其他狗名单)的每一行。画画, 朋友画画,
// 一只狗在白色四面形组中 一只狗叫狗, 所以这个表情在这里写过一次, 然后再重新使用。
// iOS 样式:就像联系人或信件中的行一样-白色,其下有一条薄的单线(缩进)
// 照片之后开始,比如 iOS),一个亮灰色亮点,而你的手指在它上面。
//
// 给初学者的要点
// - 方案(投入):
//     照片=狗的照片(来自要求(...)或一个网址)
//     名称 = 大文字, 子 = 其下的小灰色线( 缩略图) (% 1)e.g"比格尔 安娜的狗")
//     onPress = 使用自控(列表打开狗的页面)时发生的情况 = 使用自定义的 : : :
//     徽章 = 照片角落上画的可选小东西()e.g拼图计数)
//     = 对组底行( 其下没有 separator 线) 的最后一个 = 正确
//     毛皮=(老道具,仍然接受)狗的毛皮颜色;未用于 iOS 看 看
// - 新闻的风格可以是一个功能:,我...,我...,我...,我...,我...,我...,我... React Native 用 { 按下 { 按键 调用它, 然后我们返回灰色灰色
//   手指在下方时的后背景。这就是 iOS "突出显示",你...,你...,我...,我...
import { Image, Pressable, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { Ionicons } from "@expo/vector-icons"; // 现有和现有的 iOS- 风格图标( 切换)
import { theme } from "../theme"; // 应用程序的共享颜色
import { buzz } from "./Haptics"; // 即时短声

export default function DogRow({ photo, name, sub, onPress, badge, last }) { // 以上所列输入,以名称拆开
  // `badge ? <View>...</View> : null` = 只有当给人时才能绘制徽章(无效)。
  // 最末的先锋是 iOS 箭头中写着“打开时的图”。
  return ( // 绘制什么画
    <Pressable
      onPress={() => { // 点击: 滴答, 然后按要求的列表做
        buzz("select"); // 微小“ 选择” 振动
        onPress(); // 管理父/母的行动( 由父/ 母的行动决定)e.g. 打开狗页) )
      }}
      accessibilityLabel={"Open " + name} // 屏幕阅读器怎么说????????? e.g开放可可
      style={({ pressed }) => [styles.row, pressed ? styles.pressed : null]} // 手指向下手指时的灰色背景
    >
      <View>
        <Image source={photo} style={styles.photo} />
        {/* 只有当给人时才使用 */}
        {badge ? <View style={styles.badgeBox}>{badge}</View> : null}
      </View>
      {/* + 的单词 + 线条iOS:线条开始于文本开始处) */}
      {/* 组合组最后一行下没有线 */}
      <View style={[styles.info, last ? null : styles.line]}>
        <View style={styles.texts}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.sub} numberOfLines={1}>{sub}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.chevron} />
      </View>
    </Pressable>
  );
}

// 外表看起来 StyleSheet.create 类似工作 CSS 网页。
const styles = StyleSheet.create({
  // 照片和文字相侧,以垂直为中心
  row: { flexDirection: "row", alignItems: "center", paddingLeft: 16, backgroundColor: theme.card },
  pressed: { backgroundColor: "#D1D1D6" },
  photo: { width: 52, height: 52, borderRadius: 26 },
  // 右下负对下“绝对”位置:徽章挂在照片的右下角 来
  badgeBox: { position: "absolute", right: -6, bottom: -6 },
  // 伸缩 1 = 占完所有剩余空间; 切入位位坐在右边缘
  info: { flex: 1, flexDirection: "row", alignItems: "center", marginLeft: 12, paddingVertical: 10, paddingRight: 14, minHeight: 72 },
  // 发线的相分离(第2款) 和StyleSheet.hairlineWidth =屏幕可以绘制的最薄线)
  line: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator },
  texts: { flex: 1 },
  name: { fontSize: 17, fontWeight: "600", color: theme.text },
  sub: { fontSize: 15, color: theme.muted, marginTop: 2 },
});
