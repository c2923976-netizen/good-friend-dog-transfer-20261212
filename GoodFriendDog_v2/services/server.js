// services/server.js — 与 Good Friend Dog 的 Node-RED 服务器通信，服务器代码在 server 文件夹。
//
// 文件用途：在这里统一管理 App 的服务器地址，并通过 fetch()
// 发送和读取数据。这是 JavaScript 发起网络请求的标准方法（课程 W7：Node-RED）。
// data/tagSimulator.js 调用这些函数，因此各个页面无需改动。
//
// 服务器接口地址（见 server/flows.json）：
//   GET /gfd/ping → { ok: true }（检查服务器是否在线）
//   POST /gfd/messages { id, from, to, text }（发送聊天消息）
//   GET /gfd/messages?me=1&since=<time> → { messages, online, time }（拉取发给我的新消息）
//   POST /gfd/tag/<tagId>/mode { mode }（把狗牌灯光模式发给硬件）
//
// 用狗的 ID 标识主人：1 Lucky（Huanxu An）、2 Mochi、3 Bobo、4 Coco（见 data/mock.js）。
//
// 入门要点：
// - async / await：网络请求需要时间。await 等待响应，期间 App 仍可操作。
// - 请求可能一直没有响应，因此每次请求都设置几秒的超时。
// - 调用方用 try / catch 处理故障。Wi-Fi 断开时，App 会显示 Offline。

// 可选启动设置从 GoodFriendDog_v2/.env 读取。这个文件需自行创建，且不能上传。
//   EXPO_PUBLIC_SERVER_URL=http://192.168.1.20:1880 → App 启动时自动连接服务器
//   EXPO_PUBLIC_ME=2 → 此设备使用 Ma Wenjun（Mochi）的身份，不使用 Lucky 主人的身份
// 没有该文件时，先使用离线演示聊天，直到你在 Settings › Server 中连接。
const publicWebServer = process.env.EXPO_PUBLIC_GFD_PUBLIC_WEB === "1" && // 如果正在使用公开网站……
  typeof window !== "undefined" ? window.location.origin : ""; // ……就用网站自己的地址，否则留空。
export const FIXED_SERVER = "";
const mac = process.env.EXPO_PUBLIC_GFD_HOST || "localhost";
export const DEFAULT_SERVER = process.env.EXPO_PUBLIC_SERVER_URL || "http://127.0.0.1:1880";
const macServer = "http://" + mac + ":1880";
const endpoints = [DEFAULT_SERVER, macServer];
let currentServer = DEFAULT_SERVER;
let discovering;
async function resolveServer() {
  if (!discovering) discovering = (async () => {
    for (const base of [currentServer, ...endpoints.filter(x => x !== currentServer)]) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      try {
        const r = await fetch(base + "/gfd/ping", {signal: controller.signal});
        if (r.ok && (await r.json()).server === "Good Friend Dog") {
          currentServer = base;
          return base;
        }
      } catch {} finally { clearTimeout(timer); }
    }
    throw new Error("Node-RED unavailable on this Wi-Fi");
  })().finally(() => { discovering = null; });
  return discovering;
}
export const DEFAULT_ME = Number(process.env.EXPO_PUBLIC_ME || 1); // 本设备的身份，默认 1（Lucky 的主人）

// 整理用户输入的地址：去掉空格和末尾的斜杠，缺少协议时补上 http://。
// 例如 " 192.168.1.20:1880/ " 会处理成 "http://192.168.1.20:1880"
export function cleanUrl(url) { // 正在对已打印地址进行重新整理
  if (FIXED_SERVER) return FIXED_SERVER;
  let u = String(url || "").trim().replace(/\/+$/, ""); // 文本, 无空格, 结尾处没有“/”
  if (u !== "" && !/^https?:\/\//.test(u)) u = "http://" + u; // 添加 http:// http 是否缺少
  return u; // 清洁地址
}

// 中止控制器可取消一次获取; 取消一次获取; 取消一次获取 setTimeout 事后取消后取消后取消 取消后取消它取消 `ms` 毫秒 給我
// 插入: 完整地址、 获取选项、 时间限制。 出: 将答案作为对象( 对象)JSON)或错误。
async function call(url, options, ms) { // 带时间限制的调取
  const controller = new AbortController(); // 让我们取消请求取消请求
  const timer = setTimeout(() => controller.abort(), ms || 4000); // 分钟后取消( 默认 4 s)
  try { // 最下面的,总是清理干净
    const response = await fetch(url.replace(DEFAULT_SERVER + "/", currentServer + "/"), { ...options, headers: { ...options.headers,
      ...(url.startsWith(DEFAULT_SERVER + "/") ? { "X-GFD-Client": process.env.EXPO_PUBLIC_GFD_CLIENT || "" } : {})
    }, signal: controller.signal }); // 发送请求,与取消开关连接
    // OK = 状态 200-299。 任何其他(或)其他(或)任何(或)其他(或)其他(或)其他(或)其他(或)其他(或)其他(或)其他(e.g400"错误请求",404"未找到") 算作失败,我...,我...,我...,我...,我...,我
    if (!response.ok) { // REAL NFC: show the server's own reason (e.g. "This is your own dog tag.") when it sends one
      const problem = await response.json().catch(() => ({}));
      throw new Error(problem.error || "Server answered " + response.status);
    }
    return await response.json(); // 将回答文本转换为对象
  } finally {
    // 在每个情况中最后运行 最终运行( 成功或错误): 停止计时器, 以便它以后不开火
    clearTimeout(timer);
  }
}

// 将对象发送为, JSON 与Post。 JSON.stringify 将对象转换为网络文本。
function post(url, body) { // 使用 POST 发送对象
  return call(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); // JSON 文字,默认时间限制
}

// 服务器在吗? 出去: 是真实的, 还是错误( 调用者显示“ 离线 ” )。
export async function ping(base) { // 检查服务器是否在服务器上
  if (base === DEFAULT_SERVER) { await resolveServer(); return true; }
  const answer = await call(base + "/gfd/ping", { method: "GET" }, 4000); // 询问/gfd/ping,等待最多4秒
  return answer.ok === true; // 如果服务器说可以, 服务器是真实的
}

// 发送一个聊天信息。
export function postMessage(base, message) { // 发送一个聊天信件
  return post(base + "/gfd/messages", message); // 将它放在/gfd/信息
}

// 询问发送或发发发消息 `me` 较新, 和, 和, 和, 和, 和, 和, `since` (以毫秒计的时间; 0 = 全部)。
// 发讯:{消息:[...],在线:[应用程序已打开的业主的户,时间} { {消息
export function fetchInbox(base, me, since) { // 收到我的新留言
  return call(base + "/gfd/messages?me=" + encodeURIComponent(me) + "&since=" + encodeURIComponent(since), { method: "GET" }, 5000); // 跟我走+,再等最多5秒,我等,我
}

// 告诉服务器应该显示标记的模式( ESP32C3 板从服务器读取)。
// encodeURIComponent 使狗牌标识在地址内的安全标识。
export function postTagMode(base, tagId, mode) { // 告诉服务器狗牌模式
  return post(base + "/gfd/tag/" + encodeURIComponent(tagId) + "/mode", { mode: mode }); // POST { 模式} 到该狗牌地址
}

// REAL USERS (Dec 2026): anyone can join the chat with their name and their dog's name.
// In: server address, my name, my dog's name. Out: { id, name, dog } (id = my new number, 101, 102, ...).
export function joinServer(base, name, dog) {
  return post(base + "/gfd/users", { name: name, dog: dog });
}

// Everyone who can be messaged (the 4 team owners + everyone who joined).
// Out: { users: [{ id, name, dog, online }], time }
export function fetchUsers(base) {
  return call(base + "/gfd/users", { method: "GET" }, 4000);
}

// What the REAL tag (ESP32 board) shows right now (Dec 2026).
// The board reports its light every 1.5 s (GET /gfd/tag/<tagId>?shown=<mode>); the server keeps it.
// Out: { mode, boardMode, boardSeen, now, ... } — boardMode = the LED/screen on the board,
// boardSeen and now = server times in ms (now - boardSeen = how long ago the board was heard).
export function fetchTag(base, tagId) {
  return call(base + "/gfd/tag/" + encodeURIComponent(tagId), { method: "GET" }, 4000);
}

// REAL NFC (team NFC handoff, Dec 2026, W7: POST JSON, then await the answer): the phone read a dog tag,
// Node-RED finds the dog and records one meeting. body = { me, myDogId, scannedTagId, requestId }.
export function postNfcScan(base, body) {
  return post(base + "/gfd/interactions/scan", body);
}

export async function locateTag(base, tagId, alive) {
  const job = await post(base + "/gfd/tag/" + encodeURIComponent(tagId) + "/locate", {});
  for (let i = 0; i < 50 && alive(); i++) {
    await new Promise(resolve => setTimeout(resolve, 1400));
    if (!alive()) return;
    const answer = await fetchTag(base, tagId);
    const fix = answer.location;
    if (fix?.source === "LBS" && fix.request === job.request &&
        Number.isFinite(fix.lat) && Number.isFinite(fix.lng)) return fix;
    if (answer.lookup?.request === job.request && answer.lookup.status === "failed")
      throw new Error("Location unavailable. Check the SIM and signal.");
  }
  throw new Error("Location timed out. Tap Refresh to try again.");
}

export function postNfcFound(base, body) {
  return post(base + "/gfd/interactions/found", body);
}
