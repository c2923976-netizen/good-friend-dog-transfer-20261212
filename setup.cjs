// Configure a fresh copy. No network request and no installation.
const fs=require('node:fs'),os=require('node:os'),crypto=require('node:crypto');
const {execFileSync}=require('node:child_process');
process.chdir(__dirname);
const nets=Object.entries(os.networkInterfaces()).flatMap(([adapter,rows])=>
 rows.filter(r=>r.family==='IPv4'&&!r.internal&&/^(10\.|192\.168\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(r.address))
 .map(r=>({adapter, address:r.address})));
const pick=process.argv[2];
const found=pick?nets.find(n=>n.address===pick):nets.length===1?nets[0]:null;
if(!found){
 console.error('请连接热点或私人 Wi-Fi，再指定当前电脑的 IPv4 地址。可用地址如下');
 for (const n of nets) console.error(n.adapter,'  node setup.cjs '+n.address);
 process.exit(1);
}
let hostname=os.hostname().replace(/\.local$/i,'');
if(process.platform==='darwin')try {hostname=execFileSync('/usr/sbin/scutil',['--get','LocalHostName'],{encoding:'utf8'}).trim()}catch{}
const host=/^[a-z0-9-]+$/i.test(hostname)?hostname+'.local':found.address;
const config='server/network.local.json';
const existing=fs.existsSync(config)?JSON.parse(fs.readFileSync(config,'utf8')):{};
const client=existing.client || crypto.randomBytes(16).toString('hex');
if(!/^[a-f0-9]{32}$/.test(client))throw Error("Invalid local config");
fs.writeFileSync(config,JSON.stringify({...found,client},null,2)+'\n',{mode:0o600});
for(const d of ['gfd-expo-go','GoodFriendDog_v2']){
 const file=d+'/.env.local';
 const env=fs.existsSync(file)?fs.readFileSync(file,'utf8').split(/\r?\n/).filter(l=>l&&!/^EXPO_PUBLIC_(GFD_HOST|GFD_CLIENT|SERVER_URL)=/.test(l)):[];
 env.push('EXPO_PUBLIC_SERVER_URL=http://'+found.address+':1880','EXPO_PUBLIC_GFD_HOST='+host,'EXPO_PUBLIC_GFD_CLIENT='+client);
 if(d==='GoodFriendDog_v2'&&!env.some(l=>l.startsWith('EXPO_PUBLIC_GFD_IOS_MANUAL_TAG=')))env.push('EXPO_PUBLIC_GFD_IOS_MANUAL_TAG=1');
 fs.writeFileSync(file,env.join('\n')+'\n',{mode:0o600});
}
console.log('Configured',found.adapter,found.address,host,'· Node-RED 1880 · Expo Go 8082');
