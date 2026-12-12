// components/TagScreen.js 标记的屏幕是狗的主人和过路人看到的,我看到了,
// 团队审查(Dec 2026):人们不会阅读狗牌上的文字, 狗不能阅读, 所以每种模式都是颜色:, 来,来,来,来,来,来,来,来
//   红珊瑚 失落 杏仁 入住
// 只会说失踪的文字(“我爱的失传,请带我回家”,所以通行证知道该怎么做。
//
// 团队反馈(Dec 2026) : “ 狗牌只显示一小块闪烁的颜色, 并不明显
// 现在全光线显示屏幕是颜色和整个屏幕闪烁, 与模式图标和, 甜甜圈
// 中间用白字写着名字(大到足以在演示中看到房间对面的一幅)。
//
// 标记演示屏幕和狗的弹出屏幕 鱼儿们
//
// 给初学者的要点
// - 方案:模式 = "朋友", "身份", "失踪", "检查", 高度 = 选择高度, 以像素表示( 110 默认)。
// - Animated.Value `glow` 是颜色层的不透明性(1 =全色)。无尽 Animated.loop 消逝它 消消消失它
//   上下下下,所以整个屏幕脉冲 都像狗牌一样 LED.
// - useEffect [模式 [模式]:当模式变化时,停止旧环(清理),开始新环
//   以新速度前进,我...,我
// - 除了本部分之外,本档案文件还出口 TAG_COLOURS,因此 TagModePicker 和其他文件都使用
//   颜色完全一样
import { useEffect, useRef } from "react"; // 钩钩:绘制后运行代码,保留值
import { TAG_MODES } from "../data/mock";
import { Animated, StyleSheet, Text, View } from "react-native"; // 动动工具和基本构件
// 与模式页面相同的图标 My Dog (components/TagModePicker.js)
import { MaterialCommunityIcons } from "@expo/vector-icons";

// 每种模式的颜色(与的颜色相同顺序)的颜色颜色(与的颜色相同的颜色颜色,与的颜色相同,与的颜色相同,与的颜色颜色相同,与的颜色 TAG_MODES 内 data/mock.js)),来自团队, TAG 设计()GoodFriendDog-TAG-English.pdf)
export const TAG_COLOURS = { friend: "#3E7032", identity: "#4650A0", lost: "#B23A2A", checkin: "#BF6114" }; // 模式 - > 颜色,其他文件也使用此颜色
// 毫米秒为每个模式一眨一眨。 Friend = 0 = 稳态光; 丢失的眨眼最快得到注意。
const BLINK = { friend: 0, identity: 2400, lost: 500, checkin: 900 }; // 每个模式闪闪速度
// 每个模式的屏幕中间显示的名称和图标
const LOOK = { // 模式 - > 名称和图标
  friend: { label: "Friend", icon: "account-multiple" },
  identity: { label: "Identity", icon: "card-account-details" },
  lost: { label: "Lost", icon: "map-marker-question" },
  checkin: { label: "Check-in", icon: "calendar-check" },
};

export default function TagScreen({ mode, height }) { // 输入,以名称拆包
  // useRef 组件寿命保留一个动画编号。
  const glow = useRef(new Animated.Value(1)).current;
  useEffect(() => { // 绘制后开始闪烁
    // 开始完全点亮( 当模式改变中链接时, 也重新显示光线 )。
    glow.setValue(1);
    const speed = BLINK[mode]; // 此模式的闪时间时间
    // 无速度( 友好型): 稳态光, 不需要循环。
    if (!speed) return;
    // 半年中淡化到25 3,5,5,5,5,6,6,6,6,6,6,6,6,6,6,7,7,7,7,7,
    const loop = Animated.loop( // 重复一遍: :
      Animated.sequence([ // 一步一步又一步地:,你好吗?
        Animated.timing(glow, { toValue: 0.25, duration: speed / 2, useNativeDriver: false }), // 逐渐下降到25 %
        Animated.timing(glow, { toValue: 1, duration: speed / 2, useNativeDriver: false }), // 后退至100 %
      ])
    );
    loop.start(); // 开始无止止止脉冲
    // 清理: 当模式改变或屏幕关闭时停止此循环。
    return () => loop.stop();
  }, [mode]); // [模式] = 模式改变后再次运行

  // 此模式的颜色和外观; 身份, 如果模式未知。
  const colour = TAG_COLOURS[mode] || TAG_COLOURS.identity; // 后退退: 身份的颜色
  const look = LOOK[mode] || LOOK.identity; // 后退: 身份名称和图标
  const lost = mode === "lost"; // 仅在丢失模式下为真模式

  // 相互上下两层:,我...,我...,我
  // 1. 其不透明脉冲的颜色层(位置绝对值=填满整个屏幕),
  // 2. 白色内容(icon + name,或LOST 单词),始终完全可见。
  return ( // 绘制标记屏幕
    <View style={[styles.screen, { height: height || 110 }]} accessibilityLabel={"Tag colour: " + look.label}>
      {/* 填满屏幕和脉冲的颜色层 */}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: colour, opacity: glow }]} />
      {/* 模式的图标用白色写(丢失时小于) */}
      <MaterialCommunityIcons name={look.icon} size={Math.min(30, (height || 110) * 0.3)} color="#FFFFFF" />
      {/* 丢失: 通行证必须读取的单词。 其他模式: 仅此模式的名称。 */}
      <Text style={styles.lostText} numberOfLines={2} adjustsFontSizeToFit>
        {lost ? "I AM LOST,\nPLEASE TAKE ME HOME" : TAG_MODES.find(m => m.id === mode)?.screen.replace(" · ", "\n")}
      </Text>
    </View>
  );
}

// 外观(StyleSheet.create 类似工作 CSS屏幕 = 狗牌显示(当光线低时的标记,) = 标记显示(当光线低时的标记, 标记显示)
// 脉搏很容易看,溢出部分隐藏在圆角内,保持颜色。
const styles = StyleSheet.create({
  screen: {
    borderRadius: 16,
    overflow: "hidden",
    backgroundColor: "#000000",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 12,
  },
  label: { fontSize: 22, fontWeight: "700", color: "#FFFFFF" },
  lostText: { fontSize: 17, fontWeight: "800", color: "#FFFFFF", textAlign: "center", letterSpacing: 0.4 },
});
