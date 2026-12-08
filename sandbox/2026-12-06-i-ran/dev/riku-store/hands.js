// i-ran · dev · his hands in the store, sharp: the 'eyes' view of bar 62 with neither the magazine nor
// the hands out of focus (0–1 s), for looking at the hold at full resolution; and the 'stop' view of
// bar 70 enlarged ×5 about his right hand (1–1.5 s), for seeing its shape; the same on plain grey
// with no set (1.5–1.75 s), and with no film finish either (1.75–1.9 s: the paints as laid), and the
// magazine alone there (1.9–2 s). For the hand check only.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-store/hands.js --at 0.1,1.1 --size 2880
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 2, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/konbini.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t >= 1) {
                const T70 = Song.B(70), tt = T70 + 1.2, c = Konbini.cam('stop'), L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
                const cam = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; };
                cam.eye = c.eye; cam.fwd = c.fwd;
                g.save(); g.translate(720, 540); g.scale(5, 5); g.translate(-735, -700);
                // (1.5–2 s: the same on plain grey, no set, to see the page's and the hand's edges)
                if (t >= 1.5) { g.fillStyle = '#7a7a80'; g.fillRect(0, 0, 1440, 1080); if (t >= 1.9) Konbini.magazine(g, env, 'stop', { pose: Konbini.held(1) }); else RikuFig.store(g, cam, 0.7, 1.7, L, { view: 'stop', t: tt, still: true, env }); g.restore(); return; }   // (1.9–2 s: the magazine alone)
                Konbini.back(g, env, 'stop', tt, { clock: 0, flick: 0, stopped: true });
                RikuFig.store(g, cam, 0.7, 1.7, L, { view: 'stop', t: tt, still: true, env });
                Konbini.fore(g, env, 'stop', tt, { stopped: true });
                g.restore();
                return;
            }
            const T62 = Song.B(62), tt = T62 + 0.08 + t, c = Konbini.cam('eyes'), L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
            const cam = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; };
            cam.eye = c.eye; cam.fwd = c.fwd;
            Konbini.back(g, env, 'eyes', tt, { clock: 0 });
            RikuFig.eyes(g, cam, 0.8, 1.7, L, { t: tt, from: T62 });
            Konbini.fore(g, env, 'eyes', tt, { magazine: { soft: 0 } });
            RikuFig.overHands(g, c, Konbini.held(0.7), L, { soft: 0 });
        },
        post(ctx, t, env) { if (t < 1.75 || t >= 2) CelFilm.post(ctx, t, env, { look: 'print' }); },   // (1.75–2 s: the grey view with no film look, for its raw paints)
    });
})();
