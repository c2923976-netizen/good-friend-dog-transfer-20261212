// components/Brand.js 至 Good Friend Dog 绘图( 反应- 原动力- svg)
//   使用应用程序标识 DogLogo:两只狗像拼图片一样, 鼻子对鼻子相遇( Finder 想法)狗狗狗
//   用于磁盘屏幕的两半拼图Dog 拼图
//   鬼狗狗的脚影 偷看的扣子和卡片
//
// 给初学者的要点
// - SVG (“可缩放矢量图形”) 绘制数字形状, 而不是使用图片文件, 或, 或, 或
//   所以标识保持任何大小的尖锐 SVG 手机和网络上使用的狗牌。
//     <Svg> 绘图区域。 viewBox=0 0 120 120 = "内,使用120x120电网" 或"不管什么"""""""
//              屏幕上显示绘图的大小(宽/高度)。
//     笔动描述的形状: M = 移动到 H/V = 线跨线/下线,
//              L = 直线到, Q / C = 曲线线, A = 弧, Z = 关闭形状。
//     圆形(中心xx,中心y,半径)/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆形/圆
//     <Deas > + <LinearGradident > + < stop> 定义颜色淡化一次,然后用其代号使用它。
// - 此文件导出多个组件( 没有“ 默认” ), 所以其它文件以名称导入 : 、 或 或 、 或 或
//   { DogLogo, 鬼狗} 导入“./Brand ” ; {
import { useEffect, useRef } from "react"; // 钩钩:在绘制后运行代码,在重新拖放之间保留值
import { Animated, View } from "react-native"; // 动动移动, 视图是一个简单的框
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from "react-native-svg"; // 排 SVG 我们绘制的形状

// 徽标的两半,120×120图,120×120图,120图
// 它们是他们自己的小部件 所以DogLogo和拼图Dougs可以 分享相同的形状。
// <... < < < > > 是一个“碎片”:一种在没有额外的包装的情况下返回若干形状的方法。
// 左斗:奶油体(右上撞, 与另一只狗合, 像拼图一样),
// 黑耳、黑眼、黑鼻子,我可不吃,我吃
function LeftDog() {
  return ( // 左半笔图
    <>
      {/* 右侧有拼图折叠(鼻子)的 雪茄体 */}
      <Path d="M18 36 Q18 26 28 26 H56 V46 C64 42 74 48 74 58 C74 68 64 74 56 70 V94 H28 Q18 94 18 84 Z" fill="#FFF4E6" />
      {/* 左上方的深软耳朵 */}
      <Path d="M21 30 Q32 21 44 30 L37 52 Q25 47 21 30 Z" fill="#3B2A20" />
      {/* 暗眼 */}
      <Circle cx="42" cy="50" r="3.6" fill="#2A1C14" />
      {/* 黑鼻子在撞起点的一端 */}
      <Circle cx="69" cy="57" r="5" fill="#1B1210" />
    </>
  );
}
// 右 Dog: 左侧有凹痕的棕色身体(左侧的鼻子合合身), 黑耳和浅眼。
function RightDog() {
  return ( // 右画右半
    <>
      {/* 左左侧有凹痕的棕色身体,另一鼻子则有凹痕 */}
      <Path d="M62 26 H92 Q102 26 102 36 V84 Q102 94 92 94 H62 V72 C70 76 80 70 80 58 C80 46 70 40 62 44 Z" fill="#7A4524" />
      {/* 右上方的深软耳朵 */}
      <Path d="M99 30 Q88 21 76 30 L83 52 Q95 47 99 30 Z" fill="#3B2A20" />
      {/* 光眼 */}
      <Circle cx="86" cy="62" r="3.6" fill="#FFF4E6" />
    </>
  );
}

// 应用程序标识: 橙色圆形广场, 双只狗都在上面半个。
// Prop: 大小 = 宽度和高度, 以像素表示。 用于警示横幅、 启动画面屏幕、 设置...。
export function DogLogo({ size }) {
  // 每个标识都有自己的梯度id: 使用一个共享的id: 隐藏屏幕上的标识可以“ 刷”
  // Math.random().toString(36).slic(2) 随机生成一串字母/数字, e.g. "k3f9x...".
  // useRef 永久保留这个标志的同样特性(没有), useRef重新抽签后,将产生一个新的ID)。
  const id = useRef("logoBg" + Math.random().toString(36).slice(2)).current;
  // 方形填满了“ URL (# id) ” = “ 用此 id 使用梯度”( 橙色光 暗, 左上 底极 )。
  return ( // 绘制标志
    <Svg width={size} height={size} viewBox="0 0 120 120">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFC07A" />
          <Stop offset="1" stopColor="#E8782F" />
        </LinearGradient>
      </Defs>
      <Rect width="120" height="120" rx="28" fill={"url(#" + id + ")"} />
      <LeftDog />
      <RightDog />
    </Svg>
  );
}

// 合并 = 假 : 狗分开和倾斜; 真理: 它们一起点击 (春季)
// Props: 大小 = 宽度, 以像素表示; 合并 = 真实/ 假的( 父屏幕切换 ) : e.g.扫描后)),我收到了一些关于,我收到了一些关于的
export function PuzzleDogs({ size, joined }) {
  // t 是一个动画编号: 0=除, 1 = 合并。它从任何角度开始 `joined` 现在已经是了
  const t = useRef(new Animated.Value(joined ? 1 : 0)).current;
  // 每次每次 `joined` 修改,弹簧 t 到 0 或 1. 低摩擦 (4) = 弹簧“单击” 组合。, Name, yet, yet, yet,
  useEffect(() => {
    Animated.spring(t, { toValue: joined ? 1 : 0, friction: 4, tension: 70, useNativeDriver: false }).start();
  }, [joined]); // [合 =每次合并修改都再次运行
  // 距离一半的距离有多远:面积为18.%。
  const gap = size * 0.18;
  // 内插将 t (0. 1. 1) 转换为其他值 :
  //   分开(t = 0):左半部由间距移左,倾斜 - 10度,右半右移,倾斜+10度
  //   合并(t=1):在0时(到位,直线)两个
  const leftMove = t.interpolate({ inputRange: [0, 1], outputRange: [-gap, 0] }); // 左侧左侧半幻灯片
  const rightMove = t.interpolate({ inputRange: [0, 1], outputRange: [gap, 0] }); // 右右半向右侧向右侧滑动
  const leftTurn = t.interpolate({ inputRange: [0, 1], outputRange: ["-10deg", "0deg"] }); // 从 -10 度向上向上移 -10 度左半向直线
  const rightTurn = t.interpolate({ inputRange: [0, 1], outputRange: ["10deg", "0deg"] }); // 从+10度向上直直直直
  // 两半都坐在同一个位置(位置绝对,左上角),一个在另一个位置上。
  const box = { position: "absolute", left: 0, top: 0, width: size, height: size * 0.87 };
  // 每一半是自己的 Animated.View,以便移动(, ), 意思是:, translateX并分别转转(旋转) 冰淇淋
  // viewBox狗身上放大了 留下标志的橙色背景 红色的颜色 酸橙色
  return ( // 将两半两半拉一拉一拉
    <View style={{ width: size, height: size * 0.87 }}>
      <Animated.View style={[box, { transform: [{ translateX: leftMove }, { rotate: leftTurn }] }]}>
        <Svg width={size} height={size * 0.87} viewBox="14 20 92 80"><LeftDog /></Svg>
      </Animated.View>
      <Animated.View style={[box, { transform: [{ translateX: rightMove }, { rotate: rightTurn }] }]}>
        <Svg width={size} height={size * 0.87} viewBox="14 20 92 80"><RightDog /></Svg>
      </Animated.View>
    </View>
  );
}

// 扁一色狗形(有眼、耳、鼻子圆洞的身体)。
// Props: 宽度像素( 厚为80 %), 颜色 = 通常非常微弱的颜色, 看起来像水印。
// fillRule 身体内的小眼圈 是一个洞而不是填满 水是用来填充
export function GhostDog({ width, color }) {
  return ( // 绘制光影
    <Svg width={width} height={width * 0.8} viewBox="0 0 100 80">
      <Path
        fill={color} // 父选择的颜色( 通常非常微弱)
        fillRule="evenodd"
        d="M12 78 V34 Q12 12 34 12 H58 Q70 12 76 22 L92 32 Q100 37 95 44 L88 50 Q84 54 76 54 H62 V62 C68 60 73 64 73 69 C73 74 68 78 62 76 V78 Z M52 30 A4 4 0 1 0 52.01 30 Z" // 狗的狗身体, 圆洞的眼睛
      />
      <Path fill={color} d="M16 18 Q26 6 40 14 L34 42 Q20 36 16 18 Z" />
      <Circle cx="93" cy="38" r="5" fill={color} />
    </Svg>
  );
}
