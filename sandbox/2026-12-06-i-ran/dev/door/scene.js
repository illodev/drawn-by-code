// i-ran · dev · the video shop's door from inside (sets/videoshop.js, its `door` view) under the
// film finish. One 2.5 s cycle of the door, repeated: shut until 0.45 s, pushed open to 72° by
// 0.9 s, held while he goes out, then the closer brings it back 1.35 → 1.85 s with a small bounce
// off the stop (the same curve as Seg.street.doorAt). The bell and the hanging sign are
// integrated from each cycle's start; everything changes on twos.
//
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/door/scene.js --at 0.2,0.6,0.9,1.2,1.6,1.9 --size 1440
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/door/scene.js --size 1440     (the running stretch)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/', CYCLE = 2.5;
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ease = (u) => { const c = clamp(u); return c * c * (3 - 2 * c); };
    const doorAt = (s) => {
        if (s < 0.45) return 0;
        if (s < 1.35) return 72 * ease(clamp((s - 0.45) / 0.45));
        const u = clamp((s - 1.35) / 0.5), back = 72 * (1 - u * u);
        return s < 1.85 ? back : 4 * Math.exp(-(s - 1.85) * 9) * Math.abs(Math.sin((s - 1.85) * 22));
    };
    Motion.scene({
        fps: 24, duration: CYCLE * 3, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', DIR + 'song.js', DIR + 'sets/sky.js', DIR + 'sets/avenue.js', DIR + 'sets/videoshop.js'],
        shots: [[0, CYCLE, 'the door'], [CYCLE, CYCLE * 3, 'again, twice']],
        draw(g, t, env) {
            Cel.begin(g, env);
            const t0 = Math.floor(t / CYCLE + 1e-9) * CYCLE;
            VideoShop.back(g, env, 'door', t, { doorAt: (tt) => doorAt(tt - t0), t0 });
        },
        post(ctx, t, env) { CelFilm.post(ctx, t, env, { look: 'print' }); },
    });
})();
