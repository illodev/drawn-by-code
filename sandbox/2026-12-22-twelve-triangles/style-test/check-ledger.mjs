// Runs the ledger over every frame: the total never changes, and the counter only goes up.
//   node sandbox/2026-12-22-twelve-triangles/style-test/check-ledger.mjs
import fs from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../../../', import.meta.url)), here = root + 'sandbox/2026-12-22-twelve-triangles/style-test/';
const src = [root + 'styles/early-cg/early-cg.js', here + 'plaza.js', here + 'tris.js', here + 'ledger.js'].map((f) => fs.readFileSync(f, 'utf8')).join('\n');
const ctx = vm.createContext({ console });
vm.runInContext(src + '\n;globalThis.out = { L: Ledger.build(), acc: Ledger.accounts, size: (t, l) => Tris.mesh(t, l).s.n, level: Ledger.level };', ctx);
const { L, acc, size, level } = ctx.out;
console.log('levels', L.N.join(' → '), '· change', L.change.length, '· name', L.name.length);
let bad = 0, last = 0, total = null;
for (let i = 0; i < 144; i++) {
    const a = acc(i / 24 + 1e-9);
    total ??= a.total;
    if (a.total !== total || a.her < last || a.box < 0) { bad++; console.log('BAD', (i / 24).toFixed(2), a); }
    // the mesh really has as many triangles as the ledger says, in every pose
    for (const l of [0, 1, 2]) if (size(i / 24, l) !== L.N[l]) { bad++; console.log('BAD mesh', (i / 24).toFixed(2), l, size(i / 24, l)); }
    last = a.her;
    if (i % 12 === 0) console.log((i / 24).toFixed(2), a);
}
console.log(bad ? `${bad} frames do not add up` : `OK: ${total} triangles in every frame`);
process.exit(bad ? 1 : 0);
