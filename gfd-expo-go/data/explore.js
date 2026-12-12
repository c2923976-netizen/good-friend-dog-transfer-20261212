// data/explore.js 由《Fluffies》的影片, Good Friend Dog 样式 : : : : : : : :
//   现场地图(狗公园、兽医、丢失的狗警示)PLACES针,配有快速过滤器
//   TIPS短小狗提示: 一天一天一" My Dog,所有他们 都在Tips屏幕
// 7 W7中,这些清单将来自 Node-RED;字段名称保持不变。
//
// 此文件用于什么 : 应用程序“ 爆炸” 部分的固定内容。 现场地图
// (screens/LiveMapScreen.web.js用途 MAP_FILTERS 和《拉丁美洲和加勒比:》;;;;;; 和 进一步行动;; 进一步行动; 以及 各项行动 My Dog 显示显示 tipOfTheDay();
// 提示屏幕 (Tips 屏幕) ()screens/TipsScreen.js使用 TIPS和 TIP_TOPICS.
//
// 给初学者的要点：
// - “出口”让其他文件输入这些清单和按名称排列的功能。
// - 每个列表都是一个对象阵列。, `id`,这样反应就可以显示项目,所以反应能显示项目
//   当它绘制列表时分开( FlatList / 映射需要每个项目独有的密钥)。

// 地图过滤器:地图下的圆快速按钮
// 符合一个地方的 `type` (或朋友狗的“朋友”);图标为Ioncons 名称
export const MAP_FILTERS = [ // 地图下的过滤按钮
  { id: "friend", label: "Friends", icon: "people" }, // 显示朋友狗
  { id: "park", label: "Dog parks", icon: "leaf" }, // 显示狗公园 Name
  { id: "vet", label: "Vets", icon: "medkit" }, // 显示兽医
  { id: "alert", label: "Lost alerts", icon: "alert-circle" }, // 显示丢失的狗警示
];

// 靠近Lucky步行的Parco Sempione( 米兰)附近的地方
// 每个地点: 类型(公园、兽医、警报、过滤器使用)、 lat/ lng () ()GPS 针的位置, 冰块, 冰块,
// 文本( 显示在针卡上) 和动作( 该卡上的按钮标签)
export const PLACES = [ // 地图上的标记
  {
    id: "p1", // 独有的 ID (p = 公园)
    type: "park", // 由 Dog 公园过滤器显示
    name: "Sempione dog area", // 插页卡上的标题
    lat: 45.4741, // GPS 南北
    lng: 9.1771, // GPS 西西
    text: "Fenced area, water fountain, open 7:00–22:00. 6 dogs here now.", // 卡片上的详细信息
    action: "Plan a walk here", // 牌上按钮标签
  },
  {
    id: "p2", // 第二个公园公园
    type: "park", // 狗公园过滤器 狗公园
    name: "Arena Civica lawn",
    lat: 45.4762, // GPS 南北
    lng: 9.1782, // GPS 西西
    text: "Big lawn, good for fetch. Mochi walks here most mornings.",
    action: "Plan a walk here",
  },
  {
    id: "v1", // 五=兽医
    type: "vet", // Vetes 过滤器过滤器
    name: "Clinica Veterinaria Sempione",
    lat: 45.4702, // GPS 南北
    lng: 9.1731, // GPS 西西
    text: "Open now · 24 h emergency line · 400 m from Lucky.",
    action: "Check in at the vet",
  },
  {
    id: "a1", // a=警报
    type: "alert", // 丢失警报过滤器
    name: "Biscuit is lost",
    lat: 45.4727, // GPS 南北
    lng: 9.1712, // GPS 西西
    text: "Beagle, brown and white, red collar. Last seen near Arco della Pace, 40 min ago.",
    action: "I'm helping look",
  },
];

// 短小狗提示( 提示屏幕+每日提示)。
// 专题必须是,必须成为, 必须成为, TIP_TOPICS (以下),这样专题芯片就可以过滤小费。
// 狗牌:额外的搜索单词,不在屏幕上显示。
export const TIPS = [ // 所有的狗小费狗的小费
  { id: 1, topic: "Lost dogs", title: "How to help a lost dog", body: "Stay calm and crouch sideways; don't chase. Offer water, then tap the tag with your phone: the owner gets your position at once.", tags: "lost found stray rescue help tag" }, // 提示 11
  { id: 2, topic: "Lost dogs", title: "If your own dog runs away", body: "Turn on Lost mode right away: the tag flashes red and shows your message, and friends' tags nearby get an alert.", tags: "lost runaway escape alert" }, // 提示 222
  { id: 3, topic: "Walks", title: "Hot pavement test", body: "Put the back of your hand on the asphalt for 7 seconds. Too hot for you is too hot for paws: walk on grass or in the shade.", tags: "summer heat paws walk" }, // 提示 3
  { id: 4, topic: "Walks", title: "Let them sniff", body: "Ten minutes of sniffing tires a dog as much as half an hour of running. A slow 'sniff walk' is a real workout for the brain.", tags: "sniff walk exercise brain" }, // 提示 4
  { id: 5, topic: "Friends", title: "Meeting a new dog", body: "Let the dogs meet side by side on a loose leash, then walk together. Three seconds of sniffing, then move on.", tags: "friends meet greeting social" }, // 提示 55
  { id: 6, topic: "Friends", title: "Signs of a happy play", body: "Play bows, bouncy moves and taking turns chasing are good signs. Stiff bodies and staring mean it is time for a break.", tags: "play body language friends" }, // 提示6 6
  { id: 7, topic: "Health", title: "Check the paws after walks", body: "Look between the toes for seeds and small cuts, especially after parks with tall grass.", tags: "paws health grass seeds" }, // 提示7 7
  { id: 8, topic: "Health", title: "Vaccine reminders", body: "Lucky's tag shows his vaccine date in Identity mode. Book the vet one month before it expires.", tags: "vaccine vet health identity" }, // 提示 88
  { id: 9, topic: "Health", title: "How to help an injured puppy", body: "Keep it warm and still, cover it with a jacket, and call a vet before moving it. Don't give human food or medicine.", tags: "injured puppy rescue vet emergency" }, // 提示99
];

// 提示屏幕上的主题芯片,按顺序排列。
export const TIP_TOPICS = ["All", "Walks", "Friends", "Health", "Lost dogs"];

// 一天的开始:一天一天一样,明天就是新的一天(日期,W3), 日
// 插入:无。输出: TIPS 的一个提示对象。
export function tipOfTheDay() { // 选择今天的提示脚
  const now = new Date(); // 时间日期时间
  // getTime(1970年1月1日以来为毫秒;86400.00毫秒=一天。
  // 分裂和四舍五入的一天数 每天增加1倍,我...,我...,我...
  const dayNumber = Math.floor(now.getTime() / 86400000);
  // 英文(remaimear) 将日数在列表上: 0, 1,............ 8, 然后是 0
  return TIPS[dayNumber % TIPS.length];
}
