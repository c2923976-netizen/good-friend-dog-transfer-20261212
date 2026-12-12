// components/PuzzleBoard.js - 友谊谜题:朋友的照片被四块切成碎片。
// 每次会议都提供一分一分;4分4分=最好的朋友。
// 每块照片显示四分之一的照片: 2x大的图像, 以负差移动。
//
// 放在朋友的页面(friend Detail)和扫描(DogResult)之后。
//
// 给初学者的要点
// - Props: 照片 = 朋友的照片 = 朋友的名字 片段 = 到目前为止有多少次会议 = = 朋友的照片 = 朋友的名字 = 片段 =
//   大小 = 以像素表示的一块宽度。
// - 董事会为2x2:两行()flexDirection "罗",每个都有两块,两
// - 一块我们还没有展示的 虚圆的盒子"??????????
import { Image, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { theme } from "../theme"; // 应用程序的共享颜色
// PUZZLE_SIZE = 4 (有多少块块能完全拼图), 与其它应用程序共享。
import { PUZZLE_SIZE } from "../data/fun";
import { useEffect } from "react"; // 钩钩:在绘制后运行代码
import { Confetti, PopIn } from "./Motion"; // 彩色爆破 + 流行动画
import { buzz } from "./Haptics"; // 短震振动助手

// 一块: 指数 0 左上、 右上、 右下、 左下、 3 右下
// Props: 照片、 索引( 哪个季度), 拥有( 如果此片挣得, 则实际), 大小( 像素)。
function Piece({ photo, index, have, size }) {
  // 尚未赚到: 空的空虚折叠方形, 上面写着“ ”。
  if (!have) { // 尚未挣得的一块块?
    return ( // 将空的折叠方形改为
      <View style={[styles.empty, { width: size, height: size }]}>
        <Text style={styles.question}>?</Text>
      </View>
    );
  }
  // 如何显示四分之一 : 照片是 2x 2 的大小, 隐藏在隐藏的盒子中
  // 照片外外外的一切都(外边的“隐藏”),然后用负差滑动照片:,我哋用负差滑动照片:,我哋
  //   右手片(指数1和3,奇数)用一块左滑动 =================================
  //   底部的碎片(指数2和3) 以一个块滑动 =========================
  const left = index % 2 === 1 ? -size : 0; // 右手右手碎片: 向左滑动照片
  const top = index >= 2 ? -size : 0; // 底底片: 将照片向上滑动
  // 每一块一到,每一块一一一一一一一
  return ( // 绘制挣得的一块
    <PopIn style={{ width: size, height: size, overflow: "hidden", borderRadius: 6 }}>
      {/* 照片 2x大, 移动到四分之一的节目 */}
      <Image source={photo} style={{ width: size * 2, height: size * 2, marginLeft: left, marginTop: top }} />
    </PopIn>
  );
}

// 整个板:左侧的2×2块,右侧的“PUZZLE n / 4”(和“最好的朋友!”)。
export default function PuzzleBoard({ photo, name, pieces, size }) { // 输入,以名称拆包
  // 食物只够吃, 最多只够吃4只(狗的聚会次数比狗多)。
  const have = Math.min(pieces, PUZZLE_SIZE);
  // 当一切物物被创造的时候,美的真理。
  const done = have >= PUZZLE_SIZE;
  // 最好的朋友: 以彩面画来强烈振动
  // [成 = 运行时间 `done` 更改( 因此当拼图完成时它会嗡嗡叫一次, 而不是在每次重画时)。
  useEffect(() => { // 绘制后运行 :
    if (done) buzz("success"); // 拼图完成: 快乐振动
  }, [done]); // [干 = 仅在已修改时才
  // `have > 0`, `have > 1`...=第1次会议显示第0页,第2次会议显示第1页等等。
  // `done ? <Confetti /> : null` = 只有在拼图完成时才涂上彩色; 棋盘也转橙色。
  return ( // 绘图板
    <View style={styles.box}>
      {/* 最好的朋友:一连串的纸面 */}
      {done ? <Confetti /> : null}
      {/* 橙色框架完成时, 灰色或其它 */}
      <View style={done ? styles.boardDone : styles.board}>
        {/* 上列: 第1次会议的 第0页 第2次会议的 第1页 */}
        <View style={styles.row}>
          <Piece photo={photo} index={0} have={have > 0} size={size} />
          <Piece photo={photo} index={1} have={have > 1} size={size} />
        </View>
        {/* 底线:第3和第4次会议的第2和第3部分 */}
        <View style={styles.row}>
          <Piece photo={photo} index={2} have={have > 2} size={size} />
          <Piece photo={photo} index={3} have={have > 3} size={size} />
        </View>
      </View>
      <View style={styles.info}>
        <Text style={styles.label}>PUZZLE</Text>
        <Text style={styles.count}>
          {have} / {PUZZLE_SIZE}
        </Text>
        {/* 最好朋友! 只有在谜题完成时 */}
        {done ? <Text style={styles.best}>🧩 Best friends!</Text> : null}
      </View>
    </View>
  );
}

// 外观(StyleSheet.create 类似工作 CSS). `board` =灰色框架, = 灰色框架, = 灰色框架, `boardDone` 完成时橙色框。
const styles = StyleSheet.create({
  box: { flexDirection: "row", alignItems: "center", gap: 16 },
  board: { gap: 3, padding: 4, borderRadius: 10, backgroundColor: theme.line },
  boardDone: { gap: 3, padding: 4, borderRadius: 10, backgroundColor: "#F2893B" },
  row: { flexDirection: "row", gap: 3 },
  empty: {
    borderRadius: 6,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#C7C7CC",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  question: { fontSize: 18, fontWeight: "bold", color: "#C7C7CC" },
  info: { flex: 1, gap: 4 },
  label: { fontSize: 12, fontWeight: "bold", color: theme.muted },
  count: { fontSize: 22, fontWeight: "bold", color: theme.text },
  text: { fontSize: 14, color: theme.muted },
  best: { fontSize: 14, fontWeight: "bold", color: "#B4530F" },
});
