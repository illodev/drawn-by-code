// The set from eight places, to see what every direction has to offer. --at 0..7
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const EYES = [[[0, 1.7, 5.5], [0, 1.6, 0]], [[-6, 1.7, 1], [2, 1.4, -4]], [[0, 1.6, -5], [0, 2, 6]], [[-5, 5, -7], [2, 0.5, 4]], [[7, 1.4, -1], [-3, 1.6, -2]], [[0, 11, 9], [0, 0, -2.5]], [[-4.5, 1.2, -8], [4, 1.5, -6]], [[0.4, 0.5, 2.4], [-1, 2.6, -4]]];
Motion.scene({
    fps: 1, duration: 8, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const i = Math.floor(t + 0.01), F = { t: 0, bar: 0, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), live: EarlyCG.soup() };
        Plaza.draw(F); Tris.draw(F.live, F.lines, Tris.stand(), Tris.level(2));
        env.state.R.frame(g, { cam: { eye: EYES[i][0], at: EYES[i][1], fov: 0.95 }, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, live: F.live, lines: F.lines, style: Look.at(0), seed: i });
    },
});
