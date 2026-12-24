// The girl who opens the door. About eight; she has decided while the adults are still talking.
//
//   Girl.pose(g, p, mode)     returns { near, far }, the middles of her fists on the shared floor (as Keeper.pose does)
//     p       = Figure.act.* (brought down to a child's bones by Girl.fit) or Girl.act.* (hers already: child: true)
//     p.shawl   the thick shawl crossed over the chest           p.room   indoors: warm rims instead of the blue ones
//     p.armK    longer arms (1.2), only for a close-up in which the shoulder is out of the picture and the hand must reach
//     p.farOver her far arm passes in front of her body (drawn last); kind 'pinch0' … 'pinch3': the thumb rolls a small wheel (Girl.PINCH: where the wheel is)
//     p.glow    0..1 her own lantern on her, cloth and face; p.glowAt [x, y] where it is (default: under the hand that holds)
//     p.head  = { look, blink, mouth: 'shut' | 'set' (decided) | 'press' (a swallow) | 'brave' (a small smile, lips together) | 'smile' | 'grin' | 'ah' (a breath, wonder; gape 0.5 … 1) | 'o' | 'pant', cheek (0 … 1, the lower lids up; a grin brings 0.8), brow (dy, up −), knit (−1 worried: the inner ends go up and draw together … 1 stubborn), wide (0 at rest, the lid clear of the iris … 1 the whole white),
//                 up 0..1, turn (±1 three quarters; |turn| 0.7 … 1.4; 0.5 = FROM THE FRONT, the drawing in the middle of a turn: 1, 0.76, 0.5, −0.76, −1), wind 0..1 (hair and ribbon), tail (what hangs lags), keeperCap, capRot, pin: false,
//                 glow, glowX (−1 the lantern at her left … 1), climb 0..1 (how far up its light has got), near 0..1 (the lantern right by her face: it floods the side that looks at it), L, room }   glow, glowX and room come from the pose
//   Girl.act    every pose of Figure.act and: stand({ lamp }), run, sit({ seat }), nail(u, { lamp, nail, to, burn }),
//               pull(u, { at, one, lamp }), lead(ph, { back, lamp })
//   Girl.grip(p, side, M, bend)  { at, rot, abs } of the hand whose middle is at M: the wrist bends `bend`, the elbow does the rest (every pose is held to 0.6 rad)
//   Girl.reach(point, dx, dy)   a point of the shared floor (seen from her feet) in the units of her poses: o.at, o.back
//   Girl.lantern(g, k, room)    k 0 out … 1 lit; (0, 0) is its ring; in a hand: c.scale(1.7, 1.7)
//                 (in the film HER lantern is Tin, set/village.js: in a hand, Tin.draw(c, lit, k) after c.scale(1.74, 1.74); film/doorway.js shows how)
//   Girl.head(g, h, mode)       (0, 0) is the chin
(function (root) {
    const F = Figure, P = PaintedLight, { line, dot, ell, mix } = P, { painter, cloth, shadow } = F, { lerp, clamp, add, sub, unit } = F.u;

    // --- the head: hung on an egg in depth, so that up and turn redraw it ---------------------------
    const CX = 6, CY = -112, RX = 92, RY = 122, RZ = 92;
    const depth = (x, y) => { const e = 1 - ((x - CX) / RX) ** 2 - ((y - CY) / RY) ** 2; return e > 0 ? RZ * Math.sqrt(e) : 0; };
    const S = { base: '#7a5160', deep: '#4a3042', warm: '#e19a75', hot: '#ffcf9f', blood: '#e2532e', local: '#e4b7a3' };
    // a strip of ox-blood cloth from somebody's apron: brown beside the keeper's crimson
    const CLOTH = { base: '#5e1f1a', local: '#7e3127', deep: '#280b0f', mid: '#742a20', warm: '#a3432b', hot: '#f0a070', soft: '#48304a', cool: '#7f7298' };
    const HAIR = { base: '#1d1524', local: '#3a2c33', deep: '#0c0914', mid: '#4a2d30', warm: '#8a5236', hot: '#ffc88a', soft: '#2a4166', cool: '#5f97cf' };

    // [x, y, corner, z]: z missing = on the egg
    const H = {
        // behind the face: the inside of the mop, and what hangs on the far side
        back: [[-66, -140, 0, -30], [40, -170, 0, -30], [70, -90, 0, -30], [56, -44, 1, -36], [40, -52, 1, -36], [24, -36, 1, -36], [-10, -48, 1, -36], [-30, -32, 1, -36], [-62, -44, 1, -34], [-84, -60, 1, -30]],
        farHair: [[62, -200, 0, 0], [86, -196, 0, 0], [95, -158, 0, 0], [99, -122, 1, -6], [90, -124, 1, -6], [89, -108, 1, -6], [76, -112, 0, 0], [70, -150, 0, 0]],
        // the hair: ONE mass, from in front of the ear round the back and the crown (and its tuft) to the far temple, and the fringe back
        hair: [[-56, -112, 1, 14], [-60, -90, 0, 4], [-54, -46, 0, -6], [-60, -30, 1, -8], [-78, -46, 1, -20], [-98, -30, 1, -24], [-103, -50, 1, -26], [-131, -44, 1, -30], [-126, -66, 1, -30], [-147, -72, 1, -32], [-129, -102, 0, -28], [-124, -136, 0, -26], [-120, -178, 0, -16], [-104, -220, 0, -8], [-93, -238, 0, 0], [-84, -253, 1, 0], [-87, -269, 1, 0], [-106, -271, 0, 0], [-137, -281, 1, 0], [-112, -287, 0, 0], [-99, -289, 1, 0], [-116, -303, 0, 0], [-131, -328, 1, 0], [-106, -314, 0, 0], [-92, -304, 1, 0], [-98, -328, 0, 0], [-91, -362, 1, 0], [-78, -330, 0, 0], [-72, -309, 1, 0], [-65, -320, 0, 0], [-46, -333, 1, 0], [-53, -309, 0, 0], [-56, -279, 1, 0], [-51, -264, 1, 0], [-34, -267, 0, 0], [-16, -276, 0, 0], [8, -298, 1, 0], [6, -280, 0, 0], [16, -267, 0, 0], [46, -260, 0, 0], [80, -232, 0, 0], [95, -190, 0, 0], [90, -152, 1, 8],
            [74, -166, 1, 66], [72, -180, 1, 70], [44, -186, 1, 84], [41, -174, 1, 86], [16, -176, 1, 82], [10, -199, 1, 78], [-9, -196, 1, 78], [-15, -178, 1, 80], [-38, -175, 1, 80], [-41, -163, 1, 76], [-54, -153, 1, 56]],
        // under the keeper's cap: squashed, sticking out below the band
        hairHat: [[-55, -112, 1, 14], [-60, -90, 0, 4], [-54, -46, 0, -6], [-60, -30, 1, -8], [-78, -46, 1, -20], [-98, -30, 1, -24], [-103, -50, 1, -26], [-131, -44, 1, -30], [-126, -66, 1, -30], [-150, -80, 1, -32], [-128, -104, 0, -28], [-106, -140, 0, -20], [-88, -168, 1, -10], [84, -186, 1, 0], [94, -146, 1, 6], [84, -128, 1, 10], [76, -148, 1, 36], [58, -158, 1, 50], [54, -147, 1, 54], [30, -160, 1, 70], [-26, -156, 1, 70], [-34, -142, 1, 66], [-52, -138, 1, 50]],
        ear: [[-54, -118, 0, 8], [-72, -128, 0, 4], [-94, -122, 0, 2], [-105, -101, 0, 0], [-100, -76, 0, 0], [-84, -56, 0, 2], [-67, -53, 0, 6], [-54, -78, 0, 10]],
        jaw: [[-50, -58, 0, 4], [-32, -26, 0, 0], [-8, -6, 0, -4], [12, 0, 0, -4], [32, -5, 0, 0], [54, -28, 0, 8], [44, -60, 0, 20], [-20, -70, 0, 20]],
        face: [[-60, -200, 0, 40], [6, -222, 0, 70], [72, -200, 0, 58], [85, -156, 0, 12], [81, -122, 0, 10], [77, -103, 0, 14], [84, -82, 0, 14], [85, -62, 0, 18], [78, -38, 0, 24], [63, -17, 0, 34], [46, -3, 0, 44], [29, 4, 0, 48], [10, 4, 0, 50], [-10, -4, 0, 46], [-36, -23, 0, 34], [-57, -49, 0, 20], [-67, -82, 0, 8], [-69, -134, 0, 4]],
        eyeN: [[-44, -99], [-40, -120], [-28, -130], [-14, -133], [2, -128], [12, -114], [14, -96], [5, -79], [-15, -74], [-36, -79]],
        eyeF: [[42, -101], [45, -119], [52, -129], [61, -132], [71, -126], [77, -112], [77, -95], [71, -80], [59, -76], [47, -82]],
        // short and turned up: a hollow bridge that kicks out into a round tip
        nose: [[29, -112], [32, -98], [31, -87], [25, -79], [22, -71], [25, -63], [33, -61.5], [40, -58.5], [49, -61.5], [58, -70], [64, -80], [64.5, -88], [59, -92], [52, -90.5], [47, -95], [44, -103], [42, -112]],
        browN: [[-37, -148, 1], [-35, -159, 1], [-28.5, -160.5, 1], [-25, -152, 1], [-22.5, -161.8, 1], [-4, -161.5], [9, -158, 1], [10, -147, 1], [-6, -149], [-22, -149]],
        browF: [[43, -156, 1], [44, -167, 1], [58, -169], [73, -164, 1], [75, -154, 1], [59, -157.5]],
    };

    // from the front, the drawing in the middle of a turn. The tuft is on its way over the crown, leaning back to where it comes from
    const FR = {
        back: [[-84, -150, 0, -30], [6, -190, 0, -30], [96, -150, 0, -30], [98, -70, 0, -30], [80, -40, 1, -36], [58, -50, 1, -36], [34, -36, 1, -36], [6, -48, 1, -36], [-22, -36, 1, -36], [-46, -50, 1, -36], [-72, -38, 1, -36], [-88, -70, 0, -30]],
        hair: [[-57, -118, 1, 14], [-62, -92, 0, 6], [-60, -58, 0, -4], [-66, -36, 1, -8], [-80, -52, 1, -14], [-96, -38, 1, -18], [-102, -62, 1, -20], [-112, -66, 1, -20], [-104, -104, 0, -18], [-103, -150, 0, -14], [-95, -196, 0, -8], [-74, -230, 0, 0], [-44, -252, 0, 0], [-12, -262, 1, 0], [-16, -278, 1, 0], [-36, -278, 0, 0], [-66, -286, 1, 0], [-42, -294, 0, 0], [-29, -297, 1, 0], [-46, -310, 0, 0], [-62, -334, 1, 0], [-36, -322, 0, 0], [-21, -312, 1, 0], [-24, -338, 0, 0], [-14, -370, 1, 0], [-4, -338, 0, 0], [1, -317, 1, 0], [9, -328, 0, 0], [30, -338, 1, 0], [21, -314, 0, 0], [17, -286, 1, 0], [20, -268, 1, 0], [40, -276, 0, 0], [58, -292, 1, 0], [56, -270, 0, 0], [66, -248, 0, 0], [92, -222, 0, 0], [108, -184, 0, -8], [114, -140, 0, -14], [115, -100, 0, -18], [122, -64, 1, -20], [110, -62, 1, -20], [106, -40, 1, -18], [90, -52, 1, -14], [78, -34, 1, -8], [72, -58, 0, -4], [74, -92, 0, 6], [69, -118, 1, 14],
            [68, -152, 1, 56], [54, -160, 1, 70], [51, -174, 1, 76], [29, -178, 1, 84], [25, -168, 1, 86], [3, -172, 1, 84], [-2, -194, 1, 80], [-19, -192, 1, 80], [-24, -174, 1, 80], [-42, -170, 1, 72], [-46, -157, 1, 66], [-57, -148, 1, 50]],
        ear: [[-60, -116, 0, 8], [-74, -127, 0, 4], [-93, -121, 0, 2], [-103, -101, 0, 0], [-98, -77, 0, 0], [-85, -58, 0, 2], [-71, -55, 0, 6], [-60, -78, 0, 10]],
        nose: [[0, -112], [-1, -99], [-4, -88], [-10, -80], [-12, -70], [-6, -62.5], [2, -61], [7, -58.5], [13, -61], [20, -62.5], [26, -70], [24, -80], [18, -88], [15, -99], [14, -112]],
    };
    const FS = (A, Hc, wR, cool) => [[[[-74, -282], [-84, -298], [-104, -312]], A.deep, 0.9, 4], [[[-71, -282], [-78, -304], [-88, -334]], A.deep, 0.8, 3.6], [[[-68, -284], [-72, -304], [-82, -332]], '#5d3a3c', 0.6, 1.8], [[[-66, -284], [-62, -300], [-54, -318]], A.warm, 0.5 * wR, 2], [[[-80, -280], [-96, -281], [-116, -281]], A.deep, 0.8, 3],
        [[[-12, -262], [-34, -240], [-44, -206], [-45, -176]], A.deep, 0.85, 4], [[[-2, -260], [-10, -234], [-12, -198]], A.deep, 0.8, 4], [[[12, -262], [36, -242], [50, -208], [53, -180]], A.deep, 0.8, 4], [[[-22, -262], [-66, -230], [-88, -176], [-94, -120]], A.deep, 0.85, 5], [[[28, -266], [72, -234], [94, -180], [100, -110]], A.deep, 0.8, 5],
        [[[4, -260], [18, -234], [26, -204], [27, -184]], A.warm, 0.6 * wR, 2], [[[24, -260], [60, -236], [78, -202], [84, -160]], '#c98452', 0.6 * wR, 2.2], [[[-8, -256], [-24, -230], [-30, -200], [-32, -178]], '#5d3a3c', 0.7, 2], [[[-34, -254], [-74, -222], [-94, -168], [-100, -110]], Hc.cool, 0.35 * cool, 2]];
    const lerpP = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
    function head(g, h = {}, mode = 'lit') {
        const f = painter(g, mode), lit = mode === 'lit', t = h.t ?? 0, look = h.look ?? [0, 0], u = h.up ?? 0, yaw = Math.abs(h.turn ?? 1) - 1;
        const L = h.L ?? F.light({ to: [1, -0.4], w: 1, cool: 1 }), D = L.d, w = Math.min(1.2, L.w), gl = clamp(h.glow ?? 0), cool = L.cool, gx = clamp(h.glowX ?? -0.7, -1, 1), gL = gl * clamp(0.62 - gx * 0.5), gR = gl * clamp(0.62 + gx * 0.5), wi = h.wind ?? 0, cl = clamp(h.climb ?? 1), Z = (v) => gl * clamp((cl * 1.32 - v) / 0.32), rise = (pts) => (cl < 1 ? pts.map(([x, y, ...r]) => [x, y + (1 - cl) * 86, ...r]) : pts);
        const skin = h.room ? mix(S.base, '#96482c', 0.42) : S.base, under = h.room ? '#6a3430' : '#5c3748';
        const wR = w * clamp(0.5 + D[0] * 1.2), wL = w * clamp(0.5 - D[0] * 1.2);
        const front = Math.abs(h.turn ?? 1) < 0.62 && !h.keeperCap, a = 0.4 * u, b = 0.45 * yaw, sa = Math.sin(a), ca = Math.cos(a), sb = Math.sin(b), cb = Math.cos(b);
        const hung = (sb, cb) => { const T = (pts, dz = 0) => (Array.isArray(pts[0][0]) ? pts.map((q) => T(q, dz)) : pts.map(([x, y, c, z0]) => { const z = (z0 ?? depth(x, y)) + (typeof dz === 'function' ? dz(x, y) : dz), y1 = CY + (y - CY) * ca - z * sa, z1 = z * ca + (y - CY) * sa * 0.5; return [CX + (x - CX) * cb + z1 * sb, y1, c]; })); return T; };
        const T = hung(sb, cb), TF = hung(0, 1);                                             // TF: what is drawn for the front already
        const even = (pts) => (front ? (Array.isArray(pts[0][0]) ? pts.map(even) : pts.map(([x, y, ...r]) => [x > 30 ? 61 + (x - 60) * 1.24 : -11 + (x + 14) * 0.92, y, ...r])) : pts), Te = (pts, dz) => T(even(pts), dz);      // from the front the two eyes are the same size
        const root0 = ([x, y, ...r]) => [x + 71, y - 8, ...r];
        const flat = (z) => (x, y) => z - depth(x, y);                                     // for what does not lie on the egg
        const m = (pts, color, al = 1, blur = 8, o = {}) => al > 0.01 && ({ mass: T(pts, o.dz), blur, color, a: Math.min(1, al), ...o });
        const mul = (pts, color, al = 1, blur = 8, o = {}) => m(pts, color, al, blur, { mode: 'multiply', ...o });
        const l = (pts, wd, col, al = 1, md = 0.5, en = 0, dz = 0) => lit && line(g, T(pts, dz), wd, col, al, md, en);
        const px = Math.hypot(g.getTransform().a, g.getTransform().b), soft = (pts, col, al, bl, clip) => { if (!lit) return; g.save(); g.clip(P.shape(T(clip))); g.filter = `blur(${bl * px}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = al; g.fillStyle = col; g.fill(P.shape(pts)); g.restore(); };
        const fd = (y0, y1, x = 0) => { const [[, p], [, q]] = T([[x, y0], [x, y1]]); return [0, p, 0, q]; };

        g.save(); g.translate(-20, -50); g.rotate(-0.1 * u); g.translate(20, 50);
        const Hc = h.room ? { ...HAIR, soft: '#7a3c1c', cool: '#ffc67a' } : HAIR, hairL = (k, o = {}) => cloth(L, Hc, { core: k, lit: k * 0.3, rim: 2.6, more: o.more, cool: o.cool });
        f(front ? TF(FR.back) : T(H.back), HAIR.deep, [], { local: mix(HAIR.local, '#000000', 0.3) });
        if (!front) f(T(H.farHair), HAIR.base, hairL(14), { local: HAIR.local });
        // the under side of the jaw, seen only when she looks up
        f(T(H.jaw), under, [m([[-60, -60], [-20, -10], [20, 14], [60, -20], [60, 20], [-60, 20]], '#c0643a', gl * 0.85, 9), m([[-50, -34], [-14, -8], [22, 2], [30, 16], [-50, 16]], '#e08a4e', gl * 0.7, 8), m([[10, 10], [60, -10], [60, -40], [30, -20]], S.warm, 0.5 * wR, 8)], { local: '#c98d7d' });
        // the face
        const pout = clamp(h.pout ?? 0);
        f(T(H.face), skin, [
            m([[94, -214], [24, -210], [-4, -184], [-18, -146], [-38, -110], [-44, -70], [-32, -34], [-14, -6], [8, 16], [96, -4], [110, -190]], S.warm, wR, 13, { spray: 0.12 }),
            m([[96, -200], [62, -184], [50, -134], [60, -84], [52, -50], [32, -14], [44, 8], [108, -30]], S.hot, 0.75 * wR, 12),
            m([[-80, -190], [-44, -180], [-36, -120], [-30, -70], [-6, -10], [10, 14], [-90, 10]], S.warm, wL, 12),
            m([[-54, -72], [-34, -62], [-10, -64], [16, -62], [8, -44], [-16, -34], [-40, -42]], S.blood, 0.3 + 0.08 * w, 12),
            m([[68, -72], [90, -74], [90, -44], [66, -46]], S.blood, 0.35, 8),
            mul([[-90, -240], [90, -240], [90, -154], [72, -158], [44, -166], [14, -168], [8, -186], [-10, -184], [-18, -166], [-44, -152], [-58, -120], [-90, -100]], '#6a3a52', 0.85, 7),
            mul([[24, -80], [12, -72], [8, -62], [12, -50], [30, -46], [46, -50], [36, -68]], '#b0605c', 0.62 * wR, 7),
            // the lower lip, pushed up: only the shade under it and the light on it
            m([[16, -31], [26, -30], [37, -32], [33, -25], [25, -23], [18, -25]], '#f3a684', (0.4 + 0.4 * pout) * wR, 2.6),
            mul([[14, -23], [26, -19.5], [39, -24], [34, -14], [18, -14]], '#9a4a50', 0.18 + 0.2 * pout, 3.2),
            // her own lantern, from below: what looks down is lit, what looks up goes dark
            mul([[-70, -210], [90, -210], [88, -140], [40, -128], [30, -150], [-40, -140], [-70, -110]], '#96667a', 0.55 * Z(0.7), 14),
            mul([[-46, -84], [-20, -72], [6, -76], [8, -64], [-18, -58], [-46, -68]], '#a4606a', 0.6 * Z(0.5), 6),
            h.near && m(rise([[104, -196], [70, -186], [44, -150], [34, -112], [26, -76], [-6, -62], [-34, -40], [-40, 16], [60, 22], [116, -40]]), '#d9743a', 0.8 * h.near * gR, 20),
            h.near && m(rise([[104, -150], [84, -140], [68, -96], [56, -52], [30, -26], [0, -10], [10, 18], [70, 20], [110, -40]]), '#f09a52', 0.7 * h.near * gR, 13),
            m(rise([[-86, -140], [-62, -118], [-46, -78], [-24, -66], [2, -64], [16, -52], [14, -40], [32, -30], [52, -16], [44, 16], [-20, 16], [-90, -20]]), '#fb9a56', gL, 10),
            m(rise([[-84, -106], [-60, -78], [-44, -54], [-20, -40], [-2, -22], [18, -8], [10, 16], [-60, 10], [-90, -50]]), '#ffd08c', 0.95 * gL, 10),
            m(rise([[96, -110], [76, -86], [66, -50], [46, -28], [20, -18], [-6, -12], [0, 16], [70, 14], [100, -40]]), '#ff9f58', gR, 11),
            m(rise([[96, -90], [80, -70], [72, -44], [54, -20], [30, -6], [30, 14], [80, 6], [100, -40]]), '#ffd494', 0.95 * gR, 9),
            m([[8, -54], [24, -50], [44, -54], [44, -40], [26, -38], [8, -41]], '#ffb06a', 0.8 * Z(0.35), 4),
            m([[-40, -150], [-12, -147], [12, -148], [16, -132], [-10, -136], [-42, -128]], '#e08a60', 0.4 * Z(0.85), 6), m([[42, -156], [74, -154], [78, -136], [60, -138], [44, -134]], '#e08a60', 0.4 * Z(0.85), 6),
            m([[13, -26], [26, -22], [39, -26], [34, -16], [18, -16]], '#ffc07c', 0.8 * gl, 3),
            gl > 0.02 && { edge: [-2.4 + 5 * clamp(0.5 + gx * 0.5), 3], blur: 0.9, color: '#ffeabc', a: 0.95 * gl * (1 - 0.7 * clamp(u * 1.3)) },
            { edge: [D[0] * 3, D[1] * 2], blur: 0.9, color: '#ffe6ba', a: 0.95 * Math.min(1, w) }], { local: S.local, grain: 0.16 });

        // eyes: white balls, far apart; the cheeks push them up from below
        const nz = (x, y) => 34 * clamp((x - 24) / 42) * clamp((y + 112) / 28), nose = front ? TF(FR.nose, (x, y) => 92 + 30 * clamp((y + 112) / 28) - depth(x, y)) : T(H.nose, nz);
        const beside = (paint) => { g.save(); const q = new Path2D(); q.rect(-400, -600, 900, 900); q.addPath(P.shape(nose)); g.clip(q, 'evenodd'); paint(); g.restore(); };
        const bl = clamp(h.blink ?? 0), hollow = lerp(0.36, 0.24, bl), hb = lerp(5, 10, bl);
        soft(Te(ell(-15, -104 - 6 * bl, 33 - 3 * bl, 34 - 8 * bl)), '#b5706e', hollow, hb, H.face); soft(Te(ell(60, -105 - 6 * bl, 21 - 2 * bl, 32 - 8 * bl)), '#c98474', hollow, hb, H.face);
        const ck = clamp(h.cheek ?? (h.mouth === 'grin' ? 0.8 : 0)), wide = Math.min(1, (h.wide ?? 0) + 0.35 * u), low = (y0, y1, k) => lerp(y0 - k * wide, y1, bl);      // at rest the lid clears the iris; at 1 it is the top of the ball
        const lx = clamp(look[0] * 3, -15, 9), ly = clamp(look[1] * 3, -9, 9);
        // the lash line: one curve, which is also where the eye stops
        const curve = (q, n = 8) => { const o = []; for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; for (let k = 0; k < n; k++) { const v = k / n, v2 = v * v, v3 = v2 * v; o.push([0, 1].map((e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * v + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * v2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * v3))); } } o.push(q[q.length - 1]); return o; };
        const lashN = curve([[-48, -98 - 2 * wide], [-36, low(-113.5, -87, 8)], [-14, low(-123.5, -83, 9.5)], [7, low(-116, -88, 8.5)], [17, -98.5 - wide]]), lashF = curve([[42, -101 - wide], [48, low(-119, -91, 5)], [60, low(-126.5, -85, 6)], [73, low(-118.5, -90, 5.5)], [80, -98.5 - wide]]);
        const cheekLine = (near) => curve(near ? [[-50, -66], [-37, -69 - 9 * ck], [-15, -66 - 21 * ck], [6, -69 - 11 * ck], [19, -66]] : [[37, -66], [47, -71 - 9 * ck], [60, -68 - 19 * ck], [71, -71 - 9 * ck], [82, -66]]);
        const eye = (pts, cx, cy, rx, ry, near) => {
            if (bl > 0.85) return;
            const E = Te(pts), cut = Te(near ? lashN : lashF), q = new Path2D(), a = cut[0], z = cut[cut.length - 1]; q.moveTo(a[0] - 9, a[1] + 9); cut.forEach((c) => q.lineTo(c[0], c[1])); q.lineTo(z[0] + 9, z[1] + 9); Te([[near ? (front ? 24 : 34) : 96, -60], ...cheekLine(near).slice().reverse(), [near ? -60 : 31, -60]]).forEach((c) => q.lineTo(c[0], c[1])); g.save(); g.clip(q);      // `cheek`: a grin pushes the lower edge of the eye up
            f(E, near ? '#b4b0c6' : '#dccfc8', [
                m(even(near ? [[-6, -136], [20, -130], [20, -84], [0, -68], [-12, -76], [-16, -104]] : [[52, -136], [82, -130], [82, -72], [52, -74]]), '#fff3dc', 0.95 * wR + 0.2, 6),
                mul(even(near ? [[-50, -144], [20, -144], [14, -118], [-16, -119], [-34, -104], [-40, -76], [-56, -78]] : [[36, -144], [82, -140], [76, -120], [60, -121], [47, -106]]), '#6c6b93', 0.85 - 0.25 * wide, 5)], { local: '#f7f3ea', grain: 0.1 });
            const [[ex, ey]] = Te([[cx + lx * (near ? 1 : 0.7), cy + ly]]); if (front) rx = 10.6;
            g.save(); g.clip(P.shape(E)); dot(g, ex, ey, rx, ry, 0.04, lit ? '#24130f' : '#1b1b16');
            if (lit) { dot(g, ex + 0.6, ey + ry * 0.16, rx * 0.8, ry * 0.76, 0, '#6a3c22'); dot(g, ex, ey, rx * 0.56, ry * 0.56, 0, '#120a10'); dot(g, ex + rx * 0.36, ey - ry * 0.4, rx * 0.25, ry * 0.21, 0, '#fff6e0'); if (gl > 0.02) { const fx = ex + rx * 0.42 * gx, fy = ey + ry * 0.2, q = Z(0.4); g.save(); g.clip(P.shape(ell(ex, ey, rx * 0.86, ry * 0.88))); g.globalAlpha = 0.75 * q; g.filter = `blur(${1.6 * px}px)`; dot(g, ex + rx * 0.25 * gx, ey + ry * 0.62, rx * 0.72, ry * 0.42, 0, '#d9812e'); g.restore(); g.globalAlpha = q; g.fillStyle = '#ffb648'; g.fill(P.shape([[fx, fy - ry * 0.42, 1], [fx + rx * 0.21, fy - ry * 0.02], [fx + rx * 0.17, fy + ry * 0.24], [fx, fy + ry * 0.32], [fx - rx * 0.17, fy + ry * 0.24], [fx - rx * 0.2, fy - ry * 0.02]])); dot(g, fx, fy + ry * 0.12, rx * 0.1, ry * 0.15, 0, '#fff6cc'); g.globalAlpha = 1; } }
            g.restore(); g.restore();
        };
        beside(() => eye(H.eyeF, 61, -102, 8.4, 12.6, false)); eye(H.eyeN, -13, -101, 11.4, 13.4, true);
        // lids: NOT a form of their own. The eye stops at the lash line and what is above it is the face, as the face is lit there.
        // On it only shade, always multiplied (it can never be paler than the skin): the crease, and the hollow under the brow
        if (lit) {
            const fall = 7 * bl - 5 * Math.max(0, wide) * (1 - bl), crease = (q, k) => Te([...q.map(([x, y]) => [x, y + fall]), ...q.slice().reverse().map(([x, y], i) => [x, y + fall + (i === 0 || i === q.length - 1 ? 0.4 : k), 0])]);
            soft(crease([[-43, -119], [-31, -130.5], [-14, -135], [3, -129.5], [14, -117]], 2.6), '#8a4a4a', 0.5, 1, H.face); soft(crease([[-40, -118], [-30, -129], [-14, -133], [2, -128], [11, -117]], 9), '#b07a72', 0.3, 5, H.face);
            soft(crease([[44, -120], [51, -131.5], [61, -135], [71.5, -128.5], [78, -115]], 2.3), '#8a4a4a', 0.45, 1, H.face); soft(crease([[45, -119], [52, -129], [61, -133], [70, -126], [76, -115]], 8), '#b07a72', 0.28, 5, H.face);
            line(g, Te(lashN), 2.7, '#1c0d14', 0.95, 0.35, 0.2);
            if (ck > 0.1) { const c = (n) => Te(cheekLine(n).slice(5, -5).map(([x, y]) => [x, y + 0.6])); line(g, c(true), 2.1, '#6d3038', 0.75 * ck, 0.5, 0.2); beside(() => line(g, c(false), 1.8, '#6d3038', 0.7 * ck, 0.5, 0.2)); }
            beside(() => line(g, Te(lashF.slice(front ? 0 : Math.round(9 * bl))), 2.3, '#1c0d14', 0.95, 0.65, 0.2));
        } else {
            const lid = { local: '#cf9c8d' };
            f(T([[-47, -99, 1], [-43, -122], [-30, -134], [-14, -138], [4, -132], [16, -114], [18, -96, 1], [8, low(-116, -88, 8.5)], [-14, low(-123.5, -83, 9.5)], [-34, low(-114, -88, 8)]]), skin, [], lid);
            beside(() => f(T([[40, -101, 1], [43, -121], [51, -133], [61, -136], [73, -129], [80, -112], [80, -97, 1], [73, low(-118.5, -90, 5.5)], [60, low(-126.5, -85, 6)], [47, low(-119, -91, 5)]]), skin, [], lid));
        }
        // brows: thick, straight, one nick in the near one
        const dy = (h.brow ?? 0) - 3, kn = h.knit ?? -0.1, wo = Math.max(0, -kn), away = (h.turn ?? 1) < 0;                  // the nick and the pin are on HER right side: when the head goes round they stay there
        const HB = away ? { browF: H.browN.map(([x, y, c]) => [58.5 - (x + 14) * 0.68, y - 7, c]).reverse(), browN: H.browF.map(([x, y, c]) => [-14 - (x - 58.5) * 1.46, y + 7, c]).reverse() } : H;
        for (const [k, cx, s] of [['browF', 58, -1], ['browN', -14, 1]]) {
            const B = (q) => Te(q.map(([x, y, c]) => { const i = clamp((s * (x - cx) / (s > 0 ? 23 : 16) + 1) / 2); return [x + s * 5 * wo * i + (front && k === 'browN' ? 6 : 0), y + dy + s * (x - cx) * 0.2 * kn - 7 * wo * i * i, c]; }), 5), q = B(HB[k]);
            soft(q.map(([x, y, c]) => [x - 1, y + 5, c]), '#7c3f4a', 0.45, 2.4, H.face);
            f(q, '#271a26', [{ edge: [D[0] * 5, -3], blur: 2, color: '#8a5236', a: (D[0] > 0 ? 0.85 : 0.3) * Math.min(1, w) }], { local: HAIR.local, grain: 0.1 });
            if (lit) for (const r of s > 0 ? [[[-20, -151], [-10, -156], [0, -157]], [[-3, -150.5], [3, -154], [8, -155]]] : [[[46, -160], [52, -164], [60, -165]], [[58, -160.5], [66, -163], [72, -161]]]) line(g, B(r), 1.2, '#8a5a44', 0.4, 0.5, 0);
        }
        mouth(f, g, h, lit, T, m, mul, l, { wR, gl });
        // the nose
        if (front) {
            const N = (q, o = 0) => TF(q, (x, y) => 116 + o - depth(x, y)), nm = (q, col, al, bl, o = {}) => al > 0.01 && ({ mass: N(q), blur: bl, color: col, a: Math.min(1, al), ...o }), [[x0, y0], [x1, y1]] = N([[7, -114], [7, -90]]);
            f(nose, skin, [nm([[9, -116], [15, -98], [14, -84], [18, -58], [40, -56], [40, -100], [20, -116]], '#f7946a', wR, 5), nm([[-20, -90], [4, -92], [4, -56], [-20, -56]], '#f7946a', 0.7 * wL, 5), nm([[17, -80], [30, -84], [30, -64], [18, -68]], '#ffd2a0', 0.9 * wR, 3.2), nm([[-6, -80], [7, -88], [20, -80], [20, -66], [-6, -66]], '#dc452c', 0.42, 6),
                nm([[-20, -69], [-4, -66], [7, -64], [18, -66], [34, -69], [28, -50], [-14, -50]], '#7c3344', 0.7, 3.6, { mode: 'multiply' }), nm([[-14, -72], [7, -67], [28, -72], [26, -52], [-12, -52]], '#ffa45e', 0.95 * Z(0.4), 4), gl > 0.02 && { edge: [0, 2], blur: 0.8, color: '#ffe6b0', a: 0.7 * Z(0.4) }, { edge: [1.4 * D[0], -1.2], blur: 0.8, color: '#ffe0b4', a: 0.7 * Math.min(1, w) }], { local: '#df8f7a', grain: 0.16, fade: lit ? [x0, y0, x1, y1] : null });
            if (lit) { g.fillStyle = '#43141f'; g.fill(P.shape(N([[-5.5, -63.5, 1], [-2.5, -67], [2, -66.6], [4, -62.6, 1], [-1, -62]], 12))); g.fill(P.shape(N([[19.5, -63.5, 1], [16.5, -67], [12, -66.6], [10, -62.6, 1], [15, -62]], 12))); }
        } else {
        f(nose, skin, [
            h.near && m([[40, -126], [58, -126], [90, -92], [88, -60], [66, -56], [58, -84], [42, -100]], '#d9743a', 0.75 * h.near * gR * clamp(cl * 1.6 - 0.6), 7, { dz: nz }),
            m([[36, -114], [47, -98], [50, -88], [42, -74], [46, -54], [76, -56], [80, -98], [54, -112]], '#f7946a', wR, 6, { dz: nz }),
            m([[56, -94], [58, -84], [58, -74], [74, -72], [76, -98]], '#ffd2a0', 0.95 * wR, 3.4, { dz: nz }),
            m([[40, -80], [54, -88], [66, -90], [72, -78], [56, -62], [40, -58]], '#dc452c', 0.4, 6, { dz: nz }),
            mul([[14, -82], [27, -78], [34, -70], [44, -66], [56, -66], [62, -70], [54, -50], [16, -52]], '#7c3344', 0.7, 4.4, { dz: nz }),
            m([[18, -118], [48, -118], [45, -98], [36, -90], [22, -94]], '#d08a6c', 0.8 * wR, 6, { dz: nz }),
            mul([[30, -112], [50, -112], [50, -92], [66, -96], [72, -86], [52, -80], [36, -84]], '#94545e', 0.55 * Z(0.6), 5, { dz: nz }),
            m([[12, -72], [28, -70], [44, -66], [62, -72], [60, -50], [14, -52]], '#ffa45e', 0.95 * Z(0.4), 4, { dz: nz }), gl > 0.02 && { edge: [-0.8, 2.2], blur: 0.8, color: '#ffe6b0', a: 0.8 * Z(0.4) },
            { edge: [(D[0] > 0 ? 2 : 1) * D[0], -1.3], blur: 0.8, color: D[0] > 0 ? '#fff0c8' : '#e8a888', a: (D[0] > 0 ? 0.95 : 0.5) * Math.min(1, w) }], { local: '#df8f7a', grain: 0.16, fade: lit ? (() => { const [[x0, y0], [x1, y1]] = T([[34, -114], [37, -90]], nz); return [x0, y0, x1, y1]; })() : null });
        if (lit) { g.fillStyle = '#43141f'; g.fill(P.shape(T([[28, -63, 1], [31.5, -67], [37, -66.5], [40.5, -62, 1], [34, -61.6]], 12))); g.fill(P.shape(T([[47, -63.5, 1], [50, -67], [54.5, -68], [53, -64, 1]], 18))); line(g, T([[26.5, -78], [23.5, -72], [24.5, -65]], 6), 1.5, '#6a2a34', 0.45, 0.5, 0); }
        }
        // the hair over it all, and the ear that will not stay under it
        const blow = (pts) => (wi ? pts.map(([x, y, c, z]) => { const k = clamp((-70 - x) / 60) * clamp((y + 130) / 60) + clamp((-262 - y) / 60); return [x - 9 * wi * k * (1 + 0.6 * Math.sin(t * 6.1 + x * 0.05)), y - 5 * wi * k * Math.sin(t * 5.2 + x * 0.04), c, z]; }) : pts);
        const TB = front ? (pts, dz) => TF(Array.isArray(pts[0][0]) ? pts.map((q) => q.map(root0)) : pts.map(root0), dz) : T;             // what goes with the root of the tuft
        const hat = h.keeperCap, hr = front ? TF(blow(FR.hair)) : T(blow(hat ? H.hairHat : H.hair)), z0 = flat(0);
        if (hat) soft(T([[-90, -200], [110, -200], [112, -138], [84, -124], [40, -131], [-10, -130], [-60, -118], [-90, -100]]), '#4a2a48', 0.8, 7, H.face);
        soft(hr.map(([x, y, c]) => [x + 1, y + 9, c]), '#5a2f48', 0.75, 5, H.face);
        f(hr, HAIR.base, [
            { edge: [L.c[0] * 17, L.c[1] * 17], blur: 8, color: Hc.soft, a: 0.75 * cool, spray: 0.5 },
            { edge: [L.c[0] * 3.4, L.c[1] * 3.4], blur: 0.9, color: Hc.cool, a: 0.85 * cool },
            m([[16, -270], [76, -248], [100, -194], [100, -150], [72, -166], [66, -200], [44, -236]], HAIR.warm, 0.85 * wR, 11, { spray: 0.3, dz: z0 }),
            m([[-140, -230], [-92, -230], [-104, -150], [-116, -80], [-150, -60]], HAIR.warm, 0.8 * wL, 9, { spray: 0.3, dz: z0 }),
            { edge: [D[0] * 9, D[1] * 9], blur: 4, color: HAIR.warm, a: 0.8 * Math.min(1, w), spray: 0.3 }, { edge: [D[0] * 2.6, D[1] * 2.6], blur: 0.9, color: HAIR.hot, a: 0.9 * Math.min(1, w) },
            // inside: where the hair turns under, behind the ear, along the cut
            front ? { mass: TF([[-74, -180], [-50, -200], [2, -214], [50, -200], [80, -178], [90, -120], [88, -34], [64, -34], [64, -140], [-50, -140], [-56, -90], [-52, -30], [-88, -30], [-88, -120]], 5), blur: 9, color: HAIR.base, a: 0.96 } : { mass: T([[-70, -190], [-48, -200], [-4, -212], [40, -200], [66, -196], [82, -176], [80, -144], [-30, -140], [-58, -90], [-50, -26], [-110, -36], [-92, -120]], 5), blur: 9, color: HAIR.base, a: 0.96 },
            !hat && { mass: TB([[-84, -262], [-104, -276], [-92, -290], [-108, -308], [-90, -300], [-90, -330], [-77, -306], [-60, -318], [-62, -262]], z0), blur: 5, color: HAIR.base, a: 0.9 },
            shadow(T([[-70, -180], [-44, -174], [-56, -140], [-60, -90], [-58, -30], [-100, -36], [-88, -120]], z0), 0.8, 9),
            gl > 0.02 && { edge: [-1.5, 6], blur: 3, color: '#a85a2a', a: 0.8 * Z(0.95) }, gl > 0.02 && { edge: [-0.8, 2.2], blur: 0.8, color: '#f0a864', a: 0.55 * Z(0.95) }], { local: HAIR.local });
        if (lit && !hat) for (const [i, [q, c, al, wd]] of (front ? FS(HAIR, Hc, wR, cool) : [
            [[[-74, -282], [-84, -298], [-104, -312]], HAIR.deep, 0.9, 4], [[[-71, -282], [-78, -304], [-88, -334]], HAIR.deep, 0.8, 3.6], [[[-68, -284], [-72, -304], [-82, -332]], '#5d3a3c', 0.6, 1.8], [[[-66, -284], [-62, -300], [-54, -318]], HAIR.warm, 0.5 * wR, 2], [[[-80, -280], [-96, -281], [-116, -281]], HAIR.deep, 0.8, 3],
            [[[-44, -262], [-12, -246], [5, -222], [12, -200]], HAIR.deep, 0.85, 4], [[[-36, -262], [20, -250], [48, -218], [56, -184]], HAIR.deep, 0.7, 4], [[[-54, -256], [-44, -228], [-44, -198], [-41, -174]], HAIR.deep, 0.85, 4], [[[-66, -250], [-92, -204], [-104, -130], [-104, -52]], HAIR.deep, 0.85, 5], [[[-60, -250], [-72, -200], [-76, -150]], HAIR.deep, 0.7, 4],
            [[[-28, -260], [18, -248], [42, -216], [48, -188]], HAIR.warm, 0.6 * wR, 2], [[[0, -260], [54, -244], [74, -208], [78, -176]], '#c98452', 0.6 * wR, 2.2], [[[-48, -252], [-24, -226], [-18, -202], [-22, -182]], '#5d3a3c', 0.7, 2], [[[-76, -244], [-106, -196], [-116, -130], [-126, -72]], Hc.cool, 0.35 * cool, 2]]).entries()) line(g, front ? (i < 5 ? TB : TF)(q, 5) : T(blow(q), 5), wd, c, al, 0.6, 0);
        // the ribbon: wound twice round the root of the tuft, badly knotted; two ends that never matched
        {
            const Rc = h.room ? { ...CLOTH, soft: '#8a3c1e', cool: '#ffc67a' } : CLOTH, sw = (h.tail ?? 0) * 0.9 + 0.06 * Math.sin(t * 1.9) * (1 - wi), rib = (k, more = []) => cloth(L, Rc, { core: k, lit: k * 0.4, rim: 1.3, w: 0.8, cool: 0.6, more: [...more, gl > 0.02 && { edge: [-0.6, 1.8], blur: 0.7, color: '#ffb067', a: 0.7 * Z(0.95) }] });
            const walk = (o, len, an) => { const P0 = [o]; an.forEach((q, i) => P0.push([P0[i][0] + len * Math.cos(q), P0[i][1] + len * Math.sin(q)])); return P0; };
            // a strip along C, w wide, its end cut askew
            const strip = (C, w0, w1, cut) => { const n = C.length - 1, A = [], B = []; C.forEach((c, i) => { const p = C[Math.max(0, i - 1)], q = C[Math.min(n, i + 1)], d = unit(sub(q, p)), k = lerp(w0, w1, i / n) / 2, e = i === n ? cut : 0; A.push([c[0] - d[1] * k + d[0] * e, c[1] + d[0] * k + d[1] * e, i === n ? 1 : 0, 6]); B.unshift([c[0] + d[1] * k - d[0] * e, c[1] - d[0] * k - d[1] * e, i === n ? 1 : 0, 6]); }); A[0][2] = B[B.length - 1][2] = 1; return [...A, ...B]; };
            const wave = (i, k) => k * (0.12 + 0.2 * wi) * Math.sin(t * (4 + 4 * wi) - i * 1.3), mixA = (a1, a2) => a1.map((v, i) => lerp(v, a2[i], clamp(wi)) + sw * (0.5 + 0.3 * i) + wave(i, 0.4 + 0.3 * i));
            const long = walk(hat ? [-92, -170] : [-74, -262], hat ? 22 : 27, mixA(hat ? [3.0, 2.3, 1.85, 1.75] : [3.3, 2.62, 1.98, 1.72], [3.2, 3.0, 3.24, 2.95])), short = walk([-66, -264], 17, mixA([0.35, 0.95], [0.1, 0.35]));
            // the long end turns over once: its wrong side is darker
            f(TB(strip(long, 10, 18, 6)), Rc.base, rib(7, [shadow(TB([add(long[1], [-9, -12]), add(long[1], [9, -9]), add(long[2], [7, 2]), add(long[2], [-9, -3])]), 0.6, 3)]), { local: CLOTH.local, grain: 0.24 });
            if (lit) line(g, TB([long[1], lerpP(long[1], long[2], 0.5), long[2], lerpP(long[3], long[4], 0.4)].map(([x, y]) => [x - 2, y, 0, 6])), 1.3, Rc.deep, 0.7, 0.5, 0.1);
            if (!hat) {
                f(TB(strip(short, 9, 17, -5)), mix(Rc.base, Rc.warm, 0.12), rib(6), { local: mix(CLOTH.local, '#ffffff', 0.05), grain: 0.24 });
                f(TB([[-91, -250, 1, 5], [-72, -250, 0, 7], [-46, -260, 1, 5], [-48, -276, 1, 5], [-70, -264, 0, 7], [-89, -262, 1, 5]]), mix(Rc.base, Rc.deep, 0.3), rib(6), { local: mix(CLOTH.local, '#000000', 0.18), grain: 0.24 });
                f(TB([[-94, -261, 1, 6], [-74, -262, 0, 8], [-51, -274, 1, 6], [-55, -284, 1, 6], [-73, -272, 0, 8], [-90, -274, 1, 6]]), Rc.base, rib(6, [shadow(TB([[-95, -259], [-72, -259], [-49, -272], [-50, -276], [-72, -265], [-95, -264]]), 0.7, 1.4)]), { local: CLOTH.local, grain: 0.24 });
                f(TB([[-81, -258, 1, 9], [-84, -270, 0, 9], [-75, -279, 1, 9], [-64, -276, 0, 9], [-57, -268, 1, 9], [-60, -256, 0, 9], [-70, -250, 1, 9]]), mix(Rc.base, Rc.warm, 0.1), rib(5, [shadow(TB([[-82, -260], [-74, -263], [-66, -258], [-58, -262], [-64, -247], [-80, -250]], flat(9)), 0.75, 2)]), { local: mix(CLOTH.local, '#ffffff', 0.07), grain: 0.24 });
                if (lit) { line(g, TB([[-82, -268, 0, 9], [-73, -268, 0, 9], [-66, -259, 0, 9], [-64, -252, 0, 9]]), 2, Rc.deep, 0.9, 0.4, 0.1); line(g, TB([[-73, -277, 0, 9], [-69, -270, 0, 9], [-60, -267, 0, 9]]), 1.5, Rc.deep, 0.75, 0.5, 0.1); line(g, TB([[-77, -273, 0, 9], [-72, -271.5, 0, 9], [-67, -266, 0, 9]]), 1, Rc.hot, 0.45 * Math.min(1, w), 0.5, 0.1); }
            }
        }
        // a tin hairpin somebody put there this morning; it has slipped
        if (h.pin !== false && !hat) { const pn = (q) => (away ? q.map(([x, y]) => [58 - (x + 34) * 0.8, y - 4 + (x + 34) * 0.1]) : q); line(g, T(pn([[-49, -187], [-36, -197], [-20, -203]]), 3), 4.6, HAIR.deep, 0.9, 0.5, 0.7); line(g, T(pn([[-49, -189], [-36, -199], [-20, -205]]), 4), 3.2, lit ? '#6d7688' : '#c8cdd4', 1, 0.5, 0.7); if (lit) line(g, T(pn([[-44, -193.5], [-34, -200.5], [-22, -204.8]]), 4), 1.3, '#ffe2b0', 0.4 + 0.5 * wR, 0.6, 0); }
        const ez = flat(4);
        const ear = hat ? H.ear.map(([x, y, c, z]) => { const k = clamp((-84 - y) / 40); return [x - 10 * k, y + 9 * k, c, z]; }) : front ? FR.ear : H.ear;
        for (const far of front ? [true, false] : [false]) {
            const side = ([x, y, ...r]) => (far ? [14 - x, y, ...r] : [x, y, ...r]), TE = (pts, dz) => (front ? TF(pts.map(side), dz) : T(pts, dz)), gE = far ? gR : gL;
            const me = (pts, color, al = 1, blur = 8, o = {}) => al > 0.01 && ({ mass: TE(pts, o.dz), blur, color, a: Math.min(1, al), ...o }), le = (pts, wd, col, al = 1, md = 0.5, en = 0, dz = 0) => lit && line(g, TE(pts, dz), wd, col, al, md, en);
            f(TE(ear), '#8a4d56', [me([[-68, -122], [-48, -132], [-48, -50], [-66, -60]], '#5a2c40', 0.8, 6, { dz: ez }), { edge: [-6, -3], blur: 2.6, color: '#e0603c', a: 0.7 }, { edge: [-2, -1.5], blur: 0.8, color: '#ffb48c', a: 0.8 }, h.room && me([[-112, -120], [-92, -134], [-74, -120], [-86, -96], [-90, -72], [-74, -50], [-108, -56]], '#e8603a', 0.75, 6, { dz: ez }), me([[-82, -106], [-66, -104], [-62, -82], [-72, -74], [-82, -88]], '#4a1f30', 0.45, 5, { dz: ez }), me([[-110, -90], [-92, -74], [-60, -66], [-50, -44], [-110, -44]], '#ff9f58', gE, 7, { dz: ez }), gl > 0.02 && { edge: [-1.6, 2.6], blur: 0.9, color: '#ffe0a8', a: 0.9 * gE }], { local: '#d99a88', grain: 0.14 });
            le([[-60, -112], [-78, -119], [-93, -107], [-95, -86], [-84, -69]], 2.3, '#4a1f30', 0.7, 0.5, 0, ez); le([[-64, -98], [-77, -101], [-83, -90], [-74, -77]], 2.1, '#4a1f30', 0.6, 0.5, 0, ez);
        }
        if (hat) { g.save(); g.translate(...T([[-2, -166, 0, 26]])[0]); g.rotate(h.capRot ?? -0.12); g.scale(1.42, 1.36); g.translate(2, 222); Keeper.cap(g, mode, false); g.restore(); }
        g.restore();
    }
    function mouth(f, g, h, lit, T, m, mul, l, { wR, gl }) {
        const k = h.mouth ?? 'shut';
        if (k === 'grin') {      // the whole face: corners up in the cheeks, the upper teeth and the gap between the two in front
            const lip = [[-9, -47, 1], [2, -40], [14, -37], [27, -36.4], [40, -38], [51, -42], [60, -49, 1]];
            f(T([...lip, [55, -33], [44, -20], [28, -14.5], [12, -18.5], [-1, -30]]), '#2a0d16', [m([[4, -26], [16, -29], [28, -26], [40, -29], [50, -27], [40, -12], [26, -10], [12, -13]], '#a8443f', 0.95, 2.4)], { local: '#1b1b16', grain: 0 });
            for (const [q, c] of [[[[-5, -45, 1], [3, -40.5], [6, -39.6, 1], [6.5, -33.5, 1], [0.5, -36]], '#d6c8ba'], [[[7, -39.4, 1], [14, -37.6], [21.5, -37, 1], [21, -27.5], [14, -27], [8, -29]], '#efe3d0'], [[[30.5, -37, 1], [37, -38], [43.5, -39.8, 1], [42.5, -29.5], [36.5, -27.6], [31, -28]], '#fbeed8'], [[[44.5, -40, 1], [50, -42], [56, -46, 1], [51, -36.5], [45, -34]], '#e4d4bf']]) f(T(q), c, [], { local: '#f7f3ea', grain: 0 });
            line(g, T(lip.map(([x, y]) => [x, y])), 2.6, lit ? '#3a1420' : '#1b1b16', 0.95, 0.4, 0.2);
            l([[-10, -56], [-15, -49], [-12, -40]], 1.9, '#6d3038', 0.55); l([[62, -57], [66.5, -50], [64, -42]], 1.7, '#6d3038', 0.5); l([[17, -9.5], [28, -7.5], [40, -10.5]], 1.6, '#7c3f4a', 0.4);
            return;
        }
        if (k === 'o' || k === 'pant') {
            const o = k === 'pant' ? 1 : 0;
            f(T([[11, -35, 1], [19, -39 - o], [29, -39 - o], [38, -35, 1], [34, -26 + 6 * o], [25, -22 + 8 * o], [15, -26 + 6 * o]]), '#2a0d16', [m([[12, -26 + 5 * o], [25, -30 + 5 * o], [38, -26 + 5 * o], [30, -13], [14, -13]], '#9a3c3c', 0.9, 2)], { local: '#1b1b16', grain: 0 });
            f(T([[14, -36.6, 1], [22, -39.4 - o, 1], [22, -33, 1], [15, -33, 1]]), '#e8dccb', [], { local: '#f7f3ea', grain: 0 }); f(T([[28, -39.4 - o, 1], [35.5, -36.6, 1], [34, -33, 1], [28, -33, 1]]), '#f4e6cf', [], { local: '#f7f3ea', grain: 0 });
            l([[9, -37], [19, -40.5 - o], [29, -40.5 - o], [40, -36]], 2, '#6d2c34', 0.7);
            return;
        }
        if (k === 'ah') {        // the lips part: a breath, or wonder
            const o = h.gape ?? 0.5, x0 = 13 - 2 * o, x1 = 36 + 2 * o, up1 = -37 - 2.6 * o, dn = -33 + 9.5 * o;
            f(T([[x0, -35, 1], [19, up1], [30, up1], [x1, -35, 1], [32.5, lerp(-34, dn, 0.85)], [25, dn], [16.5, lerp(-34, dn, 0.85)]]), '#2a0d16', [m([[14, dn - 4.5], [25, dn - 7], [36, dn - 4.5], [30, dn + 4], [18, dn + 4]], '#9a3c3c', 0.85 * o, 1.8)], { local: '#1b1b16', grain: 0 });
            if (o > 0.35) f(T([[17.5, up1 + 1.4, 1], [24, up1 + 0.5], [31.5, up1 + 1.4, 1], [30, up1 + 1.6 + 3.6 * o], [24.5, up1 + 1.6 + 4 * o], [19, up1 + 1.6 + 3.6 * o]]), '#eadfce', [], { local: '#f7f3ea', grain: 0 });
            l([[x0 - 2, -36], [19, up1 - 1.2], [30, up1 - 1.2], [x1 + 2, -36]], 2, '#6d2c34', 0.7); l([[17, dn + 5], [25, dn + 6.4], [33, dn + 5]], 1.6, '#7c3f4a', 0.35);
            return;
        }
        // lips together. At rest the line is level: the corners never hang (they read as sulking from any distance)
        const LINE = { shut: [[9, -36.4], [16, -35], [25, -35.4], [34, -35.2], [41, -36.8]], set: [[8, -37.6], [16, -35.9], [25, -35.7], [34, -36], [42, -38]], press: [[12, -34.6], [18, -35.4], [25, -35.7], [32, -35.5], [38, -35]], brave: [[4.5, -40.5], [12, -36], [24, -34.2], [35, -35.8], [45, -42]], smile: [[8, -37], [15, -34], [25, -33], [34, -34.5], [41, -36]] }[k] ?? [];
        line(g, T(LINE), k === 'press' ? 3.2 : 2.9, lit ? '#3a1420' : '#1b1b16', 0.95, 0.5, 0.1);
        if (k === 'smile') l([[8, -42], [4.5, -36.5], [6, -30]], 1.6, '#6d3038', 0.45);
        else if (k === 'brave') { l([[4, -46], [0.5, -41], [2.5, -35.5]], 1.7, '#6d3038', 0.5); l([[46, -47], [49.5, -42], [47.5, -37]], 1.6, '#6d3038', 0.45); l([[18, -27], [25, -25.6], [32, -27.4]], 1.6, '#7c3f4a', 0.35); }
        else if (k === 'set' || k === 'press') { l([[7, -39.5], [5, -36], [6.5, -32.5]], 1.6, '#6d3038', 0.42); l([[17, -28.5], [25, -30], [33, -28.8]], 1.7, '#7c3f4a', k === 'press' ? 0.55 : 0.4); }
        else l([[7.5, -39], [5.8, -36.4], [7, -33.6]], 1.5, '#6d3038', 0.35);
    }

    // --- cloth ---------------------------------------------------------------------------------------
    const mats = (room) => { const k = (m) => (room ? { ...m, soft: mix(m.base, '#e08a3c', 0.5), cool: mix(m.base, '#ffd894', 0.8) } : m); return {
        jersey: k({ base: '#57441e', local: '#b58a35', deep: '#241c12', mid: '#8d6122', warm: '#c78f30', glow: '#e6b250', hot: '#ffe19c', soft: '#4b6154', cool: '#9dbd9f' }),
        linen: k({ base: '#46678c', local: '#a9bccd', deep: '#1b3254', mid: '#80829a', warm: '#cfb7a2', glow: '#ecd2ae', hot: '#fff0cf', soft: '#6a9fc8', cool: '#b4def2' }),
        shawl: k(F.mat('#2d2438', { local: '#5d5072', soft: '#465a8c', warm: '#a8806c' })),
        felt: k(F.mat('#2c2c35', { local: '#6e6873', soft: '#3f6386' })), sock: k(F.mat('#3f4a4a', { local: '#7f8c84' })),
        leg: k({ base: '#6f4a5a', local: '#dcaa97', deep: '#44293a', mid: '#a5655a', warm: '#dd926d', glow: '#f5b98a', hot: '#ffd9a8', soft: '#6a5a86', cool: '#a7a8d8' }),
        mitt: k({ base: '#5b5c62', local: '#adaba2', deep: '#2f323c', mid: '#8a7562', warm: '#cba877', glow: '#ecd0a0', hot: '#fff0d0', soft: '#5c7c9c', cool: '#a8d0e8' }),
    }; };
    const px = (g) => { const m = g.getTransform(); return Math.hypot(m.a, m.b); };
    // rows of knitting: two leaning strokes a stitch, on whatever frame q is
    const knit = (q, [x0, y0, x1, y1], o = {}) => ({ paint: (c) => { const sx = o.x ?? 17, sy = o.y ?? 14; c.lineCap = 'round'; for (const [col, dx, dy, wd, al] of [[o.dark ?? '#1c1408', 0, 1.6, 2.6, 0.55], [o.light ?? '#e8b85a', 0, 0, 1.4, 0.32]]) { c.strokeStyle = col; c.lineWidth = wd; c.globalAlpha = al; c.beginPath(); for (let x = x0; x <= x1; x += sx) for (let y = y0; y <= y1; y += sy) { const p = q([[x + dx, y + dy], [x + sx * 0.42 + dx, y + sy * 0.7 + dy], [x + sx * 0.84 + dx, y + dy]]); c.moveTo(p[0][0], p[0][1]); c.lineTo(p[1][0], p[1][1]); c.lineTo(p[2][0], p[2][1]); } c.stroke(); } c.globalAlpha = 1; }, a: o.a ?? 0.8 });
    const ribs = (g, q, n, line0, line1, o = {}) => { for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, A = line0(u), B = line1(u), C = [(A[0] + B[0]) / 2 + (o.bow ?? 0), (A[1] + B[1]) / 2]; line(g, q([A, C, B]), o.w ?? 4, o.col ?? '#1f160a', o.a ?? 0.55, 0.5, 0.35); line(g, q([A, C, B].map(([x, y]) => [x + (o.dx ?? 3.4), y + (o.dy ?? 0)])), (o.w ?? 4) * 0.42, o.lit ?? '#f0c878', (o.a ?? 0.55) * 0.6, 0.5, 0.2); } };

    // --- legs: sticks in felt boots that were somebody else's; one stocking has given up ------------------
    const BOOT = [[-45, -146, 1], [-6, -139], [38, -150, 1], [34, -106], [38, -68], [70, -50], [98, -24], [102, 6], [94, 22, 1], [-44, 22, 1], [-51, -14], [-46, -96]];
    function leg(f, g, hip, foot, L, M, up) {
        const a = foot[2] ?? 0, ank = add(foot, [Math.sin(a) * 58, -Math.cos(a) * 58]), [K, W] = F.ik(hip, ank, 240, 219, -1), d = unit(sub(K, W)), sh = Math.atan2(d[0], -d[1]);
        const T = F.tube(hip, K, W, [26, 21, 17]);
        f(T.pts, up ? M.sock.base : M.leg.base, cloth(L, up ? M.sock : M.leg, { core: 18, lit: 7, rim: 2.6, more: F.folds(T, K, 0.6) }), { local: up ? M.sock.local : M.leg.local });
        // the boot: its foot turns with the foot, its shaft follows the shin
        const at = ([x, y, c]) => { const k = clamp((-20 - y) / 60), r = lerp(a, sh, k), oy = y + 58, C = Math.cos(r), S1 = Math.sin(r); return [ank[0] + x * C - oy * S1, ank[1] + x * S1 + oy * C, c]; }, q = (pts) => pts.map(at);
        const roll = (y, wx, h, j) => f(q([[-wx + j, y + h * 0.4], [-wx + 8 + j, y - h * 0.5], [j, y - h * 0.62], [wx - 8 + j, y - h * 0.55], [wx + j, y + h * 0.3], [wx - 10 + j, y + h * 0.75], [j, y + h * 0.62], [-wx + 10 + j, y + h * 0.8]]), M.sock.base, cloth(L, M.sock, { core: 13, lit: 7, rim: 2.4 }), { local: M.sock.local });
        if (up) { if (f.lit) { line(g, q([[-20, -190], [0, -184], [20, -192]]), 2.6, '#10181a', 0.6); line(g, q([[-22, -170], [2, -162], [20, -172]]), 2.6, '#10181a', 0.6); } }
        else { roll(-192, 27, 19, 2); roll(-174, 34, 23, -3); roll(-155, 39, 24, 2); }
        f(q(BOOT), M.felt.base, cloth(L, M.felt, { core: 28, lit: 11, rim: 3, more: [shadow(q([[-54, -162], [46, -162], [44, -136], [0, -126], [-50, -130]]), 0.6, 5), shadow(q([[-54, 8], [106, 2], [106, 30], [-54, 30]]), 0.8, 3), shadow(q([[-48, -70], [-10, -78], [40, -74], [30, -58], [-14, -60]]), 0.6, 6)] }), { local: M.felt.local });
        if (f.lit) { line(g, q([[-47, -131], [-8, -123], [35, -133]]), 2.2, '#8c93a6', 0.4, 0.5, 0.2); line(g, q([[-44, -46], [-20, -40], [0, -52]]), 2.6, '#0a0c14', 0.6); line(g, q([[-46, 6], [20, 4], [100, 2]]), 2.4, '#0a0c14', 0.6, 0.5, 0.5); }
        // a patch on the toe
        const P0 = q([[52, -48, 1], [80, -34, 1], [74, -8, 1], [44, -16, 1]]); f(P0, mix(M.felt.base, M.sock.base, 0.6), cloth({ ...L, w: L.w * 0.6, cool: 0.4 }, M.sock, { core: 9, lit: 4, rim: 1.4 }), { local: M.sock.local, grain: 0.15 });
    }

    // --- the figure on the common bones ------------------------------------------------------------------
    const HEM = { stand: -486, kneel: -560, sit: -592 }, HS = 1.62, FIT = 0.86;
    function make(low, room, ak = 1) {
        const M = mats(room), y = HEM[low]; let J = {}, p0 = {};
        const D = {
            s: 0.575, coat: M.jersey, headAt: [30, -996], headS: HS, shN: [-60, -868], shF: [50, -876], waistW: [-92, 82], arm: { w: [45, 52, 45], l: [216 * ak, 204 * ak], mitt: M.mitt, cuff: null }, leg: { w: [0, 0, 0], M: M.sock, boot: M.felt, pts: low === 'stand' ? [[0, 0], [0.1, 0], [0, 0.1]] : undefined },
            skirt: { len: 304, n: 3, M: M.linen, lining: null }, seed: 1.3,
            collarB: [[-70, -920, 1], [-88, -962], [-72, -992], [-10, -1003], [52, -1000], [82, -978], [78, -920, 1]],
            torso: [[-46, -944], [-88, -912], [-112, -850], [-130, -740], [-150, -620], [-160, y - 56], [-138, y, 1], [-60, y + 14], [40, y + 12], [112, y - 4, 1], [136, y - 66], [122, -640], [108, -760], [84, -864], [58, -926], [10, -954]],
            behind(f0, g, q, L, p) {
                p0 = p.own ?? {}; const f = lampLit(f0);
                const arm = (S0, h0, dflt) => { const h = h0 ?? dflt, A = q.pt(S0), [E, W] = F.ik(A, h.at, 216 * ak, 204 * ak, h.s ?? 1); return { A, E, W, T: F.tube(A, E, W, [45, 52, 45]) }; };
                J = { q, lamp: p0.glowAt ?? [150, -430], near: arm(D.shN, p.near, { at: [30, -640] }), far: arm(D.shF, p.far, { at: [150, -640] }) };
                if ((p.lower ?? 'stand') === 'stand') { const hip = q.pt([-10, -590]), [fn, ff] = p0.feet; leg(f, g, add(hip, [22, 0]), ff, { ...L, w: L.w * 0.5 }, M, true); leg(f, g, add(hip, [-16, 0]), fn, L, M, false); }
                if (p0.shawl) shawlBack(f, g, q, L, p);
            },
            over(f0, g, q, L, p) {
                const f = lampLit(f0);
                // the hem: a band of ribs that has lost its spring
                f(q([[-150, y - 34, 1], [-60, y - 20], [40, y - 22], [126, y - 38, 1], [118, y + 2, 1], [40, y + 20], [-60, y + 22], [-143, y + 6, 1]]), mix(M.jersey.base, M.jersey.deep, 0.25), cloth(L, M.jersey, { core: 40, lit: 18, rim: 3.4, more: [shadow(q([[-150, y - 40], [130, y - 44], [130, y - 28], [-60, y - 12], [-150, y - 24]]), 0.6, 4)] }), { local: mix(M.jersey.local, '#000000', 0.12) });
                if (f.lit) { ribs(g, q, 15, (u) => [lerp(-138, 114, u), y - 28 + 10 * Math.sin(Math.PI * u)], (u) => [lerp(-134, 110, u), y + 2 + 13 * Math.sin(Math.PI * u)], { w: 4.6 }); }
                f(q([[-80, -966], [-60, -996], [-6, -1000], [50, -996], [76, -970], [66, -920], [6, -900], [-66, -916]]), M.jersey.deep, [{ mass: q([[-90, -1010], [80, -1010], [70, -976], [0, -972], [-70, -972]]), blur: 6, color: M.jersey.base, a: 0.9 }], { local: mix(M.jersey.local, '#000000', 0.35) });
                // the neck, much too thin
                f(q([[-22, -910, 1], [-14, -960], [-18, -1012], [-22, -1070, 1], [34, -1070, 1], [31, -1010], [30, -960], [36, -910, 1]]), room ? mix(S.base, '#96482c', 0.42) : S.base, [{ mass: q([[12, -1080], [50, -1080], [50, -910], [22, -910], [18, -960]]), blur: 6, color: S.warm, a: 0.9 * Math.min(1, L.w) * clamp(0.5 + L.d[0]) }, { mass: q([[-40, -1080], [60, -1080], [56, -990], [10, -968], [-24, -972]]), blur: 9, color: '#7a4658', a: 0.8, mode: 'multiply' }, p0.glow && { mass: q([[-30, -950], [10, -958], [46, -940], [46, -900], [-30, -900]]), blur: 9, color: '#f7a45e', a: 0.8 * p0.glow }], { local: mix(S.local, '#a05a50', 0.3) });
            },
            head: (g, h, mode) => head(g, h, mode),
            front(f0, g, q, L, p) {
                const f = lampLit(f0);
                if (p0.shawl) shawlFront(f, g, q, L);
                f(q([[-88, -970, 1], [-62, -950], [-8, -938], [44, -944], [84, -972, 1], [98, -946], [84, -912], [16, -888], [-60, -900], [-100, -934]]), M.jersey.base, cloth(L, M.jersey, { core: 40, lit: 20, rim: 4, more: [{ edge: [0, 16], blur: 8, color: M.jersey.deep, a: 0.8, mode: 'multiply' }, { mass: q([[-70, -960], [-8, -948], [60, -960], [50, -930], [-10, -920], [-60, -934]]), blur: 6, color: '#3a2a18', a: 0.55, mode: 'multiply' }] }), { local: mix(M.jersey.local, '#ffffff', 0.06) });
                if (f.lit) ribs(g, q, 13, (u) => [lerp(-80, 82, u), -955 + 16 * Math.sin(Math.PI * u)], (u) => [lerp(-86, 86, u), -918 + 22 * Math.sin(Math.PI * u)], { w: 4.4 });
            },
            near(f0, g, q, L, p) { const h = p.near ?? {}, LS = h.hold && h.burn !== false ? { ...L, w: Math.max(L.w, 0.6) * 1.5 } : L; if (!p0.shawl) raglan(f0, g, q, LS); if (f0.lit) sleeve(g, J.near, L, 1); if (p0.shawl) shawlShoulder(lampLit(f0), g, q, L); },
            hand(f0, g, kind, L, o) {
                const f = lampLit(f0);
                const isN = Math.hypot(o.at[0] - J.near.W[0], o.at[1] - J.near.W[1]) < 0.5, A = isN ? J.near : J.far, fa = Math.atan2(A.W[1] - A.E[1], A.W[0] - A.E[0]), ca = fa + 0.35 * Math.atan2(Math.sin(o.rot - fa), Math.cos(o.rot - fa));
                if (!isN && p0.farOver && !o.over) { J.later = [kind, L, o]; return null; }                 // p.farOver: this arm passes in front of her, it is drawn last
                if (f.lit && !isN) sleeve(g, J.far, L, 0);
                const q = F.mitt(f, g, kind, L, { ...o, s: 1.02, M: M.mitt, cuff: null, bare: p0.bare });
                if (f.lit) { const K = F.MITT[kind].hand; g.save(); g.clip(P.shape(q(kind === 'palm' ? K.filter(([x]) => x < 40) : K))); for (const [x, wd] of [[27, 5.5], [39, 5.5]]) for (let i = -5; i <= 5; i++) { const y1 = i * 9.6; if (kind !== 'palm') line(g, q([[x - 3 + Math.abs(i) * -0.5, y1 - 4], [x + 2 - Math.abs(i) * 0.5, y1], [x - 3 - Math.abs(i) * 0.5, y1 + 4]]), wd, '#2c2a33', 0.62, 0.5, 0.5); } g.restore(); }
                const b = (pts) => pts.map(([x, y, k]) => [o.at[0] + (x * Math.cos(ca) - y * (o.fy ?? 1) * Math.sin(ca)) * 1.02, o.at[1] + (x * Math.sin(ca) + y * (o.fy ?? 1) * Math.cos(ca)) * 1.02, k]);
                f(b([[-80, -46], [-52, -56], [-20, -53], [-4, -36], [0, 0], [-4, 36], [-20, 53], [-54, 56], [-80, 46], [-70, 22], [-67, 0], [-70, -22]]), M.jersey.base, cloth(L, M.jersey, { core: 36, lit: 18, rim: 3.6, more: [{ mass: b([[-24, -60], [6, -50], [8, 50], [-24, 60], [-14, 0]]), blur: 6, color: '#2a1e10', a: 0.6, mode: 'multiply' }, { mass: b([[-90, -50], [-70, -50], [-60, 0], [-70, 50], [-90, 50]]), blur: 5, color: '#2a1e10', a: 0.7, mode: 'multiply' }] }), { local: mix(M.jersey.local, '#ffffff', 0.08) });
                if (f.lit) ribs(g, b, 8, (u) => [-66, lerp(-46, 46, u)], (u) => [-8, lerp(-44, 44, u)], { bow: 0, w: 4.2, dx: 0, dy: 3.2 });
                if (isN && J.later) {
                    const [k2, L2, o2] = J.later, X = J.far; J.later = null;
                    if (f.lit) { const px1 = px(g); g.save(); g.globalCompositeOperation = 'source-atop'; g.filter = `blur(${9 * px1}px)`; g.globalAlpha = 0.5; g.fillStyle = '#1a0d10'; g.fill(P.shape(X.T.pts.map(([x, y, c]) => [x - 16, y + 12, c]))); g.restore(); }
                    F.sleeve(f, X.A, X.E, X.W, [45, 52, 45], L2, M.jersey, { root: false }); D.hand(f0, g, k2, L2, { ...o2, over: true });
                }
                return q;
            },
        };
        D.torsoL = [knit((p) => J.q(p), [-150, -930, 132, y - 40]), { paint: (c) => { if (p0.glow) pool(c, M.jersey.warm); } }, shadow([[-120, -900], [-40, -930], [0, -830], [-20, -740], [-90, -700], [-160, -680]], 0.6, 16), shadow([[-130, y - 90], [-60, y - 130], [30, y - 90], [70, y - 130], [100, y - 40], [-130, y - 30]], 0.4, 12), shadow([[-130, -960], [120, -970], [96, -900], [16, -872], [-84, -890]], 0.6, 10)];
        // her lantern on the cloth: a pool about J.lamp, and a bright edge on the side that faces it
        function pool(c, col) { const [x, y0] = J.lamp, G = c.createRadialGradient(x, y0, 20, x, y0, 560), h2 = (v) => Math.round(255 * clamp(v * p0.glow)).toString(16).padStart(2, '0'); G.addColorStop(0, mix(col, '#ffe0a0', 0.35) + h2(0.95)); G.addColorStop(0.3, col + h2(0.85)); G.addColorStop(0.65, col + h2(0.4)); G.addColorStop(1, col + h2(0)); c.fillStyle = G; c.fillRect(-900, -1700, 1900, 1800); }
        function lampLit(f) {
            if (!p0.glow || !f.lit) return f;
            const F2 = (pts, fill, layers = [], o = {}) => { let x = 0, y1 = 0; for (const q of pts) { x += q[0]; y1 += q[1]; } const v = sub(J.lamp, [x / pts.length, y1 / pts.length]), l = Math.hypot(...v), d = unit(v), k = clamp(1.25 - l / 640) * p0.glow; return f(pts, fill, [{ paint: (c) => pool(c, mix(fill, '#ff9d3e', 0.5)) }, ...layers, { paint: (c) => pool(c, mix(fill, '#ff9d3e', 0.5)), a: 0.45 }, { edge: [d[0] * 4, d[1] * 4], blur: 1.2, color: '#ffe2a6', a: 0.9 * k }], o); };
            return Object.assign(F2, { g: f.g, mode: f.mode, lit: f.lit });
        }
        // --- her mother's shawl, crossed over the chest and tied behind
        const SH = M.shawl, wool = (L, k, q, more = []) => cloth(L, SH, { core: k, lit: k * 0.42, rim: 3.6, more });
        const fringe = (g, q, pts, n, dx, dy) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(u)), v = u - k, x = lerp(pts[k][0], pts[k + 1][0], v), y1 = lerp(pts[k][1], pts[k + 1][1], v), w = 0.8 + 0.4 * ((i * 7) % 5) / 5; line(g, q([[x, y1 - 3], [x + dx * 0.5 * w + 3 * ((i % 3) - 1), y1 + dy * 0.5 * w], [x + dx * w, y1 + dy * w]]), 5, i % 2 ? SH.mid : mix(SH.base, SH.soft, 0.5), 1, 0.3, 0.3); } };
        const stripe = (g, q, a, b) => { line(g, q(a), 5, '#8f7f98', 0.55, 0.5, 0.6); line(g, q(b), 2.6, '#8f7f98', 0.45, 0.5, 0.6); };
        function shawlBack(f, g, q, L, p) {
            const t = p.t ?? 0, w = p0.head?.wind ?? 0.4, v = (x, y1, k) => [x - 14 * w * k, y1 + 12 * w * k * Math.sin(t * 5.2 - k * 2) - 40 * w * k * k * 0.3];
            const T1 = [[-128, -716, 1], v(-186, -690, 0.4), v(-236, -606, 0.8), v(-262, -520, 1).concat(1), v(-216, -512, 1).concat(1), v(-190, -600, 0.6), [-120, -660, 1]], T2 = [[-126, -706, 1], v(-168, -640, 0.4), v(-184, -560, 0.8), v(-200, -462, 1).concat(1), v(-150, -458, 1).concat(1), v(-140, -570, 0.5), [-112, -650, 1]];
            for (const T of [T1, T2]) { if (f.lit) fringe(g, q, [T[3], T[4]], 9, -8, 34); f(q(T), SH.base, wool(L, 26, q), { local: SH.local }); }
            f(q([[-120, -740], [-160, -746], [-182, -716], [-172, -676], [-138, -660], [-112, -680]]), SH.base, wool(L, 24, q, [shadow(q([[-150, -740], [-140, -700], [-150, -664], [-134, -664], [-128, -700], [-136, -744]]), 0.7, 5)]), { local: mix(SH.local, '#ffffff', 0.08) });
        }
        function shawlFront(f, g, q, L) {
            const A = [[22, -930, 1], [92, -924, 1], [112, -860], [70, -752], [-14, -672], [-144, -612, 1], [-150, -742, 1], [-60, -800], [0, -858]], B = [[-88, -928, 1], [-30, -912], [20, -850], [74, -796], [113, -776, 1], [126, -634, 1], [50, -666], [-32, -728], [-92, -800], [-124, -832, 1]];
            if (f.lit) fringe(g, q, [[-138, -614], [-14, -672], [48, -724]], 14, -4, 28);
            f(q(A), SH.base, wool(L, 44, q, [shadow(q([[60, -900], [40, -850], [-20, -790], [-120, -700], [-130, -680], [0, -740], [70, -820]]), 0.55, 7), shadow(q([[-100, -930], [20, -860], [130, -780], [130, -640], [30, -690], [-60, -770]]), 0.6, 9)]), { local: SH.local });
            if (f.lit) { stripe(g, q, [[96, -812], [46, -740], [-24, -688], [-136, -634]], [[88, -822], [38, -752], [-32, -700], [-138, -648]]); fringe(g, q, [[-62, -760], [-24, -722], [50, -664], [118, -636]], 14, 3, 28); }
            f(q(B), SH.base, wool(L, 46, q, [shadow(q([[-90, -900], [-30, -870], [20, -806], [120, -726], [120, -740], [30, -824], [-24, -886]]), 0.55, 6), shadow(q([[-100, -940], [10, -900], [20, -880], [-60, -890], [-120, -900]]), 0.5, 8)]), { local: mix(SH.local, '#ffffff', 0.06) });
            if (f.lit) stripe(g, q, [[-114, -820], [-82, -794], [-24, -738], [54, -680], [122, -650]], [[-110, -836], [-74, -808], [-16, -750], [60, -692], [121, -664]]);
        }
        function shawlShoulder(f, g, q0, L) {
            // the cape on her upper arm: it goes where the arm goes, less the nearer it is to the collar
            const { A, T } = J.near, ax = sub(q0.pt([-112, -746]), A), th = clamp(Math.atan2(-T.d1[0], T.d1[1]) - Math.atan2(-ax[0], ax[1]), -0.95, 0.55) * 0.85;
            const pt = ([x, y1, c]) => { const [X, Y] = sub(q0.pt([x, y1]), A), k = th * clamp((y1 + 925) / 90), C = Math.cos(k), S1 = Math.sin(k); return [A[0] + X * C - Y * S1, A[1] + X * S1 + Y * C, c]; }, q = Object.assign((pts) => (Array.isArray(pts[0]?.[0]) ? pts.map(q) : pts.map(pt)), { pt });
            if (f.lit) fringe(g, q, [[-162, -726], [-112, -716], [-52, -744]], 10, -5, 28);
            f(q([[-22, -916, 1], [-62, -938], [-106, -914], [-142, -850], [-168, -728, 1], [-112, -714], [-46, -742, 1], [-20, -840]]), SH.base, wool(L, 40, q, [shadow(q([[-34, -930], [-70, -880], [-92, -760], [-66, -740], [-44, -850]]), 0.5, 8), shadow(q([[-96, -900], [-126, -800], [-134, -730], [-120, -726], [-108, -800]]), 0.4, 6)]), { local: mix(SH.local, '#ffffff', 0.03), fade: f.lit ? [q.pt([-26, -880]), q.pt([-66, -868])].flatMap((c) => c.slice(0, 2)) : null });
            if (f.lit) stripe(g, q, [[-163, -748], [-112, -736], [-50, -763]], [[-159, -763], [-111, -751], [-48, -778]]);
        }
        function raglan(f, g, q, L) {
            const { A, E, T } = J.near, d = T.d1, n = T.n1[1] > 0.2 ? [-T.n1[0], -T.n1[1]] : T.n1, l1 = Math.hypot(...sub(E, A)), to = (u, v) => add(add(A, d, u), n, v), c0 = q.pt([-74, -912]), c1 = q.pt([-12, -886]);
            const R0 = [[...c0, 1], to(-6, 45), to(l1 * 0.3, 48), [...to(l1 * 0.62, 49), 1], [...to(l1 * 0.62, -50), 1], to(l1 * 0.25, -47), [...to(-2, -50), 1], add(c1, [-8, 40]), [...c1, 1]]; J.rag = R0;
            f(R0, M.jersey.base, cloth(L, M.jersey, { core: 40, lit: 14, rim: 3.4, w: 0.5, more: [shadow([to(10, -60), to(l1 * 0.6, -60), to(l1 * 0.6, -20), to(20, -26)], 0.4, 12)] }), { local: M.jersey.local, fade: f.lit ? [...to(l1 * 0.6, 0), ...to(l1 * 0.2, 0)] : null });
            if (f.lit) { const seam = [c1, add(c1, [-10, 40]), to(-2, -50)]; line(g, seam, 4.2, '#17110a', 0.75, 0.4, 0.4); line(g, seam.map(([x, y1]) => [x + 4, y1 + 1]), 1.8, M.jersey.glow, 0.4 * Math.min(1, L.w), 0.4, 0.2); }
        }
        // the darned elbow, and the stitches along the arm
        function sleeve(g, A, L, near) {
            const { E, W, T } = A, C = new Path2D(); C.addPath(P.shape(T.pts)); const turn = (q) => Math.sign(q.reduce((v, a, i) => { const b = q[(i + 1) % q.length]; return v + a[0] * b[1] - b[0] * a[1]; }, 0)); if (near && J.rag) C.addPath(P.shape(turn(J.rag) === turn(T.pts) ? J.rag : [...J.rag].reverse())); g.save(); g.clip(C);
            for (const [a, b, n] of [[A.A, E, near ? 6 : 5], [E, W, 5]]) { const d = unit(sub(b, a)), nn = [-d[1], d[0]], len = Math.hypot(...sub(b, a)); g.lineCap = 'round'; for (const [col, wd, al, off] of [['#1c1408', 2.4, 0.4, 1.5], ['#f0c468', 1.3, 0.26, 0]]) { g.strokeStyle = col; g.lineWidth = wd; g.globalAlpha = al; g.beginPath(); for (let u = n === 6 ? -74 : 10; u < len - 6; u += 14) for (let v = -48; v <= 48; v += 16) { const o = add(add(a, d, u), nn, v + off), t = add(add(o, d, 9), nn, 7), r = add(o, nn, 14); g.moveTo(...o); g.lineTo(...t); g.lineTo(...r); } g.stroke(); } }
            if (p0.glow) { g.globalAlpha = 0.4; pool(g, M.jersey.warm); }
            g.restore();
            if (near) { const c = add(E, T.b, T.wE * 0.35), d = unit(add(T.d1, T.d2)), n = [-d[1], d[0]], at = (u, v) => add(add(c, d, u), n, v); g.save(); g.clip(P.shape(T.pts)); g.globalAlpha = 0.85; g.fillStyle = '#5a5f6c'; g.fill(P.shape([at(-26, -20), at(0, -25), at(27, -18), at(28, 16), at(2, 24), at(-27, 18)])); g.strokeStyle = '#262a36'; g.lineWidth = 2.2; g.globalAlpha = 0.8; g.beginPath(); for (let i = -3; i <= 3; i++) { g.moveTo(...at(-30, i * 6.4)); g.lineTo(...at(30, i * 6.4 + 1)); g.moveTo(...at(i * 7.6, -26)); g.lineTo(...at(i * 7.6 + 1, 25)); } g.stroke(); g.restore(); }
        }
        return D;
    }
    // --- a pinch: a small wheel between the thumb and the side of the pouch. d: how far the thumb has rolled along the rim.
    // Her LEFT hand from below, palm up: the fingers go behind the thing, the thumb is on our side of it.
    // Seen from the thumb's side; what is between them sits at PINCH (units of the mitten, from the wrist)
    const PINCH = [102, -19];
    const pinch = (d = 0, open = 0) => { const t = (pts) => pts.map(([x, y, c]) => { const k = clamp((x - 34) / 60); return [x + d * k - 4 * open * k, y + 0.16 * Math.abs(d) * k - 17 * open * k, c]; }); return {
        hand: [[-12, -28, 1], [12, -32], [38, -36], [62, -32], [84, -17], [104, -7], [122, 0], [133, 13], [127, 28], [106, 36], [74, 39], [36, 34], [-12, 28, 1]],
        thumb: t([[2, -29], [22, -38], [42, -51], [66, -59], [89, -57], [106, -47], [111, -34], [104, -24], [90, -24], [77, -27], [66, -31], [50, -35], [32, -35], [14, -31]]) }; };
    Object.assign(F.MITT, { pinch0: pinch(-8), pinch1: pinch(-2), pinch2: pinch(4), pinch3: pinch(9), pinchOpen: pinch(-4, 1) });
    // --- poses: an adult's bones made a child's ------------------------------------------------------------
    // Everything in a pose of Figure.act comes down and in by FIT; what Girl.act gives is a child's already
    function fit(p) { const k = (v) => (Array.isArray(v) ? [v[0] * FIT, v[1] * FIT, v[2]] : v), h = (a) => a && { ...a, at: k(a.at) }; return { ...p, child: true, waist: k(p.waist ?? [-17, -632]), neck: k(p.neck ?? [58, -950]), feet: (p.feet ?? [[-46, 0, 0], [80, 0, 0]]).map(k), near: h(p.near), far: h(p.far), ...(p.knee ? { knee: k(p.knee) } : {}) }; }
    const act = Object.fromEntries(Object.entries(F.act).map(([k, fn]) => [k, (...a) => fit(fn(...a))]));
    const hold = (o) => (o.lamp ? { hold: o.lamp, kind: 'palm' } : {});
    Object.assign(act, {
        // planted, the fists down; o.lamp: in the far hand, low
        stand(o = {}) { return { child: true, waist: [-12, -540], neck: [30, -816], bulge: 5, feet: [[-70, 0, 0], [66, 0, 0]], skirt: { back: -0.34, front: 0.2, len: 520, wind: 0.35 }, near: { at: [-112, -396], s: 1, kind: 'fist', rot: -0.1 }, far: o.lamp ? { at: [176, -560], s: 1, ...hold(o) } : { at: [98, -444], s: 1, kind: 'fist', rot: 0.1 }, head: { rot: -0.03, look: [0.8, 0] }, ...o.over }; },
        // both hands (one: o.one) on something at o.at, pulling; u 0 takes it … 1 her whole weight back
        pull(u = 0, o = {}) { const at = o.at ?? [286, -520]; return { child: true, waist: [-20 - 74 * u, -540 + 26 * u], neck: [58 - 136 * u, -812 + 26 * u], bulge: 6, feet: [[-84 + 10 * u, 0, 0], [82 + 26 * u, -10 * u, -0.16 * u]], skirt: { back: -0.36 + 0.12 * u, front: 0.22, len: 520, wind: 0.4 }, near: { at: [at[0] - 52, at[1] + 6], s: 1, kind: 'fist', rot: -0.1, abs: 1 }, far: o.one ? { at: [120, -470], s: 1, kind: 'palm', ...hold(o) } : { at: [at[0] - 66, at[1] - 34], s: 1, kind: 'palm', rot: 0.05, abs: 1 }, head: { rot: 0.02 + 0.08 * u, look: [1.6, -1.4], up: 0.6 - 0.2 * u, mouth: u > 0.4 ? 'smile' : 'shut' } }; },
        // her legs are short: the knee does not come up to the waist
        run(ph, o) { const p = fit(F.act.run(ph, o)); return { ...p, feet: p.feet.map(([x, y, r]) => [x, y * 0.62, r]), head: { ...p.head, wind: 0.9 } }; },
        // on a grown-up's chair (o.seat: its height on the shared floor): the feet do not reach the ground
        sit(o = {}) { const y = -(o.seat ?? 268) / 0.575; return { child: true, lower: 'sit', waist: [-14, y - 116], neck: [16, y - 392], bulge: -6, knee: [196, y - 62], feet: [[146, y + 362, 0.12], [214, y + 352, 0.2]], near: { at: [104, y - 170], s: 1, kind: 'flat', rot: 0.12 }, far: { at: [168, y - 160], s: 1, kind: 'flat', rot: 0.1 }, head: { rot: 0, look: [1, -0.6] }, ...o.over }; },
        // the lantern off its nail, with her near hand (to the viewer's left): u 0 the hand is down, 0.5 on the nail, 1 held up beside her face
        nail(u = 1, o = {}) {
            const e = (v) => { const k = clamp(v); return k * k * (3 - 2 * k); }, A = act.stand(), n = o.nail ?? [-316, -960], to = o.to ?? [-292, -926], a = e(u * 2), b = e(u * 2 - 1), at = u < 0.5 ? [lerp(-112, n[0], a) - 60 * Math.sin(Math.PI * a), lerp(-396, n[1], a)] : [lerp(n[0], to[0], b), lerp(n[1], to[1], b) - 26 * Math.sin(Math.PI * b)];
            return { ...A, neck: [30 - 16 * a * (1 - b), -816], near: { at, s: a > 0.35 ? -1 : 1, kind: 'fist', fy: -1, rot: lerp(1.6, 3.9, a), abs: 1, hold: u >= 0.5 ? o.lamp : undefined, burn: o.burn ?? false }, head: { rot: -0.03, look: [lerp(0.8, -2.4, a * (1 - b)), 0] } };
        },
        // she walks to the viewer's right and leads somebody by the hand behind her; back: where that hand is
        lead(ph, o = {}) { const p = fit(F.act.stroll(ph, { lamp: o.lamp })), b = o.back ?? [-300, -500]; return { ...p, neck: [p.neck[0] + 14, p.neck[1]], near: { at: [b[0] + 58, b[1] - 16], s: -1, kind: 'fist', rot: Math.PI - 0.25, abs: 1, fy: -1 } }; },
    });
    // a wrist turns this much, no more: what is asked beyond it comes from the elbow. The middle of the hand stays where the pose put it.
    // Returns the same hand when it was right already
    const WRIST = 0.6, wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    function wrist(p, side) {
        const h = p[side]; if (!h) return h;
        const near = side === 'near', S0 = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(near ? D.shN : D.shF), k = p.armK ?? 1, fore = (at) => { const [E, W] = F.ik(S0, at, 216 * k, 204 * k, h.s ?? 1); return [Math.atan2(W[1] - E[1], W[0] - E[0]), W]; };
        const [f0, W0] = fore(h.at), a0 = h.abs ? h.rot ?? 0 : f0 + (h.rot ?? 0); if (Math.abs(wrap(a0 - f0)) <= WRIST + 1e-3) return h;
        return { ...h, ...grip(p, side, add(W0, [Math.cos(a0) * 74, Math.sin(a0) * 74]), (f) => clamp(wrap(a0 - f), -WRIST, WRIST), a0) };
    }
    // the hand whose middle is at M (units of the pose), bent `bend` at the wrist (a number, or a function of the forearm's angle): the arm behind it is solved
    function grip(p, side, M, bend = 0, a0) {
        const h = p[side] ?? {}, near = side === 'near', k = p.armK ?? 1, S0 = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(near ? D.shN : D.shF); let a = a0 ?? Math.atan2(M[1] - S0[1], M[0] - S0[0]), at;
        for (let i = 0; i < 60; i++) { at = [M[0] - 74 * Math.cos(a), M[1] - 74 * Math.sin(a)]; const [E, W] = F.ik(S0, at, 216 * k, 204 * k, h.s ?? 1), f = Math.atan2(W[1] - E[1], W[0] - E[0]); a += 0.35 * wrap(f + (typeof bend === 'function' ? bend(f) : bend) - a); }
        return { at, rot: a, abs: 1 };
    }
    const stood = (p) => ({ waist: [-12, -540], neck: [30, -816], feet: [[-70, 0, 0], [66, 0, 0]], ...p });
    const cache = {};
    function pose(g, p0 = {}, mode = 'lit') {
        const p = { ...stood(p0.child ? p0 : fit(p0)) }, low = p.lower ?? 'stand', key = (low === 'sit' ? 'sit' : low === 'stand' ? 'stand' : 'kneel') + (p.room ? 1 : 0) + '/' + (p.armK ?? 1);
        if (low === 'stand') {
            const w0 = p.waist, wf = [w0[0] + 88, w0[1]]; let fr = p.skirt?.front ?? 0.2;
            for (const [i, ft] of p.feet.entries()) { const a = ft[2] ?? 0, [K] = F.ik([w0[0] + (i ? 14 : -24), w0[1] + 40], [ft[0] + Math.sin(a) * 58, ft[1] - Math.cos(a) * 58], 240, 219, -1); if (K[1] < w0[1] + 300) fr = Math.max(fr, Math.min(0.95, Math.atan2(K[0] + 30 - wf[0], K[1] - wf[1]) * 1.42)); }
            p.skirt = { ...(p.skirt ?? {}), front: fr };
        }
        p.near = wrist(p, 'near'); p.far = wrist(p, 'far');
        // the common legs (a line, no width) go up inside the trunk and the neck; hers are drawn in `behind`
        const feet = p.feet, tu = unit(sub(p.neck, p.waist)), fw = [-tu[1], tu[0]], hip0 = add(add(p.waist, tu, 38), fw, -8), up = add(add(hip0, unit(sub(add(add(p.neck, tu, 60), fw, 10), hip0)), 600), [0, 58]);
        const P1 = (cache[key] ??= F.person(make(low === 'sit' || low === 'stand' ? low : 'kneel', !!p.room, p.armK))), H0 = p.head ?? {}, gl = p.glow ?? 0;
        // where her lantern is, in the units of the pose: p.glowAt, or under the hand that holds something
        const at = p.glowAt ?? (() => { const h = p.near?.hold ? p.near : p.far?.hold ? p.far : { at: [160, -560] }; return [h.at[0] + 50, h.at[1] + 130]; })();
        return P1.pose(g, { ...p, bare: false, ...(low === 'stand' ? { feet: [up, up] } : {}), own: { ...p, feet, glow: gl, glowAt: at }, head: { room: p.room, glow: gl, glowX: clamp((at[0] - (p.neck ?? [50, 0])[0] - 40) / 170, -1, 1) * ((H0.turn ?? 1) < 0 ? -1 : 1), ...H0 } }, mode);
    }

    // --- her lantern: tin, four panes, one cracked. (0, 0) is the ring it hangs from; 68 × 134 --------------
    function lantern(g, k = 1, room = false) {
        const on = clamp(k), TIN = room ? '#33292a' : '#2b2c38', cold = room ? '#c08a56' : '#6f9cc4', edgeC = mix(cold, '#ffd28a', on), inner = mix(room ? '#3a2620' : '#1c3350', '#ffb04c', on);
        const tin = (pts, o = {}) => P.form(g, pts, { fill: o.fill ?? TIN, grain: 0.22, dot: 0.6, layers: [{ edge: [-6, -4], blur: 3, color: room ? '#8a5a3c' : '#4a6a90', a: 0.7 * (1 - on * 0.6) }, on > 0.02 && { edge: o.lit ?? [0, 8], blur: 5, color: '#c46a28', a: 0.95 * on }, { edge: [-1.2, -1], blur: 0.4, color: edgeC, a: 0.85 }] });
        const wire = (pts, w) => { line(g, pts, w, '#1c1c26', 1, 0.5, 0.9); line(g, pts.map(([x, y]) => [x - 0.7, y - 0.4]), w * 0.4, edgeC, 0.9, 0.5, 0.9); };
        wire([[-13, 34], [-19, 22], [-12, 7], [0, 0], [12, 6], [19, 21], [12, 33]], 3.2);
        // the panes: the near one, wide, and the one that turns away
        const N = [[-27, 61, 1], [8, 63, 1], [7, 124, 1], [-25, 121, 1]], R = [[8, 63, 1], [29, 59, 1], [25, 119, 1], [7, 124, 1]];
        P.form(g, N, { fill: inner, grain: 0.1, dot: 0.6, layers: [on > 0.02 && { edge: [9, 0], blur: 6, color: '#c9591c', a: 0.8 * on }, on > 0.02 && { edge: [0, 10], blur: 7, color: '#d2691f', a: 0.7 * on }, on > 0.02 && { mass: ell(-8, 94, 15, 20), blur: 6, color: '#ffe5a0', a: on }, { mass: [[-24, 66, 1], [-14, 66, 1], [-22, 92, 1]], blur: 0.8, color: mix(cold, '#fff0c8', on), a: 0.55 }] });
        P.form(g, R, { fill: mix(room ? '#2a1a18' : '#142740', '#f0913a', on), grain: 0.1, dot: 0.6, layers: [on > 0.02 && { edge: [-6, 0], blur: 5, color: '#b84e18', a: 0.8 * on }, on > 0.02 && { mass: ell(14, 95, 8, 18), blur: 5, color: '#ffd283', a: on }] });
        P.form(g, [[-14, 121, 1], [-14, 103, 1], [-9, 100.5], [-3, 103, 1], [-3, 122, 1]], { fill: mix('#8a8f98', '#ffe9bf', on), grain: 0, layers: [{ edge: [-3, 0], blur: 1.6, color: mix('#4a586e', '#d98a48', on), a: 0.8 }] });
        if (on > 0.02) { g.save(); g.translate(-8.5, 102); g.scale(0.6 + 0.4 * on, 0.4 + 0.6 * k); P.form(g, [[0, -25, 1], [5, -13], [5.4, -5], [0, 0], [-5.4, -5], [-4.4, -13]], { fill: '#ffd05c', grain: 0, layers: [{ mass: [[0, -17], [3, -8], [0, -2], [-3, -8]], blur: 1, color: '#fffdf0' }] }); g.restore(); } else line(g, [[-8.5, 101], [-8, 97], [-7, 95]], 1.6, '#12121a');
        line(g, [[27, 70], [19, 82], [22, 90], [13, 104]], 1.3, mix(room ? '#d8a878' : '#8fb6d6', '#fff2d0', on), 0.8, 0.5, 0.3);                                                     // the crack
        for (const q of [[[-30, 58, 1], [-24, 58, 1], [-21, 121, 1], [-27, 121, 1]], [[4.5, 60, 1], [11, 60, 1], [10, 121, 1], [4, 121, 1]], [[26, 56, 1], [31, 56, 1], [27, 118, 1], [22, 118, 1]]]) tin(q, { lit: [1, 0] });
        tin([[-31, 87, 1], [7, 90, 1], [7, 93.5, 1], [-31, 90.5, 1]], { lit: [0, 1] }); tin([[8, 90, 1], [29, 86, 1], [29, 89, 1], [8, 93.5, 1]], { lit: [0, 1] });
        tin([[-33, 117, 1], [7, 121, 1], [31, 114, 1], [33, 126, 1], [8, 134, 1], [-35, 129, 1]], { lit: [0, -6] });
        tin([[-10, 40, 1], [11, 39, 1], [36, 57, 1], [33, 62, 1], [8, 66, 1], [-32, 64, 1], [-35, 59, 1]]); line(g, [[1, 40], [5, 52], [8, 65]], 1.6, '#12121a', 0.7);
        tin([[-10, 41, 1], [-9, 29, 1], [10, 28, 1], [11, 40, 1], [1, 43]]); tin([[-14, 31, 1], [-8, 24], [1, 21], [9, 23], [15, 29, 1], [1, 33]]);
        if (on > 0.02) { g.save(); g.globalAlpha = on; g.fillStyle = '#ffc060'; for (const x of [-5, 1, 7]) g.fillRect(x - 1, 33, 2, 5); g.restore(); P.glow(g, -4, 92, 60, '#ffd890', 0.6 * k); }
    }
    // a point of the shared floor (what Keeper.pose returns, seen from her feet) in the units of her poses
    const D = make('stand', false), reach = ([x, y], dx = 0, dy = 0) => [(x - dx) / D.s, (y - dy) / D.s];
    root.Girl = { head, pose, act, fit, wrist, grip, PINCH, lantern, reach, D, HS };
})(window);
