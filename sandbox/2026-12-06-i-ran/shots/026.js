// 026 · «The convenience store» (87.38–90.67 s). Night; Riku walks away from us down the narrow street
// towards the lit store at its end.
// What moves: a held pose: his figure bobs on twos at the pace of a walk (1.9 steps a second, 2.5
// pixels, and a pixel from side to side with each step) while the camera follows him: the street comes
// towards us (the background grows about its vanishing point, 6 %) and he stays the same size. Two
// street lamps glow and one of them buzzes now and then.
(() => {
    const ID = '026', [T0] = Plate.TIMES[ID];
    const VP = [760, 560]; // the street's vanishing point (the store's doors)
    const LAMPS = [[510, 330, 34], [640, 466, 20]];
    const hash = (n) => { const s = Math.sin(n * 91.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.03,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), w = tt - T0, ph = Math.PI * 1.9 * w;
            const bob = -2.5 * Math.abs(Math.sin(ph)), sway = 1.0 * Math.sin(ph);
            const grow = { s: 1 + 0.06 * (t - T0) / 3.29, at: VP };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.025, Plate.ease(u)), cx: 780, cy: 600 }, () => {
                Plate.layer(g, ID, 'bg', grow);
                Plate.on(g, ID, 'bg', grow, () => {
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    LAMPS.forEach(([x, y, r], i) => {
                        const dip = i === 0 && hash(Math.floor(w * 12)) < 0.15 ? 0.3 : 1;
                        const h = g.createRadialGradient(x, y, 2, x, y, r);
                        h.addColorStop(0, `rgba(255,210,150,${0.35 * dip})`); h.addColorStop(1, 'rgba(255,190,120,0)');
                        g.fillStyle = h; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: sway, y: bob });
            });
        },
    });
})();
