// Does anything go through the lighter (B14)? The skin as it is solved, before it is pressed flat, and the cigar, against the
// lighter's solids, from the shot's first drawing to its last.
//   node tools/through.mjs   → for each moment: how deep (mm) into which piece, how many points of the skin, and where (mm).
// «case» is where the fingers press as they hold it: the skin is laid flat on it when it is drawn. Every other depth over half a
// millimetre is a fault: round 5 called the thumb fixed by eye, and the first finger was 6.5 mm inside the lid all the while.
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { openScene } from '../../../engine/browser.mjs'; import { page } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = await openScene(page(HERE, ['b3'], 'through'), { size: 320 });
const R = await S.page.evaluate(() => {
    const U = Hand.uses.lighter, H = Math.hypot, box = (c, s) => (p) => { const q = p.map((v, i) => Math.abs(v - c[i]) - s[i] / 2); return H(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0); };
    const PARTS = { case: box([0, 0.0185, 0], [0.038, 0.0365, 0.0132]), insert: box([0, 0.0375, 0], [0.0345, 0.004, 0.0108]), chimney: box([-0.0035, 0.0447, 0], [0.0136, 0.0125, 0.0098]), wheel: (p) => { const a = H(p[0] - 0.0075, p[1] - 0.0455) - 0.0047, b = Math.abs(p[2] + 0.0003) - 0.0045; return Math.min(Math.max(a, b), 0) + H(Math.max(a, 0), Math.max(b, 0)); } };
    const LID = (a) => { const f = box([0.0194, 0.00925, 0], [0.038, 0.0185, 0.0132]), c = Math.cos(a), s = Math.sin(a); return (p) => { const x = p[0] + 0.0194, y = p[1] - 0.0374; return f([c * x + s * y, -s * x + c * y, p[2]]); }; };
    const app = (M, p) => [0, 1, 2].map((r) => M[r * 3] * p[0] + M[r * 3 + 1] * p[1] + M[r * 3 + 2] * p[2] + M[9 + r]), back = (M, p) => { const q = [p[0] - M[9], p[1] - M[10], p[2] - M[11]]; return [0, 1, 2].map((c) => M[c] * q[0] + M[c + 3] * q[1] + M[c + 6] * q[2]); }, out = [];
    for (let f = 0; f <= 20; f++) { const t = f < 10 ? 0.60 + 0.043 * f : 1.03 + 0.077 * (f - 10), m = U.make(t, { press: [], prop: true }), o = {}, W = { ...PARTS, lid: LID(m.lid) }, SK = m.hand.filter((q) => /^skin/.test(q.mat)).flatMap((h) => { const P = [], p = h.g.p; for (let i = 0; i < p.length; i += 3) P.push(back(m.frame, app(h.M, [p[i], p[i + 1], p[i + 2]]))); return P; });
        for (const [n, d] of Object.entries(W)) { let e = 0, w = null, c = 0; for (const p of SK) { const v = d(p); if (v < -0.0005) c++; if (v < e) { e = v; w = p; } } if (e < -0.0003) o[n] = [+(e * 1000).toFixed(1), c, w.map((v) => Math.round(v * 1000)).join(',')]; }
        let g = 1; for (let i = 0; i <= 135; i++) for (const n of ['chimney', 'lid']) g = Math.min(g, W[n](back(m.frame, app(m.cigar, [0, i / 1000, 0]))) - 0.0085); out.push(`${t.toFixed(3)} ${JSON.stringify(o)} cigar ${(g * 1000).toFixed(1)} mm clear`); }
    return out;
}); console.log(R.join('\n')); await S.close(); if (S.errors.length) console.log(S.errors.slice(0, 3));
