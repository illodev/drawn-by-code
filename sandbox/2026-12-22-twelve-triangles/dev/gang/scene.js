// Loads: 0 the fountain's basin crushing four, 1 the same without its triangles, 2 hollow people
// from behind and in front, 3 a rope. --at 0,1,2,3
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 1, duration: 8, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const i = Math.floor(t + 0.01), F = { t: 0, bar: 0, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), live: EarlyCG.soup(), people: EarlyCG.soup() };
        let cam = { eye: [0, 1.7, 9], at: [0, 1.3, 0], fov: 0.6 };
        if (i < 2) {
            const q = i ? 0 : 3; Plaza.draw(F, { skip: ['basin', 'water', 'column', 'bowl', 'jets'] });
            const N = ['basin', 'water', 'column', 'bowl'].reduce((a, n) => a + Plaza.N[n][q], 0), top = 1.76, M = EarlyCG.frame([-Plaza.F[0], top, 1 - Plaza.F[2]], [0, 0, 0]);
            for (const n of ['basin', 'water', 'column', 'bowl']) F.cast.push({ s: Plaza.mesh(n, q), M });
            [['quoin', 1.3, 1.7], ['plinth', -1.2, 1.7], ['shim', 0.4, 0], ['lug', -0.6, 2.2]].forEach(([n, x, z], k) => { const P = Gang.under(n, { p: [x, 0, z], yaw: Math.PI / 2, s: 0.2 + k * 0.3, top, N, bearers: 4, beat: 0.1, k }); Folk.draw(F.people, n, P, { ...Folk.level(2) }); });
        } else if (i === 2) {
            Plaza.draw(F); Folk.WALKERS.concat('bap', 'taper').forEach((n, k) => { const P = Folk.stand(n, { p: [(k - 4.5) * 0.98, 0, k % 2 ? 0.6 : 2], yaw: [Math.PI, 2.6, 1.57, 0.3, 4.2][k % 5], brow: 0.3, mouth: 0.6 }); Folk.draw(F.people, n, P, { ...Folk.level(2), back: -1 }); });
        } else {
            Plaza.draw(F); const a = [-3.4, 1.15, 1], b = [3.8, 0.9, 1]; Gang.rope(F.lines, a, b, { sag: 0.04 });
            ['quoin', 'plinth', 'shim', 'lug'].forEach((n, k) => { const P = Gang.pull(n, { p: [-2.6 + k * 1.6, 0, 1.0 + (k % 2 ? 0.34 : -0.34)], yaw: -Math.PI / 2, s: k * 0.3, rope: [a, b], N: 3000, beat: 0.2, k }); Folk.draw(F.people, n, P, Folk.level(2)); });
        }
        env.state.R.frame(g, { cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, inside: '#4a3560', style: Look.at(0), seed: i });
    },
});
