// 090 · «The look» (242.13–245.42 s). Face to face in the air, hands joined: they look at each other.
// What moves: a slow push in; both breathe (the figure layer, on twos; the joined hands are not
// touched and move only with it); he blinks, then she does, not together; the free locks of her
// long hair lift a little and settle (a split part turned about where it leaves the mass); motes
// drift in the warm dark behind them.
(() => {
    const ID = '090', [T0] = Plate.TIMES[ID];
    const hs = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
    // the eyes' openings, read under a grid (engine/reference.mjs grid)
    const HIS = [[578, 300], [585, 291], [596, 287], [606, 288], [608, 296], [603, 310], [597, 325], [592, 331], [585, 322], [579, 310]];
    const HERS = [[943, 366], [952, 361], [962, 362], [972, 368], [980, 378], [978, 390], [970, 398], [960, 403], [950, 404], [946, 396], [944, 384]];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0), e = Plate.ease(u), s = tt - T0;
            const body = { y: 1.4 * Plate.breath(tt, 3.3) };
            const lift = -0.02 * (0.5 - 0.5 * Math.cos((s / 2.9) * Math.PI * 2));
            Plate.cam(g, { z: Plate.lerp(1.006, 1.045, e), cx: Plate.lerp(724, 760, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    for (let i = 0; i < 18; i++) {
                        const x = hs(i, 1) * 1448 + 10 * Math.sin(t * 0.4 + i), y = 1100 - ((hs(i, 2) * 1150 + (t - T0) * (10 + 14 * hs(i, 3))) % 1150);
                        const r = 6 + 16 * hs(i, 4), al = 0.06 + 0.06 * Math.sin(t * (1.2 + 2 * hs(i, 5)) + i);
                        const m = g.createRadialGradient(x, y, 0, x, y, r);
                        m.addColorStop(0, `rgba(255,220,170,${al})`); m.addColorStop(1, 'rgba(255,220,170,0)');
                        g.fillStyle = m; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
                    }
                    g.restore();
                });
                Plate.layer(g, ID, 'fig', body);
                Plate.layer(g, ID, 'tips', { y: body.y, r: lift, at: [1180, 645] });
                Plate.on(g, ID, 'fig', body, () => {
                    Plate.lid(g, { eye: HIS, k: Plate.blink(t, T0 + 0.85), skin: Plate.colour(ID, 'fig', 570, 322), ink: '#2a211f' });
                    Plate.lid(g, { eye: HERS, k: Plate.blink(t, T0 + 2.05), skin: Plate.colour(ID, 'fig', 985, 420), ink: '#3a1f19' });
                });
            });
        },
    });
})();
