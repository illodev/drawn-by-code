// 033 · «Her eyes» (108.71–110.33 s). Close on Akane's amber eyes, the sparkle in them.
// What moves: the camera pushes in between her eyes (8 %); the highlights of her irises shimmer: soft
// discs in 'screen' laid exactly on the still's highlights (read under a grid), each brightening and
// fading at its own pace, on twos. No blink: 1.6 s is too short for one.
(() => {
    const ID = '033', [T0] = Plate.TIMES[ID];
    // [x, y, rx, ry] of each highlight
    const SPARKS = [
        [382, 438, 43, 63], [366, 551, 9, 14], [477, 621, 15, 24],
        [971, 431, 51, 64], [935, 550, 10, 15], [1077, 628, 20, 26],
    ];
    Plate.shot(ID, {
        zmax: 1.09,
        draw(g, t, u) {
            const w = Plate.twos(t, T0) - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.08, Plate.ease(u)), cx: 700, cy: 520 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    SPARKS.forEach(([x, y, rx, ry], i) => {
                        const a = 0.22 * (0.5 + 0.5 * Math.sin(w * (7 + i * 1.7) + i * 2.1));
                        g.save();
                        g.translate(x, y); g.scale(rx * 1.25, ry * 1.25);
                        const h = g.createRadialGradient(0, 0, 0, 0, 0, 1);
                        h.addColorStop(0, `rgba(255,246,225,${a})`); h.addColorStop(0.75, `rgba(255,236,210,${a * 0.7})`); h.addColorStop(1, 'rgba(255,230,200,0)');
                        g.fillStyle = h; g.beginPath(); g.arc(0, 0, 1, 0, Math.PI * 2); g.fill();
                        g.restore();
                    });
                    g.restore();
                });
            });
        },
    });
})();
