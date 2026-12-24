// Figure · what every body in the film is made of: bones, sleeves, skirts, boots, mittens, light.
// Every pose is a NEW drawing: outlines are built from the joints each time, with the manner of the
// approved keeper (keeper.js): one flat tone, a lit edge, a cool edge, folds gathered in the crook.
//
// Frame: figure units, (0, 0) is the snow between the feet, y up is negative, 1190 = 1.75 m.
// Everybody is drawn facing the viewer's RIGHT, three quarters; to face left the caller mirrors the
// whole figure (g.scale(-1, 1)) and mirrors the light with Figure.flip(L).
//
//   const f = Figure.painter(g, mode)                  mode 'line' | 'flat' | 'lit' (as in keeper.js)
//   f(pts, fill, layers, { local, grain, fade })
//   L = Figure.light({ to: [1, -0.2], w: 1, cool: 1 })  the key light: where it is seen from the body
//   M = Figure.mat('#142340')                          a cloth: every tone derived from its base
//   Figure.cloth(L, M, { core, lit, rim, more })       the layers of a cloth form about 2 × core wide
//   Figure.ik(A, B, l1, l2, s) → [elbow, hand]         s = +1 / -1: which side the joint goes to
//   Figure.sleeve(f, A, E, W, [wA, wE, wW], L, M, o)   an arm (half widths); bends in a curve
//   Figure.leg(f, hip, foot, L, o)                     a stick leg and its boot; foot = [x, y, turn]
//   const q = Figure.spine(waist, neck, bulge)         q(pts): a drawing made upright (waist y -632,
//                                                       neck y -950, x across) laid on that spine
//   Figure.skirt(f, g, o)                              a coat's skirt in panels, see below
//   Figure.mitt(f, g, kind, L, o)                      a mitten in its own frame, see below
//   Figure.grade(c, box, { mul, a, add, addA })        light of the place over a painted figure
(function (root) {
    const P = PaintedLight, { form, line, dot, shape, ell, mix } = P;
    const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k], sub = (a, b) => [a[0] - b[0], a[1] - b[1]], len = (a) => Math.hypot(a[0], a[1]), unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
    const lerp = (a, b, t) => a + (b - a) * t, lp = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const place = (pts, at, rot = 0, s = 1, fx = 1) => { const c = Math.cos(rot) * s, d = Math.sin(rot) * s; return pts.map(([x, y, k]) => [at[0] + x * fx * c - y * d, at[1] + x * fx * d + y * c, k]); };

    function painter(g, mode = 'lit') {
        const f = (pts, fill, layers = [], o = {}) => {
            if (mode === 'line') { const p = shape(pts); g.fillStyle = '#b6b797'; g.fill(p); g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = '#1b1b16'; g.stroke(p); return; }
            if (mode === 'flat') { g.fillStyle = o.local ?? fill; g.fill(shape(pts)); return; }
            form(g, pts, { fill, layers, grain: 0.2, dot: 0.62, ...o });
        };
        f.g = g; f.mode = mode; f.lit = mode === 'lit'; return f;
    }

    // --- light and cloth ------------------------------------------------------------------------
    const light = (o = {}) => { const d = unit(o.to ?? [1, -0.15]); return { d, w: o.w ?? 1, cool: o.cool ?? 1, c: unit(o.from ?? [-d[0] || -0.4, -0.5]) }; };
    const flip = (L) => ({ ...L, d: [-L.d[0], L.d[1]], c: [-L.c[0], L.c[1]] });
    const mat = (base, o = {}) => ({ base, local: mix(base, '#c8d0dc', 0.28), deep: mix(base, '#060c1c', 0.55), mid: mix(base, '#b06a56', 0.42), warm: mix(base, '#e6a878', 0.62), hot: mix(base, '#ffdca6', 0.86), soft: mix(base, '#3a78bc', 0.5), cool: mix(base, '#7cbdf0', 0.68), ...o });
    const COAT = { base: '#142340', local: '#33466e', deep: '#0a1226', mid: '#554f68', warm: '#97807a', glow: '#d3a078', hot: '#e2b182', soft: '#27508a', cool: '#4d86c4' };
    const cloth = (L, M, o = {}) => { const k = o.core ?? 40, q = o.lit ?? k * 0.42, w = L.w * (o.w ?? 1), c = L.cool * (o.cool ?? 1), D = L.d; return [
        w > 0.02 && { edge: [D[0] * k, D[1] * k], blur: k * 0.42, color: M.mid, a: Math.min(1, w) * 0.9, spray: 0.5 },
        w > 0.02 && { edge: [D[0] * q, D[1] * q], blur: q * 0.34, color: M.warm, a: Math.min(1, w), spray: 0.35 },
        c > 0.02 && { edge: [L.c[0] * k * 0.5, L.c[1] * k * 0.5], blur: k * 0.24, color: M.soft, a: 0.6 * c, spray: 0.5 },
        w > 1 && { edge: [D[0] * q * 0.72, D[1] * q * 0.72], blur: q * 0.3, color: M.glow ?? mix(M.warm, '#ffc890', 0.55), a: Math.min(1, (w - 1) * 1.4), spray: 0.3 },
        ...(o.more ?? []),
        w > 0.02 && { edge: [D[0] * (o.rim ?? 4.5), D[1] * (o.rim ?? 4.5)], blur: 0.9, color: M.hot, a: Math.min(1, w) * 0.9 },
        c > 0.02 && { edge: [L.c[0] * 4.2, L.c[1] * 4.2], blur: 0.9, color: M.cool, a: 0.85 * c },
    ]; };
    const shadow = (pts, a = 0.7, blur = 7, color = '#0a1226') => ({ mass: pts, blur, color, a, mode: 'multiply', spray: 0.3 });

    // --- bones ----------------------------------------------------------------------------------
    function ik(A, B, l1, l2, s = 1) {
        let d = sub(B, A), D = len(d); const m = (l1 + l2) * 0.995; if (D > m) { B = add(A, unit(d), m); d = sub(B, A); D = m; }
        const a = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), u = unit(d);
        return [[A[0] + u[0] * a - u[1] * h * s, A[1] + u[1] * a + u[0] * h * s], B];
    }
    // the outline of something tubular through three joints: round on the outside of the bend, creased inside
    function tube(A, E, W, w, o = {}) {
        const d1 = unit(sub(E, A)), d2 = unit(sub(W, E)), cr = d1[0] * d2[1] - d1[1] * d2[0], s = cr >= 0 ? -1 : 1, bendK = Math.acos(clamp(d1[0] * d2[0] + d1[1] * d2[1], -1, 1));
        const n1 = [-d1[1] * s, d1[0] * s], n2 = [-d2[1] * s, d2[0] * s], b = unit(add(n1, n2)), [wA, wE, wW] = w, L1 = len(sub(E, A)), L2 = len(sub(W, E));
        const k1 = Math.min(0.42, wE * 0.9 / L1), k2 = Math.min(0.42, wE * 0.9 / L2), at1 = (t) => lp(A, E, t), at2 = (t) => lp(E, W, t);
        const out = [add(A, n1, wA), add(at1(0.45), n1, lerp(wA, wE, 0.5) * 1.03), add(at1(1 - k1), n1, wE * 1.02), add(E, b, wE * lerp(1, 1.1, bendK / 3)), add(at2(k2), n2, wE * 1.0), add(at2(0.62), n2, lerp(wE, wW, 0.66)), [...add(W, n2, wW), 1]];
        const inn = [[...add(W, n2, -wW), 1], add(at2(0.55), n2, -lerp(wE, wW, 0.6) * 0.96), add(E, b, -wE * lerp(0.98, 0.72, clamp(bendK / 1.4))), add(at1(0.5), n1, -lerp(wA, wE, 0.5)), add(A, n1, -wA)];
        if (bendK > 0.9) inn[2] = [...inn[2], 1];
        return { pts: [...out, ...inn], s, b, n1, n2, d1, d2, bendK, crook: add(E, b, -wE * 0.75), wE };
    }
    // the folds of a bent sleeve: born in the crook, opening towards the outside, dying before the edge
    function folds(T, E, k = 1) {
        const K = T.crook, w = T.wE, q = Math.min(1, T.bendK / 1.1) * k; if (q < 0.15) return [];
        const F = (dir, l, th, a) => { const u = unit(dir), n = [-u[1], u[0]], e = add(K, u, l); return shadow([add(K, n, th * 0.3), add(add(K, u, l * 0.5), n, th), e, add(add(K, u, l * 0.55), n, -th * 0.7), add(K, n, -th * 0.4)], a * q, w * 0.17); };
        return [F(add(T.b, T.d1, -1.6), w * 1.35, w * 0.2, 0.55), F(add(T.b, T.d2, 1.5), w * 1.5, w * 0.22, 0.6), F(add(T.b, T.d2, 0.25), w * 0.95, w * 0.17, 0.5)];
    }
    function sleeve(f, A, E, W, w, L, M = COAT, o = {}) {
        const dw = unit(sub(W, E)), T = tube(A, E, add(W, dw, -18), w), k = w[1];
        f(T.pts, o.fill ?? M.base, [...(o.first ?? []), ...cloth(L, M, { core: k * 0.95, lit: k * 0.42, rim: o.rim ?? 4.5, cool: o.cool, w: o.w, more: [...folds(T, E, o.folds ?? 1), ...(o.more ?? [])] })], { local: M.local, fade: !f.lit || o.root === false ? null : [A[0] - T.d1[0] * w[0] * 0.95, A[1] - T.d1[1] * w[0] * 0.95, A[0] + T.d1[0] * w[0] * 0.75, A[1] + T.d1[1] * w[0] * 0.75] });
        return T;
    }
    // --- legs: sticks in boots too big for them ---------------------------------------------------
    const BOOT = [[-31, -76, 1], [27, -78, 1], [30, -40], [58, -20], [76, -2], [76, 22, 1], [-38, 22, 1], [-39, -10], [-33, -40]];
    const BOOTL = { base: '#0d1526', local: '#262a36', deep: '#070c18', mid: '#33425f', warm: '#7a6a64', hot: '#dcc595', soft: '#1d3a63', cool: '#4d86c4' };
    function boot(f, at, L, o = {}) {
        const s = o.s ?? 1, q = (p) => place(p, at, at[2] ?? 0, s), M = o.M ?? BOOTL;
        f(q(o.pts ?? BOOT), M.base, cloth(L, M, { core: 22 * s, lit: 8 * s, rim: 3, more: [shadow(q([[-40, -86], [34, -86], [34, -62], [-40, -60]]), 0.6, 4 * s), shadow(q([[-42, 12], [80, 10], [80, 30], [-42, 30]]), 0.8, 2.5 * s)] }), { local: M.local });
        if (f.lit) { line(f.g, q([[-33, -26], [-6, -18], [28, -34]]), 2.4 * s, '#060a14', 0.7, 0.5, 0.1); line(f.g, q([[-32, -52], [-2, -46], [28, -56]]), 2 * s, '#060a14', 0.6, 0.5, 0.1); }
    }
    function leg(f, hip, foot, L, o = {}) {
        const s = o.s ?? 1, a = foot[2] ?? 0, ank = add(foot, [Math.sin(a) * 58 * s, -Math.cos(a) * 58 * s]), [K, W] = ik(hip, ank, (o.l1 ?? 292) * s, (o.l2 ?? 262) * s, o.bend ?? -1), M = o.M ?? { ...BOOTL, base: '#0c1424' };
        const T = tube(hip, K, W, o.w ?? [30 * s, 25 * s, 19 * s]);
        f(T.pts, M.base, cloth(L, M, { core: 22 * s, lit: 8 * s, rim: 3, more: folds(T, K, 0.8) }), { local: M.local });
        boot(f, foot, L, { s, M: o.boot, pts: o.bootPts });
        return { K, W };
    }

    // --- the trunk --------------------------------------------------------------------------------
    // a drawing made upright (waist at y -632, neck at y -950, x across, + = front) laid on a spine
    function spine(waist, neck, bulge = 0, span = [-632, -950]) {
        const d = sub(neck, waist), n = unit([-d[1], d[0]]), C = add(lp(waist, neck, 0.5), n, bulge * 2);
        const at = (v) => { const u = clamp(v), e = v - u, p = [0, 1].map((j) => (1 - u) ** 2 * waist[j] + 2 * u * (1 - u) * C[j] + u * u * neck[j]), T = [0, 1].map((j) => 2 * (1 - u) * (C[j] - waist[j]) + 2 * u * (neck[j] - C[j])); return { p: add(p, T, e), t: unit(T) }; };
        const pt = ([x, y, c]) => { const v = (span[0] - y) / (span[0] - span[1]), { p, t } = at(v); return [p[0] - t[1] * x, p[1] + t[0] * x, c]; };
        const q = (pts) => (Array.isArray(pts[0]?.[0]) ? pts.map(q) : pts.map(pt)); q.pt = pt; q.at = at; q.layers = (ls) => ls.map((l) => (l && l.mass ? { ...l, mass: q(l.mass) } : l)); return q;
    }

    // --- the skirt of a coat ------------------------------------------------------------------------
    // o: { waist: [back, front] points, back, front: angles of its two edges from the plumb (+ = forward),
    //      len, n: panels, L, M, lining, t, wind 0..1, legs: () => …, hemUp }
    // painted: the lining (its far inside), the legs, the near panels from the back to the front
    function skirt(f, g, o) {
        const { waist: [B, F], L, M = COAT } = o, n = o.n ?? 4, t = o.t ?? 0, wi = o.wind ?? 0.6, len0 = o.len ?? 525, R = o.seed ?? 0;
        const side = Math.sign(L.d[0]) || 1, nn = n;
        const jig = [0, 0.12, -0.08, 0.1, -0.05, 0.04, 0];
        const ang = (u) => lerp(o.back, o.front, clamp(u + jig[Math.round(u * n) % 7] * (u > 0 && u < 1 ? 0.8 : 0)));
        // a point of the edge u (0 back … 1 front) at v (0 waist … 1 hem)
        const pt = (u, v, l = 1) => { const W = lp(B, F, u), a = ang(u) * (0.5 + 0.5 * v ** 0.8), k = len0 * l * v, lo = wi * v * v * (0.35 + 0.65 * (1 - u)); return [W[0] + Math.sin(a) * k + 13 * lo * Math.sin(t * 5.2 - u * 3.4 + R), W[1] + Math.cos(a) * k + 15 * lo * Math.sin(t * 5.2 + 1.1 - u * 4 + R)]; };
        const L1 = [0.985, 1.03, 1, 1.035, 1.0, 1.03, 1];
        const hem = (u) => pt(u, 1, L1[Math.round(u * n) % 7]);
        const lin = [], N = n; for (let i = 0; i <= N; i++) { const h = hem(i / N); lin.push([h[0], h[1] - 12, 1]); if (i < N) { const m = pt((i + 0.5) / N, 1, 0.965); lin.push([m[0], m[1] - 14]); } }
        if (o.lining !== null) f([[...B, 1], [...F, 1], ...lin.reverse()], o.lining ?? '#33101d', [{ edge: [0, 16], blur: 8, color: mix(o.lining ?? '#33101d', '#a03040', 0.45), a: 0.8, spray: 0.4 }, shadow([B, F, pt(1, 0.8), pt(0, 0.8)], 0.7, 18)], { local: '#7c2430' });
        o.legs?.();
        const order = [...Array(n).keys()];                       // back to front, each over the one behind
        for (const i of order) {
            const a = Math.max(0, i / n - 0.10), b = Math.min(1, (i + 1) / n), h0 = hem(i / n), h1 = hem(b), hm = pt((i + 0.45) / n, 1, 1.075);
            const pts = [[...pt(a, 0), 1], pt(lerp(a, i / n, 0.6), 0.3), pt(i / n, 0.62), [...h0, 1], hm, [...h1, 1], pt(b, 0.62), pt(b, 0.3), [...pt(b, 0), 1]];
            const near = side > 0 ? (i + 1) / n : 1 - i / n, w = L.w * (near >= 0.99 ? 1 : 0.22 * near), mid = (v) => pt((i + 0.42) / n, v), fr = (v) => pt(Math.min(1, b + 0.05), v);
            const dk = side > 0 ? [mid(0), mid(0.35), mid(0.7), pt((i + 0.5) / n, 1.12), pt(b, 1.12), fr(0.6), fr(0)] : [pt(a, 0), pt(a, 0.5), pt(i / n, 1.12), mid(1.12), mid(0.7), mid(0.3), mid(0)];
            f(pts, M.base, [
                { grad: [...lp(B, F, 0.5), ...pt(0.5, 1), [[0, mix(M.base, M.soft, 0.3)], [0.4, M.base], [1, mix(M.base, M.deep, 0.75)]]], a: 1 },
                shadow(dk, 0.75, 13),
                { edge: [L.c[0] * 36, L.c[1] * 24], blur: 16, color: M.soft, a: 0.7 * L.cool, spray: 0.6 },
                w > 0.03 && { edge: [L.d[0] * 44, L.d[1] * 20], blur: 17, color: M.mid, a: Math.min(1, w), spray: 0.5 },
                w > 0.03 && { edge: [L.d[0] * 15, L.d[1] * 8], blur: 5, color: M.warm, a: Math.min(1, w), spray: 0.4 },
                { edge: [0, 5], blur: 2, color: M.deep, a: 0.7 },
                w > 0.03 && { edge: [L.d[0] * 4, L.d[1] * 3], blur: 0.9, color: M.hot, a: Math.min(1, w) * 0.9 },
                { edge: [L.c[0] * 4.6, L.c[1] * 4], blur: 0.9, color: M.cool, a: 0.9 * L.cool }], { local: i % 2 ? mix(M.local, '#ffffff', 0.06) : M.local });
        }
        return { pt, hem, n: nn };
    }

    // --- mittens ------------------------------------------------------------------------------------
    // Own frame: (0, 0) is the middle of the wrist, the hand grows along +x (as near.back in keeper.js),
    // the thumb is on the side of -y. Mirror with s < 0 in y when the other side is needed.
    //   'fist'  closed round something that crosses it along y (a bail, a crank, a shovel), its back to us
    //   'palm'  the same fist from the palm's side: the thumb folds over the fingers, towards us
    //   'flat'  an open mitten from its edge, slightly cupped: digging, resting on a table, reaching
    //   p.bare: true on a pose = fingerless mittens (indoors); there, near.kind 'spoon' is a spoon at the mouth
    //   'hang'  relaxed, seen from the back, thumb forward
    const WOOL = { base: '#6b5438', local: '#c08b45', deep: '#33303a', mid: '#a5713a', warm: '#d59a4a', hot: '#ffe9bb', soft: '#5a5a72', cool: '#a9a798' };
    const MITT = {
        fist: { hand: [[-12, -29, 1], [8, -31], [30, -42], [56, -50], [82, -46], [102, -30], [110, -6], [106, 20], [90, 38], [62, 45], [30, 36], [-12, 29, 1]], thumb: [[6, -22], [17, -39], [36, -53], [58, -60], [76, -57], [84, -46], [78, -37], [60, -34], [46, -26], [34, -12], [18, -6]] },
        palm: { hand: [[-12, 30, 1], [8, 31], [28, 42], [54, 56], [84, 58], [112, 44], [127, 14], [125, -22], [108, -52], [80, -66], [52, -63], [32, -48], [12, -35], [-12, -31, 1]], fold: [[92, 52], [114, 40], [127, 14], [125, -22], [108, -52], [80, -66], [54, -64], [39, -50], [36, -26], [42, -2], [54, 20], [70, 42]], thumb: [[26, -42], [46, -52], [66, -46], [78, -28], [84, -4], [84, 18], [76, 33], [62, 36], [50, 26], [44, 10], [37, -5], [24, -13], [8, -20], [8, -32]] },
        flat: { hand: [[-12, -27, 1], [14, -30], [48, -33], [86, -30], [118, -20], [138, -2], [134, 10], [112, 14], [76, 20], [36, 24], [-12, 26, 1]], thumb: [[14, -22], [30, -40], [54, -54], [78, -60], [92, -52], [90, -41], [70, -34], [50, -22], [34, -8]] },
        hang: { hand: [[-12, -28, 1], [10, -30], [40, -36], [76, -36], [108, -26], [126, -6], [124, 12], [106, 25], [72, 32], [34, 31], [-12, 27, 1]], thumb: [[12, -20], [26, -40], [48, -56], [74, -64], [90, -58], [90, -46], [72, -38], [52, -26], [36, -10], [20, -6]] },
    };
    // fingerless mittens for indoors: the fingers' ends come out of the wool, pressed together
    const SKIN = { base: '#8a5a58', local: '#dfaf9d', deep: '#46303f', mid: '#b8785f', warm: '#dd8f6c', hot: '#ffd9a8', soft: '#6a5470', cool: '#a08aa8' };
    MITT.flat.tips = [[[88, -31, 1], [118, -22], [138, -4], [134, 9], [112, 14], [84, 19, 1], [90, -6]], [[64, -57, 1], [80, -61], [93, -53], [90, -41], [72, -36, 1], [66, -46]]]; MITT.flat.gaps = [[[90, -17], [112, -13], [130, -6]], [[89, -5], [110, -1], [128, 3]], [[87, 8], [104, 8], [118, 9]]];
    MITT.hang.tips = [[[82, -36, 1], [108, -26], [126, -6], [124, 12], [106, 25], [78, 31, 1], [84, 0]], [[60, -61, 1], [76, -65], [91, -58], [90, -46], [70, -38, 1], [62, -50]]]; MITT.hang.gaps = [[[84, -20], [104, -14], [120, -6]], [[84, -4], [106, 1], [121, 5]], [[82, 14], [100, 15], [112, 17]]];
    function bare(f, g, K, q, L, s) {
        for (const T of K.tips) f(q(T), SKIN.base, [...cloth(L, SKIN, { core: 22 * s, lit: 9 * s, rim: 2.2 }), { mass: q([[70, -70], [92, -70], [94, 40], [70, 40]]), blur: 5 * s, color: '#5a2f38', a: 0.55, mode: 'multiply' }], { local: SKIN.local, grain: 0.14 });
        if (f.lit) for (const l of K.gaps) line(g, q(l), 2.4 * s, '#4a2530', 0.75, 0.4, 0.1);
    }
    // a spoon brought to the mouth: her RIGHT hand seen from the thumb's side, the palm towards her face
    // (forearm from below, fingers curled away to the left, the thumb on top of the handle). Upright frame:
    // (0, 0) is the wrist; the bowl of the spoon is at SPOON
    const SPOON = [-168, -62];
    function spoonHand(f, g, kind, L, o = {}) {
        if (kind !== 'spoon') return mitt(f, g, kind, L, { ...o, bare: true });
        const s = o.s ?? 0.96, at = o.at ?? [0, 0], M = o.M ?? WOOL, r = o.tilt ?? 0, q = (pts) => place(pts, at, r, s), Cf = o.cuff ?? { ...COAT, base: '#24375c', local: '#46598a' }, TIN = { base: '#6a6460', local: '#c9cdd2', deep: '#1c1a22', mid: '#9a8468', warm: '#e0b880', hot: '#fff0c8', soft: '#6a88a8', cool: '#b8d8ea' };
        const fin = (pts, k = 1) => f(q(pts), SKIN.base, cloth(L, SKIN, { core: 16 * k, lit: 7 * k, rim: 2 }), { local: SKIN.local, grain: 0.14 });
        fin([[-6, -44, 1], [-30, -44], [-44, -36], [-46, -26], [-34, -22], [-14, -28, 1]]); fin([[2, -58, 1], [-28, -60], [-47, -52], [-50, -41], [-38, -36], [-8, -42, 1]]);       // the last fingers, folded
        fin([[30, -56, 1], [29, -80], [10, -97], [-20, -101], [-46, -92], [-58, -78], [-50, -68], [-32, -76], [-10, -74], [-10, -52, 1]]);                                       // the first finger, under the handle and round it
        f(q([[-32, 10, 1], [-33, -12], [-36, -36], [-30, -58, 1], [-4, -74], [30, -72, 1], [40, -40], [36, -12], [30, 10, 1]]), M.base, cloth(L, M, { core: 30, lit: 12, rim: 2.6, more: [shadow(q([[-40, 14], [40, 14], [38, -6], [-38, -6]]), 0.6, 4)] }), { local: M.local });
        if (f.lit) for (let i = -3; i <= 3; i++) line(g, q([[i * 8.6, 2], [i * 9, -15]]), 2.1 * s, '#33283a', 0.42, 0.5, 0.2);
        f(q([[34, -94, 1], [36, -88, 1], [-124, -66, 1], [-124, -71, 1]]), TIN.base, cloth(L, TIN, { core: 5, lit: 2.5, rim: 1.4 }), { local: TIN.local });
        f(q([[-120, -74], [-140, -80], [-166, -78], [-188, -70], [-186, -62], [-166, -54], [-142, -54], [-122, -64]]), TIN.base, cloth(L, TIN, { core: 12, lit: 5, rim: 1.8, more: [shadow(q([[-180, -72], [-150, -76], [-128, -70], [-150, -66]]), 0.5, 3)] }), { local: TIN.local });
        fin([[-42, -50, 1], [-58, -68], [-74, -76], [-84, -86], [-78, -95], [-62, -92], [-44, -82], [-26, -66, 1]]);                                                         // the thumb, pressing on it
        f(q([[-14, -14, 1], [-32, -34], [-47, -54], [-52, -64, 1], [-36, -76, 1], [-20, -62], [-2, -38], [6, -16, 1]]), M.base, cloth(L, M, { core: 18, lit: 8, rim: 2.4 }), { local: M.local, fade: f.lit ? [q([[0, -16]])[0][0], q([[0, -16]])[0][1], q([[-17, -36]])[0][0], q([[-17, -36]])[0][1]] : null });
        if (f.lit) line(g, q([[-82, -88], [-76, -92], [-68, -90]]), 2, '#ffd9b4', 0.7, 0.5, 0);
        const lean = Math.max(-0.6, Math.min(0.6, ((o.rot ?? -1.57) + Math.PI / 2) * 0.62));       // the cuff follows the forearm, not the hand
        f(place([[-44, 34, 1], [-42, -2, 1], [-20, -10], [2, -12], [22, -9], [41, -1, 1], [42, 35, 1], [20, 28], [0, 26], [-22, 28]], q([[0, 10]])[0], lean, s), Cf.base, cloth(L, Cf, { core: 26, lit: 13, rim: 3.4 }), { local: Cf.local });
        o.food?.(g, q([SPOON])[0]);
    }
    // o: { at, rot, s, fy: 1 | -1 (thumb side), M, cuff: cloth of the cuff or null, bare: fingerless }
    function mitt(f, g, kind, L, o = {}) {
        const K = MITT[kind], s = o.s ?? 0.96, fy = o.fy ?? 1, at = o.at ?? [0, 0], rot = o.rot ?? 0, M = o.M ?? WOOL, c = Math.cos(rot) * s, d = Math.sin(rot) * s;
        const q = (pts) => (Array.isArray(pts[0]?.[0]) ? pts.map(q) : pts.map(([x, y, k]) => [at[0] + x * c - y * fy * d, at[1] + x * d + y * fy * c, k])), D = L.d, w = Math.min(1, L.w), dk = '#4a3230';
        const E = (k, col, a, blur) => w > 0.03 && ({ edge: [D[0] * k, D[1] * k], blur: blur ?? k * 0.4, color: col, a: a * w, spray: k > 6 ? 0.3 : 0 });
        const palm = kind === 'palm';
        f(q(K.hand), M.base, [E(46, M.mid, 0.9), E(22, M.warm, 1), { edge: [L.c[0] * 16, L.c[1] * 16], blur: 8, color: M.soft, a: 0.55 * L.cool, spray: 0.3 },
            { mass: q([[-16, -40], [8, -40], [10, 40], [-16, 40]]), blur: 5 * s, color: dk, a: 0.75, mode: 'multiply' },
            !palm && { mass: q(kind === 'fist' ? [[[108, -14], [90, -15], [70, -9], [88, -8]], [[104, 10], [86, 9], [68, 13], [84, 15]]] : [[[128, -8], [100, -10], [74, -7], [98, -4]], [[122, 9], [98, 7], [74, 10], [96, 13]]]), blur: 2, color: dk, a: kind === 'fist' ? 0.36 : 0.24, mode: 'multiply' },
            { mass: q([[6, -14], [30, -10], [44, -22], [66, -30], [92, -34], [90, -22], [58, -16], [34, 2], [12, 6]]), blur: 5 * s, color: dk, a: palm ? 0 : 0.7, mode: 'multiply' },
            E(2.6, M.hot, 0.95, 0.9), { edge: [L.c[0] * 2, L.c[1] * 2], blur: 0.9, color: M.cool, a: 0.7 * L.cool }], { local: M.local });
        if (palm) {
            f(q(K.fold), mix(M.base, M.warm, 0.12), [E(34, M.mid, 0.9), E(15, M.warm, 1), { edge: [L.c[0] * 9, L.c[1] * 9], blur: 6, color: mix(M.base, M.deep, 0.4), a: 0.35, spray: 0.3 },
                { mass: q([[[122, -18], [98, -5], [96, -10], [123, -23]], [[124, 14], [98, 18], [98, 23], [122, 20]]]), blur: 3, color: '#3a2c34', a: 0.45, mode: 'multiply' },
                { mass: q([[86, -42], [92, -6], [92, 24], [80, 44], [62, 44], [46, 28], [44, 4], [56, -30]]), blur: 5, color: '#6a4a38', a: 0.8, mode: 'multiply' }, E(2.6, M.hot, 0.95, 0.9), { edge: [L.c[0] * 2, L.c[1] * 2], blur: 0.9, color: M.cool, a: 0.7 * L.cool }], { local: mix(M.local, '#ffffff', 0.06) });
        }
        const fa = palm ? q([[14, -36], [46, -24]]) : q([[8, -14], [34, -38]]);
        f(q(K.thumb), mix(M.base, M.warm, 0.2), [E(16, M.warm, 0.95), { edge: [L.c[0] * 7, L.c[1] * 7], blur: 4, color: M.soft, a: 0.55 * L.cool, spray: 0.3 }, E(2.3, M.hot, 0.9, 0.9)], { local: mix(M.local, '#ffffff', 0.1), fade: f.lit ? [fa[0][0], fa[0][1], fa[1][0], fa[1][1]] : null });
        if (f.lit) { for (let i = -3; i <= 3; i++) line(g, q([[0, i * 8], [18, i * 8.6]]), 2.1 * s, '#33283a', 0.42, 0.5, 0.2); if (!palm) line(g, q([[36, -12], [44, -25], [57, -34]]), 2.2 * s, '#33262e', 0.5, 0.6, 0); }
        if (o.bare && K.tips) bare(f, g, K, q, L, s);
        if (o.cuff !== null) { const C = o.cuff ?? { ...COAT, base: '#24375c', local: '#46598a' }, u = o.cw ?? 1;
            f(q([[-44, -43 * u, 1], [-8, -40 * u, 1], [0, -20 * u], [2, 2], [-1, 22 * u], [-9, 41 * u, 1], [-45, 42 * u, 1], [-38, 20], [-36, 0], [-38, -22]]), C.base, cloth(L, C, { core: 26, lit: 13, rim: 3.4 }), { local: C.local }); }
        return q;
    }

    // the light of a place over a painted figure: c holds the figure alone on a transparent canvas
    function grade(c, box, o = {}) {
        c.save(); if (o.mul) { c.globalCompositeOperation = 'multiply'; c.globalAlpha = o.a ?? 1; /* multiply on transparent adds paint: keep to what is there */ const k = document.createElement('canvas'); k.width = c.canvas.width; k.height = c.canvas.height; const u = k.getContext('2d'); u.drawImage(c.canvas, 0, 0); u.globalCompositeOperation = 'source-in'; u.setTransform(c.getTransform()); u.fillStyle = typeof o.mul === 'function' ? o.mul(u) : o.mul; u.fillRect(...box); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(k, 0, 0); }
        c.restore();
        if (o.add) { c.save(); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = o.addA ?? 0.3; c.fillStyle = typeof o.add === 'function' ? o.add(c) : o.add; c.fillRect(...box); c.restore(); }
    }
    // on a chair: the coat over the thighs, breaking at the knee; p.knee, p.feet
    function sitting(f, g, p, L, q, wb, wf, D) {
        const [fn, ff] = p.feet ?? [[240, 0, 0], [300, 0, 0]], hip = q.pt([-10, -566]), LG = D.leg, k = p.knee ?? [hip[0] + 268, hip[1] - 6], M = D.coat, seat = p.seat ?? hip[1] + 66;
        leg(f, [k[0] - 40, k[1] + 20], ff, { ...L, w: L.w * 0.5 }, { l1: 60, l2: 300, M: LG.M, boot: LG.boot }); leg(f, [k[0] - 60, k[1] + 24], fn, L, { l1: 60, l2: 300, M: LG.M, boot: LG.boot });
        const hem = Math.min(-120, fn[1] - 128);
        // the far side of the skirt and its lining, then the near side: over the lap, down the shin, and the tail off the seat
        f([[...wf, 1], [k[0] + 10, k[1] - 52], [k[0] + 58, k[1] - 6], [k[0] + 62, k[1] + 90], [k[0] + 52, hem + 6, 1], [k[0] - 60, hem - 10, 1], [k[0] - 70, k[1] + 40], [...wb, 1]], mix(M.base, M.deep, 0.6), cloth(L, M, { core: 40, lit: 14 }), { local: mix(M.local, '#000000', 0.2) });
        const tail = [[wb[0] + 6, wb[1], 1], [wb[0] - 26, wb[1] + 60], [wb[0] - 40, seat - 6], [wb[0] - 34, seat + 90], [wb[0] - 46, seat + 170, 1], [wb[0] + 40, seat + 186], [wb[0] + 96, seat + 160, 1], [wb[0] + 110, seat + 40], [hip[0] + 60, hip[1] - 20, 1]];
        f(tail, M.base, cloth(L, M, { core: 44, lit: 12, w: 0.4, more: [shadow([[wb[0] + 40, seat - 40], [wb[0] + 120, seat - 30], [wb[0] + 120, seat + 200], [wb[0] + 60, seat + 200]], 0.8, 12)] }), { local: M.local });
        const top = [[wb[0] + 2, wb[1], 1], [wb[0] - 22, wb[1] + 52], [wb[0] - 26, seat - 18], [wb[0] + 10, seat + 8], [lerp(wb[0], k[0], 0.45), seat + 14], [k[0] - 76, seat + 30], [k[0] - 66, seat + 120], [k[0] - 74, hem + 14, 1], [k[0] - 8, hem + 34], [k[0] + 44, hem + 10, 1], [k[0] + 48, k[1] + 90], [k[0] + 44, k[1] - 4], [k[0] - 2, k[1] - 50], [lerp(wf[0], k[0], 0.4), k[1] - 58], [...wf, 1]];
        const crook = [k[0] - 58, seat + 6];
        f(top, M.base, cloth(L, M, { core: 58, lit: 22, more: [
            shadow([[k[0] - 90, seat - 30], [k[0] - 30, seat + 10], [k[0] - 6, seat + 130], [k[0] - 30, hem + 40], [k[0] - 100, hem + 40]], 0.75, 14),
            shadow([[...wb], [wb[0] + 60, wb[1] + 30], [lerp(wb[0], k[0], 0.5), seat - 10], [lerp(wb[0], k[0], 0.5), seat + 40], [wb[0] - 40, seat + 30]], 0.7, 18),
            shadow([wf, add(wf, [40, 10]), add(wf, [90, 34]), add(wf, [30, 34]), add(wf, [-30, 40])], 0.65, 8),
            shadow([crook, add(crook, [40, -26]), add(crook, [86, -44]), add(crook, [48, -14])], 0.7, 5), shadow([crook, add(crook, [34, 6]), add(crook, [84, 10]), add(crook, [40, 22])], 0.65, 5), shadow([crook, add(crook, [14, 40]), add(crook, [40, 104]), add(crook, [6, 50])], 0.6, 6)] }), { local: M.local });
    }
    // on both knees in the snow: the coat falls to the ground in front and lies over her calves behind; p.knees = x
    function kneeling(f, g, p, L, q, wb, wf, D) {
        const M = D.coat, kx = p.knees ?? 70, y = p.ground ?? 0, T = p.t ?? 0, fl = 5 * Math.sin(T * 5.2);
        boot(f, [kx - 352, y - 30, 1.35], { ...L, w: 0.2 }, { s: 0.95, M: D.leg.boot }); boot(f, [kx - 318, y - 12, 1.2], L, { M: D.leg.boot });
        const hip = [wb[0] - 34, wb[1] + 96], calf = [kx - 214, y - 96 + fl * 0.4], heel = [kx - 330, y - 34 + fl], shin = [kx + 92, y + 8];
        const back = (k) => [[wb[0] + 40 * k, wb[1], 1], [hip[0] + 70 * k, hip[1] + 8 * k], [lerp(hip[0], calf[0], 0.55) + 96 * k, lerp(hip[1], calf[1], 0.62) + 26 * k], [calf[0] + 110 * k, calf[1] + 44 * k], [heel[0] + 96 * k, heel[1] + 36 * k, 1]];
        // the far side, then the tail laid over the calves, then the panel over the thigh and the knee
        f([[...wf, 1], [wf[0] + 54, wf[1] + 90], [kx + 104, y - 110], [kx + 118, y + 4, 1], [kx - 40, y + 14], [...wb, 1]], mix(M.base, M.deep, 0.6), cloth(L, M, { core: 36, lit: 14 }), { local: mix(M.local, '#000000', 0.2) });
        f([...back(0), [kx - 300, y + 10], [kx - 210, y + 16, 1], [kx - 120, y + 30], [kx - 10, y + 18, 1], [wf[0], wf[1], 1]], M.base, cloth({ ...L, w: L.w * 0.15 }, M, { core: 54, lit: 12, more: [shadow([[wb[0] + 30, wb[1]], [hip[0] + 90, hip[1] + 40], [kx - 120, y - 90], [kx - 200, y - 30], [kx - 60, y + 40], [kx + 40, y + 20], [wf[0], wf[1]]], 0.75, 20)] }), { local: M.local });
        f([[wb[0] + 34, wb[1], 1], [hip[0] + 64, hip[1] + 30], [kx - 128, y - 110], [kx - 176, y - 34], [kx - 206, y + 14, 1], [kx - 150, y + 32], [kx - 86, y + 20, 1], [kx - 50, y - 90], [wb[0] + 96, wb[1] + 60], [wb[0] + 80, wb[1], 1]], M.base, cloth({ ...L, w: L.w * 0.2 }, M, { core: 40, lit: 12, more: [shadow([[wb[0] + 60, wb[1]], [kx - 80, y - 150], [kx - 120, y + 40], [kx - 40, y + 40], [wb[0] + 120, wb[1]]], 0.75, 13)] }), { local: mix(M.local, '#ffffff', 0.06) });
        f([[wb[0] + 74, wb[1], 1], [wb[0] + 78, wb[1] + 80], [kx - 62, y - 120], [kx - 92, y + 18, 1], [kx - 30, y + 36], [kx + 40, y + 28], [...shin, 1], [kx + 100, y - 80], [kx + 66, y - 176], [wf[0] + 26, wf[1] + 70], [...wf, 1]], M.base, cloth(L, M, { core: 58, lit: 24, more: [
            shadow([[wb[0] + 70, wb[1]], [wb[0] + 120, wb[1] + 70], [kx - 10, y - 110], [kx - 40, y + 50], [kx - 120, y + 50], [kx - 90, y - 100]], 0.7, 15),
            shadow([wf, [wf[0] + 16, wf[1] + 36], [kx + 26, y - 150], [kx + 4, y - 120], [wf[0] - 34, wf[1] + 60]], 0.55, 8), shadow([[kx + 50, y - 60], [kx + 84, y - 40], [kx + 60, y + 10], [kx + 30, y + 40], [kx + 34, y - 10]], 0.55, 9)] }), { local: M.local });
    }


    // --- a person ------------------------------------------------------------------------------------
    // Everybody shares the bones, the arms, the lower body and the acting (Figure.act); what makes a
    // person is the drawing: D = {
    //   coat: mat, torso: pts, torsoL: [layers] (in the torso's frame), collarB: pts | null (behind the head),
    //   over(f, g, q, L): what lies on the trunk (buttons, belt, apron), before the head
    //   head(g, h, mode): the head; its (0, 0) is the chin, about 220 units tall; headAt: [x, y] in the torso's
    //     frame ([34, -962]), headS: its size; h = { t, look: [x, y], blink 0..1, brow, mouth, cap, tail, L }
    //   front(f, g, q, L): over the chin (a far lapel, a scarf), before the near arm
    //   near(f, g, q, L): over the near sleeve's root (a near lapel, a shawl)
    //   arm: { w: [47, 38, 34], l: [262, 252], M, cuff, mitt }, shN, shF: the shoulders in the torso's frame
    //   skirt: { len: 520, n: 4, lining } — a short jacket is len: 190; waistW: [-88, 62] half widths there
    //   leg: { w: [30, 25, 19], M, boot, pts }, s: the size against 1.75 m (a child 0.6)
    // }
    // person(D).pose(g, p, mode) paints it and returns { near, far } (the middles of the fists), units of the figure
    function person(D0) {
        const D = { headAt: [34, -962], headS: 1, shN: [-66, -888], shF: [62, -890], waistW: [-88, 62], collarB: null, torsoL: [], s: 1, ...D0, arm: { w: [47, 38, 34], l: [262, 252], ...D0.arm }, skirt: { len: 520, n: 4, ...D0.skirt }, leg: { w: [30, 25, 19], ...D0.leg } };
        const Z = D.arm.M ?? D.coat;
        function pose(g, p = {}, mode = 'lit') {
            g.save(); g.scale(D.s, D.s);
            const f = painter(g, mode), t = p.t ?? 0, L = p.L ?? light({ to: [1, -0.25], w: 0.7 }), out = {};
            const waist = p.waist ?? [-17, -632], neck = p.neck ?? [58, -950], q = spine(waist, neck, p.bulge ?? -4), H = { ...(p.head ?? {}) }, ang = Math.atan2(neck[0] - waist[0], waist[1] - neck[1]);
            const shN = q.pt(D.shN), shF = q.pt(D.shF), arm = (A, h, near) => {
                const [E, W] = ik(A, h.at, D.arm.l[0], D.arm.l[1], h.s ?? 1), a = h.abs ? h.rot ?? 0 : Math.atan2(W[1] - E[1], W[0] - E[0]) + (h.rot ?? 0);
                return { E, W, a, kind: h.kind ?? (near ? 'fist' : 'palm'), mid: add(W, [Math.cos(a) * 74, Math.sin(a) * 74]) };
            };
            const lamp = (h) => (h.hold && h.burn !== false ? { ...L, w: Math.max(L.w, 0.6) * 1.5 } : L);
            const hand = (h, A, bare) => { if (h.hold && !bare) { g.save(); g.translate(...A.mid); h.hold(g, A); g.restore(); } if (h.kind !== 'none') (p.bare ? spoonHand : D.hand ?? mitt)(f, g, A.kind, lamp(h), { at: A.W, rot: A.a, fy: h.fy ?? 1, tilt: h.tilt, food: h.food, M: D.arm.mitt, cuff: D.arm.cuff }); };
            // behind the body
            if (D.behind) D.behind(f, g, q, L, p);
            if (D.collarB) f(q(D.collarB), mix(D.coat.base, D.coat.deep, 0.6), cloth(L, D.coat, { core: 20, lit: 8 }), { local: mix(D.coat.local, '#000000', 0.2) });
            const hf = p.far ?? { at: [150, -640] }, AF = arm(shF, hf, false), hn = p.near ?? { at: [30, -640] }, AN = arm(shN, hn, true); out.far = AF.mid; out.near = AN.mid;
            sleeve(f, shF, AF.E, AF.W, D.arm.w, lamp(hf), Z, { root: false, more: [shadow([q.pt([30, -970]), q.pt([110, -960]), q.pt([118, -830]), q.pt([30, -800])], 0.6, 16)] }); if (!p.tool) hand(hf, AF);
            // from the waist down
            const wb = q.pt([D.waistW[0], -636]), wf = q.pt([D.waistW[1], -636]), low = p.lower ?? 'stand';
            if (low === 'stand') {
                const S = p.skirt ?? {}, [fn, ff] = p.feet ?? [[-46, 0, 0], [80, 0, 0]], hip = q.pt([-10, -590]), hN = add(hip, [-16, 0]), hF = add(hip, [22, 0]), G = D.leg, o = { w: G.w, M: G.M, boot: G.boot, bootPts: G.pts };
                const legs = () => { leg(f, hF, ff, { ...L, w: L.w * 0.5 }, o); leg(f, hN, fn, L, o); };
                const kl = D.skirt.len / 520, spread = lerp(1, 0.8, 1 - kl);
                skirt(f, g, { waist: [wb, wf], back: (S.back ?? -0.42) * spread, front: (S.front ?? 0.2) * spread, len: (S.len ?? 520) * kl, n: D.skirt.n, wind: (S.wind ?? 0.6) * kl, t, L, M: D.skirt.M ?? D.coat, lining: D.skirt.lining, legs, seed: D.seed ?? 0.4 });
            } else if (low === 'sit') sitting(f, g, p, L, q, wb, wf, { ...D, coat: D.skirt.M ?? D.coat }); else kneeling(f, g, p, L, q, wb, wf, { ...D, coat: D.skirt.M ?? D.coat });
            // the trunk
            f(q(D.torso), D.coat.base, cloth(L, D.coat, { core: 74, lit: 32, rim: 4.5, more: q.layers(D.torsoL.length ? D.torsoL : [shadow([[-120, -900], [-40, -930], [10, -830], [-10, -760], [-90, -700], [-160, -680]], 0.7, 16), shadow([[-90, -628], [-60, -690], [20, -676], [64, -690], [70, -628]], 0.55, 9), shadow([[-130, -960], [120, -970], [100, -900], [20, -880], [-90, -900]], 0.5, 12)]) }), { local: D.coat.local });
            D.over?.(f, g, q, L, p);
            // the head
            const rot = (H.rot ?? -0.05) + ang * 0.45, at = q.pt(D.headAt);
            g.save(); g.translate(...at); g.rotate(rot); if ((H.turn ?? 1) < 0) { g.translate(H.turnX ?? D.turnX ?? -14, 0); g.scale(-1, 1); } g.scale(D.headS, D.headS); D.head(g, { t, look: [0.6, 0], ...H, L: (H.turn ?? 1) < 0 ? flip(L) : L, tail: H.tail ?? -rot * 0.8 - 0.05 }, mode); g.restore();
            D.front?.(f, g, q, L, p, (v) => { const c = Math.cos(rot), n = Math.sin(rot), k = D.headS; return [at[0] + (v[0] * c - v[1] * n) * k, at[1] + (v[0] * n + v[1] * c) * k]; });      // the last one: from the head's frame ((0, 0) = the chin) to the figure's
            if (p.tool) { p.tool(g, AF.mid, AN.mid); hand(hf, AF, true); }
            // the near arm
            sleeve(f, shN, AN.E, AN.W, D.arm.w, lamp(hn), Z, { more: [shadow([q.pt([-20, -950]), q.pt([20, -900]), lp(shN, AN.E, 0.55), lp(shN, AN.E, 0.3)], 0.35, 12)] });
            D.near?.(f, g, q, L, p);
            hand(hn, AN);
            p.last?.(g, out);
            g.restore();
            out.near = [out.near[0] * D.s, out.near[1] * D.s]; out.far = [out.far[0] * D.s, out.far[1] * D.s]; return out;
        }
        return { pose, D };
    }
    // --- acting -------------------------------------------------------------------------------------
    const TAU = Math.PI * 2, wave = (ph, k = 1, o = 0) => Math.sin(TAU * (ph * k + o));
    // one foot of a cycle: x from +a (contact) back to -a while it is on the ground (first `st` of the turn), then through the air
    const step = (ph, a, up, st = 0.6) => { const [x, y, r] = step0(ph, a, up, st); return [x, y - 74 * Math.sin(Math.max(0, r)) + 34 * Math.sin(Math.min(0, r)), r]; };       // the toe (or the heel) stays on the ground while the foot turns
    const step0 = (ph, a, up, st = 0.6) => { const u = ((ph % 1) + 1) % 1; if (u < st) { const k = u / st; return [lerp(a, -a, k), 0, k > 0.72 ? (k - 0.72) / 0.28 * 0.55 : -0.12 * Math.max(0, 1 - k * 6)]; } const k = (u - st) / (1 - st), e = k * k * (3 - 2 * k); return [lerp(-a, a, e), -up * Math.sin(Math.PI * Math.min(1, k * 1.04)), lerp(0.75, -0.22, e)]; };
    const act = {
        // against the wind, bent; a turn = two steps. o: { lamp: fn, sway }
        walk(ph, o = {}) {
            const bob = -10 * Math.cos(TAU * ph * 2) - 6, k = o.lean ?? 1, a = o.stride ?? 128, fn = step(ph, a, 62), ff = step(ph + 0.5, a, 62), wx = -24 + 10 * k, w = [wx, -600 + bob], n = [wx + 78 + 74 * k, -902 + bob + 12 * wave(ph, 2, 0.1)];
            return { waist: w, neck: n, bulge: -20, feet: [[fn[0] - 14, fn[1], fn[2]], [ff[0] + 14, ff[1], ff[2]]],
                skirt: { back: -0.86 - 0.05 * wave(ph, 2), front: 0.1 + 0.1 * Math.abs(wave(ph, 1, 0.25)), len: 498, wind: 1.1 },
                near: { at: [n[0] - 30, n[1] + 104], s: 1, kind: 'fist', rot: -0.55 }, far: { at: [n[0] + 300, n[1] + 128 + 8 * wave(ph, 2, 0.2)], s: 1, kind: 'palm', rot: 0.1, hold: o.lamp },
                head: { rot: 0.16 + 0.02 * wave(ph, 2, 0.2), look: [1.6, 0.6], mouth: 'shut', brow: 3 } };
        },
        run(ph, o = {}) {
            const a = 220, fn = step(ph, a, 190, 0.42), ff = step(ph + 0.5, a, 190, 0.42), bob = -26 * Math.abs(wave(ph, 1, 0.12)), w = [-30, -590 + bob], n = [118, -888 + bob + 8 * wave(ph, 2)];
            return { waist: w, neck: n, bulge: -12, feet: [[fn[0] - 40, fn[1], fn[2] * 1.5], [ff[0] - 20, ff[1], ff[2] * 1.5]],
                skirt: { back: -1.12 - 0.1 * wave(ph, 2), front: 0.12 + 0.3 * Math.abs(wave(ph, 1, 0.25)), len: 492, wind: 1.4 },
                near: { at: [n[0] - 80 + 150 * wave(ph, 1, 0.5), n[1] + 210 - 40 * Math.abs(wave(ph, 1))], s: 1, kind: 'fist', rot: -0.3 }, far: { at: [n[0] + 290, n[1] + 60 + 30 * wave(ph, 2, 0.1)], s: 1, kind: 'palm', hold: o.lamp },
                head: { rot: 0.02 + 0.04 * wave(ph, 2, 0.3), look: [1.6, 0], mouth: 'pant', brow: -3 } };
        },
        stand(o = {}) { return { waist: [-17, -632], neck: [58, -950], feet: [[-46, 0, 0], [80, 0, 0]], skirt: { back: -0.4, front: 0.18, len: 520, wind: 0.5 }, near: { at: [20, -640], s: 1, kind: 'hang' }, far: { at: [214, -610], s: 1, kind: 'palm', hold: o.lamp }, head: { rot: -0.05, look: [0.8, 0] }, ...o.over }; },
        // one handful: u 0 reach out, 0.35 in the snow, 0.6 pull back, 1 thrown behind; both mittens, the far one half a beat late
        dig(u, o = {}) {
            const K = [[0, 250, -330, -0.5], [0.22, 330, -150, 0.5], [0.42, 210, -70, 1.15], [0.62, 90, -170, 0.5], [0.8, 20, -300, -0.4], [1, 250, -330, -0.5]], at = (v) => { v = ((v % 1) + 1) % 1; const i = Math.max(0, K.findIndex((k, j) => j < K.length - 1 && v < K[j + 1][0])), a = K[i], b = K[i + 1], e = (v - a[0]) / (b[0] - a[0]), s = e * e * (3 - 2 * e); return a.map((x, j) => lerp(x, b[j], s)); };
            const a = at(u), b = at(u - 0.5), d = 0.5 - 0.5 * Math.cos(TAU * (u - 0.1)), w = [-26, -346], n = [168 + 30 * d, -588 + 34 * d];
            return { lower: 'kneel', knees: 60, waist: w, neck: n, bulge: -26, near: { at: [a[1], a[2]], s: 1, kind: 'flat', rot: a[3] * 0.4 }, far: { at: [b[1] + 70, b[2] - 14], s: 1, kind: 'flat', rot: b[3] * 0.4 }, head: { rot: 0.2 + 0.05 * d, look: [1.4, 2.4], mouth: 'pant', brow: 2 } };
        },
        // u 0 drawn back … 1 on the wood; o.at: the wrist when it touches
        knock(u, o = {}) { const hit = o.at ?? [250, -900], back = [hit[0] - 104, hit[1] + 78]; const at = lp(back, hit, u); return { waist: [-17, -632], neck: [62 + 8 * u, -948], feet: [[-60, 0, 0], [70, 0, 0]], skirt: { back: -0.36, front: 0.16, len: 520, wind: 0.5 }, near: { at, s: 1, kind: 'fist', rot: lerp(-0.25, 0.2, u) }, far: { at: [214, -600], s: 1, kind: 'palm', hold: o.lamp }, head: { rot: -0.02 + 0.02 * u, look: [1.2, 0], mouth: 'o' } }; },
        // the hand on a crank of radius o.r about o.c, at the angle a
        crank(a, o = {}) { const c = o.c ?? [250, -610], r = o.r ?? 74, h = [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)], sx = Math.cos(a), sy = Math.sin(a); return { waist: [-14 + 8 * sx, -626 + 10 * sy], neck: [92 + 24 * sx, -934 + 22 * sy], bulge: -8, feet: [[-70, 0, 0], [96, 0, 0]], skirt: { back: -0.36, front: 0.18, len: 516, wind: 0.35 }, near: { at: [h[0] - 74, h[1] - 6], s: 1, kind: 'fist', rot: 0, abs: 1 }, far: { at: [c[0] - 70, c[1] + 128], s: 1, kind: 'flat', rot: 0.5 }, head: { rot: 0.1 + 0.03 * sy, look: [1.4, 1.2], mouth: 'shut' } }; },
        // eating soup: k 0 the spoon in the bowl (o.bowl), 1 at her mouth; fingerless mittens
        eat(k, o = {}) { const bowl = o.bowl ?? [330, -470], m = [322, -668], at = lp([bowl[0] + 150, bowl[1] - 40], m, k), up = Math.sin(Math.PI * k) * -26; return { lower: 'sit', bare: true, waist: [-20, -400], neck: [40 + 14 * (1 - k), -712 + 8 * (1 - k)], bulge: -20, feet: [[214, 0, 0], [286, 0, 0]], near: { at: [at[0], at[1] + up], s: 1, kind: 'spoon', tilt: lerp(-0.3, 0.04, k), food: o.food }, far: { at: [bowl[0] - 20, bowl[1] - 26], s: 1, kind: 'flat', rot: 0.1 }, head: { rot: lerp(0.2, 0.06, k), look: lp([0.8, 2.6], [0.8, 0.4], k), mouth: k > 0.8 ? 'o' : 'shut', cap: false }, ...o.over }; },
        sit(o = {}) { return { lower: 'sit', waist: [-20, -400], neck: [26, -716], bulge: -14, feet: [[214, 0, 0], [286, 0, 0]], near: { at: [190, -520], s: 1, kind: 'flat', rot: 0.1 }, far: { at: [270, -500], s: 1, kind: 'flat' }, head: { rot: 0.02, look: [0.8, 0], mouth: 'shut', cap: false }, ...o.over }; },
            // an easy walk in deep snow, upright: knees up, no wind
        stroll(ph, o = {}) {
            const bob = -9 * Math.cos(TAU * ph * 2) - 5, a = o.stride ?? 112, fn = step(ph, a, 74), ff = step(ph + 0.5, a, 74), w = [-16, -622 + bob], n = [62 + 6 * wave(ph, 2, 0.1), -940 + bob];
            return { waist: w, neck: n, feet: [[fn[0] - 14, fn[1], fn[2]], [ff[0] + 14, ff[1], ff[2]]], skirt: { back: -0.4 - 0.05 * wave(ph, 2), front: 0.16 + 0.1 * Math.abs(wave(ph, 1, 0.25)), len: 505, wind: 0.5 },
                near: { at: [n[0] - 40 + 96 * wave(ph, 1, 0.5), n[1] + 300], s: 1, kind: 'hang', rot: 0.1 }, far: o.lamp ? { at: [n[0] + 200, n[1] + 200 + 6 * wave(ph, 2, 0.2)], s: 1, kind: 'palm', hold: o.lamp } : { at: [n[0] + 60 + 96 * wave(ph), n[1] + 300], s: 1, kind: 'hang', rot: 0.1 }, head: { rot: 0.02 * wave(ph, 2, 0.2), look: [0.8, 0.4] } };
        },
        // a lantern held up at the level of the face (up 1) or down by the hip (up 0)
        light(up = 1, o = {}) { return { waist: [-17, -632], neck: [56, -950], feet: [[-46, 0, 0], [80, 0, 0]], skirt: { back: -0.36, front: 0.17, len: 520, wind: 0.4 }, near: { at: [-10, -660], s: 1, kind: 'hang' }, far: { at: lp([190, -640], [262, -960], up), s: lerp(1, -1, up) > 0 ? 1 : -1, kind: 'palm', rot: lerp(0, -0.35, up), hold: o.lamp }, head: { rot: -0.04, look: [0.8, 0] } }; },
        // a shovel: u 0 … 0.4 driven in, … 0.62 lifted, … 0.8 thrown over the far shoulder's side, … 1 back. Give p.tool = Figure.shovel
        shovel(u) {
            const K = [[0, 150, -560, 300, -330, -0.02], [0.3, 200, -470, 330, -240, 0.12], [0.42, 200, -462, 334, -236, 0.13], [0.62, 90, -560, 300, -420, 0.02], [0.78, 40, -700, 250, -640, -0.08], [1, 150, -560, 300, -330, -0.02]]; u = ((u % 1) + 1) % 1;
            const i = K.findIndex((k, j) => j < K.length - 1 && u < K[j + 1][0]), a = K[i], b = K[i + 1], e = (u - a[0]) / (b[0] - a[0]), s = e * e * (3 - 2 * e), v = a.map((x, j) => lerp(x, b[j], s));
            return { waist: [-40 + 60 * v[5], -606 + 90 * Math.max(0, v[5])], neck: [92 + 520 * v[5], -900 + 420 * Math.max(0, v[5])], bulge: -14, feet: [[-92, 0, 0], [118, 0, 0]], skirt: { back: -0.34, front: 0.24, len: 505, wind: 0.4 },
                far: { at: [v[1] - 40, v[2]], s: 1, kind: 'palm', rot: 0.2 }, near: { at: [v[3] - 70, v[4] - 20], s: 1, kind: 'fist', rot: 0.1 }, head: { rot: 0.14, look: [1, 1.6], mouth: 'shut' }, tool: shovelTool };
        },
    };
    // a wooden snow shovel through the two fists: far = the upper hand, near = the lower one
    function shovelTool(g, a, b) {
        const f = painter(g, 'lit'), u = unit(sub(b, a)), n = [-u[1], u[0]], top = add(a, u, -70), foot = add(b, u, 190), W = { base: '#4a3222', local: '#8a6238', deep: '#1a1210', mid: '#7a5030', warm: '#b0763c', hot: '#ffd79a', soft: '#3f5a78', cool: '#7fb4d8' }, L = light({ to: [0.8, -0.6], w: 0.8, cool: 0.7 });
        const bar = (p, q, w0, w1) => [[...add(p, n, w0), 1], [...add(q, n, w1), 1], [...add(q, n, -w1), 1], [...add(p, n, -w0), 1]];
        f(bar(top, foot, 8, 10), W.base, cloth(L, W, { core: 9, lit: 4, rim: 2 }), { local: W.local });
        f([[...add(add(top, n, 26), u, -6), 1], [...add(add(top, n, 26), u, 10), 1], [...add(add(top, n, -26), u, 10), 1], [...add(add(top, n, -26), u, -6), 1]], W.base, cloth(L, W, { core: 8, lit: 4, rim: 2 }), { local: W.local });
        const e = add(foot, u, 170); f([[...add(foot, n, 30), 1], [...add(add(foot, u, 26), n, 66)], [...add(e, n, 62), 1], [...add(add(e, u, 10), n, 0)], [...add(e, n, -58), 1], [...add(add(foot, u, 26), n, -62)], [...add(foot, n, -28), 1]], '#3a4a5c', cloth(L, { ...W, base: '#3a4a5c', mid: '#5a6a7a', warm: '#a08870', soft: '#4d7da6', cool: '#a7d4ee' }, { core: 30, lit: 10, rim: 2.4, more: [shadow([add(foot, n, 8), add(e, n, 8), add(e, n, -8), add(foot, n, -8)], 0.5, 5)] }), { local: '#8a98a8' });
    }
    const mixv = (a, b, k) => (typeof a === 'number' && typeof b === 'number' ? lerp(a, b, k) : Array.isArray(a) && Array.isArray(b) ? a.map((x, i) => mixv(x, b[i], k)) : a && b && typeof a === 'object' && typeof b === 'object' ? Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((q) => [q, q in a && q in b ? mixv(a[q], b[q], k) : q in a ? (k < 0.5 || typeof a[q] !== 'number' ? a[q] : a[q]) : b[q]])) : k < 0.5 ? a : b);
    root.Figure = { painter, light, flip, mat, cloth, shadow, ik, tube, folds, sleeve, boot, leg, spine, skirt, mitt, bareHand: spoonHand, SPOON, grade, place, person, act, blend: mixv, shovel: shovelTool, MAT: { COAT, WOOL, BOOTL }, MITT, u: { add, sub, len, unit, lerp, lp, clamp } };
})(window);
