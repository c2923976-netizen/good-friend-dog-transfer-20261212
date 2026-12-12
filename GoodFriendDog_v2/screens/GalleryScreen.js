// screens/GalleryScreen.js - 狗的照片:网格;用鼠标看大狗的照片(如狗的照片,或取走自己的照片)。
//   我的狗: 主人加照片( 组件/ 组件/ 部件/ 部件/ 部件)pickPhoto朋友的狗:浏览其主人共享的东西。
// 狗只拿到狗的ID狗的ID狗的ID狗的ID狗的ID狗的ID狗的ID狗的ID狗的ID狗的ID狗 (W6S1, slide 9) 并在一个数据源中找到照片()dogGallery).
//
// 你怎么到这里的:,你怎么到这儿来的?,你怎么到这儿来?,你怎么到 My Dog ,照片条(“照片”),或朋友的页面“照片”。,
// navigation.navigate("Gallery",{id, back}) 屏幕存在于 My Dog 和朋友堆叠。
// 参数: id = 哪个狗; 返回 = 后按钮上的单词(")My Dog或朋友的名字))
// DATA:读取照片 dogGallery和类似 tag.likes修改它们修改它们
// addGalleryPhoto, removeGalleryPhoto 和 toggleLike (全部在 data/tagSimulator.js).
// 入门要点：
// - 路标+发现:决定这是谁的狗(我的一个或朋友的狗)。
// - 国家: `tag` (虚拟狗牌的实时副本)和 (虚拟狗牌的实时副本)和 `openId` 照片是张大或空的。
// - 在照片阵列上绘制地图,以绘制网格; 年限和 & 显示/ 隐藏部件。
// - 大观众在网格的TOP上(位置为“绝对”),而不是作为新屏幕。
// - 网格细胞在被利用时挤压一点()PressScale)查看者的白色图标按钮是按键
//   ,在按下时淡化(不透明 0.6),就像 iOS 按钮; 下面的查看按钮绘制其中之一。
// - 样式页:看底部( 底部) (S) ) 、iOS 样式, 2026年12月; 网格使用, Name, Dec 2026 flexWrap 将行数改为 3。
import { useEffect, useState } from "react"; // 反应钩: 绘制后运行代码, 记住状态
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"; // 屏幕内嵌的构件
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 应用程序的共享颜色
import { FRIENDS } from "../data/mock"; // 朋友的狗(模拟数据)
import { getTag, onTagChange, dogGallery, addGalleryPhoto, removeGalleryPhoto, toggleLike } from "../data/tagSimulator"; // 读取和修改照片的标记符
import BackButton from "../components/BackButton"; // 蓝色后向链接
import PillButton from "../components/PillButton"; // 较大 iOS 按钮
import { PopIn, PressScale } from "../components/Motion"; // 动画: 出现, 点击挤压
// 嗡嗡声=用户按钮使用的手机短短振动(网络上没有动静)。
import { buzz } from "../components/Haptics";
// pickPhoto 打开照相采集器(浏览器文件采集器在网上,照片库在电话上)。
import pickPhoto from "../components/pickPhoto";

// 黑色照片查看器的一个圆触点图标按钮( 关闭、 之前的、 如删除、 下一个)。
// 方案 : 好吃 : 好吃 onPress (掌声), 玉米, accessibilityLabel 儿童(图标),。
// 手机上的小小窃听器,图标在手指上时,会逐渐淡化到60 百分之60 iOS (着重)), 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草 草
function ViewerButton({ onPress, accessibilityLabel, children }) { // 组件:查看器的一个图标按钮
  return ( // 按钮的外观
    <Pressable
      onPress={() => { // 点击:
        buzz("light"); // 小振动
        onPress(); // 然后执行按钮自己的动作
      }}
      accessibilityLabel={accessibilityLabel} // 屏幕阅读器的单词
      style={({ pressed }) => [styles.viewerButton, { opacity: pressed ? 0.6 : 1 }]} // 被按下时淡化时淡化
    >
      {children}
    </Pressable>
  );
}

export default function GalleryScreen({ route, navigation }) { // 屏幕,导出为,导出为 App.js 能够使用
  // 虚拟狗牌的真版:新照片或类似照片重画屏幕。
  const [tag, setTag] = useState(getTag()); // 狗牌副本, 保存在状态
  useEffect(() => { // 第一次抽取后运行
    onTagChange(setTag); // 在每个狗牌更改上重新拖过
  }, []); // [ ] = 仅运行一次
  const [openId, setOpenId] = useState(null); // 显示大或空照片

  // 屏幕每次绘制时, 参数和标记的值都得到验证 :
  const dogId = route.params.id; // 皮拉图的狗id
  const mine = tag.dogs.find((d) => d.id === dogId); // 一只狗 我可以加和删除照片
  // `mine || ...`:找到狗就用我的狗,否则就看看朋友名单。
  const dog = mine || FRIENDS.find((f) => f.id === dogId);
  const photos = dogGallery(tag, dogId); // 此狗的照片( 阵列)
  // 列表中的开放照片位置( 没有打开照片 ) ( - )。 需要为上一张/ 下一张。
  const index = photos.findIndex((p) => p.id === openId);
  // 开放的相片对象,或当查看者关闭时为无效。
  const open = index >= 0 ? photos[index] : null;

  // 添加牌:等待用户取照片, 然后添加到狗的画廊。
  async function addPhoto() { // async = 此函数可以等待拾取器
    const photo = await pickPhoto(); // 等待所选照片( 或 null)
    if (photo) addGalleryPhoto(photo, dogId); // 仅选择照片时添加
  }
  // 查看器中的垃圾按钮 : 删除打开的照片, 然后显示下一个
  // 或上一个。如果剩下的一文,你应当关闭观众。
  function removeOpen() { // 被垃圾按钮调用按钮
    const after = photos[index + 1] || photos[index - 1]; // 下一张照片,或上一张照片
    removeGalleryPhoto(open.id, dogId); // 删除此狗的公开照片
    setOpenId(after ? after.id : null); // 显示该照片,如果未剩下照片则关闭
  }

  // 莱尤特:,
  // A 页面(可滚动):后按钮、“< dog>照片”+计数、空信息、
  //    照片(我的狗:先填一个“添加”牌), 以及当我画廊空的时候“添加” 按钮。
  // B. 查看器,仅在照片打开时才使用:
  //    · 最上层的日期、大照片和前层日期,例如 · 清除 · 下层。
  return ( // 绘制整个屏幕
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* `route.params.back || "Back"`:使用给定单词,或“如果未通过则返回” */}
        <BackButton label={route.params.back || "Back"} onPress={() => navigation.goBack()} />
        {/* 标题和“n照片”(+“由朋友狗的“所有者”共享”) */}
        <PopIn>
          <Text style={styles.title}>{dog.name}'s photos</Text>
          <Text style={styles.sub}>
            {photos.length} {photos.length === 1 ? "photo" : "photos"}
            {mine ? "" : " · shared by " + dog.ownerName}
          </Text>
        </PopIn>

        {/* 空状态 (W6S1, slide 27) */}
        {/* 只为朋友的狗(我的狗用添加牌和按钮代替了我的狗) */}
        {photos.length === 0 && !mine ? <Text style={styles.empty}>No photos yet</Text> : null}

        {/* 网格:一行3张照片()flexWrap; 我的狗开始用一个“添加”瓷砖 */}
        <View style={styles.grid}>
          {mine ? ( // 只会为我自己的狗添加瓷砖
            <PressScale outerStyle={styles.cell} onPress={addPhoto} accessibilityLabel="Add a photo" scaleTo={0.94} style={styles.addTile}>
              <Ionicons name="camera" size={28} color={theme.tint} />
              <Text style={styles.addText}>Add</Text>
            </PressScale>
          ) : null}
          {/* 每张照片一张牌(p), 插在 openId,打开查看器。
              白色的小心在照片上展示我很喜欢。 */}
          {photos.map((p) => ( // 每张照片一张一张
            <PressScale key={p.id} outerStyle={styles.cell} onPress={() => setOpenId(p.id)} accessibilityLabel={"Open photo from " + p.date} scaleTo={0.96} style={styles.tile}>
              <Image source={p.photo} style={styles.photo} />
              {tag.likes[p.id] ? <Ionicons name="heart" size={18} color="#FFFFFF" style={styles.tileHeart} /> : null}
            </PressScale>
          ))}
        </View>
        {/* 我的狗还没有照片, 还有一个大“ 添加照片” 按钮 */}
        {mine && photos.length === 0 ? <PillButton title="Add a photo" onPress={addPhoto} /> : null}
      </ScrollView>

      {/* 一张大、黑色的相片: 近 近 日期 象 移除(地雷) 之前 / 下一张 */}
      {/* 只有在照片打开时才画。 它出现在滚动视图之后, 所以它就坐在上面。 */}
      {open ? ( // 仅在照片打开时查看
        <View style={styles.viewer}>
          {/* 顶部栏:关闭( 设置) openId 返回到 无效的一页)、日期、以及相同日期的空框
              右侧的大小,使日期完全保持在中间 */}
          <View style={styles.viewerBar}>
            <ViewerButton onPress={() => setOpenId(null)} accessibilityLabel="Close photo">
              <Ionicons name="close" size={26} color="#FFFFFF" />
            </ViewerButton>
            <Text style={styles.viewerDate}>{open.date}</Text>
            <View style={styles.viewerButton} />
          </View>
          {/* resizeMode “ 容器” = 显示整张照片, 不作裁剪 */}
          <Image source={open.photo} style={styles.viewerPhoto} resizeMode="contain" />
          {/* 下巴。如果这不是第一张照片,则仅上一个。
              当缺少按钮时, 空框可以防止布局跳动。
              心: 喜欢时填满粉红色, 不喜欢时提纲; toggleLike 开关。
              垃圾:只在我的狗的照片上。 */}
          <View style={styles.viewerBar}>
            {index > 0 ? ( // 而非第一张照片:显示上一张
              <ViewerButton onPress={() => setOpenId(photos[index - 1].id)} accessibilityLabel="Previous photo">
                <Ionicons name="chevron-back" size={26} color="#FFFFFF" />
              </ViewerButton>
            ) : ( // 第一张照片:一个空框,代替
              <View style={styles.viewerButton} />
            )}
            <View style={styles.viewerMiddle}>
              <ViewerButton onPress={() => toggleLike(open.id)} accessibilityLabel={tag.likes[open.id] ? "Unlike" : "Like"}>
                <Ionicons name={tag.likes[open.id] ? "heart" : "heart-outline"} size={28} color={tag.likes[open.id] ? "#FF375F" : "#FFFFFF"} />
              </ViewerButton>
              {mine ? ( // 垃圾垃圾只在我的狗的照片上
                <ViewerButton onPress={removeOpen} accessibilityLabel="Remove this photo">
                  <Ionicons name="trash-outline" size={25} color="#FFFFFF" />
                </ViewerButton>
              ) : null}
            </View>
            {index < photos.length - 1 ? ( // 上一张不是上一张照片:显示下一张
              <ViewerButton onPress={() => setOpenId(photos[index + 1].id)} accessibilityLabel="Next photo">
                <Ionicons name="chevron-forward" size={26} color="#FFFFFF" />
              </ViewerButton>
            ) : ( // 最后一张照片: 空框, 代替
              <View style={styles.viewerButton} />
            )}
          </View>
        </View>
      ) : null}
    </View>
  );
}

// 性爱。
const styles = StyleSheet.create({ // 立即创建所有样式
  // 页面、标题和空白信息。
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(44), gap: 12, paddingBottom: 30 },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  sub: { fontSize: 15, color: theme.muted, marginTop: 4 },
  empty: { color: theme.muted, fontSize: 16, textAlign: "center", marginTop: 30 },
  // 3行:每个单元格为宽度的三分之一,用草签打上一个小空格
  // flexWrap “ 换行” 将第四张牌移到新线上; : : ; aspectRatio 每个牢房1个方格 来 給我
  // 负差取消边缘单元格的外边垫,使网格与标题排队。
  grid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -3 },
  cell: { width: "33.333%", aspectRatio: 1, padding: 3 },
  // 小型圆角角(6)和灰色占位符颜色,照片上载,如 iOS 照片网格 照片网格
  tile: { flex: 1, borderRadius: 6, overflow: "hidden", backgroundColor: theme.line },
  photo: { width: "100%", height: "100%" },
  // 小心被钉在瓷砖的右下角
  tileHeart: { position: "absolute", right: 6, bottom: 6 },
  // “添加”瓷砖:平面光- 平面平面()iOS 橙色相机和标签 来 来
  addTile: { flex: 1, borderRadius: 6, backgroundColor: theme.tintLight, alignItems: "center", justifyContent: "center", gap: 2 },
  addText: { fontSize: 15, fontWeight: "600", color: theme.tint },
  // 观众(黑色,像 iOS 图片查看器, 带有白色图标 :
  // 以左/右/上/下巴0 = 覆盖整个屏幕的黑色“绝对”表示。
  // viewerPhoto 具有弹性:1, 因此照片会显示两个条之间的所有高度。
  viewer: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: "#000000", paddingTop: topSpace(50), paddingBottom: 24 },
  viewerBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 12 },
  viewerMiddle: { flexDirection: "row", gap: 18 },
  viewerButton: { width: 48, height: 48, alignItems: "center", justifyContent: "center" },
  viewerDate: { fontSize: 17, fontWeight: "600", color: "#FFFFFF" },
  viewerPhoto: { flex: 1, width: "100%", marginVertical: 10 },
});
