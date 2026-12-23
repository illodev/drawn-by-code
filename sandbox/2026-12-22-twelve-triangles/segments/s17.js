// 17 · THIRTEEN (bars 125 to 129.6). The light goes out of the film the way it came in. The ball
// keeps the round one; the lamplighter gives the square six windows; she puts the guitar of light
// away before it is dark, and walks home through the stone. The last thing seen answers the first:
// one triangle that turns, is a face, is a line, and from behind is not there.
Film.segment({
    id: 's17', from: 125, to: 130.9,
    shots: [[125, 'The ball keeps the round one, and the lamps are lit'], [126.5, 'She puts the guitar away and the light goes'], [127.8, 'A walk goes through stone']],
    setup() {
        const { V, frame, mm, mp } = EarlyCG, Z = Plaza.Z, back = Z - 0.55, HALF = Math.PI / 2, TAU = Math.PI * 2;
        // light through stone, as in segments/s03.js: in the air lines like any others, and where
        // stone is in front of them the same lines, on the same rays, on the face of the stone
        const solid = (x, y) => { if (y > 3.9 || y < 0 || x < Plaza.X0 - 0.4 || x > Plaza.X0 + Plaza.BAY * Plaza.NB + 0.4) return false; const d = x - Plaza.X0, c = Math.abs(d - Plaza.BAY * (Math.floor(d / Plaza.BAY) + 0.5)); return !(c < 0.78 && (y < 1.75 || Math.hypot(c, y - 1.75) < 0.78)); };
        const on = (e, p, z) => { const k = (z - e[2]) / (p[2] - e[2]); return [e[0] + (p[0] - e[0]) * k, e[1] + (p[1] - e[1]) * k, z]; };
        const hidden = (e, p) => p[2] < Z - 0.01 && [Z, (Z + Math.max(back, p[2])) / 2, Math.max(back, p[2])].some((z) => { const q = on(e, p, z); return solid(q[0], q[1]); });
        const hex = (c) => '#' + c.map((v) => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, '0')).join('');
        const through = (F, w) => {
            const e = F.cam.eye, a = w.a, N = 72;
            for (const rim of [1, 0]) for (let i = 0; i < a.length; i += N) {
                const p = a.slice(i, i + 3), q = a.slice(i + 3, i + 6), col = hex(a.slice(i + 8, i + 11)), wd = a[i + 11], n = Math.max(1, Math.ceil(V.len(V.sub(q, p)) / 0.03));
                let s = p, was = hidden(e, p);
                for (let k = 1; k <= n; k++) {
                    const c = V.lerp(p, q, k / n), h = hidden(e, c); if (h === was && k < n) continue;
                    if (was && rim) { const l = Math.min(0.45, 0.035 / (V.len(V.sub(c, s)) + 1e-6)), x = s === p ? s : V.lerp(s, c, l), y = k === n ? c : V.lerp(c, s, l); F.lines.line(on(e, x, Z + 0.17), on(e, y, Z + 0.17), '#1c1226', wd + 5); } else if (was) F.xray.line(on(e, s, Z + 0.2), on(e, c, Z + 0.2), col, wd * 1.3); else if (!rim) F.xray.line(s, c, col, wd);
                    s = h && !was ? V.lerp(p, q, (k - 1) / n) : c; was = h; // on the stone it begins a hair early, so that no line breaks at the edge
                }
            }
        };
        // a hand of light in the wrist frame H (fingers y, palm −z), t 1 the left one and −1 the
        // right: each finger is wrist, knuckle, joint, tip; the first is the thumb
        const SHAPE = {
            open: [[[0.1, 0.07, -0.02], [0.14, 0.13, -0.03], [0.15, 0.18, -0.035]], [[0.07, 0.12, 0], [0.078, 0.2, -0.005], [0.08, 0.265, -0.015]], [[0, 0.13, 0], [0, 0.215, -0.005], [0, 0.285, -0.015]], [[-0.07, 0.12, 0], [-0.078, 0.195, -0.005], [-0.08, 0.255, -0.015]]],
            fist: [[[0.1, 0.05, -0.03], [0.085, 0.075, -0.1], [0.05, 0.07, -0.16]], [[0.065, 0.105, -0.045], [0.065, 0.125, -0.12], [0.06, 0.06, -0.155]], [[0, 0.11, -0.045], [0, 0.13, -0.125], [0, 0.06, -0.16]], [[-0.065, 0.105, -0.045], [-0.065, 0.12, -0.12], [-0.06, 0.055, -0.15]]],
            pinch: [[[0.1, 0.06, -0.03], [0.125, 0.135, -0.075], [0.082, 0.2, -0.112]], [[0.065, 0.12, 0], [0.085, 0.205, -0.02], [0.078, 0.216, -0.094]], [[0, 0.13, 0], [-0.008, 0.215, -0.03], [-0.016, 0.275, -0.08]], [[-0.065, 0.115, 0], [-0.092, 0.19, -0.022], [-0.118, 0.25, -0.06]]],
        };
        // the strumming hand of cast/chip.js in the same words, so that one can become the other
        const at = (a, r, z) => [0.03 - (a + r) * Math.SQRT1_2 - 0.1, 0.03 + (r - a) * Math.SQRT1_2 - 0.12, z - 0.025], fin = (r, l) => [at(0.03, r, 0.05), at(0.045 + 0.03 * l, r, 0.025), at(0.06 + 0.06 * l, r * 0.98, 0)];
        SHAPE.strum = [[at(0, 0.142, 0.03), at(0.07, 0.142, 0.012), at(0.112, 0.112, -0.012)], fin(0.078, 0.94), fin(0, 1.05), fin(-0.078, 0.85)];
        const PAD = [0.08, 0.208, -0.103], hand = (w, H, t, A, B = A, u = 0, col = Tris.K.limb) => A.forEach((f, i) => w.path([mp(H, [0, -0.02, 0]), ...f.map((q, j) => { const v = V.lerp(q, B[i][j], u); return mp(H, [v[0] * t, v[1], v[2]]); })], col, 2.8));
        const wrist = (at, y, z) => { y = V.norm(y); const x = V.norm(V.cross(y, z)); return EarlyCG.basis(x, y, V.cross(x, y), at); };
        // the plum it all goes out in, a little more open than the end of the evening, or the
        // stone she walks through would not be seen; and the evening that goes down to it in steps
        // of half a beat, the top band of the sky first
        const PLUM = { ...Look.PLUM, ambUp: [0.2, 0.145, 0.27], ambDn: [0.15, 0.108, 0.215], sky: ['#34233f', '#2a1c36', '#1f152c', '#160f21'].map(EarlyCG.rgb), haze: EarlyCG.rgb('#2a1c37'), hazeFrom: 5 };
        const evening = (u) => ({ ...Look.blend(Look.LAST, PLUM, u), sky: Look.LAST.sky.map((c, i) => V.lerp(c, PLUM.sky[i], Film.E.io(Film.clamp(u * 1.6 - (3 - i) * 0.2)))) });
        const plum = (u) => { const g = EarlyCG.rgb('#0d0814'), L = Look.blend(PLUM, { ...PLUM, ambUp: [0, 0, 0], ambDn: [0, 0, 0], key: [0, 0, 0], sky: [g, g, g, g], haze: V.mul(g, 1 / 0.75) }, u); return { ...L, hazeFrom: PLUM.hazeFrom - 65 * Math.min(1, u * 1.4) }; };
        // the two wheels of people round her and round the fountain, as they were left at bar 125
        const PITCH = 3.1, A = [0.8, 0.4], B = [Plaza.F[0], Plaza.F[2]], WHO = [['bell', 'top', 'egg', 'jug'], ['pear', 'drum', 'bobbin', 'skittle', 'bap']], SPOT = { plinth: [4.7, -1.75], shim: [-3.9, 2.2], lug: [4.4, 0.75], quoin: [-2.1, 1.0] };
        const l = Math.hypot(B[0] - A[0], B[1] - A[1]), u = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], n = [-u[1], u[0]];
        WHO.forEach((who, w) => who.forEach((name, i) => { const N = w ? 6 : 4, r = (N * PITCH) / TAU, f = (w ? 0.8 : 0.4) / r + (TAU * (i + (w ? 0.5 : 0))) / N, C = w ? B : A, s = w ? -1 : 1; SPOT[name] = [C[0] + (s * u[0] * Math.cos(f) + n[0] * Math.sin(f)) * r, C[1] + (s * u[1] * Math.cos(f) + n[1] * Math.sin(f)) * r]; }));
        // the six windows at the foot of the houses behind the lens, from our left to our right
        const WINDOWS = [[3.567, 0.66], [2.5, 0.66], [1.433, 0.66], [0.2, 0.726], [-0.8, 0.726], [-1.8, 0.726]];
        const turn = (P, Q, k) => Chip.glide(P, Q, k);
        return { V, frame, mm, mp, HALF, TAU, Z, through, on, hidden, SPOT, WINDOWS, turn, SHAPE, PAD, hand, wrist, evening, plum, hex };
    },
    draw(F, S) {
        const { V, frame, mm, mp, HALF, TAU, Z, through, on, hidden, SPOT, WINDOWS, turn, SHAPE, PAD, hand, wrist, evening, plum, hex } = S, { E, seg, mix, path, clamp } = Film, b = F.bar, beat = F.beat, line = (v) => clamp(v);
        const P0 = (p, y) => [p[0], y, p[2]], END = { eye: [0.10365, 0.09013, 1.46545], roll: 0.04434 }; // the last hairline lies on the very pixels of the first one, second 0 of s01
        // the thirteenth: whatever the light does, it is there. In a hand it stands on its base
        // between finger and thumb, like the flame of a candle
        const chip = (M, glow, wall = false) => {
            const c = Chip.home().c.map((q) => mp(M, q)), e = V.norm(V.sub(F.cam.eye, Chip.org(M))), k = V.dot(e, V.norm(Chip.col(M, 2)));
            const L = F.style ?? Look.at(F.bar), h = clamp((V.len(V.sub(F.cam.eye, Chip.org(M))) - L.hazeFrom) / 60, 0, 0.75), col = EarlyCG.rgb('#ff8a4e').map((v, i) => (v - h * L.haze[i]) / (1 - h)); // no haze takes it
            F.people.color(col).look({ single: 1, glow }).tri(...(wall && c.some((q) => hidden(F.cam.eye, q)) ? c.map((q) => on(F.cam.eye, q, Z + 0.24)) : c)); F.people.look({});
            if (k > -0.02 && k < 0.12) { const d = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => [c[i], c[j], V.len(V.cross(e, V.sub(c[j], c[i])))]).sort((x, y) => y[2] - x[2])[0]; F.lines.line(d[0], d[1], '#ff8a4e', 1.9 * (1 - Math.max(0, k) / 0.14)); }
        };
        const toes = (P) => { for (const f of Object.values(P.feet)) f.p = [f.p[0], f.p[1] + Math.max(0, 0.26 * Math.sin(f.pitch ?? 0) - 0.022), f.p[2]]; };
        const candle = (H, t, yaw, roll = 0) => { const p = mp(H, [PAD[0] * t, PAD[1], PAD[2]]), up = [Math.sin(roll), Math.cos(roll), 0], k = Chip.SIZE.hand; return Chip.scl(Chip.face(up, [Math.sin(yaw), 0, Math.cos(yaw)], V.add(p, V.mul(up, 0.125 * k))), k); };

        // ── beside the ball ────────────────────────────────────────────────────────────────
        const ball = () => {
            const D = Math.PI / 180, O = Ball.TOP, t = V.sub([0, 1, 0], O), n = V.norm(t), up = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))), h = V.norm(V.cross([0, 1, 0], n));
            const sg = mix(58, 62, F.u) * D, ph = mix(66, 78, F.u) * D, d = 2.7, a = Math.PI - sg - Math.asin((d * Math.sin(sg)) / V.len(t)), w = V.add(V.mul(up, Math.cos(ph)), V.mul(h, Math.sin(ph))), eye = V.add(O, V.mul(V.add(V.mul(n, Math.cos(a)), V.mul(w, Math.sin(a))), d));
            const q = V.add(V.mul(V.norm(V.sub(O, eye)), 0.44), V.mul(V.norm(V.sub([0, 1.6, 1.5], eye)), 0.56)); F.cam = { eye, at: V.add(eye, V.mul(q, 10)), fov: 1.16 };
            Marks.town(F);
            for (const [name, [x, z]] of Object.entries(SPOT)) Film.folk(F, name, Moves.dance(name, beat, { p: [x, 0, z], yaw: Math.atan2(-x, -z), amp: 0.6 }));
            const D2 = Purl.stand({ p: [0.8, 0, 2.15], yaw: Math.PI - 0.1 }); Purl.wag(beat); Purl.draw(F.people, D2, Score.n('purl', F.t), { t: F.t });
            // one a beat: he bends to the next, it lights, and its light lies on the paving
            const k = beat - 500, i = clamp(Math.floor(k), 0, 5), f = k - i, X = (j) => WINDOWS[clamp(j, 0, 5)][0] + 0.62;
            const go = E.io((f - 0.35) / 0.45), x = mix(X(i), X(i + 1), i < 5 ? go : 0), low = Math.max(1 - E.io((f - 0.18) / 0.3), i < 5 ? E.in((f - 0.68) / 0.32) : 0), T = Folk.stand('taper', { p: [x, 0, 10.85], yaw: Math.PI * 0.94 });
            T.bend = { a: 1.75 * low, k: 1, dir: HALF }; Moves.step(T, 'R', [-0.12, 0.1 * Math.sin(Math.PI * go)]); Film.folk(F, 'taper', T);
            WINDOWS.forEach(([wx, wy], j) => {
                const on = clamp((k - j) / 0.12 + 0.34); if (k < j - 0.02) return; const z = 11.47, s = F.loose;
                s.color(V.lerp(EarlyCG.rgb('#ffb648'), EarlyCG.rgb('#fff0c0'), clamp(1 - (k - j) * 1.5))).look({ glow: 1 }).quad([wx + 0.24, wy - 0.36, z], [wx - 0.24, wy - 0.36, z], [wx - 0.24, wy + 0.36, z], [wx + 0.24, wy + 0.36, z]);
                const L = 3.2 * E.out(on), g = (u2, v) => [wx + u2, 0.012, 11.4 - v]; s.color('#f0a45c').look({ glow: 0.75 }).quad(g(-0.24, 0.05), g(0.24, 0.05), g(0.47, L), g(-0.47, L)); s.look({});
            });
            const P = Props.hook(Tris.play(Tris.stand(), beat), 'L'); Ball.meet(F, P, { p: O, grow: 7 });
        };

        // ── the guitar goes in, the lid shuts, and she is light again ──────────────────────
        const pack = () => {
            const q = beat - 506, lay = seg(q, 0.04, 1.0), off = seg(q, 0.98, 1.3), shut = seg(q, 1.32, 1.77, (v) => clamp(v) ** 2), take = seg(q, 1.8, 2.1), lift = seg(q, 2.1, 2.62), go = seg(q, 2.42, 3.0), s = 0.62 * Math.max(0, q - 2.5) * 1.02;
            const steps = Math.min(10, Math.floor(q * 2)), lev = (steps + E.io(((q * 2) % 1) / 0.5)) / 10; F.style = evening(clamp(lev));
            const yaw = mix(0, -2.72, go), p = [Math.sin(-2.72) * s, 0, Math.cos(-2.72) * s], rock = q > 2.5 ? 0.17 * Math.abs(Math.sin((q - 2.98) * Math.PI)) : 0;
            F.cam = { eye: [mix(1.7, 1.45, F.u), 0.95, mix(4.75, 5.0, F.u)], at: [mix(0.55, 0.45, F.u), 1.32, -0.2], fov: 0.74 }; Marks.town(F, { case: false });
            const T0 = Tris.play(Tris.stand({ p: [p[0], rock, p[2]], yaw }), Math.min(beat, 506.2), { amp: 1 - lay }), bow = Math.max(E.bump(seg(q, 0.3, 1.75, line)), E.bump(seg(q, 1.6, 2.6, line)));
            T0.tilt = [T0.tilt[0] + 0.16 * bow, T0.tilt[1] + 0.3 * bow, -0.24 * bow + 0.05 * Math.sin((q - 2.98) * Math.PI) * go]; T0.look = [0.8 * bow, -0.8 * bow];
            // the guitar goes round in front of her and lies down, shorter as it lies: it is only light
            const home = frame(Plaza.CASE, [0, -0.42, 0]), G0 = Tris.rig(T0).G, C1 = mm(home, frame([-0.22, 0.115, 0.02], [-HALF, 0, 0])).map((v, i) => (i % 4 === 3 ? v : v * 0.6));
            const arc = Math.sin(Math.PI * Math.min(1, lay * 1.05)), G = Chip.scl(turn(G0, C1, lay), mix(1, 0.6, lay)); G[7] += 0.16 * arc; G[11] += 0.5 * arc;
            // the left hand: neck, lid, handle, and the case hanging from it
            const bar = mp(home, [-0.05, 0.1, 0.385]), hz = Chip.col(home, 2), R = frame(P0(p, rock), [0, yaw, 0]);
            const NECK = Tris.rig({ ...T0, guitar: 'world', G }).armL.H, LID = mm(frame([0, 0.183, -0.27], [-1.92 * (1 - shut), 0, 0]), Tris.palm([0.12, 0.085, 0.53], [-0.35, 0, -1], [0, -1, 0]));
            const GRAB = wrist(V.add(bar, V.add([0, 0.085, 0], V.mul(hz, 0.105))), [0, -1, 0], hz), HANG = mm(R, wrist([0.8, 0.88, 0.1], [0, -1, 0], [1, 0, 0]));
            const over = Chip.at(GRAB, V.add(Chip.org(GRAB), [0, 0.3 * (1 - take), 0]));
            const HL = q < 1.3 ? turn(NECK, mm(home, LID), off) : q < 1.8 ? mm(home, LID) : q < 2.1 ? turn(mm(home, LID), over, take) : turn(GRAB, HANG, lift); if (q >= 2.1) HL[7] += 0.1 * Math.sin(Math.PI * lift);
            const P = { ...T0, guitar: q < 1.76 ? 'world' : 'none', G, hands: { ...T0.hands } };
            if (q >= 0.98) P.hands.L = { M: HL, grip: 'light', reach: 1.9, pole: [1, 0.3 * (1 - lift), -0.2] };
            // the right one has the triangle, and holds it up
            const A0 = Tris.rig(T0).armR, S0 = Chip.at(A0.H, V.add(A0.w, V.mul(Chip.col(A0.H, 1), 0.02))), FLAME = mm(R, wrist([mix(-0.84, -0.92, go), 1.16 + 0.03 * Math.sin(q * Math.PI), mix(0.32, 0.12, go)], [0.12, 1, 0.12], [-0.25 * go, 0, -1 + 1.2 * go])), up = seg(q, 0.02, 0.62);
            P.hands.R = { M: turn(S0, FLAME, up), grip: 'light', reach: 1.2, pole: [-1, -0.5, -0.2] };
            if (q < 1.95) Props.hook(P, 'L'); else { const H = Props.hook(Tris.stand({ p: P.p, yaw: P.yaw }), 'L').feet.L, W = Tris.walk({ ...P }, s, { stride: 0.62, arms: false }).feet, k = seg(q, 1.95, 2.3); const to = (a, b) => ({ p: V.lerp(a.p, b.p, k), yaw: mix(a.yaw ?? 0, b.yaw ?? 0, k), pitch: mix(a.pitch ?? 0, b.pitch ?? 0, k) }); P.feet = { R: to(P.feet.R, W.R), L: to(H, W.L) }; }
            toes(P); const r = Tris.rig(P); Film.tris(F, P);
            if (q >= 0.98) hand(F.lines, r.armL.H, 1, SHAPE.open, SHAPE.fist, q < 1.8 ? 1 - off : seg(q, 2.0, 2.12)); hand(F.lines, r.armR.H, -1, SHAPE.strum, SHAPE.pinch, up);
            const cam = Math.atan2(F.cam.eye[0] - r.armR.H[3], F.cam.eye[2] - r.armR.H[11]); const hr = r.armR.H, back = Chip.inv(hr), rel = (M) => mm(back, M); chip(mm(hr, turn(mm(Chip.inv(S0), Chip.plectrum(T0)), rel(candle(hr, -1, cam)), up)), 0.2 + 0.75 * lev);
            // the case turns about its handle: as far as the ground lets it, then it hangs
            let M = home; if (q >= 2.1) {
                const H = r.armL.H, g = mp(H, [0, 0.085, -0.105]), free = Math.asin(Math.min(1, Math.max(0.1358, (g[1] - 0.012) / 0.6626))) - 0.1363 + 0.1363 * clamp((g[1] - 0.66) / 0.1) + 0.05 * Math.sin((q - 2.98) * Math.PI) * go;
                const x = V.norm(V.mul([H[0], 0, H[8]], -1)), out = V.cross(x, [0, 1, 0]), z = V.add(V.mul(out, Math.cos(free)), V.mul([0, 1, 0], Math.sin(free))), B = EarlyCG.basis(x, V.cross(z, x), z, [0, 0, 0]), o = EarlyCG.md(B, [-0.05 * (1 - lift), 0.1, 0.385]); M = Chip.at(B, V.sub(g, o));
            }
            Props.case(F, { M, open: 1 - shut });
            // everybody goes home
            for (const [name, x, z, y] of [['pear', 1.45, -6.3, 3.05]]) { const m = Math.max(0, beat - 505) * 0.6, Q = Folk.stand(name, { p: [x + Math.sin(y) * m, 0, z + Math.cos(y) * m], yaw: y }); Folk.walk(Q, m); Film.folk(F, name, Q); }
            // the windows do not fall with the evening. They go out all at once, and the count with them
            const lit = 1 - seg(F.t, 275.7, 275.8, line); F.hud = lit;
            if (lit > 0.02) for (const w of Plaza.WINDOWS.slice(0, Plaza.LIT)) { const [x, y, z] = w.p; F.loose.color(hex(V.lerp(EarlyCG.rgb(Plaza.C.win), EarlyCG.rgb('#ffe29a'), lit))).look({ glow: Math.min(1, 0.3 + lev) * lit }).quad([x - 0.2, y - 0.3, z + 0.02], [x + 0.2, y - 0.3, z + 0.02], [x + 0.2, y + 0.3, z + 0.02], [x - 0.2, y + 0.3, z + 0.02]); } F.loose.look({});
        };

        // ── through the stone ──────────────────────────────────────────────────────────────
        const home = () => {
            const t = F.t, x = path([[275.8, -4.2], [277.2, -2.0], [277.85, -1.12], [278.02, -1.05], [279.2, -1.05]], t), s = x + 4.2, still = 1 - seg(t, 277.5, 277.95), P = Tris.walk(Tris.stand({ p: [x, 0, -9.72], yaw: HALF, guitar: 'none' }), s, { stride: 0.62, arms: false }), sw = Math.sin((s / 0.62) * Math.PI) * still;
            P.y += 0.075; const R = frame(P.p, [0, P.yaw, 0]), H0 = mm(R, wrist([-0.6, 1.1 + 0.04 * Math.abs(sw), 0.42 + 0.17 * sw], [0.05, 1, 0.12 + 0.3 * sw], [-0.75, 0, -0.65]));
            P.hands.R = { M: H0, grip: 'light', reach: 1.2, pole: [-0.5, -1, -0.5] };
            toes(P); const r = Tris.rig(P), H = r.armR.H, near = E.io(seg(t, 276.75, 278.02, line)), C = mp(H, [-PAD[0], PAD[1], PAD[2]]);
            F.cam = { eye: V.lerp([x + 0.42, 1.2, -4.75], V.add(C, END.eye), near), at: V.lerp([x + 0.42, 1.36, -8.6], V.add(C, [END.eye[0], END.eye[1], -1]), near), fov: mix(0.86, 0.7, near) }; Marks.town(F, { case: false }); F.hud = 0; F.style = plum(E.io(seg(t, 277.1, 278.1, line)));
            // the light runs up the legs and down the arm into what the hand holds, and is gone
            const keep = (pts, a, b) => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + V.len(V.sub(pts[i], pts[i - 1]))); const T = L.at(-1), at = (d) => { let i = 1; while (i < L.length - 1 && L[i] < d) i++; return V.lerp(pts[i - 1], pts[i], (d - L[i - 1]) / (L[i] - L[i - 1])); }; return b - a < 0.004 ? null : [at(a * T), ...pts.filter((_, i) => L[i] > a * T + 1e-6 && L[i] < b * T - 1e-6), at(b * T)]; };
            const w = EarlyCG.wires(), legs = 1 - seg(t, 277.42, 277.72), arm = seg(t, 277.62, 277.95), put = (pts, wd) => pts && w.path(pts, Tris.K.limb, wd);
            for (const l of r.legs) { const f = (q) => mp(l.M, q); put(keep([l.hip, l.k, f([0, 0.16, 0]), f([0, 0.03, 0]), f([0, 0.03, 0.26])], 0, legs), 3.8); }
            put(keep([r.armR.sh, r.armR.e, r.armR.w], arm, 1), 3.8); const fin = seg(t, 277.88, 278.08); if (fin < 1) for (const f of SHAPE.pinch) put(keep([[0, -0.02, 0], ...f].map((v) => mp(H, [-v[0], v[1], v[2]])), fin, 1), 3.0);
            if (t < 277.45) through(F, w); else for (const v of w.a) F.xray.a.push(v); // by then there is no stone to go through
            // it turns between finger and thumb: a face, a hairline, and from behind there is nothing
            const a = path([[275.8, 0.45], [276.35, -0.4], [276.9, 0.35], [277.55, 0], [277.8, 0.12], [278.0, 1.05], [278.083, 1.47], [278.167, HALF - 0.004], [278.21, HALF + 0.05], [278.6, 2.4]], t), y0 = Math.atan2(F.cam.eye[0] - C[0], F.cam.eye[2] - C[2]);
            if (t < 278.2) chip(candle(H, -1, y0 + a, END.roll * near), 0.96, true);
            const name = 'illodev × Claude', n = Math.round(seg(t, 277.6, 278.12, line) * name.length), al = 1 - seg(t, 280.85, 281.2, line); if (n && al > 0) F.over.push((g) => { g.globalAlpha = al; EarlyCG.caption(g, name.slice(0, n), 1344 - EarlyCG.textWidth(name, 34), 992, 34, '#fdf6e4'); g.globalAlpha = 1; });
            F.fade = 1 - seg(t, 278.3, 278.9, line);
        };
        [ball, pack, home][F.i]();
    },
});
