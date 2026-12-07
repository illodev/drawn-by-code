// i-ran · dev · the town's exteriors (sets/sky.js, sets/town.js) on their own, under the
// film finish: one view every two seconds ('sky', 'mouth', 'bank'), its small life running.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/town/scene.js --at 1,3,5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const VIEWS = ['sky', 'mouth', 'bank'];
    Motion.scene({
        fps: 24, duration: 6, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', { src: DIR + 'sets/town.js', optional: true }],
        shots: VIEWS.map((v, i) => [i * 2, i * 2 + 2, v]),
        draw(g, t, env) {
            const view = VIEWS[Math.min(2, Math.floor(t / 2))];
            if (typeof Town !== 'undefined') return Town.back(g, env, view, t);
            const V = { sky: { name: 'sky', yaw: -60, f: 1500, cy: 960 }, mouth: { name: 'mouth', yaw: 0, f: 1500, cy: 660 }, bank: { name: 'bank', yaw: 10, f: 1700, cy: 500 } };
            Sky.back(g, env, V[view], t);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
