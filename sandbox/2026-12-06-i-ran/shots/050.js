// 050 · «The bank» (1.6 s). The towpath along the river at night, empty, street lamps down the bank.
// What moves: the lamps' reflections on the river shimmer (thin rows of the water slid a pixel or two
// left and right in turn, on twos); the stars twinkle (the trace drops them as specks: they are put
// back in code where the still has them); the lamps' glints are drawn as light over the trace's
// blobs; the camera pushes in slowly down the road.
(() => {
    const ID = '050', [T0] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const STARS = [[870, 23, 183], [442, 210, 178], [1147, 210, 178], [402, 156, 176], [233, 213, 176], [92, 81, 174], [55, 33, 169], [632, 278, 166], [1249, 168, 166], [1120, 298, 165], [108, 152, 163], [1077, 187, 155]];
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
    // water: rows of the plate slid sideways a little, each its own way, changing on twos
    function ripple(g, x0, x1, y0, y1, h, amp, tt) {
        const n = Math.round(tt * 12);
        for (let y = y0, i = 0; y < y1; y += h, i++) {
            const off = amp * (hash(i, n) * 2 - 1);
            Plate.layer(g, ID, 'bg', { x: off, clip: [[x0, y], [x1, y], [x1, y + h], [x0, y + h]] });
        }
    }
    // the street lamps' glints: the trace turns a cross-filter star into a lumpy blob, so each is drawn
    // again over it as light (a soft glow and four thin rays), breathing very slightly with the mains
    const LAMPS = [[880, 385, 1], [838, 481, 0.55], [1258, 572, 0.6], [822, 511, 0.35]];
    function glints(g, tt) {
        g.save(); g.globalCompositeOperation = 'screen';
        LAMPS.forEach(([x, y, k], i) => {
            const f = k * (0.94 + 0.06 * Math.sin(tt * 9 + i * 2));
            const gr = g.createRadialGradient(x, y, 0, x, y, 22 * k + 5);
            gr.addColorStop(0, `rgba(255,248,215,${(0.95 * f).toFixed(3)})`); gr.addColorStop(0.18, `rgba(255,236,190,${(0.3 * f).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,220,170,0)');
            g.fillStyle = gr; g.beginPath(); g.arc(x, y, 22 * k + 5, 0, Math.PI * 2); g.fill();
            for (const a of [0.35, 0.35 + Math.PI / 2]) {
                const L = 34 * k + 8, dx = Math.cos(a) * L, dy = Math.sin(a) * L;
                const lg = g.createLinearGradient(x - dx, y - dy, x + dx, y + dy);
                lg.addColorStop(0, 'rgba(255,240,200,0)'); lg.addColorStop(0.5, `rgba(255,244,210,${(0.7 * f).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,240,200,0)');
                g.strokeStyle = lg; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - dx, y - dy); g.lineTo(x + dx, y + dy); g.stroke();
            }
        });
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.045,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 790, e), cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'wires');
                ripple(g, 0, 500, 600, 790, 3, 1.8, tt);
                Plate.px(g, ID, () => { stars(g, STARS, tt); glints(g, tt); });
            });
        },
    });
})();
