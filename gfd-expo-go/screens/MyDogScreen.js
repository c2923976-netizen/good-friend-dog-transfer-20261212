// screens/MyDogScreen.js - 狗牌 " " " " " " " " " " "My Dog: 标志、照片、正常/丢失开关、 IS、照片、狗牌灯光、提示 : : 标志、照片、 普通/ 丢失开关、 地图
//
// 这闪闪闪的
//   应用程序的主页。 从上到下: 带有齿轮的标志 + 标题( 设置),
//   搜索栏 (Tips) 、 狗的照片卡、 正常/ 丢失开关、 anUNEP卡
//   (真空、所有者、手机) 你可以编辑在位置, 一连条照片,狗牌卡
//   显示真实狗牌的颜色、 一天的端点、 两个按钮( 活图、 标记演示)。
//
// 使用者怎么到这里的
//   这是底部标签栏中的第一个标签(")My Dog这是第一个屏幕
//   My Dog "堆叠" (一堆屏幕: 设置、提示、丢失... 打开了它上面 )
//   "goBack" 返回这里 "。
//
// 数据变化/变化和变化
//   虚拟狗牌( V) 代表所有东西( E) 、 或 标注 、 或 标注 、 或data/tagSimulator.js))的假版本
//   屏幕上显示的硬件 getTag(通过调用功能改变调用功能),
//   诸如,例如, 例如, setStatus, setTagMode, setProfile 和 setDogPhoto.
//
// 主要选举(用方字)
//   - 屏幕组件:返回绘图内容的函数( JSX, 和, 和, 和, 和 HTML- 类似代码))
//   - 导航:物体反应导航使每个屏幕都得到; · 导航:物体反应导航使每个屏幕都得到; · 导航:物体反应导航使每个屏幕都得到; · navigation.navigate("名字") ) 冰, 冰冻 冰冻 冰
//     打开另一个屏幕。
//   - 国家()useState:一个屏幕会记住的值;如果屏幕发生变化,屏幕会重新绘制。
//   - 签署狗牌: 我们保存狗牌副本, 并请求狗牌呼叫
//     setTag 每次变化时,屏幕总是显示最新的值。
//   - 样式示:所有外观(大小、颜色、间距)都保留在底部 `styles`.

// useEffect = 在屏幕显示后运行一些代码; = = 显示屏幕后运行一些代码; = 显示屏幕后运行一些代码; = useState = 记得一个值
import { useEffect, useState } from "react";
// 基本组成部分, React Native (框、文本、图片、滚动、文本框)
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
// 线性Gradident = 颜色从一种颜色淡化到另一种颜色的框
import { LinearGradient } from "expo-linear-gradient";
// Ioncons = 一组简易小图标(齿、相机、地图...) : :
import { Ionicons } from "@expo/vector-icons";
// 主题 = 应用程序共享颜色和间距(一个地方更改外观)
import { theme, topSpace } from "../theme";
// 虚拟狗牌:读读( )getTag你应当倾听,它,onTagChange并更改它(设定的... 函数)。
// "setMode 以 setTagMode"只要给 setMode 在此屏幕上显示一个更明确的本地名称。
import { getTag, onTagChange, setMode as setTagMode, setStatus, setProfile, setDogPhoto, activeDog } from "../data/tagSimulator";
// 屏幕自用可再使用部件(部件),此屏幕是用
import TagModePicker from "../components/TagModePicker"; // 狗牌颜色的可翻阅的“书页”
import RealTagStatus from "../components/RealTagStatus"; // what the real ESP32 tag shows now (light + screen)
// "你确定吗?"弹出(弹出),我说:"你确定吗?""iOS 电话提示 来 window.confirm )) ) (Web上) (Web上)
import { confirm } from "../components/confirm";
import OwnerAvatar from "../components/OwnerAvatar"; // 整轮所有人图片:照片或首字母
import PhotoStrip from "../components/PhotoStrip"; // 与狗狗最初几张照片一行
import pickPhoto from "../components/pickPhoto"; // 打开文件取取器/照片库
import { DogLogo } from "../components/Brand"; // 我们画的狗标志
import { BlinkLed, PopIn, PressScale } from "../components/Motion"; // 动画:闪光、流行、挤压
import { tipOfTheDay } from "../data/explore"; // 每天挑一条不同的狗小费狗的狗狗的

// 正常/ 丢失, 总是在照片下手头。 丢失: 狗牌闪亮红 与“ I AM LOST ” 和朋友被提醒。
// 小子组件( 带有自身功能的屏幕块), 它有两个“ 部件 ”
// 母体(输入) : : : : : : : : : : : `lost` (真/假)和(真/假)和 `onChange` (在使用时呼叫功能)
// 并不改变任何事物本身; 它只告诉母体“ 用户选择正常/ 丢失” 、 和 水 、 水
// (数据以道具形式下降,事件以回调形式上升),我猜你应该知道
function StatusSwitch({ lost, onChange }) { // 损失和损失的和 onChange 是从父系的,
  // 并肩两半,我...,我...,我...,我...,我...,我...,我... `lost ? A : B` 是一个永久的:“如果丢失,使用A,否则B”。
  // 它选择哪一半被加亮,哪个颜色图标和文本获取。
  return ( // 绘制开关的两半
    <View style={styles.statusTrack}>
      {/* 普通半为半: 向父“ 正常” 说明母“ 正常” ; 向未丢失的方表示白 */}
      <PressScale onPress={() => onChange("normal")} accessibilityLabel="Status: normal" scaleTo={0.96} outerStyle={styles.flex} style={[styles.statusItem, lost ? null : styles.statusNormalOn]}>
        {/* 图标: 丢失时灰色,正常时绿色 */}
        <Ionicons name="home" size={17} color={lost ? "#8E8E93" : "#248A3D"} />
        {/* 普通: 绿色选择, 灰色其它 */}
        <Text style={lost ? styles.statusText : styles.statusTextNormal}>Normal</Text>
      </PressScale>
      {/* 损失一半: 告诉父母“ 丢失” ; 丢失时红色 */}
      <PressScale onPress={() => onChange("lost")} accessibilityLabel="Status: lost" scaleTo={0.96} haptic="heavy" outerStyle={styles.flex} style={[styles.statusItem, lost ? styles.statusLostOn : null]}>
        {/* 图标:丢失时红色上白色,否则红色 */}
        <Ionicons name="alert-circle" size={18} color={lost ? "#FFFFFF" : "#FF3B30"} />
        {/* 丢失的单词: 选择时白色, 灰色, 否则 */}
        <Text style={lost ? styles.statusTextLost : styles.statusText}>Lost</Text>
      </PressScale>
    </View>
  );
}

// 短月的提示卡日期名字 getMonth(给0.11,所以MONTHS[0] ="JAN"。
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

// 连接的行数 My Dog (象牙、颜色、标签、字段)所有这些文件均编辑在这里(编辑 成交): 、
// 疫苗在狗、主人和电话上都保存在你的账户上(与Set 、你的账户相同)。
// 将行保留在列表中意味着卡片用.map () 来绘制,而不是复制
// 同样的代码三次。 `key` 是数据中字段的名称。
const INFO = [
  { key: "vaccine", label: "Vaccine", icon: "shield-checkmark-outline", color: "#34A853" }, // 疫苗行(绿色防护)
  { key: "ownerName", label: "Owner", icon: "person-outline", color: "#E8782F" }, // 拥有者行( 橙色人)
  { key: "ownerPhone", label: "Phone", icon: "call-outline", color: "#0A84FF" }, // 电话行 (蓝色电话)
];

// 有多快多快多快多 LED 每个模式的闪烁( 每闪烁毫米; 0 = 稳)
const LED_SPEED = { friend: 0, identity: 2400, lost: 500, checkin: 900 };

// 纸牌行+其文字的主要图片
// (用于“图片 / 文本 / 箭头 ” 行的助手。此屏幕上没有使用此助手
// 时间, 但保留着, 以便重新使用 `small ? <Text/> : null` 表示:仅绘制
// 如果有一条小线,则小线; null = 画不画。
function RowContent({ left, title, sub, small }) { // 反面: 图片、标题、子行、小行
  return ( // 绘制一行
    <View style={styles.row}>
      {left}
      <View style={styles.rowInfo}>
        {small ? <Text style={styles.rowSub}>{small}</Text> : null}
        <Text style={styles.rowTitle}>{title}</Text>
        {sub ? <Text style={styles.rowSub}>{sub}</Text> : null}
      </View>
      <Text style={styles.arrow}>›</Text>
    </View>
  );
}

// 屏幕本身 App.js 导入后将其放入标签栏。
// {导航}是通过反应导航给我们的, 所以我们可以打开其他屏幕。
export default function MyDogScreen({ navigation }) { // 整个 My Dog 页 次 页
  // 虚拟狗牌(虚拟)副本;它调用 setTag 变化
  // useState(getTag() 以狗牌当前值开始副本。
  const [tag, setTag] = useState(getTag());
  // useEffect 屏幕首次出现时, 使用一次运行。 我们在这里“ 订阅 ” :
  // 我们手手手 setTag 狗牌,狗牌在有变化时使用
  // (另一个屏幕、计时器、演示按钮) 呼叫 setTag 重新画这个屏幕
  useEffect(() => {
    onTagChange(setTag); // 狗牌将调用 setTag 变化
  }, []);
  // 今日日期(上下卡)和今日日期(每日新)
  const today = new Date(); // 今天的约会 e.g12月9日
  const tip = tipOfTheDay(); // 今日的线索

  // 页面上的编辑 Luckucky 的 ExIC : 打印时的草稿副本, 以 Done 保存
  const [editing, setEditing] = useState(false); // 假 = 显示文本, 真实 = 显示文本框
  const dog = activeDog(tag); // 狗在设置中被选中,我的狗
  // 疫苗是狗的, 车主和电话是车主的
  // `...tag.profile` (分散) 将剖析档的每个字段复制为新对象,
  // 然后我们把狗的疫苗加在它们旁边,我再加点狗的
  const info = { ...tag.profile, vaccine: dog.vaccine };
  // `editing` 文本框打开了吗? `draft` = 用户迄今输入的内容
  // (在按下 Done 键之前,将无任何保存)
  const [draft, setDraft] = useState(info);
  // 编辑 : 从保存的值中开始草稿, 打开文本框
  function startEditing() {
    setDraft(info); // 将保存的值复制到草稿中
    setEditing(true); // 打开文本框
  }
  // 完成按下: 将草稿发送到标记( “ 真实” 数据) 并关闭文本框
  function saveInfo() {
    // setProfile 将疫苗放入狗身上 车主的名字+电话放入账户
    setProfile({ vaccine: draft.vaccine, ownerName: draft.ownerName, ownerPhone: draft.ownerPhone });
    setEditing(false); // 再次关闭文本框
  }

  // 正常/ 丢失: 丢失打开丢失屏幕( 地图、 陌生人的自控、 找到)
  // `lost` 当所选狗被报告丢失时为真
  const lost = dog.status === "lost";
  // 被开关和狗牌卡调用 来 来
  // 团队反馈(2026年12月): 滑到Lost Lost报失狗失灵 并打开了失失屏,所以它
  // 意外发生,现在:,
  // 丢失( 尚未丢失的狗): 请先询问 (“ 报告丢失 ” )。 只有“ 报告丢失 ” 标记它并打开屏幕。
  // - 丢失(狗已经迷失): 重新打开丢失屏。
  // - 正常(狗迷路):问“幸运找到了吗?”然后回到正常状态。正常两次就什么都不做。
  function changeStatus(status) { // 状态为“正常”或“丢失”
    if (status === "lost") { // 用户选择的用户
      if (lost) { // 狗已经迷路了吗????
        navigation.navigate("Lost"); // 刚刚打开了失掉的屏幕
        return; // 站在这里,不用问,我不需要,我不需要
      }
      confirm( // 问"你确定吗?" 首先
        { title: "Report " + dog.name + " lost?", message: "The tag turns red and your friends get an alert.", yes: "Report Lost", danger: true }, // 问题、其文本和红色按钮
        () => { // 仅在用户点击失败时运行
          setStatus("lost"); // 标记狗丢失( 标记变为红色) 灰 灰 灰
          navigation.navigate("Lost"); // 然后显示“丢失屏幕”
        }
      );
    } else if (lost) { // 狗丢失时, 选择正常
      confirm({ title: dog.name + " is found?", message: "The tag goes back to normal and the alert ends.", yes: "Found" }, () => setStatus("normal")); // 问"找到?";是 = 恢复正常
    }
  }
  // 狗牌卡上的颜色。 丢失的颜色和开关一样。 狗丢失时的另一种颜色=快速方式
  // 换成“ 找到 ”, 然后回到正常状态, 照亮所选的颜色。 否则, 现在就点亮它。
  function chooseMode(id) { // id = 所调用标记颜色
    if (id === "lost") changeStatus("lost"); // 失灵的作品和开关一模一样
    else if (lost) { // 狗丢失时的另一种颜色
      confirm({ title: dog.name + " is found?", message: "The tag goes back to normal and the alert ends.", yes: "Found" }, () => { // 问一问狗狗是否被发现
        setStatus("normal"); // 损失的
        setTagMode(id); // 然后点亮所选颜色颜色
      });
    } else setTagMode(id); // 而不是迷路:立即点亮它
  }

  // 新的简介照片:网上文件取取器(电话照片库,请查看 pickPhoto)
  // `async` / `await`: 选择照片需要时间( 用户选择), 所以我们等待
  // 如果用户取消, 则。, 等 `photo` 空空无一物,我们一无所有。
  async function changePhoto() {
    const photo = await pickPhoto(); // 等待所选照片( 或什么都没有)
    if (photo) setDogPhoto(photo); // 仅当选中照片时另存
  }

  // 绘图。滚动查看 = 当页面比电话高时, 页面可以滚动上下滚动。
  // PopIn(我们的动议助手)使每一部分淡化/流行; `delay` 互相交错 来 来来来来去去去 来来来
  return ( // 绘制页面
    <ScrollView style={styles.screen}>
      <View style={styles.content}>
        {/* 标题:标志+ ", 指标:标志+ ",标标标+My Dog左边 右边的设置装置 */}
        <PopIn style={styles.header}>
          <View style={styles.brand}>
            <DogLogo size={42} />
            <Text style={styles.title}>My Dog</Text>
          </View>
          <View style={styles.headerButtons}>
            {/* 设置: 齿轮( 消息有他们自己的标签) */}
            <PressScale onPress={() => navigation.navigate("Settings")} accessibilityLabel="Settings" scaleTo={0.85} style={styles.gear}>
              <Ionicons name="settings-outline" size={25} color={theme.tint} />
            </PressScale>
          </View>
        </PopIn>

        {/* 搜索栏:打开提示屏幕 */}
        <PressScale onPress={() => navigation.navigate("Tips")} accessibilityLabel="Search dog tips" scaleTo={0.98} style={styles.searchBar}>
          <Ionicons name="search" size={17} color={theme.muted} />
          <Text style={styles.searchText}>Search tips</Text>
        </PressScale>

        {/* 以暗淡淡淡暗色上的名称显示名的相片卡; 点击编辑配置文件 */}
        {/* 暗淡( LinearGradent) 坐在照片底部, 白名可以读取。
            年龄线上写着一岁。 */}
        <PopIn delay={80}>
          <PressScale style={styles.photoCard} onPress={() => navigation.navigate("EditProfile")} accessibilityLabel={"Edit " + dog.name + "'s profile"} scaleTo={0.97}>
            <Image source={dog.photo} style={styles.photo} />
            <LinearGradient colors={["rgba(0,0,0,0)", "rgba(0,0,0,0.65)"]} style={styles.photoFade}>
              <View style={styles.photoNames}>
                <Text style={styles.dogName} numberOfLines={1}>{dog.name}</Text>
                <Text style={styles.dogSub} numberOfLines={1}>
                  {dog.breed} · {dog.age} {String(dog.age) === "1" ? "year" : "years"}
                </Text>
              </View>
              <View style={styles.vaccinePill}>
                <Ionicons name="shield-checkmark" size={13} color="#FFFFFF" />
                <Text style={styles.vaccineText} numberOfLines={1}>{dog.vaccine}</Text>
              </View>
            </LinearGradient>
            {/* 更改配置文件照片( 相机按钮, 右上角) */}
            <PressScale onPress={changePhoto} accessibilityLabel={"Change " + dog.name + "'s photo"} scaleTo={0.85} outerStyle={styles.cameraSpot} style={styles.camera}>
              <Ionicons name="camera" size={19} color="#FFFFFF" />
            </PressScale>
          </PressScale>
        </PopIn>

        {/* 正常/ 丢失, 一次启动 */}
        <PopIn delay={100}>
          {/* 开关丢失, 调用 changeStatus 敲敲敲 */}
          <StatusSwitch lost={lost} onChange={changeStatus} />
          {/* 狗迷路了,豆豆豆腐 My Dog 红色明显保持红色( 团队反馈, 2026年12月: 离开红色 Lost)
              屏幕, My Dog 不再丢失。 打开 = = 返回到丢失屏幕, 找到 = 离开 丢失。 */}
          {lost ? ( // 此红卡仅在丢失时绘制
            <View style={styles.lostCard}>
              <Ionicons name="alert-circle" size={24} color="#FFFFFF" />
              <Text style={styles.lostCardText}>{dog.name} is lost</Text>
              {/* 打开: 返回到“ 丢失的屏幕” */}
              <Pressable onPress={() => navigation.navigate("Lost")} accessibilityLabel="Open the Lost screen" style={({ pressed }) => [styles.lostCardButton, { opacity: pressed ? 0.6 : 1 }]}>
                <Text style={styles.lostCardButtonText}>Open</Text>
              </Pressable>
              {/* 找到: 问“ 找到”, 通过 changeStatus */}
              <Pressable onPress={() => changeStatus("normal")} accessibilityLabel={dog.name + " is found"} style={({ pressed }) => [styles.lostCardButton, { opacity: pressed ? 0.6 : 1 }]}>
                <Text style={styles.lostCardButtonText}>Found</Text>
              </Pressable>
            </View>
          ) : null}
        </PopIn>

        {/* 幸运的关键事实, 编辑于此( Edidi type Done) */}
        {/* INFO.map INFO 列表中的每一项绘制一行。 `i > 0 ? line : null` 薄薄
            行之间的行( 而非第一行以上)。 编辑时, 每行显示文本输入;输入( TextInput);输入
            键入生成新对象草稿 ({...草稿, [)row.key~ ~ ~ ~ = 复制草稿 ~ ~ ~ ~
            仅替换此字段。 否则, 则该行将保存的值显示为文本。
            下按钮显示编辑或完成并调用 startEditing 或 saveInfo. */}
        <PopIn delay={120} style={styles.whiteGroup}>
          {INFO.map((row, i) => ( // INFO 中每个项目一行
            <View key={row.key}>
              {i > 0 ? <View style={styles.line} /> : null}
              <View style={styles.whiteRow}>
                {/* 拥有者行显示所有者自己的图片( 与在设置中相同); 其它则显示图标 */}
                {row.key === "ownerName" ? (
                  <OwnerAvatar name={tag.profile.ownerName} photo={tag.profile.ownerPhoto} size={24} /> // 所有人的照片或首字母
                ) : (
                  <Ionicons name={row.icon} size={22} color={row.color} /> // 图标和颜色
                )}
                <Text style={styles.infoLabel}>{row.label}</Text>
                {editing ? ( // 编辑: 文本框, 其它文本
                  <TextInput // 框中键入
                    value={draft[row.key]} // 显示此行的草稿值
                    onChangeText={(t) => setDraft({ ...draft, [row.key]: t })} // 每个按键都制作新对象草稿
                    style={styles.infoInput}
                    accessibilityLabel={row.label} // 屏幕阅读器读取行的名称
                    placeholder={row.label} // 框为空时灰色提示灰色提示
                    placeholderTextColor="#C7C7CC"
                  />
                ) : (
                  <Text style={styles.infoValue} numberOfLines={1}>{info[row.key]}</Text> // 不编辑: 保存值作为文本
                )}
              </View>
            </View>
          ))}
          <View style={styles.line} />
          {/* 按钮 : 编辑打开框, Done 保存 */}
          <PressScale onPress={editing ? saveInfo : startEditing} accessibilityLabel={editing ? "Save Lucky's info" : "Edit Lucky's info"} scaleTo={0.98} style={styles.editRow}>
            <Text style={styles.editText}>{editing ? "Done" : "Edit"}</Text>
          </PressScale>
        </PopIn>

        {/* 照片:狗的主人的画廊(朋友也能看到),豆, 玉米豆 */}
        {/* `dog.gallery || []` = 使用画廊,如果没有空列表,则使用空列表。
            塔普普普打开画廊屏幕; 我们只通过狗的 ID (+后链接标签)Name
            画廊屏幕发现狗本身,我看,狗狗是狗的,我看,狗狗是狗的 */}
        <PopIn delay={140}>
          <PhotoStrip // 狗的照片的条纹
            photos={dog.gallery || []} // 全部照片, 或空列表
            onPress={() => navigation.navigate("Gallery", { id: dog.id, back: "My Dog" })} // 启动: 打开狗的画廊
            empty="Add the first photo" // 尚未显示照片时显示文字
            accessibilityLabel={"Open " + dog.name + "'s photos"} // 由屏幕阅读者宣读
          />
        </PopIn>

        {/* 领子上真正的狗牌: 灯光现在显示, 每种颜色意味着什么, 点击一个来设置它 */}
        <PopIn delay={160} style={styles.tagCard}>
          {/* 上行: 狗牌当前颜色中的闪光, “Lucky's” TAG电池和电池
              电池图标用两个年假选择:在 \ 空下,在 \ 一半下,其他全。 */}
          <View style={styles.tagTop}>
            {/* 狗牌颜色中的光, 以此模式的速度闪烁 */}
            <BlinkLed color={tag.led} speed={LED_SPEED[tag.mode]} size={10} />
            <Text style={styles.tagLabel}>{dog.name.toUpperCase()}'S TAG</Text>
            <Ionicons name={tag.battery < 10 ? "battery-dead" : tag.battery < 50 ? "battery-half" : "battery-full"} size={18} color={tag.battery < 10 ? "#D2604F" : "#8E8E93"} />
            <Text style={styles.tagBattery}>{tag.battery}%</Text>
          </View>
          {/* 球队的球队的 TAG 设计:模式是书页的页面;打开页面是带有
              模式模式的名称及其含义(丢失的狗狗牌将留在丢失) */}
          <TagModePicker selected={tag.mode} onSelect={chooseMode} dimOthers={lost} />
          <Text style={styles.tagHint}>Swipe or tap to set the light on the tag</Text>
          {/* The real ESP32 tag: its LED colour and screen, as it reports them through the server */}
          <RealTagStatus tag={tag} />
        </PopIn>

        {/* 每日狗狗提示,随今天的日期(每天新提示) */}
        {/* 正在用 { 查询 来打开提示 :!!!!!!!!! tip.title },所以提示屏幕开始搜索此提示 */}
        <PopIn delay={200}>
          <PressScale onPress={() => navigation.navigate("Tips", { query: tip.title })} accessibilityLabel="Open the daily dog tip" scaleTo={0.97} style={styles.tipShadow}>
            <View style={styles.tipCard}>
              <LinearGradient colors={["#7A4524", "#B4530F"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.tipDate}>
                <Text style={styles.tipDay}>{today.getDate()}</Text>
                <Text style={styles.tipMonth}>{MONTHS[today.getMonth()]}</Text>
              </LinearGradient>
              <View style={styles.rowInfo}>
                <Text style={styles.tipLabel}>TIP OF THE DAY</Text>
                <Text style={styles.rowTitle}>{tip.title}</Text>
              </View>
            </View>
          </PressScale>
        </PopIn>

        {/* 白白按钮( 无背景) : 现场地图、 狗牌演示( Lost 是照片下的开关) */}
        <PopIn delay={240} style={styles.whiteGroup}>
          {/* 打开 Live 地图屏幕 */}
          <PressScale onPress={() => navigation.navigate("LiveMap")} accessibilityLabel="Open the live map" scaleTo={0.98} style={styles.whiteRow}>
            <Ionicons name="map-outline" size={22} color="#34A853" />
            <Text style={styles.whiteText}>Live map</Text>
            <Text style={styles.arrow}>›</Text>
          </PressScale>
        </PopIn>
      </View>
    </ScrollView>
  );
}

// 屏幕上的所有图案都放在一个地方 来 StyleSheet.create 检查他们,让我们
// 写样式={styles.title{在上文JSX中。数字是点大小(如像素)。
// flexDirection “row”=儿童并肩工作;差距=儿童之间的空间;
// 弹性:1=全部占用剩下的空间,我再拿,我再
// 注:下面几个样式(baco..., mode..., led..., ), tagScreen拇指, 拇 mapIcon, tagIcon日 日 ), 日 ) ) 日 日
// 原设计中遗留下来的,目前JSX没有使用。
const styles = StyleSheet.create({
  // 页面和页眉
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(54), gap: 12, paddingBottom: 30 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  gear: { width: 40, height: 40, alignItems: "center", justifyContent: "center" }, // iOS:一个平色的图标,无圆,没有圆,没有圆
  headerButtons: { flexDirection: "row", gap: 8 },
  badgeDot: { position: "absolute", top: -3, right: -3, minWidth: 18, height: 18, borderRadius: 9, backgroundColor: "#FF3B30", alignItems: "center", justifyContent: "center", paddingHorizontal: 4, borderWidth: 2, borderColor: "#F5F5F7" },
  badgeText: { fontSize: 10, fontWeight: "bold", color: "#FFFFFF" },
  // 带行的白卡( 台牌 内卡和底按钮)牌牌( 台牌 内卡 和 底按钮
  whiteGroup: { backgroundColor: "#FFFFFF", borderRadius: theme.radius },
  whiteRow: { flexDirection: "row", alignItems: "center", gap: 14, minHeight: 48, paddingHorizontal: 16 },
  whiteText: { flex: 1, fontSize: 17, color: theme.text },
  redText: { color: "#FF3B30" },
  // 标签保持其大小; 值/文字框取其他部分, 永远不要长过卡( ) ( )minWidth 0)
  infoLabel: { flexShrink: 0, width: 78, fontSize: 17, color: theme.text },
  infoValue: { flex: 1, minWidth: 0, fontSize: 17, color: "#8E8E93", textAlign: "right" },
  infoInput: { flex: 1, minWidth: 0, width: "100%", fontSize: 17, color: theme.text, textAlign: "right", paddingVertical: 6, outlineStyle: "none" },
  editRow: { minHeight: 44, alignItems: "center", justifyContent: "center" },
  editText: { fontSize: 17, color: theme.tint },
  // 行( 平整行) 之间的薄灰色线( 平整行)hairlineWidth 屏幕可以绘制的最薄线)
  line: { height: StyleSheet.hairlineWidth, backgroundColor: theme.separator, marginLeft: 52 },
  // 搜索栏: iOS 搜索字段( 浅灰色, 角半径 10, 36 高)Name
  searchBar: { flexDirection: "row", alignItems: "center", gap: 6, height: 36, borderRadius: 10, paddingHorizontal: 8, backgroundColor: theme.fill },
  searchText: { flex: 1, fontSize: 17, color: theme.muted },
  // 日卡小费( 外面阴影, 左边日期方) Name Name Name Name
  tipShadow: { borderRadius: theme.radius },
  tipCard: { flexDirection: "row", alignItems: "center", gap: 14, backgroundColor: theme.card, borderRadius: theme.radius, padding: 12 },
  tipDate: { width: 58, height: 64, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  tipDay: { fontSize: 26, fontWeight: "bold", color: "#FFFFFF" },
  tipMonth: { fontSize: 11, fontWeight: "bold", color: "#FFE0B8", letterSpacing: 1 },
  tipLabel: { fontSize: 11, fontWeight: "bold", color: "#E8782F", letterSpacing: 0.5, marginBottom: 2 },
  // 照片卡:溢出“隐藏”将照片切至圆角;:
  // photoFade 使用“ 绝对” 位置来坐在照片上, 粘在底边缘边
  photoCard: {
    height: 200,
    borderRadius: theme.radius,
    overflow: "hidden",
    backgroundColor: theme.line,
  },
  photo: { width: "100%", height: "100%" },
  photoFade: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingTop: 50,
    padding: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  dogName: { fontSize: 28, fontWeight: "bold", color: "#FFFFFF" },
  dogSub: { fontSize: 15, color: "#F5F5F7" },
  photoNames: { flexShrink: 1, minWidth: 0, marginRight: 10 },
  vaccinePill: { flexDirection: "row", alignItems: "center", gap: 5, maxWidth: "50%", backgroundColor: "rgba(255,255,255,0.25)", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6 },
  vaccineText: { flexShrink: 1, fontSize: 12, fontWeight: "bold", color: "#FFFFFF" },
  // 标记卡( 带有光+电池、 模式线、 提示的顶部线条)
  tagCard: { backgroundColor: theme.card, borderRadius: theme.radius, padding: 12, gap: 10 },
  tagTop: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 2 },
  tagLabel: { flex: 1, fontSize: 13, color: theme.muted },
  tagBattery: { fontSize: 13, fontWeight: "600", color: "#8E8E93" },
  tagHint: { fontSize: 12, color: "#8E8E93", textAlign: "center" },
  // 四个颜色,两个一行
  modeGrid: { flexDirection: "row", flexWrap: "wrap", marginHorizontal: -4 },
  modeCell: { width: "50%", padding: 4 },
  mode: { flexDirection: "row", alignItems: "center", gap: 10, minHeight: 52, paddingHorizontal: 12, borderRadius: 14, borderWidth: 1.5, borderColor: "#3A3A3C", backgroundColor: "#2C2C2E" },
  modeOff: { opacity: 0.35 },
  modeDot: { width: 14, height: 14, borderRadius: 7 },
  modeName: { fontSize: 15, fontWeight: "bold", color: "#F5F5F7" },
  modeMeaning: { fontSize: 12, color: theme.darkMuted, marginTop: 1 },
  flex: { flex: 1 },
  // 正常/ 丢失的开关, 抽成大 iOS 分段控制:灰色轨道(弧线9),
  // 选定方为带有软阴影( 常规) 或固态系统红色( Lost) 的白拇指(
  statusTrack: { flexDirection: "row", padding: 2, borderRadius: 9, backgroundColor: "#E3E3E8" },
  statusItem: { flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6, height: 36, borderRadius: 7 },
  statusNormalOn: { backgroundColor: "#FFFFFF", shadowColor: "#000000", shadowOpacity: 0.12, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  statusLostOn: { backgroundColor: "#FF3B30" },
  // 开关下的红色“ 幸运丢失” 牌: 图标、 单词、 之后两个白按钮
  lostCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: "#FF3B30", borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14 },
  lostCardText: { flex: 1, color: "#FFFFFF", fontSize: 17, fontWeight: "700" },
  lostCardButton: { backgroundColor: "#FFFFFF", borderRadius: 999, paddingHorizontal: 14, height: 32, justifyContent: "center" },
  lostCardButtonText: { color: "#FF3B30", fontSize: 15, fontWeight: "600" },
  statusText: { fontSize: 15, fontWeight: "500", color: "#3C3C43" },
  statusTextNormal: { fontSize: 15, fontWeight: "600", color: "#248A3D" },
  statusTextLost: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
  // 被钉在照片右上角的圆环相机按钮
  cameraSpot: { position: "absolute", top: 12, right: 12 },
  camera: { width: 38, height: 38, borderRadius: 19, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: "rgba(255,255,255,0.5)" },
  ledRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  ledText: { fontSize: 13, color: theme.darkMuted },
  tagScreen: { backgroundColor: theme.tagScreen, color: "#1C1C1E", borderRadius: 12, padding: 14, fontSize: 15, fontWeight: "bold" },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  rowInfo: { flex: 1 },
  rowTitle: { fontSize: 17, fontWeight: "bold", color: theme.text },
  rowSub: { fontSize: 13, color: theme.muted },
  arrow: { fontSize: 28, color: "#AEAEB2" },
  thumb: { width: 52, height: 52, borderRadius: 14 },
  badge: { position: "absolute", right: -6, bottom: -6, width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: "#FFFFFF" },
  mapIcon: { width: 52, height: 52, borderRadius: 14, backgroundColor: "#34A853", alignItems: "center", justifyContent: "center" },
  tagIcon: { width: 52, height: 52, borderRadius: 16, backgroundColor: "#F2893B", alignItems: "center", justifyContent: "center" },
  dayShadow: {
    borderRadius: theme.radius,
    marginBottom: 12,
    shadowColor: "#E8782F",
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 8 },
  },
  dayCard: { flexDirection: "row", alignItems: "center", gap: 14, borderRadius: theme.radius, paddingHorizontal: 16, minHeight: 70 },
  dayIcon: { fontSize: 30 },
  dayTitle: { fontSize: 18, fontWeight: "bold", color: "#FFFFFF" },
  daySub: { fontSize: 13, color: "#FFF4E6" },
  dayArrow: { fontSize: 28, color: "#FFF4E6" },
});
