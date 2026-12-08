// i-ran · dev · the drop (bar 72) seen where the film does not see it: RikuFig.slip with o.view, so
// that his hands letting the magazine go can be checked. 0–1.67 s: bar 72 from in front ('enter's
// camera); 1.67–3.34 s: the same bar from behind him ('stop's). The store is dev/riku-store/konbini.js
// (his eye at 1.50 m). For the hand check sheet only.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-store/drop.js --at 0.2,0.3,0.4,0.6 --size 2880
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 3.34, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'dev/riku-store/konbini.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const T72 = Song.B(72), T73 = Song.B(73), bar = T73 - T72, view = t < bar ? 'enter' : 'stop', tt = T72 + (t < bar ? t : t - bar);
            const c = Konbini.cam(view), cam = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; };
            cam.eye = c.eye; cam.fwd = c.fwd;
            Konbini.back(g, env, view, tt, { clock: 0, flick: 0 });
            RikuFig.slip(g, cam, 0.8, 1.7, (col) => (Array.isArray(col) ? col : CelPaint.C(col)), { t: tt, from: T72, view, env });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
