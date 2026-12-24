// Dev scene of D4 (film/lane.js): t is the film's second, 54 … 57.75. Below 54: 0 the sailor and the child, large ·
// 1 the people from behind · 2 the postman's bow · 3 the boy · 4 the merchant · 5 the shawl on the tiny one.
const DL = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], uses: ['styles/painted-light/paint.js', 'film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/village.js', 'set/path.js', 'film/lane.js'].map((f) => (f.startsWith('styles') ? f : DL + f)),
    fonts: [], shots: [[0, 75, 'lane']], setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) { if (t < 54) { Lane.dev(g, t, env); return; } Shots.D4(g, t, env); Film.finish(g, env, 'lights'); },
});
