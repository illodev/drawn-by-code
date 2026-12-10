// 028 · «The aisle» (93.92–97.17 s). Inside the store, Riku comes down the aisle towards us between the
// snack shelves and the magazine rack, the bag under his arm, headphones round his neck.
// What moves: a held pose: his figure bobs on twos at the pace of a walk (1.9 steps a second, 2.5
// pixels) and grows 4 % about his feet as he comes nearer; he blinks once; the camera holds still but
// for a slight push in; the ceiling's fluorescent tubes hum (their glow breathes a little).
(() => {
    const ID = '028', [T0] = Plate.TIMES[ID];
    const FEET = [812, 1030];
    // the eyes' openings, read under a grid
    const EYES = [
        [[789, 503], [795, 498], [803, 498], [806, 503], [805, 512], [798, 515], [791, 512]],
        [[817, 503], [823, 499], [830, 500], [833, 505], [831, 513], [824, 515], [818, 511]],
    ];
    const TUBES = [[[0, 105], [305, 300]], [[770, 10], [705, 320]]];
    // the kit's blink by drawing number (Plate.blink loses its shut drawing to float rounding: u lands a
    // hair under 1/3 on the second drawing): half, shut, half
    const blink = (t, at) => { const n = Math.floor((t - at) * 12 + 1e-6); return n === 0 ? 0.55 : n === 1 ? 1 : n === 2 ? 0.5 : 0; };
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), w = tt - T0, ph = Math.PI * 1.9 * w;
            const me = { y: -2.5 * Math.abs(Math.sin(ph)), s: 1 + 0.04 * (w / 3.25), at: FEET };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.03, Plate.ease(u)), cx: 760, cy: 560 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    g.lineCap = 'round';
                    const a = 0.10 + 0.04 * Math.sin(w * 31) * Math.sin(w * 7.3);
                    for (const [[x0, y0], [x1, y1]] of TUBES) {
                        g.strokeStyle = `rgba(255,240,200,${a})`; g.lineWidth = 26;
                        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', me);
                Plate.layer(g, ID, 'head', me); // his head, split off only to be traced finer: it moves with him
                const k = blink(t, T0 + 1.5), skin = Plate.colour(ID, 'head', 811, 522);
                Plate.on(g, ID, 'fig', me, () => { for (const eye of EYES) Plate.lid(g, { eye, k, skin, ink: '#2a211f' }); });
            });
        },
    });
})();
