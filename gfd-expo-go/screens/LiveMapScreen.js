// screens/LiveMapScreen.js — My Dog , 实况地图(), 地图iPhone / Android 应用版本)
//
// 团队反馈(Dec 2026) 团队反馈(Dec 2026) : “ 地图没有出现在移动应用程序中。 ” 直到现在为止, 手机只有
// 文本列表 GPS 数字。现在它显示一个带有反应原图的真实地图(Apple Maps on the图) iPhone,
// 谷歌地图的谷谷地图 Android))))))它的一部分,它是, Expo 去吧,所以它的工作电话 直直。
//
// 为什么有两个文件LiveMapScreen.js 和和 LiveMapScreen.web.js)?
// 两者均在 App.js 使用相同名称 : “./ 屏幕/ 实况映射Screen”。 当应用程序建立时, : “./ 屏幕/ liveMap
// Expo包装商会挑"。web.js"浏览器的文件和电话的普通 ".js" 文件。
// 网络版本使用“叶子”(OpenStreetMap),该网页仅使用该网页;反应-原创地图仅使用该网页
// 电话应用程序中。相同的屏幕名称、相同的特征、两个地图库。
//
// 你怎么在这里: My Dog ,“活地图”行(亦来自“丢失屏”和“标记演示”)。
// DATT:读:::: tag.location, tag.trail, tag.mode, tag.lostTaps, tag.meets 以及来自虚拟的活狗
// 狗牌; 玉米饼 玉米饼 玉米卷 和 FRIEND_SPOTS 朋友的朋友, MAP_FILTERS 变化::::::::: moveDog (你们在)那件《古兰经》中,和薄荷, 和 脚步, 和 脚步, ., 和 和 脚步, 和. 和 脚步, 和 和 步步, checkIn (vet). 结 论 结 论 结 论,注1,注1,注
//
// 入门要点
// 地图查看 = 地图。 里面有: 标记 = 针( 这里有一张圆形照片) 圆 = 丢失的区域
//   多边线 = 行走线(行踪)。它们的方位使用 { 纬度, 经度}。
// - useEffect 带计时器( 与计时器一起) (), 和, 和,setInterval:狗走一条 GPS 每秒一分一秒,而“生命”在上;
//   清理 ()clearInterval离开屏幕时停止 来
// - useRef:地图的控点,所以“后续”可以移动相机 animateToRegion.
import { LinearGradient } from "expo-linear-gradient";
import { locateTag } from "../services/server";
import { useEffect, useRef, useState } from "react"; // 钩钩:效果、地图控点、状态
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert, Platform, useWindowDimensions, Image, Pressable, ScrollView, StyleSheet, Text, View } from "react-native"; // React Native 构建构件
import MapView, { Marker } from "react-native-maps"; // 地图和所画的图象,画的图象,
import { Ionicons } from "@expo/vector-icons"; // 预制图标
import { theme, topSpace } from "../theme"; // 共享颜色和大小
import { FRIENDS } from "../data/mock"; // 朋友狗的数据
import { getTag, onTagChange, getMapTracking, checkIn, activeDog } from "../data/tagSimulator"; // 虚拟狗牌及其行进/报到功能
import { MAP_FILTERS } from "../data/explore"; // 过滤按钮和位置( 公园、 兽医...)
import BackButton from "../components/BackButton"; // the "< My Dog" " 链接
import { buzz } from "../components/Haptics"; // 短电话振动 电话

// 每种地方的颜色和图标( 绿色公园、 蓝色兽医、 失警红色)
const PLACE_LOOK = {
  park: { color: "#34C759", icon: "leaf" }, // 公园:绿绿绿,有叶子
  vet: { color: "#007AFF", icon: "medkit" }, // 兽医:蓝色,带麦特基
  alert: { color: "#FF3B30", icon: "alert" }, // 狗失灵警示:红色加一个!!!
};
// 地图可见(度)多:横跨约400米=街道水平
// Saved pins are personal notes. Only the tag marker uses a fix from Node-RED.
const pinKey = id => "gfd.map.notes.v1." + id;
// Illustrative offsets only. Never send these to the server as location fixes.
function examplePins(point) {
  if (!point) return [];
  const east = Math.max(0.2, Math.cos(point.lat * Math.PI / 180));
  const pin = (type, id, name, x, y, friendId) => ({
    id: "demo-" + id, type, name, demo: true, friendId,
    lat: point.lat + y * 0.00001, lng: point.lng + x * 0.00001 / east
  });
  return [
    pin("friend", "mochi", "Mochi", -42, 114, 2),
    pin("friend", "bobo", "Bobo", -108, 34, 4),
    pin("friend", "coco", "Coco", -47, -72, 3),
    pin("park", "north", "Grove dog park", 43, 133),
    pin("park", "east", "East dog park", 99, 53),
    pin("vet", "clinic", "Pet clinic", 52, -111),
    pin("alert", "lost", "Biscuit is lost", -116, -62)
  ];
}
function regionFor(point) {
  return { latitude: point.lat, longitude: point.lng, latitudeDelta: 0.0042,
    longitudeDelta: 0.0042 / Math.max(0.2, Math.cos(point.lat * Math.PI / 180)) };
}

export default function LiveMapScreen({ navigation }) { // 导航让我们打开其它屏幕
  const { height } = useWindowDimensions();
  const [tag, setTag] = useState(getTag());
  const { point: previous } = getMapTracking(tag);
  const [fix, setFix] = useState(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState("");
  const request = useRef(0);
  const currentFix = fix?.tagId === tag.tagId && fix?.url === tag.server.url ? fix : null;
  const point = currentFix && (!previous || currentFix.seenAt >= previous.seenAt) ? currentFix : previous;
  const [saved, setSaved] = useState({ key: null, pins: [] });
  const storageKey = pinKey(tag.tagId);
  const pins = saved.key === storageKey ? saved.pins : [];
  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(storageKey).then(raw => {
      const list = raw ? JSON.parse(raw) : [];
      if (active && Array.isArray(list)) setSaved({key: storageKey, pins: list});
    }).catch(() => { if (active) setSaved({key: storageKey, pins: []}); });
    return () => { active = false; };
  }, [storageKey]);
  const updated = point && new Date(point.seenAt);
  const gpsLabel = busy ? "Locating…" : updated ? "Last fix · " +
    (updated.toDateString() === new Date().toDateString() ? "" : updated.toLocaleDateString() + " ") +
    updated.toLocaleTimeString() : "No location yet";
  async function refresh() {
    const current = getTag();
    const id = ++request.current;
    setBusy(true);
    setSelected(null);
    setProblem("");
    try {
      if (!current.server.url || current.server.status === "off") throw new Error("Connect to Node-RED in Settings.");
      if (current.tagId !== "GFD-3F9C") throw new Error("No tracker connected for " + activeDog(current).name + ".");
      const result = await locateTag(current.server.url, current.tagId, () => request.current === id);
      if (id === request.current && result) {
        setFix({...result, tagId: current.tagId, url: current.server.url});
        setFollow(true);
      }
    } catch (e) {
      if (id === request.current) setProblem(e.message);
    } finally {
      if (id === request.current) setBusy(false);
    }
  }
  useEffect(() => {
    let active = false;
    function enter() { if (!active) { active = true; refresh(); } }
    function leave() { active = false; request.current++; }
    const focus = navigation.addListener("focus", enter);
    const blur = navigation.addListener("blur", leave);
    if (navigation.isFocused()) enter();
    return () => { leave(); focus(); blur(); };
  }, [navigation, tag.tagId, tag.server.url]);
  const [follow, setFollow] = useState(true); // 地图让狗狗在中间
  // 哪个点显示的点显示: 每一个过滤器一个真实/假( 开始时全部打开)
  const [filters, setFilters] = useState({ friend: true, park: true, vet: true, alert: true });
  const [selected, setSelected] = useState(null); // :{同类:"朋友","地点",id}或无
  const map = useRef(null); // 地图上的控点( 由 ref={map} 填充)

  useEffect(() => onTagChange(setTag), []);
  useEffect(() => {
    if (follow && point && map.current) {
      map.current.animateToRegion(regionFor(point), 300);
    }
  }, [point?.lat, point?.lng, point?.seenAt, follow]);

  const dog = activeDog(tag);
  const lost = tag.mode === "lost";
  const friends = FRIENDS.filter(f => tag.meets[f.id] > 0 && f.tagId !== tag.tagId);
  const allPins = [...examplePins(point), ...pins];
  const spots = allPins.filter(p => p.type === "friend" && FRIENDS.some(f => f.id === p.friendId));
  const places = allPins.filter(p => p.type !== "friend" && filters[p.type] && PLACE_LOOK[p.type]);
  const friend = selected?.type === "friend" ? FRIENDS.find(f => f.id === selected.friendId) : null;
  const place = places.find(p => p.id === selected?.id);
  function savePins(next) {
    setSaved({key: storageKey, pins: next});
    AsyncStorage.setItem(storageKey, JSON.stringify(next)).catch(() =>
      Alert.alert("Could not save pins", "These changes are only available until you leave the map."));
  }
  function addPin({nativeEvent: {coordinate}}) {
    if (!coordinate || saved.key !== storageKey) return;
    const add = (type, name, friendId) => {
      const pin = {id: String(Date.now()), lat: coordinate.latitude, lng: coordinate.longitude, type, name, friendId};
      savePins([...pins, pin]);
      setFilters(prev => ({...prev, [type]:true}));
      setSelected(pin);
      buzz("select");
    };
    function choose(type) {
      if (type === "friend") {
        if (!friends.length) return Alert.alert("No friends yet", "Meet another dog in Tap first.");
        return Alert.alert("Save a meeting spot", "This marks a place, not a friend's live location.", [
          ...friends.map(f => ({text: f.name, onPress: () => add(type, f.name, f.id)})),
          {text:"Cancel",style:"cancel"}
        ]);
      }
      const label = {park:"Dog park", vet:"Vet", alert:"Lost alert"}[type];
      if (Platform.OS === "ios") Alert.prompt("Save " + label.toLowerCase(), "Name this pin", [
        {text:"Cancel",style:"cancel"}, {text:"Save",onPress:value=>add(type, value?.trim() || label)}
      ], "plain-text", label);
      else add(type, label);
    }
    Alert.alert("Save a pin", "Only visible on this device", [
      ...MAP_FILTERS.map(f => ({text:f.label, onPress:()=>choose(f.id)})),
      {text:"Cancel",style:"cancel"}
    ]);
  }
  function toggleFilter(id) {
    buzz("select"); // 光滴答振动
    setFilters(prev => ({ ...prev, [id]: !prev[id] })); // 复制所有过滤器, 翻转仅此
    setSelected(null); // 关闭任何开卡
  }
  // 牌局按钮: 停车 发消息 (邀请朋友), 兽医 检查, 提醒 开消息
  function placeAction(p) {
    if (p.type === "vet") { // 兽医场所:
      checkIn(p.name, "vet"); // 记录兽医检查
      navigation.navigate("Check-ins"); // 显示“报到标签”
    } else navigation.navigate("Messages"); // 公园和公园警报:开放聊天
  }

  return ( // 绘制页面
    <ScrollView style={styles.page} contentContainerStyle={styles.content}>
      {/* 返回到 My Dog (goBack 关闭此屏幕) */}
      <BackButton label="My Dog" onPress={() => navigation.goBack()} />
      <View style={styles.header}>
        <Text style={styles.title}>Live map</Text>
        <View style={[styles.badge, lost && {backgroundColor:"#FFE4E1"}]}>
          <Text style={{fontWeight:"800",fontSize:12,color:lost ? theme.danger : "#237442"}}>{lost ? "● LOST" : dog.name}</Text>
        </View>
      </View>
      <View style={[styles.mapBox, {height:Math.max(285, Math.min(440, height * 0.45))}]}>
        {!point ? <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: 24 }}>
          <Text style={styles.cardTitle}>{busy ? "Locating " + dog.name + "…" : "No location yet"}</Text>
        </View> : <MapView
          onLongPress={addPin}
          ref={map}
          style={styles.map}
          initialRegion={regionFor(point)}
          onPanDrag={() => setFollow(false)} // 拖着地图站站
          onPress={event => { if (event.nativeEvent?.action !== "marker-press") setSelected(null); }} // 点击地图, 就会关闭卡片
        >
          {filters.friend // 只有在“朋友”过滤器打开时才
            ? spots.map((spot) => { // 朋友点一针一针
                const f = FRIENDS.find((x) => x.id === spot.friendId); // 查找朋友的数据
                return ( // 朋友的针针针
                  <Marker anchor={{x:0.5,y:0.5}} accessibilityLabel={(spot.demo ? "Demo · " : "") + f.name} stopPropagation key={"f" + spot.id} coordinate={{ latitude: spot.lat, longitude: spot.lng }} onPress={() => setSelected(spot)}>
                    {/* 朋友的圆相照就是针头 */}
                    <Image source={f.photo} style={[styles.pin, { borderColor: "#FFFFFF" }]} />
                  </Marker>
                );
              })
            : null}
          {/* 地点:公园、兽医、丢失的狗警示(只打开的种类) */}
          {places.map((p) => (
            <Marker anchor={{x:0.5,y:0.5}} accessibilityLabel={(p.demo ? "Demo · " : "") + p.name} stopPropagation key={"p" + p.id} coordinate={{ latitude: p.lat, longitude: p.lng }} onPress={() => setSelected(p)}>
              {/* 以这种颜色显示的圆形 */}
              <View style={[styles.placePin, { backgroundColor: PLACE_LOOK[p.type].color }]}>
                {p.type === "park" ? <Text style={{fontSize:19}}>🌳</Text> :
                  <Text style={styles.symbol}>{p.type === "vet" ? "✚" : "!"}</Text>}
              </View>
            </Marker>
          ))}
          {/* 狗狗失落时, 窃听狗牌的陌生人:小红点 */}
          <Marker zIndex={10} anchor={{x:0.5,y:0.5}} coordinate={{ latitude: point.lat, longitude: point.lng }} title={dog.name} description={gpsLabel}>
            <Image source={dog.photo} style={[styles.dogPin, { borderColor: lost ? "#FF3B30" : theme.tint }]} />
          </Marker>
        </MapView>}
        {point && Object.values(filters).some(Boolean) ? (
          <View pointerEvents="none" style={styles.demoNote}>
            <Text style={styles.demoText}>Demo · surrounding pins</Text>
          </View>
        ) : null}
      </View>
      <View style={styles.quickRow}>
        {MAP_FILTERS.map(f => (
          <Pressable key={f.id} onPress={() => toggleFilter(f.id)} accessibilityRole="button"
            accessibilityLabel={f.label} accessibilityState={{selected:filters[f.id]}}
            style={({pressed})=>[styles.quick, pressed && {transform:[{scale:0.9}]}]}>
            <LinearGradient
              colors={filters[f.id] ? ["#FFE0B8","#FFB56B","#F2893B"] : ["#F2F2F7","#E5E5EA"]}
              start={{x:0,y:0}} end={{x:1,y:1}} style={styles.quickCircle}>
              <Ionicons name={f.icon} size={24} color={filters[f.id] ? "#3A1F0B" : "#AEAEB2"} />
            </LinearGradient>
            <Text numberOfLines={1} adjustsFontSizeToFit style={filters[f.id] ? styles.quickLabel : styles.quickLabelOff}>{f.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" disabled={busy} onPress={refresh}
          style={[styles.action, {opacity:busy?0.65:1}]}>
          <Ionicons name="refresh" size={17} color="#3A1F0B" />
          <Text style={styles.actionText}>{busy ? "Locating…" : "Refresh"}</Text>
        </Pressable>
        <Pressable accessibilityRole="switch" accessibilityState={{checked:follow}}
          onPress={() => setFollow(!follow)} style={[styles.action,!follow && {backgroundColor:theme.card}]}>
          <Ionicons name="navigate" size={16} color="#3A1F0B" />
          <Text style={styles.actionText}>Follow</Text>
        </Pressable>
      </View>
      <Text style={styles.legendText}>{dog.name} · {gpsLabel}</Text>
      {problem ? <Text style={{color:theme.danger}}>{problem}</Text> : null}
      {friend || place ? ( // 插针被窃取: 显示其卡片
        <View style={styles.card}>
          {friend ? ( // a 朋友: 照片; 地点: 图标
            <Image source={friend.photo} style={styles.cardPhoto} />
          ) : (
            <View style={[styles.cardPhoto, styles.cardIcon, { backgroundColor: PLACE_LOOK[place.type].color }]}>
              <Ionicons name={PLACE_LOOK[place.type].icon} size={26} color="#FFFFFF" />
            </View>
          )}
          <View style={styles.flex}>
            <Text style={styles.cardTitle}>{friend ? friend.name + " · " + friend.breed : place.name}</Text>
            <Text style={styles.cardText} numberOfLines={3}>
              {selected.demo ? "Demo · " : ""}{friend ? "Meeting spot · " + (tag.meets[friend.id] || 0) + " meetings" : {park:"Dog park", vet:"Vet", alert:"Lost alert"}[place.type]}
            </Text>
            <Pressable // 牌卡的动作按钮卡的动作按钮卡
              onPress={() => (friend ? navigation.navigate("Friends", { screen: "FriendDetail", params: { id: friend.id }, initial: false }) : placeAction(place))} // 朋友:打开他们的页面;地点:,我...,我 placeAction
              accessibilityLabel={friend ? "Open " + friend.name : (place.type === "vet" ? "Check in at the vet" : place.type === "park" ? "Plan a walk here" : "I’m helping look")} // 由屏幕阅读者宣读
              style={({ pressed }) => [styles.cardButton, { opacity: pressed ? 0.6 : 1 }]} // 按下时淡化
            >
              <Text style={styles.cardButtonText}>{friend ? "Open profile" : (place.type === "vet" ? "Check in at the vet" : place.type === "park" ? "Plan a walk here" : "I’m helping look")}</Text>
            </Pressable>
            {!selected.demo && <Pressable style={{paddingVertical: 10}} onPress={() => Alert.alert("Remove this pin?", selected.name, [
              {text: "Cancel", style: "cancel"},
              {text: "Remove", style: "destructive", onPress: () => {
                savePins(pins.filter(p => p.id !== selected.id));
                setSelected(null);
              }}
            ])}><Text style={{color: theme.danger}}>Remove pin</Text></Pressable>}
          </View>
          {/* x 关闭卡片 */}
          <Pressable onPress={() => setSelected(null)} accessibilityLabel="Close" hitSlop={8}>
            <Ionicons name="close-circle" size={24} color="#C7C7CC" />
          </Pressable>
        </View>
      ) : null}

      {point && !selected ? <Text style={styles.legendText}>Press and hold the map to save a pin.</Text> : null}
    </ScrollView>
  );
}

// 性( 类型) (iOS 外观)
const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: theme.background },
  content: { padding: theme.space, paddingTop: topSpace(50), gap: 12, paddingBottom: 30 },
  header: { flexDirection: "row", alignItems: "center", gap:12 },
  title: { fontSize: 34, fontWeight: "bold", color: theme.text },
  badge: { backgroundColor:"#E4F4EA", borderRadius:16, paddingVertical:5, paddingHorizontal:10 },
  flex: { flex: 1 },
  // 地图框:圆角( 向外隐藏隐藏的剪贴图)
  mapBox: { borderRadius: theme.radius, overflow: "hidden", height: 380 },
  map: { flex: 1 },
  pin: { width: 44, height: 44, borderRadius: 22, borderWidth: 3 },
  dogPin: { width: 60, height: 60, borderRadius: 30, borderWidth: 4 },
  placePin: { width: 40, height: 40, borderRadius: 20, alignItems: "center", justifyContent: "center", borderWidth: 3, borderColor: "#FFFFFF" },
  tapDot: { width: 16, height: 16, borderRadius: 8, backgroundColor: "#FF3B30", borderWidth: 3, borderColor: "#FFFFFF" },
  // 窃用针卡
  card: { flexDirection: "row", gap: 12, backgroundColor: theme.card, borderRadius: theme.radius, padding: 12, alignItems: "flex-start" },
  cardPhoto: { width: 60, height: 60, borderRadius: 30 },
  cardIcon: { alignItems: "center", justifyContent: "center" },
  cardTitle: { fontSize: 17, fontWeight: "600", color: theme.text },
  cardText: { fontSize: 15, color: theme.muted, marginTop: 2 },
  cardButton: { alignSelf: "flex-start", backgroundColor: theme.tint, borderRadius: 999, paddingHorizontal: 14, height: 32, justifyContent: "center", marginTop: 8 },
  cardButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "600" },
  // 过滤器胶囊
  symbol: { color:"#fff", fontSize:20, fontWeight:"900" },
  demoNote: {position:"absolute", right:9, top:9, backgroundColor:"rgba(255,255,255,0.94)", borderRadius:14, paddingHorizontal:10, paddingVertical:5},
  demoText: {fontSize:11, fontWeight:"600", color:"#45454A"},
  quickRow: { flexDirection:"row", justifyContent:"space-between" },
  quick: { alignItems:"center", gap:6, width:"22%" },
  quickCircle: { width:56, height:56, borderRadius:18, alignItems:"center", justifyContent:"center" },
  quickLabel: { fontSize:12, fontWeight:"800", color:"#B4530F" },
  quickLabelOff: { fontSize:12, fontWeight:"bold", color:"#848489" },
  actions: {flexDirection:"row", gap:8},
  action: { flex:1, backgroundColor:"#F2893B", borderRadius:999, minHeight:40, justifyContent:"center", alignItems:"center", flexDirection:"row", gap:6 },
  actionText: {fontSize:15, fontWeight:"800", color:"#3A1F0B"},
  legendText: {textAlign:"center", color:"#636366", fontSize:14}
});
