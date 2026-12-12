// screens/FriendsListScreen.js - Tab“朋友”:搜索+朋友列表(FlatList, W5S2)
// 朋友是DOGS:你的狗已经见过狗牌,主会透过它们接触到它们的主人。。,。
// iOS 样式: 大标题、 灰色搜索字段、 带有薄分隔符的白色内嵌组列表。
//
// 如何到达这里: 底边栏中的“ 朋友” 标签( 首个屏幕, “ 朋友名单 ” )。
// 阅读狗友的表演(DATA):, 玉米myFriends照片来自虚拟狗牌。
//   所有的狗都有自己的朋友 所以变换狗在变换时会改变这个名单,我...,我...
// 入门要点：
// - 国家: `search` 持有在搜索框中打入的内容; : : : ; ; : ; ; ; `tag` 是虚拟狗牌的复制件。
// - 签署: onTagChange(setTag当出现变化的狗或者新朋友被见到时, 重新排版列表。
// - 过滤器:每次屏幕绘制时,先建立一个新短列表(朋友列表本身从未改变)。
// - 平面列表:一个高效滚动列表,每项目绘制一行。
// 使用参数导航: 点击一行打开朋友关系 仅用狗的ID。
// - 样式牌:看看底部。
import { useEffect, useState } from "react"; // 反应钩:状态和运行时效果
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native"; // 屏幕的构件
import { theme, topSpace } from "../theme"; // 共享颜色和间距
import { getTag, onTagChange, activeDog, myFriends } from "../data/tagSimulator"; // 虚拟狗牌工具NameName
// 狗排=一排(照片、姓名、字幕、切夫龙) iOS 样式。
import DogRow from "../components/DogRow";
import { PressScale } from "../components/Motion"; // 按钮,在被触碰时会略加挤动
import { Ionicons } from "@expo/vector-icons"; // 图标集

export default function FriendsListScreen({ navigation }) { // 屏幕; 导航打开其他屏幕
  // 控制搜索字段 (W5S2, E1)
  const [search, setSearch] = useState(""); // 搜索文字,起始时为空
  // 订阅狗牌 (W5S1)朋友属于表演中的狗
  const [tag, setTag] = useState(getTag()); // 我们虚拟狗牌的副本
  useEffect(() => { // 第一次绘图后运行一次
    onTagChange(setTag); // 狗牌时更改标记时重新拖曳
  }, []); // [ ]=仅一次
  const dog = activeDog(tag); // 现成的狗狗e.g.幸运)
  const friends = myFriends(tag); // 这只狗碰到的每一只狗狗相

  // 过滤器: 仅 名包含搜索文本的朋友(_F)
  // toLowerCase双方的搜索忽略了首都(“贝尔”会找到“贝拉”);, 水, 水, 水, 水,
  // rim() 忽略了在开始或结束时键入的空格。 空搜索符合每个名称。
  const shown = friends.filter((f) => f.name.toLowerCase().includes(search.trim().toLowerCase()));

  // 劳尤特,从上到下:,
  // 1. 标题:右侧有“+”的“朋友”大标题(“朋友”大标题)()iOS:一个平色的色标图标按钮)。
  // 2. "幸运狗"相遇,然后是搜索场。
  // 3. 狗名单(或空白信息)。
  return ( // 屏幕绘制什么
    <View style={styles.screen}>
      <View style={styles.header}>
        <Text style={styles.title}>Friends</Text>
        {/* 添加一个朋友 = 点击他们的狗牌: 打开 Tap 狗牌 */}
        <PressScale onPress={() => navigation.navigate("Tap")} accessibilityLabel="Add a friend by tapping their tag" scaleTo={0.85} style={styles.add}>
          <Ionicons name="add-circle" size={30} color={theme.tint} />
        </PressScale>
      </View>
      <Text style={styles.sub}>
        {friends.length === 1 ? "1 dog " : friends.length + " dogs "}
        {dog.name} has met
      </Text>

      {/* iOS 查找字段:灰色圆形框,带有放大镜 */}
      <View style={styles.search}>
        <Ionicons name="search" size={17} color={theme.muted} />
        <TextInput
          placeholder="Search"
          placeholderTextColor={theme.muted} // 灰色提示文字
          value={search} // 框中,该框总是显示状态中是什么
          onChangeText={setSearch} // 每个按键键都以状态保存新文本
          style={styles.searchInput}
          accessibilityLabel="Search friends"
        />
      </View>

      {/* 空状态状态状态 (W6S1, slide 27)说说用户能做什么
          完全没有朋友(新狗) 如何建立朋友; 朋友但没有搜索匹配 ”没有结果。 */}
      <View style={styles.list}>
        {shown.length === 0 ? ( // 空消息显示
          <View style={styles.emptyBox}>
            {/* 当根本没有朋友时的爪子图标, 搜索一无发现时的放大符图标 */}
            <Ionicons name={friends.length === 0 ? "paw-outline" : "search"} size={40} color="#C7C7CC" />
            <Text style={styles.emptyTitle}>{friends.length === 0 ? "No friends yet" : "No Results"}</Text>
            <Text style={styles.empty}>
              {friends.length === 0 ? "Tap another dog's tag to make " + dog.name + "'s first friend." : "Try another name."}
            </Text>
          </View>
        ) : ( // 否则,清单
          <FlatList
            data={shown} // 过滤的友头
            keyExtractor={(item) => String(item.id)} // 每行一个独一的密钥( 狗的代号为文字)
            // contentContainerStyle:所有行周围的白圆组()iOS 集成分组列表)
            contentContainerStyle={styles.group}
            renderItem={({ item, index }) => ( // 绘制一个朋友的一行
              <DogRow
                photo={item.photo} // 狗的照片狗的照片
                name={item.name} // 狗的名字狗的名字
                sub={item.breed + " · " + item.ownerName + "'s dog"} // e.g"比格尔 安娜的狗"
                last={index === shown.length - 1} // 最后一行的正数( 其下无直线)
                // 只通过 ID (W6S1, slide 9)
                onPress={() => navigation.navigate("FriendDetail", { id: item.id })}
              />
            )}
          />
        )}
      </View>
    </View>
  );
}

// 性格 (iOS 大小:大标题34,粗体,第17页,脚注13)。
const styles = StyleSheet.create({
  // 整个屏幕; paddingTop 留空空间 手机状态栏。
  screen: { flex: 1, backgroundColor: theme.background, paddingHorizontal: theme.space, paddingTop: topSpace(54), gap: 10 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text, letterSpacing: 0.4 },
  add: { padding: 2 },
  sub: { fontSize: 15, color: theme.muted, marginTop: -6 },
  // iOS 搜索字段
  search: { flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: theme.fill, borderRadius: 10, height: 36, paddingHorizontal: 8 },
  searchInput: { flex: 1, height: 36, fontSize: 17, color: theme.text, outlineStyle: "none" },
  list: { flex: 1 },
  // 白组横行;圆圆圆圆圆的圆角,在行内剪短行
  group: { backgroundColor: theme.card, borderRadius: theme.radius, overflow: "hidden", marginBottom: 20 },
  emptyBox: { alignItems: "center", marginTop: 50, gap: 6, paddingHorizontal: 30 },
  emptyTitle: { fontSize: 20, fontWeight: "bold", color: theme.text },
  empty: { color: theme.muted, fontSize: 15, textAlign: "center" },
});
