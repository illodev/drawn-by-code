// scratch: the shot's state at given times, raw and large (dev only)
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    const ease = (u) => { const c = Math.max(0, Math.min(1, u)); return c * c * (3 - 2 * c); };
    const span = (t, a, b) => ease((t - a) / (b - a));
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'cast/hand3.js', DIR + 'cast/riku.js', DIR + 'cast/rikuarms.js'],
        draw(g, t, env) {
            globalThis.__OV = 1; Cel.begin(g, env);
            g.fillStyle = '#d6cfc0'; g.fillRect(0, 0, env.W, env.H);
            const k = span(t, 0.9, 1.8);
            const st = { phones: k, arms: RikuArms.track(t, { k }), ...(globalThis.__front === false ? {} : {}) };
            Riku.close(g, 500, 150, 2.2, st);
        },
    });
})();
