// components/TagModePicker.js — 狗牌的四种模式，参考团队设计稿 GoodFriendDog-TAG-English.pdf
// 以及 2026 年 12 月的草图。每种模式像书里的一页。
//
//   展开 Friend：    [ FRIEND（大卡片）   |  |  |  ]
//   展开 Identity：  [  | IDENTITY（大卡片）   |  |  ]
//   展开 Lost：      [  |  | LOST（大卡片）   |  ]
//   展开 Check-in：  [  |  |  | CHECK-IN（大卡片）   ]
//
// 当前模式占据横栏的大部分，卡片显示图标、TAG、模式名称和用途。
// 其余三种模式只露出带图标的窄页边。当前模式之前的页边叠在左侧，
// 之后的叠在右侧，效果像把书翻到这一页。
//
// 向左滑时，下一页滑出并展开，原来的大卡片缩成左侧的一条页边。
// 向右滑可返回前一页。页面跟随手指移动，滑到首尾时有回弹，
// 每跨过一页会有轻微的触觉反馈。松手后会弹到最近的一页，
// 快速拨动会继续翻到下一页。也可以点选页边来打开对应模式。
// 所有页共用一个 Animated.Value（pos，0 到 3 对应展开页），PanResponder 跟踪手势。
// 由父组件传入 selected，通过 onSelect 回传选择事件（W5S2, E3）。
//
// 位置：My Dog 页的白色狗牌卡片。主人用它设置
// 智能狗牌的 Friend、Identity、Lost 或 Check-in 模式。
//
// 给初学者的要点
// - “组件”是一种函数,返回在屏幕上(JSX, 以JSX写成)的绘图功能 HTML- 类似标签)。
// - “Props”是指父屏幕给一个组件的输入,如函数的参数。
//   其中一个有三种道具:
//     选中 = 现在所选择模式的代号( 选择模式) (% 1)e.g. "朋友 " ) ) ) ) : : : :
//     onSelect  = 当用户选择另一种模式( “ 活动由” 父) 时, 我们调用一个函数
//     dimOthers = 真实/假的;当其他模式看起来变淡( 狗丢失时使用)
//   组件本身不会改变模式: 它只通过父询问父 onSelect,
//   父母返回新 `selected`这是"数据下降,事件上升",我...,我...,我...,我...,我...,我...
// - “国家”(国家)useState是一个值,该值是元素在绘图之间记住的值;修改它重新绘制屏幕。
// -"恢复"("恢复")""""""""""""useRef)是两个抽取之间也存活下来的框,但改变它们并不重划。
//   我们用它们来进行动画值和数据 剪切代码必须随时读取。
// - Animated.Value 是一个特殊的数字,可以顺畅地从一个价值滑行到另一个价值。
//   给 `pos` 数字是: 0 = 朋友打开, 1 = 身份, 2 = 遗失, 3 = 报到, = 登记,豆
//   和 1.5 意指“从身份转换为迷失的半程”(手指拖动时)。
//   “ 内插” 将一个数字转换成其他数字( 位置、 宽度),
//   所以每页的页都通过改变而一起移动 `pos`.
// - PanResponder 是 React Native用于跟踪手指的工具(一个“pan” = 拖动手势)。
//   它让我们回想起:拖动开始的时候, 手指动的时候, 当手指放走的时候。
import { useEffect, useRef, useState } from "react"; // 钩钩: 绘制后运行代码, 重恢复, 状态
import { Animated, PanResponder, Pressable, StyleSheet, Text, View } from "react-native"; // 动动、手指追踪和基本组成部分
// 即刻图标集(每页的小图示)。
import { MaterialCommunityIcons } from "@expo/vector-icons";
// 每种模式(绿色、蓝色...)的颜色, 与狗牌屏幕共享, 以便它们总是匹配。
import { TAG_COLOURS } from "./TagScreen";
// 嗡嗡声使电话振动一个小的“点击”(在网上什么也不做)。
import { buzz } from "./Haptics";

// 四个模式, 从左到右顺序排列。 它们在列表中的位置 (0..3) 是数字 `pos` 用途。
// id = 应用程序其他用途的名称,标签 = 开放页面上的大名,
// 表示 = 图标名称下的短线。
const MODES = [
  { id: "friend", label: "Friend", meaning: "Meets a friend", icon: "account-multiple" }, // 第0页
  { id: "identity", label: "Identity", meaning: "Every day", icon: "card-account-details" }, // 第1页
  { id: "lost", label: "Lost", meaning: "Reported lost", icon: "map-marker-question" }, // 第2页
  { id: "checkin", label: "Check-in", meaning: "Park or vet", icon: "calendar-check" }, // 第3页
];
// 最后一种模式(3)的索引。 用于停止页面经过右端的页数。
const LAST = MODES.length - 1;
// 封闭页面(“页面边缘”)的宽度 : 酒吧的11 %, 但从不薄于 30 px 或大于 44 px。
// 所以在任何手机上,开放页面 得到大约三分之二的酒吧, 每一个边缘(84 px high) 仍然很容易被打开。
function edgeFor(width) {
  return Math.max(30, Math.min(44, width * 0.11)); // 11 平方公尺,在30至44平方英尺之间
}
// 上页页边的页面页边边最远处的邻居(向开放页面前)。顶页页头的页面隐藏着
// 部分,所以你只看到圆角 偷看出来,像堆叠的页面。
const TUCK = 18;
// 用于下面的每个春季动画设置。
// useNativeDriver:假 = 运行动画 JavaScript需要它,因此它也在网上运作。
const SPRING = { friction: 8, tension: 60, useNativeDriver: false }; // 软软的, 页面般的春天

// 组成部分本身。 `{ selected, onSelect, dimOthers }` 等离子体对象。
// 它返回奶油条 里面有四页 来
export default function TagModePicker({ selected, onSelect, dimOthers }) {
  // sel = 选定模式的编号(0..3)。 findIndex 找不到 -1 给 -1, 如此,所以这样 Math.max(0,...) 返回到 0。
  const sel = Math.max(0, MODES.findIndex((m) => m.id === selected));
  // 栏的宽度像素一样。 我们只能在条纹绘制一次后才知道它( 参见) onLayout )),它开始于 0。
  const [width, setWidth] = useState(0);
  const [live, setLive] = useState(sel); // 页面现在打开(在拖动时跟随手指)
  const [lets, setLets] = useState(0); // 指数指释放,所以即使模式不改变,页页也会固定
  // 主要动画编号(0..3)。 useRef.目前维持着SAME Animated.Value 整个一生
  // 组件; 平平面, `new Animated.Value()` 每改一次,每换一次,就再换一次, 一对,一
  // 动画会回到开始
  const pos = useRef(new Animated.Value(sel)).current;
  const lift = useRef(new Animated.Value(0)).current; // 1岁,手指紧紧的紧紧的紧紧的紧

  // 手指必须移到多远才能翻过一页: 翻过一页时, 大页边缘的距离
  // 从一页到下一页(横边减去四边)。所以页边就放在你的手指下面。
  const EDGE = edgeFor(width); // 此栏的一页边宽度
  const turn = width - 4 * EDGE; // 页面转一页,手指动像素

  // 重 : PanResponder 曾经制作过一次, 因此它读取这里的最新值
  // 为什么: 下方的回回调只创建一次( 第一次绘制)。 如果他们使用 `sel` 或 `width`
  // 直接看他们从第一次画图中 一直看到旧的价值观,我们从每幅画上复制,
  // 输入此中的最新值 新的值和新值 新的值和新值,最近 `now` 复回读 `now.current.something` 而不是。
  //   单位 = 指向翻转一页的手指移动等量
  //   sel = 选择模式编号
  //   开始 = 在哪里 `pos` 当手指被击倒的时候,
  //   值= `pos` 此时
  //   = 哪个页面现在打开(全号)
  //   onSelect 父母的最新回电
  //   拖曳 = 指在巴上时为真 ; = 指在巴上时为真 ; = 指在巴上时为真 ; = 指在巴上为真 swipeEnd = 当最后一个剪接结束( 毫秒) 时 = 当最后一个剪接结束 (毫秒) =
  //   选择 = 最新的选取函数(定义更远)
  const now = useRef({ unit: 1, sel: sel, start: sel, value: sel, live: sel, onSelect: onSelect, dragging: false, swipeEnd: 0, pick: null });
  // `> 0 ? ... : 1` 在宽度被确定之前避免除以 0。
  now.current.unit = turn > 0 ? turn : 1;
  now.current.sel = sel; // 将新选择的模式复制到框中
  now.current.onSelect = onSelect; // 和父母的最新回调

  // 跟踪哪个页面被打开; 每当新页面打开时单击( 令人兴奋)
  // useEffect 代码运行后,该组件被绘图。在结尾处的空列表 [] 表示“仅一次,在
  // 第一次抽取"。 addListener 每次调用我们的函数 `pos` 更改(移动时每秒有多次更改)。
  useEffect(() => { // 第一次抽取后开始监听
    const id = pos.addListener(({ value }) => { // 听 pos; id 让我们以后停止听
      now.current.value = value; // 记住 pos 的位置
      // 圆到最近的整页,并保持在0..LAST(橡胶带可以略微超出)内。
      const open = Math.max(0, Math.min(LAST, Math.round(value)));
      // 只有当我们跨入新页面时:记住它,重新绘制页面内容,并振动一次。
      if (open !== now.current.live) {
        now.current.live = open; // 记得新页面
        setLive(open); // 以打开新页面重新拖放
        buzz("select"); // 每个页面点击小小
      }
    });
    // “清理”:函数返回 useEffect 当部件消失时运行。
    // 它删除了听众, 使听众不再在背景中运行。
    return () => pos.removeListener(id);
  }, []); // []=仅指第一个抽取

  // 选择页面上的结算( 后有自控、 剪贴或当应用程序更改模式)
  // [塞尔,让我们]的意思: 每当,再跑 `sel` 或 `lets` 更改。
  // `...SPRING` (“分散”操作员)复制摩擦、紧张和 useNativeDriver 对象。
  // 安全网(团队反馈,2026年12月):有时春季被中断(弹出问题冻结了
  // 或屏幕被隐藏,而失掉的屏幕打开),页数则半翻,
  // 显示的颜色不对。 所以,0.9秒后, 如果酒吧里没有手指, 我们把页面完全放在选中的上面。
  useEffect(() => { // 绘制后解决页面
    pos.stopAnimation(); // 停止任何动画还在运行
    Animated.spring(pos, { toValue: sel, ...SPRING }).start(); // 弹出到所选页面
    const check = setTimeout(() => { // 安全检查, 稍后运行 :
      if (!now.current.dragging) pos.setValue(now.current.sel); // 栏栏上没有手指: 完全划到所选页面上
    }, 900); // 900毫秒=0.9秒
    // 清理: 更换新地址, 取消安全检查。
    return () => clearTimeout(check);
  }, [sel, lets]); // [sel, lets] = = 当其中之一更改时再运行

  // 告诉父母选择了哪种模式。 setTimeout(..., 0) = "在触摸完成之后": 父
  // 可能显示一个“你确定吗?” 弹出,然后在触摸中打开它,混淆动画。
  // 点击鼠标在被忽略的 擦拭后立即出现的鼠标( 在 Web 上, 鼠标在被擦拭后也放手)
  // 其下页的点击数,因此该问题被两次问过)。
  function pick(id, fromSwipe) { // ID = 选择模式; 、 酸 、 酸 、 酸 fromSwipe = 翻转后的真实
    if (!fromSwipe && Date.now() - now.current.swipeEnd < 400) return; // 鼠标擦拭后右键单击:忽略它
    setTimeout(() => now.current.onSelect(id), 0); // 告诉家长,在触摸完结之后
  }
  now.current.pick = pick; // 存储浏览代码的最新选择

  // 剪接处理器。 它被创建一次( ) ( S)useRef(......)然后扩散到下面的酒吧
  // 与 {... 和 {{... 和 {{{{{{{{{{{{pan.panHandlers在每个回调中 `g` ("眼神") 指针的号码是:
  //   g.dx / g.dy 手指从下移(像素)起向上移/向下移动多远
  //   g.vx        = 它放手时移动侧侧道的速度多快(每毫秒像素) = = 移动侧道的速度多快 =
  const pan = useRef( // 做一次剪接器,再留着
    PanResponder.create({ // 手指回响:
      // 仅次于侧面移动就占了上风( 点击仍然会转到页面上, 上下移动会滚动屏幕) )
      // (超过6个Px侧面, 多于上下), 和更多侧面, 而不是上下下下下下
      onMoveShouldSetPanResponder: (e, g) => Math.abs(g.dx) > 6 && Math.abs(g.dx) > Math.abs(g.dy),
      // 一旦我们有手指,不要让父母亲(或父母亲)来做e.g偷中半卷。
      onPanResponderTerminationRequest: () => false,
      // "慷慨"= 刷子已经开始,它是我们的。
      onPanResponderGrant: () => {
        // 上面的安全网等待,真事。
        now.current.dragging = true;
        // 任何春天都不许动 书页都不要动 都别动
        pos.stopAnimation();
        // 记住起点; 每一个动作都从这里测量。
        now.current.start = now.current.value;
        // 稍微缩小页数(升到1), 以显示它们被“捡起来”了。
        Animated.spring(lift, { toValue: 1, ...SPRING }).start();
      },
      // 手指动的时候打了好多次电话 来
      onPanResponderMove: (e, g) => {
        // 左手指 左手指 翻到下一页(如翻转书本页面),过它抵制的终点
        // 像素移动, 每页像素 = 我们翻转了多少页。 最小值, 因为左( 负 dx) = 前方。
        let p = now.current.start - g.dx / now.current.unit;
        // 橡胶带:在两端之外, 运动数只有30%, 所以感觉有点紧张。
        if (p < 0) p = p * 0.3;
        if (p > LAST) p = LAST + (p - LAST) * 0.3;
        // 立即移动页面( 没有动画) 以跟随手指。
        pos.setValue(p);
      },
      // 手指松开
      onPanResponderRelease: (e, g) => {
        // a 闪光播放: 添加速度所要显示的位置, 然后选择最近的页面
        // 快速播放翻转一页; 缓慢发布几乎没有增加任何内容) 汤 豆 豆 豆 豆
        const flick = (-g.vx * 250) / now.current.unit;
        // 降落页面: 整整页, 并保存在0..LAST。
        const target = Math.max(0, Math.min(LAST, Math.round(now.current.value + flick)));
        // 解开页码
        Animated.spring(lift, { toValue: 0, ...SPRING }).start();
        // 弹簧到目标,从手指的速度开始 这样运动就感觉持续了,我感觉,我感觉很舒服,我感觉很
        Animated.spring(pos, { toValue: target, velocity: (-g.vx * 1000) / now.current.unit / 4, ...SPRING }).start();
        // 剪贴结束: 记住何时, 之后的点击会被忽略( 参见 pick)。
        now.current.dragging = false;
        now.current.swipeEnd = Date.now();
        // 告诉父方新模式( 只有当它真的改变时)。 父方决定; 我们不这样做。
        if (target !== now.current.sel) now.current.pick(MODES[target].id, true);
        // (n) = > n+1 = "采用旧编号并添加1"。, 更改, 更改, 修改, `lets` 重新运行上面的“ 种子” 效应。
        setLets((n) => n + 1); // 如果应用程序拒绝模式( 丢失的狗停留) 应用失败, 弹回
      },
      // 系统将手指拿掉()e.g解除心理医生的手术,然后安顿下来,我...,我...,我...。,我...,我...。
      onPanResponderTerminate: () => {
        now.current.dragging = false; // 不再指指在酒吧上
        now.current.swipeEnd = Date.now(); // 记得当剪动结束
        Animated.spring(lift, { toValue: 0, ...SPRING }).start(); // 卸下页面
        setLets((n) => n + 1); // 重新运行结算效果结效果
      },
    })
  ).current; // 永远保持同一个操作器

  // 内推 = 将一个范围转换为另一个范围: 升0 级1(正常大小),升1 级0.97(3 233个较小)。
  const scale = lift.interpolate({ inputRange: [0, 1], outputRange: [1, 0.97] });

  // 画什么画画什么画什么画什么画什么画什么 onLayout 一旦条条线有大小, 运行时, 我们保存它的宽度( 减12 px 的挂接)
  // 以便测量页面。然后是每个模式有一个彩色页面的栏。
  // `width > 0 ? ... : null` 意思是"只有我们了解宽度后才能画出页面" 意思是"只要我们了解宽度"
  return ( // 绘制什么画
    <View style={styles.strip} onLayout={(e) => setWidth(e.nativeEvent.layout.width - 12)}>
      {/* 栏: 被扣留时缩缩; 刷子处理器被撒到它上面 */}
      <Animated.View style={[styles.bar, { transform: [{ scale: scale }] }]} {...pan.panHandlers}>
        {width > 0 // 仅在宽度为已知时
          ? MODES.map((m, i) => { // 每个模式一页
              // 4 休息布局:第 页(xs) 的位置, k 打开时(k = 0..3) 的宽度(ws)。
              const ks = [0, 1, 2, 3]; // 4个可能的开放页
              // 打开页面: 开始于它之前的边缘之后, 并除 3 边缘之外, 全部取走。
              // 开放页前的一页:左侧的边缘,右侧达到TKK Px(下页)。
              // 开口后的一页:右侧的边缘,左侧达到TKK Px(前一页)。
              //   =开放页上的额外房间,将后几页往右推。
              const xs = ks.map((k) => (i < k ? i * EDGE : i === k ? i * EDGE : i * EDGE + (width - 4 * EDGE) - TUCK));
              const ws = ks.map((k) => (i === k ? width - 3 * EDGE : EDGE + TUCK));
              // Let `pos` 平滑地在已知的4个布局之间滑动。 对于 pos = 1.5 的 pos = 1.5 每页半空
              // 介于“ 身份打开” 和“ 空打开” 之间: 这就是翻转的页面。 我们只描述
              // 休息布局; 内插填补补补全之间的一切。
              const left = pos.interpolate({ inputRange: ks, outputRange: xs }); // 以 pos 幻灯片幻灯片页面左侧
              const w = pos.interpolate({ inputRange: ks, outputRange: ws, extrapolate: "clamp" }); // 宽度( 宽度 括号 = 从未过端)
              // 上页:打开页; 离页越远, 越低( 如堆放页)。
              // (zIndex = 前面的页面被绘制;前面的页数更大)
              const z = 10 - Math.abs(i - live);
              const open = i === live; // 这是打开的页面吗?
              // 此页面边缘在哪个侧( 仅当它关闭时) : 在打开页面 = 左 之前。
              const before = i < live;
              // 每页: 彩色 Animated.View 放在左/两边, 里面有压实, 以便可以被窃听。
              // 关闭页面仅显示其图标, 以您可以看到的部分为中心( 塔克部分隐藏在下)
              // 开页显示图标, ",我... "。,我...,我...,我...,我...,我...,我...,我...,我...,我...,TAG名字和意义,
              return ( // 绘制此页面
                <Animated.View
                  key={m.id} // 列表项目需要的 React 名独名
                  style={[ // 样式列表 :
                    styles.page,
                    open ? styles.pageOpen : null, // 打开页面上的阴影更大
                    { left: left, width: w, zIndex: z, backgroundColor: TAG_COLOURS[m.id], opacity: dimOthers && i !== sel ? 0.45 : 1 }, // 位置、大小、颜色、颜色; 当 dimOthers
                  ]}
                >
                  <Pressable
                    onPress={() => pick(m.id, false)} // kop = 选择此模式
                    accessibilityLabel={"Set the tag to " + m.label} // 屏幕阅读器说什么
                    style={[styles.pageInside, open ? styles.insideOpen : before ? { paddingRight: TUCK } : { paddingLeft: TUCK }]} // 隐藏的边边边,使图标居中
                  >
                    {open ? ( // 打开页面还是关闭页面?
                      <>
                        {/* 打开页面:带有图标的白圆,然后 "TAG名字和它的意思 */}
                        <View style={styles.iconBig}>
                          <MaterialCommunityIcons name={m.icon} size={26} color={TAG_COLOURS[m.id]} />
                        </View>
                        <View style={styles.words}>
                          <Text style={styles.tag}>TAG</Text>
                          <Text style={styles.name} numberOfLines={1}>{m.label}</Text>
                          <Text style={styles.meaning} numberOfLines={1}>{m.meaning}</Text>
                        </View>
                      </>
                    ) : ( // 否则:
                      // 关闭页面:仅其图标
                      <MaterialCommunityIcons name={m.icon} size={22} color="#FFFFFF" />
                    )}
                  </Pressable>
                </Animated.View>
              );
            })
          : null}
      </Animated.View>
    </View>
  );
}

// StyleSheet.create:所有外观(颜色、大小、布局)都位于一个地方,称为, :, :所有外观(颜色、大小、布局) 都位于一个地方, 指, 指, 指, 指, styles.strip, styles.bar...
// 工作效果就像 CSS 在一个网页上,但以写 JavaScript 对象。
const styles = StyleSheet.create({
  // 软橙色边的 程序( 喜欢小卡) 的温暖奶油( 喜欢小卡)橙色边
  // userSelect 空: 在网上: 鼠标浏览器不得在页面上选择单词
  strip: { backgroundColor: "#FFF4E6", borderWidth: 1, borderColor: "#FFE0B8", borderRadius: 24, padding: 6, userSelect: "none" },
  // 栏现在高(84 px),所以打开的页面是一张真卡,边边很容易被击中。
  bar: { height: 84 },
  // “绝对位置”=页面忽略了正常行的版式, 并按其 `left` 价值价值价值价值
  // 溢出“隐藏”将单词剪辑到四舍五入形状。
  // 柔软的影子让每页的页面看起来 都像它位于它下面的页面上上
  page: {
    position: "absolute",
    top: 0,
    bottom: 0,
    borderRadius: 18,
    overflow: "hidden",
    shadowColor: "#3A1F0B",
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  // 开放页面投下更大的阴影:它就是前面那个“被提升”的阴影。
  pageOpen: { shadowOpacity: 0.28, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  // 封闭页面内:中间的图标。
  pageInside: { flex: 1, alignItems: "center", justifyContent: "center" },
  // 开放页面内:一行(象形圆,然后是单词),从左侧开始。
  insideOpen: { flexDirection: "row", justifyContent: "flex-start", paddingLeft: 12, paddingRight: 10, gap: 10 },
  iconBig: { width: 44, height: 44, borderRadius: 22, backgroundColor: "#FFFFFF", alignItems: "center", justifyContent: "center" },
  // flexShrink + minWidth 长句子用"..."来切除 而不是从页面上推出 来 来 来 来 来 来 来 来 、 来 、
  words: { flexShrink: 1, minWidth: 0 },
  tag: { fontSize: 11, fontWeight: "bold", color: "rgba(255,255,255,0.85)", letterSpacing: 1 },
  name: { fontSize: 22, fontWeight: "bold", color: "#FFFFFF" },
  meaning: { fontSize: 13, color: "rgba(255,255,255,0.92)" },
});
