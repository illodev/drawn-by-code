// The animatic's places and props: what more than one stretch of the film stages, drawn once so
// that the avenue, the shop front, the walkman or the beam are the same thing in every board.
// Global: Place. Needs Board. Everything is rough on purpose (see board.js): the film's real
// sets are painted from plans in metres (sets/*.js).
//
//   Place.avenue(g, o) / avenueAt(d, sx)      the covered avenue, looking down it
//   Place.street(g, scroll, o)                its shop fronts from the side, sliding by
//   Place.store(g, x, y, s, o)                the convenience store's front
//   Place.skyline / poles / bridge / train / crossing / vending / ground    the town's pieces
//   Place.aurora / beam / stars / speed       the sky's and the run's effects
//   Place.walkman / cat / bag                 props
const Place = (() => {
    const { C, W, H, shape, stroke, rect, disc, text, wash, lerp, ease } = Board;
    const glow = (g, x, y, rx, ry, col, a) => { g.save(); g.globalAlpha = a; disc(g, x, y, rx, ry, { fill: col, line: false }); g.restore(); };

    // --- the covered avenue, looking down it ---------------------------------------------------
    // One-point perspective from a standing eye (1.5 m; 313 units to the metre at depth 1). The
    // avenue is 7 m wide, its glass roof springs at 6 m and peaks at 8 m, a shop is 3.7 m wide.
    const AV = { half: 1100, floor: 470, door: 345, band: [375, 640], eave: 1400, apex: 2000, N: 9, D: (i) => 0.75 + i * 0.75 };
    const SIGNS = ['orange', 'green', 'magenta', 'white', 'tawny'];
    /**
     * A place in the avenue: depth d (1.5: where its walls enter the frame; 7.5: its far end), sx
     * −1…1 across it. → { x, y (the ground there), k (scale), h (a figure's head height there) }
     */
    function avenueAt(d, sx = 0, o = {}) {
        const k = 1 / d;
        return { x: (o.vx ?? 720) + sx * AV.half * k, y: (o.vy ?? 480) + AV.floor * k, k, h: 79 * k };
    }
    /**
     * o: vx, vy (the vanishing point), lit (how many of its 18 signs are on, counted from the far
     *    end), night (0…1), shut (the shutters are down), end (the colour of its far mouth),
     *    lamps (the roof's lamps are on)
     */
    function avenue(g, o = {}) {
        const vx = o.vx ?? 720, vy = o.vy ?? 480, { N, D } = AV, near = D(0), far = D(N), night = o.night ?? 0;
        const P = (d, sx, hy) => [vx + sx * AV.half / d, vy + hy / d, 1];
        const quad = (pts, st) => shape(g, pts, st);
        quad([P(far, -1, -AV.apex), P(far, 1, -AV.apex), P(far, 1, AV.floor), P(far, -1, AV.floor)], { fill: o.end ?? C.t1, w: 2 });
        quad([P(near, -1, AV.floor), P(near, 1, AV.floor), P(far, 1, AV.floor), P(far, -1, AV.floor)], { fill: C.white, w: 2 });
        quad([P(near, -1, -AV.eave), P(near, 0, -AV.apex), P(near, 1, -AV.eave), P(far, 1, -AV.eave), P(far, 0, -AV.apex), P(far, -1, -AV.eave)], { fill: C.t1, w: 2 });
        for (const sx of [-0.3, 0.3]) stroke(g, [P(near, sx, AV.floor), P(far, sx, AV.floor)], { w: 2, line: C.t2 });
        for (let i = 1; i <= N; i++) {
            stroke(g, [P(D(i), -1, AV.floor), P(D(i), 1, AV.floor)], { w: 1.5, line: C.t2 });
            stroke(g, [P(D(i), -1, -AV.eave), P(D(i), 0, -AV.apex), P(D(i), 1, -AV.eave)], { w: 2.5 });
        }
        stroke(g, [P(near, 0, -AV.apex), P(far, 0, -AV.apex)], { w: 2.5 });
        const signs = [], doors = [];
        for (let i = N - 1; i >= 0; i--) for (const s of [-1, 1]) {
            const a = D(i), b = D(i + 1), j = (N - 1 - i) * 2 + (s > 0 ? 1 : 0), a1 = a + 0.08, b1 = b - 0.08;
            quad([P(a, s, -AV.eave), P(b, s, -AV.eave), P(b, s, AV.floor), P(a, s, AV.floor)], { fill: i % 2 ? C.t1 : C.white, w: 2 });
            const door = [P(a1, s, -AV.door), P(b1, s, -AV.door), P(b1, s, AV.floor), P(a1, s, AV.floor)];
            quad(door, { fill: o.shut ? C.t1 : C.t3, w: 2 });
            if (o.shut) for (const hy of [-240, -130, -20, 90, 200, 310, 420]) stroke(g, [P(a1, s, hy), P(b1, s, hy)], { w: 1.5, line: C.t2 });
            else doors.push(door);
            quad([P(a, s, -AV.band[1]), P(b, s, -AV.band[1]), P(b, s, -AV.band[0]), P(a, s, -AV.band[0])], { fill: C.t2, w: 2 });
            signs.push({ d: a + 0.3, s, on: j < (o.lit ?? 0), col: C[SIGNS[j % 5]] });
        }
        const sign = (q) => quad([P(q.d, q.s, -1050), P(q.d, q.s * 0.76, -1050), P(q.d, q.s * 0.76, -690), P(q.d, q.s, -690)], { fill: q.on ? q.col : C.t2, w: 2 });
        const lamp = (i, on) => { const [x, y] = P(D(i) + 0.3, 0, -1560), r = 44 / D(i); if (on) glow(g, x, y, r * 3, r * 3, C.white, 0.35); disc(g, x, y, r, r, { fill: on ? C.white : C.t2, w: 2 }); };
        signs.filter((q) => !q.on).forEach(sign);
        for (let i = N - 1; i >= 0; i--) if (!o.lamps) lamp(i, false);
        wash(g, C.night, 0.62 * night);
        // what is lit stays out of the night: the open shops, the signs that are on, the lamps
        if (night > 0.3 && !o.shut) doors.forEach((d) => {
            quad(d, { fill: Board.tone(C.white, C.tawny, 0.22), w: 2 });
            for (const k of [0.34, 0.62]) stroke(g, [[lerp(d[0][0], d[3][0], k), lerp(d[0][1], d[3][1], k)], [lerp(d[1][0], d[2][0], k), lerp(d[1][1], d[2][1], k)]], { w: 1.5, line: C.t2 });
        });
        for (const q of signs.filter((q) => q.on)) {
            const [x, y] = P(q.d, q.s * 0.88, -870);
            glow(g, x, y, 190 / q.d, 300 / q.d, q.col, 0.28);
            sign(q);
        }
        if (o.lamps) for (let i = N - 1; i >= 0; i--) lamp(i, true);
    }

    // --- the avenue from the side --------------------------------------------------------------
    const SHOPS = [
        { kind: 'grocer', w: 540, name: 'やおや', col: 'green' }, { kind: 'video', w: 560, name: 'ビデオ', col: 'magenta' },
        { kind: 'cafe', w: 460, name: '喫茶', col: 'tawny' }, { kind: 'tv', w: 560, name: 'でんき', col: 'orange' },
        { kind: 'books', w: 460, name: '本', col: 'white' }, { kind: 'fish', w: 500, name: 'さかな', col: 'green' },
        { kind: 'toys', w: 500, name: 'おもちゃ', col: 'magenta' }, { kind: 'clock', w: 440, name: '時計', col: 'tawny' },
    ];
    const PERIOD = SHOPS.reduce((a, s) => a + s.w, 0);
    // what a shop shows in its opening
    function wares(g, kind, x, w, gy, o) {
        if (kind === 'grocer') {
            for (let i = 0; i < 3; i++) {
                rect(g, x + 70 + i * 135, gy - 96, 118, 96, { fill: C.white, w: 2 });
                for (let k = 0; k < 4; k++) disc(g, x + 92 + i * 135 + k * 26, gy - 104, 14, 14, { fill: i === 1 ? C.orange : C.green, w: 1.5 });
            }
        } else if (kind === 'video') {
            for (let i = 0; i < 3; i++) rect(g, x + 80 + i * 110, gy - 440, 86, 124, { fill: [C.white, C.magenta, C.t1][i], w: 2 });
            rect(g, x + w - 160, gy - 500, 110, 500, { fill: C.t2, w: 2 });
        } else if (kind === 'cafe') {
            rect(g, x + 70, gy - 440, 190, 230, { fill: C.white, w: 2 });
            stroke(g, [[x + 70, gy - 330], [x + 260, gy - 330]], { w: 2 });
            rect(g, x + w - 180, gy - 500, 110, 500, { fill: C.t2, w: 2 });
        } else if (kind === 'tv') {
            for (let r = 0; r < 2; r++) for (let c = 0; c < 3; c++) {
                rect(g, x + 72 + c * 142, gy - 460 + r * 160, 126, 110, { fill: C.t2, w: 2 });
                rect(g, x + 82 + c * 142, gy - 450 + r * 160, 86, 80, { fill: o.tv === 'snow' ? C.t1 : o.tv === 'off' ? C.t3 : C.white, w: 1.5 });
            }
        } else if (kind === 'books') {
            for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) rect(g, x + 74 + c * 54, gy - 430 + r * 110, 44, 78, { fill: (r + c) % 3 ? C.white : C.t1, w: 1.5 });
        } else if (kind === 'fish') {
            shape(g, [[x + 60, gy - 150, 1], [x + w - 60, gy - 150, 1], [x + w - 40, gy - 70, 1], [x + 40, gy - 70, 1]], { fill: C.white, w: 2 });
            for (let i = 0; i < 4; i++) disc(g, x + 120 + i * 88, gy - 112, 34, 12, { fill: C.t2, w: 1.5 });
        } else if (kind === 'toys') {
            for (let i = 0; i < 2; i++) { rect(g, x + 80 + i * 96, gy - 250, 80, 250, { fill: C.white, w: 2 }); disc(g, x + 120 + i * 96, gy - 190, 28, 28, { fill: i ? C.orange : C.magenta, w: 1.5 }); }
            for (let i = 0; i < 3; i++) disc(g, x + w - 160 + i * 34, gy - 330 + (i % 2) * 26, 20, 24, { fill: [C.magenta, C.white, C.orange][i], w: 1.5 });
        } else {
            disc(g, x + w / 2, gy - 350, 84, 84, { fill: C.white, w: 2.5 });
            const a = o.clock ?? 0.9;
            stroke(g, [[x + w / 2, gy - 350], [x + w / 2 + Math.sin(a) * 64, gy - 350 - Math.cos(a) * 64]], { w: 3 });
            stroke(g, [[x + w / 2, gy - 350], [x + w / 2 + Math.sin(a / 12 + 2) * 40, gy - 350 - Math.cos(a / 12 + 2) * 40]], { w: 4 });
        }
    }
    /**
     * The avenue from the side: its shop fronts in a row. scroll: how far along it the camera is
     * (units; the row repeats every Place.PERIOD).
     * A figure standing on the pavement there has h = 64 (1.7 m is 430 units; a doorway is 590 tall).
     * o: gy (the foot of the fronts, default 900), h (their height, 800), shut, night (0…1),
     *    tv ('on' | 'snow' | 'off': the electrical shop's sets), clock (its hands' angle),
     *    each(shop, x, gy) (called for every shop drawn, to dress it; shop.kind names it)
     * → the shops drawn: [{ kind, name, x, w }]
     */
    function street(g, scroll, o = {}) {
        const gy = o.gy ?? 900, h = o.h ?? 800, top = gy - h, night = o.night ?? 0, out = [];
        rect(g, -60, -60, W + 120, top + 60, { fill: C.t1, line: false });
        const lamps = [];
        for (let x = -((((scroll * 1) % 380) + 380) % 380) - 380; x < W + 380; x += 380) {
            stroke(g, [[x, -60], [x, top - 70]], { w: 2 });
            lamps.push(x);
        }
        let x = -(((scroll % PERIOD) + PERIOD) % PERIOD) - PERIOD;
        for (let n = 0; x < W + 60; n++) {
            const shop = SHOPS[n % SHOPS.length];
            if (x + shop.w > -60) out.push({ ...shop, x });
            x += shop.w;
        }
        for (const s of out) {
            rect(g, s.x, top, s.w, h, { fill: C.white, w: 2.5 });
            rect(g, s.x + 50, top + 210, s.w - 100, h - 210, { fill: o.shut ? C.t1 : C.t3, w: 2.5 });
            if (o.shut) for (let y = top + 250; y < gy - 10; y += 34) stroke(g, [[s.x + 50, y], [s.x + s.w - 50, y]], { w: 1.5, line: C.t2 });
            else wares(g, s.kind, s.x, s.w, gy, o);
            shape(g, [[s.x + 24, top + 132, 1], [s.x + s.w - 24, top + 132, 1], [s.x + s.w - 6, top + 196, 1], [s.x + 6, top + 196, 1]], { fill: C.t2, w: 2.5 });
        }
        rect(g, -60, gy, W + 120, H - gy + 60, { fill: C.t1, w: 2.5 });
        for (let tx = -((((scroll % 190) + 190) % 190)); tx < W + 200; tx += 190) stroke(g, [[tx, gy], [tx - 50, H + 20]], { w: 1.5, line: C.t2 });
        wash(g, C.night, 0.6 * night);
        for (const s of out) {
            const on = night > 0.3;
            if (on) glow(g, s.x + s.w / 2, top + 76, s.w * 0.5, 90, C[s.col], 0.25);
            rect(g, s.x + 14, top + 24, s.w - 28, 100, { fill: on ? C[s.col] : C.t1, w: 2.5 });
            text(g, s.name, s.x + s.w / 2, top + 76, 62, { font: 'jp' });
            o.each?.(s, s.x, gy);
        }
        for (const lx of lamps) {
            if (night > 0.3) glow(g, lx, top - 50, 90, 90, C.white, 0.3);
            disc(g, lx, top - 50, 24, 24, { fill: night > 0.3 ? C.white : C.t2, w: 2 });
        }
        return out;
    }

    // --- the convenience store's front ---------------------------------------------------------
    /**
     * x, y: the middle of its doorstep, on the ground; s: scale (1: the front is 1200 wide, 560 high,
     * its doorway 300 by 400). o: open (0…1: the sliding doors), glow (0…1: lit from inside, at night)
     */
    function store(g, x, y, s = 1, o = {}) {
        const X = (a) => x + a * s, Y = (b) => y - b * s, R = (a, b, w, h, st) => rect(g, X(a), Y(b + h), w * s, h * s, st);
        const lit = o.glow ?? 0, inside = lit > 0.3 ? C.white : C.t2, open = ease(o.open ?? 0);
        if (lit) { g.save(); g.globalAlpha = 0.3 * lit; shape(g, [[X(-600), Y(0), 1], [X(600), Y(0), 1], [X(820), Y(-230), 1], [X(-820), Y(-230), 1]], { fill: C.white, line: false }); g.restore(); }
        R(-600, 0, 1200, 560, { fill: C.t1 });
        R(-600, 430, 1200, 130, { fill: C.white });
        R(-600, 446, 1200, 20, { fill: C.green, line: false });
        R(-600, 524, 1200, 20, { fill: C.orange, line: false });
        text(g, 'ほしぞらマート', X(0), Y(494), 50 * s, { font: 'jp' });
        for (const a of [-570, 180]) {
            R(a, 30, 390, 380, { fill: inside });
            for (let r = 0; r < 3; r++) {
                stroke(g, [[X(a + 20), Y(130 + r * 90)], [X(a + 370), Y(130 + r * 90)]], { w: 1.5, line: C.t2 });
                for (let c = 0; c < 9; c++) R(a + 28 + c * 38, 132 + r * 90, 28, 44 + ((c * 7 + r * 3) % 3) * 8, { fill: (c + r) % 4 ? C.t1 : C.t2, w: 1 });
            }
            R(a, 30, 390, 76, { fill: C.t1, w: 2 });
        }
        R(-150, 0, 300, 400, { fill: inside });
        g.save();
        g.globalAlpha = 0.55;
        for (const k of [-1, 1]) R(k > 0 ? open * 140 : -150 - open * 140, 0, 150, 400, { fill: C.white, w: 2.5 });
        g.restore();
        for (const k of [-1, 1]) R(k > 0 ? open * 140 : -150 - open * 140, 0, 150, 400, { w: 2.5 });
        shape(g, [[X(-130), Y(-8), 1], [X(130), Y(-8), 1], [X(160), Y(-52), 1], [X(-160), Y(-52), 1]], { fill: C.t2, w: 2 });
    }

    // --- the town's pieces ---------------------------------------------------------------------
    /** A strip of roofs standing on y: houses, flat blocks with water tanks and aerials. o: seed, s, fill, line, lit (how many windows are on, 0…1), x0, x1 */
    function skyline(g, y, o = {}) {
        const r = Motion.rng(o.seed ?? 7), s = o.s ?? 1, fill = o.fill ?? C.t2;
        for (let x = o.x0 ?? -40; x < (o.x1 ?? W + 40);) {
            const w = (70 + r() * 120) * s, h = (50 + r() * 130) * s, kind = r(), wn = [r(), r(), r()];
            if (kind < 0.42) shape(g, [[x, y, 1], [x, y - h * 0.62, 1], [x + w / 2, y - h, 1], [x + w, y - h * 0.62, 1], [x + w, y, 1]], { fill, w: 2, line: o.line });
            else {
                rect(g, x, y - h, w, h, { fill, w: 2, line: o.line });
                if (kind > 0.68) {
                    const tx = x + w * 0.25, tw = 34 * s;
                    for (const lx of [tx, tx + tw]) stroke(g, [[lx, y - h], [lx, y - h - 14 * s]], { w: 2, line: o.line });
                    rect(g, tx - 4 * s, y - h - 44 * s, tw + 8 * s, 30 * s, { fill: C.t1, w: 2, line: o.line });
                } else {
                    stroke(g, [[x + w * 0.7, y - h], [x + w * 0.7, y - h - 40 * s]], { w: 1.5, line: o.line });
                    stroke(g, [[x + w * 0.7 - 12 * s, y - h - 30 * s], [x + w * 0.7 + 12 * s, y - h - 30 * s]], { w: 1.5, line: o.line });
                }
            }
            wn.forEach((v, k) => { if (v < (o.lit ?? 0)) rect(g, x + w * (0.18 + 0.27 * k), y - h * 0.48, 13 * s, 15 * s, { fill: C.tawny, line: false }); });
            x += w - 4 * s;
        }
    }
    /** Power lines: poles standing on y every `gap`, three wires sagging between them. o: s, gap, h, scroll */
    function poles(g, y, o = {}) {
        const s = o.s ?? 1, gap = (o.gap ?? 340) * s, h = (o.h ?? 300) * s, off = -((((o.scroll ?? 0) % gap) + gap) % gap);
        for (let x = off - gap; x < W + gap; x += gap) {
            for (const [k, dx] of [[0.94, -32], [0.94, 32], [0.8, 0]]) stroke(g, [[x + dx * s, y - h * k], [x + gap / 2 + dx * s, y - h * k + 30 * s], [x + gap + dx * s, y - h * k]], { w: 1.5 });
            stroke(g, [[x, y], [x, y - h]], { w: 4 * s + 1.5 });
            for (const k of [0.94, 0.8]) stroke(g, [[x - 36 * s, y - h * k], [x + 36 * s, y - h * k]], { w: 3 * s + 1 });
            rect(g, x + 6 * s, y - h * 0.72, 20 * s, 30 * s, { fill: C.t2, w: 1.5 });
        }
    }
    /** The railway's truss bridge from x0 to x1, its deck at y. o: s, water (the y its piers stand in) */
    function bridge(g, x0, x1, y, o = {}) {
        const s = o.s ?? 1, hh = 92 * s, bay = 92 * s;
        for (let x = x0 + bay * 2; x < x1; x += bay * 4) rect(g, x - 15 * s, y, 30 * s, (o.water ?? y + 120 * s) - y, { fill: C.t2, w: 2 });
        for (let x = x0, i = 0; x < x1 - 1; x += bay, i++) {
            stroke(g, [[x, y - 8 * s], [x, y - hh]], { w: 2 });
            stroke(g, i % 2 ? [[x, y - hh], [x + bay, y - 8 * s]] : [[x, y - 8 * s], [x + bay, y - hh]], { w: 2.5 });
        }
        stroke(g, [[x0, y - hh], [x1, y - hh]], { w: 3 * s + 2 });
        rect(g, x0, y - 8 * s, x1 - x0, 16 * s, { fill: C.t3, w: 2 });
    }
    /** A commuter train from the side. x: its nose; y: the rail; o: s, dir (±1, the way it runs), cars, lit (its windows are on) */
    function train(g, x, y, o = {}) {
        const s = o.s ?? 1, dir = o.dir ?? 1, n = o.cars ?? 4, L = 330 * s, hh = 84 * s;
        for (let i = 0; i < n; i++) {
            const x0 = x - dir * i * (L + 8 * s), xa = dir > 0 ? x0 - L : x0;
            rect(g, xa, y - hh - 10 * s, L, hh, { fill: C.t1, w: 2.5 });
            rect(g, xa, y - hh * 0.42 - 10 * s, L, 9 * s, { fill: C.t2, line: false });
            for (let k = 0; k < 6; k++) rect(g, xa + (20 + k * 50) * s, y - hh * 0.92 - 10 * s, 38 * s, 32 * s, { fill: o.lit ? C.tawny : C.t3, w: 1.5 });
            for (const wx of [0.18, 0.82]) disc(g, xa + L * wx, y - 6 * s, 9 * s, 9 * s, { fill: C.t3, w: 1.5 });
        }
    }
    /**
     * A level crossing's gate. x, y: the foot of its post. o: s, dir (the side its arm reaches to),
     * down (0: up … 1: across), blink (the lamp that is on: 0 | 1; anything else: none)
     */
    function crossing(g, x, y, o = {}) {
        const s = o.s ?? 1, dir = o.dir ?? 1, a = lerp(-1.35, 0, ease(o.down ?? 0)), top = y - 340 * s;
        const piv = [x, y - 112 * s], at = (k) => [piv[0] + dir * Math.cos(a) * 560 * s * k, piv[1] + Math.sin(a) * 560 * s * k];
        stroke(g, [at(-0.08), at(1)], { w: 16 * s + 3 });
        for (let k = 0; k < 8; k++) stroke(g, [at(k / 8 + 0.01), at((k + 1) / 8 - 0.01)], { w: 13 * s, line: k % 2 ? C.pencil : C.tawny });
        stroke(g, [[x, y], [x, top]], { w: 9 * s + 2 });
        for (const k of [-1, 1]) {
            stroke(g, [[x - 66 * s, top + 44 * s - k * 30 * s], [x + 66 * s, top + 44 * s + k * 30 * s]], { w: 15 * s + 3 });
            stroke(g, [[x - 62 * s, top + 44 * s - k * 28 * s], [x + 62 * s, top + 44 * s + k * 28 * s]], { w: 11 * s, line: C.white });
        }
        [-1, 1].forEach((k, i) => {
            const on = o.blink === i;
            if (on) glow(g, x + k * 36 * s, top + 118 * s, 60 * s, 60 * s, C.red, 0.4);
            disc(g, x + k * 36 * s, top + 118 * s, 21 * s, 21 * s, { fill: on ? C.red : C.t3, w: 2 });
        });
    }
    /** A drinks machine. x, y: the middle of its foot. o: s, glow (0…1: lit, at night) */
    function vending(g, x, y, o = {}) {
        const s = o.s ?? 1, w = 210 * s, h = 400 * s, x0 = x - w / 2;
        if (o.glow) glow(g, x, y - h * 0.5, w * 0.95, h * 0.68, C.white, 0.3 * o.glow);
        rect(g, x0, y - h, w, h, { fill: C.white });
        rect(g, x0 + 16 * s, y - h + 20 * s, w - 32 * s, h * 0.52, { fill: o.glow ? C.white : C.t1, w: 2 });
        for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) rect(g, x0 + (26 + c * 33) * s, y - h + (34 + r * 64) * s, 22 * s, 46 * s, { fill: [C.orange, C.t2, C.tawny, C.t3, C.magenta][(r * 2 + c) % 5], w: 1.5 });
        rect(g, x0 + 30 * s, y - 92 * s, w - 60 * s, 48 * s, { fill: C.t3, w: 2 });
        rect(g, x0 + w - 44 * s, y - h * 0.4, 18 * s, 34 * s, { fill: C.t2, w: 1.5 });
    }
    /** The baseball ground by the river, seen from its edge. o: hy (the horizon, default 600), lit (its light towers are on) */
    function ground(g, o = {}) {
        const hy = o.hy ?? 600;
        rect(g, -60, hy, W + 120, H - hy + 60, { fill: C.t1, w: 2.5 });
        shape(g, [[-60, hy, 1], [W + 60, hy, 1], [W + 60, hy - 44, 1], [-60, hy - 52, 1]], { fill: C.t2, w: 2 });
        const home = [230, 1010];
        stroke(g, [home, [W + 60, hy + 70]], { w: 4, line: C.white });
        stroke(g, [home, [560, hy + 12]], { w: 4, line: C.white });
        disc(g, 800, hy + 150, 96, 22, { fill: C.white, w: 2 });
        for (const [bx, by] of [[1210, hy + 120], [800, hy + 50], [470, hy + 150]]) rect(g, bx - 16, by - 5, 32, 10, { fill: C.white, w: 1.5 });
        // the backstop's net behind home plate
        for (let i = 0; i <= 4; i++) stroke(g, [[20 + i * 44, 1010 - i * 60], [20 + i * 44, 1010 - i * 60 - 400]], { w: 4 });
        for (let k = 0; k <= 8; k++) stroke(g, [[20, 1010 - k * 50], [196, 770 - k * 50]], { w: 1.2, line: C.t2 });
        for (const tx of [1040, 1340]) {
            stroke(g, [[tx, hy - 40], [tx, hy - 420]], { w: 5 });
            if (o.lit) glow(g, tx, hy - 440, 120, 80, C.white, 0.35);
            rect(g, tx - 46, hy - 462, 92, 46, { fill: o.lit ? C.white : C.t2, w: 2 });
        }
    }

    // --- the sky's and the run's effects -------------------------------------------------------
    /** Curtains of aurora across the sky, moving. o: y (where they hang to, default 400), h (their height, 430), a (0…1), n (curtains), x0, x1 */
    function aurora(g, t, o = {}) {
        const a = o.a ?? 1, n = o.n ?? 3;
        if (a <= 0) return;
        g.save();
        for (let c = n - 1; c >= 0; c--) {
            const y0 = (o.y ?? 400) - c * 70, hh = (o.h ?? 430) * (1 - c * 0.18), f = 0.004 + c * 0.0013, ph = c * 2.1 + t * (0.25 + c * 0.07);
            for (let x = o.x0 ?? -20; x < (o.x1 ?? W + 20); x += 16) {
                const foot = y0 + 60 * Math.sin(x * f + ph) + 26 * Math.sin(x * f * 2.7 - ph * 1.3), ray = hh * (0.55 + 0.45 * Math.sin(x * 0.021 + c * 5 + t * 0.6) ** 2);
                g.globalAlpha = a * (0.4 - c * 0.08);
                g.fillStyle = C.green;
                g.fillRect(x, foot - ray * 0.58, 16.5, ray * 0.58);
                g.globalAlpha = a * (0.3 - c * 0.06);
                g.fillStyle = C.magenta;
                g.fillRect(x, foot - ray, 16.5, ray * 0.45);
            }
        }
        g.restore();
    }
    /** The cloud's beam: a column of light from (x, y0) down to the ground at y1, motes rising in it. o: w0, w1 (its width at the top and at the foot), a (0…1), motes */
    function beam(g, t, x, y0, y1, o = {}) {
        const a = o.a ?? 1, w0 = o.w0 ?? 90, w1 = o.w1 ?? 260;
        if (a <= 0) return;
        g.save();
        g.globalAlpha = 0.36 * a;
        shape(g, [[x - w0 / 2, y0, 1], [x + w0 / 2, y0, 1], [x + w1 / 2, y1, 1], [x - w1 / 2, y1, 1]], { fill: C.green, line: false });
        g.globalAlpha = 0.5 * a;
        shape(g, [[x - w0 / 5, y0, 1], [x + w0 / 5, y0, 1], [x + w1 / 4, y1, 1], [x - w1 / 4, y1, 1]], { fill: C.white, line: false });
        g.globalAlpha = 0.6 * a;
        disc(g, x, y1, w1 / 2, w1 / 9, { fill: C.white, line: false });
        g.globalAlpha = 0.9 * a;
        const r = Motion.rng(91), tt = Song.twos(t);
        for (let i = 0; i < (o.motes ?? 26); i++) {
            const u = (r() + tt * (0.1 + r() * 0.2)) % 1, sx = r() - 0.5, rr = 4 + r() * 5;
            disc(g, x + sx * lerp(w1, w0, u) * 0.8, lerp(y1, y0, u), rr, rr, { fill: C.white, line: false });
        }
        g.restore();
    }
    /** Stars: n of them over the sky down to y1. o: seed, a, y1 (default 600), t (they twinkle) */
    function stars(g, n = 60, o = {}) {
        const r = Motion.rng(o.seed ?? 5);
        g.save();
        g.globalAlpha = o.a ?? 1;
        for (let i = 0; i < n; i++) {
            const x = r() * W, y = r() * (o.y1 ?? 600), s = 2 + r() * 3.5, f = 2 + r() * 3, tw = o.t == null ? 1 : 0.6 + 0.4 * Math.sin(o.t * f + i);
            disc(g, x, y, s * tw, s * tw, { fill: C.white, line: false });
        }
        g.restore();
    }
    /** Speed lines across the frame, a new set on every drawing (twos). o: n, y0, y1, line, seed */
    function speed(g, t, o = {}) {
        const r = Motion.rng(Math.floor(t * 12 + 1e-6) * 7 + 3 + (o.seed ?? 0));
        for (let i = 0; i < (o.n ?? 16); i++) {
            const y = lerp(o.y0 ?? 0, o.y1 ?? H, r()), x = r() * W - 200, l = 200 + r() * 520;
            stroke(g, [[x, y], [x + l, y]], { w: 2 + r() * 4, line: o.line ?? C.t3 });
        }
    }

    // --- props ---------------------------------------------------------------------------------
    /**
     * His walkman, from the front. x, y: its middle; s: half its width. o: rot, spin (the reels'
     * angle, radians), play (0…1: the PLAY key pushed in), lead (the headphones' lead leaving it)
     */
    function walkman(g, x, y, s, o = {}) {
        g.save();
        g.translate(x, y);
        g.rotate(o.rot ?? 0);
        const w = s, h = s * 1.36, c = s * 0.14;
        for (let i = 0; i < 4; i++) rect(g, -w * 0.74 + i * w * 0.4, -h - s * 0.17 * (1 - (i === 3 ? (o.play ?? 0) : 0) * 0.75), w * 0.3, s * 0.24, { fill: i === 3 ? C.orange : C.t2, w: 2 });
        if (o.lead) stroke(g, [[-w * 0.5, -h], [-w * 0.62, -h - s * 0.9], [-w * 0.2, -h - s * 2]], { line: C.orange, w: Math.max(3, s * 0.07) });
        shape(g, [[-w, -h + c], [-w + c, -h], [w - c, -h], [w, -h + c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c]], { fill: C.t1 });
        rect(g, -w * 0.8, -h * 0.66, w * 1.6, h * 0.84, { fill: C.t3, w: 2 });
        for (const k of [-1, 1]) {
            const cx = k * w * 0.4, cy = -h * 0.24, rr = w * 0.25;
            disc(g, cx, cy, rr, rr, { fill: C.white, w: 2 });
            for (let j = 0; j < 3; j++) {
                const a = (o.spin ?? 0) + j * 2.094;
                stroke(g, [[cx + Math.cos(a) * rr * 0.3, cy + Math.sin(a) * rr * 0.3], [cx + Math.cos(a) * rr * 0.9, cy + Math.sin(a) * rr * 0.9]], { w: Math.max(2, s * 0.03) });
            }
        }
        rect(g, -w * 0.8, h * 0.34, w * 1.6, h * 0.36, { fill: C.white, w: 2 });
        if (s > 40) text(g, 'STEREO', 0, h * 0.52, s * 0.26, { font: 'mono', fill: C.t3 });
        g.restore();
    }
    /** A cat sitting, from the side. x, y: where it sits; s: its height. o: dir (the way it faces), look ('ahead' | 'up'), fill, tail (−1…1) */
    function cat(g, x, y, s, o = {}) {
        const d = o.dir ?? 1, fill = o.fill ?? C.t3, tl = o.tail ?? 0, P = (a, b, c) => [x + a * s * d, y - b * s, c];
        stroke(g, [P(-0.28, 0.05), P(-0.6, 0.06), P(-0.74, 0.26 + 0.1 * tl), P(-0.62, 0.48 + 0.14 * tl)], { w: s * 0.1, line: C.pencil });
        stroke(g, [P(-0.28, 0.05), P(-0.6, 0.06), P(-0.74, 0.26 + 0.1 * tl), P(-0.62, 0.48 + 0.14 * tl)], { w: s * 0.06, line: fill });
        shape(g, [P(-0.34, 0, 1), P(-0.42, 0.3), P(-0.22, 0.6), P(0.06, 0.66), P(0.2, 0.4), P(0.22, 0, 1)], { fill, w: 2 });
        const up = o.look === 'up', hc = up ? [0.08, 0.84] : [0.16, 0.76], rot = up ? 0.7 : 0, cr = Math.cos(rot), sr = Math.sin(rot);
        const M = (a, b, c) => P(hc[0] + a * cr - b * sr, hc[1] + a * sr + b * cr, c);
        shape(g, [M(-0.2, 0.02), M(-0.15, 0.17), M(-0.16, 0.36, 1), M(-0.04, 0.22), M(0.06, 0.21), M(0.14, 0.34, 1), M(0.18, 0.14), M(0.26, 0.0), M(0.16, -0.14), M(-0.08, -0.17)], { fill, w: 2 });
        disc(g, ...M(0.1, 0.03).slice(0, 2), s * 0.045, s * 0.045, { fill: C.tawny, w: 1.5 });
    }
    /** The video shop's paper bag. x, y: the top of its handles (hang it from a hand); s: its width */
    function bag(g, x, y, s, o = {}) {
        const sw = (o.sway ?? 0) * s * 0.3;
        stroke(g, [[x - s * 0.22 + sw * 0.3, y + s * 0.34], [x - s * 0.1, y], [x + s * 0.1, y], [x + s * 0.22 + sw * 0.3, y + s * 0.34]], { w: 2.5 });
        shape(g, [[x - s / 2 + sw * 0.3, y + s * 0.34, 1], [x + s / 2 + sw * 0.3, y + s * 0.34, 1], [x + s * 0.46 + sw, y + s * 1.5, 1], [x - s * 0.46 + sw, y + s * 1.5, 1]], { fill: C.white, w: 2.5 });
        text(g, 'ビデオ', x + sw * 0.7, y + s * 0.95, s * 0.24, { font: 'jp', fill: C.magenta });
    }

    return { AV, SHOPS, PERIOD, avenue, avenueAt, street, store, skyline, poles, bridge, train, crossing, vending, ground, aurora, beam, stars, speed, walkman, cat, bag };
})();
