// i-ran · dev · the solo's two interiors (brief.md «Solo, staged»): VideoShop 'night' (bars
// 123–125, the shop after closing lit by three TV sets) and Konbini 'chest' (bars 125–127, from
// inside the ice-cream chest). Pages of stills, then running pages for what moves, each on its own
// slot of time; the crowd kit's figures stand at the marks as markers only (the lead has the cast).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/solo-interiors/scene.js --at 0.5,1.5,2.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const smooth = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    // ---- Konbini 'chest'
    const chest = (o) => (g, env, t) => {
        const v = 'chest', c = Konbini.cam(v), m = Konbini.VIEWS[v].marks, face = Konbini.VIEWS[v].face, oo = typeof o === 'function' ? o(t) : o;
        const between = (gg) => {
            Mob.draw(gg, camOf(c), 'riku', m.riku[0], m.riku[1], Konbini.chestLight(m.riku[0], 1.4, m.riku[1], t, oo), { psi: face.riku, shade: 1, up: 0.4 });
            Mob.draw(gg, camOf(c), 'girl', m.akane[0], m.akane[1], Konbini.chestLight(m.akane[0], 1.3, m.akane[1], t, oo), { psi: face.akane, shade: 1, up: -0.6 });
        };
        Konbini.back(g, env, v, t, { ...oo, between });
        Konbini.fore(g, env, v, t, oo);
    };
    // ---- VideoShop 'night'
    const night = (o = {}) => (g, env, t) => {
        const v = 'night', V = VideoShop.VIEWS[v], c = VideoShop.cam(v), m = V.marks, face = V.face;
        const between = o.empty ? null : (gg) => {
            Mob.draw(gg, camOf(c), 'riku', m.riku[0], m.riku[1], VideoShop.tvLight(m.riku[0], 1.4, m.riku[1], t), { psi: face.riku, shade: 1 });
            // (the crowd kit has no one sitting on the floor: a standing girl sunk to a seated
            // height, cut at the floor, marks where she sits)
            const fl = c.P({ x: m.akane[0], y: 0, z: m.akane[1] });
            gg.save();
            gg.beginPath();
            gg.rect(0, 0, 1440, fl.y);
            gg.clip();
            Mob.draw(gg, camOf(c, -0.62), 'girl', m.akane[0], m.akane[1], VideoShop.tvLight(m.akane[0], 0.7, m.akane[1], t), { psi: face.akane, shade: 1 });
            gg.restore();
            Mob.cat(gg, camOf(c, V.catY), m.cat[0], m.cat[1], VideoShop.tvLight(m.cat[0], V.catY, m.cat[1], t), { psi: face.akane, shade: 1, size: 0.6 });
        };
        VideoShop.back(g, env, v, t, { between });
        VideoShop.fore(g, env, v, t, {});
    };
    const PAGES = [
        ['night · the shop lit by the three sets', 1, night()],
        ['night · empty (the set alone)', 1, night({ empty: true })],
        ['DEBUG mask 0', 1, (g, env, t) => VideoShop.back(g, env, 'night', t, { debugMask: 0 })],
        ['DEBUG mask 3', 1, (g, env, t) => VideoShop.back(g, env, 'night', t, { debugMask: 3 })],
        ['night · running: the pictures change on twos, the light with them', 4, () => night()],
        ['chest · open', 1, chest({ lid: 1, breath: 0 })],
        ['chest · shut', 1, chest({ lid: 0, breath: 0 })],
        ['chest · half, breath', 1, chest({ lid: 0.5, breath: 0.9 })],
        ['chest · taken', 1, chest({ lid: 1, breath: 0.35, taken: true })],
        ['chest · running: the lid slides, the cold rolls out', 3, (t0) => chest((t) => { const u = t - t0; return { lid: smooth(0.2, 1.0, u), breath: smooth(0.7, 1.1, u) * (1 - smooth(2.2, 2.9, u)), taken: u > 1.8 }; })],
    ];
    let at = 0;
    const SHOTS = PAGES.map(([name, d, fn]) => { const s = [at, at + d, name, fn.length === 1 && d > 1 ? fn(at) : fn]; at += d; return s; });
    Motion.scene({
        fps: 24, duration: at, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js',
            DIR + 'sets/sky.js', DIR + 'sets/konbini.js', DIR + 'sets/videoshop.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        shots: SHOTS.map(([a, b, name]) => [a, b, name]),
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = SHOTS.find(([a, b]) => t >= a && t < b) ?? SHOTS[SHOTS.length - 1];
            s[3](g, env, t);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
