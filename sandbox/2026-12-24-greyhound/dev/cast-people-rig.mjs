// The model the hands of cast/people.js are traced from (no photographs could be had): a man's hand
// in 3D with measured proportions, posed on its prop, looked at from the shot's camera.
//
//   node dev/cast-people-rig.mjs [name,name…]    → dev/s-cast-people/rig/<name>.png (the study to look at)
//                                                  and the contours, written into cast/people.js
//
// Millimetres. A right hand, wrist crease at the origin, +y to the fingers, +z out of the back of the
// hand, so the thumb is at −x (F × N, with the palm N = −z). A left hand is the mirror in x.
// Phalanges and metacarpals after Buchholz, Armstrong & Goldstein (1992) for a hand 190 long; widths of a heavy hand.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, 's-cast-people/rig'); fs.mkdirSync(OUT, { recursive: true });
const S = 0.395;   // drawing units per millimetre: a hand is 75
const { sin, cos, min, max, hypot, abs, sqrt, PI, sign } = Math, RAD = PI / 180;
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = (a) => sqrt(dot(a, a)), nrm = (a) => mul(a, 1 / (len(a) || 1)), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mixv = (a, b, t) => add(mul(a, 1 - t), b, t), turn = (v, ax, an) => { const c = cos(an), s = sin(an); return add(add(mul(v, c), cross(ax, v), s), ax, dot(ax, v) * (1 - c)); };

// ---- the hand ---------------------------------------------------------------------------------
const FING = {
    idx: { p: [-26, 86, 0], L: [45.5, 26.4, 21.5], r: [13, 11.5, 10.1, 8.8], ab: -4 },
    mid: { p: [-4, 89, 3], L: [49, 31.3, 23], r: [13.3, 11.8, 10.4, 9], ab: 0 },
    rin: { p: [17, 83, 1], L: [45, 30.4, 22.5], r: [12.6, 11.1, 9.8, 8.6], ab: 4 },
    lit: { p: [35, 73, -4], L: [37.6, 21.6, 19.5], r: [11.4, 10, 8.8, 7.7], ab: 9 },
};
const TH = { p: [-19, 22, -11], L: [46, 35, 28.5], r: [16.5, 13.8, 12.6, 10.8] };
// [abduction, mcp, pip, dip] in degrees → joints, axes, dorsal normals
function finger(n, a) {
    const f = FING[n], ab = (f.ab + a[0]) * RAD, d0 = [sin(ab), cos(ab), 0], ax = nrm(cross(d0, [0, 0, 1])), J = [f.p], A = [], N = []; let s = 0;
    for (let i = 0; i < 3; i++) { s += a[i + 1] * RAD; const d = turn(d0, ax, -s), q = turn([0, 0, 1], ax, -s); A.push(d); N.push(q); J.push(add(J[i], d, i < 2 ? f.L[i] : f.L[2] - f.r[3] * 0.55)); }
    return { J, A, N, r: f.r, lat: ax, flex: a.slice(1) };
}
// thumb: [out (deg, away from the index in the palm's plane), fore (deg, towards the palm's side), roll (deg), mcp, ip]
function thumb(a) {
    const o = a[0] * RAD, f = a[1] * RAD, d = nrm([-sin(o) * cos(f), cos(o) * cos(f), -sin(f)]);
    let n = [-cos(o), -sin(o), 0]; n = nrm(sub(n, mul(d, dot(n, d)))); n = turn(n, d, a[2] * RAD);   // roll 0: the nail looks away from the index
    const ax = nrm(cross(d, n)), J = [TH.p], A = [d], N = [n]; J.push(add(TH.p, d, TH.L[0]));
    let s = 0; for (let i = 1; i < 3; i++) { s += a[i + 2] * RAD; const q = turn(d, ax, -s); A.push(q); N.push(turn(n, ax, -s)); J.push(add(J[i], q, i < 2 ? TH.L[1] : TH.L[2] - TH.r[3] * 0.55)); }
    return { J, A, N, r: TH.r, lat: ax, flex: a.slice(3) };
}
const pad = (q, i, t, k = 1) => add(mixv(q.J[i], q.J[i + 1], t), q.N[i], -(q.r[i] * (1 - t) + q.r[i + 1] * t) * k);   // a point of the finger's inner side

// solve angles so that the pulp of the finger touches `to`; `w` keeps it near the pose `a`
function reach(kind, a, to, o = {}) {
    const make = kind === 'thumb' ? thumb : (x) => finger(kind, x), t = o.t ?? 0.62, k = o.k ?? 1, lim = kind === 'thumb' ? [[-20, 75], [-15, 85], [-150, 50], [-10, 62], [-20, 80]] : [[-14, 14], [-25, 92], [0, 108], [-5, 72]];
    const cost = (x) => { const q = make(x), e = len(sub(pad(q, 2, t, k), to)); let c = e * e; if (o.dir) c += (1 - dot(mul(q.N[2], -1), nrm(o.dir))) * (o.dw ?? 160); if (kind !== 'thumb') c += ((x[3] - x[2] * 0.62) / 10) ** 2 * 1.2; x.forEach((v, i) => { c += ((v - a[i]) / 30) ** 2 * (o.w ?? 0.35); c += max(0, lim[i][0] - v, v - lim[i][1]) ** 2 * 4; }); return c; };
    let best = null; for (const s0 of kind === 'thumb' ? [0, -40, -80, 30] : [0]) { let x = a.slice(); if (s0) { x[2] = max(-140, min(45, a[2] + s0)); x[0] += s0 / 8; } let c = cost(x), st = 24;
    while (st > 0.05) { let ok = false; for (let i = 0; i < x.length; i++) for (const s of [st, -st]) { const y = x.slice(); y[i] += s; const d = cost(y); if (d < c) { x = y; c = d; ok = true; } } for (let i = 0; i < x.length; i++) for (let j = 0; j < i; j++) for (const s of [st, -st]) for (const u of [st, -st]) { const y = x.slice(); y[i] += s; y[j] += u; const d = cost(y); if (d < c) { x = y; c = d; ok = true; } } if (!ok) st *= 0.6; } if (!best || c < best[1]) best = [x, c]; }
    const x = best[0], e = len(sub(pad(make(x), 2, t, k), to)); if (e > 4) console.warn(`  ${kind}: ${e.toFixed(1)} mm short`); return x.map((v) => Math.round(v * 10) / 10);
}

// ---- distances ---------------------------------------------------------------------------------
const cone = (a, b, r1, r2) => { const ba = sub(b, a), l2 = dot(ba, ba), rr = r1 - r2, a2 = l2 - rr * rr, il2 = 1 / l2; return (x, y, z) => {
    const px = x - a[0], py = y - a[1], pz = z - a[2], yy = px * ba[0] + py * ba[1] + pz * ba[2], zz = yy - l2, qx = px * l2 - ba[0] * yy, qy = py * l2 - ba[1] * yy, qz = pz * l2 - ba[2] * yy, x2 = qx * qx + qy * qy + qz * qz, y2 = yy * yy * l2, z2 = zz * zz * l2, k = sign(rr) * rr * rr * x2;
    if (sign(zz) * a2 * z2 > k) return sqrt(x2 + z2) * il2 - r2; if (sign(yy) * a2 * y2 < k) return sqrt(x2 + y2) * il2 - r1; return (sqrt(x2 * a2 * il2) + yy * rr) * il2 - r1; }; };
// a rounded box: centre, axes (unit, u × v = w), half sizes, corner radius in the plane u v, edge radius
const box = (c, u, v, h, R, e) => { const w = cross(u, v); return (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], a = abs(dot(p, u)) - h[0] + R, b = abs(dot(p, v)) - h[1] + R, d = hypot(max(a, 0), max(b, 0)) + min(max(a, b), 0) - R + e, q = abs(dot(p, w)) - h[2] + e; return hypot(max(d, 0), max(q, 0)) + min(max(d, q), 0) - e; }; };
const cyl = (a, b, r, e = 1) => { const u = nrm(sub(b, a)), L = len(sub(b, a)) / 2, c = mixv(a, b, 0.5); return (x, y, z) => { const p = [x - c[0], y - c[1], z - c[2]], h = dot(p, u), q = hypot(...add(p, u, -h)) - r + e, d = abs(h) - L + e; return hypot(max(q, 0), max(d, 0)) + min(max(q, d), 0) - e; }; };
const ball = (c, r) => (x, y, z) => hypot(x - c[0], y - c[1], z - c[2]) - r;
const smin = (fs, k) => (x, y, z) => { let d = 1e9; for (const f of fs) { const q = f(x, y, z), h = max(k - abs(d - q), 0) / k; d = min(d, q) - h * h * k * 0.25; } return d; };
const cut = (f, c, n) => (x, y, z) => max(f(x, y, z), (x - c[0]) * n[0] + (y - c[1]) * n[1] + (z - c[2]) * n[2]);

function hand(p) {
    const q = {}, parts = {}; for (const n in FING) q[n] = finger(n, p[n] ?? [0, 8, 14, 8]); q.thb = thumb(p.thb ?? [32, 30, 20, 8, 10]);
    const seg = (f, i, th) => { const r = f.r, a = f.J[i], b = f.J[i + 1], n = f.N[i], o = th && i === 0 ? 0 : 1; return [cone(a, b, r[i] * 0.97, r[i + 1] * (i === 2 ? 0.98 : 0.94)), cone(add(mixv(a, b, 0.22), n, -2.4 * o), add(mixv(a, b, i === 2 ? 0.96 : 0.74), n, -(i === 2 ? 1.4 : 2.4) * o), r[i] * 0.86, r[i + 1] * (i === 2 ? 0.93 : 0.9))]; };
    for (const n in FING) for (let i = 0; i < 3; i++) parts[n + i] = seg(q[n], i);
    parts.thb1 = seg(q.thb, 1, true); parts.thb2 = seg(q.thb, 2, true); parts.thb0 = [cone(q.thb.J[0], q.thb.J[1], 16, 13.4)];
    const T = q.thb, tm = mixv(T.J[0], T.J[1], 0.72);
    parts.palm = [cone([-13, 10, -3], [-25, 82, -1.5], 12, 12.2), cone([-3, 8, -1], [-4, 85, 1], 13, 12.6), cone([8, 8, -2], [16, 79, -1], 12.5, 11.8), cone([18, 8, -5], [33, 69, -6], 12, 10.8), cone([23, 16, -12], [32, 56, -13], 13, 11.5), cone([-22, 74, -8], [30, 60, -12], 10, 9.6),
        cone([-12, 14, -11], tm, 15, 14.4), cone(mixv(T.J[0], T.J[1], 0.82), add(mixv([-13, 10, -3], [-25, 82, -1.5], 0.66), [0, 0, -3]), 6.5, 8)];
    for (const n in FING) { const f = q[n], r = f.r; parts.palm.push(cone(f.J[0], mixv(f.J[0], f.J[1], 0.62), r[0] * 0.97, r[0] * 0.36 + r[1] * 0.56)); } parts.palm.push(cone(T.J[1], mixv(T.J[1], T.J[2], 0.55), 13.4, 12.2));
    // the webs: between two fingers the skin reaches two fifths of the first phalanx, on the palm's side
    for (const [a, b] of [['idx', 'mid'], ['mid', 'rin'], ['rin', 'lit']]) { const A = q[a], B = q[b], P0 = (f, t, z) => add(mixv(f.J[0], f.J[1], t), f.N[0], z); for (const t of [0.06, 0.27]) parts.palm.push(cone(P0(A, t, -4), P0(B, t, -4), 6.6 - t * 6, 6.6 - t * 6)); }
    // forearm: flexed towards the palm by wrist[0], bent to the little finger's side by wrist[1]
    const w = p.wrist ?? [0, 0]; let fd = [0, -1, 0]; fd = turn(fd, [1, 0, 0], -w[0] * RAD); fd = turn(fd, [0, 0, 1], w[1] * RAD); let fl = turn([1, 0, 0], [0, 0, 1], w[1] * RAD);
    // the forearm can be turned on itself: the hand's plane against the forearm's (pronation does not show at the wrist, so little)
    const fa = (t, s, z = 0) => add(add([0, 0, -2], fd, t), fl, s);
    parts.arm = [cone(fa(4, -12), fa(270, -14), 19.5, 36), cone(fa(4, 12), fa(270, 13), 18.5, 34)];
    parts.wrist = [cone(fa(24, -11), [-8, 16, -3], 19, 14), cone(fa(24, 11), [12, 14, -5], 18, 13.5)];
    const tube = (t0, t1, s, r0, r1) => { const f = smin([cone(fa(t0 - 40, -s), fa(t1 + 60, -s), r0, r1), cone(fa(t0 - 40, s), fa(t1 + 60, s), r0, r1)], 10); return cut(cut(f, fa(t0, 0), mul(fd, -1)), fa(t1, 0), fd); };
    return { q, parts, fa, fd, fl, tube };
}

// ---- the grips (see each comment for what is seen) --------------------------------------------------
const GRIPS = (await import('./cast-people-grips.mjs')).default({ finger, thumb, reach, pad, cone, box, cyl, ball, smin, cut, FING, TH, add, sub, mul, mixv, nrm, cross, dot, turn });

// ---- looking, tracing -------------------------------------------------------------------------------
function png(file, w, h, rgb) { const crcT = [...Array(256)].map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; }), crc = (b) => { let c = ~0; for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8); return ~c >>> 0; }; const ch = (t, d) => { const b = Buffer.concat([Buffer.from(t), d]), o = Buffer.alloc(8 + b.length); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(crc(b), 4 + b.length); return o; }; const raw = Buffer.alloc(h * (w * 3 + 1)); for (let y = 0; y < h; y++) Buffer.from(rgb.buffer, y * w * 3, w * 3).copy(raw, y * (w * 3 + 1) + 1); const ih = Buffer.alloc(13); ih.writeUInt32BE(w, 0); ih.writeUInt32BE(h, 4); ih.set([8, 2, 0, 0, 0], 8); fs.writeFileSync(file, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), ch('IHDR', ih), ch('IDAT', zlib.deflateSync(raw)), ch('IEND', Buffer.alloc(0))])); }

// closed loops of the zero line of a field, marching squares
function loopsOf(e, w, h) {
    const loops = [];
    const val = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 9 : e[y * w + x]);
    // marching squares, following each loop
    const segs = new Map(), key = (a) => a[0].toFixed(3) + ',' + a[1].toFixed(3);
    for (let y = -1; y < h; y++) for (let x = -1; x < w; x++) { const a = val(x, y), b = val(x + 1, y), c = val(x + 1, y + 1), d = val(x, y + 1), k = (a < 0 ? 1 : 0) | (b < 0 ? 2 : 0) | (c < 0 ? 4 : 0) | (d < 0 ? 8 : 0); if (!k || k === 15) continue;
        const q = (u, v) => max(0.02, min(0.98, u / (u - v))), T = [x + q(a, b), y], R = [x + 1, y + q(b, c)], Bo = [x + q(d, c), y + 1], L = [x, y + q(a, d)];
        const put = (p, r) => segs.set(key(p), [p, r]); ({ 1: () => put(L, T), 2: () => put(T, R), 3: () => put(L, R), 4: () => put(R, Bo), 5: () => { put(L, T); put(R, Bo); }, 6: () => put(T, Bo), 7: () => put(L, Bo), 8: () => put(Bo, L), 9: () => put(Bo, T), 10: () => { put(T, R); put(Bo, L); }, 11: () => put(Bo, R), 12: () => put(R, L), 13: () => put(R, T), 14: () => put(T, L) })[k](); }
    while (segs.size) { const [k0] = segs.keys(), lp = []; let k = k0; while (segs.has(k)) { const [p, r] = segs.get(k); segs.delete(k); lp.push(p); k = key(r); } loops.push(lp); }
    return loops;
}
// Douglas–Peucker on a closed loop, then a corner where it still turns sharply
function simple(l, tol, sharp = 0.75) {
    const far = (a, b) => { let d = 0, k = -1; const A = l[a], B = l[b % l.length], L = hypot(B[0] - A[0], B[1] - A[1]) || 1e-6; for (let i = a + 1; i < b; i++) { const q = abs((B[0] - A[0]) * (A[1] - l[i][1]) - (A[0] - l[i][0]) * (B[1] - A[1])) / L; if (q > d) { d = q; k = i; } } return d > tol ? [...far(a, k), k, ...far(k, b)] : []; };
    let m = 0, d = 0; l.forEach((p, i) => { const q = hypot(p[0] - l[0][0], p[1] - l[0][1]); if (q > d) { d = q; m = i; } }); const ix = [0, ...far(0, m), m, ...far(m, l.length)], P = ix.map((i) => l[i]);
    return P.map((p, i) => { const a = P[(i + P.length - 1) % P.length], b = P[(i + 1) % P.length]; let t = Math.atan2(b[1] - p[1], b[0] - p[0]) - Math.atan2(p[1] - a[1], p[0] - a[0]); while (t > PI) t -= 2 * PI; while (t < -PI) t += 2 * PI; return abs(t) > sharp ? [p[0], p[1], 1] : [p[0], p[1]]; });
}
function run(name, G) {
    const H = hand(G.pose), left = G.hand === 'L', Y = nrm(G.F), GN = G.N ?? (left ? cross(G.F, G.T) : cross(G.T, G.F)), N0 = nrm(sub(GN, mul(Y, dot(GN, Y)))), Z = mul(N0, -1), X = cross(Y, Z);
    // local → camera (x right, y up, z to us); a left hand is mirrored in its own x
    const M = (p) => { const x = left ? -p[0] : p[0]; return [X[0] * x + Y[0] * p[1] + Z[0] * p[2], X[1] * x + Y[1] * p[1] + Z[1] * p[2], X[2] * x + Y[2] * p[1] + Z[2] * p[2]]; };
    const I = (p) => { const x = dot(p, X); return [left ? -x : x, dot(p, Y), dot(p, Z)]; };
    const at = M(typeof G.at === 'function' ? G.at(H, I) : G.at), pr = (p) => { const q = sub(M(p), at); return [q[0] * S, -q[1] * S]; };
    // the pieces to trace
    const away = M(H.fd)[2] < -0.3 && G.sleeve !== 'rolled', bare = G.bare ?? (away ? (G.cuff?.[0] ?? 12) + 5 : G.sleeve === 'rolled' ? 190 : 46), far = G.long ?? 430;
    const P = {}, dorsal = Z[2], F4 = ['idx', 'mid', 'rin', 'lit'];
    P.arm = smin([...H.parts.arm, ...H.parts.wrist], 12); P.palm = smin([...H.parts.palm, ...H.parts.wrist, ...H.parts.arm.map((f) => cut(f, H.fa(bare, 0), H.fd))], 9);
    // under open fingers the palm runs on, a little thinner than they are, so that its shaded edge never shows through the soft roots
    if (G.under) { const b0 = P.palm, more = G.under.flatMap((n) => { const f = H.q[n]; return [cone(f.J[0], f.J[1], f.r[0] - 1.4, f.r[1] - 1.4), cone(f.J[1], mixv(f.J[1], f.J[2], 0.7), f.r[1] - 1.4, f.r[2] - 1.4)]; }); P.palm = (x, y, z) => more.reduce((d, f) => min(d, f(x, y, z)), b0(x, y, z)); }
    const groups = { idx: [[0, 1, 2]], mid: [[0, 1, 2]], rin: [[0, 1, 2]], lit: [[0, 1, 2]], thb: [[1, 2]], ...G.split };
    for (const n in groups) groups[n].forEach((g, i) => { P[n + (groups[n].length > 1 ? 'ab'[i] : '')] = smin([...g.flatMap((j) => H.parts[n + j]), ...(n === 'thb' && g[0] === 1 && G.thenar ? H.parts.thb0 : [])], n === 'thb' ? 5 : 4); });
    if (G.sleeve === 'suit') { P.cuff = H.tube(G.cuff?.[0] ?? 12, away ? (G.cuff?.[1] ?? 27) + 2 : 90, 15, 23, 24); P.sleeve = H.tube(G.cuff?.[1] ?? 27, far, 15, 30, 45); delete P.arm; }
    if (G.sleeve === 'rolled') { P.sleeve = H.tube(196, far, 14, 37, 46); P.roll = H.tube(170, 212, 14, 40, 41); delete P.arm; }
    if (G.sleeve === 'glove') { P.cuff = H.tube(40, away ? 56 : 100, 15, 24, 25); P.sleeve = H.tube(54, far, 15, 30, 45); delete P.arm; }
    const props = G.props?.(H, I) ?? {}; for (const n in props) P[n] = props[n];
    for (const n of G.drop ?? []) delete P[n];
    // window
    const pts = [...Object.values(H.q).flatMap((f) => f.J), [0, 0, 0], H.fa(G.arm ?? 400, 0), ...(G.extent ?? [])].map((p) => sub(M(p), at)), m = 52, x0 = min(...pts.map((p) => p[0])) - m, x1 = max(...pts.map((p) => p[0])) + m, y0 = min(...pts.map((p) => p[1])) - m, y1 = max(...pts.map((p) => p[1])) + m, px = 1, w = Math.ceil((x1 - x0) / px), h = Math.ceil((y1 - y0) / px), names = Object.keys(P);
    const D = {}, E = {}, zT = 420, o = I([0, 0, 1]), dirL = mul(o, -1);
    for (const n of names) {
        const f = P[n], z = new Float32Array(w * h).fill(-1e9), e = new Float32Array(w * h).fill(99);
        // coarse blocks first: skip what is far from the piece
        const B = 6; for (let by = 0; by < h; by += B) for (let bx = 0; bx < w; bx += B) {
            const c0 = I(add([x0 + (bx + B / 2) * px, y1 - (by + B / 2) * px, 0], at)); let mn = 1e9; for (let t = zT, k = 0; t > -zT && k < 60; k++) { const d = f(c0[0] + o[0] * t, c0[1] + o[1] * t, c0[2] + o[2] * t); mn = min(mn, d); if (mn < B * px) break; t -= max(d, 1); }
            if (mn > B * px * 1.1 + 2) continue;
            for (let y = by; y < min(h, by + B); y++) for (let x = bx; x < min(w, bx + B); x++) {
                const c = I(add([x0 + (x + 0.5) * px, y1 - (y + 0.5) * px, 0], at)); let m = 1e9, t = zT, hit = 0;
                for (let k = 0; k < 110 && t > -zT; k++) { const d = f(c[0] + o[0] * t, c[1] + o[1] * t, c[2] + o[2] * t); m = min(m, d); if (d < 0.05 && !hit) { hit = 1; z[y * w + x] = t; m = min(m, 0); break; } t -= max(d * 0.9, 0.15); }
                if (hit) { let t2 = t; m = 0; for (let k = 0; k < 26; k++) { t2 -= 2; const d = f(c[0] + o[0] * t2, c[1] + o[1] * t2, c[2] + o[2] * t2); if (d < m) m = d; else if (d > m + 1) break; } }
                e[y * w + x] = m;
            }
        }
        D[n] = z; E[n] = e;
    }
    for (const [a, b] of G.clip ?? []) for (let i = 0; i < w * h; i++) if (D[b][i] > D[a][i] + 0.5) { E[a][i] = max(E[a][i], 1); D[a][i] = -1e9; }
    // who is over whom: votes of the pixels both cover
    const over = {}, edges = []; for (const a of names) for (const b of names) if (a < b) { let v = 0, c = 0; for (let i = 0; i < w * h; i++) if (D[a][i] > -1e8 && D[b][i] > -1e8) { c++; v += sign(D[a][i] - D[b][i]) * min(3, abs(D[a][i] - D[b][i])); } if (c > 12) edges.push(v > 0 ? [b, a, abs(v) / c, c] : [a, b, abs(v) / c, c]); }
    for (const [a, b] of [...(P.arm ? [['palm', 'arm']] : []), ...(P.cuff ? (away ? [['cuff', 'sleeve'], ['palm', 'cuff'], ['palm', 'sleeve']] : [['sleeve', 'cuff'], ['cuff', 'palm'], ['sleeve', 'palm']]) : []), ...(P.roll ? [['roll', 'palm'], ['roll', 'sleeve'], ['sleeve', 'palm']] : []), ...(G.over ?? [])]) { const i = edges.findIndex((q) => (q[0] === a && q[1] === b) || (q[0] === b && q[1] === a)); if (i >= 0) edges.splice(i, 1); edges.push([b, a, 99, 1e6]); }
    const order = [], left2 = new Set(names); edges.sort((a, b) => b[2] * b[3] - a[2] * a[3]); const keep = [];
    const pathTo = (a, b, seen = new Set()) => { if (a === b) return true; seen.add(a); return keep.some(([p, q]) => p === a && !seen.has(q) && pathTo(q, b, seen)); };
    for (const q of edges) if (!pathTo(q[1], q[0])) keep.push(q); else if (q[2] * q[3] > 300) console.warn(`  ${name}: ${q[1]} over ${q[0]} dropped (cycle)`);
    while (left2.size) { const free = [...left2].filter((n) => !keep.some(([a, b]) => b === n && left2.has(a))); const mean = (n) => { let s = 0, c = 0; for (let i = 0; i < w * h; i += 7) if (D[n][i] > -1e8) { s += D[n][i]; c++; } return c ? s / c : -1e9; }; free.sort((a, b) => mean(a) - mean(b)); order.push(free[0]); left2.delete(free[0]); }
    // the study: lit from the upper left, one tone a piece
    const TONE = { sleeve: [52, 60, 104], cuff: [236, 230, 216], roll: [226, 220, 204] }, rgb = new Uint8Array(w * h * 3).fill(70), top = new Float32Array(w * h).fill(-1e9), id = new Int16Array(w * h).fill(-1);
    for (const n of names) for (let i = 0; i < w * h; i++) if (D[n][i] > top[i]) { top[i] = D[n][i]; id[i] = names.indexOf(n); }
    const Lt = nrm([-0.5, 0.7, 0.62]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (id[i] < 0) continue; const n = names[id[i]], f = P[n], c = add(I(add([x0 + (x + 0.5) * px, y1 - (y + 0.5) * px, 0], at)), o, top[i]), e = 0.4, g = nrm([f(c[0] + e, c[1], c[2]) - f(c[0] - e, c[1], c[2]), f(c[0], c[1] + e, c[2]) - f(c[0], c[1] - e, c[2]), f(c[0], c[1], c[2] + e) - f(c[0], c[1], c[2] - e)]), v = M(g), li = max(0, dot(v, Lt)) * 0.8 + 0.2 + 0.1 * v[1], col = TONE[n] ?? (props[n] ? [120, 140, 150] : [218, 166, 134]); let ao = 1; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4], [7, 7], [-7, -7]]) { const q = i + dx + dy * w; if (q > 0 && q < w * h && top[q] > top[i] + 6) ao -= 0.09; } for (let z = 0; z < 3; z++) rgb[i * 3 + z] = min(255, max(0, col[z] * li * ao * 1.15)); }
    // the pieces' contours: where the least distance along the ray crosses zero
    const out = { parts: [], nails: {}, joints: {}, creases: [] };
    const toU = (x, y) => [(x0 + (x + 0.5) * px) * S, -(y1 - (y + 0.5) * px) * S];
    for (const n of order) {
        const e = E[n], seen = new Uint8Array(w * h), loops = [];
        loops.push(...loopsOf(e, w, h));
        const area = (l) => abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2; loops.sort((a, b) => area(b) - area(a)); if (!loops.length) { console.warn('  empty:', n); continue; }
        if (loops[1] && area(loops[1]) > 60 && !(G.clip ?? []).some(([a]) => a === n)) console.warn(`  ${name}/${n}: a second loop of ${area(loops[1]).toFixed(0)}`);
        const cutUp = (G.clip ?? []).some(([a]) => a === n); for (const l0 of loops.filter((l, i) => !i || (cutUp && area(l) > 30))) { let l = l0; const sm = (l, r) => l.map((_, i) => { let a = 0, b = 0, c = 0; for (let j = -r; j <= r; j++) { const q = l[(i + j + l.length * 9) % l.length], g = r + 1 - abs(j); a += q[0] * g; b += q[1] * g; c += g; } return [a / c, b / c]; }); const flat = /sleeve|cuff|roll/.test(n) || G.crisp?.includes(n); l = sm(l, flat ? 1 : 3);
        // points: more where it turns, a corner where it breaks
        const nn = l.length, R = flat ? 4 : 6, turnAt = l.map((p, i) => { const a = l[(i - R + nn) % nn], b = l[(i + R) % nn]; const u = Math.atan2(p[1] - a[1], p[0] - a[0]), v = Math.atan2(b[1] - p[1], b[0] - p[0]); let d = v - u; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; });
        const corner = turnAt.map((d, i) => flat && abs(d) > 0.75 && [...Array(13)].every((_, j) => abs(turnAt[(i + j - 6 + nn) % nn]) <= abs(d))), big = n === 'sleeve' || n === 'arm' ? 13 : n === 'palm' ? 7 : 4.2;
        const step = l.map((p, i) => { const q = l[(i + 1) % nn], d = hypot(p[0] - q[0], p[1] - q[1]) * px * S; return d / big * (1 + min(2.2, abs(turnAt[i]) * (flat ? 1 : 2.6))); }), tot = step.reduce((a, b) => a + b, 0), cnt = max(8, Math.round(tot)); let s = 0, nx = 0.5; const res = [];
        const cs = corner.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
        for (let i = 0; i < nn; i++) { if (corner[i]) { res.push([...toU(...l[i]), 1]); nx = s + tot / cnt * 0.8; } s += step[i]; if (s > nx * 1 && s >= nx) { const near = cs.some((c) => { const d = abs(c - i); return min(d, nn - d) < 9; }); if (!near) res.push(toU(...l[i])); nx = max(nx + tot / cnt, s); } }
        out.parts.push({ n, p: res.map((p) => p.map((v, i) => (i < 2 ? Math.round(v * 10) / 10 : v))) }); }
    }
    // the rings: solids round the fingers, traced only where they show, so that they are painted last. [finger, half length along, half width across, square]
    out.gems = {}; const front = new Float32Array(w * h).fill(-1e9);
    for (const [n, la, lu, sq] of [['rin', 3.1, 2.5], ['mid', 2.6, 2.6], ['idx', 2.9, 2.5, 1], ['lit', 2.1, 2.1]]) {
        const f = H.q[n], ax = f.A[0], nn = f.N[0], lt = f.lat, c = mixv(f.J[0], f.J[1], G.ringAt ?? 0.56), R = (f.r[0] * 0.45 + f.r[1] * 0.55), loc = (g) => (x, y, z) => { const v = [x - c[0], y - c[1], z - c[2]]; return g(dot(v, ax), dot(v, lt), dot(v, nn)); }, W = 1.35 / S, A = la / S, U = lu / S;
        const slab = (k) => (a, u, v, z0, z1) => max(sq ? max(abs(a) - A * k * 0.95, abs(u) - U * k * 0.95) : (hypot(a / (A * k), u / (U * k)) - 1) * min(A, U) * k, z0 - v, v - z1), one = slab(1), top3 = slab(0.74);
        const kinds = { band: loc((a, u, v) => { const wd = W * (1 + 0.35 * max(0, v / R)); return max(abs(a) - wd, hypot(u, v) - R * 1.075); }), bezel: loc((a, u, v) => one(a, u, v, R * 0.8, R * 1.02 + 0.8 / S)), stone: loc((a, u, v) => { const q = hypot(a / A, u / U) / 0.74; return top3(a, u, v, R, R * 1.02 + (1.0 + (sq ? 0.35 : 0.9 * Math.sqrt(max(0, 1 - q * q)))) / S); }) };
        const q0 = sub(M(add(c, nn, R * 0.4)), at), ss = 0.4, m = 24, N = Math.ceil(2 * m / ss), X0 = q0[0] - m, Y1 = q0[1] + m, gem = {}, zs = {};
        for (const k in kinds) { const g = kinds[k], z = zs[k] = new Float32Array(N * N).fill(-1e9); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const b = I(add([X0 + (x + 0.5) * ss, Y1 - (y + 0.5) * ss, 0], at)), z0 = dot(sub(M(c), M(b)), [0, 0, 1]); let t = z0 + 34; for (let i = 0; i < 70 && t > z0 - 34; i++) { const d = g(b[0] + o[0] * t, b[1] + o[1] * t, b[2] + o[2] * t); if (d < 0.05) { z[y * N + x] = t; break; } t -= max(d * 0.6, 0.12); } } }
        const cell = (x, y) => { const X = Math.floor((X0 + (x + 0.5) * ss - x0) / px), Y = Math.floor((y1 - (Y1 - (y + 0.5) * ss)) / px); return X < 0 || Y < 0 || X >= w || Y >= h ? -1 : Y * w + X; }, all = new Float32Array(N * N).fill(-1e9);
        for (const k of ['band', 'bezel', 'stone']) {
            const e = new Float32Array(N * N).fill(1), z = zs[k]; let tot = 0, n2 = 0; for (let i = 0; i < N * N; i++) { if (z[i] < -1e8) continue; tot++; const j = cell(i % N, Math.floor(i / N)); if (j >= 0 && z[i] > top[j] - (names[id[j]]?.startsWith(n) || names[id[j]] === 'palm' ? 1.6 : 0.2) && z[i] > front[j] && (k !== 'stone' || z[i] > zs.bezel[i] - 0.6)) { e[i] = -1; n2++; } }
            const e2 = e.map((_, i) => { let a = 0, c2 = 0; for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const x = i % N + dx, y = Math.floor(i / N) + dy; if (x < 0 || y < 0 || x >= N || y >= N) continue; a += e[y * N + x]; c2++; } return a / c2; });
            const ar = (l) => abs(l.reduce((s, p, i) => { const q = l[(i + 1) % l.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2 * ss * ss * S * S, L = loopsOf(e2, N, N).filter((l) => ar(l) > (k === 'stone' ? 0.5 : 1.1)).sort((a, b) => ar(b) - ar(a)).slice(0, k === 'band' ? 3 : 1);
            gem[k] = L.map((l) => simple(l.map(([x, y]) => [(X0 + (x + 0.5) * ss) * S, -(Y1 - (y + 0.5) * ss) * S]), 0.11).map((p) => p.map((v, i) => (i < 2 ? Math.round(v * 100) / 100 : v)))); if (k === 'stone') gem.show = Math.round(n2 / max(1, tot) * 100) / 100;
            for (let i = 0; i < N * N; i++) all[i] = max(all[i], z[i]);
        }
        const v = M(nn), g = sub(M(add(c, nn, R * 1.02 + 1.6 / S)), at); gem.top = [Math.round(g[0] * S * 10) / 10, Math.round(-g[1] * S * 10) / 10, Math.round(v[2] * 100) / 100]; out.gems[n] = gem;
        for (let i = 0; i < N * N; i++) if (all[i] > -1e8) { const j = cell(i % N, Math.floor(i / N)); if (j >= 0) front[j] = max(front[j], all[i]); }
    }
    // what is drawn on them
    const vis = (p3, n, tol = 5.5) => { const q = sub(M(p3), at), x = Math.round((q[0] - x0) / px - 0.5), y = Math.round((y1 - q[1]) / px - 0.5); return x >= 0 && y >= 0 && x < w && y < h && top[y * w + x] < q[2] + tol; };
    const r1 = (v) => Math.round(v * 10) / 10, r2 = (v) => Math.round(v * 100) / 100, cam = (v) => { const q = M(v); return [r2(q[0]), r2(-q[1]), r2(q[2])]; };
    for (const n of [...F4, 'thb']) {
        const f = H.q[n], g = groups[n], holder = (i) => (g.length > 1 ? n + 'ab'[g.findIndex((q) => q.includes(i))] : n);
        // nail: a patch on the back of the last phalanx; what turns away is folded onto the edge
        const L = f.lat, a = f.J[2], b = f.J[3], rr = (t) => f.r[2] * (1 - t) + f.r[3] * t, nail = [], W = n === 'thb' ? 0.92 : 0.84; const zN = M(f.N[2])[2]; let nTot = 0, nVis = 0;
        if (zN > -0.55) { for (const [u, t] of [[-1, 0.62], [-0.84, 0.5], [-0.45, 0.43], [0, 0.41], [0.45, 0.43], [0.84, 0.5], [1, 0.62], [1, 0.82], [0.95, 1.02], [0.6, 1.14], [0, 1.19], [-0.6, 1.14], [-0.95, 1.02], [-1, 0.82]]) { let an = u * W; nTot++; const nv = (an) => add(mul(f.N[2], cos(an)), L, sin(an)); if (M(nv(an))[2] < 0.04) { let best = an, q = -9; for (let z = -W; z <= W; z += 0.04) { const v = M(nv(z))[2]; if (v >= 0.04 && -abs(z - an) > q) { q = -abs(z - an); best = z; } } if (q < -8) { nail.length = 0; break; } an = best; } const ro = rr(min(1, t)) * (t > 1 ? 0.97 - (t - 1) * 0.6 : 0.97); { const q3 = add(add(a, sub(b, a), t), nv(an), ro); nail.push(pr(q3).map(r1)); if (vis(q3, n, 4)) nVis++; } }
            if (nail.length) out.nails[n] = { on: holder(2), p: nail, z: r2(zN), show: r2(nVis / max(1, nTot)), seen: vis(add(add(a, sub(b, a), 0.7), f.N[2], rr(0.7)), n) }; }
        out.joints[n] = f.J.map((p, i) => [...pr(p).map(r1), r1((f.r[i] ?? 8) * S)]);
        // creases on the back of the joints and on the inside
        for (let i = 1; i < 3; i++) for (const side of [1, -1]) { const jn = nrm(add(f.N[i - 1], f.N[i])), c = f.J[i], arc = [], bent = f.flex[i - (n === 'thb' ? 1 : 0)] ?? 0; if (n === 'thb' && i === 1 && side > 0) continue; if (side > 0 && bent > 55) continue; for (let an = -0.75; an <= 0.76; an += 0.375) { const nv = add(mul(jn, cos(an) * side), L, sin(an)), z = M(nv)[2], p = add(c, nv, f.r[i] * 0.98); if (z > 0.18 && vis(p, n)) arc.push(pr(p).map(r1)); } if (arc.length >= 3) out.creases.push({ n, i, side, p: arc }); }
    }
    out.webs = []; for (const [a, b] of [['idx', 'mid'], ['mid', 'rin'], ['rin', 'lit']]) { const A = H.q[a], B = H.q[b], l = []; for (const t of [0.86, 0.66, 0.46, 0.27, 0.12]) { const p = mixv(mixv(A.J[0], A.J[1], t), mixv(B.J[0], B.J[1], t), 0.5), n = nrm(add(A.N[0], B.N[0])); const v = add(p, n, 6.5 + (0.86 - t) * 5); if (vis(v, null, 7)) l.push(pr(v).map(r1)); } if (l.length > 2) out.webs.push({ a, b, p: l }); }
    out.knuckles = []; for (const n of F4) { const f = H.q[n]; if (f.flex[0] < 30) continue; const jn = nrm(add([0, 0, 1], f.N[0], 1.2)), arc = []; for (let an = -0.72; an <= 0.73; an += 0.36) { const nv = add(mul(jn, cos(an)), f.lat, sin(an)), p = add(f.J[0], nv, f.r[0] * 1.02); if (M(nv)[2] > 0.12 && vis(p, null, 7)) arc.push(pr(p).map(r1)); } if (arc.length >= 3) out.knuckles.push({ n, p: arc }); }
    // shapes lying on a piece (a screen, a band), and lines that only show where nothing is in front
    out.decals = Object.entries(G.decals?.(H, I) ?? {}).map(([k, d]) => ({ n: k, on: d.on, mat: d.mat, p: d.p.map((v) => pr(v).map(r1)) }));
    out.lines = []; for (const [k, l] of Object.entries(G.lines?.(H, I) ?? {})) { let run = []; const end = () => { if (run.length > 2) out.lines.push({ n: k, p: run }); run = []; }; for (const v of l) if (vis(v, null, G.tol?.[k] ?? 5.5)) run.push(pr(v).map(r1)); else end(); end(); }
    if (G.sleeve && G.sleeve !== 'rolled') { const u2 = nrm(cross(H.fl, H.fd)), rim = (t, sp, r) => Array.from({ length: 41 }, (_, i) => { const a = i / 40 * 2 * PI, c = cos(a); return add(add(H.fa(t, sign(c) * sp), H.fl, c * r), u2, sin(a) * r); }), t0 = G.sleeve === 'glove' ? 40 : G.cuff?.[0] ?? 12, t1 = G.sleeve === 'glove' ? 54 : G.cuff?.[1] ?? 27; for (const [k, l] of [['cuffRim', rim(t0 + 0.5, 15, 23.2)], ['sleeveRim', rim(t1 + 0.5, 15, 30.2)]]) { if (away && k === 'cuffRim') { const t2 = t1 + 1.5, A = [], B = []; for (let i = 0; i <= 80; i++) { const a = i / 40 * 2 * PI, c = cos(a), v = add(mul(H.fl, c), u2, sin(a)); if (M(v)[2] > 0.02) { const at2 = (t) => add(add(H.fa(t, sign(c) * 15), H.fl, c * 23.2), u2, sin(a) * 23.2); if (!A.length || A.last === i - 1) { A.push(pr(at2(t0)).map(r1)); B.push(pr(at2(t2)).map(r1)); A.last = i; } } else if (A.length && A.length < 12) { A.length = 0; B.length = 0; } } if (A.length > 6) { const th = (q) => q.filter((_, i) => i % 3 === 0 || i === q.length - 1), a = th(A), b = th(B).reverse(); for (const q of [a, b]) { q[0] = [...q[0], 1]; q[q.length - 1] = [...q[q.length - 1], 1]; } out.cuffFront = [...a, ...b]; } continue; }
            if (G.noRim && k === 'cuffRim') continue; let run = []; const end = () => { if (run.length > 3) out.lines.push({ n: k, p: run.filter((_, i) => i % 3 === 0 || i === run.length - 1) }); run = []; }; for (const v of l) if (vis(v)) run.push(pr(v).map(r1)); else end(); end(); } }
    // the link of the cuff and the sleeve's buttons: on the little finger's side, towards the palm and towards the back
    if (G.sleeve === 'suit') { const t0 = G.cuff?.[0] ?? 12, t1 = G.cuff?.[1] ?? 27, up = nrm(cross(H.fl, H.fd)), P1 = (t, s, r, an) => { const v = add(mul(H.fl, cos(an)), up, sin(an)); return [add(H.fa(t, s), v, r), v]; }; const [l, lv] = P1((t0 + t1) / 2, 15, 23.4, -0.7); if (M(lv)[2] > 0.15 && vis(l)) out.link = { c: pr(l).map(r1), v: cam(lv), a: cam(H.fd) }; out.buttons = [0, 1, 2, 3].map((i) => P1(t1 + 12 + i * 13, 15, 30.6 + i * 0.5, 0.35)).filter(([b, v]) => M(v)[2] > 0.12 && vis(b)).map(([b, v]) => ({ c: pr(b).map(r1), v: cam(v) })); }
    out.mcp = F4.map((n) => { const f = H.q[n]; return [...pr(add(f.p ?? f.J[0], nrm(add(f.N[0], [0, 0, 1])), 6)).map(r1), vis(add(f.J[0], nrm(add(f.N[0], [0, 0, 1])), f.r[0]), n) ? 1 : 0]; });
    out.wrist = pr([0, 0, 0]).map(r1); out.back = r2(dorsal); out.flex = Object.fromEntries(F4.map((n) => [n, Math.round(H.q[n].flex[0])])); out.pts = Object.fromEntries(Object.entries(G.pts?.(H, I) ?? {}).map(([k, v]) => [k, pr(v).map(r1)]));
    out.under = Object.fromEntries([...F4, 'thb'].map((n) => { const f = H.q[n], k = n === 'thb' ? 1 : 0; { const a = pr(f.J[k]), b = pr(mixv(f.J[k], f.J[k + 1], 0.62)), l = hypot(b[0] - a[0], b[1] - a[1]) || 1, q = f.r[k] * S * min(1, l / 3) * 0.8; return [n, [r1(b[0] + (b[0] - a[0]) / l * q), r1(b[1] + (b[1] - a[1]) / l * q), r1(f.r[k] * S)]]; } })); out.fd = cam(H.fd); out.fl = cam(H.fl);
    out.fa = [0, 46, 100, 200, 300].map((t) => pr(H.fa(t, 0)).map(r1));
    const cx = Math.round((0 - x0) / px), cy = Math.round(y1 / px); for (let k = -7; k <= 7; k++) for (const [a, b] of [[cx + k, cy], [cx, cy + k]]) if (a >= 0 && b >= 0 && a < w && b < h) rgb.set([255, 40, 40], (b * w + a) * 3);
    png(path.join(OUT, name + '.png'), w, h, rgb);
    console.log(`${name}: ${order.join(' < ')}`);
    return out;
}
const only = process.argv[2] ? process.argv[2].split(',') : null, file = process.env.PEOPLE ?? path.join(HERE, '../cast/people.js'), dataF = path.join(OUT, 'traced.json'), data = fs.existsSync(dataF) ? JSON.parse(fs.readFileSync(dataF)) : {};
for (const n in GRIPS) if (!only || only.includes(n)) { const t = Date.now(); data[n] = run(n, GRIPS[n]); if (process.argv[3]) console.log('  ', Date.now() - t, 'ms'); }
for (const n in data) if (!GRIPS[n]) delete data[n];
fs.writeFileSync(dataF, JSON.stringify(data));
if (process.argv[3] !== 'dry') {
    const src = fs.readFileSync(file, 'utf8'), a = '    // >>> traced', b = '    // <<< traced', i = src.indexOf(a), j = src.indexOf(b); if (i < 0) { console.log('no place for the contours in cast/people.js yet'); process.exit(0); }
    const js = Object.keys(GRIPS).filter((n) => data[n]).map((n) => `        ${n}: ${JSON.stringify(data[n]).replace(/"([a-zA-Z_]\w*)":/g, '$1:').replace(/"/g, "'")},`).join('\n'), tmp = file + '.tmp';
    fs.writeFileSync(tmp, src.slice(0, src.indexOf('\n', i) + 1) + `    const TRACED = {\n${js}\n    };\n` + src.slice(j)); fs.renameSync(tmp, file);
}
