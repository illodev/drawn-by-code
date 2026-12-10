// 059 · «In the train» (0.8 s). A night train crosses the iron bridge under the aurora; she rides in it.
// What moves: the train slides left along the bridge at a steady speed (a layer, slid along its own
// slope), behind the truss members that cross it (a layer of their own that stays put); the stars
// twinkle (positions read under a grid); the camera creeps in a little. The train is longer than the
// frame and has gaps where the truss came off it: it is laid twice more under itself, 22 px behind (a
// gap is filled by the train just beside it) and 70 px behind (the end of the band, once it has slid).
(() => {
    const ID = '059', [T0, T1] = Plate.TIMES[ID];
    const SLOPE = 0.026; // the train's lines fall this much a pixel to the right (perspective)
    // the still's stars [x, y, brightness 0-255]
    const STARS = [[396, 29, 202], [216, 24, 198], [343, 127, 196], [427, 106, 185], [794, 46, 180], [224, 96, 173], [253, 135, 150], [257, 49, 138], [281, 78, 137], [524, 14, 133], [388, 86, 129], [133, 77, 125]];
    // a star: a soft point that twinkles on twos (deterministic: its phase is a hash of its index)
    function stars(g, list, t) {
        const tt = Plate.twos(t, T0);
        g.save(); g.globalCompositeOperation = 'screen';
        list.forEach(([x, y, v], i) => {
            const ph = (Math.sin(i * 12.9898) * 43758.5453) % 1, tw = 0.72 + 0.28 * Math.sin(tt * (2.2 + 2.5 * Math.abs(ph)) + ph * 40);
            const a = (v / 255) * tw, r = 0.7 + 0.9 * (v / 255);
            const gr = g.createRadialGradient(x, y, 0, x, y, r * 2.2);
            gr.addColorStop(0, `rgba(240,236,250,${a.toFixed(3)})`); gr.addColorStop(0.35, `rgba(220,215,240,${(a * 0.55).toFixed(3)})`); gr.addColorStop(1, 'rgba(200,200,240,0)');
            g.fillStyle = gr; g.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4);
        });
        g.restore();
    }
    Plate.shot(ID, {
        zmax: 1.02,
        draw(g, t, u) {
            const dx = -62 * (t - T0) / (T1 - T0);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.02, Plate.ease(u)), cx: 724, cy: 520 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => stars(g, STARS, t));
                for (const k of [70, 22, 0]) Plate.layer(g, ID, 'train', { x: dx + k, y: (dx + k) * SLOPE });
                Plate.layer(g, ID, 'truss');
            });
        },
    });
})();
