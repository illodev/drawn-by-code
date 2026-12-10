// 103 · «The store in the morning» (285.00–288.33 s). The convenience store by day, nobody about:
// the gumball machines, a bicycle against the window, the oden board, the mat at the door; the
// shadows of a tree out of frame dapple its walls and the pavement.
// What moves: the camera eases in and slides right along the front (zoom 1.0 → 1.045, 46 px); the leaf
// shadows sway: sprays of pointed leaves in code (four or five leaves from a stalk, as the still's
// flecks are shaped), soft, 'multiply' at low alpha over the still's own dappling, in clumps that move
// together as branches do, on twos; a soft glint of the sky slides across the door's glass ('screen',
// against the camera's slide).
(() => {
    const ID = '103', [T0] = Plate.TIMES[ID];
    const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // where the dappling falls in the still: the wall above the fascia, the side wall, the pavement
    const ZONES = [[0, 0, 640, 150, 40], [1190, 30, 1448, 600, 56], [720, 880, 1448, 1086, 40]];
    const BLOBS = [];
    ZONES.forEach(([x0, y0, x1, y1, n], z) => {
        for (let i = 0; i < n; i++) {
            const k = z * 100 + i;
            BLOBS.push({ x: x0 + h(k) * (x1 - x0), y: y0 + h(k + 0.31) * (y1 - y0), len: 11 + 12 * h(k + 0.57), n: 4 + Math.floor(h(k + 0.83) * 2), a: h(k + 0.11) * 6.3, clump: Math.floor(h(k + 0.71) * 5) });
        }
    });
    Plate.shot(ID, {
        zmax: 1.045,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0) - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, e), cx: Plate.lerp(724, 770, e), cy: 543 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save();
                    g.globalCompositeOperation = 'multiply';
                    g.filter = 'blur(2.5px)';
                    g.fillStyle = 'rgba(70,58,74,0.2)';
                    // a spray: n pointed leaves from one stalk, spread over a little more than half a turn
                    const leaf = (x, y, len, a) => {
                        const c = Math.cos(a), s2 = Math.sin(a), w = len * 0.34, px = (u, v) => [x + c * u - s2 * v, y + s2 * u + c * v];
                        const [x0, y0] = px(0, 0), [x1, y1] = px(len, 0), [ax, ay] = px(len * 0.45, -w), [bx, by] = px(len * 0.45, w);
                        g.moveTo(x0, y0); g.quadraticCurveTo(ax, ay, x1, y1); g.quadraticCurveTo(bx, by, x0, y0);
                    };
                    for (const b of BLOBS) {
                        const ph = b.clump * 1.7, sw = Math.sin(tt * 1.6 + ph) + 0.4 * Math.sin(tt * 3.1 + ph * 2);
                        const x = b.x + 8 * sw, y = b.y + 3 * Math.sin(tt * 1.2 + ph), a = b.a + 0.08 * sw;
                        g.beginPath();
                        for (let i = 0; i < b.n; i++) leaf(x, y, b.len * (0.8 + 0.3 * h(i + b.x)), a + (i - (b.n - 1) / 2) * 0.75);
                        g.fill();
                    }
                    g.restore();
                    // a glint of the sky across the door's glass
                    g.save();
                    g.beginPath(); g.rect(800, 418, 245, 352); g.clip();
                    g.globalCompositeOperation = 'screen';
                    g.filter = 'blur(10px)';
                    const gx = Plate.lerp(1000, 820, e);
                    g.fillStyle = 'rgba(255,240,220,0.10)';
                    g.beginPath(); g.moveTo(gx, 418); g.lineTo(gx + 60, 418); g.lineTo(gx - 40, 770); g.lineTo(gx - 100, 770); g.closePath(); g.fill();
                    g.restore();
                });
            });
        },
    });
})();
