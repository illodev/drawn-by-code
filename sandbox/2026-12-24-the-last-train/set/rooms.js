// The two rooms of the film, by lamplight, in Painted Light: the keeper's hut and the village's hall.
// Scene coordinates 1600 × 900. The plates are opaque from x -120 to 1720 and y -80 to 1000, for small camera moves
// (two exceptions: Hut.wall starts at y -48, and the hall's floorboards end at y 955).
//
// HUT, A2 (medium wide), in this order; still plates marked *
//   *Hut.back  Hut.snow(g, t, wind = 1)  *Hut.sill  Hut.clock(g, minutes, swing -1…1)  Hut.fire(g, k)  Hut.light(g, k)
//   *Hut.coat *Hut.cap *Hut.lampShadow *Hut.lampOnHook(g, lit 0…1, k)          each may be missing. At lit 0 her lamp burns turned right down
//   Hut.lampLow(g, k)                                                          the breath of that small flame, live, over the plate
//   *Hut.chair(g, 'back')  · SHE ·  *Hut.chair(g, 'front')  *Hut.table  Hut.spoon(g, x, y, a, k)  Hut.steam(g, t)  Hut.oil(g, k)  *Hut.front
//   Eye level y = 300. She sits facing RIGHT at Hut.SEAT = [736, 693, 0.55] (seat x, y, her scale); her feet go to y 861.
//   Lamps: oil lamp over the table (958, 284); stove door (262, 696); window light, blue, from (1250, 330).
//   Calm: the boards behind her, x 590…1040, y 300…700.
//   The railway's card (ÚLTIMO TREN · 9:00, font 'Fell SC') is pinned right of the clock, in *Hut.back and, larger, in *Hut.wall.
//   Whoever sits covers the front rail of a chair: Hut.chair(g, part, true), Hall.chair(g, 0, part, at, true).
// HUT, A3 (the same wall, 2.25 times nearer): *Hut.wall is 2160 × 900 (camera x 0…560), then, inside Hut.close(g, (c) => …),
//   the same Hut.clock, coat, cap, lampOnHook. A point (x, y) of A2's wall is at ((x - 158) * 2.25, (y - 122) * 2.25):
//   dial (473, 333), hooks (734, 266) (905, 261) (1062, 270). She stands at scale 1, x about 830 of the plate.
//   Hut.handLamp(g, lit, k, turn): her lamp from the top of its bail, figure units, for her hand; turn, the wheel of the wick.
//
// HALL, E2, in this order
//   *Hall.back  Hall.snow(g, t)  Hall.fire(g, t)  Hall.light(g, k)  Hall.pool(g, k)  · THOSE WHO SIT ·  *Hall.table  Hall.steam(g, t)
//   Hall.flames(g, t)  *Hall.chair(g, pulled, 'back')  · SHE ·  *Hall.chair(g, pulled, 'front')  Hall.lanterns(g, t)  *Hall.front
//   One perspective: eye level y = 178 is 1.7 m up; whoever is s px a metre has the floor at 178 + 1.7 s and the seat at 178 + 1.25 s
//   (Hall.at(s, metres up) gives y). Far side of the table: s = 0.104 (x + 1550), x 420…1060: scale 0.30…0.40, seats y 434…519.
//   Far end, by the fire: x 230…340, s 212 (scale 0.31), seat y 443. She sits facing LEFT at Hall.SEAT = [1276, 688, 0.6], feet y 872;
//   standing at 0.6 her kerchief reaches y 158. Whoever walks in from the right walks on y 866…880.
//   In the film she sits a little farther in, at the table's own depth: Hall.chair(g, 0, part, [x, floor y, scale]); her bowl apart:
//   Hall.table(g, { bowl: false }), then Hall.bowl(g, 'front' | undefined) at Hall.BOWL [x, y, scale], Hall.steamAt(g, t, x, y).
//   Lamps: Hall.LANTERNS (hung; the brightest, over her place, (1212, 190)); six candles, Hall.CANDLES [x, y, size]; fire (92, 390).
//   Calm: the lit bay x 1180…1460, y 230…600, behind her head.
(function (root) {
    const P = PaintedLight, { form, line, dot, ell, mix, glow } = P, TAU = Math.PI * 2;
    const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    // one hue, seven steps; blue only in a window
    const INK = '#0f0602', D0 = '#1b0b03', D1 = '#301504', D2 = '#42200a', M1 = '#5a300f', M2 = '#7b4c26', L1 = '#a45a2c', L2 = '#ba7b42', HOT = '#e8ab58', CREAM = '#ffdf9e';

    // --- the two gestures everything here is made of -------------------------------------------
    // a piece: flat tone, a core of dark away from the lamp, a sprayed band towards it, a crisp rim
    function piece(g, pts, fill, o = {}) {
        const l = o.l ?? [1, -0.5], n = Math.hypot(...l) || 1, x = l[0] / n, y = l[1] / n, w = o.w ?? 7, q = o.rw ?? Math.max(0.9, w * 0.16), m = g.getTransform(), sp = ss(4, 15, w * Math.hypot(m.a, m.b) / (P.res ?? 1));
        form(g, pts, { fill, grain: o.grain ?? 0.18, dot: o.dot ?? 0.8, box: o.box, soft: o.soft, layers: [
            ...(o.first ?? []),
            o.core !== 0 && { edge: [-x * w * 1.5, -y * w * 1.5], blur: w * 0.7, color: o.dark ?? INK, a: o.core ?? 0.6, spray: 0.3 * sp },
            o.lit && { edge: [x * w, y * w], blur: w * 0.5, color: o.lit, a: o.litA ?? 0.75, spray: 0.6 * sp, dot: 1.05 },
            ...(o.more ?? []),
            o.rim && { edge: [x * q, y * q], blur: q * 0.25, color: o.rim, a: o.rimA ?? 0.9 },
        ] });
    }
    // light (or shadow) laid over what is already painted: a drawn mass, never a halo
    function wash(g, box, pts, color, a, blur, o = {}) {
        const [x0, y0, x1, y1] = box; g.save(); g.globalCompositeOperation = o.mode ?? 'screen';
        form(g, o.on ?? [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]], { fill: '#00000000', grain: 0, layers: [{ mass: pts, blur, color, a, spray: o.spray ?? 0.25, dot: o.dot ?? 1.2 }] }); g.restore();
    }
    // a board between two ends: q = [start left, start right, end right, end left]; the grain runs from start to end
    function board(g, seed, q, fill, o = {}) {
        const r = Motion.rng(seed), [A, B, C, D] = q, at = (u, v) => [lerp(lerp(A[0], D[0], v), lerp(B[0], C[0], v), u), lerp(lerp(A[1], D[1], v), lerp(B[1], C[1], v), u)];
        const w0 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, w1 = Math.hypot(C[0] - D[0], C[1] - D[1]), w = (w0 + w1) / 2, j = () => (r() - 0.5) * (o.rough ?? 0.045), ac = [(B[0] - A[0]) / w0, (B[1] - A[1]) / w0], s = o.s ?? 1;
        const pts = [[...at(0.006, 0), 1], [...at(0.994, 0), 1], at(1 + j(), 0.3), at(0.99 + j(), 0.68), [...at(0.994, 1), 1], [...at(0.006, 1), 1], at(j(), 0.62), at(0.01 + j(), 0.27)];
        const dk = o.dk ?? INK, lt = o.lt ?? L2, n = o.lines ?? Math.max(2, Math.round(w / 9));
        form(g, pts, { fill, grain: o.grain ?? 0.2, dot: 0.8, layers: [
            ...(o.first ?? []),
            { paint: (c) => {
                for (let i = 0; i < n; i++) { const u = 0.08 + 0.84 * r(), v = r() * 0.86, e = Math.min(1, v + 0.1 + 0.42 * r()), d = (r() - 0.5) * 0.1; line(c, [at(u, v), at(u + d, lerp(v, e, 0.35)), at(u + d * 0.4, lerp(v, e, 0.7)), at(u + d * 0.8, e)], Math.max(0.7, w * (0.014 + 0.028 * r())), r() < 0.72 ? dk : lt, 0.3 + 0.35 * r()); }
                const K = o.knots ?? (r() < 0.24 ? 1 : 0), Lg = Math.hypot(D[0] - A[0], D[1] - A[1]);
                for (let i = 0; i < K; i++) { const u = 0.3 + 0.4 * r(), v = 0.14 + 0.72 * r(), p = at(u, v), h = w * (0.045 + 0.035 * r()), q = Math.min(0.12, w * 0.9 / Lg), rot = Math.atan2(D[1] - A[1], D[0] - A[0]);
                    for (const k of [-3, -2, -1, 1, 2, 3]) { const b = Math.sign(k) * (0.05 + 0.055 * Math.abs(k)); line(c, [at(u + b * 0.55, v - q * (1.5 + 0.4 * r())), at(u + b * 0.8, v - q * 0.6), at(u + b * 1.25, v), at(u + b * 0.8, v + q * 0.6), at(u + b * 0.5, v + q * (1.5 + 0.5 * r()))], Math.max(0.6, w * 0.02), dk, 0.6 - 0.1 * Math.abs(k), 0.5, 0); }
                    c.save(); c.translate(...p); c.rotate(rot); c.fillStyle = dk; c.fill(P.shape([[-h * 1.8, h * 0.1], [-h * 0.7, -h * 0.85], [h * 0.9, -h * 0.8], [h * 1.9, h * 0.15], [h * 0.8, h * 0.95], [-h * 0.9, h * 0.8]])); line(c, [[-h * 1.4, 0], [0, -h * 0.25], [h * 1.3, h * 0.2]], h * 0.3, lt, 0.55); c.restore(); }
                if (o.split !== 0 && r() < 0.3) { const u = 0.2 + 0.6 * r(), e = r() < 0.5 ? 0 : 1, d = e ? -1 : 1, l = 0.07 + 0.12 * r(); line(c, [at(u, e), at(u + 0.03, e + d * l * 0.5), at(u + 0.01, e + d * l)], Math.max(0.9, w * 0.05), dk, 0.9, 0.05, 0.05); line(c, [at(u + 0.035, e), at(u + 0.06, e + d * l * 0.5), at(u + 0.03, e + d * l)], Math.max(0.6, w * 0.014), lt, 0.5, 0.05, 0.05); }
            }, a: o.grainA ?? 0.8 },
            { edge: [-ac[0] * s * w * 0.13, -ac[1] * s * w * 0.13], blur: w * 0.05, color: dk, a: o.core ?? 0.55, spray: 0.3 },
            ...(o.more ?? []),
            o.edge !== 0 && { edge: [ac[0] * s * Math.max(0.8, w * 0.03), ac[1] * s * Math.max(0.8, w * 0.03)], blur: 0.35, color: o.rim ?? lt, a: o.edge ?? 0.4 },
        ] });
        if (o.nails) for (const v of o.nails) for (const u of [0.24, 0.78]) { const p = at(u + j(), v); dot(g, ...p, w * 0.03, w * 0.03, 0, dk); dot(g, p[0] + w * 0.01, p[1] - w * 0.012, w * 0.011, w * 0.011, 0, lt); }
    }
    // a rod with its own light side: rails, wires, chair rounds, pipes
    function rod(g, pts, w, fill, rim, a = 0.9, side = 1) { line(g, pts, w, fill, 1, 0.5, 0.86); const d = w * 0.24 * side; line(g, pts.map(([x, y]) => [x + d, y - Math.abs(d) * 0.5]), Math.max(0.6, w * 0.24), rim, a, 0.5, 0.35); }
    const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); };
    const shade = (g, x, y, rx, ry, col = '#4a1c06') => { g.save(); g.globalCompositeOperation = 'multiply'; form(g, ell(x, y, rx, ry), { fill: col, grain: 0, soft: ry * 0.45, box: [x - rx * 1.4, y - ry * 3, x + rx * 1.4, y + ry * 3] }); g.restore(); };
    // a small thing painted once. Its size goes in steps of an eighth, so a slow push of the camera does not fill the cache
    const still = (g, key, [x, y, w, h], fn) => { const m = g.getTransform(); Motion.sprite('rooms:' + key, { x, y, w, h }, Math.ceil(Math.hypot(m.a, m.b) * 8) / 8, fn).draw(g); };
    const steam = (g, x, y, h, t, a, col = '#ffd9a0', seed = 0) => {      // three ribbons that climb, bend and thin out
        const k = Math.hypot(g.getTransform().a, g.getTransform().b) * 0.6, x0 = x - h * 0.36, y0 = y - h * 1.12, w = Math.ceil(h * 0.72 * k), H = Math.ceil(h * 1.24 * k), c = P.scratch('rooms:steam', w, H);
        c.setTransform(k, 0, 0, k, -x0 * k, -y0 * k); c.filter = `blur(${2.6 * k}px)`;
        for (let i = 0; i < 3; i++) { const p = i * 2.1 + seed, Q = []; for (let j = 0; j <= 6; j++) { const v = j / 6; Q.push([x + (i - 1) * h * 0.07 + Math.sin(v * 4.2 - t * 1.5 + p) * h * (0.02 + 0.13 * v), y - h * v * (0.8 + 0.2 * Math.sin(p))]); } line(c, Q, h * 0.1, col, a * (0.5 + 0.2 * Math.sin(t * 1.1 + p)), 0.3, 0); }
        g.save(); g.globalCompositeOperation = 'screen'; g.drawImage(c.canvas, 0, 0, w, H, x0, y0, w / k, H / k); g.restore();
    };

    // --- the ladder chair: figure units, facing right, the middle of its seat at (0, -306), the floor at 0 --------
    // part: 'back' what is behind whoever sits, 'front' what is in front, undefined = all
    function ladder(g, part, o) {
        const l = o.l ?? [1, -0.2], F = o.fill ?? '#42200a', FD = o.deep ?? '#231005', W = (pts, q) => piece(g, pts, q?.fill ?? F, { l, w: 9, lit: o.lit ?? '#9c5a26', rim: o.rim ?? '#f0ac5c', rimA: 0.85, core: 0.75, ...(o.cold ? { more: [{ edge: [-l[0] * 4, 0], blur: 1.6, color: o.cold, a: 0.85 }] } : {}), ...q });
        const leg = (x, y0, y1, w, d, q) => W([[x - w, y0, 1], [x + w, y0, 1], [x + w * 0.9 + d * 0.4, lerp(y0, y1, 0.5)], [x + w * 0.62 + d, y1, 1], [x - w * 0.62 + d, y1, 1], [x - w * 1.02 + d * 0.4, lerp(y0, y1, 0.5)]], q);
        const lip = () => W([[99, -267, 1], [158, -322, 1], [159, -302], [101, -243, 1]], { l: [l[0], -0.2], w: 6, fill: o.lit ?? '#9c5a26' });      // the rail in front: under the knees of whoever sits (o.sat)
        if (part !== 'front') {
            g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-190, 24], [-60, -50], [170, -24], [190, 24], [90, 58], [-90, 52]], { fill: '#1a0803cc', grain: 0, soft: 13 }); g.restore();
            leg(157, -318, -15, 12, 6, { fill: FD, litA: 0.4, rimA: 0.5 }); leg(-99, -344, -43, 12, -6, { fill: FD, litA: 0.25, rimA: 0.4 });
            rod(g, [[-100, -150], [30, -144], [160, -136]], 10, FD, o.lit ?? '#9c5a26', 0.7);
            // the far post, and the slats that bow between the two
            const T = [-147 - 6, -713]; W([[-111, -340, 1], [-121, -470], [-149, -640], [T[0] - 9, T[1] + 6], [T[0] - 1, T[1] - 11], [T[0] + 11, T[1] - 2], [T[0] + 15, -640], [-96, -470], [-87, -340, 1]], { fill: FD, litA: 0.6 });
            (o.slats ?? [[-628, 56], [-508, 44]]).forEach(([y, h], i) => { const k = (-y - 306) / 360, nx = -157 - 48 * k, fx = -99 - 50 * k, s = (o.sag ?? [6, -5, 4])[i];
                W([[nx + 4, y + s, 1], [lerp(nx, fx, 0.45) - 12, y - 34], [fx, y - 54, 1], [fx + 3, y - 54 + h, 1], [lerp(nx, fx, 0.45) - 9, y - 32 + h * 1.12], [nx + 8, y + h + s, 1]], { fill: o.slat ?? '#5a300f', l: [l[0], -0.6], w: 8, more: o.star && i === 0 ? [{ paint: (c) => { c.save(); c.translate(-164, y - 10); c.transform(0.62, -0.5, 0, 1, 0, 0); c.fillStyle = INK; c.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, R = q % 2 ? 5 : 12; c.lineTo(R * Math.cos(a), R * Math.sin(a)); } c.fill(); c.restore(); } }] : [] }); });
            W(ell(T[0] + 1, T[1] - 16, 13, 12, 0, 9), { fill: FD, w: 7 });
            // the seat: rushes wound in four triangles
            const S = [[-157, -291], [-99, -347], [157, -321], [99, -265]], C = [0, -308];
            form(g, S.map((p) => [...p, 1]), { fill: o.rush ?? '#8a5a28', grain: 0.24, layers: [{ paint: (c) => { for (let e = 0; e < 4; e++) { const a = S[e], b = S[(e + 1) % 4]; if (e % 2 === 0) { c.fillStyle = '#5e3414'; c.globalAlpha = 0.55; poly(c, [a, b, C]); c.fill(); c.globalAlpha = 1; } for (let i = 1; i < 9; i++) { const v = i / 9; line(c, [[lerp(a[0], C[0], v), lerp(a[1], C[1], v)], [lerp((a[0] + b[0]) / 2, C[0], v), lerp((a[1] + b[1]) / 2, C[1], v) + 1.4], [lerp(b[0], C[0], v), lerp(b[1], C[1], v)]], 3.4, i % 2 ? '#3a1a08' : '#dc9c50', 0.6, 0.5, 0.5); } } for (const p of S) line(c, [p, C], 3, '#2a1206', 0.7); } }, { edge: [l[0] * 5, -3], blur: 1, color: '#ffd08a', a: 0.7 }] });
            if (o.cushion) o.cushion(g); if (o.sat) lip();
        }
        if (part !== 'back') {
            if (o.sat) o.squash?.(g);
            W([[-160, -293, 1], [99, -267, 1], [101, -244, 1], [-20, -254], [-160, -268, 1]], { l: [l[0] * 0.3, -1], w: 7, fill: F }); if (!o.sat) lip();
            const T = [-205, -661]; W([[-171, -286, 1], [-182, -420], [-208, -590], [T[0] - 13, T[1] + 8], [T[0] - 3, T[1] - 12], [T[0] + 12, T[1] - 1], [T[0] + 17, -588], [-155, -420], [-143, -286, 1], [-146, -120], [-153, 15, 1], [-171, 15, 1], [-172, -120]], { w: 11 }); W([[T[0] - 9, T[1] - 6, 1], [T[0] - 15, T[1] - 20], [T[0] - 4, T[1] - 34], [T[0] + 11, T[1] - 24], [T[0] + 9, T[1] - 6, 1]], { w: 8 }); line(g, [[T[0] - 12, T[1] - 4], [T[0], T[1] - 2], [T[0] + 12, T[1] - 5]], 3, INK, 0.7, 0.5, 0.6); for (const y of [-196, -186]) line(g, [[-172, y], [-158, y + 3], [-144, y]], 2.6, INK, 0.6, 0.5, 0.5);
            rod(g, [[-158, -124], [-30, -112], [100, -100]], 11, F, o.lit ?? '#c98544', 0.8);
            leg(99, -262, 41, 13, 5, { w: 10 });
            if (o.mend) for (let i = 0; i < 7; i++) line(g, [[86, -166 + i * 7], [100, -160 + i * 7], [116, -168 + i * 7]], 5.4, i % 2 ? '#a87440' : '#d9a766', 1, 0.5, 0.6);
        }
    }

    // ===================================== THE HUT =====================================
    const HZ = 300, VX = 800;                                                           // eye level and vanishing point of the back wall
    const out = (x, y, y2) => [VX + (x - VX) * (y2 - HZ) / (y - HZ), y2];                // along a line that goes to the vanishing point
    const Z = 2.25, X0 = 158, Y0 = 122;                                                 // the close-up (A3) is this wall, 2.25 times nearer
    const LAMP = [958, 284], CLOCK = [368, 270, 0.42], FU = 0.407, SEAT = [736, 693, 0.55];
    const SEAMS = [66, 118, 176, 240, 292, 351, 398, 459, 508, 571, 640, 690, 752, 806, 872, 921, 986, 1046, 1104, 1160, 1230];

    function backWall(g, tone, o = {}) {
        const r = Motion.rng('hutwall'), top = o.top ?? 128, bot = o.bot ?? 720;
        g.fillStyle = INK; g.fillRect(SEAMS[0], top, SEAMS[SEAMS.length - 1] - SEAMS[0], bot - top);
        for (let i = 0; i < SEAMS.length - 1; i++) { const a = SEAMS[i], b = SEAMS[i + 1], l = (r() - 0.5) * 5, m = (r() - 0.5) * 5, f = tone((a + b) / 2, r());
            if (b < (o.x0 ?? -1e9) || a > (o.x1 ?? 1e9)) continue;
            board(g, 'hw' + i, [[a + l, top], [b + m, top], [b - m, bot], [a - l, bot]], f, { lt: mix(f, HOT, 0.35), edge: 0.35, nails: [0.035, 0.42, 0.94], lines: 7 }); }
    }

    // --- the clock: 840 high in its own units, the dial's centre at (0, 0) ------------------------
    const wood = (g, pts, o = {}) => piece(g, pts, o.fill ?? '#3a1a09', { l: [1, 0.25], w: 9, lit: '#8a4c1f', litA: 0.7, rim: '#e0964a', rimA: 0.85, core: 0.75, ...o });
    const DOOR = [[-66, 150, 1], [-40, 138], [0, 134], [42, 138], [68, 150, 1], [62, 300], [60, 482, 1], [-58, 486, 1], [-60, 320]];
    function clockCase(g) {
        g.save(); g.translate(...CLOCK); g.scale(CLOCK[2], CLOCK[2]); g.rotate(0.022);
        // its shadow on the boards
        g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-190, -150, 1], [-60, -250], [90, -210], [130, -120], [70, 160], [80, 560], [-30, 640], [-150, 560], [-160, 180], [-210, 80]], { fill: '#2a120688', grain: 0, soft: 13 }); g.restore();
        // the trunk with its glass door
        wood(g, [[-104, 116, 1], [104, 116, 1], [98, 240], [92, 400], [98, 520, 1], [-94, 526, 1], [-88, 400], [-96, 250]], { more: [{ paint: (c) => { const r = Motion.rng('ck'); for (let i = 0; i < 16; i++) { const x = (r() < 0.5 ? -1 : 1) * (72 + 24 * r()), y = 130 + 300 * r(); line(c, [[x, y], [x + 3 * (r() - 0.5), y + 40], [x + 5 * (r() - 0.5), y + 60 + 50 * r()]], 1.8, INK, 0.6); } } }] });
        form(g, DOOR, { fill: '#160804', grain: 0.12, layers: [{ mass: [[-10, 120], [90, 120], [80, 500], [20, 500], [26, 300]], blur: 26, color: '#4a230c', a: 0.7 }, { edge: [-3, 0], blur: 1, color: '#b06a30', a: 0.6 }] });
        // inside: two weights on their chains, one nearly down
        for (const [x, y] of [[-34, 384], [36, 236]]) { for (let k = 142; k < y; k += 9) { dot(g, x + (k % 18 ? 0.6 : -0.6), k, 1.5, 3.2, 0, '#7a4518'); } wood(g, [[x - 13, y, 1], [x - 11, y - 7], [x + 11, y - 7], [x + 13, y, 1], [x + 12, y + 62, 1], [x, y + 66], [x - 12, y + 62, 1]], { fill: '#5a300f', w: 6, lit: '#b87434', rimA: 0.7 }); }
        for (const y of [216, 440]) wood(g, [[-76, y, 1], [-62, y - 1, 1], [-62, y + 20, 1], [-76, y + 21, 1]], { fill: '#7a4518', w: 3 }); form(g, ell(80, 322, 4, 6), { fill: '#0b0402', grain: 0, layers: [{ edge: [1.4, 1], blur: 0.3, color: HOT, a: 0.9 }] });
        line(g, [[-88, 508], [0, 506], [90, 503]], 4, INK, 0.7, 0.5, 0.6); line(g, [[-88, 511.5], [0, 509.5], [90, 506.5]], 1.6, '#c98544', 0.7, 0.6, 0.3);
        // the hood
        wood(g, [[-150, -96, 1], [-140, -118], [-128, -128, 1], [126, -132, 1], [140, -120], [152, -98, 1], [138, -92, 1], [134, 30], [138, 108, 1], [152, 118, 1], [146, 136], [128, 144, 1], [-126, 146, 1], [-142, 138], [-152, 120, 1], [-134, 112, 1], [-130, 20], [-136, -88, 1]], { fill: '#472009', w: 11 });
        // turned colonettes, a leaf cut in each corner of the hood
        for (const x of [-119, 121]) { wood(g, [[x - 7, -82, 1], [x + 7, -82, 1], [x + 5, -74], [x + 8, -40], [x + 9, 10], [x + 7, 60], [x + 5, 92], [x + 8, 102, 1], [x - 8, 102, 1], [x - 5, 92], [x - 8, 60], [x - 9, 10], [x - 7, -40], [x - 5, -74]], { fill: '#5a2c0e', w: 5, lit: '#a8642c' }); for (const y of [-70, -62, 80, 88]) line(g, [[x - 8, y], [x, y + 1], [x + 8, y - 0.4]], 2.4, INK, 0.8, 0.5, 0.6); }
        for (const [x, y, a] of [[-92, -92, 0], [94, -92, 1.57], [94, 98, 3.14], [-92, 98, 4.71]]) { g.save(); g.translate(x, y); g.rotate(a); for (const t of [-0.1, 0.78, 1.66]) { g.save(); g.rotate(t); form(g, [[0, 0, 1], [10, -5], [24, 0, 1], [10, 5]], { fill: '#1c0b04', grain: 0, layers: [{ edge: [0, 1.6], blur: 0.4, color: '#b06a30', a: 0.8 }] }); g.restore(); } g.restore(); }
        // crooked pediment, a wheel cut out of it, and its knob
        wood(g, [[-132, -128, 1], [-120, -156], [-92, -160], [-70, -178], [-52, -212], [-20, -232], [8, -234, 1], [34, -226], [58, -204], [76, -176], [104, -164], [126, -158], [128, -130, 1]], { fill: '#3d1b08', w: 10 });
        line(g, [[-118, -140], [-86, -148], [-62, -166], [-44, -200], [-12, -218], [8, -221], [30, -214], [52, -192], [72, -164], [100, -152], [118, -146]], 2.4, INK, 0.8, 0.5, 0.4); line(g, [[-20, -214], [8, -218], [31, -211], [53, -189], [73, -161], [100, -149]], 1.4, '#c98544', 0.7, 0.6, 0.2);
        wood(g, [[-8, -230, 1], [-10, -244], [-20, -256], [-14, -276], [4, -286], [20, -274], [24, -256], [14, -244], [14, -230, 1]], { fill: '#4a230c', w: 7 });
        form(g, ell(4, -182, 27, 27, 0, 12), { fill: '#120602', grain: 0.1, layers: [{ edge: [-3, 2], blur: 1, color: '#a45a2c', a: 0.8 }] });
        for (let i = 0; i < 4; i++) { const a = 0.4 + i * Math.PI / 4; rod(g, [[4 - 25 * Math.cos(a), -182 - 25 * Math.sin(a)], [4 + 25 * Math.cos(a), -182 + 25 * Math.sin(a)]], 5, '#3d1b08', '#b06a30', 0.6); }
        wood(g, ell(4, -182, 8, 8, 0, 8), { fill: '#4a230c', w: 3 });
        for (const [y, h, x] of [[-126, 9, 142], [118, 8, 144]]) line(g, [[-x, y + 6], [0, y + 5], [x, y + 3]], h * 0.5, INK, 0.7, 0.5, 0.6);
        // the foot, and the drop under it
        wood(g, [[-110, 520, 1], [112, 514, 1], [106, 534], [86, 552, 1], [66, 578], [30, 596, 1], [-28, 598, 1], [-60, 580], [-82, 556, 1], [-104, 540]], { fill: '#472009', w: 10 });
        wood(g, [[-16, 596, 1], [18, 595, 1], [14, 606], [22, 618], [12, 634], [2, 642], [-10, 634], [-20, 618], [-12, 606]], { fill: '#3a1a09', w: 6 });
        // the dial: bezel, enamel gone yellow, batons, a hair crack, two winding holes
        form(g, ell(2, 2, 116, 115, 0, 18), { fill: '#7a4518', grain: 0.14, layers: [{ edge: [-10, 6], blur: 5, color: '#2a1005', a: 0.9 }, { edge: [9, 5], blur: 4, color: '#e8a14c', a: 0.9 }, { edge: [2, 1], blur: 0.5, color: CREAM, a: 0.9 }] });
        form(g, ell(2, 2, 102, 101, 0, 18), { fill: '#c08a4e', grain: 0.16, layers: [
            { mass: [[-120, -120], [120, -120], [60, -50], [-20, 10], [-60, 120], [-120, 120]], blur: 34, color: '#6d3d18', a: 0.75, spray: 0.35 },
            { mass: ell(46, 48, 50, 56), blur: 26, color: '#f0c27c', a: 0.75, spray: 0.3 },
            { edge: [-5, -5], blur: 3, color: '#3a1a08', a: 0.85 }, { edge: [2, 2], blur: 0.8, color: '#ffe3ae', a: 0.7 },
            { paint: (c) => { c.save(); c.translate(2, 2); for (let i = 0; i < 60; i++) { c.save(); c.rotate(i * TAU / 60); c.fillStyle = '#2a1005'; if (i % 5) c.fillRect(-0.9, -95, 1.8, 6); else { const b = i % 15 ? 3 : 5; poly(c, [[-b, -95], [b, -95], [b * 0.45, i % 15 ? -76 : -70], [-b * 0.45, i % 15 ? -76 : -70]]); c.fill(); } c.restore(); } c.restore();
                line(c, [[70, 74], [52, 60], [48, 40], [36, 26]], 1.3, '#4a230c', 0.8); line(c, [[52, 60], [40, 62], [30, 72]], 1, '#4a230c', 0.7); for (const x of [-34, 36]) { dot(c, x, 40, 6, 6, 0, '#5a300f'); dot(c, x, 40, 3.4, 3.4, 0, INK); } }, a: 0.92 }] });
        g.restore();
    }
    // hands and pendulum: m = minutes after twelve; swing = -1…1. The case hangs crooked, the pendulum hangs true
    function clock(g, m = 539, swing = 0) {
        g.save(); g.translate(...CLOCK); g.scale(CLOCK[2], CLOCK[2]);
        g.save(); g.rotate(0.022); g.clip(P.shape(DOOR)); g.beginPath(); g.rect(-90, 147, 180, 360); g.clip(); g.rotate(-0.022 - swing * 0.05);
        still(g, 'bob', [-44, 80, 88, 386], (g) => {
        rod(g, [[0, 90], [0, 260], [0, 418]], 7, '#6b3a14', '#f0b060', 0.9);
        form(g, ell(0, 424, 35, 36, 0, 14), { fill: '#a86424', grain: 0.14, layers: [{ edge: [-10, -3], blur: 6, color: '#3a1807', a: 0.9 }, { edge: [9, 3], blur: 5, color: '#ffc870', a: 0.95 }, { mass: ell(12, 414, 9, 14, 0.4), blur: 4, color: '#ffe9b4', a: 0.9 }, { edge: [2, 1], blur: 0.4, color: '#fff0c8', a: 0.9 }] });
        form(g, ell(0, 424, 9, 9, 0, 8), { fill: '#5a300f', grain: 0, layers: [{ edge: [2, 1], blur: 0.5, color: CREAM, a: 0.8 }] });
        });
        g.restore();
        // the glass of the door: one slanting light, and the blue of the window very low in it
        g.save(); g.rotate(0.022); g.save(); g.globalCompositeOperation = 'screen'; still(g, 'glass', [-60, 130, 130, 364], (g) => { form(g, [[14, 140, 1], [40, 140, 1], [-22, 484, 1], [-50, 484, 1]], { fill: '#6b3f1c55', grain: 0, soft: 2 }); form(g, [[50, 142, 1], [58, 146, 1], [58, 330, 1], [18, 484, 1], [6, 484, 1]], { fill: '#1f5f8e44', grain: 0, soft: 2 }); }); g.restore();
        g.translate(2, 2);
        still(g, 'hands' + m.toFixed(1), [-108, -108, 216, 216], (g) => {
        const hand = (a, pts, dy) => { g.save(); g.translate(3, dy); g.rotate(a); form(g, pts, { fill: '#3a180844', grain: 0, soft: 2 }); g.restore(); g.save(); g.rotate(a); form(g, pts, { fill: '#1a0903', grain: 0.1, layers: [{ edge: [1.4 * Math.cos(a) + 0.6 * Math.sin(a), 0.6 * Math.cos(a) - 1.4 * Math.sin(a)], blur: 0.4, color: '#d08a44', a: 0.75 }] }); g.restore(); };
        hand(m / 720 * TAU, [[-4, 16, 1], [-3, -22], [-9, -32], [-8, -44], [0, -60, 1], [8, -44], [9, -32], [3, -22], [4, 16, 1]], 5);
        hand(m / 60 * TAU, [[-3.6, 24, 1], [-2.6, -48], [-6.4, -58], [-5.4, -68], [0, -90, 1], [5.4, -68], [6.4, -58], [2.6, -48], [3.6, 24, 1]], 7);
        form(g, ell(0, 0, 8, 8, 0, 8), { fill: '#a86424', grain: 0, layers: [{ edge: [2, 2], blur: 1, color: CREAM, a: 0.9 }] });
        });
        g.restore(); g.restore();
    }

    // the railway's card, pinned by the clock: what nine o'clock means. 200 x 264 in its own units, its middle at (0, 0); font 'Fell SC'
    const CARD = [472, 294, 0.28], CARD3 = [760, 352, 0.98];                             // in the room of A2; in the coordinates of wall()
    function card(g, [x, y, s] = CARD) {
        const PR = '#2a1005', PAPER = '#cf9d5c', r = Motion.rng('card');
        g.save(); g.translate(x, y); g.scale(s, s); g.rotate(0.03);
        g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-112, -112, 1], [60, -126, 1], [84, 40], [80, 138, 1], [-30, 142], [-116, 146, 1]], { fill: '#1c0a0499', grain: 0, soft: 9 }); g.restore();
        const put = (c, txt, px, x, y, w) => { c.font = `${px}px 'Fell SC', serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const k = w / c.measureText(txt).width; c.save(); c.translate(x, y); c.scale(k, 1); c.fillText(txt, 0, 0); c.restore(); };
        // one figure cut to a height of its own (the font's own zeros are low): x is its middle, y its top
        const cut = (c, ch, x, w, y, h) => { c.font = "100px 'Fell SC', serif"; c.textAlign = 'left'; const m = c.measureText(ch), L = -m.actualBoundingBoxLeft, W = m.actualBoundingBoxRight - L, H = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent; c.save(); c.translate(x - w / 2, y); c.scale(w / W, h / H); c.fillText(ch, -L, m.actualBoundingBoxAscent); c.restore(); };
        const loco = (c) => {
            c.fillStyle = PR; c.strokeStyle = PR; c.lineCap = 'round'; const box = (...q) => { poly(c, q); c.fill(); };
            // the smoke, blown back over the roof: an engraver's scallops
            c.lineWidth = 2; c.beginPath(); c.moveTo(47, -52); c.bezierCurveTo(44, -66, 26, -70, 18, -60); c.bezierCurveTo(6, -72, -14, -70, -18, -58); c.bezierCurveTo(-32, -68, -50, -64, -52, -54); c.bezierCurveTo(-64, -60, -80, -56, -84, -46); c.stroke();
            c.lineWidth = 1.5; c.beginPath(); c.moveTo(42, -50); c.bezierCurveTo(32, -58, 24, -54, 18, -50); c.moveTo(10, -52); c.bezierCurveTo(0, -60, -10, -56, -16, -50); c.moveTo(-26, -52); c.bezierCurveTo(-34, -57, -44, -54, -48, -47); c.stroke();
            box([-70, -38], [-26, -40], [-25, -34], [-72, -32]); box([-64, -34], [-30, -34], [-30, 14], [-64, 14]);                                             // roof, cab
            c.beginPath(); c.moveTo(-32, -22); c.lineTo(58, -21); c.quadraticCurveTo(65, -20, 65, -6); c.quadraticCurveTo(65, 10, 60, 11); c.lineTo(-32, 12); c.fill();  // boiler
            box([43, -20], [45, -44], [41, -52], [60, -52], [56, -44], [57, -20]); c.beginPath(); c.moveTo(4, -20); c.lineTo(5, -29); c.quadraticCurveTo(13, -40, 21, -29); c.lineTo(22, -20); c.fill(); box([-15, -20], [-14, -30], [-8, -30], [-7, -20]);
            box([-72, 11], [74, 11], [74, 17], [-72, 17]); box([74, 6], [80, 6], [80, 23], [74, 23]); box([41, 15], [64, 15], [64, 28], [41, 28]);                  // running board, buffer, cylinder
            for (const [x, y, q] of [[-52, 29.5, 10], [-22, 21, 18.5], [19, 21, 18.5], [54, 31.5, 8]]) {
                const n = q > 12 ? 5 : 3; c.fillStyle = PAPER; c.beginPath(); c.arc(x, y, q + 1.6, 0, 7); c.fill(); c.lineWidth = q > 12 ? 4 : 3; c.beginPath(); c.arc(x, y, q - 1.6, 0, 7); c.stroke();
                c.lineWidth = 1.7; for (let i = 0; i < n; i++) { const a = 0.3 + i * Math.PI / n, X = (q - 2) * Math.cos(a), Y = (q - 2) * Math.sin(a); c.beginPath(); c.moveTo(x - X, y - Y); c.lineTo(x + X, y + Y); c.stroke(); }
                c.fillStyle = PR; c.beginPath(); c.arc(x, y, q > 12 ? 4 : 2.6, 0, 7); c.fill();
            }
            c.lineWidth = 3.6; c.beginPath(); c.moveTo(-22, 28); c.lineTo(19, 28); c.lineTo(46, 22); c.stroke();
            // what the block left unprinted: window, bands, the light on the boiler, the lamp
            c.fillStyle = PAPER; c.strokeStyle = PAPER; box([-57, -27], [-38, -27], [-38, -10], [-57, -10]); c.lineWidth = 1.5; for (const x of [-12, 25, 43]) { c.beginPath(); c.moveTo(x, -21); c.lineTo(x, 11); c.stroke(); }
            c.lineWidth = 2; for (const [a, b] of [[-27, -17], [-8, 21], [29, 39]]) { c.beginPath(); c.moveTo(a, -14); c.lineTo(b, -14); c.stroke(); } c.beginPath(); c.moveTo(47, -50); c.lineTo(49, -24); c.stroke();
            c.strokeStyle = PR; c.lineWidth = 2.2; c.beginPath(); c.arc(68, -13, 6, 0, 7); c.fill(); c.stroke();
            c.lineWidth = 2.4; c.beginPath(); c.moveTo(-84, 41.5); c.lineTo(84, 40.5); c.stroke();
        };
        form(g, [[-101, -130, 1], [-20, -133], [99, -131, 1], [101.5, -20], [100, 96, 1], [87, 111], [70, 133, 1], [-40, 131], [-99, 133, 1], [-102, 20]], { fill: PAPER, grain: 0.14, dot: 0.7, layers: [
            { mass: [[-120, -150], [-50, -150], [-66, -20], [-40, 150], [-120, 150]], blur: 30, color: '#93602c', a: 0.85, spray: 0.35 },
            { mass: [[30, -150], [120, -150], [120, 150], [66, 150], [80, 20]], blur: 26, color: '#f0c280', a: 0.85, spray: 0.25 },
            { paint: (c) => { for (let i = 0; i < 26; i++) { const e = r() < 0.5, X = (r() < 0.5 ? -1 : 1) * (e ? 100 * r() : 84 + 16 * r()), Y = (r() < 0.5 ? -1 : 1) * (e ? 118 + 14 * r() : 130 * r()); dot(c, X, Y, 1.4 + 5 * r() ** 2, 1.2 + 4 * r() ** 2, r(), '#7a451833'); } }, a: 1 },
            { edge: [-1.6, -1.6], blur: 0.6, color: '#5a2f10', a: 0.7 }, { edge: [1.8, 1.4], blur: 0.6, color: '#ffe3ae', a: 0.85 },
            { paint: (c) => {
                c.strokeStyle = PR; c.lineWidth = 2.6; c.strokeRect(-90, -104, 180, 224); c.lineWidth = 1; c.strokeRect(-85.5, -99.5, 171, 215);
                c.fillStyle = PR; put(c, 'ÚLTIMO TREN', 31, 0, -73, 150); c.save(); c.translate(0, -3); loco(c); c.restore(); c.fillStyle = PR; for (const [ch, x, w, y, h] of [['9', -47, 44, 49, 60], [':', -13, 11, 64, 38], ['0', 17, 41, 50, 58], ['0', 63, 41, 50, 58]]) cut(c, ch, x, w, y, h);
                for (let i = 0; i < 150; i++) dot(c, -90 + 180 * r(), -100 + 220 * r(), 0.3 + 0.8 * r() ** 2, 0.3 + 0.6 * r() ** 2, 0, '#d9a868'); }, a: 0.95 }] });
        // the corner that has come away: its shadow, then its back, turned to the lamp
        form(g, [[99, 92, 1], [76, 98], [64, 104], [62, 120], [66, 134, 1], [84, 114]], { fill: '#2a1005aa', grain: 0, soft: 3.5 });
        form(g, [[101, 95, 1], [88, 97], [74, 104, 1], [71, 117], [69, 134, 1], [87, 114]], { fill: '#e2b473', grain: 0.1, layers: [{ mass: [[60, 100], [80, 96], [80, 140], [60, 140]], blur: 5, color: '#a8712f', a: 0.9 }, { edge: [1.4, 1.2], blur: 0.5, color: '#fff0c8', a: 0.9 }] });
        // the pin
        form(g, ell(-5, -113, 10, 8, 0.4), { fill: '#1c0a0499', grain: 0, soft: 3 }); form(g, ell(1, -119, 8.4, 8, 0, 12), { fill: '#a86424', grain: 0.08, layers: [{ edge: [-3, -3], blur: 2, color: '#3a1807', a: 0.9 }, { mass: ell(4, -122, 3, 2.4), blur: 0.8, color: '#fff0c8', a: 1 }, { edge: [1.4, 1], blur: 0.5, color: '#ffc870', a: 0.9 }] });
        g.restore();
    }

    // --- the rail with its hooks, and what hangs from it --------------------------------------------
    const HOOKS = { coat: [484, 240], cap: [560, 238], lamp: [630, 242] };
    function hooks(g) {
        wash(g, [430, 220, 690, 290], [[450, 246, 1], [664, 242, 1], [660, 268], [454, 272]], INK, 0.8, 7, { mode: 'multiply' });
        board(g, 'rail', [[448, 250], [446, 226], [668, 221], [670, 244]], '#4a240c', { s: -1, lt: '#c07a38', edge: 0.9, knots: 1, lines: 5, core: 0.7 });
        for (const x of [462, 654]) { dot(g, x, 237, 2.6, 2.6, 0, INK); dot(g, x + 0.7, 236.2, 1, 1, 0, HOT); }
        for (const k in HOOKS) { const [x, y] = HOOKS[k]; form(g, [[x - 5, y - 13, 1], [x + 5, y - 13.5, 1], [x + 4.4, y + 3, 1], [x - 4.4, y + 3.4, 1]], { fill: '#1c0c05', grain: 0.1, layers: [{ edge: [0.8, 0], blur: 0.2, color: '#c98a4a', a: 0.8 }] });
            rod(g, [[x, y - 10], [x + 0.5, y - 1], [x - 1, y + 6], [x - 7, y + 7.5], [x - 10, y + 3], [x - 9.4, y - 2]], 2.6, '#1c0c05', '#d99a54', 0.9); dot(g, x - 9.3, y - 2.6, 1.9, 1.9, 0, '#2a1208'); dot(g, x, y - 10, 1.1, 1.1, 0, '#c98a4a'); }
    }
    // her winter coat: a tall dark shape on its peg, one sleeve caught behind
    function coat(g) {
        const [x, y] = HOOKS.coat; g.save(); g.translate(x - 8, y);
        g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-40, 26], [-18, 6], [20, 8], [44, 40], [40, 180], [44, 300], [-60, 304], [-52, 160]], { fill: '#2a1206aa', grain: 0, soft: 8 }); g.restore();
        const cl = (pts, o = {}) => piece(g, pts, o.fill ?? '#1a1218', { l: [1, 0.1], w: 8, lit: '#6d4326', litA: 0.8, rim: '#d58f4c', rimA: 0.85, core: 0.8, dark: '#0b0508', ...o });
        cl([[-14, 20, 1], [-36, 34], [-43, 84], [-40, 150], [-46, 196, 1], [-28, 202, 1], [-22, 140], [-16, 70]], { litA: 0.25, rim: null });
        cl([[-10, 4, 1], [6, 2, 1], [24, 14], [38, 34], [36, 90], [33, 150], [40, 226], [50, 290, 1], [30, 298], [6, 292, 1], [-16, 300], [-44, 288, 1], [-34, 210], [-32, 120], [-30, 44], [-22, 16]], { more: [
            { mass: [[-30, 60], [-8, 100], [-12, 200], [-30, 300], [-60, 300], [-50, 60]], blur: 7, color: '#0a0407', a: 0.8, spray: 0.3 },
            { mass: [[14, 160], [20, 220], [30, 300], [12, 300], [8, 220]], blur: 3, color: '#0a0407', a: 0.85 }, { mass: [[-4, 176], [0, 240], [0, 300], [-14, 300], [-10, 236]], blur: 3, color: '#0a0407', a: 0.7 }] });
        cl([[20, 22, 1], [38, 32], [46, 78], [44, 136], [50, 184, 1], [34, 190, 1], [28, 140], [24, 80]], { w: 7, more: [{ mass: [[24, 92], [40, 100], [46, 96], [36, 112]], blur: 2, color: '#0a0407', a: 0.8 }] });
        cl([[33, 176, 1], [51, 171, 1], [53, 186, 1], [34, 192, 1]], { w: 4, fill: '#221720' });
        cl([[-14, 8, 1], [-2, 0], [8, 2, 1], [24, 12, 1], [30, 34, 1], [16, 28], [2, 46, 1], [-14, 26], [-26, 34, 1], [-24, 16]], { fill: '#221720', w: 5 });
        for (const v of [66, 100, 134]) { dot(g, 4 + v * 0.02, v, 2.2, 2.4, 0, '#8a5520'); dot(g, 4.8 + v * 0.02, v - 0.6, 0.9, 0.9, 0, '#ffd58c'); }
        g.restore();
    }
    // her cap, hung by its strap: the design is keeper.js's, lit by the room
    function cap(g) {
        const [x, y] = HOOKS.cap; g.save(); g.translate(x - 7, y + 5); g.scale(FU, FU);
        g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-110, 94], [-80, 50], [60, 54], [100, 114], [130, 204], [60, 244], [-60, 244], [-110, 184]], { fill: '#24100599', grain: 0, soft: 16 }); g.restore();
        rod(g, [[-46, 116], [-38, 58], [-22, 14], [-8, -2], [8, 12], [34, 56], [58, 104]], 6, '#2a1208', '#c07a38', 0.9);
        g.rotate(0.16); g.translate(16, 384);
        const f = (pts, fill, layers) => form(g, pts, { fill, grain: 0.16, dot: 0.8, layers }), rim = { edge: [3, 1], blur: 0.8, color: '#ffc27c', a: 0.85 };
        f([[-8, -208, 1], [34, -224], [70, -225, 1], [110, -198], [105, -187, 1], [62, -199], [24, -200]], '#100a0e', [{ edge: [0, -9], blur: 4, color: '#7a4a2a', a: 0.8 }, { edge: [2, 3], blur: 1, color: '#e09a54', a: 0.9 }]);
        f([[-66, -220, 1], [-84, -266], [-101, -304, 1], [-18, -330], [65, -322, 1], [66, -270], [68, -222, 1], [30, -206], [-30, -205]], '#2b3350', [
            { mass: [[-120, -340], [-30, -340], [-30, -260], [-14, -190], [-90, -190]], blur: 20, color: '#121426', a: 0.9, spray: 0.4 }, { mass: [[34, -330], [80, -330], [80, -210], [46, -210], [52, -270]], blur: 12, color: '#a8745a', a: 0.95, spray: 0.5 }, rim]);
        f([[-66, -220, 1], [-30, -205], [30, -206], [68, -222, 1], [67, -247, 1], [30, -231], [-32, -230], [-76, -245, 1]], '#8a2020', [{ mass: [[-90, -260], [-20, -250], [-10, -190], [-90, -200]], blur: 10, color: '#3b0b10', a: 1 }, { mass: [[36, -260], [80, -260], [80, -200], [44, -200]], blur: 8, color: '#e8582c', a: 1 }, rim]);
        f(ell(-18, -313, 83, 15, -0.11, 14), '#3a4568', [{ edge: [0, -6], blur: 3, color: '#6f6a78', a: 0.8, spray: 0.5 }, { mass: [[30, -340], [80, -340], [80, -300], [34, -304]], blur: 9, color: '#d99a66', a: 0.85 }, { edge: [0, 3], blur: 1, color: '#141628', a: 0.8 }]);
        f(ell(24, -272, 17, 19, -0.05, 10), '#c98a2c', [{ mass: [[30, -300], [50, -300], [50, -250], [30, -250]], blur: 3, color: '#ffe9b0', a: 1 }, { edge: [-5, 2], blur: 2.4, color: '#5a3418', a: 0.8 }]);
        g.strokeStyle = '#6b431a'; g.lineWidth = 2; g.beginPath(); g.arc(24, -272, 7.5, 0, 7); g.stroke(); for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(24, -272); g.lineTo(24 + 7.5 * Math.cos(i * 1.57 + 0.4), -272 + 7.5 * Math.sin(i * 1.57 + 0.4)); g.stroke(); }
        g.restore();
    }
    // her hand lamp, always burning: the same metal (Lamp). lit 0 is the flame turned right down, an amber point in a dark glass; 1 is Lamp
    // as everybody else draws it; between them the flame grows. turn: how far the brass wheel of the wick has gone round, radians.
    // Origin: the top of the bail, figure units
    function handLamp(g, lit = 0, k = 1, turn = 0) {
        if (lit >= 1) Lamp.draw(g, k);
        else {
            const m = g.getTransform(), sc = Math.max(0.25, Math.round(Math.hypot(m.a, m.b) * 100) / 100), box = { x: -60, y: -8, w: 120, h: 200 }, part = (key, fn) => Motion.sprite('rooms:lamp' + key, box, sc, fn), a = g.globalAlpha;
            // a piece of Lamp by itself: painting the lamp fills its cache, then the canvas is wiped and gets that piece alone
            const piece = (n, dark = 0) => part(n + dark, (c) => {
                Lamp.draw(c, 1); const s = Motion.sprite('train2:lamp' + n, box, sc, () => {}).canvas, W = s.width, H = s.height, q = P.scratch('lamppiece', W, H); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height);
                q.drawImage(s, 0, 0); if (dark) { q.globalCompositeOperation = 'source-atop'; q.fillStyle = '#1a0a04'; q.globalAlpha = dark; q.fillRect(0, 0, W, H); } c.drawImage(q.canvas, 0, 0, W, H, 0, 0, W, H); c.restore();
            });
            part('glass', (c) => {
                for (const s of [-1, 1]) rod(c, [[s * 26, 88], [s * 39, 94], [s * 41.5, 120], [s * 40, 146], [s * 31, 156]], 6, '#1c0d07', '#a8662e', s < 0 ? 0.4 : 0.9);
                form(c, [[-20, 90, 1], [-31, 108], [-32, 126], [-25, 154, 1], [27, 153, 1], [33, 125], [31, 107], [21, 89, 1]], { fill: '#2a1409ee', grain: 0.1, layers: [{ edge: [8, 0], blur: 4, color: '#a8662e', a: 0.7 }, { edge: [-6, 0], blur: 4, color: '#0b0402', a: 0.8 }, { mass: [[14, 98], [21, 104], [23, 128], [18, 142], [15, 120]], blur: 1.2, color: '#f6c078', a: 0.85 }, { mass: [[-24, 106], [-20, 100], [-19, 116], [-23, 130]], blur: 1, color: '#3f7fae', a: 0.55 }, { edge: [0.9, 0], blur: 0.25, color: '#ffd596', a: 0.8 }] });
                line(c, [[0, 146], [0.6, 137], [-0.6, 131]], 2.6, '#0b0402', 1);
            }).draw(g);
            const back = piece('back'), flame = piece('flame'), dull = piece('front', 0.42), front = piece('front'), up = Math.sqrt(lit);
            if (lit > 0) { g.globalAlpha = a * lit; back.draw(g); g.globalAlpha = a; }
            P.glow(g, 0, 134 - 8 * up, 21 + 20 * up, '#ff9a34', (0.62 - 0.3 * lit) * k);                 // what a small flame does to its own glass
            if (lit > 0) { g.save(); g.translate(0, 143); g.scale(0.5 + 0.5 * up, (0.34 + 0.66 * up) * (0.4 + 0.6 * k)); g.translate(0, -143); flame.draw(g); g.restore(); }
            else part('low', (c) => form(c, [[0.6, 122, 1], [3.6, 129], [4.6, 135], [2.6, 141], [-2.6, 141], [-4.6, 135], [-3, 129]], { fill: '#ff9a2a', grain: 0, layers: [{ mass: [[0.4, 128], [2.2, 133], [1.8, 138], [-1.8, 138], [-2.2, 133]], blur: 1, color: '#ffd888' }] })).draw(g);
            dull.draw(g); if (lit > 0) { g.globalAlpha = a * lit; front.draw(g); g.globalAlpha = a; P.glow(g, 0, 122, 46, '#ffe6a6', 0.55 * k * lit); }
        }
        // the wheel of the wick, at the lamp's left: brass, milled; the notches go round with it
        form(g, ell(-48, 157, 6, 10.5), { fill: '#8a5524', grain: 0, layers: [{ edge: [-2.4, -1.5], blur: 1, color: '#e9ad58', a: 0.95 }, { edge: [2, 2], blur: 1.2, color: '#2a1408', a: 0.7 }, { edge: [-0.7, -0.6], blur: 0.2, color: '#ffe2a4', a: 1 }] });
        for (let i = 0; i < 9; i++) { const q = ((i / 9) * Math.PI + turn) % Math.PI, y = 157 - 9.6 * Math.cos(q), w = 5.2 * Math.sin(q); if (w > 1) line(g, [[-48 - w, y - 0.3], [-48 + w * 0.7, y + 0.3]], 1.1, '#3a1d0a', 0.8, 0.2, 0.2); }
    }
    const lampOnHook = (g, lit = 0, k = 1) => { const [x, y] = HOOKS.lamp; g.save(); g.translate(x - 5.5, y + 5); g.scale(FU, FU); handLamp(g, lit, k); g.restore(); };
    const lampLow = (g, k = 1) => { const [x, y] = HOOKS.lamp; glow(g, x - 5.5, y + 5 + 133 * FU, 6, '#ffb454', 0.8 * k); glow(g, x - 5.5, y + 5 + 133 * FU, 34, '#ff9436', 0.16 * k); };
    const lampShadow = (g) => { const [x, y] = HOOKS.lamp; g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[x - 26, y + 12], [x - 8, y + 6], [x + 6, y + 34], [x + 8, y + 74], [x - 10, y + 84], [x - 28, y + 70]], { fill: '#24100599', grain: 0, soft: 6 }); g.restore(); };

    // --- the shelf: a tin, two books, a rolled flag, a cup and one photograph ------------------------
    function shelf(g) {
        const y = 226, S = (pts, f, o) => piece(g, pts, f, { l: [1, 0.3], w: 5, lit: '#8a4c1f', rim: '#dc9448', rimA: 0.8, core: 0.7, ...o });
        wash(g, [660, 210, 900, 300], [[704, 232, 1], [872, 228, 1], [860, 262], [714, 268]], INK, 0.85, 8, { mode: 'multiply' });
        g.save(); g.translate(10, 0);
        for (const x of [716, 838]) S([[x - 5, y + 6, 1], [x + 5, y + 6, 1], [x + 4, y + 22], [x - 2, y + 40, 1], [x - 6, y + 38, 1]], '#2a1206', { w: 3 });
        board(g, 'shelf', [[690, y + 9], [688, y - 1], [866, y - 5], [868, y + 6]], '#5a2f10', { s: -1, lt: '#d08a44', edge: 0.9, lines: 5, knots: 0, core: 0.8 });
        // tea tin
        S([[702, y - 2, 1], [701, y - 40, 1], [716, y - 44], [733, y - 41, 1], [733, y - 3, 1]], '#4a1a12', { more: [{ mass: [[700, y - 30, 1], [734, y - 31, 1], [734, y - 14, 1], [700, y - 12, 1]], color: '#7a4a1c', a: 0.9 }, { mass: ell(718, y - 22, 6, 6), color: '#2a0f08', a: 0.9 }] });
        S([[699, y - 40, 1], [700, y - 47], [716, y - 51], [733, y - 48], [735, y - 41, 1], [717, y - 38]], '#5e2417', { w: 4 });
        // books that lean on it
        S([[738, y - 3, 1], [736, y - 44, 1], [746, y - 46, 1], [749, y - 4, 1]], '#2b2430', { w: 3, more: [{ mass: [[735, y - 38, 1], [750, y - 39, 1], [750, y - 36, 1], [735, y - 35, 1]], color: '#a8642c', a: 0.8 }] }); S([[751, y - 4, 1], [758, y - 39, 1], [768, y - 37, 1], [762, y - 4, 1]], '#4a220c', { w: 3 });
        // the photograph, in a frame too big for it: a tall cap, and somebody small beside it
        S([[776, y - 5, 1], [774, y - 54, 1], [812, y - 57, 1], [815, y - 6, 1]], '#3a1a09', { w: 5 }); form(g, [[782, y - 11, 1], [780, y - 48, 1], [806, y - 50, 1], [808, y - 12, 1]], { fill: '#a87440', grain: 0.2, layers: [{ mass: [[778, y - 52, 1], [800, y - 52, 1], [782, y - 10, 1], [776, y - 10, 1]], blur: 7, color: '#5a300f', a: 0.8 },
            { paint: (c) => { c.fillStyle = '#3a1a09'; c.fill(P.shape([[785, y - 12, 1], [786, y - 25], [791, y - 29], [796, y - 25], [797, y - 12, 1]])); dot(c, 791, y - 33, 3.6, 4.4); c.fill(P.shape([[796, y - 12, 1], [797, y - 20], [800, y - 22], [804, y - 19], [804, y - 12, 1]])); dot(c, 800.4, y - 25, 2.7, 3.1); c.fill(P.shape([[787, y - 36, 1], [787, y - 41, 1], [796, y - 41.5, 1], [795.5, y - 36.5, 1]])); }, a: 0.85 }] });
        rod(g, [[841, y - 21], [849, y - 22], [852, y - 15], [848, y - 9], [840, y - 9]], 2.6, '#5a300f', '#e8a858', 0.8);
        S([[824, y - 25, 1], [825, y - 14], [828, y - 5, 1], [834, y - 4], [840, y - 5.4, 1], [843, y - 15], [844, y - 26, 1], [834, y - 24]], '#8a5a30', { w: 5, lit: '#d99a54', more: [{ mass: [[823, y - 20], [834, y - 18.4], [845, y - 21], [845, y - 19], [834, y - 16.4], [823, y - 18]], color: '#3a1a09', a: 0.7 }] }); form(g, ell(834, y - 25.4, 10, 2.3, -0.05), { fill: '#2a1206', grain: 0, layers: [{ edge: [0, 0.8], blur: 0.2, color: '#ffd596', a: 0.9 }] });
        g.restore();
    }

    // --- the window and what it gives on ------------------------------------------------------------
    const sc = (x) => 1 + 0.747 * (x - 1046) / 434, onR = (x, k) => [x, HZ + sc(x) * k];                       // the oblique wall: a line at height k
    const win = (u, v) => onR(lerp(1112, 1392, u), lerp(-98, 134, v)), quad = (u0, v0, u1, v1) => [win(u0, v0), win(u1, v0), win(u1, v1), win(u0, v1)];
    const PANES = [quad(0.02, 0.02, 0.475, 0.37), quad(0.525, 0.02, 0.98, 0.37), quad(0.02, 0.42, 0.475, 0.985), quad(0.525, 0.42, 0.98, 0.985)];
    function view(g) {
        const O = quad(0, 0, 1, 1); g.save(); poly(g, O); g.clip();
        form(g, [[1090, 130, 1], [1410, 130, 1], [1410, 530, 1], [1090, 530, 1]], { fill: '#1d5687', grain: 0.16, dot: 0.8, layers: [{ grad: [0, 140, 0, 420, [[0, '#123c66'], [0.55, '#1f5f92'], [1, '#2f7fae']]] }, { mass: [[1180, 420], [1220, 250], [1300, 210], [1370, 300], [1400, 430]], blur: 40, color: '#4d9fc6', a: 0.55 }] });
        const T = Wood.parts.trunk;
        for (const [x, w, y, l] of [[1128, 9, 402, 6], [1150, 5, 398, -8], [1262, 6, 396, 5], [1322, 10, 400, -9], [1352, 6, 398, 7]]) T(g, 'hv' + x, { x, w, y, lean: l, bend: 4, top: 130, col: '#24699a', fade: ['#3684b2', 0.55, 0.8], taper: 0.85, barkA: 0 });
        T(g, 'hv1', { x: 1382, w: 24, y: 424, lean: -10, bend: 5, top: 120, col: '#15426a', lit: '#4f9fc8', side: -1, litW: 0.14, frost: ['#4b9ac4', 90, 0.1], fk: 0.5, bark: '#0e2f4d' });
        form(g, [[1090, 402, 1], [1160, 396], [1240, 392], [1310, 398], [1410, 390, 1], [1410, 540, 1], [1090, 540, 1]], { fill: '#2b77a9', grain: 0.26, dot: 0.9, layers: [{ grad: [0, 396, 0, 520, [[0, '#3a8cba'], [1, '#1f6293']]] }, { edge: [0, -4], blur: 2, color: '#74bdd6', a: 0.7, spray: 0.7 }, { mass: [[1210, 398], [1240, 396], [1290, 470], [1340, 540], [1200, 540], [1206, 450]], blur: 12, color: '#56add4', a: 0.6, spray: 0.5 }] });
        // the rails, empty: two grooves that come out of the wood
        const rail = (q, v) => [lerp(1227 + q * 2.4, 1246 + q * 54, v), lerp(397, 540, v)], rd = [0, 0.05, 0.12, 0.22, 0.36, 0.56, 0.8, 1];
        for (let i = 0; i < 9; i++) { const v = (i / 9) ** 1.8 * 0.98 + 0.03, a = rail(-1.25, v), b = rail(1.25, v); line(g, [a, [lerp(a[0], b[0], 0.5), a[1] + 1.2 * v], b], 1 + 8 * v, i % 2 ? '#1c5a8a' : '#1a5280', 0.7, 0.5, 0.1); line(g, [[a[0], a[1] - 2 - 3 * v], [lerp(a[0], b[0], 0.5), a[1] - 2.6 - 4 * v], [b[0], b[1] - 2 - 3 * v]], 0.6 + 2.6 * v, '#7cc4de', 0.6, 0.5, 0); }
        for (const q of [-1, 1]) { const L = rd.map((v) => { const p = rail(q, v); return [p[0] - 0.5 - 5.5 * v, p[1]]; }), K = rd.map((v) => { const p = rail(q, v); return [p[0] + 0.5 + 5 * v, p[1]]; }); form(g, [...L, ...K.reverse()].map((p) => [...p, 1]), { fill: '#0e3558', grain: 0.12, layers: [{ edge: [1.6, 0], blur: 0.6, color: '#bfe6f2', a: 0.95 }] }); }
        // the barrier, up: nothing to stop
        const A = [1346, 452], B = [1292, 164], n = [-0.983, 0.184], w = (v) => lerp(4.6, 2.4, v), at = (v, s) => [lerp(A[0], B[0], v) + n[0] * w(v) * s, lerp(A[1], B[1], v) + n[1] * w(v) * s];
        form(g, [[1337, 480, 1], [1339, 430, 1], [1353, 428, 1], [1356, 480, 1]], { fill: '#0d2c49', grain: 0.2, layers: [{ edge: [3, 0], blur: 1, color: '#4f9fc8', a: 0.8 }] });
        form(g, [[...at(0, 1), 1], [...at(1, 1), 1], [...at(1, -1), 1], [...at(0, -1), 1]], { fill: '#9cc7da', grain: 0.16, box: [1270, 140, 1370, 470], layers: [{ paint: (c) => { c.fillStyle = '#8a2233'; for (let i = 0; i < 6; i++) { const a = 0.08 + i * 0.16; poly(c, [at(a, 1.3), at(a + 0.08, 1.3), at(a + 0.09, -1.3), at(a + 0.01, -1.3)]); c.fill(); } } }, { edge: [-1.6, 0], blur: 0.6, color: '#0f3151', a: 0.6 }] });
        line(g, [at(0.02, -1.2), at(0.5, -1.3), at(0.98, -1.2)], 2, '#dff2f8', 0.9, 0.5, 0.2);
        form(g, [[1314, 486, 1], [1328, 470], [1344, 465], [1364, 470], [1378, 486, 1]], { fill: '#3a8cba', grain: 0.2, layers: [{ edge: [0, -3], blur: 1.4, color: '#9ed6e8', a: 0.8, spray: 0.5 }] });
        form(g, ell(1346, 426, 11, 6, -0.1), { fill: '#4a9cc6', grain: 0.2, layers: [{ edge: [0, -2.4], blur: 1, color: '#d5eef5', a: 0.9 }] });
        g.restore();
    }
    // the snow that streams past, cut by the panes
    const FL = (() => { const r = Motion.rng('hutsnow'); return Array.from({ length: 260 }, () => ({ x: r(), y: r(), d: r() ** 1.5, p: r() * TAU })); })();
    function snow(g, t, wind = 1) {
        g.save(); const c = new Path2D(); for (const q of PANES) { q.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); } g.clip(c);
        for (const f of FL) { const x = 1395 - ((f.x * 300 + (90 + 260 * f.d) * wind * t) % 300), y = 140 + ((f.y * 400 + (50 + 150 * f.d) * t + 6 * Math.sin(t * 2 + f.p)) % 400); g.globalAlpha = 0.45 + 0.5 * f.d; g.fillStyle = f.d > 0.6 ? '#dff1f9' : '#9fd0e8'; g.beginPath(); g.ellipse(x, y, (0.7 + 1.1 * f.d) * (1 + 1.8 * wind * f.d), 0.55 + 0.6 * f.d, -0.42, 0, TAU); g.fill(); }
        g.restore();
    }
    function windowFrame(g) {
        const Wd = (seed, q, o) => board(g, seed, q, o?.fill ?? '#6b3a15', { lt: '#e09a50', edge: 0.8, core: 0.6, knots: 0, lines: 4, ...o }), C = (a) => a.map((p) => [p[0], p[1], 1]);
        // depth of the opening: the reveal, cold from outside
        form(g, C([win(0, 0), win(0, 1), [win(0, 1)[0] + 9, win(0, 1)[1] - 6], [win(0, 0)[0] + 9, win(0, 0)[1] + 8]]), { fill: '#12263a', grain: 0.12 });
        form(g, C([win(0, 0), win(1, 0), [win(1, 0)[0], win(1, 0)[1] + 10], [win(0, 0)[0], win(0, 0)[1] + 8]]), { fill: '#0f1c2b', grain: 0.12 });
        // muntins: dark towards us, a thread of blue on the edge that sees the night
        const bar = (a, b, w0, w1) => { const v = Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]); const q = v ? [[a[0] - w0, a[1], 1], [a[0] + w0, a[1], 1], [b[0] + w1, b[1], 1], [b[0] - w1, b[1], 1]] : [[a[0], a[1] - w0, 1], [b[0], b[1] - w1, 1], [b[0], b[1] + w1, 1], [a[0], a[1] + w0, 1]]; form(g, q, { fill: '#43220d', grain: 0.18, layers: [{ edge: v ? [-3, 0] : [0, 2.4], blur: 0.8, color: '#a8642c', a: 0.8 }, { edge: v ? [1.4, 0] : [0, -1.2], blur: 0.3, color: '#5fa9d0', a: 0.85 }] }); };
        bar(win(0, 0.395), win(1, 0.395), 4.4, 6.4); bar(win(0.5, 0), win(0.5, 1), 5.4, 6);
        // frost in the corners, snow lying against the glass
        for (const q of PANES) for (const [p, sx, sy, k] of [[q[3], 1, -1, 1], [q[2], -1, -1, 0.85]]) P.spray(g, 'fr' + p, [p[0] + (sx < 0 ? -46 : 0), p[1] + (sy < 0 ? -40 : 0), 46, 40], 1500, '#bfe4f2', (x, y) => Math.max(0, 0.75 * k - Math.hypot((x - p[0]) / 44, (y - p[1]) / 38)), 0.3, 0.8, 0.6);
        for (const q of PANES.slice(2)) { const [, , c, d] = q, m = (t, h) => [lerp(d[0], c[0], t), lerp(d[1], c[1], t) - h]; form(g, [[...m(0, -2), 1], m(0, 15), m(0.18, 13), m(0.4, 6), m(0.66, 8), m(0.86, 14), m(1, 20), [...m(1, -2), 1]], { fill: '#4b9ac4', grain: 0.22, layers: [{ edge: [0, -3], blur: 1.2, color: '#d2ecf5', a: 0.85, spray: 0.4 }, { edge: [0, 5], blur: 3, color: '#1f5f8e', a: 0.6 }] }); }
        // the casing, four boards nailed by somebody in a hurry
        const V = (u, v, du, dv) => { const p = win(u, v); return [p[0] + du, p[1] + dv]; };
        Wd('wc1', [V(0, 0, -24, -26), V(0, 0, 2, -20), V(0, 1, 3, 10), V(0, 1, -22, 8)], { fill: '#8a5122', nails: [0.04, 0.95], more: [{ edge: [2, 0], blur: 0.4, color: '#3f7fae', a: 0.7 }] });
        Wd('wc2', [V(1, 0, -3, -14), V(1, 0, 25, -22), V(1, 1, 27, 16), V(1, 1, -2, 12)], { fill: '#4a260d', s: -1, nails: [0.04, 0.95], more: [{ edge: [-2, 0], blur: 0.4, color: '#7fc0e0', a: 0.8 }] });
        Wd('wc3', [V(0, 0, -34, 2), V(0, 0, -32, -24), V(1, 0, 34, -34), V(1, 0, 36, 3)], { fill: '#5e3212', s: -1, knots: 1, lines: 6 });
        // the sill, a thick board that has taken the sun and the soup of twenty years
        form(g, C([V(0, 1, -34, 3), V(1, 1, 38, 2), V(1, 1, 46, 14), V(0, 1, -40, 14)]), { fill: '#a86c36', grain: 0.22, layers: [{ mass: [V(0, 1, -40, 0), V(0.5, 1, 0, 0), V(0.4, 1, 0, 16), V(0, 1, -40, 20)], blur: 14, color: '#e8ab58', a: 0.8, spray: 0.4 }, { edge: [0, -2], blur: 0.8, color: '#6fb2d6', a: 0.55 }] });
        Wd('sill', [V(0, 1, -40, 29), V(0, 1, -40, 13), V(1, 1, 46, 13), V(1, 1, 45, 33)], { fill: '#6b3a15', s: -1, knots: 1, lines: 6 });
    }
    // Christmas, such as it is: one twig of fir in a bottle, one red bead
    function twig(g) {
        const [x, y] = win(0.17, 1), Y = y + 9; g.save(); g.translate(x, Y);
        g.save(); g.globalCompositeOperation = 'multiply'; form(g, [[-6, 0], [10, -3], [44, 0], [40, 6], [4, 6]], { fill: '#4a2008aa', grain: 0, soft: 2 }); g.restore();
        const T = (a, b, c, n, s) => { const at = (t) => [0, 1].map((j) => (1 - t) ** 2 * a[j] + 2 * t * (1 - t) * b[j] + t * t * c[j]), r = Motion.rng('tw' + n + a[0]); line(g, [a, at(0.35), at(0.7), c], 2.6, '#1a1408', 1, 0.1, 0.3); for (let i = 0; i < n; i++) for (const d of [-1, 1]) { const t = 0.14 + 0.84 * i / n, p = at(t), q = at(Math.min(1, t + 0.05)), th = Math.atan2(q[1] - p[1], q[0] - p[0]) + d * (0.75 + 0.25 * r()), l = s * (1.1 - 0.5 * t) * (0.8 + 0.4 * r()); line(g, [p, [p[0] + Math.cos(th) * l * 0.55, p[1] + Math.sin(th) * l * 0.55 + 0.6], [p[0] + Math.cos(th) * l, p[1] + Math.sin(th) * l + 1.6]], 1.7, d < 0 ? '#33401c' : '#141a0d', 1, 0.2, 0.2); } };
        T([0, -58], [6, -104], [34, -128], 17, 15); T([4, -84], [-6, -108], [-22, -112], 9, 11); T([12, -106], [34, -108], [48, -92], 10, 11);
        // the bead hangs from the tip and pulls it down
        line(g, [[46, -93], [46.5, -84], [46, -78]], 0.9, '#d9a060', 0.9); form(g, ell(46, -73, 5.6, 5.8), { fill: '#9c1f1c', grain: 0.08, layers: [{ edge: [2, -1.5], blur: 1, color: '#4a0a0c', a: 0.8 }, { edge: [-2.4, 0], blur: 1.2, color: '#f0683a', a: 0.9 }, { mass: ell(43.6, -75, 1.2, 1.6), color: '#ffe3b8' }] });
        form(g, [[-13, 0, 1], [-14, -30], [-11, -40], [-5, -48], [-4.6, -62, 1], [5, -62, 1], [5, -48], [11, -40], [14, -30], [13, 0, 1], [0, 2]], { fill: '#1f3a3c', grain: 0.12, layers: [{ mass: [[-20, -26, 1], [20, -27, 1], [20, 6, 1], [-20, 6, 1]], color: '#122326', a: 0.85 }, { edge: [-5, 0], blur: 2, color: '#e0a052', a: 0.75 }, { edge: [4, 0], blur: 2, color: '#3f8fbd', a: 0.75 }, { mass: [[-10, -34], [-7.5, -38], [-7, -18], [-9.6, -8]], blur: 0.6, color: '#fff0c4', a: 0.9 }, { edge: [0, -1.4], blur: 0.4, color: '#a5d9ee', a: 0.6 }] });
        g.restore();
    }

    // --- iron ------------------------------------------------------------------------------------
    const iron = (g, pts, o = {}) => piece(g, pts, o.fill ?? '#1a0c07', { l: [1, -0.25], w: 8, lit: '#6d3a18', litA: 0.8, rim: '#e09a50', rimA: 0.85, core: 0.8, dark: '#080301', ...o });
    function stove(g) {
        wash(g, [120, 480, 420, 760], [[170, 560], [330, 560], [356, 700], [330, 760], [150, 760]], INK, 0.7, 20, { mode: 'multiply' });
        // the pipe: up, a kink somebody made on a bad day, and up
        iron(g, [[212, 548, 1], [210, 470], [211, 398, 1], [246, 390, 1], [246, 470], [248, 548, 1]], { w: 7 }); iron(g, [[208, 402, 1], [168, 344, 1], [198, 322, 1], [248, 388, 1], [247, 400, 1]], { w: 7, l: [0.8, -0.8] }); iron(g, [[166, 346, 1], [161, 200], [158, 60], [154, -60, 1], [188, -60, 1], [190, 60], [193, 200], [200, 326, 1]], { w: 7, core: 0.9 });
        for (const [a, b, h] of [[[206, 404], [250, 396], 9], [[164, 344], [201, 326], 8], [[207, 500], [250, 498], 7], [[158, 210], [197, 206], 7]]) iron(g, [[a[0], a[1] - h / 2, 1], [b[0], b[1] - h / 2, 1], [b[0] + 1, b[1] + h / 2, 1], [a[0] - 1, a[1] + h / 2, 1]], { w: 4, fill: '#251109', l: [1, -0.4] });
        // legs, belly, collars
        for (const [x, s] of [[186, -1], [312, 1]]) iron(g, [[x - 10, 764, 1], [x + 12, 764, 1], [x + 10 + s * 6, 784], [x + 7 + s * 14, 806, 1], [x - 6 + s * 16, 808, 1], [x - 4 + s * 4, 786]], { w: 4 });
        iron(g, [[184, 770, 1], [168, 716], [166, 672], [178, 626], [194, 590, 1], [316, 588, 1], [332, 624], [342, 672], [338, 718], [322, 768, 1], [254, 776]], { w: 14, more: [{ mass: [[166, 640], [196, 600], [210, 620], [196, 680], [206, 770], [170, 770]], blur: 12, color: '#060201', a: 0.8 }, { paint: (c) => { for (const x of [186, 214, 312]) line(c, [[x + 6, 596], [x - (254 - x) * 0.14, 676], [x + 4, 764]], 2.4, '#060201', 0.8, 0.5, 0.4); } }] });
        iron(g, [[174, 764, 1], [334, 760, 1], [338, 772], [330, 780, 1], [178, 784, 1], [170, 776]], { w: 5, fill: '#251109' });
        iron(g, [[182, 596, 1], [186, 584], [256, 588], [322, 582], [328, 594, 1], [256, 602]], { w: 4, fill: '#251109' });
        iron(g, [[196, 588, 1], [194, 560, 1], [318, 556, 1], [316, 586, 1], [256, 590]], { w: 7 });
        iron(g, [[176, 562, 1], [172, 552], [182, 545, 1], [326, 540, 1], [338, 547], [332, 558, 1], [256, 566]], { w: 4, fill: '#30170b', l: [0.7, -1] });
        // the door: an arch with four slits, its hinges, a latch worn bright
        iron(g, [[222, 742, 1], [218, 676], [226, 648], [262, 636], [300, 644], [310, 672], [308, 738, 1], [264, 746]], { w: 6, fill: '#2a130a' });
        for (const y of [672, 716]) iron(g, [[212, y - 4, 1], [232, y - 5, 1], [232, y + 4, 1], [212, y + 5, 1]], { w: 3 });
        rod(g, [[300, 700], [316, 697], [320, 704]], 5, '#3a1a0c', '#ffca80', 1);
        // the kettle, dented, always on
        iron(g, [[204, 548, 1], [196, 530], [200, 512], [216, 502], [248, 500], [264, 510], [270, 528], [264, 546, 1], [234, 551]], { w: 8, fill: '#26120a', more: [{ mass: [[244, 512], [256, 512], [260, 526], [252, 532]], blur: 3, color: '#f0b060', a: 0.7 }] });
        iron(g, [[262, 534, 1], [276, 524], [282, 508, 1], [291, 505, 1], [290, 522], [272, 544, 1]], { w: 4, fill: '#26120a' }); iron(g, [[214, 504, 1], [218, 496], [234, 492], [248, 496], [252, 503, 1]], { w: 3, fill: '#301709' }); dot(g, 233, 490, 4, 3.6, 0, '#1a0c07'); dot(g, 234.4, 489, 1.4, 1.2, 0, HOT);
        rod(g, [[206, 508], [204, 478], [232, 462], [262, 476], [262, 506]], 3.4, '#1a0c07', '#e09a50', 0.9);
        // coal box and shovel, in the dark beside it
        iron(g, [[342, 800, 1], [334, 752, 1], [400, 748, 1], [396, 798, 1]], { w: 6, fill: '#1c0d06', litA: 0.5 }); form(g, [[334, 752, 1], [346, 742], [360, 746], [372, 736], [388, 742], [400, 749, 1], [366, 758]], { fill: '#0c0503', grain: 0.2, layers: [{ edge: [2, -3], blur: 1, color: '#a8642c', a: 0.8, spray: 0.4 }] }); rod(g, [[388, 760], [402, 700], [412, 654]], 4, '#2a1208', '#c98544', 0.8);
    }
    // the fire behind the slits: k breathes
    function fire(g, k = 1) {
        g.save(); const s = [[232, 662, 728], [250, 654, 732], [268, 652, 732], [286, 656, 730]];
        for (const [x, a, b] of s) form(g, [[x - 4, a + 6, 1], [x, a], [x + 5, a + 5, 1], [x + 5, b, 1], [x - 4, b, 1]], { fill: '#ff8a2a', grain: 0.06, layers: [{ grad: [0, a, 0, b, [[0, '#b8400e'], [0.45, '#ff9a34'], [1, '#ffe08a']]] }, { edge: [-1.4, 0], blur: 0.6, color: '#8a2a08', a: 0.8 }] });
        form(g, [[232, 764, 1], [300, 761, 1], [300, 764, 1], [232, 767, 1]], { fill: '#e8681c', grain: 0 });
        glow(g, 262, 696, 130, '#ff7a26', 0.5 * k); glow(g, 262, 700, 58, '#ffc46a', 0.4 * k); glow(g, 270, 826, 190, '#ff6a1e', 0.42 * k, 0.24); g.restore();
    }
    // the lever that works the barrier: cast stand, quadrant, a long handle worn to the metal, the cable that goes out
    function lever(g) {
        iron(g, [[1344, 846, 1], [1340, 832], [1364, 822, 1], [1430, 826, 1], [1452, 838], [1446, 852, 1], [1392, 858]], { l: [-1, -0.5], w: 5 });
        iron(g, [[1372, 830, 1], [1380, 760], [1376, 706, 1], [1412, 702, 1], [1414, 764], [1426, 830, 1]], { l: [-1, -0.2], w: 8, more: [{ mass: ell(1397, 768, 7, 22), color: '#050201', a: 0.9 }] });
        iron(g, [[1346, 706, 1], [1352, 676], [1374, 654], [1402, 648], [1428, 660], [1442, 690, 1], [1430, 694, 1], [1416, 676], [1398, 668], [1378, 674], [1364, 690], [1360, 708, 1]], { l: [-0.7, -1], w: 5 });
        for (let i = 0; i < 6; i++) { const a = Math.PI * (1.12 + 0.13 * i), p = [1396 + 41 * Math.cos(a), 700 + 43 * Math.sin(a)]; dot(g, ...p, 2.6, 2.6, 0, '#070201'); }
        iron(g, [[1390, 712, 1], [1366, 610], [1348, 520, 1], [1358, 517, 1], [1380, 606], [1404, 708, 1]], { l: [-1, 0], w: 4, fill: '#2a130a' }); iron(g, [[1346, 524, 1], [1338, 486], [1341, 470], [1350, 467], [1356, 482], [1361, 520, 1]], { l: [-1, -0.2], w: 4, fill: '#4a240f', lit: '#d08a44', rim: CREAM });
        rod(g, [[1366, 560], [1382, 606], [1392, 650]], 2.2, '#1a0c07', '#b06a30', 0.7, -1);
        iron(g, ell(1397, 708, 12, 12), { l: [-1, -0.6], w: 4, fill: '#30170b' }); dot(g, 1396, 707, 3.4, 3.4, 0, '#070201'); dot(g, 1394.6, 705.6, 1.4, 1.4, 0, HOT);
        rod(g, [[1408, 716], [1424, 728], [1456, 734]], 2.4, '#160903', '#8a5024', 0.7); iron(g, ell(1460, 734, 6, 9), { l: [-1, 0], w: 3 });
    }

    // --- the plate -------------------------------------------------------------------------------
    function back(g) {
        g.fillStyle = INK; g.fillRect(-120, -80, 1840, 1080);
        // ceiling boards run to the vanishing point
        const cx = [120, 214, 290, 372, 452, 540, 622, 706, 790, 880, 962, 1046, 1130, 1214];
        for (let i = 0; i < cx.length - 1; i++) board(g, 'hc' + i, [[cx[i], 134], [cx[i + 1], 134], out(cx[i + 1], 134, -80), out(cx[i], 134, -80)], mix(D0, D2, ss(420, 60, Math.abs((cx[i] + cx[i + 1]) / 2 - 930)) * 0.75), { edge: 0.15, lines: 5, knots: 0 });
        wash(g, [560, -80, 1360, 150], [[832, 112], [912, 96], [1022, 98], [1092, 114], [1032, 134], [892, 136]], '#c06a24', 0.6, 14);      // what escapes through the lamp's chimney
        // the left wall, nearly lost
        const lx = [246, 190, 128, 58, -30, -130]; for (let i = 0; i < 5; i++) { const x = lx[i], z = lx[i + 1], s = (q) => (VX - q) / (VX - 240); board(g, 'hl' + i, [[z, HZ - 166 * s(z)], [x, HZ - 166 * s(x)], [x, HZ + 416 * s(x)], [z, HZ + 416 * s(z)]], mix(D1, D0, i / 4), { edge: 0.2, lines: 5 }); }
        // the back wall, its light: the shade of the lamp cuts it with a slanting line
        g.save(); poly(g, [[238, 130], [1050, 130], [1050, 724], [238, 724]]); g.clip();
        backWall(g, (x, r) => mix(mix('#371808', '#4c260d', r), mix('#59290e', '#673213', r), ss(420, 900, x)), { x0: 200, x1: 1060 });
        const B = [200, 120, 1060, 730];
        wash(g, B, [[1080, 316], [980, 300], [880, 308], [760, 334], [640, 376], [540, 430], [452, 500], [404, 590], [420, 700], [560, 760], [1080, 760]], '#94481a', 0.62, 24, { spray: 0.35 });
        wash(g, B, [[1080, 340], [960, 330], [860, 350], [770, 392], [706, 452], [690, 540], [740, 620], [880, 640], [1080, 620]], '#a85a22', 0.46, 40, { spray: 0.3 });
        wash(g, B, [[200, 100], [1100, 100], [1100, 250], [900, 236], [700, 262], [520, 330], [400, 430], [330, 560], [200, 600]], '#2a1206', 0.62, 40, { mode: 'multiply', spray: 0.2 });
        g.restore();
        board(g, 'skirt', [[238, 724], [238, 700], [1048, 697], [1048, 721]], '#3a1b09', { s: -1, edge: 0.5, lines: 12, knots: 2, core: 0.5 });
        clockCase(g); card(g); hooks(g); shelf(g);
        // the wall with the window, turned towards us
        const rx = [1046, 1096, 1150, 1210, 1274, 1346, 1420, 1500, 1590, 1690];
        for (let i = 0; i < rx.length - 1; i++) { const a = rx[i], b = rx[i + 1], n = i / 8; board(g, 'hr' + i, [onR(a, -168), onR(b, -168), onR(b, 420), onR(a, 420)], mix('#7a4319', '#2a1206', ss(0, 0.75, n)), { s: -1, edge: 0.4, lines: 7, lt: mix('#d08a44', M1, n) }); }
        const RW = { on: [[...onR(1046, -168), 1], [...onR(1700, -168), 1], [...onR(1700, 420), 1], [...onR(1046, 420), 1]] };
        wash(g, [1040, -40, 1700, 900], [[1040, 330], [1100, 330], [1180, 420], [1300, 530], [1420, 640], [1430, 760], [1300, 780], [1040, 730]], '#a2591f', 0.42, 34, { spray: 0.35, ...RW });
        wash(g, [1040, -40, 1700, 900], [[1040, 60], [1700, -120], [1700, 330], [1420, 190], [1250, 150], [1040, 250]], '#1a0a03', 0.75, 40, { mode: 'multiply', ...RW });
        line(g, [[1047, 132], [1046, 420], [1047, 720]], 5, INK, 0.7, 0.5, 0.8);
        view(g); windowFrame(g);
        // floor
        const fx = [100, 190, 262, 340, 420, 498, 580, 660, 742, 824, 902, 984, 1062, 1140, 1230, 1330, 1440];
        g.fillStyle = INK; g.save(); poly(g, [[-120, 1000], [-120, HZ + 416 * 1.64], [238, 716], [1046, 716], onR(1700, 404), [1720, 1000]]); g.clip(); g.fillRect(-120, 700, 1840, 300);
        for (let i = 0; i < fx.length - 1; i++) { const m = (fx[i] + fx[i + 1]) / 2, l = ss(520, 80, Math.abs(m - 900)); board(g, 'hf' + i, [[fx[i], 716], [fx[i + 1], 716], out(fx[i + 1], 716, 990), out(fx[i], 716, 990)], mix('#2a1206', '#6b3a15', l), { edge: 0.35, s: m < 900 ? 1 : -1, lines: 9, lt: mix(M1, HOT, l) }); }
        g.restore();
        const sx = [1046, 1200, 1350, 1520, 1700]; for (let i = 0; i < 4; i++) { const a = sx[i], b = sx[i + 1]; board(g, 'hrs' + i, [onR(a, 406), onR(a, 384), onR(b, 384), onR(b, 406)], mix('#4a240c', '#1d0c03', i / 3), { s: -1, edge: 0.5, lines: 4 }); }
        const FB = [-120, 700, 1720, 1000];
        wash(g, FB, [[640, 760], [820, 730], [1080, 734], [1260, 776], [1330, 850], [1240, 940], [900, 960], [640, 920], [560, 840]], '#a85a22', 0.62, 40, { spray: 0.4 });
        wash(g, FB, [[-120, 700], [480, 720], [560, 800], [480, 1000], [-120, 1000]], '#1a0a03', 0.6, 50, { mode: 'multiply' });
        wash(g, [840, 700, 1360, 960], [[900, 800], [1240, 798], [1290, 850], [1250, 896], [880, 900], [850, 850]], '#1a0a03', 0.72, 18, { mode: 'multiply', spray: 0.4 });     // under the table
        stove(g);
    }
    // what stands before the window, and so before the snow
    const sill = (g) => { twig(g); lever(g); };

    // --- table, bowl, bread, chair -------------------------------------------------------------------
    function table(g, o = {}) {
        const W = (pts, o) => piece(g, pts, o?.fill ?? '#4a240c', { l: [-0.4, -1], w: 7, lit: '#9c5a26', rim: '#ffc878', rimA: 0.8, ...o });
        // legs, none of them like the others; a wedge under the short one
        W([[908, 612, 1], [930, 612, 1], [928, 700], [922, 806, 1], [908, 806, 1], [910, 700]], { fill: '#231005', lit: null, rim: null }); W([[1190, 612, 1], [1212, 612, 1], [1216, 700], [1214, 804, 1], [1200, 804, 1], [1196, 700]], { fill: '#231005', lit: null, rim: null });
        W([[868, 624, 1], [896, 624, 1], [894, 720], [884, 858, 1], [864, 858, 1], [866, 730]], { l: [1, 0], w: 6, fill: '#3a1a08' }); W([[1226, 622, 1], [1254, 620, 1], [1260, 720], [1266, 850, 1], [1246, 851, 1], [1236, 726]], { l: [-1, 0], w: 6, fill: '#3a1a08' });
        form(g, [[1240, 852, 1], [1268, 850, 1], [1276, 859, 1], [1238, 860, 1]], { fill: '#8a5122', grain: 0.2, layers: [{ edge: [0, -2], blur: 0.5, color: HOT, a: 0.8 }] });
        // apron with its drawer
        W([[876, 618, 1], [1246, 616, 1], [1240, 654], [1060, 660], [884, 656, 1]], { fill: '#331706', lit: '#6d3a18', litA: 0.5, first: [{ mass: [[870, 610, 1], [1250, 610, 1], [1250, 632], [870, 634]], blur: 5, color: INK, a: 0.9 }] });
        W([[1000, 632, 1], [1122, 630, 1], [1120, 653, 1], [1002, 656, 1]], { fill: '#42200a', w: 3, lit: '#7b4c26' }); dot(g, 1061, 643, 5, 5, 0, '#160903'); dot(g, 1059.6, 641, 2, 1.8, 0, HOT);
        // the top: three boards, scrubbed for years
        const T = (u, v) => [lerp(lerp(906, 1212, u), lerp(858, 1268, u), v), lerp(546, 612, v)];
        for (let i = 0; i < 3; i++) { const a = [0, 0.3, 0.64][i], b = [0.3, 0.64, 1][i]; board(g, 'ht' + i, [T(0, b), T(0, a), T(1, a), T(1, b)], ['#a4662f', '#b8763a', '#ad6c33'][i], { s: -1, dk: '#5a2c0c', lt: '#ffd28c', lines: 9, knots: i === 1 ? 2 : 1, core: 0.35, edge: 0.4, grainA: 0.6 }); }
        const TOP = { on: [[906, 546, 1], [1212, 546, 1], [1268, 612, 1], [858, 612, 1]] };
        wash(g, [850, 540, 1276, 616], [[900, 560], [980, 546], [1090, 552], [1120, 584], [1050, 610], [900, 612]], '#ffb454', 0.5, 22, { spray: 0.35, ...TOP });
        wash(g, [850, 540, 1276, 616], [[1150, 540], [1290, 540], [1290, 620], [1190, 620]], '#2a1006', 0.5, 24, { mode: 'multiply', ...TOP });
        W([[856, 611, 1], [1060, 613], [1270, 611, 1], [1271, 625], [1266, 628, 1], [1060, 630], [860, 629, 1], [855, 622]], { fill: '#6b3a15', w: 6, l: [-0.2, -1], lit: '#d08a44', more: [{ paint: (c) => { const r = Motion.rng('te'); for (let i = 0; i < 26; i++) { const x = 860 + 400 * r(), y = 615 + 12 * r(); line(c, [[x, y], [x + 14, y + 0.6], [x + 26 + 20 * r(), y]], 1.1, '#2a1006', 0.7); } line(c, [[958, 612], [957, 620], [960, 629]], 1.6, INK, 0.8); line(c, [[1236, 612], [1230, 618]], 3, INK, 0.7); } }] });
        // a heel of bread, its crumbs, the knife
        g.save(); g.translate(o.bread ?? 0, 0);
        shade(g, 1048, 594, 40, 7); form(g, [[1014, 592, 1], [1013, 574], [1024, 560], [1044, 556], [1062, 562, 1], [1068, 574], [1064, 592, 1], [1040, 597]], { fill: '#8f4e1c', grain: 0.2, layers: [{ edge: [-5, -6], blur: 3, color: '#ffbe6a', a: 0.8, spray: 0.5 }, { edge: [0, 7], blur: 3, color: '#4a1f08', a: 0.85, spray: 0.3 }, { paint: (c) => { for (const [x, y, l] of [[1022, 572, 12], [1030, 566, 14], [1040, 563, 12]]) line(c, [[x, y], [x + 4, y + l * 0.5], [x + 2, y + l]], 2.6, '#5e2c0c', 0.75); const r = Motion.rng('crumb'); for (let i = 0; i < 14; i++) dot(c, 1056 + 8 * r(), 564 + 26 * r(), 0.8 + 1.2 * r(), 0.8 + r(), 0, '#c08a4a'); } }] });
        form(g, [[1050, 560, 1], [1060, 561], [1069, 568], [1072, 580], [1069, 592, 1], [1054, 596, 1], [1049, 580]], { fill: '#ffd896', grain: 0.2, layers: [{ edge: [2.4, -1], blur: 0.4, color: '#9a5420', a: 1 }, { edge: [0, 6], blur: 3, color: '#b0703a', a: 0.8, spray: 0.3 }, { paint: (c) => { const r = Motion.rng('holes'); for (let i = 0; i < 22; i++) dot(c, 1053 + 14 * r(), 565 + 27 * r(), 0.6 + 1.2 * r(), 0.5 + 0.8 * r(), r(), '#c98a48'); } }] });
        { const r = Motion.rng('cr'); for (let i = 0; i < 17; i++) { const x = 1066 + 34 * r() ** 1.4, y = 588 + 12 * r(); dot(g, x + 1, y + 1, 1.5, 0.8, 0, '#4a1f08'); dot(g, x, y, 0.8 + r(), 0.7 + 0.6 * r(), 0, '#f0c488'); } }
        line(g, [[1096, 575], [1128, 572], [1156, 572]], 5, '#5a2c0c', 0.6, 0.5, 0.3); line(g, [[1094, 572], [1120, 567], [1146, 568]], 4.6, '#e8c088', 1, 0.5, 0.3); line(g, [[1146, 569], [1160, 569.5], [1176, 571]], 6, '#3a1a08', 1, 0.5, 0.7); line(g, [[1148, 567.4], [1160, 567.6], [1172, 569]], 1.4, HOT, 0.8);
        g.restore(); if (o.bowl !== false) soup(g, 958, 584, 1);
    }
    // the one bowl: brown glaze, a chip on its lip, broth with three discs of carrot. clean: nothing in it yet
    // part 'front': only its near half, for whatever is dipped in it; 'held': in a hand, with no shadow of its own
    function soup(g, x, y, k, clean, part) {
        if (!part) shade(g, x + 6 * k, y + 6 * k, 46 * k, 9 * k); g.save(); g.translate(x, y); g.scale(k, k); if (part === 'front') { g.beginPath(); g.moveTo(-50, -15.4); g.lineTo(-24, -14.4); g.lineTo(0, -14.8); g.lineTo(24, -14.2); g.lineTo(50, -16); g.lineTo(50, 20); g.lineTo(-50, 20); g.closePath(); g.clip(); }
        form(g, [[-38, -16, 1], [-35, -4], [-24, 6], [-13, 9, 1], [14, 9, 1], [25, 5], [35, -5], [38, -17, 1]], { fill: clean ? '#c08a50' : '#7a3d18', grain: 0.14, layers: [{ mass: [[-40, -8], [40, -10], [40, -6], [-40, -4]], blur: 0.8, color: clean ? '#7a2018' : '#e0b070', a: 0.7 }, { edge: [0, 8], blur: 4, color: clean ? '#5a2a10' : '#2a0f05', a: 0.9 }, { edge: [5, 0], blur: 2, color: '#ffb866', a: 0.8, spray: 0.3 }, { edge: [-5, 0], blur: 2, color: clean ? '#ffd596' : '#d08a44', a: 0.7 }] });
        form(g, ell(0, -17, 38.5, 9.5, -0.012, 14), { fill: clean ? '#ffe2a8' : '#e2b073', grain: 0.12, layers: [{ edge: [0, -2.4], blur: 1, color: '#fff0c4', a: 0.7 }, { edge: [0, 1.4], blur: 0.4, color: CREAM, a: 0.9 }] });
        if (clean) form(g, ell(0.4, -15.9, 35, 7.8, -0.012, 14), { fill: '#d9a868', grain: 0.1, layers: [{ edge: [0, -3.6], blur: 1.8, color: '#8a5426', a: 0.85 }, { mass: ell(6, -12, 20, 3), blur: 2, color: '#fff0c4', a: 0.95 }] });
        else form(g, ell(0.4, -15.6, 34, 7.4, -0.012, 14), { fill: '#c06a1e', grain: 0.1, layers: [{ edge: [0, -3.4], blur: 1.4, color: '#5a2408', a: 0.9 }, { mass: ell(9, -13, 15, 2.6), blur: 1.6, color: '#ffc860', a: 0.95 }, { paint: (c) => { for (const [a, b, s, q] of [[-14, -15, 4.6, '#f0852a'], [-3, -12.6, 4, '#e87820'], [16, -16.6, 3.8, '#e87820']]) { dot(c, a, b + 0.7, s, s * 0.42, 0, '#5a2408'); dot(c, a, b, s, s * 0.42, 0, q); dot(c, a - 1, b - 0.4, s * 0.4, s * 0.14, 0, '#ffd08a'); } for (const [a, b] of [[-22, -13.4], [6, -17.6], [2, -15.4], [24, -14]]) line(c, [[a, b], [a + 3, b - 0.6], [a + 5, b + 0.3]], 1.1, '#4a6a22', 0.9); } }] });
        if (!clean) dot(g, -30, -21.4, 3, 1.4, 0.4, '#7a3d18'); g.restore();
    }
    // a spoon: its bowl at (0, 0), the handle runs to the right, turned by a
    function spoon(g, x, y, a = -0.5, k = 1) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); line(g, [[6, 0], [30, -2.4], [62, -1]], 4, '#6b4222', 1, 0.7, 0.5); line(g, [[6, -0.7], [30, -3.2], [60, -1.8]], 1.4, '#ffe3ae', 0.95, 0.6, 0.3); form(g, [[-13, 0], [-8, -4.6], [2, -4.4], [9, -0.6], [2, 3.6], [-8, 4.2]], { fill: '#a8743e', grain: 0.06, layers: [{ edge: [0, -2.4], blur: 0.8, color: '#4a230c', a: 0.8 }, { edge: [-1.6, 1.2], blur: 0.4, color: '#fff0c8', a: 0.95 }] }); g.restore(); }
    // the one chair of the house: two slats, rushes, a leg mended with twine
    const chair = (g, part, sat) => { g.save(); g.translate(SEAT[0], SEAT[1] + 306 * SEAT[2]); g.scale(SEAT[2], SEAT[2]); ladder(g, part, { mend: true, sat }); g.restore(); };

    // the oil lamp over the table: tin shade, glass, brass font in an iron stirrup
    function oil(g, k = 1) {
        const [x, y] = LAMP; g.save(); g.translate(x, y);
        glow(g, 0, 0, 190, '#ff9a3c', 0.55 * k); glow(g, 0, 2, 74, '#ffd08a', 0.75 * k);
        still(g, 'oil', [-100, -260, 200, 340], (c) => {
            for (let i = 0; i < 9; i++) { const yy = -238 + i * 16; c.save(); c.strokeStyle = '#2a1206'; c.lineWidth = 2.6; c.beginPath(); c.ellipse(i % 2 * 0.6, yy, i % 2 ? 1.6 : 4.4, 9.4, 0, 0, TAU); c.stroke(); c.strokeStyle = '#a8642c'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(1 + i % 2 * 0.6, yy, i % 2 ? 1.6 : 4.4, 9.4, 0, -0.4, 1.6); c.stroke(); c.restore(); }
            rod(c, [[-52, -20], [-56, 24], [-34, 52], [0, 58]], 4, '#1c0c05', '#ffc070', 0.9, 1); rod(c, [[54, -20], [57, 24], [36, 52], [0, 58]], 4, '#1c0c05', '#ffc070', 0.9, -1);
            rod(c, [[-52, -22], [-36, -78], [0, -104], [36, -78], [54, -22]], 3.6, '#1c0c05', '#8a4c1f', 0.8);
            // glass, then the font
            form(c, [[-11, 26, 1], [-17, 12], [-14, -4], [-8, -22, 1], [9, -22, 1], [15, -4], [18, 11], [12, 26, 1]], { fill: '#ffc25e', grain: 0.05, layers: [{ edge: [-4, 0], blur: 2.4, color: '#e07a26', a: 0.8 }, { edge: [4, 0], blur: 2.4, color: '#e07a26', a: 0.8 }, { mass: ell(0, 8, 8, 13), blur: 3, color: '#fff6d4' }] });
            piece(c, [[-10, 26, 1], [11, 26, 1], [12, 33, 1], [30, 38], [36, 47], [28, 57], [8, 62], [-10, 62], [-29, 57], [-36, 46], [-29, 37], [-12, 33, 1]], '#8a4e1a', { l: [0, -1], w: 7, lit: '#ffb450', rim: '#fff0c0', core: 0.9, dark: '#2a1005', more: [{ mass: ell(-18, 44, 6, 4, -0.3), blur: 1.4, color: '#ffe9b0', a: 0.9 }] });
            piece(c, [[-7, 61, 1], [8, 61, 1], [5, 70], [0, 76], [-5, 69]], '#5a300f', { l: [0.5, -1], w: 3, lit: '#d08a44', rim: HOT });
            // the shade: dark outside, burning inside
            form(c, ell(1, -20, 82, 13, 0.02, 18), { fill: '#ffd684', grain: 0.06, layers: [{ mass: ell(0, -14, 40, 8), blur: 6, color: '#fffbe6' }, { edge: [-14, 0], blur: 7, color: '#d9812c', a: 0.9 }, { edge: [14, 0], blur: 7, color: '#d9812c', a: 0.9 }, { edge: [0, 1.4], blur: 0.4, color: '#fff3cc', a: 0.9 }] });
            piece(c, [[-81, -20, 1], [-60, -42], [-30, -60], [-15, -72, 1], [16, -73, 1], [32, -60], [62, -42], [83, -19, 1], [60, -27], [0, -33], [-58, -28]], '#2c1408', { l: [0, 1], w: 5, lit: '#a85c20', rim: '#ffc070', core: 0.7, more: [{ mass: [[-74, -28], [-40, -56], [-18, -68], [-22, -48], [-48, -30]], blur: 4, color: '#5a300f', a: 0.7, spray: 0.4 }] });
            piece(c, [[-16, -70, 1], [-13, -84, 1], [13, -85, 1], [17, -71, 1], [0, -67]], '#3a1a09', { l: [0, 1], w: 4, lit: '#a85c20' });
        });
        g.save(); g.translate(0, 18); g.scale(1, 0.75 + 0.25 * k); form(g, [[0, -23, 1], [4.6, -10], [5.6, -2], [0, 4], [-5.4, -2], [-4.4, -11]], { fill: '#fffbe8', grain: 0, layers: [{ edge: [0, 3], blur: 1, color: '#ffb040', a: 0.7 }] }); g.restore();
        glow(g, 0, 4, 40, '#fff0c0', 0.6 * k); g.restore();
    }
    // the breath of the lamp on the room, behind her
    const light = (g, k = 1) => { glow(g, LAMP[0], LAMP[1] + 70, 430, '#ff9436', 0.26 * k, 0.8); };

    // --- in front: the door we look through ---------------------------------------------------------
    const bark = (seed, x0, x1, y0, y1, n, v) => ({ paint: (c) => { const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const x = lerp(x0, x1, r()), y = lerp(y0, y1, r()), l = 50 + 170 * r(); line(c, v ? [[x, y], [x + 4 * (r() - 0.5), y + l / 2], [x + 8 * (r() - 0.5), y + l]] : [[x, y], [x + l / 2, y + 3 * (r() - 0.5)], [x + l, y + 5 * (r() - 0.5)]], 1.4 + 3 * r(), r() < 0.55 ? '#060201' : '#2a1206', 0.7); } } });
    const near = (g, pts, o) => piece(g, pts, o?.fill ?? '#0d0502', { l: [1, 0.1], w: 12, lit: '#3a1a08', litA: 0.8, rim: '#b8702f', rimA: 0.8, rw: 2.2, core: 0, ...o });
    function front(g) {
        const F = (pts, o) => near(g, pts, o);
        const carve = (pts, l, seed, facets, fade, m) => form(g, pts, { fill: '#0b0402', grain: 0.2, dot: 0.9, layers: [
            { edge: [l[0] * 44, l[1] * 30], blur: 18, color: '#351706', a: 0.9, spray: 0.6, dot: 1.3 }, { edge: [l[0] * 15, l[1] * 11], blur: 7, color: '#6d3513', a: 0.85, spray: 0.65, dot: 1.2 },
            { paint: (c) => { for (const f of facets) { c.fillStyle = f[1] ?? '#0f0602'; c.globalAlpha = f[2] ?? 0.75; c.fill(P.shape(f[0].map((q) => [...q, 1]))); c.globalAlpha = 1; line(c, [f[0][0], f[0][1]], 2.2, '#a85c24', 0.7, 0.8, 0.1); } }, blur: 0.7, spray: 0.3 }, m,
            { edge: [l[0] * 4, l[1] * 3.4], blur: 1.4, color: '#c27a34', a: 0.9, spray: 0.6 }, { grad: fade }] });
        // post on the left, adzed by hand: its edge is not one line
        carve([[-120, -90, 1], [88, -90, 1], [96, 40], [86, 118], [84, 190, 1], [98, 300], [92, 410, 1], [88, 470], [103, 600], [98, 700, 1], [94, 770], [108, 1000, 1], [-120, 1000, 1]], [1, 0], 'fp',
            [[[[40, 206], [86, 190], [92, 300], [58, 392]]], [[[50, 430], [92, 412], [98, 560], [70, 610]]], [[[30, 640], [100, 616], [98, 700], [60, 770]]], [[[20, 60], [92, 50], [84, 180], [44, 160]]]],
            [0, -90, 0, 1000, [[0, '#0a0401'], [0.24, '#0a0401b0'], [0.42, '#0a040100'], [0.74, '#0a040100'], [0.92, '#0a0401d0'], [1, '#0a0401']]], bark('fp', -110, 60, -60, 860, 50, true));
        // right: the other post, near enough to be only a dark
        carve([[1720, -90, 1], [1518, -90, 1], [1511, 60], [1520, 150, 1], [1524, 290], [1508, 420, 1], [1510, 560], [1518, 640, 1], [1502, 800], [1504, 1000, 1], [1720, 1000, 1]], [-1, 0], 'fr',
            [[[[1570, 164], [1521, 150], [1523, 290], [1548, 380]]], [[[1560, 440], [1509, 420], [1512, 600], [1546, 640]]], [[[1572, 660], [1517, 642], [1504, 780], [1540, 800]]]],
            [0, -90, 0, 1000, [[0, '#0a0401'], [0.3, '#0a0401d8'], [0.5, '#0a040140'], [0.74, '#0a040150'], [0.95, '#0a0401e0'], [1, '#0a0401']]], bark('fr', 1530, 1690, -60, 860, 40, true));
        // the lintel sags in the middle; the light climbs to it only above the lamp
        carve([[-120, -90, 1], [1720, -90, 1], [1720, 36, 1], [1560, 44], [1420, 46, 1], [1250, 57], [1100, 59], [1010, 55, 1], [850, 62], [700, 55], [610, 58, 1], [420, 44], [260, 42], [80, 28, 1], [-120, 30, 1]], [0, 1], 'fl',
            [[[[700, 20], [612, 57], [850, 61], [900, 30]]], [[[1040, 26], [1012, 55], [1240, 56], [1200, 22]]], [[[300, 14], [262, 41], [420, 43], [470, 18]]], [[[1330, 10], [1300, 53], [1418, 46], [1460, 16]]]],
            [-120, 0, 1720, 0, [[0, '#0a0401'], [0.3, '#0a0401c0'], [0.52, '#0a040120'], [0.68, '#0a040100'], [0.82, '#0a040190'], [1, '#0a0401']]], bark('fl', -100, 1600, -40, 40, 44, false));
        // onions on a string, from the lintel
        rod(g, [[1462, 40], [1460, 90], [1463, 200]], 4, '#160903', '#8a5024', 0.6, -1);
        for (const [x, y, s, a] of [[1448, 98, 17, 0.4], [1476, 108, 18, -0.3], [1452, 134, 19, 0.3], [1480, 146, 17, -0.5], [1458, 172, 18, 0.1], [1476, 190, 15, -0.3], [1456, 206, 16, 0.4]]) { g.save(); g.translate(x, y); g.rotate(a); F([[0, -s * 1.35, 1], [s * 0.4, -s * 0.8], [s, -s * 0.1], [s * 0.72, s * 0.75], [0, s], [-s * 0.74, s * 0.74], [-s, -s * 0.1], [-s * 0.4, -s * 0.8]], { fill: '#170a04', l: [-Math.cos(a), Math.sin(a) + 0.4], w: 5, lit: '#6d3a18', rim: '#d99248', rw: 1.2 }); line(g, [[0, -s * 1.1], [-s * 0.36, 0], [-s * 0.1, s * 0.8]], 1.4, '#060201', 0.8); line(g, [[0, -s * 1.1], [s * 0.4, 0], [s * 0.2, s * 0.8]], 1.4, '#060201', 0.8); g.restore(); }
        // bottom left: the basket of logs we would trip over
        for (const [x, y, l, w, a] of [[60, 792, 150, 30, -0.32], [96, 806, 160, 34, -0.16], [40, 828, 190, 38, -0.1]]) { g.save(); g.translate(x, y); g.rotate(a); F([[0, -w / 2, 1], [l, -w / 2 + 3, 1], [l + 5, 0], [l, w / 2, 1], [0, w / 2, 1]], { l: [0.6, -1], w: 7, fill: '#120703' }); form(g, ell(l, 1, w * 0.26, w * 0.48), { fill: '#6b3a15', grain: 0.2, layers: [{ edge: [2, -3], blur: 1.4, color: '#e0964a', a: 0.8 }, { edge: [-2, 3], blur: 2, color: '#2a1206', a: 0.8 }, { paint: (c) => { c.strokeStyle = '#3a1a08'; c.lineWidth = 0.9; for (const q of [0.35, 0.62, 0.84]) { c.beginPath(); c.ellipse(l + 0.4, 1, w * 0.26 * q, w * 0.48 * q, 0, 0, TAU); c.stroke(); } } }] }); g.restore(); }
        F([[-120, 850, 1], [150, 838, 1], [268, 846], [276, 860], [262, 1000, 1], [-120, 1000, 1]], { l: [0.6, -1], w: 9, more: [{ paint: (c) => { for (let j = 0; j < 5; j++) for (let i = 0; i < 14; i++) { const x = -20 + i * 21 + (j % 2) * 10, y = 866 + j * 15; line(c, [[x, y], [x + 9, y - 3], [x + 19, y]], 5, (i + j) % 2 ? '#2a1206' : '#050201', 0.9, 0.5, 0.4); } } }] });
    }

    // --- the close-up (A3): the same wall, 2.25 times nearer -----------------------------------------
    const close = (g, fn) => { g.save(); g.scale(Z, Z); g.translate(-X0, -Y0); fn(g); g.restore(); };
    function wall(g, dx = 0, dy = 0) {                                                  // dx: the rail and its hooks further right; dy: the shelf
        close(g, (c) => {
            backWall(c, (x, r) => mix(mix('#371808', '#4c260d', r), mix('#5a2e10', '#683916', r), ss(420, 800, x)), { top: 100, bot: 620 });
            const B = [66, 90, 1240, 620];
            wash(c, B, [[1260, 280], [900, 300], [760, 330], [640, 372], [540, 430], [470, 500], [440, 640], [1260, 640]], '#a2591f', 0.6, 22, { spray: 0.35 });
            wash(c, B, [[60, 80], [1260, 80], [1260, 210], [900, 220], [700, 246], [520, 320], [400, 420], [330, 560], [60, 640]], '#2a1206', 0.6, 40, { mode: 'multiply', spray: 0.2 });
            wash(c, B, [[60, 640], [100, 460], [220, 420], [330, 480], [420, 640]], '#8a3a10', 0.55, 40, { spray: 0.3 });      // the stove, somewhere below
            clockCase(c); c.save(); c.translate(dx / Z, 0); hooks(c); c.restore(); c.save(); c.translate(dy / Z, 0); shelf(c); c.restore();
        });
        card(g, CARD3);
    }

    root.Hut = { LAMP, HOOKS, CLOCK, SEAT, close, Z, X0, Y0, back, wall, snow, sill, clock, coat, cap, lampOnHook, lampLow, lampShadow, handLamp, fire, light, chair, table, soup, spoon, oil, front,
        steam: (g, t, x = 958, y = 562) => { steam(g, x, y, 96, t, 0.34); steam(g, 288, 502, 60, t, 0.16, '#ffc890', 3); } };

    // ===================================== THE HALL ====================================
    // One perspective for everything: eye level y = 178 at 1.7 m; a thing s px a metre stands with its foot at
    // 178 + 1.7 s. The table runs from the fire (far, left) to her place (near, right); its cross lines, the floor
    // boards and the beams all go to (1350, 178), just over the empty chair.
    const EY = 178, V2 = [1350, 178], hy = (s, h) => EY + (1.7 - h) * s, sw = (x) => 0.088 * (x + 1550), wy = (x, h) => hy(sw(x), h);
    const TB = [[345, 374], [1150, 458], [1080, 556], [120, 418]];                      // far left, far right, near right, near left
    const T = (() => { const [a, b, c, d] = TB, dx1 = b[0] - c[0], dx2 = d[0] - c[0], sx = a[0] - b[0] + c[0] - d[0], dy1 = b[1] - c[1], dy2 = d[1] - c[1], sy = a[1] - b[1] + c[1] - d[1], D = dx1 * dy2 - dx2 * dy1, G = (sx * dy2 - dx2 * sy) / D, H = (dx1 * sy - sx * dy1) / D;
        const A = b[0] - a[0] + G * b[0], B = d[0] - a[0] + H * d[0], E = b[1] - a[1] + G * b[1], F = d[1] - a[1] + H * d[1]; return (u, v) => { const w = G * u + H * v + 1; return [(A * u + B * v + a[0]) / w, (E * u + F * v + a[1]) / w]; }; })();
    const ts = (y) => (y - EY) / 0.95;                                                    // px a metre on the table top
    const HSEAT = [1276, 688, 0.6], HL = [[452, 142, 0.62], [724, 143, 0.74], [968, 145, 0.88], [1212, 152, 1.12]];     // her seat; the four hanging lanterns
    const CANDLES = [[0.1, 0.5, 0.86, 54], [0.25, 0.42, 0.86, 84], [0.4, 0.55, 0.84, 62], [0.545, 0.4, 0.84, 92], [0.69, 0.5, 0.82, 58], [0.835, 0.26, 0.84, 92]];
    const cpos = CANDLES.map(([u, v, k, h]) => { const p = T(u, v), s = ts(p[1]) / 300; return [p[0], p[1] - (h + 9) * s * k, s * k, p[1], h]; });

    // a tin lantern with four panes, 150 high, hung from (0, 0). lit = false: out, and nearly black
    function tin(g, lit = true, o = {}) {
        const M = (pts, q) => piece(g, pts, q?.fill ?? (lit ? '#2a1307' : '#0c0502'), { l: lit ? [0, 1] : [0.9, -0.5], w: 5, lit: lit ? '#a85c20' : '#4a240c', rim: lit ? '#ffb85a' : '#d08a40', rimA: lit ? 0.8 : 0.9, core: 0.6, ...q });
        g.save(); g.strokeStyle = lit ? '#2a1307' : '#0c0502'; g.lineWidth = 3.6; g.beginPath(); g.ellipse(0, 11, 10, 11, 0, 0, TAU); g.stroke(); g.strokeStyle = lit ? '#c47a34' : '#8a5024'; g.lineWidth = 1; g.beginPath(); g.ellipse(0.6, 11, 10, 11, 0, 0.2, 2.2); g.stroke(); g.restore();
        if (lit) { form(g, [[-29, 60, 1], [30, 59, 1], [33, 134, 1], [-32, 135, 1]], { fill: '#ffb84e', grain: 0.06, layers: [{ mass: ell(0, 104, 20, 28), blur: 8, color: '#fff2c4' }, { edge: [0, -16], blur: 9, color: '#e07a24', a: 0.9 }, { edge: [-8, 0], blur: 5, color: '#e88a30', a: 0.7 }, { edge: [8, 0], blur: 5, color: '#e88a30', a: 0.7 }] }); }
        else form(g, [[-29, 60, 1], [30, 59, 1], [33, 134, 1], [-32, 135, 1]], { fill: '#170a04', grain: 0.1, layers: [{ mass: [[8, 60], [20, 60], [6, 134], [-8, 134]], blur: 3, color: '#8a4c1c', a: 0.7 }, { mass: [[24, 60], [30, 60], [30, 100], [22, 120]], blur: 2, color: '#e8a04a', a: 0.6 }] });
        if (!lit) M([[-6, 134, 1], [-5, 112, 1], [6, 111, 1], [7, 134, 1]], { fill: '#6b4422', w: 3 });
        for (const [x, d] of [[-30, -2], [-11, -0.6], [12, 0.6], [31, 2]]) M([[x - 2.6, 58, 1], [x + 2.6, 58, 1], [x + 2.8 + d, 136, 1], [x - 2.8 + d, 136, 1]], { w: 2 });
        line(g, [[-31, 98], [0, 99.5], [32, 97]], 2.2, lit ? '#3a1a09' : '#0c0502', 1, 0.5, 0.7);
        M([[-40, 62, 1], [-30, 48], [-14, 34, 1], [-11, 26, 1], [11, 25, 1], [15, 33, 1], [31, 47], [41, 60, 1], [0, 66]], { w: 7 }); M([[-13, 28, 1], [-15, 21], [0, 14], [15, 20], [13, 27, 1], [0, 30]], { w: 4 });
        g.save(); for (const [x, y] of [[-18, 50], [-7, 53], [6, 53], [18, 49]]) dot(g, x, y, 2.4, 3, 0, lit ? '#ffd98a' : '#050201'); g.restore();
        M([[-37, 134, 1], [38, 132, 1], [42, 143], [38, 151, 1], [-38, 152, 1], [-41, 144]], { w: 5 });
    }

    // --- what is on the table: every thing drawn at 300 px a metre, its foot at (0, 0), light from l --------
    const gl = (l, w, o) => ({ l, w, lit: '#e09a48', rim: '#ffe0a0', rimA: 0.85, core: 0.7, dark: '#3a1607', ...o });
    const FOOD = {
        loaf(g, l, r) { const c = '#a55e24'; piece(g, [[-46, -4, 1], [-50, -20], [-38, -38], [-14, -48], [14, -47], [38, -37], [50, -20], [45, -3, 1], [0, 3]], c, gl(l, 11, { lit: '#eaa854', more: [{ paint: (q) => { for (const [x, y, e] of [[-24, -34, 1], [-4, -40, 1.1], [17, -37, 1]]) { line(q, [[x - 6, y - 4], [x + 2, y + 8 * e], [x + 1, y + 21 * e]], 8, '#ffd596', 0.95, 0.5, 0.05); line(q, [[x - 9, y - 4], [x - 2, y + 8 * e], [x - 2.5, y + 21 * e]], 3, '#5e2a0a', 0.8, 0.5, 0.05); } const k = Motion.rng('fl' + r); for (let i = 0; i < 26; i++) dot(q, -44 + 88 * k(), -40 + 34 * k(), 0.6 + k(), 0.5 + 0.6 * k(), 0, '#ffe0ac'); } }] })); },
        braid(g, l) { for (let i = 0; i < 6; i++) { const x = -62 + i * 25, h = 32 - Math.abs(i - 2.5) * 3.4; piece(g, [[x - 18, -3], [x - 15, -h * 0.7], [x + 4, -h], [x + 21, -h * 0.62], [x + 17, -2], [x, 2]], i % 2 ? '#a55e24' : '#b56a2a', gl(l, 7, { lit: '#f0b05a', more: [{ edge: [-4, 0], blur: 2, color: '#5e2a0a', a: 0.8 }] })); } const k = Motion.rng('seed'); for (let i = 0; i < 22; i++) dot(g, -66 + 134 * k(), -22 + 14 * k(), 1.5, 0.9, k() * 3, '#fff0cc'); },
        ring(g, l) { piece(g, ell(0, -14, 62, 21, 0, 16), '#a85e22', gl(l, 9, { lit: '#f0b05a' })); form(g, ell(0, -19, 22, 6.5), { fill: '#5a2c10', grain: 0.1, layers: [{ edge: [0, 3], blur: 1.4, color: '#e8a656', a: 0.9 }] }); const k = Motion.rng('ring'); for (let i = 0; i < 11; i++) { const a = i / 11 * TAU + 0.2, x = 43 * Math.cos(a), y = -18 + 13 * Math.sin(a); dot(g, x, y + 1, 5, 2.6, 0.2, '#5a1a0c'); dot(g, x, y, 4.6, 2.4, 0.2, ['#c23a22', '#e8a040', '#6b7a2c'][i % 3]); dot(g, x - 1, y - 0.8, 1.6, 0.7, 0, '#fff0c4'); } for (let i = 0; i < 40; i++) { const a = k() * TAU, d = 30 + 26 * k(); dot(g, d * Math.cos(a), -17 + d * 0.32 * Math.sin(a), 0.9, 0.7, 0, '#fff4d8'); } },
        goose(g, l) { plate(g, l, 98, 15, '#7a6046'); piece(g, [[-70, -14, 1], [-72, -34], [-52, -56], [-18, -70], [20, -70], [52, -54], [68, -32], [64, -12, 1], [0, -4]], '#93481a', gl(l, 14, { lit: '#f0a24a', more: [{ mass: ell(-14, -54, 15, 6, -0.3), blur: 3, color: '#ffdc9a', a: 0.9 }, { mass: [[-60, -20], [-20, -16], [30, -16], [60, -20], [40, -4], [-40, -4]], blur: 6, color: '#3a1405', a: 0.8 }] }));
            piece(g, [[18, -22], [30, -46], [58, -54], [78, -42], [96, -44, 1], [106, -38], [101, -29], [90, -30, 1], [74, -18], [44, -8]], '#a5561f', gl(l, 8, { lit: '#f6b45c' })); piece(g, [[-26, -14], [-22, -36], [2, -44], [18, -30], [10, -14], [-8, -8]], '#9c4e1c', gl(l, 7, { lit: '#f0a850' })); dot(g, 104, -36, 5, 6, 0.3, '#ffe6b8');
            for (const [x, y, c] of [[-84, -14, '#a82c1c'], [-70, -9, '#7a8a34'], [-52, -6, '#a82c1c'], [44, -4, '#a82c1c'], [62, -7, '#7a8a34'], [84, -13, '#a82c1c']]) piece(g, ell(x, y - 4, 9, 8.4), c, gl(l, 4, { lit: '#f0703a' })); },
        tureen(g, l) { piece(g, [[-20, 0, 1], [-14, -10], [14, -10], [20, 0, 1], [0, 3]], '#8a6a46', gl(l, 4)); piece(g, [[-52, -52, 1], [-50, -30], [-34, -10], [0, -5], [34, -10], [50, -30], [52, -52, 1], [0, -44]], '#a87e50', gl(l, 12, { lit: '#ffd08a', more: [{ mass: [[-54, -40], [0, -31], [54, -40], [54, -35], [0, -26], [-54, -35]], color: '#7a2a1a', a: 0.7 }] })); for (const s of [-1, 1]) rod(g, [[s * 49, -44], [s * 64, -46], [s * 63, -32], [s * 46, -28]], 6, '#8a6236', '#ffd596', 0.9);
            piece(g, [[-54, -52, 1], [-44, -66], [-18, -78], [18, -78], [44, -66], [54, -52, 1], [0, -44]], '#b48858', gl(l, 9, { lit: '#ffdc9c' })); piece(g, [[-7, -77, 1], [-9, -86], [0, -93], [9, -86], [7, -77, 1]], '#a87e50', gl(l, 4)); },
        pot(g, l) { piece(g, [[-46, -46, 1], [-52, -26], [-42, -6], [-20, 1], [20, 1], [42, -6], [52, -26], [46, -46, 1]], '#2a130a', gl(l, 9, { lit: '#8a4a1e', rim: '#e8a050' })); form(g, ell(0, -46, 47, 10), { fill: '#3a1a0c', grain: 0.1, layers: [{ edge: [0, 2], blur: 0.6, color: '#ffc878', a: 0.9 }] }); for (const [x, y, s] of [[-24, -48, 13], [-2, -52, 14], [22, -48, 13], [8, -44, 11], [-12, -44, 11]]) piece(g, ell(x, y, s, s * 0.72, x * 0.02), '#c08a44', gl(l, 5, { lit: '#ffdc94' })); for (const s of [-1, 1]) rod(g, [[s * 48, -38], [s * 60, -40], [s * 58, -26], [s * 48, -24]], 5, '#1c0c06', '#d08a44', 0.8); },
        cheese(g, l) { piece(g, [[-56, -36, 1], [-55, -10], [-30, 0], [0, 3], [30, 0], [53, -10], [54, -36, 1], [0, -30]], '#a8641f', gl(l, 9, { lit: '#f0b050' })); form(g, ell(-1, -37, 55, 12.5, 0, 16), { fill: '#d08e3a', grain: 0.14, layers: [{ edge: [0, 3], blur: 1, color: '#ffe0a0', a: 0.9 }, { edge: [0, -5], blur: 2.4, color: '#9a5a20', a: 0.7 }, { paint: (c) => { c.fillStyle = '#6b350f'; poly(c, [[-4, -39], [32, -27.6], [47, -31]]); c.fill(); line(c, [[-4, -39], [16, -33], [32, -27.6]], 1.4, '#ffe6b0', 0.9, 0.5, 0.4); } }] }); form(g, [[-4, -38, 1], [32, -27, 1], [32, 0, 1], [16, 2], [-4, -10, 1]], { fill: '#f0c070', grain: 0.12, layers: [{ edge: [-3, 0], blur: 2, color: '#a86a2a', a: 0.8 }, { paint: (c) => { for (const [x, y, s] of [[8, -20, 3], [22, -13, 3.8], [18, -23, 2]]) { dot(c, x, y, s, s * 0.9, 0, '#a86a2a'); dot(c, x + 0.7, y + 0.8, s * 0.6, s * 0.5, 0, '#ffe6b0'); } } }] });
            g.save(); g.translate(76, 10); shade(g, 0, 0, 34, 6, '#5a2408'); form(g, [[-30, -8, 1], [20, -26, 1], [32, -17, 1], [2, -2, 1]], { fill: '#d9983f', grain: 0.1, layers: [{ edge: [0, -1.6], blur: 0.5, color: '#fff0c0', a: 0.9 }] }); form(g, [[-30, -8, 1], [2, -2, 1], [32, -17, 1], [32, -4, 1], [3, 12, 1], [-29, 4, 1]], { fill: '#ffd080', grain: 0.12, layers: [{ mass: [[2, -4, 1], [36, -20, 1], [36, -2, 1], [3, 14, 1]], color: '#b87830', a: 0.9 }, { paint: (c) => { for (const [x, y, s] of [[-18, 0, 2.6], [-7, 5, 3], [-10, -3, 1.6]]) { dot(c, x, y, s, s * 0.8, 0, '#a86a2a'); dot(c, x + 0.6, y + 0.7, s * 0.6, s * 0.4, 0, '#fff0c4'); } } }] }); g.restore(); },
        apples(g, l) { form(g, [[-44, -30], [-30, -46], [0, -58], [30, -46], [44, -30], [0, -18]], { fill: '#2a0b06', grain: 0 }); for (const [x, y] of [[-26, -40], [0, -46], [27, -40], [-12, -58], [14, -58]]) { piece(g, [[x, y - 11], [x + 9, y - 14], [x + 16, y - 5], [x + 12, y + 10], [x, y + 13], [x - 12, y + 10], [x - 16, y - 5], [x - 9, y - 14]], x === 0 || x === 14 ? '#a8541c' : '#962418', gl(l, 7, { lit: '#f8783a', more: [{ mass: ell(x + l[0] * 6, y - 6, 3.4, 2.4), blur: 0.8, color: '#fff0c8', a: 0.9 }] })); line(g, [[x, y - 11], [x + 2, y - 18]], 2, '#2a1206', 1); } piece(g, [[-50, -34, 1], [-42, -14], [-20, 0], [20, 0], [42, -14], [50, -34, 1], [0, -26]], '#7a4a24', gl(l, 8, { more: [{ paint: (c) => { for (let i = -4; i < 5; i++) line(c, [[i * 11 - 5, -28], [i * 9, -14], [i * 7 + 3, -1]], 2, '#3a1a08', 0.6); } }] })); },
        pie(g, l) { piece(g, [[-52, -14, 1], [-42, 0, 1], [0, 5], [42, 0, 1], [52, -14, 1], [0, -8]], '#7a4a28', gl(l, 5)); piece(g, [[-56, -14], [-46, -24], [0, -30], [46, -24], [56, -14], [40, -7], [0, -4], [-40, -7]], '#b8722c', gl(l, 6, { lit: '#ffc46a', more: [{ paint: (c) => { for (let i = -3; i < 4; i++) { line(c, [[i * 14 - 12, -7], [i * 14 + 12, -27]], 4, '#7a3a12', 0.7, 0.5, 0.5); line(c, [[i * 14 + 14, -7], [i * 14 - 10, -27]], 4, '#e8a650', 0.8, 0.5, 0.5); } } }] })); },
        plate(g, l) { plate(g, l, 40, 9, '#c09a6c'); piece(g, [[-20, -6], [-14, -15], [6, -16], [18, -9], [10, -4]], '#a5562a', gl(l, 4)); piece(g, ell(14, -8, 8, 5), '#c88a40', gl(l, 3)); },
        bowl(g) { soup(g, 0, -8, 0.86); },
        mug(g, l, r) { piece(g, [[-15, -38, 1], [-16, -18], [-14, -2, 1], [0, 1], [14, -2, 1], [16, -18], [15, -38, 1]], ['#8a5a30', '#6b4a34', '#9a6a3a'][r % 3], gl(l, 6)); form(g, ell(0, -38, 15, 4.6), { fill: '#3a1a0a', grain: 0, layers: [{ edge: [0, 1.4], blur: 0.4, color: '#ffe0a0', a: 0.9 }, { mass: ell(2, -36.6, 9, 1.8), blur: 1, color: '#c06a24', a: 0.9 }] }); const s = r % 2 ? 1 : -1; rod(g, [[s * 14, -31], [s * 26, -29], [s * 25, -13], [s * 14, -9]], 4.6, '#6b4422', '#ffd08a', 0.9); },
        jug(g, l) { piece(g, [[-15, -96, 1], [-13, -76], [-28, -52], [-31, -26], [-20, -2, 1], [0, 1], [21, -2, 1], [32, -26], [28, -52], [14, -76], [19, -98, 1], [26, -104, 1], [2, -93]], '#5e4a30', gl(l, 10, { lit: '#d99a4a', more: [{ mass: [[-34, -44], [0, -39], [34, -44], [34, -38], [0, -33], [-34, -38]], color: '#c08a50', a: 0.8 }] })); rod(g, [[-14, -88], [-36, -84], [-40, -58], [-28, -42]], 7, '#4a3820', '#ffcf86', 0.9); },
        bottle(g, l) { piece(g, [[-6, -118, 1], [6, -118, 1], [6, -88], [15, -72], [16, -2, 1], [0, 2], [-16, -2, 1], [-15, -72], [-6, -88]], '#1a2012', gl(l, 6, { lit: '#6b6a2a', rim: '#ffe0a0', more: [{ mass: [[-16, -56, 1], [16, -56, 1], [16, -22, 1], [-16, -22, 1]], color: '#c0935a', a: 0.9 }, { mass: [[8, -70], [11, -66], [11, -10], [8, -10]], blur: 0.8, color: '#ffe6b0', a: 0.7 }] })); piece(g, [[-5, -126, 1], [5, -126, 1], [6, -116, 1], [-6, -116, 1]], '#a8703a', gl(l, 2)); },
        glass(g, l) { form(g, [[-11, -42, 1], [-9, -22], [-2, -16, 1], [-2, -4, 1], [-11, 0, 1], [11, 0, 1], [2, -4, 1], [2, -16, 1], [9, -22], [11, -42, 1]], { fill: '#d9a05a55', grain: 0, layers: [{ mass: [[-12, -34], [12, -34], [9, -20], [0, -15], [-9, -20]], blur: 0.6, color: '#7a1f18', a: 0.95 }, { edge: [2 * Math.sign(l[0] || 1), 0], blur: 0.6, color: '#fff0c8', a: 0.95 }, { edge: [0, -1], blur: 0.3, color: '#ffe6b0', a: 0.8 }] }); },
        nuts(g, l, r) { const k = Motion.rng('nuts' + r); for (let i = 0; i < 7; i++) { const x = -26 + 52 * k(), y = -9 + 9 * k(); dot(g, x + 2, y + 2, 5.6, 2.4, 0, '#4a1c06'); piece(g, ell(x, y - 2, 5.4, 4.6, k() * 3, 8), '#8a5426', gl(l, 2.6)); } },
        candle(g, l, r, h) { rod(g, [[19, -4], [30, -10], [38, -5], [32, 1], [20, 0]], 3.4, '#7a4a1c', '#ffd08a', 0.9); piece(g, ell(0, -3, 24, 7.5, 0, 14), '#8a5522', gl([0, -1], 4)); form(g, ell(0, -4.6, 17, 4.4, 0, 12), { fill: '#5a3010', grain: 0, layers: [{ edge: [0, 1.6], blur: 0.6, color: '#ffc878', a: 0.8 }] }); piece(g, [[-7, -7, 1], [-7.5, -h * 0.6], [-6.5, -h, 1], [6.5, -h + 1, 1], [7.5, -h * 0.5], [7, -7, 1]], '#e0b06a', gl([0, -1], 16, { lit: '#fff0c0', core: 0.4, dark: '#a8662c' })); form(g, [[4, -h + 2, 1], [8, -h + 8], [9, -h + 26], [6, -h + 34], [4, -h + 20]], { fill: '#f0c884', grain: 0 }); line(g, [[0, -h], [0.6, -h - 7]], 1.8, '#1a0903', 1); },
    };
    function plate(g, l, w, h, c) { form(g, ell(0, -3, w, h, 0, 16), { fill: c, grain: 0.14, layers: [{ edge: [0, h * 0.4], blur: h * 0.2, color: '#4a2a14', a: 0.6 }, { edge: [0, -h * 0.2], blur: 1, color: '#ffe0a8', a: 0.8 }, { mass: ell(0, -2, w * 0.68, h * 0.62), blur: 1, color: '#7a5636', a: 0.6 }] }); }
    // u, v on the table (0 far … 1 near), what, size, seed
    const LAID = [
        // the far side: a bowl or a plate for each
        [0.06, 0.2, 'bowl', 1], [0.17, 0.16, 'plate', 1], [0.2, 0.12, 'mug', 1, 1], [0.29, 0.16, 'bowl', 1], [0.34, 0.12, 'glass', 1], [0.42, 0.16, 'bowl', 1], [0.47, 0.13, 'mug', 1, 2], [0.545, 0.15, 'plate', 1], [0.6, 0.12, 'glass', 1], [0.665, 0.16, 'bowl', 1], [0.72, 0.12, 'mug', 1, 0], [0.785, 0.16, 'bowl', 1], [0.745, 0.2, 'glass', 0.95],
        // down the middle
        [0.17, 0.5, 'jug', 0.9], [0.32, 0.46, 'goose', 0.94], [0.465, 0.42, 'bottle', 1], [0.49, 0.54, 'apples', 0.92], [0.6, 0.42, 'tureen', 1], [0.75, 0.48, 'bottle', 0.95], [0.765, 0.62, 'cheese', 0.86],
        // the near side
        [0.05, 0.72, 'pot', 0.9], [0.15, 0.82, 'loaf', 0.94, 1], [0.235, 0.78, 'mug', 1, 1], [0.3, 0.84, 'pie', 0.95], [0.385, 0.8, 'nuts', 1, 2], [0.45, 0.86, 'braid', 0.9], [0.56, 0.8, 'ring', 0.95], [0.635, 0.88, 'nuts', 0.9, 5], [0.685, 0.8, 'loaf', 0.9, 3],
    ];

    // --- the back: log wall, posts, beams, garlands, the fire's stone, the window, the coats ----------------
    const POSTS = [272, 566, 866, 1144, 1488];
    function hallBack(g) {
        g.fillStyle = INK; g.fillRect(-120, -80, 1840, 1080);
        // logs: each its own thickness, moss in the seams
        const hs = [-0.05, 0.27, 0.6, 0.88, 1.2, 1.48, 1.8, 2.08, 2.4, 2.72, 3.1];
        for (let i = 0; i < hs.length - 1; i++) for (const [a, b] of [[200, 770 + (i % 3) * 90], [770 + (i % 3) * 90, 1700]]) { const f = mix('#4e260e', '#673414', [0.2, 0.9, 0.4, 1, 0.6, 0.1, 0.7, 0.3, 0.8, 0.5][i]); board(g, 'log' + i + a, [[a, wy(a, hs[i] + 0.02)], [a, wy(a, hs[i + 1])], [b, wy(b, hs[i + 1])], [b, wy(b, hs[i] + 0.02)]], f, { s: -1, core: 0.8, edge: 0.5, lt: '#b06c30', lines: 14, knots: i % 3 === 0 ? 1 : 0, rough: 0.09, split: 0, more: [{ edge: [0, 22], blur: 9, color: '#1a0a03', a: 0.8, spray: 0.4 }] }); }
        const B = [180, -80, 1720, 720];
        // light: four pools round the lanterns, a long glow behind the heads; the rest falls back
        wash(g, B, [[180, -80], [1720, -80], [1720, 60], [1330, 76], [1206, 30], [1090, 92], [968, 58], [850, 112], [724, 70], [600, 126], [452, 92], [330, 150], [180, 130]], '#241005', 0.8, 34, { mode: 'multiply' });
        for (const [x, y, k] of [[452, 190, 0.8], [724, 196, 0.95], [968, 204, 1.1]]) wash(g, B, [[x - 100 * k, y - 10], [x - 40 * k, y - 62 * k], [x + 44 * k, y - 62 * k], [x + 104 * k, y - 6], [x + 92 * k, y + 96 * k], [x, y + 150 * k], [x - 90 * k, y + 90 * k]], '#8f481c', 0.62, 34 * k, { spray: 0.35 });
        wash(g, B, [[250, 300], [520, 290], [900, 320], [1130, 350], [1130, 480], [860, 430], [500, 380], [260, 350]], '#7a3614', 0.55, 30, { spray: 0.35 });
        wash(g, B, [[1140, 230], [1170, 120], [1240, 96], [1330, 130], [1420, 220], [1474, 380], [1460, 580], [1300, 600], [1160, 540]], '#a85a22', 0.62, 46, { spray: 0.35 });
        wash(g, B, [[1150, 200], [1200, 150], [1270, 160], [1330, 250], [1330, 380], [1250, 440], [1170, 370]], '#c87430', 0.5, 44, { spray: 0.35 });
        wash(g, B, [[1500, -60], [1720, -60], [1720, 720], [1530, 720], [1500, 400]], '#1a0a04', 0.72, 30, { mode: 'multiply' });
        // the plate beam, posts with their braces
        const beam = (x0, x1, h0, h1, f, o) => board(g, 'pb' + x0, [[x0, wy(x0, h0)], [x0, wy(x0, h1)], [x1, wy(x1, h1)], [x1, wy(x1, h0)]], f, { s: 1, core: 0.5, edge: 0.7, lt: '#c07a34', lines: 16, knots: 1, ...o });
        beam(180, 1700, 2.26, 2.5, '#351706');
        window2(g);
        for (const x of POSTS) { const s = sw(x), w = (x === 1488 ? 0.082 : 0.1) * s, y0 = wy(x, 2.3), y1 = wy(x, 0) + 8; for (const d of [-1, 1]) if (x !== 1488 || d < 0) form(g, [[x + d * w * 0.6, wy(x, 1.86), 1], [x + d * w * 0.6, wy(x, 1.7), 1], [x + d * 0.44 * s, y0 + 2, 1], [x + d * 0.3 * s, y0 + 2, 1]], { fill: '#341606', grain: 0.2, layers: [{ edge: [0, 5], blur: 2, color: '#a8602a', a: 0.7, spray: 0.4 }, { edge: [0, -4], blur: 2, color: INK, a: 0.6 }] });
            board(g, 'post' + x, [[x - w, y0], [x + w, y0], [x + w * 1.08, y1], [x - w * 1.08, y1]], '#3f1c09', { s: x < 1000 ? 1 : -1, lt: '#c98440', edge: 0.75, core: 0.75, lines: 7, knots: 1, nails: [0.02] }); }
        garlands(g);
        // beams to the vanishing point, lit from under by the lanterns
        for (const [x, e] of [[272, 1.6], [566, 2], [866, 2.6], [1144, 5], [1488, 5]]) { const s = sw(x), P0 = [x - 0.13 * s, wy(x, 2.24)], P1 = [x + 0.13 * s, wy(x, 2.24)], Q = [x - 0.13 * s, wy(x, 2.56)], f = (p) => [V2[0] + (p[0] - V2[0]) * e, V2[1] + (p[1] - V2[1]) * e];
            form(g, [P0, f(P0), f(Q), Q].map((p) => [...p, 1]), { fill: '#1c0b03', grain: 0.2 }); board(g, 'tie' + x, [P0, P1, f(P1), f(P0)], '#3a1a08', { s: 1, lt: '#c07a34', edge: 0.6, lines: 8, knots: 0 }); }
        chimney(g);
        // the floor
        g.save(); poly(g, [[-120, wy(-120, 0)], [1720, wy(1720, 0)], [1720, 1000], [-120, 1000]]); g.clip(); g.fillStyle = INK; g.fillRect(-120, 300, 1840, 700);
        const X = [-2300, -1950, -1640, -1370, -1120, -900, -690, -500, -330, -170, -20, 120, 262, 396, 530, 664, 790, 918, 1046, 1170, 1296, 1420, 1550, 1690, 1850];
        for (let i = 0; i < X.length - 1; i++) { const m = (X[i] + X[i + 1]) / 2, l = ss(950, 60, Math.abs(m - 1150)), f = (x, y) => [V2[0] + (x - V2[0]) * (y - V2[1]) / (900 - V2[1]), y]; board(g, 'hfl' + i, [f(X[i], 420), f(X[i + 1], 420), f(X[i + 1], 960), f(X[i], 960)], mix('#43200c', '#75401b', l), { s: m < 1250 ? 1 : -1, edge: 0.4, lines: 10, lt: mix(M1, HOT, l), knots: i % 4 === 1 ? 1 : 0 }); }
        g.restore();
        hearth(g);
        const F = [-120, 380, 1720, 1000];
        wash(g, F, [[960, 820], [1080, 742], [1260, 716], [1440, 748], [1540, 830], [1500, 930], [1240, 980], [1010, 930]], '#b06428', 0.7, 44, { spray: 0.45 });
        wash(g, F, [[-120, 680], [500, 740], [820, 880], [860, 1000], [-120, 1000]], '#2a1006', 0.6, 60, { mode: 'multiply' });
        wash(g, F, [[-120, 430], [180, 440], [330, 480], [220, 560], [-120, 640]], '#b0501a', 0.6, 30, { spray: 0.4 });
        wash(g, F, [[1500, 640], [1720, 640], [1720, 1000], [1560, 1000], [1520, 800]], '#1a0903', 0.6, 40, { mode: 'multiply' });
    }
    const hw = (u, v) => { const x = lerp(1524, 1606, u); return [x + (v - 0.5) * 4, wy(x, lerp(2.06, 1.2, v))]; };
    function window2(g) {
        const O = [hw(0, 0), hw(1, 0), hw(1, 1), hw(0, 1)], q = (p, dx, dy) => [p[0] + dx, p[1] + dy, 1];
        form(g, O.map((p) => [...p, 1]), { fill: '#1b5080', grain: 0.16, dot: 0.8, layers: [{ grad: [0, 80, 0, 300, [[0, '#123a62'], [0.6, '#1f5f92'], [1, '#2f7fae']]] }, { mass: [[1470, 240], [1510, 224], [1550, 232], [1590, 220], [1600, 320], [1470, 320]], blur: 1.5, color: '#3f93bf', a: 0.9 }, { paint: (c) => { for (const [x, h, w] of [[1530, 74, 22], [1549, 104, 26]]) { c.fillStyle = '#123d66'; c.fill(P.shape([[x, 246 - h, 1], [x + w * 0.2, 246 - h * 0.5], [x + w * 0.5, 250, 1], [x - w * 0.5, 250, 1], [x - w * 0.22, 246 - h * 0.5]])); } for (const [x, y] of [[1573, 222], [1581, 222]]) { c.fillStyle = '#ffc868'; c.fillRect(x, y, 4.6, 7); } c.fillStyle = '#0f3558'; c.fill(P.shape([[1566, 219, 1], [1578, 205, 1], [1592, 219, 1]])); }, blur: 0.5 }] });
        const m = (a, b, w) => form(g, Math.abs(b[1] - a[1]) > Math.abs(b[0] - a[0]) ? [[a[0] - w, a[1], 1], [a[0] + w, a[1], 1], [b[0] + w, b[1], 1], [b[0] - w, b[1], 1]] : [[a[0], a[1] - w, 1], [b[0], b[1] - w, 1], [b[0], b[1] + w, 1], [a[0], a[1] + w, 1]], { fill: '#2e1407', grain: 0.12, layers: [{ edge: [-1.6, 0.8], blur: 0.5, color: '#b06a30', a: 0.7 }, { edge: [1, -1], blur: 0.3, color: '#5fa9d0', a: 0.8 }] });
        m(hw(0.5, 0), hw(0.5, 1), 3.4); m(hw(0, 0.36), hw(1, 0.36), 3); m(hw(0, 0.7), hw(1, 0.7), 3);
        for (const [a, b] of [[0, 0.5], [0.5, 1]]) for (const v of [0.36, 0.7, 1]) { const p = hw(a, v), e = hw(b, v); form(g, [[p[0] + 4, p[1] - 3, 1], [p[0] + 5, p[1] - 12], [p[0] + 16, p[1] - 8], [lerp(p[0], e[0], 0.6), lerp(p[1], e[1], 0.6) - 5], [e[0] - 5, e[1] - 11], [e[0] - 4, e[1] - 3, 1]], { fill: '#8fc8df', grain: 0.2, layers: [{ edge: [0, 3], blur: 1.6, color: '#2f7fae', a: 0.8 }] }); }
        const W = (n, a, o) => board(g, 'w2' + n, a, '#5a2e11', { lt: '#d08a44', edge: 0.7, lines: 3, knots: 0, split: 0, ...o });
        W(1, [q(O[0], -15, -12), q(O[0], 1, -10), q(O[3], 2, 6), q(O[3], -14, 6)], { more: [{ edge: [1.6, 0], blur: 0.4, color: '#5fa9d0', a: 0.7 }] }); W(2, [q(O[1], -1, -8), q(O[1], 15, -12), q(O[2], 17, 8), q(O[2], -1, 7)], { fill: '#3a1a08', s: -1, more: [{ edge: [-1.6, 0], blur: 0.4, color: '#7fc0e0', a: 0.8 }] });
        W(3, [q(O[0], -22, 0), q(O[0], -20, -17), q(O[1], 21, -22), q(O[1], 22, -2)], { s: -1 }); W(4, [q(O[3], -26, 14), q(O[3], -25, 1), q(O[2], 26, 2), q(O[2], 27, 18)], { s: -1, lt: '#7fc0e0' });
    }
    function hallSnow(g, t) { g.save(); const c = new Path2D(); for (const [a, b] of [[0.03, 0.46], [0.54, 0.97]]) for (const [v, w] of [[0, 0.33], [0.39, 0.67], [0.73, 0.98]]) { [hw(a, v), hw(b, v), hw(b, w), hw(a, w)].forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); } g.clip(c);
        for (const f of FL.slice(0, 70)) { g.globalAlpha = 0.4 + 0.5 * f.d; g.fillStyle = '#cfe9f5'; g.beginPath(); g.arc(1516 + ((f.x * 100 + 4 * Math.sin(t + f.p) - 6 * t) % 100 + 100) % 100, 70 + (f.y * 250 + (16 + 26 * f.d) * t) % 250, 0.7 + 1.1 * f.d, 0, TAU); g.fill(); } g.restore(); }
    // fir branches bound along a rope: needles, berries, a star of straw at each low point
    function garlands(g) {
        const X = [280, ...POSTS.slice(1)];
        for (let j = 0; j < X.length - 1; j++) { const a = X[j] + 8, b = X[j + 1] - 8, ya = wy(a, 2.2), yb = wy(b, 2.2), S = sw((a + b) / 2), dip = (j === 3 ? 0.2 : 0.3) * S, at = (t) => [lerp(a, b, t), lerp(ya, yb, t) + dip * 4 * t * (1 - t) * (1 + 0.12 * Math.sin(t * 9 + j))], r = Motion.rng('gar' + j), n = Math.round((b - a) / 3.2);
            g.save(); g.globalCompositeOperation = 'multiply'; g.filter = `blur(${5 * g.getTransform().a}px)`; line(g, [at(0), at(0.25), at(0.5), at(0.75), at(1)].map(([x, y]) => [x - 3, y + 9]), 20, '#3a1a0a', 0.8, 0.5, 0.6); g.restore();
            for (const [pass, col] of [[0, '#0d1006'], [1, '#1e2a10'], [2, '#46501e']]) for (let i = 0; i <= n; i++) { const t = i / n, p = at(t), k = S / 210 * (0.8 + 0.5 * r()), th = (r() - 0.5) * 2.6 + Math.PI / 2 + (r() < 0.5 ? 0 : Math.PI) * (pass === 2 ? 0 : 1), L = (9 + 9 * r()) * k, c = pass === 2 ? 0.55 : 1; if (pass === 2 && r() < 0.45) continue; line(g, [p, [p[0] + Math.cos(th) * L * 0.5 * c + 2, p[1] + Math.sin(th) * L * 0.5 * c], [p[0] + Math.cos(th) * L * c + 5, p[1] + Math.sin(th) * L * c + 1.5]], 2.3 * k, col, 1, 0.3, 0.2); }
            for (let i = 0; i < 9; i++) { const p = at(0.06 + 0.88 * r()), s = S / 210 * 3.2; for (const [dx, dy] of [[0, 0], [5, 3], [-3, 5]]) { dot(g, p[0] + dx, p[1] + dy + 2, s, s, 0, '#5a0f0c'); dot(g, p[0] + dx - 0.3, p[1] + dy + 2.4, s * 0.74, s * 0.7, 0, '#c8371f'); dot(g, p[0] + dx - 0.6, p[1] + dy + 3.4, s * 0.26, s * 0.2, 0, '#ffd098'); } }
            if (j === 3) continue; const p = at([0.27, 0.24, 0.76][j]), k = S / 210; line(g, [[p[0], p[1] + 8], [p[0] + 0.5, p[1] + 20 * k]], 1.2, '#c08a4a', 0.8); g.save(); g.translate(p[0] + 0.5, p[1] + 36 * k); g.scale(k, k); g.rotate(0.12 * (j - 1)); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); form(g, [[0, 0, 1], [3.4, -9], [0, -19, 1], [-3.4, -9]], { fill: i % 2 ? '#c98f45' : '#e0ac5c', grain: 0.1, layers: [{ edge: [1.2, 0], blur: 0.3, color: '#7a4518', a: 0.8 }] }); g.restore(); } dot(g, 0, 0, 3, 3, 0, '#a8321c'); g.restore(); }
    }
    // the chimney: field stones, a beam for a mantel, a wide mouth
    const MOUTH = [[2, 440, 1], [-2, 330], [16, 288], [60, 268], [118, 268], [164, 286], [186, 330], [188, 452, 1]];
    function chimney(g) {
        const r = Motion.rng('stone'), O = [[-120, -80, 1], [206, -80, 1], [214, 120], [232, 214], [236, 460, 1], [-120, 440, 1]];
        form(g, O, { fill: '#260f05', grain: 0.2 }); g.save(); g.clip(P.shape(O));
        for (let y = -40, j = 0; y < 470; j++) { const h = 34 + 16 * r(); for (let x = -70 - 40 * r(); x < 250;) { const w = 44 + 46 * r(), cx = x + w / 2, cy = y + h / 2, d = Math.hypot(cx - 95, cy - 350), lt = ss(330, 90, d), k = () => 3 * r(); piece(g, [[x + 3 + k(), y + 4 + k(), r() < 0.5 ? 1 : 0], [cx, y + 1 + k()], [x + w - 3 - k(), y + 3 + k(), r() < 0.5 ? 1 : 0], [x + w - 0.5, cy + k()], [x + w - 4 - k(), y + h - 3, r() < 0.5 ? 1 : 0], [cx, y + h - k()], [x + 4 + k(), y + h - 3, r() < 0.5 ? 1 : 0], [x + 1, cy - k()]], mix(mix('#2c1408', '#3a1d0e', r()), '#6d3416', lt * 0.8), { l: [cx < 95 ? 0.7 : -0.5, cy < 350 ? 1 : 0.2], w: 6, lit: mix('#5a2c10', '#e07a30', lt), litA: 0.7, rim: mix('#7a4518', '#ffb05a', lt), rimA: 0.25 + 0.55 * lt, core: 0.5 }); x += w; } y += h - 1; }
        g.restore();
        form(g, MOUTH, { fill: '#0b0301', grain: 0.1, layers: [{ mass: [[10, 460], [30, 350], [90, 310], [160, 350], [180, 460]], blur: 24, color: '#8a2e08', a: 0.95 }, { edge: [0, -26], blur: 14, color: '#040100', a: 0.9 }] });
        // mantel: a beam, black with smoke underneath; fir, two candle ends, a jug
        board(g, 'mantel', [[-120, 246], [-120, 212], [256, 224], [258, 258]], '#5a2c10', { s: 1, lt: '#ffb05a', edge: 0.9, lines: 12, knots: 1, core: 0.6 });
        form(g, [[-120, 211, 1], [256, 223, 1], [246, 216, 1], [-120, 203, 1]], { fill: '#7a4218', grain: 0.2, layers: [{ edge: [0, -1.4], blur: 0.4, color: '#c98440', a: 0.8 }] });
        const J = (x, y, k, f, l) => { g.save(); g.translate(x, y); g.scale(k, k); FOOD[f](g, l ?? [0.8, 0.3], 1, 60); g.restore(); };
        J(28, 210, 0.6, 'jug', [1, 0.4]); J(92, 212, 0.58, 'mug', [1, 0.4]); J(124, 214, 0.56, 'mug', [1, 0.4]); J(196, 217, 0.52, 'candle'); 
        const q = Motion.rng('mfir'); for (let i = 0; i < 150; i++) { const x = 136 + 104 * q(), y = 217 + 0.03 * (x - 136) + 8 * q(), a = -0.4 + 3.6 * q(), L = 7 + 9 * q(); line(g, [[x, y], [x + Math.cos(a) * L, y + Math.sin(a) * L * 0.8]], 1.7, ['#0f1206', '#26300f', '#4c4a1a'][i % 3], 1, 0.3, 0.2); } for (const [x, y] of [[150, 224], [178, 228], [218, 227], [226, 231]]) { dot(g, x, y, 3, 3, 0, '#7a160e'); dot(g, x + 0.5, y + 0.8, 1.8, 1.6, 0, '#e85a2a'); }
    }
    function hearth(g) {
        form(g, [[-120, 436, 1], [2, 438], [200, 446, 1], [268, 482, 1], [120, 480], [-120, 474, 1]], { fill: '#7a3c18', grain: 0.24, layers: [{ mass: [[0, 436], [190, 446], [200, 472], [10, 468]], blur: 12, color: '#f59a44', a: 0.85, spray: 0.4 }, { paint: (c) => { line(c, [[74, 438], [80, 460], [92, 480]], 2, INK, 0.7, 0.5, 0.4); line(c, [[168, 444], [184, 462], [206, 482]], 2, INK, 0.7, 0.5, 0.4); } }] });
        form(g, [[-120, 474, 1], [120, 480], [268, 482, 1], [264, 497, 1], [120, 495], [-120, 489, 1]], { fill: '#2a1206', grain: 0.2, layers: [{ edge: [0, -2], blur: 0.6, color: '#e08a40', a: 0.7 }] });
    }
    // flames: tongues that lean and lick, one drawing every two frames
    function hallFire(g, t) {
        const q = Film.twos(t), k = Film.flick(t, 2); g.save();
        glow(g, 92, 380, 330, '#ff7a26', 0.42 * k); g.clip(P.shape(MOUTH));
        const tongue = (x, y, h, w, p, c, layers) => { const a = Math.sin(q * 7.3 + p), z = Math.sin(q * 11.7 + p * 2.1), H = h * (0.84 + 0.16 * a + 0.08 * z), d = w * (0.3 * a + 0.22 * z), e = w * 0.34 * Math.sin(p * 3); form(g, [[x - w * 0.4, y], [x - w * 0.6, y - H * 0.22], [x - w * 0.34 + d * 0.2, y - H * 0.46], [x - w * 0.2 + d * 0.7 + e * 0.6, y - H * 0.72], [x + d + e, y - H, 1], [x + w * 0.12 + d * 0.8 + e * 0.7, y - H * 0.7], [x + w * 0.18 + d * 0.3, y - H * 0.5], [x + w * 0.56, y - H * 0.24], [x + w * 0.42, y]], { fill: c, grain: 0.05, layers }); };
        for (const [x, h, w, p] of [[24, 74, 34, 5.4], [52, 104, 44, 0], [88, 142, 56, 1.7], [126, 118, 46, 3.1], [156, 78, 34, 4.6]]) tongue(x, 434, h, w, p, '#d9480e', [{ edge: [0, 40], blur: 22, color: '#ff8a26', a: 1 }]);
        for (const [x, h, w, p] of [[40, 56, 26, 2.6], [66, 78, 32, 0.6], [98, 104, 38, 2.2], [130, 76, 30, 3.9], [152, 46, 20, 5]]) tongue(x, 432, h, w, p, '#ff8f2a', [{ edge: [0, 30], blur: 15, color: '#ffd06a', a: 1 }]);
        for (const [x, h, w, p] of [[70, 40, 18, 1.2], [98, 62, 22, 0.4], [126, 42, 17, 2.8]]) tongue(x, 430, h, w, p, '#ffd87a', [{ edge: [0, 16], blur: 7, color: '#fff6d0', a: 1 }]);
        for (const [a, b, w] of [[[150, 414], [58, 434], 17], [[20, 431], [128, 437], 20], [[104, 426], [176, 440], 17]]) { const d = Math.atan2(b[1] - a[1], b[0] - a[0]), n = [-Math.sin(d), Math.cos(d)].map((v) => v * w / 2 * (b[0] > a[0] ? 1 : -1)); form(g, [[a[0] - n[0], a[1] - n[1], 1], [b[0] - n[0], b[1] - n[1], 1], [b[0] + n[0], b[1] + n[1], 1], [a[0] + n[0], a[1] + n[1], 1]], { fill: '#2a0d04', grain: 0.2, layers: [{ edge: [0, -5], blur: 2, color: '#ff8a2e', a: 0.95, spray: 0.3 }, { edge: [0, -1.4], blur: 0.4, color: '#ffdc8a', a: 0.9 }, { paint: (c) => { const r = Motion.rng('lg' + w + a[0]); for (let i = 0; i < 7; i++) { const u = r(), x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u) + (r() - 0.3) * w * 0.5; line(c, [[x, y], [x + 7, y + 1.4], [x + 13, y + 0.6]], 1.6, i % 2 ? '#ff7a22' : '#0b0301', 0.9); } } }] }); form(g, ell(b[0], b[1], w * 0.26, w * 0.5, d), { fill: '#8a3a12', grain: 0.12, layers: [{ mass: ell(b[0], b[1], w * 0.12, w * 0.26, d), blur: 0.8, color: '#ffa040' }, { edge: [-1.2, -1], blur: 0.4, color: '#ffc870', a: 0.8 }] }); }
        for (let i = 0; i < 9; i++) { const f = (q * (0.5 + 0.09 * i) + i * 0.37) % 1; g.globalAlpha = (1 - f) * 0.9; dot(g, 60 + 9 * i + 10 * Math.sin(q * 3 + i), 400 - 130 * f, 1.5, 1.5, 0, '#ff9a3c'); }
        g.restore();
    }
    // what they came in with, on a peg at our shoulder: nearly black, the snow of the wood still on it
    function coats(g) {
        g.save(); g.translate(26, 0); const N = (pts, o) => near(g, pts, { l: [-1, -0.15], w: 14, rw: 1.8, lit: '#4a230d', rim: '#c98440', ...o });
        N([[1500, -90, 1], [1720, -90, 1], [1720, 40, 1], [1584, 36], [1500, 26, 1]], { l: [0, 1], w: 8 });
        N([[1604, 30, 1], [1586, 60], [1560, 84], [1552, 150], [1562, 260], [1550, 380], [1540, 470, 1], [1580, 486], [1720, 480, 1], [1720, 30, 1]], { fill: '#100709', more: [{ mass: [[1580, 200], [1596, 300], [1590, 500], [1572, 500], [1576, 320]], blur: 6, color: '#040102', a: 0.9 }, { mass: [[1606, 120], [1720, 100], [1720, 500], [1616, 500], [1606, 300]], blur: 14, color: '#060203', a: 0.8 }] });
        N([[1558, 100, 1], [1538, 128], [1530, 210], [1538, 300], [1530, 356, 1], [1562, 364, 1], [1570, 290], [1572, 200], [1574, 110]], { fill: '#120809' });
        // a scarf nobody has wrung out
        form(g, [[1578, 58, 1], [1568, 110], [1578, 200], [1570, 300, 1], [1592, 306, 1], [1600, 206], [1596, 110], [1602, 50, 1]], { fill: '#4a1010', grain: 0.2, layers: [{ edge: [-6, 0], blur: 3, color: '#b83a20', a: 0.85, spray: 0.5 }, { edge: [-1.4, 0], blur: 0.4, color: '#ffa468', a: 0.8 }, { paint: (c) => { for (const y of [262, 276, 288]) line(c, [[1566, y], [1582, y + 3], [1600, y + 1]], 3.4, '#d9a060', 0.7, 0.5, 0.6); } }] });
        for (let i = 0; i < 6; i++) line(g, [[1571 + i * 4, 302], [1570 + i * 4.2, 312], [1572 + i * 4, 322]], 2, i % 2 ? '#5a1612' : '#a83a22', 1, 0.3, 0.3);
        for (const pts of [[[1540, 122], [1552, 98], [1574, 80], [1590, 62], [1606, 48], [1612, 58], [1594, 78], [1572, 96], [1556, 118], [1546, 138]]]) form(g, pts, { fill: '#8a7466', grain: 0.26, layers: [{ edge: [-4, -3], blur: 1.6, color: '#ffe2b4', a: 0.85, spray: 0.4 }, { edge: [4, 5], blur: 3, color: '#3a3440', a: 0.8, spray: 0.4 }] });
        g.restore();
    }

    // --- the table and everything on it --------------------------------------------------------------
    const BOWL2 = T(0.958, 0.7), BK = ts(BOWL2[1]) / 300;                                // her bowl: full, and nobody before it
    function hallTable(g, o = {}) {
        const N = (u, dh = 0, v = 1) => { const p = T(u, v); return [p[0], p[1] + ts(p[1]) * dh]; };
        // the dark under it, and its shadow towards us
        const F = [-120, 380, 1720, 1000];
        wash(g, F, [[330, 540], [1130, 700], [1150, 800], [1060, 868], [800, 800], [420, 700], [100, 620], [90, 560]], '#240e05', 0.84, 20, { mode: 'multiply', spray: 0.4 });
        const leg = (u, v, dim) => { const p = T(u, v), s = ts(p[1]), y0 = p[1] + 6, y1 = hy(s, 0), w = 0.045 * s; for (const d of [-1, 1]) piece(g, [[p[0] + d * w * 0.4 - w, y0, 1], [p[0] + d * w * 0.4 + w, y0, 1], [p[0] + d * 0.2 * s + w * 0.8, y1, 1], [p[0] + d * 0.2 * s - w * 0.9, y1, 1]], dim ? '#1a0a03' : '#2e1406', { l: [1, -0.1], w: 0.022 * s, lit: dim ? null : '#7a4019', litA: 0.6, core: 0.35, rim: dim ? null : '#d08a42', rimA: 0.75, rw: 1.1 }); rod(g, [[p[0] - 0.13 * s, hy(s, 0.3)], [p[0] + 0.14 * s, hy(s, 0.31)]], 0.05 * s, dim ? '#1a0a03' : '#2a1206', dim ? '#2a1206' : '#a8622a', 0.6); };
        for (const u of [0.12, 0.42, 0.7, 0.93]) leg(u, 0.12, true);
        form(g, [N(0.015, 0.03), N(0.985, 0.03), N(0.98, 0.16), N(0.5, 0.17), N(0.02, 0.15)].map((p) => [...p, 1]), { fill: '#1f0c04', grain: 0.2, layers: [{ mass: [N(0.62, 0), N(1, 0), N(1, 0.2), N(0.72, 0.2)], blur: 16, color: '#5a2c10', a: 0.7, spray: 0.4 }] });
        for (const u of [0.06, 0.36, 0.66, 0.95]) leg(u, 0.93);
        // four long boards
        for (const [a, b, c, k] of [[0, 0.24, '#8a4c1e', 1], [0.24, 0.52, '#a05c26', 2], [0.52, 0.77, '#955422', 1], [0.77, 1, '#a45e28', 1]]) board(g, 'long' + a, [T(0, b), T(0, a), T(1, a), T(1, b)], c, { s: -1, dk: '#4a2008', lt: '#ffce84', lines: 16, knots: k, core: 0.4, edge: 0.5, grainA: 0.65, split: 0 });
        const TOP = { on: TB.map((p) => [...p, 1]) }, TBX = [100, 360, 1170, 566];
        for (const [x, , s, y] of cpos) wash(g, TBX, ell(x, y + 4, 96 * s, 26 * s), '#ffa040', 0.6, 14, { spray: 0.35, ...TOP });
        wash(g, TBX, [[940, 520], [980, 470], [1060, 452], [1160, 456], [1100, 560], [1000, 550]], '#ffb452', 0.6, 20, { spray: 0.3, ...TOP });
        // the near edge, thumbed and notched
        const E0 = [], E1 = []; { const r = Motion.rng('hedge'); for (let i = 0; i <= 16; i++) { const u = i / 16; E0.push(N(u, -0.002)); const p = N(u, 0.052 + 0.006 * (r() - 0.5)); E1.push([p[0], p[1]]); } }
        piece(g, [...E0, ...E1.reverse()].map((p, i) => (i % 17 ? p : [...p, 1])), '#5e3012', { l: [0, -1], w: 5, lit: '#d08a42', rim: '#ffd890', core: 0.7, more: [{ paint: (c) => { const r = Motion.rng('he'); for (let i = 0; i < 60; i++) { const u = r() * 0.96, a = N(u, 0.012 + 0.03 * r()), b = N(u + 0.03, 0.012 + 0.03 * r()); line(c, [a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.6], b], 1.2, '#2a1006', 0.7); } } }] });
        // the cloth kept for her place: laid cornerwise, one corner over the edge, a red border sewn by hand
        cloth(g);
        // fir down the middle
        { const r = Motion.rng('spr'); for (let i = 0; i < 380; i++) { const u = 0.03 + 0.8 * r(), v = 0.5 + 0.05 * Math.sin(u * 20) + (r() - 0.5) * 0.1, p = T(u, v), s = ts(p[1]) / 300, a = r() * TAU, L = (10 + 14 * r()) * s; line(g, [p, [p[0] + Math.cos(a) * L, p[1] + Math.sin(a) * L * 0.38 - 2 * s]], 2.4 * s, ['#141807', '#2a3511', '#5a5a20'][i % 3], 1, 0.3, 0.2); } }
        const all = [...LAID, ...CANDLES.map(([u, v, k, h], i) => [u, v, 'candle', k, i, h])].map((q) => [...T(q[0], q[1]), ...q.slice(2)]).sort((a, b) => a[1] - b[1]);
        for (const [x, y, what, k, seed = 0, h] of all) {
            const s = ts(y) / 300 * k; let near = null; for (const c of cpos) { const d = Math.hypot(c[0] - x, (c[3] - y) * 2); if (d > 4 && (!near || d < near[0])) near = [d, c]; }
            const l = [clamp((near[1][0] - x) / 60, -1, 1), -0.75], w = { goose: 90, tureen: 52, loaf: 48, braid: 84, ring: 62, pot: 50, cheese: 54, apples: 44, pie: 48, plate: 38, bowl: 0, mug: 16, jug: 30, bottle: 16, glass: 10, nuts: 0, candle: 20 }[what];
            if (w) shade(g, x - l[0] * w * 0.3 * s, y + 2 * s, w * 1.12 * s, Math.max(5, w * 0.17) * s, '#4a1c08');
            g.save(); g.translate(x, y); g.scale(s, s); FOOD[what](g, l, seed, h); g.restore();
        }
        // her bowl, clean; her spoon; a sprig with a red thread
        const s = BK; if (o.bowl !== false) hallBowl(g);
        const q = T(0.984, 0.8); spoon(g, q[0] + 8, q[1] + 4, -2.72, 0.66 * s); { const c = T(0.893, 0.7); g.save(); g.translate(c[0], c[1]); g.rotate(-0.5); g.transform(1, 0, 0, 0.7, 0, 0); g.scale(s, s); const r = Motion.rng('hers'); line(g, [[-30, 3], [0, 0], [34, -5]], 2.4, '#2a1a08', 1); for (let i = 0; i < 26; i++) for (const d of [-1, 1]) { const x = -26 + i * 2.4; line(g, [[x, 2 - x * 0.09], [x + 7, 2 - x * 0.09 + d * (4 + 3 * r())]], 2, d < 0 ? '#5a6426' : '#1e2a0e', 1, 0.3, 0.2); } line(g, [[-6, -6], [-3, 1], [-7, 8]], 3, '#c8371f', 1, 0.5, 0.4); line(g, [[-4, 2], [-14, 10], [-10, 15]], 2, '#c8371f', 1); g.restore(); }
    }
    const hallBowl = (g, part) => soup(g, BOWL2[0], BOWL2[1], BK, false, part);
    function cloth(g) {
        const A = [T(0.845, 0.52), T(0.93, 0.08), T(0.998, 0.42), T(0.955, 1)], s = 380;
        const hang = [[...T(0.905, 1), 1], [T(0.955, 1)[0] - 4, T(0.955, 1)[1] + 58], [T(0.96, 1)[0] + 2, T(0.96, 1)[1] + 66, 1], [T(0.975, 1)[0] - 2, T(0.975, 1)[1] + 40], [...T(0.997, 1), 1]];
        // on the table
        const on = [[...A[0], 1], [...T(0.885, 0.28)], [...A[1], 1], [...T(0.968, 0.22)], [...A[2], 1], [...T(0.997, 1), 1], [...T(0.905, 1), 1]];
        shade(g, 1040, 512, 84, 40, '#7a3a14');
        form(g, on, { fill: '#e6b87c', grain: 0.18, layers: [{ mass: [T(0.86, 0.5), T(0.92, 0.14), T(0.95, 0.3), T(0.92, 0.6), T(0.92, 1), T(0.88, 0.9)], blur: 14, color: '#ffeab8', a: 0.9, spray: 0.3 }, { mass: [T(0.97, 0.3), T(1, 0.4), T(1, 1), T(0.975, 1), T(0.98, 0.6)], blur: 6, color: '#b07a44', a: 0.7 }, { paint: (c) => { line(c, [T(0.87, 0.52), T(0.93, 0.5), T(0.996, 0.44)], 1.6, '#a86a34', 0.55); line(c, [T(0.93, 0.12), T(0.945, 0.5), T(0.952, 1)], 1.6, '#a86a34', 0.5); for (const [a, b, n] of [[T(0.853, 0.53), T(0.93, 0.13), 13], [T(0.93, 0.13), T(0.99, 0.42), 11], [T(0.853, 0.53), T(0.912, 0.99), 11]]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); line(c, [[x - 2.6, y - 1.6], [x + 2.6, y + 1.6]], 1.6, '#b8301c', 1, 0.5, 0.6); line(c, [[x - 2.6, y + 1.6], [x + 2.6, y - 1.6]], 1.6, '#b8301c', 1, 0.5, 0.6); } } }, { edge: [-1.4, -1.2], blur: 0.4, color: '#fff6d8', a: 0.9 }] });
        // over the edge
        form(g, hang, { fill: '#c98f54', grain: 0.2, layers: [{ mass: [[T(0.905, 1)[0], T(0.905, 1)[1]], T(0.94, 1), [T(0.955, 1)[0], T(0.955, 1)[1] + 60], [T(0.94, 1)[0], T(0.94, 1)[1] + 50]], blur: 5, color: '#f0c488', a: 0.8, spray: 0.3 }, { mass: [T(0.975, 1), T(1, 1), [T(0.97, 1)[0], T(0.97, 1)[1] + 60], [T(0.968, 1)[0], T(0.968, 1)[1] + 30]], blur: 4, color: '#7a4520', a: 0.8 }, { edge: [0, -5], blur: 1.6, color: '#fff0c4', a: 0.85 }, { paint: (c) => { const P0 = [T(0.912, 1)[0], T(0.912, 1)[1] + 4], P1 = [T(0.96, 1)[0] + 1, T(0.96, 1)[1] + 57], P2 = [T(0.992, 1)[0], T(0.992, 1)[1] + 4]; for (const [a, b, n] of [[P0, P1, 9], [P1, P2, 8]]) for (let i = 0; i < n; i++) { const t = (i + 0.5) / n, x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t); line(c, [[x - 2.6, y - 2], [x + 2.6, y + 2]], 1.6, '#a82818', 1, 0.5, 0.6); line(c, [[x - 2.6, y + 2], [x + 2.6, y - 2]], 1.6, '#a82818', 1, 0.5, 0.6); } } }] });
    }

    // the chair kept for her: three slats, a star cut in the top one, a red cushion tied on. pulled 0…1: drawn back for her
    const hallChair = (g, pulled = 0, part, at, sat) => { const [x, y, k] = at ?? [HSEAT[0] + 40 * pulled, HSEAT[1] + 306 * HSEAT[2] + 4 * pulled, HSEAT[2]]; g.save(); g.translate(x, y); g.scale(-k, k);
        ladder(g, part, { sat, squash: (c) => piece(c, [[-156, -282], [-154, -303], [-112, -313], [-20, -306], [66, -297], [104, -290], [118, -276], [106, -258], [-20, -266]], '#a02a1c', { l: [0.6, -1], w: 9, lit: '#f0683a', rim: '#ffc890', core: 0.8, dark: '#3a0808', more: [{ mass: [[-160, -320], [120, -300], [120, -290], [-20, -300], [-160, -308]], blur: 5, color: '#4a0a0a', a: 0.7 }] }), fill: '#6b3513', deep: '#331507', slat: '#5e2b0e', lit: '#e09446', rim: '#ffd890', l: [1, -0.45], cold: '#2a5f8a', star: true, slats: [[-640, 58], [-540, 48], [-446, 40]], sag: [7, -5, 5], rush: '#a87034', cushion: (c) => {
            shade(c, 2, -300, 140, 34, '#5a2408');
            piece(c, [[-150, -292], [-142, -312], [-112, -340], [-88, -356], [20, -358], [138, -346], [156, -330], [140, -306], [106, -276], [92, -266], [-20, -272], [-138, -276]], '#a02a1c', { l: [1, -0.8], w: 13, lit: '#f0683a', rim: '#ffc890', core: 0.75, dark: '#3a0808', more: [{ mass: [[-70, -338], [20, -350], [124, -338], [90, -312], [-20, -306], [-90, -314]], blur: 12, color: '#dc4a2c', a: 0.85, spray: 0.2 }, { mass: [[-150, -290], [-20, -288], [96, -282], [140, -304], [100, -262], [-20, -262], [-150, -270]], blur: 4, color: '#6b120e', a: 0.8 }, { paint: (q) => { line(q, [[-146, -288], [-20, -286], [94, -280], [150, -322]], 2.4, '#ff9a62', 0.7, 0.5, 0.2); dot(q, 6, -324, 8, 4.4, 0, '#4a0c0a'); dot(q, 7, -325.4, 4, 1.8, 0, '#ff9a62'); for (const p of [[-66, -340], [-62, -308], [66, -306], [78, -340]]) line(q, [[6, -324], [lerp(6, p[0], 0.5), lerp(-324, p[1], 0.5) + 1], p], 3.4, '#5a100c', 0.6, 0.15, 0.1); } }] }); } }); g.restore(); };

    // --- lights: lanterns, flames, breath of the room ---------------------------------------------------
    function lanterns(g, t) { HL.forEach(([x, y, s], i) => { const k = Film.flick(t, i * 1.9), a = 0.012 * Math.sin(t * 1.1 + i); g.save(); g.translate(x, y - 70 * s); rod(g, [[-2, -260], [-1, -100], [0, 4]], 3.4 * s + 0.6, '#1c0b03', '#8a5024', 0.6); g.rotate(a); g.scale(s, s); glow(g, 0, 100, 250, '#ff9a3c', 0.5 * k); Motion.sprite('rooms:tin', { x: -60, y: -10, w: 120, h: 175 }, Math.max(0.25, Math.hypot(g.getTransform().a, g.getTransform().b)), (c) => tin(c)).draw(g); glow(g, 0, 104, 74, '#ffe2a0', 0.62 * k); g.restore(); }); }
    function flames(g, t) { cpos.forEach(([x, y, s], i) => { const k = Film.flick(t, i * 2.7 + 1), d = 1.6 * Math.sin(Film.twos(t) * 9 + i * 2); glow(g, x, y - 8 * s, 120 * s, '#ff9a3c', 0.5 * k); g.save(); g.translate(x, y); g.scale(s, s * (0.7 + 0.3 * k)); form(g, [[d, -27, 1], [6, -12], [7.4, -2], [0, 6], [-7.2, -2], [-5.4, -12]], { fill: '#ffc24a', grain: 0, layers: [{ mass: [[0, -14], [4, -4], [0, 4], [-4, -4]], blur: 1.4, color: '#fffbe4' }] }); g.restore(); glow(g, x, y - 5 * s, 30 * s, '#fff0c0', 0.7 * k); }); }
    const hallLight = (g, k = 1) => { glow(g, 740, 340, 680, '#ff8a30', 0.3 * k, 0.5); glow(g, 1206, 300, 380, '#ff9a3c', 0.3 * k); };
    const pool = (g, k = 1) => glow(g, 1270, 868, 300, '#ffa048', 0.4 * k, 0.22);

    // --- in front: the sideboard with the lanterns that came through the wood, now out; two shovels; a beam ----
    function hallFront(g) {
        const N = (pts, o) => near(g, pts, { w: 12, l: [0.5, -1], ...o });
        for (const [x, y, a, k] of [[24, 604, -0.1, 0.92], [96, 640, 0.07, 1]]) { g.save(); g.translate(x, y); g.rotate(a); g.scale(k, k); const o = { l: [Math.cos(a), -0.5], rw: 1.5 };
            N([[-6, 0, 1], [6, 0, 1], [7, 320, 1], [-7, 320, 1]], { ...o, w: 4 }); N([[-38, -104, 1], [0, -112], [40, -106, 1], [42, -40], [34, -6], [12, 12], [8, 40, 1], [-8, 40, 1], [-12, 12], [-34, -8], [-42, -44]], { ...o, w: 9, more: [{ mass: [[-40, -108, 1], [42, -112, 1], [42, -92, 1], [-40, -88, 1]], color: '#3a2a22', a: 0.8 }, { mass: [[-8, -60], [8, -60], [10, 40], [-10, 40]], blur: 6, color: '#040100', a: 0.8 }] });
            form(g, [[-36, -92], [-20, -100], [2, -97], [24, -103], [37, -92], [30, -78], [14, -82], [0, -70], [-14, -80], [-28, -76]], { fill: '#6b584c', grain: 0.26, layers: [{ edge: [3, -4], blur: 1.6, color: '#f0c896', a: 0.8, spray: 0.4 }, { edge: [-3, 4], blur: 2, color: '#1c1210', a: 0.8 }] }); g.restore(); }
        // sideboard top
        N([[-120, 792, 1], [470, 776, 1], [596, 800], [628, 822, 1], [622, 840], [-120, 850, 1]], { fill: '#120703', l: [0.3, -1], w: 14, lit: '#5a2c10', rim: '#d08a40', more: [bark('sb', -100, 520, 792, 836, 40, false)] });
        N([[-120, 840, 1], [600, 832, 1], [588, 1000, 1], [-120, 1000, 1]], { fill: '#080301', rim: null, lit: null });
        const L = (x, y, s, a = 0) => { shade(g, x, y, 46 * s, 10 * s, '#1a0803'); g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.translate(0, -151); tin(g, false); g.restore(); };
        L(150, 806, 1.22); L(286, 812, 0.98, 0.02); L(394, 806, 1.12); L(498, 816, 0.86, -0.02);
        g.save(); g.translate(44, 0); coats(g); g.restore();
        // a beam overhead
        g.save(); form(g, [[-120, -90, 1], [1720, -90, 1], [1720, 6, 1], [1300, 14], [1010, 24], [700, 20], [420, 32], [120, 26], [-120, 36, 1]], { fill: '#0a0401', grain: 0.2, layers: [bark('hb', -100, 1600, -40, 24, 50, false), { edge: [0, 9], blur: 5, color: '#4a230c', a: 0.85, spray: 0.6 }, { edge: [0, 2], blur: 0.8, color: '#b06c30', a: 0.7, spray: 0.4 }] }); g.restore();
    }

    root.Hall = { SEAT: HSEAT, BOWL: [...BOWL2, BK], bowl: hallBowl, steamAt: (g, t, x, y, h = 90, a = 0.3) => steam(g, x, y, h, t, a, '#ffe0b0', 5), LANTERNS: HL, CANDLES: cpos, T, ts, back: hallBack, table: hallTable, chair: hallChair, lanterns, flames, fire: hallFire, snow: hallSnow, light: hallLight, pool, front: hallFront, tin, food: FOOD, at: hy,
        steam: (g, t) => { const p = T(0.6, 0.42), q = T(0.05, 0.72); steam(g, p[0], p[1] - 90, 80, t, 0.2); steam(g, q[0], q[1] - 40, 60, t, 0.2, '#ffd9a0', 4); },
        };
})(window);
