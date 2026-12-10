// i-ran · the four new places of the solo (bars 117–131), painted as 1990s anime backgrounds:
// the last train, the crane game, the photo booth and the rooftop. Global: Night. Needs CelPaint,
// CelFilm, Song and sets/sky.js (Sky); the rooftop's town is sets/town.js's painting (Town, with
// sets/crossing.js for its night grade): its painter is lent one more camera (VIEWS.roof.town).
//
// The manner is the video shop's and the crossing's: opaque paint that drifts, edges ruled by
// hand, many small things each its own painting, nothing grey and nothing black; the cels that
// move (the claw and the gull it catches, the strip) are cels, with the ink line. Every ad,
// maker, name and plush is our own. Colours are written as they land before the film's finish
// (CelFilm.post with the film's look, 'cel' since round 35, as for every set of the film).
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
    const tgt = (hex) => C(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint(hex, 'cel') : hex);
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
    // the paint's mottle (P.mottle) on a painting with holes in it: soft-light would fill the
    // holes with its grey, so the painting's own alpha is put back after it
    function mottleKeep(g, seed, o) {
        const cv = g.canvas, cp = document.createElement('canvas');
        cp.width = cv.width; cp.height = cv.height;
        cp.getContext('2d').drawImage(cv, 0, 0);
        P.mottle(g, seed, o);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'destination-in'; g.drawImage(cp, 0, 0); g.restore();
    }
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
        '→': '10,50 88,50|64,26 88,50 64,74', '←': '90,50 12,50|36,26 12,50 36,74', '↓': '50,8 50,90|26,66 50,90 74,66', '¥': '22,10 50,50 78,10|50,50 50,92|26,56 74,56|26,72 74,72',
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
        // (the lens and the horizon's height are the target still's of this shot, measured on its
        // window: 347 high from y 395, where a 860 lens at cy 575 gave 312 from 388. The cast's
        // traced cels then sit on this bench at the still's own size.)
        train: { kind: 'train', eye: [0, 1.18, -0.92], f: 958, cx: 720, cy: 603, marks: { akane: [-0.62, SEAT.top, 1.02], riku: [0.28, SEAT.top, 0.98] } },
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
        fillR([[-4, 2.2, -CARH], [4, 2.2, -CARH], [4, 0.4, -CARH], [-4, 0.4, -CARH]], dim(TR.wall, 0.09));
        for (const x0 of [-3.6, -1.47, 0.15, 2.3]) {
            const x1 = x0 + 1.32;
            fillR([[x0, WY[1], -CARH], [x1, WY[1], -CARH], [x1, WY[0], -CARH], [x0, WY[0], -CARH]], dim(TR.alu, 0.3));
            fillR([[x0 + 0.04, WY[1] - 0.05, -CARH], [x1 - 0.04, WY[1] - 0.05, -CARH], [x1 - 0.04, WY[0] + 0.06, -CARH], [x0 + 0.04, WY[0] + 0.06, -CARH]], [0, 0, 0]);
            fillR([[(x0 + x1) / 2 - 0.02, WY[1], -CARH], [(x0 + x1) / 2 + 0.02, WY[1], -CARH], [(x0 + x1) / 2 + 0.02, WY[0], -CARH], [(x0 + x1) / 2 - 0.02, WY[0], -CARH]], dim(TR.alu, 0.3));
        }
        fillR([[-4, SEAT.backTop, -CARH + 0.02], [4, SEAT.backTop, -CARH + 0.02], [4, SEAT.top, -SEAT.back], [-4, SEAT.top, -SEAT.back]], dim(TR.moq, 0.3));
        fillR([[-4, SEAT.top, -SEAT.back], [4, SEAT.top, -SEAT.back], [4, SEAT.top, -SEAT.front], [-4, SEAT.top, -SEAT.front]], dim(TR.moqLight, 0.35));
        for (const x of [-PANEL.x, PANEL.x]) fillR([[x, 0.4, -CARH], [x, PANEL.top, -CARH], [x, PANEL.top, -0.8], [x, 0.4, -0.75]], dim(TR.panel, 0.2));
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
    let AURC = null;
    function aurora(g, v, t, a = 1, o = {}) {
        if (a <= 0.01) return;
        const tt = twos(t), pj = (az, el) => Sky.project(v, az, el), az0 = o.az ?? 180, span = o.span ?? 70, el0 = o.el ?? 3.6, hgt = o.h ?? 11, N = 180;
        const top = [], hem = [];
        for (let k = 0; k <= N; k++) {
            const az = az0 - span + (2 * span * k) / N, fold = 1.6 * Math.sin(az * 0.11 + tt * 0.35) + 0.8 * Math.sin(az * 0.27 - tt * 0.6);
            hem.push(pj(az, el0 + fold));
            top.push(pj(az, el0 + fold + hgt * (0.75 + 0.25 * Math.sin(az * 0.05 + 1))));
        }
        const g1 = tgt('#4fa07a'), g2 = tgt('#8fe0a8'), mg = tgt('#a2608c');
        // the band: a glaze from the hem up, strongest just above the hem, laid in thin strips on
        // a sheet of its own and brushed soft (no strip's edge may show where the hem folds)
        const cv = g.canvas;
        if (!AURC || AURC.width !== cv.width || AURC.height !== cv.height) { AURC = document.createElement('canvas'); AURC.width = cv.width; AURC.height = cv.height; }
        const ag = AURC.getContext('2d'), m = g.getTransform(), sk = Math.hypot(m.a, m.b);
        ag.setTransform(1, 0, 0, 1, 0, 0); ag.clearRect(0, 0, cv.width, cv.height); ag.setTransform(m);
        for (let k = 0; k < N; k++) {
            const q = [hem[k], [hem[k + 1][0] + 0.6, hem[k + 1][1]], [top[k + 1][0] + 0.6, top[k + 1][1]], top[k]];
            const hx = (hem[k][0] + hem[k + 1][0]) / 2, hy = (hem[k][1] + hem[k + 1][1]) / 2, tx = (top[k][0] + top[k + 1][0]) / 2, ty = (top[k][1] + top[k + 1][1]) / 2;
            const grd = ag.createLinearGradient(hx, hy, tx, ty);
            grd.addColorStop(0, css(g2, 0.0));
            grd.addColorStop(0.05, css(g2, 0.42 * a));
            grd.addColorStop(0.3, css(g1, 0.26 * a));
            grd.addColorStop(1, css(g1, 0));
            ag.fillStyle = grd;
            P.path(ag, q);
            ag.fill();
        }
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0); g.filter = 'blur(' + Math.max(1, Math.round(5 * sk)) + 'px)'; g.drawImage(AURC, 0, 0); g.filter = 'none';
        g.restore();
        g.save();
        g.globalCompositeOperation = 'screen';
        // a magenta fringe under the hem, very faint
        for (let k = 0; k < N; k += 6) P.glow(g, hem[k][0], hem[k][1] + 6, 26, 7, mg, 0.12 * a, 'screen');
        // the rays: thin strokes up from the hem, brighter at the foot
        const r = P.rng('aurora-rays');
        for (let k = 0; k < 90; k++) {
            const u = r(), i = Math.min(N - 1, Math.floor(u * N)), f = u * N - i, A = [lerp(hem[i][0], hem[i + 1][0], f), lerp(hem[i][1], hem[i + 1][1], f)], T2 = [lerp(top[i][0], top[i + 1][0], f), lerp(top[i][1], top[i + 1][1], f)];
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
            const dd = c.dist([X(a[0], zm), a[1], zm]), col = ncol(hex, dd, k);
            // (the near lengths painted, with their brush's streaks along the levee; the far flat)
            if (dd < 110) P.area(g, p2, col, { seed: 'lv' + nm + side + i, streak: 0.55, wob: 0.15, dir: Math.atan2(c.pt([X(a[0], zb), a[1], zb])[1] - c.pt([X(a[0], za), a[1], za])[1], c.pt([X(a[0], zb), a[1], zb])[0] - c.pt([X(a[0], za), a[1], za])[0]) });
            else flat(g, p2, col);
            g.strokeStyle = css(col); g.lineWidth = 0.8; P.path(g, p2); g.stroke();
            // the grass slopes near: mown in bands along the levee (each pass a shade lighter or
            // darker), the revetment near: its blocks' joints
            if (dd < 110 && (nm === 'slope' || nm === 'back' || nm === 'land')) {
                for (let bnd = 0; bnd < 3; bnd++) {
                    const u0 = (bnd + 0.15) / 3, u1 = (bnd + 0.55) / 3, L = (u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
                    const A0 = L(u0), A1 = L(u1), bp = K.poly([[X(A0[0], za), A0[1], za], [X(A0[0], zb), A0[1], zb], [X(A1[0], zb), A1[1], zb], [X(A1[0], za), A1[1], za]]);
                    if (bp.length >= 3) flat(g, bp, tone(col, bnd % 2 ? 0.05 : -0.04), 0.8);
                }
            }
            if (dd < 110 && nm === 'rev') for (let z = za; z > zb; z -= 2) { const off = (Math.round(z / 2) % 2) * 0.4; for (let kk = 0; kk < 4; kk++) { const y0 = kk * 0.8, y1 = y0 + 0.8, x0 = 20 + 2.6 * (y0 / 3.2), x1 = 20 + 2.6 * (y1 / 3.2); K.line([X(x0, z - off), y0, z - off], [X(x1, z - off), y1, z - off], ncol('#3a4058', dd), Math.max(0.6, c.scaleAt([X(x0, z), y0, z]) * 0.05), { alpha: 0.6, taper: false }); } }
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
        for (let i = 0; i < 700; i++) {
            const z = 140 - r() * 90, x = 22.8 + r() * 3.1, y = 3.2 + (x - 22.6) / 3.4 * 4.3, p = [X(x, z), y, z];
            if (c.depth(p) < 5) continue;
            const q = c.pt(p), s = c.scaleAt(p);
            if (q[0] < -20 || q[0] > W + 20) continue;
            const col = ncol(r() < 0.45 ? '#6a8a6c' : r() < 0.5 ? '#2e4a3e' : '#4a6a54', c.dist(p), 1.1);
            for (let bl = 0; bl < 3; bl++) P.stroke(g, [[q[0] + (bl - 1) * Math.max(1.5, s * 0.06), q[1]], [q[0] + s * 0.14 * (r() - 0.5) + (bl - 1) * Math.max(2, s * 0.09), q[1] - Math.max(3, s * (0.25 + r() * 0.3))]], Math.max(1.2, s * 0.04), col, { alpha: 0.75, seed: 'nt' + i + bl });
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
        if (p2.length >= 3) {
            g.save(); P.path(g, p2); g.clip();
            // the ground's grass mown in wide passes across it, a footpath along the water, a
            // ball field's skinned infield by the backstop, the trees along its landward edge
            for (let z = -15, k = 0; z > -420; z -= 14, k++) { const b = K.poly([[-24, PLAIN + 0.01, z], [70, PLAIN + 0.01, z], [70, PLAIN + 0.01, z - 7], [-24, PLAIN + 0.01, z - 7]]); if (b.length >= 3) flat(g, b, tone(ncol('#46604e', c.dist([10, PLAIN, z])), k % 2 ? 0.045 : -0.03), 0.8); }
            const path = []; for (let z = -20; z > -420; z -= 10) path.push(c.pt([-20 + OFFZ(z) - 6, PLAIN + 0.02, z]));
            P.stroke(g, path, 2.2, ncol('#8a8a90', 160), { alpha: 0.8 });
            const inf = K.poly([[-16, PLAIN + 0.02, -205], [-4, PLAIN + 0.02, -216], [-12, PLAIN + 0.02, -228], [-22, PLAIN + 0.02, -214]]);
            if (inf.length >= 3) flat(g, inf, ncol('#8a6e5c', c.dist([-14, PLAIN, -214]), 0.95), 0.9);
            g.restore();
            const rt = P.rng('plain-trees');
            for (let i = 0; i < 14; i++) { const z = -40 - i * 26 - rt() * 10, p = [-20 + OFFZ(z) + 8 + rt() * 6, PLAIN + 3, z]; if (c.depth(p) < 5) continue; const q = c.pt(p), sc = c.scaleAt(p), q0 = c.pt([p[0], PLAIN, z]), dk = ncol('#2e4a3e', c.dist(p), 0.85);
                P.rule(g, q0, [q[0], q[1] + sc * 1.5], ncol('#3a3440', c.dist(p)), Math.max(1, sc * 0.35), { taper: false });
                for (let k = 0; k < 4; k++) P.dab(g, q[0] + (k - 1.5) * sc * 1.3, q[1] - (k % 2) * sc * 1.1 + sc * 0.3, sc * (3.2 + rt() * 1.6), sc * (2.6 + rt() * 1.2), 0, k === 3 ? ncol('#3e5a4c', c.dist(p), 0.95) : dk, { seed: 'pt' + i + k }); }
        }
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

    // ================================================================== 2. THE CRANE GAME
    // A one-player crane game of the 1990s (a UFO-catcher kind of cabinet: the published double
    // machines are 1.68 m wide, 0.86 deep and 1.99 high, so one booth's case is about 0.8 × 0.8),
    // a cabinet of our own make («ミナト»). THE PLAN (cabinet metres: x across the front, positive
    // to the player's LEFT, so that from inside, looking out, it runs to the screen's left; y up
    // from the arcade's floor; z from the front glass (0) back into the case (+), the player and
    // the arcade at −z):
    //   the case: x −0.40…0.40, z 0…0.80; its floor (the prize field) at 0.88 under a heap of
    //     plush rising to the back; the front glass from 0.95 to 1.78 between two aluminium posts
    //     that carry the edge lights (a row of coloured bulbs each, chasing); glass sides; the
    //     light box over it all (1.84: a diffuser over two tubes) and under it the gantry: two
    //     rails along x at z 0.05 and 0.75 (y 1.79), the bridge between them and its carriage
    //   the chute: the front-left corner (x 0.14…0.38, z 0.02…0.26), a hole down into the
    //     cabinet with clear acrylic walls 0.14 high on its two inner sides, printed «GET!»
    //   the claw: a housing 0.11 across and 0.12 tall on its cable, three prongs 0.14 long with
    //     rubber tips; its home over the chute at 1.60
    //   outside, under the glass: the control panel's top (0.90, sloping out to z −0.32) with the
    //     joystick (x −0.12, z −0.18; its red ball 1.0 high) and the drop button (x −0.25); the
    //     arcade beyond her: machines' lit fronts, its lamps, out of focus
    //   the cast (marks): her face pressed to the glass (x 0.0, 1.30), his hand on the ball
    // VIEW 'crane': from inside the case, low among the prizes at the back right (eye 1.0 high),
    // looking out and a little up through the glass at her face; the claw comes down between.
    const CR = {
        half: 0.4, depth: 0.8, floor: 0.88, glass: [0.95, 1.78], top: 1.84, rail: 1.79,
        chute: { x0: 0.14, x1: 0.38, z0: 0.02, z1: 0.26, wall: 1.02 },
        stick: [-0.12, 0.9, -0.18], knob: 1.0, button: [-0.25, 0.9, -0.15],
        home: [0.26, 1.6, 0.14], target: [0.0, 0.12], face: [0.0, 1.3, -0.02], mouth: [0.0, 1.255, 0],
    };
    const CT = Object.fromEntries(Object.entries({
        alu: '#c9ccc6', aluLight: '#eef0ea', aluShade: '#8e938e', aluDark: '#5f6460', frame: '#d84f6a', frameShade: '#9c3048',
        box: '#f4f2e4', boxShade: '#c9c6b4', rail: '#a9aca6', floor: '#5d4a7a', acr: '#dff4f2', acrEdge: '#9ad6d2',
        panel: '#2f3e72', panelLight: '#4c5c96', panelPrint: '#f0d060', ball: '#e04848', ballLight: '#ff9a8a', button: '#f2b030',
        housing: '#e8607e', housingShade: '#b23e5c', band: '#d84f6a', prong: '#d9b45a', prongShade: '#a6843a', tip: '#8a3a44',
        cable: '#4a4a52', ink: '#3a3236', glare: '#ffffff',
    }).map(([k, v]) => [k, C(v)]));
    // the plush: our own round animals and the film's gull as a plush (colours as they land)
    const PLUSH = {
        gull: { body: '#f6efe6', shade: '#d6c8c8', wing: '#a8b4c6', wingShade: '#8999af', beak: '#f2c46a', foot: '#ee9a80', eye: '#2c2a34' },
        chick: { body: '#f4d468', shade: '#d4a844', beak: '#ec8a48', cheek: '#ee9a7a', eye: '#2c2a34' },
        cat: { body: '#ec9a58', shade: '#c4723c', stripe: '#c86a36', belly: '#f6dcc0', nose: '#d4606a', eye: '#2c2a34' },
        bunny: { body: '#f0b4b0', shade: '#cc8a8c', ear: '#f6d2c8', nose: '#c45a6a', eye: '#2c2a34' },
        bear: { body: '#a8744c', shade: '#7c5034', muzzle: '#e6c8a0', nose: '#3a2a2c', eye: '#2c2a34' },
        whale: { body: '#6c9ac4', shade: '#4c7aa4', belly: '#e6eef0', eye: '#2c2a34', spout: '#bfe0ec' },
        seal: { body: '#c4c8ce', shade: '#9ca2ac', spot: '#a4aab4', nose: '#3a3438', eye: '#2c2a34' },
    };
    const CVIEWS = {
        crane: { kind: 'crane', eye: [-0.12, 1.12, 0.66], target: [0.02, 1.24, 0.0], f: 860, cx: 720, cy: 540, marks: { akane: CR.face, riku: [CR.stick[0], CR.knob, CR.stick[2]] } },
    };
    // the heap's top over the case's floor (higher at the back and in the right-hand corner)
    const heap = (x, z) => CR.floor + 0.01 + 0.13 * smooth(0.04, 0.7, z) + 0.025 * P.n2(31, x * 6, z * 6) + 0.025 * smooth(0.1, 0.35, -x) * smooth(0.1, 0.3, z);
    let PILE = null;
    function pile() {
        if (PILE) return PILE;
        const r = P.rng('crane/pile'), out = [], kinds = ['chick', 'cat', 'bunny', 'bear', 'whale', 'seal', 'gull', 'chick', 'bunny', 'cat'];
        for (let row = 0; row < 7; row++) for (let col = 0; col < 6; col++) {
            const x = -0.36 + col * 0.145 + (row % 2) * 0.07 + (r() - 0.5) * 0.04, z = 0.03 + row * 0.11 + (r() - 0.5) * 0.04, rad = 0.055 + r() * 0.03;
            const kind = kinds[Math.floor(r() * kinds.length)], turn = (r() - 0.5) * 1.6 + (r() < 0.18 ? Math.PI : 0), tilt = (r() - 0.5) * 0.7, seed = out.length;
            if (x > CR.chute.x0 - 0.04 && z < CR.chute.z1 + 0.04) continue;          // the chute
            if (Math.hypot(x - CR.target[0], z - CR.target[1]) < 0.13) continue;     // the gull's place
            if (Math.abs(x) > CR.half - 0.03) continue;
            out.push({ kind, x, z, y: heap(x, z) + rad * 0.55, r: rad, turn, tilt, seed });
        }
        // a second layer on the heap at the back
        for (let k = 0; k < 9; k++) {
            const x = -0.34 + r() * 0.5, z = 0.45 + r() * 0.3, rad = 0.05 + r() * 0.025;
            out.push({ kind: kinds[Math.floor(r() * kinds.length)], x, z, y: heap(x, z) + rad * 1.4, r: rad, turn: (r() - 0.5) * 1.4, tilt: (r() - 0.5) * 0.8, seed: out.length });
        }
        return (PILE = out);
    }
    // One plush, painted (the heap's, without a line): a round body lit from the light box above,
    // its pile's fuzz round the edge, the face's features by kind, a tag on some. In screen
    // terms: q its centre, R its radius on screen, turn (0 faces the camera), tilt (roll).
    function plushPaint(g, kind, q, R, turn, tilt, seed) {
        const K = PLUSH[kind], col = (k) => C(K[k]), r = P.rng('plush' + seed), face = Math.cos(turn) > 0.15, side = Math.sin(turn);
        g.save();
        g.translate(q[0], q[1]);
        g.rotate(tilt);
        const ry = kind === 'whale' || kind === 'seal' ? R * 0.78 : R * 0.92, rx = kind === 'whale' || kind === 'seal' ? R * 1.18 : R;
        // ears and tails behind the body
        if (kind === 'bunny') for (const sx of [-1, 1]) { const ex = sx * R * 0.38 - side * R * 0.2; P.dab(g, ex, -R * 1.15, R * 0.42, R * 1.05, sx * 0.18, col('body'), { seed: seed * 7 + sx }); P.dab(g, ex, -R * 1.12, R * 0.2, R * 0.75, sx * 0.18, col('ear'), { seed: seed * 7 + sx + 2 }); }
        if (kind === 'cat') for (const sx of [-1, 1]) flat(g, [[sx * R * 0.82 - side * R * 0.15, -R * 0.35], [sx * R * 0.62 - side * R * 0.15, -R * 1.08], [sx * R * 0.18 - side * R * 0.15, -R * 0.72]], col('body'));
        if (kind === 'bear') for (const sx of [-1, 1]) { P.dab(g, sx * R * 0.66 - side * R * 0.15, -R * 0.74, R * 0.5, R * 0.5, 0, col('body'), { seed: seed + sx }); P.dab(g, sx * R * 0.66 - side * R * 0.15, -R * 0.72, R * 0.26, R * 0.26, 0, col('muzzle'), { seed: seed + sx + 3 }); }
        if (kind === 'whale') flat(g, [[rx * 0.85, -R * 0.1], [rx * 1.35, -R * 0.55], [rx * 1.25, -R * 0.05], [rx * 1.4, R * 0.35], [rx * 0.9, R * 0.15]], col('shade'));
        // the body: its paint, the shade under it (the light is above), a light on its crown
        P.dab(g, 0, 0, rx * 2, ry * 2, 0, col('body'), { seed: seed * 3 });
        g.save();
        g.beginPath(); g.ellipse(0, 0, rx * 0.98, ry * 0.98, 0, 0, Math.PI * 2); g.clip();
        P.dab(g, R * 0.12, ry * 0.62, rx * 2.1, ry * 1.1, 0.1, col('shade'), { seed: seed * 3 + 1, alpha: 0.85 });
        P.dab(g, -R * 0.15, -ry * 0.55, rx * 1.0, ry * 0.55, -0.2, tone(col('body'), 0.06), { seed: seed * 3 + 2, alpha: 0.7 });
        if (kind === 'cat') for (let k = -1; k <= 1; k++) P.rule(g, [k * R * 0.3 - side * R * 0.3, -ry * 0.95], [k * R * 0.26 - side * R * 0.3, -ry * 0.55], col('stripe'), R * 0.1, { alpha: 0.9 });
        if ((kind === 'whale' || kind === 'cat' || kind === 'seal') && face) P.dab(g, -side * R * 0.3, ry * 0.45, rx * 1.2, ry * 0.7, 0, kind === 'seal' ? col('spot') : col('belly'), { seed: seed * 3 + 4, alpha: kind === 'seal' ? 0.5 : 1 });
        g.restore();
        // the fuzz: short strokes out from the rim
        for (let k = 0; k < 26; k++) {
            const a = (k / 26) * Math.PI * 2 + r() * 0.2, x0 = Math.cos(a) * rx * 0.94, y0 = Math.sin(a) * ry * 0.94, L = R * (0.06 + r() * 0.06);
            P.rule(g, [x0, y0], [x0 + Math.cos(a) * L, y0 + Math.sin(a) * L], Math.sin(a) > 0.3 ? col('shade') : col('body'), Math.max(0.7, R * 0.05), { alpha: 0.85, over: 0 });
        }
        // the face, turned with the plush
        if (face) {
            const fx = -side * R * 0.42, sq = Math.cos(turn), ey = kind === 'whale' || kind === 'seal' ? -ry * 0.05 : -ry * 0.08, es = R * 0.12;
            for (const sx of [-1, 1]) { const ex = fx + sx * R * 0.33 * sq; P.dab(g, ex, ey, es * sq + 0.8, es * 1.25, 0, col('eye'), { seed: seed + sx * 5 }); P.dab(g, ex - es * 0.25, ey - es * 0.35, es * 0.4, es * 0.4, 0, C('#f4f0e8'), { seed: seed + sx * 5 + 1 }); }
            if (kind === 'chick') { flat(g, [[fx - R * 0.12, ey + R * 0.18], [fx + R * 0.12, ey + R * 0.18], [fx, ey + R * 0.36]], col('beak')); for (const sx of [-1, 1]) P.dab(g, fx + sx * R * 0.52 * sq, ey + R * 0.25, R * 0.22, R * 0.14, 0, col('cheek'), { seed: seed + sx * 9, alpha: 0.8 }); }
            if (kind === 'cat' || kind === 'bunny') { P.dab(g, fx, ey + R * 0.2, R * 0.12, R * 0.09, 0, col('nose'), { seed: seed + 11 }); P.rule(g, [fx - R * 0.1, ey + R * 0.32], [fx, ey + R * 0.27], col('eye'), Math.max(0.6, R * 0.03)); P.rule(g, [fx, ey + R * 0.27], [fx + R * 0.1, ey + R * 0.32], col('eye'), Math.max(0.6, R * 0.03)); }
            if (kind === 'bear') { P.dab(g, fx, ey + R * 0.3, R * 0.5, R * 0.38, 0, col('muzzle'), { seed: seed + 12 }); P.dab(g, fx, ey + R * 0.22, R * 0.16, R * 0.11, 0, col('nose'), { seed: seed + 13 }); }
            if (kind === 'seal') { P.dab(g, fx, ey + R * 0.2, R * 0.13, R * 0.09, 0, col('nose'), { seed: seed + 14 }); for (const sx of [-1, 1]) for (let k = 0; k < 2; k++) P.rule(g, [fx + sx * R * 0.12, ey + R * (0.24 + k * 0.06)], [fx + sx * R * 0.4, ey + R * (0.2 + k * 0.12)], col('shade'), Math.max(0.5, R * 0.02)); }
            if (kind === 'whale') { P.rule(g, [fx - R * 0.25, ey + R * 0.25], [fx + R * 0.25, ey + R * 0.27], col('eye'), Math.max(0.6, R * 0.03)); for (const sx of [-1, 0, 1]) P.dab(g, fx + sx * R * 0.12, -ry * 1.12 - Math.abs(sx) * R * 0.05, R * 0.1, R * 0.22, sx * 0.4, col('spout'), { seed: seed + 15 + sx }); }
            if (kind === 'gull') gullFace(g, fx, ey, R, sq, seed, false);
        }
        if (kind === 'gull') for (const sx of [-1, 1]) P.dab(g, sx * rx * 0.86 - side * R * 0.2, R * 0.1, R * 0.5, R * 0.8, sx * 0.4, C(PLUSH.gull.wing), { seed: seed + sx * 21 });
        // a tag on its loop of thread, on some
        if (r() < 0.35) { const tx = rx * 0.7, ty = ry * 0.2; P.rule(g, [tx, ty], [tx + R * 0.1, ty + R * 0.25], C('#e6e0d0'), Math.max(0.5, R * 0.02)); flat(g, [[tx + R * 0.02, ty + R * 0.25], [tx + R * 0.26, ty + R * 0.2], [tx + R * 0.3, ty + R * 0.5], [tx + R * 0.06, ty + R * 0.55]], C('#e2483c')); }
        g.restore();
    }
    function gullFace(g, fx, ey, R, sq, seed, ink) {
        const K = PLUSH.gull;
        for (const sx of [-1, 1]) { const ex = fx + sx * R * 0.3 * sq; P.dab(g, ex, ey, R * 0.12 * sq + 0.8, R * 0.15, 0, C(K.eye), { seed: seed + sx * 5 }); P.dab(g, ex - R * 0.03, ey - R * 0.05, R * 0.05, R * 0.05, 0, C('#f8f4ec'), { seed: seed + sx * 5 + 1 }); }
        flat(g, [[fx - R * 0.17, ey + R * 0.12], [fx + R * 0.17, ey + R * 0.12], [fx + R * 0.05, ey + R * 0.36], [fx - R * 0.05, ey + R * 0.36]], C(K.beak));
        P.rule(g, [fx - R * 0.15, ey + R * 0.2], [fx + R * 0.15, ey + R * 0.2], tone(C(K.beak), -0.15), Math.max(0.6, R * 0.025));
        if (ink) for (const pts of [[[fx - R * 0.17, ey + R * 0.12], [fx, ey + R * 0.38], [fx + R * 0.17, ey + R * 0.12]]]) Cel.line(g, pts.map((p) => [p[0], p[1]]), { w: Cel.FINE });
    }
    // The plush gull the claw takes: a cel (it moves), drawn in its own frame: R its radius on
    // screen, rot its roll (it tumbles when it falls), squash (0: round; on landing it squashes)
    function gullCel(g, q, R, rot, squash = 0, seed = 7) {
        const K = PLUSH.gull, sy = 1 - squash * 0.25, sxk = 1 + squash * 0.2;
        g.save();
        g.translate(q[0], q[1]);
        g.rotate(rot);
        g.scale(sxk, sy);
        const E = (x, y, rx, ry, rr = 0) => Cel.ellipse(x * R, y * R, rx * R, ry * R, rr, 14);
        // the feet behind, then the wings, the body, the face
        for (const sx of [-1, 1]) Cel.piece(g, { shape: E(sx * 0.32, 0.86, 0.22, 0.13), fill: K.foot, line: { w: Cel.FINE }, seed: 'gf' + sx });
        for (const sx of [-1, 1]) Cel.piece(g, { shape: E(sx * 0.86, 0.12, 0.3, 0.52, sx * 0.45), fill: K.wing, shade: [[E(sx * 0.9, 0.3, 0.26, 0.36, sx * 0.45), K.wingShade]], line: { w: Cel.FINE }, seed: 'gw' + sx });
        Cel.piece(g, { shape: E(0, 0, 0.95, 0.9), fill: K.body, shade: [[E(0.18, 0.55, 0.95, 0.5, 0.1), K.shade]], seed: 'gb' });
        // the wing tips' black (as the real gull's), a seam down the front
        for (const sx of [-1, 1]) Cel.piece(g, { shape: E(sx * 1.02, 0.5, 0.12, 0.16, sx * 0.45), fill: '#39485d', line: { w: Cel.FINE }, seed: 'gt' + sx });
        Cel.line(g, [[0, -0.86 * R], [0.04 * R, -0.5 * R], [0, -0.3 * R]], { w: Cel.FINE, color: '#9a8a90' });
        gullFace(g, 0, -0.1 * R, R, 1, seed, true);
        // its tag
        Cel.piece(g, { shape: [[0.62 * R, 0.45 * R, 1], [0.9 * R, 0.38 * R, 1], [0.95 * R, 0.72 * R, 1], [0.66 * R, 0.78 * R, 1]], fill: '#e2483c', line: { w: Cel.FINE }, seed: 'gtag' });
        g.restore();
    }

    // ---- the claw's run (the play), in cabinet metres. o.claw overrides any of its times
    // (seconds of film time) and places: { start, over, down, grab, up, drop, chute, home,
    // target: [x, z], win (true: it carries the gull to the chute and lets it fall in) }.
    function clawRun(o = {}) {
        const k = o.claw ?? {}, beat = (B(120) - B(119)) / 4;
        return {
            start: k.start ?? B(119), over: k.over ?? B(119) + beat * 1.2, down: k.down ?? B(119) + beat * 2.2, grab: k.grab ?? B(119) + beat * 2.7,
            up: k.up ?? B(119) + beat * 3.4, drop: k.drop ?? B(120), chute: k.chute ?? B(120) + beat * 1.4, home: k.home ?? B(120) + beat * 2.6,
            target: k.target ?? CR.target, win: !!k.win, beat,
        };
    }
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    // the claw at t: its housing's centre, how far open its prongs are (0 shut … 1 wide), its
    // swing on the cable (radians, in x and z), and the gull: held, falling or lying
    function clawAt(t, o = {}) {
        const R = clawRun(o), T = twos(t), tg = R.target, gz = heap(tg[0], tg[1]), gR = 0.085;
        const hx = CR.home[0], hz = CR.home[2], top = CR.home[1], low = gz + gR * 1.55 + 0.07;
        let x = hx, z = hz, y = top, open = 0.25, sw = [0, 0];
        const carry = (u) => [lerp(tg[0], hx, u), lerp(tg[1], hz, u)];
        if (T < R.start) { /* at home */ }
        else if (T < R.over) { const u = ease((T - R.start) / (R.over - R.start)); x = lerp(hx, tg[0], u); z = lerp(hz, tg[1], u); sw = [0.18 * Math.sin(u * Math.PI) , 0.08 * Math.sin(u * Math.PI)]; open = 0.25; }
        else if (T < R.down) { const u = ease((T - R.over) / (R.down - R.over)); x = tg[0]; z = tg[1]; y = lerp(top, low, u); open = lerp(0.25, 1, clamp(u * 1.6)); sw = [-0.1 * Math.exp(-u * 3) * Math.cos(u * 9), 0]; }
        else if (T < R.grab) { const u = ease((T - R.down) / (R.grab - R.down)); x = tg[0]; z = tg[1]; y = low; open = lerp(1, 0.3, u); }
        else if (T < R.up) { const u = ease((T - R.grab) / (R.up - R.grab)); x = tg[0]; z = tg[1]; y = lerp(low, top - 0.06, u); open = 0.3; sw = [0.04 * Math.sin(u * 7), 0]; }
        else if (T < R.chute) { const u = ease((T - R.up) / (R.chute - R.up)); [x, z] = carry(u); y = top - 0.06 + 0.06 * u; open = T < R.drop ? 0.3 : lerp(0.3, 0.75, clamp((T - R.drop) / (R.beat * 0.25))); sw = [-0.14 * Math.sin(u * Math.PI), -0.06 * Math.sin(u * Math.PI)]; }
        else if (T < R.home) { const u = (T - R.chute) / (R.home - R.chute); x = hx; z = hz; y = top; open = u < 0.5 ? lerp(0.75, 1, u * 2) : lerp(1, 0.25, (u - 0.5) * 2); sw = [0.08 * Math.exp(-u * 3) * Math.cos(u * 10), 0]; }
        // the gull
        let gull;
        const held = (yy) => [x + Math.sin(sw[0]) * 0.02, yy - 0.1 - gR * 0.55, z];
        if (T < R.grab + R.beat * 0.2) gull = { p: [tg[0], gz + gR * 0.8, tg[1]], rot: -0.15, squash: 0, state: 'lying' };
        else if (T < R.drop || (R.win && T < R.chute)) gull = { p: held(y), rot: -0.15 + 0.2 * Math.sin(T * 9) * (T < R.up ? 0.3 : 1), squash: 0, state: 'held' };
        else {
            // let go: it falls from where it was, tumbling, bounces once on the heap and settles
            const t0 = R.win ? R.chute : R.drop, u0 = R.win ? 1 : ease((t0 - R.up) / (R.chute - R.up)), [x0, z0] = carry(u0);
            const y0 = (R.win ? top : top - 0.06 + 0.06 * u0) - 0.12 - gR * 0.6, tau = T - t0, gg = 9.8;
            if (R.win) {
                const yy = y0 - 0.5 * gg * tau * tau;
                gull = { p: [x0, yy, z0], rot: -0.15 + tau * 7, squash: 0, state: yy < CR.floor - 0.2 ? 'gone' : 'falling' };
            } else {
                const yl = heap(x0 - 0.04, z0 + 0.02) + gR * 0.8, t1 = Math.sqrt(2 * Math.max(0.01, y0 - yl) / gg), v1 = gg * t1 * 0.3, t2 = (2 * v1) / gg;
                let yy, rot, sq = 0, dx = 0;
                if (tau < t1) { yy = y0 - 0.5 * gg * tau * tau; rot = -0.15 + tau * 6; dx = -tau * 0.06; }
                else if (tau < t1 + t2) { const s2 = tau - t1; yy = yl + v1 * s2 - 0.5 * gg * s2 * s2; rot = -0.15 + t1 * 6 + s2 * 3; sq = s2 < 0.05 ? 1 - s2 / 0.05 : 0; dx = -t1 * 0.06 - s2 * 0.12; }
                else { const s3 = tau - t1 - t2; yy = yl; rot = -0.15 + t1 * 6 + t2 * 3 + (0.5 - (-0.15 + t1 * 6 + t2 * 3)) * ease(s3 / 0.4); sq = s3 < 0.06 ? 0.5 * (1 - s3 / 0.06) : 0; dx = -t1 * 0.06 - t2 * 0.12 - 0.02 * ease(s3 / 0.3); }
                gull = { p: [x0 + dx, yy, z0], rot, squash: sq, state: tau < t1 + t2 ? 'falling' : 'lying' };
            }
        }
        return { x, y, z, open, sw, gull, R };
    }
    // the claw drawn: its cable from the gantry, the housing, the three prongs (each a cel)
    function clawDraw(g, c, st, mid) {
        const hx = st.x + Math.sin(st.sw[0]) * (CR.rail - st.y) * 0.4, hz = st.z + Math.sin(st.sw[1]) * (CR.rail - st.y) * 0.4, y = st.y;
        const P0 = c.pt([st.x, CR.rail - 0.03, st.z]), Hc = c.pt([hx, y + 0.07, hz]), s = c.scaleAt([hx, y, hz]);
        // the cable (two lines: it is a twisted wire), the carriage's pulley at the top
        Cel.line(g, [P0, Hc], { w: 2.2, color: css(CT.cable) });
        P.dab(g, P0[0], P0[1], s * 0.05, s * 0.03, 0, CT.aluDark);
        // the prongs: three, around the housing's bottom; the far ones first
        const prongs = [0, 1, 2].map((i) => {
            const a = -Math.PI / 2 + (i * 2 * Math.PI) / 3, ca = Math.cos(a), sa = Math.sin(a), op = 0.15 + st.open * 0.65;
            const pts3 = [];
            for (let k = 0; k <= 6; k++) {
                const u = k / 6, out = 0.035 + Math.sin(u * Math.PI * 0.9) * 0.1 * op + u * 0.02 - u * u * 0.06 * (1 - op * 0.6), dn = 0.02 + u * 0.13;
                pts3.push([hx + ca * out, y - 0.06 - dn, hz + sa * out]);
            }
            return { pts3, d: c.depth(pts3[3]) };
        }).sort((a, b) => b.d - a.d);
        const drawProng = (pr) => {
            const pts = pr.pts3.map((p) => c.pt(p)), w = s * 0.016, L = [], Rr = [];
            for (let i = 0; i < pts.length; i++) {
                const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ww = w * (1 - i / pts.length * 0.35);
                L.push([pts[i][0] - (dy / l) * ww, pts[i][1] + (dx / l) * ww, 1]);
                Rr.push([pts[i][0] + (dy / l) * ww, pts[i][1] - (dx / l) * ww, 1]);
            }
            const shape = L.concat(Rr.reverse()).map((p) => [p[0], p[1]]);
            Cel.piece(g, { shape, fill: css(CT.prong), shade: [[Rr.map((p) => [p[0], p[1]]).concat(pts.slice().reverse().map((p) => [p[0], p[1]])), css(CT.prongShade)]], seed: 'pr' + pr.d.toFixed(2) });
            const tp = pts[pts.length - 1];
            Cel.piece(g, { shape: Cel.ellipse(tp[0], tp[1], w * 0.85, w * 0.75, 0, 10), fill: css(CT.tip), line: { w: Cel.FINE }, seed: 'tip' });
        };
        const hd = c.depth([hx, y, hz]);
        prongs.filter((p) => p.d > hd).forEach(drawProng);
        // the housing: a short drum of pink plastic with a domed lid the cable runs into, the
        // maker's name round it, and under it the chrome hub the prongs hinge on. Its rims are
        // the drum's ellipses at the camera's angle: from below (most of the run) the hub's
        // underside shows, from above the lid
        const rx = s * 0.055, top2 = c.pt([hx, y + 0.035, hz]), bot = c.pt([hx, y - 0.03, hz]), hub = c.pt([hx, y - 0.065, hz]), apex = c.pt([hx, y + 0.085, hz]);
        const elv = (y - c.eye[1]) / Math.max(0.05, Math.hypot(hx - c.eye[0], hz - c.eye[2])), ry = rx * clamp(Math.abs(elv), 0.12, 0.6), below = elv > 0, sg = below ? 1 : -1;
        const arc = (q, r, n = 12) => { const out = []; for (let k = 0; k <= n; k++) { const a = Math.PI * k / n; out.push([q[0] - Math.cos(a) * r, q[1] - sg * Math.sin(a) * ry * (r / rx)]); } return out; };
        const drum = (q0, q1, r) => arc(q0, r).concat(arc(q1, r).reverse()).map((p) => [p[0], p[1], 1]);
        // the hub (under the drum: behind its foot from above, in front of its underside from below)
        const drawHub = () => {
            Cel.piece(g, { shape: drum(bot, hub, rx * 0.62), fill: css(CT.alu), shade: [[[[bot[0] + rx * 0.15, bot[1]], [bot[0] + rx * 0.7, bot[1]], [hub[0] + rx * 0.7, hub[1]], [hub[0] + rx * 0.15, hub[1]]], css(CT.aluShade)]], seed: 'hub' });
            if (below) Cel.piece(g, { shape: Cel.ellipse(hub[0], hub[1], rx * 0.62, ry * 0.62, 0, 14), fill: css(CT.aluShade), shade: [[Cel.ellipse(hub[0], hub[1] + ry * 0.1, rx * 0.25, ry * 0.25, 0, 10), css(CT.aluDark)]], line: { w: Cel.FINE }, seed: 'hubbase' });
        };
        if (!below) drawHub();
        // the lid: a low dome over the drum's top rim (drawn first: the drum's rim crosses it)
        const lid = []; for (let k = 0; k <= 14; k++) { const a = Math.PI * k / 14; lid.push([top2[0] - Math.cos(a) * rx * 0.98, top2[1] - Math.sin(a) * (top2[1] - apex[1]) * (below ? 0.7 : 1), 1]); }
        Cel.piece(g, { shape: lid, fill: css(tone(CT.housing, 0.08)), shade: [[[[top2[0] + rx * 0.25, top2[1]], [top2[0] + rx, top2[1]], [apex[0] + rx * 0.2, apex[1]]], css(CT.housingShade)]], seed: 'lid' });
        // the drum: its shade side, a lit stripe, the name in white round its middle
        const mid0 = [lerp(top2[0], bot[0], 0.5), lerp(top2[1], bot[1], 0.5)];
        Cel.piece(g, {
            shape: drum(top2, bot, rx), fill: css(CT.housing),
            shade: [[[[top2[0] + rx * 0.35, top2[1] - ry * 2], [top2[0] + rx * 1.1, top2[1] - ry * 2], [bot[0] + rx * 1.1, bot[1] + ry * 2], [bot[0] + rx * 0.35, bot[1] + ry * 2]], css(CT.housingShade)]],
            inside: (gg) => {
                P.rule(gg, [top2[0] - rx * 0.62, top2[1] + sg * ry * 0.6 + 2], [bot[0] - rx * 0.62, bot[1] + sg * ry * 0.6 - 2], tone(CT.housing, 0.18), rx * 0.1, { alpha: 0.9, wob: 0 });
                const tq = quad([mid0[0] - rx * 0.5, mid0[1] - rx * 0.2 + sg * ry * 0.8], [mid0[0] + rx * 0.5, mid0[1] - rx * 0.2 + sg * ry * 0.8], [mid0[0] + rx * 0.5, mid0[1] + rx * 0.2 + sg * ry * 0.8], [mid0[0] - rx * 0.5, mid0[1] + rx * 0.2 + sg * ry * 0.8]);
                fitText(gg, tq, 'ミナト', 0, 0, 1, 1, C('#fff4e8'), { seed: 'mnt' });
            },
            seed: 'housing',
        });
        if (!below) Cel.piece(g, { shape: Cel.ellipse(apex[0], apex[1] + 2, rx * 0.16, ry * 0.16 + 1, 0, 10), fill: css(CT.aluDark), line: false, seed: 'eye' });
        if (below) { Cel.piece(g, { shape: Cel.ellipse(bot[0], bot[1], rx, ry, 0, 18), fill: css(CT.housingShade), line: { w: Cel.FINE }, seed: 'under' }); drawHub(); }
        if (mid) mid();
        prongs.filter((p) => p.d <= hd).forEach(drawProng);
    }
    // the light box's glow and the edge lights' chase: bulbs up both front posts and along the
    // top rail, lit in a running pattern on twos (pink, white, cyan)
    function edgeLights(g, c, t) {
        const n = 9, step = Math.floor(twos(t) * 12), cols = [C('#ff7aa8'), C('#fff2d8'), C('#7ae4e6')];
        const spots = [];
        for (const x of [-CR.half, CR.half]) for (let k = 0; k < n; k++) spots.push([x, lerp(CR.glass[0] + 0.06, CR.glass[1] - 0.05, k / (n - 1)), 0.04]);
        for (let k = 1; k < 9; k++) spots.push([lerp(CR.half, -CR.half, k / 9), CR.glass[1] + 0.025, 0.0]);
        spots.forEach((p, i) => {
            if (c.depth(p) < 0.05) return;
            const q = c.pt(p), s = c.scaleAt(p), on = (i + step) % 3 === 0, col = cols[i % 3], R = s * 0.024;
            // the socket (a chrome ring), the bulb's glass (its colour, dull when off), its glint
            P.dab(g, q[0], q[1], R * 1.35, R * 1.35, 0, CT.aluShade, { seed: 'sock' + i });
            P.dab(g, q[0], q[1], R, R, 0, on ? mix(col, C('#ffffff'), 0.35) : mix(col, C('#4a3c4c'), 0.55), { seed: i });
            if (on) P.glow(g, q[0], q[1], s * 0.07, s * 0.07, col, 0.55, 'screen');
            P.dab(g, q[0] - R * 0.2, q[1] - R * 0.22, R * 0.32, R * 0.26, 0, C('#ffffff'), { seed: i + 99, alpha: on ? 1 : 0.5 });
        });
    }
    // ---- the paintings (each cached for the view)
    // the arcade beyond the glass, out of focus: the other machines' lit fronts and marquees in a
    // row behind her, the lamps on its dark ceiling, the carpet; and in focus under the glass,
    // the control panel's top with the joystick and the drop button
    function paintArcade(g, view) {
        const c = cam(view), K = kit(g, c), r = P.rng('arcade');
        // the arcade's dark: ceiling and walls (navy, a violet haze where the machines glow)
        P.grade(g, [[0, 0], [W, 0], [W, H], [0, H]], [0, 0], [0, H], [C('#1e1c3a'), C('#2a2448'), C('#3a2a52'), C('#2a2040')], { seed: 'arc/bg', wob: 0, streak: 0.3 });
        P.soft(g, 14, (gg) => {
            // the machines' lit fronts in a row behind her (3–6 m): other crane games (a lit glass
            // box with its prizes' colours in it, edge lights up its sides, a marquee over it, the
            // cabinet's dark foot with its panel's ledge) and a video game or two (a screen)
            for (let i = 0; i < 8; i++) {
                const x = -3.3 + i * 0.95 + (r() - 0.5) * 0.12, z = -3.4 - (i % 3) * 0.8, w = 0.82, hue = i % 4, crane = i % 3 !== 1;
                const front = [C('#4a7ac4'), C('#c4487a'), C('#e0a040'), C('#40b0a8')][hue], mq = [C('#f6e080'), C('#ff8ab0'), C('#9ae8f0'), C('#fff0d8')][hue];
                const Q = (x0, y0, x1, y1, dz = 0) => K.poly([[x + x0, y0, z + dz], [x + x1, y0, z + dz], [x + x1, y1, z + dz], [x + x0, y1, z + dz]]);
                flat(gg, Q(-w / 2, 0, w / 2, 1.95), mix(front, C('#1c1a34'), 0.62));
                flat(gg, Q(-w / 2, 0.86, w / 2, 0.92, 0.02), mix(front, C('#fff0e0'), 0.25));
                if (crane) {
                    flat(gg, Q(-w * 0.44, 0.95, w * 0.44, 1.72, 0.01), mix(mq, C('#ffffff'), 0.45));
                    for (let k = 0; k < 6; k++) { const px = x + (k / 5 - 0.5) * w * 0.7, py = 1.0 + (k % 2) * 0.06, q = c.pt([px, py, z + 0.02]), sc = c.scaleAt([px, py, z]); P.dab(gg, q[0], q[1], sc * 0.16, sc * 0.12, 0, [C('#ec9a58'), C('#f4d468'), C('#6c9ac4'), C('#f0b4b0')][(k + i) % 4]); }
                    for (const sx of [-1, 1]) { const a = c.pt([x + sx * w * 0.47, 0.95, z + 0.02]), b = c.pt([x + sx * w * 0.47, 1.75, z + 0.02]); P.rule(gg, a, b, mq, Math.max(2, c.scaleAt([x, 1.3, z]) * 0.04), { taper: false, wob: 0 }); }
                } else flat(gg, Q(-w * 0.32, 1.1, w * 0.32, 1.5, 0.01), mix(front, C('#ffffff'), 0.3));
                flat(gg, Q(-w / 2, 1.78, w / 2, 2.12), mq);
            }
            // the ceiling's lamps in rows, and a strip of neon along the far wall
            for (let i = 0; i < 18; i++) { const p = [-3 + (i % 6) * 1.2, 3.0, -2 - Math.floor(i / 6) * 2.2], q = c.pt(p), s = c.scaleAt(p); if (c.depth(p) > 0.3) P.dab(gg, q[0], q[1], s * 0.3, s * 0.12, 0, C('#fff2d0'), { seed: i }); }
            const n1 = c.seg([-4, 2.5, -7], [4, 2.5, -7]);
            if (n1) P.rule(gg, n1[0], n1[1], C('#ff5a9a'), 8, { taper: false });
        });
        // the bokeh: round discs of the brightest lights, soft-edged with a brighter rim
        for (let i = 0; i < 46; i++) {
            const p = [-3 + r() * 6, 0.6 + r() * 2.4, -2.5 - r() * 4], q = c.pt(p);
            if (c.depth(p) < 0.5) continue;
            const R0 = 14 + r() * 26, col = [C('#ff8ab0'), C('#9ae8f0'), C('#f6e080'), C('#fff0d8'), C('#b08af0')][Math.floor(r() * 5)];
            g.save();
            g.globalCompositeOperation = 'screen';
            const grd = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R0);
            grd.addColorStop(0, css(col, 0.14)); grd.addColorStop(0.8, css(col, 0.2)); grd.addColorStop(0.93, css(col, 0.28)); grd.addColorStop(1, css(col, 0));
            g.fillStyle = grd;
            g.beginPath(); g.arc(q[0], q[1], R0, 0, Math.PI * 2); g.fill();
            g.restore();
        }
        // the cabinet's own front under the glass: the panel's top, sloping out to the player
        const pz0 = 0, pz1 = -0.32, py0 = 0.9, py1 = 0.86, X0 = -CR.half - 0.03, X1 = CR.half + 0.03;
        K.grade([[X0, py0, pz0], [X1, py0, pz0], [X1, py1, pz1], [X0, py1, pz1]], [0, py0, pz0], [0, py1, pz1], [CT.panel, CT.panelLight], { seed: 'crane/panel' });
        // its printed arrows and instructions (yellow on navy), and the rim
        const pq = faceQ(c, [X1, py0 - 0.005, -0.04], [X0 - X1, 0, 0], [0, -0.03, -0.24]);
        fitText(g, pq, 'レバー デ イドウ', 0.55, 0.05, 0.95, 0.3, CT.panelPrint, { seed: 'pnl1' });
        fitText(g, pq, 'ボタン デ キャッチ', 0.05, 0.05, 0.45, 0.3, CT.panelPrint, { seed: 'pnl2' });
        for (const [u, v, ch] of [[0.62, 0.55, '←'], [0.8, 0.55, '→']]) { const a = pq(u, v), b = pq(u + 0.1, v); P.rule(g, ch === '→' ? a : b, ch === '→' ? b : a, CT.panelPrint, 3); const tip = ch === '→' ? b : a, d = ch === '→' ? -1 : 1; flat(g, [tip, [tip[0] + d * 8, tip[1] - 6], [tip[0] + d * 8, tip[1] + 6]], CT.panelPrint); }
        K.line([X0, py0, pz0], [X1, py0, pz0], CT.aluLight, 3, { taper: false });
        K.line([X0, py1, pz1], [X1, py1, pz1], CT.aluShade, 4, { taper: false });
        // the drop button: a round dome, lit from inside, in its chrome ring
        const bq = c.pt([CR.button[0], CR.button[1] + 0.012, CR.button[2]]), bs = c.scaleAt(CR.button);
        P.dab(g, bq[0], bq[1] + bs * 0.006, bs * 0.085, bs * 0.04, 0, CT.aluShade, { seed: 'bring' });
        P.dab(g, bq[0], bq[1], bs * 0.07, bs * 0.034, 0, CT.button, { seed: 'bdome' });
        P.glow(g, bq[0], bq[1], bs * 0.09, bs * 0.05, CT.button, 0.5, 'screen');
        P.dab(g, bq[0] - bs * 0.015, bq[1] - bs * 0.008, bs * 0.025, bs * 0.01, 0, C('#fff2c8'), { seed: 'bhi' });
        // the joystick: its rubber boot, the shaft, the red ball (his hand will be on it)
        const sb = c.pt(CR.stick), sk = c.pt([CR.stick[0], CR.knob, CR.stick[2]]), ss = c.scaleAt(CR.stick);
        P.dab(g, sb[0], sb[1], ss * 0.07, ss * 0.028, 0, C('#2a2830'), { seed: 'boot' });
        P.dab(g, sb[0], sb[1] - ss * 0.006, ss * 0.045, ss * 0.018, 0, C('#3e3a44'), { seed: 'boot2' });
        P.rule(g, sb, sk, CT.aluShade, ss * 0.012, { taper: false });
        P.rule(g, [sb[0] - ss * 0.003, sb[1]], [sk[0] - ss * 0.003, sk[1]], CT.aluLight, ss * 0.004, { taper: false });
        P.dab(g, sk[0], sk[1], ss * 0.045, ss * 0.045, 0, CT.ball, { seed: 'ball' });
        P.dab(g, sk[0] - ss * 0.01, sk[1] - ss * 0.012, ss * 0.016, ss * 0.012, -0.5, CT.ballLight, { seed: 'ballhi' });
        P.mottle(g, 'night/crane/arcade', { amp: 10 });
        P.gouache(g, 1);
    }
    // the case: its frame, its light box and rails, the side glass, the chute, the heap beyond
    // the claw (all that is farther from the camera than z = SPLIT)
    const SPLIT = 0.22;
    function paintCase(g, view, near) {
        const c = cam(view), K = kit(g, c), { fill, line } = K;
        if (!near) {
            // the light box: its diffuser (glowing) and the frame round it
            K.grade([[CR.half, CR.top, 0], [-CR.half, CR.top, 0], [-CR.half, CR.top, CR.depth], [CR.half, CR.top, CR.depth]], [0, CR.top, 0], [0, CR.top, 0.5], [C('#fffaf0'), C('#f2ecdc')], { seed: 'crane/box', streak: 0.2 });
            for (const z of [0.25, 0.55]) { const a = c.pt([CR.half - 0.05, CR.top - 0.005, z]), b = c.pt([-CR.half + 0.05, CR.top - 0.005, z]); P.glow(g, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) * 0.6, 40, C('#ffffff'), 0.5, 'screen'); }
            fill([[CR.half + 0.02, CR.top + 0.02, -0.01], [-CR.half - 0.02, CR.top + 0.02, -0.01], [-CR.half - 0.02, CR.glass[1], -0.01], [CR.half + 0.02, CR.glass[1], -0.01]], CT.frame);
            line([CR.half + 0.02, CR.glass[1], -0.012], [-CR.half - 0.02, CR.glass[1], -0.012], CT.frameShade, 3, { taper: false });
            // the gantry's two rails along the front and back (the bridge moves with the claw)
            for (const z of [0.05, 0.75]) { line([CR.half, CR.rail, z], [-CR.half, CR.rail, z], CT.rail, Math.max(2, c.scaleAt([0, CR.rail, z]) * 0.02), { taper: false }); line([CR.half, CR.rail - 0.008, z], [-CR.half, CR.rail - 0.008, z], CT.aluDark, Math.max(1, c.scaleAt([0, CR.rail, z]) * 0.006), { taper: false }); }
            // the side glass (the left side as we see it is x = +half): a tint and its edges
            for (const x of [CR.half, -CR.half]) {
                const sp = K.poly([[x, CR.floor, 0], [x, CR.top, 0], [x, CR.top, CR.depth], [x, CR.floor, CR.depth]]);
                if (sp.length >= 3) { P.veil(g, sp, c.pt([x, CR.top, 0.4]), c.pt([x, CR.floor, 0.4]), C('#bfe6ec'), 0.12, 0.05); }
                line([x, CR.floor, 0.6], [x, CR.top, 0.6], CT.alu, Math.max(2, c.scaleAt([x, 1.3, 0.6]) * 0.02), { taper: false });
            }
            // the front posts (in front of the side glass): aluminium extrusions, their back (the
            // face we see from inside) with the coloured strip, the inner side in shade, a lit arris
            for (const x of [CR.half, -CR.half]) {
                const sg = Math.sign(x), w0 = 0.024, y0 = CR.floor, y1 = CR.top + 0.02, s = c.scaleAt([x, 1.3, 0]);
                fill([[x - sg * w0, y0, 0.0], [x - sg * w0, y1, 0.0], [x - sg * w0, y1, 0.035], [x - sg * w0, y0, 0.035]], CT.aluShade);
                fill([[x - w0, y0, 0.035], [x + w0, y0, 0.035], [x + w0, y1, 0.035], [x - w0, y1, 0.035]], CT.alu);
                fill([[x - sg * 0.004, y0, 0.034], [x - sg * 0.016, y0, 0.034], [x - sg * 0.016, y1, 0.034], [x - sg * 0.004, y1, 0.034]], CT.frame);
                line([x - sg * w0, y0, 0.035], [x - sg * w0, y1, 0.035], CT.aluLight, Math.max(1.5, s * 0.004), { taper: false, wob: 0, dry: 0 });
                line([x + sg * w0, y0, 0.035], [x + sg * w0, y1, 0.035], CT.aluDark, Math.max(1.5, s * 0.004), { taper: false, wob: 0, dry: 0 });
                // its screws down the strip
                for (let k = 0; k < 6; k++) { const q = c.pt([x - sg * 0.01, lerp(y0 + 0.1, y1 - 0.1, k / 5), 0.033]); P.dab(g, q[0], q[1], Math.max(2, s * 0.006), Math.max(2, s * 0.006), 0, CT.aluDark, { seed: 'scr' + k + x }); }
            }
            // the front's bottom rail under the glass, with its rubber seal
            fill([[CR.half, CR.glass[0], 0], [-CR.half, CR.glass[0], 0], [-CR.half, CR.floor, 0], [CR.half, CR.floor, 0]], CT.aluShade);
            line([CR.half, CR.glass[0], 0.002], [-CR.half, CR.glass[0], 0.002], CT.aluLight, 3, { taper: false });
            line([CR.half, CR.glass[0] + 0.006, 0.0], [-CR.half, CR.glass[0] + 0.006, 0.0], C('#2c2a30'), 2, { taper: false });
            // the chute: the dark hole, its acrylic walls with their printed band and edges
            const ch = CR.chute;
            fill([[ch.x0, CR.floor + 0.01, ch.z0], [ch.x1, CR.floor + 0.01, ch.z0], [ch.x1, CR.floor + 0.01, ch.z1], [ch.x0, CR.floor + 0.01, ch.z1]], C('#1e1a2a'));
            for (const [a, b] of [[[ch.x0, ch.z0], [ch.x0, ch.z1]], [[ch.x0, ch.z1], [ch.x1, ch.z1]]]) {
                const pane = [[a[0], CR.floor, a[1]], [b[0], CR.floor, b[1]], [b[0], ch.wall, b[1]], [a[0], ch.wall, a[1]]];
                const pp = K.poly(pane);
                if (pp.length < 3) continue;
                flat(g, pp, CT.acr, 0.22);
                const bq = (u, v) => c.pt([lerp(a[0], b[0], u), lerp(ch.wall - 0.01, ch.wall - 0.05, v), lerp(a[1], b[1], u)]);
                flat(g, [bq(0, 0), bq(1, 0), bq(1, 1), bq(0, 1)], C('#e8487a'), 0.85);
                fitText(g, bq, 'GET!', 0.15, 0.1, 0.85, 0.9, C('#fff6e0'), { seed: 'get' + a[0] });
                line([a[0], ch.wall, a[1]], [b[0], ch.wall, b[1]], CT.acrEdge, Math.max(2, c.scaleAt([a[0], ch.wall, a[1]]) * 0.008), { taper: false });
                line([b[0], CR.floor, b[1]], [b[0], ch.wall, b[1]], CT.acrEdge, 2, { taper: false, alpha: 0.8 });
                P.rule(g, c.pt([lerp(a[0], b[0], 0.2), ch.wall - 0.01, lerp(a[1], b[1], 0.2)]), c.pt([lerp(a[0], b[0], 0.35), CR.floor + 0.02, lerp(a[1], b[1], 0.35)]), C('#ffffff'), 2, { alpha: 0.6 });
            }
        }
        // the heap: the plush farther than the split (or the near ones), far to near; the ones
        // right by the lens painted soft (out of focus)
        const items = pile().filter((p) => (near ? p.z >= SPLIT : p.z < SPLIT) && c.depth([p.x, p.y, p.z]) > 0.17).sort((a, b) => c.depth([b.x, b.y, b.z]) - c.depth([a.x, a.y, a.z]));
        for (const p of items) {
            const d = c.depth([p.x, p.y, p.z]), q = c.pt([p.x, p.y, p.z]), R = p.r * c.F / d;
            if (q[0] < -R * 2 || q[0] > W + R * 2 || q[1] < -R * 2 || q[1] > H + R * 2) continue;
            // (the camera sits in a hollow of the heap: nothing near it in the middle of the view)
            if (d < 0.36 && q[0] > W * 0.2 && q[0] < W * 0.8) continue;
            // its shadow on the heap under it
            P.dab(g, q[0] + R * 0.1, q[1] + R * 0.75, R * 2.1, R * 0.6, 0, C('#3a2a4a'), { alpha: 0.35, seed: p.seed + 400 });
            const blur = d < 0.22 ? (0.22 - d) * 90 : 0;
            if (blur > 0.5) P.soft(g, blur, (gg) => plushPaint(gg, p.kind, q, R, p.turn, p.tilt, p.seed));
            else plushPaint(g, p.kind, q, R, p.turn, p.tilt, p.seed);
        }
        mottleKeep(g, 'night/crane/case' + (near ? 'n' : ''), { amp: 8 });
        P.gouache(g, 1);
    }
    // the glass's own (static): its stickers read from inside (backwards), fingermarks, the print
    // of a palm, a wiped arc, dust along the bottom, the light box's tubes caught in it
    function paintGlass(g, view) {
        const c = cam(view), r = P.rng('crane/glass'), gp = boxed(c.poly([[CR.half, CR.glass[0], 0], [-CR.half, CR.glass[0], 0], [-CR.half, CR.glass[1], 0], [CR.half, CR.glass[1], 0]]));
        g.save();
        P.path(g, gp);
        g.clip();
        P.veil(g, gp, c.pt([0, CR.glass[1], 0]), c.pt([0, CR.glass[0], 0]), C('#cfe8ec'), 0.1, 0.04);
        // the tubes' reflection: two soft bars near the top, and the glare's diagonal streaks
        for (const y of [1.66, 1.71]) { const a = c.pt([0.3, y, 0]), b = c.pt([-0.3, y, 0]); P.soft(g, 6, (gg) => P.rule(gg, a, b, C('#ffffff'), 7, { alpha: 0.28 })); }
        for (const [x0, w] of [[0.28, 0.05], [0.2, 0.02], [-0.3, 0.035]]) { const a = c.pt([x0, CR.glass[1], 0]), b = c.pt([x0 - 0.18, CR.glass[0], 0]); P.soft(g, 4, (gg) => P.rule(gg, a, b, C('#ffffff'), c.scaleAt([x0, 1.3, 0]) * w, { alpha: 0.1 })); }
        // fingermarks and a palm where hands have leaned, a wiped arc
        for (let k = 0; k < 7; k++) {
            const p = [(r() - 0.5) * 0.6, 1.05 + r() * 0.5, 0], q = c.pt(p), s = c.scaleAt(p);
            P.soft(g, 2.5, (gg) => { for (let j = 0; j < 4; j++) { gg.beginPath(); gg.ellipse(q[0] + (j - 1.5) * s * 0.018, q[1] - Math.abs(j - 1.5) * s * 0.008, s * 0.007, s * 0.011, (j - 1.5) * 0.15, 0, Math.PI * 2); gg.fillStyle = 'rgba(230,236,232,0.1)'; gg.fill(); } });
        }
        { const q = c.pt([0.22, 1.15, 0]), s = c.scaleAt([0.22, 1.15, 0]); P.soft(g, 3, (gg) => { gg.beginPath(); gg.ellipse(q[0], q[1], s * 0.04, s * 0.05, 0.2, 0, Math.PI * 2); gg.fillStyle = 'rgba(230,236,232,0.14)'; gg.fill(); }); }
        for (let k = 0; k < 60; k++) { const p = [(r() - 0.5) * 0.78, CR.glass[0] + r() * 0.06, 0], q = c.pt(p); P.dab(g, q[0], q[1], 1.2 + r() * 2, 1 + r() * 1.5, 0, C('#e6e2d8'), { alpha: 0.3, seed: k }); }
        g.restore();
        // the stickers (on the outside: we read them backwards), in the glass's corners
        const st = (x, y, w, h, bg, lines, seed) => {
            const q = faceQ(c, [x, y, -0.001], [-w, 0, 0], [0, -h, 0]), Q = (u, v) => q(1 - u, v);
            flat(g, qr(q, 0, 0, 1, 1), C(bg));
            lines.forEach(([txt, v0, v1, col], i) => { g.save(); const a = q(1, v0), b = q(0, v0); g.translate((a[0] + b[0]) / 2, 0); g.scale(-1, 1); g.translate(-(a[0] + b[0]) / 2, 0); fitText(g, q, txt, 0.08, v0, 0.92, v1, C(col), { seed: seed + i }); g.restore(); });
            void Q;
        };
        st(0.385, 1.42, 0.12, 0.075, '#f6e8a0', [['1カイ 100円', 0.08, 0.5, '#c43a3a'], ['6カイ 500円', 0.55, 0.92, '#2e3a6a']], 'stk1');
        st(-0.27, 1.12, 0.11, 0.045, '#e8487a', [['★ ニンキ ★', 0.15, 0.85, '#fff6e0']], 'stk2');
    }
    // her breath on the glass: a soft round fog at her mouth (o.face, a screen point, default
    // her mark's mouth), growing as she breathes out and clearing as she breathes in; o.breath
    // (0…1) sets it; by default a breath every ~1.2 s from bar 119
    function breathAt(t, o = {}) {
        if (o.breath !== undefined) return clamp(o.breath);
        const ph = (((t - B(119)) / 1.23) % 1 + 1) % 1;
        return ph < 0.35 ? ease(ph / 0.35) : 1 - ease((ph - 0.35) / 0.65) * 0.85;
    }
    function fog(g, c, t, o = {}) {
        const k = breathAt(t, o), m = o.face ?? (() => { const p = c.pt(CR.mouth); return { x: p[0], y: p[1] }; })(), s = c.scaleAt(CR.mouth), R = s * (0.035 + 0.05 * k);
        if (k < 0.02) return;
        P.soft(g, R * 0.35, (gg) => {
            gg.beginPath(); gg.ellipse(m.x, m.y, R * 1.15, R, 0, 0, Math.PI * 2); gg.fillStyle = css(C('#e8eef0'), 0.4 * k); gg.fill();
            gg.beginPath(); gg.ellipse(m.x, m.y - R * 0.1, R * 0.7, R * 0.55, 0, 0, Math.PI * 2); gg.fillStyle = css(C('#f4f8f8'), 0.25 * k); gg.fill();
        });
    }
    // the bridge of the gantry over the claw (it rides the two rails), and its carriage
    function gantry(g, c, st) {
        const a = c.pt([st.x, CR.rail - 0.02, 0.05]), b = c.pt([st.x, CR.rail - 0.02, 0.75]), s = c.scaleAt([st.x, CR.rail, 0.3]);
        P.rule(g, a, b, CT.aluShade, s * 0.03, { taper: false });
        P.rule(g, [a[0], a[1] - s * 0.008], [b[0], b[1] - s * 0.008], CT.aluLight, s * 0.008, { taper: false });
        const cq = c.pt([st.x, CR.rail - 0.035, st.z]);
        P.dab(g, cq[0], cq[1], s * 0.09, s * 0.05, 0, CT.aluDark, { seed: 'carr' });
        P.dab(g, cq[0], cq[1] - s * 0.01, s * 0.07, s * 0.025, 0, CT.alu, { seed: 'carr2' });
    }
    function backCrane(g, env, view, t, o) {
        const c = cam(view), st = clawAt(t, o);
        Motion.sprite('night/crane/arcade/' + view, FULL, env.k, (gg) => paintArcade(gg, view)).draw(g);
        if (o.between) o.between(g, c);
        Motion.sprite('night/crane/glass/' + view, FULL, env.k, (gg) => paintGlass(gg, view)).draw(g);
        fog(g, c, t, o);
        Motion.sprite('night/crane/case/' + view, FULL, env.k, (gg) => paintCase(gg, view, false)).draw(g);
        edgeLights(g, c, t);
        gantry(g, c, st);
        // the claw, and the gull (behind or before the claw's housing as it hangs)
        const gu = st.gull, gq = c.pt(gu.p), gR = 0.085 * c.F / Math.max(0.05, c.depth(gu.p));
        if (gu.state !== 'gone' && gu.state !== 'held') gullCel(g, gq, gR, gu.rot, gu.squash);
        clawDraw(g, c, st, gu.state === 'held' ? () => gullCel(g, gq, gR, gu.rot, 0) : null);
        return c;
    }
    function foreCrane(g, env, view, t, o) {
        Motion.sprite('night/crane/near/' + view, FULL, env.k, (gg) => paintCase(gg, view, true)).draw(g);
    }
    // the light on a point: inside the case, the light box's white from above; outside (her
    // face, his hand), the case's cold white through the glass with the edge lights' pink
    function craneLight(x, y, z, t, o = {}) {
        if (z >= 0) return { col: C('#fffaf0'), k: 0.9, mul: [1.04, 1.03, 1.0], add: [18, 16, 12] };
        const step = Math.floor(twos(t) * 12), chase = 0.5 + 0.5 * ((step % 4) === 0 ? 1 : 0);
        return { col: C('#e8f4f4'), k: 0.55, mul: [0.98, 0.98, 1.04], add: [22 + 10 * chase, 18, 26 + 6 * chase], edge: C('#ff7aa8'), edgeK: 0.25 * chase };
    }

    // ================================================================== 3. THE PHOTO BOOTH
    // A photo-sticker booth of the mid-1990s, of our own make: «フォト ポッケ» by «ミナト» (the
    // first booths of 1995 were a cabinet about 1.0 wide and 0.9 deep with the camera, a monitor
    // and a ring of lamps round them in the front, a printer slot in the side and a curtain
    // closing the space where you stand; ours prints a strip of four, ¥300 a go). THE PLAN
    // (booth metres: x across, positive to the camera's right; y up from the floor; z from the
    // camera's window (0) back to the backdrop):
    //   the cell: x −0.74…0.74, z 0…1.08, 2.0 high; the camera behind a little window at 1.26,
    //     the ring of white lamps round it (the steady light and the flash); a padded bench 0.50
    //     high, z 0.62…0.95; the backdrop: a curtain of printed cloth (a pale sky with clouds and
    //     stars) on a rail at 1.85 along z 1.06 (under the ceiling's light panel, 1.95); the left wall's laminate with a notice; the
    //     entrance on the right behind the booth's own curtain (red, its lining towards us)
    //   the cast (marks, at their hips on the bench): Akane x −0.2, Riku 0.2, z 0.76
    //   outside: the side panel (the plane z = 0 of a second frame: x along it, positive to the
    //     right; y up): printed pink with dots and stars, the name in a blue band running down,
    //     the printer's slot at 1.0 in a chrome bezel with its sign, the price, the mascot (a
    //     round cat with a camera, ours), stickers other people stuck on it; its corner trim at
    //     x 0.165 and past it the arcade, out of focus
    //   the strip: 6.4 × 21.5 cm of glossy card, four pictures 5.6 × 4.2 (the camera's 4:3) on a
    //     white border with rounded corners, the name and the date stamp at its foot
    // VIEW 'booth': the booth's camera (level, f 920): the two from the chest up against the
    //   backdrop, the wall and the curtain at the edges; the preview's frame guide over it
    //   (corner brackets of the print, the shot count, «ハイ ポーズ!»; o.guide false hides it).
    //   Four flashes on bar 121's beats (o.flashes: their times), each a white burst over four
    //   frames (1, 0.62, 0.3, 0.1): Night.boothLight(t) for the cast; fore() burns the frame
    //   towards white with it (o.burst false leaves that to the lead).
    // VIEW 'strip': at the side panel, 0.3 m from it: the slot near the top, the strip coming out
    //   of it on bar 122 (pushed out over 0.4 s, bottom first), then hanging from the rollers
    //   that keep its top and swinging out and back, settled by bar 122's last beat.
    //   Night.stripFrames(t) → the four pictures' screen quads [tl, tr, br, bl]; o.frame(g, i,
    //   quad) paints picture i, clipped to the paper, under its gloss; Night.mapQuad(g, quad, fn)
    //   maps the whole 1440 × 1080 frame onto a quad (to lay a rendered booth frame in it).
    const BO = { half: 0.74, lens: 1.26, rail: 1.85, back: 1.06, bench: { y: 0.5, z0: 0.62, z1: 0.95 } };
    const STRIP = { w: 0.064, h: 0.215, pic: [0.056, 0.042], gap: 0.005, top: 0.012, held: 0.006, slot: [0, 0.992, -0.004], trim: 0.165 };
    const BT = Object.fromEntries(Object.entries({
        sky: '#8cbbe0', skyLight: '#b0d2ea', skyShade: '#6e9ccc', cloud: '#f6f2ea', cloudShade: '#d8dee8', star: '#f8d66a', starPink: '#f29ab4',
        wall: '#f0e2da', wallShade: '#cdb8b4', notice: '#fff8ec', curtain: '#cc3e5c', curtainShade: '#8e2644', curtainLight: '#ea7088', lining: '#e7cfc4', liningShade: '#bc9e98',
        panel: '#f6b8c8', panelLight: '#fbd4de', panelShade: '#d890a8', panelDark: '#a44a6c', band: '#4f72c6', bandShade: '#34529a',
        chrome: '#dfe2e2', chromeShade: '#999ea2', chromeDark: '#55585e', slot: '#2a2432', guide: '#ffffff',
        paper: '#fbf8f2', paperShade: '#e4ddd2', paperEdge: '#cfc6ba', stamp: '#ff7d33', ink: '#3a3236', yellow: '#fbd650',
        arcade: '#2c2448', arcadeLow: '#3a2c52',
    }).map(([k, v]) => [k, C(v)]));
    const BVIEWS = {
        booth: { kind: 'booth', eye: [0, BO.lens, 0], target: [0, BO.lens, 1], level: true, f: 920, cx: 720, cy: 540, marks: { akane: [-0.2, BO.bench.y, 0.76], riku: [0.2, BO.bench.y, 0.76] } },
        strip: { kind: 'strip', eye: [-0.035, 0.9, -0.3], target: [0.0, 0.9, 0.0], level: true, f: 1150, cx: 720, cy: 540, marks: {} },
    };
    const FULL4 = [[0, 0], [W, 0], [W, H], [0, H]];
    // the flashes: a burst on each of bar 121's beats, over four film frames
    const FLASH = [1, 0.62, 0.3, 0.1];
    const flashTimes = (o = {}) => o.flashes ?? [0, 1, 2, 3].map((k) => B(121, k));
    function boothFlash(t, o = {}) {
        let k = 0, n = -1;
        flashTimes(o).forEach((t0, i) => { const f = Math.floor((t - t0) * 24 + 1e-6); if (f >= 0 && f < FLASH.length && FLASH[f] > k) { k = FLASH[f]; n = i; } });
        return { k, n };
    }
    /** The booth's light on the cast at t: the lamps' steady white, the flash's burst over it.
     *  { col, k (0…1 the flash), shot (which flash, or −1), mul, add } */
    function boothLight(t, o = {}) {
        const { k, n } = boothFlash(t, o);
        return { col: C('#fffaf2'), k, shot: n, mul: [1.06 + 0.4 * k, 1.05 + 0.4 * k, 1.03 + 0.42 * k], add: [14 + 120 * k, 12 + 118 * k, 10 + 116 * k] };
    }
    // the backdrop's cloth at (x, y): it hangs in shallow folds (a few cm deep) from its rail
    const foldZ = (x) => BO.back - 0.02 * (0.5 + 0.5 * Math.sin(x * 29 + 0.6 + 0.8 * P.n1(41, x * 3))) - 0.006 * P.n1(43, x * 11);
    // the light the lamps (two panels beside the lens, x ±0.4) give a fold at x, against the
    // flat cloth's: < 0 where it turns away, > 0 where it turns to them
    function foldLit(x) {
        const z = foldZ(x), d = (foldZ(x + 0.003) - foldZ(x - 0.003)) / 0.006, n = Math.hypot(d, 1);
        let k = 0, k0 = 0;
        for (const xl of [-0.4, 0.4]) { const dx = x - xl, l = Math.hypot(dx, z); k += (z - d * dx) / (n * l * l * l); k0 += z / (l * l * l); }
        return k / k0 - 1;
    }
    function paintBooth(g, view) {
        const c = cam(view), K = kit(g, c), r = P.rng('booth');
        // the backdrop: the cloth (a soft wash, lighter high up), its print, then its folds' light
        const bd = [[-BO.half, BO.rail, BO.back], [BO.half, BO.rail, BO.back], [BO.half, 0.3, BO.back], [-BO.half, 0.3, BO.back]];
        K.grade(bd, [0, BO.rail, BO.back], [0, 0.6, BO.back], [BT.skyLight, tone(BT.sky, 0.03), BT.sky, tone(BT.sky, -0.03)], { seed: 'booth/sky', streak: 0.3, dir: Math.PI / 2 });
        // its print: clouds (a flat-bottomed puff, a shade along the foot, a thin printed edge),
        // stars, little hearts, the name small between them
        const cloud = (x, y, k, i) => {
            const p = [x, y, foldZ(x) - 0.002], q = c.pt(p), s = c.scaleAt(p) * k;
            const puffs = [[-0.07, -0.005, 0.042], [-0.035, -0.03, 0.05], [0.01, -0.04, 0.058], [0.055, -0.022, 0.046], [0.085, -0.004, 0.034]];
            const sh = (gg) => { gg.beginPath(); for (const [dx, dy, rr] of puffs) { gg.moveTo(q[0] + dx * s + rr * s, q[1] + dy * s); gg.arc(q[0] + dx * s, q[1] + dy * s, rr * s, 0, Math.PI * 2); } gg.rect(q[0] - 0.105 * s, q[1] - 0.02 * s, 0.22 * s, 0.035 * s); };
            g.save(); sh(g); g.strokeStyle = css(mix(BT.cloudShade, BT.sky, 0.4), 0.8); g.lineWidth = 2.8; g.stroke();
            sh(g); g.fillStyle = css(BT.cloud); g.fill();
            g.clip(); g.beginPath(); g.ellipse(q[0] + 0.01 * s, q[1] + 0.03 * s, 0.14 * s, 0.035 * s, 0, 0, Math.PI * 2); g.fillStyle = css(BT.cloudShade); g.fill(); g.restore();
        };
        for (let i = 0; i < 18; i++) {
            const row = Math.floor(i / 4), x = -0.62 + (i % 4) * 0.4 + (row % 2 ? 0.2 : 0) + (r() - 0.5) * 0.08, y = 0.62 + row * 0.29 + (r() - 0.5) * 0.05;
            cloud(x, y, 0.85 + r() * 0.3, i);
        }
        for (let i = 0; i < 46; i++) {
            const x = -0.72 + r() * 1.44, y = 0.62 + r() * 1.2, p = [x, y, foldZ(x) - 0.003], q = c.pt(p), s = c.scaleAt(p) * (0.022 + r() * 0.026), kd = r();
            write(g, kd < 0.15 ? '♥' : '★', { o: [q[0] - s / 2, q[1] - s / 2], u: [s, 0], v: [0, s] }, { col: kd < 0.15 ? BT.starPink : kd < 0.65 ? BT.star : BT.starPink, w: s * 0.08, seed: 'bst' + i });
        }
        for (let i = 0; i < 6; i++) { const x = -0.52 + (i % 3) * 0.48 + (i > 2 ? 0.2 : 0), y = 1.07 + (i > 2 ? 0.29 : 0); fitText(g, faceQ(c, [x, y, foldZ(x) - 0.003], [0.18, 0, 0], [0, -0.03, 0]), 'フォト ポッケ', 0, 0, 1, 1, C('#ffffff'), { seed: 'bnm' + i, alpha: 0.8 }); }
        // the folds: where the cloth turns from the lamps it darkens a little, where it faces
        // them it lifts (the cloth hangs in waves about 0.2 m apart, 2 cm deep)
        { const bp = K.poly(bd), xa = c.pt([-BO.half, 1.2, BO.back])[0], xb = c.pt([BO.half, 1.2, BO.back])[0], N = 160;
            for (const [op, col, k] of [['multiply', C('#56608e'), 0.3], ['screen', C('#fff8ee'), 0.16]]) {
                const grd = g.createLinearGradient(xa, 0, xb, 0);
                for (let i = 0; i <= N; i++) {
                    const d = foldLit(lerp(-BO.half, BO.half, i / N));
                    grd.addColorStop(i / N, css(col, op === 'multiply' ? k * clamp(-d * 4) : k * clamp(d * 5)));
                }
                g.save(); g.globalCompositeOperation = op; P.path(g, bp); g.fillStyle = grd; g.fill(); g.restore();
            } }
        // the rail and the cloth's gathered heading on its rings, the ceiling's light panel over
        { const yr = BO.rail;
            K.fill([[-BO.half, 2.0, BO.back + 0.05], [BO.half, 2.0, BO.back + 0.05], [BO.half, 2.0, 0.6], [-BO.half, 2.0, 0.6]], C('#fff8ec'));
            K.grade([[-BO.half, 1.95, BO.back + 0.02], [BO.half, 1.95, BO.back + 0.02], [BO.half, yr + 0.012, BO.back + 0.02], [-BO.half, yr + 0.012, BO.back + 0.02]], [0, 1.95, BO.back], [0, yr, BO.back], [C('#fffaf0'), C('#f2ece0')], { seed: 'ceil' });
            K.line([-BO.half, yr + 0.012, BO.back + 0.01], [BO.half, yr + 0.012, BO.back + 0.01], BT.chromeShade, 7, { taper: false });
            K.line([-BO.half, yr + 0.016, BO.back + 0.01], [BO.half, yr + 0.016, BO.back + 0.01], BT.chrome, 2.5, { taper: false });
            for (let i = 0; i < 16; i++) {
                const x = -BO.half + 0.05 + i * 0.092, q = c.pt([x, yr + 0.012, foldZ(x)]), s = c.scaleAt([x, yr, BO.back]);
                P.path(g, [[q[0] - s * 0.012, q[1] - s * 0.002], [q[0] + s * 0.012, q[1] - s * 0.002], [q[0] + s * 0.016, q[1] + s * 0.03], [q[0] - s * 0.016, q[1] + s * 0.03]]);
                g.fillStyle = css(tone(BT.sky, -0.12), 0.5); g.fill();
                g.beginPath(); g.ellipse(q[0], q[1], s * 0.011, s * 0.013, 0, 0, Math.PI * 2); g.strokeStyle = css(BT.chromeShade); g.lineWidth = 2.2; g.stroke();
            } }
        // the lamps' light: the middle a little brighter, the cloth's foot and corners darker
        const mid = c.pt([0, 1.25, BO.back]), sB = c.scaleAt([0, 1.25, BO.back]);
        P.glow(g, mid[0], mid[1], sB * 0.8, sB * 0.6, C('#fff6ea'), 0.22, 'screen');
        P.veil(g, FULL4, [0, H * 0.55], [0, H], C('#5a4a78'), 0, 0.28, { op: 'multiply' });
        // the left wall's sliver: laminate, the edge of a notice taped on it, a corner trim
        K.grade([[-BO.half, 2.0, 0.6], [-BO.half, 2.0, BO.back + 0.05], [-BO.half, 0.3, BO.back + 0.05], [-BO.half, 0.3, 0.6]], [-BO.half, 1.9, 0.9], [-BO.half, 0.6, 0.9], [BT.wall, tone(BT.wall, -0.04), BT.wallShade], { seed: 'booth/wl', dir: Math.PI / 2 });
        K.line([-BO.half + 0.002, 2.0, BO.back + 0.002], [-BO.half + 0.002, 0.3, BO.back + 0.002], BT.wallShade, 4, { taper: false });
        const nq = faceQ(c, [-BO.half + 0.002, 1.5, 0.86], [0, 0, 0.17], [0, -0.24, 0]);
        shade(g, qr(nq, 0.04, 0.03, 1.04, 1.03), C('#6a4a5a'), 0.25, 5);
        P.area(g, qr(nq, 0, 0, 1, 1), BT.notice, { seed: 'notice', flat: true });
        fitText(g, nq, 'ポーズ', 0.12, 0.08, 0.9, 0.3, BT.curtain, { seed: 'nt1', aspect: 0.6 });
        fitText(g, nq, 'キメテ ネ', 0.12, 0.34, 0.9, 0.52, BT.curtain, { seed: 'nt2', aspect: 0.6 });
        for (const v of [0.62, 0.72, 0.82]) K.line([-BO.half + 0.002, 1.5 - 0.24 * v, 0.88], [-BO.half + 0.002, 1.5 - 0.24 * v, 1.0], BT.curtainLight, 1.6, { taper: false, alpha: 0.6 });
        { const q = nq(0.5, 0); P.dab(g, q[0], q[1], 16, 7, 0.1, C('#efe8c8'), { seed: 'tape', alpha: 0.75 }); }
        // the right side: the entrance's curtain (the booth's red), hanging in folds, pulled shut
        const cx0 = BO.half;
        K.grade([[cx0, 2.0, 0.6], [cx0, 2.0, BO.back + 0.05], [cx0, 0.3, BO.back + 0.05], [cx0, 0.3, 0.6]], [cx0, 1.9, 0.9], [cx0, 0.6, 0.9], [BT.curtainLight, BT.curtain, tone(BT.curtain, -0.04), BT.curtainShade], { seed: 'booth/cur', dir: Math.PI / 2, streak: 0.8 });
        for (let i = 0; i < 8; i++) {
            const z = 0.84 + i * 0.028 + 0.006 * P.n1(7, i), a = K.pt([cx0, 2.0, z]), b = K.pt([cx0, 0.3, z]), s = K.sc([cx0, 1.2, z]);
            P.soft(g, s * 0.006, (gg) => { gg.beginPath(); gg.moveTo(a[0], a[1]); gg.lineTo(b[0], b[1]); gg.strokeStyle = css(BT.curtainShade, 0.75); gg.lineWidth = s * 0.009; gg.stroke(); });
            P.rule(g, [a[0] + s * 0.008, a[1]], [b[0] + s * 0.008, b[1]], BT.curtainLight, 1.6, { alpha: 0.7 });
        }
        // its hem's stitching and the gap at the floor where the arcade's light comes in
        K.line([cx0 - 0.001, 1.995, 0.6], [cx0 - 0.001, 1.995, BO.back + 0.05], BT.chromeShade, 5, { taper: false });
        // the shadow the cloth's folds and the corners hold
        P.veil(g, [[0, 0], [120, 0], [120, H], [0, H]], [0, 0], [120, 0], C('#4a3a60'), 0.25, 0, { op: 'multiply' });
        P.veil(g, [[W - 120, 0], [W, 0], [W, H], [W - 120, H]], [W, 0], [W - 120, 0], C('#4a3a60'), 0.25, 0, { op: 'multiply' });
        P.mottle(g, 'night/booth', { amp: 9 });
        P.gouache(g, 1);
    }
    // the preview's frame guide: the print's corner brackets, the shot count, four boxes ticked
    // off as the shots are taken, «ハイ ポーズ!» (white, a little soft, as on the booth's monitor)
    function guide(g, t, o = {}) {
        const at = flashTimes(o), taken = at.filter((t0) => t >= t0).length, m = 84, L = 86, shot = clamp(Math.max(1, taken), 1, 4);
        // drawn twice: a dark edge under the white (the monitor's lettering), then the white
        const draw = (gg, col, a, wk) => {
            gg.strokeStyle = css(col, a); gg.lineWidth = 6 * wk; gg.lineCap = 'square'; gg.lineJoin = 'miter';
            for (const [x, y, sx, sy] of [[m, m, 1, 1], [W - m, m, -1, 1], [W - m, H - m, -1, -1], [m, H - m, 1, -1]]) { gg.beginPath(); gg.moveTo(x, y + sy * L); gg.lineTo(x, y); gg.lineTo(x + sx * L, y); gg.stroke(); }
            write(gg, 'ハイ ポーズ!', { o: [m + 30, m + 22], u: [40, 0], v: [0, 40] }, { col, w: 4.5 * wk, alpha: a, seed: 'pose' });
            write(gg, shot + '/4', { o: [W - m - 30 - 3.3 * 44, m + 20], u: [44, 0], v: [0, 44] }, { col, w: 5 * wk, alpha: a, seed: 'gdn' });
            for (let i = 0; i < 4; i++) {
                const x = W / 2 - 2 * 46 + i * 46 + 8, y = H - m - 34;
                gg.lineWidth = 3.5 * wk; gg.strokeStyle = css(col, a); gg.strokeRect(x, y, 30, 22);
                if (i < taken) { gg.fillStyle = css(col, a); gg.fillRect(x + 5, y + 5, 20, 12); }
            }
        };
        P.soft(g, 2.5, (gg) => draw(gg, C('#2a2440'), 0.35, 1.9));
        P.soft(g, 1.1, (gg) => draw(gg, BT.guide, 0.92, 1));
    }
    function backBooth(g, env, view, t, o) {
        const c = cam(view);
        Motion.sprite('night/booth/' + view, FULL, env.k, (gg) => paintBooth(gg, view)).draw(g);
        // the backdrop takes the flash too (the cast's own light is boothLight)
        const { k } = boothFlash(t, o);
        if (k > 0.01) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = css(C('#fff4ec'), 0.5 * k); g.fillRect(0, 0, W, H); g.restore(); }
        if (o.between) o.between(g, c);
        return c;
    }
    function foreBooth(g, env, view, t, o) {
        const { k } = boothFlash(t, o);
        // the ring of lamps round the lens: its out-of-focus edge in the frame's corners
        g.save(); g.globalCompositeOperation = 'screen';
        const rg = g.createRadialGradient(W / 2, H / 2, H * 0.62, W / 2, H / 2, H * 0.98);
        rg.addColorStop(0, 'rgba(255,250,240,0)'); rg.addColorStop(0.7, css(C('#fff6ea'), 0.1 + 0.25 * k)); rg.addColorStop(1, css(C('#fff6ea'), 0.18 + 0.3 * k));
        g.fillStyle = rg; g.fillRect(0, 0, W, H); g.restore();
        // the flash: the frame burnt towards white for a frame, back over three
        if (o.burst !== false && k > 0.01) { g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = css(C('#fffaf2'), 0.62 * k); g.fillRect(0, 0, W, H); g.restore(); }
        if (o.guide !== false) guide(g, t, o);
    }

    // ---- the strip, at the side panel
    // its run: pushed out of the slot (bottom first) from o.strip.out (default bar 122) over
    // 0.4 s, then hanging from the rollers and swinging out of the panel's plane and back
    function stripAt(t, o = {}) {
        const k = o.strip ?? {}, t0 = k.out ?? B(122), T = twos(t), push = k.push ?? 0.4, u = clamp((T - t0) / push), tau = T - t0 - push;
        const out = u * (1 - STRIP.held / STRIP.h), sw = k.swing ?? 0.42;
        const env = tau > 0 ? Math.exp(-tau / 0.42) : 0;
        const tilt = tau > 0 ? sw * env * Math.sin((tau / 0.78) * Math.PI * 2) : 0.05 * u;      // out of the plane (+: its foot towards us)
        const roll = tau > 0 ? 0.05 * env * Math.sin((tau / 0.78) * Math.PI * 2 + 1.3) : 0;     // a hair of turn in it
        return { out, tilt, roll, u };
    }
    // a point of the strip (u across 0…1, v down its length 0…1) in panel metres
    function stripPt(st, u, v) {
        const d = (v - (1 - st.out)) * STRIP.h, x0 = (u - 0.5) * STRIP.w, ca = Math.cos(st.roll), sa = Math.sin(st.roll), cb = Math.cos(st.tilt), sb = Math.sin(st.tilt);
        const A = [ca, sa, 0], D = [sa * cb, -ca * cb, -sb], bow = -0.0018 * Math.sin(Math.PI * u);
        return [STRIP.slot[0] + A[0] * x0 + D[0] * d, STRIP.slot[1] + A[1] * x0 + D[1] * d, STRIP.slot[2] + D[2] * d + bow];
    }
    const picV = (i) => { const a = (STRIP.top + i * (STRIP.pic[1] + STRIP.gap)) / STRIP.h; return [a, a + STRIP.pic[1] / STRIP.h]; };
    const PU = [(STRIP.w - STRIP.pic[0]) / 2 / STRIP.w, 1 - (STRIP.w - STRIP.pic[0]) / 2 / STRIP.w];
    /** The strip's four pictures on the screen at t (view 'strip'): [[tl, tr, br, bl] × 4]. */
    function stripFrames(t, o = {}) {
        const c = cam('strip'), st = stripAt(t, o);
        return [0, 1, 2, 3].map((i) => { const [a, b] = picV(i); return [[PU[0], a], [PU[1], a], [PU[1], b], [PU[0], b]].map(([u, v]) => c.pt(stripPt(st, u, v))); });
    }
    /** Lay the whole 1440 × 1080 frame onto a screen quad (tl, tr, br, bl): fn(g) draws in frame
     *  units and lands in the quad (an affine fit, clipped to it). */
    function mapQuad(g, q, fn) {
        g.save();
        P.path(g, q); g.clip();
        g.transform((q[1][0] - q[0][0]) / W, (q[1][1] - q[0][1]) / W, (q[3][0] - q[0][0]) / H, (q[3][1] - q[0][1]) / H, q[0][0], q[0][1]);
        fn(g);
        g.restore();
    }
    // the side panel and the arcade past its corner
    function paintPanel(g, view) {
        const c = cam(view), K = kit(g, c), r = P.rng('panel'), TR0 = STRIP.trim;
        // the arcade past the corner: dark, a machine's lit front and lamps out of focus
        flat(g, FULL4, BT.arcade);
        { const x = c.pt([TR0, 0.9, 0])[0];
            P.grade(g, [[x, 0], [W, 0], [W, H], [x, H]], [0, 0], [0, H], [tone(BT.arcade, -0.02), BT.arcade, BT.arcadeLow], { seed: 'arc/bg' });
            [['#ff7aa8', 0.25, 0.2], ['#7ae4e6', 0.6, 0.12], ['#fff2c8', 0.4, 0.55], ['#ffb050', 0.8, 0.45], ['#b08aff', 0.15, 0.75], ['#ff7aa8', 0.7, 0.85]].forEach(([col, u, v], i) => {
                const X = lerp(x + 20, W + 40, u), Y = H * v, R = 46 + 30 * h1(5, i);
                P.glow(g, X, Y, R * 1.8, R * 1.8, C(col), 0.25, 'screen');
                P.dab(g, X, Y, R, R, 0, mix(C(col), BT.arcade, 0.45), { seed: 'bk' + i, alpha: 0.5 });
            }); }
        // the panel: printed pink, lighter at the top (the arcade's ceiling lamps), its dots
        const pn = [[-0.4, 1.2, 0], [TR0, 1.2, 0], [TR0, 0.6, 0], [-0.4, 0.6, 0]];
        K.grade(pn, [0, 1.06, 0], [0, 0.74, 0], [BT.panelLight, BT.panel, tone(BT.panel, -0.03), BT.panelShade], { seed: 'panel/bg', streak: 0.5 });
        for (let iy = 0; iy < 14; iy++) for (let ix = 0; ix < 16; ix++) {
            const x = -0.28 + ix * 0.028 + (iy % 2) * 0.014, y = 0.74 + iy * 0.024, p = [x, y, -0.0005];
            if (x > TR0 - 0.006) continue;
            if (Math.abs(x) < 0.06 && y > 0.97) continue;
            const q = c.pt(p), s = c.scaleAt(p);
            P.dab(g, q[0], q[1], s * 0.0045, s * 0.0045, 0, (ix + iy) % 3 ? C('#ffffff') : BT.panelShade, { seed: ix * 31 + iy, alpha: 0.7 });
        }
        for (let i = 0; i < 16; i++) {
            const x = -0.2 + r() * 0.34, y = 0.76 + r() * 0.27, p = [x, y, -0.0006], q = c.pt(p), s = c.scaleAt(p) * (0.012 + r() * 0.012);
            if (Math.abs(x) < 0.07 && y > 0.95) continue;
            write(g, '★', { o: [q[0] - s / 2, q[1] - s / 2], u: [s, 0], v: [0, s] }, { col: r() < 0.5 ? BT.yellow : C('#ffffff'), w: s * 0.08, seed: 'pst' + i });
        }
        // the blue band down the left with the name in it, written downwards
        K.grade([[-0.172, 1.2, -0.0008], [-0.13, 1.2, -0.0008], [-0.13, 0.6, -0.0008], [-0.172, 0.6, -0.0008]], [-0.172, 1, 0], [-0.13, 1, 0], [tone(BT.band, 0.04), BT.band, BT.bandShade], { seed: 'band', dir: Math.PI / 2 });
        for (const x of [-0.172, -0.13]) K.line([x, 1.2, -0.001], [x, 0.6, -0.001], C('#ffffff'), 2.5, { taper: false, alpha: 0.85 });
        { const top = c.pt([-0.151, 1.03, -0.001]), s = c.scaleAt([-0.151, 0.9, 0]), cw = s * 0.026;
            write(g, 'フォトポッケ', { o: [top[0] - cw / 2, top[1]], u: [cw, 0], v: [0, cw] }, { col: C('#fff6ea'), w: cw * 0.13, vertical: true, gap: 0.12, seed: 'pnm' }); }
        // the slot: a chrome bezel, the dark mouth, a lip of light on the bezel's top edge
        const bz = [[-0.045, 1.009, -0.001], [0.045, 1.009, -0.001], [0.045, 0.977, -0.001], [-0.045, 0.977, -0.001]];
        shade(g, K.poly(bz).map((p) => [p[0] + 4, p[1] + 7]), C('#6a3048'), 0.35, 6);
        K.grade(bz, [0, 1.009, 0], [0, 0.977, 0], [BT.chrome, tone(BT.chrome, -0.05), BT.chromeShade], { seed: 'bezel' });
        K.fill([[-0.036, 0.996, -0.0015], [0.036, 0.996, -0.0015], [0.036, 0.989, -0.0015], [-0.036, 0.989, -0.0015]], BT.slot);
        K.line([-0.036, 0.9965, -0.002], [0.036, 0.9965, -0.002], BT.chromeDark, 2.5, { taper: false });
        K.line([-0.036, 0.9888, -0.002], [0.036, 0.9888, -0.002], tone(BT.chrome, 0.06), 2, { taper: false });
        K.line([-0.045, 1.0085, -0.0015], [0.045, 1.0085, -0.0015], C('#ffffff'), 2, { taper: false, alpha: 0.85 });
        for (const [x, y] of [[-0.04, 1.003], [0.04, 1.003], [-0.04, 0.983], [0.04, 0.983]]) { const q = c.pt([x, y, -0.0015]), s = c.scaleAt([x, y, 0]); P.dab(g, q[0], q[1], s * 0.0028, s * 0.0028, 0, BT.chromeDark, { seed: x * 1000 + y }); P.dab(g, q[0] - 1, q[1] - 1, s * 0.0011, s * 0.0011, 0, C('#ffffff'), { seed: x * 999 + y }); }
        // its sign, on a white label to the right: «トリダシグチ» and an arrow to the slot
        const sq = faceQ(c, [0.052, 1.008, -0.0012], [0.1, 0, 0], [0, -0.03, 0]);
        shade(g, qr(sq, 0.03, 0.08, 1.03, 1.1), C('#7a3a58'), 0.25, 4);
        P.area(g, qr(sq, 0, 0, 1, 1), C('#fffaf2'), { seed: 'sign', flat: true });
        fitText(g, sq, '←', 0.03, 0.15, 0.2, 0.85, BT.panelDark, { seed: 'arr' });
        fitText(g, sq, 'トリダシグチ', 0.22, 0.18, 0.97, 0.82, BT.panelDark, { seed: 'tdg' });
        // the price on a yellow burst, low on the left
        { const p = [-0.09, 0.815, -0.001], q = c.pt(p), s = c.scaleAt(p), n = 16, pts = [];
            for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2, rr = (i % 2 ? 0.021 : 0.028) * s; pts.push([q[0] + Math.cos(a) * rr * 1.25, q[1] + Math.sin(a) * rr]); }
            shade(g, pts.map((pp) => [pp[0] + 3, pp[1] + 5]), C('#7a3a58'), 0.25, 4);
            flat(g, pts, BT.yellow);
            const pq = faceQ(c, [-0.114, 0.827, -0.0012], [0.048, 0, 0], [0, -0.024, 0]);
            fitText(g, pq, '1カイ', 0.15, 0.02, 0.85, 0.46, BT.panelDark, { seed: 'p1' });
            fitText(g, pq, '300円', 0.08, 0.5, 0.92, 0.98, C('#d23c3c'), { seed: 'p300' }); }
        // the mascot: a round white cat holding a camera, in a star, «ニッコリ!»
        { const p = [0.098, 0.81, -0.001], q = c.pt(p), s = c.scaleAt(p) * 0.6;
            write(g, '★', { o: [q[0] - s * 0.075, q[1] - s * 0.08], u: [s * 0.15, 0], v: [0, s * 0.15] }, { col: BT.yellow, w: s * 0.006, seed: 'msb' });
            const cat = [];
            for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI * 2; cat.push([q[0] + Math.cos(a) * s * 0.036, q[1] + Math.sin(a) * s * 0.031]); }
            for (const sx of [-1, 1]) Cel.piece(g, { shape: [[q[0] + sx * s * 0.034, q[1] - s * 0.01, 1], [q[0] + sx * s * 0.03, q[1] - s * 0.05, 1], [q[0] + sx * s * 0.008, q[1] - s * 0.028, 1]], fill: '#fbf8f2', line: { w: 1.6, color: css(BT.ink) }, seed: 'ear' + sx });
            Cel.piece(g, { shape: cat, fill: '#fbf8f2', line: { w: 1.8, color: css(BT.ink) }, seed: 'mcat' });
            for (const sx of [-1, 1]) { P.dab(g, q[0] + sx * s * 0.013, q[1] - s * 0.006, s * 0.0035, s * 0.006, 0, BT.ink, { seed: 'me' + sx }); P.dab(g, q[0] + sx * s * 0.024, q[1] + s * 0.004, s * 0.006, s * 0.003, 0, BT.starPink, { seed: 'mc' + sx, alpha: 0.8 }); }
            P.stroke(g, [[q[0] - s * 0.005, q[1] + s * 0.0], [q[0], q[1] + s * 0.004], [q[0] + s * 0.005, q[1]]], 1.4, BT.ink);
            Cel.piece(g, { shape: [[q[0] - s * 0.024, q[1] + s * 0.01, 1], [q[0] + s * 0.024, q[1] + s * 0.01, 1], [q[0] + s * 0.024, q[1] + s * 0.034, 1], [q[0] - s * 0.024, q[1] + s * 0.034, 1]], fill: css(BT.band), line: { w: 1.6, color: css(BT.ink) }, seed: 'mcam' });
            P.dab(g, q[0] + s * 0.004, q[1] + s * 0.022, s * 0.009, s * 0.009, 0, BT.chromeDark, { seed: 'mlens' });
            P.dab(g, q[0] + s * 0.002, q[1] + s * 0.019, s * 0.003, s * 0.003, 0, C('#ffffff'), { seed: 'mlh' });
            P.dab(g, q[0] - s * 0.016, q[1] + s * 0.015, s * 0.005, s * 0.003, 0, BT.yellow, { seed: 'mfl' });
            const bq = faceQ(c, [0.072, 0.857, -0.0012], [0.054, 0, 0], [0, -0.015, 0]);
            P.area(g, qr(bq, 0, 0, 1, 1), C('#ffffff'), { seed: 'bub', flat: true });
            flat(g, [bq(0.55, 0.95), bq(0.7, 0.95), bq(0.62, 1.4)], C('#ffffff'));
            fitText(g, bq, 'ニッコリ!', 0.06, 0.12, 0.94, 0.88, BT.curtain, { seed: 'nkr' }); }
        // stickers other people have stuck on it: little pictures (only colour) with white edges
        [[-0.1, 0.94, 0.18], [-0.118, 0.9, -0.25], [0.125, 0.945, 0.1]].forEach(([x, y, rot], i) => {
            const w = 0.03, h = 0.023, ca = Math.cos(rot), sa = Math.sin(rot), o3 = (u, v) => [x + (u - 0.5) * w * ca - (v - 0.5) * h * sa, y + (u - 0.5) * w * sa + (v - 0.5) * h * ca, -0.0012];
            const qq = [o3(0, 1), o3(1, 1), o3(1, 0), o3(0, 0)].map((p) => c.pt(p));
            shade(g, qq.map((p) => [p[0] + 2, p[1] + 3]), C('#6a3048'), 0.3, 2);
            flat(g, qq, BT.paper);
            const iq = quad(...qq), cols = [[BT.skyLight, C('#f2c8b0'), C('#4a3a44')], [C('#f0a0b8'), C('#f6d0b8'), C('#5a3a3a')], [BT.yellow, C('#f2c8b0'), C('#3a3a4a')]][i];
            flat(g, qr(iq, 0.1, 0.1, 0.9, 0.9), cols[0]);
            // two tiny people: shoulders, hair, faces (too small for features)
            g.save(); P.path(g, qr(iq, 0.1, 0.1, 0.9, 0.9)); g.clip();
            [0.36, 0.64].forEach((u, j) => {
                const sz = Math.hypot(qq[1][0] - qq[0][0], qq[1][1] - qq[0][1]) * 0.27, sp = iq(u, 0.98), hp = iq(u, 0.42), fp = iq(u, 0.5);
                P.dab(g, sp[0], sp[1], sz * 1.5, sz * 0.9, 0, [C('#e8eef4'), C('#4a4a6a'), C('#d85a6a')][(i + j) % 3], { seed: 'ss' + i + j });
                P.dab(g, hp[0], hp[1], sz * 1.0, sz * 1.05, 0, cols[2], { seed: 'sh' + i + j });
                P.dab(g, fp[0], fp[1] + sz * 0.1, sz * 0.72, sz * 0.8, 0, cols[1], { seed: 'sf' + i + j });
            });
            g.restore();
            P.veil(g, qr(iq, 0.1, 0.1, 0.9, 0.9), iq(0, 0), iq(0.6, 0.6), C('#ffffff'), 0.3, 0, {});
            if (i === 1) flat(g, [qq[2], iq(0.8, 0), iq(1, 0.3)], tone(BT.paperShade, -0.05));   // a corner lifting
        });
        // the panel's seam and its screws, the corner trim (chrome) and its light
        K.line([-0.4, 0.745, -0.0008], [TR0, 0.745, -0.0008], BT.panelDark, 2.2, { taper: false, alpha: 0.7 });
        K.line([-0.4, 0.743, -0.0008], [TR0, 0.743, -0.0008], BT.panelLight, 1.2, { taper: false, alpha: 0.7 });
        for (const x of [-0.12, 0.05]) { const q = c.pt([x, 0.755, -0.001]), s = c.scaleAt([x, 0.755, 0]); P.dab(g, q[0], q[1], s * 0.0035, s * 0.0035, 0, BT.chromeShade, { seed: x }); P.rule(g, [q[0] - s * 0.0025, q[1]], [q[0] + s * 0.0025, q[1]], BT.chromeDark, 1.4); }
        K.grade([[TR0, 1.2, -0.012], [TR0 + 0.014, 1.2, -0.004], [TR0 + 0.014, 0.6, -0.004], [TR0, 0.6, -0.012]], [TR0, 1, 0], [TR0 + 0.014, 1, 0], [BT.chromeShade, BT.chrome, C('#ffffff'), BT.chromeShade], { seed: 'trim', dir: Math.PI / 2 });
        K.line([TR0 + 0.004, 1.2, -0.011], [TR0 + 0.004, 0.6, -0.011], C('#ffffff'), 2, { taper: false, alpha: 0.8 });
        P.veil(g, FULL4, [0, H * 0.6], [0, H], C('#4a2a50'), 0, 0.22, { op: 'multiply' });
        P.mottle(g, 'night/strip', { amp: 8 });
        P.gouache(g, 1);
    }
    // the strip (a cel, with the ink line): the paper's rounded corners, the four pictures, the
    // print on its border, the gloss
    function stripDraw(g, c, t, o = {}) {
        const st = stripAt(t, o);
        if (st.u <= 0.001) return;
        const S = (u, v) => c.pt(stripPt(st, u, v)), v0 = 1 - st.out;
        const ru = 0.0045 / STRIP.w, rv = 0.0045 / STRIP.h, outline = [];
        const corner = (cu, cv, a0) => { for (let k = 0; k <= 5; k++) { const a = a0 + (k / 5) * Math.PI / 2; outline.push(S(cu + Math.cos(a) * ru, cv + Math.sin(a) * rv)); } };
        outline.push(S(0, v0), S(1, v0));
        corner(1 - ru, 1 - rv, 0);
        corner(ru, 1 - rv, Math.PI / 2);
        const wpx = Math.hypot(S(1, 0.5)[0] - S(0, 0.5)[0], S(1, 0.5)[1] - S(0, 0.5)[1]);
        // its shadow on the panel: the further it swings out, the further and softer
        const off = 6 + 30 * Math.max(0, st.tilt);
        P.soft(g, 5 + 12 * Math.max(0, st.tilt), (gg) => { P.path(gg, outline.map((p) => [p[0] + off * 0.6, p[1] + off])); gg.fillStyle = 'rgba(90,30,60,0.32)'; gg.fill(); });
        // the back of the card at the slot's mouth when it bows (a sliver of its edge)
        Cel.piece(g, {
            shape: outline.map((p) => [p[0], p[1], 1]), fill: css(BT.paper), seed: 'strip', line: { w: 1.6, color: css(C('#8a7a82')) },
            inside: (gg) => {
                // the paper's light: a little cooler towards its foot as it swings out
                P.veil(gg, outline, S(0.5, v0), S(0.5, 1), BT.paperShade, 0, 0.5 + 0.4 * Math.max(0, st.tilt), {});
                for (let i = 0; i < 4; i++) {
                    const [a, b] = picV(i), q4 = [S(PU[0], a), S(PU[1], a), S(PU[1], b), S(PU[0], b)];
                    if (o.frame) { gg.save(); P.path(gg, q4); gg.clip(); o.frame(gg, i, q4); gg.restore(); }
                    else flat(gg, q4, BT.paperShade);
                    P.path(gg, q4); gg.strokeStyle = css(BT.paperEdge); gg.lineWidth = 1.1; gg.stroke();
                }
                // the foot: the name, two stars, the date stamp in the printer's orange
                const fq = (u0, va, u1, vb) => quad(S(u0, va), S(u1, va), S(u1, vb), S(u0, vb));
                const fy = picV(3)[1] + 0.012;
                fitText(gg, fq(0.16, fy, 0.84, fy + 0.04), 'フォト ポッケ', 0, 0, 1, 1, BT.band, { seed: 'snm' });
                for (const u of [0.07, 0.93]) { const p = S(u, fy + 0.02), s = wpx * 0.075; write(gg, '★', { o: [p[0] - s / 2, p[1] - s / 2], u: [s, 0], v: [0, s] }, { col: BT.starPink, w: s * 0.08, seed: 'sst' + u }); }
                fitText(gg, fq(0.5, fy + 0.046, 0.92, fy + 0.072), '8.14', 0, 0, 1, 1, BT.stamp, { seed: 'date', gap: 0.08, align: 'left' });
                write(gg, '♥', { o: S(0.12, fy + 0.05), u: [wpx * 0.07, 0], v: [0, wpx * 0.07] }, { col: BT.starPink, w: 1.5, seed: 'sh' });
                // the gloss: a broad soft sheen across the pictures that slides as it swings, and
                // the sharp line of the arcade's lamps on it
                gg.save(); gg.globalCompositeOperation = 'screen';
                const sv = 0.3 + 0.25 * st.tilt;
                P.soft(gg, wpx * 0.08, (g2) => { P.path(g2, [S(-0.1, sv - 0.2), S(1.1, sv - 0.1), S(1.1, sv + 0.02), S(-0.1, sv - 0.08)]); g2.fillStyle = 'rgba(255,255,255,0.3)'; g2.fill(); });
                P.rule(gg, S(-0.1, sv + 0.06), S(1.1, sv + 0.16), C('#ffffff'), wpx * 0.035, { alpha: 0.5, taper: false });
                P.rule(gg, S(-0.1, sv + 0.36), S(1.1, sv + 0.46), C('#fff0f6'), wpx * 0.14, { alpha: 0.12, taper: false });
                gg.restore();
            },
        });
        // the card's thickness: a hair of shade down its right edge
        P.rule(g, S(1, v0), S(1, 1 - rv), BT.paperEdge, 1.6, { taper: false, alpha: 0.9 });
    }
    function backStrip(g, env, view, t, o) {
        const c = cam(view);
        Motion.sprite('night/strip/' + view, FULL, env.k, (gg) => paintPanel(gg, view)).draw(g);
        if (o.between) o.between(g, c);
        stripDraw(g, c, t, o);
        return c;
    }
    // the arcade's light at the side panel (for a hand that takes the strip)
    function stripLight(x, y, z, t, o = {}) {
        return { col: C('#f4e8f0'), k: 0.6, mul: [1.0, 0.97, 1.02], add: [16, 8, 18] };
    }

    // ================================================================== 4. THE ROOFTOP
    // The flat roof of a four-storey block of flats on the left bank (the first row of houses
    // under the bank, in sets/town.js's plan at about x −50, z 60): its deck 13.5 m up, the town
    // seen over it upstream towards the sunrise (Sky.DSUN, azimuth 158). Built as such roofs were
    // in the 1970s: a deck of asphalt sheet laid in strips (laps 1 m apart, patched), loose gravel
    // in the corners and along the edges, a low concrete upstand (0.32) with an aluminium coping
    // and a galvanised pipe guard rail (1.1 m, posts every 1.5 m, a middle rail at 0.65), the
    // roof drain in a corner and its scupper; the staircase's hut with its steel door and the
    // caged bulb over it; the elevated water tank: a steel cylinder 2.0 across and 1.8 high on a
    // stand of four angle legs 2.3 m high (1.6 apart) with X bracing and ties, a ladder up one
    // side, its pipes down to the deck (the supply with its gate valve, the overflow); a TV antenna mast with VHF and UHF Yagis on guys; two
    // laundry posts with their pole; a mushroom vent; an air conditioner's outdoor unit; the
    // tenants' styrofoam boxes of spring onions; a puddle from the evening's shower.
    // THE PLAN (roof metres: y up from the deck; z towards the view, which is town azimuth 155;
    // x to the right of it; the deck x −6.5…4.5, z −4…5.5; town = ROOF.at + x·(cos 155°, 0,
    // −sin 155°) + z·(sin 155°, 0, cos 155°) + y):
    //   the tank's stand: legs at x −2.6 / −1.0, z 1.6 / 3.2, on concrete plinths 0.3 high; low
    //     ties at 0.45 and middle ties at 1.35 round all four faces, X bracing on the back (z 1.6)
    //     and left (x −2.6) faces, the tank's beams at 2.3; the ladder up the back face at x −1.4
    //   the cast (marks, at their hips on the deck): Riku x −1.05 (his back to the stand's front
    //     right leg), Akane x −1.5 (her back to the low tie beside him), z 3.45, both facing +z
    //   the hut x −5.6…−3.4, z −3.6…−1.6, 2.5 high, its door on the +x face, the antenna on its
    //     roof; the laundry posts at (2.0, 5.1) and (3.8, 5.1) with the pole between at 1.75; the
    //     vent at (2.3, 2.9); the drain at (4.1, 5.1); the puddle about (1.2, 4.3); a beer crate
    //     someone sits on at (1.5, 1.4); the onions' boxes along the left upstand; a broom, a hose,
    //     the wind's leaves and a lost clothes peg
    // VIEWS: 'roof' (from behind them at standing height, through the stand: the tank's belly at
    //   the top left, the two at the foot of its front legs, the rail, the town under the bank and
    //   the river upstream, the sunrise's glow right of centre; the stand's front face and right
    //   face pass in front of them: fore()), 'roof2' (low, from the front rail looking back at
    //   them, a two-shot: their faces in the east's light, the stand behind them and the tank's
    //   belly over them, the hut and its bulb, the west sky still night).
    //   Night to first light over bars 129–131: o.dawn 0…1 (default from the time). The night
    //   paints are graded as the town's night is (Crossing.nightGrade), the first light's as
    //   sets/town.js paints it; the sky is Sky.night with a thinning aurora, then Sky.dawn. The
    //   aurora is one long arc across the northern sky: low in the east in 'roof' (az 168), low
    //   in the west in 'roof2' (az −14).
    const RD = Math.PI / 180, ROOF = { at: [-50, 13.5, 60], head: 155, deck: [-6.5, 4.5, -4, 5.5], up: 0.32, rail: 1.1, mid: 0.65 };
    const STAND = { xs: [-2.6, -1.0], zs: [1.6, 3.2], top: 2.3, R: 1.0, h: 1.8, cx: -1.8, cz: 2.4 };
    const LAUNDRY = { x0: 2.0, x1: 3.8, z: 5.1, y: 1.75 }, VENT = [2.3, 0, 2.9], DRAIN = [4.1, 0, 5.1], PUDDLE = [1.2, 4.3], CRATE = [1.5, 0, 1.4];
    const HUT = [-5.6, -3.4, 0, 2.5, -3.6, -1.6], BULB = [-3.28, 2.12, -2.6];
    const toTownR = (p) => { const a = ROOF.head * RD, ca = Math.cos(a), sa = Math.sin(a); return [ROOF.at[0] + p[0] * ca + p[2] * sa, ROOF.at[1] + p[1], ROOF.at[2] - p[0] * sa + p[2] * ca]; };
    const RVIEW = (eye, yaw, f, cy, marks, extra = {}) => ({ kind: 'roof', eye, yaw, target: [eye[0] + Math.sin(yaw * RD), eye[1], eye[2] + Math.cos(yaw * RD)], level: true, f, cx: 720, cy, marks, ...extra });
    const RMARKS = { riku: [-1.05, 0, 3.45], akane: [-1.5, 0, 3.45] };
    const RVIEWS = {
        roof: RVIEW([0.9, 1.3, -0.6], -12, 760, 430, RMARKS, { town: true }),
        roof2: RVIEW([-0.7, 0.8, 5.2], -161, 900, 540, RMARKS),
    };
    // the east (the glow low over the sunrise) in roof metres, and the night's tint (sets/town.js)
    const EASTR = (() => { const a = (typeof Sky !== 'undefined' && Sky.DSUN ? Sky.DSUN.az : 158) - ROOF.head, e = 8; return [Math.cos(e * RD) * Math.sin(a * RD), Math.sin(e * RD), Math.cos(e * RD) * Math.cos(a * RD)]; })();
    const RN = { tint: C('#2e3656'), lamp: C('#ffcf8a') };
    // (the morning's paints as they must land after the print, as sets/town.js's first light has them)
    const RDW = { slate: tgt('#3d4664'), skyl: tgt('#7c869c'), eglow: tgt('#d8b484') };
    /** How far the night has gone towards first light at t: 0…1 (o.dawn overrides). */
    const dawnOf = (t, o = {}) => (o.dawn !== undefined ? clamp(o.dawn) : smooth(B(129), B(131), t));
    // a paint lit on the roof: MODE 'night' (the sky's blue, the hut's bulb) or 'dawn' (the
    // morning's: blue-grey from above, warm from the east; the bulb weak), n the face's normal
    let RMODE = 'night', RLIGHTS = true;
    // a colour as it must be painted to land on itself after the print (cached by 2-level steps)
    const TGTC = new Map();
    const tgtA = (v) => {
        const k = v.map((x) => Math.round(clamp(x, 0, 255) / 2) * 2), key = k.join(',');
        let o = TGTC.get(key);
        if (!o) { o = tgt('#' + k.map((x) => Math.min(255, x).toString(16).padStart(2, '0')).join('')); TGTC.set(key, o); }
        return o;
    };
    function rl(col, n, p, k = 1) {
        col = C(col);
        const nl = Math.hypot(n[0], n[1], n[2]) || 1, ny = n[1] / nl, ne = (n[0] * EASTR[0] + n[1] * EASTR[1] + n[2] * EASTR[2]) / nl;
        let v;
        if (RMODE === 'night') {
            const kk = clamp(0.45 * ny + 0.12 * ne - (ny < -0.3 ? 0.3 : 0), -1, 1), v0 = (0.42 + 0.07 * kk + 0.07 * Math.max(0, ny)) * k;
            v = mix([col[0] * v0 * 0.82, col[1] * v0 * 0.88, col[2] * v0 * 1.12], RN.tint, 0.34 - 0.06 * kk);
        } else {
            // (a little under the town's first light, and cooler: the print's finish warms it)
            const v0 = (0.66 + 0.07 * Math.max(0, ny) + 0.08 * Math.max(0, ne) - 0.1 * Math.max(0, -ne) - (ny < -0.3 ? 0.1 : 0)) * k;
            v = mix(mul(col, v0), RDW.slate, 0.3 - 0.07 * Math.max(0, ny) - 0.08 * Math.max(0, ne));
            if (ny > 0) v = mix(v, mul(mix(col, RDW.skyl, 0.5), 0.86), 0.24 * ny);
            if (ne > 0) v = mix(v, mul(mix(col, RDW.eglow, 0.4), 0.92), 0.32 * ne);
        }
        if (RLIGHTS) {
            const dx = BULB[0] - p[0], dy = BULB[1] - p[1], dz = BULB[2] - p[2], d2 = dx * dx + dy * dy + dz * dz, d = Math.sqrt(d2) + 1e-6;
            const f = clamp(((n[0] * dx + n[1] * dy + n[2] * dz) / (nl * d)) * 0.75 + 0.25), e = (RMODE === 'night' ? 0.95 : 0.4) * f * Math.exp(-d2 / 20);
            if (e > 0.01) v = mix(v, mul(mix(col, RN.lamp, 0.4), 0.9), clamp(e) * 0.65);
        }
        // (at first light most of the way to its own colour after the print: a tar sheet in the
        // morning twilight is a cool slate, not the tan the print's warm cast would make of it)
        if (RMODE !== 'night') v = mix(v, tgtA(v), 0.5);
        return v;
    }
    // ---- the pieces, each in the roof's metres through a kit K on camera c
    // a box (x0, x1, y0, y1, z0, z1): its faces that face the camera, each lit by its normal
    function rbox(K, c, b, col, o = {}) {
        const [x0, x1, y0, y1, z0, z1] = b, E = c.eye, ctr = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2];
        const F = [
            [[0, 1, 0], [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], E[1] > y1],
            [[0, -1, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]], E[1] < y0],
            [[-1, 0, 0], [[x0, y1, z1], [x0, y1, z0], [x0, y0, z0], [x0, y0, z1]], E[0] < x0],
            [[1, 0, 0], [[x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]], E[0] > x1],
            [[0, 0, -1], [[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], E[2] < z0],
            [[0, 0, 1], [[x1, y1, z1], [x0, y1, z1], [x0, y0, z1], [x1, y0, z1]], E[2] > z1],
        ];
        const out = {};
        F.forEach(([n, pts, vis], i) => {
            if (!vis) return;
            const cc = rl(o.cols?.[i] ?? col, n, ctr, o.k ?? 1);
            if (o.flat) K.fill(pts, cc); else K.paint(pts, cc, { seed: (o.seed ?? 'box') + i, wob: o.wob ?? 0.4, streak: o.streak ?? 0.6, dir: o.dir });
            out[i] = pts;
        });
        return out;
    }
    // a rod from a to b (a pipe, a leg, a rail) as a ruled line with its lit side
    function rod(K, c, a, b, d, col, o = {}) {
        const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], s = c.scaleAt(m), w = Math.max(o.min ?? 1, d * s);
        if (c.depth(m) < 0.15) return;
        const ax = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], toE = [c.eye[0] - m[0], c.eye[1] - m[1], c.eye[2] - m[2]];
        // its normals: towards the sky and the east, as a cylinder shows them
        const al = Math.hypot(...ax) || 1, u = ax.map((v) => v / al), up = [0, 1, 0], dot = up[0] * u[0] + up[1] * u[1] + up[2] * u[2];
        const nUp = [up[0] - u[0] * dot, up[1] - u[1] * dot, up[2] - u[2] * dot], nl = Math.hypot(...nUp);
        const nTop = nl > 0.2 ? nUp : [toE[0], 0, toE[2]];
        const base = rl(col, toE, m, o.k ?? 1), lit = rl(col, nTop, m, o.k ?? 1);
        let sg = c.seg(a, b);
        if (sg) sg = clipSeg(sg[0], sg[1]);
        if (!sg) return;
        const [sa, sb] = sg;
        P.rule(K.g, sa, sb, base, w, { taper: false, wob: 0, dry: o.dry ?? 0 });
        if (w > 2.2) {
            // the lit edge: on the side the light comes from (the sky at night, the east at dawn)
            const L = RMODE === 'night' ? [0, 1, 0] : [EASTR[0] * 0.7, 0.7, EASTR[2] * 0.7], s0 = c.pt(m), s1 = c.pt([m[0] + L[0] * 0.05, m[1] + L[1] * 0.05, m[2] + L[2] * 0.05]);
            const dx = sb[0] - sa[0], dy = sb[1] - sa[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl, sgn = Math.sign(nx * (s1[0] - s0[0]) + ny * (s1[1] - s0[1])) || -1, off = w * 0.24 * sgn;
            P.rule(K.g, [sa[0] + nx * off, sa[1] + ny * off], [sb[0] + nx * off, sb[1] + ny * off], tone(lit, 0.07), w * 0.32, { taper: false, alpha: 0.85 });
        }
    }
    const rkit = (g, c) => Object.assign(kit(g, c), { g, c });
    const RC = Object.fromEntries(Object.entries({
        deck: '#8a7f88', lap: '#6c6370', patch: '#827985', patchNew: '#7c7586', bubble: '#a69ca4', stain: '#5a5260',
        gravel: '#b9ada8', gravelDark: '#958b94', gravelLight: '#d6ccc4', conc: '#cfc6c2', concShade: '#aaa0a4', coping: '#dcdedb',
        rail: '#a9c6b2', rust: '#a8664c', hut: '#d8cec8', hutStain: '#b8aaa8', door: '#e6dabe', doorFrame: '#b8ac94',
        tank: '#a5c8c3', tankShade: '#86aaa8', stand: '#626e96', plinth: '#c9c0bc', ladder: '#7280a2',
        alu: '#c9cdd2', pipe: '#9ea6b0', pole: '#d6ceb0', post: '#c3cccb', towel: '#ea8f92', sock: '#8eb2e2', peg: '#f2d060',
        styro: '#eeece4', soil: '#5c4440', onion: '#80a55c', onionLight: '#a8c878', ac: '#e0ddd4', vent: '#c5c9cd', ink: '#3b3640',
    }).map(([k, v]) => [k, C(v)]));
    const rr = (seed) => P.rng('roof/' + seed);
    // the deck: its sheet in strips (laps along x every metre), patches, blisters, gravel by the
    // upstands and round the drain, the drain's sump, the puddle (the sky in it)
    function deck(K, c, view) {
        const [x0, x1, z0, z1] = ROOF.deck, g = K.g, r = rr('deck');
        const dk = (x, z) => [x, 0, z];
        K.paint([dk(x0, z0), dk(x1, z0), dk(x1, z1), dk(x0, z1)], rl(RC.deck, [0, 1, 0], [0, 0, 2]), { seed: 'deck', streak: 0.7, dir: 0 });
        // the far deck in the air's colour a little, the near warmer (a glaze by distance)
        for (let z = z0 + 1; z < z1; z += 1) {
            K.line(dk(x0, z), dk(x1, z), rl(RC.lap, [0, 1, 0], [0, 0, z]), Math.max(1, 0.03 * K.sc(dk((x0 + x1) / 2, z))), { taper: false, alpha: 0.75, wob: 0.3 });
            K.line(dk(x0, z + 0.03), dk(x1, z + 0.03), rl(RC.bubble, [0, 1, 0], [0, 0, z]), Math.max(1, 0.012 * K.sc(dk((x0 + x1) / 2, z))), { taper: false, alpha: 0.7 });
        }
        // cracks in the sheet (fine wavy lines), dirt along the upstands' feet
        { const rc = rr('crack'); for (let i = 0; i < 9; i++) { let x = x0 + 0.5 + rc() * (x1 - x0 - 1), z = z0 + 0.5 + rc() * (z1 - z0 - 1); const pts = []; for (let k = 0; k < 6; k++) { pts.push(c.pt(dk(x, z))); x += (rc() - 0.5) * 0.3; z += 0.08 + rc() * 0.1; } if (c.depth(dk(x, z)) > 0.6) P.stroke(g, pts, 1.1, rl(RC.stain, [0, 1, 0], dk(x, z)), { alpha: 0.6 }); } }
        // the bulb's shadows of the stand's legs, long across the deck (at night, in its light)
        if (RLIGHTS && RMODE === 'night') {
            const sh = (p) => { const k = BULB[1] / (BULB[1] - p[1]); return dk(BULB[0] + (p[0] - BULB[0]) * k, BULB[2] + (p[2] - BULB[2]) * k); };
            for (const x of STAND.xs) for (const zz of STAND.zs) { const a = sh([x, 0.3, zz]), b = sh([x, 1.5, zz]); let sg = c.seg(a, b); if (sg) sg = clipSeg(sg[0], sg[1]); if (sg) P.rule(g, sg[0], sg[1], rl(RC.stain, [0, 1, 0], a), Math.max(2, 0.09 * c.scaleAt(a)), { taper: true, alpha: 0.55 }); }
            for (const zz of STAND.zs) { const a = sh([STAND.xs[0], 0.45, zz]), b = sh([STAND.xs[1], 0.45, zz]); let sg = c.seg(a, b); if (sg) sg = clipSeg(sg[0], sg[1]); if (sg) P.rule(g, sg[0], sg[1], rl(RC.stain, [0, 1, 0], a), Math.max(1.5, 0.05 * c.scaleAt(a)), { taper: false, alpha: 0.45 }); }
        }
        // patches of newer sheet, their edges sealed
        [[-0.4, 1.2, 0.8, 0.6, RC.patch], [1.4, 3.0, 0.9, 0.7, RC.patchNew], [-3.8, 3.6, 1.2, 0.8, RC.patch], [-0.2, -2.2, 1.4, 0.9, RC.patchNew], [2.0, -1.0, 0.7, 0.6, RC.patch]].forEach(([x, z, w, d, col], i) => {
            const q = [dk(x, z), dk(x + w, z + 0.05), dk(x + w - 0.04, z + d), dk(x - 0.03, z + d - 0.04)];
            K.paint(q, rl(col, [0, 1, 0], dk(x, z)), { seed: 'patch' + i, streak: 0.5 });
            // its sealed edge: a dark bead of mastic round it, the lap's lit lip along its far side
            const p = K.poly(q); if (p.length > 2) { P.path(g, p); g.closePath(); g.strokeStyle = css(rl(RC.stain, [0, 1, 0], dk(x, z)), 0.45); g.lineWidth = Math.max(1, 0.018 * K.sc(dk(x, z))); g.stroke(); }
            K.line(q[3], q[2], rl(RC.bubble, [0, 1, 0], q[2]), Math.max(1, 0.012 * K.sc(q[2])), { taper: false, alpha: 0.55 });
        });
        // blisters (a soft round lift with its lit top) and tar stains
        for (let i = 0; i < 26; i++) {
            const x = x0 + 0.4 + r() * (x1 - x0 - 0.8), z = z0 + 0.4 + r() * (z1 - z0 - 0.8), p = dk(x, z);
            if (c.depth(p) < 0.6) continue;
            const q = c.pt(p), s = c.scaleAt(p), w = (0.08 + r() * 0.12) * s, h = w * clamp(c.eye[1] / Math.max(0.5, c.depth(p)), 0.15, 0.6);
            if (i % 3) { P.dab(g, q[0], q[1], w, h, 0, rl(RC.stain, [0, 1, 0], p), { seed: 'st' + i, alpha: 0.45 }); continue; }
            P.dab(g, q[0], q[1], w, h, 0, rl(RC.bubble, [0, 1, 0], p), { seed: 'bl' + i, alpha: 0.7 });
            P.dab(g, q[0] - w * 0.12, q[1] - h * 0.15, w * 0.45, h * 0.35, 0, rl(tone(RC.bubble, 0.08), [0, 1, 0], p), { seed: 'bh' + i, alpha: 0.7 });
        }
        // the sheet's mineral grit, seen near: fine pale and dark grains, and a few leaves and a
        // lost clothes peg the wind brought
        { const rg = rr('grit');
            for (let x = x0 + 0.25; x < x1; x += 0.5) for (let z = z0 + 0.25; z < z1; z += 0.5) {
                const d = c.depth(dk(x, z)); if (d < 0.6 || d > 7) continue;
                const n = Math.round(clamp(26 / d, 3, 22));
                for (let i = 0; i < n; i++) { const p = dk(x + (rg() - 0.5) * 0.5, z + (rg() - 0.5) * 0.5), q = c.pt(p), sc = c.scaleAt(p), w = Math.max(1, sc * (0.006 + rg() * 0.008)); P.dab(g, q[0], q[1], w, w * 0.6, 0, rl(rg() < 0.5 ? RC.gravelDark : RC.stain, [0, 1, 0], p), { seed: 'gr' + i, alpha: 0.5 }); }
            }
            const LV = ['#9a6a3c', '#7d5a38', '#a8843c'];
            for (let i = 0; i < 9; i++) { const p = dk(-0.6 + rg() * 3.2, -0.2 + rg() * 2.6), d = c.depth(p); if (d < 0.6) continue; const q = c.pt(p), sc = c.scaleAt(p), fl = clamp(c.eye[1] / Math.max(0.5, d), 0.25, 0.8), a = rg() * Math.PI; P.dab(g, q[0], q[1], sc * 0.06, sc * 0.03 * fl * 2, a, rl(C(LV[i % 3]), [0, 1, 0], p), { seed: 'lf' + i }); P.rule(g, [q[0] - Math.cos(a) * sc * 0.03, q[1] - Math.sin(a) * sc * 0.015], [q[0] + Math.cos(a) * sc * 0.04, q[1] + Math.sin(a) * sc * 0.02], rl(C('#5a4030'), [0, 1, 0], p), 1, { alpha: 0.6 }); }
            { const p = dk(0.3, 0.9); if (c.depth(p) > 0.6) { const q = c.pt(p), sc = c.scaleAt(p); P.dab(g, q[0], q[1], sc * 0.07, sc * 0.022, 0.3, rl(RC.peg, [0, 1, 0], p), { seed: 'lostpeg' }); P.dab(g, q[0] + sc * 0.02, q[1] - sc * 0.004, sc * 0.02, sc * 0.012, 0.3, rl(tone(RC.peg, -0.2), [0, 1, 0], p), { seed: 'lostpeg2' }); } } }
        // gravel: along every upstand, a bank 0.5 wide, and a spill round the drain
        const stones = (x, z, n, rad, seed) => { const rg = rr(seed); for (let i = 0; i < n; i++) { const a = rg() * Math.PI * 2, d = Math.sqrt(rg()) * rad, p = dk(x + Math.cos(a) * d * 1.4, z + Math.sin(a) * d); if (c.depth(p) < 0.5) continue; const q = c.pt(p), s = c.scaleAt(p), w = s * (0.018 + rg() * 0.022), h = w * clamp(c.eye[1] / Math.max(0.5, c.depth(p)), 0.3, 0.8); const k = rg(); P.dab(g, q[0], q[1], w, h, rg() * 3, rl(k < 0.4 ? RC.gravel : k < 0.75 ? RC.gravelDark : RC.gravelLight, [0, 1, 0], p), { seed: seed + i }); } };
        const band = (ax, az, bx, bz, seed) => { const L = Math.hypot(bx - ax, bz - az), n = Math.ceil(L / 0.35); for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, x = lerp(ax, bx, u), z = lerp(az, bz, u), d = c.dist(dk(x, z)); if (d > 14) continue; stones(x, z, Math.round(clamp(90 / d, 6, 40)), 0.28, seed + k); } };
        band(x0 + 0.3, z1 - 0.3, x1 - 0.3, z1 - 0.3, 'gf');
        band(x1 - 0.3, z0 + 0.3, x1 - 0.3, z1 - 0.3, 'gr');
        band(x0 + 0.3, z0 + 0.3, x0 + 0.3, z1 - 0.3, 'gl');
        band(x0 + 0.3, z0 + 0.3, x1 - 0.3, z0 + 0.3, 'gb');
        stones(DRAIN[0] - 0.1, DRAIN[2] - 0.2, 60, 0.6, 'gd');
        // the drain: its sump a darker dish, the dome strainer of cast iron in it
        { const p = dk(DRAIN[0], DRAIN[2]), q = c.pt(p), s = c.scaleAt(p), fl = clamp(c.eye[1] / Math.max(0.5, c.depth(p)), 0.15, 0.7);
            if (c.depth(p) > 0.5) {
                P.dab(g, q[0], q[1], s * 0.5, s * 0.5 * fl, 0, rl(RC.stain, [0, 1, 0], p), { seed: 'sump', alpha: 0.85 });
                P.dab(g, q[0], q[1] - s * 0.03, s * 0.2, s * 0.13, 0, rl(C('#4e4a58'), [0, 1, 0], p), { seed: 'dome' });
                for (let k = -2; k <= 2; k++) P.rule(g, [q[0] + k * s * 0.03, q[1] - s * 0.09], [q[0] + k * s * 0.034, q[1] + s * 0.02], rl(C('#7a7686'), [0, 1, 0], p), Math.max(1, s * 0.008), { taper: false });
            } }
        // the puddle: a low place in the sheet holding the sky (and the rail, upside down)
        puddle(K, c, view);
    }
    // the sky as the puddle shows it at a point of the deck: the reflected ray's colour
    function skyIn(c, p) {
        const d = [p[0] - c.eye[0], -(p[1] - c.eye[1]), p[2] - c.eye[2]], az = ROOF.head + Math.atan2(d[0], d[2]) / RD, el = Math.atan2(d[1], Math.hypot(d[0], d[2])) / RD;
        // (the water gives back the sky a little lower and a little paler than it is: the glow
        // over the town's lights fills a puddle seen this flat)
        return RMODE === 'night' ? tone(Sky.nightAt(az, el * 0.5), 0.04) : Sky.dawnAt(az, el * 0.7);
    }
    function puddle(K, c, view) {
        const g = K.g, [cx, cz] = PUDDLE, pts = [];
        for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, rad = 0.62 + 0.16 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 5 + 2); pts.push([cx + Math.cos(a) * rad * 1.3, 0.001, cz + Math.sin(a) * rad * 0.7]); }
        const sp = K.poly(pts);
        if (sp.length < 3) return;
        const near = [cx, 0, cz - 0.5], far = [cx, 0, cz + 0.5];
        g.save(); P.path(g, sp); g.clip();
        P.grade(g, sp, c.pt(far), c.pt(near), [mul(skyIn(c, far), 0.92), mul(skyIn(c, [cx, 0, cz]), 0.88), mul(skyIn(c, near), 0.84)], { seed: 'puddle', streak: 0.3, dir: 0 });
        // the rail and its posts upside down in it, the far upstand's dark line
        const flip = (p) => [p[0], -p[1], p[2]];
        for (const y of [ROOF.rail, ROOF.mid]) { let sg = c.seg(flip([x0r, y, ROOF.deck[3]]), flip([x1r, y, ROOF.deck[3]])); if (sg) P.rule(g, sg[0], sg[1], rl(RC.ink, [0, 1, 0], [cx, 0, cz]), Math.max(1, 0.03 * c.scaleAt([cx, 0, ROOF.deck[3]])), { taper: false, alpha: 0.55 }); }
        for (let x = -6.5; x <= 4.5; x += 1.5) { const sg = c.seg(flip([x, 0, ROOF.deck[3]]), flip([x, ROOF.rail, ROOF.deck[3]])); if (sg) P.rule(g, sg[0], sg[1], rl(RC.ink, [0, 1, 0], [cx, 0, cz]), Math.max(1, 0.04 * c.scaleAt([x, 0, ROOF.deck[3]])), { taper: false, alpha: 0.5 }); }
        { const sg = c.seg(flip([-6.5, ROOF.up, ROOF.deck[3]]), flip([4.5, ROOF.up, ROOF.deck[3]])), s2 = c.seg(flip([-6.5, 0, ROOF.deck[3]]), flip([4.5, 0, ROOF.deck[3]])); if (sg && s2) flat(g, [sg[0], sg[1], s2[1], s2[0]], rl(RC.concShade, [0, 0, -1], [cx, 0, cz]), 0.7); }
        // at night: the aurora's rays in it (in the view that faces them), green smears standing
        // down from the far edge, and two stars; at first light the east's glow in its far half
        if (RMODE === 'night') {
            const ra = rr('pud-aur');
            if (view === 'roof') for (let i = 0; i < 7; i++) { const p0 = [cx - 0.9 + ra() * 1.8, 0.002, cz + 0.25 + ra() * 0.25], a0 = c.pt(p0), s0 = c.scaleAt(p0), L = s0 * (0.08 + ra() * 0.14); P.rule(g, a0, [a0[0], a0[1] + L], tgt('#8fe0a8'), Math.max(1.5, s0 * (0.008 + ra() * 0.01)), { alpha: 0.18 + ra() * 0.2, taper: true }); }
            for (let i = 0; i < 2; i++) { const p0 = [cx - 0.4 + ra() * 0.8, 0.002, cz - 0.1 + ra() * 0.3], q0 = c.pt(p0); P.dab(g, q0[0], q0[1], 2.4, 2.4, 0, C('#e8ecff'), { seed: 'pst' + i, alpha: 0.7 }); }
        }
        // the wind's ripples: a few pale dashes across it
        const r = rr('ripple');
        for (let i = 0; i < 9; i++) { const p = [cx + (r() - 0.5) * 1.4, 0.002, cz + (r() - 0.5) * 0.7], q = c.pt(p), s = c.scaleAt(p); P.rule(g, [q[0] - s * 0.12, q[1]], [q[0] + s * 0.12, q[1]], tone(skyIn(c, p), 0.08), Math.max(1, s * 0.006), { alpha: 0.6 }); }
        g.restore();
        // its wet rim: the sheet darker round it
        P.path(g, sp); g.strokeStyle = css(rl(RC.stain, [0, 1, 0], [cx, 0, cz]), 0.7); g.lineWidth = Math.max(1.5, 0.03 * c.scaleAt([cx, 0, cz])); g.stroke();
    }
    const x0r = ROOF.deck[0], x1r = ROOF.deck[1];
    // an upstand with its coping along a side (a → b on the deck, n its inward normal), its rail
    function upstand(K, c, a, b, n) {
        const t = 0.15, hw = [n[0] * t, 0, n[2] * t], g = K.g, U = ROOF.up;
        const inner = [[a[0], U, a[2]], [b[0], U, b[2]], [b[0], 0, b[2]], [a[0], 0, a[2]]];
        const top = [[a[0], U, a[2]], [b[0], U, b[2]], [b[0] - hw[0], U, b[2] - hw[2]], [a[0] - hw[0], U, a[2] - hw[2]]];
        const ctr = [(a[0] + b[0]) / 2, U / 2, (a[2] + b[2]) / 2];
        const toE = [c.eye[0] - ctr[0], 0, c.eye[2] - ctr[2]];
        if (n[0] * toE[0] + n[2] * toE[2] > 0) {
            K.paint(inner, rl(RC.conc, n, ctr), { seed: 'up' + a[0] + a[2], streak: 0.6, dir: Math.PI / 2 });
            // rain streaks down from the coping, a damp line at the foot
            const r = rr('ups' + a[0] + a[2]), L = Math.hypot(b[0] - a[0], b[2] - a[2]);
            for (let i = 0; i < L * 2.2; i++) { const u = r(), p0 = [lerp(a[0], b[0], u), U - 0.02, lerp(a[2], b[2], u)], p1 = [p0[0], U - 0.08 - r() * 0.2, p0[2]]; K.line(p0, p1, rl(RC.concShade, n, ctr), Math.max(1, 0.025 * K.sc(p0)), { alpha: 0.5 }); }
            K.line([a[0], 0.02, a[2]], [b[0], 0.02, b[2]], rl(RC.stain, n, ctr), Math.max(1, 0.04 * K.sc(ctr)), { taper: false, alpha: 0.6 });
        }
        if (c.eye[1] > U) K.fill(top, rl(RC.coping, [0, 1, 0], ctr));
        K.line([a[0], U + 0.005, a[2]], [b[0], U + 0.005, b[2]], rl(tone(RC.coping, 0.06), [0, 1, 0], ctr), Math.max(1, 0.012 * K.sc(ctr)), { taper: false });
    }
    function railSide(K, c, a, b) {
        const L = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.round(L / 1.5);
        for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(a[0], b[0], u), z = lerp(a[2], b[2], u); rod(K, c, [x, ROOF.up, z], [x, ROOF.rail + 0.02, z], 0.045, RC.rail); }
        rod(K, c, [a[0], ROOF.rail, a[2]], [b[0], ROOF.rail, b[2]], 0.045, RC.rail);
        rod(K, c, [a[0], ROOF.mid, a[2]], [b[0], ROOF.mid, b[2]], 0.035, RC.rail);
        // rust where the paint has gone: at the posts' feet and the joints
        const g = K.g, r = rr('rust' + a[0] + a[2]);
        for (let k = 0; k <= n; k++) { const u = k / n, p = [lerp(a[0], b[0], u), ROOF.up + 0.06, lerp(a[2], b[2], u)]; if (c.depth(p) < 0.4) continue; const q = c.pt(p), s = c.scaleAt(p); P.dab(g, q[0], q[1], s * 0.05, s * 0.1, 0, rl(RC.rust, [0, 1, 0], p), { seed: 'rf' + k, alpha: 0.7 }); if (r() < 0.5) { const p2 = [p[0], ROOF.rail, p[2]], q2 = c.pt(p2); P.dab(g, q2[0], q2[1], s * 0.06, s * 0.04, 0, rl(RC.rust, [0, 1, 0], p2), { seed: 'rt' + k, alpha: 0.6 }); } }
    }
    // the staircase's hut: concrete with rain stains, its coping, the steel door with its
    // frame, handle and a notice, the caged bulb over it (lit), the AC unit at its side, the
    // antenna on its roof
    function hut(K, c) {
        const [x0, x1, y0, y1, z0, z1] = HUT, g = K.g;
        const f = rbox(K, c, HUT, RC.hut, { seed: 'hut', streak: 0.8, dir: Math.PI / 2 });
        const r = rr('hut');
        // stains down every face it shows, from the coping
        for (const [i, pts] of Object.entries(f)) {
            if (i === '0' || i === '1') continue;
            const [A, Bq] = [pts[0], pts[1]];
            for (let k = 0; k < 14; k++) { const u = r(), p0 = [lerp(A[0], Bq[0], u), y1 - 0.05, lerp(A[2], Bq[2], u)]; K.line(p0, [p0[0], y1 - 0.3 - r() * 1.4, p0[2]], rl(RC.hutStain, [0, 0, 1], p0), Math.max(1, 0.05 * K.sc(p0)), { alpha: 0.35 }); }
        }
        // the coping round the top
        rbox(K, c, [x0 - 0.05, x1 + 0.05, y1, y1 + 0.08, z0 - 0.05, z1 + 0.05], RC.coping, { seed: 'hcop', flat: true });
        // the door on the +x face
        if (c.eye[0] > x1) {
            const dz0 = -3.05, dz1 = -2.15, dy = 2.0, X = x1 + 0.004;
            K.fill([[X, dy + 0.05, dz0 - 0.05], [X, dy + 0.05, dz1 + 0.05], [X, 0, dz1 + 0.05], [X, 0, dz0 - 0.05]], rl(RC.doorFrame, [1, 0, 0], [X, 1, -2.6]));
            K.paint([[X + 0.002, dy, dz0], [X + 0.002, dy, dz1], [X + 0.002, 0.02, dz1], [X + 0.002, 0.02, dz0]], rl(RC.door, [1, 0, 0], [X, 1, -2.6]), { seed: 'door', streak: 0.5, dir: Math.PI / 2 });
            K.line([X + 0.004, 1.0, dz0 + 0.08], [X + 0.004, 1.0, dz0 + 0.2], rl(RC.alu, [1, 0, 0], [X, 1, dz0]), Math.max(1.5, 0.03 * K.sc([X, 1, dz0])), { taper: false });
            const nq = faceQ(c, [X + 0.003, 1.55, dz0 + 0.25], [0, 0, 0.4], [0, -0.26, 0]);
            flat(g, qr(nq, 0, 0, 1, 1), rl(C('#f6f2ea'), [1, 0, 0], [X, 1.4, -2.6]));
            fitText(g, nq, 'タチイリ', 0.1, 0.08, 0.9, 0.45, rl(C('#d23c3c'), [1, 0, 0], [X, 1.4, -2.6]), { seed: 'tc1' });
            fitText(g, nq, 'キンシ', 0.18, 0.52, 0.82, 0.9, rl(C('#d23c3c'), [1, 0, 0], [X, 1.4, -2.6]), { seed: 'tc2' });
            // the bulb in its cage over the door (lit at night, still on at dawn)
            const q = c.pt(BULB), s = c.scaleAt(BULB);
            P.dab(g, q[0], q[1] - s * 0.06, s * 0.14, s * 0.05, 0, rl(RC.alu, [0, -1, 0], BULB), { seed: 'shade' });
            P.dab(g, q[0], q[1], s * 0.08, s * 0.1, 0, C(RMODE === 'night' ? '#fff0c4' : '#f6e8c8'), { seed: 'bulb' });
            for (let k = -1; k <= 1; k++) P.rule(g, [q[0] + k * s * 0.035, q[1] - s * 0.05], [q[0] + k * s * 0.04, q[1] + s * 0.055], rl(RC.ink, [0, 0, 1], BULB), Math.max(1, s * 0.008), { taper: false });
            if (RLIGHTS && RMODE === 'night') P.glow(g, q[0], q[1], s * 1.2, s * 1.0, C('#ffd89a'), 0.35, 'screen');
        }
        // the antenna: a mast on the hut's roof with its two Yagis and guys
        const m0 = [-4.2, y1 + 0.08, -2.9], m1 = [-4.2, y1 + 3.3, -2.9];
        rod(K, c, m0, m1, 0.05, RC.alu);
        for (const [ax, az] of [[-5.4, -3.5], [-3.5, -3.5], [-4.5, -1.7]]) K.line([ax, y1 + 0.08, az], [-4.2, y1 + 2.4, -2.9], rl(RC.ink, [0, 1, 0], m1), 1, { taper: false, alpha: 0.7 });
        const yagi = (y, len, n, el, dir) => {
            const ux = Math.sin(dir), uz = Math.cos(dir), a = [m0[0] - ux * 0.15, y, m0[2] - uz * 0.15], b = [m0[0] + ux * len, y, m0[2] + uz * len];
            rod(K, c, a, b, 0.025, RC.alu, { min: 1 });
            for (let k = 0; k < n; k++) { const u = k / (n - 1), p = [lerp(a[0], b[0], u), y, lerp(a[2], b[2], u)], e = el * (1 - 0.45 * u); K.line([p[0] - uz * e, y, p[2] + ux * e], [p[0] + uz * e, y, p[2] - ux * e], rl(RC.alu, [0, 1, 0], p), Math.max(1, 0.014 * K.sc(p)), { taper: false }); }
        };
        yagi(y1 + 3.1, 1.6, 6, 0.75, 0.9);
        yagi(y1 + 2.5, 1.1, 10, 0.2, 0.75);
        // the AC's outdoor unit against the hut, its fan grille, its pipes
        const ac = [-3.38, -2.68, 0.1, 0.72, -1.55, -0.75];
        rbox(K, c, [ac[0], ac[1], 0, 0.1, ac[4], ac[5]], RC.stand, { flat: true, seed: 'acstand' });
        const fa = rbox(K, c, ac, RC.ac, { seed: 'ac', streak: 0.3 });
        if (fa[3]) {
            // the fan's round grille on its face (in the face's own perspective), rings and spokes
            const P3 = (u, v) => [ac[1] + 0.003, 0.41 + v * 0.22, -1.2 + u * 0.22], ring = (rad) => { const pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push(c.pt(P3(Math.cos(a) * rad, Math.sin(a) * rad))); } return pts; };
            const cc = rl(C('#4c4a58'), [1, 0, 0], P3(0, 0)), lc = rl(RC.ac, [1, 0, 0], P3(0, 0));
            flat(g, ring(1), cc);
            for (let k = 1; k <= 4; k++) P.stroke(g, ring(k / 4), 1.2, lc, { alpha: 0.8 });
            for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI; P.rule(g, c.pt(P3(Math.cos(a), Math.sin(a))), c.pt(P3(-Math.cos(a), -Math.sin(a))), lc, 1.2, { alpha: 0.8 }); }
            const lq = faceQ(c, [ac[1] + 0.003, 0.7, -1.5], [0, 0, 0.14], [0, -0.04, 0]); flat(g, qr(lq, 0, 0, 1, 1), rl(C('#5a7ac4'), [1, 0, 0], P3(0, 0)));
        }
        rod(K, c, [-3.0, 0.5, -1.5], [-3.0, 0.5, -1.62], 0.03, RC.alu);
    }
    // the tank and its stand. part 'near' gives the rods that pass in front of the cast in 'roof'
    function standRods() {
        const [xa, xb] = STAND.xs, [za, zb] = STAND.zs, T = STAND.top, out = [];
        const legs = [[xa, za], [xb, za], [xa, zb], [xb, zb]];
        for (const [x, z] of legs) out.push({ a: [x, 0.3, z], b: [x, T, z], d: 0.075, leg: true, x, z });
        for (const y of [0.45, 1.35]) { out.push({ a: [xa, y, za], b: [xb, y, za], d: 0.05 }, { a: [xa, y, zb], b: [xb, y, zb], d: 0.05 }, { a: [xa, y, za], b: [xa, y, zb], d: 0.05 }, { a: [xb, y, za], b: [xb, y, zb], d: 0.05 }); }
        // X bracing on the back face and the left face, in two tiers
        for (const [y0, y1] of [[0.45, 1.35], [1.35, T - 0.05]]) {
            out.push({ a: [xa, y0, za], b: [xb, y1, za], d: 0.04 }, { a: [xb, y0, za], b: [xa, y1, za], d: 0.04 });
            out.push({ a: [xa, y0, za], b: [xa, y1, zb], d: 0.04 }, { a: [xa, y0, zb], b: [xa, y1, za], d: 0.04 });
        }
        // the ladder up the back face (stiles, rungs) and its hoops above the stand
        const lx = -1.4, lz = za - 0.3;
        out.push({ a: [lx - 0.2, 0, lz], b: [lx - 0.2, T + STAND.h + 0.6, lz], d: 0.035, ladder: true }, { a: [lx + 0.2, 0, lz], b: [lx + 0.2, T + STAND.h + 0.6, lz], d: 0.035, ladder: true });
        for (let y = 0.3; y < T + STAND.h + 0.5; y += 0.3) out.push({ a: [lx - 0.2, y, lz], b: [lx + 0.2, y, lz], d: 0.025, ladder: true });
        for (const p of out) p.near = (p.a[2] >= zb - 0.01 && p.b[2] >= zb - 0.01) || (p.a[0] >= xb - 0.01 && p.b[0] >= xb - 0.01);
        return out;
    }
    // a leg of the stand: an angle 75 × 75, its two flanges lit each by its own normal, rust at
    // its foot and the bolted joints of the ties
    function leg(K, c, rd) {
        const h = rd.d / 2, { x, z } = rd, y0 = rd.a[1], y1 = rd.b[1], g = K.g;
        rbox(K, c, [x - h, x + h, y0, y1, z - h, z + h], RC.stand, { flat: true, k: 1 });
        const ed = c.eye[0] > x ? x + h : x - h, ez = c.eye[2] > z ? z + h : z - h;
        K.line([ed, y0, ez], [ed, y1, ez], rl(tone(RC.stand, 0.1), [0, 1, 0], [x, 1, z]), Math.max(1, 0.012 * K.sc([x, 1, z])), { taper: false, alpha: 0.8 });
        // the ties' joints: a gusset plate bolted on the face the camera sees, its two bolts
        for (const y of [0.45, 1.35]) {
            const fx = Math.abs(c.eye[0] - x) > Math.abs(c.eye[2] - z), n = fx ? [Math.sign(c.eye[0] - x), 0, 0] : [0, 0, Math.sign(c.eye[2] - z)], o0 = [x + n[0] * (h + 0.004), y, z + n[2] * (h + 0.004)], tv = fx ? [0, 0, 1] : [1, 0, 0];
            if (c.depth(o0) < 0.3) continue;
            const Q = (a, b) => [o0[0] + tv[0] * a, y + b, o0[2] + tv[2] * a], pl = [Q(-0.05, 0.09), Q(0.05, 0.09), Q(0.05, -0.09), Q(-0.05, -0.09)];
            K.fill(pl, rl(tone(RC.stand, 0.05), n, o0));
            K.line(pl[0], pl[3], rl(tone(RC.stand, -0.12), n, o0), 1, { taper: false, alpha: 0.7 });
            for (const b of [0.045, -0.045]) { const q = c.pt(Q(0, b)), s = c.scaleAt(o0); P.dab(g, q[0], q[1], Math.max(1.5, s * 0.022), Math.max(1.5, s * 0.022), 0, rl(RC.rust, n, o0), { seed: 'bo' + x + z + y + b }); }
        }
        K.line([x, y0 + 0.02, ez], [x, y0 + 0.25, ez], rl(RC.rust, [0, 0, -1], [x, y0, z]), Math.max(1, 0.05 * K.sc([x, y0, z])), { alpha: 0.5 });
    }
    function tank(K, c) {
        const g = K.g, { cx, cz, R, top: y0, h } = STAND, y1 = y0 + h, N = 64;
        // the beams it sits on (two H-beams along x, two cross ones)
        for (const z of STAND.zs) rbox(K, c, [STAND.xs[0] - 0.15, STAND.xs[1] + 0.15, y0 - 0.15, y0, z - 0.05, z + 0.05], RC.stand, { seed: 'beam' + z, streak: 0.4 });
        // its belly (seen from under it): a disc with a drain boss and the welds' ring
        if (c.eye[1] < y0) {
            const disc = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; disc.push([cx + Math.cos(a) * R, y0, cz + Math.sin(a) * R]); }
            K.paint(disc, rl(RC.tankShade, [0, -1, 0], [cx, y0, cz]), { seed: 'belly', streak: 0.5 });
            const ring = []; for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2; ring.push([cx + Math.cos(a) * R * 0.75, y0, cz + Math.sin(a) * R * 0.75]); }
            const rp = K.poly(ring); if (rp.length > 2) { P.path(g, rp); g.closePath(); g.strokeStyle = css(rl(tone(RC.tankShade, -0.06), [0, -1, 0], [cx, y0, cz]), 0.7); g.lineWidth = Math.max(1, 0.02 * K.sc([cx, y0, cz])); g.stroke(); }
            rod(K, c, [cx + 0.3, y0, cz - 0.2], [cx + 0.3, y0 - 0.25, cz - 0.2], 0.08, RC.alu);
        }
        // its wall in strips, each lit by its own normal (the side the camera sees)
        const ang = (i) => (i / N) * Math.PI * 2;
        for (let i = 0; i < N; i++) {
            const a0 = ang(i), a1 = ang(i + 1), am = (a0 + a1) / 2, n = [Math.cos(am), 0, Math.sin(am)], pm = [cx + n[0] * R, (y0 + y1) / 2, cz + n[2] * R];
            if (n[0] * (c.eye[0] - pm[0]) + n[2] * (c.eye[2] - pm[2]) <= 0) continue;
            const pts = [[cx + Math.cos(a0) * R, y1, cz + Math.sin(a0) * R], [cx + Math.cos(a1) * R, y1, cz + Math.sin(a1) * R], [cx + Math.cos(a1) * R, y0, cz + Math.sin(a1) * R], [cx + Math.cos(a0) * R, y0, cz + Math.sin(a0) * R]];
            K.fill(pts, rl(RC.tank, n, pm));
        }
        // the welded bands and the vertical seams, the rust that runs from them, a stencil
        const visible = (a) => { const n = [Math.cos(a), 0, Math.sin(a)]; return n[0] * (c.eye[0] - (cx + n[0] * R)) + n[2] * (c.eye[2] - (cz + n[2] * R)) > 0; };
        const r = rr('tank');
        for (const y of [y0 + 0.06, y0 + 0.62, y0 + 1.2, y1 - 0.06]) { const pts = []; for (let i = 0; i <= N; i++) { const a = ang(i); if (visible(a)) pts.push(c.pt([cx + Math.cos(a) * R * 1.004, y, cz + Math.sin(a) * R * 1.004])); else if (pts.length) break; } if (pts.length > 1) P.stroke(g, pts, Math.max(1.2, 0.025 * K.sc([cx, y, cz])), rl(RC.tankShade, [0, 0, -1], [cx, y, cz]), { alpha: 0.8 }); }
        for (let k = 0; k < 12; k++) { const a = ang(k * N / 12); if (!visible(a)) continue; const p0 = [cx + Math.cos(a) * R * 1.004, y0, cz + Math.sin(a) * R * 1.004]; K.line(p0, [p0[0], y1, p0[2]], rl(RC.tankShade, [Math.cos(a), 0, Math.sin(a)], p0), Math.max(1, 0.015 * K.sc(p0)), { taper: false, alpha: 0.6 }); }
        for (let k = 0; k < 30; k++) { const a = r() * Math.PI * 2; if (!visible(a)) continue; const yb = [y0 + 0.62, y0 + 1.2, y1 - 0.06][Math.floor(r() * 3)], p0 = [cx + Math.cos(a) * R * 1.006, yb, cz + Math.sin(a) * R * 1.006], n = [Math.cos(a), 0, Math.sin(a)]; K.line(p0, [p0[0], yb - 0.1 - r() * 0.45, p0[2]], rl(RC.rust, n, p0), Math.max(1, 0.03 * K.sc(p0)), { alpha: 0.55 }); }
        // the stencil on the side most turned to the camera
        { const ae = Math.atan2(c.eye[2] - cz, c.eye[0] - cx), n = [Math.cos(ae), 0, Math.sin(ae)], t = [-n[2], 0, n[0]], o = [cx + n[0] * R * 1.01 - t[0] * 0.4, y0 + 1.1, cz + n[2] * R * 1.01 - t[2] * 0.4];
            const q = faceQ(c, o, [t[0] * 0.8, 0, t[2] * 0.8], [0, -0.28, 0]);
            fitText(g, q, 'スイソウ', 0, 0, 1, 1, rl(C('#4a5a7a'), n, o), { seed: 'sten', alpha: 0.75 }); }
        // the lid's rim against the sky over the top edge, the overflow pipe down
        rod(K, c, [cx + R * 0.7, y1 - 0.3, cz - R * 0.7], [cx + R * 0.7, 0.1, cz - R * 0.7 - 0.02], 0.06, RC.alu);
        rod(K, c, [cx + R * 0.7, 0.1, cz - R * 0.72], [cx + R * 0.7 + 0.25, 0.08, cz - R * 0.72], 0.06, RC.alu);
        // the supply pipe from the belly down the back-left leg and away along the deck to the hut
        { const px = cx - 0.45, pz = STAND.zs[0] + 0.25, pc = RC.pipe;
            rod(K, c, [px, y0, pz], [px, 0.12, pz], 0.075, pc);
            rod(K, c, [px, 0.12, pz], [px, 0.12, -1.4], 0.065, pc);
            rod(K, c, [px, 0.12, -1.4], [-3.4, 0.12, -1.4], 0.065, pc);
            // its flange under the belly, a gate valve with its red wheel at chest height
            rod(K, c, [px, y0 - 0.02, pz], [px, y0 - 0.06, pz], 0.14, pc);
            rod(K, c, [px, 1.02, pz], [px, 1.12, pz], 0.1, tone(pc, -0.04));
            rod(K, c, [px, 1.12, pz], [px, 1.2, pz], 0.025, pc);
            const wq = c.pt([px, 1.2, pz]), ws = c.scaleAt([px, 1.2, pz]);
            if (c.depth([px, 1.2, pz]) > 0.3) { const wc = rl(C('#c84a3c'), [0, 1, 0], [px, 1.2, pz]), ring = []; for (let k = 0; k <= 18; k++) { const a = (k / 18) * Math.PI * 2; ring.push([wq[0] + Math.cos(a) * ws * 0.08, wq[1] + Math.sin(a) * ws * 0.08 * clamp(Math.abs(1.2 - c.eye[1]) / 2, 0.15, 0.6)]); } P.stroke(g, ring, Math.max(1.2, ws * 0.016), wc); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.4; P.rule(g, wq, ring[Math.round(a / (Math.PI * 2) * 18) % 18], wc, Math.max(1, ws * 0.01), { taper: false, wob: 0 }); } } }
    }
    function plinth(K, c, x, z) {
        rbox(K, c, [x - 0.17, x + 0.17, 0, 0.3, z - 0.17, z + 0.17], RC.plinth, { seed: 'pl' + x + z, streak: 0.5 });
        // the base plate and its four bolts
        rbox(K, c, [x - 0.1, x + 0.1, 0.3, 0.32, z - 0.1, z + 0.1], RC.stand, { flat: true });
        for (const [dx, dz] of [[-0.07, -0.07], [0.07, -0.07], [-0.07, 0.07], [0.07, 0.07]]) { const p = [x + dx, 0.33, z + dz]; if (c.depth(p) < 0.3) continue; const q = c.pt(p), s = c.scaleAt(p); P.dab(K.g, q[0], q[1], s * 0.025, s * 0.02, 0, rl(RC.rust, [0, 1, 0], p), { seed: 'bolt' + dx + dz + x }); }
    }
    // the laundry: two posts with T-heads, the pole between them, a towel and a pinch hanger
    function laundry(K, c) {
        const g = K.g, A = [LAUNDRY.x0, 0, LAUNDRY.z], Bp = [LAUNDRY.x1, 0, LAUNDRY.z], Y = LAUNDRY.y;
        for (const p of [A, Bp]) { rod(K, c, [p[0], 0, p[2]], [p[0], Y + 0.05, p[2]], 0.05, RC.post); rod(K, c, [p[0], Y, p[2] - 0.3], [p[0], Y, p[2] + 0.3], 0.04, RC.post); rbox(K, c, [p[0] - 0.14, p[0] + 0.14, 0, 0.1, p[2] - 0.14, p[2] + 0.14], C('#7a7484'), { flat: true }); }
        rod(K, c, [A[0] - 0.2, Y + 0.02, A[2] - 0.2], [Bp[0] + 0.2, Y + 0.02, Bp[2] - 0.2], 0.035, RC.pole);
        // the towel over the pole: its back half hanging a little lower than the front, a white
        // band near its hem, its folds; the pinch hanger beside it with a pair of socks
        const pz = LAUNDRY.z - 0.2, tx0 = LAUNDRY.x0 + 0.45, tx1 = tx0 + 0.5, Lc = [tx0 + 0.25, Y - 0.3, pz];
        const layer = (dz, len, col, seed) => {
            const top = (u) => [lerp(tx0, tx1, u), Y + 0.01, pz + dz], bot = (u) => [lerp(tx0, tx1, u) + 0.03 * Math.sin(u * 7), Y - len + 0.025 * Math.sin(u * 9 + 1), pz + dz + 0.04];
            const pts = []; for (let k = 0; k <= 8; k++) pts.push(top(k / 8)); for (let k = 8; k >= 0; k--) pts.push(bot(k / 8));
            K.paint(pts, rl(col, [0, 0, -1], Lc), { seed, streak: 0.6, dir: Math.PI / 2 });
            for (let k = 1; k < 6; k++) { const u = k / 6; K.line(top(u), bot(u), rl(tone(col, -0.09), [0, 0, -1], Lc), Math.max(1, 0.02 * K.sc(Lc)), { alpha: 0.5 }); }
            const b0 = (u) => { const a = top(u), b = bot(u); return [lerp(a[0], b[0], 0.82), lerp(a[1], b[1], 0.82), lerp(a[2], b[2], 0.82)]; }, b1 = (u) => { const a = top(u), b = bot(u); return [lerp(a[0], b[0], 0.88), lerp(a[1], b[1], 0.88), lerp(a[2], b[2], 0.88)]; };
            const band = []; for (let k = 0; k <= 8; k++) band.push(b0(k / 8)); for (let k = 8; k >= 0; k--) band.push(b1(k / 8));
            K.fill(band, rl(C('#f8f2ee'), [0, 0, -1], Lc), 0.9);
        };
        layer(0.03, 0.62, tone(RC.towel, -0.05), 'towelB');
        layer(-0.02, 0.5, RC.towel, 'towelF');
        const hp = [tx1 + 0.35, Y - 0.02, pz];
        K.line(hp, [hp[0], Y - 0.18, hp[2]], rl(RC.alu, [0, 0, -1], hp), Math.max(1, 0.01 * K.sc(hp)), { taper: false });
        const ring = []; for (let k = 0; k <= 16; k++) { const a = (k / 16) * Math.PI * 2; ring.push([hp[0] + Math.cos(a) * 0.15, Y - 0.2, hp[2] + Math.sin(a) * 0.15]); }
        const rp = ring.map((p) => c.pt(p)); P.stroke(g, rp, Math.max(1, 0.012 * K.sc(hp)), rl(RC.peg, [0, 1, 0], hp));
        for (let k = 0; k < 8; k++) { const p = ring[k * 2], q = c.pt(p), s = c.scaleAt(p); P.dab(g, q[0], q[1] + s * 0.02, s * 0.02, s * 0.05, 0, rl(RC.peg, [0, 0, -1], p), { seed: 'peg' + k }); }
        for (const [k, len] of [[3, 0.24], [11, 0.2]]) { const p = ring[k], a = c.pt([p[0], p[1] - 0.02, p[2]]), b = c.pt([p[0] + 0.02, p[1] - len, p[2]]), s = c.scaleAt(p); Cel.piece(g, { shape: [[a[0] - s * 0.03, a[1], 1], [a[0] + s * 0.03, a[1], 1], [b[0] + s * 0.03, b[1]], [b[0] + s * 0.07, b[1] + s * 0.03], [b[0] - s * 0.03, b[1] + s * 0.035]], fill: css(rl(RC.sock, [0, 0, -1], p)), line: false, seed: 'sock' + k }); }
    }
    // a yellow beer crate (someone's seat up here) with a can left on it
    function crate(K, c) {
        const g = K.g, [x, , z] = CRATE, b = [x - 0.23, x + 0.23, 0, 0.3, z - 0.17, z + 0.17];
        const f = rbox(K, c, b, C('#e0bc4e'), { seed: 'crate', streak: 0.2 });
        // its lattice: the side faces' openings darker, the top's grid
        for (const [i, pts] of Object.entries(f)) {
            const q = quad(...K.poly(pts).slice(0, 4));
            if (K.poly(pts).length < 4) continue;
            const dark = rl(C('#8a5a20'), [0, 0, -1], [x, 0.15, z]);
            if (i === '0') { for (let k = 1; k < 5; k++) { P.rule(g, q(k / 5, 0.05), q(k / 5, 0.95), dark, 1.2, { alpha: 0.7 }); P.rule(g, q(0.05, k / 5), q(0.95, k / 5), dark, 1.2, { alpha: 0.7 }); } continue; }
            for (let k = 0; k < 4; k++) flat(g, qr(q, 0.08 + k * 0.23, 0.3, 0.08 + k * 0.23 + 0.15, 0.62), dark, 0.75);
        }
        const cp = [x + 0.05, 0.3, z - 0.02];
        rod(K, c, cp, [cp[0], 0.42, cp[2]], 0.066, C('#d8dce2'));
        const q = c.pt([cp[0], 0.36, cp[2]]), s = c.scaleAt(cp); P.dab(g, q[0], q[1], s * 0.05, s * 0.045, 0, rl(C('#d84a4a'), [0, 0, -1], cp), { seed: 'can' });
    }
    // a broom leaning on the right upstand, its bristles splayed
    function broom(K, c) {
        const a = [4.3, 0.05, 2.0], b = [4.44, 1.25, 2.4];
        rod(K, c, [a[0], 0.2, a[2] + 0.07], b, 0.025, C('#c8a878'));
        const g = K.g, pts = [a, [a[0] + 0.02, 0.24, a[2] + 0.05], [a[0] + 0.03, 0.24, a[2] + 0.11], [a[0] + 0.03, 0.02, a[2] + 0.2]].map((p) => c.pt(p));
        if (pts.every((p) => isFinite(p[0]))) { flat(g, pts, rl(C('#c89a4a'), [-1, 0, 0], a)); for (let k = 0; k < 6; k++) P.rule(g, lerp2(pts[1], pts[2], k / 5), lerp2(pts[0], pts[3], k / 5), rl(C('#8a6a30'), [-1, 0, 0], a), 1, { alpha: 0.6 }); }
    }
    const lerp2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    // a garden hose in coils by the hut
    function hose(K, c) {
        const g = K.g, [x, , z] = [-3.0, 0, -0.6];
        for (let k = 0; k < 4; k++) { const rad = 0.22 - k * 0.025, pts = []; for (let i = 0; i <= 24; i++) { const a = (i / 24) * Math.PI * 2; pts.push(c.pt([x + Math.cos(a) * rad, 0.03 + k * 0.025, z + Math.sin(a) * rad])); } P.stroke(g, pts, Math.max(1.2, 0.025 * K.sc([x, 0, z])), rl(C('#4c9a5c'), [0, 1, 0], [x, 0, z])); }
        P.stroke(g, [c.pt([x + 0.22, 0.03, z]), c.pt([x + 0.6, 0.02, z + 0.3]), c.pt([x + 0.7, 0.02, z + 0.9])], Math.max(1.2, 0.025 * K.sc([x, 0, z])), rl(C('#4c9a5c'), [0, 1, 0], [x, 0, z]));
    }
    function vent(K, c) {
        const g = K.g, p = VENT;
        rod(K, c, [p[0], 0, p[2]], [p[0], 0.55, p[2]], 0.11, RC.vent);
        const q = c.pt([p[0], 0.6, p[2]]), s = c.scaleAt([p[0], 0.6, p[2]]);
        P.dab(g, q[0], q[1], s * 0.26, s * 0.09, 0, rl(RC.vent, [0, 1, 0], p), { seed: 'vcap' });
        P.dab(g, q[0], q[1] + s * 0.03, s * 0.24, s * 0.04, 0, rl(tone(RC.vent, -0.15), [0, -1, 0], p), { seed: 'vcap2' });
        rbox(K, c, [p[0] - 0.1, p[0] + 0.1, 0, 0.05, p[2] - 0.1, p[2] + 0.1], RC.concShade, { flat: true });
    }
    // the onions in their styrofoam boxes along the left upstand, a watering can
    function onions(K, c) {
        const g = K.g;
        for (let i = 0; i < 4; i++) {
            const z0 = -1.2 + i * 0.75, b = [-6.3, -5.85, 0, 0.22, z0, z0 + 0.6];
            rbox(K, c, b, RC.styro, { seed: 'sty' + i, streak: 0.3 });
            if (c.eye[1] > 0.22) K.fill([[b[0] + 0.03, 0.2, b[4] + 0.03], [b[1] - 0.03, 0.2, b[4] + 0.03], [b[1] - 0.03, 0.2, b[5] - 0.03], [b[0] + 0.03, 0.2, b[5] - 0.03]], rl(RC.soil, [0, 1, 0], [b[0], 0.2, z0]));
            const r = rr('on' + i);
            for (let k = 0; k < 14; k++) { const x = lerp(b[0] + 0.06, b[1] - 0.06, r()), z = lerp(b[4] + 0.06, b[5] - 0.06, r()), hh = 0.25 + r() * 0.25, lean = (r() - 0.5) * 0.1; K.line([x, 0.2, z], [x + lean, 0.2 + hh, z + lean * 0.5], rl(k % 3 ? RC.onion : RC.onionLight, [0, 0.5, 1], [x, 0.4, z]), Math.max(1, 0.014 * K.sc([x, 0.3, z])), { taper: true }); }
        }
        const wc = [-5.6, -5.3, 0, 0.26, 2.0, 2.3];
        rbox(K, c, wc, C('#6fa0d0'), { seed: 'wcan', streak: 0.2 });
        rod(K, c, [-5.3, 0.15, 2.15], [-5.05, 0.32, 2.15], 0.025, C('#6fa0d0'));
    }
    // ---- far off (roof2 looks down the river, over the back upstand): what stands higher than
    // the roof's sight line, in town metres: the bath house's chimney, a few taller blocks, the
    // railway bridge's top chord; silhouettes in the air's colour, a few windows lit at night
    const fromTownR = (p) => { const a = ROOF.head * RD, ca = Math.cos(a), sa = Math.sin(a), dX = p[0] - ROOF.at[0], dZ = p[2] - ROOF.at[2]; return [dX * ca - dZ * sa, p[1] - ROOF.at[1], dX * sa + dZ * ca]; };
    const FAR = [
        { x: -46, z: 96, w: 12, d: 9, h: 19, lit: [3, 7] }, { x: -63, z: 88, w: 9, d: 8, h: 16.5, tank: true, lit: [2] }, { x: -30, z: 120, w: 14, d: 10, h: 22, lit: [1, 4, 9] },
        { x: -84, z: 118, w: 16, d: 10, h: 17.5, lit: [5] }, { x: -100, z: 96, w: 10, d: 8, h: 15.8, lit: [] },
    ];
    function farSil(K, c) {
        const g = K.g, sky = (az, el) => (RMODE === 'night' ? Sky.nightAt(az, el) : Sky.dawnAt(az, el));
        const silAt = (p) => { const d = c.dist(p), az = ROOF.head + Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / RD, base = RMODE === 'night' ? C('#272842') : tgt('#3a4058'); return RMODE === 'night' ? mix(base, sky(az, 1.5), clamp(0.15 + d / 500, 0, 0.6)) : mix(base, sky(az, 1.2), clamp(0.32 + d / 300, 0, 0.72)); };
        const items = FAR.map((b) => ({ ...b, p: fromTownR([b.x, 0, b.z]) })).sort((a, b) => c.dist(b.p) - c.dist(a.p));
        // the bridge's top chord and its diagonals (town x −23…23 at z 150, chord at 19)
        { const P0 = (x, y) => fromTownR([x, y, 150]), col = silAt(P0(0, 15));
            K.line(P0(-23, 19), P0(23, 19), col, 3, { taper: false });
            for (let x = -23; x < 23; x += 4.6) { K.line(P0(x, 19), P0(x + 4.6, 12), col, 2, { taper: false }); K.line(P0(x, 12), P0(x, 19), col, 2, { taper: false }); } }
        for (const b of items) {
            const a = (ROOF.head) * RD, corners = [[b.x - b.w / 2, b.z - b.d / 2], [b.x + b.w / 2, b.z - b.d / 2], [b.x + b.w / 2, b.z + b.d / 2], [b.x - b.w / 2, b.z + b.d / 2]];
            void a;
            const col = silAt(b.p), top = corners.map(([x, z]) => fromTownR([x, b.h, z])), bot = corners.map(([x, z]) => fromTownR([x, 0, z]));
            const eT = toTownR(c.eye), NRM = [[0, -1], [1, 0], [0, 1], [-1, 0]];
            for (let i = 0; i < 4; i++) {
                const [ax, az] = corners[i], [bx, bz] = corners[(i + 1) % 4], mx = (ax + bx) / 2, mz = (az + bz) / 2;
                if (NRM[i][0] * (eT[0] - mx) + NRM[i][1] * (eT[2] - mz) <= 0) continue;
                const fc = tone(col, i % 2 ? 0.02 : -0.01);
                K.fill([top[i], top[(i + 1) % 4], bot[(i + 1) % 4], bot[i]], fc);
                // its floors (the slab edges a hair lighter) and its windows, dark or lit
                for (let y = 2.9; y < b.h - 0.5; y += 2.9) K.line(fromTownR([ax, y, az]), fromTownR([bx, y, bz]), tone(fc, 0.035), 1, { taper: false, alpha: 0.8 });
                const L = Math.hypot(bx - ax, bz - az), nw = Math.floor(L / 3);
                for (let fl = 0; fl < Math.floor(b.h / 2.9) - 0.5; fl++) for (let k = 0; k < nw; k++) {
                    const u0 = (k + 0.3) / nw, u1 = (k + 0.7) / nw, y0 = fl * 2.9 + 0.9, y1 = y0 + 1.2, P3 = (u, y) => fromTownR([lerp(ax, bx, u), y, lerp(az, bz, u)]);
                    const on = RMODE === 'night' && ((fl * 7 + k * 3 + Math.round(b.x)) % 11 === 0);
                    K.fill([P3(u0, y1), P3(u1, y1), P3(u1, y0), P3(u0, y0)], on ? C('#ffd796') : tone(fc, -0.025), on ? 1 : 0.8);
                }
                // the rail along its roof
                K.line(fromTownR([ax, b.h + 1.1, az]), fromTownR([bx, b.h + 1.1, bz]), tone(fc, 0.02), 1, { taper: false, alpha: 0.8 });
            }
            K.fill(top, tone(col, 0.02));
            // its parapet's rail, a tank on one, lit windows on the face that looks at us
            const tp = fromTownR([b.x, b.h + 1.0, b.z]);
            if (b.tank) { const q = c.pt(tp), s = c.scaleAt(tp); flat(g, [[q[0] - s * 1.2, q[1] - s * 2.6], [q[0] + s * 1.2, q[1] - s * 2.6], [q[0] + s * 1.2, q[1] - s * 1.0], [q[0] - s * 1.2, q[1] - s * 1.0]], tone(col, 0.02)); for (const dx of [-1, 1]) P.rule(g, [q[0] + dx * s, q[1] - s], [q[0] + dx * s, q[1] + s * 0.5], col, Math.max(1, s * 0.12)); }
            for (const k of b.lit) { if (RMODE !== 'night' && k % 2) continue; const fl = 1 + (k % 4), u = ((k * 37) % 10) / 10, p = fromTownR([b.x - b.w / 2 + 1 + u * (b.w - 2), b.h - fl * 2.9 + 1.2, b.z - b.d / 2]), q = c.pt(p), s = c.scaleAt(p); const wc = RMODE === 'night' ? C('#ffd796') : mix(C('#e6c89a'), col, 0.5); flat(g, [[q[0] - s * 0.7, q[1] - s * 0.55], [q[0] + s * 0.7, q[1] - s * 0.55], [q[0] + s * 0.7, q[1] + s * 0.55], [q[0] - s * 0.7, q[1] + s * 0.55]], wc); P.rule(g, [q[0], q[1] - s * 0.55], [q[0], q[1] + s * 0.55], tone(wc, -0.25), Math.max(1, s * 0.08), { taper: false, alpha: 0.6 }); if (RMODE === 'night') P.glow(g, q[0], q[1], s * 2.2, s * 1.6, wc, 0.25, 'screen'); }
        }
        // the chimney: a tapering brick column, its band, a red lamp at the top
        { const base = fromTownR([-70, 0, 110]), topP = fromTownR([-70, 23, 110]), s0 = c.scaleAt(base), s1 = c.scaleAt(topP), q0 = c.pt(base), q1 = c.pt(topP), col = silAt(topP);
            flat(g, [[q1[0] - s1 * 0.6, q1[1]], [q1[0] + s1 * 0.6, q1[1]], [q0[0] + s0 * 1.0, q0[1]], [q0[0] - s0 * 1.0, q0[1]]], col);
            flat(g, [[q1[0] - s1 * 0.66, q1[1]], [q1[0] + s1 * 0.66, q1[1]], [q1[0] + s1 * 0.66, q1[1] + s1 * 0.8], [q1[0] - s1 * 0.66, q1[1] + s1 * 0.8]], tone(col, 0.03)); }
        // a pylon far down the river and its wires
        { const pb = fromTownR([-120, 0, 260]), pt = fromTownR([-120, 42, 260]), q0 = c.pt(pb), q1 = c.pt(pt), s = c.scaleAt(pt), col = silAt(pt);
            flat(g, [[q1[0] - s * 1.2, q1[1]], [q1[0] + s * 1.2, q1[1]], [q0[0] + s * 5, q0[1]], [q0[0] - s * 5, q0[1]]], col, 0.85);
            for (const k of [0.2, 0.45]) P.rule(g, [q1[0] - s * 7, lerp(q1[1], q0[1], k)], [q1[0] + s * 7, lerp(q1[1], q0[1], k)], col, Math.max(1, s * 0.5), { taper: false });
            for (const dy of [0.2, 0.45]) { const y = lerp(q1[1], q0[1], dy); P.stroke(g, [[q1[0] - s * 7, y], [q1[0] - 300, y + 40], [-40, y + 30]], 1, col, { alpha: 0.6 }); P.stroke(g, [[q1[0] + s * 7, y], [q1[0] + 260, y + 36], [W + 40, y + 20]], 1, col, { alpha: 0.6 }); } }
    }
    // ---- the painting of a view in one light: 'back' (all but what passes in front of the cast)
    // or 'fore' (that), in MODE night or dawn, with or without the bulb
    function paintRoof(g, view, mode, part, lights) {
        RMODE = mode; RLIGHTS = lights;
        const c = cam(view), K = rkit(g, c), near = (it) => view === 'roof' && it.near, items = [];
        const D = ROOF.deck, add = (p, fn, nr = false) => items.push({ d: c.dist(p), fn, near: nr });
        if (part === 'back') {
            if (view === 'roof2') farSil(K, c);
            deck(K, c, view);
            for (const [a, b, n] of [[[D[0], 0, D[3]], [D[1], 0, D[3]], [0, 0, -1]], [[D[1], 0, D[2]], [D[1], 0, D[3]], [-1, 0, 0]], [[D[0], 0, D[2]], [D[0], 0, D[3]], [1, 0, 0]], [[D[0], 0, D[2]], [D[1], 0, D[2]], [0, 0, 1]]]) {
                const m = [(a[0] + b[0]) / 2 + n[0] * 0.08, 0.5, (a[2] + b[2]) / 2 + n[2] * 0.08];
                add(m, () => { upstand(K, c, a, b, n); railSide(K, c, a, b); });
            }
            add([(HUT[0] + HUT[1]) / 2, 1.2, (HUT[4] + HUT[5]) / 2], () => hut(K, c));
            add([STAND.cx, STAND.top + 0.9, STAND.cz], () => tank(K, c));
            add([(LAUNDRY.x0 + LAUNDRY.x1) / 2, 1.0, LAUNDRY.z], () => laundry(K, c));
            add([VENT[0], 0.3, VENT[2]], () => vent(K, c));
            add([CRATE[0], 0.2, CRATE[2]], () => crate(K, c));
            add([4.25, 0.7, 2.2], () => broom(K, c));
            add([-3.0, 0.1, -0.6], () => hose(K, c));
            add([-6.0, 0.3, 0.5], () => onions(K, c));
        }
        for (const x of STAND.xs) for (const z of STAND.zs) { const nr = z >= STAND.zs[1] - 0.01 || x >= STAND.xs[1] - 0.01; add([x, 0.15, z], () => plinth(K, c, x, z), nr); }
        for (const rd of standRods()) add([(rd.a[0] + rd.b[0]) / 2, (rd.a[1] + rd.b[1]) / 2, (rd.a[2] + rd.b[2]) / 2], () => (rd.leg ? leg(K, c, rd) : rod(K, c, rd.a, rd.b, rd.d, rd.ladder ? RC.ladder : RC.stand)), rd.near);
        items.sort((a, b) => b.d - a.d);
        for (const it of items) if ((part === 'fore') === near(it)) it.fn();
        if (part === 'back') mottleKeep(g, 'night/roof/' + view, { amp: 9 });
    }
    function roofSprite(env, view, mode, part) {
        return Motion.sprite('night/roof/' + view + '/' + mode + '/' + part, FULL, env.k, (gg) => {
            const X = typeof Crossing !== 'undefined' && Crossing.nightGrade ? Crossing : null;
            if (mode === 'night' && X) {
                const lc = document.createElement('canvas'); lc.width = gg.canvas.width; lc.height = gg.canvas.height;
                const lg = lc.getContext('2d'); lg.setTransform(gg.getTransform());
                paintRoof(gg, view, mode, part, false); P.gouache(gg, 1);
                paintRoof(lg, view, mode, part, true); P.gouache(lg, 1);
                X.nightGrade(gg, undefined, lg);
            } else { paintRoof(gg, view, mode, part, true); P.gouache(gg, 1); }
            RMODE = 'night'; RLIGHTS = true;
        });
    }
    // the sky and the town behind: the town's own painter on this camera (sets/town.js), at night
    // and at first light, the second laid over the first as the dawn comes; a view without the
    // town has the sky alone (and farSil in its painting)
    let SPARE = null;
    function over(g, a, fn) {
        if (a <= 0.002) return;
        if (a >= 0.998) { fn(g); return; }
        const cv = g.canvas;
        if (!SPARE || SPARE.width !== cv.width || SPARE.height !== cv.height) { SPARE = document.createElement('canvas'); SPARE.width = cv.width; SPARE.height = cv.height; }
        const sg = SPARE.getContext('2d');
        sg.setTransform(1, 0, 0, 1, 0, 0); sg.clearRect(0, 0, cv.width, cv.height); sg.setTransform(g.getTransform());
        fn(sg);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = a; g.drawImage(SPARE, 0, 0); g.restore();
    }
    const AUR = { roof: { az: 168, span: 85, el: 5, h: 17 }, roof2: { az: -14, span: 70, el: 9, h: 13 } };
    function townKeys(view) {
        const v = VIEWS[view], n = 'night-' + view, d = 'dawn-' + view;
        if (!Town.VIEWS[n]) {
            const base = { eye: toTownR(v.eye), yaw: ROOF.head + v.yaw, f: v.f, cy: v.cy, night: true, marks: {} };
            Town.VIEWS[n] = base;
            Town.VIEWS[d] = { ...base, dawn: true };
        }
        return [n, d];
    }
    function skyRoof(g, env, view, t, o, dn) {
        const v = VIEWS[view], A = AUR[view], aur = (gg, vv, a) => { if (o.aurora !== false) aurora(gg, vv, t, a, A); };
        if (o.sky) { o.sky(g, cam(view), t, { dawn: dn }); return; }
        if (v.town && typeof Town !== 'undefined') {
            const [n, d] = townKeys(view), vv = Town.cam(n).view;
            Town.back(g, env, n, t, { round: false, life: o.life, between: (gg) => aur(gg, vv, 1 - 0.9 * dn) });
            over(g, dn, (gg) => Town.back(gg, env, d, t, { round: false, life: o.life, between: (g2) => aur(g2, vv, 0.3 * (1 - dn)) }));
        } else {
            const vv = { name: 'night/' + view, yaw: ROOF.head + v.yaw, f: v.f, cy: v.cy };
            Sky.night(g, env, vv, t, { round: false, between: (gg) => aur(gg, vv, 0.7 * (1 - 0.9 * dn)) });
            over(g, dn, (gg) => Sky.dawn(gg, env, vv, t, { between: (g2) => aur(g2, vv, 0.2 * (1 - dn)) }));
        }
    }
    function backRoof(g, env, view, t, o) {
        const c = cam(view), dn = dawnOf(t, o);
        skyRoof(g, env, view, t, o, dn);
        roofSprite(env, view, 'night', 'back').draw(g);
        over(g, dn, (gg) => roofSprite(env, view, 'dawn', 'back').draw(gg));
        // the bulb's moths (at night), the bulb's breath of glow
        if (o.life !== false) bulbLife(g, c, t, dn);
        if (o.between) o.between(g, c);
        return c;
    }
    function foreRoof(g, env, view, t, o) {
        if (view !== 'roof') return;
        const dn = dawnOf(t, o);
        roofSprite(env, view, 'night', 'fore').draw(g);
        over(g, dn, (gg) => roofSprite(env, view, 'dawn', 'fore').draw(gg));
    }
    function bulbLife(g, c, t, dn) {
        if (c.depth(BULB) < 0.3 || c.eye[0] < HUT[1]) return;
        const q = c.pt(BULB), s = c.scaleAt(BULB), tt = twos(t);
        P.glow(g, q[0], q[1], s * 0.5, s * 0.45, C('#ffe2a8'), (0.35 + 0.05 * Math.sin(tt * 7)) * (1 - 0.6 * dn), 'screen');
        for (let i = 0; i < 3; i++) {
            const a = tt * (2.2 + i * 0.7) + i * 2.1, rx = s * (0.18 + 0.06 * i), x = q[0] + Math.cos(a) * rx, y = q[1] + Math.sin(a * 1.3) * rx * 0.6;
            P.dab(g, x, y, s * 0.025, s * 0.018, a, C('#f2e8d8'), { seed: 'moth' + i, alpha: 0.8 * (1 - dn) });
        }
    }
    /** The light on the cast on the roof at t: the night's blue and the hut's bulb, turning to the
     *  first light's grey-blue with the east warm on what faces it (east: the direction, roof metres). */
    function roofLight(x, y, z, t, o = {}) {
        const dn = dawnOf(t, o), d2 = (BULB[0] - x) ** 2 + (BULB[1] - y) ** 2 + (BULB[2] - z) ** 2, e = Math.exp(-d2 / 9) * (1 - 0.6 * dn);
        const L = (a, b) => a.map((v, i) => lerp(v, b[i], dn));
        return {
            col: L(C('#8a9ad8'), C('#d8cfd2')), k: lerp(0.4, 0.7, dn), dawn: dn, east: EASTR, eastCol: C('#f1cd9a'), eastK: 0.35 * dn,
            mul: L([0.62, 0.66, 0.86], [0.84, 0.82, 0.86]), add: L([6 + 50 * e, 8 + 34 * e, 20 + 6 * e], [12 + 20 * e, 10 + 14 * e, 12]),
            bulb: { at: BULB, col: C('#ffcf8a'), k: e },
        };
    }

    // ================================================================== the views, the cameras, the calls
    const VIEWS = { ...TVIEWS, ...CVIEWS, ...BVIEWS, ...RVIEWS };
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
        // (softened: the double glazing's two images and the glass's own waviness blur it)
        Motion.sprite('night/train/refl/' + view, FULL, env.k, (gg) => {
            gg.save(); gg.fillStyle = '#000'; gg.fillRect(0, 0, W, H); paintReflection(gg, view); gg.restore();
            const cv = gg.canvas, cp = document.createElement('canvas'); cp.width = cv.width; cp.height = cv.height; cp.getContext('2d').drawImage(cv, 0, 0);
            gg.save(); gg.setTransform(1, 0, 0, 1, 0, 0); gg.clearRect(0, 0, cv.width, cv.height); gg.restore();
            gg.save(); gg.beginPath(); for (const q of glassOf(view)) { gg.moveTo(q[0][0], q[0][1]); for (let i = 1; i < q.length; i++) gg.lineTo(q[i][0], q[i][1]); gg.closePath(); } gg.clip();
            gg.setTransform(1, 0, 0, 1, 0, 0); gg.filter = 'blur(' + Math.max(1, Math.round(2.5 * env.k)) + 'px)'; gg.drawImage(cp, 0, 0); gg.filter = 'none'; gg.restore();
        }).draw(g);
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
        if (v.kind === 'crane') return backCrane(g, env, view, t, o);
        if (v.kind === 'booth') return backBooth(g, env, view, t, o);
        if (v.kind === 'strip') return backStrip(g, env, view, t, o);
        if (v.kind === 'roof') return backRoof(g, env, view, t, o);
    }
    function fore(g, env, view, t = 0, o = {}) {
        const v = VIEWS[view];
        if (v.kind === 'train') straps(g, view, t, o);
        if (v.kind === 'crane') foreCrane(g, env, view, t, o);
        if (v.kind === 'booth') foreBooth(g, env, view, t, o);
        if (v.kind === 'roof') foreRoof(g, env, view, t, o);
    }
    function light(view, x, y, z, t = 0, o = {}) {
        const v = VIEWS[view];
        if (v.kind === 'train') return trainLight(x, y, z, t, o);
        if (v.kind === 'crane') return craneLight(x, y, z, t, o);
        if (v.kind === 'booth') return boothLight(t, o);
        if (v.kind === 'strip') return stripLight(x, y, z, t, o);
        if (v.kind === 'roof') return roofLight(x, y, z, t, o);
        return { col: [255, 255, 255], k: 0, mul: [1, 1, 1], add: [0, 0, 0] };
    }

    return {
        VIEWS, cam, at, back, fore, light,
        // the train
        trainLight, trainX, sway, toTown, TRAIN: { SEAT, WINS, WY, GZ, RACK, STRAP, TUBES, PANEL, DOOR, RUN, TRUSS, glass: glassOf },
        // the crane game
        clawAt, breathAt, CRANE: CR,
        // the photo booth
        boothLight, stripFrames, stripAt, mapQuad, BOOTH: BO, STRIP,
        // the rooftop
        roofLight, dawnOf, toTownR, ROOF: { ...ROOF, stand: STAND, hut: HUT, bulb: BULB, east: EASTR },
    };
})();
