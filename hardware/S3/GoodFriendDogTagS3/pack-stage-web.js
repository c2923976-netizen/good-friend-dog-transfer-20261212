// pack-stage-web.js: gets the web app ready for the tag's flash memory (stage mode).
// Run:  node pack-stage-web.js
// In:  stage-web/site      (made by: expo export --platform web, with EXPO_PUBLIC_GFD_PUBLIC_WEB=1)
// Out: stage-web/data/w/   every file gzip-compressed (smaller, the phone unpacks it), named by a short
//      code made from its web address, e.g. "/index.html" → "w/1a2b3c4d.gz". The board's file system
//      can't store very long paths, so the tag computes the same code from the address it is asked for
//      (fnv1a() in GoodFriendDogTagS3.ino) and opens that file.
// Then mklittlefs turns stage-web/data into one image file that esptool writes to the board.
const fs = require("fs"); // read and write files
const path = require("path"); // join folder and file names
const zlib = require("zlib"); // gzip compression, built into Node

const SITE = path.join(__dirname, "stage-web", "site"); // the web build
const DATA = path.join(__dirname, "stage-web", "data"); // the folder for the flash image
fs.rmSync(DATA, { recursive: true, force: true }); // start empty

// FNV-1a: turns a text into an 8-letter code. Must match fnv1a() in the sketch exactly.
function fnv1a(text) {
  let hash = 0x811c9dc5; // FNV start value
  for (const byte of Buffer.from(text, "utf8")) { // every byte of the text
    hash ^= byte; // mix the byte in
    hash = Math.imul(hash, 0x01000193) >>> 0; // multiply by the FNV prime, keep 32 bits
  }
  return hash.toString(16).padStart(8, "0"); // 8 hex letters
}

let total = 0, count = 0, longest = 0; // sizes for the report
const seen = new Set(); // codes already used (two addresses must never get the same code)
function walk(dir) { // copy every file in `dir` (and its folders)
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { // each file or folder
    const from = path.join(dir, entry.name); // its full path
    if (entry.isDirectory()) { walk(from); continue; } // a folder: look inside
    if (entry.name === "404.html" || entry.name.endsWith(".map")) continue; // not needed on the tag
    const address = "/" + path.relative(SITE, from).replace(/\\/g, "/"); // its web address, e.g. /_expo/static/js/web/index-1234.js
    const code = fnv1a(address); // its short code
    if (seen.has(code)) throw new Error("Two files got the same code: " + address); // never happens in practice
    seen.add(code);
    const to = path.join(DATA, "w", code + ".gz"); // the compressed copy
    fs.mkdirSync(path.dirname(to), { recursive: true }); // make its folder
    const packed = zlib.gzipSync(fs.readFileSync(from), { level: 9 }); // compress as much as possible
    fs.writeFileSync(to, packed); // save it
    total += packed.length; count++; // add to the report
    longest = Math.max(longest, address.length); // longest web address
  }
}
walk(SITE);
console.log(`${count} files, ${(total / 1024 / 1024).toFixed(2)} MB compressed, longest path ${longest} characters`);
