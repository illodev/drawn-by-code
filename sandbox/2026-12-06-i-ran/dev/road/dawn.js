// i-ran · dev · the outro's morning, bars 165–173 (271.84–285.01 s): the avenue waking at dawn, in
// the three shots Avenue proposes (see «the morning» in sets/avenue.js): the wide down the avenue
// (bars 165–168), the row past the left row in the sun (168–170) and the greengrocer's (170–173).
// The greengrocer is drawn ({ grocer: true }) for his hand check; the outro takes him once it passes.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/road/dawn.js --at 272,274,276,277.5,279.5,281,283,284.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 286, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const S = Avenue.DAWN_SHOTS;
            if (t < S.row[0]) Avenue.back(g, env, 'dawn', t);
            else Avenue.sideBack(g, env, 'adawn', t, { z: Avenue.dawnZ(t), grocer: true });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
