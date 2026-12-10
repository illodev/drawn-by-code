// 004 · «The avenue lights up» (18.5–24 s). The covered shopping arcade at dusk, its banners and
// glass roof, a few people far down it, the striped cat sitting in the middle with its back to us.
// What moves: the camera pushes in slowly down the arcade towards its far end; the arcade's globe
// lamps come on one after another, the near pairs first and then down the arcade towards the
// light (warm glows in code over the plate, each with a stutter as it catches); the cat's tail
// flicks twice (a part split at the body's outline, turned a few degrees about its root, on twos)
// and the cat breathes.
(() => {
    const ID = '004', [T0] = Plate.TIMES[ID];
    // the globe lamps, read under a grid: [x, y, radius] in the still's pixels, in the order they come on
    const LAMPS = [
        [355, 103, 27], [421, 103, 27], [1180, 103, 27], [1265, 103, 27],
        [541, 382, 13], [572, 382, 12], [916, 382, 12],
        [868, 430, 10], [611, 440, 9],
        [840, 463, 9], [859, 463, 9], [616, 465, 8],
        [818, 484, 7], [628, 482, 7],
        [801, 503, 6], [636, 498, 6],
        [788, 517, 5], [643, 515, 5], [778, 528, 4],
    ];
    const ON0 = T0 + 0.7, STEP = 0.17; // the first lamp, and the time between one and the next
    function lamps(g, t) {
        const tt = Plate.twos(t, T0);
        g.save();
        g.globalCompositeOperation = 'screen';
        LAMPS.forEach(([x, y, r], i) => {
            const on = ON0 + i * STEP + (i > 3 ? 0.25 : 0), v = tt - on;
            if (v < 0) return;
            // it catches with a stutter (on, off, on) and then warms up to full
            const stutter = v < 1 / 12 ? 0.6 : v < 2 / 12 ? 0.1 : 1;
            const k = stutter * (0.55 + 0.45 * Plate.ease(v / 0.6));
            const halo = g.createRadialGradient(x, y, r * 0.3, x, y, r * 3.2);
            halo.addColorStop(0, `rgba(255,214,150,${0.55 * k})`);
            halo.addColorStop(0.35, `rgba(255,180,110,${0.22 * k})`);
            halo.addColorStop(1, 'rgba(255,160,90,0)');
            g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 3.2, 0, Math.PI * 2); g.fill();
            const globe = g.createRadialGradient(x - r * 0.15, y - r * 0.1, 0, x, y, r * 0.95);
            globe.addColorStop(0, `rgba(255,246,215,${0.9 * k})`);
            globe.addColorStop(0.7, `rgba(255,214,160,${0.5 * k})`);
            globe.addColorStop(1, 'rgba(255,190,130,0)');
            g.fillStyle = globe; g.beginPath(); g.arc(x, y, r * 0.95, 0, Math.PI * 2); g.fill();
        });
        g.restore();
    }
    // the tail's flick: up and back, twice
    const flick = (tt) => {
        let a = 0;
        for (const at of [T0 + 1.6, T0 + 3.4]) { const v = (tt - at) / 0.9; if (v > 0 && v < 1) a += Math.sin(v * Math.PI) * (v < 0.5 ? 1 : 0.8); }
        return a;
    };
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0), b = Plate.breath(tt, 2.6);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.065, e), cx: Plate.lerp(724, 722, e), cy: Plate.lerp(543, 575, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => lamps(g, t));
                const body = { sy: 1 + 0.006 * b, at: [730, 950] }; // breath: the body swells from where it sits
                Plate.layer(g, ID, 'fig', body);
                Plate.layer(g, ID, 'tail', { r: -0.15 * flick(tt), at: [760, 944] });
            });
        },
    });
})();
