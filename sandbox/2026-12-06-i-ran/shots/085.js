// 085 · «Alone». He stands with his back to us on the rooftop's edge, the bag in his hand, under the
// pink cloud and its two beams. What moves: a slow tilt up from him towards the cloud; he breathes
// (his figure, cut by hand, on twos: the hand and the bag go with him); the beams shimmer (their brightness
// wavers, each on its own beat); motes of light fall slowly from the cloud (in code, on twos).
(() => {
    const ID = '085', [T0] = Plate.TIMES[ID];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const BEAMS = [[405, 250, 1040, 22], [998, 250, 1040, 22]]; // x, top, foot, half-width
    // the cross-filter stars in the light under the cloud, read under a grid (the trace makes them blobs): x, y, size
    const STARS = [[665, 320, 1], [632, 345, 0.8], [786, 352, 1], [700, 355, 0.7], [786, 299, 0.6], [626, 426, 1], [805, 429, 0.9],
        [620, 502, 0.8], [802, 506, 1], [752, 576, 0.7], [621, 609, 1], [684, 648, 0.7], [767, 652, 0.7], [622, 716, 1], [640, 835, 0.8]];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), s = tt - T0, e = Plate.ease(u);
            Plate.cam(g, { z: 1.05, cx: 724, cy: Plate.lerp(560, 470, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    // the beams are the plate's: over each, a little more light that wavers on its own beat
                    BEAMS.forEach(([x, y0, y1, w], i) => {
                        const a = 0.1 + 0.07 * Math.sin(s * (3.1 + i * 1.3) + i * 2) + 0.03 * hash(i * 50 + Math.round(s * 12));
                        const cy = 720, ry = (y1 - y0) / 2 + 60;
                        g.save(); g.translate(x, cy); g.scale(1, ry / w);
                        const sh = g.createRadialGradient(0, 0, 1, 0, 0, w);
                        sh.addColorStop(0, `rgba(255,185,110,${a})`); sh.addColorStop(0.35, `rgba(255,175,105,${a * 0.45})`); sh.addColorStop(1, 'rgba(255,190,140,0)');
                        g.fillStyle = sh; g.fillRect(-w, -w, 2 * w, 2 * w); g.restore();
                    });
                    g.globalCompositeOperation = 'lighter';
                    STARS.forEach(([x, y, k], i) => {
                        const a = 0.55 + 0.35 * Math.sin(s * (2.3 + 1.7 * hash(i + 40)) + 6 * hash(i)), r = 5 * k, ray = 10 * k;
                        const gl = g.createRadialGradient(x, y, 0, x, y, r);
                        gl.addColorStop(0, `rgba(255,225,165,${a})`); gl.addColorStop(0.4, `rgba(220,150,80,${0.5 * a})`); gl.addColorStop(1, 'rgba(200,130,60,0)');
                        g.fillStyle = gl; g.fillRect(x - r, y - r, 2 * r, 2 * r);
                        for (const [dx, dy, l] of [[1, 0, 1], [0, 1, 1], [0.7, 0.7, 0.5], [0.7, -0.7, 0.5]]) {
                            const ex = dx * ray * l, ey = dy * ray * l, rg = g.createLinearGradient(x - ex, y - ey, x + ex, y + ey);
                            rg.addColorStop(0, 'rgba(255,220,170,0)'); rg.addColorStop(0.5, `rgba(255,205,140,${a * 0.7})`); rg.addColorStop(1, 'rgba(255,220,170,0)');
                            g.strokeStyle = rg; g.lineWidth = 1;
                            g.beginPath(); g.moveTo(x - ex, y - ey); g.lineTo(x + ex, y + ey); g.stroke();
                        }
                    });
                    // motes falling from under the cloud, slowly, twinkling
                    for (let i = 0; i < 30; i++) {
                        const life = 3 + 2 * hash(i + 3), ph = s / life + hash(i), age = ph - Math.floor(ph), gen = Math.floor(ph);
                        const x = 600 + 260 * hash(i * 11 + gen) + 12 * Math.sin(age * 5 + i), y = 300 + 480 * age + 60 * hash(i * 5 + gen);
                        const al = Math.sin(Math.PI * age) * (0.3 + 0.35 * hash(i * 7 + Math.round(s * 12))), rr = 0.6 + 0.9 * hash(i + 21);
                        const r = g.createRadialGradient(x, y, 0, x, y, rr * 3);
                        r.addColorStop(0, `rgba(255,225,170,${al})`); r.addColorStop(1, 'rgba(255,205,150,0)');
                        g.fillStyle = r; g.fillRect(x - rr * 3, y - rr * 3, rr * 6, rr * 6);
                    }
                    g.restore();
                });
                // he stands in front of the light
                const by = 1.4 * Plate.breath(tt, 3.6);
                Plate.layer(g, ID, 'fig', { y: by });
            });
        },
    });
})();
