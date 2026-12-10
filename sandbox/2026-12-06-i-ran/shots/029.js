// 029 · «Her back» (97.17–102.13 s). Over the top of Riku's magazine (out of focus, filling the
// foreground) we see Akane from behind at the drinks fridges, her long hair down her back.
// What moves: the camera pushes in slowly towards her (4 %); she breathes (on twos); her hair sways a
// little from her head (a split part turned half a degree, slowly); the magazine he holds drifts as a
// held thing does, a few pixels and a fraction of a degree (it is cut below its soft edge, so its own
// edge never shows).
(() => {
    const ID = '029', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), w = tt - T0, b = Plate.breath(tt, 3.6);
            const her = { y: 1.2 * b };
            const hair = { y: 1.2 * b, r: 0.008 * Math.sin(w * 1.25 + 0.4), at: [722, 330] };
            const mag = { x: 2.5 * Math.sin(w * 0.9), y: 3 * Math.sin(w * 1.3 + 1.0) - 1, r: 0.0025 * Math.sin(w * 0.7), at: [720, 1080] };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, Plate.ease(u)), cx: 720, cy: 520 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', her);
                Plate.layer(g, ID, 'hair', hair);
                // out of focus: blurred whole, its cut edge included, so it melts into the soft edge left in the background
                Plate.layer(g, ID, 'mag', { ...mag, filter: 'blur(7px)' });
            });
        },
    });
})();
