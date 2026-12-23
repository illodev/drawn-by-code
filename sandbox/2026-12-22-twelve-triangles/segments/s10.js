// 10 · HAUL 3: THE HORIZON (bars 61 to 69, refrain 3). Nobody has a hand left but Quoin, and
// what is still for sale is the distance itself. Fourteen of them pull the skyline off its place
// by a rope: it comes with them behind a fountain that stands still, it turns the corner as thin
// as a line, and she has it like a string of pasta, down into the case, and the rope after it.
// Then she is finished: chrome to the chin, her name overhead, and everybody else flat as paper.
// Up to bar 66 clock, places and feet are Haul's; from there the way is this file's own, a little
// wider, so that they come back to us round the heap and not through the case.
Film.segment({
    id: 's10', from: 61, to: 69,
    shots: [[61, 'One pair of hands on the rope'], [62, 'The skyline jumps'], [63, 'The distance comes with them'], [66, 'The town turns the corner'], [67, 'She is finished, and the crowd goes flat']],
    setup() {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, path, seg, E } = Film, Q = Math.PI / 2, TAU = Math.PI * 2;
        const near = (a, b) => { let d = b - a; return d - TAU * Math.round(d / TAU); };
        const NAMES = ['quoin', 'shim', 'plinth', 'lug', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap', 'taper'];
        const OFF = Object.fromEntries(NAMES.map((n) => [n, Haul.of(3).crew[n]])), ROW = ['quoin', ...Score.ROW], Y = 0.6; // Y: how high the rope runs

        // ── the way: the lane, round to the left behind the heap ──
        const BEND = 7.6, R = 2.3, HALF = Math.PI * R;
        function track(s) { const x = -3 + s, w = x - BEND; if (w <= 0) return [x, 2.7, Q]; if (w < HALF) { const a = w / R; return [BEND + R * Math.sin(a), 2.7 - R + R * Math.cos(a), Q + a]; } return [BEND - (w - HALF), 2.7 - 2 * R, 3 * Q]; }
        const RUN = [[66, 22.4], [66.25, 23.5], [66.5, 24.5], [66.75, 25.2], [67, 25.6], [67.25, 25.8]], ran = (b) => (b < 66 ? Haul.ran(b) : path(RUN, b));
        const body = (b, [m, o]) => { if (b < 66) return Haul.body(3, b, [m, o]); const [x, z, a] = track(ran(b) - m); return [x - Math.cos(a) * o, z + Math.sin(a) * o, a]; };

        // ── the skyline: how far to the right a thing at depth z has gone ──
        // in the frieze the town runs a little later than the rope would have it: the end of it
        // comes through behind the last of them, on the end of the rope
        const LATE = -7.4, gone = (b, z) => Haul.horizon(b, z) + (b >= 63 ? LATE * ((48.7 - z) / 63.7) : 0);
        const shake = (b) => { const t = (b - 62.06) * 1.79; return t < 0 || t > 1.2 ? 0 : Math.exp(-t * 4.5) * Math.sin(t * 34); };

        // ── bars 66 to 67: from the hill to a line, and the line into the case ──
        const EYE = (b) => [mix(-2.3, -2.1, E.io(b - 66)), 1.3, mix(3.25, 3.1, E.io(b - 66))], FOOT = [6.2, 1.6, -0.1], TALL = 4.2, MOUTH = [1.42, 0.5, -0.35];
        function swing(b) {
            const u = clamp((b - 66) / 0.5), e = 1 - (1 - u) ** 2.2, e3 = E.io(u), I = EYE(b), p = [mix(gone(66, -17), FOOT[0], e), FOOT[1] * E.io(u * 1.1), mix(-17, FOOT[2], e)];
            return { p, yaw: Math.atan2(I[2] - p[2], p[0] - I[0]) * e3, flat: 1, k: mix(1, TALL / 8.6, e) };
        }
        // the string: from the top of the line to its foot, in an arc into the case; after the town
        // comes the rope, by the way they ran, up to Quoin's fist
        const poly = (P) => { const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + V.len(V.sub(P[i], P[i - 1]))); return { P, L, len: L.at(-1), at: (d) => { d = clamp(d, 0, L.at(-1)); let i = 0; while (i + 2 < P.length && L[i + 1] < d) i++; return V.lerp(P[i], P[i + 1], (d - L[i]) / (L[i + 1] - L[i] || 1)); } }; };
        const ARC = (() => { const K = [[0, FOOT], [0.3, [5.0, 1.05, -0.1]], [0.62, [3.0, 1.95, -0.2]], [0.85, [1.75, 1.5, -0.32]], [1, MOUTH]]; return Array.from({ length: 33 }, (_, i) => path(K, i / 32)); })();
        const BANDS = ['#ff6a3c', '#c24a34', '#f4e6c8', '#ffd27a', '#f4e6c8', '#dfa653', '#7d4f73', '#ffd27a', '#7d4f73', '#c24a34', '#ffd27a', '#c24a34', '#ff6a3c', '#f4e6c8', '#ffd27a', '#dfa653', '#4c3f6b', '#dfa653', '#ff6a3c', '#f4e6c8', '#7d4f73', '#ffd27a', '#c24a34', '#ff6a3c'];
        // metres of string that have gone down by bar b. The town is gone at 66.9, as the score says
        const LINE = TALL + poly(ARC).len, down = (b) => { const u = clamp((b - 66.7) / 0.2); return b < 66.9 ? LINE * u ** 2.4 : LINE + (b - 66.9) * LINE * 2.4 / 0.2; };
        // the rope at bar b: from Quoin's fists back to the last of them
        const ropeAt = (b, s) => { const [x, z] = body(b, [s, 0]); return [x, Y, z]; };

        // ── how they pull ──
        const HARD = { brow: 0.95, mouth: -0.95, lid: 0.55 }, WOW = { brow: 0.3, mouth: -0.1, lid: 1.15, open: 0.9, browLift: 1.5 }, GLAD = { brow: 0.2, mouth: 0.8, lid: 1, open: 0.25, browLift: 0.5 };
        const face = (P, o, u) => { for (const k in o) P[k] = mix(P[k] ?? 0, o[k], u); return P; };
        function puller(n, b, beat, { twist = 0, to = null } = {}) {
            const k = ROW.indexOf(n), o = OFF[n], B = body(b, o), h = Film.hash(k, 7), S = Folk.SPEC[n];
            // bar 61: a tug on every beat, from Quoin backwards; on 4 nobody breathes
            const lag = 0.012 * o[2], t = b - 61 - lag, i = clamp(Math.floor(t * 4), 0, 3), v = t * 4 - i, tug = b < 62 && t > 0 ? (i < 3 ? E.out(clamp(v / 0.22)) * (1 - 0.75 * E.io((v - 0.45) / 0.5)) : 0.85 + 0.15 * E.io(v * 2)) : 0, hard = b < 62 ? mix(0.9, 1.5, tug) : mix(1.5, 0.95, seg(b, 62.12, 62.35));
            let P;
            if (n === 'quoin') {
                const a = ropeAt(b, 1.4), c = ropeAt(b, -0.9); P = Gang.pull(n, { rope: [a, c], p: [B[0], 0, B[1]], side: -1, beat, k: 0, h: 0.35, hard, s: Haul.walked(3, b) * 0.56, twist: 0.7 }); o.side = Math.hypot(P.p[0] - B[0], P.p[2] - B[1]);
            } else P = Gang.loop(n, { p: [B[0], 0, B[1]], yaw: B[2], beat, k, h: 0.35, hard, s: Haul.walked(3, b) * 0.56 });
            const q = P.p; if (b < 66) { Haul.walk(P, 3, b, { off: n === 'quoin' ? [o[0], o[1] - 0 + (q[2] - B[1])] : o, k: o[2], bend: 0 }); }
            else { Folk.walk(P, ran(b) - o[0], { swing: 0 }); P.p = [q[0], 0, q[2]]; P.yaw = B[2]; }
            P.tilt = [P.tilt[0], P.tilt[1] - twist, P.tilt[2]];
            if (b < 62) {
                // the shoes: heels in, one slips back on every beat and is put where it was
                for (const [key, d] of [['R', 0], ['L', 1]]) { const f = P.feet[key], w = i < 3 && i % 2 === (d + k) % 2 ? E.bump(clamp((v - 0.3) / 0.6)) : 0, back = i < 3 && i % 2 === (d + k) % 2 ? E.out(clamp(v / 0.25)) * (1 - E.io((v - 0.45) / 0.4)) : 0; f.p = [f.p[0], f.p[1] + 0.1 * w, f.p[2] + (key === 'R' ? 0.1 : -0.16) - 0.26 * back]; f.pitch = 0.55 * back + 0.1; f.p[1] = Math.max(f.p[1], Folk.onToe(f.pitch, S.shoeScale ?? 1)); }
                P.p[0] += 0.05 * tug; P.y -= 0.05 * tug * S.hip / 0.5; P.squash = (P.squash ?? 1) * (1 - 0.04 * tug); P.tilt[2] += 0.012 * Math.sin(beat * 24 + k) * tug;
                face(P, HARD, clamp(t * 6)); if (i === 3) { P.lid = 1; P.look = [P.look[0] + 0.7 * (h > 0.5 ? 1 : -1) * E.io(v * 3), 0.2]; }
            } else {
                const w = seg(b, 62.0, 62.05) * (1 - seg(b, 62.45, 62.7)), g = seg(b, 62.5, 62.9); face(P, HARD, 1 - Math.max(w, g)); face(P, WOW, w); face(P, h > 0.35 ? GLAD : { ...HARD, lid: 0.9, brow: 0.5 }, g * (1 - w));
                if (b < 62.75) P.look = [mix(P.look[0], -0.9, w), 0.5 * w]; else if (n !== 'quoin') P.look = [-0.35 + 0.5 * h, 0.1];
            }
            if (to) Gang.noose(P, to, { q: Score.folk(n, Score.T(b)).body ?? 1 }); return P;
        }

        // ── bar 67: to their places in the ring, and one turn on the spot ──
        const M69 = Marks.at(69), flat = (p) => [p[0], p[2]], S67 = Object.fromEntries(NAMES.map((n) => { const [x, z] = body(66.99, [OFF[n][0] + 0.3, OFF[n][1]]); return [n, n === 'taper' ? [1.2, 6.6] : [x, z]]; }));
        const VIA = {
            quoin: [[67.16, -0.8, -0.95], [67.38, -2.6, -0.72], [67.58, -4.2, 0.6]], shim: [[67.12, 0.3, -1.6], [67.25, -0.7, -0.95], [67.5, -1.8, -0.8]], plinth: [[67.2, 0.3, -1.7], [67.36, -0.8, -0.95], [67.6, -2.4, -0.75]], lug: [[67.32, 0.2, -1.6], [67.48, -0.8, -0.95], [67.7, -2.1, -0.5]],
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
        return { toLens, NAMES, OFF, ROW, body, ran, gone, shake, swing, poly, EYE, ARC, BANDS, LINE, down, ropeAt, puller, face, RING, TALL, FOOT, WOW, GLAD, Y, near };
    },
    draw(F, S) {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, path, E } = Film, CUT = [61, 62, 63, 66, 67, 69.1], b = clamp(F.bar, CUT[F.i], CUT[F.i + 1] - 1e-6), PI = Math.PI;
        F.style = Haul.style(3, b); F.cam = Haul.cam(3, b);
        if (F.i === 0) F.cam = { eye: [mix(-0.4, -0.5, b - 61), 0.18, mix(5.3, 5.15, b - 61)], at: [-4.55, 1.14, 2.55], fov: 0.84 };
        if (F.i === 3) F.cam = { eye: S.EYE(b), at: [3.4, 1.85, -0.75], fov: 0.84 };
        // the bench stands on the lane: it is out of the way until they have gone by
        Marks.town(F, { skip: [...(b < 66.9 ? ['hill'] : []), ...(b < 67 ? ['bench'] : [])] });

        // ── the skyline ──
        if (b < 66) { const M = (z) => { const k = S.shake(b); return frame([S.gone(b, z) + 0.3 * k, 0.22 * Math.abs(k), 0], [0, 0, -0.012 * k]); }; F.still.push({ s: Plaza.hill(0), M: M(-15) }, { s: Plaza.land(), M: M(-17) }, { s: Plaza.far(b < 62 ? 1 : 0), M: M(-62) }); }
        else if (b < 66.9) {
            const u = seg(b, 66.4, 66.5); if (b < 66.5) Props.hill(F, { ...S.swing(b), land: false });
            // edge on it has no thickness: what is left of it is drawn as the line it is
            if (b >= 66.44) {
                const d = S.down(b), A = S.poly([[S.FOOT[0], S.FOOT[1] + S.TALL, S.FOOT[2]], ...S.ARC]), n = 72, w = b < 66.5 ? S.swing(b) : null;
                for (let i = 0; i < n; i++) { const a = d + (S.TALL * i) / n, c = d + (S.TALL * (i + 1)) / n; if (a >= A.len) break; let p = A.at(a), q = A.at(Math.min(c, A.len)); if (w) { const f = (r) => [w.p[0], w.p[1] + (r[1] - S.FOOT[1]) * (w.k * 8.6) / S.TALL, w.p[2]]; p = f(p); q = f(q); } F.lines.line(p, q, S.BANDS[Math.floor(i / 3) % S.BANDS.length], 1 + 7 * u); }
            }
        }

        // ── the rope and the fourteen ──
        const people = {};
        if (b < 67) {
            // metres of it that have gone into the case after the town: it leaves Quoin's fists first
            const eaten = Math.max(0, S.down(b) - S.LINE), sc = (q) => Haul.screen(F.cam, q), END = S.ropeAt(b, 10.35); let tail = [];
            if (b < 66) {
                const g = S.gone(b, -15), H = [-13.13 + g, 5.2, -13.47], c = [0, 4.02, -8.3], box = (y) => [[-13.13, y, -13.47], [-9.87, y, -13.47], [-9.87, y, -16.53], [-13.13, y, -16.53]].map((q) => [q[0] + g, q[1], q[2]]); for (const y of [5.12, 5.2, 5.28]) F.lines.path(box(y), '#ffe2a0', 2.2, true);
                // over the cornice, where it looks like one straight line
                if (F.i === 2) { const A = sc(END), Z = sc(H), u = (sc(c)[1] - A[1]) / (Z[1] - A[1]), x0 = sc(c)[0]; c[0] = (mix(A[0], Z[0], u) - x0) / (sc([1, c[1], c[2]])[0] - x0); } else c[0] = mix(END[0], H[0], 0.45);
                tail = [c, H];
            } else if (b < 66.5) { const w = S.swing(b), top = [w.p[0], w.p[1] + w.k * 8.6, w.p[2]]; tail = b < 66.17 ? [V.lerp([12.2, 6.62, -7.7], V.lerp(END, top, 0.5), seg(b, 66.07, 66.17)), top] : [top]; } // over the roof that is in the way
            else { const A = S.poly([[S.FOOT[0], S.FOOT[1] + S.TALL, S.FOOT[2]], ...S.ARC]); const d = Math.min(S.down(b), A.len), d0 = d - S.TALL, m = d0 < 0.6 ? 0 : 8; for (let i = 0; i < m; i++) tail.push(A.at(S.TALL + d0 * mix(0.45, 1, i / m))); tail.push(A.at(d)); }
            for (const n of S.NAMES) {
                const o = S.OFF[n], B = S.body(b, o), knot = o[0] > 9 ? V.lerp(END, tail[0], 0.1) : S.ropeAt(b, o[0] + 1.3), free = eaten - 0.75 > o[0]; let P;
                P = S.puller(n, b, F.beat, { twist: n === 'quoin' ? 0 : F.i === 2 ? 0.9 : F.i === 1 ? mix(0.3, 1.0, seg(b, 62.1, 62.2) * (1 - seg(b, 62.5, 62.75))) : F.i === 3 ? S.toLens(B, F.cam.eye) : 0.05, to: n === 'quoin' || free ? null : knot });
                if (b > 66.6) { const u = seg(b, 66.6, 66.72); P.look = V.lerp([...P.look, 0], [0, 0.95, 0], u).slice(0, 2); S.face(P, S.WOW, u); if (free) P.tilt = [P.tilt[0] - 0.35, P.tilt[1], P.tilt[2]]; }
                if (b < 61.14) P = Moves.mix(Marks.pose(61, n, F.beat), P, seg(b, 61, 61.14)); people[n] = P;
            }
            const pts = []; for (let s = -0.75 + eaten; s < 10.35; s += 0.28) pts.push(S.ropeAt(b, s)); F.lines.path([...pts, END, ...tail], '#ffe2a0', 2.6);
        } else for (const n of S.NAMES) {
            const w = S.RING[n](b), m = Marks.at(69)[n], up = n === 'quoin' ? seg(b, 68.55, 68.9) : seg(b, 67.98, 68.12), P0 = Folk.stand(n, { p: w.p, yaw: w.yaw }); Folk.walk(P0, w.m, { swing: E.io(w.v / 1.2) });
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
        const LOOK = [[61, [-0.9, 0.1]], [62, [-0.9, 0.1]], [62.1, [-1, 0.5]], [62.5, [-0.7, 0.5]], [62.9, [-0.5, -0.1]], [63.3, [0.1, -0.3]], [63.7, [0.9, -0.2]], [63.9, [0.9, -0.5]], [64.6, [-0.7, -0.6]], [64.8, [-0.9, -0.3]], [65.2, [-0.2, 0]], [65.7, [0.7, 0]], [66, [0.95, 0.4]], [66.5, [1, 0.35]], [66.72, [1, 0.3]], [66.88, [0.75, -0.8]], [67, [0.1, -0.95]], [67.3, [-0.1, -1]], [67.8, [0, -0.7]], [67.95, [0, 0.2]], [68.05, [-0.45, 1]], [68.3, [-0.15, 1]], [68.55, [0.1, 1]], [68.8, [0.4, 1]], [69, [0, 0]]];
        T.look = b < 68.8 ? path(LOOK, b).map((v) => clamp(v, -1, 1)) : [mix(L0[0], 0.4, live), mix(L0[1], 1, live)];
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
