// i-ran · dev · Riku from behind (cast/mob.js, the cast's `riku`), as the video shop's wide cut
// shows him (the set's `wall` camera: about 530 units to the metre where he stands), with the
// film finish.
//   t = 0     as the shot frames him, on a plain ground
//   t = 1     his head and shoulders, twice as large       t = 2   his waist and legs, twice as large
//   t = 3     the whole figure, small; the shop's cat (a calico), its head turning
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-back/scene.js --at 0.5,1.5,2.5,3.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const P = CelPaint, pc = (c) => P.css(P.C(CelFilm.paint(c)));
            g.fillStyle = pc('#d9cdbf');
            g.fillRect(0, 0, 1440, 1080);
            const view = (eye, f, cx, cy) => { const c = (x, y, z) => { const k = f / (z - eye[2]); return [cx + k * (x - eye[0]), cy - k * (y - eye[1]), k]; }; c.eye = eye; return c; };
            const wall = view([0.1, 1.42, 0], 2100, 720, 525);
            const pose = { psi: -0.08, tilt: -0.13, turn: -0.2 };
            if (t < 1) {
                // as the shot frames him (right), and from straight behind, both hands in his pockets (left)
                Mob.draw(g, wall, 'riku', 0.8, 3.95, 1, pose);
                Mob.draw(g, wall, 'riku', -0.35, 3.95, 1, { psi: 0, arms: ['pocket', 'pocket'], on: -1 });
            } else if (t < 2) Mob.draw(g, view([0.1, 1.42, 0], 4200, 420, 800), 'riku', 0.8, 3.95, 1, pose);
            else if (t < 3) Mob.draw(g, view([0.1, 1.42, 0], 4200, 420, 20), 'riku', 0.8, 3.95, 1, pose);
            else {
                Mob.draw(g, view([0.1, 1.42, 0], 880, 320, 330), 'riku', 0.8, 3.95, 1, pose);     // whole, small
                // the shop's cat, as large as the window shows it and twice that: looking left, ahead, right, and up
                [[-1, 0], [0, 0], [1, 0], [0.5, 1]].forEach(([look, up], i) => {
                    Mob.cat(g, Mob.sheetCam(760 + i * 170, 420, 470, 4.5), 0, 0, 1, { coat: 'calico', look, up, tail: 0.3 * i, side: -1 });
                    Mob.cat(g, Mob.sheetCam(600 + i * 250, 1000, 940, 4.5), 0, 0, 1, { coat: 'calico', look, up, tail: 0.3 * i, side: -1 });
                });
            }
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
