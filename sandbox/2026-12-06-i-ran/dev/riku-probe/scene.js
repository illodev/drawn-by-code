// i-ran · dev · numbers for shot #08 (cast/rikufig.js): the collar under the chin in the near
// eye's widths at the shot's s = 0.6, 1.5, 2.6 (printed to the console), and a sweep of the
// head's seat (RikuFig.FIT) and the neckline (RikuFig.COL) given as VARS.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-probe/scene.js --at 0.5,1.5,2.5 --size 480
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const S = [0.6, 1.5, 2.6, 3.3];
    const VARS = [{}];
    Motion.scene({
        fps: 24, duration: S.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
            DIR + 'segments/seg.js',
        ],
        draw(g, t, env) {
            Cel.begin(g, env);
            const k = Math.min(S.length - 1, Math.floor(t)), F0 = { ...RikuFig.FIT }, C0 = { ...RikuFig.COL };
            for (const V of VARS) {
                Object.assign(RikuFig.FIT, V.fit ?? {}); Object.assign(RikuFig.COL, V.col ?? {});
                delete Avenue.VIEWS.phones;
                const r = RikuFig.phones(g, Song.INTRO.swell + S[k], env, { probe: true });
                console.log('probe s=' + S[k] + ' ' + JSON.stringify(V) + ' ' + JSON.stringify(r, (key, v) => (typeof v === 'number' ? +v.toFixed(3) : v)));
                Object.assign(RikuFig.FIT, F0); Object.assign(RikuFig.COL, C0);
            }
            delete Avenue.VIEWS.phones;
        },
    });
})();
