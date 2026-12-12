// app.config.js - - 在 app.json.
// 用于 GitHub 网页网页 应用程序生命 https://<user>.github.io/good-friend-dog/,
// 因此网络建设需要将文件夹作为基本 URL。只有网站构建集 GH_PAGES_BASE;
// `npx expo start` 保持原点工作与以前一样。
//
// 是为了:, 花生酱 花生 Expo 阅读此文件( 与 app.json当它建造或开始
// 它是设置文件,而不是屏幕:电话上没有绘制任何内容。。,请看,
//
// 给初学者的要点：
// - module.exports 年老者 Node.js 出口的路线。 Expo运行此文件的工具
//   与 Node.js (不在应用程序内),所以它使用这种样式来代替“出口违约”。
// - process.env.SOMETHING 读作“环境变量” : 命令的设置
//   运行时( 例如), 例如, 举, 举, 举, 举, 举, 举, 举, 举, GH_PAGES_BASE⊿杆碞⊿
// - "... config" 的分布式“... config"复制了所有已经存在的环境(来自 app.json)),我们因此
//   仅添加或更改后面我们列出的少数设置。

// Expo 调用此函数,然后通过设置,从,然后从,然后从 app.json 以 `config`.
// 函数返回最后设置:旧设置加上我们的更改。
// REAL NFC (Dec 2026): the react-native-nfc-manager plugin adds the iPhone's NFC permission text and the
// "NFC Tag Reading" capability. It is only added when the package is installed (on the Mac, after npm install),
// so this Windows PC can still run `npx expo start` and build the website without it.
let NFC_INSTALLED = true;
try { require.resolve("react-native-nfc-manager/package.json"); } catch (e) { NFC_INSTALLED = false; }
const NFC_PLUGIN = ["react-native-nfc-manager", { nfcPermission: "Scan a dog tag to view its profile and record a meeting." }];

module.exports = ({ config }) => ({
  // 不让一切远离 app.json
  ...config,
  // REAL NFC: app.json's plugins, plus the NFC one when the package is there
  plugins: NFC_INSTALLED ? [...(config.plugins || []), NFC_PLUGIN] : config.plugins,
  // 网络设置: 保留旧设置(...) 、 包括config.web),然后设置显示的名称和颜色
  // ,“在主屏幕上添加”的名称, 电话上的地址栏颜色)
  web: { ...config.web, name: "Good Friend Dog", shortName: "GF Dog", themeColor: "#F2893B" },
  // 一种“条件?A:B”是指“如果条件,使用A,否则使用B”。,。
  // 如果 GH_PAGES_BASE 设置 (网站建设):添加 baseUrl,网站所在的文件夹。
  // 如果不是(正常) `npx expo start`:保持实验设置的原样。
  experiments: process.env.EXPO_PUBLIC_GFD_PUBLIC_WEB === "1" ? { ...config.experiments, baseUrl: "" } : process.env.GH_PAGES_BASE // 公共网络建设标志 "1" +% 站点在根端( 没有文件夹)
    ? { ...config.experiments, baseUrl: process.env.GH_PAGES_BASE } // GitHub 在其文件夹中建立 _____________________________________________________________________________________
    : config.experiments, // 既不设置设置 保持 app.json设置未更改设置
});
