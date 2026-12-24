// The wood round the level crossing, at night, in Painted Light (flat drawn shapes, sprayed edges).
// Three plates, each baked once by the shot: back (air and far trees), mid (the snow and what
// stands on it) and front (the dark frame we look past). The light comes from the headlight.
(function (root) {
    const P = PaintedLight, HL = [1118, 372], FOOT = [1118, 604];
    const lerp = (a, b, t) => a + (b - a) * t;

    // --- parts --------------------------------------------------------------------------------
    // frost blown on bark: short slanted strokes, thick at the foot and gone at `h`
    function frost(g, seed, x0, x1, y, h, col, n, o = {}) {
        const r = Motion.rng(seed), sl = o.slant ?? -0.9, k = o.k ?? 1;
        g.save(); g.strokeStyle = col; g.lineCap = 'round'; g.globalAlpha *= o.a ?? 1;
        for (let i = 0; i < n; i++) {
            const u = r(), v = Math.pow(r(), 1.7), x = lerp(x0, x1, u), edge = o.side ? (o.side > 0 ? u : 1 - u) : 0.5;
            if (r() > (1 - v) * (0.35 + 0.65 * edge) * 1.25) continue;
            const L = (2 + 7 * r() * r()) * k * (o.long ?? 1.25) * (1.1 - v * 0.5), py = y - v * h * (0.55 + 0.45 * Math.sin(u * 7 + seed.length) ** 2 + 0.2 * edge);
            g.lineWidth = (0.4 + 0.75 * r()) * k * (o.thin ?? 1); g.beginPath(); g.moveTo(x, py); g.lineTo(x + L * 0.75, py + L * sl); g.stroke();
        }
        g.restore();
    }
    // a trunk: a drawn strip with its own lean, belly and foot, one bright sprayed edge
    function trunk(g, seed, o) {
        const r = Motion.rng(seed), { x, w, y } = o, lean = o.lean ?? 0, top = o.top ?? -30, H = y - top, b = o.bend ?? (r() - 0.5) * w * 0.5, tp = o.taper ?? 0.8;
        const c = (v) => x + lean * v + b * Math.sin(v * Math.PI * 1.15), hw = (v) => w / 2 * lerp(1, tp, v), L = [], R = [];
        for (const v of [0.12, 0.34, 0.6, 0.84]) { L.push([c(v) - hw(v) * (1 + (r() - 0.5) * 0.1), y - H * v]); R.push([c(v) + hw(v) * (1 + (r() - 0.5) * 0.1), y - H * v]); }
        const pts = [[c(0) - hw(0) * 1.22, y + 6, 1], ...L, [c(1) - hw(1), top, 1], [c(1) + hw(1), top, 1], ...R.reverse(), [c(0) + hw(0) * 1.18, y + 6, 1]];
        const s = o.side ?? (x < HL[0] ? 1 : -1), fade = o.fade;
        P.form(g, pts, { fill: o.col, grain: o.grain ?? 0.18, dot: 0.85, layers: [
            fade && { grad: [0, y - H * (fade[1] ?? 0.45), 0, y, [[0, fade[0] + '00'], [1, fade[0]]]], a: fade[2] ?? 0.8 },
            w > 26 && { paint: (k) => { const q = Motion.rng(seed + 'bark'); for (let i = 0; i < w / 5; i++) { const u = q() * 2 - 1, a = q() * 0.8, e = a + 0.1 + q() * 0.3; P.line(k, [0, 0.33, 0.66, 1].map((t) => { const v = lerp(a, e, t); return [c(v) + u * hw(v) + (q() - 0.5) * 2, y - H * v]; }), 0.8 + q() * 1.6, o.bark ?? '#0b1f33', 0.5); } }, a: o.barkA ?? 0.45 },
            o.core && { edge: [-s * w * 0.34, 0], blur: w * 0.16, color: o.core, a: 0.7, spray: 0.4 },
            o.lit && { edge: [s * w * (o.litW ?? 0.2), 0], blur: w * 0.1, color: o.lit, a: o.litA ?? 0.8, spray: 0.75, dot: o.dot ?? 1.05 },
            o.frost && { paint: (k) => frost(k, seed + 'f', c(0) - w * 0.7, c(0) + w * 0.7, y + 4, o.frost[1], o.frost[0], w * o.frost[1] * (o.frost[2] ?? 0.09), { side: s, slant: -0.8 * s, k: o.fk ?? 1 }) },
        ] });
        return { c, hw, y, H };
    }
    // a bare branch with hanging forks, as if each twig were a small broom
    function fringe(g, seed, A, B, o = {}) {
        const r = Motion.rng(seed), col = o.col ?? '#0e1f30', k = o.k ?? 1, n = o.n ?? 5, sag = o.sag ?? 8;
        const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - sag * k * 0.4], at = (t) => [0, 1].map((j) => (1 - t) ** 2 * A[j] + 2 * t * (1 - t) * M[j] + t * t * B[j]);
        P.line(g, [A, at(0.33), at(0.66), B], 2.6 * k, col, 1, 0.12, 0.3);
        const dir = Math.sign(B[0] - A[0]) || 1;
        for (let i = 0; i < n; i++) {
            const t = 0.22 + 0.78 * (i + r() * 0.5) / n, p = at(Math.min(1, t)), L = (11 + 9 * r()) * k * (1.15 - t * 0.45), a0 = Math.PI / 2 - dir * (0.18 + 0.25 * r());
            const q = [p[0] + Math.cos(a0) * L * 0.4, p[1] + Math.sin(a0) * L * 0.4];
            P.line(g, [p, q], 1.5 * k, col, 1, 0.2, 0.5);
            const m = 3 + Math.floor(r() * 3);
            for (let j = 0; j < m; j++) { const a = a0 + (j / (m - 1) - 0.5) * 1.25 + (r() - 0.5) * 0.12, l = L * (0.65 + 0.35 * r()); P.line(g, [q, [q[0] + Math.cos(a) * l * 0.5, q[1] + Math.sin(a) * l * 0.55], [q[0] + Math.cos(a) * l, q[1] + Math.sin(a) * l]], 1.05 * k, col, 1, 0.15, 0.3); }
        }
    }
    // a fir under its load: one angular skirt per tier, a flat dark underside, a pole
    function fir(g, seed, o) {
        const r = Motion.rng(seed), { x, y, w, h } = o, s = o.side ?? 1, lean = o.lean ?? 0, k = o.k ?? Math.max(0.5, w / 190), C = o.c;
        const at = (u, v) => [x + u * w * (o.flip ? -1 : 1) + lean * -v, y + v * h], S = (o.flip ? -s : s);
        const base = 0.985, j = () => (r() - 0.5) * 0.03, dark = C.dark, sn = C.snow;
        if (!o.hung) { P.line(g, [at(0.03, 0.05), at(0.02, -0.12)], 9 * k, dark, 1, 0.5, 0.8); P.line(g, [at(0.035, 0.0), at(0.1, 0.035), at(0.17, 0.085)], 3 * k, dark, 1, 0.1, 0.3); }
        const cL = at(-0.52 + j(), -0.17 + j()), cR = at(0.5 + j(), -0.115 + j()), hem = [at(0.3, -0.1 + j()), at(0.13, -0.06), at(0.02, -0.085 + j()), at(-0.12, -0.05), at(-0.3, -0.1 + j())];
        for (const [a, b, i] of [[cR, at(0.66, -0.035), 0], [cL, at(-0.7, -0.07), 1], [at(0.24, -0.11), at(0.4, 0.0), 2], [at(-0.26, -0.13), at(-0.4, -0.02), 3]]) fringe(g, seed + 't' + i, a, b, { col: dark, k: k * 0.95, n: 4 });
        P.form(g, [[...cL, 1], ...hem.slice().reverse(), [...cR, 1], at(0.24, -0.045), [...at(0.03, 0.02), 1], at(-0.24, -0.07)], { fill: C.under, grain: 0.15, layers: [{ edge: [0, -h * 0.03], blur: h * 0.012, color: dark, a: 0.55 }] });
        for (const u of [-0.17, 0.0, 0.14]) P.line(g, [at(u, -0.1), at(u - 0.012, 0.0 + r() * 0.03)], 2.6 * k, dark, 1, 0.3, 0.5);
        const nR = o.notchR ?? 0.44, nL = o.notchL ?? 0.6;
        const skirt = [[...at(0.0, -base), 1], at(0.035, -0.84), at(0.1, -0.64), [...at(0.2, -nR), 1], at(0.17, -nR + 0.03), at(0.27, -0.26), [...cR, 1], ...hem, [...cL, 1], at(-0.33, -0.32), at(-0.22, -nL + 0.12), [...at(-0.185, -nL + 0.07), 1], [...at(-0.2, -nL + 0.02), 1], at(-0.11, -0.74), at(-0.045, -0.88)];
        fringe(g, seed + 'nr', at(0.17, -nR + 0.02), at(0.34, -nR + 0.13), { col: dark, k: k * 0.8, n: 4 });
        fringe(g, seed + 'nl', at(-0.17, -nL + 0.05), at(-0.33, -nL + 0.15), { col: dark, k: k * 0.7, n: 3 });
        P.form(g, skirt, { fill: sn, grain: 0.2, dot: 0.85, layers: [
            { grad: [0, y - h, 0, y, [[0, C.top ?? sn], [0.5, sn], [1, C.low ?? sn]]] },
            { edge: [-S * w * 0.16, 0], blur: w * 0.09, color: C.shade, a: 0.7, spray: 0.3, dot: 1.1 },
            { mass: [at(-0.06, -0.7), at(0.02, -0.42), at(0.0, -0.2), at(-0.1, -0.06), at(-0.3, -0.1), at(-0.24, -0.3), at(-0.14, -0.5)], blur: w * 0.05, color: C.shade, a: 0.3, spray: 0.5, dot: 1.1 },
            { edge: [S * w * 0.085, -h * 0.006], blur: w * 0.032, color: C.lit, a: o.litA ?? 0.95, spray: 0.8, dot: o.dot ?? 1.15 }, { edge: [S * w * 0.022, 0], blur: w * 0.008, color: C.lit, a: 0.5 },
            { paint: (c) => { const q = Motion.rng(seed + 'tick'); for (let i = 0; i < 26; i++) { const v = -0.12 - 0.72 * q(), hw = 0.42 * Math.pow(1 + v, 1.25), p = at((q() * 2 - 1) * hw * 0.85, v), L = (5 + 9 * q()) * k, a = 1.0 + 0.5 * q(); P.line(c, [p, [p[0] - Math.cos(a) * L * 0.7, p[1] + Math.sin(a) * L]], 1.5 * k, dark, 0.85, 0.3, 0.3); } } },
        ] });
    }
    // grass and saplings buried to their tips
    function stubble(g, seed, a, b, n, hgt, col, k = 1) {
        const r = Motion.rng(seed);
        for (let i = 0; i < n; i++) { const t = r(), x = lerp(a[0], b[0], t), y = lerp(a[1], b[1], t) - Math.sin(t * Math.PI) * (a[2] ?? 0) + r() * 5, h = hgt * (0.35 + 0.65 * r()), l = (r() - 0.62) * h * 0.7;
            P.line(g, [[x, y], [x + l * 0.35, y - h * 0.55], [x + l, y - h]], 1.7 * k, col, 1, 0.1, 0.15);
            if (h > hgt * 0.55) for (const s of [-1, 1]) P.line(g, [[x + l * 0.35, y - h * 0.55], [x + l * 0.35 + s * h * 0.13, y - h * 0.8]], 1 * k, col, 1, 0.1, 0.2); }
    }

    // paints apart and lets the bottom and the two ends dissolve: snow lies on snow with no edge
    function melt(g, [x0, y0, x1, y1], draw) {
        const m = g.getTransform(), c = P.scratch('melt', g.canvas.width, g.canvas.height); c.setTransform(m); draw(c);
        const w = x1 - x0, B = [x0 - 20, y0 - 30, w + 40, y1 - y0 + 60];
        c.globalCompositeOperation = 'destination-in';
        let G = c.createLinearGradient(0, y0, 0, y1); for (const [t, a] of [[0, 1], [0.35, 1], [0.7, 0.45], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B);
        G = c.createLinearGradient(x0, 0, x1, 0); for (const [t, a] of [[0, 0], [0.2, 0.85], [0.32, 1], [0.68, 1], [0.8, 0.85], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, 0, g.canvas.width, g.canvas.height); g.restore();
    }

    // --- plates -------------------------------------------------------------------------------
    function back(g) {
        const full = [[-20, -20, 1], [1620, -20, 1], [1620, 920, 1], [-20, 920, 1]];
        P.form(g, full, { fill: '#1f5b8d', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 600, [[0, '#174a78'], [0.4, '#1f5c8d'], [0.75, '#286f9f'], [1, '#317dac']]] },
            // the lit air of the clearing: a drawn opening between the trees, not a round halo
            { mass: [[700, 640], [742, 300], [800, 60], [860, -60], [1040, -60], [1090, 120], [1200, 300], [1330, 470], [1400, 640]], blur: 85, color: '#4d9fc6', a: 0.68, spray: 0.1 },
            { mass: [[-60, -60], [520, -60], [380, 60], [240, 210], [120, 420], [-60, 560]], blur: 110, color: '#0d2f56', a: 0.8 },
            { mass: [[1260, -60], [1660, -60], [1660, 520], [1480, 300]], blur: 110, color: '#0d2f56', a: 0.85 },
        ] });
        // farthest trees: barely darker than the air, in clumps
        const far = [[34, 30], [70, 12], [148, 44], [196, 12], [352, 26], [378, 9], [446, 52], [512, 15], [536, 9], [640, 34], [668, 10], [838, 12], [856, 6], [972, 20], [1196, 38], [1232, 10], [1330, 48], [1376, 13], [1500, 36], [1530, 10]];
        far.forEach(([x, w], i) => { const r = Motion.rng('far' + i), n = Math.min(1, Math.abs(x - 960) / 620); trunk(g, 'far' + i, { x, w, y: 574, lean: (r() - 0.5) * 46, bend: (r() - 0.5) * 14, col: P.mix('#3482b0', '#164873', 0.25 + 0.75 * n), fade: ['#3684b2', 0.55, 0.8], grain: 0.14, taper: 0.88, lit: w > 24 ? '#4190bb' : null, litA: 0.45, litW: 0.12, barkA: 0 }); });
        // the points of small firs, far off
        for (const [x, h, w] of [[120, 120, 40], [176, 80, 30], [470, 104, 36], [580, 150, 44], [628, 86, 30], [806, 74, 26], [1240, 130, 44], [1470, 150, 46]]) P.form(g, [[x, 575 - h, 1], [x + w * 0.12, 575 - h * 0.6], [x + w * 0.5, 578, 1], [x - w * 0.5, 578, 1], [x - w * 0.14, 575 - h * 0.55]], { fill: '#2a72a4', grain: 0.15, layers: [{ grad: [0, 575 - h, 0, 580, [[0, '#2a72a400'], [1, '#3f8fbd']]] }] });
        // shafts of the headlight in the frozen air
        g.save(); g.globalCompositeOperation = 'screen';
        P.form(g, [[1118, 372, 1], [1000, 250, 1], [560, 20, 1], [380, 60, 1], [1010, 395, 1]], { fill: '#00000000', grain: 0, box: [340, -20, 1160, 420], layers: [{ grad: [1118, 372, 470, 40, [[0, '#7fb2bd'], [0.5, '#2f6e8c66'], [1, '#1a4a7000']]], a: 0.55 }], soft: 18 });
        P.form(g, [[1118, 372, 1], [1000, 392, 1], [520, 470, 1], [560, 560, 1], [1030, 480, 1]], { fill: '#00000000', grain: 0, box: [480, 350, 1140, 580], layers: [{ grad: [1118, 372, 540, 520, [[0, '#8fb9b6'], [0.5, '#2f6e8c55'], [1, '#1a4a7000']]], a: 0.5 }], soft: 16 });
        g.restore();
        // middle distance: fewer, wider, each with its own lean
        const M = [[102, 58, 590, 30, 8], [250, 16, 580, -40, -5], [640, 22, 588, 20, -7], [898, 10, 584, -16, 3], [1168, 22, 586, 18, 5], [1284, 56, 590, -22, 9], [1558, 62, 592, -16, 8]];
        M.forEach(([x, w, y, lean, bend], i) => trunk(g, 'mid' + i, { x, w, y, lean, bend, col: P.mix('#23608f', '#174068', Math.min(1, Math.abs(x - 900) / 620)), fade: ['#2f78a8', 0.4, 0.7], lit: '#5cabd0', litA: 0.65, litW: 0.1, frost: ['#4b9ac4', 100, 0.07], fk: 0.55, bark: '#123a5c' }));
        // a broken one, leaning on the others, and a few dry boughs
        trunk(g, 'fallen', { x: 262, w: 12, y: 588, lean: 132, top: 120, bend: 16, col: '#1c5080', fade: ['#2f78a8', 0.4, 0.6], taper: 0.45 });
        for (const [i, a, b, k] of [[0, [132, 196], [206, 232], 0.9], [1, [896, 168], [950, 204], 0.8], [4, [1262, 150], [1206, 186], 0.8], [5, [1530, 236], [1470, 266], 0.9], [6, [1306, 262], [1352, 288], 0.7]]) fringe(g, 'bough' + i, a, b, { col: '#17436b', k, n: 5 });
        // snow beyond the line
        P.form(g, [[-20, 574, 1], [140, 566], [330, 576], [520, 566], [700, 574], [860, 562], [1040, 566], [1260, 560], [1440, 572], [1620, 562, 1], [1620, 700, 1], [-20, 700, 1]], { fill: '#2b77a9', grain: 0.3, layers: [
            { edge: [0, -12], blur: 6, color: '#4fa3cd', a: 0.55, spray: 0.7 }, { mass: [[700, 560], [1240, 556], [1300, 640], [660, 650]], blur: 34, color: '#5fb0d2', a: 0.5, spray: 0.4 }] });
        P.glow(g, HL[0], HL[1], 330, '#d9c48c', 0.42); P.glow(g, HL[0], HL[1], 150, '#ffe6ae', 0.4);
    }

    // the shadow of a trunk standing at (x, y), thrown away from the headlight, `n` long
    const cast = (x, y, w, n, w2) => { const dx = x - FOOT[0], dy = y - (FOOT[1] - 34), l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, e = [x + ux * n, y + uy * n]; return [[x - w / 2, y - 2, 1], [x + w / 2, y + 2, 1], [e[0] + w2 / 2, e[1] + w2 * 0.12, 1], [e[0] - w2 / 2, e[1] - w2 * 0.12, 1]]; };

    // posts of the snow fence, half buried on both sides of the line
    const POSTS = [[1040, 618, 7, 34, 0.05], [1004, 652, 10, 52, -0.07], [948, 706, 14, 78, 0.1], [1168, 622, 7, 34, -0.04], [1204, 664, 11, 54, 0.12], [1252, 734, 16, 84, -0.06]];

    function mid(g) {
        // trees on the far bank, between us and the carriages
        trunk(g, 'n1', { x: 1240, w: 28, y: 588, lean: -20, bend: 7, col: '#184468', lit: '#9ccbd6', litW: 0.13, litA: 0.85, frost: ['#5aa9cf', 120, 0.09], fk: 0.6 });
        trunk(g, 'n0', { x: 878, w: 22, y: 602, lean: -34, bend: 9, col: '#1d5480', lit: '#93cbdb', litW: 0.16, litA: 0.85, frost: ['#69b6d6', 100, 0.1], fk: 0.55 });
        fringe(g, 'n0b', [872, 330], [828, 356], { col: '#17456c', k: 0.75, n: 4 });

        // the ground, first the drift that has stopped the train
        const bank = [[-20, 612, 1], [90, 596], [250, 604], [420, 592], [620, 602], [790, 596], [900, 584], [985, 556], [1085, 536], [1180, 541], [1290, 548], [1400, 572], [1500, 580], [1620, 566, 1], [1620, 920, 1], [-20, 920, 1]];
        P.form(g, bank, { fill: '#26709f', grain: 0.22, dot: 0.8, layers: [
            { grad: [0, 560, 0, 900, [[0, '#2f80b0'], [0.45, '#256c9c'], [1, '#1c5685']]] },
            { edge: [0, -9], blur: 4, color: '#74bdd6', a: 0.6, spray: 0.8 },
            { mass: [[930, 590], [1040, 552], [1100, 544], [1190, 552], [1270, 570], [1200, 600], [1040, 612]], blur: 20, color: '#8ecbd6', a: 0.55, spray: 0.5 },
        ] });
        // the near ground, a second shape with its own crest: an S from the crossing to the drift
        const near = [[-20, 660, 1], [120, 648], [300, 664], [470, 652], [660, 640], [840, 626], [990, 606], [1110, 590], [1190, 598], [1300, 632], [1440, 660], [1620, 640, 1], [1620, 920, 1], [-20, 920, 1]];
        const path = [[1070, 588], [1150, 590], [1196, 640], [1250, 730], [1330, 920], [330, 920], [240, 850], [330, 770], [560, 700], [820, 640], [980, 604]];
        const T0 = [[878, 604, 20, 980, 84], [930, 606, 8, 560, 40], [1030, 602, 8, 520, 60], [1060, 600, 5, 300, 26], [1240, 592, 26, 700, 96]].map((a) => cast(...a)).concat(POSTS.map(([x, y, w, h]) => cast(x, y, w, h * 6.2, w * 3.2)));
        P.form(g, near, { fill: '#205f90', grain: 0.2, dot: 0.8, layers: [
            { grad: [0, 600, 0, 900, [[0, '#2a78a9'], [0.4, '#1f6293'], [1, '#164873']]] },
            { mass: path, blur: 24, color: '#3a97ca', a: 0.95, spray: 0.7, dot: 1.2 },
            { mass: [[1086, 590], [1140, 592], [1180, 650], [1200, 740], [1230, 920], [600, 920], [660, 800], [840, 700], [1000, 626]], blur: 30, color: '#56add4', a: 0.7, spray: 0.6, dot: 1.2 },
            { mass: [[1092, 592], [1136, 594], [1156, 660], [1150, 760], [1120, 920], [760, 920], [850, 790], [990, 680]], blur: 44, color: '#b3cfba', a: 0.42, spray: 0.35, dot: 1.2 },
            { mass: [[1096, 592], [1134, 594], [1140, 640], [1110, 700], [1040, 720], [1040, 660]], blur: 22, color: '#f0d899', a: 0.55, spray: 0.3, dot: 1.2 },
            // the shadows of the trees fan towards us
            { paint: (c) => T0.forEach((q) => { const G = c.createLinearGradient(q[0][0], q[0][1], q[3][0], q[3][1]); for (const [t, h] of [[0, 'f0'], [0.35, 'd8'], [0.7, '80'], [1, '00']]) G.addColorStop(t, '#1b5888' + h); c.fillStyle = G; c.fill(P.shape(q)); }), blur: 3, a: 0.88, spray: 0.45, dot: 1 },
            // the swell of the ground: long grainy tones that say which way it turns
            { mass: [[[-40, 700], [160, 690], [360, 706], [520, 742], [380, 760], [180, 756], [-40, 784]], [[1300, 660], [1460, 690], [1640, 684], [1640, 860], [1480, 800], [1370, 730]], [[-40, 850], [140, 818], [330, 830], [470, 872], [560, 920], [-40, 920]]], blur: 12, color: '#154672', a: 0.8, spray: 0.65, dot: 1.2 },
            { mass: [[[60, 676], [220, 668], [340, 680], [200, 688]], [[1390, 676], [1500, 690], [1600, 682], [1500, 704]], [[80, 800], [230, 786], [330, 802], [200, 812]]], blur: 5, color: '#3f93c2', a: 0.6, spray: 0.7, dot: 1.2 },
            { edge: [0, -6], blur: 2.6, color: '#7cc4de', a: 0.55, spray: 0.6, dot: 1.1 },
        ] });
        // the line under the snow: two sunken grooves, dark on the side away from the lamp
        const C = [[1090, 600], [1074, 640], [1050, 690], [1030, 750], [1026, 820], [1044, 925]], G = [8, 17, 32, 54, 84, 128], wd = [1.4, 3.4, 6, 9.5, 14, 20];
        const cut = (o, a, b) => { const A = [], B = []; for (let i = 0; i <= 8; i++) { const v = lerp(a, b, i / 8), q = Math.min(4.999, v), k = Math.floor(q), f = q - k, x = lerp(C[k][0], C[k + 1][0], f) + o * lerp(G[k], G[k + 1], f), y = lerp(C[k][1], C[k + 1][1], f), w = lerp(wd[k], wd[k + 1], f) * Math.sin(Math.PI * lerp(0.06, 0.94, i / 8)) ** 0.6; A.push([x - w, y]); B.push([x + w, y + w * 0.2]); } return [...A, ...B.reverse()]; };
        for (const o of [-1, 1]) P.form(g, near, { fill: '#00000000', grain: 0, layers: [
            { paint: (c) => { c.fillStyle = '#2f80b0'; c.fill(P.shape(cut(o, 0.05, 4.7))); c.save(); c.translate(o * 2 - 5, 0); c.restore(); }, blur: 3.5, a: 0.62, spray: 0.45, dot: 1.1 },
            { paint: (c) => { c.translate(-5, 0); c.fillStyle = '#1b5a8b'; const q = cut(o, 0.4, 4.4), n = q.length / 2; c.fill(P.shape(q.map(([x, y], i) => [i < n ? x : x - (x - q[2 * n - 1 - i][0]) * 0.55, y]))); }, blur: 2.2, a: 0.6, spray: 0.4, dot: 1.1 },
        ] });
        // wind marks
        P.form(g, near, { fill: '#00000000', grain: 0, layers: [{ paint: (c) => { for (const [x, y, l, k] of [[560, 806, 120, 1.1], [1190, 812, 100, 1.2]]) P.line(c, [[x, y], [x + l * 0.4, y - 5 * k], [x + l, y + 3 * k]], 6 * k, '#2b7cb0', 1, 0.35, 0.02); }, blur: 2, a: 0.55, spray: 0.7, dot: 1.1 }] });

        const lip = (pts, c, l, y0, y1) => melt(g, [Math.min(...pts.map((p) => p[0])), y0, Math.max(...pts.map((p) => p[0])), y1], (k) => P.form(k, pts, { fill: c, grain: 0.3, layers: [{ edge: [l[0], -7], blur: 6, color: l[1], a: l[2] ?? 0.7, spray: 0.6, dot: 1.2 }, { edge: [-l[0] * 2.4, 0], blur: 12, color: '#1f6192', a: 0.45, spray: 0.4, dot: 1.1 }] }));
        POSTS.forEach(([x, y, w, h, tilt], i) => { const T = x + tilt * h, s = Math.sign(1118 - x), k = w / 12;
            P.form(g, [[x - w / 2, y + 3, 1], [T - w * 0.46, y - h, 1], [T + w * 0.42, y - h - w * 0.2, 1], [x + w / 2, y + 3, 1]], { fill: '#143450', grain: 0.2, layers: [{ edge: [s * w * 0.3, 0], blur: w * 0.1, color: '#b9d4cc', a: 0.8, spray: 0.5, dot: 1 }] });
            P.form(g, [[T - w * 0.85, y - h + w * 0.2, 1], [T - w * 0.6, y - h - w * 0.62], [T + w * 0.1, y - h - w * 1.0], [T + w * 0.72, y - h - w * 0.55], [T + w * 0.8, y - h + w * 0.12, 1], [T, y - h + w * 0.3]], { fill: '#3f8fbc', grain: 0.2, layers: [{ edge: [s * w * 0.4, -w * 0.3], blur: w * 0.2, color: '#d3e6da', a: 0.85, spray: 0.4, dot: 1 }] });
            lip([[x - 26 * k, y + 8 * k], [x - 12 * k, y - 3 * k], [x + 2 * k, y - 7 * k], [x + 14 * k, y - 2 * k], [x + 28 * k, y + 9 * k], [x, y + 16 * k]], '#4497c4', [s * 4 * k, '#a5d6e2', 0.6], y - 7 * k, y + 15 * k); });
        // on the right, a dark trunk and the fir that leans in front of it
        trunk(g, 'n3', { x: 1446, w: 76, y: 700, lean: 16, bend: -10, col: '#173753', lit: '#7fbcd0', litW: 0.09, litA: 0.8, core: '#0f2841', frost: ['#5aa9cf', 230, 0.075], fk: 0.75 });
        fringe(g, 'n3b', [1416, 176], [1336, 216], { col: '#112a42', k: 1.0, n: 6 });
        fir(g, 'hung1', { x: 1402, y: 128, w: 92, h: 190, side: -1, hung: true, k: 0.75, c: { snow: '#2a6f9d', shade: '#1a4c76', lit: '#a3d3de', under: '#12304a', dark: '#0f2438' } });
        trunk(g, 'n4', { x: 1512, w: 18, y: 690, lean: -28, bend: 6, col: '#14334f', lit: '#5f9ab8', litW: 0.14, litA: 0.6, frost: ['#4b98c0', 120, 0.08], fk: 0.6 });
        lip([[1360, 716], [1400, 696], [1446, 688], [1500, 690], [1560, 714], [1540, 744], [1380, 744]], '#246c9d', [-6, '#6fb8d6'], 688, 742);
        fir(g, 'firA', { x: 1368, y: 690, w: 178, h: 340, side: -1, lean: -10, c: { snow: '#2f79a8', shade: '#1d5580', lit: '#c9e6e2', top: '#4a97bd', low: '#286c9b', under: '#12304a', dark: '#0f2438' } });
        lip([[1280, 712], [1322, 690], [1372, 680], [1424, 690], [1466, 714], [1440, 738], [1300, 738]], '#2b77a7', [-9, '#86cbe0'], 680, 736);
        // on the left the same pair, lower in contrast so that the figure reads
        trunk(g, 'n5', { x: 232, w: 82, y: 690, lean: -22, bend: 12, col: '#183f62', lit: '#5a9fc2', litW: 0.1, litA: 0.75, core: '#112f4d', frost: ['#4a97c2', 220, 0.07], fk: 0.75 });
        fir(g, 'hung2', { x: 286, y: 118, w: 84, h: 170, side: 1, hung: true, k: 0.7, litA: 0.85, c: { snow: '#22608f', shade: '#17446c', lit: '#78b9d5', under: '#0f2a44', dark: '#0c2135' } });
        fringe(g, 'n5b', [262, 214], [334, 246], { col: '#12304c', k: 0.95, n: 6 });
        lip([[140, 706], [186, 688], [236, 680], [290, 686], [336, 706], [300, 734], [170, 734]], '#21659a', [7, '#58a8cf'], 680, 732);
        fir(g, 'firB', { x: 178, y: 712, w: 190, h: 352, side: 1, lean: 12, flip: true, litA: 0.85, c: { snow: '#245f8c', shade: '#184871', lit: '#86c3dc', top: '#3479a5', low: '#205a88', under: '#0f2a44', dark: '#0c2135' } });
        lip([[84, 736], [130, 712], [184, 702], [244, 712], [288, 738], [250, 764], [110, 764]], '#20639a', [9, '#5cabd0'], 702, 762);
        for (const [s, a, b, n, h] of [['s1', [560, 690, 4], [650, 688], 9, 20], ['s2', [1226, 742, 8], [1330, 752], 16, 34], ['s3', [1500, 742, 6], [1580, 738], 12, 34], ['s4', [30, 742, 6], [120, 736], 12, 28]]) stubble(g, s, a, b, n, h, '#11304c');

        // where her boots go in: a lip of pushed snow, melting into the ground
        lip([[350, 900], [410, 872], [470, 855], [512, 863], [556, 851], [620, 862], [720, 896], [650, 926], [420, 926]], '#479fcd', [8, '#a3d8e8', 0.6], 852, 908);
        P.form(g, [[420, 880], [470, 868], [560, 870], [640, 884], [560, 900], [460, 898]], { fill: '#00000000', grain: 0, layers: [{ mass: [[430, 884], [500, 872], [590, 876], [540, 890], [470, 894]], blur: 5, color: '#1d5b8b', a: 0.45, spray: 0.4 }] });
    }

    function front(g) {
        const K = { col: '#071525', lit: '#2b628f' };
        // the big trunk at our shoulder
        P.form(g, [[-40, -30, 1], [118, -30, 1], [108, 140], [116, 330], [104, 520], [122, 690], [164, 812], [196, 930, 1], [-40, 930, 1]], { fill: K.col, grain: 0.2, layers: [
            { paint: (c) => { const r = Motion.rng('bigbark'); for (let i = 0; i < 60; i++) { const x = -20 + r() * 140, y = r() * 860, l = 60 + r() * 200; P.line(c, [[x, y], [x + (r() - 0.5) * 10, y + l * 0.5], [x + (r() - 0.4) * 14, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#050f1d' : '#12304d', 0.7); } }, a: 0.8 },
            { edge: [17, 0], blur: 9, color: '#174368', a: 0.7, spray: 0.7, dot: 1.4 }, { edge: [4, 0], blur: 2, color: '#5b9fc4', a: 0.6, spray: 0.6, dot: 1.4 },
            { paint: (c) => frost(c, 'bigfrost', -30, 200, 905, 270, '#1b4d78', 11000, { side: 1, slant: -0.7, k: 1.1, a: 0.75, long: 1.7, thin: 0.75 }) },
        ] });
        // a broken bough with its load of snow
        P.form(g, [[96, 236, 1], [150, 214], [214, 206, 1], [218, 214, 1], [156, 230], [104, 262, 1]], { fill: '#0a1b2e', grain: 0.2 });
        fringe(g, 'bb', [150, 222], [262, 236], { col: '#0a1b2e', k: 1.5, n: 7 });
        P.form(g, [[92, 238, 1], [104, 212], [140, 194], [182, 190], [216, 204, 1], [170, 216], [128, 232]], { fill: '#1d4d78', grain: 0.35, layers: [{ edge: [8, -8], blur: 5, color: '#5aa3c9', a: 0.8, spray: 0.7, dot: 1.4 }] });

        // right: a laden fir cut by the frame, near enough to be almost black
        fir(g, 'firF', { x: 1606, y: 800, w: 330, h: 760, side: -1, lean: 6, k: 1.7, notchR: 0.5, notchL: 0.55, litA: 0.8, c: { snow: '#0d2c4a', top: '#123a5e', shade: '#081b31', lit: '#4a8db4', low: '#0a2440', under: '#07131f', dark: '#060f1a' } });
        // bottom right: a mound in our own shadow, with what is left of the summer on it
        P.form(g, [[1060, 930, 1], [1130, 886], [1230, 850], [1350, 826], [1480, 822], [1620, 846, 1], [1620, 930, 1]], { fill: '#0f3151', grain: 0.36, layers: [
            { edge: [-14, -18], blur: 10, color: '#2f77a5', a: 0.85, spray: 0.7, dot: 1.4 }, { grad: [0, 846, 0, 910, [[0, '#0a203800'], [1, '#081a2e']]] }] });
        stubble(g, 'm1', [1170, 884, 0], [1340, 842], 20, 62, '#07131f', 1.6); stubble(g, 'm2', [1340, 850, 0], [1500, 836], 14, 44, '#07131f', 1.5);
    }
    root.Wood = { back, mid, front, parts: { trunk, fir, fringe, frost, stubble } };
})(window);
