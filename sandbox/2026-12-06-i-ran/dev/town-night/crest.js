// i-ran · dev · the crest, tracked (sets/town.js's 'crest': chorus 2, bars 105–107): the camera runs
// with him upstream along the left crest's path, the sky's aurora over the roofs (sets/skyev.js),
// the crowd kit's stand-in (Mob 'riku') running at his mark, lit by Town.under. The lead's figure
// and its three shadows are not here (segments/chorus2.js).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/town-night/crest.js --at 0.2,1.6,3.0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/', DUR = 3.29, RUN = 4.86;
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.P({ x, y: y + y0, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    Motion.scene({
        fps: 24, duration: DUR, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/skyev.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const v = 'crest', V = Town.VIEWS[v], m = V.marks, tw = Math.floor(t * 12 + 1e-6) / 12, d = tw * RUN;
            const ev = { aurora: 1, t: tw }, o = { t0: 0, dur: DUR, z: d, run: true, events: ev };
            const t0 = performance.now();
            const c = Town.back(g, env, v, t, typeof SkyEv !== 'undefined' ? SkyEv.sky(env, v, t, ev, o) : o);
            const t1 = performance.now();
            if (typeof SkyEv !== 'undefined' && SkyEv.auroraWash) SkyEv.auroraWash(g, v, t, 1);
            const x = m.run[0], z = m.run[1] + m.dir * d;
            Mob.draw(g, camOf(c, m.y), 'riku', x, z, (col, k) => Town.under(v, col, x, z, m.y, t, k, ev), { psi: m.psi, shade: 1, walk: tw * 3.2 });
            Town.fore(g, env, v, t, { z: d, run: true });
            console.log('crest d ' + d.toFixed(3) + ' back ' + Math.round(t1 - t0) + ' ms, all ' + Math.round(performance.now() - t0) + ' ms');
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
