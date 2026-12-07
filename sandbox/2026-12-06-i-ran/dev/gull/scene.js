// i-ran · dev · the gull's flight sheet: one row per way of seeing it, one beat across.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/gull/scene.js --at 0 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const ROWS = [
        { name: 'a little under it, across', heading: 0, elev: 0.22 },
        { name: 'a little under it, going away to the right', heading: 0.75, elev: 0.22 },
        { name: 'a little under it, coming to us', heading: -0.75, elev: 0.22 },
        { name: 'level with it, head on', heading: -1.5708, elev: 0.1 },
        { name: 'above it, coming to us', heading: -0.6, elev: -0.25 },
        { name: 'under it, turning (banked)', heading: 0.6, elev: 0.3, bank: 0.6 },
    ];
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'cast/gull.js'],
        draw(g) {
            g.fillStyle = '#c9a9d8'; g.fillRect(0, 0, 1440, 1080);
            ROWS.forEach((r, j) => {
                for (let k = 0; k < 8; k++) Gull.fly(g, 90 + k * 180, 90 + j * 180, r.size ?? 72, { heading: r.heading, elev: r.elev, bank: r.bank ?? 0, ...Gull.beat(k / 8, 0.6, 1, 0) });
                g.fillStyle = '#3a2f4a'; g.font = '15px monospace'; g.fillText(r.name, 12, 20 + j * 180);
            });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'broadcast' }); },
    });
})();
