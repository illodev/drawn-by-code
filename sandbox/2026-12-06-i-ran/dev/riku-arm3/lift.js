// i-ran · dev · round 5: the right hand's one-handed lift in shot #08, every second drawing from
// s 0.6 to 1.9 (the film at 36.5 + s), for the hand check sheet.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-arm3/lift.js --at 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const S = [0.6, 0.77, 0.93, 1.1, 1.27, 1.43, 1.6, 1.77, 1.93];
    Motion.scene({
        fps: 24, duration: S.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js',
        ],
        draw(g, t, env) { Cel.begin(g, env); RikuFig.phones(g, Song.INTRO.swell + S[Math.min(S.length - 1, Math.floor(t))], env); },
        post(ctx, t, env) { CelFilm.post(ctx, Song.INTRO.swell + S[Math.min(S.length - 1, Math.floor(t))], env, { look: 'print' }); },
    });
})();
