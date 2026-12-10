// 044 · «The footbridge». Low, looking up: he runs left under the footbridge, the bag swinging in
// his hand, the lamps and the crossing's pole against the night sky. A held pose (one drawing of
// the run).
// What moves: he bobs at a run's pace on twos (2.9 steps a second, 4 pixels, down: he runs off
// the frame's foot) and gains a little on the camera (14 pixels left); the camera travels left
// with him and pushes in; speed streaks whip right behind him (on twos); the lamps' glows breathe.
(() => {
    const ID = '044', [T0, T1] = Plate.TIMES[ID];
    const LAMPS = [[560, 215, 1.0], [1298, 40, 1.2]];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), k = Math.round((tt - T0) * 12), uu = (t - T0) / (T1 - T0);
            const bob = 4 * Math.abs(Math.sin(Math.PI * 2.9 * (tt - T0)));
            Plate.cam(g, { z: Plate.lerp(1.0, 1.07, uu), cx: Plate.lerp(724, 690, uu), cy: Plate.lerp(543, 560, uu) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
                    LAMPS.forEach(([x, y, s], i) => {
                        const a = (0.07 + 0.04 * Math.sin(tt * 13 + i * 2.4)) * s, r = 60 * s; // over the still's own star, so faint
                        const lg = g.createRadialGradient(x, y, 0, x, y, r);
                        lg.addColorStop(0, 'rgba(255,228,180,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,228,180,0)');
                        g.fillStyle = lg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    });
                    // streaks behind him: right of his body, low in the frame
                    for (let i = 0; i < 12; i++) {
                        const y = 640 + 440 * hash(i, k % 4 + 1), x0 = 520 + 700 * hash(i, k % 4 + 2) - 14 * uu, len = 140 + 300 * hash(i, k % 4 + 3);
                        const gr = g.createLinearGradient(x0, y, x0 + len, y);
                        gr.addColorStop(0, 'rgba(210,215,240,0.18)'); gr.addColorStop(1, 'rgba(210,215,240,0)');
                        g.strokeStyle = gr; g.lineWidth = 1.5 + 2.5 * hash(i, k % 4 + 5);
                        g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + len, y); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { x: -14 * uu, y: bob });
                Plate.layer(g, ID, 'hair', { x: -14 * uu, y: bob });
            });
        },
    });
})();
