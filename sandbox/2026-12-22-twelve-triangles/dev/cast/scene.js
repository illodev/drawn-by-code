// The cast in the plaza, all at one level per second: 0..3 front, 4 walking. --at 0,1,2,3,4
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 1, duration: 8, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        // 5: the same people seen from behind once they have sold their backs
        const i = Math.floor(t + 0.01), F = { t: 0, bar: 0, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), live: EarlyCG.soup() }, q = i > 3 ? 2 : i;
        Plaza.draw(F); const N = Object.keys(Folk.SPEC), all = [...N.slice(0, 6), 'TRIS', ...N.slice(6)];
        all.forEach((n, k) => { const row = k < 7 ? 0 : 1, m = k < 7 ? k : k - 7, p = [(m - (row ? 3.5 : 3)) * (row ? 1.3 : 1.62), 0, row ? 3.4 : -0.4], yaw = i === 4 ? 0.9 : i === 5 ? Math.PI - 0.35 + 0.1 * (k % 7) : 0;
            if (n === 'TRIS') return Tris.draw(F.live, F.lines, Tris.stand({ p, yaw: i === 5 ? 0 : yaw }), Tris.level(q));
            const P = Folk.stand(n, { p, yaw, mouth: [-0.6, 0.7, 0.2][k % 3], brow: [-0.5, 0.3, 0][k % 3], browLift: [0, 0.5, 0.2][k % 3] }); if (i === 4) Tris.walk(P, 0.3 + k * 0.17, { arms: false }); Folk.draw(F.live, n, P, { ...Folk.level(q), ...(i === 5 ? { back: -1 } : {}) }); });
        env.state.R.frame(g, { inside: '#4a3560', cam: { eye: [0, 4.2, 10.9], at: [0, 0.8, 0.9], fov: 0.72 }, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, live: F.live, lines: F.lines, style: Look.at(0), seed: i });
    },
});
