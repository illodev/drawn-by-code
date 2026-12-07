// The hand check sheet (skill «hands»): every hand of the film at full size on its real prop,
// from the camera its shot uses, without the finish. Nothing with a hand in it is rendered
// before the user has approved this sheet.
//   0 s  Akane, «the gust» (bars 65–66): the framing proposed for the shot, on the set
//        (a little wider than round 2's, so the box and the wrist stay in frame)
//   1 s  the same hand at three times the size
//   node engine/render.mjs sandbox/2026-12-06-i-ran/dev/handcheck/scene.js --at 0,1 --size 1440
// hands.png is the two stills side by side (the second cropped to the box and the hand).
(() => {
    const DIR = 'sandbox/2026-12-06-i-ran/';
    Motion.scene({
        fps: 24, duration: 4, logical: [1440, 1080],
        uses: ['styles/cel-anime/cel.js', 'styles/cel-anime/paint.js', DIR + 'cast/hands.js', DIR + 'cast/akane.js', DIR + 'cast/riku.js', DIR + 'sets/konbini.js'],
        draw(g, t, env) {
            Cel.begin(g, env);
            if (t < 1) {
                Konbini.back(g, env, 'akane', 0, { clock: 21 * 3600 + 47 * 60 + 12, life: false });
                Akane.close(g, 880, 415, 1.75, { open: 1, look: [-2.5, 0.5], lightT: 0, hold: 'box' });
            } else if (t < 2) {
                g.fillStyle = '#cfdcd6';
                g.fillRect(0, 0, env.W, env.H);
                Akane.close(g, 300, -890, 5.25, { open: 1, lightT: 0, hold: 'box' });
            } else if (t < 3) {
                // the pointing hand's tracing as traced (8 units to a pixel of its reference, whose
                // corner (84, 0) is the frame's): laid over the reference to check it
                g.fillStyle = '#ffffff';
                g.fillRect(0, 0, env.W, env.H);
                Hands.draw(g, Hands.POINT, { to: [(Hands.POINT.at[0] - 84) * 8, Hands.POINT.at[1] * 8 + 200], k: 8 }, { fill: Riku.C.skin, nail: '#f9e7e2', shade: Riku.C.skinShade, seed: 'pt' });
            }
        },
    });
})();
