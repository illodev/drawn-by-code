// i-ran · dev · the town at first light (sets/town.js's dawn views, the solo's end and verse 3):
// each view on its own slot of time, with the crowd kit's stand-ins at the views' marks (Riku: Mob
// 'riku'; Akane: Mob 'girl'), lit by Town.under; the round cloud placed 17 m over her mark as the
// sky's events place it, drawn by Sky.dawn through o.round (in SkyEv's 'dawn' paints), unlit. In
// the segments SkyEv.sky draws the cloud instead. The lead's figures and the sky's events (the
// beam, the motes, the cloud's light) are not here; in the fall the stand-ins cast no shadow.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/town-dawn/scene.js --at 1,3,5,7,9,11,12.2,13.8 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/', DEG = Math.PI / 180;
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const L = (view, x, z, y, t) => (col, k) => Town.under(view, col, x, z, y, t, k, { dawn: 1 });
    // the round cloud 17 m over her mark, R 3 m (sets/skyev.js's CLOUD), as the dome sees it from the view's eye
    const round = (view, rise = 0) => {
        const c = Town.cam(view, rise), A = Town.VIEWS[view].marks.akane ?? Town.VIEWS.groundDawn.marks.akane, p = [A[0], 1.9 + 17, A[1]];
        const dx = p[0] - c.eye[0], dy = p[1] - c.eye[1], dz = p[2] - c.eye[2], dep = Math.max(0.5, c.depth(p));
        return { az: Math.atan2(dx, dz) / DEG, el: Math.atan2(dy, Math.hypot(dx, dz)) / DEG, d: 6 / dep / DEG, seed: 'round' };
    };
    const fig = (g, view, who, t, psi, rise = 0, shade = 1) => {
        const c = Town.cam(view, rise), m = Town.VIEWS[view].marks[who];
        if (!m) return;
        Mob.draw(g, camOf(c, m[2] + rise), who === 'akane' ? 'girl' : 'riku', m[0], m[1], L(view, m[0], m[1], m[2], t), { psi, shade });
    };
    const P1 = Math.atan2(-0.951, -0.309), P2 = Math.atan2(0.951, 0.309);   // P2 he faces her, P1 she faces him
    const dawn = (view, t, o = {}) => ({ dawn: 1, round: round(view, o.rise ?? 0), ...o });
    const SHOTS = [
        [0, 2, 'groundDawn', (g, env, t) => { Town.back(g, env, 'groundDawn', t, dawn('groundDawn', t, { t0: 0, dur: 2 })); fig(g, 'groundDawn', 'riku', t, P2); fig(g, 'groundDawn', 'akane', t, P1); }],
        [2, 4, 'twoDawn', (g, env, t) => { Town.back(g, env, 'twoDawn', t, dawn('twoDawn', t, { t0: 2, dur: 2 })); fig(g, 'twoDawn', 'riku', t, P2); fig(g, 'twoDawn', 'akane', t, P1); }],
        [4, 6, 'handDawn', (g, env, t) => Town.back(g, env, 'handDawn', t, dawn('handDawn', t, { t0: 4, dur: 2 }))],
        [6, 8, 'upBeam', (g, env, t) => { Town.back(g, env, 'upBeam', t, dawn('upBeam', t, { t0: 6, dur: 2 })); fig(g, 'upBeam', 'riku', t, P2); }],
        [8, 10, 'side', (g, env, t) => { Town.back(g, env, 'side', t, dawn('side', t, { t0: 8, dur: 2 })); fig(g, 'side', 'riku', t, P2); }],
        [10, 12, 'feetDawn', (g, env, t) => { Town.back(g, env, 'feetDawn', t, dawn('feetDawn', t, { t0: 10, dur: 2, lift: Math.max(0, Math.min(1, t - 10.5)) })); fig(g, 'feetDawn', 'riku', t, P2); }],
        [12, 14, 'fall', (g, env, t) => { const rise = 2.7 + 3.9 * (t - 12) / 2; Town.back(g, env, 'fall', t, dawn('fall', t, { t0: 12, dur: 2, rise })); fig(g, 'fall', 'riku', t, P2, rise, 0); fig(g, 'fall', 'akane', t, P1, rise, 0); }],
    ];
    Motion.scene({
        fps: 24, duration: 14, logical: [1440, 1080],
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
