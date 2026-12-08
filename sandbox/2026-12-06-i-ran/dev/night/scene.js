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
    const page = (view, ft, o = {}) => (g, env, t) => { const T = ft(t); const oo = typeof o === 'function' ? o(env) : o; Night.back(g, env, view, T, oo); if (oo.marks !== false) marks(g, view); Night.fore(g, env, view, T, oo); };
    // the strip's pictures (DEV ONLY placeholders): the booth's own frame laid in each, with two
    // blank heads where the cast will be and the shot's number
    const stripO = (env) => ({
        frame: (g, i, q) => Night.mapQuad(g, q, (gg) => {
            Night.back(gg, env, 'booth', Song.B(121, i) + 0.06, {});
            for (const [x, col] of [[-0.2, '#ff4fa0'], [0.2, '#40c0ff']]) { const p = Night.at('booth', x, 1.32, 0.76); gg.fillStyle = col; gg.globalAlpha = 0.55; gg.beginPath(); gg.ellipse(p.x, p.y, p.s * 0.1, p.s * 0.13, 0, 0, Math.PI * 2); gg.fill(); gg.fillRect(p.x - p.s * 0.2, p.y + p.s * 0.16, p.s * 0.4, p.s * 0.4); gg.globalAlpha = 1; }
            gg.fillStyle = '#fff'; gg.font = '220px Anton'; gg.fillText(String(i + 1), 60, 260);
        }),
    });
    const SHOTS = [
        [0, 1, page('train', () => Song.B(117, 1))],
        [1, 2, page('window', () => Song.B(117, 3))],
        [2, 3, page('crane', () => Song.B(119, 2.5))],
        [3, 4, page('booth', () => Song.B(121, 1.5))],
        [4, 5, page('strip', () => Song.B(122, 3.5), stripO)],
        [5, 6, page('roof', () => Song.B(129, 0.5))],
        [6, 7, page('roof2', () => Song.B(129, 0.5))],
        [7, 8, page('roof', () => Song.B(131))],
        [8, 9, page('roof2', () => Song.B(131))],
        // running: the train, 4 s from bar 117
        [9, 13, page('train', (t) => Song.B(117) + (t - 9))],
        // running: the claw, 4 s from bar 119
        [13, 17, page('crane', (t) => Song.B(119) - 0.2 + (t - 13))],
        // running: the four flashes, 2 s from just before bar 121
        [17, 19, page('booth', (t) => Song.B(121) - 0.15 + (t - 17))],
        // running: the strip, 2 s from just before bar 122
        [19, 21, page('strip', (t) => Song.B(122) - 0.1 + (t - 19), stripO)],
        // running: the rooftop from night to first light, bars 129–131 in 3.3 s
        [21, 24.3, page('roof', (t) => Song.B(129) + (t - 21))],
    ];
    Motion.scene({
        fps: 24, duration: 24.3, logical: [1440, 1080],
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
