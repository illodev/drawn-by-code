// seconds of a list of bars: node at.mjs 27,28.5   ·   node at.mjs 27 12  twelve frames in a row
import fs from 'node:fs';
const X = new URL('../../', import.meta.url), Song = new Function(fs.readFileSync(new URL('song.js', X), 'utf8') + ';return Song')(), n = Number(process.argv[3] ?? 0);
const L = process.argv[2].split(',').map((b) => Math.round(Song.beat(Number(b) * 4) * 24));
console.log((n ? Array.from({ length: n }, (_, i) => L[0] + i * Number(process.argv[4] ?? 1)) : L).map((f) => (f / 24).toFixed(4)).join(','));
