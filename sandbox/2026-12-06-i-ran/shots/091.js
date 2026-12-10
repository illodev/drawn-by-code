// 091 · «Over the roofs» (245.42–248.75 s). Hand in hand they run through the air over the town's
// roofs at dusk, a ring of light under their feet.
// A held pose: the pair is one layer that bobs on twos at a run's pace (2.9 steps a second) and
// drifts left, the way they run (18 pixels: further, the town painted in behind them shows as a
// smear), while the camera pushes in and travels left with them, so the town slides beneath; at each step a new ring of light opens from under their feet and fades (the
// still's rings, read under a grid: their centre, size and flattening); thin streaks of air run
// past behind them.
(() => {
    const ID = '091', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ring = (g, x, y, rx, ry, rot, a) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        for (const [w, k] of [[18, 0.07], [9, 0.16], [4, 0.4], [1.6, 0.85]]) { g.lineWidth = w; g.strokeStyle = `rgba(255,238,210,${a * k})`; g.stroke(); }
    };
    const RING = [466, 588, 272, 52, 0], STEP = 1 / 2.9, DRIFT = -18;
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0);
            const dx = DRIFT * uu, bob = -4 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.07, Plate.ease(u)), cx: Plate.lerp(724, 690, u), cy: Plate.lerp(543, 548, u) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // rings: one opens at every second step, where their feet are then, and stays there
                    for (let i = -2; i < 12; i++) {
                        const born = T0 + i * 2 * STEP, v = (tt - born) / 1.1;
                        if (v < 0 || v > 1) continue;
                        const sc = 0.45 + 0.75 * Math.sqrt(v), a = (v < 0.12 ? v / 0.12 : 1 - (v - 0.12) / 0.88) * 0.7;
                        const bx = RING[0] + DRIFT * Plate.clamp((born - T0) / (T1 - T0), -1, 2);
                        ring(g, bx, RING[1], RING[2] * sc, RING[3] * sc, RING[4], a);
                    }
                    // streaks of air trailing behind them (to the right, the way the town goes)
                    for (let i = 0; i < 7; i++) {
                        const y = 160 + hs(i, 1) * 440, L = 90 + 140 * hs(i, 2), sp = 900 + 500 * hs(i, 3);
                        const x = 380 + dx + (((t - T0) * sp + hs(i, 4) * 1400) % 1400) - 200;
                        const gr = g.createLinearGradient(x, 0, x + L, 0);
                        gr.addColorStop(0, 'rgba(255,236,210,0)'); gr.addColorStop(0.3, 'rgba(255,236,210,0.16)'); gr.addColorStop(1, 'rgba(255,236,210,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
