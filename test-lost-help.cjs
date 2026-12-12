const assert=require('assert/strict'),f=require('./server/flows.json'),store=new Map()
function run(id,payload={},query={}){
const fn=f.find(n=>n.id===id).func
return new Function('msg','global',fn)({payload,req:{query}},store)}
run('gfd_nfc_seed')
const tagId='GFD-7A21',scan={me:1,myDogId:1,scannedTagId:tagId,requestId:'scan-demo-123'}
store.set('tags',{[tagId]:{mode:'lost'}})
store.set('users',[{id:101}])
for(const me of [1,101]){
const x=run('gfd_nfc_scan_fn',{...scan,me,myDogId:me}).payload
assert(x.lost && x.dog.id===2 && x.dog.status==='lost')
}
assert.equal(store.get('nfcState'),undefined)
assert.equal(store.get('messages'),undefined)
const m={id:'demo',from:1,to:2,sightingTag:tagId,text:'Spotted Mochi · https://maps.apple.com/?ll=12.000000,34.000000'}
assert.equal(run('gfd_send_fn',{...m,to:3}).statusCode,409)
assert.equal(run('gfd_send_fn',m).payload.id,'demo')
assert.equal(run('gfd_inbox_fn',{}, {me:'2'}).payload.messages[0].text,m.text)
assert.equal(run('gfd_inbox_fn',{}, {me:'3'}).payload.messages.length,0)
store.set('tags',{[tagId]:{mode:'identity'}})
assert.equal(run('gfd_send_fn',m).statusCode,409)
assert.equal(run('gfd_nfc_scan_fn',scan).payload.meetCount,1)
console.log('PASS lost scan, guest, no count, no auto-send, correct owner, stale rejection, normal scan')
