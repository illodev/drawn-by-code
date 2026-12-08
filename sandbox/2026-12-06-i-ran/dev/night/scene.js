// i-ran · dev · the solo's four new places (sets/night.js): each view on its own page (one still
// a second), then running pages for the train's sweeps, the claw, the booth's flashes and the
// strip. Film time is mapped from the page's time; the cast are not here (the lead draws them),
// only the marks as small crosses, and the strip's pictures as placeholders (dev only).
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/night/scene.js --at 0.5,1.5,... --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const mark = (g, view, m, col) => {
        const p = Night.at(view, m[0], m[1], m[2]);
        g.save(); g.strokeStyle = col; g.lineWidth = 3;
        g.beginPath(); g.moveTo(p.x - 14, p.y); g.lineTo(p.x + 14, p.y); g.moveTo(p.x, p.y - 14); g.lineTo(p.x, p.y + 14); g.stroke();
        g.beginPath(); g.arc(p.x, p.y, p.s * 0.25, 0, Math.PI * 2); g.stroke();
        g.restore();
    };
    const marks = (g, view) => { const m = Night.VIEWS[view].marks || {}; if (m.akane) mark(g, view, m.akane, '#ff4fa0'); if (m.riku) mark(g, view, m.riku, '#40c0ff'); };
    const page = (view, ft, o = {}) => (g, env, t) => { const T = ft(t); Night.back(g, env, view, T, o); if (o.marks !== false) marks(g, view); Night.fore(g, env, view, T, o); };
    const SHOTS = [
        [0, 1, page('train', () => Song.B(117, 1))],
        [1, 2, page('window', () => Song.B(117, 3))],
        [2, 3, page('crane', () => Song.B(119, 2.5))],
        // running: the train, 4 s from bar 117
        [3, 7, page('train', (t) => Song.B(117) + (t - 3))],
        // running: the claw, 4 s from bar 119
        [7, 11, page('crane', (t) => Song.B(119) - 0.2 + (t - 7))],
    ];
    Motion.scene({
        fps: 24, duration: 11, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/gull.js',
            DIR + 'sets/konbini.js', DIR + 'sets/sky.js', DIR + 'sets/town.js', DIR + 'sets/avenue.js', DIR + 'sets/road.js', DIR + 'sets/crossing.js', DIR + 'sets/night.js'],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }, { family: 'Anton', src: 'fonts/Anton-latin.woff2' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const s = SHOTS.find(([a, b]) => t >= a && t < b);
            if (!s) { g.fillStyle = '#222'; g.fillRect(0, 0, 1440, 1080); return; }
            s[2](g, env, t);
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
