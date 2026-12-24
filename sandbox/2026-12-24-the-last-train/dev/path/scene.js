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
            // C1's drawings: the run and the fall, 5: from the push up to the cut
            g.fillStyle = '#1d4f7c'; g.fillRect(0, 0, 1600, 900); const s = 0.24, all = [...[0, 1, 2, 3].map((d) => PathFilm.runner(2, d)), ...Object.keys(PathFilm.FALL).map((n) => PathFilm.faller(+n)), ...[0, 1, 2, 3].map((d) => PathFilm.runner(4, d))].slice(t < 5 ? 0 : 10);
            all.slice(0, 12).forEach((q, i) => { const x = 180 + (i % 6) * 250, y = 400 + Math.floor(i / 6) * 440; g.fillStyle = '#ffffff55'; g.fillRect(x - 110, y, 220, 1); g.save(); g.translate(x, y); g.scale(-s, s); Keeper.pose(g, q.p, 'lit'); g.restore(); });
        } else if (t < 7) {
            // the two who open the row, big: the four drawings of each step, and the end with the lamp up
            g.fillStyle = '#1d4f7c'; g.fillRect(0, 0, 1600, 900); const s = 0.26;
            for (let i = 0; i < 6; i++) { const n = i < 4 ? i : -1, j = i === 4 ? 0 : 3, x = 170 + (i % 3) * 500, y = 420 + Math.floor(i / 3) * 440; g.fillStyle = '#ffffff55'; g.fillRect(x - 130, y, 460, 1); g.save(); g.translate(x + 220, y); g.scale(s, s); PathFilm.pose.keeper(g, PathFilm.PAIR.keeper(n, j)); g.restore(); g.save(); g.translate(x, y); g.scale(s, s); PathFilm.pose.girl(g, PathFilm.PAIR.girl(n, j)); g.restore(); }
        } else if (t < 8) {
            // D2 measured: one lantern of the row frame by frame (its x on the road, its step on the screen against the gap to the one in front), and the head's marks
            const F = PathFilm, at = (l) => { const p = Path.road(Math.min(1, l / Path.LONG)); return [p.x, p.y]; }, who = 9, out = []; let worst = 0;
            for (let f = 0; f < 88; f++) { const u = 45.75 + f / 24, a = F.folk(u), b = F.folk(u + 1 / 24), p = at(a[who].l), q = at(b[who].l), n = at(a[who - 1].l), st = Math.hypot(q[0] - p[0], q[1] - p[1]) / Math.hypot(n[0] - p[0], n[1] - p[1]); if (a[who].l > 0.4 && a[who].l < 17.7) out.push(`${u.toFixed(2)} x${Math.round(p[0])} ${st.toFixed(2)}`); if (a[who].l > 0) worst = Math.max(worst, st); }
            console.log('follow ' + out.join(' | ') + ' || worst ' + worst.toFixed(2)); const T = (l) => { let v = 45.75; while (v < 49.5 && F.herAt(v) < l) v += 1 / 240; return v.toFixed(2); };
            console.log('head: near bend ' + T(17.7) + ' firs ' + T(23.3) + ' far bend ' + T(34.5) + ' pines ' + T(41.1) + ' end ' + T(61.05));
        } else if (Shots[id]) Shots[id](g, t, env);
        else if (id === 'D4') Path.devLane(g, t, env);
        g.getImageData(0, 0, 1, 1); const ms = performance.now() - T;
        Film.finish(g, env, Film.MOOD[id]);
        console.log(id, t.toFixed(2), Math.round(ms) + ' ms');
    },
});
