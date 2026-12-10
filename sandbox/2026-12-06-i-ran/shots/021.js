// 021 · «The tape» (74.38–76.00 s). Night: his hand rests on the walkman at his hip as he walks.
// A held pose: body and hand bob together on twos at a walking pace (nothing of the hand moves on
// its own) and the camera travels right with him, so the lit windows behind slide left; both reels
// turn in the cassette's window (their hubs split off inside their rings, turned about the rings'
// centres read under a grid).
(() => {
    const ID = '021', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    const HUB = { reelA: [485, 719.5], reelB: [485, 845.5] };
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), z = 1 + 0.04 * u;
            const cx = fit(W / 2 + 14 * u, z, W), dx = cx - W / 2;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 0.3));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
                // the supply reel (full, slower) and the take-up reel (empty, faster)
                Plate.layer(g, ID, 'reelA', { x: dx, y: bob, r: 3.0 * (tt - T0) + 0.4, at: HUB.reelA });
                Plate.layer(g, ID, 'reelB', { x: dx, y: bob, r: 4.4 * (tt - T0), at: HUB.reelB });
            });
        },
    });
})();
