# Good Friend Dog — Xcode 16.2

此副本使用 Expo SDK 53 和 React Native 0.79.6。应用的原生 NFC 读卡代码和 iOS NFC Tag Reading 权限均保留。

1. 在 `GoodFriendDog_v2` 运行 `npm ci`。
2. 在 `GoodFriendDog_v2/ios` 使用 CocoaPods 1.16.2 运行 `pod install`。
3. 用 Xcode 16.2 打开生成的 `GoodFriendDog.xcworkspace`。
4. 在 GoodFriendDog target 的 Signing & Capabilities 选择支持 NFC Tag Reading 的开发团队。保留现有标识符，或使用该团队拥有且启用了 NFC 的 App ID。
5. 在 Edit Scheme 中将 Run 的 Build Configuration 设为 Release，再选择已配对的 iPhone 并运行。Release 会把 JavaScript 资源一并打包。

实际读标签需要带 NFC 权限的签名以及实体 NDEF 标签。与团队共享资料的功能还需按原交接文档配置 Node-RED 服务。

Personal Team 无法签发 NFC Tag Reading。供个人账户签名的构建可将应用 target 的 `Code Signing Entitlements` 设为 `GoodFriendDog/Personal.entitlements`，并在构建环境中设置 `EXPO_PUBLIC_GFD_IOS_MANUAL_TAG=1`。Tap 页面会改为手输狗牌编号，并通过原服务器验证及记录会面。默认工程保留 NFC 权限。
