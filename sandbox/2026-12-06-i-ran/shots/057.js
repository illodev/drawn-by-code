// 057 · «The aurora» (4.9 s). From the high road over the town: the aurora has opened over the whole sky,
// curtains of green and violet hanging over the hills, the town's lights spread out below.
// What moves: the curtains sway (the sky drawn again in rows four pixels high, each slid sideways by a
// slow wave that runs up the sky, so the folds ripple without tearing; a row's slid-off edge shows the
// plate unslid beneath it); faint vertical rays drift across them ('screen'); the stars and a dozen of
// the town's lights twinkle (positions read under a grid); the camera tilts down a little from the sky
// towards the town as it pushes in.
(() => {
    const ID = '057', [T0] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const STARS = [[653, 83, 185], [1282, 108, 181], [739, 479, 180], [153, 31, 180], [1113, 102, 178], [1223, 91, 176], [905, 471, 173], [803, 457, 172], [523, 282, 170], [1186, 324, 167], [343, 490, 166], [722, 538, 162]];
    const LIGHTS = [[211, 806], [984, 801], [1128, 801], [340, 765], [148, 805], [118, 781], [833, 770], [279, 785], [1254, 823], [1387, 818], [1211, 850], [31, 866]];
    // the rays: [x, width, rgb, alpha, drift px/s]
    const RAYS = [[120, 10, '120,255,180', 0.06, 9], [300, 14, '190,120,255', 0.05, -7], [560, 8, '120,255,190', 0.07, 6], [760, 12, '200,130,255', 0.05, 8], [905, 9, '120,255,180', 0.06, -6], [1120, 14, '120,240,200', 0.05, 7], [1330, 10, '200,120,240', 0.05, -8]];
    const glow = (g, x, y, r, rgb, a) => {
        const gr = g.createRadialGradient(x, y, 0, x, y, r);
        gr.addColorStop(0, `rgba(${rgb},${a.toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
        g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
    };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: 724, cy: Plate.lerp(543, 575, e) }, () => {
                Plate.layer(g, ID, 'bg');
                // the sky in rows, swaying (the hills' foot, the road and the town stay put)
                for (let y = 0; y < 680; y += 4) {
                    const fade = Plate.clamp((660 - y) / 80);
                    const off = fade * (3.2 * Math.sin(y / 95 - s * 0.9) + 1.6 * Math.sin(y / 41 + s * 1.4));
                    Plate.layer(g, ID, 'bg', { x: off, clip: [[0, y], [1448, y], [1448, y + 4], [0, y + 4]] });
                }
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    RAYS.forEach(([x0, w, rgb, a, v], i) => {
                        const x = x0 + v * s, k = a * (0.6 + 0.4 * Math.sin(s * 1.1 + i * 1.9));
                        const gr = g.createLinearGradient(0, 40, 0, 660);
                        gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.45, `rgba(${rgb},${k.toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
                        g.fillStyle = gr; g.fillRect(x - w / 2, 40, w, 620);
                    });
                    STARS.forEach(([x, y, v], i) => glow(g, x, y, 1.6 + 1.6 * v / 255, '240,236,250', (v / 255) * (0.55 + 0.3 * Math.sin(tt * (2.2 + 2.5 * hash(i, 5)) + 30 * hash(i, 6)))));
                    LIGHTS.forEach(([x, y], i) => {
                        const a = 0.35 * Math.max(0, Math.sin(tt * (2 + 4 * hash(i)) + 20 * hash(i, 1)));
                        if (a > 0.01) glow(g, x, y, 3.2, '255,226,160', a);
                    });
                    g.restore();
                });
            });
        },
    });
})();
