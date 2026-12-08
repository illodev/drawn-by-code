// probe: the town's dawn views with stand-in figures (not a deliverable)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c, y0 = 0) => { const f = (x, y, z) => { const p = c.pt([x, y + y0, z]); return [p[0], p[1], c.scaleAt([x, y + y0, z])]; }; f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f; };
    const VIEWS = ['twoDawn', 'handDawn', 'feetDawn', 'fall'];
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/skyev.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js', DIR + 'cast/akanefig.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const v = VIEWS[Math.floor(t)], c = Town.cam(v), m = Town.VIEWS[v].marks;
            const ev = { cloud: { k: 1, glow: 1, to: 0 }, beam: 1, dawn: 1, aurora: 0, t: 220, hour: 'dawn', landed: 200 };
            Town.back(g, env, v, t, SkyEv.sky(env, v, t, ev, { dawn: 1, events: ev, life: false }));
            SkyEv.beam(g, env, c, t, ev, { part: 'back' });
            const R = m.riku, A = m.akane ?? [5.54, -199.8, 2.05];
            const psi = Math.atan2(A[0] - R[0], A[1] - R[1]);
            try { RikuFig.stand(g, camOf(c, R[2]), R[0], R[1], (col) => CelPaint.C(col), { t, camera: c, psi, phones: false, walkman: false }); } catch (e) { console.log('riku', e.message); }
            try { if (m.akane) AkaneFig.draw(g, camOf(c, A[2]), A[0], A[1], (col) => CelPaint.C(col), { view: 'ground2', t, psi: psi + Math.PI, walkman: true }); } catch (e) { console.log('akane', e.message); }
            SkyEv.beam(g, env, c, t, ev, { part: 'front' });
            g.fillStyle = '#fff'; g.font = '30px Hand'; g.fillText(v, 30, 50);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
