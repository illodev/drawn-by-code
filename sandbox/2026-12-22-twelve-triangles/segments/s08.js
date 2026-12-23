// 8 · HAUL 2: THE ARCADE (bars 43 to 51, refrain 2). The same four, the same knees, the same
// count as for the ball, for a thing that gets lighter every time one of its arches goes over
// her: it comes up like a wardrobe full of nothing, takes them off the ground, goes over her
// like a door frame and has to be sat on to come down. It lands without a sound. She stamps.
// Up to bar 48 the clock and the place of the load are Haul's; from there it is held in the
// middle of her last arch until it has gone over her, and then it flies home over the fountain.
Film.segment({
    id: 's08', from: 43, to: 51,
    shots: [[43, 'They heave as for the ball'], [45, 'Every arch leaves her richer'], [48, 'What the arch sees'], [49, 'It has to be sat on, and then she stamps']],
    setup() {
        const { V, frame, mm, mp, basis } = EarlyCG, { clamp, mix, path, seg, E } = Film, Q = Math.PI / 2, TAU = Math.PI * 2, X0 = Plaza.X0, BAY = Plaza.BAY;
        const turn = (a, b, u) => { let d = b - a; d -= TAU * Math.round(d / TAU); return a + d * u; };
        // somebody who goes somewhere: [[bar, x, z], …] → place, heading and metres walked (as in s06).
        // Nobody turns his back: he has none any more, so what lies behind him he walks to backwards
        function way(K, y0, y1) {
            const P = K.map(([b, x, z]) => [b, [x, 0, z]]), a = K[0][0], z = K.at(-1)[0], N = Math.max(2, Math.round((z - a) * 96)), M = [0]; let q = path(P, a);
            const ahead = (b, h) => Math.cos(turn(y0, y1, E.io((b - a) / (z - a))) - h) >= 0;
            for (let i = 1; i <= N; i++) { const b = a + ((z - a) * i) / N, r = path(P, b), d = V.sub(r, q); M.push(M[i - 1] + V.len(d) * (ahead(b, Math.atan2(d[0], d[2])) ? 1 : -1)); q = r; }
            return (b) => {
                const u = clamp((b - a) / (z - a)), x = u * N, i = Math.min(N - 1, Math.floor(x)), m = mix(M[i], M[i + 1], x - i), e = 0.02, d = V.sub(path(P, Math.min(z, b + e)), path(P, Math.max(a, b - e))), v = V.len(d) / (2 * e), w = E.io(v / 1.4);
                return { p: path(P, clamp(b, a, z)), yaw: turn(turn(y0, y1, E.io(u)), Math.atan2(d[0], d[2]) + (ahead(clamp(b, a, z), Math.atan2(d[0], d[2])) ? 0 : Math.PI), v < 1e-4 ? 0 : 0.8 * w), m, v };
            };
        }

        // ── where the arcade is: [dx, dy, z, tilt] ──
        // it weighs so little that it bobs: down on beats 1 and 3, up on 2 and 4. LOW: how high it is
        // when it is down, FLOAT: how much higher it goes
        const LOW = [[45, 0.07], [46, 0.13], [46.5, 0.27], [47, 0.56], [47.5, 0.88], [48, 1.06]], FLOAT = [[45, 0.15], [46, 0.2], [47, 0.24], [47.75, 0.22], [48, 0.16]];
        const HOME = -X0 - BAY / 2; // dx when the middle of its first bay is over x = 0
        const DX = [[48, -3.45], [48.25, -2.25], [48.45, -0.95], [48.6, -0.2], [48.72, -0.02], [49, 0]];
        const UP = [[49, 1.05], [49.12, 1.2], [49.28, 3.35], [49.4, 3.65], [49.55, 3.55], [49.64, 2.35], [49.8, 2.5], [49.9, 1.2], [50.05, 1.35], [50.15, 0.25], [50.25, 0]];
        const BACK = [[49, 3.75], [49.2, 4.0], [49.32, 5.2], [49.5, 8.2], [49.65, 10.2], [49.8, 11.1], [49.95, 11.3]];
        function load(b) {
            if (b < 45) { const L = Haul.at(2, b), h = b > 44 ? 0.09 * E.bump((b - 44) / 0.42) : 0; return [L[0], L[1], L[2], h]; }
            if (b < 48) { const L = Haul.at(2, b); return [L[0], path(LOW, b) + path(FLOAT, b) * (0.5 - 0.5 * Math.cos(b * 4 * Math.PI)), L[2], 0]; }
            if (b < 49) return [HOME + path(DX, b), Haul.at(2, b)[1], Haul.at(2, b)[2], 0];
            const w = Song.bar(b) - Song.bar(50.25); return [HOME * (1 - E.io((b - 49.1) / 0.95)), Math.max(0, path(UP, b)), Math.max(Plaza.Z, Plaza.LANE - path(BACK, b)), w > 0 ? 0.035 * Math.abs(Math.sin(w * 9)) * Math.exp(-w * 5) : 0.05 * seg(b, 49.7, 50)];
        }

        // ── the four, their backs against a pier, both hands on its edges ──
        // the pier, how high on it they hold (bars 43 to 45, and from 45 on), the first foot
        const CREW = { quoin: [1, 0.5, 1.9, 3], plinth: [3, 0.4, 1.3, 2], shim: [5, 0.52, 1.78, 1], lug: [7, 0.4, 1.24, 0] };
        const girth = (n) => Math.max(...Folk.SPEC[n].body.map((q) => q[0]));
        // a hand by its wrist w, where its fingers point and what its palm looks at
        const hand = (P, k, w, f, n, o = {}) => { f = V.norm(f); n = V.norm(V.sub(n, V.mul(f, V.dot(n, f)))); const z = V.mul(n, -1); P.hands[k] = { M: basis(V.cross(f, z), f, z, w), curl: 0.2, thumb: 0.5, spread: 0.1, ...o }; };
        function hold(P, L, g, { stretch = 1.12, lift = 1 } = {}) {
            const S = Folk.SPEC[P.who], G = S.handScale, px = X0 + BAY * CREW[P.who][0] + L[0], len = S.arm[0] + S.arm[1], W = {};
            for (const [k, d] of [['R', -1], ['L', 1]]) { W[k] = [px + d * (0.375 + 0.05 * G), L[1] + g, L[2] + 0.13]; hand(P, k, W[k], [0, 0.16, -1], [-d, 0, 0], { reach: len * stretch, pole: [d * 1.2, 0.1, 0.2], curl: 0.12, thumb: 0.15 }); }
            // the knees give, or the toes, until both arms get there
            for (let i = 0; i < 6 && lift; i++) {
                const M = Folk.rig(P).body; let e = 0;
                for (const [k, d] of [['R', -1], ['L', 1]]) { const s = mp(M, [d * S.shoulder[0], S.shoulder[1], 0]), v = V.sub(W[k], s), h2 = v[0] ** 2 + v[2] ** 2, r = Math.sqrt(Math.max(0.01, (len * 0.985) ** 2 - h2)); if (Math.abs(v[1]) > r) { const x = v[1] - Math.sign(v[1]) * r; if (Math.abs(x) > Math.abs(e)) e = x; } }
                if (Math.abs(e) < 0.004) break; P.y = clamp(P.y + e, S.hip * 0.42, S.hip * 1.08); if (e > 0 && P.y >= S.hip * 1.079) P.squash = Math.min(1.16, P.squash + e * 0.8); else if (e < 0 && P.y <= S.hip * 0.421) P.squash = Math.max(0.78, P.squash + e * 0.8);
            }
            return P;
        }
        const HEAVY = { brow: 0.9, mouth: -0.95, lid: 0.7 }, EASY = { brow: 0.18, mouth: 0.85, lid: 1, browLift: 0.4 };
        // bars 43 to 45: turn round, back to the stone, down, and up with everything they have
        function lift(n, b, beat) {
            const S = Folk.SPEC[n], [p, g, , k] = CREW[n], L = load(b), off = [p, 0.19 + girth(n) * S.deep], P = Folk.stand(n); Haul.walk(P, 2, b, { off, k, bend: 0.6 });
            const down = seg(b, 43.5, 43.85), up = seg(b, 44, 44.06, E.out), wow = E.bump((b - 44.02) / 0.42), deep = down * (1 - up), t = b - 44;
            P.y = S.hip * mix(1, 0.5, deep) * mix(1, 0.92, seg(b, 44.3, 44.6)); P.squash = mix(1, 0.86, deep) + 0.13 * wow; P.tilt[0] += 0.34 * deep + 0.1 * wow + 0.05 * up;
            const hop = 0.42 * E.bump((b - 44.03) / 0.33); P.p[1] += hop; if (hop) for (const f of Object.values(P.feet)) { f.pitch = 0.5 * E.bump((b - 44.03) / 0.33); }
            const face = (o, u) => { for (const q in o) P[q] = mix(P[q], o[q], u); }; face(HEAVY, down * (1 - up)); face({ brow: 0.8, mouth: -0.1, lid: 1.1, open: 0.9, browLift: 1.3 }, seg(b, 44.04, 44.12) * (1 - seg(b, 44.55, 44.75))); face(EASY, seg(b, 44.6, 44.85));
            P.look = [mix(-0.3, -0.55, seg(b, 44.6, 44.9)), mix(-0.1, 0.1, up)]; if (wow > 0.02) P.look = [0, 0.9 * wow];
            const H = hold({ ...P, tilt: [...P.tilt], hands: {} }, L, g), u = seg(b, 43.42, 43.58), R = Moves.mix(P, H, u); R.feet = P.feet; R.p = P.p;
            if (b >= 43.5) return R;
            // from the mark: about turn, in four steps
            const A = Marks.pose(43, n, beat), v = seg(b, 43.1, 43.46, (x) => x); Moves.turnAway(A, v, { by: n === 'shim' || n === 'lug' ? -Math.PI : Math.PI, n: 4 }); A.p = V.lerp(Marks.at(43)[n].p, [P.p[0], 0, P.p[2]], E.io(v));
            return v < 1 ? A : Moves.mix(A, R, seg(b, 43.46, 43.5));
        }
        // from 45 on they hang from the pink ledge, fingers over the top of it: it goes up and down once
        // every two beats and they after it, a little late. Whoever still can touches the paving with one toe
        // on 1 and 3 and kicks off; the short ones go first. LEDGE: its top, and how far it sticks out
        const LEDGE = [1.77, 0.11];
        function grips(P, L, { y = null, wide = null, over = 1 } = {}) {
            const S = Folk.SPEC[P.who], G = S.handScale, px = X0 + BAY * CREW[P.who][0] + L[0], len = S.arm[0] + S.arm[1], x = wide ?? clamp(S.shoulder[0] * 0.7, 0.2, 0.33), W = {};
            for (const [k, d] of [['R', -1], ['L', 1]]) { const h = y?.[k] ?? LEDGE[0]; W[k] = [px + d * x, L[1] + h + 0.02 - 0.17 * G, L[2] + LEDGE[1] + 0.05 * G]; hand(P, k, W[k], [0, 1, 0.04], [0, 0, -1], { reach: len * 1.12, pole: [d * 1.1, -0.2, 0.5], curl: 0.86 * over, thumb: 0.35, spread: 0.2 }); }
            return W;
        }
        const LATE = 0.34;
        function carry(n, b, beat) {
            const S = Folk.SPEC[n], [p, , , k] = CREW[n], t = Math.min(b, 47.999), w = Math.min(beat, 191.996), L = load(t), P = Folk.stand(n), B = Haul.body(2, t, [p, 0.2 + girth(n) * 0.8]);
            P.p = [B[0], 0, B[1]]; P.yaw = B[2]; const W = grips(P, L), phase = (w - LATE) * Math.PI, arm = (S.arm[0] + S.arm[1]) * 0.97;
            // how high the ledge takes his soles when he hangs from straight arms, and a moment ago
            const soles = (b) => load(b)[1] + LEDGE[0] + 0.02 - 0.17 * S.handScale + 0.1 - arm - S.shoulder[1] - S.hip * 1.02, air = Math.max(0, soles(Math.max(45, t - 0.03))), loose = seg(air, 0.0, 0.16), sw = Math.sin(phase) * mix(0.35, 1, loose);
            P.p[1] = air; P.y = Math.max(S.hip * 0.6, S.hip * 1.02 + Math.min(0, soles(t))); P.tilt = [P.tilt[0] - 0.05, P.tilt[1] - mix(0.8, 1.12, loose) + 0.14 * sw, P.tilt[2]]; P.squash = 1 + 0.06 * loose + 0.03 * Math.cos(phase) * loose;
            // he swings from his hands like a bell: the feet last
            P.over = [0.17 * sw, 0, 0]; P.pivot = W.R[1] - air;
            const two = Math.round(w / 2) * 2, d = w - two, on = air < 0.17 ? E.io((0.42 - Math.abs(d)) / 0.2) : 0, toe = (Math.round(w / 2) + k) % 2 ? 'R' : 'L';
            for (const [key, s, o] of [['R', -1, 0], ['L', 1, 0.5]]) {
                const c = (w / 2 + o + k * 0.3) * TAU, miss = n === 'plinth' || n === 'quoin' ? 1 : 0.55; // two of them run on nothing
                const f = { p: [s * 0.15, 0.09 + 0.1 * Math.sin(c * (miss > 0.9 ? 2 : 1)) + 0.05, 0.02 + 0.24 * miss * Math.cos(c * (miss > 0.9 ? 2 : 1)) - 0.16 * sw], pitch: 0.45 + 0.35 * Math.sin(c * (miss > 0.9 ? 2 : 1)), yaw: s * 0.1 };
                if (key === toe && on > 0) { const g = { p: [s * 0.12, -air + Folk.onToe(0.55, S.shoeScale ?? 1), clamp(-d * 1.15, -0.42, 0.42)], pitch: 0.55 }; f.p = V.lerp(f.p, g.p, on); f.pitch = mix(f.pitch, g.pitch, on); }
                P.feet[key] = f;
            }
            const f = (o, u) => { for (const q in o) P[q] = mix(P[q], o[q], u); }; f(EASY, 1); f({ brow: 0.75, mouth: -0.45, open: 0.55, browLift: 1.1, lid: 1.12 }, seg(air, 0.12, 0.4)); P.look = [0.25 * Math.sin(w * 0.8) + 0.1, mix(0.1, -0.8, loose)];
            return P;
        }
        // bar 48: up on both arms in one heave, until he stands on his hands' straight arms with his knees
        // up, over her curl and out of the picture; only then the hands go, and the shoes after them
        function climb(n, b, beat) {
            const S = Folk.SPEC[n], P = carry(n, 47.999, beat), L0 = load(47.999), L = load(b), up = seg(b, 48.0, 48.19), on = seg(b, 48.46, 48.78, (x) => x), y0 = P.p[1] - L0[1], y = mix(mix(y0, LEDGE[0] + 0.02 - 0.17 * S.handScale + 0.97 * (S.arm[0] + S.arm[1]) - S.shoulder[1] - S.hip, up), 3.88, E.io(on));
            P.p = [P.p[0] + L[0] - L0[0], L[1] + y, P.p[2] + L[2] - L0[2]]; P.over = [mix(P.over[0], 0, E.io(up * 3)), 0, 0]; P.squash = 1; P.look = [0, mix(-0.8, 0.8, up)]; P.tilt = [mix(P.tilt[0], 0.12, up), mix(P.tilt[1], -Q, up), 0];
            for (const [k, s] of [['R', -1], ['L', 1]]) P.feet[k] = { p: V.lerp(P.feet[k].p, [s * 0.13, 0.3 + 0.12 * E.bump(on * 2 - (k === 'R' ? 0 : 1)), 0.16], up), yaw: s * 0.15, pitch: mix(P.feet[k].pitch, 0.25, up) };
            const go = (o) => LEDGE[0] + 2.1 * E.io((b - 48.42 - o) / 0.2); grips(P, L, { y: { R: go(0), L: go(0.05) }, wide: 0.34 }); return P;
        }
        // on top of it, legs hanging over the edge; press 0..1
        const SEAT = { quoin: -6.3, plinth: -4.2, shim: 0.5, lug: 5.4 };
        const ride = (n, b, beat, press = 0.4, L = load(b)) => { const P = Gang.sitOn(n, { at: [SEAT[n] + L[0], L[1] + 3.88, L[2] + 0.24], yaw: 0, beat, k: CREW[n][3], press }); return P; };

        // ── she: another picture through every arch, each on what she has just been given ──
        // [bar, pose]; a pose changes the one of the band. g: her guitar, [roll of the neck, up]
        const free = (at, f, n) => ({ M: Tris.palm(at, f, n), curl: 0.05, spread: 0.9, thumb: 0 });
        const POSE = [
            [44, (T) => T], // she plays, and looks at what is coming
            [45.5, (T, k) => { T.feet = { R: { p: [-0.42, 0.5 + 0.06 * k, 0.6], yaw: -0.35, pitch: -1.0 }, L: { p: [0.2, 0, 0.02], yaw: 0.35, pitch: 0 } }; T.tilt = [-0.2, -0.12, -0.1]; T.shift = [0.12, 0]; T.look = [-0.4, -0.7]; }], // legs
            [46, (T, k) => { T.hands.R = free([-0.66, 2.36, 0.2], [-0.12 + 0.12 * k, 1, 0], [0, 0, 1]); T.y += 0.05; T.tilt = [-0.12, 0.1, -0.1 + 0.03 * k]; T.look = [-0.8, 0.85]; T.feet.R = { p: [-0.42, 0, 0], yaw: -0.4, pitch: 0 }; T.feet.L = { p: [0.42, 0, 0], yaw: 0.4, pitch: 0 }; }], // arms
            [46.5, (T, k) => { T.g = [0.98, 0.14]; T.tilt = [-0.34, -0.34, 0.16]; T.shift = [0, 0.1]; T.feet = { R: { p: [-0.34, 0, 0.32], yaw: -0.5, pitch: 0 }, L: { p: [0.36, 0.22 + 0.04 * k, 0.4], yaw: 0.3, pitch: -0.7 } }; T.look = [0.5, 0.5]; }], // guitar
            [47, (T, k) => { T.y -= 0.36; T.g = [-0.12, 0.02]; T.tilt = [0.16, 0.3, -0.1]; T.feet = { R: { p: [-0.74, 0, -0.1], yaw: -0.7, pitch: 0 }, L: { p: [0.72, 0, 0.3], yaw: 0.6, pitch: 0 } }; T.look = [-0.6, 0.2 + 0.2 * k]; }], // low
            [47.5, (T, k, u) => { const h = 0.62 * E.bump(clamp(u * 1.15)); T.p = [0, h, 0]; T.g = [0.5, 0.05]; T.tilt = [-0.2, -0.2, 0.12]; T.feet = { R: { p: [-0.42, 0.22 * E.bump(u), -0.3], yaw: -0.3, pitch: 0.9 * E.bump(u) }, L: { p: [0.4, 0.3 * E.bump(u), -0.2], yaw: 0.3, pitch: 0.8 * E.bump(u) } }; T.lockSwing = [0, -0.3 * E.bump(u)]; T.look = [0, 0.5]; }], // and up
            [48, (T) => T],
        ];
        const base = (beat, amp = 1) => Object.assign(Tris.play(Tris.stand(), beat, { amp }), { g: [0.32, 0] });
        const pose = (i, b, beat) => { const [t, f] = POSE[i], T = base(beat); T.feet = { R: { ...T.feet.R }, L: { ...T.feet.L } }; f(T, Math.cos(beat * Math.PI * 2), clamp((b - t) / 0.5)); return T; };
        function her(b, beat) {
            let i = 0; while (i + 1 < POSE.length && b >= POSE[i + 1][0]) i++; let T = pose(i, b, beat);
            // the change happens behind the pier, in four frames
            const w = 0.05; if (i + 1 < POSE.length && b > POSE[i + 1][0] - w && i) T = Tris.blend(T, pose(i + 1, b, beat), 0.5 * E.io((b - POSE[i + 1][0] + w) / w)); if (b < POSE[i][0] + w && i) T = Tris.blend(pose(i - 1, b, beat), T, 0.5 + 0.5 * E.io((b - POSE[i][0]) / w));
            if (b < 45.45) T.look = [mix(0, 0.8, seg(b, 44.95, 45.1)) - 1.4 * seg(b, 45.25, 45.4), 0.35];
            // the door frame goes over her: a quarter turn, and the neck of the guitar goes through it too
            const thin = seg(b, 48.44, 48.6) * (1 - seg(b, 48.88, 48.99)); T.yaw = -0.86 * thin; T.g = [T.g[0] + 0.45 * thin, T.g[1]]; if (b > 48.1 && b < 49) T.look = [mix(0, 0.6, thin), mix(0.2, 0.95, seg(b, 48.3, 48.6))];
            if (b >= 49) {
                // she waits for the thud, and there is none. Then one boot goes up
                const back = seg(b, 49.75, 49.95) * (1 - seg(b, 50.27, 50.36)), up = seg(b, 50.27, 50.43, E.out) * (1 - seg(b, 50.455, 50.5, E.in)), st = Song.bar(b) - Song.bar(50.5), hit = st > 0 ? Math.exp(-st * 7) : 0, joy = st > 0 ? 1 - seg(b, 50.8, 50.98) : 0;
                T.look = [-0.85 * back + 0.1 * up, 0.7 * (1 - seg(b, 49.1, 49.5)) + 0.45 * back - 0.8 * up + 0.7 * joy * seg(b, 50.53, 50.6)]; T.tilt = [T.tilt[0] - 0.12 * up + 0.1 * hit, T.tilt[1] - 0.42 * back, T.tilt[2] - 0.2 * up]; T.shift = [T.shift[0] + 0.17 * up, T.shift[1]];
                T.feet.R = { ...T.feet.R, p: [mix(T.feet.R.p[0], -0.66, up), 0.72 * up, mix(T.feet.R.p[2], 0.42, up)], pitch: -0.45 * up }; if (b > 50.25 && b < 50.95) T.feet.L = { ...T.feet.L, p: [T.feet.L.p[0], T.feet.L.p[1] * (1 - seg(b, 50.25, 50.3) + seg(b, 50.9, 50.95)), T.feet.L.p[2]], pitch: 0 };
                T.y += 0.05 * up - 0.24 * hit; T.squash = 1 - 0.12 * hit * Math.cos(st * 20); T.lockSwing = [T.lockSwing[0], T.lockSwing[1] - 0.5 * hit * Math.cos(st * 22) + 0.15 * up]; T.lid = 1 - 0.55 * hit * seg(st, 0, 0.04) + 0.12 * joy;
            }
            T.G = mm(Tris.rig(T).b0, frame([-0.1, -0.27 + T.g[1], Tris.B.d / 2 + 0.16], [-0.06, 0.05, T.g[0]])); T.guitar = 'world'; return T;
        }

        // ── the stamp: where the boot lands, how fast it runs through the square, and its stones ──
        const BOOT = [-0.36, 0, 0.12], WAVE = 9, STONES = [], seen = new Set(), dummy = { cam: { eye: [0, 5, 5] }, bar: 50.5, ground: [], style: {} };
        for (let x = -5.5; x <= 5; x += 0.24) for (let z = -5; z <= 3; z += 0.24) { const w = Gang.slab(dummy, [x, 0, z], 0.01); if (!w || seen.has(w.m.join())) continue; seen.add(w.m.join()); const d = Math.hypot(w.m[0] - BOOT[0], w.m[2] - BOOT[2]); if (d > 0.62 && d < 5.5) STONES.push({ q: w.q.map((p) => [p[0], 0, p[2]]), c: w.c, m: w.m, d }); }

        // ── ways ──
        // the thing sweeps the right of the square at bar 48.6 to 49.1 with its feet a metre up: each
        // of them has found a doorway to be in when it comes by
        const F43 = Marks.at(43), flat = (p) => [p[0], p[2]], DOOR = { bell: [2.35, 1.05], pear: [2.4, -1.75], egg: [4.45, 1.15], jug: [4.6, 0.15], bobbin: [4.65, -0.85], top: [4.65, -1.9], drum: [3.9, -2.8], skittle: [6.8, 0.95], bap: [6.95, -0.2], taper: [6.95, -1.35] };
        // and then they come round the case to look at her: from there the stamp throws them to their marks
        const NEAR = { bell: [3.0, -1.2], pear: [1.98, -1.62], jug: [2.25, -2.65], drum: [3.0, -2.35], egg: [3.35, -0.85], bobbin: [3.75, -1.7], skittle: [4.2, -0.3], top: [4.5, -2.2], bap: [5.1, -0.6], taper: [5.2, -1.6] }, VIA = { bell: [2.95, 0.1] };
        const CROWD = Object.fromEntries(Object.entries(DOOR).map(([n, q], i) => [n, way([[47.1 + 0.05 * i, ...flat(F43[n].p)], [47.9 + 0.05 * i, ...q], [49.3 + 0.02 * i, ...q], ...(VIA[n] ? [[49.65, ...VIA[n]]] : []), [50.05 + 0.02 * i, ...NEAR[n]]], F43[n].yaw, Math.atan2(-NEAR[n][0], -NEAR[n][1]))]));
        return { way, load, lift, carry, climb, ride, SEAT, hold, hand, CREW, CROWD, girth, her, BOOT, WAVE, STONES };
    },
    draw(F, S) {
        const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, path, E } = Film, CUT = [43, 45, 48, 49, 51.1], b = clamp(F.bar, CUT[F.i], CUT[F.i + 1] - 1e-6), L = S.load(b), X0 = Plaza.X0, BAY = Plaza.BAY, GANG = Object.keys(S.CREW);

        // ── the camera: Haul's; in the turn it rides in the middle of the last bay ──
        F.style = Haul.style(2, b); F.cam = Haul.cam(2, b);
        if (F.i === 0) F.cam = { eye: path([[43, [-8.35, 0.17, -4.7]], [44, [-8.35, 0.17, -4.6]], [45, [-8.2, 0.17, -3.3]]], b), at: path([[43, [-4.2, 1.12, -8.15]], [44, [-4.2, 1.15, -8.15]], [44.2, [-4.2, 1.36, -8.1]], [44.5, [-4.15, 1.2, -7.9]], [45, [-3.9, 1.1, -6.9]]], b), fov: 0.84 };
        if (F.i === 2) { const u = F.sb, x = X0 + BAY / 2 + L[0]; F.cam = { eye: [x + mix(0.7, 0.24, E.io(u / 0.7)), mix(1.35, 1.3, u), L[2] + mix(4.1, 3.4, E.io(u))], at: [mix(-0.4, 0, E.io(u / 0.7)), mix(1.85, 1.62, u), 0], fov: 0.94 }; }
        const st = Song.bar(b) - Song.bar(50.5), hop = (n) => (b >= 50.5 ? Marks.hop(n, b * 4) * (n === 'purl' || n in Folk.SPEC ? 1 : 2.4) : 0), wet = hop('fountain');
        Marks.town(F, { skip: ['arcade', 'balls', ...(wet ? ['jets'] : [])], case: { p: [1.42, hop('case'), -0.35] } });
        // an arch that is about to be sold shows three cuts on the way from round to square
        const q = {}; for (let k = 0; k < 8; k++) { const t = Score.PASS(k), n = 'arch' + (7 - k); if (b > t - (k === 7 ? 0.14 : 0.07) && b < t) q[n] = 1; }
        const A = Plaza.arcade(F, { dx: L[0], dy: L[1], z: L[2], tilt: L[3], q, skip: ['balls'] }); 
        // what is left of the nine balls lies where the four have to put their feet: out of the way
        // with it, and back with the stamp
        { const i0 = F.cast.length; Plaza.balls(F, { up: false }); for (let k = 0; k < 9 && i0 + k < F.cast.length; k++) { const c = F.cast[i0 + k], u = k % 2 ? seg(b, 43.12, 43.4) * (1 - seg(b, 50.52, 50.9)) : 0, h = Marks.hop('knob' + k, b * 4), M = [...c.M]; M[3] += 0.84 * u; M[7] += h + 0.16 * E.bump((b - 43.12) / 0.2) * (k % 2); M[11] += 0.25 * u; F.cast[i0 + k] = { s: c.s, M }; } }

        // ── the stamp: bar 50.5. Everything that stands jumps, and light runs out from her boot ──
        if (st > 0) {
            for (const [n, k] of [['column', 'fountain'], ['basin', 'fountain'], ['water', 'fountain'], ['bowl', 'fountain'], ['trunk', 'tree'], ['leaves', 'tree'], ['lamp', 'lamp'], ...Plaza.ORANGES.map((_, i) => ['orange' + i, 'tree'])]) { const q = Score.thing(n, F.t), i = q < 0 ? -1 : F.cast.indexOf(Plaza.mesh(n, q)); if (i >= 0) F.cast[i] = { s: F.cast[i], M: frame([0, hop(k), 0]) }; }
            if (wet) F.loose.within(frame([0, wet, 0]), (s) => Plaza.jets(s, F.t, Score.thing('jets', F.t)));
            for (const [d, a] of [[0, 1], [0.06, 0.6], [0.12, 0.35]]) { const w = st - d; if (w <= 0 || w > 0.7) continue; const R = 0.35 + S.WAVE * w, c = a * (1 - w / 0.7), n = 72, at = (i) => [S.BOOT[0] + Math.sin((i / n) * 6.28318) * R, 0.02, S.BOOT[2] + Math.cos((i / n) * 6.28318) * R]; for (let i = 0; i < n; i++) F.lines.line(at(i), at(i + 1), V.lerp(EarlyCG.rgb('#e0ab8c'), EarlyCG.rgb('#fff6cf'), c), 0.8 + 3.6 * c); }
            Gang.slab(F, S.BOOT, 0.09 * Math.exp(-st * 6));
            // one ring of paving after another, and the heap with them
            const hole = EarlyCG.soup().look({}); for (const { q, c, m, d } of S.STONES) { const w = st - d / S.WAVE, h = w > 0 && w < 0.3 ? (m[2] > -0.35 && Math.abs(m[0]) < 2.6 ? 0.1 : 0.36) * E.bump(w / 0.3) * Math.exp(-d * 0.2) : 0; if (h < 0.004) continue; const a = 0.5 * h * ((d * 7) % 1 - 0.5), up = q.map((p) => [p[0], h + a * (p[0] - m[0]), p[2]]), y = 0.004; hole.color(c.map((v) => v * 0.42)).quad(...q.map((p) => [p[0], y, p[2]])); F.people.color(c).look({}).quad(...up); F.people.color(c.map((v) => v * 0.72)); up.forEach((p, i) => { const e = up[(i + 1) % 4]; F.people.quad([p[0], p[1] - 0.07, p[2]], [e[0], e[1] - 0.07, e[2]], e, p); }); } F.ground.push(hole);
            const N = Math.floor(Score.heap(F.t)); for (let i = 0; i < 260; i++) { const k = Film.hash(i, 1), v = 1.6 + 2.6 * Film.hash(i, 2), h = v * st - 4.9 * st * st; if (h < 0 || !N) continue; const o = Props.coin(Math.max(0, N - 1 - i * 5)), g = st * (6 + 9 * k), M = frame([0, h, 0]), c = Film.cen(o.c), cs = Math.cos(g), sn = Math.sin(g); F.loose.color(o.col).look({ single: 1 }); const t = o.c.map((p) => { const e = V.sub(p, c); return V.add(c, [e[0] * 1.3, e[1] * cs - e[2] * sn + h, e[1] * sn + e[2] * cs]); }); F.loose.tri(...t).tri(t[0], t[2], t[1]); }
        }

        // the rope Quoin threw down at the end of s07 lies where it fell
        Props.coil(F, { M: frame([-5.55, hop('fountain') * 0.4, -7.1]), flat: true, r: 0.3, turns: 7 });

        // ── the four ──
        for (const n of GANG) {
            const [p, , , k] = S.CREW[n]; let P;
            if (F.i === 0) P = S.lift(n, b, F.beat);
            else if (F.i === 1) P = S.carry(n, b, F.beat);
            else if (F.i === 2) P = S.climb(n, b, F.beat);
            else if (st < 0) P = S.ride(n, b, F.beat);
            else { P = S.ride(n, b, F.beat); const m = Marks.at(51)[n].p, y0 = P.p[1], u = clamp(st / (Song.bar(51) - Song.bar(50.5))), y1 = Marks.hop(n, 204), t1 = Song.bar(51) - Song.bar(50.5), v = (y1 - y0 + 4.5 * t1 * t1) / t1; // thrown off, and still falling on the cut
                P = Moves.mix(P, Marks.pose(51, n, F.beat), seg(b, 50.56, 50.95)); P.p = [mix(S.SEAT[n], m[0], u), y0 + v * st - 4.5 * st * st, mix(L[2] + 0.24, m[2], E.out(u))]; P.open = Math.max(P.open, 0.8 * E.bump(u)); P.browLift = Math.max(P.browLift, 1.2 * E.bump(u)); const a = E.bump(clamp(u * 1.1)); for (const [k, d] of [['R', -1], ['L', 1]]) if (a > 0.02) Moves.arm(P, k, { out: mix(0.4, 2.5, a) + 0.3 * d * Math.sin(st * 14), fwd: 0.2 }); }
            Gang.show(F, P);
        }

        // ── the crowd ──
        for (const n of Score.CROWD) {
            const w = S.CROWD[n](b), P0 = Folk.stand(n, { p: w.p, yaw: w.yaw }); Folk.walk(P0, w.m, { swing: E.io(w.v / 1.2) }); Moves.look(P0, b > 48.2 && b < 49.6 ? [w.p[0], 3, L[2]] : b < 47.5 && b > 44.5 ? [mix(2, -3, seg(b, 45, 47.5)), 1.6, 2.7] : [0, 1.2, 0]);
            let P = b < 43.3 ? Moves.mix(Marks.pose(43, n, F.beat), P0, seg(b, 43, 43.3)) : P0;
            if (st > 0) { const M = Marks.pose(51, n, F.beat), u = clamp(st / (Song.bar(51) - Song.bar(50.5))), a = E.bump(clamp(u * 1.15)); P = Moves.mix(P0, M, seg(b, 50.52, 50.97)); P.p = [mix(w.p[0], M.p[0], u), hop(n), mix(w.p[2], M.p[2], u)]; P.browLift = Math.max(P.browLift, 1.3 * a); P.open = Math.max(P.open, 0.9 * a); P.lid = 1 + 0.12 * a; for (const [k, d] of [['R', -1], ['L', 1]]) { Moves.arm(P, k, { out: mix(0.3, 2.65, a ** 0.6) + 0.2 * d * Math.sin(st * 12 + w.p[0]), fwd: 0.15 }); P.feet[k] = { p: [d * (0.2 + 0.14 * a), 0, 0.02 + 0.12 * d * a], yaw: d * 0.25, pitch: 0.5 * a }; } }
            Film.folk(F, n, P);
        }
        { const m = Marks.at(43).purl, P = Purl.stand({ p: [m.p[0], hop('purl'), m.p[2]], yaw: m.yaw }); P.wag = Purl.wag(F.beat); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t }); }

        // ── she ──
        const T = S.her(b, F.beat); Film.tris(F, T); F.mirrorAt = [0, 1.15, 0]; Chip.strum(F.live, F.lines, T, { q: Score.her(F.t).Q.handR ?? 0 });

        // ── what each arch leaves her: the triangles of its curve ──
        for (let k = 0; k < 8; k++) {
            const t = Score.PASS(k), a = 7 - k; if (b < t || b > t + 0.3) continue; const to = [[-0.3, 0.55, 0], [-0.62, 1.35, 0.2], [0, 1.0, 0.55]][k];
            for (let i = 0; i < 44; i++) {
                const h = Film.hash(i, k), dep = t + 0.07 * (i / 44), land = dep + 0.13 + 0.07 * h, u = (b - dep) / (land - dep); if (u >= 1) continue; const an = (Math.PI * (i + 0.5)) / 44, c = mp(A.bay[a], [X0 + BAY * (a + 0.5) + Math.cos(an) * 0.78, 1.75 + Math.sin(an) * 0.8, Plaza.Z + 0.02]), z = 0.07, S3 = (p) => [V.add(p, [-z, -z, 0]), V.add(p, [z, -z, 0]), V.add(p, [0, z, 0])];
                const e = to ? [to[0] * (i % 2 && k < 2 ? -1 : 1) + 0.3 * (h - 0.5), to[1] + 0.4 * (Film.hash(i, 9) - 0.5), to[2]] : [1.42 + 1.1 * (h - 0.5), 0.35, 0.1]; Film.fly(F.air, S3(c), S3(e), EarlyCG.rgb(i % 3 ? '#efdcb8' : '#e39a86'), EarlyCG.rgb(k === 2 ? '#ffc23d' : k < 2 ? '#48d8c8' : '#ffc23d'), Math.max(0, u), h, { lift: 0.1, size: 1.25, scatter: 0.7 });
            }
        }
    },
});
