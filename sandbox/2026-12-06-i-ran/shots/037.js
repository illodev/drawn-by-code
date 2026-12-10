// 037 · «The slip». A low shot along the shop's floor: the magazine he was holding falls and
// lands open by his feet; his feet stand behind it, still.
// What moves: the magazine drops in from above in three drawings (36, 18 and 5 pixels high) and
// lies still; on the landing a few specks of dust skip away along the floor and fade; the camera,
// at floor level, settles in a little (a push in of 4 %). His legs are drawn over the magazine (the
// right shoe's toe is on the page).
(() => {
    const ID = '037', [T0] = Plate.TIMES[ID];
    const DROP = [-36, -18, -5]; // the magazine's height in its first three drawings, then 0
    const LAND = T0 + DROP.length / 12;
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.floor((tt - T0) * 12 + 1e-6);
            const dy = n < DROP.length ? DROP[n] : 0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, Plate.ease(u)), cx: 724, cy: Plate.lerp(543, 556, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'mag', { y: dy });
                Plate.layer(g, ID, 'fig'); // his feet: the right shoe's toe is over the page
                // the dust it raises on landing: specks skipping out along the floor from under its edge
                const s = Plate.twos(t, LAND) - LAND;
                if (s >= 0 && s < 0.7) Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 16; i++) {
                        const side = i % 2 ? 1 : -1, x0 = i % 2 ? 1090 : 760 + 120 * hash(i, 1), y0 = i % 2 ? 650 : 520 + 60 * hash(i, 1);
                        const sp = 60 + 120 * hash(i, 2), x = x0 + side * sp * s, y = y0 + 16 * s - 26 * Math.sin(Math.min(1, s / 0.5) * Math.PI) * hash(i, 3);
                        const a = 0.35 * (1 - s / 0.7), r = 1.5 + 2.5 * hash(i, 4);
                        g.fillStyle = 'rgba(230,220,196,' + a.toFixed(3) + ')';
                        g.beginPath(); g.arc(x, y, r, 0, 2 * Math.PI); g.fill();
                    }
                    g.restore();
                });
            });
        },
    });
})();
