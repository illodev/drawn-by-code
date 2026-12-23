// The set's moving parts: what is carried, what is paid, what sinks. Everything here is a pure
// function of its arguments and pushes into the frame F of film.js. Metres, radians, bars.
// Plaza.draw(F) already draws the arcade, the hill, the nine balls and the bench AT HOME; a
// section that moves one of them says Plaza.draw(F, { skip: ['arcade'] }) (or 'hill', 'balls',
// 'bench') and calls its function here. Levels and counts come from the score by themselves.
//
//   Props.arcade(F, { dx, dy, z, tilt, fold, at, spin, lift, q, skip })   the eight arches
//       dx along x · dy up · z the plane its face stands in (home Plaza.Z, haul Plaza.LANE)
//       tilt over its feet, + towards the square · lift [m, one per bay] · fold 0 straight
//       .. 1 three quarters of a ring of radius Plaza.RING (3.96) round `at` [x, z], turned by
//       `spin` (0: the gap in front, +z). fold 0 is always home + dx, dy, z, whatever the spin.
//       Returns { bay: [8 frames], hinge: [9 frames on the ground at the piers] }: put a hand,
//       a shoulder or a rider with mp(B.hinge[b], [x, y, z]). Props.arcadeAt(o) only computes them
//         Props.arcade(F, { dx: Score.arcade(F.bar), z: Plaza.LANE, dy: 0.3 })
//   Props.balls(F, { P })    bars 40.7 to 42: the balls and the triangles they lose, which fly to
//       the boots of the pose P (default: standing at her mark). skip 'balls' in Plaza.draw
//   Props.hill(F, { dx, dy, dz, yaw, k, flat, p, lights, rise, edge })   houses, slope, mountains
//       turned by yaw and scaled k about their foot (0, 0, −17), which p moves elsewhere;
//       flat 0..1 all in one plane; edge: width of the upright line it is when seen edge on
//         Props.hill(F, { dx: Gang.pace(…) }) · Props.hill(F, { p: [1.4, -9 * u, -0.3], yaw: 1.57, flat: 1, k: 0.6, edge: 3 })
//   Props.skyline(F, { a, r, y, k, home, lights })   the same town as an upright strip on
//       shoulders, bent round her: a angle of its middle (0 behind her, + screen right), r radius,
//       y height it is carried at, k size; home 0..1 every house flies back to its place
//         Props.skyline(F, { a: 1.9 - 3.4 * u, home: 0 })
//   Props.windows(F, n)      the hill at home with n windows lit; Props.LIT are lit from the start,
//       the next eight are the lamplighter's: Props.windowAt(Props.LIT + k) → [x, y, z]
//   Props.house(k, M, { q, lights })   → { s, M } for F.cast: house k (14 is Shim's) with the
//       middle of its base at the origin of M, its front to +z
//   Props.overHill(u) → a camera, u 0..1: bars 39 to 41, from the square round the end of the hill
//       until it looks back over it. Plaza.draw(F, { skip: ['hill', 'south'] }); Props.windows(F, n)
//   Props.slope(x, z) → height of the hillside, to walk on it
//   Props.case(F, { p, yaw, open, heap, M })   open 0 shut .. 1; M instead of p, yaw when carried
//       Props.caseIn(H, heading, swing) (also Props.caseFrame) → that M, hanging from the hand whose wrist frame is H
//         const r = Tris.rig(P); Props.case(F, { open: 0, M: Props.caseIn(r.armL.H, P.yaw) })
//       Props.hook(P, 'L')   puts that foot of light through the handle and under it
//   Props.heap(F, N, { y })  N triangles paid: in the case, over its edge, a dune. y: the paving
//       Props.coin(i) → { c, col } the seat of the i-th: the end of a parcel (Film.parcel B)
//   Props.heapWell(F, N, level, { floor, hollow, mix })   the same heap in the well, its surface at
//       height `level` (0 the brim); hollow 1 dips round her, 0 flat; mix 0 the dune on the paving
//       .. 1 all of it in the well (it runs in from the edges; and the other way about)
//   Props.stream(out, t, { path, n, speed, width, height, head, tail, size, seed })   a low run of
//       triangles along points on the ground; head and tail 0..1: how far its ends have got
//         Props.stream(F.loose, F.t, { path: [[0.5, 0, 1], [3, 0, 1.6]], head: u })
//   Props.well(F, y)         the round of paving sunk to y ≤ 0 with its wall and its shade
//   Props.name(F, { n, drop, turn, dy, level })   her name; n: only its first n triangles. Without arguments it comes and goes as the
//       score says. drop [per letter] 0 out of the picture above · 1 in its place · 2 gone into the well
//       Props.letter(i, M) → { s, M } one of them, standing on the origin of M
//   Props.table(F, { p, yaw, top })   the stone table; its underside is at `top`, for Gang.under
//   Props.bench(F, { M }) · Props.pole(F, a, b) · Props.coil(F, { M, r, turns, tail }) · Props.lantern(F, M)
const Props = (() => {
    const { V, frame, mm, mp, md, basis, rgb } = EarlyCG, C = Plaza.C, PHI = 0.6180339887;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, io = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const T = (p) => frame(p), S = (x, y = x, z = x) => [x, 0, 0, 0, 0, y, 0, 0, 0, 0, z, 0], frac = (x) => x - Math.floor(x);
    const hash = (i, k = 0) => frac(Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453);
    const memo = new Map(), make = (key, fn) => { let s = memo.get(key); if (!s) { s = EarlyCG.soup(); fn(s); memo.set(key, s); } return s; };

    // ── the arcade and its balls: geometry in set/plaza.js ─────────────────────────────────
    const arcade = (F, o = {}) => Plaza.arcade(F, o), arcadeAt = (o = {}) => Plaza.bays(o);
    function balls(F, { P = null } = {}) {
        Plaza.balls(F, { up: false }); Plaza.balls(F, { up: true });
        // what the bounces knock off them lands on her boots, from the soles up
        const d = Score.deals.find((x) => x.id === 'boots3'); if (!d || F.t < d.t0 - 0.01 || F.t > d.t1) return;
        const pose = P ?? Tris.stand(), hi = Tris.part('boots', pose, 3), lo = Tris.counts().boots[2], order = Film.sorted('boots', 3, d.order, true), hits = []; for (let b = 0; b < 9; b++) Plaza.bounce(b).forEach((h) => hits.push([Score.T(h), b, h])); hits.sort((a, b) => a[0] - b[0]);
        for (const f of Film.planOf(d)) {
            if (F.t < f.dep || F.t >= f.land) continue; const near = hits.filter((h) => h[0] <= f.dep), h = near[Math.max(0, near.length - 1 - (f.from % 4))] ?? hits[0], w = Plaza.ball(h[1], Math.min(41.99, Song.at(f.dep) / 4)).M, c = mp(w, [Plaza.X0 + Plaza.BAY * h[1], 4.15, Plaza.Z - 0.1]);
            const A = [0, 1, 2].map((k) => V.add(c, [0.09 * Math.cos(f.from + k * 2.09), 0.1 * hash(f.from, 2), 0.09 * Math.sin(f.from + k * 2.09)])), i = order[Math.min(hi.n - 1, f.seat + Math.floor((lo * f.seat) / d.n))];
            Film.fly(F.air, A, hi.corners(i), rgb(C.rose), Film.colorOf(hi, i), (F.t - f.dep) / (f.land - f.dep), f.h, { lift: 0.28, scatter: 0.6, size: 0.8 });
        }
    }

    // ── the hill ───────────────────────────────────────────────────────────────────────────
    const FOOT = [0, 0, -17], level = (F) => { const n = Score.n('hill', F.t); return n ? (n < Plaza.HILL[1] ? 0 : F.bar < Plaza.SLOT ? 2 : 1) : 0; };
    // all in one plane, like cards in a box: each house keeps its own, a finger from the next, and
    // its windows a hair in front, so that nothing flickers
    const RANK = Plaza.HOUSES.map((h, i) => [h[2], i]).sort((a, b) => a[0] - b[0]).reduce((R, [, i], j) => ((R[i] = j), R), []);
    const pressed = (s, q, lights, u) => Plaza.HOUSES.forEach((h, k) => {
        if (q === 2 && k === Plaza.HOUSES.length - 1) return; const m = Plaza.houseMesh(k, q ? 1 : 0, lights), z1 = FOOT[2] + RANK[k] * 0.014, f = h[2] + h[5] / 2; s.look({ single: q ? 0 : 1 });
        for (let i = 0; i < m.n; i++) { const c = m.corners(i).map(([x, y, z]) => [x, y, mix(z, z1 + (z > f + 0.005 && z < f + 0.02 ? 0.006 : (z - f) * 0.0015), u)]); s.color(Film.colorOf(m, i)).tri(c[0], c[1], c[2]); }
    });
    function hill(F, { dx = 0, dy = 0, dz = 0, yaw = 0, k = 1, flat = 0, p = null, lights = Plaza.LIT, rise = 1, edge = 0, q = level(F), land = true, houses = true } = {}) {
        const at = V.add(p ?? FOOT, [dx, dy, dz]), M = mm(T(at), mm(frame([0, 0, 0], [0, yaw, 0]), mm(S(k, k, k * Math.max(0.004, 1 - flat)), T(V.mul(FOOT, -1))))), still = !p && !yaw && k === 1 && !flat;
        const put = (s, m) => F.still.push(still && !dx && !dy && !dz && rise === 1 ? s : { s, M: m });
        if (houses && !flat) put(Plaza.hill(q, lights), M);
        if (houses && flat >= 1) F.still.push({ s: make('hillflat' + q + ':' + lights, (s) => pressed(s, q, lights, 1)), M: mm(T(at), mm(frame([0, 0, 0], [0, yaw, 0]), mm(S(k), T(V.mul(FOOT, -1))))) });
        else if (houses && flat > 0) F.loose.within(mm(T(at), mm(frame([0, 0, 0], [0, yaw, 0]), mm(S(k), T(V.mul(FOOT, -1))))), (s) => pressed(s, q, lights, flat));
        if (land && rise > 0.004) { put(Plaza.land(), mm(M, S(1, rise, 1))); if (still) put(Plaza.far(Math.abs(dx) < 2.6 ? 1 : 0), mm(M, S(1, rise, 1))); }
        // edge on a thing without thickness is a line, and lines are what we have for that
        if (edge) for (const [x, y, z, w, h, , col] of Plaza.HOUSES) F.lines.line(mp(M, [x, Math.max(y - 1.5, 0), FOOT[2]]), mp(M, [x, y + h, FOOT[2]]), col, edge);
        return M;
    }
    const windows = (F, n, o = {}) => hill(F, { lights: n, ...o }), windowAt = (i) => Plaza.WINDOWS[i].p, slope = Plaza.slope;
    const house = (k, M = T([0, 0, 0]), { q = 1, lights = Plaza.LIT } = {}) => { const h = Plaza.HOUSES[k]; return { s: Plaza.houseMesh(k, q, lights), M: mm(M, T([-h[0], -h[1], -h[2]])) }; };
    // the town as a strip on shoulders. Every house turns its front to whoever stands inside
    function skyline(F, { a = 0, r = 4.3, y = 1.72, k = 0.3, home = 0, at = [0, 0], lights = Plaza.LIT, q = level(F) } = {}) {
        const n = Plaza.HOUSES.length, low = (x) => slope(x, -14.6), high = (x) => slope(x, -20), out = [];
        const put = (ang, rad, h) => [at[0] + Math.sin(ang) * rad, y + h, at[1] - Math.cos(ang) * rad];
        Plaza.HOUSES.forEach((h, i) => {
            const u = io(home * 1.7 - 0.7 * ((h[0] + 13) / 26)), ang = a + (h[0] * k) / r, back = h[2] < -18.5, rad = r + (back ? 0.62 : 0.2) * (k / 0.3), p0 = put(ang, rad, (h[1] - 1.2) * k), p = V.lerp(p0, [h[0], h[1], h[2]], u); p[1] += 3.4 * Math.sin(Math.PI * u);
            const s = mix(k, 1, u), M = mm(T(p), mm(frame([0, 0, 0], [0, -ang * (1 - u), 0]), S(s))); out.push(house(i, M, { q, lights }));
        });
        F.still.push(...out);
        // the slope under them, as a ribbon of green that thins away as they leave it
        const w = 1 - io(home * 2.2), N = 24, G = [C.leaf, '#6d7f63', '#75866a', '#67795f'];
        if (w > 0.01) F.people.look({}).within([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], (s) => {
            const X = (i) => mix(-15.4, 15.4, i / N), e = (i) => Math.min(1, Math.min(i, N - i) / 2.4), row = (i) => { const x = X(i), g = a + (x * k) / r, z = k / 0.3, l = (low(x) - 1.12) * k * e(i) * w, h = (high(x) - 1.12) * k * e(i) * w; return [[r - 0.32 * z, -0.06], [r - 0.32 * z, l], [r + 0.16 * z, l + 0.02], [r + 0.34 * z, h], [r + 0.95 * z, h * 0.9], [r + 0.95 * z, -0.06]].map(([q, v]) => put(g, q, v)); };
            for (let i = 0; i < N; i++) { const A = row(i), B = row(i + 1); for (let j = 0; j < 6; j++) { const j2 = (j + 1) % 6; s.color(G[1 + ((i * 2 + j) % 3)]).tri(A[j], B[j], B[j2]).tri(A[j], B[j2], A[j2]); } }
            for (const [i, d] of [[0, 1], [N, 0]]) { const A = row(i); s.color(G[2]); for (let j = 1; j < 5; j++) d ? s.tri(A[0], A[j], A[j + 1]) : s.tri(A[0], A[j + 1], A[j]); }
        });
        const up = io((home - 0.25) / 0.75); if (up > 0) hill(F, { houses: false, rise: up });
    }
    // bars 39 to 41: up from the square and round the end of the hill in one climbing turn. The lit
    // fronts under it narrow, one after another, to lines and then to nothing, and at the end
    // it looks at the same hill from the other side. Draw it with Plaza skip: ['hill', 'south']
    const overHill = (u) => ({ eye: Film.path([[0, [0.6, 1.7, 7.5]], [0.28, [3.2, 4.4, 5]], [0.5, [13, 13.5, -4.5]], [0.68, [19.5, 16.5, -18]], [0.86, [14, 13, -30]], [1, [3.7, 7.5, -25.4]]], u), at: Film.path([[0, [0, 5.4, -15]], [0.28, [0, 5.6, -16]], [0.5, [0.6, 5.4, -18]], [0.68, [0.4, 5, -19]], [0.86, [1.4, 4.7, -20]], [1, [1.75, 6.25, -18.6]]], u), fov: 0.84 });

    // ── the case ───────────────────────────────────────────────────────────────────────────
    const CASE = Plaza.CASE, YAW = -0.42, BAR = 0.115, GRIP = [0, 0.1, 0.27 + BAR];
    const caseBox = () => make('case', (s) => {
        s.color('#4a2f55').look({}); s.at([0, 0.03, 0], [0, 0, 0], () => s.box(1.16, 0.06, 0.5));
        s.color('#6d4777'); for (const z of [0.25, -0.25]) s.at([0, 0.09, z], [0, 0, 0], () => s.box(1.2, 0.18, 0.04)); for (const x of [0.6, -0.6]) s.at([x, 0.09, 0], [0, 0, 0], () => s.box(0.04, 0.18, 0.5));
        s.color('#c9603f').at([0, 0.063, 0], [0, 0, 0], () => s.quad([-0.57, 0, 0.23], [0.57, 0, 0.23], [0.57, 0, -0.23], [-0.57, 0, -0.23]));
        // the handle: a flat loop standing out of the front, wide enough for a foot of light
        const z = 0.262, b = 0.024; s.color('#3a2445'); for (const x of [-0.13, 0.13]) s.at([x, GRIP[1], z + BAR / 2], [0, 0, 0], () => s.box(b, b, BAR + b)); s.at([0, GRIP[1], z + BAR], [0, 0, 0], () => s.box(0.26 + b * 1.7, b * 1.3, b * 1.3));
        s.color('#c9603f'); for (const x of [-0.13, 0.13]) s.at([x, GRIP[1], z + 0.012], [0, 0, 0], () => s.box(0.07, 0.07, 0.012));
    });
    const caseLid = () => make('lid', (s) => { s.color('#6d4777').look({}).at([0, 0.03, 0.27], [0, 0, 0], () => s.box(1.2, 0.08, 0.54)); s.color('#c9603f').at([0, -0.012, 0.27], [0, 0, 0], () => s.quad([-0.55, 0, -0.22], [0.55, 0, -0.22], [0.55, 0, 0.22], [-0.55, 0, 0.22])); });
    const caseM = (p = CASE, yaw = YAW) => frame(p, [0, yaw, 0]);
    function theCase(F, { p = CASE, yaw = YAW, open = 1, heap: N = 0, M = null } = {}) {
        M ??= caseM(p, yaw); const lid = mm(M, frame([0, 0.183, -0.27], [-1.92 * open, 0, 0]));
        F.cast.push({ s: caseBox(), M }, { s: caseLid(), M: lid }); if (N) heap(F, N, { y: p[1] });
        return M;
    }
    // hanging from a fist: the handle in the palm, the long side along `heading`, the lid outwards
    function caseIn(H, heading = 0, swing = 0) {
        const g = mp(H, [0, 0.165, -0.05]), h = [Math.sin(heading), 0, Math.cos(heading)], side = V.cross([0, 1, 0], h), up = V.add(V.mul([0, 1, 0], Math.cos(swing)), V.mul(h, Math.sin(swing))), x = V.cross(side, up), M = basis(x, side, up, [0, 0, 0]), o = md(M, GRIP);
        M[3] = g[0] - o[0]; M[7] = g[1] - o[1]; M[11] = g[2] - o[2]; return M;
    }
    // where a foot of light goes: down through the loop, the toe under its bar
    function hook(P, k = 'L', { p = CASE, yaw = YAW, pull = 0 } = {}) {
        const w = mp(caseM(p, yaw), [0, 0.032 + pull * 0.03, 0.262 + BAR * 0.52]), a = -P.yaw, d = V.sub(w, P.p), c = Math.cos(a), s = Math.sin(a);
        P.feet = { ...P.feet, [k]: { p: [d[0] * c + d[2] * s, d[1], -d[0] * s + d[2] * c], yaw: yaw - P.yaw, pitch: 0 } }; return P;
    }

    // ── the heap ───────────────────────────────────────────────────────────────────────────
    // Every triangle paid has its seat for good: the i-th lies on the surface of the pile there
    // was when it came. So a heap of N is the first N, of which only the last few thousand show.
    const COINS = ['#ffc23d', '#f4e6c8', '#f28a2e', '#e39a86', '#8ad9de'].map(rgb), tint = (i) => { const h = hash(i, 11); return COINS[h < 0.34 ? 0 : h < 0.57 ? 1 : h < 0.76 ? 2 : h < 0.91 ? 3 : 4]; }, FULL = 760, CHUNK = 256, SKIN = 6144, KEY = V.norm([-0.5, 0.75, 0.62]), CM = caseM();
    const pile = (n) => {
        // first a long mound over the case, turned like it; then a dune, higher behind and beyond
        const R = 2.05 * Math.cbrt(Math.max(1, n - 480) / 29800), w = io((n - 1500) / 27000), g = io((n - 700) / 11000), H = mix(0.44, 0.6, g) * R, cx = mix(CASE[0], 1.98, w), cz = mix(-0.27, -1.0, w), sx = mix(1.42, 1.12, g), sz = mix(0.78, 0.92, g), t = YAW * (1 - g), ct = Math.cos(t), st = Math.sin(t);
        const wob = (a) => 1 + 0.07 * Math.sin(3 * a + 1) + 0.045 * Math.sin(5 * a + 2.3), cap = 0.29 + 0.05 * w, open = io((n - 760) / 900);
        const h = (x, z) => {
            const dx = x - cx, dz = z - cz, p = (dx * ct - dz * st) / sx, q = (dx * st + dz * ct) / sz, d = Math.hypot(p, q) / (R * wob(Math.atan2(p, q))); if (d >= 1) return 0;
            const near = io((Math.hypot(x * 0.92, z - 0.12) - 0.72) / 0.62), l = 1 + 0.12 * Math.sin(x * 4.1 + 1) * Math.sin(z * 3.7 + 0.4) + 0.05 * Math.sin(x * 9.3 - z * 5.1); let y = H * (1 - d) ** 1.12 * l * near;
            // the lid holds back what is behind it, and before it the case keeps its mouth
            const a = x - CASE[0], b = z - CASE[2], u = Math.abs(a * Math.cos(YAW) - b * Math.sin(YAW)), v = a * Math.sin(YAW) + b * Math.cos(YAW), ku = io((1.05 - u) / 0.42), side = Math.max(0, u - 0.6);
            y = mix(y, Math.min(y, cap + 0.03 * Math.sin(x * 11) * Math.sin(z * 9)), open * ku * io((1.15 - v) / 0.6) * io((v + 0.34) / (0.03 + 1.6 * side)));
            return v < -0.3 ? mix(y, Math.min(y, 0.6), ku * io((v + 1.1) / 0.6)) : y;
        };
        return { R, H, cx, cz, h, at: (a, r) => { r *= wob(a); const u = Math.sin(a) * r * sx, v = Math.cos(a) * r * sz; return [cx + u * ct + v * st, cz - u * st + v * ct]; } };
    };
    // a triangle lying at c with its face to m, turned th
    const lying = (c, m, th, r) => { const u = V.norm(V.cross(Math.abs(m[1]) > 0.9 ? [0, 0, 1] : [0, 1, 0], m)), v = V.cross(m, u); return [0, 1, 2].map((k) => { const a = th + k * 2.0944; return V.add(c, V.add(V.mul(u, Math.cos(a) * r), V.mul(v, Math.sin(a) * r))); }); };
    // some lie flat on the pile, some stand on an edge; the face is always to the lamp's side
    const facing = (nn, i) => { const a = 6.2832 * hash(i, 13), t = 1.15 * hash(i, 4) ** 1.5; let m = V.norm(V.add(nn, [Math.cos(a) * t, 0.05, Math.sin(a) * t])); if (V.dot(m, KEY) < 0.18) m = V.norm(V.add(m, V.mul(KEY, 0.75))); return m; };
    const seats = [];
    function coin(i) {
        let s = seats[i]; if (s) return s; const a = frac(i * PHI), b = frac(i * 0.7548776662), c = hash(i, 12), col = tint(i);
        if (i < FULL) { // in the case, higher in the middle
            const x = (a - 0.5) * 1.0, z = (b - 0.5) * 0.37, y = 0.078 + Math.min(0.22, i * 0.00028) * (1 - Math.abs(x) * 1.4) * (0.45 + c), tl = (a - 0.5) * 0.9;
            s = { c: [0, 1, 2].map((k) => mp(CM, [x + Math.cos(c * 6.283 + k * 2.0944) * 0.055, y + Math.sin(c * 6.283 + k * 2.0944 + a * 3) * 0.055 * tl + 0.012 * hash(i, 2), z - Math.sin(c * 6.283 + k * 2.0944) * 0.055])), col };
        } else {
            const P = pile(i); let x, z, y = 0; for (let k = 0; k < 24; k++) { [x, z] = P.at(6.2832 * frac(a + k * 0.37), Math.sqrt(frac(b + k * 0.29)) * P.R * 0.985); x += 0.12 * (hash(i, 15) - 0.5); z += 0.12 * (hash(i, 16) - 0.5); y = P.h(x, z); if (y > 0.012 && Math.hypot(x, z - 0.12) > 0.82) break; }
            // a few roll out over the paving and lie there
            if (hash(i, 14) < 0.03) { const [u, v] = P.at(6.2832 * a, P.R * (1.01 + 0.2 * b * b)); if (Math.hypot(u, v - 0.12) > 0.95) return (seats[i] = { c: lying([u, 0.009 + 0.004 * a, v], [0, 1, 0], c * 6.283, 0.06), col }); }
            const e = 0.05, nn = V.norm([(P.h(x - e, z) - P.h(x + e, z)) / (2 * e), 1, (P.h(x, z - e) - P.h(x, z + e)) / (2 * e)]), r = 0.056 + 0.018 * c, m = facing(nn, i);
            s = { c: lying([x, y + 0.012 + 0.6 * r * Math.sqrt(Math.max(0, 1 - m[1] * m[1])), z], m, c * 6.283, r), col };
        }
        return (seats[i] = s);
    }
    // both sides of each are drawn (it counts once): a heap full of holes would be no heap
    const put = (s, k) => s.color(k.col).look({ gloss: 0.14, single: 1 }).tri(k.c[0], k.c[1], k.c[2]).tri(k.c[0], k.c[2], k.c[1], 0, 0, 0, k.col.map((v) => v * 0.86));
    // what is under the visible ones: a coarse body in their colours, darker, that nobody counts
    const under = (s, xz, h, rings, segs, R, n) => { for (let j = 0; j < rings; j++) for (let i = 0; i < segs; i++) { const p = (a, b) => { const q = xz(((a + (b % 2) / 2) / segs) * 6.2832, (b / rings) * R); return [q[0], h(q[0], q[1]), q[1]]; }, A = p(i, j), B = p(i + 1, j), D = p(i, j + 1), E = p(i + 1, j + 1); if (Math.max(A[1], B[1], D[1], E[1]) < -0.02) continue; const col = COINS[(i * 3 + j * 2) % 5].map((v, k) => v * [0.66, 0.5, 0.42][k] * (0.86 + 0.28 * hash(i * 13 + j, n))); const up = (a, b, c, k) => { const m = V.cross(V.sub(b, a), V.sub(c, a)); return m[1] < 0 ? s.tri(a, c, b, 0, 0, 0, k) : s.tri(a, b, c, 0, 0, 0, k); }; if (j) up(A, B, E, col); up(A, E, D, col.map((v) => v * 0.93)); } };
    const mound = (n) => make('mound' + n, (s) => { const P = pile(n), h = (x, z) => { const y = P.h(x, z) * 0.97 - 0.06; return y < 0.004 ? -0.03 : y; }; s.look({}); under(s, P.at, h, 14, 34, P.R, 1); });
    function heap(F, N, { y = 0 } = {}) {
        N = Math.max(0, Math.round(N)); if (!N) return; const lo = Math.max(0, N - SKIN), up = (s, d = 0) => (y - d ? { s, M: T([0, y - d, 0]) } : s), j0 = Math.floor(lo / CHUNK);
        // the oldest go under before they stop being drawn: nothing on the surface ever blinks out
        for (let j = j0; (j + 1) * CHUNK <= N; j++) F.still.push(up(make('coins' + j, (s) => { for (let i = j * CHUNK; i < (j + 1) * CHUNK; i++) put(s, coin(i)); }), lo && j === j0 ? 0.14 * (lo / CHUNK - j) : 0));
        F.loose.within(T([0, y, 0]), (s) => { for (let i = Math.floor(N / CHUNK) * CHUNK; i < N; i++) put(s, coin(i)); });
        if (N > 1000) F.cast.push(up(mound(Math.round(N / 500) * 500)));
    }
    // the well full of it. The surface has its own seats: x, z and the way each one lies
    const W = Plaza.WELL, NW = 4800, ws = [];
    const swell = (x, z, k) => { const d = Math.hypot(x * 0.95, z), g = io((d - 0.55) / 1.1); return k * (-0.16 + 0.5 * g * (0.62 + 0.38 * Math.sin(Math.atan2(z, x) * 1 - 0.5)) + 0.05 * Math.sin(x * 5) * Math.sin(z * 4.3 + 1)) + 0.018 * Math.sin(x * 9 + z * 7); };
    function wellSeat(i, k) {
        const a = 6.2832 * frac(i * PHI), q = Math.sqrt((i + 0.5) / NW) * (W.r - 0.035), x = W.x + Math.cos(a) * q, z = W.z + Math.sin(a) * q, c = hash(i, 12), e = 0.05;
        const y = swell(x, z, k), m = facing(V.norm([(swell(x - e, z, k) - swell(x + e, z, k)) / (2 * e), 1, (swell(x, z - e, k) - swell(x, z + e, k)) / (2 * e)]), i), r = 0.056 + 0.018 * c;
        return { p: [x, y + 0.5 * r * Math.sqrt(Math.max(0, 1 - m[1] * m[1])), z], m, th: c * 6.283, r, col: tint(i) };
    }
    const inHer = (p) => Math.abs(p[0]) < 0.47 && Math.abs(p[2]) < 0.32;
    const wellCoins = (k) => (s) => { for (let i = 0; i < NW; i++) { const w = wellSeat(i, k); if (k > 0.5 && inHer(w.p)) continue; put(s, { c: lying(w.p, w.m, w.th, w.r), col: w.col }); } };
    const wellBody = (k) => (s) => { s.look({}); under(s, (a, r) => [W.x + Math.sin(a) * r, W.z + Math.cos(a) * r], (x, z) => swell(x, z, k) - 0.05, 11, 34, W.r - 0.004, 2); };
    function heapWell(F, N, level = null, { floor = Score.well(F.bar), hollow = 1, mix: u = 1 } = {}) {
        const L = level ?? floor + 0.62 * clamp(N / 30272), M = T([0, L, 0]);
        if (u >= 1) { const still = hollow === 0 || hollow === 1; if (still) F.still.push({ s: make('well' + hollow, wellCoins(hollow)), M }, { s: make('wellb' + hollow, wellBody(hollow)), M }); else F.loose.within(M, (s) => { wellCoins(hollow)(s); wellBody(hollow)(s); }); return; }
        if (u <= 0) { heap(F, N, { y: floor }); return; }
        // on the way: each one slides from its seat on the dune to one in the well, rolling
        const n = Math.min(N, NW), inside = (x, z) => Math.hypot(x - W.x, z - W.z) < W.r - 0.03, s = F.loose;
        for (let i = 0; i < n; i++) {
            const A = coin(N - n + i), w = wellSeat(i, hollow), a = Film.cen(A.c), b = [w.p[0], w.p[1] + L, w.p[2]], e = io(u * 1.7 - 0.7 * hash(i, 8)); if (hollow > 0.5 && inHer(w.p) && e > 0.85) continue; a[1] += inside(a[0], a[2]) ? floor : 0;
            const p = V.lerp(a, b, e), g = 4 * e * (1 - e); if (!inside(p[0], p[2])) p[1] = Math.max(p[1], 0.03 + 0.05 * hash(i, 9) * g);
            const m0 = V.norm(V.cross(V.sub(A.c[1], A.c[0]), V.sub(A.c[2], A.c[0]))), m = V.norm(V.add(V.lerp(m0, w.m, e), [g * 0.7 * Math.cos(i + e * 9), 0.1, g * 0.7 * Math.sin(i + e * 9)])); put(s, { c: lying(p, m, w.th + 5 * e, w.r), col: A.col });
        }
        if (u > 0.3) F.loose.within(T([0, mix(floor - 0.2, L, io((u - 0.3) / 0.7)), 0]), wellBody(hollow));
    }
    // a low run of triangles over the ground: they roll and skip, none higher than a shoe
    const lengths = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + V.len(V.sub(P[i], P[i - 1]))); return L; };
    function stream(out, t, { path, n = 260, speed = 2.4, width = 0.42, height = 0.1, head = 1, tail = 0, size = 1, seed = 0 } = {}) {
        const K = path.map((p, i) => [i / (path.length - 1), p]), P = Array.from({ length: 41 }, (_, i) => Film.path(K, i / 40)), L = lengths(P), tot = L[40];
        for (let i = 0; i < n; i++) {
            const v = speed * (0.82 + 0.36 * hash(i + seed, 1)), s0 = (t * v) / tot + frac(i * PHI + seed * 0.13), u = frac(s0), turn = Math.floor(s0); if (u > head || u < tail) continue;
            let j = 1; while (j < 40 && L[j] < u * tot) j++; const c = V.lerp(P[j - 1], P[j], (u * tot - L[j - 1]) / (L[j] - L[j - 1] || 1)), d = V.norm(V.sub(P[j], P[j - 1])), side = V.norm(V.cross([0, 1, 0], d));
            const q = i * 7 + turn, w = (hash(q, 3) + hash(q, 4) - 1) * width, hop = Math.abs(Math.sin(u * tot * (2.6 + hash(i, 5)) + i)) * height * hash(q, 6), r = (0.052 + 0.02 * hash(i, 7)) * size, ends = Math.min(1, u * 14, (1 - u) * 14);
            const p = V.add(c, V.add(V.mul(side, w), [0, r * 0.55 + hop * ends, 0])), roll = u * tot * 5.5 + i * 2.1; let m = V.norm(V.add(V.mul(d, Math.sin(roll)), V.add([0, Math.abs(Math.cos(roll)) + 0.12, 0], V.mul(side, 0.5 * (hash(i, 9) - 0.5))))); if (V.dot(m, KEY) < 0) m = V.mul(m, -1);
            put(out, { c: lying(p, m, i + roll * 0.4, r), col: tint(i) });
        }
        return out;
    }

    // ── the well ───────────────────────────────────────────────────────────────────────────
    // A round shaft of stone courses. The lamp is low, so the rim throws its shade down the wall
    // and over the floor: a hard edge that climbs as she sinks. All of it follows the light of
    // the hour. (The engine shades the floor under Tris and the case; the rim's shade is laid
    // over that, or it would count twice.)
    const cutAway = (T0, B) => { // the part of a polygon outside a convex one
        const out = []; let rest = T0;
        for (let i = 0; i < B.length && rest.length > 2; i++) {
            const a = B[i], b = B[(i + 1) % B.length], f = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), I = [], O = [];
            for (let j = 0; j < rest.length; j++) { const p = rest[j], q = rest[(j + 1) % rest.length], fp = f(p), fq = f(q); (fp >= 0 ? I : O).push(p); if (fp >= 0 !== fq >= 0) { const u = fp / (fp - fq), x = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; I.push(x); O.push(x); } }
            if (O.length > 2) out.push(O); rest = I;
        }
        return { out, inside: rest };
    };
    const circle = (x, z, r, n = 56) => Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * 6.28318) * r, z + Math.sin((i / n) * 6.28318) * r]);
    let slabs = null; const paving = () => { if (slabs) return slabs; slabs = []; const g = Plaza.ground(); for (let i = 0; i < g.n; i++) { const c = g.corners(i); if (Math.max(c[0][1], c[1][1], c[2][1]) < -0.01) continue; const q = g.centre(i); if (Math.hypot(q[0] - W.x, q[2] - W.z) < W.r + 1.1) { const p = c.map((v) => [v[0], v[2]]), o = (p[1][0] - p[0][0]) * (p[2][1] - p[0][1]) - (p[1][1] - p[0][1]) * (p[2][0] - p[0][0]) > 0; slabs.push([o ? p : p.reverse(), Film.colorOf(g, i)]); } } return slabs; };
    function well(F, y) {
        if (y > -0.004) return; F.hole = [W.x, W.z, W.r, y];
        const st = { ...Look.at(F.bar), ...F.style }, kd = V.norm(st.keyDir), sh = st.shadow, k = [kd[0] / kd[1], kd[2] / kd[1]], k2 = k[0] * k[0] + k[1] * k[1], s = F.loose, dark = (c) => c.map((v, i) => v * sh[i]); s.look({});
        const disc = circle(W.x, W.z, W.r * 1.004), lit = circle(W.x - k[0] * -y * 1, W.z - k[1] * -y * 1, W.r), fy = y + 0.008;
        // the lit part of the floor is the rim's own circle, slid along the light
        for (const [p, col] of paving()) { const { inside } = cutAway(p, disc); if (inside.length < 3) continue; for (const q of cutAway(inside, lit).out) for (let i = 1; i + 1 < q.length; i++) s.tri([q[0][0], fy, q[0][1]], [q[i + 1][0], fy, q[i + 1][1]], [q[i][0], fy, q[i][1]], 0, 0, 0, dark(col)); }
        const N = 72, H = 0.25, STONE = [C.stone, '#e9d3aa', C.stone2, '#e6cda0'].map(rgb), edge = (a) => { const c = Math.cos(a) * W.r, d = Math.sin(a) * W.r, m = c * k[0] + d * k[1]; return m < 0 ? (-2 * m) / k2 : 0; };
        for (let i = 0; i < N; i++) {
            const a0 = (i / N) * 6.28318, a1 = ((i + 1) / N) * 6.28318, P = (a, h) => [W.x + Math.cos(a) * W.r, -h, W.z + Math.sin(a) * W.r], e0 = edge(a0), e1 = edge(a1), D = -y + 0.02;
            for (let c = 0; c * H < D; c++) {
                const t0 = c * H, t1 = Math.min(D, t0 + H), b = Math.floor((i + (c % 2) * 2) / 4) % (N / 4), col = STONE[Math.floor(hash(b, c) * 4)].map((v) => v * (0.95 + 0.07 * hash(b, c + 9))), q = (h0, h1, h2, h3, cc) => { if (h2 - h0 > 1e-5 || h3 - h1 > 1e-5) s.quad(P(a1, h1), P(a0, h0), P(a0, h2), P(a1, h3), 0, 0, 0, 0, cc); };
                const u0 = clamp(e0, t0, t1), u1 = clamp(e1, t0, t1); q(t0, t0, u0, u1, col); q(u0, u1, t1, t1, dark(col));
            }
        }
        // a kerb: the edge of the paving, a finger thick, so the hole reads as cut in stone
        for (let i = 0; i < N; i++) { const a0 = (i / N) * 6.28318, a1 = ((i + 1) / N) * 6.28318, P = (a, r, h) => [W.x + Math.cos(a) * r, h, W.z + Math.sin(a) * r], r1 = W.r + 0.075; s.color(Math.floor(i / 4) % 2 ? C.cream : '#f0dfbb').quad(P(a1, W.r, 0.009), P(a1, r1, 0.009), P(a0, r1, 0.009), P(a0, W.r, 0.009), 0, 0, 0, 0); }
    }

    // ── her name ───────────────────────────────────────────────────────────────────────────
    const WORD = 'TRIS', TW = (w) => EarlyCG.textWidth(w, 1.75), OFF = [0, 1, 2, 3].map((i) => -TW(WORD) / 2 + TW(WORD.slice(0, i + 1)) - TW(WORD[i]) + TW(WORD[i]) / 2);
    const letterMesh = (i) => make('letter' + i, (s) => {
        // the back is a brighter gold than the sides: the lamp never reaches it, and somebody will look
        s.all(Plaza.nameText(WORD[i])); const g = rgb('#ffcf6e'); for (let v = 0; v < s.n * 3; v++) { const o = v * EarlyCG.ST, b = s.d[o + 5] < -0.7; s.d[o + 9] = 1; s.d[o + 10] = b ? 0.3 : 0.72; if (b) for (let k = 0; k < 3; k++) s.d[o + 6 + k] = g[k]; }
    });
    const letter = (i, M) => ({ s: letterMesh(i), M });
    // as the score has it: each lands on its beat from bar 68, each lets go on its beat from 97
    const nameAt = (bar) => ({ drop: [0, 1, 2, 3].map((i) => { const a = 68 + i / 4, b = 97 + i / 4; return bar < a ? clamp((bar - a + 0.24) / 0.24) : bar < b ? 1 : 1 + clamp((bar - b) / 0.36); }), dy: [0, 1, 2, 3].map((i) => { const u = bar - 68 - i / 4; return u > 0 && u < 0.9 ? 0.16 * Math.exp(-6 * u) * Math.sin(u * 22) : 0; }) });
    const some = (i, n) => (n >= Plaza.NAME[i] ? letterMesh(i) : make('letter' + i + '/' + n, (s) => { for (let j = 0; j < n; j++) s.take(letterMesh(i), j); }));
    function name(F, { n = null, drop, turn, dy, p = Plaza.SIGN, level = 0 } = {}) {
        let left = n ?? 1e9; const each = Plaza.NAME.map((c) => { const k = clamp(left, 0, c); left -= k; return k; });
        const A = nameAt(F.bar), d = drop ?? (n === null ? A.drop : [1, 1, 1, 1]), h = dy ?? A.dy, t = F.bar - 69, yaw = turn ?? 0.12 + 0.6 * Math.sin(Math.max(0, t) * 0.42) * io(t / 3), M = frame([p[0], p[1] + 0.05 * Math.sin(F.beat * 0.72), p[2]], [-0.1, yaw, 0]);
        for (let i = 0; i < 4; i++) {
            const u = d[i]; if (u <= 0 || u >= 2 || !each[i]) continue; const letter = (i, M) => ({ s: some(i, each[i]), M }); const L = mm(M, T([OFF[i], 0, 0]));
            if (u <= 1) { const e = 1 - u * u; F.still.push(letter(i, mm(T([0, 6.5 * e + (h[i] ?? 0), 0]), mm(L, frame([0, 0, 0], [0.5 * e, 0, (i % 2 ? 0.35 : -0.35) * e]))))); continue; }
            // let go: it nods, leans out and goes into the well feet first, behind her or at her
            // left, never on her; the floor of the well closes over it
            const v = u - 1, w = v < 0.16 ? 0 : (v - 0.16) / 0.84, c = mp(L, [0, 0.87, 0]), to = [[0.55, -1.12, 0.1], [1.6, 0.62, -0.35], [1.02, -0.92, 0.5], [1.5, -0.55, 0.3]][i], q = [mix(c[0], to[0], io(w * 1.12)), c[1] + 0.12 * Math.sin(Math.PI * clamp(v / 0.32)) + (level - 1 - c[1]) * w * w, mix(c[2], to[1], io(w * 1.12))], n = Math.sin(Math.PI * w);
            F.cast.push(letter(i, mm(frame(q, [-0.1 * (1 - w) + 0.5 * n, mix(yaw, to[2], io(w * 1.2)), (i % 2 ? -1 : 1) * (0.42 * n + 0.1 * Math.sin(v * 20) * (1 - v))]), T([0, -0.87, 0]))));
        }
    }

    // ── small things ───────────────────────────────────────────────────────────────────────
    const bench = (F, { M } = {}) => F.cast.push(M ? { s: Plaza.bench(), M: mm(M, T([-Plaza.BENCH[0], 0, -Plaza.BENCH[2]])) } : Plaza.bench());
    // the stone table, turned: its rings are on the side only a dog, or we, ever see
    const TABLE = 1.5, tableMesh = () => make('table', (s) => {
        const pr = [[0, -0.2], [0.13, -0.2], [0.2, -0.17], [0.24, -0.1], [0.24, -0.02], [0.4, -0.02], [0.44, -0.07], [0.54, -0.07], [0.58, -0.02], [0.78, -0.02], [0.82, -0.075], [0.94, -0.075], [0.98, -0.02], [1.16, -0.02], [1.2, -0.055], [1.3, -0.055], [1.34, 0], [1.42, 0], [1.49, 0.035], [TABLE, 0.08], [1.46, 0.13], [1.4, 0.15], [1.18, 0.15], [1.06, 0.15], [0.34, 0.15], [0, 0.15]], a = C.stone2, b = C.stone, c = C.rose, d = C.cream;
        s.color(C.stone).look({ smooth: 1, gloss: 0.12 }).lathe(pr, 60, { colors: [d, d, c, c, a, b, d, b, a, b, c, b, a, b, d, b, a, a, b, b, b, d, c, d, b] });
    });
    const table = (F, { p = [0, 0, 0], yaw = 0, top = 1.76, M } = {}) => F.cast.push({ s: tableMesh(), M: M ?? frame([p[0], p[1] + top, p[2]], [0, yaw, 0]) });
    // a pole between two points: twelve triangles
    const pole = (F, a, b, { r = 0.035, col = '#8a5a3c' } = {}) => { const y = V.norm(V.sub(b, a)), x = V.norm(V.cross(Math.abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], y)); F.people.color(col).look({}).within(basis(x, y, V.cross(x, y), V.lerp(a, b, 0.5)), (s) => s.box(r * 2, V.len(V.sub(b, a)), r * 2)); };
    // the lamplighter's light: a pole along +y held 0.3 m from its foot at the origin of M, the lamp on top
    const lanternMesh = () => make('lantern', (s) => { s.color('#8a5a3c').look({}).at([0, 0.35, 0], [0, 0, 0], () => s.box(0.03, 1.3, 0.03)); s.color(C.lamp).look({ glow: 0.85 }).at([0, 1.02, 0], [0, 0, 0], () => s.lathe([[0.07, 0], [0.12, 0.1], [0.11, 0.24], [0.06, 0.3]], 6)); s.color(C.iron).look({}).at([0, 1.02, 0], [0, 0, 0], () => s.lathe([[0, -0.03], [0.08, 0]], 6).lathe([[0.1, 0.3], [0, 0.42]], 6)); });
    const lantern = (F, M) => F.cast.push({ s: lanternMesh(), M });
    // a coil of rope, all light: loops hanging from the origin of M, along its −y; tail: a point
    // of the world the loose end goes to
    function coil(F, { M = T([-5.6, 0.42, 2.7]), r = 0.24, turns = 6, tail = null, col = '#ffe2a0', flat = false, width = 2 } = {}) {
        let last = null; const n = 18;
        for (let k = 0; k < turns; k++) { const q = r * (1 + 0.05 * Math.sin(k * 2.4)), z = (k - (turns - 1) / 2) * 0.026, pts = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * 6.28318, sx = Math.sin(a) * q * 0.62, sy = -q * (1 - Math.cos(a)) * 1.05; return mp(M, flat ? [Math.sin(a) * q * (0.75 + 0.06 * k), 0.012 + 0.012 * k, Math.cos(a) * q * (0.75 + 0.06 * k)] : [sx, sy, z + 0.026 * (i / n)]); }); F.lines.path(pts, k % 2 ? '#f0c878' : col, width); last = pts[n]; }
        if (tail) Gang.rope(F.lines, last, tail, { sag: 0.12, col, width });
    }
    return { arcade, arcadeAt, balls, hill, windows, windowAt, LIT: Plaza.LIT, house, skyline, slope, overHill, case: theCase, caseM, caseIn, caseFrame: caseIn, hook, heap, coin, heapWell, stream, well, name, nameAt, letter, bench, table, TABLE, pole, lantern, coil, rope: coil };
})();
