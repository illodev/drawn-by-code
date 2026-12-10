// 052 · «The cloud» (3.3 s). The pink cloud hangs over the empty ballfield and the town across the river;
// he stands far off on the left, tiny, looking at it.
// What moves: the cloud drifts slowly right (a layer slid) and the camera follows it, panning up and
// right a little as it pushes in; the town's lights on the river shimmer (thin rows of the water slid
// a pixel or two in turn, on twos); the stars twinkle. He is too far and small to move.
(() => {
    const ID = '052', [T0, T1] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // a star: a soft point that twinkles (its phase a hash of its index)
    function stars(g, list, tt) {
        g.save(); g.globalCompositeOperation = 'screen';
        list.forEach(([x, y, v], i) => {
            const ph = hash(i, 3), a = (v / 255) * (0.72 + 0.28 * Math.sin(tt * (2.2 + 2.5 * ph) + ph * 40)), r = 0.7 + 0.9 * (v / 255);
            const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
            gr.addColorStop(0, `rgba(240,236,250,${a.toFixed(3)})`); gr.addColorStop(0.35, `rgba(220,215,240,${(a * 0.55).toFixed(3)})`); gr.addColorStop(1, 'rgba(200,200,240,0)');
            g.fillStyle = gr; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
        });
        g.restore();
    }
    const STARS = [[462, 34, 44], [241, 34, 39], [627, 36, 38], [716, 29, 38], [1354, 55, 37]].map(([x, y, v]) => [x, y, v * 3]);
    function ripple(g, x0, x1, y0, y1, h, amp, tt) {
        const n = Math.round(tt * 12);
        for (let y = y0, i = 0; y < y1; y += h, i++) Plate.layer(g, ID, 'bg', { x: amp * (hash(i, n) * 2 - 1), clip: [[x0, y], [x1, y], [x1, y + h], [x0, y + h]] });
    }
    Plate.shot(ID, {
        zmax: 1.1,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), dx = 30 * (t - T0) / (T1 - T0), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.1, e), cx: Plate.lerp(724, 800, e), cy: Plate.lerp(543, 490, e) }, () => {
                Plate.layer(g, ID, 'bg');
                ripple(g, 640, 1448, 488, 552, 3, 1.6, tt);
                Plate.px(g, ID, () => stars(g, STARS, tt));
                Plate.layer(g, ID, 'cloud', { x: dx, y: -0.1 * dx });
            });
        },
    });
})();
