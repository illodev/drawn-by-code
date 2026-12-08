// i-ran · dev · the crossing's views for the solo and the outro, with stand-ins where the views'
// marks say: 'barrier' (solo, bars 127–129: the two of them at the barrier, the last train's light
// strobing across them, Crossing.light), and the morning's views once they are in.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/solo/scene.js --at 209.3,209.96,210.13,211,212.3 --size 1440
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
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
