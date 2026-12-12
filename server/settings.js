// server/settings.js — Node-RED 设置设置 Good Friend Dog 服务器服务器
//
// 这份资料是:,你到底想干什么?????????????????? Node-RED 读取此文件时, 它会启动( 在此文件夹中“ npm start ” )。
// 改变的只有几样东西 Node-RED正常设置 : 、 豆腐
//   - 服务器监听端口为 1880，这是 Node-RED 的默认端口。
//   - CORS:让应用程序的网络版本(另一个地址上的页面) 调用我们的服务器,
//   - 内存存储: 保存文件中的聊天和狗牌模式, 这样重新启动不会丢失它们。
//
// 如何启动服务器(在笔记本电脑上):, 来, 来, 来
//   cd “群集工程/服务器”
//   npm 开始于 npm
// 然后打开开 http://localhost:1880 浏览器中显示流( 服务器的“ 程序” )。
// 电话在同一时间 Wi-Fi 达到它, http://<the 膝上型计算机的 IPv4 地址 >: 1880 (找到它时有: ipconfig)。
//
// module.exports {...} 是如何一个 Node.js 文件将对象交给任何装载对象的人(此处:) : : : : ; : ; : ; Node-RED).
module.exports = { // 设置对象 Node-RED 将改为
  // 端口: 此计算机上服务器的“ 门号 ”。
  uiPort: 1880, // Node-RED 监听 1880 端口
  // uiHost "0.0.0.0"=听每一个网络的 膝上型电脑,所以手机用同一台, 手机用同一个, 手机用同一个 Wi-Fi 能够达到它 达
  // (没有它,), Node-RED 第一次,Windows问是否允许
  // Node.js 网络上:仅允许私人网络(家/热点)使用。
  uiHost: "0.0.0.0", // 所有网络, 不只是本地主机

  // 包含流程的文件( 您在编辑器中看到的框和线条)。 它包含在此文件夹中。
  flowFile: "flows.json", // 保存的流流文件名
  // 漂亮: 写, flows.json 换行,因此更改易读 GitHub.
  flowFilePretty: true, // 可读可读 JSON 与换行线符

  // CORS = “Cross-Origin资源分享”网页仅可拨打另一个地址,如果该地址
  // = 任何页面都可以调用我们的/gfd/...终点(对于在,用于在
  // 家庭/学校 Wi-Fi; 真正的产品只列出自己的网址)。
  httpNodeCors: { // 为我们 HTTP 终点点
    origin: "*", // 允许从任何网页调用
    methods: "GET,PUT,POST,DELETE", // 哪些类型的请求被允许
  },

  // 流保存数据的地方(“ 字符串” )
  // 以重开游戏为生,聊天和狗牌模式。 Node-RED 每隔30秒写一次文件
  contextStorage: { // 储存流量数据(EXTR)
    default: { module: "localfilesystem" }, // 上下文, 另作为磁盘上的文件
  },

  // 登录 : “ info” 打印终端中的正常信件( 启动、 错误)。
  logging: { // 什么什么是 Node-RED 打印时使用的指纹
    console: { level: "info", metrics: false, audit: false }, // 仅普通信件, 不额外统计
  },

  // 编辑的外观( 可选的) : 标题, 这样团队可以知道这是哪个服务器。
  editorTheme: { // 的一 Node-RED 编辑编辑器
    page: { title: "Good Friend Dog server" }, // 浏览器选项卡标题
    header: { title: "Good Friend Dog server" }, // 编辑器顶栏标题
    projects: { enabled: false }, // 关闭“ 项目”( Git) 功能
  },
};
