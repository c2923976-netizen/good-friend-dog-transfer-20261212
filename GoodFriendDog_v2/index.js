// index.js - 应用程序启动时运行的第一个文件( “ 输入点 ” )。
//
// 其用途在于:它将我们的主要组成部分(pp,从,从的,从的,从 App.js至 Expo, 如此, Expo 已知
// 您几乎不需要更改此文件。!!。
//
// 给初学者的要点：
// - "进口"带来另一个文件(或图书馆)中的代码, 所以我们可以在这里使用。
//   另一文档必须“输出”该代码才能起作用。
// - “组件”是一个函数,返回屏幕上应该显示的功能。,
//   最大屏幕 : Good Friend Dog 活在其中 活在其中 水 水 水 水 水浇

// registerRootComponent: 帮助者来自 Expo 以一个组件启动应用程序的库库
import { registerRootComponent } from 'expo';

// 我们的全套应用软件 App.js“./App” 是指“档案” App.js 在同一文件夹中。
import App from './App';

// registerRootComponent 调 调 电话 AppRegistry.registerComponent('main', () = > App); 和
// 它还确保您是否在入 Expo 或以土生土长的建筑
// 环境的适当设置环境的设置
// 以明白的文字: "Expo,请在应用程序打开时显示 App iPhone.
registerRootComponent(App); // 开始应用程序: 应用是第一个( root) 元素被抽取
