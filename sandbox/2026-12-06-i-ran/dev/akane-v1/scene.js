// i-ran · dev · Akane whole (cast/akanefig.js) for verse 1, in the store's three views, and on a
// model sheet at five times the shot's size. No finish here unless FINISH is on.
//
//   0–4 s    'over'  : her back at the aisle's end, reading (the view from konbini.js when it is
//                       there, else a camera of this sheet's own: his eye at 1.58 m down the window
//                       aisle, f 1500)
//   4–6 s    'akane' : the turn, at the film's own pace (105.42–107.08 s, then its close-up);
//                       its drawings one by one: dev/akane-v1/turn.js
//   6–9 s    'stop'  : time stopped, her hair alone in its wind
//   9–10 s   model sheet: from behind, large (the 3D figure)
//   10–11 s  model sheet: 'stop' from in front, large
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-v1/scene.js --at 1,5,7.5,9.5,10.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const FINISH = false;
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
    const AK = [0.95, 4.15];
    const has = (v) => typeof Konbini !== 'undefined' && !!Konbini.VIEWS[v];
    // his eye over the magazine, down the window aisle (until the set has the view)
    const OVER = { eye: [0.8, 1.58, -2.35], f: 1500, cy: 430 };
    const overCam = () => (has('over') ? Konbini.cam('over') : CelPaint.camera({ eye: OVER.eye, target: [AK[0] - 0.05, OVER.eye[1], AK[1]], f: OVER.f, cx: 720, cy: OVER.cy }));
    // a model sheet: a long lens from far away, so the figure is near orthographic
    const sheetCam = (behind, S = 560, X0 = 720, Y0 = 1040) => {
        const d = 30, f = S * d, eyeZ = behind ? AK[1] - d : AK[1] + d;
        return CelPaint.camera({ eye: [AK[0], 0.9, eyeZ], target: [AK[0], 0.9, AK[1]], f, cx: X0, cy: Y0 - 0.9 * S });
    };
    const B = (n) => (typeof Song !== 'undefined' ? Song.B(n) : 0);
    Motion.scene({
        fps: 24, duration: 11, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/akane.js', DIR + 'sets/konbini.js', DIR + 'cast/akanefig.js'],
        shots: [[0, 4, 'over'], [4, 6, 'akane'], [6, 9, 'stop'], [9, 10, 'sheet · back'], [10, 11, 'sheet · front']],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 4) {
                const c = overCam();
                if (has('over')) Konbini.back(g, env, 'over', t, {});
                else { g.fillStyle = '#c9cdb9'; g.fillRect(0, 0, 1440, 1080); g.fillStyle = '#69705f'; g.fillRect(0, c.P({ x: AK[0], y: 0, z: AK[1] - 1.5 }).y, 1440, 1080); }
                AkaneFig.draw(g, camOf(c), AK[0], AK[1], L, { view: 'over', t: B(59) + t, back: true });
                if (has('over')) Konbini.fore(g, env, 'over', t, {});
                return;
            }
            if (t < 6) {
                const tt = B(64) + (t - 4);
                Konbini.back(g, env, 'akane', tt, {});
                AkaneFig.draw(g, camOf(Konbini.cam('akane')), AK[0], AK[1], L, { view: 'akane', t: tt });
                return;
            }
            if (t < 9) {
                const tt = B(70) + (t - 6);
                Konbini.back(g, env, 'stop', tt, { stopped: true, flick: 0 });
                AkaneFig.draw(g, camOf(Konbini.cam('stop')), AK[0], AK[1], L, { view: 'stop', t: tt, hairWind: 1, stopped: true });
                Konbini.fore(g, env, 'stop', tt, { stopped: true });
                return;
            }
            g.fillStyle = '#d6dccd'; g.fillRect(0, 0, 1440, 1080);
            g.fillStyle = '#b9c0ad'; g.fillRect(0, 1040, 1440, 40);
            const behind = t < 10;
            if (behind) AkaneFig.draw(g, camOf(sheetCam(true)), AK[0], AK[1], L, { view: 'over', t: B(59) + (t - 9), back: true, psi: 0 });
            else AkaneFig.draw(g, camOf(sheetCam(false, 600)), AK[0], AK[1], L, { view: 'stop', t: B(70) + (t - 10), to: [AK[0], AK[1] + 5] });
        },
        post(ctx, t, env) {
            if (FINISH && t < 9) CelFilm.post(ctx, t, env, { look: 'print' });
        },
    });
})();
