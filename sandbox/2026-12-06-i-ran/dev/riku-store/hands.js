// i-ran · dev · his hands in the store, sharp: the 'eyes' view of bar 62 with neither the magazine nor
// the hands out of focus (0–1 s), for looking at the hold at full resolution. For the hand check only.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/riku-store/hands.js --at 0.1 --size 2880
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 1, logical: [1440, 1080],
        uses: [
            'styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js',
            DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/hand3.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'cast/mob.js', DIR + 'sets/konbini.js', DIR + 'cast/walkman.js', DIR + 'cast/rikufig.js',
        ],
        fonts: [{ family: 'Hand', src: 'fonts/PatrickHand-Regular.ttf' }],
        draw(g, t, env) {
            Cel.begin(g, env);
            const T62 = Song.B(62), tt = T62 + 0.08 + t, c = Konbini.cam('eyes'), L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
            const cam = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; };
            cam.eye = c.eye; cam.fwd = c.fwd;
            Konbini.back(g, env, 'eyes', tt, { clock: 0 });
            RikuFig.eyes(g, cam, 0.8, 1.7, L, { t: tt, from: T62 });
            Konbini.fore(g, env, 'eyes', tt, { magazine: { soft: 0 } });
            RikuFig.overHands(g, c, Konbini.held(0.7), L, { soft: 0, boxes: undefined });
            if (t > 0.5) {
                // (debug: the boxes the hands go behind, as overHands has them, outlined)
                const geo = Konbini.spreadAt(Konbini.held(0.7)), M = Konbini.MAG, U = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
                g.save(); g.lineWidth = 1.2; g.strokeStyle = '#ff00ff';
                for (const hf of geo.halves) for (const [s0, s1] of [[0, 0.45], [0.45, 0.75], [0.75, 1]]) {
                    const E = U(hf.E), S = U(geo.S), N = hf.N, C0 = geo.at(hf, (s0 + s1) / 2, 0.5, M.t / 2), h = [((s1 - s0) / 2) * M.w + 0.002, M.h / 2 + 0.001, M.t / 2 + 0.0008];
                    for (const sn of [-1, 1]) {
                        const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b2]) => { const p3 = [0, 1, 2].map((k) => C0[k] + E[k] * a * h[0] + S[k] * b2 * h[1] + N[k] * sn * h[2]); const pp = c.pt(p3); return pp; });
                        g.beginPath(); q.forEach((pp, i) => (i ? g.lineTo(pp[0], pp[1]) : g.moveTo(pp[0], pp[1]))); g.closePath(); g.stroke();
                    }
                }
                // (the outside face of each half, as paintSpread lays it, in cyan)
                g.strokeStyle = '#00ffff';
                for (const hf of geo.halves) { g.beginPath(); const ring = []; for (let i = 0; i <= 10; i++) ring.push([i / 10, 0]); for (let i = 0; i <= 10; i++) ring.push([1, i / 10]); for (let i = 10; i >= 0; i--) ring.push([i / 10, 1]); for (let i = 10; i >= 0; i--) ring.push([0, i / 10]);
                    ring.forEach(([a, b2], i) => { const pp = c.pt(geo.at(hf, a, b2, M.t)); i ? g.lineTo(pp[0], pp[1]) : g.moveTo(pp[0], pp[1]); }); g.stroke(); }
                g.restore();
            }
        },
        post(ctx, t, env) { if (t < 0.5) CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
