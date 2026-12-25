// Builds the skin once and keeps it in out/rig/ (not committed: Rig builds it in the page when it is missing).
import fs from 'node:fs'; import path from 'node:path'; import { rig, HERE } from './rig-load.mjs';
const { Body } = rig(['rig/body.js']), dir = path.join(HERE, 'out/rig'); fs.mkdirSync(dir, { recursive: true });
for (const who of ['greyhound']) {
    const m = Body.skin(Body[who](), 1), b = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64'), bw = Uint8Array.from(m.bw, (v) => Math.round(v * 255)), nn = Int8Array.from(m.n, (v) => Math.round(v * 127));
    fs.writeFileSync(path.join(dir, who + '.js'), `(globalThis.BAKED ??= {}).${who} = ${JSON.stringify({ p: b(m.p), n: b(nn), t: b(m.t), bi: b(m.bi), bw: b(bw), piece: b(m.piece) })};\n`);
    console.log(who, m.p.length / 3, 'points', m.t.length / 3, 'triangles', (fs.statSync(path.join(dir, who + '.js')).size / 1e6).toFixed(1), 'MB');
}
