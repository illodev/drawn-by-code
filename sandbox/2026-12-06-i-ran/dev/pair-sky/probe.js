// probe (not a deliverable): Riku's close two-shot alone over a flat ground, to read his hand's shape
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 304.5, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/skyev.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/pairsky.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        setup() {
            const M = PairSky.marks(), a = -18 * Math.PI / 180, fw = [Math.sin(a), 0, Math.cos(a)], mid = [(M.A[0] + M.RC[0]) / 2, (M.A[2] + M.RC[2]) / 2];
            Object.assign(Town.VIEWS.twoDawn, { eye: [mid[0] - fw[0] * 1.6, M.y0 + 1.45, mid[1] - fw[2] * 1.6], f: 1700, cy: 420 });
            return {};
        },
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#9fb4c8'; g.fillRect(0, 0, 1440, 1080);
            const L = (col) => CelPaint.C(col);
            if (Math.floor(t) % 2 === 0) { const S = PairSky.akClose({ lean: 1 }, t); g.save(); g.transform(...S.CF.M); PairSky.cardDraw(g, { Q: S.Q, ...PairSky.paints(L), open: 0, smile: 1, t }); g.restore(); }
            RikuFig.closeTwo(g, env, t, { hand: 1, light: L });
        },
    });
})();
