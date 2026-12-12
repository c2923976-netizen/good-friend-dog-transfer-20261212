// components/FurCard.js - 一张白圆卡, 白圆卡 iOS 样式( 类似于 Apple 设置或健康应用程序中的组)。
// 与 onPress 它在触摸时突出灰色;没有它,它就是一张普通卡。
//
// 输入行、朋友页上的“Last walk”卡和其他卡。
// 曾经是梯度“fur 颜色”卡片,上面有水印和拼图 iOS 外观
// (2026年12月,小组要求)现在它已经是清白白的白色, 圆角圆圆,没有阴影,像, iOS.
// 道具保持原样 所以每个使用它屏幕的屏幕都保持工作 继续工作
//
// 给初学者的要点
// - 方案(投入):
//     毛皮,照片=旧道具,仍接受,但不再画(, 焦,焦土,土土,土土,土 iOS 普通白) 白 白 白 白 白 白 白 白 白 白 白 白 白 白 白 白 白 白 白
//     onPress  =可选;如果给定,卡片可以被调用
//     accessibilityLabel 屏幕阅读器对卡片的描述
//     子女 = 父母在`FurCard>和</FurCard>之间所持(卡片内容) = 父母在`FurC
//     样式 = 内容区域可选的额外样式
// - 压强的样式可以是 { 按住} 的函数: 手指向下时为灰色( 指向下) ()iOS (着重)) 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草
import { Pressable, StyleSheet, View } from "react-native"; // React Native 构建构件
import { theme } from "../theme"; // 应用程序的共享颜色
import { buzz } from "./Haptics"; // 即时短声

export default function FurCard({ onPress, accessibilityLabel, children, style }) { // 输入,以名称拆包
  // 否 无 onPress:只是一个白卡(不适用)。
  if (!onPress) return <View style={[styles.card, style]}>{children}</View>; // 无自调动作: 返回平卡并停止
  // 与 onPress:同一卡片,按下时为浅灰色。
  return ( // 牌卡可应用版本卡卡卡卡片
    <Pressable
      onPress={() => { // 点击: 滴答, 然后父控件
        buzz("select"); // 微小“ 选择” 振动
        onPress(); // 运行父母要求的
      }}
      accessibilityLabel={accessibilityLabel} // 屏幕阅读器说什么
      style={({ pressed }) => [styles.card, pressed ? styles.pressed : null, style]} // 按住时闪光灰色, 加上任何额外的样式
    >
      {children}
    </Pressable>
  );
}

// 外观(StyleSheet.create 类似工作 CSS).
const styles = StyleSheet.create({ // 牌的外观卡片的外观
  card: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 12, paddingLeft: 16, marginBottom: 10 },
  pressed: { backgroundColor: "#E5E5EA" },
});
