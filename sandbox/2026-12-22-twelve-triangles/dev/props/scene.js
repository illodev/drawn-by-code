// The set's moving parts, one view per second (--at 0,1,2 …); see VIEWS. A view: { bar, cam, draw(F) }.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const CASECAM = { eye: [1.3, 1.7, 3.6], at: [0.95, 0.75, -0.3], fov: 0.84 };
const PORTRAIT = { eye: [0.2, 1.6, 4.5], at: [0, 1.5, 0], fov: 0.84 };
const her = (F, bar, o = {}) => { const Q = Score.her(F.t).Q, P = Tris.play(Tris.stand({ p: o.p ?? [0, 0, 0], yaw: o.yaw ?? 0 }), F.beat); Tris.draw(F.live, F.lines, P, Q, { ring: F.t }); F.mirrorAt = o.p ? [o.p[0], o.p[1] + 1.15, o.p[2]] : [0, 1.15, 0]; return P; };
const RIGB = (o = {}) => ({ eye: [0, 4.2, 46], at: [0, 2.2, 0], fov: 0.14, near: 36.5, ...o });
// the lamplighter on her hillside: sold from behind, she is two hands and a lamp
const TAPER = (F, u) => { const x = 11 - 9.5 * u, z = -18.5 - 0.3 * Math.sin(u * 9), y = Props.slope(x, z), P = Folk.stand('taper', { p: [x, y, z], yaw: -0.25 }), g = [x - 0.25, y + 2.35 + 0.25 * Math.sin(u * 20), z + 0.4]; Folk.walk(P, 9.5 * u); Folk.grab(P, 'R', g, { fingers: [-0.3, 1, 0.5], palm: [0, 0.2, 1], curl: 0.9 }); Folk.grab(P, 'L', [x + 0.55, y + 1.5, z + 0.35], { fingers: [0.5, 0.6, 0.4], palm: [0, -0.4, 1], curl: 0.1 }); Folk.draw(F.people, 'taper', P, { ...Score.folk('taper', F.t) }); Props.lantern(F, EarlyCG.frame([g[0], g[1] + 0.1, g[2]], [0.25, 0, 0.2])); };
// four porters and the stone table over their heads
const TABLE = (F) => { const top = 1.78, p = [0, 0, 0.9]; Props.table(F, { p, yaw: 0.3, top }); [['plinth', -0.95, 0.35], ['quoin', 0.95, 0.35], ['shim', 0.75, 1.75], ['lug', -0.75, 1.75]].forEach(([n, x, z], k) => { const P = Gang.under(n, { p: [x, 0, z], yaw: 0, s: 1.3 + k * 0.4, top, N: 480, bearers: 4, beat: F.beat, k }); Folk.draw(F.people, n, P, { ...Score.folk(n, F.t) }); }); };
// Tris with the case hanging from her left hand
const CARRY = (F, Q) => { F.mirrorAt = [0, 1.15, 0]; const P = Tris.stand({ guitar: 'back' }); P.hands = { R: { p: [-0.74, 0.86, 0.16], r: [Math.PI, -0.35, 0], curl: 0.35, thumb: 0.3 }, L: { p: [0.86, 0.72, 0.1], r: [Math.PI, 0, 0], curl: 0.92, thumb: 0.8 } }; Tris.draw(F.live, F.lines, P, Q ?? Score.her(F.t).Q); const r = Tris.rig(P); Props.case(F, { open: 0, M: Props.caseIn(r.armL.H, 0) }); };
const VIEWS = [
    // 0–5 the set at home, as approved: nothing here may change
    { bar: 0, cam: PORTRAIT, draw(F) { Plaza.draw(F); her(F); } },
    { bar: 0, cam: { eye: [0, 11, 9], at: [0, 0, -2.5], fov: 0.95 }, draw(F) { Plaza.draw(F); } },
    { bar: 30, cam: { eye: [-6, 1.7, 1], at: [2, 1.4, -4], fov: 0.95 }, draw(F) { Plaza.draw(F); } },
    { bar: 70, cam: PORTRAIT, draw(F) { Plaza.draw(F); her(F); } },
    { bar: 70, cam: { eye: [0, 11, 9], at: [0, 0, -2.5], fov: 0.95 }, draw(F) { Plaza.draw(F); } },
    { bar: 0, cam: RIGB(), draw(F) { Plaza.draw(F); F.style = { hazeFrom: 58 }; } },
    // 6–15 the arcade as a load
    { bar: 46.1, cam: RIGB(), draw(F) { Plaza.draw(F, { skip: ['arcade'] }); Props.arcade(F, { dx: Score.arcade(F.bar), z: Plaza.LANE, dy: 0.35 }); her(F); F.style = { hazeFrom: 58 }; } },
    { bar: 46.1, cam: { eye: [-5.5, 1.2, 8.5], at: [0, 1.9, 1.5], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['arcade'] }); Props.arcade(F, { dx: Score.arcade(F.bar), z: Plaza.LANE, dy: 0.35 }); her(F); } },
    { bar: 42.3, cam: { eye: [-9.4, 1.5, -1.2], at: [-3.2, 2, -8], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['arcade'] }); Props.arcade(F, { z: Plaza.Z + 1.2, tilt: 0.3 }); her(F); } },
    { bar: 115.2, cam: { eye: [0.9, 1.5, 2.4], at: [-0.3, 1.8, -1], fov: 1.05 }, draw(F) { Plaza.draw(F, { skip: ['arcade', 'hill', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.arcade(F, { fold: 1, dy: 0.9 }); her(F); } },
    { bar: 115.2, cam: { eye: [1, 10, 8.5], at: [0, 0.6, -0.5], fov: 0.9 }, draw(F) { Plaza.draw(F, { skip: ['arcade', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.arcade(F, { fold: 1, spin: 0.7 }); her(F); } },
    { bar: 116.2, cam: { eye: [1, 10, 8.5], at: [0, 0.6, -2.5], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['arcade', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.arcade(F, { fold: 0.5, lift: [0, 0.2, 0.4, 0.5, 0.5, 0.4, 0.2, 0] }); her(F); } },
    { bar: 47.2, cam: { eye: [4, 3.4, -4.5], at: [0, 1.6, 2.7], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['arcade'] }); Props.arcade(F, { dx: Score.arcade(F.bar) - 1.5, z: Plaza.LANE, dy: 0.1 }); her(F); } },
    { bar: 48, cam: { eye: [0, 1.6, 6], at: [0, 1.5, -8], fov: 0.9 }, draw(F) { Plaza.draw(F, { skip: ['arcade'] }); } },
    { bar: 117, cam: { eye: [5.4, 1.5, 4.2], at: [0, 1.7, 0], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['arcade', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*', 'lamp'] }); Props.arcade(F, { fold: 1, dy: 0.02, spin: 2.6 }); her(F); } },
    { bar: 41.5, cam: { eye: [2.2, 0.45, 2.6], at: [-0.6, 1.7, -6], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['balls'] }); Props.balls(F); her(F); } },
    // 16–21 the camera path of bars 39–41, 22–23 the hill dragged, 24–25 gone
    ...[0, 0.3, 0.5, 0.66, 0.82, 1].map((u) => ({ bar: 39 + 2 * u, cam: null, draw(F) { F.cam = Props.overHill(u); Plaza.draw(F, { skip: ['hill', 'south'] }); Props.windows(F, Props.LIT + Math.floor(u * 8)); her(F); TAPER(F, u); } })),
    { bar: 64, cam: RIGB(), draw(F) { Plaza.draw(F, { skip: ['hill'] }); Props.hill(F, { dx: 8 }); F.style = { hazeFrom: 58 }; } },
    { bar: 65.6, cam: RIGB(), draw(F) { Plaza.draw(F, { skip: ['hill'] }); Props.hill(F, { dx: 24 }); F.style = { hazeFrom: 58 }; } },
    { bar: 90, cam: { eye: [0, 14, 12], at: [0, 2, -8], fov: 0.9 }, draw(F) { Plaza.draw(F); her(F); } },
    { bar: 90, cam: { eye: [3, 5.6, 4], at: [-3, 3.2, -9], fov: 0.9 }, draw(F) { Plaza.draw(F); her(F); } },
    // 26–33 the skyline on shoulders (bars 113–115), then flying home; 34–35 edge on
    ...[1.1, 0, -1.1].map((a) => ({ bar: 113, cam: { eye: [1.2, 1.45, 2.3], at: [-0.35, 1.75, -1], fov: 1 }, draw(F) { Plaza.draw(F, { skip: ['hill', 'arcade', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.skyline(F, { a }); her(F); } })),
    { bar: 113, cam: { eye: [2, 8, 8], at: [0, 1, -1], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['hill', 'arcade', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.skyline(F, { a: 0.3 }); her(F); } },
    ...[0.25, 0.5, 0.75, 0.98].map((u) => ({ bar: 114.5, cam: { eye: [0.4, 2.2, 8], at: [0, 2.9, -6], fov: 1 }, draw(F) { Plaza.draw(F, { skip: ['hill', 'column', 'basin', 'water', 'bowl', 'jets', 'leaves', 'trunk', 'orange*'] }); Props.skyline(F, { a: -0.6, home: u }); her(F); } })),
    { bar: 66.5, cam: { eye: [0.3, 1.5, 7], at: [0, 2.2, 0], fov: 0.8 }, draw(F) { Plaza.draw(F, { skip: ['hill'] }); Props.hill(F, { p: [0.3, 1.6, 0.4], yaw: Math.PI / 2 - 0.32, k: 0.42, flat: 1, land: false }); } },
    { bar: 66.7, cam: { eye: [0.3, 1.5, 7], at: [0, 2.2, 0], fov: 0.8 }, draw(F) { Plaza.draw(F, { skip: ['hill'] }); Props.hill(F, { p: [0.3, 1.6, 0.4], yaw: Math.PI / 2, k: 0.42, flat: 1, land: false, edge: 3 }); } },
    // 36–46 the case and the heap
    { bar: 0, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { open: 0 }); } },
    { bar: 0, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { open: 0.5 }); } },
    { bar: 0, cam: CASECAM, draw(F) { Plaza.draw(F); const P = Props.hook(Tris.stand({ p: [0, 0, 0], guitar: 'play', shift: [0.25, 0], y: 1.42, tilt: [0, 0, -0.12] }), 'L'); Tris.draw(F.live, F.lines, P, Tris.NONE); Props.case(F, { open: 1 }); } },
    { bar: 25, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 792 }); } },
    { bar: 33, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 1878 }); } },
    { bar: 51, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 5904 }); } },
    { bar: 57, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 15000 }); } },
    { bar: 68.9, cam: CASECAM, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 30272 }); } },
    { bar: 68.9, cam: PORTRAIT, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 30272 }); } },
    { bar: 68.9, cam: { eye: [4.6, 2.2, -4.2], at: [0.8, 0.5, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 30272 }); } },
    { bar: 68.9, cam: { eye: [0.5, 8, 3], at: [0.8, 0.5, -0.3], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F); Props.case(F, { heap: 30272 }); } },
    // 47–57 the well
    ...[69.1, 70.1, 71.1, 74].map((bar) => ({ bar, cam: PORTRAIT, draw(F) { Plaza.draw(F); const y = Score.well(F.bar); her(F, bar, { p: [0, y, 0] }); Props.well(F, y); Props.case(F, { p: [1.42, y, -0.35] }); Props.heapWell(F, 30272, null, { mix: (F.bar - 69) / 1.2 }); Props.name(F); } })),
    { bar: 74, cam: { eye: [0.8, 6, 3.4], at: [0.45, -0.6, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F, 74, { p: [0, -1.5, 0] }); Props.well(F, -1.5); Props.case(F, { p: [1.42, -1.5, -0.35] }); Props.heapWell(F, 30272); } },
    { bar: 74, cam: { eye: [0.8, 6, 3.4], at: [0.45, -0.6, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F, 74, { p: [0, -1.5, 0] }); Props.well(F, -1.5); Props.case(F, { p: [1.42, -1.5, -0.35] }); } },
    { bar: 74, cam: { eye: [-2.4, 1.3, 2.9], at: [0.4, -0.35, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F, 74, { p: [0, -1.5, 0] }); Props.well(F, -1.5); Props.case(F, { p: [1.42, -1.5, -0.35] }); Props.heapWell(F, 30272); } },
    { bar: 70.1, cam: { eye: [0.8, 6, 3.4], at: [0.45, -0.6, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); her(F, 74, { p: [0, -0.5, 0] }); Props.well(F, -0.5); Props.case(F, { p: [1.42, -0.5, -0.35] }); Props.heapWell(F, 30272, null, { mix: 0.5 }); } },
    { bar: 73, cam: { eye: [-0.35, 0.62, -1.5], at: [0.25, 0.25, 2.6], fov: 1 }, draw(F) { Plaza.draw(F); her(F, 74, { p: [0, -1.5, 0] }); Props.well(F, -1.5); Props.heapWell(F, 30272); } },
    { bar: 89, cam: { eye: [0.8, 6, 3.4], at: [0.45, -0.6, 0], fov: 0.84 }, draw(F) { Plaza.draw(F); Props.well(F, -1.5); Props.heapWell(F, 30272, -0.03, { hollow: 0 }); } },
    { bar: 111, cam: { eye: [1.6, 2.6, 4.6], at: [0.8, -0.1, 0.4], fov: 0.84 }, draw(F) { Plaza.draw(F); const y = Score.well(F.bar); Props.well(F, y); Props.case(F, { p: [1.42, y, -0.35] }); Props.heapWell(F, 15000, y + 0.35, { hollow: 0 }); Props.stream(F.loose, F.t, { path: [[1.2, 0, 1.4], [2.6, 0, 1.9], [4.6, 0, 1.2], [6, 0, -1]] }); } },
    // 58–65 her name: 2 letters, 4, from the side, coming down, going into the well
    { bar: 68.45, cam: { eye: [0.4, 1.3, 7], at: [0, 2.6, 0], fov: 0.9 }, draw(F) { Plaza.draw(F); her(F); Props.name(F); } },
    { bar: 73, cam: { eye: [0.4, 1.3, 7], at: [0, 2.6, 0], fov: 0.9 }, draw(F) { Plaza.draw(F); her(F); Props.name(F); } },
    { bar: 77, cam: { eye: [-4.2, 2.4, 0.6], at: [-0.2, 4.9, -4.4], fov: 0.9 }, draw(F) { Plaza.draw(F); Props.name(F, { turn: 0.5 }); } },
    { bar: 80, cam: { eye: [2.6, 5.6, -10.4], at: [-0.35, 5, -4.4], fov: 0.8, near: 0.5 }, draw(F) { Plaza.draw(F); her(F, 80, { p: [0, -1.5, 0] }); Props.well(F, -1.5); Props.name(F, { n: 140, turn: 0.2 }); } },
    ...[97.1, 97.3, 97.55, 97.85].map((bar) => ({ bar, cam: { eye: [0.4, 2.4, 8.4], at: [0.1, 2.7, 0], fov: 0.95 }, draw(F) { Plaza.draw(F); const y = -1.5; Props.well(F, y); Props.heapWell(F, 30272, -0.6); her(F, bar, { p: [0, y, 0] }); Props.name(F, { level: -0.6 }); } })),
    // 66–71 the table from below, on hands, from above; bench and rope; the case carried; the case out of a hand
    { bar: 7.5, cam: { eye: [0.1, 0.35, 3.1], at: [0, 1.75, 0.9], fov: 1.1 }, draw(F) { Plaza.draw(F); TABLE(F); } },
    { bar: 7.5, cam: { eye: [0.6, 1.5, 5.6], at: [0, 1.2, 0.9], fov: 0.9 }, draw(F) { Plaza.draw(F); TABLE(F); } },
    { bar: 7.5, cam: { eye: [2, 4.6, 4.4], at: [0, 1.4, 0.9], fov: 0.9 }, draw(F) { Plaza.draw(F); TABLE(F); } },
    { bar: 7.5, cam: { eye: [-2.6, 1.6, 5], at: [-5.4, 0.45, 2.6], fov: 0.8 }, draw(F) { Plaza.draw(F); Props.coil(F, { M: EarlyCG.frame([-5.55, 0.42, 2.9]), flat: true }); Props.coil(F, { M: EarlyCG.frame([-5.33, 0.3, 2.1], [0, 1.57, 0]), r: 0.13, tail: [-4.4, 0.02, 2.4] }); Props.pole(F, [-5.2, 0.02, 3.6], [-5.62, 1.9, 3.2]); } },
    ...[0.5, -1.2].map((a) => ({ bar: 117, cam: { eye: [3 * Math.sin(a), 1.3, 3.4 * Math.cos(a)], at: [0.1, 0.95, 0], fov: 0.84 }, draw(F) { Plaza.draw(F, { skip: ['column', 'basin', 'water', 'bowl', 'jets'] }); CARRY(F); } })),
    // 72–73 the case in a full hand, 74–81 the balls, 82–89 the stream
    ...[0.6, -1.9].map((a) => ({ bar: 80, cam: { eye: [0.8 + 1.5 * Math.sin(a), 0.95, 1.6 * Math.cos(a)], at: [0.85, 0.66, 0.05], fov: 0.7 }, draw(F) { Plaza.draw(F); CARRY(F, Score.her(Song.bar(80)).Q); } })),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ bar: 40.95 + i * 0.13, cam: { eye: [3.4, 1.6, 4.6], at: [-0.7, 1.7, -4.5], fov: 0.95 }, draw(F) { Plaza.draw(F, { skip: ['balls'] }); Props.balls(F); her(F); } })),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ bar: 110.2 + i * 0.12, cam: { eye: [2.2, 1.1, 4.4], at: [2.2, 0, 0.9], fov: 0.8 }, draw(F) { Plaza.draw(F); const y = Score.well(F.bar); Props.well(F, y); Props.heapWell(F, 15000, 0.01, { hollow: 0 }); Props.stream(F.loose, F.t, { path: [[1.2, 0.02, 1], [2.6, 0, 1.6], [4.6, 0, 1.2], [6, 0, -1]], head: (i + 1) / 7 }); } })),
    // 90–92 the end of that path, nearer in time
    ...[0.9, 0.95, 1].map((u) => ({ bar: 39 + 2 * u, cam: null, draw(F) { F.cam = Props.overHill(u); Plaza.draw(F, { skip: ['hill', 'south'] }); Props.windows(F, Props.LIT + Math.floor(u * 8)); her(F); TAPER(F, u); } })),
    // 93–100 the heap growing, 100 a time
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ bar: 56, cam: { eye: [1.6, 1.5, 3.4], at: [1.4, 0.5, -0.4], fov: 0.7 }, draw(F) { Plaza.draw(F); Props.case(F, { heap: 9000 + i * 100 }); } })),
];
Motion.scene({
    fps: 1, duration: 400, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'set/plaza.js', 'set/props.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const v = VIEWS[Math.floor(t + 0.01)]; if (!v) { g.fillStyle = '#000'; g.fillRect(0, 0, 1440, 1080); return; }
        const s = Math.max(0, Song.bar(v.bar)), F = { t: s, bar: v.bar, beat: v.bar * 4, frame: 0, ground: [], still: [], cast: [], live: EarlyCG.soup(), people: EarlyCG.soup(), loose: EarlyCG.soup(), air: EarlyCG.soup(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), mirrorAt: null, style: {}, inside: '#4a3560', cam: v.cam };
        v.draw(F); F.loose.all(F.air);
        env.state.R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, mirrorAt: F.mirrorAt, clip: F.clip, inside: F.inside, hole: F.hole, shadowY: F.shadowY, style: { ...Look.at(v.bar), ...F.style }, seed: 1 });
    },
});
