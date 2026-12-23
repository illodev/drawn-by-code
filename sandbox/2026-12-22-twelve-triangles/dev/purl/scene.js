// Purl and the rope splicer, one picture a second (--at 0,1,2 …); the names are in VIEWS.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const near = (x, y, z, d = 2.2, yaw = 0.7, h = 0.35, fov = 0.5) => ({ eye: [x + Math.sin(yaw) * d, y + h, z + Math.cos(yaw) * d], at: [x, y, z], fov });
const quoin = (F, W) => { Folk.draw(F.people, 'quoin', W.P, { ...Folk.level(1), handL: 2, handR: 2 }); Splice.rope(F.lines, W.rope); F.still.push({ s: BENCH(), M: EarlyCG.frame([0, 0, 0]) }); };
const BENCH = () => Plaza.make('dev bench', (s) => s.color('#a8745a').look({}).at([0, 0.21, 0], [0, 0, 0], () => s.box(2.2, 0.42, 0.5)));
const VIEWS = {
    // with Tris and Bap, for the size
    size: (F) => { Tris.draw(F.live, F.lines, Tris.stand({ p: [-0.9, 0, 0] }), Tris.level(1)); Folk.draw(F.people, 'bap', Folk.stand('bap', { p: [2.4, 0, 0] }), Folk.level(2)); Purl.draw(F.people, Purl.stand({ p: [0.8, 0, 0.4], yaw: 0.5 })); return { eye: [0.6, 1.5, 6.4], at: [0.7, 0.9, 0], fov: 0.6 }; },
    front3: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 })); return near(0, 0.6, 0, 2.6, 0.7, 0.5); },
    side: (F) => { Purl.draw(F.people, Purl.stand({ wag: 1 })); return near(0, 0.6, 0, 2.8, Math.PI / 2, 0.2); },
    front: (F) => { Purl.draw(F.people, Purl.stand({ wag: 1 })); return near(0, 0.6, 0, 2.6, 0, 0.3); },
    back: (F) => { Purl.draw(F.people, Purl.stand({ wag: 1 })); return near(0, 0.6, 0, 2.6, 2.6, 0.5); },
    counts: (F) => { [780, 700, 300, 60].forEach((n, i) => Purl.draw(F.people, Purl.stand({ p: [(i - 1.5) * 1.3, 0, 0], yaw: 0.9 }), n)); return { eye: [0.1, 1.1, 6], at: [0.1, 0.62, 0], fov: 0.68 }; },
    countsBack: (F) => { [780, 700, 300, 60].forEach((n, i) => Purl.draw(F.people, Purl.stand({ p: [(i - 1.5) * 1.15, 0, 0], yaw: -2.2 }), n)); return { eye: [0, 1.1, 4.6], at: [0, 0.6, 0], fov: 0.6 }; },
    face: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 })); return near(0, 0.95, 0.2, 1.5, 0.75, 0.25); },
    faceSide: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 })); return near(0, 0.9, 0.2, 1.6, -1.35, 0.12); },
    face2: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1, lid: 1, brow: 1, look: [0, 1], head: [-0.2, 0, 0.12] }), 700); return near(0, 0.95, 0.2, 1.5, -0.5, 0.2); },
    poor: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 }), 60); return near(0, 0.6, 0.1, 2.3, -0.8, 0.35); },
    poorSide: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 }), 60); return near(0, 0.6, 0.1, 2.3, -1.45, 0.1); },
    three: (F) => { Purl.draw(F.people, Purl.stand({ yaw: 0, wag: 1 }), 300); return near(0, 0.6, 0.1, 2.3, -0.9, 0.35); },
    trot: (F) => { for (let i = 0; i < 8; i++) { const P = Purl.stand({ p: [(i % 4 - 1.5) * 1.2, 0, i < 4 ? -1.2 : 0.6], yaw: Math.PI / 2, wag: Purl.wag(i / 8) }); Purl.trot(P, i * 0.105); Purl.draw(F.people, P); } return { eye: [0, 1.5, 6.4], at: [0, 0.5, -0.2], fov: 0.6 }; },
    trotPoor: (F) => { for (let i = 0; i < 8; i++) { const P = Purl.stand({ p: [(i % 4 - 1.5) * 1.2, 0, i < 4 ? -1.2 : 0.6], yaw: Math.PI / 2, wag: Purl.wag(i / 4) }); Purl.trot(P, i * 0.105); Purl.draw(F.people, P, 60); } return { eye: [0, 1.5, 6.4], at: [0, 0.5, -0.2], fov: 0.6 }; },
    sniff: (F) => { const T = Tris.stand(); Tris.draw(F.live, F.lines, T, { ...Tris.level(0), nose: 1, eyes: 1, boots: 1, legs: 1 }); const P = Purl.stand({ yaw: -1.75, wag: 1 }); Purl.sniff(P, 1, 0.3); Purl.put(P, [0.68, 0.34]); Purl.draw(F.people, P); return near(0.7, 0.55, 0.3, 3, 0.35, 0.4); },
    sitDuck: (F) => { Purl.draw(F.people, Purl.sit(Purl.stand({ p: [-1.1, 0, 0], yaw: 0.9 }), 1)); Purl.draw(F.people, Purl.sit(Purl.stand({ p: [0, 0, 0], yaw: 1.4 }), 1), 60); Purl.draw(F.people, Purl.duck(Purl.stand({ p: [1.2, 0, 0], yaw: 1.3 }), 1), 700); return { eye: [0.1, 1, 5.2], at: [0.1, 0.55, 0], fov: 0.56 }; },
    shake1: (F) => { for (let i = 0; i < 8; i++) { const u = 0.02 + i * 0.045, P = Purl.stand({ p: [(i % 4 - 1.5) * 1.25, 0, i < 4 ? -1.4 : 0.6], yaw: 0.9 }); Purl.shake(P, u); Purl.draw(F.people, P); } return { eye: [0, 1.7, 6.6], at: [0, 0.6, -0.2], fov: 0.6 }; },
    shake2: (F) => { for (let i = 0; i < 8; i++) { const u = 0.38 + i * 0.045, P = Purl.stand({ p: [(i % 4 - 1.5) * 1.25, 0, i < 4 ? -1.4 : 0.6], yaw: 0.9 }); Purl.shake(P, u); Purl.draw(F.people, P, u < Purl.SPRING ? 780 : 700); } return { eye: [0, 1.7, 6.6], at: [0, 0.6, -0.2], fov: 0.6 }; },
    spring: (F) => { const T = Tris.stand(); Tris.draw(F.live, F.lines, T, { ...Tris.level(0), nose: 1, eyes: 1, boots: 1, legs: 1 }); const P = Purl.stand({ p: [1.4, 0, 0.4], yaw: -1.9 }); Purl.shake(P, 0.67); for (const u of [0, 0.15, 0.3, 0.45, 0.6, 0.72, 0.8, 1]) Purl.spring(F.people, P, T, u); Purl.draw(F.people, P, 700); return near(0.7, 1.3, 0.3, 4.4, 0.2, 0.5); },
    // in motion: --at 20.00,20.04 … u in hundredths of a film second
    shakeMove: (F, x) => { const u = x, P = Purl.stand({ yaw: 0.75, wag: 0 }); Purl.shake(P, u); Purl.draw(F.people, P, u < Purl.SPRING ? 780 : 700); return { eye: [0, 1.0, 3.1], at: [0, 0.62, 0], fov: 0.5 }; },
    trotMove: (F, x) => { const m = x / 0.447 * 0.84, P = Purl.stand({ p: [m - 0.8, 0, 0], yaw: Math.PI / 2, wag: Purl.wag(x / 0.447) }); Purl.trot(P, m); Purl.draw(F.people, P, 700); return { eye: [0, 0.9, 3.6], at: [0, 0.55, 0], fov: 0.5 }; },
    flight: (F, x) => { const T = Tris.stand(), u = (x - 0.2) / 0.5, on = u >= 1; Tris.draw(F.live, F.lines, T, { ...Tris.level(0), nose: 1, eyes: 1, boots: 1, legs: 1, lock: on ? 1 : 0 }); const P = Purl.stand({ p: [1.25, 0, 0.6], yaw: -1.9 }); Purl.shake(P, Purl.SPRING + (x - 0.2) / 0.447 / 3); if (u >= 0 && u < 1) Purl.spring(F.people, P, T, u); Purl.draw(F.people, P, u < 0 ? 780 : 700); return { eye: [1.2, 1.7, 5.2], at: [0.6, 1.25, 0.2], fov: 0.5 }; },
    splice: (F, x) => { quoin(F, Splice.pose(76.95 + x, { p: [0, 0, 0], yaw: 0 })); return { eye: [0.5, 1.5, 3.2], at: [0, 0.85, 0.2], fov: 0.5 }; },
    spliceClose: (F, x) => { quoin(F, Splice.pose(76 + x * 2, { p: [0, 0, 0], yaw: 0 })); return { eye: [0.35, 1.45, 1.95], at: [0, 1, 0.6], fov: 0.5 }; },
    spliceSide: (F, x) => { quoin(F, Splice.pose(76 + x * 2, { p: [0, 0, 0], yaw: 0 })); return { eye: [1.5, 1.3, 1.4], at: [0, 0.98, 0.55], fov: 0.5 }; },
    spliceSide2: (F, x) => { quoin(F, Splice.pose(76 + x * 2, { p: [0, 0, 0], yaw: 0 })); return { eye: [-1.4, 1.6, 1.5], at: [0, 0.98, 0.55], fov: 0.5 }; },
    neckStory: (F, x) => { const u = x; quoin(F, Splice.neck(308 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.3, 1.5, 4.2], at: [0, 0.8, 0.4], fov: 0.5 }; },
    neckClose: (F, x) => { const u = 0.4 + x * 0.25; quoin(F, Splice.neck(308 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.55, 1.5, 2.4], at: [-0.28, 1.08, 0.9], fov: 0.4 }; },
    neckBack: (F, x) => { const u = 0.4 + x * 0.25; quoin(F, Splice.neck(308 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-1.8, 1.7, 0.7], at: [-0.35, 1.08, 0.85], fov: 0.45 }; },
    neckTris: (F, x) => { const u = 0.4; quoin(F, Splice.neck(308 + 8 * u, u, { p: [-0.9, 0, 0], yaw: 0, free: 'L' })); const T = Tris.stand({ p: [0.9, 0, 0.6] }); Tris.play(T, 311.2); Tris.draw(F.live, F.lines, T, Tris.level(2)); return { eye: [0.15, 1.6, 5.8], at: [0.15, 0.98, 0.4], fov: 0.6 }; },
    neckSit: (F, x) => { quoin(F, Splice.neck(316, 1, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.6, 1.0, 2.4], at: [0, 0.7, 0.2], fov: 0.6 }; },
    // two beats of work, frame by frame, then he hears it (stop from 0 at 1.3 s to 1 at 2.6 s)
    spliceMove: (F, x) => { quoin(F, Splice.pose(76 + x / 0.447, { p: [0, 0, 0], yaw: 0 })); return { eye: [0.35, 1.45, 2.1], at: [0, 1.02, 0.6], fov: 0.5 }; },
    spliceStop: (F, x) => { quoin(F, Splice.pose(77 + x * 4, { p: [0, 0, 0], yaw: 0, stop: x })); return { eye: [0.45, 1.6, 2.7], at: [0, 1.12, 0.5], fov: 0.5 }; },
    neckSitSide: (F, x) => { quoin(F, Splice.neck(316, 1, { p: [0, 0, 0], yaw: 0 })); return { eye: [-1.7, 0.8, 1.5], at: [0, 0.55, 0.2], fov: 0.5 }; },
    neckSitClose: (F, x) => { quoin(F, Splice.neck(316, 1, { p: [0, 0, 0], yaw: 0 })); return { eye: [0.5, 0.75, 1.7], at: [0, 0.48, 0.2], fov: 0.45 }; },
    // where the film puts him, with nothing passed: on Plaza.BENCH, facing the square
    place: (F) => { const W = Splice.pose(77.2); Folk.draw(F.people, 'quoin', W.P, Folk.level(2)); Splice.rope(F.lines, W.rope); if (Plaza.bench) Plaza.bench(F); return { eye: [-1.6, 1.5, 4.6], at: [-5.4, 0.9, 2.7], fov: 0.6 }; },
    // bars 118–119.25: the curls come back while she trots
    back8: (F) => { for (let i = 0; i < 8; i++) { const n = [60, 140, 220, 300, 460, 620, 700, 780][i], P = Purl.stand({ p: [(i % 4 - 1.5) * 1.2, 0, i < 4 ? -1.2 : 0.6], yaw: Math.PI / 2, wag: Purl.wag(i / 4) }); Purl.trot(P, i * 0.21); Purl.draw(F.people, P, n); } return { eye: [0, 1.5, 6.4], at: [0, 0.5, -0.2], fov: 0.6 }; },
    // bar 101: round the end of the bench
    peek: (F) => { F.still.push({ s: BENCH(), M: EarlyCG.frame([0, 0, 0]) }); const P = Purl.stand({ p: [1.02, 0, -0.45], yaw: 0.15, head: [0.1, -0.55, 0.3], look: [-0.8, 0.4], brow: 0.6 }); Purl.draw(F.people, P); return { eye: [0.4, 1.1, 3.2], at: [0.7, 0.55, 0], fov: 0.5 }; },
    // the end of it, frame by frame at 24: --at 39.00, 39.04 …
    neckEnd: (F, x) => { const u = 0.62 + x / 0.447 / 8; quoin(F, Splice.neck(304 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.3, 1.5, 4.2], at: [0, 0.8, 0.4], fov: 0.5 }; },
    neckDrop: (F, x) => { const u = 0.84 + x / 0.447 / 8; quoin(F, Splice.neck(304 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.3, 1.5, 4.2], at: [0, 0.8, 0.4], fov: 0.5 }; },
    neckCoil: (F, x) => { const u = 0.1 + x / 0.447 / 8; quoin(F, Splice.neck(304 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.3, 1.5, 3.4], at: [0, 1, 0.4], fov: 0.5 }; },
    neckChord: (F, x) => { const u = 0.45 + x / 0.447 / 8; quoin(F, Splice.neck(304 + 8 * u, u, { p: [0, 0, 0], yaw: 0 })); return { eye: [-0.55, 1.5, 2.4], at: [-0.28, 1.08, 0.9], fov: 0.4 }; },
    duckTrot: (F) => { for (let i = 0; i < 4; i++) { const P = Purl.duck(Purl.stand({ p: [(i - 1.5) * 1.25, 0, 0], yaw: Math.PI / 2, wag: Purl.wag(i / 4) }), 1); Purl.trot(P, 0.1 + i * 0.105); Purl.draw(F.people, P, 700); } return { eye: [0.1, 1.3, 6], at: [0.1, 0.55, 0], fov: 0.56 }; },
    // the light of the last bars, and the curl that has just come back bouncing in (n from the score)
    late: (F) => { F.bar = 118.4; const t0 = Song.beat(118.4 * 4); for (let i = 0; i < 8; i++) { const t = t0 + i / 12, m = i * 0.156, P = Purl.stand({ p: [(i % 4 - 1.5) * 1.25, 0, i < 4 ? -1.3 : 0.6], yaw: Math.PI / 2, wag: Purl.wag(Song.at(t)) }); Purl.trot(P, m); Purl.draw(F.people, P, Score.n('purl', t), { t }); } return { eye: [0, 1.5, 6.4], at: [0, 0.5, -0.2], fov: 0.6 }; },
};
Motion.scene({
    fps: 24, duration: 60, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'cast/splice.js', 'cast/purl.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const names = Object.keys(VIEWS), i = Math.min(names.length - 1, Math.floor(t + 0.01)), F = { t: 0, bar: 17, beat: 68, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), live: EarlyCG.soup(), people: EarlyCG.soup() };
        Plaza.draw(F); const cam = VIEWS[names[i]](F, t - i);
        env.state.R.frame(g, { cam, inside: '#4a3560', ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, style: Look.at(F.bar), seed: i });
    },
});
