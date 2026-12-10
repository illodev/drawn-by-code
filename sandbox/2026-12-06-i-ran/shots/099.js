// 099 · «White» (270.17–271.83 s). After the journey the film comes out of white onto the empty
// morning sky: the moon, a big cloud, a few small ones, a wire low across the frame.
// What moves: the frame is white at its first frame and clears over 0.7 s (eased); the big cloud
// drifts slowly to the right and the small ones drift a little slower (each its own layer, on
// ones); the camera settles (a slight pull back, 1.04 → 1.0), as if an eye were opening on the sky.
// The sky's gradient is the plate's own (the background's smooth fields).
(() => {
    const ID = '099', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.04, 1.0, Plate.ease(u)), cx: 724, cy: 520 }, () => {
                for (const n of ['bg', 'moon', 'trail', 'wire']) Plate.layer(g, ID, n);
                Plate.layer(g, ID, 'c1', { x: 4 * s });
                Plate.layer(g, ID, 'c2', { x: 5 * s });
                Plate.layer(g, ID, 'c3', { x: 4.5 * s });
                Plate.layer(g, ID, 'c4', { x: 5.5 * s });
                Plate.layer(g, ID, 'cloud', { x: 9 * s, y: -0.6 * s });
            });
            // out of white: whole at the first frame, gone by 0.7 s
            const w = 1 - Plate.ease(s / 0.7);
            if (w > 0) { g.save(); g.globalAlpha = w; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, Plate.W, Plate.H); g.restore(); }
        },
    });
})();
