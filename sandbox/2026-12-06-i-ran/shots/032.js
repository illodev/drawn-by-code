// 032 · «The gust» (107.08–108.71 s). The last drawing of the turn (031a → 031b → 032): Akane faces Riku,
// the box of strawberry sweets held up in both hands, her hair blown out to the right.
// What moves: the camera, one slow push in carried across the three cuts (the same move in the three
// shots, from the film's time, so it never jumps at a cut); the new drawing settles: her figure turns
// a quarter of a degree about her face and swings back to rest, damped, on twos, so her hair comes to
// rest; then she breathes. Her hands and the box are not touched: they only ride with her whole figure.
// (The locks split off on their own left a ghost of themselves in the figure under them.)
(() => {
    const ID = '032', [T0] = Plate.TIMES[ID];
    const S0 = Plate.TIMES['031a'][0], S1 = Plate.TIMES['032'][1];
    const turnCam = (t) => ({ z: 1 + 0.045 * Plate.ease((t - S0) / (S1 - S0)), cx: 800, cy: 500 });
    const settle = (tau, a) => a * Math.exp(-tau / 0.35) * Math.cos((2 * Math.PI * tau) / 0.55);
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t) {
            const tau = Plate.twos(t, T0) - T0;
            Plate.cam(g, turnCam(t), () => {
                Plate.layer(g, ID, 'bg');
                const her = { y: 0.8 * Plate.breath(tau, 2.4), r: settle(tau, 0.0045), at: [900, 430] };
                Plate.layer(g, ID, 'fig', her);
                Plate.layer(g, ID, 'head', her); // split off only to be traced finer: it moves with her
            });
        },
    });
})();
