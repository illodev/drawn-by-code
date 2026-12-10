// 019 · «Past the station» (66.21–71.08 s). Night: Riku walks right past the little station (its
// clock in the gable, the bicycles under the lamp at the right).
// A held pose: he bobs on twos at a walking pace and the camera travels right with him (a pan of
// 20 px with a 7 % push in), so the station slides left behind him; he is slid over the painted-in
// background by exactly the pan (kept short: what shows of it is a smear). The world: the lamp seen
// in the station's window (read under a grid) breathes a little in its glow.
(() => {
    const ID = '019', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), z = 1 + 0.07 * u;
            const cx = fit(W / 2 + 20 * u, z, W), dx = cx - W / 2;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 0.9));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    const a = 0.22 + 0.1 * Math.sin((tt - T0) * 2.6) + 0.05 * Math.sin((tt - T0) * 7.1);
                    const r = g.createRadialGradient(937, 457, 0, 937, 457, 26);
                    r.addColorStop(0, 'rgba(240,170,105,' + a + ')'); r.addColorStop(1, 'rgba(240,170,105,0)');
                    g.globalCompositeOperation = 'screen'; g.fillStyle = r; g.fillRect(911, 431, 52, 52);
                });
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
