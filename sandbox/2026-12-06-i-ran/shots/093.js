// 093 · «The walkman slips» (252.04–253.71 s). Close on his hip as he runs: the headphones fly off
// behind him on their cable, the river a blur of streaks beyond.
// A held pose: he bobs on twos at a run's pace (2.9 steps a second) and the streaked land slides
// left behind him (smeared along x again below the hills, where the trace breaks the still's streaks
// into blocks), while the camera travels with him; the headphones and their cable, layers of their own,
// drift away up and back, turning a little; streaks of light run past.
(() => {
    const ID = '093', [T0, T1] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const STEP = 1 / 2.9;
    Plate.shot(ID, {
        zmax: 1.09,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = (tt - T0) / (T1 - T0), s = t - T0;
            const bob = -4 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
            // (the zoom grows as fast as the land slides, so the frame never shows past the land's edge)
            Plate.cam(g, { z: 1.006 + 0.08 * u, cx: Plate.lerp(724, 740, u), cy: 543 }, () => {
                const land = { x: -42 * u };
                // the land below the hills is a motion blur on the still; its trace breaks the streaks into blocks, so
                // there the layer is smeared again along x (copies averaged: the i-th at alpha 1/(i+1))
                Plate.layer(g, ID, 'bg', land);
                const below = [[-100, 335], [1600, 335], [1600, 1200], [-100, 1200]];
                [6, -6, 12, -12].forEach((dx, i) => Plate.layer(g, ID, 'bg', { x: land.x + dx, alpha: 1 / (i + 2), clip: below }));
                // the cable's strip of land laid back where it was, blurred along with the streaks: the plate's
                // paint under a cut part is flatter and paler than the land around it
                Plate.layer(g, ID, 'cable', { ...land, filter: 'blur(14px)' });
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 12; i++) {
                        const y = 280 + hs(i, 1) * 780, L = 120 + 260 * hs(i, 2), sp = 1500 + 1100 * hs(i, 3);
                        const x = 1600 - ((s * sp + hs(i, 4) * 2000) % 2000);
                        const gr = g.createLinearGradient(x, 0, x + L, 0), a = 0.1 + 0.1 * hs(i, 5);
                        gr.addColorStop(0, 'rgba(255,214,170,0)'); gr.addColorStop(0.25, `rgba(255,214,170,${a})`); gr.addColorStop(1, 'rgba(255,214,170,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.5 + 2 * hs(i, 6); g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y); g.stroke();
                    }
                    g.restore();
                });
                // (the figure is clipped off where the headphones were: the plate paints the figure in
                // under a split part, and there the headphones hung over the land, not over him)
                Plate.layer(g, ID, 'fig', { y: bob, clip: [[0, 505], [490, 505], [500, 462], [545, 440], [605, 345], [675, 275], [680, 140], [680, -10], [1460, -10], [1460, 1100], [0, 1100]] });
                const e = Plate.ease(Plate.clamp(uu * 1.1));
                const fly = { x: -70 * e, y: -26 * e, r: -0.06 * e, at: [470, 420] };
                // the cable's layer is a strip of the land with the cable in it: pushed to white but for the dark
                // cable and multiplied, so only the cable flies and the strip leaves no band
                Plate.layer(g, ID, 'cable', { ...fly, blend: 'multiply', filter: 'grayscale(1) brightness(2.5) contrast(4)' });
                Plate.layer(g, ID, 'phones', fly);
            });
        },
    });
})();
