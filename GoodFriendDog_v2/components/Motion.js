// components/Motion.js - 各地使用的小型动画(小动画)React Native 动动)
//   PressScale  手指下垂时挤压 弹簧回弹
//   将狗牌的狗牌链接 LED: 以模式速度闪烁( 0 = 稳态光)
//   给孩子一个当孩子出现时 弹弹弹的小孩
//   拼凑出一连串的 落落狗为主的彩蛋(为"最好的朋友!"),蛋蛋, 鸡蛋
//   脉冲环,如雷达(扫描屏幕)一样,长长和淡化的脉冲环
//
// 关键选择 贝金纳(在下面的每个助手中重复)
// - Animated.Value:一个可以随着时间而平稳变化的数字。我们把它插入一个样式
//   使用 Animated.View / Animated.Text,然后,观点也随之而来。
// - useRef(新(新( Animated.Value(x)))当前:在整个生命期内保留一个动画编号
//   构成部分:没有 useRef,每个重新抽签将产生一个新的从x开始的新的。
// - Animated.spring = 与弹跳移动; = 与弹跳移动; = 与弹跳移动; = 相移; = Animated.timing = 移动时间固定(时间以毫秒计); = = 移动时间固定(时间以毫秒计); = = 移动
//   Animated.sequence = 相互对立; Animated.loop 重复 : 永远重复。 调用. start () 运行它。
// - 内推:将动画数转换为其他范围;, 等, 等 等 等 等 e.g0.1.1 0.4.1 大小,
//   或旋转的0.1 "0deg"。
// - useNativeDriver: 到处都是假的,所以动画也在网络浏览器中运行。
// - useEffect([ : 以 年数计 : 抽签后算 年数 ; 列表中注明何时再行一次 ([ = 仅一次 )。
//   如果 an 返回函数, “清理” 将在下一运行之前运行, 或在部件消失时运行
//   (我们用它来阻止无休止的循环, 以免它们不断在背景中运行)。
import { useEffect, useRef } from "react"; // 钩钩:在绘制后运行代码,保留值
import { Animated, Easing, Pressable, View } from "react-native"; // 动动工具和基本构件
import { buzz } from "./Haptics"; // 短震振动助手

// PressScale:包扎任何内容,使它成为一个按钮, 并会稍稍缩小一点。
// 几乎每个程序( 剪切按钮、 圆按钮、 弗卡、 ) 都使用按钮。
// 方案:儿童 = 里面是什么, 鱼, 鱼, 鱼, 鱼, 鱼, 鱼, 鱼, 鱼, 鱼, onPress 如何在自控, ?,?,?,?,? scaleTo = 其小到多少(0.95 默认) ; = = = 其小到多少 (0.95 默认) ; = = =
// onPressIn / onPressOut 指向下方/上方时可选择的外加回调。
// 顺时便: 手指触碰时的振动 (默认为“ 亮”, “ 无”, 不振动)
// outerStyle:触摸区域本身大小/位置()e.g电网单元格; 样式: 挤压部分, 样式: 缩
export function PressScale({ children, style, outerStyle, onPress, accessibilityLabel, scaleTo, onPressIn, onPressOut, haptic }) { // 上面列出的所有道具, 以名称解开
  // 1=正常体积。
  const scale = useRef(new Animated.Value(1)).current;
  // 小助手: 弹出大小到 `value`高压(160)=快速、快速的动作。, Name, = = 快速、快速的动作。
  function to(value) {
    Animated.spring(scale, { toValue: value, friction: 5, tension: 160, useNativeDriver: false }).start();
  }
  // 直接的让我们知道触摸事件:,我...,我...,我...,我...,我... onPressIn 收缩+振动 收缩+振动
  // onPressOut 回到1岁 onPress 家长的行动 来 来
  // `if (onPressIn) onPressIn();` 只有当父母给回电时,才会给回电。
  return ( // 绘制什么画
    <Pressable
      style={outerStyle} // 触摸区域大小/位置
      onPress={onPress} // 完全自制: 父权行动
      accessibilityLabel={accessibilityLabel} // 屏幕阅读器说什么
      onPressIn={() => { // 手指向下:
        to(scaleTo || 0.95); // MS 键 (95 /%) IP IP IP IP IP
        if (haptic !== "none") buzz(haptic || "light"); // 维伯拉底,除非母母说"没有", 维伯拉底, 除非
        if (onPressIn) onPressIn(); // 运行父母的附加回调,如果有的话
      }}
      onPressOut={() => { to(1); if (onPressOut) onPressOut(); }} // 上指尖: 重新回到正则 + 可选回调
    >
      {/* 中框中此内框遵循缩放值 */}
      <Animated.View style={[style, { transform: [{ scale: scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}

// 闪闪发光的小点 慢慢的消失 就像 LED 狗牌上。
// Props: 颜色、 速度 = 毫秒( 闪烁 0 或 缺失 = 不 闪烁), 大小 = 直径 ( 默认 12 )。
export function BlinkLed({ color, speed, size }) { // 输入,以名称拆包
  // o = 不透明(1 = 完全可见)。
  const o = useRef(new Animated.Value(1)).current;
  // 当速度或颜色发生变化时,再次运行,因此闪烁为新模式重新开始。
  useEffect(() => { // 开始闪闪闪
    // 开始全亮。
    o.setValue(1);
    if (!speed) return; // 稳点光
    // 一半时间到15,另一半时间到100, 并且永远重复。
    const loop = Animated.loop( // 重复一遍: :
      Animated.sequence([ // 一步一步又一步地:,你好吗?
        Animated.timing(o, { toValue: 0.15, duration: speed / 2, useNativeDriver: false }), // 向下减为 15 %
        Animated.timing(o, { toValue: 1, duration: speed / 2, useNativeDriver: false }), // 后退至100 %
      ])
    );
    loop.start(); // 开始无休止闪闪闪
    // 清理: 在新循环开始之前停止旧循环( 或当 LED )) (失踪)
    return () => loop.stop();
  }, [speed, color]); // [速度,颜色] = = 当其中之一更改时再次运行
  const s = size || 12; // 如果没有给定大小, 使用 12 px 12 px
  // 圆点( 圆点) (A)borderRadius = 一半大小) 相同颜色的阴影给出了“光”。
  return ( // 绘制点
    <Animated.View
      style={{
        width: s,
        height: s,
        borderRadius: s / 2, // =一个完美的圆圆
        backgroundColor: color,
        opacity: o, // o 与闪烁值相随
        shadowColor: color, // 发光在 LED自己的颜色颜色
        shadowOpacity: 0.9,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 0 },
      }}
    />
  );
}

// PopIn: 包着东西, 它从小+ 无形 成长到满体大小, 并弹跳
// 第一次出现时。 Props: children, later( 先等待分钟, 一次弹出项目方便) 风格。
export function PopIn({ children, delay, style }) {
  // v = 0 = 1 一次。它既用作不透明,(通过内插)用作大小。
  const v = useRef(new Animated.Value(0)).current;
  // [] = 仅一次,项目首次出现时。
  useEffect(() => { // 启动 跳进
    Animated.spring(v, { toValue: 1, friction: 5, tension: 90, delay: delay || 0, useNativeDriver: false }).start(); // 延迟时间后弹出至 1(0,如果无)
  }, []); // [ ]=仅一次
  // 开始于40 百分位大小,结束于100。
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] });
  return <Animated.View style={[style, { opacity: v, transform: [{ scale: scale }] }]}>{children}</Animated.View>; // 消逝和同时生长
}

// 12个掉在 彩蛋爆裂(每块一块)的 十二个化石, 一块
const CONFETTI = ["🐾", "🧩", "🦴", "🎾", "❤️", "🐾", "🧩", "⭐", "🐾", "🦴", "🎉", "🐾"]; // emoji 片段列表

// 一块: 一个掉下来的emoji。 仅在内面使用( 不出口)。
// Props: 符号 = emoji, 索引 = 列表中的编号。 该索引用于给每个字符
// 方向、速度和旋转略有不同,不需要随机数字。
// (%是“反射器”:指数 = = = = = = = = = = = = = = = = = = =
function Piece({ symbol, index }) {
  // 倒下0 1 一次: 整段旅程 1 : 整
  const fall = useRef(new Animated.Value(0)).current; // 0=秋天开始,1=结束
  // Easing.out(Easing.quad= 启动速度快,结尾处放慢速度(如被扔)。
  useEffect(() => { // 开始下降一次
    Animated.timing(fall, { // 动脉从 0 降为 1
      toValue: 1, // 行程结束
      duration: 1400 + (index % 4) * 250, // 4个不同速度:1.4秒至2.15秒
      delay: (index % 5) * 60, // 相向的块开始
      easing: Easing.out(Easing.quad), // 开始快速, 结束慢
      useNativeDriver: false,
    }).start(); // 运行动画
  }, []); // [ ]=仅一次
  const x = ((index * 37) % 100) - 50; // 左右两侧展开
  // 我们从同样的0.1.1旅程中,得到的是:下行、侧行、旋转(甚至碎片转向一方向), 来,来,来
  // 和不透明(在75英里处,能看见,能见
  const translateY = fall.interpolate({ inputRange: [0, 1], outputRange: [-20, 140 + (index % 3) * 30] }); // 从刚刚从上方坠落到 140-200 px 向下
  const translateX = fall.interpolate({ inputRange: [0, 1], outputRange: [0, x * 2.2] }); // 左右或左右向移动
  const rotate = fall.interpolate({ inputRange: [0, 1], outputRange: ["0deg", (index % 2 ? 260 : -260) + "deg"] }); // 旋转 : 单向的折叠, 单向的折叠
  const opacity = fall.interpolate({ inputRange: [0, 0.75, 1], outputRange: [1, 1, 0] }); // 大部分可见的路径, 最终会消失
  // { translateX { 短为{ 、 { 和 { 的缩略 { { { 、 和 translateX: translateX } (键名和变量名相同)。
  return ( // 绘制 Momoji
    <Animated.Text
      style={{ position: "absolute", left: "50%", top: 0, fontSize: 18, opacity: opacity, transform: [{ translateX }, { translateY }, { rotate }] }} // 开始于中上方,然后与以上值移动
    >
      {symbol}
    </Animated.Text>
  );
}

// 封装: 把它放在屏幕上( ) 、 e.g当一个谜题完成: "最好的朋友!",它就爆发了一次。
// 顶部有1像素高带 外溢“可见” 这样碎片就可以掉到下面下
// pointerEvents "没有"=它从不阻断下面按钮上的窃听器,我...,我...,我
// CONFETTI.map使每个emoji 都有一个 'Piece>; 键={i} 是列表项目的独特名称 React 需要。
export function Confetti() {
  return ( // 绘制条条
    <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, height: 1, overflow: "visible" }}>
      {/* 名单上的每个emoji一个一块 */}
      {CONFETTI.map((symbol, i) => (
        <Piece key={i} symbol={symbol} index={i} />
      ))}
    </View>
  );
}

// 环: 一个圆形的轮廓, 长长和淡化, 一遍又一遍。 仅在脉冲中使用。
// Props: 颜色、大小、延迟( 开始前的米), 快速( 直径=每脉冲1 s, 假 = 2. 4 s )。
function Ring({ color, size, delay, fast }) {
  const v = useRef(new Animated.Value(0)).current; // 0=小和可见,1=大和已消失
  // 时间 `fast` 更改: 重置为 0, 开始一个新的无休止循环, (清理) 停止旧的循环。
  useEffect(() => { // 开始脉动
    const loop = Animated.loop( // 重复一遍: :
      Animated.timing(v, { toValue: 1, duration: fast ? 1000 : 2400, delay: delay, easing: Easing.out(Easing.quad), useNativeDriver: false }) // 增增 0 到 1; 快速 = 1 s, 慢 = 2. 4 s
    );
    v.setValue(0); // 从开始重新开始
    loop.start(); // 启动循环
    return () => loop.stop(); // 清理: 停止旧环环
  }, [fast]); // [快] = = 速度变化时再次运行
  // 其体积从55 %增长到135 %,而从可见80 %下降到无形。
  const scale = v.interpolate({ inputRange: [0, 1], outputRange: [0.55, 1.35] }); // 由55 和 135 种
  const opacity = v.interpolate({ inputRange: [0, 1], outputRange: [0.8, 0] }); // 由80 % 淡化为隐形
  return ( // 绘制环
    <Animated.View
      style={{
        position: "absolute",
        width: size,
        height: size,
        borderRadius: size / 2, // 大小的半为 = a 圆
        borderWidth: 2,
        borderColor: color,
        opacity: opacity, // 随随衰减值而变化
        transform: [{ scale: scale }], // 随数值的增加
      }}
    />
  );
}

// 脉冲:三个环在相互上方, 开始0.8秒分开, 所以总是有一个, 来, 来, 来来来来来
// 正在成长 - "雷达" 正在扫描屏幕上查看。 Props: 颜色、 大小、 快速( 扫描时脉冲更快)。
export function PulseRings({ color, size, fast }) {
  return ( // 绘制三个环
    <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      {/* 三环开始0.0、0.8和1.6秒分开 3个环 */}
      <Ring color={color} size={size} delay={0} fast={fast} />
      <Ring color={color} size={size} delay={800} fast={fast} />
      <Ring color={color} size={size} delay={1600} fast={fast} />
    </View>
  );
}
