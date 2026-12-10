// 086 · «Again» (232.25–233.88 s). On the river path at dusk he stretches an arm up into the
// beams of light, again.
// What moves: the camera pushes in slowly and lifts a little towards his hand; he breathes (the
// whole figure, on twos; the arm is not touched); the beams shimmer (a band of light in 'screen'
// running up each); the motes glow where the still has them, rise a little and twinkle, and a few
// more drift up through the light.
// The plate's sky is drawn soft over the sharp set (its trace leaves the beams' edges ragged), sharp again
// round his head, and the glows are drawn again in code on top.
(() => {
    const ID = '086', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // the beams (centre x, half width, strength) and the still's motes (x, y, radius), read under a grid
    const BEAMS = [[575, 26, 1], [1300, 26, 1], [930, 300, 0.3]];
    const MOTES = [[758, 30, 4], [1068, 25, 5], [830, 135, 18], [942, 160, 7], [666, 100, 3], [1175, 107, 3], [957, 208, 5], [1115, 172, 3], [712, 252, 4], [775, 300, 4], [912, 296, 4], [920, 375, 20], [780, 383, 5], [667, 398, 6], [1062, 462, 28], [928, 460, 3], [873, 497, 3], [1240, 540, 16], [1070, 645, 14], [1150, 668, 20], [655, 845, 10]];
    const glow = (g, x, y, r, a) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(255,236,190,${a})`); gr.addColorStop(0.3, `rgba(255,214,150,${a * 0.5})`); gr.addColorStop(1, 'rgba(255,200,140,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), b = Plate.breath(tt, 3.2), e = Plate.ease(u), s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.006, 1.055, e), cx: Plate.lerp(724, 735, e), cy: Plate.lerp(543, 515, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'bg', { soft: 4, clip: [[0, 0], [1448, 0], [1448, 745], [560, 745], [520, 640], [330, 608], [0, 598]] });
                // but sharp again round his head: stray strands of his hair lie outside the figure's cut, and blurred
                // they read as a smudge
                Plate.layer(g, ID, 'bg', { clip: [[662, 515], [745, 515], [745, 625], [662, 625]] });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (const [x, w, k] of BEAMS.slice(0, 2)) { // the beams' own light, which the trace dulls
                        const gr = g.createLinearGradient(x - 1.8 * w, 0, x + 1.8 * w, 0), a = 0.2 + 0.03 * Math.sin(t * 7 + x);
                        gr.addColorStop(0, 'rgba(255,205,140,0)'); gr.addColorStop(0.5, `rgba(255,215,150,${a})`); gr.addColorStop(1, 'rgba(255,205,140,0)');
                        g.fillStyle = gr; g.fillRect(x - 1.8 * w, 0, 3.6 * w, 1086);
                    }
                    for (const [x, w, k] of BEAMS) for (let j = 0; j < 2; j++) {
                        const y = 1150 - ((s * 300 + j * 640 + x) % 1300), a = k * (0.07 + 0.03 * Math.sin(t * 5.3 + x + j));
                        const gr = g.createLinearGradient(0, y - 280, 0, y + 280);
                        gr.addColorStop(0, 'rgba(255,214,150,0)'); gr.addColorStop(0.5, `rgba(255,214,150,${a})`); gr.addColorStop(1, 'rgba(255,214,150,0)');
                        g.fillStyle = gr; g.fillRect(x - w, y - 280, 2 * w, 560);
                    }
                    MOTES.forEach(([x, y, r], i) => glow(g, x + 3 * Math.sin(s * 0.8 + i), y - s * (4 + r * 0.3), r * 1.6, 0.4 + 0.15 * Math.sin(t * (2.2 + hs(i, 5) * 2.5) + i)));
                    for (let i = 0; i < 12; i++) {
                        const x = 560 + hs(i, 1) * 780 + 8 * Math.sin(t * 0.9 + i), y = 1000 - ((hs(i, 2) * 950 + s * (18 + 22 * hs(i, 3))) % 950);
                        glow(g, x, y, 4 + 5 * hs(i, 4), 0.22 + 0.2 * Math.sin(t * (2 + hs(i, 5) * 3) + i));
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { y: 1.2 * b });
            });
        },
    });
})();
