// i-ran · dev · the lids of Akane's traced close-up, drawing by drawing: shut, the lash lifting,
// two drawings of the lid on its way up, and the still's own open eyes; the last cell is the
// whole face with the eyes shut. At t ≥ 1 the same on a dark ground through the film's finish.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-lids/scene.js --at 0.5,1.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const LIDS = [-0.35, -0.12, 0.3, 0.7, 1];
    Motion.scene({
        fps: 24, duration: 2, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', 'styles/cel-anime/trace.js', DIR + 'cast/cels/akane-close.js', DIR + 'cast/akanecel.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            g.fillStyle = t < 1 ? '#d8c9b4' : '#1d2030';
            g.fillRect(0, 0, 1440, 1080);
            LIDS.forEach((lid, i) => {
                const x = (i % 2) * 720, y = Math.floor(i / 2) * 360;
                g.save();
                g.beginPath(); g.rect(x + 4, y + 4, 712, 352); g.clip();
                AkaneCel.close(g, { s: 0.92, at: [757, 505], x: x + 360, y: y + 180, lid, look: lid < 1 ? [-12, 4] : undefined });
                g.restore();
            });
            g.save();
            g.beginPath(); g.rect(724, 724, 712, 352); g.clip();
            AkaneCel.close(g, { s: 0.45, at: [757, 560], x: 1080, y: 900, lid: AkaneCel.SHUT });
            g.restore();
        },
        post(ctx, t, env) { if (t >= 1) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
