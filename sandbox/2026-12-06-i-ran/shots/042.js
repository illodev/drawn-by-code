// 042 · «Towards us». The narrow night street between walls and houses: he runs straight at the
// camera down the middle of it. A held pose (one drawing of the run).
// What moves: the camera pushes in on him, 13 %, faster as it goes (he is coming at us); he grows
// a little more than the street (scaled about his landing foot, so he keeps his shadow) and bobs
// at a run's pace on twos (2.9 steps a second, 4 pixels); the street lamps twinkle; a few faint
// streaks fly outward along the road from the vanishing point behind him.
(() => {
    const ID = '042', [T0, T1] = Plate.TIMES[ID];
    const FOOT = [716, 836], VP = [716, 560];
    const LAMPS = [[556, 388, 1.0], [856, 486, 0.7]];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.14,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), k = Math.round((tt - T0) * 12), uu = (tt - T0) / (T1 - T0);
            const bob = -4 * Math.abs(Math.sin(Math.PI * 2.9 * (tt - T0)));
            Plate.cam(g, { z: Plate.lerp(1.0, 1.13, u * u * 0.4 + u * 0.6), cx: Plate.lerp(724, 716, u), cy: Plate.lerp(543, 580, u) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
                    LAMPS.forEach(([x, y, s], i) => {
                        const a = (0.2 + 0.08 * Math.sin(tt * 17 + i * 2)) * s, r = 40 * s;
                        const lg = g.createRadialGradient(x, y, 0, x, y, r);
                        lg.addColorStop(0, 'rgba(255,214,150,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,214,150,0)');
                        g.fillStyle = lg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    });
                    // streaks out of the vanishing point along the road (downward only: in the sky they read as rain), kept off him
                    for (let i = 0; i < 10; i++) {
                        const ang = Math.PI * (0.12 + 0.76 * hash(i, k % 3 + 1)), d0 = 260 + 300 * hash(i, k % 3 + 2), len = 90 + 160 * hash(i, k % 3 + 3);
                        const x0 = VP[0] + Math.cos(ang) * d0, y0 = VP[1] + Math.sin(ang) * d0 * 0.8;
                        const x1 = VP[0] + Math.cos(ang) * (d0 + len), y1 = VP[1] + Math.sin(ang) * (d0 + len) * 0.8;
                        const gr = g.createLinearGradient(x0, y0, x1, y1);
                        gr.addColorStop(0, 'rgba(200,205,235,0)'); gr.addColorStop(1, 'rgba(200,205,235,0.14)');
                        g.strokeStyle = gr; g.lineWidth = 1.5 + 2 * hash(i, 7);
                        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', { s: 1 + 0.06 * uu, at: FOOT, y: bob });
            });
        },
    });
})();
