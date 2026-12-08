// i-ran · dev · the turn's drawings one per second (K0 … K7, then the close-up), over the store as
// the 'akane' view sees it, to check each at full size and in crops.
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/akane-v1/turn.js --at 0.5,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const camOf = (c) => { const f = (x, y, z) => { const p = c.P({ x, y, z }); return [p.x, p.y, p.s]; }; f.eye = c.eye; f.fwd = c.fwd; return f; };
    const L = (col) => (Array.isArray(col) ? col : CelPaint.C(col));
    Motion.scene({
        fps: 24, duration: 9, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'song.js', DIR + 'cast/hands.js', DIR + 'cast/akane.js', DIR + 'sets/konbini.js', DIR + 'cast/akanefig.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            const T = Song.B(65) - 0.5;
            Konbini.back(g, env, 'akane', T, {});
            AkaneFig.draw(g, camOf(Konbini.cam('akane')), 0.95, 4.15, L, { view: 'akane', t: T + t * 0.01, key: Math.floor(t) });
        },
    });
})();
