// i-ran · dev · the covered avenue (sets/avenue.js) on its own, under the film finish:
// two seconds each of the dusk painting, the signs on, and the evening with the lamps lit.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/avenue/scene.js --at 1,3,5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 6, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js'],
        shots: [[0, 2, 'dusk'], [2, 4, 'signs'], [4, 6, 'evening']],
        draw(g, t, env) {
            Cel.begin(g, env);
            Avenue.back(g, env, 'down', t, t < 2 ? {} : t < 4 ? { sign: () => 1 } : { lit: 1 });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
