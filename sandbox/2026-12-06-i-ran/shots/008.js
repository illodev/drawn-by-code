// 008 · «The counter · 2» (32.17–34.5 s). The same counter a moment later: the clerk's hand lies flat
// on the wrapped tape, the other at the edge of the frame; the stamp is back on its pad, the card
// stamped.
// What moves: the camera drifts slowly down and in, from the package to the stamped card; dust
// drifts in the shop's light. The hands are held: the model's cut misses them, and a hand is never
// cut through or redrawn.
(() => {
    const ID = '008', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function motes(g, t) {
        const s = Plate.twos(t, T0) - T0 + 2.7; // the same air as 007, a moment later
        g.save(); g.globalCompositeOperation = 'screen';
        for (let i = 0; i < 22; i++) {
            const x = (hash(i + 40) * 1448 + s * (6 + 10 * hash(i + 9))) % 1448;
            const y = (hash(i + 43) * 1086 - s * (4 + 8 * hash(i + 5)) + 1086) % 1086 + 6 * Math.sin(s * 1.3 + i);
            const r = 1.5 + 3.5 * hash(i + 7), a = 0.08 + 0.16 * hash(i + 11);
            const m = g.createRadialGradient(x, y, 0, x, y, r);
            m.addColorStop(0, `rgba(255,228,180,${a})`); m.addColorStop(1, 'rgba(255,220,170,0)');
            g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        }
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 760, e), cy: Plate.lerp(543, 590, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => motes(g, t));
            });
        },
    });
})();
