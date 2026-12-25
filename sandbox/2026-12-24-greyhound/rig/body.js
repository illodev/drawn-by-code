// The body of a dog: a skeleton, the muscles on it as one implicit surface, and the skin (a
// mesh with bone weights) taken from that surface once. Everything a paint needs afterwards
// (its form from any side, under any perspective, in any pose) comes from this one body.
//
// Rest pose: she stands, facing +x; y up from the ground; +z is the side we see when she
// faces right. Units are the drawings' (galga.js): withers at about 175.
// Runs in the page and in node (tools/rig-*.mjs).
const Body = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

    // ---- bones -------------------------------------------------------------------------
    // name: [parent, x, y, z] — where the bone turns, in the rest pose. S = one of each side.
    const SPINE = ['pelvis', 'loin', 'chest', 'neck1', 'neck2', 'head', 'jaw', 'tail1', 'tail2', 'tail3', 'tail4', 'tail5'];
    const SIDE = ['scap', 'hum', 'rad', 'mcp', 'fpaw', 'fem', 'tib', 'mtt', 'hpaw', 'ear1', 'ear2'];
    const NAMES = [...SPINE, ...SIDE.map((n) => n + 'R'), ...SIDE.map((n) => n + 'L')], ID = Object.fromEntries(NAMES.map((n, i) => [n, i]));

    // ---- implicit pieces ----------------------------------------------------------------
    // A limb of flesh along a line of stations { p, a, b, w }: a is half its thickness in the
    // dog's own plane, b sideways, w the bones that carry it. keel narrows its lower side.
    // more stations between the given ones, on a smooth curve, so that no edge shows where two meet
    function dense(st) {
        if (st.length < 3) return st; const out = [], n = st.length, cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
        for (let i = 0; i < n - 1; i++) { const A = st[max(0, i - 1)], B = st[i], C = st[i + 1], D = st[min(n - 1, i + 2)], m = clamp(ceil(hypot(...C.p.map((v, j) => v - B.p[j])) / 3), 2, 8);
            for (let q = 0; q < m; q++) { const t = q / m, w = {}; for (const k in B.w) w[k] = (w[k] ?? 0) + B.w[k] * (1 - t); for (const k in C.w) w[k] = (w[k] ?? 0) + C.w[k] * t; out.push({ p: [0, 1, 2].map((j) => cr(A.p[j], B.p[j], C.p[j], D.p[j], t)), a: max(0.3, cr(A.a, B.a, C.a, D.a, t)), b: max(0.3, cr(A.b, B.b, C.b, D.b, t)), w, ...(B.cr === undefined ? {} : { cr: lerp(B.cr, C.cr, t), kl: lerp(B.kl, C.kl, t) }) }); } }
        out.push(st[n - 1]); return out;
    }
    function chain(st, o = {}) {
        const segs = []; st = dense(st);
        for (let i = 0; i < st.length - 1; i++) {
            const A = st[i], B = st[i + 1], d = B.p.map((v, j) => v - A.p[j]), l = hypot(...d) || 1e-6, u = d.map((v) => v / l), m = hypot(u[0], u[1]) || 1e-6;
            const n = [-u[1] / m, u[0] / m, 0], up = n[1] < 0 || (n[1] === 0 && n[0] > 0) ? n.map((v) => -v) : n, z = [u[1] * up[2] - u[2] * up[1], u[2] * up[0] - u[0] * up[2], u[0] * up[1] - u[1] * up[0]];
            segs.push({ A, B, i0: i > 0, i1: i < st.length - 2, d: u, l, n: up, z, m: A.p.map((v, j) => (v + B.p[j]) / 2), r: l / 2 + max(A.a, A.b, B.a, B.b) });
        }
        return { segs, k: o.k ?? 4, keel: o.keel ?? 0, crown: o.crown ?? 0, cap: o.cap ?? 1, sub: o.sub };
    }
    // A solid in slices across one straight line: at every x its top, its bottom, its half width, how much
    // the back and the belly narrow. frame: origin and turn of that line; rows: [x, top, bottom, width, crown, keel].
    function loft(rows, o) {
        const n = rows.length, c0 = cos(o.turn ?? 0), s0 = sin(o.turn ?? 0), k = o.scale ?? 1, O = o.origin ?? [0, 0], N = 240, X0 = rows[0][0], X1 = rows[n - 1][0], tab = [];
        const sl = rows.map((r, i) => r.map((v, j) => { if (!j) return 0; const a = rows[max(0, i - 1)], b = rows[min(n - 1, i + 1)], d0 = i ? (v - a[j]) / (r[0] - a[0]) : null, d1 = i < n - 1 ? (b[j] - v) / (b[0] - r[0]) : null; return d0 === null ? d1 : d1 === null ? d0 : d0 * d1 <= 0 ? (d0 + d1) / 4 : 2 * d0 * d1 / (d0 + d1); }));
        for (let q = 0; q <= N; q++) { const x = lerp(X0, X1, q / N); let i = 0; while (i < n - 2 && x > rows[i + 1][0]) i++; const h = rows[i + 1][0] - rows[i][0], t = (x - rows[i][0]) / h, t2 = t * t, t3 = t2 * t; tab.push([0, 1, 2, 3, 4, 5].map((j) => (j ? (2 * t3 - 3 * t2 + 1) * rows[i][j] + (t3 - 2 * t2 + t) * h * sl[i][j] + (-2 * t3 + 3 * t2) * rows[i + 1][j] + (t3 - t2) * h * sl[i + 1][j] : x))); }
        const seg = { A: { w: null }, B: { w: {} } }, W = o.w, R = max(...rows.map((r) => (r[2] - r[1]) / 2)) * k;
        // the box, in the body's axes, for skipping far points
        const P = (x, y) => [O[0] + (x * c0 + y * s0) * k, O[1] + (x * s0 - y * c0) * k, 0], ends = rows.map((r) => ({ p: P(r[0], (r[1] + r[2]) / 2), a: max((r[2] - r[1]) / 2, r[3]) * k, b: r[3] * k }));
        return { k: o.k ?? 4, sub: 0, segs: ends.slice(1).map((B, i) => ({ A: ends[i], B })), loft(px, py, pz) {
            const dx = (px - O[0]) / k, dy = (py - O[1]) / k, x = dx * c0 + dy * s0, y = dx * s0 - dy * c0, z = pz / k, u = clamp((x - X0) / (X1 - X0)) * N, i = min(N - 1, u | 0), t = u - i, A = tab[i], B = tab[i + 1], L = (j) => A[j] + (B[j] - A[j]) * t;
            const top = L(1), bot = L(2), a = (bot - top) / 2, q = ((top + bot) / 2 - y) / a, b = L(3) * (1 - (q > 0 ? L(4) : L(5)) * min(1, q * q)), e = x < X0 ? x - X0 : x > X1 ? x - X1 : 0, ce = min(a, b);
            const E = sqrt(q * q + (z / b) * (z / b) + (e / ce) * (e / ce)), g = sqrt((q / a) ** 2 + (z / (b * b)) ** 2 + (e / (ce * ce)) ** 2);
            hitSeg = { A: { w: W(clamp(x, X0, X1)) }, B: { w: {} } }; hitT = 0; return (E < 1e-4 ? -ce : E * (E - 1) / g) * k;
        } };
    }
    let hitSeg = null, hitT = 0;
    function dChain(c, x, y, z) {
        if (c.loft) return c.loft(x, y, z);
        let best = 1e9;
        for (const s of c.segs) {
            const mx = x - s.m[0], my = y - s.m[1], mz = z - s.m[2], far = s.r + best; if (best < 1e8 && (far <= 0 || mx * mx + my * my + mz * mz > far * far) && best > -s.r) { if (far > 0) continue; }
            const A = s.A, B = s.B, rx = x - A.p[0], ry = y - A.p[1], rz = z - A.p[2], h = rx * s.d[0] + ry * s.d[1] + rz * s.d[2], t = clamp(h / s.l);
            const e = h - t * s.l, qx = rx - s.d[0] * t * s.l, qy = ry - s.d[1] * t * s.l, qz = rz - s.d[2] * t * s.l;
            const a = A.a + (B.a - A.a) * t, b0 = A.b + (B.b - A.b) * t, u = qx * s.n[0] + qy * s.n[1] + qz * s.n[2], v = qx * s.z[0] + qy * s.z[1] + qz * s.z[2];
            const q = u / a, b = b0 * (1 - (q < 0 ? (A.kl === undefined ? c.keel : A.kl + (B.kl - A.kl) * t) : (A.cr === undefined ? c.crown : A.cr + (B.cr - A.cr) * t)) * min(1, q * q)), ca = (e < 0 ? s.i0 : s.i1) && abs(e) < 0.22 * a ? a : min(a, b) * c.cap;   // inside a chain the wedge at a bend is as thick as the limb
            const E = sqrt(q * q + (v / b) * (v / b) + (e / ca) * (e / ca)), g = sqrt((u / (a * a)) ** 2 + (v / (b * b)) ** 2 + (e / (ca * ca)) ** 2);
            const d = E < 1e-4 ? -min(a, b) : E * (E - 1) / g;
            if (d < best) { best = d; hitSeg = s; hitT = t; }
        }
        return best;
    }
    // smooth union: the nearest rules, and within k the two melt; m says how much of the second
    let mixed = 0;
    const smin = (a, b, k) => { const h = max(k - abs(a - b), 0) / k, m = h * h * 0.5, s = m * k * 0.5; mixed = a < b ? m : 1 - m; return min(a, b) - s; };

    // ---- the greyhound ------------------------------------------------------------------
    // Y: a height on the drawing of the standing dog (y down, ground at 200)
    const Y = (y) => 200 - y;
    function greyhound() {
        const HK = 0.55, HR = -0.1, HO = [299.6, Y(-27)];   // the head's own units: 100 from occiput to nose, y down
        const H = (x, y, z = 0) => [HO[0] + (x * cos(HR) + y * sin(HR)) * HK, HO[1] + (x * sin(HR) - y * cos(HR)) * HK, z * HK];
        const joints = {
            pelvis: [null, 132, Y(46), 0], loin: ['pelvis', 156, Y(38), 0], chest: ['loin', 206, Y(42), 0], neck1: ['chest', 264, Y(42), 0], neck2: ['neck1', 288, Y(10), 0], head: ['neck2', ...H(-1, 20)], jaw: ['head', ...H(26, 30)],
            tail1: ['pelvis', 106, Y(50), 0], tail2: ['tail1', 91.5, Y(70), 0], tail3: ['tail2', 88, Y(94), 0], tail4: ['tail3', 83, Y(115), 0], tail5: ['tail4', 72, Y(133), 0],
            scap: ['chest', 256, Y(40), 13], hum: ['scap', 289, Y(76), 13], rad: ['hum', 257, Y(105), 13], mcp: ['rad', 266, Y(167), 10.5], fpaw: ['mcp', 268.5, Y(190), 10],
            fem: ['pelvis', 128, Y(51), 11], tib: ['fem', 158, Y(103), 14], mtt: ['tib', 103.5, Y(152), 11.5], hpaw: ['mtt', 115, Y(190), 11.5],
            ear1: ['head', ...H(9, -10, 13)], ear2: ['ear1', ...H(3, -34, 18)],
        };
        const st = (x, y, z, a, b, w) => ({ p: [x, Y(y), z], a, b, w: typeof w === 'string' ? { [w]: 1 } : w });
        const mixW = (p, q, t) => (t <= 0 ? { [p]: 1 } : t >= 1 ? { [q]: 1 } : { [p]: 1 - t, [q]: t });
        // the trunk: [x, top, bottom, half width], measured on the standing drawing
        const trunkW = (x) => (x < 156 ? mixW('pelvis', 'loin', smooth(134, 170, x)) : x > 252 ? mixW('chest', 'neck1', 0.72 * smooth(252, 290, x)) : mixW('loin', 'chest', smooth(172, 216, x)));
        const trunk = loft([[99, 52, 66, 5], [104, 43, 74, 8.6], [111, 38, 80, 11.4], [119, 33.6, 83, 14.2], [132, 28.6, 84, 17], [150, 24, 80.5, 17], [168, 21.4, 78, 15.5], [185, 21.6, 82.5, 16.5], [200, 23, 91.5, 18.8], [215, 24.6, 100, 20.8], [230, 25, 105.8, 21.8], [246, 25, 108, 21.4], [260, 28, 107.6, 20.4], [272, 35, 102.4, 17.8], [281, 44, 95.4, 14.8], [287.5, 53, 86.6, 11.2], [291, 61, 78, 7]].map((r) => [...r, 0.2, 0.34]), { origin: [0, 200], w: trunkW });
        const neck = chain([st(256, 52, 0, 25, 18.5, 'chest'), st(266, 40, 0, 25, 17.4, { chest: 0.7, neck1: 0.3 }), st(277, 25.5, 0, 22, 14.4, 'neck1'), st(286, 11, 0, 18.4, 11.4, { neck1: 0.6, neck2: 0.4 }), st(294, -2, 0, 16, 10.6, 'neck2'), st(301, -13, 0, 14, 10.2, { neck2: 0.55, head: 0.45 }), st(306, -20, 0, 12.4, 10, 'head')], { k: 15, keel: 0.18, crown: 0.26 });
        // the skull and the upper jaw: profile taken point by point from the drawn head
        const hs = [[-9, -6, 38, 11], [0, -13.4, 41, 15.6], [9, -16.6, 41.5, 18.4], [18, -18.4, 40.5, 19.8], [28, -18, 39, 19], [37, -15, 37.6, 16.6], [44, -10.6, 36.6, 14], [51, -6, 35.8, 12.2], [60, -1.2, 35.4, 11.2], [70, 4.2, 35.4, 10.5], [80, 9.6, 35.2, 9.9], [88, 13.6, 34, 9], [94, 16.2, 31, 7.2], [98, 19, 27.6, 4.6]];
        const skull = loft([[-12, 3, 30, 9], ...hs, [100.4, 22, 24.6, 2]].map((r) => [...r, lerp(0.1, 0.5, smooth(26, 62, r[0])), lerp(0.3, 0.06, smooth(20, 60, r[0]))]), { origin: HO, turn: HR, scale: HK, k: 3, w: () => ({ head: 1 }) });
        const jawC = loft([[12, 31, 43, 9], [20, 29.8, 44.6, 11.2], [30, 29.6, 43.4, 11.2], [40, 30, 42.8, 9.6], [54, 30.4, 42.4, 8.6], [68, 30.8, 42.3, 8], [78, 31, 41.8, 7.2], [85, 31.4, 38.8, 5.4], [88.6, 32.4, 35, 2.6]].map((r) => [...r, 0.05, 0.35]), { origin: HO, turn: HR, scale: HK, w: () => ({ jaw: 1 }) });
        const blob = (p, a, b, w, o = {}) => chain([{ p, a, b, w: typeof w === 'string' ? { [w]: 1 } : w }, { p: [p[0] + (o.dx ?? 0.01), p[1] + (o.dy ?? 0), p[2] + (o.dz ?? 0)], a: o.a2 ?? a, b: o.b2 ?? b, w: typeof w === 'string' ? { [w]: 1 } : w }], o);
        const headBits = [
            blob(H(96, 21.4), 5.2 * HK, 5.6 * HK, 'head', { k: 0.8, dx: 1.2 }),                       // the nose
            blob(H(37, -7.6, 10.4), 4.2 * HK, 4 * HK, 'head', { k: 4.6, dx: 4, dy: -2.2 }),           // the brow over the eye
            blob(H(22, 14, 16), 11 * HK, 4.6 * HK, 'head', { k: 4, dx: 6, dy: -1.6 }),                // the cheek
            blob(H(47, 3.6, 18.4), 6.2 * HK, 4.2 * HK, 'head', { k: 3, sub: 1, dx: 2.4, dy: -0.8 }),  // the eye's hollow
        ];
        // what one side has, at z > 0
        const paw = (x, y, z, bone, long) => {
            const T = [[-4.7, -2.4, 0.86], [-1.7, 0.6, 1], [1.7, 0.6, 1], [4.7, -2.4, 0.86]];
            return [
                chain([st(x - 3.5, y - 1.5, z, 6, 5.6, bone), st(x + 3.5, y + 1.4, z, 5.4, 6.8, bone)], { k: 4 }),
                chain([st(x - 1.5, y + 6, z, 2.6, 5, bone), st(x + 3, y + 6.2, z, 2.6, 5, bone)], { k: 2.4 }),   // the pad
                ...T.map(([dz, dx, m]) => chain([st(x + 3 + dx, y + 1.2, z + dz, 4.6 * m, 2.7, bone), st(x + 9 + dx + long, y + 2.4, z + dz * 1.12, 4.7 * m, 2.75, bone), st(x + 14.2 + dx + long, y + 6, z + dz * 1.14, 3 * m, 2.3, bone)], { k: 1.5 })),
                ...T.map(([dz, dx]) => chain([st(x + 16 + dx + long, y + 5.8, z + dz * 1.14, 1.25, 0.95, bone), st(x + 18.6 + dx + long, y + 8, z + dz * 1.14, 0.5, 0.45, bone)], { k: 0.4 })),
            ];
        };
        const legs = [
            // the haunch: the big muscle in front of the thigh bone, the hamstrings behind it
            chain([st(140, 45, 8.5, 17, 10, { pelvis: 0.75, fem: 0.25 }), st(145, 60, 10.6, 20.5, 11, { pelvis: 0.35, fem: 0.65 }), st(150, 78, 12.4, 19, 10.4, 'fem'), st(155, 95, 13.6, 13.6, 8.6, { fem: 0.8, tib: 0.2 }), st(157, 104, 14, 10.6, 7.4, { fem: 0.45, tib: 0.55 })], { k: 9 }),
            chain([st(114, 52, 8, 11, 7.6, { pelvis: 0.8, fem: 0.2 }), st(116, 68, 9.6, 13.4, 8.8, { pelvis: 0.35, fem: 0.65 }), st(124, 86, 11, 14, 8.8, { fem: 0.9, tib: 0.1 }), st(133, 101, 12, 12.4, 7.4, { fem: 0.62, tib: 0.38 }), st(136, 112, 12.4, 9, 6, { fem: 0.25, tib: 0.75 })], { k: 9 }),
            // the second thigh, its tendon, the hock and the long bone under it
            chain([st(155, 105, 14, 11.2, 7, { fem: 0.4, tib: 0.6 }), st(144, 117, 13.6, 11.6, 6.8, 'tib'), st(130, 130, 12.8, 9, 5.8, 'tib'), st(117, 141.6, 12, 6.8, 4.7, 'tib'), st(107, 150, 11.6, 6.3, 4.6, { tib: 0.65, mtt: 0.35 })], { k: 6 }),
            chain([st(125, 124, 12.6, 5.4, 3.6, 'tib'), st(113, 137, 12, 3.1, 2.4, 'tib'), st(101.4, 147.4, 11.6, 2.8, 2.4, { tib: 0.6, mtt: 0.4 })], { k: 4 }),
            chain([st(103.4, 151.2, 11.5, 6.3, 4.9, { tib: 0.45, mtt: 0.55 }), st(105.2, 159, 11.5, 5.7, 4.6, 'mtt'), st(108.6, 170, 11.5, 4.9, 4.2, 'mtt'), st(112, 181, 11.5, 4.9, 4.4, 'mtt'), st(114.4, 189, 11.5, 5.2, 5, { mtt: 0.5, hpaw: 0.5 })], { k: 4 }),
            ...paw(116, 191, 11.5, 'hpaw', 1.6),
            // the long muscle of the neck: from behind the ear down to the point of the shoulder, it closes the hollow between them
            chain([st(287, 6, 5, 11, 6.4, { neck1: 0.4, neck2: 0.6 }), st(281, 27, 7.4, 13, 7.4, { neck1: 0.85, chest: 0.15 }), st(279, 46, 9.6, 14, 8, { neck1: 0.4, chest: 0.4, scap: 0.2 }), st(280, 64, 11, 12.6, 7.6, { chest: 0.4, scap: 0.4, hum: 0.2 })], { k: 13 }),
            // the breastbone's muscles between the two shoulders
            chain([st(277, 58, 4, 13, 8, { chest: 0.8, neck1: 0.2 }), st(280, 74, 5, 13, 9, 'chest'), st(270, 92, 6, 12, 9, 'chest')], { k: 11 }),
            // the shoulder blade under the skin, the upper arm, the forearm, the wrist
            chain([st(251, 37, 10.6, 9, 5.4, 'scap'), st(264, 52, 12.6, 12.6, 6.6, 'scap'), st(277, 67, 13, 12.4, 7, 'scap'), st(287, 77, 12.4, 10, 6.8, { scap: 0.5, hum: 0.5 })], { k: 10 }),
            chain([st(243, 62, 13, 9, 5, { scap: 0.6, hum: 0.4 }), st(248, 80, 14.4, 11.6, 6.4, { scap: 0.25, hum: 0.75 }), st(254, 96, 14, 10, 6.6, { hum: 0.8, rad: 0.2 })], { k: 11 }),
            chain([st(286, 78, 12.6, 10.6, 6.8, { scap: 0.4, hum: 0.6 }), st(273, 90, 13.4, 11.4, 7, 'hum'), st(261, 101, 13.4, 10.2, 6.7, { hum: 0.6, rad: 0.4 })], { k: 8 }),
            chain([st(253.4, 102, 13, 5.6, 4.4, { hum: 0.35, rad: 0.65 }), st(258.6, 107, 13, 10.6, 6.2, { hum: 0.3, rad: 0.7 }), st(261.6, 118, 12.6, 9.6, 6, 'rad'), st(264, 132, 12, 7.3, 5.2, 'rad'), st(265.4, 148, 11.2, 5.9, 4.6, 'rad'), st(266, 160, 10.8, 5.6, 4.6, 'rad'), st(266, 167, 10.5, 6.2, 5.1, { rad: 0.5, mcp: 0.5 }), st(266.6, 175, 10.3, 5.4, 4.7, 'mcp'), st(268, 188, 10, 5.3, 5, { mcp: 0.5, fpaw: 0.5 })], { k: 6 }),
            chain([st(260.6, 172, 10.5, 2, 2.4, { rad: 0.4, mcp: 0.6 }), st(260.4, 175, 10.5, 1.5, 2, 'mcp')], { k: 2 }),   // the stopper pad
            ...paw(269, 191, 10, 'fpaw', 0),
        ];
        const tail = chain([st(109, 47, 0, 6.6, 6, 'pelvis'), st(103, 53, 0, 5.4, 5, { pelvis: 0.4, tail1: 0.6 }), st(97, 60, 0, 4.6, 4.4, 'tail1'), st(91.5, 70, 0, 4.2, 4, { tail1: 0.5, tail2: 0.5 }), st(89, 82, 0, 3.9, 3.7, 'tail2'), st(88, 94, 0, 3.6, 3.4, { tail2: 0.5, tail3: 0.5 }), st(86.4, 105, 0, 3.3, 3.1, 'tail3'), st(83, 115, 0, 3, 2.8, { tail3: 0.5, tail4: 0.5 }), st(78, 125, 0, 2.7, 2.5, 'tail4'), st(72, 133, 0, 2.4, 2.2, { tail4: 0.5, tail5: 0.5 }), st(64.5, 140, 0, 1.9, 1.8, 'tail5'), st(58, 144, 0, 1.1, 1, 'tail5')], { k: 4 });
        // inside the mouth: the dark between the jaws, held by both, the tongue on the lower one, four fangs
        const flesh = (rows, w, k = 1) => loft(rows.map((r) => [...r, 0.1, 0.1]), { origin: HO, turn: HR, scale: HK, k, w: () => w }), fang = (x, y, z, d, bone) => chain([{ p: H(x, y, z), a: 1.15 * HK, b: 1.05 * HK, w: { [bone]: 1 } }, { p: H(x + 1.2, y + d, z + 0.3), a: 0.35 * HK, b: 0.35 * HK, w: { [bone]: 1 } }], { k: 0.3 });
        const inner = {
            mouth: { parts: [flesh([[34, 27, 40, 8], [44, 26, 39.4, 8.6], [56, 26.6, 38.6, 7.6], [66, 28, 37, 5.6], [70, 30, 34.6, 2]], { head: 1 })], split: 32.5 },
            tongue: { parts: [flesh([[40, 31, 35, 5], [54, 28.4, 33, 6], [68, 27.8, 31.8, 6.4], [79, 28.6, 31.8, 5.8], [85, 30, 32.4, 3.6], [87, 31, 32, 1.6]], { jaw: 1 })] },
            teeth: { parts: [fang(86.6, 33.4, 5, 4.6, 'head'), fang(82, 31.8, 4, -4.4, 'jaw')] },
        };
        const parts = [trunk, neck, skull, tail, ...headBits, ...legs];
        const rib = (x, y, z) => { const v = Y(y), q = (x + (v - 62) * 0.34 - 178) / 9.6, m = smooth(176, 192, x) * smooth(250, 232, x) * smooth(34, 50, v) * smooth(104, 88, v); return m > 0 ? 0.2 * m * cos(q * 6.283) : 0; };
        return { name: 'greyhound', joints, H, HK, HR, HO, parts, jaw: [jawC], inner, rib, box: [[54, -2, -30], [358, 256, 30]],
            // what is meshed apart, finer: boxes [x0,y0,z0,x1,y1,z1]
            fine: { head: [290, 178, -20, 358, 246, 20], hpaw: [104, -2, -24, 142, 17, 24], fpaw: [256, -2, -24, 292, 17, 24] },
            sharp: (x, y, z) => { const c = H(96, 21.4), d = hypot(x - c[0], y - c[1], z); return clamp((d - 3) / 6, 0.25, 1); },
            ear: { base: [9, -10, 13], tip: [2, -60, 22], width: 12.5 }, eye: [45, 1.4], scale: 1 };
    }


    // ---- the puppy: the same skeleton, every bone grown differently ---------------------------
    // Each bone scales what it carries about its own joint; the joints move along. What is painted on the skin is still
    // looked up on the mother's body, so hood, saddle, toes and even the jacket come along.
    function puppy() {
        const A = greyhound(), J0 = A.joints, SC = { pelvis: [0.9, 1.02, 1.22], loin: [0.84, 1.08, 1.3], chest: [0.86, 1.0, 1.24], neck1: [0.84, 0.86, 1.2], neck2: [0.86, 0.84, 1.22], head: [1.42, 1.5, 1.52], jaw: [1.42, 1.5, 1.5], tail1: [0.8, 0.8, 1.2], tail2: [1.1, 0.72, 1.1], tail3: [1, 0.7, 1], tail4: [0.8, 0.7, 0.8], tail5: [0.66, 0.66, 0.66], scap: [0.95, 0.9, 1.2], hum: [1, 0.82, 1.25], rad: [1.34, 0.72, 1.36], mcp: [1.4, 0.74, 1.4], fpaw: [1.4, 1.36, 1.44], fem: [0.98, 0.82, 1.22], tib: [1.0, 0.74, 1.3], mtt: [1.3, 0.72, 1.36], hpaw: [1.36, 1.36, 1.44], ear1: [1.5, 1.35, 1.7], ear2: [1.5, 1.35, 1.7] };
        const U = 0.4, J = {}, base = (n) => n.replace(/[RL]$/, ''), get = (n) => J[n] ?? J[base(n)];
        for (const n of [...SPINE, ...SIDE]) { const [par, x, y, z] = J0[n]; if (!par) { J[n] = [null, x, y, z]; continue; } const p = J0[par], q = J[par], s = SC[par]; J[n] = [par, q[1] + (x - p[1]) * s[0], q[2] + (y - p[2]) * s[1], q[3] + (z - p[3]) * s[2]]; }
        const mz = (hx, hy) => [hx > 40 ? 40 + (hx - 40) * 0.72 : hx, hy < 6 && hx < 50 ? hy * 1 - 2.4 * smooth(6, -8, hy) * smooth(52, 30, hx) : hy];   // the muzzle is short, the forehead round
        const { HK, HR, HO } = A, ch = cos(HR), sh = sin(HR), short = ([x, y, z]) => { const X = (x - HO[0]) / HK, Y = (y - HO[1]) / HK, [a, b] = mz(X * ch + Y * sh, X * sh - Y * ch); return [HO[0] + (a * ch + b * sh) * HK, HO[1] + (a * sh - b * ch) * HK, z * lerp(1, 1.16, smooth(50, 90, X * ch + Y * sh))]; };
        const G = { ...J };
        // from the mother's rest to the puppy's, for a point carried by one bone
        const raw = (name, p) => { const b = base(name), side = /L$/.test(name) && SIDE.includes(b) ? -1 : 1, q = b === 'head' || b === 'jaw' ? short(p) : p, o = J0[b], n = G[b], s = SC[b]; return [n[1] + (q[0] - o[1]) * s[0], n[2] + (q[1] - o[2]) * s[1], side * n[3] + (q[2] - side * o[3]) * s[2]]; };
        const low = Math.min(raw('fpawR', [269, 0, 10])[1], raw('hpawR', [118, 0, 11.5])[1]), fit = ([x, y, z]) => [205 + (x - 205) * U, (y - low) * U, z * U];
        for (const n in J) J[n] = [J[n][0], ...fit(J[n].slice(1))];
        return { ...A, name: 'puppy', from: 'greyhound', joints: J, warp: (name, p) => fit(raw(name, p)), stretchy: (name) => SC[base(name)], paws: { fpaw: 10 * SC.fpaw[1] * U, hpaw: 10 * SC.hpaw[1] * U }, size: U };
    }

    // ---- skin ---------------------------------------------------------------------------
    function field(spec, set) {
        const parts = set ?? spec.parts, B = parts.map((c) => { let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const s of c.segs) for (const q of [s.A, s.B]) for (let i = 0; i < 3; i++) { const r = max(q.a, q.b) + c.k; lo[i] = min(lo[i], q.p[i] - r); hi[i] = max(hi[i], q.p[i] + r); } return [lo, hi]; });
        const out = (b, x, y, z) => hypot(max(b[0][0] - x, 0, x - b[1][0]), max(b[0][1] - y, 0, y - b[1][1]), max(b[0][2] - z, 0, z - b[1][2]));
        const dist = (x, y, z0) => {
            const z = abs(z0); let d = 1e9;
            for (let i = 0; i < parts.length; i++) { const c = parts[i], o = out(B[i], x, y, z); if (c.sub) { if (o > 0) continue; const e = -dChain(c, x, y, z), h = max(c.k - abs(d - e), 0) / c.k; d = max(d, e) + h * h * c.k * 0.25; continue; } if (o > d + c.k) continue; d = smin(d, dChain(c, x, y, z), c.k); }
            return !set && spec.rib ? d - spec.rib(x, y, z) : d;
        };
        const weights = (x, y, z0) => {
            const z = abs(z0), W = new Float64Array(NAMES.length), side = z0 >= 0 ? 'R' : 'L'; let d = 1e9;
            for (const c of parts) {
                if (c.sub) continue; const e = dChain(c, x, y, z), s = hitSeg, t = hitT; d = smin(d, e, c.k); const m = mixed; if (m <= 0) continue;
                for (let i = 0; i < W.length; i++) W[i] *= 1 - m;
                const add = (w, f) => { for (const n in w) W[ID[n] ?? ID[n + side]] += w[n] * f * m; }; add(s.A.w, 1 - t); add(s.B.w, t);
            }
            return W;
        };
        return { dist, weights };
    }
    // Surface nets on the cells the surface crosses, each vertex then pulled onto the surface.
    function net(F, [x0, y0, z0, x1, y1, z1], h, keep) {
        const nx = ceil((x1 - x0) / h) + 1, ny = ceil((y1 - y0) / h) + 1, nz = ceil((z1 - z0) / h) + 1, V = new Float32Array(nx * ny * nz).fill(9), I = (i, j, k) => (k * ny + j) * nx + i, Q = 6;
        for (let k = 0; k < nz; k += Q) for (let j = 0; j < ny; j += Q) for (let i = 0; i < nx; i += Q) {
            const c = F.dist(x0 + (i + Q / 2) * h, y0 + (j + Q / 2) * h, z0 + (k + Q / 2) * h); if (abs(c) > Q * h * 1.5) { if (c < 0) for (let c3 = k; c3 < min(nz, k + Q); c3++) for (let b = j; b < min(ny, j + Q); b++) for (let a = i; a < min(nx, i + Q); a++) V[I(a, b, c3)] = -9; continue; }
            for (let c3 = k; c3 < min(nz, k + Q); c3++) for (let b = j; b < min(ny, j + Q); b++) for (let a = i; a < min(nx, i + Q); a++) V[I(a, b, c3)] = F.dist(x0 + a * h, y0 + b * h, z0 + c3 * h);
        }
        const id = new Int32Array(nx * ny * nz).fill(-1), P = [], T = [];
        for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
            let sx = 0, sy = 0, sz = 0, n = 0, neg = 0; const v = []; for (let c = 0; c < 8; c++) { const q = V[I(i + (c & 1), j + ((c >> 1) & 1), k + (c >> 2))]; v.push(q); if (q < 0) neg++; }
            if (!neg || neg === 8) continue;
            for (const [a, b] of [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]]) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += lerp(a & 1, b & 1, t); sy += lerp((a >> 1) & 1, (b >> 1) & 1, t); sz += lerp(a >> 2, b >> 2, t); n++; }
            id[I(i, j, k)] = P.length / 3; P.push(x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, z0 + (k + sz / n) * h);
        }
        const quad = (a, b, c, d, f) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (keep) { const m = [0, 1, 2].map((q) => (P[a * 3 + q] + P[c * 3 + q]) / 2); if (!keep(...m)) return; } if (f) T.push(a, b, c, a, c, d); else T.push(a, c, b, a, d, c); };
        for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
            const v = V[I(i, j, k)] < 0; if (v !== V[I(i + 1, j, k)] < 0) quad(id[I(i, j - 1, k - 1)], id[I(i, j, k - 1)], id[I(i, j, k)], id[I(i, j - 1, k)], v);
            if (v !== V[I(i, j + 1, k)] < 0) quad(id[I(i - 1, j, k - 1)], id[I(i - 1, j, k)], id[I(i, j, k)], id[I(i, j, k - 1)], v); if (v !== V[I(i, j, k + 1)] < 0) quad(id[I(i - 1, j - 1, k)], id[I(i, j - 1, k)], id[I(i, j, k)], id[I(i - 1, j, k)], v);
        }
        // keep only the points somebody uses
        const used = new Int32Array(P.length / 3).fill(-1), p2 = [], t2 = T.map((v) => { if (used[v] < 0) { used[v] = p2.length / 3; p2.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } return used[v]; });
        const e = 0.25, grad = (x, y, z) => { const g = [F.dist(x + e, y, z) - F.dist(x - e, y, z), F.dist(x, y + e, z) - F.dist(x, y - e, z), F.dist(x, y, z + e) - F.dist(x, y, z - e)], l = hypot(...g) || 1; return [g[0] / l, g[1] / l, g[2] / l, l / (2 * e)]; };
        for (let i = 0; i < p2.length; i += 3) { for (let q = 0; q < 2; q++) { const g = grad(p2[i], p2[i + 1], p2[i + 2]), d = clamp(F.dist(p2[i], p2[i + 1], p2[i + 2]) / max(0.4, g[3]), -h, h); p2[i] -= g[0] * d; p2[i + 1] -= g[1] * d; p2[i + 2] -= g[2] * d; } }
        return { p: p2, t: t2 };
    }
    // The hand that rounds off what the pieces left: smooth without shrinking (Taubin), then normals.
    function soften(p, t, times, free) {
        const n = p.length / 3, L = Array.from({ length: n }, () => new Set()), E = new Map(), key = (a, b) => (a < b ? a * n + b : b * n + a);
        for (let i = 0; i < t.length; i += 3) for (let e = 0; e < 3; e++) { const a = t[i + e], b = t[i + (e + 1) % 3]; L[a].add(b); L[b].add(a); E.set(key(a, b), (E.get(key(a, b)) ?? 0) + 1); }
        const fix = new Uint8Array(n); for (const [k, c] of E) if (c === 1) { fix[Math.floor(k / n)] = 1; fix[k % n] = 1; }
        const A = L.map((q) => [...q]); let P = Float64Array.from(p);
        for (let it = 0; it < times * 2; it++) { const f = it % 2 ? -0.53 : 0.5, Q = P.slice(); for (let i = 0; i < n; i++) { if (fix[i] || !A[i].length) continue; const m = free ? free(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]) : 1; if (it >= times * 2 * m) continue; let x = 0, y = 0, z = 0; for (const j of A[i]) { x += P[j * 3]; y += P[j * 3 + 1]; z += P[j * 3 + 2]; } const c = A[i].length; Q[i * 3] += f * (x / c - P[i * 3]); Q[i * 3 + 1] += f * (y / c - P[i * 3 + 1]); Q[i * 3 + 2] += f * (z / c - P[i * 3 + 2]); } P = Q; }
        const N = new Float64Array(n * 3); for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i] * 3, t[i + 1] * 3, t[i + 2] * 3], ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (const q of [a, b, c]) { N[q] += X; N[q + 1] += Y; N[q + 2] += Z; } }
        for (let i = 0; i < n * 3; i += 3) { const l = hypot(N[i], N[i + 1], N[i + 2]) || 1; N[i] /= l; N[i + 1] /= l; N[i + 2] /= l; }
        return { p: P, n: N, t };
    }
    // An ear: a leaf folded along its middle, open in front. Two bones: its root and its tip.
    function ear(spec, side) {
        const E = spec.ear, H = spec.H, b = H(...E.base), t = H(...E.tip), ax = t.map((v, i) => v - b[i]), L = hypot(...ax), u = ax.map((v) => v / L), HK = spec.HK, p = [], n = [], tr = [], w = [], NS = 26, NT = 16;
        const f0 = [cos(spec.HR), sin(spec.HR), 0.55], dot = f0[0] * u[0] + f0[1] * u[1] + f0[2] * u[2], f1 = f0.map((v, i) => v - u[i] * dot), fl = hypot(...f1), f = f1.map((v) => v / fl), s = [u[1] * f[2] - u[2] * f[1], u[2] * f[0] - u[0] * f[2], u[0] * f[1] - u[1] * f[0]];
        const at = (i, j) => {
            const v = i / NS, q = j / NT * 2 - 1, dip = -0.2 * (1 - smooth(0, 0.26, v)), wd = E.width * HK * (v < 0.42 ? lerp(0.74, 1, sin(v / 0.42 * 1.5708)) : cos((v - 0.42) / 0.58 * 1.5708) ** 0.72), a = q * lerp(2.05, 0.95, smooth(0, 0.75, v)), r = wd / 1.15;
            const cx = r * sin(a), cy = r * (1 - cos(a)) * 0.95 - 0.12 * r, l = (v + dip) * L;
            return [0, 1, 2].map((k) => b[k] + u[k] * l + s[k] * cx + f[k] * cy);
        };
        for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) {
            const P = at(i, j), A = at(min(NS, i + 0.5), j), B = at(max(0, i - 0.5), j), C = at(i, min(NT, j + 0.5)), D = at(i, max(0, j - 0.5)), du = A.map((v, k) => v - B[k]), dv = C.map((v, k) => v - D[k]), nn = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], l = hypot(...nn) || 1;
            p.push(P[0], P[1], P[2] * side); n.push(nn[0] / l, nn[1] / l, nn[2] / l * side); const v = i / NS, W = new Float64Array(NAMES.length), S = side > 0 ? 'R' : 'L', h = smooth(0.0, 0.16, v), e2 = smooth(0.24, 0.74, v); W[ID.head] = 1 - h; W[ID['ear1' + S]] = h * (1 - e2); W[ID['ear2' + S]] = h * e2; w.push(W);
        }
        for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const a = i * (NT + 1) + j; tr.push(a, a + 1, a + NT + 2, a, a + NT + 2, a + NT + 1); }
        return { p, n, t: tr, w };
    }
    // The whole skin: one list of points with four bones each, and pieces (skin, jaw, ears).
    function skin(spec, res = 1) {
        const F = field(spec), J = field(spec, spec.jaw), out = { p: [], n: [], t: [], bi: [], bw: [], piece: [] }, inside = (b, m) => (x, y, z) => x > b[0] + m && x < b[3] - m && y > b[1] + m && y < b[4] - m && z > b[2] && z < b[5], fine = Object.values(spec.fine), ins = fine.map((b) => inside(b, 3.4));
        const put = (m, piece, W, times, free) => {
            if (times !== undefined) m = { ...soften(m.p, m.t, times, free) }; const o = out.p.length / 3; for (const v of m.p) out.p.push(v); for (const v of m.n) out.n.push(v); for (const v of m.t) out.t.push(v + o);
            for (let i = 0; i < m.p.length / 3; i++) { const w = m.w ? m.w[i] : W(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]), q = [...w].map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = q.reduce((a, v) => a + v[0], 0) || 1; for (const [v, j] of q) { out.bi.push(j); out.bw.push(v / s); } out.piece.push(piece); }
        };
        const b = spec.box; put(net(F, [...b[0], ...b[1]], 1.5 * res, (x, y, z) => !ins.some((f) => f(x, y, z))), 0, F.weights, 20);
        for (const [k, f] of Object.entries(spec.fine)) put(net(F, f, 0.7 * res, inside(f, 1.0)), 0, F.weights, k === 'head' ? 12 : 5, k === 'head' ? spec.sharp : null);
        { const q = spec.fine.head; put(net(J, q, 0.7 * res), 1, J.weights, 12); }
        // the mouth's own pieces: 3 the dark, 4 the tongue, 5 the fangs
        { const q = spec.fine.head, box = [q[0], 178, -8, 356, 212, 8], jaw = (y) => { const W = new Float64Array(NAMES.length); W[ID.jaw] = y; W[ID.head] = 1 - y; return W; }, hy = (x, y) => (-(y - spec.HO[1]) * cos(spec.HR) + (x - spec.HO[0]) * sin(spec.HR)) / spec.HK;
            Object.values(spec.inner ?? {}).forEach((v, i) => { const Q = field(spec, v.parts); put(net(Q, box, (i === 2 ? 0.45 : 0.9) * min(1.5, res)), 3 + i, v.split ? (x, y) => jaw(smooth(v.split - 3, v.split + 3, hy(x, y))) : Q.weights, i === 2 ? 0 : 4); }); }
        put(ear(spec, 1), 2); put(ear(spec, -1), 2);
        // smooth the weights over the skin, so a joint bends like flesh and not like a hinge
        const n = out.p.length / 3, m = NAMES.length; let W = new Float32Array(n * m); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) W[i * m + out.bi[i * 4 + q]] += out.bw[i * 4 + q];
        const T = out.t; for (let it = 0; it < 7; it++) { const S = new Float32Array(n * m), C = new Float32Array(n); for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = T[t + e], b2 = T[t + (e + 1) % 3]; C[a]++; C[b2]++; for (let q = 0; q < m; q++) { S[a * m + q] += W[b2 * m + q]; S[b2 * m + q] += W[a * m + q]; } } for (let i = 0; i < n; i++) if (C[i] && out.piece[i] === 0) for (let q = 0; q < m; q++) W[i * m + q] = 0.45 * W[i * m + q] + 0.55 * S[i * m + q] / C[i]; }
        for (let i = 0; i < n; i++) { const q = []; for (let j = 0; j < m; j++) if (W[i * m + j] > 1e-4) q.push([W[i * m + j], j]); q.sort((a, c) => c[0] - a[0]); const s = q.slice(0, 4).reduce((a, v) => a + v[0], 0) || 1; for (let e = 0; e < 4; e++) { out.bi[i * 4 + e] = q[e]?.[1] ?? 0; out.bw[i * 4 + e] = (q[e]?.[0] ?? 0) / s; } }
        return { spec, p: Float32Array.from(out.p), n: Float32Array.from(out.n), t: Uint32Array.from(out.t), bi: Uint8Array.from(out.bi), bw: Float32Array.from(out.bw), piece: Uint8Array.from(out.piece) };
    }
    // Any solid from a distance function, in whatever unit: box [x0, y0, z0, x1, y1, z1], h the size of a cell in that unit.
    function solid(dist, bx, h, times = 2) {
        const k = 1.25 / h, m = net({ dist: (x, y, z) => dist(x / k, y / k, z / k) * k }, bx.map((v) => v * k), 1.25), s = soften(m.p, m.t, times); return { p: Array.from(s.p, (v) => v / k), n: Array.from(s.n), t: s.t };
    }
    return { greyhound, puppy, solid, net, soften, skin, field, chain, NAMES, ID, SIDE, SPINE, clamp, lerp, smooth };
})();
