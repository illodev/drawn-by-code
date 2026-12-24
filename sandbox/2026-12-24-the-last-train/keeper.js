// The keeper of the level crossing: an original character. Tall, old, all nose and coat.
// Figure units: y up is negative, (0, 0) is the snow between the boots, 1290 to the cap's top.
// Every piece is a drawn outline with ONE flat tone and light painted along its edges; the same
// pieces can be shown as line, flat and lit (dev/keeper), which is how the drawing is judged.
//
// Hands (skill hands): she faces the viewer's right, three quarters. The near arm is her RIGHT
// (closed on the collar at the throat, back of the mitten towards us, thumb up). The far arm is
// her LEFT, raised, the fist closed round the lamp's bail: we see its palm side, the thumb
// folded across the fingers towards us.
(function (root) {
    const P = PaintedLight, { form, line, dot, trace, ell } = P;
    // --- the night's palette ------------------------------------------------------------------
    const C = {
        coat: '#142340', coatDeep: '#0c162b', coatWarm: '#8d7a78', coatHot: '#d9a878', cool: '#4d86c4', back: '#f3dca6',
        red: '#6d1a2b', redDeep: '#3b0f20', redWarm: '#c8402c', redHot: '#ff8a4c',
        skin: '#74505f', skinDeep: '#46303f', skinWarm: '#dd8f6c', skinHot: '#ffc793', blood: '#e0512f',
        wool: '#6b5438', woolDeep: '#33303a', woolWarm: '#d59a4a', woolHot: '#ffd98a',
        brass: '#c98a2c', wine: '#33101d', boot: '#0d1526', hair: '#8f95b4', hairLit: '#f0d6be',
    };
    // --- outlines -------------------------------------------------------------------------------
    const H = {
        tail: [[-80, -132, 1], [-142, -128], [-226, -170, 1], [-186, -112], [-168, -96, 1], [-200, -56, 1], [-130, -64], [-62, -30, 1]],
        kerchief: [[-60, -232], [-88, -196], [-98, -140], [-90, -84], [-70, -34], [-38, 8], [2, 30], [36, 14], [58, -20], [68, -62], [77, -112], [76, -172], [60, -216], [20, -236]],
        face: [[-46, -206], [0, -218], [44, -210], [57, -178], [57, -148], [61, -122], [53, -84], [43, -58], [47, -30], [34, -5], [10, 3], [-12, -7], [-34, -42], [-49, -92], [-54, -150]],
        hair: [[-53, -134, 1], [-60, -186], [-36, -216], [6, -224], [40, -216, 1], [12, -207], [-18, -196], [-38, -172]],
        eyeN: [[-31, -146], [-25, -164], [-9, -171], [6, -162], [11, -145], [4, -128], [-11, -122], [-26, -130]],
        eyeF: [[31, -148], [34, -164], [43, -170], [51, -161], [54, -146], [50, -131], [42, -126], [34, -133]],
        nose: [[16, -160], [15, -138], [8, -114], [2, -97], [8, -82], [23, -77], [38, -71], [50, -58], [62, -55], [71, -66], [70, -94], [61, -124], [46, -148], [32, -163]],
        browN: [[-41, -170, 1], [-25, -190], [0, -203], [14, -200, 1], [3, -196], [-17, -182]],
        browF: [[32, -203, 1], [48, -200], [61, -181, 1], [48, -192], [38, -197]],
        mouth: [[12, -40, 1], [23, -45], [40, -44, 1], [35, -34.5], [23, -32.5]],
        crown: [[-66, -220, 1], [-84, -266], [-101, -304, 1], [-18, -330], [65, -322, 1], [66, -270], [68, -222, 1], [30, -206], [-30, -205]],
        visor: [[-8, -208, 1], [34, -224], [70, -225, 1], [110, -198], [105, -187, 1], [62, -199], [24, -200]],
        band: [[-66, -220, 1], [-30, -205], [30, -206], [68, -222, 1], [67, -247, 1], [30, -231], [-32, -230], [-76, -245, 1]],
        lock: [[-56, -120, 1], [-63, -160], [-58, -192], [-36, -214], [-20, -206], [-40, -184], [-46, -158]],
        rim: [[-60, -206], [-70, -150], [-62, -90], [-44, -38], [-20, -2], [12, 12], [10, 3], [-12, -7], [-34, -42], [-49, -92], [-54, -150], [-46, -206]],
    };
    const B = {
        collarB: [[-70, -900, 1], [-116, -990, 1], [-72, -1030], [50, -1016], [112, -1012, 1], [84, -900, 1]],
        torso: [[-58, -950], [-116, -902], [-134, -812], [-106, -700], [-84, -628, 1], [58, -628, 1], [86, -740], [98, -840], [84, -938, 1], [10, -962]],
        skirtF: [[14, -636, 1], [60, -634, 1], [84, -480], [120, -290], [152, -126, 1], [104, -98], [58, -116, 1], [30, -300]],
        gap: [[-60, -420, 1], [40, -420, 1], [66, -112, 1], [20, -134], [-30, -92, 1]],
        lining: [[-452, -192, 1], [-356, -150], [-292, -152, 1], [-196, -104], [-128, -128, 1], [-60, -98], [-10, -112, 1], [0, -260, 1], [-300, -290, 1]],
        skirtN: [
            [[-20, -636, 1], [-60, -470], [-140, -310], [-296, -136, 1], [-360, -126], [-456, -198, 1], [-312, -298], [-214, -432], [-124, -566], [-88, -636, 1]],
            [[6, -636, 1], [-10, -470], [-56, -290], [-128, -104, 1], [-200, -62], [-300, -138, 1], [-196, -276], [-116, -440], [-62, -636, 1]],
            [[32, -636, 1], [36, -460], [26, -280], [-16, -108, 1], [-62, -68], [-134, -106, 1], [-78, -280], [-38, -450], [-22, -636, 1]],
        ],
        belt: [[-90, -650, 1], [-20, -630], [66, -648, 1], [64, -616, 1], [-20, -598], [-92, -618, 1]],
        lapelN: [[-116, -990, 1], [-58, -948], [14, -886, 1], [6, -868, 1], [-60, -900], [-100, -912], [-122, -940]],
        lapelF: [[112, -1012, 1], [70, -944], [16, -886, 1], [50, -838, 1], [94, -892], [116, -955]],
        legN: [[-58, -140, 1], [-32, -140, 1], [-30, -60], [-28, -30, 1], [-58, -30, 1], [-58, -70]],
        bootN: [[-74, -62, 1], [-18, -66, 1], [-14, -30], [-6, 24, 1], [-86, 24, 1], [-78, -24]],
        legF: [[60, -140, 1], [86, -140, 1], [88, -60], [92, -30, 1], [62, -30, 1], [60, -70]],
        bootF: [[48, -66, 1], [102, -64, 1], [106, -30], [116, 24, 1], [38, 24, 1], [46, -24]],
    };
    const N = {
        sleeve: [[-46, -958, 1], [-98, -934], [-146, -858], [-198, -764], [-234, -690, 1], [-218, -660, 1], [-150, -690], [-68, -756], [-8, -800, 1], [-46, -864, 1], [-92, -818], [-126, -786, 1], [-98, -850], [-40, -900, 1]],
        cuff: [[-56, -872, 1], [-12, -792, 1], [14, -812, 1], [-34, -892, 1]],
        hand: [[-36, -878, 1], [-18, -912], [14, -926], [44, -918, 1], [58, -890], [50, -862, 1], [28, -834], [6, -810, 1]],
        thumb: [[-34, -868, 1], [-42, -906], [-26, -940], [4, -954], [18, -942, 1], [6, -924], [-6, -900], [-10, -880, 1]],
    };
    const F = {
        sleeve: [[50, -948, 1], [120, -968], [172, -986], [188, -1004, 1], [220, -1080], [242, -1166, 1], [302, -1146, 1], [286, -1050], [268, -964], [258, -896, 1], [236, -884, 1], [180, -858], [120, -832], [56, -806, 1]],
        cuff: [[230, -1160, 1], [308, -1134, 1], [318, -1172, 1], [242, -1200, 1]],
        hand: [[246, -1190, 1], [238, -1230], [254, -1264, 1], [298, -1280], [344, -1266, 1], [350, -1220], [322, -1186], [310, -1168, 1]],
        pouch: [[304, -1277], [346, -1266, 1], [366, -1234], [355, -1200, 1], [330, -1190], [311, -1204], [303, -1240]],
        thumb: [[252, -1182, 1], [252, -1212], [274, -1235], [308, -1236], [336, -1224, 1], [331, -1204], [304, -1203], [288, -1180, 1]],
    };
    // the line of action: from the feet, hips back, chest and head thrown forward to the light
    const bend = (x, y) => { const q = Math.max(0, -y / 950); return -190 * q * (1 - q) + 58 * q * q; };
    const bent = (pts) => (Array.isArray(pts[0][0]) ? pts.map(bent) : pts.map(([x, y, c]) => [x + bend(x, y), y, c]));
    for (const o of [B, N]) for (const k in o) o[k] = bent(o[k]);
    const AX = bend(0, -950), HEAD_AT = [34 + bend(0, -962), -960], bx = (x, y) => x + bend(x, y);

    // --- light recipes: one flat tone, an edge towards the lamp, an edge towards the night -------
    const cloth = (o = {}) => [
        { edge: [o.core ?? 60, o.up ?? 0], blur: (o.core ?? 60) * 0.42, color: o.mid ?? '#4f4f6c', a: (o.w ?? 1) * 0.9, spray: 0.5 },
        { edge: [o.lit ?? 20, o.up ? o.up / 3 : 0], blur: (o.lit ?? 20) * 0.32, color: o.warm ?? C.coatWarm, a: o.w ?? 1, spray: 0.35 },
        { edge: [o.rim ?? 5, 0], blur: 1, color: o.hot ?? C.coatHot, a: (o.w ?? 1) * 0.9 },
        { edge: [-22, -14], blur: 12, color: '#27508a', a: 0.55 * (o.cool ?? 1), spray: 0.5 },
        { edge: [-4, -2.5], blur: 0.9, color: C.cool, a: 0.85 * (o.cool ?? 1) },
        ...(o.more ?? []),
    ];
    const shadow = (pts, a = 0.75, blur = 9, color = '#0a1226') => ({ mass: pts, blur, color, a, mode: 'multiply', spray: 0.3 });

    // wind on a list of points: k(x, y) 0..1 is how loose each one is
    const wind = (pts, t, k, ax = 10, ay = 14, ph = 0) => pts.map(([x, y, c]) => { const w = k(x, y); return [x + ax * w * Math.sin(t * 5.2 + ph - w * 2.2), y + ay * w * Math.sin(t * 5.2 + ph + 1.1 - w * 2.8), c]; });

    function painter(g, mode, warp = null) {
        return (pts, fill, layers = [], o = {}) => {
            if (warp) layers = layers.map((l) => (l.mass ? { ...l, mass: warp(l.mass) } : l));
            if (mode === 'line') { const p = P.shape(pts); g.fillStyle = '#b6b797'; g.fill(p); g.lineWidth = 2.6; g.lineJoin = 'round'; g.strokeStyle = '#1b1b16'; g.stroke(p); return; }
            if (mode === 'flat') { g.fillStyle = o.local ?? fill; g.fill(P.shape(pts)); return; }
            form(g, pts, { fill, layers, grain: 0.2, dot: 0.62, ...o });
        };
    }

    function head(g, p, mode) {
        const f = painter(g, mode), lit = mode === 'lit', t = p.t ?? 0, look = p.look ?? [0, 0];
        const redL = (o = {}) => cloth({ mid: '#8e2530', warm: C.redWarm, hot: C.redHot, ...o });
        f(wind(H.tail, t, (x) => Math.max(0, (-70 - x) / 150), 7, 13), C.red, [
            { mass: [[-90, -140], [-150, -112], [-184, -104], [-140, -84], [-60, -40], [-60, -140]], blur: 9, color: C.redDeep, a: 0.95, spray: 0.4 }, { edge: [-3, -4], blur: 1, color: '#8a6fb0', a: 0.8 }, { edge: [-12, -16], blur: 7, color: '#93334a', a: 0.8, spray: 0.5 }], { local: '#a82a30' });
        const flowers = { paint: (c) => { for (const [x, y, r] of [[-78, -196, 1], [-64, -168, .9], [-84, -158, 1], [-70, -130, 1], [-88, -112, .9], [-70, -92, 1], [-60, -60, .95], [-74, -62, .8], [-46, -26, 1], [-52, -44, .8], [-22, -2, .9], [-4, 18, 1], [22, 12, .9], [68, -140, .8], [66, -88, .8], [56, -44, .8]]) { c.fillStyle = '#e8c9a8'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + x; dot(c, x + 3.4 * r * Math.cos(a), y + 3.4 * r * Math.sin(a), 2.1 * r); } c.fillStyle = '#7a1c28'; dot(c, x, y, 1.5 * r); } }, a: 0.5 };
        f(H.kerchief, C.red, [flowers,
            { mass: [[-70, -240], [-60, -150], [-56, -80], [-30, -20], [10, 20], [-40, 40], [-110, -60], [-120, -200]], blur: 14, color: C.redDeep, a: 0.35 },
            { mass: [[54, -230], [66, -160], [62, -90], [50, -40], [20, 10], [60, 20], [100, -80], [90, -240]], blur: 5, color: C.redWarm, a: 1 },
            { mass: [[-10, 2], [20, 8], [52, -26], [60, 0], [20, 44], [-20, 30]], blur: 7, color: C.redWarm, a: 0.9, spray: 0.4 },
            { edge: [4, 1], blur: 0.9, color: C.redHot, a: 1 },
            { edge: [-26, -10], blur: 13, color: '#7d3a62', a: 0.75, spray: 0.6 }, { edge: [-3.4, -1.5], blur: 0.8, color: '#8f8fd0', a: 0.9 }], { local: '#a82a30' });
        if (lit) for (const q of [[[-92, -128], [-70, -122], [-58, -108]], [[-84, -72], [-66, -74], [-50, -62]], [[-66, -30], [-50, -40], [-38, -38]]]) line(g, q, 2.6, '#2c0a18', 0.7, 0.5, 0);
        // the face: a shaded plane, and one mass of lamplight that stops along the near cheek
        f(H.face, C.skin, [
            { mass: [[64, -200], [18, -196], [-2, -176], [-8, -150], [-22, -120], [-24, -84], [-12, -40], [4, 0], [30, 14], [80, -20], [80, -190]], blur: 12, color: C.skinWarm, a: 1, spray: 0.12 },
            { mass: [[70, -170], [44, -160], [34, -120], [36, -84], [30, -48], [26, -14], [44, 4], [80, -40]], blur: 11, color: C.skinHot, a: 0.75 },
            { mass: ell(-20, -92, 26, 21, 0.3), blur: 10, color: C.blood, a: 0.55 },
            // under the cap and the kerchief
            { mass: [[-70, -240], [80, -240], [72, -186], [40, -192], [6, -190], [-24, -176], [-44, -140], [-50, -90], [-34, -30], [-70, -30]], blur: 8, color: '#5b2f48', a: 0.95, mode: 'multiply', spray: 0.12 },
            // what the nose throws on the near cheek, and the hollow under the cheekbone
            { mass: [[12, -132], [-6, -112], [-20, -90], [-12, -66], [8, -62], [30, -68], [24, -100]], blur: 6, color: '#8a4650', a: 0.85, mode: 'multiply' },
            { mass: [[-44, -84], [-26, -64], [-16, -40], [-10, -14], [-30, -10], [-50, -50]], blur: 8, color: '#6d3f56', a: 0.7, mode: 'multiply' },
            // under the lower lip
            { mass: [[14, -30], [28, -27], [40, -30], [34, -22], [20, -22]], blur: 3.5, color: '#8a4650', a: 0.7, mode: 'multiply' },
            { edge: [3, 1], blur: 0.9, color: '#ffe3b4', a: 0.95 }], { local: '#dfaf9d', grain: 0.16 });
        f(H.hair, C.hair, [{ mass: [[-4, -230], [50, -230], [50, -200], [0, -200]], blur: 7, color: '#b98f86', a: 0.8 }, { mass: [[-64, -230], [60, -232], [40, -214], [-10, -210], [-44, -190]], blur: 5, color: '#33283f', a: 0.7, mode: 'multiply' }], { local: '#c9c7cf' });
        if (lit) { line(g, [[-50, -150], [-50, -180], [-28, -204], [2, -214]], 1.6, '#3b3650', 0.7); line(g, [[-44, -166], [-28, -190], [-4, -204]], 1.4, '#c9b0b4', 0.6); }
        // eyes: white balls in their sockets, small pupils, heavy old lids
        const eye = (pts, px, py, rx, ry, near) => {
            f(pts, near ? '#b9b4c6' : '#e8d8c8', [
                { mass: near ? [[-2, -176], [14, -170], [18, -140], [6, -118], [-6, -124], [-8, -150]] : [[36, -176], [60, -170], [60, -120], [38, -122]], blur: 6, color: '#fff3dc', a: 0.95 },
                { mass: near ? [[-40, -180], [20, -180], [12, -158], [-10, -160], [-28, -146], [-34, -120], [-46, -130]] : [[28, -180], [60, -178], [56, -160], [42, -162], [32, -150]], blur: 4.5, color: '#6c6b93', a: 0.85, mode: 'multiply' }], { local: '#f7f3ea', grain: 0.1 });
            const cx = px + look[0], cy = py + look[1];
            if (mode === 'lit') { g.save(); g.clip(P.shape(pts)); dot(g, cx, cy, rx, ry, 0.05, '#1a1016'); dot(g, cx + rx * 0.36, cy - ry * 0.42, rx * 0.3, ry * 0.24, 0, '#fff6e0'); g.restore(); } else dot(g, cx, cy, rx, ry, 0, '#1b1b16');
        };
        // sockets, sunk a little
        if (lit) { g.save(); g.clip(P.shape(H.face)); g.filter = `blur(${3 * Math.abs(g.getTransform().a)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6; dot(g, -10, -140, 27, 30, 0, '#a5646a'); dot(g, 43, -143, 16, 27, 0, '#c98672'); g.restore(); }
        eye(H.eyeF, 44, -146, 5.2, 8.6, false); eye(H.eyeN, 0, -144, 6.4, 9.2, true);
        const lidK = p.blink ?? 0;
        f([[-35, -147, 1], [-28, -168], [-9, -176], [8, -167], [14, -149, 1], [4, -157 + 26 * lidK], [-10, -160 + 32 * lidK], [-25, -154 + 22 * lidK]], C.skinDeep, [{ mass: [[-6, -180], [20, -174], [20, -146], [2, -152]], blur: 5, color: '#c07a5e', a: 0.9 }, { edge: [0, 3], blur: 1.4, color: '#2b1822', a: 0.8 }], { local: '#cf9c8d' });
        f([[29, -152, 1], [33, -169], [43, -175], [54, -166], [57, -150, 1], [50, -156 + 24 * lidK], [42, -159 + 30 * lidK], [34, -155 + 22 * lidK]], '#8a5550', [{ mass: [[40, -180], [62, -176], [60, -146], [46, -154]], blur: 4, color: C.skinWarm, a: 0.9 }, { edge: [0, 2.6], blur: 1.2, color: '#3b1d22', a: 0.8 }], { local: '#cf9c8d' });
        if (lit) { // the bags: a soft fold each, not a line
            line(g, [[-31, -132], [-22, -118], [-6, -113], [8, -120]], 2.4, '#4c2a3a', 0.7, 0.5, 0); line(g, [[-28, -122], [-14, -108], [4, -108]], 1.6, '#4c2a3a', 0.45, 0.5, 0);
            line(g, [[36, -127], [43, -121], [52, -126]], 1.8, '#8a3f34', 0.7, 0.5, 0);
            line(g, [[-6, -80], [-12, -64], [-10, -46]], 2, '#5a2c3c', 0.55, 0.4, 0);          // from the nostril to the mouth's corner
            line(g, [[50, -80], [46, -66], [48, -52]], 1.5, '#b0583a', 0.6, 0.4, 0);
            line(g, [[-40, -146], [-47, -152]], 1.4, '#3a2434', 0.6); line(g, [[-39, -140], [-47, -141]], 1.4, '#3a2434', 0.6);
        }
        const dy = p.brow ?? 0;
        for (const [k, c] of [['browF', '#6e5558'], ['browN', '#5b5472']]) f(H[k].map(([x, y, q]) => [x, y + dy, q]), c, [{ edge: [2, 2], blur: 1.2, color: '#cdb9b4', a: 0.75 }], { local: '#8f8c98', grain: 0.1 });
        f([[7, -39.5, 1], [16, -46], [25, -49.5], [31, -47.5], [36, -48], [43, -44.5, 1], [37, -31.5], [27, -28.5], [16, -31.5]], '#a5614f', [{ mass: [[0, -60], [24, -56], [20, -20], [0, -20]], blur: 6, color: '#5e2736', a: 0.8, mode: 'multiply' }, { mass: [[24, -30], [44, -38], [46, -20], [24, -20]], blur: 3, color: '#ee9c78', a: 0.9 }], { local: '#c98577', grain: 0.1 });
        f(H.mouth, '#2a0d16', [{ mass: [[14, -34], [24, -39], [38, -37], [30, -28], [18, -28]], blur: 2, color: '#8a3336', a: 0.9 }], { local: '#1b1b16', grain: 0 });
        if (lit) { line(g, [[4, -43], [7, -39.5], [6, -35]], 1.8, '#5a2630', 0.7, 0.5, 0); }
        // the nose: no line round it. Its root is the face; the lamp takes its front, the shade its near flank
        f(H.nose, C.skin, [
            { paint: (c) => { const G = c.createLinearGradient(8, -165, 40, -60); G.addColorStop(0, '#b9776200'); G.addColorStop(0.35, '#c57a62'); G.addColorStop(1, '#c9583f'); c.fillStyle = G; c.fillRect(-20, -180, 120, 140); }, a: 1 },
            { mass: [[36, -170], [40, -140], [46, -112], [44, -84], [56, -66], [90, -60], [90, -140], [60, -170]], blur: 8, color: '#ff9d6e', a: 1 },
            { mass: [[56, -130], [64, -104], [64, -80], [72, -66], [90, -80], [84, -130]], blur: 5, color: '#ffd29c', a: 0.95 },
            { mass: [[0, -128], [16, -112], [20, -92], [32, -78], [52, -62], [60, -50], [20, -60], [-20, -80]], blur: 7, color: '#7c3344', a: 0.95, mode: 'multiply' },
            { mass: [[4, -170], [34, -170], [34, -146], [18, -136], [8, -140]], blur: 6, color: '#80525c', a: 0.75 },
            { edge: [2.6, 0], blur: 0.8, color: '#fff0c8', a: 0.95 }], { local: '#d98d7b', grain: 0.16, fade: [22, -166, 27, -134] });
        if (lit) { line(g, [[-1, -94], [4, -83], [14, -80]], 2.2, '#4a1a28', 0.75, 0.5, 0.1); dot(g, 24, -76, 6.5, 2.4, 0.16, '#3a121d'); }
        f(H.lock, '#7f86a8', [{ edge: [7, 0], blur: 3, color: '#d9d3dc', a: 0.9 }, { mass: [[-70, -230], [-20, -230], [-30, -196], [-60, -190]], blur: 6, color: '#3b3350', a: 0.8, mode: 'multiply' }], { local: '#d6d4dc', grain: 0.12 });
        if (lit) { line(g, [[-54, -186], [-52, -160], [-55, -132]], 1.5, '#4c4c70', 0.7); const w = Math.sin(t * 5.2) * 5; line(g, [[-46, -150], [-60, -136 + w * 0.3], [-84, -140 + w], [-112, -128 + w * 1.4]], 2.4, '#c9cbe0', 0.9, 0.2, 0); line(g, [[-46, -140], [-62, -122], [-82, -122 + w], [-100, -106 + w * 1.3]], 1.9, '#aab0d0', 0.85, 0.2, 0); }
        // the kerchief's hem, thick, turned over the cheek
        f(H.rim, '#8a2432', [{ edge: [4, -1], blur: 1.4, color: C.redHot, a: 0.75 }, { mass: [[-80, -240], [-40, -230], [-52, -150], [-46, -90], [-80, -90]], blur: 7, color: C.redDeep, a: 0.9 }], { local: '#8c1f28' });
        // the cap: a drum too tall for her, tipped back
        f(H.crown, C.coat, cloth({ core: 54, lit: 20, more: [shadow([[-110, -330], [-60, -330], [-40, -260], [-30, -200], [-90, -200]], 0.45, 14)] }), { local: '#33466e' });
        f(H.band, '#8a2432', [{ mass: [[-90, -260], [-20, -250], [-10, -190], [-90, -200]], blur: 10, color: C.redDeep, a: 1 }, { mass: [[40, -260], [80, -260], [80, -200], [48, -200]], blur: 7, color: '#ff7a42', a: 1 }, { edge: [-3, 0], blur: 1, color: '#7e86c8', a: 0.7 }], { local: '#a82a30' });
        f(ell(-18, -313, 83, 15, -0.11, 14), '#2c5c94', [{ edge: [0, -9], blur: 4, color: '#6fb1df', a: 0.9, spray: 0.6 }, { mass: [[30, -340], [80, -340], [80, -300], [40, -306]], blur: 7, color: '#ffcf98', a: 0.8 }], { local: '#46598a' });
        f([[-104, -306, 1], [-84, -326], [-40, -338], [12, -340], [50, -334], [70, -324, 1], [52, -319], [30, -322], [6, -314], [-22, -315], [-48, -307], [-78, -307]], '#4b93c8', [{ mass: [[20, -346], [80, -346], [80, -310], [36, -318]], blur: 7, color: '#ffd9a6', a: 1 }, { edge: [0, -7], blur: 3, color: '#a5dbf5', a: 0.8, spray: 0.5 }, { edge: [0, 5], blur: 3, color: '#1f5f98', a: 0.8, spray: 0.4 }], { local: '#eef4f8' });
        f(ell(24, -272, 17, 19, -0.05, 10), C.brass, [{ mass: [[30, -300], [50, -300], [50, -250], [32, -250]], blur: 3, color: '#ffe2a0', a: 1 }, { edge: [-5, 2], blur: 2.4, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
        if (lit) { g.save(); g.strokeStyle = '#6b431a'; g.lineWidth = 2; g.beginPath(); g.arc(24, -272, 7.5, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(24, -272); g.lineTo(24 + 7.5 * Math.cos(i * 1.57 + 0.4), -272 + 7.5 * Math.sin(i * 1.57 + 0.4)); g.stroke(); } g.restore(); }
        f(H.visor, '#0c1222', [{ mass: [[50, -230], [120, -215], [120, -180], [80, -196], [48, -204]], blur: 5, color: '#a8683e', a: 0.9 }, { edge: [2, 3], blur: 1, color: '#ffc98c', a: 0.9 }, { mass: [[10, -216], [40, -222], [60, -219], [36, -214]], blur: 2.4, color: '#5f86b8', a: 0.7 }], { local: '#1c1f2b' });
    }

    function farArm(g, p, mode, lamp) {
        const f = painter(g, mode);
        g.save(); g.translate(70, -900); g.rotate(p.arm ?? 0); g.translate(-70, 900);
        // the lamp hangs from the fist, always plumb
        if (lamp) { g.save(); g.translate(334, -1230); g.rotate(-(p.arm ?? 0) + (p.sway ?? 0)); lamp(g); g.restore(); }
        f(F.sleeve, C.coat, cloth({ core: 44, lit: 22, rim: 5, more: [
            shadow([[60, -960], [150, -960], [214, -900], [240, -880], [150, -820], [60, -800]], 0.7, 14),
            { mass: [[262, -1140], [300, -1140], [290, -1040], [270, -960], [262, -900], [240, -900], [246, -1000]], blur: 9, color: '#e0a878', a: 1, spray: 0.35 },
            shadow([[186, -1010], [214, -960], [262, -940], [236, -968], [206, -1010]], 0.8, 5), shadow([[196, -1024], [226, -990], [256, -986], [226, -1004]], 0.6, 4)] }), { local: '#33466e' });
        const up = { mass: [[230, -1174], [380, -1160], [380, -1212], [336, -1210], [290, -1210], [240, -1214]], blur: 9, color: C.woolWarm, a: 1, spray: 0.3 };       // the lamp is under the fist
        f(F.hand, C.wool, [up, { mass: [[290, -1290], [320, -1250], [312, -1200], [280, -1216], [270, -1262]], blur: 9, color: C.woolDeep, a: 0.8 }, { edge: [-4, -5], blur: 1.6, color: '#5b97d4', a: 0.8, spray: 0.3 }], { local: '#c08b45' });
        f(F.pouch, '#77603f', [{ mass: [[290, -1180], [380, -1180], [380, -1222], [340, -1222], [310, -1208]], blur: 8, color: C.woolHot, a: 1, spray: 0.3 }, { edge: [9, 3], blur: 4, color: C.woolWarm, a: 1 }, { edge: [3, 2], blur: 1, color: '#fff0c4', a: 1 }, { edge: [-5, -3], blur: 3, color: C.woolDeep, a: 0.75 }], { local: '#c99548' });
        f(F.thumb, '#7d6140', [{ mass: [[240, -1170], [350, -1190], [342, -1216], [300, -1217], [256, -1204]], blur: 5, color: C.woolHot, a: 1, spray: 0.25 }, { edge: [3, 2], blur: 1, color: '#fff0c4', a: 0.9 }, { edge: [-3, -6], blur: 3, color: C.woolDeep, a: 0.7 }], { local: '#cf9a52' });
        f(F.cuff, '#24375c', cloth({ core: 30, lit: 18, more: [{ mass: [[290, -1200], [330, -1180], [310, -1120], [280, -1130]], blur: 7, color: '#efc08c', a: 0.9 }] }), { local: '#46598a' });
        g.restore();
    }

    function nearArm(g, p, mode) {
        const f = painter(g, mode, bent);
        f(N.hand, C.wool, [
            { mass: [[20, -940], [70, -930], [70, -840], [30, -810], [6, -800], [28, -860], [30, -900]], blur: 7, color: C.woolWarm, a: 1, spray: 0.3 }, { edge: [5, -1], blur: 1.6, color: C.woolHot, a: 1 },
            { mass: [[-50, -880], [-16, -900], [6, -870], [2, -800], [-50, -820]], blur: 9, color: C.woolDeep, a: 0.8 }], { local: '#c08b45' });
        if (mode === 'lit') line(g, bent([[40, -916], [32, -888], [32, -860], [24, -836]]), 3, '#3a2a2c', 0.6, 0.5, 0);      // where the fingers fold over the lapel
        f(N.thumb, '#7d6140', [{ edge: [10, -3], blur: 4, color: C.woolWarm, a: 1, spray: 0.3 }, { edge: [3, -1], blur: 1, color: C.woolHot, a: 0.95 }, { edge: [-6, 1], blur: 4, color: C.woolDeep, a: 0.75 }], { local: '#cf9a52' });
        f(N.sleeve, C.coat, [
            { edge: [-26, -16], blur: 14, color: '#2b5690', a: 0.75, spray: 0.55 }, { edge: [-4.5, -3], blur: 0.9, color: '#5b97d4', a: 0.95 },
            { mass: [[-40, -960], [-70, -900], [-118, -800], [-90, -790], [-30, -850], [0, -900]], blur: 9, color: '#0d172e', a: 0.85, spray: 0.3 },
            { mass: [[-40, -990], [-110, -960], [-164, -860], [-190, -800], [-166, -800], [-130, -868], [-88, -924], [-44, -942]], blur: 6, color: '#7fbbe4', a: 0.9, spray: 1, dot: 2.2 },
            // the forearm's top takes the lamp
            { mass: [[-20, -880], [20, -800], [-20, -790], [-60, -800], [-110, -770], [-130, -790], [-90, -830]], blur: 9, color: '#8f7470', a: 0.95, spray: 0.4 },
            { mass: [[-30, -870], [0, -800], [-20, -800], [-52, -838]], blur: 5, color: '#e8b282', a: 0.95 },
            // the elbow: a break, with its folds fanning out of it
            shadow([[-232, -690], [-190, -712], [-140, -712], [-176, -690], [-214, -664]], 0.85, 6), shadow([[-214, -724], [-170, -748], [-128, -782], [-160, -742], [-196, -716]], 0.7, 5), shadow([[-100, -720], [-60, -748], [-20, -790], [-50, -760]], 0.5, 6)], { local: '#33466e' });
        f(N.cuff, '#24375c', cloth({ core: 30, lit: 16, up: -14, warm: '#c79a7c' }), { local: '#46598a' });
    }

    function draw(g, p = {}, mode = 'lit', lamp = null) {
        const f = painter(g, mode, bent), t = p.t ?? 0, lit = mode === 'lit';
        const loose = (x, y) => Math.max(0, Math.min(1, (-50 - x) / 330)) * Math.max(0, Math.min(1, (y + 420) / 260)), W = (q) => wind(q, t, loose, 10, 15);
        g.save(); g.rotate(p.lean ?? 0);
        f(B.collarB, C.coatDeep, [{ edge: [-4, -4], blur: 1, color: C.cool, a: 0.8 }, { mass: [[80, -1030], [130, -1030], [110, -900], [70, -900]], blur: 7, color: '#a47f70', a: 0.9 }], { local: '#26365a' });
        g.save(); g.translate(AX, 0); farArm(g, p, mode, lamp); g.restore();
        // legs like sticks in boots too big for them
        for (const [l, b, k] of [['legF', 'bootF', 1], ['legN', 'bootN', 0]]) { f(B[l], '#0a1122', [{ edge: [3, 0], blur: 1, color: '#c9b48c', a: 0.7 * (0.5 + k / 2) }], { local: '#20242f' }); f(B[b], C.boot, [{ edge: [12, -4], blur: 5, color: '#33425f', a: 1, spray: 0.4 }, { edge: [3, -1], blur: 1, color: '#dcc595', a: 0.7 }, { edge: [-3, -1], blur: 1, color: C.cool, a: 0.6 }], { local: '#262a36' }); }
        f(W(B.lining), C.wine, [{ edge: [0, 14], blur: 7, color: '#5e1c2c', a: 0.8, spray: 0.4 }], { local: '#7c2430' });
        f(B.gap, '#0b0f20', [{ mass: [[-20, -150], [60, -160], [70, -100], [-30, -80]], blur: 12, color: '#4a1828', a: 0.9 }], { local: '#7c2430' });
        f(B.skirtF, C.coat, cloth({ core: 40, lit: 13, rim: 4.5, hot: '#f3d5a0', w: 1, cool: 0, more: [
            shadow([[10, -640], [40, -640], [52, -480], [60, -280], [72, -100], [20, -100], [20, -400]], 0.85, 12),
            { grad: [0, -640, 0, -120, [[0, '#0a122600'], [1, '#0a1226cc']]], a: 1, mode: 'multiply' }, { edge: [3.5, 0], blur: 0.9, color: '#cfd9c8', a: 0.75 }] }), { local: '#33466e' });
        // three blown panels, each lying over the one behind: a cool crisp fold, the shade it throws
        const down = { grad: [-60, -640, -200, -90, [[0, '#1b2d50'], [0.4, '#13213d'], [1, '#0a1329']]], a: 1 };
        const wedge = (q, k = 1) => [down, { mass: q, blur: 13, color: '#0a1226', a: 0.8 * k, mode: 'multiply', spray: 0.4 }, { edge: [-34, -20], blur: 16, color: '#2c5a96', a: 0.7, spray: 0.6 }, { edge: [-4, -3.5], blur: 0.9, color: '#5b97d4', a: 0.95 }, { edge: [0, 5], blur: 2, color: '#0a1126', a: 0.75 }];
        f(W(B.skirtN[0]), C.coat, wedge([[-70, -640], [-104, -450], [-190, -290], [-300, -150], [-200, -60], [0, -200], [0, -640]]), { local: '#33466e' });
        f(W(B.skirtN[1]), C.coat, wedge([[-30, -640], [-44, -450], [-86, -280], [-136, -110], [-100, -60], [60, -200], [30, -640]]), { local: '#3a4e78' });
        f(W(B.skirtN[2]), C.coat, [...wedge([[2, -640], [-6, -450], [-36, -280], [-66, -80], [-10, -80], [10, -280], [20, -450], [22, -640]], 0.8),
            { mass: [[36, -640], [40, -460], [30, -280], [-12, -100], [-26, -98], [12, -280], [20, -460], [20, -640]], blur: 6, color: '#66627c', a: 0.95, spray: 0.4 }, { edge: [3.5, 0], blur: 0.9, color: '#dcb68c', a: 0.85 }], { local: '#33466e' });
        f(B.torso, C.coat, [...cloth({ core: 78, lit: 36, rim: 0.1, mid: '#63546a', warm: '#b08468' }),
            shadow([[-120, -900], [-40, -930], [10, -830], [-10, -760], [-90, -700], [-160, -680]], 0.75, 16),
            shadow([[-90, -628], [-60, -690], [20, -676], [64, -690], [70, -628]], 0.55, 9),
            { edge: [4.5, 0], blur: 0.9, color: '#ffcf94', a: 0.95 }], { local: '#33466e' });
        if (lit) { line(g, bent([[14, -880], [26, -780], [26, -640]]), 2.6, '#0a1226', 0.85, 0.4, 0.3); line(g, bent([[17.5, -870], [29.5, -780], [29.5, -650]]), 1.4, '#a88878', 0.6, 0.4, 0.2); }
        for (const [x, y] of [[50, -790], [48, -716]]) f(bent(ell(x, y, 8.5, 10.5)), C.brass, [{ mass: [[x + 1, y - 14], [x + 14, y - 14], [x + 14, y + 6], [x + 3, y + 2]], blur: 2.4, color: '#ffe7a8', a: 1 }, { edge: [-3, 3], blur: 1.6, color: '#4a2c1c', a: 0.9 }], { local: '#d9a640' });
        for (const [x, y] of [[70, -540], [84, -440], [100, -336]]) f(bent(ell(x, y, 7.5, 10.5)), '#a87428', [{ mass: [[x + 1, y - 14], [x + 14, y - 14], [x + 14, y + 6], [x + 3, y + 2]], blur: 2.4, color: '#ffdf9c', a: 0.95 }, { edge: [-3, 3], blur: 1.6, color: '#3a2420', a: 0.9 }], { local: '#d9a640' });
        f(B.belt, '#0d1020', [{ edge: [16, 0], blur: 6, color: '#94674c', a: 0.95 }, { edge: [0, -3], blur: 1, color: '#6d6f8c', a: 0.8 }, { edge: [-3, 0], blur: 0.8, color: C.cool, a: 0.8 }], { local: '#1c1f2b' });
        f(bent([[6, -650, 1], [40, -654, 1], [40, -602, 1], [6, -598, 1]]), C.brass, [{ mass: [[26, -660], [50, -660], [50, -600], [30, -600]], blur: 5, color: '#ffe7a8', a: 1 }, { edge: [-4, 4], blur: 2, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
        if (mode !== 'line') { g.fillStyle = '#0d1020'; g.fill(P.shape(bent([[14, -642, 1], [32, -644, 1], [32, -612, 1], [14, -610, 1]]))); }
        g.save(); g.translate(...HEAD_AT); g.rotate(-0.05 + (p.nod ?? 0)); head(g, p, mode); g.restore();
        f(B.lapelF, '#24375c', cloth({ core: 46, lit: 26, warm: '#cf9a74', hot: '#ffd9a0', cool: 0 }), { local: '#46598a' });
        f(B.lapelN, '#22355a', [{ mass: [[-30, -950], [30, -890], [-20, -810], [-60, -840], [-50, -900]], blur: 9, color: '#8d7a78', a: 0.95, spray: 0.4 }, { edge: [4, -4], blur: 1.2, color: C.coatHot, a: 0.85 }, { edge: [-18, 0], blur: 9, color: '#2f5f9c', a: 0.7, spray: 0.5 }, { edge: [-4, -1], blur: 0.9, color: '#5b97d4', a: 0.95 }], { local: '#46598a' });
        nearArm(g, p, mode);
        g.restore();
    }
    // where the lamp's bail hangs, in figure units, for a pose (the same path farArm walks)
    function lampAt(p) { const a = p.arm ?? 0, x = 334 - 70, y = -1230 + 900, X = 70 + AX + x * Math.cos(a) - y * Math.sin(a), Y = -900 + x * Math.sin(a) + y * Math.cos(a), l = p.lean ?? 0; return [X * Math.cos(l) - Y * Math.sin(l), X * Math.sin(l) + Y * Math.cos(l)]; }
    root.Keeper = { draw, head, lampAt };
})(window);
