// dev sheet: Akane's close-up, alone, no finish. 0–2 s the close-up (open, half, shut, open),
// 2–3 s the medium close-up's framing (the second half in a gust), 3–4 s the eyes, 4–5 s one eye.
Motion.scene({
    fps: 24, duration: 5, logical: [1440, 1080],
    uses: ['styles/cel-anime/cel.js', 'sandbox/2026-12-06-i-ran/cast/akane.js'],
    draw(g, t, env) {
        Cel.begin(g, env);
        g.fillStyle = '#c9d6cf';
        g.fillRect(0, 0, env.W, env.H);
        const open = t < 0.5 ? 1 : t < 1 ? 0.45 : t < 1.5 ? 0 : 1;
        if (t < 2) Akane.close(g, 760, 600, 3.4, { open, lightT: t });
        else if (t >= 4) Akane.close(g, 720 - 24 * 15, 540 - 1.5 * 15, 15, { lightT: t, detail: 1 });
        else if (t >= 3) Akane.close(g, 720 + 8 * 7.6, 540 - 0 * 7.6, 7.6, { lightT: t, detail: 1 });
        else Akane.close(g, 820, 470, 2.1, { lightT: t, hair: t > 2.6 ? { amt: 34, phase: 1.2 } : null });
    },
});
