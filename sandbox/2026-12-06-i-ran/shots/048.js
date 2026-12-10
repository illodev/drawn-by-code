// 048 · «Nobody · 1» (1.7 s). Night by the river: he sits on the ground against a lit vending machine,
// one arm on his knee, the tape in his hand.
// What moves: the machine's light flickers (a fluorescent tube: a slight unsteady hum and, now and
// then, a dip of a drawing or two, which touches the whole frame a little since the machine lights
// him); he breathes (his figure stretched a pixel or so from the ground up, so the hand and the shoe
// on the ground stay put); the camera pushes in slowly and tilts up a little, so that his head ends
// where it sits in 049's first frame, as near as the two stills allow (the next shot, the same place a
// moment later; his head is smaller there, and the plate cannot go lower than its edge).
(() => {
    const ID = '048', [T0] = Plate.TIMES[ID];
    const hash = (i) => { const s = Math.sin(i * 91.37 + 7.1) * 43758.5453; return s - Math.floor(s); };
    const PANEL = [[568, 30], [1104, 30], [1104, 370], [568, 370]]; // the lit display of cans
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), n = Math.round((tt - T0) * 12), b = Plate.breath(tt, 3.0), e = Plate.ease(u);
            // the tube: a hum, and a dip on drawings 7-8 and 15
            const dip = n === 7 || n === 8 ? 0.22 : n === 15 ? 0.14 : 0.04 * hash(n);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: Plate.lerp(724, 758, e), cy: Plate.lerp(543, 517, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { sy: 1 + 0.0028 * b, at: [760, 1040] });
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
