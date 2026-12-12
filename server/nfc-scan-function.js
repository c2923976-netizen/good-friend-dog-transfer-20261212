// Source of the Function node in flows.json. Keep the exported flow in sync.
// Classroom LAN demo: "me" is a selected demo identity, NOT authenticated login.
const body = msg.payload || {};
const fail = (status, error) => { msg.statusCode = status; msg.payload = { error }; return msg; };
if (!Number.isInteger(body.me) || !Number.isInteger(body.myDogId) ||
    typeof body.scannedTagId !== 'string' || !/^GFD-[A-Z0-9]{4,32}$/.test(body.scannedTagId) ||
    typeof body.requestId !== 'string' || !/^[A-Za-z0-9-]{8,100}$/.test(body.requestId)) {
  return fail(400, 'Invalid scan request.');
}
// Seed profiles are installed by the Inject node; unknown tags are never invented.
const dogs = global.get('nfcProfiles') || [];
const mine = dogs.find(d => d.id === body.myDogId && d.ownerId === body.me);
const other = dogs.find(d => d.tagId === body.scannedTagId);
const current = other && (global.get("tags") || {})[other.tagId];
if (other && current?.mode === "lost") {
  if (body.me === other.ownerId) return fail(409, "This is your own dog tag.");
  if (!dogs.some(d => d.ownerId === body.me) && !(global.get("users") || []).some(u => u.id === body.me))
    return fail(403, "Choose a demo profile first.");
  const {id, name, breed, age, tagId, ownerName, vaccineValidUntil} = other;
  msg.payload = {lost:true, dog:{id, name, breed, age, tagId, ownerName, vaccineValidUntil, lostSince:current.updated, status:"lost"}};
  return msg;
}
if (!mine) return fail(403, 'This dog is not registered for the selected demo identity.');
if (!other) return fail(404, 'This NFC tag is not registered.');
if (mine.ownerId === other.ownerId) return fail(409, 'This is your own dog tag.');
const state = global.get('nfcState') || { requests: {}, pairs: {}, next: 1 };
const requestKey = body.me + ':' + body.requestId;
const previous = state.requests[requestKey];
if (previous) {
  if (previous.myDogId !== mine.id || previous.tagId !== other.tagId) return fail(409, 'Request ID was already used for another scan.');
  msg.payload = { ...previous.result, duplicate: true }; return msg;
}
const now = Date.now();
const pairKey = [mine.id, other.id].sort((a, b) => a - b).join(':');
const pair = state.pairs[pairKey] || { count: 0, at: 0 };
// Reading the same pair again within 30 seconds returns the existing meeting.
const duplicate = now - pair.at < 30000;
if (!duplicate) {
  pair.count += 1; pair.at = now; pair.id = 'NFC-' + now + '-' + state.next++;
  state.pairs[pairKey] = pair;
}
// Explicit public fields: never send private configuration or credentials.
const { id, name, breed, age, tagId, ownerName, status, vaccineValidUntil } = other;
const result = { dog: { id, name, breed, age, tagId, ownerName, status, vaccineValidUntil },
  interactionId: pair.id, meetCount: pair.count, duplicate };
state.requests[requestKey] = { myDogId: mine.id, tagId: other.tagId, result };
// Keep a bounded retry ledger for the classroom prototype.
const keys = Object.keys(state.requests);
keys.slice(0, Math.max(0, keys.length - 1000)).forEach(k => delete state.requests[k]);
global.set('nfcState', state);
if (!duplicate) {
  const messages = global.get('messages') || [];
  messages.push({ id: pair.id, kind: 'meet', from: mine.ownerId, to: other.ownerId,
    dogIds: [mine.id, other.id], meetCount: pair.count,
    text: mine.name + ' met ' + other.name + ' · puzzle ' + Math.min(pair.count, 4) + '/4',
    ts: now, time: new Date(now).toTimeString().slice(0, 5) });
  global.set('messages', messages.slice(-500));
}
msg.payload = result;
return msg;
