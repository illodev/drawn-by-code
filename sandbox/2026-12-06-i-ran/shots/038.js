// 038 · «Out». Night, the convenience store's front: he bursts out of the lit door and runs off
// towards us, to the right. A held pose (one drawing of the run).
// What moves: he bobs at a run's pace on twos (2.9 steps a second, 4 pixels) and comes on,
// sliding right and down and growing a little as he nears; the camera pans with him to the right
// and pushes in a little; a few faint streaks trail off him to the left (the way he came).
(() => {
    const ID = '038', [T0] = Plate.TIMES[ID];
    const FOOT = [912, 985]; // the foot he lands on
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.1,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), uu = Plate.clamp((tt - T0) / (Plate.TIMES[ID][1] - T0));
            const bob = -4 * Math.abs(Math.sin(Math.PI * 2.9 * (tt - T0)));
            const run = { x: 22 * uu, y: 8 * uu + bob, s: 1 + 0.045 * uu, at: FOOT };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.07, Plate.ease(u)), cx: Plate.lerp(724, 800, Plate.ease(u)), cy: Plate.lerp(543, 590, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                // streaks behind him, left of his body, on twos
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
                    const k = Math.floor((tt - T0) * 12 + 1e-6);
                    for (let i = 0; i < 9; i++) {
                        const y = 520 + 430 * hash(i, k % 3 + 1), x1 = 820 + 22 * uu - 20 * hash(i, 5), len = 60 + 110 * hash(i, 6 + k % 2);
                        const gr = g.createLinearGradient(x1 - len, y, x1, y);
                        gr.addColorStop(0, 'rgba(255,240,200,0)'); gr.addColorStop(1, 'rgba(255,240,200,0.16)');
                        g.strokeStyle = gr; g.lineWidth = 2 + 2 * hash(i, 7);
                        g.beginPath(); g.moveTo(x1 - len, y); g.lineTo(x1, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', run);
            });
        },
    });
})();
