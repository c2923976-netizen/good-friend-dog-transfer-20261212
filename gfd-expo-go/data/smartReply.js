// data/smartReply.js — 聊天演示的智能回复，完全离线，无需 AI 或额外费用。
//
// 团队需求（2026 年 12 月）：以前在演示聊天里，对方主人会随机回复一句，即使你问的
// 是完全不同的问题。现在回复会根据你发的内容决定：邀请遛狗会得到时间
// 和地点，致谢会得到“不客气”，询问对方的狗会得到近况，依此类推。
//
// 工作原理：这是一个简单的基于规则的聊天机器人，类似早期的聊天机器人。
// 1. 先把消息转成小写，让 "Walk" 和 "walk" 按同一种写法处理。
// 2. 从上到下检查 RULES 列表。每条规则都有用于匹配关键词的正则表达式
//    （即 /.../ 格式）和几条可选回复。
// 3. 采用第一条与消息匹配的规则，从该规则的回复中随机选一条
//    （Math.random），并避开同一位主人上次的回复，减少重复。
// 4. 如果没有匹配规则，就使用一条关于对方狗狗的友好通用回复。
// 回复会使用朋友的狗名、主人名字和你自己的狗名，让对话更自然。
//
// 调用位置：data/tagSimulator.js 的 sendMessage，仅在服务器关闭时处理演示聊天。
// Node-RED 运行时由真人回复，此文件不参与聊天。
//
// 新增话题：复制 RULES 里的一条规则，修改关键词和回复。越靠前的规则优先级越高。

// 消息中的时间，例如 "18:00"、"6pm"、"at 7" 或 "7.30"，会在回复中复述。
// \d{1,2} 表示一到两位数字，[:.]\d{2} 可匹配 ":30" 或 ".30"，am|pm 表示 am 或 pm。
// 两种时间格式（| 表示“或”）："at" 加数字（组 1），或带 ":30"、am、pm 的数字（组 2）。
// 因此 "2 dogs" 不是时间，但 "at 7"、"7:30" 和 "7pm" 都是。
const TIME = /\bat\s+(\d{1,2}(?:[:.]\d{2})?\s*(?:am|pm)?)\b|\b(\d{1,2}[:.]\d{2}\s*(?:am|pm)?|\d{1,2}\s*(?:am|pm))\b/; // 用于匹配时间的正则表达式
// 消息中的日期，例如 "tomorrow"、"saturday"、"tonight"
const DAY = /\b(today|tonight|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday|weekend)\b/; // 用于匹配日期词的正则表达式

// 规则中的 words 是要查找的关键词。| 表示“或”，\b 表示单词边界。
// `answers` 一种功能,它能得到名字 (d) 他们的狗,O =他们的主人的名,我=我的狗,
// 时间/ 天 = 信件中发现的内容) 并给出可能的答案。
const RULES = [ // 规则,从上到下检查
  {
    // 丢失或失踪的狗:担心和有帮助
    words: /\b(lost|missing|run away|ran away|can't find)\b/, // 说到迷途狗
    answers: (n) => [ // 可能的答案(n=姓名)
      "Oh no! 😟 I'll go out with " + n.d + " and look around the park right now.",
      "I'm so sorry! I'll share it with the other owners and keep my eyes open 🙏",
    ],
  },
  {
    // 散步或开会时有时间:说 " 是 " 重复
    words: /\b(walk|meet|park|play|playdate|run)\b/, // 单行/会单词
    only: (msg) => TIME.test(msg), // 额外检查:必须有一个时间
    answers: (n) => [ // 复复时间
      "Perfect, " + n.time + " works for us! " + n.d + " will be so happy 🐾",
      n.time + " it is! See you there with " + n.d + " 😊",
      "Great, " + n.time + " is fine. " + n.d + " can't wait to see " + n.me + "!",
    ],
  },
  {
    // 散步或会见,一天一天,没有时间:建议时间
    words: /\b(walk|meet|park|play|playdate|run)\b/, // 同样的行走词
    only: (msg) => DAY.test(msg), // 额外检查: 一天必须存在
    answers: (n) => [ // 回答表明时间
      "Yes, " + n.day + " sounds good! How about 18:00? 🐾",
      n.day.charAt(0).toUpperCase() + n.day.slice(1) + " works! Morning or evening for you?", // 白昼,酒,酒, 冰淇淋, 冰淇淋, 冰 e.g托轮工作!!!!!!!!!!
      "Sure! " + n.d + " is free " + n.day + ". 17:30 at Parco Sempione?",
    ],
  },
  {
    // 徒步或会议,没有一天或时间,没有一天或没有时间:问何时
    words: /\b(walk|meet|park|play|playdate|run|together)\b/, // 单词,加上“一起”
    answers: (n) => [ // 回答回答询问何时
      "Yes please! " + n.d + " loves playing with " + n.me + ". When are you free?",
      "Good idea! 🐾 Tomorrow at 18:00 at Parco Sempione?",
      "We're in! Which day suits you best?",
    ],
  },
  {
    // 地点名称:商定会议地点
    words: /\b(sempione|lambro|parco|garden|giardini|arena)\b/, // 米兰公园名称
    answers: () => [ // 这里不需要名字
      "That park is perfect 🌳 Meet at the main entrance?",
      "Love that place! I'll bring the ball 🎾",
    ],
  },
  {
    // 一次自己(回答“何时”)的时间
    words: TIME, // 重新使用时间模式时间模式
    answers: (n) => ["OK, " + n.time + " then! 👍", n.time + " is fine for us 😊 See you!"], // 时间的确认时间
  },
  {
    // 谢谢
    words: /\b(thanks|thank you|thx|grazie|ty)\b|❤️/, // 感谢你们的话语,或心语你们,你们能听到许多声音
    answers: () => ["You're welcome! 😊", "Anytime! 🐾", "No problem at all!"], // 礼貌的回答礼貌的答复
  },
  {
    // 抱歉/取消/取消/不能来
    words: /\b(sorry|cancel|can't|cannot|busy|late)\b/, // 道歉/取消词/注销词
    answers: (n) => [ // 理解性答复答答
      "No problem, another time! 😊",
      "Don't worry! " + n.d + " will wait for " + n.me + " 🐾",
      "That's OK, just tell me when you're free.",
    ],
  },
  {
    // 狗的健康和兽医的健康状况
    words: /\b(vet|sick|ill|hurt|vaccine|injur|medicine|limp)/, // 健康字(“伤”=伤、伤)
    answers: (n) => [ // 健康新闻
      n.d + " is healthy, thanks for asking! Vet check last month went fine 🩺",
      "Hope everything is OK with " + n.me + "! Our vet in Via Paolo Sarpi is very good.",
    ],
  },
  {
    // 食品和食食
    words: /\b(treat|treats|food|snack|eat|eating|hungry|biscuit)\b/, // 食物食物单食物食物
    answers: (n) => [ // 治疗答案 治疗答案
      n.d + " is crazy about chicken treats 🍗",
      "I'll bring some treats for " + n.me + " too!",
    ],
  },
  {
    // 照片
    words: /\b(photo|photos|picture|pic|pics|video)\b|📷|📸/, // 照片或照相机演示
    answers: (n) => ["Haha, " + n.d + " looks so cute in it! 📸", "Send more photos of " + n.me + " please! 😍"], // 照片解答
  },
  {
    // 问他们的狗狗怎么样
    words: /\b(how is|how's|how are|how was|you ok|doing)\b/, // "你怎么样" 词句
    answers: (n) => [ // 有关狗狗的消息狗
      n.d + " is great, full of energy today! And " + n.me + "?",
      "All good here! " + n.d + " just had a long nap 😴",
      "We're fine, thanks! " + n.d + " says woof 🐶",
    ],
  },
  {
    // 你好
    words: /\b(hi|hello|hey|ciao|hiya|good morning|good evening|buongiorno|buonasera)\b|👋/, // 以英语和意大利语发来问候
    answers: (n) => ["Hi! 👋 " + n.d + " says hello to " + n.me + "!", "Hey! 😄 How's " + n.me + "?", "Ciao! 🐾"], // 后退,你好
  },
  {
    // 再见 再见
    words: /\b(bye|see you|see ya|later|goodnight|good night|arrivederci)\b/, // 结束语
    answers: () => ["See you soon! 👋", "Bye! 🐾", "Good night! 🌙"], // 将对等对等对后
  },
  {
    // 任何其他问题( 与? 结束? ) 问题
    words: /\?\s*$/, // ""在最后"
    answers: (n) => ["Good question! I'll check and tell you later 😊", "Hmm, I think so! " + n.d + " agrees 🐶"], // 模糊但友好的答案
  },
];

// 当无匹配之处时:友好的一般回答
const FALLBACK = (n) => [ // 当没有规则匹配时回答
  "😄 " + n.d + " wags the tail!",
  "Haha, nice! 🐾",
  "Sounds good! 👍",
  "Say hi to " + n.me + " from " + n.d + "! 🐶",
];

// 只有一个信息要回答,我说,我说,
// 文字: 文字: 我写的东西,朋友: 另一主人的 个人物品(名字: 他们的狗,狗,狗),狗,狗,狗,狗,狗, ownerName),
//     myDogName 我的狗的名字,最后的????????????????????
// 出:答案文本。
export function smartReply(text, friend, myDogName, last) { // 构建一个演示回答一个演示回答
  // 小字母,所以关键词 与首都的大小吻合,是,是,是,是,是
  const msg = String(text).toLowerCase();
  // 答案中使用的名称
  const timeFound = msg.match(TIME); // 找到时间,或无
  const dayFound = msg.match(DAY); // 或无
  const names = {
    d: friend.name, // 他们的狗狗
    o: friend.ownerName.split(" ")[0], // 姓 名 国 名
    me: myDogName, // 我的狗狗
    time: timeFound ? (timeFound[1] || timeFound[2]).trim() : "", // 找到的组中, 没有任何额外空间
    // 每周天收到大写字母 (" 周日"); 今天/ 晚上/ 明天/ 周末小
    day: dayFound ? (dayFound[1].endsWith("day") && !["today"].includes(dayFound[1]) ? dayFound[1].charAt(0).toUpperCase() + dayFound[1].slice(1) : dayFound[1]) : "",
  };
  // 查找 = 关键字在信件中的第一个规则(如果有任何额外检查,则该规则是真实的)
  const rule = RULES.find((r) => r.words.test(msg) && (!r.only || r.only(msg)));
  const options = rule ? rule.answers(names) : FALLBACK(names); // 规则的答案,或者一般答案
  // 不再重复最后一个答案( 过滤器保留其它答案; 如果只有一个选项, 请保留它)Name
  const fresh = options.filter((a) => a !== last);
  const pool = fresh.length > 0 ? fresh : options; // 永远不会结束为空列表
  return pool[Math.floor(Math.random() * pool.length)]; // 随机选择一个答案
}
