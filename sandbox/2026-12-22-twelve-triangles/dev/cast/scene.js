// The cast in the plaza, all at one level per second: 0..3 front, 4 walking. --at 0,1,2,3,4
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 1, duration: 8, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const i = Math.floor(t + 0.01), F = { t: 0, bar: 0, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), live: EarlyCG.soup() }, q = i > 3 ? 2 : i;
        Plaza.draw(F); const N = Object.keys(Folk.SPEC), all = [...N.slice(0, 6), 'TRIS', ...N.slice(6)];
        all.forEach((n, k) => { const row = k < 7 ? 0 : 1, m = k < 7 ? k : k - 7, p = [(m - (row ? 3.5 : 3)) * 1.42, 0, row ? 2.4 : 0.2], yaw = i === 4 ? 0.9 : 0;
            if (n === 'TRIS') return Tris.draw(F.live, F.lines, Tris.stand({ p, yaw }), Tris.level(q));
            const P = Folk.stand(n, { p, yaw, mouth: [-0.6, 0.7, 0.2][k % 3], brow: [-0.5, 0.3, 0][k % 3], browLift: [0, 0.5, 0.2][k % 3] }); if (i === 4) Tris.walk(P, 0.3 + k * 0.17, { arms: false }); Folk.draw(F.live, n, P, Folk.level(q)); });
        env.state.R.frame(g, { cam: { eye: [0, 2.6, 11.5], at: [0, 1.05, 1], fov: 0.62 }, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, live: F.live, lines: F.lines, style: Look.at(0), seed: i });
    },
});
