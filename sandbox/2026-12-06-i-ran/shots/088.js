// 088 · «Her hand» (235.54–238.83 s). Close on two hands clasping in the warm dark: hers comes
// down from above and takes his.
// What moves: only the camera and the light. The hands are the still's, whole and untouched: a
// slow push in on the clasp; behind them a warm light breathes (a soft glow in 'screen' that
// swells and settles); motes drift slowly through the dark.
(() => {
    const ID = '088', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const e = Plate.ease(u), s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.006, 1.065, e), cx: Plate.lerp(724, 712, e), cy: Plate.lerp(543, 600, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    const a = 0.07 + 0.05 * (0.5 - 0.5 * Math.cos((s / 2.6) * Math.PI * 2));
                    const gr = g.createRadialGradient(700, 640, 0, 700, 640, 620);
                    gr.addColorStop(0, `rgba(255,196,140,${a})`); gr.addColorStop(0.5, `rgba(255,180,120,${a * 0.45})`); gr.addColorStop(1, 'rgba(255,170,110,0)');
                    g.fillStyle = gr; g.fillRect(0, 0, 1448, 1086);
                    for (let i = 0; i < 22; i++) {
                        const x = hs(i, 1) * 1448 + 12 * Math.sin(s * 0.5 + i), y = 1100 - ((hs(i, 2) * 1150 + s * (8 + 14 * hs(i, 3))) % 1150);
                        const r = 2 + 5 * hs(i, 4), al = 0.12 + 0.12 * Math.sin(t * (1.5 + 2 * hs(i, 5)) + i);
                        const m = g.createRadialGradient(x, y, 0, x, y, r * 2);
                        m.addColorStop(0, `rgba(255,225,180,${al})`); m.addColorStop(1, 'rgba(255,225,180,0)');
                        g.fillStyle = m; g.beginPath(); g.arc(x, y, r * 2, 0, Math.PI * 2); g.fill();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig');
            });
        },
    });
})();
