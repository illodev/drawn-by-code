// 011 · «PLAY» (40.29–41.92 s). A close shot at his hip: his hand comes down on the Walkman and the
// index finger presses PLAY; the shop is a blur behind him.
// What moves: the camera pushes in on the button; the hand (with its forearm, one piece cut along its
// outline, never bent) presses down two and a half pixels on the beat and eases back a little, on twos; he
// breathes (the hand rides the breath).
(() => {
    const ID = '011', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const e = Plate.ease(u), tt = Plate.twos(t, T0), v = tt - T0 - 0.42;
            const press = v < 0 ? 0 : v < 2 / 12 ? 2.6 : 2.6 - 1.3 * Plate.ease((v - 2 / 12) / 0.5); // click: down, then it rests on it
            Plate.cam(g, { z: Plate.lerp(1.0, 1.075, e), cx: Plate.lerp(724, 640, e), cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { x: 0.4 * press, y: press + 0.8 * Plate.breath(tt, 2.6) });
            });
        },
    });
})();
