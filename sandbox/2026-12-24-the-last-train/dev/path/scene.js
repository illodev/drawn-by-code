// Dev scene of the wood and the path of lights, on the film's own clock: C1 28.5–31.5, D2 45.75–50.25 (film/path.js),
// D4 54–57.75 with grey stand-ins. Seconds 0–3: the kit of small things, big. 4–5: a strip of the runner's drawings. 6: the two who open the row of D2.
const D = 'sandbox/2026-12-24-the-last-train/';
Motion.scene({
    fps: 24, duration: 75, logical: [1600, 900], fonts: [], shots: [[0, 75, 'dev']],
    uses: ['styles/painted-light/paint.js', D + 'film/time.js', D + 'figure.js', D + 'wood.js', D + 'train.js', D + 'keeper.js', D + 'keeper-pose.js', D + 'cast/girl.js', D + 'set/village.js', D + 'set/path.js', D + 'film/path.js'],
    setup(env) { PaintedLight.res = env.k; return {}; },
    draw(g, t, env) {
        const id = Film.at(t), T = performance.now();
        if (t < 4) Path.kit(g, env, Math.floor(t));
        else if (t < 6) {
            g.fillStyle = '#1d4f7c'; g.fillRect(0, 0, 1600, 900); const s = 0.2, from = t < 5 ? 0 : 16;
            for (let i = 0; i < 16; i++) { const n = from + i, q = PathFilm.runner(Math.floor(n / 4), n % 4), x = 150 + (i % 8) * 190, y = 400 + Math.floor(i / 8) * 420; g.fillStyle = '#ffffff55'; g.fillRect(x - 90, y, 180, 1); g.save(); g.translate(x, y); g.scale(-s, s); Keeper.pose(g, q.p, 'lit'); g.restore(); }
        } else if (t < 7) {
            // the two who open the row, big: the four drawings of each step, and the end with the lamp up
            g.fillStyle = '#1d4f7c'; g.fillRect(0, 0, 1600, 900); const s = 0.26;
            for (let i = 0; i < 6; i++) { const n = i < 4 ? i : -1, j = i === 4 ? 0 : 3, x = 170 + (i % 3) * 500, y = 420 + Math.floor(i / 3) * 440; g.fillStyle = '#ffffff55'; g.fillRect(x - 130, y, 460, 1); g.save(); g.translate(x + 220, y); g.scale(s, s); PathFilm.pose.keeper(g, PathFilm.PAIR.keeper(n, j)); g.restore(); g.save(); g.translate(x, y); g.scale(s, s); PathFilm.pose.girl(g, PathFilm.PAIR.girl(n, j)); g.restore(); }
        } else if (Shots[id]) Shots[id](g, t, env);
        else if (id === 'D4') Path.devLane(g, t, env);
        g.getImageData(0, 0, 1, 1); const ms = performance.now() - T;
        Film.finish(g, env, Film.MOOD[id]);
        console.log(id, t.toFixed(2), Math.round(ms) + ' ms');
    },
});
