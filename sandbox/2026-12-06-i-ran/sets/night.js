// i-ran · the four new places of the solo (bars 117–131), painted as 1990s anime backgrounds:
// the last train, the crane game, the photo booth and the rooftop. Global: Night. Needs CelPaint,
// CelFilm, Song and sets/sky.js (Sky); the rooftop's town is sets/town.js's painting (Town, with
// sets/crossing.js for its night grade): its painter is lent one more camera (VIEWS.roof.town).
//
// The manner is the video shop's and the crossing's: opaque paint that drifts, edges ruled by
// hand, many small things each its own painting, nothing grey and nothing black; the cels that
// move (the claw and the gull it catches, the strip) are cels, with the ink line. Every ad,
// maker, name and plush is our own. Colours are written as they land before the film's finish
// (CelFilm.post with look 'print' ages them, as for every set of the film).
//
// ====================================================================== 1. THE LAST TRAIN
// A local commuter car of the 1980s–90s with long bench seats (a 103/205-series kind of car:
// body 19.5 × 2.8 m, four double doors 1.3 m wide a side, seat places 0.45 m wide, the pipe
// luggage rack about 1.9 m up as published for the 205; the rest is the usual long-seat car's
// fittings: seat 0.44 high and 0.46 deep, back to 0.82, windows from 0.80 to 1.72 in pairs of
// sashes side by side, a heater under the seat, ad frames over the windows, straps on a rail).
// THE PLAN (car metres: x along the car, positive to the screen's right; y up from the floor;
// z across, 0 the centreline, positive to the far wall, whose inner face is at z = 1.3):
//   the seat bay x −1.575…1.575 (seven places): the cushion top 0.44 from z 1.22 to its front
//     roll at 0.76, the back up the wall to 0.82; the heater's louvred panel under it (0.10…
//     0.34); an end panel at each end (x ±1.62, to 1.02 high) with its grab pole to the rack;
//     past them the doors' pockets and the doors (x ±1.72…±3.02)
//   two windows x −1.47…−0.15 and 0.15…1.47, y 0.80…1.72, each two sashes side by side in an
//     aluminium frame, the glass at z = 1.34; a roller blind boxed at the head; stickers
//   the rack at y 1.80 from the wall to z 0.97 (five pipes on cast brackets), the ad frames on
//     the wall over it (y 1.90…2.18, five 0.52 × 0.28 ads of our own), the cove to the ceiling
//     (2.28) and a row of bare tubes along z = 1.0; the strap rail at z 0.60, y 1.98 (straps to
//     1.68; on the near side too, mirrored)
//   the car in the town (sets/town.js's plan): on the red truss bridge, going to the town's −x
//     (inland, the left bank) along z = 150; our window looks upstream (town −z); its floor at
//     town y 13.15. A car point (x, y, z) is the town's (trainX(t) − x, y + 13.15, 150 − z).
//     Outside: the truss's posts and diagonals 1.3 m from the window (x −23 + 4.6 k), its
//     walkway lamps every second post at the floor's height (they light the ceiling and the
//     cast as they pass: the sweeps), the river upstream to its bend, both levees with the
//     left crest's lamps, the houses behind them (town.js's own plots, built by the same
//     rule), the baseball ground's lamp on the plain at the bend, the hills, the night sky
//     (Sky.night) with a faint aurora band in the top of the window (o.sky replaces the sky)
//   the cast: Akane kneels on the cushion at x −0.62 facing the glass, her hands on it; Riku
//     sits at x 0.28 turned to her (marks, car metres)
// VIEWS: 'train' (the bay from the opposite seat, eye 1.18 high at z −0.92: the whole bay, both
//   windows, the rack, the ads, the tube row at the top, the heater and the doors at the
//   edges), 'window' (her window, closer: eye at x −0.5, a longer lens). Both cameras are
//   level (verticals stay vertical); the car rolls a little (Night.sway): the interior is fixed
//   to the camera, the world outside rolls and the straps swing.
// ====================================================================== (2–4: see below)
const Night = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone, css, h1 } = P, C = P.C;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const B = (n, k = 0) => Song.B(n, k);
    const twos = (t, at = 0) => Song.twos(t, at);
    const tgt = (hex) => C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'print') : hex);
    const FULL = { x: 0, y: 0, w: W, h: H };

    // ------------------------------------------------------------------ small tools
    const flat = (g, pts, col, a = 1) => { if (pts.length < 3) return; P.path(g, pts); g.fillStyle = css(col, a); g.fill(); };
    const quad = (tl, tr, br, bl) => (u, v) => { const ax = lerp(tl[0], tr[0], u), ay = lerp(tl[1], tr[1], u), bx = lerp(bl[0], br[0], u), by = lerp(bl[1], br[1], u); return [lerp(ax, bx, v), lerp(ay, by, v)]; };
    const qr = (q, u0, v0, u1, v1) => [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
    // a polygon cut to the frame's neighbourhood (a corner behind a camera lands far away)
    function boxed(pts, m = 300) {
        let out = pts;
        for (const [ax, k, sg] of [[0, -m, 1], [0, W + m, -1], [1, -m, 1], [1, H + m, -1]]) {
            const inp = out, n = inp.length;
            out = [];
            for (let i = 0; i < n; i++) {
                const a = inp[i], b = inp[(i + 1) % n], ia = (a[ax] - k) * sg >= 0, ib = (b[ax] - k) * sg >= 0;
                if (ia) out.push(a);
                if (ia !== ib) { const u = (k - a[ax]) / (b[ax] - a[ax]); out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); }
            }
            if (out.length < 3) return [];
        }
        return out;
    }
    const shade = (g, pts, col, a = 0.3, blur = 6, o) => { const p = boxed(pts); if (p.length >= 3) P.shadow(g, p, col, a, blur, o); };
    const clipSeg = (a, b, m = 300) => {
        let t0 = 0, t1 = 1;
        const dx = b[0] - a[0], dy = b[1] - a[1];
        for (const [p, q] of [[-dx, a[0] + m], [dx, W + m - a[0]], [-dy, a[1] + m], [dy, H + m - a[1]]]) {
            if (Math.abs(p) < 1e-9) { if (q < 0) return null; continue; }
            const r = q / p;
            if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
        }
        return [[a[0] + dx * t0, a[1] + dy * t0], [a[0] + dx * t1, a[1] + dy * t1]];
    };
    // a camera's toolkit: polygons and lines from metres, painted
    function kit(g, c) {
        const pt = (p) => c.pt(p);
        const poly = (pts3) => boxed(c.poly(pts3));
        const fill = (pts3, col, a = 1) => flat(g, poly(pts3), col, a);
        const paint = (pts3, col, o = {}) => { const p = poly(pts3); if (p.length >= 3) P.area(g, p, col, o); return p; };
        const grade = (pts3, a3, b3, cols, o = {}) => { const p = poly(pts3); if (p.length >= 3) P.grade(g, p, pt(a3), pt(b3), cols, o); return p; };
        const line = (a3, b3, col, w, o = {}) => { let s = c.seg(a3, b3); if (s) s = clipSeg(s[0], s[1]); if (s) P.rule(g, s[0], s[1], col, w, o); };
        const sc = (p) => c.scaleAt(p);
        return { pt, poly, fill, paint, grade, line, sc };
    }
    // a box's face as a quad map (u along U, v along V, from o), in metres
    const faceQ = (c, o, U, V) => (u, v) => c.pt([o[0] + U[0] * u + V[0] * v, o[1] + U[1] * u + V[1] * v, o[2] + U[2] * u + V[2] * v]);

    // ------------------------------------------------------------------ lettering
    // CelPaint letters katakana, a few kanji and digits; what these places need besides is here,
    // in the same 100 × 100 cell, and write() sends each character to whichever has it.
    const LOCAL = {
        '.': '46,84 54,84 54,92 46,92 46,84', '・': '44,44 56,44 56,56 44,56 44,44', "'": '52,8 46,30', '/': '72,8 28,92', '-': '24,52 76,52', '!': '50,10 50,66|50,82 50,90',
        '★': '50,6 61,38 95,38 67,58 78,92 50,71 22,92 33,58 5,38 39,38 50,6', '♥': '50,90 14,52 12,30 26,14 42,16 50,30 58,16 74,14 88,30 86,52 50,90',
        '→': '10,50 88,50|64,26 88,50 64,74', '↓': '50,8 50,90|26,66 50,90 74,66', '¥': '22,10 50,50 78,10|50,50 50,92|26,56 74,56|26,72 74,72',
        A: '12,90 50,10 88,90|26,62 74,62', B: '24,90 24,10 60,10 74,22 72,40 56,50 24,50|56,50 76,62 76,80 62,90 24,90', C: '78,24 62,12 38,12 22,30 20,60 34,86 58,92 78,80',
        D: '24,10 24,90 56,90 76,72 78,30 58,10 24,10', E: '74,12 28,12 28,90 76,90|28,50 66,50', F: '74,12 28,12 28,90|28,50 64,50', G: '78,24 62,12 38,12 22,30 20,60 34,86 58,92 78,80 78,56 56,56',
        H: '24,10 24,90|76,10 76,90|24,50 76,50', I: '50,10 50,90|32,10 68,10|32,90 68,90', K: '26,10 26,90|76,10 28,58|44,46 78,90', L: '28,10 28,90 76,90', M: '14,90 18,10 50,64 82,10 86,90',
        N: '24,90 24,12 76,90 76,12', O: '50,10 74,22 82,50 74,78 50,90 26,78 18,50 26,22 50,10', P: '26,90 26,10 62,10 76,24 74,42 60,52 26,52', R: '26,90 26,10 62,10 76,24 74,42 60,52 26,52|52,52 78,90',
        S: '74,24 60,12 38,12 26,26 32,44 52,52 70,62 74,78 60,90 38,90 24,78', T: '14,12 86,12|50,12 50,90', U: '24,10 24,66 36,86 50,90 64,86 76,66 76,10', V: '14,10 50,90 86,10',
        W: '10,12 30,90 50,40 70,90 90,12', Y: '16,10 50,50 84,10|50,50 50,90', X: '18,10 82,90|82,10 18,90', Z: '20,12 80,12 20,90 80,90',
    };
    const lglyph = {};
    const localStrokes = (ch) => lglyph[ch] || (lglyph[ch] = LOCAL[ch].split('|').map((s) => s.split(' ').map((q) => q.split(',').map((v) => Number(v) / 100))));
    // one line of text in a cell (o: top-left, u: one cell right, v: one cell down), any mix of
    // CelPaint's glyphs and ours; o: { col, w, alpha, gap, seed, vertical }
    function write(g, text, cell, o = {}) {
        const chars = [...text], w = o.w ?? 2, gap = o.gap ?? 0.1;
        let adv = 0;
        chars.forEach((ch, i) => {
            if (ch === ' ') { adv += 0.5; return; }
            const ox = cell.o[0] + (o.vertical ? cell.v[0] : cell.u[0]) * adv, oy = cell.o[1] + (o.vertical ? cell.v[1] : cell.u[1]) * adv;
            const cc = { o: [ox, oy], u: cell.u, v: cell.v };
            if (LOCAL[ch]) {
                g.save();
                g.lineCap = 'round';
                g.lineJoin = 'round';
                g.strokeStyle = css(o.col ?? '#2a2a30', o.alpha ?? 1);
                localStrokes(ch).forEach((pts, j) => {
                    g.lineWidth = w * (0.88 + 0.24 * h1(P.seedOf(o.seed ?? text), i * 31 + j));
                    g.beginPath();
                    pts.forEach(([x, y], k) => { const X = cc.o[0] + cc.u[0] * x + cc.v[0] * y, Y = cc.o[1] + cc.u[1] * x + cc.v[1] * y; if (k === 0) g.moveTo(X, Y); else g.lineTo(X, Y); });
                    if (ch === '★' || ch === '♥' || ch === '.' || ch === '・') { g.closePath(); g.fillStyle = css(o.col ?? '#2a2a30', o.alpha ?? 1); g.fill(); }
                    g.stroke();
                });
                g.restore();
            } else P.letter(g, ch, cc, { col: o.col, w, alpha: o.alpha, seed: (o.seed ?? text) + i });
            adv += 1 + gap;
        });
        return adv;
    }
    // a line of text fitted inside a quad q (0…1 each way) between u0…u1 and v0…v1, centred
    function fitText(g, q, text, u0, v0, u1, v1, col, o = {}) {
        const n = [...text].reduce((s, ch) => s + (ch === ' ' ? 0.5 : 1 + (o.gap ?? 0.1)), 0) - (o.gap ?? 0.1);
        const a = q(u0, v0), b = q(u1, v0), d = q(u0, v1), wq = Math.hypot(b[0] - a[0], b[1] - a[1]), hq = Math.hypot(d[0] - a[0], d[1] - a[1]);
        const cw = Math.min(wq / n, hq * (o.aspect ?? 1));
        const ux = (b[0] - a[0]) / wq, uy = (b[1] - a[1]) / wq, vx = (d[0] - a[0]) / hq, vy = (d[1] - a[1]) / hq;
        const ox = a[0] + ux * (wq - cw * n) * (o.align === 'left' ? 0 : 0.5) + vx * (hq - cw) / 2, oy = a[1] + uy * (wq - cw * n) * (o.align === 'left' ? 0 : 0.5) + vy * (hq - cw) / 2;
        write(g, text, { o: [ox, oy], u: [ux * cw * (o.squash ?? 1), uy * cw * (o.squash ?? 1)], v: [vx * cw, vy * cw] }, { col, w: o.w ?? clamp(cw * 0.12, 0.6, 6), gap: o.gap, seed: o.seed, alpha: o.alpha });
        return cw;
    }

    // ================================================================== 1. THE LAST TRAIN
    const CARH = 1.3, CEIL = 2.28, FLOOR_Y = 13.15, CAR_Z = 150;
    const SEAT = { x0: -1.575, x1: 1.575, top: 0.44, front: 0.76, back: 1.22, backTop: 0.82, roll: 0.06, heat: [0.1, 0.34] };
    const WINS = [[-1.47, -0.15], [0.15, 1.47]], WY = [0.8, 1.72], GZ = 1.34;
    const RACK = { y: 1.8, z0: 0.97, z1: 1.28, brk: [-1.45, -0.48, 0.48, 1.45] };
    const ADS = [-1.25, -0.62, 0, 0.62, 1.25].map((x, i) => ({ x0: x - 0.26, x1: x + 0.26, y0: 1.9, y1: 2.18, i }));
    const STRAP = { z: 0.6, y: 1.98, grip: 1.68, xs: [-1.5, -1.25, -1.0, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5] };
    const TUBES = { z: 1.0, y: 2.25, x: [-2.5, -1.25, 0, 1.25, 2.5], len: 1.18 };
    const PANEL = { x: 1.62, top: 1.02, w: 0.045 };
    const DOOR = { x0: 1.72, x1: 3.02, top: 1.84 };
    // the bridge (town metres, sets/town.js's RAIL): posts every 4.6 m from x −23, the near
    // truss's plane 2.7 m upstream of the line; walkway lamps on every second post at the floor
    const TRUSS = { z: CAR_Z - 2.7, x0: -23, panel: 4.6, n: 10, y0: 11.4, y1: 19, lamp: { y: 13.15, z: CAR_Z - 2.95 } };
    // the run: on the bridge, inland, at 40 km/h, so that a walkway lamp goes by every two beats
    const RUN = { x0: 23.4, v: 11.25 };
    const trainX = (t, o = {}) => { const r = o.run ?? RUN, t0 = r.t0 ?? B(117); return (r.x0 ?? RUN.x0) - (r.v ?? RUN.v) * (t - t0); };
    const toTown = (p, xc) => [xc - p[0], p[1] + FLOOR_Y, CAR_Z - p[2]];
    // The sway: a slow roll on the springs and the jolts of the rail joints (every 25 m, the two
    // bogies' four axles), deterministic in t. roll in radians (positive: the far wall drops).
    function sway(t, o = {}) {
        const x = trainX(t, o), d = (RUN.x0 - x);
        const roll = 0.0045 * Math.sin(t * 2.6 + 0.4) + 0.0022 * Math.sin(t * 6.1 + 1.3);
        let bob = 0;
        for (const ax of [0, 2.1, 13.8, 15.9]) { const u = ((d + ax) % 25 + 25) % 25 / RUN.v; bob += u < 0.12 ? Math.sin(u / 0.12 * Math.PI) * 1.2 : 0; }
        return { roll, bob, x };
    }

    // ---- the palette of a lit car at night (fluorescent tubes: cool white, a touch green)
    const TR = Object.fromEntries(Object.entries({
        wall: '#e2dac6', wallLow: '#d2c9b3', wallShade: '#b9ad95', cove: '#d4cdba', ceil: '#c9c2b0', ceilShade: '#aaa391',
        lam: '#d9ddd0', lamShade: '#868b82', alu: '#cfd2cc', aluLight: '#f0f1ec', aluShade: '#9ea39d', aluDark: '#6f756f',
        moq: '#8c3442', moqLight: '#a4485a', moqShade: '#62232f', moqDeep: '#3d1820', moqWear: '#b0606a', pile: '#c27783',
        heat: '#8f8a7f', heatShade: '#5e5a54', heatDeep: '#2e2a2b', floor: '#8f9286', floorLight: '#a9aa9c', floorDark: '#62665e', step: '#b9b7ad',
        door: '#c9cbc3', doorShade: '#9fa29a', rubber: '#3a3536', ink: '#3a3236', black: '#2a2628', pole: '#d7dbd6',
        panel: '#a9b9ad', panelShade: '#83958a', strap: '#ece6d6', strapShade: '#bfb6a2', belt: '#5b6577',
        tube: '#f4fbef', blind: '#d8cfb6', blindShade: '#b3a88f', sticker: '#f2eee0', red: '#c4544c', green: '#5d9c90', blue: '#5f7fb0', yellow: '#ecd078', pink: '#e0a2a8',
        night: '#1f2440', glass: '#2b3350',
    }).map(([k, v]) => [k, C(v)]));

    // ---- the cameras (car metres)
    const TVIEWS = {
        train: { kind: 'train', eye: [0, 1.18, -0.92], f: 860, cx: 720, cy: 575, marks: { akane: [-0.62, SEAT.top, 1.02], riku: [0.28, SEAT.top, 0.98] } },
        window: { kind: 'train', eye: [-0.5, 1.25, -0.6], f: 1350, cx: 720, cy: 560, marks: { akane: [-0.62, SEAT.top, 1.02], riku: [0.28, SEAT.top, 0.98] } },
    };

    // ---- the interior painting (one sprite a view; the glass is cut out of it)
    function paintTrain(g, view) {
        const c = cam(view), K = kit(g, c), { pt, fill, paint, grade, line } = K;
        const E = c.eye, sc = (p) => c.scaleAt(p), lw = (p, m, lo = 0.6, hi = 6) => clamp(sc(p) * m, lo, hi);
        const XL = -3.4, XR = 3.4;
        // the ceiling and its cove (the light is brightest on the ceiling round the tubes; the
        // ceiling's panels meet in seams across it, a rivet line along each)
        grade([[XL, CEIL + 0.07, 0.2], [XR, CEIL + 0.07, 0.2], [XR, CEIL, 1.02], [XL, CEIL, 1.02]], [0, CEIL, 0.2], [0, CEIL, 1.02], [TR.ceilShade, TR.ceil, tone(TR.ceil, 0.02)], { seed: 'tr/ceil', dir: 0 });
        grade([[XL, CEIL, 1.02], [XR, CEIL, 1.02], [XR, 2.16, CARH - 0.02], [XL, 2.16, CARH - 0.02]], [0, CEIL, 1.02], [0, 2.16, 1.28], [TR.cove, TR.cove, TR.wallShade], { seed: 'tr/cove', dir: 0 });
        for (let x = -3.15; x <= 3.2; x += 0.9) {
            line([x, CEIL + 0.07, 0.25], [x, CEIL, 1.02], TR.ceilShade, lw([x, CEIL, 0.8], 0.006, 0.5, 2), { alpha: 0.8 });
            for (let k = 0; k < 6; k++) { const q = pt([x + 0.03, CEIL + 0.06 - k * 0.012, 0.3 + k * 0.13]); P.dab(g, q[0], q[1], 2.2, 1.6, 0, TR.ceilShade, { seed: Math.round(x * 10) * 7 + k }); }
        }
        // the tubes' channel along the cove: a shallow steel trough, darker than the ceiling, its
        // lip lit; in it the tubes (bare), their sockets and the starter's little cans
        fill([[XL, CEIL + 0.02, 0.9], [XR, CEIL + 0.02, 0.9], [XR, CEIL - 0.03, 1.1], [XL, CEIL - 0.03, 1.1]], TR.lamShade);
        fill([[XL, CEIL + 0.02, 0.9], [XR, CEIL + 0.02, 0.9], [XR, CEIL + 0.005, 0.95], [XL, CEIL + 0.005, 0.95]], tone(TR.lamShade, -0.06));
        line([XL, CEIL - 0.03, 1.1], [XR, CEIL - 0.03, 1.1], TR.lam, lw([0, CEIL, 1.1], 0.014, 0.8, 4));
        line([XL, CEIL - 0.036, 1.1], [XR, CEIL - 0.036, 1.1], TR.wallShade, lw([0, CEIL, 1.1], 0.006, 0.5, 2), { alpha: 0.8 });
        for (const x of TUBES.x) {
            const a = pt([x - TUBES.len / 2, TUBES.y, TUBES.z]), b = pt([x + TUBES.len / 2, TUBES.y, TUBES.z]), w = lw([x, TUBES.y, TUBES.z], 0.028, 2, 14);
            P.glow(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + w * 3, Math.abs(b[0] - a[0]) * 0.75, w * 9, C('#fffbe8'), 0.32, 'screen');
            P.tube(g, a, b, w, { seed: 'tt' + x, halo: '#e6f5e4' });
            for (const xx of [x - TUBES.len / 2 - 0.03, x + TUBES.len / 2 + 0.03]) { const q = pt([xx, TUBES.y + 0.005, TUBES.z]); P.dab(g, q[0], q[1], w * 1.5, w * 2.2, 0, TR.aluDark, { seed: Math.round(xx * 100) }); P.dab(g, q[0] - w * 0.2, q[1] - w * 0.4, w * 0.6, w * 0.7, 0, TR.alu, { seed: Math.round(xx * 100) + 1 }); }
        }
        // the far wall: above the rack (the ads' band), the pier strips, below the windows
        grade([[XL, 2.16, CARH], [XR, 2.16, CARH], [XR, WY[1], CARH], [XL, WY[1], CARH]], [0, 2.16, CARH], [0, WY[1], CARH], [TR.wall, TR.wallLow], { seed: 'tr/wallhi', dir: 0 });
        // the ad frames: a holder rail top and bottom, the ad in it (each its own painting)
        for (const ad of ADS) adFrame(g, c, ad);
        // the windows' surround (the reveal of the wall round each opening), the pier between them
        for (const [x0, x1] of WINS) {
            fill([[x0 - 0.05, WY[1] + 0.05, CARH], [x1 + 0.05, WY[1] + 0.05, CARH], [x1 + 0.05, WY[0] - 0.04, CARH], [x0 - 0.05, WY[0] - 0.04, CARH]], TR.wallShade);
        }
        paint([[-0.15, WY[1] + 0.02, CARH], [0.15, WY[1] + 0.02, CARH], [0.15, WY[0], CARH], [-0.15, WY[0], CARH]], TR.wall, { seed: 'tr/pier', dir: Math.PI / 2 });
        for (const xx of [[XL, WINS[0][0]], [WINS[1][1], XR]]) paint([[xx[0], WY[1] + 0.02, CARH], [xx[1], WY[1] + 0.02, CARH], [xx[1], WY[0], CARH], [xx[0], WY[0], CARH]], TR.wall, { seed: 'tr/side' + xx[0], dir: Math.PI / 2 });
        // the car's number on the pier and a little notice of our own
        {
            const q = faceQ(c, [-0.08, 1.52, CARH - 0.004], [0.16, 0, 0], [0, -0.06, 0]);
            flat(g, qr(q, 0, 0, 1, 1), TR.aluLight);
            P.rule(g, q(0, 1), q(1, 1), TR.aluShade, lw([0, 1.5, CARH], 0.004, 0.5, 2));
            fitText(g, q, 'クハ 6157', 0.06, 0.12, 0.94, 0.88, TR.ink, { seed: 'carno' });
            const n = faceQ(c, [-0.07, 1.25, CARH - 0.004], [0.14, 0, 0], [0, -0.18, 0]);
            flat(g, qr(n, 0, 0, 1, 1), TR.sticker);
            flat(g, qr(n, 0, 0, 1, 0.22), TR.green);
            fitText(g, n, 'オネガイ', 0.08, 0.03, 0.92, 0.2, TR.sticker, { seed: 'onegai' });
            fitText(g, n, 'マド ノ', 0.1, 0.3, 0.9, 0.46, TR.ink, { seed: 'm1' });
            fitText(g, n, 'アケシメ ハ', 0.06, 0.5, 0.94, 0.66, TR.ink, { seed: 'm2' });
            fitText(g, n, 'ユックリ', 0.12, 0.7, 0.88, 0.86, TR.ink, { seed: 'm3' });
            P.rule(g, n(0, 1), n(1, 1), TR.wallShade, lw([0, 1.1, CARH], 0.004, 0.5, 2), { alpha: 0.7 });
        }
        // the windows: frames and sashes (the glass itself is cut out after)
        WINS.forEach(([x0, x1], i) => windowFrame(g, c, x0, x1, i));
        // the rack: brackets from the wall, five pipes, what was left on it
        rack(g, c);
        // the strap rail and its hangers (the straps swing: fore)
        for (const s of [1, -1]) {
            const z = STRAP.z * s;
            line([XL, STRAP.y, z], [XR, STRAP.y, z], TR.pole, lw([0, STRAP.y, z], 0.026, 1.4, 9), { taper: false, wob: 0.1 });
            line([XL, STRAP.y + 0.012, z], [XR, STRAP.y + 0.012, z], TR.aluLight, lw([0, STRAP.y, z], 0.008, 0.6, 3), { taper: false, alpha: 0.8 });
            for (const x of [-1.6, 0, 1.6]) line([x, STRAP.y, z], [x, CEIL + 0.05, z], TR.aluShade, lw([x, STRAP.y, z], 0.018, 1, 6), { taper: false });
        }
        // below the windows: the wall's band, then the seat's back
        paint([[XL, WY[0], CARH], [XR, WY[0], CARH], [XR, SEAT.backTop + 0.02, CARH], [XL, SEAT.backTop + 0.02, CARH]], TR.wallLow, { seed: 'tr/wallLo', dir: 0 });
        // the doors at both ends: the pocket's edge, the leaf with its window, the step plate
        for (const s of [-1, 1]) door(g, c, s);
        seat(g, c);
        for (const s of [-1, 1]) endPanel(g, c, s);
        P.mottle(g, 'night/train/' + view, { amp: 12 });
        P.gouache(g, 1);
        // the glass: cut out (the outside is drawn under this painting every frame)
        g.save();
        g.globalCompositeOperation = 'destination-out';
        for (const q of glassOf(view)) flat(g, q, [0, 0, 0]);
        g.restore();
    }
    // the openings of the glass on screen (each sash's pane), for clipping
    const glassCache = {};
    function glassOf(view) {
        if (glassCache[view]) return glassCache[view];
        const c = cam(view), out = [];
        for (const [x0, x1] of WINS) {
            const xm = (x0 + x1) / 2;
            for (const [a, b] of [[x0 + 0.045, xm - 0.018], [xm + 0.018, x1 - 0.045]]) out.push(c.poly([[a, WY[1] - 0.05, GZ], [b, WY[1] - 0.05, GZ], [b, WY[0] + 0.06, GZ], [a, WY[0] + 0.06, GZ]]));
        }
        return (glassCache[view] = out);
    }
    function adFrame(g, c, ad) {
        const K = kit(g, c), z = CARH - 0.012, s = c.scaleAt([(ad.x0 + ad.x1) / 2, ad.y0, z]);
        const q = faceQ(c, [ad.x0, ad.y1, z], [ad.x1 - ad.x0, 0, 0], [0, ad.y0 - ad.y1, 0]);
        const lw = clamp(s * 0.006, 0.6, 3);
        // the ad's paper, printed: five designs of our own
        const D = [
            { bg: '#f3ead2', band: '#5f7fb0', ink: '#2e3550', head: 'ナツ ノ セミナー', sub: '7/21 カラ', pic: 'book' },
            { bg: '#f6d6c2', band: '#c4544c', ink: '#5a2228', head: 'サマー セール', sub: '50%', pic: 'shirt' },
            { bg: '#dce9e0', band: '#4f8f84', ink: '#21433f', head: 'カモメ オンセン', sub: 'ユ ノ マチ', pic: 'steam' },
            { bg: '#f1e5b8', band: '#d38b3c', ink: '#4a3420', head: 'カセット テープ', sub: '3 マイ 980', pic: 'tape' },
            { bg: '#efe8dc', band: '#7d6aa0', ink: '#3a3046', head: 'ヘッドホン ノ オト', sub: 'チイサク', pic: 'phones' },
        ][ad.i];
        flat(g, qr(q, 0, 0, 1, 1), C(D.bg));
        flat(g, qr(q, 0, 0, 1, 0.3), C(D.band));
        fitText(g, q, D.head, 0.05, 0.03, 0.95, 0.27, C(D.bg), { seed: 'ad' + ad.i, gap: 0.05 });
        // the picture: a few strokes each
        const pc0 = q(0.25, 0.65), sz = Math.hypot(q(1, 0)[0] - q(0, 0)[0], q(1, 0)[1] - q(0, 0)[1]) * 0.13;
        const ink = C(D.ink), band = C(D.band);
        if (D.pic === 'book') { P.dab(g, pc0[0] - sz * 0.45, pc0[1], sz * 0.9, sz * 1.2, -0.15, band); P.dab(g, pc0[0] + sz * 0.45, pc0[1], sz * 0.9, sz * 1.2, 0.15, tone(band, 0.15)); P.rule(g, [pc0[0], pc0[1] - sz * 0.6], [pc0[0], pc0[1] + sz * 0.6], ink, lw); }
        else if (D.pic === 'shirt') { flat(g, [[pc0[0] - sz, pc0[1] - sz * 0.5], [pc0[0] - sz * 0.4, pc0[1] - sz * 0.75], [pc0[0] + sz * 0.4, pc0[1] - sz * 0.75], [pc0[0] + sz, pc0[1] - sz * 0.5], [pc0[0] + sz * 0.6, pc0[1] - sz * 0.2], [pc0[0] + sz * 0.55, pc0[1] + sz * 0.75], [pc0[0] - sz * 0.55, pc0[1] + sz * 0.75], [pc0[0] - sz * 0.6, pc0[1] - sz * 0.2]], band); }
        else if (D.pic === 'steam') { P.dab(g, pc0[0], pc0[1] + sz * 0.4, sz * 1.8, sz * 0.6, 0, band); for (let k = -1; k <= 1; k++) P.stroke(g, [[pc0[0] + k * sz * 0.4, pc0[1]], [pc0[0] + k * sz * 0.4 + sz * 0.15, pc0[1] - sz * 0.4], [pc0[0] + k * sz * 0.4 - sz * 0.1, pc0[1] - sz * 0.8]], lw * 1.6, ink, { seed: 'st' + k }); }
        else if (D.pic === 'tape') { flat(g, [[pc0[0] - sz, pc0[1] - sz * 0.6], [pc0[0] + sz, pc0[1] - sz * 0.6], [pc0[0] + sz, pc0[1] + sz * 0.6], [pc0[0] - sz, pc0[1] + sz * 0.6]], ink); P.dab(g, pc0[0] - sz * 0.45, pc0[1], sz * 0.45, sz * 0.45, 0, C(D.bg)); P.dab(g, pc0[0] + sz * 0.45, pc0[1], sz * 0.45, sz * 0.45, 0, C(D.bg)); flat(g, [[pc0[0] - sz * 0.8, pc0[1] - sz * 0.5], [pc0[0] + sz * 0.8, pc0[1] - sz * 0.5], [pc0[0] + sz * 0.8, pc0[1] - sz * 0.25], [pc0[0] - sz * 0.8, pc0[1] - sz * 0.25]], band); }
        else { P.stroke(g, [[pc0[0] - sz * 0.75, pc0[1] + sz * 0.3], [pc0[0] - sz * 0.6, pc0[1] - sz * 0.55], [pc0[0], pc0[1] - sz * 0.8], [pc0[0] + sz * 0.6, pc0[1] - sz * 0.55], [pc0[0] + sz * 0.75, pc0[1] + sz * 0.3]], lw * 2, ink, { seed: 'ph' }); P.dab(g, pc0[0] - sz * 0.72, pc0[1] + sz * 0.35, sz * 0.45, sz * 0.65, 0, band); P.dab(g, pc0[0] + sz * 0.72, pc0[1] + sz * 0.35, sz * 0.45, sz * 0.65, 0, band); }
        fitText(g, q, D.sub, 0.45, 0.42, 0.95, 0.66, ink, { seed: 'sub' + ad.i });
        for (let k = 0; k < 3; k++) { const v = 0.74 + k * 0.07; P.rule(g, q(0.46, v), q(0.46 + 0.42 * (1 - k * 0.2), v), mix(ink, C(D.bg), 0.45), lw * 0.7, { alpha: 0.8 }); }
        // the holder: aluminium rails top and bottom, its lip throwing a little shadow
        flat(g, qr(q, -0.03, -0.06, 1.03, 0.02), TR.alu);
        P.rule(g, q(-0.03, -0.06), q(1.03, -0.06), TR.aluLight, lw * 1.2);
        flat(g, qr(q, -0.03, 0.97, 1.03, 1.07), TR.aluShade);
        P.rule(g, q(-0.03, 0.97), q(1.03, 0.97), TR.aluLight, lw);
        P.veil(g, qr(q, 0, 0.02, 1, 0.14), q(0, 0.02), q(0, 0.14), TR.wallShade, 0.5, 0, { op: 'multiply' });
        void K;
    }
    // One window: the opening's frame, two sashes side by side, the latches, the blind's box
    function windowFrame(g, c, x0, x1, i) {
        const K = kit(g, c), { fill, line } = K, s = c.scaleAt([(x0 + x1) / 2, 1.2, CARH]), w = (m) => clamp(s * m, 0.7, 8), xm = (x0 + x1) / 2;
        const F = (a, b, y0, y1, z, col) => fill([[a, y1, z], [b, y1, z], [b, y0, z], [a, y0, z]], col);
        // the outer frame in the wall's face (head, jambs, sill), its inside reveal going in to the glass
        F(x0 - 0.035, x1 + 0.035, WY[1], WY[1] + 0.035, CARH, TR.alu);
        F(x0 - 0.035, x1 + 0.035, WY[0] - 0.03, WY[0], CARH, TR.aluLight);
        F(x0 - 0.035, x0, WY[0] - 0.03, WY[1] + 0.035, CARH, TR.alu);
        F(x1, x1 + 0.035, WY[0] - 0.03, WY[1] + 0.035, CARH, TR.alu);
        // the reveals: head (seen from below: dark), sill (seen from above: lit), jambs
        fill([[x0, WY[1], CARH], [x1, WY[1], CARH], [x1, WY[1], GZ], [x0, WY[1], GZ]], TR.aluShade);
        fill([[x0, WY[0], CARH], [x1, WY[0], CARH], [x1, WY[0], GZ], [x0, WY[0], GZ]], TR.aluLight);
        fill([[x0, WY[1], CARH], [x0, WY[0], CARH], [x0, WY[0], GZ], [x0, WY[1], GZ]], TR.alu);
        fill([[x1, WY[1], CARH], [x1, WY[0], CARH], [x1, WY[0], GZ], [x1, WY[1], GZ]], TR.aluShade);
        // the blind's box at the head and its pull tab hanging
        F(x0, x1, WY[1] - 0.05, WY[1], CARH + 0.01, TR.blind);
        line([x0, WY[1] - 0.05, CARH + 0.01], [x1, WY[1] - 0.05, CARH + 0.01], TR.blindShade, w(0.006));
        for (const xt of [x0 + 0.33 * (x1 - x0), x0 + 0.83 * (x1 - x0)]) { F(xt - 0.02, xt + 0.02, WY[1] - 0.085, WY[1] - 0.05, CARH + 0.012, TR.blindShade); fill([[xt - 0.012, WY[1] - 0.08, CARH + 0.012], [xt + 0.012, WY[1] - 0.08, CARH + 0.012], [xt + 0.012, WY[1] - 0.06, CARH + 0.012], [xt - 0.012, WY[1] - 0.06, CARH + 0.012]], TR.aluDark); }
        // each sash: its frame (stiles, rails), its grips on the bottom rail, its seal
        for (const [a, b, k] of [[x0, xm, 0], [xm, x1, 1]]) {
            const z = GZ - 0.012;
            F(a + 0.012, a + 0.045, WY[0] + 0.03, WY[1] - 0.05, z, TR.alu);
            F(b - 0.045, b - 0.012, WY[0] + 0.03, WY[1] - 0.05, z, TR.alu);
            F(a + 0.012, b - 0.012, WY[1] - 0.075, WY[1] - 0.05, z, TR.aluShade);
            F(a + 0.012, b - 0.012, WY[0] + 0.03, WY[0] + 0.065, z, TR.aluLight);
            line([a + 0.045, WY[0] + 0.065, z], [b - 0.045, WY[0] + 0.065, z], TR.aluDark, w(0.004), { alpha: 0.7 });
            line([a + 0.045, WY[1] - 0.075, z], [b - 0.045, WY[1] - 0.075, z], TR.aluDark, w(0.004), { alpha: 0.6 });
            line([a + 0.028, WY[0] + 0.04, z], [a + 0.028, WY[1] - 0.06, z], TR.aluLight, w(0.004), { alpha: 0.8 });
            // the grips: two pressed finger tabs with their catches
            for (const u of [0.22, 0.78]) {
                const xg = lerp(a, b, u), q = c.pt([xg, WY[0] + 0.05, z - 0.006]), ss = c.scaleAt([xg, WY[0], z]);
                P.dab(g, q[0], q[1], ss * 0.05, ss * 0.022, 0, TR.aluDark, { seed: k * 10 + u * 100 });
                P.dab(g, q[0], q[1] - ss * 0.004, ss * 0.04, ss * 0.01, 0, TR.aluLight, { seed: k * 10 + u * 100 + 1 });
            }
            // a sticker on the near-side sash: «mind your fingers» (our own: a hand and a sash)
            if (k === 0 && i === 0) sashSticker(g, c, a + 0.07, WY[0] + 0.1, z - 0.002);
        }
        // the meeting stiles: the two sashes overlap at the middle (a doubled post)
        F(xm - 0.02, xm + 0.02, WY[0] + 0.03, WY[1] - 0.05, GZ - 0.016, TR.alu);
        line([xm, WY[0] + 0.03, GZ - 0.017], [xm, WY[1] - 0.05, GZ - 0.017], TR.aluDark, w(0.004));
        line([xm - 0.017, WY[0] + 0.03, GZ - 0.017], [xm - 0.017, WY[1] - 0.05, GZ - 0.017], TR.aluLight, w(0.003), { alpha: 0.8 });
        // the sill's lip: a lit edge, and dust in its corners
        line([x0, WY[0], CARH], [x1, WY[0], CARH], TR.aluLight, w(0.01));
        line([x0 - 0.035, WY[0] - 0.03, CARH], [x1 + 0.035, WY[0] - 0.03, CARH], TR.aluDark, w(0.006), { alpha: 0.7 });
    }
    function sashSticker(g, c, x, y, z) {
        const q = faceQ(c, [x, y + 0.075, z], [0.075, 0, 0], [0, -0.075, 0]), s = c.scaleAt([x, y, z]);
        flat(g, P.oval(...q(0.5, 0.5), s * 0.0375, s * 0.0375, 16), TR.yellow);
        P.lip(g, q(0.1, 0.5), q(0.9, 0.5), {});
        flat(g, [q(0.3, 0.7), q(0.36, 0.3), q(0.44, 0.3), q(0.46, 0.55), q(0.52, 0.25), q(0.6, 0.25), q(0.6, 0.55), q(0.7, 0.45), q(0.74, 0.55), q(0.62, 0.8), q(0.34, 0.82)], TR.red);
        P.rule(g, q(0.2, 0.86), q(0.8, 0.86), TR.ink, clamp(s * 0.004, 0.5, 2));
    }
    function rack(g, c) {
        const { fill, line } = kit(g, c), s = c.scaleAt([0, RACK.y, 1.1]), w = (m) => clamp(s * m, 0.7, 9);
        // the brackets: a plate on the wall, an arm out and a strut under it
        for (const x of RACK.brk) {
            fill([[x - 0.03, RACK.y + 0.06, CARH - 0.005], [x + 0.03, RACK.y + 0.06, CARH - 0.005], [x + 0.03, RACK.y - 0.2, CARH - 0.005], [x - 0.03, RACK.y - 0.2, CARH - 0.005]], TR.aluShade);
            line([x, RACK.y, CARH], [x, RACK.y, RACK.z0 - 0.02], TR.alu, w(0.022), { taper: false });
            line([x, RACK.y - 0.19, CARH], [x, RACK.y - 0.01, RACK.z0 + 0.04], TR.aluShade, w(0.016), { taper: false });
            line([x, RACK.y + 0.008, CARH], [x, RACK.y + 0.008, RACK.z0 - 0.02], TR.aluLight, w(0.006), { taper: false, alpha: 0.9 });
        }
        // what was left on the rack: a folded newspaper and a clear umbrella along it
        const np = [[-1.12, RACK.y + 0.012, 1.2], [-0.74, RACK.y + 0.012, 1.18], [-0.73, RACK.y + 0.03, 1.02], [-1.13, RACK.y + 0.03, 1.04]];
        fill(np, C('#e6e0cc'));
        fill([[-1.12, RACK.y + 0.03, 1.04], [-0.73, RACK.y + 0.03, 1.02], [-0.73, RACK.y + 0.012, 1.0], [-1.12, RACK.y + 0.012, 1.02]], C('#c9c1aa'));
        for (let k = 0; k < 5; k++) line([-1.1 + k * 0.07, RACK.y + 0.031, 1.16], [-1.1 + k * 0.07 + 0.05, RACK.y + 0.031, 1.16], TR.ink, w(0.004), { alpha: 0.55 });
        line([-1.08, RACK.y + 0.031, 1.09], [-0.85, RACK.y + 0.031, 1.09], TR.red, w(0.008), { alpha: 0.8 });
        line([0.55, RACK.y + 0.03, 1.12], [1.32, RACK.y + 0.025, 1.08], C('#dfe6ea'), w(0.03), { taper: true });
        line([0.55, RACK.y + 0.034, 1.12], [1.32, RACK.y + 0.031, 1.08], C('#f6faf8'), w(0.008), { alpha: 0.8 });
        line([1.32, RACK.y + 0.025, 1.08], [1.42, RACK.y + 0.06, 1.07], C('#7a5040'), w(0.016), { taper: false });
        // the five pipes, each with its light along the top and its shade under
        for (let k = 0; k < 5; k++) {
            const z = lerp(RACK.z1 - 0.02, RACK.z0, k / 4);
            line([-3.4, RACK.y, z], [3.4, RACK.y, z], TR.alu, w(0.016), { taper: false, wob: 0.05 });
            line([-3.4, RACK.y + 0.005, z], [3.4, RACK.y + 0.005, z], TR.aluLight, w(0.005), { taper: false, alpha: 0.9, wob: 0.05 });
        }
        line([-3.4, RACK.y - 0.004, RACK.z0], [3.4, RACK.y - 0.004, RACK.z0], TR.aluDark, w(0.006), { taper: false, alpha: 0.7 });
    }
    function door(g, c, s) {
        const { fill, paint, line } = kit(g, c), x0 = s * DOOR.x0, x1 = s * DOOR.x1, sc = c.scaleAt([x0, 1, CARH]), w = (m) => clamp(sc * m, 0.7, 8);
        // the wall beside the door (the pocket's face) and the door leaf, stainless
        paint([[x0, 2.16, CARH], [x1, 2.16, CARH], [x1, 0, CARH], [x0, 0, CARH]], TR.door, { seed: 'door' + s, dir: Math.PI / 2 });
        fill([[x0, DOOR.top, CARH + 0.005], [x0 + s * 0.03, DOOR.top, CARH + 0.005], [x0 + s * 0.03, 0, CARH + 0.005], [x0, 0, CARH + 0.005]], TR.rubber);
        const lf = (a, b, y0, y1, col) => fill([[x0 + s * a, y1, CARH + 0.01], [x0 + s * b, y1, CARH + 0.01], [x0 + s * b, y0, CARH + 0.01], [x0 + s * a, y0, CARH + 0.01]], col);
        lf(0.03, 0.65, 0, DOOR.top, TR.door);
        for (let k = 0; k < 7; k++) line([x0 + s * (0.06 + k * 0.08), 0.02, CARH + 0.011], [x0 + s * (0.06 + k * 0.08), DOOR.top - 0.02, CARH + 0.011], TR.doorShade, w(0.003), { alpha: 0.35 });
        lf(0.1, 0.58, 1.0, 1.7, TR.glass);
        lf(0.1, 0.58, 1.66, 1.7, TR.aluDark);
        line([x0 + s * 0.1, 1.0, CARH + 0.012], [x0 + s * 0.58, 1.0, CARH + 0.012], TR.aluLight, w(0.008));
        // the pink hand sticker (mind your hands on the door) and its kana
        const q = faceQ(c, [x0 + s * 0.2, 0.95, CARH + 0.013], [s * 0.18, 0, 0], [0, -0.18, 0]);
        flat(g, P.oval(...q(0.5, 0.5), sc * 0.08, sc * 0.08, 18), TR.pink);
        flat(g, [q(0.3, 0.75), q(0.32, 0.35), q(0.4, 0.35), q(0.42, 0.52), q(0.46, 0.2), q(0.54, 0.2), q(0.56, 0.5), q(0.64, 0.3), q(0.7, 0.33), q(0.66, 0.62), q(0.62, 0.78)], TR.sticker);
        fitText(g, faceQ(c, [x0 + s * 0.14, 0.73, CARH + 0.013], [s * 0.3, 0, 0], [0, -0.06, 0]), 'ドア ニ チュウイ', 0, 0, 1, 1, TR.red, { seed: 'dch' });
        // the floor at the door: the step plate with its grooves and the yellow edge
        fill([[x0, 0.002, CARH], [x1, 0.002, CARH], [x1, 0.002, 0.6], [x0, 0.002, 0.6]], TR.floor);
        fill([[x0, 0.004, CARH], [x1, 0.004, CARH], [x1, 0.004, CARH - 0.1], [x0, 0.004, CARH - 0.1]], TR.step);
        for (let k = 0; k < 4; k++) line([x0, 0.005, CARH - 0.02 - k * 0.02], [x1, 0.005, CARH - 0.02 - k * 0.02], TR.aluDark, w(0.003), { alpha: 0.6 });
        fill([[x0, 0.005, CARH - 0.1], [x1, 0.005, CARH - 0.1], [x1, 0.005, CARH - 0.16], [x0, 0.005, CARH - 0.16]], TR.yellow);
    }
    // The bench: its back up the wall, the cushion, the front roll, the heater under it
    function seat(g, c) {
        const K = kit(g, c), { pt, fill, grade, line } = K, S = SEAT, x0 = S.x0, x1 = S.x1, s = c.scaleAt([0, S.top, 0.9]), w = (m) => clamp(s * m, 0.6, 8);
        // the floor under and before it, the dark under the heater
        fill([[x0 - 0.1, 0, CARH], [x1 + 0.1, 0, CARH], [x1 + 0.1, 0, 0.3], [x0 - 0.1, 0, 0.3]], TR.floor);
        fill([[x0, 0, S.front + 0.05], [x1, 0, S.front + 0.05], [x1, 0, S.front - 0.08], [x0, 0, S.front - 0.08]], TR.floorDark);
        // the heater: a louvred steel box, its slots dark, the warm air's guard
        fill([[x0, S.heat[1], S.front + 0.02], [x1, S.heat[1], S.front + 0.02], [x1, S.heat[0], S.front + 0.05], [x0, S.heat[0], S.front + 0.05]], TR.heat);
        for (let x = x0 + 0.06; x < x1 - 0.04; x += 0.045) {
            fill([[x, S.heat[1] - 0.04, S.front + 0.024], [x + 0.016, S.heat[1] - 0.04, S.front + 0.024], [x + 0.016, S.heat[0] + 0.04, S.front + 0.046], [x, S.heat[0] + 0.04, S.front + 0.046]], TR.heatShade);
            fill([[x, S.heat[1] - 0.04, S.front + 0.024], [x + 0.016, S.heat[1] - 0.04, S.front + 0.024], [x + 0.016, S.heat[1] - 0.06, S.front + 0.026], [x, S.heat[1] - 0.06, S.front + 0.026]], TR.heatDeep);
            line([x + 0.017, S.heat[1] - 0.04, S.front + 0.024], [x + 0.017, S.heat[0] + 0.04, S.front + 0.046], tone(TR.heat, 0.1), w(0.003), { alpha: 0.8 });
        }
        line([x0, S.heat[1] - 0.012, S.front + 0.02], [x1, S.heat[1] - 0.012, S.front + 0.02], tone(TR.heat, 0.12), w(0.006));
        for (const x of [x0 + 0.02, -0.52, 0.52, x1 - 0.02]) { const q = pt([x, S.heat[1] - 0.025, S.front + 0.022]); P.dab(g, q[0], q[1], w(0.012), w(0.012), 0, TR.heatShade, { seed: Math.round(x * 50) }); }
        shade(g, c.poly([[x0, S.heat[1], S.front + 0.03], [x1, S.heat[1], S.front + 0.03], [x1, S.heat[1] - 0.12, S.front + 0.035], [x0, S.heat[1] - 0.12, S.front + 0.035]]), TR.heatDeep, 0.45, 5);
        // the back: moquette up the wall, rounded at its top under the sill
        grade([[x0, S.backTop, CARH - 0.02], [x1, S.backTop, CARH - 0.02], [x1, S.top + 0.02, S.back], [x0, S.top + 0.02, S.back]], [0, S.backTop, CARH], [0, S.top, S.back], [TR.moqLight, TR.moq, TR.moq, TR.moqShade], { seed: 'tr/back', dir: Math.PI / 2, streak: 1.4 });
        line([x0, S.backTop, CARH - 0.02], [x1, S.backTop, CARH - 0.02], TR.pile, w(0.008));
        line([x0, S.backTop - 0.012, CARH - 0.022], [x1, S.backTop - 0.012, CARH - 0.022], TR.moqDeep, w(0.004), { alpha: 0.5 });
        // the cushion top (lit by the tubes above), worn lighter where people sit
        grade([[x0, S.top + 0.02, S.back], [x1, S.top + 0.02, S.back], [x1, S.top, S.front + 0.03], [x0, S.top, S.front + 0.03]], [0, S.top, S.back], [0, S.top, S.front], [TR.moqShade, TR.moq, TR.moqLight], { seed: 'tr/cush', dir: 0, streak: 1.4 });
        // the crease where the cushion meets the back
        line([x0, S.top + 0.02, S.back], [x1, S.top + 0.02, S.back], TR.moqDeep, w(0.014));
        // the front roll: the cushion's edge turning down, a piping along it
        grade([[x0, S.top, S.front + 0.03], [x1, S.top, S.front + 0.03], [x1, S.top - S.roll, S.front - 0.005], [x0, S.top - S.roll, S.front - 0.005]], [0, S.top, S.front + 0.03], [0, S.top - S.roll, S.front], [TR.moqLight, TR.moq, TR.moqShade], { seed: 'tr/roll', dir: 0 });
        fill([[x0, S.top - S.roll, S.front - 0.005], [x1, S.top - S.roll, S.front - 0.005], [x1, S.heat[1], S.front + 0.02], [x0, S.heat[1], S.front + 0.02]], TR.moqDeep);
        line([x0, S.top + 0.002, S.front + 0.028], [x1, S.top + 0.002, S.front + 0.028], TR.pile, w(0.006), { alpha: 0.9 });
        // the places: seven, each with its worn patch and the pile brushed different ways
        const r = P.rng('tr/places');
        for (let k = 0; k < 7; k++) {
            const xa = x0 + k * 0.45, xm = xa + 0.225, wear = 0.45 + r() * 0.5;
            // the worn patch on the front of the cushion: the pile flattened, shinier
            const pts = c.poly([[xm - 0.17, S.top + 0.004, S.front + 0.22], [xm + 0.17, S.top + 0.004, S.front + 0.22], [xm + 0.19, S.top + 0.002, S.front + 0.04], [xm - 0.19, S.top + 0.002, S.front + 0.04]]);
            P.soft(g, 6, (gg) => { P.path(gg, P.wob(pts, 'wear' + k, 2.5, 8)); gg.fillStyle = css(TR.moqWear, 0.5 * wear); gg.fill(); });
            // the hollow in the back where shoulders lean
            const bk = c.poly([[xm - 0.16, S.backTop - 0.08, CARH - 0.03], [xm + 0.16, S.backTop - 0.08, CARH - 0.03], [xm + 0.16, S.top + 0.12, S.back + 0.01], [xm - 0.16, S.top + 0.12, S.back + 0.01]]);
            P.soft(g, 7, (gg) => { P.path(gg, bk); gg.fillStyle = css(TR.moqShade, 0.45 * wear); gg.fill(); });
            // the back's top roll above each hollow, lit
            line([xm - 0.17, S.backTop - 0.025, CARH - 0.025], [xm + 0.17, S.backTop - 0.025, CARH - 0.025], TR.moqLight, w(0.016), { alpha: 0.5 });
            // the pile's sheen: short strokes brushed one way on the cushion
            const ang = (r() - 0.5) * 0.8;
            for (let j = 0; j < 46; j++) {
                const u = r(), v = r(), p = pt([xa + 0.03 + u * 0.39, S.top + 0.003, lerp(S.back - 0.02, S.front + 0.04, v)]), L = w(0.018) * (0.6 + r());
                P.rule(g, [p[0], p[1]], [p[0] + Math.cos(ang) * L, p[1] + Math.sin(ang) * L * 0.3], r() < 0.5 ? TR.pile : TR.moqShade, w(0.003), { alpha: 0.35, dry: 0.3 });
            }
            for (let j = 0; j < 30; j++) {
                const u = r(), v = r(), p = pt([xa + 0.03 + u * 0.39, lerp(S.top + 0.06, S.backTop - 0.03, v), lerp(S.back, CARH - 0.02, v)]), L = w(0.02) * (0.6 + r());
                P.rule(g, [p[0], p[1]], [p[0] + L * 0.2, p[1] + L], r() < 0.5 ? TR.pile : TR.moqShade, w(0.003), { alpha: 0.3, dry: 0.3 });
            }
            // the faint stitched line between places on the back (the pattern's repeat)
            if (k > 0) { line([xa, S.backTop - 0.03, CARH - 0.022], [xa, S.top + 0.05, S.back + 0.005], TR.moqDeep, w(0.006), { alpha: 0.7 }); line([xa + 0.008, S.backTop - 0.03, CARH - 0.022], [xa + 0.008, S.top + 0.05, S.back + 0.005], TR.moqLight, w(0.004), { alpha: 0.5 }); }
            // and on the cushion: the seam between places, pressed in
            if (k > 0) line([xa, S.top + 0.012, S.back - 0.01], [xa, S.top + 0.002, S.front + 0.03], TR.moqShade, w(0.006), { alpha: 0.75 });
        }
        // the front roll's sheen where the tubes catch it, and the dark under its lip
        line([x0 + 0.02, S.top - 0.012, S.front + 0.024], [x1 - 0.02, S.top - 0.012, S.front + 0.024], TR.moqWear, w(0.012), { alpha: 0.55 });
        shade(g, c.poly([[x0, S.top - S.roll, S.front - 0.005], [x1, S.top - S.roll, S.front - 0.005], [x1, S.top - S.roll - 0.05, S.front + 0.01], [x0, S.top - S.roll - 0.05, S.front + 0.01]]), TR.moqDeep, 0.6, 3);
        // a newspaper someone left folded on the last place, and a ticket stub by it
        {
            const F2 = P.frame(c, [1.18, S.top + 0.002, 1.08], [0.3, 0, -0.04], [0, 0.03, 0], [0.02, 0, -0.2]);
            flat(g, [F2.p(0, 1, 0), F2.p(1, 1, 0), F2.p(1, 1, 1), F2.p(0, 1, 1)], C('#e3dcc6'));
            flat(g, [F2.p(0, 0, 0), F2.p(1, 0, 0), F2.p(1, 1, 0), F2.p(0, 1, 0)], C('#bcb39c'));
            for (let k = 0; k < 4; k++) P.rule(g, F2.p(0.08, 1, 0.2 + k * 0.18), F2.p(0.55, 1, 0.2 + k * 0.18), TR.ink, w(0.004), { alpha: 0.5 });
            P.rule(g, F2.p(0.62, 1, 0.25), F2.p(0.92, 1, 0.25), TR.red, w(0.012), { alpha: 0.8 });
            flat(g, [F2.p(0.62, 1, 0.4), F2.p(0.92, 1, 0.4), F2.p(0.92, 1, 0.85), F2.p(0.62, 1, 0.85)], C('#9aa0a8'));
            const tk = P.frame(c, [0.98, S.top + 0.003, 0.95], [0.06, 0, 0.01], [0, 0.002, 0], [-0.01, 0, 0.035]);
            flat(g, [tk.p(0, 1, 0), tk.p(1, 1, 0), tk.p(1, 1, 1), tk.p(0, 1, 1)], C('#efe4b4'));
            P.rule(g, tk.p(0.15, 1, 0.4), tk.p(0.85, 1, 0.4), TR.ink, w(0.002), { alpha: 0.6 });
        }
        // a burn of the light along the roll and a mended seam
        line([-0.42, S.top - 0.02, S.front + 0.015], [-0.3, S.top - 0.025, S.front + 0.013], TR.moqDeep, w(0.004), { alpha: 0.7 });
        for (let k = 0; k < 4; k++) line([-0.41 + k * 0.03, S.top - 0.012, S.front + 0.02], [-0.405 + k * 0.03, S.top - 0.033, S.front + 0.01], TR.pile, w(0.003), { alpha: 0.8 });
    }
    // The seat's end: a steel partition plate (its top curved down to the front, a rubber edge
    // along it) framed by a chrome pipe that turns up at the front into the grab pole, which
    // goes on to the rack; the plate's laminate takes the tubes' light at its top
    function endPanel(g, c, s) {
        const { pt, fill, line } = kit(g, c), x = s * PANEL.x, sc = c.scaleAt([x, 0.8, 1.0]), w = (m) => clamp(sc * m, 0.7, 14);
        const prof = [[CARH, 0.08], [CARH, PANEL.top], [1.12, PANEL.top + 0.01], [0.96, PANEL.top - 0.03], [0.86, 0.9], [0.82, 0.62], [0.82, 0.08]];
        const face = prof.map(([z, y]) => [x - s * PANEL.w / 2, y, z]), back2 = prof.map(([z, y]) => [x + s * PANEL.w / 2, y, z]);
        const fp = boxed(c.poly(face));
        if (fp.length >= 3) P.grade(g, fp, pt([x, PANEL.top, 1.0]), pt([x, 0.1, 1.0]), [tone(TR.panel, 0.05), TR.panel, TR.panelShade], { seed: 'panel' + s, dir: Math.PI / 2, streak: 0.6 });
        // the plate's edge (its thickness, seen where it turns)
        for (let i = 1; i < prof.length - 1; i++) fill([face[i], face[i + 1], back2[i + 1], back2[i]], TR.panelShade);
        // a pressed rib along the plate, a screwed plate with a kana notice
        const rib = [[1.22, 0.9], [1.0, 0.88], [0.9, 0.78], [0.9, 0.2], [1.22, 0.2]].map(([z, y]) => pt([x - s * PANEL.w / 2 - s * 0.002, y, z]));
        P.stroke(g, rib, w(0.006), TR.panelShade, { t0: 1, t1: 1, seed: 'rib' + s, alpha: 0.8 });
        P.stroke(g, rib.map(([X, Y]) => [X + s * w(0.004), Y + w(0.004)]), w(0.004), tone(TR.panel, 0.1), { t0: 1, t1: 1, seed: 'ribL' + s, alpha: 0.7 });
        for (const [z, y] of [[1.2, 0.85], [1.2, 0.25], [0.95, 0.25], [0.95, 0.72]]) { const q = pt([x - s * PANEL.w / 2, y, z]); P.dab(g, q[0], q[1], w(0.014), w(0.014), 0, TR.panelShade, { seed: z * 10 + y }); P.dab(g, q[0] - 1, q[1] - 1, w(0.007), w(0.007), 0, tone(TR.panel, 0.12), { seed: z * 10 + y + 1 }); }
        // the rubber edge along the curved top
        const tr = face.slice(1, 6).map(pt);
        g.lineJoin = 'round';
        P.stroke(g, tr, w(0.016), TR.rubber, { t0: 1, t1: 1, seed: 'trim' + s });
        P.stroke(g, tr.map(([X, Y]) => [X, Y - w(0.005)]), w(0.005), tone(TR.rubber, 0.3), { t0: 0.9, t1: 0.9, seed: 'trimL' + s, alpha: 0.8 });
        // the chrome pipe: along the plate's top a hand's width above it, down the front, and the
        // grab pole up from the front to the rack
        const pipe = [[CARH, PANEL.top + 0.07], [1.0, PANEL.top + 0.07], [0.82, PANEL.top - 0.02], [0.78, 0.85], [0.78, 0.0]].map(([z, y]) => [x, y, z]);
        const pp = pipe.map(pt), pw = w(0.028);
        P.stroke(g, pp, pw, TR.aluShade, { t0: 1, t1: 1, seed: 'pipe' + s });
        P.stroke(g, pp.map(([X, Y]) => [X - s * pw * 0.12, Y - pw * 0.2]), pw * 0.55, TR.pole, { t0: 1, t1: 1, seed: 'pipeM' + s });
        P.stroke(g, pp.map(([X, Y]) => [X - s * pw * 0.2, Y - pw * 0.3]), pw * 0.2, C('#ffffff'), { t0: 0.9, t1: 0.9, seed: 'pipeL' + s, alpha: 0.85 });
        const a = [x, PANEL.top - 0.02, 0.8], b = [x, RACK.y, 0.8];
        line(a, b, TR.aluShade, w(0.03), { taper: false });
        line([a[0] - s * 0.004, a[1], a[2]], [b[0] - s * 0.004, b[1], b[2]], TR.pole, w(0.017), { taper: false });
        line([a[0] - s * 0.008, a[1], a[2]], [b[0] - s * 0.008, b[1], b[2]], C('#ffffff'), w(0.006), { taper: false, alpha: 0.85 });
        // the pole's foot cover and its bracket at the rack
        const fq = pt([x, 0.02, 0.78]);
        P.dab(g, fq[0], fq[1], w(0.06), w(0.025), 0, TR.aluDark, { seed: 'foot' + s });
        const bq = pt([x, RACK.y - 0.02, 0.8]);
        P.dab(g, bq[0], bq[1], w(0.05), w(0.04), 0, TR.alu, { seed: 'brk' + s });
    }

    // ---- the reflection of the car in the glass (static with the car: one sprite a view)
    // A point p's image in the glass plane z = GZ is (x, y, 2·GZ − z): the opposite side's
    // windows (dark: the night downstream), its seat and rack, the ads, the tube row near the
    // opposite wall at the very top of the glass.
    // (laid on the glass as light, 'screen': what is dark here adds nothing, so every paint is
    // given as the share of its light that the glass gives back: the tubes most, the lit cream
    // of the opposite wall a little, its dark windows nothing)
    function paintReflection(g, view) {
        const c = cam(view), R = (p) => [p[0], p[1], 2 * GZ - p[2]], fillR = (pts, col, a = 1) => flat(g, boxed(c.poly(pts.map(R))), col, a);
        const lineR = (a, b, col, wd, o) => { const s = c.seg(R(a), R(b)); if (s) P.rule(g, s[0], s[1], col, wd, o); };
        const sc = c.scaleAt(R([0, 1.2, -1.3])), dim = (col, k) => mul(C(col), k);
        // the opposite wall (lit cream), its windows dark with their frames, its seat back
        fillR([[-4, 2.2, -CARH], [4, 2.2, -CARH], [4, 0.4, -CARH], [-4, 0.4, -CARH]], dim(TR.wall, 0.16));
        for (const x0 of [-3.6, -1.47, 0.15, 2.3]) {
            const x1 = x0 + 1.32;
            fillR([[x0, WY[1], -CARH], [x1, WY[1], -CARH], [x1, WY[0], -CARH], [x0, WY[0], -CARH]], dim(TR.alu, 0.3));
            fillR([[x0 + 0.04, WY[1] - 0.05, -CARH], [x1 - 0.04, WY[1] - 0.05, -CARH], [x1 - 0.04, WY[0] + 0.06, -CARH], [x0 + 0.04, WY[0] + 0.06, -CARH]], [0, 0, 0]);
            fillR([[(x0 + x1) / 2 - 0.02, WY[1], -CARH], [(x0 + x1) / 2 + 0.02, WY[1], -CARH], [(x0 + x1) / 2 + 0.02, WY[0], -CARH], [(x0 + x1) / 2 - 0.02, WY[0], -CARH]], dim(TR.alu, 0.3));
        }
        fillR([[-4, SEAT.backTop, -CARH + 0.02], [4, SEAT.backTop, -CARH + 0.02], [4, SEAT.top, -SEAT.back], [-4, SEAT.top, -SEAT.back]], dim(TR.moq, 0.3));
        fillR([[-4, SEAT.top, -SEAT.back], [4, SEAT.top, -SEAT.back], [4, SEAT.top, -SEAT.front], [-4, SEAT.top, -SEAT.front]], dim(TR.moqLight, 0.35));
        for (const x of [-PANEL.x, PANEL.x]) fillR([[x, 0.4, -CARH], [x, PANEL.top, -CARH], [x, PANEL.top, -0.8], [x, 0.4, -0.75]], dim(TR.panel, 0.3));
        // the opposite rack and ads, the strap rails, the ceiling with both tube rows
        for (let k = 0; k < 5; k++) lineR([-4, RACK.y, -lerp(RACK.z1, RACK.z0, k / 4)], [4, RACK.y, -lerp(RACK.z1, RACK.z0, k / 4)], dim(TR.aluLight, 0.45), clamp(sc * 0.016, 0.8, 4));
        for (const ad of ADS) fillR([[ad.x0, ad.y1, -CARH + 0.01], [ad.x1, ad.y1, -CARH + 0.01], [ad.x1, ad.y0, -CARH + 0.01], [ad.x0, ad.y0, -CARH + 0.01]], dim([[230, 220, 196], [240, 200, 180], [210, 225, 214], [236, 222, 170], [230, 222, 210]][ad.i], 0.35));
        for (const z of [-STRAP.z, STRAP.z]) lineR([-4, STRAP.y, z], [4, STRAP.y, z], dim(TR.pole, 0.4), clamp(sc * 0.02, 0.8, 4));
        fillR([[-4, CEIL + 0.07, -1.2], [4, CEIL + 0.07, -1.2], [4, CEIL + 0.07, 1.2], [-4, CEIL + 0.07, 1.2]], dim(TR.ceil, 0.3));
        for (const z of [-TUBES.z, TUBES.z]) for (const x of TUBES.x) {
            const s2 = c.seg(R([x - TUBES.len / 2, TUBES.y, z]), R([x + TUBES.len / 2, TUBES.y, z]));
            if (s2) P.tube(g, s2[0], s2[1], clamp(c.scaleAt(R([x, TUBES.y, z])) * 0.03, 1.5, 9), { seed: 'rt' + x + z });
        }
    }
    // the glass's dirt, over the outside and under the frame (static)
    function paintGrime(g, view) {
        const c = cam(view), r = P.rng('tr/grime/' + view);
        for (const [i, q] of glassOf(view).entries()) {
            const bb = P.bbox(q);
            g.save();
            P.path(g, q);
            g.clip();
            // a wiped arc (a sleeve once rubbed a hole in the mist), dust along the bottom rail
            P.veil(g, q, [bb.x, bb.y + bb.h], [bb.x, bb.y + bb.h - bb.h * 0.12], [200, 205, 190], 0.1, 0);
            for (let k = 0; k < 40; k++) P.dab(g, bb.x + r() * bb.w, bb.y + bb.h * (0.85 + r() * 0.15), 1 + r() * 2.5, 1 + r() * 2, 0, [214, 214, 200], { alpha: 0.25 + r() * 0.25, seed: k + i * 50 });
            // fingers' smears and a palm print, where hands go
            if (i === 1 || i === 2) for (let k = 0; k < 5; k++) {
                const x = bb.x + bb.w * (0.2 + r() * 0.6), y = bb.y + bb.h * (0.35 + r() * 0.4);
                P.soft(g, 2, (gg) => { for (let j = 0; j < 4; j++) { gg.beginPath(); gg.ellipse(x + (j - 1.5) * 9, y - Math.abs(j - 1.5) * 4, 3.4, 6, (j - 1.5) * 0.12, 0, Math.PI * 2); gg.fillStyle = 'rgba(220,226,214,0.18)'; gg.fill(); } });
            }
            // a few drops' dry rings from the last rain, on the outside
            for (let k = 0; k < 14; k++) { const x = bb.x + r() * bb.w, y = bb.y + r() * bb.h * 0.7, rr = 1.5 + r() * 3; g.strokeStyle = 'rgba(210,214,200,0.22)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(x, y, rr, rr * 1.2, 0, 0, Math.PI * 2); g.stroke(); }
            g.restore();
        }
    }

    // ---- the outside: the town's plan through the window, drawn every frame
    // (the town's houses as town.js builds them: the same rule and seed give the same plots)
    const TOWN_T = { walls: ['#f3d9cf', '#ecd3b8', '#d6dbd3', '#e7dadc', '#f2e4d6', '#c5cdd9', '#e9c6b6'], roofs: ['#76869d', '#8e747a', '#7b9196', '#596a82', '#9b8085', '#6f7fa6'] };
    const OFFZ = (z) => 64 * smooth(-15, -125, z), RIVER = 20, SHORE = 285, CREST = { x0: 26, x1: 29.5, y: 7.5 }, PLAIN = 1.9;
    let PLOTS = null;
    const LIT = [];   // the lit windows of the frame being drawn: their glows go on after the houses
    function plots() {
        if (PLOTS) return PLOTS;
        const out = [], r = P.rng('town/plots');
        for (const side of [-1, 1]) {
            for (let row = 0; row < 15; row++) {
                const xc = 47 + row * 12.5 + (row > 2 ? 3 : 0) + (row > 6 ? 3 : 0);
                for (let z = -170 + r() * 6; z < 276;) {
                    const d = 6.6 + r() * 3, zc = z + d / 2, roll = r(), w = 7.2 + r() * 3.4, fl = r(), ax = r(), wl = r(), rf = r(), dx = (r() - 0.5) * 1.6;
                    z += d + 1.3 + r() * 2.6;
                    if (Math.abs(zc - 150) < 8.5 || zc + d / 2 > SHORE - 6) continue;
                    if (side < 0 && zc < 0 && xc < 70) continue;
                    if (side < 0 && Math.hypot(xc - 70, zc - 110) < 11) continue;
                    if (roll < 0.07) { out.push({ tree: true, x: side * (xc + dx), z: zc, h: 5 + fl * 4, seed: out.length }); continue; }
                    const flat0 = roll > (zc > 150 ? 0.72 : 0.9), floors = flat0 ? 3 + Math.floor(fl * 2.6) : fl < 0.86 ? 2 : 1;
                    out.push({ x: side * (xc + dx), z: zc, w, d, flat: flat0, floors, hgt: flat0 ? floors * 3 + 0.7 : floors * 2.8 + 0.4, axis: ax < 0.62 ? 'z' : 'x', wall: Math.floor(wl * 7), roof: Math.floor(rf * 6), seed: out.length });
                }
            }
        }
        for (const b of out) { if (b.x > 0 && b.z < -15) b.x += OFFZ(b.z); if (!b.tree && !b.flat) b.rise = ((b.axis === 'z' ? b.w : b.d) / 2) * 0.46; }
        return (PLOTS = out.filter((b) => b.z < 140));
    }
    // the night's paints for the outside (as they must land after the finish)
    const NO = {
        sky: tgt('#2f3160'), haze: tgt('#4b5478'), far: tgt('#3a3f63'), farLit: tgt('#5a5a7e'),
        wall: tgt('#46506a'), wallLit: tgt('#5c6680'), wallSide: tgt('#353d58'), roof: tgt('#2c3350'), roofLit: tgt('#4a5274'),
        grass: tgt('#33473f'), grassLit: tgt('#4a6052'), crest: tgt('#5a6070'), rev: tgt('#4a5068'), revDark: tgt('#323850'),
        water: tgt('#252b48'), waterFar: tgt('#3c4266'), waterGlint: tgt('#8c92b0'), plain: tgt('#344236'),
        win: C('#ffd796'), winCool: C('#e6efd6'), lamp: tgt('#c4d4b0'), lampCore: C('#f4f8e8'), lampHalo: tgt('#a6b898'),
        steel: tgt('#5a3038'), steelLit: tgt('#8a4c46'), steelDark: tgt('#36202a'), walkLamp: C('#ffdca0'), red: C('#ff6a5c'),
    };
    // the hills inland (town.js's skyline: two ranges, by azimuth) and the mast's red light
    const HILLS = [{ base: 1.5, amp: 1.5, span: 13, s: 11, air: 0.8 }, { base: 0.5, amp: 1.2, span: 7, s: 23, air: 0.62 }];
    const hillEl = (L, az) => smooth(33, 62, Math.abs(az + 2)) * (L.base + L.amp * (0.5 + 0.5 * P.n1(L.s, az / L.span)) + 0.12 * P.n1(L.s + 4, az / 1.3));
    function paintHills(g, v) {
        HILLS.forEach((L, li) => {
            const pts = [[-60, v.cy + 8]];
            for (let X = -60; X <= W + 60; X += 6) { const az = Sky.dome(v, X, v.cy)[0]; pts.push([X, v.cy - v.f * Math.tan(hillEl(L, az) * DEG)]); }
            pts.push([W + 60, v.cy + 8]);
            const col = mix(tgt('#30365a'), Sky.nightAt(180, 1), L.air * 0.45);
            P.grade(g, pts, [0, v.cy - 70], [0, v.cy], [tone(col, 0.02), col, mix(col, Sky.nightAt(180, 0.5), 0.25)], { seed: 'nhill' + li, wob: 0.4, dir: 0.2, streak: 0.5 });
            const r = P.rng('nwoods' + li);
            for (let i = 0; i < 90; i++) { const X = -60 + r() * (W + 120), az2 = Sky.dome(v, X, v.cy)[0], hy = v.f * Math.tan(hillEl(L, az2) * DEG); if (hy < 6) continue; P.dab(g, X, v.cy - hy * (0.15 + r() * 0.7), 14 + r() * 26, 4 + r() * 6, 0.2, tone(col, -0.04, 0.05), { alpha: 0.6, seed: i + li * 100 }); }
        });
        // the far town at the hills' foot: a band of low roofs, the lights of its streets and
        // windows as a dotted band (the town's night: sets/town.js), its glow over it
        const r = P.rng('nfar'), yb = v.cy + 2;
        P.glow(g, W / 2, v.cy, W * 0.9, 34, tgt('#a07890'), 0.3, 'screen');
        for (let li = 0; li < 2; li++) for (let X = -60; X < W + 60;) {
            const w = (li ? 7 : 10) * (1 + r() * 1.6), hh = (li ? 4 : 7) * (0.4 + r() * 0.7), x0 = X;
            X += w + r() * 3;
            const col = mix(tgt('#4a4c74'), Sky.nightAt(180, 1.2), li ? 0.45 : 0.25);
            flat(g, [[x0, yb], [x0 + w, yb], [x0 + w, yb - hh], [x0 + w * 0.8, yb - hh - (r() < 0.5 ? hh * 0.35 : 0)], [x0, yb - hh]], col);
        }
        for (let i = 0; i < 900; i++) {
            const X = -60 + r() * (W + 120), Y = yb + Math.pow(r(), 1.6) * 9 - 1.5, warm = r() < 0.8, a = 0.4 + 0.6 * r();
            g.fillStyle = css(warm ? mix(NO.win, C('#ffb070'), r() * 0.5) : NO.winCool, a);
            g.fillRect(X, Y, 1.2 + r() * 1.4, 1 + r() * 0.8);
        }
        P.glow(g, W / 2, yb + 3, W * 0.7, 9, NO.win, 0.22, 'screen');
    }
    // the view outside as a level camera in the town's metres at t
    function outCam(view, t, o = {}) {
        const v = TVIEWS[view], xc = trainX(t, o), e = toTown(v.eye, xc);
        const c = P.camera({ eye: e, target: [e[0], e[1], e[2] - 10], f: v.f, cx: v.cx, cy: v.cy });
        c.view = { name: 'night/train/' + view, yaw: 180, f: v.f, cy: v.cy };
        c.xc = xc;
        return c;
    }
    // the default aurora: a faint green band low in the north-upstream sky, its curtain's hem
    // folding slowly (on twos), rays combed up from it; painted on the sky (in dome degrees)
    function aurora(g, v, t, a = 1, o = {}) {
        if (a <= 0.01) return;
        const tt = twos(t), pj = (az, el) => Sky.project(v, az, el), az0 = o.az ?? 180, span = o.span ?? 70, el0 = o.el ?? 3.6, hgt = o.h ?? 11;
        const top = [], hem = [];
        for (let k = 0; k <= 60; k++) {
            const az = az0 - span + (2 * span * k) / 60, fold = 1.6 * Math.sin(az * 0.11 + tt * 0.35) + 0.8 * Math.sin(az * 0.27 - tt * 0.6);
            hem.push(pj(az, el0 + fold));
            top.push(pj(az, el0 + fold + hgt * (0.75 + 0.25 * Math.sin(az * 0.05 + 1))));
        }
        const g1 = tgt('#4fa07a'), g2 = tgt('#8fe0a8'), mg = tgt('#a2608c');
        g.save();
        // the band: a glaze from the hem up, strongest just above the hem
        for (let k = 0; k < 60; k++) {
            const q = [hem[k], hem[k + 1], top[k + 1], top[k]];
            const grd = g.createLinearGradient(hem[k][0], hem[k][1], top[k][0], top[k][1]);
            grd.addColorStop(0, css(g2, 0.0));
            grd.addColorStop(0.05, css(g2, 0.42 * a));
            grd.addColorStop(0.3, css(g1, 0.26 * a));
            grd.addColorStop(1, css(g1, 0));
            g.fillStyle = grd;
            P.path(g, q);
            g.fill();
        }
        g.globalCompositeOperation = 'screen';
        // a magenta fringe under the hem, very faint
        for (let k = 0; k < 60; k += 2) P.glow(g, hem[k][0], hem[k][1] + 6, 26, 7, mg, 0.12 * a, 'screen');
        // the rays: thin strokes up from the hem, brighter at the foot
        const r = P.rng('aurora-rays');
        for (let k = 0; k < 90; k++) {
            const u = r(), i = Math.floor(u * 60), f = u * 60 - i, A = [lerp(hem[i][0], hem[i + 1][0], f), lerp(hem[i][1], hem[i + 1][1], f)], T2 = [lerp(top[i][0], top[i + 1][0], f), lerp(top[i][1], top[i + 1][1], f)];
            const flick = 0.5 + 0.5 * Math.sin(tt * (2 + r() * 3) + k), L = 0.4 + 0.6 * r();
            P.stroke(g, [A, [lerp(A[0], T2[0], L), lerp(A[1], T2[1], L)]], 1.5 + r() * 2.5, g2, { alpha: (0.08 + 0.14 * flick) * a, t0: 0.8, t1: 0.05, seed: 'ray' + k });
        }
        g.restore();
    }
    // the outside at t, clipped to the glass and rolled with the car
    function outside(g, env, view, t, o = {}) {
        const v = TVIEWS[view], c = outCam(view, t, o), sw = sway(t, o), xc = c.xc;
        g.save();
        g.beginPath();
        for (const q of glassOf(view)) { g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); }
        g.clip();
        g.translate(v.cx, v.cy + sw.bob * 0.6);
        g.rotate(-sw.roll);
        g.translate(-v.cx, -v.cy);
        // the sky (the film's night, or the lead's), the hills and the far town (slid a little:
        // the hills a kilometre and a half off, the far town 700 m)
        if (o.sky) o.sky(g, c, t, { view: c.view });
        else {
            Sky.night(g, env, c.view, t, { round: o.round ?? false, stars: o.stars });
            if (o.aurora !== false) aurora(g, c.view, t, o.aurora ?? 1);
        }
        const dx = (k) => (v.f * (xc - RUN.x0)) / k;
        g.save(); g.translate(-dx(1500) * -1, 0);
        Motion.sprite('night/train/hills/' + view, { x: -80, y: v.cy - 120, w: W + 160, h: 140 }, env.k, (gg) => paintHills(gg, c.view)).draw(g);
        g.restore();
        // the water first (the lowest), the plain at the bend, then the houses behind both
        // levees, then the levees in front of them, then the crest's lamps on the levee
        water(g, c, t, o);
        plain(g, c);
        const items = plots().filter((b) => b.z < CAR_Z - 30 && Math.abs(c.pt([b.x, 4, b.z])[0] - W / 2) < W * 0.85).sort((a, b) => c.dist([b.x, 0, b.z]) - c.dist([a.x, 0, a.z]));
        LIT.length = 0;
        for (const b of items) house(g, c, b);
        for (const [x, y, r, col, a] of LIT) P.glow(g, x, y, r * 2.2, r * 1.6, col, a, 'screen');
        for (const side of [-1, 1]) levee(g, c, side, t);
        crestLamps(g, c, t);
        // the bridge: its posts and diagonals going by fast (each smeared across the frame's
        // exposure), the walkway lamps below the sill glowing up as they pass
        truss(g, c, t, o);
        g.restore();
        return c;
    }
    // a colour of the town at night, as it must land: the house's own hue kept a little in the
    // night's blue-grey, hazing to the blue-violet of the distance (the town's night: sets/town.js)
    const hex2 = (a) => '#' + a.map((v) => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
    const NIGHTC = {};
    function ncol(hex, d, k = 1) {
        const key = hex + '/' + Math.round(d / 8) + '/' + Math.round(k * 20);
        if (NIGHTC[key]) return NIGHTC[key];
        const base = mul(mix(C(hex), C('#46536e'), 0.84), k), hz = 0.62 * (1 - Math.exp(-d / 170));
        return (NIGHTC[key] = tgt(hex2(mix(base, C('#5a6390'), hz))));
    }
    function house(g, c, b) {
        if (b.tree) {
            const p = [b.x, b.h * 0.6, b.z], q = c.pt(p), s = c.scaleAt(p);
            if (c.depth(p) < 3) return;
            const col = ncol('#3e5a4c', c.dist(p), 0.8);
            P.dab(g, q[0], q[1], s * b.h * 0.9, s * b.h * 0.8, 0, col, { seed: b.seed });
            P.dab(g, q[0] - s * b.h * 0.15, q[1] - s * b.h * 0.2, s * b.h * 0.5, s * b.h * 0.4, 0, tone(col, 0.03), { seed: b.seed + 1 });
            return;
        }
        const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, h = b.hgt;
        if (c.depth([b.x, 0, z1]) < 3) return;
        const K = kit(g, c), d = c.dist([b.x, h / 2, z1]), s = c.scaleAt([b.x, h, z1]), lw = Math.max(0.6, s * 0.12);
        const wall = TOWN_T.walls[b.wall], face = ncol(wall, d, 1), side = ncol(wall, d, 0.82), dark = ncol('#2a3048', d, 0.8);
        // the face towards us (+z) and the side towards the river
        const riv = b.x < c.eye[0] ? x1 : x0;
        K.fill([[x0, 0, z1], [x1, 0, z1], [x1, h, z1], [x0, h, z1]], face);
        K.fill([[riv, 0, z0], [riv, 0, z1], [riv, h, z1], [riv, h, z0]], side);
        if (b.flat) {
            K.fill([[x0, h, z0], [x1, h, z0], [x1, h, z1], [x0, h, z1]], ncol('#7a84a0', d, 1));
            K.fill([[x0, h, z1], [x1, h, z1], [x1, h + 0.9, z1], [x0, h + 0.9, z1]], ncol(wall, d, 1.08));
            K.line([x0, h + 0.9, z1], [x1, h + 0.9, z1], ncol('#c8ccd8', d), lw * 0.6, { taper: false });
            // the stair's tank house and a water tank on the roof, the balconies' rails on the face
            const tk = [b.x + b.w * 0.2, h + 0.9, b.z];
            K.fill([[tk[0] - 1.2, h + 0.9, z1 - 1], [tk[0] + 1.2, h + 0.9, z1 - 1], [tk[0] + 1.2, h + 3.2, z1 - 1], [tk[0] - 1.2, h + 3.2, z1 - 1]], ncol(wall, d, 0.92));
            if (s > 1.6) {
                for (let f = 1; f < b.floors; f++) { const y = f * 3 + 1.0; K.line([x0 + 0.3, y, z1 + 0.05], [x1 - 0.3, y, z1 + 0.05], ncol('#b6bccc', d), lw * 0.7, { taper: false, alpha: 0.9 }); K.line([x0 + 0.3, y - 1.0, z1 + 0.05], [x1 - 0.3, y - 1.0, z1 + 0.05], dark, lw * 0.5, { taper: false, alpha: 0.6 }); }
                K.fill([[tk[0] + 1.6, h + 0.9, z1 - 2], [tk[0] + 3.2, h + 0.9, z1 - 2], [tk[0] + 3.2, h + 2.6, z1 - 2], [tk[0] + 1.6, h + 2.6, z1 - 2]], ncol('#8a94a8', d, 0.95));
            }
        } else {
            const roof = TOWN_T.roofs[b.roof], r = b.rise;
            if (b.axis === 'z') {
                K.fill([[riv, h, z0], [riv, h, z1], [b.x, h + r, z1], [b.x, h + r, z0]], ncol(roof, d, 1.25));
                K.fill([[x0, h, z1], [x1, h, z1], [b.x, h + r, z1]], ncol(wall, d, 1.04));
                if (s > 1.4) { K.line([x0 - 0.3, h, z1 + 0.1], [b.x, h + r + 0.1, z1 + 0.1], dark, lw * 0.8, { taper: false }); K.line([b.x, h + r + 0.1, z1 + 0.1], [x1 + 0.3, h, z1 + 0.1], dark, lw * 0.8, { taper: false }); }
            } else {
                K.fill([[x0, h, z1], [x1, h, z1], [x1, h + r, b.z], [x0, h + r, b.z]], ncol(roof, d, 1.3));
                K.fill([[riv, h, z0], [riv, h, z1], [riv, h + r, b.z]], ncol(wall, d, 0.9));
                if (s > 1.4) { K.line([x0 - 0.3, h, z1 + 0.3], [x1 + 0.3, h, z1 + 0.3], dark, lw, { taper: false }); K.line([x0, h + r, b.z], [x1, h + r, b.z], ncol('#aab0c4', d), lw * 0.7, { taper: false }); }
            }
        }
        // lit windows on the face to us: about one in three, most warm, some the cool of a tube,
        // a few with a curtain half across; the dark ones a shade darker than the wall
        const r = P.rng('nw' + b.seed), per = b.flat ? 3 : 2.8, nk = Math.max(1, Math.round(b.w / 3.2));
        for (let f = 0; f < b.floors; f++) for (let k = 0; k < nk; k++) {
            const on = r() < 0.38, warm = r() < 0.78, cur = r();
            const wx = x0 + (k + 0.3) * (b.w / nk), wy = 1 + f * per, ww = Math.min(1.4, b.w / nk * 0.55);
            const pts = [[wx, wy + 1.2, z1 + 0.02], [wx + ww, wy + 1.2, z1 + 0.02], [wx + ww, wy, z1 + 0.02], [wx, wy, z1 + 0.02]];
            if (!on) { if (s > 1.2) K.fill(pts, dark, 0.7); continue; }
            K.fill(pts, warm ? NO.win : NO.winCool, 0.95);
            if (s > 2 && cur < 0.45) K.fill([[wx, wy + 1.2, z1 + 0.03], [wx + ww * 0.45, wy + 1.2, z1 + 0.03], [wx + ww * 0.45, wy, z1 + 0.03], [wx, wy, z1 + 0.03]], warm ? C('#e8a070') : C('#b8c8b4'), 0.9);
            if (s > 3) K.line([wx + ww / 2, wy, z1 + 0.04], [wx + ww / 2, wy + 1.2, z1 + 0.04], dark, lw * 0.5, { taper: false, alpha: 0.7 });
            if (s > 1) { const q = c.pt([wx + ww / 2, wy + 0.6, z1]); LIT.push([q[0], q[1], Math.max(2, s * 1.2), warm ? NO.win : NO.winCool, 0.25]); }
        }
    }
    function levee(g, c, side, t) {
        const K = kit(g, c), zs = [];
        for (let z = 140; z >= -420; z -= z > 0 ? 10 : 20) zs.push(z);
        const X = (x, z) => side * x + (side > 0 ? OFFZ(z) : 0);
        // landward slope, crest path, the grass slope to the river, the revetment: each strip in
        // lengths, each length's paint hazed by its distance
        const strips = [
            [[41, 0.8], [36, 0.8], '#3c5a4a', 0.85, 'land'],
            [[36, 0.8], [29.5, CREST.y], '#3c5a4a', 0.95, 'back'],
            [[29.5, CREST.y], [26, CREST.y], '#7a8090', 1.05, 'crest'],
            [[26, CREST.y], [22.6, 3.2], '#4a6a54', 1.1, 'slope'],
            [[22.6, 3.2], [20, 0], '#6a7088', 0.95, 'rev'],
        ];
        for (const [a, b, hex, k, nm] of strips) for (let i = 0; i < zs.length - 1; i++) {
            const za = zs[i], zb = zs[i + 1], zm = (za + zb) / 2;
            const pts = [[X(a[0], za), a[1], za], [X(a[0], zb), a[1], zb], [X(b[0], zb), b[1], zb], [X(b[0], za), b[1], za]];
            const p2 = K.poly(pts);
            if (p2.length < 3) continue;
            const col = ncol(hex, c.dist([X(a[0], zm), a[1], zm]), k);
            flat(g, p2, col);
            g.strokeStyle = css(col); g.lineWidth = 0.8; P.path(g, p2); g.stroke();
        }
        // the revetment's courses and the high-water line; grass tufts on the slope
        for (let k = 1; k < 4; k++) { const y = k * 0.8, xx = 20 + 2.6 * (y / 3.2); for (let z = 130; z > -300; z -= 20) K.line([X(xx, z), y, z], [X(xx, z - 20), y, z - 20], ncol('#3a4058', c.dist([X(xx, z), y, z])), Math.max(0.6, c.scaleAt([X(xx, z), y, z]) * 0.06), { alpha: 0.7, taper: false }); }
        const r = P.rng('tufts' + side);
        for (let i = 0; i < 160; i++) {
            const z = 130 - r() * 420, x = 22.8 + r() * 3.1, y = 3.2 + (x - 22.6) / 3.4 * 4.3, p = [X(x, z), y, z];
            if (c.depth(p) < 5) continue;
            const q = c.pt(p), s = c.scaleAt(p);
            if (q[0] < -20 || q[0] > W + 20) continue;
            P.stroke(g, [[q[0], q[1]], [q[0] + s * 0.1 * (r() - 0.5), q[1] - s * (0.25 + r() * 0.3)]], Math.max(0.6, s * 0.06), ncol(r() < 0.5 ? '#5a7a60' : '#2e4a3e', c.dist(p), 1.1), { alpha: 0.8, seed: i });
        }
        // the crest path's rail on the river's side (posts and two rails)
        for (const y of [CREST.y + 1.1, CREST.y + 0.6]) for (let z = 120; z > -420; z -= 30) K.line([X(26.2, z), y, z], [X(26.2, z - 30), y, z - 30], tgt('#6a7088'), Math.max(0.6, c.scaleAt([X(26.2, z), y, z]) * 0.05), { taper: false, alpha: 0.9 });
        for (let z = 120; z > -420; z -= 3) { const p = [X(26.2, z), CREST.y, z]; if (c.depth(p) < 6) continue; const s = c.scaleAt(p); if (s < 0.6) continue; K.line(p, [p[0], CREST.y + 1.1, z], tgt('#6a7088'), Math.max(0.5, s * 0.06), { taper: false }); }
    }
    function plain(g, c) {
        const K = kit(g, c), pts = [];
        for (let z = -15; z >= -420; z -= 15) pts.push([-20, PLAIN, z]);
        for (let z = -420; z <= -15; z += 15) pts.push([-20 + OFFZ(z), PLAIN, z]);
        const p2 = K.poly(pts);
        if (p2.length >= 3) P.grade(g, p2, c.pt([0, PLAIN, -60]), c.pt([0, PLAIN, -300]), [ncol('#46604e', 90), ncol('#46604e', 180), ncol('#46604e', 300)], { seed: 'plain', wob: 0.3, streak: 0.5, dir: 0 });
        // the ground's backstop and its lamp (town.js: the stair's lamp at the ground)
        const lp = [-19.8, PLAIN + 4.3, -200.2], q = c.pt(lp), s = c.scaleAt(lp);
        if (c.depth(lp) > 5) {
            K.line([-20.7, PLAIN, -200.2], [-20.7, PLAIN + 4.4, -200.2], tgt('#5f6f86'), Math.max(0.6, s * 0.12), { taper: false });
            P.glow(g, q[0], q[1] + s * 2.5, s * 6, s * 3, NO.lampHalo, 0.35, 'screen');
            P.dab(g, q[0], q[1], Math.max(1.6, s * 0.4), Math.max(1.2, s * 0.25), 0, NO.lampCore);
            // the backstop's net, a faint lattice against the dark field
            for (let k = 0; k < 5; k++) K.line([-16 + k * 1.6, PLAIN, -210 + k * 1.2], [-16 + k * 1.6, PLAIN + 5.4, -210 + k * 1.2], tgt('#7c8398'), Math.max(0.5, s * 0.06), { taper: false, alpha: 0.7 });
        }
    }
    // the crest's lamps (town.js: every 36 m or so upstream on the left crest, the lamp head
    // 4.5 m over the path, leaning out over the path) and their pools on the path
    const CLAMPS = [-238, -202, -166, -130, -94, -50, -14, 14];
    function crestLamps(g, c, t) {
        const K = kit(g, c);
        for (const z of CLAMPS) {
            const base = [-29.8, CREST.y, z], head = [-28.8, CREST.y + 4.5, z];
            if (c.depth(head) < 4) continue;
            const q = c.pt(head), s = c.scaleAt(head);
            if (q[0] < -40 || q[0] > W + 40) continue;
            K.line(base, [-29.8, CREST.y + 4.6, z], tgt('#5f6f86'), Math.max(0.6, s * 0.13), { taper: false });
            K.line([-29.8, CREST.y + 4.6, z], head, tgt('#5f6f86'), Math.max(0.5, s * 0.08), { taper: false });
            const pool = K.poly([[-31, CREST.y + 0.02, z - 3], [-26.5, CREST.y + 0.02, z - 3], [-26.5, CREST.y + 0.02, z + 3], [-31, CREST.y + 0.02, z + 3]]);
            if (pool.length >= 3) P.soft(g, 3, (gg) => { P.path(gg, pool); gg.fillStyle = css(NO.lampHalo, 0.35); gg.fill(); }, { op: 'screen' });
            P.glow(g, q[0], q[1], s * 2.6, s * 2.2, NO.lampHalo, 0.5, 'screen');
            P.dab(g, q[0], q[1], Math.max(1.8, s * 0.5), Math.max(1.3, s * 0.3), 0, NO.lampCore, { seed: z });
            if (s > 3) CelFilm.sparkle(g, q[0], q[1], s * 2.6, t, { color: '#f4f8e8', alpha: 0.55, twinkle: 0.4, seed: 900 + z });
        }
    }
    // the water: dark near, the far reach holding the horizon's glow; the lights' columns
    // (each the light's mirror image, stretched by the ripples into a stack of short dashes that
    // shimmer on twos); the aurora's green on the far water; ripples near, world-anchored
    function water(g, c, t, o) {
        const K = kit(g, c), pts = [];
        for (let z = 146; z >= -420; z -= 10) pts.push([-RIVER + OFFZ(z), 0, z]);
        for (let z = -420; z <= 146; z += 10) pts.push([RIVER + OFFZ(z), 0, z]);
        const p2 = K.poly(pts);
        if (p2.length < 3) return;
        const v = c.view;
        P.grade(g, p2, [0, v.cy], [0, v.cy + 140], [NO.waterFar, mix(NO.waterFar, NO.water, 0.5), NO.water, tone(NO.water, -0.03)], { seed: 'nwater', wob: 0.2, streak: 0.6, dir: 0 });
        g.save();
        P.path(g, p2);
        g.clip();
        // the aurora's green on the far water, faint
        if (o.aurora !== false && !o.sky) P.glow(g, W / 2, v.cy + 10, W * 0.6, 18, tgt('#5fae86'), 0.22, 'screen');
        // the columns of the lights: the crest lamps, the ground's lamp, the brightest windows
        const tt = twos(t), lights = CLAMPS.map((z) => [-28.8, CREST.y + 4.5, z, 1, NO.lamp]).concat([[-19.8, PLAIN + 4.3, -200.2, 0.8, NO.lamp]]);
        for (const b of plots()) if (!b.tree && b.flat && b.z < 60 && Math.abs(b.x) < 120) lights.push([b.x + (b.x < 0 ? b.w / 2 : -b.w / 2), b.hgt - 1.5, b.z + b.d / 2, 0.55, NO.win]);
        for (const [x, y, z, k, col] of lights) {
            const m = [x, -y, z], q = c.pt(m), s = c.scaleAt(m);
            if (c.depth(m) < 5 || q[0] < -30 || q[0] > W + 30) continue;
            // the mirror ray must meet water
            const e = c.eye, u = e[1] / (e[1] + y), hx = e[0] + (x - e[0]) * u, hz = e[2] + (z - e[2]) * u;
            if (hx < -RIVER + OFFZ(hz) || hx > RIVER + OFFZ(hz)) continue;
            const r = P.rng('col' + x + z + '/' + Math.floor(tt * 12)), n = 7 + Math.floor(s * 2), len = Math.max(18, s * y * 1.5);
            for (let i = 0; i < n; i++) {
                const f = (i + r()) / n, yy = q[1] - len * 0.35 + len * f, wd = Math.max(2, s * (0.8 + 1.6 * r()) * (1 - Math.abs(f - 0.35))), xx = q[0] + (r() - 0.5) * s * 0.6;
                P.dab(g, xx, yy, wd, Math.max(1, s * 0.12), 0, col, { alpha: (0.35 + 0.45 * r()) * k * (1 - f * 0.7), seed: i });
            }
            P.glow(g, q[0], q[1], s * 1.2, len * 0.5, col, 0.12 * k, 'screen');
        }
        // ripples: short level strokes on the water, anchored in the river, lighter far off
        const rr = P.rng('ripples');
        for (let i = 0; i < 260; i++) {
            const z = 140 - Math.pow(rr(), 0.7) * 380, x = -RIVER + OFFZ(z) + rr() * 2 * RIVER, p = [x, 0, z];
            if (c.depth(p) < 10) continue;
            const q = c.pt(p), s = c.scaleAt(p), L = s * (1.5 + rr() * 3);
            if (q[0] < -20 || q[0] > W + 20 || q[1] < v.cy) continue;
            P.rule(g, [q[0] - L / 2, q[1]], [q[0] + L / 2, q[1]], rr() < 0.5 ? NO.waterGlint : tone(NO.water, -0.05), Math.max(0.6, s * 0.08), { alpha: 0.35 + 0.3 * rr(), dry: 0.2 });
        }
        g.restore();
    }
    // The near truss: posts (the end and middle posts heavier) and diagonals, 1.3 m from the
    // glass, so near that each crosses the window in a couple of frames: painted as the camera's
    // smear of it (the member's own colour where it covers the whole exposure, fading to nothing
    // over the distance it moves in half a frame), its face to the train taking the car's light
    // (warm), its flanges' edges dark. A rivet row and the brace's gusset where it is wide.
    function truss(g, c, t, o) {
        const zp = TRUSS.z, v = o.run?.v ?? RUN.v, sm = v / 48;
        const mem = [];
        for (let i = 0; i <= TRUSS.n; i++) {
            const x = TRUSS.x0 + i * TRUSS.panel, pier = i === 0 || i === TRUSS.n || i === TRUSS.n / 2;
            mem.push({ a: [x, TRUSS.y0, zp], b: [x, TRUSS.y1, zp], w: pier ? 0.5 : 0.34, post: true });
            if (i < TRUSS.n) { const up = (i + (i >= TRUSS.n / 2 ? 1 : 0)) % 2 === 0; mem.push({ a: [x, up ? TRUSS.y0 : TRUSS.y1, zp], b: [x + TRUSS.panel, up ? TRUSS.y1 : TRUSS.y0, zp], w: 0.3 }); }
        }
        // the lower chord along the bottom of the window (below the sill most of the time)
        const lc = [c.pt([c.xc + 40, TRUSS.y0 + 0.35, zp]), c.pt([c.xc - 40, TRUSS.y0 + 0.35, zp])], sC = c.scaleAt([c.xc, TRUSS.y0, zp]);
        P.rule(g, lc[0], lc[1], mix(NO.steelDark, NO.steel, 0.5), sC * 0.7, { taper: false, wob: 0.2 });
        P.rule(g, [lc[0][0], lc[0][1] - sC * 0.3], [lc[1][0], lc[1][1] - sC * 0.3], NO.steelLit, sC * 0.08, { taper: false, alpha: 0.7 });
        for (const m of mem) {
            const A = c.pt(m.a), Bp = c.pt(m.b), s = c.scaleAt([m.a[0], 14.3, zp]), wd = m.w * s, mv = sm * s;
            if (Math.max(A[0], Bp[0]) < -wd - mv || Math.min(A[0], Bp[0]) > W + wd + mv) continue;
            const dx = Bp[0] - A[0], dy = Bp[1] - A[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
            // the band the member sweeps across in the exposure, as a soft-edged shape
            const blur = clamp(mv * Math.abs(nx) * 0.16, 0.8, 12);
            const band = (k0, k1) => [[A[0] + nx * wd * k0, A[1] + ny * wd * k0], [Bp[0] + nx * wd * k0, Bp[1] + ny * wd * k0], [Bp[0] + nx * wd * k1, Bp[1] + ny * wd * k1], [A[0] + nx * wd * k1, A[1] + ny * wd * k1]];
            P.soft(g, blur, (gg) => {
                flat(gg, band(-0.5, 0.5), NO.steel);
                flat(gg, band(-0.3, 0.25), NO.steelLit);
                flat(gg, band(0.36, 0.5), NO.steelDark);
                flat(gg, band(-0.5, -0.42), NO.steelDark);
                // the rivets down the lit face, the lattice of a post (its battens), a gusset at the chord
                if (m.post) for (let k = 1; k < 12; k++) { const u = k / 12, X = lerp(A[0], Bp[0], u), Y = lerp(A[1], Bp[1], u); flat(gg, [[X - wd * 0.3, Y], [X + wd * 0.25, Y - wd * 0.35], [X + wd * 0.25, Y - wd * 0.28], [X - wd * 0.3, Y + wd * 0.07]], NO.steelDark, 0.6); }
                else for (let k = 1; k < 18; k++) { const u = k / 18, X = lerp(A[0], Bp[0], u) + nx * wd * 0.1, Y = lerp(A[1], Bp[1], u) + ny * wd * 0.1; P.dab(gg, X, Y, wd * 0.06, wd * 0.06, 0, NO.steelDark, { seed: k }); }
            });
        }
        // the walkway lamps under the sill: their glow comes up into the window as each passes
        for (let i = 0; i <= TRUSS.n; i += 2) {
            const p = [TRUSS.x0 + i * TRUSS.panel, TRUSS.lamp.y, TRUSS.lamp.z], q = c.pt(p), s = c.scaleAt(p);
            if (q[0] < -s * 3 || q[0] > W + s * 3) continue;
            P.glow(g, q[0], q[1], s * 1.6, s * 1.4, NO.walkLamp, 0.55, 'screen');
            P.glow(g, q[0], q[1] - s * 0.5, s * 0.6, s * 0.9, NO.walkLamp, 0.5, 'screen');
        }
    }

    // ---- the light of the passing lamps inside the car (the sweeps)
    // Each walkway lamp shines up through the window's panes: a pane's corners projected from
    // the lamp onto the ceiling make a patch of light there, which runs across the ceiling the
    // other way as the lamp goes by. On a point (the cast), the light is how much of the
    // panes the point sees the lamp through.
    function lampsNear(t, o = {}) {
        const xc = trainX(t, o), out = [];
        for (let i = 0; i <= TRUSS.n; i += 2) {
            const tx = TRUSS.x0 + i * TRUSS.panel, X = xc - tx;
            if (Math.abs(X) > 9) continue;
            out.push([X, TRUSS.lamp.y - FLOOR_Y, CAR_Z - TRUSS.lamp.z]);
        }
        return out;
    }
    const PANES = WINS.flatMap(([x0, x1]) => { const xm = (x0 + x1) / 2; return [[x0 + 0.045, xm - 0.018], [xm + 0.018, x1 - 0.045]]; });
    function sweepAt(x, y, z, t, o = {}) {
        let k = 0;
        for (const L of lampsNear(t, o)) {
            // where the ray from the lamp to the point crosses the glass's plane
            const u = (L[2] - GZ) / (L[2] - z);
            if (u <= 0 || u >= 1) continue;
            const gx = L[0] + (x - L[0]) * u, gy = L[1] + (y - L[1]) * u;
            if (gy < WY[0] + 0.06 || gy > WY[1] - 0.05) continue;
            let inP = 0;
            for (const [a, b] of PANES) { const e = Math.min(gx - a, b - gx); if (e > 0) inP = Math.max(inP, clamp(e / 0.03)); }
            if (inP <= 0) continue;
            const d = Math.hypot(x - L[0], y - L[1], z - L[2]);
            k += inP * clamp(2.2 / (d * d));
        }
        return clamp(k);
    }
    function sweeps(g, view, t, o = {}) {
        const c = cam(view);
        g.save();
        g.globalCompositeOperation = 'screen';
        for (const L of lampsNear(t, o)) for (const [a, b] of PANES) {
            // the pane's corners projected from the lamp onto the ceiling (y = CEIL) and cut to it
            const corner = (x, y) => { const s = (CEIL - L[1]) / (y - L[1]); return [L[0] + (x - L[0]) * s, CEIL, L[2] + (GZ - L[2]) * s]; };
            const pts = [corner(a, WY[1] - 0.05), corner(b, WY[1] - 0.05), corner(b, WY[0] + 0.06), corner(a, WY[0] + 0.06)].map((p) => [p[0], p[1], Math.max(-CARH, Math.min(CARH, p[2]))]);
            const d = Math.hypot(L[0] - (a + b) / 2, CEIL - L[1], L[2] - 1);
            const al = clamp(2.6 / (d * d)) * 0.55;
            const sp = boxed(c.poly(pts.map((p) => [p[0], p[1] - 0.005, p[2]])));
            if (sp.length < 3 || al < 0.02) continue;
            P.soft(g, 6, (gg) => { P.path(gg, sp); gg.fillStyle = css(NO.walkLamp, al); gg.fill(); }, { op: 'screen' });
            // the same light on the rack's pipes and the ads' lower rail where it crosses them
            const ra = [L[0] + (a - L[0]) * ((RACK.y - L[1]) / (WY[1] - L[1])), L[0] + (b - L[0]) * ((RACK.y - L[1]) / (WY[1] - L[1]))];
            const q0 = c.pt([ra[0], RACK.y + 0.01, RACK.z0]), q1 = c.pt([ra[1], RACK.y + 0.01, RACK.z0]);
            P.rule(g, q0, q1, NO.walkLamp, 3, { alpha: al * 0.8 });
        }
        g.restore();
    }
    // the light on a point in the car (car metres), at t: the tubes' cool white, and the warm
    // sweep of a passing lamp through the panes. { col, k } as the crossing's lights, with mul
    // (the tubes' tint, a multiplier) and add (0…255, the sweep's light to add) besides.
    function trainLight(x, y, z, t, o = {}) {
        const k = sweepAt(x, y, z, t, o);
        const tube = [0.98, 1.0, 0.985];
        return { col: NO.walkLamp, k, mul: tube, add: NO.walkLamp.map((v) => v * k * 0.55), tube: TR.tube };
    }
    // one tube near its end blinks now and then (on twos): a second thing alive in the car
    function tubeLife(g, view, t) {
        const c = cam(view), d = Math.floor(t * 12 + 1e-6), cyc = d % 41;
        const off = cyc === 3 || cyc === 4 || cyc === 7 || (cyc === 9 && d % 2 === 0);
        if (!off) return;
        const x = TUBES.x[3], a = c.pt([x - TUBES.len / 2, TUBES.y, TUBES.z]), b = c.pt([x + TUBES.len / 2, TUBES.y, TUBES.z]), w = clamp(c.scaleAt([x, TUBES.y, TUBES.z]) * 0.03, 2, 14);
        P.tube(g, a, b, w, { on: cyc === 7 ? 0.35 : 0.08, seed: 'ttoff' });
        P.glow(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 30, Math.abs(b[0] - a[0]) * 0.7, 80, TR.ceilShade, 0.25, 'multiply');
    }
    // the straps on both rails, swinging with the car's roll (each its own lag)
    function straps(g, view, t, o = {}) {
        const c = cam(view), sw = sway(t, o);
        for (const side of [1, -1]) for (const [i, x] of STRAP.xs.entries()) {
            if (o.straps && o.straps[side > 0 ? 'far' : 'near'] && o.straps[side > 0 ? 'far' : 'near'].includes(i)) continue;
            const z = STRAP.z * side, top = [x, STRAP.y, z];
            if (c.depth(top) < 0.25) continue;
            const ph = i * 0.7 + (side > 0 ? 0 : 2), ang = sw.roll * 9 + 0.05 * Math.sin(twos(t) * 2.4 + ph) * (0.6 + 0.4 * h1(7, i));
            const L = STRAP.y - STRAP.grip, sw2 = [Math.sin(ang) * L, -Math.cos(ang) * L];
            // the belt from the rail's clamp to the ring (it swings across the car: in z)
            const bot = [x, STRAP.y + sw2[1], z + sw2[0]], A = c.pt(top), Bq = c.pt(bot), s = c.scaleAt(bot);
            const wB = clamp(s * 0.024, 1.2, 16);
            P.dab(g, A[0], A[1] + wB * 0.4, wB * 1.6, wB * 1.2, 0, TR.alu, { seed: i });
            P.stroke(g, [A, [lerp(A[0], Bq[0], 0.5), lerp(A[1], Bq[1], 0.5)], Bq], wB, TR.strapShade, { t0: 1, t1: 1, seed: 'belt' + i + side });
            P.stroke(g, [A, Bq].map(([X, Y]) => [X - wB * 0.12, Y]), wB * 0.6, TR.strap, { t0: 1, t1: 1, seed: 'beltL' + i + side });
            // the band of an ad printed on the belt (every other strap)
            if (i % 2 === 0) { const m0 = [lerp(A[0], Bq[0], 0.55), lerp(A[1], Bq[1], 0.55)], m1 = [lerp(A[0], Bq[0], 0.78), lerp(A[1], Bq[1], 0.78)]; P.stroke(g, [m0, m1], wB * 0.9, [TR.green, TR.blue, TR.red][(i / 2) % 3], { t0: 1, t1: 1, seed: 'band' + i + side }); }
            // the ring: a white triangle-round grip, seen nearly edge-on as it hangs across
            const rr = clamp(s * 0.055, 2.5, 40), turn = Math.abs(Math.cos(ang * 3 + ph)) * 0.35 + 0.25;
            g.save();
            g.translate(Bq[0], Bq[1] + rr);
            g.lineWidth = clamp(s * 0.016, 1, 10);
            g.strokeStyle = css(TR.strapShade);
            g.beginPath(); g.ellipse(0, 0, rr * turn, rr, 0, 0, Math.PI * 2); g.stroke();
            g.lineWidth *= 0.55;
            g.strokeStyle = css(TR.strap);
            g.beginPath(); g.ellipse(-rr * turn * 0.12, -rr * 0.05, rr * turn, rr, 0, Math.PI * 1.1, Math.PI * 2.2); g.stroke();
            g.restore();
            P.dab(g, Bq[0], Bq[1] + wB * 0.3, wB * 1.3, wB * 1.1, 0, TR.strapShade, { seed: i + 30 });
        }
    }

    // ================================================================== (placeholders filled below)
    const VIEWS = { ...TVIEWS };
    const cams = {};
    function cam(view) {
        if (cams[view]) return cams[view];
        const v = VIEWS[view];
        const c = P.camera({ eye: v.eye, target: v.target ?? [v.eye[0], v.eye[1], v.eye[2] + 1], level: v.level ?? !v.target, f: v.f, cx: v.cx, cy: v.cy });
        c.marks = v.marks;
        c.viewName = view;
        return (cams[view] = c);
    }
    /** A place of a view's plan on its screen: { x, y, s (logical units a metre there) }. */
    const at = (view, x, y, z) => { const p = cam(view).P({ x, y, z }); return { x: p.x, y: p.y, s: p.s }; };

    function backTrain(g, env, view, t, o) {
        const c = cam(view);
        outside(g, env, view, t, o);
        if (o.glass) { g.save(); g.beginPath(); for (const q of glassOf(view)) { g.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); } g.clip(); o.glass(g, c); g.restore(); }
        g.save();
        g.globalCompositeOperation = 'screen';
        g.globalAlpha = o.reflection ?? 0.45;
        Motion.sprite('night/train/refl/' + view, FULL, env.k, (gg) => { gg.save(); gg.beginPath(); for (const q of glassOf(view)) { gg.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) gg.lineTo(q[i][0], q[i][1]); gg.closePath(); } gg.clip(); gg.fillStyle = '#000'; gg.fillRect(0, 0, W, H); paintReflection(gg, view); gg.restore(); }).draw(g);
        g.restore();
        // (the reflection is laid as light: what is bright in the car shows in the dark glass)
        Motion.sprite('night/train/grime/' + view, FULL, env.k, (gg) => paintGrime(gg, view)).draw(g);
        Motion.sprite('night/train/' + view, FULL, env.k, (gg) => paintTrain(gg, view)).draw(g);
        sweeps(g, view, t, o);
        if (o.life !== false) tubeLife(g, view, t);
        if (o.between) o.between(g, c);
        return c;
    }

    function back(g, env, view, t = 0, o = {}) {
        const v = VIEWS[view];
        if (v.kind === 'train') return backTrain(g, env, view, t, o);
    }
    function fore(g, env, view, t = 0, o = {}) {
        const v = VIEWS[view];
        if (v.kind === 'train') straps(g, view, t, o);
    }
    function light(view, x, y, z, t = 0, o = {}) {
        const v = VIEWS[view];
        if (v.kind === 'train') return trainLight(x, y, z, t, o);
        return { col: [255, 255, 255], k: 0, mul: [1, 1, 1], add: [0, 0, 0] };
    }

    return {
        VIEWS, cam, at, back, fore, light,
        // the train
        trainLight, trainX, sway, toTown, TRAIN: { SEAT, WINS, WY, GZ, RACK, STRAP, TUBES, PANEL, DOOR, RUN, TRUSS, glass: glassOf },
    };
})();
