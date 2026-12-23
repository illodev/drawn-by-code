// 13 · TWO PAIRS OF HANDS (bars 95 to 104). Thin and quiet, and every shot ends on a stop. They
// have put her down; their arms are still up. She lies back and looks at them: twelve sleeves
// that point at one place, and nothing in it. Then she lets go of the only guitar in town.
Film.segment({
    id: 's13', from: 95, to: 104,
    shots: [[95, 'She follows an arm to its end'], [97, 'She stops the strings'], [98, 'She gives Quoin the guitar and he carries it off'], [101, 'The fist opens: one string'], [102.25, 'The row leans in to look'], [103.25, 'Two hands with nothing in them']],
    setup() {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, HALF = Math.PI / 2;
        const free = (o = {}) => Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, ...o });
        const ROW = Score.ROW ?? ['lug', 'shim', 'plinth', 'drum', 'skittle', 'jug', 'egg', 'bobbin', 'pear', 'bell', 'top', 'bap', 'taper'];
        // ── the star: they carried her, and they fall flat on their backs round the bench, arms
        // still up: paper, so from above each was a line and is now a long triangle ──────────
        const HUB = [-5.6, 0, 2.7], RING = ['taper', 'jug', 'top', 'shim', 'bell', 'drum', 'egg', 'plinth', 'pear', 'bobbin', 'skittle', 'bap'], BACK = { plinth: 0.5, shim: 0.3 };
        const star = RING.map((n, k) => {
            const P = Folk.stand(n); for (const q of ['R', 'L']) Moves.arm(P, q, { out: n === 'taper' ? 2.5 : 2.42, len: n === 'taper' ? 0.9 : 0.97, palm: [0, 0, 1], curl: 0.05, thumb: 0, pole: [q === 'L' ? 1 : -1, 0.3, 0.02] });
            P.look = [0, 0.1]; P.mouth = -0.1; P.browLift = 0.6; P.open = 0.25; const a = 2.62 + (k * Math.PI) / 6, r0 = 1.42;
            // tip 0 on their feet .. 1 flat on their backs, heels where they were
            const M = (tip) => { const th = tip * (Math.PI / 2) * 0.985; return mm(frame([HUB[0] + Math.sin(a) * r0, 0.03 + (BACK[n] ?? 0) * Math.sin(th), HUB[2] + Math.cos(a) * r0], [0, a + Math.PI, 0]), frame([0, 0, 0], [-th, 0, 0])); };
            const r = Folk.rig(P); return { n, P, k, M, arm: [r.armR.sh, r.armR.e, r.armR.w] };
        });
        // draws somebody upright and then moves the whole sheet to M
        const inv = (M, p) => { const q = V.sub(p, [M[3], M[7], M[11]]); return [0, 1, 2].map((i) => q[0] * M[i] + q[1] * M[4 + i] + q[2] * M[8 + i]); };
        const sheet = (F, n, P, M) => { const s = EarlyCG.soup(), ST = EarlyCG.ST; Film.folk(F, n, { ...P, eye: inv(M, F.cam.eye) }, { out: s }); for (let i = 0; i < s.n * 3; i++) { const o = i * ST, p = mp(M, [s.d[o], s.d[o + 1], s.d[o + 2]]), m = md(M, [s.d[o + 3], s.d[o + 4], s.d[o + 5]]); for (let j = 0; j < 3; j++) { s.d[o + j] = p[j]; s.d[o + 3 + j] = m[j]; } } for (let i = 0; i < s.n; i++) F.people.take(s, i); };
        return { V, frame, mm, mp, md, E, seg, clamp, mix, path, HALF, free, ROW, star, sheet, inv };
    },
    draw(F, S) {
        const { V, frame, mm, mp, md, E, seg, clamp, mix, path, HALF, free, ROW, star, sheet, inv } = S, b = F.bar, beat = F.beat;
        const M = Marks.at(104), BENCH = [M.quoin.p[0], 0, M.quoin.p[2]], row = (f, only = ROW) => only.forEach((n) => { const P = Folk.stand(n, { p: [...M[n].p], yaw: M[n].yaw }); f(P, n, 12 - ROW.indexOf(n)); Film.folk(F, n, P); });
        const player = (o) => { Film.folk(F, 'quoin', o.P); Chip.guitar(F.people, o.G); if (o.chip) Chip.draw(F.people, o.chip, { edge: { lines: F.lines, eye: F.cam.eye } }); if (o.string) Chip.string(F.lines, o.string.a, o.string.b, { amp: o.string.amp, t: F.t, width: 1.3, ghosts: 5, n: 24 }); };
        const town = (o) => { Marks.town(F, o); Props.name(F); };

        // ── her view ───────────────────────────────────────────────────────────────────────
        const arms = () => {
            // one falls, and she looks along him; one falls, and she is quicker; then all the rest, round the bench
            const x = beat - 380, FALL = (k) => (k ? k < 2 ? 3 : 4.75 + 0.12 * (k - 2) : -0.1), down = (k) => { const u = (x - FALL(k)) / 0.62; return u < 1 ? E.in(u) : 1 - 0.03 * E.bump((u - 1) / 0.35); };
            const on = (k, u) => { const q = star[k], [s, e, w] = q.arm.map((p) => mp(q.M(1), p)); return u < 0.5 ? V.lerp(s, e, u * 2) : u <= 1 ? V.lerp(e, w, u * 2 - 1) : V.add(w, V.mul(V.norm(V.sub(w, e)), (u - 1) * 0.5)); };
            const c = [-5.72, 0.9, 3.0], K = [[0, [...c, 2.6]], [0.3, [...c, 2.6]], [1.35, [...on(0, 0), 1.3]], [2.0, [...on(0, 0.5), 1.0]], [2.65, [...on(0, 1.05), 0.9]], [2.95, [...on(0, 1.08), 0.9]], [3.75, [...on(1, 0.25), 1.5]], [4.4, [...on(1, 1.05), 1.0]], [4.8, [...on(1, 1.08), 1.0]], [6.3, [-5.57, 0, 2.86, 7.6]], [8, [-5.57, 0, 2.86, 7.45]]];
            const q = path(K, x); F.cam = { eye: [q[0] + 0.02 * q[3], q[1] + q[3], q[2]], at: [q[0], q[1], q[2]], fov: 0.84 }; town({ skip: ['south'] });
            for (const p of star) sheet(F, p.n, p.P, p.M(down(p.k))); const Qn = Marks.pose(95, 'quoin', beat); Qn.tilt = [-0.7, 0, 0]; Qn.look = [0, 0.3]; Film.folk(F, 'quoin', Qn);
            const P = Marks.pose(95, 'tris', beat); P.tilt = [-0.95, 0, 0]; P.shift = [0, -0.1]; P.y += 0.0; P.look = [clamp(-(q[2] - 3.1) / 2, -1, 1), clamp(-(q[0] + 5.6) / 2, -1, 1)]; const up = seg(x, 7.0, 7.8); if (up > 0) { const G = Tris.rig(P).G, Q = { ...P, hands: { ...P.hands, R: { M: Tris.palm(mp(G, [-0.05, 0.12, mix(0.12, 0.62, up)]), md(G, [0.12, -1, 0]), md(G, [0, 0, -1])), curl: 0.03, spread: 1.2, thumb: 0, pole: [-1, 0.2, 0.3] } } }; P.hands = Chip.toward(P, Q, up).hands; }
            Film.tris(F, P); F.mirrorAt = [-5.6, 1.4, 3.15];
        };
        // ── the palm ───────────────────────────────────────────────────────────────────────
        const palm = () => {
            const k = seg(F.st, 0, 2.2, E.out); F.cam = { eye: V.lerp([-3.3, 1.66, 3.62], [-3.4, 1.62, 3.56], k), at: [-5.0, 1.06, 3.2], fov: 0.7 }; town();
            // nothing in her moves but the lids: the hand comes down, and that is all there is to see
            const P = Marks.pose(95, 'tris', 380), G = Tris.rig(P).G, hit = F.st, down = seg(hit, 0, 0.09, E.in), give = 0.012 * E.bump((hit - 0.09) / 0.12), w = mp(G, [-0.13, 0.16, mix(0.62, 0.125, down) - give]);
            P.hands.R = { M: Tris.palm(w, md(G, [0.28, -1, 0]), md(G, [0, 0, -1])), curl: 0.02, spread: 1.7, thumb: 0, pole: [-1, 0.5, 0.3] }; P.look = [-0.45, -1]; P.lid = mix(1, 0.8, seg(hit, 0.2, 0.5)) * (1 - E.bump((hit - 1.12) / 0.2));
            Film.tris(F, P); Film.folk(F, 'quoin', Marks.pose(95, 'quoin', 380)); row((Q) => Moves.cheer(Q, 1)); F.mirrorAt = [-5.2, 1.2, 3.15];
        };
        // ── he carries it off ──────────────────────────────────────────────────────────────
        const load = () => {
            const x = beat - 392; F.cam = { eye: [1.6, 1.1, 4.9], at: [-5.6, 1.42, 3.05], fov: 0.68 }; town();
            const HER = [-4.55, 0, 2.55], y0 = 0.5, HIM = V.add(HER, [1.72 * Math.sin(y0), 0, 1.72 * Math.cos(y0)]), T0 = free({ p: HER, yaw: y0 }), G0 = Chip.present(T0);
            const loaded = (o) => { const P = Gang.bearer('quoin', { h: 0.62, beat, ...o }); P.brow = -0.7; P.tilt = [P.tilt[0] + 0.1, P.tilt[1], P.tilt[2] - 0.06]; P.hands.L = { ...P.hands.L, curl: 1, thumb: 1 }; return Chip.shoulder(P); };
            // four good paces, one a beat, and he has gone; then he comes back the way he went, still walking forwards
            const st = Gang.step('arcade', Math.max(0, x - 1), 0.82), back = (x) => path([[8.7, 7.2], [9.3, 5.6], [9.7, 5.2], [10.3, 2.95], [10.6, 2.15]], x);
            const dragged = (x) => loaded({ p: [mix(-4.2, BENCH[0] + 0.42, seg(x, 9.6, 10.6)), 0, back(x)], yaw: HALF * seg(x, 9.95, 10.6), step: Gang.step('arcade', x, 0.5), stride: 0.5, h: 0.4 });
            let o, T = T0;
            if (x < 1.4) { const P = Gang.bearer('quoin', { p: HIM, yaw: y0 + Math.PI, h: 0.5 }); P.brow = -0.6; o = Chip.hoist(P, G0, clamp((x - 0.2) / 1.2)); }
            else if (x < 8) o = loaded({ p: V.add(HIM, [0, 0, st.s]), yaw: mix(y0 + Math.PI, TAU, seg(x, 1.4, 2.1)), step: st, stride: 0.82 });
            else { o = dragged(Math.min(x, 10.6)); const set = Chip.settle(clamp((x - 10.6) / 1.3), { p: BENCH, yaw: HALF }), u = seg(x, 10.35, 10.75); if (u > 0) o = { P: Chip.toward(o.P, set.P, u), G: Chip.glide(o.G, set.G, u) }; }
            const look = (P, l, o2 = {}) => Object.assign(P, { look: l, ...o2 });
            if (x < 6.3) {
                const drop = free({ p: HER, yaw: y0 }); T = Chip.toward(look(T0, x < 4.4 ? [0.1, x < 1 ? -0.4 : 0.1] : [-0.1, 0]), look(drop, [0, -1]), seg(x, 5.3, 5.8)); T.look = x < 1 ? [0, -0.4] : x < 4.6 ? [-0.5, 0] : x < 5.9 ? [0, -0.9] : [-1, 0.1]; T.lid = 1 - E.bump((x - 4.5) / 0.3) - E.bump((x - 5.85) / 0.25);
            } else if (x < 8) { const s = path([[6.3, 0], [6.6, 0.4], [7.6, 5.4]], x); T = free({ p: V.add(HER, [0.1, 0, s]), yaw: mix(y0, 0, seg(x, 6.2, 6.5)), look: [0, 0.1] }); Tris.walk(T, s, { stride: 1.05, lift: 0.3 }); T.tilt[0] += 0.18 * seg(x, 6.2, 6.6); }
            else {
                // by the headstock, backwards; then two steps round him, and both hands to it
                const w = Math.min(x, 10.0), d = x > w ? dragged(w) : o, h = Chip.behind(d.G), g = Chip.helper({ p: BENCH, yaw: HALF }), v = seg(x, 10.0, 10.75), A = free({ p: h.p, yaw: h.yaw }), B = free({ p: g.p, yaw: g.yaw - TAU });
                Tris.walk(A, -(back(w) - 7.2), { stride: 0.7, lift: 0.2 }); A.tilt[0] -= 0.12; Chip.hook(A, d.G); Chip.guide(B, o.G); T = Chip.toward(A, B, v); T.look = [0.2, 0.3]; const wide = 0.4 * E.bump(v); T.p = V.add(T.p, [wide, 0, 0]);
                if (v > 0 && v < 1) for (const [k, u0] of [['L', 0], ['R', 0.45]]) { const f = (P) => mp(frame(P.p, [0, P.yaw, 0]), P.feet[k].p), u = clamp((v - u0) / 0.55), q = V.lerp(f(A), f(B), u); q[1] += 0.16 * E.bump(u); q[0] += wide; T.feet[k] = { ...T.feet[k], p: inv(frame(T.p, [0, T.yaw, 0]), q) }; }
            }
            Film.folk(F, 'quoin', o.P); Chip.guitar(F.people, o.G); Film.tris(F, T); F.mirrorAt = V.add(T.p, [0, 1.2, 0]);
            const eye = x < 5.4 || x > 8.6 ? V.add(o.P.p, [0, 1.3, 0]) : V.add(T.p, [0, 1.3, 0]); eye[2] = Math.min(eye[2], 7.5);
            row((P, n, i) => Moves.look(P, eye, { turn: 0.9 }));
        };
        // ── he plays ───────────────────────────────────────────────────────────────────────
        const at = (x) => { // x: beats from 101. The fist opens; a note on the third beat; then two a bar, then four
            const o = { p: BENCH, yaw: HALF }; if (x < 2) return Chip.begin(path([[0, 0], [0.45, 0.27], [1.05, 0.36], [1.8, 1]], x), 0, { ...o, density: 1 });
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
            const x = beat - 404, k = seg(x, 1.0, 2.8); F.cam = { eye: V.lerp([-3.7, 1.55, 1.75], [-2.95, 1.36, 1.92], k), at: V.lerp([-5.15, 1.18, 2.12], [-5.1, 1.06, 2.08], k), fov: mix(0.6, 0.64, k) }; town();
            player(at(x)); Film.tris(F, knees({ look: [1, -0.5] })); purl(x); row(() => {}); F.mirrorAt = [-5.6, 1.2, 3.15];
        };
        const lean = () => {
            const x = beat - 404; F.cam = { eye: V.lerp([-3.1, 1.25, 4.15], [-3.15, 1.25, 4.0], F.u), at: [-4.95, 1.4, 0.4], fov: 0.72 }; town();
            player(at(x)); Film.tris(F, knees({ look: [1, -0.1] })); F.mirrorAt = [-5.6, 1.2, 3.15];
            // from here the row is thirteen lines, and one after another every line has a face
            ROW.forEach((n) => { const i = 12 - ROW.indexOf(n), u = seg(x, 5.3 + 0.19 * i, 5.75 + 0.19 * i, (v) => E.back(v, 1.3)), P = Folk.stand(n), a = 0.3 * u * (i ? 1 : 0.4), side = [0, 0.42, 0.05, 0.45, 0.02, 0.65, 0.25, 0.9, 0.5, 1.2, 0.8, 1.45, 1.1][i], v = seg(x, 5.3 + 0.19 * i, 5.75 + 0.19 * i), m = M[n].p; P.look = [-0.6, -0.2]; P.browLift = 0.7 * u; P.open = 0.25 * u; P.mouth = 0.4 * u; if (n === 'taper') P.bend = { a: 0.9 * u, k: 1, at: 0.4, dir: HALF }; sheet(F, n, P, mm(frame([m[0] + side * 0.91 * v, 0.14 * E.bump(v), m[2] - side * 0.41 * v], [0, mix(HALF, 0.42, u), 0]), frame([0, 0, 0], [0, 0, -a]))); });
            purl(x);
        };
        const hands = () => {
            const x = beat - 404; F.cam = { eye: [-2.8, 1.3, 3.08], at: [-5.2, 1.24, 3.08], fov: 0.75 }; town(); player(at(x)); row(() => {});
            const A = knees({ look: [-0.6, -0.8] }), B = knees({ look: [0.6, -0.5] }), R = Tris.rig(A).R, h = (s) => ({ M: Tris.palm(mp(R, [s * 0.5 - 0.06, 1.02, 0.95]), md(R, [s * 0.16, 1, 0.05]), md(R, [s * 0.12, 0, -1])), curl: 0.06, spread: 1.7, thumb: -0.35, pole: [s * 0.35, -1, 0] }); B.hands = { R: h(-1), L: h(1) };
            // her right hand, her left; him; and then the two of them turn to face each other, and stop
            const C = { ...B, hands: Object.fromEntries([['R', -1], ['L', 1]].map(([k, s]) => [k, { M: Tris.palm(mp(R, [s * 0.48 - 0.09, 1.04, 0.9]), md(R, [s * 0.04, 1, 0.2]), md(R, [-s, 0, -0.12])), curl: 0.12, spread: 0.9, thumb: 0, pole: [s * 0.35, -1, 0] }])) };
            const T = x < 11 ? Chip.toward(A, B, seg(x, 9.05, 10.1)) : Chip.toward(B, C, seg(x, 11.1, 11.55)); T.look = x < 10 ? [-0.7, -0.7] : x < 10.6 ? [0.7, -0.7] : x < 11.15 ? [1, 0] : [0.1, -0.95]; T.lid = 1 - E.bump((x - 9.85) / 0.3) - E.bump((x - 11.0) / 0.3); Film.tris(F, T); F.mirrorAt = [-5.6, 1.2, 3.15];
        };
        const TAU = Math.PI * 2; [arms, palm, load, fist, lean, hands][F.i]();
    },
});
