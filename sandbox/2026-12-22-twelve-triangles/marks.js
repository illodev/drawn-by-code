// WHO STANDS WHERE at every join between two sections. The section that ends there brings
// everybody to these marks; the one that starts there finds them on them. In between each
// section moves people as it likes. Metres, x to the right, z towards the lens; yaw 0 looks at
// the lens (+z), Math.PI / 2 to the right (+x).
//   Marks.at(33)             { bap: { p: [x, 0, z], yaw }, …, quoin: …, tris: { p, yaw }, purl }
//   Marks.stand(33, 'bap')   Folk.stand on that mark (then change the pose)
//   Marks.move(33, 'bap', 43, u)   between two marks, u 0..1: { p, yaw, m: metres walked }
//   Marks.CAM[69]            the camera of the cut, where both sides must agree on it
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
        // −6: she is behind the arches at the left, the porters rest on the second and third piers
        '-6': { tris: at(-6.3, -9.5, R), quoin: at(-3.95, -8.05, 0.35), plinth: at(-5.0, -7.95, 0.2), shim: at(-6.15, -8.05, 0.1), lug: at(-7.25, -7.9, 0.25) },
        // 0: the band comes in; the porters are walking off to the left with their poles
        0: { tris: TRIS, quoin: at(-3.4, 1.9, -R), plinth: at(-4.4, 2.3, -R), shim: at(-5.3, 1.9, -R), lug: at(-6.2, 2.3, -R) },
        // 8: we are under the table; people round her in a loose ring
        8: { tris: TRIS, bap: face(-1.1, 1.5), top: on(-68, 3.6), jug: on(-92, 3.9), bell: on(177, 4.1), pear: on(157, 3.2), egg: on(128, 3.5), skittle: on(100, 4.1), drum: on(74, 3.7), bobbin: on(50, 4.2), taper: face(3.1, -3.0), quoin: at(0.75, 4.25, -R), plinth: at(-0.75, 4.25, -R), shim: at(0.75, 5.75, -R), lug: at(-0.75, 5.75, -R) },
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
        112: { tris: TRIS, ...Object.fromEntries(['quoin', 'bap', 'top', 'plinth', 'bell', 'pear', 'shim', 'bobbin', 'egg', 'lug', 'jug', 'skittle', 'drum', 'taper'].map((n, i) => { const m = on(-90 + (360 / 14) * i, 4); return [n, { p: m.p, yaw: m.yaw + R }]; })) },
        // 121: the lane is clear; Quoin alone in front of the bench, everybody else along the arcade
        121: { tris: TRIS, ...FEET, quoin: at(-5.1, L, R), plinth: at(-8.3, -6.6, 0.45), shim: at(-2.0, -7.4, 0.05), lug: at(4.3, -7.6, -0.25) },
    };
    S[104] = S[95]; S[51] = { ...S[43] }; // at 51 the same places, everyone in the air (Gang.hop)
    const PURL = { 8: face(1.9, 1.9), 25: at(2.6, -5.9, -0.5), 33: face(1.2, -3.0), 43: face(6.4, 1.2), 51: face(6.4, 1.2), 61: at(3.4, -5.6, -0.6), 69: at(4.6, -4.4, -0.7), 87: at(5.6, -5.2, -0.8), 112: on(20, 5.1), 121: at(1.2, -6.2, 0) };
    for (const b of Object.keys(PURL)) S[b].purl = PURL[b];
    // the cameras both sides of a cut must share, to the pixel
    const FRONT = { eye: [0.2, 1.6, 4.45], at: [-0.4, 1.52, 0], fov: 0.84 };
    const CAM = {
        '-16': { eye: [2.6, 2.75, 4.6], at: [0, 1.0, 0], fov: 0.84 }, // E: the twelve panes are a box only from here
        8: { eye: [0.4, 0.35, 5.0], at: [-0.35, 0.95, 0], fov: 0.84 }, // under the stone table, whose middle is over (0, 5)
        69: FRONT, // the approved front view, held for three bars
    };
    const get = (b) => { const m = S[b]; if (!m) throw new Error(`Marks: nothing at bar ${b}; there is ${Object.keys(S).join(', ')}`); return m; };
    const stand = (b, n, o = {}) => { const m = get(b)[n]; return (n === 'tris' ? Tris.stand : (q) => Folk.stand(n, q))({ p: [...m.p], yaw: m.yaw, ...o }); };
    function move(a, n, b, u) { const A = get(a)[n], B = get(b)[n], d = V.sub(B.p, A.p), l = V.len(d); let t = B.yaw - A.yaw; t -= TAU * Math.round(t / TAU); return { p: V.lerp(A.p, B.p, u), yaw: A.yaw + t * u, m: l * u, heading: Math.atan2(d[0], d[2]), length: l }; }
    return { at: get, stand, move, on, face, CAM, FRONT, ALL: S };
})();
