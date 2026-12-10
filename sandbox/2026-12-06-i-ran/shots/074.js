// 074 · «The photo booth · 2». Outside the booth, the strip of their four photos comes out of the
// slot and stops. What moves: the strip (with its shadow) slides down out of the slot over the first
// second, on ones, slowing as it comes, then hangs; the camera eases down with it a little.
(() => {
    const ID = '074', [T0] = Plate.TIMES[ID];
    // the strip shows only below the slot's lip, its shadow only below the slot's plate
    const SLOT = [[0, 240], [592, 240], [592, 189], [834, 189], [834, 240], [1448, 240], [1448, 1086], [0, 1086]];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const s = Plate.clamp((t - T0) / 1.0), out = 1 - (1 - s) ** 2.2; // decelerating, then held
            const y = -420 * (1 - out);
            Plate.cam(g, { z: Plate.lerp(1.06, 1.03, Plate.ease(u)), cx: 712, cy: Plate.lerp(500, 560, Plate.ease(u * 1.4)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'strip', { y, clip: SLOT });
            });
        },
    });
})();
