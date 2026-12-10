// 040 · «The road at speed». He runs left along the night street, past the lit shop window and a
// parked bicycle, under a street lamp. A held pose (one drawing of the run, mid-stride).
// What moves: the camera travels left with him (from the still's framing, a pan of 38 pixels as it closes in 8 %: more would bare the painted-in wall behind his back), so he holds
// his place in the frame while the street slides right behind him; he bobs at a run's pace on
// twos (2.9 steps a second, 4 pixels); faint speed streaks trail off behind him to the right,
// a new set every drawing; the lamp's glow breathes a little.
(() => {
    const ID = '040', [T0, T1] = Plate.TIMES[ID];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), k = Math.round((tt - T0) * 12), uu = (t - T0) / (T1 - T0);
            const bob = -4 * Math.abs(Math.sin(Math.PI * 2.9 * (tt - T0)));
            const pan = Plate.lerp(0, -38, uu); // the camera's travel (on ones, linear: a dolly at speed), from the still's framing
            Plate.cam(g, { z: Plate.lerp(1.0, 1.08, uu), cx: 724 + pan, cy: Plate.lerp(543, 570, uu) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
                    // the lamp's glow (the still's lamp at 330, 20)
                    const lg = g.createRadialGradient(332, 22, 0, 332, 22, 120);
                    lg.addColorStop(0, 'rgba(255,200,120,' + (0.16 + 0.04 * Math.sin(tt * 9)).toFixed(3) + ')');
                    lg.addColorStop(1, 'rgba(255,200,120,0)');
                    g.fillStyle = lg; g.fillRect(212, 0, 240, 142);
                    // speed streaks behind him (right of his back), at his height
                    for (let i = 0; i < 12; i++) {
                        const y = 330 + 640 * hash(i, k % 4 + 1), x0 = 780 + pan + 260 * hash(i, k % 4 + 2), len = 120 + 260 * hash(i, k % 4 + 3);
                        const gr = g.createLinearGradient(x0, y, x0 + len, y);
                        gr.addColorStop(0, 'rgba(230,220,200,0.2)'); gr.addColorStop(1, 'rgba(230,220,200,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.5 + 2.5 * hash(i, k % 4 + 5);
                        g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: pan, y: bob });
            });
        },
    });
})();
