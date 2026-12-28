// A dog of the film, posed, dressed and seen by the camera of its set: the same layers a drawing of
// galga.js gives (b = { A, NX, NY, NZ, AO, FAR, EAR, CAP, JAC, NUM, TRIM, ID, … }), so the three paints work on it.
//
//   const cam = Rig.lens({ f, cx, cy, horizon | pitch, h, U }, { X, Z, turn });     the set's own camera, and where she stands
//   const b = Rig.shoot(pose, cam, { res, clip, jacket, number, coat });            the layers, in her own units
//   b.put(g, canvas)                                                              what a paint made of them, back on the stage
//
// Her units are those of the drawings (withers at 175). turn: 0 runs to the right, π/2 comes at us, −π/2 goes away.
// The face, point by point: what lies on the sculpted head (rig/body.js, Skull) at a place of it, at any distance. The mesh gives the form;
// eyes, lids, nose leather, lips, gums, the inside of an ear, creases, pores, whiskers and the lie of the fur are worked out here for every
// pixel in the head's own units (100 from occiput to nose, 1 = 2.5 mm), so they are as sharp in a portrait as in a wide shot, and each
// paint gives them its own colours (Gouache, Deco, Cel: their `FACE` palettes).
const Face = (() => {
    const { min, max, abs, hypot, sqrt, floor, sin, cos, atan2, exp, PI, round } = Math, { clamp, lerp, smooth, ID, Skull } = Body;
    const unit = (v) => { const l = hypot(...v) || 1; return v.map((a) => a / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const TAB = new Float32Array(65536); for (let i = 0; i < 65536; i++) { let h = Math.imul(i + 1, 374761393) ^ 0x5bd1e995; h = Math.imul(h ^ (h >>> 13), 1274126177); TAB[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
    const noise = (x, y, s) => { const xi = floor(x), yi = floor(y), o = s * 7919 + 1048576; let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const p = xi + o & 255, q = (yi + s * 31 & 255) << 8, p1 = xi + 1 + o & 255, q1 = (yi + 1 + s * 31 & 255) << 8, a = TAB[p | q], c = TAB[p | q1]; return a + (TAB[p1 | q] - a) * u + (c + (TAB[p1 | q1] - c) * u - a - (TAB[p1 | q] - a) * u) * v; }, aa = (d, px) => clamp(0.5 + d / px);

    // ---- the eye ---------------------------------------------------------------------------------------
    // Its own frame, from the middle of the ball: a along the slit (+ to the nose), b up, c out. The lids are curves on the ball, a and b as arcs.
    const EC = Skull.EYE.c, ER = Skull.EYE.r, N = [Skull.EYE.n[0], -Skull.EYE.n[1], Skull.EYE.n[2]], AX = (() => { const d = [1, 0.34, 0], k = dot(d, N), eu = unit(d.map((v, i) => v - k * N[i])), u = [0, -1, 0], kn = dot(u, N), ku = dot(u, eu); return { eu, ev: unit(u.map((v, i) => v - kn * N[i] - ku * eu[i])), n: N }; })();
    const W0 = 4.6, W1 = 5.4, PLANE = 0.7, IR = ER * sqrt(1 - PLANE * PLANE);   // outer and inner corner; the iris lies this deep, and is this wide
    // The lids over a (in arcs): → [upper edge, lower edge]. L: 0 shut … 1 open … 1.3 wide
    // Half shut (0.2 – 0.8) the eye is soft: the slit slants down to the nose, and an upper lid that kept to that slant would scowl; so it comes down like a curtain, level across her face or a touch
    // lower at the outer corner, open as far as ever at the inner one, and the lower lid hardly moves.
    // c: scowl, 0 … 1: when she growls the slant comes back, it is her anger.
    const lids = (a, L, y, c = 0) => { const E = ends(a, L, y), w = smooth(0.04, 0.19, L) * smooth(0.96, 0.74, L) * (1 - c); if (!w || a <= -W0 || a >= W1) return E; const [u, d] = E, o = min(1, L), [, , U, D, sh] = E, d2 = lerp(sh, D, o ** 0.35), M = mids(L, y), g = M + 0.68 * a, hi = min(g, U) - max(0, 2 - abs(g - U)) ** 2 / 8, ap = hi - d2; return [lerp(u, d2 + 0.5 * (ap + sqrt(ap * ap + 0.03)) * smooth(0, 0.5, U - sh), w), lerp(d, d2, w)]; };
    const MID = new Map(), mids = (L, y) => { L = +L.toFixed(3); const k = L + (y ? '|1' : '|0'); let v = MID.get(k); if (v === undefined) { const [u, d, , D, sh] = ends(0, L, y); v = lerp(sh, D, min(1, L) ** 0.35) + (u - d) * 0.98; MID.set(k, v); } return v; };   // how high the curtain hangs over the middle: as open there as the old lids were
    const ends = (a, L, y) => { const t = clamp((a + W0) / (W0 + W1), 0.0001, 0.9999), s1 = sin(PI * t ** 0.8) ** 0.84, s2 = sin(PI * t ** 1.14) ** 0.95, sh = -1.35 * sin(PI * t) ** 0.9, U = (y ? 3.9 : 3.35) * s1, D = -(y ? 3.2 : 2.6) * s2, o = min(1, L), x = max(0, L - 1); return [lerp(sh, U, o) + x * 3 * s1, lerp(sh, D, o ** 0.8) - x * 1.7 * s2, U, D, sh]; };
    // where the lids part at the outer end → [a, b]: the corner itself, or, half shut, the place further in where the curtain leaves the lower lid (from there back they are shut and there is only fur)
    const COR = new Map(), corner = (L, y, c = 0) => { L = +L.toFixed(3); const k = L + (y ? '|1|' : '|0|') + c; let v = COR.get(k); if (v) return v; v = [-W0, 0]; if (L > 0.04 && L < 0.96) for (let i = 1; i < 90; i++) { const a = -W0 + i * 0.06, [u, d] = lids(a, L, y, c); if (u - d > 0.14) { if (i > 3) v = [a, (u + d) / 2]; break; } } COR.set(k, v); return v; };
    // The slit as a field of distances, for a very near lens: [to its outline (inside +), to the upper lid, to the lower], a grid of arcs a, b
    const SG = { a0: -11, b0: -7, k: 1 / 0.08, w: 276, h: 176 }, SLITS = new Map(); function slit(L, y, c = 0) {
        const key = L.toFixed(3) + y + c; let F = SLITS.get(key); if (F) return F; const N = 44, up = [], dn = [], A0 = corner(L, y, c)[0]; for (let i = 0; i <= N; i++) { const f = i / N, a = A0 + (W1 - A0) * (0.5 - 0.5 * cos(f * PI)), [u, d] = lids(a, L, y, c); up.push(a, u); dn.push(a, d); } const { a0, b0, k, w, h } = SG; F = new Float32Array(w * h * 3);
        const to = (P, a, b) => { let m = 1e9; for (let i = 0; i < N * 2; i += 2) { const x = P[i], z = P[i + 1], X = P[i + 2] - x, Y = P[i + 3] - z, t = clamp(((a - x) * X + (b - z) * Y) / (X * X + Y * Y || 1)), p = a - x - X * t, q = b - z - Y * t, d = p * p + q * q; if (d < m) m = d; } return sqrt(m); };
        for (let j = 0, i = 0; j < h; j++) for (let x = 0; x < w; x++, i += 3) { const a = a0 + x / k, b = b0 + j / k, p = to(up, a, b), q = to(dn, a, b), on = a > A0 && a < W1, [u, d] = lids(clamp(a, A0 + 1e-3, W1 - 1e-3), L, y, c); F[i] = on && b < u && b > d ? min(p, q) : -min(p, q); F[i + 1] = b < u ? p : -p; F[i + 2] = b > d ? q : -q; }
        SLITS.set(key, F); if (SLITS.size > 24) SLITS.delete(SLITS.keys().next().value); return F;
    }
    const SD = [0, 0, 0], field = (F, a, b) => { const { a0, b0, k, w, h } = SG, x = clamp((a - a0) * k, 0, w - 1.01), y = clamp((b - b0) * k, 0, h - 1.01), i = floor(x), j = floor(y), u = x - i, v = y - j, p = (j * w + i) * 3, r = p + w * 3; for (let z = 0; z < 3; z++) SD[z] = (F[p + z] * (1 - u) + F[p + 3 + z] * u) * (1 - v) + (F[r + z] * (1 - u) + F[r + 3 + z] * u) * v; return SD; };
    const Q = { open: 0, iris: 0, fade: 1, skin: 0, rho: 0, th: 0, pup: 0, limb: 0, haw: 0, shade: 0, wet: 0, glint: 0, sky: 0, rim: 0, edge: 0, crease: 0, h: 0, n: [0, 0, 1], eu: 0, ev: 0, d: -9, lid: 0 };
    // What is at a point S of the lids' skin (eye frame) seen along V (towards the lens), px: how wide a pixel is there.
    // st: { lid, look: [yaw, pitch], pupil, young, haw, lamp: unit vector in the eye frame }
    function eye(S, V, px, st) {
        const q = Q, l = hypot(...S) || 1, a = atan2(S[0], S[2]) * l, b = atan2(S[1], hypot(S[0], S[2])) * l, L = st.lid, y = st.young, sc = st.scowl ?? 0; q.open = q.iris = q.pup = q.haw = q.shade = q.wet = q.glint = q.sky = q.rim = q.edge = q.crease = q.h = q.limb = q.duct = 0; q.d = -9;
        if (S[2] < 0) return q; const [u, d] = lids(a, L, y, sc), e = 0.25, [u1, d1] = lids(a + e, L, y, sc), [A0, B0] = corner(L, y, sc), in0 = a > A0 && a < W1, macro = px < 0.12 && L > 0.05 ? field(st.slit ??= slit(L, y, sc), a, b) : null, du = macro ? macro[1] : (u - b) / sqrt(1 + min(9, ((u1 - u) / e) ** 2)), dl = macro ? macro[2] : (b - d) / sqrt(1 + min(9, ((d1 - d) / e) ** 2)); let D = macro ? macro[0] : in0 ? min(du, dl) : -hypot(a < 0 ? a - A0 : a - W1, b - (a < 0 ? B0 : 0) + (L < 0.5 && (a > 0 || A0 === -W0) ? 0.3 : 0)); const very = smooth(0.3, 0.1, px), duct = very > 0 && a > 0 ? 0.4 - hypot(a - W1 - 0.02, (b + 0.26) * 1.45) - 4 * (1 - smooth(0.1, 0.4, L)) - (1 - very) : -9, join = max(0, 0.6 - abs(D - duct)); D = max(D, duct) + join * join / 2.4; q.d = D; q.duct = smooth(-0.35, 0.05, duct);   // very near, the inner corner ends in the tear's own round pocket
        // bare dark skin round the slit, drawn out at both corners
        const mid = smooth(0.4, -1.4, a - W1) * smooth(0.4, -1.4, A0 - a), rag = px < 0.5 && !st.crisp ? ((noise(a * 2.2, b * 1.1 + 9, 41) - 0.5) * 0.42 + (px < 0.15 ? (noise(a * 7, D * 1.6, 42) - 0.5) * 0.2 : 0)) * lerp(px < 0.15 ? 0.12 : 1, 1, mid) : 0, seg = (x0, y0, x1, y1, r0, r1) => { const X = x1 - x0, Y = y1 - y0, t = clamp(((a - x0) * X + (b - y0) * Y) / (X * X + Y * Y)); return r0 + (r1 - r0) * t - hypot(a - x0 - X * t, b - y0 - Y * t); };
        const wr = (b > (u + d) / 2 ? 0.62 : 0.8) + 0.35 * smooth(0.6, 1, abs((a - A0) / (W1 - A0) * 2 - 1)) + (1 - min(1, L)) * 0.25, rd = max(D + wr + rag, seg(W1 - 0.6, -0.1, W1 + lerp(2.6, 1.3, very), lerp(-1, -0.55, very), 0.95, lerp(0.12, 0.72, very)) + rag, seg(A0 + 0.4, B0, A0 - lerp(2, 1.7, very), B0 + 0.35, 0.8, lerp(0.1, 0.02, very)) + rag); q.rim = clamp(0.5 + rd / max(px, st.crisp ? 0.05 : min(0.5, 0.12 + px * 4) + 0.55 * very * smooth(A0 + 0.2, A0 - 1.4, a))); q.fade = smooth(0.1, -0.9, rd); q.skin = px < 0.1 ? smooth(0.1, 0.04, px) * (0.6 * (noise(D * 6, a * 1.1, 44) - 0.5) + 0.5 * (noise(a * 13, b * 13, 45) - 0.5)) : 0;
        // folds: over the upper lid, deeper the wider it is open; a faint one under the lower
        const t = clamp((a + W0) / (W0 + W1)), win = smooth(-0.12, 0.2, (a + W0) / (W0 + W1)) * smooth(1.12, 0.8, (a + W0) / (W0 + W1)), ub = u + 1.25 + 0.7 * min(1.2, L) + 0.5 * sin(PI * t), f1 = exp(-(((b - ub) / 0.42) ** 2)) * win * smooth(0.15, 0.8, L), f2 = exp(-(((b - d + 2 + 0.4 * sin(PI * t)) / 0.5) ** 2)) * win * 0.5, f3 = exp(-(((b - u - 0.9 - 1.6 * (1 - L)) / 0.3) ** 2)) * win * smooth(0.85, 0.3, L) * 0.6;
        q.crease = f1 * 0.7 + f2 * 0.32 + f3 * 0.4; q.h = -0.42 * f1 - 0.2 * f2 - 0.2 * f3 + 0.3 * exp(-(((D + 0.4) / 0.5) ** 2)); q.lid = b > u ? 1 : -1;
        if (L < 0.02 || !in0) { q.crease = max(q.crease, in0 ? exp(-(((b - (u + d) / 2) / max(0.32, px * 0.6)) ** 2)) : 0); if (L < 0.02) { q.rim = max(q.rim * 0.8, q.crease); return q; } }
        q.open = aa(D, px); if (q.open <= 0) return q;
        // the ball behind the lids: the line of sight meets it, bends in the cornea and goes on to the iris
        const sv = dot(S, V), k = sv - sqrt(max(0, sv * sv - l * l + ER * ER)), h = [0, 1, 2].map((i) => (S[i] - V[i] * k) / ER), hl = hypot(...h); for (let i = 0; i < 3; i++) h[i] /= hl; const [ya, pi] = st.look, g = [sin(ya) * cos(pi), sin(pi), cos(ya) * cos(pi)], gh = dot(g, h), LD = (gh - PLANE) * ER / 0.67; q.n = h;
        const c = max(0.05, dot(V, h)), eta = 0.75, w2 = eta * c - sqrt(1 - eta * eta * (1 - c * c)), rr = [0, 1, 2].map((i) => -V[i] * eta + h[i] * w2), rg = min(-0.12, dot(rr, g)), s = (PLANE - gh) * ER / rg, p = [0, 1, 2].map((i) => h[i] * ER + rr[i] * s - g[i] * PLANE * ER), e1 = unit(cross([0, 1, 0], g)), e2 = cross(g, e1), X = dot(p, e1), Y = dot(p, e2);
        const soft = (v) => (st.crisp ? px : min(v, v * 0.25 + px * 5)); q.iris = aa(LD, max(px, soft(0.3))); q.rho = min(1, hypot(X, Y) / IR); q.th = atan2(Y, X); q.limb = LD; q.pup = q.iris * aa(st.pupil * IR - hypot(X * 1.0, Y) + (px < 0.08 && !st.crisp ? 0.1 * (noise(cos(q.th) * 9, sin(q.th) * 9, 46) - 0.5) : 0), max(px, soft(0.16)));
        // the third lid at the inner corner, the flesh beside it; the lower lid's thickness, wet along its inner edge
        const hx = a - (W1 - 2.5 - (st.haw ?? 0) * 7 + 0.9 - 1.3 * smooth(0.6, 0.1, L)) + 0.12 * (b + 0.6) ** 2; q.haw = aa(hx, max(px, soft(0.2))); const rimL = aa(0.42 - dl, max(px, soft(0.12))); q.edge = rimL * (1 - q.duct);
        q.shade = 0.72 * smooth(1.9, -0.1, du) + 0.25 * smooth(1, 0, dl); q.wet = exp(-(((dl - 0.55) / max(0.16, px * 0.5)) ** 2)) * smooth(0.06, 0.25, t) * smooth(1, 0.8, t); if (q.duct > 0) { q.shade = lerp(q.shade, 0.3 + 0.5 * smooth(0.3, 0, D), q.duct); q.wet = max(q.wet, 0.8 * very * aa(0.09 - hypot(a - W1 + 0.05 + 0.25 * b, (b + 0.16) * 1.9), max(px, 0.12))); }
        const vh = 2 * dot(h, V), ry = h[1] * vh - V[1], rz = h[2] * vh - V[2]; q.sky = smooth(0.1, 0.75, ry) * smooth(-0.3, 0.3, rz);
        // where on the cornea, from the middle of the iris, in the picture's own right and down (1: the iris's edge): there the glint sits, and what she looks at is mirrored
        const k2 = ER / IR, ex = h[0] - g[0], ey = h[1] - g[1], ez = h[2] - g[2]; q.eu = k2 * (ex * st.right[0] + ey * st.right[1] + ez * st.right[2]); q.ev = k2 * (ex * st.down[0] + ey * st.down[1] + ez * st.down[2]);
        const R = max(st.dot ?? 0.2, px * 0.75 / IR), gx = q.eu - st.spot[0], gy = q.ev - st.spot[1]; q.glint = max(aa(R - hypot(gx, gy * 0.92) + 0.05 * R * sin(atan2(gy, gx) * 3 + 0.6), max(px / IR, soft(0.05))), 0.4 * aa(R * 0.42 - hypot(q.eu + st.spot[0] * 0.75, q.ev + st.spot[1] * 0.8), max(px / IR, soft(0.16))));
        return q;
    }

    // ---- nose, lips, pad ------------------------------------------------------------------------------------
    // how far inside the leather of the nose
    const leather = (x, y, z) => { z = abs(z); return min(x - (90.9 + 0.05 * z * z + 0.5 * max(0, y - 23.4) ** 1.2 - 0.9 * smooth(6, 3, abs(y - 21.5)) * smooth(4, 6.5, z)), max(27 - 0.05 * z * z - y, 0.62 - z + 0.02 * (y - 27))); };
    // the lie of the hair: along the skull from the nose back, sinking over the cheek → (along, across)
    const lie = (x, y, z) => { const f = atan2(abs(z), 18 - y); return [x + 0.1 * y, 15.5 * f + 0.2 * x]; };
    // fur as a height, −1 … 1: locks, tufts, hairs, each only while a pixel is finer than it
    // and, very near, hair by hair: each a cell along the lie with its own length, tint and round; the last ones laid over the first
    const hsh = (i, j) => { const v = Math.imul(i + 7919, 374761393) ^ Math.imul(j + 104729, 668265263), q = Math.imul(v ^ (v >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; };
    function strands(s, t, px, w, d) {
        let v = 0; for (let k = 0; k < 4; k++) { const f = [3.4, 5.6, 9, 14][k], g = smooth(0.5, 0.16, f * px); if (g <= 0) break; const u = (t + w * (1 + 0.15 * k) + d) * f + 1.1 * (noise(s * 0.5, t * 0.6, 55 + k) - 0.5) * f * 0.5, i = floor(u), r = hsh(i, k * 31), a = s * (0.2 + 0.05 * k) + r * 11, j = floor(a), q = a - j, r2 = hsh(i + j * 131, k * 31 + 7), hw = 0.47 * (1 - q) ** 0.55 * smooth(0, 0.06, q) * (0.6 + 0.4 * r2), e = hw - abs(u - i - 0.5 - 0.12 * (r2 - 0.5)), c = clamp(0.5 + e / (f * px)); if (c > 0) v += (((r2 - 0.45) * 1.3 + 0.55 * min(1, max(0, e) / (hw + 0.01)) - 0.25 * (1 - q)) - v) * c * g * (0.85 - 0.08 * k); } return v;
    }
    function fur(x, y, z, px) {
        const [s, t] = lie(x, y, z), w = (noise(s * 0.16, t * 0.2, 31) - 0.5) * 2.2; let v = 0; const m = smooth(5, 0, abs(z)), d = z < 0 ? 300 : 0, o = (f, a, sd) => { const g = a * smooth(0.62, 0.28, f * px); if (g <= 0) return; const c = s * f * 0.13 + w * 0.3; v += g * (m < 1 ? (noise((t + w + d) * f, c, sd) - 0.5) * 2 * (1 - m) : 0) + (m > 0 ? g * m * (noise((t + w) * f, c, sd) - 0.5) * 2 : 0); };   // (at the parting both sides agree)
        o(0.6, 0.16, 51); o(1.4, 0.4, 52); o(3, 0.8, 53); o(6.2, 0.8, 54); if (px < 0.12) { const n = smooth(0.12, 0.05, px); return lerp(v / 1.5, 0.3 * v + strands(s, t, px, w, d), n); } return v / 1.5;
    }
    // whiskers: root on the pad, how long, which way it goes (forwards, down, out)
    const WHISK = []; { const r = (i) => { const v = sin(i * 127.1 + 3.7) * 43758.5453; return v - floor(v); }; for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) { const i = j * 6 + k, x = 92.6 - 3.3 * k - (j % 2) * 1.5 + 1.1 * (r(i + 7) - 0.5), y = Skull.LIP(x) - 3 - 2.5 * j - 0.12 * k + 0.9 * (r(i + 31) - 0.5); WHISK.push({ x, y, long: (k === 0 ? 6 : 9 + 13 * r(i) + 5 * k * 0.7) * (j === 3 ? 0.6 : 1), dir: [0.42 - 0.22 * k + 0.2 * r(i + 50), 0.42 - 0.2 * j + 0.25 * r(i + 90), 0.8], bend: 0.3 + 0.5 * r(i + 20) }); } }
    const pores = (x, y, z, px) => { if (px > 0.7 || x < 72 || x > 95 || z < 2.5) return 0; let d = 9; for (const w of WHISK) { const a = x - w.x, b = y - w.y; if (abs(a) < 1 && abs(b) < 1) d = min(d, hypot(a, b)); } return d < 1 ? smooth(0.42, 0.08, d) * smooth(0.7, 0.4, px) : 0; };
    // folds of the muzzle when the lip goes up: from the nose's wing back to the inner corner of the eye
    const snarl = (x, y, z, k) => { if (k <= 0) return 0; const u = x + 0.55 * (y - 16) + 0.16 * z * z * 0.1, w = smooth(62, 70, x) * smooth(92, 87, x) * smooth(33, 25, y); return -k * w * (0.5 + 0.5 * cos((u - 3) * 1.55 + 0.7 * sin(y * 0.4))) ** 3; };

    // ---- on a shot (Rig.shoot's layers) -------------------------------------------------------------------------
    // The head's own axes as the lens sees them, and the lens as the head sees it.
    function prepare(b, P, light) {
        const m = b.m, { HO, HK, HR } = m.spec, M = b.M[ID.head], c = cos(HR), s = sin(HR), R = b.cam.R, wp = m.spec.warp, E0 = m.spec.eye;
        // body rest → head units; another body (the puppy) through the slope of its own growth, taken at each eye
        const rest = (p) => { const X = (p[0] - HO[0]) / HK, Y = (p[1] - HO[1]) / HK; return [X * c + Y * s, X * s - Y * c, p[2] / HK]; }, H = m.spec.H, back = Pose.inv(M), flat = b.cam.flat;
        const seenFrom = (sg) => {
            const p0 = H(EC[0], EC[1], EC[2] * sg), w0 = wp?.('head', p0); let J = null; if (wp) { const [a1, d1, g1, b1, e1, h1, c1, f1, i1] = [0, 1, 2].flatMap((i) => { const q = [...p0]; q[i] += 1; return wp('head', q).map((v, j) => v - w0[j]); }), D = a1 * (e1 * i1 - f1 * h1) - b1 * (d1 * i1 - f1 * g1) + c1 * (d1 * h1 - e1 * g1); J = [e1 * i1 - f1 * h1, c1 * h1 - b1 * i1, b1 * f1 - c1 * e1, f1 * g1 - d1 * i1, a1 * i1 - c1 * g1, c1 * d1 - a1 * f1, d1 * h1 - e1 * g1, b1 * g1 - a1 * h1, a1 * e1 - b1 * d1].map((v) => v / D); }
            const un = (p) => { const q = Pose.app(back, p); if (!J) return rest(q); const d = q.map((v, i) => v - w0[i]); return rest([0, 1, 2].map((i) => p0[i] + J[i * 3] * d[0] + J[i * 3 + 1] * d[1] + J[i * 3 + 2] * d[2])); }, o = un(b.cam.E);
            // dir: a direction of the picture (right, down, towards us) in head units; k: what that length becomes
            const dir = (v) => { const a = un(b.cam.E.map((e, j) => e + (R[j] * v[0] - R[3 + j] * v[1] + R[6 + j] * v[2]) * 50)); return unit(a.map((q, i) => q - o[i])); };
            return { sg, o, fw: flat ? dir([0, 0, 1]) : null, dir };
        }, eyes = wp ? [seenFrom(1), seenFrom(-1)] : (() => { const e = seenFrom(1); return [e, { ...e, sg: -1 }]; })();
        // and a direction of the head in the picture
        const out = (v) => { const p = H(46 + v[0], 14 + v[1], v[2]), o = H(46, 14, 0), A = Pose.app(M, wp ? wp('head', p) : p), B = Pose.app(M, wp ? wp('head', o) : o), d = A.map((q, i) => q - B[i]); return unit([R[0] * d[0] + R[1] * d[1] + R[2] * d[2], -(R[3] * d[0] + R[4] * d[1] + R[5] * d[2]), R[6] * d[0] + R[7] * d[1] + R[8] * d[2]]); };
        const kz = wp ? (() => { const q = H(46, 14, 10), a = wp('head', q), o = wp('head', H(46, 14, 0)); return hypot(...a.map((v, i) => v - o[i])) / 10; })() : HK;   // how big a head unit is on this body
        const young = !!m.spec.size, scowl = Math.round(20 * clamp(P.scowl ?? (Array.isArray(P.lip) ? max(...P.lip) : P.lip ?? 0))) / 20, L = P.lids ?? P.eye ?? 1, look = P.look ?? [0, 0], gl = typeof P.glint === 'object' ? P.glint : { k: P.glint }, sides = eyes.map((e) => { const { sg, dir } = e;
            // look: yaw + to her left, pitch + up, against the head, both eyes together; at 0 they look ahead, a little apart
            const ax = (v) => { const d = dir(v), D = [d[0], d[1], d[2] * sg]; return [dot(D, AX.eu), dot(D, AX.ev), dot(D, AX.n)]; };
            return { ...e, lid: Array.isArray(L) ? L[sg > 0 ? 0 : 1] : L, look: [clamp((look[0] ?? 0) * sg + 0.2, -0.62, 0.66), clamp((look[1] ?? 0) - 0.02, -0.5, 0.45)], pupil: P.pupil ?? (young ? 0.56 : 0.48), young, scowl, haw: P.haw ?? 0, right: ax([1, 0, 0]), down: ax([0, 1, 0]), at: gl.at, dot: gl.size }; });
        const F = { rest, sides, out, kz, young, M, reflect: P.reflect, glint: gl.k, glow: P.glow, shineBack: P.eyeshine, snarl: Array.isArray(P.lip) ? max(...P.lip) : P.lip ?? 0, jaw: P.jaw ?? 0, wet: P.wet ?? 1 }; lamp(F, light ?? [-0.4, -0.7, 0.55]); return F;
    }
    // the lamp whose glint is in her eyes and on her nose (a direction in the picture: right, down, towards us). In an eye it stays on the cornea, on the lamp's side: a gaze needs its light
    function lamp(F, lk) {
        const l = unit(lk), lp = unit([l[0], l[1] - 0.15, max(0.15, l[2]) + 0.3]); F.lightAt = l; F.wetH = unit([l[0], l[1], max(0.05, l[2]) + 1]);
        for (const q of F.sides) { const f = (v) => { const D = [v[0], v[1], v[2] * q.sg]; return [dot(D, AX.eu), dot(D, AX.ev), dot(D, AX.n)]; }, V = f(q.fw ?? unit([q.o[0] - EC[0], q.o[1] - EC[1], q.o[2] - EC[2] * q.sg])), D = f(q.dir(lp)), h = unit([V[0] + D[0], V[1] + D[1], V[2] + D[2]]), [y, p] = q.look, g = [sin(y) * cos(p), sin(p), cos(y) * cos(p)], e = h.map((v, i) => (v - g[i]) * ER / IR), x = dot(e, q.right), z = dot(e, q.down), k = min(1, 0.52 / (hypot(x, z) || 1)); q.lamp = D; q.spot = q.at ?? [x * k, z * k]; }
    }
    const S3 = [0, 0, 0], V3 = [0, 0, 0];
    // the eye at a point of the head (its side's sign in z), or null when it is not near one
    function eyeAt(F, x, y, z, px) {
        const sg = z < 0 ? -1 : 1, X = x - EC[0], Y = y - EC[1], Z = z * sg - EC[2]; if (X * X + Y * Y + Z * Z > 130 || abs(z) < 3) return null;
        S3[0] = X * AX.eu[0] + Y * AX.eu[1] + Z * AX.eu[2]; S3[1] = X * AX.ev[0] + Y * AX.ev[1] + Z * AX.ev[2]; S3[2] = X * AX.n[0] + Y * AX.n[1] + Z * AX.n[2]; if (S3[2] < 0.5) return null;
        const Q1 = F.sides[sg > 0 ? 0 : 1], o = Q1.o; let vx, vy, vz; if (Q1.fw) [vx, vy, vz] = Q1.fw; else { vx = o[0] - x; vy = o[1] - y; vz = o[2] - z; const l = hypot(vx, vy, vz); vx /= l; vy /= l; vz /= l; } vz *= sg;
        V3[0] = vx * AX.eu[0] + vy * AX.eu[1] + vz * AX.eu[2]; V3[1] = vx * AX.ev[0] + vy * AX.ev[1] + vz * AX.ev[2]; V3[2] = vx * AX.n[0] + vy * AX.n[1] + vz * AX.n[2]; return eye(S3, V3, px, Q1);
    }
    return { eye, eyeAt, prepare, lamp, leather, fur, lie, pores, snarl, lids, corner, WHISK, AX, EC, ER, W0, W1, IR, unit, dot, cross, aa, noise };
})();

const Rig = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos, atan2, exp, PI, round } = Math, { clamp, lerp, smooth, ID, NAMES } = Body;
    const GROUPS = ['trunk', 'head', 'jaw', 'earR', 'earL', 'tail', 'fr', 'fl', 'hr', 'hl', 'mouth', 'tongue', 'teeth'], GI = Object.fromEntries(GROUPS.map((n, i) => [n, i]));
    const legOf = NAMES.map((n) => (/^(hum|rad|mcp|fpaw)R/.test(n) ? 6 : /^(hum|rad|mcp|fpaw)L/.test(n) ? 7 : /^(fem|tib|mtt|hpaw)R/.test(n) ? 8 : /^(fem|tib|mtt|hpaw)L/.test(n) ? 9 : /^tail/.test(n) ? 5 : /^(head|jaw|ear)/.test(n) ? 1 : 0));
    const skins = {};
    // the skin of a body, with what the paints ask of each point of it
    function skin(who = 'greyhound') {
        if (skins[who]) return skins[who]; const spec = Body[who]();
        if (spec.from) { // a body grown from another: the points moved bone by bone, everything else shared
            const a = skin(spec.from), F = level(a.spec, a.raw.p, a.raw.n, SEAM[who] ?? SEAM[spec.from]), n = a.p.length / 3, q = new Float32Array(n * 3), qn = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) { const p = [F.p[i * 3], F.p[i * 3 + 1], F.p[i * 3 + 2]], sc = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = a.bw[i * 4 + k]; if (w <= 0) continue; const nm = NAMES[a.bi[i * 4 + k]], v = spec.warp(nm, p), s = spec.stretchy(nm); for (let j = 0; j < 3; j++) { q[i * 3 + j] += v[j] * w; sc[j] += s[j] * w; } } const u = [0, 1, 2].map((j) => F.n[i * 3 + j] / (sc[j] || 1)), l = hypot(...u) || 1; for (let j = 0; j < 3; j++) qn[i * 3 + j] = u[j] / l; }
            return (skins[who] = { ...a, q, qn, spec, who, cloth: undefined, trunk: undefined, mid: undefined, leaf: undefined });   // what a body works out about itself is its own: with the mother's ears kept here, a puppy that held its ears just as she did had them floating at the height of her head
        }
        const B = globalThis.BAKED?.[who]; let m;
        if (B?.u) { const u = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), nn = new Int8Array(u(B.n).buffer), bw = u(B.bw); m = { spec, p: new Float32Array(u(B.p).buffer), n: Float32Array.from(nn, (v) => v / 127), t: new Uint32Array(u(B.t).buffer), bi: u(B.bi), bw: Float32Array.from(bw, (v) => v / 255), piece: u(B.piece), u: Float32Array.from(u(B.u), (v) => v / 255), v: Float32Array.from(new Int8Array(u(B.v).buffer), (v) => v / 127) }; for (let i = 0; i < bw.length; i += 4) { const q = m.bw[i] + m.bw[i + 1] + m.bw[i + 2] + m.bw[i + 3] || 1; for (let k = 0; k < 4; k++) m.bw[i + k] /= q; } } else m = Body.skin(spec, 1);
        m.raw = { p: m.p, n: m.n }; Object.assign(m, level(spec, m.p, m.n, SEAM[who])); const n = m.p.length / 3, grp = new Uint8Array(n), lw = new Float32Array(n), hw = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const W = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) W[legOf[m.bi[i * 4 + k]]] += m.bw[i * 4 + k]; let b = 0; for (let k = 1; k < 10; k++) if (W[k] > W[b]) b = k;
            let jw = 0; for (let k = 0; k < 4; k++) if (m.bi[i * 4 + k] === ID.jaw) jw += m.bw[i * 4 + k];
            const pc = m.piece[i]; grp[i] = pc === 0 && b === 1 && jw > 0.5 ? 2 : pc === 2 ? (m.p[i * 3 + 2] > 0 ? 3 : 4) : pc >= 3 ? 7 + pc : b; lw[i] = W[6] + W[7] + W[8] + W[9]; hw[i] = W[8] + W[9];
        }
        m.grp = grp; m.lw = lw; m.hw = hw; m.spec = spec; m.who = who; m.head = face(m); m.hc = headCoords(m); return (skins[who] = m);
    }

    // The line of a closed mouth. As it was modelled it rose to its corner in profile (she smiled) and seen from the front hung at both ends (the puppy sulked). It is level: how far down the lips go at x of the
    // head (its units), the mother's and the puppy's. Skin, gums and teeth there go together; the bridge and the edge of the jaw hardly move.
    const SEAM = { greyhound: [[28, 0], [46, 2.6], [53, 1.2], [60, -0.4], [70, -1.2], [80, -1], [90, 0.4], [97, 1.6], [104, 0]], puppy: [[28, 0], [40, -1.6], [46, -2], [53, -2.4], [60, -2.5], [70, -2.3], [80, -1.3], [90, 0.5], [97, 2.2], [104, 0]] };
    const sag = (x, y, T = SEAM.greyhound) => { let i = 0; while (i < T.length - 2 && x > T[i + 1][0]) i++; const v = lerp(T[i][1], T[i + 1][1], smooth(T[i][0], T[i + 1][0], x)), e = y - Body.Skull.LIP(clamp(x, 30, 98)); return v * exp(-((e / (e > 0 ? 7 : lerp(11, 4.5, smooth(82, 94, x)))) ** 2)); };
    // Seen from the front the two lips part under the furrow and hang to the sides, like an anchor: highest in the middle, lowest where the flews are. Level all along, the mouth was a slot in a box.
    const part = (x, y, z) => { const e = y - Body.Skull.LIP(clamp(x, 30, 98)); return smooth(80, 93, x) * (1.5 * smooth(1.2, 7.5, abs(z)) - 2.6 * exp(-((z / 3.1) ** 2))) * exp(-((e / (e > 0 ? 8 : 4)) ** 2)); };
    // → { p, n }: a skin's points with that done to them (spec: the body they were modelled in)
    function level(spec, P, N, T) {
        const { HO, HR, HK } = spec, c = cos(HR), s = sin(HR), p = Float32Array.from(P), n = Float32Array.from(N), E = 0.05; for (let i = 0; i < p.length; i += 3) { const X = (p[i] - HO[0]) / HK, Y = (p[i + 1] - HO[1]) / HK, x = X * c + Y * s, y = X * s - Y * c; if (x < 28 || x > 104 || y < 8 || y > 58) continue; const z = p[i + 2] / HK, all = (x, y, z) => sag(x, y, T) + part(x, y, z), d = all(x, y, z); if (abs(d) < 0.01) continue;
            const dx = (all(x + E, y, z) - d) / E, dy = (all(x, y + E, z) - d) / E, dz = (all(x, y, z + E) - d) / E, a = n[i] * c + n[i + 1] * s, b = (n[i] * s - n[i + 1] * c) / (1 + dy), a2 = a - dx * b, c2 = n[i + 2] - dz * b, l = hypot(a2, b, c2) || 1; p[i] += d * s * HK; p[i + 1] -= d * c * HK; n[i] = (a2 * c + b * s) / l; n[i + 1] = (a2 * s - b * c) / l; n[i + 2] = c2 / l; }
        return { p, n };
    }

    // The head's points in its own units (x from the occiput to the nose, y down, z), and which of them a face can move.
    function headCoords(m) {
        const { HO, HR, HK } = m.spec, n = m.p.length / 3, c = cos(HR), s = sin(HR), h = new Float32Array(n * 3), v = []; for (let i = 0; i < n; i++) { const X = (m.p[i * 3] - HO[0]) / HK, Y = (m.p[i * 3 + 1] - HO[1]) / HK; h[i * 3] = X * c + Y * s; h[i * 3 + 1] = X * s - Y * c; h[i * 3 + 2] = m.p[i * 3 + 2] / HK; const pc = m.piece[i]; if (pc === 3 || pc === 5 || (pc === 0 && m.grp[i] >= 1 && m.grp[i] <= 2 && h[i * 3] > 26)) v.push(i); }
        return { h, v: Uint32Array.from(v), c, s };
    }

    // ---- what a face does ------------------------------------------------------------------------------------
    // Besides the bones a pose may hold: lids (or eye) 0 shut … 1 open … 1.3 wide, or [right, left]; look [yaw + to her left, pitch + up]; pupil 0.15 … 0.95;
    // brow −1 (frown) … 1 (raised); lip 0 … 1, or [right, left]: the snarl; flare 0 … 1: the nostrils; tongue 0 … 1.6 out of the mouth: panting, or
    // { out, to: [x, y, z] in her space, curl, side }: licking; prick 0 … 1 (or [right, left]): the ears go up; ears: [back, fold, roll, turn, flick], see Body.leaf; flick alone too.
    const pair = (v, S, d = 0) => (v === undefined ? d : Array.isArray(v) ? v[S === 'R' ? 0 : 1] : v);
    function earOf(P, S) {
        const e = P['ear' + S] ?? P.ear ?? [0, 0], k = pair(P.prick, S), f = pair(P.flick, S); return [lerp(e[0] ?? 0, 0.06, k), lerp(e[1] ?? 0, 0.5, k), lerp(e[2] ?? 0, 0.05, k), lerp(e[3] ?? 0, 0.25, k), (e[4] ?? 0) + f];
    }
    // her ears, bent like leather for the pose (Body.leaf) and set on the head
    function hear(m, M, P, q) {
        if (m.eg === undefined) m.eg = m.piece.indexOf(2); if (m.eg < 0) return; const { spec } = m, { H } = spec, T = M[ID.head], C = (m.leaf ??= {}), c = cos(spec.HR), s = sin(spec.HR); let o = m.eg;
        for (const S of ['R', 'L']) { const e = earOf(P, S).map((v) => +v.toFixed(3)), key = e.join(), g = S === 'R' ? 1 : -1; let r = C[S]; if (r?.key !== key) { const l = Body.leaf(e, spec.size ? 1 : 0), N = l.p.length / 3, p = new Float32Array(N * 3), n = new Float32Array(N * 3); for (let i = 0; i < N; i++) { let a = H(l.p[i * 3], l.p[i * 3 + 1], l.p[i * 3 + 2] * g); if (spec.warp) a = spec.warp('head', a); p.set(a, i * 3); const x = l.n[i * 3], y = l.n[i * 3 + 1]; n[i * 3] = x * c + y * s; n[i * 3 + 1] = x * s - y * c; n[i * 3 + 2] = l.n[i * 3 + 2] * g; } r = C[S] = { key, p, n, N }; }
            for (let i = 0; i < r.N; i++) { const j = i * 3, k = (o + i) * 3, [x, y, z] = [r.p[j], r.p[j + 1], r.p[j + 2]], [a, b, d] = [r.n[j], r.n[j + 1], r.n[j + 2]]; for (let w = 0; w < 3; w++) { q.p[k + w] = T[w * 3] * x + T[w * 3 + 1] * y + T[w * 3 + 2] * z + T[9 + w]; q.n[k + w] = T[w * 3] * a + T[w * 3 + 1] * b + T[w * 3 + 2] * d; } } o += r.N; }
    }
    const LIPS = (x) => { const y = Body.Skull.LIP(x); return y + sag(x, y); };
    // The skin of a pose: { M, p, n }. What the face does is done on the skin at rest, so that it goes with whatever the bones do.
    function flesh(m, P) {
        const { spec } = m, M = Pose.bones(spec, P), W = (work[m.who] ??= {}), lipR = clamp(pair(P.lip, 'R')), lipL = clamp(pair(P.lip, 'L')), brow = P.brow ?? 0, flare = P.flare ?? 0, jaw = P.jaw ?? 0; let base = m.q ?? m.p, src = m;
        { // the points of the face
            const { h, v, c, s } = m.hc, HK = spec.HK, key = [lipR, lipL, brow, flare, round(jaw * 200)].join(); W.rest ??= Float32Array.from(base); W.nrm ??= Float32Array.from(m.qn ?? m.n);
            if (W.key !== key) { W.key = key; const Q = W.rest, off = [0, 0, 0], still = !lipR && !lipL && !brow && !flare; for (let e = 0; e < v.length; e++) { const i = v[e], pc = m.piece[i], x = h[i * 3], y = h[i * 3 + 1], z = h[i * 3 + 2], az = abs(z), k = z < 0 ? lipL : lipR; let dx = 0, dy = 0, dz = 0;
                if (pc === 5) { const up = m.bi[i * 4] === ID.head, H0 = max(spec.size ? 0.62 : 0, 1 - max(smooth(0.02, 0.16, jaw), k)), root = up ? 30.4 : 34, d = y - root; if (up ? d > 0 : d < 0) dy = -d * 0.62 * H0; }   // behind closed lips the teeth do not stand out
                else if (pc === 0 && !still) {
                    const u = (m.u[i] - 0.5) * 16, jw = m.grp[i] === 2;
                    if (k && !jw && x > 50 && x < 97) { const t = u > 0 ? clamp((LIPS(x) - y) / 15) : clamp(-u / 9), a = k * smooth(54, 74, x) * smooth(99, 90, x) * (1 - t) ** 1.15, up = 8.2 * a; dy -= up; dx -= 1.6 * a; dz += (0.9 * a + 0.9 * k * exp(-(((LIPS(x) - y - 10) / 5) ** 2)) * smooth(60, 74, x) * smooth(97, 88, x)) * smooth(0, 3, az); const w = Face.snarl(x, y, z, k); dy -= w * -0.25; dz += -w * 0.35 * smooth(1, 6, az); if (x > 88 && y > 14) { dx -= 0.8 * k; dy -= 1.1 * k * smooth(30, 18, y) * 1; } }
                    if (k && jw && x > 58) { const t = clamp(abs(u) / 6); dy += 1.5 * k * (1 - t) * smooth(58, 74, x); }
                    if (brow && x < 60 && y < 4) { const g = exp(-(((x - 45) / 8) ** 2) - ((y + 7) / 5) ** 2 - ((az - 9.5) / 5) ** 2); dy -= 2 * brow * g; dx += (brow < 0 ? 1.2 * -brow : 0) * g; dz += (brow < 0 ? brow * 0.8 : 0.3 * brow) * g; }
                    if (flare && x > 88) { const g = exp(-(((x - 96) / 5) ** 2) - ((y - 22.5) / 3.6) ** 2 - ((az - 5.2) / 2.6) ** 2); dz += 1.1 * flare * g; dy -= 0.4 * flare * g; }
                }
                if (k && x > 28 && x < 104) dy -= k * sag(x, y, SEAM[m.who]);   // a mouth at rest lies level; when the lip rises the seam goes back to where the snarl was modelled, and the lower teeth stand clear
                if (z < 0) dz = -dz; const o0 = m.q, ex = (dx * c + dy * s) * HK, ey = (dx * s - dy * c) * HK, ez = dz * HK, j = i * 3;
                if (!dx && !dy && !dz) { Q[j] = base[j]; Q[j + 1] = base[j + 1]; Q[j + 2] = base[j + 2]; continue; }
                if (o0) { const bn = NAMES[m.bi[i * 4]], p = [m.p[j], m.p[j + 1], m.p[j + 2]], a = spec.warp(bn, p), b = spec.warp(bn, [p[0] + ex, p[1] + ey, p[2] + ez]); Q[j] = base[j] + b[0] - a[0]; Q[j + 1] = base[j + 1] + b[1] - a[1]; Q[j + 2] = base[j + 2] + b[2] - a[2]; } else { Q[j] = base[j] + ex; Q[j + 1] = base[j + 1] + ey; Q[j + 2] = base[j + 2] + ez; } void off; }
                renormal(m, W, Q, still); }
            src = { ...m, q: W.rest, qn: W.nrm };
        }
        // how much of each point is trunk (a slim dog is drawn in there), from the weights at rest: taken from a pose it would depend on which drawing came first
        if (!m.trunk) { const T = m.trunk = new Float32Array(m.p.length / 3); for (let i = 0; i < T.length; i++) for (let e = 0; e < 4; e++) if (m.bi[i * 4 + e] < 3) T[i] += m.bw[i * 4 + e]; } src.trunk = m.trunk;
        // … and the height it is drawn in towards: the middle of its own trunk (a puppy with her mother's sank into the ground at every breath)
        if (m.mid === undefined) { let y = 0, w = 0; if (m.q) for (let i = 0; i < m.trunk.length; i++) { y += m.q[i * 3 + 1] * m.trunk[i]; w += m.trunk[i]; } m.mid = w ? y / w : 140; } src.mid = m.mid; const nk = nape(m, M); if (nk) src = { ...src, bi: nk.bi, bw: nk.bw }; const q = Pose.skin(src, M, W); W.p = q.p; W.n = q.n; if (nk) lower(m, M, nk, q, src.q ?? src.p); hear(m, M, P, q); lick(m, M, P, q); return { M, p: q.p, n: q.n };
    }
    // Her neck going down. The breastbone belongs to the ribs and stays with them; the throat's own skin does the bending and folds above it. At the
    // withers the skin comes down with the neck, and the two blades stand out of it, a dip between them. Only from where a galloping neck never goes.
    function nape(m, M) {
        const S = (m.nk ??= (() => {
            const g = m.spec.from ? skin(m.spec.from) : m, n = g.p.length / 3, bi = Uint8Array.from(m.bi), v = [], F = [], on = new Uint8Array(n), C = ID.chest, A = ID.neck1, B = ID.neck2;
            for (let i = 0; i < n; i++) {
                const X = g.p[i * 3], Y = 200 - g.p[i * 3 + 1], Z = abs(g.p[i * 3 + 2]); if (g.piece[i] || g.grp[i] === 1 || g.grp[i] === 2 || X < 222 || X > 314 || Y > 116) continue;
                const a = (X - 264) * 0.6 - (Y - 42) * 0.8, d = (X - 264) * 0.8 + (Y - 42) * 0.6; let c = -1, w = 0, low = 0; for (let k = 0; k < 4; k++) { const b = bi[i * 4 + k], q = m.bw[i * 4 + k]; if (b === C && q > 0) c = k; if (b === A || b === B) w += q; if (q < m.bw[i * 4 + low]) low = k; } if (c < 0) { c = low; if (m.bw[i * 4 + c] < 0.02) bi[i * 4 + c] = C; else c = -1; }
                const front = smooth(-4, 14, d), take = c < 0 || !w ? 0 : front * max(0, w - smooth(3, 19, a)) / w, back = smooth(6, -8, d) * smooth(-34, -20, a) * smooth(0, 0.16, w);
                const f = (q, r) => exp(-(((a - q) / r) ** 2)), fold = front * smooth(12, 22, d) * (0.9 * f(24, 3.2) - 1.3 * f(19.5, 1.7) - 1.1 * f(28.5, 1.7) + 0.6 * f(32.5, 3)) * w;
                const blade = exp(-(((X - 251) / 9) ** 2) - ((Z - 7.4) / 3.3) ** 2) * smooth(46, 30, Y) - 0.55 * exp(-(((X - 251) / 12) ** 2) - (Z / 3) ** 2) * smooth(46, 30, Y);
                if (take < 0.004 && back < 0.01 && abs(fold) < 0.01 && abs(blade) < 0.01) continue; v.push(i); F.push(c, take, back, fold, blade); on[i] = 1; }
            const t = []; for (let k = 0; k < m.t.length; k += 3) if (on[m.t[k]] || on[m.t[k + 1]] || on[m.t[k + 2]]) t.push(m.t[k], m.t[k + 1], m.t[k + 2]); return { v: Uint32Array.from(v), F: Float32Array.from(F), bi, bw: Float32Array.from(m.bw), t: Uint32Array.from(t), all: Uint32Array.from(new Set(t)) };
        })());
        // how far each half of the neck has left the line it stands in, down or to a side
        const turn = (a, b) => { const x = M[a], y = M[b], f = [0.6, 0.8, 0], g = [0, 1, 2].map((i) => y[i * 3] * f[0] + y[i * 3 + 1] * f[1]), e = [0, 1, 2].map((i) => x[i] * g[0] + x[3 + i] * g[1] + x[6 + i] * g[2]), down = f[1] * e[0] - f[0] * e[1]; return Math.acos(clamp(f[0] * e[0] + f[1] * e[1], -1, 1)) * smooth(-0.3, 0.1, down + abs(e[2]) * 0.6) + 0.8 * max(0, abs(e[2]) - 0.12); };
        const b1 = turn(ID.chest, ID.neck1), b2 = turn(ID.neck1, ID.neck2), k1 = smooth(0.95, 1.3, b1), k2 = smooth(0.55, 0.95, b2); S.k1 = k1; S.k2 = k2; S.b = [b1, b2]; const k = max(k1, k2); if (k < 0.01) return null;
        const { v, F, bw } = S; for (let j = 0; j < v.length; j++) { const i = v[j] * 4, c = F[j * 5], t = F[j * 5 + 1] * k; let got = 0; for (let e = 0; e < 4; e++) { const w = m.bw[i + e], b = S.bi[i + e]; if (b === ID.neck1 || b === ID.neck2) { bw[i + e] = w * (1 - t); got += w * t; } else bw[i + e] = w; } if (c >= 0) bw[i + c] += got; }
        return S;
    }
    function lower(m, M, S, q, R) {
        const { v, F, bi, bw, t } = S, { p, n } = q, k = max(S.k1, S.k2), was = sum(m, p, t), sc = m.spec.size ?? 1, Mb = M[ID.chest];
        for (let j = 0; j < v.length; j++) { const i = v[j], o = i * 3, back = F[j * 5 + 2] * (k + 0.22 * S.k1), fold = F[j * 5 + 3] * k * sc, bl = F[j * 5 + 4] * S.k1 * sc * 4.2;
            if (back > 0.01) { let x = 0, y = 0, z = 0; for (let e = 0; e < 4; e++) { const w = bw[i * 4 + e]; if (w <= 0) continue; const q = Pose.app(M[bi[i * 4 + e]], [R[o], R[o + 1], R[o + 2]]); x += q[0] * w; y += q[1] * w; z += q[2] * w; } p[o] += (x - p[o]) * back; p[o + 1] += (y - p[o + 1]) * back; p[o + 2] += (z - p[o + 2]) * back; }
            if (fold) for (let e = 0; e < 3; e++) p[o + e] += n[o + e] * fold; if (bl) for (let e = 0; e < 3; e++) p[o + e] += Mb[e * 3 + 1] * bl; }
        const now = sum(m, p, t); for (const i of S.all) { const o = i * 3, x = n[o] + now[o] - was[o], y = n[o + 1] + now[o + 1] - was[o + 1], z = n[o + 2] + now[o + 2] - was[o + 2], l = hypot(x, y, z) || 1; n[o] = x / l; n[o + 1] = y / l; n[o + 2] = z / l; }
    }
    // the light on the moved skin: normals of the face afresh from its triangles, as far as they differ from how it lay
    function renormal(m, W, Q, still) {
        const B = m.qn ?? m.n, N = W.nrm, { v } = m.hc; if (still) { for (const i of v) for (let j = 0; j < 3; j++) N[i * 3 + j] = B[i * 3 + j]; return; }
        if (!m.hc.t) { const on = new Uint8Array(m.p.length / 3); for (const i of v) if (!m.piece[i]) on[i] = 1; const t = []; for (let k = 0; k < m.t.length; k += 3) if (on[m.t[k]] || on[m.t[k + 1]] || on[m.t[k + 2]]) t.push(m.t[k], m.t[k + 1], m.t[k + 2]); m.hc.t = Uint32Array.from(t); m.hc.n0 = sum(m, m.q ?? m.p, m.hc.t); }
        const a = sum(m, Q, m.hc.t), b = m.hc.n0; for (const i of v) { if (m.piece[i]) continue; const j = i * 3, x = B[j] + a[j] - b[j], y = B[j + 1] + a[j + 1] - b[j + 1], z = B[j + 2] + a[j + 2] - b[j + 2], l = hypot(x, y, z) || 1; N[j] = x / l; N[j + 1] = y / l; N[j + 2] = z / l; }
    }
    function sum(m, p, t) { const n = new Float32Array(p.length); for (let i = 0; i < t.length; i += 3) { const a = t[i] * 3, b = t[i + 1] * 3, c = t[i + 2] * 3, ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2], X = uy * vz - uz * vy, Y = uz * vx - ux * vz, Z = ux * vy - uy * vx; for (const q of [a, b, c]) { n[q] += X; n[q + 1] += Y; n[q + 2] += Z; } } for (let i = 0; i < n.length; i += 3) { const l = hypot(n[i], n[i + 1], n[i + 2]); if (l) { n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; } } return n; }
    // The tongue: a strap along a curve. At rest it lies in the jaw; panting it runs out over the lower teeth, broad and flat at its end, and hangs; licking
    // it leaves the mouth narrow, reaches for a place and curls up against it.
    function lick(m, M, P, q) {
        const T = typeof P.tongue === 'object' ? P.tongue : { out: P.tongue ?? 0 }, out = P.muzzle && !(P.muzzle.off > 0.4) ? min(0.3, T.out ?? 0) : T.out ?? 0, { nu, nv } = Body.TONGUE; if (m.tg === undefined) { m.tg = m.piece.indexOf(4); } const i0 = m.tg; if (i0 < 0 || out <= 0.001) return;
        const { spec } = m, wp = spec.warp ?? ((_, p) => p), at = (x, y, z) => Pose.app(M[ID.jaw], wp('jaw', spec.H(x, y, z))), J = P.jaw ?? 0, side = T.side ?? 0, ws = wp === spec.warp ? hypot(...at(60, 30, 3).map((v, i) => v - at(60, 30, 0)[i])) / 3 : spec.HK; let C;
        if (T.to) { // to a place in her space
            const a = at(56, 32.4, 0), b = at(78, 30.6, side), c = at(89, 29.6, side), G = a.map((v, i) => lerp(at(86, 30.6, 0)[i], T.to[i], clamp(out))), d = Face.unit(c.map((v, i) => v - b[i])), L = hypot(...G.map((v, i) => v - c[i])), up = Face.unit(at(80, 20, 0).map((v, i) => v - at(80, 30, 0)[i])), cu = T.curl ?? 0.5, e = c.map((v, i) => v + d[i] * L * 0.55 - up[i] * L * 0.12), n = G.map((v, i) => v + up[i] * cu * 7 * ws + d[i] * cu * 1.5 * ws); C = [at(44, 33.4, 0), a, b, c, e, G, n]; }
        else { const o = out, len = 26 * o, sag = lerp(0.3, 1, smooth(0.2, 1.1, o)); C = [at(44, 33.4, 0), at(58, 32.2, 0), at(72, 30.8, side * 0.4), at(83, 29.8, side * 0.8), at(90 + 1.5 * o, 30 - 0.6 * o, side * 1.3)]; const down = [0, -1, 0], e = C[4], f = Face.unit(C[4].map((v, i) => v - C[3][i])), sd = Face.unit(at(85, 30, side || 0.001).map((v, i) => v - at(85, 30, 0)[i])); for (let k = 1; k <= 3; k++) { const u = k / 3, a = u * sag * 1.45; C.push(e.map((v, i) => v + len * ws * u * (f[i] * cos(a) * 0.86 + down[i] * sin(a) * 0.9 + sd[i] * abs(side) * 0.12 * u))); } void J; }
        const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), n = C.length, pt = (u) => { const f = clamp(u) * (n - 1), k = min(n - 2, floor(f)), t = f - k; return [0, 1, 2].map((j) => cr(C[max(0, k - 1)][j], C[k][j], C[k + 1][j], C[min(n - 1, k + 2)][j], t)); }, zz = Face.unit(at(70, 30, 4).map((v, i) => v - at(70, 30, 0)[i])), wide = T.to ? 0.86 : lerp(1, 1.12, clamp(out)), p = q.p, N = q.n;
        for (let i = 0; i <= nu; i++) { const u = i / nu, c = pt(u), a = pt(u + 0.01), b = pt(u - 0.01), t = Face.unit(a.map((v, j) => v - b[j])), s = Face.unit(zz.map((v, j) => v - t[j] * Face.dot(zz, t))), g = Face.cross(s, t), end = u > 0.84 ? sqrt(max(0.002, 1 - ((u - 0.84) / 0.16) ** 2)) : 1, w = 5 * ws * end * lerp(0.92, wide, smooth(0.4, 0.85, u)), h = 1.7 * ws * end * lerp(1.5, 0.62, u), cup = (T.to ? 0.2 : 0.34) * smooth(0.3, 0.7, u);
            for (let j = 0; j < nv; j++) { const f = j / nv * PI * 2, cs = cos(f), sn = sin(f), gr = sn > 0 ? 1 - 0.55 * exp(-((cs / 0.2) ** 2)) : 1, o = w * cs, r = h * sn * gr + cup * o * o / w * 0.7, k = (i0 + i * nv + j) * 3, nx = cs / w, ny = sn / h, nl = hypot(nx, ny) || 1; for (let e = 0; e < 3; e++) { p[k + e] = c[e] + s[e] * o + g[e] * r; N[k + e] = (s[e] * nx + g[e] * ny) / nl; } } }
    }

    // ---- what is painted on the skin, kept as distances in the standing drawing's plane --------------------
    const outline = (pts) => { // the drawing's own curve through the points, as short segments
        const o = []; let x = 0, y = 0; const to = (a, b) => { o.push([a, b]); x = a; y = b; };
        Galga.closed({ moveTo: to, lineTo: to, closePath() {}, bezierCurveTo(a, b, c, d, e, f) { const X = x, Y = y; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; to(u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f); } }, quadraticCurveTo(a, b, e, f) { const X = x, Y = y; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; to(u * u * X + 2 * u * t * a + t * t * e, u * u * Y + 2 * u * t * b + t * t * f); } } }, pts); return o;
    };
    // → (x, y): how far inside (positive) the shapes a point is
    function sdf(polys, pad = 8) {
        const L = polys.map(outline); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of L) for (const [x, y] of p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
        x0 -= pad; y0 -= pad; const w = ceil(x1 + pad - x0) + 1, h = ceil(y1 + pad - y0) + 1, V = new Float32Array(w * h);
        for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const X = x0 + k, Y = y0 + j; let d = 1e9, on = false; for (const p of L) { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [ax, ay] = p[a], [bx, by] = p[b], ex = bx - ax, ey = by - ay, t = clamp(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey || 1)), q = hypot(X - ax - ex * t, Y - ay - ey * t); if (q < d) d = q; if ((ay > Y) !== (by > Y) && X < (bx - ax) * (Y - ay) / (by - ay) + ax) c = !c; } on ||= c; } V[i] = on ? d : -d; }
        return (x, y) => { const u = x - x0, v = y - y0, i = clamp(floor(u), 0, w - 2), j = clamp(floor(v), 0, h - 2), q = j * w + i; if (u < 0 || v < 0 || u > w - 1 || v > h - 1) return -pad; const a = u - i, b = v - j; return (V[q] * (1 - a) + V[q + 1] * a) * (1 - b) + (V[q + w] * (1 - a) + V[q + w + 1] * a) * b; };
    }
    let MARKS = null; const figures = {};
    const marks = () => { if (MARKS) return MARKS; const d = Galga.D.stand({ number: 1 }), j = d.jacket, a = sdf([j.p]), h = sdf([j.hole], 14); return (MARKS = { cap: sdf(d.cap), spots: sdf(d.spots), jacket: (x, y) => min(a(x, y), -h(x, y), y > 36 ? 99 : max(((257 - x) * 11 + (y - 13) * 3) / 11.4, y - 22)), num: j.num, box: j.p, body: a }); };
    // the figure on the jacket, as an alpha map
    function figure(draw, n) {
        const id = String(draw.length) + draw.name + n; if (figures[id]) return figures[id]; const c = document.createElement('canvas'), R = 26, k = 8; c.width = c.height = R * 2 * k; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, R * k, R * k); g.fillStyle = '#000'; draw(g, n);
        const D = g.getImageData(0, 0, c.width, c.height).data, w = c.width, V = new Float32Array(w * w); for (let i = 0; i < w * w; i++) V[i] = D[i * 4 + 3] / 255;
        return (figures[id] = (x, y) => { const u = (x + R) * k - 0.5, v = (y + R) * k - 0.5; if (u < 0 || v < 0 || u >= w - 1 || v >= w - 1) return 0; const i = u | 0, j = v | 0, q = j * w + i, a = u - i, b = v - j; return (V[q] * (1 - a) + V[q + 1] * a) * (1 - b) + (V[q + w] * (1 - a) + V[q + w + 1] * a) * b; });
    }

    // ---- the race jacket ------------------------------------------------------------------------------------
    // A cloth of its own, not paint on the skin. The trunk is measured in every pose along a line that runs through it, from the loin to the base of the
    // neck: how far out the skin is all round. The cloth is that shape drawn tight (it spans the hollows, lies over the shoulder that slides under it), a
    // little further out; its armhole follows the leg half way, so behind a leg that goes back it is pushed together and falls into folds that run from
    // the armhole to the back and to the band, and before it is pulled smooth. pose: jacket: { loose 0 … 2 (1), flap: 0 … 1 how the wind takes its back hem, wind: 0 … 1 the phase }.
    const Cloth = (() => {
        const AXIS = [[176, 149], [204, 142], [232, 136.5], [256, 138], [274, 147], [288, 163], [297, 182], [301, 200], [304, 216]], NS = 86, NA = 132, STEP = 2, K2 = 2, MS = (NS - 1) * K2 + 1, MA = NA * K2, TAU = PI * 2, I3 = [0, 1, 2], HOLE = [268, 104], BAND = 241, BTOP = 112, fr = (x) => x - floor(x);
        const rot = (M, v) => I3.map((r) => M[r * 3] * v[0] + M[r * 3 + 1] * v[1] + M[r * 3 + 2] * v[2]), dt = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], uni = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
        // the line at rest, a point every STEP units
        const line = (() => { const P = [], cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); for (let i = 0; i < AXIS.length - 1; i++) { const [a, b, c, d] = [AXIS[max(0, i - 1)], AXIS[i], AXIS[i + 1], AXIS[min(AXIS.length - 1, i + 2)]]; for (let j = 0; j < 40; j++) P.push([cat(a[0], b[0], c[0], d[0], j / 40), cat(a[1], b[1], c[1], d[1], j / 40)]); } const o = [P[0]]; let s = 0; for (let i = 1; i < P.length && o.length < NS; i++) { s += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (s >= STEP) { o.push(P[i]); s -= STEP; } } while (o.length < NS) { const a = o[o.length - 1], b = o[o.length - 2]; o.push([2 * a[0] - b[0], 2 * a[1] - b[1]]); } return o; })();
        // the line in a pose, with its frames: along, up, to her right. It gives between loin and chest over the same stretch as the skin does (its weights): bent in a hand's breadth it doubled back on itself when she gathers, and the cloth was torn across her back
        function frames(M) {
            const C = new Float32Array(NS * 3), T = new Float32Array(NS * 3), U = new Float32Array(NS * 3), Z = new Float32Array(NS * 3), P = line.map(([x, y]) => { const l = smooth(214, 172, x), n = 0.15 * smooth(272, 300, x), c = 1 - l - n, W = [[ID.loin, l], [ID.chest, c], [ID.neck1, n]], p = [0, 0, 0], z = [0, 0, 0]; for (const [b, w] of W) if (w > 0) { const a = Pose.app(M[b], [x, y, 0]), d = rot(M[b], [0, 0, 1]); for (const i of I3) { p[i] += a[i] * w; z[i] += d[i] * w; } } return { p, z }; });
            for (let i = 0; i < NS; i++) { const a = P[max(0, i - 1)].p, b = P[min(NS - 1, i + 1)].p, t = uni(b.map((v, k) => v - a[k])), u = uni(crs(P[i].z, t)), z = crs(t, u); for (const k of I3) { C[i * 3 + k] = P[i].p[k]; T[i * 3 + k] = t[k]; U[i * 3 + k] = u[k]; Z[i * 3 + k] = z[k]; } } return { C, T, U, Z };
        }
        const OUT = [0, 0, 0];
        // a point → [place along the line (in samples), angle round it (0 up, + to her right), how far out]
        function where(F, x, y, z, f) {
            const { C, T, U, Z } = F; let i = 0, g = 0, a = 0, b = 0, c = 0; for (let k = 0; k < 5; k++) { f = clamp(f, 0, NS - 1.001); i = floor(f) * 3; g = f - floor(f); a = x - C[i] - (C[i + 3] - C[i]) * g; b = y - C[i + 1] - (C[i + 4] - C[i + 1]) * g; c = z - C[i + 2] - (C[i + 5] - C[i + 2]) * g; if (k === 4) break; const d = a * (T[i] + (T[i + 3] - T[i]) * g) + b * (T[i + 1] + (T[i + 4] - T[i + 1]) * g) + c * (T[i + 2] + (T[i + 5] - T[i + 2]) * g); f += d / STEP * 0.72; }
            const u = a * U[i] + b * U[i + 1] + c * U[i + 2], v = a * Z[i] + b * Z[i + 1] + c * Z[i + 2]; OUT[0] = f; OUT[1] = Math.atan2(v, u); OUT[2] = hypot(u, v); return OUT;
        }
        const wrap = (j) => ((j % NA) + NA) % NA, get = (R, f, a) => { f = clamp(f, 0, NS - 1.001); const q = a / TAU * NA, i = floor(f), j = floor(q), u = f - i, v = q - j, a0 = wrap(j), a1 = wrap(j + 1); return (R[i * NA + a0] * (1 - v) + R[i * NA + a1] * v) * (1 - u) + (R[(i + 1) * NA + a0] * (1 - v) + R[(i + 1) * NA + a1] * v) * u; };
        const soft = (R) => { const o = new Float32Array(R.length); for (let i = 0; i < NS; i++) { const u = max(0, i - 1) * NA, c = i * NA, d = min(NS - 1, i + 1) * NA; for (let j = 0; j < NA; j++) { const l = wrap(j - 1), r = wrap(j + 1); o[c + j] = (R[c + j] * 4 + (R[c + l] + R[c + r] + R[u + j] + R[d + j]) * 2 + R[u + l] + R[u + r] + R[d + l] + R[d + r]) / 16; } } return o; };
        const fill = (R) => { for (let k = 0; k < 12; k++) { let left = 0; const o = Float32Array.from(R); for (let i = 0; i < NS; i++) for (let j = 0; j < NA; j++) { if (R[i * NA + j] > 0) continue; let s = 0, n = 0; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = i + a, v = q < 0 || q >= NS ? 0 : R[q * NA + wrap(j + b)]; if (v > 0) { s += v; n++; } } if (n) o[i * NA + j] = s / n; else left++; } R.set(o); if (!left) break; } return R; };
        // cloth drawn tight round each section: the hull of the skin there. o: how tight (0 the skin … 1)
        function taut(R, o) {
            const S = new Float32Array(R.length), X = new Float64Array(NA), Y = new Float64Array(NA); for (let i = 0; i < NS; i++) {
                const k = i * NA; for (let j = 0; j < NA; j++) { X[j] = R[k + j] * cos(j / NA * TAU); Y[j] = R[k + j] * sin(j / NA * TAU); } let st = 0; for (let j = 1; j < NA; j++) if (R[k + j] > R[k + st]) st = j; const H = []; for (let q = 0; q <= NA; q++) { const j = (st + q) % NA; while (H.length > 1) { const a = H[H.length - 2], b = H[H.length - 1]; if ((X[b] - X[a]) * (Y[j] - Y[a]) - (Y[b] - Y[a]) * (X[j] - X[a]) <= 0) H.pop(); else break; } H.push(j); }
                for (let q = 0; q < H.length - 1; q++) { const a = H[q], b = H[q + 1], n = (b - a + NA) % NA || NA; for (let e = 0; e < n; e++) { const j = (a + e) % NA, c = cos(j / NA * TAU), d = sin(j / NA * TAU), ex = X[b] - X[a], ey = Y[b] - Y[a], D = c * ey - d * ex, r = abs(D) < 1e-6 ? R[k + j] : (X[a] * ey - Y[a] * ex) / D; S[k + j] = lerp(R[k + j], clamp(r, R[k + j], R[k + j] + 26), o); } }
            } return S;
        }
        // what never changes: which points of the skin lie under it or near it, where they are at rest, the cloth's own places
        // how far inside the cloth's edge a place of it is (its cut is the drawing's, seen from the side; round the breast it goes on as it is there)
        const edge = (K0, x, y) => K0.jacket(min(x, 303.5), 200 - y);
        const cut = (m, K0) => m.cut ?? (m.cut = (() => {
            const F = frames(m.spec.joints ? Array.from({ length: 40 }, () => [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0]) : []), n = m.p.length / 3, L = [], low = [ID.radR, ID.radL, ID.mcpR, ID.mcpL, ID.fpawR, ID.fpawL, ID.femR, ID.femL], hum = [ID.humR, ID.humL], R0 = new Float32Array(NS * NA);
            for (let i = 0; i < n; i++) { if (m.piece[i]) continue; const x = m.p[i * 3], y = m.p[i * 3 + 1], z = m.p[i * 3 + 2]; if (x < 172 || x > 322 || y < 78) continue; let lo = 0, hu = 0, hd = 0; for (let k = 0; k < 4; k++) { const b = m.bi[i * 4 + k], w = m.bw[i * 4 + k]; if (b === ID.head) hd += w; if (low.includes(b)) lo += w; if (hum.includes(b)) hu += w; } if (lo > 0.35) continue; let bi = 0, bd = 1e9; for (let k = 0; k < NS; k += 3) { const d = (line[k][0] - x) ** 2 + (line[k][1] - y) ** 2; if (d < bd) { bd = d; bi = k; } } const q = where(F, x, y, z, bi); if (q[2] > 70) continue; const e = { i, f: q[0], a: q[1], r: q[2], hu, hd: smooth(0.3, 0, hd), lw: m.lw[i], d: edge(K0, x, y) }; L.push(e); const c = clamp(floor(q[0] + 0.5), 0, NS - 1) * NA + wrap(floor(q[1] / TAU * NA + 0.5)); if (e.lw < 0.75 && e.r > R0[c]) R0[c] = e.r; }
            fill(R0); let S0 = soft(R0); for (let k = 0; k < 4; k++) { const b = soft(S0); for (let i = 0; i < b.length; i++) S0[i] = max(R0[i] * 0.4 + b[i] * 0.6, b[i]); } // the coarse grid measures her; the cloth itself has twice its threads
            const rest = new Float32Array(MS * MA * 3), DF = new Float32Array(MS * MA), D = new Float32Array(NS * NA), NK = new Float32Array(NS * NA); for (let i = 0; i < MS; i++) for (let j = 0; j < MA; j++) { const k = i * MA + j, a = j / MA * TAU, r = get(S0, i / K2, a), c = min(NS - 2, floor(i / K2)), g = i / K2 - c; for (const z of I3) rest[k * 3 + z] = lerp(F.C[c * 3 + z], F.C[c * 3 + 3 + z], g) + r * (cos(a) * lerp(F.U[c * 3 + z], F.U[c * 3 + 3 + z], g) + sin(a) * lerp(F.Z[c * 3 + z], F.Z[c * 3 + 3 + z], g)); DF[k] = edge(K0, rest[k * 3], rest[k * 3 + 1]); if (i % K2 === 0 && j % K2 === 0) { const c = i / K2 * NA + j / K2, x = rest[k * 3]; D[c] = DF[k]; NK[c] = x > 245 ? -K0.body(min(x, 303.5), 200 - rest[k * 3 + 1]) : -9; } }   // NK: how far beyond the collar
            const t = []; for (let i = 0; i < MS - 1; i++) for (let j = 0; j < MA; j++) { const a = i * MA + j, b = i * MA + (j + 1) % MA, c = a + MA, d = b + MA; if (max(DF[a], DF[b], DF[c], DF[d]) < -1.5) continue; t.push(a, b, d, a, d, c); }
            const h = [HOLE, [291, 108], [BAND, BTOP + 1]].map(([x, y]) => { const q = where(F, x, y, 20, 45); return { f: q[0], a: q[1] }; }); for (const e of L) e.near = hypot(m.p[e.i * 3] - 291, m.p[e.i * 3 + 1] - 108) < 9 && e.lw > 0.5 ? 1 : hypot(m.p[e.i * 3] - HOLE[0], m.p[e.i * 3 + 1] - HOLE[1]) < 16 && e.lw > 0.5 ? 0 : -1; // the skin that goes with a hind leg: when the leg comes forward it lies outside the cloth, and says nothing of how wide the trunk is
            // th: skin of a hind leg · nk: of the neck, beyond the collar · hd (above): 0 on the head, which the cloth never touches
            for (const e of L) { e.th = m.hw[e.i] > 0.08; e.nk = e.lw < 0.5 && e.d < -1 && e.f > 45; } return { L, rest, D, NK, DF, t: Uint32Array.from(t), S0, h };
        })());
        // → { p, n (the skin, lifted to the cloth where it is covered), mesh: { p, n, t, rest } }
        function drape(m, q, P, K0) {
            const J = cut(m, K0), O = P.jacket && typeof P.jacket === 'object' ? P.jacket : {}, loose = O.loose ?? 1, F = frames(q.M), R = new Float32Array(NS * NA), RM = new Float32Array(NS * NA), RN = new Uint16Array(NS * NA), RO = new Float32Array(NS * NA), RQ = new Uint16Array(NS * NA), N = J.L.length, at = new Float32Array(N * 3), mv = [0, 1, 2, 3].map(() => [0, 0, 0]);
            for (let e = 0; e < N; e++) { const l = J.L[e], i = l.i * 3, w = where(F, q.p[i], q.p[i + 1], q.p[i + 2], l.f); at[e * 3] = w[0]; at[e * 3 + 1] = w[1]; at[e * 3 + 2] = w[2]; if (l.near >= 0) { const k = l.near * 2 + (l.a > 0 ? 0 : 1); let da = w[1] - l.a; if (da > PI) da -= TAU; if (da < -PI) da += TAU; if (abs(da) < 1.2) { mv[k][0] += w[0] - l.f; mv[k][1] += da; mv[k][2]++; } } }
            // how the cloth goes with each leg: at the armhole and over the point of the shoulder → [along, round] at a place (f, a) of it
            const sh = mv.map(([a, b, n], k) => (n ? [clamp(a / n, -15, 15) * (k < 2 ? 0.55 : 0.6), clamp(b / n, -0.6, 0.6) * (k < 2 ? 0.5 : 0.5)] : [0, 0])), sF = [14, 20], sA = [0.75, 0.75], G2 = [0, 0, 0, 0];
            const lo = rot(q.M[ID.loin], [1, 0, 0]), ch = rot(q.M[ID.chest], [1, 0, 0]), back0 = -5 * smooth(3, 8.5, min(mv[2][0] / (mv[2][2] || 1), mv[3][0] / (mv[3][2] || 1))) * smooth(0.14, 0.05, dt(crs(ch, lo), rot(q.M[ID.chest], [0, 0, 1])));   // at full reach the neck lies in line with the back: the breast of the cloth stays at the foot of the neck, it does not run out along the throat
            const nod = smooth(1.03, 1.08, Math.acos(clamp(dt(ch, rot(q.M[ID.neck1], [1, 0, 0])), -1, 1)));   // a neck let down further than any stride at full speed does (a tired one): its throat comes before the breast. It lies outside the cloth there and says nothing of how wide the chest is: measured with it, the cloth ran out under the throat as far as the jaw
            const slide = (f, a) => { let x = 0, y = 0, W2 = 0, near = 0; if (a > PI) a -= TAU; for (let k = 0; k < 4; k++) { const h = J.h[k >> 1]; let da = a - (k & 1 ? -h.a : h.a); if (da > PI) da -= TAU; if (da < -PI) da += TAU; const w = exp(-0.5 * (((f - h.f) / sF[k >> 1]) ** 2 + (da / sA[k >> 1]) ** 2)) * (k < 2 ? 1 : 1 - 0.95 * smooth(PI - 0.8, PI - 0.05, abs(a))); x += w * sh[k][0]; y += w * sh[k][1]; W2 += w; if (k < 2) near = max(near, w); } const k = 1 / max(1, W2); G2[0] = x * k + (back0 ? back0 * exp(-0.5 * ((f - 64) / 7) ** 2) * smooth(PI - 0.6, PI - 0.1, abs(a)) : 0); G2[1] = y * k; G2[2] = near; return G2; };
            const inner = (f, a) => { let g = slide(f, a); for (let k = 0; k < 9; k++) { const x = g[0], y = g[1]; g = slide(f - x, a - y); g[0] = (g[0] + x) / 2; g[1] = (g[1] + y) / 2; } return g; };   // the place of the cloth that has come to (f, a)
            for (let e = 0; e < N; e++) { const l = J.L[e]; if (l.th) continue; const w = [at[e * 3], at[e * 3 + 1], at[e * 3 + 2]], g = l.lw > 0.5 ? inner(w[0], w[1]) : null, on = g ? get(J.D, w[0] - g[0], w[1] - g[1]) : 9;
                const r = l.lw > 0.5 ? min(w[2], get(J.S0, w[0], w[1]) + 3 + 40 * smooth(-9, -2, on)) : l.nk && nod ? min(w[2], get(J.S0, w[0], w[1]) + 2 + 60 * max((1 - nod) ** 3, smooth(PI - 0.8, PI - 1.3, abs(w[1])))) : w[2], x = clamp(floor(w[0] + 0.5), 0, NS - 1), y = wrap(floor(w[1] / TAU * NA + 0.5)), c = x * NA + y; if (r > R[c]) R[c] = r; RM[c] += r; RN[c]++; if (l.lw < 0.01) { RO[c] += r; RQ[c]++; } }
            for (let i = 0; i < R.length; i++) { if (RN[i]) RM[i] /= RN[i]; if (RQ[i]) RO[i] /= RQ[i]; } const R1 = fill(RM); fill(RO); fill(R); let S = soft(taut(soft(R), 0.9)); for (let i = 0; i < R.length; i++) R[i] = max(R[i], S[i] - 0.6); for (let k = 0; k < 8; k++) { const b = soft(S); for (let i = 0; i < b.length; i++) S[i] = max(R[i] * 0.55 + b[i] * 0.45, b[i]); } S = soft(S);
            const p = new Float32Array(MS * MA * 3), nn = new Float32Array(MS * MA * 3), H = new Float32Array(NS * NA), HI = new Float32Array(NS * NA), FO = new Float32Array(MS * MA).fill(-9), HE = new Float32Array(MS * MA), nz = Face.noise, vd = (x) => { const u = fr(x); return min(u, 1 - u); };
            // how the back bends under it: arched, it is gathered over the belly
            const bow = clamp((lo[0] * ch[1] - lo[1] * ch[0]) * -1.6, -1, 1), G = [F.C, F.U, F.Z];
            for (let q0 = 0; q0 < MS; q0++) for (let j = 0; j < MA; j++) {
                const k = q0 * MA + j, rest = J.DF[k], i = q0 / K2, a0 = j / MA * TAU, a = a0 > PI ? a0 - TAU : a0, sd = a >= 0 ? 0 : 1, h = J.h[0], df = (i - h.f) / sF[0], g0 = slide(i, a), w = g0[2], f2 = i + g0[0], a2 = a + g0[1]; let r = get(S, f2, a2), e = 0, thin = 0; { const col = smooth(12, 3, rest) * smooth(252, 264, J.rest[k * 3]) * smooth(1.5, 0.9, abs(a)); if (col > 0) { r = lerp(r, min(r, get(R1, f2, a2) - 0.1), col); thin = 0.6 * col; } }   // the collar lies on the nape
                if (rest > -3) {
                // pushed together (+) or pulled (−) along the trunk; round and out from the armhole
                const push = df * w * sh[sd][0] / sF[0], X = (i - h.f) * STEP, Y = (abs(a) - abs(h.a)) * 24, rho = hypot(X, Y), psi = Math.atan2(Y, X), sq = clamp(push * 5.5, 0, 1), pl = clamp(-push * 5, 0, 1), s0 = sd * 9, ridge = (x) => { const u = 2 * fr(x) - 1; return 1 - u * u; };   // round on top, a sharp valley between
                // Pushed together, cloth stands in waves across the push: they go round the armhole, one behind the other. Pulled, it is drawn in straight lines out from it.
                const at = smooth(14, 21, rho), bt = J.h[2], bx = (i - bt.f) * STEP, by = (abs(a) - bt.a) * 24, br = hypot(bx, by), xb = J.rest[k * 3], side = smooth(0.5, 1.1, abs(a)) * smooth(2.75, 2.3, abs(a)) * (1 - 0.6 * smooth(17, 9, abs(xb - 224))), far = smooth(5, 15, br);
                const x1 = (rho - 24) / 9.6 + 0.8 * nz(psi * 0.9 + s0, rho * 0.03, 91), A1 = loose * (3.6 * sq + 0.22) * at * smooth(52, 30, rho) * (0.5 + 0.7 * nz(psi * 1.1 + 4, rho * 0.02 + s0, 92)) * side * far, x2 = psi * 2.1 + 0.5 * nz(rho * 0.04, psi + s0, 95), A2 = loose * (1.8 * pl + 0.1) * at * smooth(46, 26, rho) * side * far;
                // hanging: two or three long folds from the withers down to the band's end, and short ones that the band gathers
                const hang = X * 0.8 + Y * 0.42, x3 = hang / 20 + 0.6 * nz(Y * 0.025 + s0, X * 0.02, 93), A3 = loose * 1.5 * (0.55 + 0.9 * sq) * smooth(0.36, 0.66, nz(hang * 0.06 + s0, (Y - X) * 0.016, 96)) * side * far, x4 = Math.atan2(bx, -by) * 1.6 + 0.3 * nz(br * 0.07, s0, 94), A4 = loose * 2.3 * smooth(1.4, 5, br) * exp(-br / 12) * smooth(8, -4, by), PULL = [0.24, 0.7, 1.05, 0.42, 0.12, 0.3], pull = (n) => PULL[(((n + (sd ? 2 : 3)) % 6) + 6) % 6], v4 = pull(round(x4)), r4 = 0.5 * (pull(floor(x4)) + pull(floor(x4) + 1));   // no two of them pull alike
                e = loose * 0.35 * nz(X * 0.05 + s0, a * 1.3, 97) + A1 * ridge(x1) + A2 * ridge(x2) + A3 * ridge(x3) + A4 * r4 * ridge(x4); FO[k] = max(1.5 * (A1 - 0.35) - hypot(vd(x1) * 9.6, 0.55), 1.4 * (A2 - 0.35) - hypot(vd(x2) * rho / 2.1, 0.55), 1.5 * (A3 - 0.75) - hypot(vd(x3) * 20, 0.55), 1.3 * (A4 * v4 - 0.35) - hypot(vd(x4) * br / 1.6, 0.55));
                e -= 0.75 * exp(-(((xb - BAND) / 3.4) ** 2)) * smooth(bt.a - 0.02, bt.a + 0.2, abs(a));
                e += loose * (max(0, bow) * 1.5 * smooth(1.2, 2.2, abs(a)) + max(0, -bow) * 1.2 * smooth(1.2, 0.3, abs(a))) * smooth(238, 222, xb) * ridge(xb * 0.115 + 0.5 * nz(a * 2, 3, 95));
                if (O.flap) e += O.flap * 5 * smooth(16, 0, rest) * smooth(222, 200, xb) * (0.35 + 0.65 * sin(TAU * (O.wind ?? 0) + a * 3 + 1.4 * sin(a * 2))) * smooth(2.4, 1.2, abs(a));
                e *= smooth(-1.5, 3, rest) * 0.75 + 0.25; }
                HE[k] = e + 1.15; const o = r + 1.15 - thin + e, c = floor(clamp(f2, 0, NS - 1.001)), g = clamp(f2, 0, NS - 1.001) - c, cs = cos(a2), sn = sin(a2); if (q0 % K2 === 0 && j % K2 === 0) { HI[i * NA + j / K2] = o; H[i * NA + j / K2] = o - max(0, e); } for (const z of I3) p[k * 3 + z] = lerp(G[0][c * 3 + z], G[0][c * 3 + 3 + z], g) + o * (cs * lerp(G[1][c * 3 + z], G[1][c * 3 + 3 + z], g) + sn * lerp(G[2][c * 3 + z], G[2][c * 3 + 3 + z], g));
            }
            for (let i = 0; i < MS; i++) for (let j = 0; j < MA; j++) { const k = (i * MA + j) * 3; if (J.DF[k / 3] < -4) continue; const a = max(0, i - 1) * MA + j, b = min(MS - 1, i + 1) * MA + j, c = i * MA + (j + MA - 1) % MA, d = i * MA + (j + 1) % MA, m0 = floor(i / K2) * 3, x1 = p[b * 3] - p[a * 3], y1 = p[b * 3 + 1] - p[a * 3 + 1], z1 = p[b * 3 + 2] - p[a * 3 + 2], x2 = p[d * 3] - p[c * 3], y2 = p[d * 3 + 1] - p[c * 3 + 1], z2 = p[d * 3 + 2] - p[c * 3 + 2]; let x = y2 * z1 - z2 * y1, y = z2 * x1 - x2 * z1, z = x2 * y1 - y2 * x1; const l = hypot(x, y, z) || 1, o = x * (p[k] - F.C[m0]) + y * (p[k + 1] - F.C[m0 + 1]) + z * (p[k + 2] - F.C[m0 + 2]) < 0 ? -1 / l : 1 / l; nn[k] = x * o; nn[k + 1] = y * o; nn[k + 2] = z * o; }
            // The point of the shoulder goes further forward than the cloth can follow: it stood out over the neck, beyond the collar, as a loose lump. There the skin runs smoothly from the cloth's edge down to the neck
            // (BR: how far out, BN: how it faces), and the shoulder stays under it.
            const BR = Float32Array.from(RO), BN = I3.map(() => new Float32Array(NS * NA)); { for (let i = 30; i < NS; i++) for (let j = 0; j < NA; j++) { const c = i * NA + j, d = S[c] - RO[c]; if (d <= 0.2) continue; const a = j / NA * TAU, g = inner(i, a); BR[c] += d * smooth(14, -1, get(J.NK, i - g[0], a - g[1])); } BR.set(soft(soft(BR)));
                const at3 = (i, j, o) => { const r = BR[i * NA + wrap(j)], a = j / NA * TAU, cs = cos(a), sn = sin(a); for (const z of I3) o[z] = F.C[i * 3 + z] + r * (cs * F.U[i * 3 + z] + sn * F.Z[i * 3 + z]); return o; }, A = [0, 0, 0], B = [0, 0, 0], C = [0, 0, 0], D = [0, 0, 0]; for (let i = 30; i < NS; i++) for (let j = 0; j < NA; j++) { at3(max(0, i - 1), j, A); at3(min(NS - 1, i + 1), j, B); at3(i, j - 1, C); at3(i, j + 1, D); const v = uni(crs(D.map((q, z) => q - C[z]), B.map((q, z) => q - A[z]))), a = j / NA * TAU, o = I3.map((z) => cos(a) * F.U[i * 3 + z] + sin(a) * F.Z[i * 3 + z]), s0 = dt(v, o) < 0 ? -1 : 1, m = lerp(0.4, 1, smooth(PI - 0.7, PI - 0.25, a > PI ? TAU - a : a)); for (const z of I3) BN[z][i * NA + j] = lerp(v[z] * s0, o[z], m); } for (const z of I3) BN[z].set(soft(soft(BN[z]))); }
            // the skin that is covered: lifted to just under the cloth, so nothing comes through and an ink line runs where the cloth ends
            const fore = [2, 3].map((k) => smooth(1, 4, mv[k][0] / (mv[k][2] || 1))), over = [], p2 = Float32Array.from(q.p), n2 = Float32Array.from(q.n); for (let e = 0; e < N; e++) {
                const l = J.L[e], i = l.i * 3, a = at[e * 3 + 1], f = at[e * 3], g0 = inner(f, a), f0 = f - g0[0], a0 = a - g0[1], on = get(J.D, f0, a0);
                if (on < 1.6 && !l.th) { const nk = get(J.NK, f0, a0), q1 = nk > -1.8 && (nk < 16 || l.lw > 0) ? smooth(1.2, 1.9, abs(a)) : 0, w = q1 && lerp(smooth(0.3, 2.5, get(S, f, a) - get(RO, f, a)) * smooth(16, 11, nk), fore[l.a > 0 ? 0 : 1], smooth(0, 0.05, l.lw)) * (l.lw > 0.05 ? smooth(1.2, 1.5, abs(a)) / q1 : 1) * q1 * l.hd * (nod && l.lw < 0.05 ? lerp(1, smooth(5, 2, at[e * 3 + 2] - get(BR, f, a)), nod) : 1); if (w > 0) { const r = at[e * 3 + 2], t = get(BR, f, a), s1 = smooth(0, 0.08, l.lw), dr = (lerp(max(r, t), min(r, t - 1.2), s1) - r) * w, c = floor(f), u = f - c, k = c * 3, cs = cos(a), sn = sin(a), g3 = [0, 1, 2].map((z) => get(BN[z], f, a)); for (const z of I3) { p2[i + z] += dr * (cs * lerp(F.U[k + z], F.U[k + 3 + z], u) + sn * lerp(F.Z[k + z], F.Z[k + 3 + z], u)); n2[i + z] = lerp(n2[i + z], g3[z], w); } } }
                if (l.th || on < 0.4 || (l.lw > 0.5 && l.d < -4 && on < 1.2 && at[e * 3 + 2] > get(H, f0, a0) + 6) || (nod > 0.3 && l.nk && abs(a) > PI - 1.4 && (l.f - f > 4 || at[e * 3 + 2] > get(H, f0, a0) + 1))) continue; const g = get(H, f0, a0) - 0.6, c = floor(f), u = f - c, k = c * 3, cs = cos(a), sn = sin(a), kk = smooth(0.4, 1.6, on);
                for (const z of I3) { const v = lerp(F.C[k + z], F.C[k + 3 + z], u) + g * (cs * lerp(F.U[k + z], F.U[k + 3 + z], u) + sn * lerp(F.Z[k + z], F.Z[k + 3 + z], u)); p2[i + z] = lerp(p2[i + z], v, kk); } over.push(l.i, (get(HI, f0, a0) - g) * kk); const j = (clamp(floor(f0 * K2 + 0.5), 0, MS - 1) * MA + ((floor(a0 / TAU * MA + 0.5) % MA) + MA) % MA) * 3; for (const z of I3) n2[i + z] = lerp(n2[i + z], nn[j + z], kk);
            }
            return { p: p2, n: n2, over, sh, mesh: { p, n: nn, t: J.t, rest: J.rest, fold: FO, high: HE, NA: MA } };
        }
        const trunk = (m) => cut(m).L.find((e) => m.grp[e.i] === 0 && e.lw < 0.1).i;
        return { drape, frames, where, edge, BAND, BTOP, trunk };
    })();

    // ---- the face -------------------------------------------------------------------------------------
    // The head's drawing (100 from occiput to nose) lies on the skull: for a point of it, how far out the skin is.
    function face(m) {
        const { HO, HR, HK } = m.spec, x0 = -24, y0 = -30, w = 272, h = 170, st = 0.5, maps = [new Float32Array(w * h), new Float32Array(w * h)], c = cos(HR), s = sin(HR), at = (i) => { const X = (m.p[i * 3] - HO[0]) / HK, Y = (m.p[i * 3 + 1] - HO[1]) / HK; return [(X * c + Y * s - x0) / st, (X * s - Y * c - y0) / st, m.p[i * 3 + 2]]; };
        for (let k = 0; k < m.t.length; k += 3) {
            const pc = m.grp[m.t[k]] - 1; if (m.piece[m.t[k]] || pc < 0 || pc > 1) continue; const A = at(m.t[k]), B = at(m.t[k + 1]), C = at(m.t[k + 2]); if (A[2] < 0 && B[2] < 0 && C[2] < 0) continue;
            const D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (abs(D) < 1e-9) continue; const M = maps[pc];
            for (let y = max(0, ceil(min(A[1], B[1], C[1]))); y <= min(h - 1, max(A[1], B[1], C[1])); y++) for (let x = max(0, ceil(min(A[0], B[0], C[0]))); x <= min(w - 1, max(A[0], B[0], C[0])); x++) { const v = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / D, u = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / D; if (v < -1e-4 || u < -1e-4 || u + v > 1.0001) continue; const z = A[2] + (B[2] - A[2]) * v + (C[2] - A[2]) * u; if (z > M[y * w + x]) M[y * w + x] = z; }
        }
        const get = (M) => (x, y) => { const u = clamp((x - x0) / st, 0, w - 1.01), v = clamp((y - y0) / st, 0, h - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * w + i; return (M[q] * (1 - a) + M[q + 1] * a) * (1 - b) + (M[q + w] * (1 - a) + M[q + w + 1] * a) * b; };
        return { skull: get(maps[0]), jaw: get(maps[1]) };
    }
    // one side of the face as the camera sees it: what galga.js calls a drawing's face. o: { eye (0 shut … 1 open), gape }
    function side(m, M, at, sg, R, o) {
        const { H, HK } = m.spec, wp = m.spec.warp ?? ((_, p) => p), on = (bone, z) => (pts) => pts.map(([x, y, ...r]) => [...at(...Pose.app(M[bone], wp(NAMES[bone], H(x, y, 0).map((v, i) => (i === 2 ? sg * (z(x, y) + 0.12) : v))))).slice(0, 2), ...r]);
        const P = on(ID.head, m.head.skull), J = on(ID.jaw, m.head.jaw), [a, b, c] = P([[36, 2], [56, 2], [45, 12]]), K = hypot(b[0] - a[0], b[1] - a[1]) / 20, K2 = hypot(c[0] - (a[0] * 0.55 + b[0] * 0.45), c[1] - (a[1] * 0.55 + b[1] * 0.45)) / 10;
        const h = M[ID.head], nz = sg * (R[6] * h[2] + R[7] * h[5] + R[8] * h[8]);
        return { P, jaw: J, K: sqrt(max(K, 0.2 * HK) * max(K2, 0.2 * HK)), rot: atan2(b[1] - a[1], b[0] - a[0]), open: o.eye ?? 1, gape: o.gape ?? 0, pup: !!m.spec.pup, young: !!m.spec.size, side: sg, turn: nz, eye: P([m.spec.eye])[0], eyeDepth: at(...Pose.app(M[ID.head], wp('head', H(m.spec.eye[0], m.spec.eye[1], 0).map((v, i) => (i === 2 ? sg * m.head.skull(...m.spec.eye) : v)))))[2] };
    }

    // ---- cameras ---------------------------------------------------------------------------------------
    // The camera of a set, from where the dog stands. set: { f, cx, cy (450), horizon or pitch, h (eye height), U (one of her units in the set's) }
    function lens(set, { X = 0, Y = 0, Z = 5, turn = 0 } = {}) {
        const U = set.U ?? 1, cy = set.cy ?? 450, pitch = set.pitch ?? 0, c = cos(turn), s = sin(turn), a = -X / U, b = Z / U;
        return View.camera({ x: 205 + a * c + b * s, y: (set.h - Y) / U, z: -a * s + b * c, yaw: turn, pitch, f: set.f, cx: set.cx ?? 800, cy: set.pitch === undefined && set.horizon !== undefined ? set.horizon : cy });
    }

    // ---- the layers --------------------------------------------------------------------------------------
    const work = {};
    // o: res (buffer px per stage px), clip [x0, y0, x1, y1] on the stage, jacket, number, numeral, eye, fine (samples a side of a pixel, 2),
    //    at (the point of her that is her origin on the stage)
    function shoot(P, cam, o = {}) {
        if (P.muzzle && !(P.muzzle.off > 0.5) && P.jaw > 0.24) P = { ...P, jaw: 0.24 };   // the wires let her pant, no more
        const m = skin(o.who), { spec } = m; let q = flesh(m, P), dr = null; const { M } = q, K0 = marks();
        const O = o.at ?? [205, 0, 0], A = cam.at(...O), K = cam.flat ? cam.f : cam.f / max(6, A[2]), R = cam.R, C2 = { ...cam, at: (x, y, z) => { const a = cam.at(x, y, z); return [(a[0] - A[0]) / K, (a[1] - A[1]) / K, a[2]]; } };
        let p = q.p; const n = p.length / 3;
        if (o.jacket && !spec.size) { dr = Cloth.drape(m, q, P, K0); p = dr.p; q = { ...q, n: dr.n }; } else if (o.jacket) { // the cloth lies over the skin: the same points, a little further out
            if (!m.cloth) { m.cloth = new Float32Array(n); for (let i = 0; i < n; i++) if (m.piece[i] === 0) m.cloth[i] = smooth(-0.8, 0.8, K0.jacket(m.p[i * 3], 200 - m.p[i * 3 + 1])) * (1 - smooth(0.55, 0.9, m.lw[i])); }
            p = Float32Array.from(p); for (let i = 0; i < n; i++) { const c = m.cloth[i] * 1.25; if (c) { p[i * 3] += q.n[i * 3] * c; p[i * 3 + 1] += q.n[i * 3 + 1] * c; p[i * 3 + 2] += q.n[i * 3 + 2] * c; } }
        }
        // very near, a board of twice the picture's points says nothing more
        const wide2 = (o.fine ?? 2) === 1 && (o.res ?? 1) * K > 42, res = (o.res ?? 1) * (wide2 ? 0.6 : 1), clip = o.clip && [(o.clip[0] - A[0]) / K, (o.clip[1] - A[1]) / K, (o.clip[2] - A[0]) / K, (o.clip[3] - A[1]) / K], s = res * K, F = wide2 ? 2 : o.fine ?? 2, r = View.raster([{ p, t: m.t }], C2, s * F, { clip, pad: 5 / max(1, s * 0.4) + (s * spec.HK > 0.7 ? 14 : 4) + (P.muzzle?.off ?? 0) * 36 });
        if (!r) return null;
        const w = ceil(r.w / F), h = ceil(r.h / F), N = w * h, fl = () => new Float32Array(N), b = { rig: 1, lens: cam, m, M, cam: C2, w, h, s, bx: r.x0, by: r.y0, K, X: A[0], Y: A[1], pose: P };
        for (const k of ['A', 'NX', 'NY', 'NZ', 'FAR', 'EAR', 'CAP', 'JAC', 'NUM', 'TRIM', 'HEM', 'NOSE', 'DEP', 'RX', 'RY', 'RZ']) b[k] = fl(); b.AO = fl(); b.ID = new Uint8Array(N); b.PART = o.parts ? new Uint8Array(N) : null; b.MAT = new Uint8Array(N); b.LU = fl(); b.LV = fl(); const best = fl(), cnt = fl(), first = new Int32Array(N), pack = (x, y, z) => round((x + 1) * 511) | (round((y + 1) * 511) << 10) | (round((z + 1) * 511) << 20);   // first: how the nearest thing in a pixel faces; where two things that face away from each other share one, their mean faces nobody
        // how far each limb is behind the one of the other side, and behind the head when she comes at us
        const wp = spec.warp ?? ((_, p) => p), dep = (bone, x, y, z, own) => C2.at(...Pose.app(M[ID[bone]], own ? [x, y, z] : wp(bone, [x, y, z])))[2], ch = dep('chest', 260, 130, 0), hd = dep('head', 320, 215, 0), front = min(ch, hd), far = new Float32Array(GROUPS.length), J = spec.joints;
        for (const [gr, a, c] of [['fr', 'rad', 'R'], ['fl', 'rad', 'L'], ['hr', 'tib', 'R'], ['hl', 'tib', 'L']]) { const v = (S) => dep(a + S, J[a][1], J[a][2] - 20 * (spec.size ?? 1), (S === 'R' ? 1 : -1) * J[a][3], 1), d = v(c), e = v(c === 'R' ? 'L' : 'R');
            // For a cel (o.parts) the far limbs have a tone of their own, so what is far is said by the side it hangs from, not by how deep its shin lies in this drawing: a leg keeps its tone all the stride (a puppy's are too close together to need it)
            const [h, hx, hy] = gr[0] === 'f' ? ['chest', 260, 100] : ['pelvis', 115, 110], tw = o.parts && !spec.size ? (c === 'R' ? 1 : -1) * (dep(h, hx, hy, 10) - dep(h, hx, hy, -10)) : 0;
            far[GI[gr]] = max(lerp(smooth(9, 22, d - e), tw > 0 ? 1 : 0, smooth(9, 17, abs(tw))), 0.6 * smooth(70, 230, d - front)); }
        // … and each paw says how much its sole looks at us (f: -1 … 1) and how small it is (far: 1 under 54 px of a 1920 picture, 0 over 88), for `sole`
        if (o.parts) { const U = 1.36 * (spec.size ?? 0.735); b.SOLE = Object.fromEntries([['fr', 'fpawR', 274, 10], ['fl', 'fpawL', 274, -10], ['hr', 'hpawR', 121, 11.5], ['hl', 'hpawL', 121, -11.5]].map(([gr, bone, x, z]) => { const a = dep(bone, x, 0, z); return [GI[gr], { f: (dep(bone, x, 10, z) - a) / (10 * U), far: smooth(88, 54, 24 * U * 1.2 * (cam.flat ? cam.f : cam.f / max(6, a))) }]; })); }
        const back = 0.26 * smooth(90, 280, dep('pelvis', 125, 140, 0) - front); far[GI.tail] = max(back, 0.4 * smooth(120, 300, dep('tail3', 88, 106, 0) - front));
        const S = r.S[0]; b.screen = S; if (dr) { b.screen = Float32Array.from(S); for (let k = 0; k < dr.over.length; k += 2) { const i = dr.over[k] * 3, e = dr.over[k + 1], a = C2.at(p[i] + dr.n[i] * e, p[i + 1] + dr.n[i + 1] * e, p[i + 2] + dr.n[i + 2] * e); for (let z = 0; z < 3; z++) b.screen[i + z] = a[z]; } }   // her outline runs where the cloth ends
         b.normals = q.n; const T = m.t, Rp = m.p, qn = o.broad ? broad(m, q.n, o.broad) : q.n, tri = o.parts ? Lines.parts(m).v : null, fig = o.jacket && o.number !== undefined && o.number !== null ? figure(o.numeral ?? Galga.numeral, o.number) : null, nm = K0.num, cr = cos(-nm.rot), sr = sin(-nm.rot), px = 1 / (s * F), bare = o.bare, capOff = o.cap === false, { HO, HR, HK } = spec, hc = cos(HR), hs = sin(HR), near = smooth(0.5, 0.2, px / HK);
        const { A: bA, NX: bNX, NY: bNY, NZ: bNZ, RX: bRX, RY: bRY, RZ: bRZ, LU: bLU, LV: bLV, DEP: bD, FAR: bF, EAR: bE, CAP: bC, NOSE: bNo, JAC: bJ, HEM: bH, TRIM: bT, NUM: bNu, ID: bI, MAT: bM } = b, { grp, lw: LW, piece, u: mu, v: mv } = m, rT = r.T, rZ = r.Z, rU = r.U, rV = r.V, R0 = R[0], R1 = R[1], R2 = R[2], R3 = R[3], R4 = R[4], R5 = R[5], R6 = R[6], R7 = R[7], R8 = R[8], iHK = 1 / HK;
        // the jacket, seen by the same lens over the same points: a sample of it counts where the cloth is and nothing of her is nearer
        const cl = dr && View.raster([{ p: dr.mesh.p, t: dr.mesh.t }], C2, s * F, { clip: [r.x0, r.y0, r.x0 + r.w / (s * F), r.y0 + r.h / (s * F)] }), cx = cl ? Math.round((cl.x0 - r.x0) * s * F) : 0, cy = cl ? Math.round((cl.y0 - r.y0) * s * F) : 0, CR = [0, 0, 0], CN = [0, 0, 0], CF = [0], CH = [0], bFo = cl ? (b.FOLD = fl()) : null, trunkPart = cl && tri ? tri[Cloth.trunk(m)] + 1 : 0;
        // A hind leg that comes forward passes outside the cloth and lies against her side (at the gallop its knee is sunk in the belly, and the cloth cut the thigh in patches): where a hind leg is
        // at the cloth or no more than THIGH under it, on the same side of her, it is the leg that is seen. Not her skin there, which has been lifted to the cloth.
        if (cl) {
            const hd = (m.hind ??= (() => { const o = [], t = m.t; for (let k = 0; k < t.length; k += 3) if (piece[t[k]] === 0 && min(m.hw[t[k]], m.hw[t[k + 1]], m.hw[t[k + 2]]) > 0.12) o.push(k); return { k: Uint32Array.from(o), t: Uint32Array.from(o.flatMap((k) => [t[k], t[k + 1], t[k + 2]])) }; })()), THIGH = 20, lg = View.raster([{ p: q.p, t: hd.t }], C2, s * F, { clip: [r.x0, r.y0, r.x0 + r.w / (s * F), r.y0 + r.h / (s * F)] });
            if (lg) { const lx = Math.round((lg.x0 - r.x0) * s * F), ly = Math.round((lg.y0 - r.y0) * s * F); for (let y = 0; y < lg.h; y++) for (let x = 0, j = y * lg.w; x < lg.w; x++, j++) {
                if (lg.T[j] < 0) continue; const X = x + lx, Y = y + ly, a = X - cx, c = Y - cy; if (X < 0 || Y < 0 || X >= r.w || Y >= r.h || a < 0 || c < 0 || a >= cl.w || c >= cl.h) continue; const e = c * cl.w + a, i = Y * r.w + X; if (cl.T[e] < 0) continue; const zc = 1 / cl.Z[e], zl = 1 / lg.Z[j]; if (zl > zc + THIGH || (rT[i] >= 0 && 1 / rZ[i] < zc - 1.5)) continue;
                View.sample(cl, e, () => dr.mesh.rest, 3, CR); const k = hd.k[lg.T[j] / 3]; if (Cloth.edge(K0, CR[0], CR[1]) <= 0 || CR[2] * Rp[T[k] * 3 + 2] < 0) continue; rT[i] = k; rU[i] = lg.U[j]; rV[i] = lg.V[j]; rZ[i] = 1 / min(zl, zc - 2); } }
        }
        // → how far inside the cloth's edge that sample is (−9: no cloth there); its place on the cloth in CR
        const cloth = cl ? (X, Y, i) => { const a = X - cx, c = Y - cy; if (a < 0 || c < 0 || a >= cl.w || c >= cl.h) return -9; const j = c * cl.w + a; if (cl.T[j] < 0 || (rT[i] >= 0 && 1 / cl.Z[j] > 1 / rZ[i] + (grp[T[rT[i]]] === 0 ? 1 : 0.35))) return -9; View.sample(cl, j, () => dr.mesh.rest, 3, CR); return Cloth.edge(K0, CR[0], CR[1]); } : null;
        const putCloth = (X, Y, dj, D, n, f) => {
            const j = (Y - cy) * cl.w + X - cx, iz = cl.Z[j], z = 1 / iz; View.sample(cl, j, () => dr.mesh.n, 3, CN); let a = R0 * CN[0] + R1 * CN[1] + R2 * CN[2], c = -(R3 * CN[0] + R4 * CN[1] + R5 * CN[2]), e = R6 * CN[0] + R7 * CN[1] + R8 * CN[2]; const l = 1 / (hypot(a, c, e) || 1); a *= l; c *= l; e *= l; if (e < -0.55) { a = -a; c = -c; e = -e; } else if (e < 0) { const v = sqrt(a * a + c * c) || 1; a /= v; c /= v; e = 0; }   // seen from inside; or turned a little away under a near lens
            bA[D] += n; bNX[D] += a * n; bNY[D] += c * n; bNZ[D] += e * n; const nr = best[D] ? 1 / best[D] : 1e9; if (z < nr - 2.5) { bRX[D] = bRY[D] = bRZ[D] = bLU[D] = bLV[D] = bD[D] = 0; cnt[D] = 0; } if (z < nr + 2.5) { bRX[D] += CR[0] * n; bRY[D] += (200 - CR[1]) * n; bRZ[D] += CR[2] * n; View.sample(cl, j, () => dr.mesh.high, 1, CH); bD[D] += (z + CH[0] * e) * n; cnt[D] += n; }   // its depth without the folds: a picture cut by depth is not cut along them
            if (iz > best[D]) { best[D] = iz; first[D] = pack(a, c, e); bI[D] = 1; bM[D] = 0; if (tri) b.PART[D] = trunkPart; }
            const ie = 1 / (px * f), X2 = CR[0], Y2 = 200 - CR[1], bd = min(2.3 - abs(X2 - Cloth.BAND), Cloth.BTOP - CR[1]), tr = max(clamp(0.5 + (1.75 - dj) * ie * 0.5), clamp(0.5 + bd * ie * 0.5)); View.sample(cl, j, () => dr.mesh.fold, 1, CF); bFo[D] += CF[0] * n / (F * F); bJ[D] += n; bH[D] += (bd > 0 ? min(dj, 1) : min(dj, 1.75 - bd)) * n; bT[D] += tr * n; if (fig) { const ux = (CR[2] < 0 ? -1 : 1) * (X2 - nm.x), uy = Y2 - nm.y; bNu[D] += fig((ux * cr - uy * sr) / nm.k, (ux * sr + uy * cr) / nm.k) * (1 - tr) * n; }
        };
        // one sample of the skin (i, of the raster) put down in pixel D with weight n; f: how many samples wide it stands for
        const put = (i, D, n, f) => {
            const k = rT[i], a = T[k], c = T[k + 1], e = T[k + 2], v = rU[i], u = rV[i]; let wa = (1 - u - v) / S[a * 3 + 2], wb = v / S[c * 3 + 2], wc = u / S[e * 3 + 2]; const l = 1 / (wa + wb + wc); wa *= l; wb *= l; wc *= l;
            const a3 = a * 3, c3 = c * 3, e3 = e * 3, rx = Rp[a3] * wa + Rp[c3] * wb + Rp[e3] * wc, ry = Rp[a3 + 1] * wa + Rp[c3 + 1] * wb + Rp[e3 + 1] * wc, rz = Rp[a3 + 2] * wa + Rp[c3 + 2] * wb + Rp[e3 + 2] * wc, nx = qn[a3] * wa + qn[c3] * wb + qn[e3] * wc, ny = qn[a3 + 1] * wa + qn[c3 + 1] * wb + qn[e3 + 1] * wc, nz = qn[a3 + 2] * wa + qn[c3 + 2] * wb + qn[e3 + 2] * wc;
            let X = R0 * nx + R1 * ny + R2 * nz, Y = -(R3 * nx + R4 * ny + R5 * nz), Z = R6 * nx + R7 * ny + R8 * nz; const g = grp[a], pc = piece[a]; if (pc === 2 && Z < 0) { X = -X; Y = -Y; Z = -Z; }
            if (Z < 0) { const q2 = sqrt(X * X + Y * Y) || 1; X /= q2; Y /= q2; Z = 0; }
            const lwv = LW[a] * wa + LW[c] * wb + LW[e] * wc, iz = rZ[i], z = 1 / iz; bA[D] += n; bNX[D] += X * n; bNY[D] += Y * n; bNZ[D] += Z * n;
            // the place on her skin belongs to what is nearest in the pixel, never to a mixture of two parts
            const nr = best[D] ? 1 / best[D] : 1e9; if (z < nr - 2.5) { bRX[D] = bRY[D] = bRZ[D] = bLU[D] = bLV[D] = bD[D] = 0; cnt[D] = 0; }
            if (z < nr + 2.5) { bRX[D] += rx * n; bRY[D] += (200 - ry) * n; bRZ[D] += rz * n; bD[D] += z * n; if (mu) { bLU[D] += (mu[a] * wa + mu[c] * wb + mu[e] * wc) * n; bLV[D] += (mv[a] * wa + mv[c] * wb + mv[e] * wc) * n; } cnt[D] += n; }
            if (iz > best[D]) { best[D] = iz; first[D] = pack(X, Y, Z); bI[D] = g + 1; bM[D] = pc < 3 ? 0 : pc - 2; if (tri) b.PART[D] = tri[a] + 1; }
            const leg = g >= 6 && g <= 9, legw = leg ? smooth(0.35, 0.95, lwv) : 0; bF[D] += (leg ? max(far[g] * legw, back * (g >= 8 ? 1 : 0) * (1 - legw)) : g === 5 ? far[5] : g === 0 ? back * smooth(210, 150, rx) : 0) * n;
            const X2 = rx, Y2 = 200 - ry, ie = 1 / (px * f); let cp = 0, HX = 0, HY = 0; const onHead = g === 1 || g === 2; if (onHead || (g === 0 && rx > 286)) { const p1 = (rx - HO[0]) * iHK, p2 = (ry - HO[1]) * iHK; HX = p1 * hc + p2 * hs; HY = p1 * hs - p2 * hc; }
            if (pc === 2) { bE[D] += n; cp = 1; } else if (pc < 2 && !capOff) { // the hood with its white blaze, the saddle
                if (onHead || (g === 0 && rx > 286)) { const wz = lerp(1.1, 4.6, smooth(10, 58, HX)); let e3 = min(K0.cap(X2, Y2), (abs(rz) - wz) * 0.8); if (near && abs(e3) < 1.2) e3 += near * 0.7 * Face.fur(HX, HY, rz * iHK, px * f * iHK); cp = clamp(0.5 + e3 * ie); }
                if (g === 0 || g >= 6) { const l = smooth(5, -7, rz), sp = K0.spots(X2 + 9 * l, Y2 - 5 * l); cp = max(cp, clamp(0.5 + sp * ie)); } }
            bC[D] += cp * n; if (onHead && pc < 2) bNo[D] += clamp((HX - 93.4 - 0.05 * (HY - 21) ** 2 - (HY > 27 ? 20 : 0)) * 1.2) * n;
            if (o.jacket && !dr && pc === 0) { const dj = K0.jacket(X2, Y2), jc = 1 - smooth(0.55, 0.9, lwv) > 0.5 ? clamp(0.5 + dj * ie * 0.5) : 0; if (jc > 0) { bJ[D] += jc * n; bH[D] += dj * n; bT[D] += clamp(0.5 + (1.75 - dj) * ie * 0.5) * jc * n; if (fig) { const ux = (rz < 0 ? -1 : 1) * (X2 - nm.x), uy = Y2 - nm.y; bNu[D] += fig((ux * cr - uy * sr) / nm.k, (ux * sr + uy * cr) / nm.k) * jc * n; } } }
        };
        // a pixel wholly on one part of her needs one look; those on an edge, all of them
        for (let y = 0; y < h; y++) for (let x = 0, D = y * w; x < w; x++, D++) {
            const i0 = y * F * r.w + x * F, y1 = min(F, r.h - y * F), x1 = min(F, r.w - x * F); let any = false; if (cl) { const a = x * F - cx, c = y * F - cy; any = a > -F && c > -F && a < cl.w && c < cl.h; }
            if (F > 1 && y1 === F && x1 === F) { const k0 = rT[i0]; if (k0 >= 0) { const g0 = grp[T[k0]], p0 = piece[T[k0]], z0 = rZ[i0]; let one = true, wrapped = -1; for (let q = 1; q < F * F && one; q++) { const i = i0 + floor(q / F) * r.w + (q % F), k = rT[i]; one = k >= 0 && grp[T[k]] === g0 && piece[T[k]] === p0 && abs(rZ[i] / z0 - 1) < 0.004; }
                if (any) { let on = 0; for (let q = 0; q < F * F; q++) if (cloth(x * F + q % F, y * F + floor(q / F), i0 + floor(q / F) * r.w + (q % F)) > 0) on++; if (on === F * F) wrapped = 1; else if (on) one = false; }
                if (wrapped === 1) { const c = F >> 1, dj = cloth(x * F + c, y * F + c, i0 + c * r.w + c); putCloth(x * F + c, y * F + c, dj, D, F * F, F); continue; } if (one) { put(i0 + (F >> 1) * r.w + (F >> 1), D, F * F, F); continue; } } }
            for (let q = 0; q < y1; q++) for (let c = 0; c < x1; c++) { const i = i0 + q * r.w + c, dj = any ? cloth(x * F + c, y * F + q, i) : -9; if (dj > 0) putCloth(x * F + c, y * F + q, dj, D, 1, 1); else if (rT[i] >= 0) put(i, D, 1, 1); }
        }
        const f2 = F * F; for (let i = 0; i < N; i++) { const a = b.A[i]; if (!a) { b.NZ[i] = 1; continue; } const v = 1 / a, ln = hypot(b.NX[i], b.NY[i], b.NZ[i]), l = 1 / (ln || 1); if (ln < 0.82 * a) { const q = first[i]; b.NX[i] = (q & 1023) / 511 - 1; b.NY[i] = ((q >> 10) & 1023) / 511 - 1; b.NZ[i] = ((q >> 20) & 1023) / 511 - 1; } else { b.NX[i] *= l; b.NY[i] *= l; b.NZ[i] *= l; } for (const k of ['FAR', 'EAR', 'CAP', 'NUM', 'TRIM', 'NOSE', 'JAC']) b[k][i] *= v; const u = 1 / (cnt[i] || 1); for (const k of ['DEP', 'RX', 'RY', 'RZ', 'LU', 'LV']) b[k][i] *= u; b.HEM[i] *= b.JAC[i] ? 1 / (a * max(0.25, b.JAC[i])) : 0; b.A[i] = a / f2; }
        if (cl) { b.cloth = dr.mesh; hems(b); } shade(b); if (b.SHY) for (let i = 0; i < N; i++) { const e = b.SHY[i] + (b.JAC[i] > 0.5 ? 0.5 * smooth(-1.4, 1, b.FOLD[i]) : 0); if (e) b.AO[i] = min(1, b.AO[i] + e); } b.groups = GROUPS; b.o0 = O; b.head = Face.prepare(b, P, o.key); relief(b, o.relief ?? (o.parts ? 0.4 : 1));
        const fo = { eye: o.eye ?? P.eye ?? 1, gape: P.jaw ?? 0 }; b.faces = [1, -1].map((sg) => side(m, M, C2.at, sg, R, fo)).filter((f) => f.turn > -0.4).sort((a, c) => a.turn - c.turn); b.face = b.faces[b.faces.length - 1] ?? side(m, M, C2.at, 1, R, fo);
        b.d = { parts: [], feet: [], face: b.face, box: [b.bx, b.by, w / s, h / s] };
        b.put = (g, c, a = 1) => { g.save(); g.globalAlpha *= a; g.imageSmoothingQuality = 'high'; g.translate(b.X, b.Y); g.scale(K, K); g.drawImage(c, b.bx, b.by, w / s, h / s); g.restore(); };
        b.world = (g) => g.translate(-b.bx, -b.by); b.cold = o.cold; if (o.lamps) b.lit = { lamps: o.lamps.filter((l) => l.dogs !== false), sky: o.sky, k: o.light ?? 1 }; return b;
    }
    // The cloth's edge: bound with tape, so it is rounded and stands off the fur; the fur beside it lies in its shade.
    function hems(b) {
        const { w, h, s, JAC, HEM, NX, NY, NZ, A, ID: G } = b, k = s * 0.5, X = Float32Array.from(NX), Y = Float32Array.from(NY); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (JAC[i] < 0.6) continue; const d = HEM[i]; if (d > 3.2) continue; const at = (j) => (JAC[j] > 0.5 ? HEM[j] : 0), gx = clamp((at(i + 1) - at(i - 1)) * k, -1.5, 1.5), gy = clamp((at(i + w) - at(i - w)) * k, -1.5, 1.5), p = -0.85 * smooth(1, 0, d) + 0.34 * smooth(0.9, 1.6, d) * smooth(2.3, 1.7, d) - 0.3 * smooth(1.8, 2.2, d) * smooth(3.2, 2.4, d); X[i] = NX[i] + gx * p; Y[i] = NY[i] + gy * p; const l = 1 / hypot(X[i], Y[i], NZ[i]); X[i] *= l; Y[i] *= l; NZ[i] *= l; } NX.set(X); NY.set(Y);
        const a = blur(JAC, w, h, max(1, 1.5 * s), 2); b.SHY = new Float32Array(w * h); for (let i = 0; i < a.length; i++) if (A[i] > 0.3 && JAC[i] < 0.5 && (G[i] === 1 || (G[i] > 6 && G[i] < 9))) b.SHY[i] = 0.62 * smooth(0.02, 0.5, a[i]);
        // and the cloth in the shade of a thigh that lies over it: her thigh is as white as the figure
        const L = new Float32Array(w * h); let any = false; for (let i = 0; i < L.length; i++) if (JAC[i] < 0.5 && (G[i] === 9 || G[i] === 10)) L[i] = 1, any = true; if (any) { const c = blur(L, w, h, max(1, 1.9 * s), 2); for (let i = 0; i < c.length; i++) if (JAC[i] > 0.5) b.SHY[i] = 0.7 * smooth(0.02, 0.5, c[i]); }
    }
    // What is finer than the mesh, as height: lids and their folds, the leather's grain, the pad's pores, the fur; it turns the light a little (and
    // is kept, b.DX, b.DY, for a paint that smooths the big forms first). how: 1 all of it, 0.4 the folds alone (a flat paint).
    function relief(b, how) {
        const { w, h, s, A, ID: G, RX, RY, RZ } = b, F = b.head, { HO, HK, HR } = b.m.spec, c0 = cos(HR), s0 = sin(HR), px = 1 / (s * F.kz), n = w * h; b.px = px; if (!how || px > 1.6) return; const H = new Float32Array(n), on = new Uint8Array(n), FU = how === 1 || px < 0.4 ? (b.FU = new Float32Array(n)) : null, hair = lerp(0.07, 0.11, smooth(0.5, 0.15, px)), cob = 0.12 * smooth(0.34, 0.12, px); let any = 0;
        for (let i = 0; i < n; i++) {
            const g = G[i] - 1; if (A[i] < 0.2 || g < 1 || g > 4 || b.MAT[i]) continue; const dx = (RX[i] - HO[0]) / HK, dy = (200 - RY[i] - HO[1]) / HK, x = dx * c0 + dy * s0, y = dx * s0 - dy * c0, z = RZ[i] / HK; if (g < 3 && x < -14) continue; let v = 0; on[i] = g > 2 ? 3 : g; any = 1;
            if (g > 2) { v = how === 1 ? 0.09 * (Face.noise(b.LV[i] * 16, b.LU[i] * 5, 61) - 0.5) : 0; H[i] = v; continue; }
            const le = Face.leather(x, y, z), q = Face.eyeAt(F, x, y, z, px); if (q) { v += q.h * (1 - q.open) + 0.025 * q.skin * (1 - q.fade); if (q.open > 0.5) on[i] = 9; }
            if (how === 1) { const lp = abs((b.LU[i] - 0.5) * 16); if (le > 0) v += cob * grain(x, y, z, px); else if (!q || q.fade > 0) { const f = Face.fur(x, y, z, px); FU[i] = f * (q ? q.fade : 1); v += hair * lerp(1, 0.26, smooth(0.12, 0.04, px)) * f * smooth(0.6, 2.2, lp) * (q ? q.fade : 1) - 0.16 * Face.pores(x, y, z, px); }
                // the vein that runs down from the eye's inner corner
                { const t = clamp((x - 53) / 18), d = y - (7.5 + 13 * t + 1.6 * sin(t * 5)); if (abs(d) < 3 && x > 50 && x < 74 && le < 0) v += 0.3 * exp(-((d / 0.75) ** 2)) * smooth(50, 55, x) * smooth(74, 67, x); } }
            else if (FU && le <= 0 && !(q?.fade < 0.05)) FU[i] = Face.fur(x, y, z, px) * (q ? q.fade : 1);
            if (F.snarl) v += Face.snarl(x, y, z, F.snarl) * 0.5; H[i] = v;
        }
        if (!any) return; const DX = (b.DX = new Float32Array(n)), DY = (b.DY = new Float32Array(n)), k = 0.5 / px;
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, g = on[i]; if (!g || g === 9) continue; const l = on[i - 1] === g ? H[i - 1] : H[i], r = on[i + 1] === g ? H[i + 1] : H[i], u = on[i - w] === g ? H[i - w] : H[i], d = on[i + w] === g ? H[i + w] : H[i], lim = 0.75; DX[i] = clamp((l - r) * k, -lim, lim); DY[i] = clamp((u - d) * k, -lim, lim); }
        bend(b, 1);
    }
    function bend(b, k) { if (!b.DX) return; const { NX, NY, NZ, DX, DY } = b; for (let i = 0; i < DX.length; i++) if (DX[i] || DY[i]) { const f = 0.35 + 0.65 * NZ[i], x = NX[i] + DX[i] * k * f, y = NY[i] + DY[i] * k * f, z = max(0.02, NZ[i] - (NX[i] * DX[i] + NY[i] * DY[i]) * k * 0.5), l = 1 / hypot(x, y, z); NX[i] = x * l; NY[i] = y * l; NZ[i] = z * l; } }
    // the cobbles of a nose's leather
    const grain = (x, y, z, px) => { if (px > 0.34) return 0; const f = 1.9, X = x * f + z * 0.5, Y = y * f, Z = z * f; let d1 = 9, d2 = 9; const u = floor(Y + X * 0.4), v = floor(Z - X * 0.3); for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const a = u + i, b = v + j, h1 = sin(a * 127.1 + b * 311.7) * 43758.5453, h2 = sin(a * 269.5 + b * 183.3) * 43758.5453, d = hypot(Y + X * 0.4 - a - (h1 - floor(h1)), Z - X * 0.3 - b - (h2 - floor(h2))); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } return smooth(0, 0.34, d2 - d1) - 1; };
    // The big planes of the form: the normals mixed with their neighbours' along the skin, so that a flat paint's
    // edge of shadow is one clean curve and never leaks from one limb to another.
    function broad(m, N, times) {
        const n = m.p.length / 3; if (!m.nb) { const L = Array.from({ length: n }, () => new Set()); for (let i = 0; i < m.t.length; i += 3) { const a = m.t[i], b = m.t[i + 1], c = m.t[i + 2]; L[a].add(b).add(c); L[b].add(a).add(c); L[c].add(a).add(b); } m.nb0 = new Uint32Array(n + 1); let q = 0; for (let i = 0; i < n; i++) { m.nb0[i] = q; q += L[i].size; } m.nb0[n] = q; m.nb = new Uint32Array(q); q = 0; for (const s of L) for (const v of s) m.nb[q++] = v; }
        let A = Float32Array.from(N), B = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) { let x = A[i * 3] * 2, y = A[i * 3 + 1] * 2, z = A[i * 3 + 2] * 2; for (let j = m.nb0[i]; j < m.nb0[i + 1]; j++) { const v = m.nb[j] * 3; x += A[v]; y += A[v + 1]; z += A[v + 2]; } const l = 1 / (hypot(x, y, z) || 1); B[i * 3] = x * l; B[i * 3 + 1] = y * l; B[i * 3 + 2] = z * l; } const t = A; A = B; B = t; } return A;
    }
    // Where something stands close in front, light does not reach: from the depths alone.
    function shade(b) {
        const { w, h, s, A, DEP, AO } = b, n = w * h, pass = (rad) => { const V = new Float32Array(n), W = new Float32Array(n); for (let i = 0; i < n; i++) if (A[i] > 0.4) { V[i] = DEP[i]; W[i] = 1; } const v = blur(V, w, h, rad * s), q = blur(W, w, h, rad * s); for (let i = 0; i < n; i++) v[i] = q[i] > 0.02 ? v[i] / q[i] : DEP[i]; return v; };
        const Q = floor(4.5 * s / 5); if (Q > 1) return shadeFar(b, Q); const near = pass(4.5), wide = pass(12); for (let i = 0; i < n; i++) if (A[i] > 0) { const d = DEP[i] - near[i], e = DEP[i] - wide[i]; AO[i] = min(1, 0.85 * smooth(2.2, 16, d) + 0.45 * smooth(5, 34, e)); }
    }
    // the same from a map Q times smaller: a big picture's soft shadows need no more
    function shadeFar(b, Q) {
        const { w, h, s, A, DEP, AO } = b, W = ceil(w / Q) + 1, H = ceil(h / Q) + 1, D = new Float32Array(W * H), C = new Float32Array(W * H); for (let y = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, j++) { const i = min(h - 1, y * Q) * w + min(w - 1, x * Q); if (A[i] > 0.4) { D[j] = DEP[i]; C[j] = 1; } }
        const m = [4.5, 12].map((r) => { const v = blur(D, W, H, r * s / Q), q = blur(C, W, H, r * s / Q); for (let i = 0; i < v.length; i++) v[i] = q[i] > 0.02 ? v[i] / q[i] : 0; return v; });
        for (let y = 0, i = 0; y < h; y++) { const fy = y / Q, y0 = floor(fy), v = fy - y0; for (let x = 0; x < w; x++, i++) { if (A[i] <= 0) continue; const fx = x / Q, x0 = floor(fx), u = fx - x0, j = y0 * W + x0, a = (1 - u) * (1 - v), c = u * (1 - v), e = (1 - u) * v, f = u * v, at = (V) => { const p = V[j], q = V[j + 1], r = V[j + W], t = V[j + W + 1], k = (p ? a : 0) + (q ? c : 0) + (r ? e : 0) + (t ? f : 0); return k > 0.01 ? (p * a + q * c + r * e + t * f) / k : DEP[i]; }; AO[i] = min(1, 0.85 * smooth(2.2, 16, DEP[i] - at(m[0])) + 0.45 * smooth(5, 34, DEP[i] - at(m[1]))); } }
    }
    function blur(src, w, h, r, passes = 2) {
        r = max(1, Math.round(r)); let a = Float32Array.from(src), b = new Float32Array(w * h); const k = 1 / (2 * r + 1);
        for (let p = 0; p < passes; p++) {
            for (let y = 0; y < h; y++) { let v = 0; const o = y * w; for (let x = -r; x <= r; x++) v += x >= 0 && x < w ? a[o + x] : 0; for (let x = 0; x < w; x++) { b[o + x] = v * k; v += (x + r + 1 < w ? a[o + x + r + 1] : 0) - (x - r >= 0 ? a[o + x - r] : 0); } }
            for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += y >= 0 && y < h ? b[y * w + x] : 0; for (let y = 0; y < h; y++) { a[y * w + x] = v * k; v += (y + r + 1 < h ? b[(y + r + 1) * w + x] : 0) - (y - r >= 0 ? b[(y - r) * w + x] : 0); } }
        }
        return a;
    }
    // What lies on the skin at pixel i, laid over the colour the paint has there. c: that colour (changed in place); t: the light there (0 … 1);
    // S: the paint's own colours, each a function (light, out) or a colour, see Gouache.FACE, Deco.FACE, Cel.FACE. j: how the hand strays, [x, y] in head units.
    const K3 = [0, 0, 0];
    // What is not fur on a foot: → the claw (0 … 1) and the pad (0 … 1) at a place of her skin (at rest, y down), in OF
    const OF = [0, 0, 0, -9];   // … how far along the claw, and how low on the foot
    function foot(X, Y, Z, ie) {
        OF[0] = OF[1] = OF[2] = 0; OF[3] = -9; if (Y < 175) return OF; const [x0, y0, z0, lo] = X > 200 ? Body.PAW.fore : Body.PAW.hind, u = X - x0 - lo, v = Y - y0, w = abs(Z) - z0; if (v < -2) return OF; OF[3] = v;
        const U = u + lo, B = 0.6, lobe = (d) => exp(-d / B), hp = -B * Math.log(lobe(hypot(U - 3.1, w) - 2.5) + lobe(hypot(U + 1.6, w - 2) - 2.2) + lobe(hypot(U + 1.6, w + 2) - 2.2) + 1e-9); let c = -9, pd = min(v - 5, -hp); for (const [dz, dx] of Body.PAW.T) { const a = w - dz * 1.15, f = u - dx, e = min(1.5 - abs(a), f - 16.7 + 0.12 * a * a, 1.7 - abs(f < 18 ? v - 3.9 - (f - 15.8) * 0.64 : (v - 5.3) * 0.55 - (f - 18) * 0.83)); if (e > c) { c = e; OF[2] = (f - 16.5) / 3.4; } pd = max(pd, min(v - 4.8, 1.75 * (1 - hypot((f - 11.7) / 3.5, (w - dz * 1.1) / 1.75)))); }
        OF[0] = clamp(0.5 + c * ie); OF[1] = clamp(0.5 + pd * ie) * (1 - OF[0]); return OF;
    }
    // … and its colour over the coat's: horn, cinnamon-grey, darker at the root and with one light along it; leather with its grain
    function sole(b, i, c, t, S) {
        const Y = b.RY[i]; if (Y < 175 || !S.nail) return; const q = foot(b.RX[i], Y, b.RZ[i], 1 / (b.px * b.m.spec.HK)), cl = q[0], pd = q[1], al = q[2], so = S.sole && b.SOLE?.[b.ID[i] - 1], fa = so ? so.far : 0, un = fa * (so ? smooth(0.05, 0.3, so.f) : 0) * smooth(0.4, 1.8, q[3]); if (cl <= 0 && pd <= 0 && un <= 0) return; const lay = (f, u, k) => { const z = f(clamp(u), K3) ?? K3; for (let n = 0; n < 3; n++) c[n] += (z[n] - c[n]) * k; };
        // small in the picture, a sole is one tone of the shade with the pads a step under it, and nothing in it is white: black on white at that size flickers from drawing to drawing
        if (un > 0) { lay(S.sole, t, un); (b.UN ??= new Float32Array(b.w * b.h))[i] = un; }
        if (cl > 0) lay(S.nail, (1 - 0.6 * (so ? fa : 0)) * (t * 0.8 + 0.06 + 0.16 * smooth(0.75, 1, b.NZ[i] * 0.5 - b.NY[i] * 0.6)) * (0.62 + 0.38 * smooth(0, 0.35, al)) + 0.12 * smooth(0.6, 1, al), cl * (1 - 0.7 * fa));
        if (pd > 0) { const gr = b.px < 0.6 && S.hairK !== 0 ? 0.16 * (Face.noise(b.RX[i] * 2.6, b.RZ[i] * 2.6 + Y, 74) - 0.5) * smooth(0.6, 0.25, b.px) : 0; lay(S.pad, t * 0.75 + 0.08 + gr, pd * (1 - fa)); if (fa > 0) lay(S.solePad, t, pd * fa); }
    }
    function visage(b, i, c, t, S, jx = 0, jy = 0) {
        const g = b.ID[i] - 1; if (g > 5 && g < 10) return sole(b, i, c, t, S); if (g !== 1 && g !== 2 && g !== 3 && g !== 4 && g < 10) return; const F = b.head, { HO, HK, HR } = b.m.spec, px = b.px, lay = (f, u, k) => { if (k <= 0.003) return; if (k > 1) k = 1; const q = typeof f === 'function' ? f(u, K3) ?? K3 : f; c[0] += (q[0] - c[0]) * k; c[1] += (q[1] - c[1]) * k; c[2] += (q[2] - c[2]) * k; }, dark = (k) => { const q = S.shade; for (let z = 0; z < 3; z++) c[z] *= 1 + (q[z] - 1) * k; };
        const dx = (b.RX[i] - HO[0]) / HK, dy = (200 - b.RY[i] - HO[1]) / HK, c0 = Math.cos(HR), s0 = Math.sin(HR), x = dx * c0 + dy * s0 + jx, y = dx * s0 - dy * c0 + jy, z = b.RZ[i] / HK, mt = b.MAT[i];
        if (mt) { // gums and palate, tongue, teeth: the deeper in the mouth the darker
            const deep = smooth(84, 52, x), o = 1 - 0.75 * b.AO[i]; if (mt === 1) { const rg = abs(z) < 6 && x < 88 ? 0.12 * cos(x * 2.1 + abs(z) * 0.4) : 0; lay(S.gum, clamp((t * o + rg) * (1 - 0.72 * deep)), 1); lay(S.bare, t * 0.7, 0.75 * smooth(0.56, 0.7, Face.noise(x * 0.34, abs(z) * 0.5 + y * 0.4, 71)) * smooth(1.2, 0.3, px)); }
            else if (mt === 2) { const rough = px < 0.4 ? 0.1 * (Face.noise(x * 2.4, z * 2.4, 72) - 0.5) : 0, mid = exp(-((z / 0.7) ** 2)); lay(S.tongue, clamp(t * (0.4 + 0.6 * o) * (1 - 0.5 * smooth(66, 46, x)) + rough - 0.16 * mid + 0.04), 1); }
            else lay(S.tooth, clamp(t * (0.55 + 0.45 * o) + 0.1 - 0.35 * smooth(2.4, 0, abs(y - (b.RY[i] > 0 && y > 32.6 ? 34 : 30.4)))), 1); return; }
        if (g === 3 || g === 4) { const u = b.LU[i], v = b.LV[i]; if (v > 0) { const e = abs(v), k = smooth(0.96, 0.7, e) * smooth(0.98, 0.7, u); lay(S.ear, clamp(t * (0.62 + 0.38 * smooth(0, 0.5, u)) - 0.2 * smooth(0.22, 0, u) + (px < 0.6 ? 0.1 * (Face.noise(u * 20, v * 7, 73) - 0.5) : 0)), k * (S.earK ?? 0.85)); const rib = exp(-(((e - 0.45 - 0.2 * u) / 0.05) ** 2)) * smooth(0.5, 0.25, u) * smooth(0.02, 0.1, u); dark(rib * 0.35); } return; }
        const lp = (b.LU[i] - 0.5) * 16, le = Face.leather(x, y, z);
        // lips: a thin band of black skin, the wet lining behind it
        if (lp < 2.4) { const cn = hypot(x - Body.Skull.PV[0], y - Body.Skull.PV[1]), tp = smooth(20.5, 30, cn), rag = px < 0.6 ? 0.35 * (Face.noise(x * 1.7, y * 0.8, 74) - 0.5) * tp : 0, w = lerp(0.3, g === 2 ? 1.2 : 1.05, smooth(96, 82, x)) * lerp(0.12, 1, tp), out = smooth(20.6, 22.4, cn) * clamp(0.5 + (w - lp + rag) / max(px, 0.35)); lay(S.bare, t * 0.9, out * S.lipK); if (lp < -0.8) { const k = Face.aa(-1.1 - lp, max(px, 0.4)); lay(S.gum, clamp(t * (1 - 0.8 * b.AO[i]) * (1 - 0.8 * smooth(80, 52, x)) * 0.8), k); lay(S.bare, t * 0.5, k * 0.7 * smooth(0.48, 0.62, Face.noise(x * 0.4, y * 0.5, 75))); } }
        if (le > -px) { // the leather, the nostril in it, the furrow
            const k = clamp(0.5 + (le + (px < 0.5 ? 0.3 * (Face.noise(y * 2.2, z * 2.2, 76) - 0.5) : 0)) / max(px, 0.3)); lay(S.nose, t, k); const nd = Body.Skull.nostril(x, y, abs(z)); lay(S.hole, 0, k * smooth(1.15, 0.2, nd - px * 0.3)); dark(k * 0.55 * smooth(0.55, 0.1, abs(z)) * smooth(22, 24, y));
            // wet: the lamp on it, broken by the grain
            const r = b.NX[i] * F.wetH[0] + b.NY[i] * F.wetH[1] + b.NZ[i] * F.wetH[2], hi = smooth(S.wetAt ?? 0.9, S.wetTo ?? 0.985, r) * F.wet; lay(S.shine, 1, k * hi * (S.wetK ?? 0.8) * smooth(0.4, 1.4, nd) * smooth(0, 0.3, t)); }
        else if (px < 0.7) { const p = Face.pores(x, y, z, px); if (p) lay(S.bare, t * 0.8, p * 0.75 * (S.poreK ?? 1)); }
        if (px < 0.12 && b.FU && S.hairK !== 0 && lp > 1.5 && le < 0) { const k = b.FU[i] * (S.hairK ?? 0.42) * smooth(0.12, 0.05, px); for (let z2 = 0; z2 < 3; z2++) c[z2] = k > 0 ? c[z2] + (255 - c[z2]) * k * 0.34 * (0.3 + t) : c[z2] * (1 + k); }
        const q = Face.eyeAt(F, x, y, z, px); if (!q) return;
        if (q.crease) dark(q.crease * (S.creaseK ?? 0.8)); lay(S.bare, t * (0.85 + 0.5 * q.skin * (S.skinK ?? 1)) + 0.1 * smooth(0.35, 0, abs(q.d + 0.28)) * smooth(0.12, 0.05, px) * (q.lid < 0 ? 1 : 0.4), max(q.rim, q.open > 0 ? 1 : 0)); if (q.open <= 0) return; const o = q.open, vis = smooth(0, 0.14, t) * 0.75 + 0.25, a0 = [c[0], c[1], c[2]];
        lay(S.white, clamp(t * 0.85 * (1 - 0.6 * q.shade) - 0.22 * smooth(-0.1, -1.2, q.limb) * 0 + 0.04), 1); if (px < 0.12) { const e = (f, w) => exp(-(((Face.noise(q.th * f + 0.4 * sin(q.limb * 2.1), q.limb * 0.9 + 4, 78 + f) - 0.5) / w) ** 2)); lay(S.vein, t, S.crisp ? 0 : (0.5 * e(5, 0.035) + 0.3 * e(11, 0.05)) * smooth(-0.3, -1.4, q.limb) * smooth(0.12, 0.05, px)); } lay(S.vein, t * 0.7, 0.45 * smooth(-1.1, 0, q.limb));
        if (q.iris > 0) { const cs = cos(q.th), sn = sin(q.th), R = q.rho, fib = px < 0.5 ? 0.5 * (Face.noise(cs * 8 + R * 0.5, sn * 8 + 5, 79) - 0.5) + 0.42 * smooth(0.2, 0.08, px) * (Face.noise(cs * 21 + R, sn * 21, 80) - 0.5) + (px < 0.09 ? smooth(0.09, 0.03, px) * (0.4 * (Face.noise(cs * 44 + R * 2.2, sn * 44 - R * 1.4, 82) - 0.5) + 0.3 * (Face.noise(cs * 84 + R * 3, sn * 84, 83) - 0.5) - 0.3 * smooth(0.66, 0.8, Face.noise(cs * 11 + R * 2.6, sn * 11 - R * 2.6, 84)) * smooth(0.95, 0.7, R)) : 0) : 0, L0 = F.sides[z < 0 ? 1 : 0].lamp, under = -(cs * L0[0] + sn * L0[1]) * R, ring = exp(-(((R - 0.62 - 0.05 * (Face.noise(cs * 5, sn * 5, 81) - 0.5)) / 0.1) ** 2)); let v = 0.36 + 0.34 * under + fib * smooth(0.2, 0.5, R) + 0.16 * ring - 0.5 * smooth(0.78, 1, R); v = clamp(v * (1 - 0.75 * q.shade) * vis + (F.glow ?? 0) * 0.5); lay(S.iris, v, q.iris); lay(S.pupil, 0, q.pup); if (F.shineBack) lay(S.eyeshine ?? S.shine, 1, q.pup * F.shineBack); }
        dark(q.shade * 0.6); if (q.haw > 0) { lay(S.lid3, clamp(t * (0.8 - 0.3 * q.shade)), q.haw); }
        lay(S.sky, t, q.sky * (S.skyK ?? 0.16) * (1 - 0.6 * q.shade)); if (F.reflect) { const k = (F.reflect(q.eu, q.ev, K3) ?? 0) * (1 - q.duct); if (k > 0) { const w = [K3[0], K3[1], K3[2]]; lay(w, 1, k); } }
        lay(S.bare, t * 0.95 + 0.06, q.edge); lay(S.shine, 1, q.wet * 0.7 * vis); lay(S.shine, 1, q.glint * (F.glint ?? 0.3 + 0.7 * smooth(0, 0.22, t)));
        for (let z2 = 0; z2 < 3; z2++) c[z2] = a0[z2] + (c[z2] - a0[z2]) * o;
    }
    // The skin's point nearest to a place of the head (its own units), found once for each: marks and roots are tied to it and go wherever the skin goes.
    function tie(m, key, pts) { const T = (m.ties ??= {}); if (T[key]) return T[key]; const { h, v } = m.hc; return (T[key] = pts.map(([x, y, z, g]) => { let b = v[0], bd = 1e9; for (const i of v) { if (m.piece[i] || (g !== undefined && (m.grp[i] === 2) !== (g === 2)) || (m.u && m.u[i] < 0.5)) continue; const d = (h[i * 3] - x) ** 2 + (h[i * 3 + 1] - y) ** 2 + (z === null ? (h[i * 3 + 2] > 0 ? (22 - h[i * 3 + 2]) ** 2 * 0.02 : 900) : (h[i * 3 + 2] - z) ** 2); if (d < bd) { bd = d; b = i; } } return b; })); }
    const mir = (p) => p.map(([x, y, z, g]) => [x, y, -z, g]);
    // Whiskers, the hairs over the eye, lashes: each a line in her units on the picture → [{ kind, p: [[x, y, press]], w (at its root), d }], cut where the head hides them.
    function hairs(b) {
        const { m, screen: q } = b, F = b.head, px = b.px, o = [], thin = smooth(0.62, 0.3, px); if (thin <= 0) return o; const D0 = b.cam.at(205, 0, 0), hid = (x, y, d) => { const X = floor((x - b.bx) * b.s), Y = floor((y - b.by) * b.s), i = X < 0 || Y < 0 || X >= b.w || Y >= b.h ? -1 : Y * b.w + X; return i >= 0 && b.A[i] > 0.4 && d > b.DEP[i] + 0.7; }; void D0;
        const near = b.cam.flat ? () => 1 : (() => { const z0 = b.lens.at(...(b.o0 ?? [205, 0, 0]))[2]; return (d) => z0 / d; })();
        const add = (kind, x, y, d, dir, sag, len, w) => { const v = F.out(dir), g = F.out([-0.3, 1, 0]), k = near(d) * F.kz * len, p = []; for (let i = 0; i <= 8; i++) { const u = i / 8, X = x + k * (v[0] * u + g[0] * sag * u * u), Y = y + k * (v[1] * u + g[1] * sag * u * u), Z = d - F.kz * len * v[2] * u; if (hid(X, Y, Z)) { if (p.length > 2) break; p.length = 0; continue; } p.push([X, Y, 1 - 0.8 * u]); } if (p.length > 2) o.push({ kind, p, w: w * F.kz, d }); };
        for (const sg of [1, -1]) {
            const root = tie(m, 'whisk' + sg, Face.WHISK.map((w) => [w.x, w.y, sg * m.head.skull(w.x, w.y)])); Face.WHISK.forEach((w, k) => { const i = root[k] * 3; if (q[i + 2] < 2) return; add('whisker', q[i], q[i + 1], q[i + 2], [w.dir[0], w.dir[1] - 0.35 * F.snarl, w.dir[2] * sg], w.bend * 0.45, w.long * (F.young ? 0.8 : 1), 0.17); });
            const br = [[41, -8.6, 10.6], [43.6, -8.2, 10.4], [45.6, -7.2, 10.2], [30, 17, 17], [31.5, 19, 17]], bi = tie(m, 'brow' + sg, br.map((p) => [p[0], p[1], p[2] * sg])); br.forEach((p, k) => { const i = bi[k] * 3; if (q[i + 2] >= 2) add('whisker', q[i], q[i + 1], q[i + 2], k < 3 ? [0.35 + 0.1 * k, -0.6, 0.6 * sg] : [-0.3, 0.3, 0.9 * sg], 0.2, 7 + 2 * (k % 2), 0.13); });
            if (px < 0.45) { const st = F.sides[sg > 0 ? 0 : 1]; const nl = px < 0.1 ? 30 : 11; for (let k = 0; k < nl; k++) { const a = lerp(Face.corner(st.lid, st.young, st.scowl)[0] + 1, Face.W1 - 3, k / (nl - 1)) + 0.2 * sin(k * 5.1), up = Face.lids(a, st.lid, st.young, st.scowl)[0], P = lidPoint(b, a, up + 0.15, sg, 0.6); if (P && P[2] > 2) { const e = Face.AX, f = [0.35 * (a / 6) * 1, -0.35 + 0.5 * (1 - min(1, st.lid)), 1], ri = lerp(-0.3, 0.5, smooth(0.2, 0.8, st.lid)) + 0.16 * sin(k * 3.7), v = [0, 1, 2].map((j) => e.eu[j] * (f[0] + 0.12 * sin(k * 2.9)) + e.ev[j] * ri + e.n[j] * f[2] * 0.7); add('lash', P[0], P[1], P[2] - 0.2, [v[0], v[1], v[2] * sg], 0.16, 1.7 + 0.6 * sin(k * 2.3), 0.12); } } }
        }
        return o;
    }
    // Lays the whiskers on a painted canvas: col(kind, light at the root) → colour. V: the light of every pixel, if the paint has it.
    function whiskers(c, b, col, V) {
        const L = hairs(b); if (!L.length) return; const g = c.getContext('2d'), k = c.width / b.w; g.save(); g.setTransform(b.s * k, 0, 0, b.s * k, -b.bx * b.s * k, -b.by * b.s * k); const fine = 0.55 / (b.s * k);
        for (const l of L) { const p = l.p, x = floor((p[0][0] - b.bx) * b.s), y = floor((p[0][1] - b.by) * b.s), i = clamp(y, 0, b.h - 1) * b.w + clamp(x, 0, b.w - 1), lit = V ? V[i] : clamp(0.55 - 0.45 * b.NY[i] - 0.4 * b.AO[i]); g.fillStyle = col(l.kind, lit); const w = Math.max(l.w, fine); g.globalAlpha = min(1, l.w / fine) ** 0.6 * smooth(0.62, 0.3, b.px); g.beginPath(); const n = p.length, A = [], B = []; for (let j = 0; j < n; j++) { const a = p[max(0, j - 1)], e = p[min(n - 1, j + 1)], d = hypot(e[0] - a[0], e[1] - a[1]) || 1, q = w * 0.5 * p[j][2]; A.push([p[j][0] - (e[1] - a[1]) / d * q, p[j][1] + (e[0] - a[0]) / d * q]); B.push([p[j][0] + (e[1] - a[1]) / d * q, p[j][1] - (e[0] - a[0]) / d * q]); } [...A, ...B.reverse()].forEach((q, j) => (j ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.fill(); }
        g.restore();
    }
    // Where the light on her head comes from: L, or read off the light V a paint has worked out for every pixel (which way its faces grow lighter).
    const lamp = (b, L, V) => {
        if (!b.head) return; if (!L && V) { let n = 0, m = 0, x = 0, y = 0, z = 0, X = 0, Y = 0, Z = 0; for (let i = 0; i < V.length; i += 3) { const g = b.ID[i]; if ((g !== 2 && g !== 3) || b.A[i] < 0.9) continue; n++; m += V[i]; x += b.NX[i]; y += b.NY[i]; z += b.NZ[i]; X += V[i] * b.NX[i]; Y += V[i] * b.NY[i]; Z += V[i] * b.NZ[i]; } if (n > 30) { const k = 1 / n, d = [X * k - m * x * k * k, Y * k - m * y * k * k, Z * k - m * z * k * k], l = hypot(...d); if (l > 0.004) L = [d[0] / l, d[1] / l, max(0.1, d[2] / l)]; } }
        if (L) Face.lamp(b.head, L);
    };
    const lie = (b, i) => { const { HO, HK, HR } = b.m.spec, dx = (b.RX[i] - HO[0]) / HK, dy = (200 - b.RY[i] - HO[1]) / HK, c = Math.cos(HR), s = Math.sin(HR), q = Face.lie(dx * c + dy * s, dx * s - dy * c, b.RZ[i] / HK); return [q[0] * HK, q[1] * HK]; };
    // a point of a lid (arcs a along, c up; e out from the ball) on the picture: [x, y, depth]
    function lidPoint(b, a, c, sg, e = 0.6) { const X = Face.AX, r = Face.ER + e, t = a / (Face.ER + 0.55), f = c / (Face.ER + 0.55), v = [sin(t) * cos(f), sin(f), cos(t) * cos(f)], p = [0, 1, 2].map((j) => Face.EC[j] + r * (X.eu[j] * v[0] + X.ev[j] * v[1] + X.n[j] * v[2])), s = b.m.spec, q = s.H(p[0], p[1], p[2] * sg); return b.cam.at(...Pose.app(b.M[ID.head], s.warp ? s.warp('head', q) : q)); }
    // The few lines a pen would give a face → [{ kind, p, w }]: lids and their fold, the nose's wing, the cheek, folds of a snarl; only where they are seen.
    const PEN = { wing: [[[99.6, 23.6, 4.4], [97.2, 25, 6], [94, 24.4, 7], [91.6, 22, 7]], 0.8], cheek: [[[35, 30, 14], [37.6, 25.4, 14.4], [38.6, 20.6, 14.6]], 0.32], bone: [[[52, 9.6, 10], [44.5, 11.4, 13.4], [36, 13, 16.4]], 0.36], corner: [[[47.6, 36.8, 10], [45, 38.8, 10], [43.6, 41, 9.3]], 0.7] };
    const FOLDS = [[[89, 15.4, 5], [87.6, 20, 8], [86.6, 25, 9]], [[84.6, 13.6, 5], [82.8, 18.4, 8], [81.4, 23.6, 9.4]], [[80, 11.8, 5], [77.8, 16.6, 8], [76.4, 21.6, 9.4]], [[75.4, 9.6, 5], [73, 14.4, 8], [72, 18.6, 9.2]]];
    function strokes(b) {
        const { m, screen: q, normals: N } = b, F = b.head, R = b.cam.R, o = [], seen = (x, y, d) => { const X = floor((x - b.bx) * b.s), Y = floor((y - b.by) * b.s), i = X < 0 || Y < 0 || X >= b.w || Y >= b.h ? -1 : Y * b.w + X; return i >= 0 && b.A[i] > 0.4 && d < b.DEP[i] + 1; }, run = (kind, pts, w) => { let r = null; for (const p of pts) { if (!p || !seen(p[0], p[1], p[2])) { r = null; continue; } if (!r) o.push({ kind, w, p: (r = []) }); r.push([p[0], p[1]]); } };
        for (const sg of [1, -1]) {
            const st = F.sides[sg > 0 ? 0 : 1], A0 = Face.corner(st.lid, st.young, st.scowl)[0], lid = (f, a0, a1, e, n = 14) => Array.from({ length: n + 1 }, (_, i) => { const a = lerp(a0, a1, i / n), [u, d] = Face.lids(a, st.lid, st.young, st.scowl); return lidPoint(b, a, f(a, u, d), sg, e); });
            run('lid', lid((a, u) => u + 0.1, A0 - (A0 > -Face.W0 ? 0.5 : 1.2), Face.W1 + 1.2, 0.75), 1.5); if (st.lid > 0.1) run('lower', lid((a, u, d) => d - 0.15, A0 + 0.6, Face.W1 + 0.4, 0.7), 0.7); if (st.lid > 0.3) run('fold', lid((a, u) => u + 1.7 + 0.7 * min(1.2, st.lid), -Face.W0 + 1, Face.W1 - 1.6, 0.6), 0.7);
            const mark = (k, P, w) => { const v = tie(m, k + sg, P.map((p) => [p[0], p[1], p[2] * sg])); run(k, v.map((i) => { const nz = R[6] * N[i * 3] + R[7] * N[i * 3 + 1] + R[8] * N[i * 3 + 2]; return nz < 0.08 ? null : [q[i * 3], q[i * 3 + 1], q[i * 3 + 2]]; }), w); };
            for (const k in PEN) if (!(k === 'corner' && m.spec.size) && (b.px > 0.22 || (k !== 'bone' && k !== 'cheek'))) mark(k, PEN[k][0], PEN[k][1]); if (F.snarl > 0.15) FOLDS.forEach((p, k) => mark('snarl' + k, p, 0.62 * F.snarl));
        }
        return o.filter((l) => l.p.length > (l.kind === 'fold' ? 5 : 1));
    }
    // Draws both sides of a face, each only where the skin of that side is seen. draw(g, face): in her units, on a canvas Z times the layers.
    function faces(b, g, Z, draw) {
        const keep = b.face; for (const f of b.faces) {
            { // is that eye there to be seen? the skin at its place is what the lens meets, or a cheek or a brow in front of it
                const e = f.eye, x = floor((e[0] - b.bx) * b.s), y = floor((e[1] - b.by) * b.s), i = x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : y * b.w + x; if (f.turn < 0.25 && (i < 0 || !b.A[i] || b.RZ[i] * f.side < 1 || f.eyeDepth - b.DEP[i] > 1.6)) continue; } const c = document.createElement('canvas'); c.width = b.w * Z; c.height = b.h * Z; const q = c.getContext('2d', { willReadFrequently: true }); b.face = b.d.face = f; q.setTransform(b.s * Z, 0, 0, b.s * Z, -b.bx * b.s * Z, -b.by * b.s * Z); draw(q, f);
            const m = document.createElement('canvas'); m.width = b.w; m.height = b.h; const e = m.getContext('2d'), im = e.createImageData(b.w, b.h); for (let i = 0; i < b.w * b.h; i++) { const id = b.ID[i] - 1; if (b.A[i] && (id === 1 || id === 2)) im.data[i * 4 + 3] = 255 * smooth(-0.5, 0.1, b.RZ[i] * f.side); } e.putImageData(im, 0, 0);
            q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingQuality = 'high'; q.drawImage(m, 0, 0, c.width, c.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
        } b.face = b.d.face = keep;
    }
    // Where something held between her jaws is, in her own space (for a pose's `hang`).
    // a point of her mouth in her space. z: + to her right. Rig.grip: where she holds a puppy by the scruff so that her own muzzle stays in sight: across the side of the jaws, on the side away from us (side: 1 her right … −1)
    const mouth = (P, x = 87, y = 33, who, z = 0) => { const m = skin(who), M = Pose.bones(m.spec, P), q = m.spec.H(x, y, z); return Pose.app(M[ID.head], m.spec.warp ? m.spec.warp('head', q) : q); };
    const grip = (P, side = -1) => mouth(P, 79, 36, undefined, 7.5 * side);
    // The shadow she throws on the ground from a light far away: light = how far (in x and in depth, set axes, per unit of height) it falls.
    // set: a lens of World, or the old { f, horizon, h } of a set. o.low: only what is nearer the ground than that (her units): the paws that touch it. → a mask and where it goes: s.put(g, alpha)
    function shadow(P, set, place, light = [-0.5, 0.35], o = {}) {
        const m = skin(o.who), q = flesh(m, P), cam = set.at ? World.dog(set, place) : lens(set, place), c = cos(place.turn ?? 0), s = sin(place.turn ?? 0), n = q.p.length / 3, p = new Float32Array(n * 3);
        const lx = light[0] * c - light[1] * s * -1 * -1, lz = -light[0] * s - light[1] * c; for (let i = 0; i < n; i++) { const y = max(0, q.p[i * 3 + 1]); p[i * 3] = q.p[i * 3] + y * lx; p[i * 3 + 1] = 0; p[i * 3 + 2] = q.p[i * 3 + 2] + y * lz; }
        let t = m.t; if (o.low) { const T = []; for (let k = 0; k < t.length; k += 3) if (q.p[t[k] * 3 + 1] < o.low && q.p[t[k + 1] * 3 + 1] < o.low && q.p[t[k + 2] * 3 + 1] < o.low) T.push(t[k], t[k + 1], t[k + 2]); if (!T.length) return { put() {} }; t = T; }
        const res = o.res ?? 0.4, r = View.raster([{ p, t }], cam, res, { clip: o.clip, pad: 30 }); if (!r) return { put() {} };
        const V = new Float32Array(r.w * r.h); for (let i = 0; i < V.length; i++) V[i] = r.T[i] >= 0 ? 1 : 0; const B = blur(V, r.w, r.h, max(1, (o.soft ?? 5) * res * cam.f / max(60, cam.at(205, 0, 0)[2])), 2), cv = document.createElement('canvas'); cv.width = r.w; cv.height = r.h; const g = cv.getContext('2d'), im = g.createImageData(r.w, r.h), col = (o.color ?? [18, 10, 26]); for (let i = 0; i < V.length; i++) { im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255 * B[i]; } g.putImageData(im, 0, 0);
        return { put(G, a = 0.7) { G.save(); G.globalAlpha *= a; G.globalCompositeOperation = 'multiply'; G.drawImage(cv, r.x0, r.y0, r.w / res, r.h / res); G.restore(); } };
    }
    // Two bodies (or more) that touch: each painted by itself, laid together point by point, the nearer over the further, with the shade where they meet.
    // list: what World.hound(null, …) gives back, or { b: the shot, put(g) }, all through the same lens. o: { shade: 0.45, color, reach: 9 (how wide the shade, in her units) }
    function together(g, list, o = {}) {
        const L = list.filter((q) => q && q.b), mean = (b) => { let a = 0, n = 0; for (let i = 0; i < b.DEP.length; i += 7) if (b.A[i] > 0.5) { a += b.DEP[i]; n++; } return a / (n || 1); }, T = g.getTransform(), W = g.canvas.width, H = g.canvas.height, col = o.color ?? [22, 12, 34], amt = o.shade ?? 0.45, wide = o.reach ?? 9;
        L.sort((a, c) => (c.far ?? mean(c.b)) - (a.far ?? mean(a.b))); const cvs = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
        L.forEach((q, n) => {
            const b = q.b, { w, h, s } = b, R = max(2, 1.6 * s), Dp = Float32Array.from(b.DEP), G = new Float32Array(w * h); for (let i = 0; i < G.length; i++) G[i] = b.A[i] ? 0 : 1e6;   // the ink runs outside her edge: it is as far as the edge is
            { const step = (i, j, c) => { if (G[j] + c < G[i]) { G[i] = G[j] + c; Dp[i] = Dp[j]; } }; for (let y = 1; y < h; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (G[i]) { step(i, i - 1, 1); step(i, i - w, 1); step(i, i - w - 1, 1.4); step(i, i - w + 1, 1.4); } } for (let y = h - 2; y >= 0; y--) for (let x = w - 2; x > 0; x--) { const i = y * w + x; if (G[i]) { step(i, i + 1, 1); step(i, i + w, 1); step(i, i + w + 1, 1.4); step(i, i + w - 1, 1.4); } } }
            const cut = new Float32Array(w * h), near = new Float32Array(w * h); let any = false, touch = false;
            for (let m = 0; m < L.length; m++) { if (m === n) continue; const e = L[m].b; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { if (G[i] > R) continue; const X = floor(((((x + 0.5) / s + b.bx) * b.K + b.X - e.X) / e.K - e.bx) * e.s), Y = floor(((((y + 0.5) / s + b.by) * b.K + b.Y - e.Y) / e.K - e.by) * e.s); if (X < 0 || Y < 0 || X >= e.w || Y >= e.h) continue; const j = Y * e.w + X; if (e.A[j] < 0.4) continue; const d = Dp[i] - e.DEP[j]; // + the other is in front here
                if (m < n) { const k = clamp(0.5 + d / 0.8); if (k > cut[i]) { cut[i] = k; any = true; } } if (d > 0) { const k = exp(-d / 16); if (k > near[i]) { near[i] = k; touch = true; } } } }
            if (q.b.paint === 'cel' && typeof Film !== 'undefined' && Film.mark) Film.mark(g, (m) => q.put(m)); const c = cvs(W, H), a = c.getContext('2d'); a.setTransform(T); q.put(a);
            const lay = (F, op, rgb3, k) => { const M = cvs(w, h), mg = M.getContext('2d'), im = mg.createImageData(w, h); for (let i = 0; i < F.length; i++) { im.data[i * 4] = rgb3[0]; im.data[i * 4 + 1] = rgb3[1]; im.data[i * 4 + 2] = rgb3[2]; im.data[i * 4 + 3] = 255 * min(1, F[i] * k); } mg.putImageData(im, 0, 0); a.setTransform(T); a.globalCompositeOperation = op; b.put(a, M); a.globalCompositeOperation = 'source-over'; };
            if (touch && amt > 0) lay(blur(near, w, h, max(1, wide * 0.45 * s), 2), 'source-atop', col, amt * 1.5); if (any) lay(cut, 'destination-out', [0, 0, 0], 1);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
        });
    }
    // Another dog's coat over a painted white one: its colour multiplied, a brindle's stripes from the skin itself (they run with the ribs),
    // a paler chest and toes. b must have been shot with { cap: false }. grey: how much of an old dog's white muzzle.
    const COATS = { black: ['#4a4658', 0], blue: ['#8d99ad', 0], fawn: ['#dcae78', 0], brindle: ['#b98a58', 1], red: ['#bd7647', 0] };
    // In gouache a black or a blue coat goes cold and green in the shade, as the darks of the cell do (the white coat it is laid over is painted with violet ones). Ask for it: { cold: 1 } to World.hound or Rig.shoot. Off until then: film/a2.js multiplies an INK of its own over these two coats, and both together turn them bottle green.
    const COLD = { black: [0.525, 0.816, 0.675], blue: [0.525, 0.761, 0.643] };
    // Where another dog is white in the cel, a flat patch with a drawn edge: the blaze on its chest, widest at the breastbone, and its toes → { P: how white a pixel is, E: how much of the line round it }
    function patches(b, o) {
        const { w, h, s } = b, n = w * h, N = Deco.noise, d = new Float32Array(n).fill(-99), P = new Float32Array(n), E = new Float32Array(n), lw = max(0.7, 0.5 * s * min(1, 9 / b.K) ** 0.55); if (o.bib === false) return { P, E };
        for (let i = 0; i < n; i++) if (b.A[i] && !b.MAT[i]) { const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], half = 9.4 * smooth(110, 88, Y) * smooth(60, 74, Y) * smooth(283, 295, X) - 0.7 + 1.6 * (N(Y * 0.32, Z > 0 ? 3 : 9, 7) - 0.5); d[i] = max(half - abs(Z), Y - 193 + 3 * (N(X * 0.22, Z * 0.22, 7) - 0.5)); }
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { if (d[i] < -12) continue; const v = d[i], near = (a, c) => min(a >= 0 && d[a] > -99 ? abs(d[a] - v) : 9, c >= 0 && d[c] > -99 ? abs(d[c] - v) : 9), g = clamp(hypot(near(x ? i - 1 : -1, x < w - 1 ? i + 1 : -1), near(y ? i - w : -1, y < h - 1 ? i + w : -1)), 0.02, 6); P[i] = clamp(v / g + 0.5); E[i] = clamp(lw / 2 + 0.5 - abs(v) / g); }
        return { P, E };
    }
    function coat(b, c, name, o = {}) {
        const cel = b.paint === 'cel' ? patches(b, o) : null, cold = b.paint === 'gouache' && (o.cold ?? b.cold) ? COLD[name] : null;
        const [hex, stripes] = COATS[name], q = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), g = c.getContext('2d', { willReadFrequently: true }), k = c.width / b.w, im = g.getImageData(0, 0, c.width, c.height), D = im.data, N = Deco.noise;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
            const j = (y * c.width + x) * 4; if (!D[j + 3]) continue; const i = min(b.h - 1, floor(y / k)) * b.w + min(b.w - 1, floor(x / k)); if (!b.A[i]) continue; const w = (1 - b.JAC[i]) * (b.MAT[i] ? 0 : 1); if (w <= 0) continue;
            if (cel) { // flats: the coat, or the patch: white in the light; in the shade white's own shade drawn half way to the coat's, so that it never glows
                const L = 0.3 * D[j] + 0.55 * D[j + 1] + 0.15 * D[j + 2], st = stripes ? 1 - 0.5 * stripe(b, i) : 1, on = smooth(172, 214, L), up = b.UN ? 1 - b.UN[i] : 1, fa = b.SOLE?.[b.ID[i] - 1]?.far ?? 0, P = cel.P[i] * up * (1 - 0.55 * fa), e = 0.6 * cel.E[i] * up * (1 - fa); for (let z = 0; z < 3; z++) { const v = D[j + z], own = lerp(v, L * [0.98, 0.98, 1.1][z], 0.62) * q[z] * st, wh = lerp(lerp(0.5 * (v + L) * 0.86, own, 0.5), v * 0.95, on); D[j + z] = lerp(v, lerp(lerp(own, wh, P), own * 0.42, e), w); } continue; }
            const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], front = smooth(286, 292, X) * smooth(12, 4, abs(Z)) * smooth(62, 74, Y) * smooth(112, 98, Y), white = o.bib === false ? 0 : max(front, smooth(191, 194, Y + 2 * N(X * 0.3, Z * 0.3, 7)));
            let st = 1; if (stripes) { const u = (X + Y * 0.45) * 0.36 + abs(Z) * 0.1 + 2.2 * N(X * 0.05, Y * 0.07, 5), n = N(u * 2.4, Y * 0.05 + X * 0.02, 11), m = N(X * 0.11, Y * 0.09, 23); st = 1 - 0.5 * clamp((n - 0.5) * 7) * clamp((m - 0.22) * 4); }
            const fur = 1 + 0.1 * (N(X * 0.9 + Y * 0.3, Y * 0.25 - X * 0.1 + Z * 0.6, 31) - 0.5); const lum = 0.3 * D[j] + 0.55 * D[j + 1] + 0.15 * D[j + 2], sh = lerp(1, 0.7, smooth(190, 245, lum)), ks = 0.62 * w * (1 - white); for (let z = 0; z < 3; z++) D[j + z] = lerp(D[j + z], lum * [0.98, 0.98, 1.1][z], ks) * lerp(1, lerp(q[z] * st * fur * (cold ? lerp(1, cold[z], sh) : 1), 0.93 * (cold ? lerp(1, cold[z], 0.6 * sh) : 1), white), w);
        }
        g.putImageData(im, 0, 0); return c;
    }
    // how dark a brindle's stripe is at a pixel of the layers (0 … 1): fine, broken, down the ribs and leaning back
    const stripe = (b, i) => { const N = Deco.noise, X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], u = (X + Y * 0.45) * 0.36 + abs(Z) * 0.1 + 2.2 * N(X * 0.05, Y * 0.07, 5); return clamp((N(u * 2.4, Y * 0.05 + X * 0.02, 11) - 0.52) * 9) * clamp((N(X * 0.11, Y * 0.09, 23) - 0.25) * 6); };
    // The race cloth in another colour, its light and shade kept; the figure is dark on a pale one.
    function dye(b, c, hex) {
        const q = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), pale = min(...q) > 170, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
        for (let i = 0; i < b.w * b.h; i++) { const j = b.JAC[i], f = max(b.NUM[i], b.TRIM[i]), k = i * 4; if (j < 0.02 || !D[k + 3]) continue; const hi = max(D[k], D[k + 1], D[k + 2]), lo = min(D[k], D[k + 1], D[k + 2]), v = hi / 214, w = clamp((lo / (hi + 1) - 0.34) * 1.2); for (let z = 0; z < 3; z++) { const cloth = min(255, lerp(q[z] * v, 255 * v, w * (1 - f))); D[k + z] = lerp(D[k + z], lerp(cloth, pale ? D[k + z] * [0.13, 0.15, 0.27][z] : D[k + z], f), j); } }
        g.putImageData(im, 0, 0); return c;
    }
    const Basket = (() => {
    // ---- the wire muzzle ------------------------------------------------------------------------------------
    // A racing muzzle of tinned steel wire: four rings, twelve bars welded on their outside that close in a small ring before the nose, leather sewn
    // over the first ring, one strap under the ears and over the nape with its buckle on her right. A solid thing: its own triangles, seen through the
    // dog's lens, hidden by her and hiding her, its shadow on her face. In the pose: muzzle: true or { off: 0 on … 1 a hand's length before the nose,
    // strap: 1 done up … 0 hanging, shake: [forward, down, turn] in head units and radians }.
    const RINGS = [[56, 54.6, -7, 50.5, 13.4], [68.5, 68.6, 0.6, 51.4, 12.2], [82, 82.4, 6.8, 50.6, 10.6], [95, 96, 13, 47.5, 8.6]], TIP = [107.4, 28, 2.3], BARS = 12, STRAP = [[48, 11.6], [41, 12.8], [33, 13.2], [24, 12.8], [14, 12.4], [4, 12]];
    const hoop = ([xa, xb, ya, yb, w], f) => { const c = cos(f), q = sin(f), v = (1 - c) / 2; return [lerp(xa, xb, v), lerp(ya, yb, v), w * Math.sign(q) * abs(q) ** 0.78]; };   // f: 0 over the bridge, π under the chin
    const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], uni = (a) => { const l = hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], mad = (a, b, k) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], dt3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const WIRE = 1, LEATHER = 2, STRAPS = 3, BRASS = 4, WELD = 5;
    const heap = () => ({ p: [], n: [], k: [], u: [], v: [], t: [] });
    function pipe(G, path, r, kind, o = {}) { // a tube along points; u goes round it, v along it
        const m = path.length, C = o.closed, n = o.n ?? 8, T = path.map((_, i) => uni(sub3(path[C ? (i + 1) % m : min(m - 1, i + 1)], path[C ? (i - 1 + m) % m : max(0, i - 1)]))); let a = uni(crs(T[0], abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), s = o.v0 ?? 0; const base = G.p.length / 3, N = C ? m + 1 : m;
        for (let q = 0; q < N; q++) { const i = q % m, w = crs(T[i], a); a = uni(crs(w, T[i])); const b = crs(T[i], a), R = typeof r === 'function' ? r(q / (N - 1)) : r; if (q) s += hypot(...sub3(path[i], path[(q - 1) % m])); for (let j = 0; j <= n; j++) { const f = j / n * PI * 2, d = [0, 1, 2].map((z) => a[z] * cos(f) + b[z] * sin(f)); G.p.push(...mad(path[i], d, R)); G.n.push(...d); G.k.push(kind); G.u.push(j / n); G.v.push(s); } }
        for (let q = 0; q < N - 1; q++) for (let j = 0; j < n; j++) { const i = base + q * (n + 1) + j, k = i + n + 1; G.t.push(i, i + 1, k + 1, i, k + 1, k); }
    }
    const lump = (G, c, ax, r) => { const a = uni(ax), path = []; for (let i = 0; i <= 10; i++) path.push(mad(c, a, r * 1.35 * -cos(i / 10 * PI))); pipe(G, path, (u) => max(0.02, r * sin(u * PI)), WELD, { n: 12 }); };
    // the basket in head units [forward, down, right], made once
    let BASKET = null; const basket = () => {
        if (BASKET) return BASKET; const G = heap(), out = (p, r) => { const c = [p[0], (r[2] + r[3]) / 2, 0], d = uni([0, (p[1] - c[1]) * (r[4] / ((r[3] - r[2]) / 2)) ** 2, p[2]]); return d; }, parts = [];
        const part = (name, f) => { const a = G.t.length; f(); parts.push({ name, a, b: G.t.length }); };
        RINGS.forEach((r, k) => part('ring' + k, () => pipe(G, Array.from({ length: 96 }, (_, i) => hoop(r, i / 96 * PI * 2)), k ? 0.62 : 0.8, WIRE, { closed: true, n: 11, v0: k * 40 })));
        for (let j = 0; j < BARS; j++) part('bar' + j, () => { const f = (j + 0.5) / BARS * PI * 2, K = RINGS.map((r) => { const p = hoop(r, f); return mad(p, out(p, r), 0.9); }), P = []; for (let k = 0; k < 3; k++) for (let i = 0; i < 7; i++) { const t = i / 7, w = K[max(0, k - 1)], v = K[min(3, k + 2)]; P.push([0, 1, 2].map((z) => { const b = K[k][z], c = K[k + 1][z], m0 = (c - w[z]) / 2, m1 = (v[z] - b) / 2; return (2 * t ** 3 - 3 * t * t + 1) * b + (t ** 3 - 2 * t * t + t) * m0 + (3 * t * t - 2 * t ** 3) * c + (t ** 3 - t * t) * m1; })); } const L = K[3], c = cos(f), q = sin(f); for (let i = 0; i <= 9; i++) { const a = i / 9 * PI / 2; P.push([lerp(L[0], TIP[0], sin(a)), lerp(L[1], TIP[1] - TIP[2] * c, 1 - cos(a)), lerp(L[2], TIP[2] * q, 1 - cos(a))]); } pipe(G, P, 0.56, WIRE, { n: 10, v0: 200 + j * 90 }); for (let k = 1; k < 4; k++) lump(G, mad(hoop(RINGS[k], f), out(K[k], RINGS[k]), 0.45), [1, 0, 0], 0.95); });
        part('tip', () => pipe(G, Array.from({ length: 20 }, (_, i) => { const f = i / 20 * PI * 2; return [TIP[0] + 0.4, TIP[1] - TIP[2] * cos(f), TIP[2] * sin(f)]; }), 0.7, WIRE, { closed: true, n: 8, v0: 900 }));
        part('rim', () => { const N = 72, n = 12, base = G.p.length / 3; let s = 0, was = null; for (let i = 0; i <= N; i++) { const f = i / N * PI * 2, p = hoop(RINGS[0], f), d = out(p, RINGS[0]), th = 1.35 + 0.75 * max(0, cos(f)) ** 6; if (was) s += hypot(...sub3(p, was)); was = p; for (let j = 0; j <= n; j++) { const a = j / n * PI * 2, e = [cos(a), d[1] * sin(a), d[2] * sin(a)], q = [p[0] + 2.5 * cos(a), p[1] + d[1] * th * sin(a), p[2] + d[2] * th * sin(a)]; G.p.push(...q); G.n.push(...uni([e[0] / 2.5, e[1] / th, e[2] / th])); G.k.push(LEATHER); G.u.push(cos(a)); G.v.push(s); } } for (let i = 0; i < N; i++) for (let j = 0; j < n; j++) { const a = base + i * (n + 1) + j, k = a + n + 1; G.t.push(a, a + 1, k + 1, a, k + 1, k); } });
        return (BASKET = { ...G, parts });
    };
    // where the strap lies on her skin: for each place along it, the points of the skin round it (the skin carries it when the neck bends)
    const bed = (m) => m.bed ?? (m.bed = (() => {
        const { HO, HR, HK } = m.spec, c0 = cos(HR), s0 = sin(HR), n = m.p.length / 3, Q = []; for (let i = 0; i < n; i++) { if (m.piece[i] || !(m.grp[i] <= 2)) continue; const a = (m.p[i * 3] - HO[0]) / HK, b = (m.p[i * 3 + 1] - HO[1]) / HK, x = a * c0 + b * s0, y = a * s0 - b * c0; if (x < -34 || x > 58 || y > 30) continue; Q.push([i, x, y, m.p[i * 3 + 2] / HK]); }
        const mean = (w) => { let s = 0; for (const q of w) s += q[1]; return w.map((q) => [q[0], q[1] / s]); }, side = ([x, y], sg) => { let L = []; for (const q of Q) { const d = (q[1] - x) ** 2 + (q[2] - y) ** 2; if (d < 7 && q[3] * sg > 1) L.push([q[0], exp(-d / 2.4), q[3] * sg]); } const z = max(...L.map((q) => q[2])); L = L.filter((q) => q[2] > z - 3); return mean(L); };
        const C = STRAP[STRAP.length - 1], up = uni([-19, -16, 0]), over = (a) => { const d = [up[0] * cos(a), up[1] * cos(a), sin(a)], L = []; for (const q of Q) { const v = [q[1] - C[0], q[2] - C[1], q[3]], r = hypot(...v); if (r < 6) continue; const c = dt3(v, d) / r; if (c > 0.994) L.push([q[0], exp((c - 1) * 500), r]); } const r = max(...L.map((q) => q[2])); return mean(L.filter((q) => q[2] > r - 5)); };
        const A = [70, 56, 42, 28, 14, 0, -14, -28, -42, -56, -70].map((a) => a * PI / 180); return [...STRAP.map((p) => side(p, 1)), ...A.map(over), ...STRAP.slice().reverse().map((p) => side(p, -1))];
    })());
    // The whole muzzle as it is in a pose, in the dog's space. grow: thicker by so many head units (for its outline)
    function muzzled(m, P, q, grow = 0) {
        const S = P.muzzle && typeof P.muzzle === 'object' ? P.muzzle : {}, { spec } = m, { HK, H } = spec, h = q.M[ID.head], off = S.off ?? 0, sh = S.shake ?? [0, 0, 0], done = S.strap ?? 1, drop = max(0, (P.jaw ?? 0) - 0.12), B = basket(), G = heap(), ride = sh[2] + drop * 0.42, cr = cos(ride), sr = sin(ride), shift = [off * 62 + sh[0], drop * 3 + sh[1] - 7 * sin(off * PI), 0];
        const inHead = (p) => { const x = p[0] - 50, y = p[1] - 14; return [50 + x * cr - y * sr + shift[0], 14 + x * sr + y * cr + shift[1], p[2]]; }, W = (p) => Pose.app(h, H(p[0], p[1], p[2]));
        const n = B.p.length / 3, p = new Float32Array(n * 3), nn = new Float32Array(n * 3), O = W([0, 0, 0]), ax = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => uni(sub3(W(e), O))), zero = inHead([0, 0, 0]), rot = (d) => sub3(inHead(d), zero), dir = (d) => { const e = rot(d); return [0, 1, 2].map((z) => ax[0][z] * e[0] + ax[1][z] * e[1] + ax[2][z] * e[2]); };
        for (let i = 0; i < n; i++) { const N = [B.n[i * 3], B.n[i * 3 + 1], B.n[i * 3 + 2]], a = W(inHead([B.p[i * 3] + N[0] * grow, B.p[i * 3 + 1] + N[1] * grow, B.p[i * 3 + 2] + N[2] * grow])), d = dir(N); for (let z = 0; z < 3; z++) { p[i * 3 + z] = a[z]; nn[i * 3 + z] = d[z]; } }
        // the strap: from the rim to the skin, along it, to the rim of the other side
        const E = bed(m), L = E.map((w) => { const a = [0, 0, 0], d = [0, 0, 0]; for (const [i, k] of w) for (let z = 0; z < 3; z++) { a[z] += q.p[i * 3 + z] * k; d[z] += q.n[i * 3 + z] * k; } const o = uni(d); return { a: mad(a, o, 0.75 * HK), o }; }), rim = (sg) => { const e = hoop(RINGS[0], sg * 1.12); return { a: W(inHead([e[0] + 0.5, e[1], e[2] - sg * 0.7])), o: dir([0, 0, sg]) }; };
        let pts = [rim(1), ...L, rim(-1)]; if (done < 1) { const N = pts.length, dn = [0, -1, 0]; pts = pts.map((q2, i) => { const f = i / (N - 1), sg = f < 0.5 ? 1 : -1, r = pts[f < 0.5 ? 0 : N - 1], l = min(f, 1 - f) * 2 * 48 * HK, k = smooth(0, 1, clamp(done * 1.6 - 0.6 * min(f, 1 - f) * 2)), a = mad(mad(r.a, dn, l), ax[0], -0.25 * l), b = [0, 1, 2].map((z) => lerp(a[z], q2.a[z], k) + ax[2][z] * sg * sin(k * PI) * 6 * min(1, l / 8)); return { a: b, o: uni([0, 1, 2].map((z) => lerp(r.o[z], q2.o[z], k))) }; }); }
        const smoothen = (A, key) => A.map((c, i) => (i === 0 || i === A.length - 1 ? c[key] : [0, 1, 2].map((z) => 0.25 * A[i - 1][key][z] + 0.5 * c[key][z] + 0.25 * A[i + 1][key][z]))); { const a = smoothen(pts, 'a'), o = smoothen(pts, 'o'); pts = pts.map((c, i) => ({ a: a[i], o: uni(o[i]) })); }
        const cat = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t), fine = (A, e) => { const R = []; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < e; j++) { const t = j / e, [w, x, y, v] = [A[max(0, i - 1)], A[i], A[i + 1], A[min(A.length - 1, i + 2)]]; R.push({ a: [0, 1, 2].map((z) => cat(w.a[z], x.a[z], y.a[z], v.a[z], t)), o: uni([0, 1, 2].map((z) => lerp(x.o[z], y.o[z], t))) }); } R.push(A[A.length - 1]); return R; };
        const band = (A, wd, th, lift = 0, tip = 0, v0 = 0) => { const N = A.length, base = G.p.length / 3, X = [[-1, 0], [-0.96, 0.75], [-0.6, 1], [0, 1.08], [0.6, 1], [0.96, 0.75], [1, 0], [0.9, -0.3], [-0.9, -0.3]], n2 = X.length; let s = v0; for (let i = 0; i < N; i++) { const t = uni(sub3(A[min(N - 1, i + 1)].a, A[max(0, i - 1)].a)), sd = uni(crs(t, A[i].o)), o = uni(crs(sd, t)); if (i) s += hypot(...sub3(A[i].a, A[i - 1].a)) / HK; const w = (tip && i > N - 1 - tip ? wd * sqrt(max(0.02, 1 - ((i - (N - 1 - tip)) / tip) ** 2)) : wd) + grow; for (let j = 0; j <= n2; j++) { const [x, y] = X[j % n2], e = mad(mad(A[i].a, sd, x * w * HK), o, (y * (th + grow) + lift) * HK), d = uni(mad(mad([0, 0, 0], sd, abs(x) > 0.94 ? x * 0.9 : x * 0.12), o, y >= 0 ? 1 - 0.5 * (abs(x) > 0.94 ? 1 : 0) : -1)); G.p.push(...e); G.n.push(...d); G.k.push(STRAPS); G.u.push(x); G.v.push(s); } } for (let i = 0; i < N - 1; i++) for (let j = 0; j < n2; j++) { const a = base + i * (n2 + 1) + j, k = a + n2 + 1; G.t.push(a, a + 1, k + 1, a, k + 1, k); } };
        const A = fine(pts, 5); band(A, 2.5, 0.8); const cut = [G.t.length];
        // the buckle, on her right side under the ear: a brass frame, its prong, the tail of the strap through it and under a loop
        const iB = 5 * 5, at = A[iB], tg = uni(sub3(A[iB + 1].a, A[iB - 1].a)), sd = uni(crs(tg, at.o)), bk = (x, y, z) => mad(mad(mad(at.a, tg, x * HK), sd, y * HK), at.o, z * HK); G.k.length;
        const pin = (path, r) => { const T = heap(); pipe(T, path, (r + grow) * HK, BRASS, { n: 8 }); const b0 = G.p.length / 3; G.p.push(...T.p); G.n.push(...T.n); G.k.push(...T.k); G.u.push(...T.u); G.v.push(...T.v.map((v) => v / HK)); for (const i of T.t) G.t.push(b0 + i); };
        const fr = []; for (let i = 0; i <= 28; i++) { const a = i / 28 * PI * 2, c = cos(a), e = sin(a); fr.push(bk(2.5 * Math.sign(c) * abs(c) ** 0.45, 4.1 * Math.sign(e) * abs(e) ** 0.45, 1.7)); } pin(fr, 0.55); pin([bk(2.4, 0, 1.9), bk(0, 0, 2.5), bk(-2.6, 0, 2.2)], 0.42); cut.push(G.t.length);
        band(A.slice(iB - 1, iB + 13), 2.3, 0.75, 0.95, 4, 60); { const lp = A[iB + 7], t2 = uni(sub3(A[iB + 8].a, A[iB + 6].a)), s2 = uni(crs(t2, lp.o)); const lb = [-3, -2.6, 0, 2.6, 3].map((y, i) => ({ a: mad(mad(lp.a, s2, y * HK), lp.o, [0.4, 1.7, 2, 1.7, 0.4][i] * HK), o: i === 0 ? s2.map((v) => -v) : i === 4 ? s2 : lp.o })); band(lb, 1.1, 0.5, 0, 0, 300); }
        const np = G.p.length / 3, P2 = new Float32Array((n + np) * 3), N2 = new Float32Array((n + np) * 3), k = new Uint8Array(n + np), u = new Float32Array(n + np), v = new Float32Array(n + np), t = new Uint32Array(B.t.length + G.t.length); P2.set(p); P2.set(G.p, n * 3); N2.set(nn); N2.set(G.n, n * 3); k.set(B.k); k.set(G.k, n); u.set(B.u); u.set(G.u, n); v.set(B.v); v.set(G.v, n); t.set(B.t); for (let i = 0; i < G.t.length; i++) t[B.t.length + i] = G.t[i] + n;
        return { p: P2, n: N2, k, u, v, t, cut: cut.map((c) => c + B.t.length) };
    }
    // The muzzle in pieces, for the moment it breaks (B41): things for World.shoot, in the set's metres, each about its own middle, M laying it where it was on her face.
    // P: her pose at that instant (its muzzle still on), place: as for World.hound. → [{ name, mat: 'wire' | 'leather' | 'brass', g, M, at }]; Rig.BITS: those three materials
    const BITS = { wire: { color: '#a3afbc', gloss: 1, shine: 26 }, leather: { color: '#5c3322', gloss: 0.25, shine: 12 }, brass: { color: '#c79a4a', metal: 'gold', gloss: 0.6, shine: 30 } };
    function bits(P, place, o = {}) {
        const m = skin(o.who), Q = muzzled(m, { ...P, muzzle: P.muzzle || true }, flesh(m, P)), B = basket(), O = World.from(place, [0, 0, 0]), ex = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map((e) => sub3(World.from(place, e), O)), k = hypot(...ex[0]), HK = m.spec.HK * k, out = [], at = (i) => World.from(place, [Q.p[i * 3], Q.p[i * 3 + 1], Q.p[i * 3 + 2]]), nr = (i) => uni([0, 1, 2].map((z) => ex[0][z] * Q.n[i * 3] + ex[1][z] * Q.n[i * 3 + 1] + ex[2][z] * Q.n[i * 3 + 2]));
        const add = (name, mat, L) => { if (!L.length) return; const id = new Map(), p = [], n = [], uv = [], t = [], c = [0, 0, 0]; for (const i of L) { let j = id.get(i); if (j === undefined) { id.set(i, (j = id.size)); const a = at(i); p.push(a); n.push(...nr(i)); uv.push(Q.u[i] * 2.5 * HK, Q.v[i] * HK); for (let z = 0; z < 3; z++) c[z] += a[z]; } t.push(j); } for (let z = 0; z < 3; z++) c[z] /= p.length; out.push({ name, mat, at: c, g: { p: Float32Array.from(p.flatMap((a) => sub3(a, c))), n: Float32Array.from(n), uv: Float32Array.from(uv), t: Uint32Array.from(t) }, M: [1, 0, 0, 0, 1, 0, 0, 0, 1, ...c] }); };
        // a ring or a strap breaks across, into as many lengths as cuts say (0 … 1 round it)
        const split = (name, mat, a, b, per, cuts) => { const N = (b - a) / 3 / per, L = cuts.map(() => []); for (let q = 0; q < N; q++) { let j = 0; const f = q / N; while (j < cuts.length && f >= cuts[j]) j++; const to = L[j % cuts.length]; for (let i = a + q * per * 3; i < a + (q + 1) * per * 3; i++) to.push(Q.t[i]); } L.forEach((l, j) => add(name + '.' + j, mat, l)); };
        for (const { name, a, b } of B.parts) { const j = +name.slice(-1) || 0; if (/^ring/.test(name)) split(name, 'wire', a, b, 18, [0.09 + 0.05 * j, 0.41 + 0.04 * ((j * 7) % 3), 0.72 + 0.03 * j]); else if (name === 'rim') split(name, 'leather', a, b, 24, [0.07, 0.56]); else add(name, 'wire', [...Q.t.subarray(a, b)]); }
        split('strap', 'leather', B.t.length, Q.cut[0], 18, [0.52, 1]); add('buckle', 'brass', [...Q.t.subarray(Q.cut[0], Q.cut[1])]); add('tail', 'leather', [...Q.t.subarray(Q.cut[1])]); return out;
    }
    // Those pieces t seconds after it burst: they fly off from its middle, turning, the wires sprung out of shape, fall and come to rest on the floor.
    // o: { power 1, drift [x, y, z] m/s (what she was running at), floor: 0 (its height), seed }
    function burst(list, t, o = {}) {
        if (t <= 0) return list; const mid = [0, 1, 2].map((z) => list.reduce((a, q) => a + q.at[z], 0) / list.length), pw = o.power ?? 1, dr = o.drift ?? [0, 0, 0], G0 = 9.8;
        return list.map((q, i) => {
            const R = Motion.rng((o.seed ?? 'burst') + q.name), soft = q.mat === 'leather', r = () => R() * 2 - 1, d = uni(sub3(q.at, mid)), v = [0, 1, 2].map((z) => dr[z] + pw * ((d[z] + 0.45 * r()) * (soft ? 1.1 : 1.5 + 1.3 * R()) + (z === 1 ? 0.7 + 0.8 * R() : 0))), ax = uni([r(), r(), r()]), P = q.g.p, n = P.length / 3; let rate = (soft ? 5 : 9 + 14 * R()) * (r() > 0 ? 1 : -1), left = t, turn = 0, c = q.at.slice(), size = 0; for (let j = 0; j < P.length; j += 3) size = max(size, hypot(P[j], P[j + 1], P[j + 2]));
            const FL = o.floor ?? 0, low = FL + 0.004; let lain = 0; for (let b = 0; b < 5 && left > 0; b++) { const h = max(0, c[1] - low), fall = (v[1] + sqrt(v[1] * v[1] + 2 * G0 * h)) / G0, e = min(left, fall); turn += rate * e; c = [c[0] + v[0] * e, max(low, c[1] + v[1] * e - G0 * e * e / 2), c[2] + v[2] * e]; left -= e; if (left > 0) { if (!lain) lain = left; v[1] = -(v[1] - G0 * e) * (soft ? 0.12 : 0.36); v[0] *= 0.6; v[2] *= 0.6; rate *= 0.5; } }
            const cs = cos(turn), sn = sin(turn), [x, y, z] = ax, u = 1 - cs, M = [cs + x * x * u, x * y * u - z * sn, x * z * u + y * sn, y * x * u + z * sn, cs + y * y * u, y * z * u - x * sn, z * x * u - y * sn, z * y * u + x * sn, cs + z * z * u];
            // once down it tips over until it lies flat: its thin way is up
            if (lain) { const C = [0, 0, 0, 0, 0, 0]; for (let j = 0; j < P.length; j += 3) { const [a, b, e] = [P[j], P[j + 1], P[j + 2]]; C[0] += a * a; C[1] += a * b; C[2] += a * e; C[3] += b * b; C[4] += b * e; C[5] += e * e; } const tr = C[0] + C[3] + C[5]; let e = [0.3, 0.5, 0.8]; for (let j = 0; j < 40; j++) e = uni([tr * e[0] - C[0] * e[0] - C[1] * e[1] - C[2] * e[2], tr * e[1] - C[1] * e[0] - C[3] * e[1] - C[4] * e[2], tr * e[2] - C[2] * e[0] - C[4] * e[1] - C[5] * e[2]]);
                let w = [0, 1, 2].map((z) => M[z * 3] * e[0] + M[z * 3 + 1] * e[1] + M[z * 3 + 2] * e[2]); if (w[1] < 0) w = w.map((q) => -q); const h = hypot(w[0], w[2]), al = Math.atan2(h, w[1]) * smooth(0, 0.3, lain); if (h > 1e-6) { const [p, r] = [-w[2] / h, w[0] / h], ca = cos(al), sa = sin(al), k = 1 - ca, T = [ca + p * p * k, -r * sa, p * r * k, r * sa, ca, -p * sa, p * r * k, p * sa, ca + r * r * k]; M.splice(0, 9, ...[0, 1, 2].flatMap((a) => [0, 1, 2].map((b) => T[a * 3] * M[b] + T[a * 3 + 1] * M[3 + b] + T[a * 3 + 2] * M[6 + b]))); } }
            // sprung: the ends of a wire bend away from where it was held
            let g = q.g; if (!soft) { const bend = smooth(0, 0.05, t) * (0.12 + 0.3 * R()) / size, e = uni([P[0], P[1], P[2]]), p = Float32Array.from(P); for (let j = 0; j < n; j++) { const s = P[j * 3] * e[0] + P[j * 3 + 1] * e[1] + P[j * 3 + 2] * e[2]; for (let w = 0; w < 3; w++) p[j * 3 + w] += d[w] * bend * (s * s - size * size / 3); } g = { ...g, p }; }
            let dip = 1e9; for (let j = 0; j < n; j += 3) dip = min(dip, M[3] * g.p[j * 3] + M[4] * g.p[j * 3 + 1] + M[5] * g.p[j * 3 + 2]); c[1] = max(c[1], FL - dip); return { ...q, g, M: [...M, ...c], turn, i };
        });
    }
    // The light of a paint, seen from the lens, in her own space
    const toDog = (b, L) => { const R = b.cam.R; return uni([0, 1, 2].map((z) => R[z] * L[0] - R[3 + z] * L[1] + R[6 + z] * max(0.12, L[2]))); };
    // where pixel (x, y) of the layers is in her space, at the depth d
    const unproject = (b, x, y, d) => { const C = b.lens, R = C.R, E = C.E, a = b.X + (b.bx + x / b.s) * b.K - C.X, c = b.Y + (b.by + y / b.s) * b.K - C.Y, k = C.flat ? 1 / C.f : d / C.f, u = a * k, v = -c * k, w = C.flat ? 4000 - d : -d; return [E[0] + R[0] * u + R[3] * v + R[6] * w, E[1] + R[1] * u + R[4] * v + R[7] * w, E[2] + R[2] * u + R[5] * v + R[8] * w]; };
    // Lays the muzzle on a painted dog. c: her canvas (any whole multiple of the layers); S: the paint's hand, { mat(kind, q, out): the colour of a point
    // (q: n the normal [right, down, to us], l how much it faces the light, s its glint, u across, v along, w pixels per head unit, hx a number that
    // stays with the place), line: the colour of its outline, edge: how thick (head units), shade: [r, g, b] what its shadow leaves of the skin, soft }.
    function muzzle(c, b, S, L) { const q = flesh(b.m, b.pose); return lay(c, b, S, L, (grow) => muzzled(b.m, b.pose, q, grow)); }
    function lay(c, b, S, L, make, bare) {
        const m = b.m, s = b.s, HK = m.spec.HK, clip = [b.bx, b.by, b.bx + b.w / s, b.by + b.h / s], wpx = s * HK * 1.2, F = wpx < 2.5 ? 4 : wpx < 7 ? 3 : 2, Lv = uni(L ?? b.head?.lightAt ?? [-0.4, -0.7, 0.55]), M = make(0); if (!M) return c; const r = View.raster([{ p: M.p, t: M.t }], b.cam, s * F, { clip }); if (!r) return c;
        const g = c.getContext('2d', { willReadFrequently: true }), k = c.width / b.w, im = g.getImageData(0, 0, c.width, c.height), D = im.data, half = uni([Lv[0], Lv[1], Lv[2] + 1]);
        // its shadow: the wires seen from the lamp; a point of her face is dark when one of them is nearer to it
        if (!bare) { const l = toDog(b, Lv), a = uni(crs(l, [0, 1, 0])), e = crs(a, l), eye = (x, y, z) => [x * a[0] + y * a[1] + z * a[2], -(x * e[0] + y * e[1] + z * e[2]), 2000 - (x * l[0] + y * l[1] + z * l[2])], sc = clamp(s * 1.2, 3, 14), sm = View.raster([{ p: M.p, t: M.t }], { at: eye }, sc, {}), rad = (S.soft ?? 0.5) * HK * sc;
            if (sm) for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) {
                const id = b.ID[i] - 1; if (b.A[i] < 0.3 || !(id === 0 || (id > 0 && id < 5))) continue; const f = smooth(0.02, 0.28, b.NX[i] * Lv[0] + b.NY[i] * Lv[1] + b.NZ[i] * Lv[2]); if (!f) continue;
                const o = unproject(b, x + 0.5, y + 0.5, b.DEP[i]), z = eye(...o), X = (z[0] - sm.x0) * sc, Y = (z[1] - sm.y0) * sc; if (X < -2 || Y < -2 || X > sm.w + 2 || Y > sm.h + 2) continue; let v = 0; const far = id === 0, wd = far ? 7 : 3, hw = (wd - 1) / 2, rd = far ? max(rad, 1.1 * sc) : rad;   // on her neck and shoulder it has gone soft
                for (let j = 0; j < wd * wd; j++) { const u = floor(X + ((j % wd) - hw) * rd), w = floor(Y + (floor(j / wd) - hw) * rd); if (u < 0 || w < 0 || u >= sm.w || w >= sm.h) continue; const zz = sm.Z[w * sm.w + u]; if (zz && 1 / zz < z[2] - 0.7) v++; }
                if (!v) continue; let t = v / (wd * wd) * f * (far ? 0.9 : 1); if (S.crisp) t = far ? smooth(0.22, 0.3, t) * 0.6 : smooth(0.35, 0.6, t); for (let yy = y * k; yy < (y + 1) * k; yy++) for (let xx = x * k; xx < (x + 1) * k; xx++) { const j = (yy * c.width + xx) * 4; for (let n = 0; n < 3; n++) D[j + n] *= 1 - t * (1 - S.shade[n]); }
            } }
        // the shot's own lamps, when the dog was shot with them (World.hound): how much of them reaches each spot of the wires, on the scale of her skin. Without them a wire shines as if a lamp stood by the lens.
        // (The cel paints her in flats whatever the lamps are: her muzzle too.)
        let lit = null; if (b.lit && b.paint !== 'cel' && typeof World !== 'undefined') {
            const n = b.w * b.h, f = { w: b.w, h: b.h, s, bx: b.bx, by: b.by, X: b.X, Y: b.Y, K: b.K, lens: b.lens }, R = b.cam.R, Nn = [0, 0, 0], ox = (r.x0 - b.bx) * s, oy = (r.y0 - b.by) * s; for (const k of ['A', 'DEP', 'NX', 'NY', 'NZ', 'AO']) f[k] = new Float32Array(n);
            for (let y = 0; y < r.h; y++) for (let x = 0, i = y * r.w; x < r.w; x++, i++) { if (r.T[i] < 0) continue; const X = floor(ox + (x + 0.5) / F), Y = floor(oy + (y + 0.5) / F); if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) continue; const j = Y * b.w + X, z = 1 / r.Z[i]; if (f.A[j] && z > f.DEP[j] + 1) continue; if (z < f.DEP[j] - 1) f.A[j] = f.NX[j] = f.NY[j] = f.NZ[j] = 0; View.sample(r, i, () => M.n, 3, Nn); const c0 = R[6] * Nn[0] + R[7] * Nn[1] + R[8] * Nn[2], e = c0 < 0 ? -1 : 1; f.DEP[j] = z; f.A[j]++; f.NX[j] += e * (R[0] * Nn[0] + R[1] * Nn[1] + R[2] * Nn[2]); f.NY[j] -= e * (R[3] * Nn[0] + R[4] * Nn[1] + R[5] * Nn[2]); f.NZ[j] += e * c0; }
            for (let j = 0; j < n; j++) if (f.A[j]) { const l = hypot(f.NX[j], f.NY[j], f.NZ[j]) || 1; f.NX[j] /= l; f.NY[j] /= l; f.NZ[j] /= l; } const V = World.light(f, b.lit).V; lit = new Float32Array(n); for (let j = 0; j < n; j++) if (f.A[j]) lit[j] = smooth(0.08, 0.5, 1 - exp(-1.25 * V[j] * b.lit.k));
        }
        const paint = (r, M, ink) => {
            const W = ceil(r.w / F) + 1, H = ceil(r.h / F) + 1, ox = (r.x0 - b.bx) * s, oy = (r.y0 - b.by) * s, acc = new Float32Array(c.width * 4), q = { n: [0, 0, 0], w: s * HK }, out = [0, 0, 0], Nn = [0, 0, 0], uv = [0, 0]; void W; void H; const per = 1 / (F * F) * k * k, rows = new Map(), row = (y) => { let a = rows.get(y); if (!a) rows.set(y, (a = new Float32Array(c.width * 4))); return a; }; void acc;
            const done = (y) => { const a = rows.get(y); if (!a) return; rows.delete(y); for (let x = 0; x < c.width; x++) { const w = a[x * 4 + 3]; if (!w) continue; const al = min(1, w), j = (y * c.width + x) * 4, A0 = D[j + 3] / 255, A1 = al + A0 * (1 - al); for (let n = 0; n < 3; n++) D[j + n] = (a[x * 4 + n] / w * al + D[j + n] * A0 * (1 - al)) / A1; D[j + 3] = 255 * A1; } };
            let last = -1; for (let y = 0; y < r.h; y++) {
                const py = (oy + (y + 0.5) / F) * k, cy = floor(py); while (last < cy - 1) done(last++); if (cy < 0 || cy >= c.height) continue; const A = row(cy), by = min(b.h - 1, floor(py / k));
                for (let x = 0, i = y * r.w; x < r.w; x++, i++) {
                    const t = r.T[i]; if (t < 0) continue; const px = (ox + (x + 0.5) / F) * k, cx = floor(px); if (cx < 0 || cx >= c.width) continue; const bi = by * b.w + min(b.w - 1, floor(px / k)), kind = M.k[M.t[t]], z = 1 / r.Z[i];
                    if (b.A[bi] > 0.5 && z > b.DEP[bi] + (kind === STRAPS || kind === BRASS ? 1.4 : 0.25) + (ink ? 0.2 : 0)) continue;
                    if (!b.A[bi]) { b.A[bi] = 1e-3; b.DEP[bi] = z; } else if (z < b.DEP[bi]) b.DEP[bi] = z;   // a hand before it, a bar, the other dog hide it by its own depth
                    if (ink) { out[0] = ink[0]; out[1] = ink[1]; out[2] = ink[2]; } else {
                        View.sample(r, i, () => M.n, 3, Nn); const R = b.cam.R; let X = R[0] * Nn[0] + R[1] * Nn[1] + R[2] * Nn[2], Y = -(R[3] * Nn[0] + R[4] * Nn[1] + R[5] * Nn[2]), Z = R[6] * Nn[0] + R[7] * Nn[1] + R[8] * Nn[2]; if (Z < 0) { X = -X; Y = -Y; Z = -Z; } const l = 1 / (hypot(X, Y, Z) || 1); q.n[0] = X * l; q.n[1] = Y * l; q.n[2] = Z * l; q.l = q.n[0] * Lv[0] + q.n[1] * Lv[1] + q.n[2] * Lv[2]; q.s = max(0, q.n[0] * half[0] + q.n[1] * half[1] + q.n[2] * half[2]);
                        View.sample(r, i, () => M.u, 1, uv); q.u = uv[0]; View.sample(r, i, () => M.v, 1, uv); q.v = uv[0]; const m = lit ? lit[bi] : 1, dk = S.dark ?? 0.6; q.l *= m; q.s *= 0.8 + 0.2 * m; S.mat(kind, q, out); if (m < 1) for (let n = 0; n < 3; n++) out[n] *= dk + (1 - dk) * m;
                    }
                    const o = cx * 4; A[o] += out[0] * per; A[o + 1] += out[1] * per; A[o + 2] += out[2] * per; A[o + 3] += per;
                }
            }
            for (const y of [...rows.keys()].sort((a, d) => a - d)) if (y >= 0 && y < c.height) done(y);
        };
        const grow = max(S.edge ?? 0.3, (S.edgePx ?? 0.7) / (s * HK)); if (S.line) { const H = make(grow), h = View.raster([{ p: H.p, t: H.t }], b.cam, s * F, { clip }); if (h) paint(h, H, S.line); } paint(r, M, null);
        g.putImageData(im, 0, 0); return c;
    }
    // The buckle of the jacket's belly band, on both sides: a frame, its prong, the end of the webbing under it
    function buckle(c, b, S, L) {
        const C = b.cloth, HK = b.m.spec.HK; if (!C || b.s < 1.1 || !S) return c; const { NA } = C, at = [1, -1].map((sg) => { let k = -1, bd = 1e9; for (let i = 0; i < C.rest.length; i += 3) { if (C.rest[i + 2] * sg < 4) continue; const d = (C.rest[i] - Cloth.BAND) ** 2 + (C.rest[i + 1] - Cloth.BTOP + 5) ** 2; if (d < bd) { bd = d; k = i / 3; } } const P = (i) => [C.p[i * 3], C.p[i * 3 + 1], C.p[i * 3 + 2]], w = floor(k / NA) * NA, up = uni(sub3(P(w + (k - w + (sg > 0 ? NA - 2 : 2)) % NA), P(w + (k - w + (sg > 0 ? 2 : NA - 2)) % NA))), n = uni([C.n[k * 3], C.n[k * 3 + 1], C.n[k * 3 + 2]]), sd = uni(crs(up, n)); return { o: P(k), up, n, sd }; });
        return lay(c, b, S, L, (grow) => { const G = heap(); grow *= HK; for (const { o, up, n, sd } of at) { const pt = (x, y, z) => mad(mad(mad(o, sd, x), up, y), n, z), T = heap(), fr = []; for (let i = 0; i <= 24; i++) { const a = i / 24 * PI * 2, x = cos(a), y = sin(a); fr.push(pt(3.3 * Math.sign(x) * abs(x) ** 0.4, 2.5 * Math.sign(y) * abs(y) ** 0.4, 0.75)); } pipe(T, fr, 0.42 + grow, BRASS, { n: 8 }); pipe(T, [pt(0, 2.5, 0.9), pt(0, 0, 1.35), pt(0, -2.6, 1)], 0.3 + grow, BRASS, { n: 7 }); const k = G.p.length / 3; for (const z of ['p', 'n', 'k', 'u', 'v']) for (const v of T[z]) G[z].push(v); for (const i of T.t) G.t.push(k + i); } return G; }, true);
    }
    return { bits, burst, BITS, muzzle, muzzled, basket, bed, lay, buckle, WIRE, LEATHER, STRAPS, BRASS, WELD };
    })(), { muzzle } = Basket;
    // The same as lines, as it was first drawn (kept for the old calls): rings, bars from the first to the nose, and the two
    // straps that hold it. Every line comes back cut where the head hides it, with how much it faces us.
    function cage(b) {
        const { m, M, cam } = b, { HK, H } = m.spec, W = (hx, hy, z) => Pose.app(M[ID.head], H(hx, hy, z)), drop = (b.pose.jaw ?? 0) * 8, R = cam.R;
        // rings: [x at the top, x at the bottom, top, bottom, half width]
        const RINGS = [[50, 53, -7.5, 47 + drop, 10.6], [66, 67, 0.5, 47.5 + drop, 9.6], [81, 82, 8, 46.5 + drop, 8], [95, 96, 14.5, 43.5 + drop * 0.8, 6.2]], TIP = [107.5, 26, 3];
        const ring = ([xa, xb, ya, yb, wz], f) => { const c = cos(f), q = sin(f), v = (1 - c) / 2; return [lerp(xa, xb, v), lerp(ya, yb, v), wz * Math.sign(q) * abs(q) ** 0.72]; };   // f: 0 over the bridge, π under the chin
        const line = (pts, kind) => { // pts in head coordinates with a direction outwards
            const o = []; let run = null; for (const [hx, hy, z, ny, nz] of pts) { const p = W(hx, hy, z), s = cam.at(...p), h = M[ID.head], n = [0, 1, 2].map((r) => h[r * 3 + 1] * -ny + h[r * 3 + 2] * nz), f = R[6] * n[0] + R[7] * n[1] + R[8] * n[2], x = floor((s[0] - b.bx) * b.s), y = floor((s[1] - b.by) * b.s), i = x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : y * b.w + x, seen = i < 0 || b.A[i] < 0.4 || s[2] < b.DEP[i] + 0.9; if (!seen) { run = null; continue; } if (!run) o.push((run = [])); run.push([s[0], s[1], f, s[2]]); }
            return o.filter((r) => r.length > 1).map((p) => ({ kind, p, f: p.reduce((a, q) => a + q[2], 0) / p.length, d: p.reduce((a, q) => a + q[3], 0) / p.length }));
        };
        const out = []; RINGS.forEach((r, k) => { for (const [a, e] of [[0, PI], [PI, PI * 2]]) out.push(...line(Array.from({ length: 19 }, (_, i) => { const f = lerp(a, e, i / 18), p = ring(r, f); return [...p, -cos(f), sin(f)]; }), k ? 'ring' : 'rim')); });
        const N = 10; for (let j = 0; j < N; j++) { const f = (j + 0.5) / N * PI * 2, pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24 * RINGS.length, k = min(RINGS.length - 1, floor(u)), v = u - k, A = ring(RINGS[k], f), B = k < RINGS.length - 1 ? ring(RINGS[k + 1], f) : [TIP[0], TIP[1] + TIP[2] * -cos(f), TIP[2] * sin(f)], bow = k === RINGS.length - 1 ? sin(v * PI / 2) : v; pts.push([lerp(A[0], B[0], k === RINGS.length - 1 ? sin(v * PI / 2) : v), lerp(A[1], B[1], k === RINGS.length - 1 ? 1 - cos(v * PI / 2) : v), lerp(A[2], B[2], k === RINGS.length - 1 ? 1 - cos(v * PI / 2) : v), -cos(f), sin(f)]); void bow; } out.push(...line(pts, 'bar')); }
        out.push(...line(Array.from({ length: 15 }, (_, i) => { const f = i / 14 * PI * 2; return [TIP[0], TIP[1] - TIP[2] * cos(f), TIP[2] * sin(f), -cos(f), sin(f)]; }), 'ring'));
        // leather on the skin: from the rim, under the ear, round the nape; and round the throat
        const straps = []; for (const sg of [1, -1]) for (const S of [[[52, 9], [36, 12.5], [18, 12.5], [4, 5], [-6, -3]], [[52, 44], [34, 47], [14, 44], [-2, 30], [-7, 12], [-6, -3]]]) straps.push(...line(Galga.open(S, 6).map(([x, y]) => [x, y, sg * (m.head.skull(x, y) + 0.9), 0, sg]), 'strap'));
        return { k: b.face.K, wires: out.sort((p, q) => q.d - p.d), straps };
    }
    // What a drawing says as a mirror in her eye: draw(g, r) paints on a canvas whose middle is the middle of the iris, r canvas pixels to the iris's edge;
    // → a function for the pose's reflect. a: how strongly it shows (1)
    const mirror = (draw, o = {}) => { const n = o.size ?? 512, span = o.span ?? 1.6, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }), r = n / 2 / span; g.translate(n / 2, n / 2); draw(g, r); const D = g.getImageData(0, 0, n, n).data, k = o.a ?? 1; return (u, v, out) => { const x = clamp(n / 2 + u * r - 0.5, 0, n - 1.01), y = clamp(n / 2 + v * r - 0.5, 0, n - 1.01), i = floor(x), j = floor(y), a = x - i, b = y - j; let A = 0; out[0] = out[1] = out[2] = 0; for (let q = 0; q < 4; q++) { const w = ((q & 1) ? a : 1 - a) * ((q >> 1) ? b : 1 - b), e = ((j + (q >> 1)) * n + i + (q & 1)) * 4, al = D[e + 3] / 255 * w; A += al; for (let z = 0; z < 3; z++) out[z] += D[e + z] * al; } if (A > 0) for (let z = 0; z < 3; z++) out[z] /= A; return A * k; }; };
    // Her eye by itself, as large as wanted, with the skin and fur round it: g the canvas, paint 'gouache' | 'deco' | 'cel', (x, y) where the middle of the
    // iris is when she looks straight out, size: the opening from corner to corner in units of the stage. o: look, pupil, lids, brow, haw, glint, glow, muzzle … as
    // in a pose (or o.pose), reflect: a function as in a pose or a drawing (g, r) → void with o.drawn; side 'R' (her nose to the right) | 'L'; roll: turned in the
    // picture; turn: [yaw, pitch] the lens goes round the eye; light: [right, down, to us]; lamp: how much light there is (1); clip: [x0, y0, x1, y1]; who.
    function eyeShot(g, paint, x, y, size, o = {}) {
        const m = skin(o.who), sg = o.side === 'L' ? -1 : 1, P = { ear: [0.6, 0.6], ...o.pose }; for (const k of ['look', 'pupil', 'lids', 'brow', 'haw', 'glint', 'glow', 'eyeshine', 'reflect', 'muzzle', 'wet']) if (o[k] !== undefined) P[k] = o[k]; if (o.lid !== undefined) P.lids = o.lid; if (o.drawn && P.reflect) P.reflect = mirror(P.reflect, o);
        const { spec } = m, h = Pose.bones(spec, P)[ID.head], wp = spec.warp ?? ((_, p) => p), at = (v) => Pose.app(h, wp('head', spec.H(v[0], v[1], v[2] * sg))), { AX, EC, ER, W0, W1 } = Face, add = (a, b, k) => a.map((v, i) => v + b[i] * k), un = Face.unit, C = at(add(EC, AX.n, ER)), dir = (a) => { const p = at(add(add(EC, AX.n, ER), a, 1)); return un(p.map((v, i) => v - C[i])); };
        let n = dir(AX.n), u = dir(AX.eu); if (sg < 0) u = u.map((v) => -v); let v = un(Face.cross(n, u)); u = un(Face.cross(v, n)); const spin = (a, b, t) => [a.map((q, i) => q * cos(t) + b[i] * sin(t)), b.map((q, i) => q * cos(t) - a[i] * sin(t))]; const [ty, tp] = o.turn ?? [0, 0]; [n, u] = spin(n, u, ty); [n, v] = spin(n, v, tp); [u, v] = spin(u, v, o.roll ?? 0);
        const wide = hypot(...at(add(EC, AX.eu, W1)).map((q, i) => q - at(add(EC, AX.eu, -W0))[i])), k = size / wide, R = [...u, ...v, ...n], cam = { R, E: C, f: k, X: x, Y: y, flat: 1, at: (a, b, c) => { const p = a - C[0], q = b - C[1], r = c - C[2]; return [x + k * (R[0] * p + R[1] * q + R[2] * r), y - k * (R[3] * p + R[4] * q + R[5] * r), 4000 - (R[6] * p + R[7] * q + R[8] * r)]; } };
        const res = (o.res ?? 1) * (paint === 'cel' ? 1.4 : 1), b = shoot(P, cam, { who: o.who, res, clip: o.clip ?? [0, 0, 1600, 900], at: C, ...(paint === 'cel' ? { fine: 1, broad: 14, parts: 1 } : {}) }); if (!b) return null; const L = un(o.light ?? [-0.42, -0.72, 0.55]), lamp = o.lamp ?? 1, tone = (i) => clamp(0.1 + lamp * (0.78 * max(0, b.NX[i] * L[0] + b.NY[i] * L[1] + b.NZ[i] * L[2]) + 0.16) - 0.3 * b.AO[i], 0, 1); let c;
        if (paint === 'gouache') c = Gouache.body(b, (i) => [tone(i), o.warm ?? 0.15], { key: L, ...o.paint }).canvas; else if (paint === 'cel') c = Cel.body(b, { light: L, ...o.paint }).canvas; else { const D2 = Deco.dog(Cast.air, b, b.s, { light: L, tone, ...o.paint }); Deco.face(Cast.air, D2, { light: L, ...o.paint }); c = D2.c; }
        if (g) b.put(g, c, o.alpha ?? 1); return { b, c, k };
    }
    // One blink, s seconds after it began: how open the lids are (1 → 0 → 1). Shut in 70 ms, opened again in twice that.
    const shut = (s, len = 0.24) => { const x = s / len; return x <= 0 || x >= 1 ? 1 : x < 0.3 ? 1 - smooth(0, 0.3, x) : x < 0.42 ? 0 : smooth(0.42, 1, x); };
    // Blinks now and then, never at even times, sometimes twice: multiply lids by it. every: seconds between two, seed: which dog
    const blink = (t, o = {}) => { const every = o.every ?? 3.2, sd = o.seed ?? 0, n = floor(t / every); let v = 1; for (let k = n - 1; k <= n; k++) { const a = (k + 0.15 + 0.7 * Face.noise(k * 1.7 + 0.5, sd * 3.1 + 0.5, 61)) * every, two = Face.noise(k * 2.3 + 0.5, sd * 5.7 + 0.5, 62) > 0.62; v = min(v, shut(t - a, o.len)); if (two) v = min(v, shut(t - a - 0.31, o.len)); } return v; };
    // The skin of a pose as it stands, for whoever needs its triangles (shadows, mirrors: rig/world.js)
    const posed = (P, who) => { const m = skin(who), q = flesh(m, P); return { p: Float32Array.from(q.p), n: Float32Array.from(q.n), t: m.t }; };
    return { hairs, whiskers, lamp, lie, foot, strokes, tie, lidPoint, visage, bend, flesh, skin, posed, shoot, mouth, grip, together, shadow, cage, muzzle, muzzleBits: Basket.bits, burst: Basket.burst, BITS: Basket.BITS, Basket, Cloth, blink, shut, mirror, eye: eyeShot, coat, dye, stripe, COATS, lens, faces, blur, sdf, marks, GROUPS, GI };
})();
