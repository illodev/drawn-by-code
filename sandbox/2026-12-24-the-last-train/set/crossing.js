// The level crossing: the hut, the barrier, the rails and the wood round them. Everything of this place is here,
// empty of people. Units are the film's (1600 × 900); t is always the FILM's second.
//   Crossing.A1(g, t, env, o)   0–4.5     wide, blizzard, a slow push towards the lit window
//   Crossing.B1(g, t, env, o)   12–15.75  along the line, tracking with her from left to right
//   Crossing.E1(g, t, env, o)   57.75–63  close and calm: the crank, the barrier coming down, the village going home
//   Crossing.E3(g, t, env, o)   69–75     the last image, from far and above, under the title
//   o.people(g, plane)   draws the cast inside the camera, at its depth: E1 'path' (behind the barrier), 'mid' (in front of it, behind
//                        the lamp on the post) and 'front'; B1 'walk' (g is in the ground's own x: screen x + B1.cam(t)); E3 'mid'
//   o.avoid              handed to Film.snow: where no flake may cross (a face)      o.lamp   B1: [x, y] of her lamp's flame on the screen,
//                        o.k how strong it burns; E3: a painter for the lamp on the post
//   o.window(g), o.dim   A1: what stands between the lamp and the glass, in the hut's units; how much light is left on the snow
//   o.lights, o.cam      E1: another painter for the last lights (back plane); the push by hand (1 …)
//   o.down               E1: the barrier by hand, 0 up … 1 down (else Crossing.e1Down(t): 59.25 → 60.75)
//
//          horizon  where feet stand (y)                       1.75 m is            lamps (the flame)
//   A1     520      650 at the hut's door, 672 by the post     150 / 163            window (481, 549), signal (1117, 359)
//   B1     478      778 all along; she is at x 640              520                  hers: (x + 118, 545) unless o.lamp
//   E1     500      812 for x 250 … 720                        560                  on the post (760, 312); the signal's is above the frame
//   E3     440      644 by the post, 654 at the hut's door     72 / 60              village windows, train (1236, 449), signal (1076, 466)
//   E1's push is E1.cam(t), 1 → 1.35 about (39, 676), less for what is far and more for what is near; o.people rides with its plane.
//
//   Calm (keep it so): A1 the air right of the hut, x 620 … 820; B1 x 420 … 900, y 260 … 640; E1 x 300 … 720, y 250 … 800;
//   E3 x 290 … 1310, y 90 … 340, for the title.
//   E1: the crank turns about (728, 540), radius 80, three turns; its grip now: Crossing.crankAt(down) → [x, y] in the
//   barrier's own units (×3.2 from (770, 815)). Its village goes off to the left: Crossing.lights(g, t, env).
//
// Pieces for other shots, each with its foot at (0, 0): hut (1.75 m = 125 units), barrier, signal, pole (1 m = 100 units).
(function (root) {
    // a layer that paints many strokes is blurred once, whole: a canvas filter would blur every stroke apart (a hundred times slower)
    const soft = (blur, fn) => (k) => {
        const m = k.getTransform(), w = k.canvas.width, h = k.canvas.height, c = PaintedLight.scratch('strokes', w, h); c.setTransform(m); fn(c);
        k.save(); k.setTransform(1, 0, 0, 1, 0, 0); k.filter = `blur(${blur * Math.sqrt(Math.abs(m.a * m.d - m.b * m.c))}px)`; k.drawImage(c.canvas, 0, 0, w, h, 0, 0, w, h); k.restore();
    };
    const P = { ...PaintedLight, form: (g, pts, o = {}) => PaintedLight.form(g, pts, o.layers ? { ...o, layers: o.layers.map((l) => (l && l.paint && l.blur ? { ...l, blur: 0, paint: soft(l.blur, l.paint) } : l)) } : o) };
    const { trunk, fir, fringe, stubble } = Wood.parts, { icicles } = Train.parts, TAU = Math.PI * 2;
    const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];
    const at = (g, x, y, s, fn, rot = 0) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); g.scale(s, Math.abs(s)); fn(g); g.restore(); };
    const over = (g, pts, layers) => P.form(g, pts, { fill: '#00000000', grain: 0, layers });
    const poly = (c, pts, col) => { if (col) c.fillStyle = col; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); c.fill(); };
    // painted once at a resolution that moves in steps, so that a slow push does not repaint it every frame
    const steps = (g) => { const m = g.getTransform(); return 1.3 ** Math.ceil(Math.log(Math.max(0.2, Math.hypot(m.a, m.b)) - 1e-6) / Math.log(1.3)); };
    const once = (g, key, b, fn) => Motion.sprite('crossing:' + key, { x: b[0], y: b[1], w: b[2] - b[0], h: b[3] - b[1] }, steps(g), fn).draw(g);

    // --- small matter -------------------------------------------------------------------------------
    // iron or wood seen as a stroke: a dark side, a flat tone, a thin lit side at `s`
    function tube(g, pts, w, col, lit, o = {}) {
        const s = o.side ?? 1, path = new Path2D(); P.trace(path, pts, false, o.ten);
        g.save(); g.lineCap = o.cap ?? 'butt'; g.lineJoin = 'round'; g.strokeStyle = col; g.lineWidth = w; g.stroke(path);
        if (lit) { g.strokeStyle = lit; g.globalAlpha *= o.a ?? 0.8; g.lineWidth = w * (o.lw ?? 0.2); g.translate(s * w * 0.36, o.dy ?? 0); g.stroke(path); }
        g.restore();
    }
    const wood = (g, pts, col, o = {}) => { const s = o.side ?? 1, w = o.w ?? 10; P.form(g, pts, { fill: col, grain: 0.2, box: o.box, layers: [
        { edge: [-s * w * 0.3, 0], blur: w * 0.18, color: '#071624', a: o.dark ?? 0.6 }, ...(o.more ?? []),
        o.lit !== 0 && { edge: [s * w * 0.16, 0], blur: w * 0.07, color: o.litC ?? '#6fb4d6', a: o.lit ?? 0.75, spray: 0.5 }] }); };
    // snow lying: `t` its tones [body, belly, light, rim], light from `s`
    const COOL = ['#3f8fbc', '#1c5682', '#8ecae5', '#d6eef6'], DUSK = ['#2f78a8', '#17496f', '#6cb1d2', '#b4dcea'], DARK = ['#1d5380', '#0f3355', '#4d93ba', '#86bfd8'];
    const cap = (g, pts, o = {}) => { const t = o.t ?? COOL, k = o.k ?? 1, s = o.side ?? 1; P.form(g, pts, { fill: t[0], grain: 0.22, dot: o.dot ?? 0.8, layers: [
        { edge: [-s * 1.5 * k, 5 * k], blur: 2.6 * k, color: t[1], a: 0.85, spray: 0.45 }, ...(o.more ?? []),
        { edge: [s * 2.2 * k, -3.4 * k], blur: 1.5 * k, color: t[2], a: 0.8, spray: 0.5 }, { edge: [s * 0.8 * k, -1.1 * k], blur: 0.3 * k, color: t[3], a: 0.65 }] }); };
    // a ledge of snow on the line a → b
    function sill(g, seed, a, b, th, o = {}) {
        const r = Motion.rng('sill' + seed), n = Math.max(3, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (o.step ?? th * 1.6))), T = [], B = [];
        for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), e = Math.sin(Math.PI * lerp(0.04, 0.96, u)) ** 0.45; T.push([x, y - th * e * (0.7 + 0.5 * r())]); B.push([x, y + th * (r() < 0.4 ? 0.45 : 0.08) * r()]); }
        cap(g, [[a[0] - th * 0.3, a[1]], ...T, [b[0] + th * 0.3, b[1]], ...B.reverse()], { k: th / 8, ...o });
    }
    // painted apart, its bottom and ends dissolved: a drift that lies on snow with no edge
    function melt(g, [x0, y0, x1, y1], draw, o = {}) {
        const m = g.getTransform(), B = [x0 - 60, y0 - 90, x1 - x0 + 120, y1 - y0 + 180], C = [[B[0], B[1]], [B[0] + B[2], B[1]], [B[0], B[1] + B[3]], [B[0] + B[2], B[1] + B[3]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
        const ox = Math.max(0, Math.floor(Math.min(...C.map((p) => p[0])))), oy = Math.max(0, Math.floor(Math.min(...C.map((p) => p[1])))), cw = Math.min(g.canvas.width, Math.ceil(Math.max(...C.map((p) => p[0])))) - ox, ch = Math.min(g.canvas.height, Math.ceil(Math.max(...C.map((p) => p[1])))) - oy;
        if (cw <= 0 || ch <= 0) return; const c = P.scratch('melt2', cw, ch); c.setTransform(m.a, m.b, m.c, m.d, m.e - ox, m.f - oy); draw(c);
        c.globalCompositeOperation = 'destination-in';
        let G = c.createLinearGradient(0, y0, 0, y1); for (const [t, a] of [[0, 1], [0.3, 1], [0.65, 0.5], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B);
        if (o.ends !== 0) { G = c.createLinearGradient(x0, 0, x1, 0); for (const [t, a] of [[0, 0], [0.16, 0.8], [0.28, 1], [0.72, 1], [0.84, 0.8], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B); }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0, cw, ch, ox, oy, cw, ch); g.restore();
    }
    // (`cut`: what stands in it is cut off along its crest first, or it would show through where it melts;
    // it rubs out everything under it, so only inside a sprite of its own, never on a plate)
    const drift = (g, pts, t = COOL, o = {}) => { if (o.cut) { const n = pts.length, a = pts[0], b = pts[n - 1 - (o.cut - 1)]; g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.translate(0, o.sink ?? 5); g.fill(P.shape([[a[0], a[1] + 200, 1], [a[0], a[1], 1], ...pts.slice(1, n - o.cut), [b[0], b[1], 1], [b[0], b[1] + 200, 1]])); g.restore(); } const X = pts.map((p) => p[0]), Y = pts.map((p) => p[1]), k = o.k ?? 1, s = o.side ?? 1; melt(g, [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)], (c) => P.form(c, pts, { fill: o.fill ?? t[0], grain: 0.24, dot: 0.85, layers: [
        { edge: [-s * 14 * k, 2 * k], blur: 9 * k, color: t[1], a: 0.6, spray: 0.5 }, { edge: [s * 5 * k, -8 * k], blur: 5 * k, color: t[2], a: o.a ?? 0.75, spray: 0.7, dot: 1.1 }] })); };

    // --- the hut ------------------------------------------------------------------------------------
    // (0, 0) is the snow under the middle of its front; 1.75 m = 125 units. The window's middle: WIN.
    // Everything in it leans to the left, and the snow on it weighs more than it does.
    const WIN = [-16, -86], PIPE = [106, -392];
    const GLASS = [[-49, -112, 1], [-44, -119], [14, -121, 1], [18, -56, 1], [-44, -52, 1]];
    function boards(c, [tl, tr, br, bl], n, seed, tones, o = {}) {
        const r = Motion.rng(seed), Q = (u, v) => { const a = [lerp(tl[0], tr[0], u), lerp(tl[1], tr[1], u)], b = [lerp(bl[0], br[0], u), lerp(bl[1], br[1], u)]; return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)]; };
        const E = Array.from({ length: n + 1 }, (_, i) => clamp((i + (i && i < n ? (r() - 0.5) * 0.45 : 0)) / n));
        for (let i = 0; i < n; i++) {
            const a = E[i], b = E[i + 1], w = b - a, tone = tones[Math.floor(r() * tones.length)], e0 = (r() - 0.5) * 0.012, e1 = (r() - 0.5) * 0.012;
            poly(c, [Q(a + e0, 0), Q(b, 0), Q(b, 1), Q(a - e0, 1)], tone);
            for (let j = 0; j < 4; j++) { const u = a + w * (0.15 + 0.7 * r()), v = r() * 0.7, l = 0.12 + 0.3 * r(); P.line(c, [Q(u, v), Q(u + (r() - 0.5) * w * 0.2, v + l * 0.5), Q(u, v + l)], 0.7 + 0.7 * r(), r() < 0.6 ? '#081826' : (o.vein ?? '#2f6488'), 0.4); }
            if (r() < 0.35 && n > 5) { const k = Q(a + w * 0.5, 0.15 + 0.7 * r()); P.dot(c, k[0], k[1], Math.min(3, w * 26), Math.min(4.6, w * 40), 0.1, '#0a1b2b'); }
            P.line(c, [Q(b, 0), Q(b + e1, 0.5), Q(b, 1)], 1.9, '#06131f', 0.9, 0.5, 0.7); P.line(c, [Q(b, 0.02), Q(b + e1, 0.5), Q(b, 0.96)].map((p) => [p[0] + 1.6, p[1]]), 0.7, o.edge ?? '#3f7ea4', 0.55, 0.4, 0.2);
        }
    }
    function hut(g, o = {}) {
        const lit = o.lit ?? 1, t = o.snow ?? COOL, gr = o.ground;
        once(g, ['hut', lit ? 1 : 0, t[0], gr, o.log].join(), [-210, -430, 260, 60], (c) => {
            const FR = [[-92, 10, 1], [-112, -158, 1], [-14, -240, 1], [84, -150, 1], [70, 12, 1]], SD = [[68, 12, 1], [82, -152, 1], [168, -146, 1], [154, -10, 1]];
            // the side wall, turned to the cool light: the door she goes out by
            P.form(c, SD, { fill: '#1a4260', grain: 0.2, layers: [
                { paint: (k) => boards(k, [[82, -156], [170, -150], [155, -8], [68, 14]], 9, 'side', ['#1a4260', '#1e4a6a', '#163a56', '#1b4664'], { edge: '#5b9fc4' }) },
                { grad: [0, -152, 0, -96, [[0, '#050f1a'], [0.35, '#050f1acc'], [1, '#050f1a00']]] }, { edge: [-14, 0], blur: 9, color: '#0a1e30', a: 0.7 }, { edge: [3, 0], blur: 1.4, color: '#7fbfdf', a: 0.5, spray: 0.5 },
                { grad: [0, -40, 0, 10, [[0, '#3f8fbc00'], [1, '#3f8fbc']]], a: 0.45, spray: 0.8 }] });
            const DR = [[90, 6, 1], [101, -116, 1], [142, -115, 1], [133, -6, 1]];
            P.form(c, [[84, 8, 1], [96, -123, 1], [148, -121, 1], [138, -5, 1]], { fill: '#0a1d2e', grain: 0.1, layers: [{ edge: [2, -1.5], blur: 0.6, color: '#5b9fc4', a: 0.7 }] });
            P.form(c, DR, { fill: '#235273', grain: 0.2, layers: [{ paint: (k) => boards(k, [[101, -118], [143, -117], [134, -4], [90, 8]], 4, 'door', ['#235273', '#1d4865', '#28597b'], { edge: '#6fb0d2' }) },
                { mass: [[92, -34, 1], [140, -33, 1], [139, -26, 1], [91, -26, 1]], color: '#163c58', a: 0.95 }, { mass: [[98, -96, 1], [144, -95, 1], [143, -88, 1], [97, -88, 1]], color: '#163c58', a: 0.95 },
                { edge: [3, 5], blur: 2, color: '#061320', a: 0.75 }] });
            for (const y of [-92, -30]) { P.line(c, [[96, y], [112, y + 0.5], [126, y + 1]], 3.6, '#081724', 1, 0.1, 0.5); for (const x of [100, 108]) P.dot(c, x, y, 1, 1, 0, '#79b8d6'); }
            P.line(c, [[134, -66], [137, -60], [134, -55]], 2.4, '#06121d', 1, 0.5, 0.6); P.dot(c, 134.6, -67, 1.6, 1.6, 0, '#8ecae5');
            { const H0 = [[119, -81], [121.5, -84.5], [124.5, -82], [124, -78.5], [119.5, -72.5, 1], [115, -78], [115.5, -82.5], [118, -84]]; P.form(c, H0, { fill: lit ? '#ffc56a' : '#0a1d2d', grain: 0 }); if (lit) P.glow(c, 119.5, -79, 15, '#ff9a3c', 0.6); }
            // the front, in its own shadow
            P.form(c, FR, { fill: '#112e46', grain: 0.2, layers: [
                { paint: (k) => boards(k, [[-122, -244], [92, -244], [70, 14], [-92, 12]], 11, 'front', ['#112e46', '#143550', '#0e2840', '#16394f'], { edge: '#3a7698' }) },
                { mass: [[-120, -150, 1], [-14, -240, 1], [92, -142, 1], [80, -118], [40, -166], [-14, -206], [-66, -164], [-104, -122]], blur: 7, color: '#040d17', a: 0.85 },
                { edge: [-16, 0], blur: 10, color: '#0a1d2f', a: 0.7 }, { edge: [2.6, 0], blur: 1, color: '#6fb4d6', a: 0.6, spray: 0.5 },
                lit && { mass: [[-60, -46], [28, -48], [40, -20], [30, 6], [-60, 6], [-74, -20]], blur: 12, color: '#b0602a', a: 0.5, spray: 0.4 },
                { grad: [0, -34, 0, 12, [[0, '#3a86b400'], [1, '#3a86b4']]], a: 0.6, spray: 0.85 }] });
            // a cross-beam, a horseshoe over it, the bell that rings when the line is cleared
            P.form(c, [[-108, -160, 1], [82, -156, 1], [83, -146, 1], [-107, -149, 1]], { fill: '#0b2134', grain: 0.2, layers: [{ edge: [0, 2], blur: 0.8, color: lit ? '#c4783a' : '#3f7ea4', a: 0.7 }] });
            for (const x of [-98, -52, 4, 62]) P.dot(c, x, -153, 1.6, 1.6, 0, '#4a8bb0');
            tube(c, [[-23, -176], [-25, -188], [-18, -196], [-9, -195], [-4, -187], [-7, -175]], 4.2, '#071726', '#5b9fc4', { lw: 0.25 });
            tube(c, [[66, -140], [58, -142], [50, -138]], 2.6, '#071726', '#5b9fc4');
            P.form(c, [[45, -138], [50, -141], [55, -138], [58, -124], [62, -118, 1], [38, -118, 1], [42, -125]], { fill: '#4a3a34', grain: 0.15, layers: [{ edge: [6, 0], blur: 2, color: '#141a24', a: 0.8 }, { edge: [-1.6, 0], blur: 0.7, color: lit ? '#e09a52' : '#7f8a8a', a: 0.75 }] }); P.dot(c, 50, -116, 2.4, 2.4, 0, '#1b1a20'); cap(c, [[44, -137], [47, -143], [51, -145], [56, -142], [57, -136], [50, -139]], { t, k: 0.5 });
            // the window's frame, with its sill and shutter hooks
            wood(c, [[-57, -121, 1], [-50, -128, 1], [21, -130, 1], [25, -47, 1], [-52, -43, 1]], '#0c2336', { w: 8, dark: 0.3, lit: 0.5 });
            if (!lit) glass(c, 0);
            wood(c, [[-62, -50, 1], [31, -54, 1], [32, -46, 1], [-61, -41, 1]], '#143650', { w: 6, lit: 0 });
            sill(c, 'win' + lit, [-61, -49], [30, -53], 9, { t: lit ? ['#c98a4e', '#6a4a4c', '#ffd79a', '#fff0c8'] : t, step: 11 });
            sill(c, 'lintel', [-54, -126], [22, -130], 6, { t, step: 12 });
            // the birch broom, and the wood for tonight
            tube(c, [[46, -78], [51, -40], [55, -10]], 2.6, '#2a4c62', '#8ecae5'); for (let i = 0; i < 9; i++) P.line(c, [[54.6, -16], [52 + i * 1.4, -4], [46 + i * 2.8, 10]], 1.5, i % 3 ? '#0a1d2d' : '#3f7ea4', 1, 0.3, 0.3); P.line(c, [[51, -15], [55, -13.5], [59, -15.5]], 2, '#0a1d2d');
            if (o.log !== 0) { const r = Motion.rng('logs'); for (const [y, x0, n] of [[-4, -98, 5], [-17, -92, 4], [-29.5, -86, 3], [-41, -80, 1]]) for (let i = 0; i < n; i++) { const x = x0 + i * 13.4 + (r() - 0.5) * 2, q = 6.4 + (r() - 0.5) * 1.3, yy = y + (r() - 0.5) * 2, h = lit && i > 1 ? '#8a5a3c' : '#2c5875';
                P.dot(c, x, yy, q + 0.8, q + 0.8, 0, '#07151f'); P.form(c, P.ell(x, yy, q, q * (0.86 + 0.2 * r()), r(), 8), { fill: h, grain: 0.2, layers: [{ edge: [-2, 1.4], blur: 1.4, color: '#0c2336', a: 0.7 }, { edge: [0.8, -0.8], blur: 0.3, color: lit && i > 1 ? '#ffce8a' : '#8ecae5', a: 0.7 }] }); c.save(); c.strokeStyle = '#0c2336'; c.globalAlpha = 0.55; c.lineWidth = 0.7; c.beginPath(); c.ellipse(x + 0.4, yy, q * 0.5, q * 0.44, 0, 0, TAU); c.moveTo(x, yy); c.lineTo(x + q * 0.8, yy - q * 0.3); c.stroke(); c.restore(); }
                cap(c, [[-106, -8], [-104, -22], [-98, -30], [-92, -44], [-84, -55], [-74, -54], [-66, -42], [-56, -32], [-48, -30], [-46, -24], [-54, -25], [-62, -34], [-70, -38], [-78, -47], [-86, -42], [-92, -30], [-99, -20]], { t, k: 0.8 }); }
            // the edge boards of the roof
            for (const q of [[[-14, -252, 1], [-10, -238, 1], [-126, -138, 1], [-140, -144, 1]], [[-14, -252, 1], [-20, -240, 1], [92, -136, 1], [104, -140, 1]], [[92, -148, 1], [190, -140, 1], [188, -129, 1], [92, -136, 1]]]) P.form(c, q, { fill: '#091b2b', grain: 0.2, layers: [{ edge: [0, 1.8], blur: 0.7, color: lit ? '#8a5a3c' : '#2f6488', a: 0.6 }] });
            // the snow it carries
            const RF = [[-166, -104], [-180, -116], [-184, -138], [-174, -166], [-154, -204], [-128, -248], [-96, -290], [-56, -322], [-14, -334], [26, -326], [62, -322], [104, -318], [148, -290], [186, -244], [210, -194], [219, -158], [212, -134], [198, -124], [189, -136], [172, -130], [154, -142], [136, -135], [117, -146], [103, -137], [92, -146], [72, -164], [50, -190], [22, -219], [-6, -243], [-20, -244], [-46, -222], [-76, -190], [-108, -160], [-126, -140], [-134, -124], [-141, -110], [-150, -118], [-157, -104]];
            P.form(c, RF, { fill: t[0], grain: 0.22, dot: 0.85, layers: [
                { grad: [0, -324, 0, -130, [[0, P.mix(t[0], t[2], 0.5)], [0.45, t[0]], [1, P.mix(t[0], t[1], 0.5)]]] },
                // its thickness, seen from the front: a wall of old snow in the shade, in layers
                { mass: [[-196, -90, 1], [-184, -132], [-160, -166], [-122, -214], [-78, -258], [-34, -290], [-8, -296], [18, -284], [56, -246], [90, -208], [114, -176], [120, -120, 1], [-14, -200, 1]], blur: 3, color: t[1], a: 0.92, spray: 0.55, dot: 1.1 },
                { paint: (k) => { for (const q of [[[-168, -130], [-122, -184], [-70, -232], [-14, -266]], [[-10, -266], [30, -234], [66, -197], [100, -162]], [[-140, -146], [-98, -192], [-52, -230]], [[-120, -206], [-80, -244], [-40, -272]], [[24, -262], [52, -236], [84, -200]]]) P.line(k, q, 2.8, P.mix(t[1], t[2], 0.4), 0.5, 0.5, 0.1); for (const q of [[[112, -160], [140, -156], [170, -152], [206, -158]], [[108, -186], [140, -178], [176, -176], [206, -186]], [[130, -286], [158, -256], [184, -216], [196, -190]]]) P.line(k, q, 3, P.mix(t[0], t[1], 0.7), 0.6, 0.4, 0); }, blur: 0.8, spray: 0.55 },
                { mass: [[104, -330], [150, -290], [196, -220], [224, -150, 1], [180, -128], [166, -178], [132, -236], [92, -280]], blur: 14, color: t[2], a: 0.5, spray: 0.6, dot: 1.1 },
                { mass: P.ell(93, -290, 24, 11, 0.3), blur: 4, color: '#123a5c', a: 0.9, spray: 0.4 },
                { edge: [2, 11], blur: 5, color: P.mix(t[1], '#0a2036', 0.4), a: 0.75, spray: 0.4 },
                { edge: [7, -9], blur: 5, color: t[2], a: 0.85, spray: 0.7, dot: 1.1 }, { edge: [1.6, -2.4], blur: 0.6, color: t[3], a: 0.7, spray: 0.2 }] });
            // the stovepipe, mended more than once
            tube(c, [[94, -284], [90, -308], [84, -334]], 17, '#0b2032', '#5b9fc4'); tube(c, [[84, -326], [88, -343], [103, -352], [108, -366], [106, -388]], 16, '#0d2538', '#6fb4d6', { ten: 0.42 });
            for (const [x, y, a] of [[85, -318, -0.05], [83.5, -333, 0.1], [107, -364, 0.0]]) at(c, x, y, 1, (k) => P.form(k, [[-10, -3, 1], [10, -3, 1], [10, 3, 1], [-10, 3, 1]], { fill: '#123048', grain: 0, layers: [{ edge: [5, 0], blur: 1.6, color: '#5b9fc4', a: 0.7 }] }), a);
            tube(c, [[99, -386], [98, -398]], 1.8, '#0a1d2d'); tube(c, [[113, -386], [114, -398]], 1.8, '#0a1d2d', '#6fb4d6');
            P.form(c, [[90, -396, 1], [104, -411, 1], [109, -411, 1], [124, -394, 1], [107, -393]], { fill: '#0d2538', grain: 0.1, layers: [{ edge: [3, -2], blur: 0.8, color: '#6fb4d6', a: 0.7 }] }); cap(c, [[92, -398], [99, -409], [106, -416], [114, -409], [122, -397], [114, -401], [106, -404], [99, -400]], { t, k: 0.6 });
            cap(c, [[70, -286], [76, -292], [84, -288], [94, -285], [104, -287], [112, -281], [118, -276], [108, -272], [92, -275], [78, -279]], { t, k: 0.6 });
            icicles(c, 'eave', [104, -137], [196, -130], 11, 30, 2.6); icicles(c, 'tip', [-152, -112], [-122, -142], 5, 24, 2.4); icicles(c, 'gable', [30, -208], [86, -154], 5, 17, 1.9);
            // the drift that climbs it, higher on the side of the wind
            drift(c, [[-190, 34], [-150, 14], [-116, 0], [-84, -10], [-40, -2], [10, -6], [58, -20], [84, -34], [112, -12], [150, -20], [176, -30], [208, -8], [250, 34], [120, 46], [-80, 46]], t, { k: 0.8, fill: gr, cut: 3 });
        });
        if (lit) { once(g, 'glass', [-70, -140, 50, -30], (c) => glass(c, 1)); }
    }
    function glass(c, lit) {
        const bar = lit ? '#2a1712' : '#0a1d2d';
        P.form(c, GLASS, { fill: lit ? '#ffb85a' : '#123450', grain: 0.14, layers: lit ? [
            { grad: [0, -120, 0, -52, [[0, '#ffd98a'], [0.5, '#ffbf6200'], [1, '#e0823a']]], a: 0.85 }, { mass: P.ell(-12, -92, 21, 17), blur: 9, color: '#fff3cc', a: 0.95 },
            { mass: [[-52, -124, 1], [-20, -124, 1], [-30, -108], [-40, -96], [-43, -80, 1], [-52, -80, 1]], blur: 0.6, color: '#b5541f', a: 0.75 }, { mass: [[22, -124, 1], [-2, -124, 1], [6, -108], [13, -96], [15, -80, 1], [22, -80, 1]], blur: 0.6, color: '#b5541f', a: 0.7 },
            { paint: (k) => { for (const q of [[[-28, -122], [-33, -108], [-41, -94]], [[-36, -122], [-39, -108], [-44, -96]], [[6, -122], [10, -106], [15, -92]]]) P.line(k, q, 1.6, '#7c3416', 0.7); poly(k, [[-24, -60], [-20, -52], [-8, -52], [-5, -60]], '#6b2f18'); for (const [x, y, r] of [[-20, -65, 4], [-14, -70, 5], [-9, -64, 4]]) P.dot(k, x, y, r, r * 0.8, 0.3, '#5a2c18'); } },
            { paint: (k) => { P.spray(k, 'frostglass', [-52, -76, 72, 26], 900, '#fff0cf', (x, y) => clamp((y + 74) / 26) * (0.35 + 0.65 * Math.abs(x + 15) / 34), 0.3, 1, 0.7); } },
            { edge: [2, 2.6], blur: 1, color: '#7c3a18', a: 0.75 }] : [
            { mass: [[-50, -122, 1], [4, -122, 1], [-30, -50, 1], [-50, -50, 1]], color: '#1d5078', a: 0.8, blur: 1 }, { paint: (k) => P.spray(k, 'frostglass', [-52, -90, 72, 40], 1500, '#7fbfdf', (x, y) => clamp((y + 88) / 36) * (0.3 + 0.7 * Math.abs(x + 15) / 34), 0.3, 1.1, 0.7) }, { edge: [2, 3], blur: 1.4, color: '#061320', a: 0.8 }] });
        P.line(c, [[-15, -123], [-14, -88], [-12, -50]], 4.2, bar, 1, 0.5, 0.9); P.line(c, [[-49, -86], [-15, -88], [19, -90]], 3.8, bar, 1, 0.5, 0.9);
        if (lit) { P.line(c, [[-13.4, -120], [-12.4, -92]], 0.8, '#ffdc9c', 0.7); P.line(c, [[-46, -84.4], [-17, -86]], 0.8, '#ffdc9c', 0.7); }
    }
    // the window's light: on the wall and the hanging ice (k flickers with the stove), and its patch on the snow
    function windowGlow(g, k = 1) { P.glow(g, WIN[0], WIN[1], 210, '#f0964a', 0.4 * k); P.glow(g, WIN[0], WIN[1], 78, '#ffd08a', 0.45 * k); }

    // --- the barrier ----------------------------------------------------------------------------------
    // (0, 0) is the snow at the foot of its post, 1 m = 100 units; the pole falls to the RIGHT.
    // down 0 (up, 78°) … 1 (across the road). The crank turns three times on the way.
    const PIV = [0, -115], LEN = 540, WINCH = [-13, -86], ARM = 25, TURNS = 3;
    const swing = (down) => -lerp(78, -0.8, down) * Math.PI / 180;
    const crankAt = (down) => { const a = -0.9 + down * TURNS * TAU; return [WINCH[0] + Math.cos(a) * ARM, WINCH[1] + Math.sin(a) * ARM]; };
    const lampAt = [-3, -151];                                       // where the base of a lamp stands on the post
    const RED = '#5c2232', PALE = '#4a86ad';
    function pole(g, o) {
        const wd = (u) => lerp(8, 4.4, clamp(u / LEN)), t = o.snow ?? DUSK;
        once(g, 'pole' + [o.warm, t[0], o.pale].join(), [-70, -40, LEN + 20, 40], (c) => {
            const iron = (pts, col, a = 0.7) => P.form(c, pts, { fill: col, grain: 0.18, layers: [{ edge: [-3, 4], blur: 3, color: '#050f19', a: 0.7 }, { edge: [1, -1.4], blur: 0.4, color: '#5b9fc4', a }] });
            const body = [[-30, -7, 1], [120, -7.6], [300, -5.6], [LEN, -4.2, 1], [LEN + 2, 4, 1], [300, 6], [120, 7.6], [-30, 8, 1]], r = Motion.rng('pole');
            P.form(c, body, { fill: o.pale ?? PALE, grain: 0.24, layers: [
                { paint: (k) => { for (let i = 0, u = 34; u < LEN; i++, u += 66) { const s = 5 + 2 * r(), L = 34; poly(k, [[u + s, -10], [u + L + s, -10], [u + L - s, 10], [u - s, 10]], RED); } } },
                { paint: (k) => { for (let i = 0; i < 70; i++) { const u = r() * LEN, v = (r() * 2 - 1) * wd(u) * 0.8, l = 5 + 16 * r(); P.line(k, [[u, v], [u + l * 0.5, v + 0.5], [u + l, v]], 0.5 + 0.8 * r(), r() < 0.6 ? '#0c2033' : '#7fb8d6', 0.4); } } },
                { edge: [0, 6], blur: 2.6, color: '#071624', a: 0.8 },
                o.warm && { grad: [0, 0, 250, 0, [[0, '#ff9a4a'], [0.35, '#e0803c99'], [1, '#e0803c00']]], a: 0.75, mode: 'soft-light' }, o.warm && { grad: [0, 0, 170, 0, [[0, '#e08a44'], [1, '#e08a4400']]], a: 0.4, mode: 'screen' },
                { edge: [0, -1], blur: 0.3, color: '#9ad0e6', a: 0.6 }] });
            // an iron ring at the tip, bands, a small disc lamp that nobody lights any more
            for (const u of [70, 236, 402, LEN - 4]) iron([[u - 2.6, -wd(u) - 1.4, 1], [u + 2.6, -wd(u) - 1.4, 1], [u + 2.6, wd(u) + 1.4, 1], [u - 2.6, wd(u) + 1.4, 1]], '#0d2538');
            tube(c, [[319, 5], [319, 12]], 1.8, '#081826'); iron(P.ell(319, 20, 8.5, 9), '#0d2538'); P.form(c, P.ell(319, 20, 5.6, 6), { fill: '#6e2434', grain: 0, layers: [{ mass: P.ell(321, 17.6, 2, 1.8), blur: 0.6, color: '#e6a08c', a: 0.8 }] });
            for (const [a, b, h] of [[30, 92, 5], [112, 138, 3], [150, 262, 6.5], [280, 300, 2.6], [330, 446, 5.5], [462, 522, 4]]) sill(c, 'pole' + a, [a, -wd(a) + 0.6], [b, -wd(b) + 0.6], h, { t, step: 13, k: h / 9 });
            // the counterweight: two cast slabs bolted to its tail
            iron([[-58, -20, 1], [-14, -18, 1], [-12, 20, 1], [-56, 22, 1]], '#0b2234', 0.8); iron([[-54, -13, 1], [-19, -12, 1], [-18, 13, 1], [-53, 15, 1]], '#0f2b40', 0.4);
            for (const [x, y] of [[-49, -8], [-24, -7], [-48, 10], [-23, 8]]) { P.dot(c, x + 0.6, y + 0.8, 2.6, 2.6, 0, '#050f19'); P.dot(c, x, y, 2.2, 2.2, 0, '#4a8bb0'); P.dot(c, x + 0.5, y - 0.7, 0.9, 0.9, 0, '#b4dcea'); }
            sill(c, 'cw', [-57, -19], [-15, -18], 6, { t, step: 10 });
        });
    }
    function barrier(g, down = 0, o = {}) {
        const a = swing(down) + (o.shake ?? 0), t = o.snow ?? DUSK, warm = o.warm ? 1 : 0, wl = warm ? '#ffc27a' : '#6fb4d6';
        const bm = (c, pts, col, w) => wood(c, pts, col, { w, litC: wl, lit: warm ? 0.9 : 0.7 });
        once(g, 'post0' + warm, [-60, -180, 60, 30], (c) => bm(c, [[2, -6, 1], [4, -146, 1], [18, -146, 1], [20, -6, 1]], '#0b2235', 16));
        at(g, PIV[0], PIV[1], 1, (c) => pole(c, { ...o, snow: t }), a);
        // the slack chain from the winch to the tail
        { const q = [-40, 6], T = [PIV[0] + q[0] * Math.cos(a) - q[1] * Math.sin(a), PIV[1] + q[0] * Math.sin(a) + q[1] * Math.cos(a)], S = [WINCH[0] + 3, WINCH[1] + 9], sag = 9 + 5 * (1 - down), n = 13; g.save(); g.lineWidth = 1.5; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(S[0], T[0], u), y = lerp(S[1], T[1], u) + sag * 4 * u * (1 - u) * 0.6; g.strokeStyle = i % 2 ? '#12304a' : '#5b9fc4'; g.beginPath(); g.ellipse(x, y, 2.3, i % 2 ? 1.1 : 1.8, Math.atan2(T[1] - S[1], T[0] - S[0]), 0, TAU); g.stroke(); } g.restore(); }
        once(g, ['post1', warm, t[0], o.lamp ? 1 : 0, o.ground].join(), [-110, -190, 130, 50], (c) => {
            bm(c, [[-22, 16, 1], [-19, -146, 1], [-2, -146, 1], [0, 16, 1]], '#0f2c43', 18);
            { const r = Motion.rng('postgrain'); for (let i = 0; i < 9; i++) { const x = -18 + r() * 14, y = -130 + r() * 90; P.line(c, [[x, y], [x + r() * 2, y + 12], [x, y + 20 + 20 * r()]], 0.8, r() < 0.7 ? '#050f19' : wl, 0.5); } }
            const iron = (pts, col = '#0c2437', a = 0.8) => P.form(c, pts, { fill: col, grain: 0.15, layers: [{ edge: [-2, 2.4], blur: 1.8, color: '#050f19', a: 0.7 }, { edge: [0.8, -1], blur: 0.3, color: wl, a }] });
            const bolt = (x, y, r = 1.7) => { P.dot(c, x + 0.4, y + 0.6, r + 0.4, r + 0.4, 0, '#050f19'); P.dot(c, x, y, r, r, 0, '#4a8bb0'); P.dot(c, x + 0.4, y - 0.4, r * 0.4, r * 0.4, 0, wl); };
            for (const y of [-52, -24]) { iron([[-24, y, 1], [22, y - 2, 1], [22, y + 6, 1], [-24, y + 8, 1]]); bolt(-13, y + 4); bolt(11, y + 3); }
            // the pivot: a forged cheek, a pin
            iron([[-24, -126, 1], [22, -128, 1], [22, -119, 1], [-24, -117, 1]], '#0e2a3f'); iron([[-24, -111, 1], [22, -113, 1], [22, -104, 1], [-24, -102, 1]], '#0e2a3f'); for (const [x, y] of [[-17, -121.6], [16, -123.6], [-17, -106.6], [16, -108.6]]) bolt(x, y, 1.5);
            iron([[-5, -121, 1], [4.6, -121.6, 1], [5.4, -110, 1], [-4.4, -109.4, 1]], '#123550', 0.9); P.line(c, [[-1.6, -118], [0.6, -115], [-0.4, -112]], 0.9, '#050f19', 0.7);
            // the winch: a drum, a toothed wheel, its pawl
            const T = Array.from({ length: 36 }, (_, i) => { const u = i / 36 * TAU, q = i % 2 ? 15.4 : 13; return [WINCH[0] + Math.cos(u) * q, WINCH[1] + Math.sin(u) * q, 1]; }); iron(T, '#0d2538'); iron(P.ell(WINCH[0], WINCH[1], 9.4, 9.6), '#143a55', 0.6);
            for (let i = 0; i < 5; i++) { const u = i / 5 * TAU + 0.3; P.dot(c, WINCH[0] + Math.cos(u) * 6, WINCH[1] + Math.sin(u) * 6, 1.5, 1.5, 0, '#071624'); } iron([[-30, -106, 1], [-26, -109], [-17, -101, 1], [-20, -98, 1]], '#0d2538'); bolt(-27.6, -106.4, 1.3);
            // the cap board, and either its snow or the place she has brushed clean for the lamp
            iron([[-30, -140, 1], [26, -143, 1], [27, -150, 1], [-29, -147, 1]], '#143a55', 0.9);
            if (o.lamp) { sill(c, 'capR', [9, -150], [26, -151], 7, { t, step: 7 }); sill(c, 'capL', [-29, -147.4], [-19, -148], 4, { t, step: 5 }); }
            else cap(c, [[-35, -145], [-31, -156], [-18, -166], [0, -170], [18, -165], [30, -155], [32, -146], [24, -148], [12, -144], [0, -149], [-14, -144], [-26, -146]], { t, k: 1.3 });
            // an iron hook on the shoulder for a coat or a lamp
            tube(c, [[-20, -128], [-28, -128], [-31, -123], [-28, -119]], 2, '#0a1d2d', wl);
            drift(c, [[-92, 30], [-62, 14], [-38, 0], [-20, -12], [-4, -16], [14, -13], [32, -3], [58, 10], [96, 30], [40, 38], [-40, 38]], t, { k: 0.6, fill: o.ground, cut: 3 });
        });
        if (o.crank !== false) crank(g, down, o);
    }
    function crank(g, down, o = {}) {
        const [x, y] = crankAt(down), warm = o.warm ? 1 : 0, wl = warm ? '#ffc27a' : '#6fb4d6';
        tube(g, [WINCH, [lerp(WINCH[0], x, 0.5), lerp(WINCH[1], y, 0.5)], [x, y]], 4.4, '#0a1d2d', wl, { cap: 'round', ten: 0.3 });
        P.dot(g, WINCH[0], WINCH[1], 4, 4, 0, '#0a1d2d'); P.dot(g, WINCH[0] + 0.8, WINCH[1] - 1, 1.6, 1.6, 0, wl);
        at(g, x, y, 1, (c) => once(c, 'grip' + warm, [-14, -14, 14, 14], (k) => {
            P.form(k, [[-3.6, -5.2], [1, -6.6], [5.6, -4], [6.6, 1], [4, 5.4], [-1, 6.4], [-5.4, 3.4], [-6, -1.6]], { fill: warm ? '#7a4c30' : '#2b4557', grain: 0.2, layers: [{ edge: [-3, 3], blur: 2, color: '#0a1a28', a: 0.75 }, { edge: [0.9, -1.1], blur: 0.3, color: warm ? '#ffd79a' : '#9ad0e6', a: 0.8 }] });
            P.form(k, P.ell(-1, 1, 3.7, 3.9), { fill: warm ? '#a06a42' : '#3d5d70', grain: 0.2, layers: [{ edge: [-0.8, 0.9], blur: 0.6, color: '#0a1a28', a: 0.6 }, { edge: [0.6, -0.7], blur: 0.2, color: warm ? '#ffe0a8' : '#b4dcea', a: 0.8 }] }); }));
    }

    // --- the signal, the telegraph ----------------------------------------------------------------------
    // (0, 0) the snow at its foot, 1 m = 100; it leans to the left. Its lamp: SIG.
    const SIG = [-59, -352], lean = (y) => 0.115 * y;
    function signal(g, o = {}) {
        const t = o.snow ?? DUSK;
        once(g, 'signal' + t[0], [-190, -500, 90, 50], (c) => {
            const M = (x, y) => [x + lean(y), y];
            // a stay to a stake, the ladder, the mast
            P.line(c, [M(4, -390), [36, -180], [78, 4]], 1.3, '#0a1d2d', 0.9, 0.5, 1); P.line(c, [[74, 12], [80, -8]], 4, '#0a1d2d', 1, 0.5, 0.9);
            for (const x of [12, 26]) tube(c, [M(x, 6), M(x - 1, -180), M(x - 5, -330)], 2, '#0a1d2d', '#5b9fc4', { a: 0.6 }); for (let y = -22; y > -326; y -= 25) { P.line(c, [M(11, y), M(26, y - 1)], 2.2, '#0a1d2d', 1, 0.5, 0.9); if (y % 2) P.line(c, [M(13, y - 1.6), M(24, y - 2.4)], 1.6, t[2], 0.75, 0.5, 0.2); }
            wood(c, [[...M(-11, 14), 1], [...M(-8, -240)], [...M(-6, -430), 1], [...M(5, -430), 1], [...M(8, -240)], [...M(12, 14), 1]], '#0f2c43', { w: 18, side: -1, more: [{ paint: (k) => { const r = Motion.rng('mast'); for (let i = 0; i < 26; i++) { const y = -420 + r() * 380, x = (r() - 0.5) * 13; P.line(k, [M(x, y), M(x + 1, y + 16), M(x, y + 24 + 24 * r())], 0.8, r() < 0.6 ? '#050f19' : '#4a8bb0', 0.5); } } }] });
            P.form(c, [[...M(-9, -428), 1], [...M(8, -429), 1], [...M(4, -438)], [...M(1.5, -444)], [...M(4, -452)], [...M(0, -474), 1], [...M(-4, -452)], [...M(-2.5, -444)], [...M(-5, -438)]], { fill: '#0b2032', grain: 0.1, layers: [{ edge: [-1.4, -0.6], blur: 0.4, color: '#7fbfdf', a: 0.8 }] });
            // the arm, let down: the line is clear, the train may come
            at(c, ...M(0, -404), 1, (k) => {
                P.form(k, [[14, -9, 1], [-30, -11, 1], [-112, -14, 1], [-106, 0, 1], [-113, 13, 1], [-30, 10, 1], [14, 8, 1]], { fill: '#6b2636', grain: 0.22, layers: [{ mass: [[-84, -20, 1], [-70, -20, 1], [-72, 20, 1], [-86, 20, 1]], color: '#5f9abb' }, { edge: [2, 7], blur: 3, color: '#1c0f1c', a: 0.7 }, { edge: [-1, -1.2], blur: 0.3, color: '#e09a92', a: 0.55 }] });
                P.form(k, [[8, -12, 1], [26, -10], [30, 0], [26, 10], [8, 12, 1]], { fill: '#0c2437', grain: 0.1, layers: [{ edge: [-1, -1], blur: 0.3, color: '#5b9fc4', a: 0.7 }] }); P.dot(k, 19, -4, 3.6, 3.6, 0, '#7a2a38'); P.dot(k, 19, 5, 3.6, 3.6, 0, '#2f6f7c');
                P.dot(k, 0, 0, 5, 5, 0, '#081826'); P.dot(k, -0.8, -1, 2, 2, 0, '#7fbfdf'); sill(k, 'arm', [-108, -13], [-6, -9], 9, { t, side: -1 });
            }, -0.42);
            // the lamp on its bracket
            const [x, y] = SIG; tube(c, [M(-6, -340), [x + 12, y + 16], [x, y + 17]], 3, '#0a1d2d', '#5b9fc4');
            P.form(c, [[x - 12, y + 14, 1], [x - 13, y - 12, 1], [x + 11, y - 13, 1], [x + 12, y + 14, 1]], { fill: '#0c2437', grain: 0.15, layers: [{ edge: [-3, 0], blur: 1, color: '#e08a5a', a: 0.6 }] }); P.form(c, [[x - 16, y - 11, 1], [x - 5, y - 22, 1], [x + 4, y - 22, 1], [x + 15, y - 12, 1]], { fill: '#0b2032', grain: 0.1 }); tube(c, [[x - 0.5, y - 20], [x - 0.5, y - 27]], 6, '#0b2032', '#5b9fc4', { side: -1 });
            P.form(c, P.ell(x, y, 8.4, 9), { fill: '#e8643a', grain: 0, layers: [{ mass: P.ell(x, y + 0.6, 4.6, 5), blur: 1.8, color: '#fff0cf' }, { edge: [1.4, 1.6], blur: 1, color: '#a52f22', a: 0.7 }] });
            cap(c, [[x - 18, y - 10], [x - 14, y - 19], [x - 6, y - 27], [x + 4, y - 27], [x + 13, y - 19], [x + 17, y - 10], [x + 8, y - 13], [x - 2, y - 16], [x - 10, y - 12]], { t, side: -1, k: 0.7 });
            // the lever with its weight, the wire that comes from the hut
            tube(c, [M(-4, -74), [-34, -64], [-52, -62]], 3.4, '#0a1d2d', '#5b9fc4', { dy: -1 }); P.form(c, P.ell(-54, -62, 9, 9.6), { fill: '#0c2437', grain: 0.15, layers: [{ edge: [-1.4, -1.4], blur: 0.5, color: '#6fb4d6', a: 0.8 }] }); P.line(c, [[-30, -65], [...M(-7, -220)], [...M(-8, -392)]], 1.1, '#081826', 0.9, 0.5, 1);
            sill(c, 'lever', [-62, -70], [-46, -71], 5, { t, side: -1, step: 6 }); sill(c, 'mastfoot', [-10, -18], [13, -20], 7, { t, step: 8 });
            drift(c, [[-74, 30], [-46, 12], [-22, -4], [2, -14], [26, -6], [54, 10], [84, 30], [30, 38], [-30, 38]], t, { k: 0.6, side: -1, fill: o.ground, cut: 3 });
        });
    }
    const signalLight = (g, k = 1) => { P.glow(g, SIG[0], SIG[1], 120, '#ff6a34', 0.5 * k); P.glow(g, SIG[0], SIG[1], 36, '#ffd0a0', 0.75 * k); };

    // (0, 0) the snow at its foot, 1 m = 100; the wires leave from TEL (four cups)
    const TEL = [[-46, -432], [-22, -434], [24, -437], [48, -438]];
    function telegraph(g, o = {}) {
        const t = o.snow ?? DUSK, c0 = o.col ?? '#0f2c43', L = o.litC ?? '#5b9fc4';
        once(g, 'tel' + t[0] + c0, [-90, -500, 90, 50], (c) => {
            wood(c, [[-9, 14, 1], [-7, -240], [-5, -468, 1], [6, -469, 1], [7, -240], [10, 14, 1]], c0, { w: 16, litC: L, more: [{ paint: (k) => { const r = Motion.rng('tel'); for (let i = 0; i < 26; i++) { const y = -460 + r() * 420, x = (r() - 0.5) * 11; P.line(k, [[x, y], [x + 1, y + 16], [x, y + 24 + 24 * r()]], 0.8, r() < 0.6 ? '#050f19' : L, 0.45); } } }] });
            P.line(c, [[-34, -424], [-3, -384]], 2.6, c0, 1, 0.5, 0.9); P.line(c, [[36, -427], [4, -386]], 2.6, c0, 1, 0.5, 0.9);
            wood(c, [[-56, -429, 1], [57, -434, 1], [57, -424, 1], [-56, -419, 1]], c0, { w: 8, litC: L, dark: 0.2 });
            for (const [x, y] of TEL) { P.form(c, [[x - 5, y + 4, 1], [x - 5.4, y - 3], [x - 3, y - 10], [x + 3, y - 10], [x + 5.4, y - 3], [x + 5, y + 4, 1]], { fill: '#5f9fbf', grain: 0.1, layers: [{ edge: [-2.4, 2], blur: 1.4, color: '#1c4a6c', a: 0.8 }, { edge: [0.8, -0.8], blur: 0.3, color: '#dff2f8', a: 0.9 }] }); cap(c, [[x - 6, y - 7], [x - 3, y - 14], [x + 3, y - 14], [x + 6, y - 7], [x, y - 8]], { t, k: 0.4 }); }
            sill(c, 'telbar', [-40, -431], [-8, -432], 5, { t }); sill(c, 'telbar2', [8, -433], [42, -434], 5, { t }); cap(c, [[-10, -466], [-6, -478], [2, -483], [9, -476], [11, -467], [1, -470]], { t, k: 0.7 });
            drift(c, [[-70, 30], [-40, 10], [-16, -6], [6, -12], [24, -4], [48, 12], [80, 30], [30, 38], [-30, 38]], t, { k: 0.6, fill: o.ground, cut: 3 });
        });
    }


    // --- the ground, the line, the trees ------------------------------------------------------------------
    // a point of the ground (X metres to the right, Z away) on the picture; third value: units in a metre there
    const eye = (hx, hy, f, h) => (X, Z) => [hx + f * X / Z, hy + f * h / Z, f / Z];
    const dense = (pts, n = 14) => { const Q = [], k = pts.length - 1, q = (i) => pts[clamp(i, 0, k)]; for (let i = 0; i < k; i++) for (let s = 0; s < n; s++) { const t = s / n, p = [q(i - 1), q(i), q(i + 1), q(i + 2)]; Q.push([0, 1].map((j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t ** 3))); } Q.push(pts[k]); return Q; };
    // snow lying in one sweep from its crest down to yb: tones c = [top, middle, foot], lit along the crest
    function ground(g, crest, yb, o) {
        const n = crest.length - 1, top = Math.min(...crest.map((p) => p[1]));
        const pts = [[...crest[0].slice(0, 2), 1], ...crest.slice(1, n), [...crest[n].slice(0, 2), 1], [crest[n][0], yb, 1], [crest[0][0], yb, 1]];
        P.form(g, pts, { fill: o.c[1], grain: o.grain ?? 0.22, dot: 0.8, layers: [
            { grad: [0, top, 0, yb, [[0, o.c[0]], [o.m ?? 0.4, o.c[1]], [1, o.c[2]]]] }, ...(o.under ?? []),
            { edge: [0, -(o.lip ?? 9)], blur: o.lipB ?? 4, color: o.lit, a: o.litA ?? 0.6, spray: 0.8, dot: 1.1 }, ...(o.over ?? [])] });
        return pts;
    }
    // the railway half buried: `mid` its middle on the ground [[X, Z] …], `cut` the outline of the snow it lies in
    function rails(g, c, mid, cut, o = {}) {
        const Q = dense(mid), n = Q.length - 1, r = Motion.rng(o.seed ?? 'rails'), G = o.gauge ?? 0.75;
        const N = Q.map((p, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
        const S = (d, i0 = 0, i1 = n) => { const A = []; for (let i = i0; i <= i1; i++) A.push(c(Q[i][0] + N[i][0] * d, Q[i][1] + N[i][1] * d)); return A; };
        const band = (k, d0, d1, col, i0, i1) => poly(k, [...S(d0, i0, i1), ...S(d1, i0, i1).reverse()], col), t = o.t ?? { bed: '#1b5685', cover: '#2a74a5', ridge: '#7cc0dc', shade: '#113a5c', steel: '#0f2f4a', shine: '#a9dcf0' };
        // the shallow bed the wind has not quite filled, and the ends of the sleepers
        over(g, cut, [{ paint: (k) => band(k, -G * 1.75, G * 1.75, t.bed), blur: o.blur ?? 5, a: o.bedA ?? 0.5, spray: 0.5, dot: 1.1 },
            { paint: (k) => { let acc = 0; for (let i = 1; i < n; i++) { acc += Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]); if (acc < (o.every ?? 0.72)) continue; acc = 0; const e = 0.13, tx = N[i][1] * e, tz = -N[i][0] * e, a = r(), b = r(), W0 = G * 1.65, P4 = (d0, d1) => [[d0, -1], [d1, -1], [d1, 1], [d0, 1]].map(([d, q]) => c(Q[i][0] + N[i][0] * d + tx * q, Q[i][1] + N[i][1] * d + tz * q)); k.globalAlpha = 0.25 + 0.6 * a; if (a > 0.3) poly(k, P4(-W0, -W0 + G * (0.4 + 0.9 * b)), t.shade); if (b > 0.35) poly(k, P4(W0 - G * (0.3 + 0.8 * a), W0), t.shade); } k.globalAlpha = 1; }, blur: 0.8, a: o.tieA ?? 0.7, spray: 0.6, dot: 1 }]);
        // the iron runs straight; it is the snow that rises and falls over it (`bare` 0..1: how much of it the wind has swept)
        const acc = [0]; for (let i = 1; i <= n; i++) acc.push(acc[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1]));
        const hh = o.high ?? 0.1, bare = o.bare ?? 0.6, up = (A, h) => A.map(([x, y, q], i) => [x, y - (typeof h === 'function' ? h(i) : h) * q, q]), stroke = (k, T, col, w, a, i0 = 0) => { k.strokeStyle = col; for (let j = i0; j < T.length - 1; j++) { k.globalAlpha = typeof a === 'function' ? a(j) : a; k.lineWidth = Math.max(0.7, w * T[j][2]); k.beginPath(); k.moveTo(T[j][0], T[j][1]); k.lineTo(T[j + 1][0], T[j + 1][1]); k.stroke(); } k.globalAlpha = 1; };
        for (const d of [-G, G]) {
            const A = S(d), ph = d * 7.3, c1 = (i) => { const a = acc[i] * (o.beat ?? 1); return clamp(1.25 - bare * 1.1 + 0.62 * Math.sin(a * 1.25 + ph) + 0.4 * Math.sin(a * 2.9 + ph * 2.1) + 0.16 * Math.sin(a * 7.1 + ph), 0.06, 1.3); }, sn = (i) => hh * c1(i) * 1.05;
            over(g, cut, [{ paint: (k) => band(k, d - 0.2, d - 0.02, t.shade), blur: 1.6, a: 0.7, spray: 0.4 },
                { paint: (k) => { poly(k, [...up(A, hh), ...A.slice().reverse()], t.steel); stroke(k, up(A, hh * 0.52), t.web ?? '#1f5074', 0.012, 0.55); stroke(k, up(A, hh), t.shine, o.shine ?? 0.017, (j) => 0.55 + 0.4 * Math.sin(acc[j] * 1.9 + ph)); }, a: 0.95, spray: 0.15, blur: 0.25 },
                { paint: (k) => poly(k, [...up(A, sn), ...S(d + 0.24).reverse()], t.cover ?? t.bed), blur: 0.9, a: 1, spray: 0.55, dot: 1 }, { paint: (k) => stroke(k, up(A, (i) => sn(i) - hh * 0.06), t.ridge, 0.03, (j) => clamp((c1(j) - 0.2) * 1.2)), blur: 0.9, a: 0.85, spray: 0.65, dot: 1 }]);
        }
        return { S, Q };
    }
    // the pine that splits in two: it stands behind the hut in every picture of the place
    function forked(g, o = {}) {
        const c = o.col ?? '#174468', s = o.side ?? 1;
        if (o.whole) for (const [i, a, b, k] of [[0, [-86, -560], [-168, -520], 1.5], [1, [-92, -640], [-24, -604], 1.3], [2, [-98, -720], [-160, -694], 1.2], [3, [74, -520], [160, -486], 1.5], [4, [80, -610], [20, -580], 1.2], [5, [88, -690], [146, -664], 1.1]]) fringe(g, 'fkw' + i, a, b, { col: o.bark ?? '#0c2a44', k, n: 6 });
        P.form(g, o.whole ? [[-40, 8, 1], [-27, -120], [-33, -262], [-68, -410], [-92, -560], [-104, -700], [-116, -850, 1], [-88, -700], [-62, -560], [-22, -440], [-3, -352, 1], [18, -440], [50, -560], [76, -680], [100, -790, 1], [96, -660], [84, -540], [60, -420], [31, -262], [27, -120], [44, 8, 1]] : [[-40, 8, 1], [-27, -120], [-33, -262], [-66, -410], [-92, -620], [-100, -900, 1], [-52, -900, 1], [-44, -640], [-20, -440], [-3, -352, 1], [16, -440], [42, -610], [52, -900, 1], [98, -900, 1], [92, -610], [62, -420], [31, -262], [27, -120], [44, 8, 1]], { fill: c, grain: 0.18, dot: 0.85, layers: [
            { paint: (k) => { const r = Motion.rng('fork'); for (let i = 0; i < 44; i++) { const v = r(), y = -20 - 860 * v, arm = y < -360 ? (r() < 0.5 ? -1 : 1) : 0, cx = arm * (22 + (-y - 360) * 0.105), w = arm ? 20 : 26, x = cx + (r() * 2 - 1) * w, l = 30 + 60 * r(), q = arm * l * 0.11; P.line(k, [[x, y], [x - q * 0.5 + 1, y + l * 0.5], [x - q, y + l]], 1 + 2 * r(), o.bark ?? '#0c2a44', 0.5); } } },
            { edge: [-s * 17, 0], blur: 9, color: o.core ?? '#0f3150', a: 0.7, spray: 0.4 }, { edge: [s * 8, 0], blur: 4, color: o.lit ?? '#6fb4d6', a: o.litA ?? 0.75, spray: 0.75, dot: 1.05 },
            o.fade && { grad: [0, -260, 0, 0, [[0, o.fade + '00'], [1, o.fade]]], a: 0.7 }, { paint: (k) => Wood.parts.frost(k, 'forkf', -46, 46, 6, 210, o.frost ?? '#5aa9cf', 900, { side: s, slant: -0.8 * s, k: 0.75 }) }] });
        if (o.ground) drift(g, [[-96, 34], [-64, 12], [-38, -4], [-4, -14], [34, -6], [62, 12], [100, 34], [40, 44], [-40, 44]], [o.ground, '#1f6192', '#7cc0dc'], { k: 0.6, side: s });
        cap(g, [[-15, -404], [-8, -400], [2, -398], [12, -404], [10, -388], [4, -366], [-2, -348, 1], [-8, -368]], { t: o.snow ?? DUSK, side: s, k: 0.7 });
        fringe(g, 'fkb', [-52, -388], [-112, -350], { col: o.bark ?? '#0c2a44', k: 1.1, n: 6 }); fringe(g, 'fkc', [72, -470], [126, -446], { col: o.bark ?? '#0c2a44', k: 1, n: 5 });
    }
    const spire = (g, x, y, w, h, col, foot, lit) => P.form(g, [[x + w * 0.03, y - h, 1], [x + w * 0.16, y - h * 0.62], [x + w * 0.12, y - h * 0.58, 1], [x + w * 0.32, y - h * 0.3], [x + w * 0.25, y - h * 0.27, 1], [x + w * 0.52, y + 3, 1], [x - w * 0.5, y + 3, 1], [x - w * 0.24, y - h * 0.3, 1], [x - w * 0.32, y - h * 0.33], [x - w * 0.11, y - h * 0.62, 1], [x - w * 0.15, y - h * 0.66]], { fill: col, grain: 0.15, layers: [foot && { grad: [0, y - h * 0.7, 0, y, [[0, foot + '00'], [1, foot]]] }, lit && { edge: [w * 0.09, -h * 0.01], blur: w * 0.03, color: lit, a: 0.6, spray: 0.7 }] });

    // --- what the wind carries -----------------------------------------------------------------------------
    // the smoke of the stovepipe from (0, 0): wind 1 tears it off to the left, 0 lets it go straight up `h`
    function smoke(g, t, o = {}) {
        const wind = o.wind ?? 1, h = o.h ?? 260, N = wind > 0.5 ? 30 : 46, T = wind > 0.5 ? 1.9 : 17;
        const calm = wind <= 0.5, puff = (v) => once(g, (calm ? 'cpuff' : 'puff') + v, [-100, -70, 100, 70], (c) => { const r = Motion.rng('cpuff' + v), out = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = 44 + 16 * r(); return [Math.cos(a) * q * 1.3, Math.sin(a) * q * 0.72]; }); P.form(c, out, { fill: calm ? '#6aa9cb' : '#5b9cc2', soft: calm ? 15 : 7, grain: 0.2, box: [-98, -68, 98, 68], layers: [{ edge: [-6, calm ? 0 : 18], blur: 14, color: '#1f5a86', a: calm ? 0.4 : 0.75, spray: 0.35 }, { edge: [10, calm ? 0 : -11], blur: 11, color: '#b4dcea', a: calm ? 0.55 : 0.7, spray: 0.35 }] }); });
        const L = Array.from({ length: N }, (_, i) => ({ i, u: (((i / N + t / T) % 1) + 1) % 1 })).sort((a, b) => b.u - a.u);
        for (const { i, u } of L) {
            const r = Motion.rng('csmoke' + i), a0 = r(), b0 = r(), c0 = r(); let x, y, q, a, rot, sx;
            if (wind > 0.5) { x = -8 * u - 470 * u ** 1.25 * (0.85 + 0.3 * a0); y = -20 * Math.min(1, u * 7) + 26 * Math.sin(u * 7.5 - t * 5.2) * u + (b0 - 0.6) * 90 * u; q = 0.17 + 0.62 * u ** 0.8; sx = 1.35 + 1.1 * u; rot = (c0 - 0.5) * 0.5 + 0.35 * Math.cos(u * 7.5 - t * 5.2) * u; a = Math.min(1, u * 22) * (1 - u) ** 1.1 * (u > 0.22 && a0 < 0.3 ? 0.25 : 0.85); }
            else { x = Math.sin(u * 5.5 - t * 0.22 + 1) * 13 * u + (b0 - 0.5) * 16 * u; y = -h * u; q = 0.13 + 0.34 * u ** 0.8; sx = 0.9; rot = (c0 - 0.5) * 1.2; a = Math.min(1, u * 14) * (1 - u) ** 1.35 * 0.5; }
            if (a <= 0.01) continue; g.save(); g.globalAlpha *= a * (o.a ?? 1); g.translate(x, y); g.rotate(rot); g.scale(q * sx, q); puff(i % 4); g.restore();
        }
    }
    // powder lifted off the snow: rags of it that run to the left along y, each with its own life
    //   list: [x (where it is born), y, run, size, seconds, phase, alpha]
    const rag = (g, v) => once(g, 'rag' + v, [-320, -70, 320, 70], (c) => { const r = Motion.rng('rag' + v); over(c, box(-318, -68, 318, 68), [
        { paint: (k) => { for (let i = 0; i < 34; i++) { const l = 90 + 260 * r() ** 1.4, x = -300 + r() * (600 - l), e = 1 - Math.abs(x + l / 2) / 310, y = 16 + (r() * 1.2 - 0.9) * 62 * e, b = (r() - 0.75) * 24; P.line(k, [[x, y + 4], [x + l * 0.35, y + b], [x + l * 0.7, y + b * 0.35 + 3], [x + l, y + 9]], 1.6 + 8 * r() ** 2, '#b4dcec', 0.2 + 0.3 * r(), 0.25, 0); } }, blur: 2.6, a: 0.9, spray: 0.6, dot: 1.05 },
        { paint: (k) => P.spray(k, 'ragd' + v, [-300, -56, 600, 110], 520, '#dff2fa', (x, y) => clamp(1 - Math.hypot(x / 300, (y + 4 * Math.sin(x / 50)) / 40)) ** 1.2, 0.5, 1.7, 0.8) }]); });
    function powder(g, t, list) { list.forEach(([x, y, run, s, T, ph, a], i) => { const q = t / T + ph, u = q - Math.floor(q), e = Math.sin(Math.PI * u) ** 1.3, w = 0.65 + 0.35 * Math.sin(Math.floor(q) * 2.4 + i * 1.7); g.save(); g.globalAlpha *= a * e * w; g.translate(x - run * u, y - 10 * Math.sin(u * 3 + i) * s); g.scale(s * (0.8 + 0.7 * u), s * (0.6 + 0.5 * u)); rag(g, i % 4); g.restore(); }); }
    // grains torn off an edge a → b (a roof, a bough), blown to the left and dying; gust 0..1
    function spindrift(g, t, seed, a, b, n, len, o = {}) {
        const r = Motion.rng('spin' + seed); g.save(); g.fillStyle = o.col ?? '#cfe9f4';
        for (let i = 0; i < n; i++) { const e = r(), T = 0.5 + 0.7 * r(), ph = r(), q = t / T + ph, u = q - Math.floor(q), gu = 0.5 + 0.5 * Math.sin((q - u) * T * 2.1 + e * 3 + 1), L = len * (0.5 + 0.8 * r()), dy = (r() - 0.35) * len * 0.3, s = (0.5 + 1.1 * r() ** 2) * (o.k ?? 1); g.globalAlpha = (o.a ?? 0.8) * gu * Math.sin(Math.PI * Math.min(1, u * 1.1 + 0.06)) ; const x = lerp(a[0], b[0], e) - L * u, y = lerp(a[1], b[1], e) + dy * u - 0.12 * len * Math.sin(u * 3); g.beginPath(); g.ellipse(x, y, s * 2.1, s * 0.75, -0.08 + dy / len * -0.7, 0, TAU); g.fill(); }
        g.restore();
    }
    // the flakes a camera cannot stop: short strokes driven to the left
    function driven(g, t, n, o = {}) {
        const r = Motion.rng(o.seed ?? 'driven'), sl = o.slope ?? 0.3; g.save(); g.lineCap = 'round'; g.strokeStyle = o.col ?? '#cfe9f4';
        for (let i = 0; i < n; i++) { const d = r() ** 1.6, v = 700 + 900 * d, x0 = r() * 1800, y0 = r() * 1100, L = v / 46, x = ((x0 - v * t) % 1800 + 1800) % 1800 - 100, y = ((y0 + v * sl * t) % 1100 + 1100) % 1100 - 100, w = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.3 + x0 * 0.004 + y0 * 0.003)); if ((o.avoid ?? []).some(([ax, ay, rx, ry]) => Math.hypot((x - ax) / rx, (y - ay) / ry) < 1)) continue; g.globalAlpha = (o.a ?? 0.5) * (0.45 + 0.55 * d) * w; g.lineWidth = 0.8 + 1.9 * d; g.beginPath(); g.moveTo(x, y); g.lineTo(x + L, y - L * sl); g.stroke(); }
        g.restore();
    }
    // a wire between two cups: it sags, and in the storm it swings
    const wire = (g, A, B, sag, t, o = {}) => { const w = (o.wind ?? 0) * Math.sin(t * 5.1 + (o.ph ?? 0)) + (o.wind ?? 0) * 0.5 * Math.sin(t * 8.3 + 2), Q = (u) => [lerp(A[0], B[0], u) - (o.wind ?? 0) * 1.6 * Math.sin(Math.PI * u), lerp(A[1], B[1], u) + (sag + w * 4) * 4 * u * (1 - u)]; P.line(g, [0, 0.2, 0.4, 0.6, 0.8, 1].map(Q), o.w ?? 1.4, o.col ?? '#0b2234', o.a ?? 0.85, 0.5, 1); };

    // --- A1: the crossing in the storm ------------------------------------------------------------------------
    // Horizon y 520. The hut's snow line y 650 (1.75 m = 142), the barrier's post (862, 676), the signal (1160, 660).
    const A1 = { hut: [500, 652, 1.2], bar: [862, 678, 0.93], sig: [1168, 662, 0.86], eye: eye(800, 520, 1400, 2.7) };
    const BLIZ = ['#3b88b6', '#1b5682', '#8ecae5', '#d6eef6'];
    function a1Back(g) {
        P.form(g, box(-20, -20, 1620, 920), { fill: '#1f5b8d', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 640, [[0, '#164672'], [0.42, '#1f5c8d'], [0.76, '#2c76a6'], [1, '#3a88b6']]] },
            { mass: [[560, 660], [640, 420], [800, 200], [900, -60], [1130, -60], [1150, 160], [1210, 380], [1330, 660]], blur: 90, color: '#57a8cc', a: 0.7, spray: 0.1 },
            { mass: [[-60, -60], [620, -60], [470, 90], [330, 260], [180, 470], [-60, 600]], blur: 110, color: '#0c2b50', a: 0.8 }, { mass: [[1330, -60], [1660, -60], [1660, 560], [1500, 400]], blur: 100, color: '#0c2b50', a: 0.8 }] });
        const far = [[60, 26], [118, 10], [196, 38], [292, 14], [402, 30], [450, 9], [560, 20], [604, 40], [706, 13], [770, 30], [838, 10], [936, 36], [1010, 13], [1046, 22], [1130, 9], [1206, 34], [1270, 12], [1352, 28], [1404, 11], [1480, 40], [1560, 16]];
        far.forEach(([x, w], i) => { const r = Motion.rng('a1far' + i), n = Math.min(1, Math.abs(x - 960) / 700); trunk(g, 'a1far' + i, { x, w, y: 588, lean: (r() - 0.5) * 50, bend: (r() - 0.5) * 16, col: P.mix('#3f8cb8', '#184a75', 0.15 + 0.85 * n), fade: ['#4492bd', 0.6, 0.9], grain: 0.14, taper: 0.86, lit: w > 24 ? '#4f9dc4' : null, litA: 0.4, litW: 0.12, barkA: 0, side: x < 960 ? 1 : -1 }); });
        for (const [x, h, w] of [[90, 150, 56], [250, 120, 44], [690, 96, 36], [744, 140, 46], [1020, 110, 40], [1090, 78, 30], [1330, 150, 52], [1530, 130, 46]]) spire(g, x, 588, w, h, '#2d76a6', '#4492bd');
        // the storm between the trees: long slanting veils
        over(g, box(-20, -20, 1620, 660), [{ mass: [[[1660, 40], [1200, 190], [760, 300], [300, 380], [760, 340], [1240, 250], [1660, 150]], [[1660, 330], [1100, 420], [500, 470], [-60, 500], [560, 520], [1180, 470], [1660, 420]], [[900, -40], [520, 90], [120, 170], [-60, 190], [300, 170], [700, 80], [1040, -40]]], blur: 34, color: '#7cbcd8', a: 0.34, spray: 0.35, dot: 1.1 }]);
        ground(g, [[-20, 590], [160, 582], [360, 590], [560, 580], [760, 588], [960, 577], [1160, 584], [1360, 574], [1500, 580], [1620, 572]], 760, { c: ['#4d9cc5', '#3a89b6', '#2a74a3'], lit: '#8ecae5', litA: 0.5, lip: 12, lipB: 7, under: [{ mass: [[640, 580], [1180, 576], [1240, 640], [600, 650]], blur: 30, color: '#7cc0dc', a: 0.45, spray: 0.4 }] });
    }
    function a1Mid(g) {
        // trees round the clearing, on the hut's own ground
        trunk(g, 'a1m0', { x: 668, w: 26, y: 632, lean: 22, bend: 8, col: '#22608e', fade: ['#4492bd', 0.35, 0.7], lit: '#7cc0dc', litW: 0.14, side: 1, frost: ['#69b6d6', 110, 0.09], fk: 0.6 });
        trunk(g, 'a1m1', { x: 1032, w: 17, y: 622, lean: -16, bend: -7, col: '#2a6c9a', fade: ['#4c9ac3', 0.4, 0.8], lit: '#7cc0dc', litW: 0.14, side: -1 });
        trunk(g, 'a1m2', { x: 1276, w: 50, y: 640, lean: -26, bend: 10, col: '#174568', core: '#103352', lit: '#6fb4d6', litW: 0.11, side: -1, frost: ['#5aa9cf', 190, 0.08], fk: 0.7 });
        trunk(g, 'a1m3', { x: 1420, w: 16, y: 634, lean: 30, bend: -6, col: '#1c5078', lit: '#5fa8cc', litW: 0.14, side: -1, fade: ['#3f8ab6', 0.35, 0.6] });
        fringe(g, 'a1b1', [1280, 210], [1214, 250], { col: '#12395a', k: 1, n: 5 }); fringe(g, 'a1b2', [660, 190], [712, 220], { col: '#1c5480', k: 0.8, n: 4 });
        at(g, 262, 668, 0.98, (c) => forked(c, { col: '#184668', side: 1, lit: '#6fb4d6' }));
        const crest = [[-20, 664], [120, 650], [280, 652], [430, 640], [600, 634], [760, 640], [900, 626], [1060, 632], [1240, 624], [1420, 634], [1620, 618]], E = A1.eye;
        const cut = ground(g, crest, 920, { c: ['#3f8fbc', '#256c9c', '#174f7c'], m: 0.42, lit: '#9ad0e6', litA: 0.6, lip: 9, lipB: 4, under: [
            // the road that comes up to the crossing, the open snow in front of the hut
            { mass: [[640, 700], [840, 660], [1010, 664], [1060, 700], [1130, 800], [1250, 930], [700, 930], [700, 820]], blur: 30, color: '#4f9fc8', a: 0.6, spray: 0.6, dot: 1.2 },
            { mass: [[[-40, 720], [160, 700], [360, 716], [520, 742], [330, 768], [120, 758], [-40, 790]], [[1180, 700], [1380, 676], [1640, 690], [1640, 800], [1460, 770], [1280, 752]], [[-40, 860], [200, 830], [420, 838], [600, 880], [640, 930], [-40, 930]]], blur: 13, color: '#17507d', a: 0.75, spray: 0.65, dot: 1.2 },
            { mass: [[[40, 690], [200, 680], [330, 690], [180, 698]], [[1240, 678], [1420, 662], [1560, 668], [1400, 684]]], blur: 5, color: '#6bb6d6', a: 0.55, spray: 0.7, dot: 1.2 }] });
        // the line comes out of the wood, passes before the hut and goes off to the left
        rails(g, E, [[34, 60], [22, 41], [14, 30], [7, 22.4], [1.5, 18.4], [-3.5, 16.4], [-8.5, 15.4], [-14, 15]], cut, { gauge: 1.0, every: 0.95, bare: 0.72, high: 0.13, beat: 0.5 });
        // posts along the road, as at the other side of the wood
        for (const [x, y, h, k] of [[1052, 676, 34, 0.13], [1138, 790, 74, -0.08], [1232, 846, 96, 0.1], [712, 800, 72, -0.1]]) stake(g, x, y, h, k, x < 900 ? 1 : -1);
        fir(g, 'a1fir2', { x: 126, y: 712, w: 158, h: 300, side: 1, lean: 8, flip: true, litA: 0.8, c: { snow: '#286b99', shade: '#184a73', lit: '#8ecae5', top: '#3a82ae', low: '#205d8b', under: '#0f2a44', dark: '#0c2338' } });
        drift(g, [[30, 738], [76, 714], [126, 704], [186, 716], [236, 740], [130, 760]], ['#2a72a2', '#1a527e', '#6fb4d6']);
        stubble(g, 'a1s1', [940, 676, 4], [1000, 672], 9, 20, '#15405f'); stubble(g, 'a1s2', [300, 742, 6], [380, 746], 12, 24, '#11304c');
        // the hut
        at(g, ...A1.hut, (c) => hut(c, { lit: 1, snow: BLIZ, ground: '#3a88b6' }));
        at(g, ...A1.sig, (c) => signal(c, { snow: BLIZ, ground: '#3a88b6' }));
    }
    // a road post with its cap of snow (the same as in the wood)
    function stake(g, x, y, h, tilt, s = 1, o = {}) {
        const w = h * 0.2, T = x + tilt * h;
        P.form(g, [[x - w / 2, y + 3, 1], [T - w * 0.46, y - h, 1], [T + w * 0.42, y - h - w * 0.2, 1], [x + w / 2, y + 3, 1]], { fill: o.col ?? '#143450', grain: 0.2, layers: [{ edge: [s * w * 0.3, 0], blur: w * 0.1, color: o.lit ?? '#8ecae5', a: 0.75, spray: 0.5 }] });
        cap(g, [[T - w * 0.85, y - h + w * 0.2, 1], [T - w * 0.6, y - h - w * 0.62], [T + w * 0.1, y - h - w], [T + w * 0.72, y - h - w * 0.55], [T + w * 0.8, y - h + w * 0.12, 1], [T, y - h + w * 0.3]], { t: o.snow ?? DUSK, side: s, k: w / 14 });
        const k = w / 12; drift(g, [[x - 28 * k, y + 9 * k], [x - 12 * k, y - 3 * k], [x + 2 * k, y - 7 * k], [x + 14 * k, y - 2 * k], [x + 30 * k, y + 10 * k], [x, y + 17 * k]], [o.ground ?? '#3a88b6', '#1f6192', '#8ecae5'], { side: s, k: k * 0.5 });
    }
    // nearer than the poles of the line: it goes over them
    function a1Fir(g) {
        fir(g, 'a1fir', { x: 1440, y: 690, w: 170, h: 330, side: -1, lean: -8, c: { snow: '#3480ae', shade: '#1d5885', lit: '#a9d8e8', top: '#4a97c0', low: '#2c73a2', under: '#12304a', dark: '#0f2a42' } });
        drift(g, [[1296, 700], [1322, 668], [1348, 645], [1384, 650], [1428, 654], [1474, 648], [1512, 638], [1546, 646], [1572, 700], [1440, 742]], BLIZ, { side: -1 });           // the snow has come up to its skirt
    }
    function a1Near(g) {
        ground(g, [[-60, 812], [80, 800], [260, 822], [460, 858], [660, 880], [860, 884], [1060, 868], [1240, 834], [1420, 800], [1660, 782]], 960, { c: ['#1f5f8e', '#174b75', '#0f3454'], lit: '#5aa6cc', litA: 0.7, lip: 12, lipB: 6, under: [{ mass: [[[-60, 846], [120, 836], [300, 860], [420, 900], [-60, 920]], [[1300, 846], [1480, 822], [1660, 820], [1660, 930], [1260, 930]]], blur: 12, color: '#0c2b49', a: 0.75, spray: 0.6, dot: 1.2 }] });
        stubble(g, 'a1n1', [1240, 850, 0], [1440, 806], 22, 48, '#0b2136', 1.3); stubble(g, 'a1n2', [150, 822, 0], [300, 836], 14, 36, '#0b2136', 1.2);
    }
    const K0 = { col: '#071525', lit: '#2b628f' };
    // a near black trunk cut by the frame: [left points up … right points down], light on its `s` side
    function giant(g, seed, pts, s, o = {}) {
        const X = pts.map((p) => p[0]), x0 = Math.min(...X), x1 = Math.max(...X), w = x1 - x0, m = o.m ?? w * 0.5;
        P.form(g, pts, { fill: o.col ?? K0.col, grain: 0.2, layers: [
            { paint: (c) => { const r = Motion.rng(seed); for (let i = 0; i < 60; i++) { const x = x0 + r() * w, y = r() * 860 - 20, l = 60 + r() * 200; P.line(c, [[x, y], [x + (r() - 0.5) * 10, y + l * 0.5], [x + (r() - 0.4) * 14, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#050f1d' : '#12304d', 0.7); } }, a: 0.8 },
            { edge: [s * 17, 0], blur: 9, color: o.soft ?? '#174368', a: 0.7, spray: 0.7, dot: 1.4 }, { edge: [s * 4, 0], blur: 2, color: o.rim ?? '#5b9fc4', a: 0.6, spray: 0.6, dot: 1.4 },
            { paint: (c) => Wood.parts.frost(c, seed + 'f', x0 - 10, x1 + 10, o.y ?? 905, o.h ?? 270, o.frost ?? '#1b4d78', o.n ?? 9000, { side: s, slant: -0.7 * s, k: 1.1, a: 0.75, long: 1.7, thin: 0.75 }) }] });
    }
    // a broken bough under its load, from A to B
    function bough(g, seed, A, B, o = {}) {
        const s = Math.sign(B[0] - A[0]), L = Math.abs(B[0] - A[0]), k = o.k ?? 1.5, th = o.th ?? 16, y = (u) => lerp(A[1], B[1], u) - (o.arch ?? 10) * Math.sin(Math.PI * u), x = (u) => lerp(A[0], B[0], u);
        fringe(g, seed, [x(0.45), y(0.45) + 4], [B[0] + s * L * 0.35, B[1] + (o.drop ?? 14)], { col: o.col ?? '#0a1b2e', k, n: 7 }); fringe(g, seed + 'b', [x(0.2), y(0.2) + 6], [x(0.75), y(0.75) + 34], { col: o.col ?? '#0a1b2e', k: k * 0.85, n: 5 });
        P.form(g, [[A[0], A[1] - 2, 1], [x(0.5), y(0.5)], [B[0], B[1], 1], [B[0], B[1] + 6, 1], [x(0.5), y(0.5) + 13], [A[0], A[1] + 24, 1]], { fill: o.col ?? '#0a1b2e', grain: 0.2 });
        const r = Motion.rng(seed), T = [], U = []; for (let i = 0; i <= 7; i++) { const u = lerp(0.02, 0.97, i / 7); T.push([x(u), y(u) - th * Math.sin(Math.PI * lerp(0.12, 0.93, i / 7)) ** 0.6 * (0.8 + 0.4 * r())]); U.push([x(u), y(u) + 4 + 5 * r()]); }
        cap(g, [...T, ...U.reverse()], { t: o.snow ?? DARK, side: o.side ?? 1, k: th / 9 });
    }
    function a1Front(g) {
        // left: the trunk at our shoulder and a fir behind it
        fir(g, 'a1f1', { x: 116, y: 934, w: 262, h: 520, side: 1, lean: 12, flip: true, k: 1.3, litA: 0.8, c: { snow: '#113a5c', top: '#1a4d76', shade: '#0b2540', lit: '#5a9fc4', low: '#0d2f4e', under: '#081829', dark: '#071421' } });
        giant(g, 'a1big', [[-60, -40, 1], [104, -40, 1], [92, 160], [98, 360], [84, 560], [104, 730], [150, 850], [186, 940, 1], [-60, 940, 1]], 1);
        bough(g, 'a1bo', [84, 176], [226, 150], { arch: 16, th: 20 });
        // right: two trunks and what hangs between them
        giant(g, 'a1r1', [[1398, 940, 1], [1418, 780], [1424, 560], [1414, 300], [1424, 100], [1418, -40, 1], [1486, -40, 1], [1492, 200], [1486, 480], [1500, 760], [1524, 940, 1]], -1, { n: 5000, h: 230 });
        giant(g, 'a1r2', [[1540, 940, 1], [1562, 700], [1548, 300], [1560, -40, 1], [1680, -40, 1], [1680, 940, 1]], -1, { n: 3000 });
        bough(g, 'a1br', [1424, 236], [1282, 268], { arch: 18, th: 18, side: -1, drop: 20 });
        ground(g, [[-60, 896], [60, 874], [190, 884], [330, 912], [420, 946]], 960, { c: ['#0f3151', '#0b2540', '#081a2e'], lit: '#2f77a5', litA: 0.8, lip: 14, lipB: 8 }); ground(g, [[1180, 946], [1290, 906], [1420, 874], [1560, 862], [1680, 868]], 960, { c: ['#0f3151', '#0b2540', '#081a2e'], lit: '#2f77a5', litA: 0.8, lip: 14, lipB: 8 });
        stubble(g, 'a1f', [1300, 906, 0], [1500, 866], 18, 60, '#07131f', 1.6);
    }
    const a1Patch = (g, k) => { g.save(); g.globalAlpha = Math.min(1, k); once(g, 'a1patch', [260, 650, 700, 830], (c) => over(c, box(262, 652, 698, 828), [
        { mass: [[452, 676], [476, 670], [512, 672], [548, 720], [580, 764], [540, 772], [436, 774], [392, 766], [420, 722]], blur: 11, color: '#a8553a', a: 0.42, spray: 0.6, dot: 0.95 },
        { mass: [[[458, 676, 1], [483, 676, 1], [474, 714, 1], [438, 715, 1]], [[491, 676, 1], [516, 676, 1], [542, 713, 1], [486, 714, 1]], [[434, 722, 1], [473, 721, 1], [462, 764, 1], [402, 766, 1]], [[487, 721, 1], [547, 720, 1], [578, 760, 1], [482, 763, 1]]], blur: 5, color: '#ff9a4a', a: 0.66, spray: 0.55, dot: 0.95 }])); g.restore(); };
    const Crossing = {};
    Crossing.A1 = function (g, t, env, o = {}) {
        const u = t / 4.5, plane = (grow, fn) => { const s = 1 + grow * u; at(g, 470 * (1 - s), 520 * (1 - s), s, fn); }, fl = Film.flick(t), T = Film.twos(t);
        plane(0.018, (c) => Film.plate(c, env, 'a1Back', a1Back));
        plane(0.04, (c) => powder(c, t, [[1500, 420, 900, 1.3, 1.5, 0.1, 0.4], [1200, 540, 900, 1.1, 1.2, 0.55, 0.5], [900, 330, 900, 1.4, 1.7, 0.8, 0.3]]));
        plane(0.095, (c) => {
            Film.plate(c, env, 'a1Mid', a1Mid, { res: 1.15 });
            const [hx, hy, hs] = A1.hut, h = (x, y) => [hx + x * hs, hy + y * hs];
            // the wire from the hut to the poles that follow the line
            at(c, 1342, 644, 0.56, (q) => telegraph(q, { snow: BLIZ, col: '#184a70', ground: '#3a88b6' })); at(c, 1440, 616, 0.36, (q) => telegraph(q, { snow: BLIZ, col: '#22608e', ground: '#3a88b6' }));
            TEL.slice(0, 3).forEach((p, i) => { wire(c, [1342 + p[0] * 0.56, 644 + p[1] * 0.56], [1440 + p[0] * 0.36, 616 + p[1] * 0.36], 12, t, { wind: 1, ph: i, w: 1.1, col: '#184a70' }); });
            Film.plate(c, env, 'a1Fir', a1Fir, { box: [1280, 330, 310, 430], res: 1.15 });
            for (const i of [0, 1]) wire(c, h(212 + i * 5, -138 - i * 20), [1342 + TEL[i][0] * 0.56, 644 + TEL[i][1] * 0.56], 34 + i * 8, t, { wind: 2.6, ph: i * 1.3, w: 1.5, col: '#123a5c' });
            a1Patch(c, fl * (o.dim ?? 1)); at(c, hx, hy, hs, (q) => { o.window?.(q); windowGlow(q, fl * (0.5 + 0.5 * (o.dim ?? 1))); at(q, PIPE[0], PIPE[1] - 12, 1, (k) => smoke(k, t, { wind: 1 })); spindrift(q, t, 'roof', [40, -322], [-140, -200], 150, 190); spindrift(q, t, 'roof2', [200, -190], [60, -320], 60, 120); });
            at(c, ...A1.bar, (q) => barrier(q, 0, { snow: BLIZ, ground: '#3a88b6', shake: 0.006 * Math.sin(t * 9) + 0.004 * Math.sin(t * 14.3) }));
            at(c, ...A1.sig, (q) => signalLight(q, 0.9 + 0.1 * fl * Math.sin(T * 5)));
            powder(c, t, [[1500, 664, 900, 1.1, 1.15, 0.2, 0.95], [1050, 690, 800, 0.9, 0.95, 0.7, 0.9], [760, 650, 700, 0.8, 1.05, 0.4, 0.8], [1350, 760, 1100, 1.4, 1.2, 0.95, 0.9], [700, 790, 800, 1.2, 1.1, 0.05, 0.8], [1250, 640, 1000, 1.2, 1.35, 0.5, 0.8], [1100, 740, 900, 1.3, 1.0, 0.35, 0.8]]);
        });
        plane(0.12, (c) => { Film.plate(c, env, 'a1Near', a1Near, { box: [-60, 560, 1720, 400], res: 1.15 }); spindrift(c, t, 'near', [1500, 792], [900, 884], 70, 260, { k: 1.4 }); powder(c, t, [[1500, 830, 1300, 1.6, 0.9, 0.3, 0.7], [900, 880, 1100, 1.5, 0.8, 0.8, 0.6]]); });
        driven(g, t, 260, { seed: 'a1d', a: 0.62 });
        Film.snow(g, t, env, { n: 520, wind: 1.5, fall: 0.85, near: 14, seed: 'a1', warm: [[486, 545, 110]] });
        plane(0.145, (c) => { Film.plate(c, env, 'a1Front', a1Front, { box: [-60, -40, 1740, 1000], res: 1.2 }); });
        powder(g, t, [[1750, 560, 1900, 2.6, 0.8, 0.15, 0.5], [1750, 260, 1900, 2.4, 0.9, 0.6, 0.4], [1750, 760, 1900, 2.4, 0.7, 0.4, 0.45]]);
    };

    // --- E1: the crossing, calm and closer ----------------------------------------------------------------------
    // Horizon y 500; feet at y 812 (1.75 m = 560). The barrier's post at (770, 815), scale 3.2: crank about (728, 540),
    // the lamp on it at (760, 285). Calm: x 300 … 720, y 250 … 800. The lights leave by (520, 640) → (300, 536).
    const E1 = { bar: [770, 815, 3.2], hut: [-128, 640, 1.9], sig: [1318, 676, 2.05], eye: eye(800, 500, 1400, 1.15), cam: (t) => { const q = Ease.seg(t, 60.4, 62.6); return 1 + 0.016 * (t - 57.75) + 0.27 * q * q * (3 - 2 * q); } };
    const CALM = ['#2f79aa', '#16466c', '#6fb4d6', '#b9dfee'];
    function trodden(g, c, seed, path, n, spread, cut, o = {}) {      // many boots have gone along here
        const Q = dense(path, 20), r = Motion.rng(seed), A = [];
        for (let i = 0; i < n; i++) { const k = r() * (Q.length - 2), j = Math.floor(k), f = k - j, w = (r() + r() - 1) * spread, X = lerp(Q[j][0], Q[j + 1][0], f), Z = lerp(Q[j][1], Q[j + 1][1], f), dx = Q[j + 1][0] - Q[j][0], dz = Q[j + 1][1] - Q[j][1], l = Math.hypot(dx, dz) || 1, a = c(X - dz / l * w, Z + dx / l * w), b = c(X - dz / l * w + dx / l * 0.2, Z + dx / l * w + dz / l * 0.2); A.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.max(0.045 * a[2], Math.hypot(b[0] - a[0], b[1] - a[1]) / 2), Math.max(0.9, 0.045 * a[2] * o.flat), Math.atan2(b[1] - a[1], b[0] - a[0])]); }
        const E = (k, q, dx, dy, m) => { k.beginPath(); k.ellipse(q[0] + dx * q[3], q[1] + dy * q[3], q[2] * m, q[3] * m, q[4], 0, TAU); k.fill(); };
        over(g, cut, [{ paint: (k) => { k.fillStyle = o.lip ?? '#6fb4d6'; for (const q of A) E(k, q, -0.3, 0.75, 1.12); }, blur: 1.2, a: 0.6, spray: 0.6, dot: 1 }, { paint: (k) => { k.fillStyle = o.hole ?? '#174a72'; for (const q of A) E(k, q, 0, 0, 1); }, blur: 0.9, a: 0.8, spray: 0.45, dot: 1 }]);
    }
    function e1Back(g) {
        P.form(g, box(-40, -40, 1640, 940), { fill: '#1a4f7c', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 620, [[0, '#103759'], [0.45, '#18507e'], [0.8, '#256b9a'], [1, '#2f7bab']]] },
            { mass: [[330, 660], [380, 430], [440, 200], [520, -60], [760, -60], [800, 200], [860, 430], [980, 660]], blur: 95, color: '#4796bf', a: 0.62, spray: 0.1 },
            { mass: [[1120, -60], [1660, -60], [1660, 620], [1420, 520], [1240, 300]], blur: 110, color: '#0b2848', a: 0.75 }] });
        const far = [[350, 30], [396, 10], [452, 22], [548, 36], [592, 11], [664, 26], [712, 8], [798, 32], [846, 12], [934, 24], [986, 9], [1054, 34], [1122, 13], [1196, 26], [1250, 9], [1326, 38], [1390, 12], [1450, 28], [1520, 16], [1580, 34]];
        far.forEach(([x, w], i) => { const r = Motion.rng('e1far' + i), n = clamp(Math.abs(x - 610) / 800); trunk(g, 'e1far' + i, { x, w, y: 548, lean: (r() - 0.5) * 50, bend: (r() - 0.5) * 16, col: P.mix('#2f7aa9', '#123f68', 0.25 + 0.75 * n), fade: ['#3481b0', 0.5, 0.8], grain: 0.14, taper: 0.86, lit: w > 24 ? '#4191bb' : null, litA: 0.4, litW: 0.12, barkA: 0, side: x < 610 ? 1 : -1 }); });
        for (const [x, h, w] of [[420, 130, 46], [508, 84, 30], [640, 150, 50], [760, 96, 34], [890, 170, 58], [1010, 110, 40], [1160, 190, 64], [1296, 130, 46], [1420, 200, 66]]) spire(g, x, 548, w, h, '#22649a', '#3481b0');
        ground(g, [[-40, 552], [160, 548], [360, 546], [520, 538], [700, 544], [900, 536], [1100, 540], [1300, 532], [1640, 536]], 760, { c: ['#3f8fbc', '#2c79a8', '#1f6090'], lit: '#7cc0dc', litA: 0.45, lip: 10, lipB: 6, under: [{ mass: [[500, 610], [600, 610], [520, 586], [440, 568], [340, 553], [200, 545], [330, 558], [430, 580]], blur: 5, color: '#1f6191', a: 0.7, spray: 0.6, dot: 1.1 }] });
    }
    const E1PATH = [[-0.55, 3.6], [-1.0, 5.2], [-1.9, 7.6], [-3.1, 11], [-5.2, 16.5], [-9, 25], [-15, 38]];
    function e1Mid(g) {
        const E = E1.eye;
        trunk(g, 'e1m2', { x: 926, w: 34, y: 596, lean: 24, bend: 9, col: '#1b5380', core: '#123f63', fade: ['#2f7aa9', 0.3, 0.6], lit: '#5fa8cc', litW: 0.13, side: -1, frost: ['#4b98c4', 150, 0.09], fk: 0.6 });
        trunk(g, 'e1m3', { x: 1080, w: 15, y: 590, lean: -20, bend: -6, col: '#1f5a88', fade: ['#2f7aa9', 0.4, 0.8], lit: '#4f9dc4', litW: 0.14, side: -1 });
        fringe(g, 'e1b1', [936, 176], [1000, 210], { col: '#133f62', k: 1, n: 5 }); fringe(g, 'e1b2', [918, 300], [866, 326], { col: '#133f62', k: 0.8, n: 4 });
        trunk(g, 'e1m1', { x: 486, w: 24, y: 592, lean: -26, bend: 8, col: '#1f5f8d', fade: ['#3481b0', 0.35, 0.7], lit: '#7cc0dc', litW: 0.15, side: 1, frost: ['#5aa9cf', 120, 0.09], fk: 0.55 });
        at(g, 348, 622, 1.05, (c) => forked(c, { col: '#154264', side: 1, lit: '#6fb4d6', snow: CALM }));
        trunk(g, 'e1m4', { x: 1430, w: 44, y: 606, lean: -30, bend: 10, col: '#143d5f', core: '#0e2d49', lit: '#4b98c4', litW: 0.1, side: -1, frost: ['#4b98c4', 210, 0.08], fk: 0.75 });
        for (const [x, y, k, col] of [[1096, 552, 0.2, '#2a6d9b'], [1190, 562, 0.29, '#22608e'], [1334, 586, 0.44, '#184b72']]) at(g, x, y, k, (q) => telegraph(q, { snow: CALM, col, litC: '#5fa8cc', ground: '#2f79aa' }));
        const cut = ground(g, [[-40, 640], [140, 630], [320, 610], [470, 596], [640, 602], [820, 590], [1000, 598], [1200, 586], [1400, 592], [1640, 578]], 940, { c: ['#3d85ae', '#2b6c96', '#1c4e74'], m: 0.4, lit: '#86c8e4', litA: 0.55, lip: 9, lipB: 4, under: [
            { mass: [[470, 604], [560, 604], [600, 660], [720, 730], [900, 800], [1010, 920], [300, 920], [380, 800], [440, 720], [470, 650]], blur: 34, color: '#4593c0', a: 0.75, spray: 0.6, dot: 1.2 },
            { mass: [[[-60, 690], [100, 676], [260, 690], [350, 730], [240, 780], [60, 790], [-60, 830]], [[1050, 660], [1260, 640], [1480, 650], [1660, 630], [1660, 760], [1420, 740], [1180, 720]], [[1000, 800], [1240, 770], [1500, 790], [1660, 770], [1660, 930], [1100, 930]]], blur: 15, color: '#1b4c70', a: 0.75, spray: 0.65, dot: 1.2 },
            { mass: [[[980, 640], [1120, 628], [1240, 636], [1100, 646]]], blur: 5, color: '#5fa8cc', a: 0.5, spray: 0.7, dot: 1.2 }] });
        // the path of the whole village: wide, beaten, full of boots
        const S = dense(E1PATH, 8).map(([x, z]) => E(x, z)), bed = (w) => [...S.map(([x, y, q]) => [x - w * q, y]), ...S.slice().reverse().map(([x, y, q]) => [x + w * q, y + 0.03 * q])];
        over(g, cut, [{ mass: bed(0.5), blur: 12, color: '#1f6191', a: 0.65, spray: 0.6, dot: 1.2 }, { mass: bed(0.22), blur: 9, color: '#195380', a: 0.5, spray: 0.6, dot: 1.2 }]);
        trodden(g, E, 'e1boots', E1PATH, 300, 0.7, cut, { flat: 0.3 }); 
        // the line goes off into the wood on the right
        rails(g, E, [[6.6, 7.6], [5.75, 10], [5.45, 13], [5.5, 18], [5.3, 28], [4.9, 45]], cut, { every: 0.75, high: 0.1, bare: 0.72, beat: 0.5, t: { bed: '#1b5786', cover: '#2a74a5', ridge: '#7cc0dc', shade: '#0f3456', steel: '#0a1f31', shine: '#9ad0e6' } });
        stake(g, 992, 664, 72, 0.09, -1, { ground: '#2b74a5' }); stake(g, 1046, 752, 120, -0.07, -1, { ground: '#256c9c', col: '#102d46' });
        at(g, ...E1.sig, (c) => signal(c, { snow: CALM, ground: '#2f79aa' }));
        fir(g, 'e1fir', { x: 1566, y: 700, w: 230, h: 430, side: -1, lean: -10, c: { snow: '#28699a', shade: '#174a75', lit: '#8ecae5', top: '#3a82ae', low: '#215f8f', under: '#0f2a44', dark: '#0c2338' } });
        drift(g, [[1436, 730], [1496, 704], [1562, 692], [1636, 704], [1700, 730], [1566, 756]], ['#256c9c', '#154a75', '#6fb4d6'], { side: -1 });
        for (const [k, a, b, n, h] of [['e1s1', [930, 640, 4], [990, 636], 9, 24], ['e1s2', [1440, 800, 8], [1540, 806], 12, 38], ['e1s3', [250, 720, 6], [330, 716], 10, 26]]) stubble(g, k, a, b, n, h, '#10304c');
        at(g, ...E1.hut, (c) => hut(c, { lit: 0, snow: CALM, ground: '#2b74a5', log: 0 }));
    }
    function e1Front(g) {
        giant(g, 'e1big', [[1442, 940, 1], [1474, 800], [1486, 600], [1474, 360], [1484, 140], [1476, -40, 1], [1690, -40, 1], [1690, 940, 1]], -1, { n: 9000 });
        bough(g, 'e1bo', [1484, 150], [1326, 176], { arch: 18, th: 20, side: -1, drop: 20 });
        ground(g, [[-60, 850], [60, 836], [190, 852], [310, 884], [420, 912], [520, 950]], 960, { c: ['#12395c', '#0c2743', '#081a2e'], lit: '#3a82ae', litA: 0.8, lip: 13, lipB: 8 }); stubble(g, 'e1f1', [40, 852, 0], [260, 874], 24, 66, '#07131f', 1.6);
        ground(g, [[1090, 950], [1240, 908], [1400, 880], [1560, 866], [1690, 872]], 960, { c: ['#0f3151', '#0b2540', '#081a2e'], lit: '#2f77a5', litA: 0.8, lip: 14, lipB: 8 }); stubble(g, 'e1f2', [1240, 916, 0], [1460, 876], 20, 62, '#07131f', 1.6);
    }
    // --- the last lights, going home ----------------------------------------------------------------------------------
    // neighbours and passengers from behind, 100 units tall, a lantern in the hand on their right; `st` the step
    function walker(g, kind, st, col, warm) {
        const f = (pts, fill = col, o = {}) => P.form(g, pts, { fill, grain: 0.18, layers: [{ edge: [-4, 1], blur: 2.6, color: '#0a1f33', a: 0.6 }, o.rim !== 0 && { edge: [1.5, -0.4], blur: 0.6, color: '#ffb868', a: 0.85 * warm, spray: 0.3 }] }), L = Math.max(0, st) * 4, R = Math.max(0, -st) * 4, sw = st * 1.4;
        for (const [x, l] of [[-5, L], [5, R]]) f([[x - 3.4, -12, 1], [x + 3.4, -12, 1], [x + 3.8, -1 - l, 1], [x - 4, -1 - l, 1]], '#0b1f31', { rim: 0 });
        const coat = [
            [[-15, -7, 1], [-13, -34], [-10, -56], [-9, -68], [-4, -74], [4, -74], [9, -69], [11, -55], [14, -33], [17 + sw, -6, 1], [0, -8]],
            [[-19 + sw, -5, 1], [-14, -28], [-10, -44, 1], [-15, -46], [-12, -62], [-5, -72], [4, -72], [12, -62], [15, -46], [10, -44, 1], [14, -28], [19 + sw, -5, 1], [0, -3]],
            [[-17, -12, 1], [-20, -36], [-17, -58], [-7, -70], [7, -70], [17, -58], [20, -36], [18, -11, 1], [0, -13]],
            [[-11, -6, 1], [-10, -24], [-8, -40], [-3, -47], [3, -47], [8, -40], [10, -24], [12, -6, 1]],
            [[-12, -10, 1], [-13, -36], [-12, -62], [-6, -72], [6, -72], [12, -63], [13, -36], [13, -10, 1], [0, -11]]][kind];
        if (kind === 4) { f([[-24, -28, 1], [-12, -29, 1], [-11, -12, 1], [-24, -11, 1]], '#3c2a2c', { rim: 0 }); P.line(g, [[-21, -28], [-18, -32], [-15, -28]], 1.2, '#0b1f31'); }
        f(coat);
        const hy = kind === 3 ? -52 : -80;
        if (kind === 1) f([[-8, hy + 10, 1], [-8.4, hy - 2], [-4, hy - 9.5], [3, hy - 10], [8, hy - 3], [8, hy + 9, 1], [1, hy + 15, 1]], P.mix(col, '#7a2f3a', 0.55)); else f(P.ell(0, hy, 6, 8), P.mix(col, '#5a3a34', 0.4));
        if (kind === 0) f([[-8.6, hy + 1, 1], [-9, hy - 7], [-6, hy - 17], [6, hy - 18], [9.4, hy - 7], [8.8, hy + 1, 1]], P.mix(col, '#0a1f33', 0.4));
        if (kind === 2) { f([[-6.4, hy - 3, 1], [-6, hy - 12], [6, hy - 12.6], [6.6, hy - 3, 1]], P.mix(col, '#0a1f33', 0.5)); f([[-14, hy - 2.4, 1], [0, hy - 5], [14, hy - 3, 1], [0, hy]], P.mix(col, '#0a1f33', 0.5)); }
        if (kind === 3) { f([[-7, hy + 3, 1], [-7.4, hy - 5], [-1, hy - 13], [3, hy - 20, 1], [4, hy - 11], [7.4, hy - 4], [7, hy + 3, 1]], P.mix(col, '#7a2f3a', 0.4)); }
        if (kind === 4) { f([[-6.4, hy - 3, 1], [-5.6, hy - 11], [0, hy - 13], [5.8, hy - 11], [6.4, hy - 3, 1]], P.mix(col, '#0a1f33', 0.6)); f([[-9.5, hy - 1.6, 1], [0, hy - 3.6], [9.5, hy - 2, 1], [0, hy - 0.4]], P.mix(col, '#0a1f33', 0.6), { rim: 0 }); }
        f([[8, hy + 13], [13, hy + 14], [17, hy + 26], [19, hy + 36], [15, hy + 38], [12, hy + 28]]);      // the arm that carries the light
    }
    const TRAIN = [[0, 0.02, -8], [4, 0.1, 9], [3, 0.115, -14], [1, 0.2, 2], [2, 0.32, 10], [0, 0.43, -6], [1, 0.56, 6], [4, 0.7, 0]];
    function lights(g, t, env) {
        const way = dense([[556, 602], [516, 589], [474, 577], [424, 566], [372, 557], [306, 549], [236, 543]], 16), t2 = Film.twos(t);
        const place = (u) => { const k = clamp(u) * (way.length - 1), i = Math.min(way.length - 2, Math.floor(k)), f = k - i; return [lerp(way[i][0], way[i + 1][0], f), lerp(way[i][1], way[i + 1][1], f)]; };
        for (const [i, [kind, u0, dx]] of [...TRAIN.entries()].reverse()) {
            const go = (q) => u0 + (q - 57.75) * 0.082 * (1 - 0.35 * u0), u = go(t2); if (u > 1) continue;
            const [x, y] = place(u), h = (y - 516) * 1.36, st = Math.sin(t2 * 7.2 + i * 1.9), a = clamp((1 - u) / 0.16), k = h / 100, near = clamp((h - 34) / 120), fl = Film.flick(t, i), X = x + dx * k, lx = X + 17.5 * k, ly = y + (kind === 3 ? -13 : -38) * k + Math.abs(st) * k;
            g.save(); g.globalAlpha *= a; P.glow(g, lx, y, 60 * k + 8, '#ffa050', 0.5 * fl, 0.22); P.glow(g, lx, ly, 90 * k + 14, '#ff9a3c', 0.5 * fl);
            at(g, X, y - Math.abs(st) * 1.2 * k, k, (c) => walker(c, kind, st, P.mix('#2a6a98', '#0f2c46', near), 0.35 + 0.45 * near));
            P.glow(g, lx, ly + 6 * k, 34 * k + 9, '#ff9a3c', 0.55 * fl); P.glow(g, lx, ly + 6 * k, 15 * k + 6, '#ffe2a8', 0.95 * fl);
            at(g, lx, ly, Math.max(k, 0.35), (c) => { P.dot(c, 0, 6, 3, 4.2, 0, '#fff0c8'); P.line(c, [[-3.6, 1.6], [0, -1.4], [3.6, 1.6]], 1.6, '#1a1518'); P.line(c, [[-3.6, 11], [3.6, 11]], 2, '#1a1518', 1, 0.5, 0.8); }); g.restore();
        }
    }
    // the snow that lets go of the pole while it comes down: downAt(t) is the pole's own movement, `b` its place
    function shed(g, t, downAt, b, t0, t1, warm) {
        const r = Motion.rng('shed'); g.save();
        for (let i = 0; i < 90; i++) { const ts = lerp(t0, t1, r() ** 0.8), u = 60 + 430 * r(), q = t - ts, s = 0.7 + 2.2 * r() ** 2, vx = (r() - 0.5) * 60, big = r() < 0.12; if (q < 0) continue; const a = swing(downAt(ts)), x = b[0] + (PIV[0] + Math.cos(a) * u) * b[2] + vx * q, y0 = b[1] + (PIV[1] + Math.sin(a) * u) * b[2], y = y0 + (big ? 760 : 330) * q * (0.3 + 0.7 * Math.min(1, q * 1.6)); if (y > b[1] + 10 + 30 * (i % 3)) continue; const w = clamp(1 - Math.hypot(x - b[0], y - b[1] + 480) / 420) * (warm ?? 0); g.globalAlpha = big ? 0.9 : 0.6; g.fillStyle = P.mix('#b9dfee', '#ffd79a', w); g.beginPath(); g.ellipse(x, y, s * (big ? 2.4 : 1), s * (big ? 1.9 : 1), i, 0, TAU); g.fill(); }
        g.restore();
    }
    const e1Down = (t) => { const q = Ease.seg(t, 59.25, 60.75), e = q * q * (3 - 2 * q); return e + 0.012 * Math.sin((t - 60.75) * 16) * Math.exp(-(t - 60.75) * 4.5) * (t > 60.75 ? 1 : 0); };
    Crossing.E1 = function (g, t, env, o = {}) {
        const Z = o.cam ?? E1.cam(t), plane = (depth, fn) => { const s = 1 + (Z - 1) * depth; at(g, 39 * (1 - s), 676 * (1 - s), s, fn); }, fl = Film.flick(t), down = o.down ?? e1Down(t), [bx, by, bs] = E1.bar, LS = 0.47, lx = bx + lampAt[0] * bs, ly = by + lampAt[1] * bs - 161 * LS, still = Film.storm(t);
        plane(0.35, (c) => { Film.plate(c, env, 'e1Back', e1Back, { box: [-40, -40, 1680, 980], res: 1.1 }); (o.lights ?? lights)(c, t, env); });
        plane(1, (c) => {
            Film.plate(c, env, 'e1Mid', e1Mid, { box: [-40, -40, 1680, 980], res: 1.4 });
            at(c, E1.hut[0] + PIPE[0] * E1.hut[2], E1.hut[1] - 640, 1, (q) => smoke(q, t, { wind: 0, h: 200 }));
            for (const i of [0, 3]) { const A = [1096, 552, 0.2], B = [1190, 562, 0.29], C = [1334, 586, 0.44], q = (b) => [b[0] + TEL[i][0] * b[2], b[1] + TEL[i][1] * b[2]]; wire(c, q(A), q(B), 7, t, { ph: i, w: 0.8, col: '#22608e' }); wire(c, q(B), q(C), 13, t, { wind: 0.3 * still, ph: i, w: 1, col: '#1b5380' }); wire(c, q(C), [1600, 356 + i * 4], 24, t, { wind: 0.5 * still, ph: i, w: 1.3, col: '#154a72' }); }
            at(c, ...E1.sig, (q) => signalLight(q, 0.6 + 0.04 * Math.sin(Film.twos(t) * 5)));
            Film.lantern(c, lx, ly + 120 * LS, 330, fl); Film.pool(c, bx - 40, by + 14, 430, fl);
            o.people?.(c, 'path'); at(c, bx, by, bs, (q) => barrier(q, down, { snow: CALM, ground: '#2b74a5', warm: 1, lamp: 1 }));
            shed(c, t, e1Down, E1.bar, 59.4, 60.95, 1);
            o.people?.(c, 'mid');
            at(c, lx, ly, LS, (q) => { Lamp.draw(q, fl); q.globalAlpha = 0.4; Lamp.light(q, fl); });
        });
        plane(1.6, (c) => { Film.plate(c, env, 'e1Front', e1Front, { box: [-60, -40, 1760, 1000], res: 1.1 }); o.people?.(c, 'front'); });
        Film.snow(g, t, env, { n: 260, wind: 0.25 * still - 0.02, fall: 0.35 + 0.3 * still, seed: 'e1', near: 7, avoid: o.avoid, warm: [[lx, ly + 60, 230]] });
    };

    // a painted plate seen by the light of a lamp at (x, y): the same drawing in fire's colours, only as far as r
    function relit(g, env, key, fn, b, x, y, r, k = 1) {
        if (k <= 0.02) return; const m = g.getTransform(), K = Math.abs(m.a), n = Math.ceil(2 * r * K), c = P.scratch('relit', n, n), warm = Motion.sprite('relit:' + key, { x: b[0], y: b[1], w: b[2], h: b[3] }, env.k * 0.7, (q) => { q.filter = 'grayscale(1) contrast(1.35) brightness(1.55)'; Film.plate(q, env, key, fn, { box: b }); q.filter = 'none'; q.globalCompositeOperation = 'color'; q.fillStyle = '#ff862c'; q.fillRect(...b); q.globalCompositeOperation = 'destination-in'; Film.plate(q, env, key, fn, { box: b }); });
        c.save(); c.scale(K, K); c.translate(r - x, r - y); warm.draw(c); c.globalCompositeOperation = 'destination-in'; const G = c.createRadialGradient(x, y, 0, x, y, r); for (const [u, a] of [[0, 1], [0.25, 0.86], [0.5, 0.46], [0.72, 0.17], [0.9, 0.03], [1, 0]]) G.addColorStop(u, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore();
        g.save(); g.globalAlpha *= Math.min(1, k); g.drawImage(c.canvas, 0, 0, n, n, x - r, y - r, n / K, n / K); g.restore();
    }
    // a halo that stays gold over blue: it takes the blue away first
    function gold(g, x, y, r, k = 1) { g.save(); g.globalCompositeOperation = 'multiply'; const G = g.createRadialGradient(x, y, 0, x, y, r); G.addColorStop(0, P.mix('#ffffff', '#ffb070', Math.min(1, k))); G.addColorStop(0.45, P.mix('#ffffff', '#f3cdb4', Math.min(1, k))); G.addColorStop(1, '#ffffff'); g.fillStyle = G; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); P.glow(g, x, y, r, '#ff7a24', 0.5 * k); P.glow(g, x, y, r * 0.4, '#ffb45c', 0.45 * k); }

    // --- B1: along the line, against the wind ---------------------------------------------------------------------
    // A strip seen from the side. Horizon y 478; she walks on y 778 (1.75 m = 520), from left to right. Every plane has
    // its own speed; `cam` is how far the ground she treads has gone by (160 a second), so that a thing of her plane at x
    // stands on the screen at x - cam. She keeps about the middle, B1.x(t). Nothing tall may pass behind her: the bank is
    // bare from 540 to 1150 of its own x. One trunk close to us passes in front at 15.1 and is at the left on the cut.
    const B1 = { y: 778, h: 520, cam: (t) => 160 * (t - 12), x: () => 640 };
    const STORM = ['#2f7aab', '#174a73', '#7cbcd8', '#c4e4f0'];
    const b1Poles = [[432, 1.25, 0.05], [1352, 1.29, -0.045], [1996, 1.23, 0.06]];     // tall: the wires hang a cap's height clear of her cap
    function b1Back(g) {
        P.form(g, box(-40, -20, 1780, 920), { fill: '#174b78', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 620, [[0, '#0f3559'], [0.45, '#194f7c'], [0.78, '#24699a'], [1, '#317dac']]] },
            { mass: [[560, 660], [640, 420], [760, 180], [840, -60], [1130, -60], [1190, 200], [1260, 430], [1380, 660]], blur: 110, color: '#4390ba', a: 0.6, spray: 0.1 },
            { mass: [[-60, -60], [440, -60], [330, 200], [160, 460], [-60, 560]], blur: 110, color: '#0a2645', a: 0.75 }] });
        const r = Motion.rng('b1far'); let x = -30, i = 0; while (x < 1770) { const w = 8 + 34 * r() ** 1.5, n = clamp(Math.abs(x - 960) / 900); trunk(g, 'b1far' + i++, { x, w, y: 560, lean: (r() - 0.62) * 60, bend: (r() - 0.5) * 16, col: P.mix('#2f7dac', '#13436d', 0.2 + 0.8 * n), fade: ['#3684b2', 0.55, 0.85], grain: 0.14, taper: 0.86, lit: w > 26 ? '#4394bd' : null, litA: 0.4, litW: 0.12, barkA: 0, side: 1 }); x += 38 + 74 * r(); }
        over(g, box(-40, -20, 1780, 640), [{ mass: [[[1800, 60], [1240, 200], [700, 300], [100, 380], [800, 336], [1360, 250], [1800, 160]], [[1800, 350], [1100, 440], [400, 490], [-60, 500], [560, 526], [1240, 480], [1800, 430]], [[800, -40], [420, 80], [-60, 170], [300, 150], [700, 70], [960, -40]]], blur: 36, color: '#6fb0d0', a: 0.3, spray: 0.35, dot: 1.1 }]);
        ground(g, [[-40, 562], [200, 554], [460, 562], [760, 550], [1060, 558], [1360, 548], [1780, 554]], 700, { c: ['#3f8fbc', '#2f7dac', '#226698'], lit: '#7cc0dc', litA: 0.45, lip: 11, lipB: 7 });
    }
    function b1Mid(g) {     // 0.38: the wood behind the line
        const T = [[60, 44], [196, 18], [330, 30], [520, 62], [604, 14], [790, 26], [968, 48], [1066, 16], [1230, 34], [1400, 58], [1484, 20], [1660, 30], [1850, 50], [1940, 16]];
        for (const [x, h, w] of [[130, 170, 60], [260, 120, 44], [690, 200, 70], [880, 130, 48], [1150, 170, 60], [1310, 120, 46], [1570, 190, 66], [1760, 140, 50]]) spire(g, x, 588, w, h, '#1f5f8e', '#2f7dac', '#4f9dc4');
        T.forEach(([x, w], i) => { const r = Motion.rng('b1m' + i); trunk(g, 'b1m' + i, { x, w, y: 592 + 8 * r(), lean: -24 + 44 * (r() - 0.5), bend: (r() - 0.5) * 18, col: P.mix('#1b5480', '#133f64', clamp(w / 60)), core: w > 40 ? '#0f3351' : null, fade: ['#2f7dac', 0.32, 0.65], lit: '#5fa8cc', litW: 0.12, side: 1, frost: ['#5aa9cf', 90 + w * 2.4, 0.085], fk: 0.6 }); });
        for (const [i, a, b, k] of [[0, [544, 190], [610, 226], 1], [1, [980, 250], [1046, 280], 0.9], [2, [1420, 160], [1490, 196], 1], [3, [70, 300], [10, 330], 0.9], [4, [1836, 220], [1772, 250], 0.9]]) fringe(g, 'b1b' + i, a, b, { col: '#123a5c', k, n: 5 });
        ground(g, [[-40, 604], [140, 592], [360, 600], [600, 588], [820, 598], [1060, 586], [1320, 596], [1560, 586], [1800, 594], [2080, 584]], 760, { c: ['#3888b6', '#2870a0', '#1c5a8a'], lit: '#7cc0dc', litA: 0.5, lip: 10, lipB: 5 });
    }
    function b1Bank(g) {    // 0.66: the bank with the telegraph
        fir(g, 'b1f1', { x: 292, y: 668, w: 150, h: 280, side: 1, lean: 14, c: { snow: '#2a6f9f', shade: '#184d78', lit: '#8ecae5', top: '#3a82ae', low: '#236594', under: '#0f2d49', dark: '#0c2742' } });
        fir(g, 'b1f2', { x: 1500, y: 664, w: 190, h: 370, side: 1, lean: 18, flip: true, c: { snow: '#2a6f9f', shade: '#184d78', lit: '#8ecae5', top: '#3a82ae', low: '#236594', under: '#0f2d49', dark: '#0c2742' } });
        fir(g, 'b1f3', { x: 1606, y: 672, w: 110, h: 200, side: 1, lean: 8, c: { snow: '#266a99', shade: '#184d78', lit: '#7cbcd8', top: '#3479a7', low: '#205f8e', under: '#0f2d49', dark: '#0c2742' } });
        fir(g, 'b1f4', { x: 2130, y: 668, w: 170, h: 330, side: 1, lean: 16, c: { snow: '#2a6f9f', shade: '#184d78', lit: '#8ecae5', top: '#3a82ae', low: '#236594', under: '#0f2d49', dark: '#0c2742' } });
        trunk(g, 'b1k1', { x: 1760, w: 58, y: 664, lean: -34, bend: 10, col: '#123c5e', core: '#0c2b46', lit: '#6fb4d6', litW: 0.1, side: 1, frost: ['#5aa9cf', 220, 0.08], fk: 0.75 }); trunk(g, 'b1k2', { x: 1880, w: 30, y: 662, lean: -44, bend: -8, col: '#144064', core: '#0c2b46', lit: '#6fb4d6', litW: 0.12, side: 1, frost: ['#5aa9cf', 190, 0.08], fk: 0.7 });
        trunk(g, 'b1k3', { x: 40, w: 46, y: 668, lean: -30, bend: 9, col: '#103652', core: '#0c2b46', lit: '#5fa8cc', litW: 0.1, side: 1, frost: ['#4b98c4', 200, 0.08], fk: 0.7 });
        fringe(g, 'b1kb', [1742, 230], [1662, 262], { col: '#0f3049', k: 1.1, n: 6 }); fringe(g, 'b1kc', [1890, 260], [1964, 290], { col: '#0f3049', k: 1, n: 6 });
        for (const [x, k, a] of b1Poles) at(g, x, 662, k, (c) => telegraph(c, { snow: STORM, ground: '#2a74a5' }), a);
        const cut = ground(g, [[-40, 668], [120, 658], [320, 664], [540, 654], [760, 662], [1000, 652], [1240, 660], [1500, 650], [1760, 658], [2020, 650], [2340, 656]], 840, { c: ['#317fae', '#236897', '#194f7c'], lit: '#8ecae5', litA: 0.55, lip: 9, lipB: 4, under: [{ mass: [[[100, 690], [360, 676], [560, 692], [330, 706]], [[900, 688], [1200, 672], [1440, 690], [1160, 704]], [[1660, 684], [1960, 670], [2200, 688], [1900, 702]]], blur: 10, color: '#17507d', a: 0.7, spray: 0.65, dot: 1.2 }] });
        for (const [k, a, b, n] of [['b1s1', [240, 664, 4], [420, 662], 12], ['b1s2', [1420, 656, 4], [1580, 654], 12], ['b1s3', [2080, 654, 4], [2200, 654], 9]]) stubble(g, k, a, b, n, 26, '#10344f');
    }
    function b1Line(g) {    // 0.86: the line, half buried, side on
        const E = eye(0, 478, 1400, 1), cut = ground(g, [[-40, 698], [180, 690], [420, 696], [660, 688], [900, 695], [1160, 686], [1420, 694], [1700, 686], [1980, 693], [2240, 687], [2560, 692]], 900, { c: ['#2c79a9', '#1f6192', '#174d7a'], m: 0.35, lit: '#7cc0dc', litA: 0.5, lip: 7, lipB: 3 });
        rails(g, E, Array.from({ length: 13 }, (_, i) => [-0.4 + i * 0.96, 5.72 + 0.05 * Math.sin(i * 1.7)]), cut, { every: 0.62, high: 0.085, bare: 0.66, shine: 0.009, seed: 'b1rails', gauge: 0.62, t: { bed: '#1b5786', cover: '#256d9d', ridge: '#8ecae5', shade: '#103a5c', steel: '#0b2338', shine: '#a9dcf0' } });
        // the wind has thrown tongues of snow over it
        for (const [x, y, w, h] of [[300, 742, 330, 56], [1010, 744, 420, 62], [1560, 740, 280, 48], [2170, 744, 380, 58]]) P.form(g, [[x - w * 0.62, y + 60, 1], [x - w * 0.5, y + 6], [x - w * 0.27, y - h * 0.5], [x - w * 0.02, y - h], [x + w * 0.13, y - h * 0.82], [x + w * 0.27, y - h * 0.3], [x + w * 0.42, y - h * 0.02], [x + w * 0.66, y + 60, 1]], { fill: '#2b77a7', grain: 0.24, dot: 0.85, layers: [
            { grad: [0, y - h, 0, y + 40, [[0, '#3583b2'], [1, '#1d5c8b']]] }, { edge: [-26, 6], blur: 16, color: '#174b76', a: 0.65, spray: 0.55, dot: 1.1 }, { edge: [5, -9], blur: 5, color: '#8ecae5', a: 0.75, spray: 0.75, dot: 1.1 }] });
    }
    function b1Walk(g) {    // 1: the snow she treads
        ground(g, [[-40, 756], [160, 748], [400, 757], [640, 750], [880, 758], [1120, 749], [1380, 757], [1640, 748], [1900, 756], [2180, 749], [2440, 757], [2700, 750]], 960, { c: ['#2a76a6', '#1b5a8a', '#113d63'], m: 0.3, lit: '#9ad0e6', litA: 0.6, lip: 6, lipB: 3, under: [
            { mass: [[[-40, 800], [260, 788], [520, 806], [280, 824], [-40, 830]], [[760, 800], [1080, 784], [1340, 804], [1060, 822]], [[1560, 796], [1900, 782], [2140, 802], [1860, 820]], [[2300, 796], [2560, 786], [2700, 790], [2700, 822], [2480, 820]]], blur: 9, color: '#144670', a: 0.7, spray: 0.65, dot: 1.2 }] });
        for (const [x, y, h, k] of [[180, 768, 92, 0.09], [820, 772, 86, -0.1], [1480, 769, 96, 0.07], [2120, 772, 88, -0.08]]) stake(g, x, y, h, k, 1, { ground: '#2a74a5', col: '#0f2d47' });
        for (const [k, a, b, n] of [['b1w1', [360, 768, 4], [470, 764], 12], ['b1w2', [1190, 768, 5], [1320, 766], 14], ['b1w3', [1840, 764, 4], [1960, 768], 12]]) stubble(g, k, a, b, n, 34, '#0c2740', 1.2);
    }
    function b1Near(g) {    // 1.4: a drift between her and us
        ground(g, [[-60, 850], [200, 862], [460, 846], [760, 868], [1060, 850], [1380, 870], [1700, 848], [2040, 868], [2400, 850], [2760, 866], [3100, 852]], 960, { c: ['#164a75', '#0f3556', '#09213a'], lit: '#5aa6cc', litA: 0.7, lip: 12, lipB: 6 });
        for (const [k, a, b, n] of [['b1n1', [120, 866, 0], [340, 862], 20], ['b1n2', [900, 868, 0], [1080, 862], 16], ['b1n3', [1640, 862, 0], [1860, 866], 20], ['b1n4', [2460, 862, 0], [2640, 866], 16]]) stubble(g, k, a, b, n, 58, '#07172a', 1.5);
    }
    // near black things that sweep past, six times as fast (a trunk an arm's length from us): [x of their middle, half width, painter]
    const B1F = 6, b1Front = [
        [40, 260, (c) => { giant(c, 'b1g0', [[-90, 940, 1], [-72, 700], [-80, 400], [-72, -40, 1], [58, -40, 1], [66, 300], [60, 560], [82, 780], [118, 940, 1]], 1, { n: 7000 }); bough(c, 'b1gb0', [52, 190], [210, 214], { arch: 18, th: 20 }); }],
        [3630, 250, (c) => { giant(c, 'b1g1', [[-76, 940, 1], [-54, 760], [-46, 430], [-60, 160], [-54, -40, 1], [44, -40, 1], [40, 200], [54, 470], [50, 760], [74, 940, 1]], 1, { n: 7000 }); bough(c, 'b1gb1', [46, 150], [196, 170], { arch: 14, th: 17 }); }]];
    // one hole a boot has left, its middle at (0, 0); v 0 … 3
    const print = (g, v) => once(g, 'print' + v, [-46, -24, 50, 26], (c) => { const r = Motion.rng('print' + v), j = (q = 5) => (r() - 0.5) * q; over(c, box(-45, -23, 49, 25), [
            { mass: [[-34 + j(), 7], [-18, 13], [8, 14 + j(3)], [30, 9], [40 + j(), 3], [36, 10], [14, 19], [-20, 18]], blur: 3, color: '#4592bd', a: 0.42, spray: 0.7, dot: 1 },
            { mass: [[-30 + j(), 2], [-24, -5], [-6, -8 + j(3)], [12, -7], [25 + j(), -3], [27, 4], [12, 9 + j(3)], [-8, 10], [-24, 8]], blur: 1.4, color: '#0d3354', a: 1, spray: 0.35, dot: 1 }, { mass: [[-20, 4], [0, 6], [18, 4], [10, 9], [-10, 9]], blur: 1.6, color: '#1d5a88', a: 0.8, spray: 0.4 },
            { mass: [[20, -5], [27 + j(3), -10], [37, -6 + j(2)], [40, 0], [30, 1]], blur: 2.4, color: '#5fb0d4', a: 0.4, spray: 0.7 }]); });
    Crossing.B1 = function (g, t, env, o = {}) {
        const cam = B1.cam(t), slide = (f, fn) => { g.save(); g.translate(-cam * f, 0); fn(g); g.restore(); }, fl = (o.k ?? 1) * Film.flick(t), kx = B1.x(t), L = o.lamp ?? [kx + 118, 545], R = 170 + 250 * fl, W = Math.min(1, 1.7 * fl);
        slide(0.13, (c) => Film.plate(c, env, 'b1Back', b1Back, { box: [-40, -20, 1820, 780] }));
        slide(0.3, (c) => powder(c, t, [[1900, 500, 900, 1.3, 1.4, 0.1, 0.5], [1300, 420, 900, 1.4, 1.7, 0.6, 0.35], [900, 560, 900, 1.2, 1.2, 0.35, 0.6]]));
        slide(0.38, (c) => Film.plate(c, env, 'b1Mid', b1Mid, { box: [-40, -30, 2120, 800] }));
        slide(0.66, (c) => {
            const cup = ([x, k, a], i) => { const [p, q] = [TEL[i][0] * k, TEL[i][1] * k]; return [x + p * Math.cos(a) - q * Math.sin(a), 662 + p * Math.sin(a) + q * Math.cos(a)]; };
            const P2 = [[-420, 1.25, -0.04], ...b1Poles, [2760, 1.25, 0.04]];
            Film.plate(c, env, 'b1Bank', b1Bank, { box: [-40, -30, 2300, 880] }); relit(c, env, 'b1Bank', b1Bank, [-40, -30, 2300, 880], L[0] + cam * 0.66, L[1], R * 0.92, 0.8 * W);
            for (let k = 0; k < P2.length - 1; k++) for (const i of [0, 1, 3]) wire(c, cup(P2[k], i), cup(P2[k + 1], i), 15 + i * 7, t, { wind: 3, ph: i * 1.1 + k * 2, w: 1.7, col: '#0c2b45', a: 0.9 });
        });
        slide(0.86, (c) => { Film.plate(c, env, 'b1Line', b1Line, { box: [-40, 640, 2360, 260] }); relit(c, env, 'b1Line', b1Line, [-40, 640, 2360, 260], L[0] + cam * 0.86, L[1] + 60, R, 0.95 * W); powder(c, t, [[2400, 712, 900, 0.9, 1.1, 0.3, 0.8], [1700, 706, 900, 1, 1.25, 0.8, 0.8], [1200, 716, 900, 0.9, 1.05, 0.55, 0.8]]); });
        slide(1, (c) => {
            Film.plate(c, env, 'b1Walk', b1Walk, { box: [-40, 640, 2300, 320] }); relit(c, env, 'b1Walk', b1Walk, [-40, 640, 2300, 320], L[0] + cam, L[1] + 110, R * 1.05, W); gold(c, L[0] + cam, L[1], 190, fl); o.people?.(c, 'walk'); });
        powder(g, t, [[1700, 770, 1500, 1.1, 0.95, 0.15, 0.8], [1500, 800, 1500, 1.2, 1.1, 0.62, 0.75], [1100, 786, 1200, 1, 1.0, 0.4, 0.65]]);
        slide(1.4, (c) => Film.plate(c, env, 'b1Near', b1Near, { box: [-60, 780, 2560, 180] }));
        driven(g, t, 300, { seed: 'b1d', a: 0.6, avoid: o.avoid }); Film.snow(g, t, env, { n: 420, wind: 1.7, fall: 0.8, near: 12, seed: 'b1', avoid: o.avoid, warm: [[L[0], L[1], 240]] });
        slide(B1F, (c) => b1Front.forEach(([x, w, fn], i) => { if (x + w < B1F * cam || x - w > B1F * cam + 1600) return; at(c, x, 0, 1, (q) => Film.plate(q, env, 'b1Front' + i, fn, { box: [-w, -40, 2 * w, 980] })); }));
        powder(g, t, [[1750, 640, 1900, 2.5, 0.72, 0.2, 0.45], [1750, 240, 1900, 2.3, 0.8, 0.7, 0.35]]);
    };

    // --- E3: the last image, very wide and from above --------------------------------------------------------------
    // Horizon y 440. The barrier's post (694, 640), down; the hut, dark, (522, 654); the village x 110 … 440 on y 470 … 506;
    // the train asleep, its buffers on (1236, 520). Calm, for the title: x 290 … 1310, y 90 … 340.
    const E3 = { bar: [694, 640, 0.53], hut: [522, 654, 0.48], sig: [1094, 575, 0.31], train: [1236, 520, 0.38], eye: eye(800, 440, 1400, 6) };
    const LATE = ['#2f78a8', '#17496f', '#5fa8cc', '#a9d8e8'];
    // [x, y of its snow, width, height of the wall, lean, chimney 0..1, windows [[u, v] …], how far 0..1, long roof?]
    const HOUSES = [
        [196, 472, 40, 34, 2, 0.7, [[0.28, 0.5], [0.72, 0.5]], 0.75, 1], [278, 468, 28, 62, -3, 0.3, [[0.5, 0.2], [0.5, 0.52]], 0.8, 0], [352, 471, 46, 30, 2, 0.25, [[0.24, 0.5], [0.5, 0.5], [0.78, 0.5]], 0.8, 1],
        [134, 488, 50, 50, -4, 0.7, [[0.3, 0.3], [0.68, 0.3], [0.3, 0.72]], 0.4, 0], [224, 484, 34, 66, 4, 0.3, [[0.5, 0.16], [0.36, 0.48], [0.5, 0.8]], 0.45, 0], [312, 486, 62, 34, -2, 0.74, [[0.16, 0.5], [0.4, 0.5], [0.84, 0.5]], 0.4, 1], [410, 484, 38, 54, -4, 0.68, [[0.5, 0.26], [0.34, 0.7], [0.7, 0.7]], 0.45, 0],
        [176, 504, 64, 38, 2, 0.22, [[0.2, 0.52], [0.44, 0.52], [0.8, 0.52]], 0.12, 1], [262, 506, 44, 44, 4, 0.68, [[0.3, 0.4], [0.7, 0.42]], 0.05, 0]];
    function house(g, i) {
        const [x, y, w, h, l, ch, win, q, long] = HOUSES[i], a = x - w / 2, b = x + w / 2, T = y - h, k = 0.75 + 0.35 * (1 - q), dark = P.mix('#0c2540', '#1d5380', q), sn = [P.mix('#2f78a8', '#3f8fbc', q), P.mix('#154468', '#1f6192', q), '#7cc0dc', '#b9dfee'];
        const tL = [a - 3 + l, T], tR = [b + 3 + l, T - 1], rise = long ? 26 * k : w * 0.95 + 8, top = [x + l * 1.6 - 2, T - rise], cx = lerp(tL[0], tR[0], ch) + l * 0.4, ct = T - rise * (long ? 1 : 0.55) - 13 * k;
        P.form(g, [[cx - 3.4 * k, T - 4, 1], [cx - 2.8 * k, ct, 1], [cx + 3.8 * k, ct - 1, 1], [cx + 4 * k, T - 4, 1]], { fill: dark, grain: 0.15, layers: [{ edge: [1.4, 0], blur: 0.6, color: '#4b98c4', a: 0.5 }] });
        const wall = long ? [[a, y + 4, 1], [...tL, 1], [...tR, 1], [b, y + 4, 1]] : [[a, y + 4, 1], [...tL, 1], [...top, 1], [...tR, 1], [b, y + 4, 1]];
        P.form(g, wall, { fill: dark, grain: 0.18, layers: [
            { paint: (c) => { for (let u = 0.1; u < 1; u += 0.13) P.line(c, [[lerp(a, b, u), y], [lerp(tL[0], tR[0], u), long ? T : T - rise * 0.6]], 0.7, '#071729', 0.55, 0.5, 0.8); if (!long) P.line(c, [[tL[0], T + 1], [tR[0], T]], 1.6, '#071729', 0.8, 0.5, 0.8); } }, { edge: [2.4, 0], blur: 1.2, color: '#4b98c4', a: 0.45, spray: 0.5 },
            { mass: win.map(([u, v]) => P.ell(lerp(a, b, u) + l * (1 - v), lerp(T, y, v) + 4, 7 * k, 8 * k)), blur: 4, color: '#c8742c', a: 0.5 }, { edge: [0, 6], blur: 4, color: '#c8803c', a: 0.4 }] });
        if (long) { const X = lerp(a, b, 0.62) + l * 0.3; P.form(g, [[X - 4 * k, y + 3, 1], [X - 4 * k, y - 15 * k], [X, y - 17 * k], [X + 4 * k, y - 15 * k], [X + 4 * k, y + 3, 1]], { fill: '#071729', grain: 0.1, layers: [{ edge: [-1, 0], blur: 0.4, color: '#c8803c', a: 0.6 }] }); }
        for (const [u, v] of win) { const X = lerp(a, b, u) + l * (1 - v), Y = lerp(T, y, v), ww = 3.4 * k, wh = 4.9 * k; poly(g, [[X - ww - 1.2, Y - wh - 1], [X + ww + 1.2, Y - wh - 1.5], [X + ww + 1.2, Y + wh + 1.4], [X - ww - 1.2, Y + wh + 1.4]], '#071729'); P.form(g, [[X - ww, Y - wh, 1], [X + ww, Y - wh - 0.4, 1], [X + ww, Y + wh, 1], [X - ww, Y + wh, 1]], { fill: '#ffbf60', grain: 0, layers: [{ mass: P.ell(X, Y + 1, ww * 0.8, wh * 0.7), blur: 1.2, color: '#fff0c4' }] }); g.fillStyle = '#4a2414'; g.fillRect(X - 0.4, Y - wh, 0.8, wh * 2); g.fillRect(X - ww, Y - 0.9, ww * 2, 0.8); P.line(g, [[X - ww - 2, Y + wh + 1.4], [X, Y + wh + 0.8], [X + ww + 2, Y + wh + 1.4]], 1.8, '#7cc0dc', 0.9, 0.5, 0.4); }
        if (long) { cap(g, [[tL[0] - 8 * k, T + 5 * k], [tL[0] - 10 * k, T - 2 * k], [tL[0] + 2, T - rise * 0.62], [tL[0] + 10 * k, T - rise - 6 * k], [x + l, T - rise - 9 * k], [tR[0] - 9 * k, T - rise - 7 * k], [tR[0] - 1, T - rise * 0.55], [tR[0] + 9 * k, T - 2 * k], [tR[0] + 7 * k, T + 5 * k], [lerp(tL[0], tR[0], 0.72), T + 2 * k], [lerp(tL[0], tR[0], 0.45), T + 5 * k], [lerp(tL[0], tR[0], 0.2), T + 2 * k]], { t: sn, k: 0.6 }); icicles(g, 'hs' + i, [tL[0], T + 4 * k], [tR[0], T + 4 * k], 7, 6 * k, 0.9); }
        else cap(g, [[tL[0] - 6 * k, T + 5 * k], [tL[0] - 8 * k, T - 3 * k], [lerp(tL[0], top[0], 0.5) - 7 * k, lerp(T, top[1], 0.5) - 6 * k], [top[0] - 3, top[1] - 12 * k], [top[0] + 5 * k, top[1] - 9 * k], [lerp(tR[0], top[0], 0.5) + 7 * k, lerp(T, top[1], 0.5) - 6 * k], [tR[0] + 8 * k, T - 3 * k], [tR[0] + 6 * k, T + 5 * k], [tR[0] - 2, T + 1], [top[0] + 1, top[1] + 6 * k, 1], [tL[0] + 2, T + 1]], { t: sn, k: 0.5 });
        cap(g, [[cx - 5.4 * k, ct + 1.6], [cx - 3 * k, ct - 4.4 * k], [cx + 2 * k, ct - 5.6 * k], [cx + 6 * k, ct - 2 * k], [cx + 5.6 * k, ct + 1]], { t: sn, k: 0.3 });
        drift(g, [[a - 12, y + 9], [a - 2, y - 1], [x - w * 0.1, y + 2], [b + 2, y - 4], [b + 13, y + 9], [x, y + 13]], [P.mix('#2a70a0', '#3a89b7', q), P.mix('#1b5583', '#2a74a5', q), '#8ecae5'], { k: 0.3 });
    }
    // rows of tall firs, one behind the other: what the wood looks like from its own height
    function row(g, seed, x0, x1, y, h, w, col, foot, lit, gap) { const r = Motion.rng(seed), A = []; for (let x = x0; x < x1; x += w * (gap ?? 0.62) * (0.6 + 0.8 * r())) A.push([x, y + 5 * r(), w * (0.7 + 0.6 * r()), h((x - x0) / (x1 - x0), x) * (0.72 + 0.5 * r())]); for (const [x, yy, ww, hh] of A.sort((a, b) => a[1] - b[1])) spire(g, x, yy, ww, hh, col, foot, lit); }
    function e3Back(g) {
        P.form(g, box(-60, -60, 1660, 960), { fill: '#17497a', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, -40, 0, 470, [[0, '#0b2645'], [0.4, '#123f69'], [0.75, '#1f6090'], [1, '#3380af']]] },
            { mass: [[-80, 340], [200, 300], [520, 330], [800, 352], [1100, 330], [1400, 300], [1700, 350], [1700, 480], [-80, 480]], blur: 60, color: '#4591bb', a: 0.55, spray: 0.1 },
            { mass: [[-80, -80], [340, -80], [220, 160], [-80, 330]], blur: 110, color: '#081d38', a: 0.75 }, { mass: [[1280, -80], [1700, -80], [1700, 380], [1420, 170]], blur: 110, color: '#081d38', a: 0.75 }] });
        row(g, 'e3r0', -40, 1660, 458, (u) => 74 + 40 * Math.sin(u * 9 + 1) ** 2 + 70 * Math.abs(u - 0.5), 34, '#2c74a4', '#4591bb');
        row(g, 'e3r1', -40, 620, 466, (u) => 150 - 70 * u, 44, '#216190', '#3a86b4', '#3a86b4'); row(g, 'e3r2', 980, 1660, 466, (u) => 90 + 110 * u, 46, '#216190', '#3a86b4', '#3a86b4');
        ground(g, [[-60, 462], [160, 456], [420, 462], [700, 456], [960, 462], [1240, 456], [1660, 460]], 760, { c: ['#4592bd', '#3380af', '#266c9c'], lit: '#7cc0dc', litA: 0.5, lip: 7, lipB: 4 });
    }
    // the village, over the second hill: everything of it is drawn in its own old place and put there small. VIL: [x, y, size]
    const VIL = [96, 158, 0.56];
    function far(g) {
        // the hill it stands on, already in the colour of the air
        ground(g, [[-60, 470], [40, 452], [130, 440], [240, 436], [350, 441], [440, 452], [560, 470], [700, 486]], 620, { c: ['#4a97c1', '#3a88b5', '#2f79a8'], lit: '#8ecae5', litA: 0.5, lip: 5, lipB: 3 });
        g.save(); g.translate(VIL[0], VIL[1]); g.scale(VIL[2], VIL[2]);
        row(g, 'e3v0', 70, 500, 482, (u) => 92 - 26 * u, 34, '#18507c', '#2c77a6', '#3a86b4', 1.3);
        P.glow(g, 280, 462, 300, '#e09c48', 0.5, 0.5);
        ground(g, [[60, 484], [170, 474], [300, 470], [420, 476], [520, 486]], 520, { c: ['#4592bd', '#3380af', '#2a74a5'], lit: '#8ecae5', litA: 0.4, lip: 4, lipB: 3 });
        for (let i = 0; i < 3; i++) house(g, i); for (const [x, y, w, h] of [[238, 476, 22, 74], [316, 474, 20, 60], [388, 476, 24, 82], [160, 478, 22, 70]]) spire(g, x, y, w, h, '#1b5480', '#2c77a6', '#4b98c4');
        for (let i = 3; i < 7; i++) house(g, i); for (const [x, y, w, h] of [[96, 496, 40, 128], [270, 490, 24, 70], [366, 494, 30, 96], [444, 496, 34, 112]]) spire(g, x, y, w, h, '#154468', '#236897', '#4b98c4');
        for (let i = 7; i < 9; i++) house(g, i); for (const [x, y, w, h] of [[120, 512, 30, 74], [222, 512, 24, 58], [308, 512, 32, 92], [482, 508, 44, 126], [62, 520, 60, 186]]) spire(g, x, y, w, h, '#0f3352', '#1b5583', '#4b98c4');
        g.restore();
        // the air between: a thin veil of blue, thicker at the foot
        P.form(g, [[96, 470], [110, 380], [180, 330], [280, 330], [380, 372], [420, 470], [260, 476]], { fill: '#3380af00', grain: 0, layers: [{ mass: [[90, 480], [100, 420], [250, 400], [400, 420], [430, 480]], blur: 16, color: '#3f8fbc', a: 0.3 }] });
        // the way home comes over the hill and goes in among the houses
        P.line(g, [[392, 482], [360, 470], [322, 461], [290, 452], [270, 446]], 3.2, '#2a6f9f', 0.75, 0.8, 0.35);
        // between: a line of wood, a hill, and the edge of the wood they crossed
        row(g, 'e3k0', -50, 330, 500, (u) => 58 - 20 * u, 26, '#246795', '#3a86b4', '#4b98c4', 0.6); row(g, 'e3k1', 420, 760, 498, (u) => 34 + 26 * Math.sin(u * 7) ** 2, 22, '#2a6f9f', '#3f8fbc', '#4b98c4', 0.75);
        ground(g, [[-60, 498], [80, 488], [220, 486], [340, 494], [470, 503], [640, 500], [800, 512]], 640, { c: ['#4592bd', '#3380af', '#2a74a5'], lit: '#8ecae5', litA: 0.5, lip: 5, lipB: 3 });
        P.line(g, [[470, 534], [446, 522], [420, 512], [398, 504], [386, 498]], 4.4, '#246a99', 0.8, 0.8, 0.45);
        row(g, 'e3k2', -50, 372, 534, (u) => 104 - 46 * u, 38, '#184f7b', '#2c77a6', '#3f8ab6', 0.62); row(g, 'e3k3', 500, 690, 528, (u) => 44 + 22 * Math.sin(u * 5 + 1), 26, '#1f5d8b', '#3380af', '#4b98c4', 0.8);
    }
    function e3Mid(g) {
        const E = E3.eye;
        far(g);
        // the wood on the right, and in it the train
        for (const [x, w, lean] of [[1326, 12, 14], [1372, 16, -10], [1424, 10, 18], [1512, 14, -14]]) trunk(g, 'e3t' + x, { x, w, y: 510, lean, top: -80, taper: 0.7, bend: 6, col: '#1b5380', fade: ['#2f7aa9', 0.35, 0.7], lit: '#3a86b4', litA: 0.5, litW: 0.16, side: -1 });
        for (const [x, w, lean] of [[1344, 22, -14], [1462, 32, 12], [1556, 26, -12]]) trunk(g, 'e3u' + x, { x, w, y: 516, lean, top: -80, taper: 0.76, bend: 8, col: '#123d60', core: '#0c2d4a', fade: ['#236594', 0.25, 0.6], lit: '#4b98c4', litA: 0.6, litW: 0.14, side: -1, frost: ['#4b98c4', 90, 0.1], fk: 0.45 });
        fringe(g, 'e3tb', [1338, 150], [1290, 176], { col: '#0f3352', k: 0.8, n: 5 }); fringe(g, 'e3tc', [1450, 240], [1408, 262], { col: '#0f3352', k: 0.7, n: 5 });
        row(g, 'e3w0', 1290, 1660, 506, (u) => 130 + 90 * u, 46, '#184f7b', '#2c77a6', '#3a86b4', 0.8);
        const cut = ground(g, [[-60, 536], [120, 528], [300, 526], [480, 526], [680, 520], [860, 512], [1040, 518], [1240, 508], [1440, 514], [1660, 504]], 960, { c: ['#4289b2', '#32779f', '#225a80'], m: 0.35, lit: '#86c8e4', litA: 0.5, lip: 6, lipB: 3, under: [
            { mass: [[430, 560], [700, 540], [1000, 548], [1130, 600], [1060, 690], [860, 780], [560, 800], [330, 720]], blur: 44, color: '#4593c0', a: 0.7, spray: 0.5, dot: 1.2 },
            { mass: [[[-60, 590], [80, 572], [260, 584], [380, 610], [220, 640], [-60, 650]], [[1180, 580], [1380, 560], [1660, 570], [1660, 660], [1420, 640], [1250, 622]], [[-60, 720], [160, 690], [360, 720], [470, 780], [560, 960], [-60, 960]], [[1000, 740], [1240, 700], [1660, 720], [1660, 960], [820, 960], [880, 820]]], blur: 20, color: '#22597f', a: 0.7, spray: 0.6, dot: 1.2 }] });
        // the trodden way of that night, from the train to the first houses
        const WAY = [[1206, 534], [1130, 562], [1020, 588], [900, 606], [780, 618], [670, 614], [590, 598], [530, 574], [492, 552], [470, 534]], wd = [4, 6, 8, 10, 11, 11, 9, 7, 5.5, 4];
        over(g, cut, [{ mass: [...WAY.map(([x, y], i) => [x, y - wd[i]]), ...WAY.map(([x, y], i) => [x, y + wd[i]]).reverse()], blur: 4, color: '#1f6191', a: 0.75, spray: 0.65, dot: 1.1 }, { paint: (c) => { const r = Motion.rng('e3way'), Q = dense(WAY, 60); c.fillStyle = '#123f65'; Q.forEach(([x, y], i) => { const k = lerp(0.5, 1, clamp((y - 510) / 110)), v = (r() + r() - 1) * 11 * k; if (r() < 0.85) { c.beginPath(); c.ellipse(x + 3 * r(), y + v, 3 * k, 1.3 * k, 0.1, 0, TAU); c.fill(); } }); }, blur: 0.5, a: 0.85, spray: 0.3 }]);
        rails(g, E, [[34, 116], [26, 88], [17, 64], [8.5, 48], [0, 38.5], [-8, 32.5], [-16, 28], [-26, 24.5]], cut, { gauge: 1.9, every: 2.4, high: 0.22, bare: 0.72, beat: 0.2, blur: 4, t: { bed: '#1d5a88', cover: '#2c77a7', ridge: '#86c8e4', shade: '#113a5c', steel: '#0f2f4a', shine: '#a9dcf0' } });
        for (const [x, y, h, k, s] of [[980, 690, 32, -0.08, 1], [1090, 756, 46, 0.09, 1], [640, 700, 34, -0.1, 1]]) stake(g, x, y, h, k, s, { ground: '#2c77a7' });
        for (const [x, y, k, col] of [[1186, 534, 0.17, '#1f5a88'], [1150, 548, 0.22, '#1a4f7a']]) at(g, x, y, k, (q) => telegraph(q, { snow: LATE, col, ground: '#317fae' }));
        // the train, asleep
        at(g, E3.train[0] - 1118 * E3.train[2], E3.train[1] - 560 * E3.train[2], E3.train[2], asleep);
        drift(g, [[1174, 538], [1196, 522], [1222, 514], [1254, 515], [1292, 520], [1350, 517], [1410, 522], [1470, 540], [1320, 556]], ['#317fae', '#1f6192', '#8ecae5'], { k: 0.35, side: -1 }); drift(g, [[1330, 538], [1372, 518], [1420, 512], [1480, 518], [1530, 540], [1430, 552]], ['#2c77a7', '#1d5c8a', '#7cbcd8'], { k: 0.35, side: -1 });
        for (const [x, y, w, h] of [[1352, 552, 74, 176], [1452, 548, 84, 220]]) fir(g, 'e3f' + x, { x, y, w, h, side: -1, lean: -4, k: 0.55, c: { snow: '#236594', shade: '#154670', lit: '#7cbcd8', top: '#3a82ae', low: '#1d5a88', under: '#0f2d49', dark: '#0c2540' } });
        drift(g, [[1282, 566], [1306, 544], [1326, 533], [1352, 535], [1380, 532], [1402, 546], [1424, 566], [1350, 576]], ['#2c77a7', '#1d5c8a', '#7cbcd8'], { k: 0.5, side: -1 }); drift(g, [[1376, 566], [1402, 540], [1424, 528], [1452, 530], [1484, 527], [1508, 543], [1534, 566], [1452, 577]], ['#2b75a5', '#1d5c8a', '#7cbcd8'], { k: 0.5, side: -1 });
        // the crossing
        at(g, 452, 642, 0.4, (c) => forked(c, { col: '#123a5c', side: 1, lit: '#5fa8cc', snow: LATE, whole: true, ground: '#2f7aab' }));
        fir(g, 'e3fa', { x: 372, y: 648, w: 92, h: 190, side: 1, lean: 5, k: 0.6, flip: true, c: { snow: '#286b99', shade: '#174a75', lit: '#7cbcd8', top: '#3a82ae', low: '#205d8b', under: '#0f2a44', dark: '#0c2338' } }); drift(g, [[300, 666], [322, 640], [344, 627], [374, 630], [404, 626], [426, 641], [448, 667], [372, 678]], ['#2a72a2', '#1a527e', '#6fb4d6'], { k: 0.4 });
        at(g, ...E3.hut, (c) => hut(c, { lit: 0, snow: ['#4c9cc6', '#1c5682', '#a3d5e8', '#dff2f8'], ground: '#317fae' }));
        at(g, ...E3.sig, (c) => signal(c, { snow: LATE, ground: '#2f7aab' }));
        for (const [k, a, b, n, h] of [['e3s1', [830, 690, 2], [900, 690], 9, 14], ['e3s2', [250, 720, 3], [320, 726], 10, 20], ['e3s3', [1170, 640, 2], [1230, 640], 8, 14]]) stubble(g, k, a, b, n, h, '#10344f', 0.8);
    }
    // the train with nobody in it: the same drawing, and every pane of it that was lit is now cold glass
    function asleep(g) {
        const m = g.getTransform(), k = Math.hypot(m.a, m.b), x0 = 1000, y0 = 180, c = document.createElement('canvas'); c.width = Math.ceil(560 * k); c.height = Math.ceil(420 * k);
        const q = c.getContext('2d', { willReadFrequently: true }); q.scale(k, k); q.translate(-x0, -y0); Train.draw(q);
        const I = q.getImageData(0, 0, c.width, c.height), d = I.data, at = (i) => [x0 + (i % c.width) / k, y0 + Math.floor(i / c.width) / k];
        for (let i = 0; i < d.length / 4; i++) {
            const j = i * 4; if (!d[j + 3]) continue; const [x, y] = at(i), R = d[j], G = d[j + 1], B = d[j + 2], warm = Math.hypot(x - 1118, y - 372) < 23 ? 1 : clamp((R - B - 4) / 26); if (!warm || (y > 512 && x < 1206)) continue;      // the buffer beam keeps its red
            const v = 0.16 + 0.2 * clamp((R + G) / 510), lampGlass = Math.hypot(x - 1118, y - 372) < 27, a = lampGlass ? [18, 40, 60] : [10, 30, 47], b = lampGlass ? [78, 122, 150] : [70, 122, 156], u = lampGlass ? 0.15 + 0.5 * clamp((1118 - x + 372 - y) / 44) : v;
            for (let e = 0; e < 3; e++) d[j + e] = Math.round(lerp(d[j + e], lerp(a[e], b[e], u), warm));
        }
        q.putImageData(I, 0, 0); g.drawImage(c, x0, y0, c.width / k, c.height / k);
    }
    function e3Front(g) {
        // the frame: two walls of near black, low enough to leave the village and the train alone
        fir(g, 'e3b1', { x: 6, y: 850, w: 270, h: 470, side: 1, lean: 10, k: 1.3, litA: 0.8, c: { snow: '#10365a', top: '#184a73', shade: '#0a2440', lit: '#4b98c4', low: '#0c2c4a', under: '#071829', dark: '#061320' } });
        fir(g, 'e3b2', { x: 1572, y: 800, w: 270, h: 560, side: -1, lean: -8, k: 1.3, litA: 0.8, flip: true, c: { snow: '#10365a', top: '#184a73', shade: '#0a2440', lit: '#4b98c4', low: '#0c2c4a', under: '#071829', dark: '#061320' } });
        giant(g, 'e3g1', [[-60, 960, 1], [-60, -60, 1], [22, -60, 1], [18, 260], [28, 560], [46, 800], [80, 960, 1]], 1, { n: 4000 }); giant(g, 'e3g2', [[1522, 960, 1], [1556, 780], [1572, 500], [1562, 220], [1572, -60, 1], [1660, -60, 1], [1660, 960, 1]], -1, { n: 4000 });
        bough(g, 'e3bo', [18, 130], [190, 164], { arch: 18, th: 19 }); bough(g, 'e3bo2', [1566, 84], [1404, 112], { arch: 18, th: 18, side: -1 });
        ground(g, [[-60, 818], [120, 806], [330, 832], [560, 868], [800, 884], [1050, 872], [1290, 834], [1480, 806], [1660, 800]], 970, { c: ['#174b75', '#0f3556', '#09213a'], lit: '#4f9dc4', litA: 0.75, lip: 11, lipB: 6 });
        stubble(g, 'e3n1', [170, 822, 0], [350, 842], 18, 44, '#07172a', 1.3); stubble(g, 'e3n2', [1240, 850, 0], [1440, 814], 20, 46, '#07172a', 1.3); stubble(g, 'e3n3', [640, 880, 0], [700, 884], 7, 30, '#07172a', 1.2);
    }
    // a load of snow that lets go of a bough at t0 and falls as dust
    function slide(g, t, seed, x, y, w, t0, fall = 260) {
        const q = t - t0; if (q < 0 || q > 2.6) return; const r = Motion.rng('slide' + seed); g.save(); g.fillStyle = '#b9dfee';
        for (let i = 0; i < 190; i++) { const d = 0.8 * r() ** 1.5, p = q - d, a0 = r(), s = 0.4 + 1.3 * r() ** 4, X = x + (r() - 0.5) * w, vx = (r() - 0.5) * 26, Y = y + fall * (0.55 + 0.75 * a0) * Math.max(0, p) ** 1.5 * (s > 1.5 ? 1.5 : 0.8); if (p < 0) continue; g.globalAlpha = 0.85 * clamp(1 - p / (1.2 + a0)); g.beginPath(); g.ellipse(X + vx * p, Y, s, s * 0.9, 0, 0, TAU); g.fill(); }
        g.globalAlpha = 0.35 * Math.sin(Math.PI * clamp(q / 2.4)); at(g, x, y + 70 * q, 0.2 + 0.12 * q, (c) => rag(c, 1), 1.35); g.restore();
    }
    Crossing.E3 = function (g, t, env, o = {}) {
        const u = (1 - Ease.seg(t, 69, 74.2)) ** 1.6, plane = (grow, fn) => { const s = 1 + grow * u; at(g, 780 * (1 - s), 470 * (1 - s), s, fn); }, fl = Film.flick(t), T2 = Film.twos(t);
        plane(0.012, (c) => Film.plate(c, env, 'e3Back', e3Back, { box: [-60, -60, 1720, 860], res: 1.05 }));
        plane(0.045, (c) => {
            const home = (fn) => at(c, ...VIL, fn);
            home((c) => HOUSES.forEach(([x, y, w, h, l, ch], i) => { if (i === 1 || i === 5 || i === 8) return; at(c, lerp(x - w / 2 - 3, x + w / 2 + 3, ch) + l * 1.4, y - h - 30, 0.42 + 0.03 * (i % 3), (q) => smoke(q, t + i * 5.3, { wind: 0, h: 380 + 40 * (i % 3), a: 0.85 })); }));
            Film.plate(c, env, 'e3Mid', e3Mid, { box: [-60, -60, 1720, 1030], res: 1.06 });
            // all the warmth there is: their windows, and what they throw on the hill
            home((c) => { HOUSES.forEach(([x, y, w, h], i) => { const k = 1 + 0.08 * Math.sin(T2 * 3 + i * 2); P.glow(c, x, y - h * 0.5, 84, '#ffa63c', 0.42 * k); P.glow(c, x, y - h * 0.45, 30, '#ffd68a', 0.42 * k); P.glow(c, x + 6, y + 8, 92, '#ff9a40', 0.3 * k, 0.2); }); P.glow(c, 270, 470, 420, '#ff9e48', 0.2, 0.5); });
            // the train sleeps: the last ember of its lamp goes out while we look, and a thread of steam
            const [tx, ty, ts] = E3.train, em = (1 - Ease.inOut(Ease.seg(t, 69, 71.4))) * (0.9 + 0.1 * Math.sin(T2 * 9)); if (em > 0.01) { P.glow(c, tx, ty - 188 * ts, 34, '#ff8a34', 0.4 * em); P.glow(c, tx, ty - 187 * ts, 9, '#ffb45c', 0.75 * em); }
            at(c, tx, ty - 366 * ts, 0.3, (q) => smoke(q, t + 3, { wind: 0, h: 260, a: 0.22 }));
            at(c, ...E3.sig, (q) => signalLight(q, 0.45)); at(c, ...E3.bar, (q) => barrier(q, 1, { snow: ['#5fb0d4', '#1f5f8e', '#b4dcea', '#e6f4f9'], pale: '#8fc3da', ground: '#2c77a7', lamp: 1 }));
            o.lamp?.(c);
            for (const i of [0, 3]) wire(c, [1186 + TEL[i][0] * 0.17, 534 + TEL[i][1] * 0.17], [1150 + TEL[i][0] * 0.22, 548 + TEL[i][1] * 0.22], 4, t, { w: 0.8, col: '#1a4f7a' });
            o.people?.(c, 'mid');
        });
        plane(0.075, (c) => { Film.plate(c, env, 'e3Front', e3Front, { box: [-60, -60, 1720, 1030], res: 1.08 }); slide(c, t, 'e3', 120, 150, 60, 71.8, 210); });
        Film.snow(g, t, env, { n: 300, wind: -0.03, fall: 0.3, near: 6, seed: 'e3', avoid: o.avoid });
    };

    root.Crossing = Object.assign(Crossing, { places: { A1, B1, E1, E3 }, e1Down, hut, windowGlow, barrier, crank, crankAt, lampAt, swing, signal, signalLight, pole: telegraph, WIN, PIPE, SIG, TEL, smoke, print, relit, gold, plates: { e1Mid }, dense, walker,  powder, spindrift, driven, wire, lights, shed, slide });
})(window);
