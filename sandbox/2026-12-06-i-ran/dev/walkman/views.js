// i-ran · dev · the walkman alone under four cameras (Walkman.draw's generic views): from above
// its front (the top and its keys seen), from behind (the clip), from its back end (the jack's
// side), and close on its keys with PLAY pressed.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/walkman/views.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 2, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'cast/walkman.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = '#d9c9b4';
            g.fillRect(0, 0, 1440, 1080);
            // its own frame upright at the origin, the face to +z
            const fr = { o: [0, 0, 0], U: [-1, 0, 0], D: [0, -1, 0], N: [0, 0, 1] };      // N = U × D
            const st = t < 1 ? { play: 0, spin: 0 } : { play: 1, spin: t - 1 };
            const views = [
                { eye: [0.09, 0.09, 0.26], target: [0, -0.05, 0.015], f: 1500 },
                { eye: [0.12, 0.02, -0.24], target: [0, -0.05, 0.015], f: 1500 },
                { eye: [0.26, 0.05, 0.12], target: [0, -0.05, 0.015], f: 1500 },
                { eye: [-0.06, 0.07, 0.12], target: [-0.012, -0.004, 0.015], f: 1500 },
            ];
            views.forEach((v, i) => {
                const x0 = (i % 2) * 720, y0 = Math.floor(i / 2) * 540, c = CelPaint.camera({ ...v, level: false, cx: x0 + 360, cy: y0 + 270 });
                g.save();
                g.beginPath(); g.rect(x0 + 4, y0 + 4, 712, 532); g.clip();
                Walkman.draw(g, c, fr, { ...st, L: (col) => col });
                g.restore();
            });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
