// Collects the fitted poses (rig-fit.mjs) into rig/poses.js, with the corrections made by hand.
//   node tools/rig-poses.mjs fit.json fit.json …
import fs from 'node:fs'; import path from 'node:path';
const here = path.dirname(new URL(import.meta.url).pathname), R = {}; for (const f of process.argv.slice(2)) Object.assign(R, JSON.parse(fs.readFileSync(f, 'utf8')));
const r3 = (x) => +x.toFixed(3), wrap = (a) => (a < -3.2 ? a + 2 * Math.PI : a > 3.2 ? a - 2 * Math.PI : a);
const FIX = JSON.parse(fs.readFileSync(path.join(here, 'rig-poses.json'), 'utf8')), out = {};
for (const [n, { v }] of Object.entries(R)) {
    const P = { x: r3(v.x), y: r3(v.y), stretch: r3(v.stretch) };
    for (const k of ['pelvis', 'loin', 'chest', 'neck1', 'neck2', 'head']) P[k] = [r3(v[k]), 0, 0];
    P.tail = [0, 1, 2, 3, 4].map((i) => [r3(v['tail' + i]), 0]);
    for (const l of ['fr', 'fl', 'hr', 'hl']) { P[l] = { x: r3(v[l + '.x']), y: r3(v[l + '.y']), paw: r3(wrap(v[l + '.paw'])), bend: r3(v[l + '.bend']) }; if (l[0] === 'f') P[l].sc = r3(v[l + '.sc']); }
    for (const [k, f] of Object.entries(FIX[n] ?? {})) P[k] = f && !Array.isArray(f) && typeof f === 'object' ? { ...P[k], ...f } : f;
    out[n] = P;
}
fs.writeFileSync(path.join(here, '../rig/poses.js'), `// The poses of the draft's drawings, on the body of body.js. Written by tools/rig-poses.mjs: fitted by\n// tools/rig-fit.mjs, corrected in tools/rig-poses.json. Do not edit by hand.\nconst Poses = ${JSON.stringify(out).replace(/},"(\w+)":{"x"/g, '},\n    "$1":{"x"').replace('{"', '{\n    "')};\n`);
console.log(Object.keys(out).length, 'poses');
