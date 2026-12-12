process.chdir(__dirname)
const fs=require('fs'),assert=require('assert/strict'),path=require('path')
const load=require('module').createRequire(path.resolve('gfd-expo-go/package.json')),babel=load('@babel/core')
const flows=require('./server/flows.json')
const state=new Map()
function api(method,url,payload,query={}){
 const f=flows.find(a=>a.url==='/gfd/'+url&&a.method===method)
 return new Function('msg','global',flows.find(n=>n.id===f.wires[0][0]).func)({payload,req:{query}},state).payload
}
function client(dir){
 let poll,pending,onInbox
 const service={DEFAULT_SERVER:'mock',DEFAULT_ME:1,ping:async()=>true,cleanUrl:x=>x,fetchTag:async()=>({}),postMessage:async(base,m)=>api('post','messages',m),joinServer:async(base,name,dog)=>api('post','users',{name,dog}),fetchUsers:async()=>api('get','users'),fetchInbox:async(base,me,since)=>{const r=api('get','messages',null,{me,since});if(onInbox)await onInbox;return r}}
 const mods={'../services/tagService':{},'../services/server':service,'../components/Haptics':{buzz(){}},'./smartReply':{}}
 function read(f){let js=babel.transformSync(fs.readFileSync(dir+'/data/'+f+'.js','utf8'),{configFile:false,babelrc:false,plugins:[load('@babel/plugin-transform-modules-commonjs')]}).code
 const exp={}
 new Function('exports','require','setInterval','clearInterval','setTimeout',js)(exp,id=>mods[id]||id,fn=>(poll=fn,1),()=>poll=null,()=>{})
 return exp}
 mods['./mock']=read('mock')
 const t=read('tagSimulator')
 return {...t,poll:()=>poll(),pause(){onInbox=new Promise(r=>pending=r)},resume(){onInbox=null;pending()},service}
}
async function check(a,b){
 assert(!a.getTag().chatProfile);assert.equal(a.getTag().server.status,'off')
 const users=api('get','users').users
 await a.signInDemo(users[0])
 await b.signInDemo(null,'June','Cookie')
 const id=b.getTag().server.me;assert(id>100)
 await a.poll();assert(a.getTag().recent.includes(id))
 a.sendMessage(id,'hi');assert.equal(a.getTag().recent[0],id)
 await b.poll();assert.equal(b.getTag().chats[1][0].text,'hi');assert.equal(b.getTag().alerts[0].text,'hi')
 b.sendMessage(1,'hello');await a.poll();assert.equal(a.getTag().chats[id].at(-1).text,'hello')
 assert.equal(a.getTag().alerts[0].text,'hello')
 a.sendMessage(4,'test');assert.equal(a.getTag().recent[0],4)
 a.pause();const old=a.poll();await new Promise(setImmediate);a.disconnectServer()
 assert(!a.getTag().chatProfile);assert.deepEqual(a.getTag().chats,{});assert.deepEqual(a.getTag().alerts,[])
 a.resume();await a.signInDemo(users[1]);await old
 assert.equal(a.getTag().chatProfile.id,2);assert.deepEqual(a.getTag().chats,{})
 b.disconnectServer();await b.signInDemo(null,'june','cookie');assert.equal(b.getTag().server.me,id);assert.equal(b.getTag().chats[1].length,2)
 a.disconnectServer();await a.signInDemo(api('get','users').users.find(x=>x.id===id))
 assert.equal(a.getTag().server.me,id);assert.equal(a.getTag().chats[1].length,2)
 a.disconnectServer();a.service.ping=async()=>{throw Error('Offline')}
 await assert.rejects(a.signInDemo(users[0]),/Node-RED/);assert(!a.getTag().chatProfile)
 console.log('PASS sign in, create, list, two-way chat, first banner, ordering, logout, delayed response, history, dedup, offline')
}
;(async()=>{for(const dirs of [['GoodFriendDog_v2','gfd-expo-go'],['gfd-expo-go','GoodFriendDog_v2']]){
state.clear();await check(...dirs.map(client))
}})().catch(e=>{console.error(e.stack.slice(0,450));process.exitCode=1})
