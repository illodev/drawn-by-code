// 070 · «Her first music» (189.50–192.75 s). Her face close, the headphones on, the harbour's
// lights out of focus behind her; she smiles at what she hears.
// What moves: a slow push in on her face (1.00 → 1.06); she breathes (1 px, on twos); she blinks once,
// a little after the middle; the loose strand at the top left sways about where it leaves her hair.
(() => {
    const ID = '070', [T0] = Plate.TIMES[ID];
    // the eyes' openings, read under a grid: the whole white, the lash line and its spikes (the red
    // strands over the left eye's top right left outside)
    const EYES = [
        [[440, 365], [470, 352], [492, 344], [530, 336], [560, 338], [572, 352], [585, 378], [600, 420], [615, 460], [628, 520], [628, 570], [615, 615], [590, 640], [555, 648], [505, 642], [470, 600], [450, 540], [440, 460]],
        [[806, 380], [860, 345], [925, 314], [990, 336], [1032, 340], [1045, 368], [1075, 410], [1092, 470], [1090, 560], [1075, 620], [1050, 650], [990, 656], [930, 652], [880, 640], [850, 600], [835, 520], [808, 450]],
    ];
    Plate.shot(ID, {
        zmax: 1.06,
        draw(g, t, u) {
            const tw = Plate.twos(t, T0), e = Plate.ease(u);
            const body = { y: 1.0 * Plate.breath(tw, 3.6) };
            Plate.cam(g, { z: Plate.lerp(1, 1.06, e), cx: Plate.lerp(724, 735, e), cy: Plate.lerp(543, 520, e) }, () => {
                Plate.layer(g, ID, 'bg');
                Plate.layer(g, ID, 'fig', body);
                Plate.layer(g, ID, 'strand', { y: body.y, r: 0.012 * Math.sin((tw - T0) * 2.2), at: [205, 0] });
                const k = Plate.blink(t, T0 + 1.75), skin = Plate.colour(ID, 'fig', 720, 520);
                Plate.on(g, ID, 'fig', body, () => { for (const eye of EYES) Plate.lid(g, { eye, k, skin, ink: '#2a211f', w: 8 }); });
            });
        },
    });
})();
