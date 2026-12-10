// 098b · «The curve of the world · nearer» (268.54–270.17 s). A second framing of plate 098: nearer
// on the pair as they run (zoom 1.8 on them, pushing on to 1.86), the camera travelling with them.
// The scene is 098's (globalThis.I_RAN_098: the pair's bob and drift, the rings, the stars run on
// across the cut); only the camera is this shot's. The frame stays below the still's top edge.
(() => {
    const S = globalThis.I_RAN_098;
    Plate.shot('098', {
        key: '098b',
        zmax: 1.86,
        draw(g, t, u) {
            Plate.cam(g, { z: Plate.lerp(1.8, 1.86, Plate.ease(u)), cx: 652 + S.DRIFT * (t - S.T0), cy: 306 }, () => S.scene(g, t));
        },
    });
})();
