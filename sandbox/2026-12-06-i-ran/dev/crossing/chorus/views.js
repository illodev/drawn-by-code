// i-ran · dev · chorus 1's new crossing views with the crowd kit's stand-ins put where the views'
// marks say (VIEWS.<view>.marks): 'front' with the walkman's fall, 'mat', 'run', 'bridge' (her on the
// deck drawn with cam('bridge', akaneY)). The film's own shots are dev/crossing/chorus/scene.js.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/crossing/chorus/views.js --at 120.3,125.3,126.5,127.2,130.6 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 140, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/gull.js', DIR + 'cast/mob.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'cast/walkman.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const B = Song.B, twos = Song.twos;
            const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
            const L = (view, x, z) => (col, k) => Crossing.under(view, col, x, z, t, k);
            const beat = (B(77) - B(73)) / 16, RUN = 2.0 / beat, T73 = B(73);
            const runAt = (tt) => { const d = Math.max(0, (twos(tt, T73) - T73) * RUN), k = Math.min(1, d / 4), e = k * k * (3 - 2 * k); return { x: -8.15 + (-0.6 + 8.15) * e, z: -205.2 + d, d }; };
            const view = t < B(74) ? 'front' : t < B(77) ? 'mat' : t < B(78) ? 'run' : 'bridge';
            const c = Crossing.cam(view), m = Crossing.VIEWS[view].marks ?? {};
            // (127.4–127.6 s: the 'run' painting shrunk to 1/1.3 round the frame's centre, to see its margin)
            const shrink = view === 'run' && t >= 127.4 && t < 127.6;
            if (shrink) { g.fillStyle = '#f0f'; g.fillRect(0, 0, 1440, 1080); g.save(); g.translate(720, 540); g.scale(1 / 1.3, 1 / 1.3); g.translate(-720, -540); }
            Crossing.back(g, env, view, t, { walkman: { at: T73 + 2 / 12 }, doorAt: T73 - 0.2 });
            if (shrink) { g.restore(); g.strokeStyle = '#ff0'; g.lineWidth = 3; g.strokeRect(720 - 720 / 1.3, 540 - 540 / 1.3, 1440 / 1.3, 1080 / 1.3); return; }
            if (view === 'front') { const w = runAt(t); Mob.draw(g, camOf(c), 'riku', w.x, w.z, L(view, w.x, w.z), { psi: Math.atan2(-4.4 + 8.15, -200.2 + 205.2), ph: w.d / 4, stride: 1.4, shade: 1 }); }
            if (view === 'mat') {
                const w = runAt(t);
                Mob.draw(g, camOf(c), 'riku', -0.6, w.z, L(view, -0.6, w.z), { psi: 0, ph: w.d / 4, stride: 1.4, shade: 1 });
                Mob.draw(g, camOf(c), 'girl', m.akane[0], m.akane[1], L(view, m.akane[0], m.akane[1]), { psi: m.akanePsi, shade: 1 });
            }
            if (view === 'run') { const z = c.eye[2] - 4.2; Mob.draw(g, camOf(c), 'riku', -0.6, z, L(view, -0.6, z), { psi: 0, ph: t * 2, stride: 1.4, shade: 1 }); }
            if (view === 'bridge') {
                const ca = Crossing.cam('bridge', m.akaneY);
                Mob.draw(g, camOf(ca), 'girl', m.akane[0], m.akane[1], L(view, m.akane[0], m.akane[1]), { psi: m.akanePsi, shade: 1 });
                Mob.draw(g, camOf(c), 'riku', m.riku[0], m.riku[1], L(view, m.riku[0], m.riku[1]), { psi: m.rikuPsi, ph: 0, stride: 1.4, shade: 1 });
            }
            Crossing.fore(g, env, view, t, {});
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
