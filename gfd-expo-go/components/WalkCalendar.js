// components/WalkCalendar.js ——过去5个星期的网格数日(来自“外壳”配置日历)。
// 橙色爪子 = 一天幸运步行; 今天有环。 上面是: 总计步行日与当前连线。
// 过去几天是演示数据(固定模式);今天,在步行报到后,算起行走。
//
// 登入标签上写着 登入标签上写着
//
// 给初学者的要点
// - 普罗普: walkedToday =真实/假。报到屏幕可以解决(今天有步行检查吗? )
//   并把它传下去; 这个组件只绘制。
// - 日期: JavaScript'内置日期对象 getDate() = 月份的一天,
//   getDay(=一周的一天(0=星期日. 6=星期六)。
// - 电网是用 flexWrap “ 包装” : 单元格被排成一行, 并包到下一行, 单元格被包到下一行
//   并且因为每个单元格的宽度大约为1/7, 正好每行7个适合( 一周)。
import { StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import { Ionicons } from "@expo/vector-icons"; // 现成图标( 手、 火焰)
import { PopIn } from "./Motion"; // 今日爪子的流行动画

const DAYS = 35; // 5周5周
// 星期一第一个单列标题。
const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"]; // 每列一字母
const WALKS_BEFORE = 96; // 这5周前几天的步行(Demo)

// 演示模式: 大部分时间都行走,有些雨季跳过(每次同样)雨日(每次相同)
// 包括:::: daysAgo 外:如果狗在那天“行走”是真实的。。。。, 木头。
// 算法与 Sub( remainder) 只是一种固定的配方 给自然的组合, 来, 来,来,来
// 没有随机数字( 因此, 每次屏幕打开时日历看起来都是一样的 )。
function walkedOnDemoDay(daysAgo) { // daysAgo 真实/虚假/假
  return daysAgo <= 6 || (daysAgo * 7 + 3) % 10 < 7 || daysAgo % 6 === 1; // 上星期:每天
}

// 方案 : walkedToday 演示(真正的=填满过去几天的演示)
// 样式; 新添加的狗还没有历史, 所以它会得到演示=假和空日历)。
export default function WalkCalendar({ walkedToday, demo = true }) { // RED=真实,除非父母另有说明
  const today = new Date(); // 现在
  // {日期,走, {日期, 走, 日期 : isToday }
  // 」(在组件中建立全新的本地列表是好的;,“绝不推”规则是关于国家的
  const days = []; // 以空列表开始
  // 倒计时从34天前的34天减为0天。
  for (let ago = DAYS - 1; ago >= 0; ago--) {
    // 日期日期日期日期日期 `ago` 日期本身就固定了"3天" 回到前一个月,我猜
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - ago); // a 日期为该日的物体
    // 今天使用真正的道具;老时代使用演示模式。
    days.push({ key: ago, date: date, walked: ago === 0 ? walkedToday : demo && walkedOnDemoDay(ago), isToday: ago === 0 }); // 添加一天到列表
  }

  // 第一天之前空单元格, 列为星期一
  // getDay(从星期日=0;加上6,其余7人改到星期一=0。
  const firstWeekday = (days[0].date.getDay() + 6) % 7; // 星期一=0
  // e.g. 最晚的一天是星期三(2) + + 2个空格,在M和T下。
  const blanks = []; // 每个空单元格一个条目
  for (let i = 0; i < firstWeekday; i++) blanks.push(i); // 需要时添加多少空白

  // 堆叠:连续行走数天,从今天算起(如果今天还没有行走,则在昨天)过去
  // 循环始于最后一天(今天)或前一天(昨天),然后向后走,
  // 第一天没有走路, 每一天都走过, 每一天都增加了一连串。, 开始吧。
  let streak = 0; // 开始于 0 时计数
  for (let i = days.length - (walkedToday ? 1 : 2); i >= 0 && days[i].walked; i--) streak++; // 每天每天在散步时返回:每人+1
  // 总计 = 演示日前几天+ 网格中步行天数(过滤器只保留行走天数)。
  const total = (demo ? WALKS_BEFORE : 0) + days.filter((d) => d.walked).length; // 前面走( demo) + 网格中走

  // 顶端:标签、总计和彩虹徽章。下面:一个格子,用周日字母,
  // 空白单元格,然后每天一个单元格。每天单元格在列表中取得多个样式:,请您在列表中找到一个样式
  // 橙色(行走)或灰色(静地)加上今天的黑环。
  // 手机内(内嵌的长年):用爪子(今天的爪子与PopIn一起涌进来)走动,而不是用日期号码走动。
  // 键首以“w”/“b”开头,这样它们就不会与同一网格中的日键(数字)发生冲突。
  return ( // 绘制什么画
    <View style={styles.card}>
      <View style={styles.top}>
        <View>
          <Text style={styles.label}>WALK CALENDAR</Text>
          <Text style={styles.total}>
            {/* 总数,以大数计 */}
            <Text style={styles.big}>{total}</Text> days walked
          </Text>
        </View>
        <View style={styles.streak}>
          <Ionicons name="flame" size={16} color="#E8782F" />
          {/* e.g5天的连续 */}
          <Text style={styles.streakText}>{streak}-day streak</Text>
        </View>
      </View>

      <View style={styles.grid}>
        {WEEKDAYS.map((w, i) => ( // 列内一栏一栏一字母
          <Text key={"w" + i} style={styles.weekday}>{w}</Text>
        ))}
        {blanks.map((b) => ( // 每个空空一个空单元格
          <View key={"b" + b} style={styles.cell} />
        ))}
        {days.map((d) => ( // 每天一个牢房
          <View key={d.key} style={[styles.cell, d.walked ? styles.walked : styles.rest, d.isToday ? styles.today : null]}>
            {d.walked ? ( // 在那日,你们怎么不走呢?,
              d.isToday ? ( // 今天: 爪子飞进来
                <PopIn>
                  <Ionicons name="paw" size={13} color="#FFFFFF" />
                </PopIn>
              ) : ( // 其他步行日:平掌
                <Ionicons name="paw" size={12} color="#FFFFFF" />
              )
            ) : ( // 未走过:显示月份的天数
              <Text style={styles.dayNum}>{d.date.getDate()}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const CELL = "12.4%"; // 7个单元格+一行的差数
// (7x12.4 百分数=86.8 百分数,留有空间用于六个5个px差数;再有一个格子不合适,行包装

// 外观(StyleSheet.create 类似工作 CSS).
const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 14,
    gap: 10,
    shadowColor: "#50280A",
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  top: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  label: { fontSize: 11, fontWeight: "bold", color: "#6E6E73", letterSpacing: 0.5 },
  total: { fontSize: 14, color: "#6E6E73" },
  big: { fontSize: 26, fontWeight: "bold", color: "#1D1D1F" },
  streak: { flexDirection: "row", alignItems: "center", gap: 4, backgroundColor: "#FFF4E6", borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 },
  streakText: { fontSize: 13, fontWeight: "bold", color: "#B4530F" },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 5, justifyContent: "flex-start" },
  weekday: { width: CELL, textAlign: "center", fontSize: 11, fontWeight: "bold", color: "#AEAEB2" },
  // aspectRatio 1.35=每个牢房宽度是其高1.35倍。
  cell: { width: CELL, aspectRatio: 1.35, borderRadius: 7, alignItems: "center", justifyContent: "center" },
  walked: { backgroundColor: "#F2893B" },
  rest: { backgroundColor: "#F2F2F7" },
  today: { borderWidth: 2, borderColor: "#7A4524" },
  dayNum: { fontSize: 10, color: "#AEAEB2" },
  hint: { fontSize: 12, color: "#6E6E73" },
});
