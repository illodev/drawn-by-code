// The keeper of the level crossing: an original character. Tall, old, all nose and coat.
// Figure units: y up is negative, (0, 0) is the snow between the boots, 1290 to the cap's top.
// Every piece is a drawn outline with ONE flat tone and light painted along its edges; the same
// pieces can be shown as line, flat and lit (dev/keeper), which is how the drawing is judged.
//
// Hands (skill hands): she faces the viewer's right, three quarters. The near arm is her RIGHT
// (closed on the collar at the throat, back of the mitten towards us, thumb up). The far arm is
// her LEFT, raised, the fist closed round the lamp's bail: we see its palm side, the thumb
// folded across the fingers towards us. Each mitten is one piece of wool: the thumb grows out of
// the heel (its root melts into the hand) and only its far side has an edge.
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
        hair: [[-53, -134, 1], [-60, -186], [-36, -218], [6, -226], [40, -219, 1], [14, -213], [-14, -208], [-34, -194], [-44, -170]],
        eyeN: [[-31, -146], [-25, -164], [-9, -171], [6, -162], [11, -145], [4, -128], [-11, -122], [-26, -130]],
        eyeF: [[31, -148], [34, -164], [43, -170], [51, -161], [54, -146], [50, -131], [42, -126], [34, -133]],
        nose: [[12, -166], [14, -140], [8, -114], [2, -97], [7, -83], [22, -77], [38, -71], [50, -58], [62, -55], [71, -66], [71, -92], [64, -114], [50, -130], [35, -144], [29, -166]],
        browN: [[-41, -168, 1], [-33, -179], [-18, -188.5], [0, -194], [12, -199, 1], [16.5, -193, 1], [12, -187, 1], [-2, -184.5], [-17, -179], [-29, -171]],
        browF: [[30, -188, 1], [31, -197, 1], [42, -196], [52, -188], [57.5, -175, 1], [49, -181], [40, -186.5]],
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
        upper: [[-26, -890], [-58, -920], [-88, -936], [-124, -898], [-166, -826], [-208, -752], [-235, -704], [-242, -683], [-234, -666], [-212, -664], [-172, -684], [-124, -744], [-88, -816], [-54, -856], [-22, -872]],
        fore: [[-243, -684], [-228, -712], [-182, -742], [-122, -784], [-34, -872, 1], [6, -808, 1], [-72, -744], [-144, -697], [-192, -670], [-220, -661], [-237, -667]],
    };
    const F = {
        sleeve: [[50, -948, 1], [112, -964], [164, -984], [200, -1026], [224, -1092], [241, -1182, 1], [310, -1158, 1], [294, -1050], [280, -968], [264, -912], [236, -880], [194, -864], [126, -836], [56, -806, 1]],
    };
    // Mittens, each in its own frame: (0, 0) is the middle of the wrist, the hand grows along -y (far)
    // or along +x (near). References: photographs of worn knitted mittens (the thumb grows out of a
    // wide gusset at the heel and is the same piece of wool), and a raised fist seen from the palm.
    const M = {
        // far: LEFT fist, raised, its palm side to us, so the thumb comes from OUR left (N x F) and
        // closes over the folded fingers; the bail runs inside the fold
        fist: [[-30, 10, 1], [-31, -8], [-42, -28], [-56, -54], [-58, -84], [-44, -112], [-14, -127], [22, -125], [52, -108], [66, -80], [63, -52], [48, -32], [35, -12], [31, 10, 1]],
        fold: [[-52, -92], [-40, -114], [-14, -127], [22, -125], [52, -108], [66, -80], [64, -54], [50, -39], [26, -36], [2, -42], [-20, -54], [-42, -70]],
        thumbF: [[-42, -26], [-52, -46], [-46, -66], [-28, -78], [-4, -84], [18, -84], [33, -76], [36, -63], [26, -54], [8, -53], [-6, -46], [-14, -28], [-20, -8], [-32, -8]],
        cuffF: [[-41, 34, 1], [-43, 2, 1], [-22, -7], [2, -10], [26, -6], [44, 4, 1], [40, 37, 1], [20, 28], [0, 25], [-20, 27]],
        // near: RIGHT hand, its back to us, thumb up (F x N): it pinches the lapel against the first finger
        back: [[-10, -29, 1], [3, -31], [15, -43], [30, -53], [48, -50], [72, -43], [96, -33], [108, -12], [101, 13], [81, 33], [50, 38], [18, 31], [-10, 29, 1]],
        pinch: [[52, -38], [84, -44], [110, -47], [139, -50, 1], [146, -34], [132, -12, 1], [112, -18], [88, -20], [60, -26]],
        thumbN: [[2, -22], [14, -40], [34, -57], [58, -67], [80, -66], [93, -56], [91, -44], [76, -39], [58, -38], [46, -28], [36, -12], [20, -6]],
        cuffN: [[-36, -43, 1], [-6, -40, 1], [2, -20], [4, 2], [1, 22], [-7, 41, 1], [-37, 42, 1], [-30, 20], [-28, 0], [-30, -22]],
    };
    // the line of action: from the feet, hips back, chest and head thrown forward to the light
    const bend = (x, y) => { const q = Math.max(0, -y / 950); return -190 * q * (1 - q) + 58 * q * q; };
    const bent = (pts) => (Array.isArray(pts[0][0]) ? pts.map(bent) : pts.map(([x, y, c]) => [x + bend(x, y), y, c]));
    const RAW = JSON.parse(JSON.stringify(B));                     // upright, for the poses (Keeper.pose)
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

    const turn = (pts, a) => (a ? pts.map(([x, y, c]) => [-70 + (x + 70) * Math.cos(a) - (y + 110) * Math.sin(a), -110 + (x + 70) * Math.sin(a) + (y + 110) * Math.cos(a), c]) : pts);   // the kerchief's tail about its knot
    // A lid is not a form: it is the face, as the face is lit there. On it goes only multiplied shade (never paler than the skin):
    // the crease and the hollow above it. arc: the upper edge of the eye, left to right; ry: half the eye's height; clip: the face
    function lidShade(g, clip, arc, ry) {
        const px = Math.hypot(g.getTransform().a, g.getTransform().b), band = (k) => P.shape([...arc, ...arc.slice(1, -1).reverse().map(([x, y]) => [x, y + k])]);
        g.save(); if (clip) g.clip(P.shape(clip)); g.globalCompositeOperation = 'multiply';
        g.filter = `blur(${ry * 0.2 * px}px)`; g.globalAlpha = 0.3; g.fillStyle = '#b07a72'; g.fill(band(ry * 0.45));
        g.filter = `blur(${1.1 * px}px)`; g.globalAlpha = 0.5; g.fillStyle = '#8a4a4a'; g.fill(band(Math.min(3, ry * 0.15))); g.restore();
    }
    // what lies under the lash line (the eye is drawn only there, so nothing shows through the lid)
    function underLash(g, q, m = 6) { const p = new Path2D(), a = q[0], b = q[q.length - 1]; p.moveTo(a[0] - m, a[1] + m); q.forEach((c) => p.lineTo(c[0], c[1])); p.lineTo(b[0] + 6, b[1] + 6); p.lineTo(b[0] + 6, b[1] + 90); p.lineTo(a[0] - m, a[1] + 90); g.clip(p); }
    // the nose hides the eyeball where it is in front of it, also at its root, where its own paint fades out
    function offNose(g, nose) { if (!nose) return; const q = new Path2D(); q.rect(-600, -800, 1300, 1400); q.addPath(P.shape(nose)); g.clip(q, 'evenodd'); }

    function head(g, p, mode) {
        const f = painter(g, mode), lit = mode === 'lit', t = p.t ?? 0, look = p.look ?? [0, 0];
        const redL = (o = {}) => cloth({ mid: '#8e2530', warm: C.redWarm, hot: C.redHot, ...o });
        f(turn(wind(H.tail, t, (x) => Math.max(0, (-70 - x) / 150), 7, 13), p.tail ?? 0), C.red, [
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
            { mass: ell(-18, -92, 25, 20, 0.3), blur: 14, color: C.blood, a: 0.6 },
            // under the cap and the kerchief
            { mass: [[-70, -240], [80, -240], [72, -186], [40, -192], [6, -190], [-24, -176], [-44, -140], [-50, -90], [-34, -30], [-70, -30]], blur: 8, color: '#5b2f48', a: 0.95, mode: 'multiply', spray: 0.12 },
            // what the nose throws on the near cheek, and the hollow under the cheekbone
            { mass: [[12, -132], [-6, -112], [-20, -90], [-12, -66], [8, -62], [30, -68], [24, -100]], blur: 6, color: '#8a4650', a: 0.85, mode: 'multiply' },
            { mass: [[-44, -84], [-26, -64], [-16, -40], [-10, -14], [-30, -10], [-50, -50]], blur: 8, color: '#6d3f56', a: 0.7, mode: 'multiply' },
            // under the lower lip
            { mass: [[14, -30], [28, -27], [40, -30], [34, -22], [20, -22]], blur: 3.5, color: '#8a4650', a: 0.7, mode: 'multiply' },
            { edge: [3, 1], blur: 0.9, color: '#ffe3b4', a: 0.95 }], { local: '#dfaf9d', grain: 0.16 });
        f(H.hair, C.hair, [{ mass: [[-4, -230], [50, -230], [50, -200], [0, -200]], blur: 7, color: '#b98f86', a: 0.8 }, { mass: [[-64, -230], [60, -232], [40, -214], [-10, -210], [-44, -190]], blur: 5, color: '#33283f', a: 0.7, mode: 'multiply' }], { local: '#c9c7cf' });
        if (lit) { line(g, [[-50, -150], [-50, -180], [-28, -204], [2, -214]], 1.6, '#3b3650', 0.7); line(g, [[-50, -160], [-40, -190], [-16, -210]], 1.3, '#d9cdd8', 0.5); }
        // eyes: white balls in their sockets, small pupils, heavy old lids
        const beside = (paint) => { g.save(); const q = new Path2D(); q.rect(-400, -600, 900, 900); q.addPath(P.shape(H.nose)); g.clip(q, 'evenodd'); paint(); g.restore(); };   // what the bridge of the nose hides
        const eye = (pts, px, py, rx, ry, near) => {
            f(pts, near ? '#b9b4c6' : '#e8d8c8', [
                { mass: near ? [[-2, -176], [14, -170], [18, -140], [6, -118], [-6, -124], [-8, -150]] : [[36, -176], [60, -170], [60, -120], [38, -122]], blur: 6, color: '#fff3dc', a: 0.95 },
                { mass: near ? [[-40, -180], [20, -180], [12, -158], [-10, -160], [-28, -146], [-34, -120], [-46, -130]] : [[28, -180], [60, -178], [56, -160], [42, -162], [32, -150]], blur: 4.5, color: '#6c6b93', a: 0.85, mode: 'multiply' }], { local: '#f7f3ea', grain: 0.1 });
            const cx = px + look[0], cy = py + look[1];
            if (mode === 'lit') { g.save(); g.clip(P.shape(pts)); dot(g, cx, cy, rx, ry, 0.05, '#1a1016'); dot(g, cx + rx * 0.36, cy - ry * 0.42, rx * 0.3, ry * 0.24, 0, '#fff6e0'); g.restore(); } else dot(g, cx, cy, rx, ry, 0, '#1b1b16');
        };
        const lidK = Math.max(0, Math.min(1, p.blink ?? 0)), lerpK = (a, b) => a + (b - a) * lidK, dense = (q) => { const o = [], n = q.length; for (let i = 0; i < n - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(n - 1, i + 2)]; for (let k = 0; k < 6; k++) { const v = k / 6; o.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * v + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * v * v + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * v ** 3))); } } o.push(q[n - 1]); return o; };
        const lashN = dense([[-36, lerpK(-149, -141)], [-25, lerpK(-155, -129)], [-10, lerpK(-160, -124.5)], [4, lerpK(-157, -129)], [14, lerpK(-150, -142)]]), lashF = dense([[29, lerpK(-153, -145)], [35, lerpK(-156, -134)], [43, lerpK(-159, -130)], [50, lerpK(-156, -134)], [57, lerpK(-151, -145)]]);
        // sockets, sunk a little
        if (lit) { g.save(); g.clip(P.shape(H.face)); g.filter = `blur(${lerpK(4, 10) * Math.abs(g.getTransform().a)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = lerpK(0.5, 0.28); dot(g, -10, -140, 27, 30, 0, '#a5646a'); dot(g, 43, -143, 16, 27, 0, '#c98672'); g.restore(); }
        const open = (q, paint) => { if (!lit) return paint(); if (lidK > 0.9) return; g.save(); underLash(g, q); paint(); g.restore(); };
        beside(() => open(lashF, () => eye(H.eyeF, 45.5, -146, 5, 8.6, false))); open(lashN, () => eye(H.eyeN, 0, -144, 6.4, 9.2, true));
        if (lit) {
            lidShade(g, H.face, [[-35, -152], [-28, -165], [-19, -172], [-9, -174.5], [1, -171.5], [8, -165], [14, -152]].map(([x, y]) => [x, y + 6 * lidK]), 21);
            lidShade(g, H.face, [[29, -156], [33, -167], [43, -173.5], [52, -168], [57, -154]].map(([x, y]) => [x, y + 6 * lidK]), 17);
            line(g, lashN, 2.8, '#24121a', 0.95, 0.4, 0.2); beside(() => line(g, lashF, 2.4, '#2f151b', 0.95, 0.5, 0.2));
        } else {
        const lids = { fade: [0, -180, 0, -163], grain: 0.12 };
        f([[-35, -147, 1], [-28, -168], [-9, -178], [8, -169], [14, -149, 1], [4, -157 + 26 * lidK], [-10, -160 + 32 * lidK], [-25, -154 + 22 * lidK]], '#7a4c56', [{ mass: [[-6, -180], [20, -174], [20, -146], [2, -152]], blur: 5, color: '#cf8765', a: 0.9 }, { edge: [0, 2], blur: 0.8, color: '#24121a', a: 0.95 }], { local: '#cf9c8d', ...lids });
        beside(() => f([[29, -152, 1], [33, -169], [43, -177], [54, -167], [57, -150, 1], [50, -156 + 24 * lidK], [42, -159 + 30 * lidK], [34, -155 + 22 * lidK]], '#a5665a', [{ mass: [[40, -180], [62, -176], [60, -146], [46, -154]], blur: 4, color: C.skinWarm, a: 0.9 }, { edge: [0, 1.9], blur: 0.7, color: '#2f151b', a: 0.95 }], { local: '#cf9c8d', ...lids }));
        }
        if (lit) { // the bags: a soft fold each, not a line
            line(g, [[-31, -132], [-22, -118], [-6, -113], [8, -120]], 2.4, '#4c2a3a', 0.7, 0.5, 0); line(g, [[-28, -122], [-14, -108], [4, -108]], 1.6, '#4c2a3a', 0.45, 0.5, 0);
            line(g, [[36, -127], [43, -121], [52, -126]], 1.8, '#8a3f34', 0.7, 0.5, 0);
            line(g, [[-5, -86], [-12, -70], [-13, -54], [-7, -41]], 2.1, '#5a2c3c', 0.55, 0.4, 0);          // from the nostril to the mouth's corner
            g.save(); g.clip(P.shape(H.face)); line(g, [[50, -80], [46, -66], [48, -52]], 1.5, '#b0583a', 0.6, 0.4, 0); g.restore();
            line(g, [[-40, -146], [-47, -152]], 1.4, '#3a2434', 0.6); line(g, [[-39, -140], [-47, -141]], 1.4, '#3a2434', 0.6);
        }
        // plead 0..1: the inner ends of both brows rise and the outer ones sink, a soft crease between them (nothing at 0)
        const plead = p.plead ?? 0, tilt = (x, far) => { if (!plead) return 0; const u = Math.max(0, Math.min(1, far ? (57 - x) / 27 : (x + 41) / 55)); return plead * (5 - 14 * u); };
        if (lit && plead) { g.save(); g.clip(P.shape(H.face)); line(g, [[17, -178], [20, -172], [19, -165]], 1.8, '#6d3a44', 0.55 * plead, 0.5, 0); g.restore(); }
        const dy = p.brow ?? 0;
for (const [k, c, w, cut] of [['browF', '#c9b0a8', '#ffeccb', 1], ['browN', '#8f8ba6', '#ffe0b8', 0]]) {
            const q = H[k].map(([x, y, z]) => [x, y + dy + tilt(x, cut), z]);
            if (lit) { g.save(); g.clip(P.shape(H.face)); g.filter = `blur(${2.4 * Math.abs(g.getTransform().a)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6; g.fillStyle = '#7c3f4a'; g.translate(-1, 5); g.fill(P.shape(q)); g.restore(); }
            f(q, c, [{ mass: cut ? [[36, -202], [66, -202], [66, -170], [46, -180]] : [[-10, -204], [24, -204], [24, -180], [-6, -180]], blur: 6, color: w, a: 0.95 }, { edge: [0.5, 1.6], blur: 0.9, color: '#5a4660', a: 0.7 }], { local: '#d8d5dc', grain: 0.1 });
            if (lit) for (const h of cut ? [[[35, -190], [41, -193.5], [47, -191]], [[46, -187], [51, -185], [54.5, -179]]] : [[[-34, -174], [-27, -180], [-18, -184.5]], [[-20, -181], [-10, -187.5], [1, -190]], [[-3, -186.5], [5, -192], [12, -194.5]]]) line(g, h.map(([x, y]) => [x, y + dy + tilt(x, cut)]), 1.1, '#5a4c68', 0.6, 0.5, 0);
        }
        // the mouth ends on the face: whatever its shape, nothing of it runs on over the kerchief
        g.save(); g.clip(P.shape(H.face));
        if (p.mouth && p.mouth !== 'o') otherMouth(f, g, p.mouth, lit, p.smile); else {
        f([[7, -39.5, 1], [16, -46], [25, -49.5], [31, -47.5], [36, -48], [43, -44.5, 1], [37, -31.5], [27, -28.5], [16, -31.5]], '#a5614f', [{ mass: [[0, -60], [24, -56], [20, -20], [0, -20]], blur: 6, color: '#5e2736', a: 0.8, mode: 'multiply' }, { mass: [[24, -30], [44, -38], [46, -20], [24, -20]], blur: 3, color: '#ee9c78', a: 0.9 }], { local: '#c98577', grain: 0.1 });
        f(H.mouth, '#2a0d16', [{ mass: [[14, -34], [24, -39], [38, -37], [30, -28], [18, -28]], blur: 2, color: '#8a3336', a: 0.9 }], { local: '#1b1b16', grain: 0 });
        if (lit) { line(g, [[3, -47], [6.5, -40], [4, -32]], 1.7, '#6d3038', 0.55, 0.5, 0); line(g, [[16, -19], [26, -16], [37, -19]], 1.6, '#a0503f', 0.5, 0.5, 0); }
        }
        g.restore();
        // the nose: no line round it. Its root is the face; the lamp takes its front, the shade its near flank
        f(H.nose, C.skin, [
            { paint: (c) => { const G = c.createLinearGradient(8, -165, 40, -60); G.addColorStop(0, '#b9776200'); G.addColorStop(0.35, '#c57a62'); G.addColorStop(1, '#c9583f'); c.fillStyle = G; c.fillRect(-20, -180, 120, 140); }, a: 1 },
            { mass: [[36, -170], [40, -140], [46, -112], [44, -84], [56, -66], [90, -60], [90, -140], [60, -170]], blur: 8, color: '#ff9d6e', a: 1 },
            { mass: [[56, -130], [64, -104], [64, -80], [72, -66], [90, -80], [84, -130]], blur: 5, color: '#ffd29c', a: 0.95 },
            { mass: [[0, -128], [16, -112], [20, -92], [32, -78], [52, -62], [60, -50], [20, -60], [-20, -80]], blur: 7, color: '#7c3344', a: 0.95, mode: 'multiply' },
            { mass: [[4, -170], [34, -170], [34, -146], [18, -136], [8, -140]], blur: 6, color: '#80525c', a: 0.75 },
            { edge: [2.6, 0], blur: 0.8, color: '#fff0c8', a: 0.95 }], { local: '#d98d7b', grain: 0.16, fade: [20, -164, 27, -128] });
        if (lit) { line(g, [[0, -100], [-1, -90], [5, -82], [13, -79.5]], 2, '#5a1f2c', 0.7, 0.5, 0); g.fillStyle = '#43141f'; g.fill(P.shape([[17, -78.5, 1], [22, -82], [29, -80.5], [33, -74, 1], [25, -75.5]])); }
        f(H.lock, '#7f86a8', [{ edge: [7, 0], blur: 3, color: '#d9d3dc', a: 0.9 }, { mass: [[-70, -230], [-20, -230], [-30, -196], [-60, -190]], blur: 6, color: '#3b3350', a: 0.8, mode: 'multiply' }], { local: '#d6d4dc', grain: 0.12 });
        if (lit) { line(g, [[-54, -186], [-52, -160], [-55, -132]], 1.5, '#4c4c70', 0.7); const w = Math.sin(t * 5.2) * 5; line(g, [[-46, -150], [-60, -136 + w * 0.3], [-84, -140 + w], [-112, -128 + w * 1.4]], 2.4, '#c9cbe0', 0.9, 0.2, 0); line(g, [[-46, -140], [-62, -122], [-82, -122 + w], [-100, -106 + w * 1.3]], 1.9, '#aab0d0', 0.85, 0.2, 0); }
        // the kerchief's hem, thick, turned over the cheek
        f(H.rim, '#8a2432', [{ edge: [4, -1], blur: 1.4, color: C.redHot, a: 0.75 }, { mass: [[-80, -240], [-40, -230], [-52, -150], [-46, -90], [-80, -90]], blur: 7, color: C.redDeep, a: 0.9 }], { local: '#8c1f28' });
        if (p.cap === false) dome(f, g, lit); else cap(g, mode, p.snow !== false);
    }
    // her kerchief over the bare head: a skull, the hem folded back over the forehead, a crease to the nape
    function dome(f, g, lit) {
        f([[-90, -190], [-95, -226], [-80, -262], [-46, -285], [-4, -290], [36, -278], [62, -250], [72, -212], [66, -188, 1], [52, -208], [22, -224], [-14, -222], [-44, -200], [-60, -168, 1]], C.red, [
            { mass: [[-110, -300], [-50, -290], [-40, -230], [-62, -160], [-110, -160]], blur: 16, color: C.redDeep, a: 0.6 }, { mass: [[30, -300], [80, -270], [84, -190], [56, -196], [44, -240]], blur: 8, color: C.redWarm, a: 1, spray: 0.3 },
            { paint: (c) => { for (const [x, y, r] of [[-74, -212, 1], [-56, -240, .9], [-30, -262, 1], [-32, -234, .9], [2, -272, .9], [0, -246, 1], [30, -258, .9], [34, -234, .9], [56, -222, .8], [-80, -186, .9], [-60, -204, .8]]) { c.fillStyle = '#e8c9a8'; for (let i = 0; i < 5; i++) { const a = i / 5 * 6.283 + x; dot(c, x + 3.4 * r * Math.cos(a), y + 3.4 * r * Math.sin(a), 2.1 * r); } c.fillStyle = '#7a1c28'; dot(c, x, y, 1.5 * r); } }, a: 0.5 },
            { edge: [3.6, -1.6], blur: 0.9, color: C.redHot, a: 0.95 }, { edge: [-22, -10], blur: 11, color: '#7d3a62', a: 0.65, spray: 0.6 }, { edge: [-3, -2.4], blur: 0.8, color: '#8f8fd0', a: 0.8 }], { local: '#a82a30' });
        f([[-60, -150, 1], [-62, -186], [-44, -212], [-14, -232], [22, -234], [52, -219], [69, -190, 1], [58, -190, 1], [44, -208], [20, -220], [-12, -217], [-38, -198], [-50, -176]], '#8a2432', [{ mass: [[20, -240], [80, -220], [74, -180], [40, -204]], blur: 6, color: C.redWarm, a: 1 }, { edge: [2, 3], blur: 1.2, color: C.redHot, a: 0.75 }, { edge: [-3, -3], blur: 1.4, color: '#4a1426', a: 0.6 }], { local: '#8c1f28' });
        if (lit) for (const q of [[[-90, -200], [-66, -226], [-46, -232]], [[-84, -240], [-60, -254], [-34, -256]], [[-92, -178], [-76, -182], [-62, -178]]]) line(g, q, 2.4, '#2c0a18', 0.6, 0.5, 0);
    }
    // closed, smiling or out of breath: (24, -39) is the middle of the lips
    function otherMouth(f, g, kind, lit, smile = 0) {      // smile 0..1: how far 'shut' has gone towards 'smile'
        if (kind === 'pant') {
            f([[4, -36, 1], [14, -47], [26, -51], [38, -49], [47, -43, 1], [44, -27], [32, -19], [18, -20], [8, -27]], '#a5614f', [{ mass: [[0, -60], [22, -58], [18, -14], [-4, -20]], blur: 6, color: '#5e2736', a: 0.8, mode: 'multiply' }, { mass: [[24, -24], [46, -36], [50, -14], [24, -12]], blur: 3, color: '#ee9c78', a: 0.9 }], { local: '#c98577', grain: 0.1 });
            f([[10, -37, 1], [22, -44], [42, -42, 1], [38, -28], [24, -24], [14, -28]], '#2a0d16', [{ mass: [[14, -30], [26, -35], [40, -32], [32, -20], [16, -20]], blur: 2, color: '#8a3336', a: 0.9 }], { local: '#1b1b16', grain: 0 });
            return;
        }
        const s = kind === 'smile' ? 1 : smile;
        f([[2, -40 - 5 * s, 1], [14, -44 + 2 * s], [26, -45 + 3 * s], [34, -44 + 2 * s], [40.5, -41 - 4 * s, 1], [35, -33 + 3 * s], [26, -30 + 4 * s], [12, -33 + 3 * s]], '#a5614f', [{ mass: [[-6, -60], [20, -56], [16, -20], [-6, -20]], blur: 7, color: '#5e2736', a: 0.7, mode: 'multiply' }, { mass: [[22, -34 + 2 * s], [44, -38], [46, -22], [22, -22]], blur: 3, color: '#ee9c78', a: 0.85 }], { local: '#c98577', grain: 0.1 });
        line(g, [[-1, -41 - 7 * s], [8, -39 - s], [23, -38 + 3 * s], [34, -39.5 + 1.5 * s], [41.5, -42 - 4 * s]], 3.2, '#3a1420', 0.95, 0.5, 0.05);
        if (lit) { line(g, [[-3, -48 - 5 * s], [-6, -41 - 4 * s], [-2, -34 - 2 * s]], 1.8, '#6d3038', 0.6, 0.5, 0); line(g, [[16, -20 + 3 * s], [26, -17 + 3 * s], [37, -20 + 3 * s]], 1.6, '#a0503f', 0.5, 0.5, 0); if (s) { line(g, [[-8, -92], [-17, -72], [-17, -54]], 2, '#5a2c3c', 0.6 * s, 0.4, 0); line(g, [[-36, -120], [-22, -112], [-4, -113], [8, -120]], 2, '#8a3f34', 0.55 * s, 0.5, 0); } }
    }
    // the cap alone, on the head's frame ((0, 0) is the chin; its band sits at y -230, 134 wide)
    function cap(g, mode = 'lit', snow = true) {
        const f = painter(g, mode), lit = mode === 'lit';
        f(H.crown, C.coat, cloth({ core: 54, lit: 20, more: [shadow([[-110, -330], [-60, -330], [-40, -260], [-30, -200], [-90, -200]], 0.45, 14)] }), { local: '#33466e' });
        f(H.band, '#8a2432', [{ mass: [[-90, -260], [-20, -250], [-10, -190], [-90, -200]], blur: 10, color: C.redDeep, a: 1 }, { mass: [[40, -260], [80, -260], [80, -200], [48, -200]], blur: 7, color: '#ff7a42', a: 1 }, { edge: [-3, 0], blur: 1, color: '#7e86c8', a: 0.7 }], { local: '#a82a30' });
        f(ell(-18, -313, 83, 15, -0.11, 14), '#2c5c94', [{ edge: [0, -9], blur: 4, color: '#6fb1df', a: 0.9, spray: 0.6 }, { mass: [[30, -340], [80, -340], [80, -300], [40, -306]], blur: 7, color: '#ffcf98', a: 0.8 }], { local: '#46598a' });
        if (snow) f([[-104, -306, 1], [-84, -326], [-40, -338], [12, -340], [50, -334], [70, -324, 1], [52, -319], [30, -322], [6, -314], [-22, -315], [-48, -307], [-78, -307]], '#4b93c8', [{ mass: [[20, -346], [80, -346], [80, -310], [36, -318]], blur: 7, color: '#ffd9a6', a: 1 }, { edge: [0, -7], blur: 3, color: '#a5dbf5', a: 0.8, spray: 0.5 }, { edge: [0, 5], blur: 3, color: '#1f5f98', a: 0.8, spray: 0.4 }], { local: '#eef4f8' });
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
            shadow([[60, -960], [150, -960], [204, -930], [236, -890], [150, -826], [60, -800]], 0.65, 16),
            // the forearm takes the lamp, and the light turns with the cloth round the elbow
            { mass: [[266, -1140], [306, -1150], [300, -1050], [288, -966], [270, -908], [238, -874], [206, -864], [214, -884], [244, -920], [256, -990]], blur: 9, color: '#e0a878', a: 0.95, spray: 0.35 },
            // folds gathered in the crook, dying before they reach the elbow
            shadow([[186, -1012], [206, -1000], [236, -972], [262, -962], [232, -958], [200, -980]], 0.75, 4.5), shadow([[204, -1040], [226, -1022], [258, -1014], [228, -1008]], 0.6, 4), shadow([[164, -988], [184, -970], [204, -934], [180, -950]], 0.55, 6)] }), { local: '#33466e' });
        g.save(); g.translate(281, -1184); g.rotate(0.33); mittFar(f, g, mode); g.restore();
        g.restore();
    }

    // the thumb is the same wool as the hand: its root melts into the heel, only its far side has an edge
    const ribs = (g, y0, y1, w, up) => { for (let i = -3; i <= 3; i++) { const x = i * w / 3.4; line(g, up ? [[x, y0], [x * 1.05, y1]] : [[y0, x], [y1, x * 1.05]], 2.2, '#33283a', 0.42, 0.5, 0.2); } };
    function mittFar(f, g, mode) {
        const lit = mode === 'lit', low = { mass: [[-60, 14], [90, 20], [90, -40], [40, -34], [6, -22], [-24, -14], [-44, -30]], blur: 9, color: C.woolWarm, a: 1, spray: 0.3 };       // the lamp is under the fist
        f(M.fist, C.wool, [low, { mass: [[-8, 12], [60, 12], [60, -30], [30, -26], [8, -12]], blur: 7, color: C.woolHot, a: 0.8, spray: 0.25 },
            { mass: [[-24, -60], [4, -44], [30, -36], [54, -38], [40, -24], [10, -26], [-14, -34]], blur: 5, color: '#4a3230', a: 0.85, mode: 'multiply' },   // under the folded fingers
            { mass: [[-40, 12], [40, 14], [38, 0], [-38, -4]], blur: 4, color: '#5a4038', a: 0.8, mode: 'multiply' }], { local: '#c08b45' });
        if (lit) ribs(g, 6, -16, 30, true);
        f(M.fold, '#75603f', [{ mass: [[-60, -140], [-70, -70], [-30, -66], [-20, -100], [30, -112], [60, -130]], blur: 13, color: C.woolDeep, a: 0.6, spray: 0.3 },
            { mass: [[-10, -30], [30, -26], [80, -40], [84, -84], [62, -78], [46, -58], [10, -56]], blur: 8, color: C.woolHot, a: 0.95, spray: 0.3 },
            { edge: [8, 2], blur: 4, color: C.woolWarm, a: 0.9 }, { edge: [2.6, 1.6], blur: 0.9, color: '#fff0c4', a: 0.95 }, { edge: [-6, -9], blur: 4, color: '#8b7f68', a: 0.7, spray: 0.3 }, { edge: [-1.8, -2.4], blur: 0.9, color: '#d3cba8', a: 0.75 },   // wool, not blue: the sky behind is that blue
            // the fingers inside: three shallow dents in the wool
            { mass: [[[-16, -122], [-10, -124], [-4, -98], [-9, -96]], [[14, -124], [20, -123], [22, -98], [17, -97]], [[41, -113], [46, -110], [44, -90], [40, -92]]], blur: 3, color: '#3a2c34', a: 0.42, mode: 'multiply' },
            // what the thumb throws on them
            { mass: [[-40, -86], [-6, -93], [24, -92], [42, -80], [44, -62], [30, -48], [6, -44], [-30, -56]], blur: 5, color: '#6a4a38', a: 0.8, mode: 'multiply' }], { local: '#c99548' });
        f(M.thumbF, '#80663f', [{ mass: [[-34, 0], [-6, -4], [4, -44], [40, -50], [44, -64], [18, -66], [-10, -58], [-26, -34]], blur: 7, color: C.woolHot, a: 1, spray: 0.2 },
            { edge: [2.4, 2], blur: 0.9, color: '#fff0c4', a: 0.9 }, { edge: [-3, -8], blur: 5, color: '#5a4a42', a: 0.75, spray: 0.3 }], { local: '#cf9a52', fade: mode === 'lit' ? [-36, -14, -24, -46] : null });
        if (lit) { line(g, [[-50, -62], [-38, -72], [-22, -78]], 2.4, '#33262e', 0.55, 0.5, 0); line(g, [[-9, -40], [-13, -30], [-13, -20]], 2, '#7a5030', 0.55, 0.4, 0); line(g, [[8, -83], [13, -77], [13, -70]], 1.6, '#4a3a34', 0.45, 0.4, 0); }
        f(M.cuffF, '#24375c', cloth({ core: 30, lit: 18, more: [{ mass: [[8, -14], [50, 0], [46, 44], [14, 36]], blur: 8, color: '#efc08c', a: 0.9 }, { edge: [0, -3], blur: 1, color: '#c79a7c', a: 0.7 }] }), { local: '#46598a' });
    }
    function mittNear(f, g, mode) {
        const lit = mode === 'lit';
        f(M.back, C.wool, [{ mass: [[34, -50], [80, -50], [112, -20], [110, 26], [84, 46], [70, 20], [66, -10]], blur: 11, color: C.woolWarm, a: 1, spray: 0.3 },
            { mass: [[84, -36], [110, -20], [112, 20], [92, 40], [90, 10]], blur: 5, color: C.woolHot, a: 0.95 }, { edge: [2.4, -0.6], blur: 0.9, color: '#ffe9bb', a: 0.9 },
            { mass: [[-14, 50], [80, 56], [70, 34], [30, 26], [-14, 16]], blur: 8, color: C.woolDeep, a: 0.85, spray: 0.3 },
            // the back of the hand is a plane, the fingers turn away from it: one soft change of tone, no marks
            { mass: [[62, -30], [74, -10], [76, 14], [66, 34], [80, 36], [94, 14], [94, -14], [82, -32]], blur: 8, color: '#a5713a', a: 0.5 },
            { mass: [[[112, -9], [96, -11], [80, -6], [95, -5]], [[106, 11], [90, 11], [75, 16], [89, 17]]], blur: 2, color: '#4a3230', a: 0.5, mode: 'multiply' },
            { mass: [[4, -20], [30, -16], [44, -26], [66, -34], [94, -36], [92, -26], [60, -22], [36, -4], [14, 0]], blur: 5, color: '#5a4038', a: 0.75, mode: 'multiply' },   // under the thumb
            { mass: [[-14, -34], [6, -34], [8, 34], [-14, 34]], blur: 5, color: '#4a3230', a: 0.75, mode: 'multiply' }], { local: '#c08b45' });
        if (lit) ribs(g, 0, 20, 28, false);
        // the edge of the lapel, gathered between the thumb and the first finger
        f(M.pinch, '#2a3a5e', [{ mass: [[96, -60], [150, -60], [150, -10], [120, -24], [104, -36]], blur: 7, color: '#b98a72', a: 0.95, spray: 0.3 }, { edge: [2, -1.6], blur: 0.9, color: '#ffd9a0', a: 0.85 },
            { mass: [[46, -50], [90, -54], [100, -40], [96, -14], [50, -20]], blur: 7, color: '#0d172e', a: 0.8, mode: 'multiply' }], { local: '#46598a' });
        if (lit) { line(g, [[88, -40], [110, -41], [134, -46]], 2.6, '#141f3c', 0.75, 0.3, 0); line(g, [[92, -30], [112, -29], [131, -24]], 2.4, '#141f3c', 0.7, 0.3, 0); line(g, [[94, -37], [112, -37], [133, -41]], 1.3, '#e6b48c', 0.55, 0.5, 0); }
        f(M.thumbN, '#7d6140', [{ mass: [[30, -40], [60, -52], [100, -62], [100, -36], [60, -34], [44, -22]], blur: 7, color: C.woolWarm, a: 1, spray: 0.25 },
            { mass: [[74, -60], [100, -66], [98, -38], [80, -40]], blur: 5, color: C.woolHot, a: 0.95 }, { edge: [2.2, -0.6], blur: 0.9, color: '#ffe9bb', a: 0.9 }, { edge: [-3, -5], blur: 3, color: '#4c4a5e', a: 0.6, spray: 0.3 }], { local: '#cf9a52', fade: lit ? [8, -14, 34, -38] : null });
        if (lit) { line(g, [[38, -16], [46, -29], [58, -37]], 2.2, '#33262e', 0.5, 0.6, 0); line(g, [[70, -66], [73, -59], [71, -52]], 1.6, '#4a3a34', 0.45, 0.4, 0); }
        f(M.cuffN, '#24375c', cloth({ core: 26, lit: 14, warm: '#c79a7c', more: [{ edge: [0, 8], blur: 5, color: '#0d172e', a: 0.6 }] }), { local: '#46598a' });
    }
    // the hand's own shade on the coat, away from the lamp: without it the mitten floats
    function shade(g, m) {
        g.save(); g.rotate(-0.1); g.scale(1 / 0.96, 1 / 0.96); g.rotate(0.5); g.translate(-bx(-12, -846), 846); g.clip(P.shape(B.torso)); g.setTransform(m);
        g.filter = `blur(${7 * Math.hypot(m.a, m.b)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; g.fillStyle = '#1a2140'; g.translate(-7, 15); g.fill(P.shape(M.back)); g.restore();
    }
    // the near arm in two pieces: the upper arm goes under the collar, the forearm comes back over it
    function upperArm(g, p, mode) {
        painter(g, mode, bent)(N.upper, C.coat, [
            { edge: [-26, -16], blur: 14, color: '#2b5690', a: 0.75, spray: 0.55 }, { edge: [-4.5, -3], blur: 0.9, color: '#5b97d4', a: 0.95 },
            { mass: [[0, -980], [-72, -974], [-130, -920], [-176, -842], [-204, -782], [-176, -800], [-138, -868], [-92, -926], [-30, -946]], blur: 6, color: '#7fbbe4', a: 0.9, spray: 1, dot: 2.2 },
            { mass: [[0, -910], [-60, -860], [-96, -800], [-130, -730], [-176, -668], [-150, -640], [-20, -800]], blur: 10, color: '#0a1226', a: 0.8, spray: 0.3 },
            // the forearm's shade, and the cloth pushed up by the bend
            { mass: [[-236, -716], [-206, -742], [-160, -768], [-116, -806], [-90, -800], [-120, -740], [-200, -690]], blur: 8, color: '#0a1226', a: 0.8, mode: 'multiply' },
            shadow([[-196, -752], [-172, -776], [-150, -812], [-160, -776], [-182, -746]], 0.6, 4)], { local: '#33466e' });
    }
    function nearArm(g, p, mode) {
        const f = painter(g, mode, bent);
        f(N.fore, C.coat, [
            { edge: [-14, -12], blur: 9, color: '#2b5690', a: 0.45, spray: 0.5 },
            { mass: [[-30, -880], [10, -800], [-34, -790], [-72, -790], [-118, -762], [-164, -734], [-196, -724], [-150, -770], [-96, -816]], blur: 9, color: '#8f7470', a: 0.95, spray: 0.4 },
            { mass: [[-50, -870], [-4, -800], [-30, -802], [-70, -826]], blur: 6, color: '#e8b282', a: 0.95 }, { edge: [0, -2.6], blur: 0.9, color: '#c39a86', a: 0.55 },
            { mass: [[-250, -640], [-200, -640], [-140, -676], [-60, -738], [0, -790], [-20, -800], [-80, -764], [-150, -712], [-206, -682]], blur: 9, color: '#0a1226', a: 0.85, mode: 'multiply', spray: 0.3 },
            // folds that start at the inside of the elbow and open along the forearm
            shadow([[-206, -724], [-176, -722], [-138, -734], [-108, -756], [-140, -724], [-178, -710]], 0.65, 4.5), shadow([[-220, -704], [-190, -700], [-158, -704], [-190, -690]], 0.6, 4), shadow([[-226, -690], [-206, -682], [-180, -682], [-206, -674]], 0.5, 3.5)], { local: '#33466e', fade: mode === 'lit' ? [-242, -684, -196, -704] : null });
        g.save(); g.translate(bx(-12, -846), -846); g.rotate(-0.5); g.scale(0.96, 0.96); g.rotate(0.1);
        if (mode === 'lit') shade(g, g.getTransform());
        mittNear(painter(g, mode), g, mode); g.restore();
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
        upperArm(g, p, mode);
        f(B.lapelN, '#22355a', [{ mass: [[-30, -950], [30, -890], [-20, -810], [-60, -840], [-50, -900]], blur: 9, color: '#8d7a78', a: 0.95, spray: 0.4 }, { edge: [4, -4], blur: 1.2, color: C.coatHot, a: 0.85 }, { edge: [-18, 0], blur: 9, color: '#2f5f9c', a: 0.7, spray: 0.5 }, { edge: [-4, -1], blur: 0.9, color: '#5b97d4', a: 0.95 }], { local: '#46598a' });
        nearArm(g, p, mode);
        g.restore();
    }
    // where the lamp's bail hangs, in figure units, for a pose (the same path farArm walks)
    function lampAt(p) { const a = p.arm ?? 0, x = 334 - 70, y = -1230 + 900, X = 70 + AX + x * Math.cos(a) - y * Math.sin(a), Y = -900 + x * Math.sin(a) + y * Math.cos(a), l = p.lean ?? 0; return [X * Math.cos(l) - Y * Math.sin(l), X * Math.sin(l) + Y * Math.cos(l)]; }
    root.Keeper = { draw, head, cap, lampAt, parts: { B: RAW, C, HEAD_AT } };
})(window);
