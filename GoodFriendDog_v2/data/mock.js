// data/mock.js — Good Friend Dog (第3组):数据合同作为模拟数据:数据合同作为 (W5S2)
// 稍后使用相同字段名称 Node-RED (CTTP) (中转立法)。
// 照片来自维基媒体公共媒体,了需求, (W4S2, E1).
//
// 此文件用于“ 模拟” 数据 是指假数据。 还没有服务器, 所以应用程序
// 本文写下起始事实(我们的狗、我们朋友的狗、狗牌模式、登入)
// 数据合同是字段名称列表(名称、品种、 tagId......):真实
// 服务器以后必须使用相同的名称, 屏幕才能继续工作。
// 使用使用:主要::: data/tagSimulator.js,将这些数据复制到现场 `tag`
// 对象。有些屏幕直接导入几个常量()e.g. TAG_MODES).
//
// 给初学者的要点：
// - “出口同业”的固定价值,其他文件可按姓名进口:
//     导入 { myDog朋友 调自"./镜头";, 调
// - 物体 {...} 将一个事物的真相归为一组;数组[ ]是事物清单。
// - 需要(..../assets/...))将图片文件装入应用程序中。
// - 姓名在Capitals(朋友、朋友、 TAG_MODES固定名单的习惯,永远不会改变。

// 业主自己的狗狗(tab) My Dog)
// 仅起始值: 活狗( 编辑后) tag.dogs 内 tagSimulator.js
export const myDog = { // 幸运的开始事实
  id: 1, // Lucky的ID(还有他的老板的聊天id) 先生
  name: "Lucky", // 狗的名字狗的名字
  breed: "Shiba Inu", // 狗的品种狗的品种
  age: "3", // 年龄(作为文本)
  ownerName: "Huanxu An", // 拥有者(本电话)
  ownerPhone: "+1 202 555 0101", // 业主的电话(编)
  ownerEmail: "huanxu.an@example.com", // 占位符
  tagId: "GFD-3F9C", // 存放在Lucky狗牌上的id
  status: "normal", // "正常","失物"
  vaccineValidUntil: "Mar 2027", // 疫苗日期 My Dog
  lastSeen: "Piazza L. da Vinci, 09:30", // 最后一次地点和时间
  lastCheckIn: "Parco Sempione", // 上次签到地点
  fur: "#FFB46B", // 牌卡色颜色卡卡牌彩
  photo: require("../assets/dogs/lucky.jpg"), // 主照片
  photoRunning: require("../assets/dogs/lucky-running.jpg"), // 另一张照片用于一些屏幕
  // 照片:狗的主人的画廊, 最新的先;朋友可以浏览(Friends)screens/GalleryScreen.js)
  gallery: [
    { id: 101, photo: require("../assets/gallery/lucky-park.jpg"), date: "2 Dec" }, // 照片、照片文件、日期
    { id: 102, photo: require("../assets/gallery/coco-lucky.jpg"), date: "28 Nov" }, // 可可幸运
    { id: 103, photo: require("../assets/gallery/lucky-bench.jpg"), date: "20 Nov" }, // 幸运的坐在长椅上运气
    { id: 104, photo: require("../assets/gallery/lucky-hug.jpg"), date: "12 Nov" }, // 拥抱
    { id: 105, photo: require("../assets/dogs/lucky-running.jpg"), date: "3 Nov" }, // 幸运运行运行运气运行
  ],
};

// 标记的四种模式: 颜色( 绿色、 蓝色、 红色、 黄色)。 只有 Lost 显示单词。
// 每种模式: id( 用于代码)、 狗牌( 属于人) 、 屏幕( 狗牌上字) 、 ( 用于
// 铅(光彩色代码), ledText (光闪烁,用文字),你说什么?,你说什么?,你说什么?,你说什么?,
export const TAG_MODES = [ // 四个标记模式
  { id: "friend", label: "Friend", screen: "HELLO FRIEND!", led: "#3E7032", ledText: "Solid 3 s" },
  { id: "identity", label: "Identity", screen: "LUCKY · TAP PHONE HERE", led: "#4650A0", ledText: "Slow pulse" },
  { id: "lost", label: "Lost", screen: "I AM LOST, PLEASE TAKE ME HOME", led: "#B23A2A", ledText: "2 Hz flash" },
  { id: "checkin", label: "Check-in", screen: "CHECKED IN", led: "#BF6114", ledText: "Double blink" },
];

// 服务器对 Save evenc 的回答。 更改为“ 失败” 以查看错误状态。
// 7 W7 中,这个答案来自 Node-RED.
export const SYNC_RESULT = "synced"; // "synced"（已同步）或 "failed"（同步失败）

// 朋友:狗碰到狗牌
// 狗对象列表。 屏幕通过 ID 查找一个, e.g. FRIENDS.find((f) => f.id === 2) → Mochi.
// 编号2、33、4 匹配键 tagSimulator.js (小吃,聊天, 玉米, lastMet...).
export let FRIENDS = [ // 幸运的狗相遇 (let: a REAL NFC scan can add or update a dog, see cacheNfcDog below)
  {
    id: 2, // 摩知的身份证
    name: "Mochi", // 狗的名字狗的名字
    breed: "Corgi", // 狗的品种狗的品种
    age: 4, // 年龄
    ownerName: "Ma Wenjun", // 叶八的主人
    ownerPhone: "+1 202 555 0102", // 业主的电话(编)
    ownerEmail: "ma.wenjun@example.com", // 用于步行邀请的邀请
    tagId: "GFD-7A21", // 的狗牌id
    status: "normal", // 未损失
    vaccineValidUntil: "Jun 2027", // 疫苗接种日期
    friendsSince: "Nov 2026", // 第一届会议第一次会议
    timesMet: 4, // 多少次会议
    lastMet: "today 09:41", // 上一次会议
    fur: "#FFD6AA", // 牌卡色颜色卡卡牌彩
    photo: require("../assets/dogs/mochi.jpg"), // 美绪的照片
    gallery: [{ id: 201, photo: require("../assets/dogs/mochi.jpg"), date: "28 Nov" }], // 照片: 美原的股份
  },
  {
    id: 3, // 可可的ID
    name: "Coco", // 狗的名字狗的名字
    breed: "Golden Retriever", // 狗的品种狗的品种
    age: 6, // 年龄
    ownerName: "Yu Haoyang", // 波宝的主人
    ownerPhone: "+1 202 555 0103", // 业主的电话(编)
    ownerEmail: "yu.haoyang@example.com", // 用于步行邀请的邀请
    tagId: "GFD-9B55", // 可可的狗牌id
    status: "normal", // 未损失
    vaccineValidUntil: "Sep 2027", // 疫苗接种日期
    friendsSince: "Nov 2026", // 第一届会议第一次会议
    timesMet: 1, // 多少次会议
    lastMet: "2 Nov", // 上一次会议
    fur: "#F0C46E", // 牌卡色颜色卡卡牌彩
    photo: require("../assets/dogs/coco.jpg"), // 可可的照片
    gallery: [ // 可可的股份
      { id: 401, photo: require("../assets/gallery/coco-lucky.jpg"), date: "28 Nov" }, // 与幸运可可
      { id: 402, photo: require("../assets/dogs/coco.jpg"), date: "2 Nov" }, // 单是可可
    ],
  },
  {
    id: 4, // 波波的ID
    name: "Bobo", // 狗的名字狗的名字
    breed: "Poodle", // 狗的品种狗的品种
    age: 2, // 年龄
    ownerName: "Peng Yanqiao", // 可可的老板
    ownerPhone: "+1 202 555 0104", // 业主的电话(编)
    ownerEmail: "peng.yanqiao@example.com", // 用于步行邀请的邀请
    tagId: "GFD-2C08", // 波波的狗牌ID
    status: "normal", // 未损失
    vaccineValidUntil: "Jan 2027", // 疫苗接种日期
    friendsSince: "Nov 2026", // 第一届会议第一次会议
    timesMet: 2, // 多少次会议
    lastMet: "15 Nov", // 上一次会议
    fur: "#D6785A", // 牌卡色颜色卡卡牌彩
    photo: require("../assets/dogs/bobo.jpg"), // 波宝的照片
    gallery: [{ id: 301, photo: require("../assets/dogs/bobo.jpg"), date: "15 Nov" }], // 照片 博博的股份
  },
];

// 人人可以聊天: Lucky的主人(ID 1, 默认使用手机)加上朋友的主人。
// 连队友的手机可以叫“M Ma Wenjun (Mochi) ” : 之后,的聊天伙伴
// 除了莫奇之外, 这里的所有人, 包括Lucky的主人(定居、服务器、我),。
// 每个人 他们的狗的ID, 狗的名字/ 血/ 照片 和主人的名字。
export const CHAT_PEOPLE = [
  myDog, // Lucky的主人(只有聊天需要)
  ...FRIENDS, // 然后,所有的朋友们的主人,
];
// 将所有者手在Messesses, "+" (团队请求,2026年12月)中添加到的“+” (团队请求,2026年12月)
// CHAT_PEOPLE, 如此, 如此, chatPerson 也能找到他们 tagSimulator's addContact(电话电话: addChatPerson().
export function selectOwnerFriends(ownerId) {
  FRIENDS = CHAT_PEOPLE.filter(dog => dog.id !== ownerId);
}

let addedPeople = []; // 直到有人添加联系人时为空(_T)
// : 个人对象 {id, 名称 (狗), 品种, 品种, {id, name (狗) name (dog), 品种, ownerName, ownerPhone照片,加上:真实}。,没什么。
export function addChatPerson(person) { // 记住新联系人新联系人
  // a 末端有个人的新阵列(无推,W5S1))
  addedPeople = [...addedPeople, person];
}
// 以 id 查找聊天伙伴( 如果没有人有该 ID, 则返回未定义 )。
// 首先是内置的人,然后是附加的接触。
export function chatPerson(id) { // 由ID查寻某人
  return CHAT_PEOPLE.find((p) => p.id === id) || addedPeople.find((p) => p.id === id);
}

// REAL NFC (team NFC handoff, Dec 2026): the server answers a scan with the dog's public profile.
// Keep it in FRIENDS (shared data, W6S1: screens pass only the id), keeping our photo and gallery
// if we already know the dog, else the paw picture. A new NEW array each time (no push).
export function cacheNfcDog(profile) {
  const old = FRIENDS.find((d) => d.id === profile.id) || CHAT_PEOPLE.find((d) => d.id === profile.id);
  const dog = { ...old, ...profile, photo: old?.photo || require("../assets/dogs/new-dog.png"), gallery: old?.gallery || [] };
  FRIENDS = [...FRIENDS.filter((d) => d.id !== dog.id), dog];
  // Unknown to the chat? Add the owner as a chat person too, so the meeting note can appear in Messages.
  if (!chatPerson(dog.id)) addedPeople = [...addedPeople, dog];
  return dog;
}

// 在线网络用户网络的聊天者图片(团队反馈,2026年12月:联系人必须显示所有者,而不是
// Lucky的主人 = 设置账户中选中的照片 ()tag.profile.ownerPhoto);
// 朋友的主人 = 他们的 `ownerPhoto` 如果模拟数据有一。
// 插入: 虚拟狗牌和对象对象。 出去: 图片或无效。
export function ownerPhotoOf(tag, person) { // 老板的聊天照片
  if (!person) return null; // 没有主人资料时不显示照片
  if (person.id === (tag.chatProfile?.id || myDog.id)) return tag.profile.ownerPhoto; // 照片来自Setets
  return person.ownerPhoto || null; // 朋友:他们的照片或首字母缩写
}

// 狗牌扫描( tab Tap) 后服务器记录的交互关系
export const LAST_INTERACTION = { // a 抽样扫描记录
  interactionId: "INT-0418", // 记录号数数数
  dogId: 2, // 遇到的狗（Mochi）
  tagText: "I HAVE MET MY FRIEND!!! HAPPY!!!", // 狗牌上显示的字词
  time: "today 09:41", // 发生时
};

// 报到日志( 拖报报到)
// 步行时保持步行时拍摄的照片;兽医访问诊所网页(簿)的链接 书店
// WALK_PHOTOS 没有导出没有导出:它仅用于此文件中( 仅用于此文件)STAND_IN_PHOTOS 共享它到外面)
const WALK_PHOTOS = [require("../assets/dogs/lucky-running.jpg"), require("../assets/dogs/lucky.jpg")]; // 两张静坐漫步照片
export const STAND_IN_PHOTOS = WALK_PHOTOS; // 演示文稿中添加“ 照片” 选取其中之一
// 由“书约”(谷歌地图搜索诊所)打开的网址
export const VET_URL = "https://www.google.com/maps/search/?api=1&query=Clinica+Veterinaria+Citt%C3%A0+Studi+Milano";

// 开始入住, 最新的首选。
// 步行有一张照片清单;兽医访问有url。
export const CHECKINS = [ // 开始报到
  { id: 1, type: "walk", place: "Parco Sempione", sub: "Walk with Mochi · 28 Nov, 09:41", photos: [WALK_PHOTOS[0], require("../assets/dogs/mochi.jpg")] }, // 和小百和散步 两张照片
  { id: 2, type: "vet", place: "Clinica Veterinaria Città Studi", sub: "Vet check-up · 20 Nov, 15:00", url: VET_URL }, // 兽医访问,有预订链接
  { id: 3, type: "walk", place: "Parco Lambro", sub: "Walk with Bobo · 15 Nov, 18:10", photos: [require("../assets/dogs/bobo.jpg")] }, // 和波波散步,一张照片,我拍了
];
