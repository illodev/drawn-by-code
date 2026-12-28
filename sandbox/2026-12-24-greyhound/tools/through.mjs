// Does the thumb go through the lighter (B14)? The skin as it is solved, before it is pressed flat, against the lighter's solids, at every twelfth of the shot and between.
//   node tools/through.mjs      → for each moment: how deep (mm) into which piece, and how far the thumb's tip travels
import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { openScene } from '../../../engine/browser.mjs'; import { page } from './pages.mjs';
const HERE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), S = await openScene(page(HERE, ['b3'], 'through'), { size: 320 });
const R = await S.page.evaluate(() => {
    const U = Hand.uses.lighter, box = (c, s) => (p) => { const q = p.map((v, i) => Math.abs(v - c[i]) - s[i] / 2); return Math.hypot(...q.map((v) => Math.max(v, 0))) + Math.min(Math.max(...q), 0); };
    const PARTS = { case: box([0, 0.0185, 0], [0.038, 0.0365, 0.0132]), insert: box([0, 0.0375, 0], [0.0345, 0.004, 0.0108]), chimney: box([-0.0035, 0.0447, 0], [0.0136, 0.0125, 0.0098]), wheel: (p) => { const a = Math.hypot(p[0] - 0.0075, p[1] - 0.0455) - 0.0047, b = Math.abs(p[2] + 0.0003) - 0.0045; return Math.min(Math.max(a, b), 0) + Math.hypot(Math.max(a, 0), Math.max(b, 0)); } };
    const back = (M, p) => { const q = [p[0] - M[9], p[1] - M[10], p[2] - M[11]]; return [0, 1, 2].map((c) => M[c] * q[0] + M[c + 3] * q[1] + M[c + 6] * q[2]); };
    const at = (t) => { const m = U.make(t, { press: [], prop: true }), h = m.hand[0], P = [], M = h.M, p = h.g.p; for (let i = 0; i < p.length; i += 3) P.push(back(m.frame, [0, 1, 2].map((r) => M[r * 3] * p[i] + M[r * 3 + 1] * p[i + 1] + M[r * 3 + 2] * p[i + 2] + M[9 + r]))); return { P, lid: m.lid }; };
    const LID = (a) => { const f = box([0.0194, 0.00925, 0], [0.038, 0.0185, 0.0132]), c = Math.cos(a), s = Math.sin(a); return (p) => { const x = p[0] + 0.0194, y = p[1] - 0.0374; return f([c * x + s * y, -s * x + c * y, p[2]]); }; };
    const rest = at(0.8).P, still = (P, i) => Math.hypot(...P[i].map((v, k) => v - rest[i][k])) < 0.0004, out = []; let last = null;
    // the vertices of the thumb: those that move against the case between two of its poses
    const w = at(1.0).P, z = at(1.7).P, T = rest.map((q, i) => i).filter((i) => Math.max(Math.hypot(...w[i].map((v, k) => v - rest[i][k])), Math.hypot(...z[i].map((v, k) => v - rest[i][k]))) > 0.002);
    const b = (q) => (q < 1 ? 0.60 + 0.43 * q : 1.03 + 0.77 * (q - 1));
    for (let f = 0; f <= 20; f++) { const t = b(f / 10), { P, lid } = at(t), W = { ...PARTS, lid: LID(lid) }, o = {}; for (const [n, d] of Object.entries(W)) { let m = 0, w = null; for (const i of T) { const e = d(P[i]); if (e < m) { m = e; w = P[i]; } } if (m < -0.0003) o[n] = [+(m * 1000).toFixed(1), w.map((v) => Math.round(v * 1000)).join(',')]; } out.push(`${t.toFixed(3)} ${JSON.stringify(o)}`); }
    return { n: T.length, out };
}); console.log(R.n, 'points of the thumb'); console.log(R.out.join('\n')); await S.close(); if (S.errors.length) console.log(S.errors.slice(0, 3));
