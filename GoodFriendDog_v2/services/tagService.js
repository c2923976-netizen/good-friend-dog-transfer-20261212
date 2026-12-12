// services/tagService.js — 通过 Wi-Fi 直接与实体狗牌的 ESP32 开发板通信。
//
// 功能说明
//   主人在 App 中切换狗牌模式（Friend / Identity / Lost / Check-in）时，虚拟狗牌
//   （data/tagSimulator.js）会调用 sendTagStatus(...)，让项圈上的实体狗牌也改变灯光。
//   这条链路独立于 Node-RED 服务器（services/server.js），手机直接连接开发板。
//
// 地址和密钥的来源
//   Expo 从 Git 忽略的 .env.local 文件中读取这些值。请勿写进代码或提交到 GitHub。
//     EXPO_PUBLIC_TAG_URL = 开发板的 Wi-Fi 地址，例如 http://192.168.1.50
//     EXPO_PUBLIC_TAG_KEY = 开发板校验的密钥，用于限制谁能更改狗牌状态
//   ⚠ 以 EXPO_PUBLIC_ 开头的值会在构建时写进应用代码。因此发布公开网站时
//   必须跳过 .env.local（EXPO_NO_DOTENV=1），否则密钥会暴露。

// process.env.NAME 读取 Expo 从 .env.local 加载的设置，未设置时为 undefined。
const tagUrl = process.env.EXPO_PUBLIC_TAG_URL; // 开发板地址，未设置时为 undefined
const tagKey = process.env.EXPO_PUBLIC_TAG_KEY; // 访问密钥，未设置时为 undefined

// 只有地址和密钥都设置时才为 true。Boolean(...) 会将非空字符串转换成 true，
// 将 undefined 或空字符串转换成 false。为 false 时，App 只使用虚拟狗牌（Settings 显示 Virtual tag）。
export const USE_REAL_TAG = Boolean(tagUrl && tagKey);

// 发送新的狗牌状态，并等待开发板确认。
// 输入：tagId（例如 "GFD-3F9C"）和 status（例如 "friend"、"lost" 或 "found"）。
// 返回 Promise（async）。开发板正确响应时完成，响应异常时抛出 Error。
export async function sendTagStatus(tagId, status) { // 把新状态发送给开发板
  // 构建地址：先用 replace(/\/$/, "") 移除开发板 URL 末尾的斜杠，
  // 再加上 /tag/<id>/status。用 encodeURIComponent 对 ID 做 URL 编码。
  const response = await fetch(tagUrl.replace(/\/$/, "") + "/tag/" + encodeURIComponent(tagId) + "/status", { // 发送请求并等待响应
    method: "POST", // POST = “ 这是新数据”( 我们正在改变棋盘上的内容) = “这里有
    headers: { "Content-Type": "text/plain", "X-Tag-Key": tagKey }, // 平文本正文+秘密密钥
    body: status, // 新状态单词本身
  });
  // 棋盘以它切换到的状态回答棋盘。 如果请求失败( W)response.ok 或是虚伪的
  // 答案是一个不同的词, 我们用错误停止, 这样呼叫者可以显示“ 未交付 ”。
  if (!response.ok || (await response.text()) !== status) { // 失败, 或者董事会确认另一个词
    throw new Error("Tag did not confirm " + status); // 停止错误, 呼叫者可以抓取错误
  }
}
