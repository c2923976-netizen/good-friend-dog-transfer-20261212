// Copies the NFC Function sources (nfc-scan-function.js, nfc-found-function.js) into flows.json,
// and adds the "POST /gfd/interactions/found" nodes once. Run: node server/sync-nfc-functions.cjs
// (Node-RED must be restarted afterwards to load the new flows.)
const fs = require('node:fs');
const path = require('node:path');
const file = path.join(__dirname, 'flows.json');
const flows = JSON.parse(fs.readFileSync(file, 'utf8'));
const read = name => fs.readFileSync(path.join(__dirname, name), 'utf8');

flows.find(n => n.id === 'gfd_nfc_scan_fn').func = read('nfc-scan-function.js');

// LOST / FOUND (12 Dec 2026): http in → function → http response, on the "NFC Scan" tab, under the scan row.
if (!flows.some(n => n.id === 'gfd_nfc_found_in')) {
  flows.push(
    { id: 'gfd_nfc_found_in', type: 'http in', z: 'gfd_nfc_tab', name: 'POST /gfd/interactions/found', url: '/gfd/interactions/found',
      method: 'post', x: 200, y: 280, wires: [['gfd_nfc_found_fn']] },
    { id: 'gfd_nfc_found_fn', type: 'function', z: 'gfd_nfc_tab', name: 'Mark a lost dog as found', func: '', outputs: 1,
      x: 550, y: 280, wires: [['gfd_nfc_found_out']] },
    { id: 'gfd_nfc_found_out', type: 'http response', z: 'gfd_nfc_tab', name: 'JSON result', x: 850, y: 280, wires: [] },
  );
}
flows.find(n => n.id === 'gfd_nfc_found_fn').func = read('nfc-found-function.js');
fs.writeFileSync(file, JSON.stringify(flows, null, 4));
console.log('flows.json updated: scan + found functions in sync.');
