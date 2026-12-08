// i-ran · dev · chorus 2, bar 107 (176.29–177.95 s): the covered avenue at night, every shop
// shuttered, side-on at running speed. He runs screen-left (towards +z) past the right row at
// 4.92 m/s on twos, seen by the walk's camera (Avenue's rig 'anight'), the layers smeared along
// the run. A Mob stand-in runs where he will be (his run is RikuFig.run, the lead's).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/anight.js --at 176.3,176.7,177.1,177.5,177.9 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k) => Song.B(n, k), RX = -0.6, RUN = 4.92;
    // bar 107: from camera z 6.5 at its downbeat, at the run's pace (on twos); after bar 108 a tour on to z 26
    const Z0 = 6.5;
    const zAt = (t) => Z0 + (Song.twos(t, B(107)) - B(107)) * RUN;
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    Motion.scene({
        fps: 24, duration: 182, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const z = zAt(t), o = { z, run: RUN, shut: 1 };
            const c = Road.back(g, env, 'pan', t, o);
            const tt = Song.twos(t, B(107));
            Mob.draw(g, camOf(c), 'riku', RX, z, Road.light(RX, z, 1.2, t, { shut: 1 }), { psi: 0.12, ph: (tt * RUN) / 2.0, stride: 2.0, shade: -1, bounce: 1.4, swing: 1.6 });
            Road.fore(g, env, 'pan', t, o);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
