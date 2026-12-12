const fs=require('fs'),assert=require('assert')
;(async()=>{
for(const d of ['gfd-expo-go','GoodFriendDog_v2']){
 let n=0;
 const mod=await import('data:text/javascript;base64,'+Buffer.from(fs.readFileSync(__dirname+'/'+d+'/services/server.js')).toString('base64'))
 global.fetch=async(url,opts)=>({ok:true,json:async()=>opts.method==='POST'?{request:String(++n)}:{location:{source:'LBS',request:String(n),lat:1,lng:2}}})
 for(let i=1;i<3;i++){
 const fix=await mod.locateTag(mod.DEFAULT_SERVER,'GFD-3F9C',()=>true);assert.equal(fix.request,String(i));assert.equal(n,i)}
 console.log(d,'2 simulated map requests OK')
}
})().catch(e=>{console.error(e.message.slice(0,100));process.exitCode=1})
