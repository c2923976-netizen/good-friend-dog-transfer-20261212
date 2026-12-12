// components/OwnerAvatar.js 业主的全照,像 iOS 联系人/苹果账户。
// 如果所有者选择了照片( 设置, 账户), 照片显示该照片, 否则其首字母缩写
// 苹果灰色梯度圆(分形+地图+连结W3S2)上的“Ann Lee” “AL”。
//
// 显示所有者的所有地方 -- -- 设置顶端的账户卡,账户,
// 屏幕,所有者行, 和, 和, 和, 和, 和, 和, 和, My Dog 编辑配置文件页面。他们都读同样的 tag.profile.ownerPhoto,
// 以同时更新每张照片。
//
// 给初学者的要点
// - Props: 名称 = 拥有者全名, 照片 = 选定图片( 或空), 大小 = 圆圆宽度
//   以像素为单位( 如未给定, 60)。
// - 线性Gradicent(从远光线梯度)是一个背景从一种颜色淡化到另一种颜色的视图。
// - 任何规模上 `size`,所以同一个部件的大小工作。
import { Image, StyleSheet, Text } from "react-native"; // React Native 构建构件
import { LinearGradient } from "expo-linear-gradient"; // 框中颜色淡化(灰色圆)的框

export default function OwnerAvatar({ name, photo, size }) { // 输入,以名称拆包
  // s = 使用大小:给定一个,或默认60。
  const s = size || 60;
  // 选中了一张照片: 显示为圆形( 宽=高度= s, s), 或 ) borderRadius = 秒半)。
  if (photo) return <Image source={photo} style={{ width: s, height: s, borderRadius: s / 2 }} accessibilityLabel={name} />;
  // 一步步构建初始值( 每行在前面的直线结果上工作) :
  //   (名称, "?" "?") 使用 "?" 如果没有名称, 则使用 " "?"
  //   trim () 在起始和结束时删除空格
  //   .split(/\s+/) 按连续空白拆分为单词，例如得到 ["Ann", "Lee"]。
  //   . filter (...) 投下空单词( 空名称给 ["] )
  //   .selice( 0. 2) 最多保留前两个字
  //   .将每个词都转成首字母,在首都.["A","L"]....
  //   . join (") 把它们粘在一起. "AL".起来起来
  const initials = (name || "?") // 首字母首字母缩写完成后, 我...,我... e.g. 'AL'
    .trim()
    .split(/\s+/)
    .filter((word) => word !== "")
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
  // 字母是圆的40%,所以总是适合的。
  return ( // 无照片:绘制首字母圆
    <LinearGradient colors={["#A5A9B3", "#858A94"]} style={[styles.circle, { width: s, height: s, borderRadius: s / 2 }]}>
      {/* 圆的 40 英文字母 `?' */}
      <Text style={[styles.text, { fontSize: s * 0.4 }]}>{initials || "?"}</Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  circle: { alignItems: "center", justifyContent: "center" },
  text: { fontWeight: "600", color: "#FFFFFF" },
});
