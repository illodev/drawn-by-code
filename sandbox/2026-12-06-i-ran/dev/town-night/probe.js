// temporary probe: candidate crest cameras (deleted after)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const L = (view, x, z, y, t) => (col, k) => Town.under(view, col, x, z, y, t, k);
    const V = [
        ['pA', { eye: [-23.4, 8.2, -204], yaw: 270, f: 900, cy: 640, night: true, marks: { riku: [-27.4, -204, 7.5] } }, Math.PI],
        ['pB', { eye: [-31.4, 8.2, -204], yaw: 90, f: 900, cy: 640, night: true, marks: { riku: [-27.4, -204, 7.5] } }, 0],
    ];
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const [name, v, psi] = V[Math.min(V.length - 1, Math.floor(t / 2))];
            Town.VIEWS[name] = v;
            const t0 = performance.now();
            Town.back(g, env, name, t, { t0: 0, dur: 2 });
            const c = Town.cam(name), m = v.marks.riku;
            Mob.draw(g, camOf(c, m[2]), 'riku', m[0], m[1], L(name, m[0], m[1], m[2], t), { psi, shade: 1 });
            console.log('paint ' + name + ' ' + Math.round(performance.now() - t0) + ' ms');
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
