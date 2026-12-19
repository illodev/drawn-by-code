// Fixed-camera study after L. Bacud (2007), CC BY-SA 3.0. See bacud.js.
// Render at 736 px wide to compare the last frame with the original field.
Motion.scene({
    fps: 24,
    duration: 4,
    logical: [736, 600],
    uses: [
        'styles/angio/angio.js', 'styles/angio/bacud.js', 'styles/angio/photometry.js',
        'styles/angio/exposure.js', 'styles/angio/fluorescein.js', 'styles/angio/retina.js'
    ],
    setup(env) {
        return {study: RetinaStudy(env, 8)};
    },
    draw(g, t, env) {
        env.state.study.render(g, 'retina', {
            box: [0, 0, env.W, env.H],
            time: Math.min(1, t / 3.2),
            width: 1, vessels: 1, glow: 1, texture: 1, detail: 1
        });
    }
});
