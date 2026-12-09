// i-ran · dev · the traced drawings (engine/trace.py) as the kit paints them, two seconds each:
// alone on a flat ground at the reference's framing (bare, then through the film's finish),
// then the face three times larger (as traced, then with the eyes' states: wide, rings, a look).
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/cels/scene.js --at 0.25,0.75,1.25,1.75 --size 1440
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const SHEETS = [['riku-close', [640, 450]]]; // [name, the face's middle in the reference's pixels]
    Motion.scene({
        fps: 24, duration: SHEETS.length * 2, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', 'styles/cel-anime/film.js', 'styles/cel-anime/trace.js', ...SHEETS.map((n) => DIR + 'cast/cels/' + n[0] + '.js')],
        shots: SHEETS.map((n, i) => [i * 2, i * 2 + 2, n[0]]),
        draw(g, t, env) {
            Cel.begin(g, env);
            const [name, face] = SHEETS[Math.min(SHEETS.length - 1, Math.floor(t / 2))], d = CelTrace.get(name), u = t % 2;
            g.fillStyle = '#d8c9b4';
            g.fillRect(0, 0, 1440, 1080);
            const s = 1080 / d.h;
            if (u < 1) CelTrace.draw(g, name, { s, x: (1440 - d.w * s) / 2 });
            else CelTrace.draw(g, name, { s: s * 3, at: face, x: 720, y: 540, eye: u < 1.5 ? {} : { wide: 1, rings: 1, ringT: t * 2.4, lightT: t, look: [3, -2] } });
        },
        post(ctx, t, env) {
            if (t % 2 >= 0.5 && t % 2 < 1) CelFilm.post(ctx, t, env, { look: 'print' });
        },
    });
})();
