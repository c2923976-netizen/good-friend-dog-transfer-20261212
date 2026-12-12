// data/fun.js 玩乐部分 Good Friend Dog
// 平平面 JavaScript (Weeks 1-3): 对象、阵列、数学、地图/过滤器/查找。
//
// 此文件用于什么: 类似游戏的小游戏外加。 友谊谜题( Friend Fuster ) (N)components/PuzzleBoard.js)
// 用途用途 PUZZLE_SIZE其余()()()()()()()()()sniffMatch / matchLine、BARKS、徽章)属于,
// 从屏幕上删除的团队( Dec 2026: Sniff 匹配, barks...)。 现在没有屏幕导入它们,
// 但密码是在这里保存的 以防小组把他们带回来,我帮你拿,我帮你拿
//
// 给初学者的要点：
// - 这些是“纯”功能: 它们只读取你给它们的东西, 并返回一个答案。
//   他们从来不换狗牌 所以他们可以安全地打电话到任何地方,我叫他们去
// - “出口”让其他文件进口:从“./数据/fun”进口{徽章};;;;;;

// 每只狗的个性: 用于史密夫比赛
// 钥匙1、2、3、3、4是狗的ID(与当时相同) mock.js数字为 1-5 级。, 数字是 1-5 级。
export const PERSONALITY = { // junj id - > 个性分数
  1: { energy: 5, size: 2, play: "chase", nose: 5 }, // 幸运
  2: { energy: 4, size: 1, play: "chase", nose: 4 }, // 莫原
  3: { energy: 3, size: 1, play: "fetch", nose: 3 }, // 波波
  4: { energy: 2, size: 3, play: "fetch", nose: 4 }, // 可可可可
};

// 闻到:两只狗相处的很好,0-100(关闭数=更匹配), 黑白狗
// 加入:两个狗ID。退出:得分数从20到100。
export function sniffMatch(idA, idB) { // 两只狗的得分有多高
  const a = PERSONALITY[idA]; // 第一狗的个性
  const b = PERSONALITY[idB]; // 第二只狗的个性
  // 从100开始, 并取分 在所有差。
  // Math.abs 使差值为正数(5-2和2-5两个数字都算为3)。
  let score = 100; // 开始于一个完美的得分
  score -= Math.abs(a.energy - b.energy) * 9; // 能量差距:每步9个百分点
  score -= Math.abs(a.size - b.size) * 6; // 差差大小: - 每步6点
  score -= Math.abs(a.nose - b.nose) * 4; // 鼻顶间距: - 4 点/ 步
  if (a.play !== b.play) score -= 10; // 不同最喜欢的游戏: -10
  // Math.max20分:永远不要低于20分,所以没有一对狗看起来完全失败,我...,我...,我...,我...
  return Math.max(20, score);
}

// 比赛短短的一行
// 中:得分 sniffMatch输出:一句 `if` 也就是真正的回报,所以顺序很重要,你这人,
export function matchLine(score) { // 得分的句子
  if (score >= 85) return "Same energy, same nose. Born to be friends."; // 一场非常棒的比赛
  if (score >= 65) return "Great walking buddies."; // 相配的好
  return "Opposites attract: one runs, one sniffs."; // 低任何
}

// 《友谊谜题》:每次会议1次,4=最好的朋友
export const PUZZLE_SIZE = 4;

// 条框:一条狗狗牌可以发送到朋友狗牌的短信息
// 狗牌: 应用程序中的按钮文本; 屏幕: 朋友狗牌上显示的字
export const BARKS = [ // 树皮选择
  { id: "hi", label: "Woof! 👋", screen: "WOOF! HI FRIEND!" }, // 问好打招呼打招呼
  { id: "play", label: "Play? 🎾", screen: "WANNA PLAY BALL?" }, // 要求播放
  { id: "walk", label: "Walk? 🐾", screen: "WALK TOGETHER TODAY?" }, // 要求散步
  { id: "treat", label: "Treat 🦴", screen: "I SAVED YOU A TREAT" }, // 提供优惠
];

// 徽章: 被狗牌上发生的事情打开
// 中:狗牌对象(来自 tagSimulator.js).
// 出:6个徽章清单;每个 `on: true` (不锁)或 `on: false` (仍然锁定)。
export function badges(tag) { // 哪些徽章被解锁
  // tag.meets is { 2: 3, 3: 2, 4: 1 }. Object.keys 给出 ids [“2”、“3”、“4”];
  // 减少每个朋友会议加加,从会议总数0 开始
  const totalMeets = Object.keys(tag.meets).reduce((sum, id) => sum + tag.meets[id], 0);
  // 有多少朋友被约见了4次或4次以上(一个完成的拼图)。
  const bestFriends = Object.keys(tag.meets).filter((id) => tag.meets[id] >= PUZZLE_SIZE).length;
  // 有多少人步行报到
  const walks = tag.checkins.filter((c) => c.type === "walk").length;
  // 如果任何日志行包含“找到”一词, 则该日志行为真实( ưμ㼯A)indexOf 给 -1 当单词缺少时)
  const found = tag.log.filter((l) => l.text.indexOf("found") >= 0).length > 0;
  // 每一 `on:` 那是真实的/虚伪的考验, 和 愚昧 的 考验 、 和 愚昧 的 e.g. totalMeets 8次会议后为8次8次
  return [ // 6个警徽,顺序
    { id: "sniff", icon: "👃", name: "First Sniff", how: "Meet a dog", on: totalMeets >= 1 }, // 第一次会议后解锁
    { id: "social", icon: "🦋", name: "Social Butterfly", how: "8 meetings", on: totalMeets >= 8 }, // 8次会议后解锁
    { id: "best", icon: "🧩", name: "Best Friends", how: "Finish a puzzle", on: bestFriends >= 1 }, // 朋友认识4次
    { id: "park", icon: "🌳", name: "Park Explorer", how: "3 walk check-ins", on: walks >= 3 }, // 3个步行报到
    { id: "home", icon: "🏠", name: "Home Safe", how: "Found after lost", on: found }, // 狗在迷路后被发现
    { id: "bark", icon: "📣", name: "Chatterbox", how: "Send a bark", on: tag.barks.length >= 1 }, // 至少发送了一只树皮
  ];
}
