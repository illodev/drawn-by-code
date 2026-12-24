// Dev scene of C4 at the film's own seconds (39–42), with the film's finish.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', D + 'cast/girl.js', D + 'set/village.js', D + 'film/doorway.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) { Shots.C4(g, Math.min(41.999, Math.max(39, t)), env); Film.finish(g, env, Film.MOOD.C4); },
});
