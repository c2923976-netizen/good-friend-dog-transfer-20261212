import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { DogLogo } from "../components/Brand";
import OwnerAvatar from "../components/OwnerAvatar";
import { CHAT_PEOPLE } from "../data/mock";
import { signInDemo } from "../data/tagSimulator";
import { DEFAULT_SERVER, fetchUsers, ping } from "../services/server";

export default function DemoLoginScreen() {
  const [list, setList] = useState([]);
  const [create, setCreate] = useState(false);
  const [name, setName] = useState("");
  const [dog, setDog] = useState("");
  const [busy, setBusy] = useState("list");
  const [error, setError] = useState("");
  const lock = useRef(false);
  const ready = !busy && name.trim() && dog.trim();

  async function load() {
    if (lock.current) return;
    lock.current = true;
    setBusy("list");
    setError("");
    try {
      await ping(DEFAULT_SERVER);
      const result = await fetchUsers(DEFAULT_SERVER);
      if (!Array.isArray(result.users)) throw Error();
      setList(result.users);
    } catch {
      setError("Can't reach Node-RED. Check that the phone and Mac are on the same Wi-Fi, then refresh.");
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }
  useEffect(() => { load(); }, []);

  async function choose(person) {
    if (lock.current || (!person && !ready)) return;
    lock.current = true;
    setBusy(person ? person.id : "new");
    setError("");
    try {
      await signInDemo(person, name.trim(), dog.trim());
    } catch (e) {
      setError(e.message || "Could not connect. Please try again.");
    } finally {
      lock.current = false;
      setBusy(null);
    }
  }

  return (
    <SafeAreaView style={s.page}>
      <KeyboardAvoidingView style={s.page} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView contentContainerStyle={s.wrap} keyboardShouldPersistTaps="handled">
          <View style={s.brand}><DogLogo size={48} /><Text style={s.wordmark}>Good Friend Dog</Text></View>
          <Text style={s.title}>{create ? "New chat profile" : "Who’s chatting?"}</Text>
          <Text style={s.note}>Demo only · No password. Anyone can choose a profile and see its chats.</Text>
          <View style={s.tabs}>
            {["Sign in", "New profile"].map((label, i) => (
              <Pressable accessibilityRole="tab" accessibilityState={{ selected: create === !!i }} key={label}
                disabled={!!busy} onPress={() => { setCreate(!!i); setError(""); }}
                style={[s.tab, create === !!i && s.active]}>
                <Text style={s.tabText}>{label}</Text>
              </Pressable>
            ))}
          </View>
          {error ? <Text accessibilityRole="alert" style={s.error}>{error}</Text> : null}
          {create ? <>
            <View style={s.card}>
              <TextInput style={s.field} placeholder="Your name" accessibilityLabel="Your name" autoCorrect={false}
                value={name} onChangeText={setName} maxLength={40} editable={!busy} placeholderTextColor="#787880" />
              <TextInput style={s.field} placeholder="Dog’s name" accessibilityLabel="Dog’s name" autoCorrect={false}
                value={dog} onChangeText={setDog} maxLength={40} editable={!busy} placeholderTextColor="#787880"
                returnKeyType="done" onSubmitEditing={() => choose(null)} />
            </View>
            <Pressable accessibilityRole="button" disabled={!ready} onPress={() => choose(null)}
              style={({pressed}) => [s.action, (!ready || pressed) && {opacity:0.55}]}>
              <Text style={s.button}>{busy ? "Joining…" : "Join as new user"}</Text>
            </Pressable>
          </> : <>
            <View style={s.head}>
              <Text style={s.caption}>CHOOSE YOUR PROFILE</Text>
              <Pressable hitSlop={10} accessibilityRole="button" accessibilityLabel="Refresh profiles" disabled={!!busy} onPress={load}>
                <Ionicons name="refresh" size={23} color="#A7490E" />
              </Pressable>
            </View>
            {busy === "list" ? <ActivityIndicator size="large" color="#E8782F" /> : (
              <View style={s.card}>
                {list.map((p,i) => {
                  const photo = CHAT_PEOPLE.find(owner => owner.id === p.id)?.photo;
                  return <Pressable key={p.id} accessibilityRole="button" accessibilityLabel={"Sign in as " + p.name + ", " + p.dog}
                    disabled={!!busy} onPress={() => choose(p)}
                    style={({pressed}) => [s.row, i > 0 && s.rule, pressed && {backgroundColor:"#FFF0E4"}]}>
                    {photo ? <Image source={photo} style={s.photo} /> : <OwnerAvatar name={p.name} size={46} />}
                    <View style={{flex:1}}>
                      <Text numberOfLines={1} style={s.name}>{p.name}</Text>
                      <Text numberOfLines={1} style={s.dog}>{p.dog || "Dog owner"}{p.online ? "  ·  Online" : ""}</Text>
                    </View>
                    {busy === p.id ? <ActivityIndicator color="#E8782F"/> : <Ionicons name="chevron-forward" size={19} color="#99999F" />}
                  </Pressable>;
                })}
              </View>
            )}
          </>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  page:{flex:1,backgroundColor:"#F2F2F7"},
  wrap:{paddingHorizontal:20,paddingTop:20,paddingBottom:36,width:"100%",maxWidth:520,alignSelf:"center"},
  brand:{flexDirection:"row",alignItems:"center",gap:10,marginBottom:23},
  wordmark:{fontSize:18,fontWeight:"700",color:"#29211D"},
  title:{fontSize:32,fontWeight:"800",letterSpacing:-0.8,color:"#171412"},
  note:{fontSize:15,lineHeight:21,color:"#606069",marginTop:7},
  tabs:{flexDirection:"row",padding:3,backgroundColor:"#E3E3E9",borderRadius:12,marginVertical:20},
  tab:{flex:1,paddingVertical:11,alignItems:"center",borderRadius:9},
  active:{backgroundColor:"#FFF"},tabText:{color:"#221C19",fontSize:15,fontWeight:"600"},
  card:{backgroundColor:"#FFF",borderRadius:17,overflow:"hidden"},
  head:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",marginHorizontal:5,marginBottom:9},
  caption:{fontSize:12,fontWeight:"600",letterSpacing:0.7,color:"#64646E"},
  row:{minHeight:71,flexDirection:"row",alignItems:"center",paddingHorizontal:14,paddingVertical:11,gap:13},
  rule:{borderTopWidth:StyleSheet.hairlineWidth,borderTopColor:"#D9D9DF"},
  photo:{width:46,height:46,borderRadius:23},name:{fontSize:17,fontWeight:"600",color:"#171412"},
  dog:{fontSize:14,color:"#68686F",marginTop:3},field:{fontSize:17,padding:17,color:"#151515",borderBottomWidth:StyleSheet.hairlineWidth,borderBottomColor:"#DDD"},
  error:{color:"#AB2A22",lineHeight:20,fontSize:15,marginBottom:14},
  action:{marginTop:16,borderRadius:15,padding:16,alignItems:"center",backgroundColor:"#EA843F"},
  button:{color:"#2B170A",fontSize:17,fontWeight:"700"}
});
