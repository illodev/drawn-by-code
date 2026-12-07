// i-ran · dev · the film's frames under each finish, to judge the 1980s–90s look against the
// user's frames of the genre: t = k picks [film time, look] from TRY.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/look90/scene.js --at 0,1,2,3,4,5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const TRY = [[21.0, 'broadcast'], [24.3, 'broadcast'], [30.5, 'broadcast'], [110.5, 'broadcast'], [21.0, 'print'], [24.3, 'print'], [30.5, 'print'], [110.5, 'print']];
    Motion.scene({
        fps: 24, duration: TRY.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js',
            DIR + 'segments/seg.js', DIR + 'segments/board.js', DIR + 'segments/places.js', DIR + 'segments/gaze.js',
            DIR + 'segments/open.js', DIR + 'segments/shop.js', DIR + 'segments/b1-intro-a.js', DIR + 'segments/counter.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        setup() { return { film: Board.film() }; },
        draw(g, t, env) {
            Cel.begin(g, env);
            const [ft] = TRY[Math.min(TRY.length - 1, Math.floor(t))];
            env.state.film.segAt(ft).draw(g, ft, env);
        },
        post(ctx, t, env) {
            const [ft, look] = TRY[Math.min(TRY.length - 1, Math.floor(t))], seg = env.state.film.segAt(ft);
            CelFilm.post(ctx, ft, env, { ...seg.post(ft), look });
        },
    });
})();
