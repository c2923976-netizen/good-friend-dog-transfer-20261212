// screens/EditProfileScreen.js — My Dog 编辑配置文件( N) 同步
// 输入/ 编辑配置文件和照片, 链接狗牌 ID, Save evenc (流程图, Tab 1)。
// 正常 / 丢失是开关 My Dog (反馈:它隐藏得太深)。
//
// 看着(看)iOS2026年12月:像编辑联系人 iPhone - 蓝色 ", My Dog"后链接,
// 中间有一张大圆圆的图片 上面有蓝色的“编辑”链接 然后是一份白色的分组列表
// 左侧的标签和每行右侧的文本框。
//
// 你怎么来的:,你怎么样???,你怎么样??????????? My Dog 选项卡,点击狗的照片。,这电话,这叫 navigation.navigate(“编辑文件”), 盐, 盐, 盐, 盐, 盐, 盐,
// 将屏幕按在 My Dog 堆叠 My Dog回到过去 回來
// DATA: 文本框开始使用活动狗的名称、 品种、 年龄和狗牌 ID ()getMyDog()).
// Save- 同步将它们发送到虚拟狗牌 syncProfile(......) 立即保存新照片
// 与 setDogPhoto阅读狗牌以显示当前照片和正常/丢失状态。
// 入门要点：
// - 小型次级构成部分(外地)用不同道具编写一次,4次使用。
// - 国家:一 useState 增加,加,加,加, `sync` (配置文件保存了吗? ) `tag`.
// - 控制输入:框显示国家值;打字更新状态。
// - 停止/等待:等待照相机完成照相,然后使用照片。
// - 压缩样式函数: 样式={({ 按住} } = >...} 被按住时会淡掉照片/ 链接 ({ 按住 } ) (iOS).
// - 样式示示: 查看底部, 使用 theme.js 颜色。
import { useEffect, useState } from "react"; // 反应钩:状态和运行时效果
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 构建构件
import { theme, topSpace } from "../theme"; // 共享颜色和间距
import { syncProfile, getMyDog, getTag, onTagChange, activeDog, setDogPhoto } from "../data/tagSimulator"; // 虚拟狗牌工具NameName
import BackButton from "../components/BackButton"; // "‹ My Dog" 后链接
import PillButton from "../components/PillButton"; // 大圆四重键
// 嗡嗡声=手机短短振动(网络上没有) 声= 手机上短振动(网络上没有)
import { buzz } from "../components/Haptics";
// pickPhoto 打开照相机。有两个版本()pickPhoto.web.js 用于浏览器, 和 花 子 、 和 花 子 、 和 花 子 、
// pickPhoto.js 自动取出正确的一个。
import pickPhoto from "../components/pickPhoto";

// 一字段:标签和受控 TextInput (W5S2, E1)
// iOS 窗体行:左侧的黑标签,右侧的文字框(右对齐的文字)。
// Props: 标签( 显示的名称和占位符)、 值( 当前文本) 、 或 或
// onChangeText 最后(tride = 本行下无线)。
function Field({ label, value, onChangeText, last }) { // 从一个对象中拆开的 press 等
  // 外部视图外视图 paddingLeft 16 和 16 和 内 线画线, 所以头发线
  // 开始于左边缘的 16 点, 类似 iOS 列表中。
  return ( // 划什么行的绘图
    <View style={styles.field}>
      {/* 最后一行没有线条( null =不增加样式) */}
      <View style={[styles.fieldInner, last ? null : styles.separator]}>
        <Text style={styles.fieldLabel}>{label}</Text>
        <TextInput
          value={value} // 框中,框中显示以状态保存的文本
          onChangeText={onChangeText} // 每次键键每次返回父键
          placeholder={label} // 框为空时灰色提示
          placeholderTextColor="#C7C7CC"
          style={styles.input}
          accessibilityLabel={label} // 由屏幕阅读器大声朗读
        />
      </View>
    </View>
  );
}

export default function EditProfileScreen({ navigation }) { // 屏幕; 导航返回
  // 全部 useState 第一条线,每数据一元 (W5S1, Rules of Hooks)
  // 每个框以狗牌已经知道的关于活动狗的内容为开头。
  const [name, setName] = useState(getMyDog().name); // 名称框
  const [breed, setBreed] = useState(getMyDog().breed); // 育种盒
  const [age, setAge] = useState(getMyDog().age); // 年龄框
  const [tagId, setTagId] = useState(getMyDog().tagId); // 标记 ID 框
  const [sync, setSync] = useState("synced"); // "脏","圣歌","失败",我说,
  // 狗牌副本:照片和正常/ 丢失状态显示一有变化, 即在此显示
  const [tag, setTag] = useState(getTag());
  useEffect(() => { // 第一次绘图后运行一次
    onTagChange(setTag); // 狗牌时更改标记时重新拖曳
  }, []); // [ ]=仅一次

  // 每个更改都标记配置未保存
  // 更改( 更改)setName返回新的函数(text) = > {...}。该新函数就是
  // 文本框中文本会调用每个键盘:它会存储文本,并标记配置文件“脏” (未保存)。
  // 写过它,曾经让我们 不再重复同样的两行 对所有四个盒子。
  function change(setter) { // 设置计算器 = 框中要更新的状态
    return (text) => { // 函数 文本框将随新文本调用
      setter(text); // 保留已输入的文本
      setSync("dirty"); // 显示“ 未保存”
    };
  }

  // 保存( Save) 同步 : 将配置文件发送到( 虚拟) 狗牌; 它回答“ 同步” 或“ 失败 ”。
  // W7 也发出同样的呼唤 Node-RED测试“失败”:虚拟狗牌,排水电池。
  // syncProfile 返回“senced”或“failed”;我们存储该回答,以便状态行更新。
  function saveAndSync() { // 调用 Save + 同步( 或重试) 时运行
    setSync(syncProfile({ name: name, breed: breed, age: age, tagId: tagId })); // 把所有四个箱子都送去, 保留答覆
  }

  // 新照片: 立即保存( 如照片应用), 不需要保存
  // `async` + `await`:选择照片需要时间(用户选择),所以我们等待答案。
  // 如果用户取消, 照片是空的, 我们什么都不做。
  async function changePhoto() { // async = 此函数可以等待
    const photo = await pickPhoto(); // 等待用户选择( 或取消)
    if (photo) setDogPhoto(photo); // 仅在真正选中照片时才保存
  }

  // 以下布局中使用的短名。
  // activeDog(tag) = 设置中目前选择的狗(应用程序支持多只狗)。
  const lost = activeDog(tag).status === "lost"; // 当狗被报告丢失时, 狗的真面目
  const failed = sync === "failed"; // 当上次同步不工作时为真

  // 劳尤特,从上到下:,
  // 1. "< My Dog"后按钮。
  // 2. 标题,中心:圆光照、蓝色“编辑”链接、名称和普通/Lost的绿色/红点。
  // 3. 白组名单,分为四行:姓名、养殖、年龄、标记识别号。 :
  // 4. "Save- 同步"按钮。
  // 5. 一个状态行: 未保存 / ─ 同步 / 同步 / 同步失败 (+ Restry)。
  return ( // 屏幕绘制什么
    <ScrollView style={styles.screen} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        {/* goBack关闭此屏幕并返回到 My Dog */}
        <BackButton label="My Dog" onPress={() => navigation.goBack()} />

        <View style={styles.header}>
          {/* 将照片( 或“ 编辑” 挂在下面) 进行修改。 它会稍稍淡化, 并按住。 */}
          <Pressable onPress={changePhoto} onPressIn={() => buzz("light")} accessibilityLabel="Change photo" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <Image source={activeDog(tag).photo} style={styles.avatar} />
          </Pressable>
          {/* 蓝色蓝色蓝色蓝色蓝色 iOS 照片下“编辑”链接(与拍摄照片相同) 冰激凌 ) */}
          <Pressable onPress={changePhoto} onPressIn={() => buzz("light")} accessibilityLabel="Edit photo" style={({ pressed }) => ({ opacity: pressed ? 0.3 : 1 })} hitSlop={8}>
            <Text style={styles.editPhoto}>Edit</Text>
          </Pressable>
          {/* 打字时名更新; 如果框为空, 则名“ 我的狗 ”。 丢失时点是红色。 */}
          <Text style={styles.title}>{name === "" ? "My dog" : name}</Text>
          <View style={styles.statusRow}>
            <View style={lost ? styles.dotRed : styles.dotGreen} />
            <Text style={styles.statusText}>{lost ? "Lost" : "Normal"}</Text>
          </View>
        </View>

        {/* 栏眉(13 pt 灰色首页,) iOS) 高于白组 */}
        <Text style={styles.groupTitle}>DOG PROFILE</Text>
        {/* 四个字段setName)给每个框以自己的“ save + 标记未保存”功能。 */}
        <View style={styles.card}>
          <Field label="Name" value={name} onChangeText={change(setName)} />
          <Field label="Breed" value={breed} onChangeText={change(setBreed)} />
          <Field label="Age" value={age} onChangeText={change(setAge)} />
          <Field label="Tag ID" value={tagId} onChangeText={change(setTagId)} last />
        </View>

        <View style={styles.button}>
          <PillButton title="Save & Sync" onPress={saveAndSync} />
        </View>

        {/* 在一个短行同步状态: 未保存/ 已同步/ 失败 (+ 重试) */}
        {/* 连续两个年假:如果脏 - > "未保存",否则失败 - > "同步失败",
            - > “同步”。只有在同步失败时才显示回溯链接。 */}
        <View style={styles.syncRow}>
          <Text style={sync === "dirty" ? styles.syncDirty : failed ? styles.syncFail : styles.syncOk}>
            {sync === "dirty" ? "Unsaved" : failed ? "Sync failed" : "✓ Synced"}
          </Text>
          {failed ? ( // 仅在同步失败后
            <Pressable onPress={saveAndSync} accessibilityLabel="Try again" style={({ pressed }) => ({ opacity: pressed ? 0.3 : 1 })}>
              <Text style={styles.retry}>Retry</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </ScrollView>
  );
}

// 性爱。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(44), paddingBottom: 30, gap: 8 },
  // 页眉: 图片, 编辑链接, 名称和状态, 全部以所有中心( 如编辑联系人 iOS).
  header: { alignItems: "center", gap: 4, marginTop: 4, marginBottom: 18 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  // 蓝色“ 编辑” 文本链接( 蓝色) (Edidi)theme.link = iOS 蓝色, 只对链接), 仅对链接), 仅对链接)
  editPhoto: { fontSize: 15, color: theme.link, paddingVertical: 4 },
  title: { fontSize: 26, fontWeight: "bold", color: theme.text, marginTop: 4 },
  // 正常/ 丢失行: 一个小圆点( 半径 4 的 8x8 ) 和单词。
  statusRow: { flexDirection: "row", alignItems: "center", gap: 6 },
  dotGreen: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.successLight },
  dotRed: { width: 8, height: 8, borderRadius: 4, backgroundColor: theme.dangerLight },
  statusText: { fontSize: 13, color: theme.muted },
  // 组上方的栏眉: 13 pt, 灰色, 首字母, 与行文字排行
  groupTitle: { fontSize: 13, color: theme.muted, paddingHorizontal: 16, marginBottom: -2 },
  // 白色组( 弧线12, 无阴影)。
  card: { backgroundColor: theme.card, borderRadius: theme.radius, overflow: "hidden" },
  // 一行 : :: paddingLeft 16号外线, 头发(内侧)是16号内线 iOS.
  field: { paddingLeft: 16 },
  fieldInner: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48, paddingRight: 16 },
  // hairlineWidth 屏幕可以绘制的最薄线条, 以 iOS 单单向灰色。
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator },
  // 标签: 黑色 17 pt, 带固定宽度, 所以所有的文本框都从同一个地方开始。
  // flexShrink0 停止它被长长的文字挤压, 停止它, 停止它被长
  fieldLabel: { width: 72, flexShrink: 0, fontSize: 17, color: theme.text },
  // minWidth 0:长文本保留在卡片中。 outlineStyle "没有人"隐藏网络焦点环。
  input: { flex: 1, minWidth: 0, width: "100%", fontSize: 17, color: theme.text, textAlign: "right", paddingVertical: 10, outlineStyle: "none" },
  // 列表和 Save = {C同步按钮之间有小间距
  button: { marginTop: 16 },
  // 同步状态行: 橙色( 色) = 未保存, 绿色 = 已同步, 红色 = 失败 (+ 蓝色 Retry 链接)。
  syncRow: { flexDirection: "row", justifyContent: "center", alignItems: "center", gap: 10 },
  syncDirty: { fontSize: 14, color: theme.tint },
  syncOk: { fontSize: 14, color: theme.success },
  syncFail: { fontSize: 14, color: theme.danger },
  retry: { fontSize: 14, color: theme.link, padding: 8 },
});
