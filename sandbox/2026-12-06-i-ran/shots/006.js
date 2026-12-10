// 006 · «His finger on the spines» (27–29.5 s). A close shot: his arm reaches up into the shelf of
// SF tapes, thumb and finger closing on the spine of «Aurora».
// What moves: the camera pushes in on the hand and the tape it has chosen; the arm settles a
// pixel or two as he takes hold (the whole arm and hand as one, on twos: the hand is the still's,
// never bent); dust drifts slowly in the shop's light (soft motes in code over the plate).
(() => {
    const ID = '006', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    function motes(g, t) {
        const s = Plate.twos(t, T0) - T0;
        g.save(); g.globalCompositeOperation = 'screen';
        for (let i = 0; i < 26; i++) {
            const x = (hash(i) * 1448 + s * (6 + 10 * hash(i + 9))) % 1448;
            const y = (hash(i + 3) * 1086 - s * (4 + 8 * hash(i + 5)) + 1086) % 1086 + 6 * Math.sin(s * 1.3 + i);
            const r = 1.5 + 3.5 * hash(i + 7), a = 0.10 + 0.18 * hash(i + 11);
            const m = g.createRadialGradient(x, y, 0, x, y, r);
            m.addColorStop(0, `rgba(255,228,180,${a})`); m.addColorStop(1, 'rgba(255,220,170,0)');
            g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        }
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0);
            const take = Plate.ease((tt - T0 - 0.7) / 0.6); // he takes hold: the arm draws back a touch
            Plate.cam(g, { z: Plate.lerp(1.0, 1.075, e), cx: Plate.lerp(724, 640, e), cy: Plate.lerp(543, 500, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: 1.5 * take, y: 2 * take + 0.8 * Plate.breath(tt, 2.4) });
                Plate.px(g, ID, () => motes(g, t));
            });
        },
    });
})();
