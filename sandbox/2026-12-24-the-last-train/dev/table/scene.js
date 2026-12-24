// Dev scene of those who sit in the hall (film/table.js), in film seconds, with the hall round them and nobody in the chair:
// 63–65.25 the wide · 65.25–66.5 the same wide (in the film, a close-up of the keeper) · 66.5–69 her end of the table.
// t = 10 … 28: a third of the wide at 2.6x: frame n = 24 (t - 10): n % 3 which third, floor(n / 3) the frame of the shot (63 + /24).
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'E2']],
    uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/rooms.js', 'film/table.js'].map((f) => D + f)],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        let part = -1; if (t < 60) { const n = Math.round((t - 10) * 24); part = n % 3; t = 63 + Math.floor(n / 3) / 24; }
        const k = Film.flick(t), pl = (n, f) => Film.plate(g, env, 'hall-' + n, f, { box: [-80, -50, 1810, 1000], res: 1.3 });
        const close = t >= 66.5 && part < 0, z = part >= 0 ? 2.6 : close ? 2 : 1, x = part >= 0 ? [40, 420, 800][part] : close ? 760 : 40, y = part >= 0 ? 140 : close ? 150 : 0;
        g.save(); g.scale(z, z); g.translate(-x, -y);
        pl('back', Hall.back); Hall.snow(g, t); Hall.fire(g, t); Hall.light(g, k); Hall.pool(g, k);
        const a = performance.now(); Table.people(g, t, env); g.getImageData(0, 0, 1, 1); console.log(t.toFixed(3), 'people ms', (performance.now() - a).toFixed(0));
        pl('table', (c) => Hall.table(c, { bowl: false })); Hall.steam(g, t); Hall.flames(g, t); Hall.lanterns(g, t);
        g.restore(); Film.finish(g, env, Film.MOOD.E2);
    },
});
