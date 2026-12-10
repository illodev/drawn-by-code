// 076 · «The ice-cream chest». She leans over the shop's chest and reaches in for a soda lolly;
// he waits behind it. What moves: a slow push in on her; the chest's cold breathes out (pale
// wisps rising and drifting over the rim, in code); he breathes; she blinks, then he does.
// She does not move as a figure: her fingers are in the lollies and her other hand on the rim.
(() => {
    const ID = '076', [T0] = Plate.TIMES[ID];
    const HER = [
        [[697, 308], [712, 301], [730, 303], [738, 315], [735, 328], [720, 334], [704, 330], [697, 320]],
        [[768, 292], [790, 280], [812, 277], [826, 280], [818, 295], [805, 304], [785, 306], [772, 302]],
    ];
    const HIS = [
        [[1127, 377], [1134, 369], [1145, 368], [1151, 378], [1151, 390], [1142, 395], [1132, 393], [1127, 386]],
        [[1168, 371], [1177, 364], [1190, 366], [1193, 380], [1187, 389], [1176, 392], [1168, 385]],
    ];
    const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), him = { y: 1.2 * Plate.breath(tt, 3.3) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.055, Plate.ease(u)), cx: Plate.lerp(724, 740, Plate.ease(u)), cy: Plate.lerp(543, 500, Plate.ease(u)) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig');
                Plate.layer(g, ID, 'riku', him);
                Plate.on(g, ID, 'riku', him, () => {
                    const k = Plate.blink(t, T0 + 2.15), skin = Plate.colour(ID, 'riku', 1160, 400);
                    for (const eye of HIS) Plate.lid(g, { eye, k, skin, ink: '#1f1a1c', w: 1.3 });
                });
                Plate.px(g, ID, () => {
                    const k = Plate.blink(t, T0 + 1.1), skin = Plate.colour(ID, 'fig', 760, 330);
                    for (const eye of HER) Plate.lid(g, { eye, k, skin, ink: '#3a2420' });
                    // the chest's cold: wisps rising off the lollies and over the rim, on twos
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 14; i++) {
                        const life = 2.6 + 1.2 * hash(i), ph = (tt - T0) / life + hash(i + 40), a = ph - Math.floor(ph);
                        const x = 430 + 1000 * hash(i + 7) + 30 * Math.sin(a * 3 + i), y = 800 - 190 * a - 40 * hash(i + 3);
                        const op = 0.16 * Math.sin(Math.PI * a), rx = 70 + 50 * hash(i + 9), ry = 16 + 10 * a;
                        const r = g.createRadialGradient(x, y, 2, x, y, rx);
                        r.addColorStop(0, `rgba(215,230,240,${op})`); r.addColorStop(1, 'rgba(215,230,240,0)');
                        g.fillStyle = r; g.save(); g.translate(x, y); g.scale(1, ry / rx); g.translate(-x, -y);
                        g.fillRect(x - rx, y - rx, 2 * rx, 2 * rx); g.restore();
                    }
                    g.restore();
                });
            });
        },
    });
})();
