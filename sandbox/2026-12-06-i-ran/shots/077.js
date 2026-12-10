// 077 · «The crossing». Night, the two of them with their lollies behind the lowered barrier.
// What moves: a slow drift right and in, along the arm; each breathes on twos, her phase apart from
// his; a blink each, at different moments; the crossing's lamps on the arm blink in turn, one then
// the other (a red glow on twos, never both lit), with a faint red wash on them from the lit one.
(() => {
    const ID = '077', [T0] = Plate.TIMES[ID];
    const HER = [
        [[530, 335], [542, 327], [560, 325], [573, 330], [576, 343], [570, 356], [555, 361], [540, 357], [532, 348]],
        [[612, 332], [622, 324], [636, 323], [645, 330], [645, 345], [638, 356], [624, 358], [614, 350]],
    ];
    const HIS = [
        [[908, 345], [918, 338], [934, 338], [942, 345], [941, 360], [932, 368], [918, 368], [910, 360]],
        [[972, 345], [984, 338], [1000, 339], [1008, 346], [1006, 360], [996, 368], [982, 368], [974, 360]],
    ];
    const LAMPS = [[878, 877], [1320, 860]];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0);
            const him = { y: 1.4 * Plate.breath(tt, 3.3) }, her = { y: 1.4 * Plate.breath(tt + 1.3, 3.0) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.045, Plate.ease(u)), cx: Plate.lerp(724, 760, Plate.ease(u)), cy: 560 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', him);
                Plate.on(g, ID, 'fig', him, () => {
                    const k = Plate.blink(t, T0 + 2.3), skin = Plate.colour(ID, 'fig', 955, 385);
                    for (const eye of HIS) Plate.lid(g, { eye, k, skin, ink: '#1f1a1c', w: 2 });
                });
                Plate.layer(g, ID, 'akane', her);
                Plate.on(g, ID, 'akane', her, () => {
                    const k = Plate.blink(t, T0 + 1.05), skin = Plate.colour(ID, 'akane', 590, 380);
                    for (const eye of HER) Plate.lid(g, { eye, k, skin, ink: '#3a2420', w: 2 });
                });
                Plate.layer(g, ID, 'barrier');
                // the lamps: each lit for half a second in turn
                Plate.px(g, ID, () => {
                    const ph = Math.floor((tt - T0) / 0.5);
                    const [x, y] = LAMPS[ph % 2];
                    g.save(); g.globalCompositeOperation = 'lighter';
                    let r = g.createRadialGradient(x, y, 2, x, y, 60);
                    r.addColorStop(0, 'rgba(255,120,90,0.85)'); r.addColorStop(0.25, 'rgba(255,60,40,0.35)'); r.addColorStop(1, 'rgba(255,40,30,0)');
                    g.fillStyle = r; g.fillRect(x - 60, y - 60, 120, 120);
                    g.globalCompositeOperation = 'screen';
                    r = g.createRadialGradient(x, y, 20, x, y, 520);
                    r.addColorStop(0, 'rgba(150,30,30,0.16)'); r.addColorStop(1, 'rgba(150,30,30,0)');
                    g.fillStyle = r; g.fillRect(0, 0, 1448, 1086);
                    g.restore();
                });
            });
        },
    });
})();
