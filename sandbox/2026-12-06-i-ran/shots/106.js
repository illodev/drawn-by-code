// 106 · «つづく · 2» (300.50–304.96 s, the film's last shot). The morning sky with the lettering
// つづく («to be continued», traced as the still has it), the moon, small clouds, birds far off,
// the top of a pole and a wire along the bottom.
// What moves: a plane, too small to see, draws its trail: the still's trail (its own layer) is
// revealed from the right edge towards its sharp new end at (1033, 237), eased, done by 3.2 s,
// with a faint glint at its head; the four far birds (their own layer) fly slowly on to the left, on
// twos; the camera pushes in a little on the lettering (1.0 → 1.03); the frame fades to black over the
// last second.
// The sky's gradient is the plate's own (the background's smooth fields).
(() => {
    const ID = '106', [T0, T1] = Plate.TIMES[ID];
    const HEAD = [1033, 237], SLOPE = -0.161; // the trail's new end and its slope (y per x), read under a grid
    Plate.shot(ID, {
        zmax: 1.03,
        draw(g, t, u) {
            const s = t - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.03, e), cx: 724, cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                const tt = Plate.twos(t, T0) - T0;
                // the far birds fly on, slowly, up and to the left (their layer slid, on twos)
                Plate.layer(g, ID, 'birds', { x: -9 * tt, y: -2 * tt });
                // the trail, from the right edge to its head
                const v = Plate.clamp(s / 3.2), hx = Plate.lerp(1460, HEAD[0], 1 - (1 - v) * (1 - v) * (1 - v));
                Plate.layer(g, ID, 'trail', { clip: [[hx, 120], [1460, 120], [1460, 300], [hx, 300]] });
                if (v < 1) Plate.px(g, ID, () => {
                    const hy = HEAD[1] + SLOPE * (hx - HEAD[0]);
                    const gr = g.createRadialGradient(hx, hy, 0, hx, hy, 6);
                    gr.addColorStop(0, 'rgba(255,250,240,0.8)'); gr.addColorStop(1, 'rgba(255,250,240,0)');
                    g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = gr; g.fillRect(hx - 7, hy - 7, 14, 14); g.restore();
                });
            });
            // to black over the last second. The film (dev/plates/film.js) is 304.5 s long while the
            // timeline gives this shot until 304.96: the fade ends at whichever comes first.
            const END = Math.min(T1, 304.5), k = Plate.clamp((t - (END - 1)) / 1);
            if (k > 0) { g.save(); g.globalAlpha = k; g.fillStyle = '#000'; g.fillRect(0, 0, Plate.W, Plate.H); g.restore(); }
        },
    });
})();
