// 007 · «The counter · 1» (29.5–32.17 s). Across the counter, looking down: the clerk's fist
// presses the stamp on the rental card, the other hand holds the card flat; the tapes he chose
// lie by the bag, the coins in the tray.
// What moves: the camera pushes in slowly on the card; the fist (with the stamp, the arm as one
// piece, never bent) leans into the press once, two pixels down and back, on twos; a glint runs
// over the big coin in the tray; dust drifts in the shop's light.
(() => {
    const ID = '007', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function motes(g, t) {
        const s = Plate.twos(t, T0) - T0;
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
    // the 500-yen coin in the tray (read under a grid), and the glint that crosses it
    const COIN = [196, 776, 24], G0 = T0 + 1.3, G1 = T0 + 1.9;
    function glint(g, t) {
        const v = (Plate.twos(t, T0) - G0) / (G1 - G0);
        if (v <= 0 || v >= 1) return;
        const [cx, cy, r] = COIN, x = cx - r + 2 * r * v, y = cy - r * 0.4 + r * 0.8 * v, a = Math.sin(v * Math.PI);
        g.save(); g.globalCompositeOperation = 'screen';
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip();
        const s = g.createRadialGradient(x, y, 0, x, y, 12);
        s.addColorStop(0, `rgba(255,248,220,${0.85 * a})`); s.addColorStop(1, 'rgba(255,230,180,0)');
        g.fillStyle = s; g.fillRect(cx - r, cy - r, 2 * r, 2 * r);
        g.restore();
        g.save(); g.globalCompositeOperation = 'screen'; g.strokeStyle = `rgba(255,250,230,${0.7 * a})`; g.lineWidth = 1.4; g.lineCap = 'round';
        const k = 9 * a;
        g.beginPath(); g.moveTo(x - k, y); g.lineTo(x + k, y); g.moveTo(x, y - k); g.lineTo(x, y + k); g.stroke();
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0);
            const v = (tt - T0 - 0.6) / 0.8, press = v > 0 && v < 1 ? Math.sin(v * Math.PI) : 0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, e), cx: Plate.lerp(724, 700, e), cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => glint(g, t));
                Plate.layer(g, ID, 'fig', { x: 0.6 * press, y: 2.2 * press });
                Plate.px(g, ID, () => motes(g, t));
            });
        },
    });
})();
