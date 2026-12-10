// 054 · «Her face in the light» (3.3 s). Close on her face, eyes closed, lit warm from below by the beam.
// What moves: two loose locks of hair on the left lift a little in the light (split parts turned 1-1.5°
// about their roots, slowly, on twos); she breathes (her figure stretched a pixel from the bottom of
// the frame); the light on her breathes (a warm glow from below, 'screen', rising and falling); the
// camera pushes in slowly on her face. Her eyes are closed in the still: no blink.
(() => {
    const ID = '054', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.045,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0, b = Plate.breath(tt, 3.2), e = Plate.ease(u);
            const lift = Plate.ease(s / 2.2) * (0.85 + 0.15 * Plate.breath(tt, 1.7));
            const body = { sy: 1 + 0.0018 * b, at: [760, 1086] };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 760, e), cy: Plate.lerp(543, 560, e) }, () => {
                Plate.layer(g, ID, 'bg', { soft: 6 }); // the night behind her is out of focus: traced, its gradient reads as jagged patches
                Plate.layer(g, ID, 'fig', body);
                // the locks ride on her breath and turn up and out about their roots
                Plate.layer(g, ID, 'lockB', { ...body, r: 0.017 * lift, at: [208, 186] });
                Plate.layer(g, ID, 'lockA', { ...body, r: 0.024 * lift, at: [232, 22] });
                Plate.px(g, ID, () => {
                    const k = 0.5 + 0.5 * Plate.breath(tt, 2.6);
                    g.save(); g.globalCompositeOperation = 'screen';
                    const gr = g.createRadialGradient(760, 1200, 80, 760, 1200, 900);
                    gr.addColorStop(0, `rgba(255,196,120,${(0.05 + 0.06 * k).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,196,120,0)');
                    g.fillStyle = gr; g.fillRect(0, 0, 1448, 1086);
                    g.restore();
                });
            });
        },
    });
})();
