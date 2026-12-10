// 055b · «In his eyes» (0.8 s). A second framing of plate 055, very near on his eyes, after the aurora
// has opened: its greens and violets pass over them.
// What moves: soft diagonal bands of green and violet light drift across the frame ('screen', low
// alpha), as the curtains overhead sway; the camera holds very near on his eyes (zoom 2.2) and creeps
// in a touch more; he holds still (eyes wide: no blink).
(() => {
    const ID = '055', KEY = '055b', [T0] = Plate.TIMES[KEY];
    const BANDS = [[0, '120,255,170', 0.16, 0], [1, '190,120,255', 0.13, 260], [2, '110,240,200', 0.10, 520]];
    Plate.shot(ID, {
        key: KEY,
        zmax: 2.3,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            Plate.cam(g, { z: Plate.lerp(2.2, 2.28, Plate.ease(u)), cx: 706, cy: 486 }, () => {
                Plate.layer(g, ID, 'bg', { soft: 5 }); // the town behind him is out of focus (traced sharp, the ridge gets hard pale edges)
                Plate.layer(g, ID, 'fig', { y: -2, s: 1.0024, at: [560, 1086] }); // where 055 left him
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (const [i, rgb, a, off] of BANDS) {
                        // a band along a slant, sliding across the eyes and breathing
                        const x = 330 + off + 260 * s + 40 * Math.sin(s * 3 + i), w = 150 + 40 * i;
                        const k = a * (0.75 + 0.25 * Math.sin(s * 6 + i * 2));
                        g.save(); g.translate(x, 486); g.rotate(0.35);
                        const gr = g.createLinearGradient(-w, 0, w, 0);
                        gr.addColorStop(0, `rgba(${rgb},0)`); gr.addColorStop(0.5, `rgba(${rgb},${k.toFixed(3)})`); gr.addColorStop(1, `rgba(${rgb},0)`);
                        g.fillStyle = gr; g.fillRect(-w, -500, 2 * w, 1000);
                        g.restore();
                    }
                    g.restore();
                });
            });
        },
    });
})();
