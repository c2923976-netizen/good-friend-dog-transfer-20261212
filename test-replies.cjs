const fs=require('fs'),vm=require('vm'),assert=require('assert');
(async()=>{
for (const path of ['gfd-expo-go','GoodFriendDog_v2']){
 const read=f=>fs.readFileSync(__dirname+'/'+path+'/data/'+f+'.js','utf8');
 const s=read('tagSimulator'), funcs=s.slice(s.indexOf('export function sendMessage'),s.indexOf('\n}',s.indexOf('function addSimulatedReply'))+2).replace('export ','');
 for(const mode of ['offline','online','joined','human','failed','unknown','changed','burst']){
 let timers=[],posts=[],tag={chats:{},alerts:[],server:{status:'online',url:'local',me:1,online:mode==='online'?[2]:[]}};
 const ctx={tag,openChatId:2,chatPerson:()=>({name:'Mochi',ownerName:'Owner'}),activeDog:()=>({name:'Lucky'}),buzz(){},now:()=>'',update:x=>Object.assign(tag,x),setTimeout:(f,t)=>{assert.equal(t,1500);timers.push(f)},withMessage:(id,from,text,extra)=>({chats:{2:[...(tag.chats[2]||[]),{from,text,...extra}]}}),postMessage:async(u,m)=>{posts.push(m);if(mode==='failed')throw Error();return {...m,ts:100}},fetchInbox:async()=>{if(mode==='unknown')throw Error();return {online:mode==='joined'?[2]:[],messages:mode==='human'?[{from:2}]:[]}}};
 vm.runInNewContext(read('smartReply').replace('export function','function')+'\n'+funcs,ctx);
 ctx.sendMessage(2,'hello');if(mode==='burst')ctx.sendMessage(2,'hello again');
 await new Promise(setImmediate);
 if(mode==='changed')tag.server.me=3;
 for(const f of timers)await f();
 assert.equal(tag.chats[2].filter(x=>x.text.startsWith('Simulated reply · ')).length,Number(['offline','burst'].includes(mode)),mode);
 assert.equal(posts.length,mode==='burst'?2:1);if(mode==='failed')assert(tag.chats[2][0].failed)
 }
 console.log(path,'8 passed')
}
})()
