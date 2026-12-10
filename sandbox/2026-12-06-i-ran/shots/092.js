// 092 · «The wires» (248.75–252.04 s). High in the dusk sky over the power lines and the roofs,
// the two run hand in hand, a ring of light and a flare under his foot.
// A held pose: the pair is one layer that bobs on twos at a run's pace (2.9 steps a second) and
// drifts left, the way they run (14 pixels: the sky painted in behind them stays clean that far),
// while the camera pushes in and travels up and left with them, so the wires and the town slide
// away beneath; at every second step a new ring opens from under their feet and fades (the
// still's ring, read under a grid: its centre, size, tilt and flattening); the flare under his
// foot twinkles; thin streaks of air run past behind them.
(() => {
    const ID = '092', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ring = (g, x, y, rx, ry, rot, a) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        for (const [w, k] of [[12, 0.07], [6, 0.16], [3, 0.4], [1.2, 0.85]]) { g.lineWidth = w; g.strokeStyle = `rgba(255,232,200,${a * k})`; g.stroke(); }
    };
    const RING = [605, 338, 120, 50, -0.12], FLARE = [590, 340], STEP = 1 / 2.9, DRIFT = -14;
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0);
            const dx = DRIFT * uu, bob = -3 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.08, Plate.ease(u)), cx: Plate.lerp(724, 690, u), cy: Plate.lerp(543, 505, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'wires'); // the sky the wires cross, traced fine so they stay whole
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = -2; i < 12; i++) {
                        const born = T0 + i * 2 * STEP, v = (tt - born) / 1.1;
                        if (v < 0 || v > 1) continue;
                        const sc = 0.45 + 0.75 * Math.sqrt(v), a = (v < 0.12 ? v / 0.12 : 1 - (v - 0.12) / 0.88) * 0.7;
                        ring(g, RING[0] + DRIFT * Plate.clamp((born - T0) / (T1 - T0), -1, 2), RING[1], RING[2] * sc, RING[3] * sc, RING[4], a);
                    }
                    // the flare: a soft glow and four rays, breathing on twos
                    const fx0 = FLARE[0] + dx, k = 0.5 + 0.5 * Math.sin((tt - T0) * 7), L = 40 + 22 * k;
                    const gl = g.createRadialGradient(fx0, FLARE[1], 0, fx0, FLARE[1], 46);
                    gl.addColorStop(0, `rgba(255,220,170,${0.25 + 0.2 * k})`); gl.addColorStop(1, 'rgba(255,200,150,0)');
                    g.fillStyle = gl; g.beginPath(); g.arc(fx0, FLARE[1], 46, 0, Math.PI * 2); g.fill();
                    g.strokeStyle = `rgba(255,230,190,${0.18 + 0.2 * k})`; g.lineWidth = 1.5;
                    for (const r of [0.5, 2.1]) { g.beginPath(); g.moveTo(fx0 - L * Math.cos(r), FLARE[1] - L * Math.sin(r) * 0.6); g.lineTo(fx0 + L * Math.cos(r), FLARE[1] + L * Math.sin(r) * 0.6); g.stroke(); }
                    for (let i = 0; i < 6; i++) {
                        const y = 170 + hs(i, 1) * 200, L2 = 50 + 80 * hs(i, 2), sp = 600 + 400 * hs(i, 3);
                        const x = 500 + dx + (((t - T0) * sp + hs(i, 4) * 900) % 900) - 50;
                        const gr = g.createLinearGradient(x, 0, x + L2, 0);
                        gr.addColorStop(0, 'rgba(255,236,210,0)'); gr.addColorStop(0.3, 'rgba(255,236,210,0.14)'); gr.addColorStop(1, 'rgba(255,236,210,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L2, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
