// Builds the skin once and keeps it in out/rig/ (not committed: Rig builds it in the page when it is missing).
import fs from 'node:fs'; import path from 'node:path'; import { rig, HERE } from './rig-load.mjs';
const { Body } = rig(['rig/body.js']), dir = path.join(HERE, 'out/rig'); fs.mkdirSync(dir, { recursive: true });
for (const who of ['greyhound']) {
    const m = Body.skin(Body[who](), 1), b = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), bw = Uint8Array.from(m.bw, (v) => Math.round(v * 255)), nn = Int8Array.from(m.n, (v) => Math.round(v * 127)), u = Uint8Array.from(m.u, (v) => Math.round(v * 255)), v = Int8Array.from(m.v, (q) => Math.round(q * 127));
    const file = path.join(dir, who + '.js'), tmp = file + '.' + process.pid; fs.writeFileSync(tmp, `(globalThis.BAKED ??= {}).${who} = ${JSON.stringify({ p: b(m.p), n: b(nn), t: b(m.t), bi: b(m.bi), bw: b(bw), piece: b(m.piece), u: b(u), v: b(v) })};\n`); fs.renameSync(tmp, file);   // whole or not at all: others are reading it
    console.log(who, m.p.length / 3, 'points', m.t.length / 3, 'triangles', (fs.statSync(file).size / 1e6).toFixed(1), 'MB');
}
