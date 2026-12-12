// screens/LiveMapScreen.web.js — My Dog ,现场地图(网络版:膝上型和电话浏览器)
//
// 给教师的注意:这个屏幕是专门超过第4-6周幻灯片的。
// 它使用两个额外的图书馆(传单、回声-传单)来绘制真正的 OpenStreet地图地图,
// 和 setInterval 用于“实时”跟踪。 Expo 仅在网络上选择此文件
// (the ".web.js" 结束;电话应用程序的使用 LiveMapScreen.js 而不是。
//
// 为什么两个文件?。 App.js “./屏幕/ 图像映射- 复制” 导入(无结束)
// 浏览器, Expo的捆绑器更喜欢文件结尾为 "。web.js......所以这需要这个 iPhone /
// Android 平原是用平原, LiveMapScreen.js页眉图上包含网页部分(页眉图)HTML),
// 电话应用程序中不存在,因此电话需要更简单的版本。
//
// 照片在Lucky的照片上移动着
// 每秒,失去一个红色圆圈, 陌生人的针头, 和朋友的选针,
// 公园、兽医和丢失狗警示( 地图下的圆过滤按钮)。 挂针显示一张卡。
// 你怎么来的:,你怎么样????????????? My Dog ” 活地图(亦来自失落屏幕和狗牌演示):
// navigation.navigate(“实况图”) 、
// DATAT:读: tag.location, tag.mode, tag.lostTaps 以及来自虚拟狗牌的活性狗;, 以及 活动狗;, 和 活动狗
// FRIEND_SPOTS朋友,朋友, MAP_FILTERS 变化: 和 moveDog (以步行的声望), 和 羊, 和 羊, 和 羊, checkIn (vet). 结 论 结 论 结 论 结 论
// 入门要点：
// - 国家:标记、实况、跟踪、过滤、选定、帮助(见下文各行)。
// - useEffect 使用一个计时器( )setInterval及其清理()clearInterval).
// - 小助手组件(FitPins, FollowDog),只绘制地图,只绘制地图。
// - 分散 `...` 以在改变状态时构建新对象/阵列。
// - 底部的样式布
import { useEffect, useState } from "react"; // 钩钩:效果和状态
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
// 资产将(根据需要)捆绑的图片转换成地图可以使用的网址(URL)。
import { Asset } from "expo-asset";
// = 页眉作为 React 组件: 地图、 其牌( 地图图),
// 标记(皮),圆圈,小弹出,和 useMap (从里面放地图对象)。
import { MapContainer, TileLayer, Marker, Circle, Popup, useMap } from "react-leaflet";
// L=普通页页图库;我们用它制作自定义的针图标。
import L from "leaflet";
// 传单本身的 CSS 没有地图,地图牌就会散乱。
import "leaflet/dist/leaflet.css";
import { LinearGradient } from "expo-linear-gradient"; // 带有颜色淡色的框中
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 共享颜色和大小
import { FRIENDS } from "../data/mock"; // 朋友狗的数据
import { getTag, onTagChange, getMapTracking, moveDog, checkIn, FRIEND_SPOTS, activeDog } from "../data/tagSimulator"; // 虚拟狗牌及其行进/报到功能
import { MAP_FILTERS, PLACES } from "../data/explore"; // 过滤按钮和位置( 公园、 兽医...)
import BackButton from "../components/BackButton"; // the "< My Dog" " 链接
import { PopIn, PressScale } from "../components/Motion"; // 流行和挤动动画

// 工程图片 URL 的 URL (页式文件需要一个文本 URL, 不需要)
function photoUrl(source) { // 源代码 = 要求(...) 图片
  return Asset.fromModule(source).uri; // 将它转换成一个网络地址
}

// 圆光标;狗失落时红色环
// 叶片针是用一些 HTML 文字。此构造一个圆 " div " 圆圆,将照片作为
// 颜色背景和颜色边框(, 花, 花花,`ring`). iconAnchor 圆圈中间的座位就位。
// 引号有混杂(“和”),因为, HTML 文本中需要引用引号。
function dogIcon(source, size, ring) { // 相片、 px 的针针大小、 环颜色
  return L.divIcon({ // 由 HTML
    className: "", // 没有额外附加的页页 CSS 类级
    iconSize: [size, size], // 点针的宽度和高度
    iconAnchor: [size / 2, size / 2], // 中心就座在当场
    html: // 会 HTML 点名的文字 :
      '<div style="width:' + size + "px;height:" + size + "px;border-radius:50%;" + // 这样的圆框
      "border:3px solid " + ring + ";box-shadow:0 4px 12px rgba(0,0,0,.35);" + // 彩色戒指和软影子
      "background:url(" + photoUrl(source) + ") center/cover #eee\"></div>", // 照片填满圆
  });
}

// 一只小针子,用来打落陌生人的龙头,我,我一去不复返
// (一个红点,带白色边界;一次,因为它从未改变),我做了一次
const tapIcon = L.divIcon({
  className: "", // 没有额外附加的页页 CSS 类级
  iconSize: [18, 18], // 18 x 18 px
  iconAnchor: [9, 9], // 中心就座在当场
  html: '<div style="width:18px;height:18px;border-radius:50%;background:#FF3B30;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>', // 带有白色边界的红色点
});

// 位置的硬纸条:带有符号的彩色圆圈(公园、兽医、失警)
const PLACE_LOOK = {
  park: { color: "#34A853", symbol: "🌳" }, // 公园:绿绿的,有树,
  vet: { color: "#0A84FF", symbol: "✚" }, // 兽医:蓝色,带十字架
  alert: { color: "#FF3B30", symbol: "!" }, // 狗失灵警示:红色加一个!!!
};
// 为一个位置类型构建 pin 针: 查找其颜色和符号 PLACE_LOOK 上文。
function placeIcon(type) { // = 类型 = "park ", "vet" 或 "war
  const look = PLACE_LOOK[type]; // 此类型颜色和符号
  return L.divIcon({ // 由 HTML
    className: "", // 没有额外附加的页页 CSS 类级
    iconSize: [34, 34], // 34 x 34 px
    iconAnchor: [17, 17], // 中心就座在当场
    html: // 会 HTML 点名的文字 :
      '<div style="width:34px;height:34px;border-radius:50%;background:' + look.color + // 类型颜色中的圆框
      ';border:3px solid #fff;box-shadow:0 4px 10px rgba(0,0,0,.35);display:flex;align-items:center;justify-content:center;' + // 白边框白边框,中间符号
      'color:#fff;font:bold 16px sans-serif">' + look.symbol + "</div>", // 符号,然后关闭框框
  });
}

// (“保持地图以幸运为中心”的线属于“跟随 dog”,再往下移
// 地图在走动时以幸运为中心
// 当用户打开或关闭一个过滤器时: 缩放地图如此幸运, 并且每个显示的针插在屏幕上
// FitPins 是一个“ 辅助组件 ” : 它必须坐成 INISIDIDE < mapcontainer >, 这样 useMap() 可以给予,
// 地图中没有绘制任何内容(返回无效);它只移动/缩放地图。
// [过滤 在最后 useEffect =每当过滤器改变时再运行一次。
// 斑点=表演中的狗朋友所在的地方(只有它遇到的狗)。
function FitPins({ filters, lat, lng, spots }) { // 辅助工具: 缩放地图, 使针适合
  const map = useMap(); // 我们坐在里面的叶片地图
  useEffect(() => { // 过滤器更改时运行
    // 收集所有应该可见的 东西的一对 从幸运开始,我...,我...,我...,我...
    const points = [[lat, lng]];
    if (filters.friend) spots.forEach((s) => points.push([s.lat, s.lng])); // 如果显示, 添加每个朋友点
    PLACES.filter((p) => filters[p.type]).forEach((p) => points.push([p.lat, p.lng])); // 添加自上打开的位置
    if (points.length === 1) map.setView([lat, lng], 17); // 仅幸运: 关闭
    // fitBounds = 缩小范围,使所有点都合用, 差值为50 px。
    else map.fitBounds(points, { padding: [50, 50], maxZoom: 17 });
  }, [filters]);
  return null; // 屏幕上不绘制任何信息
}

// 幸运在走行时(在“追”开着时)保持在屏幕上
// 绘制无效果。它会再次运行,只要Lucky的位置(lat, lng)或随后的开关变化。
function FollowDog({ lat, lng, follow }) { // lat/lng = Lucky 的点
  const map = useMap(); // 我们坐在里面的叶片地图
  useEffect(() => { // 幸运移动时运行运行
    // 只有在 Lucky 接近其边缘时才移动地图( 所以显示的针头会留在视图中)
    // getBounds()pad(-0.05)=可见面积每侧每侧减少 -5 5 ;如果 Lucky在外
    // 以那部内线(!),里(不),里(不),里 panTo 将地图幻灯片幻灯片投向他。
    if (follow && !map.getBounds().pad(-0.05).contains([lat, lng])) map.panTo([lat, lng]);
  }, [lat, lng, follow]);
  return null; // 屏幕上不绘制任何信息
}

// 精灵本身。
export default function LiveMapScreen({ navigation }) { // 打开其他屏幕
  // 虚拟狗牌(位置、模式、陌生人自拍)的真版(...)!!?????
  const [tag, setTag] = useState(getTag());
  const { real, point, label: gpsLabel } = getMapTracking(tag);
  // The demo location can center an empty map while the real tag searches for satellites.
  const center = point || tag.location;
  const [live, setLive] = useState(true); // 现场跟踪/上/上 /
  const [follow, setFollow] = useState(true); // 保持中中中幸运在中在中
  // 地图下快速过滤器( 图片来自“ 翻转” 视频) : 哪个标记被显示。
  // 一开始全部关闭: 地图只显示 Lucky ; 点击按钮打开其针头。
  const [filters, setFilters] = useState({ friend: false, park: false, vet: false, alert: false });
  // 被窃取的针头:{同类: "friend", id} 或{type: "place", id} 或无
  const [selected, setSelected] = useState(null);
  const [helping, setHelping] = useState([]); // 用户帮助的丢失警报的代号

  // 狗牌每变一变就呼叫我们
  useEffect(() => { // 当屏幕打开时订阅一次
    onTagChange(setTag); // 狗牌电话 setTag 变化
  }, []);

  // 实时跟踪: 狗牌发送新 GPS 每秒点( 狗走狗到时 ~ 1. 5 米)
  // setInterval(9,1000) 每1000米跑5千次(1秒),直到停止为止。
  // [活]=此效果在 `live` 更改 : : : :
  // - 活是假的(已暂停):停在这里,没有定时器。
  // - 实况是真实的:启动计时器。清理( )clearInterval)当现场关掉时停止
  //   或当用户离开屏幕时, 狗不会在背景中一直“行走”。
  useEffect(() => {
    if (!live || real) return; // 已暂停: 没有计时器
    const timer = setInterval(() => moveDog(1), 1000); // 单 GPS 每秒一步
    return () => clearInterval(timer); // 清理: 停止计时器
  }, [live, real]);

  // 以及Lucky照片周围的相配环色(丢失时红色,橙色),。
  const lost = tag.mode === "lost"; // 狗在迷路时是真实的
  // 众狗的朋友,是现世的。
  const spots = FRIEND_SPOTS.filter((s) => (tag.meets[s.id] || 0) > 0);
  const ring = lost ? "#FF3B30" : "#F2893B"; // 红环失落, 橙色或其他

  // 新对象:打开/关闭一个过滤器( 展开, W5S2)
  // `...filters` 复制所有当前开关; 、 `[id]: !filters[id]` 然后,只覆盖一个
  // 倒行逆施。当他获得新星的时候,他只改行,它,当它获得新星的时候,他只改行,它,它, 和新
  // 对象,这就是为什么我们不改变 `filters` 任何开着的卡片也关闭了 开着的卡片也关闭了
  function toggleFilter(id) {
    setFilters({ ...filters, [id]: !filters[id] });
    setSelected(null); // 关闭任何打开的插卡
  }

  // 被窃取的针下卡片
  // 如果选中朋友针,豆豆豆 `friend` 朋友。相同 `place`.
  // `selected && ...` 首首检查是否选择了某东西( 读读), 花, 花 null.kind).
  const friend = selected && selected.kind === "friend" ? FRIENDS.find((f) => f.id === selected.id) : null;
  const place = selected && selected.kind === "place" ? PLACES.find((p) => p.id === selected.id) : null;

  // 按类型分列的地点卡卡上的按钮的作用: 先生 先生
  // - 公园 - > 打开“Messessages”标签(请朋友);兽医 - > 检查兽医,打开
  // 检查进制标签; 提醒 - > 将此提醒添加到“ help” 列表中( 使用扩展制成的新阵列 )。
  function placeAction(p) {
    if (p.type === "park") navigation.navigate("Messages"); // 邀请一位聊天的朋友
    if (p.type === "vet") { // 兽医:
      checkIn(p.name, "vet"); // 记录兽医检查
      navigation.navigate("Check-ins"); // 显示“报到标签”
    }
    if (p.type === "alert") setHelping([...helping, p.id]); // 将此提醒添加到帮助列表
  }

  // 劳尤特,从上到下:,
  // 1. "< My Dog"后按钮; "活地图" 标题 活/ 悬/ 失去/ 失去徽章。
  // 2. 地图框:带所有针的页图,以及一针被窃时的弹出卡。
  // 3. 圆形快速过滤按钮(朋友、公园、韦茨、警报)。 :
  // 4. 演示芯片:暂停/实况/下 GPS 点, 跟着.。
  return ( // 绘制页面
    <ScrollView style={styles.screen}>
      <View style={styles.content}>
        {/* 返回到 My Dog (goBack 关闭此屏幕) */}
        <BackButton label="My Dog" onPress={() => navigation.goBack()} />
        {/* 徽章:输赢;否则是活的或被(在永恒内的一个永久) */}
        <View style={styles.header}>
          <Text style={styles.title}>Live map</Text>
          {lost && real ? <Text>{gpsLabel}</Text> : null}
          <Text style={lost ? styles.badgeLost : styles.badgeLive}>
            {lost ? "● LOST" : real ? gpsLabel : live ? "DEMO" : "DEMO PAUSED"}
          </Text>
        </View>

        {/* 地图地图库=地图区(以拉奇图示17为中心开始,=街道)。图图
            平滑符 = 地图图片, 从 OpenStreetMap ({z}/{x}/{y} = 缩放和平铺下载
            分配法文本按许可证要求将其归为其名下。
            地图容器内的所有内容都绘制在地图上,顺序排列(后为 = 上方 )。 */}
        <View style={styles.mapBox}>
          <MapContainer // 传单地图区域
            center={[center.lat, center.lng]} // 以幸运为中心开始
            zoom={17} // 17=街头街道水平
            style={{ height: 420, width: "100%" }}
            scrollWheelZoom={true} // 鼠标手轮缩放地图
          >
            <TileLayer // 地图图片
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" // 地图图片来自何方
            />
            {/* 失落: 上次见到勒奇的地方 */}
            {lost && point ? (
              <Circle center={[center.lat, center.lng]} radius={120} pathOptions={{ color: "#FF3B30", fillOpacity: 0.12 }} /> // a 120米红色圆圆圆
            ) : null}
            {/* 附近朋友:Top = 地图下的照片卡 */}
            {/* 只有在朋友过滤器打开时才有 来 来 来 eventHandlers 单击 = 插针被窃听时会发生什么情况。 */}
            {filters.friend
              ? spots.map((spot) => { // 朋友每人一针
                  const f = FRIENDS.find((x) => x.id === spot.id); // 查找朋友的数据
                  return (
                    <Marker // 给这个朋友一个针针
                      key={spot.id} // 反应的一个独有的密钥
                      position={[spot.lat, spot.lng]} // 针头去处,针去处,
                      icon={dogIcon(f.photo, 38, "#FFFFFF")} // 朋友的圆照白环
                      eventHandlers={{ click: () => setSelected({ kind: "friend", id: f.id }) }} // 点击: 显示这位朋友的名片
                    />
                  );
                })
              : null}
            {/* 地点:狗公园、兽医、丢失的狗警报 */}
            {/* 过滤器只保留类型被打开的选项; 地图将每个对象转换成一个针 */}
            {PLACES.filter((p) => filters[p.type]).map((p) => (
              <Marker key={p.id} position={[p.lat, p.lng]} icon={placeIcon(p.type)} eventHandlers={{ click: () => setSelected({ kind: "place", id: p.id }) }} /> // 点击: 显示这个地方的名片
            ))}
            {/* 卢奇失落时 窃听狗牌的陌生人 */}
            {tag.lostTaps.map((tap) => ( // 每龙头一红点一
              <Marker key={tap.id} position={[tap.lat, tap.lng]} icon={tapIcon}>
                <Popup>Tag tapped at {tap.place}, {tap.time}</Popup>
              </Marker>
            ))}
            {/* 幸运 */}
            {/* 最上一个绘制, 位置由狗牌决定, 所以每秒移动一次。, */}
            {point ? <Marker position={[center.lat, center.lng]} icon={dogIcon(activeDog(tag).photo, 54, ring)}>
              <Popup>{activeDog(tag).name} · {lost ? "LOST" : "on a walk"}</Popup>
            </Marker> : null}
            {/* 移动/缩放地图的两名无形助手(见上文) */}
            <FollowDog lat={center.lat} lng={center.lng} follow={follow && Boolean(point)} />
            <FitPins filters={filters} lat={center.lat} lng={center.lng} spots={spots} />
          </MapContainer>

          {/* 被窃取针针弹出卡(在地图底部)(在地图底部) */}
          {/* 显示选择朋友 OR 位置时显示。 键会随每个针而变化, 所以 PopIn
              给每个新针头再次播放动画。里,年假选择:,我选,我选
              照片(朋友)或彩色图标(地点:叶/麦基特/警报);/红外线/红外线/红外
              友友文字或位置文字; 文本或位置文字; 或“ 帮助你” (警告已发出)
              或按钮(朋友的“打开配置文件”, 地方行动)。
              警示按钮是红色的, 其他的为橙色。 x 关闭卡片。 */}
          {friend || place ? (
            <PopIn key={selected.kind + selected.id} style={styles.pinCard}>
              {friend ? (
                <Image source={friend.photo} style={styles.pinPhoto} />
              ) : (
                <View style={[styles.pinPhoto, styles.pinIcon, { backgroundColor: PLACE_LOOK[place.type].color }]}>
                  {/* 公园叶: 公用叶叶,兽医: 麦特凯特,警报: 警报: */}
                  <Ionicons name={place.type === "park" ? "leaf" : place.type === "vet" ? "medkit" : "alert"} size={30} color="#FFFFFF" />
                </View>
              )}
              <View style={styles.pinInfo}>
                <Text style={styles.pinTitle}>{friend ? friend.name + " · " + friend.breed : place.name}</Text>
                <Text style={styles.pinText} numberOfLines={3}>
                  {friend ? "Friends since " + friend.friendsSince + " · met " + (tag.meets[friend.id] || 0) + " times · " + friend.ownerName : place.text}
                </Text>
                {place && helping.includes(place.id) ? ( // 已经帮助过这个警报了???????
                  <Text style={styles.helping}>✓ You're helping. Biscuit's owner got a notification.</Text>
                ) : (
                  <PressScale // 牌卡按钮
                    scaleTo={0.92} // 按下时会缩小一些
                    accessibilityLabel={friend ? "Open " + friend.name : place.action} // 由屏幕阅读者宣读
                    onPress={() => (friend ? navigation.navigate("Friends", { screen: "FriendDetail", params: { id: friend.id } }) : placeAction(place))} // 朋友: 打开配置文件; 位置: placeAction
                    style={styles.pinButtonShadow}
                  >
                    {/* 红色, 红色, 警告, 橙色, 否则 */}
                    <LinearGradient colors={place && place.type === "alert" ? ["#FF3B30", "#FF3B30"] : [theme.tint, theme.tint]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pinButton}>
                      <Text style={place && place.type === "alert" ? styles.pinButtonTextLight : styles.pinButtonText}>{friend ? "Open profile" : place.action}</Text>
                    </LinearGradient>
                  </PressScale>
                )}
              </View>
              {/* x 关闭卡片 */}
              <PressScale onPress={() => setSelected(null)} accessibilityLabel="Close" scaleTo={0.85}>
                <Ionicons name="close-circle" size={24} color="#C7C7CC" />
              </PressScale>
            </PopIn>
          ) : null}
        </View>

        {/* 快速过滤器:圆按钮,关闭时淡出 */}
        {/* 每个条目一个按钮 MAP_FILTERS过滤器[f.id当过滤器打开时是真实的 : : : : : : :
            然后按钮是橙色的, 带有暗文字, 否则是灰色。 */}
        <View style={styles.quickRow}>
          {MAP_FILTERS.map((f) => (
            <PressScale key={f.id} onPress={() => toggleFilter(f.id)} scaleTo={0.88} accessibilityLabel={(filters[f.id] ? "Hide " : "Show ") + f.label} style={styles.quick}>
              <LinearGradient // 圆按钮的背景
                colors={filters[f.id] ? ["#FFE0B8", "#FFB56B", "#F2893B"] : ["#F2F2F7", "#E5E5EA"]} // 橙色时, 脱下时灰色灰色
                start={{ x: 0, y: 0 }} // 淡化开始于左上左上
                end={{ x: 1, y: 1 }} // 以底右为结尾
                style={styles.quickCircle}
              >
                {/* 关闭时灰色, */}
                <Ionicons name={f.icon} size={24} color={filters[f.id] ? "#3A1F0B" : "#AEAEB2"} />
              </LinearGradient>
              <Text style={filters[f.id] ? styles.quickLabel : styles.quickLabelOff}>{f.label}</Text>
            </PressScale>
          ))}
        </View>

        {/* 化疗芯片 setLive(! 实况) / 和 玉米饼 和 玉米卷 和 setFollow关闭(橙色=开) 关闭 < - > 关闭( oangle = on)
            下一頁 GPS 距离步行5秒 就会跳过点 慢着点 */}
        <View style={styles.row}>
          {!real ? <Pressable style={live ? styles.chipOn : styles.chip} onPress={() => setLive(!live)}>
            <Text style={live ? styles.chipTextOn : styles.chipText}>{live ? "Pause live" : "Go live"}</Text>
          </Pressable> : null}
          {!real ? <Pressable style={styles.chip} onPress={() => moveDog(5)}>
            <Text style={styles.chipText}>Next GPS point</Text>
          </Pressable> : null}
          <Pressable style={follow ? styles.chipOn : styles.chip} onPress={() => setFollow(!follow)}>
            <Text style={follow ? styles.chipTextOn : styles.chipText}>Follow</Text>
          </Pressable>
        </View>

      </View>
    </ScrollView>
  );
}

// 性爱。
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(44), gap: 12 },
  // 标题行,有活(绿色)/LOST(红色)徽章。
  header: { flexDirection: "row", alignItems: "center", gap: 10 },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  badgeLive: { fontSize: 12, fontWeight: "bold", color: theme.success, backgroundColor: theme.successBg, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeLost: { fontSize: 12, fontWeight: "bold", color: "#FFFFFF", backgroundColor: theme.dangerLight, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  sub: { fontSize: 14, color: theme.muted },
  // 环绕地图的圆形框; 溢出“ 隐藏” 将地图剪贴到圆角。
  mapBox: { borderRadius: theme.radius, overflow: "hidden", borderWidth: 1, borderColor: theme.line },
  // 插页卡在地图底部(“绝对”+左/右/下方10)浮动。
  // zIndex 当事情重叠时决定上面的是什么东西:高 = 前面。
  pinCard: {
    position: "absolute",
    left: 10,
    right: 10,
    bottom: 10,
    zIndex: 1000, // 上页图层
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 10,
    shadowColor: "#000000",
    shadowOpacity: 0.25,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  // 插卡内:照片/象子、文字柱(反形:1)和小梯度按钮。
  pinPhoto: { width: 76, height: 76, borderRadius: 14 },
  pinIcon: { alignItems: "center", justifyContent: "center" },
  pinInfo: { flex: 1, gap: 4 },
  pinTitle: { fontSize: 16, fontWeight: "bold", color: theme.text },
  pinText: { fontSize: 13, color: theme.muted },
  pinButtonShadow: { alignSelf: "flex-start", borderRadius: 999, marginTop: 2 },
  pinButton: { borderRadius: 999, paddingHorizontal: 14, height: 32, justifyContent: "center" },
  pinButtonText: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
  pinButtonTextLight: { fontSize: 15, fontWeight: "600", color: "#FFFFFF" },
  helping: { fontSize: 13, fontWeight: "bold", color: theme.success },
  // 快速筛选按钮:横跨行平均分布;圆形方块,在其中加上标签。
  quickRow: { flexDirection: "row", justifyContent: "space-between" },
  quick: { alignItems: "center", gap: 6, width: 76 },
  quickCircle: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: { fontSize: 12, fontWeight: "bold", color: "#B4530F" },
  quickLabelOff: { fontSize: 12, fontWeight: "bold", color: "#AEAEB2" },
  // 胶片: 脱落时为白色, 上时为橙色
  row: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  chip: { backgroundColor: theme.card, borderRadius: 999, paddingHorizontal: 14, height: 40, justifyContent: "center" },
  chipOn: { backgroundColor: "#F2893B", borderRadius: 999, paddingHorizontal: 14, height: 40, justifyContent: "center" },
  chipText: { fontSize: 14, fontWeight: "bold", color: theme.text },
  chipTextOn: { fontSize: 14, fontWeight: "bold", color: "#3A1F0B" },
  note: { fontSize: 13, color: theme.muted },
});
