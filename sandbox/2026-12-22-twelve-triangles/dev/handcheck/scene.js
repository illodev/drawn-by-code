// Hand check (skill hands): each hand on the guitar, at the two solid levels, from the shot's
// side. Second = view: 0 strumming hand, flat · 1 fretting hand, flat · 2 and 3 the same,
// smooth · 4, 5 the whole figure.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 24, duration: 6, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', DIR + 'style-test/plaza.js', DIR + 'style-test/tris.js', DIR + 'style-test/ledger.js'],
    setup(env) { return { R: EarlyCG.renderer(env, { w: 1080 }) }; },
    draw(g, t, env) {
        const v = Math.min(5, Math.floor(t + 1e-6)), T = v < 2 || v === 4 ? 2.5 : 4.25, m = Tris.mesh(T, v < 2 || v === 4 ? 1 : 2);
        const at = v > 3 ? [0, 1.25, 0.3] : EarlyCG.mp(m.r.G, v % 2 ? [m.r.hl[0], -0.02, 0.05] : [0, 0.05, 0.2]);
        const eye = v > 3 ? [0.3, 1.5, 4.4] : EarlyCG.V.add(at, [v % 2 ? 0.25 : 0.1, 0.12, 1.35]);
        env.state.R.frame(g, { cam: { eye, at, fov: v > 3 ? 0.8 : 0.62 }, ground: [Plaza.ground()], still: [Plaza.town()], live: m.s, mirrorAt: [0, 1.15, 0], seed: 1 });
    },
});
