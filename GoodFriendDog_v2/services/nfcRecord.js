// Only accept our tag IDs or a URL on an explicitly trusted origin.
export function parseTagRecord(value, trustedOrigins = []) {
  const text = String(value || '').trim();
  if (/^GFD-[A-Z0-9]{4,32}$/.test(text)) return text;
  let url;
  try { url = new URL(text); } catch { throw new Error('This is not a Good Friend Dog tag.'); }
  if (!['http:', 'https:'].includes(url.protocol) || !trustedOrigins.includes(url.origin) || url.username || url.password) {
    throw new Error('This tag uses an unrecognised website.');
  }
  const match = /^\/gfd\/nfc\/(GFD-[A-Z0-9]{4,32})\/?$/.exec(url.pathname);
  if (!match || url.search || url.hash) throw new Error('This tag does not contain a valid dog ID.');
  return match[1];
}
