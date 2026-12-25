// The body of a dog: a skeleton, the muscles on it as one implicit surface, and the skin (a
// mesh with bone weights) taken from that surface once. Everything a paint needs afterwards
// (its form from any side, under any perspective, in any pose) comes from this one body.
//
// Rest pose: she stands, facing +x; y up from the ground; +z is the side we see when she
// faces right. Units are the drawings' (galga.js): withers at about 175.
// Runs in the page and in node (tools/rig-*.mjs).
const Body = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos, atan2, exp, PI } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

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
        for (let i = 0; i < n - 1; i++) { const A = st[max(0, i - 1)], B = st[i], C = st[i + 1], D = st[min(n - 1, i + 2)], m = clamp(ceil(hypot(...C.p.map((v, j) => v - B.p[j])) / 1.5), 2, 16);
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

    // ---- the head -----------------------------------------------------------------------
    // Sculpted in its own units (100 from occiput to nose tip, y down, z outwards; one unit = 2.5 mm), with the mouth OPEN by TH, so that
    // lips, gums and the corner of the mouth are one skin; skin() closes it afterwards, each point by its share of the jaw.
    // Base: sections across the length of the skull (rounded trapezoids); on it the bones and muscles that a sighthound's fine skin shows.
    const Skull = (() => {
        const TH = 0.44, PV = [26, 30], EYE = { at: [46.2, 1.3, 12.2], n: [0.76, 0.07, 0.646], r: 5.2 };   // the jaw's hinge; the eye: the middle of the cornea, where it looks (forwards, up, out), the ball's radius
        { const l = hypot(...EYE.n); EYE.n = EYE.n.map((v) => v / l); EYE.c = [EYE.at[0] - EYE.n[0] * EYE.r, EYE.at[1] + EYE.n[1] * EYE.r, EYE.at[2] - EYE.n[2] * EYE.r]; }
        const mn = (a, b, k) => { const h = max(k - abs(a - b), 0) / k; return min(a, b) - h * h * k * 0.25; }, mx = (a, b, k) => -mn(-a, -b, k);
        const ell = (x, y, z, cx, cy, cz, a, b, c) => { const p = (x - cx) / a, q = (y - cy) / b, r = (z - cz) / c, k0 = sqrt(p * p + q * q + r * r), k1 = sqrt((p / a) ** 2 + (q / b) ** 2 + (r / c) ** 2); return k1 < 1e-6 ? -min(a, b, c) : k0 * (k0 - 1) / k1; };
        const cap = (x, y, z, a, b) => { const d0 = b[0] - a[0], d1 = b[1] - a[1], d2 = b[2] - a[2], t = clamp(((x - a[0]) * d0 + (y - a[1]) * d1 + (z - a[2]) * d2) / (d0 * d0 + d1 * d1 + d2 * d2)); return hypot(x - a[0] - d0 * t, y - a[1] - d1 * t, z - a[2] - d2 * t) - a[3] - (b[3] - a[3]) * t; };
        const path = (x, y, z, P) => { let d = 1e9; for (let i = 0; i < P.length - 1; i++) d = min(d, cap(x, y, z, P[i], P[i + 1])); return d; };
        // a table of columns over x, on a smooth curve through its rows
        const table = (rows) => { const n = rows.length, N = 320, X0 = rows[0][0], X1 = rows[n - 1][0], m = rows[0].length, T = [], sl = rows.map((r, i) => r.map((v, j) => { if (!j) return 0; const a = rows[max(0, i - 1)], b = rows[min(n - 1, i + 1)], d0 = i ? (v - a[j]) / (r[0] - a[0]) : null, d1 = i < n - 1 ? (b[j] - v) / (b[0] - r[0]) : null; return d0 === null ? d1 : d1 === null ? d0 : d0 * d1 <= 0 ? 0 : 2 * d0 * d1 / (d0 + d1); }));
            for (let q = 0; q <= N; q++) { const x = lerp(X0, X1, q / N); let i = 0; while (i < n - 2 && x > rows[i + 1][0]) i++; const h = rows[i + 1][0] - rows[i][0], t = (x - rows[i][0]) / h, t2 = t * t, t3 = t2 * t; for (let j = 1; j < m; j++) T.push((2 * t3 - 3 * t2 + 1) * rows[i][j] + (t3 - 2 * t2 + t) * h * sl[i][j] + (-2 * t3 + 3 * t2) * rows[i + 1][j] + (t3 - t2) * h * sl[i + 1][j]); }
            return (x, j) => { const u = clamp((x - X0) / (X1 - X0)) * N, i = min(N - 1, u | 0), t = u - i, a = i * (m - 1) + j - 1; return T[a] + (T[a + m - 1] - T[a]) * t; }; };
        // a section: a trapezoid with round corners (top, bottom, half widths near the top and near the bottom, radii of the corners)
        const sect = (y, z, top, bot, wt, wb, r) => { const he = (bot - top) / 2 - r, py = (top + bot) / 2 - y, px = z, r2 = max(0.01, wt - r), r1 = max(0.01, wb - r), cax = px - min(px, py < 0 ? r1 : r2), cay = abs(py) - he, kx = r2 - r1, ky = 2 * he, t = clamp(((r2 - px) * kx + (he - py) * ky) / (kx * kx + ky * ky)), cbx = px - r2 + kx * t, cby = py - he + ky * t, s = cbx < 0 && cay < 0 ? -1 : 1; return s * sqrt(min(cax * cax + cay * cay, cbx * cbx + cby * cby)) - r; };
        // x, top, bottom, half width above, half width below, corner
        const UP = table([[-13, 4, 24, 5, 5, 4.6], [-9, -5, 36, 8.6, 8, 7], [0, -12.6, 40.4, 12.6, 10.6, 9], [9, -16.4, 41.2, 14.6, 11.2, 10], [18, -18.2, 40.4, 15.2, 10.8, 10.4], [28, -17.9, 40, 14.8, 10.8, 9.8], [37, -14.8, 40, 12.8, 10.9, 7.8], [44, -10.6, 40, 10.6, 10.8, 6], [51, -6, 40, 8.4, 10.2, 5], [60, -1, 40, 6.2, 9.8, 4.2], [70, 4.2, 40, 5.8, 9.6, 4], [80, 9.2, 40, 5.7, 9.2, 3.9], [87, 12.8, 40, 5.4, 8.4, 3.8], [93, 15.8, 39, 4.8, 6.6, 3.4], [98, 18.6, 38, 3.8, 4.6, 2.8]]);
        // the upper lip's lower edge; the palate; the lower jaw's sections; the floor of the mouth
        const LIP = table([[30, 33.4], [46, 34.2], [53, 35.9], [60, 36.2], [70, 35.7], [80, 35.1], [86, 34.4], [90, 33.2], [94, 31.6], [98, 29.6]]);
        const JAW = table([[12, 31, 42.6, 8, 8, 4], [20, 30.4, 43.6, 9.2, 7.8, 4], [30, 30.6, 43.4, 9.4, 7.2, 3.8], [44, 31.6, 42.8, 8.8, 6.4, 3.4], [56, 32.8, 42.6, 8, 5.8, 3], [70, 33, 42.2, 7.3, 5.1, 2.8], [80, 32.2, 41.4, 6.4, 4.4, 2.6], [86, 31, 39.8, 5.2, 3.6, 2.4], [90, 29.8, 37.8, 4, 2.6, 1.9], [92.6, 29.2, 35.6, 2.8, 1.6, 1.3]]);
        const turn = (x, y, a) => { const c = cos(a), s = sin(a), u = x - PV[0], v = y - PV[1]; return [PV[0] + u * c - v * s, PV[1] + u * s + v * c]; };   // + opens (the chin goes down)
        const wbAt = (x) => UP(x, 4), A0 = 0.2;   // A0: the lips' line seen from the hinge, closed
        // the nose: leather block, its nostril (an opening in front, a slit that curls out and back), the furrow down to the lip
        const HOLE = [[99.6, 20.9, 2.7, 1.5], [96.6, 20.4, 3.1, 1.25]], SLIT = [[99.4, 21.8, 3.6, 1.05], [97.6, 23.4, 5, 0.95], [95.2, 23.8, 6.2, 0.8], [93, 23, 6.9, 0.5]];
        const nostril = (x, y, z) => min(path(x, y, z, HOLE), path(x, y, z, SLIT));
        const wallU = (x, y, z) => sect(y, z, UP(x, 1), UP(x, 2), UP(x, 3), UP(x, 4), UP(x, 5)), wallL = (x, y, z) => sect(y, z, JAW(x, 1), JAW(x, 2), JAW(x, 3), JAW(x, 4), JAW(x, 5));
        function upper(x, y, z) {
            let d = wallU(x, y, z); d = mx(d, -12.6 - x, 5); d = mx(d, x - 97, 3.4);
            d = mn(d, ell(x, y, z, 15, -4.6, 8.4, 17.5, 11.4, 8.4), 5);                                                    // the temporal muscle: a swell each side of the furrow
            d = mn(d, ell(x, y, z, -6.5, -1.5, 0, 5.4, 5.2, 4.6), 5);                                                       // the occiput's knob
            d = mn(d, path(x, y, z, [[56, 10, 7, 1], [47, 11, 9.9, 1.6], [39, 11.6, 13, 1.9], [30, 11.4, 15.2, 2], [18, 9.4, 15.5, 2.1], [8, 6, 13, 2]]), 7);   // the cheekbone's arch, from under the eye to the ear
            d = mn(d, ell(x, y, z, 27, 18.5, 8.8, 23, 14, 6.6), 7);                                                        // the masseter
            d = mn(d, path(x, y, z, [[33, -10.4, 10, 2.2], [40, -8.6, 10.2, 2.3], [47, -4.8, 8.8, 1.8]]), 4.6);          // the brow
            d = mn(d, ell(x, y, z, 10, -9, 11.6, 6, 6, 4.2), 5);                                                         // where the ear is rooted
            d = mx(d, -ell(x, y, z, 33, 0.5, 22.1, 8.6, 6.8, 5.2), 6);                                                      // the hollow behind the eye
            d = mx(d, -ell(x, y, z, 73, 15.0, 19.1, 19, 9.4, 5.6), 11);                                                      // the hollow in front of the cheekbone
            d = mn(d, ell(x, y, z, 84, 25.8, 4.9, 10.5, 7, 4.7), 6);                                                     // the whiskers' pad
            d = mn(d, ell(x, y, z, 54, 33, 8.7, 8, 4, 1.7), 5);                                                   // the flew at the corner
            { const e = hypot(x - EYE.c[0], y - EYE.c[1], z - EYE.c[2]) - EYE.r - 0.55; d = mn(d, e, 3.4); }                // the ball under its lids
            d = mx(d, -cap(x, y, z, [52.2, 4.1, 11.4, 0.7], [58, 6.4, 10.6, 0.3]), 1.8);                                    // the furrow from the eye's inner corner
            d = mx(d, -cap(x, y, z, [14, -21.2, 0, 1.9], [40, -16.2, 0, 1.7]), 6);                                          // the furrow of the forehead
            d = mn(d, ell(x, y, z, 95, 20.9, 0, 5.8, 6.3, 6.1), 1.6); d = mn(d, ell(x, y, z, 95.6, 22, 4.2, 4.3, 3.4, 2.9), 1);   // the nose and its wings
            d = mx(d, -nostril(x, y, z), 1.2); d = mx(d, -cap(x, y, z, [101.2, 22.5, 0, 0.45], [97.6, 29.4, 0, 0.45]), 0.7);
            return mx(d, y - LIP(x, 1) - 0.6 * smooth(52, 40, x) * 20, 1.1);
        }
        function lower(x, y, z) { let d = wallL(x, y, z); d = mx(d, 13 - x, 4); d = mx(d, x - 92.2, 2.4); d = mn(d, ell(x, y, z, 87, 36.6, 0, 4.4, 3.6, 3.7), 2); return d; }
        // how far inside the mouth: < 0 where there is only air between the jaws
        const angle = (x, y) => atan2(y - PV[1], x - PV[0]);
        function mouth(x, y, z) {
            const f = angle(x, y), r = hypot(x - PV[0], y - PV[1]), mid = A0 + TH / 2 + 0.02, q = turn(x, y, -TH);
            const u = max(26.6 - 0.6 * smooth(6, 0, z) - y, wallU(x, y, z) + 1.5, 37 - x, x - 93.6 + max(0, z - 3) * 0.5), l = max(q[1] - lerp(37.6, 35.4, smooth(60, 86, q[0])), wallL(q[0], max(q[1], 37), z) + 1.3, 36 - q[0], q[0] - 88 + max(0, z - 2) * 0.4);
            return min(max(u, (f - mid) * r), max(l, (mid - f) * r));
        }
        // where on the lips a point is: 0 on their edge, + up (or down) their outer face, − inside the mouth
        function lip(x, y, z) { const f = angle(x, y), q = turn(x, y, -TH), up = f < A0 + TH / 2 + 0.02, e = abs(up ? LIP(x, 1) - y : q[1] - JAW(q[0], 1)), m = mouth(x, y, z); return m < 0.7 ? -max(0.1, e) : e + 1.4 * max(0, 21 - hypot(x - PV[0], y - PV[1])); }
        function dist(x, y, z) { // the whole head in its open pose, z ≥ 0
            const q = turn(x, y, -TH), a = upper(x, y, z), b = lower(q[0], q[1], z), f = angle(x, y), r = hypot(x - PV[0], y - PV[1]), v = clamp((f - A0) / TH);
            // the cheek between the jaws: its free edge is the corner of the lips, drawn back in the middle
            const web = max(r - 21.6 + 2.4 * sin(v * PI), z - lerp(wbAt(min(x, 50)), 8.8, v) + 0.2 + 1.2 * sin(v * PI) * smooth(12, 21, r), (A0 - 0.12 - f) * r, (f - A0 - TH - 0.12) * r);
            let d = mn(mn(a, b, lerp(9, 0.4, smooth(38, 47, x))), web, 1.4); return mx(d, -mouth(x, y, z), 0.5);
        }
        // the jaw's share of a point of the open sculpture
        function share(x, y, z) {
            const f = angle(x, y), r = hypot(x - PV[0], y - PV[1]); if (r > 22.6) { const q = turn(x, y, -TH); return f < A0 - 0.1 ? 0 : f > A0 + TH + 0.1 ? 1 : upper(x, y, z) < lower(q[0], q[1], z) ? 0 : 1; }
            const g = f < -PI / 2 ? f + PI * 2 : f, low = smooth(2.5, 1.0, g), side = smooth(A0 - 0.02, A0 + TH + 0.02, g); return min(low, side) * smooth(0, 9, r);
        }
        return { TH, PV, EYE, dist, share, mouth, lip, upper, lower, LIP: (x) => LIP(x, 1), nostril, turn, HOLE, SLIT, UP, JAW, ell, cap, path, mn, mx };
    })();

    // The feet, as they are cut and as they are painted: [across, forward, how thick] of each toe
    const PAW = { T: [[-4.9, -2.6, 0.86], [-1.68, 0.7, 1], [1.68, 0.7, 1], [4.9, -2.6, 0.86]], fore: [269, 191, 10, 0], hind: [116, 191, 11.5, 1.6] };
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
        const trunk = loft([[99, 52, 66, 5], [104, 43, 74, 8.6], [111, 38, 80, 11.4], [119, 33.6, 83, 14.2], [132, 28.6, 84, 17], [150, 24, 80.5, 17], [168, 21.4, 78, 15.5], [185, 21.6, 82.5, 16.5], [200, 23, 91.5, 18.8], [215, 24.6, 100, 20.8], [230, 25, 105.8, 21.8], [246, 25, 108, 21.4], [260, 28, 107.6, 20.4], [272, 35, 99.5, 17.2], [281, 44, 90, 12.8], [287.5, 53, 80.5, 9], [291, 61, 74.5, 5.6]].map((r) => [...r, 0.2, 0.34]), { origin: [0, 200], w: trunkW });
        const neck = chain([st(256, 52, 0, 25, 18.5, 'chest'), st(266, 40, 0, 25, 17.4, { chest: 0.7, neck1: 0.3 }), st(277, 25.5, 0, 22, 14.4, 'neck1'), st(286, 11, 0, 18.4, 11.4, { neck1: 0.6, neck2: 0.4 }), st(294, -2, 0, 16, 10.6, 'neck2'), st(301, -13, 0, 14, 10.2, { neck2: 0.55, head: 0.45 }), st(306, -20, 0, 12.4, 10, 'head')], { k: 15, keel: 0.18, crown: 0.26 });
        // the head (Skull), in the body's units; its weights: how much of a point is the jaw's
        const headC = (() => { const c0 = cos(HR), s0 = sin(HR), Q = (x, y, a) => ({ p: H(x, y), a, b: a }); return { k: 6, sub: 0, segs: [{ A: Q(14, 14, 20), B: Q(60, 20, 14) }, { A: Q(60, 20, 14), B: Q(90, 44, 14) }], loft(px, py, pz) { const dx = (px - HO[0]) / HK, dy = (py - HO[1]) / HK, x = dx * c0 + dy * s0, y = dx * s0 - dy * c0, z = pz / HK, d = Skull.dist(x, y, z); if (d < 9) { const w = Skull.share(x, y, z); hitSeg = { A: { w: { head: 1 - w, jaw: w } }, B: { w: {} } }; } else hitSeg = { A: { w: { head: 1 } }, B: { w: {} } }; hitT = 0; return d * HK; } }; })();
        // what one side has, at z > 0
        const paw = (x, y, z, bone, long) => {
            // a hare's foot: four long toes side by side, each arched over its knuckle, the middle two further out; a claw comes out of each; pads under them
            const T = PAW.T, fore = bone === 'fpaw';
            return [
                chain([st(x - 3.6, y - 2.4, z, 5.4, 5.3, bone), st(x + 2.6, y - 0.4, z, 5, 6.2, bone)], { k: 4 }),
                chain([st(x - 4.6, y + 1.4, z, 3.4, 3.6, bone), st(x - 1.6, y + 5, z, 3.7, 4.1, bone), st(x + 2.8, y + 5.2, z, 3.3, 3.8, bone)], { k: 4 }),   // the heart-shaped pad
                ...T.map(([dz, dx, m]) => chain([st(x + 1.6 + dx * 0.6, y - 1.5, z + dz * 0.84, 4.2 * m, 2.35, bone), st(x + 7.6 + dx + long * 0.6, y - 0.9, z + dz * 1.0, 4.5 * m, 2.35, bone), st(x + 11.8 + dx + long, y + 2, z + dz * 1.1, 3.6 * m, 2.1, bone), st(x + 14.4 + dx + long, y + 5, z + dz * 1.14, 2.9 * m, 1.95, bone)], { k: 1 })),
                ...T.map(([dz, dx]) => chain([st(x + 10.6 + dx + long, y + 5.9, z + dz * 1.08, 2.7, 1.75, bone), st(x + 13 + dx + long, y + 6.4, z + dz * 1.12, 2.4, 1.6, bone)], { k: 1.2 })),   // its own pad
                ...T.map(([dz, dx]) => chain([st(x + 15.8 + dx + long, y + 3.9, z + dz * 1.14, 1.35, 0.95, bone), st(x + 18 + dx + long, y + 5.3, z + dz * 1.15, 1, 0.72, bone), st(x + 19.6 + dx + long, y + 7.7, z + dz * 1.15, 0.42, 0.36, bone)], { k: 0.4 })),
                // high on the inside of the foreleg, the fifth toe
                ...(fore ? [chain([st(x - 4.6, y - 14.5, z - 4.6, 2, 1.7, 'mcp'), st(x - 1.6, y - 8.6, z - 5.7, 1.5, 1.25, 'mcp')], { k: 1.4 }), chain([st(x - 0.8, y - 7.4, z - 5.9, 0.8, 0.62, 'mcp'), st(x + 0.6, y - 4.8, z - 5.9, 0.36, 0.3, 'mcp')], { k: 0.3 })] : []),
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
            chain([st(277, 58, 4, 13, 8, { chest: 0.8, neck1: 0.2 }), st(277.6, 73, 4.4, 12.4, 7.4, 'chest'), st(265, 90, 5, 11, 7.6, 'chest')], { k: 11 }),
            // the shoulder blade under the skin, the upper arm, the forearm, the wrist
            chain([st(251, 37, 10.6, 9, 5.4, 'scap'), st(264, 52, 12.6, 12.6, 6.6, 'scap'), st(277, 67, 13, 12.4, 7, 'scap'), st(287, 77, 12.4, 10, 6.8, { scap: 0.5, hum: 0.5 })], { k: 10 }),
            chain([st(243, 62, 13, 9, 5, { scap: 0.6, hum: 0.4 }), st(248, 80, 14.4, 11.6, 6.4, { scap: 0.25, hum: 0.75 }), st(254, 96, 14, 10, 6.6, { hum: 0.8, rad: 0.2 })], { k: 11 }),
            chain([st(286, 77, 12.8, 9.4, 6.7, { scap: 0.4, hum: 0.6 }), st(272.6, 89, 13.6, 9.4, 6.9, 'hum'), st(261, 101, 13.4, 9.4, 6.7, { hum: 0.6, rad: 0.4 })], { k: 8 }),
            chain([st(253.4, 102, 13, 5.6, 4.4, { hum: 0.35, rad: 0.65 }), st(258.6, 107, 13, 10.6, 6.2, { hum: 0.3, rad: 0.7 }), st(261.6, 118, 12.6, 9.6, 6, 'rad'), st(264, 132, 12, 7.3, 5.2, 'rad'), st(265.4, 148, 11.2, 5.9, 4.6, 'rad'), st(266, 160, 10.8, 5.6, 4.6, 'rad'), st(266, 167, 10.5, 6.2, 5.1, { rad: 0.5, mcp: 0.5 }), st(266.6, 175, 10.3, 5.4, 4.7, 'mcp'), st(268, 188, 10, 5.3, 5, { mcp: 0.5, fpaw: 0.5 })], { k: 6 }),
            chain([st(260.6, 172, 10.5, 2, 2.4, { rad: 0.4, mcp: 0.6 }), st(260.4, 175, 10.5, 1.5, 2, 'mcp')], { k: 2 }),   // the stopper pad
            ...paw(269, 191, 10, 'fpaw', 0),
        ];
        const tail = chain([st(109, 47, 0, 6.6, 6, 'pelvis'), st(103, 53, 0, 5.4, 5, { pelvis: 0.4, tail1: 0.6 }), st(97, 60, 0, 4.6, 4.4, 'tail1'), st(91.5, 70, 0, 4.2, 4, { tail1: 0.5, tail2: 0.5 }), st(89, 82, 0, 3.9, 3.7, 'tail2'), st(88, 94, 0, 3.6, 3.4, { tail2: 0.5, tail3: 0.5 }), st(86.4, 105, 0, 3.3, 3.1, 'tail3'), st(83, 115, 0, 3, 2.8, { tail3: 0.5, tail4: 0.5 }), st(78, 125, 0, 2.7, 2.5, 'tail4'), st(72, 133, 0, 2.4, 2.2, { tail4: 0.5, tail5: 0.5 }), st(64.5, 140, 0, 1.9, 1.8, 'tail5'), st(58, 144, 0, 1.1, 1, 'tail5')], { k: 4 });
        const parts = [trunk, neck, headC, tail, ...legs];
        // what the bones and the muscles draw on the skin of the forehand (out +, in −): the blade's spine with a hollow on either side, its front edge against the neck,
        // the point of the shoulder, the furrow behind the upper arm; in front the breastbone's crest and the furrow between it and each shoulder
        const along = (x, v, a, b, c, d, r) => { const ux = c - a, uy = d - b, L = hypot(ux, uy), t = ((x - a) * ux + (v - b) * uy) / L, q = ((x - a) * uy - (v - b) * ux) / L; return exp(-((q / r) ** 2)) * smooth(-3, 4, t) * smooth(L + 3, L - 4, t); };
        const fore = (x, v, z) => { if (x < 238 || x > 300 || v < 26 || v > 106) return 0; const a = abs(z), side = smooth(6, 9.5, a); let h = 0;
            if (side > 0) h += side * (1.2 * along(x, v, 250, 36, 282, 71, 2) - 0.8 * along(x, v, 245, 42, 274, 74, 2.6) - 0.8 * along(x, v, 257, 32, 287, 66, 2.4) - along(x, v, 267, 30, 296, 66, 2.8) + 1 * exp(-(((x - 287) / 4.4) ** 2) - ((v - 77) / 5) ** 2) - 1.2 * along(x, v, 272, 77, 252, 92, 2.1));
            const front = smooth(270, 281, x) * smooth(52, 62, v) * smooth(102, 90, v); if (front > 0) h += front * (0.7 * exp(-((z / 2.2) ** 2)) - 0.95 * exp(-(((a - 6.4 - 1.4 * smooth(62, 84, v)) / 2.7) ** 2))); return h; };
        const rib = (x, y, z) => { const v = Y(y), q = (x + (v - 62) * 0.34 - 178) / 9.6, m = smooth(176, 192, x) * smooth(250, 232, x) * smooth(34, 50, v) * smooth(104, 88, v); return (m > 0 ? 0.2 * m * cos(q * 6.283) : 0) + fore(x, v, z); };
        return { name: 'greyhound', joints, H, HK, HR, HO, parts, rib, box: [[54, -2, -30], [358, 256, 30]],
            // what is meshed apart, finer: boxes [x0,y0,z0,x1,y1,z1]
            // each with its cell and how often it is smoothed
            fine: { head: { box: [292, 176, -20, 360, 246, 20], h: 0.42, soft: 3 }, hpaw: { box: [104, -2, -24, 142, 17, 24], h: 0.5, soft: 2 }, fpaw: { box: [256, -2, -24, 292, 17, 24], h: 0.5, soft: 2 } },
            ear: { base: [9, -10, 13], tip: [2, -60, 22], width: 12.5 }, eye: [45, 1.4], scale: 1 };
    }


    // ---- the puppy: the same skeleton, every bone grown differently ---------------------------
    // Each bone scales what it carries about its own joint; the joints move along. What is painted on the skin is still
    // looked up on the mother's body, so hood, saddle, toes and even the jacket come along.
    function puppy() {
        const A = greyhound(), J0 = A.joints, SC = { pelvis: [0.9, 1.02, 1.22], loin: [0.84, 1.08, 1.3], chest: [0.86, 1.0, 1.24], neck1: [0.84, 0.86, 1.2], neck2: [0.86, 0.84, 1.22], head: [1.42, 1.5, 1.52], jaw: [1.42, 1.5, 1.5], tail1: [0.8, 0.8, 1.2], tail2: [1.1, 0.72, 1.1], tail3: [1, 0.7, 1], tail4: [0.8, 0.7, 0.8], tail5: [0.66, 0.66, 0.66], scap: [0.95, 0.9, 1.2], hum: [1, 0.82, 1.25], rad: [1.34, 0.72, 1.36], mcp: [1.4, 0.74, 1.4], fpaw: [1.4, 1.36, 1.44], fem: [0.98, 0.82, 1.22], tib: [1.0, 0.74, 1.3], mtt: [1.3, 0.72, 1.36], hpaw: [1.36, 1.36, 1.44], ear1: [1.5, 1.35, 1.7], ear2: [1.5, 1.35, 1.7] };
        const U = 0.4, J = {}, base = (n) => n.replace(/[RL]$/, ''), get = (n) => J[n] ?? J[base(n)];
        for (const n of [...SPINE, ...SIDE]) { const [par, x, y, z] = J0[n]; if (!par) { J[n] = [null, x, y, z]; continue; } const p = J0[par], q = J[par], s = SC[par]; J[n] = [par, q[1] + (x - p[1]) * s[0], q[2] + (y - p[2]) * s[1], q[3] + (z - p[3]) * s[2]]; }
        // her child's head, in the head's units: a round skull, a deep stop, a short blunt muzzle, full cheeks; the eyes and the nose nearer to their grown size than the rest
        const E = Skull.EYE.c, near = (r, a, b) => smooth(b, a, r), young = (x, y, z) => {
            const az = abs(z), sg = z < 0 ? -1 : 1; { const r = hypot(x - E[0], y - E[1], az - E[2]), k = 1 + 0.3 * near(r, 6, 16); x = E[0] + (x - E[0]) * k; y = E[1] + (y - E[1]) * k; z = sg * (az + (az - E[2]) * (k - 1) * smooth(1, 6, az)); } { const r = hypot(x - 95, y - 22, z), k = 1 + 0.08 * near(r, 6, 13); x = 95 + (x - 95) * k; y = 22 + (y - 22) * k; z *= k; }
            const a = max(0, x - 44), top = smooth(16, -8, y), X = x < 44 ? x : 44 + a * lerp(1, 0.66, smooth(0, 14, a)), mu = smooth(50, 72, x); y -= 3.6 * top * exp(-(((x - 21) / 19) ** 2)); y += 1.8 * smooth(16, 0, y) * exp(-(((x - 60) / 9) ** 2)); y = 25 + (y - 25) * (1 + 0.1 * mu);
            return [X, y, z * (1 + 0.17 * exp(-(((x - 24) / 20) ** 2)) + 0.22 * mu)]; };
        const { HK, HR, HO } = A, ch = cos(HR), sh = sin(HR), short = ([x, y, z]) => { const X = (x - HO[0]) / HK, Y = (y - HO[1]) / HK, [a, b, c] = young(X * ch + Y * sh, X * sh - Y * ch, z / HK); return [HO[0] + (a * ch + b * sh) * HK, HO[1] + (a * sh - b * ch) * HK, c * HK]; };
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
    // An ear: a leaf of skin with two faces, a tube at its root that opens in front, folded over along a slanting crease (a rose ear). It is bent like
    // leather, not turned by bones: leaf(e, young) gives its points for a pose e = [back, fold, roll, turn, flick], in head units, right side:
    // back 0 up … 1 along the neck; fold 0 pricked … 1.6 its tip right over; roll outwards; turn + its opening forwards; flick + thrown out.
    const EAR = { NS: 34, NT: 20 };
    function leaf(e, young = 0) {
        const { NS, NT } = EAR, IN = [0.1, 0.45, -0.9], b = e[0] ?? 0, fo = e[1] ?? 0, fl = e[4] ?? 0, L = young ? 41 : 47, un = (v) => { const l = hypot(...v) || 1; return v.map((a) => a / l); }, dt = (a, c) => a[0] * c[0] + a[1] * c[1] + a[2] * c[2], cr = (a, c) => [a[1] * c[2] - a[2] * c[1], a[2] * c[0] - a[0] * c[2], a[0] * c[1] - a[1] * c[0]];
        const th = b * 1.62 - 0.1, O = [9 - 3.5 * b, -11.6 + 0.6 * b, 12.2 + 2.6 * b], D = un([-sin(th), -cos(th), 0.32 - 0.12 * b + (e[2] ?? 0) * 1.1 + fl * 0.5]), g0 = [lerp(0.82, 0.12, b), lerp(0.06, 0.22, b), lerp(0.58, 1, b)], k0 = dt(g0, D), gv = un(g0.map((v, i) => v - D[i] * k0)), sv = cr(D, gv), tn = -(e[3] ?? 0), g = gv.map((v, i) => v * cos(tn) + sv[i] * sin(tn)), s = cr(D, g);
        const phi = max(0, fo) * 1.5 * (1 - 0.22 * b) + fl * 0.5, rho = lerp(8, 2.4, smooth(0.2, 1.5, phi)), de = lerp(0.62, 0.5, b), cd = cos(de), sd = sin(de), w0 = (young ? 0.4 : 0.44) * L, flat = 0.72 * smooth(0.3, 1.4, phi);
        const wide = (v) => (young ? 1.06 : 1) * (v < 0.42 ? lerp(5.4, 11, sin(clamp((v + 0.16) / 0.58) * 1.5708)) : 11 * max(0, cos((v - 0.42) / 0.58 * 1.5708)) ** 0.72);
        const at = (v0, q) => { // v along (0 root … 1 tip), q across (−1 … 1)
            const v = v0 * 1.14 - 0.14, r0 = wide(v), A = lerp(2.2, lerp(0.62, 1.15, clamp(b)), smooth(-0.05, 0.62, v)), r = r0 / A, Y = v * L, X = r * sin(q * A) + 0.5 * sin(v * 11 + q) * abs(q) ** 3 * smooth(0.2, 0.5, v), c = Y * cd - X * sd; let Z = r * (1 - cos(q * A)) - r * 0.95 * (1 - smooth(0.05, 0.5, v)); Z *= 1 - flat * exp(-(((c - w0 - 3) / 9) ** 2));
            const o = Y * sd + X * cd; let cc = c, zz = Z; if (c > w0) { const t = c - w0, arc = phi * rho, a = t < arc ? t / rho : phi + 0.25 * smooth(0, 26, t - arc) * smooth(0.3, 1, phi), rest = max(0, t - arc), R = rho - min(Z, rho * 0.85); cc = w0 + R * sin(a) + rest * cos(a); zz = rho - R * cos(a) + rest * sin(a); }
            const y = cc * cd + o * sd, x = -cc * sd + o * cd; const k = 7.5 * smooth(0.1, -0.14, v) ** 1.4; return [0, 1, 2].map((i) => O[i] + D[i] * y + s[i] * x + g[i] * zz + IN[i] * k); };
        const N = (NS + 1) * (NT + 1), P = new Float32Array(N * 3), p = new Float32Array(N * 6), n = new Float32Array(N * 6), I = (i, j) => (i * (NT + 1) + j) * 3; for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) P.set(at(min(0.996, i / NS), j / NT * 2 - 1), I(i, j));
        for (let i = 0; i <= NS; i++) for (let j = 0; j <= NT; j++) { const a = I(min(NS, i + 1), j), c = I(max(0, i - 1), j), d = I(min(NS - 1, i), min(NT, j + 1)), f = I(min(NS - 1, i), max(0, j - 1)), k = I(i, j), du = [P[a] - P[c], P[a + 1] - P[c + 1], P[a + 2] - P[c + 2]], dv = [P[d] - P[f], P[d + 1] - P[f + 1], P[d + 2] - P[f + 2]], m = un(cr(du, dv)), v = i / NS, q = abs(j / NT * 2 - 1), rim = sqrt(max(0, 1 - max(q, v) ** 8)), t = (0.42 + 0.7 * smooth(0.45, 0.05, v)) * rim, edge = 0.75 * smooth(0.86, 1, max(q, v)), out = un([0, 1, 2].map((z) => dv[z] * (j * 2 > NT ? 1 : -1)));
            for (const sg of [1, -1]) { const h = k + (sg > 0 ? 0 : N * 3), nn = un(m.map((w, z) => w * sg * (1 - edge) + out[z] * edge)); for (let z = 0; z < 3; z++) { p[h + z] = P[k + z] + m[z] * t * sg; n[h + z] = nn[z]; } } }
        return { p, n };
    }
    function ear(spec, side) {
        const { NS, NT } = EAR, q = leaf([0.45, 0.9]), N = q.p.length / 3, H = spec.H, c = cos(spec.HR), s = sin(spec.HR), p = [], n = [], t = [], w = [], uv = [], S = side > 0 ? 'R' : 'L';
        for (let i = 0; i < N; i++) { const [x, y, z] = q.p.subarray(i * 3, i * 3 + 3), k = i % (N / 2), v = floor(k / (NT + 1)) / NS, a = k % (NT + 1) / NT * 2 - 1, nx = q.n[i * 3], ny = q.n[i * 3 + 1]; p.push(...H(x, y, z * side)); n.push(nx * c + ny * s, nx * s - ny * c, q.n[i * 3 + 2] * side); uv.push(v, (abs(a) < 0.004 ? 0.004 : a) * (i < N / 2 ? 1 : -1)); const W = new Float64Array(NAMES.length); W[ID.head] = 1 - smooth(0, 0.16, v); W[ID['ear1' + S]] = smooth(0, 0.16, v); w.push(W); }
        for (const o of [0, N / 2]) for (let i = 0; i < NS; i++) for (let j = 0; j < NT; j++) { const a = o + i * (NT + 1) + j, Q = [a, a + 1, a + NT + 2, a, a + NT + 2, a + NT + 1]; if ((o > 0) !== (side < 0)) for (let k = 0; k < 6; k += 3) [Q[k + 1], Q[k + 2]] = [Q[k + 2], Q[k + 1]]; t.push(...Q); }
        return { p, n, t, w, uv };   // uv: along; across (|q|; its sign: + the face inside, − the outside)
    }
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

    // ---- inside the mouth: gums and palate, teeth, a tongue (closed pose; each on its own bone) ---------------------
    const ARC = { up: through([[40, 7.4], [50, 7.5], [60, 7.2], [70, 6.9], [78, 6.5], [84, 6], [88.2, 5.2], [90.8, 3.8], [92.2, 2], [92.6, 0]]), low: through([[40, 6.4], [50, 6.2], [60, 5.9], [70, 5.4], [77, 4.9], [82.4, 4.3], [85.4, 3.4], [87, 2.2], [87.8, 1], [88, 0]]) };
    // a smooth line through points, evenly dense (no other file is needed for it: this one also runs in node)
    function through(P, m = 6) { const o = [], n = P.length, c = (a, b, d, e, t) => 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t); for (let i = 0; i < n - 1; i++) for (let k = 0; k < m; k++) o.push(P[0].map((_, j) => c(P[max(0, i - 1)][j], P[i][j], P[i + 1][j], P[min(n - 1, i + 2)][j], k / m))); o.push(P[n - 1]); return o; }
    const at2 = (A, x) => { for (let i = 0; i < A.length - 1; i++) if (A[i][0] <= x && A[i + 1][0] >= x) { const t = (x - A[i][0]) / (A[i + 1][0] - A[i][0] || 1); return lerp(A[i][1], A[i + 1][1], t); } return A[A.length - 1][1]; };
    function gums(spec) {
        const p = [], t = [], bone = [];
        for (const [arc, up] of [[ARC.up, 1], [ARC.low, 0]]) { const L = [...arc, ...arc.slice(0, -1).reverse().map(([x, z]) => [x, -z])], n = L.length, o = p.length / 3;
            // outwards from the crest: [out, height above (upper) or below (lower) the teeth's necks]
            const S = up ? [[1.15, -3.2], [1.1, -1.4], [0.75, -0.2], [0, 0.35], [-0.9, -0.4], [-2.2, -2.4], [-4, -3.4], [null, -3.9]] : [[0.6, 2.6], [0.7, 1.2], [0.55, 0.2], [0, -0.3], [-0.8, 0.3], [-1.7, 1.8], [-3, 2.8], [null, 3.1]], y0 = up ? 30.4 : 34;
            L.forEach(([x, z], i) => { const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const [d, h] of S) { const e = d === null ? [lerp(x, min(x, 84), 0.7), 0] : [x + nx * d, z + nz * d]; if (d !== null && e[1] * z < 0) e[1] = 0; const wv = d !== null && abs(d) < 0.8 ? 0.22 * sin(x * 1.9) : 0; const P = spec.H(e[0], y0 + h + wv * (up ? 1 : -1), e[1]); p.push(...P); bone.push(up ? 'head' : 'jaw'); } });
            const m = S.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = o + i * m + j, q = [a, a + 1, a + m + 1, a, a + m + 1, a + m]; t.push(...q); }
            { const k0 = t.length - (n - 1) * (m - 1) * 6; let v = 0; for (let k = k0; k < t.length; k += 3) { const [a, b, c] = [t[k] * 3, t[k + 1] * 3, t[k + 2] * 3]; v += (p[b + 2] - p[a + 2]) * (p[c] - p[a]) - (p[b] - p[a]) * (p[c + 2] - p[a + 2]); } if (up ? v > 0 : v < 0) for (let k = k0; k < t.length; k += 3) [t[k + 1], t[k + 2]] = [t[k + 2], t[k + 1]]; } }   // seen from inside the mouth
        return { ...normals(p, t), bone };
    }
    // [x, length, half width along the jaw, across, lean back, kind] — kind 1: a blade with a cusp each side
    const TEETH = { up: [[92.5, 2.1, 0.62, 0.5, 0.2, 0, 0.72], [91.9, 2.3, 0.66, 0.55, 0.3, 0, 2.15], [90.7, 2.9, 0.8, 0.7, 0.6, 0, 3.7], [87.8, 5.9, 1.45, 1.12, 1.5, 0], [84, 1.5, 0.9, 0.55, 0.1, 0], [79.6, 2.3, 1.75, 0.62, 0.3, 1], [73.8, 2.7, 2.2, 0.68, 0.4, 1], [66.2, 4, 3.3, 0.95, 0.4, 1], [59.4, 2.3, 2, 1.2, 0.2, 1]], low: [[87.8, 1.7, 0.5, 0.45, 0, 0, 0.6], [87.2, 1.8, 0.55, 0.5, 0, 0, 1.75], [86.2, 2, 0.6, 0.55, 0.2, 0, 2.75], [84.6, 5.3, 1.3, 1.05, 1.1, 0], [80.6, 1.3, 0.85, 0.5, 0.1, 0], [76.6, 2.1, 1.6, 0.58, 0.3, 1], [71.4, 2.4, 1.9, 0.62, 0.3, 1], [65.8, 2.6, 2.1, 0.66, 0.3, 1], [58.4, 3.7, 3.2, 0.9, 0.3, 1]] };
    function teeth(spec) {
        const p = [], t = [], bone = [], NR = 7, NA = 12;
        for (const k of ['up', 'low']) for (const [x, len, a, c, lean, kind, z1] of TEETH[k]) for (const sg of [1, -1]) {
            const arc = ARC[k], z = z1 ?? at2(arc, x), up = k === 'up', y0 = up ? 29.6 : 34.8, d = up ? 1 : -1, o = p.length / 3, q = at2(arc, x + 0.6) - at2(arc, x - 0.6), ta = z1 !== undefined ? Math.PI / 2 - z1 * 0.22 : -atan2(q, 1.2) * 0.8, dx = cos(ta), dz = sin(ta);   // along the row
            for (let i = 0; i <= NR; i++) { const h = i / NR, f = kind ? 1 - h ** 1.15 : (1 - h ** 2.2) ** 0.7, bulge = 1 + 0.12 * sin(h * 3.1); for (let j = 0; j < NA; j++) { const g = j / NA * PI * 2, cs = cos(g), sn = sin(g), cusp = kind ? 0.3 * (1 - h) * h * 4 * abs(cs) ** 3 * a : 0, u = (a * f * bulge * cs) + cusp * Math.sign(cs), v = c * (kind ? (1 - h) ** 0.7 : f) * bulge * sn, y = y0 + d * (h * (len + 0.8)), X = x - lean * h * h + u * dx - v * dz * sg * 0, Z = z + u * -dz * (z1 !== undefined ? -1 : 1) * 1 + v * (z1 !== undefined ? 0 : 1) + (kind || z1 !== undefined ? 0 : up ? 0.5 * h : 0.35 * h), XX = z1 !== undefined ? x - lean * h * h * 0.4 + v * 1 + abs(u) * -0.15 : X; p.push(...spec.H(XX, y, Z * sg)); bone.push(up ? 'head' : 'jaw'); } }
            const Q = []; for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const A = o + i * NA + j, B = o + i * NA + (j + 1) % NA; Q.push([A, B, B + NA], [A, B + NA, A + NA]); }
            { const c0 = [0, 1, 2].map((k) => { let s = 0; for (let i = o; i < p.length / 3; i++) s += p[i * 3 + k]; return s / (p.length / 3 - o); }); let v = 0; for (const [a, b, c] of Q) { const P = (i, k) => p[i * 3 + k], u = [0, 1, 2].map((k) => P(b, k) - P(a, k)), w = [0, 1, 2].map((k) => P(c, k) - P(a, k)); v += (u[1] * w[2] - u[2] * w[1]) * (P(a, 0) - c0[0]) + (u[2] * w[0] - u[0] * w[2]) * (P(a, 1) - c0[1]) + (u[0] * w[1] - u[1] * w[0]) * (P(a, 2) - c0[2]); } for (const [a, b, c] of Q) v < 0 ? t.push(a, c, b) : t.push(a, b, c); }
        }
        return { ...normals(p, t, 1), bone };
    }
    const TONGUE = { nu: 34, nv: 18 };
    // the tongue lying behind the teeth; a pose that puts it out bends it afresh (rig/dog.js), so here only its places count: along x, across z
    function tongue(spec) {
        const p = [], t = [], bone = [], { nu, nv } = TONGUE;
        for (let i = 0; i <= nu; i++) for (let j = 0; j < nv; j++) { const u = i / nu, g = j / nv * PI * 2, x = lerp(42, 85.4, u), w = 4.9 * (u > 0.8 ? sqrt(max(0, 1 - ((u - 0.8) / 0.2) ** 2)) : 1) * lerp(0.9, 1, u), h = 1.7 * (u > 0.8 ? sqrt(max(0, 1 - ((u - 0.8) / 0.2) ** 2)) : 1) * lerp(1.5, 0.8, u); p.push(...spec.H(x, 34.6 - h * sin(g) * (sin(g) > 0 ? 1 - 0.35 * exp0(-((cos(g) / 0.22) ** 2)) : 0.8), w * cos(g))); bone.push('jaw'); }
        for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * nv + j, b = i * nv + (j + 1) % nv; t.push(a, b + nv, b, a, a + nv, b + nv); }
        return { ...normals(p, t, 1), bone };
    }
    const exp0 = Math.exp;
    // normals from the triangles; out: turned away from each closed piece's inside (its own middle)
    function normals(p, t, solid) {
        const n = new Float64Array(p.length); for (let i = 0; i < t.length; i += 3) { const [a, b, c] = [t[i] * 3, t[i + 1] * 3, t[i + 2] * 3], ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q] += X; n[q + 1] += Y; n[q + 2] += Z; } }
        for (let i = 0; i < n.length; i += 3) { const l = hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } void solid; return { p, n, t };
    }
    // A finer skin over a coarse one: near its border it takes the coarse one's place and light, and lets go of them little by little, so that no step shows.
    function weld(m, base, edge) {
        const n = m.p.length / 3, G = 3, key = (a, b, c) => a + ',' + b + ',' + c, H = new Map(), B = base.p, T = base.t; for (let k = 0; k < T.length; k += 3) { const c = [0, 1, 2].map((j) => floor((B[T[k] * 3 + j] + B[T[k + 1] * 3 + j] + B[T[k + 2] * 3 + j]) / 3 / G)), q = key(...c); if (!H.has(q)) H.set(q, []); H.get(q).push(k); }
        const D = new Float64Array(n * 6), fix = new Uint8Array(n), E = new Float32Array(n), out = [0, 0, 0, 0, 0, 0, 0];
        const near = (x, y, z) => { let bd = 1e9; const g = [x, y, z].map((v) => floor(v / G)); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const k of H.get(key(g[0] + a, g[1] + b, g[2] + c)) ?? []) {
            const [i, j, l] = [T[k] * 3, T[k + 1] * 3, T[k + 2] * 3], ab = [0, 1, 2].map((q) => B[j + q] - B[i + q]), ac = [0, 1, 2].map((q) => B[l + q] - B[i + q]), ap = [x - B[i], y - B[i + 1], z - B[i + 2]], d00 = dot3(ab, ab), d01 = dot3(ab, ac), d11 = dot3(ac, ac), d20 = dot3(ap, ab), d21 = dot3(ap, ac), de = d00 * d11 - d01 * d01 || 1e-9; let v = clamp((d11 * d20 - d01 * d21) / de), w = clamp((d00 * d21 - d01 * d20) / de); if (v + w > 1) { const s = v + w; v /= s; w /= s; } const u = 1 - v - w, P = [0, 1, 2].map((q) => B[i + q] * u + B[j + q] * v + B[l + q] * w), d = hypot(P[0] - x, P[1] - y, P[2] - z); if (d < bd) { bd = d; const N = base.n; for (let q = 0; q < 3; q++) { out[q] = P[q]; out[q + 3] = N[i + q] * u + N[j + q] * v + N[l + q] * w; } } } return bd; };
        for (let i = 0; i < n; i++) { const p = [m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]]; E[i] = edge(...p); if (E[i] > 4.2) continue; if (near(...p) > 1.5) continue; fix[i] = 1; for (let j = 0; j < 3; j++) { D[i * 6 + j] = out[j] - p[j]; D[i * 6 + 3 + j] = out[3 + j] - m.n[i * 3 + j]; } }
        const L = Array.from({ length: n }, () => []); for (let k = 0; k < m.t.length; k += 3) for (let e = 0; e < 3; e++) L[m.t[k + e]].push(m.t[k + (e + 1) % 3], m.t[k + (e + 2) % 3]);
        for (let it = 0; it < 90; it++) for (let i = 0; i < n; i++) { if (fix[i] || E[i] > 16 || !L[i].length) continue; for (let j = 0; j < 6; j++) { let s = 0; for (const q of L[i]) s += D[q * 6 + j]; D[i * 6 + j] = s / L[i].length; } }
        for (let i = 0; i < n; i++) { const k = 1 - smooth(4.2, 14, E[i]), v = [0, 1, 2].map((j) => m.n[i * 3 + j] + D[i * 6 + 3 + j] * k), l = hypot(...v) || 1; for (let j = 0; j < 3; j++) { m.p[i * 3 + j] += D[i * 6 + j] * k; m.n[i * 3 + j] = v[j] / l; } }
    }
    // The whole skin: one list of points with four bones each, and pieces (0 skin, 2 ears, 3 gums, 4 tongue, 5 teeth).
    function skin(spec, res = 1) {
        const F = field(spec), out = { p: [], n: [], t: [], bi: [], bw: [], piece: [], u: [] }, inside = (b, m) => (x, y, z) => x > b[0] + m && x < b[3] - m && y > b[1] + m && y < b[4] - m && z > b[2] && z < b[5], fine = Object.values(spec.fine), ins = fine.map((f) => inside(f.box, 5));
        const put = (m, piece, W) => {
            const o = out.p.length / 3; for (const v of m.p) out.p.push(v); for (const v of m.n) out.n.push(v); for (const v of m.t) out.t.push(v + o);
            for (let i = 0; i < m.p.length / 3; i++) { const w = m.w ? m.w[i] : m.bone ? null : W(m.p[i * 3], m.p[i * 3 + 1], m.p[i * 3 + 2]); if (m.bone) { out.bi.push(ID[m.bone[i]], 0, 0, 0); out.bw.push(1, 0, 0, 0); } else { const q = [...w].map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 4), s = q.reduce((a, v) => a + v[0], 0) || 1; for (const [v, j] of q) { out.bi.push(j); out.bw.push(v / s); } } out.piece.push(piece); }
        };
        const edge = (b, x, y, z) => min(x - b[0], b[3] - x, y - b[1], b[4] - y), b = spec.box, rnd = net(F, [...b[0], ...b[1]], 1.5 * res, (x, y, z) => !ins.some((f) => f(x, y, z))), base = soften(rnd.p, rnd.t, 20);
        put(base, 0, F.weights); for (const f of fine) { const q = net(F, f.box, f.h * res, inside(f.box, 1.0)), k = soften(q.p, q.t, f.soft); weld(k, base, (x, y, z) => edge(f.box, x, y, z)); put(k, 0, F.weights); }
        const nSkin = out.p.length / 3; put(gums(spec), 3); put(tongue(spec), 4); put(teeth(spec), 5); const uv0 = out.p.length / 3, ears = [ear(spec, 1), ear(spec, -1)]; for (const q of ears) put(q, 2);
        // smooth the weights over the skin, so a joint bends like flesh and not like a hinge
        const n = out.p.length / 3, m = NAMES.length; let W = new Float32Array(n * m); for (let i = 0; i < n; i++) for (let q = 0; q < 4; q++) W[i * m + out.bi[i * 4 + q]] += out.bw[i * 4 + q];
        const T = out.t; for (let it = 0; it < 7; it++) { const S = new Float32Array(n * m), C = new Float32Array(n); for (let t = 0; t < T.length; t += 3) for (let e = 0; e < 3; e++) { const a = T[t + e], b2 = T[t + (e + 1) % 3]; C[a]++; C[b2]++; for (let q = 0; q < m; q++) { S[a * m + q] += W[b2 * m + q]; S[b2 * m + q] += W[a * m + q]; } } for (let i = 0; i < n; i++) if (C[i] && out.piece[i] === 0) for (let q = 0; q < m; q++) W[i * m + q] = 0.45 * W[i * m + q] + 0.55 * S[i * m + q] / C[i]; }
        for (let i = 0; i < n; i++) { const q = []; for (let j = 0; j < m; j++) if (W[i * m + j] > 1e-4) q.push([W[i * m + j], j]); q.sort((a, c) => c[0] - a[0]); const s = q.slice(0, 4).reduce((a, v) => a + v[0], 0) || 1; for (let e = 0; e < 4; e++) { out.bi[i * 4 + e] = q[e]?.[1] ?? 0; out.bw[i * 4 + e] = (q[e]?.[0] ?? 0) / s; } }
        // u: where a point of the head is on the lips (0.5 their edge, more: up the outer face, less: inside; 1 = 8 units), taken while the mouth is open; an ear's: along it. v: across
        const { HK, HR, HO } = spec, c0 = cos(HR), s0 = sin(HR), J = spec.joints.jaw, u = new Float32Array(n).fill(1), v = new Float32Array(n);
        for (let i = 0; i < nSkin; i++) { const x = out.p[i * 3], y = out.p[i * 3 + 1], z = abs(out.p[i * 3 + 2]) / HK; if (x < 296 || y < 170) continue; const dx = (x - HO[0]) / HK, dy = (y - HO[1]) / HK, hx = dx * c0 + dy * s0, hy = dx * s0 - dy * c0; u[i] = clamp(0.5 + Skull.lip(hx, hy, z) / 16); }
        ears.forEach((q, k) => { for (let i = 0; i < q.uv.length / 2; i++) { const j = uv0 + k * q.uv.length / 2 + i; u[j] = q.uv[i * 2]; v[j] = q.uv[i * 2 + 1]; } });
        // and the mouth closes: every point goes back by its share of the jaw
        for (let i = 0; i < nSkin; i++) { let w = 0; for (let e = 0; e < 4; e++) if (out.bi[i * 4 + e] === ID.jaw) w += out.bw[i * 4 + e]; if (w < 1e-4) continue; const a = Skull.TH * w, c = cos(a), s = sin(a), x = out.p[i * 3] - J[1], y = out.p[i * 3 + 1] - J[2], nx = out.n[i * 3], ny = out.n[i * 3 + 1]; out.p[i * 3] = J[1] + x * c - y * s; out.p[i * 3 + 1] = J[2] + x * s + y * c; out.n[i * 3] = nx * c - ny * s; out.n[i * 3 + 1] = nx * s + ny * c; }
        return { spec, p: Float32Array.from(out.p), n: Float32Array.from(out.n), t: Uint32Array.from(out.t), bi: Uint8Array.from(out.bi), bw: Float32Array.from(out.bw), piece: Uint8Array.from(out.piece), u, v };
    }
    // Any solid from a distance function, in whatever unit: box [x0, y0, z0, x1, y1, z1], h the size of a cell in that unit.
    function solid(dist, bx, h, times = 2) {
        const k = 1.25 / h, m = net({ dist: (x, y, z) => dist(x / k, y / k, z / k) * k }, bx.map((v) => v * k), 1.25), s = soften(m.p, m.t, times); return { p: Array.from(s.p, (v) => v / k), n: Array.from(s.n), t: s.t };
    }
    return { greyhound, puppy, Skull, TONGUE, EAR, leaf, solid, net, soften, skin, field, chain, NAMES, ID, SIDE, SPINE, clamp, lerp, smooth, PAW };
})();
