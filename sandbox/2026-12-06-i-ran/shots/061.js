// 061 · «Under the aurora» (173.00–176.29 s). The aurora's curtains over the town; on the dyke path a
// tiny figure, him, walking to the right with a bag.
// What moves: the camera tilts up a little and pushes in (1.00 → 1.05) towards the sky; the curtains
// sway (the sky redrawn in thin bands, each slid a few pixels on a slow wave that dies out above the
// roofs) and thin rays shimmer down them in code (the still's striations, which the trace smooths); he walks on twos (a 1.5 px bob at 1.9 steps a
// second) and moves 14 px to the right with his shadow.
(() => {
    const ID = '061', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // the curtains, read on the still: [x0, x1, top, bottom, colour of their lower part]
    const CURTAINS = [[486, 812, 0, 194, '255,150,220'], [851, 921, 47, 334, '255,120,200'], [393, 463, 93, 497, '255,120,200'],
        [1014, 1123, 124, 420, '255,120,200'], [1123, 1232, 248, 466, '255,120,200'], [610, 704, 357, 560, '255,120,200'],
        [735, 820, 435, 605, '255,120,200'], [100, 460, 280, 390, '130,255,210']];
    const sway = (y, ts) => 3.5 * Math.min(1, Math.max(0, (510 - y) / 150)) * Math.sin(ts * 1.1 + y * 0.012) + 1.2 * Math.min(1, Math.max(0, (510 - y) / 150)) * Math.sin(ts * 0.7 - y * 0.03);
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), e = Plate.ease(u), ts = tw - T0;
            const walk = 14 * u, b = -1.5 * Math.abs(Math.sin(Math.PI * 1.9 * tw));
            Plate.cam(g, { z: Plate.lerp(1, 1.05, e), cx: Plate.lerp(724, 745, e), cy: Plate.lerp(543, 505, e) }, () => {
                Plate.layer(g, ID, 'bg');
                // the sway: the sky (the bg) in bands (overlapping by a pixel) each slid on a slow wave
                // (the bg drawn whole above)
                for (let y = 0; y < 520; y += 10) {
                    Plate.layer(g, ID, 'bg', { x: sway(y + 5, ts), clip: [[0, y - 1], [1448, y - 1], [1448, y + 11], [0, y + 11]] });
                }
                // the rays: thin vertical streaks down each curtain (the still's striations, which the trace
                // smooths away), shimmering slowly, green above and the curtain's own colour below
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    CURTAINS.forEach(([x0, x1, y0, y1, low], ci) => {
                        const n = Math.round((x1 - x0) / 7);
                        for (let i = 0; i < n; i++) {
                            const h = hash(ci * 97 + i), x = x0 + (x1 - x0) * hash(ci * 31 + i * 3) + sway((y0 + y1) / 2, ts);
                            const top = y0 + (y1 - y0) * 0.35 * hash(i + ci * 7), a = (0.04 + 0.06 * h) * (0.55 + 0.45 * Math.sin(ts * (1.2 + h) + h * 9));
                            const gr = g.createLinearGradient(0, top, 0, y1);
                            gr.addColorStop(0, 'rgba(130,255,210,0)'); gr.addColorStop(0.55, 'rgba(130,255,210,' + a.toFixed(3) + ')');
                            gr.addColorStop(0.9, 'rgba(' + low + ',' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(' + low + ',0)');
                            g.fillStyle = gr; g.fillRect(x, top, 1 + 2 * hash(i + 50), y1 - top);
                        }
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'shadow', { x: walk });
                Plate.layer(g, ID, 'fig', { x: walk, y: b });
            });
        },
    });
})();
