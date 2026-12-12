// screens/AccountScreen.js 设置 -, 您的账户( 如设置顶端的苹果账户)。
// 拥有者自己的详情:姓名、 电话、 电子邮件。 其保存方式会随着您打字( 姓名、 电话、 电子邮件)setProfile).
// 由设置(Dec 2026)移到这里。
// 狗狗的详情编辑于狗狗的狗狗狗的狗狗的狗狗 My Dog不是这里吧
//
// 设置标签,在顶端用账卡登录。,这,这,这,这,这
// navigation.navigate将屏幕推到设置( 堆放) 上方。
// 数据:读:: tag.profile (所有人姓名、电话、电子邮件)和 (所有人姓名、电话、电子邮件) ()和 ()和 ()和 (所有人姓名、 tag.dogs 虚拟狗牌
// (data/tagSimulator.js改变它们 setProfile(...).
// 入门要点：
// - 屏幕组件:返回绘图内容的函数。
// - 导航:物体反应导航使每个屏幕都得到;, 或, 或, 或, 或, 或 goBack() 返回设置。
// - 国家: `tag` 是此屏幕中保存的虚拟狗牌的副本; 当狗牌更改时,
//   我们得到新版本和屏幕重新草签
// - 控制文本框:每个文本输入显示来自状态的值,报告每个键盘。
// - 按下时, 显示的样式函数: 样式={( { 按下 } } = >...} 淡去照片/ “ 编辑” 链接iOS).
// - 样式示:所有外观都在底部, 复制自苹果灰色设置样式。
import { useEffect, useState } from "react"; // 反应钩: 绘制后运行代码, 记住状态
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 屏幕内嵌的构件
import { Ionicons } from "@expo/vector-icons"; // 预制图标
// 虚拟标记的函数:读取它, 倾听更改, 保存所有者细节, 其它,
// 和 (MYDOGS, 从 2026 年12 月 时设置移到这里) 显示 / 添加 / 删除一条狗。
import { getTag, onTagChange, setProfile, switchDog, addDog, removeDog } from "../data/tagSimulator";
// 后按钮 = iOS 每个推屏都使用了“设置”链接(先锋+单词)。
import BackButton from "../components/BackButton";
// 嗡嗡声=手机短短的振动(网络上没有) 声
import { buzz } from "../components/Haptics";
// 所有人Avatar = 带有业主首字母首字母的圆形图片。
import OwnerAvatar from "../components/OwnerAvatar";
// pickPhoto = 打开图片库()iPhone或文件拾取器(web),并返回选定图片。
import pickPhoto from "../components/pickPhoto";
// 应用程序共享 iOS 颜色(, theme.js).
import { theme, topSpace } from "../theme";

// 苹果标准设置颜色, 保存在一个对象中, 这样我们就可以重新使用它们的名称( ) (S) 、 IOS.blue...).
// 眖ㄓ theme.js,所以这个屏幕与应用程序的其余部分相匹配。
const IOS = { bg: theme.background, card: theme.card, label: theme.text, gray: theme.muted, separator: theme.separator, blue: theme.link, tint: theme.tint }; // 颜色的短名, e.g. IOS.gray

// 可用行的灰色“ 压“ 外观( 用于计算) (G)iOS),以及小文本链接的淡化外观
const rowHighlight = ({ pressed }) => (pressed ? { backgroundColor: "#E5E5EA" } : null); // 仅手指向下时, 仅显示灰色底底灰色底
const linkFade = ({ pressed }) => ({ opacity: pressed ? 0.3 : 1 }); // 0.3 = 被按下几乎透视

// 可编辑的行:狗牌,字段 tag.profile键盘
// 将它们保留在一个数组中意味着我们写一行布局,然后用地图(以下)重复。
// `keyboard` 选择哪个电话键盘打开:普通字母、数字键盘或“@”键。
const FIELDS = [ // 3个可编辑字段的数组
  { key: "ownerName", label: "Name", keyboard: "default" }, // 用户名: 普通键盘
  { key: "ownerPhone", label: "Phone", keyboard: "phone-pad" }, // 电话号码:电话号码
  { key: "ownerEmail", label: "Email", keyboard: "email-address" }, // 电子邮件: 键盘用 @ name @ @
];

// `{ navigation }` 将导航对象从道具中取出, 导航通过。
export default function AccountScreen({ navigation }) { // 屏幕,导出为,导出为 App.js 能够使用
  // 以虚拟标记的当前状态开始。
  const [tag, setTag] = useState(getTag()); // 狗牌副本, 保存在状态
  // 屏幕显示时, 一次, 一次: 要求狗牌调用, Name: $ setTag 每当变化时 冰 冰淇淋 冰
  // 因此打字名称 - >> setProfile - > 狗牌更改 - >> setTag - > 这个屏幕重新绘制新名称的字条
  useEffect(() => { // 第一次抽取后运行
    onTagChange(setTag); // 狗牌电话 setTag 每一变化的变动
  }, []); // [ ] = 仅运行一次

  // 选择一张新的自己照片。 pickPhoto(“等待”)等待用户,并回复图片,
  // 或取消时无效。只有真实图片才保存。
  async function choosePhoto() { // async = 此函数可以等待( 等待)
    const photo = await pickPhoto(); // 等待照相( 或取消)
    if (photo) setProfile({ ownerPhoto: photo }); // 仅当选中照片时保存
  }

  // MyDOGS: 编辑模式( 红色减减以删除) 和内嵌“ 添加狗” 窗体
  const [editingDogs, setEditingDogs] = useState(false); // 编辑模式中的狗名单吗?
  const [adding, setAdding] = useState(false); // 添加狗表是否打开?
  const [newName, setNewName] = useState(""); // 新狗的打印名称
  const [newBreed, setNewBreed] = useState(""); // 新狗的品种
  // 添加“ 添加 ” : 如果名称为空, 忽略它, 否则添加狗, 清除盒子, 关闭窗体。
  function saveNewDog() { // 被调用添加按钮调用
    if (newName.trim() === "") return; // 未输入名称:停止在此
    addDog(newName.trim(), newBreed.trim()); // 将狗加入标记( 没有额外空间)
    setNewName(""); // 空名称框
    setNewBreed(""); // 清空品种输入框
    setAdding(false); // 窗体的关闭窗体
  }

  // 劳尤特,从上到下:,
  // 1. " < set" 后链接。
  // 2. 大阿凡达,业主的名字和 "狗的主人. n. "狗。
  // 3. 个人资料:一张白卡,每栏一行(姓名、电话、电子邮件)。
  // 4. 卡片下面的小灰色纸条。
  // 当键盘覆盖部分键盘时,滚动查看会让页面滚动。
  // keyboardShouldPersistTaps= "处理 " 使按键的窃听工作在键盘打开时进行。
  return ( // 绘制整个屏幕
    <ScrollView style={styles.page} contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
      {/* 后回链接 : : : : goBack将此屏幕从堆叠中删除,并再次显示设置。
          后按钮告诉屏幕阅读器“ 回设置 ”。 */}
      <BackButton label="Settings" onPress={() => navigation.goBack()} />

      {/* 大 avatar + 名称, 以苹果账户页面为中心NameNameNameName */}
      {/* `ownerName || "Your name"` 当名称为空时, 显示“ 你的名字 ”。 */}
      {/* 双季选一只狗,否则是狗,我选一只狗 */}
      {/* 将照片( 或“ 编辑” ) 挂录到您选择照片的下面 : : ; 图片 : ; 图片 : ; 图片 pickPhoto 打开 UNDP 上 iPhone
          (网上文件采集器)和 setProfile 保存在 tag.profile.ownerPhoto每一个所有者都
          应用程序中读取的是同一个字段,所以它们同时变化。 */}
      {/* 两者在按下(不透明)时稍稍消退, iOS而不是缩水水水水 */}
      <View style={styles.head}>
        <Pressable onPress={choosePhoto} onPressIn={() => buzz("light")} accessibilityLabel="Choose your photo" style={({ pressed }) => [styles.avatarBox, { opacity: pressed ? 0.6 : 1 }]}>
          <OwnerAvatar name={tag.profile.ownerName} photo={tag.profile.ownerPhoto} size={96} />
        </Pressable>
        <Pressable onPress={choosePhoto} onPressIn={() => buzz("light")} accessibilityLabel="Edit your photo" style={({ pressed }) => ({ opacity: pressed ? 0.3 : 1 })} hitSlop={8}>
          <Text style={styles.editPhoto}>{tag.profile.ownerPhoto ? "Edit" : "Add Photo"}</Text>
        </Pressable>
        <Text style={styles.name}>{tag.profile.ownerName || "Your name"}</Text>
        <Text style={styles.sub}>Dog owner · {tag.dogs.length} {tag.dogs.length === 1 ? "dog" : "dogs"}</Text>
      </View>

      <Text style={styles.groupTitle}>PERSONAL INFORMATION</Text>
      {/* 白卡 白 FIELDS.map 将每个字段转换为一行(f = 字段,i = 其位置)。 */}
      {/* 除了最后一行外,每行都有一条细线(单词样式)。 */}
      {/* 在文本框中:值显示保存的文本; : : onChangeText 保存每个键盘。 */}
      {/* `{ [f.key]: t }` 构建一个以字段名称为键的对象, 或 其它 e.g. { ownerPhone: "333..." }. */}
      {/* 电子邮件电子邮件 autoCapitalize "没有"所以电话不能把第一个字母变成一个首都,我叫它"没有"""""""""是"没有""" */}
      <View style={styles.group}>
        {FIELDS.map((f, i) => ( // 每个字段一行
          <View key={f.key} style={styles.row}>
            <View style={[styles.rowInner, i < FIELDS.length - 1 ? styles.separator : null]}>
              <Text style={styles.label}>{f.label}</Text>
              <TextInput
                value={tag.profile[f.key]} // 显示此字段的保存文本
                onChangeText={(t) => setProfile({ [f.key]: t })} // 保存每个键键键在 tag.profile
                placeholder={f.label} // 框为空时的灰色提示文字
                placeholderTextColor="#C7C7CC"
                keyboardType={f.keyboard} // 哪个电话键盘可以打开
                autoCapitalize={f.key === "ownerEmail" ? "none" : "words"} // 电子邮件、首都名称等没有首都
                style={styles.input}
                accessibilityLabel={"Your " + f.label.toLowerCase()} // e.g屏幕阅读器用“你的电话”
              />
            </View>
          </View>
        ))}
      </View>
      <Text style={styles.foot}>Friends see your name and phone when your dogs meet.</Text>

      {/* MyDOGS(从设置移到这里, 2026年12月: 设置是用于应用程序、 标记和连接)。
          将狗放入应用程序中显示( 橙色刻度); 编辑 ` 红色减去 来删除( 不论最后一只狗);
          “+ 添加狗”打开了一种小形式(名称+品种)。 */}
      <View style={styles.dogsHead}>
        <Text style={styles.groupTitleInline}>MY DOGS</Text>
        {tag.dogs.length > 1 ? ( // 仅在有 2+狗时编辑链接
          <Pressable onPress={() => setEditingDogs(!editingDogs)} onPressIn={() => buzz("light")} accessibilityLabel={editingDogs ? "Done editing dogs" : "Edit dogs"} style={linkFade} hitSlop={8}>
            <Text style={styles.groupLink}>{editingDogs ? "Done" : "Edit"}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={styles.group}>
        {/* 每条狗(图) 显示= 应用程序现在显示的狗。 当编辑、 点击时没有效果。 */}
        {tag.dogs.map((d) => { // 每只狗一排
          const shown = d.id === tag.activeDogId; // 应用程序显示的狗的真字
          const canRemove = editingDogs && tag.dogs.length > 1; // 仅在 2+ 狗编辑模式下红色减红色
          return ( // 渲染这只狗对应的一行
            <Pressable key={d.id} onPress={() => (editingDogs ? null : switchDog(d.id))} onPressIn={() => buzz("select")} accessibilityLabel={"Show " + d.name} style={rowHighlight}>
              <View style={styles.dogRow}>
                {canRemove ? ( // 仅在允许删除时红色减
                  <Pressable onPress={() => removeDog(d.id)} onPressIn={() => buzz("light")} accessibilityLabel={"Remove " + d.name} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })} hitSlop={6}>
                    <Ionicons name="remove-circle" size={24} color={theme.danger} />
                  </Pressable>
                ) : null}
                <Image source={d.photo} style={styles.dogPhoto} />
                <View style={[styles.dogRight, styles.separator]}>
                  <View style={styles.flex}>
                    <Text style={styles.dogName}>{d.name}</Text>
                    <Text style={styles.dogSub}>
                      {d.breed} · Tag {d.tagId}
                    </Text>
                  </View>
                  {shown && !canRemove ? <Ionicons name="checkmark" size={22} color={IOS.tint} /> : null}
                </View>
              </View>
            </Pressable>
          );
        })}
        {/* `adding ? form : "+ Add a dog" row` */}
        {adding ? ( // 窗体打开?显示它;否则,添加行
          <View style={styles.addForm}>
            <TextInput value={newName} onChangeText={setNewName} placeholder="Name" placeholderTextColor={IOS.gray} style={styles.addInput} accessibilityLabel="New dog's name" />
            <TextInput value={newBreed} onChangeText={setNewBreed} placeholder="Breed" placeholderTextColor={IOS.gray} style={styles.addInput} accessibilityLabel="New dog's breed" />
            <View style={styles.addButtons}>
              <Pressable onPress={() => setAdding(false)} onPressIn={() => buzz("light")} accessibilityLabel="Cancel adding" style={linkFade} hitSlop={8}>
                <Text style={styles.cancel}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={saveNewDog} // 添加启动 : 保存新狗
                onPressIn={() => buzz("light")} // 触碰时小振动
                accessibilityLabel="Add this dog"
                style={({ pressed }) => [styles.addButton, newName.trim() === "" ? { opacity: 0.4 } : pressed ? { opacity: 0.6 } : null]} // 名称为空时淡化, 按下时淡化
              >
                <Text style={styles.addButtonText}>Add</Text>
              </Pressable>
            </View>
          </View>
        ) : ( // 窗体:显示“++添加狗”行
          <Pressable onPress={() => { setAdding(true); setEditingDogs(false); }} onPressIn={() => buzz("light")} accessibilityLabel="Add a dog" style={rowHighlight}>
            <View style={styles.addRow}>
              <Ionicons name="add-circle" size={24} color={IOS.tint} />
              <Text style={styles.addText}>Add a dog</Text>
            </View>
          </Pressable>
        )}
      </View>
    </ScrollView>
  );
}

// StyLES( 苹果设置外观)。
const styles = StyleSheet.create({ // 立即创建所有样式
  // 页面: 浅灰色背景; 草坪使内容远离边缘和状态栏。
  page: { flex: 1, backgroundColor: IOS.bg },
  screen: { paddingHorizontal: 16, paddingTop: topSpace(50), paddingBottom: 30 },
  // 标题:阿凡达,名称和字幕中心。
  head: { alignItems: "center", gap: 6, marginTop: 10, marginBottom: 26 },
  avatarBox: { borderRadius: 48 },
  // “编辑”/“添加照片”:蓝色 iOS 文本链接
  editPhoto: { fontSize: 15, color: IOS.blue, paddingVertical: 2 },
  name: { fontSize: 26, fontWeight: "bold", color: IOS.label, marginTop: 6 },
  sub: { fontSize: 15, color: IOS.gray },
  // 组合白卡及其行。
  // 标题:13pt 灰色首府()iOS).
  groupTitle: { fontSize: 13, color: IOS.gray, paddingHorizontal: 16, marginBottom: 6 },
  group: { backgroundColor: IOS.card, borderRadius: 12, overflow: "hidden" },
  // paddingLeft 16 行( 不是内部部分) 使线从左16开始, 类似 iOS.
  row: { paddingLeft: 16 },
  rowInner: { flexDirection: "row", alignItems: "center", minHeight: 48, paddingRight: 16, gap: 12 },
  // hairlineWidth 屏幕可以绘制的最细线条。
  separator: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: IOS.separator },
  // flexShrink: 0 停止压缩标签; : 0 停止压缩标签; 0 停止压缩标签; 0 停止压缩标签; 0 停止压缩标签; 0 停止压缩标签; 0 minWidth:输入 Lelet 时 0 时,长文本
  // 将牌放入框中,而不是将牌推出。 outlineStyle 网络焦点环是没有隐藏的 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑 黑
  label: { width: 64, flexShrink: 0, fontSize: 17, color: IOS.label },
  input: { flex: 1, minWidth: 0, width: "100%", fontSize: 17, color: IOS.label, textAlign: "right", paddingVertical: 10, outlineStyle: "none" },
  foot: { fontSize: 13, color: IOS.gray, paddingHorizontal: 16, marginTop: 8 },
  // MyDoGS: 标题, 标题为编辑/ Done 链接、 狗行、 “ + 添加狗” 行和添加表格
  dogsHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", paddingHorizontal: 16, marginTop: 28, marginBottom: 6 },
  groupTitleInline: { fontSize: 13, color: IOS.gray },
  groupLink: { fontSize: 15, color: IOS.blue },
  flex: { flex: 1 },
  dogRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 16 },
  dogPhoto: { width: 44, height: 44, borderRadius: 22 },
  dogRight: { flex: 1, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 64, paddingRight: 16 },
  dogName: { fontSize: 17, fontWeight: "600", color: IOS.label },
  dogSub: { fontSize: 13, color: IOS.gray, marginTop: 1 },
  addRow: { flexDirection: "row", alignItems: "center", gap: 12, paddingLeft: 26, minHeight: 50 },
  addText: { fontSize: 17, color: IOS.tint },
  addForm: { padding: 16, gap: 10 },
  addInput: { height: 42, borderRadius: 10, backgroundColor: IOS.bg, paddingHorizontal: 12, fontSize: 17, color: IOS.label, outlineStyle: "none" },
  addButtons: { flexDirection: "row", justifyContent: "flex-end", alignItems: "center", gap: 18 },
  cancel: { fontSize: 17, color: IOS.blue },
  addButton: { backgroundColor: IOS.tint, borderRadius: 999, paddingHorizontal: 20, height: 36, justifyContent: "center" },
  addButtonText: { fontSize: 16, fontWeight: "600", color: "#FFFFFF" },
});
