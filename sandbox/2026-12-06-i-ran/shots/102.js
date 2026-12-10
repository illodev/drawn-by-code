// 102 · «The first train» (278.42–281.71 s). The first train of the morning goes by the crossing,
// filling the frame; the signal, its lamps and the barrier hold in front of it; the low sun is a
// star above its roof.
// What moves: the car (its own layer) slides right to left at about 1100 px/s. At the first frame it
// stands where the still has it, up to the signal (x 1140); behind the signal the layer is painted in
// (not clean), so what follows it in from the right is the car's clean first 860 pixels (half a door,
// a panel, a window, a panel, cut in the plain panel before the second window) repeated end to end: a
// long commuter car of doors and windows. The sun's rays that cross the car's roof in the still would
// slide with it: on every piece the roof and the top of the side under them (x 680-1240, y 300-392,
// plain and the same all along) are painted from the ray-free stretch 300-640 of the same layer, and
// the sun's star stays put over it all (soft rays in code, 'screen', deterministic, flickering). A
// faint horizontal smear (a ghost copy at low alpha); the frame shudders a pixel or two with the train
// (on ones); the signal's lamps blink in turn, each pair swapping every 0.4 s (Plate.lamps, defined in
// shots/101.js: the film loads every shot).
(() => {
    const ID = '102', [T0] = Plate.TIMES[ID];
    const HEAD = 1140, P = 860, SPEED = 1100; // the still's car up to the signal; the repeated piece; px/s
    const SUN = [935, 186];
    // the roof under the rays, painted from the stretch 300-640: [x0, x1, shift]
    const ROOF = [[680, 1020, 380], [1020, 1240, 720]], RY = [300, 392];
    const h = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
    // each lamp box's lit lens and its dark one (centres), the lens's radius across and down, read under a grid
    const LAMPS = [{ lit: [1220, 615], dark: [1357, 620], r: [28, 28] }, { lit: [1255, 698], dark: [1322, 698], r: [16, 13] }];
    const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    // a piece of the car (plate x 0..w) put at x, its roof under the rays repainted
    const piece = (g, x, w, alpha) => {
        Plate.layer(g, ID, 'train', { x, alpha, clip: rect(x - 1, 240, x + w, 1010) });
        for (const [a, b, d] of ROOF) if (a < w) Plate.layer(g, ID, 'train', { x: x + d, alpha, clip: rect(x + a, RY[0], x + Math.min(b, w), RY[1]) });
    };
    const car = (g, x0, alpha) => {
        piece(g, x0, HEAD, alpha);
        for (let x = x0 + HEAD; x < 1460; x += P) if (x + P > -20) piece(g, x, P, alpha);
    };
    Plate.shot(ID, {
        zmax: 1.004,
        draw(g, t, u) {
            const s = Math.max(0, t - T0), f = Math.round(s * 24);
            const shake = [(h(f) - 0.5) * 2.2, (h(f + 0.5) - 0.5) * 2.6];
            Plate.cam(g, { z: 1.004, cx: 724 + shake[0], cy: 543 + shake[1] }, () => {
                Plate.layer(g, ID, 'bg');
                car(g, -s * SPEED);
                if (s > 0.01) car(g, -s * SPEED + 14, 0.2);
                // the sun's star, over the roof: a core and six rays whose lengths flicker
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    const fl = 0.75 + 0.25 * h(Math.floor(s * 12) + 7);
                    const cg = g.createRadialGradient(SUN[0], SUN[1], 0, SUN[0], SUN[1], 90 * fl);
                    cg.addColorStop(0, 'rgba(255,236,190,0.45)'); cg.addColorStop(1, 'rgba(255,190,120,0)');
                    g.fillStyle = cg; g.fillRect(SUN[0] - 100, SUN[1] - 100, 200, 200);
                    for (let k = 0; k < 6; k++) {
                        const a = k * Math.PI / 3 + 0.5, len = (150 + 90 * h(k + Math.floor(s * 12) * 3)) * fl;
                        const lg = g.createLinearGradient(SUN[0], SUN[1], SUN[0] + Math.cos(a) * len, SUN[1] + Math.sin(a) * len);
                        lg.addColorStop(0, 'rgba(255,220,170,0.35)'); lg.addColorStop(1, 'rgba(255,170,140,0)');
                        g.strokeStyle = lg; g.lineWidth = 3;
                        g.beginPath(); g.moveTo(SUN[0], SUN[1]); g.lineTo(SUN[0] + Math.cos(a) * len, SUN[1] + Math.sin(a) * len); g.stroke();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'front');
                if (Plate.lamps) Plate.lamps(g, ID, 'front', LAMPS, s);
            });
        },
    });
})();
