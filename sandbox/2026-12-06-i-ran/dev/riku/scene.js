// dev sheet: Riku's close-up, alone, no finish. 0–1 s calm, 1–2 s struck (awe, blush, sweat),
// 2–3 s the medium close-up's framing.
Motion.scene({
    fps: 24, duration: 3, logical: [1440, 1080],
    uses: ['styles/cel-anime/cel.js', 'sandbox/2026-12-06-i-ran/cast/riku.js'],
    draw(g, t, env) {
        Cel.begin(g, env);
        g.fillStyle = '#d6cfc0';
        g.fillRect(0, 0, env.W, env.H);
        if (t < 1) Riku.close(g, 700, 600, 3.4, { lightT: t });
        else if (t < 2) Riku.close(g, 700, 600, 3.4, { lightT: t, awe: 1, blush: 1, sweat: 0.6, jolt: 1 });
        else Riku.close(g, 640, 470, 2.1, { lightT: t });
    },
});
