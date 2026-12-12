// screens/WelcomeScreen.js - 应用程序打开时显示启动画面 :
// 位于橙色广场内的两个拼图狗一起点击(=应用程序标识),中的名字就出现在里
// 然后应用程序自己打开。 随便跳到哪里都行。
// App.js 显示此屏幕直到 onDone 被调用;它不是制表符导航的一部分。
//
// 如何到达这里:没有人会导航它。 App.js 先显示它,再显示它的,它先显示它,而它 `entered`
// 状态为虚假。当此屏幕调用时 onDone, App.js 翻转状态并显示标签。
// 数字:从虚拟狗牌上读不到任何东西, 并且没有改变任何东西。 它只得到一个道具, onDone.
// 关键选择(用简单的话来说):
// - “屏幕组件”只是一个函数,它返回要绘制的(JSX=) HTML- 象标签一样)。
// - "正确"是指父母通过的价值,就像函数参数。 onDone 是 a 的
//   调回道具:我们调回一个函数 告诉母体"我完成了" (数据下降,事件上升)
// - “国家”(国家)useState是一个屏幕记得的值;修改它重新绘制屏幕。
// - useEffect 屏幕首次出现后运行代码一次( 这里: 开始两个计时器)。
// - StyleSheet.create 底部将所有外观(大小、颜色)都保留在一个地方。
//
// iOS STYLE (Dec 2026, 团队请求) :的发射屏幕 iPhone 应用程序: 白白白的白页, 白白的白的白的白的白的白的白页,
// 以平面橙色应用程序图标(圆方形、无梯度、无光)和黑名符其实的标志。

// 导入: 将文件从 React 中所用的构建块带入构建块, 包括: 、 React Native 和我们自己的文件。
import { useEffect, useState } from "react"; // 勾勾勾: 状态( 模拟) 和效果( 运行一次)
import { Pressable, StyleSheet, Text, View } from "react-native"; // 我们绘制的建筑构件
// 主题 = 应用程序共享颜色() 和 白 的颜色theme.tint 即橙色的品牌, theme.text 黑色))
import { theme } from "../theme";
// 拼图Dogs = 我们画的两条狗一半; PopIn = 一个小的“看一看一看”动画。
import { PuzzleDogs } from "../components/Brand"; // 两只狗把艺术一半分给艺术
import { PopIn } from "../components/Motion"; // popp- in 动画助手

// `{ onDone }` 拉拉 onDone 螺旋桨的螺旋桨,从螺旋桨上取出。
export default function WelcomeScreen({ onDone }) { // 导出默认值 = App.js 能够导入此屏幕
  // 开始错误的连接( 分开狗)。 设置它为真正的重新绘制屏幕。
  const [joined, setJoined] = useState(false); // 双狗一起点击

  // 当屏幕显示时运行一次(末端的空 [ ] 表示“ 只一次 ” )。
  useEffect(() => { // 当屏幕显示时启动内置计时器
    // setTimeout跑跑跑跑跑跑跑跑跑跑
    const t1 = setTimeout(() => setJoined(true), 500); // 0.5秒后狗群一起点击
    const t2 = setTimeout(onDone, 2200); // 然后打开应用程序
    // 我们返回的函数是“清理” : 当屏幕消失时, 反应会运行它。
    // 取消计时器,所以他们不会在屏幕上发射 已经不存在的
    // (例如,用户在2.2秒之前被监听跳过)。
    return () => { // 清理功能
      clearTimeout(t1); // 取消“ 加入” 计时器
      clearTimeout(t2); // 取消“ 打开应用程序”计时器
    };
  }, []); // [ ]=仅一次

  // 劳尤特(外面在内部):????
  // 1. 按下 = 整个屏幕是一个大按钮;按下它 onDone (跳过内幕)。
  //    也是白页本身()styles.screen).
  // 2. 持有拼图狗的橙色圆形方形(应用程序标识,如应用程序图标)。
  // 3. 应用程序名称,仅在狗加入后才显示。
  // `joined ? (...) : null` 是一个长年的,“如果合并,绘制名称,否则一无所有。
  return ( // 屏幕绘制什么
    <Pressable style={styles.screen} onPress={onDone} accessibilityLabel="Open the app">
      <View style={styles.logo}>
        {/* 合并为 ={joined} : 开始时分开, 0. 5 s 时间计时后一起分开 */}
        <PuzzleDogs size={104} joined={joined} />
      </View>
      {joined ? ( // 狗加入后 名字才会出现
        <PopIn delay={200}>
          <Text style={styles.name}>Good Friend Dog</Text>
        </PopIn>
      ) : null}
    </Pressable>
  );
}

// STYLES: 全部的屏幕外观, 创建过一次( ) () )StyleSheet.create).
const styles = StyleSheet.create({
  // 伸缩度:1=“占用所有可用空间”,因此,白色页面(和自控区域)填充整个屏幕。
  // 将所有东西都集中到中间;差距=标识与名称之间的空间。
  screen: { flex: 1, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center", gap: 20 },
  // 标志:平平橙色广场 iOS 冷却的角落(其大小约22.%),没有阴影。
  logo: {
    width: 150,
    height: 150,
    borderRadius: 34,
    backgroundColor: theme.tint,
    alignItems: "center",
    justifyContent: "center",
  },
  // 应用程序名称: 28 pt 粗 字 iOS 黑色, 带有小字母间距 苹果用于大标题。
  name: { fontSize: 28, fontWeight: "700", color: theme.text, letterSpacing: 0.3 },
});
