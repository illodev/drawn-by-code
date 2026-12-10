// 055 · «His face» (1.7 s). Close on him at night, headphones on: he recognises her, eyes wide.
// What moves: a small start: early in the shot his whole figure jerks up a few pixels and a hair
// larger (he draws breath), then settles part of the way back, on twos; the camera gives a slight push
// in on his eyes as he takes her in; the town's lights behind him twinkle a little. His eyes stay wide:
// no blink in 1.7 s.
(() => {
    const ID = '055', [T0] = Plate.TIMES[ID];
    const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // the lit windows of the town behind him, out of focus (centres read under a grid)
    const LIGHTS = [[1305, 655, 26], [1160, 688, 18], [1220, 682, 16], [955, 742, 16], [1060, 740, 18], [45, 840, 20], [1140, 950, 20], [1225, 960, 22], [1275, 950, 14]];
    Plate.shot(ID, {
        zmax: 1.04,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0;
            // the start: up 5 px over two drawings at 0.25 s, back to 2 px by 0.9 s
            const up = s < 0.25 ? 0 : s < 0.42 ? 5 * (s - 0.25) / 0.17 : 5 - 3 * Plate.ease((s - 0.42) / 0.5);
            const fig = { y: -up, s: 1 + 0.0012 * up, at: [560, 1086] };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, Plate.ease((t - T0 - 0.2) / 1.3)), cx: 700, cy: 500 }, () => {
                Plate.layer(g, ID, 'bg', { soft: 5 }); // the town behind him is out of focus (traced sharp, the ridge gets hard pale edges)
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    LIGHTS.forEach(([x, y, r], i) => {
                        const a = 0.07 * (0.5 + 0.5 * Math.sin(tt * (3 + 3 * hash(i)) + 9 * hash(i, 1)));
                        const gr = g.createRadialGradient(x, y, 0, x, y, r);
                        gr.addColorStop(0, `rgba(255,210,140,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(255,210,140,0)');
                        g.fillStyle = gr; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', fig);
            });
        },
    });
})();
