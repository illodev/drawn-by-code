// 015 · «Reels» (54.88–56.50 s). Dusk turning to night: the walkman at his hip as he walks, his arm
// hanging past it, the houses behind.
// A held pose: his body bobs on twos at a walking pace and the camera travels right with him, so
// the houses slide left behind. The reels stay: the upper one lies under the window's reflection
// (which would turn with it), and the lower one's hub, split off and turned about its ring's centre,
// turned its shading with it into a grey blotch (021 turns its reels: their hubs are clean).
(() => {
    const ID = '015', [T0] = Plate.TIMES[ID], W = 1448, H = 1086;
    const fit = (c, z, span) => Plate.clamp(c, span / (2 * z), span - span / (2 * z));
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), z = 1 + 0.04 * u;
            const cx = fit(W / 2 + 14 * u, z, W), dx = cx - W / 2;
            const bob = -2.5 * Math.abs(Math.sin(Math.PI * 1.9 * (tt - T0) + 1.6));
            Plate.cam(g, { z, cx, cy: H / 2 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: dx, y: bob });
            });
        },
    });
})();
