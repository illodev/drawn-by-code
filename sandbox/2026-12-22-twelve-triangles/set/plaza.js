// The plaza for the film: the approved set (style-test/plaza.js), every thing at four levels.
// 3 is what the town was proud of, 0 is the least a thing can be made of. Which level a thing
// is at on each bar is not decided here but in score.js.
//
//   Plaza.draw(F)                      everything, as the score says at F.bar
//   Plaza.draw(F, { skip: ['clock'], q: { column: 0 } })      leave out, or force a level
//   Plaza.mesh('basin', 2) · Plaza.N.basin[2]                 one thing and what it is worth
//   Plaza.jets(soup, t, q)             the water, rebuilt every frame
// Four things leave the plaza as loads, each with everything that belongs to it, and set/props.js
// draws them wherever they are: skip: ['arcade'] (arches, cornice, balls), ['hill'] (houses, the
// slope they stand on, the mountains), ['balls'] (the nine on the parapet), ['bench'].
// ['south'] leaves out the houses behind the camera, for a lens that stands among them.
// What never changes hands is outside the ledger: paving, walls, tower, cornice, slope, bench.
// Places: the fountain F, the tree TREE, the lamp LAMP, the arcade's face at z = Z, the case
// CASE at Tris's right, Tris herself at the origin looking along +z. Metres. There are houses
// behind the camera too, from z = 11.4 on: keep the eye in front of them (z < 11).
const Plaza = (() => {
    const { V, frame, mm, mp } = EarlyCG;
    const C = { stone: '#efdcb8', stone2: '#e3c79a', shade: '#5d4668', shadeD: '#3f3150', rose: '#e39a86', ochre: '#dfa653', cream: '#f4e6c8', plum: '#7d4f73', water: '#5f9fe0', leaf: '#3f8d5a', leafD: '#2f7350', orange: '#f28a2e', trunk: '#8a5a3c', pot: '#c9603f', iron: '#274653', lamp: '#fff0b8', win: '#574b70' };
    const F = [-2.55, 0, -3.1];      // the fountain
    const TREE = [2.45, 0, -3.7], LAMP = [4.6, 0, -6.4];
    const Z = -8.6;                  // the arcade's face
    const memo = new Map();
    const make = (key, fn) => { let s = memo.get(key); if (!s) { s = EarlyCG.soup(); fn(s); memo.set(key, s); } return s; };
    const smooth = (g = 0) => ({ smooth: 1, gloss: g });

    // ── the fountain, turned on a lathe: seg = how many sides it can afford ──
    const basin = (seg) => (s) => s.at(F, [0, 0, 0], () => {
        s.color(C.stone).look(seg > 16 ? smooth(0.15) : {});
        const ph = seg <= 8 ? 0.5 : 0;
        s.lathe([[1.95, 0], [1.95, 0.16], [1.72, 0.2], [1.6, 0.3], [1.66, 0.5], [1.84, 0.6], [1.9, 0.66], [1.9, 0.78], [1.66, 0.78], [1.6, 0.5]], seg, { phase: ph, colors: [C.stone2, C.stone, C.stone2, C.stone2, C.stone2, C.stone, C.stone, C.cream, '#a59ab8'] });
    });
    const water = (seg) => (s) => s.at([F[0], 0.62, F[2]], [0, 0, 0], () => {
        s.color(C.water).look({});
        s.lathe([[1.64, 0], [0, 0]], seg, { phase: seg <= 8 ? 0.5 : 0 });
    });
    const column = (seg) => (s) => s.at([F[0], 0.5, F[2]], [0, 0, 0], () => {
        s.color(C.stone).look(seg > 12 ? smooth(0.2) : {});
        s.lathe([[0.44, 0], [0.44, 0.18], [0.3, 0.26], [0.2, 0.36], [0.19, 0.46], [0.3, 0.62], [0.34, 0.78], [0.28, 0.94], [0.17, 1.06], [0.15, 1.18], [0.24, 1.26], [0.24, 1.34]], seg, { phase: 0.5 });
    });
    const bowl = (seg) => (s) => s.at([F[0], 1.8, F[2]], [0, 0, 0], () => {
        s.color(C.stone).look(seg > 14 ? smooth(0.2) : {});
        const ph = seg <= 8 ? 0.5 : 0;
        s.lathe([[0.2, 0], [0.5, 0.06], [0.78, 0.18], [0.93, 0.34], [1, 0.4], [1, 0.47], [0.88, 0.47], [0.84, 0.4]], seg, { phase: ph, colors: [C.stone2, C.stone2, C.stone2, C.stone, C.cream, C.cream, '#a59ab8'] });
        s.color(C.water).look({}).lathe([[0.86, 0.42], [0, 0.42]], seg, { phase: ph });
        s.color(C.stone).look(seg > 14 ? smooth(0.2) : {});
        s.lathe([[0.16, 0.42], [0.1, 0.6], [0.17, 0.74], [0.2, 0.86], [0.12, 0.99], [0, 1.06]], Math.max(4, seg >> 1), { phase: 0.5 });
    });
    // eight threads of water over the lip, moving down: the drops are lengths of tube
    const JETS = 8;
    function jets(s, t, lvl) {
        const sides = [4, 5, 6, 8][lvl], cuts = [2, 5, 7, 9][lvl], look = [{}, {}, smooth(0.3), smooth(0.5)][lvl];
        for (let j = 0; j < JETS; j++) {
            const a = ((j + 0.5) / JETS) * Math.PI * 2, dir = [Math.sin(a), 0, Math.cos(a)], pts = [], rad = [];
            const at = (u) => { const tt = u * 0.56; return [F[0] + dir[0] * (0.98 + 0.62 * tt), 2.27 + 0.12 * tt - 4.9 * tt * tt - (u > 0.98 ? 0.02 : 0), F[2] + dir[2] * (0.98 + 0.62 * tt)]; };
            for (let i = 0; i <= cuts; i++) {
                const u = i / cuts, w = (u * 3 - t * 2 + j * 0.37) * Math.PI * 2;
                pts.push(at(u)); rad.push((0.05 - 0.012 * u) * (1 + 0.3 * Math.sin(w)));
            }
            s.color(j % 2 ? '#c3def8' : '#9cc6f2').look(look).tube(pts, rad, sides);
        }
        // rings where they fall
        for (let j = 0; j < JETS; j++) {
            const a = ((j + 0.5) / JETS) * Math.PI * 2, n = [4, 6, 10, 14][lvl], u = (t * 2 + j * 0.37) % 1;
            s.color('#d6e9fb').look({}).at([F[0] + Math.sin(a) * 1.33, 0.628, F[2] + Math.cos(a) * 1.33], [0, 0, 0], () => s.lathe([[0.06 + 0.16 * u, 0], [0.03 + 0.16 * u * 0.82, 0.004]], n));
        }
        return s;
    }
    const jetTris = [0, 1, 2, 3].map((l) => jets(EarlyCG.soup(), 0, l).n);

    // ── the orange tree: five clouds of leaves and its oranges ──
    const CLOUDS = [[0, 2.35, 0, 0.82], [-0.62, 1.95, 0.12, 0.6], [0.6, 2.0, 0.2, 0.62], [0.12, 1.86, 0.55, 0.55], [-0.2, 2.75, -0.1, 0.52]];
    const leaves = (seg, rings) => (s) => s.at(TREE, [0, 0, 0], () => CLOUDS.forEach(([x, y, z, r], i) => s.color(i % 2 ? C.leafD : C.leaf).look(seg > 8 ? smooth(0.08) : {}).at([x, y, z], [0, i, 0], () => s.superq(r, r * 0.86, r, 1, 1, seg, rings))));
    const ORANGES = [[-0.95, 1.86, 0.5], [-0.42, 2.12, 0.62], [0.1, 1.72, 1.04], [0.55, 1.86, 0.8], [0.98, 2.2, 0.52], [0.36, 2.42, 0.74], [-0.24, 2.6, 0.62], [-0.52, 2.98, 0.16], [0.2, 2.98, 0.42], [-0.72, 2.42, 0.36], [0.72, 2.62, 0.3], [1.1, 1.78, 0.16]];
    const orange = (i, lvl) => (s) => s.at([TREE[0] + ORANGES[i][0], ORANGES[i][1], TREE[2] + ORANGES[i][2] + (lvl ? 0 : 0.09)], [0.2 * i, i * 0.9, 0.1 * i], () => {
        s.color(C.orange).look(lvl > 1 ? smooth(0.8) : {});
        if (!lvl) s.box(0.24, 0.24, 0.24); else s.superq(0.15, 0.15, 0.15, 1, 1, ...[0, [6, 4], [10, 6], [14, 9]][lvl]);
    });
    const trunk = (seg) => (s) => s.at(TREE, [0, 0, 0], () => {
        s.color(C.trunk).look(seg > 6 ? smooth() : {}).lathe([[0.13, 0.55], [0.1, 0.9], [0.09, 1.5], [0.14, 1.95]], seg, { phase: 0.5 });
        s.color(C.pot).look(seg > 6 ? smooth(0.2) : {}).lathe([[0.36, 0], [0.5, 0.5], [0.56, 0.52], [0.56, 0.64], [0.46, 0.64], [0.44, 0.56], [0, 0.56]], seg * 2, { phase: 0.5, colors: [C.pot, C.pot, C.pot, '#dd7a55', C.trunk, C.trunk] });
    });

    // ── the arcade: seven round arches; n = straight cuts in each arch ──
    const BAY = 2.3, A = 0.78, SP = 1.75, TOP = 3.15, DEEP = 0.55, NB = 8, X0 = -BAY * NB / 2 + 0.6;
    const span = (cx, n) => (i) => { const a = Math.PI * (1 - i / n); return n === 1 ? [cx + (i ? A : -A), SP + A * 0.6] : [cx + Math.cos(a) * A, SP + Math.sin(a) * A]; };
    const arch = (b, n) => (s) => {
        const cx = X0 + BAY * (b + 0.5), l = cx - BAY / 2, r = cx + BAY / 2, f = Z, k = Z - DEEP;
        s.color(b % 2 ? C.stone : '#ecd5ae').look({});
        s.quad([l, 0, f], [cx - A, 0, f], [cx - A, TOP, f], [l, TOP, f]); s.quad([cx + A, 0, f], [r, 0, f], [r, TOP, f], [cx + A, TOP, f]);
        const pt = span(cx, n);
        for (let i = 0; i < n; i++) {
            const p = pt(i), q = pt(i + 1);
            s.quad([p[0], p[1], f], [q[0], q[1], f], [q[0], TOP, f], [p[0], TOP, f]);
            const nr = (v) => [cx - v[0], SP - v[1], 0];
            s.color(C.rose).look(n > 6 ? smooth() : {}).quad([q[0], q[1], f], [p[0], p[1], f], [p[0], p[1], k], [q[0], q[1], k], nr(q), nr(p), nr(p), nr(q)); s.color(b % 2 ? C.stone : '#ecd5ae').look({});
        }
        const e = pt(0)[1];
        s.color(C.rose); s.quad([cx - A, 0, f], [cx - A, 0, k], [cx - A, e, k], [cx - A, e, f]); s.quad([cx + A, 0, k], [cx + A, 0, f], [cx + A, e, f], [cx + A, e, k]);
    };
    // what goes with a bay and is never counted: its slice of cornice, its half capitals and
    // plinths, and its back, cut to the same opening. Loose, the arcade is a thing with two sides
    const beam = (s, l, r, y0, y1, z0, z1, endL, endR) => {
        s.quad([l, y0, z1], [r, y0, z1], [r, y1, z1], [l, y1, z1]).quad([r, y0, z0], [l, y0, z0], [l, y1, z0], [r, y1, z0]).quad([l, y1, z1], [r, y1, z1], [r, y1, z0], [l, y1, z0]).quad([l, y0, z0], [r, y0, z0], [r, y0, z1], [l, y0, z1]);
        if (endL) s.quad([l, y0, z0], [l, y0, z1], [l, y1, z1], [l, y1, z0]); if (endR) s.quad([r, y0, z1], [r, y0, z0], [r, y1, z0], [r, y1, z1]);
    };
    // [colour, y0, y1, how far it sticks out of the pier, in front and behind]
    const CORNICE = [[C.rose, TOP - 0.01, TOP + 0.21, 0.25], [C.cream, TOP + 0.2, TOP + 0.64, 0.15], [C.rose, TOP + 0.63, TOP + 0.73, 0.25]], BANDS = [[C.rose, SP - 0.12, SP + 0.02, 0.11], [C.stone2, 0, 0.32, 0.13]];
    const trim = (b, n) => (s) => {
        const l = X0 + BAY * b, r = l + BAY, cx = l + BAY / 2, f = Z, k = Z - DEEP, first = b === 0, last = b === NB - 1, pt = span(cx, n), col = b % 2 ? C.stone : '#ecd5ae'; s.look({});
        for (const [c, y0, y1, o] of CORNICE) { s.color(c); beam(s, l - (first ? o - 0.1 : 0), r + (last ? o - 0.1 : 0), y0, y1, k - o, f + o, first, last); }
        for (const [c, y0, y1, o] of BANDS) for (const [a, e] of [[l - (first ? 0.05 : 0), l + 0.42], [r - 0.42, r + (last ? 0.05 : 0)]]) { s.color(c); beam(s, a, e, y0, y1, f - 0.01, f + o, 1, 1); beam(s, a, e, y0, y1, k - o, k + 0.01, 1, 1); }
        s.color(col).quad([cx - A, 0, k], [l, 0, k], [l, TOP, k], [cx - A, TOP, k]).quad([r, 0, k], [cx + A, 0, k], [cx + A, TOP, k], [r, TOP, k]);
        for (let i = 0; i < n; i++) { const p = pt(i), q = pt(i + 1); s.quad([q[0], q[1], k], [p[0], p[1], k], [p[0], TOP, k], [q[0], TOP, k]); }
        // a strip of the same stone behind each joint of pier and arch, or the sky pricks through it
        for (const [a, e] of [[cx - A - 0.03, cx - A + 0.002], [cx + A - 0.002, cx + A + 0.03]]) { const y = pt(0)[1] + 0.01; s.quad([a, y, f - 0.004], [e, y, f - 0.004], [e, TOP, f - 0.004], [a, TOP, f - 0.004]).quad([e, y, k + 0.004], [a, y, k + 0.004], [a, TOP, k + 0.004], [e, TOP, k + 0.004]); }
        s.color(C.stone2); for (const [a, e] of [[l, cx - A], [cx + A, r]]) s.quad([a, 0, k], [e, 0, k], [e, 0, f], [a, 0, f]);
        s.color(col); if (first) s.quad([l, 0, k], [l, 0, f], [l, TOP, f], [l, TOP, k]); if (last) s.quad([r, 0, f], [r, 0, k], [r, TOP, k], [r, TOP, f]);
    };
    const CUTS = [1, 3, 8, 22];
    // the roof between the arches and the back wall, only while they stand together
    const roof = () => make('roof', (s) => { const m = X0 + (BAY * NB) / 2, w = BAY * NB; for (const [c, y0, y1, o] of CORNICE) { s.color(c).look({}); beam(s, m - w / 2 - o + 0.1, m + w / 2 + o - 0.1, y0, y1, Z - 1.5 - o, Z - DEEP - o, 1, 1); } });
    // ── the arcade wherever it is: a frame for each bay, hinged at the piers ──
    // dx along x · dy up · z the plane its face stands in · tilt over its feet, + towards the
    // square · fold 0 straight .. 1 three quarters of a ring of radius RING round `at`, turned
    // `spin` (0: the gap in front, towards +z) · lift [per bay]
    const STEP = (Math.PI * 1.5) / NB, RING = BAY / (2 * Math.sin(STEP / 2));
    function bays({ dx = 0, dy = 0, z = Z, tilt = 0, fold = 0, at = [0, 0], spin = 0, lift = [] } = {}) {
        const th = STEP * fold, mid = V.lerp([X0 + BAY * 4 + dx, dy, z], [at[0] - Math.sin(spin) * RING, dy, at[1] - Math.cos(spin) * RING], fold), zp = tilt > 0 ? 0.13 : -DEEP - 0.13;
        const M0 = mm(frame(mid, [0, spin * fold, 0]), mm(frame([0, 0, zp], [tilt, 0, 0]), frame([0, 0, -zp]))), hinge = [], M = []; hinge[4] = [0, 0, 0];
        for (let b = 4; b < NB; b++) { const a = (b - 3.5) * th; M[b] = [hinge[b], -a]; hinge[b + 1] = V.add(hinge[b], [Math.cos(a) * BAY, 0, Math.sin(a) * BAY]); }
        for (let b = 3; b >= 0; b--) { const a = (3.5 - b) * th; hinge[b] = V.add(hinge[b + 1], [-Math.cos(a) * BAY, 0, Math.sin(a) * BAY]); M[b] = [hinge[b], a]; }
        return {
            bay: M.map(([p, a], b) => mm(M0, mm(frame([p[0], lift[b] ?? 0, p[2]], [0, a, 0]), frame([-(X0 + BAY * b), 0, -Z])))),
            // the frame of the b-th hinge, on the ground, z towards the square
            hinge: hinge.map((p, b) => mm(M0, frame([p[0], Math.max(lift[b - 1] ?? 0, lift[b] ?? 0), p[2]], [0, (4 - b) * th, 0]))), th,
        };
    }
    function arcade(F, o = {}) {
        const { q = {}, skip = [], trims = true, arches = true, balls: withBalls = true } = o, B = bays(o), away = [o.dx, o.dy, o.tilt, o.fold, (o.z ?? Z) - Z, ...(o.lift ?? [])].some((v) => Math.abs(v ?? 0) > 1e-4), list = away ? F.cast : F.still;
        const lv = (n) => q[n] ?? Score.thing(n, F.t), put = (s, M) => list.push(away ? { s, M } : s);
        for (let b = 0; b < NB; b++) { if (skip.includes(b)) continue; const n = lv('arch' + b); if (n < 0) continue; if (arches) put(mesh('arch' + b, n), B.bay[b]); if (trims) put(make('trim' + b + ':' + n, trim(b, CUTS[n])), B.bay[b]); }
        if (!away && trims) list.push(roof());
        // folded, the piers open like the back of a book: a wedge of stone closes each one
        if (B.th > 1e-3 && trims) for (let b = 1; b < NB; b++) {
            if (skip.includes(b) || skip.includes(b - 1)) continue;
            F.people.look({}).within(B.hinge[b], (s) => { for (const [c, y0, y1, o] of [[C.stone, 0, TOP, 0], ...CORNICE, ...BANDS]) { const d = DEEP + o, x = Math.sin(B.th / 2) * d, k = -Math.cos(B.th / 2) * d; s.color(c).quad([x, y0, k], [-x, y0, k], [-x, y1, k], [x, y1, k]).tri([0, y1, 0], [x, y1, k], [-x, y1, k]).tri([0, y0, 0], [-x, y0, k], [x, y0, k]); } });
        }
        if (withBalls && !skip.includes('balls')) balls(F, { q, frames: B, up: true });
        return B;
    }

    // ── the nine stone balls ──
    // On the parapet until bar 41. Then they drop, left to right: each touches the ground at the
    // moment the score has it paid, and goes bouncing and rolling round the fountain, the tree
    // and the lamp to her boots, poorer, squarer and smaller at every bounce. From bar 42 what is
    // left of them lies along the foot of the arcade, and at 115 each hops back up to its pier.
    const DROP = 0.27, TRIP = 0.5, HOPS = [[0.17, 0.95], [0.13, 0.5], [0.09, 0.24]], WAY = [[[-5.4, -4.6], [-4.9, -1.2], [-2.6, -0.3]], [[-5.2, -5], [-4.8, -1.4], [-2.4, -0.2]], [[-1.2, -6.2], [0.1, -4.2]], [[-0.6, -6], [0.3, -4]], [[0.5, -5], [0.4, -3]], [[1.3, -5.6], [0.9, -3.4]], [[3.6, -5.2], [3.7, -2.6], [2.2, -1.2]], [[6, -5], [4, -2.2], [2.2, -0.9]], [[8.6, -5.4], [6, -2.4], [2.6, -0.6]]];
    const h1 = (i, k = 0) => { const x = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - Math.floor(x); };
    const PATHS = WAY.map((w, b) => { const a = X0 + BAY * b, end = [(b - 4) * 0.13, 0.62 + 0.05 * (b % 3)], K = [[a, Z + 1], ...w, end], P = []; for (let i = 0; i + 1 < K.length; i++) for (let j = 0; j < 12; j++) { const u = j / 12, g = (n) => K[Math.max(0, Math.min(K.length - 1, n))], [A0, B0, C0, D0] = [g(i - 1), g(i), g(i + 1), g(i + 2)]; P.push([0, 1].map((m) => 0.5 * (2 * B0[m] + (C0[m] - A0[m]) * u + (2 * A0[m] - 5 * B0[m] + 4 * C0[m] - D0[m]) * u * u + (3 * B0[m] - A0[m] - 3 * C0[m] + D0[m]) * u ** 3))); } P.push(end); const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); return { P, L, len: L.at(-1) }; });
    const along = (p, d) => { d = Math.min(p.len, Math.max(0, d)); let i = 1; while (i < p.P.length - 1 && p.L[i] < d) i++; const u = (d - p.L[i - 1]) / (p.L[i] - p.L[i - 1] || 1), A0 = p.P[i - 1], B0 = p.P[i]; return { x: A0[0] + (B0[0] - A0[0]) * u, z: A0[1] + (B0[1] - A0[1]) * u, yaw: Math.atan2(B0[0] - A0[0], B0[1] - A0[1]) }; };
    // a ball laid on the ground at rotation r: how high its middle is
    const rests = new Map(), restOf = (b, q, r) => { const k = [q, ...r.map((v) => v.toFixed(3))].join(); let y = rests.get(k); if (y === undefined) { const M = mm(frame([0, 0, 0], r), UN(b)), s = mesh('knob' + b, q); y = 0; for (let i = 0; i < s.n; i++) for (const c of s.corners(i)) y = Math.min(y, mp(M, c)[1]); rests.set(k, y = -y); } return y; };
    const UN = (b) => frame([-(X0 + BAY * b), -(3.88 + 0.27), -(Z - 0.1)]);   // from its place on the parapet to its own middle
    const HIT = (b) => 41 + 0.125 * b, UP = (b) => 115.25 + 0.18 * b, bounce = (b) => { const h = HIT(b); return [h, h + HOPS[0][0], h + HOPS[0][0] + HOPS[1][0]]; };
    // where the b-th ball is at that bar: { M, q, state: 'up' 'air' 'roll' 'lies' }
    function ball(b, bar, B = bays()) {
        const H = B.hinge[b], home = mm(H, frame([0, 3.88 + 0.27, -0.1])), t0 = HIT(b), back = UP(b), lie = () => { const r = [1.35 + 0.3 * h1(b, 1), 6.28 * h1(b, 2), 0.3 * (h1(b, 3) - 0.5)], x = X0 + BAY * b + (b === 0 ? 0.35 : b === NB ? -0.35 : 0.5 * (h1(b, 4) - 0.5)); return frame([x, restOf(b, 0, r), Z + 0.5 + 0.12 * h1(b, 5)], r); };
        if (bar < t0 - DROP || bar >= back) return { M: mm(home, UN(b)), q: 3, state: 'up', up: true };
        if (bar > back - 0.25) { const u = (bar - back + 0.25) / 0.25, L = lie(), p = V.lerp([L[3], L[7], L[11]], [home[3], home[7], home[11]], u); p[1] += 1.1 * 4 * u * (1 - u) * (1 - 0.4 * u); return { M: mm(frame(p, [6.28 * u, 0, 0]), UN(b)), q: Math.min(3, Math.floor(u * 4)), state: 'air', up: true }; }
        if (bar < t0) { // off the edge: a nudge, then it falls
            const u = (bar - t0 + DROP) / DROP, r = [2.6 * u * u, 0, 0], y0 = 4.15, e = Math.max(0, (u - 0.25) / 0.75);
            return { M: mm(frame([X0 + BAY * b, y0 + 0.1 * Math.sin(Math.PI * Math.min(1, u / 0.4)) + (restOf(b, 3, [0, 0, 0]) - y0) * e * e, Z - 0.1 + 1.1 * (0.35 * u + 0.65 * u * u)], r), UN(b)), q: 3, state: 'air' };
        }
        if (bar >= 42 && b < NB) return { M: mm(lie(), UN(b)), q: 0, state: 'lies' };
        const w = bar - t0, p = PATHS[b], u = Math.min(1, w / TRIP), k = [0.86, 0.7, 0.55]; let x = w, i = 0, y = 0; while (i < 3 && x >= HOPS[i][0]) x -= HOPS[i++][0];
        if (b === NB) { // the last one falls as the shot ends, hops twice and stays by its pier
            const L = lie(), e = Math.min(1, w / 0.3), v = e * (2 - e); if (w >= 0.3) return { M: mm(L, UN(b)), q: 0, state: 'lies' };
            const hh = 0.55 * Math.abs(Math.sin(Math.PI * 2 * e)) * (1 - e) ** 0.7, r = [1.35 + 0.3 * h1(b, 1) - 4.5 * (1 - v), 6.28 * h1(b, 2), 0]; return { M: mm(frame([L[3], restOf(b, 0, r) + hh, Z + 1 + (L[11] - Z - 1) * v], r), UN(b)), q: w < 0.15 ? 1 : 0, state: 'roll' };
        }
        const e = 1 - (1 - u) ** 1.25, at = along(p, p.len * e), q = [2, 1, 0, 0][i], sc = i < 3 ? k[i] : 0.42; if (i < 3) { const c = x / HOPS[i][0]; y = HOPS[i][1] * 4 * c * (1 - c); }
        const r = [(p.len * e) / 0.26, at.yaw, 0], R = mm(frame([0, 0, 0], [0, r[1], 0]), frame([0, 0, 0], [r[0], 0, 0])), S = [sc, 0, 0, 0, 0, sc, 0, 0, 0, 0, sc, 0], M = mm(R, S);
        return { M: mm(mm(frame([at.x, 0.235 * sc + y, at.z]), M), UN(b)), q, state: 'roll' };
    }
    // up: only those that go with the arcade; false: only those on the ground or on their way to it
    function balls(F, { q = {}, frames, up = null, only = null } = {}) {
        const B = frames ?? bays(); for (let b = 0; b <= NB; b++) { if (only && !only(b)) continue; const w = ball(b, F.bar, B); if (up !== null && up !== !!w.up) continue; const n = q['knob' + b] ?? w.q; if (n >= 0) F.cast.push({ s: mesh('knob' + b, n), M: w.M }); }
    }

    // the piers' capitals and a keystone ball over each arch: what they sell first
    const knob = (b, seg) => (s) => s.at([X0 + BAY * b, 3.88, Z - 0.1], [0, 0, 0], () => s.color(C.rose).look(seg > 6 ? smooth(0.4) : {}).lathe([[0.16, 0], [0.09, 0.08], [0.19, 0.2], [0.22, 0.32], [0.16, 0.46], [0, 0.54]], seg, { phase: 0.5 }));
    const clock = (seg) => (s) => s.at([-6.1, 7.05, -10.35], [0, 0, 0], () => s.color(C.cream).look(seg > 8 ? smooth(0.3) : {}).at([0, 0, 0], [Math.PI / 2, 0, 0], () => s.lathe([[0.78, 0], [0.78, 0.12], [0.66, 0.16], [0.64, 0.1], [0, 0.1]], seg, { phase: 0.5, colors: [C.ochre, C.ochre, C.ochre, C.cream] })));
    const lamp = (seg) => (s) => s.at(LAMP, [0, 0, 0], () => {
        s.color(C.iron).look(seg > 8 ? smooth(0.6) : {}).lathe([[0.26, 0], [0.26, 0.14], [0.12, 0.3], [0.06, 0.6], [0.05, 2.3], [0.11, 2.4], [0.05, 2.5], [0.18, 2.62]], seg, { phase: 0.5 });
        s.color(C.lamp).look(seg > 8 ? smooth(0.6) : {}).lathe([[0.16, 2.62], [0.28, 2.78], [0.31, 2.95], [0.26, 3.12], [0.12, 3.24]], seg, { phase: 0.5 });
        s.color(C.iron).look({}).lathe([[0.2, 3.24], [0, 3.46]], seg, { phase: 0.5 });
    });

    // ── what never changes: ground, walls, the town going up the hill ──
    const ground = () => make('ground', (s) => {
        // under the paving and beyond it, a plain to the end of the world: long ruled strips, each
        // further one deeper, and a dark line where it stops. The hill hides it until bar 65
        const RW = 100, zs = [-100, -98, -92, -82, -70, -57, -45, -35, -27.5, -21.5, -16.5, -12.4, 14, 32, 52, 72, 88, 97, 100], xs = [-1, -0.8, -0.55, -0.32, -0.15, 0, 0.15, 0.32, 0.55, 0.8, 1]; s.look({});
        for (let j = 0; j + 1 < zs.length; j++) { const [za, zb] = [zs[j], zs[j + 1]], wa = Math.sqrt(RW * RW - za * za), wb = Math.sqrt(RW * RW - zb * zb); s.color(j === 11 || j % 2 ? '#d8a183' : '#cb9079'); for (let i = 0; i + 1 < xs.length; i++) s.quad([xs[i] * wb, -0.02, zb], [xs[i + 1] * wb, -0.02, zb], [xs[i + 1] * wa, -0.02, za], [xs[i] * wa, -0.02, za]); }
        s.color('#4a2f58'); for (let i = 0; i < 90; i++) { const p = (k, r) => [Math.sin((k / 90) * 6.28318) * r, -0.02, Math.cos((k / 90) * 6.28318) * r]; s.quad(p(i, RW - 0.2), p(i, 118), p(i + 1, 118), p(i + 1, RW - 0.2)); }
        const R = [2.05, 2.5, 3.0, 3.55, 4.1, 4.7, 5.3, 5.95, 6.6, 7.3, 8.0, 8.8, 9.7, 10.7, 11.8, 13, 14.4, 16], cs = ['#eccfa6', '#dba58a', '#e6c096'];
        // where the fountain stands: a star of older stones, seen only when it is carried off
        for (const [r0, r1, n, c0] of [[0, 0.62, 8, ['#cf9079', '#e3bd92']], [0.62, 1.34, 16, ['#e0b48c', '#c98a76']], [1.34, 2.05, 32, ['#c98a76', '#dfae8c']]]) for (let i = 0; i < n; i++) { const p = (x, a) => [F[0] + Math.sin((a / n) * 6.28318) * x, 0, F[2] + Math.cos((a / n) * 6.28318) * x]; s.color(c0[i % 2]); if (r0) s.quad(p(r0, i), p(r1, i), p(r1, i + 1), p(r0, i + 1)); else s.tri(p(0, 0), p(r1, i), p(r1, i + 1)); }
        for (let r = 0; r + 1 < R.length; r++) {
            const n = 30 + r * 5;
            for (let i = 0; i < n; i++) {
                const a = (i + (r % 2) / 2) / n * Math.PI * 2, b = (i + 1 + (r % 2) / 2) / n * Math.PI * 2, p = (x, q) => [F[0] + Math.sin(q) * R[x], 0, F[2] + Math.cos(q) * R[x]];
                if (Math.min(p(r, a)[2], p(r, b)[2], p(r + 1, a)[2], p(r + 1, b)[2]) < Z - 1.7) continue;
                const c = EarlyCG.rgb(cs[(i + r) % 3]), k = 0.96 + 0.05 * ((i * 7 + r * 3) % 4) / 3;
                s.quad(p(r, a), p(r + 1, a), p(r + 1, b), p(r, b), 0, 0, 0, 0, c.map((v) => v * k));
            }
        }
    });
    const house = (s, x, y, z, w, h, d, col, roof, win = 1) => {
        s.color(col).look({}).at([x, y + h / 2, z], [0, 0, 0], () => s.box(w, h, d));
        if (roof === 'hip') s.color(C.pot).at([x, y + h, z], [0, 0, 0], () => { const a = w / 2 + 0.14, b = d / 2 + 0.14, t = [0, Math.min(w, d) * 0.42, 0]; s.tri([-a, 0, b], [a, 0, b], t).tri([a, 0, b], [a, 0, -b], t).tri([a, 0, -b], [-a, 0, -b], t).tri([-a, 0, -b], [-a, 0, b], t); s.quad([-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]); });
        else s.color(C.cream).at([x, y + h + 0.06, z], [0, 0, 0], () => s.box(w + 0.16, 0.14, d + 0.16));
        if (win) { const n = Math.max(1, Math.round(w / 1.05)), m = Math.max(1, Math.round(h / 1.35)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s.color((i * 3 + j * 5 + Math.round(x * 2)) % 4 === 0 ? '#ffd98a' : C.win).at([x + ((i + 0.5) / n - 0.5) * w, y + ((j + 0.55) / m) * h, z + d / 2 + 0.01], [0, 0, 0], () => s.quad([-0.2, -0.3, 0], [0.2, -0.3, 0], [0.2, 0.3, 0], [-0.2, 0.3, 0]));
            const sd = x < 0 ? 1 : -1, nd = Math.max(1, Math.round(d / 1.3)); for (let i = 0; i < nd; i++) for (let j = 0; j < m; j++) s.color((i * 5 + j * 3 + Math.round(x)) % 4 === 0 ? '#ffd98a' : C.win).at([x + sd * (w / 2 + 0.01), y + ((j + 0.55) / m) * h, z + ((i + 0.5) / nd - 0.5) * d], [0, sd * Math.PI / 2, 0], () => s.quad([-0.2, -0.3, 0], [0.2, -0.3, 0], [0.2, 0.3, 0], [-0.2, 0.3, 0])); }
    };
    // the town going up the hill, further and paler: fifteen houses that can be sold (their backs
    // first: hill(0) is what faces the square and from behind there is no town) and carried off.
    // hill(q) is one soup in place, hill(2) the same without Shim's house; Plaza.HOUSES lets a section move them one by one with house()
    const HOUSES = [[-11.5, 1.5, -15, 3.2, 4.4, 3, C.rose, 'hip'], [-8.6, 2.4, -17, 2.8, 5, 3, C.cream, 0], [-3.1, 2, -15.2, 3.2, 3.9, 3, C.ochre, 0], [0.1, 2, -14.6, 2.7, 3.2, 3, C.rose, 'hip'], [3.0, 2, -15.4, 2.8, 4.6, 3, C.cream, 0], [6.0, 1.6, -14.8, 3, 3.5, 3, C.plum, 0], [9.2, 1.6, -15.6, 3.1, 4.8, 3, C.ochre, 'hip'], [-5.2, 5, -20.5, 3, 4, 3, C.plum, 0], [-1.95, 5, -20, 2.7, 3.4, 3, C.cream, 'hip'], [1.95, 5.4, -21, 2.6, 3.8, 3, C.ochre, 0], [4.9, 5, -20.4, 3, 3.3, 3, C.rose, 'hip'], [8.2, 4.6, -21, 3, 3.6, 3, C.cream, 0], [12.4, 3, -19, 3.4, 4.6, 3, C.rose, 0], [-12.5, 4.4, -21.5, 3.4, 4.4, 3, C.ochre, 'hip'],
        [0.03, 5.1, -20.2, 1.1, 3.6, 1.6, C.rose, 'hip']]; // the last one, thirty triangles, arrives on Shim's fingertip and goes in like a book (SLOT)
    const SLOT = -12.5;
    // the windows that face the square, two triangles each, from left to right: house, its corner
    // of the mesh, where it is. A quarter of them are lit when the film begins (LIT)
    const winsOf = ([x, , , w, h, , , roof], k) => { const n = Math.max(1, Math.round(w / 1.05)), m = Math.max(1, Math.round(h / 1.35)); return Array.from({ length: n * m }, (_, c) => { const i = Math.floor(c / m), j = c % m; return { k, tri: 12 + (roof === 'hip' ? 6 : 12) + 2 * c, p: [x + ((i + 0.5) / n - 0.5) * w, HOUSES[k][1] + ((j + 0.55) / m) * h, HOUSES[k][2] + HOUSES[k][5] / 2 + 0.03], lit: (i * 3 + j * 5 + Math.round(x * 2)) % 4 === 0 }; }); };
    const WINDOWS = (() => {
        const all = HOUSES.flatMap(winsOf), on = all.filter((w) => w.lit), off = all.filter((w) => !w.lit), next = [];
        // the lamplighter's round: eight handsome ones across the whole hill, then the rest
        for (let i = 0; i < 8; i++) { const x = -12 + 24 * (i / 7), g = off.filter((w) => w.p[1] > 4.4 && !next.includes(w)).sort((a, b) => Math.abs(a.p[0] - x) + 0.25 * Math.abs(a.p[1] - 6.6) - Math.abs(b.p[0] - x) - 0.25 * Math.abs(b.p[1] - 6.6)); next.push(g[0]); }
        return [...on, ...next, ...off.filter((w) => !next.includes(w)).sort((a, b) => a.p[0] - b.p[0] || a.p[1] - b.p[1])];
    })(), LIT = WINDOWS.filter((w) => w.lit).length;
    // one house in its place, at quality 1 (whole) or 0 (what faces the square, one-sided), with
    // the first `lights` windows of the town lit
    const front = (w, s) => { for (let i = 0; i < w.n; i++) { const c = w.corners(i); if (V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))[2] > 1e-6) s.take(w, i); } return s.single(); };
    const houseMesh = (k, q = 1, lights = LIT) => {
        const mine = WINDOWS.map((w, i) => [w, i < lights]).filter(([w]) => w.k === k), key = lights === LIT ? '' : mine.map(([, on]) => +on).join('');
        return make(`house${k}:${q}:${key}`, (s) => {
            if (!q) return front(houseMesh(k, 1, lights), s);
            house(s, ...HOUSES[k]);
            for (const [w, on] of mine) if (on !== w.lit) { const c = EarlyCG.rgb(on ? '#ffd98a' : C.win); for (let v = w.tri * 3; v < w.tri * 3 + 6; v++) s.d.set(c, v * EarlyCG.ST + 6); }
        });
    };
    const hill = (q = 1, lights = LIT) => make('hill' + q + ':' + lights, (s) => { HOUSES.forEach((_, k) => { if (q !== 2 || k < HOUSES.length - 1) s.all(houseMesh(k, q ? 1 : 0, lights)); }); });
    // ── the land: the slope the houses stand on, terraced for them, and the mountains beyond.
    // Not counted, but it goes wherever the hill goes. ground height: slope(x, z)
    const lerpAt = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (x < K[i + 1][0]) return K[i][1] + ((K[i + 1][1] - K[i][1]) * (x - K[i][0])) / (K[i + 1][0] - K[i][0]); return K.at(-1)[1]; };
    const LOW = [[-12, 1.5], [-8.6, 2.4], [-3.1, 2], [3, 2], [6, 1.6], [9.2, 1.6], [13, 1.4]], HIGH = [[-12.5, 4.4], [-8.5, 4.7], [-5.2, 5], [0, 5.1], [1.95, 5.4], [4.9, 5], [8.2, 4.6], [12.4, 3.2], [15, 2.6]];
    const GX = [-21, -18.5, -16.4, -14.6, -12.6, -10.4, -8.4, -6.6, -4.6, -2.6, -0.7, 1.2, 3.2, 5, 6.8, 8.7, 10.6, 12.4, 14.4, 16.6, 19, 21.5], GZ = [-12.9, -13.3, -15.6, -17.9, -18.75, -20.6, -22.6, -25.2, -28.6, -32.6, -37.5, -43];
    const GY = GX.map((x, i) => { const e = Math.min(1, Math.max(0, Math.min((x + 21) / 5, (21.5 - x) / 5))), a = lerpAt(LOW, x), b = lerpAt(HIGH, x), r = (k) => 0.34 * (h1(i, k) - 0.5); return [0, a + 0.05, a + 0.12, a + 0.5, b + 0.05, b + 0.12, b + 0.4, b + 0.55 + 2 * r(7), b - 0.5 + 3 * r(8), 2.9 + 3 * r(9), 1.1 + 2 * r(10), 0].map((y, j) => (j === 0 || j === 11 ? -0.03 : y * e ** 1.4 - (e ? 0 : 0.03))); });
    function slope(x, z) {
        if (x <= GX[0] || x >= GX.at(-1) || z >= GZ[0] || z <= GZ.at(-1)) return 0; let i = 0, j = 0; while (x >= GX[i + 1]) i++; while (z <= GZ[j + 1]) j++;
        const u = (x - GX[i]) / (GX[i + 1] - GX[i]), v = (z - GZ[j]) / (GZ[j + 1] - GZ[j]), a = GY[i][j], b = GY[i + 1][j], c = GY[i + 1][j + 1], d = GY[i][j + 1];
        return Math.max(0, u >= v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v);
    }
    const land = () => make('land', (s) => {
        const G = ['#6d7f63', '#75866a', '#67795f', '#7b8a66'].map(EarlyCG.rgb); s.look({});
        for (let i = 0; i + 1 < GX.length; i++) for (let j = 0; j + 1 < GZ.length; j++) { const p = (a, b) => [GX[a], GY[a][b], GZ[b]], k = 0.97 + 0.06 * h1(i * 31 + j, 5), c = G[Math.floor(4 * h1(i * 17 + j, 6))].map((v) => v * k), A0 = p(i, j), B0 = p(i + 1, j), C0 = p(i + 1, j + 1), D0 = p(i, j + 1); if (Math.max(A0[1], B0[1], C0[1], D0[1]) < 0) continue; s.tri(A0, B0, C0, 0, 0, 0, c).tri(A0, C0, D0, 0, 0, 0, c.map((v) => v * 0.97)); }
    });
    // far(1) is the whole range; far(0) the piece of it that travels with the hill in haul 3, cut
    // clean at both ends, so that the end of the world can cross the picture
    const far = (whole = 1) => make('far' + whole, (s) => {
        const P = [[-120, 14], [-76, 22.5], [-52, 17], [-26, 24], [0, 19], [22, 25.6], [46, 18], [79, 23], [120, 12]], z = -62; s.color('#77617f').look({});
        const Q = whole ? P : [[-27, 0], [-24, lerpAt(P, -24)], ...P.filter(([x]) => Math.abs(x) < 24), [23, lerpAt(P, 23)], [26, 0]];
        for (let i = 0; i + 1 < Q.length; i++) s.quad([Q[i][0], 0, z], [Q[i + 1][0], 0, z], [Q[i + 1][0], Q[i + 1][1], z - 3], [Q[i][0], Q[i][1], z - 3]);
    });
    const town = () => make('town', (s) => {
        const L = X0, R = X0 + BAY * NB;
        // the gallery behind the arches, its back wall with a door in each bay
        // (a wall in its own right: when the arcade goes, this is what is left)
        for (let b = 0; b < NB; b++) { const cx = L + BAY * (b + 0.5); s.color(C.shadeD).quad([cx - 0.42, 0, Z - 1.68], [cx + 0.42, 0, Z - 1.68], [cx + 0.42, 1.9, Z - 1.68], [cx - 0.42, 1.9, Z - 1.68]); s.color(b % 3 === 1 ? '#ffd98a' : '#8b6d92').quad([cx - 0.3, 1.2, Z - 1.66], [cx + 0.3, 1.2, Z - 1.66], [cx + 0.3, 1.72, Z - 1.66], [cx - 0.3, 1.72, Z - 1.66]); }
        // two wings close the square at the sides
        house(s, L - 2.2, 0, Z + 0.6, 4.2, 5.2, 4.4, C.ochre, 'hip'); house(s, R + 2.4, 0, Z + 0.9, 4.6, 4.6, 4.8, C.rose, 'hip');
    });
    // the wall behind the arches and the clock tower: once the hill is gone they stand alone, and
    // their long shade lies over the empty plain
    const tower = () => make('tower', (s) => {
        s.color(C.shade).look({}); beam(s, X0 - 0.12, X0 + BAY * NB + 0.14, 0, TOP, Z - 1.84, Z - 1.7, 1, 1); s.color(C.shadeD); beam(s, X0 - 0.14, X0 + BAY * NB + 0.16, TOP, TOP + 0.12, Z - 1.87, Z - 1.66, 1, 1);
        s.color(C.stone).at([-6.1, 4.6, -11.6], [0, 0, 0], () => s.box(2.3, 9.2, 2.3)); s.color(C.rose).at([-6.1, 5.85, -11.6], [0, 0, 0], () => s.box(2.6, 0.22, 2.6)); s.color(C.rose).at([-6.1, 8.3, -11.6], [0, 0, 0], () => s.box(2.6, 0.22, 2.6));
        s.color(C.shadeD).at([-6.1, 8.75, -10.44], [0, 0, 0], () => s.quad([-0.5, -0.35, 0], [0.5, -0.35, 0], [0.5, 0.35, 0], [-0.5, 0.35, 0]));
        s.color(C.pot).at([-6.1, 9.2, -11.6], [0, Math.PI / 4, 0], () => s.lathe([[0, 0.01], [1.95, 0], [0, 1.7]], 4));
    });
    // the other side of the square: only the chrome sees it, and whoever looks back from the hill.
    // skip: ['south'] for a camera that stands among those houses
    const south = () => make('south', (s) => {
        s.within(EarlyCG.frame([0, 0, 0], [0, Math.PI, 0]), () => { for (const h of [[-9.4, 0, -13, 3.4, 5.2, 3, C.ochre, 'hip'], [-5.9, 0, -13, 3.2, 7.4, 3, C.rose, 0], [-2.5, 0, -13, 3.2, 4.8, 3, C.cream, 'hip'], [0.8, 0, -13, 3, 6.6, 3, C.plum, 0], [4.1, 0, -13, 3.2, 5.0, 3, C.cream, 'hip'], [7.4, 0, -13, 3.2, 7.6, 3, C.ochre, 0], [10.8, 0, -13, 3.4, 5, 3, C.rose, 'hip']]) house(s, ...h); });
    });
    // the clock's hands are lines: 'hour' in hours, or the film's own evening
    function hands(w, hour) {
        const c = [-6.1, 7.05, -10.2], h = (a, l) => w.line(c, [c[0] + Math.sin(a) * l, c[1] + Math.cos(a) * l, c[2]], C.shadeD, 2.4);
        h((hour / 12) * Math.PI * 2, 0.34); h((hour % 1) * Math.PI * 2, 0.52);
    }
    // ── the things that can be spent, poorest first ──
    const THINGS = {
        column: [4, 8, 16, 36].map((n) => column(n)), basin: [6, 12, 28, 60].map((n) => basin(n)), water: [6, 12, 28, 60].map((n) => water(n)), bowl: [6, 8, 20, 44].map((n) => bowl(n)),
        leaves: [[4, 2], [6, 4], [10, 6], [18, 12]].map((a) => leaves(...a)), trunk: [4, 6, 10, 14].map((n) => trunk(n)), clock: [4, 8, 20, 40].map((n) => clock(n)), lamp: [4, 6, 12, 20].map((n) => lamp(n)),
    };
    ORANGES.forEach((_, i) => (THINGS['orange' + i] = [0, 1, 2, 3].map((l) => orange(i, l))));
    for (let b = 0; b < NB; b++) THINGS['arch' + b] = [1, 3, 8, 22].map((n) => arch(b, n));
    for (let b = 0; b <= NB; b++) THINGS['knob' + b] = [4, 6, 10, 14].map((n) => knob(b, n));
    const NAMES = Object.keys(THINGS), mesh = (name, q) => make(name + ':' + q, THINGS[name][q]);
    const N = Object.fromEntries(NAMES.map((n) => [n, [0, 1, 2, 3].map((q) => mesh(n, q).n)])); N.jets = jetTris;
    const CASE = [1.42, 0, -0.35], HILL = [hill(0).n, hill(1).n];
    // her name in chiselled letters, and what each one is worth
    const nameText = (w) => EarlyCG.soup().color('#ffc23d').text(w, 1.75, 0.45, { weight: 1.6, side: '#c9603f' }), NAME = [...'TRIS'].map((c) => nameText(c).n);
    // the places of the film (metres). LANE: every haul walks along z = LANE; the porters' BENCH
    // is where it starts; WELL: the round of paving under Tris that goes down; TIP: the point of
    // the clock tower, where the ball lives; EYE: the camera of the approved front view
    const LANE = 2.7, BENCH = [-5.6, 0, 2.7], WELL = { x: 0.5, z: 0, r: 1.75, depth: 1.5 }, TIP = [-6.1, 10.9, -11.6], SIGN = [-0.35, 4.35, -4.4];
    const bench = () => make('bench', (s) => s.color('#a8745a').look({}).at([BENCH[0], 0.21, BENCH[2]], [0, 0, 0], () => s.box(0.5, 0.42, 2.2)));
    function draw(F, { skip = [], q = {}, set = true, hour = 7.4 + F.bar * 0.012 } = {}) {
        const lv = (n) => q[n] ?? Score.thing(n, F.t), out = (n) => skip.some((k) => n === k || (k.endsWith('*') && n.startsWith(k.slice(0, -1))));
        if (set) {
            F.ground.push(ground()); F.still.push(town()); F.cast.push(tower()); if (!out('south')) F.still.push(south()); if (!out('bench')) F.cast.push(bench());
            const h = Score.n('hill', F.t); if (!out('hill') && h) F.still.push(hill(h < HILL[1] ? 0 : F.bar < SLOT ? 2 : 1), land(), far());
        }
        for (const n of NAMES) if (!/^(arch|knob)/.test(n) && !out(n) && lv(n) >= 0) (n === 'clock' ? F.still : F.cast).push(mesh(n, lv(n)));
        if (!out('arcade')) arcade(F, { q, trims: set, arches: !out('arch*'), balls: !out('balls') && !out('knob*') });
        if (!out('balls') && !out('knob*')) balls(F, { q, up: false });
        if (!out('jets')) jets(F.loose, F.t, lv('jets'));
        if (!out('clock')) hands(F.lines, hour);
    }
    return { C, F, TREE, LAMP, Z, BAY, NB, X0, TOP, CASE, LANE, BENCH, WELL, TIP, SIGN, HILL, HOUSES, SLOT, NAME, nameText, hill, houseMesh, WINDOWS, LIT, slope, land, far, arch, trim, knob, bays, arcade, ball, balls, bounce, HIT, STEP, RING, bench, tower, south, ORANGES, NAMES, N, mesh, make, house, ground, town, jets, hands, draw };
})();
