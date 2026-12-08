// i-ran · dev · the pair in the air (cast/pairair.js): chorus 3's run hand in hand, the walkman's
// slip at his hip, the laughs. The figures are called as segments/chorus3.js calls them (the
// camera lifted to the view's height, the view's own camera alongside); a page that zooms keeps
// the frame's camera and scales the drawing about the joined hands (the hand check's crops).
//
//   0  roofs, bar 149.5 (side-on)            1  aurora, 155.6 (from the front)
//   2  wires, 151.5                           3  cloud tops, 157.5
//   4  roofs, the hands ×3                    5  aurora, the hands ×3
//   6  the slip, k 0.35                       7  the slip, k 0.8
//   8  he laughs                              9  she laughs
//   10 roofs as the block stages it now (the camera 1 m behind his mark)
//   11 roofs, her shoulder ×3                12 aurora, her head and shoulders ×2.5
// The side views (0, 2, 3, 4) are staged with the pair's middle level with the camera (dz: the
// block's o.dz, or the view's mark moved): from 1 m behind they are seen 14–19° from behind.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/pair-air/scene.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n, k = 0) => Song.B(n, k);
    const beat = () => (B(153) - B(149)) / 16, RUN = () => 2.0 / beat();
    const runAt = (t) => { const tt = Song.twos(t, B(149)), d = (tt - B(149)) * RUN(); return { d, ph: d / 4, tt }; };
    // the block's camera function: lifted to the view's height (as segments/chorus3.js's camOf)
    const camOf = (c, y) => {
        const f = (x, yy, z) => { const p = c.P({ x, y: yy + y, z }); return [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; return f;
    };
    function pair(g, v, t, o = {}) {
        const c = Air.cam(v), m = Air.VIEWS[v].marks.run, x = m[0], z = m[1] + (o.dz ?? 0), y = m[2] ?? 0, w = runAt(t), L = Air.light(v, x, y, z, t), cam = camOf(c, y);
        const ord = Math.cos(o.psi ?? 0) < 0;   // (from the front she is nearer: drawn after him)
        const her = () => AkaneFig.airRun(g, cam, x, z, L, { ph: w.ph, t, hand: 'riku', view: v, camera: c, psi: o.psi ?? 0 });
        const him = () => RikuFig.run(g, cam, x, z, L, { ph: w.ph, t, camera: c, view: v, hand: 'akane', walkman: false, phones: false, psi: o.psi ?? 0 });
        if (ord) { him(); her(); } else { her(); him(); }
        return { x, y, z, c, ph: w.ph };
    }
    const PAGES = [
        { v: 'roofs', bar: 149.5, o: { dz: -1.27 } }, { v: 'aurora', bar: 155.6, o: { psi: Math.PI } }, { v: 'wires', bar: 151.5, o: { dz: -1.27 } }, { v: 'cloudtops', bar: 157.5, o: { dz: -0.67 } },
        { v: 'roofs', bar: 149.5, o: { dz: -1.27 }, zoom: 3 }, { v: 'aurora', bar: 155.6, o: { psi: Math.PI }, zoom: 3 },
        { slip: 0.35 }, { slip: 0.8 }, { laugh: 'riku' }, { laugh: 'akane' }, { v: 'roofs', bar: 149.5 },
        { v: 'roofs', bar: 149.5, o: { dz: -1.27 }, zoom: 3, at: (J) => J.her.shoulder }, { v: 'aurora', bar: 155.6, o: { psi: Math.PI }, zoom: 2.5, at: (J) => add3(J.her.shoulder, [0, 0.1, 0]) },
    ];
    const add3 = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const RAW = true;
    Motion.scene({
        fps: 24, duration: PAGES.length, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/skyev.js', DIR + 'sets/air.js',
            DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js', DIR + 'cast/pairair.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        shots: PAGES.map((p, i) => [i, i + 1, p.v ? p.v + ' ' + p.bar + (p.zoom ? ' ×' + p.zoom : '') : p.slip != null ? 'slip ' + p.slip : 'laugh ' + p.laugh]),
        draw(g, t, env) {
            const i = Math.min(PAGES.length - 1, Math.floor(t)), p = PAGES[i];
            if (p.v) {
                const tt = B(p.bar) + (t - i) * 0.5, z = runAt(tt).d;
                if (p.zoom) {
                    // the hands' place on the frame, then the figures again scaled about it over the sky's colour
                    const c = Air.cam(p.v), m = Air.VIEWS[p.v].marks.run, J = RikuFig.HANDS_JOIN(runAt(tt).ph, m[0], m[1] + (p.o?.dz ?? 0), p.o?.psi ?? 0), at = p.at ? p.at(J) : J.at, q = c.P({ x: at[0], y: at[1] + (m[2] ?? 0), z: at[2] });
                    g.fillStyle = '#9fb4c8'; g.fillRect(0, 0, 1440, 1080);
                    g.save(); g.translate(720, 540); g.scale(p.zoom, p.zoom); g.translate(-q.x, -q.y);
                    pair(g, p.v, tt, p.o ?? {});
                    g.restore();
                    return;
                }
                Air.back(g, env, p.v, tt, { z, run: RUN(), between: (gg) => pair(gg, p.v, tt, p.o ?? {}) });
                Air.fore?.(g, env, p.v, tt, { z });
                return;
            }
            const T0 = B(153), T1 = B(163);
            if (p.slip != null && RikuFig.hipSlip) {
                const tt = T0 + p.slip * beat() * 2;
                RikuFig.hipSlip(g, env, tt, { k: p.slip, ph: runAt(tt).ph, back: (gg) => Air.back(gg, env, 'roofs', tt, { z: runAt(tt).d, run: RUN(), blur: 1 }) });
            } else if (p.laugh === 'riku' && RikuFig.laugh) {
                const tt = T1 + 0.5;
                RikuFig.laugh(g, env, tt, { k: 0.8, look: 'akane', back: (gg) => Air.back(gg, env, 'morning', tt, {}) });
            } else if (p.laugh === 'akane' && AkaneFig.laugh) {
                const tt = T1 + 1.2;
                AkaneFig.laugh(g, env, tt, { k: 0.8, back: (gg) => Air.back(gg, env, 'morning', tt, {}) });
            } else { g.fillStyle = '#333'; g.fillRect(0, 0, 1440, 1080); }
        },
        post(ctx, t, env) { if (!RAW) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
