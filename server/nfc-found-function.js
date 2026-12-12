// Source of the "Mark a lost dog as found" Function node in flows.json. Keep the exported flow in sync.
// LOST / FOUND (12 Dec 2026): POST /gfd/interactions/found { me, tagId, requestId }
// A finder scanned a lost dog and taps Found. The server sets the tag back to normal ("identity"),
// so the owner's app and the real ESP32 tag (which polls GET /gfd/tag/:tagId) both go back to normal,
// and the owner gets a chat message. Classroom LAN demo: "me" is a demo identity, NOT a login.
const body = msg.payload || {};
const fail = (status, error) => { msg.statusCode = status; msg.payload = { error }; return msg; };
if (!Number.isInteger(body.me) ||
    typeof body.tagId !== 'string' || !/^GFD-[A-Z0-9]{4,32}$/.test(body.tagId) ||
    typeof body.requestId !== 'string' || !/^[A-Za-z0-9-]{8,100}$/.test(body.requestId)) {
  return fail(400, 'Invalid found request.');
}
const dogs = global.get('nfcProfiles') || [];
const dog = dogs.find(d => d.tagId === body.tagId);
if (!dog) return fail(404, 'This NFC tag is not registered.');
// The same request sent twice (a retry) gives the same answer and changes nothing.
if (body.me === dog.ownerId) return fail(409, "Use your own dog’s Lost switch.");
const person = dogs.find(d => d.ownerId === body.me) || (global.get("users") || []).find(u => u.id === body.me);
if (!person) return fail(403, "Choose a demo profile first.");
const state = global.get('nfcFound') || { requests: {} };
const requestKey = body.me + ':' + body.requestId;
if (state.requests[requestKey]) { msg.payload = { ...state.requests[requestKey], duplicate: true }; return msg; }
const tags = global.get('tags') || {};
const entry = tags[dog.tagId] || {};
if (!Number.isFinite(body.lostSince) || body.lostSince !== entry.updated) return fail(409, 'Please scan the tag again.');
if (entry.mode !== 'lost') return fail(409, dog.name + ' is not reported lost.');
const now = Date.now();
// Back to the calm blue "identity" mode; a new "updated" time makes the ESP32 obey it.
tags[dog.tagId] = { ...entry, tagId: dog.tagId, mode: 'identity', updated: now, foundAt: now, foundRequest: requestKey };
global.set('tags', tags);
// Tell the owner in their chat (their app also clears Lost when it reads this message).
if (body.me !== dog.ownerId) {
  const finder = dogs.find(d => d.ownerId === body.me);
  const messages = global.get('messages') || [];
  messages.push({ id: 'FOUND-' + now + '-' + body.me, kind: 'found', from: body.me, to: dog.ownerId,
    dogIds: [dog.id], tagId: dog.tagId,
    text: '🎉 ' + (finder ? finder.ownerName : person.name) + ' found ' + dog.name + '! ' + dog.name + ' is safe.',
    ts: now, time: new Date(now).toTimeString().slice(0, 5) });
  global.set('messages', messages.slice(-500));
}
// Explicit public fields only.
const { id, name, breed, age, tagId, ownerName, vaccineValidUntil } = dog;
const result = { dog: { id, name, breed, age, tagId, ownerName, status: 'normal', vaccineValidUntil }, found: true, updated: now };
state.requests[requestKey] = result;
const keys = Object.keys(state.requests);
keys.slice(0, Math.max(0, keys.length - 1000)).forEach(k => delete state.requests[k]);
global.set('nfcFound', state);
msg.payload = result;
return msg;
