// 6 · HAUL 1: THE BALL (bars 25 to 33, refrain 1). The dearest thing in town, 2,592 triangles,
// comes down its rope, crushes four men at one step every two beats, and is put on like a
// garment. The clock, the frieze and the load are Haul's; the hands, the weight and the faces
// are here. The ball only rests on two poles, and nobody lets it down: over her head the four
// step apart, the poles open like a trapdoor and it drops on her, exactly as wide as she is
// going to be. RIG C rides with the ball but looks at it from her side, over her shoulder, so
// that it hangs still in the picture and she grows in the metal.
Film.segment({
    id: 's06', from: 25, to: 33,
    shots: [[25, 'What took all evening to put up comes down in a bar'], [27, 'Four men carry the pride of the town to her'], [30, 'She sees who is coming'], [31, 'She puts the ball on']],
    setup() {
        const { V, frame, basis } = EarlyCG, { clamp, mix, path, seg, E } = Film, Q = Math.PI / 2, TAU = Math.PI * 2, STEP = Haul.STRIDE, UP = [0, 1, 0];
        const turn = (a, b, u) => { let d = b - a; d -= TAU * Math.round(d / TAU); return a + d * u; };
        // ── somebody who goes somewhere: [[bar, x, z], …] → place, heading and metres walked
        function way(K, y0, y1) {
            const P = K.map(([b, x, z]) => [b, [x, 0, z]]), a = K[0][0], z = K.at(-1)[0], N = Math.max(2, Math.round((z - a) * 96)), M = [0]; let q = path(P, a);
            for (let i = 1; i <= N; i++) { const r = path(P, a + ((z - a) * i) / N); M.push(M[i - 1] + V.len(V.sub(r, q))); q = r; }
            return (b) => {
                const u = clamp((b - a) / (z - a)), x = u * N, i = Math.min(N - 1, Math.floor(x)), m = mix(M[i], M[i + 1], x - i), e = 0.02, d = V.sub(path(P, Math.min(z, b + e)), path(P, Math.max(a, b - e))), v = V.len(d) / (2 * e), w = E.io(v / 1.4);
                return { p: path(P, clamp(b, a, z)), yaw: turn(turn(y0, y1, E.io(u)), Math.atan2(d[0], d[2]), v < 1e-4 ? 0 : w), m, v };
            };
        }

        // ── the four and their two poles, to bar 30 along the lane ──
        // half of a pole and how far its middle is ahead of the ball
        const POLE = { 1: [2.1, 0.35], '-1': [2.25, 0.5] }, CREW = { quoin: [1.22, 1, 0], shim: [1.5, -1, 1], plinth: [-1.22, 1, 1], lug: [-1.5, -1, 0] };
        // in the frieze the near two walk between the poles: so we see their faces and their fists
        const RELIEF = { quoin: [1.62, 1, 0], shim: [2.3, -1, 1], plinth: [-1.62, 1, 1], lug: [-1.0, -1, 0] };
        // before her eyes: nobody between us and the metal
        const ASIDE = { quoin: [1.66, 1, 0], shim: [1.6, -1, 1], plinth: [-2.5, 1, 1], lug: [-2.6, -1, 0] };
        const TOUCH = 0.0898, W = 0.5, FACE = { lid: 0.75, brow: 0.9, mouth: -0.95 };
        // where the ball is, the middle of its underside: Haul's, but in the last bar of the relief they
        // have it over their heads, so that she stands whole under it, and then they bring it down before
        // her eyes and hold it there: a mirror shows you upright only when you are as high as it is
        const HIGH = [[29, 0.8], [29.17, 1.95], [29.3, 1.87], [30, 1.87]], EYES = [[30, 0.92], [30.17, 0.4], [30.25, 0.33], [30.34, 0.37], [30.72, 0.37], [30.8, 0.5], [30.93, 1.5], [31, 1.86]], NEAR = [[30, 2.2], [30.25, 1.74], [30.76, 1.72], [31, 0.75]];
        function at(b) {
            const L = Haul.at(1, b); if (b < 29 || b >= 31) return L;
            return b < 30 ? [L[0], path(HIGH, b) - 0.045 * Haul.hit(1, b), L[2]] : [mix(0.12, 0, E.io((b - 30) / 0.25)), path(EYES, b), path(NEAR, b)];
        }
        function load(b) {
            const L = at(b), hit = Haul.hit(1, b), up = seg(b, 26.36, 26.5, E.in), ring = b > 26.5 ? Math.exp(-(b - 26.5) * 5) * Math.cos((b - 26.5) * 26) : 0;
            return { L, y: b < 26 ? 0.05 : b < 26.2 ? mix(0.05, L[1] + TOUCH, E.io((b - 26) / 0.2)) : L[1] + TOUCH, sag: 0.115 * up * (1 + 0.4 * hit + 0.9 * ring), hit };
        }
        function pole(b, side) {
            const o = load(b), lie = b < 25.9, [l, off] = POLE[side], z = (lie ? 2.7 : o.L[2]) + side * W, y = o.y + o.sag, x = (lie ? -3.6 : o.L[0]) + (b >= 27 && side > 0 ? 0.1 : off);
            return [[x - l - (b >= 30 && b < 31 ? (side < 0 ? 1.15 : 0.9) : 0), y, z], [x + l, y, z], o.sag];
        }
        const on = (p, x) => Gang.poleAt(p, (x - p[0][0]) / (p[1][0] - p[0][0])); // the point of a pole at x
        function clock(b) {
            const n = Haul.walked(1, b), f = Haul.of(1).feet, last = f.filter((s) => s.t <= b).at(-1), next = f.find((s) => s.t > b), hit = Haul.hit(1, b), since = last ? (b - last.t) * 4 : 9, lead = next ? E.io((b - (next.t - next.g * 1.35)) / (next.g * 0.5)) : 0;
            return { kind: 'ball', s: STEP * n, hit, push: Math.max(hit, lead), squash: 1 - 0.06 * hit, lift: 0.085, phase: n / 2, since, rest: 1 - lead };
        }
        function bearer(n, b, beat) {
            const cut = b >= 27, [x, side, k] = (b >= 30 ? ASIDE : cut ? RELIEF : CREW)[n], c = on(pole(b, side), (b < 25.9 ? -3.6 : at(b)[0]) + x), P = Gang.shoulder(n, c, cut ? -1 : side, { yaw: Q, beat, k, step: clock(b), h: b < 26.5 ? 0.45 + 0.4 * seg(b, 26.25, 26.5) : 0.98 });
            P.lid = Math.min(P.lid, FACE.lid); P.brow = FACE.brow; P.mouth = FACE.mouth;
            // at the height of the hips a pole would cross their eyes: one stands up over it, the other goes under
            const hip = seg(b, 28.06, 28.18) * (1 - seg(b, 29.0, 29.07)); if (hip && n === 'quoin') { P.y = mix(P.y, 0.5, hip); P.squash = mix(P.squash, 0.93, hip); } if (hip && n === 'plinth') P.y = mix(P.y, 0.25, hip);
            if (cut && b < 30) P.tilt = [P.tilt[0], P.tilt[1] - 0.75 * seg(b, 29.02, 29.14), P.tilt[2]]; return P;
        }

        // ── the last four steps: a bar across, over their heads, like men who lift weights ──
        // x of each one from the ball, and which pole. The far right one goes round the case
        const LAST = { quoin: [1.72, 1, 0], shim: [2.45, -1, 1], plinth: [-1.4, 1, 1], lug: [-1.45, -1, 0] };
        // a fist round the bar at q: the thumb towards the other fist, the fingers over the top
        function fist(P, k, q, u, r = 0.045) {
            const g = Folk.SPEC[P.who].handScale, f = V.norm(V.add(V.mul(u, -0.82), [0, 0.57, 0])), n = V.norm(V.add(V.mul(u, 0.57), [0, 0.82, 0])), d = k === 'R' ? -1 : 1;
            P.hands[k] = { M: basis(V.cross(f, V.mul(n, -1)), f, V.mul(n, -1), V.sub(q, V.add(V.mul(f, 0.14 * g), V.mul(n, 0.047 * g + r)))), curl: 0.8, thumb: 0.95, spread: 0.1, pole: [d * 1.2, 0.1, 0.35], reach: (Folk.SPEC[P.who].arm[0] + Folk.SPEC[P.who].arm[1]) * 1.16 };
        }
        function press(n, c, yaw, o) {
            const S = Folk.SPEC[n], P = Gang.bearer(n, { ...o, p: [c[0], 0, c[2]], yaw }), H = S.body.at(-1)[1], L = (S.arm[0] + S.arm[1]) * 0.975, hx = clamp(S.shoulder[0] - 0.05, 0.27, 0.36), u = [Math.sin(yaw), 0, Math.cos(yaw)], l = [Math.cos(yaw), 0, -Math.sin(yaw)], g = S.handScale;
            const wrist = c[1] - 0.045 - 0.12 * g, arm = Math.sqrt(L * L - Math.max(0, S.shoulder[0] - hx) ** 2), head = c[1] - 0.12, need = () => wrist - arm - S.shoulder[1] * P.squash;
            if (P.y < need()) P.y = Math.min(S.hip * 1.05, need()); if (P.y < need()) P.squash = Math.min(1.12, (wrist - arm - P.y) / S.shoulder[1]);
            if (P.y + H * P.squash > head) P.y = Math.max(S.hip * 0.66, head - H * P.squash); if (P.y + H * P.squash > head) P.squash = Math.max(0.62, (head - P.y) / H);
            const toe = clamp((need() - P.y) / 0.12); if (toe > 0) { for (const f of [P.feet.R, P.feet.L]) { const a = 0.5 * toe; if (Math.abs(f.pitch) < 0.15) { f.pitch = a; f.p = [f.p[0], f.p[1] + Folk.onToe(a, S.shoeScale), f.p[2]]; } } P.y += 0.09 * toe; }
            for (const [k, d] of [['R', -1], ['L', 1]]) fist(P, k, V.add(c, V.mul(l, d * hx)), u);
            Object.assign(P, FACE); P.look = [0, 0.1]; return P;
        }

        // ── ways ──
        const flat = (p) => [p[0], p[2]], P26 = Object.fromEntries(Object.keys(CREW).map((n) => [n, flat(bearer(n, 26.1, 104.4).p)])), F25 = Marks.at(25), F33 = Marks.at(33);
        const IN = {
            quoin: way([[25.02, -4.7, 3.6], [25.4, -3.5, 4.0], [25.72, ...P26.quoin]], -Q, Q), shim: way([[25.3, 0.5, 1.2], [25.55, -0.6, 1.45], [25.82, ...P26.shim]], -Q, Q),
            plinth: way([[25.02, -6.5, 3.3], [25.25, -6.1, 4.3], [25.62, ...P26.plinth]], Q, Q), lug: way([[25.02, -6.5, 2.1], [25.25, -6.1, 1.0], [25.62, ...P26.lug]], Q, Q),
        };
        const go = (n, K) => way([[K[0], ...flat(F25[n].p)], ...K.slice(1, -1), [K.at(-1), ...flat(F33[n].p)]], F25[n].yaw, F33[n].yaw);
        // the relief is for the load and for her: the town keeps to the two ends of the square, Taper and the
        // Egg by the lamp. When the ball is over her they all come
        const CROWD = {
            skittle: go('skittle', [26.0, [26.8, -9.2, -6.2], [28.2, -9.2, -5.2], [30.6, -8.6, -4.2], [31.2, -7.0, -1.8], 32.3]), jug: go('jug', [25.9, [26.7, -9.0, -4.6], [28.2, -9.0, -4.4], [30.5, -8.0, -3.2], [31.3, -6.0, -0.6], 32.4]),
            pear: go('pear', [25.1, [26.6, -8.8, -5.6], [30.4, -8.4, -1.4], [31.2, -5.6, 0.9], 32.4]), top: go('top', [25.05, [26.9, -8.6, -3.4], [30.7, -8.4, -2.2], 32.6]), bap: go('bap', [25.05, [27.0, -9.0, -4.6], [30.9, -7.8, -3.8], [31.8, -5.2, -2.6], 32.8]),
            taper: go('taper', [25.6, [26.6, 5.7, -4.7], [30.9, 5.6, -4.7], [31.7, 4.2, -4.0], 32.5]), egg: go('egg', [25.1, [26.7, 4.3, -5.0], [30.6, 4.3, -5.0], [31.5, 4.6, -1.0], 32.4]),
            bell: go('bell', [25.1, [26.7, 7.6, -4.6], [30.4, 7.4, -3.2], [31.4, 5.2, 0.6], 32.4]), drum: go('drum', [25.05, [26.9, 7.8, -6.2], [30.4, 7.8, -4.0], [31.4, 5.8, -1.2], 32.3]), bobbin: go('bobbin', [25.1, [26.6, 6.8, -5.8], [30.8, 6.8, -5.0], [31.8, 5.0, -2.6], 32.6]),
        };
        const DOG = way([[25.3, 2.6, -5.9], [26.2, 6.6, -2.4], [27.1, 6.4, 3.2], [27.65, 3.9, 3.7], [28.05, 0.6, 3.75], [28.45, -2.2, 3.75], [28.8, -4.3, 3.7], [29.2, -7.0, 3.0], [29.8, -8.8, 0], [30.8, -7.0, -4.6], [31.8, -0.4, -5.6], [32.8, 1.2, -3.0]], -0.5, F33.purl.yaw);
        // away: the near two under the lens, backwards; the far two to the left with their pole
        const OUT = {
            quoin: way([[31.62, 1.72, 6.2], [32.2, -1.5, 5.6], [32.95, ...flat(F33.quoin.p)]], Math.PI, F33.quoin.yaw), plinth: way([[31.62, -1.4, 6.2], [32.2, -3.2, 5.4], [32.9, ...flat(F33.plinth.p)]], Math.PI, F33.plinth.yaw),
            lug: way([[32.5, -8.4, 1.9], [32.92, ...flat(F33.lug.p)]], -1.2, F33.lug.yaw), shim: way([[32.5, -5.0, -0.1], [32.92, ...flat(F33.shim.p)]], -1.2, F33.shim.yaw),
        };
        // the far pole from 31 on: its two ends, first over their heads, then on their shoulders
        const HOME = way([[31.14, 0.5, -1.0], [31.4, 0.15, -1.02], [31.85, -2.3, -0.9], [32.2, -4.7, -0.05], [32.5, -6.7, 0.9]], -Q, -Q);
        function carried(b) {
            const w = HOME(b), a = 0.52 * seg(b, 31.7, 32.35), d = [-Math.cos(a), 0, Math.sin(a)], z = b < 31.14 ? mix(-0.5, -1.0, seg(b, 31, 31.13)) : w.p[2], k = seg(b, 31.12, 31.4), y = (e) => mix(1.94, e > 0 ? 1.5 : 1.74, k), m = [b < 31.14 ? 0.5 : w.p[0], 0, z];
            return { w, a, line: [1, -1].map((e) => V.add(V.add(m, V.mul(d, 2.25 * e)), [0, y(e), 0])), yaw: Math.atan2(d[0], d[2]) };
        }
        // the thud: everybody in the air together, down one by one
        const jump = (n, b, k = 1) => { const h = Film.hash([...n].reduce((a, c) => a + c.charCodeAt(0), 0), 2), st = Song.bar(b) - Song.bar(31.2), T = 0.3 + 0.12 * h; return st <= 0 || st >= T ? 0 : k * 4.5 * st * (T - st); };
        return { at, way, on, pole, bearer, press, clock, IN, OUT, carried, CREW, LAST, ASIDE, CROWD, DOG, jump, turn, load };
    },
    draw(F, S) {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, path, E } = Film, CUT = [25, 27, 30, 31, 33.1], b = clamp(F.bar, CUT[F.i], CUT[F.i + 1] - 1e-6), Q = Math.PI / 2, L = S.at(b), C = [L[0], L[1] + 0.95, L[2]];

        // ── the camera: Haul's, but in the turn it looks from her side ──
        F.style = Haul.style(1, b);
        // over her shoulder, and as good as still: what there is to see is in the metal
        if (F.i === 2) F.cam = { eye: path([[-0.2, [-2.6, 1.66, -1.16]], [0.3, [-2.44, 1.58, -0.96]], [1.2, [-2.26, 1.52, -0.8]]], F.sb), at: path([[-0.2, [0.34, 1.34, 1.42]], [0.3, [0.36, 1.3, 1.38]], [0.8, [0.36, 1.32, 1.34]], [1.1, [0.34, 1.62, 1.2]]], F.sb), fov: 0.84 };
        // Haul's rig A a step to the left, so that she is not cut by the edge, and already moving when we come
        else if (F.i === 0) { const K = [[24.8, [-1.6, 0.16, 4.62], [-6.9, 7.6, -7.4]], [25.3, [-1.45, 0.16, 4.5], [-5.6, 5.6, -4.6]], [25.75, [-0.35, 0.16, 3.66], [-3.8, 1.5, 1.6]], [26, [0.26, 0.17, 3.02], [-3.5, 0.95, 2.62]], [27.3, [0.38, 0.17, 2.93], [-3.4, 1.02, 2.62]]]; F.cam = { eye: path(K.map((k) => [k[0], k[1]]), b), at: path(K.map((k) => [k[0], k[2]]), b), fov: 0.84 }; F.cam.eye[1] -= 0.02 * Haul.hit(1, b); }
        else F.cam = Haul.cam(1, F.i === 3 ? 31 + 2 * Math.max(0, path([[-0.2, 0], [0.45, 0.06], [1.2, 0.58], [2.25, 1]], F.sb)) : b);
        Marks.town(F);
        // the thud: what stands in the square leaves the ground too
        if (b > 31.2 && b < 31.5) for (const [n, k] of [['column', 'fountain'], ['basin', 'fountain'], ['water', 'fountain'], ['bowl', 'fountain'], ['trunk', 'tree'], ['leaves', 'tree'], ['lamp', 'lamp'], ...Plaza.ORANGES.map((_, i) => ['orange' + i, 'tree'])]) {
            const q = Score.thing(n, F.t), i = q < 0 ? -1 : F.cast.indexOf(Plaza.mesh(n, q)); if (i >= 0) F.cast[i] = { s: F.cast[i], M: frame([0, S.jump(k, b, 0.35), 0]) };
        }

        // ── the four ──
        let near = null; const PY = 1.8898, show = (P) => { if (b > 26.4 && b < 31) Gang.sink(F, P, 0.022); Gang.show(F, P); };
        for (const n of Object.keys(S.CREW)) {
            let P;
            if (b < 26.15) {
                const w = S.IN[n](b); P = Folk.stand(n, { p: w.p, yaw: w.yaw }); Folk.walk(P, w.m); Moves.look(P, b < 25.1 ? Ball.TOP : C); if (n !== 'shim') P = Moves.mix(Marks.pose(25, n, F.beat), P, seg(b, 25, 25.06)); // he comes in from the other side, behind the ball
                P = Moves.mix(P, S.bearer(n, Math.max(b, 26), F.beat), seg(b, 25.78, 26.02));
            } else if (b < 30.76) P = S.bearer(n, b, F.beat);
            else {
                const [x, side, k] = (b < 31 ? S.ASIDE : S.LAST)[n], st = S.clock(Math.min(b, 31)), far = side < 0;
                if (b < 31) P = S.press(n, S.on(S.pole(b, side), L[0] + x), Math.PI, { step: { ...st, s: st.s - 7 * Haul.STRIDE }, beat: F.beat, k, h: 0.98 });
                else {
                    // the poles open: the ball goes down between them and pushes them apart
                    const rise = 0.05 * E.io((b - 31.1) / 0.2), w = b > 31.2 ? 1 : Math.max(0.5, Math.sqrt(Math.max(0, 0.995 ** 2 - Math.max(0, C[1] - PY) ** 2))), zp = w + path([[31, 0], [31.07, 0.2], [31.16, 0.95], [31.27, 3.1], [31.42, 5.4], [31.62, 6.4]], b);
                    const f = S.carried(b), c = far ? V.lerp(f.line[0], f.line[1], n === 'lug' ? 0.08 : 0.93) : [x, PY + rise, zp];
                    const P1 = S.press(n, c, Math.PI, { step: { ...st, s: far ? 0 : 0.5 - zp, hit: 0, squash: 1 }, beat: F.beat, k, h: mix(0.9, 0.15, seg(b, 31.02, 31.3)) }); P = P1;
                    P.brow = mix(0.9, -0.2, seg(b, 31.05, 31.25)); P.browLift = 0.8 * seg(b, 31.05, 31.25); P.lid = 1; P.mouth = -0.2; P.open = 0.4 * seg(b, 31.1, 31.25);
                    if (far && b > 31.14 && b < 32.5) { const R = Gang.shoulder(n, c, 1, { yaw: f.yaw, beat: F.beat, k, h: 0.12, step: { ...st, s: f.w.m, hit: 0, squash: 1, lift: 0.12 } }); R.mouth = 0.1; P = Moves.mix(P, R, seg(b, 31.14, 31.34)); }
                    if (b > (far ? 32.5 : 31.62)) { const o = S.OUT[n](b), R = Folk.stand(n, { p: o.p, yaw: o.yaw }); Folk.walk(R, o.m); P = Moves.mix(R, Marks.pose(33, n, F.beat), seg(b, 32.75, 32.98)); }
                    if (!far && b < 31.62) near = [PY + rise, zp];
                }
            }
            show(P);
        }
        if (b < 31) for (const s of [1, -1]) { const p = S.pole(b, s); Gang.pole(F.people, p[0], p[1], { sag: p[2], cuts: 8 }); }
        else {
            if (near) Gang.pole(F.people, [-2.0, ...near], [2.2, ...near]); else if (b > 32.4) Gang.pole(F.people, [-7.6, 0.045, 4.35], [-3.4, 0.045, 4.2]);
            const f = S.carried(b).line; if (b < 32.5) Gang.pole(F.people, f[0], f[1]); else Gang.pole(F.people, [-8.65, 0.045, 2.0], [-4.75, 0.045, -0.24]);
        }

        // the rope it comes down on: from the tip of the tower through its ring to the bench. Let go,
        // it flies back up by itself
        if (b < 26.12) {
            const ring = Ball.top(C), k = E.in((b - 25.92) / 0.2), tip = [-6.1, 11.1, -11.6], end = V.lerp([-5.42, 0.4, 2.7], ring, clamp(k * 2.2)), mid = V.lerp(ring, tip, clamp(k * 1.6 - 0.6)), w = (n) => 0.05 * Math.sin(b * 160 + n) * E.bump(k);
            Gang.rope(F.lines, V.add(mid, [w(0), 0, 0]), tip, { sag: 0.25 * (1 - seg(b, 25, 25.1)) + 2.2 * E.bump(k), n: 20 }); if (k < 0.45) Gang.rope(F.lines, end, ring, { sag: 0.02 + 0.5 * k });
        }

        // ── the crowd: they come to see it, stand in its way, and part ──
        for (const n of Score.CROWD) {
            const w = S.CROWD[n](b), P0 = b < 25.3 ? Marks.pose(25, n, F.beat) : Folk.stand(n, { p: w.p, yaw: w.yaw }); Folk.walk(P0, w.m, { swing: E.io(w.v / 1.2) }); Moves.look(P0, V.lerp(C, [0, 1.2, 0], seg(b, 31.2, 31.5)));
            const P = Moves.mix(b < 25.3 ? Marks.pose(25, n, F.beat) : P0, b < 25.3 ? P0 : Marks.pose(33, n, F.beat), b < 25.3 ? seg(b, 25, 25.3) : seg(b, 32.7, 33)); P.p[1] += S.jump(n, b); Film.folk(F, n, P);
        }
        { const w = S.DOG(b), P = Purl.stand({ p: w.p, yaw: w.yaw }); Purl.trot(P, w.m); P.wag = Purl.wag(F.beat); if (b > 27.9 && b < 28.8) Purl.duck(P, seg(b, 27.95, 28.15) * (1 - seg(b, 28.5, 28.7))); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t }); }

        // ── she ──
        // the strumming hand leaves the strings with the chip still in it and goes to `side`, the guitar to
        // G1 (both in the frame `at`); 1 = there. Returns the chip
        const aside = (P, k, at, [G0, G1], side, curl = 0.35, pole = [-1, -0.3, -0.4]) => {
            const end = Chip.plectrum(P, { q }), B = Chip.unit(mm(Tris.rig(P).armR.H, frame([-0.1, 0.1, 0.03], [0, 0, -2.356])));
            P.guitar = 'world'; P.G = mm(at, frame(V.lerp(G0[0], G1[0], k), V.lerp(G0[1], G1[1], k)));
            P.hands = { ...P.hands, R: { M: Chip.glide(B, mm(at, side), k), curl: mix(0.62, curl, k), thumb: 0.9, pole } }; return mm(Chip.unit(Tris.rig(P).armR.H), mm(Chip.inv(B), end));
        };
        const hush = F.i === 2 ? 1 : 0, T = Tris.play(Tris.stand({ p: [F.i === 1 ? 0.42 : 0, 0, 0] }), hush ? 120 : F.beat, { amp: hush ? 0 : 1 }), q = Score.her(F.t).Q.handR ?? 0, duck = seg(b, 30.72, 30.95) * (1 - seg(b, 31.1, 31.25)), thud = b > 31.18 ? Math.exp(-(b - 31.2) * 9) * Math.sin(clamp((b - 31.18) / 0.3) * Math.PI) : 0;
        T.y -= 0.24 * duck + 0.16 * thud; T.lockSwing = [T.lockSwing[0], T.lockSwing[1] - 0.8 * duck]; if (F.i === 1) { const w = seg(b, 29.0, 29.6); T.look = [mix(-0.85, 0, w), mix(-0.1, 0.9, w)]; } if (b >= 30 && b < 31.2) T.look = [0, 0.8 * seg(b, 30.76, 30.9)];
        let chip = null;
        if (b >= 31.2) { T.lid = mix(0.25, 1, seg(b, 31.98, 32.12)); 
            // she has what she wanted, and she looks: the guitar is put aside, the hand feels how
            // round her own side is, and she stays there while the counter waits
            const d = seg(b, 32.16, 32.32) * (1 - seg(b, 32.7, 32.84)), pat = Math.sin(clamp((b - 32.42) / 0.16) * Math.PI) * d; T.look = [-0.85 * d, -0.9 * d]; T.tilt = [T.tilt[0] + 0.1 * d, T.tilt[1] - 0.16 * d, T.tilt[2] + 0.11 * d]; T.lockSwing = [T.lockSwing[0], T.lockSwing[1] - 0.25 * d];
            if (d > 0) chip = aside(T, d, Tris.rig(T).b0, [[[-0.1, -0.27, 0.53], [-0.06, 0.05, 0.32]], [[0.4, -0.36, 0.56], [-0.06, 0.2, 1.12]]], Tris.palm([-0.6 - 0.05 * pat, -0.06, 0.24], [0.42, -0.5, 0.7], [0.75, 0.1, -0.6]), 0.22);
            T.blink = E.bump((b - 32.78) / 0.09); }
        if (b < 31.2) { if (b > 30.55) Ball.hold(T, 0, { out: seg(b, 30.55, 30.95) }); if (b < 30) Ball.meet(F, T, { p: C }); else if (b < 31) {
                // she stops playing: the guitar comes down beside her, upright, and there is nothing
                // between her and what she sees. In the metal she is where the lens finds her whole,
                // facing us, and she goes up with the ball
                const k = seg(b, 29.98, 30.2) * (1 - seg(b, 30.74, 30.96)), nod = 0.13 * seg(b, 30.42, 30.56) * (1 - seg(b, 30.72, 30.84));
                const put = (P) => { P.tilt = [P.tilt[0], P.tilt[1], P.tilt[2] + nod]; return k > 0 ? aside(P, k, frame(P.p, [0, P.yaw, 0]), [[[-0.1, 0.97, 0.53], [-0.06, 0.05, 0.32]], [[0.84, 0.5, 0.2], [-0.05, 0.25, 1.5]]], frame([-0.76, 0.76 - 0.24 * duck, 0.06], [Math.PI, -0.35, 0])) : null; };
                const a = -0.56, TV = Tris.play(Tris.stand({ p: [C[0] + Math.sin(a) * 1.72, C[1] - 1.32, C[2] - Math.cos(a) * 1.72], yaw: -a }), 120, { amp: 0 }); put(TV); TV.look = [0, 0]; chip = put(T); Ball.meet(F, T, { p: C, pose: TV, as: Score.her(F.t).Q, grow: 1.32, tint: 0.03 });
            } else { Film.tris(F, T); Ball.draw(F, { p: C, ring: b < 31.17 }); } } else Ball.dress(F, T);
        // the curl comes up through the crown and tips the iron ring off behind her
        if (b >= 31.17 && b < 31.28) { const st = Song.bar(b) - Song.bar(31.17), c = b < 31.2 ? C[1] : 1.24; F.live.within(mm(frame([0.5 * st, Math.max(c, 1.24) + 1.3 * st - 6 * st * st, -2.9 * st], [0, 0, 0]), mm(frame([0, 1, 0], [-st * 7, 0, st * 2]), frame([0, -1, 0]))), Ball.hook); }
        const edge = { lines: F.lines, eye: F.cam.eye }; if (chip) Chip.draw(F.live, chip, { edge }); else Chip.strum(F.live, F.lines, T, { q, edge });
    },
});
