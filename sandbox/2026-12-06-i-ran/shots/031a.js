// 031a · «She turns · 1» (105.42–106.25 s). The first of three drawings of one turn of Akane's head
// (031a → 031b → 032): from behind, she starts to turn towards Riku.
// What moves: the camera, one slow push in carried across the three cuts (the same move in the three
// shots, from the film's time, so it never jumps at a cut); the new drawing settles: her whole figure
// (head and the mass of her hair, which here is most of it) turns a quarter of a degree about her
// shoulders and swings back to rest, on twos.
(() => {
    const ID = '031a', [T0] = Plate.TIMES[ID];
    const S0 = Plate.TIMES['031a'][0], S1 = Plate.TIMES['032'][1];
    const turnCam = (t) => ({ z: 1 + 0.045 * Plate.ease((t - S0) / (S1 - S0)), cx: 800, cy: 500 });
    const settle = (tau, a) => a * Math.exp(-tau / 0.35) * Math.cos((2 * Math.PI * tau) / 0.55);
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t) {
            const tau = Plate.twos(t, T0) - T0;
            Plate.cam(g, turnCam(t), () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { r: settle(tau, 0.004), at: [860, 1080] });
            });
        },
    });
})();
