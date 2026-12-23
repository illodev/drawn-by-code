// 10 · HAUL 3: THE HORIZON (bars 61 to 69, refrain 3). Nobody has a hand left but Quoin, and
// what is still for sale is the distance itself. Fourteen of them pull the skyline off its place
// by a rope: it comes with them behind a fountain that stands still, it turns the corner as thin
// as a line, and she has it like a string of pasta, down into the case, and the rope after it.
// Then she is finished: chrome to the chin, her name overhead, and everybody else flat as paper.
// EVERY BEAT IS A TUG: shoulders first, then the ropes, and a frame later the houses, one after
// another like the trucks of a train, two thirds of the way in four frames. Two heaves close, a
// third and a breath with the skyline in the picture and untouched, and on 1 of 62 it jumps.
// Up to bar 66 clock, places and feet are Haul's; from there the way is this file's own, a little
// wider, so that they come back to us round the heap and not through the case.
Film.segment({
    id: 's10', from: 61, to: 69,
    shots: [[61, 'One pair of hands on the rope'], [61.5, 'The skyline jumps'], [63, 'The distance comes with them'], [66, 'The town turns the corner'], [67, 'She is finished, and the crowd goes flat']],
    setup() {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, path, seg, E } = Film, Q = Math.PI / 2, TAU = Math.PI * 2;
        const near = (a, b) => { let d = b - a; return d - TAU * Math.round(d / TAU); };
        const NAMES = ['quoin', 'shim', 'plinth', 'lug', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap', 'taper'];
        const OFF = Object.fromEntries(NAMES.map((n) => [n, Haul.of(3).crew[n]])), ROW = ['quoin', ...Score.ROW], Y = 0.6; // Y: how high the rope runs

        // ── the way: the lane, round to the left behind the heap ──
        const BEND = 7.6, R = 2.3, HALF = Math.PI * R;
        function track(s) { const x = -3 + s, w = x - BEND; if (w <= 0) return [x, 2.7, Q]; if (w < HALF) { const a = w / R; return [BEND + R * Math.sin(a), 2.7 - R + R * Math.cos(a), Q + a]; } return [BEND - (w - HALF), 2.7 - 2 * R, 3 * Q]; }
        const RUN = [[66, 22.4], [66.25, 23.4], [66.5, 24.1], [66.75, 24.5], [67, 24.7], [67.25, 24.8]], ran = (b) => (b < 66 ? Haul.ran(b) : path(RUN, b));
        const body = (b, [m, o]) => { if (b < 66) return Haul.body(3, b, [m, o]); const [x, z, a] = track(ran(b) - m); return [x - Math.cos(a) * o, z + Math.sin(a) * o, a]; };

        // ── the skyline: how far to the right a thing at depth z has gone ──
        // in the frieze the town runs a little later than the rope would have it: the end of it
        // comes through behind the last of them, on the end of the rope
        const LATE = -7.4, gone = (b, z) => Haul.horizon(b, z) + (b >= 63 ? LATE * ((48.7 - z) / 63.7) : 0);
        // the two houses that are tied: [house, where the knot is on its front, from the middle of
        // its foot, how many metres behind Quoin the rope goes up to it]
        const TIED = [[2, [-0.95, 2.66, 1.52], 3.53], [0, [-1.1, 3.02, 1.52], 10.35]];
        // house k at bar b: the jerk goes along the town a house at a time, and each rocks on its foot
        const JERK = [[62, 0.1], [62.25, 0.045], [62.5, 0.05], [62.75, 0.055]];
        function houseAt(k, b) {
            const h = Plaza.HOUSES[k], late = Math.abs(h[0] + 3.1) * (b < 63 ? 0.0062 : 0.0036), c = b < 63 ? b - late : Math.max(63, b - late), g = b < 63 ? gone(c, h[2]) : gone(c, -15) * ((48.7 - h[2]) / 63.7);
            let rock = 0; const kick = (t, a) => { const v = (c - 1 / 43 - t) * 4; if (v > 0 && v < 3) rock += a * Math.exp(-v * 2.6) * Math.sin(v * 9.5 + 0.5); };
            if (b < 63) JERK.forEach(([t, a]) => kick(t, a)); else { const n = Math.floor((c - 63) * 4); for (let i = Math.max(0, n - 2); i <= n; i++) kick(63 + i / 4, 0.05); }
            rock *= 0.8 + 0.4 * Film.hash(k, 9); return frame([h[0] + g, h[1] + Math.abs(rock) * 0.9, h[2]], [0, 0, rock]);
        }
        // the hill under them, its left end drawn in: behind the last house there is nothing. The
        // mountains go before the houses do, for the same reason
        const land = Film.memo('s10land', (o) => { const L = Plaza.land(); o.look({}); for (let i = 0; i < L.n; i++) { const c = L.corners(i).map(([x, y, z]) => [x < -12.6 ? -12.6 + (x + 12.6) * 0.18 : x, y, z]); o.color(Film.colorOf(L, i)).tri(c[0], c[1], c[2]); } });

        // ── bars 66 to 67: two tugs swing the hill edge on, a door shut in our face; it is a line
        // for more than a beat, and then the line goes into the case ──
        const EYE = (b) => [mix(-1.75, -1.5, b - 66), 1.34, mix(4.1, 3.95, b - 66)], FOOT = [6.1, 1.75, 0.15], TALL = 3.4, MOUTH = [1.42, 0.5, -0.35];
        const come = (v) => 1 - (1 - clamp(v)) ** 2.7;
        function swing(b) {
            // it hangs by its left end, where the rope is: that end is what comes, and the rest behind it
            const c = b - 1 / 43, u = come((c - 66) * 4), v = come((c - 66.25) * 4.4), I = EYE(b), k = mix(mix(1, 0.86, u), TALL / 8.6, v), end = V.lerp(V.lerp([gone(66, -17) - 13.2, 0, -17], [5.2, 0.6, -8.2], u), FOOT, v);
            const edge = Math.atan2(I[2] - end[2], end[0] - I[0]), open = edge * (1 - 0.3 * u) * (1 - v), yaw = edge - open;
            return { p: [end[0] + 13.2 * k * Math.cos(yaw), end[1], end[2] - 13.2 * k * Math.sin(yaw)], end, yaw, open, flat: 1, k };
        }
        // shut with a bang it rings like the string it has become
        const ring = (b, y) => 0.16 * Math.sin(Math.PI * y) * Math.exp(-(b - 66.42) * 8) * Math.sin((b - 66.42) * 75) * (b > 66.42 ? 1 : 0);
        // the string: from the top of the line to its foot, in an arc into the case; after the town
        // comes the rope, by the way they ran, up to Quoin's fist
        const poly = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + V.len(V.sub(P[i], P[i - 1]))); return { P, L, len: L.at(-1), at: (d) => { d = clamp(d, 0, L.at(-1)); let i = 0; while (i + 2 < P.length && L[i + 1] < d) i++; return V.lerp(P[i], P[i + 1], (d - L[i]) / (L[i + 1] - L[i] || 1)); } }; };
        const ARC = (() => { const K = [[0, FOOT], [0.16, [5.5, 1.4, 0.1]], [0.5, [3.5, 2.1, -0.1]], [0.8, [1.9, 1.9, -0.3]], [1, MOUTH]]; return Array.from({ length: 33 }, (_, i) => path(K, i / 32)); })();
        const BANDS = ['#ff6a3c', '#c24a34', '#f4e6c8', '#ffd27a', '#f4e6c8', '#dfa653', '#7d4f73', '#ffd27a', '#7d4f73', '#c24a34', '#ffd27a', '#c24a34', '#ff6a3c', '#f4e6c8', '#ffd27a', '#dfa653', '#4c3f6b', '#dfa653', '#ff6a3c', '#f4e6c8', '#7d4f73', '#ffd27a', '#c24a34', '#ff6a3c'];
        // metres of string that have gone down by bar b. The town is gone at 66.9, as the score says
        const LINE = TALL + poly(ARC).len, down = (b) => { const u = clamp((b - 66.75) / 0.17); return b < 66.92 ? LINE * u ** 2.2 : LINE + (b - 66.92) * LINE * 2.2 / 0.17; };
        // the rope at bar b: from Quoin's fists back to the last of them
        const ropeAt = (b, s) => { const [x, z] = body(b, [s, 0]); return [x, Y, z]; };

        // ── how they pull ──
        const HARD = { brow: 0.95, mouth: -0.95, lid: 0.55 }, WOW = { brow: 0.3, mouth: -0.1, lid: 1.15, open: 0.9, browLift: 1.5 }, GLAD = { brow: 0.2, mouth: 0.8, lid: 1, open: 0.25, browLift: 0.5 };
        const face = (P, o, u) => { for (const k in o) P[k] = mix(P[k] ?? 0, o[k], u); return P; };
        function puller(n, b, beat, { twist = 0, to = null } = {}) {
            const k = ROW.indexOf(n), o = OFF[n], B = body(b, o), h = Film.hash(k, 7), S = Folk.SPEC[n];
            // a tug on every beat, from Quoin backwards: down and forward in three frames, then back
            // to where the rope lets them. On 4 of 61 nobody breathes
            const lag = 0.012 * o[2] * (b < 62 ? 1 : 0.35), t = b - 61 - lag, i = Math.floor(t * 4), v = t * 4 - i, still = b < 62 && i === 3, lurch = t < 0 ? 0 : E.out(v / 0.3) * (1 - E.io((v - 0.4) / 0.6)), tug = still ? 0.75 - 0.6 * E.io(v / 0.7) : lurch * (b < 62 ? [0.6, 0.95, 1.2][i] ?? 1.2 : i === 4 ? 1.5 : 0.85 + 0.3 * h), hard = b < 62 ? mix(0.9, 1.5, Math.min(1.1, tug)) : mix(1.05, 1.35, tug) * mix(1, 0.8, seg(b, 62.1, 62.3) * (1 - seg(b, 62.4, 62.6)));
            let P;
            if (n === 'quoin') {
                const a = ropeAt(b, 1.4), c = ropeAt(b, -0.9); P = Gang.pull(n, { rope: [a, c], p: [B[0], 0, B[1]], side: -1, beat, k: 0, h: 0.35, hard, s: Haul.walked(3, b) * 0.56, twist: 0.7 }); o.side = Math.hypot(P.p[0] - B[0], P.p[2] - B[1]);
            } else P = Gang.loop(n, { p: [B[0], 0, B[1]], yaw: B[2], beat, k, h: 0.35, hard, s: Haul.walked(3, b) * 0.56 });
            const q = P.p; if (b < 66) { Haul.walk(P, 3, b, { off: n === 'quoin' ? [o[0], o[1] - 0 + (q[2] - B[1])] : o, k: o[2], bend: 0 }); }
            else { Folk.walk(P, ran(b) - o[0], { swing: 0 }); P.p = [q[0], 0, q[2]]; P.yaw = B[2]; }
            P.tilt = [P.tilt[0], P.tilt[1] - twist, P.tilt[2]];
            if (b < 62) {
                // the shoes: heels in, one slips back on every beat and is put where it was
                for (const [key, d] of [['R', 0], ['L', 1]]) { const f = P.feet[key], on = !still && t > 0 && i % 2 === (d + k) % 2, w = on ? E.bump(clamp((v - 0.3) / 0.6)) : 0, back = on ? E.out(clamp(v / 0.25)) * (1 - E.io((v - 0.45) / 0.4)) : 0; f.p = [f.p[0], f.p[1] + 0.1 * w, f.p[2] + (key === 'R' ? 0.1 : -0.16) - 0.26 * back]; f.pitch = 0.55 * back + 0.1; f.p[1] = Math.max(f.p[1], Folk.onToe(f.pitch, S.shoeScale ?? 1)); }
                P.p[0] += 0.15 * tug; P.y -= 0.13 * tug * S.hip / 0.5; P.squash = (P.squash ?? 1) * (1 - 0.08 * tug); P.tilt[2] += 0.012 * Math.sin(beat * 24 + k) * tug;
                face(P, HARD, clamp(t * 6)); if (still) { P.lid = 1; P.y += 0.03 * E.io(v * 2); P.look = [P.look[0] + 0.7 * (h > 0.5 ? 1 : -1) * E.io(v * 3), 0.2]; }
            } else {
                // at a run the tug is in the body and never in the shoes
                const d = 0.17 * tug - 0.05; P.p = [P.p[0] + Math.sin(P.yaw) * d, P.p[1], P.p[2] + Math.cos(P.yaw) * d]; for (const f of ['R', 'L']) if (P.feet[f].p) P.feet[f] = { ...P.feet[f], p: [P.feet[f].p[0], P.feet[f].p[1], P.feet[f].p[2] - d] };
                P.y -= 0.05 * tug * S.hip / 0.5; P.squash = (P.squash ?? 1) * (1 - 0.045 * tug);
                const w = seg(b, 62.0, 62.05) * (1 - seg(b, 62.45, 62.7)), g = seg(b, 62.5, 62.9); face(P, HARD, 1 - Math.max(w, g)); face(P, WOW, w); face(P, h > 0.35 ? GLAD : { ...HARD, lid: 0.9, brow: 0.5 }, g * (1 - w));
                if (b < 62.75) P.look = [mix(P.look[0], -0.9, w), 0.5 * w]; else if (n !== 'quoin') P.look = [-0.35 + 0.5 * h, 0.1];
            }
            if (to) Gang.noose(P, to, { q: Score.folk(n, Score.T(b)).body ?? 1 }); return P;
        }

        // ── bar 67: to their places in the ring, and one turn on the spot ──
        // (two of the porters stand further in than their marks, whole in the picture, and Lug further
        // out: s11 has the same three places in its PORTERS)
        const M69 = { ...Marks.at(69), ...Object.fromEntries([['shim', -3.78, -1.75], ['plinth', -2.82, -1.0], ['lug', -5.0, 0.3]].map(([n, x, z]) => [n, Marks.face(x, z)])) }, flat = (p) => [p[0], p[2]], S67 = Object.fromEntries(NAMES.map((n) => { const [x, z] = body(66.99, [OFF[n][0] + 0.3, OFF[n][1]]); return [n, n === 'taper' ? [1.2, 6.6] : [x, z]]; }));
        const VIA = {
            quoin: [[67.16, -0.8, -0.95], [67.38, -2.6, -0.72], [67.58, -4.2, 0.6]], shim: [[67.12, 0.3, -1.6], [67.25, -0.7, -0.95], [67.55, -2.4, -1.05]], plinth: [[67.2, 0.3, -1.7], [67.36, -0.8, -0.95], [67.62, -2.0, -0.95]], lug: [[67.3, 0.2, -1.6], [67.45, -0.8, -0.95], [67.65, -2.7, -0.3]],
            taper: [[67.4, -1.6, 6.0], [67.66, -3.1, 4.4]],
        };
        function way(K, y0, y1) {
            const P = K.map(([b, x, z]) => [b, [x, 0, z]]), a = K[0][0], z = K.at(-1)[0], N = 120, M = [0]; let q = path(P, a);
            for (let i = 1; i <= N; i++) { const r = path(P, a + ((z - a) * i) / N); M.push(M[i - 1] + V.len(V.sub(r, q))); q = r; }
            return (b) => { const u = clamp((b - a) / (z - a)), x = u * N, i = Math.min(N - 1, Math.floor(x)), m = mix(M[i], M[i + 1], x - i), e = 0.02, d = V.sub(path(P, Math.min(z, b + e)), path(P, Math.max(a, b - e))), v = V.len(d) / (2 * e), w = E.io(v / 1.4), y = y0 + near(y0, y1) * E.io(u), h = Math.atan2(d[0], d[2]); return { p: path(P, clamp(b, a, z)), yaw: y + near(y, h) * (v < 1e-4 ? 0 : w), m, v }; };
        }
        const RING = Object.fromEntries(NAMES.map((n, i) => [n, way([[67, ...S67[n]], ...(VIA[n] ?? []), [67.86 + 0.006 * i, ...flat(M69[n].p)]], body(67, OFF[n])[2], M69[n].yaw)]));
        // how far somebody running away from the lens turns his chest back to it
        const toLens = ([x, z, a], I) => { const d = near(a, Math.atan2(I[0] - x, I[2] - z)); return -Math.sign(d) * clamp(Math.abs(d) - 0.75, 0, 1.45); };
        return { M69, toLens, NAMES, OFF, ROW, body, ran, gone, TIED, houseAt, land, come, swing, ring, poly, EYE, ARC, BANDS, LINE, down, ropeAt, puller, face, RING, TALL, FOOT, WOW, GLAD, Y, near };
    },
    draw(F, S) {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, path, E } = Film, CUT = [61, 61.5, 63, 66, 67, 69.1], b = clamp(F.bar, CUT[F.i], CUT[F.i + 1] - 1e-6), PI = Math.PI;
        F.style = Haul.style(3, b); F.cam = Haul.cam(3, b);
        if (F.i === 0) F.cam = { eye: [mix(-0.4, -0.5, b - 61), 0.18, mix(5.3, 5.15, b - 61)], at: [-4.55, 1.14, 2.55], fov: 0.84 };
        if (F.i === 1) F.cam = { eye: [-2.5, 1.9, 10.4], at: [-2.5, 2.95, -8], fov: 0.9 }; // screwed down: what moves is the town
        if (F.i === 3) F.cam = { eye: S.EYE(b), at: [mix(2.05, 2.25, b - 66), 1.95, -0.62], fov: 0.84 };
        // the bench stands on the lane: it is out of the way until they have gone by
        Marks.town(F, { skip: [...(b < 66.9 ? ['hill'] : []), ...(b < 67 ? ['bench'] : [])] });

        // ── the skyline ──
        const cord = (pts, w = 4) => { F.lines.path(pts.map((p) => V.add(p, V.mul(V.norm(V.sub(p, F.cam.eye)), 0.03))), '#8a4a4e', w + 1.6); F.lines.path(pts, '#ffe2a0', w); };
        const knots = [];
        if (b < 66) {
            Plaza.HOUSES.forEach((_, k) => F.still.push(Props.house(k, S.houseAt(k, b), { q: 0 })));
            F.still.push({ s: S.land, M: frame([S.gone(b, -15) * (b < 63 ? 1 : 1.03), 0, 0]) }, { s: Plaza.far(b < 63 ? 1 : 0), M: frame([b < 63 ? S.gone(b, -62) : S.gone(b, -62) + 7.6, 0, 0]) });
            // one turn of rope round the house, under its windows, and a knot that can be seen
            for (const [k, q, s] of F.i === 1 ? S.TIED.slice(0, 1) : S.TIED) {
                const M = S.houseAt(k, b), w = Plaza.HOUSES[k][3] / 2, on = (x, y) => mp(M, [x, y, q[2]]); knots.push({ at: on(q[0], q[1]), s });
                cord([mp(M, [-w, q[1] + 0.03, 0]), on(-w - 0.02, q[1] + 0.02), on(q[0], q[1]), on(w + 0.02, q[1] + 0.03), mp(M, [w, q[1] + 0.03, 0])], 3.4);
                for (const d of [-1, 1]) cord([[0, 0], [0.2, 0.17], [0.36, 0.12], [0.33, -0.06], [0, 0], [0.13, -0.32]].map(([x, y]) => on(q[0] + d * x, q[1] + y)), 3.4);
            }
        } else if (b < 66.92) {
            const W = S.swing(b); if (W.open > 0.008) Props.hill(F, { ...W, land: false });
            // edge on it has no thickness: what is left of it is drawn as the line it is
            if (b >= 66.3 && W.open < 0.03) {
                const d = S.down(b), A = S.poly([[S.FOOT[0], S.FOOT[1] + S.TALL, S.FOOT[2]], ...S.ARC]), n = 72, w = d > 0 ? null : W, u = 1 - W.open / 0.03;
                for (let i = 0; i < n; i++) { const a = d + (S.TALL * i) / n, c = d + (S.TALL * (i + 1)) / n; if (a >= A.len) break; let p = A.at(a), q = A.at(Math.min(c, A.len)); p[0] += S.ring(b, i / n) * (w ? 1 : 0); q[0] += S.ring(b, (i + 1) / n) * (w ? 1 : 0); if (w) { const f = (r) => [w.end[0] + r[0] - S.FOOT[0], w.end[1] + (r[1] - S.FOOT[1]) * (w.k * 8.6) / S.TALL, w.end[2]]; p = f(p); q = f(q); } F.lines.line(p, q, S.BANDS[Math.floor(i / 3) % S.BANDS.length], 1 + 8 * u); }
            }
        }

        // ── the rope and the fourteen ──
        const people = {};
        if (b < 67) {
            // metres of it that have gone into the case after the town: it leaves Quoin's fists first
            const eaten = Math.max(0, S.down(b) - S.LINE), sc = (q) => Haul.screen(F.cam, q), END = S.ropeAt(b, 10.35); let tail = [];
            // from a waist to a house: up in front of her, over the cornice, and all of it one straight
            // line for the lens. Taut on the beat; then the town has come and it hangs until the next
            const v = b < 62 ? 0 : (b * 4 - 1 / 11) % 1, slack = b < 61.5 ? 0 : b < 61.98 ? 0.35 * (1 - E.out((b - 61.5) / 0.03)) + 0.3 * E.bump((b - 61.62) / 0.36) : (b < 62.25 ? 1 : 0.5) * E.out(v / 0.4) * (1 - E.io((v - 0.45) / 0.55));
            const up = (A, H) => {
                const a = sc(A); let h = sc(H); const put = (y, z) => { const c = [0, y, z]; for (let i = 0; i < 2; i++) { const p = sc(c), q = sc([c[0] + 1, y, z]), x = a[0] + ((h[0] - a[0]) * (p[1] - a[1])) / (h[1] - a[1]); c[0] += (x - p[0]) / (q[0] - p[0]); } return c; };
                const c = put(4.06, -8.25), out = []; let K = [A, c, H];
                if (F.i === 2) { // while the tower hides the house it only goes over the wall, at the tower's corner or straight up
                    const x = Math.min(-4.78, -1.2 + (A[0] + 1.2) * 56.95 / 46); if (c[0] < x) { c[0] = x; h = sc(c); H = [x, 4.05, -8.6]; } K = [A, put(2.75, 1.0), c, H];
                }
               
                for (let j = 0; j + 1 < K.length; j++) for (let i = 0; i < 8; i++) { const u = i / 8, p = V.lerp(K[j], K[j + 1], u); p[1] -= slack * (j >= (F.i === 2 ? 2 : 1) ? 0.25 : 0.9) * Math.sin(PI * (F.i === 2 && j < 2 ? (j + u) / 2 : u)); out.push(p); } out.push(H); return out;
            };
            if (b < 66) { for (const k of knots) { const L = up(S.ropeAt(b, k.s), k.at); if (k.s < 10) cord(L); else tail = L.slice(1); } if (!tail.length) tail = [V.add(END, [-2, 0.6, -2])]; }
            else if (b < 66.75) { const w = S.swing(b), M = mm(frame(w.p), mm(frame([0, 0, 0], [0, w.yaw, 0]), [w.k, 0, 0, 0, 0, w.k, 0, 0, 0, 0, w.k, 0])); tail = [mp(M, [-12.6, 4.6, 0])]; }
            else { const A = S.poly([[S.FOOT[0], S.FOOT[1] + S.TALL, S.FOOT[2]], ...S.ARC]); const d = Math.min(S.down(b) + 0.9, A.len), d0 = d - S.TALL, m = d0 < 0.6 ? 0 : 8; for (let i = 0; i < m; i++) tail.push(A.at(S.TALL + d0 * mix(0.45, 1, i / m))); tail.push(A.at(d)); }
            for (const n of S.NAMES) {
                const o = S.OFF[n], B = S.body(b, o), knot = o[0] > 9 ? V.lerp(END, tail[0], 0.1) : S.ropeAt(b, o[0] + 1.3), free = eaten - 0.75 > o[0]; let P;
                P = S.puller(n, b, F.beat, { twist: n === 'quoin' ? 0 : F.i === 2 ? 0.9 : F.i === 1 ? mix(0.3, 1.0, seg(b, 62.1, 62.2) * (1 - seg(b, 62.5, 62.75))) : F.i === 3 ? S.toLens(B, F.cam.eye) : 0.05, to: n === 'quoin' || free ? null : knot });
                if (b > 66.6) { const u = seg(b, 66.6, 66.72); P.look = V.lerp([...P.look, 0], [0, 0.95, 0], u).slice(0, 2); S.face(P, S.WOW, u); if (free) P.tilt = [P.tilt[0] - 0.35, P.tilt[1], P.tilt[2]]; }
                if (b < 61.14) P = Moves.mix(Marks.pose(61, n, F.beat), P, seg(b, 61, 61.14)); people[n] = P;
            }
            const pts = []; for (let s = -0.75 + eaten; s < 10.35; s += 0.28) pts.push(S.ropeAt(b, s)); cord([...pts, END, ...tail]);
        } else for (const n of S.NAMES) {
            const w = S.RING[n](b), m = S.M69[n], up = n === 'quoin' ? seg(b, 68.55, 68.9) : seg(b, 67.98, 68.12), P0 = Folk.stand(n, { p: w.p, yaw: w.yaw }); Folk.walk(P0, w.m, { swing: E.io(w.v / 1.2) });
            const top = mix(0.6, 1.5, seg(b, 67, 67.9)); let P = Moves.look(P0, [0, top, 0]); P.browLift = 0.5; P.open = 0.35 * seg(b, 67.6, 67.9);
            if (n === 'quoin') { P.hands.L = { ...P.hands.L, curl: 1, thumb: 0.9 }; }
            if (up > 0) { const C = Moves.cheer(Moves.look(Folk.stand(n, { p: [...m.p], yaw: m.yaw }), [0, 1.5, 0]), 1); P = up >= 1 ? C : Moves.mix(P, C, up); }
            if (n !== 'quoin') { const u = clamp((b - 68.02) / 0.94), q = Math.min(3.999, u * 4), i = Math.floor(q); const v = q - i, w = E.io(clamp((v - 0.35) / 0.62)); P.yaw += (2 * PI * ((i + w) / 4)) % (2 * PI); P.p = [P.p[0], (n in Folk.SPEC ? 0.42 : 0) * E.bump(clamp((v - 0.3) / 0.68)) * (u < 1 ? 1 : 0), P.p[2]]; }
            people[n] = P;
        }
        for (const n of S.NAMES) { const P = people[n]; if (b < 63 && P.feet.R.p && P.feet.L.p) Gang.sink(F, P); Gang.show(F, P); }

        // ── Purl, the other way ──
        { const A = Marks.at(61).purl, Z = Marks.at(69).purl; let P; if (b < 63) P = Purl.stand({ p: [...A.p], yaw: A.yaw }); else if (b < 66) { const x = mix(4.6, -7.4, clamp((b - 63.75) / 1.5)); P = Purl.stand({ p: [x, 0, 4.05], yaw: -PI / 2 }); Purl.trot(P, 12 * clamp((b - 63.75) / 1.5)); } else P = Purl.stand({ p: [...Z.p], yaw: Z.yaw }); P.wag = Purl.wag(F.beat); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t }); }

        // ── she ──
        const T = Tris.play(Tris.stand(), F.beat), live = 1 - seg(b, 68.8, 68.97), L0 = T.look;
        const LOOK = [[61.5, [-0.8, 0.1]], [62, [-0.8, 0.1]], [62.06, [-1, 0.6]], [62.4, [-0.8, 0.7]], [62.8, [-0.5, 0]], [63.3, [0.1, -0.3]], [63.7, [0.9, -0.2]], [63.95, [0.9, -0.5]], [64.1, [-0.5, 0.7]], [64.5, [0.6, 0.6]], [64.7, [-0.8, -0.5]], [65.15, [-0.9, 0.2]], [65.45, [-0.6, 0.7]], [65.8, [0.8, 0.6]], [66, [0.95, 0.4]], [66.25, [0.95, 0.8]], [66.72, [1, 0.6]], [66.8, [0.9, 0.1]], [66.9, [0.75, -0.8]], [67, [0.1, -0.95]], [67.3, [-0.1, -1]], [67.8, [0, -0.7]], [67.95, [0, 0.2]], [68.05, [-0.45, 1]], [68.3, [-0.15, 1]], [68.55, [0.1, 1]], [68.8, [0.4, 1]], [69, [0, 0]]];
        T.look = b < 68.8 ? path(LOOK, b).map((v) => clamp(v, -1, 1)) : [mix(L0[0], 0.4, live), mix(L0[1], 1, live)];
        // a rope goes by in front of her: out of its way, and the curl after it
        for (const t of [64.27, 65.62]) { const w = b - t; if (Math.abs(w) < 0.3) { const k = E.bump((w + 0.3) / 0.6), d = Math.sin(clamp(w / 0.3, -1, 1) * PI); T.tilt = [T.tilt[0] - 0.12 * k, T.tilt[1], T.tilt[2] - 0.05 * d]; T.lockSwing = [(T.lockSwing?.[0] ?? 0) - 0.1 * d * k, T.lockSwing?.[1] ?? 0]; } }
        if (b > 66 && b < 67) T.tilt = [T.tilt[0], T.tilt[1] + 0.22 * seg(b, 66, 66.3), T.tilt[2] - 0.05 * seg(b, 66.7, 66.9)];
        // the chrome comes up her: she bends to see it, it reaches her chin, and she pops up straight
        if (F.i === 4) {
            const down = seg(b, 67.02, 67.15) * (1 - seg(b, 67.82, 67.94)), pop = E.bump(clamp((b - 67.92) / 0.2)), rise = clamp((b - 67.1) / 0.8), q = Math.sin(b * 8 * PI) * down;
            T.tilt = [T.tilt[0] + mix(0.2, 0.06, rise) * down - 0.1 * pop, T.tilt[1] + 0.1 * q, T.tilt[2] + 0.04 * q]; T.y += -0.05 * down + 0.09 * pop; T.squash = (T.squash ?? 1) * (1 - 0.03 * down + 0.05 * pop); T.lid = 1 + 0.12 * pop; T.brow = (T.brow ?? 0) + 0.2 * pop;
        }
        Film.tris(F, T); F.mirrorAt = [0, 1.15, 0];
        if (b >= 67.7) Props.name(F);
    },
});
