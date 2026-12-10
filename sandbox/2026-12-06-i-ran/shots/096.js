// 096 · «The cloud tops» (258.67–261.96 s). Over the towering clouds at sunset they run hand in hand
// through the air, a ring of light under their feet.
// A held pose: the pair is one layer that bobs on twos at a run's pace (2.9 steps a second) and
// drifts left, the way they run (18 pixels: further, the clouds painted in behind them would show),
// while the camera pushes in and travels left with them, so the clouds slide beneath; at every
// second step a new ring opens from under their feet and fades (the still's ring, read under a
// grid: centre, size, flattening); thin streaks of air run past behind them.
(() => {
    const ID = '096', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ring = (g, x, y, rx, ry, rot, a) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        for (const [w, k] of [[16, 0.07], [8, 0.16], [3.5, 0.4], [1.4, 0.85]]) { g.lineWidth = w; g.strokeStyle = `rgba(255,240,215,${a * k})`; g.stroke(); }
    };
    const RING = [630, 770, 300, 35, 0], STEP = 1 / 2.9, DRIFT = -18;
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0);
            const dx = DRIFT * uu, bob = -4 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.07, Plate.ease(u)), cx: Plate.lerp(724, 690, u), cy: Plate.lerp(543, 560, u) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = -2; i < 12; i++) {
                        const born = T0 + i * 2 * STEP, v = (tt - born) / 1.1;
                        if (v < 0 || v > 1) continue;
                        const sc = 0.45 + 0.75 * Math.sqrt(v), a = (v < 0.12 ? v / 0.12 : 1 - (v - 0.12) / 0.88) * 0.7;
                        ring(g, RING[0] + DRIFT * Plate.clamp((born - T0) / (T1 - T0), -1, 2), RING[1], RING[2] * sc, RING[3] * sc, RING[4], a);
                    }
                    for (let i = 0; i < 7; i++) {
                        const y = 330 + hs(i, 1) * 420, L = 90 + 140 * hs(i, 2), sp = 900 + 500 * hs(i, 3);
                        const x = 420 + dx + (((t - T0) * sp + hs(i, 4) * 1300) % 1300) - 150;
                        const gr = g.createLinearGradient(x, 0, x + L, 0);
                        gr.addColorStop(0, 'rgba(255,236,210,0)'); gr.addColorStop(0.3, 'rgba(255,236,210,0.15)'); gr.addColorStop(1, 'rgba(255,236,210,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke();
                    }
                    g.restore();
                });
                const pair = { x: dx, y: bob };
                Plate.layer(g, ID, 'fig', pair);
            });
        },
    });
})();
