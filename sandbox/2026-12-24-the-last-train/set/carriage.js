// The side of the train: its first carriage from close, from outside, in the wood at night. Three places:
// B3 (two windows, close), B4 (the door buried, one person digs), D3 (the same, further back, six dig).
//
// Everything is painted twice by the same functions, by NIGHT and by LAMP(light); where a lamp is, `reveal` shows the second
// through a sprayed disc. A list of lamps is always [[x, y, radius, strength 0..1], …] in the scene's units (1600 × 900).
// The last pass (Film.finish) takes two thirds of the red from the picture's foot: what is warm below y 780 is painted hotter (FOOT).
//
// B3    Carriage.window(g, i, { people(c), wipe, light, at })   i 0 | 1. people draws in WINDOW UNITS: (0, 0) the middle of the sill,
//         the glass 540 wide and 744 high, 1 m = 771. BODY = { s, floor, seat, sit: { id: y } }: how the cast is placed in them.
//         wipe 0..1: the hole in the frost (HOLE), with its drips; hand(w) where the hand is; wipeAt(x) is `at` for Passengers.wipe.
//         (inside(g, i) and glass(g, i, wipe) are its two halves, if somebody has to be drawn between them.)
//       Carriage.wall(g)                 the iron over both windows · lampPass(g, x, k): somebody's lamp goes by at x
//       Carriage.front3(g)               a trunk and two twigs at our shoulder, x < 260: move it a little more than the rest
// B4 D3, id = 'B4' | 'D3', in this order from back to front:
//       back(g, id)                      wood, mist, headlight, the engine on its bend
//       smoke(g, t, id, k)               the chimney's (STACK)
//       windows(g, id, { v: { people, wipe, light } })   v = the compartment (ROW: [metres, v]; from left to right 4 2 0 1 5 · door · 3)
//       side(g, id, lamps)               the carriage with holes for the windows
//       door(g, id, open, warm)          0 shut … 1 open to the left, with the corridor; doorway(id) → Path2D to clip whoever stands in it
//       halo(g, t, id, k)                the gold air before the windows (additive) · leak(g, t, id, k): steam from under the floor
//       drift(g, dug, id, lamps, d)      d (B4, dig().slide): drawings since the slab let go; 0 as the storm left it … 1 (B4: a hole at the left of the door; D3: the whole door free)
//       bed(g, x, y, over)               the dent of a lamp's foot in the snow; after the lamp, with over, the lip before it
//       bury(g, id, dug, [[x, y, r]], lamps)   the drift again over hands or a blade that are inside it
//       refill(g, t, id, dug, k)         B4: the wind blows powder over the drift's back into the hole
//       B4, the slab: crack(g, k) before it goes · drift(…, d) · plumeOf(g, tau): its powder · tumble(g, tau, lamps): the lumps before it ·
//                                        bury2(g, d, spots, lamps): the slab again over what it has buried
//       sink(g, id, [[x, y, r]], lamps)  the near ground again over the foot of a boot, a lantern or a blade that stands in it
//       spill(g, id, open, k)            the door's light on the steps and on the snow (after near)
//       near(g, id, lamps)               the still ground where people stand, over the drift's foot; apronAt(id, x) → its y
//       … people, tools, toss(g, tau, o), lantern(g, x, y, s, t, v, k, plate: false when sink() closes the ground over its foot) …
//       powder(g, t, id, k)              gusts off the roof; k = Film.storm(t) · then Film.snow · then front(g, id): the dark trunks
//       behindDoor(g, id, { soft(c), touch(c) })   somebody at the glass of the shut door · lip(g, x, y, w, v, warm): snow before the boots
//       breath(g, tau, x, y, dir, s, seed)
//       toss: snow off a shovel (spread: how far the lumps part, units a second). o = { x, y, vx, vy, n, size, ground, warm 0..1, seed, g }; it lands on y = ground
//       dig(id, t) → { dug, wind, loads, slide, crack }   the digging on the seconds of the sound (CUES): feeds drift, refill and toss
//       breathe(t, v)                    the lamps inside: ~0.88..1, for `light`
// CAM[id].p(X, H, Z) → [x, y]            X metres along the train from the door (+ to the engine), H above the floor, Z out towards us
//                                        .near(X, Z) units per metre there · .ground the height of the ground (metres)
// Horizon: B4 y 428, D3 y 465 (our eye is 0.97 m over the carriage's floor). Near B4 a person is 600 units, in D3 430.
(function (root) {
    const P = root.PaintedLight, TAU = Math.PI * 2;
    const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), seg = (t, a, b) => clamp((t - a) / (b - a)), ease = (u) => u * u * (3 - 2 * u);
    const bake = (key, [x, y, w, h], fn, res = 1) => Motion.sprite('carriage:' + key, { x, y, w, h }, (P.res ?? 1) * res, fn);
    const poly = (...a) => a.map((p) => [p[0], p[1], 1]);

    // --- two lights on the same iron: the night, and somebody's lamp ----------------------------------
    const NIGHT = { id: 'n', iron: '#143a50', low: '#0c2638', mould: '#17445d', pit: '#0a1c2b', dark: '#071522', core: '#27627f', rim: '#86c8e6', seam: '#5e9dbd', brass: '#7d5a30', brassCore: '#c08c48', brassRim: '#ffdf9c', snow: '#4896c4', snowLow: '#215f8c', snowTop: '#a5d9ee', snowRim: '#dcf3fa', ice: ['#5fabd2', '#a9dcf0', '#e4f6fc'], dir: [-1, -0.75] };
    const LAMP = { id: 'l', iron: '#80603f', low: '#473f38', mould: '#a87e48', pit: '#1b2329', dark: '#0f1a24', core: '#e8a452', rim: '#ffdc9c', seam: '#d9a868', brass: '#b0702a', brassCore: '#f6b850', brassRim: '#fff1c4', snow: '#fab87c', snowLow: '#c68466', snowTop: '#ffe2b0', snowRim: '#fff8e6', ice: ['#d29a5e', '#ffdca4', '#fff6e0'], dir: [-0.35, 1.05] };

    // a flat tone, a soft core on one side, a dark on the other, a crisp rim: k = how big the thing is
    const iron = (g, pts, C, o = {}) => { const k = o.k ?? 1, d = C.dir; P.form(g, pts, {
        fill: o.fill ?? C.iron, grain: o.grain ?? 0.18, dot: o.dot ?? 0.7, box: o.box, layers: [
            ...(o.first ?? []),
            o.dark !== 0 && { edge: [-d[0] * 9 * k, -d[1] * 9 * k], blur: 5 * k, color: C.dark, a: o.dark ?? 0.5 },
            o.core !== 0 && { edge: [d[0] * 9 * k, d[1] * 9 * k], blur: 4.5 * k, color: o.coreCol ?? C.core, a: o.core ?? 0.55, spray: 0.35 },
            ...(o.last ?? []),
            o.rim !== 0 && { edge: [d[0] * (o.rimW ?? 1.8), d[1] * (o.rimW ?? 1.8)], blur: 0.4, color: o.rimCol ?? C.rim, a: o.rim ?? 0.85 },
        ] }); };
    const brass = (g, pts, C, o = {}) => iron(g, pts, C, { fill: C.brass, coreCol: C.brassCore, rimCol: C.brassRim, k: 0.5, dark: 0.7, core: 0.8, ...o });
    const snow = (g, pts, C, o = {}) => { const k = o.k ?? 1; P.form(g, pts, { fill: o.fill ?? C.snow, grain: 0.24, dot: o.dot ?? 0.8, layers: [
        { edge: [2 * k, 7 * k], blur: 4 * k, color: C.snowLow, a: 0.9, spray: 0.45 },
        ...(o.first ?? []),
        { edge: [-3 * k, -5 * k], blur: 2.4 * k, color: C.snowTop, a: 0.8, spray: 0.55 },
        { edge: [-0.9, -1.4], blur: 0.35, color: C.snowRim, a: 0.75 }, ...(o.last ?? [])] }); };
    // a ledge of snow along a line: thick, uneven, heaped where `heap` (0..1 along it) says, with drips
    function ledge(g, seed, a, b, th, C, o = {}) {
        const r = Motion.rng('ledge' + seed), len = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(3, Math.round(len / (o.step ?? th * 1.5))), top = [], low = [], drip = o.drip ?? th * 0.4;
        for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(a[0], b[0], u), y = lerp(a[1], b[1], u), e = Math.sin(Math.PI * clamp(u * 0.95 + 0.025)) ** 0.38; top.push([x, y - th * e * (0.66 + 0.5 * r() + (o.heap ? o.heap(u) : 0))]); if (i < n) low.push([x + len / n * (0.2 + 0.6 * r()), y + drip * (r() < 0.45 ? 0.9 : 0.12) * (0.5 + r() * 0.7)]); }
        snow(g, [[a[0] - th * 0.12, a[1] + 1], ...top, [b[0] + th * 0.12, b[1] + 1], ...low.reverse()], C, o);
    }
    // an icicle big enough to be drawn: a cold edge, a dark heart, gold where the window is behind it
    function icicle(g, seed, x, y, w, l, C, gold = 0) {
        const r = Motion.rng('ice' + seed), b = (r() - 0.5) * w * 0.5, j = () => 1 + (r() - 0.5) * 0.3;
        P.form(g, [[x - w * 0.62, y - 3, 1], [x - w * 0.4 * j(), y + l * 0.16], [x - w * 0.33 * j(), y + l * 0.4], [x - w * 0.17 * j() + b * 0.5, y + l * 0.72], [x + b, y + l, 1], [x + w * 0.14 * j() + b * 0.5, y + l * 0.74], [x + w * 0.3 * j(), y + l * 0.42], [x + w * 0.44 * j(), y + l * 0.15], [x + w * 0.6, y - 3, 1]], { fill: C.ice[0], grain: 0.08, dot: 0.6, layers: [
            { grad: [0, y, 0, y + l, [[0, C.snowLow], [0.35, C.ice[0] + '00'], [1, C.ice[1]]]], a: 0.85 },
            gold && { mass: [[x + w * 0.05, y + l * 0.12], [x + w * 0.32, y + l * 0.2], [x + w * 0.12, y + l * 0.72], [x - w * 0.02, y + l * 0.5]], blur: w * 0.1, color: '#ffd18a', a: gold },
            { edge: [w * 0.16, 0], blur: w * 0.06, color: C.ice[2], a: 0.9 }, { edge: [-w * 0.1, 0], blur: w * 0.05, color: C.ice[1], a: 0.7 },
        ] });
    }
    const rivet = (g, x, y, r, C, a = 1) => { g.save(); g.globalAlpha *= a; P.dot(g, x + r * 0.3, y + r * 0.42, r * 1.08, r * 1.02, 0, C.dark); P.dot(g, x, y, r, r * 0.96, 0, C.mould); g.globalAlpha *= 0.85; P.dot(g, x + C.dir[0] * r * 0.22, y + C.dir[1] * r * 0.22, r * 0.66, r * 0.6, 0, C.core); P.dot(g, x + C.dir[0] * r * 0.42, y + C.dir[1] * r * 0.42, r * 0.3, r * 0.26, 0, C.rim); g.restore(); };

    // ==============================================================================================
    // THE WINDOW, in its own units: the glass is 540 × 744, (0, 0) the middle of its bottom edge.
    // Close up it is drawn at 1; in the wide shots the same drawing at 0.3-0.4.
    // ==============================================================================================
    const GW = 270, GH = 744, BAR = -532;
    // straight jambs that close in a little towards the top, then a basket arch
    const arch = (p = 0) => {
        const R = [], SP = -486, w = GW + p, h = GH + SP + p, tw = 7;
        for (let i = 1; i < 14; i++) { const a = i / 14 * Math.PI, c = Math.cos(a), q = Math.sin(a); R.push([Math.sign(c) * Math.abs(c) ** 0.76 * (w - tw) + 3 * q, SP - q ** 0.86 * h]); }
        return [[w, p, 1], [w - tw * 0.55, -260], [w - tw * 0.93, SP + 46], [w - tw, SP], ...R, [-w + tw, SP], [-w + tw * 0.93, SP + 46], [-w + tw * 0.55, -260], [-w, p, 1]].reverse();
    };
    const ring = (a, b) => { const q = P.trace(new Path2D(), arch(a)); P.trace(q, arch(b).reverse()); return q; };
    const RB = [-360, -840, 720, 920];

    // ·· behind the glass: the compartment by the light of its own lamp ·······························
    // v: which compartment (0, 1, 2…): the lamp, the luggage and the seat change
    function room(g, v) {
        const r = Motion.rng('room' + v), side = v % 2 ? -1 : 1, lx = side * (46 + 40 * r()), W = arch(6);
        const wood = '#6e3413';
        P.form(g, W, { fill: '#e39a47', grain: 0.2, dot: 0.9, layers: [
            { grad: [0, -GH, 0, 0, [[0, '#b9682a'], [0.24, '#eda94e'], [0.5, '#d6883a'], [0.78, '#a95722'], [1, '#6e3010']]] },
            { mass: P.ell(lx, -580, 250, 190), blur: 80, color: '#ffdc94', a: 0.85 },
            // boards, a cornice, a rail to lean on
            { paint: (c) => { for (let i = -5; i <= 5; i++) { const x = i * 54 + 12 * r(); P.line(c, [[x, -640], [x + 2, -400], [x - 1, -120]], 3.2, wood, 0.34, 0.5, 0.6); P.line(c, [[x + 4, -640], [x + 6, -400], [x + 3, -120]], 1.6, '#ffe2a6', 0.4, 0.5, 0.6); } } },
            { mass: poly([-290, -676], [290, -668], [290, -636], [-290, -644]), color: '#b8682c', a: 0.9 }, { mass: poly([-290, -648], [290, -640], [290, -634], [-290, -642]), color: '#ffe3a8', a: 0.7 },
            { mass: poly([-290, -640], [290, -632], [290, -616], [-290, -624]), blur: 5, color: '#a4551f', a: 0.6, spray: 0.4 },
            { mass: poly([-290, -760], [290, -760], [290, -672], [-290, -680]), color: '#c07432', a: 0.75 },
        ] });
        // the rack over their heads: two brackets, a brass rail, a net that sags with what is on it
        g.save(); g.clip(P.shape(W));
        const ry = -438;
        const bag = (pts, fill, more = []) => P.form(g, pts, { fill, grain: 0.22, dot: 0.8, layers: [{ edge: [-12 * side, 10], blur: 8, color: '#4a1d0c', a: 0.75, spray: 0.4 }, ...more, { edge: [11 * side, -9], blur: 6, color: '#ffce84', a: 0.65, spray: 0.4 }, { edge: [2 * side, -2], blur: 0.5, color: '#fff0c4', a: 0.85 }] });
        const strap = (x, y0, y1, w = 9) => ({ paint: (c) => { c.fillStyle = '#54230f'; c.fillRect(x - w / 2, y0, w, y1 - y0); c.fillStyle = '#ffdc98'; c.fillRect(x - 5, lerp(y0, y1, 0.42), 10, 9); } });
        const X = (x) => x * side;
        if (v % 3 === 0) {
            bag([[X(-236), ry, 1], [X(-240), ry - 84], [X(-228), ry - 94, 1], [X(-84), ry - 90, 1], [X(-74), ry - 80], [X(-78), ry, 1]], '#a4562a', [strap(X(-200), ry - 100, ry), strap(X(-112), ry - 100, ry)]);
            P.line(g, [[X(-178), ry - 92], [X(-170), ry - 110], [X(-146), ry - 110], [X(-138), ry - 92]], 7, '#6e3413', 1, 0.5, 0.7);
            bag([[X(-60), ry, 1], [X(-62), ry - 48], [X(-52), ry - 58, 1], [X(38), ry - 62, 1], [X(46), ry - 50], [X(44), ry, 1]], '#c98440', [{ mass: poly([X(-14), ry - 70], [X(0), ry - 70], [X(0), ry + 4], [X(-14), ry + 4]), color: '#a02c20', a: 0.95 }]);   // a parcel with its ribbon
            P.line(g, [[X(-7), ry - 60], [X(-34), ry - 84], [X(-30), ry - 62], [X(-6), ry - 58]], 7, '#b8382a', 1, 0.5, 0.5); P.line(g, [[X(-7), ry - 60], [X(18), ry - 82], [X(20), ry - 62], [X(-6), ry - 58]], 7, '#b8382a', 1, 0.5, 0.5);
        } else if (v % 3 === 1) {
            bag([[X(-150), ry, 1], [X(-172), ry - 44], [X(-150), ry - 92], [X(-96), ry - 104], [X(-36), ry - 94], [X(-14), ry - 46], [X(-36), ry, 1]], '#b0602c', [{ paint: (c) => { P.line(c, [[X(-94), ry - 104], [X(-96), ry - 50], [X(-92), ry]], 5, '#5f2811', 0.8, 0.5, 0.6); P.line(c, [[X(-166), ry - 60], [X(-94), ry - 68], [X(-18), ry - 58]], 4, '#5f2811', 0.6, 0.5, 0.4); } }]);   // a carpet bag
            P.line(g, [[X(-122), ry - 96], [X(-118), ry - 124], [X(-74), ry - 126], [X(-66), ry - 98]], 8, '#5f2811', 1, 0.5, 0.7);
            bag([[X(6), ry, 1], [X(4), ry - 70, 1], [X(110), ry - 74, 1], [X(112), ry, 1]], '#d69a56', [strap(X(58), ry - 80, ry, 7)]); bag([[X(-2), ry - 66, 1], [X(-3), ry - 84, 1], [X(117), ry - 88, 1], [X(118), ry - 70, 1]], '#e0aa62');   // a hat box
        } else {
            bag([[X(-120), ry, 1], [X(-124), ry - 70, 1], [X(96), ry - 76, 1], [X(100), ry, 1]], '#96502a', [strap(X(-70), ry - 80, ry), strap(X(48), ry - 80, ry)]);
        }
        for (let i = 0; i < 26; i++) { const x = -282 + i * 22, s = 26 + 8 * Math.sin(i * 1.3 + v); P.line(g, [[x, ry + 5], [x + 11, ry + s], [x + 24, ry + 6]], 2.2, '#8a4a1c', 0.65, 0.5, 0.5); }
        P.form(g, poly([-290, ry - 4], [290, ry + 2], [290, ry + 11], [-290, ry + 6]), { fill: '#b8742c', grain: 0.1, layers: [{ edge: [0, 4], blur: 1.4, color: '#5a2810', a: 0.8 }, { edge: [0, -2.4], blur: 0.5, color: '#fff0c0', a: 0.95 }] });
        for (const x of [-196, 14, 206]) P.line(g, [[x, ry + 6], [x + 4, ry + 34], [x + 22, ry + 58], [x + 26, ry + 74]], 7, '#8a4a1c', 0.95, 0.2, 0.4);
        g.restore();
        // the lamp: a rod, a bell of pleated cloth
        const L = [lx, -622];
        P.line(g, [[lx + 2, -760], [lx - 1, -700], [lx, -660]], 7, '#7b3f18', 1, 0.5, 0.8);
        P.form(g, [[lx - 22, -668, 1], [lx - 34, -640], [lx - 74, -604, 1], [lx - 38, -596], [lx, -593], [lx + 40, -596], [lx + 76, -606, 1], [lx + 34, -642], [lx + 21, -668, 1], [lx, -672]], { fill: '#fff0c0', grain: 0.12, dot: 0.7, layers: [
            { grad: [0, -672, 0, -594, [[0, '#eaa24a'], [0.45, '#ffe2a2'], [1, '#fffdf0']]] },
            { paint: (c) => { for (const u of [-0.7, -0.35, 0, 0.35, 0.7]) P.line(c, [[lx + u * 24, -668], [lx + u * 44, -636], [lx + u * 98, -600]], 2.4, '#c8782c', 0.5, 0.5, 0.4); } }, { edge: [-3, 0], blur: 1, color: '#d98a3a', a: 0.6 }] });
        g.save(); g.globalCompositeOperation = 'screen'; P.glow(g, lx, -606, 300, '#ffc870', 0.42); P.glow(g, lx, -600, 120, '#fff6d8', 0.75); g.restore();
        // the back of the seat across the compartment, buttoned plush with a cloth for the head
        const sx = -side * 60, sy = -252;
        P.form(g, [[-280, 10, 1], [-280, sy + 24], [sx - 190, sy + 6], [sx - 120, sy - 16], [sx, sy - 22], [sx + 120, sy - 14], [sx + 196, sy + 8], [280, sy + 26], [280, 10, 1]], { fill: '#93431c', grain: 0.22, dot: 0.9, layers: [
            { grad: [0, sy - 20, 0, 0, [[0, '#b45c28'], [0.5, '#8a3d18'], [1, '#4e1d0b']]] },
            { paint: (c) => { for (let j = 0; j < 3; j++) for (let i = -4; i <= 4; i++) { const x = i * 66 + (j % 2) * 33, y = sy + 52 + j * 58; P.line(c, [[x, y], [x + 16, y + 26], [x + 33, y + 58]], 3, '#5a220c', 0.55, 0.5, 0.2); P.line(c, [[x, y], [x - 16, y + 26], [x - 33, y + 58]], 3, '#5a220c', 0.55, 0.5, 0.2); P.dot(c, x, y, 6, 5, 0, '#4e1d0b'); P.dot(c, x - 1, y - 2, 3.4, 2.6, 0, '#e39248'); } } },
            { edge: [0, -12], blur: 6, color: '#e68f42', a: 0.8, spray: 0.4 }, { edge: [0, -2.4], blur: 0.6, color: '#ffdc98', a: 0.9 }] });
        const cx = sx + 40 * side + (v === 1 ? 130 : 0);      // in the child's compartment it is behind the one who sits there
        P.form(g, [[cx - 74, sy - 20, 1], [cx, sy - 26], [cx + 72, sy - 18, 1], [cx + 76, sy + 58, 1], [cx + 50, sy + 70], [cx + 25, sy + 60], [cx, sy + 72], [cx - 26, sy + 60], [cx - 52, sy + 71], [cx - 78, sy + 58, 1]], { fill: '#f0c384', grain: 0.16, dot: 0.8, layers: [{ edge: [0, 14], blur: 8, color: '#b8702e', a: 0.7 }, { paint: (c) => { for (let i = -3; i <= 3; i++) P.dot(c, cx + i * 21, sy + 48, 3, 4, 0, '#a35a22'); P.line(c, [[cx - 74, sy + 32], [cx, sy + 36], [cx + 74, sy + 33]], 2.4, '#a35a22', 0.7); } }, { edge: [0, -3], blur: 0.8, color: '#fff2cc', a: 0.9 }] });
    }
    // ·· the curtain: it hangs between the people and the glass ······································
    function curtain(g, v) {
        const s = v % 2 ? 1 : -1, X = (x) => x * s, col = v % 3 === 2 ? '#9c4a2a' : '#a63f1f';
        P.line(g, [[-280, -668], [0, -676], [280, -664]], 8, '#6b3312', 0.95, 0.5, 0.9); P.line(g, [[-280, -671], [0, -679], [280, -667]], 2.4, '#ffdc98', 0.8, 0.5, 0.9);
        P.form(g, [[X(282), -690, 1], [X(118), -676, 1], [X(130), -560], [X(158), -420], [X(212), -292], [X(224), -262, 1], [X(214), -190], [X(192), -90], [X(186), 8, 1], [X(284), 8, 1]], { fill: col, grain: 0.22, dot: 0.9, layers: [
            { edge: [-X(26), 0], blur: 14, color: '#5a1b0c', a: 0.8, spray: 0.3 },
            { paint: (c) => { for (const [a, w] of [[146, 11], [172, 14], [204, 12], [236, 15], [260, 10]]) { P.line(c, [[X(a), -684], [X(a + 12), -500], [X(lerp(a, 246, 0.6)), -350], [X(238), -268]], w, '#5a1b0c', 0.62, 0.3, 0.15); P.line(c, [[X(a - 9), -684], [X(a + 3), -500], [X(lerp(a, 240, 0.6)), -350], [X(232), -268]], w * 0.35, '#ff9c52', 0.6, 0.3, 0.1); }
                for (const [a, w] of [[204, 10], [226, 14], [252, 12]]) P.line(c, [[X(238), -250], [X(lerp(238, a, 0.6)), -150], [X(a), 6]], w, '#5a1b0c', 0.6, 0.7, 0.1); }, blur: 1 },
            { edge: [X(5), 0], blur: 3, color: '#ff9a4e', a: 0.75 }, { edge: [X(1.8), 0], blur: 0.5, color: '#ffd79a', a: 0.85 },
        ] });
        P.form(g, [[X(206), -270, 1], [X(236), -282], [X(284), -300, 1], [X(284), -272, 1], [X(240), -252], [X(210), -246, 1]], { fill: '#c98a3c', grain: 0.15, layers: [{ edge: [0, 8], blur: 4, color: '#5a2810', a: 0.8 }, { edge: [0, -2.4], blur: 0.5, color: '#fff0c0', a: 0.9 }] });
        P.line(g, [[X(214), -250], [X(208), -228], [X(210), -206]], 4, '#c98a3c', 1, 0.5, 0.6); for (let i = -2; i <= 2; i++) P.line(g, [[X(210 + i * 1.6), -208], [X(210 + i * 3.6), -186], [X(210 + i * 4), -170]], 3.2, i % 2 ? '#8a4a1c' : '#e8ab58', 1, 0.3, 0.3);
    }

    // ·· the steam on the inside of the glass, and the ice on the outside ······························
    // clear at the top, where the lamp keeps it warm; blind at the bottom
    function veil(g, v) {
        const r = Motion.rng('veil' + v);
        P.form(g, arch(4), { fill: '#00000000', grain: 0, dot: 1.1, layers: [
            { grad: [0, BAR - 90, 0, -200, [[0, '#ffc46c00'], [0.45, '#ffc672'], [1, '#f2b468']]], a: 0.42 },
            { mass: [[-290, 20], [-290, -330], [-200, -240], [-60, -210], [90, -170], [200, -240], [290, -280], [290, 20]], blur: 44, color: '#e6b57c', a: 0.4, spray: 0.25 },
            { edge: [46, 0], blur: 24, color: '#cfc9ac', a: 0.4, spray: 0.45 }, { edge: [-46, 0], blur: 24, color: '#cfc9ac', a: 0.4, spray: 0.45 }, { edge: [0, -46], blur: 24, color: '#cfc9ac', a: 0.45, spray: 0.45 },
        ] });
        // where it has run: narrow clear ways, never over the middle, where the faces are
        for (const [x, y, l] of v % 2 ? [[-226, -300, 150], [-204, -380, 90], [206, -430, 120], [232, -330, 170], [-60, -92, 70]] : [[-214, -410, 130], [226, -420, 190], [204, -300, 120], [-236, -250, 110], [96, -96, 74]]) {
            const d = (r() - 0.5) * 12, Q = [[x, y], [x + d, y + l * 0.4], [x - d * 0.4, y + l * 0.7], [x + d * 0.6, y + l]];
            g.save(); g.globalCompositeOperation = 'destination-out'; P.line(g, Q, 6, '#000', 0.7, 0.85, 0.3); g.restore();
            P.line(g, Q.map(([a, b]) => [a + 2.6, b]), 1.5, '#fff0c8', 0.5, 0.85, 0.2); P.dot(g, x + d * 0.6, y + l, 3.4, 4.8, 0, '#8a4a1c'); P.dot(g, x + d * 0.6 - 0.5, y + l - 0.6, 2.7, 4, 0, '#f6cf90');
        }
        P.spray(g, 'fog' + v, [-262, -470, 524, 466], 2600, '#fff0ca', (x, y) => 0.15 + 0.55 * seg(y, -420, 0), 0.7, 2, 0.3);
    }
    // a feather of frost: a stem that curls up at its end, barbs that bend after it, barbs on the barbs
    function fern(c, seed, x, y, a, L, curl, col, wt = 1) {
        const r = Motion.rng('fern' + seed), n = Math.round(L / 4.6), pts = [[x, y, a]];
        for (let i = 1; i <= n; i++) { const p = pts[i - 1], b = p[2] + curl / n * 2.4 * (i / n) ** 1.4 + (r() - 0.5) * 0.06; pts.push([p[0] + Math.cos(b) * L / n, p[1] + Math.sin(b) * L / n, b]); }
        c.save(); c.fillStyle = col; const env = (u) => L * 0.25 * Math.sin(Math.PI * Math.min(1, 0.2 + u * 0.8)) ** 0.7 * (1 - 0.35 * u);
        const side = (z) => pts.map((p, i) => { const l = env(i / n) * (z * curl > 0 ? 0.6 : 0.9); return [p[0] - Math.sin(p[2]) * z * l + Math.cos(p[2]) * l * 0.5, p[1] + Math.cos(p[2]) * z * l + Math.sin(p[2]) * l * 0.5]; }).filter((_, i) => i % 3 === 0);
        c.save(); c.globalAlpha *= 0.2; c.beginPath(); P.trace(c, [[x, y, 1], ...side(-1), ...side(1).reverse()]); c.fill(); c.restore();
        c.beginPath();
        const spike = (x0, y0, b, l, w, bend) => { const ux = Math.cos(b), uy = Math.sin(b), ex = x0 + Math.cos(b + bend) * l, ey = y0 + Math.sin(b + bend) * l, mx = x0 + ux * l * 0.55, my = y0 + uy * l * 0.55; c.moveTo(x0 - uy * w, y0 + ux * w); c.quadraticCurveTo(mx - uy * w * 0.8, my + ux * w * 0.8, ex, ey); c.quadraticCurveTo(mx + uy * w * 0.8, my - ux * w * 0.8, x0 + uy * w, y0 - ux * w); c.closePath(); };
        for (let i = 1; i <= n; i++) {
            const p = pts[i], u = i / n, l0 = env(u) * 1.15;
            for (const s of [-1, 1]) {
                const b = p[2] + s * (0.95 - 0.35 * u) + (r() - 0.5) * 0.16, bend = -s * 0.3, l = l0 * (0.55 + 0.6 * r()) * (s * curl > 0 ? 0.72 : 1.1); spike(p[0], p[1], b, l, 0.8 * wt, bend);
                for (let j = 1; j < l / 6; j++) { const q = j * 6 / l, X = p[0] + Math.cos(b + bend * q) * l * q, Y = p[1] + Math.sin(b + bend * q) * l * q; spike(X, Y, b + bend * q - s * 0.75, (l * 0.2 + 2) * (1.1 - q) * (0.5 + 0.8 * r()), 0.5 * wt, 0.1); }
            }
        }
        c.fill(); c.restore();
        P.line(c, pts.filter((_, i) => i % 4 === 0 || i === n), 2.6 * wt, col, 1, 0.12, 0.1);
    }
    function frost(g, v) {
        const r = Motion.rng('frost' + v), m = v % 2 ? -1 : 1, X = (x) => x * m;
        // [corner x, y, angle, spread, how many, how long]
        const P0 = Math.PI, K = [[X(-272), 4, m > 0 ? -0.8 : P0 + 0.8, 1.5, 17, 215], [X(274), 4, m > 0 ? P0 + 0.85 : -0.85, 1.4, 12, 140], [X(262), -640, m > 0 ? 2.3 : 0.84, 1.5, 13, 160], [X(-264), -620, m > 0 ? 0.8 : P0 - 0.8, 1.3, 9, 105]];
        P.form(g, arch(4), { fill: '#00000000', grain: 0, dot: 1.05, layers: [
            { mass: [[[X(-290), 20], [X(-290), -290], [X(-236), -215], [X(-190), -110], [X(-90), -78], [X(40), -24], [X(100), 20]], [[X(290), 20], [X(290), -190], [X(240), -120], [X(190), -56], [X(90), 20]], [[X(300), -480], [X(262), -540], [X(200), -650], [X(80), -770], [X(300), -770]], [[X(-300), -540], [X(-256), -590], [X(-200), -680], [X(-110), -770], [X(-300), -770]]], blur: 24, color: '#7fb8d3', a: 0.85, spray: 0.75 },
            { edge: [12, 0], blur: 6, color: '#a9d6e6', a: 0.75, spray: 0.7 }, { edge: [-12, 0], blur: 6, color: '#a9d6e6', a: 0.75, spray: 0.7 }, { edge: [0, -15], blur: 7, color: '#a9d6e6', a: 0.75, spray: 0.7 }, { edge: [0, 13], blur: 6, color: '#a9d6e6', a: 0.7, spray: 0.7 },
            { paint: (c) => K.forEach(([x, y, a, sp, n, L], q) => { for (let i = 0; i < n; i++) { const u = (i * 0.618 + 0.1) % 1 - 0.5, l = L * (0.5 + 0.75 * r()) * (1.15 - 0.9 * Math.abs(u)), d = -14 + 40 * r() * r(); fern(c, `${v}${q}${i}`, x + Math.cos(a + 1.57) * u * L * 0.95 + Math.cos(a) * d, y + Math.sin(a + 1.57) * u * L * 0.95 + Math.sin(a) * d, a + u * sp, l, (u > 0 ? 1 : -1) * (0.7 + 2.1 * r()), ['#c4e6f2', '#e3f4fa', '#a7d5e7'][i % 3], 0.7 + 0.4 * r()); } }), a: 0.85 },
        ] });
        for (const [x, y, , , , L] of K) P.spray(g, `rime${v}${x}`, [x - L, y - L, 2 * L, 2 * L], 1300, '#eefafd', (a, b) => Math.abs(a) < 264 && b < 0 ? 0.7 * clamp(1 - Math.hypot(a - x, b - y) / L) : 0, 0.5, 1.5, 0.75);
    }

    // ·· the frame round the glass: a moulding, the thickness of the wall lit from inside, a bar, a sill ···
    // q: how much heavier the lines must be when it is drawn small (1 close up, 2 at 0.4)
    function frame(g, v, C, q = 1) {
        const warm = C === LAMP;
        P.form(g, ring(15, -15), { box: RB, fill: warm ? '#5a3018' : '#3a2318', grain: 0.15, layers: [       // the thickness: gold runs along it
            { edge: [-9, -6], blur: 4, color: '#e08c3c', a: 0.85 }, { edge: [9, 0], blur: 4, color: '#c9702c', a: 0.6 }, { edge: [0, 7], blur: 3, color: '#ffb45c', a: 0.5 }] });
        P.form(g, ring(-11 - q, -15 - q * 0.6), { box: RB, fill: '#ffd28a', grain: 0 });
        iron(g, ring(46, 12), C, { box: RB, fill: C.mould, k: 0.95, rimW: 2 * q, dark: 0.75, core: 0.5, rim: 0.7 });
        P.form(g, ring(30, 27 - q * 0.5), { box: RB, fill: C.dark, grain: 0, layers: [] });
        // the bar where the upper pane begins
        P.form(g, [[-268, BAR - 9, 1], [0, BAR - 13], [268, BAR - 7, 1], [268, BAR + 9, 1], [0, BAR + 5], [-268, BAR + 8, 1]], { fill: C.pit, grain: 0.15, layers: [{ edge: [0, 5], blur: 2, color: '#c9762e', a: 0.8 }, { edge: [0, 1.6 * q], blur: 0.4, color: '#ffcb82', a: 0.8 }, { edge: [0, -1.8 * q], blur: 0.4, color: C.rim, a: 0.65 }] });
        P.line(g, [[2, -GH + 4], [-1, -640], [1, BAR]], 11, C.pit, 1, 0.5, 0.9); P.line(g, [[-4, -GH + 6], [-6, -640], [-4, BAR]], 2.2 * q, '#d98a3c', 0.8, 0.5, 0.9);
    }
    function sill(g, v, C, q = 1) {
        iron(g, poly([-342, 22], [338, 18], [352, 40], [350, 62], [-354, 66], [-356, 44]), C, { fill: C.mould, k: 0.8, rimW: 2 * q, dark: 0.8 });
        P.form(g, poly([-356, 44], [352, 40], [350, 62], [-354, 66]), { fill: C.low, grain: 0.18, layers: [{ edge: [0, 9], blur: 5, color: C.dark, a: 0.8 }, { edge: [0, -1.8 * q], blur: 0.4, color: C.rim, a: 0.6 }] });
        const m = v % 2 ? -1 : 1, r = Motion.rng('sill' + v), top = [], n = 15;
        // snow: deep in the corner the wind blows into, and up the glass
        for (let i = 0; i <= n; i++) { const u = i / n, x = -336 + 672 * u, w = m > 0 ? u : 1 - u, h = 26 + 62 * Math.pow(1 - w, 5) + 26 * Math.pow(w, 7) + 12 * Math.sin(u * 7 + v) + 9 * r(); top.push([x, 30 - h * Math.sin(Math.PI * clamp(0.05 + u * 0.9)) ** 0.35]); }
        const low = []; for (let i = n; i >= 0; i--) low.push([-344 + 688 * i / n, 36 + (r() < 0.4 ? 20 * r() + 8 : 4)]);
        snow(g, [[-348, 34], ...top, [348, 32], ...low], C, { k: 1.5, last: [
            { mass: [[-262, 20], ...top.filter((p) => Math.abs(p[0]) < 262).map(([x, y]) => [x, y - 6]), [262, 20], [180, 14], [0, 8], [-180, 14]], blur: 16, color: '#ffbf70', a: C === LAMP ? 0.5 : 0.66, spray: 0.6 },
            { edge: [0, -2 * q], blur: 0.6, color: C === LAMP ? '#fff3d8' : '#fbe3b4', a: 0.7 }] });
    }

    root.Carriage = { NIGHT, LAMP };

    // ==============================================================================================
    // B3 · two windows from close
    // ==============================================================================================
    const AT = [[450, 818, 1.0, 0], [1128, 808, 0.965, 0.004]], ALL = [[-246, 830, 1.03, -0.002], ...AT, [1784, 800, 0.93, 0.004]];
    const put = (g, [x, y, k, a]) => { g.translate(x, y); g.rotate(a); g.scale(k, k); };
    const B = [-110, -70, 1820, 1040];       // the plates are larger than the frame: the camera may travel
    const lineY = (x, h) => lerp(826, 797, (x + 246) / 2030) - h * lerp(1.02, 0.94, (x + 246) / 2030);        // a level line of the carriage, h units over the sill

    function wall3(g, C) {
        const warm = C === LAMP, r = Motion.rng('wall3');
        for (const i of [0, 3]) { g.save(); put(g, ALL[i]); g.clip(P.shape(arch(8))); room(g, i + 2); curtain(g, i + 2); veil(g, i + 2); frost(g, i + 2); g.restore(); }
        const W = new Path2D(); W.rect(B[0], B[1], B[2], B[3]);
        for (const p of ALL) { const q = P.trace(new Path2D(), arch(10).reverse()), m = new DOMMatrix().translate(p[0], p[1]).rotate(p[3] * 180 / Math.PI).scale(p[2]); W.addPath(q, m); }
        P.form(g, W, { box: [B[0], B[1], B[0] + B[2], B[1] + B[3]], fill: C.iron, grain: 0.22, dot: 0.9, layers: [
            { grad: [0, 0, 0, 900, [[0, C.dark], [0.17, C.iron + '00'], [0.62, C.low + '00'], [1, C.low]]], a: 0.95 },
            // paint put on with a wide brush, years ago
            { paint: (c) => { for (let i = 0; i < 150; i++) { const x = B[0] + r() * B[2], y = r() * 900, l = 60 + 220 * r(); P.line(c, [[x, y], [x + (r() - 0.5) * 5, y + l / 2], [x + (r() - 0.5) * 7, y + l]], 3 + 13 * r(), r() < 0.55 ? C.dark : C.core, 0.09 + 0.12 * r(), 0.5, 0.1); } }, blur: 1.4 },
            // what the windows give the iron next to them
            ...ALL.map(([x, y, k]) => ({ paint: (c) => { c.lineWidth = 120; c.strokeStyle = '#c8742c'; c.save(); c.translate(x, y); c.scale(k, k); c.stroke(P.shape(arch(12))); c.restore(); }, blur: 26, a: warm ? 0.25 : 0.3, mode: 'soft-light' })),
        ] });
        // rust under the screws and the streaks the thaw has left
        for (let i = 0; i < 40; i++) { const x = r() * 1600, y = 120 + r() * 640, l = 30 + 90 * r(); if (ALL.some(([a, , k]) => Math.abs(x - a) < (GW + 48) * k)) continue; P.line(g, [[x, y], [x + 1, y + l / 2], [x, y + l]], 2 + 4 * r(), warm ? '#3a2015' : '#0b2032', 0.35, 0.15, 0.1); }
        // the posts between the windows: a flat pilaster, rivets down its sides, a brass strip up the middle
        for (const [a, b, lead] of [[-246, 450, 0], [450, 1128, 1], [1128, 1784, 0]]) {
            const x = (a + b) / 2 + (lead ? 3 : 0), w = 27, y0 = lineY(x, 830), y1 = lineY(x, -120);
            for (let i = 0; i < 17; i++) for (const s of [-1, 1]) { if (r() < 0.05) { P.dot(g, x + s * (w + 5), lerp(y0 + 40, y1 - 90, i / 16), 4, 4, 0, C.dark); continue; } rivet(g, x + s * (w + 4 + r() * 2), lerp(y0 + 40, y1 - 90, i / 16) + 2 * r(), 5.4, C); }
            brass(g, [[x - 11, y0, 1], [x - 12, 300], [x - 10, 560], [x - 12, y1, 1], [x + 12, y1, 1], [x + 11, 540], [x + 12, 280], [x + 10, y0, 1]], C, { box: [x - 20, y0 - 5, x + 20, y1 + 5], k: 0.62, last: [
                { paint: (c) => { for (let i = 0; i < 26; i++) { const y = lerp(y0, y1, r()), l = 14 + 70 * r(), q = x - 9 + 18 * r(); P.line(c, [[q, y], [q + 0.6, y + l / 2], [q, y + l]], 1 + 2 * r(), r() < 0.6 ? '#3a2411' : C.brassRim, 0.35); } P.spray(c, 'verdigris' + a, [x - 13, 420, 26, 440], 260, '#4f8f8f', (_, y) => 0.6 * seg(y, 480, 860), 1, 3.4, 0.6); } }] });
            for (const y of [150, 392, 640]) { const Y = y + 7 * Math.sin(y + a); P.dot(g, x + 0.8, Y + 1.2, 6.2, 6, 0, '#2a180c'); P.dot(g, x, Y, 5.4, 5.2, 0, C.brassCore); P.dot(g, x - 1, Y - 1.4, 2.4, 2, 0, C.brassRim); P.line(g, [[x - 4, Y + 3], [x + 4, Y - 3]], 1.6, '#3a2411', 0.9, 0.5, 0.8); }
        }
        // the frames, and a row of rivets round each
        ALL.forEach((p, i) => { g.save(); put(g, p);
            const O = arch(62).slice(3, -3); O.forEach(([x, y], j) => { if (j % 2) rivet(g, x, y, 4.6, C, 0.95); });
            frame(g, i, C, 1); g.restore(); });
        // under the eave: the gutter with its bolts, its shadow on the wall
        P.form(g, [[-120, 44, 1], [1720, 66, 1], [1720, 118, 1], [1300, 104], [800, 96], [300, 92], [-120, 92, 1]], { fill: C.dark, grain: 0, soft: 7, box: [-120, 30, 1720, 130] });
        iron(g, [[-120, -80, 1], [1720, -80, 1], [1720, 56, 1], [1100, 44], [500, 38], [-120, 28, 1]], C, { fill: C.mould, k: 1.2, rim: 0, core: 0, dark: 0.85, last: [{ grad: [0, -20, 0, 50, [[0, C.dark], [1, C.dark + '00']]], a: 0.8 }, { mass: [[-120, 24, 1], [500, 33], [1100, 39], [1720, 51, 1], [1720, 56, 1], [1100, 44], [500, 38], [-120, 28, 1]], color: C.rim, a: 0.75 }] });
        for (let i = 0; i < 28; i++) { const x = -70 + i * 64; rivet(g, x, lerp(14, 38, (x + 120) / 1840), 5, C); }
        ALL.forEach((p, i) => { g.save(); put(g, p); sill(g, i, C, 1); g.restore(); });
        // rime blown on every edge that looks to the left
        for (const p of AT) { const [x, y, k] = p; P.spray(g, 'rimeL' + x, [x - 340 * k, y - 560 * k, 60 * k, 560 * k], 5200, C.snowTop, (a, b) => 0.9 * seg(b, y - 560 * k, y) ** 1.6 * (0.15 + 0.85 * seg(a, x - 285 * k, x - 332 * k)), 0.4, 1.3, 0.7); P.spray(g, 'rimeR' + x, [x + 270 * k, y - 300 * k, 56 * k, 300 * k], 2400, C.snowTop, (a, b) => 0.8 * seg(b, y - 300 * k, y) ** 1.6, 0.4, 1.2, 0.6); }
        // the load of the roof hangs over, and the ice hangs from it
        const ice = Motion.rng('ice3'), I = []; for (let i = 0, x = -60; x < 1700; i++) { x += 16 + 62 * ice() ** 1.5; I.push([x, 26 + 70 * ice() ** 1.6 + (Math.sin(x * 0.0085 + 1) > 0.45 ? 92 * ice() : 0), 9 + 11 * ice()]); }
        for (const [x, l, w] of I) { const over = ALL.some(([a, , k]) => Math.abs(x - a) < 230 * k); icicle(g, x, x, lerp(34, 56, x / 1600), w * (0.7 + l / 170), l, C, over ? 0.75 : 0); }
        const E = [], F = []; const q = Motion.rng('eave3'); for (let i = 0; i <= 30; i++) { const x = -130 + i * 62; E.push([x + 20 * q(), lerp(20, 42, i / 30) + (q() < 0.4 ? 10 + 18 * q() : -6 * q())]); }
        snow(g, [[-130, -100, 1], [1730, -100, 1], ...E.reverse()], C, { k: 2.2, dot: 1 });
    }

    // people behind the glass stand in window units: the cast's 1190 units (1.75 m) are BODY.s of these to one.
    // floor: the y of whoever stands; seat: a child standing on the bench; sit: Figure.act.sit() of each, so that
    // the head and the shoulders show over the sill, which is y = 0
    const BODY = { s: 1.134, floor: 755, seat: 410, sit: { couple1: 560, couple2: 470, violinist: 760, nurse: 600, sailor: 610, merchant: 590 } };
    // the way the child's hand goes over the glass (window units): the same three rubs in a circle that opens as
    // Passengers.wipe(0.75 w, { at: Carriage.wipeAt(x) }) with the child at (x, BODY.seat); with x = HOLE.x - 65 his face
    // ends behind the hole. The hole is where the hand has been
    const HOLE = { i: 1, x: -40, y: -280 };
    const wipeAt = (x = HOLE.x - 65, s = 0.6) => [(HOLE.x - x) / (BODY.s * s), (HOLE.y + 14 - BODY.seat) / (BODY.s * s)];
    const way = (w) => { const a = clamp(w), r = (20 + 46 * a) * 0.68, k = a * 18.85 - 1.2; return [HOLE.x + r * Math.cos(k), HOLE.y + 14 + r * 0.8 * Math.sin(k)]; };
    const WIDE = [[36, -262], [-44, -250], [-132, -300], [-112, -420], [-30, -424], [28, -386], [50, -320]];
    const DRIPS = [{ x: HOLE.x - 56, y: HOLE.y + 88, l: 66, at: 0.62 }, { x: HOLE.x + 6, y: HOLE.y + 104, l: 38, at: 0.8 }, { x: HOLE.x + 66, y: HOLE.y + 80, l: 92, at: 0.7 }];
    const canvases = {}; const pad = (n, w, h) => { const c = canvases[n] ??= document.createElement('canvas'); if (c.width < w || c.height < h) { c.width = Math.max(c.width, w); c.height = Math.max(c.height, h); } const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.clearRect(0, 0, c.width, c.height); return q; };
    const boxOf = (g, [x, y, w, h]) => { const m = g.getTransform(), X = [], Y = []; for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) { X.push(m.a * a + m.c * b + m.e); Y.push(m.b * a + m.d * b + m.f); } const x0 = Math.max(0, Math.floor(Math.min(...X))), y0 = Math.max(0, Math.floor(Math.min(...Y))); return [x0, y0, Math.min(g.canvas.width, Math.ceil(Math.max(...X))) - x0, Math.min(g.canvas.height, Math.ceil(Math.max(...Y))) - y0]; };

    // window i of a shot → the matrix from its own units to the scene (set further down for B4 and D3)
    const PLACE = { B3: (i) => { const [x, y, k, a] = AT[i]; return new DOMMatrix().translate(x, y).rotate(a * 180 / Math.PI).scale(k); } };
    const enter = (g, M) => g.transform(M.a, M.b, M.c, M.d, M.e, M.f);
    const resOf = (at) => (at === 'B3' ? 1.05 : at === 'B4' ? 0.5 : 0.36);
    const layer = (g, at, name, i, fn, a = 1) => { g.save(); g.globalAlpha *= a; g.clip(P.shape(arch(8))); bake(name + i + at, RB, (c) => fn(c, i), resOf(at)).draw(g); g.restore(); };

    // the lit compartment; then come the people; then the glass over them
    function inside(g, i, at = 'B3') { g.save(); enter(g, PLACE[at](i)); layer(g, at, 'room', i, room); g.restore(); }

    // steam and frost over the people; what is behind goes soft, except where the hand has wiped
    function glass(g, i, wiped = 0, at = 'B3') {
        g.save(); enter(g, PLACE[at](i)); layer(g, at, 'curtain', i, curtain);
        const m = g.getTransform(), [x0, y0, w, h] = boxOf(g, [-290, -765, 580, 790]), k = Math.hypot(m.a, m.b); if (w <= 0 || h <= 0) { g.restore(); return; }
        const Q = pad('soft', w, h);
        Q.filter = `blur(${4.6 * k}px)`; Q.drawImage(g.canvas, x0, y0, w, h, 0, 0, w, h); Q.filter = 'none';
        Q.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
        Q.globalCompositeOperation = 'destination-in'; const G = Q.createLinearGradient(0, BAR - 60, 0, -330); G.addColorStop(0, '#0002'); G.addColorStop(1, '#000d'); Q.fillStyle = G; Q.fillRect(-330, -800, 660, 860); Q.globalCompositeOperation = 'source-over';
        layer(Q, at, 'veil', i, veil, at === 'B3' ? 1 : 0.7);
        if (wiped > 0) {
            const n = Math.max(2, Math.round(wiped * 100)), T = Array.from({ length: n + 1 }, (_, j) => way(wiped * j / n));
            // four fingers and the heel of the hand: each leaves its own edge, and pushes the water before it
            const go = (grow, col, al, bl) => { Q.lineCap = 'round'; Q.lineJoin = 'round'; Q.filter = `blur(${bl * k}px)`; Q.strokeStyle = col; [[-47, -52, 36], [-12, -70, 42], [27, -58, 40], [52, -14, 34], [0, -10, 96], [0, 14, 84]].forEach(([dx, dy, lw], f) => { Q.globalAlpha = al; Q.lineWidth = lw + grow; Q.beginPath(); T.forEach(([x, y], j) => { const X = x + dx + 3 * Math.sin(j * 0.5 + f * 2), Y = y + dy + 2.4 * Math.sin(j * 0.37 + f); j ? Q.lineTo(X, Y) : Q.moveTo(X, Y); }); Q.stroke(); }); Q.filter = 'none'; };
            go(8, '#ffe2a8', 0.2, 2.6); Q.globalCompositeOperation = 'destination-out'; go(0, '#000', 0.95, 1.2); Q.globalAlpha = 0.9;
            // the last rub slips off to one side, and three fingers leave their streaks
            const sl = ease(seg(wiped, 0.8, 1)); if (sl > 0) for (const [x, y, l, w] of [[58, -62, 74, 17], [74, -34, 88, 20], [72, 0, 66, 16], [-78, -30, 34, 22]]) { const q = Math.sign(x) * l * sl; P.line(Q, [[HOLE.x + x * 0.8, HOLE.y + y], [HOLE.x + x + q * 0.5, HOLE.y + y - 5 - l * 0.06], [HOLE.x + x + q, HOLE.y + y + 6]], w, '#000', 1, 0.8, 0.1); }
            for (const d of DRIPS) { const u = ease(seg(wiped, d.at, 1.0)); if (u > 0) P.line(Q, [[d.x, d.y - 8], [d.x + 2, d.y + d.l * u * 0.5], [d.x - 1, d.y + d.l * u]], 7, '#000', 1, 0.6, 0.5); }
            // after B3 the hole is the one he left at 22.54 (film/window.js TURN): the whole hood is in it, and the violinist's face beside it is clear, as at the end of B3
            if (at !== 'B3' && wiped > 0.8) {
                const wide = (grow, col, al, bl) => { Q.globalAlpha = al; Q.filter = `blur(${bl * k}px)`; Q.strokeStyle = Q.fillStyle = col; Q.lineWidth = 118 + grow; const W = P.shape(WIDE); Q.fill(W); Q.stroke(W); Q.filter = 'none'; };
                Q.globalCompositeOperation = 'destination-over'; wide(9, '#ffe2a8', 0.2, 2.6); Q.globalCompositeOperation = 'destination-out'; wide(0, '#000', 0.95, 1.2);
                { const R = Q.createRadialGradient(124, -390, 70, 124, -390, 150); R.addColorStop(0, '#000'); R.addColorStop(1, '#0000'); Q.globalAlpha = 0.85; Q.fillStyle = R; Q.fillRect(-30, -545, 310, 310); }
            }
            Q.globalAlpha = 1;
        }
        Q.globalCompositeOperation = 'destination-in'; Q.fillStyle = '#000'; Q.fill(P.shape(arch(6))); Q.globalCompositeOperation = 'source-over';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(Q.canvas, 0, 0, w, h, x0, y0, w, h); g.restore();
        if (wiped > 0) for (const d of DRIPS) { const q = ease(seg(wiped, d.at, 1)); if (q > 0) { P.dot(g, d.x - 1, d.y + d.l * q, 4, 6, 0, '#a5571f'); P.dot(g, d.x - 1.6, d.y + d.l * q - 0.6, 3.2, 5, 0, '#ffe6ae'); P.dot(g, d.x - 2.4, d.y + d.l * q - 2.4, 1.2, 1.6, 0, '#ffffff'); } }
        layer(g, at, 'frost', i, frost); g.restore();
    }
    // one window with whoever is in it: o = { people(c) in window units, wipe: 0..1, at: 'B3' | 'B4' | 'D3', light: 1 }
    function pane_(g, i, o = {}) {
        const at = o.at ?? 'B3'; inside(g, i, at);
        g.save(); enter(g, PLACE[at](i)); g.clip(P.shape(arch(6)));
        if (o.light !== undefined && o.light < 1) { g.save(); g.fillStyle = '#4a1d0c'; g.globalAlpha = 1 - o.light; g.fillRect(-290, -770, 580, 790); g.restore(); }
        if (o.people) o.people(g); g.restore();
        glass(g, i, o.wipe ?? 0, at);
    }

    const wall = (g) => bake('wall3n', B, (c) => wall3(c, NIGHT)).draw(g);
    // somebody walks by with a lamp: the same iron in its light, seen through a round of light
    function reveal(g, sprite, lamps, a = 1) {
        const m = g.getTransform(), b = sprite.box; let X = [1e9, 1e9, -1e9, -1e9]; for (const [x, y, r] of lamps) X = [Math.min(X[0], x - r), Math.min(X[1], y - r), Math.max(X[2], x + r), Math.max(X[3], y + r)];
        const [x0, y0, w, h] = boxOf(g, [X[0], X[1], X[2] - X[0], X[3] - X[1]]); if (w <= 0 || h <= 0) return;
        const M = pad('mask', w, h), Q = pad('lit', w, h);
        M.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); const disc = bake('disc', [-520, -520, 1040, 1040], (c) => P.form(c, P.ell(0, 0, 515, 515, 0, 16), { fill: '#00000000', grain: 0, box: [-520, -520, 520, 520], layers: [{ mass: P.ell(0, 0, 330, 330, 0, 16), blur: 88, color: '#000', spray: 0.7, dot: 1.4 }] }));
        for (const [x, y, r, k = 1] of lamps) { M.save(); M.globalAlpha = k; M.translate(x, y); M.scale(r / 500, r / 500); disc.draw(M); M.restore(); }
        Q.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0); sprite.draw(Q); Q.setTransform(1, 0, 0, 1, 0, 0); Q.globalCompositeOperation = 'destination-in'; Q.drawImage(M.canvas, 0, 0, w, h, 0, 0, w, h);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= a; g.drawImage(Q.canvas, 0, 0, w, h, x0, y0, w, h); g.restore();
    }
    function lampPass(g, x, k = 1) {
        reveal(g, bake('wall3l', B, (c) => wall3(c, { ...LAMP, snow: '#ffa564', snowLow: '#c4765a', snowTop: '#ffd096', snowRim: '#ffebcc' })), [[x, 650, 600 * (0.35 + 0.65 * k), Math.min(1, 2 * k)], [x + 20, 720, 330 * (0.35 + 0.65 * k), Math.min(1, 2 * k)]]);
        g.save(); P.glow(g, x, 700, 460, '#ff9a3c', 0.34 * k); P.glow(g, x, 760, 190, '#ffcf87', 0.3 * k); P.glow(g, x, 836, 420, '#ff8a28', 0.5 * k, 0.2); g.restore();
    }
    // a trunk at our shoulder and its bough: the dark we look past
    function front3(g) { bake('front3', B, (c) => {
        c.translate(46, 0);
        P.form(c, [[-170, -80, 1], [60, -80, 1], [52, 120], [64, 330], [48, 560], [66, 760], [92, 980, 1], [-170, 980, 1]], { fill: '#06121f', grain: 0.2, layers: [
            { paint: (k) => { const r = Motion.rng('b3bark'); for (let i = 0; i < 40; i++) { const x = -60 + r() * 130, y = r() * 860, l = 60 + r() * 200; P.line(k, [[x, y], [x + (r() - 0.5) * 10, y + l * 0.5], [x + (r() - 0.4) * 14, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#040c17' : '#123450', 0.7); } }, a: 0.8 },
            { edge: [-15, 0], blur: 8, color: '#1c4c70', a: 0.8, spray: 0.75, dot: 1.4 }, { edge: [-3, 0], blur: 1.6, color: '#d08a48', a: 0.55, spray: 0.6, dot: 1.3 }] });
        Wood.parts.fringe(c, 'b3a', [50, 214], [236, 268], { col: '#06121f', k: 2.0, n: 6 }); Wood.parts.fringe(c, 'b3b', [58, 640], [196, 700], { col: '#06121f', k: 1.7, n: 5 });
        P.form(c, [[36, 214, 1], [58, 190], [100, 184], [142, 200], [186, 232, 1], [140, 226], [96, 220]], { fill: '#1d4d78', grain: 0.3, layers: [{ edge: [2, 7], blur: 4, color: '#0f3151', a: 0.9, spray: 0.5 }, { edge: [2, -5], blur: 3, color: '#7fc0df', a: 0.8, spray: 0.7, dot: 1.3 }] });
    }).draw(g); }
    Object.assign(root.Carriage, { inside, glass, window: pane_, wall, lampPass, front3, hand: way, wipeAt, HOLE, BODY, place: (i, at = 'B3') => PLACE[at](i) });

    // ==============================================================================================
    // THE WHOLE SIDE. It is drawn flat, 300 units a metre, (0, 0) the middle of the door at the floor's
    // height, and then every column of it is set at its own distance (cameras B4 and D3).
    // ==============================================================================================
    const U = 300, EYE = 0.97, FOCAL = 1600, END = 1.5;
    const bow = (X) => 0.013 * Math.sin((X + 1.2) * 1.05) + 0.008 * Math.sin(X * 2.7);      // iron that has carried a lot: metres
    function camera(xd, HY, s0, A, c) {
        const VX = xd + A * s0, s = (X) => 1 / (1 / s0 + c * X), x = (X) => VX - A * s(X), X = (px) => (1 / ((VX - px) / A) - 1 / s0) / c;
        const p = (Xm, H, Z = 0) => { const q = s(Xm), w = q / (1 - Z * q / FOCAL), k = w / q; return [800 + (x(Xm) - 800) * k, HY - (H - EYE - bow(Xm)) * w]; };
        return { HY, s, x, X, p, near: (Xm, Z) => { const q = s(Xm); return q / (1 - Z * q / FOCAL); } };
    }
    const CAM = { B4: Object.assign(camera(1000, 428, 300, 16.1, 2.0e-4), { id: 'B4', res: 1.24, flat: [-1020, -800, 1500, 1010], ground: -0.3 }), D3: Object.assign(camera(1010, 465, 215, 21.3, 2.12e-4), { id: 'D3', res: 0.92, flat: [-1330, -1010, 1810, 1330], ground: -0.62 }) };
    const DOOR = { w: 0.78, h: 1.94 };
    // the windows along it: [middle in metres, which compartment]; 0 and 1 are the two of B3
    const ROW = [[-4.59, 4], [-3.68, 2], [-2.77, 0], [-1.86, 1], [-0.95, 5], [0.95, 3]], WK = 0.386, WH = -0.98 * U;

    // the corridor seen through the open door
    function corridor(g) {
        const w = DOOR.w * U / 2 + 6, h = DOOR.h * U;
        g.save(); g.beginPath(); g.rect(-w, -h - 4, 2 * w, h + 10); g.clip();
        P.form(g, poly([-w, 10], [-w, -h - 6], [w, -h - 6], [w, 10]), { fill: '#e09a48', grain: 0.2, layers: [
            { grad: [0, -h, 0, 0, [[0, '#c9782f'], [0.2, '#ffd58a'], [0.55, '#e8a450'], [1, '#a9571f']]] }, { mass: P.ell(26, -h + 120, 110, 120), blur: 46, color: '#fff0c0', a: 0.9 }] });
        // the other side of the corridor: panelling, a window with the night in it, a rail
        P.form(g, poly([-46, -74], [-46, -h + 34], [92, -h + 30], [92, -70]), { fill: '#d98f40', grain: 0.2, layers: [{ grad: [0, -h, 0, -70, [[0, '#f2b45c'], [0.5, '#e09a46'], [1, '#a65820']]] }, { paint: (c) => { for (const x of [-20, 6, 62, 84]) P.line(c, [[x, -190], [x + 1, -130], [x, -72]], 2.4, '#7a3813', 0.6, 0.5, 0.7); } }, { mass: poly([-46, -206], [92, -204], [92, -192], [-46, -194]), color: '#8a441a' }, { mass: poly([-46, -207], [92, -205], [92, -202], [-46, -204]), color: '#ffe0a0' }] });
        P.form(g, [[-18, -232, 1], [-18, -430], [0, -462], [26, -472], [52, -462], [68, -432], [68, -230, 1]], { fill: '#6e3413', grain: 0.1 });
        P.form(g, [[-11, -240, 1], [-11, -428], [4, -454], [26, -463], [48, -454], [61, -430], [61, -238, 1]], { fill: '#23608f', grain: 0.15, layers: [{ grad: [0, -460, 0, -240, [[0, '#174a78'], [1, '#3f93c2']]] }, { paint: (c) => { c.fillStyle = '#164a75'; c.fillRect(6, -470, 11, 240); c.fillRect(42, -470, 7, 240); P.spray(c, 'corr', [-11, -462, 72, 224], 40, '#d9f0fa', () => 0.6, 0.8, 1.8, 0.9); } }, { edge: [2, 2], blur: 0.8, color: '#0f2c46', a: 0.8 }] });
        // the near partition, the ceiling, the floor with its runner
        P.form(g, poly([-w, 10], [-w, -h - 6], [-52, -h + 38], [-52, -66]), { fill: '#a75c24', grain: 0.2, layers: [{ edge: [10, 0], blur: 6, color: '#e9a04a', a: 0.8 }, { grad: [0, -h, 0, 0, [[0, '#d98a3c'], [0.4, '#d98a3c00'], [1, '#54230f']]], a: 0.8 }, { mass: poly([-w + 8, -34], [-w + 8, -200], [-64, -196], [-64, -80]), color: '#7a3a16', a: 0.7 }] });
        P.form(g, poly([w, 10], [w, -h - 6], [96, -h + 32], [96, -66]), { fill: '#8a4519', grain: 0.2 });
        P.form(g, poly([-w, 10], [-52, -66], [96, -66], [w, 10]), { fill: '#7a3a18', grain: 0.2, layers: [{ mass: poly([-60, 10], [-14, -66], [56, -66], [72, 10]), color: '#b03a26' }, { mass: poly([-52, 10], [-11, -66], [-6, -66], [-44, 10]), color: '#f0b458' }, { mass: poly([56, 10], [48, -66], [52, -66], [66, 10]), color: '#f0b458' }, { grad: [0, -66, 0, 10, [[0, '#ffd58a88'], [1, '#ffd58a00']]] }] });
        P.line(g, [[26, -h - 6], [26, -h + 40]], 4, '#6e3413', 1, 0.5, 0.9);
        P.form(g, [[2, -h + 62, 1], [12, -h + 38, 1], [40, -h + 38, 1], [50, -h + 62, 1], [26, -h + 66]], { fill: '#fff6da', grain: 0 });
        g.save(); g.globalCompositeOperation = 'screen'; P.glow(g, 26, -h + 62, 190, '#ffdc98', 0.7); g.restore();
        g.restore();
    }

    // the leaf of the door, both faces, flat: (0, 0) its hinge side at the floor, `w` × `h` units
    const LW = DOOR.w * U, LH = DOOR.h * U;
    const pane = (p = 0) => [[44 - p, -286 + p, 1], [44 - p, -452], [58 - p * 0.7, -494 - p * 0.7], [90, -514 - p], [LW / 2, -520 - p], [LW - 90, -513 - p], [LW - 56 + p * 0.7, -492 - p * 0.7], [LW - 43 + p, -450], [LW - 43 + p, -286 + p, 1]];
    function leaf(g, C, inner) {
        const warm = C === LAMP;
        if (inner) {
            P.form(g, poly([0, 0], [0, -LH], [LW, -LH], [LW, 0]), { fill: '#a65a22', grain: 0.22, layers: [{ grad: [0, 0, LW, 0, [[0, '#ffc672'], [0.5, '#c97a32'], [1, '#8a4419']]] }, { edge: [-5, 0], blur: 3, color: '#5a2810', a: 0.8 }, { edge: [3, 3], blur: 1, color: '#ffe3a8', a: 0.7 }] });
            for (const [y0, y1] of [[-24, -120], [-136, -250]]) P.form(g, poly([34, y0], [34, y1], [LW - 34, y1], [LW - 34, y0]), { fill: '#9a5020', grain: 0.2, layers: [{ edge: [5, 5], blur: 3, color: '#5a2810', a: 0.8 }, { edge: [-3, -3], blur: 1, color: '#ffd28a', a: 0.7 }] });
            P.form(g, pane(9), { fill: '#6e3413', grain: 0.1, layers: [{ edge: [2, 2], blur: 0.6, color: '#ffe0a0', a: 0.7 }] });
            P.form(g, pane(), { fill: '#1d5480', grain: 0.2, layers: [{ grad: [0, -520, 0, -286, [[0, '#174a78'], [1, '#3a8abb']]] }, { edge: [0, 34], blur: 14, color: '#8fc4dc', a: 0.7, spray: 0.6 }, { mass: [[60, -300], [120, -500], [150, -500], [96, -300]], color: '#ffd796', a: 0.22, blur: 3 }] });
            brass(g, [[22, -300, 1], [24, -318], [32, -318], [34, -300, 1], [34, -262, 1], [22, -262, 1]], NIGHT, { k: 0.4 }); return;
        }
        iron(g, poly([0, 0], [0, -LH], [LW, -LH], [LW, 0]), C, { fill: warm ? '#83602f' : '#1a4a62', k: 1, rimW: 2.4, dark: 0.75, last: [{ mass: poly([0, 0], [0, -262], [LW, -262], [LW, 0]), color: C.low, a: 0.55 }] });
        for (const [y0, y1] of [[-22, -112], [-130, -248]]) iron(g, poly([30, y0], [30, y1], [LW - 30, y1], [LW - 30, y0]), { ...C, dir: [-C.dir[0], -C.dir[1]] }, { fill: C.low, k: 0.6, rimW: 1.8, rim: 0.6, core: 0.35, dark: 0.7 });
        for (const y of [-14, -121, -257, -LH + 14]) for (const x of [14, LW - 14]) rivet(g, x, y, 4, C);
        iron(g, pane(17), C, { fill: C.mould, k: 0.6, rimW: 2 });
        P.form(g, pane(6), { fill: '#3a2318', grain: 0, layers: [{ edge: [-3, -2], blur: 1.4, color: '#e08c3c', a: 0.9 }] });
        P.form(g, pane(), { fill: '#e8a54e', grain: 0.2, layers: [{ grad: [0, -520, 0, -286, [[0, '#ffdf9c'], [0.45, '#f0b058'], [1, '#b8692a']]] }, { mass: poly([LW / 2 - 4, -530], [LW / 2 + 4, -530], [LW / 2 + 3, -280], [LW / 2 - 5, -280]), color: C.pit }, { edge: [0, -26], blur: 12, color: '#9fd0e4', a: 0.85, spray: 0.7 }, { edge: [16, 0], blur: 8, color: '#9fd0e4', a: 0.7, spray: 0.7 }, { edge: [-16, 0], blur: 8, color: '#9fd0e4', a: 0.7, spray: 0.7 },
            { paint: (c) => { for (let i = 0; i < 9; i++) fern(c, 'door' + i, i % 2 ? 48 : LW - 48, -292 - i * 9, i % 2 ? -0.9 : Math.PI + 0.9, 50 + 8 * (i % 4), i % 2 ? -1.4 : 1.4, '#dff2f9', 0.7); }, a: 0.8 }] });
        ledge(g, 'doorsill', [28, -270], [LW - 28, -270], 15, C, { step: 18 });
        // the handle: a brass plate, a lever, a keyhole
        brass(g, [[LW - 40, -324, 1], [LW - 38, -334], [LW - 22, -334], [LW - 20, -324, 1], [LW - 21, -262, 1], [LW - 39, -262, 1]], C, { k: 0.35, rimW: 1.6 });
        P.dot(g, LW - 30, -276, 3, 4, 0, '#1a0f08'); P.dot(g, LW - 28, -306, 9, 9, 0, C.dark); brass(g, [[LW - 24, -314, 1], [LW - 34, -315], [LW - 82, -308], [LW - 90, -300], [LW - 82, -296], [LW - 34, -301], [LW - 24, -300, 1]], C, { k: 0.3, rimW: 1.8 });
        P.spray(g, 'doorrime' + C.id, [0, -260, LW, 260], 7000, C.snowTop, (x, y) => 0.8 * seg(y, -170, 0) ** 2, 0.35, 0.95, 0.65);
    }

    const LEAN = (X, v) => new DOMMatrix().translate(X * U, WH + [0, 2, -1, 3, 1, -2][v]).rotate([0.34, -0.46, 0.23, 0.69, -0.34, 0.5][v]).scale(WK * [1, 1.015, 0.985, 0.95, 1.01, 0.99][v], WK * [1, 0.99, 1.01, 0.96, 1, 1.005][v]), lean = (g, X, v) => enter(g, LEAN(X, v));      // no two hang alike
    for (const id of ['B4', 'D3']) PLACE[id] = (v) => { const [X] = ROW.find((q) => q[1] === v), M = LEAN(X, v), at = (x, y) => { const p = M.transformPoint(new DOMPoint(x, y)); return CAM[id].p(p.x / U, -p.y / U); }, a = at(-GW, 0), b = at(GW, 0), c = at(-GW, -GH), d = at(GW, -GH); return new DOMMatrix([(b[0] - a[0] + d[0] - c[0]) / 4 / GW, (b[1] - a[1] + d[1] - c[1]) / 4 / GW, (a[0] + b[0] - c[0] - d[0]) / 2 / GH, (a[1] + b[1] - c[1] - d[1]) / 2 / GH, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); };
    // every window of the row, seen from outside: before side(). who = { compartment: { people, wipe, light } }
    const windows = (g, id, who = {}) => { for (const [X, v] of ROW) if (CAM[id].x(X) > -170) pane_(g, v, { ...who[v], at: id }); };
    function elevation(g, C, b) {
        const warm = C === LAMP, r = Motion.rng('elev'), L = b[0] - 30, R = END * U, q = 1.9, EV = -2.2 * U;
        const wins = ROW.filter(([X]) => X * U > b[0] - 140);
        // under the floor: a beam, wheels in the dark, a spring, pipes
        P.form(g, poly([L, 0], [R - 10, 0], [R - 10, 380], [L, 380]), { fill: C.pit, grain: 0.15, layers: [{ grad: [0, 90, 0, 330, [[0, C.dark], [1, C.pit]]] }] });
        for (const X of [-2.72, -3.75, 1.0]) { const x = X * U; iron(g, P.ell(x, 226, 118, 122, 0, 14), C, { fill: C.dark, rim: 0.5, core: 0.4, rimW: 2 }); iron(g, P.ell(x + 5, 228, 92, 96, 0, 14), C, { fill: C.pit, rim: 0.25, core: 0.2, rimW: 1.6 }); iron(g, P.ell(x, 226, 24, 24), C, { fill: C.low, k: 0.5, rim: 0.6 }); for (let i = 0; i < 4; i++) iron(g, [[x - 92 + i * 15, 96 + i * 10, 1], [x, 82 + i * 10], [x + 92 - i * 15, 96 + i * 10, 1], [x + 92 - i * 15, 104 + i * 10, 1], [x, 91 + i * 10], [x - 92 + i * 15, 104 + i * 10, 1]], C, { fill: C.low, k: 0.3, rim: 0.5, core: 0.2, rimW: 1.4 }); }
        for (const [a, c, y] of [[-2.3, -0.62, 150], [-5, -4.2, 150]]) { P.line(g, [[a * U, 70], [a * U + 90, y], [c * U - 90, y], [c * U, 70]], 9, C.low, 1, 0.5, 0.9); P.line(g, [[a * U, 68], [a * U + 90, y - 3], [c * U - 90, y - 3], [c * U, 68]], 2, C.seam, 0.45, 0.5, 0.9); }
        iron(g, poly([L, 22], [R, 22], [R, 84], [L, 84]), C, { fill: C.low, k: 0.9, rimW: 2, dark: 0.8, core: 0.35 }); for (let x = Math.ceil(L / 58) * 58; x < R; x += 58) rivet(g, x, 54 + (x % 3), 4, C, 0.9);

        // the sheet
        P.form(g, poly([L, 30], [L, EV - 20], [R, EV - 20], [R, 30]), { fill: C.iron, grain: 0.2, dot: 0.9, layers: [
            { grad: [0, EV, 0, EV + 100, [[0, C.dark], [1, C.dark + '00']]], a: 0.85 },
            { mass: poly([L, 40], [L, -246], [R, -246], [R, 40]), color: C.low, a: 0.8 },
            { paint: (c) => { for (let i = 0; i < 170; i++) { const x = L + r() * (R - L), y = EV + r() * 660, l = 40 + 130 * r(); P.line(c, [[x, y], [x + (r() - 0.5) * 4, y + l / 2], [x + (r() - 0.5) * 5, y + l]], 2 + 9 * r(), r() < 0.55 ? C.dark : C.core, 0.1 + 0.13 * r(), 0.5, 0.1); } }, blur: 1.2 },
            { paint: (c) => { for (const [X] of wins) { c.save(); c.translate(X * U, WH); c.scale(WK, WK); c.lineWidth = 170; c.strokeStyle = '#d0782c'; c.stroke(P.shape(arch(20))); c.restore(); } }, blur: 16, mode: 'soft-light', a: 0.5 },
            { edge: [-9, 0], blur: 5, color: C.dark, a: 0.7 }, { edge: [2, 0], blur: 0.5, color: C.rim, a: 0.45 },
        ] });
        // panels under the windows, lined in brass as it was once done
        for (const [X] of wins) { const x = X * U; iron(g, poly([x - 116, -26], [x - 116, -206], [x + 116, -206], [x + 116, -26]), { ...C, dir: [-C.dir[0], -C.dir[1]] }, { fill: C.low, k: 0.7, rimW: 1.8, rim: 0.5, core: 0.3, dark: 0.75 });
            const l = (...p) => P.line(g, p, 2.6, C.brass, 0.8, 0.5, 0.9); l([x - 100, -42], [x - 101, -190]); l([x - 100, -190], [x + 100, -191]); l([x + 100, -190], [x + 101, -42]); l([x - 100, -42], [x + 100, -41]); }
        // belts: over the panels, over the windows
        for (const [y, w] of [[-238, 17], [-16, 13]]) iron(g, poly([L, y], [R, y], [R, y + w], [L, y + w]), C, { fill: C.mould, k: 0.45, rimW: 2, dark: 0.8 });
        P.line(g, [[L, -220], [-400, -220], [R, -220]], 2.4, C.brass, 0.75, 0.5, 1); P.line(g, [[L, EV + 74], [-400, EV + 75], [R, EV + 74]], 3.4, C.dark, 0.7, 0.5, 1); P.line(g, [[L, EV + 71], [-400, EV + 72], [R, EV + 71]], 1.7, C.seam, 0.6, 0.5, 1);
        // between two windows: rivets and the brass strip
        const posts = []; for (let i = 0; i + 1 < wins.length; i++) if (Math.abs(wins[i + 1][0] - wins[i][0]) < 1) posts.push((wins[i][0] + wins[i + 1][0]) / 2 * U);
        for (const x of posts) { for (let i = 0; i < 11; i++) for (const s of [-1, 1]) if (r() > 0.06) rivet(g, x + s * 11.5, -262 - i * 28 + r(), 2.9, C); brass(g, poly([x - 4.6, -238], [x - 4.6, EV + 76], [x + 4.6, EV + 76], [x + 4.6, -238]), C, { k: 0.26, rimW: 1.6 }); for (const y of [-262, -390, -520]) P.dot(g, x, y, 2.4, 2.4, 0, '#2a180c'); }
        for (const x of [R - 14, -0.39 * U - 34, 0.39 * U + 34]) for (let i = 0; i < 19; i++) rivet(g, x, -270 - i * 19 + r(), 2.8, C, 0.9);
        for (const x of [R - 14]) for (let i = 0; i < 12; i++) rivet(g, x, -20 - i * 19, 2.8, C, 0.9);
        // windows
        for (const [X, v] of wins) { g.save(); lean(g, X, v); g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.fill(P.shape(arch(4))); g.globalCompositeOperation = 'source-over'; frame(g, v, C, q); g.restore(); }

        // the doorway: a heavy frame and what is behind it
        iron(g, [[-LW / 2 - 24, 20, 1], [-LW / 2 - 24, -LH - 8], [-LW / 2 - 10, -LH - 24, 1], [LW / 2 + 10, -LH - 24, 1], [LW / 2 + 24, -LH - 8], [LW / 2 + 24, 20, 1]], C, { fill: C.mould, k: 0.8, rimW: 2.2, dark: 0.75 });
        corridor(g);
        P.form(g, poly([-LW / 2 - 7, 8], [-LW / 2 - 7, -LH - 7], [LW / 2 + 7, -LH - 7], [LW / 2 + 7, 8], [LW / 2, 8], [LW / 2, -LH], [-LW / 2, -LH], [-LW / 2, 8]), { fill: '#c9762e', grain: 0, layers: [{ edge: [0, 3], blur: 1, color: '#ffe0a0', a: 0.8 }] });
        iron(g, poly([-LW / 2 - 30, 0], [LW / 2 + 30, 0], [LW / 2 + 30, 18], [-LW / 2 - 30, 18]), C, { fill: C.mould, k: 0.5, rimW: 2 });
        // two rails of brass, worn by hands, each on its brackets
        for (const s of [-1, 1]) { const x = s * (LW / 2 + 46); for (const y of [-96, -386]) iron(g, P.ell(x, y, 9, 11), C, { fill: C.mould, k: 0.4, rimW: 1.6 });
            brass(g, [[x - 5, -92, 1], [x - 5.4, -240], [x - 5, -392, 1], [x + 5, -392, 1], [x + 5.4, -240], [x + 5, -92, 1]], C, { k: 0.3, rimW: 2 }); snow(g, [[x - 9, -389], [x - 8, -397], [x + 1, -401], [x + 9, -396], [x + 10, -388], [x + 2, -386]], C, { k: 0.4 }); }
        // steps, on their irons
        for (const s of [-1, 1]) iron(g, poly([s * 104 - 5, 14], [s * 104 + 5, 14], [s * 112 + 5, 186], [s * 112 - 5, 186]), C, { fill: C.low, k: 0.3, rimW: 1.6 });
        for (const [y, w] of [[88, 122], [176, 134]]) { iron(g, poly([-w + 6, y - 12], [w - 6, y - 12], [w, y], [-w, y]), C, { fill: C.mould, k: 0.4, rimW: 1.4 }); iron(g, poly([-w, y], [w, y], [w, y + 14], [-w, y + 14]), C, { fill: C.low, k: 0.4, rimW: 1.8 }); ledge(g, 'step' + y, [-w + 4, y - 3], [w - 4, y - 3], 13, C, { step: 24, heap: (u) => 0.9 * Math.abs(u - 0.5) }); }

        // sills with their snow, over the belts
        for (const [X, v] of wins) { g.save(); lean(g, X, v); sill(g, v, C, q); g.restore(); }
        // rime climbing the sheet from below
        P.spray(g, 'climb' + C.id, [L, -190, R - L, 220], 26000, C.snowTop, (x, y) => 0.85 * seg(y, -120, 30) ** 2.4 * (0.6 + 0.4 * Math.sin(x * 0.013) ** 2), 0.35, 0.95, 0.6);

        // the roof: a gutter, a low curve, the load, the ice
        iron(g, [[L, EV - 12, 1], [L, EV - 130, 1], [-300, EV - 136], [R - 40, EV - 126], [R + 6, EV - 60], [R + 20, EV - 12, 1]], C, { fill: C.low, k: 1.2, dark: 0.7, core: 0.3, rim: 0 });
        iron(g, [[L, EV - 22, 1], [R + 22, EV - 22, 1], [R + 26, EV - 8], [R + 18, EV + 6, 1], [L, EV + 6, 1]], C, { fill: C.mould, k: 0.6, rimW: 2.2, dark: 0.8, last: [{ edge: [0, 1.8], blur: 0.4, color: C.rim, a: 0.55 }] });
        const px = -1.5 * U; iron(g, poly([px - 17, EV - 120], [px - 18, EV - 268], [px + 18, EV - 270], [px + 17, EV - 120]), C, { fill: C.low, k: 0.9, rimW: 2.2 }); iron(g, [[px - 34, EV - 262, 1], [px - 20, EV - 288], [px + 20, EV - 290], [px + 34, EV - 266, 1]], C, { fill: C.mould, k: 0.6, rimW: 2 });
        snow(g, [[px - 38, EV - 268], [px - 30, EV - 300], [px, EV - 316], [px + 30, EV - 302], [px + 38, EV - 268], [px, EV - 262]], C, { k: 1 });
        const n = Math.round((R - L) / 52), T = [], W = [], w2 = Motion.rng('load' );
        for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(L, R + 30, u), end = Math.min(1, (R + 40 - x) / 90) ** 0.5; T.push([x, EV - 60 - (76 + 26 * Math.sin(x * 0.0061 + 1) + 16 * Math.sin(x * 0.017) + 8 * w2()) * end]); W.push([x + 12 * w2(), EV - 40 + 24 * Math.max(0, Math.sin(x * 0.021 + 2)) + (w2() < 0.3 ? 16 * w2() : 0)]); }
        const ice = Motion.rng('ice4'); for (let x = L; x < R + 10; x += 9 + 40 * ice() ** 1.6) { const l = 16 + 46 * ice() ** 1.8 + (Math.sin(x * 0.011) > 0.5 ? 58 * ice() : 0); icicle(g, 'e' + x.toFixed(0), x, EV + 3, 6 + 6 * ice() + l * 0.03, l, C, wins.some(([X]) => Math.abs(x - X * U) < 90) && l > 50 ? 0.6 : 0); }
        snow(g, [...T, [R + 46, EV - 30], ...W.reverse(), [L - 10, EV - 40, 1]], C, { k: 2.4, dot: 1 });
    }

    // every column of the flat drawing at its own distance
    function warp(g, cam, C) {
        const b = cam.flat, src = bake('flat' + cam.id + C.id, b, (c) => elevation(c, C, b), cam.res).canvas, kx = src.width / b[2], res = g.getTransform().a, st = 1 / res;
        g.imageSmoothingQuality = 'high';
        for (let x = Math.max(-100, cam.x(b[0] / U)); x < 1700; x += st) { const X = cam.X(x + st / 2) * U; if (X > b[0] + b[2] - 1) break; const s = cam.s(X / U) / U; g.drawImage(src, (X - b[0]) * kx, 0, Math.max(1, kx * (cam.X(x + st) - cam.X(x)) * U), src.height, x, cam.HY + (EYE + bow(X / U)) * U * s + b[1] * s, st * 1.02, b[3] * s); }
    }
    const PL = [-100, -70, 1800, 1040];
    const sideOf = (cam, C) => bake('side' + cam.id + C.id, PL, (c) => warp(c, cam, C));
    const side = (g, id, lamps) => { sideOf(CAM[id], NIGHT).draw(g); if (lamps?.length) reveal(g, sideOf(CAM[id], LAMP), lamps); };

    // the door on its hinges, at the left: 0 shut … 1 thrown open against the side of the carriage
    function door(g, id, open = 0, warm = 0) {
        const cam = CAM[id], th = ease(clamp(open)) * 2.22, X0 = -DOOR.w / 2, at = (u) => { const X = X0 + u * DOOR.w * Math.cos(th), Z = u * DOOR.w * Math.sin(th); return [...cam.p(X, 0, Z), cam.near(X, Z)]; };
        const a = at(0), b = at(1), inner = b[0] < a[0], box = [-4, -LH - 4, LW + 8, LH + 8], face = (C) => bake('leaf' + inner + (inner ? '' : C.id), box, (c) => leaf(c, C, inner), 1.15);
        const res = Math.hypot(g.getTransform().a, g.getTransform().b), n = Math.max(1, Math.ceil(Math.abs(b[0] - a[0]) * res));
        const lay = (S, al) => { const src = S.canvas, kx = src.width / box[2]; g.save(); g.globalAlpha *= al; for (let i = 0; i < n; i++) { const p = at(i / n), q = at((i + 1) / n), m = at((i + 0.5) / n), w = Math.abs(q[0] - p[0]), k = m[2] / U; g.drawImage(src, (4 + LW * i / n) * kx, 0, Math.max(1, LW / n * kx), src.height, Math.min(p[0], q[0]), m[1] + box[1] * k, w + 0.6 / res, box[3] * k); } g.restore(); };
        lay(face(NIGHT), 1); if (warm > 0 && !inner) lay(face(LAMP), warm);
        // its edge, and how much less light a face gets when it turns away
        const top = (p) => [p[0], p[1] - DOOR.h * p[2]], sh = inner ? 0.25 * (1 - clamp((th - 1.6) / 0.6)) : 0.55 * Math.sin(th);
        if (sh > 0.01) { g.save(); g.globalAlpha *= sh; g.fillStyle = inner ? '#3a1508' : '#050f1a'; g.beginPath(); for (const p of [a, b, top(b), top(a)]) g.lineTo(p[0], p[1]); g.fill(); g.restore(); }
        if (th > 0.05) { const e = 0.045 * b[2] * (inner ? Math.sin(th) : Math.sin(th)), d = inner ? -1 : 1, t = top(b); g.fillStyle = '#e8a04a'; g.beginPath(); g.moveTo(b[0], b[1]); g.lineTo(b[0] + d * e, b[1] - 1); g.lineTo(t[0] + d * e, t[1] + 1); g.lineTo(t[0], t[1]); g.fill(); g.fillStyle = '#ffe6b0'; g.fillRect(b[0] + (d > 0 ? e - 1.4 : -e), t[1], 1.4, b[1] - t[1]); }
    }
    // where somebody can stand in the doorway without coming out of it
    const doorway = (id) => { const c = CAM[id], w = DOOR.w / 2; return P.shape([c.p(-w, 0), c.p(-w, DOOR.h), c.p(w, DOOR.h), c.p(w, 0)].map((p) => [...p, 1])); };
    // somebody behind the glass of the shut door: soft(c) is seen through the frost, touch(c) is on the glass itself.
    // Units: the door's, 300 a metre, (0, 0) the foot of its left edge, the glass x 44..190, y -286..-520; the cast: scale 0.441
    // Painted flat, in those units, and then laid on the picture column by column like the leaf itself, so that glass and frame stay one thing
    function behindDoor(g, id, o) {
        const cam = CAM[id], X0 = -DOOR.w / 2, k = o.k ?? 1, T = g.getTransform(), b = [40, -526, LW - 79, 244]; if (k <= 0) return;
        const r = 1.25 * T.a * cam.near(X0, 0) / U, w = Math.ceil(b[2] * r), h = Math.ceil(b[3] * r), flat = (n) => { const q = pad(n, w, h); q.setTransform(r, 0, 0, r, -b[0] * r, -b[1] * r); return q; };
        const D = flat('door'); D.save(); D.clip(P.shape(pane()));
        const R = flat('mask'), Q = pad('soft', w, h); o.soft?.(R); Q.filter = `blur(${2.6 * r}px)`; Q.globalAlpha = 0.9; Q.drawImage(R.canvas, 0, 0, w, h, 0, 0, w, h); Q.filter = 'none';
        D.save(); D.setTransform(1, 0, 0, 1, 0, 0); D.drawImage(Q.canvas, 0, 0, w, h, 0, 0, w, h); D.restore();
        bake('panefrost', [36, -528, 164, 250], (q) => { P.form(q, pane(), { fill: '#f2b45c50', grain: 0, layers: [{ edge: [0, -26], blur: 12, color: '#9fd0e4', a: 0.8, spray: 0.7 }, { edge: [16, 0], blur: 8, color: '#9fd0e4', a: 0.7, spray: 0.7 }, { edge: [-16, 0], blur: 8, color: '#9fd0e4', a: 0.7, spray: 0.7 }, { paint: (e) => { for (let i = 0; i < 9; i++) fern(e, 'door' + i, i % 2 ? 48 : LW - 48, -292 - i * 9, i % 2 ? -0.9 : Math.PI + 0.9, 50 + 8 * (i % 4), i % 2 ? -1.4 : 1.4, '#dff2f9', 0.7); }, a: 0.6 }] }); }, 1.15).draw(D);
        o.touch?.(D); D.fillStyle = NIGHT.pit; D.fill(P.shape(poly([LW / 2 - 4, -530], [LW / 2 + 4, -530], [LW / 2 + 3, -280], [LW / 2 - 5, -280]))); D.restore();
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha *= k; g.imageSmoothingQuality = 'high';
        const at = (x) => cam.X((x - T.e) / T.a), x1 = T.a * cam.p(X0 + (b[0] + b[2]) / U, 0)[0] + T.e;
        for (let x = Math.floor(T.a * cam.p(X0 + b[0] / U, 0)[0] + T.e); x <= x1; x++) { const X = at(x + 0.5), l = ((X - X0) * U - b[0]) * r, c = (at(x + 1) - at(x)) * U * r, m = cam.p(X, 0), n = cam.near(X, 0) / U; if (l < 0 || l > w) continue; g.drawImage(D.canvas, Math.max(0, l - c / 2), 0, c, h, x, T.d * (m[1] + b[1] * n) + T.f, 1, T.d * n * h / r); }
        g.restore();
    }
    Object.assign(root.Carriage, { CAM, ROW, windows, side, door, doorway, behindDoor });

    // ·· what is round it: the wood behind, the engine on its bend, the snow ·····························
    // the engine goes off on a bend, into its own light: drawn for D3, moved for B4
    const BEND = { D3: [1301, 465, 0.8, 1], B4: [1398, 428, 0.68, 1.14] }, onBend = (id, x, y) => { const [X, Y, a, b] = BEND[id]; return [X + (x - 1301) * a, Y + (y - 465) * b]; };
    const HEAD = { D3: onBend('D3', 1572, 372), B4: onBend('B4', 1572, 372) }, STACK = { D3: onBend('D3', 1500, 146), B4: onBend('B4', 1500, 146) };
    const row3 = (g, key, x0, x1, y, l, n) => { const r = Motion.rng('i3' + key); for (let i = 0; i < n; i++) { const L = l * (0.35 + 0.8 * r()); icicle(g, key + i, lerp(x0, x1, (i + r() * 0.7) / n), y, 4 + 2 * r(), L, NIGHT); } };
    function engine(g, id) {
        const [X, Y, a, b] = BEND[id]; g.save(); g.translate(X, Y); g.scale(a, b); g.translate(-1301, -465);
        const f = (pts, fill, o = {}) => P.form(g, pts, { fill, grain: 0.16, dot: 0.7, layers: [{ edge: [-6, -3], blur: 4, color: '#3f86ae', a: o.core ?? 0.5, spray: 0.3 }, { edge: [7, 0], blur: 6, color: '#c9b684', a: o.warm ?? 0.35, spray: 0.4 }, ...(o.more ?? []), { edge: [-1.2, -1], blur: 0.35, color: '#86c8e6', a: 0.6 }, { edge: [1.4, 0], blur: 0.5, color: '#ffe2a8', a: o.rimW ?? 0.6 }] });
        const s = (pts) => snow(g, pts, { ...NIGHT, snow: '#4a97c2', snowTop: '#9fd2e6' }, { k: 0.8 });
        // the bellows between the two
        f(poly([1296, 280], [1332, 284], [1332, 640], [1296, 660]), '#0f2c41', { warm: 0, rimW: 0, more: [{ paint: (c) => { for (const x of [1306, 1315, 1324]) P.line(c, [[x, 282], [x + 1, 450], [x, 640]], 2, '#071522', 0.8, 0.5, 0.9); } }] });
        // boiler, dome, chimney
        f([[1420, 330, 1], [1470, 326], [1530, 338], [1558, 366], [1566, 420], [1560, 486], [1536, 530], [1420, 560, 1]], '#1c4d6c', { more: [{ mass: [[1410, 450], [1500, 440], [1570, 430], [1560, 560], [1410, 580]], blur: 14, color: '#0f2f47', a: 0.8, spray: 0.3 }, { paint: (c) => { for (const x of [1454, 1492, 1526]) P.line(c, [[x, 326], [x + 9, 420], [x, 540]], 3, '#a9793f', 0.7, 0.5, 0.8); } }] });
        f([[1440, 334, 1], [1441, 304], [1450, 290], [1464, 286], [1476, 296], [1480, 334, 1]], '#1a4663'); s([[1438, 306], [1444, 288], [1462, 278], [1478, 290], [1482, 308], [1470, 304], [1458, 310], [1448, 303]]);
        f([[1490, 340, 1], [1494, 262], [1486, 214], [1466, 174], [1462, 156, 1], [1538, 158, 1], [1534, 176], [1516, 214], [1510, 262], [1518, 342, 1]], '#174059', { more: [{ mass: poly([1480, 300], [1524, 302], [1524, 310], [1480, 308]), color: '#b98548' }] });
        f([[1456, 150, 1], [1498, 144], [1544, 152, 1], [1540, 168, 1], [1498, 172], [1460, 166, 1]], '#1d4c68');
        s([[1452, 154], [1454, 138], [1470, 128], [1488, 134], [1500, 130], [1524, 132], [1546, 142], [1548, 156], [1534, 153], [1520, 160], [1504, 152], [1486, 158], [1470, 152]]); row3(g, 'st', 1462, 1538, 169, 15, 9);
        s([[1418, 334], [1420, 322], [1450, 318], [1490, 326], [1530, 332], [1560, 356], [1562, 372], [1546, 360], [1530, 366], [1512, 350], [1490, 354], [1466, 342], [1444, 346]]);
        // the cab with fire in it, its roof like a hat
        f(poly([1326, 240], [1424, 250], [1424, 580], [1326, 610]), '#143a53', { warm: 0.5 });
        P.form(g, [[1350, 420, 1], [1350, 320], [1358, 298], [1378, 290], [1398, 298], [1405, 322], [1405, 414, 1]], { fill: '#d9803a', grain: 0.2, layers: [{ grad: [0, 290, 0, 420, [[0, '#5a2a18'], [0.4, '#d9803400'], [1, '#ffd58a']]], a: 0.9 }, { edge: [-1.4, 1.4], blur: 0.5, color: '#ffe0a0', a: 0.6 }] });
        s([[1346, 422], [1352, 414], [1380, 412], [1404, 408], [1410, 416], [1384, 421], [1362, 427]]);
        f([[1310, 252, 1], [1322, 226], [1370, 210], [1420, 222], [1440, 256, 1], [1376, 244]], '#0f3046');
        s([[1306, 246], [1312, 216], [1340, 194], [1378, 188], [1420, 204], [1444, 240], [1446, 254], [1426, 244], [1410, 250], [1390, 234], [1364, 238], [1342, 232], [1326, 246]]); row3(g, 'cab', 1318, 1436, 250, 24, 11);
        g.restore();
    }

    function back(g, id) { bake('back' + id, PL, (c) => {
        const cam = CAM[id], hy = cam.HY, [hx, hh] = HEAD[id], D = id === 'D3', T = Wood.parts.trunk;
        P.form(c, poly([-100, -70], [1700, -70], [1700, 970], [-100, 970]), { fill: '#1b5282', grain: 0.14, dot: 0.8, layers: [
            { grad: [0, -20, 0, hy + 150, [[0, '#123e69'], [0.45, '#1c5686'], [1, '#2f7aaa']]] },
            { mass: [[hx - 60, 700], [hx - 90, 300], [hx - 30, 40], [hx + 60, -80], [1760, -80], [1760, 700]], blur: 70, color: '#57a6c8', a: 0.85, spray: 0.1 },
            { mass: [[-120, -90], [900, -90], [760, 60], [400, 160], [-120, 300]], blur: 80, color: '#0d2f56', a: 0.7 }] });
        const far = D ? [[30, 26], [96, 10], [210, 34], [338, 12], [420, 44], [560, 14], [640, 30], [790, 10], [860, 38], [1010, 18], [1110, 40], [1236, 12], [1352, 18], [1408, 34], [1466, 10], [1590, 22], [1640, 30]] : [[640, 40], [760, 14], [900, 34], [1040, 12], [1170, 44], [1320, 16], [1420, 24], [1496, 12], [1560, 36], [1630, 14]];
        far.forEach(([x, w], i) => { const q = clamp(Math.abs(x - hx) / 700); T(c, 'cf' + id + i, { x, w, y: hy + 60, lean: ((i * 37) % 11 - 5) * 5, bend: ((i * 23) % 9 - 4) * 2.4, col: P.mix('#3f8cb6', '#17497a', 0.15 + 0.85 * q), fade: ['#3f8fbb', 0.5, 0.7], grain: 0.14, taper: 0.86, side: 1, lit: w > 20 ? '#69b3d2' : null, litA: 0.5, litW: 0.12, barkA: 0 }); });
        for (const [x, h, w] of D ? [[1448, 120, 40], [1600, 160, 50], [1540, 90, 32]] : [[1520, 170, 52], [1610, 230, 70]]) P.form(c, [[x, hy + 60 - h, 1], [x + w * 0.12, hy + 60 - h * 0.6], [x + w * 0.5, hy + 64, 1], [x - w * 0.5, hy + 64, 1], [x - w * 0.14, hy + 60 - h * 0.55]], { fill: '#3584b0', grain: 0.15, layers: [{ grad: [0, hy + 60 - h, 0, hy + 66, [[0, '#2f7cab00'], [1, '#5aa8cc']]] }] });
        const mid = D ? [[150, 40, 18], [512, 58, -16], [948, 46, 12], [1180, 30, -14], [1518, 44, 20]] : [[820, 64, -18], [1246, 50, 14], [1480, 40, 20]];
        mid.forEach(([x, w, l], i) => { const q = clamp(Math.abs(x - hx) / 700); T(c, 'cm' + id + i, { x, w, y: hy + 90, lean: l, bend: -l * 0.4, col: P.mix('#2a6c98', '#123c62', 0.2 + 0.8 * q), fade: ['#3684b2', 0.4, 0.7], side: 1, lit: '#7fc0da', litA: 0.6, litW: 0.1, frost: ['#4b9ac4', 100, 0.07], fk: 0.55, bark: '#123a5c' }); });
        // snow beyond the line
        P.form(c, [[1100, hy + 60, 1], [1300, hy + 52], [1450, hy + 62], [1560, hy + 54], [1700, hy + 60, 1], [1700, 800, 1], [1100, 800, 1]], { fill: '#3a8ab6', grain: 0.3, layers: [{ edge: [0, -12], blur: 6, color: '#8fcbe0', a: 0.6, spray: 0.7 }, { mass: [[hx - 160, hy + 50], [hx + 200, hy + 40], [hx + 200, hy + 160], [hx - 120, hy + 170]], blur: 30, color: '#f0d899', a: 0.5, spray: 0.4 }] });
        // the light of its headlight goes away from us
        c.save(); c.globalCompositeOperation = 'screen';
        P.form(c, poly([hx - 10, hh - 14], [1800, hh - 210], [1800, hh + 170], [hx - 10, hh + 18]), { fill: '#00000000', grain: 0, box: [hx - 40, hh - 230, 1700, hh + 200], layers: [{ grad: [hx, hh, 1800, hh, [[0, '#ffe2a0'], [0.4, '#9fb99f88'], [1, '#3f86ac00']]], a: 0.7 }], soft: 14 });
        c.restore();
        engine(c, id);
        P.glow(c, hx, hh, 330, '#d9c48c', 0.6); P.glow(c, hx, hh, 130, '#ffe6ae', 0.7); P.glow(c, hx + 4, hh, 120, '#ffd992', 0.55, 1, 'source-over'); P.glow(c, hx + 6, hh, 52, '#fff3cf', 0.9, 1, 'source-over');
    }).draw(g); }

    // ·· the snow. Two pieces: the drift the wind has heaped against the door, which is dug away, and the
    // near ground, still, where people kneel and stand. Both exist by night and by lamplight. ···············
    const SNOW = { n: { hi: '#aadbea', lit: '#5fabcc', base: '#3180ae', low: '#266f9f', shade: '#1d5c8c', deep: '#154672', rim: '#cdeef8', gold: '#f2c078' }, l: { hi: '#ffe4ae', lit: '#fbc07a', base: '#e3a263', low: '#cf8f5a', shade: '#9a6a5a', deep: '#3d3f63', rim: '#fff6dc', gold: '#ffe3ac' } };
    // dug: 0 as the storm has left it … 1 all that this shot takes away
    // (in B4 1 is what one person can do with her hands: a hole at the left half of the door)
    const soft = (K, X) => { if (X <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (X < K[i][0]) return lerp(K[i - 1][1], K[i][1], ease((X - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; };
    // the wind comes from the right: a long back, a crest over the door, a short steep fall to the left
    const HEAP = [[-5.5, 0.3], [-4.5, 0.36], [-3.7, 0.52], [-3.05, 0.34], [-2.3, 0.2], [-1.6, 0.34], [-1.05, 0.74], [-0.62, 1.1], [-0.2, 1.25], [0.12, 1.24], [0.6, 1.08], [1.1, 0.9], [1.7, 0.7], [2.3, 0.5], [3, 0.36], [6, 0.3]];
    const DONE = [[-5.5, 0.1], [-4.7, 0.1], [-4.1, -0.06], [-3.4, -0.3], [-2.6, -0.44], [-1.8, -0.5], [-1, -0.6], [0, -0.66], [0.66, -0.62], [0.95, -0.2], [1.2, 0.44], [1.6, 0.66], [2.2, 0.5], [3, 0.36], [6, 0.3]];
    // where each of the six digs: metres along the train, metres out from it (nobody before the door)
    const SPOTS = [[-3.14, 0.92], [-2.52, 0.7], [-1.88, 1.12], [-1.27, 0.78], [-0.7, 1.16], [0.78, 0.86]];
    const hill = (x, m, w) => Math.exp(-(((x - m) / w) ** 2));
    const chip = (X) => 0.5 * Math.sin(X * 31) + 0.35 * Math.sin(X * 53 + 1) + 0.3 * Math.sin(X * 17 + 2);      // where a shovel or a hand has broken it
    // scar 1 (B4): the slab has gone from the right of the hole and left its bed, lower, up to a step in the crest
    function crest(id, X, dug, scar = 0) {
        const h = soft(HEAP, X) - 0.17 * scar * seg(X, -0.02, 0.1) * (1 - seg(X, 1.03, 1.08)), lump = 0.016 * Math.sin(X * 6.1 + 1) + 0.008 * Math.sin(X * 15);
        if (id === 'B4') { const q = clamp(1 - Math.abs((X + 0.3) / (0.42 + 0.03 * Math.sin(X * 40))) ** 2.4), d = ease(seg(dug, 0.34, 1)); return h + lump - d * (0.74 * ease(q) + 0.018 * chip(X) * (q > 0 ? q ** 0.6 : 0) + 0.1 * hill(X, 0.2, 0.17)); }
        const mid = Math.sin(Math.PI * clamp(dug)); let lead = 0; for (const [m] of SPOTS) lead = Math.max(lead, hill(X, m, 0.3));
        return lerp(h, soft(DONE, X), ease(clamp(dug * 1.06 - 0.03 + (lead - 0.45) * 0.17 * mid + 0.03 * Math.sin(X * 3.7) * mid))) + lump + 0.016 * chip(X) * mid * (X < 1.1 ? 1 : 0);
    }
    const crestAt = (id, X, dug, Z = 0) => CAM[id].p(X, crest(id, X, dug), Z);
    // the hollow that hands make in the face of the drift (B4), from its right shoulder round below to the left one, then the top
    const mouthAt = (dug) => { const r = 0.2 + 0.8 * clamp(dug); return [[0.40, 0.12], [0.39, -0.02], [0.29, -0.16], [0.23, -0.18], [0.1, -0.31], [-0.06, -0.33], [-0.24, -0.27], [-0.33, -0.15], [-0.42, -0.1], [-0.43, 0.08], [-0.36, 0.2], [-0.2, 0.27], [0.04, 0.3], [0.27, 0.25]].map(([X, H], i) => [...CAM.B4.p(-0.31 + X * r, 0.42 + 0.05 * dug + H * r, 0.34), i % 4 === 3 ? 1 : 0]); };
    function drift1(g, id, dug, N, box, scar = 0) {
        const cam = CAM[id], D = id === 'D3', top = [], k = cam.s(0) / 300, q = cam.p, dig = D ? Math.sin(Math.PI * clamp(dug)) : 0;
        for (let X = cam.X(-100); X < 2.05; X += X > -0.86 && X < 0.24 && !D ? 0.055 : D ? 0.09 : 0.13) { const cutHere = D ? false : dug > 0.04 && X > -0.8 && X < 0.12; top.push([...q(X, crest(id, X, dug, scar)), cutHere && 0]); }
        const e = top[top.length - 1]; top.push([e[0] + 60, lerp(e[1], cam.HY + 90, 0.5)], [1700, cam.HY + 96, 1]);
        const at = (X, d, Z = 0.2 + 0.8 * d) => q(X, lerp(crest(id, X, D ? dug : 0), cam.ground, d), Z), keep = D ? 1 - 0.8 * ease(clamp(dug * 1.2)) : 1, cL = crest('B4', -0.3, dug);
        // the light of the windows lies along the top of it
        const gold = []; for (const [X] of ROW) { const y = crest(id, X, dug); if (y > 0.98 || y < -0.35) continue; const U5 = [-0.5, -0.36, -0.18, 0, 0.18, 0.34, 0.46]; gold.push([...U5.map((d) => q(X + d, crest(id, X + d, dug) + 0.04, 0)), ...U5.slice().reverse().map((d, i) => q(X + d - 0.05, crest(id, X + d, dug) - [0.03, 0.09, 0.13, 0.16, 0.15, 0.1, 0.03][i], 0.2))]); }
        const M = !D && dug > 0.03 && { mouth: mouthAt(dug), open: seg(dug, 0.5, 0.85) };
        const inCut = top.filter((p) => p[0] > q(-0.66, 0)[0] && p[0] < q(0.06, 0)[0]);
        P.form(g, [[-100, top[0][1], 1], ...top, [1700, 970, 1], [-100, 970, 1]], { fill: N.base, grain: 0.22, dot: 0.85, box, layers: [
            { grad: [0, cam.HY - 60 * k, 0, cam.HY + 400 * k, [[0, N.lit], [0.3, N.base], [1, N.low]]], a: 0.9 },
            // a dune: the ridge comes down from the crest in an S, its left side is in the shade
            { mass: [[at(-0.5, 0.02, 0.05), at(-0.42, 0.2), at(-0.12, 0.42), at(0.0, 0.62), at(-0.3, 0.86), at(-0.9, 1.1), at(-2.2, 1.1), at(-1.9, 0.5), at(-1.3, 0.16, 0.05), at(-0.9, 0.05, 0.05)]], blur: 10 * k, color: N.shade, a: 0.72 * keep, spray: 0.6, dot: 1.15 },
            { mass: [[at(-0.36, 0.1), at(-0.02, 0.36), at(0.14, 0.6), at(-0.1, 0.82), at(0.5, 0.74), at(0.92, 0.4), at(0.6, 0.12), at(0.1, 0.05)]], blur: 16 * k, color: N.lit, a: 0.75 * keep, spray: 0.65, dot: 1.15 },
            { mass: [[at(1.0, 0.3), at(1.5, 0.26), at(1.9, 0.5), at(1.8, 1.05), at(0.7, 1.1), at(0.98, 0.7)], [at(-4.6, 0.3), at(-3.9, 0.16), at(-3.3, 0.3), at(-2.9, 0.7), at(-3.6, 1.1), at(-4.9, 1.1)]], blur: 14 * k, color: N.shade, a: 0.6, spray: 0.6, dot: 1.15 },
            // combed by the wind
            { paint: (c) => { for (const [X, d, l, w] of [[0.6, 0.26, 0.9, 9], [0.9, 0.44, 1.0, 8], [0.36, 0.56, 0.7, 7], [1.5, 0.36, 0.7, 8], [-1.5, 0.52, 0.7, 7], [-2.6, 0.5, 0.9, 8], [-3.4, 0.6, 0.7, 7]]) P.line(c, [at(X + l * 0.5, d - 0.05), at(X + l * 0.1, d + 0.02), at(X - l * 0.5, d + 0.12)], w * k * 1.6, N.lit, X < 0.7 ? 0.56 * keep : 0.56, 0.35, 0.02); }, blur: 2.4, spray: 0.7, dot: 1.1 },
            { mass: gold, blur: 7 * k, color: N.gold, a: 0.72, spray: 0.7, dot: 1.1 },
            // cut faces: snow that has been opened is in shadow, under a broken edge
            D && dig > 0.1 && { mass: [[...top.filter((p) => p[0] < q(1.02, 0)[0]), ...top.filter((p) => p[0] < q(1.02, 0)[0]).reverse().map((p, i) => [p[0] + 5 * Math.sin(i * 2.1), p[1] + (30 + 13 * Math.sin(i * 1.3) + 8 * Math.sin(i * 2.9)) * dig, 1])]], blur: 3, color: N.shade, a: 0.8, spray: 0.4 },
            M && { mass: M.mouth, blur: 1.6, color: N.deep, a: 0.96, spray: 0.3 },
            M && M.open > 0 && { mass: [...inCut.slice(0, -1).map((p) => [p[0], p[1] - 4]), [M.mouth[0][0] - 26, M.mouth[0][1] - 40], [M.mouth[1][0] - 12, M.mouth[1][1] - 6], [M.mouth[4][0], M.mouth[4][1] - 20], [M.mouth[8][0] + 14, M.mouth[8][1]]], blur: 6, color: N.deep, a: 0.95 * M.open, spray: 0.35 },
            // its left wall looks at the lamp; the back of it is a lighter hollow
            M && { mass: [M.mouth[10], [M.mouth[11][0] - 14 * dug, M.mouth[11][1] + 10], [M.mouth[8][0] + 60 * dug, M.mouth[8][1] - 8 * dug], [M.mouth[7][0] + 34 * dug, M.mouth[7][1] + 2], M.mouth[7], M.mouth[8], M.mouth[9]], blur: 7, color: N.shade, a: 0.9, spray: 0.45 },
            // the loose snow that has rolled out of it, and the broken lip
            M && { mass: [M.mouth[1], M.mouth[4], M.mouth[6], M.mouth[8], ...[[-0.86, 0.12], [-0.8, -0.1], [-0.4, -0.2], [0.02, -0.12], [0.2, 0.1]].map(([X, H]) => q(X, H + 0.02, 0.5))].map((p) => [p[0], p[1] + 3]), blur: 8, color: N.lit, a: 0.75 * clamp(dug * 2), spray: 0.75, dot: 1.2 },
            M && { paint: (c) => { const m = M.mouth; for (const [i, j, w] of [[1, 4, 6], [4, 8, 9], [8, 10, 6]]) P.line(c, m.slice(i, j + 1).map(([x, y]) => [x, y + 3]), w * (0.6 + 0.5 * dug), N.hi, 0.95, 0.5, 0.02); }, blur: 1.8, a: 0.85, spray: 0.7, dot: 1.1 },
            { edge: [0, -13 * k], blur: 6 * k, color: N.hi, a: 0.55, spray: 0.8, dot: 1.15 }, { edge: [0, -2.6], blur: 0.8, color: N.rim, a: 0.75 },
            // the bed of the slab: smooth, in the shade, under the broken wall it has left above it
            scar && { mass: [...CRACK, [1150, 470], [1010, 480], [1000, 640]], blur: 5, color: N.shade, a: 0.62, spray: 0.4 },
            scar && { mass: [...CRACK.slice(2), ...CRACK.slice(2).reverse().map(([x, y], i) => [x - 9 - 5 * Math.sin(i * 2.3), y - 15 - 6 * Math.sin(i * 1.7), 1])], blur: 1.4, color: N.deep, a: 0.8, spray: 0.3 },
            scar && { paint: (c) => P.line(c, CRACK.slice(2).map(([x, y]) => [x + 2, y + 2]), 3.4, N.rim, 0.9, 0.6, 0.2), blur: 0.7, spray: 0.3 },
        ] });
    }
    // ·· THE SLAB (B4): what stands to the right of the hole breaks off along CRACK and goes down into it ·······
    // It is a sheet of two coordinates: a 0 at the hole … 1 at the crack, b 0 on the crest … 1 along the bottom. A point of it goes from
    // slabFrom to slabTo in a time of its own: the front first, the rest pulled after it. d: drawings since it let go (0 cracked, still there; 10 still)
    const CRACK = [[1012, 641, 1], [1060, 645], [1106, 612, 1], [1158, 603], [1200, 566, 1], [1238, 560], [1251, 514, 1], [1288, 492], [1299, 448, 1]];
    const along = (L, u) => { const v = clamp(u) * (L.length - 1), i = Math.min(L.length - 2, Math.floor(v)); return [lerp(L[i][0], L[i + 1][0], v - i), lerp(L[i][1], L[i + 1][1], v - i)]; };
    const RIDGE = [[1034, 371], [1062, 383], [1100, 392], [1144, 400], [1190, 412], [1240, 429], [1299, 448]], MOUTH = [[0, 0], [-22, -14], [-6, 0], [6, 0], [0, 0]];
    const TOP = [[786, 414], [850, 417], [925, 413], [1000, 416], [1072, 428], [1138, 446], [1196, 470]], TOE = [[806, 748], [880, 779], [965, 780], [1036, 762], [1066, 716], [1096, 664], [1136, 612], [1176, 560], [1200, 486]], NOSE = [[0, 0], [-24, 0], [-14, 0], [-34, 0], [0, 0]];
    const sheet = (T, B, N) => (a, b) => { const p = along(T, a), q = along(B, a), n = along(N, b), k = (1 - a) ** 3; return [lerp(p[0], q[0], b) + n[0] * k, lerp(p[1], q[1], b) + n[1] * k]; };
    const slabFrom = sheet(RIDGE, CRACK, MOUTH), slabTo = sheet(TOP, TOE, NOSE), GO = [0, 0.05, 0.19, 0.42, 0.67, 0.85, 0.945, 0.985, 1];
    const gone = (d, a, b) => { const v = clamp(d - 1.9 * a + 0.5 * (b - 0.5) * (1 - a), 0, 8), i = Math.min(7, Math.floor(v)); return lerp(GO[i], GO[i + 1], v - i); };
    const slabAt = (d, a, b) => { const p = slabFrom(a, b), q = slabTo(a, b), k = gone(d, a, b); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k ** 1.15) - 16 * Math.sin(Math.PI * k) * (1 - b)]; };
    const hull = (L) => { const S = [...L].sort((p, q) => p[0] - q[0] || p[1] - q[1]), half = (Q) => { const H = []; for (const p of Q) { while (H.length > 1) { const [a, b] = H.slice(-2); if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) > 0) break; H.pop(); } H.push(p); } return H.slice(0, -1); }; return [...half(S), ...half(S.reverse())]; };
    // the plates it breaks into: their corners in (a, b)
    const PLATES = (() => {
        const r = Motion.rng('plates7'), A = [0, 0.15, 0.43, 0.6, 1], Bb = [0, 0.3, 0.72, 1], j = A.map((a, i) => Bb.map((b, k) => [a + (i && i < 4 ? 0.2 * (r() - 0.5) : 0), b + (k && k < 3 ? 0.34 * (r() - 0.5) : 0)])), L = [];
        for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) {
            if (i === 3 && k === 2) continue; const q = [j[i][k], j[i + 1][k], j[i + 1][k + 1], j[i][k + 1]], mid = (u, v, e) => [(u[0] + v[0]) / 2 + 0.07 * e, (u[1] + v[1]) / 2 + 0.12 * e], c = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2], small = r() < 0.4;
            const pts = [q[0], mid(q[0], q[1], k ? r() - 0.5 : 0), q[1], mid(q[1], q[2], r() - 0.5), q[2], mid(q[2], q[3], k < 2 ? r() - 0.5 : 0), q[3], mid(q[3], q[0], i ? r() - 0.5 : 0)];
            L.push({ pts, c, turn: (r() - 0.6) * 1.8, s: small ? 0.34 + 0.14 * r() : 0.6 + 0.26 * r(), worn: pts.map((_, n) => (n % 2 ? 0.1 : 0.55) * r() + 0.04) });
        }
        return L.sort((p, q) => q.c[0] - p.c[0]);
    })();
    // one drawing of it in one light; skin: the drift as it was, whose surface the plates carry with them
    function slab1(g, d, N, skin) {
        const E = 14, r = Motion.rng('slabrim'), J = Array.from({ length: 60 }, () => r() - 0.5), k0 = clamp(d / 4), jag = (p, i, s = 1) => [p[0] + 15 * s * k0 * J[i], p[1] + 20 * s * k0 * J[i + 30]];
        const top = Array.from({ length: E }, (_, i) => jag(slabAt(d, i / (E - 1), 0), i, i === E - 1 ? 0 : 0.7)), low = Array.from({ length: E }, (_, i) => jag(slabAt(d, 1 - i / (E - 1), 1), i + 14, i ? 1 : 0)), nose = [0.88, 0.75, 0.62, 0.5, 0.38, 0.25, 0.12].map((b, i) => jag(slabAt(d, 0, b), (i * 5) % 29, 2));
        const [tx, ty] = slabAt(d, 0.3, 0), [bx, by] = slabAt(d, 0.2, 1);
        P.form(g, [...top.map((p, i) => [...p, i === 0 ? 1 : 0]), ...low, ...nose], { fill: N.base, grain: 0.24, dot: 0.85, layers: [
            { grad: [tx, ty, bx, by, [[0, N.lit], [0.5, N.base], [1, N.base]]], a: 0.9 },
            d < 3 && { paint: (c) => skin.draw(c), a: 1 - clamp(d / 3) },
            // it runs: long marks the way it goes
            { paint: (c) => { for (let i = 0; i < 13; i++) { const a = 0.03 + 0.06 * i + 0.03 * J[i], b = 0.12 + 0.5 * (J[i + 20] + 0.5), l = 0.22 + 0.3 * (J[i + 40] + 0.5); P.line(c, [slabAt(d, a + 0.05, b), slabAt(d, a, b + l * 0.5), slabAt(d, a - 0.02, b + l)], 13 + 16 * (J[i + 5] + 0.5), i % 3 ? N.shade : N.hi, i % 3 ? 0.5 * k0 : 0.75 * k0, 0.35, 0.02); } }, blur: 4, spray: 0.65, dot: 1.1 },
            { edge: [6, 20], blur: 11, color: N.shade, a: 0.95 * k0, spray: 0.6, dot: 1.1 }, { edge: [2, 6], blur: 3, color: N.deep, a: 0.55 * k0, spray: 0.5 }, { edge: [-5, -12], blur: 5, color: N.hi, a: 0.85 * k0, spray: 0.75, dot: 1.1 }, { edge: [-0.8, -2.4], blur: 0.8, color: N.rim, a: 0.85 },
        ] });
        for (const q of PLATES) {
            const [x0, y0] = slabFrom(...q.c), [x, y] = slabAt(d, ...q.c), k = gone(d, ...q.c), a = q.turn * k, s = lerp(1, q.s, k ** 0.7), C = Math.cos(a) * s, S = Math.sin(a) * s, sink = 7 * k;
            const L = hull(q.pts.map(([u, v], i) => { const [X, Y] = slabFrom(u, v), dx = X - x0, dy = Y - y0; const w = 1 - q.worn[i] * clamp(k * 1.6); return [x + (dx * C - dy * S) * w, y + sink + (dx * S + dy * C) * w, i % 2 || k > 0.6 ? 0 : 1]; })), th = 5 + 11 * clamp(k * 3);
            if (d < 0.5) continue;
            // its broken side, then its face
            P.form(g, L.map(([X, Y, c]) => [X + 0.35 * th, Y + th, c]), { fill: N.shade, grain: 0.25, dot: 0.7, layers: [{ edge: [3, 8], blur: 4, color: N.deep, a: 0.8, spray: 0.4 }] });
            P.form(g, L, { fill: N.base, grain: 0.22, dot: 0.8, layers: [{ paint: (c) => { c.save(); c.translate(x, y + sink); c.rotate(a); c.scale(s, s); c.translate(-x0, -y0); skin.draw(c); c.restore(); } }, { mass: L.map(([X, Y]) => [lerp(X, x, 0.25) - 6, lerp(Y, y, 0.3) - 8]), blur: 12, color: N.lit, a: 0.55 * clamp(k * 3), spray: 0.6, dot: 1.1 }, { edge: [3, 6], blur: 4, color: N.shade, a: 0.6, spray: 0.5 }, { edge: [-2.5, -5], blur: 2.6, color: N.hi, a: 0.85, spray: 0.6, dot: 0.9 }, { edge: [-0.6, -1.6], blur: 0.5, color: N.rim, a: 0.85 }] });
        }
    }
    const FOOT = { hi: '#ffd8a4', lit: '#ffbd7c', base: '#ffa45c', low: '#f59554', shade: '#ba7458', deep: '#4f5f85', rim: '#ffeccb', gold: '#ffd0a0' };
    const APRON = {
        B4: [[-100, 742, 1], [90, 734], [300, 752], [520, 786], [700, 800], [880, 802], [1060, 786], [1260, 744], [1430, 706], [1570, 690], [1700, 688, 1]],
        D3: [[-100, 792, 1], [80, 800], [300, 796], [520, 806], [760, 816], [930, 822], [1080, 820], [1190, 796], [1330, 752], [1460, 722], [1600, 712], [1700, 712, 1]],
    };
    const apronAt = (id, x) => { const A = APRON[id]; for (let i = 1; i < A.length; i++) if (x < A[i][0]) return lerp(A[i - 1][1], A[i][1], ease((x - A[i - 1][0]) / (A[i][0] - A[i - 1][0]))); return A[A.length - 1][1]; };
    function near1(g, id, N) {
        const D = id === 'D3', A = APRON[id];
        const sweep = D ? [[[-120, 872], [120, 836], [380, 842], [560, 868], [420, 884], [160, 884], [-120, 950]], [[1120, 850], [1290, 800], [1460, 780], [1700, 772], [1700, 850], [1420, 850], [1240, 880]], [[560, 900], [820, 872], [1040, 880], [1180, 920], [900, 970], [560, 970]]]
            : [[[120, 820], [330, 806], [560, 838], [700, 866], [480, 872], [260, 862], [100, 884]], [[1020, 850], [1240, 806], [1440, 770], [1700, 754], [1700, 830], [1420, 838], [1200, 872]], [[420, 916], [700, 890], [980, 894], [1180, 930], [900, 980], [420, 980]]];
        const light = D ? [[[180, 818], [420, 812], [700, 828], [860, 850], [640, 854], [360, 836]], [[1210, 806], [1360, 766], [1560, 740], [1480, 768], [1300, 800]]] : [[[380, 782], [560, 800], [760, 820], [960, 822], [860, 848], [640, 846], [440, 812]], [[1200, 776], [1400, 730], [1600, 708], [1500, 742], [1300, 780]]];
        P.form(g, [...A, [1700, 970, 1], [-100, 970, 1]], { fill: N.base, grain: 0.22, dot: 0.85, layers: [
            { grad: [0, 700, 0, 930, [[0, N.base], [0.6, N.low], [1, N.shade]]] },
            { mass: light, blur: 16, color: N.lit, a: 0.8, spray: 0.7, dot: 1.2 },
            { mass: sweep, blur: 9, color: N.shade, a: 0.75, spray: 0.65, dot: 1.2 },
            { paint: (c) => { for (const [x, y, l] of D ? [[240, 862, 150], [980, 852, 130], [660, 884, 120], [1330, 824, 120]] : [[600, 872, 150], [1010, 838, 130], [330, 836, 120], [1330, 800, 130], [820, 900, 140]]) P.line(c, [[x, y], [x + l * 0.4, y - 6], [x + l, y + 3]], 8, N.lit, 0.9, 0.35, 0.02); }, blur: 2, a: 0.6, spray: 0.7, dot: 1.1 },
            { edge: [0, -11], blur: 5, color: N.hi, a: 0.5, spray: 0.8, dot: 1.15 }, { edge: [0, -2.2], blur: 0.7, color: N.rim, a: 0.6 },
        ] });
        if (N === SNOW.n) { Wood.parts.stubble(g, 'cs' + id, ...(D ? [[1240, 790, 6], [1420, 742], 10, 26] : [[1180, 772, 8], [1400, 722], 12, 30]), '#123c5e'); }
    }
    // a lump of snow: broken, not round
    const clodOf = (v, w) => bake('clod' + v + w, [-20, -20, 40, 40], (c) => {
        const N = SNOW[w ? 'l' : 'n'], r = Motion.rng('cld' + v), n = 9, a0 = r() * TAU, L = Array.from({ length: n }, (_, i) => { const a = a0 + i / n * TAU, q = 7.5 + 4.6 * r(); return [Math.cos(a) * q * 1.12, Math.sin(a) * q * 0.88]; });
        P.form(c, L, { fill: N.base, soft: 0.5, grain: 0.3, dot: 0.6, box: [-20, -20, 20, 20], layers: [{ edge: [2.4, 6], blur: 3.4, color: w ? '#8d6f78' : N.shade, a: 0.9, spray: 0.6, dot: 0.7 }, { edge: [-2.4, -4.4], blur: 2.6, color: N.hi, a: 0.95, spray: 0.6, dot: 0.7 }, { mass: P.ell(-1 + 3 * r(), 1.5, 3, 1.8), blur: 1, color: N.shade, a: 0.45, spray: 0.5, dot: 0.6 }] });
        c.fillStyle = N.hi; for (let i = 0; i < 9; i++) { const a = r() * TAU, q = 10 + 5 * r(); P.dot(c, Math.cos(a) * q, Math.sin(a) * q, 0.4 + 0.7 * r()); }
    }, 1.4);
    const seedOf = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
    function clod(g, x, y, s, seed, rot = 0, warm = 0) {
        const v = seedOf(seed) % 7; g.save(); g.translate(x, y); g.rotate(0.6 * Math.sin(rot)); g.scale(s / 9, s / 9); clodOf(v, false).draw(g); if (warm > 0.02) { g.globalAlpha *= Math.min(1, warm * 1.3); clodOf(v, true).draw(g); } g.restore();
    }
    // painted again only when it has changed (one drawing is kept for each camera and each light)
    const kept = {};
    function held(key, v, res, fn) { const s = kept[key] ??= { c: document.createElement('canvas') }, k = v + '@' + res; if (s.key !== k) { s.c.width = Math.ceil(PL[2] * res); s.c.height = Math.ceil(PL[3] * res); const c = s.c.getContext('2d'); c.scale(res, res); c.translate(-PL[0], -PL[1]); fn(c); s.key = k; } return { box: { x: PL[0], y: PL[1], w: PL[2], h: PL[3] }, draw: (g) => g.drawImage(s.c, PL[0], PL[1], PL[2], PL[3]) }; }
    const step = (dug) => Math.round(clamp(dug) * 60) / 60;
    // [x0, y0, x1, y1] of what digging changes; the rest is painted once
    const PART = { B4: [640, 280, 1180, 860], D3: [-140, 330, 1740, 860] };
    const driftOf = (id, dug, C) => {
        const res = (P.res ?? 1) * (C === 'l' ? 0.6 : 1), [x0, y0, x1, y1] = PART[id], w = 26, whole = bake('drift0' + id + C, PL, (c) => drift1(c, id, 0, SNOW[C]), C === 'l' ? 0.6 : 1), v = step(dug); if (!v) return whole;
        // on whole pixels: half a pixel of clip would leave a hairline
        const cut = (c, a) => { const m = c.getTransform(), X = Math.round(m.a * (x0 + a) + m.e), Y = Math.round(m.d * (y0 + a) + m.f), W = Math.round(m.a * (x1 - a) + m.e) - X, H = Math.round(m.d * (y1 - a) + m.f) - Y; c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(X, Y, W, H); c.setTransform(m); };
        return held('drift' + id + C, v, res, (c) => { whole.draw(c); c.save(); cut(c, w); c.clip(); c.clearRect(-200, -200, 2000, 1400); drift1(c, id, v, SNOW[C], [x0, y0, x1, y1]); c.restore(); });
    };
    const nearOf = (id, C) => bake('near' + id + C, PL, (c) => near1(c, id, C === 'l' ? FOOT : SNOW.n), C === 'l' ? 0.6 : 1);
    // each comes with the lamps that light it: [[x, y, radius, strength], …]
    // the drift once more over what is buried in it. spots: [[x, y, radius]]; lamps: the same as the drift's
    function bury(g, id, dug, spots, lamps = []) {
        reveal(g, driftOf(id, dug, 'n'), spots); const lit = spots.map(([x, y, r]) => [x, y, r, Math.max(0, ...lamps.map(([a, b, R]) => clamp((0.84 - Math.hypot(a - x, b - y) / R) / 0.34)))]).filter((q) => q[3] > 0.04);
        if (lit.length) reveal(g, driftOf(id, dug, 'l'), lit);
    }
    // under the slab, and the slab: one canvas each for each light
    const FULL = 0.97, LAST = 10, scarOf = (C) => { const res = (P.res ?? 1) * (C === 'l' ? 0.6 : 1), whole = bake('drift0B4' + C, PL, (c) => drift1(c, 'B4', 0, SNOW[C]), C === 'l' ? 0.6 : 1); return held('scar' + C, 1, res, (c) => { whole.draw(c); c.save(); const m = c.getTransform(), X = Math.round(680 * m.a + m.e), Y = Math.round(300 * m.d + m.f), W = Math.round(660 * m.a), H = Math.round(530 * m.d); c.setTransform(1, 0, 0, 1, 0, 0); c.beginPath(); c.rect(X, Y, W, H); c.setTransform(m); c.clip(); c.clearRect(-200, -200, 2000, 1400); drift1(c, 'B4', FULL, SNOW[C], [640, 280, 1380, 860], 1); c.restore(); }); };
    const slabOf = (d, C) => { const skin = driftOf('B4', FULL, C); return held('slab' + C, Math.min(LAST, d), (P.res ?? 1) * (C === 'l' ? 0.6 : 1), (c) => slab1(c, Math.min(LAST, d), SNOW[C], skin)); };
    const litBy = (spots, lamps) => spots.map(([x, y, r]) => [x, y, r, Math.max(0, ...lamps.map(([a, b, R]) => clamp((0.84 - Math.hypot(a - x, b - y) / R) / 0.34)))]).filter((q) => q[3] > 0.04);
    // the slab once more over what it has buried
    const unlit = (spots, lit) => spots.filter(([x, y]) => !lit.some((q) => q[0] === x && q[1] === y && q[3] > 0.9));      // where the lamp is full the night drawing would only leave a blue edge
    function bury2(g, d, spots, lamps = []) { const lit = litBy(spots, lamps), dark = unlit(spots, lit); if (dark.length) reveal(g, slabOf(d, 'n'), dark); if (lit.length) reveal(g, slabOf(d, 'l'), lit); }
    // before it goes: the crack runs down from the crest. k 0 … 1
    function crack(g, k) { if (k <= 0) return; const L = CRACK.slice().reverse(), n = 2 + Math.round((L.length - 2) * clamp(k)), Q = L.slice(0, n); g.save(); P.line(g, Q.map(([x, y]) => [x + 2, y + 4]), 5, '#cdeef8', 0.8, 0.7, 0.1); P.line(g, Q, 7.5, '#0f3558', 0.95, 0.8, 0.1); for (const [i, dx, dy] of [[2, -34, 8], [4, -26, -22], [6, -20, -30]]) if (i < n - 1) P.line(g, [Q[i], [Q[i][0] + dx * 0.5, Q[i][1] + dy * 0.7], [Q[i][0] + dx, Q[i][1] + dy]], 4, '#0f3558', 0.85, 0.9, 0.05); g.restore(); }
    // the lumps that run before it and come to rest about her knees and the lamp. tau: seconds since it let go
    function tumble(g, tau, lamps) {
        if (tau < 0) return; const r = Motion.rng('tumble'), n = 17, L = [];
        for (let i = 0; i < n; i++) {
            const a = 0.02 + 0.5 * r() ** 1.5, b = 0.1 + 0.85 * r(), t0 = 0.05 + 0.3 * r() + 0.16 * a, T = 0.34 + 0.34 * r(), size = 6 + 19 * r() ** 2.6, sp = 5 + 6 * r(), x1 = ((v) => (v > 890 && v < 972 ? v + (v < 931 ? -46 : 46) : v))(lerp(752, 1066, (i + 0.5 * r()) / n)), y1 = apronAt('B4', x1) - 26 + 34 * r(), u = clamp((tau - t0) / T), hopH = 26 + 20 * r(); if (tau < t0) continue;
            const [x0, y0] = slabAt(t0 * 12 + 1, a, b), k = 1 - (1 - u) ** 1.7, hop = Math.abs(Math.sin(Math.PI * 2.5 * u ** 0.8)) * (1 - u) * hopH; L.push([y1, lerp(x0, x1, k), lerp(y0, y1, lerp(u, u * u, 0.6)) - hop, size, 'tb' + i, sp * (k - 1) * T * 2 + i]);
        }
        for (const [, x, y, s, seed, rot] of L.sort((p, q) => p[0] - q[0])) { P.dot(g, x + 2, y + s * 0.62, s * 1.1, s * 0.28, 0, '#0b274755'); clod(g, x, y, s, seed, rot, warmAt(lamps, x, y)); }
    }
    // the near snow once more over the foot of what stands in it
    function sink(g, id, spots, lamps = []) { const lit = litBy(spots, lamps).map(([x, y, r, k]) => [x, y, r, k > 0.9 ? 1 : 0.8 * (1 - (1 - k) ** 0.4)]), dark = unlit(spots, lit); if (dark.length) reveal(g, nearOf(id, 'n'), dark); if (lit.length) reveal(g, nearOf(id, 'l'), lit); }
    function drift(g, dug = 0, id = 'B4', lamps, d) {
        if (d >= 0) { scarOf('n').draw(g); if (lamps?.length) reveal(g, scarOf('l'), lamps); } else { driftOf(id, dug, 'n').draw(g); if (lamps?.length) reveal(g, driftOf(id, dug, 'l'), lamps); }
        // what has come off and rolled: the more is dug the more of it lies about
        const D = id === 'D3', c = CAM[id], r = Motion.rng('clods' + id), m = D ? 44 : 20; for (let i = 0; i < m; i++) { const X = D ? lerp(-3.9, 0.9, r()) : lerp(-1.3, 0.1, r()), Z = 0.25 + 0.55 * r(), sz = (0.018 + 0.05 * r() ** 2.2) * c.s(X), a = 0.05 + 0.85 * r(), k = seg(dug, a, a + 0.05); if (!k) continue; const x = c.p(X, 0, Z)[0], y = (D ? apronAt(id, x) - 5 - 26 * (1 - Z) * r() : lerp(c.p(X, crest(id, X, 0) * 0.35 - 0.1, Z)[1], apronAt(id, x) - 4, 0.35 + 0.65 * Z)); clod(g, x, y, sz * k, 'k' + i, 0, warmAt(lamps, x, y)); }
        if (d >= 0) { slabOf(d, 'n').draw(g); if (lamps?.length) reveal(g, slabOf(d, 'l'), lamps); }
    }
    const warmAt = (lamps, x, y) => { let w = 0; for (const [a, b, r, k = 1] of lamps ?? []) w = Math.max(w, k * clamp(1.25 - Math.hypot(x - a, y - b) / (r * 0.8))); return Math.min(1, w); };
    function near(g, id, lamps) { nearOf(id, 'n').draw(g); if (lamps?.length) reveal(g, nearOf(id, 'l'), lamps); }

    // ·· the dark in front ··········································································
    function front(g, id) { bake('front' + id, PL, (c) => {
        const K = '#06121f', bark = (k, seed, x0, x1) => { const r = Motion.rng(seed); for (let i = 0; i < 60; i++) { const x = lerp(x0, x1, r()), y = r() * 860, l = 60 + r() * 200; P.line(k, [[x, y], [x + (r() - 0.5) * 10, y + l * 0.5], [x + (r() - 0.4) * 14, y + l]], 1.5 + 4 * r(), r() < 0.6 ? '#040c17' : '#123450', 0.7); } };
        const big = (pts, seed, x0, x1, s) => P.form(c, pts, { fill: K, grain: 0.2, layers: [{ paint: (k) => bark(k, seed, x0, x1), a: 0.8 }, { edge: [s * 17, 0], blur: 9, color: '#174368', a: 0.75, spray: 0.7, dot: 1.4 }, { edge: [s * 4, 0], blur: 2, color: '#5b9fc4', a: 0.6, spray: 0.6, dot: 1.4 },
            { paint: (k) => Wood.parts.frost(k, seed + 'f', x0 - 30, x1 + 30, 905, 250, '#1b4d78', 9000, { side: s, slant: -0.7 * s, k: 1.1, a: 0.7, long: 1.7, thin: 0.75 }) }] });
        const load = (pts) => P.form(c, pts, { fill: '#1d4d78', grain: 0.35, layers: [{ edge: [3, 7], blur: 5, color: '#0c2b47', a: 0.9, spray: 0.4 }, { edge: [4, -7], blur: 4, color: '#5aa3c9', a: 0.85, spray: 0.7, dot: 1.4 }] });
        const mound = (pts, grass) => { P.form(c, pts, { fill: '#0f3151', grain: 0.36, layers: [{ edge: [-6, -18], blur: 10, color: '#2f77a5', a: 0.8, spray: 0.7, dot: 1.4 }, { grad: [0, 850, 0, 910, [[0, '#0a203800'], [1, '#081a2e']]] }] }); grass(); };
        const { fringe, stubble } = Wood.parts;
        if (id === 'B4') {
            big([[-100, -70, 1], [118, -70, 1], [106, 120], [118, 330], [98, 560], [116, 740], [150, 860], [190, 970, 1], [-100, 970, 1]], 'cb1', -80, 120, 1);
            c.save(); c.translate(18, 66); c.scale(0.86, 0.5); c.translate(0, 0); c.scale(1, 1.72); P.form(c, [[100, 236, 1], [170, 206], [262, 196], [338, 214, 1], [262, 210], [178, 226], [104, 268, 1]], { fill: K, grain: 0.2 }); fringe(c, 'cb2', [150, 216], [290, 236], { col: K, k: 1.7, n: 5 }); load([[92, 236, 1], [110, 204], [160, 182], [222, 178], [268, 198, 1], [204, 204], [146, 218]]); c.restore();
            // a bough hangs into the frame from a tree we do not see
            fringe(c, 'cb3', [1720, -20], [1424, 96], { col: K, k: 2.4, n: 8 }); fringe(c, 'cb4', [1720, 60], [1540, 176], { col: K, k: 2.2, n: 6 }); load([[1706, -40], [1640, -14], [1560, 14], [1500, 44, 1], [1560, 38], [1640, 14], [1716, -4]]);
            mound([[1120, 970, 1], [1200, 890], [1310, 856], [1440, 836], [1560, 842], [1700, 868, 1], [1700, 970, 1]], () => { stubble(c, 'cm1', [1230, 886, 0], [1430, 844], 20, 66, K, 1.7); stubble(c, 'cm2', [1450, 846, 0], [1600, 852], 12, 46, K, 1.5); });
        } else {
            c.save(); c.translate(56, 0); big([[1508, -70, 1], [1700, -70, 1], [1700, 970, 1], [1462, 970, 1], [1498, 860], [1520, 700], [1506, 480], [1520, 240]], 'cd1', 1500, 1700, -1);
            P.form(c, [[1516, 300, 1], [1450, 266], [1378, 262, 1], [1450, 278], [1512, 332, 1]], { fill: K, grain: 0.2 }); fringe(c, 'cd2', [1452, 270], [1300, 306], { col: K, k: 1.8, n: 7 }); load([[1522, 300, 1], [1500, 268], [1452, 248], [1404, 252, 1], [1450, 266], [1490, 284]]); c.restore();
            fringe(c, 'cd3', [-120, -30], [170, 88], { col: K, k: 2.3, n: 8 }); fringe(c, 'cd4', [-120, 70], [70, 168], { col: K, k: 2.0, n: 6 }); load([[-110, -52], [-30, -16], [50, 16], [104, 52, 1], [40, 40], [-40, 12], [-110, -12]]);
            mound([[-100, 850, 1], [40, 838], [170, 852], [290, 884], [380, 970, 1], [-100, 970, 1]], () => { stubble(c, 'cd5', [-20, 846, 0], [230, 866], 22, 58, K, 1.6); });
        }
    }).draw(g); }
    Object.assign(root.Carriage, { back, front, drift, bury, bury2, sink, crack, tumble, slabAt, near, crestAt, apronAt, SPOTS, HEAD, STACK, clod });


    // ==============================================================================================
    // WHAT MOVES. All of it is a function of the time it is given.
    // ==============================================================================================
    const PUFFS = [-120, -100, 240, 200], puffOf = (v, pale) => bake('puff' + v + (pale ? 'p' : ''), PUFFS, (c) => {
        const r = Motion.rng('cpuff' + v), out = Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU, q = 54 + 18 * r(); return [Math.cos(a) * q * 1.2, Math.sin(a) * q * 0.8]; });
        P.form(c, out, { fill: pale ? '#a3cbdb' : '#5a9cc2', soft: 9, grain: 0.2, box: [-118, -98, 118, 98], layers: [{ edge: [-8, 22], blur: 17, color: pale ? '#6fa6c2' : '#215d89', a: 0.7, spray: 0.3 }, { edge: [12, -14], blur: 14, color: pale ? '#eef7f8' : '#b4dcea', a: 0.75, spray: 0.3 }, { mass: [[-24, 20], [6, 2], [36, 8], [22, 28]], blur: 8, color: pale ? '#7fb1c9' : '#2a6b97', a: 0.55 }] });
    });
    // a plume: puffs born at (x, y) that grow, climb and lean left with the wind. `rise`, `drag` in units over its life
    function plume(g, t, seed, x, y, o = {}) {
        const n = o.n ?? 12, T = o.life ?? 6, L = Array.from({ length: n }, (_, i) => ({ i, u: (((i / n + t / T) % 1) + 1) % 1 })).sort((a, b) => b.u - a.u);
        for (const { i, u } of L) { const s = Motion.rng(seed + i), a = Math.min(1, u * 9) * (1 - u) ** 1.3 * (o.a ?? 0.7); if (a < 0.01) continue;
            g.save(); g.globalAlpha *= a; g.translate(x - (o.drag ?? 160) * u ** 1.4 + (s() - 0.5) * (o.wide ?? 40) * (0.3 + u), y - (o.rise ?? 150) * u ** 0.8 + 5 * Math.sin(t * 1.1 + i) * u); g.rotate((s() - 0.5) * 0.9 + u * 0.3); const q = (o.size ?? 1) * (0.25 + 1.1 * u ** 0.7); g.scale(q, q * 0.85); puffOf(i % 4, o.pale).draw(g); g.restore(); }
    }
    // steam: the chimney's (behind the carriage: between back and side), and what leaks under the floor (over the drift)
    const smoke = (g, t, id, k = 1) => plume(g, t, 'chim' + id, STACK[id][0], STACK[id][1] - 14, { n: 14, life: 9, rise: id === 'D3' ? 120 : 110, drag: 430, wide: 50, size: 1.0, a: 0.75 * k });
    function leak(g, t, id, k = 1) {
        const c = CAM[id]; for (const [X, H, ph] of id === 'D3' ? [[-2.35, -0.38, 0], [1.42, -0.1, 3.1]] : [[1.62, 0.34, 0], [-3.1, 0.2, 2.2]]) { const [x, y] = c.p(X, H, 0.1), b = 0.55 + 0.45 * Math.sin(t * 0.9 + ph) ** 2; plume(g, t + ph, 'leak' + X, x, y, { n: 11, life: 3.8, rise: 150, drag: 150, wide: 34, size: 0.62, a: 0.5 * b * k, pale: true }); }
    }
    // powder: a veil of sprayed dots, long in the wind
    const VEIL = [-200, -80, 400, 160], veilOf = (v) => bake('powder' + v, VEIL, (c) => {
        const r = Motion.rng('pow' + v), bow = (u) => 26 * Math.sin(u * 4.2 + v * 1.7) * (1 - u * 0.4) - 30 * u;
        P.form(c, poly([-200, -80], [200, -80], [200, 80], [-200, 80]), { fill: '#00000000', grain: 0, layers: [{ paint: (k) => { for (let i = 0; i < 6; i++) { const o = (r() - 0.5) * 34, a = 0.05 + 0.25 * r(), e = 0.6 + 0.35 * r(); P.line(k, [0, 0.33, 0.66, 1].map((q) => { const u = lerp(a, e, q); return [lerp(-180, 180, u), bow(u) + o * (0.4 + u) + 10]; }), 16 + 22 * r(), '#cfeaf6', 0.42, 0.4, 0); } }, blur: 9, spray: 0.35, dot: 1.2 }] });
        c.save(); c.fillStyle = '#e8f7fc'; for (let i = 0; i < 420; i++) { const u = r(), w = (r() + r() + r() - 1.5) * 30 * (0.5 + 0.8 * Math.sin(Math.PI * u)); c.globalAlpha = 0.75 * Math.sin(Math.PI * u) * r(); P.dot(c, lerp(-190, 190, u), bow(u) + w + 10, 0.8 + 1.3 * r() ** 2, 0.6 + 0.8 * r() ** 2, 0.2); } c.restore();
    });
    // blown off the roof, in gusts; k is Film.storm(t)
    function powder(g, t, id, k = 1) {
        const c = CAM[id], N = 10; for (let i = 0; i < N; i++) { const T = 2.1 + 0.35 * (i % 3), w = t / T + i / N, j = Math.floor(w), u = w - j, r = Motion.rng('gust' + i + ':' + j); if (r() > 0.3 + 0.7 * k) continue;
            const [x, y] = c.p(lerp(-3.8, 1.5, r()), 2.5 + 0.14 * r()), q = 0.55 + 0.75 * u + 0.35 * r(), a = Math.sin(Math.PI * u ** 0.6) * (0.35 + 0.5 * k);
            g.save(); g.globalAlpha *= a; g.translate(x - 380 * u * (0.5 + 0.5 * k), y + 14 * u + 150 * u * u); g.rotate(-0.05 - 0.4 * u); g.scale(q, q * (0.6 + 0.5 * u)); veilOf(i % 3).draw(g); g.restore(); }
    }
    // the wind fills the hole again: powder runs over the drift's back, from the right, and pours in. k: how hard
    function refill(g, t, id, dug, k = 1) {
        const c = CAM[id], r = Motion.rng('refill'); g.save();
        for (let i = 0; i < 170; i++) { const v = 0.45 + 0.5 * r(), u = (((r() + t * v) % 1) + 1) % 1, X = lerp(1.15, -0.34 - 0.2 * r(), u), off = r() * 0.05, z = 0.05 + 0.5 * r() * u, y0 = crest(id, X, dug), hx = Math.max(y0, X > 0.12 ? y0 : lerp(crest(id, 0.12, 0), y0, clamp((0.12 - X) / 0.3) ** 0.7)), [x, y] = c.p(X, hx + off - z * 0.12, z * 0.6), s = 0.7 + 1.3 * r(); g.globalAlpha = 0.85 * k * Math.sin(Math.PI * u) ** 0.5; g.fillStyle = i % 4 ? '#d6eef8' : '#8fcbe4'; P.dot(g, x, y, s * 2.4, s * 0.8, 0.28); }
        g.restore();
        for (let i = 0; i < 3; i++) { const u = (((t * 0.8 + i / 3) % 1) + 1) % 1, [x, y] = c.p(lerp(0.9, -0.3, u), crest(id, lerp(0.9, 0.1, u), 0) + 0.05, 0.1); g.save(); g.globalAlpha *= 0.6 * k * Math.sin(Math.PI * u); g.translate(x, y); g.rotate(0.12); g.scale(0.5, 0.5); veilOf(i).draw(g); g.restore(); }
    }
    // snow off a shovel or out of two hands. tau: seconds since it was let go; it lands on y = o.ground
    // o = { x, y, vx, vy (units a second), n, size, ground, seed, g (2400: gravity where a man is 430 tall), spread, warm, dust (1.6: seconds its powder hangs) }
    function toss(g, tau, o) {
        if (tau < 0 || tau > 1.6) return; const r = Motion.rng('toss' + o.seed), G = o.g ?? 2400, n = o.n ?? 7, sz = o.size ?? 11, gy = o.ground ?? 860;
        const sd = o.spread ?? 30, fly = (vx, vy, x, y, gy) => { const D = vy * vy + 2 * G * Math.max(0, gy - y), land = (-vy + Math.sqrt(D)) / G, q = Math.min(tau, land); return [x + vx * q, y + vy * q + G * q * q / 2, tau - land]; };
        // the powder first: it is lighter, the air stops it
        g.save(); g.fillStyle = '#d6eef8'; const life = o.dust ?? 1.6; for (let i = 0; i < 150; i++) { const a = r(), vx = o.vx * (0.25 + 0.8 * a) + 90 * (r() - 0.5), vy = o.vy * (0.3 + 0.8 * r()), dr = (1 - Math.exp(-3.2 * tau)) / 3.2, x = o.x + 14 * (r() - 0.5) + vx * dr - 60 * tau * tau, y = o.y + 10 * (r() - 0.5) + vy * dr + 130 * tau * tau; g.globalAlpha = 0.75 * Math.max(0, 1 - tau / life) ** 1.6 * (y < gy ? 1 : 0); P.dot(g, x, y, 0.5 + 1.1 * r() ** 2); } g.restore();
        for (let i = 0; i < n; i++) { const [x, y, d] = fly(o.vx * (0.82 + 0.36 * r()) + 2 * sd * (r() - 0.5), o.vy * (0.7 + 0.5 * r()), o.x + sz * 2.4 * (r() - 0.5), o.y + sz * (r() - 0.5), gy + 26 * (r() - 0.5)), s = sz * (0.35 + 0.75 * r() ** 1.5), sp = 7 * (r() - 0.5);
            if (d < 0) clod(g, x, y, s, o.seed + 'c' + i, sp * tau, o.warm ?? 0); else if (d < 0.4) { const e = Motion.rng('land' + o.seed + i); g.save(); g.globalAlpha *= 0.7 * (1 - d / 0.4); g.fillStyle = '#cdeaf5'; for (let j = 0; j < 9; j++) { const a = Math.PI * (1 + e()), q = s * (0.5 + 5 * d) * (0.2 + e()); P.dot(g, x + Math.cos(a) * q * 1.5, y + Math.sin(a) * q * 0.7, s * (0.05 + 0.1 * e() ** 2)); } g.restore(); } }
    }
    // the powder a slab throws up: it runs ahead of its front and is blown to the left. tau: seconds since it let go
    function plumeOf(g, tau, k = 1) {
        if (tau < 0 || tau > 1.7) return; const r = Motion.rng('slabdust'), at = root.Carriage.slabAt; g.save();
        for (let i = 0; i < 16; i++) { const t0 = 0.02 + 0.42 * (i / 16) + 0.05 * r(), T = 0.7 + 0.5 * r(), u = (tau - t0) / T, a = 0.35 * r(), b = 0.9 * r() ** 1.3, q0 = 0.55 + 0.6 * r(), up = 50 + 90 * r(), rot = 6 * r(); if (u < 0 || u > 1) continue; const [x, y] = at(t0 * 12 + 1.5, a, b), q = q0 * (0.35 + 0.95 * u ** 0.6); g.save(); g.globalAlpha *= 0.62 * k * Math.min(1, u * 7) * (1 - u) ** 1.5; g.translate(x - 70 * u - 90 * u * u, y - up * u ** 0.7); g.rotate(rot); g.scale(q, q * 0.8); puffOf(i % 4, true).draw(g); g.restore(); }
        g.fillStyle = '#e4f5fb'; const A = g.globalAlpha; for (let i = 0; i < 420; i++) { const t0 = 0.5 * r(), v = tau - t0, a = 0.6 * r(), b = r(), vx = -40 - 260 * r(), vy = -60 - 280 * r(), s = 0.7 + 1.7 * r() ** 2, life = 0.4 + 0.7 * r(); if (v < 0 || v > life) continue; const [x, y] = at(t0 * 12 + 1, a, b), dr = (1 - Math.exp(-3 * v)) / 3; g.globalAlpha = A * 0.9 * k * (1 - v / life); P.dot(g, x + vx * dr - 60 * v * v, y + vy * dr + 210 * v * v, s, s * 0.8, 0.3); }
        g.restore();
    }
    // the light in the windows breathes: multiply a glow, or a window's `light`, by it
    const breathe = (t, i = 0) => 0.94 + 0.035 * Math.sin(t * 1.7 + i * 2.1) + 0.025 * Math.sin(t * 4.3 + i * 1.3);
    // the gold air before the windows: additive, over everything near the wall
    function halo(g, t, id, k = 1) {
        g.save(); g.globalAlpha *= k; if (id === 'B3') { for (const i of [0, 1]) P.glow(g, AT[i][0], 470, 520, '#e0862c', 0.2 * breathe(t, i)); g.restore(); return; }
        const c = CAM[id]; for (const [X, v] of ROW) { const [x, y] = c.p(X, 1.4), q = c.s(X); if (x > -200) P.glow(g, x, y + 0.1 * q, 0.86 * q, '#e0862c', 0.26 * breathe(t, v)); } const [x, y] = c.p(0, 1.4); P.glow(g, x, y, 0.7 * c.s(0), '#e0862c', 0.2 * breathe(t, 9));
        const [hx, hy] = HEAD[id]; P.glow(g, hx, hy, 210, '#f0d090', 0.3 * breathe(t * 0.6, 4)); g.restore();
    }
    // gold falls out of the open door on the steps and on the snow: as wide as the leaf lets it
    function spill(g, id, open, k = 1) {
        if (open < 0.02) return; const c = CAM[id], th = ease(clamp(open)) * 2.22, w = DOOR.w / 2, src = [0.04, -1.25], v = Math.round(clamp(open) * 60);
        const fx = -w + DOOR.w * Math.cos(th), fz = DOOR.w * Math.sin(th), left = (z) => { let x = src[0] + (-w - src[0]) * (z - src[1]) / -src[1]; const e = src[0] + (fx - src[0]) * (z - src[1]) / (fz - src[1]); return th < 1.9 ? Math.max(x, z > fz * 0.2 ? e : x) : x; }, right = (z) => src[0] + (w - src[0]) * (z - src[1]) / -src[1];
        held('spill' + id, v, (P.res ?? 1) * 0.75, (q) => {
            const y = (z) => lerp(APRON[id][5][1] - 14, 925, z / 2.6), pt = (X, z) => [c.p(X, 0, z * 0.55)[0], y(z)], Z = [0, 0.5, 1.1, 1.8, 2.6], O = [...Z.map((z) => pt(left(z), z)), ...Z.slice().reverse().map((z) => pt(right(z), z))].map((p, i) => [...p, i === 0 || i === 9 ? 1 : 0]);
            P.form(q, O, { fill: '#00000000', grain: 0, dot: 1.1, layers: [{ mass: O, blur: 5, color: '#ff9f58', a: 0.96, spray: 0.5 }, { mass: Z.map((z) => pt(lerp(left(z), right(z), 0.25), z)).concat(Z.slice().reverse().map((z) => pt(lerp(left(z), right(z), 0.8), z))), blur: 12, color: '#ffd59a', a: 0.95, spray: 0.5 }, { paint: (e) => { for (const [a, z, l] of [[0.2, 1.0, 60], [0.6, 1.5, 80], [0.35, 2.1, 90]]) { const [x, yy] = pt(lerp(left(z), right(z), a), z); P.line(e, [[x, yy], [x + l * 0.4, yy - 5], [x + l, yy + 2]], 7, '#c98a58', 0.7, 0.35, 0.02); } }, blur: 1.6, spray: 0.5 }] });
            q.globalCompositeOperation = 'destination-out'; const G = q.createLinearGradient(0, 850, 0, 930); G.addColorStop(0, '#0000'); G.addColorStop(1, '#000a'); q.fillStyle = G; q.fillRect(-100, 840, 1800, 140);
        }); g.save(); g.globalAlpha *= k; held('spill' + id, v, (P.res ?? 1) * 0.75).draw(g);
        // the treads catch it
        for (const [H, ww] of [[-0.27, 0.4], [-0.56, 0.44]]) { const a = c.p(Math.max(-ww, left(0.2)), H, 0.1), b = c.p(ww, H, 0.1); const L = (w, dy, col, al) => P.line(g, [[a[0] + 7, a[1] - 3 + dy], [lerp(a[0], b[0], 0.3), a[1] - 6 + dy], [lerp(a[0], b[0], 0.66), a[1] - 4 + dy], [b[0] - 9, b[1] - 4 + dy]], w, col, al * Math.min(1, open * 3), 0.35, 0.06); L(7, -1.4, '#e79a62', 0.7); L(2.6, -4.4, '#ffd9a0', 0.85); }
        const [x, yy] = c.p(0, 0.9); P.glow(g, x, yy, 1.5 * c.s(0), '#ffab4c', 0.5 * Math.min(1, open * 1.6)); P.glow(g, x + 60, 876, 320, '#ff8a28', 0.6 * open, 0.3); g.restore();
    }

    // ·· a neighbour's lantern stood in the snow: tin, four panes; (0, 0) is its foot, 100 units tall ·········
    const tinTone = { iron: '#33241f', pit: '#1a1110', dark: '#120c0d', core: '#8a5630', rim: '#ffd083', mould: '#4a3226', dir: [0.4, 1] };
    function lantern(g, x, y, s, t = 0, v = 0, k = 1, plate = true) {
        const f = Film.flick(t, v * 1.7) * k; g.save(); P.glow(g, x, y - 48 * s, 290 * s, '#ff9a3c', 0.46 * f); g.translate(x, y); g.scale(s, s); g.rotate([0.05, -0.07, 0.02, -0.03][v % 4]);
        bake('tin' + v % 3, [-50, -130, 100, 150], (c) => {
            const T = (pts, o = {}) => iron(c, pts, tinTone, { fill: tinTone.iron, k: 0.45, rimW: 1.3, ...o }), w = [23, 26, 20][v % 3];
            P.line(c, [[-w * 0.7, -84], [-w * 0.8, -108], [0, -121], [w * 0.8, -107], [w * 0.7, -84]], 2.6, '#2a1a17', 1, 0.5, 0.9); P.line(c, [[-w * 0.7, -85], [-w * 0.8, -109], [0, -122], [w * 0.8, -108], [w * 0.7, -85]], 0.9, '#ffd083', 0.8, 0.5, 0.9);
            P.form(c, poly([-w, -10], [-w * 0.92, -70], [w * 0.92, -70], [w, -10]), { fill: '#ff8c30', grain: 0.12, layers: [{ mass: P.ell(-4, -31, w * 0.8, 25), blur: 7, color: '#ffca7a' }, { edge: [0, -12], blur: 6, color: '#b8541c', a: 0.7 }, { edge: [6, 0], blur: 3, color: '#c4601f', a: 0.6 }, { edge: [-6, 0], blur: 3, color: '#c4601f', a: 0.6 }] });
            for (const u of [-1, 0.42, 0.98]) T(poly([u * w - 2, -8], [u * w * 0.93 - 1.8, -72], [u * w * 0.93 + 1.8, -72], [u * w + 2, -8]), { core: 0.4 });
            T(poly([-w, -41], [w, -40], [w, -37.5], [-w, -38.5]), { core: 0 }); T(poly([-w - 5, -11], [w + 5, -11], [w + 7, 2], [-w - 7, 2]));
            T([[-w - 6, -69, 1], [-w * 0.6, -82], [-7, -92, 1], [7, -92, 1], [w * 0.6, -82], [w + 6, -69, 1]]); T(poly([-7, -90], [-6, -100], [6, -100], [7, -90])); T([[-10, -99, 1], [0, -106], [10, -99, 1]]);
            snow(c, [[-w - 4, -71], [-w * 0.6, -84], [-10, -92], [-9, -87], [-w * 0.5, -78], [-w * 0.8, -73]], NIGHT, { k: 0.3 });
        }, 1.3).draw(g);
        g.save(); g.translate(-6, -13); g.scale(1, 0.7 + 0.3 * f); g.fillStyle = '#ffc64a'; g.fill(P.shape([[1, -34, 1], [6, -18], [5, -5], [0, 0], [-5, -5], [-5, -17]])); g.fillStyle = '#fff2cc'; g.fill(P.shape([[0.5, -22, 1], [3, -12], [2.4, -4], [0, -1], [-2.4, -4], [-3, -12]])); g.restore();
        if (plate) { g.save(); g.scale(1 / s, 1 / s); lip(g, 2 * s, 8 * s, 112 * s, v, 1); g.restore(); }
        P.glow(g, -4, -34, 74, '#ffb24e', 0.75 * f); P.glow(g, -5, -28, 26, '#ffe9a8', 0.8 * f); g.restore();
    }
    // ·· the digging, on the seconds where it is heard (direction.md, «What is heard, and when») ················
    // dig(id, t) → { dug, wind, loads: [{ at, who, tau }] }: `at` the hand or the shovel goes in; `tau` seconds since that load
    // was thrown (for toss; it leaves CUES.lift after `at`); who = whose (D3: the index in SPOTS); wind: k for refill
    const CUES = { B4: [24, 24.75, 25.5, 26.25, 27], D3: [50.25, 50.63, 51, 51.38, 51.75, 52.12], lift: { B4: 0.4, D3: 0.5 }, crack: 26.75, slide: 26.8333, who: [2, 0, 4, 1, 3, 5], door: 52.5 };
    function dig(id, t) {
        const C = CUES[id], loads = C.map((at, i) => ({ at, who: id === 'D3' ? CUES.who[i] : 0, tau: t - at - CUES.lift[id] })); let dug = 0;
        if (id === 'D3') { for (const c of C) dug += ease(seg(t, c + 0.03, c + 0.36)) / C.length; return { dug, wind: 0, loads }; }
        // B4: every handful opens it, and what is open stays open. Then the slab goes (slide: drawings since it let go, below 0 before)
        const K = [[24, 0.2], [24.08, 0.2], [24.42, 0.5], [24.83, 0.5], [25.17, 0.76], [25.58, 0.76], [25.92, 0.94], [26.33, 0.94], [26.67, 0.97]]; dug = K[K.length - 1][1];
        for (let i = 1; i < K.length; i++) if (t < K[i][0]) { dug = lerp(K[i - 1][1], K[i][1], ease(clamp((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])))); break; }
        return { dug, wind: 0.22 + 0.2 * seg(t, 24.6, 26.6), loads, slide: Math.round((t - CUES.slide) * 12), crack: seg(t, CUES.crack - 0.05, CUES.slide - 0.1) };
    }
    // the snow in front of whoever stands or kneels in it: (x, y) its middle on the ground, w its width; warm 0..1
    function lip(g, x, y, w, v = 0, warm = 0) {
        const one = (C, key) => bake('lip' + v % 4 + key, [-110, -40, 220, 80], (c) => { const r = Motion.rng('lip' + v % 4), T = Array.from({ length: 8 }, (_, i) => [lerp(-98, 98, i / 7), -20 * Math.sin(Math.PI * (i + 0.4) / 7.8) * (0.55 + 0.7 * r())]);
            P.form(c, [[-108, 10, 1], ...T, [108, 10, 1], [60, 24], [-60, 24]], { fill: C.base, grain: 0.24, dot: 0.8, layers: [{ edge: [0, 12], blur: 8, color: C.low, a: 0.9, spray: 0.6 }, { edge: [0, -7], blur: 4, color: C.hi, a: 0.6, spray: 0.75, dot: 1.1 }, { edge: [0, -1.8], blur: 0.6, color: C.rim, a: 0.6 }] });
            c.globalCompositeOperation = 'destination-in'; const G = c.createLinearGradient(0, -4, 0, 20); G.addColorStop(0, '#000'); G.addColorStop(1, '#0000'); c.fillStyle = G; c.fillRect(-110, -40, 220, 80); }, 1.2);
        g.save(); g.translate(x, y); g.scale(w / 200, Math.min(1, w / 160)); one(SNOW.n, 'n').draw(g); if (warm > 0.02) { g.globalAlpha *= Math.min(1, warm); one(FOOT, 'l').draw(g); } g.restore();
    }
    // where a lamp has sunk into the snow, (x, y) under its foot. Before it, the dent: a hollow with its far wall lit and the short shade of the foot;
    // after it (over = true) the lip that has come up before it
    const bed = (g, x, y, over) => { g.save(); g.translate(x, y); (over ? bake('bedlip', [-90, -30, 180, 70], (c) => { const S = SNOW.l;
        P.form(c, [[-84, 7, 1], [-64, 1], [-49, -7], [-37, -12.5], [-27, -11], [-14, -6.5], [2, -5], [16, -6], [28, -11.5], [39, -14], [51, -8.5], [66, 0], [84, 8, 1], [52, 30], [-50, 30]], { fill: S.base, grain: 0.24, dot: 0.8, layers: [{ edge: [0, 12], blur: 8, color: S.low, a: 0.8, spray: 0.6 }, { edge: [0, -8], blur: 4, color: S.lit, a: 0.85, spray: 0.7, dot: 1 }, { edge: [0, -3], blur: 1.4, color: S.rim, a: 0.85, spray: 0.3 }, { mass: P.ell(2, -4, 21, 5.5), blur: 2.6, color: S.shade, a: 0.9, spray: 0.3 }] });
        c.globalCompositeOperation = 'destination-in'; let G = c.createLinearGradient(0, -2, 0, 24); G.addColorStop(0, '#000'); G.addColorStop(1, '#0000'); c.fillStyle = G; c.fillRect(-90, -30, 180, 70); G = c.createLinearGradient(-80, 0, 80, 0); for (const [u, q] of [[0, 0], [0.24, 1], [0.76, 1], [1, 0]]) G.addColorStop(u, `rgba(0,0,0,${q})`); c.fillStyle = G; c.fillRect(-90, -30, 180, 70); }, 1.4)
        : bake('beddent', [-90, -40, 180, 70], (c) => { const S = SNOW.l;
            P.form(c, P.ell(0, -9, 44, 14, 0, 14), { fill: S.shade, grain: 0.22, dot: 0.8, soft: 0.8, layers: [{ mass: P.ell(1, -4, 31, 8), blur: 4, color: '#6d4350', a: 0.9 }, { edge: [0, -5], blur: 3, color: S.lit, a: 0.8, spray: 0.5 }] }); P.line(c, [[-42, -12], [-33, -18.5], [-12, -22.5], [14, -22.5], [33, -18.5], [42, -12]], 2.4, S.rim, 0.85, 0.5, 0.1); }, 1.4)).draw(g); g.restore(); };
    // a cloud of breath. tau: seconds since it left the mouth at (x, y); dir ±1; s: the size of the person (1 = 600 tall); the wind takes it left
    function breath(g, tau, x, y, dir, s, seed) {
        const T = 0.9; if (tau < 0 || tau > T) return; const u = tau / T, r = Motion.rng('br' + seed);
        for (let i = 0; i < 5; i++) { const d = 0.35 + 0.65 * i / 4, q = s * (0.12 + 0.34 * u ** 0.6) * (0.7 + 0.5 * r()), X = x + dir * s * 74 * d * (1 - Math.exp(-4 * u)) - 60 * s * u * u, Y = y + s * (10 * (r() - 0.5) * (1 + 2 * u) + 12 * d - 34 * u); g.save(); g.globalAlpha *= 0.62 * Math.min(1, u * 8) * (1 - u) ** 1.4; g.translate(X, Y); g.rotate(6 * r()); g.scale(q, q * 0.8); puffOf(i % 4, true).draw(g); g.restore(); }
    }
    Object.assign(root.Carriage, { lip, bed, breath, dig, CUES, smoke, leak, powder, refill, toss, breathe, halo, spill, lantern, plume, plumeOf });
})(window);
