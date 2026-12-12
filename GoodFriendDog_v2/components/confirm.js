// components/confirm.js — an iOS "你确定吗?" 手机和网上的弹出,我猜是的
//
// 团队反馈(Dec 2026):滑到因意外失落的迷路 报告说狗马上丢失了狗。现在应用程序询问
// 首先, 弹出像 iOS:一个标题、一条消息、“取消”和红色按钮。
//
// 给初学者的要点
// - 上 iPhone / Android, React Native's Alert.alert 显示实际系统弹出。它的按钮有一个,它按钮有一个按钮
//   `style`: "取消 " (大键、闭合)或 "破坏性 " (红色,用于严重行为,如失传)。
// - 在网络浏览器 Alert.alert 什么都没有做,所以我们用浏览器自己的 window.confirm
//   (对 OK 返回为真, 取消返回为假)。
// - Platform.OS 告诉我们应用程序的运行地点: "ios", "and mid" 或"web"。
//
// 如何使用: 确认({ 标题、 消息、 是、 危险} { () = > { ) {. 如何在 是... } 上做什么 )
import { Alert, Platform } from "react-native"; // 系统弹出式+该应用程序运行的平台

// 一次只问一个问题(小组反馈,2026年12月:“幸运失落报告”两次问)。
// `open` = 问题现在在屏幕上; `closedAt` = 回答最后一个(中秒)时。
// 第二个问题虽然尚未解决,但被忽略,或在其之后半秒之内。
let open = false;
let closedAt = 0;
function done() { // 每次回答一个问题,都叫唤
  open = false; // 屏幕上不再有任何问题
  closedAt = Date.now(); // 记念它关闭时
}

export function confirm({ title, message, yes, danger }, onYes) { // 提问; 运行 onYes 只有在用户同意的情况下
  if (open || Date.now() - closedAt < 500) return; // 已经问了,或刚刚回答:你们不要管这个
  open = true; // 将一个问题标为未结
  if (Platform.OS === "web") { // 在 Web 浏览器中 Alert.alert 无无无无无无
    // window.confirm 停止页面直到用户回答;真实 =他们按好了
    const ok = window.confirm(title + "\n\n" + message);
    done(); // 回答的问题
    if (ok) onYes(); // 仅对 OK 仅执行动作
    return; // 停止此站点: 不需要下面的电话部分
  }
  Alert.alert( // 电话: 显示真实 iOS / Android 弹出
    title, // 粗粗圆顶行
    message, // 标题下文字
    [ // 按钮
      { text: "Cancel", style: "cancel", onPress: done }, // 取消取消仅结束问题
      {
        text: yes, // 标签上的“是”按钮, 甜甜甜甜 e.g. " 失传报告 "
        style: danger ? "destructive" : "default", // 严重动作的红色按钮
        onPress: () => { // :结束问题,然后采取行动,然后,然后,
          done(); // 回答的问题
          onYes(); // 运行调用者要求的
        },
      },
    ],
    // Android:在弹出弹出后再敲门,也关闭了它,所以下一个问题被允许再次
    { onDismiss: done }
  );
}
