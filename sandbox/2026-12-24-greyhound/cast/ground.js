// The mother on the ground: she stands, walks, bends, sits, brakes, pulls, leaps.
//
// One standing greyhound is drawn here once (REST: proportions measured on photographs of
// greyhounds side on, scaled to the gallop's legs and head) with every point of its contours
// hung on the bones under it. A pose moves the bones: the feet are put where they stand and the
// joints between are solved, so that bones never change length and feet never slide. What lies
// down or folds up is drawn by hand on the same frame (`lieLick`, `lieFlat`, out of `lying`).
//
// The ground is y = 200 in every drawing of this file and `at` = [195, 200]; what lies (from `lying`): [213, 208].
//
// Options (Cast.dog's `head` and `pose`): head { rot (replaces the pose's own), tilt (added to it), ear, eye, gape };
// pose { neck: [low, high] } degrees added to the two halves of the neck (+ lowers the head; not for what lies).
// A drawing also gives `nose` [x, y] and, in pull1–2, `teeth`: where the lever goes.
(() => {
    const { cos, sin, hypot, atan2, sqrt, min, max, PI } = Math, G = 200, deg = PI / 180;
    // ---- bones -------------------------------------------------------------------------
    // a transform: { a: angle, p: rest pivot, q: where the pivot goes }
    const turn = (T, [x, y]) => { const c = cos(T.a), s = sin(T.a), u = x - T.p[0], v = y - T.p[1]; return [T.q[0] + u * c - v * s, T.q[1] + u * s + v * c]; };
    const fixed = (p, q, a) => ({ p, q, a });
    // a point tagged with a bone number (2.4: between bone 2 and bone 3)
    function hang(T, pt, b) { const i = max(0, min(T.length - 1, Math.floor(b))), f = b - i, A = turn(T[i], pt); if (f < 1e-3 || i + 1 >= T.length) return A; const B = turn(T[i + 1], pt); return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f]; }
    const angle = (T, b) => { const i = max(0, min(T.length - 1, Math.floor(b))), f = b - i; return f && T[i + 1] ? T[i].a + (T[i + 1].a - T[i].a) * f : T[i].a; };
    // the contour's points [x, y, bone, corner?], bumps [x, y, rx, ry, angle, height, bone], soft joints [x, y, r, bone]
    const skin = (T, pts) => pts.map(([x, y, b = 0, c]) => [...hang(T, [x, y], b), ...(c ? [1] : [])]);
    const skinB = (T, l) => l.map(([x, y, rx, ry, r, H, b = 0]) => [...hang(T, [x, y], b), rx, ry, r + angle(T, b), H]);
    const skinS = (T, l) => l.map(([x, y, r, b = 0]) => [...hang(T, [x, y], b), r]);
    // a joint folded far makes its inner side cross itself: the small loop is cut off, the crossing stays as the crease
    function crease(p, limit = 260) {   // limit: twice the area of the largest loop to cut (a folded wrist's paw is no loop)
        for (let guard = 0; guard < 6; guard++) {
            const n = p.length; let hit = null;
            for (let i = 0; i < n && !hit; i++) for (let m = Math.min(16, n - 3); m >= 2; m--) {
                const j = (i + m) % n, a = p[i], b = p[(i + 1) % n], c = p[j], d = p[(j + 1) % n], rx = b[0] - a[0], ry = b[1] - a[1], sx = d[0] - c[0], sy = d[1] - c[1], k = rx * sy - ry * sx; if (Math.abs(k) < 1e-6) continue;
                const t = ((c[0] - a[0]) * sy - (c[1] - a[1]) * sx) / k, u = ((c[0] - a[0]) * ry - (c[1] - a[1]) * rx) / k;
                let ar = 0; for (let k = 1; k < m; k++) { const f = p[(i + k) % n], e = p[(i + k + 1) % n]; ar += (f[0] - a[0]) * (e[1] - a[1]) - (e[0] - a[0]) * (f[1] - a[1]); }
                if (t > 0 && t < 1 && u > 0 && u < 1 && Math.abs(ar) < limit) { hit = [i, m, [a[0] + rx * t, a[1] + ry * t]]; break; }
            }
            if (!hit) return p;
            const [i, m, x] = hit, q = []; for (let k = 0; k < n - m; k++) q.push(p[(i + m + 1 + k) % n]); while (q.length > 8 && hypot(q[0][0] - x[0], q[0][1] - x[1]) < 5) q.shift(); while (q.length > 8 && hypot(q[q.length - 1][0] - x[0], q[q.length - 1][1] - x[1]) < 5) q.pop(); q.push(x); p = q;
        }
        return p;
    }
    const dir = (a, b) => atan2(b[1] - a[1], b[0] - a[0]);
    // the joint between a and c, bones l1 and l2, on side s; a leg asked too far is stretched straight
    function bend(a, c, l1, l2, s) {
        const d = hypot(c[0] - a[0], c[1] - a[1]), D = min(d, (l1 + l2) * 0.9995), m = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = sqrt(max(0, l1 * l1 - m * m)), u = [(c[0] - a[0]) / d, (c[1] - a[1]) / d], k = d / D;
        return [a[0] + u[0] * m * k - u[1] * h * s, a[1] + u[1] * m * k + u[0] * h * s];
    }

    // ---- the standing greyhound ----------------------------------------------------------
    // Trunk and neck. Bones: 0 pelvis, 1 loin, 2 ribcage, 3 lower neck, 4 upper neck and head.
    const J = { loin: [150, 44], ribs: [196, 46], neck: [264, 46], nape: [286, 8] };
    const TRUNK = [[102, 56, 0], [107, 43, 0], [120, 32.4, 0], [140, 25.4, 0.4], [163, 21.6, 1], [186, 21.8, 1.5], [208, 24.8, 2], [229, 25, 2], [246, 21, 2.1], [260, 11.6, 2.6], [273, -1.4, 3.1], [284, -16, 3.6], [294, -32, 4],
        [309, -32, 4], [318.6, -18, 4], [317, -2, 3.8], [309, 13, 3.3], [302.6, 28, 2.6], [301, 43, 2.2], [303.4, 57, 2], [303, 71, 2], [297, 86, 2], [286, 98, 2], [270, 105.6, 2], [251, 108.4, 2], [231, 106, 2], [212, 99, 2], [195, 89.6, 1.7], [180, 81, 1.2], [166, 76.4, 0.8], [154, 81, 0.4], [142, 96, 0], [124, 102, 0], [108, 92, 0], [101, 74, 0]];
    const TRUNK_B = [[205, 32, 58, 4, 0.03, 1.6, 1.8], [250, 68, 40, 24, 0.1, 3, 2], [262, 34, 5, 26, 0.5, 1.5, 2.3], [290, 20, 26, 4, -1, -1.3, 3], [172, 54, 26, 10, 0.1, -2.4, 1.1], [286, 72, 12, 16, 0.3, 1.4, 2],
        [210, 74, 3.2, 15, 0.36, 0.68, 2], [221, 77, 3.2, 16, 0.32, 0.68, 2], [232, 79, 3.2, 16, 0.28, 0.68, 2], [243, 80, 3.2, 15, 0.22, 0.56, 2], [199, 69, 3.2, 13, 0.4, 0.5, 2]];
    const SPOT = [[121, 25, 0], [146, 18, 0.5], [172, 16, 1.1], [188, 18, 1.6], [191, 30, 1.6], [180, 41, 1.3], [166, 44, 0.9], [153, 53, 0.4], [137, 52, 0], [126, 45, 0], [118, 35, 0]];
    const JACKET = [[262, 2, 2.6], [258.6, 20, 2.3], [263, 35, 2.1], [274, 46.6, 2], [290, 54, 2], [309, 58, 2], [308, 90, 2], [288, 106, 2], [270, 112, 2], [250, 116, 2], [230, 114, 2], [212, 108, 2], [203, 92, 2], [199, 72, 2], [197, 52, 2], [198, 34, 2], [204, 18, 2], [234, 14, 2.1]];
    const HOLE = [[246, 112, 2], [245, 96, 2], [252, 80, 2], [266, 70.6, 2], [281, 74, 2], [290.6, 86, 2], [291, 104, 2], [262, 120, 2]];
    const NUM = [225, 62, 2];
    // Hind leg. Bones: 0 pelvis, 1 thigh, 2 gaskin, 3 the long hock, 4 paw.
    const H = { hip: [130, 58], hock: [105.5, 154], ball: [119, 190.5], tip: [133.5, 196.4], L: [54, 74] };
    const HIND = [[112, 46, 0], [127, 35, 0], [146, 37, 0], [159, 52, 0.2], [165, 68, 0.5], [168, 84, 0.9], [168.6, 98, 1.2], [164.6, 111, 1.7], [155.4, 121.6, 2], [143.6, 130.4, 2], [130.4, 139.6, 2], [119.4, 149, 2.3], [114.2, 158, 2.7], [115.2, 169, 3], [119.2, 180, 3], [124.4, 187.4, 3.5], [130.4, 191.4, 4], [134, 195, 4], [133.4, 198.6, 4], [128, 200.2, 4], [116.6, 200, 4], [111.6, 197, 3.8], [110.6, 190, 3.3], [108.4, 180, 3], [104.4, 168.4, 3], [99.6, 159.6, 2.8], [97.4, 153, 2.5], [101, 147.6, 2.2], [109, 141.6, 2], [117.6, 132.4, 2], [122.4, 122, 1.9], [119.6, 109.6, 1.4], [111.6, 96, 0.8], [104.4, 82, 0.3], [101.6, 68, 0], [104, 55, 0]];
    const HIND_B = [[138, 80, 24, 12, 1.15, 3.2, 0.6], [113, 88, 20, 5, 1.15, -1.1, 0.5], [156, 103, 14, 6, 2.1, 1.8, 1.5], [136, 121, 22, 5, 2.4, 2, 2], [111, 144.6, 15, 1.6, 2.42, -1.3, 2], [103, 153, 5, 3.4, 1.2, 1.4, 2.6], [122, 195.4, 6, 3, 0.1, 0.9, 4]];
    const HIND_S = [[130, 44, 24, 0], [152, 56, 17, 0.2], [112, 52, 12, 0]];
    // Foreleg. Bones: 0 shoulder (goes with the ribcage), 1 upper arm, 2 forearm, 3 pastern, 4 paw.
    const F = { top: [255, 50], elbow: [259, 107], wrist: [266, 171.5], ball: [271, 191], tip: [285.6, 196.6] };
    F.L = [hypot(F.elbow[0] - F.top[0], F.elbow[1] - F.top[1]), hypot(F.wrist[0] - F.elbow[0], F.wrist[1] - F.elbow[1])];
    const FORE = [[242, 58, 0], [253, 45, 0], [268, 47, 0], [279.6, 60, 0.2], [285.4, 76, 0.4], [284, 92, 0.8], [278, 106, 1.3], [274, 120, 2], [272.6, 135, 2], [271.8, 150, 2], [272.4, 163, 2.2], [272.8, 172, 2.6], [273.2, 181, 3], [277, 187.8, 3.6], [282.6, 191.6, 4], [286.2, 195.4, 4], [285.6, 198.8, 4], [280, 200.2, 4], [269, 200, 4], [264, 197.6, 3.8], [263, 190, 3.2], [261.8, 181, 2.9], [259.4, 174.6, 2.6], [260.6, 165, 2.2], [260.6, 150, 2], [259, 135, 2], [255.4, 122, 1.8], [249, 111, 1.4], [246, 100, 1], [243, 86, 0.6], [240.4, 72, 0.2]];
    const FORE_B = [[270, 72, 24, 7, 1.2, 2.6, 0.4], [258, 84, 20, 4, 1.1, -2, 0.6], [261, 104, 15, 7, 1.3, 2.4, 1.3], [267, 138, 22, 4, 1.5, 1.7, 2], [266, 171, 5, 3.4, 1.4, 1.3, 2.6], [275, 195.6, 7, 3.4, 0.2, 0.9, 4]];
    const FORE_S = [[251, 52, 28, 0], [268, 53, 27, 0], [244, 72, 17, 0.2], [282, 62, 15, 0.2]];
    const TAIL = [[108, 48, 5], [98, 59, 5], [92, 74, 4.3], [89.6, 92, 3.6], [87, 111, 3], [80.4, 128, 2.4], [70, 140, 1.8], [59, 145.6, 1]];

    // ---- a pose ----------------------------------------------------------------------------
    // o.ribs {x, y, a}: how far the ribcage is moved and turned; o.loin, o.croup: turn of loin and pelvis on top of it;
    // o.neck [low, high]; o.head { rot, dx, dy … }; o.hind, o.hindFar { ball: [x, y], up: tilt of the long hock (degrees,
    // + hock behind the ball), paw: degrees (+ toes down) }; o.fore, o.foreFar the same with the pastern, `top`: [dx, dy] of the shoulder.
    function pose(o = {}, u = {}) {
        const r = o.ribs ?? {}, ra = (r.a ?? 0) * deg, T = [];
        T[2] = fixed([230, 60], [230 + (r.x ?? 0), 60 + (r.y ?? 0)], ra);
        T[1] = fixed(J.ribs, turn(T[2], J.ribs), ra + (o.loin ?? 0) * deg); T[0] = fixed(J.loin, turn(T[1], J.loin), T[1].a + (o.croup ?? 0) * deg);
        const n = (o.neck ?? [0, 0]).map((v, i) => v + (u.neck?.[i] ?? 0)); T[3] = fixed(J.neck, turn(T[2], J.neck), ra + n[0] * deg); T[4] = fixed(J.nape, turn(T[3], J.nape), T[3].a + n[1] * deg);
        const leg = (B, L, K, S, tag, q, far) => {   // B: rest joints [top, mid, low, ball, tip]; side of the middle joint
            const base = tag === 'hind' ? T[0] : T[2], t = q.top ?? [0, 0], top = turn(base, B[0]).map((v, i) => v + t[i]), up = (q.up ?? 0) * deg, m0 = hypot(B[3][0] - B[2][0], B[3][1] - B[2][1]);
            const ball = q.ball, low = q.low ?? [ball[0] - sin(up) * m0, ball[1] - cos(up) * m0], mid = q.mid ?? bend(top, low, L[0], L[1], S), paw = (q.paw ?? 0) * deg;
            const M = [fixed(B[0], top, base.a), fixed(B[0], top, dir(top, mid) - dir(B[0], B[1])), fixed(B[1], mid, dir(mid, low) - dir(B[1], B[2])), fixed(B[2], low, dir(low, ball) - dir(B[2], B[3])), fixed(B[3], ball, paw)];
            for (let i = 1; i < 5; i++) { while (M[i].a - M[i - 1].a > PI) M[i].a -= 2 * PI; while (M[i].a - M[i - 1].a < -PI) M[i].a += 2 * PI; }
            M[0].a = base.a + (far ? 0 : 0); return { M, tip: turn(M[4], B[4]), reach: hypot(low[0] - top[0], low[1] - top[1]) / (L[0] + L[1]), mid };
        };
        const kh = bend(H.hip, H.hock, H.L[0], H.L[1], -1), HB = [H.hip, kh, H.hock, H.ball, H.tip], FB = [F.top, F.elbow, F.wrist, F.ball, F.tip];
        const hn = leg(HB, H.L, 0, -1, 'hind', o.hind ?? { ball: H.ball, up: 20.3 }), hf = leg(HB, H.L, 0, -1, 'hind', o.hindFar ?? { ball: [H.ball[0] + 12, H.ball[1] - 4], up: 20.3 }, 1);
        const fn = leg(FB, F.L, 0, 1, 'fore', o.fore ?? { ball: F.ball, up: 14.4 }), ff = leg(FB, F.L, 0, 1, 'fore', o.foreFar ?? { ball: [F.ball[0] + 10, F.ball[1] - 4], up: 14.4 }, 1);
        const at = turn(T[4], [299.6, -27]), hd = { x: at[0], y: at[1], k: 0.55, ear: 'back', ...o.head, ...u.head };
        hd.rot = (hd.rot ?? 0) + (u.head?.tilt ?? 0); if (o.head?.dx) { hd.x += o.head.dx; hd.y += o.head.dy ?? 0; }
        const h = Galga.head(hd), tail = o.tail ?? TAIL, tl = o.tailAt ? o.tailAt : tail.map(([x, y, w]) => [...turn(T[0], [x, y]), w]); if (o.tailAt) tl.unshift([...turn(T[0], [109, 47]), 5]);
        const parts = [
            { n: 'tail', p: Galga.tube(tl), soft: [[tl[0][0], tl[0][1], 12]] },
            { n: 'foreFar', far: 1, p: crease(skin(ff.M, FORE)), bumps: skinB(ff.M, FORE_B.filter((b) => b[6] >= 1.3)) },
            { n: 'hindFar', far: 1, p: crease(skin(hf.M, HIND.filter((_, i) => !o.hindFar?.drop?.includes(i))), 2400), bumps: skinB(hf.M, HIND_B.filter((b) => b[6] >= 1.5 && b[5] > 0)) },
            { n: 'body', flat: 0.1, p: throat(skin(T, TRUNK), n[0] + n[1] * 0.5, h, T[4].a - hd.rot + 0.1), bumps: skinB(T, TRUNK_B) },
            { n: 'hind', p: crease(skin(hn.M, HIND.filter((_, i) => !o.hind?.drop?.includes(i))), 2400), soft: skinS(hn.M, HIND_S), bumps: skinB(hn.M, HIND_B) },
            { n: 'fore', p: crease(skin(fn.M, FORE)), soft: skinS(fn.M, FORE_S), bumps: skinB(fn.M, FORE_B) },
            ...h.parts,
        ];
        const feet = [['hindFar', hf], ['foreFar', ff], ['hind', hn], ['fore', fn]].map(([n, l]) => [n, ...l.tip, l.M[4].a + 0.06, 1]);
        const num = hang(T, NUM, NUM[2]), d = { at: o.at ?? [195, G], feet, parts, cap: h.cap, spots: [skin(T, SPOT)], jacket: { p: skin(T, JACKET), hole: skin(T, HOLE), num: { x: num[0], y: num[1], k: 1, rot: T[2].a + 0.02 } }, face: h.face };
        d.nose = h.face.P([[100, 22]])[0]; if (o.after) o.after(d, { T, hn, hf, fn, ff, h });
        d.box = frame(d); d.dev = { T, hn, hf, fn, ff }; return d;
    }
    // the box around everything there is, with air for the muzzle's wires
    function frame(d) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of d.parts) for (const [x, y] of p.p) { x0 = min(x0, x); y0 = min(y0, y); x1 = max(x1, x); y1 = max(y1, y); } x0 = Math.floor(x0 - 9); y0 = Math.floor(y0 - 9); return [x0, y0, Math.ceil(x1 + 12 - x0), Math.ceil(y1 + 9 - y0)]; }
    // the throat of a lowered neck: one line from the jaw to the breastbone, a little hollow
    const A0 = TRUNK.findIndex((p) => p[0] === 317), A3 = TRUNK.findIndex((p) => p[0] === 303.4);
    // and, where she stretches her chin out (`out`, radians), it starts under the jaw
    function throat(p, turned, h, out) {
        const v = max(0, min(1, (out - 0.2) / 0.5)); if (v) { const q = h.face.P([[17, 41.5]])[0]; p[A0] = [p[A0][0] + (q[0] - p[A0][0]) * v, p[A0][1] + (q[1] - p[A0][1]) * v]; }
        const w = max(0, min(1, (turned - 8) / 26)), a = p[A0], b = p[A3]; if (!w) return p;
        const dx = b[0] - a[0], dy = b[1] - a[1], l = hypot(dx, dy), nx = dy / l, ny = -dx / l;   // to the front and below
        for (let i = A0 + 1; i < A3; i++) { const t = (i - A0) / (A3 - A0), h = -sin(PI * t) * l * 0.13, q = [a[0] + dx * t + nx * h, a[1] + dy * t + ny * h]; p[i] = [p[i][0] + (q[0] - p[i][0]) * w, p[i][1] + (q[1] - p[i][1]) * w]; }
        return p;
    }
    const D = Galga.D;

    // ---- standing: alert, square ---------------------------------------------------------
    D.stand = (u) => pose({ head: { rot: 0.1, ear: 'half' }, foreFar: { ball: [283, 187.4], up: 14 }, hindFar: { ball: [134, 187.4], up: 22 } }, u);

    // ---- the walk ------------------------------------------------------------------------
    // Eight drawings to a stride of STRIDE units: near hind, near fore, far hind, far fore, a quarter of a
    // stride apart. A foot is down for five and a half of the eight, and while it is down it goes back
    // STRIDE/8 a drawing: move her (or the floor) by that and her feet stay where she puts them.
    const STRIDE = 136, S8 = STRIDE / 8;
    Galga.WALK = { stride: STRIDE, names: [1, 2, 3, 4, 5, 6, 7, 8].map((i) => 'walk' + i) };
    // by eighths from the moment the foot comes down: [x of the ball, its height, tilt of the shank below hock or wrist, paw, shoulder]
    const HINDWALK = [[168, 191, 38, -4], [168 - S8, 190.5, 30, 0], [168 - 2 * S8, 190.5, 23, 0], [168 - 3 * S8, 190.5, 15, 0], [168 - 4 * S8, 190, 4, 3], [168 - 5 * S8, 187, -12, 26], [103, 175, -22, 58], [146, 180, 14, 16]];
    const FOREWALK = [[304, 191, 20, -6, 6, 1], [304 - S8, 191, 18, 0, 4, 0.5], [304 - 2 * S8, 191, 13, 0, 2, 0], [304 - 3 * S8, 191, 7, 0, 0, 0], [304 - 4 * S8, 190.6, -6, 2, -3, 0.5], [304 - 5 * S8, 187.6, -28, 26, -6, 1], [229, 173, -62, 76, -2, 0], [276, 177, -10, 34, 4, 0]];
    for (let i = 0; i < 8; i++) {
        D['walk' + (i + 1)] = (u) => {
            const hi = (j) => HINDWALK[(j + 16) % 8], fo = (j) => FOREWALK[(j + 16) % 8], far = -3.4, w = i / 8 * 2 * PI;
            const L = (q, dy, dx = 0) => ({ ball: [q[0] + dx, q[1] + dy], up: q[2], paw: q[3], top: q[4] !== undefined ? [q[4], q[5]] : undefined });
            const bob = sin(w * 2 + 0.6);
            return pose({
                ribs: { y: 1.2 + 1 * bob, a: 1.1 * sin(w * 2 + 2) }, loin: 1 * sin(w * 2 - 0.6), croup: 1.2 * sin(w * 2 - 1), neck: [44 + 2 * sin(w * 2 - 0.4), 10 + 2 * sin(w * 2 - 1.1)],
                head: { rot: 0.34 + 0.03 * sin(w * 2 - 1.4), ear: 'back' },
                hind: L(hi(i), 0), fore: L(fo(i - 2), 0), hindFar: L(hi(i - 4), far, 2), foreFar: L(fo(i - 6), far, 2),
                tail: TAIL.map(([x, y, q], k) => [x + 3.2 * sin(w * 2 - k * 0.5) * k / 7 + k * 0.4, y, q]),
            }, u);
        };
    }

    // out of the open mouth, broad, curled up in front of the nose: what a lick is seen from the side
    const LICK = (h) => {
        const P = h.face.P;
        return [
            { fill: P([[92.6, 30.8], [99, 31], [105, 28.6], [110, 24.8], [114, 22], [117.4, 22.6], [117.6, 26.6], [113.6, 32], [107.6, 36.4], [100, 39.4], [92.6, 40], [88.4, 38.4, 1]]), c: '#8f434e' },
            { fill: P([[93, 31], [99.4, 31.4], [105.4, 29], [110.6, 25.2], [114.2, 22.8], [116.4, 23.4], [116, 26.4], [112, 30.8], [106.4, 34.6], [99.4, 37.2], [92.4, 37.8], [88.8, 37.2, 1]]), c: '#cb7274' },
            { line: P([[94, 34.6], [101, 34], [107.6, 31], [112.6, 26.8]]), w: 0.45, c: '#a34f59', a: 0.7 },
            { fill: P([[92.6, 30.8], [97, 31.2], [96, 34.6], [93, 38.4], [88.4, 38.4, 1]]), c: '#5c2430', a: 0.55 },
        ];
    };
    // ---- standing, she bends down to the puppy sitting at her feet ----------------------------
    // The muzzle comes to (356, 97): the nose of a `pupKissed` turned to the left (flip) whose `at` is
    // 209 units to the right of hers. 1: she touches; 2: the tongue goes up the cheek; 3: the lick ends, higher.
    const bendLick = (dx, dy, rot, tg, n) => (u) => pose({
        ribs: { x: -2 + dx * 0.2, y: 5 + dy * 0.1, a: 5 }, loin: -2, croup: -3, neck: [47 + n, 28], head: { rot: 0.84 + rot, ear: 'back', eye: tg ? 0 : 0.5, gape: tg ? 0.2 : 0.06, dx, dy },
        fore: { ball: [283, 191], up: 14, top: [3, 1] }, foreFar: { ball: [256, 187.4], up: 2 }, hind: { ball: [108, 190.5], up: 14 }, hindFar: { ball: [138, 187.4], up: 26 },
        after: (d, { h }) => { if (tg) d.marks = tg(h); },
    }, u);
    D.bendLick1 = bendLick(0, 0, 0, null, 0);
    D.bendLick2 = bendLick(0.5, 0, -0.04, LICK, 0);
    D.bendLick3 = bendLick(1, -3, -0.09, null, -1.2);

    // ---- in the starting box: a spring ---------------------------------------------------------
    D.crouch = (u) => pose({
        ribs: { x: -4, y: 46, a: 7 }, loin: 5, croup: -16, neck: [50, 2], head: { rot: 0.1, ear: 'back' },
        hind: { ball: [140, 190.5], up: 52 }, hindFar: { ball: [158, 187.4], up: 54 }, fore: { ball: [286, 191], up: 30, top: [0, 0] }, foreFar: { ball: [304, 187.4], up: 34 },
    }, u);
    // ---- braking ---------------------------------------------------------------------------------
    D.skid = (u) => pose({
        ribs: { x: -18, y: 29, a: -19 }, loin: -13, croup: -18, neck: [8, 0], head: { rot: 0.08, ear: 'half' },
        hind: { ball: [186, 190.5], up: 66 }, hindFar: { ball: [206, 187.4], up: 66 }, fore: { ball: [326, 191], up: 44, paw: -4, top: [8, 0] }, foreFar: { ball: [292, 187.4], up: 32, top: [4, 0] },
        tailAt: [[94, 153, 4.8], [78, 157, 4.3], [60, 155, 3.6], [44, 147, 3], [31, 134, 2.4], [22, 119, 1.8], [17, 105, 1]],
    }, u);
    // ---- the lever in her teeth: `teeth` is where it is held ---------------------------------------
    const pull = (x, y, a, nk, rot, o = {}) => (u) => pose({
        ribs: { x, y, a }, loin: -8, croup: -14, neck: nk, head: { rot, ear: 'back', gape: 0.2, eye: 0.7 },
        hind: { ball: [150, 190.5], up: 50 }, hindFar: { ball: [172, 187.4], up: 54 }, fore: { ball: [306, 191], up: 38, top: [2, 0] }, foreFar: { ball: [276, 187.4], up: 26 }, ...o,
        tailAt: o.tail, after: (d, { h }) => { d.teeth = h.face.P([[80, 34]])[0]; },
    }, u);
    D.pull1 = pull(-20, 18, -14, [26, 14], -0.2, { tail: [[86, 122, 4.8], [75, 138, 4.2], [62, 151, 3.5], [47, 158, 2.8], [32, 158, 2], [19, 152, 1]] });
    D.pull2 = pull(-36, 31, -12, [36, 18], 0.02, { tail: [[72, 131, 4.8], [60, 145, 4.2], [47, 157, 3.5], [32, 164, 2.8], [17, 165, 2], [3, 160, 1]] });
    // ---- the leap at the lever: at 35 degrees, the ground 4 units under her toes ---------------------
    D.leap = (u) => pose({
        ribs: { x: 22, y: -48, a: -36 }, loin: 5, croup: 6, neck: [20, 2], head: { rot: -0.4, ear: 'back', gape: 0.42 },
        hind: { ball: [62, 182], up: -46, paw: 62, drop: [31, 32, 33] }, hindFar: { ball: [88, 178], up: -38, paw: 60, drop: [31, 32, 33] }, fore: { ball: [308, 46], up: -44, paw: 62 }, foreFar: { ball: [332, 24], up: -30, paw: 50 },
        tailAt: [[110, 72, 5], [88, 84, 4.4], [71, 97, 3.6], [55, 105, 3], [39, 108, 2.4], [23, 104, 1.6], [11, 97, 0.9]],
    }, u);
    // ---- sitting, as badly as greyhounds do -----------------------------------------------------------
    D.sit = (u) => pose({
        ribs: { x: -14, y: 14, a: -34 }, loin: -10, croup: -18, neck: [16, 12], head: { rot: 0.12, ear: 'half' },
        hind: { ball: [186, 190.5], up: 74 }, hindFar: { ball: [200, 187.4], up: 74 }, fore: { ball: [268, 191], up: 10 }, foreFar: { ball: [280, 187.4], up: 10 },
        tailAt: [[104, 168, 4.8], [92, 184, 4.4], [78, 193, 3.8], [60, 196.4, 3.2], [42, 196, 2.4], [28, 192, 1.4]],
    }, u);
    // ---- the show stance --------------------------------------------------------------------------------
    D.proud = (u) => pose({
        ribs: { a: -2 }, neck: [-14, -8], head: { rot: 0.02, ear: 'back' }, hind: { ball: [92, 190.5], up: 6 }, hindFar: { ball: [122, 187.4], up: 16 }, foreFar: { ball: [280, 187.4], up: 14 },
    }, u);
    // ---- spent ---------------------------------------------------------------------------------------------
    D.pant = (u) => pose({
        ribs: { x: -2, y: 6, a: 5 }, loin: -3, croup: -5, neck: [58, 16], head: { rot: 0.5, ear: 'back', gape: 0.42, eye: 0.6 },
        fore: { ball: [292, 191], up: 20, top: [4, 0] }, foreFar: { ball: [262, 187.4], up: 6 }, hind: { ball: [100, 190.5], up: 8 }, hindFar: { ball: [140, 187.4], up: 26 },
        after: (d, { h }) => { const j = h.face.jaw, [a, b] = j([[72, 28], [85, 27.4]]), t = [[...a, 2.2], [b[0], b[1], 3], [b[0] + 4.4, b[1] + 4.6, 3.5], [b[0] + 5.6, b[1] + 13, 3.7], [b[0] + 4.4, b[1] + 22, 3.5], [b[0] + 2, b[1] + 29, 2.4]], q = t.map(([x, y, w]) => [x - 0.5, y - 0.3, w * 0.76]);
            d.marks = [{ fill: Galga.tube(t), c: '#8f434e' }, { fill: Galga.tube(q), c: '#cb7274' }, { line: Galga.open(t.slice(1, 5).map(([x, y]) => [x, y]), 4), w: 0.55, c: '#a34f59', a: 0.8 }]; },
    }, u);
    // ---- lying: the approved drawing, its neck moved ----------------------------------------------------------
    const lieLick = (dx, dy, rot, tg) => (u) => {
        const h0 = { x: 296 + dx, y: 66 + dy, rot: 0.6 + rot, k: 0.6, ear: 'back', eye: tg ? 0 : 0.5, gape: tg ? 0.2 : 0.05, ...u?.head }; h0.rot += u?.head?.tilt ?? 0; const d = D.lying({ head: h0 }), h = Galga.head(h0), b = d.parts.find((p) => p.n === 'body');
        const m = (x, y, w) => [x + dx * w, y + dy * w];
        b.p = [[62, 184], [58, 170], [62, 154], [72, 140], [88, 128.6], [110, 121], [136, 116.6], [162, 113], [186, 108.6], [204, 102.4], [220, 93.6], m(236, 83, 0.1), m(252, 72, 0.3), m(268, 62.6, 0.6), m(283, 57, 0.9), m(297, 58, 1), m(306, 68, 1), m(302, 84, 1), m(290, 93, 0.9), m(281, 100, 0.5), [276, 110], [276.6, 122], [281.6, 134], [286, 146], [284, 158], [277, 171], [264, 183], [244, 192], [210, 197], [170, 199], [120, 200], [78, 198]];
        b.bumps = b.bumps.map((q) => (q[0] === 254 ? [246, 86, 34, 5, -0.6, 1.5] : q[0] === 264 ? [262, 100, 22, 4, -0.75, -1.4] : q));
        const fa = d.parts.find((p) => p.n === 'foreFar'); fa.p = fa.p.map(([x, y]) => [x - 36, y - 1]); d.feet = d.feet.map((q) => (q[0] === 'foreFar' ? ['foreFar', q[1] - 36, q[2] - 1, q[3], q[4]] : q));   // tucked back: the puppy sits where it was
        d.at = [213, 208]; d.nose = h.face.P([[100, 22]])[0]; if (tg) d.marks = tg(h); d.box = frame(d); return d;
    };
    D.lieLick1 = lieLick(0, 3, 0.02, null);
    D.lieLick2 = lieLick(1, 0, -0.03, LICK);
    D.lieLick3 = lieLick(2, -4, -0.09, null);
    // ---- flat on the ground, chin down, ears back ------------------------------------------------------------
    D.lieFlat = (u) => {
        const d = D.lying({ head: { x: 306, y: 168, rot: 0.1, k: 0.58, ear: 'back', eye: 0.8, ...u?.head } }), b = d.parts.find((p) => p.n === 'body');
        b.p = [[62, 184], [58, 171], [62, 156], [71, 141], [87, 128.6], [110, 121], [136, 117.4], [162, 116.6], [186, 117.6], [206, 119.4], [223, 121], [238, 126.4], [250, 136], [262, 146.6], [276, 154.6], [292, 159], [308, 162.6], [318, 172], [316, 186], [306, 195], [290, 200], [268, 202], [244, 202], [210, 201], [170, 201], [120, 201], [78, 199]];
        b.bumps = b.bumps.map((q) => (q[0] === 254 ? [250, 146, 26, 4, 0.75, 1.5] : q[0] === 264 ? [280, 172, 24, 4, 0.4, -1.2] : q));
        const f = d.parts.find((p) => p.n === 'fore'); f.p = [[238, 150], [256, 142], [272, 152], [280, 166], [284, 178], [296, 184.6], [312, 189.4], [328, 192.4], [344, 194], [356, 195], [366, 198], [368.6, 202.4], [364, 206], [350, 206.8], [328, 206], [304, 205], [280, 203.6], [256, 202], [241, 198], [233, 189], [232, 176], [234, 162]];
        f.soft = [[246, 152, 19], [262, 150, 16], [240, 168, 12]]; f.bumps = [[260, 168, 22, 8, 0.9, 2.4], [252, 186, 16, 9, 0.4, 2.2], [300, 196, 24, 4, 0.1, 1.7], [336, 200, 5, 3.4, 0.1, 1.2], [358, 201, 7, 3.4, 0, 0.9]];
        d.feet = d.feet.map((q) => (q[0] === 'fore' ? ['fore', 368.4, 202.8, 0.1, 1.05] : q)); d.at = [213, 208]; d.box = frame(d); return d;
    };
    // Where the puppy sits to be kissed: `pupKissed` flipped, its `at` this far from hers (units, times k).
    // Draw the puppy first and her over it: her tongue lies on its cheek, her near foreleg hides its paws.
    Galga.KISS = { lie: [163, 2], bend: [216, 0] };
})();
