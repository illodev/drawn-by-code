// 060 · «The pivot» (171.33–173.00 s). Night on the dyke: his stride at the top right of the frame,
// one foot planted, the town's lights across the river. A held pose: he runs on out of the frame.
// What moves: he bobs on twos at a run's pace and drifts right (eased in, 26 px; his shadow under the planted shoe goes with him) as the camera eases
// after him (a small push in and pan right); the pylons' red aviation lamps blink; a few of the
// town's windows twinkle.
(() => {
    const ID = '060', [T0, T1] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const LAMPS = [[513, 110, 0], [570, 282, 0.45]];          // the pylons' red lamps (read under a grid), phase
    const WINDOWS = [[128, 357], [176, 355], [248, 376], [305, 370], [580, 352], [672, 414], [703, 357], [960, 377], [1005, 413], [120, 383]];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tw = Plate.twos(t, 0), e = Plate.ease(u);
            const s = 26 * e * e, b = -4 * Math.abs(Math.sin(Math.PI * 2.9 * tw));
            Plate.cam(g, { z: Plate.lerp(1, 1.05, e), cx: Plate.lerp(724, 770, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'lighter';
                    for (const [x, y, ph] of LAMPS) {
                        const on = ((tw - T0) * 0.9 + ph) % 1 < 0.45 ? 1 : 0.25;
                        const r = g.createRadialGradient(x, y, 0, x, y, 26);
                        r.addColorStop(0, 'rgba(255,90,70,' + 0.75 * on + ')'); r.addColorStop(0.25, 'rgba(255,60,50,' + 0.3 * on + ')'); r.addColorStop(1, 'rgba(255,40,40,0)');
                        g.fillStyle = r; g.fillRect(x - 26, y - 26, 52, 52);
                    }
                    WINDOWS.forEach(([x, y], i) => {     // a window's light breathing, each at its own pace
                        const a = 0.18 * Math.max(0, Math.sin((tw + hash(i) * 5) * (1.3 + hash(i + 9))));
                        const r = g.createRadialGradient(x, y, 0, x, y, 7);
                        r.addColorStop(0, 'rgba(255,220,140,' + a + ')'); r.addColorStop(1, 'rgba(255,200,120,0)');
                        g.fillStyle = r; g.fillRect(x - 7, y - 7, 14, 14);
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'shadow', { x: s });
                Plate.layer(g, ID, 'fig', { x: s, y: b });
            });
        },
    });
})();
