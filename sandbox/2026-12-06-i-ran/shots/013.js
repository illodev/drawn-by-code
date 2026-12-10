// 013 · «The walk» (48.42–51.63 s). Dusk: Riku walks right along the railway fence, past the level
// crossing and the rental-video shop, the walkman at his hip.
// A held pose (one drawing cannot cycle its legs): he bobs on twos at a walking pace (1.9 steps a
// second, 2.5 px), the camera travels right with him (a slow pan of 16 px with a 6 % push in), so the
// street slides left behind him; he is slid over the painted-in background by exactly the pan
// (kept short: what shows of the background painted in behind him is a smear).
(() => {
    const ID = '013', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    // the camera's centre kept inside the plate at zoom z (as Plate.cam does), so the figure can
    // be slid by exactly what the camera moved and stay put in the frame
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), z = 1 + 0.06 * u;
            const cx = fit(W / 2 + 16 * u, z, W), dx = cx - W / 2;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0)));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
