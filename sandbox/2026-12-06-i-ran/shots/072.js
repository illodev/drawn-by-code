// 072 · «The crane game» (196.04–199.29 s). The two of them behind the machine's glass among the
// plushies, she waving, he at the joystick, the claw hanging above her head.
// What moves: a slow push in (1.00 → 1.05); the claw sways a degree or so about its cable's top (on
// twos); the bulbs up the machine's posts blink in a chase (in code); each of them blinks once.
// Held: her waving hand (the arm meets the sleeve and the ledge across flat skin at the elbow: no clean
// cut, so it is not moved) and their bodies (the plushies in front are in the same layer: no breath).
(() => {
    const ID = '072', [T0] = Plate.TIMES[ID];
    // the bulbs up the left and right posts (read on the still)
    const BULBS = [[318, 32], [313, 120], [302, 212], [292, 305], [283, 402], [274, 505], [265, 608], [258, 716], [247, 833],
        [1295, 85], [1307, 200], [1327, 318], [1340, 442], [1360, 580], [1378, 722], [1394, 880]];
    // the eyes' openings, read under a grid: hers, then his
    const HER = [[[688, 436], [700, 426], [716, 426], [728, 434], [732, 450], [730, 468], [720, 478], [706, 479], [694, 470], [688, 455]],
        [[775, 437], [785, 425], [805, 421], [825, 427], [835, 437], [832, 460], [817, 476], [800, 478], [787, 470], [785, 450]]];
    const HIS = [[[1074, 388], [1082, 380], [1095, 378], [1106, 384], [1108, 398], [1102, 410], [1088, 415], [1077, 408], [1072, 398]],
        [[1002, 392], [1012, 386], [1026, 390], [1031, 402], [1027, 415], [1015, 420], [1004, 412]]];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), ts = tw - T0, e = Plate.ease(u);
            Plate.cam(g, { z: Plate.lerp(1, 1.05, e), cx: Plate.lerp(724, 740, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.px(g, ID, () => {
                    g.save(); g.globalCompositeOperation = 'screen';
                    BULBS.forEach(([x, y], i) => {
                        const on = (Math.floor(ts * 6) + i) % 3 === 0 ? 1 : 0.18;       // a chase up the posts
                        const col = i % 2 ? '255,120,110' : '255,245,220';
                        const r = g.createRadialGradient(x, y, 0, x, y, 30);
                        r.addColorStop(0, 'rgba(' + col + ',' + (0.75 * on).toFixed(3) + ')'); r.addColorStop(0.35, 'rgba(' + col + ',' + (0.25 * on).toFixed(3) + ')'); r.addColorStop(1, 'rgba(' + col + ',0)');
                        g.fillStyle = r; g.fillRect(x - 30, y - 30, 60, 60);
                    });
                    g.restore();
                });
                Plate.layer(g, ID, 'fig');
                Plate.layer(g, ID, 'claw', { r: 0.02 * Math.sin(ts * 1.9), at: [726, 0] });
                Plate.px(g, ID, () => {
                    const kh = Plate.blink(t, T0 + 1.2), kb = Plate.blink(t, T0 + 2.1);
                    for (const eye of HER) Plate.lid(g, { eye, k: kh, skin: Plate.colour(ID, 'fig', 760, 470), ink: '#2a211f' });
                    for (const eye of HIS) Plate.lid(g, { eye, k: kb, skin: Plate.colour(ID, 'fig', 1060, 418), ink: '#2a211f' });
                });
            });
        },
    });
})();
