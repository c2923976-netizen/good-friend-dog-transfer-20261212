// screens/CheckInsScreen.js - 标签“ 检查入” : 两个数字、 步行日历、 过滤器和列表
//
// 这闪光显示什么iOS 样式)
//   一张大牌"检查入室" 名字狗的名字, 两张白国家牌(步行人数, 下次兽医访问), 狗的名字,
//   步行日历, a,a,a, a iOS 单段控件 (Walks / Vet) 和报到列表
//   (带照片的行走, 兽医访问用“ 书签” 按钮)。
//   预订发生于 iOS 从底部向上滑动的工作表( 取消 □ 标题 □ 书本)。
//
// 为何现在的广告中出现(团队反馈:"在书签后,绿卡消失"), 我说,"你应该买到的"",我
//   旧按钮打开诊所网页 Linking.openURL在 iPhone 并离开应用程序
//   跳跳到Safari / Google 地图, 所以Vet卡(和整个应用程序)从屏幕上消失了。 现在,
//   按钮打开屏幕上方的工作表:选择一天和一个时间,点击书,工作表以
//   诊所的网站仍然在床单内排行。,我找到了一个小的床单。
//
// 使用者怎么到这里的
//   底端标签栏( 也是朋友的“ Last walk” 卡) 上的“ 检查入门” 标签。
//
// 数据变化/变化和变化
//   阅读节目中的狗的登入和下一次兽医访问 从虚拟狗牌(View 狗牌) (View) (Y) (Y)data/tagSimulator.js).
//   所有的狗都有自己的入住证:在设置中换狗改变整个屏幕。
//   更改更改 setNextVet (访问一次)和 addWalkPhoto (步行时的照片)。
//
// 主要选举(用方字)
//   - 国家()useState):所选过滤器,无论订票工作表是否打开,在其中选择的天数/时间。
//   - 签署狗牌:一份国家标记副本,由 onTagChange.
//   - 过滤器/地图:列出较短的清单,然后在每个项目中绘制一行。
//   - 动画:工作表向上滑动( ),translateY和暗幕的暗色背景逐渐消失, 由一个数字驱动。

import { useEffect, useRef, useState } from "react"; // 钩钩:效果、持久值、状态
// 链接 = 打开网页或其他应用程序(仅供工作表中诊所的网页行使用)
import { Animated, Easing, Image, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native"; // 时, 时 React Native 在此使用的建筑块
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 共享颜色和大小
import { FRIENDS, VET_URL } from "../data/mock"; // 朋友狗和诊所的网址
import { getTag, onTagChange, setNextVet, addWalkPhoto, activeDog, switchDog } from "../data/tagSimulator"; // 虚拟狗牌:读读它,听它,修改它,我读了它,听它, 翻
import Segmented from "../components/Segmented"; // 会 iOS 步行/切换
import FurCard from "../components/FurCard"; // 每行前后的白卡
import PillButton from "../components/PillButton"; // 填满的 iOS 按钮
import { PopIn, PressScale } from "../components/Motion"; // 流行和挤动动画
import WalkCalendar from "../components/WalkCalendar"; // 5周步行日历
import { buzz } from "../components/Haptics"; // 短电话振动 电话

// 兽医访问的快速选取:一周、两周、一个月、三个月
const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]; // getDay(给0.6.6,星期天第一次
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]; // getMonth(提供0..11)
// inDays(n) 从今天起作为友好文本的n天日期, e.g. inDays(7) “12月14日”。
// setDate(getDate(n) 将日期向前移动; 、 和 、 JavaScript 为我们处理月底的月。
function inDays(n) {
  const d = new Date(); // 时间日期时间
  d.setDate(d.getDate() + n); // 向前移动 n 天
  return DAY_NAMES[d.getDay()] + " " + d.getDate() + " " + MONTH_NAMES[d.getMonth()]; // 构建文本, 如“ 12月14日”
}
const VET_DATE_PICKS = [ // 每日列表中的快速选择
  { label: "In 1 week", date: inDays(7) }, // 一周后一周
  { label: "In 2 weeks", date: inDays(14) }, // 两周后
  { label: "In 1 month", date: inDays(30) }, // 大约一个月后
  { label: "In 3 months", date: inDays(90) }, // 大约三个月后
];
const VET_TIME_PICKS = ["09:00", "11:30", "15:00", "17:30"]; // 时间开关中的四倍

// 仅两种报到,所以不要“全部”(小组审查)
const FILTERS = [ // 和两个选项的行走/ 电子开关
  { id: "walk", label: "Walks" },
  { id: "vet", label: "Vet" },
];

// 狗有多少次散步。 表演中的狗把登入记号放在狗牌顶端( )tag.checkins);
// 每只狗都把狗自己包装起来 `state` (见(见 switchDog 内 tagSimulator.js).
// 一条从未展示过的崭新的狗 还没有出现状态 所以它有零条步行路 水
function walksOf(tag, dog) { // 狗狗狗狗之一 我的狗狗狗狗狗之一
  const list = dog.id === tag.activeDogId ? tag.checkins : dog.state ? dog.state.checkins : []; // 选择正确的报到列表
  return list.filter((c) => c.type === "walk").length; // 你们应当保持行道,然后,计数,
}

// 所有的狗, 都和设置一样(名字、品种、数量),狗。
// 原文原文如下: tag.dogs所以在设置中添加了一条狗,马上出现在这里。狗来展示ITS走路。
// Props: 狗牌( 现场虚拟狗牌)。
function MyDogsStrip({ tag }) { // 狗牌来自父屏幕
  const count = tag.dogs.length; // 有多少狗 主人有多少狗
  return ( // 绘制条条
    <View>
      {/* 栏标题像 iOS"我的狗"2" (这双年刊写"狗" 正好是一) 来 来 来 来 来 来 来 */}
      <Text style={styles.groupTitle}>{count === 1 ? "MY DOG" : "MY DOGS · " + count}</Text>
      {/* 水平 = 滚动绕行的横线,当有多条狗时 */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dogStrip}>
        {tag.dogs.map((d) => { // 每只狗一张卡
          const on = d.id === tag.activeDogId; // 这是在表演的狗吗???
          const walks = walksOf(tag, d); // 这只狗的走狗
          return ( // 狗的卡片此狗
            <Pressable // 一张可以调用的卡片
              key={d.id} // 每个项目需要独一的键
              onPress={() => { // 水龙头能做什么:豆
                buzz("select"); // 光滴答振动
                switchDog(d.id); // 整页(行、日历、 兽医) 切换到此狗
              }}
              accessibilityLabel={"Show " + d.name + "'s walks"} // 由屏幕阅读者宣读
              style={({ pressed }) => [styles.dogCard, on ? styles.dogCardOn : null, pressed ? styles.statPressed : null]} // 橙色大纲,如果显示,按下时为灰色
            >
              <Image source={d.photo} style={styles.dogPhoto} />
              <View style={styles.flex}>
                <Text style={styles.dogName} numberOfLines={1}>{d.name}</Text>
                <Text style={styles.dogBreed} numberOfLines={1}>{d.breed}</Text>
                <Text style={styles.dogWalks}>{walks} {walks === 1 ? "walk" : "walks"}</Text>
              </View>
              {/* 橙色的滴答标记显示的狗( 和设置中的滴答一样) */}
              {on ? <Ionicons name="checkmark-circle" size={20} color={theme.tint} /> : null}
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

// 列表中的一行为白 iOS 牌 证。
// 和朋友散步展示朋友的圆形照片+我的狗的小徽章,的照片;的狗的照片;的狗, 和狗的狗
// 兽医访问有一个蓝色图标和一个“书签预约”按钮,打开预订表。
// Props: 检查(项目)、 索引( 其位置, 用于执行延迟),
// onBook (打开订票工作表) nextVet (预定访问,在兽医排上显示)。
function CheckInRow({ checkin, index, onBook, nextVet }) { // 绘制一张上报卡
  const walk = checkin.type === "walk"; // 真实的散步,假的兽医探监
  // 散步: 查找文本中出现朋友姓名( 查找返回第一个匹配, 或未定义)
  const friend = walk ? FRIENDS.find((f) => checkin.sub.includes(f.name)) : null;
  const photos = checkin.photos || []; // 步行照片,或无
  return ( // 绘制卡片
    <PopIn delay={index * 60}>
      <FurCard>
        <View style={styles.row}>
          {friend ? ( // 散步时是朋友吗??
            // 朋友的狗
            // 照片和我的首字母, 看起来像朋友的主人, 并且令人困惑,所以它消失了
            <Image source={friend.photo} style={styles.thumb} />
          ) : (
            // iOS- 风格的“ squircle” 图标: 带有白符号的彩色圆四角方形白符号
            <View style={[styles.iconBox, { backgroundColor: walk ? "#34C759" : "#007AFF" }]}>
              {/* 一只爪子散步, 一只麦特基 兽医 */}
              <Ionicons name={walk ? "paw" : "medkit"} size={22} color="#FFFFFF" />
            </View>
          )}
          <View style={styles.rowInfo}>
            <Text style={styles.place}>{checkin.place}</Text>
            <Text style={styles.rowSub}>{checkin.sub}</Text>
          </View>
        </View>

        {/* 步迹:在行迹上拍摄的照片+添加一个(侧边滚动行)的瓷砖 */}
        {walk ? (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.photos}>
            {photos.map((p, i) => ( // 每张照片一张照片
              <Image key={i} source={p} style={styles.walkPhoto} /> // i (在列表中的位置) 是密钥
            ))}
            {/* 相机牌: 添加一张照片到此行 */}
            <PressScale onPress={() => addWalkPhoto(checkin.id)} accessibilityLabel={"Add a photo to the walk at " + checkin.place} scaleTo={0.9} style={styles.addPhoto}>
              <Ionicons name="camera" size={22} color={theme.tint} />
            </PressScale>
          </ScrollView>
        ) : (
          // 变量:已预订的访问访问( 如果有的话) 和打开应用程序中的预订表按钮
          <View style={styles.vetBottom}>
            {nextVet.date !== "" ? ( // 只有在预订访问时间
              <Text style={styles.booked}>
                <Ionicons name="checkmark-circle" size={14} color="#34C759" /> Booked: {nextVet.date}
                {nextVet.time ? ", " + nextVet.time : ""}
              </Text>
            ) : null}
            {/* 打开订账工作表 */}
            <Pressable onPress={onBook} accessibilityLabel={"Book an appointment at " + checkin.place} style={({ pressed }) => [styles.book, { opacity: pressed ? 0.6 : 1 }]}>
              <Ionicons name="calendar" size={15} color="#007AFF" />
              <Text style={styles.bookText}>{nextVet.date !== "" ? "Change Appointment" : "Book Appointment"}</Text>
            </Pressable>
          </View>
        )}
      </FurCard>
    </PopIn>
  );
}

// 订书工作表:从底部向上滑到一个暗淡的屏幕上,就像 iOS "页页"。
// 方案:开业(展示);诊所(诊所名称); nextVet (已预定来访), 和 黄瓜 、 和 黄瓜 、 和 黄 onClose.
// 它保存自己的版本(日加时),只有书被窃时,才保存它。
function BookingSheet({ open, clinic, nextVet, onClose }) { // 滑动订票工作表
  const [date, setDate] = useState(nextVet.date); // 预选的日数,
  const [time, setTime] = useState(nextVet.time || VET_TIME_PICKS[2]); // 选定时间(如果尚未确定,则1第(第(第(第(第))
  const [other, setOther] = useState(""); // 使用手打字的日期 (“ 其他日期 ”)
  // `shown` 工作表在结束动画完成前保持画工作表
  const [shown, setShown] = useState(open);
  // 动画的一个数字: 0 = 隐藏(屏幕下表), 1 = 完全打开
  const slide = useRef(new Animated.Value(0)).current; // useRef 重新拖放之间保持相同数字

  // 何时 `open` 修改:从保存的访问中重置草稿,然后滑入,或滑出,然后隐藏。
  useEffect(() => {
    if (open) { // 打开工作表
      setDate(nextVet.date); // 从保存的日开始
      setTime(nextVet.time || VET_TIME_PICKS[2]); // 和节省的时间(或下午3:00)
      setOther(""); // 清除任何已打印日期
      setShown(true); // 绘制工作表
      // 顺畅滑动,不跳动(队反馈:旧的春季摇摆)
      // Easing.out(Easing.cubic开始快速,慢慢缓慢 最终,像一个真正的 iOS 工作表。
      Animated.timing(slide, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start();
    } else { // 关闭工作表工作表
      // 滑动向下 : : : : : : : : Easing.in(Easing.cubic) 开始缓慢,随着屏幕的离开而加速
      Animated.timing(slide, { toValue: 0, duration: 240, easing: Easing.in(Easing.cubic), useNativeDriver: false }).start(() => setShown(false)); // 完成后,不要画了
    }
  }, [open]); // 每当打开更改时再次运行

  if (!shown) return null; // 隐藏时不绘制
  // 选择的一天: 打印的“ 其他日期” 将赢得快速选择
  const day = other.trim() !== "" ? other.trim() : date;
  // 书: 将访问保存在狗牌( 软卡和行更新同时) 中, 成功的机会, 关闭
  function book() {
    if (day === "") return; // 未选择日期:不做任何
    setNextVet(day, time); // 保存狗牌上的日与时
    buzz("success"); // a " 完成 " 振动
    onClose(); // 关闭工作表
  }
  // 删除预定访问
  function remove() {
    setNextVet("", ""); // 空空白白日与时间=无访问
    onClose(); // 关闭工作表
  }
  // 内插: 幻灯片 0 工作表下700 px(下下屏幕), 1 已到位; 背景 0 40 百 黑
  const y = slide.interpolate({ inputRange: [0, 1], outputRange: [700, 0] });
  const dim = slide.interpolate({ inputRange: [0, 1], outputRange: ["rgba(0,0,0,0)", "rgba(0,0,0,0.4)"] });

  return ( // 绘制背景和工作表
    <View style={StyleSheet.absoluteFill}>
      {/* 暗幕: 敲打它, 关闭工作表( 类似) iOS) */}
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: dim }]}>
        {/* 整个背景的隐性按钮 */}
        <Pressable style={styles.flex} onPress={onClose} accessibilityLabel="Close" />
      </Animated.View>
      {/* 工作表本身,由 y 向下移动(打开时为 0) */}
      <Animated.View style={[styles.sheet, { transform: [{ translateY: y }] }]}>
        {/* 每一个角落顶端的小抓抓器 毛毛毛 iOS 工作表 */}
        <View style={styles.grabber} />
        {/* 工作表的导航栏:取消 · 标题 · 书 */}
        <View style={styles.sheetBar}>
          {/* 取消关闭, 无需保存 */}
          <Pressable onPress={onClose} accessibilityLabel="Cancel booking" hitSlop={8}>
            <Text style={styles.barButton}>Cancel</Text>
          </Pressable>
          <Text style={styles.sheetTitle}>Book Appointment</Text>
          {/* 节保存书本,它是灰色的,没有白昼,不出来 */}
          <Pressable onPress={book} accessibilityLabel="Book this appointment" hitSlop={8} disabled={day === ""}>
            <Text style={[styles.barButton, styles.barBold, day === "" ? styles.barOff : null]}>Book</Text>
          </Pressable>
        </View>

        {/* 键盘打开时, 启动的自控程序仍然有效 */}
        <ScrollView contentContainerStyle={styles.sheetBody} keyboardShouldPersistTaps="handled">
          {/* 诊所,就像一个 iOS 窗体窗体窗窗 */}
          <View style={styles.clinic}>
            <View style={[styles.iconBox, { backgroundColor: "#007AFF" }]}>
              <Ionicons name="medkit" size={22} color="#FFFFFF" />
            </View>
            <View style={styles.flex}>
              <Text style={styles.place}>{clinic}</Text>
              <Text style={styles.rowSub}>Vet check-up</Text>
            </View>
          </View>

          {/* DAY: 一组的内置列表, 选定行上的蓝色勾( 默认) (N)iOS “核对标记”清单) */}
          <Text style={styles.groupTitle}>DAY</Text>
          <View style={styles.group}>
            {VET_DATE_PICKS.map((p, i) => { // 每速选一行
              const on = other.trim() === "" && date === p.date; // 如果未键入任何键入, 选择了此天, 则选中此天
              return ( // 绘制此行
                <Pressable // 您可以用一个行来调用
                  key={p.date} // 每一日期不同,所以是关键
                  onPress={() => { // ~ 点击=今天挑:菜 ~
                    buzz("select"); // 光滴答振动
                    setDate(p.date); // 记起被选的日子,
                    setOther(""); // 忘记任何已打印日期
                  }}
                  accessibilityLabel={p.label + ", " + p.date} // e.g"一周后,12月14日",我说:
                  style={({ pressed }) => [styles.listRow, pressed ? styles.listPressed : null]} // 手指下下时为灰色
                >
                  <View style={[styles.listInner, styles.listLine]}>
                    <Text style={styles.listLabel}>{p.label}</Text>
                    <Text style={styles.listValue}>{p.date}</Text>
                    {/* 仅选择行中的蓝色勾 */}
                    <View style={styles.tick}>{on ? <Ionicons name="checkmark" size={20} color="#007AFF" /> : null}</View>
                  </View>
                </Pressable>
              );
            })}
            {/* 其他日期: 任何一天的类型 */}
            <View style={styles.listRow}>
              <View style={styles.listInner}>
                <Text style={styles.listLabel}>Other</Text>
                {/* 类型任意日期; 以快速选取方式赢得 */}
                <TextInput value={other} onChangeText={setOther} placeholder="e.g. Fri 22 Jan" placeholderTextColor="#C7C7CC" style={styles.otherInput} accessibilityLabel="Other date" />
              </View>
            </View>
          </View>

          {/* 时间: iOS 单段控制 */}
          <Text style={styles.groupTitle}>TIME</Text>
          {/* 四四次; 点击一个电话 setTime */}
          <Segmented options={VET_TIME_PICKS.map((t) => ({ id: t, label: t }))} selected={time} onSelect={setTime} />

          {/* 诊所网站(开放Safaris Safari),如果预约访问,请删除 */}
          <View style={[styles.group, styles.groupGap]}>
            {/* 打开浏览器中的诊所网站 */}
            <Pressable onPress={() => Linking.openURL(VET_URL)} accessibilityLabel="Open the clinic's website" style={({ pressed }) => [styles.listRow, pressed ? styles.listPressed : null]}>
              <View style={[styles.listInner, nextVet.date !== "" ? styles.listLine : null]}>
                <Text style={[styles.listLabel, styles.blue]}>Clinic Website</Text>
                <Ionicons name="open-outline" size={18} color="#007AFF" />
              </View>
            </Pressable>
            {nextVet.date !== "" ? ( // 仅在访问预约时删除
              <Pressable onPress={remove} accessibilityLabel="Remove the booked visit" style={({ pressed }) => [styles.listRow, pressed ? styles.listPressed : null]}>
                <View style={styles.listInner}>
                  <Text style={[styles.listLabel, styles.red]}>Remove Appointment</Text>
                </View>
              </Pressable>
            ) : null}
          </View>
          {/* 底部的大型书键底 */}
          <PillButton title="Book" onPress={book} />
        </ScrollView>
      </Animated.View>
    </View>
  );
}

// 屏幕本身
export default function CheckInsScreen() { // 报到标签
  // 哪一个列表显示为:“行”或“vet”(从行开始)
  const [filter, setFilter] = useState("walk");
  // 订阅: 保存狗牌的副本, 让狗牌调用 setTag 每一变化
  const [tag, setTag] = useState(getTag());
  useEffect(() => { // 当屏幕打开时运行一次
    onTagChange(setTag); // 狗牌电话 setTag 变化
  }, []);
  // 表演中的狗和ITS入门(每只狗都有自己的)
  const dog = activeDog(tag); // 在设置中选择的狗
  const CHECKINS = tag.checkins; // 这张狗的入住名单
  // 订票表开着吗??
  const [booking, setBooking] = useState(false);

  // 过滤器会创建新数组: 仅行或只兽医 (W5S2)
  const shown = CHECKINS.filter((c) => c.type === filter);
  // 总共多少次散步(.长度=有多少项)
  const walks = CHECKINS.filter((c) => c.type === "walk").length;
  // 床单的诊所:最新的兽医检查处,或普通诊所
  const lastVet = CHECKINS.find((c) => c.type === "vet"); // 查找第一次(最新)兽医访问
  const clinic = lastVet ? lastVet.place : "Clinica Veterinaria Città Studi"; // 或通常的诊所
  // 新的报到获得 ID = = = = = Date.now() 所以"今天做的" =午夜后 = = = id
  const now = new Date(); // 日期和时间时间
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime(); // 今天午夜,以数字(ms)计 来

  // 页面滚动; 预订工作表在它上面绘制( 滚动视图外, 继续放)
  return ( // 绘制页面
    <View style={styles.page}>
      <ScrollView style={styles.page} contentContainerStyle={styles.screen}>
        <Text style={styles.title}>Check-ins</Text>
        <Text style={styles.sub}>{dog.name}'s walks and vet visits</Text>

        {/* 我的狗狗都同我的狗狗一样(设置,我的狗狗), 拍一只看它的散步 */}
        <MyDogsStrip tag={tag} />

        {/* 相邻的两张统计卡(白、白、 白、 白、 白、 白、 白、 白、 白、 白、 白、 白、 白 iOS 健康风格: 步行, 下个兽医 (tap 订票单) */}
        <View style={styles.stats}>
          <View style={styles.stat}>
            <View style={styles.statTop}>
              <Ionicons name="paw" size={16} color={theme.tint} />
              <Text style={[styles.statLabel, { color: theme.tint }]}>Walks</Text>
            </View>
            <Text style={styles.statNumber}>{walks}</Text>
          </View>
          {/* 下一张 Vet 卡: 打开订票工作表 */}
          <Pressable onPress={() => setBooking(true)} accessibilityLabel="Book or change the next vet visit" style={({ pressed }) => [styles.stat, pressed ? styles.statPressed : null]}>
            <View style={styles.statTop}>
              <Ionicons name="medkit" size={16} color="#007AFF" />
              <Text style={[styles.statLabel, { color: "#007AFF" }]}>Next Vet</Text>
              <Ionicons name="chevron-forward" size={15} color={theme.chevron} style={styles.statChevron} />
            </View>
            {/* 没有保存日期 : “ 未预订 ”。 否则日期, 只有当有日期时才会保存日期。 */}
            {tag.nextVet.date === "" ? (
              <Text style={styles.statEmpty}>Not booked</Text>
            ) : (
              <>
                <Text style={styles.statDate} numberOfLines={1}>{tag.nextVet.date}</Text>
                {tag.nextVet.time !== "" ? <Text style={styles.statTime}>{tag.nextVet.time}</Text> : null}
              </>
            )}
          </Pressable>
        </View>

        {/* 步行日历:今天是步行的一天,今天是步行报到。
            演示 = 只有一条有行走史的狗(第一只狗) 显示演示日。 */}
        <WalkCalendar walkedToday={CHECKINS.some((c) => c.type === "walk" && c.id > startOfToday)} demo={dog.walkHistory === true} />

        {/* 步进/ 电子开关 (Wolks/Vet开关) (WoliOS )),它,它,它, */}
        <Segmented options={FILTERS} selected={filter} onSelect={setFilter} />

        {/* 列表: 如果无信息, 则为空信件, 其它的检查窗口每次检查一次。
            空国家仍会为尚未访问的兽医过滤器预订。 */}
        <View>
          {shown.length === 0 ? (
            <View style={styles.emptyBox}>
              {/* 图标和文本取决于所选过滤器 */}
              <Ionicons name={filter === "walk" ? "paw-outline" : "medkit-outline"} size={38} color="#C7C7CC" />
              <Text style={styles.emptyTitle}>{filter === "walk" ? "No Walks Yet" : "No Vet Visits Yet"}</Text>
              <Text style={styles.empty}>{filter === "walk" ? "Tap " + dog.name + "'s tag at the park to check in." : "Book the first check-up."}</Text>
              {filter === "vet" ? ( // 仅允许使用 Vet 列表
                <Pressable onPress={() => setBooking(true)} accessibilityLabel="Book a vet appointment" style={({ pressed }) => [styles.book, styles.bookCentre, { opacity: pressed ? 0.6 : 1 }]}>
                  <Ionicons name="calendar" size={15} color="#007AFF" />
                  <Text style={styles.bookText}>Book Appointment</Text>
                </Pressable>
              ) : null}
            </View>
          ) : (
            shown.map((item, index) => <CheckInRow key={item.id} checkin={item} index={index} onBook={() => setBooking(true)} nextVet={tag.nextVet} />) // 检查每入入帐一次检查英寸
          )}
        </View>
      </ScrollView>

      {/* 页面上方的订书工作表 */}
      <BookingSheet open={booking} clinic={clinic} nextVet={tag.nextVet} onClose={() => setBooking(false)} />
    </View>
  );
}

// 此屏幕的外观( 屏幕的外观) (, 屏幕的外观) (:iOS 颜色) ) Name, Name, Name, Name, name
const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { flex: 1, backgroundColor: theme.background },
  screen: { padding: theme.space, paddingTop: topSpace(54), paddingBottom: 30, gap: 12 },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text, letterSpacing: 0.4 },
  sub: { fontSize: 15, color: theme.muted, marginTop: -10 },
  // 两份国家统计卡
  stats: { flexDirection: "row", gap: 12 },
  stat: { flex: 1, minHeight: 104, backgroundColor: theme.card, borderRadius: theme.radius, padding: 12, gap: 4 },
  statPressed: { backgroundColor: "#E5E5EA" },
  // 白纸牌并排; 表演狗有橙色的外框
  dogStrip: { gap: 10, paddingTop: 6, paddingBottom: 2 },
  dogCard: { flexDirection: "row", alignItems: "center", gap: 10, backgroundColor: theme.card, borderRadius: 12, padding: 10, paddingRight: 12, minWidth: 170, borderWidth: 2, borderColor: "transparent" },
  dogCardOn: { borderColor: theme.tint },
  dogPhoto: { width: 44, height: 44, borderRadius: 22 },
  dogName: { fontSize: 15, fontWeight: "600", color: theme.text },
  dogBreed: { fontSize: 13, color: theme.muted },
  dogWalks: { fontSize: 13, color: theme.tint },
  statTop: { flexDirection: "row", alignItems: "center", gap: 5 },
  statLabel: { fontSize: 15, fontWeight: "600" },
  statChevron: { marginLeft: "auto" },
  statNumber: { fontSize: 40, fontWeight: "bold", color: theme.text, marginTop: 2 },
  statDate: { fontSize: 20, fontWeight: "bold", color: theme.text, marginTop: 6 },
  statTime: { fontSize: 15, color: theme.muted },
  statEmpty: { fontSize: 20, fontWeight: "bold", color: "#C7C7CC", marginTop: 6 },
  // 空空列表
  emptyBox: { alignItems: "center", gap: 6, marginTop: 24, paddingHorizontal: 24 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", color: theme.text },
  empty: { color: theme.muted, fontSize: 15, textAlign: "center" },
  // 一个上报行
  row: { flexDirection: "row", alignItems: "center", gap: 12, minHeight: 48 },
  thumb: { width: 48, height: 48, borderRadius: 24 },
  iconBox: { width: 44, height: 44, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  rowInfo: { flex: 1 },
  place: { fontSize: 17, fontWeight: "600", color: theme.text },
  rowSub: { fontSize: 15, color: theme.muted, marginTop: 1 },
  photos: { gap: 8, paddingTop: 12 },
  walkPhoto: { width: 64, height: 64, borderRadius: 10 },
  addPhoto: { width: 64, height: 64, borderRadius: 10, backgroundColor: theme.tintLight, alignItems: "center", justifyContent: "center" },
  vetBottom: { marginTop: 10, gap: 8 },
  booked: { fontSize: 15, color: theme.text },
  // iOS “ 点” 小按钮: 蓝色浅胶囊, 蓝色文字
  book: { flexDirection: "row", alignItems: "center", gap: 6, alignSelf: "flex-start", backgroundColor: "#E5F0FF", borderRadius: 999, paddingHorizontal: 14, height: 34 },
  bookCentre: { alignSelf: "center", marginTop: 6 },
  bookText: { fontSize: 15, fontWeight: "600", color: "#007AFF" },
  // 预订工作表
  sheet: { position: "absolute", left: 0, right: 0, bottom: 0, top: 70, backgroundColor: theme.background, borderTopLeftRadius: 12, borderTopRightRadius: 12, overflow: "hidden" },
  grabber: { alignSelf: "center", width: 36, height: 5, borderRadius: 3, backgroundColor: "#C7C7CC", marginTop: 6 },
  sheetBar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: 16, height: 44 },
  sheetTitle: { fontSize: 17, fontWeight: "600", color: theme.text },
  barButton: { fontSize: 17, color: "#007AFF" },
  barBold: { fontWeight: "600" },
  barOff: { color: "#C7C7CC" },
  sheetBody: { padding: 16, paddingTop: 4, gap: 8, paddingBottom: 40 },
  clinic: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: theme.card, borderRadius: theme.radius, padding: 12 },
  groupTitle: { fontSize: 13, color: theme.muted, marginLeft: 16, marginTop: 14 },
  group: { backgroundColor: theme.card, borderRadius: theme.radius, overflow: "hidden" },
  groupGap: { marginTop: 24, marginBottom: 12 },
  listRow: { paddingLeft: 16, backgroundColor: theme.card },
  listPressed: { backgroundColor: "#D1D1D6" },
  listInner: { flexDirection: "row", alignItems: "center", minHeight: 44, paddingRight: 12, gap: 8 },
  listLine: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: theme.separator },
  listLabel: { flex: 1, fontSize: 17, color: theme.text },
  listValue: { fontSize: 17, color: theme.muted },
  tick: { width: 22, alignItems: "center" },
  otherInput: { flex: 1, fontSize: 17, color: theme.text, textAlign: "right", paddingVertical: 10, outlineStyle: "none" },
  blue: { color: "#007AFF" },
  red: { color: "#FF3B30" },
});
