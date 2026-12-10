// 101 · «The first train · the barriers» (276.75–278.42 s). The level crossing in the morning, the
// road climbing away beyond the tracks into the low sun; the barriers are down, a train is coming.
// What moves: the lamps blink in turn, each signal's pair swapping every 0.4 s: a lamp going out is
// its lens painted over with the dark lens's own colour (picked off the plate), soft at its edge so
// the glow on the box goes with it; a lamp coming on is a disc in the lit lens's colours (its core
// and its rim, picked off the plate) with a soft glow round it. The camera pushes in a little on the
// road (1.0 → 1.035).
// Shared with 102: Plate.lamps(g, id, layer, pairs, s) draws the swap on the odd 0.4 s.
(() => {
    const ID = '101', [T0] = Plate.TIMES[ID];
    // each signal's pair: the lit lens and the dark one (centres), the lens's radius across and down
    // (read under a grid on the still)
    const PAIRS = [
        { lit: [1220, 615], dark: [1357, 623], r: [28, 28] }, // the near signal, right
        { lit: [1255, 700], dark: [1322, 700], r: [15, 10] }, // its lower box
        { lit: [61, 457], dark: [131, 459], r: [11, 11] },    // the far left signal
        { lit: [1042, 457], dark: [975, 460], r: [11, 11] },  // the far right signal
    ];
    Plate.lamps = (g, id, layer, pairs, s) => {
        if (Math.floor(Math.max(0, s) / 0.4) % 2 === 0) return;
        Plate.px(g, id, () => {
            for (const p of pairs) {
                const [rx, ry] = p.r, at = (c, u, v) => Plate.colour(id, layer, Math.round(c[0] + u * rx), Math.round(c[1] + v * ry));
                const blot = (c, stops, out) => {
                    g.save(); g.translate(c[0], c[1]); g.scale(1, ry / rx);
                    const gr = g.createRadialGradient(0, 0, 0, 0, 0, rx * out);
                    stops.forEach(([u, col]) => gr.addColorStop(u, col));
                    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, rx * out, 0, Math.PI * 2); g.fill(); g.restore();
                };
                const rgba = (c, a) => c.replace('rgb(', 'rgba(').replace(')', ',' + a + ')');
                // the lit lens goes out: the dark lens's colour (its middle, then its rim), soft past the rim
                const dm = at(p.dark, 0, 0), dr = at(p.dark, 0.6, 0.3);
                blot(p.lit, [[0, dm], [0.55, dm], [0.8, dr], [0.86, rgba(dr, 0.85)], [1, rgba(dr, 0)]], 1.3);
                // the dark lens comes on: the lit lens's core and rim, a glow round it
                const lc = at(p.lit, 0, 0), lr = at(p.lit, 0.7, 0);
                blot(p.dark, [[0, lc], [0.3, lc], [0.66, lr], [0.72, lr], [0.76, rgba(lr, 0.45)], [1, rgba(lr, 0)]], 1.35);
            }
        });
    };
    Plate.shot(ID, {
        zmax: 1.035,
        draw(g, t, u) {
            const s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.035, Plate.ease(u)), cx: 724, cy: 530 }, () => {
                Plate.all(g, ID);
                Plate.lamps(g, ID, 'bg', PAIRS, s);
            });
        },
    });
})();
