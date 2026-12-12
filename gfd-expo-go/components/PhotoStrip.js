// components/PhotoStrip.js - 狗的照片作为小白卡(小白卡)My Dog标题,计数,
// 前四张照片一行( 最后一个显示“ +n”, 更多时显示 +n )。 挂起画廊。
// 数据向下( 光), 事件向上( 数据向上) ()onPress:回调道具道道道 (W5S2, E3).
//
// 看着(看)iOS, 2026年12月 : 平白组,圆角( 弧点12, 没有阴影), 类似, 12 :, 12
// 区域区域内 iPhone 列表;照片为小圆形正方形(弧线8)。
//
// 给初学者的要点
// - 方案(投入):
//     照片=一组有照片对象的数组(列表);每个对象都有.photo显示
//     onPress = 被监听卡片(屏幕打开画廊)时会发生什么情况
//     空=没有照片时显示的文本
//     accessibilityLabel = 屏幕阅读器上说什么(默认为“公开照片”) = 屏幕阅读器上
// - 整张卡片是大按钮(可移动),所以在任何地方敲门就打开画廊。
//   其样式是 { 按住 } 的函数 : 牌在手指上时会稍稍淡化( 偏差 0. 6 )。
import { Image, Pressable, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme } from "../theme"; // 应用程序的共享颜色
// 嗡嗡声=手机短短振动(网络上没有) 声= 手机上短振动(网络上没有)
import { buzz } from "./Haptics";

export default function PhotoStrip({ photos, onPress, empty, accessibilityLabel }) { // 输入,以名称拆包
  // 前四张照片(剪辑(0,4)复制0.3项;如果清单较短,则少)。
  const first = photos.slice(0, 4); // 适合行内的照片
  // 有多少照片没有显示( “ +n” 标签)。
  const more = photos.length - first.length; // 隐藏照片数,“+n”“+n”
  // 上行:图标,“hotos”, 数和切换(,)。
  // 然后是双年制的:没有照片, `empty` 文本;否则,一行为4平方单元格。
  // 每个单元格: 豆腐 豆 `first[i] ? <Image/> : null` = 照片,如果该地点有照片; = 照片; = 照片,如果该地点有照片; = 照片;
  // `i === 3 && more > 0 ? ... : null` = 仅在第四单元格中,如果有其他单元格,则使用“+n”的暗层。
  return ( // 绘制什么画
    <Pressable
      onPress={onPress} // 启动: 屏幕打开画廊( 活动上)
      onPressIn={() => buzz("light")} // 当手指触碰时小小滴答
      accessibilityLabel={accessibilityLabel || "Open photos"} // 使用给定标签,或“打开照片”
      style={({ pressed }) => [styles.card, { opacity: pressed ? 0.6 : 1 }]} // 按下时淡色到 60 % 时淡化到 60 %
    >
      <View style={styles.top}>
        <Ionicons name="images-outline" size={22} color={theme.tint} />
        <Text style={styles.title}>Photos</Text>
        {/* 有多少张照片 */}
        <Text style={styles.count}>{photos.length}</Text>
        <Ionicons name="chevron-forward" size={17} color={theme.chevron} />
      </View>
      {photos.length === 0 ? ( // 还没有照片吗?
        <Text style={styles.empty}>{empty}</Text>
      ) : ( // 其它:光线
        <View style={styles.row}>
          {/* 总是 4 个位, 所以照片保持相同大小 */}
          {[0, 1, 2, 3].map((i) => ( // 4 个位数各为一个单元格
            <View key={i} style={styles.cell}>
              {/* 只有当这个地方有照片时 */}
              {first[i] ? <Image source={first[i].photo} style={styles.photo} /> : null}
              {i === 3 && more > 0 ? ( // 第四单元格和更多剩下的照片:显示“+n”
                <View style={styles.more}>
                  <Text style={styles.moreText}>+{more}</Text>
                </View>
              ) : null}
            </View>
          ))}
        </View>
      )}
    </Pressable>
  );
}

// 外观(StyleSheet.create 类似工作 CSS主题*是应用程序的共享颜色和大小。
const styles = StyleSheet.create({
  // 白白整组: 半径 12 ()theme.radius),没有阴影
  card: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 14, gap: 10 },
  top: { flexDirection: "row", alignItems: "center", gap: 10, paddingHorizontal: 2, minHeight: 28 },
  title: { flex: 1, fontSize: 17, fontWeight: "600", color: theme.text },
  // 计数数数数数数数 iOS 二次灰色, 如设置行右侧的值
  count: { fontSize: 17, color: theme.muted },
  row: { flexDirection: "row", gap: 6 },
  // 弹性1=4个单元格的宽度相等; = 4个单元格的宽度相等; = 4个单元格的宽度相等; = 4个单元格的宽 aspectRatio 1 = 每一个大小为宽(平方尺)。
  // borderRadius 8+溢出“隐藏”=小圆形方块。
  cell: { flex: 1, aspectRatio: 1, borderRadius: 8, overflow: "hidden", backgroundColor: theme.background },
  photo: { width: "100%", height: "100%" },
  // 第四张照片上显示的黑色层(所有四个边缘为0=覆盖整个单元格)。
  more: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "rgba(0,0,0,0.45)", alignItems: "center", justifyContent: "center" },
  moreText: { fontSize: 20, fontWeight: "600", color: "#FFFFFF" },
  empty: { fontSize: 15, color: theme.muted, paddingHorizontal: 2, paddingBottom: 4 },
});
