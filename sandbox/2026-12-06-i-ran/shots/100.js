// 100 · «The avenue wakes» (271.83–276.75 s). The shopping arcade in the morning, empty: shutters
// down, a cat sitting in the sun on the floor, the low sun coming in from the far end.
// What moves: the camera pushes in slowly down the arcade towards its far end (1.0 → 1.05); the
// sunlight creeps along the floor (a warm 'screen' wash over the lit floor whose shade-side edge
// moves right, soft); the front awning's valance stirs in a draught (scaled a hair about its rail,
// on twos); the cat's tail flicks twice (turned a few degrees about its root, on twos).
(() => {
    const ID = '100', [T0] = Plate.TIMES[ID];
    const VP = [700, 636]; // where the floor's lines meet (the arcade's far end)
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const s = t - T0, tt = Plate.twos(t, T0), st = tt - T0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.05, Plate.ease(u)), cx: Plate.lerp(724, 708, Plate.ease(u)), cy: Plate.lerp(543, 560, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'floor');
                // the light: a warm wash on the floor from the far end; its edge on the shade side creeps right
                Plate.px(g, ID, () => {
                    const ex = Plate.lerp(690, 790, Plate.ease(s / 4.9));
                    g.save();
                    g.globalCompositeOperation = 'screen';
                    g.filter = 'blur(18px)';
                    const gr = g.createLinearGradient(0, VP[1], 0, 1086);
                    gr.addColorStop(0, 'rgba(255,190,110,0)');
                    gr.addColorStop(0.35, 'rgba(255,190,110,0.05)');
                    gr.addColorStop(1, 'rgba(255,186,100,0.12)');
                    g.fillStyle = gr;
                    g.beginPath(); g.moveTo(VP[0] - 10, VP[1]); g.lineTo(VP[0] + 4, VP[1]); g.lineTo(ex, 1086); g.lineTo(470, 1086); g.closePath(); g.fill();
                    g.restore();
                });
                Plate.layer(g, ID, 'awning', { sy: 1 + 0.008 * Math.sin(st * 2.3) * (0.6 + 0.4 * Math.sin(st * 0.9)), at: [185, 330] });
                // two flicks of the tail, at 1.4 s and 3.3 s
                const flick = (a) => { const v = (st - a) / 0.6; return v > 0 && v < 1 ? Math.sin(v * Math.PI) : 0; };
                Plate.layer(g, ID, 'tail', { r: -0.06 * (flick(1.4) + flick(3.3)) + 0.012 * Math.sin(st * 1.3), at: [594, 891] });
            });
        },
    });
})();
