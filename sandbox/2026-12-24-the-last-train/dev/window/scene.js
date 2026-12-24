// Dev scene of B3 alone, in film seconds (21–24). t = 1: the child without the glass, at seven moments of the hand.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 24, logical: [1600, 900], fonts: [], shots: [[0, 21, 'dev'], [21, 24, 'B3']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', D + 'cast/passengers.js', D + 'set/carriage.js', D + 'film/window.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        if (t < 21) { g.fillStyle = '#a07a48'; g.fillRect(0, 0, 1600, 900); [21.5, 22.0, 22.08, 22.25, 22.42, 22.75, 22.92, 23.08].forEach((u, i) => { g.save(); g.translate(90 + (i % 4) * 390, i < 4 ? 640 : 1090); g.scale(0.96, 0.96); Passengers.child.pose(g, { ...Shots.B3.WHO.child.pose(u), L: Figure.light({ to: [0.2, -0.6], w: 1, cool: 0 }) }); g.restore(); }); return; }
        const a = performance.now(); Shots.B3(g, t, env); g.getImageData(0, 0, 1, 1); const b = performance.now(); Film.finish(g, env, Film.MOOD.B3 ?? 'night'); console.log(t.toFixed(3), 'ms', (b - a).toFixed(0)); },
});
