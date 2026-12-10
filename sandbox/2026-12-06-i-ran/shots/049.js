// 049 · «Nobody · 2» (1.6 s). The same place a moment after 048: he drinks from the can.
// What moves: the machine's light flickers as in 048; he breathes, and tips back a fraction of a
// degree as he drinks (the whole figure turned about where he sits: the hand and the can are never
// split from him); the camera goes on pushing in slowly, as 048's did.
(() => {
    const ID = '049', [T0] = Plate.TIMES[ID];
    const hash = (i) => { const s = Math.sin(i * 91.37 + 3.3) * 43758.5453; return s - Math.floor(s); };
    const PANEL = [[566, 78], [1072, 78], [1072, 432], [566, 432]]; // the lit display of cans
    Plate.shot(ID, {
        zmax: 1.03,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.round((tt - T0) * 12), b = Plate.breath(tt, 3.0), e = Plate.ease(u);
            const dip = n === 5 ? 0.18 : n === 12 || n === 13 ? 0.2 : 0.04 * hash(n);
            const tip = -0.0045 * Plate.ease((tt - T0 - 0.2) / 1.0);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.03, e), cx: Plate.lerp(724, 720, e), cy: Plate.lerp(543, 556, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { sy: 1 + 0.0025 * b, r: tip, at: [730, 1086] });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'multiply';
                    g.fillStyle = `rgba(110,112,130,${dip.toFixed(3)})`;
                    g.beginPath(); PANEL.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.fill();
                    g.fillStyle = `rgba(110,112,130,${(dip * 0.3).toFixed(3)})`; g.fillRect(0, 0, 1448, 1086);
                    g.restore();
                });
            });
        },
    });
})();
