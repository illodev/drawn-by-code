// 089 · «Floating» (238.83–242.13 s). Seen from above: the two stand in the column of light on the
// path, and rise in it.
// What moves: the camera pulls back from them (eased) while the pair, one layer, comes up towards
// it (grows 8 %, on twos, with a breath), so the ground falls away beneath them; motes rise
// up the beam; the two stars of light by the beam twinkle.
(() => {
    const ID = '089', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const glow = (g, x, y, r, a) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(255,232,180,${a})`); gr.addColorStop(1, 'rgba(255,210,150,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
    };
    // the column of light (x from, x to) and the still's two sparkles, read under a grid
    const BEAM = [640, 865], STARS = [[565, 150], [620, 153]];
    const MOTES = [[738, 32, 12], [722, 108, 16], [750, 232, 16], [673, 104, 2], [812, 72, 3], [724, 158, 3], [688, 205, 3], [775, 253, 3], [772, 290, 4], [815, 298, 3], [692, 370, 6], [668, 458, 5], [875, 470, 4], [743, 410, 2]];
    Plate.shot(ID, {
        zmax: 1.12,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = Plate.clamp((tt - T0) / (Plate.TIMES[ID][1] - T0)), e = Plate.ease(u), s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.11, 1.006, e), cx: Plate.lerp(722, 724, e), cy: Plate.lerp(585, 543, e) }, () => {
                // the column of light and its pool are the plate's smooth fields; motes and sparkles are drawn in code
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 18; i++) {
                        const x = BEAM[0] + hs(i, 1) * (BEAM[1] - BEAM[0]), y = 900 - ((hs(i, 2) * 900 + s * (40 + 40 * hs(i, 3))) % 900);
                        glow(g, x + 5 * Math.sin(t + i), y, 3 + 6 * hs(i, 4), 0.25 + 0.2 * Math.sin(t * 3 + i));
                    }
                    MOTES.forEach(([x, y, r], i) => glow(g, x + 2 * Math.sin(s + i), y - s * (3 + r * 0.4), r * 1.8 + 3, 0.45 + 0.15 * Math.sin(t * (2 + hs(i, 6) * 2) + i)));
                    STARS.forEach(([x, y], i) => {
                        const a = 0.25 + 0.25 * Math.sin(t * 4 + i * 2), L = 14 + 6 * Math.sin(t * 3 + i);
                        g.strokeStyle = `rgba(255,236,200,${a})`; g.lineWidth = 1.5;
                        g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L); g.lineTo(x, y + L); g.stroke();
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { s: 1 + 0.08 * Plate.ease(uu), y: -8 * Plate.ease(uu) + 1.2 * Plate.breath(tt, 3), at: [718, 640] });
            });
        },
    });
})();
