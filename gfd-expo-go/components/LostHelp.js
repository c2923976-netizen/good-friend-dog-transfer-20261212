import { useRef, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { getTag } from "../data/tagSimulator";
import { postMessage, postNfcFound } from "../services/server";
import PillButton from "./PillButton";

function point(c) {
  if (!c || !Number.isFinite(c.latitude) || !Number.isFinite(c.longitude) ||
      Math.abs(c.latitude) > 90 || Math.abs(c.longitude) > 180) return null;
  return {latitude:c.latitude, longitude:c.longitude};
}

export default function LostHelp({ dog, navigation, onFound, found }) {
  const [show, setShow] = useState(false);
  const [pin, setPin] = useState(null);
  const [manual, setManual] = useState(false);
  const [status, setStatus] = useState("");
  const map = useRef(null);
  const chosen = useRef(false);
  const locked = useRef(false);
  const session = useRef(getTag().server.session);
  const reporting = useRef(false);
  const [pending, setPending] = useState(false);
  const requestId = useRef("found-" + Date.now() + "-" + Math.random().toString(36).slice(2));
  const busy = status === "Sending…";
  const sent = status === "Location sent";
  const chat = () => navigation.navigate("Messages", { screen:"Chat", params:{id:dog.id}, initial:false });
  async function report() {
    if (reporting.current || found || busy) return;
    const server = getTag().server;
    if (server.session !== session.current || server.status !== "online") {
      Alert.alert("Reconnect to Node-RED first."); return;
    }
    reporting.current = true;
    setPending(true);
    try {
      const result = await postNfcFound(server.url, {me:server.me, tagId:dog.tagId,
        lostSince:dog.lostSince, requestId:requestId.current});
      if (!result.found || result.dog?.tagId !== dog.tagId) throw Error("Report not confirmed.");
      if (getTag().server.session === session.current) onFound(requestId.current);
    } catch(e) {
      Alert.alert("Report not confirmed",e.message);
      reporting.current = false;
    } finally { setPending(false); }
  }
  function preview() {
    chosen.current = false;
    setManual(false);
    setPin(null);
    setStatus("");
    setShow(true);
  }
  function locate(event) {
    const c = event.nativeEvent.coordinate;
    const p = point(c);
    if (chosen.current || !p || (c.latitude === 0 && c.longitude === 0) ||
        c.accuracy < 0 || (c.timestamp && c.timestamp < Date.now()-60000)) return;
    chosen.current = true;
    setPin(p);
    map.current?.animateToRegion({...p,latitudeDelta:0.005,longitudeDelta:0.005},350);
  }
  function adjust(event) {
    const p = point(event.nativeEvent.coordinate);
    if (!p || locked.current) return;
    chosen.current = true;
    setManual(true);
    setPin(p);
    setStatus("");
  }
  async function send() {
    if (locked.current || !pin) return;
    const server=getTag().server;
    if (server.session !== session.current || server.status !== "online") {
      setStatus("Reconnect to Node-RED before sending."); return;
    }
    locked.current=true;
    setStatus("Sending…");
    try {
      const id="sighting-"+Date.now()+"-"+Math.random().toString(36).slice(2);
      const text="Spotted "+dog.name+" · https://maps.apple.com/?ll="+pin.latitude.toFixed(6)+","+pin.longitude.toFixed(6);
      const saved=await postMessage(server.url,{id,from:server.me,to:dog.id,text,sightingTag:dog.tagId,foundRequest:found,lostSince:dog.lostSince});
      if(saved.id!==id || saved.to!==dog.id) throw Error("Delivery not confirmed.");
      setStatus("Location sent");
      setShow(false);
      setPin(null);
    } catch(e) {
      locked.current=false;
      setStatus(e.message==="This dog is no longer lost." ? e.message : "Delivery not confirmed. Check the chat before retrying.");
    }
  }
  return <View style={s.box}>
    <Text style={s.title}>{dog.name}{found ? " was found" : " is lost"}</Text>
    <Text style={s.note}>Contact {dog.ownerName} or share where you saw {dog.name}.</Text>
    {found ? <Text style={{color:"#166C35"}}>{dog.ownerName} was notified.</Text> :
      <PillButton title={pending ? "Reporting…" : "Report found"} onPress={() => {
        if (!pending && !busy) Alert.alert("Found " + dog.name + "?",
          "Only confirm if the dog is safe. This will notify " + dog.ownerName + " and turn off Lost mode. Your location is not sent.",
          [{text:"Cancel",style:"cancel"},{text:"Confirm found",onPress:report}]);
      }} />}
    <PillButton title="Message owner" onPress={chat} />
    {dog.ownerPhone ? <PillButton kind="light" title="Call owner" onPress={() => {
      const number=dog.ownerPhone.replace(/[^+0-9]/g,"");
      Alert.alert("Call "+dog.ownerName+"?",dog.ownerPhone,[{text:"Cancel",style:"cancel"},
        {text:"Call",onPress:()=>Linking.openURL("tel:"+number).catch(()=>Alert.alert("Calling unavailable"))}]);
    }} /> : null}
    {!show && !sent ? <PillButton title="Share sighting location" kind="light" onPress={preview}/> : null}
    {show ? <>
      <Text style={s.note}>{pin ? (manual ? "Selected spot" : "Your phone’s location") + " · Tap the map to move the pin." : "Locating… Allow location access, or zoom in and tap the map to choose a spot."}</Text>
      <MapView ref={map} style={s.map} showsUserLocation={!pin} onUserLocationChange={locate}
        onPress={adjust} initialRegion={{latitude:31,longitude:115,latitudeDelta:40,longitudeDelta:40}}>
        {pin ? <Marker coordinate={pin} /> : null}
      </MapView>
      <Text style={s.note}>The pin will be saved in the chat. Anyone using either demo profile can see it.</Text>
      {pin ? <PillButton title={busy ? status : "Send pin to "+dog.ownerName} onPress={send}/> : null}
      {!busy ? <Pressable accessibilityRole="button" style={s.cancel} onPress={()=>{setShow(false);setPin(null);setStatus("");}}>
        <Text style={s.note}>Cancel</Text></Pressable> : null}
    </> : null}
    {status && !busy ? <Text accessibilityRole="alert" style={{color:sent?"#166C35":"#AD2724"}}>{status}</Text> : null}
  </View>;
}
const s=StyleSheet.create({
  box:{padding:15,borderRadius:18,backgroundColor:"#FFF",gap:10,marginVertical:14},
  title:{fontSize:22,fontWeight:"800",color:"#BE2723"},note:{color:"#504E53",fontSize:15,lineHeight:21},
  map:{height:260,borderRadius:12,overflow:"hidden"},cancel:{alignItems:"center",padding:8}
});
