// 071 · «The last train» (192.75–196.04 s). Inside the carriage at night: she kneels on the seat with
// her hands on the window, he sits beside her looking at her; the town's lights outside.
// What moves: the carriage rocks (the whole frame 1–2 px, on twos) under a slow push in (1.02 → 1.05);
// the town's lights slide past in the windows (soft streaks in code, clipped to the glass and drawn
// under the two of them: the windows cannot be cut as layers without taking her with them); the hand
// straps sway a little, each in turn (layers turned about where they hang from the rail); the two of
// them breathe (1 px, on twos); he blinks once.
(() => {
    const ID = '071', [T0] = Plate.TIMES[ID];
    const hash = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    const STRAPS = [88, 247, 409, 570, 727, 885, 1040, 1197, 1357];          // read on the still
    const GLASS = [[112, 400, 655, 742], [808, 400, 1062, 742], [1078, 400, 1335, 742]];
    const EYE = [[818, 582], [826, 578], [836, 580], [844, 586], [843, 598], [836, 608], [826, 610], [819, 603], [816, 592]];
    const COLS = ['255,214,140', '255,190,120', '255,240,200', '200,220,255'];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), ts = tw - T0, e = Plate.ease(u);
            const rx = 1.3 * Math.sin(ts * 5.1) + 0.6 * Math.sin(ts * 11.3), ry = 1.1 * Math.sin(ts * 7.3 + 1);
            Plate.cam(g, { z: Plate.lerp(1.02, 1.05, e), cx: 724 + rx, cy: Plate.lerp(543, 530, e) + ry }, () => {
                Plate.layer(g, ID, 'bg');
                // the town going by: streaks of light sliding left (on ones), each window its own set
                Plate.px(g, ID, () => {
                    GLASS.forEach(([x0, y0, x1, y1], w) => {
                        g.save();
                        g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
                        g.globalCompositeOperation = 'screen';
                        const span = x1 - x0 + 200;
                        for (let i = 0; i < 30; i++) {
                            const a = hash(w * 61 + i), b = hash(w * 17 + i * 3 + 1), c = hash(w * 5 + i * 7 + 2);
                            const y = 555 + 180 * b, len = 24 + 50 * c, sp = 520 + 260 * b;           // nearer lights lower and faster
                            const x = x1 + 100 - ((a * span + sp * (t - T0)) % span);
                            const gr = g.createLinearGradient(x, 0, x + len, 0), col = COLS[i % 4], al = (0.25 + 0.35 * c).toFixed(3);
                            gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(0.5, 'rgba(' + col + ',' + al + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
                            g.fillStyle = gr; g.fillRect(x, y - 1.5 - c, len, 3 + 2 * c);
                        }
                        g.restore();
                    });
                });
                // the straps, swaying a little in turn
                STRAPS.forEach((x, i) => Plate.layer(g, ID, 'strap' + i, { r: 0.006 * Math.sin(ts * 3.2 - i * 0.7), at: [x, 90] }));
                const body = { y: Plate.breath(tw, 3.4) };
                Plate.layer(g, ID, 'fig', body);
                const k = Plate.blink(t, T0 + 1.6), skin = Plate.colour(ID, 'fig', 810, 600);
                Plate.on(g, ID, 'fig', body, () => Plate.lid(g, { eye: EYE, k, skin, ink: '#2a211f' }));
            });
        },
    });
})();
