// 046 · «Under the bridge». Night by the river, under the railway bridge: he leans on a lit
// vending machine in the bridge's shadow, the bag in his hand, the town's lights across the water.
// What moves: the vending machine's light flickers (twice, a drawing or two dim, the alcove
// dimming with it); the lights on the water shimmer (short warm dashes redrawn every drawing
// along the reflections); the bridge's lamps twinkle; he breathes; the camera pushes in slowly
// and drifts towards him.
(() => {
    const ID = '046', [T0, T1] = Plate.TIMES[ID];
    const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const LAMPS = [[748, 120, 1.0], [1170, 370, 0.8], [1330, 466, 0.6], [1415, 516, 0.5]];
    // the reflections' columns under the far windows (x), and the band of water they shimmer in (y)
    const COLS = [835, 870, 905, 945, 985, 1110, 1140, 1170, 1210, 1235, 1265, 1300, 1330, 1390];
    const DIM = [[0.9, 1.05], [2.3, 2.42]]; // the flickers: from, to (seconds into the shot)
    Plate.shot(ID, {
        zmax: 1.08,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0, k = Math.round(s * 12);
            const dim = DIM.some(([a, b]) => s >= a && s < b) ? 1 : 0;
            Plate.cam(g, { z: Plate.lerp(1.0, 1.07, Plate.ease(u)), cx: Plate.lerp(724, 640, Plate.ease(u)), cy: Plate.lerp(543, 600, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', { y: Plate.breath(tt, 3.6) });
                Plate.px(g, ID, () => {
                    g.save();
                    // the flicker: the machine's face and the light it throws, dimmed
                    if (dim) {
                        g.globalCompositeOperation = 'multiply';
                        const d = g.createRadialGradient(350, 700, 40, 350, 700, 300);
                        d.addColorStop(0, 'rgb(150,150,165)'); d.addColorStop(1, 'rgb(255,255,255)');
                        g.fillStyle = d; g.fillRect(50, 400, 600, 600);
                    } else {
                        g.globalCompositeOperation = 'screen';
                        const d = g.createRadialGradient(350, 640, 20, 350, 640, 200);
                        d.addColorStop(0, 'rgba(255,240,215,0.07)'); d.addColorStop(1, 'rgba(255,240,215,0)');
                        g.fillStyle = d; g.fillRect(150, 440, 400, 400);
                    }
                    g.globalCompositeOperation = 'screen';
                    LAMPS.forEach(([x, y, m], i) => {
                        const a = (0.2 + 0.08 * Math.sin(s * 9 + i * 1.9)) * m, r = 34 * m + 10;
                        const lg = g.createRadialGradient(x, y, 0, x, y, r);
                        lg.addColorStop(0, 'rgba(255,210,150,' + a.toFixed(3) + ')'); lg.addColorStop(1, 'rgba(255,210,150,0)');
                        g.fillStyle = lg; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                    });
                    // the shimmer on the water (x 815–1430, y 835–985), a new set of dashes every drawing
                    g.lineCap = 'round';
                    COLS.forEach((x, i) => {
                        for (let j = 0; j < 5; j++) {
                            const y = 840 + 140 * hash(i * 7 + j, 1) + 4 * hash(i * 7 + j, k + 2), w = 6 + 16 * hash(i * 7 + j, k + 3);
                            const xx = x + 18 * (hash(i * 7 + j, k + 4) - 0.5), a = 0.12 + 0.3 * hash(i * 7 + j, k + 5);
                            g.strokeStyle = 'rgba(255,196,120,' + a.toFixed(3) + ')'; g.lineWidth = 2;
                            g.beginPath(); g.moveTo(xx - w / 2, y); g.lineTo(xx + w / 2, y); g.stroke();
                        }
                    });
                    g.restore();
                });
            });
        },
    });
})();
