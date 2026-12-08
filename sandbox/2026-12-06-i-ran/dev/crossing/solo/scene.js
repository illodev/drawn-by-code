// i-ran · dev · the crossing's views for the solo and the outro, with stand-ins where the views'
// marks say: 'barrier' (solo, bars 127–129: the two of them at the barrier, the last train's light
// strobing across them, Crossing.light), and the outro's morning views as segments/outro.js lays
// them (crossingDawn, frontDawn, pavement, pavement2: the walkman, Crossing.lying, and the gull,
// Crossing.gull).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/solo/scene.js --at 209.3,209.96,210.13,211,212.3 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/solo/scene.js --at 277.6,278.4,285.9,286.8,289.4,290.5,292,293.3,296.8,297.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 305, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'cast/walkman.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const B = Song.B;
            const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
            if (t < B(165)) {
                // the solo's barrier: her and him as the crowd kit's stand-ins, in Crossing.light
                const v = 'barrier', c = Crossing.cam(v), m = Crossing.VIEWS[v].marks, o = { train: { at: B(127, 2) } };
                const L = (x, z) => (col, k) => Crossing.light(v, col, x, z, 1.2, t, k, o);
                Crossing.back(g, env, v, t, {
                    ...o,
                    between: (gg) => {
                        Mob.draw(gg, camOf(c), 'riku', m.riku[0], m.riku[1], L(m.riku[0], m.riku[1]), { psi: m.rikuPsi, shade: 1 });
                        Mob.draw(gg, camOf(c), 'girl', m.akane[0], m.akane[1], L(m.akane[0], m.akane[1]), { psi: m.akanePsi, shade: 1 });
                    },
                });
                Crossing.fore(g, env, v, t, o);
                return;
            }
            // the outro's morning, as segments/outro.js lays it: the first train (168–170), the store
            // (173–175), the walkman and the gull (175–177, closer 177–181); 170–173 (the greengrocer,
            // gated in the outro) shows the avenue's dawn as the shot before the train does
            const beat = (B(169) - B(165)) / 16;
            if (t < B(168) || (t >= B(170) && t < B(173))) {
                // (the avenue at dawn, avenue.js's, for its colours)
                Avenue.back(g, env, 'dawn', t);
                Avenue.fore?.(g, env, 'dawn', t, {});
            } else if (t < B(170)) {
                Crossing.back(g, env, 'crossingDawn', t, { dawn: 1, train: { at: B(168) + beat * 2 } });
                Crossing.fore(g, env, 'crossingDawn', t, { dawn: 1 });
            } else if (t < B(175)) {
                Crossing.back(g, env, 'frontDawn', t, { dawn: 1, walkman: { at: -1, lying: 'pavement' }, doorAt: B(173) + beat * 2 });
                Crossing.fore(g, env, 'frontDawn', t, { dawn: 1 });
            } else {
                const GULL = { land: B(175) + beat * 2, peck: B(178), stop: B(180) }, v = t >= B(177) ? 'pavement2' : 'pavement', c = Crossing.cam(v);
                Crossing.back(g, env, v, t, {
                    dawn: 1,
                    between: (gg) => {
                        Crossing.lying(gg, c, t, { reels: t < GULL.stop, playUp: t >= GULL.stop });
                        Crossing.gull(gg, c, t, GULL);
                    },
                });
                Crossing.fore(g, env, v, t, { dawn: 1 });
                // (the credits' third, for checking that it stays quiet)
                if (globalThis.DBC_THIRD) { g.save(); g.strokeStyle = 'rgba(255,0,0,0.6)'; g.lineWidth = 2; g.strokeRect(930, 0, 510, 1080); g.restore(); }
            }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
