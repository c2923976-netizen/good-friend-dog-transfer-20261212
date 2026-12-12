const assert=require('assert/strict'),flows=require('./server/flows.json'),state=new Map()
function run(id,payload={},query={}){return new Function('msg','global',flows.find(n=>n.id===id).func)({payload,req:{query}},state)}
run('gfd_nfc_seed')
const tagId='GFD-7A21',scan={scannedTagId:tagId,me:1,myDogId:1,requestId:'tap-20261212'}
state.set('tags',{[tagId]:{mode:'lost',updated:123}})
const s=run('gfd_nfc_scan_fn',scan).payload
assert.equal(s.dog.ownerName,'Ma Wenjun');assert.equal(s.dog.name,'Mochi');assert.equal(s.dog.lostSince,123)
const req={me:1,tagId,requestId:'found-20261212',lostSince:s.dog.lostSince}
const pin={sightingTag:tagId,id:'test1',from:1,to:2,text:'Spotted Mochi · https://maps.apple.com/?ll=12.000000,34.000000',lostSince:123}
assert.equal(run('gfd_send_fn',pin).payload.to,2)
assert.equal(run('gfd_nfc_found_fn',{...req,me:2}).statusCode,409)
assert.equal(run('gfd_nfc_found_fn',{...req,lostSince:122}).statusCode,409)
assert(run('gfd_nfc_found_fn',req).payload.found)
assert(run('gfd_nfc_found_fn',req).payload.duplicate)
assert.equal(state.get('tags')[tagId].mode,'identity')
assert.equal(run('gfd_send_fn',{...pin,id:'test2',foundRequest:req.requestId}).payload.to,2)
assert.equal(run('gfd_send_fn',{...pin,id:'test3',from:3,foundRequest:req.requestId}).statusCode,409)
const inbox=run('gfd_inbox_fn',{}, {me:2}).payload.messages
assert.equal(inbox.filter(m=>m.kind==='found').length,1)
assert.equal(inbox.length,3)
assert(!state.has('nfcState'))
assert.equal(run('gfd_nfc_scan_fn',{...scan,requestId:'normal-scan'}).payload.meetCount,1)
console.log('PASS Mochi → Ma Wenjun, Lost, Found, duplicate, owner notice, location before/after, normal scan')
