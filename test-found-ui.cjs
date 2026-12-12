const assert=require('assert/strict'),fs=require('fs'),load=require('module').createRequire(require('path').resolve('gfd-expo-go/package.json')),babel=load('@babel/core')
async function run(dir){
const jsx=(type,props)=>({type,props})
const compile=babel.transformSync(fs.readFileSync(dir+'/components/LostHelp.js','utf8'),{configFile:false,babelrc:false,plugins:[[load('@babel/plugin-transform-react-jsx'),{runtime:'automatic'}],load('@babel/plugin-transform-modules-commonjs')]}).code
const dog={name:'Mochi',id:2,ownerName:'Ma Wenjun',tagId:'GFD-7A21',lostSince:123}
let slots=[],i=0,found=null,confirm,reports=0,sent=0
const stub={react:{useRef(v){let k=i++;return slots[k]??={current:v}},useState(v){let k=i++;if(!(k in slots))slots[k]=v;return[slots[k],x=>slots[k]=x]}},'react/jsx-runtime':{jsx,jsxs:jsx},'react-native':{StyleSheet:{create:x=>x},Alert:{alert:(t,m,b)=>{confirm=b[1].onPress}}},'react-native-maps':{default:'Map',__esModule:true},'../data/tagSimulator':{getTag:()=>({server:{me:1,session:1,status:'online'}})},'../services/server':{postNfcFound:async(_,v)=>{reports++;assert.equal(v.tagId,dog.tagId);return {found:true,dog}},postMessage:async(_,v)=>{assert.equal(v.to,2);assert(v.text.includes('12.000000,34.000000'));sent++;return v}}}
let e={};new Function('exports','require',compile)(e,id=>stub[id]||{})
function nodes(){i=0;const t=e.default({dog,found,onFound:r=>found=r});const flat=n=>Array.isArray(n)?n.flatMap(flat):n?.props?[n,...flat(n.props.children)]:[];return flat(t)}
const click=title=>nodes().find(x=>x.props.title===title).props.onPress()
click('Report found');assert.equal(reports,0);await confirm();assert(found);assert.equal(reports,1)
click('Share sighting location')
const map=()=>nodes().find(x=>x.type==='Map').props
map().onUserLocationChange({nativeEvent:{coordinate:{latitude:10,longitude:20}}})
map().onPress({nativeEvent:{coordinate:{latitude:12,longitude:34}}})
assert.equal(sent,0);await click('Send pin to Ma Wenjun');assert.equal(sent,1)
console.log(dir,'PASS confirm found, preview, manual correction, explicit share to owner')
}
;(async()=>{for(const dir of ['gfd-expo-go','GoodFriendDog_v2'])await run(dir)})()
