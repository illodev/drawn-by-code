// 081 · «The beam». The column of light comes down out of the cloud and reaches the ground, the
// two of them tiny at its foot. What moves: the beam comes down from the cloud over the first second
// (the layer revealed from the top, a bright front leading it; the two in front of it, dim until it lands), the pool of light spreads on the
// ground as it lands; motes drift down inside it (in code); the camera tilts down with it.
(() => {
    const ID = '081', [T0] = Plate.TIMES[ID];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const TOP = 250, FOOT = 910;
    const BODIES = [
        [[704,842],[710,840],[718,842],[718,848],[716,851],[716,858],[717,867],[719,874],[723,880],[722,884],[718,880],[717,876],[715,900],[714,911],[720,914],[719,917],[702,917],[704,905],[704,880],[702,876],[704,858],[705,851],[703,846]],
        [[738,845],[744,844],[748,848],[750,855],[752,866],[751,878],[752,890],[749,892],[747,898],[748,911],[749,916],[734,916],[737,910],[737,895],[733,892],[734,880],[732,875],[734,865],[735,855],[736,849]],
    ];
    Plate.shot(ID, {
        zmax: 1.12,
        draw(g, t, u) {
            const s = t - T0, land = Plate.clamp(s / 1.0), yb = TOP + (FOOT - TOP) * (land * land * (1.6 - 0.6 * land));
            const pool = Plate.clamp((s - 0.85) / 0.4);
            Plate.cam(g, { z: Plate.lerp(1.12, 1.05, Plate.ease(s / 1.6)), cx: 740, cy: Plate.lerp(380, 560, Plate.ease(s / 1.3)) }, () => {
                Plate.layer(g, ID, 'bg');
                // behind the beam the background is painted in from the beam's own glow: until the beam comes
                // down, that sky (and the ground at its foot) takes the plate's from either side of the column
                Plate.px(g, ID, () => {
                    const col = (x, y) => Plate.colour(ID, 'bg', x, y).match(/\d+/g).map(Number);
                    const mix = (a, b) => `rgb(${a.map((v, i) => Math.round((v + b[i]) / 2)).join(',')})`;
                    const gr = g.createLinearGradient(0, 240, 0, 790);
                    for (const y of [240, 420, 600, 700, 760, 790]) gr.addColorStop((y - 240) / 550, mix(col(530, y), col(950, y)));
                    g.save(); g.fillStyle = gr; g.filter = 'blur(10px)';
                    // (in three widths, so its sides fade into the glow either side instead of ending in a line)
                    for (const [w, a] of [[60, 0.3], [30, 0.45], [0, 1]]) { g.globalAlpha = a * (1 - pool); g.fillRect(615 - w, 240, 250 + 2 * w, 560); }
                    g.globalAlpha = 1 - pool;
                    // the ground at its foot, only over the beam's own cut, from just outside it
                    const gg = g.createLinearGradient(0, 780, 0, 915);
                    gg.addColorStop(0, mix(col(530, 780), col(950, 780)));
                    for (const y of [815, 840, 865, 890, 915]) gg.addColorStop((y - 780) / 135, mix(col(610, y), col(870, y)));
                    g.fillStyle = gg;
                    for (const [w, a] of [[24, 0.35], [10, 0.6], [0, 1]]) { g.globalAlpha = a * (1 - pool); g.fillRect(668 - w, 780, 144 + 2 * w, 135); }
                    g.restore();
                });
                if (pool > 0) Plate.layer(g, ID, 'pool', { soft: 3, alpha: pool, sx: Plate.lerp(0.4, 1, Math.sqrt(pool)), at: [735, 915] });
                Plate.layer(g, ID, 'beam', { clip: [[600, 0], [880, 0], [880, yb], [600, yb]] });
                // the two, lit once the light reaches them (under the beam's glow, which falls on them too)
                // drawn a pixel and a half out in four directions first, so its own rim covers the seam of its hole
                const lit = `brightness(${(0.62 + 0.38 * pool).toFixed(3)})`;
                // until the light lands, only the two themselves (their outline read off a grid), not the lit air round them
                // (the lit air round them comes in with the pool, above their feet, so its edge never sits on the ground)
                if (pool > 0) {
                    const AIR = [[690, 820], [770, 820], [770, 910], [690, 910]];
                    for (const [dx, dy] of [[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]]) Plate.layer(g, ID, 'pair', { x: dx, y: dy, filter: lit, alpha: pool, clip: AIR });
                    Plate.layer(g, ID, 'pair', { filter: lit, alpha: pool, clip: AIR });
                }
                // the lit ground at their feet, painted from the pool either side of them
                if (pool > 0) Plate.px(g, ID, () => {
                    const c = (x, y) => Plate.colour(ID, 'pool', x, y).match(/\d+/g).map(Number);
                    const gr = g.createLinearGradient(0, 906, 0, 926);
                    for (const y of [906, 914, 920, 926]) {
                        const a = c(688, y), b = c(768, y);
                        gr.addColorStop((y - 906) / 20, `rgb(${a.map((v, i) => Math.round((v + b[i]) / 2)).join(',')})`);
                    }
                    g.save(); g.globalAlpha = pool; g.filter = 'blur(2px)'; g.fillStyle = gr; g.fillRect(694, 906, 70, 20); g.restore();
                });
                for (const P of BODIES) Plate.layer(g, ID, 'pair', { clip: P, filter: lit });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // the beam's glow on the air either side of it
                    const h = g.createLinearGradient(630, 0, 850, 0);
                    h.addColorStop(0, 'rgba(255,215,170,0)'); h.addColorStop(0.5, 'rgba(255,215,170,0.28)'); h.addColorStop(1, 'rgba(255,215,170,0)');
                    g.fillStyle = h; g.fillRect(630, 236, 220, yb - 236);
                    g.globalCompositeOperation = 'lighter';
                    // the front of the light as it comes down
                    if (land < 1) {
                        const r = g.createRadialGradient(740, yb, 2, 740, yb, 55);
                        r.addColorStop(0, 'rgba(255,190,120,0.45)'); r.addColorStop(1, 'rgba(255,180,110,0)');
                        g.fillStyle = r; g.fillRect(680, yb - 55, 120, 110);
                    }
                    // motes falling slowly inside the lit column, on twos
                    const tt = Plate.twos(t, T0) - T0;
                    for (let i = 0; i < 34; i++) {
                        const x = 690 + 100 * hash(i), y = TOP + ((hash(i + 50) * 660 + tt * (30 + 40 * hash(i + 9))) % 660);
                        if (y > yb) continue;
                        const a = 0.3 + 0.4 * hash(i * 7 + Math.floor(tt * 6)), rr = 0.6 + 0.8 * hash(i + 3);
                        const m = g.createRadialGradient(x, y, 0, x, y, rr * 3);
                        m.addColorStop(0, `rgba(255,240,200,${a})`); m.addColorStop(1, 'rgba(255,230,180,0)');
                        g.fillStyle = m; g.fillRect(x - rr * 3, y - rr * 3, rr * 6, rr * 6);
                    }
                    g.restore();
                });
            });
        },
    });
})();
