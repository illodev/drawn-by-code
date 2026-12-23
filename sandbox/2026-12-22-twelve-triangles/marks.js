// WHO STANDS WHERE at every join between two sections. The section that ends there brings
// everybody to these marks; the one that starts there finds them on them. In between each
// section moves people as it likes. Metres, x to the right, z towards the lens; yaw 0 looks at
// the lens (+z), Math.PI / 2 to the right (+x).
//   Marks.at(33)             { bap: { p: [x, 0, z], yaw }, …, quoin: …, tris: { p, yaw }, purl }
//   Marks.stand(33, 'bap')   Folk.stand on that mark (then change the pose)
//   Marks.move(33, 'bap', 43, u)   between two marks, u 0..1: { p, yaw, m: metres walked }
//   Marks.pose(69, 'bap', F.beat)  what they are DOING at that join: the last frame of one section
//                            and the first of the next are this pose, and ease out of it and into it
//   Marks.CAM[69]            the camera of the cut, where both sides must agree on it
//   Marks.sit(P)             Tris (or her pose) seated on the porters' bench
//   Marks.hop(n, beat)       metres in the air after she stamps on bar 50.5
//   Marks.town(F, { skip, case: { M, open }, level })   everything that stands and is nobody: the plaza
//                            as the score has it (skip as in Plaza.draw), the round of paving at its
//                            depth, the case on its mark from bar −2 on, and the heap: a dune
//                            round the case to 69, then in the well with her, full to the
//                            brim at 89, back round the case at 112. Every section draws the
//                            heap through this and no other way. case: false, you carry it
// tools/check-marks.mjs draws them from above and complains when two people share a place.
const Marks = (() => {
    const { V } = EarlyCG, D = Math.PI / 180, TAU = Math.PI * 2;
    // on a circle round [cx, cz]; a in degrees from the lens (+z) towards the right; facing its centre
    const on = (a, r, c = [0, 0], out = false) => { const x = c[0] + Math.sin(a * D) * r, z = c[1] + Math.cos(a * D) * r; return { p: [x, 0, z], yaw: Math.atan2(c[0] - x, c[1] - z) + (out ? Math.PI : 0) }; };
    const at = (x, z, yaw = 0, y = 0) => ({ p: [x, y, z], yaw });
    const face = (x, z, to = [0, 0]) => at(x, z, Math.atan2(to[0] - x, to[1] - z));
    const TRIS = at(0, 0), W = Plaza.WELL, L = Plaza.LANE, R = Math.PI / 2;
    const FEET = { // the crowd at the foot of the arcade, out of everybody's way
        drum: at(-7.4, -7.2, 0.35), skittle: at(-6.3, -7.0, 0.3), jug: at(-5.3, -7.3, 0.2), egg: at(-0.1, -7.1, 0), bell: at(0.95, -7.3, -0.05), pear: at(1.95, -7.0, -0.1), bobbin: at(3.0, -7.3, -0.15), top: at(5.6, -7.1, -0.4), bap: at(6.7, -7.0, -0.45), taper: at(5.55, -5.6, -0.5) };
    const S = {
        // −6: she is behind the arches at the left, the porters rest at the foot of the second and fourth
        // piers; nobody at the third: the stone where her light is seen through it
        '-6': { tris: at(-6.5, -9.72, R), quoin: at(-1.36, -8.5, -0.15), plinth: at(-2.25, -7.82, -0.55), shim: at(-6.4, -8.5, 0.35), lug: at(-5.98, -7.6, 0.5) },
        // 0: the band comes in; the porters are walking off to the left with their poles
        0: { tris: TRIS, quoin: at(-3.4, 1.9, -R), plinth: at(-4.4, 2.3, -R), shim: at(-5.0, 0.95, -R), lug: at(-6.15, 0.6, -R) }, // behind the bench, not through it
        // 8: we are under the table, a porter at each corner of it and the middle open, so that she is
        // whole between them; Bap by the case, where bar 10 wants him; nobody behind Quoin's shoes
        8: { tris: TRIS, bap: face(2.05, 0.7), top: on(-68, 3.6), jug: on(-92, 3.9), bell: on(177, 4.1), pear: on(157, 3.2), egg: on(128, 3.5), skittle: on(-80, 5.2), drum: on(-112, 5.2), bobbin: on(150, 5.4), taper: face(3.1, -3.0), quoin: at(1.12, 4.05, -R), plinth: at(-1.12, 4.05, -R), shim: at(1.12, 5.95, -R), lug: at(-1.12, 5.95, -R) },
        // 25: the crowd draws back to the arcade; the porters at the start of the lane, under the ball's rope
        25: { tris: TRIS, ...FEET, quoin: at(-4.7, 3.3, -R), plinth: at(-6.5, 3.3, R), shim: at(-4.7, 2.1, -R), lug: at(-6.5, 2.1, R) },
        // 33: a half ring round her, open towards the lens, each reaching for something to give
        33: { tris: TRIS, bell: on(48, 3.1), pear: on(-48, 3.1), egg: on(68, 3.2), jug: on(-63, 3.3), drum: on(90, 3.1), skittle: on(-78, 3.1), bobbin: on(111, 3.2), top: on(-91, 4.2), bap: on(-98, 3), taper: on(134, 3.3), quoin: at(-4.75, 3.3, 1.9), plinth: at(-5.7, 3.5, 1.9), shim: at(-5.0, 2.2, 1.75), lug: at(-6.2, 2.3, 1.75) },
        // 43: fronts of people at the right; a porter at every second pier of the arcade
        43: { tris: TRIS, bell: face(2.9, 0.75), pear: face(3.0, -0.35), egg: face(3.95, 1.15), jug: face(3.85, 0.1), drum: face(3.95, -0.95), skittle: face(4.9, 0.65), bobbin: face(4.8, -0.45), top: face(5.0, -1.5), bap: face(5.75, 0.2), taper: face(5.9, -1.1), quoin: at(Plaza.X0 + Plaza.BAY * 1, -7.9, Math.PI), plinth: at(Plaza.X0 + Plaza.BAY * 3, -7.9, Math.PI), shim: at(Plaza.X0 + Plaza.BAY * 5, -7.9, Math.PI), lug: at(Plaza.X0 + Plaza.BAY * 7, -7.9, Math.PI) },
        // 61: everybody in the rope, along the lane, Quoin first
        61: { tris: TRIS, quoin: at(-3, L, R), ...Object.fromEntries(['shim', 'plinth', 'lug', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap', 'taper'].map((n, i) => [n, at(-3.8 - 0.78 * i, L + (i % 2 ? 0.36 : -0.36), R)])) },
        // 69: a ring round her, arms up; all but the porters flat as paper
        69: { tris: TRIS, plinth: on(-93, 4.2), shim: on(-96, 3.1), lug: on(-74, 3.2), bell: on(174, 3.3), pear: on(158, 3.3), egg: on(142, 3.3), jug: on(126, 3.3), bobbin: on(110, 3.3), drum: on(95, 3.4), skittle: on(80, 3.3), top: on(64, 3.2), bap: on(48, 3.1), taper: on(-54, 3.2), quoin: face(-4.6, 2.2) },
        // 87: four backs on the near rim of the well, heels on its edge; the flat ones behind it
        87: { tris: at(0, 0, 0, -W.depth), quoin: on(-37, W.r + 0.12, [W.x, W.z], true), shim: on(-12, W.r + 0.12, [W.x, W.z], true), lug: on(14, W.r + 0.12, [W.x, W.z], true), plinth: on(47, W.r + 0.12, [W.x, W.z], true), ...Object.fromEntries(['bap', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum'].map((n, i) => [n, on(88 + 23 * i, W.r + 0.35, [W.x, W.z])])), taper: on(-66, W.r + 0.4, [W.x, W.z]) },
        // 95: they have put her on the bench. The bench runs along z at x = −5.6, she and Quoin sit
        // looking right (+x); the row goes back from there towards the arcade, every
        // second one half a metre further from us
        95: { tris: at(-5.6, 3.15, R), quoin: at(-5.6, 2.15, R), ...Object.fromEntries(['taper', 'bap', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'plinth', 'shim', 'lug'].map((n, i) => [n, at(-5.6 - (i % 2) * 0.55, 1.05 - 0.74 * i, R)])) },
        // 112: she is on her mark, everybody at the poles on a circle of four metres
        // (nobody where the fountain and the tree still stand: the ring closes up when those are lifted)
        112: { tris: TRIS, ...Object.fromEntries(['quoin', 'bap', 'top', 'plinth', 'bell', 'pear', 'shim', 'bobbin', 'egg', 'lug', 'jug', 'skittle', 'drum', 'taper'].map((n, i) => { const m = on(i < 13 ? -104 + 19.6 * i : 172, 4); return [n, { p: m.p, yaw: m.yaw + R }]; })) },
        // 121: the lane is clear; Quoin alone in front of the bench, everybody else along the arcade
        121: { tris: TRIS, ...FEET, quoin: at(-5.1, L, R), plinth: at(-8.3, -6.6, 0.45), shim: at(-2.0, -7.4, 0.05), lug: at(4.3, -7.6, -0.25) },
    };
    S[104] = S[95]; S[51] = { ...S[43] }; // at 51 the same places, everyone in the air (Gang.hop)
    const PURL = { 8: face(-1.75, 1.35), 25: at(2.6, -5.9, -0.5), 33: face(1.2, -3.0), 43: face(6.4, 1.2), 51: face(6.4, 1.2), 61: at(3.4, -5.6, -0.6), 69: at(4.6, -4.4, -0.7), 87: at(5.6, -5.2, -0.8), 112: on(20, 5.1), 121: at(1.2, -6.2, 0) };
    for (const b of Object.keys(PURL)) S[b].purl = PURL[b];
    // the cameras both sides of a cut must share, to the pixel
    const FRONT = { eye: [0.2, 1.6, 4.45], at: [-0.4, 1.6, 0], fov: 0.86 };
    const CAM = {
        '-16': { eye: [2.6, 2.75, 4.6], at: [0, 1.0, 0], fov: 0.84 }, // E: the twelve panes are a box only from here
        // under the stone table, whose middle is over (0, 5). `way`: the camera of bars 7 to 10 by
        // beats, one move from the open square to a shoe and up to a face, through the cut
        8: { eye: [0.3, 0.36, 6.0], at: [0.72, 0.98, 1.6], fov: 0.84, way: {
            eye: [[27, [5.05, 0.78, 9.9]], [28, [4.45, 0.7, 9.2]], [30, [2.0, 0.5, 7.7]], [32, [0.3, 0.36, 6.0]], [33.6, [0.32, 0.24, 5.4]], [36.9, [0.42, 0.22, 5.2]], [38.3, [0.2, 0.42, 5.3]], [41, [0.1, 0.5, 5.4]]],
            at: [[27, [2.6, 1.1, 5.2]], [28, [2.2, 1.08, 4.6]], [30, [1.05, 1.02, 3.1]], [32, [0.72, 0.98, 1.6]], [33.6, [0.86, 0.62, 2.6]], [36.9, [0.92, 0.52, 2.9]], [38.3, [0.86, 1.18, 3.3]], [41, [0.84, 1.2, 3.3]]], fov: 0.84 } },
        69: FRONT, // the approved front view, held for three bars
    };
    const get = (b) => { const m = S[b]; if (!m) throw new Error(`Marks: nothing at bar ${b}; there is ${Object.keys(S).join(', ')}`); return m; };
    const stand = (b, n, o = {}) => { const m = get(b)[n]; return (n === 'tris' ? Tris.stand : (q) => Folk.stand(n, q))({ p: [...m.p], yaw: m.yaw, ...o }); };
    function move(a, n, b, u) { const A = get(a)[n], B = get(b)[n], d = V.sub(B.p, A.p), l = V.len(d); let t = B.yaw - A.yaw; t -= TAU * Math.round(t / TAU); return { p: V.lerp(A.p, B.p, u), yaw: A.yaw + t * u, m: l * u, heading: Math.atan2(d[0], d[2]), length: l }; }
    // she sits on the edge of the bench, her boots on the paving in front of it
    const sit = (P) => { P.y = 0.42 + Tris.B.h / 2 + 0.012; P.shift = [P.shift[0], 0.22]; for (const [k, d] of [['R', -1], ['L', 1]]) P.feet[k] = { ...P.feet[k], p: [d * 0.27, 0, 0.56], pitch: 0, yaw: d * 0.12 }; return P; };
    // everybody goes up together and comes down one by one; on the cut of 51 they are still
    // 0.4 to 0.7 m up and falling. What is not a person (hop('fountain', beat)) is down again by then
    const STAMP = 50.5 * 4, hop = (n, beat) => { const k = [...n].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 97, 7) / 97, who = n === 'purl' || n in Folk.SPEC, st = Song.beat(beat) - Song.beat(STAMP), T = n === 'tris' ? 0 : who ? 0.99 + 0.07 * k : 0.55 + 0.15 * k; return st <= 0 || st >= T ? 0 : 0.5 * 9 * st * (T - st) * (who ? 1 : 0.35); };
    function pose(b, n, beat = b * 4) {
        b = Number(b); const bare = b >= 60, P = stand(b, n), m = get(b)[n];
        if (n === 'tris') {
            if (b === 0) return Chip.ready(Tris.play(P, beat), 1);
            if (b === 95 || b === 104) { P.look = [0, 0.2]; if (b === 104) return sit(P); P.yaw -= 0.1; return Tris.play(sit(P), beat, { amp: 0.4 }); } // a little away from him, or the head of the guitar is in his face
            return Tris.play(P, beat);
        }
        if (b === 8 && Score.CROWD.includes(n)) return Moves.dance(n, beat, { p: [...m.p], yaw: m.yaw });
        if (b === 8) return Gang.under(n, { p: [...m.p], yaw: m.yaw, beat, top: TABLE.top, disc: [TABLE.p[0], TABLE.p[2], 1.5], N: 2000 });
        if (b === 51) { P.p[1] += hop(n, beat); return Moves.look(P, [0, 1.2, 0]); }
        if (b === 61) return Gang.loop(n, { p: [...m.p], yaw: m.yaw, beat, k: ['quoin', ...Score.ROW].indexOf(n), bare, to: [m.p[0] - 1.6, 0.56, L], h: 0.35 });
        if (b === 69) return Moves.cheer(Moves.look(P, [0, 1.5, 0]), 1);
        if (b === 95 || b === 104) { if (n === 'quoin') { const q = Gang.sit('quoin', { at: [m.p[0] + 0.25, 0.42, m.p[2]], yaw: m.yaw, beat, press: 0.2 }); if (b === 95) { q.tilt = [q.tilt[0] - 0.05, q.tilt[1] + 0.12, q.tilt[2] - 0.28]; q.look = [-0.8, -0.1]; } return q; } return b === 95 ? Moves.cheer(P, 1) : P; }
        if (b === 25 && Score.GANG.concat('quoin').includes(n)) return Moves.look(P, Ball.TOP);
        if (b === 33) return Moves.look(P, [0, 1.2, 0]);
        return P;
    }
    // what stands and is nobody, the same in every section
    const LEVEL = [[69, 0], [71.2, -0.88], [87, -0.88], [89, -0.03], [110, -0.03]], HOLLOW = [[86.9, 1], [87.9, 0]];
    const between = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (x < K[i + 1][0]) { const u = (x - K[i][0]) / (K[i + 1][0] - K[i][0]); return K[i][1] + (K[i + 1][1] - K[i][1]) * u * u * (3 - 2 * u); } return K.at(-1)[1]; };
    function town(F, { skip = [], case: box = {}, level = null } = {}) {
        const b = F.bar, w = Score.well(b), N = Score.heap(F.t), C0 = [1.42, w, -0.35]; Plaza.draw(F, { skip }); if (w < 0) Props.well(F, w);
        if (box && b >= -2) Props.case(F, { p: C0, open: 1, ...box });
        if (b <= 69 || b >= 112) return void Props.heap(F, N);
        const u = b < 87 ? (b - 69) / 1.2 : b < 110 ? 1 : 1 - (b - 110) / 2;
        Props.heapWell(F, N, level ?? (b < 110 ? between(LEVEL, b) : Math.max(-0.03, w + 0.02)), { hollow: between(HOLLOW, b), mix: Math.min(1, Math.max(0, u)) });
    }
    // the stone table at bar 8
    const TABLE = { p: [0, 0, 5], yaw: 0, top: 1.62 };
    return { at: get, stand, move, on, face, pose, sit, hop, town, TABLE, CAM, FRONT, ALL: S };
})();
