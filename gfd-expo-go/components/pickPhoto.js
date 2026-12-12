// components/pickPhoto.js - 选择照片(电话程序): iPhone / Android 照片资料库(展览-图像-采摘器)。
// a 返回有 { uri } 图像源的“ 承诺 ”, 或取消或拒绝访问时无效。
// 网络版本()components/pickPhoto.web.js打开浏览器的文件取件器。
//
// 为什么两个文件pickPhoto.js 和 pickPhoto.web.js)?
// 选择照片在手机和浏览器中完全不同。其他文件仅写
//   导入 pickPhoto "./构成部分////////////pickPhoto";
// 和 Expo 自动选择右文件:在它使用的网上 pickPhoto.web.js 如果它存在的话,
// 日期 于 iPhone / Android 用来用这个它用这个它用这个 pickPhoto.js两者出口的功能相同,结果相同,
// 所以屏幕上不需要关心他们得到了什么。
//
// 使用地点: My Dog 照片,编辑简介, 和画廊的添加瓷砖。
//
// 给初学者的要点
// - "保证 " 是一种晚到的价值(此处:在用户取了照片后)。
// - `async` 表示等待事物的函数; 表示其中的函数;里有里有 `await` 暂停直到一个承诺准备好。
//   打电话者说:Const照片=等待 pickPhoto(或) (或) pickPhoto(...) 时)
// - 将结果 { uri } 直接给予 < 图像源={...} / >。
import * as ImagePicker from "expo-image-picker"; // Expo图片库工具

export default async function pickPhoto() { // async = 此函数可以等待等待
  // 询问照片资料库一次(电话显示自己的许可箱)
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync(); // 等待用户对权限框的回复
  // 用户拒绝:给回无效(屏幕保留旧照片)。
  if (!permission.granted) return null; // 不允许 : 停, 没有选择
  // 开启手机照片库, 等待用户取照片或取消取消。
  // mediaTypes [“图像”]=仅照片(没有视频);质量0.8=为节省空间略微压缩。
  const result = await ImagePicker.launchImageLibraryAsync({ // 等待用户选择或取消
    mediaTypes: ["images"], // 仅照片, 没有视频
    allowsEditing: true, // 储蓄前的作物
    quality: 0.8, // 为节省空间略微压缩
  });
  if (result.canceled) return null; // 取消用户名: 未选中
  // result.assets 是所选文件的列表;我们取第一个在电话上的地址(uri)。
  return { uri: result.assets[0].uri }; // 归还照片地址
}
