// components/pickPhoto.web.js - 选择照片(网络):浏览器自己的文件取取器
// 照片资料室也提供相机和照片资料库。
// a 返回有 { uri } (a JPEG, 最多为 1200 px) 图像源 { uri } (一个 JPEG, 最多为 1200 px) 的
// 电话应用程序使用 components/pickPhoto.js 取代()Expo 以平台选择文件, 例如 LiveMapScreen.web.js).
//
// 为什么"。web.js" 功能化 " :屏幕进口时 "pickPhoto", Expo 寻找 pickPhoto.web.js
// 网站的建立和使用 pickPhoto.js 排和排 排排排排 iPhone / Android 应用程序。 因此此文件
// 可能只使用手机上不存在的浏览器(文档、画布、 URL)。
//
// 给初学者的要点
// - "保证"是后来才来的,你这小子 `new Promise((resolve) => { ... })` 手工制成的单体:
//   当答案准备好( 照片或无效) 时, 我们致“ 决心 ”。 屏幕等待 `await`.
// - 浏览器没有“光选手”功能, 所以我们用一个把戏: 隐形
//   < input type= "file" > (与网站上的“上载文件”按钮相同), 并按代码单击。
export default function pickPhoto() { // 不需要任何杂语:我们用手建立诺言
  return new Promise((resolve) => { // 答案( 答案) 完成承诺
    // 构建隐藏的文件输入( 从未添加到页面中, 只点击)。
    const input = document.createElement("input"); // 以代码制作的 a'input >, 从未显示
    input.type = "file"; // 让它成为文件选择器
    // 只允许图片文件。
    input.accept = "image/*"; // 仅图片文件 (jpg, png...)
    // 用户关闭了拾取器, 却未选择: 回答无效。
    input.oncancel = () => resolve(null); // 关闭了它, 无需选择: 回答无效
    // 用户选择文件 :
    input.onchange = () => { // 选择了一个文件 :
      // 首选文件 `&&` 警卫们没有档案清单)。
      const file = input.files && input.files[0]; // 取取第一个选择的文件
      if (!file) return resolve(null); // 完全没有文件 : 回答无效并停止
      // 文件的临时地址, 以便浏览器可以以图片形式载入。
      const url = URL.createObjectURL(file); // 文件的临时地址
      // window.Image =浏览器自己的图像加载器(不是) React Native's '<图象>])。
      const img = new window.Image(); // a 浏览器图片装载器
      // 图片完成装入后运行。
      img.onload = () => { // 图片装入时:
        // 使大相机照片小化,使应用程序保持快速
        // k = 缩进系数,因此最长的侧面最多为 1200 px (C) 、 Math.min(1,...) = 永不扩大)。
        const k = Math.min(1, 1200 / Math.max(img.width, img.height)); // 缩放因数(1=保持大小)
        // 将图片绘制到较小大小的离屏幕画布上...。
        const canvas = document.createElement("canvas"); // 无形的绘图表面
        canvas.width = Math.round(img.width * k); // 新宽宽宽度
        canvas.height = Math.round(img.height * k); // 新高度新高度
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height); // 将小于图像的图片绘制到它上
        // ... 解开临时地址( 不再需要)......,
        URL.revokeObjectURL(url); // 空空临时地址
        // ... 并保存画布为 JPEG (85 种 质量), 放在“ 数据 URL ” 中: 整个图画是一体的
        // 长文本字符串, 即 < 图像源={ { uri}}} / > 可以显示的, 应用程序也可以保留在内存中。
        resolve({ uri: canvas.toDataURL("image/jpeg", 0.85) }); // 答:小照片作为 JPEG 的
      };
      // 文件不是浏览器可以读取的图片: 回答 无效。
      img.onerror = () => { // 无法读取的图片 :
        URL.revokeObjectURL(url); // 空空临时地址
        resolve(null); // 复复复无效
      };
      // 开始装入( 启动此触发点在装入或上方一线)。
      img.src = url; // 开始装入图片
    };
    // 打开浏览器文件选择器。
    input.click(); // 打开文件选择器
  });
}
