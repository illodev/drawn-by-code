// The counter top (sets/videoshop.js, the `counter` view) on its own, without the finish:
//   0 s  as the shot finds it: the card on the mat, the stamp on its pad, the three tapes
//   1 s  the card stamped
//   2 s  the same with the film's finish
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/counter/scene.js --at 0,1,2 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 3, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            VideoShop.back(g, env, 'counter', t, { stamped: t >= 1 });
        },
        post(ctx, t, env) { if (t >= 2) CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
