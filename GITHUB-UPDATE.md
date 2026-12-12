# 2026-12-12 晚版交接

这份快照供另一台电脑合并到现有仓库。完整源码在 GoodFriendDog-Mac 目录。先在目标仓库查看 git status 和现有分支，保留未提交工作和仓库自己的 .git、.github、证书与本地配置。按目录逐项合并，避免把整个工程重复嵌套一层。已有同名文件请先比较差异，尤其是团队其他成员也改过的文件。

## 本次主要变化

- 两版都更新了 App.js、data/mock.js、data/tagSimulator.js、screens/DemoLoginScreen.js、screens/SettingsScreen.js、screens/MessagesScreen.js 和 screens/LiveMapScreen.js。两套依赖版本不同，分别保留各自的 package.json、package-lock.json、app.json 和原生工程。
- 聊天通过 Node-RED 同步，支持选择身份、新建用户、退出和消息置顶。登录后主人、狗名、照片、狗牌、联系人和个人状态会跟随身份切换。对应关系见 README.md。演示手机号使用虚构号码。
- server/flows.json 包含 45 个节点和 12 个 HTTP 入口。用户列表和启动时的 NFC 配对更新保留原有用户编号，不清空消息。若仓库已有更新的流程，请合并 gfd_users_list_fn 和 gfd_nfc_seed，并核对聊天、定位和 NFC 接口。此版本沿用手机上实际运行的功能，不要通过旧手册覆盖新版代码。
- 对比手机运行环境，迁移版将两版 services/server.js、server/settings.lan.cjs、server/package.json 和 gfd_usb.py 改为使用新电脑的配置或串口。请同时带上 setup.cjs 和 .gitignore。GitHub 上如果已有 .gitignore，合并规则并保留原有规则。
- hardware/S3 保留 ESP32-S3 源码、分区表和配置样例。编译产物和本地参数不提交。独立版需要在 Mac 上由自己的 Xcode 签名。
- 此包没有改造 GitHub Pages 部署。将代码上传 GitHub 后，局域网聊天和硬件仍需要运行 Node-RED。Expo Go 开发版还需要运行 Expo 服务。

## 合并后验证

按 README.md 恢复依赖。以下测试使用本地模拟数据，不向真实聊天或设备写入记录。

```sh
node test-login.cjs
node test-owners.cjs
node test-map-demo.cjs
node test-replies.cjs
node test-cell.cjs
node server/test-nfc.cjs
node server/test-nfc-ui.js
```

在两台手机上选择不同名字，测试新联系人出现、发送 hi、对方回复、退回列表通知、切换聊天置顶、退出换人。再分别登录四个账号核对 My Dog 的主人、照片和狗名。

提交前检查 git diff --stat 和 git diff --cached --name-only。请勿提交 .env 文件、network.local.json、arduino_secrets.h、签名文件、聊天、位置或 Node-RED 运行时数据。SHA256SUMS 仅供解压验证。若原仓库已跟踪敏感文件，新增忽略规则不会撤销原有跟踪。公开仓库前请确认照片和团队姓名可以发布。
