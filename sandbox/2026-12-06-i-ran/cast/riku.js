// Riku: the boy with the walkman. Tousled black hair, slate eyes, an olive T-shirt with a white
// seagull printed on it, headphones with orange foam pads round his neck.
// Every view is a drawing authored here, point by point. Global: Riku. Needs Cel.
//
// The head follows the same construction as Akane's (cast/akane.js: the proportions of the
// frames the user gave as the bar), with a boy's changes: eyes less tall (0.95 of their
// width), heavier brows closer to them, a slightly longer chin and a thicker neck.
//
// Units: the near eye is 47 wide. The origin is on the eye line, at the near eye's inner
// corner. He faces screen-right (the far eye is at positive x).
const Riku = (() => {
    const C = {
        skin: '#f0d1ca', skinShade: '#dcb3a6', // a shade tanner than hers; lands on #fbb9ab under the broadcast finish
        hair: '#2f3346', hairLight: '#6a7594', hairDark: '#1f2231', strand: '#6a7594',
        white: '#fffaf3', whiteShade: '#cfc9d4',
        iris: '#5b6e86', irisDark: '#2c3545', irisLight: '#9ab2c6', pupil: '#181b26', ring: '#232936',
        shirt: '#939a66', shirtShade: '#70784b', rib: '#7b8352', ribShade: '#5c633c', print: '#f6f2e6', printShade: '#cfcdbf',
        foam: '#f08c3a', foamShade: '#c9642a', foamLight: '#f9b168', shell: '#3a3a44', shellLight: '#6f7180', band: '#b9bcc6', bandShade: '#7c8090',
        blush: '#e98f86', sweat: '#cfe9f4', sweatShade: '#8fc0d8', mouth: '#a8534f',
    };

    // --- the head, three quarters ---------------------------------------------------------------
    const lash = (u) => 0.35 + 0.65 * Math.pow(Math.sin(Math.PI * Math.min(1, 0.08 + u * 0.8)), 0.7);
    const EYE_NEAR = {
        upper: [[-1, 7], [-4.5, -6], [-13, -17], [-25, -21.5], [-37, -18], [-45, -8], [-48, 3]],
        lower: [[-1, 7], [-5, 15], [-13, 21], [-25, 23.5], [-36, 21], [-44, 14], [-48, 3]],
        shut: [[-1, 7], [-6, 12], [-14, 16.5], [-25, 18.5], [-36, 17], [-44, 12], [-48, 6]],
        iris: { x: -23.5, y: 0.5, rx: 13, ry: 21.5 },
        pupil: { rx: 0.48, ry: 0.48 },
        col: C, shadow: 0,
        lights: [{ x: 5.5, y: -9.5, rx: 5, ry: 6.8, rot: 0.3 }, { x: -5.5, y: 10, rx: 2.3, ry: 2.8 }],
        lash, lashW: 3.6, flickW: 1.4,
        flicks: [[[-44, -11], [-51, -14.5]]],
        shutLashes: [],
        lowerLine: [[-18, 24.5], [-31, 23.5], [-41, 17.5], [-47, 8]],
        crease: [[-7, -19], [-16, -26], [-30, -27.5], [-42, -22]],
        brow: [[-1, -29], [-15, -35.5], [-32, -36], [-49, -28.5]],
    };
    const EYE_FAR = {
        upper: [[31.5, 6], [34, -6], [39.5, -16], [47, -20.5], [54, -17], [58.5, -8], [60.5, 3]],
        lower: [[31.5, 6], [34, 14], [40, 20], [47, 22.5], [53.5, 20], [58, 13], [60.5, 3]],
        shut: [[31.5, 6], [35, 11], [40.5, 15.5], [47, 17.5], [53.5, 16], [58, 11], [60.5, 6]],
        iris: { x: 47.5, y: 0.5, rx: 9, ry: 20.5 },
        pupil: { rx: 0.48, ry: 0.48 },
        col: C, shadow: 0,
        lights: [{ x: 3.8, y: -9, rx: 3.4, ry: 6.4, rot: 0.3 }, { x: -3.8, y: 9.5, rx: 1.7, ry: 2.6 }],
        lash, lashW: 3.3, flickW: 1.4,
        flicks: [[[57, -11], [63, -14]]],
        shutLashes: [],
        lowerLine: [[43, 23.5], [51.5, 22.5], [57, 16.5], [60, 8]],
        crease: [[36, -18], [42.5, -25], [51, -26], [58, -21]],
        brow: [[32, -29], [41.5, -34.5], [52, -34.5], [62, -28]],
    };
    const FACE = [[58, -72], [72, -44], [75, -12], [74.5, 8], [70.5, 30], [59, 51], [41, 67], [20, 75.5], [-2, 72.5], [-27, 63.5], [-50, 50], [-64, 35], [-70, 8], [-70, -32], [-52, -70], [0, -82]];
    const EAR = [[-66, 4, 1], [-73, -5], [-83, 0], [-87, 16], [-83, 33], [-74, 43], [-66, 37, 1]];
    // The hair: a tousled mass with tufts on every side, no two the same size or lean
    // (clockwise from the far temple, over the top, down the back of the head to the nape).
    const HAIR_BACK = [
        [78, -30], [82, -58], [77, -90], [84, -105, 1], [63, -112], [45, -132], [42, -151, 1], [21, -140], [-6, -146], [-30, -140],
        [-45, -153, 1], [-56, -132], [-80, -118], [-96, -96], [-117, -99, 1], [-106, -74], [-114, -44], [-133, -31, 1], [-116, -22], [-114, 4],
        [-127, 22, 1], [-110, 20], [-104, 38], [-109, 57, 1], [-98, 45], [-92, 62, 1], [-86, 44], [-78, 20], [-60, -20], [40, -60],
    ];
    const CAP_TOP = [[80, -40], [77, -80], [62, -108], [30, -134], [-10, -139], [-54, -130], [-88, -104], [-104, -70], [-100, -40]];
    // The fringe, from the near ear to the far temple: a tuft over the ear, the sideburn, then
    // pointed strands; the hairline rises to a point over each eye so the brows show.
    const FRINGE_EDGE = [
        [-88, -30], [-81, -17], [-77, -5, 1], [-74, -19], [-71, -31, 1], [-67, -13], [-62, 7, 1], [-59, -16], [-56, -38, 1],
        [-53, -26], [-49.5, -15, 1], [-42, -34], [-34, -48], [-28, -57, 1],
        [-19, -40], [-11, -22], [-6, -9, 1], [-2.5, -21], [0, -34, 1], [5.5, -20], [12, -3, 1], [17, -20], [20, -36, 1], [24.5, -25], [30, -13, 1],
        [36, -30], [42, -46], [46, -57, 1],
        [52, -40], [57.5, -26], [61, -16, 1], [65, -27], [67, -39, 1], [71, -27], [76, -15, 1], [79, -28], [80, -40],
    ];
    const STRANDS = [
        [[-56, -38], [-64, -58], [-66, -80]], [[-28, -57], [-32, -82], [-28, -104]], [[0, -34], [-2, -58], [0, -80]],
        [[20, -36], [22, -58], [28, -78]], [[46, -57], [50, -80], [56, -98]], [[-71, -31], [-82, -48], [-88, -68]],
    ];
    const LIGHTS = [
        [[-102, -66, 1], [-90, -96], [-64, -119, 1], [-73, -99], [-87, -76]],
        [[-40, -127, 1], [-14, -136], [15, -132, 1], [-12, -123]],
        [[34, -128, 1], [57, -113], [71, -90, 1], [56, -101], [44, -115]],
    ];
    const NECK = [[-30, 96, 1], [-29, 140], [-33, 160, 1], [-22, 176], [-4, 184], [16, 180], [31, 164, 1], [28, 142], [27, 112, 1]];
    // the upper body: a loose T-shirt with a ribbed neck, the shoulders wider than hers
    const TORSO = [[-36, 168, 1], [-72, 179], [-106, 191], [-130, 207, 1], [-126, 252], [-118, 302, 1], [-112, 380], [-108, 470], [-106, 560, 1], [72, 560, 1], [74, 470], [80, 380], [86, 302, 1], [90, 252], [94, 207, 1], [72, 191], [32, 172, 1]];
    const SLEEVE_NEAR = [[-106, 191, 1], [-132, 202], [-152, 226], [-159, 270], [-156, 312, 1], [-113, 319, 1], [-115, 282], [-119, 242], [-117, 214]];
    const ARM_NEAR = [[-153, 310, 1], [-154, 380], [-150, 460], [-146, 560, 1], [-112, 560, 1], [-113, 460], [-114, 380], [-115, 316, 1]];
    const SLEEVE_FAR = [[72, 191, 1], [93, 200], [107, 222], [111, 262], [108, 298, 1], [83, 302, 1], [85, 264], [89, 232], [87, 209]];
    const ARM_FAR = [[105, 296, 1], [106, 380], [103, 460], [100, 560, 1], [80, 560, 1], [82, 460], [84, 380], [85, 300, 1]];
    const RIB = [[-35, 157, 1], [-27, 180], [-4, 190], [19, 186], [33, 161, 1], [15, 175], [-4, 180], [-21, 173]];
    // the seagull on his chest: one white shape, wings up
    const GULL = [[-70, 300, 1], [-52, 286], [-34, 284], [-22, 292], [-14, 304, 1], [-6, 290], [8, 280], [26, 280], [44, 292, 1], [24, 292], [10, 298], [0, 312], [-6, 326, 1], [-14, 330, 1], [-22, 314], [-34, 300], [-52, 296]];

    function back(g, st) {
        // startled: the tufts stand a little taller for a drawing or two
        const j = st.jolt ?? 0;
        Cel.piece(g, { shape: j ? Cel.move(HAIR_BACK, 0, 0, 1 + 0.05 * j, -10, -30) : HAIR_BACK, fill: C.hair, seed: 'hb' });
    }
    // The headphones round his neck: a thin steel band behind it, and the two foam pads lying
    // on his collarbones (the near one seen almost flat on, the far one edge-on).
    function phones(g, st) {
        // the band, coming round from behind the neck: a strip of steel with its edge inked
        for (const spec of [[[-52, 198], [-47, 172], [-33, 155]], [[45, 198], [41, 175], [30, 159]]]) {
            Cel.line(g, spec, { w: 7.2, press: 0, taper: [0, 0], tip: 1, seed: 'bo' });
            Cel.line(g, spec, { w: 4.2, color: C.band, press: 0, taper: [0, 0], tip: 1, seed: 'bi' });
            Cel.line(g, Cel.move(spec, 0.8, 0.8), { w: 1.3, color: C.bandShade, press: 0, taper: [0, 0], tip: 1, seed: 'bs' });
        }
        const pad = (x, y, rx, ry, rot, seed) => {
            // the shell behind, the foam in front of it
            Cel.piece(g, { shape: Cel.ellipse(x - rx * 0.28, y - 3, rx * 0.95, ry * 0.98, rot, 14), fill: C.shell, shade: [[Cel.ellipse(x - rx * 0.6, y - ry * 0.5, rx * 0.5, ry * 0.4, rot, 8), C.shellLight]], seed: seed + 's' });
            Cel.piece(g, {
                shape: Cel.ellipse(x, y, rx, ry, rot, 14), fill: C.foam, seed: seed + 'f',
                shade: [[Cel.ellipse(x - rx * 0.35, y + ry * 0.4, rx * 1.1, ry * 0.75, rot, 12), C.foamShade], [Cel.ellipse(x + rx * 0.05, y - ry * 0.1, rx * 0.74, ry * 0.76, rot, 12), C.foam], [Cel.ellipse(x + rx * 0.2, y - ry * 0.36, rx * 0.4, ry * 0.3, rot + 0.5, 10), C.foamLight]],
                inside: () => {
                    // the foam's pores: a deterministic stipple, denser away from the light
                    const r = Motion.rng(seed);
                    g.fillStyle = C.foamShade;
                    for (let i = 0; i < 46; i++) {
                        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 0.92, px = x + Math.cos(a) * rx * d, py = y + Math.sin(a) * ry * d, q = 0.7 + r() * 0.8;
                        g.beginPath();
                        g.ellipse(px, py, q * 1.1, q * 0.9, 0, 0, Math.PI * 2);
                        g.fill();
                    }
                },
            });
        };
        pad(46, 206, 13, 21, 0.1, 'pf');
        pad(-50, 204, 21, 23, -0.12, 'pn');
        // the lead, from the near pad down the chest
        Cel.line(g, [[-52, 226], [-56, 270], [-48, 330], [-52, 420], [-60, 560]], { w: 2.2, color: C.shell, press: 0, taper: [0, 0], tip: 1, seed: 'wr' });
    }
    function body(g, st) {
        g.save();
        g.translate(-15.2, -58); // authored in its own units (neck base at (-2, 157)), set under the head: a short neck
        g.scale(0.88, 0.88);
        Cel.piece(g, { shape: ARM_FAR, fill: C.skin, seed: 'af' });
        Cel.piece(g, { shape: SLEEVE_FAR, fill: C.shirt, seed: 'sf' });
        Cel.piece(g, {
            shape: TORSO, fill: C.shirt, seed: 'bd',
            shade: [
                [[[-134, 200], [-96, 210], [-84, 300], [-90, 420], [-86, 560], [-140, 560]], C.shirtShade],
                [[[-40, 170], [-28, 188], [-4, 197], [20, 193], [38, 174], [46, 182], [24, 202], [-6, 207], [-34, 197], [-48, 178]], C.shirtShade],
            ],
            inside: () => Cel.piece(g, { shape: GULL, fill: C.print, shade: [[[[-16, 300], [-4, 312], [-8, 330], [-24, 318]], C.printShade]], line: false }),
        });
        Cel.line(g, [[-118, 262], [-104, 282], [-98, 306]], { w: Cel.FINE, seed: 'f1', taper: [0.1, 0.5] });
        Cel.line(g, [[86, 262], [76, 282], [72, 302]], { w: Cel.FINE, seed: 'f2', taper: [0.1, 0.5] });
        Cel.line(g, [[-92, 214], [-70, 232], [-58, 256]], { w: Cel.FINE, seed: 'f3', taper: [0.1, 0.6] });
        Cel.piece(g, { shape: ARM_NEAR, fill: C.skin, seed: 'an' });
        Cel.piece(g, { shape: SLEEVE_NEAR, fill: C.shirt, shade: [[[[-162, 230], [-140, 244], [-134, 290], [-112, 322], [-162, 318]], C.shirtShade]], seed: 'sn' });
        Cel.line(g, [[-126, 206], [-142, 232], [-146, 262]], { w: Cel.FINE, seed: 'sn1', taper: [0.15, 0.5] });
        Cel.line(g, [[-128, 296], [-127, 314]], { w: Cel.FINE, seed: 'sn2' });
        Cel.piece(g, { shape: NECK, fill: C.skin, seed: 'nk' });
        Cel.piece(g, { shape: RIB, fill: C.rib, seed: 'rb', line: { w: Cel.FINE } });
        phones(g, st);
        g.restore();
    }
    function face(g, st) {
        const awe = st.awe ?? 0;
        Cel.piece(g, { shape: EAR, fill: C.skin, seed: 'er' });
        Cel.line(g, [[-73, 3], [-80, 10], [-80, 24], [-73, 33]], { w: Cel.FINE, seed: 'er1', taper: [0.25, 0.3] });
        Cel.piece(g, { shape: FACE, fill: C.skin, seed: 'fc' });
        // the brows: heavy, close above the eyes, lifting with his surprise
        const bw = Math.max(Cel.local(g, Cel.LINE), 3.4);
        for (const E of [EYE_FAR, EYE_NEAR]) Cel.line(g, Cel.move(E.brow, 0, -5 * awe + (st.brow ?? 0)), { wLocal: bw, profile: (u) => 0.5 + 0.6 * Math.sin(Math.PI * Math.min(1, 0.12 + u)), color: C.hairDark, seed: 'bw', taper: [0.12, 0.4], tip: 0.3 });
        Cel.line(g, [[27, 30.5], [32, 39.5, 1], [27.5, 41]], { w: Cel.FINE, seed: 'ns', taper: [0.4, 0.2] });
        if (awe > 0.5) Cel.piece(g, { shape: [[11, 56, 1], [17, 54], [23, 55.5, 1], [22, 61.5], [17, 64], [12.5, 61.5]], fill: C.mouth, seed: 'mo', line: { w: Cel.FINE } });
        else Cel.line(g, [[9, 56.5], [17, 58], [25, 56]], { w: Cel.FINE, seed: 'mo', taper: [0.25, 0.25] });
        const bl = st.blush ?? 0;
        if (bl > 0) {
            Cel.blush(g, -34, 35, { color: C.blush, n: Math.max(1, Math.round(4 * bl)), len: 7, gap: 5, slant: -0.45 });
            Cel.blush(g, 53, 33, { color: C.blush, n: Math.max(1, Math.round(2 * bl)), len: 6.5, gap: 4.5, slant: -0.45 });
        }
        const es = { noBrow: true, open: st.open ?? 0.9 + 0.1 * awe, look: st.look ?? [0, 0], wide: awe * 0.7, lightT: st.lightT, rings: st.rings, ringT: st.ringT, detail: st.detail };
        Cel.eye(g, EYE_FAR, { ...es, look: [es.look[0] * 0.7, es.look[1]] });
        Cel.eye(g, EYE_NEAR, es);
    }
    function front(g, st) {
        // the cap of hair over the forehead lies on the mass behind: only the fringe's edge is inked
        Cel.fill(g, [...CAP_TOP.map((p) => [p[0], p[1], 1]), ...FRINGE_EDGE], C.hair);
        LIGHTS.forEach((l) => Cel.fill(g, l, C.hairLight));
        Cel.line(g, FRINGE_EDGE, { seed: 'fr' });
        STRANDS.forEach((s, i) => Cel.line(g, s, { w: Cel.FINE, color: C.strand, seed: 'hs' + i, taper: [0.05, 0.7], tip: 0.15 }));
        // the genre's bead of sweat: a big drop on the hair at the back of his head, sliding down
        const sw = st.sweat ?? 0;
        if (sw > 0) {
            const x = -98 - 3 * Math.min(1, sw), y = -66 + 20 * Math.min(1, sw), k = 1.5;
            Cel.piece(g, { shape: [[x, y - 13 * k, 1], [x + 5 * k, y - 3 * k], [x + 5.5 * k, y + 3 * k], [x, y + 7 * k], [x - 5.5 * k, y + 3 * k], [x - 5 * k, y - 3 * k]], fill: C.sweat, shade: [[[[x - 6 * k, y + k], [x, y + 3 * k], [x + 6 * k, y + k], [x + 6 * k, y + 9 * k], [x - 6 * k, y + 9 * k]], C.sweatShade]], seed: 'sw', line: { w: Cel.FINE, color: '#3f6f8c' } });
            Cel.fill(g, Cel.ellipse(x - 1.6 * k, y - 1.5 * k, 1.3 * k, 2.6 * k, 0.2, 8), '#ffffff');
        }
    }
    /**
     * The close-up in three quarters, facing right, down to the waist. (x, y) is where the eye
     * line meets the near eye's inner corner (the middle of the face is 17 units to its right),
     * s the scale. st: awe 0..1 (the eyes open wide, the brows lift, the mouth opens), open,
     * look [dx, dy], lightT, blush 0..1, sweat 0..1 (the bead slides down), jolt 0..1, rings,
     * ringT (her rings mirrored in his eyes), detail.
     */
    function close(g, x, y, s, st = {}) {
        g.save();
        g.translate(x, y);
        g.scale(s, s);
        back(g, st);
        body(g, st);
        face(g, st);
        front(g, st);
        g.restore();
    }
    return { C, close, EYE_NEAR, EYE_FAR };
})();
