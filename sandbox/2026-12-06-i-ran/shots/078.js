// 078 · «The rooftop». A wide: dawn over the town, the two sitting small at the parapet.
// What moves: a slow push in towards them; the sky lightens over the shot (a warm 'screen' wash that
// grows up from the horizon); the towel on the line stirs (turned a little about the pipe, on twos).
(() => {
    const ID = '078', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 680, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                const sway = 0.012 * Math.sin((tt - T0) * 2.1) + 0.006 * Math.sin((tt - T0) * 5.3 + 1);
                Plate.layer(g, ID, 'towel', { r: sway, at: [1167, 360] });
                Plate.px(g, ID, () => {
                    // first light: from the horizon up, warmer and higher as the shot goes
                    const top = 420 - 380 * u, a = 0.05 + 0.25 * u;
                    const r = g.createLinearGradient(0, 540, 0, top), k = 110 / (540 - top);
                    r.addColorStop(0, 'rgba(255,170,120,0)');
                    r.addColorStop(k, `rgba(255,170,120,${a})`);
                    r.addColorStop(k + (1 - k) * 0.45, `rgba(250,150,140,${a * 0.5})`);
                    r.addColorStop(1, 'rgba(240,140,160,0)');
                    g.save(); g.globalCompositeOperation = 'screen';
                    g.fillStyle = r; g.fillRect(0, top, 1448, 540 - top);
                    g.restore();
                });
            });
        },
    });
})();
