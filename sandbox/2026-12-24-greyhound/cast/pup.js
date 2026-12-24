// The puppy, awake: about eight weeks old, so a head as long as its trunk is deep, thick joints,
// paws too big for it, a round belly, ears that fold; its mother's marks in the same places.
// Proportions measured on a photograph of a whippet puppy lying on its side (head 1 · trunk
// 2.2 long, 0.95 deep · elbow to toes 1.1 · hock to toes 0.7).
//
// Units are the mother's (her drawings and these go on the same ground at the same k). Facing
// right, the ground at y = 100 in every drawing. `at`: under the middle of the trunk.
// The legs are bones with a contour hung on them, so a leg has the same length and the same
// paw in every pose.
//
// Options: head { … } as in Galga.head; `number: 1` (pupSit, pupStand, pupWag1–2) puts on the race
// jacket, which is a cloth of its own, cut for the mother. (Cast.dog(paint, 'pupStand', { number: 1 }) is enough: see the end.)
(() => {
    const { sin, cos, hypot, atan2, sqrt, min, max } = Math, G = 100;
    const HIND = [19.5, 21, 17.5, 11], FORE = [16.5, 21, 11, 11];
    // the middle joint of two bones; side +1: it points forwards (a knee), −1: backwards (an elbow)
    function joint(a, b, l1, l2, side) {
        const dx = b[0] - a[0], dy = b[1] - a[1], D = hypot(dx, dy), d = min(D, (l1 + l2) * 0.999), u = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = sqrt(max(0, l1 * l1 - u * u)) * side, ex = dx / D, ey = dy / D;
        return [a[0] + ex * u + ey * h, a[1] + ey * u - ex * h];
    }
    // contour points hung on bones: [bone, along 0..1, across (+ is the front of the leg)]; a joint's
    // inner side is one point, where the two edges meet: { j: bone, a, b, m: how far it may reach }
    function hang(J, prof) {
        const at = (b, t, w) => { const p = J[b], q = J[b + 1], l = hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dy = (q[1] - p[1]) / l; return [p[0] + (q[0] - p[0]) * t + dy * w, p[1] + (q[1] - p[1]) * t - dx * w]; };
        const crease = ({ j, a, b, m }) => {
            const p = at(j, 0, a), q = at(j, 1, a), r = at(j + 1, 0, b), s = at(j + 1, 1, b), K = J[j + 1], dx = q[0] - p[0], dy = q[1] - p[1], ex = s[0] - r[0], ey = s[1] - r[1], c = dx * ey - dy * ex;
            let x = (q[0] + r[0]) / 2, y = (q[1] + r[1]) / 2; if (Math.abs(c) > 0.35 * hypot(dx, dy) * hypot(ex, ey)) { const t = ((r[0] - p[0]) * ey - (r[1] - p[1]) * ex) / c; x = p[0] + dx * t; y = p[1] + dy * t; }
            const d = hypot(x - K[0], y - K[1]), M = m ?? 12; return d > M ? [K[0] + (x - K[0]) * M / d, K[1] + (y - K[1]) * M / d] : [x, y];
        };
        return { at, p: prof.map((q) => (Array.isArray(q) ? at(...q) : q.x !== undefined ? [J[0][0] + q.x, J[0][1] + q.y] : crease(q))) };
    }
    const PAW = (heel) => [{ j: 2, a: 4.3, b: 4.8, m: 7.5 }, [3, 0.5, 5.2], [3, 0.82, 4.4], [3, 1.06, 1.6], [3, 1.03, -2.4], [3, 0.6, -4.3], [3, 0.12, -4.4], heel];
    // o: ball (where the paw's knuckles stand), lean (of the bone over it, + has its top behind), paw (0 flat, + toes down)
    function hind(n, hip, ball, o = {}) {
        const far = /Far/.test(n), le = o.lean ?? 0.2, pa = o.paw ?? 0.12, hock = [ball[0] - HIND[2] * sin(le), ball[1] - HIND[2] * cos(le)];
        const J = [hip, joint(hip, hock, HIND[0], HIND[1], 1), hock, ball, [ball[0] + HIND[3] * cos(pa), ball[1] + HIND[3] * sin(pa)]];
        const h = hang(J, [[0, -0.42, 1], [0, -0.3, 9], [0, 0.05, 13.5], [0, 0.55, 12], [0, 0.97, 7.6], [1, 0.3, 7], [1, 0.66, 4.9], { j: 1, a: 4.2, b: 4, m: 8 }, [2, 0.5, 3.9],
            ...PAW([2, 0.9, -4.6]), [2, 0.5, -4], [2, 0.18, -4.6], [2, -0.06, -5.2], [1, 0.8, -4.3], [1, 0.45, -6.8], { j: 0, a: -11.5, b: -7.6, m: 14 }, [0, 0.45, -12.5], [0, 0, -12], [0, -0.32, -8]]);
        const q = { n, p: h.p }; if (far) q.far = 1; else {
            q.soft = [[...h.at(0, -0.12, 1), 12], [...h.at(0, 0.18, 10), 9], [...h.at(0, -0.05, -9), 7]];
            const a = (b) => atan2(J[b + 1][1] - J[b][1], J[b + 1][0] - J[b][0]);
            q.bumps = [[...h.at(0, 0.5, 1), 13, 9, a(0), 2.2], [...h.at(1, 0.3, 1), 9, 4, a(1), 1.2], [...h.at(1, 0.75, -2.4), 7, 1.1, a(1), -1], [...h.at(2, 0, -2), 3, 2.6, 0, 0.9]];
        }
        return { part: q, foot: [n, ...J[4], pa, far ? 0.85 : 0.95], J };
    }
    function fore(n, sh, ball, o = {}) {
        const far = /Far/.test(n), le = o.lean ?? -0.1, pa = o.paw ?? 0.12, wr = [ball[0] - FORE[2] * sin(le), ball[1] - FORE[2] * cos(le)];
        const J = [sh, joint(sh, wr, FORE[0], FORE[1], -1), wr, ball, [ball[0] + FORE[3] * cos(pa), ball[1] + FORE[3] * sin(pa)]];
        // a wrist folded back: its rear edges meet in one point, or they would cross
        const [ux, uy, vx, vy] = [J[2][0] - J[1][0], J[2][1] - J[1][1], ball[0] - wr[0], ball[1] - wr[1]], fold = (vx * uy - vy * ux) / (hypot(ux, uy) * hypot(vx, vy)) < -0.45;
        const h = hang(J, [{ x: -11, y: -5 }, { x: -3, y: -11 }, { x: 5, y: -6 }, { x: 7.5, y: 2 }, { j: 0, a: 7.5, b: 6.4, m: 11 }, [1, 0.45, 5.4], [1, 0.9, 5], [2, 0.35, 4.5],
            ...PAW([2, 0.92, -4.8]), ...(fold ? [{ j: 1, a: -4.8, b: -4.4, m: 8 }] : [[2, 0.4, -4.2], [1, 0.98, -4.8]]), [1, 0.62, -5], [1, 0.25, -7], [1, -0.08, -6.6], [0, 0.55, -8.5]]);
        const q = { n, p: h.p }; if (far) q.far = 1; else {
            const a = atan2(J[2][1] - J[1][1], J[2][0] - J[1][0]);
            q.soft = o.soft ?? [[sh[0] - 3, sh[1] - 3, 11], [sh[0] - 9, sh[1] + 5, 8]];
            q.bumps = [[...h.at(0, 0.6, 0), 9, 5, atan2(J[1][1] - J[0][1], J[1][0] - J[0][0]), 1.8], [...h.at(1, 0.4, 0.5), 9, 3, a, 1.2], [...h.at(1, 0.98, 0.6), 3.2, 3, a, 0.9]];
        }
        return { part: q, foot: [n, ...J[4], pa, far ? 0.85 : 0.95], J };
    }
    // Ears in the head's units: a soft ear that rises, folds and drops its tip.
    const EARS = {
        up: [[19, -19], [16, -30], [9, -39], [-1, -42], [-11, -37], [-19, -26], [-25, -13], [-23, -8], [-15, -12], [-7, -15], [-1, -11], [8, -6], [16, -10]],
        fly: [[18, -18], [10, -28], [-2, -34], [-16, -37], [-29, -36], [-37, -31], [-34, -26], [-23, -22], [-12, -15], [-2, -8], [8, -5], [16, -10]],
        pinned: [[17, -17], [8, -25], [-4, -26], [-16, -19], [-26, -8], [-32, 5], [-30, 11], [-22, 8], [-13, 2], [-3, -1], [7, -3], [15, -9]],
    };
    // The skull is Galga.head's puppy's with a fuller brow and the lower lip drawn in.
    const SKULL = [[-6, -16], [6, -25.6], [22, -30.4], [37, -27.4], [47.6, -18], [53.6, -7.4], [62, -1.4], [72, 2.6], [79.4, 6.6], [82.6, 13], [80.6, 20], [73, 24.4], [62, 27.4], [46, 31.4], [30, 36.4], [12, 40.4], [-6, 36], [-14, 12]];
    const JAW = [[26, 24], [44, 24], [62, 22], [73, 22.5], [75.4, 25], [70, 28.4], [58, 30.6], [42, 33.4], [24, 37]];
    function head(o, over = {}) {
        const q = { k: 0.46, pup: 1, ear: 'half', gape: 0, eye: 1.3, ...o, ...over }, e = EARS[q.ear], h = Galga.head({ ...q, ear: e ? 'half' : q.ear });
        for (const p of h.parts) { if (e && p.n === 'ear') p.p = h.at(e); if (e && p.n === 'earFar') p.p = h.at(e.map(([x, y]) => [x + 9, y - 2.5])); if (p.n === 'skull') p.p = h.at(SKULL); if (p.n === 'jaw' && !q.gape) p.p = h.at(JAW); }
        // cel leaves a shut eye out: the seam of the lids is drawn here (Deco.face still puts a glint in it)
        if (q.eye < 0.05) h.marks = [{ line: h.at([[38.6, 0.8], [42.2, 3.5], [46.4, 5.1], [50.4, 5.7], [55, 5.2]]), w: 2.7 * q.k, belly: 0.55 }];
        return h;
    }
    const tail = (p) => ({ n: 'tail', p: Galga.tube(p), soft: [[p[0][0], p[0][1], 5]] });
    const moved = (p, x, y) => p.map((q) => [q[0] + x, q[1] + y, ...q.slice(2)]);
    // legs in a drawing's order: far ones, trunk, near ones, head
    function build(d, h, L, box, at) {
        // cel leaves a nick in the outline where a contour starts: the trunk's starts under the head
        const sk = h.parts.find((p) => p.n === 'skull').p, cx = sk.reduce((a, p) => a + p[0], 0) / sk.length, cy = sk.reduce((a, p) => a + p[1], 0) / sk.length;
        const b = d.body.p, s = b.reduce((m, p, i) => (hypot(p[0] - cx, p[1] - cy) < hypot(b[m][0] - cx, b[m][1] - cy) ? i : m), 0);
        d = { ...d, body: { ...d.body, p: [...b.slice(s), ...b.slice(0, s)] } };
        // the painters draw toes and creases over everything: none for what is hidden
        const g = (n) => { const q = L.find((l) => l.part.n === n)?.part; return q && d.cloth && n === 'hind' ? { ...q, bumps: undefined } : q; };
        return { box, cell: 0.42, at, feet: L.filter((l) => l.foot && (!d.cloth || l.part.n === 'fore')).map((l) => l.foot), parts: [d.tail, g('hindFar'), g('foreFar'), d.body, g('hind'), d.cloth, ...(d.chin ? [...h.parts.slice(0, -1), g('fore'), h.parts.at(-1)] : [g('fore'), ...h.parts])].filter(Boolean), cap: h.cap, spots: d.spots, jacket: d.jacket, marks: d.marks || h.marks ? [...(d.marks ?? []), ...(h.marks ?? [])] : undefined, face: h.face };
    }

    const D = Galga.D, own = Object.keys(D);
    // ---- standing --------------------------------------------------------------------
    const STAND = {
        p: [[8, 42], [14.5, 33], [26, 28.4], [40, 28], [54, 28], [66, 25.5], [75, 18], [83, 7], [93, 2], [103, 9], [104, 20], [99.5, 27], [98, 34], [100, 43], [98, 53], [91, 62], [79, 67.4], [64, 70], [50, 69.4], [38, 66], [27, 62], [14, 61], [7.4, 52]],
        bumps: [[44, 32, 26, 2.4, 0, 1.2], [54, 52, 28, 16, 0.05, 2], [84, 26, 14, 4, -0.9, 1], [34, 56, 8, 6, 0.3, -1]],
        spots: [[[10, 27], [25, 20], [44, 20], [53, 23], [54, 34], [46, 41], [37, 42], [29, 46], [19, 44], [11, 37]]],
    };
    const TAIL = [[20, 38, 3.8], [11, 35, 3.7], [3, 30.6, 3.4], [-4.6, 24, 2.9], [-10.4, 16, 2.3], [-14, 7.6, 1.7], [-15.6, -0.6, 0.9]];
    // The race jacket on the puppy: its mother's size, so it goes from the withers to past the tail and down to the
    // ground, where it trails; the neck of it is so wide that the near shoulder and leg have come out through it.
    // hem: the cloth's edge from the tail round to the chest; neck: from the chest back up to the withers.
    // The spine carries no binding, so there the jacket's outline runs outside the cloth.
    function coat(top, hem, neck, over, out, num, bumps, folds) {
        return { cloth: { n: 'body', flat: 0.22, p: [...top, ...hem, ...neck], bumps }, jacket: { p: [...hem, neck[0], ...over], hole: [top[0], ...[...neck].reverse(), ...out], num }, marks: folds.map(([w, a, ...line]) => ({ line, w, a, c: '#5d0a1a' })) };
    }
    const STANDCOAT = coat(
        [[69, 24.4, 1], [55, 25.4], [40, 25.4], [26, 26], [15.6, 30.4]],
        [[9, 39], [5, 52], [2, 66], [-3, 80], [-13, 91], [-26, 96], [-29, 100], [-20, 102], [-8, 100.6], [2, 103.4], [18, 101.8], [32, 102.4], [42, 100.2], [54, 103.6], [70, 102.8], [82, 101.2], [96, 104], [110, 102.6], [115.6, 98.6], [109, 92], [105.4, 80], [105, 66], [104, 52], [101, 41]],
        [[97.8, 31, 1], [96.6, 43], [93.6, 53], [87, 61.4], [78.6, 65], [71, 60], [66.4, 49], [65.6, 36]],
        [[108, 20], [90, 4], [66, 10], [40, 14], [14, 16], [6, 26]], [[112, 34], [124, 8], [100, -16], [74, 2]], { x: 38, y: 63, k: 1.2, rot: -0.05 },
        [[27, 62, 34, 5, 1.72, 2], [15, 66, 30, 3.4, 1.9, -2.2], [6, 80, 18, 3.4, 2.1, 2.2], [53, 66, 30, 4, 1.35, 2.2], [61, 74, 26, 3, 1.25, -2.4], [69, 84, 18, 3.6, 1.15, 2.2], [98, 82, 20, 3.6, 1.5, 2.2], [91, 84, 18, 2.8, 1.75, -2.4], [104, 95, 9, 2.6, 0.2, 1.6], [-12, 97, 14, 2.4, -0.2, 1.6], [30, 98, 20, 2.4, 0, 1.4]],
        [[1.3, 0.6, [70, 62], [63, 74], [59, 88], [58, 99]], [1.1, 0.55, [73, 66], [72, 80], [68, 97]], [1.2, 0.5, [12, 44], [11, 62], [5, 80], [-6, 95]], [1, 0.5, [94, 58], [93, 76], [90, 97]], [0.9, 0.5, [101, 60], [101, 78], [104, 94]]]);
    function stand(o, t = TAIL, sway = 0) {
        const h = head({ x: 90, y: 11, rot: 0.02, ear: 'up' }, o.head), c = o.number ? STANDCOAT : {};
        const L = [hind('hindFar', [27, 46], [31, 94.4]), fore('foreFar', [90, 50], [95, 94.4]), hind('hind', [24 + sway, 46], [18, 95.4]), fore('fore', [87, 51], [81, 95.4])];
        return build({ tail: tail(t), body: { n: 'body', flat: 0.1, p: STAND.p, bumps: STAND.bumps }, spots: STAND.spots, ...c }, h, L, [-34, -26, 172, 132], [52, G]);
    }
    D.pupStand = (o = {}) => stand(o);
    D.pupWag1 = (o = {}) => stand(o, [[20, 38, 3.8], [11, 35.4, 3.7], [2, 33, 3.4], [-7, 29.6, 2.9], [-15, 24, 2.3], [-21, 16.6, 1.7], [-24, 9, 0.9]]);
    D.pupWag2 = (o = {}) => stand(o, [[20, 40, 3.8], [12, 34, 3.7], [7, 26, 3.4], [5, 17, 2.9], [6.6, 8, 2.3], [11, 0.6, 1.7], [17.6, -4.4, 0.9]]);

    // ---- sitting ---------------------------------------------------------------------
    const SITLEG = { n: 'hind', p: [[15, 79], [23, 69], [35, 66], [47, 70], [54, 78], [54, 85], [47, 90], [51, 91], [58, 91.6], [63.4, 95], [61.6, 99.4], [53, 100.4], [41, 100], [26, 99.6], [16, 95], [12.6, 87]], soft: [[25, 74, 11], [37, 71, 9]], bumps: [[35, 80, 17, 10, 0.2, 2.2], [42, 91, 14, 1.3, 0, -1.3]] };
    const SITFAR = { n: 'hindFar', far: 1, p: [[34, 76], [52, 74], [62, 82], [60, 89], [67, 90], [73, 93.6], [71, 97.4], [60, 98], [40, 97]] };
    const SITCOAT = coat(
        [[53.6, 30, 1], [46, 36.4], [36, 44.4], [26, 54], [17.6, 65]],
        [[11.6, 76], [4, 86], [-8, 93], [-22, 97], [-24, 100.6], [-14, 102], [-3, 100.4], [10, 103], [28, 101.6], [39, 102.8], [50, 100.4], [62, 103.6], [78, 102], [92, 103.6], [101, 100.6], [100, 96.4], [93, 90.6], [89, 80], [87.6, 68], [86, 57], [82, 46]],
        [[77, 36.6, 1], [78, 45], [78.6, 54], [76, 62], [69, 69], [61.6, 70], [55, 62.4], [51.4, 52], [50.6, 41]],
        [[96, 30], [86, 0], [60, 4], [40, 24], [14, 46], [5, 66]], [[98, 40], [110, 8], [84, -16], [56, 6]], { x: 34, y: 73, k: 1.12, rot: -0.3 },
        [[24, 76, 28, 4, 2.15, 2], [14, 84, 22, 3, 2.3, -2.2], [44, 74, 28, 4, 1.75, 2.2], [52, 82, 22, 3, 1.55, -2.4], [59, 88, 16, 3.4, 1.35, 2.2], [82, 84, 18, 3.4, 1.4, 2.2], [75, 86, 14, 2.6, 1.7, -2.2], [-8, 97, 12, 2.2, -0.15, 1.5], [36, 98, 24, 2.4, 0, 1.4]],
        [[1.3, 0.6, [54, 63], [49, 76], [46, 90], [46, 100]], [1.1, 0.55, [58, 68], [59, 82], [56, 98]], [1.2, 0.5, [19, 66], [12, 80], [0, 92], [-10, 97]], [1, 0.5, [77, 64], [78, 80], [76, 98]], [0.9, 0.5, [83, 66], [85, 82], [90, 95]]]);
    function sit(o, h, neck) {
        const L = [{ part: SITFAR }, fore('foreFar', [73.6, 51], [o.number ? 83 : 87, 94.4], { lean: 0.14 }), { part: SITLEG, foot: ['hind', 63.4, 95.8, 0.1, 0.95] }, fore('fore', [72.6, 49.4], [75, 95.4], { lean: 0.05 })];
        const p = [[12.6, 90], [13, 78], [18.6, 66], [27.6, 55], [38, 45], [48, 37], ...neck, [82, 49], [81.6, 59], [76, 68], [67, 76], [58, 84], [48, 93], [30, 98.4], [18, 97]];
        return build({ tail: tail([[24, 88, 3.8], [14, 92.6, 3.7], [4, 95.6, 3.4], [-6, 96.4, 2.9], [-15, 95, 2.3], [-22, 91.4, 1.7], [-27, 86.6, 0.9]]), body: { n: 'body', flat: 0.1, p, bumps: [[30, 57, 24, 2.4, -0.82, 1.2], [54, 64, 22, 15, -0.8, 2], [68, 44, 12, 4, -1.1, 1]] },
            spots: [[[11, 74], [17, 58], [31, 43], [39, 39], [47, 47], [44, 57], [34, 61], [32, 71], [24, 79], [14, 81]]], ...(o.number ? SITCOAT : {}) }, h, L, [-34, -26, 150, 134], [44, G]);
    }
    D.pupSit = (o = {}) => sit(o, head({ x: 67, y: 18, rot: 0, ear: 'up' }, o.head), [[55, 28], [60.6, 16], [70, 9.6], [80, 16], [81.6, 27], [77, 34], [77.4, 41]]);
    // Being licked: pupKissed (the nose just meets hers), pupKissed2 (it pushes up against her). Drawn turned to the left
    // (flip) at Galga.KISS from her `lieLick` and `bendLick` (cast/ground.js), the puppy first and she over it.
    D.pupKissed = (o = {}) => sit(o, head({ x: 63, y: 21, rot: -0.75, ear: 'pinned', eye: 0 }, o.head), [[53, 29], [56, 17], [64, 11], [74, 12], [80, 20], [79.6, 30], [79, 39]]);

    D.pupKissed2 = (o = {}) => sit(o, head({ x: 65, y: 18.6, rot: -0.86, ear: 'pinned', eye: 0 }, o.head), [[54, 28], [57, 15.6], [65, 9], [75, 9.4], [81.4, 17.4], [80.6, 28], [79.6, 38]]);

    // ---- lying ------------------------------------------------------------------------
    const LIELEG = { n: 'hind', p: [[10, 80], [17, 71], [28, 67], [40, 70], [49, 77], [52, 84], [48, 89.6], [42, 91.6], [50, 92], [58, 92.4], [65, 95.6], [63, 99.8], [54, 100.4], [38, 100.2], [22, 100], [12, 95], [8, 88]], soft: [[18, 77, 11], [30, 73, 9]], bumps: [[30, 82, 16, 10, 0.25, 2.2], [40, 92, 14, 1.3, 0, -1.3]] };
    const LIETAIL = [[21, 86, 3.8], [11, 91.6, 3.7], [1, 95.4, 3.4], [-9, 96.6, 2.9], [-18, 95, 2.3], [-25, 91, 1.7], [-30, 86, 0.9]];
    const FOREARM = { n: 'fore', p: [[70, 69], [79, 63], [89, 68], [93, 77], [91.6, 85], [98, 88.4], [106, 89.4], [113, 90], [119.6, 91], [124, 95.4], [121, 99.6], [112, 100.4], [101, 99.8], [88, 99.6], [77, 99], [71, 94.6], [71.6, 87], [70, 78]], soft: [[75, 70, 11], [84, 69, 9]], bumps: [[82, 80, 13, 5, 1.4, 1.8], [79, 92.6, 7, 5, 0.2, 1.5], [102, 94, 10, 3, 0.05, 1.1]] };
    const FARARM = { n: 'foreFar', far: 1, p: [[82, 84], [94, 84], [106, 87], [117, 88.4], [126, 89], [131.6, 92.6], [129, 96.4], [118, 97], [102, 96], [86, 94]] };
    D.pupLie = (o = {}) => {
        const h = head({ x: 82, y: 38, rot: -0.2, ear: 'up' }, o.head);
        const L = [{ part: FARARM, foot: ['foreFar', 131.6, 93, 0.1, 0.85] }, { part: LIELEG, foot: ['hind', 65, 96, 0.08, 0.95] }, { part: FOREARM, foot: ['fore', 124, 95.8, 0.1, 0.95] }];
        const p = [[7.6, 90], [7.6, 79], [14, 69.6], [26, 63], [40, 60.6], [53, 59], [63, 54.4], [70, 45], [75, 34], [84, 28.6], [94, 34], [96, 45], [92, 53], [92.6, 62], [96.4, 71], [95.6, 81], [88, 91], [74, 97.6], [50, 99], [24, 99], [12, 97]];
        return build({ tail: tail(LIETAIL), body: { n: 'body', flat: 0.1, p, bumps: [[36, 65, 26, 2.4, -0.08, 1.2], [58, 79, 24, 15, 0, 2], [82, 55, 12, 4, -1, 1]] },
            spots: [[[7, 67], [21, 57], [40, 53], [52, 54], [54, 65], [46, 72], [36, 73], [26, 78], [13, 77]]] }, h, L, [-36, -4, 176, 110], [50, G]);
    };
    // chin on the ground between its paws
    D.pupFlat = (o = {}) => {
        const h = head({ x: 91, y: 80.6, rot: 0.07, ear: 'pinned' }, o.head);
        const L = [{ part: { ...FARARM, p: moved(FARARM.p, 6, -3) }, foot: ['foreFar', 137.6, 90, 0.1, 0.85] }, { part: LIELEG, foot: ['hind', 65, 96, 0.08, 0.95] },
            { part: { n: 'fore', p: [[62, 85], [70, 80], [79, 82.6], [87, 88.6], [95, 93.4], [104, 95.8], [113, 96.4], [120, 96.8], [126, 100], [123.4, 103.8], [113, 104.6], [100, 104.6], [86, 104], [73, 102.6], [65.6, 97], [63, 90]], soft: [[66, 86, 10], [74, 84, 8]], bumps: [[76, 92, 9, 6, 0.6, 1.6], [100, 100.2, 11, 2.6, 0, 1]] }, foot: ['fore', 126, 100.4, 0.06, 0.95] }];
        const p = [[7.6, 90], [7.6, 80], [14, 71.4], [26, 65.6], [40, 64], [54, 65], [66, 67], [78, 68.6], [89, 69.6], [99, 74], [104, 84], [99, 93], [88, 97], [74, 99], [50, 99.6], [24, 99.6], [12, 97]];
        return build({ chin: 1, tail: tail(LIETAIL), body: { n: 'body', flat: 0.1, p, bumps: [[40, 69, 30, 2.4, 0.03, 1.2], [54, 82, 26, 13, 0, 2]] }, spots: [[[7, 69], [21, 59.6], [40, 57], [52, 58], [54, 69], [46, 75.6], [36, 76.6], [26, 81], [13, 79]]] }, h, L, [-36, 48, 180, 60], [50, G]);
    };

    // ---- up on its hind legs, forepaws on a bar 60 units up (its top at y = 40, under x = 94 to 116) ---------
    D.pupLook = (o = {}) => {
        const h = head({ x: 70, y: -19, rot: -0.04, ear: 'up' }, o.head);
        const L = [hind('hindFar', [41, 51], [48, 94.4], { lean: 0.12 }), fore('foreFar', [72, 16], [107, 34.4], { lean: 0.85, paw: 0.2 }), hind('hind', [38, 52], [36, 95.4], { lean: 0.12 }), fore('fore', [72, 16], [100, 35.4], { lean: 0.85, paw: 0.2, soft: [[68, 13, 12], [61, 23, 12]] })];
        const p = moved([[25, 70], [23, 60], [26, 49], [32, 37], [40, 24], [48, 12], [56, 1], [63, -11], [73, -19], [84, -12], [85, -1], [80, 7], [80, 15], [85, 24], [86, 34], [81, 45], [73, 55], [64, 65], [55, 73], [44, 78], [33, 78]], -1, -9);
        return build({ tail: tail(moved([[34, 68, 3.8], [25, 71, 3.7], [15, 73, 3.4], [5, 72, 2.9], [-3, 68, 2.3], [-9, 62, 1.7], [-13, 55, 0.9]], -1, -9)), body: { n: 'body', flat: 0.1, p, bumps: [[37, 21, 26, 2.4, -1, 1.2], [61, 31, 24, 15, -0.95, 2]] },
            spots: [moved([[16, 62], [21, 46], [31, 28], [39, 19], [47, 25], [47, 36], [41, 44], [43, 54], [35, 62], [25, 66]], -1, -9)] }, h, L, [-22, -56, 152, 162], [50, G]);
    };

    // ---- the bounding run -----------------------------------------------------------------
    // 1 gathered (Muybridge's phase 7: the legs cross under the arched back), 2 pushes off, 3 stretched in the
    // air, 4 lands. `at` is under the middle of the trunk, the ground stays at y = 100 and the height it jumps is
    // in the drawings. Two strides to one of its mother's: 'pupRun' + (1 + Math.floor(Cast.stride(t) * 8) % 4).
    D.pupRun1 = (o = {}) => {
        const h = head({ x: 88, y: 22, rot: 0.1, ear: 'fly' }, o.head);
        const L = [hind('hindFar', [32, 52], [60, 82], { lean: 1.05, paw: -0.05 }), { ...fore('foreFar', [86, 56], [86, 86], { lean: -0.75, paw: 2.4 }), foot: null }, hind('hind', [29, 53], [51, 87], { lean: 0.9, paw: 0.05 }), fore('fore', [83, 58], [76, 90], { lean: -0.95, paw: 2.6 })];
        const p = [[12, 55], [16, 43], [26, 34], [40, 29.6], [54, 30], [66, 31], [75, 26], [82, 16], [92, 13], [101, 20], [102, 31], [97, 38], [96, 45], [97, 54], [94, 63], [87, 71], [75, 75.6], [61, 75], [48, 71], [36, 69], [24, 69.6], [15, 65]];
        return build({ tail: tail([[23, 52, 3.8], [14, 49.6, 3.7], [5, 47.6, 3.4], [-4, 44, 2.9], [-12, 38, 2.3], [-18, 31, 1.7], [-22, 23.6, 0.9]]), body: { n: 'body', flat: 0.1, p, bumps: [[42, 34, 24, 2.4, 0.02, 1.2], [60, 54, 24, 15, 0, 2]] },
            spots: [[[12, 41], [26, 27], [43, 22], [53, 24], [54, 36], [47, 43], [38, 44], [30, 49], [19, 49]]] }, h, L, [-30, -10, 170, 116], [54, G]);
    };
    D.pupRun2 = (o = {}) => {
        const h = head({ x: 92, y: 12, rot: -0.04, ear: 'fly' }, o.head);
        const L = [hind('hindFar', [28, 50], [1, 92.6], { lean: -0.42, paw: 0.35 }), fore('foreFar', [88, 48], [115, 57], { lean: 0.95, paw: 0.8 }), hind('hind', [25, 51], [-8, 94], { lean: -0.52, paw: 0.35 }), fore('fore', [85, 50], [111, 65], { lean: 0.85, paw: 0.85 })];
        const p = [[9, 51], [14.6, 41], [25, 35], [38.6, 32.6], [53, 31], [66, 28], [76, 20.4], [85, 9], [95, 4], [105, 11], [105.6, 22], [100, 29], [98.6, 36.4], [100.4, 45], [97, 54.4], [89, 62.6], [77, 68], [63, 71], [50, 71.4], [38, 69.4], [26, 68.6], [14, 67], [8, 60]];
        return build({ tail: tail([[21, 47, 3.8], [12, 46, 3.7], [2, 46.6, 3.4], [-8, 45, 2.9], [-17, 41, 2.3], [-24, 35, 1.7], [-29, 28, 0.9]]), body: { n: 'body', flat: 0.1, p, bumps: [[42, 37, 26, 2.4, -0.16, 1.2], [60, 51, 26, 16, -0.12, 2]] },
            spots: [[[9, 36], [23, 27], [42, 24], [52, 25], [54, 36], [46, 44], [37, 46], [29, 51], [18, 49]]] }, h, L, [-36, -28, 176, 136], [53, G]);
    };
    D.pupRun3 = (o = {}) => {
        const h = head({ x: 94, y: 9, rot: 0.04, ear: 'fly' }, o.head);
        const L = [hind('hindFar', [26, 41], [-21, 52], { lean: -1.25, paw: 2.8 }), fore('foreFar', [91, 44], [133, 53], { lean: 1.2, paw: 0.25 }), hind('hind', [23, 42], [-27, 61], { lean: -1.15, paw: 2.7 }), fore('fore', [88, 46], [128, 62], { lean: 1.1, paw: 0.35 })];
        const p = [[7, 41], [13, 32], [25, 27.6], [40, 27.6], [54, 28.6], [67, 26], [78, 18], [87, 6], [97, 1], [107, 8], [107.6, 19], [102, 26], [100, 34], [101.6, 43], [98, 53], [90, 61], [78, 66], [64, 68], [51, 66.4], [38, 61.6], [26, 58], [13, 57], [6.4, 50]];
        return build({ tail: tail([[19, 38, 3.8], [10, 36.6, 3.7], [0, 35.6, 3.4], [-10, 32, 2.9], [-19, 27, 2.3], [-26, 21, 1.7], [-31, 14, 0.9]]), body: { n: 'body', flat: 0.1, p, bumps: [[44, 32, 26, 2.4, 0.03, 1.2], [58, 48, 26, 15, 0.06, 2]] },
            spots: [[[8, 27], [23, 20], [42, 20], [52, 22], [54, 33], [46, 40], [37, 41], [29, 45], [17, 43]]] }, h, L, [-48, -26, 202, 134], [52, G]);
    };
    D.pupRun4 = (o = {}) => {
        const h = head({ x: 93, y: 19.4, rot: 0.08, ear: 'fly' }, o.head);
        const L = [hind('hindFar', [26, 43], [-4, 63], { lean: -1.2, paw: 2.5 }), fore('foreFar', [89, 55], [111, 91], { lean: 0.5, paw: -0.05 }), hind('hind', [23, 44], [1, 77], { lean: -0.75, paw: 2.2 }), fore('fore', [86, 57], [97, 95.4], { lean: 0.25, paw: 0.1 })];
        const p = [[7.6, 43], [13.6, 34], [25, 29.6], [40, 30.4], [54, 32.6], [67, 31.6], [78, 25], [87, 14.6], [97, 11], [106, 18.4], [106.6, 29.4], [101, 36.6], [99, 45], [99.4, 57], [94, 66.6], [85, 73], [73, 76], [60, 75], [48, 70.6], [36, 65], [24, 61.4], [13, 59.6], [7, 52]];
        return build({ tail: tail([[20, 40, 3.8], [11, 37, 3.7], [3, 32, 3.4], [-4, 25, 2.9], [-9, 17, 2.3], [-12.6, 8.6, 1.7], [-14, 0.6, 0.9]]), body: { n: 'body', flat: 0.1, p, bumps: [[42, 35, 26, 2.4, 0.12, 1.2], [58, 54, 26, 16, 0.18, 2]] },
            spots: [[[8, 29], [23, 22], [42, 23], [53, 27], [54, 38], [46, 45], [37, 45], [29, 48], [17, 46]]] }, h, L, [-26, -12, 170, 120], [52, G]);
    };

    // The jacket is one more part of the drawing, so the drawing has to be told that it is worn: `number` goes into its pose.
    for (const n in D) if (!own.includes(n)) { D[n](); D[n]({ number: 1 }); }   // a mistake shows at load, not in a shot
})();
