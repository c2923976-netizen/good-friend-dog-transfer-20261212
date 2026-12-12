const assert = require('assert'),fs=require('fs'), { createRequire }=require('module');
const load=createRequire(__dirname+'/gfd-expo-go/package.json');
const babel=load('@babel/core');
async function run(dir){
const code=babel.transformSync(fs.readFileSync(__dirname+'/'+dir+'/screens/LiveMapScreen.js','utf8'),{configFile:false,babelrc:false,plugins:[[load('@babel/plugin-transform-react-jsx'),{runtime:'automatic'}],load('@babel/plugin-transform-modules-commonjs')]}).code;
let i=0,states=[],ran=false,params=[],timers=[],calls=0,alert,store,tag={meets:{2:1},tagId:'GFD-3F9C',server:{status:'online',url:'test'}};
const el=(type,props)=>({type,props}),fake={react:{useState(v){let k=i++;if(!(k in states)) states[k]=v;return [states[k],x=>states[k]=typeof x==='function'?x(states[k]):x]},useRef(v){let k=i++;return states[k]??={current:v}},useEffect(fn){if(!ran)timers.push(fn)}},'react/jsx-runtime':{jsx:el,jsxs:el},'react-native':{useWindowDimensions:()=>({height:910}),StyleSheet:{create:x=>x},View:'View',Text:'Text',Pressable:'P',Image:'Image',ScrollView:'Scroll',Alert:{alert:(...args)=>alert=args,prompt:(...args)=>alert=args},Platform:{OS:'ios'}},'react-native-maps':{__esModule:true,default:'Map',Marker:'Pin'},'../data/explore':{MAP_FILTERS:['friend','park','vet','alert'].map(id=>({id,label:id}))},'../theme':{theme:{},topSpace:()=>0},'../components/Haptics':{buzz(){}},'../data/mock':{FRIENDS:[{id:2,name:'Mochi',tagId:'Mochi'},{id:4,name:'Bobo',tagId:'Bobo'},{id:3,name:'Coco',tagId:'Coco'}]},'../data/tagSimulator':{getTag:()=>tag,getMapTracking:()=>({}),activeDog:()=>({name:'Lucky'}),onTagChange:()=>()=>{}},'../services/server':{locateTag:async()=>{calls++;return {lat:11,lng:18,seenAt:Date.now()}}},'@react-native-async-storage/async-storage':{getItem:async()=>store,setItem:async(k,v)=>store=v}};
const filterData = fs.readFileSync(__dirname+'/'+dir+'/data/explore.js','utf8').split('export const MAP_FILTERS = ')[1].split('];')[0]+']';
fake['../data/explore'].MAP_FILTERS = new Function('return ('+filterData+')')();
for (const f of fake['../data/mock'].FRIENDS) f.photo=f.name+'.jpg';
let out={};new Function('require','exports',code)(id=>fake[id]||{},out)
const navigation={addListener:()=>()=>{},isFocused:()=>true}
function render(){i=0;let tree=out.default({navigation});ran=true;const walk=n=>Array.isArray(n)?n.flatMap(walk):n?.props?[n,...walk(n.props.children)]:[];return walk(tree)}
render();timers.forEach(f=>f());await new Promise(setImmediate)
const pick=(type)=>render().filter(t=>t.type===type).map(x=>x.props)
assert.equal(pick('Pin').length,8)
assert.equal(pick('Pin').filter(p=>p.accessibilityLabel?.includes('Demo')).length,7)
assert.equal(pick('Pin').at(-1).coordinate.latitude,11)
// Check every combination against the visible controls and rendered icons.
const labels = ['Friends', 'Dog parks', 'Vets', 'Lost alerts'];
for(let mask=0;mask<16;mask++){
  labels.forEach((label,i)=>{
    const button=pick('P').find(b=>b.accessibilityLabel===label);
    assert(button,label);
    if(button.accessibilityState.selected!==Boolean(mask & (1<<i)))button.onPress();
  });
  labels.forEach((label,i)=>{
    const button=pick('P').find(b=>b.accessibilityLabel===label);
    const gradientColors=button.children[0].props.colors;
    assert.deepStrictEqual(gradientColors,mask&(1<<i)?['#FFE0B8','#FFB56B','#F2893B']:['#F2F2F7','#E5E5EA'],label);
  });
  const markers=pick('Pin');
  assert.equal(markers.filter(m=>m.title==='Lucky').length,1);
  const other=markers.filter(m=>m.title!=='Lucky');
  const icons=other.map(m=>{
    const child=m.children;
    return child.type==='Image'?child.props.source:child.props.style[1].backgroundColor+child.props.children.props.children;
  });
  assert.deepStrictEqual(icons, [
    ...(mask&1 ? ['Mochi.jpg','Bobo.jpg','Coco.jpg'] : []),
    ...(mask&2 ? ['#34C759🌳','#34C759🌳'] : []),
    ...(mask&4 ? ['#007AFF✚'] : []),
    ...(mask&8 ? ['#FF3B30!'] : [])
  ]);
  assert.equal(calls,1);
}
console.log(dir,'all 16 filter combinations passed');
for (let m of pick('Pin').slice(0,-1)){
 m.onPress();assert(pick('P').find(b=>b.accessibilityLabel==='Close'))
 pick('P').find(b=>b.accessibilityLabel==='Close').onPress()
}
for(let j=0;j<4;j++){
pick('Map')[0].onLongPress({nativeEvent:{coordinate:{latitude:11+j/10,longitude:18}}})
alert[2][j].onPress();alert[2][j?1:0].onPress('saved')
assert.equal(pick('Pin').length,9+j)
}
assert.equal(JSON.parse(store).length,4)
for(let j=0;j<4;j++){
let btn=()=>pick('P').filter(b=>b.accessibilityState?.selected!==undefined)[j]
btn().onPress();assert.equal(pick('Pin').length,12-[4,3,2,2][j]);btn().onPress();assert.equal(pick('Pin').length,12)
}
assert.equal(calls,1);await pick('P').find(p=>p.disabled===false).onPress();assert.equal(calls,2)
assert.equal(pick('Pin').length,12);assert.equal(pick('Pin').at(-1).coordinate.latitude,11)
console.log(dir,'map, pins, four filters, refresh OK')
}
(async()=>{for(const path of ['gfd-expo-go','GoodFriendDog_v2']) await run(path)})()
