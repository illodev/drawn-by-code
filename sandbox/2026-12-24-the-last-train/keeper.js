// The crossing keeper: a tall, stooped woman shaped like a railway signal (a long flared
// column and one arm straight out with a lamp). Drawn facing right, origin on the ground
// between her feet, y up is negative, about 620 units tall.
// Her near arm is her RIGHT one (she faces right, we stand on her right side): right hand,
// forearm from below, palm away from us; the mitten closes over the lamp's wire from above,
// so we see the little finger's side and the back of the hand and no thumb (skill hands,
// «a figure in profile holding something up with its right hand»).
const Keeper = (() => {
    const C = { coat: '#3a4a68', coatD: '#26324c', coatL: '#4d6084', red: '#b8372d', redD: '#7c1f22', must: '#e0953a', mustD: '#9a6420', skin: '#e2a585', skinD: '#b8694f', hair: '#c3c0cb', brass: '#d9a441', iron: '#4a4650', mitt: '#8c2f34' };
    const { taper, puff, soft, spray, path } = PaintedLight;
    const line = (g, pts, w, col, m) => taper(g, pts, w, col, m, 0.08);

    // --- body ------------------------------------------------------------------------------
    // the coat: hunched back, tight belt, the skirt thrown back by the wind into a point
    const COAT = [[-30, -480], [-76, -462], [-112, -412], [-116, -350], [-92, -262], [-112, -200], [-168, -132], [-262, -86, 1], [-204, -74], [-186, -58, 1], [-150, -72], [-118, -48, 1], [-60, -44], [-30, -30, 1], [18, -40], [70, -34], [112, -52, 1], [96, -150], [76, -248], [84, -322], [86, -390], [68, -446], [28, -476]];
    // the wind in the skirt: nothing at the belt, most at the flying point
    const blown = (pts, t) => pts.map(([x, y, c]) => { const k = Math.max(0, Math.min(1, (-60 - x) / 200)) * Math.max(0, Math.min(1, (y + 215) / 90)); return [x + 7 * k * Math.sin(t * 5.2 + 1 - k * 2), y + 13 * k * Math.sin(t * 5.2 - k * 2.6), c]; });
    const coat = (t) => ({
        pts: blown(COAT, t), ten: 0.42, fill: C.coat, puff: 0.92, flat: 12, h: 0.5, z: 0, grid: 220, gloss: 0.05, bumpK: 30, bumpBlur: 1,
        paint(g) {
            const v = g.createLinearGradient(0, -460, 0, -40); v.addColorStop(0, '#46587b'); v.addColorStop(0.5, C.coat); v.addColorStop(1, '#2a3754'); g.fillStyle = v; g.fillRect(-300, -500, 460, 520);
            // the hollows of the skirt, each with one crisp side
            for (const [pts, w] of [[[[-84, -244], [-116, -170], [-200, -84]], 22], [[[-58, -238], [-78, -150], [-122, -52]], 26], [[[-14, -234], [-22, -140], [-34, -36]], 22], [[[58, -236], [66, -140], [84, -44]], 18]]) { soft(g, pts, w, '#131b30', 5, 0.62); line(g, pts.map(([x, y]) => [x + w * 0.32, y]), 2, '#10172a', 0.6); }
            line(g, [[60, -456], [50, -340], [40, -246]], 2.4, '#10172a', 0.6); line(g, [[40, -210], [36, -130], [46, -36]], 2.6, '#10172a', 0.5);
            g.save(); g.setLineDash([5, 5]); g.strokeStyle = '#7d8fb4'; g.globalAlpha = 0.38; g.lineWidth = 1; g.beginPath(); g.moveTo(53, -452); g.bezierCurveTo(44, -360, 40, -300, 33, -246); g.moveTo(34, -208); g.bezierCurveTo(29, -150, 32, -90, 39, -40); g.stroke(); g.restore();
            line(g, [[-56, -452], [-82, -372], [-74, -262]], 1.6, '#18203a'); line(g, [[-100, -300], [-60, -286], [-20, -290]], 1.6, '#18203a', 0.2); line(g, [[-96, -282], [-66, -270], [-36, -272]], 1.4, '#18203a', 0.2);
            const r = Motion.rng('coat-frost'); spray(g, r, [-270, -190, 400, 170], 5200, '#dfe9f6', (x, y) => Math.max(0, (y + 128 + 14 * Math.sin(x * 0.07) - Math.min(0, x + 90) * 0.24) / 100) ** 2.4, 0.4, 1.7);
            taper(g, [[-116, -380], [-110, -412], [-78, -458], [-40, -476]], 12, '#e9f0fa', 0.6, 0.15); spray(g, r, [-124, -486, 130, 110], 2300, '#e9f0fa', (x, y) => Math.max(0, 1 - (y + 478 - Math.max(0, -40 - x) * 1.0 - Math.max(0, -84 - x) * 1.4) / 24) * 0.9, 0.5, 2.0);
        },
        bump(g) {
            const f = (pts, w, l) => { g.filter = 'blur(2px)'; taper(g, pts, w, l > 0 ? '#ffffff' : '#000000', 0.6, 0.12); g.filter = 'none'; };
            f([[-88, -240], [-140, -150], [-236, -86]], 20, 1); f([[-80, -240], [-112, -160], [-186, -70]], 18, -1); f([[-70, -238], [-94, -150], [-150, -66]], 22, 1); f([[-54, -236], [-74, -140], [-112, -52]], 20, -1); f([[-34, -234], [-48, -140], [-70, -44]], 26, 1); f([[-10, -232], [-18, -140], [-28, -34]], 18, -1); f([[14, -232], [12, -140], [10, -40]], 26, 1); f([[40, -230], [40, -140], [50, -36]], 14, -1); f([[62, -232], [74, -140], [94, -48]], 20, 1);
            f([[-112, -330], [-66, -302], [-16, -304]], 12, -1); f([[-114, -350], [-66, -322], [-10, -322]], 12, 1); f([[-104, -296], [-70, -278], [-30, -278]], 9, 1);
        },
    });
    // the red lining, seen where the skirt flies up
    const lining = (t) => ({ pts: blown([[-170, -128, 1], [-262, -88, 1], [-226, -58], [-196, -44, 1], [-164, -50], [-132, -30, 1], [-80, -24], [-30, -22, 1], [40, -24], [106, -46, 1], [60, -120, 1]], t), ten: 0.42, fill: '#6b1d25', puff: 0.5, flat: 20, h: 0.2, z: -24, grid: 120, paint(g) { for (const p of [[[-150, -120], [-180, -80], [-190, -40]], [[-110, -110], [-126, -70], [-128, -26]], [[-20, -90], [-26, -50], [-28, -20]]]) line(g, p, 3, '#2e0a14', 0.7); } });
    const boot = (far) => () => ({ pts: [[-27, -104, 1], [23, -104, 1], [25, -46], [29, -14, 1], [-28, -12, 1], [-28, -46]], ten: 0.4, fill: far ? '#3b3440' : '#544a50', puff: 1, flat: 3, h: 0.6, z: far ? -46 : -8, grid: 70, bumpK: 12,
        paint(g) { const r = Motion.rng('boot' + far); line(g, [[-22, -58], [2, -48], [22, -54]], 2, '#1f1a26', 0.4); line(g, [[-24, -44], [-6, -36], [12, -40]], 1.8, '#1f1a26', 0.4); spray(g, r, [-40, -90, 80, 100], 1500, '#e6eef8', (x, y) => Math.max(0, (y + 56 + 7 * Math.sin(x * 0.2)) / 60) ** 1.6, 0.6, 2.4); },
        bump(g) { taper(g, [[-26, -62], [2, -52], [26, -58]], 8, '#fff', 0.5); taper(g, [[-26, -50], [0, -40], [26, -46]], 8, '#000', 0.5); } });
    const collar = () => ({ pts: [[-92, -424, 1], [-108, -474, 1], [-78, -524, 1], [-40, -506], [0, -484, 1], [-6, -448], [-50, -432]], ten: 0.4, fill: '#40517a', puff: 0.8, flat: 8, h: 0.5, z: 30, grid: 90, paint(g) { line(g, [[-104, -472], [-76, -516], [-38, -499]], 1.4, '#8296bf'); line(g, [[-90, -430], [-66, -474], [-20, -484]], 2, '#151d33', 0.6); const r = Motion.rng('collar-snow'); spray(g, r, [-112, -530, 100, 50], 800, '#eef4fb', (x, y) => Math.max(0, 1 - (y + 522 - Math.max(0, -76 - x) * 1.6 - Math.max(0, x + 76) * 0.45) / 13), 0.6, 2); } });
    const belt = () => ({ pts: [[-97, -268, 1], [-44, -248], [26, -244], [79, -256, 1], [79, -226, 1], [26, -213], [-46, -217], [-96, -238, 1]], ten: 0.4, fill: '#2b3856', puff: 0.5, flat: 12, h: 0.5, z: 44, grid: 90,
        paint(g) { line(g, [[-96, -263], [-44, -243], [26, -239], [79, -251]], 1.4, '#6f84b0'); line(g, [[-95, -242], [-46, -222], [26, -218], [79, -231]], 1.6, '#10172a'); } });
    const buckle = () => ({ pts: [[34, -250, 1], [62, -252, 1], [63, -219, 1], [35, -215, 1]], ten: 0.2, fill: C.brass, puff: 0.8, flat: 3, z: 54, h: 0.6, gloss: 1.1, grid: 40, paint(g) { g.fillStyle = '#2b3856'; g.fillRect(41, -243, 15, 20); line(g, [[40, -233], [50, -234], [60, -234]], 4, '#e8bd66'); } });
    const flap = () => ({ pts: [[-72, -190, 1], [-14, -182, 1], [-17, -152], [-46, -148], [-80, -162, 1]], ten: 0.4, fill: '#435478', puff: 0.4, flat: 10, z: 50, h: 0.4, grid: 60, paint(g) { line(g, [[-78, -164], [-46, -151], [-18, -155]], 2, '#10172a'); line(g, [[-70, -186], [-16, -178]], 1.2, '#7387b0'); } });
    const button = (r = 6.5) => () => ({ pts: [[0, -r], [r, 0], [0, r], [-r, 0]], ten: 0.83, fill: C.brass, puff: 1, h: 0.8, z: 52, gloss: 1.2, grid: 30, paint(g) { g.strokeStyle = '#8a5a1c'; g.lineWidth = 1.2; g.beginPath(); g.arc(0, 0, r * 0.62, 0, 7); g.stroke(); } });
    // the furled flags of her trade, red and green, stuck through the belt (cloth up, stick down)
    const flagOf = (col, dark, lite, id) => () => ({ pts: [[-15, -150, 1], [-4, -158], [10, -152, 1], [15, -100], [11, -52], [5, -6, 1], [-6, -4, 1], [-13, -50], [-19, -104]], ten: 0.42, fill: col, puff: 0.95, flat: 2, z: 54, h: 0.7, grid: 100, bumpK: 14,
        paint(g) { for (const [p, w, c] of [[[[-12, -146], [-6, -100], [-9, -50], [-3, -10]], 2.2, dark], [[[2, -152], [7, -104], [2, -56], [2, -12]], 2.2, dark], [[[-6, -148], [0, -100], [-4, -52]], 1.4, lite], [[[9, -146], [12, -104], [7, -60]], 1.4, lite]]) line(g, p, w, c, 0.4); puff(g, 0, -4, 26, dark, 0.8); g.strokeStyle = '#d8c9a4'; g.lineWidth = 3.2; g.beginPath(); g.moveTo(-18, -78); g.quadraticCurveTo(0, -70, 15, -80); g.stroke(); },
        bump(g) { for (const [p, c] of [[[[-12, -148], [-6, -100], [-9, -8]], '#000'], [[[-4, -150], [1, -100], [-3, -8]], '#fff'], [[[3, -152], [7, -104], [2, -10]], '#000'], [[[11, -148], [14, -104], [8, -20]], '#fff']]) taper(g, p, 7, c, 0.4, 0.4); } });
    const flagCorner = (t) => { const a = 5 * Math.sin(t * 7), b = 6 * Math.sin(t * 7 + 1.4); return { pts: [[8, -154, 1], [-20, -160 + a * 0.4], [-48, -172 + a], [-78, -168 + b * 0.8], [-108, -182 + b, 1], [-104, -158 + b], [-92, -140 + b, 1], [-66, -136 + a], [-38, -142 + a * 0.6], [-10, -122, 1]], ten: 0.44, fill: C.red, puff: 0.7, flat: 7, z: 50, h: 0.4, grid: 70, bumpK: 14, paint(g) { line(g, [[0, -138], [-34, -156], [-68, -152 + a], [-98, -160 + b]], 2, C.redD, 0.3); puff(g, 2, -134, 30, C.redD, 0.8); }, bump(g) { for (const [x, c] of [[-22, '#000'], [-42, '#fff'], [-62, '#000'], [-84, '#fff']]) taper(g, [[x + 6, -180], [x, -156], [x + 4, -124]], 13, c, 0.5, 0.4); } }; };
    const flagStick = () => ({ pts: [[-4, -170, 1], [4, -170, 1], [4.5, 58, 1], [-4.5, 58, 1]], ten: 0.2, fill: '#a9743f', puff: 1, z: 48, grid: 90, paint(g) { line(g, [[-1, -160], [-1, 56]], 1, '#6a4322'); } });
    const whistle = () => ({ pts: [[0, 0]], box: [-30, -420, 90, 130], path: new Path2D(), z: 54, n: [0.1, -0.2, 1], gloss: 0.9, draw(g) { g.strokeStyle = '#c99a48'; g.lineWidth = 1.8; g.setLineDash([2.6, 1.8]); g.beginPath(); g.moveTo(44, -396); g.bezierCurveTo(40, -330, 4, -322, -8, -352); g.stroke(); g.setLineDash([]); g.fillStyle = '#e0b25a'; g.beginPath(); g.roundRect(-17, -356, 17, 9, 3); g.arc(-14, -347, 7, 0, 7); g.fill(); g.fillStyle = '#6a4316'; g.beginPath(); g.arc(-14, -347, 2.4, 0, 7); g.fill(); g.fillRect(-7, -356, 3, 4); } });
    // --- the arm with the lamp: a wide sleeve, its turned cuff, the mitten ---------------------
    const SLEEVE = [[-36, -452], [16, -466], [72, -446], [128, -424, 1], [180, -466], [246, -545, 1], [304, -494, 1], [262, -424], [206, -362], [172, -336, 1], [112, -334], [50, -350], [-6, -376], [-44, -412]];
    const sleeve = () => ({ pts: SLEEVE, ten: 0.42, fill: C.coat, puff: 0.95, flat: 6, h: 0.62, z: 46, grid: 190, bumpK: 26, bumpBlur: 1,
        paint(g) { const v = g.createLinearGradient(20, -330, 220, -520); v.addColorStop(0, '#2e3c5a'); v.addColorStop(1, '#48597f'); g.fillStyle = v; g.fillRect(-60, -600, 420, 290);
            // creases fan out from the inside of the elbow
            for (const [p, w] of [[[[128, -424], [142, -394], [138, -352]], 2.8], [[[132, -422], [162, -396], [172, -350]], 2.4], [[[122, -424], [118, -398], [100, -366]], 2.2], [[[140, -430], [180, -414], [206, -386]], 2]]) line(g, p, w, '#10172a', 0.25);
            soft(g, [[126, -424], [150, -396], [166, -342]], 22, '#141c32', 5, 0.55); line(g, [[-30, -446], [-12, -416], [-14, -384]], 2, '#10172a', 0.4); line(g, [[180, -344], [218, -378], [268, -440]], 1.4, '#7a8eb6', 0.5);
            taper(g, [[-40, -444], [-8, -462], [30, -460], [74, -445], [118, -428]], 13, '#edf3fb', 0.4, 0.2); const r = Motion.rng('sleeve-snow'); spray(g, r, [-44, -490, 260, 90], 4200, '#edf3fb', (x, y) => Math.max(0, 1 - (y - (x < 16 ? -462 + (16 - x) * 0.24 : x < 128 ? -464 + (x - 16) * 0.36 : -424 - (x - 128) * 0.9)) / (x < 128 ? 17 : 9)) * 0.95, 0.5, 2.1); },
        bump(g) { g.filter = 'blur(1.6px)'; for (const [p, w, c] of [[[[124, -426], [132, -396], [120, -346]], 15, '#fff'], [[[130, -426], [146, -396], [146, -340]], 12, '#000'], [[[134, -424], [160, -398], [170, -342]], 14, '#fff'], [[[138, -428], [176, -408], [194, -364]], 11, '#000'], [[[146, -434], [190, -420], [222, -390]], 13, '#fff'], [[[118, -426], [108, -400], [84, -352]], 11, '#000'], [[[196, -484], [226, -458], [252, -434]], 9, '#000'], [[[210, -500], [240, -474], [266, -448]], 10, '#fff'], [[[30, -458], [36, -420], [22, -362]], 14, '#000'], [[[54, -450], [64, -410], [54, -352]], 16, '#fff']]) taper(g, p, w, c, 0.3, 0.1); g.filter = 'none'; } });
    const cuff = () => ({ ghost: 1, pts: [[234, -540, 1], [256, -566, 1], [290, -544], [320, -506, 1], [298, -478, 1], [270, -512]], ten: 0.4, fill: '#51648b', puff: 0.8, flat: 6, h: 0.6, z: 66, grid: 70, paint(g) { line(g, [[238, -538], [268, -516], [296, -484]], 1.8, '#151d33'); line(g, [[257, -561], [290, -539], [315, -508]], 1.4, '#93a7ce'); for (const [x, y] of [[262, -540], [286, -517]]) { puff(g, x, y, 5, '#e0b25a', 1); g.fillStyle = '#c9923a'; g.beginPath(); g.arc(x, y, 3.6, 0, 7); g.fill(); } } });
    // the far arm, hugging the coat shut under the near one: left hand, forearm across her front,
    // palm to her, its back towards the train, so we see the closed fist from the thumb's side
    const farSleeve = () => ({ pts: [[70, -420, 1], [98, -404], [130, -346], [140, -304, 1], [122, -278], [84, -268], [56, -270, 1], [52, -318, 1], [76, -336], [66, -380]], ten: 0.42, fill: '#33425f', puff: 0.9, flat: 6, h: 0.5, z: 48, grid: 90, bumpK: 18, bumpBlur: 1, paint(g) { line(g, [[132, -300], [112, -318], [82, -326]], 2.2, '#10172a', 0.4); line(g, [[126, -288], [106, -304], [80, -308]], 1.8, '#10172a', 0.4); }, bump(g) { taper(g, [[136, -302], [112, -314], [74, -318]], 10, '#fff', 0.4); taper(g, [[130, -290], [106, -300], [74, -300]], 9, '#000', 0.4); } });
    const farCuff = () => ({ pts: [[36, -318, 1], [60, -323, 1], [66, -268, 1], [40, -262, 1], [33, -290]], ten: 0.4, fill: '#5a6e97', puff: 0.8, flat: 6, h: 0.5, z: 62, grid: 50, paint(g) { line(g, [[57, -320], [59, -296], [63, -270]], 1.8, '#151d33', 0.5); line(g, [[39, -314], [37, -290], [43, -266]], 1.4, '#9fb2d6', 0.5); puff(g, 50, -286, 5, '#e0b25a', 1); g.fillStyle = '#c9923a'; g.beginPath(); g.arc(50, -288, 3.4, 0, 7); g.fill(); } });
    const farMitten = () => ({ pts: [[42, -315, 1], [18, -321], [-6, -314], [-19, -299], [-15, -281], [2, -270], [24, -265], [44, -266, 1]], ten: 0.44, fill: '#8a2d36', puff: 0.9, flat: 4, h: 0.6, z: 58, grid: 70, bumpK: 9, bumpBlur: 1, paint(g) { knitDots(g, -24, -324, 74, 62, '#4a1220', 0.5); line(g, [[46, -298], [24, -302], [4, -298], [-6, -288]], 2.4, '#34101c', 0.35); line(g, [[-14, -296], [-2, -290], [4, -278]], 1.6, '#34101c', 0.4); puff(g, 10, -264, 36, '#34101c', 0.6, 0.5); }, bump(g) { taper(g, [[46, -297], [24, -301], [4, -297], [-6, -287]], 7, '#000', 0.4); taper(g, [[44, -308], [20, -314], [0, -310]], 8, '#fff', 0.4); } });
    // rows of little V stitches
    const knitDots = (g, x0, y0, w, h, col = '#5e1a24', a = 0.35) => { g.save(); g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 0.9; g.beginPath(); for (let y = 0; y < h; y += 5) for (let x = 0; x < w; x += 5.4) { g.moveTo(x0 + x, y0 + y); g.lineTo(x0 + x + 2.2, y0 + y + 3.6); g.lineTo(x0 + x + 4.4, y0 + y); } g.stroke(); g.restore(); };
    // the hand, closed over the wire: knuckles on top, the fingers rolled down in front of it and
    // back underneath, so the wire comes out of the roll
    const mitten = () => ({ ghost: 1, pts: [[272, -548, 1], [276, -580], [292, -606], [320, -622], [350, -616], [372, -596], [378, -572], [368, -552], [350, -546], [340, -536], [326, -512, 1], [298, -526]], ten: 0.46, fill: C.mitt, puff: 0.95, flat: 4, h: 0.75, z: 78, grid: 110, bumpK: 9,
        paint(g) { g.save(); g.translate(300, -545); g.rotate(-0.72); knitDots(g, -60, -110, 150, 150, '#4a1220', 0.45);
            // a cream band of diamonds across the back of the hand
            g.fillStyle = '#ead7b4'; for (let i = -3; i < 7; i++) { const x = i * 12, y = -34; g.beginPath(); g.moveTo(x, y - 6.5); g.lineTo(x + 5, y); g.lineTo(x, y + 6.5); g.lineTo(x - 5, y); g.fill(); g.fillRect(x + 5, y - 9.5, 2.4, 2.4); g.fillRect(x + 5, y + 7.5, 2.4, 2.4); } g.restore();
            puff(g, 336, -536, 30, '#34101c', 0.75); line(g, [[376, -566], [358, -574], [340, -568], [330, -550]], 2.6, '#34101c', 0.4); line(g, [[356, -612], [346, -594], [350, -576]], 1.6, '#4a1220', 0.4); line(g, [[338, -618], [326, -598], [330, -576]], 1.6, '#4a1220', 0.4); },
        bump(g) { g.filter = 'blur(1.4px)'; taper(g, [[378, -570], [358, -578], [340, -572], [328, -552]], 8, '#000', 0.4); taper(g, [[376, -584], [356, -590], [336, -584]], 10, '#fff', 0.4); taper(g, [[347, -616], [337, -596], [342, -576]], 6, '#000', 0.4); g.filter = 'none'; } });
    const mittRib = () => ({ ghost: 1, pts: [[256, -546, 1], [274, -570, 1], [302, -550], [328, -514, 1], [308, -492, 1], [284, -518]], ten: 0.4, fill: '#d8c39c', puff: 0.9, flat: 4, z: 74, h: 0.7, grid: 60, paint(g) { for (let i = 0; i < 11; i++) line(g, [[258 + i * 5, -548 + i * 5.4], [276 + i * 5, -572 + i * 5.4]], 1.5, '#8a6f4c'); } });

    // --- scarf -----------------------------------------------------------------------------------
    // two turns and one that crosses them; the ribs run along the wool, the stripes across
    const wrap = (pts, z, arcs, stripes = [], shade = 0.6) => () => ({ pts, ten: 0.44, fill: C.must, puff: 1, flat: 3, h: 0.7, z, grid: 120, bumpK: 9,
        paint(g) { for (const [x, w] of stripes) taper(g, [[x + 5, -520], [x + 9, -470], [x, -400]], w, '#9a3426', 0.5, 0.9); for (const [i, a] of arcs.entries()) line(g, a, 1.6, i % 2 ? '#a86a1e' : '#8f5718', 0.5); const y0 = Math.min(...pts.map((p) => p[1])), y1 = Math.max(...pts.map((p) => p[1])), v = g.createLinearGradient(0, y0 + (y1 - y0) * 0.4, 0, y1); v.addColorStop(0, '#6f3d1200'); v.addColorStop(1, '#6f3d12'); g.fillStyle = v; g.globalAlpha = shade; g.fillRect(-120, y0, 320, y1 - y0 + 6); },
        bump(g) { for (const a of arcs) { taper(g, a, 3.4, '#000', 0.5, 0.4); taper(g, a.map(([x, y]) => [x, y - 4.5]), 3.4, '#fff', 0.5, 0.4); } } });
    const arcsOf = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
    const rollA = wrap([[-84, -498], [-50, -512], [18, -520], [76, -510], [110, -488], [108, -462], [66, -444], [8, -446], [-50, -454], [-88, -466]], 60, arcsOf(8, (k) => [[-90, -500 + k * 40], [-20, -514 + k * 62], [50, -516 + k * 70], [116, -494 + k * 38]]), [[-6, 13]], 0.55);
    const rollB = wrap([[-80, -470], [-30, -472], [40, -464], [98, -476], [110, -458], [98, -432], [64, -414], [14, -404], [-40, -416], [-80, -440]], 48, arcsOf(7, (k) => [[-84, -464 + k * 24], [-10, -464 + k * 52], [46, -464 + k * 52], [112, -470 + k * 34]]), [[58, 12]], 0.75);
    // the loose end, blown behind her: a ribbon along a moving line
    function tail(t) {
        const n = 13, up = [], dn = [], c = []; for (let i = 0; i <= n; i++) { const k = i / n, x = -30 - 226 * k, y = -452 + 16 * Math.sin(k * 5.2 - t * 5.2) * (0.15 + k) - 26 * k + 10 * Math.sin(k * 9 - t * 7.1) * k; c.push([x, y]); }
        for (let i = 0; i <= n; i++) { const a = c[Math.max(0, i - 1)], b = c[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = 17 + 5 * Math.sin(i * 0.55 - t * 3) + 4 * (i / n), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; up.push([c[i][0] - nx * w, c[i][1] - ny * w]); dn.push([c[i][0] + nx * w, c[i][1] + ny * w]); }
        const pts = [...up.map((p, i) => (i === n ? [...p, 1] : p)), ...dn.reverse().map((p, i) => (i === 0 ? [...p, 1] : p))];
        return { pts, fill: C.must, puff: 1, flat: 6, h: 0.5, z: -14, grid: 150, res: 0.8, bumpK: 14, pad: 0.16,
            draw(g, pa) { // fringe first, then the ribbon over it
                const e = c[n], q = c[n - 1], l = Math.hypot(e[0] - q[0], e[1] - q[1]), d = [(e[0] - q[0]) / l, (e[1] - q[1]) / l]; for (let i = -4; i <= 4; i++) { const o = i * 4.6, w = 6 * Math.sin(t * 8 + i); taper(g, [[e[0] - d[1] * o - d[0] * 6, e[1] + d[0] * o - d[1] * 6], [e[0] - d[1] * o + d[0] * 14, e[1] + d[0] * o + d[1] * 14 + w * 0.4], [e[0] - d[1] * o * 1.2 + d[0] * 30, e[1] + d[0] * o * 1.2 + d[1] * 30 + w]], 5, i % 2 ? '#c98d2c' : '#b57a24', 0.3); } g.fillStyle = C.must; g.fill(pa); },
            paint(g) { for (let i = 1; i < n; i++) { const a = up[i], b = dn[n - i]; g.strokeStyle = i % 4 === 3 ? '#8a3a22' : '#a8701f'; g.lineWidth = i % 4 === 3 ? 9 : 1; g.globalAlpha = i % 4 === 3 ? 0.85 : 0.5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo((a[0] + b[0]) / 2 - 4, (a[1] + b[1]) / 2, b[0], b[1]); g.stroke(); } },
            bump(g) { for (let i = 0; i < n; i++) { const a = up[i], b = dn[n - i]; g.strokeStyle = `rgb(${[128 + 90 * Math.sin(i * 1.1 - t * 5)].map((v) => [v, v, v])})`; g.lineWidth = 16; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.stroke(); } } };
    }

    // --- head (its own frame: 0,0 is the middle of the face) ---------------------------------
    const hood = () => ({ pts: [[30, -112], [-12, -122], [-58, -124], [-104, -100], [-126, -58], [-118, -14], [-94, 14, 1], [-78, 52], [-44, 92], [-4, 112], [44, 110], [76, 60], [86, 4], [90, -48], [70, -94]], ten: 0.46, fill: C.red, puff: 1, flat: 4, h: 0.6, z: 40, grid: 140, bumpK: 22, bumpBlur: 1,
        paint(g) { dots(g); soft(g, [[-96, 10], [-56, 4], [-26, 22]], 16, '#4a0d16', 5, 0.65);
            // the cloth pulled round the bun, and its folds down to the knot
            soft(g, [[-30, -122], [-54, -78], [-50, -34], [-92, 6]], 15, '#4a0d16', 4, 0.6); line(g, [[-26, -122], [-46, -80], [-44, -36], [-88, 10]], 2.2, '#4a0d16', 0.5); line(g, [[-88, 24], [-56, 10], [-28, 16]], 2.2, '#4a0d16', 0.3); line(g, [[-82, 40], [-54, 30], [-30, 40]], 2, '#4a0d16', 0.3); line(g, [[-110, -30], [-92, -16], [-84, 4]], 1.8, '#4a0d16', 0.5); line(g, [[-104, -84], [-84, -70], [-74, -46]], 1.6, '#4a0d16', 0.5);
            taper(g, [[-124, -62], [-102, -100], [-58, -123], [-12, -121], [28, -112], [56, -104]], 15, '#f2f6fc', 0.35, 0.15); const r = Motion.rng('hood-snow'); spray(g, r, [-130, -128, 200, 90], 3600, '#f2f6fc', (x, y) => { const top = x < -58 ? -124 + (-58 - x) ** 1.55 * 0.115 : -124 + (x + 58) * 0.10; return Math.max(0, 1 - (y - top + 5 * Math.sin(x * 0.17)) / 21) * 0.95; }, 0.6, 2.3); },
        bump(g) { g.filter = 'blur(1.6px)'; for (const [p, w, c] of [[[[-28, -124], [-50, -78], [-48, -34], [-92, 8]], 15, '#000'], [[[-10, -124], [-30, -80], [-28, -30], [-70, 14]], 14, '#fff'], [[[-94, 14], [-60, 2], [-24, 12]], 10, '#fff'], [[[-90, 26], [-58, 16], [-26, 24]], 9, '#000'], [[[-84, 40], [-56, 32], [-28, 42]], 10, '#fff'], [[[-112, -34], [-94, -18], [-86, 4]], 8, '#000'], [[[-108, -88], [-86, -72], [-76, -44]], 8, '#000']]) taper(g, p, w, c, 0.5, 0.1); g.filter = 'none'; } });
    // small cream flowers printed on the scarf
    const dots = (g) => { const r = Motion.rng('scarf-print'); g.save(); for (let j = -7; j < 8; j++) for (let i = -7; i < 8; i++) { const x = i * 21 + (j & 1) * 10.5 + r() * 3, y = j * 17 + r() * 3; g.fillStyle = '#efcfa0'; for (let k = 0; k < 5; k++) { const a = k * 1.257 + r(); g.beginPath(); g.ellipse(x + Math.cos(a) * 2.7, y + Math.sin(a) * 2.7, 1.9, 1.5, a, 0, 7); g.fill(); } g.fillStyle = '#c98a2c'; g.beginPath(); g.arc(x, y, 1.4, 0, 7); g.fill(); } g.restore(); };
    const knot = () => ({ pts: [[-106, 16], [-98, 4], [-82, 8], [-74, 24], [-80, 40], [-98, 42]], fill: '#962823', puff: 1, flat: 2, h: 0.8, z: 46, grid: 50, paint(g) { line(g, [[-100, 8], [-88, 22], [-88, 40]], 1.8, '#4a0f15'); line(g, [[-90, 8], [-80, 22], [-82, 36]], 1.4, '#4a0f15'); } });
    const corner = (t, k) => { const a = 0.16 * Math.sin(t * 6 + k * 2), y = k ? 44 : 18, L = k ? 74 : 92, e = [-88 - L * Math.cos(a + (k ? 0.35 : -0.05)), y + L * Math.sin(a + (k ? 0.35 : -0.05))]; return { pts: [[-84, y - 12], [(-84 + e[0]) / 2, (y + e[1]) / 2 - 20 + 6 * Math.sin(t * 7 + k)], [e[0], e[1], 1], [(-84 + e[0]) / 2 + 6, (y + e[1]) / 2 + 13 + 5 * Math.sin(t * 7 + k + 1)], [-82, y + 12]], fill: '#a83029', puff: 1, flat: 4, h: 0.5, z: 30 - k * 6, grid: 60, paint(g) { g.save(); g.translate(-60, 10); dots(g); g.restore(); line(g, [[-84, y], [(-84 + e[0]) / 2, (y + e[1]) / 2 - 3], [e[0] + 8, e[1]]], 2, '#5a1218', 0.3); } }; };

    const face = () => ({ pts: [[6, -76], [50, -80], [80, -58], [86, -30], [80, -4], [85, 16], [80, 44], [80, 78], [66, 104], [40, 112, 1], [4, 92], [-20, 52], [-30, 6], [-20, -44]], ten: 0.44, fill: C.skin, puff: 0.7, flat: 14, h: 0.62, z: 62, grid: 130, flesh: 0.6, gloss: 0.08, bumpK: 14,
        paint(g) {
            puff(g, 8, 32, 34, '#d2553f', 0.62, 0.8); puff(g, 80, 26, 18, '#d2553f', 0.5); puff(g, 26, -10, 32, '#a85d4c', 0.42, 0.8); puff(g, 64, -14, 20, '#a85d4c', 0.45); puff(g, 30, 104, 48, '#94483a', 0.7, 0.5); puff(g, 24, -58, 40, '#f1c3a3', 0.5, 0.5);
            // age, in lines of her own colour
            line(g, [[2, 18], [14, 22], [32, 16]], 1.7, '#a85a47', 0.5); line(g, [[-2, 24], [12, 29], [28, 25]], 1.2, '#b8684f', 0.5); line(g, [[36, 40], [28, 50], [28, 66]], 2, '#9a4e3e', 0.4);
            line(g, [[-10, -8], [-18, -14]], 1.4, '#a85a47', 0.3); line(g, [[-10, -2], [-20, -2]], 1.4, '#a85a47', 0.3); line(g, [[-9, 4], [-18, 9]], 1.3, '#a85a47', 0.3);
            line(g, [[12, -48], [30, -52], [48, -50]], 1.3, '#b8684f', 0.5); line(g, [[16, -54], [32, -58], [46, -56]], 1, '#b8684f', 0.5);
        },
        bump(g) { g.filter = 'blur(3px)'; puff(g, 10, 30, 22, '#ffffff', 0.9); puff(g, 26, -6, 22, '#000000', 0.7); puff(g, 62, -10, 14, '#000000', 0.7); taper(g, [[36, 38], [27, 50], [27, 68]], 7, '#000', 0.5); g.filter = 'none'; } });
    // eyes: a ball, its iris where she looks, and lids of skin over it
    const eyeW = (far) => () => ({ pts: far ? [[62, -14], [66, -28], [75, -28], [81, -14], [76, 0], [67, 1]] : [[8, -7], [14, -23], [29, -26], [39, -13], [37, 3], [24, 9], [12, 5]], fill: '#f3ece0', puff: 0.9, flat: 6, h: 0.35, z: 88, grid: 50, gloss: 0.5, paint(g) { g.fillStyle = '#8c6a66'; g.globalAlpha = 0.45; g.fillRect(0, -34, 80, 13); } });
    const iris = (far) => () => ({ pts: [[0, -8.5], [far ? 5.4 : 7.4, 0], [0, 8.5], [far ? -5.4 : -7.4, 0]], ten: 0.83, fill: '#4a2f22', puff: 0.3, flat: 20, h: 0.1, z: 94, grid: 24, gloss: 0.3, paint(g) { puff(g, 1, 3, 8, '#9a6236', 0.9); g.fillStyle = '#120b0c'; g.beginPath(); g.ellipse(0.5, 0, far ? 2.9 : 4, 4.6, 0, 0, 7); g.fill(); g.fillStyle = '#fff8ea'; g.beginPath(); g.arc(far ? 1.8 : 2.4, 2.4, far ? 1.5 : 1.9, 0, 7); g.fill(); g.globalAlpha = 0.8; g.beginPath(); g.arc(-2.2, -3.6, 1.1, 0, 7); g.fill(); } });
    const lid = (far) => () => (far
        ? { pts: [[59, -15, 1], [65, -33], [76, -33], [84, -16, 1], [76, -21], [67, -21]], fill: '#cf8b6d', puff: 0.8, flat: 2, h: 0.4, z: 90, grid: 40, flesh: 0.6, paint(g) { line(g, [[60, -15], [67, -21.6], [76, -21.6], [83, -15]], 3.4, '#3a1c1c', 0.5); } }
        : { pts: [[4, -8, 1], [12, -29], [29, -33], [43, -14, 1], [31, -20], [15, -18]], fill: '#cf8b6d', puff: 0.8, flat: 2, h: 0.4, z: 90, grid: 50, flesh: 0.6, paint(g) { line(g, [[4, -7], [14, -18.5], [30, -20.5], [43, -13]], 4, '#3a1c1c', 0.6); line(g, [[9, -21], [18, -28], [30, -28]], 1.2, '#9a4e3e', 0.5); } });
    const LIDS = { near: { half: [[4, -5, 1], [11, -29], [29, -33], [43, -11, 1], [36, -7], [22, -4], [10, -4]], shut: [[4, 1, 1], [11, -28], [29, -32], [42, -4, 1], [38, 5], [24, 11], [11, 7]] }, far: { half: [[59, -12, 1], [65, -33], [76, -33], [84, -13, 1], [77, -9], [67, -9]], shut: [[60, -6, 1], [65, -32], [76, -32], [83, -8, 1], [77, 2], [67, 3]] } };
    const lidDown = (side, k) => () => { const p = LIDS[side][k], n = p.length; return { pts: p, fill: '#cf8b6d', puff: 0.8, flat: 3, h: 0.4, z: 97, grid: 50, flesh: 0.6, paint(g) { line(g, [p[0], p[n - 1], p[n - 2], p[n - 3], p[3]].map((q) => [q[0], q[1] - 1.6]), 4, '#3a1c1c', 0.5); } }; };
    const lowLid = () => ({ pts: [[8, 2, 1], [22, 10], [38, 2, 1], [32, 13], [18, 15]], fill: '#d8977a', puff: 0.8, flat: 2, h: 0.4, z: 90, grid: 40, flesh: 0.6, paint(g) { line(g, [[9, 3], [22, 9.6], [37, 3]], 1.5, '#7a3a30', 0.5); } });
    // the nose grows out of the brow: its root is faded into the forehead, only its lower half has an edge
    const NOSE = [[46, -52], [64, -50], [71, -32], [83, -16], [95, 2], [106, 24], [115, 46], [115, 57], [106, 60], [95, 53], [83, 52], [72, 60], [57, 59], [45, 46], [43, 12], [42, -20]];
    const nose = () => ({ pts: NOSE, puff: 0.9, flat: 6, h: 0.6, z: 80, grid: 100, flesh: 0.8, gloss: 0.2, bumpK: 10,
        draw(g, pa) { g.fillStyle = '#e0997c'; g.fill(pa); g.globalCompositeOperation = 'destination-out'; g.filter = `blur(${8 * g.getTransform().a}px)`; g.beginPath(); for (const [x, y] of [[0, -100], [170, -100], [110, -46], [76, -22], [60, -4], [52, 18], [41, 34], [0, 44]]) g.lineTo(x, y); g.fill(); g.filter = 'none'; g.globalCompositeOperation = 'source-over'; },
        paint(g) { puff(g, 108, 46, 40, '#cc4434', 0.85); puff(g, 58, 50, 16, '#c9533f', 0.5); puff(g, 84, 60, 24, '#7a2f28', 0.65, 0.5); g.fillStyle = '#561c1a'; g.save(); g.translate(80, 51); g.rotate(-0.25); g.beginPath(); g.ellipse(0, 0, 6, 2.2, 0, 0, 7); g.fill(); g.restore(); line(g, [[62, 58], [52, 50], [54, 38], [63, 34]], 1.9, '#9a4034', 0.5); },
        bump(g) { g.filter = 'blur(2px)'; taper(g, [[70, 28], [80, 40], [80, 56]], 8, '#000', 0.5); taper(g, [[62, -30], [78, -8], [98, 34]], 9, '#fff', 0.5); g.filter = 'none'; } });
    // lips parted: she has just seen it
    const mouth = () => ({ pts: [[48, 78, 1], [60, 73], [71, 74], [79, 73, 1], [75, 82], [65, 88], [55, 86]], ten: 0.46, fill: '#3f1418', puff: 0.2, flat: 20, h: 0, z: 84, grid: 30, paint(g) { puff(g, 66, 90, 9, '#b04a44', 1, 0.6); line(g, [[47, 78], [60, 73.4], [71, 74.4], [80, 73]], 2.2, '#7a2f2a', 0.5); } });
    const lip = () => ({ pts: [[49, 84, 1], [64, 91], [77, 81, 1], [73, 93], [60, 97]], ten: 0.44, fill: '#c9755f', puff: 0.9, flat: 2, h: 0.4, z: 86, grid: 30, flesh: 0.6 });
    const brow = (far) => () => (far ? { pts: [[62, -48, 1], [73, -48], [86, -34, 1], [75, -39], [64, -41]], fill: '#4f4854', puff: 0.8, flat: 3, h: 0.4, z: 92, grid: 30 } : { pts: [[-6, -26, 1], [6, -41], [26, -50], [46, -50, 1], [47, -42], [28, -40], [10, -32]], fill: '#4f4854', puff: 0.8, flat: 3, h: 0.4, z: 92, grid: 50, paint(g) { line(g, [[0, -30], [14, -39], [30, -45], [44, -46]], 1.6, '#7b7484', 0.5); } });
    const rim = () => ({ pts: [[-24, 104, 1], [-46, 54], [-48, 6], [-38, -46], [-10, -88], [34, -106], [76, -92], [98, -48], [97, 4, 1], [86, -20], [72, -60], [36, -80], [4, -64], [-16, -30], [-24, 12], [-14, 56], [6, 92, 1]], ten: 0.44, fill: C.red, puff: 1, flat: 2.5, h: 0.95, z: 74, grid: 140, bumpK: 14, bumpBlur: 1,
        paint(g) { dots(g); line(g, [[-10, 98], [-34, 52], [-36, 8], [-27, -38], [2, -76], [36, -94], [70, -80], [90, -44]], 1.8, '#4a0d16', 0.5); puff(g, -22, 86, 30, '#4a0d16', 0.6); },
        bump(g) { taper(g, [[-9, 98], [-33, 52], [-35, 8], [-26, -38], [2, -77], [36, -95], [71, -80], [92, -44]], 5, '#000', 0.5); } });
    const hair = () => ({ pts: [[-26, 40, 1], [-34, -6], [-20, -48], [4, -76], [38, -90], [78, -66, 1], [54, -66], [28, -55], [6, -34], [-10, -4]], fill: C.hair, puff: 1, flat: 3, h: 0.6, z: 70, grid: 70, bumpK: 10, paint(g) { for (let i = 0; i < 5; i++) line(g, [[-24 + i * 2, 24 - i * 6], [-26 + i * 4, -12 - i * 3], [-2 + i * 5, -54 + i * 2], [30 + i * 4, -74 + i * 3], [66 + i, -63]], 1.3, i % 2 ? '#7f7b8c' : '#efeef4', 0.5); } });
    const wisp = (t) => ({ pts: [[0, 0]], box: [40, -130, 130, 90], path: new Path2D(), z: 72, n: [0.2, -0.3, 1], draw(g) { const s = (k) => 5 * Math.sin(t * 9 + k); for (const [p, w] of [[[[58, -66], [84, -84 + s(0)], [112, -80 + s(1)], [128, -96 + s(1.6)]], 4.4], [[[54, -64], [76, -94 + s(2)], [100, -102 + s(3)]], 3]]) taper(g, p, w, C.hair, 0.25, 0.05); } });

    // --- the lamp (its own frame: 0,0 is where the wire hangs from the hand) ----------------------
    const GLASS = [[-22, 74, 1], [-31, 100], [-29, 124], [-21, 142, 1], [21, 142, 1], [29, 124], [31, 100], [22, 74, 1]];
    const lampBack = () => ({ ghost: 1, pts: [[0, 0]], box: [-46, -10, 92, 190], path: new Path2D(), z: 62, n: [0, -0.2, 1], gloss: 0.8, draw(g) { g.strokeStyle = '#6a5a50'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 78); g.bezierCurveTo(-36, 24, -16, 2, 0, 2); g.bezierCurveTo(16, 2, 36, 24, 34, 78); g.stroke(); } });
    const lampGlass = () => ({ ghost: 1, pts: GLASS, fill: '#ffc46a', puff: 0.9, flat: 4, h: 0.4, z: 58, grid: 60, glow: 5, gloss: 0.5, paint(g) { const v = g.createRadialGradient(0, 114, 3, 0, 114, 38); v.addColorStop(0, '#ffdf90'); v.addColorStop(0.4, '#f7a53c'); v.addColorStop(1, '#a8440c'); g.fillStyle = v; g.fillRect(-40, 60, 80, 100); } });
    const lampFlame = (k) => ({ ghost: 1, pts: [[0, 88 - 6 * k, 1], [7, 106], [6, 122], [0, 127], [-6, 122], [-7, 106]], fill: '#fffbe6', puff: 0.2, flat: 20, h: 0, z: 60, grid: 24, glow: 9 });
    const metal = (pts, col, z, extra = {}) => () => ({ ghost: 1, pts, fill: col, puff: 1, flat: 2, h: 0.7, z, gloss: 1.1, grid: 70, ...extra });
    const lampCap = metal([[-13, 34, 1], [13, 34, 1], [15, 50], [30, 62], [35, 76, 1], [-35, 76, 1], [-30, 62], [-15, 50]], '#7a4a38', 66, { paint(g) { line(g, [[-15, 50], [0, 53], [15, 50]], 2, '#2c1712'); line(g, [[-33, 70], [0, 75], [33, 70]], 1.6, '#c98a5c'); g.fillStyle = '#1c0f0d'; for (let i = -1; i <= 1; i++) { g.beginPath(); g.ellipse(i * 7, 42, 2, 4, 0, 0, 7); g.fill(); } } });
    const lampBase = metal([[-26, 140, 1], [26, 140, 1], [36, 152], [38, 172, 1], [0, 178], [-38, 172, 1], [-36, 152]], '#7a4a38', 66, { paint(g) { line(g, [[-34, 154], [0, 159], [34, 154]], 1.8, '#2c1712'); puff(g, -18, 164, 12, '#a9785a', 0.6); g.fillStyle = C.brass; g.beginPath(); g.arc(28, 162, 4.5, 0, 7); g.fill(); } });
    const lampWire = () => ({ ghost: 1, pts: [[0, 0]], box: [-46, 60, 92, 100], path: new Path2D(), z: 76, n: [0, 0, 1], gloss: 0.4, draw(g) { g.strokeStyle = '#3a2520'; g.lineWidth = 2.6; g.beginPath(); for (const x of [-12, 12]) { g.moveTo(x * 1.6, 74); g.bezierCurveTo(x * 2.5, 96, x * 2.5, 122, x * 1.6, 143); } g.moveTo(-31, 108); g.quadraticCurveTo(0, 116, 31, 108); g.stroke(); } });

    // --- putting her together -------------------------------------------------------------------
    const rotAt = (r, x, y) => { const c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, x - c * x + s * y, y - s * x - c * y]; };
    const mul = (a, b) => [a[0] * b[0] + a[2] * b[1], a[1] * b[0] + a[3] * b[1], a[0] * b[2] + a[2] * b[3], a[1] * b[2] + a[3] * b[3], a[0] * b[4] + a[2] * b[5] + a[4], a[1] * b[4] + a[3] * b[5] + a[5]];
    const apply = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]];
    const HAND = [346, -552], HEAD = [44, -588], FLAME = [0, 110];
    // o: { x, y, s, t, arm (turn at the shoulder), nod, sway (of the lamp), look [x, y], blink 0..1, id }
    function place(o) {
        const s = o.s ?? 1, base = [s, 0, 0, s, o.x, o.y], lean = mul(base, rotAt(o.lean ?? 0, 0, 0)), arm = mul(lean, rotAt(o.arm ?? 0, -4, -424)), head = mul(mul(lean, rotAt(o.nod ?? 0, 20, -480)), [1, 0, 0, 1, ...HEAD]);
        const h = apply(arm, ...HAND), c = Math.cos(o.sway ?? 0), n = Math.sin(o.sway ?? 0), lamp = [c * s, n * s, -n * s, c * s, h[0], h[1]];
        return { base, lean, arm, head, lamp, flame: apply(lamp, ...FLAME) };
    }
    function draw(L, o) {
        const m = place(o), t = Math.round((o.t ?? 0) * 12) / 12, P = (k, sp, mm, e = {}) => L.piece('kp-' + k, sp, { m: mm, ...e }), lk = o.look ?? [0, 0];
        const live = (k, f, mm, e) => P(k + '@' + t.toFixed(3), () => f(t), mm, e);
        live('tail', tail, m.lean);
        P('bootF', boot(true), m.base, { x: -34, y: 2 }); P('boot', boot(false), m.base, { x: 44, y: 6 });
        live('lining', lining, m.lean); live('coat', coat, m.lean); P('whistle', whistle, m.lean);
        for (const [k, sp, x, rot] of [['green', flagOf('#2c6350', '#0f2c27', '#5a977b'), -66, -0.30], ['red', flagOf(C.red, C.redD, '#e0604c'), -44, -0.16]]) { P('stick' + k, flagStick, m.lean, { x, y: -222, rot }); P('flag' + k, sp, m.lean, { x, y: -222, rot }); }
        live('flagc', flagCorner, m.lean, { x: -44, y: -222, rot: -0.16 });
        P('belt', belt, m.lean); P('buckle', buckle, m.lean);
        for (const [i, x, y] of [[0, 66, -400], [1, 60, -344], [3, 50, -176], [4, 52, -116]]) P('btn' + (i % 2), button(), m.lean, { x, y });
        P('farMitten', farMitten, m.lean); P('farCuff', farCuff, m.lean); P('farSleeve', farSleeve, m.lean);
        P('rollB', rollB, m.lean);
        live('c1', (q) => corner(q, 1), m.head); live('c0', (q) => corner(q, 0), m.head);
        P('hood', hood, m.head); P('knot', knot, m.head);
        P('face', face, m.head); P('mouth', mouth, m.head); P('lip', lip, m.head); P('nose', nose, m.head);
        P('eyeF', eyeW(true), m.head); P('irisF', iris(true), m.head, { x: 74 + lk[0] * 3, y: -13 + lk[1] * 4 }); P('lidF', lid(true), m.head);
        P('eye', eyeW(false), m.head); P('iris', iris(false), m.head, { x: 29 + lk[0] * 5, y: -8 + lk[1] * 5 }); P('lid', lid(false), m.head); P('lowlid', lowLid, m.head);
        if (o.blink) { const k = o.blink > 0.75 ? 'shut' : 'half'; P('lidD' + k, lidDown('near', k), m.head); P('lidDF' + k, lidDown('far', k), m.head); }
        P('hair', hair, m.head); P('browF', brow(true), m.head, { y: o.brow ?? 0 }); P('brow', brow(false), m.head, { y: o.brow ?? 0 });
        P('rim', rim, m.head); live('wisp', wisp, m.head);
        P('rollA', rollA, m.lean); P('collar', collar, m.lean);
        P('lback', lampBack, m.lamp); P('lglass', lampGlass, m.lamp, { glow: 1.1 * (o.flick ?? 1) }); P('lflame', lampFlame(0), m.lamp); P('lwire', lampWire, m.lamp); P('lcap', lampCap, m.lamp); P('lbase', lampBase, m.lamp);
        P('sleeve', sleeve, m.arm); P('mittRib', mittRib, m.arm); P('mitten', mitten, m.arm); P('cuff', cuff, m.arm);
        return m;
    }
    return { draw, place, C };
})();
