// THE VILLAGE: the square (C2, D1), the girl's door (C3), her doorway close (C4), and her tin lantern.
// Sets only: no people are painted here. Everything still is a plate; light, smoke and snow are live.
//
// THE SQUARE · same framing for C2 (shut) and D1 (opening) · scale horizon y 200, camera eye 4.64 m up
//   Village.size(y) = height of a 1.75 m person whose feet are at y: 590 147 · 650 170 · 700 189 · 740 204 · 800 226 · 860 249
//   Village.pt(X, Z, h) metres → scene units · Village.M(y) units per metre at feet line y
//   order: square(g, t, env, S) → thing 'fir' (feet 668) → 'well' (744) → 'sledge' (812) → powder → front (plate) → finish;
//   people go in by their feet line, between the things. Calm snow: x 560–1040, y 690–860.
//   S = { open: [7 × 0..1], shutters: [7 × 0..1] (= open), lit (mean of open), wind 0..1 (Film.storm(t)) }
//   Houses/doors: 0 the girl's · 1 the thinnest · 2 the farthest · 3 the tower, up a flight · 4 the hat · 5 near left · 6 near right
//   door(g, i, open, flick) and shutters(g, i, open, flick) are what square() calls; `open` moves in steps of 1/6.
//   mouth(i, open) the hole to clip somebody who is still inside · foots(i) the middle of its treads · railing(g, i, open) over whoever is on the flight
//   the girl's door wears a wreath and a red bow · tin0(g) her lantern on its nail there (C2) · heartGlow(g, k, flick) somebody close to the light behind it
//   fix(k) one resolution for the sprites while a camera moves, fix() lets go
//
// THE DOOR (C3) · 366 units a metre, eye at y 386 · keeper's feet (1010, 866), 640 tall, facing left · girl on the sill (668, 772), 380 tall
//   doorBack (plate) → bigDoor(open, flick) → tin3(lit, { swing }) → bigLight(open, flick) → knockDust(seconds since a knock) → wreathSnow(seconds since a blow, seed) → people → doorFront (plate) → bough(t, wind) → finish
//   DOOR = the hole in the wall · RING = the knocker's ring · KNOCK = where bare knuckles land, on the last board between wreath and ring · TIN3 = her lantern on its nail
//
// THE DOORWAY (C4) · her crown y 204 (level with the last star cut in the post), chest at the foot of the frame, centre x 800
//   doorwayBack (plate) → doorwayLife(t) → the girl → doorway (plate) → nail → lantern(lit, { swing, k }) → finish
//   NAIL = where the ring hangs · LANTERN_SCALE = Tin's scale here. Once she takes it, stop calling lantern and draw Tin in her hand.
//
// Tin.draw(g, lit 0..1, k flicker): origin at the top of the ring, 60 × 120 figure units (1190 = 1.75 m); Tin.light(g, k) = its halo, drawn before it.
(function (root) {
    const P0 = PaintedLight, TAU = Math.PI * 2, mix = P0.mix, line = P0.line, dot = P0.dot, glow = P0.glow;
    const P = { ...P0, form: (g, pts, o) => P0.form(g, pts, { dot: 0.75, ...o }) };
    let CUR = null, RELIT = false;                                                                      // the house being painted
    const lerp = (a, b, t) => a + (b - a) * t, lp = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)], clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    let FIX = null;                                                                                      // a shot whose camera moves fixes the resolution of the sprites (Village.fix), or every step of the push would paint them all again
    const scaleOf = (g) => { if (FIX) return FIX; const m = g.getTransform(); return Math.max(0.25, Math.round(Math.hypot(m.a, m.b) * 100) / 100); };
    const cached = (g, key, x, y, w, h, fn) => Motion.sprite('village:' + key, { x, y, w, h }, scaleOf(g), fn).draw(g);
    const C1 = (p) => [p[0], p[1], 1];                                                        // a corner
    const GOLD = '#ffc766', PALE = '#fff0c2', AMBER = '#f0953c', EMBER = '#b4521e';
    // Film.finish multiplies the foot of the picture by blue and gold turns olive there: it starts redder, a little for the square ('lights'), more for the door (C3, 'night')
    const redder = (a, b) => (col, y, x = 800) => mix(col, '#ff5f2c', clamp(a * clamp((y - 640) / 230) + b * clamp((Math.hypot(x - 880, y - 414) - 560) / 400))), foot = redder(0.4, 0.34), footN = redder(0.62, 0.5);
    const box = (x0, y0, x1, y1) => [[x0, y0, 1], [x1, y0, 1], [x1, y1, 1], [x0, y1, 1]];

    // =========================================================================================
    // THE SQUARE (C2, D1). One rough perspective for the ground: metres → scene units.
    // =========================================================================================
    const VX = 800, HY = 200, EYE = 4.64, FO = 1100;
    const M = (y) => (y - HY) / EYE;                                                          // units in a metre at a feet line
    const pt = (X, Z, h = 0) => [VX + X * FO / Z, HY + (EYE - h) * FO / Z];                   // metres: across, away, up
    const GX = (x, y) => (x - VX) / M(y), GZ = (y) => FO / M(y);

    function House(o) {
        const m = M(o.y), H = { tilt: 0, flare: 0.1, bow: 0, lean: 0, cc: 1.3, pu: 0, ov: 0.17, drop: 0.12, th: 0.24, d: 0.13, s: 0, fog: 0, jet: 2.15, ...o, m };
        H.at = (u, h) => { const v = Math.max(0, h / H.eave); return [H.x + (u * (1 + H.flare * Math.min(1, v)) + H.lean * v + H.bow * v * v) * m, H.y - h * m + u * H.tilt * m * v]; };
        H.back = (p, d = H.d) => [lerp(p[0], VX, d), lerp(p[1], HY, d)];
        H.slope = (sd, t, k = 1) => { const e = H.ext?.[sd < 0 ? 0 : 1] ?? 0; return H.at((sd * (H.w / 2 + H.ov + e * 0.42) * (1 - t) ** H.cc + H.pu * t) * k, H.eave - H.drop - e + (H.R + H.drop + e) * t); };
        H.q = (u0, h0, u1, h1) => [C1(H.at(u0, h0)), C1(H.at(u1, h0)), C1(H.at(u1, h1)), C1(H.at(u0, h1))];
        const K = (a, b) => mix(a, b, H.fog);
        H.C = { wall: K('#0e2b47', '#2d6f9e'), deep: K('#05111d', '#1b507c'), plank: K('#06182a', '#1f5884'), lit: K('#3f88b2', '#8ccae1'), snow: K('#225f8f', '#5aa9d0'), top: K('#74bcd9', '#c4e6ef'), shade: K('#113a5f', '#2f79a9'), beam: K('#081d31', '#225f8e'), shut: K('#174261', '#3577a3'), shutLit: K('#3b7fa6', '#7fbdd8') };
        return H;
    }
    // drawn from the far side of the square to the near one; the index is the door's
    const HOUSES = [
        // 0 · the girl's: low, with a hood over the door and two steps
        House({ i: 0, x: 898, y: 594, w: 1.86, eave: 2.55, R: 3.05, s: -1, lean: -0.3, bow: -0.07, cc: 1.16, ext: [0, 0.45], jet: 2.28, fog: 0.4, d: 0.12, tilt: 0.03, door: { u: 0.36, h: 0.36, w: 0.74, H: 1.66, hinge: -1, a: -0.5 }, win: [{ u: -0.44, h: 0.98, w: 0.54, H: 0.78 }, { u: -0.06, h: 2.78, w: 0.46, H: 0.62 }], chim: [0.42, 0.5], hood: 1, steps: { u0: -0.02, u1: 0.8, n: 2, land: 0.3, run: 0.3, skew: -0.1 } }),
        // 1 · the thinnest, all roof
        House({ i: 1, x: 546, y: 588, w: 1.36, eave: 2.95, R: 3.5, s: 1, lean: 0.34, bow: 0.05, cc: 1.32, ext: [0.3, 0], fog: 0.46, d: 0.13, tilt: -0.04, door: { u: 0.1, h: 0.12, w: 0.68, H: 1.8, hinge: -1, a: 0.55 }, win: [{ u: 0.02, h: 2.38, w: 0.5, H: 0.68 }, { u: 0.03, h: 3.75, w: 0.28, H: 0.42, one: 1 }], chim: [-0.4, 0.42] }),
        // 2 · the farthest, a bent hat between the girl's and the well
        House({ i: 2, x: 1062, y: 566, w: 1.4, eave: 2.3, R: 3.9, s: 0, lean: -0.04, bow: -0.07, pu: 0.1, cc: 1.5, fog: 0.74, kind: 'hat', log: 1, door: { u: 0.3, h: 0.1, w: 0.68, H: 1.76, hinge: 1, a: 0.1 }, win: [{ u: -0.36, h: 0.95, w: 0.42, H: 0.62 }], dorm: { u: 0.06, h: 2.9, w: 0.4, H: 0.5 }, chim: [0.3, 0.36] }),
        // 3 · the tower: its door is up a flight of steps
        House({ i: 3, x: 390, y: 652, w: 1.72, eave: 4.05, R: 2.3, s: 1, lean: 0.5, bow: 0.05, cc: 1.12, ext: [0.5, 0], jet: 3.42, fog: 0.2, d: 0.13, log: 1, tilt: -0.05, door: { u: 0.22, h: 1.32, w: 0.76, H: 1.82, hinge: -1, a: 0.5 }, win: [{ u: -0.42, h: 1.75, w: 0.46, H: 0.74 }, { u: 0.02, h: 3.78, w: 0.5, H: 0.66 }], chim: [-0.5, 0.4], steps: { u0: -0.24, u1: 0.74, n: 6, land: 0.62, run: 0.25, skew: 0.5, rail: 1 }, wood: 1 }),
        // 4 · a hat with a dormer, sunk to its eyebrows
        House({ i: 4, x: 1250, y: 652, w: 1.95, eave: 2.35, R: 4.05, s: -1, lean: -0.24, bow: -0.1, pu: -0.1, cc: 1.42, fog: 0.22, kind: 'hat', d: 0.12, tilt: 0.04, door: { u: 0.22, h: 0.14, w: 0.78, H: 1.86, hinge: 1, a: -0.7 }, win: [{ u: -0.52, h: 0.98, w: 0.54, H: 0.8 }], dorm: { u: -0.06, h: 3.05, w: 0.54, H: 0.68 }, chim: [0.55, 0.3] }),
        // 5 · near left, broad, its long slope almost on the ground
        House({ i: 5, x: 62, y: 780, w: 2.2, eave: 2.75, R: 3.3, s: 1, lean: 0.4, bow: 0.05, cc: 1.14, ext: [0.8, 0], jet: 2.3, fog: 0.05, d: 0.12, tilt: -0.05, door: { u: 0.44, h: 0.14, w: 0.8, H: 1.9, hinge: -1, a: 0.75 }, win: [{ u: -0.46, h: 1.0, w: 0.6, H: 0.84 }, { u: 0.1, h: 2.72, w: 0.6, H: 0.76 }], chim: [-0.5, 0.42] }),
        // 6 · near right, a gallery and a landing
        House({ i: 6, x: 1548, y: 752, w: 2.1, eave: 3.75, R: 2.55, s: -1, lean: -0.5, bow: -0.04, cc: 1.18, ext: [0, 0.6], jet: 2.78, fog: 0.09, d: 0.12, log: 1, tilt: 0.05, door: { u: -0.4, h: 0.72, w: 0.8, H: 1.88, hinge: -1, a: -0.6 }, win: [{ u: 0.44, h: 1.3, w: 0.56, H: 0.8 }, { u: -0.28, h: 3.1, w: 0.54, H: 0.8 }], chim: [0.5, 0.4], steps: { u0: -1.0, u1: 0.12, n: 3, land: 0.6, run: 0.28, skew: -0.25 }, gal: { h: 2.86, u0: -1.2, u1: 0.62 } }),
    ];

    // --- snow with a body: a pale top, a drawn blue belly ---------------------------------------
    const snowForm = (g, pts, C, m, o = {}) => P.form(g, pts, { fill: o.fill ?? C.snow, grain: 0.24, box: o.box, layers: [
        ...(o.first ?? []),
        { edge: [(o.sx ?? 0) * -0.1 * m, 0.13 * m], blur: 0.05 * m, color: C.shade, a: 0.85, spray: 0.45 },
        { edge: [(o.sx ?? 0) * 0.1 * m, -0.1 * m], blur: 0.04 * m, color: C.top, a: o.lit ?? 0.75, spray: 0.65 },
        { edge: [(o.sx ?? 0) * 0.022 * m, -0.022 * m], blur: 0.006 * m, color: C.top, a: 0.75 },
        ...(o.last ?? []),
    ] });
    // paints apart and lets the foot and both ends dissolve: snow lies on snow with no edge
    function melt(g, [x0, y0, x1, y1], draw, ends = 0.2) {
        const c = P.scratch('melt', g.canvas.width, g.canvas.height); c.setTransform(g.getTransform()); draw(c);
        const w = x1 - x0, B = [x0 - 40, y0 - 60, w + 80, y1 - y0 + 120];
        c.globalCompositeOperation = 'destination-in';
        let G = c.createLinearGradient(0, y0, 0, y1); for (const [t, a] of [[0, 1], [0.4, 1], [0.75, 0.4], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B);
        if (ends) { G = c.createLinearGradient(x0, 0, x1, 0); for (const [t, a] of [[0, 0], [ends, 0.9], [ends * 1.5, 1], [1 - ends * 1.5, 1], [1 - ends, 0.9], [1, 0]]) G.addColorStop(t, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(...B); }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, 0, g.canvas.width, g.canvas.height); g.restore();
    }
    // a pile of snow along a line of crest points; its foot dissolves whichever way the line goes
    function pile(g, crest, d, C, m, o = {}) {
        const k = Math.hypot(g.getTransform().a, g.getTransform().b), n = crest.length - 1, A = crest[0], B = crest[n], big = 6 * d, body = [...crest, ...crest.map(([x, y]) => [x, y + d * 1.7]).reverse()];
        const pass = (mode, draw) => { const c = P.scratch('melt', g.canvas.width, g.canvas.height); c.setTransform(g.getTransform()); draw(c);
            c.globalCompositeOperation = 'destination-out'; c.filter = `blur(${d * 0.24 * k}px)`; c.fillStyle = '#000';
            c.fill(P.shape([[A[0] - big, A[1] - 0.1 * d, 1], ...crest.map(([x, y], i) => [x, y + d * (1.1 * Math.min(1, 2.1 * Math.sin(Math.PI * i / n)) ** 0.6 - 0.16)]), [B[0] + big, B[1] - 0.1 * d, 1], [B[0] + big, B[1] + big, 1], [A[0] - big, A[1] + big, 1]])); c.filter = 'none';
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = mode; g.drawImage(c.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, 0, g.canvas.width, g.canvas.height); g.restore(); };
        if (RELIT) pass('destination-out', (c) => { c.fillStyle = '#000'; c.fill(P.shape(body)); });
        pass('source-over', (c) => P.form(c, body, { fill: o.fill ?? C.snow, grain: 0.26, layers: [{ edge: [(o.sx ?? 0) * 0.07 * m, -0.1 * m], blur: 0.05 * m, color: C.top, a: o.lit ?? 0.65, spray: 0.7 }, ...(o.last ?? [])] }));
    }
    const crest = (seed, pts, h, n = 3) => { const r = Motion.rng('crest' + seed), out = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const p = lp(pts[i], pts[i + 1], j / n), e = Math.sin(Math.PI * (i * n + j) / ((pts.length - 1) * n)); out.push([p[0], p[1] - h * (0.75 + 0.35 * r()) * e ** 0.8]); } out.push(pts[pts.length - 1]); out[0] = pts[0]; return out; };

    // --- shutters, doors ---------------------------------------------------------------------------
    const heart = (x, y, r) => [[x, y + r * 1.1, 1], [x - r * 0.95, y - r * 0.05], [x - r * 0.62, y - r * 0.82], [x - r * 0.08, y - r * 0.5, 1], [x + r * 0.55, y - r * 0.88], [x + r, y - r * 0.1]];
    const chink = (g, pts, w, m, a = 1) => { line(g, pts, w * 2.6, AMBER, 0.55 * a, 0.5, 0.2); line(g, pts, w, PALE, 0.95 * a, 0.5, 0.35); };
    function leafBoards(k, H, u0, h0, u1, h1, n, seed) { const r = Motion.rng(seed), m = H.m; for (let i = 1; i < n; i++) { const u = lerp(u0, u1, (i + (r() - 0.5) * 0.3) / n); line(k, [H.at(u, h0), H.at(u + (r() - 0.5) * 0.015, (h0 + h1) / 2), H.at(u, h1)], 0.02 * m, H.C.deep, 0.75, 0.5, 0.6); } }
    function winClosed(g, H, W, key) {
        const { at, q, m, C } = H, r = Motion.rng('win' + key), u0 = W.u - W.w / 2, u1 = W.u + W.w / 2, h0 = W.h, h1 = W.h + W.H, um = W.one ? u1 : lerp(u0, u1, 0.5 + (r() - 0.5) * 0.08), j = () => (r() - 0.5) * 0.03;
        P.form(g, q(u0 - 0.06, h0 - 0.05, u1 + 0.06, h1 + 0.06), { fill: C.deep, grain: 0.1 });
        for (const [a, b] of W.one ? [[u0, u1]] : [[u0, um - 0.008], [um + 0.008, u1]]) {
            P.form(g, [C1(at(a, h0 + j())), C1(at(b, h0 + j())), C1(at(b, h1 + j())), C1(at(a, h1 + j()))], { fill: C.shut, layers: [
                { paint: (k) => leafBoards(k, H, a, h0, b, h1, 3, key + a) },
                { edge: [-(H.s || 1) * 0.05 * m, 0.03 * m], blur: 0.03 * m, color: C.deep, a: 0.6 }, { edge: [(H.s || 1) * 0.018 * m, -0.012 * m], blur: 0.004 * m, color: C.shutLit, a: 0.85 },
                { grad: [0, at(0, h1)[1], 0, at(0, h1 - 0.3)[1], [[0, C.deep], [1, C.deep + '00']]], a: 0.8 },
            ] });
            for (const h of [h0 + W.H * 0.16, h1 - W.H * 0.16]) line(g, [at(a + 0.01, h), at((a + b) / 2, h + 0.004), at(b - 0.02, h)], 0.045 * m, C.deep, 0.8, 0.3, 0.8);
            const c = at((a + b) / 2, h0 + W.H * 0.62), R = Math.min(0.062, (b - a) * 0.2) * m;
            P.form(g, heart(c[0], c[1], R), { fill: GOLD, grain: 0, layers: [{ edge: [0, 0.4 * R], blur: 0.3 * R, color: PALE, a: 0.9 }, { edge: [-0.14 * R, -0.18 * R], blur: 0.04 * R, color: EMBER, a: 0.9 }] });
        }
        if (!W.one) chink(g, [at(um, h0 + 0.03), at(um + 0.004, h0 + W.H * 0.5), at(um, h1 - 0.08)], 0.014 * m, m);
        chink(g, [at(u0 + 0.05, h0 - 0.012), at(W.u, h0 - 0.016), at(u1 - 0.09, h0 - 0.012)], 0.014 * m, m, 0.8);
        // the sill with its snow, a little lintel
        P.form(g, q(u0 - 0.1, h0 - 0.12, u1 + 0.1, h0 - 0.045), { fill: C.beam, grain: 0.1, layers: [{ edge: [0, -0.012 * m], blur: 0.003 * m, color: AMBER, a: 0.7 }] });
        Train.parts.ledge(g, 'vs' + key, at(u0 - 0.11, h0 - 0.05), at(u1 + 0.11, h0 - 0.05), 0.07 * m, 0.03 * m, { fill: C.snow });
        Train.parts.ledge(g, 'vl' + key, at(u0 - 0.12, h1 + 0.07), at(u1 + 0.12, h1 + 0.07), 0.09 * m, 0.03 * m, { fill: C.snow });
        const c = at(W.u, h0 + W.H * 0.55); glow(g, c[0], c[1], 0.62 * m, '#ff9a3c', 0.42);
    }
    function doorClosed(g, H) {
        const { at, q, m, C } = H, D = H.door, u0 = D.u - D.w / 2, u1 = D.u + D.w / 2, h0 = D.h, h1 = D.h + D.H;
        P.form(g, [C1(at(u0 - 0.12, h0 - 0.02)), C1(at(u1 + 0.12, h0 - 0.02)), C1(at(u1 + 0.11, h1 + 0.02)), at(D.u, h1 + 0.19), C1(at(u0 - 0.11, h1 + 0.02))], { fill: C.beam, layers: [{ edge: [(H.s || 1) * 0.04 * m, -0.03 * m], blur: 0.01 * m, color: C.lit, a: 0.7, spray: 0.3 }] });
        P.form(g, [C1(at(u0, h0)), C1(at(u1, h0)), C1(at(u1, h1 - 0.04)), at(D.u, h1 + 0.06), C1(at(u0, h1 - 0.04))], { fill: mix(C.shut, C.deep, 0.35), layers: [
            { paint: (k) => leafBoards(k, H, u0, h0, u1, h1 + 0.1, 5, 'd' + H.i) },
            { grad: [0, at(0, h1)[1], 0, at(0, h1 - 0.6)[1], [[0, C.deep], [1, C.deep + '00']]], a: 0.85 },
            { edge: [0.04 * m, 0], blur: 0.02 * m, color: C.shutLit, a: 0.35, spray: 0.4 },
        ] });
        for (const h of [h0 + 0.32, h1 - 0.42]) line(g, [at(D.u + D.hinge * D.w * 0.48, h), at(D.u, h + 0.01), at(D.u - D.hinge * D.w * 0.36, h)], 0.06 * m, C.deep, 0.9, 0.1, 0.5);
        const e = at(D.u - D.hinge * D.w * 0.3, h0 + 0.92); dot(g, e[0], e[1], 0.035 * m, 0.045 * m, 0, C.deep); dot(g, e[0] - 0.01 * m, e[1] - 0.012 * m, 0.014 * m, 0.014 * m, 0, C.shutLit);
        const own = H.i === 0, c = own ? WREATH(H) : at(D.u, h0 + D.H * 0.76); if (own) { g.save(); g.translate(...c); littleWreath(g, m, C); g.restore(); }
        P.form(g, heart(c[0], c[1], (own ? 0.095 : 0.06) * m), { fill: GOLD, grain: 0, layers: [{ edge: [0, 0.03 * m], blur: 0.02 * m, color: PALE, a: 0.9 }] });
        chink(g, [at(u0 + 0.02, h0 + 0.008), at(D.u, h0 + 0.004), at(u1 - 0.02, h0 + 0.008)], 0.028 * m, m); chink(g, [at(D.u - D.hinge * D.w * 0.49, h0 + 0.1), at(D.u - D.hinge * D.w * 0.49, h0 + 0.8), at(D.u - D.hinge * D.w * 0.49, h0 + 1.3)], 0.012 * m, m, 0.7);
        const b = at(D.u, h0); glow(g, b[0], b[1], 0.75 * m, '#ff9a3c', 0.5, 0.5); glow(g, c[0], c[1], 0.4 * m, '#ff9a3c', 0.4);
    }

    // what tells the girl's door from the others, as C3 shows it close: a wreath round the heart, with snow on its top and a red bow. (0, 0) the heart, m: units a metre
    const WREATH = (H) => H.at(H.door.u, H.door.h + H.door.H * 0.72);
    function littleWreath(g, m, C) {
        const r = Motion.rng('w0'), R = 0.185 * m; for (const [n, col, l, w] of [[26, '#04101a', 0.085, 0.034], [30, '#14414f', 0.075, 0.024], [18, '#3f8791', 0.06, 0.016]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.2, q = R * (0.98 + (r() - 0.45) * 0.36), t = a + 1.2 + (r() - 0.5) * 1.1, x = Math.cos(a) * q, y = Math.sin(a) * q; line(g, [[x - Math.cos(t) * l * m * 0.6, y - Math.sin(t) * l * m * 0.6], [x, y], [x + Math.cos(t) * l * m, y + Math.sin(t) * l * m]], w * m, col, 1, 0.3, 0.2); }
        for (const [a0, a1] of [[-2.6, -1.7], [-1.4, -0.6]]) { const T = [], B = []; for (let i = 0; i <= 4; i++) { const a = lerp(a0, a1, i / 4), e = Math.sin(Math.PI * i / 4) ** 0.6; T.push([Math.cos(a) * (R + (0.03 + 0.05 * e) * m), Math.sin(a) * (R + (0.03 + 0.05 * e) * m)]); B.push([Math.cos(a) * R * 0.96, Math.sin(a) * R * 0.96]); } P.form(g, [...T, ...B.reverse()], { fill: C.top, grain: 0, layers: [{ edge: [0, 0.02 * m], blur: 0.012 * m, color: C.snow, a: 0.9 }] }); }
        const red = (pts) => P.form(g, pts.map(([x, y, c]) => [x * m, R + y * m, c]), { fill: '#a32c3c', grain: 0, layers: [{ edge: [-0.014 * m, 0.018 * m], blur: 0.008 * m, color: '#4a1024', a: 0.9 }, { edge: [0.01 * m, -0.008 * m], blur: 0.003 * m, color: '#f07a72', a: 0.9 }] });
        red([[-0.01, 0.01, 1], [-0.09, 0.2, 1], [-0.05, 0.19], [-0.02, 0.22, 1], [0.012, 0.02, 1]]); red([[-0.01, 0.02, 1], [0.05, 0.18, 1], [0.08, 0.165], [0.115, 0.175, 1], [0.03, 0.01, 1]]);
        red([[0, 0, 1], [-0.06, -0.065], [-0.145, -0.055], [-0.15, 0.03], [-0.08, 0.05], [0, 0.018, 1]]); red([[0, 0, 1], [0.06, -0.068], [0.145, -0.05], [0.148, 0.035], [0.075, 0.05], [0, 0.018, 1]]);
    }
    // --- a house ---------------------------------------------------------------------------------
    // the snow on a roof: the line of the boards and, over it, a lip that swells and droops
    function hat(H, seed, k = 1) {
        const r = Motion.rng('hat' + seed), N = 8, B = [], T = [], m = H.m;
        for (let i = 0; i <= N; i++) B.push(H.slope(-1, i / N)); for (let i = N - 1; i >= 0; i--) B.push(H.slope(1, i / N));
        B.forEach((p, i) => { const a = B[Math.max(0, i - 1)], b = B[Math.min(B.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, e = i / (B.length - 1), th = H.th * m * k * (0.66 + 0.62 * r()) * (0.75 + 0.5 * Math.sin(Math.PI * Math.min(e, 1 - e) * 2)); T.push(i === N ? [p[0] + H.lean * 0.25 * m, p[1] - th * 1.5] : [p[0] + (b[1] - a[1]) / l * th, p[1] - (b[0] - a[0]) / l * th]); });
        return { B, T, N };
    }
    function chimney(g, H) {
        const [u, t] = H.chim, m = H.m, C = H.C, b = H.slope(Math.sign(u), t), w = 0.2 * m, h = 0.95 * m, l = H.lean * 0.12 * m; H.pot = [b[0] + l, b[1] - h];
        P.form(g, [[b[0] - w, b[1] + 0.4 * m, 1], [b[0] - w * 0.86 + l * 0.6, b[1] - h * 0.72, 1], [b[0] - w * 1.15 + l, b[1] - h * 0.72, 1], [b[0] - w * 1.1 + l, b[1] - h, 1], [b[0] + w * 1.1 + l, b[1] - h * 1.03, 1], [b[0] + w * 1.15 + l, b[1] - h * 0.74, 1], [b[0] + w * 0.86 + l * 0.6, b[1] - h * 0.74, 1], [b[0] + w, b[1] + 0.4 * m, 1]], { fill: C.beam, layers: [
            { paint: (k) => { const r = Motion.rng('br' + H.i); for (let i = 0; i < 9; i++) { const y = b[1] + 0.2 * m - i * 0.12 * m; line(k, [[b[0] - w * 1.2, y], [b[0], y + 1], [b[0] + w * 1.2, y]], 0.018 * m, C.deep, 0.7); for (let j = 0; j < 2; j++) { const x = b[0] + (r() * 2 - 1) * w; line(k, [[x, y], [x, y - 0.11 * m]], 0.018 * m, C.deep, 0.6); } } } },
            { edge: [(H.s || 1) * 0.06 * m, 0], blur: 0.03 * m, color: C.lit, a: 0.75, spray: 0.6 }] });
        snowForm(g, [[b[0] - w * 1.25 + l, b[1] - h * 0.96], [b[0] - w * 1.1 + l, b[1] - h - 0.13 * m], [b[0] - w * 0.3 + l, b[1] - h - 0.2 * m], [b[0] + w * 0.7 + l, b[1] - h - 0.16 * m], [b[0] + w * 1.3 + l, b[1] - h * 0.97], [b[0] + w * 0.6 + l, b[1] - h * 0.93], [b[0] - w * 0.2 + l, b[1] - h * 0.9]], C, m * 0.6, { sx: H.s });
    }
    function facade(g, H) {
        const { at, m, C, w, eave } = H, s = H.s || 0, hf = w / 2, r = Motion.rng('house' + H.i), gable = H.kind !== 'hat';
        const top = gable ? [0.04, 0.2, 0.4, 0.6, 0.8, 0.96] : [];
        const R = top.map((t) => H.slope(1, t, 0.93)), L = top.map((t) => H.slope(-1, t, 0.93)).reverse();
        const wall = [C1(at(-hf, 0)), C1(at(-hf - 0.015, H.jet)), C1(at(-hf - 0.05, H.jet + 0.02)), C1(at(-hf - 0.03, eave)), ...L.reverse(), ...R.reverse(), C1(at(hf + 0.03, eave)), C1(at(hf + 0.05, H.jet + 0.02)), C1(at(hf + 0.015, H.jet)), C1(at(hf, 0))];
        const hTop = eave + (gable ? H.R : 0.3), e0 = at(0, 0)[1];
        const under = gable ? [...Array.from({ length: 7 }, (_, i) => H.slope(-1, i / 6)), ...Array.from({ length: 7 }, (_, i) => H.slope(1, 1 - i / 6)), ...Array.from({ length: 7 }, (_, i) => { const p = H.slope(1, i / 6 * 0.8, 0.86); return [p[0], p[1] + (0.42 + 0.1 * r()) * m]; }), ...Array.from({ length: 7 }, (_, i) => { const p = H.slope(-1, (1 - i / 6) * 0.8, 0.86); return [p[0], p[1] + (0.42 + 0.1 * r()) * m]; })]
            : [C1(at(-hf - 0.3, eave + 0.4)), C1(at(hf + 0.3, eave + 0.4)), C1(at(hf + 0.3, eave - 0.32)), at(hf * 0.4, eave - 0.42), at(-hf * 0.3, eave - 0.36), C1(at(-hf - 0.3, eave - 0.46))];
        P.form(g, wall, { fill: C.wall, grain: 0.2, layers: [
            { grad: [0, e0 - 1.1 * m, 0, e0, [[0, C.shade + '00'], [1, C.shade]]], a: 0.75 },
            { paint: (k) => {
                if (H.log) for (let h = 0.1, i = 0; h < hTop; i++) { const d = 0.17 + 0.05 * r(); line(k, [at(-hf * 1.1, h), at(-hf * 0.3, h + 0.012), at(hf * 0.4, h - 0.008), at(hf * 1.1, h)], 0.035 * m, C.plank, 0.85, 0.5, 0.7); line(k, [at(-hf * 0.9, h - 0.05), at(0, h - 0.045), at(hf * 0.9, h - 0.055)], 0.014 * m, C.lit, 0.22 + 0.2 * r(), 0.5, 0.2); h += d; }
                else for (let u = -hf; u < hf + 0.1;) { u += 0.12 + 0.1 * r(); const a = r() < 0.3 ? 0.5 + r() * 1.5 : -0.3; line(k, [at(u, a), at(u + 0.01, (a + hTop) / 2), at(u - 0.006, hTop)], 0.024 * m, C.plank, 0.85, 0.5, 0.7); if (r() < 0.6) { const h = r() * hTop, l = 0.3 + r() * 0.8; line(k, [at(u + 0.05, h), at(u + 0.054, h + l / 2), at(u + 0.05, h + l)], 0.012 * m, C.lit, 0.35, 0.5, 0.1); } }
            } },
            { mass: under, blur: 0.05 * m, color: C.deep, a: 0.85, spray: 0.35 },
            { edge: [-(s || 1) * 0.3 * m, 0], blur: 0.18 * m, color: C.deep, a: 0.6, spray: 0.4 },
            { edge: [(s || 1) * 0.1 * m, 0], blur: 0.05 * m, color: C.lit, a: 0.7, spray: 0.75 }, { edge: [(s || 1) * 0.02 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.6 },
            { paint: (k) => { const a = at(-hf, 0), b = at(hf, 0); Wood.parts.frost(k, 'vf' + H.i, a[0] - 4, b[0] + 4, a[1] - 0.1 * m, 1.15 * m, C.top, 9 * H.w * m, { k: 0.6 + m / 300, side: s, slant: -0.8, a: 0.6 }); } },
        ] });
        // the timbers: corner posts, the beam the upper floor rides on
        for (const sd of [-1, 1]) P.form(g, [C1(at(sd * hf * 0.99, 0)), C1(at(sd * (hf - 0.12), 0)), C1(at(sd * (hf - 0.1), eave)), C1(at(sd * (hf + 0.02), eave))], { fill: C.beam, grain: 0.15, layers: [{ edge: [(s || 1) * 0.035 * m, 0], blur: 0.01 * m, color: C.lit, a: sd === (s || 1) ? 0.95 : 0.45, spray: 0.4 }] });
        if (gable) {
            P.form(g, H.q(-hf - 0.09, H.jet, hf + 0.09, H.jet + 0.17), { fill: C.beam, layers: [{ edge: [0, -0.02 * m], blur: 0.005 * m, color: C.lit, a: 0.6 }] });
            for (let i = 0; i < 5; i++) { const u = lerp(-hf * 0.86, hf * 0.86, i / 4); P.form(g, H.q(u - 0.05, H.jet - 0.12, u + 0.05, H.jet + 0.01), { fill: C.deep, grain: 0, layers: [{ edge: [(s || 1) * 0.02 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.6 }] }); }
            Train.parts.ledge(g, 'jet' + H.i, at(-hf - 0.1, H.jet + 0.17), at(hf + 0.1, H.jet + 0.17), 0.08 * m, 0.03 * m, { fill: C.snow });
        }
    }
    function houseBody(g, H) {
        const { at, m, C, w, eave } = H, s = H.s, hf = w / 2, F = hat(H, 'v' + H.i), n = F.N, r = Motion.rng('roof' + H.i);
        chimney(g, H);
        if (s) { // the wall that goes away towards the end of the square, and the slope over it
            const a = at(s * hf, 0), b = at(s * hf, eave);
            P.form(g, [C1(a), C1(b), C1(H.back(b)), C1(H.back(a))], { fill: mix(C.wall, C.shade, 0.55), layers: [
                { paint: (k) => { for (let i = 1; i < 6; i++) { const t = i / 6 * H.d; line(k, [H.back(a, t), H.back(b, t)], 0.022 * m, C.plank, 0.8, 0.5, 0.7); } } },
                { grad: [0, b[1], 0, b[1] + 0.8 * m, [[0, C.deep], [1, C.deep + '00']]], a: 0.9 }, { edge: [s * 0.05 * m, 0], blur: 0.02 * m, color: C.lit, a: 0.6, spray: 0.5 }] });
            if (H.kind !== 'hat') {
                const S = s > 0 ? F.T.slice(n).reverse() : F.T.slice(0, n + 1), E = S[0], Pk = S[n], bE = H.back(E), bP = H.back(Pk);
                const eaveEdge = Array.from({ length: 5 }, (_, i) => { const p = lp(bE, E, i / 4); return [p[0], p[1] + (0.12 + 0.16 * r()) * m]; });
                P.form(g, [...S.map((p) => p), C1(bP), ...S.slice(1, n).reverse().map((p) => H.back(p)), ...eaveEdge], { fill: C.snow, grain: 0.24, layers: [
                    { grad: [Pk[0], Pk[1], E[0], E[1], [[0, C.top], [0.45, C.snow], [1, C.shade]]], a: 0.7 },
                    { paint: (k) => { for (let i = 0; i < 16; i++) { const t = 0.1 + 0.8 * r(), p = H.back(lp(E, Pk, t), H.d * (0.15 + 0.75 * r())); line(k, [p, [p[0] + s * 0.03 * m, p[1] + (0.08 + 0.14 * r()) * m]], 0.03 * m, C.beam, 0.75, 0.3, 0.3); } } },
                    { edge: [s * 0.13 * m, -0.05 * m], blur: 0.06 * m, color: C.top, a: 0.9, spray: 0.75 }, { edge: [s * 0.03 * m, -0.01 * m], blur: 0.008 * m, color: C.top, a: 0.8 },
                    { edge: [0, 0.12 * m], blur: 0.06 * m, color: C.shade, a: 0.8, spray: 0.4 }] });
                Train.parts.icicles(g, 'se' + H.i, [bE[0], bE[1] + 0.16 * m], [E[0], E[1] + 0.18 * m], 5, 0.4 * m, 0.022 * m);
            }
        }
        facade(g, H);
        if (H.kind === 'hat') {
            const out = [...F.T], E1 = F.T[F.T.length - 1], E0 = F.T[0], low = Array.from({ length: 9 }, (_, i) => { const p = lp(E1, E0, i / 8); return [p[0], p[1] + (0.2 + (i % 2 ? 0.02 : 0.2) * r()) * m]; }), pk = F.T[n], sd = s || 1, side = (t, k) => { const p = H.slope(sd, t), q = H.slope(-sd, t); return lp(p, q, k); };
            P.form(g, [...out, ...low], { fill: C.snow, grain: 0.24, layers: [
                { grad: [0, pk[1], 0, E0[1], [[0, C.top], [0.35, C.snow], [1, mix(C.snow, C.shade, 0.5)]]], a: 0.8 },
                { mass: [side(1, 0.6), side(0.7, 0.55), side(0.45, 0.42), side(0.25, 0.6), side(0.05, 0.4), side(-0.1, 0.5), side(-0.1, 1.2), side(0.5, 1.3), side(0.9, 1.4)], blur: 0.14 * m, color: C.shade, a: 0.75, spray: 0.55 },
                { paint: (k) => { for (let i = 0; i < 26; i++) { const t = 0.05 + 0.75 * r(), p = side(t, 0.1 + 0.8 * r()); line(k, [p, [p[0] + (r() - 0.5) * 0.06 * m, p[1] + (0.08 + 0.15 * r()) * m]], 0.03 * m, C.beam, 0.75, 0.3, 0.3); } } },
                { edge: [sd * 0.16 * m, -0.03 * m], blur: 0.07 * m, color: C.top, a: 0.95, spray: 0.75 }, { edge: [sd * 0.03 * m, 0], blur: 0.008 * m, color: C.top, a: 0.7 },
                { edge: [0, 0.13 * m], blur: 0.05 * m, color: C.shade, a: 0.9, spray: 0.4 }] });
            Train.parts.icicles(g, 'he' + H.i, [low[1][0], low[1][1] - 0.02 * m], [low[7][0], low[7][1] - 0.02 * m], 11, 0.42 * m, 0.024 * m);
            const D = H.dorm; if (D) {
                P.form(g, [C1(at(D.u - D.w * 0.78, D.h - 0.12)), C1(at(D.u + D.w * 0.78, D.h - 0.12)), C1(at(D.u + D.w * 0.72, D.h + D.H + 0.05)), C1(at(D.u + 0.02, D.h + D.H + 0.42)), C1(at(D.u - D.w * 0.72, D.h + D.H + 0.05))], { fill: C.wall, layers: [{ edge: [0, 0.2 * m], blur: 0.05 * m, color: C.deep, a: 0.8 }, { edge: [sd * 0.04 * m, 0], blur: 0.01 * m, color: C.lit, a: 0.7 }] });
                winClosed(g, H, D, 'dorm' + H.i);
                snowForm(g, [at(D.u - D.w * 1.05, D.h + D.H - 0.05), at(D.u - D.w * 0.8, D.h + D.H + 0.28), at(D.u + 0.02, D.h + D.H + 0.72), at(D.u + D.w * 0.85, D.h + D.H + 0.26), at(D.u + D.w * 1.08, D.h + D.H - 0.06), at(D.u + D.w * 0.7, D.h + D.H + 0.06), at(D.u + 0.02, D.h + D.H + 0.4), at(D.u - D.w * 0.72, D.h + D.H + 0.08)], C, m, { sx: sd });
            }
        } else {
            // the edge of the boards and the snow that hangs over it
            P.form(g, [...F.B.map((p) => p), ...F.B.slice().reverse().map((p, i, A) => [lerp(p[0], at(H.pu, eave + H.R)[0], 0.05), p[1] + 0.15 * m])], { fill: C.deep, grain: 0.1, layers: [{ edge: [0, 0.03 * m], blur: 0.006 * m, color: C.lit, a: 0.4 }] });
            const low = F.B.slice().reverse().map((p, i, A) => { const e = i === 0 || i === A.length - 1; return [p[0] + (e ? (i === 0 ? 0.06 : -0.06) * m : 0), p[1] + (e ? 0.2 : (r() < 0.5 ? 0.12 : 0) * r() + 0.03) * m]; });
            snowForm(g, [...F.T, ...low], C, m, { sx: s });
            for (const sd of [-1, 1]) { const a = H.slope(sd, 0.02), b = H.slope(sd, 0.3); Train.parts.icicles(g, 'ge' + H.i + sd, [a[0], a[1] + 0.12 * m], [b[0], b[1] + 0.12 * m], 5, 0.42 * m, 0.024 * m); }
        }
        H.win.forEach((W, i) => winClosed(g, H, W, H.i + 'w' + i));
        doorClosed(g, H); if (H.hood) hood(g, H); if (H.gal) gallery(g, H);
        const a = at(-hf, 0), b = at(hf, 0), D = H.door, dl = at(D.u - D.w / 2 - 0.06, 0), dr = at(D.u + D.w / 2 + 0.06, 0), low = H.steps ? 0 : 0.34 * m, foot = (p, dy) => [p[0], p[1] + dy * m];
        if (s) { const p = s > 0 ? b : a, q = H.back(p); pile(g, s > 0 ? crest('s' + H.i, [foot(p, 0.22), [lerp(p[0], q[0], 0.5) + 0.1 * m, lerp(p[1], q[1], 0.5) + 0.08 * m], [q[0] + 0.5 * m, q[1] + 0.06 * m]], 0.3 * m, 2) : crest('s' + H.i, [[q[0] - 0.5 * m, q[1] + 0.06 * m], [lerp(p[0], q[0], 0.5) - 0.1 * m, lerp(p[1], q[1], 0.5) + 0.08 * m], foot(p, 0.22)], 0.3 * m, 2), 0.42 * m, C, m, { sx: s }); }
        pile(g, crest('l' + H.i, [[a[0] - 0.55 * m, a[1] + 0.22 * m], a, dl, [dl[0] + 0.2 * m, dl[1] + 0.2 * m]], 0.34 * m), 0.6 * m, C, m, { sx: s });
        pile(g, crest('r' + H.i, [[dr[0] - 0.2 * m, dr[1] + 0.2 * m], dr, b, [b[0] + 0.55 * m, b[1] + 0.22 * m]], 0.34 * m), 0.6 * m, C, m, { sx: s });
        if (!H.steps) pile(g, crest('t' + H.i, [[dl[0] - 0.42 * m, dl[1] + 0.2 * m], [dl[0], dl[1] + 0.06 * m], [dr[0], dr[1] + 0.06 * m], [dr[0] + 0.42 * m, dr[1] + 0.2 * m]], 0.13 * m), 0.5 * m, C, m, { sx: s, lit: 0.9 });
        if (H.wood) woodpile(g, H);
        if (H.steps) steps(g, H);
    }
    // a little roof on two brackets over the girl's door
    function hood(g, H) {
        const { at, m, C } = H, D = H.door, h = D.h + D.H + 0.2, u = D.u, w = D.w * 0.78;
        for (const sd of [-1, 1]) P.form(g, [C1(at(u + sd * w * 0.8, h - 0.42)), C1(at(u + sd * w * 0.68, h - 0.42)), at(u + sd * w * 0.72, h - 0.12), C1(at(u + sd * w * 1.0, h + 0.02)), C1(at(u + sd * w * 1.1, h - 0.03))], { fill: C.deep, grain: 0, layers: [{ edge: [H.s * 0.02 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.7 }] });
        P.form(g, [C1(at(u - w * 1.2, h - 0.06)), C1(at(u, h + 0.44)), C1(at(u + w * 1.2, h - 0.06)), C1(at(u + w * 1.08, h - 0.1)), at(u, h + 0.28), C1(at(u - w * 1.08, h - 0.1))], { fill: C.deep, grain: 0 });
        snowForm(g, [at(u - w * 1.34, h - 0.1), at(u - w * 1.12, h + 0.2), at(u - w * 0.5, h + 0.46), at(u - 0.02, h + 0.74), at(u + w * 0.55, h + 0.46), at(u + w * 1.16, h + 0.16), at(u + w * 1.36, h - 0.12), at(u + w * 0.9, h + 0.03), at(u, h + 0.4), at(u - w * 0.9, h + 0.04)], C, m, { sx: H.s });
        Train.parts.icicles(g, 'hood' + H.i, at(u - w * 1.2, h - 0.04), at(u - w * 0.4, h + 0.26), 4, 0.24 * m, 0.02 * m); Train.parts.icicles(g, 'hoodr' + H.i, at(u + w * 0.5, h + 0.22), at(u + w * 1.2, h - 0.04), 4, 0.24 * m, 0.02 * m);
    }
    // the steps in front of a door: where every tread is, for the snow and for the light
    function treads(H) {
        const S = H.steps, X = GX(H.x, H.y), Z = GZ(H.y), h = H.door.h, out = [], q = (d) => X + S.skew * d;
        const at = (sd, d, y) => pt(q(d) + S[sd] * (1 + 0.04 * d), Z - d, y);
        out.push({ h, a: 0, b: S.land }); for (let k = 1; k <= S.n; k++) { const d = S.land + (k - 1) * S.run; out.push({ h: h * (1 - k / (S.n + 0.6)), a: d, b: d + S.run }); }
        return { at, list: out.map((T) => ({ ...T, quad: [C1(at('u0', T.a, T.h)), C1(at('u1', T.a, T.h)), C1(at('u1', T.b, T.h)), C1(at('u0', T.b, T.h))] })) };
    }
    function steps(g, H) {
        const { m, C, s } = H, T = treads(H), L = T.list, r = Motion.rng('steps' + H.i), sd = s > 0 ? 'u1' : 'u0', o = sd === 'u1' ? 1 : -1;
        const prof = []; L.forEach((t) => { prof.push(C1(T.at(sd, t.a, t.h)), C1(T.at(sd, t.b, t.h))); }); const e = L[L.length - 1];
        P.form(g, [...prof, C1(T.at(sd, e.b, 0)), C1(T.at(sd, 0, 0))], { fill: C.deep, grain: 0.1, layers: [{ edge: [o * 0.03 * m, 0], blur: 0.01 * m, color: C.lit, a: 0.5 }] });
        L.forEach((t, i) => {
            const n = L[i + 1], hb = n ? n.h : 0, A = T.at('u0', t.b, t.h), B = T.at('u1', t.b, t.h), a = T.at('u0', t.b, hb), b = T.at('u1', t.b, hb);
            P.form(g, [C1(A), C1(B), C1(b), C1(a)], { fill: C.beam, grain: 0.15, layers: [{ grad: [0, A[1], 0, a[1], [[0, C.deep], [1, C.deep + '00']]], a: 0.9 }] });
            const q = t.quad.map((p) => p.slice(0, 2)), th = 0.07 * m, N = 5, top = [], low = [];
            for (let j = 0; j <= N; j++) { const p = lp(q[0], q[1], j / N); top.push([p[0], p[1] - th * (0.3 + 0.7 * r())]); } for (let j = N; j >= 0; j--) { const p = lp(q[3], q[2], j / N); low.push([p[0] + (j === 0 ? -1 : j === N ? 1 : 0) * 0.03 * m, p[1] + th * (0.2 + 1.1 * r())]); }
            snowForm(g, [...top, ...low], C, m * 0.55, { sx: s, lit: 0.5 });
        });
        rails(g, H);
    }
    function rails(g, H) {
        if (!H.steps?.rail) return; const T = treads(H), L = T.list, e = L[L.length - 1];
        for (const key of ['u0', 'u1']) rail(g, H, L.map((t) => [T.at(key, t.a + 0.05, t.h), 1]).concat([[T.at(key, e.b, 0), 1]]), 0.84);
    }
    // posts and a rail with its snow, over a chain of feet
    function rail(g, H, feet, h) {
        const { m, C, s } = H, F = feet.filter((_, i) => i === 0 || i === 1 || i % 2 === 1 || i === feet.length - 1).map(([p]) => [p, [p[0], p[1] - h * m]]);
        for (const [p, q] of F) P.form(g, [[p[0] - 0.035 * m, p[1] + 0.05 * m, 1], [q[0] - 0.03 * m, q[1] - 0.04 * m, 1], [q[0] + 0.035 * m, q[1] - 0.05 * m, 1], [p[0] + 0.035 * m, p[1] + 0.05 * m, 1]], { fill: C.beam, grain: 0, layers: [{ edge: [(s || 1) * 0.02 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.8 }] });
        for (let i = 0; i < F.length - 1; i++) { const a = F[i][1], b = F[i + 1][1]; line(g, [[a[0], a[1] + 0.34 * m], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.36 * m], [b[0], b[1] + 0.34 * m]], 0.04 * m, C.beam, 1, 0.5, 0.9); line(g, [[a[0], a[1]], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.02 * m], [b[0], b[1]]], 0.07 * m, C.beam, 1, 0.5, 0.9); Train.parts.ledge(g, 'rl' + H.i + i, [a[0] - 1, a[1] - 0.03 * m], [b[0] + 1, b[1] - 0.03 * m], 0.06 * m, 0.02 * m, { fill: C.snow }); }
    }
    // a gallery hung on the front: sawn boards for balusters, one of them missing
    function gallery(g, H) {
        const { at, q, m, C, s } = H, G = H.gal, r = Motion.rng('gal' + H.i), n = Math.round((G.u1 - G.u0) / 0.19), top = G.h + 0.78;
        P.form(g, [C1(at(G.u0, G.h)), C1(at(G.u1, G.h)), C1(at(G.u1 - 0.1, G.h - 0.3)), C1(at(G.u0 + 0.1, G.h - 0.3))], { fill: C.deep, grain: 0.1, soft: 0 });
        for (const u of [G.u0 + 0.14, (G.u0 + G.u1) / 2, G.u1 - 0.14]) P.form(g, [C1(at(u - 0.055, G.h)), C1(at(u + 0.055, G.h)), at(u + 0.05, G.h - 0.18), C1(at(u + 0.02, G.h - 0.34)), C1(at(u - 0.02, G.h - 0.34)), at(u - 0.05, G.h - 0.18)], { fill: C.beam, grain: 0, layers: [{ edge: [s * 0.02 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.7 }] });
        for (let i = 0; i < n; i++) { if (i === n - 3) continue; const u = lerp(G.u0 + 0.12, G.u1 - 0.12, i / (n - 1)), w = 0.062, j = (r() - 0.5) * 0.02; P.form(g, [C1(at(u - w, G.h)), at(u - w * 0.45, G.h + 0.2), at(u - w * 1.1, G.h + 0.42), C1(at(u - w * 0.7 + j, top)), C1(at(u + w * 0.7 + j, top)), at(u + w * 1.1, G.h + 0.42), at(u + w * 0.45, G.h + 0.2), C1(at(u + w, G.h))], { fill: C.shut, grain: 0.1, layers: [{ edge: [s * 0.025 * m, 0], blur: 0.004 * m, color: C.shutLit, a: 0.8 }, { grad: [0, at(0, top)[1], 0, at(0, top - 0.3)[1], [[0, C.deep], [1, C.deep + '00']]], a: 0.8 }] }); }
        P.form(g, q(G.u0 - 0.05, G.h - 0.07, G.u1 + 0.05, G.h + 0.06), { fill: C.beam, layers: [{ edge: [0, -0.02 * m], blur: 0.004 * m, color: C.lit, a: 0.7 }] });
        P.form(g, q(G.u0 - 0.03, top - 0.03, G.u1 + 0.03, top + 0.06), { fill: C.beam, layers: [{ edge: [0, 0.02 * m], blur: 0.004 * m, color: C.lit, a: 0.4 }] });
        for (const u of [G.u0 + 0.03, G.u1 - 0.03]) P.form(g, q(u - 0.045, G.h - 0.05, u + 0.045, H.eave - 0.02), { fill: C.beam, grain: 0.1, layers: [{ edge: [s * 0.025 * m, 0], blur: 0.004 * m, color: C.lit, a: 0.85 }] });
        Train.parts.ledge(g, 'gt' + H.i, at(G.u0 + 0.08, top + 0.06), at(G.u1 - 0.08, top + 0.06), 0.13 * m, 0.04 * m, { fill: C.snow }); Train.parts.ledge(g, 'gb' + H.i, at(G.u0 - 0.06, G.h + 0.06), at(G.u1 + 0.06, G.h + 0.06), 0.06 * m, 0.03 * m, { fill: C.snow });
        Train.parts.icicles(g, 'gi' + H.i, at(G.u0, G.h - 0.07), at(G.u1, G.h - 0.07), 12, 0.3 * m, 0.02 * m);
    }
    function woodpile(g, H) {
        const { m, C } = H, r = Motion.rng('logs'), x0 = H.x - 1.02 * m, x1 = H.x - 0.34 * m, y = H.y + 0.2 * m, R = 0.085 * m;
        P.form(g, [[x0 - 3, y + 4, 1], [x0, y - 0.86 * m, 1], [x1, y - 0.8 * m, 1], [x1 + 3, y + 4, 1]], { fill: C.deep, grain: 0 });
        for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const x = lerp(x0 + R, x1 - R, (i + (j % 2) * 0.45) / 4.45) + (r() - 0.5) * 2, yy = y - R * (0.9 + j * 1.75) + (r() - 0.5) * 2, q = R * (0.8 + 0.34 * r()); if (x > x1 - R * 0.4) continue; P.form(g, P.ell(x, yy, q, q * (0.85 + 0.2 * r()), r() * 3, 7), { fill: mix(C.shut, C.wall, r() * 0.6), grain: 0.1, layers: [{ edge: [q * 0.26, -q * 0.2], blur: q * 0.08, color: C.shutLit, a: 0.75 }, { mass: P.ell(x, yy, q * 0.4, q * 0.35), blur: q * 0.14, color: C.deep, a: 0.45 }] }); if (RELIT) { g.save(); g.globalAlpha = 0.8; dot(g, x - q * 0.24, yy + q * 0.16, q * 0.66, q * 0.62, 0, '#6b3a22'); g.restore(); } g.save(); g.strokeStyle = C.deep; g.lineWidth = 0.012 * m; for (const [e, a] of [[1, 0.9], [0.62, 0.55], [0.3, 0.6]]) { g.globalAlpha = a; g.beginPath(); g.ellipse(x + (1 - e) * q * 0.12, yy, q * e, q * e * 0.92, j, 0, TAU); g.stroke(); } if (r() < 0.4) line(g, [[x, yy], [x + q * 0.4, yy - q * 0.3], [x + q * 0.8, yy - q * 0.4]], 0.014 * m, C.deep, 0.7, 0.2, 0.2); g.restore(); }
        snowForm(g, [[x0 - 0.08 * m, y - 0.74 * m], [x0 - 0.06 * m, y - 0.98 * m], [lerp(x0, x1, 0.3), y - 1.12 * m], [lerp(x0, x1, 0.7), y - 1.04 * m], [x1 + 0.08 * m, y - 0.88 * m], [x1 + 0.08 * m, y - 0.7 * m], [lerp(x0, x1, 0.75), y - 0.78 * m], [lerp(x0, x1, 0.4), y - 0.72 * m]], C, m, { sx: 1 });
        pile(g, crest('wp', [[x0 - 0.4 * m, y + 0.1 * m], [x0, y - 0.02 * m], [x1, y], [x1 + 0.4 * m, y + 0.12 * m]], 0.16 * m, 2), 0.4 * m, C, m, { sx: 1 });
    }

    // --- what stands in the middle ------------------------------------------------------------------
    const FIR = { x: 706, y: 668, w: 250, h: 560 }, WELL = { x: 1126, y: 744 }, SLED = { x: 372, y: 812 };
    const NC = { wall: '#0c2640', deep: '#050f1a', plank: '#061524', lit: '#5fa9cb', snow: '#2b72a3', top: '#93cfe2', shade: '#134269', beam: '#0a1f33', shut: '#1b4a6b', shutLit: '#6fb1d0' };
    function fir(g) {
        const { x, y, w, h } = FIR, C = { snow: '#1d527c', top: '#2b6b97', shade: '#0e2f4d', lit: '#8ccae0', low: '#153f63', under: '#071727', dark: '#071626' };
        P.form(g, [[x - 14, y + 8, 1], [x - 9, y - 90, 1], [x + 9, y - 90, 1], [x + 17, y + 8, 1]], { fill: '#071523', layers: [{ edge: [4, 0], blur: 1, color: '#3f88b2', a: 0.6 }] });
        // from the ground up: every tier a skirt with its own lean, corners and notches
        const T = [[-4, -40, 286, 250, 0.42, 0.58, false, 1.2], [14, -124, 226, 262, 0.5, 0.46, true, 1.05], [2, -232, 158, 330, 0.36, 0.56, false, 0.9]];
        T.forEach(([dx, dy, tw, th, nR, nL, flip, k], i) => Wood.parts.fir(g, 'square' + i, { x: x + dx, y: y + dy, w: tw, h: th, side: 1, lean: 3 + i * 5, hung: true, flip, k, notchR: nR, notchL: nL, litA: 0.8, c: C }));
        pile(g, crest('fir', [[x - 130, y + 20], [x - 40, y + 4], [x + 40, y + 2], [x + 140, y + 22]], 13, 2), 46, NC, 60, { sx: 1, lit: 0.5 });
    }
    function well(g) {
        const { x, y } = WELL, m = M(y) * 0.86, C = NC, p = (u, h) => [x + u * m + 0.05 * h * m, y - h * m];
        // the ring of stones, its mouth, the drift that climbs it
        const ring = [C1(p(-0.58, 0.04)), p(-0.6, 0.3), C1(p(-0.58, 0.62)), p(0, 0.5), C1(p(0.58, 0.62)), p(0.6, 0.3), C1(p(0.58, 0.04))];
        P.form(g, P.ell(...p(0, 0.62), 0.6 * m, 0.2 * m, 0, 12), { fill: C.deep, grain: 0 });
        P.form(g, ring, { fill: '#123650', layers: [
            { paint: (k) => { const r = Motion.rng('stones'); for (let j = 0; j < 4; j++) { const h = 0.02 + j * 0.16; line(k, [p(-0.62, h + 0.1), p(0, h - 0.02), p(0.62, h + 0.1)], 0.03 * m, C.deep, 0.8, 0.5, 0.8); for (let i = 0; i < 6; i++) { const u = -0.55 + (i + (j % 2) * 0.5 + r() * 0.3) * 0.2, d = 0.1 * (u / 0.6) ** 2; line(k, [p(u, h + d - 0.02), p(u + 0.01, h + d + 0.15)], 0.026 * m, C.deep, 0.8, 0.5, 0.7); } } } },
            { edge: [-0.2 * m, 0], blur: 0.12 * m, color: C.deep, a: 0.8, spray: 0.4 }, { edge: [0.0, -0.05 * m], blur: 0.02 * m, color: C.lit, a: 0.7, spray: 0.5 }, { edge: [0.05 * m, 0], blur: 0.02 * m, color: C.lit, a: 0.6, spray: 0.5 }] });
        snowForm(g, [p(-0.66, 0.56), p(-0.6, 0.7), p(-0.3, 0.66), p(0, 0.6), p(0.34, 0.66), p(0.62, 0.72), p(0.68, 0.58), p(0.4, 0.5), p(0.1, 0.42), p(-0.2, 0.48), p(-0.46, 0.46)], C, m, { sx: 0.5 });
        // two posts, the drum with its rope, the crank
        for (const sd of [-1, 1]) P.form(g, [C1(p(sd * 0.46 - 0.05, 0.55)), C1(p(sd * 0.44 - 0.05, 1.6)), C1(p(sd * 0.44 + 0.05, 1.62)), C1(p(sd * 0.46 + 0.05, 0.55))], { fill: C.beam, grain: 0.1, layers: [{ edge: [0.03 * m, 0], blur: 0.006 * m, color: C.lit, a: 0.8 }] });
        P.form(g, [C1(p(-0.44, 1.12)), C1(p(0.44, 1.14)), C1(p(0.44, 1.28)), C1(p(-0.44, 1.26))], { fill: C.shut, grain: 0.1, layers: [{ edge: [0, 0.05 * m], blur: 0.02 * m, color: C.deep, a: 0.9 }, { paint: (k) => { for (let i = 0; i < 6; i++) line(k, [p(-0.12 + i * 0.05, 1.1), p(-0.1 + i * 0.05, 1.3)], 0.02 * m, C.shutLit, 0.6); } }] });
        Train.parts.rod(g, [p(0.46, 1.2), p(0.66, 1.2), p(0.68, 1.0), p(0.8, 0.99)], 0.05 * m, C.deep, C.lit, 0.8);
        line(g, [p(0.04, 1.12), p(0.05, 0.9), p(0.05, 0.74)], 0.022 * m, C.shutLit, 0.8, 0.5, 0.9);
        P.form(g, [C1(p(-0.07, 0.76)), C1(p(0.18, 0.77)), C1(p(0.15, 0.5)), C1(p(-0.04, 0.5))], { fill: C.shut, layers: [{ edge: [0.04 * m, 0], blur: 0.01 * m, color: C.shutLit, a: 0.8 }, { edge: [-0.05 * m, 0], blur: 0.02 * m, color: C.deep, a: 0.8 }] });
        // its hood: boards, and more snow than a hood can carry
        P.form(g, [C1(p(-0.8, 1.42)), C1(p(-0.04, 2.0)), C1(p(0.8, 1.46)), C1(p(0.7, 1.4)), p(0, 1.72), C1(p(-0.7, 1.36))], { fill: C.deep, grain: 0.1 });
        snowForm(g, [p(-0.92, 1.36), p(-0.8, 1.66), p(-0.42, 1.98), p(-0.1, 2.24), p(0.12, 2.26), p(0.46, 1.98), p(0.84, 1.7), p(0.95, 1.4), p(0.78, 1.5), p(0.4, 1.68), p(0.02, 1.86), p(-0.34, 1.66), p(-0.76, 1.44)], C, m * 1.3, { sx: 0.6 });
        Train.parts.icicles(g, 'wellL', p(-0.8, 1.42), p(-0.3, 1.66), 6, 0.3 * m, 0.022 * m); Train.parts.icicles(g, 'wellR', p(0.35, 1.68), p(0.84, 1.46), 6, 0.26 * m, 0.022 * m);
        pile(g, crest('well', [[x - 0.95 * m, y + 0.14 * m], [x - 0.5 * m, y - 0.02 * m], [x + 0.5 * m, y - 0.06 * m], [x + 0.95 * m, y + 0.14 * m]], 0.22 * m, 3), 0.55 * m, C, m, { sx: 0.6 });
    }
    function sledge(g) {
        const { x, y } = SLED, m = M(y), C = NC, p = (u, h, z = 0) => [x + (u + z * 0.55) * m, y - (h + z * 0.42) * m];
        for (const z of [0.62, 0]) { P.form(g, [C1(p(-0.62, 0.0, z)), C1(p(-0.6, 0.07, z)), p(0.3, 0.06, z), p(0.62, 0.12, z), p(0.74, 0.3, z), C1(p(0.7, 0.46, z)), C1(p(0.77, 0.47, z)), p(0.83, 0.28, z), p(0.7, 0.04, z), p(0.4, -0.02, z)], { fill: C.beam, grain: 0.1, layers: [{ edge: [0, -0.02 * m], blur: 0.004 * m, color: C.lit, a: 0.9 }] }); for (const u of [-0.42, 0.05, 0.44]) P.form(g, [C1(p(u - 0.03, 0.04, z)), C1(p(u - 0.03, 0.26, z)), C1(p(u + 0.03, 0.26, z)), C1(p(u + 0.03, 0.04, z))], { fill: C.beam, grain: 0 }); if (z) for (let i = 0; i < 4; i++) P.form(g, [C1(p(-0.62, 0.25, i * 0.17)), C1(p(0.6, 0.27, i * 0.17)), C1(p(0.61, 0.27, i * 0.17 + 0.13)), C1(p(-0.61, 0.25, i * 0.17 + 0.13))], { fill: C.shut, layers: [{ edge: [0, 0.02 * m], blur: 0.006 * m, color: C.deep, a: 0.8 }] }); }
        snowForm(g, [p(-0.68, 0.24, 0.1), p(-0.62, 0.38, 0.3), p(-0.3, 0.44, 0.52), p(0.1, 0.42, 0.6), p(0.44, 0.34, 0.56), p(0.56, 0.3, 0.3), p(0.42, 0.29, 0.04), p(0.1, 0.25, -0.02), p(-0.2, 0.3, -0.02), p(-0.5, 0.2, -0.02)], C, m * 0.8, { sx: 0.8 });
        line(g, [p(0.74, 0.42), p(1.0, 0.1), p(1.24, 0.0, 0.1), p(1.42, 0.02, 0.3)], 0.024 * m, C.deep, 0.9, 0.3, 0.4);
        pile(g, crest('sled', [p(-0.95, -0.1), p(-0.5, 0.0), p(0.2, -0.02), p(0.7, -0.1)], 0.1 * m, 2), 0.34 * m, C, m, { sx: 0.6, lit: 0.5 });
    }

    // =========================================================================================
    // THE LIGHT OF THE SQUARE: doors, shutters, and everything they fall on
    // =========================================================================================
    const STEPS = 6, qz = (v) => Math.round(clamp(v) * STEPS) / STEPS;
    const arch = (H, u0, u1) => { const D = H.door, h0 = D.h, h1 = D.h + D.H, a = (u) => 0.1 * (1 - ((u - D.u) / (D.w / 2)) ** 2); return [C1(H.at(u0, h0)), C1(H.at(u1, h0)), C1(H.at(u1, h1 - 0.04 + a(u1))), H.at((u0 + u1) / 2, h1 - 0.04 + a((u0 + u1) / 2)), C1(H.at(u0, h1 - 0.04 + a(u0)))]; };
    // the shape a door throws: metres of its two edges at `d` metres from the wall
    function beam(H, o) { const D = H.door, e = D.u - D.hinge * D.w / 2, f = e + D.hinge * D.w * (1 - Math.cos(o * 1.5)), a = Math.min(e, f), b = Math.max(e, f), X = GX(H.x, H.y); return (d, k = 1) => [X + a + D.a * d - (0.3 * o * d + 0.12) * k + 0.12, X + b + D.a * d + (0.3 * o * d + 0.12) * k - 0.12]; }
    function spill(k, H, o) {
        const m = H.m, Z = GZ(H.y), B = beam(H, o), T = H.steps ? treads(H).list : [], d0 = T.length ? T[T.length - 1].b : 0.06, d1 = d0 + 2.7, h0 = T.length ? 0 : H.door.h;
        const poly = (a, b, h, w) => { const [p, q] = B(a, w), [r, s] = B(b, w); return [C1(pt(p, Z - a, h)), C1(pt(q, Z - a, h)), C1(pt(s, Z - b, h)), C1(pt(r, Z - b, h))]; };
        const paint = (quad, a, b, h, f0, f1) => { const y0 = pt(0, Z - a, h)[1], y1 = pt(0, Z - b, h)[1]; P.form(k, quad, { fill: '#00000000', grain: 0, layers: [[1.35, '#dd6c3a', 0.6, 0.09, 0.5], [1, '#ffb45a', 1, 0.03, 0.35], [0.3, '#ffe0a0', 0.8, 0.08, 0.3]].map(([w, col, al, bl, sp], j) => ({ paint: (c) => { const G = c.createLinearGradient(0, y0, 0, y1), al2 = (v) => Math.round(255 * clamp(v)).toString(16).padStart(2, '0'); for (const t of [0, 0.3, 0.6, 0.85, 1]) G.addColorStop(t, foot(col, lerp(y0, y1, t), H.x) + al2(Math.min(1, lerp(f0, f1, t) * (j === 1 ? 1.5 : 1)) ** (1 + j * 0.5))); c.fillStyle = G; c.fill(P.shape(poly(a, b, h, w))); }, blur: bl * m, a: al, spray: sp, dot: 1 })) }); };
        for (const t of T) { const q = t.quad.map((p) => [p[0], p[1] + 0.03 * m, 1]); paint(q, t.a, t.b, t.h, 1, 1); }
        const y0 = pt(0, Z - d0, h0)[1]; paint([[H.x - 5 * m, y0 - 2, 1], [H.x + 5 * m, y0 - 2, 1], [H.x + 5 * m, pt(0, Z - d1)[1] + 6, 1], [H.x - 5 * m, pt(0, Z - d1)[1] + 6, 1]], d0, d1, 0, T.length ? 0.9 : 1, 0);
    }
    function opening(k, H, o) {
        const D = H.door, m = H.m, { at } = H, u0 = D.u - D.w / 2, u1 = D.u + D.w / 2, th = o * 1.5, uh = D.u + D.hinge * D.w / 2, uf = uh - D.hinge * D.w * Math.cos(th), dz = D.w * Math.sin(th) / GZ(H.y), far = (h) => H.back(at(uf, h), dz), y = (h) => at(D.u, h)[1], X = (u, h) => at(D.u + u * D.w, D.h + h);
        const r = Motion.rng('in' + H.i), kind = H.i % 3;
        P.form(k, arch(H, u0, u1), { fill: '#f0a24a', grain: 0.12, layers: [
            { grad: [0, y(D.h + D.H), 0, y(D.h), [[0, '#96491c'], [0.3, '#e08c3a'], [0.62, '#ffc873'], [1, '#ffe6ae']]] },
            // a slice of room: the edge of a table, a back, a lamp, a coat on its peg
            { paint: (c) => { const f = (col, ...p) => { c.fillStyle = col; c.fill(P.shape(p.map(([u, h, k]) => (k ? C1(X(u, h)) : X(u, h))))); }, sd = -D.hinge;
                f('#b3622a', [-0.7, 0.16, 1], [0.7, 0.16, 1], [0.7, 0.2, 1], [-0.7, 0.2, 1]); // the skirting, a table with somebody's back, a shelf, a coat on its peg
                f('#8a4319', [sd * 0.0, 0.72, 1], [sd * 0.7, 0.74, 1], [sd * 0.7, 0.64, 1], [sd * 0.02, 0.63, 1]); f('#8a4319', [sd * 0.08, 0.66, 1], [sd * 0.13, 0.66, 1], [sd * 0.13, 0.17, 1], [sd * 0.09, 0.17, 1]);
                f('#6b2c12', [sd * 0.2, 0.2, 1], [sd * 0.19, 0.66], [sd * 0.22, 0.86], [sd * 0.3, 0.93, 1], [sd * 0.27, 1.0], [sd * 0.29, 1.12], [sd * 0.37, 1.15], [sd * 0.44, 1.1], [sd * 0.44, 0.99], [sd * 0.41, 0.93, 1], [sd * 0.5, 0.85], [sd * 0.56, 0.2, 1]);
                if (kind === 1) f('#7d331b', [sd * 0.12, 1.52, 1], [sd * 0.05, 1.42], [sd * 0.02, 1.0, 1], [sd * 0.24, 1.0, 1], [sd * 0.2, 1.42]); else { f('#7a3917', [sd * -0.02, 1.33, 1], [sd * 0.5, 1.34, 1], [sd * 0.5, 1.3, 1], [sd * -0.02, 1.29, 1]); for (const u of [0.06, 0.18, 0.3]) { const p = X(sd * u, 1.39); dot(c, p[0], p[1], 0.055 * m, 0.055 * m, 0, '#c2773a'); } } }, blur: 0.006 * m, a: 0.85 },
            { mass: P.ell(...X(-D.hinge * 0.14, 1.62), 0.07 * m, 0.07 * m), blur: 0.03 * m, color: '#fffbe0' },
            { mass: [C1(at(uh, D.h - 0.05)), C1(far(D.h + 0.02)), C1(far(D.h + D.H + 0.02)), C1(at(uh, D.h + D.H + 0.14))], color: '#3d1f16', a: 1 },
            { paint: (c) => { for (let i = 1; i < 4; i++) { const t = i / 4; line(c, [lp(at(uh, D.h), far(D.h), t), lp(at(uh, D.h + D.H), far(D.h + D.H), t)], 0.02 * m, '#1c0d0c', 0.8, 0.5, 0.8); } line(c, [far(D.h + 0.02), far(D.h + 1), far(D.h + D.H)], 0.045 * m, '#ffcf80', 0.95, 0.5, 0.9); if (H.i === 0 && Math.cos(th) > 0.2) { const p = lp(lp(at(uh, D.h), far(D.h), 0.5), lp(at(uh, D.h + D.H), far(D.h + D.H), 0.5), 0.72); c.save(); c.translate(...p); c.scale(Math.cos(th) * 1.15, 1); littleWreath(c, m * 0.96, { top: '#c9b9a8', snow: '#8a7f86' }); P.form(c, heart(0, 0, 0.09 * m), { fill: '#ffd98e', grain: 0 }); c.restore(); } } },
            { edge: [0, 0.05 * m], blur: 0.02 * m, color: '#4a1f10', a: 0.8 },
        ] });
        // the jambs and the lintel take the light on their inner edge
        line(k, [at(u0 - 0.015, D.h), at(u0 - 0.015, D.h + D.H / 2), at(u0 - 0.015, D.h + D.H - 0.05)], 0.04 * m, '#ffc36e', 0.9, 0.3, 0.6); line(k, [at(u1 + 0.015, D.h), at(u1 + 0.015, D.h + D.H / 2), at(u1 + 0.015, D.h + D.H - 0.05)], 0.04 * m, '#ffc36e', 0.9, 0.3, 0.6);
    }
    const LAYER = (g, key, H, o, fn) => { const c = H.at(H.door.u, H.door.h), m = H.m; cached(g, key + H.i + '@' + o, c[0] - 4.6 * m, c[1] - 2.5 * m, 9.2 * m, 2.5 * m + (H.door.h + 5) * m, fn); };
    // a piece of house once more in front of the light, cold and then as lit as the door is open
    function over(g, key, H, fn, o) { const c = H.at(0, H.eave * 0.6), m = H.m, b = [c[0] - 2.6 * m, c[1] - 2.4 * m, 5.2 * m, 5.2 * m]; cached(g, key + H.i, ...b, (k) => fn(k, H)); g.save(); g.globalAlpha *= o; cached(g, key + H.i + 'lit', ...b, (k) => relit(k, (q) => fn(q, H), H)); g.restore(); }
    // door i, open 0..1: the light on the snow first, then the hole, then what hangs in front of it
    function door(g, i, open, flick = 1) {
        const o = qz(open), H = HOUSES[i], D = H.door, m = H.m; if (!o) return;
        LAYER(g, 'door', H, o, (k) => { spill(k, H, o); opening(k, H, o); });
        if (H.hood) over(g, 'hood', H, hood, o); if (H.steps?.rail) over(g, 'rails', H, rails, o);
        const c = H.at(D.u, D.h + 0.8), f = H.at(D.u, 0), d = 1.3 * D.a * m; glow(g, c[0], c[1], 2.1 * m, '#ff9238', 0.5 * o * flick); glow(g, c[0], c[1], 0.8 * m, '#ffc478', 0.2 * o * flick); glow(g, f[0] + d, f[1] + 0.8 * m, 2.6 * m, '#ff9a48', 0.42 * o * flick, 0.36);
    }
    function winOpen(k, H, W, key, o) {
        const { at, q, m, C } = H, u0 = W.u - W.w / 2, u1 = W.u + W.w / 2, h0 = W.h, h1 = W.h + W.H, y0 = at(0, h1)[1], y1 = at(0, h0)[1], r = Motion.rng('wo' + key), wm = W.w;
        P.form(k, q(u0 - 0.04, h0 - 0.03, u1 + 0.04, h1 + 0.04), { fill: '#2a1512', grain: 0 });
        P.form(k, q(u0, h0, u1, h1), { fill: '#ffc265', grain: 0.14, layers: [
            { grad: [0, y0, 0, y1, [[0, '#d97a30'], [0.4, '#ffc265'], [1, '#ffe9b4']]] }, { mass: P.ell(...at(W.u + 0.05, h0 + W.H * 0.42), wm * 0.3 * m, W.H * 0.3 * m), blur: 0.07 * m, color: '#fff7d6', a: 0.9 },
            { mass: [[C1(at(u0 - 0.02, h1 + 0.02)), C1(at(u0 + wm * 0.42, h1 + 0.02)), at(u0 + wm * 0.2, h0 + W.H * 0.5), C1(at(u0 - 0.02, h0 + W.H * 0.25))], [C1(at(u1 + 0.02, h1 + 0.02)), C1(at(u1 - wm * 0.4, h1 + 0.02)), at(u1 - wm * 0.18, h0 + W.H * 0.52), C1(at(u1 + 0.02, h0 + W.H * 0.2))]], blur: 0.01 * m, color: '#c25f28', a: 0.75 },
            r() < 0.5 ? { mass: [C1(at(W.u - 0.12, h0)), at(W.u - 0.1, h0 + 0.16), at(W.u - 0.03, h0 + 0.2), at(W.u - 0.02, h0 + 0.3), at(W.u + 0.07, h0 + 0.3), at(W.u + 0.07, h0 + 0.2), at(W.u + 0.14, h0 + 0.14), C1(at(W.u + 0.16, h0))], blur: 0.008 * m, color: '#7c3314', a: 0.85 } : { paint: (c) => { for (const u of [-0.1, 0.02, 0.11]) { const p = at(W.u + u, h0), hh = (0.1 + 0.08 * r()) * m; c.fillStyle = '#fff3cf'; c.fillRect(p[0] - 0.014 * m, p[1] - hh, 0.028 * m, hh); dot(c, p[0], p[1] - hh - 0.03 * m, 0.014 * m, 0.032 * m, 0, '#fffdf0'); } } },
            { paint: (c) => { for (const t of W.one ? [] : [0.5]) line(c, [at(lerp(u0, u1, t), h0), at(lerp(u0, u1, t) + 0.004, (h0 + h1) / 2), at(lerp(u0, u1, t), h1)], 0.045 * m, '#3a1b12', 1, 0.5, 1); line(c, [at(u0, h0 + W.H * 0.56), at(W.u, h0 + W.H * 0.565), at(u1, h0 + W.H * 0.56)], 0.035 * m, '#3a1b12', 1, 0.5, 1); } },
        ] });
        // the two leaves, on their way to the wall
        const th = o * 2.75, w = (W.one ? W.w : W.w / 2), cs = Math.cos(th), sn = Math.sin(th) * 0.12;
        for (const sd of W.one ? [-1] : [-1, 1]) {
            const uh = sd < 0 ? u0 : u1, uf = uh - sd * w * cs, pts = [C1(at(uh, h0)), C1(at(uf, h0 - sn * W.H)), C1(at(uf, h1 + sn * 0.3 * W.H)), C1(at(uh, h1))], face = th > Math.PI / 2;
            P.form(k, pts, { fill: face ? mix(C.shut, '#7a4a30', 0.35) : C.shut, layers: [{ paint: (c) => { for (let i = 1; i < 3; i++) line(c, [lp(pts[0], pts[1], i / 3), lp(pts[3], pts[2], i / 3)], 0.02 * m, C.deep, 0.7, 0.5, 0.7); for (const t of [0.16, 0.84]) line(c, [lp(pts[0], pts[3], t), lp(pts[1], pts[2], t)], 0.045 * m, C.deep, 0.7, 0.3, 0.8); } }, { edge: [-sd * 0.05 * m, 0], blur: 0.02 * m, color: '#f39b48', a: 0.8, spray: 0.4 }, { edge: [0, -0.015 * m], blur: 0.004 * m, color: C.shutLit, a: 0.7 }] });
            const c = lp(lp(pts[0], pts[1], 0.5), lp(pts[3], pts[2], 0.5), 0.62), R = Math.min(0.062, w * 0.2) * m; if (Math.abs(cs) > 0.35) { k.save(); k.translate(c[0], c[1]); k.scale(Math.abs(cs), 1); P.form(k, heart(0, 0, R), { fill: face ? C.deep : GOLD, grain: 0 }); k.restore(); }
        }
        Train.parts.ledge(k, 'vs' + key, at(u0 - 0.11, h0 - 0.05), at(u1 + 0.11, h0 - 0.05), 0.07 * m, 0.03 * m, { fill: '#e2a86c', last: [{ edge: [0, 0.03 * m], blur: 0.01 * m, color: '#8a6a6e', a: 0.8 }] });
    }
    function shutters(g, i, open, flick = 1) {
        const o = qz(open), H = HOUSES[i], m = H.m; if (!o) return;
        const W = [...H.win, ...(H.dorm ? [H.dorm] : [])];
        W.forEach((w, j) => { const c = H.at(w.u, w.h + w.H / 2); cached(g, `win${i}.${j}@${o}`, c[0] - 1.2 * m, c[1] - 0.9 * m, 2.4 * m, 1.8 * m, (k) => { winOpen(k, H, w, w === H.dorm ? 'dorm' + i : i + 'w' + j, o); }); glow(g, c[0], c[1], 1.25 * m, '#ff9238', 0.62 * o * flick); glow(g, c[0], c[1], 0.5 * m, '#ffcf88', 0.4 * o * flick); });
        if (H.gal) over(g, 'gal', H, gallery, o);
    }
    // the same houses, painted again as nothing but the light that comes up from the square: laid
    // over the blue ones, 0..1. Every form first cuts away what it hides.
    function relit(g, fn, K) {
        const real = PaintedLight.form;
        const lit = (c, pts, o = {}) => { const H = CUR ?? K, m = H.m, s = H.s ?? 0, bb = o.box, sh = P0.shape(pts); c.save(); c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#000'; c.fill(sh); c.restore();
            real(c, pts, { fill: '#00000000', grain: 0, dot: 0.75, box: bb, layers: [
                { grad: [0, H.y - 2.6 * m, 0, H.y, [[0, '#d8702c00'], [0.6, '#d8652c70'], [1, foot('#e8863a', H.y, H.x) + 'c0']]], a: 0.5 },
                { edge: [s * 0.13 * m, 0.08 * m], blur: 0.07 * m, color: foot('#ff9a48', H.y - 0.6 * m, H.x), a: 0.8, spray: 0.45 }, { edge: [s * 0.02 * m, 0.012 * m], blur: 0.006 * m, color: foot('#ffd08a', H.y - 0.6 * m, H.x), a: 0.45 }] }); };
        PaintedLight.form = P.form = lit; RELIT = true; try { fn(g); } finally { RELIT = false; PaintedLight.form = real; P.form = (c, pts, o) => P0.form(c, pts, { dot: 0.75, ...o }); }
    }
    // the light comes from the ground: the roofs' tips keep the night
    const fadeUp = (c) => { const G = c.createLinearGradient(0, 40, 0, 520); G.addColorStop(0, '#0003'); G.addColorStop(1, '#000'); c.save(); c.globalCompositeOperation = 'destination-in'; c.fillStyle = G; c.fillRect(-100, -70, 1800, 1040); c.restore(); };
    const rankLit = (g, r) => relit(g, (c) => { for (const i of RANKS[r]) { CUR = HOUSES[i]; houseBody(c, CUR); } CUR = null; fadeUp(c); });
    const warmFir = (g) => { relit(g, fir, { m: 62, s: 0, y: FIR.y }); }, warmWell = (g) => relit(g, well, { m: M(WELL.y), s: -1, y: WELL.y }), warmSledge = (g) => relit(g, sledge, { m: M(SLED.y), s: -1, y: SLED.y });

    // =========================================================================================
    // WHAT THE WIND MOVES
    // =========================================================================================
    const POTS = () => HOUSES.map((H) => { const [u, t] = H.chim, b = H.slope(Math.sign(u), t); return [b[0] + H.lean * 0.12 * H.m, b[1] - 1.05 * H.m, H.m, H.fog]; });
    function smoke(g, t, wind = 1, only = null) {
        const puff = (v) => Motion.sprite('village:puff' + v, { x: -100, y: -80, w: 200, h: 160 }, 0.8, (c) => { const r = Motion.rng('vpuff' + v), n = 8; P0.form(c, Array.from({ length: n }, (_, i) => { const a = i / n * TAU, q = 42 + 18 * r(); return [Math.cos(a) * q * 1.25, Math.sin(a) * q * 0.62]; }), { fill: '#5e9dc2', soft: 9, grain: 0.18, box: [-98, -78, 98, 78], layers: [{ edge: [-6, 18], blur: 14, color: '#22608d', a: 0.75, spray: 0.3 }, { edge: [8, -10], blur: 10, color: '#a9d4e4', a: 0.6, spray: 0.3 }] }); });
        POTS().forEach(([x, y, m, fog], h) => { if (only && !only.includes(h)) return; const N = 13, T = 4.2; for (let i = 0; i < N; i++) { const u = (((i / N + t / T + h * 0.37) % 1) + 1) % 1, s = Motion.rng('vs' + h + '.' + i), k = m / 100, q = (0.16 + 0.95 * u ** 0.8) * k, rag = 0.55 + 0.45 * Math.sin(i * 2.4 + h); const X = x - wind * (250 * u ** 1.25 + 14 * u) * k, Y = y - (26 * Math.min(1, u * 5) + 64 * u * (1.3 - wind * 0.7)) * k + (s() - 0.5) * 46 * u * k + 6 * Math.sin(t * 2.2 + i * 1.7) * u, a = Math.min(1, u * 12) * (1 - u) ** 1.3 * 0.75 * rag; if (a < 0.01) continue; g.save(); g.globalAlpha = a * (1 - fog * 0.3); g.translate(X, Y); g.rotate((s() - 0.5) * 0.5 * u); g.scale(q * (1 + 0.5 * wind), q); puff(i % 3).draw(g); g.restore(); } });
    }
    // powder torn off the roofs and off the ground
    function powder(g, t, wind = 1) {
        g.save(); g.fillStyle = '#d3ecf6'; HOUSES.forEach((H, h) => { const a = H.slope(-1, 1), b = H.slope(-1, 0.72), r = Motion.rng('pw' + h), N = 26; for (let i = 0; i < N; i++) { const p = lp(a, b, r()), ph = r(), T = 0.9 + r() * 0.8, sz = (0.5 + r() * 1.1) * H.m / 95, u = (((t / T + ph) % 1) + 1) % 1, gust = clamp(Math.sin(t * 1.3 - h * 0.8 + p[1] * 0.004) * 1.2 + 0.35); g.globalAlpha = 0.7 * gust * wind * Math.sin(Math.PI * u) ** 0.7; if (g.globalAlpha < 0.02) continue; dot(g, p[0] - wind * 95 * u, p[1] - 0.2 * H.m + 26 * u * u - 8 * Math.sin(u * 5 + i), sz * 1.7, sz * 0.8, 0.2); } }); g.restore();
    }
    // the washing somebody forgot between the gallery and the farthest house: stiff as boards
    const LINE = { a: [1092, 372], b: [1352, 356], sag: 26 };
    const lineAt = (t) => [lerp(LINE.a[0], LINE.b[0], t), lerp(LINE.a[1], LINE.b[1], t) + LINE.sag * 4 * t * (1 - t)];
    const CLOTH = [
        { t: 0.17, w: 44, col: '#1a4265', pts: [[-17, 0, 1], [-5, 2, 1], [0, 6], [6, 2, 1], [17, 0, 1], [30, 26, 1], [20, 32, 1], [15, 22, 1], [17, 56, 1], [-15, 58, 1], [-14, 23, 1], [-20, 33, 1], [-30, 28, 1]] },
        { t: 0.40, w: 30, col: '#5b2338', pts: [[-13, 0, 1], [13, 0, 1], [15, 24], [13, 66, 1], [18, 71, 1], [5, 71, 1], [1, 30, 1], [-4, 72, 1], [-17, 71, 1], [-11, 65, 1], [-15, 26]] },
        { t: 0.58, w: 12, col: '#1d4a6e', pts: [[-5, 0, 1], [5, 0, 1], [6, 22], [14, 30], [10, 36], [-3, 31], [-6, 20]] }, { t: 0.655, w: 12, col: '#1d4a6e', pts: [[-5, 0, 1], [5, 0, 1], [5, 21], [13, 30], [8, 36], [-4, 30], [-6, 19]] },
        { t: 0.83, w: 50, col: '#22527a', pts: [[-22, 0, 1], [22, 0, 1], [24, 30], [22, 52, 1], [8, 49], [-8, 53], [-23, 50, 1], [-21, 24]] },
    ];
    function wash(g, t, wind = 1) {
        const pts = Array.from({ length: 9 }, (_, i) => lineAt(i / 8)); line(g, pts, 2.2, '#0a1d30', 1, 0.5, 0.9); g.save(); g.translate(0, -1.2); line(g, pts, 0.9, '#9ed3e6', 0.7, 0.5, 0.5); g.restore();
        CLOTH.forEach((c, i) => { const [x, y] = lineAt(c.t), a = wind * (0.1 + 0.09 * Math.sin(t * 2.3 + i * 0.9) + 0.035 * Math.sin(t * 5.1 + i * 2)) + 0.01; g.save(); g.translate(x, y); g.rotate(a); cached(g, 'cloth' + i, -44, -10, 88, 110, (k) => {
            const r = Motion.rng('cloth' + i); P.form(k, c.pts, { fill: c.col, layers: [{ edge: [-7, 0], blur: 4, color: '#071727', a: 0.7, spray: 0.3 }, { paint: (q) => { for (let j = 0; j < 4; j++) { const x = (r() - 0.5) * c.w * 0.7; line(q, [[x, 4], [x + (r() - 0.5) * 5, 24], [x + (r() - 0.5) * 8, 50]], 1.4, j % 2 ? '#071727' : '#6fb1d0', 0.5, 0.3, 0.1); } } }, { edge: [2.4, 0], blur: 1, color: '#8ccbe2', a: 0.8, spray: 0.4 }, { edge: [0, 6], blur: 3, color: '#a9dcee', a: 0.5, spray: 0.8 }] });
            const low = Math.max(...c.pts.map((p) => p[1])); Train.parts.icicles(k, 'cl' + i, [-c.w * 0.36, low - 3], [c.w * 0.36, low - 3], Math.max(2, Math.round(c.w / 11)), 12, 1.4);
            for (const x of c.w > 20 ? [-c.w * 0.3, c.w * 0.3] : [0]) { k.fillStyle = '#0a1d30'; k.fillRect(x - 1.4, -5, 2.8, 9); }
            Train.parts.ledge(k, 'cs' + i, [-c.w * 0.36, 0], [c.w * 0.36, 0], 3.4, 1.4, { fill: '#5aa9d0' }); }); g.restore(); });
    }

    // the near black we look past: the corner of the last house, two drifts in our own shadow
    function front(g) {
        const K = { col: '#061220', edge: '#1d5580' }, C = { snow: '#123a5e', top: '#3f86b0', shade: '#081c30', beam: K.col, deep: '#040b14', lit: '#2f6f99' };
        P.form(g, [[-90, 960, 1], [-90, -60, 1], [16, -60, 1], [8, 200], [18, 520], [10, 760], [30, 960, 1]], { fill: K.col, grain: 0.2, layers: [
            { paint: (k) => { const r = Motion.rng('post'); for (let i = 0; i < 26; i++) { const x = -60 + r() * 84, y = r() * 860, l = 80 + r() * 220; line(k, [[x, y], [x + (r() - 0.5) * 6, y + l / 2], [x + (r() - 0.5) * 8, y + l]], 1.5 + 3 * r(), r() < 0.6 ? '#030a13' : '#0f2c47', 0.8); } } },
            { edge: [12, 0], blur: 6, color: '#143c60', a: 0.7, spray: 0.7, dot: 1.2 }, { edge: [3, 0], blur: 1.2, color: '#5294ba', a: 0.6, spray: 0.6, dot: 1.2 }] });
        P.form(g, [[-90, -60, 1], [250, -60, 1], [206, -20], [150, 8, 1], [60, 40], [-90, 74, 1]], { fill: K.col, grain: 0.2, layers: [{ edge: [5, 9], blur: 5, color: '#143c60', a: 0.8, spray: 0.6 }] });
        P.form(g, [[8, 60, 1], [30, 56], [96, 8, 1], [120, 10, 1], [40, 96], [12, 150, 1]], { fill: K.col, grain: 0.2, layers: [{ edge: [4, 6], blur: 2, color: '#225f8a', a: 0.7, spray: 0.5 }] });
        Train.parts.icicles(g, 'fr1', [44, 44], [196, -8], 13, 64, 4.4);
        P.form(g, [[1010, 960, 1], [1130, 912], [1290, 880], [1440, 868], [1580, 876], [1690, 862, 1], [1690, 960, 1]], { fill: '#0e2f4e', grain: 0.34, layers: [{ edge: [-12, -16], blur: 9, color: '#2b72a0', a: 0.85, spray: 0.7, dot: 1.3 }] });
        P.form(g, [[-90, 868, 1], [40, 872], [180, 892], [330, 926], [430, 960, 1], [-90, 960, 1]], { fill: '#0c2a47', grain: 0.34, layers: [{ edge: [12, -14], blur: 9, color: '#286c99', a: 0.8, spray: 0.7, dot: 1.3 }] });
        // what is left of a fence
        for (const [x, y, h, t] of [[1330, 906, 92, -0.08], [1424, 900, 108, 0.05], [1530, 904, 96, 0.12]]) { const T = x + t * h; P.form(g, [[x - 11, y, 1], [T - 9, y - h, 1], [T + 3, y - h - 9, 1], [T + 11, y - h + 2, 1], [x + 12, y, 1]], { fill: K.col, layers: [{ edge: [-5, 0], blur: 1.5, color: '#4a8fb6', a: 0.7, spray: 0.5 }] }); snowForm(g, [[T - 15, y - h + 5], [T - 11, y - h - 13], [T + 2, y - h - 23], [T + 14, y - h - 12], [T + 16, y - h + 6], [T, y - h + 1]], { snow: '#2a6f9e', top: '#8fcbe2', shade: '#123a5c' }, 60, { sx: -1 }); }
        P.form(g, [[1296, 852, 1], [1420, 838], [1590, 846, 1], [1590, 858, 1], [1420, 851], [1296, 864, 1]], { fill: K.col, layers: [{ edge: [-1, -3], blur: 0.8, color: '#4a8fb6', a: 0.7 }] });
        Wood.parts.stubble(g, 'vm1', [1140, 922, 0], [1300, 890], 12, 40, K.col, 1.5); Wood.parts.stubble(g, 'vm2', [120, 892, 0], [290, 922], 11, 38, K.col, 1.5);
    }

    // --- the plates ---------------------------------------------------------------------------------
    const FULL = [[-90, -60, 1], [1690, -60, 1], [1690, 960, 1], [-90, 960, 1]];
    function sky(g) {
        P.form(g, FULL, { fill: '#1f5b8d', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, 0, 0, 600, [[0, '#174a78'], [0.4, '#1f5c8d'], [0.75, '#2b75a5'], [1, '#3885b3']]] },
            { mass: [[610, 660], [640, 340], [660, 90], [700, -80], [960, -80], [1010, 120], [1080, 330], [1130, 660]], blur: 80, color: '#58a9cb', a: 0.75, spray: 0.1 },
            { mass: [[-90, -90], [500, -90], [420, 90], [300, 260], [180, 460], [-90, 600]], blur: 100, color: '#0d2f56', a: 0.85 },
            { mass: [[1130, -90], [1700, -90], [1700, 560], [1440, 330], [1240, 130]], blur: 100, color: '#0d2f56', a: 0.85 },
        ] });
        const far = [[20, 40], [92, 22], [164, 50], [238, 16], [300, 34], [396, 26], [452, 12], [474, 40], [604, 14], [640, 8], [742, 9], [872, 13], [900, 7], [1052, 22], [1088, 9], [1130, 38], [1196, 14], [1300, 44], [1372, 18], [1436, 48], [1540, 20], [1600, 46]];
        far.forEach(([x, w], i) => { const r = Motion.rng('vfar' + i), n = Math.min(1, Math.abs(x - 830) / 520); Wood.parts.trunk(g, 'vfar' + i, { x, w, y: 582, lean: (r() - 0.5) * 46, bend: (r() - 0.5) * 16, col: mix('#3380ad', '#0c3154', 0.2 + 0.8 * n), fade: [mix('#58a6ca', '#25689a', n), 0.6, 0.85], grain: 0.14, taper: 0.86, lit: w > 20 ? '#4190bb' : null, litA: 0.4, litW: 0.12, barkA: 0 }); });
        for (const [x, h, w, c] of [[606, 150, 46, '#2f79a9'], [640, 96, 34, '#3d8dba'], [1066, 170, 50, '#2a72a4'], [1106, 110, 38, '#3583b2'], [436, 190, 60, '#1f5c8c'], [1152, 210, 60, '#1f5c8c'], [1370, 260, 80, '#164d79'], [236, 270, 84, '#164d79']]) P.form(g, [[x, 580 - h, 1], [x + w * 0.12, 580 - h * 0.6], [x + w * 0.5, 584, 1], [x - w * 0.5, 584, 1], [x - w * 0.14, 580 - h * 0.55]], { fill: c, grain: 0.15, layers: [{ grad: [0, 580 - h, 0, 584, [[0, c + '00'], [1, '#4f9fc8']]] }, { edge: [w * 0.08, 0], blur: w * 0.05, color: '#7fbdd8', a: 0.4, spray: 0.5 }] });
    }
    function ground(g) {
        P.form(g, [[-90, 590, 1], [120, 578], [360, 584], [520, 572], [700, 562], [860, 558], [1040, 566], [1200, 578], [1420, 574], [1690, 586, 1], [1690, 960, 1], [-90, 960, 1]], { fill: '#24699a', grain: 0.22, dot: 0.8, layers: [
            { grad: [0, 560, 0, 930, [[0, '#4a9bc7'], [0.25, '#3182b2'], [0.6, '#22679a'], [1, '#164873']]] },
            // the open middle, where the light of the sky comes down between the roofs
            { mass: [[560, 640], [700, 600], [880, 596], [1060, 610], [1180, 680], [1240, 780], [1120, 850], [820, 880], [520, 850], [380, 770], [440, 690]], blur: 34, color: '#4aa3d0', a: 0.95, spray: 0.6, dot: 1.1 },
            { mass: [[700, 670], [880, 640], [1040, 664], [1090, 740], [960, 800], [760, 806], [620, 760]], blur: 34, color: '#86c8df', a: 0.62, spray: 0.5, dot: 1.1 },
            { mass: [[[-90, 760], [140, 772], [330, 800], [520, 868], [640, 960], [-90, 960]], [[1690, 770], [1480, 790], [1300, 830], [1160, 890], [1060, 960], [1690, 960]]], blur: 26, color: '#123f69', a: 0.85, spray: 0.55, dot: 1.1 },
            { mass: [[[300, 700], [420, 690], [520, 706], [420, 722]], [[1060, 700], [1200, 690], [1330, 706], [1190, 722]], [[520, 846], [700, 834], [860, 850], [690, 862]]], blur: 7, color: '#1f6293', a: 0.6, spray: 0.6, dot: 1.1 },
            { paint: (c) => { for (const [x0, x1, y, X0, X1, Y] of [[1066, 1158, 744, 1190, 1400, 930], [340, 470, 660, 60, 330, 860], [1160, 1330, 660, 1330, 1640, 860], [490, 620, 596, 400, 560, 700], [832, 982, 602, 882, 1082, 690]]) { const G = c.createLinearGradient(0, y, 0, Y); for (const [t, a] of [[0, 'e8'], [0.4, 'b0'], [0.75, '58'], [1, '00']]) G.addColorStop(t, '#17507f' + a); c.fillStyle = G; c.fill(P.shape([[x0, y, 1], [x1, y, 1], [X1, Y, 1], [X0, Y, 1]])); } const G = c.createLinearGradient(0, 672, 0, 900); for (const [t, a] of [[0, 'ff'], [0.5, 'c0'], [1, '10']]) G.addColorStop(t, '#17507f' + a); c.fillStyle = G; c.fill(P.shape([[690, 670, 1], [722, 670, 1], [742, 702], [800, 726, 1], [716, 772], [738, 790, 1], [650, 836], [662, 850, 1], [560, 912, 1], [598, 846, 1], [604, 832], [560, 790, 1], [612, 770], [556, 728, 1], [664, 696]])); }, blur: 7, a: 0.72, spray: 0.5, dot: 1.1 },
            { edge: [0, -6], blur: 3, color: '#a5d6e6', a: 0.6, spray: 0.7 },
        ] });
        // waves the wind has left, a lip of light on each
        for (const [i, a, b, c, h, d] of [[0, [470, 742], [600, 726], [760, 744], 7, 30], [1, [860, 690], [980, 676], [1090, 690], 6, 24], [2, [880, 822], [1030, 800], [1220, 824], 9, 40], [3, [560, 862], [720, 846], [900, 868], 9, 42], [4, [250, 742], [330, 728], [450, 744], 7, 30], [5, [1180, 744], [1270, 730], [1370, 746], 7, 30]]) pile(g, crest('wave' + i, [a, b, c], h, 3), d, { snow: i === 1 ? '#5bb0d5' : '#3f98c8', top: '#b4dfec', shade: '#1f6293' }, 60, { sx: 1, lit: 0.6 });
    }
    const RANKS = [[2, 1, 0], [3, 4], [5, 6]];                                                 // far to near
    const air = (g) => { sky(g); ground(g); };
    const rank = (g, r) => { for (const i of RANKS[r]) { CUR = HOUSES[i]; houseBody(g, CUR); } CUR = null; };
    const back = (g) => { air(g); for (const r of [0, 1, 2]) rank(g, r); };                    // everything still, in one go
    // The whole square up to what stands in the middle, far to near, with its smoke between the houses.
    // S: { open: [7 doors 0..1], shutters: [7] (= open), lit: 0..1 how much of its light is in the air (the mean), wind }
    const PLATE = [-80, -50, 1760, 1000];
    function square(g, t, env, S = {}) {
        const open = S.open ?? [], sh = S.shutters ?? open, lit = litOf(S), wind = S.wind ?? 1, pl = (key, fn, a = 1) => { if (a <= 0.004) return; g.save(); g.globalAlpha *= a; Film.plate(g, env, 'village.' + key, fn, { box: PLATE }); g.restore(); };
        pl('air', air);
        RANKS.forEach((R, r) => { pl('rank' + r, (c) => rank(c, r)); pl('lit' + r, (c) => rankLit(c, r), lit); for (const i of R) { door(g, i, open[i] ?? 0, Film.flick(t, i)); shutters(g, i, sh[i] ?? 0, Film.flick(t, i + 3)); } smoke(g, t, wind, R); });
        chinks(g, t, open, sh); if (lit) glow(g, 800, 770, 760, '#ff9a48', 0.2 * lit, 0.32); wash(g, t, wind);
    }
    const litOf = (S) => S.lit ?? (S.open ?? []).reduce((a, b) => a + b, 0) / 7;
    // a thing on the snow: 'fir' (feet line 668), 'well' (744), 'sledge' (812); people go before or after it by their y
    const THINGS = { fir: (g) => fir(g), well: (g) => well(g), sledge: (g) => sledge(g) };
    function thing(g, env, key, lit = 0) { Film.plate(g, env, 'village.' + key, THINGS[key], { box: PLATE }); if (lit > 0.004) { g.save(); g.globalAlpha *= lit; Film.plate(g, env, 'village.' + key + '.lit', { fir: warmFir, well: warmWell, sledge: warmSledge }[key], { box: PLATE }); g.restore(); } }
    // her tin lantern on its nail by the door, unlit, as in C3 (it is hers in D1: do not call it there)
    function tin0(g) { const H = HOUSES[0], D = H.door, p = H.at(D.u - D.w / 2 - 0.02, D.h + 1.3), k = H.m * 1.75 / 1190 * 1.25; g.save(); g.translate(...p); g.scale(k, k); Tin.draw(g, 0, 1); g.restore(); }
    // somebody has come close to the light behind the girl's door: the heart, the line under the door, the snow before it. k 0..1
    function heartGlow(g, k, flick = 1) {
        if (k <= 0) return; const H = HOUSES[0], D = H.door, m = H.m, c = WREATH(H), b = H.at(D.u, D.h), a = k * flick;
        glow(g, c[0], c[1], 1.7 * m, '#ff8a30', 0.8 * a); glow(g, c[0], c[1], 0.7 * m, '#ff9a3c', 0.6 * a); P.form(g, heart(c[0], c[1], (0.095 + 0.03 * k) * m), { fill: '#fff6d8', grain: 0 });
        line(g, [H.at(D.u - D.w / 2 + 0.03, D.h + 0.012), b, H.at(D.u + D.w / 2 - 0.03, D.h + 0.012)], 0.05 * m, PALE, 0.9 * k, 0.5, 0.35); glow(g, b[0], b[1] + 0.25 * m, 1.7 * m, '#ff8a30', 0.7 * a, 0.36);
    }
    // behind the shutters candles breathe; only where it is still shut
    function chinks(g, t, open = [], sh = []) { HOUSES.forEach((H, i) => { [...H.win, ...(H.dorm ? [H.dorm] : [])].forEach((W, j) => { const c = H.at(W.u, W.h + W.H * 0.55), k = 1 - (sh[i] ?? 0); if (k > 0.02) glow(g, c[0], c[1], 0.7 * H.m, '#ff9a3c', 0.26 * k * (1 + 4 * (Film.flick(t, i * 1.7 + j) - 1))); }); const b = H.at(H.door.u, H.door.h), k = 1 - (open[i] ?? 0); if (k > 0.02) glow(g, b[0], b[1] + 0.05 * H.m, 0.9 * H.m, '#ff9a3c', 0.3 * k * (1 + 4 * (Film.flick(t, i + 5) - 1)), 0.35); }); }
    // for the people: the visible hole of door i (between its leaf and the other jamb), the front of its steps, what is drawn over them
    function mouth(i, open) { const H = HOUSES[i], D = H.door, th = qz(open) * 1.5, u0 = D.u - D.w / 2, u1 = D.u + D.w / 2, uf = D.u + D.hinge * D.w / 2 - D.hinge * D.w * Math.cos(th), a = Math.max(u0, Math.min(uf, u1)), b = D.hinge > 0 ? u0 : u1; return P.shape([C1(H.at(a, D.h)), C1(H.at(a, D.h + D.H)), C1(H.at(b, D.h + D.H)), C1(H.at(b, D.h))]); }
    const railing = (g, i, open) => over(g, 'rails', HOUSES[i], rails, qz(open));
    const foots = (i) => { const H = HOUSES[i]; return (H.steps ? treads(H).list : []).map((t) => [0, 1].map((j) => t.quad.reduce((v, p) => v + p[j], 0) / t.quad.length)); };
    // =========================================================================================
    // THE DOOR (C3). The girl's house, close: 366 units a metre, the eye at y 386.
    // =========================================================================================
    const N = { wall: '#13324f', wallB: '#0e2741', wallC: '#1a3d5d', deep: '#050f1b', ink: '#030a13', lit: '#4a8fb6', rim: '#8ecbe2', snow: '#2f78a8', top: '#9bd3e6', shade: '#17486f', iron: '#0a1826', wood: '#1d3a52', woodLit: '#6fa9c4' };
    const DOOR = { x0: 495, x1: 766, y0: 166, y1: 770 };                                          // the hole in the wall
    // one board: its own tone, a worn edge, cracks, a knot, a couple of nails
    function board(g, seed, pts, col, o = {}) {
        const r = Motion.rng('b' + seed), [A, B, C, D] = pts, W = Math.hypot(B[0] - A[0], B[1] - A[1]), L = Math.hypot(D[0] - A[0], D[1] - A[1]), at = (u, v) => lp(lp(A, B, u), lp(D, C, u), v), tall = L > W, lt = o.lt ?? 1, U = tall ? (a, c) => at(a, c) : (a, c) => at(c, a), th = Math.min(W, L), j = () => (r() - 0.5) * th * 0.05;
        const out = tall ? [C1(A), [at(0.5, 0)[0], at(0.5, 0)[1] + j()], C1(B), [at(1, 0.35)[0] + j(), at(1, 0.35)[1]], [at(1, 0.7)[0] + j(), at(1, 0.7)[1]], C1(C), C1(D), [at(0, 0.62)[0] + j(), at(0, 0.62)[1]], [at(0, 0.3)[0] + j(), at(0, 0.3)[1]]] : pts.map(C1);
        P.form(g, out, { fill: col, grain: o.grain ?? 0.24, dot: 0.9, layers: [
            ...(o.first ?? []),
            { paint: (k) => { const n = Math.round(th / 9) + 2; for (let i = 0; i < n; i++) { const u = 0.08 + 0.84 * r(), v = r() * 0.8 - 0.05, l = 0.14 + 0.4 * r(), w = (r() - 0.5) * 0.08; line(k, [U(u, v), U(u + w, v + l * 0.5), U(u + w * 0.4, v + l)], th * (0.02 + 0.035 * r()), r() < 0.62 ? o.dark ?? N.deep : o.light ?? N.lit, 0.3 + 0.3 * r(), 0.4, 0.05); }
                if (r() < (o.knot ?? 0.45)) { const p = U(0.3 + 0.4 * r(), 0.15 + 0.7 * r()), q = th * 0.09; dot(k, p[0], p[1], q * (tall ? 0.62 : 1.3), q * (tall ? 1.3 : 0.62), 0.1, o.dark ?? N.deep); k.save(); k.globalAlpha *= 0.4; for (const sd of [-1, 1]) for (const e of [1.5, 2.4]) line(k, tall ? [[p[0] + sd * q * 0.2, p[1] - q * 4.4], [p[0] + sd * q * 0.62 * e, p[1]], [p[0] + sd * q * 0.2, p[1] + q * 4.4]] : [[p[0] - q * 4.4, p[1] + sd * q * 0.2], [p[0], p[1] + sd * q * 0.62 * e], [p[0] + q * 4.4, p[1] + sd * q * 0.2]], th * 0.03, o.dark ?? N.deep, 1, 0.5, 0.1); k.restore(); } }, a: 0.75 },
            { edge: tall ? [-lt * th * 0.16, 0] : [0, th * 0.18], blur: th * 0.09, color: o.dark ?? N.deep, a: o.core ?? 0.6, spray: 0.3 },
            { edge: tall ? [lt * th * 0.09, 0] : [0, -th * 0.1], blur: th * 0.045, color: o.lit ?? N.lit, a: o.litA ?? 0.55, spray: 0.6 }, { edge: tall ? [lt * 1.4, 0] : [0, -1.4], blur: 0.3, color: o.lit ?? N.lit, a: o.litA ?? 0.6 },
            ...(o.last ?? []),
        ] });
        return at;
    }
    const nail = (g, x, y, q = 2.6) => { dot(g, x + 0.8, y + 1, q, q, 0, N.ink); dot(g, x, y, q * 0.8, q * 0.8, 0, '#24455f'); dot(g, x - q * 0.25, y - q * 0.3, q * 0.35, q * 0.35, 0, N.rim); };
    // a carved line: the cut and the lip that catches the light
    const carve = (g, pts, w, a = 1, lit = N.rim, dark = N.ink) => { line(g, pts, w, dark, 0.85 * a, 0.5, 0.35); g.save(); g.translate(w * 0.42, w * 0.42); line(g, pts, w * 0.45, lit, 0.6 * a, 0.5, 0.2); g.restore(); };
    const bigSnow = (g, pts, o = {}) => P.form(g, pts, { fill: o.fill ?? N.snow, grain: 0.26, box: o.box, dot: 1, layers: [...(o.first ?? []), { edge: [0, o.belly ?? 14], blur: 7, color: N.shade, a: 0.9, spray: 0.45 }, { edge: [o.sx ?? 6, -(o.up ?? 10)], blur: 5, color: N.top, a: o.lit ?? 0.8, spray: 0.65 }, { edge: [1, -1.6], blur: 0.5, color: '#d6f0f8', a: 0.65 }, ...(o.last ?? [])] });
    // a line of snow on something flat, seen close: it swells, sags over the edge and has fallen in places
    function shelf(g, seed, a, b, th, o = {}) { const r = Motion.rng('shelf' + seed), n = Math.max(4, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / (th * 1.5))), T = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, p = lp(a, b, u), e = Math.sin(Math.PI * lerp(0.05, 0.95, u)) ** 0.45; T.push([p[0], p[1] - th * e * (0.7 + 0.5 * r())]); B.push([p[0], p[1] + th * (r() < 0.5 ? 0.32 : 0.04) * (0.4 + r())]); } bigSnow(g, [[a[0] - th * 0.2, a[1]], ...T, [b[0] + th * 0.2, b[1]], ...B.reverse()], { belly: th * 0.4, up: th * 0.28, sx: th * 0.12, ...o }); }

    const FARH = House({ ...HOUSES[4], i: 'far', x: 1478, y: 604, m: 53, fog: 0.72, steps: null, lean: -0.34, eave: 2.7, R: 3.7 });
    function doorBack(g) {
        // the night on the right: air, wood, the next house, the well
        P.form(g, FULL, { fill: '#22618f', grain: 0.14, dot: 0.9, layers: [
            { grad: [0, 0, 0, 620, [[0, '#154470'], [0.5, '#22648f'], [1, '#3885b3']]] },
            { mass: [[900, 700], [910, 200], [960, -80], [1180, -80], [1240, 200], [1330, 420], [1400, 700]], blur: 90, color: '#5fb0d0', a: 0.75, spray: 0.1 }] });
        [[958, 30], [1022, 14], [1088, 38], [1150, 10], [1206, 26], [1420, 40], [1490, 18]].forEach(([x, w], i) => { const r = Motion.rng('dfar' + i), n = Math.min(1, Math.abs(x - 1050) / 420); Wood.parts.trunk(g, 'dfar' + i, { x, w, y: 604, lean: (r() - 0.5) * 50, bend: (r() - 0.5) * 16, col: mix('#3380ad', '#154670', 0.25 + 0.7 * n), fade: ['#58a6ca', 0.6, 0.85], grain: 0.14, taper: 0.86, lit: w > 20 ? '#5aa9cc' : null, litA: 0.45, litW: 0.12, barkA: 0 }); });
        CUR = FARH; houseBody(g, FARH); CUR = null;
        P.form(g, [[880, 612, 1], [980, 600], [1100, 606], [1230, 598], [1400, 610], [1690, 600, 1], [1690, 960, 1], [880, 960, 1]], { fill: '#2f7fb0', grain: 0.22, layers: [{ grad: [0, 600, 0, 900, [[0, '#57a9d0'], [0.35, '#3585b5'], [1, '#1f6293']]] }, { mass: [[900, 700], [1100, 660], [1340, 690], [1420, 800], [1200, 860], [940, 840]], blur: 30, color: '#6cbbd9', a: 0.6, spray: 0.5, dot: 1.1 }, { edge: [0, -7], blur: 3, color: '#a5d6e6', a: 0.6, spray: 0.7 }] });
        pile(g, crest('dfa', [[1250, 640], [1320, 624], [1420, 618], [1500, 640]], 20, 3), 40, { snow: '#4c9cc6', top: '#b9e0ec', shade: '#2f79a9' }, 74, {});
        // the wall: boards of three tones, none of them straight
        P.form(g, [[-90, -60, 1], [912, -60, 1], [900, 880, 1], [-90, 880, 1]], { fill: N.ink, grain: 0 });
        const r = Motion.rng('wall'); let x = -70, i = 0; while (x < 880) { const w = 52 + 34 * r(), x1 = Math.min(x + w, 890), q = (r() - 0.5) * 8, y0 = -50; board(g, 'wall' + i, [[x + 2 + q, y0], [x1 - 2 + q, y0], [x1 - 2, 868 + 10 * r()], [x + 2, 868 + 10 * r()]], [N.wall, N.wallB, N.wallC, N.wall][Math.floor(r() * 4)], { litA: 0.45 }); for (const y of [96 + 8 * r(), 640 + 10 * r()]) if (r() < 0.8) { nail(g, x + w * 0.3, y, 2.2); nail(g, x + w * 0.7, y + 3, 2.2); } x += w; i++; }
        // the corner post, with its brace, against the lit air
        board(g, 'corner', [[856, -50], [926, -50], [914, 872], [846, 872]], '#102a43', { lit: '#8fcbe2', litA: 0.85, knot: 1 });
        P.form(g, [[846, 122, 1], [858, 112, 1], [820, 60, 1], [796, 20, 1], [776, 24, 1], [806, 74]], { fill: '#0c2238', layers: [{ edge: [4, 2], blur: 1, color: N.lit, a: 0.6 }] });
        // the beam the upper floor rides on, and the heavy shade under it
        P.form(g, [[-90, -60, 1], [950, -60, 1], [960, 14, 1], [700, 22], [300, 16], [-90, 24, 1]], { fill: '#0a1d31', layers: [{ paint: (k) => { for (let j = 0; j < 9; j++) line(k, [[-80 + j * 118, -30 + 34 * r()], [j * 118, -28 + 30 * r()], [90 + j * 118, -26 + 30 * r()]], 2, r() < 0.5 ? N.ink : N.lit, 0.4, 0.4, 0.1); } }, { edge: [0, 5], blur: 2, color: '#2f6f99', a: 0.45, spray: 0.4 }] });
        for (const bx of [22, 190, 356, 560, 742, 900]) P.form(g, [[bx, 10, 1], [bx + 44, 10, 1], [bx + 40, 52, 1], [bx + 20, 60], [bx + 3, 50, 1]], { fill: '#0c2238', layers: [{ edge: [6, 2], blur: 2, color: '#3f82aa', a: 0.7, spray: 0.4 }, { edge: [0, -14], blur: 6, color: N.ink, a: 0.8 }] });
        Train.parts.icicles(g, 'jetb', [60, 22], [480, 18], 15, 58, 4.6); Train.parts.icicles(g, 'jetc', [800, 20], [950, 14], 7, 78, 5.2);
        P.form(g, [[-90, 14, 1], [930, 14, 1], [930, 110, 1], [700, 126], [420, 118], [200, 134], [-90, 120, 1]], { fill: '#00000000', grain: 0, layers: [{ grad: [0, 20, 0, 128, [[0, '#030a13'], [1, '#030a1300']]], a: 0.75, spray: 0.3 }] });
        window3(g); surround(g);
        // wind has pushed the snow up the boards
        Wood.parts.frost(g, 'wallf', -40, 470, 850, 330, '#4d9cc6', 5200, { k: 1.2, side: -1, slant: -0.7, a: 0.55, long: 1.5 }); Wood.parts.frost(g, 'wallg', 800, 925, 856, 260, '#6fb8d6', 1700, { k: 1.2, side: 1, slant: 0.7, a: 0.6, long: 1.5 });
        // the ground at the foot of the wall
        P.form(g, [[-90, 842, 1], [90, 806], [230, 818], [330, 800], [420, 838], [520, 862], [800, 866], [880, 832], [960, 812], [1100, 806], [1300, 822], [1690, 806, 1], [1690, 960, 1], [-90, 960, 1]], { fill: '#2a75a6', grain: 0.24, layers: [{ grad: [0, 800, 0, 960, [[0, '#3585b5'], [0.5, '#24699a'], [1, '#174a76']]] }, { mass: [[880, 850], [1040, 826], [1240, 836], [1330, 880], [1150, 930], [900, 910]], blur: 16, color: '#57a9d0', a: 0.75, spray: 0.6, dot: 1.1 }, { edge: [2, -9], blur: 4, color: '#8fcbe2', a: 0.65, spray: 0.7 }] });
        doorsteps(g); scraper(g); g.save(); g.translate(-322, -8); broom(g); g.restore();
    }
    // the shuttered window: hearts, a chink, a candle's warmth on the sill
    function window3(g) {
        const x0 = 146, x1 = 352, y0 = 300, y1 = 560, xm = 252, r = Motion.rng('w3');
        P.form(g, [[x0 - 26, y0 - 30, 1], [x1 + 24, y0 - 34, 1], [x1 + 27, y1 + 18, 1], [x0 - 22, y1 + 22, 1]], { fill: '#0d2640', layers: [{ edge: [5, 0], blur: 1.4, color: N.lit, a: 0.7, spray: 0.4 }, { edge: [-9, 6], blur: 5, color: N.ink, a: 0.8 }] });
        for (let i = 0; i < 9; i++) { const x = x0 - 12 + i * 27; carve(g, [[x, y0 - 24], [x + 9, y0 - 12], [x + 18, y0 - 24]], 3, 0.8); }
        P.form(g, [[x0, y0, 1], [x1, y0 - 2, 1], [x1 + 2, y1, 1], [x0 + 2, y1 + 2, 1]], { fill: '#1a0d0a', grain: 0 });
        for (const [a, b, sd] of [[x0 + 2, xm - 3, -1], [xm + 3, x1 - 1, 1]]) { const w = (b - a) / 3; for (let i = 0; i < 3; i++) board(g, 'sh' + sd + i, [[a + i * w + 0.8, y0 + 3 + r() * 3], [a + (i + 1) * w - 0.8, y0 + 3 + r() * 3], [a + (i + 1) * w - 0.8, y1 - 3 - r() * 4], [a + i * w + 0.8, y1 - 3 - r() * 4]], ['#1f4a66', '#1a4260', '#22506d'][i], { lit: '#79b6cf', knot: 0.3 });
            for (const y of [y0 + 42, y1 - 46]) { board(g, 'bt' + sd + y, [[a + 1, y - 9], [b - 1, y - 11], [b - 1, y + 9], [a + 1, y + 11]], '#1b4461', { lit: '#79b6cf', knot: 0 }); const h = sd < 0 ? a : b; P.form(g, [[h, y - 5, 1], [h - sd * 40, y - 3], [h - sd * 52, y - 7, 1], [h - sd * 60, y], [h - sd * 52, y + 7, 1], [h - sd * 40, y + 3], [h, y + 5, 1]], { fill: N.iron, layers: [{ edge: [0, -1.4], blur: 0.3, color: '#6fa9c4', a: 0.8 }] }); nail(g, h - sd * 14, y); nail(g, h - sd * 34, y); }
            const cx = (a + b) / 2, cy = y0 + 122; P.form(g, heart(cx, cy, 17), { fill: '#ffc25e', grain: 0.1, layers: [{ edge: [0, 9], blur: 7, color: '#fff0c2', a: 0.9 }, { edge: [-3, -4], blur: 0.7, color: '#8a3d16', a: 1 }] }); P.line(g, [[cx + 15, cy - 4], [cx + 10, cy + 8], [cx, cy + 19]], 2, '#ffd890', 0.7); }
        line(g, [[xm, y0 + 8], [xm + 2, 420], [xm - 1, y1 - 6]], 5, '#f08a34', 0.8, 0.5, 0.4); line(g, [[xm, y0 + 14], [xm + 2, 420], [xm - 1, y1 - 10]], 2.4, '#fff0c2', 1, 0.6, 0.3);
        // the sill, a pot forgotten there with its dead geranium
        board(g, 'sill', [[x0 - 34, y1 + 10], [x1 + 36, y1 + 6], [x1 + 32, y1 + 34], [x0 - 30, y1 + 38]], '#163a57', { litA: 0.5, knot: 0 });
        for (const x of [x0 - 8, x1 + 4]) P.form(g, [[x - 11, y1 + 36, 1], [x + 12, y1 + 35, 1], [x + 11, y1 + 50], [x + 5, y1 + 66, 1], [x - 6, y1 + 66, 1], [x - 10, y1 + 52]], { fill: '#0c2238', layers: [{ edge: [4, 0], blur: 1, color: N.lit, a: 0.7 }] });
        P.form(g, [[284, y1 - 28, 1], [326, y1 - 29, 1], [319, y1 + 10, 1], [291, y1 + 11, 1]], { fill: '#2b2f45', layers: [{ edge: [-8, 2], blur: 5, color: N.ink, a: 0.8 }, { edge: [4, 0], blur: 1.5, color: '#7aa2bd', a: 0.8, spray: 0.4 }, { mass: box(280, y1 - 30, 330, y1 - 20), color: '#3a4058' }] });
        for (const [a, b, c] of [[300, -14, -46], [306, 3, -62], [312, 15, -40]]) { line(g, [[a, y1 - 28], [a + b * 0.4, y1 - 28 + c * 0.5], [a + b, y1 - 28 + c]], 2.6, '#081624', 1, 0.2, 0.3); for (const q of [0.55, 0.8, 1]) line(g, [[a + b * q * 0.9, y1 - 28 + c * q], [a + b * q + 6, y1 - 28 + c * q - 5], [a + b * q + 9, y1 - 26 + c * q]], 2, '#081624'); }
        bigSnow(g, [[282, y1 - 28], [288, y1 - 40], [304, y1 - 45], [322, y1 - 40], [329, y1 - 28], [318, y1 - 25], [304, y1 - 29], [292, y1 - 24]], { belly: 5, up: 4, sx: 2 });
        shelf(g, 'w3', [x0 - 36, y1 + 11], [282, y1 + 9], 25); shelf(g, 'w3b', [328, y1 + 8], [x1 + 38, y1 + 6], 16); shelf(g, 'w3t', [x0 - 30, y0 - 30], [x1 + 28, y0 - 33], 24); Train.parts.icicles(g, 'w3', [x0 - 28, y1 + 36], [x1 + 30, y1 + 32], 9, 34, 3.4);
        glow(g, xm, 430, 210, '#ff9a3c', 0.4); glow(g, xm, y1 + 4, 120, '#ffae55', 0.35, 0.3);
    }
    // two carved posts, a lintel, the little roof with its snow
    function surround(g) {
        const D = DOOR;
        for (const [x, sd] of [[D.x0 - 58, -1], [D.x1, 1]]) {
            board(g, 'jamb' + sd, [[x, 128], [x + 58, 128], [x + 58, 786], [x, 788]], '#173a57', { lit: '#79b6cf', litA: 0.7, knot: 0 });
            // a rope cut all the way down, worn smooth where hands and shoulders pass
            for (let i = 0; i < 27; i++) { const y = 176 + i * 21.6, worn = 1 - 0.65 * Math.exp(-(((y - 470) / 90) ** 2)); carve(g, [[x + 14, y + 15], [x + 24, y + 7], [x + 34, y + 3], [x + 44, y - 7]], 5 * (0.6 + 0.4 * worn), 0.95 * worn); }
            for (const q of [9, 49]) carve(g, [[x + q, 160], [x + q + 1, 460], [x + q, 764]], 2.4, 0.7);
            P.form(g, [[x - 6, 742, 1], [x + 64, 741, 1], [x + 66, 792, 1], [x - 8, 794, 1]], { fill: '#143450', layers: [{ edge: [0, -4], blur: 1.5, color: '#79b6cf', a: 0.7, spray: 0.4 }, { edge: [7, 0], blur: 3, color: N.lit, a: 0.5 }] });
        }
        board(g, 'lintel', [[D.x0 - 78, 98], [D.x1 + 78, 94], [D.x1 + 72, 166], [D.x0 - 72, 168]], '#17395a', { lit: '#79b6cf', knot: 0, litA: 0.6 });
        const cx = 631; for (let i = -6; i <= 6; i++) { if (Math.abs(i) < 2) continue; const x = cx + i * 27; carve(g, [[x - 11, 152], [x - 9, 134], [x, 125], [x + 9, 134], [x + 11, 152]], 3.4, 0.9); carve(g, [[x, 150], [x, 138]], 3, 0.7); }
        for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.2; carve(g, [[cx + 5 * Math.cos(a), 136 + 5 * Math.sin(a)], [cx + 13 * Math.cos(a - 0.22), 136 + 13 * Math.sin(a - 0.22)], [cx + 24 * Math.cos(a), 136 + 24 * Math.sin(a)]], 4.4, 0.95); }
        g.save(); g.lineWidth = 2.6; g.strokeStyle = N.ink; g.beginPath(); g.ellipse(cx, 136, 28, 27, 0, 0, TAU); g.stroke(); g.lineWidth = 1; g.strokeStyle = N.rim; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(cx + 1.4, 137.4, 28, 27, 0, 0, TAU); g.stroke(); g.restore();
        P.form(g, [[D.x0 - 74, 160, 1], [D.x1 + 74, 158, 1], [D.x1 + 60, 178, 1], [D.x0 - 60, 180, 1]], { fill: '#00000000', grain: 0, layers: [{ grad: [0, 158, 0, 178, [[0, N.ink], [1, '#030a1300']]], a: 0.7 }] });
        // the hood
        for (const [x, sd] of [[424, -1], [838, 1]]) P.form(g, [[x - 9, 190, 1], [x + 9, 190, 1], [x + 9, 104, 1], [x + sd * 34, 74], [x + sd * 52, 64, 1], [x + sd * 48, 50, 1], [x - 9, 60, 1]], { fill: '#0f2b45', layers: [{ edge: [4, 1], blur: 1, color: N.lit, a: 0.7, spray: 0.3 }, { edge: [0, 8], blur: 5, color: N.ink, a: 0.6 }] });
        P.form(g, [[352, 78, 1], [628, -30, 1], [908, 72, 1], [902, 92, 1], [628, 8, 1], [360, 98, 1]], { fill: '#0b2036', layers: [{ edge: [0, 5], blur: 2, color: '#3f82aa', a: 0.55, spray: 0.4 }] });
        bigSnow(g, [[330, 92], [334, 58], [400, 16], [500, -34], [628, -80], [760, -36], [868, 14], [926, 52], [932, 86], [914, 98], [896, 82], [860, 86], [838, 66], [790, 60], [752, 42], [700, 30], [668, 12], [628, 4], [590, 12], [548, 30], [500, 40], [470, 62], [430, 66], [404, 86], [372, 84], [354, 104]], { belly: 16, up: 10, sx: 10 });
        Train.parts.icicles(g, 'hoodL', [362, 92], [560, 26], 14, 74, 5.4); Train.parts.icicles(g, 'hoodR', [700, 28], [906, 86], 14, 66, 5.4);
    }
    // two steps hollowed by three generations; the snow has filled the hollow again
    const TROD = [[[414, 796], [424, 770], [452, 752], [500, 760], [560, 777], [640, 781], [712, 776], [770, 758], [812, 748], [842, 768], [852, 794], [826, 804], [790, 797], [740, 803], [690, 798], [630, 806], [580, 799], [530, 804], [480, 797], [440, 805]],
        [[384, 854], [392, 826], [426, 806], [476, 816], [560, 831], [650, 834], [738, 829], [800, 812], [850, 804], [880, 824], [888, 852], [850, 862], [800, 853], [742, 860], [680, 852], [610, 861], [550, 853], [490, 860], [440, 853]]];
    function doorsteps(g) {
        const st = (y, x0, x1, h, d, sg) => { P.form(g, [[x0, y + d, 1], [x0 + 60, y + d + 3], [(x0 + x1) / 2, y + d + sg], [x1 - 60, y + d + 2], [x1, y + d - 1, 1], [x1 + 4, y + d + h, 1], [x0 - 4, y + d + h, 1]], { fill: '#0f2b45', grain: 0.26, layers: [{ grad: [0, y + d, 0, y + d + h, [[0, N.ink], [0.5, N.ink + '00']]], a: 0.8 }, { paint: (k) => { const r = Motion.rng('st' + y); for (let i = 0; i < 16; i++) { const x = lerp(x0, x1, r()), q = y + d + 6 + r() * (h - 8); line(k, [[x, q], [x + 14, q + 1], [x + 30 + 30 * r(), q]], 2, r() < 0.5 ? N.ink : N.lit, 0.45, 0.4, 0.1); } } }, { edge: [0, -2], blur: 0.6, color: '#6fa9c4', a: 0.5 }] });
            P.form(g, [[x0 + 12, y, 1], [x1 - 12, y - 1, 1], [x1, y + d - 1, 1], [x1 - 60, y + d + 2], [(x0 + x1) / 2, y + d + sg], [x0 + 60, y + d + 3], [x0, y + d, 1]], { fill: '#235f8b', grain: 0.26, layers: [{ edge: [0, -5], blur: 3, color: '#133e60', a: 0.8, spray: 0.4 }, { edge: [0, 3], blur: 1.4, color: '#8fcbe2', a: 0.6, spray: 0.5 }] }); };
        st(768, 424, 838, 34, 26, 7); st(822, 398, 868, 34, 24, 8);
        // snow on both, heaped to the sides, lower in the middle where one treads
        TROD.forEach((p, i) => bigSnow(g, p, { belly: 10 + i, up: 8, sx: 4 }));
    }
    // an iron to scrape one's boots on, by the steps
    function scraper(g) {
        for (const x of [330, 388]) { Train.parts.rod(g, [[x, 852], [x, 812], [x + (x < 360 ? -7 : 7), 800], [x + (x < 360 ? -13 : 13), 806]], 7, N.iron, '#7fb6cf', 0.9); }
        P.form(g, [[328, 828, 1], [358, 831], [390, 828, 1], [390, 844, 1], [358, 849], [328, 844, 1]], { fill: N.iron, layers: [{ edge: [0, -2], blur: 0.6, color: '#9ed3e6', a: 0.9 }] });
        shelf(g, 'scr', [331, 829], [387, 828], 9); pile(g, crest('scrape', [[292, 872], [326, 856], [392, 856], [430, 872]], 9, 3), 26, N, 90, { sx: 1 });
    }
    function broom(g) {
        P.form(g, [[404, 470, 1], [411, 470, 1], [401, 716, 1], [390, 716, 1]], { fill: '#1d3a52', layers: [{ edge: [3, 0], blur: 1, color: '#79b6cf', a: 0.8 }] });
        const r = Motion.rng('broom'); for (let i = 0; i < 46; i++) { const u = r() * 2 - 1, l = 96 + 40 * r(); line(g, [[395 + u * 5, 700 + r() * 14], [393 + u * 19, 700 + l * 0.55], [389 + u * 34 + (r() - 0.5) * 8, 704 + l]], 2.6, r() < 0.6 ? '#071523' : r() < 0.5 ? '#2a5270' : '#5f97b4', 1, 0.3, 0.2); }
        for (const y of [712, 722, 732]) line(g, [[383 - (y - 712) * 0.2, y], [394, y + 3], [406 + (y - 712) * 0.2, y]], 3.4, '#6b8fa3', 0.9, 0.5, 0.8);
        pile(g, crest('broom', [[330, 850], [370, 830], [420, 832], [460, 856]], 14, 3), 40, N, 90, { sx: 1 });
    }
    // --- the door itself ----------------------------------------------------------------------------
    function wreath(g, cx, cy, R) {
        const r = Motion.rng('wreath');
        const tuft = (a, q, col, l, w) => { const x = cx + Math.cos(a) * q, y = cy + Math.sin(a) * q, t = a + Math.PI / 2 + (r() - 0.5) * 0.7; for (const e of [-0.95, -0.55, -0.2, 0.2, 0.6, 1]) line(g, [[x, y], [x + Math.cos(t + e) * l * 0.5, y + Math.sin(t + e) * l * 0.5], [x + Math.cos(t + e * 0.8) * l, y + Math.sin(t + e * 0.8) * l]], w, col, 1, 0.25, 0.15); };
        for (const [n, col, l, w, sp] of [[70, '#04101a', 30, 4.4, 0.26], [70, '#0f3142', 26, 3.4, 0.24], [54, '#1d5463', 22, 2.6, 0.2]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * 0.1; tuft(a, R * (1.04 + (r() - 0.42) * sp * 2), col, l * (0.8 + 0.4 * r()), w); }
        for (let i = 0; i < 26; i++) { const a = -0.9 + 1.7 * r() - 0.4; tuft(a, R * (1.05 + (r() - 0.5) * 0.3), '#79b9c6', 17, 1.8); }
        // snow caught on its top, berries, a ribbon gone stiff
        for (const [a0, a1, k] of [[-2.5, -1.75, 1], [-1.5, -0.8, 1.2], [-0.5, -0.15, 0.7]]) { const T = [], B = []; for (let i = 0; i <= 5; i++) { const a = lerp(a0, a1, i / 5), e = Math.sin(Math.PI * i / 5) ** 0.6; T.push([cx + Math.cos(a) * (R + 15 * k * e + 9), cy + Math.sin(a) * (R + 15 * k * e + 9)]); B.push([cx + Math.cos(a) * (R + 2 - 5 * r()), cy + Math.sin(a) * (R + 2 - 5 * r())]); } bigSnow(g, [...T, ...B.reverse()], { belly: 5, up: 4, sx: 2 }); }
        for (const a of [2.3, 2.45, 0.75, 0.6, 0.68, 3.3, 3.4]) { const x = cx + Math.cos(a) * R * (0.95 + 0.16 * r()), y = cy + Math.sin(a) * R * (0.95 + 0.16 * r()); dot(g, x, y, 5.4, 5.4, 0, '#4d1526'); dot(g, x + 0.6, y - 0.8, 4.2, 4.2, 0, '#93283a'); dot(g, x + 1.6, y - 2, 1.4, 1.4, 0, '#f0a58e'); }
        const by = cy + R * 1.03, red = (pts, o = {}) => P.form(g, pts, { fill: '#7a2034', layers: [{ edge: [-4, 5], blur: 3, color: '#3a0d1f', a: 0.9, spray: 0.3 }, { edge: [2.4, -2], blur: 0.9, color: '#d0545a', a: 0.8, spray: 0.3 }, ...(o.last ?? [])] });
        red([[cx - 4, by + 4, 1], [cx - 14, by + 34], [cx - 25, by + 62, 1], [cx - 14, by + 60], [cx - 6, by + 68, 1], [cx + 1, by + 32], [cx + 4, by + 6, 1]]); red([[cx - 2, by + 6, 1], [cx + 12, by + 28], [cx + 17, by + 55, 1], [cx + 25, by + 49], [cx + 35, by + 52, 1], [cx + 25, by + 24], [cx + 7, by + 3, 1]]);
        red([[cx, by, 1], [cx - 18, by - 17], [cx - 41, by - 15], [cx - 43, by + 7], [cx - 24, by + 14], [cx, by + 5, 1]]); red([[cx, by, 1], [cx + 18, by - 18], [cx + 40, by - 13], [cx + 41, by + 9], [cx + 22, by + 14], [cx, by + 5, 1]]); red(P.ell(cx, by + 2, 9, 10, 0.1, 8));
    }
    // the leaf as it hangs shut; (495…766, 166…770)
    const RING = [716, 470], KNOCK = [706, 398], HEART3 = [628, 312];
    function leaf(g) {
        const { x0, x1, y0, y1 } = DOOR, w = (x1 - x0) / 4;
        P.form(g, box(x0, y0, x1, y1), { fill: '#1a0d0a', grain: 0 });
        for (let i = 0; i < 4; i++) board(g, 'leaf' + i, [[x0 + i * w + 1.4, y0 + 4], [x0 + (i + 1) * w - 1.4, y0 + 3], [x0 + (i + 1) * w - 1.4, y1 - 7 + (i % 2) * 3], [x0 + i * w + 1.4, y1 - 6 - (i % 3) * 2]], ['#21485f', '#1b3f59', '#234c66', '#1d425b'][i], { lit: '#7dbad1', knot: 0, litA: 0.5 });
        // a carved border that follows the boards, a sun low down
        for (const [a, b, c, d] of [[x0 + 20, y0 + 22, x1 - 20, y0 + 22], [x0 + 20, y0 + 22, x0 + 20, 716], [x1 - 20, y0 + 22, x1 - 20, 716], [x0 + 20, 716, x1 - 20, 716]]) carve(g, [[a, b], [(a + c) / 2, (b + d) / 2 + 0.8], [c, d]], 3.4, 0.8);
        for (let i = 0; i < 16; i++) for (const x of [x0 + 20, x1 - 20]) { const y = 208 + i * 32; carve(g, [[x - 5, y], [x, y + 8], [x + 5, y]], 2.6, 0.6); }
        const sx = 630, sy = 578; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + 0.05, p = (q, b) => [sx + q * Math.cos(a + b), sy + q * Math.sin(a + b)]; P.form(g, [C1(p(17, 0)), p(34, -0.3), p(52, -0.2), C1(p(66, 0)), p(52, 0.2), p(34, 0.3)], { fill: '#0d2436', grain: 0.2, layers: [{ edge: [5, 6], blur: 3, color: '#04101a', a: 0.0 }, { edge: [-5, -5], blur: 2.5, color: '#04101a', a: 0.9 }, { edge: [2.6, 2.6], blur: 0.8, color: '#7dbad1', a: 0.8, spray: 0.3 }] }); carve(g, [p(58, 0.32), p(66, 0.39), p(58, 0.46)], 4, 0.8); }
        for (const [q, w] of [[74, 3.2], [81, 2]]) { g.save(); g.lineWidth = w; g.strokeStyle = N.ink; g.globalAlpha = 0.85; g.beginPath(); g.ellipse(sx, sy, q, q, 0, 0, TAU); g.stroke(); g.lineWidth = w * 0.4; g.strokeStyle = N.rim; g.globalAlpha = 0.55; g.beginPath(); g.ellipse(sx + 1.4, sy + 1.4, q, q, 0, 0, TAU); g.stroke(); g.restore(); } g.save(); g.lineWidth = 3.4; g.strokeStyle = N.ink; g.beginPath(); g.ellipse(sx, sy, 13, 13, 0, 0, TAU); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = N.rim; g.globalAlpha = 0.6; g.beginPath(); g.ellipse(sx + 1.6, sy + 1.6, 13, 13, 0, 0, TAU); g.stroke(); g.restore();
        // the straps, from the left; the smith split their ends
        for (const y of [226, 696]) { P.form(g, [[x0 - 2, y - 11, 1], [x0 + 80, y - 8], [x0 + 150, y - 5, 1], [x0 + 156, y - 17], [x0 + 170, y - 23], [x0 + 180, y - 16], [x0 + 175, y - 9, 1], [x0 + 168, y - 14], [x0 + 163, y - 6, 1], [x0 + 184, y - 7], [x0 + 208, y, 1], [x0 + 184, y + 7], [x0 + 163, y + 6, 1], [x0 + 168, y + 14], [x0 + 175, y + 9, 1], [x0 + 180, y + 16], [x0 + 170, y + 23], [x0 + 156, y + 17], [x0 + 150, y + 5, 1], [x0 + 80, y + 8], [x0 - 2, y + 11, 1]], { fill: N.iron, layers: [{ edge: [0, 5], blur: 2, color: '#02060c', a: 0.8 }, { edge: [0.6, -1.8], blur: 0.5, color: '#86bdd4', a: 0.85 }] }); for (const q of [18, 58, 98, 130]) nail(g, x0 + q, y, 3.2); }
        // the ring, on a rose of iron, with the pale moon its knocks have worn under it
        const [rx, ry] = RING; g.save(); g.globalAlpha = 0.5; dot(g, rx, ry + 41, 13, 5, 0, '#5f97b4'); g.restore();
        P.form(g, Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU, q = i % 2 ? 14 : 21; return [rx + Math.cos(a) * q, ry - 6 + Math.sin(a) * q]; }), { fill: N.iron, layers: [{ edge: [1.4, -1.8], blur: 0.5, color: '#86bdd4', a: 0.9 }] });
        Train.parts.rod(g, [[rx - 3, ry - 6], [rx - 19, ry + 8], [rx - 21, ry + 26], [rx - 9, ry + 41], [rx + 9, ry + 41], [rx + 21, ry + 26], [rx + 19, ry + 8], [rx + 3, ry - 6]], 7.5, N.iron, '#9ed3e6', 0.95); dot(g, rx, ry - 7, 6.5, 6.5, 0, '#14293b'); dot(g, rx + 1.6, ry - 9, 2.2, 2.2, 0, '#b9e0ec');
        P.form(g, [[rx - 6, 548, 1], [rx - 7, 556], [rx - 3, 562, 1], [rx - 6, 580, 1], [rx + 6, 580, 1], [rx + 3, 562, 1], [rx + 7, 556], [rx + 6, 548, 1], [rx, 544]], { fill: '#ffb650', grain: 0, layers: [{ edge: [-1.6, -2], blur: 0.5, color: '#5a2410', a: 0.9 }] });
        // the heart cut in it, in the middle of the wreath
        const [hx, hy] = HEART3; P.form(g, P.ell(hx + 4, hy + 6, 82, 82, 0, 14), { fill: '#00000000', grain: 0, layers: [{ mass: P.ell(hx + 4, hy + 6, 70, 70, 0, 14), blur: 8, color: N.ink, a: 0.6 }] });
        P.form(g, heart(hx, hy, 24), { fill: '#ffc25e', grain: 0.1, layers: [{ edge: [0, 13], blur: 9, color: '#fff0c2', a: 0.95 }, { edge: [-4, -5], blur: 0.9, color: '#8a3d16', a: 1 }] });
        wreath(g, hx, hy - 2, 62);
        g.save(); g.globalCompositeOperation = 'source-atop'; const G = g.createLinearGradient(0, y0, 0, y0 + 130); G.addColorStop(0, '#030a13d0'); G.addColorStop(1, '#030a1300'); g.fillStyle = G; g.fillRect(x0, y0, x1 - x0, 130); g.restore();
    }
    const leafSprite = (g) => Motion.sprite('village:leaf', { x: DOOR.x0 - 4, y: DOOR.y0, w: DOOR.x1 - DOOR.x0 + 8, h: DOOR.y1 - DOOR.y0 }, scaleOf(g), leaf);
    // the slice of room behind it
    function room(g) {
        const D = DOOR;
        P.form(g, box(D.x0, D.y0, D.x1, D.y1), { fill: '#d98a3c', grain: 0.2, layers: [
            { grad: [0, 166, 0, 640, [[0, '#7a3a16'], [0.3, '#c97a34'], [0.62, '#eeaa55'], [1, '#d98a3c']]] },
            { mass: P.ell(690, 330, 150, 170), blur: 60, color: '#ffd98e', a: 0.85, spray: 0.2 },
            { mass: [[[495, 640, 1], [766, 628, 1], [766, 770, 1], [495, 770, 1]]], color: '#b8682c' }, { grad: [0, 632, 0, 770, [[0, '#7a3a1600'], [0.12, '#a85c26'], [1, '#ffc470']]], a: 0.0 },
        ] });
        const dark = '#4a200d', mid = '#7b3e1a';
        // back wall: boards, a beam, a shelf with plates, a coat on its peg
        for (let i = 0; i < 6; i++) line(g, [[560 + i * 42, 190], [562 + i * 41, 400], [561 + i * 42, 628]], 2.4, '#8a4a1e', 0.55, 0.5, 0.7);
        P.form(g, [[495, 166, 1], [766, 166, 1], [766, 196, 1], [495, 206, 1]], { fill: '#5a2a10', layers: [{ edge: [0, 5], blur: 2, color: '#f2b05e', a: 0.8, spray: 0.3 }] });
        // a plait of onions
        line(g, [[636, 198], [637, 216]], 2.4, dark, 1, 0.5, 0.9); for (const [x, y, q] of [[631, 224, 8], [643, 228, 8.4], [632, 239, 9], [645, 244, 8.6], [635, 256, 9.4], [642, 270, 8]]) P.form(g, [[x, y - q * 1.25, 1], [x + q * 0.9, y - q * 0.3], [x + q * 0.72, y + q * 0.75], [x, y + q], [x - q * 0.76, y + q * 0.72], [x - q * 0.92, y - q * 0.3]], { fill: '#b4622a', grain: 0.1, layers: [{ edge: [-4, 3], blur: 2.4, color: '#6b2c12', a: 0.8 }, { edge: [1.6, -0.6], blur: 0.6, color: '#ffdca0', a: 0.9 }] });
        P.form(g, [[570, 300, 1], [588, 292], [604, 300, 1], [612, 352], [616, 430, 1], [592, 436], [564, 430, 1], [562, 352]], { fill: '#6e2a22', grain: 0.2, layers: [{ edge: [9, 0], blur: 5, color: '#d2673c', a: 0.8, spray: 0.4 }, { edge: [2, 0], blur: 0.6, color: '#ffcf80', a: 0.7 }, { edge: [-8, 4], blur: 5, color: '#371210', a: 0.8 }, { paint: (k) => { for (const x of [580, 590, 600]) line(k, [[x, 330], [x - 2, 390], [x + 1, 430]], 2.4, '#371210', 0.6); } }] }); dot(g, 588, 290, 4.5, 4.5, 0, dark);
        P.form(g, [[652, 372, 1], [766, 368, 1], [766, 377, 1], [652, 382, 1]], { fill: dark, grain: 0, layers: [{ edge: [0, -2], blur: 0.4, color: '#ffdc98', a: 0.9 }] });
        for (const [x, q] of [[672, 15], [704, 18], [738, 14]]) P.form(g, P.ell(x, 372 - q, q, q), { fill: '#e8b06a', grain: 0.1, layers: [{ edge: [-4, 3], blur: 3, color: '#96521f', a: 0.8 }, { mass: P.ell(x, 372 - q, q * 0.55, q * 0.55), color: '#c98540', a: 0.6 }, { edge: [1.4, -1.4], blur: 0.4, color: '#fff0c8', a: 0.9 }] });
        // the lamp over the table
        for (const sd of [-1, 1]) line(g, [[694, 206], [694 + sd * 11, 232], [694 + sd * 15, 262]], 1.8, dark, 1, 0.5, 0.8);
        P.form(g, [[687, 268, 1], [686, 286], [682, 300], [685, 316, 1], [704, 316, 1], [707, 300], [702, 286], [701, 268, 1]], { fill: '#fff0c0', grain: 0, layers: [{ mass: P.ell(694.5, 303, 7, 10), blur: 3, color: '#fffef4' }, { edge: [-2, 0], blur: 1, color: '#f3b660', a: 0.7 }] });
        P.form(g, [[656, 284, 1], [674, 264], [684, 254, 1], [704, 253, 1], [714, 263], [733, 282, 1], [694, 289]], { fill: '#7a3a16', layers: [{ edge: [0, 6], blur: 2.4, color: '#fff0c0', a: 0.9 }, { edge: [-3, -2], blur: 1.4, color: '#3b190a', a: 0.6 }] });
        P.form(g, [[680, 315, 1], [709, 314, 1], [706, 326], [698, 332, 1], [691, 332, 1], [683, 327]], { fill: '#8a5020', layers: [{ edge: [0, -3], blur: 1, color: '#ffe6b0', a: 0.95 }, { edge: [0, 4], blur: 2, color: '#3b190a', a: 0.8 }] });
        // the table and the family's backs
        const back = (pts, o = {}) => P.form(g, pts, { fill: o.fill ?? dark, grain: 0.18, layers: [{ edge: [0, -12], blur: 7, color: o.warm ?? '#a4541f', a: 0.7, spray: 0.4 }, { edge: [0, -2.4], blur: 0.7, color: '#ffcf80', a: 0.9 }, { edge: [0, 20], blur: 14, color: '#2a1007', a: 0.6 }] });
        P.form(g, [[540, 520, 1], [766, 512, 1], [766, 534, 1], [540, 544, 1]], { fill: '#f6cf8d', grain: 0.1, layers: [{ edge: [0, 10], blur: 5, color: '#c27a3a', a: 0.8 }] });
        for (const x of [600, 646, 664]) { P.form(g, [[x - 3.4, 518, 1], [x - 3, 492, 1], [x + 3, 491, 1], [x + 3.6, 518, 1]], { fill: '#fff0cc', grain: 0 }); dot(g, x, 483, 3.6, 8, 0, '#fffbe6'); } P.form(g, [[614, 520, 1], [610, 504], [636, 503], [632, 519, 1]], { fill: '#8a4420', layers: [{ edge: [0, -2], blur: 0.6, color: '#ffe0a4', a: 0.9 }] });
        P.form(g, [[540, 534, 1], [766, 526, 1], [766, 560, 1], [540, 566, 1]], { fill: '#8f4a20', grain: 0.2, layers: [{ edge: [0, 12], blur: 6, color: '#4a200d', a: 0.8 }] });
        // the grandfather in his shirt and braces, the mother with her bun and a shawl
        back([[688, 640, 1], [682, 556], [690, 512], [708, 492], [728, 484, 1], [746, 484, 1], [764, 494], [782, 520], [784, 640, 1]], { fill: '#a8642c', warm: '#e8a254' });
        for (const [a, b, c] of [[[714, 490], [724, 530], [744, 600]], [[758, 490], [752, 530], [728, 600]]]) line(g, [a, b, c], 6, dark, 0.9, 0.5, 0.9);
        back([[714, 452], [716, 432], [728, 421], [744, 421], [757, 432], [759, 454], [752, 474], [747, 488, 1], [727, 488, 1], [721, 474]], { fill: '#8a4a22', warm: '#c98246' }); for (const sd of [-1, 1]) P.form(g, P.ell(737 + sd * 23, 456, 5, 8, sd * 0.2, 8), { fill: '#a85c2c', grain: 0, layers: [{ edge: [-1.4, -1], blur: 0.6, color: '#ffcf80', a: 0.8 }] }); P.form(g, [[714, 452, 1], [715, 431], [728, 419], [745, 419], [758, 431], [760, 452, 1], [752, 464], [737, 468], [721, 464]], { fill: '#c9a070', grain: 0.2, layers: [{ edge: [6, 5], blur: 4, color: '#7a4a28', a: 0.8, spray: 0.3 }, { edge: [-2, -2], blur: 0.7, color: '#fff0c8', a: 0.9 }] });
        back([[516, 660, 1], [512, 588], [526, 548], [546, 532, 1], [574, 531, 1], [594, 548], [608, 590], [612, 660, 1]], { fill: '#7a2a1c', warm: '#c8542c' }); for (let i = 0; i < 6; i++) line(g, [[540 + i * 11, 540], [536 + i * 13, 580], [534 + i * 14, 620]], 1.8, '#3a120c', 0.5);
        P.form(g, [[561, 508, 1], [580, 508, 1], [583, 538, 1], [558, 538, 1]], { fill: '#b96f38', grain: 0, layers: [{ edge: [3, 0], blur: 2, color: '#5c260f', a: 0.7 }] });
        back([[548, 498], [550, 480], [561, 470], [578, 470], [590, 480], [593, 498], [588, 514], [577, 523], [563, 523], [552, 514]], { fill: '#6b3216', warm: '#c47a3c' }); for (const [a, b] of [[-15, -9], [-8, -4], [8, 4], [15, 9]]) line(g, [[570.5 + a, 516], [570.5 + a * 1.15, 498], [570.5 + b, 478]], 1.5, '#3b190a', 0.7);
        back(P.ell(571, 467, 10, 8.5, 0.05, 9), { fill: '#6b3216', warm: '#d98f4a' }); line(g, [[565, 470], [570, 463], [577, 466], [574, 471]], 1.4, '#3b190a', 0.7);
        for (const [x0, x1] of [[684, 780], [520, 606]]) { P.form(g, [[x0, 560, 1], [x1, 556, 1], [x1, 572, 1], [x0, 576, 1]], { fill: '#38170a', grain: 0, layers: [{ edge: [0, -2], blur: 0.6, color: '#e0944a', a: 0.7 }] }); for (let i = 0; i < 4; i++) { const x = lerp(x0 + 8, x1 - 8, i / 3); P.form(g, [[x - 4, 560, 1], [x + 4, 560, 1], [x + 4, 676, 1], [x - 4, 676, 1]], { fill: '#38170a', grain: 0 }); } }
        // the floor in the lamp's light, boards running in
        for (let i = 0; i < 6; i++) line(g, [[lerp(480, 790, i / 5), 772], [lerp(530, 760, i / 5), 700], [lerp(566, 740, i / 5), 640]], 3, '#6e3516', 0.6, 0.3, 0.6);
        glow(g, 694, 302, 190, '#ffcf80', 0.55); glow(g, 640, 490, 120, '#ffdc98', 0.4);
    }
    // the free edge of the leaf on the picture (x), and how far into the room it is (metres)
    const leafEdge = (open) => { const th = clamp(open) * 1.55, z = Math.sin(th) * 0.74; return [800 + (DOOR.x0 + (DOOR.x1 - DOOR.x0) * Math.cos(th) - 800) * 5 / (5 + z), z]; };
    // open 0..1; it turns inwards on its left side. Shut, it is the wreath, the ring and the heart.
    function bigDoor(g, open, flick = 1) {
        const D = DOOR, th = clamp(open) * 1.55, S = leafSprite(g); if (th < 0.004) { S.draw(g); glow(g, HEART3[0], HEART3[1], 90, '#ff9a3c', 0.34 * flick); glow(g, 630, D.y1 + 2, 170, '#ff9a3c', 0.45 * flick, 0.22); line(g, [[D.x0 + 6, D.y1 - 1], [630, D.y1], [D.x1 - 6, D.y1 - 2]], 4.5, '#ffe0a0', 0.95, 0.5, 0.5); return; }
        g.save(); g.beginPath(); g.rect(D.x0, D.y0, D.x1 - D.x0, D.y1 - D.y0); g.clip();
        cached(g, 'room', D.x0 - 2, D.y0 - 2, D.x1 - D.x0 + 4, D.y1 - D.y0 + 4, room); glow(g, 694, 302, 230, '#ffb65a', 0.3 * flick);
        const w = D.x1 - D.x0, z = Math.sin(th) * 0.74, s = 5 / (5 + z), fx = 800 + (D.x0 + w * Math.cos(th) - 800) * s, fy = (y) => 386 + (y - 386) * s, q = [[D.x0, D.y0], [fx, fy(D.y0)], [fx, fy(D.y1)], [D.x0, D.y1]];
        // its shadow on the floor and the wall, then the leaf, dark against the room, its edge lit
        { const G = g.createLinearGradient(fx, 0, fx + 60, 0); G.addColorStop(0, '#2a1007b0'); G.addColorStop(0.4, '#2a100748'); G.addColorStop(1, '#2a100700'); g.fillStyle = G; g.fillRect(D.x0, D.y0, fx + 60 - D.x0, D.y1 - D.y0); }
        if (fx > D.x0 + 3) { Motion.quad(g, S.canvas, q, 9); g.fillStyle = '#170806'; g.globalAlpha = 0.55 * Math.min(1, open * 2.4); g.fill(P.shape(q.map(C1))); g.globalAlpha = 1; }
        line(g, [[fx, fy(D.y0)], [fx + 2, 420], [fx, fy(D.y1)]], 9 * Math.sin(th) + 2, '#8a4a20', 1, 0.5, 0.9); line(g, [[fx + 3, fy(D.y0)], [fx + 5, 420], [fx + 3, fy(D.y1)]], 3.4, '#ffd690', 1, 0.5, 0.8);
        g.restore();
        // the light on the inside of the frame
        g.save(); g.globalAlpha = Math.min(1, open * 3); line(g, [[D.x1 + 2, D.y1 - 4], [D.x1 + 3, 470], [D.x1 + 2, D.y0 + 2]], 9, '#f0a04c', 0.9, 0.3, 0.6); line(g, [[D.x1 + 1, D.y1 - 4], [D.x1 + 2, 470], [D.x1 + 1, D.y0 + 2]], 3.6, '#ffe6b0', 0.95, 0.3, 0.6); line(g, [[D.x0 - 2, D.y0 + 4], [D.x0 - 3, 470], [D.x0 - 2, D.y1 - 4]], 5, '#f0a04c', 0.7, 0.3, 0.5); line(g, [[D.x0 + 4, D.y0], [630, D.y0 - 2], [D.x1 - 4, D.y0]], 5, '#f0a04c', 0.8, 0.6, 0.5); g.restore();
    }
    // her small lantern on its nail, in the thickness of the frame: seen from outside, unlit
    const TIN3 = [508, 322, 0.538];
    function tin3(g, lit = 0, o = {}) { const [x, y, k] = TIN3; line(g, [[x - 14, y + 1], [x - 5, y], [x + 3, y - 2]], 3.4, '#061220', 1, 0.2, 0.6); line(g, [[x - 13, y - 0.4], [x - 5, y - 1.4], [x + 2, y - 3]], 1, N.rim, 0.8, 0.4, 0.4); g.save(); g.translate(x, y); g.rotate(o.swing ?? 0); g.scale(k, k); Tin.draw(g, lit, o.k ?? 1); if (lit < 0.3) { P.glow(g, -1.4, 80, 40, '#ff9a3c', 0.6); P.glow(g, -1.4, 80, 15, '#ffd08a', 0.8); } g.restore(); }       // burning low until she turns it up (C4)
    // what falls out of it over the steps and the snow; paint it over the steps, under the people
    function bigLight(g, open, flick = 1) {
        const o = Math.round(clamp(open) * 10) / 10; if (!o) return; const D = DOOR, e = D.x0 + (D.x1 - D.x0) * Math.cos(o * 1.55) * 0.86;
        cached(g, 'bigspill@' + o, 200, 700, 1300, 260, (k) => {
            const q = (y0, y1) => { const X = (y) => [lerp(e, lerp(e, 350, o), (y - 770) / 170), lerp(D.x1, D.x1 + 40 + 534 * o, (y - 770) / 170)]; const [a, b] = X(y0), [c, d] = X(y1); return [[a, y0, 1], [b, y0, 1], [d, y1, 1], [c, y1, 1]]; };
            const paint = (c, y0, y1, a = 1) => { for (const [col, bl, al, inset] of [['#e2683a', 14, 0.6, -26], ['#ff9c4c', 4, 0.95 * a, 0], ['#ffcb8c', 16, 0.75 * a, 46]]) { c.save(); c.filter = `blur(${bl * scaleOf(g)}px)`; c.globalAlpha = al; const G = c.createLinearGradient(0, 770, 0, 950); G.addColorStop(0, footN(col, 780)); G.addColorStop(0.45, footN(col, 850) + 'e0'); G.addColorStop(1, footN(col, 900) + '30'); c.fillStyle = G; const s = q(y0, y1).map(([x, y, z], i) => [x + (i === 0 || i === 3 ? inset : -inset) * Math.min(1, 0.15 + o), y, z]); c.fill(P.shape(s)); c.restore(); } };
            const tread = (y, x0, x1, d) => box(x0, y, x1, y + d), lip = (p, n) => ({ paint: (c) => { c.save(); c.beginPath(); P.trace(c, q(700, 960)); c.clip(); line(c, p.slice(1, n).map(([x, y]) => [x, y + 2.5]), 5, footN('#fff0c8', p[4][1] - 60), 0.95, 0.4, 0.4); c.restore(); }, blur: 1.2, spray: 0.5, dot: 1 });
            [[tread(768, 436, 826, 28), 740, 806, 1], [TROD[0], 740, 806, 1, 9], [tread(822, 410, 856, 26), 800, 862, 0.95], [TROD[1], 800, 862, 0.95, 9], [[[200, 878, 1], [420, 876], [640, 877], [872, 877, 1], [872, 862, 1], [925, 838], [1500, 800, 1], [1500, 960, 1], [200, 960, 1]], 820, 960, 0.9]].forEach(([p, y0, y1, a, n], i) => P.form(k, p, { fill: '#00000000', grain: 0, layers: [{ paint: (c) => paint(c, y0 - 14, y1 + 14, a), spray: 0.4, dot: 1.1 }, ...(n ? [lip(p, n)] : [])] }));
        });
        glow(g, 640, 600, 430, '#ff9238', 0.4 * o * flick); glow(g, 760, 860, 420, '#ff9a48', 0.42 * o * flick, 0.3);
    }
    // the near dark: the next house's post with its load, a laden bough, a mound
    function doorFront(g) {
        P.form(g, [[1500, -60, 1], [1690, -60, 1], [1690, 960, 1], [1476, 960, 1], [1488, 700], [1478, 460], [1494, 200]], { fill: '#061220', grain: 0.2, layers: [{ paint: (k) => { const r = Motion.rng('post3'); for (let i = 0; i < 40; i++) { const x = 1480 + r() * 130, y = r() * 900, l = 90 + r() * 260; line(k, [[x, y], [x + (r() - 0.5) * 8, y + l / 2], [x + (r() - 0.5) * 10, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#030a13' : '#12304d', 0.7); } } }, { edge: [-18, 0], blur: 10, color: '#154064', a: 0.75, spray: 0.7, dot: 1.3 }, { edge: [-4, 0], blur: 1.6, color: '#5b9fc4', a: 0.65, spray: 0.6, dot: 1.3 }, { paint: (k) => Wood.parts.frost(k, 'post3f', 1470, 1640, 900, 300, '#1b4d78', 5200, { side: -1, slant: 0.7, k: 1.1, a: 0.8, long: 1.7, thin: 0.75 }) }] });
        P.form(g, [[1300, 960, 1], [1380, 900], [1480, 868], [1600, 858], [1690, 866, 1], [1690, 960, 1]], { fill: '#0f3151', grain: 0.34, layers: [{ edge: [-12, -16], blur: 9, color: '#2f77a5', a: 0.85, spray: 0.7, dot: 1.3 }] });
        P.form(g, [[-90, 830, 1], [20, 846], [130, 880], [230, 930], [270, 960, 1], [-90, 960, 1]], { fill: '#0c2a47', grain: 0.34, layers: [{ edge: [13, -14], blur: 9, color: '#2b72a0', a: 0.85, spray: 0.7, dot: 1.3 }] });
        Wood.parts.stubble(g, 'dm1', [20, 862, 0], [190, 918], 12, 60, '#061220', 1.7);
    }
    // it hangs from out of the frame and breathes with the wind
    function bough(g, t, wind = 1) { const a = 0.012 * wind * (Math.sin(t * 1.7) + 0.5 * Math.sin(t * 3.9 + 1)); g.save(); g.translate(1640, -40); g.rotate(a); g.translate(-1640, 40); cached(g, 'bough', 1130, -60, 560, 330, (k) => { Wood.parts.fringe(k, 'bg1', [1640, -30], [1210, 118], { col: '#061220', k: 2.6, n: 9, sag: 14 }); Wood.parts.fringe(k, 'bg2', [1560, 20], [1390, 190], { col: '#061220', k: 2.1, n: 6 }); P.form(k, [[1640, -56, 1], [1500, -30], [1380, 24], [1260, 78], [1206, 112, 1], [1286, 104], [1380, 70], [1490, 32], [1640, 10, 1]], { fill: '#174368', grain: 0.32, layers: [{ edge: [-4, 13], blur: 7, color: '#0a2138', a: 0.9, spray: 0.4 }, { edge: [-6, -9], blur: 5, color: '#5aa3c9', a: 0.8, spray: 0.7, dot: 1.3 }] }); }); g.restore(); }
    // a knock shakes a little snow off the wreath, the ring and the hood; k: seconds since the knock
    function knockDust(g, k) { if (k < 0 || k > 1.1) return; const r = Motion.rng('knock'); g.save(); g.fillStyle = '#d6eef7'; for (let i = 0; i < 46; i++) { const a = r(), src = a < 0.5 ? [560 + 140 * r(), 252 + 30 * r()] : a < 0.75 ? [400 + 440 * r(), 92] : [700 + 34 * r(), 500], d = r() * 0.16, u = k - d, sz = 1 + 2.4 * r() * r(); if (u < 0) continue; g.globalAlpha = 0.85 * clamp(1 - u / (0.6 + 0.5 * r())); if (g.globalAlpha < 0.02) continue; dot(g, src[0] - 26 * u * (0.4 + r()), src[1] + 330 * u * u + 20 * u, sz, sz * 0.8); } g.restore(); }

    // the snow on top of the wreath lets go in lumps that break up as they fall; k: seconds since the blow, seed: which
    function wreathSnow(g, k, seed = 1) {
        if (k < 0 || k > 1) return; const r = Motion.rng('ws' + seed), [hx, hy] = HEART3;
        for (let i = 0; i < 9; i++) { const a = -2.35 + 1.75 * r(), x0 = hx + Math.cos(a) * 78, y0 = hy + Math.sin(a) * 78, q = 3.6 + 6.4 * r() * r(), u = k - 0.03 - 0.14 * r(), y = y0 + 40 * u + 1150 * u * u, x = x0 + (r() - 0.5) * 60 * u - 14 * u, sq = 1 + 1.6 * u; if (u < 0) continue; if (y < 764) { g.save(); g.globalAlpha = 1 - 0.5 * u; dot(g, x + 1, y + 1.4, q * 1.05, q * sq * 0.8, 0, '#2f7aa8'); dot(g, x, y, q, q * sq * 0.74, 0, '#c4e6f1'); g.restore(); }
            g.save(); g.fillStyle = '#d6eef7'; for (let j = 0; j < 7; j++) { const v = u - 0.03 - 0.05 * j, yy = y0 + 40 * v + 1150 * v * v * (0.7 + 0.2 * r()), xx = x0 + (r() - 0.5) * 34 * (0.4 + v * 3); if (v < 0 || yy > 768) continue; g.globalAlpha = 0.75 * clamp(1 - v / 0.7); dot(g, xx, yy, 1.8, 1.5); } g.restore(); }
    }

    // =========================================================================================
    // THE GIRL'S TIN LANTERN. (0, 0) is the top of its ring; 60 × 120 in figure units (the keeper's
    // lamp is 86 × 175): four panes, two of them towards us. lit 0..1, k its breathing.
    // =========================================================================================
    function tinPart(g, pts, o = {}) { P0.form(g, pts, { fill: o.fill ?? '#33434f', grain: 0.22, dot: 0.5, layers: [...(o.first ?? []), { edge: [5, 2], blur: 3, color: '#0c1822', a: 0.8 }, { edge: [-3.4, -1], blur: 2, color: '#6c8a9b', a: 0.6, spray: 0.4 }, { edge: [-0.8, -0.7], blur: 0.2, color: '#c4dde6', a: 0.9 }, ...(o.last ?? [])] }); }
    const PANES = [[[-21, 51, 1], [1.6, 57, 1], [1.6, 103, 1], [-20.4, 97, 1]], [[6.6, 57, 1], [25, 51, 1], [24, 97, 1], [6.4, 103, 1]]];
    const Tin = {
        draw(g, lit = 0, k = 1) {
            const S = (key, fn) => cached(g, 'tin' + key, -44, -6, 88, 132, fn);
            S('back', (c) => {
                for (const p of PANES) P0.form(c, p, { fill: '#1a3445', grain: 0.1, layers: [{ edge: [0, 12], blur: 6, color: '#0a1822', a: 0.8 }, { mass: [[p[0][0] + 3, p[0][1], 1], [p[0][0] + 10, p[0][1], 1], [p[0][0] + 5, 92, 1], [p[0][0] + 1, 92, 1]], blur: 0.8, color: '#7fb0c4', a: 0.5 }] });
                // a stub of candle in its own tears
                P0.form(c, [[-4.4, 101, 1], [-4.2, 88], [-3.4, 85, 1], [4.4, 84, 1], [5, 90], [5.2, 101, 1]], { fill: '#8c9ba0', grain: 0.1, layers: [{ edge: [3, 0], blur: 2, color: '#40545f', a: 0.8 }, { edge: [-0.8, -0.6], blur: 0.3, color: '#dfeaee', a: 0.9 }] }); line(c, [[0.4, 85], [0.8, 81], [1.6, 79]], 1.1, '#0c1822', 1, 0.3, 0.6);
            });
            if (lit > 0.01) { g.save(); g.globalAlpha *= clamp(lit);
                S('glass', (c) => { for (const [i, p] of PANES.entries()) P0.form(c, p, { fill: '#f39a3a', grain: 0.1, layers: [{ edge: [0, -11], blur: 7, color: '#a8461a', a: 0.7 }, { edge: [i ? 7 : -7, 0], blur: 5, color: '#b9531d', a: 0.75 }, { mass: P.ell(1.5, 82, 15, 19), blur: 7, color: '#ffd987' }, { mass: P.ell(1.5, 84, 8, 12), blur: 5, color: '#fff4d0' }] }); P0.form(c, [[-4.4, 101, 1], [-4.2, 88], [-3.4, 85, 1], [4.4, 84, 1], [5, 90], [5.2, 101, 1]], { fill: '#ffdf9c', grain: 0, layers: [{ edge: [0, 7], blur: 4, color: '#d98a3c', a: 0.8 }] }); });
                g.save(); g.translate(1.2, 84); g.transform(1, 0, (k - 1) * 0.6, 0.5 + 0.5 * k, 0, 0); g.translate(-1.2, -84); S('flame', (c) => P0.form(c, [[1.4, 60, 1], [5, 69], [6.4, 76], [4.4, 82.4], [1, 84.4], [-2.6, 82.2], [-4, 76], [-1.8, 69]], { fill: '#ffc24a', grain: 0, layers: [{ mass: [[1.4, 65], [3.6, 72], [3.8, 78], [1, 81.4], [-1.8, 78], [-1, 72]], blur: 0.9, color: '#fffbe8' }, { edge: [1, 0], blur: 0.6, color: '#f08a30', a: 0.6 }] })); g.restore(); g.restore(); }
            S('front', (c) => {
                // four posts of folded tin (three to be seen), a rail across each pane
                for (const [a, b, w] of [[[-22.5, 48], [-21.8, 99], 3.4], [[4.2, 55], [4, 106], 4.6], [[26.6, 48], [25.4, 99], 3.2]]) tinPart(c, [[a[0] - w / 2, a[1], 1], [a[0] + w / 2, a[1], 1], [b[0] + w / 2, b[1], 1], [b[0] - w / 2, b[1], 1]], { fill: '#2a3943' });
                for (const [a, b] of [[[-21, 74], [2, 80]], [[6, 80], [25, 74]]]) { line(c, [a, lp(a, b, 0.5), b], 1.7, '#16242e', 1, 0.5, 1); line(c, [[a[0], a[1] - 0.7], [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.7], [b[0], b[1] - 0.7]], 0.6, '#9fc0cd', 0.8, 0.5, 0.8); }
                // the foot, dented on one corner
                tinPart(c, [[-27, 97, 1], [3.8, 105, 1], [30, 96.4, 1], [29, 104, 1], [20, 109.4], [3.8, 115, 1], [-14, 110], [-26, 105, 1]]); line(c, [[-26, 100.6], [3.8, 109], [29.4, 100]], 0.9, '#0c1822', 0.7, 0.5, 0.8); for (const x of [-22, 3.6, 24]) dot(c, x, x === 3.6 ? 117 : 108, 2.4, 2, 0, '#1b2932');
                // the roof: two of its four slopes, holes punched in a flower to let the smoke out
                tinPart(c, [[-28, 51, 1], [-4, 26, 1], [5, 25, 1], [4.4, 58, 1]], { fill: '#3a4c59' }); tinPart(c, [[4.4, 58, 1], [5, 25, 1], [11, 26.4, 1], [32, 50, 1]], { fill: '#24323c', last: [{ edge: [0, 5], blur: 2, color: '#0c1822', a: 0.6 }] });
                for (const [x, y] of [[-7, 43], [-11, 46], [-3, 46.4], [-8.6, 49.6], [-3.6, 41], [16, 43.6], [12.4, 46.6], [19.6, 46], [15.6, 49.4]]) dot(c, x, y, 1.2, 1.4, 0, '#0a141b');
                tinPart(c, [[-5.4, 28, 1], [-5, 18, 1], [9.4, 17, 1], [11.6, 27, 1], [4, 30]], { fill: '#2f3f4a' }); tinPart(c, [[-9, 19, 1], [-2, 13.4], [3, 12, 1], [9, 13], [14, 18, 1], [3, 21.4]], { fill: '#3a4c59' });
                // the ring, never quite round
                Train.parts.rod(c, [[1.4, 13], [-7.4, 8.6], [-6.8, 1.6], [0.6, -0.6], [8.4, 1.4], [10, 8], [3.6, 13]], 2.3, '#1b2932', '#c4dde6', 0.95);
            });
            if (lit > 0.01) { g.save(); g.globalAlpha *= clamp(lit); S('warm', (c) => { c.globalAlpha = 0.95; for (const p of [[[-20.4, 50], [-19.8, 97]], [[1.6, 57], [1.6, 103]], [[6.8, 57], [6.6, 103]], [[24.6, 50], [23.8, 97]]]) line(c, [p[0], lp(p[0], p[1], 0.5), p[1]], 1.5, '#ffd58e', 0.95, 0.5, 0.5); line(c, [[-25, 98.6], [3.8, 106.6], [28, 98]], 2, '#ffb65a', 0.9, 0.5, 0.4); line(c, [[-24, 50.6], [4.4, 57], [29, 49.6]], 1.8, '#ffb65a', 0.8, 0.5, 0.3); for (const [x, y] of [[-7, 43], [-11, 46], [-3, 46.4], [-8.6, 49.6], [-3.6, 41], [16, 43.6], [12.4, 46.6], [19.6, 46], [15.6, 49.4]]) dot(c, x, y, 1, 1.2, 0, '#ffcf80'); for (const x of [-1.5, 3, 7.5]) { c.fillStyle = '#ffc266'; c.fillRect(x - 0.7, 20.6, 1.4, 5); } }); glow(g, 1, 80, 46, '#ffe0a0', 0.5 * k); g.restore(); }
        },
        light(g, k = 1) { for (const [r, col, a] of [[520, '#9a5a30', 0.34], [215, '#e08a3c', 0.5], [88, '#ffd48a', 0.55]]) glow(g, 0, 80, r, col, a * k); },
    };

    // =========================================================================================
    // THE GIRL'S DOORWAY (C4): she fills the middle, 700 units of her, crown at y 200.
    // =========================================================================================
    const NAIL = [388, 226], LS = 2.43;                                                        // her lantern's scale here
    const W4 = { a: '#5b3a2c', b: '#4a2f28', c: '#6b4430', deep: '#1c100f', lit: '#c98a55', hot: '#ffcf8e' };
    function roomBlur(g) {
        const k = scaleOf(g), c = document.createElement('canvas'), z = 0.5; c.width = Math.ceil(1100 * z); c.height = Math.ceil(1020 * z); const q = c.getContext('2d'); q.scale(z, z); q.translate(-280, 60);
        const f = (pts, col) => { q.fillStyle = col; q.fill(P.shape(pts)); }, G = q.createLinearGradient(0, -60, 0, 960); for (const [t, col] of [[0, '#3a180a'], [0.2, '#8a4319'], [0.5, '#c47832'], [0.75, '#7a3a16'], [1, '#2a1007']]) G.addColorStop(t, col); q.fillStyle = G; q.fillRect(280, -60, 1100, 1020);
        glow(q, 1010, 190, 480, '#ffce86', 0.85); glow(q, 800, 540, 420, '#ffb65e', 0.5);
        // beams, a dresser with its plates, a stove with a red mouth, a small window full of night
        f([[280, -60, 1], [1380, -60, 1], [1380, 20, 1], [280, 62, 1]], '#2e1307'); f([[640, -60, 1], [730, -60, 1], [716, 120, 1], [664, 122, 1]], '#3b190a');
        f([[1130, 60, 1], [1330, 40, 1], [1330, 700, 1], [1140, 690, 1]], '#7a3d18'); for (const y of [170, 300, 430]) { f([[1130, y, 1], [1330, y - 8, 1], [1330, y + 10, 1], [1130, y + 16, 1]], '#3b190a'); for (const x of [1170, 1232, 1294]) { dot(q, x, y - 34, 27, 32, 0, '#e8b06a'); dot(q, x, y - 34, 15, 19, 0, '#c4803c'); } }
        f([[560, 170, 1], [668, 164, 1], [670, 330, 1], [562, 334, 1]], '#3b190a'); f([[572, 182, 1], [656, 177, 1], [658, 318, 1], [574, 322, 1]], '#1c4f7a'); f([[606, 178, 1], [622, 178, 1], [624, 320, 1], [608, 320, 1]], '#3b190a'); f([[572, 242, 1], [658, 238, 1], [658, 254, 1], [572, 258, 1]], '#3b190a');
        f([[330, 330, 1], [470, 326, 1], [480, 820, 1], [320, 820, 1]], '#1f0d07'); f([[384, -60, 1], [428, -60, 1], [426, 334, 1], [386, 334, 1]], '#1f0d07'); f([[360, 480, 1], [440, 478, 1], [442, 560, 1], [360, 562, 1]], '#9c3f18'); f([[374, 500, 1], [430, 498, 1], [428, 552, 1], [374, 552, 1]], '#d0662a');
        // the table laid across, the people at it: backs and a face or two, only masses
        f([[470, 640, 1], [1330, 616, 1], [1340, 700, 1], [470, 724, 1]], '#f0c07c'); f([[470, 716, 1], [1340, 694, 1], [1340, 790, 1], [470, 800, 1]], '#6e3414');
        const who = (x, y, s, body, hair, skin, o = {}) => { const p = (a, b, k) => [x + a * s, y + b * s, k]; f([p(-112, 360, 1), p(-104, 170), p(-74, 104), p(-26, 78, 1), p(26, 78, 1), p(76, 106), p(106, 172), p(112, 360, 1)], body); f([p(-26, 40, 1), p(24, 40, 1), p(28, 96, 1), p(-30, 96, 1)], skin); dot(q, x, y, 44 * s, 54 * s, 0.04, skin); f(o.face ? [p(-48, -4, 1), p(-50, -40), p(-18, -66), p(26, -62), p(48, -34), p(46, 2, 1), p(34, -22), p(-20, -30)] : [p(-46, 26, 1), p(-52, -26), p(-24, -64), p(26, -64), p(52, -24), p(44, 28, 1), p(0, 40)], hair); if (o.bun) dot(q, x + 2 * s, y - 66 * s, 25 * s, 21 * s, 0, hair); if (o.cap) f([p(-56, -28, 1), p(-30, -74), p(34, -74), p(56, -30, 1), p(0, -20)], o.cap);
            q.save(); q.globalAlpha = 0.85; q.strokeStyle = '#ffd796'; q.lineWidth = 7 * s; q.beginPath(); P.trace(q, o.right ? [p(38, 78), p(80, 106), p(108, 172), p(112, 300)] : [p(-34, 80), p(-76, 106), p(-106, 172), p(-112, 300)], false); q.stroke(); q.beginPath(); P.trace(q, o.right ? [p(20, -62), p(50, -24), p(42, 26)] : [p(-20, -62), p(-50, -24), p(-44, 26)], false); q.stroke(); q.restore(); };
        who(572, 486, 0.86, '#a3402a', '#4a1f10', '#e29a62', { face: 1, right: 1, bun: 1 }); who(1080, 470, 0.92, '#b06a34', '#e6c08e', '#d98f58', { face: 1 }); who(1232, 600, 1.2, '#35150b', '#2a1109', '#7a3d1c'); who(470, 668, 1.12, '#35150b', '#2a1109', '#7a3d1c', { right: 1 });
        for (const x of [690, 742, 900, 962]) { f([[x - 7, 640, 1], [x + 7, 640, 1], [x + 7, 572, 1], [x - 7, 572, 1]], '#fff0cc'); dot(q, x, 548, 10, 22, 0, '#fffbe6'); glow(q, x, 552, 120, '#ffdc98', 0.7); }
        f([[964, 128, 1], [1000, 66], [1030, 66], [1068, 126, 1]], '#5a2a10'); dot(q, 1014, 140, 34, 36, 0, '#fffbe6');
        g.save(); g.filter = `blur(${15 * k}px)`; g.drawImage(c, 280, -60, 1100, 1020); g.restore();
    }
    // what is behind her: the room, out of focus, and the edge of the open door
    function doorwayBack(g) {
        roomBlur(g);
        P.form(g, [[330, -60, 1], [402, -60, 1], [398, 960, 1], [330, 960, 1]], { fill: '#1e0e0a', soft: 5, layers: [{ edge: [-18, 0], blur: 10, color: '#4a2413', a: 0.8 }, { edge: [-4, 0], blur: 2, color: '#e39a50', a: 0.9 }] });
        // the lit haze that spills round whoever stands there
        P.form(g, box(330, -60, 1310, 960), { fill: '#00000000', grain: 0.1, layers: [{ grad: [0, 640, 0, 960, [[0, '#2a100700'], [1, '#2a1007']]], a: 0.75 }, { mass: P.ell(800, 380, 330, 330), blur: 110, color: '#ffc67a', a: 0.35, spray: 0.15 }] });
    }
    const flames4 = [[690, 548], [742, 548], [900, 548], [962, 548], [1014, 140]];
    function doorwayLife(g, t) { flames4.forEach(([x, y], i) => { const tt = Math.floor(t * 12 + 1e-6) / 12; glow(g, x, y, i === 4 ? 210 : 92, '#ffdc98', (i === 4 ? 0.28 : 0.34) * (1 + 0.32 * Math.sin(tt * (17 + i * 3.1) + i * 2) + 0.2 * Math.sin(tt * 31 + i))); }); }
    // the frame she stands in; everything of it is nearer to us than she is, or level with her
    function doorway(g) {
        const lit = { lit: '#d59a62', dark: W4.deep, light: '#a8703f' };
        // left: the wall outside, then the post with its carved rope, then its inner face, warm
        board(g, 'c4w0', [[-90, -60], [18, -60], [14, 960], [-90, 960]], '#0f2a45', { litA: 0.4 });
        board(g, 'c4w1', [[20, -60], [92, -60], [88, 960], [16, 960]], '#0c233b', { litA: 0.35 });
        board(g, 'c4post', [[92, -60], [286, -60], [282, 960], [84, 960]], '#1b3a55', { lit: '#79b6cf', litA: 0.5, knot: 0, last: [{ edge: [-40, 0], blur: 22, color: '#050f1b', a: 0.6, spray: 0.4 }, { edge: [16, 0], blur: 8, color: '#c98048', a: 0.7, spray: 0.6 }, { edge: [2.4, 0], blur: 0.6, color: '#ffd08a', a: 0.9 }] });
        for (let i = 0; i < 10; i++) strand(g, 104, 200, -40 + i * 108, i > 2 && i < 7 ? 0.75 : 1, { fill: '#234863', dark: '#050f1b', lit: '#8cc4da', side: 1 });
        for (const x of [104, 200]) carve(g, [[x, -60], [x - 1, 420], [x - 3, 960]], 6, 0.8, '#86bdd4');
        board(g, 'c4in', [[284, -60], [352, -60], [344, 960], [280, 960]], '#8a5230', { lit: W4.hot, dark: '#3a1c10', light: '#d99a5c', knot: 0, litA: 0.8, core: 0.7, last: [{ grad: [0, 420, 0, 960, [[0, '#2a100700'], [1, '#2a1007']]], a: 0.7 }] });
        marks(g);
        // right: the other post, lit from outside by the keeper's lamp, and the cold
        board(g, 'c4r', [[1300, -60], [1462, -60], [1470, 960], [1306, 960]], '#17324c', { lt: 1, lit: '#ffb667', litA: 0.0, knot: 0, core: 0, last: [{ edge: [-26, 0], blur: 12, color: '#a45a2c', a: 0.75, spray: 0.5 }, { edge: [-3, 0], blur: 0.8, color: '#ffd08a', a: 0.9 }, { edge: [46, 0], blur: 26, color: '#b8794c', a: 0.75, spray: 0.7 }, { edge: [10, 0], blur: 5, color: '#ffc27a', a: 0.7, spray: 0.6 }, { edge: [2.6, 0], blur: 0.5, color: '#ffe2ac', a: 0.95 }] });
        for (let i = 0; i < 10; i++) strand(g, 1338, 1440, -70 + i * 108, 1, { fill: '#6a4a3c', dark: '#0a1522', lit: '#ffcf94', side: 1, core: '#c98a58' });
        for (const x of [1336, 1440]) carve(g, [[x, -60], [x + 2, 420], [x + 5, 960]], 6, 0.75, '#e0a66c', '#0a1522');
        board(g, 'c4c0', [[1464, -60], [1552, -60], [1560, 960], [1472, 960]], '#0b2038', { lit: '#3a78a0', litA: 0.4, core: 0.8 }); board(g, 'c4c1', [[1554, -60], [1690, -60], [1690, 960], [1562, 960]], '#0a1c32', { lit: '#3a78a0', litA: 0.4, core: 0.8 });
        Wood.parts.frost(g, 'c4f', 1470, 1690, 960, 560, '#3b83ad', 5200, { side: 1, slant: 0.7, k: 1.9, a: 0.6, long: 1.5 }); Wood.parts.frost(g, 'c4g', -60, 92, 960, 460, '#2f6f99', 2600, { side: -1, slant: -0.7, k: 1.9, a: 0.55, long: 1.5 });
        // the lintel's underside, high up and soft, holds the top of the picture down
        P.form(g, [[-90, -60, 1], [1690, -60, 1], [1690, 6, 1], [1300, 20], [800, 28], [300, 22], [-90, 10, 1]], { fill: '#0a1726', layers: [{ edge: [0, 7], blur: 3, color: '#8a4a26', a: 0.7, spray: 0.5 }] });
        Train.parts.icicles(g, 'c4i', [1476, 4], [1610, 2], 5, 132, 9); Train.parts.icicles(g, 'c4j', [-20, 8], [82, 8], 4, 100, 8);
    }
    // one strand of the carved rope: a fat lozenge that turns under its neighbours
    function strand(g, x0, x1, y, k, o) { const w = x1 - x0, h = 92 * k; P.form(g, [[x0 + 4, y + 104, 1], [x0 + 3, y + 104 - h * 0.62], [x0 + w * 0.36, y + 40], [x0 + w * 0.74, y + 8], [x1 - 3, y - 26, 1], [x1 - 3, y - 26 + h * 0.6], [x0 + w * 0.66, y + 60], [x0 + w * 0.3, y + 82]], { fill: o.fill, grain: 0.26, layers: [
        { edge: [-6, 16], blur: 9, color: o.dark, a: 0.9, spray: 0.4 }, ...(o.core ? [{ edge: [26, -8], blur: 12, color: o.core, a: 0.8, spray: 0.5 }] : []), { edge: [5, -7], blur: 3.5, color: o.lit, a: 0.7, spray: 0.6 }, { edge: [1.4, -1.6], blur: 0.5, color: o.lit, a: 0.8 },
        { paint: (c) => { const r = Motion.rng('strand' + y); for (let i = 0; i < 4; i++) { const v = 0.2 + 0.6 * r(); line(c, [[x0 + 8, y + 100 - h * 0.5 * v], [x0 + w * 0.5, y + 56 - 24 * v], [x1 - 8, y - 20 + h * 0.5 * v]], 2, o.dark, 0.45, 0.5, 0.1); } } }] }); }
    // the heights of the children of the house, year by year, cut with a kitchen knife: each has a sign.
    // Hers is the star; the last star is where the top of her head is tonight.
    function marks(g) {
        const fresh = (y) => y === 204, pale = (y) => (fresh(y) ? '#ffe2ac' : '#d59a62'), cut = (x, y, w, a) => { carve(g, [[x, y + 2], [x + w * 0.5, y - 0.6], [x + w, y - 2]], fresh(y) ? 8 : 6, a, pale(y), '#140a08'); };
        const star = (x, y, r) => { for (let i = 0; i < 3; i++) { const a = i / 3 * Math.PI + 0.3; carve(g, [[x - r * Math.cos(a), y - r * Math.sin(a)], [x, y], [x + r * Math.cos(a), y + r * Math.sin(a)]], 4.6, 1, '#e8b478', '#140a08'); } };
        const bird = (x, y, r) => { carve(g, [[x - r, y - r * 0.4], [x - r * 0.4, y - r * 0.7], [x, y]], 4.6, 1, '#e8b478', '#140a08'); carve(g, [[x, y], [x + r * 0.4, y - r * 0.7], [x + r, y - r * 0.5]], 4.6, 1, '#e8b478', '#140a08'); };
        const fish = (x, y, r) => { carve(g, [[x - r, y], [x, y - r * 0.6], [x + r, y + r * 0.5]], 4.4, 1, '#e8b478', '#140a08'); carve(g, [[x - r, y], [x, y + r * 0.6], [x + r, y - r * 0.5]], 4.4, 1, '#e8b478', '#140a08'); };
        for (const [y, w, k, a] of [[770, 30, 'b', 0.6], [690, 32, 'f', 0.65], [604, 28, 's', 0.7], [530, 34, 'b', 0.7], [448, 30, 's', 0.8], [382, 34, 'f', 0.75], [308, 30, 's', 0.9], [204, 46, 's', 1], [126, 36, 'b', 0.85], [58, 34, 'f', 0.85]]) { cut(212, y, w * 1.5, a); g.save(); g.globalAlpha = a; ({ s: star, b: bird, f: fish })[k](240, y - 24, y === 204 ? 17 : 13); g.restore(); }
    }
    function nail4(g) { const [x, y] = NAIL; line(g, [[x - 48, y + 5], [x - 22, y + 2], [x + 5, y - 3]], 9, '#160c0a', 1, 0.2, 0.7); line(g, [[x - 46, y + 2], [x - 22, y - 1], [x + 3, y - 5.4]], 2.6, '#ffcf8e', 0.9, 0.5, 0.5); P0.form(g, P.ell(x + 6, y - 4, 5, 8, 0.1, 8), { fill: '#2a1712', grain: 0, layers: [{ edge: [1.4, -1.6], blur: 0.5, color: '#ffcf8e', a: 0.9 }] }); }
    // her lantern on its nail; when she takes it, stop calling this and draw Tin in her hand at scale LS
    function lantern(g, lit = 0, o = {}) { g.save(); g.translate(NAIL[0] - 4, NAIL[1] - 5); g.rotate(o.swing ?? 0); g.scale(LS, LS); g.translate(-1, -2); Tin.draw(g, lit, o.k ?? 1); g.restore(); }

    Object.assign(root, { Tin });
    root.Village = { fix: (k = null) => { FIX = k; }, mouth, railing, foots, leafEdge, square, thing, chinks, litOf, air, rank, rankLit, RANKS, doorwayBack, doorwayLife, doorway, lantern, nail: nail4, NAIL, LANTERN_SCALE: LS, TIN3, tin3, tin0, heartGlow, doorBack, bigDoor, bigLight, doorFront, bough, knockDust, wreathSnow, DOOR, RING, KNOCK, back, warmFir, warmWell, warmSledge, door, shutters, smoke, powder, wash, fir, well, sledge, front, FIR, WELL, SLED, HOUSES, pt, M, size: (y) => 1.75 * M(y) };
})(window);
