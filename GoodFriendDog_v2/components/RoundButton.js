// components/RoundButton.js - 圆形图标按钮, iOS 样式( 如联系人或相机中的圆按钮)。
// 子体是图标( 音量图标或短文字)。
//
// 上面写着: 小图标按钮, e.g朋友页面的讯息/计划一个行走按钮。
// iOS STYLE: 应用程序光色( 没有梯度, 没有发光) 的平面圆圈; 按下时会暗淡。
//
// 给初学者的要点
// - Props:大小=直径,以像素表示(默认为44,苹果最小舒适的吸水机尺寸),
//   onPress 拍拍时会发生什么 accessibilityLabel 屏幕阅读器的读物(重要)
//   因为图标没有单词, 儿童 = 图标, 位于 < 圆按钮 > 和 < / 圆按钮 > 之间。
// - 一个圆圆=一个方形(宽=高度=大小), borderRadius 半个尺寸 半尺寸
import { Pressable } from "react-native"; // 应用框框 React Native
import { theme } from "../theme"; // 应用程序的共享颜色
import { buzz } from "./Haptics"; // 即时短声

export default function RoundButton({ size, onPress, accessibilityLabel, children }) { // 输入,以名称拆包
  // s = 所用大小(给定一个或44个)。
  const s = size || 44;
  return ( // 绘制什么画
    <Pressable
      onPress={() => { // 点击:
        buzz("light"); // 光振 校
        onPress(); // 运行父/母的动作
      }}
      accessibilityLabel={accessibilityLabel} // 屏幕阅读器(异教徒没有语言)说什么?
      accessibilityRole="button" // 告诉屏幕阅读器这是按钮
      style={({ pressed }) => ({ // 从按住的样式工作 : :
        width: s,
        height: s,
        borderRadius: s / 2, // 大小的半为 = a 圆
        backgroundColor: theme.tintLight,
        alignItems: "center",
        justifyContent: "center",
        opacity: pressed ? 0.6 : 1, // 按下压制时, 将二度低度比 6 0
      })}
    >
      {children}
    </Pressable>
  );
}
