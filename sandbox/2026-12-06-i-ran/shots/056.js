// 056 · «Nearer» (3.3 s). On the path by the river he stands before the pink cloud: it floats low over the
// water, lit from inside, a thin beam of light falling from it to the ground.
// The beam's two thin edges are drawn again as light, over the plate's.
// What moves: the cloud breathes (a layer swelling and easing by under 1 % about its middle, never
// smaller than in the still, so the cut never shows); the beam shimmers (its two thin edges and the
// light between them flicker softly, 'screen', and its pool on the path pulses); he breathes (his figure
// stretched a pixel from his feet); the camera pushes in slowly between him and the cloud.
(() => {
    const ID = '056', [T0] = Plate.TIMES[ID];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), e = Plate.ease(u), b = Plate.breath(tt, 3.0);
            const sw = 1 + 0.008 * (0.5 + 0.5 * Plate.breath(tt, 2.4)), C = [980, 215];
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, e), cx: Plate.lerp(724, 640, e), cy: Plate.lerp(543, 470, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    // the beam: two thin edges and a faint core, flickering on twos; its pool on the path
                    const n = Math.round((tt - T0) * 12), f = (i) => 0.6 + 0.4 * Math.sin(n * 1.7 + i * 2.3) * Math.sin(n * 0.61 + i);
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (const [x, i] of [[903, 0], [1035, 1]]) {
                        const gr = g.createLinearGradient(0, 350, 0, 760);
                        gr.addColorStop(0, `rgba(255,214,170,${(0.55 * f(i)).toFixed(3)})`); gr.addColorStop(1, `rgba(255,214,170,${(0.4 * f(i)).toFixed(3)})`);
                        g.fillStyle = gr; g.fillRect(x - 1.2, 350, 2.4, 400);
                        g.globalAlpha = 0.35; g.fillRect(x - 3.5, 350, 7, 400); g.globalAlpha = 1;
                    }
                    const core = g.createLinearGradient(0, 350, 0, 760);
                    core.addColorStop(0, `rgba(255,190,150,${(0.03 * f(2)).toFixed(3)})`); core.addColorStop(0.35, `rgba(255,190,150,${(0.07 * f(2)).toFixed(3)})`); core.addColorStop(1, `rgba(255,190,150,${(0.05 * f(2)).toFixed(3)})`);
                    g.fillStyle = core; g.fillRect(905, 350, 128, 400);
                    g.translate(960, 745); g.scale(1, 0.12);
                    const pool = g.createRadialGradient(0, 0, 0, 0, 0, 170);
                    pool.addColorStop(0, `rgba(255,205,150,${(0.12 + 0.06 * Plate.breath(tt, 2.4)).toFixed(3)})`); pool.addColorStop(1, 'rgba(255,205,150,0)');
                    g.fillStyle = pool; g.beginPath(); g.arc(0, 0, 170, 0, Math.PI * 2); g.fill();
                    g.restore();
                });
                Plate.layer(g, ID, 'cloud', { s: sw, at: C });
                Plate.layer(g, ID, 'fig', { sy: 1 + 0.002 * b, at: [95, 728] });
            });
        },
    });
})();
