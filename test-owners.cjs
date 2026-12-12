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
 return {...t, mock:mods['./mock'],poll:()=>poll(),pause(){onInbox=new Promise(r=>pending=r)},resume(){onInbox=null;pending()},service}
}

;(async()=>{
 const want=[['Huanxu An','Lucky','GFD-3F9C'],['Ma Wenjun','Mochi','GFD-7A21'],['Yu Haoyang','Coco','GFD-9B55'],['Peng Yanqiao','Bobo','GFD-2C08']]
 const users=api('get','users').users
 for(const dir of ['GoodFriendDog_v2','gfd-expo-go']){
 const a=client(dir)
 for(const id of [1,2,3,4,1]){
 const u=users.find(x=>x.id===id)
 await a.signInDemo(u)
 const t=a.getTag(),d=a.activeDog(t),expect=want[id-1]
 assert.deepEqual([t.profile.ownerName,d.name,t.tagId],expect)
 assert.deepEqual([u.name,u.dog],expect.slice(0,2))
 assert.equal(d.id,id);assert.equal(t.server.me,id)
 assert(d.photo.includes(d.name.toLowerCase()+'.jpg'))
 assert(!a.mock.FRIENDS.some(f=>f.id===id));assert.equal(a.mock.FRIENDS.length,3)
 assert(t.screen.startsWith(d.name.toUpperCase()))
 if(id===2){a.updateDog({name:'Mochi 2'})}
 console.log(dir,id,d.name,'photo, profile, owner, identity display, tag OK')
 a.disconnectServer()
 }
 await a.signInDemo(users[1]); assert.equal(a.getMyDog().name,'Mochi 2');a.disconnectServer()
 await a.signInDemo(null,'Sample','Pixel');assert.equal(a.getMyDog().name,'Pixel');assert.equal(a.getTag().profile.ownerName,'Sample')
 assert.notEqual(a.getTag().tagId,'GFD-3F9C')
 console.log('Custom dog and account switching passed')
 }
})().catch(e=>{console.log(e.message.slice(0,200));process.exit(1)})
