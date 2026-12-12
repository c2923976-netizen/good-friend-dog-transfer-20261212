// data/tagSimulator.js — 实体狗牌就绪前使用的虚拟狗牌。
//
// App 通过这些函数与虚拟狗牌交互，将来会沿用这些接口连接 Node-RED（W7）：
//   syncProfile 通过 POST 发送资料，狗牌更新文字、灯光或声音。
//   scanNearbyTag 让手机读取狗牌，服务器记录本次互动。
//   checkIn、someoneTapsLostTag、setBattery 模拟实体狗牌将来会发送的事件。
//
// 使用第 1 至 3 周学过的 JavaScript：对象、数组、展开语法、map/filter 和回调。
// 页面通过 useState 保存一份状态，狗牌变化时通过回调更新（W5S1, W5S2）。
//
// 文件用途：
//   在实体智能狗牌与 Node-RED 服务器就绪前，这个文件暂时模拟
//   两者。它用一个名为 tag 的对象保存 App 的全部状态，包括我的狗、遇到的朋友、
//   聊天、签到、电量和 GPS 位置，并提供修改状态的方法，
//   例如设置狗牌模式、扫描朋友的狗牌、发送消息。
//   几乎所有页面都会从这里导入功能。到第 7 周，这些函数的实现将改为
//   与 Node-RED 通信，函数名保持一致，所以页面
//   无需改动。
//
// 给初学者的要点：
// - 不要原地修改状态。每次更新都通过展开语法 ... 创建一个新的
//   tag 对象并替换旧对象。这样 React 才会检测到状态变化。
//   当它得到一个新对象时, 所以屏幕就知道必须重新绘制。
// - 分散 `...`: `{ ...a, x: 1 }` “系指物体a的复制件,但x设为1”。
//   `[item, ...list]` 意指“一个新的数组:项目第一,然后是列表中的所有内容”。
// - 地图/过滤器/查找(在数组上): :
//     地图 = 一个新的数组,每个项目都由函数改变
//     过滤器 +++++ 一个新数组,仅包含通过测试的项目
//     查找第一个项目,该项通过测试(或未定义,如果未定义)
// - "听众"/ "订书": 屏幕给我们一个功能(回回回), 我们把它保留在
//   列表中,每当狗牌更改时,请调用。这就是屏幕“订阅”如何加入标记。
// - 函数前的“出口”允许筛选导入和使用
//   属于私人助手,仅在此文件中使用。

// 种子(启动)数据来自(启动)(启动)(启动)(启动)(启动)(启动)(启动)(启动)(启动)(启动) mock.js第一只狗 朋友 入住登记 狗牌模式......,我...,我...,我...,我...,我...,我...,
import { myDog, FRIENDS, CHECKINS, TAG_MODES, STAND_IN_PHOTOS, VET_URL, CHAT_PEOPLE, chatPerson, addChatPerson, cacheNfcDog, selectOwnerFriends } from "./mock"; // 启动数据与聊天帮助
import { USE_REAL_TAG, sendTagStatus } from "../services/tagService"; // + 与它交谈的函数机交换键机交换键+机交换键
// 缩略 Node-RED 服务器( 文件夹“ 服务器 ” ): 电话 + 标记模式( ) 之间的真正聊天 (% 1)services/server.js)
import { DEFAULT_SERVER, DEFAULT_ME, cleanUrl, ping, postMessage, fetchInbox, postTagMode, fetchTag, joinServer, fetchUsers } from "../services/server"; // 服务器地址、我是谁、服务器呼叫
// smartReply 演示版所有人的答复符合你写的(规则、没有AI、脱线工作)
import { smartReply } from "./smartReply";
import { buzz } from "../components/Haptics"; // VIBRATIONS (Dec 2026): a different pattern for each big moment (iPhone app only) // 演示回答者

// 每个模式的标记显示什么: 文本, 颜色, LED 颜色,如何颜色,如何 LED 闪闪,声音
// 对象: 模式 id 其外观。 MODE_LOOK.lost.led 给出红色颜色代码。
const MODE_LOOK = { // 模式 ID - > 光色、闪光样式、声音
  // 颜色:团队的颜色: TAG 设计(绿色、花生、蓝色、红珊瑚、杏)
  friend: { led: "#3E7032", ledText: "Solid green 3 s", sound: "Happy chirp" }, // 朋友:绿光、快乐的声音
  identity: { led: "#4650A0", ledText: "Slow blue pulse", sound: "Off" }, // 身份: 平静的蓝脉脉冲,静音
  lost: { led: "#B23A2A", ledText: "Red flash 2 Hz", sound: "Alarm chirp" }, // 丢失:快速红色闪电和警报
  checkin: { led: "#BF6114", ledText: "Double orange blink", sound: "Short beep" }, // 报到: 橙色双闪, 短哔
};

// 步行开始的地方:米兰,帕科·塞普蓬(在卡斯特洛一侧附近),
// 北南位置,然后东西位置(东西位置) 北南位置,然后东西位置(西南位置)GPS 数字) 数量) 数量
export const WALK_START = [45.4708, 9.1785]; // 导出,使地图也能使用

// 公园边缘:幸运者在这个盒子里游荡,然后在边缘转回来,我,我
const PARK = { south: 45.4700, north: 45.4760, west: 9.1705, east: 9.1790 }; // GPS 公园界限(一箱)
// 公园中间 = 平均边缘。幸运的头在这里 当他到达边缘。
const PARK_CENTRE = [(PARK.south + PARK.north) / 2, (PARK.west + PARK.east) / 2];

// 真正的狗步行:每秒约1.2至1800米,小转弯,停止嗅闻
// `let` 因为这些值在散步期间会改变。
// 他们住在外面住住住住住 `tag` 因为没有屏幕需要看到它们。
const METRES_PER_DEGREE = 111320; // 111公里, 111公里, 纬度一度
let heading = Math.PI * 1.25; // 向西北方向开始,以弧度方向(0 = 北)
let sniffing = 0; // 左立秒 站立静闻闻

// 朋友现在在哪里(地图)
export const FRIEND_SPOTS = [ // 朋友的地图标记:狗id+ GPS 位置
  { id: 2, lat: 45.4733, lng: 9.1749 }, // 的地
  { id: 3, lat: 45.4745, lng: 9.176 }, // 波波的点
  { id: 4, lat: 45.4718, lng: 9.173 }, // 可可的点
];

// - - - - - - - - - - - - - - - - - - -一个主人,几个狗: -狗 -
// 每只狗都有自己的狗牌(灯光、电池... ), 自己的入住和兽医访问,地上自己的行走,地上还有,
// 其自己的朋友(它已经遇到的狗) `meets`所有人的东西(面貌、聊天、喜欢、设置)共享。 、 豆腐 、 豆
// 如何运作:下面的田地总是描述 狗在表演中, 就在 `tag`,所以每个屏幕
// 继续读数 tag.checkins, tag.battery和以前一样 当主人换狗的时候 switchDog() 包装这些
// 字段中,在旧狗的字段中(), 和 甜甜甜dog.state,然后打开新狗保存的字段,将其打开到顶端:每个屏幕刷新。
const PER_DOG = ["tagId", "mode", "screen", "led", "ledText", "sound", "battery", "lostTaps", "checkins", "nextVet", "meets", "location", "trail", "walkedMetres"]; // 每一狗自己保留字段名称

// 狗牌对象的每个狗字段(当我们从它切换时,把它们存储在狗中)的复制件。
// 在一个狗牌对象中:一个狗牌对象。出去:一个只有 PER_DOG 字段。
function packDogState(t) { // 将标记中的每个狗字段复制出来
  const state = {}; // 要填填填的空空对象
  PER_DOG.forEach((key) => { // 遍过每个狗的字段名称
    state[key] = t[key]; // 复制字段值
  });
  return state; // 给回小份份
}

// 尚未保存的狗的起始状态( 新建的狗): 以身份模式标记的狗
// 完全的电池,没有入住,没有兽医探视, 还没有朋友,在公园入口。
// 里面:狗。出去:一个物体,上面有所有 PER_DOG 字段。
function freshDogState(dog) { // 没有保存状态的狗的起始值
  const look = dog.status === "lost" ? MODE_LOOK.lost : MODE_LOOK.identity; // 丢失狗 - > 红色外观,否则蓝色
  return { // 新狗标记状态
    tagId: dog.tagId, // 狗的狗牌ID狗的狗牌
    mode: dog.status === "lost" ? "lost" : "identity", // 以丢失或身份模式开始
    screen: TAG_MODES.find(m => m.id === (dog.status === "lost" ? "lost" : "identity")).screen.replace(/^LUCKY/, () => dog.name.toUpperCase()), // 仅在丢失时标记上的单词
    led: look.led, // 光色色
    ledText: look.ledText, // 光线如何闪烁,光如何闪烁,
    sound: look.sound, // 声音狗牌
    battery: 100, // 新狗牌开始全
    lostTaps: [], // 还没有陌生人的掌声
    checkins: [], // 尚未报到
    nextVet: { date: "", time: "" }, // 没有计划进行兽医检查
    meets: {}, // 朋友还没认识
    location: { lat: WALK_START[0], lng: WALK_START[1] }, // 开始在公园入口处
    trail: [WALK_START], // 路径路径从一个点开始
    walkedMetres: 0, // 还没有走路
  };
}

// 假狗牌状态
// 唯一一个真理来源:应用程序显示的所有东西 都来自此对象。
// 确实 `let` 因为更新 () 会在每次修改时用新对象替换。
let tag = { // 在一个对象中将整个 AP 状态
  location: { lat: WALK_START[0], lng: WALK_START[1] }, // 最后一个 GPS 位置
  trail: [WALK_START], // 最后一个 GPS 点(未在地图上绘制)
  walkedMetres: 0, // 今日行走距离(Lucky日使用),
  tagId: myDog.tagId, // 显示中的狗狗牌
  // 设置, 我的狗: 主人可以有几只狗; 应用程序显示所选的( ) ( ) ( ))activeDogId)
  // 带有一条狗要开始的列表: myDog (分)加a `vaccine` 字段字段
  // walkHistory:真实 = 漫历显示演示历史(只有第一只狗有) : : : = 漫历显示演示历史(只有第
  dogs: [{ ...myDog, vaccine: myDog.vaccineValidUntil, walkHistory: true }], // 我的狗狗,从幸运开始
  activeDogId: myDog.id, // 究竟哪条狗在现泽呢?,
  // 原所有人的事实,编辑于 My Dog (小组审查);每只狗的疫苗都使用
  // ownerPhoto:所有者自己的图片(设置,账户); null = 显示首字母,
  profile: { ownerName: myDog.ownerName, ownerPhone: myDog.ownerPhone, ownerEmail: myDog.ownerEmail, ownerPhoto: null }, // 业主姓名、电话、电子邮件、照片
  mode: "identity", // 身份模式中的标记开始
  screen: TAG_MODES.find(m => m.id === "identity").screen, // 狗牌上词句上的词: 仅以丢失模式
  led: MODE_LOOK.identity.led, // 身份模式的蓝色光
  ledText: MODE_LOOK.identity.ledText, // 光线闪闪闪闪,光闪闪
  sound: MODE_LOOK.identity.sound, // 身份身份模式声音( 关闭)
  battery: 82, // 上次报告的标记( 设置, 只读) 级别
  likes: {}, // 照片里我喜欢的照片:{, {, photoId: 真实 : : true } : true :
  lostTaps: [], // 迷路时窃取Lucky狗牌的人
  lostFriend: null, // 朋友的狗现在失落的id( 警告 + 红卡在页面上)
  meets: { 2: 3, 3: 1, 4: 2 }, // 朋友见面 id = 友谊谜题的片段 (狗的朋友 = 此处的id)
  lastMet: { 2: "today 09:41", 3: "2 Nov", 4: "15 Nov" }, // 当每个朋友的情谊被相会的时候,
  recent: [2, 3, 4], // 朋友ids, 最近第一次见面( 历史命令) Name
  justMet: null, // 狗在最后一次自拍中相遇(在历史中标记为“NEW”),
  barks: [], // 被发送到朋友狗牌的 树皮
  checkins: CHECKINS, // 登入日志, 最新先更新
  nextVet: { date: "Tue 12 Jan", time: "15:00" }, // 下次兽医访问( 登入时可编辑)
  // 通知在屏幕上方向下滑动()components/AlertBanner.js),最新第一, 最新的, 最新的是, 最新的是
  alerts: [],
  // 留言标签:每只狗见面一次聊天(朋友id 消息, 最老的先)。
  // 发自: "我","他们","活动"(会议,在聊天中显示),我从
  chats: {
    2: [ // 与小百的主人聊天
      { id: 21, from: "event", text: "🐾 Lucky met Mochi", time: "07:52" }, // 中间的相会
      { id: 22, from: "me", text: "👋 Hi!", time: "07:55" }, // 我的信息
      { id: 23, from: "them", text: "😄 Hi from us too!", time: "07:56" }, // 回答者的答复
    ],
    4: [ // 与 Bobo 的所有人聊天
      { id: 31, from: "event", text: "🐾 Lucky met Bobo", time: "15 Nov" }, // 会议各次会议的会议安排和会议
      { id: 32, from: "them", text: "Walk at Parco Sempione tonight? 🐩", time: "08:15" }, // 其信件( 尚未读取)
    ],
    3: [{ id: 41, from: "event", text: "🐾 Lucky met Coco", time: "2 Nov" }], // 与 Coco 的老板聊天: 只有会议
  },
  unread: { 4: 1 }, // 每个朋友 ID (信件标签标记) 的未读信件
  // 缩 Node-RED 服务器 (设置, 服务器) URL = 其地址, = 其地址, = 其地址, e.g. "http://192.168.1.20:1880".
  // 手机是谁(狗牌:1 = 幸运的主人) 状态:"关闭"(即聊天,没有人真实),
  // 连接,在线,离线,现在无法获取服务器。
  // = 应用程序现在打开的其他所有者的 ID。
  server: { url: DEFAULT_SERVER, me: DEFAULT_ME, status: "off", online: [] }, // 启动时关闭服务器: 演示聊天
  // The REAL tag (ESP32 board), as reported through the server (Dec 2026):
  // online = the board was heard in the last 6 s; mode = what its LED shows (the screen is on only in "lost").
  hardware: { online: false, mode: null, location: null, gpsLive: false },
  log: [{ id: 1, time: "09:00", text: "Tag connected (simulated)" }], // 事件日志以一行开始
};

// 当狗牌狗牌更改时( 回回, W3S2) 调用函数
// 每个订阅的屏幕都为此列表添加一个函数。
// Keep dog edits separate when people share the same phone.
const initialOwner = tag;
const ownerDogs = new Map();

function saveOwnerDogs() {
  if (!tag.chatProfile) return;
  const { dogs, activeDogId, profile, likes, lastMet, lostFriend, barks, nfcInteractions, contacts } = tag;
  ownerDogs.set(tag.chatProfile.id, {
    ...packDogState(tag), dogs, activeDogId, profile, likes, lastMet, lostFriend, barks, nfcInteractions, contacts
  });
}

function loadOwnerDogs(user) {
  selectOwnerFriends(user.id);
  const source = CHAT_PEOPLE.find(d => d.id === user.id);
  const dog = source ? {
    ...source, age: String(source.age), vaccine: source.vaccineValidUntil,
    photoRunning: source.photoRunning || source.photo, walkHistory: source.id === myDog.id
  } : {
    id: user.id, name: user.dog || "My dog", ownerName: user.name, breed: "Mixed", age: "1",
    tagId: "DEMO-" + user.id, status: "normal", vaccine: "Not set", gallery: [],
    photo: NEW_DOG_PHOTO, photoRunning: NEW_DOG_PHOTO
  };
  const profile = {
    ownerName: user.name, ownerPhone: dog.ownerPhone || "", ownerEmail: dog.ownerEmail || "", ownerPhoto: null
  };
  const start = user.id === myDog.id ? {
    ...packDogState(initialOwner), lastMet: initialOwner.lastMet
  } : freshDogState(dog);
  update({
    dogs: [dog], activeDogId: user.id, profile, lastMet: {}, likes: {}, barks: [], contacts: [],
    nfcInteractions: [], lostFriend: null, justMet: null, lastLostAt:0, lastStatusChange:0, hardware: initialOwner.hardware,
    chats: {}, recent: [], alerts: [], unread: {}, log: [], ...start, ...ownerDogs.get(user.id)
  });
}

const listeners = []; // 开始时为空; 屏幕添加回调

// 阅读标记, 以现在的状态读取它。 屏幕使用它来第一个 useState 值。
// 插入: 无。 输出: 当前狗牌对象。
export function getTag() { // 屏幕调用此屏幕读取狗牌
  return tag; // 当前状态对象
}

// 订阅 : “ 每当狗牌更改时请调用此函数。
// 在一个函数中:一个函数(通常是屏幕 setTag输出:无。
// 屏幕中的典型使用量 :  useEffect(() => { onTagChange(setTag); }, []);
// 注:这里没有“ 取消订阅”, 所以听众永远不被删除。 使用“ 取消订阅” 选项, 使用“ 取消订阅”
// 演示文稿,但这意味着关闭的屏幕留在列表中。
export function onTagChange(callback) { // 屏幕标记上显示更改
  listeners.push(callback);
  return () => {
    const i = listeners.indexOf(callback);
    if (i >= 0) listeners.splice(i, 1);
  }; // 记住屏幕的函数屏幕
}

// 将当前时间格式化为 "HH:MM"
// padStart(2, "0") 在一位数数字前面加上 0: 9 "09"
function now() { // 当前时间为文本
  const d = new Date(); // 日期和时间时间
  const h = String(d.getHours()).padStart(2, "0"); // 小时, 总是两个位数, 总是
  const m = String(d.getMinutes()).padStart(2, "0"); // 分钟, 总是两个位数, 时间,
  return h + ":" + m; // e.g. "09:05"
}

// 制作一个新狗牌对象( 不变状态, W5S1) 并告诉每个屏幕NameName
// 此文件的核心: 其它函数最后都会要求更新 ()。
// 修改中 - 对象, 仅包含变化字段, 修改中 - 对象, 修改中 - 修改中 - 修改 e.g{电池: 5} {电池: 5} {电池: 5} {电池: 5}
//      logText -事件日志的可选文字(在标记演示中显示)
// 外出:无,但事后 `tag` 是一个新对象,每个听众都被召去。
function update(changes, logText) { // 狗牌更改的位置
  // 无日志文字( 例如 a) GPS 点:在没有日志行的情况下更改标记
  // 否则:新的日志行先行( 展开后面的旧行), 切除( 0, 8)
  // 仅保留8条最新线条。 Date.now() + Math.random() 使一个独特的id。
  const log = logText ? [{ id: Date.now() + Math.random(), time: now(), text: logText }, ...tag.log].slice(0, 8) : tag.log;
  // 新对象:所有旧字段,然后在上面的已更改字段(后一字段获胜),然后是日志
  tag = { ...tag, ...changes, log: log };
  // 告诉每个订阅的屏幕:每个屏幕都得到新的标记(并重新调整)
  listeners.forEach((callback) => callback(tag));
}

// 狗牌狗牌发送新 GPS 后点点之后点点点点点之后点点点 `seconds` 地图移动了幸运标记。
// 幸运的走步 每次都转弯 转弯
// 有时停下来嗅, 回到中间 当他到达公园边缘。
// 输入: 最后一次呼叫( 网络地图称它为一秒) 几秒钟后。 出去: 什么都没有。
export function moveDog(seconds) { // 幸运的一步步
  // `||` 默认值: 如果未过秒, 使用 2
  const s = seconds || 2;
  // 还在嗅: 计时时间倒数, 不许移动
  if (sniffing > 0) { // 幸运还在闻着气还在闻
    sniffing = Math.max(0, sniffing - s); // 站立,低低
    return; // 这次没有运动
  }
  // Math.random() 是0:1的随机数字, 所以每秒大约为 $ $ $ $ $ $ $ $ $% $% $% $%
  if (Math.random() < 0.06 * s) { // 有时是幸运停停
    sniffing = 3 + Math.floor(Math.random() * 5); // 3-7秒停止嗅三七秒
    return; // 留在原地,这一步
  }
  heading += (Math.random() - 0.5) * 0.7; // 左右或左右小转
  const speed = 1.2 + Math.random() * 0.6; // 每秒每米每秒
  const metres = speed * s; // 此步骤所覆盖的距离
  const lat = tag.location.lat; // 当前环流纬度
  // 使米长成米, GPS 度:COs(头)是阶梯的北端, 罪(头)是
  // 东 - 西度从赤道缩小, 因而增加( 纬度)。 、
  let nextLat = lat + (metres * Math.cos(heading)) / METRES_PER_DEGREE; // 新的南北南北新阵地
  let nextLng = tag.location.lng + (metres * Math.sin(heading)) / (METRES_PER_DEGREE * Math.cos((lat * Math.PI) / 180)); // 新的东西方阵地
  // 在公园边缘:转向中心,我正想,我正想着
  if (nextLat < PARK.south || nextLat > PARK.north || nextLng < PARK.west || nextLng > PARK.east) { // 步骤会离开公园吗?????
    // Math.atan2 给您从 Lucky 到公园中心的方向( 矩形)
    heading = Math.atan2(PARK_CENTRE[1] - tag.location.lng, PARK_CENTRE[0] - lat);
    return; // 现在不步不步; 下次走新的路
  }
  const point = [nextLat, nextLng]; // 新建 GPS 点点点点
  // 没有日志文本: a GPS 每秒点点一秒就会填满日志
  update({ // 保存新位置新位置
    location: { lat: nextLat, lng: nextLng }, // 幸运的新位置
    trail: [...tag.trail, point].slice(-25), // 保留最后 25 点
    walkedMetres: tag.walkedMetres + metres, // 将此步骤添加到今天的距离
  });
}

// 发送模式到标记处: 其光( 和丢失的单词) 更改真实标记
// 模式代号( 朋友 身份 失踪 检查 )。 出去 : 什么都没有。
// 私人助手( 无导出): 它不检查丢失规则 ; setMode / setStatus 这样做。
let modeRevision = 0;
let pendingModes = 0;
function applyMode(modeId) { // 将狗牌的外观更改为模式
  // 查找模式的标签和单词 TAG_MODES (mock.js和它的光芒, MODE_LOOK
  const mode = TAG_MODES.find((m) => m.id === modeId); // 模式的狗牌和狗牌单词
  const look = MODE_LOOK[modeId]; // 模式的光和声音
  update( // 狗牌上保存新模式
    { mode: modeId, screen: mode.screen.replace(/^LUCKY/, () => activeDog().name.toUpperCase()), led: look.led, ledText: look.ledText, sound: look.sound }, // 新模式、 单词、 光和声音
    "Tag → " + mode.label + " mode" // 日志线, e.g“ 塔格 - > 丢失模式
  );
  // 服务器 : 也告诉服务器, 因此真实狗牌 (ESP32C3) 可以从服务器上读取它的新模式。
  // tag.tagId 狗的狗牌显示(每只狗都有自己的狗牌). 抓获 = 如果它失败了, 只需登录它。
  if (tag.server.status === "online") { // 仅在服务器连接时
    const tagId = tag.tagId; // 显示中的狗狗牌
    modeRevision++;
    pendingModes++;
    postTagMode(tag.server.url, tagId, modeId).finally(() => { pendingModes--; }).catch(() => update({}, "Server did not get the mode for " + tagId)); // 发送模式; 失败时写入日志行
  }
}

// 将标记置于四个模式中( 四个模式中) 的一个( )My Dog ),标记,标记演示,会议,报到),我问,我问,你问,你问,我问,你问,你问,我问,你问,
// 失物归狗(失物归原)setStatus) 丢失的狗的狗牌一直闪红 直到找到它 狗的狗牌 狗的狗牌一直闪红 直到找到它
// 输入: 模式代号 输出: 无。
export function setMode(modeId, quiet) { // 屏幕调用此屏幕以更改模式 (quiet = true: no vibration, e.g. a meeting buzzes its own)
  // 要求丢失 通过 setStatus也代表狗失落
  if (modeId === "lost") return setStatus("lost");
  // 丢失的狗狗牌必须保持红色: 忽略任何其他模式( ) (% 1)/ 包括/ 树叶、`return` 此处停止函数) 冰
  if (activeDog().status === "lost") return;
  if (!quiet && modeId !== tag.mode) buzz(modeId + "Light"); // VIBRATIONS: each tag colour has its own feel
  applyMode(modeId); // 允许: 更改狗牌
}

// 狗的状态,打开了狗的状态,打开了狗的状态,打开了,打开了 My Dog: 标记“丢失” 红色闪光, 上面写着“我失去”, 朋友们也收到警告; : : : “ 丢失” : “ 丢失 ” : “
// 正常"发现:回到日常的蓝色光线, 陌生人的水龙头被清除。
// 写在:"丢失"或"正常"。 出去:没什么。
export function setStatus(status) { // 标记丢失或找到的狗
  // 当启用真牌演示时, 发送丢失或找到到当前狗的狗牌。
  if (USE_REAL_TAG) { // 只有当真正的董事会成立
    const tagId = tag.tagId; // 和
    sendTagStatus(tagId, status).catch(() => { // 发送; 如果失败, 运行下面的代码
      update({}, "Could not reach tag " + tagId + " for " + status); // 仅将失败写入日志失败
    });
  }
  const dog = activeDog(); // 狗的叫声是:
  // VIBRATIONS: reporting lost = three heavy knocks + alarm; coming home = a happy success
  if (status === "lost" && dog.status !== "lost") buzz("lost");
  else if (status !== "lost" && dog.status === "lost") buzz("found");
  // 地图 * * 新的狗名单: 所选狗得到一份带有新状态的狗副本, 其他人则保持原样狗狗
  const dogs = tag.dogs.map((d) => (d.id === tag.activeDogId ? { ...d, status: status } : d));
  // 丢失: 救狗。找到: 救狗,清空陌生人的水龙头清单。
  // 日志的文字是"Lucky报告丢失"或"Lucky在家",
  update(status === "lost" ? { dogs: dogs, lastLostAt: Date.now(), lastStatusChange:Date.now() } : { dogs: dogs, lostTaps: [], lastStatusChange:Date.now() }, dog.name + (status === "lost" ? " reported lost" : " is home"));
  applyMode(status === "lost" ? "lost" : "identity"); // 红光如果丢失,则蓝色,如果发现红色,蓝色蓝色,如果
}

// 保存( S) 同步 : 应用程序发送配置文件, 狗牌显示正确的模式。
// 电池决定答案:在 下,狗牌不响应。
// 载于: 配置 - 经编辑的字段, 和 e.g{姓名、品种、年龄, tagId,状态},我,我...
// 输出: 文本“ 发音” 或“ 失败 ”, 这样屏幕就可以显示正确的消息。
export function syncProfile(profile) { // 保存- 同步按钮
  // 低电池组: 在日志中写入失败( 没有其它更改) 并停止
  if (tag.battery < 10) { // 电池电池太低, 狗牌无法回答
    update({}, "Sync failed: tag battery " + tag.battery + "%"); // 日志失败失败
    return "failed"; // 告诉屏幕它失败了
  }
  // 使用随配置文件发送的状态; 如果未发送, 请保留狗的当前状态
  const status = profile.status || activeDog().status;
  // 状态改变 ___________________________________________________________________________________________________________________________________________________________________________________________ setStatus 同样的状态 光线刚刚恢复 灯光
  if (status !== activeDog().status) setStatus(status); // 状态已更改:切换
  else applyMode(status === "lost" ? "lost" : "identity"); // 状态相同: 光光刚刚重置
  // 保存的字段进入所选狗(只有被派遣的)
  // 浏览四个允许的字段名称; 仅当配置文件已存在时复制每个字段名称
  const saved = {}; // 保存在狗上所需的字段
  ["name", "breed", "age", "tagId"].forEach((key) => { // 每个允许字段检查
    if (profile[key] !== undefined) saved[key] = profile[key]; // 仅复制发送时的
  });
  update( // 保存狗牌id和狗字段
    { tagId: profile.tagId, dogs: tag.dogs.map((d) => (d.id === tag.activeDogId ? { ...d, ...saved } : d)) }, // 新狗牌 id + 所选狗狗的最新版本
    "Profile of " + profile.name + " synced to tag " + profile.tagId // 日志行行
  );
  return "synced"; // 告诉屏幕它的工作效果
}

// 即刻在屏幕上打开聊天( 其新消息会同时读取), 或无效
// ("无"的意思是"什么都没有": 没有聊天是开放的)
let openChatId = null; // 开始时不打开任何聊天

// 朋友聊天中再多一条消息; 除非聊天打开, 否则未读( NEW 对象, W5S1)
// 包括:  friendId,来自("我","他们","活动"),文本,
// 输出: 对象 {聊天, 未读} 准备通过更新 () (它不自调更新), {{}} {} 正在准备通过更新 (它不自调更新 }}
//      以便其他函数能够使用 扩展 来混合它,同时使用 `...withMessage(...)`).
// (可选择的)=要添加或替换字段, e.g{id: "m123"} 用于发送同样发送到服务器的邮件。
function withMessage(friendId, from, text, extra) { // 为新消息创建聊天更改
  const message = { id: Date.now() + Math.random(), from: from, text: text, time: now(), ...extra }; // 信息, 带有独特的ID和时间
  // 我自己的留言, 或我所看到的聊天中留言, 已经读取(0)。
  // 否则:旧的未读数(或无读数为0)加1。
  const unreadNow = from === "me" || openChatId === friendId ? 0 : (tag.unread[friendId] || 0) + 1;
  // [friendId使用 价值 friendId 键( 以密钥( ) 表示)( 以密钥( 以密钥( ) 表示)e.g),而不是 "., friendId".
  // 朋友的邮件列表被复制, 并在结尾处添加新信件。
  return { // 更新修改 ()
    chats: { ...tag.chats, [friendId]: [...(tag.chats[friendId] || []), message] }, // 复制聊天, 将信件添加到此朋友的列表
    unread: { ...tag.unread, [friendId]: unreadNow }, // 此朋友的新未读数
    // Newest chat first (12 Dec 2026): any new message, mine too, moves this chat to the top of Messages.
    recent: [friendId, ...tag.recent.filter((id) => id !== friendId)],
  };
}

// 应用软件现在显示的狗(设置,我的狗会捡它),我用它来做,我用它做
// 输入:t - 狗牌对象(屏幕通过自己的副本);如果被忽略,则使用当前狗牌。
// 输出: 选中的狗对象。 `|| state.dogs[0]` 安全网:如果找不到,请使用第一只狗。
export function activeDog(t) { // 找到狗在现场
  const state = t || tag; // 给定的标记,或当前标记
  return state.dogs.find((d) => d.id === state.activeDogId) || state.dogs[0]; // 所选狗或首条作为备份
}
// 相同于于 activeDog总是用当前标记。 出去: 选中的狗。
export function getMyDog() { // 显示狗的快捷键
  return activeDog(tag); // 从当前狗牌读取
}

// 更改所选狗狗的字段( 映射 + 新建阵列, W5S2)
// 在:一个修改字段的对象, 花生酱, 花 e.g{ 名称: "Rex"}。没有写入日志行。
export function updateDog(changes) { // 选择的狗狗编辑字段
  update({ dogs: tag.dogs.map((d) => (d.id === tag.activeDogId ? { ...d, ...changes } : d)) }); // 只复制所选狗, 随修改
}

// 换成我的狗: My Dog标记和地图现在显示那狗
// 在我的狗的身份证里,没什么,我没事,我没事,
export function switchDog(dogId) { // 显示另一个我的狗狗
  const dog = tag.dogs.find((d) => d.id === dogId); // 找到狗的ID
  // 如果没有这种狗(! dog = "找不到狗") 或已经显示它, 则停止此狗(! dog = "找不到狗" )
  if (!dog || dogId === tag.activeDogId) return;
  // 给狗打包, 朋友... 自己去 `state` (地图新狗名单) 草 草 草 草
  const dogs = tag.dogs.map((d) => (d.id === tag.activeDogId ? { ...d, state: packDogState(tag) } : d));
  // 2. 卸下新狗:它保存的状态,或它从来没有的新鲜状态。,我明白,如果它没有,它就会被打开。 `...` 使这些字段宽开,
  //    标记的顶端, 所以每屏幕现在都显示这条狗( 狗牌光线、 电池、 报到、 地图、 朋友)。
  update({ dogs: dogs, activeDogId: dogId, ...(dog.state || freshDogState(dog)) }, "Now showing " + dog.name);
}

// 狗的朋友们在展会上:它所认识的每一个朋友至少见过一次(Meets>0)。
// 在一个狗牌对象( 屏幕副本) 中。 出去: FRIENDS 的友件列表。
export function myFriends(t) { // 这只狗碰到的狗
  return FRIENDS.filter((f) => (t.meets[f.id] || 0) > 0); // 保持朋友至少见面一次
}

// 所选狗的新配置文件照片( 带有组件/ 包含组件/ 包含的狗)pickPhoto); 也用于“丢失屏幕”
// 图片( 应用程序可以显示的照片)。 两种图片都得到了, 所以每个屏幕都显示新的。
export function setDogPhoto(photo) { // 所选狗的新照片
  updateDog({ photo: photo, photoRunning: photo }); // 设置两个相片字段
  // 空的更改 {} 仅用于在日志中写入行
  update({}, "New photo of " + activeDog().name);
}

// - - - - - - - 照片: 每只狗的画廊(矿:) tag.dogs[].gallery; friends': FRIENDS[].gallery) ----------
// 任何狗的画廊,其代号为:我的一个狗,或朋友的一个狗
// 插入:狗牌对象和狗id。 出去: 照片列表( 如果没有, 则列表为空 )。
export function dogGallery(t, dogId) { // 任何狗的照片
  // 我第一眼看狗狗............
  const mine = t.dogs.find((d) => d.id === dogId); // 是我的狗吗???
  if (mine) return mine.gallery || []; // 是:它的画廊(或空白列表)
  // 朋友之间也没有找到空名单,我找到了
  const friend = FRIENDS.find((f) => f.id === dogId); // 或看看朋友之间朋友
  return friend ? friend.gallery || [] : []; // 朋友的画廊,或空列表
}

// 在我的狗狗画廊之一上添加一张照片(最新一号,新阵列);在W7中,它上升至 Node-RED
// 照片中,还有哪条狗(默认:狗现在显示),我看
export function addGalleryPhoto(photo, dogId) { // 将照片添加到画廊
  const id = dogId || tag.activeDogId; // 哪个狗( 默认值: 显示的)
  // 新条目首先出现在那条狗的画廊上: [进,...旧照片], 开始吧,
  const entry = { id: Date.now(), photo: photo, date: "Today" }; // 新的画廊项目, 独一的时钟代号
  update({ dogs: tag.dogs.map((d) => (d.id === id ? { ...d, gallery: [entry, ...(d.gallery || [])] } : d)) }, "Photo added to the gallery"); // 将条目首选放入那狗的画廊
}

// 删除我的照片之一(过滤器 + 新建阵列)
// 照片的ID, 以及可选的狗。
export function removeGalleryPhoto(photoId, dogId) { // 删除一张相片一张
  const id = dogId || tag.activeDogId; // 哪个狗( 默认值: 显示的)
  update({ dogs: tag.dogs.map((d) => (d.id === id ? { ...d, gallery: (d.gallery || []).filter((p) => p.id !== photoId) } : d)) }, "Photo removed"); // 除了这只狗,所有狗的照片都留着
}

// 和照片不同(矿子或朋友的照片):, tag.likes = { photoId: 真实 : : 真理 : 真理 : : :
export function toggleLike(photoId) { // 照片上的心脏按钮
  // 类似对象的COPY工作, 所以旧对象从未改变
  const likes = { ...tag.likes };
  // 喜欢删除它( 不喜欢)。 不喜欢标记它为喜欢。
  if (likes[photoId]) delete likes[photoId]; // 已经已已已已已使用: 不同
  else likes[photoId] = true; // 尚未喜欢的状态: 喜欢
  update({ likes: likes }); // 保存新喜欢
}

// 添加狗( 名称+ 种; 爪子图片, 直到所有者添加照片) 并显示
// 需要(...) 装入与应用程序捆绑的图片文件
const NEW_DOG_PHOTO = require("../assets/dogs/new-dog.png"); // 新狗的爪子图画
// 加入:狗的名字和品种( 狗的血统可能是空的
export function addDog(name, breed) { // 添加新狗
  // 随机狗牌id:随机数字转换为 4 个十六进制字符, Name, Name, yet, e.g. "3F9C"
  const hex = Math.floor(Math.random() * 0xffff).toString(16).toUpperCase().padStart(4, "0");
  // Date.now(1970年以来的几秒钟)是获得一个新的独特身份证明的简单方法
  const dog = { // 新狗对象
    id: Date.now(), // 从时钟中独有的id
    name: name, // 输入的名称
    breed: breed || "Mixed", // 如果没有种类打字,“混合”
    age: "1", // 默认默认年龄
    tagId: "GFD-" + hex, // 例如 "GFD-3F9C"
    status: "normal", // 未损失
    vaccine: "Not set", // 尚未填写疫苗日期
    lastSeen: "—", // 从未见过
    photo: NEW_DOG_PHOTO, // 掌掌图片, 直到添加真照片
    photoRunning: NEW_DOG_PHOTO, // 第二张照片的相同相片
  };
  // 添加到列表末尾, 然后显示( )switchDog 给新狗一个新狗牌)
  update({ dogs: [...tag.dogs, dog] }, "Added " + name + " (tag " + dog.tagId + ")"); // 列表末尾添加狗
  switchDog(dog.id); // 立即显示新狗
}

// 加上手动接触(信件,“+”):您想与另一个狗主人聊天,甚至在狗碰面之前。
// 输入: 所有人的姓名、 狗的名字和( 备选) 电话。 出去: 新联系人的身份( 打开聊天)。
// 联系人在信件顶端会空闲聊天。 服务器关闭后, 挂掉花, 挂掉, 挂掉 smartReply 答案对他们。
export function addContact(ownerName, dogName, phone) { // 消息“ +” : 一个新的聊天伙伴
  const person = { // 新联系人
    id: Date.now(), // 一个新的、独特的ID(1970年以来的毫秒) 沃
    name: dogName || "Their dog", // 狗的名字或占位符
    breed: "", // 未知品种
    ownerName: ownerName, // 我们聊天的人
    ownerPhone: phone || "", // 或空的手机,或空的手机
    photo: NEW_DOG_PHOTO, // 直到我们认识那只狗为止
    added: true, // “手加”标记(未与狗牌相匹配) 灰 灰 黄 黄
  };
  addChatPerson(person); // 尚 等 chatPerson(d) 找到(d) 找到(d)mock.js)
  // 联系人 = 添加的人列表(日志/未来服务器的列表);最近 = 联系人转到信件的顶端
  update( // 保存联系人和他们的空聊天
    { contacts: [...(tag.contacts || []), person], recent: [person.id, ...tag.recent], chats: { ...tag.chats, [person.id]: [] } }, // 添加到联系人、信件顶部、空聊天
    "Added contact " + ownerName + " (" + person.name + ")" // 日志行行
  );
  return person.id; // 屏幕打开此聊天
}

// 删除狗(过滤器 +++新数组)。 最后一个狗无法被删除; 如果显示的狗离开, 请显示第一个。
// 狗的模具要移走 出去:什么都没有,我...,我...
export function removeDog(dogId) { // 删除我的狗之一我的狗我的狗
  if (tag.dogs.length === 1) return; // 永远不移去最后一只狗
  // 留下的狗(除这只狗外,每只狗), 狗
  const dogs = tag.dogs.filter((d) => d.id !== dogId);
  // 狗去(仅需在日志中注明它的名字)
  const gone = tag.dogs.find((d) => d.id === dogId);
  // 如果我们把狗带走, 将第一只剩下的狗保存状态(狗牌、登记、朋友)拆开
  if (dogId === tag.activeDogId) {
    update({ dogs: dogs, activeDogId: dogs[0].id, ...(dogs[0].state || freshDogState(dogs[0])) }, "Removed " + gone.name); // 显示左侧的第一个狗
  } else { // 被移除的狗没有在显示
    update({ dogs: dogs }, "Removed " + gone.name); // 仅保存短列表
  }
}

// My Dog: 保存编辑的事实(NEW 物体,W5S1); 在 W7 中,他们去 Node-RED 与剖析档。
// "真空"属于被选中的狗 主人名和电话 给主人 给 给子
// 在:修改的对象, e.g{疫苗:2027年5月}或{ { { ownerPhone: "+39 ..." }.
export function setProfile(changes) { // 保存编辑 My Dog
  // 结构结构变结构:采取 `vaccine` 变化引起的变化;;;; 变化引起的变化; 变化引起的变化; 变化引起的变化; 变化引起的变化; `...owner` 收集所有其他字段
  const { vaccine, ...owner } = changes;
  // 没有任何疫苗发送到 狗名单保持原样 否则就把选中的狗复制到新日期 来 来
  const dogs = vaccine === undefined ? tag.dogs : tag.dogs.map((d) => (d.id === tag.activeDogId ? { ...d, vaccine: vaccine } : d));
  update({ dogs: dogs, profile: { ...tag.profile, ...owner } }, "Profile updated"); // 保存狗 + 合并所有人事实
}

// 刚刚碰头 记得时间,把这个朋友放在信息第一位, 来
// 并将会议写进他们的聊天(以便两位业主能够相互发文)
// 插入: 朋友的 id 和 聊天的文本。 出去: 更改对象以更新 ()。
function metNow(friendId, eventText) { // 遇到朋友后的变化
  return { // 更新修改 ()
    lastMet: { ...tag.lastMet, [friendId]: "today " + now() }, // 记得我们相遇时
    // 将此朋友移动到前面 : friendId 首先是其他的(过滤器去除旧地方),我先把旧地方移走,我先把旧地方
    recent: [friendId, ...tag.recent.filter((id) => id !== friendId)],
    justMet: friendId, // 列表中标记为“NEW”的
    // 展开 { 聊天, 未读} 对象来自 withMessage 与此一
    ...withMessage(friendId, "event", eventText),
  };
}

// 警示名单还有一个横幅:先是新警报,然后是旧警报(新阵列,展开)。
// (可以关闭警报的设置开关应2026年12月小组的要求被删除
// 中:警告对象(其类型是“meet”或“looset”)。 退出:新警告列表。
function withAlert(alert) { // 向警示列表添加横幅
  return [alert, ...tag.alerts]; // 先更新提醒新警告
}

// 电话读到附近一条狗的狗牌:挑一个朋友(朋友)Math.random),记录交互, 记录交互
// 里面:什么都没有。, 豆腐, 玉米 interactionId 塔普斯克里恩会通过狗狗检查屏幕,我...,我...,我...,我...,我...,我...,我...,我...,我
export function scanNearbyTag() { // 塔普选项卡:扫描朋友狗牌
  // FRIENDS 列表中的随机位置 : :! : : Math.random(*) 3 0至2.99, Math.floor + 0. 0, 1 或 2 Name, Name, Name, Name, Name, Name,
  const friend = FRIENDS[Math.floor(Math.random() * FRIENDS.length)];
  return recordScan(friend); // same meeting steps as a real NFC tap (below)
}

// A phone touched the real NFC sticker on another dog's tag (Dec 2026).
// The sticker holds a web link like  .../good-friend-dog/?tag=GFD-7A21 ; App.js reads the tag ID from it.
// In: the tag ID written on the sticker. Out: { id, interactionId } for DogResult, or null if no dog has that tag.
export function scanNfcTag(tagId) {
  // .find = the first friend whose tagId matches; toUpperCase so "gfd-7a21" also works
  const friend = FRIENDS.find((f) => f.tagId === String(tagId || "").toUpperCase());
  if (!friend) return null; // unknown sticker: App.js just opens the app normally
  return recordScan(friend);
}

// Everything that happens when the phone reads a friend's tag (demo scan or real NFC sticker):
// green Friend light, +1 friendship puzzle piece, a notification for both owners, and a line in their chat.
// In: the friend object from FRIENDS. Out: { id, interactionId } (the params DogResult needs).
function recordScan(friend) {
  // 创纪录的号码 是从时间的最后四位数 e.g"INT-0418" 翻译:花 翻译:花花 翻译:花花
  const interactionId = "INT-" + String(Date.now()).slice(-4);
  setMode("friend", true); // 狗牌显示绿友光绿 (quiet: the meeting banner plays the "meet" vibration)
  // 一次以上的会议 = 另一拼图(新对象, 分散)
  const meets = { ...tag.meets, [friend.id]: (tag.meets[friend.id] || 0) + 1 };
  // 双所有者都收到通知: 手机显示, 服务器发送到
  // 其它狗的主人(W7) Node-RED 将它推到他们的手机上)
  const alert = { // 通知横幅
    id: Date.now(), // 独独id id id
    kind: "meet", // 会议通知 提醒
    friendId: friend.id, // 谁是朋友(窃听打开他们的谈话) 冰淇
    title: getMyDog().name + " met " + friend.name + " 🐾", // e.g幸运遇见了莫其
    text: friend.ownerName + " got it too · puzzle " + Math.min(meets[friend.id], 4) + "/4", // 具有超超超拼图进度
    time: now(), // 发生时
  };
  // 与所有内容一起更新: 拼图计数、 列表中的新提醒、 列表中的
  // 更改 metNow. Math.min(..., 4) 4 时停止计数( 谜题有 4 块)。
  update( // 一次保存全部更改
    { meets: meets, alerts: withAlert(alert), ...metNow(friend.id, "🐾 " + getMyDog().name + " met " + friend.name + " · puzzle " + Math.min(meets[friend.id], 4) + "/4") }, // 拼图计数、新提醒、会议更改
    "Met " + friend.name + " (tag " + friend.tagId + ") · " + interactionId + " · both owners notified" // 记录编号的日志行
  );
  return { id: friend.id, interactionId: interactionId }; // 塔普史克里恩把这个传给了道格
}

// 另一面是另一条狗的主人扫描了幸运牌,Lucky的主人(这部电话)是接收器。。。,这个电话是接收器
// 设置中演示按钮使用的演示按钮。 工作方式像 scanNearbyTag,但字是相反的 圆。
export function friendMeetsLucky() { // 演示文: 朋友扫描 Luck Lucky 的标记
  const friend = FRIENDS[Math.floor(Math.random() * FRIENDS.length)]; // 随机选择朋友
  const meets = { ...tag.meets, [friend.id]: (tag.meets[friend.id] || 0) + 1 }; // 给这位朋友再一张拼图
  const alert = { // 幸运的主人看到
    id: Date.now(), // 独独id id id
    kind: "meet", // 会议通知 提醒
    friendId: friend.id, // 哪个朋友
    title: friend.name + " met " + getMyDog().name + " 🐾", // e.g满喜遇见幸运
    text: friend.ownerName + " tapped " + getMyDog().name + "'s tag · puzzle " + Math.min(meets[friend.id], 4) + "/4", // 使用 + 拼图进度
    time: now(), // 发生时
  };
  setMode("friend", true); // 狗牌显示 Friend 灯光 (quiet: the banner vibrates)
  update( // 一次保存全部更改
    { meets: meets, alerts: withAlert(alert), ...metNow(friend.id, "🐾 " + friend.name + " met " + getMyDog().name + " · puzzle " + Math.min(meets[friend.id], 4) + "/4") }, // 拼图计数、新提醒、会议更改
    friend.name + " met " + getMyDog().name + " (notification received)" // 日志行行
  );
}

// 消息: 与此朋友的聊天在屏幕上( null = 不打开聊天) ; 其未读数为 0
// 查特斯克里恩打电话来 朋友的代号当它打开时, 和无 当它关闭时。
export function openChat(friendId) { // 开放或关闭的聊天
  openChatId = friendId; // 记得在屏幕上哪个聊天
  // 只有在聊天打开且有未读信件( 避免无用的重写) 时才更新
  if (friendId !== null && tag.unread[friendId]) update({ unread: { ...tag.unread, [friendId]: 0 } });
}

// 给另一只狗的主人发一个信息。 稍后他们回答( 演示; W7 中通过) Node-RED).
// 如果他们的聊天不打开, 答案也会作为通知向下滑动。
// 在: 朋友的 ID 中, 文本 I 键入, 文本( 可选) 演示回答; 没有它 smartReply
// (data/smartReply.js写一个符合我信息的答复 出去:没什么。
export function sendMessage(friendId, text, demoAnswer) { // 聊天屏幕发送按钮
  // chatPerson 找到所有者,着所有者,着他们,他们都是的
  const friend = chatPerson(friendId);
  buzz("send"); // VIBRATIONS: one sharp tick when a message goes out
  const session = { ...tag.server };
  if (session.status !== "off") {
    const id = "m" + Date.now() + "-" + Math.floor(Math.random() * 10000); // 由此电话所发的独特消息 ID
    update(withMessage(friendId, "me", text, { id: id }), "You → " + friend.ownerName + " (server): " + text); // 立即在聊天中显示我的信息
    const canSimulate = session.status === "online" && !session.online.includes(friendId);
    postMessage(session.url, { id, from: session.me, to: friendId, text }).then(saved => {
      if (!canSimulate || saved?.id !== id || !Number.isFinite(saved.ts)) return;
      // Verify presence again after the delay. Never send simulated text to Node-RED.
      const eligible = () => {
        const live = tag.server;
        const list = tag.chats[friendId] || [];
        return live.session === session.session && live.url === session.url && live.me === session.me && live.status === "online" &&
          !live.online.includes(friendId) && list[list.length - 1]?.id === id;
      };
      setTimeout(async () => {
        if (!eligible()) return;
        try {
          const inbox = await fetchInbox(session.url, session.me, saved.ts - 1);
          if (!eligible() || !Array.isArray(inbox.online) || inbox.online.includes(friendId) ||
              !Array.isArray(inbox.messages) || inbox.messages.some(m => m.from === friendId)) return;
          addSimulatedReply(friendId, friend, text, demoAnswer);
        } catch {
          // A failed presence check cannot establish that the recipient is offline.
        }
      }, 1500);
    }, () => {
      if (session.session !== tag.server.session) return;
      buzz("failed"); // VIBRATIONS: error buzz, the message did not get through
      const list = (tag.chats[friendId] || []).map((m) => (m.id === id ? { ...m, failed: true } : m));
      update({ chats: { ...tag.chats, [friendId]: list } }, "Not delivered to " + friend.ownerName + ": server not reachable"); // 保存标记列表+日志行
    });
    return;
  }
  update(withMessage(friendId, "me", text), "You → " + friend.ownerName + ": " + text);
  setTimeout(() => {
    if (tag.server.status === "off" && tag.server.me === session.me)
      addSimulatedReply(friendId, friend, text, demoAnswer);
  }, 1500);
}

function addSimulatedReply(friendId, friend, text, demoAnswer) {
  const theirs = (tag.chats[friendId] || []).filter((m) => m.from === "them");
  const last = theirs.length > 0 ? theirs[theirs.length - 1].text.replace(/^Simulated reply · /, "") : ""; // 或"",如果不是",
  const answer = "Simulated reply · " + (demoAnswer || smartReply(text, friend, activeDog(tag).name, last)); // 或回答,或聪明的,
  const alert = { id: Date.now(), kind: "chat", friendId: friendId, title: friend.ownerName, text: answer, time: now() }; // 有一面横幅,上面有他们的答覆,
  // 聊天已经打开 不需要横幅( 保持警示不变); 否则添加横幅
  const alerts = openChatId === friendId ? tag.alerts : [alert, ...tag.alerts];
  if (openChatId === friendId) buzz("message"); // VIBRATIONS: chat is open (no banner), so vibrate here
  update({ ...withMessage(friendId, "them", answer), alerts: alerts }, friend.ownerName + " → you: " + answer); // 添加回答(+横幅)
}

// ----- 服务器 (%s) (%s)Node-RED电话之间的真正聊天 - - - - - - : 电话之间的真正聊天 - - - - - -
// 如何运作:每两秒钟, 手机就问服务器“给我任何新消息?” (poling)。
// 新的进 tag.chats 类似任何其他消息, 所以消息和聊天不需要更改。
let pollTimer = null; // 重复计时器( 重复计时器) (C), 和setInterval关闭服务器时无效
let chatSession = 0;
let serverSince = 0; // 最新服务器消息的时间( ms) 时间; 0 = 尚未
let demoChats = null; // 服务器在运行时放放

// ----- REAL USERS (Dec 2026): everyone who joined on Node-RED shows up in Messages -----
// A person from the server's user list, in the same shape as the built-in chat people.
function serverPerson(user) {
  return { id: user.id, name: user.dog || "Their dog", breed: "", ownerName: user.name, photo: NEW_DOG_PHOTO, joined: true };
}

// Ask Node-RED who has joined, and add anyone new to Messages (so their messages are never skipped).
async function syncUsers() {
  const s = tag.server;
  const answer = await fetchUsers(s.url);
  if (s.session !== tag.server.session) return true; // { users: [{ id, name, dog, online }] }
  // The server was reset (DELETE /gfd/users) and my joined user is gone: forget it, so my old number
  // can't clash with someone new. The phone goes back to Lucky's owner until I tap Join again.
  if (s.me > 100 && !answer.users.some((u) => u.id === s.me)) {
    try { globalThis.localStorage?.removeItem(SAVED_USER_KEY); } catch {}
    update({}, "Your chat user was removed on the server: join again in Settings");
    disconnectServer();
    return true; // tells pollServer to stop this round (connectServer starts a fresh one)
  }
  let recent = tag.recent; // the chat order in Messages
  let added = false; // did someone new appear?
  answer.users.forEach((user) => {
    if (user.id === s.me) return; // that's me: no chat with myself
    if (!chatPerson(user.id)) addChatPerson(serverPerson(user)); // new person: remember their name and dog
    if (!recent.includes(user.id)) { recent = [...recent, user.id]; added = true; } // put them in the Messages list
  });
  if (added) update({ recent: recent });
}

// The identity this browser joined with, kept after a page reload (web only; the phone app uses Settings).
const SAVED_USER_KEY = "gfd-user"; // the name of the saved entry in the browser
function savedUser() {
  try { return JSON.parse(globalThis.localStorage?.getItem(SAVED_USER_KEY) || "null"); } catch { return null; }
}

// Join the chat as a NEW person (Settings › Server › Join). Node-RED gives me a new id; then I connect as that person.
// In: server address, my name, my dog's name. Out: true if it worked.
export async function joinAsNewUser(url, name, dog) {
  const base = cleanUrl(url);
  if (base === "" || name.trim() === "") return false; // need an address and a name
  try {
    const user = await joinServer(base, name.trim(), dog.trim()); // { id, name, dog }
    addChatPerson(serverPerson(user)); // so the app knows my own name
    try { globalThis.localStorage?.setItem(SAVED_USER_KEY, JSON.stringify(user)); } catch {} // remember me after a reload
    update({}, "Joined as " + user.name + " (id " + user.id + ")");
    buzz("connected"); // VIBRATIONS: success, I'm in the chat
    return connectServer(base, user.id); // now chat as this person
  } catch (e) {
    buzz("failed"); // VIBRATIONS: error, could not join
    update({}, "Could not join: " + e.message);
    return false;
  }
}

// 询问服务器一次新消息( 以及谁在网上), 然后将其放入狗牌。
async function pollServer() { // 任何消息吗? 请求服务器
  const s = tag.server; // 服务器设置的短名称NameName
  if (s.status === "off") return; // 服务器关闭已关闭: 不做任何操作
  const firstLoad = !s.inboxReady; // = 古老历史:没有旗帜
  try { if (await syncUsers()) return; } catch (e) {} // REAL USERS: learn new people first (an old server without /gfd/users is fine)
  try { // 请求可能失败(无网络)
    if (s.status === "offline" && s.url === DEFAULT_SERVER) await ping(s.url);
    if (s.session !== tag.server.session) return;
    const answer = await fetchInbox(s.url, s.me, serverSince);
    if (s.session !== tag.server.session) return; // 等待服务器的回复服务器的答案
    // 从当前值开始, 并为每次变化( 位置上不改变) 创建新对象( 从未改变) Name Name
    let chats = tag.chats; // 当前聊天
    let unread = tag.unread; // 当前未读计数
    let alerts = tag.alerts; // 当前横幅
    let recent = tag.recent; // 当前聊天顺序
    let changed = false; // 有新消息吗?????
    answer.messages.forEach((m) => { // 检查服务器上的每一信件
      serverSince = Math.max(serverSince, m.ts); // 下次,只要求更新的,下次,再换新
      const mine = m.from === s.me; // 我发了吗? (可能从这手机上)??????
      const other = mine ? m.to : m.from; // 聊天的另一方的人
      const person = chatPerson(other); // 发现谁,物,
      if (!person) return; // 此应用程序不知道的人: 跳过
      const list = chats[other] || []; // 聊天的留言到现在为止
      if (list.some((x) => x.id === m.id)) return; // 已在聊天中( 我自己的留言会回) 汤 汤 汤 汤 汤
      // REAL NFC: a "meet" message = the server saved a tag scan. Both phones take the puzzle count from it.
      const meet = m.kind === "meet";
      if (meet && Array.isArray(m.dogIds) && m.dogIds.includes(tag.activeDogId)) {
        const friendDogId = m.dogIds.find((id) => id !== tag.activeDogId);
        if (friendDogId != null) tag = { ...tag, meets: { ...tag.meets, [friendDogId]: m.meetCount } };
      }
      chats = { ...chats, [other]: [...list, { id: m.id, from: meet ? "event" : mine ? "me" : "them", text: m.text, time: m.time }] }; // 添加信件到该聊天点(新对象)
      // 他们的讯息和聊天内容不在屏幕上:未读+1, 以及标语(并非为旧历史)
      if (!mine && openChatId !== other) {
        unread = { ...unread, [other]: (unread[other] || 0) + 1 }; // 聊天中未读的一则
        if (!firstLoad) alerts = [meet // REAL NFC: the other owner gets a meeting banner, not a chat banner
          ? { id: m.id, kind: "meet", friendId: other, title: m.text.split(" · puzzle ")[0] + " 🐾", text: "Meeting saved · puzzle " + Math.min(m.meetCount, 4) + "/4", time: m.time }
          : { id: Date.now() + Math.random(), kind: "chat", friendId: other, title: person.ownerName, text: m.text, time: m.time }, ...alerts]; // 横幅, 仅用于真正新消息
      } else if (!mine && !firstLoad) buzz("message"); // VIBRATIONS: their message in the chat I have open (no banner there)
      recent = [other, ...recent.filter((id) => id !== other)]; // 此聊天会向上移动
      changed = true; // 记得重拖
    });
    // 网络上:: 和 JSON.stringify 将列表转换成文本, 比较它们比较的简单方式
    const onlineChanged = JSON.stringify(answer.online) !== JSON.stringify(s.online);
    // 只有在有东西真的改变时才重新绘制屏幕( 不是每两秒一次)Name
    if (s.status === "offline") buzz("connected"); // VIBRATIONS: the server is back
    if (firstLoad || changed || onlineChanged || s.status !== "online") {
      update({ chats, unread, alerts, recent, server: { ...tag.server, status: "online", inboxReady: true, online: answer.online } }, s.status !== "online" ? "Server back online" : undefined); // 全部保存; 只在重新上网时才登录
    }
  } catch (e) { // 请求失败请求请求失败
    // 无答复()Wi-Fi 下楼,笔记本电脑睡觉... : 显示“ 离线” 一次; 计时器一直在尝试
    if (s.session !== tag.server.session) return;
    if (tag.server.status === "online") { buzz("disconnected"); update({ server: { ...tag.server, status: "offline", online: [] } }, "Server not reachable"); } // VIBRATIONS: warning when the server drops
  }
  pollHardware(); // also ask what the real tag shows (below)
}

// Ask the server what the REAL tag of the dog on show (tag.tagId) shows right now.
// Its own try/catch: a missing board must not mark the whole server "offline".
async function pollHardware() {
  const { url, status } = tag.server;
  const tagId = tag.tagId;
  if (status !== "online") {
    if (tag.hardware.online) {
      update({ hardware: { ...tag.hardware, online: false, mode: null, gpsLive: false } });
    }
    return;
  }
  try {
    const revision = modeRevision;
    const answer = await fetchTag(url, tagId);
    if (tag.tagId !== tagId || tag.server.url !== url || tag.server.status !== "online") return;
    if (answer.mode === "lost" && answer.updated && activeDog().status !== "lost" &&
        answer.updated > (tag.lastStatusChange || 0)) {
      const dogs = tag.dogs.map(d => d.id === tag.activeDogId ? {...d,status:"lost"} : d);
      update({dogs,mode:"lost",screen:TAG_MODES.find(m=>m.id==="lost").screen,...MODE_LOOK.lost});
    }
    // Match the owner's Lost switch to the latest confirmed report.
    if (answer.foundAt && answer.updated === answer.foundAt && answer.mode === "identity" &&
        activeDog().status === "lost" && answer.foundAt > (tag.lastLostAt || 0)) {
      const dogs = tag.dogs.map(d => d.id === tag.activeDogId ? {...d,status:"normal"} : d);
      update({dogs,mode:"identity",lostTaps:[],screen:activeDog().name.toUpperCase()+" · TAP PHONE HERE",...MODE_LOOK.identity});
    }
    const online = Boolean(answer.boardSeen) && answer.now - answer.boardSeen < 6000;
    const mode = online ? answer.boardMode : null;
    // Mirror confirmed hardware without sending another command to Node-RED.
    if (tagId === "GFD-3F9C" && online && revision === modeRevision && !pendingModes &&
        (answer.mode === "lost") === (mode === "lost")) {
      const selected = TAG_MODES.find(item => item.id === mode);
      const status = mode === "lost" ? "lost" : "normal";
      if (selected && (tag.mode !== mode || activeDog().status !== status)) {
        const dogs = tag.dogs.map(d => d.id === tag.activeDogId ? { ...d, status } : d);
        update({ dogs, mode, screen: selected.screen, ...MODE_LOOK[mode] });
      }
    }
    const point = answer.location?.source === "LBS" ? answer.location : null;
    const location = point && Number.isFinite(point.lat) && Number.isFinite(point.lng) &&
      Math.abs(point.lat) <= 90 && Math.abs(point.lng) <= 180 && Number.isFinite(point.seenAt)
      ? { ...point, tagId, url } : null;
    // Keep the last point visible after a signal loss, with a separate freshness label.
    const gpsLive = false;
    const previous = tag.hardware;
    const samePoint = location?.seenAt === previous.location?.seenAt && location?.lat === previous.location?.lat &&
      location?.lng === previous.location?.lng && location?.tagId === previous.location?.tagId &&
      location?.url === previous.location?.url;
    if (online !== previous.online || mode !== previous.mode || gpsLive !== previous.gpsLive || !samePoint) {
      if (online !== previous.online) buzz(online ? "connected" : "disconnected"); // VIBRATIONS: the real tag connected / dropped
      const log = online !== previous.online || mode !== previous.mode
        ? (online ? "Real tag shows " + mode : "Real tag not connected") : undefined;
      update({ hardware: { online, mode, location, gpsLive } }, log);
    }
  } catch {
    if (tag.tagId === tagId && tag.server.url === url && tag.hardware.online) {
      update({ hardware: { ...tag.hardware, online: false, mode: null, gpsLive: false } });
    }
  }
}

// Both maps use the same tracking source and status labels.
export function getMapTracking(snapshot) {
  const { location, gpsLive, online } = snapshot.hardware;
  const point = location?.source === "LBS" && location.tagId === snapshot.tagId &&
    location.url === snapshot.server.url ? location : null;
  const connected = snapshot.server.status === "online";
  const label = point ? "LAST LOCATION" : !connected ? "SERVER OFFLINE" : !online ? "TAG OFFLINE" : "TAG LOCATION";
  return { real: true, point, label };

}

// 打开服务器: 检查它是否答题, 然后每两秒开始获取消息。
// 输入: 设置中输入的地址和这支电话的代号( 狗代号)。 出去: 如果连接到, 则为真。
export async function connectServer(url, me) { // 设置: 连接按钮
  const base = cleanUrl(url); // 正在对已打的地址进行重新排序
  if (pollTimer) clearInterval(pollTimer); // 先停止一个老的计时器
  pollTimer = null; // 没有计时器运行中
  if (base === "") return false; // 无地址:无法连接
  const session = ++chatSession;
  update({ server: { session, url: base, me: me, status: "connecting", online: [] } }, "Connecting to " + base); // 设置显示“ 连接 ”
  try { // 平方可能会失败
    await ping(base); // 服务器在吗?
  } catch (e) { // 无答复无答复
    update({ server: { ...tag.server, status: "offline" } }, "Server not reachable: " + base);
    if (base === DEFAULT_SERVER) pollTimer = setTimeout(() => {
      if (tag.server.status === "offline" && tag.server.url === base) connectServer(base, me);
    }, 5000); // 返回后后, 记录问题
    return false; // 告诉设置失败
  }
  // 将演示聊天( 仅第一次) 放在一边, 并开始从服务器上真正的聊天开始
  if (demoChats === null) demoChats = { chats: tag.chats, unread: tag.unread, recent: tag.recent };
  serverSince = 0; // 先先获取整个历史
  // 包括我(过滤者), 列出身份(地图)(地图)(图)(图)
  const others = CHAT_PEOPLE.filter((p) => p.id !== me).map((p) => p.id);
  update({ chats: {}, unread: {}, alerts: [], recent: others, server: { ...tag.server, status: "online" } }, "Connected as " + (chatPerson(me) ? chatPerson(me).ownerName : "user " + me)); // 空聊天, 在线状态
  await pollServer(); // 立即马上接取留言
  if (tag.server.session !== session) return false;
  pollTimer = setInterval(pollServer, 2000); // 每隔2秒一次
  return true; // 连接连接
}

// 关闭服务器: 停止获取并恢复演示聊天( 加上他们的假名回答)。
export function disconnectServer() { // 设置: 断开按钮
  saveOwnerDogs();
  if (pollTimer) clearInterval(pollTimer); // 停止询问服务器
  pollTimer = null; // 现在没有计时器
  const restore = demoChats || {}; // 保存的演示聊天( 或无)
  demoChats = null; // 不再有任何保留,
  openChatId = null;
  serverSince = 0;
  update({ ...restore, chatProfile: null, unread: {}, alerts: [], chats: {}, recent: [], server: { ...tag.server, session: ++chatSession, status: "off", online: [] } }, "Server off: demo chats"); // 将演示聊天带回,服务器关闭
}


// 与所选朋友( 用于演示按钮) 会面
// 朋友的身份证 scanNearbyTag,但没有随机选择,没有通知横幅。
export function meetFriend(friendId) { // 演示按钮: 满足此朋友
  const friend = FRIENDS.find((f) => f.id === friendId); // 找到朋友 ID
  setMode("friend"); // 狗牌上的朋友灯光
  const meets = { ...tag.meets, [friendId]: (tag.meets[friendId] || 0) + 1 }; // 另外一个谜题一个一个
  update({ meets: meets, ...metNow(friendId, "🐾 " + getMyDog().name + " met " + friend.name + " · puzzle " + Math.min(meets[friendId], 4) + "/4") }, "Met " + friend.name + " again · puzzle " + meets[friendId] + "/4"); // 保存计数+会议修改、日志行
}

// 幸运牌牌让朋友牌上 树皮被打
// 朋友的身分和BARKS的一声()data/fun.js) 树皮首先添加在 tag.barks.
export function sendBark(friendId, bark) { // 给朋友的狗牌上叫叫
  const friend = FRIENDS.find((f) => f.id === friendId); // 查找朋友( 用于名称)
  const entry = { id: Date.now(), friendId: friendId, screen: bark.screen, time: now() }; // 树皮记录
  update({ barks: [entry, ...tag.barks] }, "Bark to " + friend.name + ": " + bark.screen); // 最新树皮先树皮,日志行
}

// 在一个地方上挂贴狗牌:在列表顶部( 分散, W5S1) 进行新的登入
// 输入: 地方名称和类型 (“行走 ”, “ vet ” )。 输出: 无。
export function checkIn(place, type) { // 在一个地方点击狗牌
  const newCheckIn = { // 新的报到记录
    id: Date.now(), // 独独id id id
    type: type, // "行走"或"看"
    place: place, // 发生地点发生地点
    sub: (type === "walk" ? "Walk" : "Vet check-up") + " · today, " + now(), // 灰线, 灰线, e.g"今天,9点41分",我说:"今天,9点41分"
    photos: [], // 散步:在散步过程中拍摄的照片
    url: type === "vet" ? VET_URL : undefined, // 诊所的网页,预约预约
  };
  setMode("checkin"); // 狗牌闪闪报入帐光
  update({ checkins: [newCheckIn, ...tag.checkins] }, "Check-in at " + place); // 最新先入帐
}

// 将照片添加到步行(演示: 静坐照片; 电话上是相机卷)
// 入住登记表的编号。
export function addWalkPhoto(checkinId) { // 摄影机在散步时的瓷砖
  const target = tag.checkins.find((c) => c.id === checkinId); // 寻找行走
  // ” 是指“ 分裂后再反射” : 它通过静坐照片循环 0. 1, 0, 1......,
  const photo = STAND_IN_PHOTOS[(target.photos || []).length % STAND_IN_PHOTOS.length];
  update( // 将照片保存在行走中
    { checkins: tag.checkins.map((c) => (c.id === checkinId ? { ...c, photos: [...(c.photos || []), photo] } : c)) }, // 只复制行走, 加上照片
    "Photo added to the walk at " + target.place // 日志行行
  );
}

// 趁幸运迷路,有人用手机窃听他的狗牌,我,我,我,我,
// 演示函数: 随机选择街道名称; 丢失屏幕和地图显示自带。
export function someoneTapsLostTag() { // 样表:陌生人发现,幸运
  const places = ["Corso Sempione", "Via Paolo Sarpi", "Piazza Gae Aulenti", "Parco Sempione"]; // 可能使用的街道名称
  const place = places[Math.floor(Math.random() * places.length)]; // 随机选择一个
  // 标记现在的位置是 点击发生: 地图显示那里有一个针
  const tap = { id: Date.now(), time: now(), place: place, lat: tag.location.lat, lng: tag.location.lng };
  update({ lostTaps: [tap, ...tag.lostTaps] }, "Someone tapped Lucky's tag at " + place); // 最新开发的首行, 日志行
}

// 朋友的狗不见了, 主人报告, 每一个朋友都得到警告, 朋友的狗不见了, 朋友的狗不见了,
// (如信息通知;设置, 丢失狗可以关闭它) W7 中 Node-RED 发送它。
export function friendGoesLost() { // 演示文: 朋友的狗丢失
  const friend = FRIENDS[Math.floor(Math.random() * FRIENDS.length)]; // 随机选择朋友
  const alert = { // 红色的迷路狗旗帜
    id: Date.now(), // 独独id id id
    kind: "lost", // 迷路狗警报
    friendId: friend.id, // 哪个朋友的狗狗
    title: "🚨 " + friend.name + " is lost", // 例如 "Mochi is lost"（Mochi 走丢了）
    text: friend.ownerName + ": last seen near Parco Sempione. Please keep an eye out!", // 主人的消息
    time: now(), // 发生时
  };
  update({ lostFriend: friend.id, alerts: withAlert(alert) }, friend.name + " reported lost (alert received)"); // 记得丢失的狗 + 显示横幅
}

// 发现朋友的狗(我从红牌上找到的X丢失牌牌):卡片消失,
// 他们的主人在我们的聊天中收到消息, 因此他们立刻知道(团队反馈,2026年12月)。
export function friendFound() { // 我找到朋友的狗了,我找到他朋友的狗,我
  const friend = FRIENDS.find((f) => f.id === tag.lostFriend); // 朋友的狗 失去了,
  // 如果没有朋友丢失( 朋友未定义), 日志文本只是“ ” (空白=无日志行)
  update({ lostFriend: null }, friend ? friend.name + " is home" : "");
  if (!friend) return; // 没有人迷失了: 停下来
  // 传递讯息, sendMessage,所以服务器上的服务器 真正到了另一个电话。
  // 第三值是假名所有人在演示(服务器关闭)中回答的问题。
  sendMessage(friend.id, "🎉 Good news: " + friend.name + " has been found and is safe! Call me and I'll bring " + friend.name + " home.", "😭 Thank you so much! I'm on my way!");
}

// 幸运是家: 回到正常, 水龙头被清除, 幸运是家: 回到正常状态, 水
export function markFound() { // Lucky 已回家
  setStatus("normal"); // 返回正态和蓝光
}

// 设置( 或清除, 加上“ ” ) 下次兽医访问
// 文内:日期和时间作为文本, e.g12月12号1号1号1号1号5号,我...,我...,我...,我
export function setNextVet(date, time) { // 保存或删除兽医访问
  update({ nextVet: { date: date, time: time } }, date === "" ? "Next vet visit removed" : "Next vet visit: " + date + (time ? ", " + time : "")); // 保存; 日对“ 撤消” 或日期
}

// 狗牌报告其电池级别( 设置显示, 只读取)。 这里只有狗牌演示称它,
// 测试错误状态;在 W7 中,级别来自真实标记 Node-RED.
export function setBattery(level) { // 狗牌报告电池级
  update({ battery: level }, "Battery " + level + "%"); // 保存级别、日志行
}

// 启动: 如果在.env 中设置地址( 地址)EXPO_PUBLIC_SERVER_URL),即时连接到服务器。
// connectServer 自动:应用程序即时打开,聊天时间稍晚一点。
// REAL USERS: if this browser joined before, come back as that person (not as Lucky's owner).
const rememberedUser = savedUser();
if (rememberedUser) addChatPerson(serverPerson(rememberedUser));
// Wait for a profile choice before opening any inbox.
export async function signInDemo(person, name, dog) {
  const base = DEFAULT_SERVER;
  let selected = person;
  try {
    await ping(base);
    const { users } = await fetchUsers(base);
    if (person) {
      selected = users.find(u => u.id === person.id && u.name === person.name && u.dog === person.dog);
    } else if (name && dog) {
      const same = v => v.trim().toLowerCase();
      selected = users.find(u => same(u.name) === same(name) && same(u.dog || "") === same(dog));
      if (!selected) selected = await joinServer(base, name, dog);
    }
  } catch {
    throw Error("Can't reach Node-RED. Check Wi-Fi and try again.");
  }
  if (!selected || !Number.isInteger(selected.id)) throw Error("Profile unavailable. Refresh the list.");
  if (!chatPerson(selected.id)) addChatPerson(serverPerson(selected));
  loadOwnerDogs(selected);
  const ok = await connectServer(base, selected.id);
  if (!ok || !tag.server.inboxReady || tag.server.me !== selected.id) {
    disconnectServer();
    throw Error("Could not open this inbox. Refresh and try again.");
  }
  update({ chatProfile: { id: selected.id, name: selected.name, dog: selected.dog } });
}

// REAL NFC (team NFC handoff, Dec 2026): Tap › Scan read a real NFC tag and Node-RED saved the meeting
// (POST /gfd/interactions/scan). Only a meeting the server confirmed changes the app: puzzle piece,
// chat note, banner (it buzzes "meet"). No random dog, and no command is sent to the LED or buzzer.
// In: the server's answer { dog, interactionId, meetCount } and the id of my dog that scanned. Out: the dog.
export function applyNfcLost(result) {
  if (!result?.lost || result.dog?.status !== "lost" || !Number.isInteger(result.dog.id)) throw Error("Invalid lost dog.");
  const dog = cacheNfcDog(result.dog);
  update({});
  return dog;
}

export function applyNfcMeeting(result, scanningDogId) {
  if (!result?.dog || !Number.isInteger(result.dog.id) || !result.interactionId || !Number.isInteger(result.meetCount)) {
    throw new Error("The server returned an invalid meeting. Please restart the updated Node-RED server.");
  }
  const dog = cacheNfcDog(result.dog); // keep the dog in FRIENDS so DogResult can find it by id
  if (tag.activeDogId !== scanningDogId) throw new Error("Your active dog changed. Please scan again.");
  const seen = tag.nfcInteractions || []; // meetings already shown (the same scan never counts twice)
  if (seen.includes(result.interactionId)) return dog;
  const meets = { ...tag.meets, [dog.id]: result.meetCount }; // the server counts the puzzle pieces
  const text = getMyDog().name + " met " + dog.name + " · puzzle " + Math.min(result.meetCount, 4) + "/4";
  const list = tag.chats[dog.id] || [];
  const alreadyReceived = list.some((message) => message.id === result.interactionId); // the inbox poll was faster
  const chats = alreadyReceived ? tag.chats : { ...tag.chats, [dog.id]: [...list, { id: result.interactionId, from: "event", text, time: now() }] };
  const unread = alreadyReceived || openChatId === dog.id ? tag.unread : { ...tag.unread, [dog.id]: (tag.unread[dog.id] || 0) + 1 };
  const alert = { id: result.interactionId, kind: "meet", friendId: dog.id, title: getMyDog().name + " met " + dog.name + " 🐾",
    text: "Meeting saved · puzzle " + Math.min(result.meetCount, 4) + "/4", time: now() };
  update({
    meets, nfcInteractions: [...seen, result.interactionId].slice(-100), chats, unread, justMet: dog.id,
    alerts: tag.alerts.some((item) => item.id === result.interactionId) ? tag.alerts : withAlert(alert),
    lastMet: { ...tag.lastMet, [dog.id]: "today " + now() },
    recent: [dog.id, ...tag.recent.filter((id) => id !== dog.id)],
  }, "NFC meeting saved: " + result.interactionId);
  return dog;
}