process.chdir(__dirname);
process.loadEnvFile("./gfd-expo-go/.env.local");
const fs=require('fs');
(async()=>{
for(const d of ['gfd-expo-go','GoodFriendDog_v2']){
 const s=fs.readFileSync(d+'/services/server.js','utf8');
 const mod=await import('data:text/javascript;base64,'+Buffer.from(s).toString('base64'));
 const base=mod.DEFAULT_SERVER;
 console.log(d,await mod.ping(base));
 const tag=await mod.fetchTag(base,'GFD-3F9C');
 console.log('age',tag.now-tag.boardSeen,'lookup',tag.lookup?.status,'source',tag.location?.source);
}
})().catch(e=>{console.error(e.message.slice(0,120));process.exitCode=1})
