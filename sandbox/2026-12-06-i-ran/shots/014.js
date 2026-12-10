// 014 · «Trainers» (51.63–53.25 s). His trainers close, mid-step on the dusk pavement by the fence.
// A held pose: the legs bob on twos at a walking pace (a step's rise and fall, 3 px) and the camera
// travels right with them, so the ground and the fence slide left under and behind them.
(() => {
    const ID = '014', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), z = 1 + 0.05 * u;
            const cx = fit(W / 2 + 16 * u, z, W), dx = cx - W / 2;
            const bob = -3 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 0.4));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
