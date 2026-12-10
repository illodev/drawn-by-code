// 010 · «Headphones on» (36.50–40.29 s). He has just put them on outside the shop: a hand still
// at the left cup, the first notes in his ears.
// What moves: the camera pushes in slowly; he breathes (his whole figure, on twos); his head
// leans a little towards the hand as he listens; he blinks once.
(() => {
    const ID = '010', [T0] = Plate.TIMES[ID];
    // the eyes' openings, read under a grid (engine/reference.mjs grid)
    const EYES = [
        [[508, 392], [520, 372], [545, 364], [575, 366], [596, 380], [598, 410], [585, 432], [555, 438], [525, 430], [510, 412]],
        [[663, 380], [680, 366], [700, 366], [716, 380], [716, 408], [706, 424], [685, 426], [668, 414]],
    ];
    Plate.shot(ID, {
        zmax: 1.1,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), b = Plate.breath(tt), lean = -0.012 * Plate.ease((tt - T0 - 0.9) / 1.6);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.07, Plate.ease(u)), cx: 690, cy: 500 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { y: 1.6 * b });
                const head = { y: 1.6 * b, r: lean, at: [640, 560] };
                Plate.layer(g, ID, 'head', head);
                // the lids ride on the head
                const k = Plate.blink(t, T0 + 2.0), skin = Plate.colour(ID, 'head', 620, 470);
                Plate.on(g, ID, 'head', head, () => { for (const eye of EYES) Plate.lid(g, { eye, k, skin, ink: '#2a211f' }); });
            });
        },
    });
})();
