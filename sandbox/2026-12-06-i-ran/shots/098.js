// 098 · «The curve of the world» (265.25–268.54 s). Out among the stars above the curve of the
// Earth they run hand in hand, a ring of light under their feet.
// A held pose: the pair is one layer that bobs on twos at a run's pace (2.9 steps a second) and
// drifts left, the way they run, while the camera pushes in a little and travels left with them,
// so the Earth slides beneath; at every second step a new ring opens from under their feet and
// fades (the still's ring, read under a grid: centre, size, tilt, flattening); the brightest stars
// twinkle.
// The still has three small marks at its top edge that are not part of the picture (a rounded bar
// at x 170–215, a ring at x 715–735, a bar at x 1230–1275): they are painted out with the sky.
// 098b («nearer») is a second framing of this plate: it draws the same scene (globalThis.I_RAN_098),
// so the pair's drift and the rings run on across the cut.
(() => {
    const ID = '098', [T0, T1] = Plate.TIMES[ID], END = Plate.TIMES['098b'][1];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    const ring = (g, x, y, rx, ry, rot, a) => {
        g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
        for (const [w, k] of [[16, 0.08], [8, 0.18], [3.5, 0.42], [1.4, 0.9]]) { g.lineWidth = w; g.strokeStyle = `rgba(225,240,255,${a * k})`; g.stroke(); }
    };
    const RING = [685, 393, 260, 25, -0.07], STEP = 1 / 2.9, DRIFT = -16 / (T1 - T0);   // pixels a second
    const STARS = [[160, 150], [168, 218], [375, 318], [328, 340], [975, 142], [1390, 232], [1140, 303], [1058, 472], [540, 538], [968, 603], [85, 640], [262, 642], [1388, 587], [237, 500], [1412, 140], [295, 93]];
    const MARKS = [[164, 4, 58, 26], [709, 4, 32, 30], [1224, 6, 58, 24]];
    const scene = (g, t) => {
        const tt = Plate.twos(t, T0), dx = DRIFT * (tt - T0), bob = -4 * Math.abs(Math.sin(Math.PI * (tt - T0) / STEP));
        Plate.layer(g, ID, 'bg');
        Plate.px(g, ID, () => {
            for (const [x, y, w, h] of MARKS) {
                g.fillStyle = Plate.colour(ID, 'bg', x - 8, y + h / 2);
                g.filter = 'blur(2px)'; g.fillRect(x, y, w, h); g.filter = 'none';
            }
            g.save(); g.globalCompositeOperation = 'screen';
            STARS.forEach(([x, y], i) => {
                const k = Math.max(0, Math.sin(t * (2.5 + 2 * hs(i, 1)) + i * 1.7)), L = 4 + 7 * k;
                g.strokeStyle = `rgba(235,240,255,${0.5 * k})`; g.lineWidth = 1.1;
                g.beginPath(); g.moveTo(x - L, y); g.lineTo(x + L, y); g.moveTo(x, y - L); g.lineTo(x, y + L); g.stroke();
            });
            for (let i = -2; i < 18; i++) {
                const born = T0 + i * 2 * STEP, v = (tt - born) / 1.1;
                if (v < 0 || v > 1) continue;
                const sc = 0.45 + 0.75 * Math.sqrt(v), a = (v < 0.12 ? v / 0.12 : 1 - (v - 0.12) / 0.88) * 0.75;
                ring(g, RING[0] + DRIFT * (born - T0), RING[1], RING[2] * sc, RING[3] * sc, RING[4], a);
            }
            g.restore();
        });
        const pair = { x: dx, y: bob };
        Plate.layer(g, ID, 'fig', pair);
        return dx;
    };
    globalThis.I_RAN_098 = { scene, DRIFT, T0, END };
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            Plate.cam(g, { z: Plate.lerp(1.006, 1.05, Plate.ease(u)), cx: 724 + DRIFT * (t - T0), cy: Plate.lerp(543, 530, Plate.ease(u)) }, () => scene(g, t));
        },
    });
})();
