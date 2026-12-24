// The last train, the keeper's hand lamp and the barrier of the crossing: flat drawn shapes
// with a narrow lit edge (styles/painted-light/paint.js). Scene coordinates, 1600 × 900.
//
// Everything on the train hangs from one perspective: the engine's middle runs from (1118, y)
// to a vanishing point at (1720, 560); f is the size there (1 at the buffers, 0 at the horizon).
// Over that frame the drawing is pushed on purpose: a boiler too tall, a chimney too big for
// it, a small cab, roofs that sag.
(function (root) {
    const P = { ...root.PaintedLight, form: (g, pts, o) => root.PaintedLight.form(g, pts, { dot: 0.55, ...o }) }, VX = 1720, HY = 560;
    const cx = (f) => VX - 602 * f, sx = (f, half = 77) => VX - (602 - half) * f, up = (f, h) => HY - h * f;
    const RIM = '#86c8e6', ICE = '#a9dcf0', INK = '#071522';
    const scaleOf = (g) => { const m = g.getTransform(); return Math.max(0.25, Math.round(Math.hypot(m.a, m.b) * 100) / 100); };
    const cached = (g, key, x, y, w, h, fn) => Motion.sprite('train2:' + key, { x, y, w, h }, scaleOf(g), fn);

    // a dark form against bright fog: flat tone, a soft cool core on the left, a crisp rim
    const solid = (g, pts, fill, o = {}) => P.form(g, pts, {
        fill, grain: o.grain ?? 0.16, box: o.box, layers: [
            ...(o.first ?? []),
            o.core !== 0 && { edge: o.coreDir ?? [-11, -5], blur: 5, color: o.coreCol ?? '#2f7199', a: o.core ?? 0.6 },
            o.dark !== 0 && { edge: o.darkDir ?? [10, 9], blur: 6, color: INK, a: o.dark ?? 0.5 },
            ...(o.last ?? []),
            o.rim !== 0 && { edge: o.rimDir ?? [-1.7, -1.3], blur: 0.35, color: o.rimCol ?? RIM, a: o.rim ?? 0.9 },
        ],
    });
    // snow lying on something: a pale top, a blue belly that drips
    const snow = (g, pts, o = {}) => P.form(g, pts, {
        fill: o.fill ?? '#4896c4', grain: 0.24, layers: [
            { edge: [2, 6], blur: 3, color: '#215f8c', a: 0.85, spray: 0.4 },
            { edge: [-3, -4], blur: 1.6, color: '#a5d9ee', a: 0.8, spray: 0.45 },
            { edge: [-1, -1.2], blur: 0.3, color: '#dcf3fa', a: 0.7 },
            ...(o.last ?? []),
        ],
    });
    // a ledge of snow along a line (x0,y0)→(x1,y1): thick, uneven, with drips
    function ledge(g, seed, a, b, th, drip = 4, o) {
        const r = Motion.rng('ledge' + seed), n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 13)), top = [], low = [];
        for (let i = 0; i <= n; i++) { const u = i / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, e = Math.sin(Math.PI * Math.min(1, Math.max(0, u * 0.94 + 0.03))) ** 0.4; top.push([x, y - th * e * (0.72 + 0.45 * r())]); low.push([x, y + drip * (r() < 0.45 ? 0.95 : 0.1) * (0.5 + r() * 0.6)]); }
        snow(g, [[a[0] - 2, a[1] + 1], ...top, [b[0] + 2, b[1] + 1], ...low.reverse()], o);
    }
    function icicles(g, seed, a, b, n, len, w = 2.4) {
        const r = Motion.rng('ice' + seed); g.save();
        for (let i = 0; i < n; i++) { const u = (i + r() * 0.8) / n, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u, l = len * (0.3 + 0.75 * r() ** 1.6), q = w * (0.6 + 0.5 * r()); const G = g.createLinearGradient(0, y, 0, y + l); G.addColorStop(0, '#5fabd2'); G.addColorStop(0.5, ICE); G.addColorStop(1, '#a9dcf088'); g.fillStyle = G; g.beginPath(); g.moveTo(x - q, y - 1); g.quadraticCurveTo(x - q * 0.3, y + l * 0.5, x + 0.2, y + l); g.quadraticCurveTo(x + q * 0.5, y + l * 0.4, x + q, y - 1); g.fill(); }
        g.restore();
    }
    const rivet = (g, x, y, r = 1.25, a = 0.8) => { g.save(); g.globalAlpha = a; P.dot(g, x + 0.5, y + 0.6, r, r, 0, INK); P.dot(g, x, y, r * 0.85, r * 0.85, 0, '#3d7ea4'); P.dot(g, x - r * 0.25, y - r * 0.3, r * 0.4, r * 0.4, 0, '#9fd2ea'); g.restore(); };
    // a tube seen as two strokes: the iron and its lit side
    const rod = (g, pts, w, col = '#16334a', lit = '#7fc0df', a = 0.85) => { g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.beginPath(); P.trace(g, pts, false); g.stroke(); g.globalAlpha = a; g.strokeStyle = lit; g.lineWidth = w * 0.32; g.translate(-w * 0.24, -w * 0.22); g.beginPath(); P.trace(g, pts, false); g.stroke(); g.restore(); };

    // --- the carriages: x from the size there, heights in engine units -----------------------
    // each one sags and leans a little by itself
    const CARS = [{ a: 0.795, b: 0.625, n: 6, dy: 0, sag: 3 }, { a: 0.61, b: 0.495, n: 6, dy: 3, sag: 2 }, { a: 0.483, b: 0.405, n: 5, dy: 1, sag: 1.5 }];
    function carWindows(c) { const L = (q) => 1 / (1 / c.a + (1 / c.b - 1 / c.a) * q), W = []; for (let i = 0; i < c.n; i++) { const q0 = 0.055 + (i + 0.13) / c.n * 0.9, q1 = 0.055 + (i + 0.82) / c.n * 0.9, f0 = L(q0), f1 = L(q1); W.push({ f0, f1, x0: sx(f0), x1: sx(f1), t0: up(f0, 206) + c.dy, t1: up(f1, 206) + c.dy, b0: up(f0, 128) + c.dy, b1: up(f1, 128) + c.dy }); } return W; }
    // somebody behind a steamed glass, looking out: a cap, a bun, a hat with a brim, a beard, a child
    function body(k, kind) {
        const f = (...a) => { k.beginPath(); P.trace(k, a); k.fill(); };
        f([-13, 46, 1], [-12, 18], [-4, 10, 1], [-3, 4], [4, 4], [4, 10, 1], [11, 17], [13, 46, 1]);
        f([-6, -5], [-2, -9], [4, -7], [6, -2], [9.5, 2, 1], [6, 3.5], [5, 8], [0, 9.5], [-5, 6]); // a face with a nose
        if (kind === 0) { f([-7.5, -3, 1], [-8, -11], [0, -14], [7, -10], [7, -5, 1]); f([4, -7, 1], [13, -5, 1], [12, -3, 1], [4, -3.5, 1]); }
        if (kind === 1) { f([-8, 3, 1], [-9, -5], [-3, -12], [5, -8, 1], [-2, -4]); P.dot(k, -7, -11, 4.6, 4.2); }
        if (kind === 2) { f([-15, -5, 1], [0, -8], [14, -4, 1], [0, -3]); f([-7, -6, 1], [-6, -17], [6, -17], [7, -6, 1]); }
        if (kind === 3) f([-4, 4, 1], [6, 4, 1], [5, 15], [1, 20, 1], [-4, 13]);
        if (kind === 4) f([-9, 4, 1], [-9, -6], [-2, -13], [2, -19, 1], [4, -12], [7, -5, 1], [-3, -3]);
    }
    function carriage(g, c, i) {
        const F = (f, h) => [sx(f), up(f, h) + c.dy], fog = [0.16, 0.42, 0.62][i], K = (col) => P.mix(col, '#2f77a5', fog), mid = (c.a + c.b) / 2;
        // under the floor: frame, springs, the dark between the wheels
        solid(g, [[...F(c.a, 58), 1], [...F(c.b, 58), 1], [...F(c.b, 6), 1], [...F(c.a, 6), 1]], K('#0b1b2a'), { rim: 0, core: 0 });
        // the end wall that looks at us, in shadow
        const s = [...F(c.a, 60)], e = 15 * c.a;
        solid(g, [[s[0] - e, s[1], 1], [s[0] - e, up(c.a, 238) + c.dy, 1], [s[0] + 1, up(c.a, 232) + c.dy, 1], [s[0] + 1, s[1], 1]], K('#0a1a28'), { rim: 0.35 });
        // the side: a lower panel and an upper one
        solid(g, [[...F(c.a, 56), 1], [...F(c.a, 232), 1], [...F(c.b, 232), 1], [...F(c.b, 56), 1]], K('#17405c'), {
            core: 0, dark: 0, rim: 0, first: [
                { grad: [0, up(mid, 232), 0, up(mid, 56), [[0, '#0a1c2c'], [0.16, '#0a1c2c00']]], a: 0.9 },
                { mass: [[...F(c.a, 118), 1], [...F(c.b, 118), 1], [...F(c.b, 50), 1], [...F(c.a, 50), 1]], color: K('#102d43') },
                { grad: [0, up(mid, 118), 0, up(mid, 56), [[0, '#c8742c'], [0.22, '#c8742c30'], [0.5, '#c8742c00']]], mode: 'soft-light', a: 0.6 },
            ],
        });
        const seam = (h, w, col, a) => { const p = F(c.a, h), q = F(c.b, h); P.line(g, [p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 0.4], q], w, col, a, 0.3, 0.6); };
        seam(121, 2.2 * c.a, K('#5e9dbd'), 0.75); seam(118, 1.4, INK, 0.5); seam(216, 1.6, INK, 0.45); seam(62, 1.8, K('#5e9dbd'), 0.4);
        const W = carWindows(c), r = Motion.rng('people' + i);
        W.forEach((w, j) => {
            const m = (x) => (x - w.x0) / (w.x1 - w.x0), T = (x) => w.t0 + (w.t1 - w.t0) * m(x), B = (x) => w.b0 + (w.b1 - w.b0) * m(x), wd = w.x1 - w.x0, xm = (w.x0 + w.x1) / 2;
            // the frame, sunk; then the lit glass with a shoulder at its top corners
            const box = (p, q) => [[w.x0 - p, T(w.x0) + q + 5 * w.f0], [w.x0 - p + wd * 0.2, T(w.x0) - p - q], [w.x1 + p - wd * 0.2, T(w.x1) - p - q], [w.x1 + p, T(w.x1) + q + 5 * w.f0], [w.x1 + p, B(w.x1) + p, 1], [w.x0 - p, B(w.x0) + p, 1]];
            P.form(g, box(1.7 * w.f0 + 0.3, 0), { fill: K('#0c2234'), grain: 0 });
            const dim = r() < 0.22 ? 0.55 : 1, hd = r();
            P.form(g, box(0, 0), {
                fill: P.mix('#9a5f36', '#ffcf7c', dim), grain: 0.18, layers: [
                    { grad: [0, T(xm), 0, B(xm), [[0, '#fff0c0'], [0.45, '#ffc76a00'], [1, '#c96a24']]], a: 0.75 * dim },
                    // the lamp of the compartment, the seat, somebody
                    { mass: P.ell(xm + wd * 0.1, T(xm) + 8 * w.f0, wd * 0.3, 5 * w.f0), blur: 2 * w.f0, color: '#fffbe6', a: dim },
                    hd < 0.62 && { paint: (k) => { const hx = w.x0 + wd * (0.32 + 0.4 * r()), hy = B(hx) - 25 * w.f0, q = w.f0 * (0.92 + 0.2 * r()), kind = Math.floor(r() * 5); k.fillStyle = '#5f2c16'; k.save(); k.translate(hx, hy + (kind === 4 ? 9 * q : 0)); k.scale(q * (r() < 0.5 ? -1 : 1), q); body(k, kind); k.restore(); }, blur: 0.5, a: 0.85 },
                    // a curtain tied at one side
                    r() < 0.6 && { mass: [[w.x0 - 1, T(w.x0) - 3, 1], [w.x0 + wd * 0.42, T(w.x0) - 3, 1], [w.x0 + wd * 0.2, T(xm) + 34 * w.f0], [w.x0 + wd * 0.1, T(xm) + 46 * w.f0], [w.x0 + wd * 0.2, B(w.x0) + 3, 1], [w.x0 - 1, B(w.x0) + 3, 1]], color: '#a5491f', a: 0.7, blur: 0.4 },
                    { paint: (k) => { k.fillStyle = K('#0c2234'); const y = T(xm) + (B(xm) - T(xm)) * 0.3; k.fillRect(w.x0 - 2, y, wd + 4, 1.5 * w.f0); } },
                    { edge: [0.8, 1.2], blur: 0.3, color: '#7c3d18', a: 0.6 },
                ],
            });
            if (i < 2) ledge(g, 'sill' + i + j, [w.x0 - 1, B(w.x0) + 2.2 * w.f0], [w.x1 + 1, B(w.x1) + 2.2 * w.f0], 3.2 * w.f0, 1.2);
        });
        // door posts between the compartments
        for (let j = 1; j < c.n; j += 2) { const x = (W[j - 1].x1 + W[j].x0) / 2, f = (W[j].f0 + W[j - 1].f1) / 2; P.line(g, [[x, up(f, 226) + c.dy], [x, up(f, 150) + c.dy], [x, up(f, 60) + c.dy]], 1.1, INK, 0.5); }
        // the roof: a low curve with a clerestory, its load of snow, ice under the eaves
        const R0 = F(c.a, 230), R1 = F(c.b, 230), hT = (f, h) => up(f, h) + c.dy;
        solid(g, [[R0[0] - e - 6 * c.a, R0[1] + 5 * c.a, 1], [R0[0] - e, hT(c.a, 252)], [R0[0] + 6, hT(c.a, 262)], [sx(mid), hT(mid, 260) + c.sag], [R1[0] - 3, hT(c.b, 260)], [R1[0] + 3, R1[1] + 3, 1], [sx(mid), up(mid, 226) + c.dy + c.sag * 0.4]], K('#0f2839'), { dark: 0.3 });
        snow(g, [[R0[0] - e - 7 * c.a, R0[1] - 6 * c.a], [R0[0] - e - 1, hT(c.a, 262)], [R0[0] + 8 * c.a, hT(c.a, 275)], [sx(c.a - (c.a - c.b) * 0.3), hT(c.a - (c.a - c.b) * 0.3, 268)], [sx(mid) + 2, hT(mid, 274) + c.sag], [sx(c.b + 0.02), hT(c.b + 0.02, 272)], [R1[0] + 3, hT(c.b, 254)], [R1[0], hT(c.b, 246)], [sx(mid) + 6, hT(mid, 243) + c.sag], [sx(mid) - 12 * c.a, hT(mid, 238) + c.sag], [sx(c.a - 0.03), hT(c.a - 0.03, 245)], [R0[0] + 2, hT(c.a, 240)], [R0[0] - 7 * c.a, hT(c.a, 245)]], { fill: P.mix('#4d9cc8', '#4f9cc9', fog) });
        const v = c.a - (c.a - c.b) * 0.36; // a stove pipe
        solid(g, [[sx(v) - 3 * c.a, hT(v, 268), 1], [sx(v) - 4 * c.a, hT(v, 296), 1], [sx(v) + 5 * c.a, hT(v, 297), 1], [sx(v) + 4 * c.a, hT(v, 266), 1]], K('#0e2536'), { core: 0.3 });
        ledge(g, 'pipe' + i, [sx(v) - 5 * c.a, hT(v, 295)], [sx(v) + 6 * c.a, hT(v, 295)], 5 * c.a, 1.5);
        if (i < 2) icicles(g, 'car' + i, [R0[0] - 2, R0[1] + 4], [R1[0], R1[1] + 3], 15 - 5 * i, 11 * c.a, 1.5 * c.a);
    }

    // --- the engine --------------------------------------------------------------------------
    function engine(g) {
        // ·· the cab: small, its roof tilted, a round window at each side of the boiler
        solid(g, [[1246, 545, 1], [1247, 330, 1], [1283, 338, 1], [1286, 545, 1]], '#123048', {
            rim: 0, core: 0, dark: 0.4, last: [
                { mass: [[1246, 455, 1], [1286, 452, 1], [1286, 550, 1], [1246, 550, 1]], color: '#0c2234' },
            ],
        });
        P.form(g, [[1252, 372, 1], [1254, 358], [1264, 352], [1274, 358], [1277, 374, 1], [1277, 424, 1], [1252, 426, 1]], { // the open side of the cab, fire-lit
            fill: '#e08a3a', grain: 0.2, layers: [
                { grad: [0, 350, 0, 428, [[0, '#5a2a18'], [0.35, '#d9803400'], [1, '#ffd58a']]], a: 0.9 },
                { paint: (k) => { k.fillStyle = '#25130f'; const f = (...a) => { k.beginPath(); P.trace(k, a); k.fill(); };
                    f([1249, 430, 1], [1250, 419], [1256, 411], [1263, 405, 1], [1264, 398], [1273, 398], [1274, 404, 1], [1281, 410], [1283, 430, 1]);
                    f([1261, 383, 1], [1259.5, 388], [1255, 392, 1], [1259.5, 394.5], [1260, 399], [1264, 403], [1271, 402], [1275, 393], [1275, 383, 1]);
                    f([1259, 384, 1], [1261, 376], [1270, 373], [1278, 378], [1277, 386, 1]); f([1262, 381, 1], [1252, 383, 1], [1253, 385.5, 1], [1264, 386, 1]); }, blur: 0.4 },
                { edge: [-1, 1.4], blur: 0.4, color: '#ffe0a0', a: 0.6 },
            ],
        });
        ledge(g, 'cabsill', [1249, 427], [1280, 425], 4, 2);
        P.line(g, [[1248, 455], [1268, 453], [1286, 452]], 1.5, '#5e9dbd', 0.5);
        for (let i = 0; i < 6; i++) rivet(g, 1250, 440 + i * 16, 1, 0.6);
        solid(g, [[1106, 470, 1], [1104, 332, 1], [1174, 322], [1247, 330, 1], [1247, 545, 1], [1200, 545, 1]], '#10293c', { dark: 0.35, core: 0.4 });
        for (const [x, y, r] of [[1229, 362, 11.5]]) {
            P.form(g, P.ell(x, y, r + 3, r + 4.5), { fill: '#0a1a28', grain: 0, layers: [{ edge: [-1.6, -1.4], blur: 0.3, color: '#c98f45', a: 0.9 }] });
            P.form(g, P.ell(x, y, r, r + 1.5), { fill: '#ffc870', grain: 0.15, layers: [{ mass: P.ell(x + 2, y + 6, 9, 7), blur: 3, color: '#fff2c4' }, { edge: [2, -3], blur: 2, color: '#b8602a', a: 0.7 }] });
        }
        // the roof, a hat on it
        solid(g, [[1092, 337, 1], [1106, 314], [1170, 300], [1240, 306], [1290, 326], [1297, 343, 1], [1246, 334], [1170, 322]], '#0f2a3e', { dark: 0.3 });
        snow(g, [[1090, 330], [1100, 308], [1128, 294], [1166, 284], [1208, 287], [1246, 293], [1284, 310], [1299, 332], [1290, 336], [1276, 325], [1258, 326], [1244, 315], [1222, 318], [1200, 309], [1170, 312], [1150, 309], [1128, 319], [1112, 322], [1100, 335]]);
        icicles(g, 'cab', [1250, 335], [1294, 342], 8, 20, 2.2);

        // ·· domes on the boiler's back
        solid(g, [[1166, 368, 1], [1167, 338], [1172, 322], [1186, 315], [1200, 322], [1206, 340], [1208, 372, 1]], '#17384f', { core: 0.7, last: [{ mass: [[1165, 350, 1], [1208, 354, 1], [1208, 360, 1], [1165, 356, 1]], color: '#a9793f', a: 0.75 }] });
        snow(g, [[1167, 334], [1172, 317], [1186, 309], [1201, 317], [1207, 334], [1200, 330], [1192, 335], [1182, 328], [1174, 334]]);
        rod(g, [[1212, 366], [1212, 340], [1216, 332]], 4.5); rod(g, [[1220, 368], [1220, 345]], 3.5); // the whistle and its valve

        // ·· the barrel, foreshortened, in shadow; bands, a snow blanket, the bent handrail
        solid(g, [[1112, 334, 1], [1178, 354, 1], [1236, 372], [1246, 440], [1240, 500], [1222, 530, 1], [1130, 530, 1]], '#143349', {
            core: 0, dark: 0, rim: 0, first: [
                { mass: [[1190, 470], [1260, 440, 1], [1260, 560, 1], [1120, 560, 1], [1150, 520]], blur: 9, color: '#081826', a: 0.9 },
                { mass: [[1150, 336, 1], [1240, 366, 1], [1246, 402], [1200, 392], [1168, 380]], blur: 7, color: '#2b688d', a: 0.75, spray: 0.4 },
            ],
        });
        for (const [x, y0, y1, b] of [[1196, 356, 528, 15], [1214, 362, 526, 15], [1232, 368, 520, 13]]) { P.line(g, [[x - 14, y0], [x + b * 0.4, y0 + 40], [x + b * 0.7, (y0 + y1) / 2 + 8], [x + b * 0.3, y1 - 26], [x - 10, y1]], 3.4, '#0a1c2b', 0.8, 0.5, 0.5); P.line(g, [[x - 12, y0 + 2], [x + b * 0.4 + 1.6, y0 + 40], [x + b * 0.7 + 1.6, (y0 + y1) / 2 + 8]], 1.1, '#b98a4d', 0.8, 0.3, 0.2); }
        snow(g, [[1120, 330], [1150, 326], [1176, 338], [1204, 345], [1232, 356], [1243, 372], [1236, 378], [1228, 371], [1216, 380], [1206, 366], [1192, 368], [1182, 374], [1174, 358], [1156, 356], [1140, 350]]);
        rod(g, [[1176, 408], [1194, 412], [1208, 417], [1222, 413], [1240, 420]], 3, '#0e2a3c'); for (const [x, y] of [[1194, 412], [1222, 413]]) rod(g, [[x, y], [x + 1, y + 6]], 2.4);
        ledge(g, 'rail', [1180, 407], [1212, 414], 3, 1.5);
        rod(g, [[1186, 456], [1200, 470], [1202, 500], [1196, 520]], 8, '#123047'); // the steam pipe to the cylinder
        P.form(g, [[1176, 500, 1], [1236, 498, 1], [1240, 556, 1], [1180, 560, 1]], { fill: '#0c2131', layers: [{ edge: [-3, -4], blur: 2, color: '#2a688e', a: 0.7 }, { edge: [-1, -1], blur: 0.3, color: RIM, a: 0.5 }] });
        ledge(g, 'foot', [1190, 503], [1290, 500], 9, 5); icicles(g, 'foot', [1196, 506], [1284, 502], 9, 17, 2.2);

        // ·· the chimney: too big for its boiler, a little drunk
        solid(g, [[1096, 344, 1], [1100, 330], [1105, 312], [1102, 282], [1090, 254], [1070, 228, 1], [1116, 224], [1163, 231, 1], [1144, 256], [1137, 284], [1141, 314], [1149, 332], [1154, 346, 1]], '#112d43', {
            core: 0.8, coreDir: [-13, -3], darkDir: [14, 3], dark: 0.7, last: [
                { mass: [[1062, 220, 1], [1172, 222, 1], [1164, 238], [1116, 243], [1070, 236]], blur: 3, color: '#071521', a: 0.75 },
                { mass: [[1094, 312, 1], [1156, 314, 1], [1156, 319, 1], [1094, 317, 1]], color: '#a47c48', a: 0.85 },
                { mass: [[1094, 320, 1], [1156, 322, 1], [1156, 326, 1], [1094, 324, 1]], color: '#081724', a: 0.6 },
                { mass: [[1094, 345, 1], [1098, 326, 1], [1126, 322], [1150, 326, 1], [1156, 348, 1]], blur: 6, color: '#a3cdbd', a: 0.45 },
            ],
        });
        P.line(g, [[1112, 246], [1118, 282], [1116, 308]], 1.3, '#071521', 0.5);
        P.form(g, [[1062, 211, 1], [1088, 203], [1114, 201], [1144, 204], [1171, 214, 1], [1144, 217], [1112, 216]], { fill: '#0a1c2b', grain: 0 }); // its mouth
        solid(g, [[1060, 210, 1], [1086, 215], [1114, 217], [1144, 216], [1172, 213, 1], [1170, 228, 1], [1144, 232], [1114, 233], [1086, 230], [1063, 225, 1]], '#1a4059', { core: 0.7, dark: 0.6 });
        for (let i = 0; i < 10; i++) { const u = i / 9; rivet(g, 1068 + u * 97, 218.5 + Math.sin(u * Math.PI) * 6.5 + u * 1.5, 1.1, 0.75); }
        icicles(g, 'stack', [1066, 226], [1100, 232], 6, 19, 2.2); icicles(g, 'stack2', [1136, 232], [1168, 228], 5, 13, 1.9);
        snow(g, [[1057, 212], [1064, 201], [1082, 193], [1100, 192], [1106, 199], [1096, 206], [1092, 216], [1086, 222], [1079, 215], [1070, 218], [1064, 215]]); snow(g, [[1138, 200], [1152, 197], [1168, 204], [1176, 214], [1168, 219], [1161, 217], [1155, 225], [1149, 215], [1140, 210]]);

        // ·· the front: a tall drum, its door, the hinges, the dart
        solid(g, P.ell(1116, 426, 67, 94, -0.02, 14), '#1a4058', {
            core: 0.85, coreDir: [-10, -5], dark: 0.75, darkDir: [13, 12], first: [
                { mass: [[1040, 470], [1110, 450], [1190, 400, 1], [1200, 540, 1], [1040, 540, 1]], blur: 10, color: '#0a1d2d', a: 0.7 },
                { mass: P.ell(1118, 376, 58, 46), blur: 14, color: '#8fc2bd', a: 0.55, spray: 0.35 },
            ],
        });
        for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2; rivet(g, 1116 + Math.cos(a) * 60.5, 426 + Math.sin(a) * 87, 1.35, 0.85); }
        solid(g, P.ell(1115, 440, 50, 66, -0.02, 14), '#173a53', {
            core: 0.7, coreDir: [-8, -5], dark: 0.8, darkDir: [10, 12], first: [
                { mass: P.ell(1116, 384, 44, 28), blur: 11, color: '#a3cdbd', a: 0.55, spray: 0.35 },
                { mass: [[1070, 486], [1120, 468], [1168, 430, 1], [1172, 520, 1], [1070, 520, 1]], blur: 8, color: '#0a1c2b', a: 0.7 },
            ],
        });
        P.form(g, P.ell(1114, 442, 38, 52, -0.02, 14), { fill: '#1a4059', layers: [{ edge: [9, 10], blur: 7, color: '#0a1d2d', a: 0.8 }, { edge: [-6, -4], blur: 4, color: '#38789d', a: 0.65 }, { mass: P.ell(1115, 398, 28, 15), blur: 8, color: '#b4d2b6', a: 0.5 }] });
        for (const [y, d] of [[416, -1], [468, 2]]) { // two strap hinges, forged by hand
            P.form(g, [[1168, y - 6, 1], [1150, y - 5 + d], [1116, y - 3 + d], [1092, y - 1 + d], [1083, y + 1 + d], [1092, y + 4 + d], [1116, y + 4 + d], [1150, y + 5 + d], [1169, y + 6, 1]], { fill: '#0c2131', layers: [{ edge: [0, -1.6], blur: 0.3, color: '#6fb4d6', a: 0.8 }] });
            for (const x of [1100, 1124, 1146]) rivet(g, x, y + 0.5 + d, 1.3); P.form(g, P.ell(1167, y, 5, 8), { fill: '#102a3d', layers: [{ edge: [-1.4, -1.4], blur: 0.3, color: RIM, a: 0.8 }] });
        }
        rod(g, [[1112, 443], [1106, 428], [1103, 424]], 4, '#2b2a2c', '#b98a55', 0.9);
        { const w = P.ell(1112, 443, 13, 14.5, -0.05, 12); g.save(); g.lineWidth = 3.6; g.strokeStyle = '#0a1c2b'; g.stroke(P.shape(w)); g.lineWidth = 1.1; g.strokeStyle = '#7cbcda'; g.translate(-0.9, -0.9); g.stroke(P.shape(w)); g.restore(); }
        for (const a of [0.5, 1.55, 2.6, 3.65, 4.7, 5.75]) rod(g, [[1112, 443], [1112 + 12 * Math.cos(a), 443 + 13.5 * Math.sin(a)]], 1.9, '#0a1c2b', '#5fa5c6', 0.7);
        P.dot(g, 1112, 442.5, 3.8, 4.2, 0, '#8a6a42'); P.dot(g, 1111, 441.2, 1.5, 1.6, 0, '#ffe6b4');
        rod(g, [[1062, 424], [1066, 392], [1080, 364], [1092, 354]], 3.2, '#0e2738', '#9ad2ea', 0.95); rod(g, [[1140, 353], [1158, 368], [1172, 394], [1173, 430]], 3.2, '#0e2738', '#7ebddb', 0.8); // the handrail, bent by some branch
        for (const [x, y] of [[1066, 392], [1158, 368], [1173, 418]]) P.dot(g, x, y, 2.8, 2.8, 0, '#2c6d92');
        snow(g, [[1060, 372], [1072, 350], [1090, 336], [1104, 330], [1101, 340], [1092, 344], [1084, 356], [1074, 360], [1066, 376]]); snow(g, [[1138, 332], [1156, 342], [1170, 362], [1175, 378], [1168, 372], [1160, 358], [1150, 354], [1144, 341]]);

        // ·· the lamp: a housing on an iron bracket, a pale gold glass
        rod(g, [[1118, 404], [1118, 396]], 9, '#0c2131'); solid(g, [[1098, 402, 1], [1138, 402, 1], [1134, 409, 1], [1103, 409, 1]], '#0f2839', { core: 0 });
        solid(g, [[1090, 372], [1092, 352], [1102, 341], [1112, 338, 1], [1114, 328, 1], [1126, 328, 1], [1127, 338, 1], [1138, 342], [1147, 354], [1148, 374], [1142, 394], [1130, 402], [1108, 402], [1095, 393]], '#1a3a4e', { core: 0.5, dark: 0.3 });
        snow(g, [[1096, 347], [1104, 335], [1114, 326], [1127, 326], [1139, 336], [1145, 349], [1136, 343], [1128, 345], [1118, 340], [1108, 344]]);
        P.form(g, P.ell(1118, 372, 24, 25.5), { fill: '#5b4126', grain: 0, layers: [{ edge: [-2, -2], blur: 0.6, color: '#ffe2a0', a: 0.95 }] });
        P.form(g, P.ell(1118, 372, 20.5, 22), { fill: '#ffe9b0', grain: 0, layers: [{ edge: [3, 4], blur: 2, color: '#f2b45c', a: 0.8 }, { mass: P.ell(1117, 371, 13, 14), blur: 4, color: '#fffdf2' }] });

        // ·· the apron: a sloping plate with its steps, under the drum
        solid(g, [[1062, 500, 1], [1090, 512], [1142, 512], [1176, 498, 1], [1186, 524, 1], [1052, 524, 1]], '#112c40', { core: 0.5, dark: 0.5 });
        for (const x of [1068, 1168]) rod(g, [[x, 523], [x + (x < 1118 ? 2 : -2), 494]], 3.6); // lamp irons
        ledge(g, 'apron', [1056, 519], [1184, 518], 11, 4);

        // ·· the buffer beam: the one red
        solid(g, [[1034, 520, 1], [1118, 517], [1200, 518, 1], [1201, 552, 1], [1118, 555], [1035, 553, 1]], '#6e2a33', {
            coreCol: '#a8474a', core: 0.7, coreDir: [-10, -7], dark: 0.55, darkDir: [12, 10], last: [
                { mass: [[1030, 540, 1], [1206, 538, 1], [1206, 560, 1], [1030, 560, 1]], blur: 5, color: '#2a1626', a: 0.65 },
                { mass: [[1090, 512, 1], [1150, 512, 1], [1160, 536], [1080, 536]], blur: 8, color: '#e09a5a', a: 0.3 },
            ], rimCol: '#d99a96',
        });
        for (let i = 0; i < 13; i++) { rivet(g, 1042 + i * 12.6, 525, 1.2, 0.7); }
        P.form(g, [[1086, 527, 1], [1150, 526, 1], [1151, 537, 1], [1087, 538, 1]], { fill: '#1c2c38', layers: [{ edge: [-1.1, -1.1], blur: 0.3, color: '#e6b974', a: 0.8 }, { edge: [1, 1], blur: 0.3, color: '#8a6a42', a: 0.8 }] }); // the draw-gear plate, hook and chain
        rod(g, [[1119, 538], [1119, 552], [1126, 560], [1133, 552]], 5.5, '#0c1f2e'); rod(g, [[1112, 548], [1107, 562], [1113, 574], [1120, 562], [1117, 549]], 3.4, '#0e2434');
        for (const [x, y, s] of [[1058, 537, 1], [1181, 535, 0.96]]) { // buffers: a stock, a big plate
            solid(g, [[x - 2, y - 11 * s, 1], [x + 17 * s, y - 9 * s, 1], [x + 17 * s, y + 9 * s, 1], [x - 2, y + 11 * s, 1]], '#0d2434', { core: 0 });
            solid(g, P.ell(x - 3, y, 17 * s, 19.5 * s, 0, 12), '#1c4660', { core: 0.8, coreDir: [-7, -5], dark: 0.7, darkDir: [7, 8] }); P.form(g, P.ell(x - 5, y - 3, 6 * s, 6 * s), { fill: '#3b7ea4', soft: 2.5, grain: 0 });
            ledge(g, 'buf' + x, [x - 15 * s, y - 13 * s], [x + 10 * s, y - 16 * s], 6, 2);
        }
        icicles(g, 'beam', [1078, 553], [1160, 554], 9, 20, 2.4);
        for (const x of [1040, 1192]) { rod(g, [[x, 552], [x, 582]], 3.4); solid(g, [[x - 9, 578, 1], [x + 9, 578, 1], [x + 9, 583, 1], [x - 9, 583, 1]], '#0f2839', { core: 0 }); }
    }

    const Train = {
        draw(g) { cached(g, 'body', 1000, 180, 560, 420, (c) => { P.form(c, [[1236, 470, 1], [1300, 488, 1], [1506, 536, 1], [1508, 562, 1], [1236, 562, 1]], { fill: (k) => { const G = k.createLinearGradient(1236, 0, 1510, 0); G.addColorStop(0, '#081624'); G.addColorStop(0.4, '#0e2a40'); G.addColorStop(1, '#1f5578'); return G; } }); for (let i = 2; i >= 0; i--) carriage(c, CARS[i], i); engine(c); }).draw(g); },
        // the light it throws, over everything that stands behind the viewer's snow: 'screen'
        light(g, k = 1) {
            const X = 1118, Y = 372, sh = Motion.sprite('train2:shafts', { x: 0, y: 200, w: 1600, h: 700 }, 0.5, (c) => {
                const r = Motion.rng('shafts'), A = [];
                // the trunks cut the lamp's cone into blades: (from, to, strength), in turns of the clock
                for (let a = 1.72; a < 3.28;) { const w = 0.035 + 0.1 * r() ** 1.5, gap = 0.02 + 0.07 * r(); A.push([a, a + w, 0.35 + 0.65 * r()]); a += w + gap; }
                for (const [a, b, s] of A) for (const [grow, bl, al] of [[0.02, 9, 0.45], [0, 3, 0.55]]) {
                    const R = 1150, G = c.createRadialGradient(X, Y, 20, X, Y, R), q = (v) => Math.round(255 * v * s * al).toString(16).padStart(2, '0');
                    G.addColorStop(0, '#ffe7ac' + q(0.6)); G.addColorStop(0.1, '#f7dca4' + q(0.42)); G.addColorStop(0.3, '#c9d2b8' + q(0.24)); G.addColorStop(0.62, '#8fc0c8' + q(0.1)); G.addColorStop(1, '#6fb0cc00');
                    c.save(); c.filter = `blur(${bl}px)`; c.fillStyle = G; c.beginPath(); c.moveTo(X + 6 * Math.cos(a), Y + 6 * Math.sin(a)); c.lineTo(X + R * Math.cos(a - grow), Y + R * Math.sin(a - grow)); c.lineTo(X + R * Math.cos(b + grow), Y + R * Math.sin(b + grow)); c.closePath(); c.fill(); c.restore();
                }
            });
            const glow = Motion.sprite('train2:glow', { x: 680, y: 0, w: 920, h: 820 }, 0.5, (c) => {
                const G = (x, y, r, col, a) => P.glow(c, x, y, r, col, a, 1, 'source-over');
                G(X, Y, 430, '#6fb0c4', 0.34); G(X, Y, 180, '#e9cf96', 0.42); G(X, Y, 66, '#fff0c4', 0.95);
                CARS.forEach((q, i) => carWindows(q).forEach((w, j) => { if (j % 2 === 0 && !(i === 2 && j > 2) && !(w.x0 > 1392 && w.x0 < 1478)) G((w.x0 + w.x1) / 2 + 6, (w.t0 + w.b0) / 2 + 4, 58 * w.f0 + 10, '#f2a450', 0.3 - 0.05 * i); }));
                G(1262, 398, 46, '#f0964a', 0.35); G(1229, 362, 34, '#ffc878', 0.4);
            });
            g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = Math.min(1, 0.8 * k); sh.draw(g); g.globalAlpha = Math.min(1, 0.92 * k); glow.draw(g); g.restore();
        },
        // paint it BEFORE draw(): the plume leaves the chimney's mouth and leans left in the wind
        steam(g, t) {
            const puff = (v) => cached(g, 'puff' + v, -110, -90, 220, 180, (c) => {
                const r = Motion.rng('puff' + v), n = 9, out = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2, q = 52 + 16 * r(); return [Math.cos(a) * q * 1.15, Math.sin(a) * q * 0.8]; });
                P.form(c, out, { fill: '#5f9fc4', soft: 8, grain: 0.2, box: [-108, -88, 108, 88], layers: [
                    { edge: [-8, 22], blur: 17, color: '#205c88', a: 0.7, spray: 0.3 },
                    { edge: [12, -14], blur: 14, color: '#a9d6e6', a: 0.7, spray: 0.3 },
                    { mass: [[-20, 20], [6, 2], [34, 8], [20, 26]], blur: 8, color: '#2a6b97', a: 0.6 }] });
            });
            const N = 22, T = 20;
            const L = Array.from({ length: N }, (_, i) => ({ i, u: (((i / N + t / T) % 1) + 1) % 1 })).sort((a, b) => b.u - a.u);
            for (const { i, u } of L) {
                const s = Motion.rng('steam' + i), q = 0.3 + 1.35 * u ** 0.75, w = (s() - 0.5) * 74 * u, x = 1116 - 650 * u ** 1.3 - 8 * u, y = 206 - 34 * Math.min(1, u * 9) - 165 * u ** 0.85 + w + 8 * Math.sin(t * 0.7 + i) * u;
                const a = Math.min(1, u * 16) * (1 - u) ** 1.25 * 0.92; if (a <= 0.01) continue;
                g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate((s() - 0.5) * 0.7 + u * 0.25); g.scale(q * 1.12, q * 0.86); puff(i % 4).draw(g); g.restore();
            }
        },
    };

    // --- the keeper's lamp: (0, 0) is the top of the wire, 86 × 175 ------------------------------
    const TIN = '#33211d', GOLD = '#ffd083';
    const tin = (g, pts, o = {}) => P.form(g, pts, { fill: o.fill ?? TIN, grain: 0.25, layers: [
        { grad: o.warm ?? [0, 60, 0, 90, [[0, '#8a4a2000'], [1, '#a5582a']]], a: o.wa ?? 0.8 },
        { edge: [7, 3], blur: 4, color: '#140d12', a: 0.75 }, { edge: [-5, -2], blur: 3, color: '#7a5238', a: 0.6 }, ...(o.more ?? []),
        { edge: o.rim ?? [-1.1, -0.9], blur: 0.25, color: GOLD, a: 0.95 }] });
    const Lamp = {
        draw(g, k = 1) {
            const S = (key, fn) => cached(g, 'lamp' + key, -60, -8, 120, 200, fn);
            S('back', (c) => {
                // the side tubes behind the glass
                for (const s of [-1, 1]) rod(c, [[s * 26, 88], [s * 39, 94], [s * 41.5, 120], [s * 40, 146], [s * 31, 156]], 6, '#2a1a17', GOLD, s < 0 ? 0.55 : 0.9);
                // the glass: cream at the heart, amber to the rim
                P.form(c, [[-20, 90, 1], [-31, 108], [-32, 126], [-25, 154, 1], [27, 153, 1], [33, 125], [31, 107], [21, 89, 1]], { fill: '#f7a03c', grain: 0.12, layers: [
                    { edge: [-9, 0], blur: 6, color: '#c45a1c', a: 0.8 }, { edge: [10, 0], blur: 6, color: '#c45a1c', a: 0.85 }, { edge: [0, -9], blur: 6, color: '#a8461a', a: 0.6 },
                    { mass: P.ell(0, 122, 21, 24), blur: 8, color: '#ffd987' }, { mass: P.ell(0, 126, 13, 18), blur: 6, color: '#fff3cc' },
                    { mass: [[-25, 104], [-20, 97], [-18, 112], [-21, 134], [-26, 128]], blur: 1.1, color: '#fff4d6', a: 0.75 }, // a window of light on its side
                    { edge: [-0.9, 0], blur: 0.25, color: '#ffe9b8', a: 0.9 }, { edge: [0.9, 0], blur: 0.25, color: '#ffe9b8', a: 0.7 }] });
            }).draw(g);
            // the flame breathes with k
            const fl = S('flame', (c) => { P.form(c, [[0, 99, 1], [7, 114], [9.5, 128], [6, 139], [-1, 143], [-8, 138], [-9.5, 127], [-5, 114]], { fill: '#ffc24a', grain: 0, layers: [{ mass: [[0, 107], [5, 121], [5.5, 132], [0, 138], [-5.5, 132], [-4.5, 120]], blur: 1.4, color: '#fffbe8' }, { mass: P.ell(0, 141, 6, 4), blur: 1.8, color: '#7f8fc0', a: 0.75 }, { edge: [1.4, 0], blur: 0.8, color: '#f08a30', a: 0.6 }] }); });
            g.save(); g.translate(0, 143); g.transform(1, 0, (k - 1) * 0.5, 0.55 + 0.45 * k, 0, 0); g.translate(0, -143); fl.draw(g); g.restore();
            S('front', (c) => {
                P.form(c, [[-7, 146, 1], [-5, 138, 1], [5, 138, 1], [7, 146, 1]], { fill: '#5a3319', grain: 0, layers: [{ edge: [0, -1], blur: 0.2, color: '#ffe0a0', a: 0.9 }] }); // the burner
                // guards: two bowed wires and a ring
                const wire = (pts, w = 1.9) => { rod(c, pts, w, '#3a2018', '#ffdf9c', 0.9); };
                wire([[-14, 89], [-21, 108], [-21, 128], [-15, 149]]); wire([[13, 89], [20, 108], [21, 128], [16, 149]]); wire([[-33, 117], [-18, 121.5], [2, 122.5], [20, 121], [34, 116]], 2.1);
                // the tank: squat, dented on the right
                tin(c, [[-30, 149, 1], [-37, 155], [-39, 170, 1], [-24, 175], [2, 176.5], [27, 174.5], [38, 169, 1], [37, 161], [32, 154], [29, 147, 1], [0, 151]], { warm: [0, 146, 0, 170, [[0, '#e08a3c'], [0.35, '#8a4a20'], [1, '#8a4a2000']]], more: [{ mass: [[-40, 164, 1], [40, 163, 1], [40, 165.4, 1], [-40, 166.4, 1]], color: '#150d10', a: 0.6 }] });
                tin(c, P.ell(24, 158, 6, 4.6), { wa: 0.3 }); rod(c, [[-37, 158], [-45, 157]], 2.6, '#2a1a17', GOLD, 0.9); P.dot(c, -45.5, 157, 2.6, 3.8, 0, '#8a5a32'); // filler cap, wick wheel
                // the cap: a tall crooked cone over a pierced collar, its own little chimney
                tin(c, [[-24, 92, 1], [-25, 84, 1], [24, 83, 1], [23, 91, 1], [0, 94]], { warm: [0, 82, 0, 94, [[0, '#8a4a20'], [1, '#f0a04a']]], wa: 0.95, more: [{ paint: (q) => { q.fillStyle = '#ffd98c'; for (let i = 0; i < 7; i++) P.dot(q, -18 + i * 6, 87.6 + Math.abs(i - 3) * -0.2, 1.7, 1.9); } }] });
                tin(c, [[-40, 86, 1], [-31, 78], [-17, 66], [-11, 56, 1], [13, 55, 1], [18, 65], [31, 76], [41, 84, 1], [22, 87], [-20, 89]], { warm: [0, 70, 0, 89, [[0, '#8a4a2000'], [1, '#c26c30']]], wa: 0.8 });
                P.line(c, [[-3, 57], [-7, 70], [-13, 86]], 1.2, '#140d12', 0.55); P.line(c, [[10, 58], [15, 71], [24, 84]], 1.2, '#140d12', 0.45);
                tin(c, [[-10, 57, 1], [-9, 45, 1], [11, 43, 1], [12, 56, 1], [1, 58]], { wa: 0, more: [{ paint: (q) => { q.fillStyle = '#e8963f'; for (const x of [-5, 1, 7]) q.fillRect(x - 1, 47.5, 2, 5.5); } }] });
                tin(c, [[-15, 46, 1], [-10, 39], [1, 35], [12, 37], [17, 44, 1], [1, 47.5]], { wa: 0 });
                // the bail: a wire somebody has bent back into shape more than once, ears on the cap
                rod(c, [[-34, 80], [-37, 66], [-33, 42], [-20, 14], [-7, 2], [0, 0], [8, 2], [22, 15], [33, 40], [38, 64], [35, 78]], 2.6, '#2a1a17', '#ffcf86', 0.9);
                for (const s of [-1, 1]) { P.dot(c, s * 34.5, 80, 3.4, 3.8, 0, '#22161a'); P.dot(c, s * 34.5 - 0.8, 79.2, 1.4, 1.6, 0, GOLD); }
snow(c, [[-33, 77], [-24, 69], [-16, 62], [-14, 66], [-19, 72], [-25, 76], [-30, 80]], { fill: '#d9b48a', last: [{ edge: [2, 3], blur: 2, color: '#a56a3a', a: 0.8 }] });
            }).draw(g);
            P.glow(g, 0, 122, 46, '#ffe6a6', 0.55 * k);
        },
        light(g, k = 1) {
            const h = Motion.sprite('train2:lamplight', { x: -640, y: -520, w: 1280, h: 1280 }, 0.4, (c) => { for (const [r, col, a] of [[640, '#9a5a30', 0.34], [270, '#e08a3c', 0.5], [110, '#ffd48a', 0.6]]) P.glow(c, 0, 120, r, col, a, 1, 'source-over'); });
            g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= Math.min(1, 0.92 * k); h.draw(g); g.restore();
        },
    };

    // --- the barrier of the crossing: quiet, in night values ----------------------------------------
    const Barrier = {
        draw(g, o = {}) { // o.ground: the snow's colour at its foot
            cached(g, 'barrier' + (o.ground ?? ''), -20, -20, 400, 880, (c) => {
                const A = [256, 772], B = [-14, -60], L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], n = [-d[1], d[0]];
                // along the pole, across it (positive: its upper side, where the snow lies)
                const Q = (u, v) => [A[0] + d[0] * u - n[0] * -v * 1, A[1] + d[1] * u - n[1] * -v * 1], wd = (u) => 13 - 6 * u / L;
                const dark = (pts, fill, o = {}) => P.form(c, pts, { fill, grain: 0.18, layers: [{ edge: [8, 4], blur: 5, color: '#06121e', a: 0.6 }, ...(o.more ?? []), { edge: [-4, -3], blur: 3, color: '#28618a', a: o.core ?? 0.5, spray: 0.4 }, { edge: [-1.2, -1], blur: 0.3, color: '#4f93bb', a: o.rim ?? 0.7 }] });
                // the post: two baulks and a cast bracket
                dark([[204, 812, 1], [207, 676, 1], [222, 668, 1], [226, 812, 1]], '#0b2235'); dark([[226, 806, 1], [228, 672, 1], [246, 677, 1], [250, 806, 1]], '#0e2a40');
                for (const [y, w] of [[700, 0], [752, 1]]) { dark([[201, y, 1], [250, y - 2, 1], [251, y + 9, 1], [201, y + 11, 1]], '#12304a', { core: 0.3 }); rivet(c, 212, y + 5, 2, 0.6); rivet(c, 240, y + 4, 2, 0.6); }
                P.line(c, [[214, 720], [215, 738], [213, 750]], 1.4, '#06121e', 0.6); P.line(c, [[238, 770], [237, 785], [239, 800]], 1.4, '#06121e', 0.6);
                // the pole
                const half = (u, s) => Q(u, wd(u) * s), out = [[...half(-4, -1), 1], [...half(L * 0.3, -1.02)], [...half(L * 0.62, -0.96)], [...half(L, -1), 1], [...half(L, 1), 1], [...half(L * 0.62, 1.04)], [...half(L * 0.3, 0.98)], [...half(-4, 1), 1]];
                const r = Motion.rng('barrier');
                P.form(c, out, { fill: '#2f6289', grain: 0.24, box: [-60, -100, 300, 830], layers: [
                    { paint: (k) => { k.fillStyle = '#3a2034'; for (let i = 0, u = 46; u < L; i++, u += 104) { const s = 8 + 3 * r(); k.beginPath(); [[u, -1.4, s], [u + 54, -1.4, s], [u + 54, 1.4, -s], [u, 1.4, -s]].forEach(([a, b, e], j) => { const p = Q(a + e, wd(a) * b); j ? k.lineTo(...p) : k.moveTo(...p); }); k.fill(); } } },
                    { paint: (k) => { for (let i = 0; i < 46; i++) { const u = r() * L, v = (r() * 2 - 1) * wd(u) * 0.8, l = 6 + 22 * r(); P.line(k, [Q(u, v), Q(u + l * 0.5, v + 0.8), Q(u + l, v)], 0.8 + r(), r() < 0.6 ? '#0c2033' : '#5f9dc2', 0.35); } } },
                    { edge: [-n[0] * -12, -n[1] * -12], blur: 5, color: '#071624', a: 0.75 },
                    { edge: [n[0] * -2, n[1] * -2], blur: 0.5, color: '#5fa3c8', a: 0 },
                    { grad: [0, 60, 0, 420, [[0, '#0d2c49'], [1, '#0d2c4900']]], a: 0.55 },
                ] });
                // snow along its upper side, in pieces
                for (const [a, b, h] of [[70, 168, 7], [196, 236, 4], [262, 420, 8], [452, 486, 4], [520, 690, 6], [720, 800, 5]]) {
                    const m = Math.max(3, Math.round((b - a) / 20)), T = [], W = []; for (let i = 0; i <= m; i++) { const u = a + (b - a) * i / m, e = Math.sin(Math.PI * i / m) ** 0.5; T.push(Q(u, wd(u) * 0.95 + h * e * (0.75 + 0.5 * r()))); W.push(Q(u, wd(u) * (0.8 - 0.55 * e * r()))); }
                    P.form(c, [...T, ...W.reverse()], { fill: '#3a80ad', grain: 0.24, layers: [{ edge: [-3, 4], blur: 2, color: '#1b5580', a: 0.8, spray: 0.5 }, { edge: [2, -2], blur: 0.8, color: '#7fbfdf', a: 0.7, spray: 0.4 }] });
                }
                // the counterweight, the pivot, the winch and its slack chain
                const W = [[...Q(-46, 21), 1], [...Q(6, 23), 1], [...Q(8, -22), 1], [...Q(-44, -24), 1]]; dark(W, '#0a1f31', { core: 0.6 }); for (const [u, v] of [[-34, 13], [-4, 14], [-4, -14], [-34, -15]]) rivet(c, ...Q(u, v), 2.1, 0.6);
                dark(P.ell(228, 694, 15, 16), '#103049', { core: 0.7 }); dark(P.ell(228, 694, 6, 6.5), '#0a1d2d', { core: 0.2 }); rivet(c, 228, 694, 2.4, 0.8);
                P.form(c, [[196, 678], [202, 664], [220, 655], [240, 658], [252, 670], [254, 681], [244, 678], [236, 684], [224, 677], [212, 682], [204, 678]], { fill: '#3a80ad', grain: 0.24, layers: [{ edge: [2, 8], blur: 4, color: '#1a527c', a: 0.85, spray: 0.5 }, { edge: [-2, -3], blur: 1.4, color: '#8ecae5', a: 0.8, spray: 0.4 }] });
                // the drift that has climbed the post
{ const M = document.createElement('canvas'), k = c.getTransform().a; M.width = c.canvas.width; M.height = c.canvas.height; const m = M.getContext('2d'); m.setTransform(c.getTransform());
                    const D = [[120, 850, 1], [158, 822], [190, 803], [212, 790], [234, 785], [260, 778], [282, 787], [306, 806], [352, 850, 1]];
                    c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(P.shape(D)); c.restore(); // nothing shows through where the drift melts
                    P.form(m, D, { fill: o.ground ?? '#1f5f8e', grain: 0.24, layers: [{ edge: [-4, -9], blur: 6, color: '#4c9cc8', a: 0.7, spray: 0.6 }, { edge: [12, 2], blur: 9, color: '#154468', a: 0.6, spray: 0.4 }] });
                    m.globalCompositeOperation = 'destination-out'; const G = m.createLinearGradient(0, 806, 0, 836); G.addColorStop(0, '#0000'); G.addColorStop(1, '#000'); m.fillStyle = G; m.fillRect(80, 700, 320, 200); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(M, 0, 0); c.restore(); }
            }).draw(g);
        },
    };
    Train.parts = { solid, snow, ledge, icicles, rod, carriage, carWindows, CARS };     // for the other sets: the same iron, the same snow
    Object.assign(root, { Train, Lamp, Barrier });
})(window);
