// 095 · «Through the aurora» (255.33–258.67 s). On the cloud tops under the aurora the two walk
// towards us hand in hand, rings of light under their steps.
// A held pose: the pair, one layer, bobs on twos at a walk's pace (1.9 steps a second) and comes a
// little nearer (grows 2.5 % about their feet) while the camera pushes in; the aurora's curtains
// sway (the sky above the clouds drawn again in thin vertical strips, each slid a few pixels by a
// slow travelling wave); at each step a ring of light opens under the foot that lands, his and
// hers in turn (the still's rings, read under a grid: centre, size, flattening).
(() => {
    const ID = '095', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ring = (g, x, y, rx, ry, a) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        for (const [w, k] of [[16, 0.06], [8, 0.14], [3.5, 0.36], [1.4, 0.8]]) { g.lineWidth = w; g.strokeStyle = `rgba(255,226,214,${a * k})`; g.stroke(); }
    };
    const RINGS = [[840, 872, 172, 44], [470, 1050, 330, 76]], STEP = 1 / 1.9;
    // where the aurora's band ends above the clouds, by x (read under a grid)
    const bottom = (x) => (x < 1080 ? 405 : x < 1240 ? 462 : 368);
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0), s = t - T0;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.05, Plate.ease(u)), cx: 724, cy: Plate.lerp(543, 530, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                // the curtains: the sky above the clouds drawn again in strips 24 pixels wide, each slid a few
                // pixels by a slow travelling wave
                for (let x = 0; x < 1448; x += 24) {
                    const dx = 4 * Math.sin(Math.PI * 2 * (x / 760 - s / 3.4)) + 1.2 * Math.sin(Math.PI * 2 * (x / 230 + s / 2.1));
                    const y1 = bottom(x + 12);
                    Plate.layer(g, ID, 'bg', { x: dx, clip: [[x, 0], [x + 24, 0], [x + 24, y1], [x, y1]] });
                }
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = -2; i < 9; i++) {
                        const born = T0 + i * STEP, v = (tt - born) / 1.2;
                        if (v < 0 || v > 1) continue;
                        const [x, y, rx, ry] = RINGS[((i % 2) + 2) % 2], sc = 0.4 + 0.75 * Math.sqrt(v);
                        ring(g, x, y, rx * sc, ry * sc, (v < 0.12 ? v / 0.12 : 1 - (v - 0.12) / 0.88) * 0.6);
                    }
                    g.restore();
                });
                const walk = { s: 1 + 0.025 * Plate.ease(uu), y: bob, at: [690, 1086] };
                // (the two faces are layers of their own only for their finer trace: they go with the pair)
                for (const name of ['fig', 'faceA', 'faceR']) Plate.layer(g, ID, name, walk);
            });
        },
    });
})();
