// 13 · TWO PAIRS OF HANDS (bars 95 to 104). Thin and quiet, and every shot ends on a stop. They
// have put her down and their arms are still up. One of them waves; she waves back, and there is
// nothing at the end of his sleeve. Nor of anybody's. Then she lets go of the only guitar in town.
Film.segment({
    id: 's13', from: 95, to: 104,
    shots: [[95, 'She looks at who is cheering'], [95.5, 'One arm, to its end'], [96.25, 'Five fingers on the strings'], [96.75, 'All of them, from above'], [97.75, 'She stops the strings'], [98.25, 'She gives Quoin the guitar and he carries it off'], [101, 'The fist opens: one string'], [102.25, 'The row leans in to look'], [103.25, 'Two hands with nothing in them']],
    setup() {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, HALF = Math.PI / 2;
        const free = (o = {}) => Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, ...o });
        const ROW = Score.ROW ?? ['lug', 'shim', 'plinth', 'drum', 'skittle', 'jug', 'egg', 'bobbin', 'pear', 'bell', 'top', 'bap', 'taper'];
        // ── the star: they have closed round the bench and, paper as they are, they fall open like a
        // flower, arms still up: from above each was a line and is now a long triangle ─────────
        const HUB = [-5.6, 0, 2.7], RING = ['skittle', 'jug', 'top', 'shim', 'bell', 'drum', 'egg', 'plinth', 'pear', 'bobbin', 'taper', 'bap'], BACK = { plinth: 0.5, shim: 0.3 };
        const star = RING.map((n, k) => { const a = 2.62 + (k * Math.PI) / 6;
            // tip 0 on their feet .. 1 flat on their backs, heels where they were; r: how far their feet are from the bench
            return { n, k, a, M: (tip, r = 1.42) => { const th = tip * (Math.PI / 2) * 0.985; return mm(frame([HUB[0] + Math.sin(a) * r, 0.03 + (BACK[n] ?? 0) * Math.sin(th), HUB[2] + Math.cos(a) * r], [0, a + Math.PI, 0]), frame([0, 0, 0], [-th, 0, 0])); } };
        });
        // draws somebody upright and then moves the whole sheet to M
        const inv = (M, p) => { const q = V.sub(p, [M[3], M[7], M[11]]); return [0, 1, 2].map((i) => q[0] * M[i] + q[1] * M[4 + i] + q[2] * M[8 + i]); };
        const sheet = (F, n, P, M) => { const s = EarlyCG.soup(), ST = EarlyCG.ST; Film.folk(F, n, { ...P, eye: inv(M, F.cam.eye) }, { out: s }); for (let i = 0; i < s.n * 3; i++) { const o = i * ST, p = mp(M, [s.d[o], s.d[o + 1], s.d[o + 2]]), m = md(M, [s.d[o + 3], s.d[o + 4], s.d[o + 5]]); for (let j = 0; j < 3; j++) { s.d[o + j] = p[j]; s.d[o + 3 + j] = m[j]; } } for (let i = 0; i < s.n; i++) F.people.take(s, i); };
        return { V, frame, mm, mp, md, E, seg, clamp, mix, path, HALF, free, ROW, star, sheet, inv };
    },
    draw(F, S) {
        const { V, frame, mm, mp, md, E, seg, clamp, mix, path, HALF, free, ROW, star, sheet, inv } = S, beat = F.beat, TAU = Math.PI * 2;
        const M = Marks.at(104), BENCH = [M.quoin.p[0], 0, M.quoin.p[2]], row = (f, only = ROW) => only.forEach((n) => { const P = Folk.stand(n, { p: [...M[n].p], yaw: M[n].yaw }); f(P, n, 12 - ROW.indexOf(n)); Film.folk(F, n, P); });
        const player = (o) => { Film.folk(F, 'quoin', o.P); if (o.chip) Chip.draw(F.people, o.chip, { edge: { lines: F.lines, eye: F.cam.eye } }); if (o.string) Chip.string(F.lines, o.string.a, o.string.b, { amp: o.string.amp, t: F.t, width: 1.3, ghosts: 5, n: 24 }); return Chip.guitar(F.people, o.G); }; // her 1 168, in his lap: they are still hers to count
        const town = (o) => { Marks.town(F, o); Props.name(F); };

        // ── her view, x in beats from 95 ───────────────────────────────────────────────────
        const x = beat - 380, HERS = (o) => Object.assign(Marks.pose(95, 'tris', beat), o), him = () => { const Q = Marks.pose(95, 'quoin', beat); Q.look = [0.1, -0.3]; return Q; };
        const eyes = () => {
            const k = (x + 1) / 4; F.cam = { eye: V.lerp([-3.45, 1.6, 3.5], [-3.7, 1.56, 3.32], k), at: V.lerp([-5.1, 1.47, 3.2], [-5.1, 1.45, 3.1], k), fov: 0.56 }; Plaza.draw(F);
            const go = seg(x, 0.62, 0.85), P = HERS({ look: [mix(0, 1, go), mix(0.2, 0.05, go)], lid: 1 - E.bump((x - 0.45) / 0.4), browLift: 0 }); P.tilt = [P.tilt[0], P.tilt[1] + 0.16 * seg(x, 0.8, 1.6), P.tilt[2] - 0.05 * seg(x, 0.8, 1.6)];
            Film.tris(F, P); Film.folk(F, 'quoin', him()); row((Q) => Moves.cheer(Q, 1)); F.mirrorAt = [-5.1, 1.4, 3.15];
        };
        // one arm, from the shoulder to where it stops. It is Bap's, who gave her her first two hands:
        // he has come forward and waves; she waves back
        const arm = () => {
            const y = x - 2, go = E.io((y + 0.3) / 2.2), B = Moves.cheer(Folk.stand('bap', { p: [-5.7, 0, 0.45], yaw: HALF }), 1), w = Math.sin((y + 0.25) * Math.PI) * (1 - seg(y, 1.5, 2.0));
            Moves.arm(B, 'R', { out: 2.72 + 0.26 * w, len: 0.97 - 0.05 * w * w, palm: [0, 0, 1], pole: [-1, -0.3, 0] }); B.tilt = [0, 0, 0.05 * w]; B.look = [-0.6, 0.35]; B.mouth = 0.8; B.browLift = 0.6;
            const q = Folk.rig(B).armR, on = (u) => (u < 0.5 ? V.lerp(q.sh, q.e, u * 2) : V.lerp(q.e, q.w, u * 2 - 1)), a = V.lerp([-5.7, 1.1, 0.72], on(1), go), z = a[2];
            F.cam = { eye: [mix(-3.55, -3.7, go), 1.5, z + 0.18], at: [-5.7, mix(1.25, 1.62, go), z + 0.05], fov: 0.5 }; town();
            row((Q, n) => { Moves.cheer(Q, 1); if (n === 'taper') Q.p = [-6.5, 0, -0.35]; }, ROW.filter((n) => n !== 'bap')); Film.folk(F, 'bap', B); const Qn = him(); Qn.tilt = [0.3, 0, -0.12]; Film.folk(F, 'quoin', Qn);
            // her hand comes up beside it, open: five fingers and none
            const P = HERS(), up = E.back(clamp((y - 1.15) / 0.75), 1.1), A = { M: Tris.palm([mix(-4.9, -5.0, up), mix(1.0, 1.42, up), mix(2.2, 1.62, up)], [0.1, 1, -0.12 + 0.12 * w], [0.75, 0, -0.65]), curl: mix(0.5, 0.05, up) + 0.18 * seg(y, 2.5, 3.1), spread: 1.4, thumb: 0, reach: 1.2, pole: [0.6, -1, 0.3] };
            P.hands.L = A; P.shift = [P.shift[0] + 0.2, P.shift[1]]; Film.tris(F, P); F.mirrorAt = [-5.0, 1.5, 1.6];
        };
        // her own, on the strings; her eyes go from him to them
        const strings = () => {
            const y = x - 5, k = (y + 0.8) / 3.4; F.cam = { eye: V.lerp([-3.75, 0.98, 3.75], [-3.72, 1.05, 3.62], k), at: V.lerp([-4.95, 1.2, 3.34], [-4.95, 1.27, 3.32], k), fov: 0.78 }; Plaza.draw(F);
            const P = HERS(), dn = seg(y, 0.55, 0.8), out = seg(y, 1.45, 1.7); P.look = [mix(mix(1, -0.45, dn), 0.2, out), mix(mix(0.05, -1, dn), 0.4, out)]; P.lid = 1 - E.bump((y - 0.45) / 0.35) - E.bump((y - 1.3) / 0.35); P.tilt = [P.tilt[0] + 0.08 * dn * (1 - out), P.tilt[1] + 0.12 * (1 - dn), P.tilt[2]];
            Film.tris(F, P); Film.folk(F, 'quoin', him()); row((Q) => Moves.cheer(Q, 1)); F.mirrorAt = [-5.2, 1.2, 3.15];
        };
        const above = () => {
            const y = x - 7, h = mix(7.0, 7.85, E.out((y + 0.6) / 4.2)); F.cam = { eye: [-5.46, h, 2.88 + 0.02 * h], at: [-5.46, 0, 2.88], fov: 0.84 }; town({ skip: ['south'] });
            for (const { n, k, M } of star) {
                const t0 = 0.13 * ((k + 5) % 12) - 0.34, u = (y - t0) / 0.8, tip = u < 1 ? E.in(u) : 1 - 0.035 * E.bump((u - 1) / 0.35), r = 1.42 + (n === 'egg' ? 0.8 : 1.5) * (1 - seg(y, t0 - 1.1, t0 + 0.1, E.out)), P = Folk.stand(n), sway = 0.07 * Math.sin((beat + 0.37 * k) * Math.PI) * clamp(u - 1);
                Folk.walk(P, -r); for (const q of ['R', 'L']) Moves.arm(P, q, { out: mix(2.95, n === 'taper' ? 2.5 : 2.42, clamp(tip)) + sway * (q === 'L' ? 1 : -1), len: n === 'taper' ? 0.9 : 0.97, palm: [0, 0, 1], curl: 0.05, thumb: 0, pole: [q === 'L' ? 1 : -1, 0.3, 0.02] });
                P.look = [0, 0.3]; P.mouth = 0.2; P.browLift = 0.6; P.open = 0.25; P.blink = E.bump((y - 2.2 - 0.21 * ((k * 5) % 7)) / 0.3); sheet(F, n, P, M(tip, r));
            }
            const Q = Marks.pose(95, 'quoin', beat); Q.tilt = [-0.7, 0, 0]; Q.look = [0, 0.3]; Q.p = [Q.p[0], 0, Q.p[2]]; Film.folk(F, 'quoin', Q);
            const P = HERS(), a = 2.62 + ((7.5 + 11 * clamp((y + 0.1) / 1.7)) * Math.PI) / 6, e = seg(y, 2.1, 2.5); P.tilt = [-0.95, 0, 0]; P.shift = [0, -0.1]; P.look = [mix(-Math.cos(a), 0, e), mix(-Math.sin(a), 0.1, e)]; Film.tris(F, P); F.mirrorAt = [-5.6, 1.4, 3.15];
        };
        // ── the palm: it hangs over the strings for a beat and comes down on 98, where the band stops ──
        const palm = () => {
            const y = x - 12, k = (y + 1.8) / 4; F.cam = { eye: V.lerp([-3.24, 1.68, 3.66], [-3.44, 1.61, 3.54], k), at: [-5.0, 1.06, 3.2], fov: 0.7 }; Plaza.draw(F);
            const P = Marks.pose(95, 'tris', Math.min(beat, 392)), G = Tris.rig(P).G, hover = 0.62 + 0.03 * E.bump((y + 1) / 0.8), down = E.in((y + 0.26) / 0.26), give = 0.012 * E.bump(y / 0.3), w = mp(G, [-0.13, 0.16, mix(hover, 0.125, down) - give]);
            P.hands.R = { M: Tris.palm(w, md(G, [0.28, -1, 0]), md(G, [0, 0, -1])), curl: mix(0.14, 0.02, down), spread: 1.7, thumb: 0, pole: [-1, 0.5, 0.3] }; P.look = [-0.45, -1]; P.lid = mix(1, 0.8, seg(y, 0.3, 0.7)) * (1 - E.bump((y + 0.75) / 0.35));
            const Q = him(); Q.look = y < 0.15 ? [-0.2, -0.6] : [-1, 0]; Q.blink = E.bump(y / 0.3); Film.tris(F, P); Film.folk(F, 'quoin', Q); row((R) => Moves.cheer(R, 1)); F.mirrorAt = [-5.2, 1.2, 3.15];
        };
        // ── he carries it off, y in beats from the cut. All in profile: she at the right, he at the left
        const load = () => {
            const y = beat - 393, X = -4.5; F.cam = { eye: [1.5, 1.05, mix(3.75, 3.6, seg(y, 7, 11))], at: [-5.6, 1.4, mix(3.3, 2.75, seg(y, 7.6, 10.4)) - 0.02 * y], fov: 0.64 }; town();
            // held out on two palms, its face to us, the neck up over his shoulder
            const HER = [X, 0, 2.2], T0 = free({ p: HER, yaw: 0.42 }), n = V.norm([0.12, 0.5, 0.85]), N = V.norm(V.sub([0.86, 0.5, 0], V.mul(n, V.dot([0.86, 0.5, 0], n)))), rise = 0.05 * E.bump((y + 0.6) / 1.2), G0 = EarlyCG.basis(n, V.cross(N, n), N, [X + 0.35, 1.2 + rise, 3.06]), HIM = [X - 0.1, 0, 3.92], y0 = Math.PI - 0.42;
            const held = (T) => { Chip.prop(T, 'R', G0, -0.2, V.norm([-0.1, -1, -0.25]), [0, 0.1, 1], { curl: 0.25, pole: [-0.8, -0.8, -0.2] }); Chip.prop(T, 'L', G0, 0.24, V.norm([0.15, -1, -0.1]), [-0.1, 0.1, 1], { curl: 0.25, reach: 1.12, pole: [0.8, -0.8, -0.1] }); T.tilt = [0.06, 0, 0]; return T; }; held(T0);
            // both his hands on the rim, wherever it goes; in the left there is still something shut
            const grip = (P, G, k, d, f, u, more) => { const Q = { ...P, hands: { ...P.hands } }, g = (v) => V.norm(md(G, v)); Chip.prop(Q, k, G, 0, g(d), g(f), more); P.hands[k] = Chip.between(P, Q, k, u); return P; };
            const both = (o, u = 1) => { if (u > 0) grip(o.P, o.G, 'L', [0.1, -1, 0.1], [0.3, 0, 1], u, { curl: 0.6, thumb: 0.6, pole: [1, -0.3, 0.1] }); return o; };
            const loaded = (o, u) => { const P = Gang.bearer('quoin', { h: 0.62, beat, ...o }); P.brow = -0.7; P.tilt = [P.tilt[0] + 0.1, P.tilt[1], P.tilt[2] - 0.06]; if (o.back !== undefined) { const t = [...P.tilt], h = P.y; Folk.walk(P, o.back, { swing: 0, stride: 0.6 }); P.tilt = t; P.y = h; } P.hands.L = { ...P.hands.L, curl: 1, thumb: 1 }; return both(Chip.shoulder(P), u); };
            const zQ = path([[7.3, 11.2], [7.95, 6.5], [8.42, 6.4], [8.68, 5.9], [9.45, 3.0], [9.8, 2.15]], y), xQ = mix(X, BENCH[0] + 0.42, seg(zQ, 4.2, 2.4)), dragged = (v) => loaded({ p: [xQ, 0, zQ], yaw: HALF * v, back: zQ, h: 0.4 });
            const st = Gang.step('arcade', Math.max(0, y - 2.6), 0.92); let o;
            if (y < 2.6) {
                const P = Gang.bearer('quoin', { p: HIM, yaw: y0, h: 0.5 }); P.brow = -0.6; o = Chip.hoist(P, G0, clamp((y - 1.35) / 1.2));
                const W = Folk.stand('quoin', { p: HIM, yaw: y0 }); W.brow = -0.5; W.look = y < 0.75 ? [0, -0.5] : [-0.1, 0.35]; W.browLift = 0.3 * seg(y, 0.6, 0.8); W.blink = E.bump((y - 0.62) / 0.3); W.hands.L = { ...W.hands.L, curl: 1, thumb: 1 }; o.P = Chip.toward(W, o.P, seg(y, 1.0, 1.4)); both(o, seg(y, 1.2, 1.7));
            } else if (y < 7.3) o = loaded({ p: V.add(HIM, [0, 0, st.s]), yaw: y0 * (1 - seg(y, 2.6, 3.4)), step: st, stride: 0.92 });
            else { // he turns round under it and sits; the neck stays where she has it, and he has the other end
                o = dragged(0); const v = seg(y, 9.15, 9.75); if (v > 0) { const set = Chip.settle(mix(0.45, 1, clamp((y - 9.7) / 1.2)), { p: BENCH, yaw: HALF }), G = Chip.glide(o.G, set.G, v), e = seg(y, 10.4, 10.9), R = set.P.hands.R, P = Chip.toward(dragged(v).P, set.P, v); P.hands.R = o.P.hands.R; grip(P, G, 'R', [-1, 0.75, 0], [0.2, 0.5, 1], 1, { curl: 0.45, thumb: 0.3, pole: [-1, -0.2, 0.1] }); P.hands.R = Chip.between(P, { ...P, hands: { ...P.hands, R } }, 'R', e); o = { P, G }; } }
            // she
            let T; const lid = (...a) => 1 - Math.max(...a.map((t) => E.bump((y - t) / 0.3)));
            if (y < 5.75) { // it has gone, and her palms are still out
                T = Chip.toward(T0, free({ p: HER, yaw: 0.42 }), seg(y, 5.2, 5.6)); T.look = [mix(0, -0.35, seg(y, 2.8, 4.4)), y < 1.4 ? mix(-0.1, 0.1, seg(y, 0.5, 0.7)) : mix(mix(0.1, 0.7, seg(y, 1.7, 2.3)), 0, seg(y, 2.8, 3.6)) - 0.9 * seg(y, 4.6, 4.75) * (1 - seg(y, 5.1, 5.25))]; T.lid = lid(0.2, 2.9, 4.5, 5.15); T.tilt[0] = mix(0.06, -0.05, seg(y, 1.7, 2.4));
            } else if (y < 7.3) { const s = path([[5.75, 0], [6.05, 0.35], [6.9, 5.6]], y); T = free({ p: V.add(HER, [0, 0, s]), yaw: mix(0.42, 0, seg(y, 5.7, 6.05)), look: [-0.2, 0.1] }); Tris.walk(T, s, { stride: 1.05, lift: 0.3 }); T.tilt[0] += 0.18 * seg(y, 5.75, 6.1); }
            else { // backwards, by the headstock: she leans, it does not come; it comes
                const h = Chip.behind(o.G), pull = seg(y, 7.85, 8.05) * (1 - seg(y, 8.4, 8.8)), end = seg(y, 9.5, 10.0), at = h.p, p = V.lerp([Math.max(at[0], X + 0.1), 0, at[2]], [-4.85, 0, 0.3], end); T = free({ p, yaw: mix(0, 0.12, end) });
                Tris.walk(T, p[2], { stride: 0.7, lift: 0.2 }); if (end > 0) { const S = free(); for (const k of ['R', 'L']) { const e = seg(end, 0.2, 1); T.feet[k] = { p: V.lerp(T.feet[k].p, S.feet[k].p, e), yaw: mix(T.feet[k].yaw, S.feet[k].yaw, e), pitch: T.feet[k].pitch * (1 - e) }; } }
                T.tilt = [T.tilt[0] - 0.14 - 0.24 * pull + 0.012 * pull * Math.sin(y * 40), T.tilt[1], T.tilt[2]]; T.look = [-0.1, mix(0.2, -0.2, end)]; T.brow = -0.5 * pull; T.lid = mix(1, 0.6, pull);
                Chip.hook(T, o.G, { x: 0.93 }); if (end > 0) { const B = { ...T, hands: { ...T.hands } }; Chip.prop(B, 'L', o.G, 0.62, V.norm([0.2, -1, -0.1]), [-0.3, 0.2, 1], { curl: 0.45, pole: [0.8, -0.8, 0] }); T.hands.L = Chip.between(T, B, 'L', end); }
            }
            Film.folk(F, 'quoin', o.P); F.her = Film.tris(F, T).n + Chip.guitar(F.people, o.G); F.mirrorAt = V.add(T.p, [0, 1.2, 0]);
            // the row has gone back to its line; it follows with its eyes whoever there is to follow
            const a = V.add(o.P.p, [0, 1.3, 0]), eye = V.lerp(a, V.add(T.p, [0, 1.3, 0]), seg(y, 4.7, 5.7) * (1 - seg(y, 7.9, 8.9))); eye[2] = Math.min(eye[2], 7.5);
            row((P, m, i) => { const u = seg(y, 0.1 + 0.05 * i, 1.0 + 0.08 * i); if (u < 1) { P.p = [P.p[0], 0, P.p[2] + 0.5 * (1 - u)]; Folk.walk(P, 0.5 * (u - 1), { swing: 0 }); Moves.cheer(P, 0.55 * (1 - u)); } Moves.look(P, eye, { turn: 0.9 }); });
        };
        // ── he plays ───────────────────────────────────────────────────────────────────────
        const at = (x) => { // x: beats from 101. The fist opens; a note on the third beat; then two a bar, then four
            const o = { p: BENCH, yaw: HALF }; if (x < 2) { // the other hand stays out of the way until it is looked at; then it is held up before the hole, and turned
                const w = (v) => Chip.begin(v, 0, { ...o, density: 1 }), u = path([[-0.2, 0], [0.3, 0.27], [0.85, 0.36], [1.25, 0.54], [1.95, 1]], x), A = w(u), Z = w(0), wait = 1 - seg(x, 0.7, 1.05); if (wait > 0) A.P.hands.R = Chip.between(A.P, { ...A.P, hands: Z.P.hands }, 'R', wait);
                if (u >= 0.52) { const e = E.bump((x - 1.3) / 0.7), h = A.P.hands.R, G = A.G; if (h.M) { A.P.hands.R = { ...h, M: mm(frame(md(G, [0.27 * e, 0.05 * e, 0.14 * e])), h.M) }; A.chip = Chip.inHand(A.P, 'R'); } } return A; }
            const A = Chip.guitarist(x - 2, { ...o, density: 1, joy: 0.1 }); if (x < 3.4) return A;
            const B = Chip.guitarist(x, { ...o, density: x < 7.5 ? 2 : 4, joy: seg(x, 5.4, 8.4) }); if (x >= 3.9) return B;
            const u = seg(x, 3.4, 3.9), P = Chip.toward(A.P, B.P, u); return { ...B, P, G: Chip.glide(A.G, B.G, u), chip: Chip.inHand(P, 'R'), string: A.string };
        };
        // she sits with her hands on her knees, open, as if they were somebody else's; on her mark,
        // but a hand's breadth over to her right, so that his elbow has somewhere to go
        const knees = (o = {}) => { const m = Marks.pose(104, 'tris', beat), P = Object.assign(m, { guitar: 'none' }), R = Tris.rig(free({ p: P.p, yaw: P.yaw })).R, h = (s) => ({ M: Tris.palm(mp(R, s > 0 ? [-0.02, 0.8, 0.56] : [-0.5, 0.8, 0.6]), md(R, [s > 0 ? -0.35 : -0.12, -0.12, 1]), [0, 1, 0.0]), curl: 0.3, spread: 0.6, thumb: 0.1, pole: [s, -0.4, -0.2] }); P.hands = { R: h(-1), L: h(1) }; P.shift = [P.shift[0] - 0.2, P.shift[1]]; for (const k of ['R', 'L']) P.feet[k] = { ...P.feet[k], p: [P.feet[k].p[0] - 0.14, ...P.feet[k].p.slice(1)] }; return Object.assign(P, o); };
        // round the end of the bench comes a box with two eyes in it, and stops under the neck of the guitar
        const purl = (x) => { const s = path([[1.6, -1.5], [3.4, 0]], x), d = Purl.stand({ p: V.add([-4.22, 0, 1.12], V.mul([-0.78, 0, 0.62], s)), yaw: -0.9 }); if (x < 3.4) Purl.trot(d, s); d.wag = Purl.wag(beat); d.head = [-0.2 * seg(x, 3.3, 3.8), 0, 0.3 * seg(x, 4.0, 4.4)]; Purl.draw(F.people, d, Score.n('purl', F.t), { t: F.t }); };
        const fist = () => {
            const x = beat - 404, k = seg(x, 1.0, 2.8); F.cam = { eye: V.lerp([-3.62, 1.68, 1.95], [-2.95, 1.36, 2.12], k), at: V.lerp([-5.15, 1.12, 2.3], [-5.1, 1.03, 2.26], k), fov: mix(0.62, 0.66, k) }; town();
            const J = knees({ look: [1, -0.5] }), s = path([[2.7, 0], [3.7, 1.5]], x), W = free({ p: [-4.55, 0, 5.0 - s], yaw: Math.PI, look: [-0.8, 0] }); Tris.walk(W, s, { stride: 0.75 }); // she has let go of the neck and comes round to sit by him
            F.her = Film.tris(F, Chip.toward(W, J, seg(x, 3.55, 4.4))).n + player(at(x)); purl(x); row(() => {}); F.mirrorAt = [-5.6, 1.2, 3.15];
        };
        const lean = () => {
            const x = beat - 404; F.cam = { eye: V.lerp([-3.1, 1.25, 4.18], [-3.16, 1.25, 3.97], (x - 4.4) / 5.2), at: [-5.4, 1.12, 0.4], fov: 0.86 }; town();
            F.her = Film.tris(F, knees({ look: [1, -0.1] })).n + player(at(x)); F.mirrorAt = [-5.6, 1.2, 3.15];
            // from here the row is thirteen lines, and one after another every line has a face
            ROW.forEach((n) => { const i = 12 - ROW.indexOf(n), u = seg(x, 5.3 + 0.19 * i, 5.75 + 0.19 * i, (v) => E.back(v, 1.3)), P = Folk.stand(n), a = 0.3 * u * (i ? 1 : 0.4), side = [0, 0.42, 0.05, 0.45, 0.02, 0.65, 0.25, 0.9, 0.5, 1.2, 0.8, 1.45, 1.1][i], v = seg(x, 5.3 + 0.19 * i, 5.75 + 0.19 * i), m = M[n].p; P.look = [-0.6, -0.2]; P.browLift = 0.7 * u; P.open = 0.25 * u; P.mouth = 0.4 * u; if (n === 'taper') P.bend = { a: 0.9 * u, k: 1, at: 0.4, dir: HALF }; sheet(F, n, P, mm(frame([m[0] + side * 0.91 * v, 0.14 * E.bump(v), m[2] - side * 0.41 * v], [0, mix(HALF, 0.42, u), 0]), frame([0, 0, 0], [0, 0, -a]))); });
            purl(x);
        };
        const hands = () => {
            const x = beat - 404; F.cam = { eye: [-2.8, 1.3, 3.08], at: [-5.2, 1.24, 3.08], fov: 0.75 }; town(); row(() => {});
            const A = knees({ look: [-0.6, -0.8] }), B = knees({ look: [0.6, -0.5] }), R = Tris.rig(A).R, h = (s) => ({ M: Tris.palm(mp(R, [s * 0.5 - 0.06, 1.02, 0.95]), md(R, [s * 0.16, 1, 0.05]), md(R, [s * 0.12, 0, -1])), curl: 0.06, spread: 1.7, thumb: -0.35, pole: [s * 0.35, -1, 0] }); B.hands = { R: h(-1), L: h(1) };
            // her right hand, her left; him; and then the two of them turn to face each other, and stop
            const C = { ...B, hands: Object.fromEntries([['R', -1], ['L', 1]].map(([k, s]) => [k, { M: Tris.palm(mp(R, [s * 0.48 - 0.09, 1.04, 0.9]), md(R, [s * 0.04, 1, 0.2]), md(R, [-s, 0, -0.12])), curl: 0.12, spread: 0.9, thumb: 0, pole: [s * 0.35, -1, 0] }])) };
            const T = x < 11 ? Chip.toward(A, B, seg(x, 8.8, 9.95)) : Chip.toward(B, C, seg(x, 11.1, 11.55)); T.look = x < 10 ? [-0.7, -0.7] : x < 10.6 ? [0.7, -0.7] : x < 11.15 ? [1, 0] : [0.1, -0.95]; T.lid = 1 - E.bump((x - 9.85) / 0.3) - E.bump((x - 11.0) / 0.3); F.her = Film.tris(F, T).n + player(at(x)); F.mirrorAt = [-5.6, 1.2, 3.15];
        };
        [eyes, arm, strings, above, palm, load, fist, lean, hands][F.i]();
    },
});
