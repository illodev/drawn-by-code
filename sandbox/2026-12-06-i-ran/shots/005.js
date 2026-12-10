// 005 · «The video shop» (24–27 s). Riku from behind at the shelves of tapes, a hand up on a spine,
// the other on his hip; the old TV over the window, the calico cat on the sill outside the dusk.
// What moves: the camera slides slowly right along the shelves (the way he looks) with a slight
// push in; he breathes (his whole figure, on twos) and his head tips a little towards the tape he
// is reading; the TV's screen flickers faintly (code over the plate).
(() => {
    const ID = '005', [T0] = Plate.TIMES[ID];
    const SCREEN = [[78, 40], [276, 40], [276, 168], [78, 168]]; // the TV's glass, read under a grid
    function tv(g, t) {
        const f = Plate.twos(t, T0) * 12, n = Math.sin(f * 1.7) * 0.5 + Math.sin(f * 4.3 + 1) * 0.5; // -1 → 1, on twos
        g.save();
        g.beginPath(); SCREEN.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.clip();
        g.globalCompositeOperation = 'screen';
        g.fillStyle = `rgba(150,190,230,${0.05 + 0.04 * n})`; g.fillRect(70, 35, 215, 140);
        g.globalCompositeOperation = 'multiply'; // a soft roll bar drifting down the glass
        const y = 40 + ((Plate.twos(t, T0) - T0) * 50) % 140, bar = g.createLinearGradient(0, y - 18, 0, y + 18);
        bar.addColorStop(0, 'rgba(255,255,255,0)'); bar.addColorStop(0.5, 'rgba(205,215,230,0.6)'); bar.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = bar; g.fillRect(70, y - 18, 215, 36);
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0), b = Plate.breath(tt, 2.8);
            const tip = 0.014 * Plate.ease((tt - T0 - 0.8) / 1.2);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 768, e), cy: Plate.lerp(543, 530, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'labels');   // the shelf labels, traced at 2× so no character drops
                Plate.px(g, ID, () => tv(g, t));
                Plate.layer(g, ID, 'fig', { y: 1.4 * b });
                Plate.layer(g, ID, 'head', { y: 1.4 * b, r: tip, at: [830, 512] });
            });
        },
    });
})();
