// 035 · «The rings». Her eye, filling the frame: concentric bands of colour round the pupil, and
// in the pupil, him, looking up. The rings beat with the music.
// What moves: the camera pushes in on the pupil; on every beat the rings swell a few percent and
// settle, the inner ones first and the outer ones a drawing and two drawings later (a wave going
// outward), the pupil with him in it riding the innermost; the highlights on the cornea stay put over them; the sparkles twinkle.
// How the rings move: the whole plate is drawn once per ring, scaled about the iris's centre and
// clipped to an ellipse that runs down the middle of a band (flat colour there, so no seam), so
// each ink line rides with its own ring.
(() => {
    const ID = '035', [T0] = Plate.TIMES[ID];
    const C = [722, 549]; // the rings' centre (their ink lines read off a grid along row 548 and column 720)
    // half-axes of ellipses down the middle of each band, outermost first (the lines, read off a grid:
    // 717×826, 524×664, 369×545, 256×426, 191×324, 144×242); the second band's is nearer its outer
    // line so the sparkle on the left (255–350, 575–675) stays whole inside one ring
    const MID = [[621, 745], [480, 605], [312, 486], [223, 375], [167, 283]];
    const ell = (rx, ry, n = 96) => Array.from({ length: n }, (_, i) => [C[0] + rx * Math.cos((i / n) * 2 * Math.PI), C[1] + ry * Math.sin((i / n) * 2 * Math.PI)]);
    const CLIPS = MID.map(([rx, ry]) => ell(rx, ry));
    // the ring layers' delays in drawings: the two inner first, then the middle two, then the outer two
    const DELAY = [2, 2, 1, 1, 0, 0];
    const SPARKS = [[1043, 348, 1.0], [305, 622, 1.2], [1325, 450, 0.4]]; // the still's sparkles (x, y, size)
    Plate.shot(ID, {
        zmax: 1.15,
        draw(g, t, u) {
            const z = Plate.lerp(1.0, 1.09, Plate.ease(u));
            const scale = (i) => 1 + 0.026 * Song.pulseAt(t - DELAY[i] / 12, 3.0).pulse;
            Plate.cam(g, { z, cx: C[0], cy: C[1] - 4 }, () => {
                Plate.layer(g, ID, 'bg', { s: scale(0), at: C });
                CLIPS.forEach((clip, k) => Plate.layer(g, ID, 'bg', { s: scale(k + 1), at: C, clip }));
                Plate.layer(g, ID, 'fig', { s: scale(5), at: C }); // the pupil, with him in it
                Plate.layer(g, ID, 'bubbles');
                // the sparkles twinkle (on twos), riding with the ring they sit on
                Plate.px(g, ID, () => {
                    const tt = Plate.twos(t, T0);
                    g.save(); g.globalCompositeOperation = 'screen';
                    SPARKS.forEach(([x, y, k], i) => {
                        const s = scale(i === 0 ? 2 : i === 1 ? 1 : 0), px = C[0] + (x - C[0]) * s, py = C[1] + (y - C[1]) * s;
                        const a = 0.35 + 0.35 * Math.sin(tt * 7.5 + i * 2.1);
                        const r = 26 * k, gr = g.createRadialGradient(px, py, 0, px, py, r);
                        gr.addColorStop(0, 'rgba(255,248,230,' + a.toFixed(3) + ')');
                        gr.addColorStop(1, 'rgba(255,248,230,0)');
                        g.fillStyle = gr; g.fillRect(px - r, py - r, 2 * r, 2 * r);
                    });
                    g.restore();
                });
            });
        },
    });
})();
