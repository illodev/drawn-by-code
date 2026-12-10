// 105 · «つづく · 1» (298.33–300.50 s). Dawn over the neighbourhood: a sea of roofs under a wide sky,
// a pole and its wires, birds sitting on the lower wire, small clouds.
// What moves: the camera tilts up a little from the roofs towards the sky (towards 106, the sky with
// the lettering); the three high clouds drift right, each at its own pace (the low one on the wire
// holds) (their own layers, on ones). The sky's gradient is the plate's own (smooth fields).
(() => {
    const ID = '105', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const s = t - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.06, e), cx: 724, cy: Plate.lerp(543, 515, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'wires');
                Plate.layer(g, ID, 'cloud', { x: 10 * s });
                Plate.layer(g, ID, 'c2', { x: 6 * s });
                Plate.layer(g, ID, 'c3', { x: 7 * s });
            });
        },
    });
})();
