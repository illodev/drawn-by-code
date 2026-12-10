// 094 · «The avenue from above» (253.71–255.33 s). The town from the sky at dusk, looking straight
// down on the avenue, the railway and the roofs.
// What moves: the camera turns slowly (a roll of 2.3 degrees) and pushes in (the zoom grows with
// the roll, so the turned frame never shows past the plate's edge); the red car parked in the
// street backs away a little along it (a layer of its own; the street is painted in under it).
(() => {
    const ID = '094', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.12,
        draw(g, t, u) {
            const e = Plate.ease(u), roll = 0.04 * e;
            // a frame turned by `roll` fits inside the plate at zoom cos + (4/3) sin; a little more for a margin
            const z = Math.max(Plate.lerp(1.006, 1.11, e), Math.cos(roll) + (4 / 3) * Math.sin(roll) + 0.006 + 0.01 * e);
            const tt = Plate.twos(t, T0), back = Plate.ease((tt - T0) / 1.6) * 14;
            Plate.cam(g, { z, roll, cx: Plate.lerp(724, 712, e), cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                // the car backs along its own axis (its nose points up and to the right)
                Plate.layer(g, ID, 'car', { x: -0.68 * back, y: 0.73 * back });
            });
        },
    });
})();
