// Native NFC is an extension to the course; HTTP and JSON remain W7 patterns.
import { parseTagRecord } from './nfcRecord';
let current = null;

export async function cancelNfcScan() {
  if (!current) return;
  current.cancelled = true;
  if (current.manager) await current.manager.cancelTechnologyRequest().catch(() => {});
}

export async function readDogTag(trustedOrigins) {
  if (current) throw new Error('A scan is already running.');
  const session = { cancelled: false, manager: null };
  current = session;
  let timer;
  try {
    // Lazy loading lets Expo Go show an explanation instead of crashing at launch.
    let library;
    try { library = require('react-native-nfc-manager'); }
    catch { throw new Error('NFC needs the Good Friend Dog development build, not Expo Go.'); }
    const { default: manager, NfcTech, Ndef, NfcAdapter } = library;
    session.manager = manager;
    if (!await manager.isSupported()) throw new Error('This phone does not support NFC.');
    await manager.start();
    if (!await manager.isEnabled()) throw new Error('Turn on NFC in your phone settings.');
    if (session.cancelled) throw new Error('Scan cancelled.');
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => { session.cancelled = true; manager.cancelTechnologyRequest().catch(() => {}); reject(new Error('Scan timed out. Please try again.')); }, 30000);
    });
    const read = async () => {
      // Keep Android discovery inside this foreground scan, without opening a system tag activity.
      await manager.requestTechnology(NfcTech.Ndef, {
        alertMessage: 'Hold your phone near the dog tag.',
        isReaderModeEnabled: true,
        readerModeFlags: NfcAdapter.FLAG_READER_NFC_A | NfcAdapter.FLAG_READER_NFC_B |
          NfcAdapter.FLAG_READER_NFC_F | NfcAdapter.FLAG_READER_NFC_V,
      });
      if (session.cancelled) throw new Error('Scan cancelled.');
      const tag = await manager.getTag();
      const records = tag?.ndefMessage || [];
      const values = records.filter(r => r.tnf === 1).map(r => {
        const type = String.fromCharCode(...r.type);
        if (type === 'T') return Ndef.text.decodePayload(r.payload);
        if (type === 'U') return Ndef.uri.decodePayload(r.payload);
        return null;
      }).filter(Boolean);
      if (values.length !== 1) throw new Error('Use a tag with one Good Friend Dog NDEF text or URL record.');
      return parseTagRecord(values[0], trustedOrigins);
    };
    return await Promise.race([read(), timeout]);
  } finally {
    clearTimeout(timer);
    if (session.manager) await session.manager.cancelTechnologyRequest().catch(() => {});
    if (current === session) current = null;
  }
}
