// i-ran · dev · journey debug: a world's back and fore with no runner, the camera's z read off the clock
// (world i = floor(t / 20), z = (t mod 10) − 2, smeared in the second ten seconds of each twenty), to
// look at a piece where it passes the middle.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/journey/debug.js --at 18.4 --size 1440 --out …
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const WORLDS = ['dawn', 'rice', 'sea', 'mountain'];
    Motion.scene({
        fps: 24, duration: 80, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js',
            { src: DIR + 'sets/crossing.js', optional: true }, DIR + 'sets/journey.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const w = WORLDS[Math.min(3, Math.floor(t / 20))], z = (t % 10) - 2, run = t % 20 >= 10 ? undefined : 0;
            Journey.back(g, env, w, 0, { z, run });
            Journey.fore(g, env, w, 0, { z, run });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
