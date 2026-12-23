// twelve-triangles · style early-cg · style test: Tris at three levels of detail while the
// plaza behind her pays for it. 6 s, three bars at 120 BPM.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
Motion.scene({
    fps: 24,
    duration: 6,
    logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', DIR + 'style-test/plaza.js', DIR + 'style-test/tris.js', DIR + 'style-test/ledger.js', DIR + 'style-test/show.js'],
    bpm: 120,
    shots: [[0, 6, 'Three levels']],
    setup(env) {
        const over = document.createElement('canvas');
        over.width = env.px[0]; over.height = env.px[1];
        Ledger.build();
        return { R: EarlyCG.renderer(env), over, show: Show.make() };
    },
    draw(g, t, env) { env.state.show(g, t, env); },
});
