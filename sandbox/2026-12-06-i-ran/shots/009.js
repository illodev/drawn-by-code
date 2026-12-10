// 009 · «The door bell» (34.5–36.5 s). Riku in the shop's doorway with his bag, his back to us,
// the glass door open; the brass bell on the door's closer has just rung.
// What moves: the bell swings and settles (a layer turned about where it hangs, on twos, damped);
// the camera pushes in slowly on him; he breathes (his whole figure with the bag, a pixel and a half
// up and down on twos).
(() => {
    const ID = '009', [T0] = Plate.TIMES[ID];
    const HANG = [519, 373]; // where the bell hangs from its bracket, read under a grid
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const e = Plate.ease(u), v = Plate.twos(t, T0) - T0 - 0.15;
            const swing = v > 0 ? 0.2 * Math.exp(-1.5 * v) * Math.sin((v / 0.5) * Math.PI * 2) : 0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, e), cx: Plate.lerp(724, 735, e), cy: Plate.lerp(543, 590, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { y: 1.5 * Plate.breath(Plate.twos(t, T0), 2.4) });
                Plate.layer(g, ID, 'bell', { r: swing, at: HANG });
            });
        },
    });
})();
