// 045 · «Postcard 1». The empty street at dusk: he stands with the can in his hands and turns to
// the sky, where her eyes are, huge and faint, over the rooftops.
// What moves: her eyes fade into the sky over the first half of the shot (a layer of the sky, over
// itself blurred out of shape as the bare sky while they come); the camera tilts up slowly from the
// street towards them, pushing in a little; their highlights glint (soft glows, on twos); he
// breathes; the street lamp's glow breathes.
(() => {
    const ID = '045', [T0, T1] = Plate.TIMES[ID];
    const GLINTS = [[662, 140], [915, 140]]; // the eyes' highlights
    Plate.shot(ID, {
        zmax: 1.07,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.06, Plate.ease(u)), cx: Plate.lerp(724, 760, Plate.ease(u)), cy: Plate.lerp(543, 480, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                // the eyes fade in over the first half; under them, while they fade, the same sky blurred out
                // of shape (what is painted in behind a region this big is not a sky)
                const fade = Plate.ease(s / ((T1 - T0) * 0.5));
                if (fade < 1) Plate.layer(g, ID, 'eyes', { soft: 48 });
                Plate.layer(g, ID, 'eyes', { alpha: fade });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    GLINTS.forEach(([x, y], i) => {
                        const a = fade * (0.1 + 0.12 * (0.5 + 0.5 * Math.sin(s * 5.5 + i * 1.7)));
                        const gr = g.createRadialGradient(x, y, 0, x, y, 38);
                        gr.addColorStop(0, 'rgba(255,232,222,' + a.toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,232,222,0)');
                        g.fillStyle = gr; g.fillRect(x - 38, y - 38, 76, 76);
                    });
                    // the lamp at 520, 330
                    const la = 0.07 + 0.04 * Math.sin(s * 11);
                    const lg = g.createRadialGradient(520, 330, 0, 520, 330, 70);
                    lg.addColorStop(0, 'rgba(255,200,120,' + la.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,200,120,0)');
                    g.fillStyle = lg; g.fillRect(450, 260, 140, 140);
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { y: 1.4 * Plate.breath(tt, 3.2) });
            });
        },
    });
})();
