// 099 · «White» (270.17–271.83 s). After the journey the film comes out of white onto the empty
// morning sky: the moon, a few small clouds, a wire low across the frame.
// What moves: the frame is white at its first frame and clears over 0.7 s (eased); the big cloud
// drifts slowly to the right (its own layer, on ones); the camera settles down a little (a slight
// pull back, 1.04 → 1.0), as if the eye were opening onto the sky.
(() => {
    const ID = '099', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const s = t - T0;
            Plate.cam(g, { z: Plate.lerp(1.04, 1.0, Plate.ease(u)), cx: 724, cy: 520 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'cloud', { x: 7 + 9 * s, y: -0.6 * s });
            });
            // out of white: whole at the first frame, gone by 0.7 s
            const w = 1 - Plate.ease(s / 0.7);
            if (w > 0) { g.save(); g.globalAlpha = w; g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, Plate.W, Plate.H); g.restore(); }
        },
    });
})();
