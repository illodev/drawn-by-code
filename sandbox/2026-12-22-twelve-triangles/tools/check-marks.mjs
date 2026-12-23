// The marks from above (marks.js): says who stands inside whom, or inside the set, at every
// join, and draws the plans to dev/marks.svg. node …/tools/check-marks.mjs
import fs from 'node:fs';
import path from 'node:path';
import { load, X } from './load.mjs';
const { Marks, Folk, Plaza } = load([]), rad = (n) => (n === 'tris' ? 0.55 : n === 'purl' ? 0.35 : Math.max(...(Folk.SPEC[n].body ?? [[0.4]]).map((r) => r[0]))), FLAT = [69, 87, 95, 104];
const SET = [['fountain', Plaza.F, 1.95], ['tree', Plaza.TREE, 0.56], ['lamp', Plaza.LAMP, 0.26]], out = []; let bad = 0, k = 0;
const bars = Object.keys(Marks.ALL).sort((a, b) => a - b), W = 330, S = 17, sx = (x) => W / 2 + x * S, sz = (z) => 190 + z * S;
for (const b of bars) {
    const m = Object.entries(Marks.ALL[b]), flat = (n) => FLAT.includes(Number(b)) && !['tris', 'quoin', 'plinth', 'shim', 'lug', 'purl'].includes(n), box = true;
    for (let i = 0; i < m.length; i++) {
        const [n, q] = m[i], r = flat(n) ? 0.12 : rad(n);
        for (let j = i + 1; j < m.length; j++) { const [o, w] = m[j], d = Math.hypot(q.p[0] - w.p[0], q.p[2] - w.p[2]), s = r + (flat(o) ? 0.12 : rad(o)); if (d < s * 0.85) { bad++; console.log(`bar ${b}: ${n} stands in ${o} (${d.toFixed(2)} m apart, they need ${s.toFixed(2)})`); } }
        if (box) for (const [t, c, R] of SET) if (Math.hypot(q.p[0] - c[0], q.p[2] - c[2]) < R + r * 0.8) { bad++; console.log(`bar ${b}: ${n} stands in the ${t}`); }
        if (q.p[2] < Plaza.Z + (b === '-6' || b === -6 ? 0.1 : 0.3) && n !== 'tris') { bad++; console.log(`bar ${b}: ${n} is in the arcade's wall`); }
    }
    const ox = (k % 5) * W, oy = Math.floor(k / 5) * 330; k++;
    out.push(`<g transform="translate(${ox},${oy})"><rect width="${W - 4}" height="326" fill="#efdcb8"/><text x="6" y="16" font-size="13">bar ${b}</text><line x1="0" x2="${W - 4}" y1="${sz(Plaza.Z)}" y2="${sz(Plaza.Z)}" stroke="#7d4f73" stroke-width="3"/><line x1="${sx(-5.6)}" x2="${sx(0)}" y1="${sz(2.7)}" y2="${sz(2.7)}" stroke="#c99" stroke-dasharray="4"/>${SET.map(([, c, R]) => `<circle cx="${sx(c[0])}" cy="${sz(c[2])}" r="${R * S}" fill="#5f9fe0" opacity=".5"/>`).join('')}<circle cx="${sx(0.5)}" cy="${sz(0)}" r="${1.75 * S}" fill="none" stroke="#a87"/>${m.map(([n, q]) => `<circle cx="${sx(q.p[0])}" cy="${sz(q.p[2])}" r="${rad(n) * S}" fill="${n === 'tris' ? '#1fb0a6' : ['quoin', 'plinth', 'shim', 'lug'].includes(n) ? '#c9603f' : '#e3c'}" opacity=".6"/><line x1="${sx(q.p[0])}" y1="${sz(q.p[2])}" x2="${sx(q.p[0] + Math.sin(q.yaw) * 0.8)}" y2="${sz(q.p[2] + Math.cos(q.yaw) * 0.8)}" stroke="#000"/><text x="${sx(q.p[0]) - 8}" y="${sz(q.p[2]) - 3}" font-size="8">${n}</text>`).join('')}</g>`);
}
fs.writeFileSync(path.join(X, 'dev', 'marks.svg'), `<svg xmlns="http://www.w3.org/2000/svg" width="${5 * W}" height="${Math.ceil(k / 5) * 330}" font-family="sans-serif">${out.join('')}</svg>`);
console.log(bad ? `${bad} clashes` : 'nobody stands in anybody', '· dev/marks.svg'); process.exit(bad ? 1 : 0);
