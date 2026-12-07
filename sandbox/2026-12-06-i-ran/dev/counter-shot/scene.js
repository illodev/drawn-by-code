// The counter shot (segments/counter.js) on its own, with the film's finish: t is the film's time.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/counter-shot/scene.js --at 29.5,30.05,31.0,32.3,33.6,34.4 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 34.5, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hand3.js', DIR + 'cast/clerk.js', DIR + 'sets/sky.js', DIR + 'sets/videoshop.js', DIR + 'segments/seg.js', DIR + 'segments/counter.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            Seg.counter.draw(g, Math.max(29.5, t), env);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
