// 073 · «The photo booth · 1». Inside the booth they both make a V sign at the lens. The booth's
// flash goes off (the frame white for one frame, back over three) and they blink just after it.
// What moves: a slight push in; each breathes on twos (her phase apart from his); the flash; a blink
// each, his a drawing before hers. The hands are the still's and move only with their figure's breath.
(() => {
    const ID = '073', [T0] = Plate.TIMES[ID];
    const FLASH = T0 + 0.25;
    // the eyes' openings, read under a grid (his taken up over the whole thickness of the upper lash)
    const HER = [
        [[418, 590], [428, 577], [450, 572], [472, 576], [478, 590], [478, 612], [470, 630], [450, 638], [430, 632], [420, 615]],
        [[530, 585], [545, 575], [565, 572], [580, 580], [585, 600], [582, 622], [570, 636], [548, 638], [534, 628], [528, 605]],
    ];
    const HIS = [
        [[870, 543], [883, 525], [905, 521], [922, 529], [928, 555], [921, 573], [900, 581], [885, 576], [874, 561]],
        [[967, 538], [983, 522], [1005, 519], [1027, 529], [1033, 555], [1021, 573], [995, 579], [978, 573], [969, 558]],
    ];
    Plate.shot(ID, {
        zmax: 1.05,
        draw(g, t, u) {
            const tt = Plate.twos(t, T0);
            const him = { y: 1.5 * Plate.breath(tt, 3.2) }, her = { y: 1.5 * Plate.breath(tt + 1.1, 3.0) };
            Plate.cam(g, { z: Plate.lerp(1.0, 1.04, Plate.ease(u)), cx: 724, cy: 560 }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', him);
                Plate.on(g, ID, 'fig', him, () => {
                    const k = Plate.blink(t, T0 + 0.58), skin = Plate.colour(ID, 'fig', 950, 565);
                    for (const eye of HIS) Plate.lid(g, { eye, k, skin, ink: '#1f1a1c' });
                });
                Plate.layer(g, ID, 'akane', her);
                Plate.on(g, ID, 'akane', her, () => {
                    const k = Plate.blink(t, T0 + 0.67), skin = Plate.colour(ID, 'akane', 500, 640);
                    for (const eye of HER) Plate.lid(g, { eye, k, skin, ink: '#3a2420' });
                });
            });
            // the flash: white on one frame, back over the next three
            const f = Math.floor((t - FLASH) * 24 + 1e-6), a = f < 0 || f > 3 ? 0 : 1 - f / 4;
            if (a > 0) { g.save(); g.globalAlpha = a; g.fillStyle = '#fffaf2'; g.fillRect(0, 0, Plate.W, Plate.H); g.restore(); }
        },
    });
})();
