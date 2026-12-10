// 039 · «The run». Close, in profile: he runs left through the night street, the headphones on,
// the street behind him a smear of speed. A held pose (one drawing of the run).
// What moves: he bobs at a run's pace on twos (2.9 steps a second, 4 pixels, his whole figure);
// the hair streaming behind his head flaps (a part cut along the headphones' band, turned a
// degree either way about where it grows, on twos); the streaked street slides right behind him
// (scaled a little so it never shows its edge); streaks of light whip past right, drawn in code;
// the camera travels with him, drifting in a touch.
(() => {
    const ID = '039', [T0, T1] = Plate.TIMES[ID];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.12,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), k = Math.round((tt - T0) * 12), ph = 2.9 * (tt - T0);
            const bob = 4 * Math.abs(Math.sin(Math.PI * ph)); // down, not up: his figure runs off the frame's foot
            const flap = 0.018 * Math.sin(Math.PI * 2 * ph + 0.8) + 0.006 * (k % 2 ? 1 : -1);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, Plate.ease(u)), cx: 724, cy: Plate.lerp(543, 520, Plate.ease(u)) }, () => {
                // the street slides the other way (he runs left, so it goes right)
                Plate.layer(g, ID, 'bg', { s: 1.03, at: [724, 543], x: Plate.lerp(-20, 20, (tt - T0) / (T1 - T0)) });
                // light whipping past: long faint streaks, a new set every drawing
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
                    for (let i = 0; i < 14; i++) {
                        const y = 1086 * hash(i, k + 1), x0 = 1448 * hash(i, k + 2) - 200, len = 180 + 420 * hash(i, k + 3);
                        const warm = hash(i, 9) > 0.7, c = warm ? '255,206,140' : '170,196,240';
                        const gr = g.createLinearGradient(x0, y, x0 + len, y);
                        gr.addColorStop(0, 'rgba(' + c + ',0)'); gr.addColorStop(0.7, 'rgba(' + c + ',0.2)'); gr.addColorStop(1, 'rgba(' + c + ',0)');
                        g.strokeStyle = gr; g.lineWidth = 1.5 + 3 * hash(i, k + 4);
                        g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { y: bob });
                Plate.layer(g, ID, 'hair', { y: bob, r: flap, at: [506, 300] });
            });
        },
    });
})();
