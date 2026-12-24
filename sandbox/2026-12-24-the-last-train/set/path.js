// The wood, and the path of lights through it. Painted Light. Global `Path`. Three sets on the film's clock:
//
// C1 · the cathedral.  Path.run(g, t, env, [x, y], who, o)   the whole shot: x, y = the flame; who(g) paints the runner.
//   o: { k: strength of the lamp, bodies: [[x, radius m, length m, alpha]…] who throw a shadow, under(g): what lies on the lit snow,
//   near: px the two giants at our shoulders are shifted (parallax) }. A true ground plane: horizon y 505 (EYE), a metre at height
//   y = mtr(y) = 0.384 (y − 505). They run with their feet on y 728 (RUN_Y): 1.75 m = 150. The clearing where the runner is never
//   covered is x 706–894 (the stumble); the last one, 446–646. A lamp near the snow makes a smaller pool.
//
// D2 · the image of the film.  Path.wide(g, t, env, row, o): row = who walks and when each lamp is lit (see the function); only who
//   carries a lamp is seen, always solid. row.lead = the two who open it, drawn by the shot; the others light behind their backs. o: { cam: 0 = the composed picture, 1 = nearer; rise; wind of the chimneys; over1(g) = behind the hills
//   of the road, by the engine }. The snow in the air is the shot's. Horizon y 168; a person whose feet are at y measures
//   size(y) = 0.105 (y − 168): 65 at the bottom left, 18 by the train. road(u) → { x, y, s, dx, dy }, u 0 village … 1 train; the road is
//   LONG = 62 persons long, and everybody's place is given in that unit, so that steps and ground agree. CROWD: who they are.
//   whistle(g, env, seconds since it opened, seconds open). Headlight (1151, 302). Calm: the sky from x 480 to 1040.
//
// D4 · on the path.  Path.lane.back(g, t, env, k) · far row and passengers · lane.near(g, t, env, k) · near row · snow · lane.front(g, t, env);
//   lane.glow(g, t, lamp) for each of LAMPS = [x, y, person's height, feet y, k]. Horizon y 330; tall(y) = 0.857 (y − 330) = 1.75 m.
//   ROW_FAR, ROW_NEAR: where the neighbours stand [x, feet y]; AXIS: the line the passengers walk, from the train to us.
//
// All of it is a pure function of t; plates and sprites are painted once. Dev scene: dev/path/scene.js.
(function (root) {
    const P = PaintedLight, W = 1600, H = 900, TAU = Math.PI * 2, N0 = '#00000000';
    const { trunk, fringe, frost, stubble } = Wood.parts, { mix } = P;
    const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
    const FULL = [[-20, -20, 1], [1620, -20, 1], [1620, 920, 1], [-20, 920, 1]];
    const spr = (g, env, key, b, fn, res = 1) => Motion.sprite('path:' + key, { x: b[0], y: b[1], w: b[2], h: b[3] }, env.k * res, fn).draw(g);

    // --- a fir seen from above its feet: tiers of angular skirts, each with its dark underside ------
    // returns its outlines, so that a lamp can light the same drawing later
    function firShape(seed, o) {
        const r = Motion.rng('fir' + seed), { x, y, w, h } = o, n = o.tiers ?? 1 + Math.floor(r() * 2.7), lean = o.lean ?? (r() - 0.5) * h * 0.13, b0 = o.bare ?? 0.07, T = [];
        const at = (u, v) => [x + u * w + lean * v * v, y - v * h], V = [[0], [0, 0.34], [0, 0.27, 0.52], [0, 0.2, 0.4, 0.6]][n - 1], open = 1 - b0;
        for (let j = 0; j < n; j++) {
            const vb = b0 + open * (V[j] + (j ? (r() - 0.5) * 0.07 : 0)), vt = j === n - 1 ? 1 : Math.min(0.95, vb + open * 0.5), q = 1 - (vb - b0) / open, hw = 0.5 * Math.pow(q, 0.95), sk = (r() - 0.5) * 0.07 * q;
            const l = -hw * (0.8 + 0.36 * r()), R = hw * (0.8 + 0.36 * r()), d = 0.03 * (0.5 + q), hem = [], H = vt - vb;
            // the hem: boughs that hang unevenly, one of them much lower, each ending in a point
            for (let u = 0.16 + 0.1 * r(), low = true; u < 0.92; low = !low) { hem.push([...at(lerp(l, R, u), vb + sk * (0.5 - u) * 1.4 - (low ? d * (0.35 + 1.5 * r() * r()) : -d * 0.35 * r())), low && r() < 0.7 ? 1 : 0]); u += low ? 0.05 + 0.1 * r() : 0.13 + 0.17 * r(); }
            const cl = at(l, vb + sk * 0.6 + 0.004), cr = at(R, vb - sk * 0.6 + 0.004), ap = at(0, vt), side = (e) => { const out = [at(e * 0.07, vb + H * 0.78), at(e * 0.24, vb + H * 0.5)]; if (r() < 0.55) out.push([...at(e * 0.45, vb + H * 0.33), 1], at(e * 0.38, vb + H * 0.3)); else out.push(at(e * 0.42, vb + H * 0.27)); out.push(at(e * 0.7, vb + H * 0.1)); return out; };
            T.push({ pts: [[...ap, 1], ...side(R), [...cr, 1], ...hem.slice().reverse(), [...cl, 1], ...side(l).reverse()], cl, cr, hem, vb, vt, hw, ap });
        }
        return { T, at, n, b0 };
    }
    function fir(g, seed, o) {
        const { T, at, b0 } = firShape(seed, o), { w, h, c } = o, s = o.side ?? 1, k = o.k ?? w / 150, r = Motion.rng('firp' + seed), fine = o.dot ?? clamp(w / 130, 0.45, 1);
        P.line(g, [at(0, Math.min(0.9, b0 + 0.12)), at(0.012, b0 * 0.5), at(0, -0.012)], Math.max(1.2, w * (b0 > 0.2 ? 0.1 : 0.075)), c.dark, 1, 0.6, 0.8);
        T.forEach((t, j) => {
            // the dark under the skirt, with the twigs that stick out of the load
            const D = h * 0.05 * (1 - t.vb * 0.6), under = [[...t.cl, 1], ...t.hem.map(([x, y]) => [x, y + D * (0.5 + 0.5 * r())]), [...t.cr, 1], [t.ap[0], t.cr[1] - D]];
            P.form(g, under, { fill: c.dark, grain: 0.1, dot: fine });
            if (w > 44) for (const [p, q] of [[t.cl, -1], [t.cr, 1]]) fringe(g, seed + 'f' + j + q, [lerp(p[0], t.ap[0], 0.35), p[1] - h * 0.01], [p[0] + q * w * 0.07, p[1] + h * 0.045], { col: c.dark, k: k * 0.62, n: 3 });
            P.form(g, t.pts, { fill: c.snow, grain: 0.18, dot: fine, layers: [
                { grad: [0, at(0, t.vt)[1], 0, at(0, t.vb)[1], [[0, c.top ?? c.snow], [0.55, c.snow], [1, c.low ?? c.shade]]] },
                { edge: [-s * w * 0.17 * (0.4 + t.hw), 0], blur: w * 0.07, color: c.shade, a: 0.85, spray: 0.45, dot: fine },
                j < T.length - 1 && { mass: [[T[j + 1].cl[0], T[j + 1].cl[1] - 4], ...T[j + 1].hem.map(([x, y]) => [x + s * -w * 0.02, y + h * 0.06]), [T[j + 1].cr[0], T[j + 1].cr[1] - 4], [t.ap[0], t.ap[1] - 10]], blur: w * 0.025, color: c.shade, a: 0.9, spray: 0.4, dot: fine },
                { edge: [s * w * 0.075, h * 0.004], blur: w * 0.03, color: c.lit, a: o.litA ?? 0.9, spray: 0.75, dot: fine }, { edge: [s * w * 0.016, h * 0.004], blur: w * 0.006, color: c.lit, a: 0.7 },
                w > 40 && { paint: (q) => { for (let i = 0; i < 7; i++) { const u = (r() * 2 - 1) * t.hw * 0.7, v = lerp(t.vb + 0.02, t.vt - 0.1, r() * 0.8), p = at(u * (1 - (v - t.vb) / (t.vt - t.vb)), v), L = (5 + 8 * r()) * k; P.line(q, [p, [p[0] - L * 0.25 * (r() + 0.2), p[1] + L]], 1.4 * k, c.dark, 0.8, 0.3, 0.3); } } },
            ] });
        });
    }
    // the same fir, only the light of the lamps on it: from below, on the side `s` (−1 left, 1 right, 0 both)
    function firWarm(g, seed, o, s, a = 1) {
        const { T, at } = firShape(seed, o), { w, h } = o, fine = clamp(w / 130, 0.45, 1);
        T.forEach((t, j) => { const q = a * (1 - 0.62 * t.vb / 0.9) ; if (q < 0.08) return;
            P.form(g, t.pts, { fill: N0, grain: 0, dot: fine, fade: [0, at(0, t.vt)[1], 0, at(0, t.vb + (t.vt - t.vb) * 0.25)[1]], layers: [
                { edge: [s * w * 0.12, h * 0.035], blur: w * 0.05, color: '#e8873a', a: 0.75 * q, spray: 0.7, dot: fine }, { edge: [s * w * 0.03, h * 0.012], blur: w * 0.012, color: '#ffd28a', a: 0.95 * q, spray: 0.35, dot: fine }] }); });
    }
    // many small firs in one stroke of the brush: a far slope
    function slope(g, seed, box, list, col, lit, o = {}) {
        const r = Motion.rng('slope' + seed), p = new Path2D();
        for (const [x, y, h] of list) { const w = h * (0.34 + 0.2 * r()), q = h * (0.32 + 0.1 * r()), l = (r() - 0.5) * h * 0.06; P.trace(p, [[x + l, y - h, 1], [x + w * 0.2, y - q * 1.35], [x + w * 0.13, y - q * 1.3, 1], [x + w * 0.55, y, 1], [x, y + h * 0.05], [x - w * 0.52, y - h * 0.01, 1], [x - w * 0.16, y - q * 1.5, 1], [x - w * 0.22, y - q * 1.62]]); }
        P.form(g, p, { box, fill: col, grain: 0.16, dot: 0.6, layers: [{ edge: [o.lx ?? 5, o.ly ?? -1], blur: 2.4, color: lit, a: o.a ?? 0.7, spray: 0.6, dot: 0.7 }, o.haze && { grad: [0, box[1], 0, box[3], [[0, o.haze + '00'], [1, o.haze]]], a: o.hz ?? 0.8 }] });
    }

    // =========================================================================================
    // D2 · the wood from high up, the train far away, the line of lights
    // =========================================================================================
    const HZ = 168, size = (y) => 0.105 * (y - HZ);
    const ROAD = [[190, 716], [250, 750], [340, 777], [480, 792], [680, 781], [860, 754], [1000, 713], [1092, 664], [1092, 622], [1000, 594], [860, 572], [710, 546], [590, 516], [520, 488], [510, 462], [566, 440], [680, 424], [800, 412], [912, 399], [1010, 379], [1076, 357], [1112, 348], [1140, 343]];
    // the road as a fine line with its length in PEOPLE (so that lamps are evenly spaced in the wood, not on the screen)
    const LINE = (() => { const L = [], n = ROAD.length - 1, at = (i) => ROAD[clamp(i, 0, n)]; for (let i = 0; i < n; i++) for (let s = 0; s < 16; s++) { const t = s / 16, p = [at(i - 1), at(i), at(i + 1), at(i + 2)]; L.push([0, 1].map((j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t * t * t))); } L.push(ROAD[n]); let l = 0; L.forEach((p, i) => { if (i) l += Math.hypot(p[0] - L[i - 1][0], 1.7 * (p[1] - L[i - 1][1])) / size(p[1]); p[2] = l; }); return L; })();
    const LONG = LINE[LINE.length - 1][2];
    function road(u) { const l = clamp(u) * LONG; let i = 1; while (i < LINE.length - 1 && LINE[i][2] < l) i++; const a = LINE[i - 1], b = LINE[i], t = (l - a[2]) / (b[2] - a[2] || 1), x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t), q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, y, s: size(y), dx: (b[0] - a[0]) / q, dy: (b[1] - a[1]) / q, u }; }

    // the folds of the ground, far to near: crest, then colours
    const FOLDS = [
        { id: 1, crest: [[-20, 262, 1], [160, 268], [360, 292], [560, 318], [760, 330], [940, 325], [1100, 316], [1210, 312], [1400, 300], [1620, 284, 1]], y1: 440, c: ['#58a8ce', '#3a89ba', '#256fa2'], lit: '#a6d8e8' },
        { id: 2, crest: [[-20, 330, 1], [180, 338], [380, 374], [560, 405], [740, 400], [900, 386], [1010, 366], [1076, 354], [1240, 374], [1440, 410], [1620, 430, 1]], y1: 590, c: ['#4a9cc8', '#2b78aa', '#1a5b8d'], lit: '#97d0e4' },
        { id: 3, crest: [[-20, 420, 1], [200, 426], [400, 453], [560, 487], [740, 511], [920, 508], [1090, 486], [1250, 452], [1420, 436], [1620, 452, 1]], y1: 780, c: ['#3b8cbc', '#216a9c', '#134b7a'], lit: '#86c6de' },
        { id: 4, crest: [[-20, 600, 1], [160, 606], [340, 634], [520, 663], [720, 677], [900, 670], [1040, 692], [1160, 724], [1320, 716], [1480, 676], [1620, 650, 1]], y1: 920, c: ['#2d7dae', '#195a8a', '#0e3a62'], lit: '#78bcd8' },
        { id: 5, crest: [[900, 930, 1], [1020, 888], [1180, 846], [1340, 822], [1480, 818], [1620, 836, 1]], y1: 930, c: ['#123a5e', '#0a2440', '#061626'], lit: '#2f709b' },
    ].map((f) => ({ ...f, pts: [...f.crest, [1620, 930, 1], [f.crest[0][0], 930, 1]] }));
    const foldOf = (x, y) => { const cy = (f) => { const c = f.crest; if (x < c[0][0]) return 1e9; for (let i = 1; i < c.length; i++) if (x <= c[i][0]) return lerp(c[i - 1][1], c[i][1], (x - c[i - 1][0]) / (c[i][0] - c[i - 1][0])); return 1e9; }; for (let i = 3; i >= 0; i--) if (y >= cy(FOLDS[i]) - 1) return i + 1; return 1; };

    // =========================================================================================
    // the people of the line, very small: feet at (0, 0), 100 units = 1.75 m, looking right
    // =========================================================================================
    const COAT = ['#8c3a30', '#a8743a', '#4a5c74', '#6b7048', '#7d5136', '#3f5f86', '#b08a4a', '#6a3f52', '#5c6670', '#94502c'], CLOTH = ['#c8402e', '#d9a441', '#4f83a8', '#b8b08a', '#7d9a5a', '#c46a3a'];
    const SKIN = '#d9946a', FLAME = '#ffe9a6';
    // one tone, a warm side towards the lamp, a cold thread of night at the back
    function cloth(g, pts, col, lit, o = {}) {
        const s = o.s ?? 1, w = o.w ?? 7;
        P.form(g, pts, { fill: lit ? mix(col, '#13263c', 0.62) : mix(col, '#143a5e', 0.82), grain: 0.12, dot: 0.45, layers: lit ? [
            { edge: [s * w, o.up ?? -1.5], blur: w * 0.42, color: mix(col, '#ffb45c', 0.3), a: 0.95, spray: 0.35, dot: 0.5 },
            { edge: [-1.6 * s, -0.8], blur: 0.8, color: '#4f97c2', a: 0.55 },
            { edge: [s * 1.5, o.up ? o.up * 0.3 : -0.6], blur: 0.5, color: '#ffdc98', a: o.rim ?? 0.95 },
        ] : [{ edge: [1.6, -1.8], blur: 0.9, color: '#5fa3c8', a: 0.6 }] });
    }
    function hat(g, kind, col, lit, x, y) { // (x, y) the crown of the head
        const c = (pts, k = col, o = {}) => cloth(g, pts.map(([a, b, q]) => [a + x, b + y, q]), k, lit, { w: 3.5, ...o });
        if (kind === 'cap') { c([[-6, 6, 1], [-7.5, -1], [-2, -5], [6, -3.5], [7, 4, 1], [0, 5]]); c([[4, 2, 1], [13, 4.5, 1], [12, 6.5, 1], [3, 5.5, 1]], mix(col, '#101820', 0.4)); }
        if (kind === 'fur') { c([[-9, 7], [-9.5, -1], [-6, -7], [3, -8], [8.5, -3], [9, 5], [6, 8], [0, 5], [-5, 9]]); c([[-9, 5], [-6, 6], [-4, 15], [-8, 17], [-10, 11]], mix(col, '#20140c', 0.3)); }
        if (kind === 'tall') { c([[-6, 3, 1], [-7.5, -17, 1], [7, -19, 1], [6.5, 2, 1]]); c([[-12, 4.5, 1], [-11, 1.5, 1], [12, 0, 1], [13, 3, 1], [0, 5.5]]); }
        if (kind === 'brim') { c([[-6, 3, 1], [-5, -8], [1, -10], [6, -7], [6.5, 2, 1]]); c([[-15, 5], [-10, 1], [0, 2.4], [11, 0], [16, 3], [8, 5.5], [-6, 5.5]]); }
        if (kind === 'wool') { c([[-7, 6, 1], [-8, -3], [-3, -11], [-10, -19], [-4, -17], [4, -8], [7.5, 0], [7, 5, 1], [0, 4]]); }
        if (kind === 'pom') { c([[-7, 6, 1], [-7.5, -2], [-1, -9], [6, -4], [7, 5, 1], [0, 4]]); c(P.ell(-1, -11, 3.6, 3.6, 0, 7), '#e8dcc0'); }
        if (kind === 'scarf') { c([[1, -6], [-6, -5], [-10, 3], [-9.5, 14], [-5, 20, 1], [2, 17], [-1.5, 12], [-1, 4], [6, -1, 1]]); c([[-8, 13, 1], [-15, 17, 1], [-13, 21, 1], [-5, 19, 1]]); }
        if (kind === 'hood') { c([[3, -7], [-6, -8], [-12, -3, 1], [-10, 8], [-8, 20], [3, 19], [0, 12], [0, 3], [6, -1, 1]]); }
    }
    // the lamp a neighbour carries: a tin lantern hanging from (x, y); returns nothing, the light is somebody else's
    function lampion(g, x, y, k, lit) {
        P.line(g, [[x - 2.4 * k, y + 5 * k], [x, y], [x + 2.4 * k, y + 5 * k]], 0.9 * k, lit ? '#8a5a2c' : '#2a5478', 1, 0.5, 0.8);
        const b = (pts, f) => P.form(g, pts.map(([a, c, q]) => [x + a * k, y + c * k, q]), f);
        b([[-3.4, 7, 1], [3.4, 7, 1], [4, 15.5, 1], [-4, 15.5, 1]], lit ? { fill: '#ffd67e', grain: 0, layers: [{ mass: P.ell(x, y + 11.6 * k, 2.2 * k, 3.4 * k), blur: 0.8 * k, color: '#fffbe2' }, { edge: [1, 0], blur: 0.5, color: '#f09a3c', a: 0.8 }, { edge: [-1, 0], blur: 0.5, color: '#f09a3c', a: 0.8 }] } : { fill: '#2b6388', grain: 0, layers: [{ edge: [1, -1], blur: 0.5, color: '#7fb9d4', a: 0.7 }] });
        b([[-4.6, 7.4, 1], [0, 2.6, 1], [4.6, 7.4, 1]], { fill: lit ? '#4a2c1a' : '#123250', grain: 0 }); b([[-4.8, 15, 1], [4.8, 15, 1], [4.4, 17.6, 1], [-4.4, 17.6, 1]], { fill: lit ? '#4a2c1a' : '#123250', grain: 0 });
    }
    // o: { col, col2, hat, build 0.8 thin … 1.4 fat, tall, kind: man | woman | child, arm: low | high | none, tool, step 0|1 }
    function body(g, o, lit) {
        const B = o.build ?? 1, c = o.col, st = o.step ? 1 : -1, sw = o.sw ?? 0, wo = o.kind === 'woman', hem = wo ? -9 : -26, out = 1.35;
        const leg = (x, dx, k) => { P.line(g, [[x, hem - 6], [x + dx * 0.5, (hem - 6) / 2], [x + dx, -3]], (wo ? 4.4 : 6) * (0.8 + 0.2 * B), lit ? mix('#3a2c2c', '#13263c', k) : '#123354', 1, 0.3, 0.8); P.form(g, [[x + dx - 3.4, 0.4, 1], [x + dx - 3, -5], [x + dx + 2, -5.4], [x + dx + 8, -1.6], [x + dx + 7.6, 0.6, 1]], { fill: lit ? '#241c22' : '#0f2c49', grain: 0, layers: [{ edge: [1.2, -1], blur: 0.4, color: lit ? '#e09a52' : '#4a8fb6', a: 0.8 }] }); };
        if (!o.bare) { leg(-3.5, -5 * st, 0.7); leg(3.5, 5 * st, 0.3); }
        if (o.tool === 'shovel') { P.line(g, [[14, -46], [-4, -72], [-25, -104]], 2.6, lit ? '#7a5230' : '#1a4468', 1, 0.5, 0.9); P.form(g, [[-22, -98, 1], [-29, -101, 1], [-37, -116], [-35, -124, 1], [-24, -119], [-19, -104, 1]], { fill: lit ? '#4b6478' : '#1f5078', grain: 0.1, layers: [{ edge: [2, 1], blur: 0.6, color: lit ? '#ffcf8a' : '#6fb0d0', a: 0.8 }] }); }
        const back = -10 * B, frt = 9.5 * B;
        cloth(g, wo ? [[-6, -81], [0, -84], [6, -79], [8.5, -68], [7, -55], [12 * B + sw * 1.2, -30], [17 * B + sw * 2.6, -8, 1], [4 + sw * 2.2, -5.5], [-9 + sw * 2.4, -6], [-20 * B + sw * 3.4, -10, 1], [-13 * B + sw * 1.4, -34], [-8, -56], [-10, -70]]
            : [[-7, -81], [0, -84], [7, -79.5], [frt + 1, -66], [frt + 0.6 * (B - 1) * 14, -48], [12.5 * B + sw * 2.4, hem + 2, 1], [3 + sw * 2, hem + 5], [-6 + sw * 2.4, hem + 4], [-15.5 * B + sw * 3.4, hem, 1], [back - 1.5 - (B - 1) * 6, -46], [back - 0.5, -67]], c, lit, { w: 8 * B });
        if (wo) cloth(g, [[8, -52, 1], [10.5 * B, -34], [13 * B + sw * 2, -15, 1], [6 + sw * 2, -13, 1], [4, -34]], o.col2, lit, { w: 5 }); // an apron
        else { P.line(g, [[-9 * B, -47], [1, -45.5], [10 * B, -48]], 2.6, lit ? '#1c1418' : '#0f2c49', 0.9, 0.5, 0.8); }
        // head: a face with a nose, then what keeps it warm
        P.form(g, [[-4, -84], [-5, -94], [0, -100], [6, -98], [7.6, -93.5], [11.6, -90.4], [8, -88.4], [7, -83.5], [2, -81]], { fill: lit ? '#8a5444' : '#1f527c', grain: 0.1, dot: 0.45, layers: lit ? [{ edge: [6, 1.5], blur: 2.4, color: '#f0a870', a: 0.95 }, { edge: [1.2, 0.2], blur: 0.4, color: '#ffe2ae', a: 0.9 }] : [{ edge: [1.2, -0.8], blur: 0.5, color: '#5b9cc0', a: 0.7 }] });
        if (lit) P.dot(g, 5.6, -93, 0.75, 1.1, 0, '#2a1512');
        if (o.beard) cloth(g, [[1, -88, 1], [8, -87.5, 1], [9, -80], [4, -72, 1], [-1, -80]], '#d8d0c0', lit, { w: 3 });
        cloth(g, [[-7, -86], [1, -83.6], [8, -85], [9, -80], [1, -77.6], [-8, -80]], o.col2, lit, { w: 4 }); cloth(g, [[-6, -84, 1], [-14, -78 + 2.6 * sw], [-19 - sw, -70 + 3 * sw, 1], [-13, -69 + 1.4 * sw, 1], [-6, -78, 1]], o.col2, lit, { w: 3 });
        hat(g, o.hat, o.hatc ?? c, lit, 0, -99);
        // the arm that carries the lamp
        const A = o.arm === 'high' ? [[4, -78], [10, -76], [17, -88], [23, -99, 1], [18.5, -101.5, 1], [10, -90], [3, -70]] : [[3, -78], [9, -77], [16, -66], [25, -61.5, 1], [24, -56, 1], [12, -58.5], [4, -66]], hd = o.arm === 'high' ? [20.8, -101] : [25, -58.8];
        if (o.arm !== 'none') { if (!o.bare) lampion(g, hd[0] + 1, hd[1] + 1.4, out, lit); cloth(g, A, c, lit, { w: 5 }); P.form(g, P.ell(hd[0], hd[1], 3.7, 3.4, 0.3, 7), { fill: lit ? '#b8803e' : '#1f527c', grain: 0, layers: lit ? [{ edge: [1.4, 1], blur: 0.6, color: '#ffe0a0', a: 0.9 }] : [] }); }
    }
    const LAMP = { low: [26, -44], high: [21.8, -86] };     // the middle of the flame, in the same units
    function dog(g, x, k, col, lit, step, bare) {
        g.save(); g.translate(x, 0); g.scale(k, k);
        if (!bare) for (const [a, d] of [[-11, -2], [-8, 2], [8, 2], [11, -2]]) P.line(g, [[a, -14], [a + d * (step ? 1 : -1) * 0.8, -7], [a + d * (step ? 1 : -1) * 1.6, 0]], 4, lit ? '#241a1c' : '#123354', 1, 0.3, 0.7);
        P.line(g, [[-12, -20], [-20, -25], [-22, step ? -35 : -31]], 4.4, lit ? mix(col, '#13263c', 0.5) : '#1a4468', 1, 0.3, 0.5);
        cloth(g, [[-14, -20], [-10, -25], [4, -24], [11, -30], [13, -37], [19, -39], [23, -35], [30, -32.5], [29, -29], [21, -27], [17, -19], [10, -12], [-4, -14], [-13, -12]], col, lit, { w: 5 });
        cloth(g, [[14, -38], [11, -33], [12, -27], [16, -29], [18, -36]], mix(col, '#1a100c', 0.5), lit, { w: 2 });
        g.restore();
    }
    // who they are, from the village outwards; what is not written is drawn by lot
    const WHO = {
        0: { kind: 'man', hat: 'tall', build: 0.86, arm: 'high', tall: 1.1, col: 2 }, 1: { kind: 'woman', hat: 'scarf', build: 1.3, arm: 'low', col: 0, tall: 0.88 },
        2: { kind: 'man', hat: 'fur', build: 1.35, arm: 'low', tool: 'shovel', col: 4, tall: 1, beard: 1 }, 3: { kind: 'woman', hat: 'hood', build: 1, arm: 'low', col: 5, with: 'child' },
        4: { kind: 'man', hat: 'cap', build: 0.95, arm: 'low', col: 1, with: 'dog', tall: 1.04 }, 5: { kind: 'man', hat: 'wool', build: 1.05, arm: 'none', col: 3, with: 'shoulders', tall: 1.02 },
        6: { kind: 'woman', hat: 'brim', build: 0.92, arm: 'high', col: 7, tall: 0.98 }, 7: { kind: 'man', hat: 'cap', build: 1.1, arm: 'low', col: 8, with: 'ladder', tall: 1 }, 8: null,
        9: { kind: 'child', hat: 'pom', build: 1.15, arm: 'high', col: 6, tall: 0.62 }, 10: { kind: 'man', hat: 'fur', build: 1.2, arm: 'low', col: 9, with: 'sledge', tall: 0.98 }, 11: null,
        12: { kind: 'woman', hat: 'scarf', build: 1.05, arm: 'high', col: 2, tall: 0.93 }, 13: { kind: 'man', hat: 'brim', build: 0.85, arm: 'low', tool: 'shovel', col: 0, tall: 1.12 }, 14: { kind: 'man', hat: 'wool', build: 1.4, arm: 'low', col: 5, tall: 0.86, beard: 1 },
        15: { kind: 'woman', hat: 'hood', build: 1.1, arm: 'low', col: 1, with: 'child' }, 17: { kind: 'man', hat: 'tall', build: 0.8, arm: 'low', col: 3, tall: 1.08 }, 19: { kind: 'man', hat: 'cap', build: 1, arm: 'none', col: 7, with: 'shoulders' }, 22: { kind: 'man', hat: 'cap', arm: 'low', col: 4, with: 'dog' }, 26: { kind: 'man', hat: 'fur', build: 1.2, arm: 'low', col: 8, with: 'ladder' }, 27: null,
    };
    const COUNT = 62, CROWD = Array.from({ length: COUNT }, (_, i) => {
        if (WHO[i] === null) return null; const r = Motion.rng('soul' + i), pick = (a) => a[Math.floor(r() * a.length)], w = WHO[i] ?? {}, kind = w.kind ?? pick(['man', 'woman', 'man', 'woman', 'man', 'child']);
        return { i, kind, build: 0.85 + 0.5 * r(), tall: kind === 'child' ? 0.55 + 0.15 * r() : 0.9 + 0.2 * r(), hat: pick(kind === 'woman' ? ['scarf', 'hood', 'brim', 'scarf'] : ['cap', 'fur', 'wool', 'brim', 'cap', 'tall', 'pom']), arm: pick(['low', 'low', 'high']), tool: kind === 'man' && r() < 0.35 ? 'shovel' : null, ph: r(), off: (r() - 0.5) * 0.5, ...w, col: COAT[w.col ?? Math.floor(r() * 10)], col2: pick(CLOTH), hatc: r() < 0.5 ? COAT[Math.floor(r() * 10)] : pick(CLOTH) };
    });
    function sledge(g, lit) {
        { P.line(g, [[-50, -14], [-52, -3], [-62, -1], [-98, -1]], 3, lit ? '#6a4226' : '#17406a', 1, 0.4, 0.7); P.line(g, [[-52, -12], [-76, -11], [-101, -12]], 3.6, lit ? '#8a5830' : '#1d4c74', 1, 0.5, 0.9); for (const x of [-62, -90]) P.line(g, [[x, -12], [x, -2]], 2.4, lit ? '#5a3820' : '#17406a', 1, 0.5, 1); }
        cloth(g, [[-98, -13, 1], [-101, -24], [-92, -34], [-74, -37], [-58, -30], [-54, -13, 1]], '#b8584a', lit, { w: 9 }); cloth(g, [[-95, -27], [-88, -43], [-74, -46], [-64, -39], [-60, -29], [-76, -34]], '#c0b088', lit, { w: 7 }); P.line(g, [[-84, -13], [-82, -28], [-78, -45]], 1.6, lit ? '#3a2418' : '#123354', 0.9, 0.5, 0.9);
    }
    // one of them, with whatever comes along (the kit sheet)
    function soul(g, o, lit, step) {
        const s = { ...o, step }; g.save(); g.scale(o.tall, o.tall);
        if (o.with === 'child') { g.save(); g.translate(-23, 0); g.scale(0.56 / o.tall, 0.56 / o.tall); body(g, { kind: 'child', build: 1.2, col: '#b04a34', col2: '#d9c08a', hat: 'pom', hatc: '#4f83a8', arm: 'none', step: !step }, lit); g.restore(); P.line(g, [[-15, -33], [-11, -44], [-6, -56]], 5, lit ? mix(o.col, '#13263c', 0.45) : '#17406a', 1, 0.4, 0.8); }
        if (o.with === 'dog') dog(g, 52, 0.95, '#8a5a34', lit, step);
        if (o.with === 'sledge') {
            P.line(g, [[-8, -52], [-28, -34], [-52, -14]], 1.2, lit ? '#8a6238' : '#2a5c82', 1, 0.5, 0.8);
            sledge(g, lit);
        }
        if (o.with === 'ladder') { // the second man, then the ladder over both shoulders
            g.save(); g.translate(-86, 0); g.scale(0.94, 0.94); body(g, { kind: 'man', build: 0.9, col: '#7d5136', col2: '#4f83a8', hat: 'wool', hatc: '#c8402e', arm: 'none', step: !step }, lit); g.restore();
        }
        if (o.with === 'shoulders') { g.save(); g.translate(-3, -70); g.scale(0.56, 0.56); body(g, { kind: 'child', build: 1.15, col: '#c0473a', col2: '#e0b45a', hat: 'pom', hatc: '#d9a441', arm: 'high', step }, lit); g.restore(); }
        body(g, s, lit);
        if (o.with === 'shoulders') for (const x of [-6, 5]) { P.line(g, [[x - 1, -85], [x + 2.4, -77], [x + 2, -68]], 5, lit ? '#6a4238' : '#17406a', 1, 0.4, 0.8); P.form(g, P.ell(x + 3.6, -66, 4, 2.6, 0, 7), { fill: lit ? '#3a2420' : '#0f2c49', grain: 0 }); }
        if (o.with === 'ladder') {
            const wood = lit ? '#a8703a' : '#22587f', dk = lit ? '#6a4224' : '#17406a';
            for (let i = 0; i < 9; i++) { const x = -116 + i * 17; P.line(g, [[x, -87 + i * 0.9], [x + 2, -79 + i * 0.9]], 2, dk, 1, 0.5, 1); }
            P.line(g, [[-124, -88], [-50, -84], [30, -80]], 3, dk, 1, 0.5, 0.9); P.line(g, [[-122, -80], [-48, -76], [32, -72]], 3.6, wood, 1, 0.5, 0.9); if (lit) P.line(g, [[-90, -79.4], [-30, -76], [32, -73.2]], 1, '#ffd890', 0.9, 0.8, 0.1);
        }
        g.restore();
    }
    // --- walking: everything below is in ROAD lengths (1 = the height of a 1.75 m person), so that a foot stays where it was put
    const lay = (l) => { if (l >= 0) return road(l / LONG); const p = road(0); return { ...p, x: p.x + p.dx * l * p.s, y: p.y + p.dy * l * p.s }; };
    const hand = (o) => (o.with === 'shoulders' ? [(-3 + 20.8 * 0.56) * o.tall, (-70 - 101 * 0.56) * o.tall, 0.85] : o.arm === 'high' ? [21.8 * o.tall, -99.6 * o.tall, 1.35 * o.tall] : [26 * o.tall, -57.4 * o.tall, 1.35 * o.tall]);
    const wspr = (g, env, key, b, s, fn) => Motion.sprite('path:w' + key, { x: b[0], y: b[1], w: b[2], h: b[3] }, Math.max(0.25, Math.round(env.k * s / 100 * 40) / 40), fn).draw(g);
    const flat = (g, pts, col) => { g.fillStyle = col; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
    // two (or four) legs: each foot stands on its spot while the body goes over it, then steps. S = the step
    function legs(g, l, face, o) {
        const p = lay(l), S = o.S, ph = l / (2 * S) + (o.ph ?? 0);
        for (const [off, dx, tone] of o.set) {
            const u = (((ph + off) % 1) + 1) % 1, on = u < 0.6, k = on ? 0 : (u - 0.6) / 0.4, e = k * k * (3 - 2 * k), rel = on ? 1.2 * S * (0.5 - u / 0.6) : 1.2 * S * (e - 0.5), q = lay(l + rel + dx), s = q.s, c = o.w * s / 100;
            const fx = q.x, fy = q.y + (tone ? -0.014 : 0.012) * s - (on ? 0 : (o.up ?? 0.085) * s * Math.sin(Math.PI * Math.min(1, k * 1.05))), h = lay(l + dx), hx = h.x, hy = h.y - o.hip * p.s, kx = (hx + fx) / 2 + face * (0.03 + (on ? 0 : 0.05)) * s, ky = (hy + fy) / 2 - (on ? 0 : 0.02 * s);
            g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = tone ? o.far : o.near; g.lineWidth = c; g.beginPath(); g.moveTo(hx, hy); g.lineTo(kx, ky); g.lineTo(fx, fy - 0.03 * s); g.stroke();
            if (o.boot) { const r = face * (on ? (u > 0.46 ? (u - 0.46) / 0.14 * 0.5 : 0) : lerp(0.7, -0.2, e)), C = Math.cos(r), D = Math.sin(r), z = o.boot * s / 100, at = ([a, b]) => [fx + face * a * z * C - b * z * D, fy + face * a * z * D + b * z * C]; flat(g, [[-3.6, 0.6], [-3.2, -5], [2, -5.6], [8, -1.8], [7.8, 0.8]].map(at), mix('#1d171d', '#0c2743', o.dark ?? 0)); g.strokeStyle = mix(tone ? '#9a6238' : '#e8a058', '#2f6f97', o.dark ?? 0); g.lineWidth = 0.9 * z; g.beginPath(); g.moveTo(...at([2, -5.2])); g.lineTo(...at([7.8, -1.6])); g.stroke(); }
        }
    }
    // one of the row at the road length l, always solid: q = how far its light has come up (0 the night's dark blue … 1 lit); returns where its flame is
    function walker(g, env, o, l, q01 = 1) {
        const tint = (dark, lit) => mix(dark, lit, q01);
        const p = lay(l), s = p.s, face = p.dx < 0 ? -1 : 1, S = 0.34 * o.tall * (0.92 + 0.16 * o.ph), ph = l / (2 * S) + o.ph, few = s < 30, wo = o.kind === 'woman';
        const quart = (f) => { const n = few ? 2 : 4, q = Math.floor((((f * n) % n) + n) % n); return few ? q * 2 : q; }, SW = [0.75, 0.2, -0.75, -0.2];
        const put = (L, tall, key, paint, o2 = {}) => {
            const q = lay(L), z = q.s / 100, st = o2.S ?? S, f = L / (2 * st) + (o2.ph ?? o.ph), k = quart(f), bob = (o2.bob ?? 1.3) * Math.cos(f * 2 * TAU) * z;
            g.save(); g.translate(q.x, q.y + bob); g.rotate(face * ((o2.lean ?? 0.045) + (o2.still ? 0 : 0.012 * Math.sin(f * TAU)))); g.scale(face * z, z); const draw = (lit) => wspr(g, env, key + (o2.still ? '' : k) + (lit ? '' : 'D'), o2.box ?? [-60, -160, 150, 180], q.s, (c) => { c.save(); c.scale(tall, tall); paint(c, SW[k], lit); c.restore(); if (!lit) { c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = '#081a30'; c.globalAlpha = 0.66; c.fillRect(-400, -400, 800, 800); c.restore(); } });
            if (q01 < 1) draw(false); if (q01 > 0) { g.globalAlpha *= q01; draw(true); } g.restore(); return [q, z];
        };
        const pants = (col, k) => mix(mix('#3a2c2c', col, 0.12), '#13263c', k), man = (L, tall, w, S2, ph2) => legs(g, L, face, { S: S2, ph: ph2, set: [[0.5, 0, 1], [0, 0, 0]], hip: (w ? 0.2 : 0.34) * tall, w: (w ? 5 : 6.4) * tall, near: tint('#0c2540', pants('#7a5a3a', 0.35)), far: tint('#0a2038', pants('#203040', 0.75)), boot: tall, dark: 1 - q01 });
        const two = (L, x, y, tall) => { const q = lay(L), z = q.s / 100; return [q.x + face * x * tall * z, q.y + y * tall * z]; };
        if (o.with === 'child') { const T = 0.56, S2 = 0.21, L = l - 0.25; man(L, T, false, S2, o.ph + 0.3); put(L, T, 'kid', (c, sw, lit) => body(c, { kind: 'child', build: 1.2, col: '#b04a34', col2: '#d9c08a', hat: 'pom', hatc: '#4f83a8', arm: 'none', bare: 1, sw }, lit), { S: S2, ph: o.ph + 0.3, bob: 1 }); const a = two(L, 7, -66, T), b = two(l, -5, -52, o.tall); g.strokeStyle = tint('#0d2947', mix(o.col, '#13263c', 0.45)); g.lineWidth = 0.045 * s; g.lineCap = 'round'; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.03 * s, ...b); g.stroke(); }
        if (o.with === 'dog') { const L = l + 0.52, S2 = 0.17; legs(g, L, face, { S: S2, ph: o.ph, set: [[0.5, -0.1, 1], [0, 0.09, 1], [0, -0.1, 0], [0.5, 0.09, 0]], hip: 0.15, w: 3.8, up: 0.04, near: tint('#0c2540', '#3a2820'), far: tint('#0a2038', '#161c26') }); put(L, 0.95, 'dog', (c, sw, lit) => dog(c, 0, 1, '#8a5a34', lit, sw > 0, true), { S: S2, bob: 0.8, lean: 0, box: [-40, -60, 90, 70] }); }
        if (o.with === 'sledge') { const L = l - 0.8; put(L, 1, 'sledge', (c, sw, lit) => { c.translate(76, 0); sledge(c, lit); }, { still: 1, bob: 0, lean: 0, box: [-40, -60, 80, 70] }); const a = two(L, 26, -13, 1), b = two(l, -6, -50, o.tall); g.strokeStyle = tint('#2a5f88', '#8a6238'); g.lineWidth = 0.014 * s; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.06 * s, ...b); g.stroke(); }
        const pair = o.with === 'ladder', mate = l - 0.9;
        if (pair) { man(mate, 0.94, false, 0.31, 0.2); put(mate, 0.94, 'mate', (c, sw, lit) => body(c, { kind: 'man', build: 0.9, col: '#7d5136', col2: '#4f83a8', hat: 'wool', hatc: '#c8402e', arm: 'none', bare: 1, sw }, lit), { S: 0.31, ph: 0.2 }); }
        man(l, o.tall, wo, S, o.ph);
        // the lamp hangs from the fist and swings a little after the step
        const h = hand(o), z = s / 100, bob = 1.3 * Math.cos(ph * 2 * TAU) * z, H = [p.x + face * h[0] * z, p.y + h[1] * z + bob], a = 0.16 * Math.sin(ph * 2 * TAU - 1.1) + 0.05 * Math.sin(ph * TAU), F = [H[0] - Math.sin(a) * 11.6 * h[2] * z * face, H[1] + Math.cos(a) * 11.6 * h[2] * z];
        g.save(); g.translate(...H); g.scale(face * z * h[2], z * h[2]); g.rotate(a); wspr(g, env, 'lamp', [-8, -3, 16, 24], s * h[2], (c) => lampion(c, 0, 0, 1, true)); g.restore();
        put(l, o.tall, `soul${o.i}-`, (c, sw, lit) => { if (o.with === 'shoulders') { c.save(); c.translate(-3, -70); c.scale(0.56, 0.56); body(c, { kind: 'child', build: 1.15, col: '#c0473a', col2: '#e0b45a', hat: 'pom', hatc: '#d9a441', arm: 'high', bare: 1, sw: -sw }, lit); c.restore(); } body(c, { ...o, bare: 1, sw }, lit); if (o.with === 'shoulders') for (const x of [-6, 5]) { P.line(c, [[x - 1, -85], [x + 2.4, -77], [x + 2, -68]], 5, lit ? '#6a4238' : '#1b4a72', 1, 0.4, 0.8); P.form(c, P.ell(x + 3.6, -66, 4, 2.6, 0, 7), { fill: lit ? '#3a2420' : '#123250', grain: 0 }); } });
        if (pair) { // the ladder, on both shoulders
            const A = two(l, 36, -74, o.tall), B = two(mate, -34, -78, 0.94), d = 0.075 * s, ln = (a0, b0, w, col) => { g.strokeStyle = col; g.lineWidth = w * z; g.lineCap = 'butt'; g.beginPath(); g.moveTo(...a0); g.lineTo(...b0); g.stroke(); };
            ln([A[0], A[1] - d], [B[0], B[1] - d], 2.8, tint('#123a5c', '#5a3a22')); for (let i = 1; i < 10; i++) { const x = lerp(A[0], B[0], i / 10), y = lerp(A[1], B[1], i / 10); ln([x, y - d], [x + face * z, y], 2, tint('#0c2743', '#7a4e2a')); } ln(A, B, 3.4, tint('#0f2f50', '#a8703a')); ln([A[0], A[1] - z], [lerp(A[0], B[0], 0.8), lerp(A[1], B[1], 0.8) - z], 1, tint('#1d4c74', '#ffd890'));
        }
        return F;
    }
    const flameOf = (o) => (o.with === 'shoulders' ? [(-3 + LAMP.high[0] * 0.56) * o.tall, (-70 + LAMP.high[1] * 0.56) * o.tall] : [LAMP[o.arm === 'none' ? 'low' : o.arm][0] * o.tall, LAMP[o.arm === 'none' ? 'low' : o.arm][1] * o.tall]);
    // painted once for each of the two steps, lit and unlit
    function person(g, env, o, s, lit, step) {
        const q = Math.max(0.25, Math.round(env.k * s / 100 * 40) / 40), b = o.with === 'ladder' ? [-150, -150, 220, 170] : o.with === 'sledge' ? [-130, -150, 200, 170] : [-60, -160, 150, 180];
        Motion.sprite(`path:soul${o.i}${lit ? 'L' : 'D'}${step}`, { x: b[0], y: b[1], w: b[2], h: b[3] }, q, (c) => { const R = P.res; soul(c, o, lit, step); }).draw(g);
    }

    // --- the same train, asleep a long way off, seen from the side: 100 units = 1.75 m, rails at y = 0,
    // the buffers at x = 0. Taller, thinner chimney than any engine needs, and its bowl of snow
    const IRON = '#0e2438';
    function iron(g, pts, col = IRON, o = {}) { P.form(g, pts, { fill: col, grain: 0.12, dot: 0.45, layers: [...(o.first ?? []), { edge: [14, 16], blur: 9, color: '#061421', a: 0.6 }, { edge: [-9, -9], blur: 5, color: '#2f6f96', a: 0.8, spray: 0.3, dot: 0.6 }, { edge: [-3.4, -4], blur: 1, color: '#9fd4e8', a: o.rim ?? 0.8 }, ...(o.last ?? [])] }); }
    const load = (g, pts, o = {}) => P.form(g, pts, { fill: '#5fa9cd', grain: 0.16, dot: 0.5, layers: [{ edge: [3, 17], blur: 8, color: '#27698f', a: 0.9, spray: 0.4, dot: 0.6 }, { edge: [-6, -12], blur: 5, color: '#bfe4ee', a: 0.9, spray: 0.4, dot: 0.6 }, ...(o.last ?? [])] });
    function coach(g, i) {                                    // 0…620
        iron(g, [[0, -52, 1], [620, -52, 1], [612, -16, 1], [10, -16, 1]], '#081826', { rim: 0 });
        iron(g, [[0, -56, 1], [-2, -214, 1], [622, -216, 1], [620, -54, 1]], '#17405c', { rim: 0.5, last: [{ mass: [[-5, -112, 1], [630, -112, 1], [630, -50, 1], [-5, -50, 1]], color: '#0f2d43' }, { mass: [[-5, -215, 1], [630, -215, 1], [630, -196, 1], [-5, -196, 1]], color: '#081826', a: 0.8 }] });
        P.line(g, [[2, -113], [300, -112], [618, -113]], 3.4, '#6fb0cc', 0.8, 0.5, 0.8);
        const r = Motion.rng('coach' + i);
        for (let j = 0; j < 9; j++) {
            const x = 26 + j * 65.5, w = 44, dim = r() < 0.16 ? 0.45 : 1; if (j === 4) { P.line(g, [[x - 9, -200], [x - 9, -120], [x - 9, -58]], 3, '#061421', 0.8, 0.5, 1); P.line(g, [[x + 53, -200], [x + 53, -120], [x + 53, -58]], 3, '#061421', 0.8, 0.5, 1); }
            P.form(g, [[x - 5, -120, 1], [x - 5, -186], [x + 3, -193], [x + w - 3, -193], [x + w + 5, -186], [x + w + 5, -120, 1]], { fill: '#071522', grain: 0 });
            P.form(g, [[x, -124, 1], [x, -182], [x + 6, -188], [x + w - 6, -188], [x + w, -182], [x + w, -124, 1]], { fill: mix('#8a5228', '#ffc665', dim), grain: 0, layers: [{ grad: [0, -190, 0, -122, [[0, '#fff2c4'], [0.5, '#ffd27a00'], [1, '#d8742a']]], a: 0.85 * dim }, r() < 0.6 && { paint: (k) => { const hx = x + 12 + r() * 20; k.fillStyle = '#5a2a14'; P.dot(k, hx, -150, 7, 8.5); k.beginPath(); P.trace(k, [[hx - 13, -122, 1], [hx - 11, -137], [hx, -142], [hx + 11, -137], [hx + 13, -122, 1]]); k.fill(); if (r() < 0.6) k.fillRect(hx - 9, -161, 18, 6); }, blur: 0.6, a: 0.85 }, { paint: (k) => { k.fillStyle = '#071522'; k.fillRect(x - 2, -169, w + 4, 3); k.fillRect(x + w / 2 - 1.5, -192, 3, 24); } }] });
            load(g, [[x - 6, -118], [x + 4, -126], [x + w * 0.5, -124], [x + w - 4, -127], [x + w + 6, -118], [x + w * 0.5, -115]]);
        }
        iron(g, [[-14, -212, 1], [-10, -236], [40, -254], [580, -256], [632, -236], [636, -213, 1]], '#0c2233');
        load(g, [[-20, -222], [-14, -250], [30, -274], [160, -283], [330, -279], [470, -286], [590, -276], [634, -252], [640, -222], [610, -232], [560, -222], [500, -234], [410, -228], [330, -238], [240, -226], [150, -236], [70, -224], [20, -234]]);
        iron(g, [[404, -280, 1], [401, -318, 1], [424, -319, 1], [422, -280, 1]]); load(g, [[396, -316], [402, -330], [420, -331], [430, -317], [412, -314]]);
    }
    function engine(g) {                                      // 0…530
        iron(g, [[20, -20, 1], [30, -84, 1], [420, -86, 1], [524, -80, 1], [520, -18, 1]], '#081826', { rim: 0 });
        for (const x of [120, 200, 280]) { P.form(g, P.ell(x, -46, 34, 34, 0, 12), { fill: '#050f1a', grain: 0, layers: [{ edge: [-3, -4], blur: 1.4, color: '#3d7ea4', a: 0.8 }] }); P.dot(g, x, -46, 7, 7, 0, '#3d7ea4'); }
        iron(g, [[404, -64, 1], [402, -178, 1], [528, -180, 1], [526, -62, 1]], '#0e2538'); load(g, [[398, -176], [410, -200], [450, -214], [500, -206], [532, -182], [500, -172], [450, -180]]);
        iron(g, [[266, -84, 1], [262, -268, 1], [398, -272, 1], [396, -82, 1]], '#143650');
        for (const [x, w] of [[286, 38], [342, 34]]) P.form(g, [[x, -168, 1], [x, -226], [x + w / 2, -242], [x + w, -227], [x + w, -168, 1]], { fill: '#f0a048', grain: 0, layers: [{ grad: [0, -242, 0, -168, [[0, '#8a421c'], [0.5, '#e8903c00'], [1, '#ffe09a']]] }, x < 300 && { paint: (k) => { k.fillStyle = '#3a1a10'; P.dot(k, x + 22, -200, 8, 9); k.fillRect(x + 11, -213, 22, 6); k.beginPath(); P.trace(k, [[x + 6, -166, 1], [x + 10, -184], [x + 22, -190], [x + 34, -183], [x + 38, -166, 1]]); k.fill(); } }] });
        iron(g, [[36, -78, 1], [34, -196], [60, -214], [270, -216, 1], [272, -80, 1]], '#143750', { last: [{ mass: [[118, -80, 1], [116, -216, 1], [123, -216, 1], [125, -80, 1]], color: '#a9793f', a: 0.6 }, { mass: [[208, -80, 1], [206, -216, 1], [213, -216, 1], [215, -80, 1]], color: '#a9793f', a: 0.6 }] });
        load(g, [[52, -206], [70, -226], [140, -232], [262, -230], [268, -208], [230, -214], [190, -202], [140, -214], [100, -204]]);
        iron(g, [[128, -218, 1], [130, -250], [146, -268], [164, -250], [168, -218, 1]], '#17405a'); load(g, [[126, -244], [134, -270], [148, -280], [164, -268], [170, -244], [150, -250]]);
        iron(g, [[196, -220, 1], [198, -240], [212, -250], [226, -240], [230, -220, 1]], '#17405a'); load(g, [[194, -238], [204, -256], [222, -256], [232, -238], [212, -242]]);
        // the chimney: a tall funnel with its cup of snow
        iron(g, [[60, -210, 1], [68, -262], [64, -302], [40, -352, 1], [46, -366, 1], [118, -368, 1], [124, -354, 1], [98, -304], [92, -262], [104, -212, 1]], '#0f2a3f');
        load(g, [[34, -352], [40, -374], [66, -386], [104, -384], [126, -372], [132, -352], [112, -358], [82, -350], [56, -358]]);
        // the face: a disc a little turned to us, the lamp, the red beam
        P.form(g, P.ell(36, -142, 28, 66, 0, 14), { fill: '#1a4560', grain: 0.12, dot: 0.45, layers: [{ edge: [9, 9], blur: 6, color: '#081826', a: 0.8 }, { edge: [-5, -3], blur: 1.6, color: '#a9dcec', a: 0.9 }, { mass: P.ell(32, -138, 15, 40), color: '#0f2c41' }] });
        P.form(g, [[-8, -60, 1], [-6, -90, 1], [60, -88, 1], [60, -58, 1]], { fill: '#a83a2c', grain: 0.1, layers: [{ edge: [-4, -6], blur: 1.4, color: '#f0a070', a: 0.8 }, { edge: [0, 8], blur: 3, color: '#4a1a1c', a: 0.8 }] }); load(g, [[-14, -88], [0, -102], [30, -100], [62, -96], [66, -86], [30, -84]]);
        iron(g, [[250, -266, 1], [262, -290], [330, -306], [400, -296], [420, -268, 1]], '#0c2233'); load(g, [[242, -270], [256, -302], [300, -322], [360, -324], [410, -306], [430, -272], [400, -284], [350, -276], [300, -286], [262, -274]]);
        P.form(g, P.ell(22, -184, 26, 27, 0, 12), { fill: '#fff6d6', grain: 0, layers: [{ edge: [-3, 3], blur: 2, color: '#f0b45a', a: 0.7 }] });
    }
    // where the rails lie: the engine's nose, then each vehicle's place, its size and its slope
    const RAIL = [[1146, 342, 0.215, -0.045], [1262, 336, 0.203, -0.05], [1391, 329.5, 0.19, -0.06], [1512, 322, 0.178, -0.07]];
    const HEAD = [1146 + 22 * 0.215, 342 - 184 * 0.215];
    function farTrain(g) {
        for (let i = 3; i >= 0; i--) { const [x, y, s, k] = RAIL[i]; g.save(); g.transform(s, s * k, 0, s, x, y); i ? coach(g, i) : engine(g); g.restore(); }
        // the drift it has run into, up to the floor of the carriages
        P.form(g, [[1090, 352], [1128, 337], [1150, 327, 1], [1176, 333], [1230, 329], [1300, 325], [1390, 319], [1500, 313], [1640, 304, 1], [1640, 372, 1], [1400, 366], [1200, 368]], { fill: '#4a9cc6', grain: 0.2, dot: 0.7, fade: [0, 366, 0, 334], layers: [{ grad: [0, 325, 0, 368, [[0, '#4a9cc6'], [1, '#3f8fbf']]] }, { edge: [-3, -6], blur: 2.4, color: '#b9e0ea', a: 0.8, spray: 0.6, dot: 0.7 }] });
    }

    // --- a house of the village, built on the ground like a box: corners A (left) B (near) C (right, further back)
    function house(g, seed, o) {
        const r = Motion.rng('house' + seed), up = (p, h) => [p[0] + (o.tilt ?? 0) * h, p[1] - h * size(p[1]) / 1.75], md = (p, q, t = 0.5) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], { A, B, C, eave, ridge } = o, Dd = [A[0] + C[0] - B[0], A[1] + C[1] - B[1]];
        const R1 = up(md(B, C), ridge), R0 = up(md(A, Dd), ridge * 1.02), a = up(A, eave), b = up(B, eave), c = up(C, eave), m = size(B[1]) / 1.75, col = o.col ?? '#143350';
        const wall = (pts, col2, warm) => P.form(g, pts, { fill: col2, grain: 0.16, dot: 0.6, layers: [{ paint: (k) => { for (let i = 0; i < 12; i++) { const u = i / 12 + r() * 0.05, p = md(pts[0], pts[1], u), q = md(pts[3] ?? pts[2], pts[2], u); P.line(k, [p, md(p, q), q], 0.12 * m, '#081a2c', 0.7, 0.5, 0.8); } } }, { edge: [0, -0.55 * m], blur: 0.3 * m, color: '#061220', a: 0.8 }, warm && { grad: warm, spray: 0.5, dot: 0.7 }] });
        wall([[...a, 1], [...b, 1], [...B, 1], [...A, 1]], mix(col, '#0a1c30', 0.35));
        P.form(g, [[...b, 1], [...R1, 1], [...c, 1], [...C, 1], [...B, 1]], { fill: col, grain: 0.16, dot: 0.6, layers: [{ paint: (k) => { for (let i = 1; i < 9; i++) { const p = md(B, C, i / 9), q = up(p, ridge); P.line(k, [p, md(p, q), q], 0.11 * m, '#081a2c', 0.7, 0.5, 0.8); } for (const h of [eave * 0.98]) P.line(k, [up(B, h), up(md(B, C), h), up(C, h)], 0.24 * m, '#0a1c2e', 0.9, 0.5, 0.9); } }, { edge: [0, -0.5 * m], blur: 0.25 * m, color: '#061220', a: 0.6 }, { edge: [0.12 * m, 0], blur: 0.06 * m, color: '#f0a050', a: 0.5 }] });
        // windows: gold, crossed, a hood of snow on each
        const pane = (P0, P1, h0, h1) => { const q = [up(P0, h0), up(P0, h1), up(P1, h1), up(P1, h0)].map((p) => [...p, 1]), cx = (q[0][0] + q[2][0]) / 2, cy = (q[0][1] + q[2][1]) / 2; P.form(g, q.map(([x, y]) => [lerp(cx, x, 1.28), lerp(cy, y, 1.2), 1]), { fill: '#0a1826', grain: 0 }); P.form(g, q, { fill: '#ffb449', grain: 0, layers: [{ mass: P.ell(cx, cy + 2, Math.abs(q[2][0] - q[0][0]) * 0.42, 0.42 * m), blur: 0.2 * m, color: '#ffe9ad' }, { edge: [0.08 * m, 0.14 * m], blur: 0.1 * m, color: '#d9762c', a: 0.8 }, { paint: (k) => { P.line(k, [md(q[0], q[3]), md(q[1], q[2])], 0.1 * m, '#4a2412', 1, 0.5, 1); P.line(k, [md(q[0], q[1], 0.55), md(q[3], q[2], 0.55)], 0.1 * m, '#4a2412', 1, 0.5, 1); } }] }); const s0 = up(P0, h0 - 0.05), s1 = up(P1, h0 - 0.05); P.line(g, [[s0[0] - 0.12 * m, s0[1]], md(s0, s1), [s1[0] + 0.12 * m, s1[1]]], 0.2 * m, '#7db8d2', 1, 0.5, 0.5); };
        for (const [side, u, v, h0, h1] of o.panes) side === 'f' ? pane(md(A, B, u), md(A, B, v), h0, h1) : pane(md(B, C, u), md(B, C, v), h0, h1);
        if (o.door) { const [side, u, v, h] = o.door, p = side === 'f' ? md(A, B, u) : md(B, C, u), q = side === 'f' ? md(A, B, v) : md(B, C, v); P.form(g, [[...p, 1], [...up(p, h), 1], [...up(q, h), 1], [...q, 1]], { fill: '#ffb552', grain: 0, layers: [{ grad: [0, up(p, h)[1], 0, p[1], [[0, '#e07a2c'], [0.6, '#ffb24c'], [1, '#ffd98a']]] }, { edge: [0.12 * m, 0], blur: 0.06 * m, color: '#7a3c18' }] }); }
        const heap = (p0, p1, k, hot) => { const T = []; const N = k < 0.6 ? 2 : 3; for (let i = 0; i <= N; i++) { const p = md(p0, p1, (i + 0.3) / (N + 0.6)); T.push([p[0], p[1] - m * k * (0.42 + 0.26 * r()) * (i % N ? 1 : 0.62)]); } const dx = p1[0] - p0[0], dy = p1[1] - p0[1]; P.form(g, [[p0[0] - 0.5 * m, p0[1] + 0.45 * m], ...T, [p1[0] + 0.45 * m, p1[1] + 0.25 * m], [p0[0] + dx * 0.5, p0[1] + dy * 0.5 + 0.9 * m]], { fill: '#24699a', grain: 0.2, dot: 0.7, fade: [0, Math.max(p0[1], p1[1]) + 0.7 * m, 0, Math.min(p0[1], p1[1]) + 0.1 * m], layers: [{ edge: [0, -0.16 * m], blur: 0.08 * m, color: '#7dbcd6', a: 0.8, spray: 0.65, dot: 0.7 }, hot && { edge: [0.1 * m, -0.3 * m], blur: 0.15 * m, color: '#f0a251', a: 0.75, spray: 0.75, dot: 0.7 }] }); };
        heap(A, B, 0.75, false); heap(o.door ? md(B, C, 0.66) : B, C, 0.8, true); if (o.door) heap(B, md(B, C, 0.24), 0.5, true);
        // the roof: two boards at the gable, then a quilt of snow with its own swellings
        const over = 0.42 * m, th = o.snow ?? 0.55, n = 7, E0 = [a[0] - over, a[1] + 0.18 * m], E1 = [b[0] + over * 0.6, b[1] + 0.26 * m], low = [], topE = [];
        const c1 = [c[0] + over * 0.5, c[1] + 0.1 * m], pk = [R1[0] + over * 0.5, R1[1] - 0.05 * m];
        P.line(g, [E1, md(E1, pk), pk], 0.32 * m, '#0a1826', 1, 0.5, 1); P.line(g, [pk, md(pk, c1), c1], 0.3 * m, '#0a1826', 1, 0.5, 1);
        P.form(g, [[...pk, 1], [...c1, 1], [c1[0] + 0.12 * m, c1[1] - 0.26 * m], [pk[0] + 0.12 * m, pk[1] - th * m, 1]], { fill: '#3f8fb8', grain: 0.16, dot: 0.6, layers: [{ edge: [2, -2], blur: 1, color: '#a9d8e6', a: 0.7 }] });
        for (let i = 0; i <= n; i++) { const p = md(E0, E1, i / n); low.push([p[0], p[1] + (i % 2 ? 0.34 : 0.06) * m * (0.5 + r()) + 0.05 * m]); topE.push([lerp(R0[0] - over, pk[0] + 0.1 * m, i / n), lerp(R0[1], pk[1], i / n) - th * m * (0.8 + 0.35 * r()) + Math.sin(i / n * Math.PI) * 0.16 * m]); }
        const top = Math.min(...topE.map((p) => p[1])), bot = Math.max(...low.map((p) => p[1]));
        P.form(g, [[...topE[0], 1], ...topE.slice(1, -1), [...topE[n], 0], ...low.slice().reverse().map((p, i) => (i ? p : [...p, 0])), [low[0][0] - 0.1 * m, low[0][1] - 0.3 * m]], { fill: o.roof ?? '#2f7bab', grain: 0.2, dot: 0.7, layers: [
            { grad: [0, top, 0, bot, [[0, '#4d9fc6'], [0.3, o.roof ?? '#2f7bab'], [1, '#1b5a88']]] },
            { mass: [md(topE[1], low[1], 0.3), md(topE[3], low[3], 0.45), md(topE[5], low[5], 0.35), md(topE[6], low[6], 0.6), md(topE[4], low[4], 0.72), md(topE[2], low[2], 0.65)], blur: 0.3 * m, color: '#1f6090', a: 0.6, spray: 0.7, dot: 0.9 },
            { edge: [-0.05 * m, -0.24 * m], blur: 0.12 * m, color: '#b5dfeb', a: 0.85, spray: 0.65, dot: 0.8 }, { edge: [0, 0.2 * m], blur: 0.1 * m, color: '#0f3f68', a: 0.8, spray: 0.4, dot: 0.7 }, o.glow && { edge: [1.5 * m, 0.25 * m], blur: 0.8 * m, color: '#d67c3a', a: 0.62 * o.glow, spray: 0.85, dot: 0.8 }, o.glow && { edge: [0.42 * m, 0.16 * m], blur: 0.24 * m, color: '#ffbe70', a: 0.8 * o.glow, spray: 0.7, dot: 0.7 }, o.glow && { edge: [0.06 * m, 0.09 * m], blur: 0.04 * m, color: '#ffe0a0', a: 0.9 * o.glow },
        ] });
        // ice along the eave, gold where a window is behind it
        for (let i = 0; i < 15; i++) { const u = (i + r()) / 15 * n, k = Math.min(n - 1, Math.floor(u)), p = md(low[k], low[k + 1], u - k), l = m * (0.15 + 0.5 * r() ** 2); g.fillStyle = r() < 0.4 ? '#f3c07c' : '#8ec8de'; g.beginPath(); g.moveTo(p[0] - 0.05 * m, p[1] - 0.06 * m); g.lineTo(p[0] + 0.05 * m, p[1] - 0.06 * m); g.lineTo(p[0], p[1] + l); g.fill(); }
        // the chimney: field stones, two faces, a slab with its load, the slates showing where it is warm
        if (o.pipe !== undefined) {
            const p = md([R0[0], R0[1]], pk, o.pipe), w = 0.46 * m, y0 = p[1] + 0.5 * m, y1 = p[1] - 1.2 * m, q = 0.1 * m, e = w * 0.62;
            P.form(g, [[p[0] - w * 1.25, y0 + 0.02 * m], [p[0] - w * 0.9, y0 - 0.2 * m], [p[0] + w + e, y0 - 0.36 * m], [p[0] + w * 1.3 + e, y0 - 0.16 * m], [p[0] + w * 0.9, y0 + 0.17 * m], [p[0] - w * 0.6, y0 + 0.15 * m]], { fill: '#0d2943', grain: 0.2, dot: 0.6 });
            const face = (pts, col, a0, a1) => P.form(g, pts, { fill: col, grain: 0.2, dot: 0.6, layers: [{ paint: (k) => { for (let i = 0; i < 6; i++) { const y = lerp(y0, y1, (i + 0.5) / 6); P.line(k, [[a0, y + r() * 3], [(a0 + a1) / 2, y - 1 + r() * 2], [a1, y + r() * 3]], 0.055 * m, '#071a2c', 0.9, 0.5, 0.6); for (let j = 0; j < 2; j++) { const x = lerp(a0, a1, r()); P.line(k, [[x, y], [x + r() * 2, y + (y0 - y1) / 12], [x, y + (y0 - y1) / 6]], 0.045 * m, '#071a2c', 0.8, 0.5, 0.5); } } } }, { edge: [-1.2, 0], blur: 0.6, color: '#5a9fc2', a: 0.6 }] });
            face([[p[0] - w, y0, 1], [p[0] - w * 0.92 + q, y1, 1], [p[0] + w * 0.92 + q, y1, 1], [p[0] + w, y0 + 0.06 * m, 1]], '#1c4160', p[0] - w, p[0] + w); face([[p[0] + w, y0 + 0.06 * m, 1], [p[0] + w * 0.92 + q, y1, 1], [p[0] + w * 0.92 + q + e, y1 - 0.07 * m, 1], [p[0] + w + e, y0 - 0.2 * m, 1]], '#0c2540', p[0] + w, p[0] + w + e);
            P.form(g, [[p[0] - w * 1.7, y0 + 0.24 * m], [p[0] - w * 0.9, y0 - 0.02 * m], [p[0] + w * 0.2, y0 + 0.08 * m], [p[0] + w * 1.1, y0 + 0.02 * m], [p[0] + w * 1.7 + e, y0 - 0.14 * m], [p[0] + w * 1.5, y0 + 0.42 * m], [p[0], y0 + 0.52 * m]], { fill: '#2a76a5', grain: 0.2, dot: 0.7, soft: 1, fade: [0, y0 + 0.46 * m, 0, y0 + 0.1 * m], layers: [{ edge: [0, -0.07 * m], blur: 0.04 * m, color: '#86c4db', a: 0.75, spray: 0.5, dot: 0.7 }] });
            P.line(g, [[p[0] - w * 1.12 + q, y1], [p[0] + q, y1 + 0.03 * m], [p[0] + w * 1.1 + e + q, y1 - 0.05 * m]], 0.17 * m, '#0a1c2e', 1, 0.5, 0.9);
            P.form(g, [[p[0] - w * 1.2 + q, y1 - 0.02 * m, 1], [p[0] - w * 0.7 + q, y1 - 0.3 * m], [p[0] + w * 0.1 + q, y1 - 0.27 * m, 1], [p[0] + w * 0.3 + q, y1 - 0.12 * m], [p[0] + w * 0.75 + q, y1 - 0.14 * m, 1], [p[0] + w + q, y1 - 0.3 * m], [p[0] + w * 1.15 + e + q, y1 - 0.1 * m, 1], [p[0] + q, y1 + 0.03 * m]], { fill: '#5ba7ca', grain: 0.1, layers: [{ edge: [-1, -0.09 * m], blur: 0.05 * m, color: '#c9e8ef', a: 0.8 }] });
        }
    }

    function sky(g) {
        P.form(g, FULL, { fill: '#174673', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 300, [[0, '#0f3059'], [0.45, '#1c5383'], [0.8, '#3b87b2'], [1, '#5aa6c8']]] },
            { mass: [[700, 260], [860, 150], [1060, 96], [1280, 90], [1480, 130], [1640, 200], [1640, 320], [700, 320]], blur: 46, color: '#7cc0d6', a: 0.7, spray: 0.15 },
        ] });
        const r = Motion.rng('stars'); for (let i = 0; i < 130; i++) { const x = 480 + r() * 1060, y = 6 + r() * 140, s = 0.5 + 1.5 * r() ** 5; g.globalAlpha = (0.3 + 0.6 * r()) * clamp(1.5 - y / 110); P.dot(g, x, y, s, s, 0, '#e4f3f8'); } g.globalAlpha = 1;
        // what is left of the storm: torn, dark, lit along the edge that looks at the clearing
        const cloud = (pts, col, lit, a, soft = 3) => P.form(g, pts, { fill: col, soft: soft * 1.6, grain: 0.14, dot: 0.8, layers: [{ edge: [24, 40], blur: 30, color: mix(col, lit, 0.6), a: a * 0.8, spray: 0.35, dot: 1 }, { edge: [8, 13], blur: 10, color: lit, a: a * 0.6, spray: 0.6, dot: 1 }, { edge: [2, 3.5], blur: 3, color: '#8cc6da', a: a * 0.34, spray: 0.7, dot: 0.9 }] });
        cloud([[640, 78, 1], [740, 60], [860, 66], [960, 52], [1080, 64, 1], [1000, 74], [930, 72, 1], [900, 84], [800, 80], [730, 90, 1]], '#1b4d7a', '#5fa2c2', 0.9, 2);
        cloud([[1120, 128, 1], [1220, 116], [1330, 120], [1460, 104, 1], [1400, 122], [1300, 130], [1210, 128]], '#3b81aa', '#9ad0de', 0.7, 3);
        cloud([[-60, -40, 1], [700, -40, 1], [742, -8], [650, 12, 1], [690, 24], [620, 40], [520, 38, 1], [548, 56], [450, 82], [360, 74, 1], [330, 98], [220, 92], [140, 122], [60, 112, 1], [30, 140], [-60, 148, 1]], '#0d2a4d', '#3a7aa4', 0.8);
        cloud([[880, -40, 1], [1640, -40, 1], [1640, 104, 1], [1560, 74], [1470, 92], [1400, 66, 1], [1330, 74], [1250, 44], [1160, 54, 1], [1120, 30], [1010, 34], [930, 10]], '#0f2f54', '#4b8fb5', 0.8);
    }
    function hills(g) {
        P.form(g, [[-20, 188, 1], [120, 170], [250, 178], [420, 150, 1], [500, 164], [640, 172], [760, 150], [840, 156], [1010, 134, 1], [1120, 152], [1260, 146], [1380, 122, 1], [1500, 140], [1620, 130, 1], [1620, 300, 1], [-20, 300, 1]], { fill: '#4b97bf', grain: 0.12, dot: 0.7, layers: [{ grad: [0, 130, 0, 230, [[0, '#4a94bd'], [1, '#8cc8da']]] }, { grad: [0, 0, 1000, 0, [[0, '#1d5686'], [1, '#1d568600']]], a: 0.75 }] });
        P.form(g, [[-20, 214, 1], [160, 190], [330, 200], [520, 184], [700, 200], [900, 178], [1080, 190], [1290, 166], [1460, 182], [1620, 160, 1], [1620, 360, 1], [-20, 360, 1]], { fill: '#4793bd', grain: 0.2, dot: 0.8, layers: [{ grad: [0, 170, 0, 330, [[0, '#3d8ab5'], [1, '#6db3cf']]] }, { grad: [0, 0, 900, 0, [[0, '#184d7c'], [1, '#184d7c00']]], a: 0.7 }] });
        slope(g, 'z', [-30, 110, 1630, 230], Array.from({ length: 150 }, (_, i) => { const q = Motion.rng('z' + i), x = -20 + i * 11 + q() * 9, Y0 = [[-20, 216], [160, 192], [330, 202], [520, 186], [700, 202], [900, 180], [1080, 192], [1290, 168], [1460, 184], [1640, 162]]; let y = 190; for (let j = 1; j < Y0.length; j++) if (x <= Y0[j][0]) { y = lerp(Y0[j - 1][1], Y0[j][1], (x - Y0[j - 1][0]) / (Y0[j][0] - Y0[j - 1][0])); break; } return [x, y + 4 + q() * 5, 8 + 20 * q() ** 2]; }), '#3580ac', '#6db2ce', { haze: '#5da6c6', a: 0.4, hz: 0.6 });
        const band = (seed, n, x0, x1, y, h0, h1) => { const r = Motion.rng(seed); return Array.from({ length: n }, (_, i) => { const u = (i + r() * 0.9) / n, x = lerp(x0, x1, u); return [x, y(x) + r() * 8, lerp(h0, h1, r() ** 1.6)]; }).sort((a, b) => a[1] - b[1]); };
        const Y = (pts) => (x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
        slope(g, 'a', [-30, 120, 1630, 260], band('a', 90, -20, 1620, Y([[-20, 228], [330, 214], [700, 214], [900, 196], [1290, 190], [1620, 184]]), 12, 34), '#3a86b2', '#6db2ce', { haze: '#66aecb', a: 0.5 });
        slope(g, 'b', [-30, 130, 1630, 300], band('b', 110, -20, 1620, Y([[-20, 266], [330, 250], [640, 262], [900, 246], [1290, 232], [1620, 220]]), 18, 52), '#2f78a6', '#69afcd', { haze: '#5fa8c8', a: 0.6 });
        slope(g, 'c', [-30, 130, 1630, 330], band('c', 90, -20, 1620, Y([[-20, 304], [200, 288], [420, 304], [640, 318], [860, 310], [1020, 302], [1360, 276], [1620, 262]]), 24, 66), '#24699a', '#5fa9ca', { haze: '#5aa4c6', hz: 0.6, a: 0.7 });
        g.save(); const D = g.createLinearGradient(-20, 0, 760, 0); D.addColorStop(0, '#0d3a66'); D.addColorStop(1, '#0d3a6600'); g.globalAlpha = 0.55; g.fillStyle = D; g.beginPath(); P.trace(g, [[-20, 176, 1], [120, 158], [250, 166], [420, 140, 1], [500, 156], [640, 164], [760, 140], [800, 146, 1], [800, 350, 1], [-20, 350, 1]]); g.fill(); g.restore();
        P.glow(g, 1080, 250, 420, '#a9d9e4', 0.34, 0.34);
    }
    // a fold of snow: a lit crest, a belly in shade, drawn swells
    function fold(g, f) {
        const top = Math.min(...f.crest.map((p) => p[1])), k = f.id / 4;
        P.form(g, f.pts, { fill: f.c[1], grain: 0.2, dot: 0.8, layers: [
            { grad: [0, top, 0, f.y1, [[0, f.c[0]], [0.4, f.c[1]], [1, f.c[2]]]] },
            { edge: [0, -26 * k - 5], blur: 14 * k + 3, color: f.c[0], a: 0.8, spray: 0.6, dot: 1 },
            { edge: [4, -7 * k - 1.5], blur: 3 * k + 0.8, color: f.lit, a: 0.75, spray: 0.7, dot: 1 },
            ...(SWELL[f.id] ?? []).map(([dark, pts, a = 0.6]) => ({ mass: pts, blur: 3 + 3.5 * f.id, color: dark ? mix(f.c[2], '#0a2a4c', 0.25) : mix(f.c[0], f.lit, 0.2), a, spray: 0.65, dot: 1 })),
        ] });
        // what the wind has left standing out of the snow
        const T = { 2: [[820, 452, 890, 7, 9], [1130, 400, 1190, 6, 9]], 3: [[640, 590, 730, 9, 16], [1130, 560, 1180, 6, 13]], 4: [[620, 842, 740, 12, 24], [240, 676, 290, 6, 16]] }[f.id] ?? [];
        T.forEach(([x0, y, x1, n, h], i) => { stubble(g, 'st' + f.id + i, [x0, y, 3], [x1, y - 3], n, h, mix(f.c[2], '#061a30', 0.7), f.id * 0.28); });
    }
    const SWELL = {
        1: [[1, [[560, 338], [700, 346], [860, 342], [980, 350], [820, 368], [640, 366]], 0.5]],
        2: [[1, [[600, 470], [760, 452], [960, 446], [1100, 426], [1220, 420], [1100, 470], [900, 500], [700, 500]], 0.75], [0, [[760, 440], [900, 430], [1040, 408], [1120, 400], [1020, 428], [880, 444]], 0.5], [1, [[1100, 372], [1180, 380], [1260, 400], [1200, 408], [1120, 392]], 0.5]],
        3: [[1, [[440, 560], [560, 580], [700, 604], [860, 632], [1000, 650], [860, 668], [640, 660], [470, 640]], 0.8], [0, [[520, 570], [640, 590], [760, 606], [700, 616], [580, 602]], 0.4], [0, [[1110, 520], [1200, 500], [1280, 480], [1240, 510], [1150, 540]], 0.5]],
        4: [[1, [[520, 700], [660, 716], [820, 708], [900, 700], [780, 734], [620, 742]], 0.55], [1, [[300, 850], [520, 868], [760, 850], [960, 800], [1060, 800], [1000, 880], [700, 930], [300, 930]], 0.7], [0, [[560, 836], [700, 834], [840, 812], [780, 838], [660, 850]], 0.35]],
        5: [[0, [[1040, 892], [1180, 856], [1300, 836], [1220, 866], [1100, 896]], 0.5]],
    };

    const F = (id) => [null, { snow: '#3f8fbb', top: '#5dabce', low: '#2f7dac', shade: '#2a74a4', lit: '#a5d6e6', dark: '#1a5380' }, { snow: '#2a75a5', top: '#4594bf', low: '#1c5c8c', shade: '#1a5787', lit: '#8fcbe0', dark: '#113f68' }, { snow: '#1b5c8b', top: '#317daa', low: '#114470', shade: '#103f69', lit: '#7dbdd8', dark: '#0a2c4b' }, { snow: '#13456d', top: '#235f8b', low: '#0b2f50', shade: '#0a2b49', lit: '#66aac9', dark: '#071d33' }, { snow: '#0b2743', top: '#14405f', low: '#071b30', shade: '#06182b', lit: '#3d7fa5', dark: '#040d18' }][id];
    const B = (id) => [null, { col: '#2a70a0', lit: '#7dbdd8' }, { col: '#1a5584', lit: '#74b6d2' }, { col: '#103f69', lit: '#66abc9' }, { col: '#0c2c4a', lit: '#5a9fc2' }, { col: '#061525', lit: '#2a6189' }][id];
    // everything that stands: kind, x, foot y, w, h, fold, in front of the road?
    const TREES = [];
    { const r = Motion.rng('stand'), put = (kind, x, y, w, h, id, front) => TREES.push({ kind, x, y, w, h, id, front: !!front, seed: 't' + TREES.length }), wood = (n, x0, x1, y0, y1, h0, h1, id, wide = 0.46) => { const L = []; for (let i = 0; i < n; i++) { const v = (i + 0.4 * r()) / n, h = lerp(h0, h1, r()) * lerp(0.86, 1.12, v); L.push([lerp(x0, x1, ((i * 0.618034) % 1) * 0.92 + r() * 0.08), lerp(y0, y1, v), h * (wide + 0.1 * (r() - 0.5)), h]); } L.sort((a, b) => a[1] - b[1]).forEach(([x, y, w, h]) => put('fir', x, y, w, h, id)); };
        wood(16, -20, 470, 296, 330, 46, 92, 1); wood(7, 700, 1000, 336, 344, 34, 62, 1); put('fir', 1046, 338, 34, 70, 1);
        put('mast', 236, 384, 15, 226, 2); put('mast', 268, 392, 18, 250, 2); wood(12, -30, 420, 376, 432, 84, 142, 2); wood(9, 1262, 1640, 410, 446, 50, 84, 2);
        put('mast', 668, 452, 15, 228, 2, 1); put('mast', 704, 458, 19, 254, 2, 1); put('fir', 736, 462, 48, 92, 2, 1); put('fir', 640, 460, 34, 60, 2, 1);
        put('mast', 372, 500, 24, 330, 3); put('mast', 420, 512, 20, 296, 3); wood(13, -40, 400, 480, 590, 130, 232, 3); put('fir', 452, 530, 74, 138, 3); wood(11, 1180, 1640, 500, 640, 120, 206, 3);
        put('fir', 812, 684, 84, 156, 3, 1); put('fir', 930, 688, 70, 128, 3, 1); put('fir', 874, 698, 112, 226, 3, 1);
        put('bole', 338, 716, 36, 0, 4); put('bole', 424, 738, 54, 0, 4); put('fir', 492, 734, 84, 150, 4); put('fir', 1240, 780, 120, 226, 4, 1); put('fir', 1330, 800, 140, 270, 4, 1); put('bole', 1052, 800, 46, 0, 4, 1); put('bole', 1262, 832, 24, 0, 4, 1); put('bole', 1406, 846, 74, 0, 4, 1);
        put('bole', 1560, 940, 150, 0, 5, 1); put('fir', 1450, 960, 250, 470, 5, 1); put('fir', 1200, 960, 170, 270, 5, 1); put('fir', 560, 990, 120, 160, 5, 1); put('fir', 642, 1000, 150, 196, 5, 1); put('fir', 716, 990, 100, 128, 5, 1);
    }
    TREES.forEach((q) => { let b = 1e9; for (let i = 0; i <= 240; i++) { const p = road(i / 240), d = Math.hypot(p.x - q.x, 1.8 * (p.y - q.y)) / p.s; if (d < b) { b = d; q.near = p; } } q.far = b; });

    const LEAN = { 1052: 10, 1262: -6, 1406: -16, 1560: 0, 338: 14, 424: 30 }, SPOT = document.createElement('canvas').getContext('2d'); SPOT.canvas.width = SPOT.canvas.height = 1;
    function pole(g, { kind, x, y, w, h, id, seed }) {
        const b = B(id);
        return kind === 'mast' ? trunk(g, seed, { x, w, y, top: y - h * 0.86, taper: 0.45, col: b.col, lit: b.lit, side: 1, litW: 0.2, frost: [b.lit, h * 0.25, 0.1], fk: 0.5 })
            : trunk(g, seed, { x, w, y, top: -30, taper: 0.72, lean: LEAN[x] ?? 0, bend: id === 5 ? -14 : undefined, col: b.col, lit: b.lit, side: 1, litW: 0.12, core: w > 60 ? '#061424' : null, frost: [id === 5 ? '#16405f' : '#4b98c0', w * 2.6, 0.075], fk: 0.7 });
    }
    function tree(g, q) {
        const { kind, x, y, w, h, id, seed } = q, f = FOLDS[id - 1];
        // what the pale sky behind the train throws: a long shadow towards us, to the left
        if (id < 5) { const L = kind === 'fir' ? h * 0.42 : near(y) * 2.6, k = kind === 'fir' ? w * 0.4 : w * 0.55; P.form(g, f.pts, { fill: N0, grain: 0, box: [x - L * 1.6 - k * 2, y - k, x + k * 3, y + L], layers: [{ mass: [[x - k, y - 2, 1], [x + k, y + 1, 1], [x - L * 0.9 + k * 0.5, y + L * 0.5], [x - L * 1.3, y + L * 0.62], [x - L * 1.1 - k * 0.5, y + L * 0.46]], blur: 1 + k * 0.1, color: mix(f.c[2], '#0a2a4c', 0.35), a: 0.6, spray: 0.55, dot: 0.8 }] }); }
        if (kind === 'fir') { fir(g, seed, { x, y, w, h, c: F(id), side: 1 }); return; }
        pole(g, q); if (kind === 'mast') { fir(g, seed, { x, y, w: h * 0.27, h, c: F(id), bare: 0.5, side: 1, tiers: 3 }); collar(g, seed, x, y, w * 0.9, f); return; }
        if (id === 5) { const r = Motion.rng('nb' + x); for (let i = 0; i < 46; i++) { const u = x - w * 0.42 + r() * w * 0.8, v = r() * 820, l = 60 + r() * 190; P.line(g, [[u, v], [u + (r() - 0.5) * 8, v + l / 2], [u + (r() - 0.5) * 12, v + l]], 1.4 + 3.6 * r(), r() < 0.62 ? '#030b14' : '#123452', 0.65); } }
        collar(g, seed, x, y, w, f);
    }
    const near = (y) => size(y);
    // the snow heaped at the foot of a trunk
    const collarPts = (seed, x, y, w) => { const r = Motion.rng('collar' + seed); return [[x - w * 1.5, y + w * 0.34], [x - w * 0.9, y + w * 0.02], [x - w * 0.45, y - w * 0.2 * (0.7 + r())], [x, y - w * 0.12], [x + w * 0.5, y - w * 0.26 * (0.7 + r())], [x + w, y + w * 0.02], [x + w * 1.6, y + w * 0.36], [x, y + w * 0.55]]; };
    function collar(g, seed, x, y, w, f, warm) {
        const pts = collarPts(seed, x, y, w), fade = [0, y + w * 0.5, 0, y + w * 0.1];
        if (!warm) return P.form(g, pts, { fill: f.c[1], grain: 0.2, dot: 0.8, fade, layers: [{ grad: [0, y - w * 0.2, 0, y + w * 0.5, [[0, f.c[1]], [1, f.c[2]]]], a: 0.6 }, { edge: [w * 0.05, -w * 0.12], blur: w * 0.05, color: f.lit, a: 0.75, spray: 0.7, dot: 0.9 }] });
        P.form(g, pts, { fill: N0, grain: 0, fade, layers: [{ edge: [warm[0], warm[1]], blur: w * 0.12, color: '#ef9f4a', a: warm[2] * 0.8, spray: 0.75, dot: 0.8 }, { edge: [warm[0] * 0.4, warm[1] * 0.45], blur: w * 0.05, color: '#ffe0a0', a: warm[2] * 0.9, spray: 0.6, dot: 0.8 }] });
    }
    // the same tree when the lamps reach it: gold from below, on the side of the road
    function treeWarm(g, q) {
        const { kind, x, y, w, h, id, seed, near, front } = q, s = Math.sign(near.x - x) || 1, a = clamp(1.25 - q.far / 4.2), H = near.s * (front ? 2.6 : 3.6);
        if (kind === 'fir') return firWarm(g, seed, { x, y, w, h }, front ? s * 0.4 : s * 0.8, a);
        const { c, hw, H: HT } = pole(SPOT, q), at = (d, e) => { const v = clamp(d / HT, 0, 1); return [c(v) + e * hw(v), y - d]; }, top = y - H;
        P.form(g, [[...at(0, -1.2), 1], at(H * 0.12, -1), at(H * 0.5, -1), [...at(H, -1), 1], [...at(H, 1), 1], at(H * 0.5, 1), at(H * 0.12, 1), [...at(0, 1.18), 1]], { fill: N0, grain: 0, dot: 0.8, fade: [0, top, 0, y - H * 0.1], layers: front ? [
            { edge: [s * w * 0.26, 0], blur: w * 0.12, color: '#d9772f', a: 0.8 * a, spray: 0.7, dot: 0.9 }, { edge: [s * w * 0.09, 0], blur: w * 0.05, color: '#ffc271', a: 0.95 * a, spray: 0.6, dot: 0.9 }, { edge: [s * 1.6, 0], blur: 0.5, color: '#fff0c4', a: a }] : [
            { grad: [0, top + H * 0.2, 0, y, [[0, '#a8562800'], [0.5, '#b9622ccc'], [1, '#e8953f']]], a: 0.85 * a, spray: 0.8, dot: 0.9 },
            { paint: (k) => { const r = Motion.rng(seed + 'wb'); for (let i = 0; i < w / 3; i++) { const e = r() * 1.8 - 0.9, d = r() * H * 0.6, l = H * (0.06 + 0.2 * r()); P.line(k, [at(d, e), at(d + l / 2, e + 0.04), at(d + l, e)], 0.8 + 1.8 * r(), '#4a2420', 0.6); } }, a: 0.8 },
            { edge: [-w * 0.3, 0], blur: w * 0.12, color: '#4a2a34', a: 0.6 * a, spray: 0.6 }, { edge: [w * 0.12, 0], blur: w * 0.05, color: '#ffcb80', a: 0.85 * a, spray: 0.6, dot: 0.9 }, { edge: [-w * 0.04, 0], blur: w * 0.02, color: '#ffcb80', a: 0.8 * a, spray: 0.5, dot: 0.9 }] });
        // the mound of snow stands before the trunk: the trunk's light stops at its outline
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(P.shape(collarPts(seed, x, y, kind === 'mast' ? w * 0.9 : w))); g.restore();
        collar(g, seed, x, y, kind === 'mast' ? w * 0.9 : w, null, [front ? s * w * 0.16 : w * 0.06, front ? -w * 0.02 : -w * 0.2, a * (front ? 0.7 : 1)]);
    }
    const boxOf = (q) => (q.kind === 'bole' ? [q.x - q.w * 1.8, q.y - size(q.y) * 4, q.w * 3.6, size(q.y) * 4 + q.w + 20] : q.kind === 'mast' ? [q.x - q.h * 0.2, q.y - q.h - 6, q.h * 0.4, q.h + 34] : [q.x - q.w * 0.8, q.y - q.h - 6, q.w * 1.6, q.h * 1.12 + 12]);

    // --- the light of the line on the snow, in short lengths, so that it can grow -----------------
    const RUN = (() => { const n = 40, R = []; for (let i = 0; i < n; i++) { const a = road(i / n), b = road((i + 1) / n), fa = foldOf(a.x, a.y), fb = foldOf(b.x, b.y); R.push({ i, u0: i / n, u1: (i + 1) / n, id: fa }); if (fb !== fa) R.push({ i: i + 'b', u0: i / n, u1: (i + 1) / n, id: fb }); } return R; })();
    // the road itself, trodden by whoever went first: a shallow trench, dark, with a lip that catches the sky
    function trodden(g, f) {
        const R = RUN.filter((q) => q.id === f.id); if (!R.length) return; const u0 = R[0].u0, u1 = R[R.length - 1].u1, L = [], M = [], n = Math.ceil((u1 - u0) * 90), r = Motion.rng('trod' + f.id);
        for (let i = 0; i <= n; i++) { const p = road(lerp(u0, u1, i / n)), w = p.s * (0.36 + 0.05 * r()); L.push([p.x + p.dy * w * 0.9, p.y - Math.abs(p.dx) * w * 0.34 - 0.06 * p.s]); M.push([p.x - p.dy * w * 0.9, p.y + Math.abs(p.dx) * w * 0.34 + 0.03 * p.s]); }
        const rib = [...L, ...M.reverse()];
        P.form(g, f.pts, { fill: N0, grain: 0, layers: [
            { mass: rib.map(([x, y]) => [x, y + 0.02 * size(y)]), blur: 0.5 + f.id * 0.5, color: mix(f.c[2], '#0d3156', 0.35), a: 0.75, spray: 0.4, dot: 0.7 },
            { paint: (c) => { for (let i = 0; i < n * 5; i++) { const p = road(lerp(u0, u1, r())), o = (r() - 0.5) * 0.5 * p.s; P.dot(c, p.x + o * p.dy + (r() - 0.5) * p.s * 0.4, p.y + o * 0.35 * Math.abs(p.dx), p.s * 0.055, p.s * 0.022, p.dy * 0.4, r() < 0.5 ? '#0c2f52' : f.lit); } }, a: 0.55 },
        ] });
    }
    function gold(g, f, q) {
        const n = 6, T = TREES.filter((t) => t.id === f.id && t.far < 3.2 && Math.abs(t.near.u - (q.u0 + q.u1) / 2) < 0.04), pts = Array.from({ length: n }, (_, i) => road(lerp(q.u0, q.u1, (i + 0.5) / n)));
        const pool = (c, k, col, a, sy) => { for (const p of pts) { const r = p.s * k; c.save(); c.translate(p.x, p.y); c.scale(1, sy); const G = c.createRadialGradient(0, 0, 0, 0, 0, r); dying(G, col, a, 1.5); c.fillStyle = G; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); } };
        // the trunks beside the road throw blades of shadow away from it
        const cut = (c) => { c.save(); c.globalCompositeOperation = 'destination-out'; for (const t of T) { const p = t.near, dx = t.x - p.x, dy = (t.y - p.y) || 1, l = Math.hypot(dx, dy) || 1, L = p.s * 2.2, w = t.kind === 'fir' ? t.w * 0.3 : t.w * 0.5; c.fillStyle = '#000c'; c.beginPath(); P.trace(c, [[t.x - w, t.y - 1, 1], [t.x + w, t.y + 1, 1], [t.x + dx / l * L + w * 1.6, t.y + dy / l * L, 1], [t.x + dx / l * L - w * 1.6, t.y + dy / l * L, 1]]); c.fill(); } c.restore(); };
        const m = pts[3], R = m.s * 3.4, xs = pts.map((p) => p.x), ys = pts.map((p) => p.y), box = [Math.min(...xs) - R, Math.min(...ys) - R * 0.5, Math.max(...xs) + R, Math.max(...ys) + R * 0.5];
        const far = clamp((62 - m.s) / 40), r = Motion.rng('prints' + q.i);           // far away the lamps are one line; near us, each has its own pool
        P.form(g, f.pts, { fill: N0, grain: 0, box, layers: [
            { paint: (c) => { pool(c, 2.7, '#b9602e', lerp(0.05, 0.22, far), 0.34); cut(c); }, spray: lerp(0.9, 0.35, far), dot: lerp(0.8, 0.5, far) },
            { paint: (c) => { pool(c, 1.5, '#ef9a44', lerp(0.05, 0.34, far), 0.34); cut(c); }, spray: lerp(0.75, 0.4, far), dot: lerp(0.7, 0.5, far) },
            { paint: (c) => { pool(c, 0.8, '#ffd98e', lerp(0.07, 0.42, far), 0.3); c.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 46; i++) { const p = road(lerp(q.u0, q.u1, r())), o = (r() - 0.5) * 0.5; P.dot(c, p.x + o * p.s * p.dy + (r() - 0.5) * p.s * 0.5, p.y + o * p.s * 0.4, p.s * 0.055, p.s * 0.02, 0, '#000a'); } }, spray: 0.45, dot: 0.7 },
        ] });
        return box;
    }
    // the pool of one lamp on the snow, sprayed; radius 100, flattened
    // a warm light that dies out before its alpha is too low to hold a colour (sprayed, those last levels turn into red and green specks)
    const dying = (G, col, a, e) => { const z = Math.max(0.1, 1 - (6 / 255 / a) ** (1 / e)), hex = (v) => col + Math.round(255 * v).toString(16).padStart(2, '0'); for (let i = 0; i <= 6; i++) G.addColorStop(i / 6 * z, hex(a * (1 - i / 6 * z) ** e)); G.addColorStop(z, col + '00'); G.addColorStop(1, col + '00'); };
    const halo = (g, env, x, y, s, k) => { const q = clamp(Math.round(env.k * s / 100 * 10) / 10, 0.1, 1.2); g.save(); g.translate(x, y); g.scale(s / 100, s / 100); g.globalAlpha *= k; Motion.sprite('path:pool', { x: -260, y: -100, w: 520, h: 200 }, q, (c) => {
        const G = (r, col, a, e) => (k2) => { k2.save(); k2.scale(1, 0.34); const R = k2.createRadialGradient(0, 0, 0, 0, 0, r); dying(R, col, a, e); k2.fillStyle = R; k2.fillRect(-r, -r, 2 * r, 2 * r); k2.restore(); };
        P.form(c, [[-260, -100, 1], [260, -100, 1], [260, 100, 1], [-260, 100, 1]], { box: [-260, -100, 260, 100], fill: N0, grain: 0, layers: [{ paint: G(225, '#a8582e', 0.62, 1.4), spray: 0.85, dot: 0.7 }, { paint: G(150, '#f2933a', 0.85, 1.25), spray: 0.7, dot: 0.7 }, { paint: G(92, '#ffcc78', 1, 1), spray: 0.4, dot: 0.6 }, { paint: G(46, '#ffeab4', 0.9, 1), blur: 2 }] });
    }).draw(g); g.restore(); };

    // the two woods, left and right, are one dark mass each: only their near edge catches the sky
    function gloom(c, id) {
        c.save(); c.globalCompositeOperation = 'source-atop'; const a = [0, 0.4, 0.62, 0.66][id];
        const G = c.createLinearGradient(-20, 0, 500, 60); G.addColorStop(0, '#0a2c50'); G.addColorStop(0.55, '#0c3358bb'); G.addColorStop(1, '#0c335800'); c.globalAlpha = a; c.fillStyle = G; c.fillRect(-20, 0, 540, 920);
        const Q = c.createLinearGradient(1640, 40, 1180, 0); Q.addColorStop(0, '#0a2c50'); Q.addColorStop(0.5, '#0c3358aa'); Q.addColorStop(1, '#0c335800'); c.globalAlpha = id === 1 ? 0.12 : a; c.fillStyle = Q; c.fillRect(1160, 0, 460, 920); c.restore();
    }
    const near5 = (c) => { c.save(); c.globalCompositeOperation = 'source-atop'; const G = c.createLinearGradient(0, 560, 0, 900); G.addColorStop(0, '#04101d55'); G.addColorStop(1, '#04101dbb'); c.fillStyle = G; c.fillRect(0, 0, W, H); c.restore(); };
    // row = { t0, v, home: [road length of each at t0], born: [second its lamp is lit, or -1e9], who: [index in CROWD],
    //         head(t): how far the first of all has got, pass(l): the second at which they went by l,
    //         lead: [{ at(t) → l, draw(g, env, t, s): facing right, feet on (0, 0), s = 1.75 m; flame(t, s) → [x, y] of the lamp in the same units, glow }] }
    // At t each of the row is at home + v (t2 - t0): real steps. The leaders go ahead of them all, and the lamps light behind their backs.
    // Whoever appears is solid from the first drawing, in the blue of the night: a spark, and in three drawings the light comes up on them
    function wide(g, t, env, row, o = {}) {
        const t2 = Film.twos(t), fl = Film.flick(t), e = o.cam ?? 0, folk = [], back = (h) => 1 + h * e;
        // the camera going back and up: what is near shrinks faster. h by depth; people take theirs from where they stand, so that nobody jumps from one fold to the next
        const DEPTH = [0, 0.026, 0.036, 0.05, 0.066, 0.16], PV = [860, 236], cam = (h, fn) => { g.save(); const k = back(h), dy = (o.rise ?? 0) * e * h; g.translate(PV[0], PV[1] + dy); g.scale(k, k); g.translate(-PV[0], -PV[1]); fn(); g.restore(); };
        const deep = (y) => (y < 412 ? 0.036 : y < 588 ? lerp(0.036, 0.05, (y - 412) / 176) : lerp(0.05, 0.066, clamp((y - 588) / 150)));
        const head = row.head(t) - 0.4;
        const lev = (u, d = 0.24) => sm((t - row.pass(u * LONG + 0.8)) / d);
        row.home.forEach((h, i) => { const w = CROWD[row.who[i]], l = h + row.v * (t2 - row.t0), age = t - row.born[i]; if (!w || age < 0 || l < -0.6 || l > LONG) return; const p = lay(l); const n = Math.floor((Math.floor(t * 24 + 1e-3) - Math.ceil(row.born[i] * 24 - 1e-3)) / 2); folk.push({ w, l, p, id: foldOf(p.x, p.y), spark: clamp(0.35 + age / 0.08), q: [0, 0.5, 0.86, 1][Math.min(3, n)], k: sm((age - 0.04) / 0.22), age }); });
        row.lead.forEach((b) => { const l = b.at(t); if (l < -0.6) return; const p = lay(l); folk.push({ lead: b, l, p, id: foldOf(p.x, p.y), spark: 1, q: 1, k: 1, age: 9 }); });
        for (const f of FOLDS) cam(DEPTH[f.id], () => {
            Film.plate(g, env, 'path:back' + f.id, (c) => { if (f.id === 1) { sky(c); hills(c); } fold(c, f); if (f.id === 1) { TREES.filter((q) => q.id === 1).forEach((q) => tree(c, q)); farTrain(c); } else TREES.filter((q) => q.id === f.id && !q.front).forEach((q) => tree(c, q)); if (f.id < 4) gloom(c, f.id); if (f.id === 4) village(c, 0); if (f.id === 5) near5(c); });
            if (f.id === 1) { headlight(g, env, fl); g.save(); g.translate(1163.6 - 1116 * 0.27, 259 - 206 * 0.27); g.scale(0.27, 0.27); g.globalAlpha = 0.9; Train.steam(g, t); g.restore(); o.over1?.(g); }
            const R = RUN.filter((q) => q.id === f.id);
            // the snow is only trodden where they have been: up to the feet of the first
            if (R.length && R[0].u0 * LONG < head) { const p = lay(head), end = R[R.length - 1], full = end.u1 * LONG <= head, a = road(R[0].u0); const right = road(end.u1).x > a.x, step = p.s * 0.22; for (let j = 0; j < (full ? 1 : 9); j++) { g.save(); if (!full) { g.beginPath(); if (j === 0) { if (right) g.rect(-40, 0, p.x - step * 8 + 40, 940); else g.rect(p.x + step * 8, 0, 1700, 940); } else g.rect(right ? p.x - step * (9 - j) : p.x + step * (8 - j), 0, step, 940); g.clip(); g.globalAlpha = 1 - j / 9; } Film.plate(g, env, 'path:trod' + f.id, (c) => trodden(c, f)); g.restore(); } }
            for (const q of R) { const k = lev((q.u0 + q.u1) / 2, 0.2 + 0.3 * (f.id === 4)); if (k < 0.01) continue; const a = road(q.u0), b = road(q.u1), r = Math.max(a.s, b.s) * 3.6, x = Math.min(a.x, b.x) - r, y = Math.min(a.y, b.y) - r * 0.5; g.save(); g.globalAlpha = k * fl * 0.94; spr(g, env, 'gold' + q.i + '-' + f.id, [x, y, Math.abs(a.x - b.x) + 2 * r, Math.abs(a.y - b.y) + r], (c) => gold(c, f, q)); g.restore(); }
            const warm = (front) => TREES.forEach((q) => { if (q.id !== f.id || q.front !== front || q.far > 4.6) return; const k = lev(q.near.u, 0.45); if (k < 0.01) return; g.save(); g.globalAlpha = k * fl; spr(g, env, 'warm' + q.seed, boxOf(q), (c) => treeWarm(c, q)); g.restore(); });
            warm(false);
            const L = folk.filter((q) => q.id === f.id).sort((a, b) => a.p.y - b.p.y), own = (q, fn) => { const h = back(deep(q.p.y)) / back(DEPTH[f.id]); g.save(); g.translate(...PV); g.scale(h, h); g.translate(-PV[0], -PV[1]); fn(); g.restore(); };
            const spot = (q) => { if (q.lead) { const F = q.lead.flame(t, q.p.s); return [q.p.x + (q.p.dx < 0 ? -1 : 1) * F[0], q.p.y + F[1]]; } const h = hand(q.w), z = q.p.s / 100, face = q.p.dx < 0 ? -1 : 1; return [q.p.x + face * h[0] * z, q.p.y + (h[1] + 11.6 * h[2]) * z]; };
            // each lamp's own snow: it opens from the flame outwards
            g.save(); g.clip(P.shape(f.pts)); for (const q of L) if (q.k > 0.01) own(q, () => { const F = spot(q), z = lerp(0.35, 1, q.k); g.save(); g.translate(F[0], q.p.y + q.p.s * 0.05); g.scale(z, z); g.translate(-F[0], -(q.p.y + q.p.s * 0.05)); halo(g, env, F[0], q.p.y + q.p.s * 0.05, q.p.s, 0.9 * q.k * fl); g.restore(); }); g.restore();
            for (const q of L) if (q.k > 0.01) own(q, () => { const F = spot(q); P.glow(g, ...F, q.p.s * 1.5, '#ff9a3c', (q.lead?.glow ?? 0.36) * q.k * Film.flick(t, q.w?.i ?? 70)); });
            for (const q of L) own(q, () => {
                const { w, p, l, k, spark } = q, s = p.s, face = p.dx < 0 ? -1 : 1, fz = 1 + 1.5 * (1 - sm(q.age / 0.3)), r = Film.flick(t, (w?.i ?? 70) * 1.7); let F = spot(q);
                // the halo of the flame is behind whoever carries it: nothing veils a person
                P.glow(g, ...F, s * 0.42 * fz + 3, '#ff8a22', 0.6 * spark * r, 1, 'source-over'); P.glow(g, ...F, s * 0.42 * fz + 3, '#ffb650', 0.8 * spark * r);
                // the shadow its own lamp gives it, thrown back over the snow
                g.save(); g.globalAlpha = 0.7 * k; g.fillStyle = '#123f6b'; g.beginPath(); P.trace(g, [[p.x - s * 0.09, p.y - s * 0.02], [p.x + s * 0.1, p.y - s * 0.02], [p.x + s * 0.06, p.y + s * 0.03], [p.x - face * s * 0.6, p.y + s * 0.1], [p.x - face * s * 0.75, p.y + s * 0.03]]); g.fill(); g.restore();
                if (q.lead) { g.save(); g.translate(p.x, p.y); g.scale(face, 1); q.lead.draw(g, env, t, s); g.restore(); } else F = walker(g, env, w, l, q.q);
                P.glow(g, ...F, s * 0.17 + 2.6, '#ffb650', 0.7 * spark * r); P.glow(g, ...F, s * 0.12 + 2.2, '#fff0b8', spark); P.dot(g, F[0], F[1], (s * 0.026 + 0.5) * spark, (s * 0.038 + 0.6) * spark, 0, '#fffbe6');
            });
            if (f.id === 4) { plume(g, env, t, 'sm2', ...MOUTHS[1], 0.62, o.wind ?? 0.9); plume(g, env, t + 3, 'sm3', ...MOUTHS[0], 0.5, o.wind ?? 0.9); Film.plate(g, env, 'path:village', (c) => { spill(c); village(c, 1); village(c, 2); }); plume(g, env, t + 6, 'sm1', ...MOUTHS[2], 0.95, o.wind ?? 0.9); P.glow(g, 200, 806, 130, '#ff9a3c', 0.3 * fl); }
            if (f.id > 1 && TREES.some((q) => q.id === f.id && q.front)) Film.plate(g, env, 'path:front' + f.id, (c) => { TREES.filter((q) => q.id === f.id && q.front).forEach((q) => tree(c, q)); if (f.id === 5) near5(c); });
            warm(true);
            if (f.id === 4) o.air?.(g);
        });
    }
    // the engine's whistle: a white jet from its dome, straight up, that opens and thins. u = seconds since the valve opened, on = seconds it stays open
    function whistle(g, env, u, on = 0.5) {
        const X = HEAD[0] + 41, Y = HEAD[1] - 24; if (u <= 0) return; const n = 30;
        for (let i = 0; i < n; i++) {
            const b = i / n * on, a = u - b; if (a <= 0) continue; const r = Motion.rng('toot' + i), up = 178 * (1 - Math.exp(-a * 3.1)) + 9 * a, q = 0.05 + 0.31 * (1 - Math.exp(-a * 2)), al = clamp(a * 14) * Math.exp(-a * 0.8) * 0.85;
            g.save(); g.globalAlpha = al; g.translate(X + (r() - 0.5) * 30 * (1 - Math.exp(-a * 1.8)), Y - up * (0.86 + 0.2 * r())); g.rotate(r() * 6); g.scale(q, q * 1.15);
            Motion.sprite('path:toot' + i % 3, { x: -70, y: -70, w: 140, h: 140 }, clamp(env.k * 0.5, 0.3, 1), (c) => { const z = Motion.rng('tt' + i % 3); P.form(c, Array.from({ length: 9 }, (_, j) => { const w = j / 9 * TAU, R = 36 + 13 * z(); return [Math.cos(w) * R, Math.sin(w) * R]; }), { fill: '#bfe2ec', soft: 9, grain: 0.1, box: [-68, -68, 68, 68], layers: [{ edge: [6, 14], blur: 14, color: '#6fb0cc', a: 0.6, spray: 0.3 }, { edge: [9, -10], blur: 10, color: '#f4fbf8', a: 0.8, spray: 0.3 }] }); }).draw(g); g.restore();
        }
        if (u < on + 0.08) { const a = clamp(u * 20) * clamp((on + 0.08 - u) * 12), h = 30 * clamp(u * 9); const G = g.createLinearGradient(0, Y, 0, Y - h); G.addColorStop(0, '#ffffffee'); G.addColorStop(1, '#e8f6f800'); g.save(); g.globalAlpha = a; g.fillStyle = G; g.beginPath(); g.moveTo(X - 0.8, Y); g.lineTo(X + 0.8, Y); g.lineTo(X + 4, Y - h); g.lineTo(X - 4, Y - h); g.fill(); g.restore(); }
    }
    // the beam of the engine and the windows' light on the snow under them
    function headlight(g, env, k) {
        spr(g, env, 'beam', [640, 120, 960, 380], (c) => {
            P.form(c, [[HEAD[0], HEAD[1] - 3, 1], [1010, 262, 1], [760, 270, 1], [700, 440, 1], [930, 420, 1], [HEAD[0], HEAD[1] + 4, 1]], { fill: N0, grain: 0, box: [640, 200, 1160, 470], soft: 9, layers: [{ grad: [HEAD[0], HEAD[1], 760, 390, [[0, '#ffedb4'], [0.18, '#f3dca0b0'], [0.5, '#a9d2d060'], [1, '#7fc0d600']]], a: 0.6 }] });
            for (let i = 1; i < 4; i++) { const [x, y, s] = RAIL[i]; for (let j = 0; j < 9; j++) { const X = x + (48 + j * 65.5) * s; P.glow(c, X, y + 4 - j * 0.6, 13, '#ffb050', 0.4, 0.5, 'source-over'); } P.glow(c, x + 310 * s, y - 150 * s, 72, '#ff9a3c', 0.34, 0.6, 'source-over'); }
        }, 0.6);
        P.glow(g, HEAD[0], HEAD[1], 190, '#9fd0d6', 0.35 * k); P.glow(g, HEAD[0], HEAD[1], 70, '#ffe2a0', 0.8 * k); P.glow(g, HEAD[0], HEAD[1], 20, '#fffbe6', 1);
    }
    // the edge of the village: three crooked houses and the light they leave on the snow
    const HOUSES = [
        ['v3', { A: [150, 634], B: [240, 628], C: [272, 606], eave: 2.4, ridge: 5.4, col: '#173a58', panes: [['f', 0.3, 0.55, 0.9, 1.9], ['s', 0.34, 0.7, 0.8, 2.0]], pipe: 0.3, tilt: 0.02, glow: 0.9 }],
        ['v2', { A: [-8, 664], B: [112, 654], C: [152, 624], eave: 2.6, ridge: 5.7, col: '#123049', panes: [['f', 0.5, 0.7, 0.9, 1.9], ['s', 0.35, 0.65, 0.9, 2.0]], pipe: 0.3, tilt: 0.03, glow: 0.7 }],
        ['v1', { A: [-70, 872], B: [150, 852], C: [214, 792], eave: 2.5, ridge: 6.0, col: '#143350', panes: [['f', 0.42, 0.57, 0.75, 1.85], ['f', 0.72, 0.87, 0.75, 1.85], ['s', 0.34, 0.62, 3.1, 4.3]], door: ['s', 0.28, 0.62, 2.15], pipe: 0.56, tilt: -0.012, glow: 1 }],
    ];
    const MOUTHS = [[200, 438], [56, 442], [99, 534]];                                     // where their smoke comes out
    const village = (g, i) => house(g, HOUSES[i][0], HOUSES[i][1]);
    // what falls out of a door on the snow
    function spill(g) { const f = FOLDS[3]; P.form(g, f.pts, { fill: N0, grain: 0, box: [140, 700, 520, 920], layers: [{ mass: [[160, 842, 1], [212, 788, 1], [300, 790], [300, 826], [230, 860]], blur: 18, color: '#cf7434', a: 0.62, spray: 0.8, dot: 0.7 }, { mass: [[172, 832, 1], [202, 800, 1], [240, 808], [232, 832], [196, 846]], blur: 8, color: '#ffbe6a', a: 0.7, spray: 0.6, dot: 0.7 }] }); }
    // smoke that has time to rise again: k = its size, w = how much the wind still takes it
    function plume(g, env, t, seed, x, y, k, w = 1, n = 11) {
        const L = Array.from({ length: n }, (_, i) => ({ i, u: (((i / n + t * 0.11) % 1) + 1) % 1 })).sort((a, b) => b.u - a.u);
        for (const { i, u } of L) { const r = Motion.rng(seed + i), q = k * (0.16 + 0.95 * u ** 0.8), a = Math.min(1, u * 9) * (1 - u) ** 1.4 * 0.72; g.save(); g.globalAlpha = a; g.translate(x - 118 * k * w * u ** 1.35 + (r() - 0.5) * 20 * k * u, y - 120 * k * u ** 0.86 + 5 * k * Math.sin(t * 0.9 + i) * u); g.rotate((r() - 0.5) * 0.9 + u * 0.4); g.scale(q, q * 0.84);
            Motion.sprite('path:puff' + i % 4, { x: -70, y: -60, w: 140, h: 120 }, clamp(Math.round(env.k * k * 5) / 5, 0.4, 2), (c) => { const s = Motion.rng('pf' + i % 4); P.form(c, Array.from({ length: 9 }, (_, j) => { const z = j / 9 * TAU, R = 34 + 13 * s(); return [Math.cos(z) * R * 1.15, Math.sin(z) * R * 0.85]; }), { fill: '#5695bb', soft: 5, grain: 0.18, box: [-68, -58, 68, 58], layers: [{ edge: [-6, 16], blur: 12, color: '#1f5a86', a: 0.75, spray: 0.4 }, { edge: [9, -11], blur: 10, color: '#a3d2e3', a: 0.7, spray: 0.4 }] }); }).draw(g); g.restore(); }
    }

    // =========================================================================================
    // C1 · the cathedral: one small lamp running through enormous trunks
    // =========================================================================================
    // the ground is a real plane, so that light and shadow turn as they would: at height y on the
    // screen a metre measures mtr(y) units; people run at y = RUN_Y, 150 units tall
    const EYE = 505, RUN_Y = 728, LENS = 620, UNIT = 0.384, mtr = (y) => UNIT * (y - EYE), plan = (x, y) => { const s = mtr(y); return [(x - 800) / s, LENS / s]; }, seen = ([X, Z]) => { const s = LENS / Math.max(2.2, Z); return [800 + X * s, EYE + s / UNIT]; };
    // foot x, foot y, width, lean (how far the top is to the right), far to near
    const PILLARS = [
        [36, 542, 22, 6], [150, 548, 34, -8], [262, 540, 18, 4], [404, 549, 30, 10], [478, 542, 20, -4], [612, 551, 36, -8], [742, 543, 22, 6], [872, 549, 30, -6], [968, 540, 18, 4], [1076, 550, 34, 8], [1184, 542, 24, -8], [1306, 552, 38, 6], [1420, 543, 22, -4], [1530, 549, 32, 8],
        [-4, 612, 84, 14], [232, 596, 54, -20], [330, 648, 104, 16], [540, 590, 44, 12], [668, 622, 70, -16], [866, 660, 128, -22], [1006, 594, 48, 18], [1222, 630, 88, -10], [1330, 600, 52, 14], [1462, 654, 122, 20], [1586, 606, 60, -12],
        [230, 744, 26, -8], [196, 772, 22, 10], [908, 806, 28, 8], [1290, 760, 24, -10], [306, 872, 32, 12],
        [398, 806, 92, 22], [676, 850, 58, -14], [1076, 822, 118, -26], [60, 1010, 250, -34], [1544, 1090, 270, 40],
    ].map(([x, y, w, lean], i) => ({ x, y, w, lean, i, front: y > RUN_Y, id: y < 560 ? 0 : y < 700 ? 1 : 2, at: plan(x, y), r: w / 2 / mtr(y) }));
    // its outline in its own upright coordinates: x from the axis, y the screen's; lean is a shear
    function pillar(q) {
        if (q.out) return q; const r = Motion.rng('pillar' + q.i), w = q.w / 2, y = q.y, e = (v, s) => [s * w * (1 + (r() - 0.5) * 0.09) * lerp(1, 0.84, v), lerp(y, -40, v)], fl = 1.32 + 0.3 * r(), fr = 1.28 + 0.34 * r();
        const L = [0.09, 0.26, 0.47, 0.7].map((v) => e(v, -1)), R = [0.09, 0.26, 0.47, 0.7].map((v) => e(v, 1));
        q.out = [[-w * fl, y + w * 0.12, 1], [-w * 1.12, y - w * 0.5], ...L, [-w * 0.82, -40, 1], [w * 0.84, -40, 1], ...R.reverse(), [w * 1.1, y - w * 0.46], [w * fr, y + w * 0.1, 1], [w * 0.4, y + w * 0.2], [-w * 0.4, y + w * 0.22]];
        q.path = P.shape(q.out); q.edge = [[[-w * 1.12, y - w * 0.5], ...L, [-w * 0.82, -40]], [[w * 1.1, y - w * 0.46], ...R.slice().reverse(), [w * 0.84, -40]]];
        // the bark: long cracks that split and close, a few plates, one or two knots
        q.bark = new Path2D(); const n = Math.round(5 + q.w / 9), c = document.createElement('canvas').getContext('2d');
        q.cracks = Array.from({ length: n * 5 }, () => { const u = (r() * 2 - 1) * 0.93, a = r(), l = (0.05 + 0.13 * r()), k = Math.sqrt(1 - u * u), P0 = []; for (let i = 0; i < 4; i++) { const v = a + l * i / 3; P0.push([(u + (r() - 0.5) * 0.05) * w * lerp(1, 0.84, v), lerp(y, -40, v)]); } return { p: P0, w: (0.8 + r() * 0.026 * q.w) * (0.35 + 0.65 * k), a: 0.45 + 0.5 * r() }; });
        q.stubs = q.w > 40 ? Array.from({ length: 1 + Math.floor(r() * 2.4) }, () => ({ e: r() < 0.5 ? -1 : 1, y: 60 + r() * 380, l: w * (0.35 + 0.4 * r()), k: Math.min(1, q.w / 120) * (0.6 + 0.4 * r()) })) : [];
        return q;
    }
    const upright = (c, q) => c.transform(1, 0, -q.lean / (q.y + 40), 1, q.x + q.lean * q.y / (q.y + 40), 0);      // (0, y) of the pillar → the screen
    function cracks(c, q, col, k = 1) { for (const { p, w, a } of q.cracks) P.line(c, p, w, col, a * k, 0.4, 0.05); }
    function column(g, q) {
        pillar(q); const c = [['#1d5179', '#2f6f97', '#17456b'], ['#123a5e', '#33769f', '#0a2540'], ['#0a1d31', '#22587f', '#05111f']][q.id], w = q.w;
        g.save(); upright(g, q);
        for (const o of q.stubs) { const x0 = o.e * q.w * 0.4, x1 = o.e * (q.w * 0.46 + o.l), y1 = o.y - o.l * 0.35, t = 11 * o.k; P.form(g, [[x0, o.y - t, 1], [x1, y1 - t * 0.3, 1], [x1 + o.e * 2, y1 + t * 0.35, 1], [x0, o.y + t * 1.1, 1]], { fill: c[2], grain: 0.1 }); P.form(g, [[x0, o.y - t], [lerp(x0, x1, 0.4), lerp(o.y, y1, 0.4) - t * 1.5], [x1, y1 - t * 0.9], [x1 + o.e * t * 0.3, y1 - t * 0.1], [lerp(x0, x1, 0.5), lerp(o.y, y1, 0.5) - t * 0.3]], { fill: c[1], grain: 0.2, dot: 0.8, layers: [{ edge: [-2, -4 * o.k], blur: 2, color: '#6fb0cc', a: q.id === 2 ? 0.35 : 0.7, spray: 0.6 }] }); }
        P.form(g, q.out, { fill: c[0], grain: 0.18, dot: 0.85, layers: [
            q.id < 2 && { grad: [0, q.y - 330, 0, q.y, [[0, '#2a668f00'], [1, q.id ? '#1f5880' : '#2f7198']]], a: 0.75 },
            q.w > 30 && { paint: (k) => cracks(k, q, c[2]), a: 0.75 },
            { edge: [w * 0.24, 0], blur: w * 0.12, color: c[2], a: 0.7, spray: 0.5, dot: 0.9 },
            { edge: [-w * 0.1, 0], blur: w * 0.06, color: c[1], a: 0.55, spray: 0.75, dot: 1 },
            q.w > 40 && { paint: (k) => frost(k, 'pf' + q.i, -w * 0.62, w * 0.6, q.y + 4, w * 1.9, q.id === 2 ? '#1d4f74' : '#3f86ac', w * 9, { side: -1, slant: 0.7, k: 0.8, long: 1.4, thin: 0.8 }), a: 0.8 },
        ] });
        g.restore();
        if (q.y < 900) collar(g, 'c' + q.i, q.x, q.y + w * 0.06, w * (q.id === 0 ? 0.8 : q.id === 2 ? 0.6 : 0.6), { c: [q.id === 2 ? '#133e61' : '#1f5a86', '#1a4f79', '#123f66'], lit: q.id === 2 ? '#3d7fa6' : '#5b9fc2' });
    }
    // small trees that live at their feet
    const YOUNG = [[428, 648, 70, 146], [962, 664, 84, 178], [1110, 640, 60, 122], [140, 656, 84, 172], [590, 620, 44, 88], [1330, 676, 80, 168]].map(([x, y, w, h], i) => ({ x, y, w, h, i, at: plan(x, y) }));
    function cathedral(g) {
        P.form(g, FULL, { fill: '#174a73', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 570, [[0, '#123a60'], [0.45, '#215f8f'], [1, '#4c9ac6']]] },
            { mass: [[240, 700], [330, 380], [470, 120], [560, -60], [860, -60], [840, 200], [900, 460], [1010, 700]], blur: 80, color: '#4f9fca', a: 0.6, spray: 0.15 },
            { mass: [[1000, -60], [1660, -60], [1660, 700], [1300, 700], [1120, 380]], blur: 90, color: '#082039', a: 0.7 }, { mass: [[-60, -60], [200, -60], [120, 300], [60, 700], [-60, 700]], blur: 70, color: '#082039', a: 0.7 }] });
        PILLARS.filter((q) => q.id === 0).forEach((q) => column(g, q));
        // the snow in the air between them and us
        { const V = g.createLinearGradient(0, 40, 0, 560); V.addColorStop(0, '#3f8cb800'); V.addColorStop(1, '#4f9dc8b0'); g.fillStyle = V; g.fillRect(0, 0, W, 560); }
        const Y = [[-20, 546, 1], [160, 537], [380, 548], [640, 535], [900, 545], [1140, 534], [1400, 546], [1620, 537, 1]];
        P.form(g, [...Y, [1620, 920, 1], [-20, 920, 1]], { fill: '#164a74', grain: 0.2, dot: 0.8, layers: [
            { grad: [0, 534, 0, 900, [[0, '#3f8ab6'], [0.3, '#22638f'], [1, '#133f65']]] }, { edge: [0, -7], blur: 4, color: '#5a9fc0', a: 0.6, spray: 0.7 },
            { mass: [[[-40, 650], [180, 626], [420, 642], [560, 670], [380, 694], [120, 680]], [[760, 770], [960, 740], [1240, 750], [1420, 794], [1180, 816], [900, 806]], [[-40, 830], [300, 796], [560, 830], [700, 930], [-40, 930]], [[980, 600], [1180, 580], [1380, 592], [1200, 612]]], blur: 14, color: '#0a2947', a: 0.6, spray: 0.65 },
            { mass: [[[540, 640], [700, 630], [860, 642], [720, 656]], [[1240, 720], [1420, 708], [1600, 720], [1440, 734]], [[180, 756], [360, 742], [500, 754], [340, 768]]], blur: 6, color: '#33769f', a: 0.55, spray: 0.7 }] });
        const all = [...PILLARS.filter((q) => q.id === 1), ...YOUNG.map((q) => ({ ...q, young: 1 }))].sort((a, b) => a.y - b.y);
        for (const q of all) if (q.young) { const c = F(4); fir(g, 'yo' + q.i, { ...q, c: { ...c, snow: '#1a4f78', top: '#296690', low: '#103a5c', shade: '#0f3656', lit: '#5ea3c4', dark: '#081f36' }, side: -1 }); } else column(g, q);
        for (const [a, b, k, c] of [[[300, 250], [226, 286], 1.1, '#0b2944'], [[866, 170], [950, 214], 1.2, '#0b2944'], [[1300, 300], [1220, 330], 1.2, '#0b2944'], [[1150, 220], [1196, 246], 0.8, '#0b2944']]) fringe(g, 'cb' + a[0], a, b, { col: c, k, n: 6 });
        stubble(g, 'cs', [240, 800, 6], [350, 800], 12, 28, '#061a2e', 0.9); stubble(g, 'cs2', [1230, 846, 6], [1340, 846], 12, 34, '#051626', 1.1);
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#b4c8dc'; g.fillRect(0, 0, W, H); g.restore();
    }
    function cathedralFront(g, near) {                           // near: the two giants at our shoulders and the young firs at their feet
        PILLARS.filter((q) => q.front && (q.y > 900) === near).forEach((q) => column(g, q));
        const c = { ...F(5), snow: '#0b2742', top: '#133a59', lit: '#2f6d92' };
        if (near) { fir(g, 'yf', { x: 1330, y: 940, w: 190, h: 330, c, side: -1 }); fir(g, 'yf2', { x: 318, y: 950, w: 150, h: 230, c, side: -1 });
        fringe(g, 'cf1', [190, 210], [330, 262], { col: '#04101d', k: 1.7, n: 7 }); fringe(g, 'cf2', [1400, 130], [1250, 190], { col: '#04101d', k: 1.8, n: 7 }); }
        g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#020a14'; g.globalAlpha = 0.34; g.fillRect(0, 0, W, H); g.restore();
    }

    // spray for things that move: a soft alpha broken into dots, over one region of a canvas
    const GRAIN = new Map();
    function crumble(c, x0, y0, w, h, amount, cell) {
        const X0 = x0, X1 = x0 + w;
        x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); w = Math.min(c.canvas.width - x0, Math.ceil(w)); h = Math.min(c.canvas.height - y0, Math.ceil(h)); if (w <= 0 || h <= 0) return;
        const key = Math.round(cell * 4) / 4; let T = GRAIN.get(key); if (!T) { const d = P.tooth(key).getContext('2d').getImageData(0, 0, 512, 512).data; T = new Float32Array(512 * 512); for (let i = 0; i < T.length; i++) T[i] = (d[i * 4] - 128) / 150 + 0.5; GRAIN.set(key, T); }
        const im = c.getImageData(x0, y0, w, h), d = im.data, A = new Float32Array(w); for (let x = 0; x < w; x++) A[x] = amount * sm((X1 - x - x0) / (X1 - X0) * 2.4) * sm((x + x0 - X0) / (X1 - X0) * 2.4);          // it lets go before its own edge
        for (let y = 0, i = 3; y < h; y++) { const R = ((y + y0) & 511) * 512; for (let x = 0; x < w; x++, i += 4) { const v = d[i]; if (v === 0 || v === 255) continue; const a = v / 255, s = Math.max(0, Math.min(1, (a * 1.36 - T[R + ((x + x0) & 511)]) / 0.36)); d[i] = 255 * (a + (s - a) * A[x]); } }
        c.putImageData(im, x0, y0);
    }
    const hex = (a) => Math.round(255 * clamp(a)).toString(16).padStart(2, '0');
    // how the lamp at (xl, ground gy) lights a pillar: the angle it comes from (0 = from us, ±π/2 = the sides), how much
    function facing(q, L) { const [X, Z] = q.at, dx = L[0] - X, dz = L[1] - Z, d = Math.hypot(dx, dz), vx = -X, vz = -Z, vl = Math.hypot(vx, vz), al = Math.atan2((dx * -vz + dz * vx) / (d * vl), (dx * vx + dz * vz) / (d * vl)); return { al, d }; }
    // the snow at a trunk's foot belongs to the ground: lit from one side, and it melts into the pool below
    function heapLight(c, heap, q, al, J, sc) {
        const ys = heap.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), hx = q.w * 0.9, e = Math.sin(al), hp = P.shape(heap), T = P.scratch('runH', Math.ceil(hx * 2 * sc), Math.ceil((y1 - y0) * sc) + 4);
        const down = (k) => { const V = T.createLinearGradient(0, y0, 0, y1); V.addColorStop(0, '#000000ff'); V.addColorStop(0.45, '#000000ff'); V.addColorStop(1, '#00000000'); return V; }, put = (mode) => { c.save(); c.globalCompositeOperation = mode; c.drawImage(T.canvas, q.x - hx, y0, T.canvas.width / sc, T.canvas.height / sc); c.restore(); };
        T.setTransform(sc, 0, 0, sc, -(q.x - hx) * sc, -y0 * sc); T.fillStyle = down(); T.fill(hp); put('destination-out');
        const G = T.createLinearGradient(q.x - hx, 0, q.x + hx, 0); for (let i = 0; i <= 6; i++) { const u = i / 3 - 1; G.addColorStop(i / 6, mix('#b9622e', '#ffc36a', clamp(J * 1.1)) + hex(sm((J - 0.04) / 0.6) * sm(0.45 + 0.35 * Math.cos(al) + u * e * 0.9))); }
        T.globalCompositeOperation = 'source-in'; T.fillStyle = G; T.fillRect(q.x - hx, y0, hx * 2, y1 - y0 + 4); T.globalCompositeOperation = 'destination-in'; T.fillStyle = down(); T.fillRect(q.x - hx, y0 - 1, hx * 2, y1 - y0 + 6); T.globalCompositeOperation = 'source-over'; put('source-over');
    }
    // a lamp at (x, y): what it does to the pillars and to the snow. k = its strength; o.front: only what stands between it and us
    function runLight(g, x, y, k = 1, o = {}) {
        const LOW = lerp(0.5, 1, sm(((o.ground ?? RUN_Y) - y) / mtr(o.ground ?? RUN_Y) / 0.95)), gy = o.ground ?? RUN_Y, m = g.getTransform(), sc = Math.hypot(m.a, m.b), L = plan(x, gy), cw = g.canvas.width, ch = g.canvas.height, c = P.scratch('run', cw, ch); c.setTransform(m);
        const list = PILLARS.filter((q) => q.id && q.front === !!o.front && (!o.front || o.near === undefined || (q.y > 900) === o.near)), SY = 0.38;
        if (!o.front) {
            // the pool, then the blades of shadow, cut out of it
            c.save(); c.beginPath(); P.trace(c, [[-20, 548, 1], [160, 539], [380, 550], [640, 537], [900, 547], [1140, 536], [1400, 548], [1620, 539, 1], [1620, 920, 1], [-20, 920, 1]]); c.clip();
            for (const [r, col, a, e] of [[800, '#8a462a', 0.66, 1.05], [520, '#c9702f', 0.82, 1.15], [280, '#ffae50', 0.95, 1.15], [130, '#ffd07c', 0.95, 1]]) { c.save(); c.translate(x, gy); c.scale(LOW, SY * LOW); const G = c.createRadialGradient(0, 0, 0, 0, 0, r); for (const t of [0, 0.2, 0.4, 0.6, 0.8, 1]) G.addColorStop(t, col + hex(k * a * (1 - t) ** e)); c.fillStyle = G; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
            // the blades: worked out on the ground as it is, then seen from where we stand
            const q4 = 0.3, B = P.scratch('runB', Math.ceil(cw * q4), Math.ceil(ch * q4)); B.setTransform(m.a * q4, 0, 0, m.d * q4, m.e * q4, m.f * q4); B.fillStyle = '#000';          // small and scaled up: soft for nothing
            const blade = ([X, Z], r, reach, a) => { const dx = X - L[0], dz = Z - L[1], d = Math.hypot(dx, dz); if (d < r * 1.08) return; const an = Math.atan2(dz, dx), b = Math.asin(r / d), tl = Math.sqrt(d * d - r * r), pt = (q, l) => { const z = Math.sin(q) * l; if (L[1] + z < 2.4) l *= (2.4 - L[1]) / z; return seen([L[0] + Math.cos(q) * l, L[1] + Math.sin(q) * l]); }; B.globalAlpha = a; B.beginPath(); B.moveTo(...pt(an - b, tl)); B.lineTo(...pt(an + b, tl)); B.lineTo(...pt(an + b * 1.04, d + reach)); B.lineTo(...pt(an - b * 1.04, d + reach)); B.closePath(); B.fill(); };
            for (const q of PILLARS) if (q.id) blade(q.at, q.r * 1.04, 60, 0.96);
            for (const q of YOUNG) blade(q.at, q.w * 0.3 / mtr(q.y), 2.4, 0.75);
            for (const [X, r, reach, a] of o.bodies ?? []) blade(plan(X, gy), r, reach, a);
            c.globalCompositeOperation = 'destination-out'; c.setTransform(1, 0, 0, 1, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(B.canvas, 0, 0, B.canvas.width, B.canvas.height, 0, 0, B.canvas.width / q4, B.canvas.height / q4); c.restore();
        }
        for (const q of list) {
            pillar(q); const { al, d } = facing(q, L), dist = Math.max(0.2, d - q.r), I = k * 1.1 / (1 + (dist / 3.6) ** 2);
            c.save(); upright(c, q); if (!o.front) { c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(q.path); c.globalCompositeOperation = 'source-over'; }
            const heap = q.y < 900 && collarPts('c' + q.i, q.x, q.y + q.w * 0.06, q.w * (q.id === 2 ? 0.6 : 0.6));
            // a nearer trunk may stand between the lamp and this one
            let sh = 1; for (const p of PILLARS) { if (p === q) continue; const ax = p.at[0] - L[0], az = p.at[1] - L[1], bx = q.at[0] - L[0], bz = q.at[1] - L[1], l = Math.hypot(bx, bz) || 1, along = (ax * bx + az * bz) / l; if (along <= 0.1 || along >= l - 0.1) continue; const off = Math.abs(ax * bz - az * bx) / l; sh *= sm((off - p.r * 0.55) / (p.r * 0.9 + 0.12)); }
            const J = I * sh; if (J < 0.02) { c.restore(); continue; }
            const w = q.w / 2, s = mtr(q.y), yl = q.y - (gy - y) / mtr(gy) * s, H = Math.max(0.75 * dist, 0.7) * s, T = P.scratch('runT', Math.ceil(q.w * 1.5 * sc) + 4, Math.ceil(950 * sc));
            // across: one lit tone with a quick edge, never a cylinder; the crisp rim apart
            T.setTransform(sc, 0, 0, sc, q.w * 0.75 * sc, 0); const G = T.createLinearGradient(-w, 0, w, 0);
            for (let i = 0; i <= 14; i++) { const u = i / 7 - 1, ph = Math.asin(clamp(u, -0.995, 0.995)), b = sm((Math.cos(ph - al) + 0.1) / 0.62); G.addColorStop(i / 14, mix('#b05a2c', '#ffc570', clamp(J * 1.5 * b)) + hex(b * 0.96 * sm((J - 0.06) / 0.42))); }
            T.fillStyle = G; T.fill(q.path); T.globalCompositeOperation = 'destination-out'; if (q.w > 30) cracks(T, q, '#000', 0.8); T.globalCompositeOperation = 'source-over';
            [-1, 1].forEach((e, i) => { const b = clamp((Math.cos(e * 1.45 - al) + 0.34) / 0.9); if (b <= 0) return; T.strokeStyle = '#ffe9b0' + hex(b * clamp(J * 2.6)); T.lineWidth = 1.4 + q.w * 0.022; T.save(); T.clip(q.path); T.beginPath(); P.trace(T, q.edge[i], false); T.stroke(); T.restore(); });
            // up and down: strongest at the lamp's height
            T.globalCompositeOperation = 'destination-in'; const V = T.createLinearGradient(0, yl - 4.2 * H, 0, yl + 4.2 * H); for (let i = 0; i <= 16; i++) { const v = (i / 8 - 1) * 4.2; V.addColorStop(i / 16, '#000000' + hex(1.04 * (1 + v * v) ** -1.35 - 0.05)); } T.fillStyle = V; T.fillRect(-q.w, -20, q.w * 2, 960); T.globalCompositeOperation = 'source-over';
            c.save(); c.scale(1 / sc, 1 / sc); c.drawImage(T.canvas, -q.w * 0.75 * sc, 0); c.restore(); c.restore();
            // the snow at its foot belongs to the ground: the light on it comes from one side
            if (heap) { heapLight(c, heap, q, al, J, sc); }
        }
        const R = 860; crumble(c, (x - R) * m.a + m.e, 0, 2 * R * m.a, ch, 0.32, 0.8 * sc);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0, cw, ch, 0, 0, cw, ch); g.restore();
        if (!o.front) { P.glow(g, x, y, 520, '#c9743a', 0.34 * k); P.glow(g, x, y, 210, '#ffb35a', 0.4 * k); }
    }
    // the whole of C1: lamp = [x, y]; `who` paints the runner, between the two halves of the wood; o: { k strength, bodies: [[x, radius m, length m, alpha]…] that throw a shadow, under(g): what lies on the lit snow }
    function run(g, t, env, lamp, who, o = {}) {
        const k = (o.k ?? 1) * Film.flick(t);
        Film.plate(g, env, 'path:cathedral', cathedral);
        runLight(g, lamp[0], lamp[1], k, { bodies: o.bodies }); o.under?.(g);
        for (const q of YOUNG) { const L = plan(lamp[0], RUN_Y), d = Math.hypot(q.at[0] - L[0], q.at[1] - L[1]), I = clamp(1.25 / (1 + (d / 3.4) ** 2)), s = lamp[0] > q.x ? 1 : -1; if (I < 0.03) continue; g.save(); g.globalAlpha = I * k; spr(g, env, `yw${q.i}${s}`, [q.x - q.w, q.y - q.h - 8, q.w * 2, q.h * 1.15 + 10], (c) => firWarm(c, 'yo' + q.i, q, s, 1)); g.restore(); }
        who?.(g);
        P.glow(g, lamp[0], lamp[1], 90, '#ffd58a', 0.8 * k); P.glow(g, lamp[0], lamp[1], 26, '#fff4d0', 1);
        Film.plate(g, env, 'path:cathedralFront', (c) => cathedralFront(c, false)); runLight(g, lamp[0], lamp[1], k, { front: true, near: false }); o.over?.(g);
        const dx = o.near ?? 0; g.save(); g.translate(dx, 0); Film.plate(g, env, 'path:cathedralNear', (c) => cathedralFront(c, true), { box: [-90, 0, 1780, 900] }); runLight(g, lamp[0] - dx, lamp[1], k, { front: true, near: true }); g.restore();
    }
    function devRun(g, t, env) {
        const u = Ease.seg(t, 28.5, 31.5), x = lerp(1560, 60, u), y = 642 + 4 * Math.sin(Film.twos(t) * 16);
        run(g, t, env, [x, y], (c) => { c.fillStyle = '#152038'; c.beginPath(); P.trace(c, [[x + 18, y - 58, 1], [x + 40, y - 62, 1], [x + 44, y - 36], [x + 62, y + 20], [x + 92, y + 74, 1], [x + 20, y + 80, 1], [x + 22, y - 20]]); c.fill(); });
        Film.snow(g, t, env, { wind: 1, warm: [[x, y, 190]] });
    }

    // =========================================================================================
    // D4 · on the path itself: a corridor dug in the snow, from the train (right, far) to us (left, near)
    // =========================================================================================
    const LV = 330, tall = (y) => 0.857 * (y - LV);                                   // height in units of a 1.75 m person whose feet are at y
    // the trench: its far edge, its near edge, the line the passengers walk
    const FAR = [[1204, 486], [1140, 510], [1030, 546], [870, 594], [650, 656], [380, 726], [100, 794], [-60, 832]], NEAR = [[1262, 488], [1262, 520], [1218, 566], [1110, 636], [930, 732], [690, 848], [540, 930]], AXIS = [[1232, 494], [1180, 530], [1080, 575], [920, 636], [700, 716], [420, 812], [140, 902], [-40, 960]];
    // who can stand where: [x, feet y]; the lamps they hold are 0.62 of their height up
    const ROW_FAR = [[1128, 489], [1010, 519], [880, 555], [716, 600], [520, 650], [286, 710], [36, 771]], ROW_NEAR = [[1402, 548], [1326, 596], [1246, 658], [1132, 748], [972, 868]];
    const LAMPS = [...ROW_FAR.map(([x, y], i) => [x + 0.13 * tall(y), y - tall(y) * (i % 3 === 1 ? 0.88 : 0.5), tall(y), y, 1]), ...ROW_NEAR.map(([x, y], i) => [x - 0.16 * tall(y), y - tall(y) * (i % 2 ? 0.52 : 0.84), tall(y), y, 1])];
    const LANE_TREES = [
        ['bole', 1150, 468, 26, 6, 1], ['bole', 1082, 474, 34, -8, 1], ['fir', 1030, 486, 70, 150, 1], ['bole', 962, 488, 42, 10, 1], ['fir', 890, 508, 92, 196, 1], ['bole', 820, 520, 52, -14, 2], ['fir', 716, 548, 118, 250, 2], ['bole', 636, 566, 70, 16, 2], ['bole', 560, 552, 34, -8, 2], ['fir', 478, 598, 150, 318, 3], ['bole', 372, 612, 92, -26, 3], ['fir', 270, 640, 150, 290, 3], ['bole', 160, 668, 118, 24, 3], ['fir', 30, 706, 230, 470, 3],
        ['bole', 1376, 498, 38, 8, 2], ['fir', 1440, 536, 120, 260, 2], ['bole', 1474, 574, 84, -14, 3], ['fir', 1546, 640, 190, 400, 3],
    ].map(([kind, x, y, w, l, id], i) => ({ kind, x, y, w, h: l, lean: l, id, seed: 'L' + i }));
    const lc = (id) => [null, { col: '#266c9b', lit: '#6fb6d2' }, { col: '#17507d', lit: '#64abcb' }, { col: '#0d3355', lit: '#5a9fc3' }][id];
    function laneBole(g, q) { const b = lc(q.id); return trunk(g, q.seed, { x: q.x, w: q.w, y: q.y, top: -30, taper: 0.8, lean: q.lean, col: b.col, lit: b.lit, side: q.x < 1200 ? 1 : -1, litW: 0.12, litA: 0.7, core: q.w > 60 ? '#081f38' : null, frost: ['#4b98c0', q.w * 2.4, 0.075], fk: 0.8, fade: q.id < 3 ? ['#2f7dab', 0.4, 0.6] : undefined }); }
    function laneBack(g) { air(g); dusk(g); }
    function air(g) {
        P.form(g, FULL, { fill: '#1c5686', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 480, [[0, '#103760'], [0.5, '#1d5a8a'], [1, '#3a89b4']]] },
            { mass: [[980, 520], [1010, 260], [1120, 60], [1300, -60], [1420, 60], [1450, 300], [1430, 520]], blur: 80, color: '#5aa9ca', a: 0.75, spray: 0.12 },
            { mass: [[-60, -60], [560, -60], [420, 180], [300, 420], [-60, 560]], blur: 100, color: '#0a2949', a: 0.85 }] });
        // the far wood
        [[60, 26], [118, 12], [210, 34], [300, 16], [420, 28], [498, 14], [590, 34], [690, 18], [742, 30], [856, 14], [902, 26], [1010, 16], [1052, 10], [1196, 12], [1424, 22], [1520, 30], [1580, 14]].forEach(([x, w], i) => trunk(g, 'lf' + i, { x, w, y: 452, lean: ((i * 37) % 50) - 25, col: mix('#2f7dab', '#174a76', clamp(Math.abs(x - 1200) / 1100)), fade: ['#3f90bb', 0.5, 0.8], taper: 0.86, grain: 0.14, lit: w > 20 ? '#4d9cc4' : null, litA: 0.4, litW: 0.12, barkA: 0 }));
        slope(g, 'lane', [-30, 330, 1630, 470], Array.from({ length: 34 }, (_, i) => { const q = Motion.rng('ls' + i); return [i * 49 + q() * 30 - 20, 452 + q() * 8, 34 + 66 * q() ** 1.5]; }).filter(([x]) => x < 1160 || x > 1400), '#2b77a5', '#62abca', { haze: '#4a9ac2', a: 0.5 });
        P.form(g, [[-20, 456, 1], [200, 446], [480, 458], [760, 444], [1000, 452], [1240, 440], [1460, 450], [1620, 442, 1], [1620, 640, 1], [-20, 640, 1]], { fill: '#2b77a7', grain: 0.2, dot: 0.8, layers: [{ grad: [0, 440, 0, 600, [[0, '#4a9bc4'], [1, '#235f8d']]] }, { edge: [0, -6], blur: 3, color: '#8ccadf', a: 0.6, spray: 0.7 }] });
    }
    const TS = 0.5, TX = 716, TY = 158;                                                    // the train of the approved shot, half its size
    const inTrain = (g, fn) => { g.save(); g.translate(TX, TY); g.scale(TS, TS); fn(g); g.restore(); };
    // overhead the wood closes: the crowns' own dark
    function dusk(g) { g.save(); g.globalCompositeOperation = 'source-atop'; const G = g.createLinearGradient(0, -20, 0, 430); G.addColorStop(0, '#061a33'); G.addColorStop(0.5, '#08213fa0'); G.addColorStop(1, '#08213f00'); g.globalAlpha = 0.78; g.fillStyle = G; g.fillRect(0, 0, W, 440); const L = g.createLinearGradient(-20, 0, 640, 0); L.addColorStop(0, '#061a33'); L.addColorStop(1, '#061a3300'); g.globalAlpha = 0.5; g.fillStyle = L; g.fillRect(0, 0, 660, 900); g.restore(); }
    function laneGround(g) {
        // the ground on the far side, with its own folds; then what stands on it, then the snow they stand on
        const ground = [[-20, 520, 1], [160, 506], [420, 516], [640, 498], [860, 484], [1060, 462], [1170, 446], [1250, 433], [1340, 435], [1430, 455], [1620, 500, 1], [1620, 920, 1], [-20, 920, 1]];
        P.form(g, ground, { fill: '#2470a0', grain: 0.2, dot: 0.8, layers: [
            { grad: [0, 460, 0, 860, [[0, '#4596c1'], [0.3, '#2873a3'], [1, '#154c79']]] }, { edge: [0, -8], blur: 4, color: '#86c6de', a: 0.65, spray: 0.7 },
            { mass: [[[-40, 600], [160, 580], [360, 590], [520, 610], [340, 640], [120, 650], [-40, 660]], [[620, 556], [780, 540], [900, 540], [760, 570]]], blur: 12, color: '#134570', a: 0.7, spray: 0.65 }] });
        LANE_TREES.forEach((q) => { if (q.id === 3 && q.kind === 'bole') { } if (q.kind === 'fir') { const c = F(q.id === 1 ? 2 : q.id === 2 ? 3 : 4); fir(g, q.seed, { x: q.x, y: q.y, w: q.w, h: q.h, c, side: q.x < 1200 ? 1 : -1, lean: 0.03 * q.h }); collar(g, q.seed, q.x, q.y + 2, q.w * 0.3, { c: ['#3a86b2', '#2a74a4', '#1c5a88'], lit: '#7dbfd9' }); } else { laneBole(g, q); collar(g, q.seed, q.x, q.y + 3, q.w * 0.8, { c: ['#3a86b2', q.id > 2 ? '#205f8d' : '#2a74a4', '#1a5684'], lit: '#7dbfd9' }); } });
        dusk(g); // the bank of the far side: a long soft ridge of shovelled snow, its face towards the path
        const crest = CREST;
        P.form(g, [[...crest[0], 1], ...crest.slice(1, -1), [...crest[crest.length - 1], 1], [-60, 900, 1], ...FAR.slice().reverse().map(([x, y]) => [x, y + 6])], { fill: '#2b78a8', grain: 0.2, dot: 0.8, layers: [{ edge: [0, -9], blur: 4, color: '#8ccadf', a: 0.7, spray: 0.7 }, { edge: [0, 18], blur: 10, color: '#164f7d', a: 0.7, spray: 0.5 }] });
        // the floor of the trench, trodden by a hundred boots
        const floor = [...FAR.map(([x, y]) => [x, y, 0]), [-60, 960, 1], ...NEAR.slice().reverse()];
        P.form(g, floor, { fill: '#1f6595', grain: 0.2, dot: 0.8, layers: [{ grad: [0, 480, 0, 900, [[0, '#3c8bb8'], [0.35, '#236b9b'], [1, '#164c79']]] }, { paint: (c) => boots(c, false), a: 0.9 }] }); riser(g, '#1f6394', '#123f69', '#8ccadf', '#3c8bb8', '#0f3a61');
    }
    // the step down to the trench: the cut the shovels left, square facets, a lip that crumbles
    const CUT = [], LEDGE = (() => { const r = Motion.rng('cut'), n = 30; for (let i = 0; i <= n; i++) { const q = (i / n) ** 0.72 * (FAR.length - 1.001), k = Math.floor(q), f = q - k, x = lerp(FAR[k][0], FAR[k + 1][0], f), y = lerp(FAR[k][1], FAR[k + 1][1], f); CUT.push([x, y, tall(y) / 1.75 * (0.2 + 0.05 * (r() - 0.5)) * Math.min(1, 0.1 + i / 4)]); } return CUT; })();
    function riser(g, top, foot, lip, hi, lo) {
        const pts = [...LEDGE.map(([x, y, h]) => [x, y - h]), ...LEDGE.slice().reverse().map(([x, y, h]) => [x, y + h * 0.16])];
        P.form(g, pts, { fill: top, grain: 0.2, dot: 0.8, layers: [{ grad: [1200, 0, -40, 0, [[0, top], [1, foot]]] },
            { paint: (c) => { const r = Motion.rng('spade'); for (let i = 0; i < LEDGE.length - 1; i++) for (let j = 0; j < 2; j++) { const [x, y, h] = LEDGE[i], [X, Y] = LEDGE[i + 1], a = r(), x0 = lerp(x, X, a), y0 = lerp(y, Y, a), w = h * (0.5 + 0.8 * r()), e = (Y - y) / (X - x); c.fillStyle = r() < 0.5 ? lo : hi; c.globalAlpha = 0.35 + 0.3 * r(); c.beginPath(); P.trace(c, [[x0, y0 - h * 0.9, 1], [x0 - w, y0 - e * w - h * (0.7 + 0.2 * r()), 1], [x0 - w - h * 0.12, y0 - e * w - h * 0.05, 1], [x0 - h * 0.1, y0, 1]]); c.fill(); } c.globalAlpha = 1; }, a: 0.8, spray: 0.4, dot: 0.7 },
            { edge: [3, -4.5], blur: 1.6, color: lip, a: 0.95, spray: 0.35, dot: 0.8 }] });
    }
    const CREST = (() => { const top = FAR.map(([x, y]) => { const s = tall(y) / 1.75; return [x - s * 0.1, y - s * 0.56 * (x > 1190 ? 0.12 : x > 1100 ? 0.8 : 1)]; }), r = Motion.rng('bank'), c = [];
        for (let i = 0; i < top.length - 1; i++) for (let j = 0; j < 3; j++) { const t = j / 3, s = tall(FAR[i][1]) / 1.75; c.push([lerp(top[i][0], top[i + 1][0], t), lerp(top[i][1], top[i + 1][1], t) + (r() - 0.6) * s * 0.17]); } c.push(top[top.length - 1]); return c; })();
    // the prints: a hollow, dark at the back, with a lit lip in front
    function boots(c, lit) { const r = Motion.rng('boots'); for (let i = 0; i < 420; i++) { const v = r() ** 1.25, a = AXIS.length - 1, q = v * a, k = Math.min(a - 1, Math.floor(q)), f = q - k, x = lerp(AXIS[k][0], AXIS[k + 1][0], f), y = lerp(AXIS[k][1], AXIS[k + 1][1], f), s = tall(y) / 1.75, ox = (r() - 0.5) * 1.7 * s, oy = (r() - 0.5) * 0.36 * s, w = s * (0.075 + 0.02 * r()), h = w * 0.3, rot = 0.2 + (r() - 0.5) * 0.35; P.dot(c, x + ox, y + oy, w, h, rot, lit ? '#a35427a0' : '#123f68'); P.dot(c, x + ox - Math.sin(rot) * h * 0.86, y + oy + Math.cos(rot) * h * 0.86, w * 0.72, h * 0.2, rot, lit ? '#ffe4ac80' : '#5aa3c8'); } }
    // the light of the two rows: the floor, the face of the far bank, the bark and the firs beside the path
    function laneGold(g) {
        const floor = P.shape([...FAR.map(([x, y]) => [x, y]), [-60, 960, 1], ...NEAR.slice().reverse()]);
        P.form(g, floor, { box: [-60, 470, 1330, 940], fill: N0, grain: 0, layers: [
            { grad: [0, 480, 0, 930, [[0, '#ffd592'], [0.25, '#e79a4e'], [0.6, '#bd6a34'], [1, '#87452a']]], a: 0.8, spray: 0.2 },
            { edge: [-70, 34], blur: 40, color: '#5a3f58', a: 0.62, spray: 0.45 },
            { mass: ROW_FAR.map(([x, y]) => P.ell(x + tall(y) * 0.34, y + tall(y) * 0.2, tall(y) * 0.6, tall(y) * 0.13)), blur: 22, color: '#f0a044', a: 0.75, spray: 0.6 }, { mass: ROW_FAR.map(([x, y]) => P.ell(x + tall(y) * 0.32, y + tall(y) * 0.19, tall(y) * 0.32, tall(y) * 0.07)), blur: 12, color: '#ffcf80', a: 0.85, spray: 0.6 },
            { edge: [-16, 10], blur: 12, color: '#7a4a48', a: 0.6, spray: 0.5 },
            { paint: (c) => boots(c, true), a: 0.72, spray: 0.4, dot: 0.7 }] });
        P.form(g, [[...CREST[0], 1], ...CREST.slice(1, -1), [...CREST[CREST.length - 1], 1], [-60, 850, 1], ...FAR.slice().reverse().map(([x, y]) => [x, y + 3])], { fill: N0, grain: 0, layers: [{ grad: [0, 440, 0, 840, [[0, '#dc8e4e'], [0.5, '#b3683c'], [1, '#8a4e34']]], a: 0.8, spray: 0.5 },
            { mass: ROW_FAR.map(([x, y]) => P.ell(x + tall(y) * 0.2, y + tall(y) * 0.02, tall(y) * 0.36, tall(y) * 0.17)), blur: 14, color: '#f4ae5e', a: 0.85, spray: 0.7 },
            { edge: [2, -8], blur: 3, color: '#ffe2a6', a: 0.85, spray: 0.6 }] });
        riser(g, '#a35a35', '#613a3c', '#ffe6b0', '#e0934c', '#5a3438');
        // behind the row the light runs out over the snow
        P.form(g, [[...CREST[0], 1], ...CREST.slice(1, -1), [...CREST[CREST.length - 1], 1], [-20, 850, 1], [380, 730], [870, 598], [1140, 512], [1210, 484, 1]], { fill: N0, grain: 0, layers: [{ mass: ROW_FAR.map(([x, y]) => P.ell(x, y - tall(y) * 0.05, tall(y) * 0.72, tall(y) * 0.17)), blur: 16, color: '#d27a3a', a: 0.6, spray: 0.8 }, { mass: ROW_FAR.map(([x, y]) => P.ell(x, y, tall(y) * 0.4, tall(y) * 0.09)), blur: 8, color: '#ffc87c', a: 0.7, spray: 0.7 }] });
    }
    function laneTreeWarm(g, q) {
        const s = q.x < 1200 ? 1 : -1, reach = tall(q.y + 60) * 1.42;
        if (q.kind === 'fir') return firWarm(g, q.seed, { x: q.x, y: q.y, w: q.w, h: q.h, lean: 0.03 * q.h }, s * 0.7, 1);
        const { c, hw, H: HT } = laneBole(SPOT, q), at = (d, e) => { const v = clamp(d / HT, 0, 1); return [c(v) + e * hw(v), q.y - d]; }, w = q.w;
        P.form(g, [[...at(0, -1.2), 1], at(reach * 0.12, -1), at(reach * 0.5, -1), [...at(reach, -1), 1], [...at(reach, 1), 1], at(reach * 0.5, 1), at(reach * 0.12, 1), [...at(0, 1.18), 1]], { fill: N0, grain: 0, dot: 0.8, fade: [0, q.y - reach, 0, q.y - reach * 0.12], layers: [
            { edge: [s * w * 0.62, 0], blur: w * 0.12, color: '#b9602c', a: 0.9, spray: 0.7, dot: 0.9 }, { edge: [s * w * 0.3, 0], blur: w * 0.08, color: '#f2a550', a: 0.95, spray: 0.6, dot: 0.9 },
            { paint: (k) => { const r = Motion.rng(q.seed + 'wb'); for (let i = 0; i < w / 2.6; i++) { const e = r() * 1.8 - 0.9, d = r() * reach * 0.8, l = reach * (0.05 + 0.16 * r()); P.line(k, [at(d, e), at(d + l / 2, e + 0.04), at(d + l, e)], 0.8 + 2 * r(), '#4a2420', 0.7); } }, a: 0.8 },
            { edge: [s * w * 0.07, 0], blur: w * 0.03, color: '#ffe0a2', a: 0.95, spray: 0.4, dot: 0.9 }] });
        collar(g, q.seed, q.x, q.y + 3, w * 0.8, null, [s * w * 0.4, -w * 0.12, 0.9]);
    }
    // the bank on our side: we see its back, in our own shadow, and the gold thread along its lip
    const LIP = NEAR.map(([x, y]) => { const s = tall(y) / 1.75; return [x + s * 0.04, y - s * 0.2]; });
    function laneNear(g, lit) {
        const pts = [[1290, 470], [1268, 476], ...LIP.slice(1), [470, 960, 1], [1620, 960, 1], [1620, 532, 1], [1520, 508], [1420, 480], [1340, 467]];
        if (lit) return P.form(g, pts, { fill: N0, grain: 0, layers: [
            { mass: ROW_NEAR.map(([x, y]) => P.ell(x - tall(y) * 0.06, y, tall(y) * 0.6, tall(y) * 0.15)), blur: 16, color: '#c46c34', a: 0.6, spray: 0.8 }, { mass: ROW_NEAR.map(([x, y]) => P.ell(x - tall(y) * 0.12, y, tall(y) * 0.3, tall(y) * 0.075)), blur: 8, color: '#ffc478', a: 0.75, spray: 0.7 },
            { edge: [-24, -14], blur: 14, color: '#d9853f', a: 0.8, spray: 0.75 }, { edge: [-7, -5], blur: 3, color: '#ffe2a6', a: 0.95, spray: 0.5 }] });
        P.form(g, pts, { fill: '#1b5a89', grain: 0.2, dot: 0.8, layers: [
            { grad: [0, 470, 0, 900, [[0, '#3f8fba'], [0.35, '#1f6292'], [1, '#0c3358']]] },
            { mass: [[[1300, 640], [1480, 620], [1640, 640], [1640, 720], [1460, 700]], [[1000, 880], [1200, 820], [1420, 800], [1640, 820], [1640, 940], [980, 940]]], blur: 16, color: '#0c3155', a: 0.75, spray: 0.65 },
            { mass: [[[1340, 580], [1460, 572], [1560, 584], [1440, 596]], [[1240, 760], [1380, 742], [1500, 752], [1360, 778]]], blur: 7, color: '#4a99c1', a: 0.5, spray: 0.7 },
            { edge: [-6, -8], blur: 4, color: '#7cbdd8', a: 0.6, spray: 0.7 }] });
        stubble(g, 'ln', [1350, 660, 6], [1470, 660], 12, 34, '#0a2743', 1); stubble(g, 'ln2', [1100, 850, 6], [1220, 840], 9, 40, '#081f38', 1.2);
    }
    function laneFront(g) {
        const K = '#04101d';
        // right: a trunk at our shoulder and the bough it holds over the path
        P.form(g, [[1500, 940, 1], [1518, 800], [1536, 600], [1530, 380], [1544, 180], [1536, -30, 1], [1660, -30, 1], [1660, 940, 1]], { fill: '#061627', grain: 0.2, layers: [
            { paint: (c) => { const r = Motion.rng('lbark'); for (let i = 0; i < 40; i++) { const x = 1524 + r() * 100, y = r() * 860, l = 60 + r() * 200; P.line(c, [[x, y], [x + (r() - 0.5) * 8, y + l * 0.5], [x + (r() - 0.5) * 10, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#030b15' : '#123250', 0.7); } }, a: 0.8 },
            { edge: [-15, 0], blur: 8, color: '#1c4c74', a: 0.6, spray: 0.7, dot: 1.1 }, { edge: [-3, 0], blur: 1.5, color: '#5b9fc4', a: 0.5, spray: 0.6, dot: 1.1 }] });
        P.form(g, [[1560, 92, 1], [1440, 118], [1330, 104], [1240, 124, 1], [1330, 124], [1440, 142], [1560, 140, 1]], { fill: K, grain: 0.1 }); fringe(g, 'lfb', [1470, 126], [1220, 132], { col: K, k: 1.9, n: 8 });
        P.form(g, [[1566, 96, 1], [1520, 78], [1440, 86], [1380, 74], [1310, 84], [1236, 116, 1], [1320, 106], [1400, 116], [1470, 112], [1530, 124]], { fill: '#16405f', grain: 0.3, layers: [{ edge: [-6, -8], blur: 4, color: '#5a9fc2', a: 0.8, spray: 0.7, dot: 1.1 }] });
        // left: the hanging skirt of a fir, almost black, out of the top corner
        fir(g, 'lfh', { x: 60, y: 420, w: 330, h: 560, tiers: 2, bare: 0.001, lean: -20, c: { ...F(5), snow: '#0b2743', top: '#123a5a', lit: '#3a7ba2' }, side: 1, litA: 0.7 });
        // the ground at our feet
        P.form(g, [[860, 930, 1], [980, 900], [1140, 872], [1320, 850], [1500, 842], [1640, 850, 1], [1640, 940, 1], [860, 940, 1]], { fill: '#071b30', grain: 0.3, layers: [{ edge: [-8, -12], blur: 8, color: '#1c5078', a: 0.8, spray: 0.7, dot: 1.1 }] });
        stubble(g, 'lnf', [1180, 880, 6], [1460, 854], 22, 60, K, 1.6);
    }
    // one call for each depth; people go between them. lamps: [[x, y, height of the person, feet y, k]…], LAMPS by default
    const lane = {
        back(g, t, env, k = 1) {
            Film.plate(g, env, 'path:laneBack', laneBack);
            P.glow(g, TX + 1118 * TS, TY + 372 * TS, 330, '#9fd4df', 0.6); inTrain(g, (c) => Train.steam(c, t)); Film.plate(g, env, 'path:laneTrain', (c) => inTrain(c, (q) => Train.draw(q)));
            Film.plate(g, env, 'path:laneGround', laneGround); const HL = [TX + 1118 * TS, TY + 372 * TS]; P.glow(g, ...HL, 300, '#8fc9d8', 0.12); P.glow(g, ...HL, 62, '#ffdc98', 0.5); P.glow(g, ...HL, 24, '#fffbe6', 1); for (const [x, y] of [[1262, 398], [1330, 410], [1400, 424]]) P.glow(g, TX + x * TS, TY + y * TS, 30, '#ffb050', 0.5);
            const fl = Film.flick(t) * k; if (k <= 0) return; g.save(); g.globalAlpha = Math.min(1, 0.96 * fl); Film.plate(g, env, 'path:laneGold', laneGold);
            const over = P.shape([[...CREST[0], 1], ...CREST.slice(1, -1), [...CREST[CREST.length - 1], 1], [-60, -40, 1], [1640, -40, 1], [1640, 900, 1], [CREST[0][0] + 4, 900, 1]]); g.clip(over);
            LANE_TREES.forEach((q) => { const b = q.kind === 'fir' ? [q.x - q.w * 0.85, q.y - q.h - 6, q.w * 1.7, q.h * 1.12 + 12] : [q.x - q.w * 1.8, q.y - tall(q.y + 60) * 1.8, q.w * 3.6, tall(q.y + 60) * 1.8 + q.w + 12]; spr(g, env, 'lw' + q.seed, b, (c) => laneTreeWarm(c, q)); }); g.restore();
        },
        near(g, t, env, k = 1) { Film.plate(g, env, 'path:laneNear', (c) => laneNear(c)); g.save(); g.globalAlpha = Math.min(1, 0.96 * Film.flick(t) * k); Film.plate(g, env, 'path:laneNearGold', (c) => laneNear(c, true)); g.restore(); },
        front(g, t, env) { Film.plate(g, env, 'path:laneFront', laneFront); },
        glow(g, t, [x, y, s, , k = 1]) { P.glow(g, x, y, s * 0.9, '#ff9a3c', 0.3 * k * Film.flick(t, x)); P.glow(g, x, y, s * 0.3, '#ffd08a', 0.55 * k * Film.flick(t, x)); },
    };
    function devLane(g, t, env) {
        if (t > 57) { lane.back(g, t, env); lane.near(g, t, env); lane.front(g, t, env); return; }          // empty
        const man = (x, y, col, h = 1) => { const s = tall(y) * h; g.fillStyle = col; g.beginPath(); P.trace(g, [[x - s * 0.06, y - s * 0.98], [x + s * 0.06, y - s * 0.98], [x + s * 0.07, y - s * 0.84], [x + s * 0.11, y - s * 0.78], [x + s * 0.16, y - s * 0.1, 1], [x + s * 0.06, y, 1], [x - s * 0.08, y, 1], [x - s * 0.16, y - s * 0.1, 1], [x - s * 0.11, y - s * 0.78], [x - s * 0.07, y - s * 0.84]]); g.fill(); };
        lane.back(g, t, env); const u = Ease.seg(t, 54, 57.75);
        LAMPS.slice(0, 7).forEach((q) => lane.glow(g, t, q)); ROW_FAR.forEach(([x, y], i) => { man(x, y, '#5a4a4c', 0.88 + 0.05 * (i * 7 % 5)); const L = LAMPS[i]; P.dot(g, L[0], L[1], L[2] * 0.025, L[2] * 0.035, 0, '#fff4cc'); });
        for (let i = 0; i < 5; i++) { const v = clamp(0.1 + i * 0.19 + u * 0.15), q = v * (AXIS.length - 1), k = Math.min(AXIS.length - 2, Math.floor(q)), f = q - k; man(lerp(AXIS[k][0], AXIS[k + 1][0], f), lerp(AXIS[k][1], AXIS[k + 1][1], f), '#6a5a54', 0.95 + 0.04 * (i % 3)); }
        lane.near(g, t, env); LAMPS.slice(7).forEach((q) => lane.glow(g, t, q)); ROW_NEAR.forEach(([x, y], i) => { man(x, y, '#1c2c42', 0.9 + 0.04 * (i * 5 % 4)); const L = LAMPS[7 + i]; P.dot(g, L[0], L[1], L[2] * 0.025, L[2] * 0.035, 0, '#fff4cc'); });
        Film.snow(g, t, env, { wind: 0.3, fall: 0.6, n: 220 });
        lane.front(g, t, env);
    }

    // dev only: everything small, big
    function kit(g, env, n) {
        g.fillStyle = '#2a6f9e'; g.fillRect(0, 0, W, H);
        if (n === 0) CROWD.filter(Boolean).slice(0, 18).forEach((o, i) => { const x = 110 + (i % 6) * 262, y = 260 + Math.floor(i / 6) * 290; P.glow(g, x, y - 80, 150, '#ff9a3c', 0.5); g.save(); g.translate(x, y); g.scale(1.75, 1.75); soul(g, o, true, i % 2); g.restore(); });
        if (n === 1) CROWD.filter(Boolean).slice(0, 18).forEach((o, i) => { const x = 110 + (i % 6) * 262, y = 260 + Math.floor(i / 6) * 290; g.save(); g.translate(x, y); g.scale(1.75, 1.75); soul(g, o, i > 11, i % 2); g.restore(); });
        if (n === 2) { g.save(); g.translate(60, 420); g.scale(1, 1); engine(g); g.translate(545, 0); coach(g, 1); g.restore(); g.save(); g.translate(300, -500); g.scale(1.6, 1.6); village(g, 1); village(g, 2); village(g, 0); g.restore(); }
        if (n === 3) for (let i = 0; i < 16; i++) fir(g, 'k' + i, { x: 100 + (i % 8) * 200, y: 420 + 440 * Math.floor(i / 8), w: 170, h: 380, c: F(2 + (i % 3)), side: 1 });
    }

    root.Path = { kit, wide, whistle, road, LONG, CROWD, size, lane, devLane, tall, FAR, NEAR, AXIS, ROW_FAR, ROW_NEAR, LAMPS, run, runLight, devRun, RUN_Y, EYE, mtr, PILLARS, parts: { fir, firWarm, slope } };
})(window);
