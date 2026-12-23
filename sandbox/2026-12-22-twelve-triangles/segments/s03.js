// 3 · LIGHT GOES THROUGH STONE (one dry guitar, bars −6 to 0). Only light moves: four spent
// porters lie against the piers like a dropped load, and out of the stone between them walk two
// legs, a hand and a guitar with nobody on them. The camera goes after the light and finds the
// box in the next arch. Then the case, which was all her weight, is put down.
Film.segment({
    id: 's03', from: -6, to: 0,
    shots: [[-6, 'Legs in the wall: she comes back playing'], [-3, 'She has to hold herself down'], [-1, 'Quoin flicks a chip at her']],
    setup() {
        const { V, frame, mm, mp } = EarlyCG, Z = Plaza.Z, back = Z - 0.55, HALF = Math.PI / 2;
        // is this point of the arcade's front stone, or the air of an arch?
        const solid = (x, y) => { if (y > 3.9 || y < 0 || x < Plaza.X0 - 0.4 || x > Plaza.X0 + Plaza.BAY * Plaza.NB + 0.4) return false; const d = x - Plaza.X0, c = Math.abs(d - Plaza.BAY * (Math.floor(d / Plaza.BAY) + 0.5)); return !(c < 0.78 && (y < 1.75 || Math.hypot(c, y - 1.75) < 0.78)); };
        const on = (e, p, z) => { const k = (z - e[2]) / (p[2] - e[2]); return [e[0] + (p[0] - e[0]) * k, e[1] + (p[1] - e[1]) * k, z]; };
        const hidden = (e, p) => p[2] < Z - 0.01 && [Z, (Z + Math.max(back, p[2])) / 2, Math.max(back, p[2])].some((z) => { const q = on(e, p, z); return solid(q[0], q[1]); });
        // Light in two kinds of place. In the air of an arch it is lines like any others; where there
        // is stone in front of it, the same lines are laid along the same rays on the stone's face,
        // with a dark rim, like the lead of a window: still behind whoever sits before the wall
        // and brighter than in the air: a light colour, a white core, the guitar thinner than she is
        const through = (F, w) => {
            const e = F.cam.eye, a = w.a, N = 72, hex = (c) => '#' + c.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join(''), LIMB = Tris.K.limb;
            for (const pass of [2, 1, 0]) for (let i = 0; i < a.length; i += N) {
                const p = a.slice(i, i + 3), q = a.slice(i + 3, i + 6), col = hex(a.slice(i + 8, i + 11)), wd = a[i + 11], n = Math.max(1, Math.ceil(V.len(V.sub(q, p)) / 0.03)), her = col === LIMB;
                let s = p, was = hidden(e, p);
                for (let k = 1; k <= n; k++) {
                    const c = V.lerp(p, q, k / n), h = hidden(e, c); if (h === was && k < n) continue;
                    if (was) {
                        const l = Math.min(0.45, 0.035 / (V.len(V.sub(c, s)) + 1e-6)), x = s === p ? s : V.lerp(s, c, l), y = k === n ? c : V.lerp(c, s, l), z = Z + 0.23 - 0.03 * pass;
                        if (pass === 2) { if (wd > 1.5) F.lines.line(on(e, x, z), on(e, y, z), '#43284f', her ? wd * 2 + 7 : wd + 3.4); } else if (pass === 1) F.lines.line(on(e, s, z), on(e, c, z), her ? '#5cf0dc' : col, her ? wd * 2 : wd * 1.05); else if (her) F.lines.line(on(e, s, z), on(e, c, z), '#f2fffa', wd * 0.75);
                    } else if (!pass) F.lines.line(s, c, col, wd);
                    s = h && !was ? V.lerp(p, q, (k - 1) / n) : c; was = h; // on the stone it begins a hair early, so that no line breaks at the edge
                }
            }
        };
        // the case on her head: flat, long side along her way, the handle to the lens
        const HAT = frame([0, 0.652, 0.02], [0, -HALF, 0]), hat = (P) => { const r = Tris.rig(P); return mm(r.body, HAT); };
        const holdHat = (P) => { P.hands.L = { p: [0.2, 2.14, 0.12], r: [-HALF, 0, 0.5], curl: 0.1, thumb: 0.2, spread: 0.6, pole: [1, 0.4, 0.1], reach: 1.4 }; return P; };
        // one frame into another: the axes turn the short way, the point goes in a line
        const turn = (A, B, u) => {
            const ax = (M, i) => [M[i], M[4 + i], M[8 + i]], R = [0, 1, 2].map((i) => [0, 1, 2].map((j) => [0, 1, 2].reduce((s, k) => s + ax(B, k)[i] * ax(A, k)[j], 0))), c = Math.max(-1, Math.min(1, (R[0][0] + R[1][1] + R[2][2] - 1) / 2)), an = Math.acos(c), n = V.norm([R[2][1] - R[1][2], R[0][2] - R[2][0], R[1][0] - R[0][1]]);
            const rot = (v) => { const a = an * u, cs = Math.cos(a), sn = Math.sin(a), k = V.dot(n, v) * (1 - cs), x = V.cross(n, v); return [0, 1, 2].map((i) => v[i] * cs + x[i] * sn + n[i] * k); }, X = [0, 1, 2].map((i) => rot(ax(A, i))), p = V.lerp([A[3], A[7], A[11]], [B[3], B[7], B[11]], u);
            return [X[0][0], X[1][0], X[2][0], p[0], X[0][1], X[1][1], X[2][1], p[1], X[0][2], X[1][2], X[2][2], p[2]];
        };
        return { V, frame, mm, mp, HALF, through, hat, holdHat, turn };
    },
    draw(F, S) {
        const { V, frame, mm, mp, HALF, through, hat, holdHat, turn } = S, { E, seg, mix, path, clamp } = Film, b = F.bar, beat = F.beat;
        const POLE = (a, c, o) => Gang.pole(F.people, a, c, o);
        // the strings are gold for as long as the accent sounds: the attacks of that guitar, in seconds
        const HITS = [36.54, 37.2, 37.65, 38.09, 38.74, 39.43, 40.08, 40.97, 41.69, 42.34, 42.8, 43.22, 43.66, 44.1, 44.77, 45.26, 45.91, 46.61], t0 = HITS.filter((h) => h <= F.t + 0.02).at(-1), ringing = Math.exp(-(F.t - t0) / 0.13);
        const ring = (w, P) => { const g = Tris.rig(P).G, a = 0.075 * ringing; if (a > 0.004) for (const i of [0, 2, 5]) for (const k of [-1, 1]) w.path(Array.from({ length: 9 }, (_, j) => { const v = j / 8, y = (i - 2.5) * mix(0.026, 0.0135, v); return mp(g, [mix(-0.21, 0.98, v), y + k * a * Math.sin(Math.PI * v) * (0.5 + 0.12 * i) * (1 + 0.5 * Math.sin(j * 2.2 + i)), 0.1]); }), Tris.K.line, 0.9 + 0.9 * ringing); };
        // ── the heap, the stone and the light ─────────────────────────────────────────────
        // One picture, almost still: two arches and a bare pier in the middle of it. Behind the stone
        // she stops in full stride, and there is nothing there but two legs, two hands and a guitar
        const wall = () => {
            const X = -3.93, x = path([[-24, X - 2.64], [-19.4, X - 0.14], [-18.95, X], [-16.07, X], [-15.6, X + 0.2], [-14.3, X + 1.1], [-13.9, X + 1.2], [-13, X + 1.2], [-12, X + 1.75]], beat), arch = 0.5 * (1 - seg(beat, -20.4, -19.5)) + 1.0 * seg(beat, -15.6, -14.2) * (1 - 0.6 * seg(beat, -13.1, -12));
            // the shoes go along the wall; what turns to us in the arches is the box
            const P = Tris.walk(Tris.play(Tris.stand({ p: [x, 0, -9.72], yaw: HALF }), beat, { amp: mix(0.3, 1, clamp(arch * 2)) }), x - X, { stride: 0.6, arms: false }), up = seg(beat, -13.3, -12.3); P.tilt = [P.tilt[0], P.tilt[1] - arch, P.tilt[2]];
            if (up > 0) P.hands = Chip.toward(P, holdHat({ ...P, hands: { ...P.hands } }), up).hands;
            const k = (beat + 24) / 12; F.cam = { eye: [-4.5, 0.95, mix(-4.0, -4.4, k)], at: [-3.78, mix(1.3, 1.24, k), -8.6], fov: 0.93 };
            Marks.town(F, { case: false });
            const M6 = Marks.at(-6), st = (n) => ({ p: [...M6[n].p], yaw: M6[n].yaw }), look = (P, d, k = 1, turn = 0.9) => Moves.look(P, [x + 0.2, 0.75, -8.6], { k: k * seg(beat, d, d + 0.5), turn });
            // Quoin moves nothing but his eyes, and his brow comes down
            const Q = Moves.lean(Folk.stand('quoin', st('quoin')), { a: 0.14, foot: 0.34, cross: 1 }), sour = seg(beat, -17.6, -17.2); Q.tilt = [Q.tilt[0], Q.tilt[1] - 0.6, Q.tilt[2]]; Q.look = V.lerp([1, -0.7, 0], [-1, -0.1, 0], seg(beat, -18.3, -18)).slice(0, 2); Q.brow = mix(0.1, -0.75, sour); Q.browLift = mix(0.5, -0.45, sour); Q.lid = mix(1, 0.72, sour); Q.mouth = -0.6;
            // Plinth sees it, does not believe it, looks in front of him, and looks again
            const L = Gang.sit('plinth', { at: M6.plinth.p, yaw: M6.plinth.yaw, hang: false, press: 0.7 }); L.look = [0.35, -0.85]; const D = Moves.look({ ...L, look: [...L.look], tilt: [...L.tilt] }, [x + 0.2, 0.9, -8.6], { turn: 1.0 }), d1 = seg(beat, -20.4, -20.1) * (1 - seg(beat, -19.8, -19.5)), d2 = seg(beat, -19.2, -18.95), shock = d2 * (1 - 0.6 * seg(beat, -17, -15.5));
            L.look = V.lerp([...L.look, 0], [...D.look, 0], Math.max(d1, d2)).slice(0, 2); L.tilt = V.lerp(L.tilt, D.tilt, 0.12 * d1 + d2); L.lid = mix(0.62, 1.25, shock); L.browLift = mix(0, 1, shock); L.brow = mix(0.2, 0.75, shock); L.open = 0.7 * shock; L.squash = 1 + 0.06 * E.bump((beat + 19.2) / 0.7); L.blink = E.bump((beat + 19.75) / 0.3);
            const M = Moves.lean(Folk.stand('shim', st('shim')), { a: 0.2, foot: 0.42, cross: 1 }); M.look = [0.6, -0.7]; look(M, -22.6);
            const N = Gang.sit('lug', { at: M6.lug.p, yaw: M6.lug.yaw, hang: false, press: 0.9 }); N.look = [-0.4, -0.85]; look(N, -21.8);
            for (const [n, p] of [['quoin', Q], ['plinth', L], ['shim', M], ['lug', N]]) Film.folk(F, n, p);
            POLE([-7.0, 0.04, -7.3], [-6.72, 3.0, -8.5]); POLE([-5.7, 0.05, -6.75], [-2.9, 0.05, -7.0]);
            const w = EarlyCG.wires(), G = F.lines; F.lines = w; Film.tris(F, P); Chip.lightHand(w, P); ring(w, P); F.lines = G; through(F, w); Props.case(F, { open: 0, M: hat(P) });
        };
        // ── the case comes down and she goes up ──────────────────────────────────────────
        const cork = () => {
            const s = seg(b, -3, -2.7, (v) => clamp(v)), dn = seg(b, -2.72, -2.5, (v) => clamp(v) ** 1.6), off = seg(b, -2.46, -2.3), open = E.back(seg(b, -2.42, -2.2, (v) => clamp(v)), 1.4);
            const g = clamp((b + 2.44) / 0.72), go = mix(E.io(g), g, 0.45), hook = seg(b, -1.56, -1.4), pull = path([[-1.36, 0], [-1.24, 0.4], [-1.17, 0.38], [-1.07, 0.85], [-1.0, 1]], b), up = go * (1 - pull);
            const y = 0.95 * up + 0.025 * Math.sin(F.t * 5) * up, bow = E.bump(seg(b, -2.72, -2.28, (v) => clamp(v)));
            const p = [mix(-0.45, 0, s), y, mix(-1.4, 0, s)], still = seg(b, -1.8, -1.72) * (1 - seg(b, -1.3, -1.15)), P = Tris.play(Tris.stand({ p, yaw: 0.3 * (1 - s) }), beat, { strum: mix(Math.cos(beat * Math.PI * 2), -0.55, still) }); if (s < 1) Tris.walk(P, (s - 1) * 1.47, { stride: 0.56, arms: false });
            P.tilt = [P.tilt[0] + 0.1 * bow, P.tilt[1] + 0.35 * bow, -0.24 * bow + 0.07 * Math.sin(F.t * 3.4) * up];
            // the case: off her head, round her shoulder and flat on the paving on the beat
            const M0 = hat(P), M1 = frame(Plaza.CASE, [0, -0.42, 0]), M = turn(M0, M1, dn), arc = Math.sin(Math.PI * dn); if (dn < 1) { M[3] += 0.5 * arc; M[7] += 0.28 * arc; M[11] += 0.25 * arc; }
            if (off < 1) { const A = { ...P, hands: { ...P.hands, L: { M: mm(M, Tris.palm([0.02, 0.24, -0.02], [-0.8, 0, -0.6], [0, -1, 0])), curl: 0.12, thumb: 0.2, spread: 0.6, reach: 1.7, pole: [1, 0.6, 0.2] } } }; P.hands = off > 0 ? Chip.toward(A, P, off).hands : A.hands; }
            // off the ground the legs hang, and the toes point at it
            for (const k of ['R', 'L']) { const f = P.feet[k], w = 0.05 * Math.sin(F.t * 4.2 + (k === 'L' ? 1.3 : 0)) * up; P.feet[k] = { ...f, p: [f.p[0], f.p[1] - 0.13 * up, f.p[2] - 0.05 * up + w], pitch: mix(f.pitch ?? 0, 0.4, up) }; }
            if (hook > 0) { const f0 = P.feet.L, f1 = Props.hook(Tris.stand({ p, yaw: P.yaw }), 'L').feet.L; P.feet = { ...P.feet, L: { p: V.add(V.lerp(f0.p, f1.p, hook), [0, 0.18 * E.bump(hook), 0]), yaw: mix(f0.yaw ?? 0, f1.yaw, hook), pitch: mix(f0.pitch ?? 0, f1.pitch, hook) } }; }
            const down = Math.max(up, bow); P.look = [0.75 * Math.max(bow, seg(b, -1.82, -1.72) * (1 - seg(b, -1.12, -1.02))), -0.9 * down]; P.lid = 1 + 0.25 * up; P.brow = 0.6 * still;
            const cu = (b + 3) / 2; F.cam = { eye: [mix(0.62, 0.36, cu), 0.55, 4.75], at: [mix(0.5, 0.42, cu), 1.3 + 0.1 * up, 0], fov: 0.76 }; Marks.town(F, { case: false }); Ball.draw(F, { p: Ball.TOP });
            Props.case(F, { open: b < -2.42 ? 0 : open, M }); Film.tris(F, P); Chip.lightHand(F.lines, P); ring(F.lines, P);
        };
        // ── the chip ───────────────────────────────────────────────────────────────────────
        const flick = () => {
            // The lens stands still on his way: he comes at it with his face, she is small behind his
            // back with her hand up, and between the two of them only the chip moves
            const u = b + 1, eye = [-5.75, 1.5, 1.36]; F.cam = { eye, at: [-0.7, 1.42, 1.32], fov: 0.76 }; Marks.town(F); Ball.draw(F, { p: Ball.TOP });
            const at = (v) => { const s = (v - 1) * 4 * Gang.STRIDE, Q = Folk.stand('quoin', { p: [-3.4 - s, 0, 1.9], yaw: -HALF }); return Folk.walk(Q, s + 5); };
            const Q = at(u), f = Chip.flick(Q, u); let M = f.M; Q.look = [mix(0.55, 0.9, seg(u, 0.3, 0.5)), -0.55]; Q.brow = mix(-0.15, -0.8, seg(u, 0.02, 0.14)); Q.lid = mix(0.9, 0.5, seg(u, 0.02, 0.2)); Q.browLift = mix(0.2, -0.3, seg(u, 0.02, 0.14)); Q.mouth = -0.7;
            if (u > 0.75) {
                // two turns in the air: slow when it shows its face (leaving him, half way, reaching her)
                const v = (u - 0.75) / 0.25, x = Math.PI * 4 * clamp((v - 0.2) / 0.8), L = Chip.flight(v, { from: Chip.flick(at(0.75), 0.7499).M, turns: 0, high: 0.42 }), o = Chip.org(L), n = V.norm(V.add(V.norm(V.sub(eye, o)), V.mul(V.norm(Look.at(b).keyDir), 0.55))), h = Chip.SIZE.hand * (1 + 0.5 * Math.sin(Math.PI * v)), B = Chip.scl(Chip.face([0.2, 1, 0], n, [0, 0, 0]), h);
                M = Chip.at(mm(Chip.spin([0.12, 1, 0.22], x - 0.85 * Math.sin(x)), v < 0.12 ? Chip.glide(Chip.at(L, [0, 0, 0]), B, E.io(v / 0.12)) : B), o);
            }
            Film.folk(F, 'quoin', Q, { Q: { gap: 1 } }); Chip.draw(F.people, M, { edge: { lines: F.lines, eye } });
            const T = Props.hook(Tris.play(Tris.stand(), beat), 'L'), w = seg(b, -0.9, -0.7); T.look = [mix(0, -0.9, w), 0.25]; T.tilt = [T.tilt[0], T.tilt[1] - 0.6 * w * (1 - 0.4 * seg(b, -0.2, 0)), T.tilt[2]]; if (b > -0.5) { Chip.ready(T, seg(b, -0.5, -0.25)); const k = seg(b, -0.45, -0.25) * (1 - seg(b, -0.1, 0)); T.hands.R.M = mm(frame([-0.05 * k, 0.34 * k, 0], [0, -0.3 * k, 0]), T.hands.R.M); T.hands.R.reach = 1.3; } else { Chip.lightHand(F.lines, T); ring(F.lines, T); } Film.tris(F, T);
        };
        [wall, cork, flick][F.i]();
    },
});
