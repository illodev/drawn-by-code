// i-ran · dev · round 3 of the arm: shot #08 «Headphones on» drawn by cast/rikufig.js (RikuFig.phones), without touching
// the film's out/: second k of this scene is the film at 36.5 + S[k] (the shot's s), with the
// film's finish.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-arm3/scene.js --at 0.5,1.5,2.5,3.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const S = [1.42, 1.75, 2.25, 2.5, 3.5, 0.83, 0.42, 2.75];
    Motion.scene({
        fps: 24, duration: S.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js',
        ],
        draw(g, t, env) { globalThis.SWV = [1,-0.1,-0.6];
            Cel.begin(g, env);
            const k = Math.min(S.length - 1, Math.floor(t));
            RikuFig.phones(g, Song.INTRO.swell + S[k], env);
        },
        post(ctx, t, env) { const k = Math.min(S.length - 1, Math.floor(t)); CelFilm.post(ctx, Song.INTRO.swell + S[k], env, { look: 'print' }); },
    });
})();
