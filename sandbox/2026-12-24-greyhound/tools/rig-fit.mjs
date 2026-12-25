// Finds, for each drawing of the draft (its closed contours), the pose of the body that fills the same
// shape: the drawings traced on the plate of 1881 become poses of a body that can be seen from anywhere.
//   node tools/rig-fit.mjs drawings.json out.json name,name…
import fs from 'node:fs'; import { rig } from './rig-load.mjs';
const { Body, Pose, View } = rig(['rig/body.js', 'rig/pose.js', 'rig/view.js']), [, , src, out, list] = process.argv, D = JSON.parse(fs.readFileSync(src, 'utf8'));
const spec = Body.greyhound(), mesh = Body.skin(spec, 3), PX = 3, W = 160, H = 112, N = Body.NAMES, X0 = -40, TOP = 270;   // the window: x from X0, y down from TOP over the ground
const group = N.map((n) => (/^tail/.test(n) ? 1 : /^(hum|rad|mcp|fpaw)R/.test(n) ? 2 : /^(hum|rad|mcp|fpaw)L/.test(n) ? 3 : /^(fem|tib|mtt|hpaw)R/.test(n) ? 4 : /^(fem|tib|mtt|hpaw)L/.test(n) ? 5 : 0));
const low = N.map((n) => /^(rad|mcp|fpaw|tib|mtt|hpaw)/.test(n)), vg = new Uint8Array(mesh.p.length / 3); for (let i = 0; i < vg.length; i++) vg[i] = group[mesh.bi[i * 4]] * 2 + (low[mesh.bi[i * 4]] ? 1 : 0);
const G = { hind: 4, hindFar: 5, fore: 2, foreFar: 3, tail: 1 };
function fill(M, pts) { for (let y = 0; y < H; y++) { const Y = y + 0.5, xs = []; for (let i = 0; i < pts.length; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length]; if ((ay <= Y) !== (by <= Y)) xs.push(ax + (Y - ay) / (by - ay) * (bx - ax)); } xs.sort((a, b) => a - b); for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil(xs[i] - 0.5)); x <= Math.min(W - 1, Math.floor(xs[i + 1] - 0.5)); x++) M[y * W + x] = 1; } }
const curve = (p) => { const o = [], n = p.length; for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d = p[(i + 2) % n]; for (let j = 0; j < 5; j++) { const t = j / 5; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t ** 3))); } } return o; };
// how far every pixel is from a shape (so a leg that misses is pulled towards it)
const away = (M) => { const d = new Float32Array(W * H); for (let i = 0; i < d.length; i++) d[i] = M[i] ? 0 : 99; for (let p = 0; p < 2; p++) for (let q = 0; q < d.length; q++) { const i = p ? d.length - 1 - q : q, x = i % W, s = p ? 1 : -1; if (x + s >= 0 && x + s < W) d[i] = Math.min(d[i], d[i + s] + 1); if (i + s * W >= 0 && i + s * W < d.length) d[i] = Math.min(d[i], d[i + s * W] + 1); } return d; };
function target(name) {
    const d = D[name], at = d.at ?? [213, 208], body = new Uint8Array(W * H), P = (p) => [(p[0] - at[0] + 195 - X0) / PX, (TOP - (at[1] - p[1])) / PX], all = new Uint8Array(W * H), legs = {};
    for (const p of d.parts) { if (/^pup|ear|jaw/.test(p.n)) continue; if (/body|skull/.test(p.n)) fill(body, curve(p.p).map(P)); const M = new Uint8Array(W * H); fill(M, curve(p.p).map(P)); for (let i = 0; i < M.length; i++) all[i] |= M[i]; if (G[p.n]) legs[G[p.n]] = { M, d: away(M) }; }
    return { d, at, body, dbody: away(body), all, dall: away(all), legs, feet: Object.fromEntries((d.feet ?? []).map((f) => [f[0], f])), face: d.face };
}
const KEYS = ['x', 'y', 'stretch', 'pelvis', 'loin', 'chest', 'neck1', 'neck2', 'head', ...[0, 1, 2, 3, 4].map((i) => 'tail' + i), ...['fr', 'fl', 'hr', 'hl'].flatMap((l) => ['x', 'y', 'paw', 'bend'].map((k) => l + '.' + k)), 'fr.sc', 'fl.sc'];
const STEP = { x: 9, y: 9, stretch: 8, paw: 0.5, bend: 0.4, sc: 0.2 };
const pose = (v) => { const P = { tail: [[], [], [], [], []], fr: {}, fl: {}, hr: {}, hl: {} }; for (const k in v) { if (k.startsWith('tail')) P.tail[+k[4]] = [v[k], 0]; else if (k.includes('.')) { const [l, q] = k.split('.'); P[l][q] = v[k]; } else P[k] = /^(x|y|stretch)$/.test(k) ? v[k] : [v[k], 0, 0]; } return P; };
const buf = {}, MM = new Uint8Array(W * H), LM = [0, 1, 2, 3, 4, 5].map(() => new Uint8Array(W * H));
// only: null for everything, 'body', or the number of a leg's group
function cost(v, T, w, only = null) {
    const M = Pose.bones(spec, pose(v)), q = Pose.skin(mesh, M, buf); buf.p = q.p; buf.n = q.n; MM.fill(0); for (const m of LM) m.fill(0);
    const p = q.p, t = mesh.t; for (let k = 0; k < t.length; k += 3) {
        if (mesh.piece[t[k]]) continue; const a = t[k] * 3, b = t[k + 1] * 3, c = t[k + 2] * 3, ax = (p[a] - X0) / PX, ay = (TOP - p[a + 1]) / PX, bx = (p[b] - X0) / PX, by = (TOP - p[b + 1]) / PX, cx = (p[c] - X0) / PX, cy = (TOP - p[c + 1]) / PX, D2 = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (Math.abs(D2) < 1e-9) continue;
        const x0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx) - 0.5)), x1 = Math.min(W - 1, Math.floor(Math.max(ax, bx, cx) - 0.5)), y0 = Math.max(0, Math.ceil(Math.min(ay, by, cy) - 0.5)), y1 = Math.min(H - 1, Math.floor(Math.max(ay, by, cy) - 0.5)), g = vg[t[k]], L = LM[g >> 1], f = g & 1 ? 3 : 1;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5 - ax, py = y + 0.5 - ay, vv = (px * (cy - ay) - (cx - ax) * py) / D2, u = ((bx - ax) * py - px * (by - ay)) / D2; if (vv < 0 || u < 0 || vv + u > 1) continue; const i = y * W + x; MM[i] = 1; L[i] |= f; }
    }
    let c = 0; if (only === 'body') { const B = T.body; for (let i = 0; i < MM.length; i++) { const u = LM[2][i] | LM[3][i] | LM[4][i] | LM[5][i], m = LM[0][i] | (u === 1 ? 1 : 0); if (m && !B[i]) c += LM[0][i] ? 1 + Math.min(6, T.dbody[i]) * 0.5 : 0.35; else if (!m && B[i]) c += 1; } }
    if (only === null) for (let i = 0; i < MM.length; i++) if (MM[i] !== T.all[i]) c += MM[i] ? 1 + Math.min(4, T.dall[i]) * 0.5 : 1;
    for (const g in T.legs) { if (only !== null && (only === 'body' ? g !== '1' : g !== String(only))) continue; const A = T.legs[g], L = LM[g]; for (let i = 0; i < L.length; i++) { if (L[i] && !A.M[i]) c += (0.4 + Math.min(12, A.d[i]) * 0.35) * (g === '1' ? 1 : L[i] > 1 ? 1 : 0.12); else if (!L[i] && A.M[i]) c += g === '1' ? 0.7 : T.body[i] ? 0.3 : 2.2; } }
    if (T.face) { const O = Pose.app(M[Body.ID.head], [spec.HO[0], spec.HO[1], 0]), h = M[Body.ID.head], r = Math.atan2(h[3], h[0]); c += w * (((O[0] - (T.face.x - T.at[0] + 195)) ** 2 + (O[1] - (T.at[1] - T.face.y)) ** 2) * 0.25 + (r + (T.face.rot - 0.1)) ** 2 * 500); }
    // a spine that bends in one curve, wrists and hocks that do not break
    c += 60 * ((v.loin - v.chest) ** 2 + (v.neck1 - v.neck2) ** 2 * 0.3 + v.loin ** 2 * 0.5) + 22 * (v['fr.sc'] ** 2 + v['fl.sc'] ** 2) + 0.05 * v.stretch ** 2 + 14 * (v.tail0 - 0.6) ** 2; for (let i = 1; i < 5; i++) c += 26 * (v['tail' + i] - (i > 1 ? v['tail' + (i - 1)] : 0) * 0.5) ** 2; for (const l of ['fr', 'fl', 'hr', 'hl']) c += 4 * v[l + '.bend'] ** 2 + 2 * v[l + '.paw'] ** 2 * 0.4;
    return c;
}
const res = fs.existsSync(out) ? JSON.parse(fs.readFileSync(out, 'utf8')) : {};
for (const name of list.split(',')) {
    const T = target(name), v = Object.fromEntries(KEYS.map((k) => [k, 0])), t0 = Date.now();
    const F = (n, l, dy) => { const f = T.feet[n]; if (!f) return; const r = f[3], x = f[1] - 15 * Math.cos(r) - T.at[0] + 195, y = T.at[1] - (f[2] - 15 * Math.sin(r)) - 8 - dy; v[l + '.x'] = x; v[l + '.y'] = Math.max(0, y); v[l + '.paw'] = -(r > 2 ? r - 2 * Math.PI * 0 : r); };
    F('hind', 'hr', 0); F('hindFar', 'hl', 3); F('fore', 'fr', 0); F('foreFar', 'fl', 3);
    // start: the hips and the shoulders as they lie in the drawing's trunk
    const body = T.d.parts.find((p) => p.n === 'body').p, top = Math.min(...body.map((q) => q[1])); v.y = -(T.at[1] - 200) * 0 + (T.at[1] - top) - 176 - 20; v.x = 0;
    if (res[name]?.v) Object.assign(v, res[name].v);
    // coordinate search over some of the numbers
    const search = (keys, only, rounds, combos = []) => {
        let best = cost(v, T, 1, only); const step = Object.fromEntries(keys.map((k) => [k, STEP[k.split('.').pop()] ?? 0.22]));
        for (let r = 0; r < rounds; r++) { const was = best; for (const k of keys) for (const s of [1, -1]) { let go = 0; for (;;) { v[k] += s * step[k]; const c = cost(v, T, 1, only); if (c < best - 0.01) { best = c; go++; if (go > 6) break; } else { v[k] -= s * step[k]; break; } } if (go) break; else if (s < 0) step[k] *= 0.62; }
            for (const d of combos) { const q = 0.9 ** r; for (const k in d) v[k] += d[k] * q; const c = cost(v, T, 1, only); if (c < best - 0.01) best = c; else for (const k in d) v[k] -= d[k] * q; }
            if (r > 6 && was - best < 0.3) break; }
        return best;
    };
    const turns = [{ x: 5 }, { x: -5 }, { y: 4 }, { y: -4 }, { pelvis: 0.08, y: 6 }, { pelvis: -0.08, y: -6 }, { pelvis: 0.06, loin: -0.06 }, { pelvis: -0.06, loin: 0.06 }, { loin: 0.06, chest: -0.06 }, { loin: -0.06, chest: 0.06 }, { neck1: 0.12, neck2: -0.12 }, { neck1: -0.12, neck2: 0.12 }, { neck2: 0.1, head: -0.1 }, { neck2: -0.1, head: 0.1 }, { stretch: 5, x: -2 }, { stretch: -5, x: 2 }], bodyKeys = KEYS.filter((k) => !k.includes('.'));
    if (!res[name]?.v) { let keep = null; for (const [t0, p0] of [[1.1, 0], [0.4, 0], [1.1, -0.2], [1.1, 0.2]]) { const w = { ...v, tail0: t0, pelvis: p0, stretch: 6 }, old = { ...v }; Object.assign(v, w); const c = search(bodyKeys, 'body', 26, turns); if (!keep || c < keep[0]) keep = [c, { ...v }]; Object.assign(v, old); } Object.assign(v, keep[1]); }
    const LEG = { 2: 'fr', 3: 'fl', 4: 'hr', 5: 'hl' };
    for (const g in T.legs) { if (!LEG[g]) continue; const l = LEG[g], keys = ['x', 'y', 'paw', 'bend', ...(g < 4 ? ['sc'] : [])].map((k) => l + '.' + k); let keep = null; const base = { ...v }; for (const [dx, dy, dp, b, sc] of [-1, -0.5, 0, 0.5, 1, 1.5].flatMap((b) => [[0, 0, 0, b, 0], [0, 4, 0.7, b, g < 4 ? 0.35 : 0]]).concat([[-8, 6, -0.6, 0.8, -0.3], [-14, 4, 0, -0.5, -0.3]])) { Object.assign(v, base); v[l + '.x'] += dx; v[l + '.y'] = Math.max(0, v[l + '.y'] + dy); v[l + '.paw'] += dp; v[l + '.bend'] = b; if (g < 4) v[l + '.sc'] = sc; const c = search(keys, Number(g), 22); if (!keep || c < keep[0]) keep = [c, { ...v }]; } Object.assign(v, keep[1]); }
    const best = search(KEYS, null, 30, turns);
    let xor = 0, area = 0; cost(v, T, 1); for (let i = 0; i < MM.length; i++) { xor += MM[i] !== T.all[i]; area += T.all[i]; }
    res[name] = { v: Object.fromEntries(KEYS.map((k) => [k, +v[k].toFixed(3)])), off: +(xor / area).toFixed(3) }; console.log(name, 'cost', best.toFixed(0), 'shape off', res[name].off, `${((Date.now() - t0) / 1000).toFixed(0)}s`);
    fs.writeFileSync(out, JSON.stringify(res));
}
