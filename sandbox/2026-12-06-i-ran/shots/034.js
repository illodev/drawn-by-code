// 034 · «His face» (110.33–111.58 s). Riku's reaction to her: lips parted, eyes wide.
// What moves: a small start: a quarter of a second in, his figure jumps 4 pixels up at the head on one drawing
// (stretched up from the frame's bottom edge),
// then settles back over the next half second, on twos; the camera pushes in a little, slowly. No
// blink: his eyes stay wide.
(() => {
    const ID = '034', [T0] = Plate.TIMES[ID];
    // the start, drawing by drawing (a drawing every 1/12 s from T0 + 0.25)
    const START = [-4, -3.2, -2.4, -1.7, -1.1, -0.6, -0.25];
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const n = Math.floor((Plate.twos(t, T0) - T0 - 0.25) * 12 + 1e-6);
            const y = n < 0 || n >= START.length ? 0 : START[n];
            Plate.cam(g, { z: Plate.lerp(1.0, 1.03, Plate.ease(u)), cx: 600, cy: 480 }, () => {
                Plate.layer(g, ID, 'bg');
                // up from the frame's bottom edge (a stretch of 4 pixels at his head, his sweater's hem stays on the edge,
                // so the start never bares what is under it)
                Plate.layer(g, ID, 'fig', { sy: 1 - y / 690, at: [560, 1086] });
            });
        },
    });
})();
