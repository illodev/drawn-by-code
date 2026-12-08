// i-ran · dev · the town at night (sets/town.js's night views, the link and verse 2): each view on
// its own slot of time, with the crowd kit's stand-ins at the views' marks (Riku: Mob 'riku';
// Akane: Mob 'girl'), lit by Town.under. The lead's figures and the sky's events are not here.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/town-night/scene.js --at 1,3.1,5,7,9,11.9,13,15,17,19,21,23,25 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const L = (view, x, z, y, t) => (col, k) => Town.under(view, col, x, z, y, t, k);
    // a figure at a mark: standing (Mob), or for one sitting a stand-in standing there (the lead has the sitting figure)
    const fig = (g, view, who, t, psi) => {
        const c = Town.cam(view), m = Town.VIEWS[view].marks[who];
        if (!m) return;
        Mob.draw(g, camOf(c, m[2]), who === 'akane' ? 'girl' : 'riku', m[0], m[1], L(view, m[0], m[1], m[2], t), { psi, shade: 1 });
    };
    const SHOTS = [
        [0, 2, 'under', (g, env, t) => { Town.back(g, env, 'under', t, { t0: 0, dur: 2 }); fig(g, 'under', 'riku', t, Math.PI); Town.fore(g, env, 'under', t, {}); }],
        [2, 4, 'tray', (g, env, t) => Town.back(g, env, 'tray', t, { t0: 2, dur: 2, can: { at: 3 } })],
        [4, 6, 'under2', (g, env, t) => { Town.back(g, env, 'under2', t, { t0: 4, dur: 2, can: { at: 3, taken: 5 } }); Town.fore(g, env, 'under2', t, {}); }],
        [6, 8, 'path', (g, env, t) => Town.back(g, env, 'path', t, { t0: 6, dur: 2 })],
        [8, 12, 'tilt', (g, env, t) => { const k = Math.min(1, Math.max(0, (t - 8.5) / 3)), u = k * k * k * (k * (6 * k - 15) + 10); Town.back(g, env, 'tilt', t, { t0: 8, dur: 4, tilt: u, round: true }); if (u < 0.6) fig(g, 'tilt', 'riku', t, Math.PI); Town.fore(g, env, 'tilt', t, { tilt: u }); }],
        [12, 14, 'ground', (g, env, t) => { Town.back(g, env, 'ground', t, { t0: 12, dur: 2 }); fig(g, 'ground', 'akane', t, -2.2); fig(g, 'ground', 'riku', t, 1.6); Town.fore(g, env, 'ground', t, {}); }],
        [14, 16, 'ground2', (g, env, t) => { Town.back(g, env, 'ground2', t, { t0: 14, dur: 2 }); fig(g, 'ground2', 'akane', t, -2.4); }],
        [16, 18, 'slope', (g, env, t) => { Town.back(g, env, 'slope', t, { t0: 16, dur: 2 }); fig(g, 'slope', 'akane', t, -1.6); fig(g, 'slope', 'riku', t, 1.5); Town.fore(g, env, 'slope', t, {}); }],
        [18, 20, 'wide', (g, env, t) => { Town.back(g, env, 'wide', t, { t0: 18, dur: 2 }); fig(g, 'wide', 'akane', t, -1.6); fig(g, 'wide', 'riku', t, 1.5); }],
        [20, 22, 'river', (g, env, t) => Town.back(g, env, 'river', t, { t0: 20, dur: 2 })],
        [22, 24, 'viaduct', (g, env, t) => Town.back(g, env, 'viaduct', t, { t0: 22, dur: 2, train: -30 + 40 * (t - 22) })],
        [24, 26, 'feet', (g, env, t) => { Town.back(g, env, 'feet', t, { t0: 24, dur: 2 }); fig(g, 'feet', 'riku', t, 2.3); Town.fore(g, env, 'feet', t, {}); }],
        [26, 28, 'dusk bank', (g, env, t) => Town.back(g, env, 'bank', t, { t0: 26, dur: 2, train: -20 + 30 * (t - 26) })],
    ];
    Motion.scene({
        fps: 24, duration: 28, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = SHOTS.find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            s[3](g, env, t);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
