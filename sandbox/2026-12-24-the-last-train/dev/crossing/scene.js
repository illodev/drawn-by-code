// Dev sheet of the level crossing: the film's own shots A1, B1, E1, E3 at the film's second, with everything they need and
// nothing else. At 100 + t the set of that shot alone, empty.
// At 5 the hut (lit, dark), at 6 the barrier (up, half way, down), at 7 the signal and the telegraph pole, at 8 the keeper's eyes.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 180, logical: [1600, 900], fonts: [{ family: 'Fell SC', src: 'fonts/IMFellDWPicaSC-Regular.ttf' }], shots: [[0, 180, 'dev']],
    uses: ['styles/painted-light/paint.js', ...['film/time.js', 'figure.js', 'wood.js', 'train.js', 'keeper.js', 'keeper-pose.js', 'film/title.js', 'cast/girl.js', 'cast/neighbours.js', 'cast/passengers.js', 'set/crossing.js', 'set/village.js', 'film/crossing.js'].map((f) => D + f)],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const empty = t >= 100; if (empty) t -= 100;
        const id = Film.at(t);
        if (Shots[id] && !empty) Shots[id](g, t, env); else if (Crossing[id]) Crossing[id](g, t, env);
        else {
            const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#1f5b8d'); G.addColorStop(1, '#3f93c4'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900);
            const at = (x, y, s, fn) => { g.save(); g.translate(x, y); g.scale(s, s); fn(g); g.restore(); };
            if (t < 6) { at(430, 830, 2.3, (c) => Crossing.hut(c, { lit: 1, ground: '#2a77a7' })); at(1190, 830, 1.2, (c) => Crossing.hut(c, { lit: 0, ground: '#2a77a7' })); }
            else if (t < 7) { at(500, 830, 3.2, (c) => { Crossing.barrier(c, 0, { warm: 1, lamp: 1 }); }); at(900, 840, 1, (c) => Crossing.barrier(c, 1)); at(1200, 760, 0.9, (c) => Crossing.barrier(c, 0.4)); }
            else if (t < 8) { at(330, 850, 1.9, (c) => Crossing.signal(c)); at(1100, 860, 1.8, (c) => Crossing.pole(c)); }
            // at 8 where her eyes can go: head.look, in units of the head
            else [[0, 0], [1.6, 0.6], [5, 2], [8, 4], [8, 8], [4, 8], [-5, 4], [-8, 6]].forEach((look, i) => at(180 + (i % 4) * 400, 400 + 440 * (i >> 2), 1.3, (c) => { Keeper.head(c, { t: 0, look, L: Figure.light({ to: [1, 0], w: 1 }) }); c.fillStyle = '#fff'; c.font = '30px sans-serif'; c.fillText(look.join(), 90, 0); }));
        }
        Film.finish(g, env, Film.MOOD[id]);
    },
});
