// i-ran · dev · the video rental shop (sets/videoshop.js) on its own, under the film finish.
// Pages by time: the wide view plain; the green light a quarter, half and three quarters of
// its way across the window; the insert on the spines plain; the insert with «オーロラ» tipped
// out; then the pass and the pick running, to time them and to check the cache.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/videoshop/scene.js --at 0.5,1.5,2.5,3.5,4.5,5.5 --size 1920
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 11, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js'],
        shots: [[0, 1, 'wall'], [1, 2, 'pass 0.25'], [2, 3, 'pass 0.5'], [3, 4, 'pass 0.75'], [4, 5, 'spines'], [5, 6, 'pick'], [6, 9, 'the pass, running'], [9, 11, 'the pick, running']],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 1) VideoShop.back(g, env, 'wall', t, {});
            else if (t < 4) VideoShop.back(g, env, 'wall', t, { pass: [0.25, 0.5, 0.75][Math.floor(t) - 1] });
            else if (t < 5) VideoShop.back(g, env, 'spines', t, {});
            else if (t < 6) VideoShop.back(g, env, 'spines', t, { pick: { k: 1 } });
            else if (t < 9) VideoShop.back(g, env, 'wall', t, { pass: (t - 6.2) / 2.4 });
            else VideoShop.back(g, env, 'spines', t, { pick: { k: Math.min(1, Math.max(0, (Song.twos(t, 9) - 9.4) / 0.5)) } });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
