// i-ran · dev · Akane's round 3 (cast/akanefig.js): her views for chorus 1 and verse 2, each on
// its set's own camera, one still a second. The film as the segments lay it out: film.js.
//
//   0–2 s   'crossing'  at bar 78 (128.46 s on): between the barriers, his walkman at her waist
//   2–3 s   'bridge'    at bar 79 (130.13 s): at the footbridge's rail, seen from low
//   3–4 s   'ground2'   at 148 s: the beam shot before the beam
//   4–6 s   'ground2'   the beam's updraft (150.14 s on, then floating)
//   6–7 s   'ground'    wide, small
//   7–11 s  'mat'       bar 76 (125.17–126.83 s): out of the doors, kneel, the grab, the look up
//   11–13 s her face in the light (AkaneFig.face): eyes closed, then open towards him
//   13–14 s model sheet: from in front, large, his walkman in her hands
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-v2/scene.js --at 0.5,2.5,3.5,5.5,6.5,7.5,12.5,13.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const B = (n) => Song.B(n);
    const camOf = (c, y0 = 0) => {
        const f = (x, y, z) => { const p = c.pt ? c.pt([x, y + y0, z]) : c.P({ x, y: y + y0, z }); return c.pt ? [p[0], p[1], c.scaleAt([x, y + y0, z])] : [p.x, p.y, p.s]; };
        f.eye = c.eye; f.fwd = c.fwd; f.y0 = y0; return f;
    };
    const plain = (L) => (col) => (Array.isArray(col) ? col : CelPaint.C(col));
    const crossL = (view, x, z, t) => (col, k) => (Crossing.under ? Crossing.under(view, col, x, z, t, k) : CelPaint.C(col));
    // the town's night is another agent's work in progress: when it does not draw, a plain night
    const town = (g, env, view, t) => { try { Town.back(g, env, view, t, { events: { beam: 0, cloud: {}, aurora: 0, t } }); } catch (e) { g.fillStyle = '#2b2c4a'; g.fillRect(0, 0, 1440, 1080); g.fillStyle = '#4a4a3c'; g.fillRect(0, Town.cam(view).cy ?? 600, 1440, 1080); } };
    // a model sheet: a long lens from far away
    const sheetCam = (S = 900) => { const d = 30; return CelPaint.camera({ eye: [0, 0.9, d], target: [0, 0.9, 0], f: S * d, cx: 720, cy: 1040 - 0.9 * S }); };
    Motion.scene({
        fps: 24, duration: 14, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js', DIR + 'cast/rikuback.js', DIR + 'cast/clerk.js', DIR + 'sets/konbini.js', DIR + 'cast/walkman.js',
            DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'cast/akanefig.js'],
        shots: [[0, 2, 'crossing'], [2, 3, 'bridge'], [3, 6, 'ground2'], [6, 7, 'ground'], [7, 11, 'mat'], [11, 13, 'face'], [13, 14, 'sheet']],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 2) {
                const tt = B(78) + t, c = Crossing.cam('crossing'), AK = [0.3, -116.4];
                Crossing.back(g, env, 'crossing', tt, {});
                AkaneFig.draw(g, camOf(c), AK[0], AK[1], crossL('crossing', AK[0], AK[1], tt), { view: 'crossing', t: tt, psi: Math.PI, hold: 'walkman' });
                Crossing.fore(g, env, 'crossing', tt, {});
                return;
            }
            if (t < 3) {
                const tt = B(79) + (t - 2), m = Crossing.VIEWS.bridge.marks, c = Crossing.cam('bridge', m.akaneY);
                Crossing.back(g, env, 'bridge', tt, {});
                AkaneFig.draw(g, camOf(c), m.akane[0], m.akane[1], crossL('bridge', m.akane[0], m.akane[1], tt), { view: 'bridge', t: tt, psi: m.akanePsi, hold: 'walkman' });
                Crossing.fore(g, env, 'bridge', tt, {});
                return;
            }
            if (t < 7) {
                const view = t < 6 ? 'ground2' : 'ground', tt = t < 4 ? 148 + (t - 3) : t < 6 ? 150.14 + (t - 4) : 148 + (t - 6);
                const lift = t < 4 || t >= 6 ? 0 : Math.min(1, Math.floor((t - 4) * 12) / 12 / 1.5);
                town(g, env, view, tt);
                const [x, z, y] = Town.VIEWS[view].marks.akane;
                AkaneFig.draw(g, camOf(Town.cam(view), y), x, z, plain(), { view, t: tt, walkman: true, lift, psi: -2.3 });
                return;
            }
            if (t < 11) {
                const tt = B(76) + (t - 7) * ((B(77) - B(76)) / 4), c = Crossing.cam('mat');
                const wo = { walkman: { gone: AkaneFig.MAT.gone, held: AkaneFig.MAT.held } };
                Crossing.back(g, env, 'mat', tt, wo);
                AkaneFig.draw(g, camOf(c), -7.6, -204.4, crossL('mat', -7.6, -204.4, tt), { view: 'mat', t: tt, kneel: Math.min(1, (Song.twos(tt, B(76)) - B(76)) / (B(77) - B(76))), psi: 0.2 });
                Crossing.fore(g, env, 'mat', tt, wo);
                return;
            }
            if (t < 13) {
                const tt = B(94) + (t - 11) * ((B(96) - B(94)) / 2);
                AkaneFig.face(g, env, tt, { light: 'beam', open: B(95), back: (gg) => town(gg, env, 'ground2', tt) });
                return;
            }
            g.fillStyle = '#d6dccd'; g.fillRect(0, 0, 1440, 1080);
            g.fillStyle = '#b9c0ad'; g.fillRect(0, 1040, 1440, 40);
            AkaneFig.draw(g, camOf(sheetCam(560)), 0, 0, plain(), { view: 'crossing', t: B(78) + (t - 13), to: [0, 5], hold: 'walkman' });
        },
    });
})();
