// 053 · «The beam» (4.9 s). A column of light comes down out of the night onto the field by the river,
// and sets her down inside it.
// What moves: the beam grows down from the top of the frame over the first second, a bright front on
// its leading edge; she fades in inside it once it has reached the ground (she does not slide: her
// layer carries some of the beam around her outline); motes rise inside the beam; the pool of light
// on the ground breathes; the stars twinkle; the camera pushes in slowly on her.
// Where she stands the beam has a hole (it goes round her by a slit); under it the beam is laid again
// from a little to the left, so the hole never shows while she fades in.
(() => {
    const ID = '053', [T0] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const STARS = [[1194, 121, 187], [1132, 69, 187], [1339, 101, 168], [1244, 283, 165], [35, 293, 156], [1263, 158, 152], [1374, 231, 144], [460, 276, 125], [1192, 335, 120], [484, 372, 109], [357, 123, 98], [9, 331, 120]];
    const HER = [[655, 522], [728, 522], [728, 705], [655, 705]];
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
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            const grow = Plate.ease(s / 1.0), bottom = -40 + 790 * grow, on = Plate.clamp(s / 0.35);
            const her = Plate.ease((s - 1.0) / 0.6);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.08, Plate.ease(u)), cx: 700, cy: 560 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => stars(g, STARS, tt));
                // where the beam has not come yet: the field as it is 300 px to the right (the plate's own
                // painting-in under the beam is a smear of the beam's colours, and the skyline is gone)
                if (grow < 1) Plate.layer(g, ID, 'bg', { x: -320, clip: [[540, Math.max(0, bottom - 70)], [849, Math.max(0, bottom - 70)], [849, 760], [540, 760]] });
                if (grow > 0) {
                    // the beam down to its front, the last 70 px fading out in steps (a soft leading edge)
                    const band = (y0, y1, a) => {
                        if (y1 <= y0) return;
                        const clip = [[0, y0], [1448, y0], [1448, y1], [0, y1]];
                        // under the hole round her: the beam from 60 px to the left (only inside her box)
                        if (y1 > 522) Plate.layer(g, ID, 'beam', { x: 60, alpha: a, clip: HER.map(([x, y]) => [x, Plate.clamp(y, y0, y1)]) });
                        Plate.layer(g, ID, 'beam', { alpha: a, clip });
                    };
                    const top = grow < 1 ? bottom - 70 : 760;
                    band(0, top, on);
                    if (grow < 1) for (let i = 0; i < 14; i++) band(top + i * 5, top + i * 5 + 5, on * (1 - (i + 0.5) / 14));
                }
                // the pool of light and the faint wide glow round it (half of it the plate's, outside the beam's cut)
                // stay dark until the beam lands: laid over both, so no edge shows between them
                const land = Plate.clamp((s - 0.9) / 0.5);
                if (land < 1) Plate.px(g, ID, () => {
                    g.save(); g.translate(692, 712); g.scale(1, 0.1);
                    const d = g.createRadialGradient(0, 0, 0, 0, 0, 420);
                    d.addColorStop(0, `rgba(40,42,60,${(0.6 * (1 - land)).toFixed(3)})`); d.addColorStop(0.7, `rgba(40,42,60,${(0.4 * (1 - land)).toFixed(3)})`); d.addColorStop(1, 'rgba(40,42,60,0)');
                    g.globalCompositeOperation = 'multiply'; g.fillStyle = d; g.beginPath(); g.arc(0, 0, 420, 0, Math.PI * 2); g.fill();
                    g.restore();
                });
                if (her > 0) Plate.layer(g, ID, 'fig', { alpha: her });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // the beam's leading edge while it comes down
                    if (grow < 1 && grow > 0) {
                        const gr = g.createLinearGradient(0, bottom - 90, 0, bottom);
                        gr.addColorStop(0, 'rgba(255,214,150,0)'); gr.addColorStop(0.55, `rgba(255,214,150,${(0.28 * on).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,214,150,0)');
                        g.fillStyle = gr; g.fillRect(560, bottom - 90, 270, 90);
                    }
                    if (grow >= 1) {
                        // the pool of light on the ground breathes
                        const k = 0.5 + 0.5 * Plate.breath(tt, 2.6), land = Plate.clamp((s - 1.0) / 0.4);
                        g.save(); g.translate(692, 707); g.scale(1, 0.14);
                        const gp = g.createRadialGradient(0, 0, 0, 0, 0, 190);
                        gp.addColorStop(0, `rgba(255,205,130,${((0.10 + 0.10 * k) * land).toFixed(3)})`); gp.addColorStop(1, 'rgba(255,205,130,0)');
                        g.fillStyle = gp; g.beginPath(); g.arc(0, 0, 190, 0, Math.PI * 2); g.fill(); g.restore();
                    }
                    // motes rising inside the beam, as far down as it has come
                    for (let i = 0; i < 46; i++) {
                        const sp = 40 + 50 * hash(i, 1), y = 700 - ((tt * sp + hash(i, 2) * 720) % 720);
                        if (y > bottom) continue;
                        const x = 585 + 215 * hash(i, 4) + 6 * Math.sin(tt * 1.3 + i), r = 1.2 + 2.2 * hash(i, 5);
                        const a = on * (0.25 + 0.4 * hash(i, 6)) * (0.6 + 0.4 * Math.sin(tt * 5 + i * 2.1)) * Plate.clamp((700 - y) / 60);
                        const gm = g.createRadialGradient(x, y, 0, x, y, r * 2.5);
                        gm.addColorStop(0, `rgba(255,226,160,${a.toFixed(3)})`); gm.addColorStop(1, 'rgba(255,210,140,0)');
                        g.fillStyle = gm; g.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);
                    }
                    g.restore();
                });
            });
        },
    });
})();
