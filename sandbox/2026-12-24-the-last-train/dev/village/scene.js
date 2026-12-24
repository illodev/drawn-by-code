// Dev sheet of the village, at the film's own seconds: the shots C2 31.5, C3 34.5 and D1 42 (film/village.js), the empty set of C4 39, and at t = 5 the tin lantern.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', D + 'cast/girl.js', { src: D + 'cast/neighbours.js', optional: true }, D + 'set/village.js', D + 'film/village.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const V = Village, id = Film.at(t);
        if (t >= 5 && t < 6) { g.fillStyle = '#12304c'; g.fillRect(0, 0, 1600, 900); [[300, 6, 0], [900, 6, 1], [1300, 2, 1], [1420, 0.538, 1], [1480, 0.17, 1]].forEach(([x, k, l]) => { g.save(); g.translate(x, 80); g.scale(k, k); if (l) Tin.light(g, 0.6); Tin.draw(g, l, 1); g.restore(); }); return; }
        if (id === 'C4') { Film.plate(g, env, 'w-back', (c) => V.doorwayBack(c)); V.doorwayLife(g, t); Film.plate(g, env, 'w-frame', (c) => V.doorway(c)); V.nail(g); V.lantern(g, Ease.seg(t, 40.5, 40.7), { swing: 0.02 * Math.sin(t * 3), k: Film.flick(t) }); }
        else if (Shots[id]) Shots[id](g, t, env); else { g.fillStyle = '#0e2840'; g.fillRect(0, 0, 1600, 900); }
        Film.finish(g, env, Film.MOOD[id]);
    },
});
