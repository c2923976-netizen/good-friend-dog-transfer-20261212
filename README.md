# Good Friend Dog

2026 年 12 月 12 日ReportFound 版 · [给 GitHub 维护者的更新说明](GITHUB-UPDATE.md)

## 演示登录和互聊

打开 App 后，在 **Sign in** 选择一个已有身份，或在 **New profile** 填写姓名和狗名后点击 **Join as new user**。在 **My Dog → Settings → Sign out** 切换身份。仅用于课堂演示，任何人都可选择已有身份并查看该身份的消息。请只使用演示数据和可信局域网。

| 聊天用户 | 狗狗 | NFC 狗牌 |
|---|---|---|
| Huanxu An | Lucky | GFD-3F9C |
| Ma Wenjun | Mochi | GFD-7A21 |
| Yu Haoyang | Coco | GFD-9B55 |
| Peng Yanqiao | Bobo | GFD-2C08 |

用两台手机选择不同身份，进入 Messages 互发消息。保持两端在线，约每两秒同步一次。最近的聊天排在顶部。标有 Simulated reply 的内容是离线演示回复。新建身份不会自动注册实体 NFC 狗牌。当前定位硬件只连接 Lucky。

## ReportFound 最新更新

保留当前账号和狗牌绑定。GFD-7A21 始终对应 Ma Wenjun 的 Mochi。只有 Mochi 自身为 Lost 时，该贴纸才显示找回功能。正常扫码仍展示主人资料并记录见面。走失时可联系主人、确认发送手机选点、点击 Report found → Confirm found。确认后通知主人并将该狗牌恢复为 identity。仅扫码不解除走失，不增加拼图。演示账号无密码，请用模拟数据。

相对 LostHelp 版的源码变动如下。两版 services/server.js 都需要保留 postNfcFound。合并时沿用目标仓库的环境配置。Node-RED 需要同步更新扫码、报告找到、消息处理三个逻辑，新增 POST /gfd/interactions/found。现有流程共 48 个节点，13 个 HTTP 入口。合并后重启 Node-RED，重新加载 Expo Go，原生版需重新编译。历史资料以本页顶部为准。

- GoodFriendDog_v2/components/LostHelp.js
- GoodFriendDog_v2/data/tagSimulator.js
- GoodFriendDog_v2/screens/DogResultScreen.js
- GoodFriendDog_v2/services/server.js
- gfd-expo-go/components/LostHelp.js
- gfd-expo-go/data/tagSimulator.js
- gfd-expo-go/screens/DogResultScreen.js
- gfd-expo-go/services/server.js
- server/flows.json
- server/nfc-found-function.js
- server/nfc-scan-function.js
- server/sync-nfc-functions.cjs

离线验证请在解压根目录执行 node test-found-test.cjs 和 node test-found-ui.cjs，再执行原有测试。不要操作真实狗牌或发送真实位置。

## 此前的 LostHelp 更新

两版 App 都要合并 App.js、data/tagSimulator.js、screens/TapScreen.js、screens/DogResultScreen.js、screens/ChatScreen.js 和新增的 components/LostHelp.js、components/LostHelp.web.js。同步更新 server/flows.json 与 server/nfc-scan-function.js，保留流程中的 gfd_nfc_scan_fn、gfd_send_fn 两处改动。重启 Node-RED 后再测试。只更新前端无法识别走失状态。

以 Ma Wenjun 登录并将 Mochi 设为 Lost，另一台手机以 Huanxu An 登录，扫 Mochi 贴纸或输入 GFD-7A21。应直接出现红色走失卡，允许发消息、拨号和分享发现地点。扫描不会增加见面数或拼图，也不会解除 Lost。选择 Share sighting location 后允许手机定位，轻点地图修正，确认发送后，主人在聊天里点 Open in Maps。取消时不发送。网页端仅提示联系主人，位置选择在手机端。

演示身份没有密码。位置会保存在本机 Node-RED 聊天中，请用模拟点验证。公开版用示例电话，请勿拨打。离线测试 test-lost-help.cjs 使用内存数据，无需连接硬件。

## 在另一台电脑运行

以下命令从解压后的 GoodFriendDog-Mac 根目录执行。首次恢复依赖需要联网。建议使用 Node.js 24 和 npm，USB 桥接在 Mac 上需要 Python 3。只合并源码到 GitHub 时不必先安装依赖。docs 中保留了早期交接资料，启动、用户绑定和测试以本页为准。

## 1. 配置网络并启动 Node-RED

新 Mac 和 iPhone 使用同一个可信局域网，也可以让 Mac 加入这台 iPhone 的个人热点。打开第一个终端运行

```sh
node setup.cjs
```

若列出多个地址，按提示选连接手机的网卡，运行对应的命令，例如 `node setup.cjs 192.168.1.20`，请换成自己的地址。配置成功后继续运行

```sh
cd server
npm ci
npm start
```

保持终端开启。在 Mac 打开 http://127.0.0.1:1880/gfd/ping 可检查服务。项目默认关闭 Node-RED 网页编辑器，流程见 server/flows.json。请勿将端口直接开放到公网。客户端标识会写进 App，不能用作生产环境的账号认证。

## 2. 接入现有狗牌

把原来的 ESP32-S3 通过 USB 数据线插到新 Mac，关闭占用串口的监视器。第二个终端运行

```sh
python3 gfd_usb.py
```

如果检测到多个串口，运行 `ls /dev/cu.*`，拔插对比后指定新增端口，如 `python3 gfd_usb.py /dev/cu.usbmodem1234`。保持桥接运行。原板通常无需重刷。hardware/S3 中有 Arduino 源码和配置样例，本源码包不含本机编译的 bin 文件。

## 3. 运行 Expo Go 版

第三个终端运行

```sh
cd gfd-expo-go
npm ci --legacy-peer-deps
npx expo start --lan --port 8082 --clear
```

用 iPhone 相机扫描新二维码，在兼容 SDK 58 的 Expo Go 中打开，允许本地网络访问。登录和聊天需要保持 Expo 与 Node-RED 运行。要连接实体狗牌时再运行 USB 桥接。

## 4. 安装独立 iPhone 版

原工程采用 Xcode 16.2、CocoaPods 1.16.2 和 Expo SDK 53。请在 Mac 上运行

```sh
cd GoodFriendDog_v2
npm ci --legacy-peer-deps
cd ios
pod install
open GoodFriendDog.xcworkspace
```

在 Xcode 的 GoodFriendDog target 中开启自动签名并选择自己的 Team。使用免费 Personal Team 时，在 Build Settings 的 Code Signing Entitlements 中为对应配置选择 `GoodFriendDog/Personal.entitlements`。保留原来的 Bundle ID 需要有相应签名权限。在 Edit Scheme 的 Run 中选择 Release，再选已启用开发者模式的 iPhone 运行。独立版不需要 Expo 开发服务器，硬件联动仍需 Node-RED 和 USB 桥接。

## 5. 换机后验证

- 地图按钮为橙色时显示，灰色时隐藏。Friends 是狗狗照片，Dog parks 是绿底树，Vets 是蓝底白加号，Lost alerts 是红底白叹号。四个开关互相独立。Lucky 有坐标时保留头像。周围七个示例点标有 Demo，不代表真实好友、设施或走失事件。
- 以 Lucky 登录后，打开地图和手动刷新会请求物联卡基站定位，可能消耗流量并向定位服务提交基站信息。精度受网络环境限制。切换筛选不请求定位。
- Mochi 贴纸编号是 GFD-7A21。独立版沿用 iPhone 快捷指令的 NFC 自动化。触发后将当前日期格式化为 `yyyyMMddHHmmss`，把格式化日期变量紧接在下方网址末尾，再用 Open URLs 打开文本。请勿插入空格或换行。

```text
cn.edu.xjtu.cpd.goodfrienddog://meeting?tag=GFD-7A21&request=tag-
```

- 选择 Huanxu An（Lucky）登录后，确认能打开 Tap 详情、看到主人联系方式、见面数和拼图更新。短时间重复扫描有防重机制。自动化保留在原手机，换手机需重建。Expo Go 可手动输入标签编号，原生链接指向独立 App。
- 离线模拟测试在安装依赖后从根目录运行 `node test-login.cjs`、`node test-owners.cjs`、`node test-map-demo.cjs`、`node test-cell.cjs`、`node test-replies.cjs`、`node server/test-nfc.cjs` 和 `node server/test-nfc-ui.js`。

## 迁移范围

首次执行 setup.cjs 会生成 server/network.local.json 和两版的 .env.local。原手机旧安装包仍使用旧配置。换机需重新扫码或重新编译安装。以后局域网地址变化时可重跑配置，重启服务并重新加载 Expo，必要时重新编译独立版。

本包不含个人证书、签名私钥、Wi-Fi 密码、历史聊天、定位和见面记录、手机本地存档、已安装依赖或构建缓存。请保留旧设备上的数据。解压后若有 SHA256SUMS，可在首次运行前用 `shasum -a 256 -c SHA256SUMS` 核对。
