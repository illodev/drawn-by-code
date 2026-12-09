// i-ran · the convenience store of «Verse 1», painted as a 1990s anime background.
// Global: Konbini. Needs styles/cel-anime/paint.js (CelPaint) loaded first.
//
// MEASURED ON THE REFERENCE STILLS (kept out of the repo; scripts in the scratch folder
// set-tools/: palette.py, packet.py, edges.py, drift.py). Reference 1 is a store aisle,
// 564 px high, that has been through film, tape and a warm ageing: what is taken is the
// manner, opened up again to clean paint (a touch more saturated and contrasty).
//   · Palette of the shelves (k-means in Lab, share of the area): recess #37352c 23 %,
//     cream #c2a085 18 %, brown-red #6e443a 16 %, tan #a07d68 13 %, orange #c9895e 12 %,
//     umber #504234 10 %, olive #6d654f 9 %. Saturation 0.13–0.58 (median 0.34), value
//     0.18–0.87. Floor: one olive-grey, #524c3a…#615b48 (S 0.27, V 0.31–0.44, reflections
//     to 0.52). Wall: cream #b39e70…#cead86 (S 0.36, V 0.70–0.81). Dark panel: #28312e…
//     #515851. Wall stripe: #743229 (S 0.63, V 0.45).
//   · Nothing is black or white: the darkest 1 % of the frame is #272a21 (luma 0.16), the
//     lightest 1 % #daba9f (luma 0.74). Here, before the film finish: darks no lower than
//     about #23232b, lights no higher than about #f6fbef (only the tubes' core is white).
//   · One packet is 5.3–6.7 % of the frame height wide and 4.6–7.1 % tall (58–77 px at
//     1080) and holds 3–7 distinct tones (median 5: a body, its shade, a label block, a
//     light, a small dark), lightness L* from 19–41 to 63–72 inside one packet.
//   · «Flat» areas drift: the wall ±5 % of its mean (broad range 0.064 of luma), the floor
//     ±24 % (reflections), a dark panel ±36 %; ref. 3's pastel street ±7–12 %.
//   · Edges: the painting's crispest edges are as sharp as the still allows (10–90 % rise
//     1.1–1.6 px of 564 = 0.20–0.29 % of the frame height, 2–3 px at 1080), the same as a
//     cel line's flank (1.1 px), but a quarter of the painted edges are 2–3 times softer
//     (3.1–3.3 px = 0.55 %, 6 px at 1080) and none carries an outline; the cel line itself
//     is 1.4–3.1 px wide (0.25–0.55 %, 2.7–5.9 px at 1080) and dark (luma 0.2–0.4).
//   · Ref. 4 (night window): the dark outside is #02090f…#070e14 with lit windows no
//     lighter than #9d925a; ref. 2: a tape box is 3 tones plus 2 small accents.
// The manner built from it: every surface a wobbled polygon of opaque paint with drift and
// dry streaks (CelPaint.area / grade), cut-in light and dark lines ruled by hand, soft
// shadows under every shelf, products of 4–8 strokes each, and designed light: cool white
// tubes above, a colder green-white from the fridges, the warm dark of the street outside.
//
// THE PLAN (metres; x from the front window's glass into the store, y up from the floor,
// z along the window aisle from its near end to the fridges):
//   window wall x = 0 (glass y 0.12…2.25, mullions at z −2.1, −0.1, 1.9, 3.9, 5.9, a pier
//     from 5.9 to the fridges); posters taped inside the glass, seen from behind
//   the window aisle x 0.42…1.52 (1.1 m)
//   gondola x 1.52…2.42, z 0.8…5.3 (five bays of 0.9), 1.5 high, shelves at 0.14, 0.44,
//     0.74, 1.04, 1.34 (0.3 apart), a pegboard of sweets on its near end
//   second aisle, a second gondola x 3.55…4.45 (only its top row shows over the first),
//     wall shelving under a canopy against the far wall x = 6.1
//   fridges: three glass doors closing the window aisle at z = 6.5 (x 0…0.62…1.38…2.14),
//     2.0 high, a lit header to 2.2; the back wall goes on plain to the far wall, with
//     the store's jade and mustard band under the ceiling
//   ceiling 2.6; bare tubes 1.2 long at y = 2.52 in rows above the aisles (x = 0.95, 3.0,
//     5.05), centred every 1.5 from z = −0.9
//   outside: pavement to x = −2.6, road to −9, far pavement, facades at x = −11.2 with the
//     video shop's sign, street lamps on the far kerb, power poles on the near one
//   on the walls and from the ceiling: the clock and a hand-lettered notice on the back
//     wall, a fire extinguisher under its sign between the fridges and the shelving, the
//     aisle sign hung over the gondola's far end, a convex mirror in the far corner, an air
//     vent, a smoke detector (CLOCK, SIGN, MIRROR, VENT)
//   magazine rack x 0…0.42 (newspaper rail to 0.50), z −1.0…4.3, 1.10 high: a sloping tier
//     of monthlies over a deck of weeklies. Painted in the view 'riku' only: in the other
//     two it would stand between the camera and the cast. (Also in the views of verse 1,
//     and over 'aisle' in its time stop.)
//   PLANNED, NOT PAINTED: a hot-drinks cabinet x 0.05…0.50, z 4.5…5.0, 1.42 high.
//
// THE STOCK. A shelf is stocked as a shop stocks it (faceShelf): two or three lines to a
// shelf, each a run of the same thing side by side with one price tag under it, every
// facing going back in rows into the shelf's shade, cups, bowls and small boxes piled, and
// no run perfect (one unit turned, one pushed back, now and then one taken). A product
// standing alone on a shelf reads as an exhibit, not as a shop. Bags are painted as filled
// bags, not as faces (bagItem: a belly between crimped seals; hangItem: a clear bag bellied
// by its heap of sweets, under a header card): a flat bag reads as a piece of card.
//
// THE PAINTING AND ITS SMALL LIFE. back(g, env, view, t, o) lays the view's painting (one
// cached sprite) and, over it, what moves; every part of that is a pure function of t and
// of the options, stepped on twos:
//   o.gust   0…1 (default 0): a wind down the aisle towards −z (screen-right in 'akane',
//            the way the girl's hair goes). What hangs in the views 'akane' and 'aisle'
//            (the aisle sign, the clip strip of sweets, the «new» card, three sale tags)
//            turns about its hanging point, each from its own cached sprite.
//   o.flick  0 lit … 1 out: overrides the blinking of the tube VIEWS[view].flick, which
//            otherwise stutters for seven twos about every three seconds.
//   o.clock  seconds since midnight for the wall clock's hands (default 21:47:00 + t).
//   o.car    0…1: a car goes down the far lane behind its headlights (through the glass
//            only; right to left in 'riku'). Moths circle the street lamp whenever it shows.
//   o.life   false: the painting alone.
// fore(g, env, view, t, o) paints what stands in front of the cast: nothing in the three views
// above; in those of verse 1 the magazine, and in 'aisle' with o.stopped the hanging petal.
//
// VERSE 1 (segments/verse1.js; the code is under «verse 1» at the end). Five views more:
//   'enter' (1.15, 1.45, 3.7) back down the window aisle to the doors, from just in front of
//           her mark: the window wall and rack on screen-RIGHT (facing −z puts +x on the
//           left), the gondola on the left, the doors far off on the right, the entrance's
//           corner (a copier, baskets, umbrellas, a calendar) straight ahead.
//           o.door 0 shut … 1 open: the two glass leaves, parted.
//   'over'  his eye over the magazine's top, down the aisle to her back at the fridges.
//   'eyes'  close on his face from his front right, the window and the night behind him,
//           the painting softened (VIEWS.eyes.soft px; o.soft overrides); the magazine's
//           covers in the fore under where his nose is.
//   'feet'  on the floor (0.14 m up) behind his trainers, back down the aisle to the doors:
//           the waxed floor with what stands on it reflected and dragged, the dust and the
//           things lost under the kick plates; the magazine falls in and lies open.
//   o.magazine (fore, in 'over', 'eyes', 'feet'): { lower 0…1 (held; 'over' default 1,
//           'eyes' 0.7), fall 0…1 ('feet': held → falls → slaps → lies), drop, land,
//           soft } or false for none. Konbini.held(lower), Konbini.fallen(fall) give its pose
//           and Konbini.spreadAt(pose).corners its corners in metres (for the hands that
//           hold it); Konbini.magazine(g, env, view, { pose | lower, soft }) paints it.
//   'stop'  the time stop (bars 70–72), from by the gondola's near end (eye 1.55 m up, so the
//           clock on the back wall clears the bags on the gondola's top) up the aisle: him at
//           the rack near on the left (0.7, 1.7), her past him on his right (0.95, 4.15) in
//           the fridges' glow, the clock over the gondola, the tubes steady.
//   o.stopped (in 'stop', and in 'aisle' as before): the tube's blink, what hangs, the moths
//           held; in 'aisle' the rack laid over (o.rack, default with o.stopped); a can of soda
//           tipping in the air over the rack with its spray (o.can { at, tilt } or false) and
//           a petal near the lens (o.petal { at, rot, size } or false, in fore); each has its
//           place per view (CAN, PETAL). The clock's hands are the caller's: give a fixed
//           o.clock to stop them.
//
// FROM THE STREET (sets/crossing.js paints the front): interior(g, c) paints the inside for a
// camera outside the glass (x < 0), with the near end none of the three views sees: its wall,
// the counter with the register and a steamer of buns, the cigarettes behind it (COUNTER),
// and the rack's back under the glass. DOOR is the automatic doors' opening at the near end
// of the window wall, ENDWALL where the front ends past it.
const Konbini = (() => {
    const P = CelPaint, W = 1440, H = 1080, DEG = Math.PI / 180;
    const { clamp, lerp, mix, mul, tone } = P;

    const CEIL = 2.6, FAR = 6.1;
    const RACK = { z0: -1.0, z1: 4.3, front: 0.42, top: 1.1 };
    const GON = { x0: 1.52, x1: 2.42, mid: 1.95, z0: 0.8, z1: 5.3, top: 1.5, bay: 0.9, Y: [0.14, 0.44, 0.74, 1.04, 1.34] };
    const FR = { z: 6.5, E: [0, 0.62, 1.38, 2.14], y0: 0.14, y1: 1.94, head: 2.2, Y: [0.16, 0.48, 0.8, 1.12, 1.42, 1.7] };
    const WIN = { y0: 0.12, y1: 2.25, mull: [-2.1, -0.1, 1.9, 3.9, 5.9] };
    const TUBES = { rows: [0.95, 3.0, 5.05], z: [-0.9, 0.6, 2.1, 3.6, 5.1], len: 1.2, y: 2.52 };
    // on the back wall, right of the fridges: the clock; from the ceiling: the aisle sign over
    // the gondola's far end, the convex mirror in the far corner, an air vent
    const CLOCK = { x: 3.0, y: 2.0, z: FR.z - 0.03, r: 0.15 };
    const SIGN = { x0: 1.62, x1: 2.22, y0: 2.0, y1: 2.24, z: 5.45 };
    const MIRROR = { x: 5.4, y: 2.15, z: 4.9, r: 0.19 };
    const VENT = { x: 3.9, z: 4.5, w: 0.5 };
    // outside: the street lamps stand every 20 m on the far kerb (this one is the one the view
    // 'riku' sees: its head on an arm over the road); paper taped inside the glass [z0, z1, y0, y1]
    const LAMP = { x: -9.2, z: 0.35, h: 3.9, hx: -8.3, hy: 3.75 };
    const POSTERS = [[1.58, 1.87, 1.42, 1.84], [2.35, 2.86, 1.34, 1.7], [4.2, 4.5, 1.46, 1.9]];

    // ------------------------------------------------------------------ the views
    // One camera each: eye (metres), heading (degrees from +z towards +x), focal length in
    // logical units (÷ 40 = mm on a 36 mm gate), and the horizon's y on the 1440 × 1080
    // frame (cx: the x its axis lands on, the frame's middle unless given). marks: where the
    // cast stands, [x, z] on the floor.
    const VIEWS = {
        akane: { eye: [0.35, 1.5, 3.5], yaw: 52, f: 1400, cy: 480, marks: { akane: [0.95, 4.15] }, flick: [2, 4] },
        riku: { eye: [1.42, 1.65, 2.25], yaw: 235, f: 1400, cy: 440, marks: { riku: [0.8, 1.7] }, flick: null },
        aisle: { eye: [0.72, 1.2, -0.8], yaw: 7, f: 1120, cy: 520, marks: { riku: [0.66, 0.9], akane: [0.95, 4.15] }, flick: [0, 3] },
        // verse 1 (see «verse 1» below): soft is how soft the painting is behind the cast (px)
        enter: { eye: [1.15, 1.45, 3.7], yaw: 183, f: 1000, cy: 520, marks: { riku: [0.8, 1.7] }, flick: null },
        over: { eye: [0.78, 1.51, 1.62], yaw: 4, f: 1500, cy: 340, marks: { akane: [0.95, 4.15] }, flick: null },
        // (the framing of the target still of his face, 01: his head from the hair's top to the
        // collar fills the frame, so the lens is 1.42 times longer than the view was first given
        // and the frame's centre is moved, cx and cy, until his eyes are where the still has them)
        eyes: { eye: [1.46, 1.51, 2.55], yaw: 216, f: 3400, cx: 637, cy: 499, marks: { riku: [0.8, 1.7] }, flick: null, soft: 7 },
        feet: { eye: [1.02, 0.14, 2.8], yaw: 191, f: 1300, cy: 330, marks: { riku: [0.8, 1.7] }, flick: null },
        stop: { eye: [1.47, 1.55, -1.4], yaw: -9.3, f: 1300, cy: 580, marks: { riku: [0.7, 1.7], akane: [0.95, 4.15] }, flick: null },
    };
    const HEIGHT = { akane: 1.58, riku: 1.72 };
    const cams = {};
    function cam(view) {
        if (!cams[view]) {
            const v = VIEWS[view];
            // (a view with a pitch — the solo's 'chest' — tilts up by it; the others are level)
            const c = v.pitch ? P.camera({ eye: v.eye, target: [v.eye[0] + Math.sin(v.yaw * DEG) * Math.cos(v.pitch * DEG), v.eye[1] + Math.sin(v.pitch * DEG), v.eye[2] + Math.cos(v.yaw * DEG) * Math.cos(v.pitch * DEG)], level: false, f: v.f, cx: v.cx ?? W / 2, cy: v.cy })
                : P.camera({ eye: v.eye, target: [v.eye[0] + Math.sin(v.yaw * DEG), v.eye[1], v.eye[2] + Math.cos(v.yaw * DEG)], f: v.f, cx: v.cx ?? W / 2, cy: v.cy });
            c.view = view;
            c.marks = v.marks;
            c.soft = v.soft ?? 0;
            cams[view] = c;
        }
        return cams[view];
    }

    // ------------------------------------------------------------------ light
    // Designed, not computed: a face takes its tone from which way it looks, how high it
    // is (the tubes are above), how near the fridges it is (their cold spill) and how far
    // from the eye (a little air).
    const FACE = { top: 1.07, front: 1, side: 0.84, under: 0.52, back: 0.64 };
    function lit(c, col, p, face = 'front', k = 1) {
        let v = mul(col, (FACE[face] ?? 1) * (0.87 + 0.13 * clamp(p[1] / 1.4)) * k);
        const sp = clamp(1 - (FR.z - p[2]) / 2.8) ** 2;
        if (sp > 0.01) v = mix(v, [v[0] * 0.9 + 14, v[1] * 1.02 + 24, v[2] * 0.98 + 20], sp * 0.55);
        const air = 1 - Math.exp(-c.dist(p) / 34);
        return mix(v, '#c3cfc2', air * 0.55);
    }

    // helpers bound to a canvas and a camera
    function tools(g, c) {
        const Q = (pts3, col, o) => P.area(g, c.poly(pts3), col, o);
        // a ruled line in the world, wm metres wide, thicker where it is nearer
        const L3 = (a, b, col, wm, o = {}) => {
            const n = o.n ?? 1;
            for (let i = 0; i < n; i++) {
                const p = [lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n)], q = [lerp(a[0], b[0], (i + 1) / n), lerp(a[1], b[1], (i + 1) / n), lerp(a[2], b[2], (i + 1) / n)];
                const s = c.seg(p, q);
                if (!s) continue;
                const d = Math.max(c.near, c.depth([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2]));
                P.rule(g, s[0], s[1], col, clamp((wm * c.F) / d, o.min ?? 0.7, o.max ?? 7), { seed: o.seed !== undefined ? o.seed + i : undefined, alpha: o.alpha, dry: o.dry, wob: o.wob, over: n > 1 ? 1 : o.over });
            }
        };
        const ang = (a, b) => {
            const A = c.pt(a), B = c.pt(b);
            return Math.atan2(B[1] - A[1], B[0] - A[0]);
        };
        const out = (F) => {
            const a = F.p(0, 0, 0), b = F.p(1, 1, 1);
            return Math.max(a[0], b[0]) < -60 || Math.min(a[0], b[0]) > W + 60 || Math.max(a[1], b[1]) < -60 || Math.min(a[1], b[1]) > H + 60;
        };
        const L = (col, p, face, k) => lit(c, col, p, face, k);
        // lettering laid on a plane in the world: o3 the top-left corner of the first glyph's
        // cell, u3 one cell to the right, v3 one cell down (metres). Too small to letter, it
        // becomes a dash. Returns the cell's height on screen.
        const text3 = (str, o3, u3, v3, col, lo = {}) => {
            const gap = lo.gap ?? 0.08, adv = lo.vertical ? v3 : u3, n = [...str].length;
            const at = (p, q, k) => [p[0] + q[0] * k, p[1] + q[1] * k, p[2] + q[2] * k];
            if (c.depth(o3) < 0.2 || c.depth(at(at(o3, adv, n * (1 + gap)), lo.vertical ? u3 : v3, 1)) < 0.2) return 0;
            const cell = (i) => {
                const o = at(o3, adv, i * (1 + gap)), a = c.pt(o), b = c.pt(at(o, u3, 1)), d = c.pt(at(o, v3, 1));
                return { o: a, u: [b[0] - a[0], b[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] };
            };
            const c0 = cell(0), hgt = Math.hypot(c0.v[0], c0.v[1]);
            if (hgt < 4.5) {
                const e = cell(n - 1), k = lo.vertical ? [0.5, 0, 0.5, 1] : [0, 0.5, 1, 0.5];
                P.rule(g, [c0.o[0] + c0.u[0] * k[0] + c0.v[0] * k[1], c0.o[1] + c0.u[1] * k[0] + c0.v[1] * k[1]], [e.o[0] + e.u[0] * k[2] + e.v[0] * k[3], e.o[1] + e.u[1] * k[2] + e.v[1] * k[3]], col, Math.max(0.6, hgt * 0.4), { seed: lo.seed ?? str, alpha: (lo.alpha ?? 1) * 0.8 });
                return hgt;
            }
            P.letter(g, str, cell, { col, w: clamp(hgt * (lo.wk ?? 0.13), 0.6, 9), seed: lo.seed ?? str, alpha: lo.alpha, vertical: lo.vertical, mirror: lo.mirror });
            return hgt;
        };
        // a flat disc on a wall that faces −z (or any plane: e1, e2 its two radii in metres)
        const ring = (o3, e1, e2, n = 20) => Array.from({ length: n }, (_, k) => {
            const a = (k / n) * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
            return [o3[0] + e1[0] * ca + e2[0] * sa, o3[1] + e1[1] * ca + e2[1] * sa, o3[2] + e1[2] * ca + e2[2] * sa];
        });
        return { Q, L3, ang, out, L, text3, ring };
    }

    // ------------------------------------------------------------------ the stock
    // Every label is our own: a colour block, stripes, a blob of a picture, a word in kana.
    // [kind, word, w, h, d, body, label, accent, design, pic]
    const line = (kind, text, w, h, d, body, label, accent, design = 0, pic = 2, x = {}) => ({ kind, text, w, h, d, body, label, accent, design, pic, ...x });
    const LINES = {
        // bags of crisps and crackers (top shelf)
        poteto: line('bag', 'ポテト', 0.17, 0.24, 0.07, '#dba63c', '#f4ebd3', '#b8402c', 0, 2),
        koon: line('bag', 'コーン', 0.16, 0.225, 0.07, '#3f7f5c', '#f0e3b4', '#d95a2e', 1, 2),
        ebi: line('bag', 'エビ', 0.15, 0.23, 0.06, '#c8574a', '#f4e6ca', '#2f5f8c', 2, 4),
        chiizu: line('bag', 'チーズ', 0.165, 0.235, 0.07, '#e3c56a', '#fbf3d8', '#b8402c', 2, 3),
        nori: line('bag', 'ノリ', 0.15, 0.22, 0.06, '#35566f', '#ece2c6', '#c9a13c', 0, 4),
        senbei: line('bag', 'センベイ', 0.18, 0.24, 0.07, '#a8906a', '#d6c9aa', '#7a3b2c', 0, 2),
        arare: line('bag', 'アラレ', 0.16, 0.22, 0.07, '#7b8a8c', '#cdd1c2', '#574246', 1, 2),
        mame: line('bag', 'マメ', 0.17, 0.235, 0.07, '#8a7a55', '#d3c69f', '#4f5d3a', 2, 3),
        karinto: line('bag', 'カリント', 0.16, 0.23, 0.07, '#6f4a34', '#e9d9b0', '#c9a13c', 1, 2),
        wasabi: line('bag', 'ワサビ', 0.155, 0.225, 0.065, '#6f9a5a', '#f1ead0', '#3a5a3a', 2, 3),
        // cup and bowl noodles
        raamen: line('cup', 'ラーメン', 0.098, 0.11, 0.098, '#ebe4cf', '#c8452f', '#f6edd2', 0),
        karee: line('cup', 'カレー', 0.098, 0.11, 0.098, '#ebe4cf', '#d9a02e', '#7a2f1c', 1),
        shio: line('cup', 'シオ', 0.098, 0.11, 0.098, '#e9e6d6', '#4f84ad', '#f2efe0', 2),
        udon: line('bowl', 'ウドン', 0.165, 0.075, 0.165, '#e6dfc8', '#3f7b60', '#f1e9cf', 0),
        yakisoba: line('bowl', 'ヤキソバ', 0.17, 0.07, 0.17, '#e4d9b8', '#b23f2c', '#f3e9c9', 1),
        miso: line('cup', 'ミソ', 0.098, 0.11, 0.098, '#c9b48f', '#8a5a36', '#ead9b2', 0),
        soba: line('bowl', 'ソバ', 0.165, 0.075, 0.165, '#b5b3a4', '#5f6680', '#dcd8c6', 0),
        tonkotsu: line('cup', 'トンコツ', 0.098, 0.11, 0.098, '#e9e2cc', '#b0603a', '#f4ecd2', 1),
        wantan: line('cup', 'ワンタン', 0.098, 0.11, 0.098, '#e6e4d8', '#6f9a6a', '#f3f0de', 2),
        kitsune: line('bowl', 'キツネ', 0.165, 0.075, 0.165, '#e8dcc0', '#c98a2e', '#f4ecd0', 1),
        // biscuits and chocolate
        bisuketto: line('box', 'ビスケ', 0.15, 0.1, 0.05, '#b23b3b', '#f1e6c8', '#e3b94a', 0),
        kukkii: line('box', 'クッキー', 0.12, 0.17, 0.045, '#2f5f8f', '#ede3c6', '#d9a43a', 4, 2),
        kurakka: line('box', 'クラッカ', 0.16, 0.11, 0.05, '#e3c15a', '#b03a2e', '#f5eed8', 1),
        uehaasu: line('box', 'ウエハス', 0.13, 0.16, 0.04, '#d98a9a', '#f6ecd8', '#8f3550', 2, 2),
        choko: line('tray', 'チョコ', 0.2, 0.11, 0.13, '#5a3526', '#d8b25a', '#a83232', 0, 2, { n: 7 }),
        pai: line('box', 'パイ', 0.14, 0.14, 0.05, '#4b8a84', '#f2e8cc', '#c9462f', 3),
        rasuku: line('box', 'ラスク', 0.13, 0.15, 0.05, '#c98a5a', '#f4ead0', '#7a3a2a', 3),
        maron: line('box', 'マロン', 0.15, 0.1, 0.05, '#8a5a3a', '#ecd9a8', '#c9a13c', 0),
        // gum, sweets, small boxes
        gamu: line('tray', 'ガム', 0.19, 0.085, 0.12, '#3d8a7a', '#f0e6c6', '#d24a3a', 0, 2, { n: 9 }),
        kyarameru: line('box', 'キャラメ', 0.085, 0.06, 0.03, '#e8c14a', '#a8402c', '#fbf3d8', 1),
        ame: line('tray', 'アメ', 0.18, 0.09, 0.12, '#b84a6a', '#f6e9d0', '#e9c24a', 0, 2, { n: 6 }),
        ramune: line('box', 'ラムネ', 0.065, 0.12, 0.04, '#7fb0c8', '#f4f0e0', '#3a5a8a', 0),
        gumi: line('hang', 'グミ', 0.095, 0.17, 0.02, '#d0563e', '#f6ecd0', '#e9c04a'),
        ameh: line('hang', 'アメ', 0.095, 0.17, 0.02, '#4a86a8', '#f4efd8', '#e06a8a'),
        mameh: line('hang', 'マメ', 0.095, 0.17, 0.02, '#6f8f4a', '#f2ead0', '#c96a2e'),
        // big things on the bottom deck
        poppu: line('bag', 'ポップ', 0.24, 0.3, 0.1, '#e7dcc0', '#c9402e', '#3f6f9f', 1, 2),
        fureeku: line('box', 'フレーク', 0.2, 0.27, 0.07, '#e09a36', '#f6ecd0', '#2f5f8c', 4, 3),
        okaki: line('bag', 'オカキ', 0.22, 0.28, 0.09, '#855b64', '#eadfc8', '#d9a43a', 0, 2),
        setto: line('box', 'セット', 0.26, 0.2, 0.12, '#c9c2a8', '#b03a2e', '#f4eedc', 1),
        // the fridges
        koohii: line('can', 'コーヒー', 0.053, 0.104, 0.053, '#6a4a32', '#e9dcc0', '#b8402c', 0),
        kafeore: line('can', 'カフェ', 0.053, 0.104, 0.053, '#c9b08a', '#6a4a32', '#f1e6cc', 2),
        sooda: line('can', 'ソーダ', 0.066, 0.122, 0.066, '#3f7fae', '#f0eee0', '#d24a3a', 1),
        orenji: line('can', 'オレンジ', 0.066, 0.122, 0.066, '#e58a2e', '#f6eed8', '#3f7f4c', 0),
        gureepu: line('can', 'グレープ', 0.066, 0.122, 0.066, '#385b7f', '#eee6d6', '#e3c15a', 0),
        remon: line('can', 'レモン', 0.066, 0.122, 0.066, '#e6d24a', '#fbf7e0', '#3f8a5a', 2),
        ocha: line('can', 'オチャ', 0.066, 0.122, 0.066, '#4f7a4a', '#f0ead0', '#2c3a2a', 2),
        kokoa: line('can', 'ココア', 0.053, 0.104, 0.053, '#8a5a3a', '#f1e2c0', '#5a2f22', 1),
        biiru: line('can', 'ビール', 0.066, 0.122, 0.066, '#d9c98a', '#f6f0d8', '#8a2f2a', 0),
        chabin: line('bottle', 'ムギ', 0.066, 0.2, 0.066, '#8a6a3a', '#3f6f4a', '#ece4c8', 0, 2, { liquid: '#8a6a3a', cap: '#e9e2c8' }),
        saidaa: line('bottle', 'ミズ', 0.066, 0.2, 0.066, '#bfe0dc', '#3f7fae', '#f6f2e0', 1, 2, { liquid: '#bfe0dc', cap: '#d24a3a' }),
        juusu: line('bottle', 'ユズ', 0.066, 0.2, 0.066, '#e9a03a', '#f4ecd2', '#c9462f', 0, 2, { liquid: '#e9a03a', cap: '#3f7f4c' }),
        miruku: line('carton', 'ミルク', 0.072, 0.2, 0.072, '#eeeade', '#f6f2e4', '#3f7fc0', 0, 2),
        koohiim: line('carton', 'コーヒー', 0.072, 0.2, 0.072, '#c9a57a', '#f2e8cc', '#6a4a32', 1, 2),
        ichigo: line('carton', 'イチゴ', 0.072, 0.2, 0.072, '#e8bbc1', '#fbf3e6', '#d24a5a', 0, 2),
        yooguru: line('cup', 'ヨーグル', 0.07, 0.075, 0.07, '#f1efe6', '#5fa0c8', '#f6f4ea', 1),
        purin: line('cup', 'プリン', 0.075, 0.065, 0.075, '#f0dc9a', '#8a5a2a', '#f8f0d0', 0),
    };
    Object.assign(LINES, {
        // the rack: weekly manga (B5, thick as bricks), fashion monthlies (A4), newspapers
        jumbo: line('mag', 'ジャンボ', 0.182, 0.257, 0.034, '#d9442f', '#f6e7a6', '#1a4063', 0, 0, { hair: '#252c36' }),
        komet: line('mag', 'コメット', 0.182, 0.257, 0.034, '#f0c838', '#fbf3d0', '#c8362c', 1, 1),
        hoshi: line('mag', 'ホシ', 0.182, 0.257, 0.034, '#3f6fb5', '#f4ecc8', '#e2552e', 0, 3),
        robo: line('mag', 'ロボ', 0.182, 0.257, 0.034, '#e9e2cf', '#f6efd8', '#c8362c', 2, 1),
        mirai: line('mag', 'ミライ', 0.182, 0.257, 0.034, '#4f9a7a', '#f6efcf', '#d9442f', 0, 6),
        yume: line('mag', 'ユメ', 0.182, 0.257, 0.034, '#dd9fb0', '#fbf4dc', '#316290', 2, 7),
        moodo: line('mag', 'モード', 0.21, 0.285, 0.013, '#e6d8c6', '#f6f0e0', '#3a3640', 1, 5, { hair: '#3a2a2a', dress: '#b8402c' }),
        shiti: line('mag', 'シティ', 0.21, 0.285, 0.013, '#86a9ba', '#f6f1e0', '#2f4a6a', 0, 6),
        minto: line('mag', 'ミント', 0.21, 0.285, 0.013, '#a9d0b8', '#f8f4e2', '#d9577a', 2, 7),
        ribon: line('mag', 'リボン', 0.21, 0.285, 0.013, '#e9b8c4', '#fbf4e6', '#8a3a5a', 0, 5, { hair: '#6a4a2a', dress: '#4a6a9a' }),
        kaze: line('mag', 'カゼ', 0.21, 0.285, 0.013, '#d9cfa6', '#f6f0dc', '#4f7a5a', 1, 0, { hair: '#2c2a34' }),
        umi: line('mag', 'ウミ', 0.21, 0.285, 0.013, '#3f7fae', '#f4f0de', '#e0b83a', 0, 4),
        neon: line('mag', 'ネオン', 0.21, 0.285, 0.013, '#323943', '#f6e9ee', '#e0527a', 1, 3),
        shinbun: line('news', 'ニュース', 0.2, 0.27, 0.03, '#d9d5c4', '#f1eee2', '#3a3a40'),
        supootsu: line('news', 'スポーツ', 0.2, 0.27, 0.03, '#dcd6c2', '#f1eee2', '#c8362c'),
        // daily goods on the far wall
        tishu: line('box', 'ティシュ', 0.24, 0.1, 0.12, '#b9c9d6', '#f1efe4', '#7a8fb0', 1),
        senzai: line('bottle', 'センザイ', 0.09, 0.24, 0.09, '#d6e2e8', '#4f84ad', '#f1ede0', 1, 2, { liquid: '#d6e2e8', cap: '#e9e2c8' }),
        rooru: line('box', 'ロール', 0.3, 0.22, 0.11, '#e6e2d6', '#f6f2e6', '#9fc0d6', 3),
        shanpuu: line('bottle', 'シャンプ', 0.075, 0.2, 0.075, '#e9c0c8', '#f6eee0', '#b85a7a', 0, 2, { liquid: '#e9c0c8', cap: '#f1ede0' }),
    });
    // the gondola: [bay][shelf] → the lines on it, two or three to a shelf, each a run of
    // facings ('name*n' asks for n of them; otherwise the runs share the shelf). Bays 3 and 4
    // are the ones behind the girl in the view 'akane': their two upper shelves carry the
    // calm, mid-toned lines.
    const GSTOCK = [
        [['poppu', 'fureeku'], ['gamu', 'kyarameru', 'ame'], ['bisuketto', 'choko'], ['raamen', 'udon'], ['poteto', 'koon']],
        [['okaki', 'setto'], ['HANG'], ['rasuku', 'kurakka'], ['tonkotsu', 'yakisoba'], ['chiizu', 'ebi']],
        [['fureeku', 'poppu'], ['ame', 'ramune', 'gamu'], ['kukkii', 'maron'], ['wantan', 'kitsune'], ['karinto', 'wasabi']],
        [['setto', 'okaki'], ['HANG'], ['choko*2', 'rasuku'], ['karee', 'shio'], ['nori', 'mame']],
        [['poppu', 'okaki'], ['kyarameru', 'gamu', 'ramune'], ['pai', 'uehaasu'], ['miso', 'soba'], ['senbei*2', 'arare*3']],
    ];
    const FSTOCK = [
        [['miruku', 'koohiim'], ['ichigo', 'miruku'], ['yooguru', 'purin'], ['purin', 'yooguru'], ['miruku', 'ichigo'], ['koohiim', 'miruku']],
        [['koohii', 'kafeore'], ['kokoa', 'koohii'], ['sooda', 'orenji'], ['gureepu', 'remon'], ['ocha', 'sooda'], ['kafeore', 'kokoa']],
        [['chabin', 'juusu'], ['saidaa', 'chabin'], ['ocha', 'remon'], ['orenji', 'gureepu'], ['juusu', 'saidaa'], ['sooda', 'ocha']],
        [['biiru', 'remon'], ['saidaa', 'juusu'], ['biiru', 'ocha'], ['koohii', 'biiru'], ['chabin', 'saidaa'], ['gureepu', 'orenji']],
    ];
    const PRICES = ['98', '100', '120', '128', '148', '158', '198', '248', '88', '110'];
    // One shelf's facings, packed side by side: each line gets its share of the shelf and
    // what is left over is spread as small gaps. No two neighbours are the same piece: each
    // has its own lean, height, hue and seed; now and then one is gone or has fallen over.
    function fillShelf(seed, names, z0, z1, o = {}) {
        const r = P.rng(seed), m = o.margin ?? 0.03, span = z1 - z0 - 2 * m, per = span / names.length, plan = [];
        let z = 0;
        names.forEach((nm, gi) => {
            const ln = LINES[nm], gap = o.gap ?? (ln.kind === 'bag' ? 0.003 : 0.01), end = per * (gi + 1);
            let n = 0;
            while (n === 0 || (z + ln.w <= span + 0.002 && z + ln.w * 0.6 <= end)) {
                plan.push({ ln, z, gi, i: n });
                z += ln.w + gap;
                n++;
                if (z + ln.w > span + 0.002) break;
            }
        });
        const last = plan[plan.length - 1], extra = Math.max(0, span - (last.z + last.ln.w)) / plan.length;
        return plan.map((q, k) => {
            const ln = q.ln, u = r(), miss = o.miss ?? 0.05, fall = ln.kind === 'bag' || ln.kind === 'tray' || ln.kind === 'hang' ? 0 : o.fall ?? 0.03;
            return {
                ln, z: z0 + m + q.z + ln.w / 2 + extra * (k + 0.5) + (r() - 0.5) * 0.006, dx: 0.012 + r() * 0.03,
                yaw: (r() - 0.5) * (ln.kind === 'bag' ? 0.3 : 0.12), hk: 1 + (r() - 0.5) * (ln.kind === 'bag' ? 0.08 : 0.02), dh: (r() - 0.5) * 12, dl: (r() - 0.5) * 0.05,
                state: u < miss ? 'gone' : u < miss + fall ? 'fallen' : 'up', seed: seed + '/' + q.gi + '/' + q.i, price: PRICES[Math.floor(r() * PRICES.length)], tagc: r(),
            };
        });
    }
    // One shelf stocked as a shop stocks it: every line is a run of the same thing side by
    // side (bags touching, a little squeezed, boxes and cups a few millimetres apart); the runs
    // take turns to grow by one until the shelf is full, and what is left over opens between
    // them. Every facing goes back in rows to the back panel (the gondola paints them), and
    // cups, bowls and small boxes are piled. No run is perfect: its fronts are not in line,
    // one unit is turned, one is pushed back, and now and then one has been taken, so the
    // one behind it shows. One price tag per run, under its middle (tag: its z).
    function faceShelf(seed, names, z0, z1, o = {}) {
        const r = P.rng(seed), m = o.margin ?? 0.02, span = z1 - z0 - 2 * m, between = 0.02;
        const runs = names.map((nm) => {
            const [id, want] = nm.split('*'), ln = LINES[id], k = ln.kind;
            return { ln, fixed: !!want, n: want ? +want : 1, pitch: k === 'bag' ? ln.w * 0.97 : ln.w + (k === 'tray' ? 0.012 : k === 'bowl' ? 0.008 : 0.006) };
        });
        const total = () => runs.reduce((a, q) => a + q.n * q.pitch, 0) + between * (runs.length - 1);
        for (let grew = true; grew;) {
            grew = false;
            for (const q of runs.slice().sort((a, b) => a.n - b.n)) {
                if (q.fixed || q.n >= (o.max ?? 6)) continue;
                q.n++;
                if (total() <= span) {
                    grew = true;
                    break;
                }
                q.n--;
            }
        }
        const slack = Math.max(0, span - total()), out = [];
        let z = z0 + m + slack * (runs.length > 1 ? 0.2 : 0.5);
        runs.forEach((q, gi) => {
            const ln = q.ln, k = ln.kind, zr0 = z, price = PRICES[Math.floor(r() * PRICES.length)], tagc = r();
            const turned = q.n > 2 ? Math.floor(r() * q.n) : -1, back = q.n > 2 ? (turned + 1 + Math.floor(r() * (q.n - 1))) % q.n : -1;
            const gone = r() < (o.miss ?? 0.3) && q.n > 2 ? Math.floor(r() * q.n) : -1;
            const pile = k === 'cup' || k === 'bowl' ? 2 : k === 'box' && ln.h <= 0.07 ? 3 : 1;   // (what fits under the shelf above with a hand's room)
            for (let i = 0; i < q.n; i++) {
                const u = r(), v = r(), w2 = r(), y1 = r(), y2 = r(), t1 = r();
                out.push({
                    ln, z: z + q.pitch / 2 + (u - 0.5) * 0.006, run: gi, i, n: q.n, odd: i === turned,
                    dx: 0.01 + v * 0.016 + (i === back ? 0.035 + w2 * 0.03 : 0),
                    yaw: (y1 - 0.5) * (k === 'bag' ? 0.1 : 0.07) + (i === turned ? (y2 < 0.5 ? -1 : 1) * (k === 'bag' ? 0.17 : 0.2) : 0),
                    hk: 1 + (r() - 0.5) * (k === 'bag' ? 0.05 : 0.01), lean: k === 'bag' ? 0.07 + r() * 0.1 : 0,
                    dh: (r() - 0.5) * 3, dl: (r() - 0.5) * 0.025,
                    state: i === gone ? 'gone' : 'up', pile, top: pile > 1 && t1 < 0.3 ? pile - 1 : pile,
                    seed: seed + '/' + gi + '/' + i, print: 'print/' + ln.kind + '/' + ln.text, price, tagc,
                });
                z += q.pitch;
            }
            out[out.length - q.n].tag = (zr0 + z) / 2;
            z += between + (slack * 0.6) / Math.max(1, runs.length - 1);
        });
        return out;
    }
    // a shelf filled the old way (pegs): one tag for each run of the same line
    function oneTag(items) {
        let a = 0;
        for (let i = 1; i <= items.length; i++) {
            if (i < items.length && items[i].ln === items[a].ln) continue;
            items[a].tag = (items[a].z + items[i - 1].z) / 2;
            a = i;
        }
        return items;
    }
    let STOCK = null;
    function stock() {
        if (STOCK) return STOCK;
        const gond = GSTOCK.map((bay, b) => bay.map((names, l) => {
            const z0 = GON.z0 + b * GON.bay, z1 = z0 + GON.bay;
            if (names[0] === 'HANG') return oneTag(fillShelf(`g${b}/${l}`, ['gumi', 'ameh', 'mameh'], z0, z1, { gap: 0.012, miss: 0.08 }).map((it) => ({ ...it, hang: true })));
            // nothing taken where the girl's head will be; elsewhere a run in three has lost one
            return faceShelf(`g${b}/${l}`, names, z0, z1, { miss: (b >= 3 && l === 4) || (b === 4 && l === 3) ? 0 : 0.3 });
        }));
        // the top shelf beside Akane's head in the 'akane' view: no yellow price flashes there
        for (const b of [3, 4]) for (const it of gond[b][4]) it.quiet = true;
        // one facing sold out bar a cup that has rolled to the back: the shelf's back shows
        const sold = gond[4][3].filter((it) => it.ln === LINES.miso).pop();
        if (sold) sold.state = 'empty';
        const fridge = [];
        for (let i = 0; i < FR.E.length - 1; i++) fridge.push(FSTOCK[i % FSTOCK.length].map((names, l) => fillShelf(`f${i}/${l}`, names, FR.E[i] + 0.05, FR.E[i + 1] - 0.05, { gap: 0.004, margin: 0.012, miss: 0.04, fall: 0 })));
        // the rack (stocked here, not painted yet): a lower tier of manga weeklies (face out, or
        // in piles), an upper tier of fashion monthlies, newspapers in the rail at its foot
        const rr = P.rng('rack'), WEEK = ['jumbo', 'komet', 'hoshi', 'robo', 'mirai', 'yume'], FASH = ['moodo', 'minto', 'shiti', 'neon', 'umi', 'ribon', 'kaze'];   // in this order the pale and the dark covers fall where Riku's shoulders cross the rack
        const rack = { low: [], up: [], news: [] };
        const var1 = () => ({ dl: (rr() - 0.5) * 0.05, dh: (rr() - 0.5) * 10, yaw: (rr() - 0.5) * 0.08, price: PRICES[Math.floor(rr() * PRICES.length)], tagc: rr() });
        for (let z = RACK.z0 + 0.03, k = 0; z < RACK.z1 - 0.2; k++) {
            const u = rr(), ln = LINES[WEEK[(k + Math.floor(rr() * 2)) % WEEK.length]];
            if (u < 0.56) {
                rack.low.push({ type: 'mag', ln, z: z + 0.1, copies: 1 + Math.floor(rr() * 3), seed: 'rl' + k, ...var1() });
                z += 0.2 + rr() * 0.025;
            } else if (u < 0.93) {
                rack.low.push({ type: 'stack', ln, z: z + 0.135, n: 2 + Math.floor(rr() * 3), seed: 'rl' + k, ...var1() });
                z += 0.275 + rr() * 0.03;
            } else z += 0.14;
        }
        for (let z = RACK.z0 + 0.03, k = 0; z < RACK.z1 - 0.22; k++) {
            if (rr() < 0.07) {
                z += 0.12;
                continue;
            }
            // a step of 3 through the 7 titles: the same cover comes round every seventh place
            rr();   // (one throw kept, so the rest of the rack's dice fall as they did)
            rack.up.push({ type: 'mag', ln: LINES[FASH[(k * 3 + 2) % FASH.length]], z: z + 0.108, copies: 2 + Math.floor(rr() * 2), seed: 'ru' + k, ...var1() });
            z += 0.224 + rr() * 0.02;
        }
        for (let z = RACK.z0 + 0.1, k = 0; z < RACK.z1 - 0.3; k++) {
            if (rr() < 0.3) {
                z += 0.3;
                continue;
            }
            rack.news.push({ ln: LINES[k % 3 === 1 ? 'supootsu' : 'shinbun'], z: z + 0.11, seed: 'rn' + k, ...var1() });
            z += 0.232;
        }
        const farw = [fillShelf('fw/0', ['senzai', 'tishu', 'shanpuu', 'rooru', 'senzai', 'tishu', 'rooru', 'shanpuu', 'tishu', 'senzai'], -2, FR.z - 0.1, { gap: 0.012, miss: 0.04, fall: 0 })];
        STOCK = { gond, fridge, rack, farw };
        return STOCK;
    }
    // a line's colours under the light at p
    function spec(c, ln, it, p, k, key, mute = 0) {
        const f = (col) => (mute ? mix(lit(c, col, p, 'front', k), '#b4bfb2', mute) : lit(c, col, p, 'front', k));
        return { ...ln, body: tone(f(ln.body), it.dl, 0, it.dh), label: f(ln.label), accent: tone(f(ln.accent), 0, 0, it.dh * 0.5), ink: f('#2b2a33'), liquid: ln.liquid ? f(ln.liquid) : undefined, cap: ln.cap ? f(ln.cap) : undefined, lit: { key }, turn: (P.h1(P.seedOf(it.seed ?? ln.text), 7) - 0.5) * 44, flash: !it.quiet };
    }

    // ------------------------------------------------------------------ a pillow bag
    // CelPaint.item lays a bag as one flat face, and at the size these stand beside the cast
    // that reads as a card. Here it is a filled bag: a belly between its seals, thickest a
    // third of the way up where the contents settle, thinning to nothing at its two side
    // creases and under the flat, crimped top seal (which is wider than the belly under it:
    // the pinched corners). The silhouette, the print and every tone are laid on that
    // surface, so they turn with it when the bag is seen from the side; the print is laid
    // first and the form's shade and light glazed over it, so the label takes the bag's light.
    //   F: the bag's box (P.frame; its depth is the belly's thickness, its V may lean),
    //   sp: spec(), seed: the unit's own (its slump, its creases). The print comes from the
    //   line alone, so a run of facings shows one design.
    function bagItem(g, F, sp, seed) {
        const s = P.seedOf(seed), ps = P.seedOf('print/' + sp.text), px = F.hpx, tiny = px < 24, big = px >= 58, rich = px >= 78;
        const body = P.C(sp.body), label = P.C(sp.label), accent = P.C(sp.accent), hu = (k) => P.h1(s, k);
        const TOP = 0.9, lw = clamp(px / 55, 0.5, 2.6), wa = clamp(px * 0.012, 0.15, 1), sg = ((sp.lit ?? {}).key ?? 'left') === 'left' ? 1 : -1;
        const fat = (v) => (v >= TOP ? 0 : Math.sqrt(Math.max(0, Math.sin(Math.PI * (0.16 + 0.84 * (v / TOP))))));
        const half = (v) => (v >= TOP ? 0.5 : 0.5 * (0.8 + 0.2 * Math.max(0, Math.sin(Math.PI * (0.12 + 0.88 * (v / TOP)))) ** 0.6));
        const slump = (hu(1) - 0.5) * 0.05, sag = 0.85 + hu(2) * 0.3, lean = (v) => slump * Math.sin(Math.PI * clamp(v));
        // a point on the front (or the back) of the belly: a −1…1 across, v 0…TOP up
        const S = (a, v, back) => {
            const aa = clamp(a, -1, 1), t = fat(v) * Math.max(0, 1 - aa * aa) ** 0.55 * sag;
            return F.p(0.5 + a * half(v) + lean(v), v + 0.07 * aa ** 4 * Math.max(0, 1 - v / TOP) ** 3, 0.5 + (back ? 0.5 : -0.5) * t);
        };
        // a point of the flat seal above it, which tilts and curls a little
        const tilt = (hu(8) - 0.5) * 0.03, curl = (hu(9) - 0.5) * 0.6;
        const Z = (u, v) => F.p(u + lean(v), v + tilt * (u - 0.5) * (v - TOP) * 10, 0.5 + curl * (v - TOP) * 4);
        const paint = (pts, col, a = 1) => {
            P.path(g, pts);
            g.fillStyle = P.css(col, a);
            g.fill();
        };
        // a shape on the belly: its corners in (a, v), its edges following the surface
        const on = (pts, n = 4) => {
            const out = [];
            pts.forEach((p0, i) => {
                const p1 = pts[(i + 1) % pts.length];
                for (let k = 0; k < n; k++) out.push(S(lerp(p0[0], p1[0], k / n), lerp(p0[1], p1[1], k / n)));
            });
            return out;
        };
        const run = (pts, w, col, al = 1, o = {}) => P.stroke(g, pts.map(([a, v]) => S(a, v)), w, col, { seed: s + Math.round(pts[0][0] * 91 + pts[0][1] * 53), alpha: al, t0: o.t0 ?? 0.5, t1: o.t1 ?? 0.2 });
        const asp = (2 * sp.h) / sp.w;   // how many units of a one unit of v is long, on the bag itself
        const disc = (a, v, ra, n = 14) => Array.from({ length: n }, (_, i) => S(a + Math.cos((i / n) * Math.PI * 2) * ra, v + (Math.sin((i / n) * Math.PI * 2) * ra) / asp));

        // the belly's silhouette: all of its front and its back, as the eye sees them
        const cloud = [];
        for (let i = 0; i <= 12; i++) {
            for (let j = 0; j <= 12; j++) {
                const a = -1 + i / 6, v = (TOP * j) / 12;
                cloud.push(S(a, v), S(a, v, true));
            }
        }
        const up0 = F.p(0.5, 0, 0.5), up1 = F.p(0.5, 1, 0.5);
        const edge = P.area(g, P.hull(cloud), body, { seed: s, wob: wa, step: 9, drift: 0.035, dir: Math.atan2(up1[1] - up0[1], up1[0] - up0[0]) + (hu(5) - 0.5) * 0.5, flat: !rich });
        g.save();
        P.path(g, edge);
        g.clip();

        // ---- the print
        const kana = (a0, a1, v0, v1, col, str, rise = 0) => {
            if (tiny) return;
            const n = [...str].length, am = (a0 + a1) / 2;
            if (!big) {
                for (let i = 0; i < 3; i++) {
                    const aa = lerp(a0, a1, i / 3 + 0.05), ab = lerp(a0, a1, (i + 0.75) / 3), vm = (v0 + v1) / 2;
                    P.rule(g, S(aa, vm + rise * (aa - am)), S(ab, vm + rise * (ab - am)), col, Math.max(0.6, px * (v1 - v0) * 0.42), { seed: ps + i, alpha: 0.9, over: 0.3 });
                }
                return;
            }
            const ca = Math.min((a1 - a0) / (n * 1.06), (v1 - v0) * asp * 1.1), a00 = am - (ca * n * 1.06) / 2;
            P.letter(g, str, (i) => {
                const al = a00 + i * ca * 1.06, vt = v1 + rise * (al - am), tl = S(al, vt), tr = S(al + ca, vt + rise * ca), bl = S(al, vt - (v1 - v0));
                return { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] };
            }, { col, w: clamp(px * (v1 - v0) * 0.13, 0.7, 4.5), seed: ps });
        };
        const small = (a0, a1, v, col) => {   // a line of small type
            if (!big) return;
            let a = a0, i = 0;
            while (a < a1 - 0.04) {
                const da = Math.min(a1 - a, (0.08 + P.h1(ps, 300 + i + Math.round(v * 97)) * 0.2) * (a1 - a0));
                P.rule(g, S(a, v), S(a + da * 0.82, v), col, lw * 0.5, { seed: ps + i + Math.round(v * 31), alpha: 0.75, over: 0.2 });
                a += da + 0.05 * (a1 - a0);
                i++;
            }
        };
        const pic = (a, v, ra, kind) => {
            if (kind === 3) {
                const pts = [];
                for (let i = 0; i < 10; i++) {
                    const an = (i / 10) * Math.PI * 2 + 0.3, rr = (i % 2 ? 0.45 : 1) * ra;
                    pts.push(S(a + Math.cos(an) * rr, v + (Math.sin(an) * rr) / asp));
                }
                paint(pts, accent);
                if (rich) paint(disc(a - ra * 0.15, v + (ra * 0.15) / asp, ra * 0.2, 6), tone(accent, 0.2), 0.9);
            } else if (kind === 4) {
                for (let j = 0; j < (rich ? 2 : 1); j++) {
                    const pts = [];
                    for (let i = 0; i <= 8; i++) pts.push([a + (i / 8 - 0.5) * 2 * ra, v - (j * 0.55 * ra) / asp + (Math.sin(i * 1.6 + j) * 0.35 * ra) / asp]);
                    run(pts, Math.max(1, px * (j ? 0.03 : 0.05)), j ? tone(accent, 0.12) : accent, 1, { t0: 0.7, t1: 0.5 });
                }
            } else {
                paint(disc(a, v, ra * 0.9), accent);
                if (!tiny) paint(disc(a - ra * 0.25, v + (ra * 0.25) / asp, ra * 0.3, 7), tone(accent, 0.2));
                if (rich) {
                    paint(disc(a + ra * 0.2, v - (ra * 0.3) / asp, ra * 0.5, 8), mul(accent, 0.84), 0.7);
                    run([[a + ra * 0.1, v + (ra * 0.9) / asp], [a + ra * 0.3, v + (ra * 1.3) / asp]], lw * 0.9, '#4f7a3a', 0.9);
                }
            }
        };
        const dsg = sp.design ?? 0;
        if (dsg === 0) {
            // an oval emblem: the name over a picture, a band at the foot
            paint(disc(0, 0.47, 0.68, 20).map((q, i) => q), label);
            if (!tiny) {
                pic(0, 0.36, 0.26, sp.pic ?? 2);
                kana(-0.52, 0.52, 0.46, 0.62, accent, sp.text);
                if (big) {
                    const rg = disc(0, 0.47, 0.61, 22);
                    for (let i = 0; i < rg.length; i++) P.rule(g, rg[i], rg[(i + 1) % rg.length], accent, lw * 0.45, { seed: ps + i, alpha: 0.6, over: 0.3, taper: false });
                    paint(on([[-1.1, 0.07], [1.1, 0.07], [1.1, 0.15], [-1.1, 0.15]]), tone(body, -0.08), 0.9);
                    small(-0.68, 0.68, 0.11, tone(body, 0.22));
                    small(-0.48, 0.48, 0.8, tone(body, 0.2));
                }
            }
        } else if (dsg === 1) {
            // a band that climbs across it, with the name; two pictures under it
            paint(on([[-1.1, 0.375], [1.1, 0.505], [1.1, 0.745], [-1.1, 0.615]]), label);
            if (!tiny) {
                kana(-0.76, 0.76, 0.45, 0.67, accent, sp.text, 0.06);
                pic(-0.4, 0.22, 0.25, sp.pic ?? 2);
                pic(0.24, 0.2, 0.19, sp.pic ?? 2);
                if (big) {
                    run([[-1.05, 0.378], [0, 0.44], [1.05, 0.502]], lw * 0.7, accent, 0.85, { t0: 0.8, t1: 0.8 });
                    run([[-1.05, 0.618], [0, 0.68], [1.05, 0.742]], lw * 0.7, accent, 0.85, { t0: 0.8, t1: 0.8 });
                    small(-0.72, 0.72, 0.82, tone(body, 0.2));
                    small(0, 0.72, 0.1, tone(body, 0.18));
                }
            }
        } else {
            // the name in a band high up, a big picture under it
            paint(on([[-1.1, 0.6], [1.1, 0.6], [1.1, 0.86], [-1.1, 0.86]]), accent);
            if (!tiny) {
                kana(-0.76, 0.76, 0.64, 0.83, label, sp.text);
                pic(0, 0.32, 0.38, sp.pic ?? 4);
                if (big) {
                    run([[-1.05, 0.6], [0, 0.6], [1.05, 0.6]], lw * 0.6, label, 0.8, { t0: 0.8, t1: 0.8 });
                    small(-0.6, 0.6, 0.52, tone(body, 0.2));
                    small(-0.72, 0.72, 0.1, tone(body, 0.18));
                }
            }
        }
        if (rich && sp.flash !== false && P.h1(ps, 70) < 0.45) {
            // a price flash printed on the pack
            const ca = 0.56, cv = dsg === 2 ? 0.2 : 0.79, ra = 0.2, pts = [];
            for (let i = 0; i < 16; i++) {
                const an = (i / 16) * Math.PI * 2 + P.h1(ps, 91) * 0.4, rr = (i % 2 ? 0.7 : 1) * ra;
                pts.push(S(ca + Math.cos(an) * rr, cv + (Math.sin(an) * rr) / asp));
            }
            paint(pts, '#f1d75a');
            const dg = String(10 + Math.floor(P.h1(ps, 93) * 9) * 10), cw = (ra * 1.15) / dg.length, tl = S(ca - ra * 0.58, cv + (ra * 0.42) / asp), tr = S(ca - ra * 0.58 + cw, cv + (ra * 0.42) / asp), bl = S(ca - ra * 0.58, cv - (ra * 0.42) / asp);
            P.letter(g, dg, { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: '#b03a2e', w: clamp(Math.hypot(bl[0] - tl[0], bl[1] - tl[1]) * 0.14, 0.6, 3), seed: ps + 7 });
        }

        // ---- the form, glazed over the print
        if (!tiny) {
            const dk = mul(body, 0.34), lt = mix(body, '#fffbe8', 0.66), E = 1.2;
            // Every tone's edge is a curve that follows the round of the belly, and each tone is
            // laid in two steps: a straight, single edge would read as the face of a box.
            // The belly turns under: its lower part is out of the tubes' light, most at the
            // sides, and darkest where it stands on the board.
            const under = (k) => {
                const pts = [];
                for (let i = 0; i <= 12; i++) {
                    const a = -E + (2 * E * i) / 12;
                    pts.push(S(a, k * (0.16 + 0.12 * a * a + 0.04 * a * sg) + 0.012 * Math.sin(a * 4 + hu(3) * 6)));
                }
                return pts.concat([S(E, -0.12), S(-E, -0.12)]);
            };
            paint(under(1), dk, 0.2);
            paint(under(0.58), dk, 0.22);
            // the side away from the light, where the next one stands against it: a crescent
            const side = (off) => {
                const pts = [];
                for (let j = 0; j <= 10; j++) {
                    const v = (TOP * j) / 10;
                    pts.push(S(sg * (0.86 + off - 0.38 * Math.sin((Math.PI * v) / TOP) ** 1.3), v));
                }
                return pts.concat([S(sg * E, TOP), S(sg * E, 0)]);
            };
            paint(side(0), dk, 0.17);
            paint(side(0.2), dk, 0.18);
            // the tubes' light on the upper belly, strongest on the shoulder under the seal
            // (long shapes lying along the shoulder: a round one reads as a spotlight)
            const lens = (a0, v0, ra, rv, n = 18) => Array.from({ length: n }, (_, i) => S(a0 + Math.cos((i / n) * Math.PI * 2) * ra, v0 + Math.sin((i / n) * Math.PI * 2) * rv * (1 - 0.35 * Math.cos((i / n) * Math.PI * 2) * sg)));
            paint(lens(-0.2 * sg, 0.69, 0.74, 0.15), lt, 0.1);
            paint(lens(-0.24 * sg, 0.775, 0.66, 0.075), lt, 0.2);
            if (big) {
                // the film's shine, where each bag's own bulge puts it: a streak down the lit
                // shoulder, broken once, and the lit edge
                const ah = -(0.56 + hu(11) * 0.14) * sg, v1 = 0.5 + hu(12) * 0.12, wsh = Math.max(1.1, px * (0.02 + hu(13) * 0.012));
                run([[ah, 0.83], [ah - 0.09 * sg, (0.83 + v1) / 2], [ah - 0.07 * sg, v1]], wsh, mix(body, '#ffffff', 0.85), 0.7, { t0: 0.3, t1: 0.15 });
                run([[ah - 0.06 * sg, v1 - 0.05], [ah - 0.04 * sg, v1 - 0.11 - hu(14) * 0.05]], wsh * 0.8, mix(body, '#ffffff', 0.85), 0.55, { t0: 0.4, t1: 0.2 });
                run([[-0.97 * sg, 0.76], [-0.985 * sg, 0.55], [-0.97 * sg, 0.32]], Math.max(1, px * 0.014), mix(body, '#ffffff', 0.55), 0.8, { t0: 0.4, t1: 0.3 });
                // creases: a few tucks under the seal, a fold from each of its corners, one
                // from the foot; each a dark with a light beside it
                const fold = (a0, v0, a1, v1b, k = 1) => {
                    run([[a0, v0], [(a0 + a1) / 2, (v0 + v1b) / 2], [a1, v1b]], lw * 0.6 * k, mul(body, 0.64), 0.55);
                    run([[a0 - 0.04 * sg, v0], [(a0 + a1) / 2 - 0.04 * sg, (v0 + v1b) / 2], [a1 - 0.04 * sg, v1b]], lw * 0.42 * k, lt, 0.6);
                };
                const nt = rich ? 4 : 2;
                for (let i = 0; i < nt; i++) {
                    const a = -0.66 + (1.32 * (i + 0.2 + hu(30 + i) * 0.6)) / nt;
                    fold(a, 0.893, a + (hu(40 + i) - 0.5) * 0.08, 0.85 - hu(50 + i) * 0.05, 0.9);
                }
                for (const q of [-1, 1]) fold(q * 0.84, 0.885, q * (0.56 - hu(61 + q) * 0.12), 0.8 - hu(63 + q) * 0.04, 1);
                if (rich) {
                    const q = hu(65) < 0.5 ? -1 : 1;
                    fold(q * 0.8, 0.07, q * (0.5 + hu(64) * 0.1), 0.17 + hu(66) * 0.05, 0.9);
                    // a buckle in the film across the belly
                    const vb = 0.3 + hu(70) * 0.12, ab = (hu(71) - 0.5) * 0.3;
                    run([[-0.7 + ab, vb + 0.045], [-0.25 + ab, vb], [0.25 + ab, vb + 0.03], [0.55 + ab, vb + 0.08]], lw * 0.6, lt, 0.4, { t0: 0.2, t1: 0.1 });
                    run([[-0.68 + ab, vb + 0.028], [-0.25 + ab, vb - 0.017], [0.25 + ab, vb + 0.013]], lw * 0.55, mul(body, 0.66), 0.35, { t0: 0.2, t1: 0.1 });
                }
            }
        }
        g.restore();
        // the foot against the board
        if (!tiny) P.stroke(g, [S(-0.9, 0.012), S(0, 0), S(0.9, 0.012)], lw, mul(body, 0.42), { seed: s + 9, alpha: 0.6, t0: 0.5, t1: 0.5 });

        // ---- the top seal: the film gathers into it (the two pinched corners), then the flat
        // crimped strip with its serrated edge
        paint([Z(0, TOP), Z(0.09, TOP), S(-1, TOP - 0.05), S(-1.02, TOP - 0.02)], mul(body, sg > 0 ? 0.9 : 0.72));
        paint([Z(1, TOP), Z(0.91, TOP), S(1, TOP - 0.05), S(1.02, TOP - 0.02)], mul(body, sg > 0 ? 0.72 : 0.9));
        const teeth = tiny ? 2 : big ? 13 : 7, seal = [Z(0, TOP), Z(1, TOP)];
        for (let i = teeth; i >= 0; i--) seal.push(Z(i / teeth, i % 2 ? 0.984 : 1));
        const sc = mix(body, '#fffbe8', 0.2);
        paint(P.wob(seal, s + 2, wa * 0.5, 9), sc);
        if (!tiny) {
            P.rule(g, Z(0.01, TOP + 0.004), Z(0.99, TOP + 0.004), mul(body, 0.6), lw * 0.8, { seed: s + 12, alpha: 0.7, over: 0.2 });
            if (big) {
                const nc = rich ? 15 : 9;
                for (let i = 1; i < nc; i++) P.rule(g, Z(i / nc, TOP + 0.016), Z(i / nc, 0.978), mul(body, 0.74), lw * 0.45, { seed: s + 20 + i, alpha: 0.55, over: 0.2 });
                P.rule(g, Z(0.03, 0.992), Z(0.97, 0.992), mix(body, '#ffffff', 0.6), lw * 0.5, { seed: s + 13, alpha: 0.7, over: 0.2 });
                P.rule(g, Z(0.02, 0.945), Z(0.98, 0.945), mix(body, '#ffffff', 0.5), lw * 0.4, { seed: s + 14, alpha: 0.45, over: 0.2 });
            }
        }
    }

    // ------------------------------------------------------------------ a bag on a peg
    // A clear bag of sweets stapled under a header card. The card is flat; the film under it
    // is not: the sweets lie in a heap at its foot and belly it out, it gathers under the
    // staples, it shines where it turns, and it throws a shadow on the board it hangs clear
    // of. o.wall: how far behind its back that board is, in depths of the frame (omit when
    // nothing stands close behind it).
    function hangItem(g, F, sp, seed, o = {}) {
        const s = P.seedOf(seed), ps = P.seedOf('print/' + sp.text), px = F.hpx, tiny = px < 24, big = px >= 58, rich = px >= 78, hu = (k) => P.h1(s, k);
        const body = P.C(sp.body), label = P.C(sp.label), accent = P.C(sp.accent), head = P.C(sp.head ?? sp.accent);
        const lw = clamp(px / 55, 0.5, 2.6), HB = 0.76, asp = sp.h / sp.w, film = tone(body, 0.12, -0.3);
        const fat = (v) => (v >= HB ? 0 : Math.max(0, Math.sin(Math.PI * 0.86 * (1 - v / HB) ** 1.3)) ** 0.8);
        // a point of the film's front: a −1…1 across, v 0…HB up; it bellies out towards us
        const S = (a, v) => {
            const aa = clamp(a, -1, 1), f = fat(v);
            return F.p(0.5 + a * (0.43 + 0.075 * f), v + 0.06 * aa ** 4 * Math.max(0, 1 - v / 0.3) ** 2, -1.4 * f * Math.max(0, 1 - aa * aa) ** 0.6);
        };
        const paint = (pts, col, al = 1) => {
            P.path(g, pts);
            g.fillStyle = P.css(col, al);
            g.fill();
        };
        const run = (pts, w, col, al = 1, q = {}) => P.stroke(g, pts.map(([a, v]) => S(a, v)), w, col, { seed: s + Math.round(pts[0][0] * 91 + pts[0][1] * 53), alpha: al, t0: q.t0 ?? 0.5, t1: q.t1 ?? 0.2 });
        const disc = (a, v, ra, n = 9) => Array.from({ length: n }, (_, i) => S(a + Math.cos((i / n) * Math.PI * 2) * ra, v + (Math.sin((i / n) * Math.PI * 2) * ra * 0.5) / asp));
        // its shadow on the board
        if (o.wall !== undefined && !tiny) paint([[0.16, -0.05], [1.12, -0.05], [1.1, 0.95], [0.18, 0.95]].map(([u, v]) => F.p(u, v, o.wall)), '#3a3630', 0.2);
        const cloud = [];
        for (let i = 0; i <= 10; i++) for (let j = 0; j <= 10; j++) cloud.push(S(-1 + i / 5, (HB * j) / 10));
        const edge = P.area(g, P.hull(cloud), film, { seed: s, wob: clamp(px * 0.01, 0.15, 0.8), step: 9, flat: true, alpha: 0.95 });
        g.save();
        P.path(g, edge);
        g.clip();
        // the sweets, heaped at the foot, a few caught higher up
        const n = tiny ? 4 : rich ? 15 : 10, balls = [];
        for (let i = 0; i < n; i++) {
            const v = 0.07 + P.h1(ps, i + 20) ** 1.7 * 0.5;
            balls.push([(P.h1(ps, i) - 0.5) * 1.5 * (1 - 0.35 * (v / 0.57)) + (hu(i + 40) - 0.5) * 0.12, v + (hu(i + 60) - 0.5) * 0.03, [accent, label, body][i % 3]]);
        }
        balls.sort((p, q) => q[1] - p[1]);
        for (const [a, v, col] of balls) {
            paint(disc(a, v, 0.23), col);
            if (!tiny) paint(disc(a + 0.06, v - (0.03 * 0.5) / asp, 0.2, 7).slice(2, 7).concat([S(a, v)]), mul(col, 0.8), 0.6);
            if (big) paint(disc(a - 0.07, v + (0.07 * 0.5) / asp, 0.07, 6), tone(col, 0.2), 0.9);
        }
        if (!tiny) {
            const dk = mul(body, 0.36), E = 1.2;
            // the heap bellies the film out: shade under it and on the side away from the
            // light (curved edges, in two steps), the film's own light above the heap
            const under = (k) => {
                const pts = [];
                for (let i = 0; i <= 10; i++) {
                    const a = -E + (2 * E * i) / 10;
                    pts.push(S(a, k * (0.1 + 0.1 * a * a + 0.03 * a)));
                }
                return pts.concat([S(E, -0.1), S(-E, -0.1)]);
            };
            paint(under(1), dk, 0.2);
            paint(under(0.5), dk, 0.2);
            const side = [];
            for (let j = 0; j <= 8; j++) {
                const v = (HB * j) / 8;
                side.push(S(0.9 - 0.3 * fat(v), v));
            }
            paint(side.concat([S(E, HB), S(E, 0)]), dk, 0.2);
            paint([[-0.8, 0.7], [0.5, 0.7], [0.62, 0.6], [-0.2, 0.52], [-0.85, 0.56]].map(([a, v]) => S(a, v)), '#ffffff', 0.16);
            // the shine down the lit side, bowed by the belly; a glint low on the other
            const ah = -(0.58 + hu(11) * 0.1);
            run([[ah + 0.08, 0.7], [ah - 0.04, 0.46], [ah - 0.06, 0.2 + hu(12) * 0.08]], Math.max(0.9, px * 0.032), '#ffffff', 0.6, { t0: 0.3, t1: 0.15 });
            if (big) {
                run([[0.5, 0.2], [0.58, 0.13]], Math.max(0.8, px * 0.018), '#ffffff', 0.5);
                // the film gathers under the staples
                for (let i = 0; i < (rich ? 4 : 2); i++) {
                    const a = -0.6 + (1.2 * (i + 0.2 + hu(30 + i) * 0.6)) / (rich ? 4 : 2), a1 = a + (hu(40 + i) - 0.5) * 0.16, v1 = 0.62 - hu(50 + i) * 0.08;
                    run([[a, 0.75], [(a + a1) / 2, (0.75 + v1) / 2], [a1, v1]], lw * 0.55, mul(body, 0.6), 0.5);
                    run([[a - 0.05, 0.75], [(a + a1) / 2 - 0.05, (0.75 + v1) / 2], [a1 - 0.05, v1]], lw * 0.45, '#ffffff', 0.55);
                }
            }
        }
        g.restore();
        if (!tiny) {
            // the seal at its foot, the shade the card throws on the film
            const fa = S(-0.78, 0.03), fb = S(0.78, 0.03), f0 = F.p(0.5, 0, 0), f1 = F.p(0.5, -0.04, 0), fd = [f1[0] - f0[0], f1[1] - f0[1]];
            paint([fa, fb, [fb[0] + fd[0], fb[1] + fd[1]], [fa[0] + fd[0], fa[1] + fd[1]]], tone(film, 0.05), 0.9);
            P.stroke(g, [S(-0.86, 0.035), S(0, 0.012), S(0.86, 0.035)], lw * 0.8, mul(body, 0.5), { seed: s + 9, alpha: 0.55, t0: 0.5, t1: 0.5 });
            P.rule(g, F.p(0.07, HB - 0.022, -0.1), F.p(0.93, HB - 0.022, -0.1), mul(body, 0.45), lw * 1.1, { seed: s + 8, alpha: 0.4, over: 0 });
        }
        // the header card, flat, in front of the film's top: its word, its hole on the peg
        const wh = -0.2, q = (u0, v0, u1, v1) => [F.p(u0, v0, wh), F.p(u1, v0, wh), F.p(u1, v1, wh), F.p(u0, v1, wh)];
        paint(P.wob(q(0.02, HB - 0.02, 0.98, 1), s + 3, clamp(px * 0.01, 0.15, 0.7), 9), head);
        if (tiny) return;
        const str = sp.text, nc = [...str].length;
        if (big) {
            const cw = Math.min(0.76 / (nc * 1.06), 0.12 * asp * 1.1), u00 = 0.5 - (cw * nc * 1.06) / 2;
            P.letter(g, str, (i) => {
                const u = u00 + i * cw * 1.06, tl = F.p(u, 0.905, wh), tr = F.p(u + cw, 0.905, wh), bl = F.p(u, 0.785, wh);
                return { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] };
            }, { col: label, w: clamp(px * 0.12 * 0.13, 0.7, 4), seed: ps });
            P.rule(g, F.p(0.02, HB - 0.02, wh), F.p(0.98, HB - 0.02, wh), mul(head, 0.62), lw * 0.7, { seed: s + 5, alpha: 0.8, over: 0.2 });
            P.rule(g, F.p(0.03, 0.992, wh), F.p(0.97, 0.992, wh), tone(head, 0.2), lw * 0.5, { seed: s + 6, alpha: 0.8, over: 0.2 });
            // two staples
            for (const u of [0.3, 0.7]) P.rule(g, F.p(u - 0.04, HB + 0.012, wh), F.p(u + 0.04, HB + 0.012, wh), '#d9dcd6', lw * 0.6, { seed: s + 7, alpha: 0.9, over: 0 });
        } else {
            for (let i = 0; i < 2; i++) P.rule(g, F.p(0.18 + i * 0.36, 0.845, wh), F.p(0.44 + i * 0.36, 0.845, wh), label, Math.max(0.6, px * 0.045), { seed: ps + i, alpha: 0.9, over: 0.2 });
        }
        paint(Array.from({ length: 8 }, (_, i) => F.p(0.5 + Math.cos((i / 8) * Math.PI * 2) * 0.07, 0.95 + (Math.sin((i / 8) * Math.PI * 2) * 0.07) / asp, wh)), '#3b3836');
    }

    // ------------------------------------------------------------------ the room
    function shell(g, c) {
        const T = tools(g, c), Z0 = -4, Z1 = FR.z;
        // ---- floor: pale lino in large tiles
        const fl = c.poly([[0, 0, Z0], [FAR, 0, Z0], [FAR, 0, Z1], [0, 0, Z1]]);
        if (fl.length > 2) {
            P.grade(g, fl, [W / 2, c.cy + 40], [W / 2, H + 80], ['#d3d8c6', '#c9ccb8', '#bfc0aa', '#b3b29c'], { seed: 'floor', dir: 0, streak: 1.2, len: 170, bw: 8, drift: 0.022, wob: 0 });
            g.save();
            P.path(g, fl);
            g.clip();
            // the fridges and the tubes in the floor: long soft reflections towards us
            for (let i = 0; i < FR.E.length - 1; i++) {
                const xa = FR.E[i] + 0.06, xb = FR.E[i + 1] - 0.06;
                const far = c.poly([[xa, -0.05, Z1], [xb, -0.05, Z1], [xb, -1.9, Z1], [xa, -1.9, Z1]]);
                const long = c.poly([[xa + 0.05, -0.05, Z1], [xb - 0.05, -0.05, Z1], [xb - 0.08, -3.4, Z1], [xa + 0.08, -3.4, Z1]]);
                if (far.length < 3) continue;
                const top = c.pt([(xa + xb) / 2, 0, Z1]), bot = c.pt([(xa + xb) / 2, -3.4, Z1]);
                P.soft(g, 7, (gg) => {
                    P.veil(gg, long, top, bot, '#e9f7ea', 0.5, 0);
                    P.veil(gg, far, top, c.pt([(xa + xb) / 2, -1.9, Z1]), '#f4fcf2', 0.55, 0.12);
                });
            }
            for (const x of TUBES.rows) for (const z of TUBES.z) {
                const a = c.P({ x, y: 0, z }), b = c.pt([x + 0.8, 0, z]), d = c.pt([x, 0, z + 0.8]);
                if (a.depth < 0.3) continue;
                P.glow(g, a.x, a.y, Math.abs(b[0] - a.x) * 1.3 + 4, Math.abs(d[1] - a.y) * 1.6 + 3, '#fafdf0', 0.3, 'screen');
            }
            // tile joints, ruled to the vanishing point with an unsteady hand
            for (let x = 0; x <= FAR; x += 0.5) T.L3([x, 0, Z0], [x, 0, Z1], '#9c9d89', 0.011, { n: 7, alpha: 0.6, seed: 'jx' + x, max: 3 });
            for (let z = Z0; z <= Z1; z += 0.5) T.L3([0, 0, z], [FAR, 0, z], '#9c9d89', 0.011, { n: 5, alpha: 0.6, seed: 'jz' + z, max: 3 });
            // scuffs and heel marks where people walk
            const r = P.rng('scuffs');
            for (let i = 0; i < 70; i++) {
                const x = 0.55 + r() * 0.9, z = -0.5 + r() * 6.6, dz = 0.05 + r() * 0.35, dx = (r() - 0.5) * 0.12, lightOne = r() < 0.3;
                T.L3([x, 0, z], [x + dx, 0, z + dz], lightOne ? '#e2e5d4' : '#8f907d', 0.008 + r() * 0.012, { alpha: 0.18 + r() * 0.22, seed: 'sc' + i, dry: 0.5, max: 4, min: 0.5 });
            }
            g.restore();
        }
        // ---- ceiling
        const ce = c.poly([[0, CEIL, Z0], [FAR, CEIL, Z0], [FAR, CEIL, Z1], [0, CEIL, Z1]]);
        if (ce.length > 2) {
            P.grade(g, ce, [W / 2, c.cy - 40], [W / 2, -120], ['#b4c0b3', '#c0cabc', '#cdd5c6', '#d8ddce'], { seed: 'ceil', dir: 0, streak: 1.1, len: 160, bw: 8, drift: 0.02, wob: 0 });
            g.save();
            P.path(g, ce);
            g.clip();
            for (let x = 0.35; x <= FAR; x += 0.6) T.L3([x, CEIL, Z0], [x, CEIL, Z1], '#a3ae9f', 0.008, { n: 6, alpha: 0.4, seed: 'cx' + x, max: 2.2 });
            for (let z = Z0; z <= Z1; z += 1.2) T.L3([0, CEIL, z], [FAR, CEIL, z], '#a3ae9f', 0.008, { n: 4, alpha: 0.4, seed: 'cz' + z, max: 2.2 });
            // a few panels replaced or stained over the years: no two the same
            const rc = P.rng('ceil/panels');
            for (let k = 0; k < 11; k++) {
                const x = 0.35 + Math.floor(rc() * 9) * 0.6, z = Z0 + Math.floor(rc() * 8) * 1.2, q = c.poly([[x, CEIL, z], [x + 0.6, CEIL, z], [x + 0.6, CEIL, z + 1.2], [x, CEIL, z + 1.2]]);
                const col = rc() < 0.5 ? '#a9b39e' : '#e1e5d4', al = 0.2 + rc() * 0.16;
                if (q.length > 2) P.area(g, q, col, { seed: 'cp' + k, flat: true, wob: 0.3, alpha: al });
            }
            g.restore();
        }
    }
    // the tubes in their white channels, far ones first
    function tubes(g, c) {
        const T = tools(g, c), list = [];
        TUBES.rows.forEach((x, ri) => TUBES.z.forEach((z, zi) => list.push({ x, z, ri, zi, d: c.dist([x, TUBES.y, z]) })));
        list.sort((a, b) => b.d - a.d);
        for (const t of list) {
            const { x, z } = t, h = TUBES.len / 2;
            if (c.depth([x, CEIL, z - h]) < 0.2 && c.depth([x, CEIL, z + h]) < 0.2) continue;
            const m = c.P({ x, y: CEIL, z });
            if (m.depth > 0.3) P.glow(g, m.x, m.y, 1.5 * m.s, 0.55 * m.s, '#f4faea', 0.42, 'screen', T.ang([x, CEIL, z - h], [x, CEIL, z + h]));
            // the channel: its lit underside and the side that looks at us
            const sx = c.eye[0] < x ? -1 : 1;
            T.Q([[x - 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z + h + 0.04], [x - 0.065, 2.545, z + h + 0.04]], '#eef2e6', { seed: `ch${t.ri}/${t.zi}`, wob: 0.3, flat: true });
            T.Q([[x + sx * 0.065, 2.545, z - h - 0.04], [x + sx * 0.065, 2.545, z + h + 0.04], [x + sx * 0.065, CEIL, z + h + 0.04], [x + sx * 0.065, CEIL, z - h - 0.04]], '#c2cabd', { seed: `cs${t.ri}/${t.zi}`, wob: 0.3, flat: true });
            const zs = c.eye[2] < z ? -1 : 1;
            T.Q([[x - 0.065, 2.545, z + zs * (h + 0.04)], [x + 0.065, 2.545, z + zs * (h + 0.04)], [x + 0.065, CEIL, z + zs * (h + 0.04)], [x - 0.065, CEIL, z + zs * (h + 0.04)]], '#b3bcae', { seed: `ce${t.ri}/${t.zi}`, wob: 0.2, flat: true });
            const s = c.seg([x, TUBES.y, z - h], [x, TUBES.y, z + h]);
            if (!s) continue;
            const w = clamp(0.036 * c.scaleAt([x, TUBES.y, z]), 1.6, 26);
            P.tube(g, s[0], s[1], w, { seed: 'tube' + t.ri + t.zi });
            // the lamp holders at its ends, and the glass gone grey beside them
            if (w > 3) for (const [p, q] of [[s[0], s[1]], [s[1], s[0]]]) {
                const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
                P.rule(g, [p[0] + ux * w * 0.7, p[1] + uy * w * 0.7], [p[0] + ux * w * 2.6, p[1] + uy * w * 2.6], '#7f8a7c', w * 0.85, { alpha: 0.36, wob: 0, dry: 0, over: 0, taper: false, seed: 5 });
                P.rule(g, [p[0] - ux * w * 1.5, p[1] - uy * w * 1.5 - w * 0.25], [p[0] - ux * w * 0.3, p[1] - uy * w * 0.3 - w * 0.25], '#e6eadc', w * 1.6, { wob: 0, dry: 0, over: 0, taper: false, seed: 6 });
                P.rule(g, [p[0] - ux * w * 1.5, p[1] - uy * w * 1.5 + w * 0.6], [p[0] - ux * w * 0.3, p[1] - uy * w * 0.3 + w * 0.6], '#8d978a', Math.max(0.8, w * 0.2), { wob: 0, dry: 0, over: 0, taper: false, seed: 7, alpha: 0.85 });
            }
        }
    }

    // ------------------------------------------------------------------ fittings
    // What else is on the ceiling: an air vent and the dust it blows, a smoke detector, the
    // convex mirror on its arm in the far corner.
    function fittings(g, c) {
        const T = tools(g, c);
        const { x: vx, z: vz, w: vw } = VENT, h = vw / 2, yv = CEIL - 0.004;
        if (c.depth([vx, CEIL, vz]) > 0.5) {
            const m = c.P({ x: vx, y: CEIL, z: vz });
            P.glow(g, m.x, m.y, 0.8 * m.s, 0.24 * m.s, '#6f7a70', 0.22, 'multiply');
            T.Q([[vx - h, yv, vz - h], [vx + h, yv, vz - h], [vx + h, yv, vz + h], [vx - h, yv, vz + h]], '#e1e5d8', { seed: 'vent', flat: true, wob: 0.3 });
            for (let k = 0; k < 6; k++) {
                const zz = vz - h + 0.05 + k * ((vw - 0.1) / 5);
                T.L3([vx - h + 0.04, yv - 0.002, zz], [vx + h - 0.04, yv - 0.002, zz], '#6c756c', 0.024, { seed: 'vent/s' + k, alpha: 0.92, max: 8, min: 0.8, over: 0 });
                T.L3([vx - h + 0.04, yv - 0.002, zz + 0.016], [vx + h - 0.04, yv - 0.002, zz + 0.016], '#f6f8ee', 0.007, { seed: 'vent/l' + k, alpha: 0.85, max: 2.6, min: 0.5, over: 0 });
            }
            const fr = [[vx - h, vz - h], [vx + h, vz - h], [vx + h, vz + h], [vx - h, vz + h]];
            fr.forEach((a, k) => T.L3([a[0], yv - 0.003, a[1]], [fr[(k + 1) % 4][0], yv - 0.003, fr[(k + 1) % 4][1]], k < 2 ? '#8e978c' : '#f4f6ea', 0.008, { seed: 'vent/f' + k, alpha: 0.9, max: 3 }));
            for (const [dx, dz] of [[-1, -1], [1, 1]]) {
                const sc = c.P({ x: vx + dx * (h - 0.03), y: yv - 0.004, z: vz + dz * (h - 0.03) });
                P.dab(g, sc.x, sc.y, 0.022 * sc.s, 0.012 * sc.s, 0, '#7b847b', { seed: 'vent/sc' + dx });
            }
        }
        const sd = c.P({ x: 3.1, y: CEIL - 0.02, z: 6.1 });
        if (sd.depth > 0.5) {
            P.dab(g, sd.x + 0.02 * sd.s, sd.y - 0.012 * sd.s, 0.2 * sd.s, 0.07 * sd.s, 0, '#96a192', { alpha: 0.55, seed: 'sd0' });
            P.dab(g, sd.x, sd.y, 0.15 * sd.s, 0.06 * sd.s, 0, '#eaeddf', { seed: 'sd1' });
            P.dab(g, sd.x, sd.y + 0.014 * sd.s, 0.09 * sd.s, 0.034 * sd.s, 0, '#c4cabb', { seed: 'sd2' });
            P.dab(g, sd.x - 0.03 * sd.s, sd.y - 0.008 * sd.s, 0.05 * sd.s, 0.012 * sd.s, 0, '#ffffff', { seed: 'sd4', alpha: 0.8 });
            P.dab(g, sd.x + 0.04 * sd.s, sd.y + 0.006 * sd.s, 0.016 * sd.s, 0.013 * sd.s, 0, '#c9463c', { seed: 'sd3' });
        }
        const mr = c.P({ x: MIRROR.x, y: MIRROR.y, z: MIRROR.z });
        if (mr.depth > 0.6) {
            const R = MIRROR.r * mr.s, top = c.pt([MIRROR.x, CEIL, MIRROR.z]), circ = (k) => P.oval(mr.x, mr.y, R * k * 0.9, R * k, 22);
            P.rule(g, top, [mr.x, mr.y - R * 0.9], '#59615b', Math.max(1.6, 0.03 * mr.s), { seed: 'mir/arm', over: 0 });
            P.dab(g, top[0], top[1] + 0.012 * mr.s, 0.11 * mr.s, 0.03 * mr.s, 0, '#727b73', { seed: 'mir/plate' });
            P.area(g, circ(1.09), '#474e4a', { seed: 'mir/rim', flat: true, wob: 0.4 });
            P.grade(g, circ(0.97), [mr.x, mr.y - R], [mr.x, mr.y + R], ['#ccd5c8', '#b3bdb0', '#94a094', '#7a857c'], { seed: 'mir/face', dir: 0, streak: 0.5, drift: 0.02, wob: 0.3 });
            g.save();
            P.path(g, circ(0.97));
            g.clip();
            // the store bent in it: the tubes as bright bows, the shelves a dark crescent with
            // a few muted marks of colour, the floor's light under them
            for (const [dy, a, w] of [[-0.6, 0.9, 0.09], [-0.36, 0.75, 0.07], [-0.16, 0.5, 0.05]]) {
                const pts = [];
                for (let k = 0; k <= 8; k++) pts.push([mr.x + (k / 8 - 0.5) * 1.5 * R, mr.y + (dy + 0.5 * (k / 8 - 0.5) ** 2) * R]);
                P.stroke(g, pts, Math.max(1.2, w * R), '#f4f7ec', { seed: 'mir/t' + dy, alpha: a });
            }
            const cr = [];
            for (let k = 0; k <= 10; k++) cr.push([mr.x + (k / 10 - 0.5) * 2 * R, mr.y + (0.12 + 0.34 * (k / 10 - 0.5) ** 2 * 4) * R]);
            for (let k = 10; k >= 0; k--) cr.push([mr.x + (k / 10 - 0.5) * 2 * R, mr.y + (0.5 + 0.2 * (k / 10 - 0.5) ** 2 * 4) * R]);
            P.area(g, cr, '#56605a', { seed: 'mir/sh', flat: true, wob: 0.4, alpha: 0.9 });
            ['#8f7f72', '#6f8894', '#9a9478', '#7d8a70', '#867679', '#9d9a8c'].forEach((col, k) => P.dab(g, mr.x + (k / 5 - 0.5) * 1.25 * R, mr.y + (0.26 + 0.3 * (k / 5 - 0.5) ** 2 * 4) * R, 0.17 * R, 0.11 * R, 0, col, { seed: 'mir/g' + k }));
            P.dab(g, mr.x + 0.1 * R, mr.y + 0.78 * R, 1.1 * R, 0.16 * R, 0, '#c2ccc0', { seed: 'mir/fl', alpha: 0.7 });
            g.restore();
            P.dab(g, mr.x - 0.42 * R, mr.y - 0.52 * R, 0.34 * R, 0.13 * R, -0.7, '#ffffff', { seed: 'mir/hi', alpha: 0.75 });
            const rim = circ(1.04);
            for (let k = 12; k < 18; k++) P.rule(g, rim[k], rim[k + 1], '#98a29a', Math.max(1, 0.05 * R), { seed: 'mir/rl' + k, over: 0.3, alpha: 0.85 });
        }
    }

    // ------------------------------------------------------------------ the gondola
    function gondola(g, c, o = {}) {
        const XE = GON.x0 + (o.dx ?? 0), dx = o.dx ?? 0, mute = o.mute ?? 0, top = !!o.topOnly;
        const T = tools(g, c), S0 = stock().gond, S = dx ? S0.slice().reverse() : S0, eye = c.eye, xf0 = GON.x0 + dx, MID = GON.mid + dx;
        // the shade it throws on the floor at its foot
        const fa = c.pt([xf0, 0, 3]), fb = c.pt([xf0 - 0.42, 0, 3]);
        if (!top) P.veil(g, c.poly([[xf0, 0, GON.z0], [xf0, 0, GON.z1], [xf0 - 0.42, 0, GON.z1], [xf0 - 0.42, 0, GON.z0]]), fa, fb, '#5d5a4c', 0.5, 0);
        const order = [0, 1, 2, 3, 4].sort((a, b) => c.dist([xf0, 0.8, GON.z0 + (b + 0.5) * GON.bay]) - c.dist([xf0, 0.8, GON.z0 + (a + 0.5) * GON.bay]));
        // One unit of a facing on its shelf. Row 0 is the front one; the rows behind it stand
        // in the shelf's shade, each a little out of line with the one in front. Cups, bowls
        // and small boxes are piled; a bag leans back on the one behind it.
        const SHADE = [1, 0.66, 0.52, 0.44], rowPitch = (ln) => ln.d + (ln.kind === 'bag' ? 0.012 : 0.016);
        const onShelf = (it, xf, y, row, lying = false) => {
            const ln = it.ln, bag = ln.kind === 'bag', hs = P.seedOf(it.seed) + row * 131, hv = (k) => P.h1(hs, k);
            const th = it.yaw + (row ? (hv(1) - 0.5) * 0.14 : 0), w = ln.w, d = ln.d, h = ln.h * ((it.hk ?? 1) + (row && bag ? 0.02 + hv(2) * 0.05 : 0));
            const eu = [-Math.sin(th), 0, -Math.cos(th)], ew = [Math.cos(th), 0, -Math.sin(th)];
            const cf = [xf + it.dx + row * rowPitch(ln), y + 0.004, it.z + (row ? (hv(3) - 0.5) * 0.016 : 0)];
            if (c.depth(cf) < 0.22) return;
            const Wv = [ew[0] * d, 0, ew[2] * d];
            // what it stands on goes dark round its foot
            if (row === 0 && !dx && eye[1] > y) {
                const sh = c.poly([[cf[0] - 0.006, y + 0.002, it.z + w * 0.58], [cf[0] - 0.006, y + 0.002, it.z - w * 0.58], [cf[0] + d * 0.9, y + 0.002, it.z - w * 0.5], [cf[0] + d * 0.9, y + 0.002, it.z + w * 0.5]]);
                if (sh.length > 2) {
                    P.path(g, sh);
                    g.fillStyle = 'rgba(46,43,38,0.36)';
                    g.fill();
                }
            }
            const pile = lying ? 1 : row ? it.pile ?? 1 : it.top ?? 1;
            for (let j = 0; j < pile; j++) {
                const yj = cf[1] + j * (h + 0.002), sx = j ? (hv(10 + j) - 0.5) * 0.012 : 0, sz = j ? (hv(20 + j) - 0.5) * 0.012 : 0;
                let o, U, V;
                if (lying) {
                    o = [cf[0] - (eu[0] * h) / 2, yj + w, cf[2] - (eu[2] * h) / 2];
                    U = [0, -w, 0];
                    V = [eu[0] * h, 0, eu[2] * h];
                } else {
                    o = [cf[0] + sx - (eu[0] * w) / 2, yj, cf[2] + sz - (eu[2] * w) / 2];
                    U = [eu[0] * w, 0, eu[2] * w];
                    V = bag ? [(it.lean ?? 0.1) * h * (row ? 1.15 : 1), h, 0] : [0, h, 0];
                }
                const F = P.frame(c, o, U, V, Wv);
                if (T.out(F)) continue;
                const sp = spec(c, ln, it, [cf[0], yj + h * 0.5, it.z], SHADE[Math.min(row, 3)], 'left', mute);
                // a round label faces front, give or take; the odd one of a run is turned away
                sp.turn = (hv(7 + j) - 0.5) * (row ? 40 : 14) + (it.odd && !row ? 34 : 0);
                if (bag) bagItem(g, F, sp, it.seed + '/r' + row + dx);
                else P.item(g, F, sp, (ln.kind === 'tray' || !it.print ? it.seed + '/r' + row : it.print) + dx);
            }
        };
        // a clear plastic divider where one line ends and the next begins
        const divider = (a, b, xf, y) => {
            const sg = Math.sign(b.z - a.z) || 1, zd = (a.z + (sg * a.ln.w) / 2 + b.z - (sg * b.ln.w) / 2) / 2, h = 0.06, d = 0.2;
            if (c.depth([xf, y, zd]) < 0.25) return;
            const q = c.poly([[xf + 0.006, y, zd], [xf + d, y, zd], [xf + d, y + h, zd], [xf + 0.006, y + h, zd]]);
            if (q.length < 3) return;
            P.path(g, q);
            g.fillStyle = 'rgba(226,232,220,0.3)';
            g.fill();
            T.L3([xf + 0.006, y + h, zd], [xf + d, y + h, zd], '#eef1e4', 0.004, { seed: 'dv' + zd.toFixed(3) + y, alpha: 0.75, max: 2.2, min: 0.6 });
            T.L3([xf + 0.006, y, zd], [xf + 0.006, y + h, zd], '#f6f8ee', 0.005, { seed: 'dvf' + zd.toFixed(3) + y, alpha: 0.9, max: 2.6, min: 0.7 });
        };
        // a shelf-talker clipped on the rail: «recommended», and its price
        const talker = (xr, y, zt) => {
            const xt = xr - 0.006, w = 0.12, y1 = y + 0.012, y0 = y - 0.1, za = zt + w / 2, zb = zt - w / 2;
            if (c.depth([xt, y, za]) < 0.25 || c.depth([xt, y, zb]) < 0.25) return;
            T.Q([[xt, y0, za], [xt, y0, zb], [xt, y1, zb], [xt, y1, za]], T.L('#c9402e', [xt, y, zt]), { seed: 'talker', wob: 0.35, drift: 0.02 });
            T.Q([[xt - 0.001, y1 - 0.042, za - 0.006], [xt - 0.001, y1 - 0.042, zb + 0.006], [xt - 0.001, y1 - 0.006, zb + 0.006], [xt - 0.001, y1 - 0.006, za - 0.006]], T.L('#f4ecd2', [xt, y, zt]), { seed: 'talker/b', flat: true, wob: 0.3 });
            T.text3('オススメ', [xt - 0.002, y1 - 0.009, za - 0.01], [0, 0, -0.023], [0, -0.03, 0], '#a8322a', { seed: 'talker/t' });
            T.text3('128円', [xt - 0.002, y1 - 0.052, za - 0.014], [0, 0, -0.021], [0, -0.04, 0], '#fff4dc', { seed: 'talker/p', gap: 0.1 });
            T.L3([xt, y0, za], [xt, y0, zb], '#6a2018', 0.005, { seed: 'talker/l', alpha: 0.8, max: 2.5 });
            T.L3([xt, y1, za], [xt, y1, zb], '#e88a78', 0.004, { seed: 'talker/h', alpha: 0.8, max: 2 });
        };
        const bay = (b) => {
            const z0 = GON.z0 + b * GON.bay, z1 = z0 + GON.bay, zm = (z0 + z1) / 2;
            if (c.depth([xf0, 1, z0]) < 0.15 && c.depth([xf0, 1, z1]) < 0.15) return;
            const along = T.ang([xf0, 1, z0], [xf0, 1, z1]);
            // the back panel, in the shade of the shelves
            T.Q([[MID, 0.1, z0], [MID, 0.1, z1], [MID, GON.top, z1], [MID, GON.top, z0]], T.L('#5c574c', [MID, 0.8, zm]), { seed: 'g/back' + b, drift: 0.05, dir: along });
            // the slotted upright at the back, between this bay and the next
            const zu = eye[2] < zm ? z1 : z0;
            T.Q([[MID - 0.012, 0.1, zu - 0.016], [MID - 0.012, 0.1, zu + 0.016], [MID - 0.012, GON.top, zu + 0.016], [MID - 0.012, GON.top, zu - 0.016]], T.L('#9a968a', [MID, 0.8, zu]), { seed: 'g/up' + b, wob: 0.3, flat: true });
            T.L3([MID, GON.top, z0], [MID, GON.top, z1], T.L('#cfccbc', [MID, GON.top, zm]), 0.014, { seed: 'g/cap' + b, n: 3, max: 5 });
            for (let l = top ? 4 : 0; l < 5; l++) {
                const y = GON.Y[l], xf = l === 0 ? xf0 : xf0 + 0.04, yUp = l < 4 ? GON.Y[l + 1] : null, items = S[b][l];
                if (yUp !== null && eye[1] < yUp - 0.03) T.Q([[xf0 + 0.04, yUp - 0.03, z0], [xf0 + 0.04, yUp - 0.03, z1], [MID, yUp - 0.03, z1], [MID, yUp - 0.03, z0]], T.L('#7c786b', [xf0, yUp, zm], 'under', 1.5), { seed: `g/un${b}/${l}`, flat: true, wob: 0.3 });
                if (eye[1] > y) T.Q([[xf, y, z0], [xf, y, z1], [MID, y, z1], [MID, y, z0]], T.L('#a9a595', [xf, y, zm], 'top', 0.8), { seed: `g/deck${b}/${l}`, flat: true, wob: 0.3 });
                const far1st = items.slice().sort((p, q) => c.dist([xf, y, q.z]) - c.dist([xf, y, p.z]));
                if (items[0] && items[0].hang) {
                    // a peg rail under the shelf above: bags hanging in a row, small boxes below
                    const yr = yUp - 0.05;
                    T.L3([xf + 0.06, yr, z0 + 0.02], [xf + 0.06, yr, z1 - 0.02], '#d9d6c8', 0.012, { seed: `g/peg${b}`, n: 2 });
                    for (const it of far1st) {
                        if (it.state === 'gone') continue;
                        const ln = it.ln, o = [xf + 0.03 + it.dx * 0.5, yr - ln.h - 0.004, it.z + ln.w / 2];
                        if (c.depth(o) < 0.22) continue;
                        // each hook holds a few, one behind the other
                        const hs = P.seedOf(it.seed);
                        for (let r = 1 + Math.floor(P.h1(hs, 5) * 2); r >= 0; r--) {
                            const sw = Math.sin((it.yaw + (r ? (P.h1(hs, 6 + r) - 0.5) * 0.5 : 0)) * 0.3) * ln.h;
                            const F = P.frame(c, [o[0] + r * 0.026, o[1] + (r ? (P.h1(hs, 9 + r) - 0.5) * 0.008 : 0), o[2]], [0, 0, -ln.w], [sw, ln.h, 0], [ln.d, 0, 0]);
                            if (!T.out(F)) hangItem(g, F, spec(c, ln, it, [o[0], yr - 0.08, it.z], [0.96, 0.7, 0.56][r], 'left'), it.seed + '/h' + r);
                        }
                    }
                } else {
                    // every facing goes back in rows to the back panel; a divider stands where
                    // one line ends and the next begins; all of it laid from the far to the near
                    const ents = [], deep = MID - xf - 0.004;
                    let prev = null;
                    for (const it of items.slice().sort((p, q) => p.z - q.z)) {
                        if (prev && prev.ln !== it.ln && l > 0 && l < 4 && !top) ents.push({ div: [prev, it], d: c.dist([xf + 0.1, y, (prev.z + it.z) / 2]) });
                        prev = it;
                        const pitch = rowPitch(it.ln), rows = top ? 1 : clamp(Math.floor((deep - it.dx - it.ln.d) / pitch) + 1, 1, 4);
                        if (it.state === 'empty') {
                            ents.push({ it: { ...it, dx: 0.03 }, row: Math.min(2, rows - 1), lying: true, d: c.dist([xf + 0.25, y, it.z]) });
                            continue;
                        }
                        for (let row = it.state === 'gone' ? 1 : 0; row < rows; row++) ents.push({ it, row, d: c.dist([xf + it.dx + row * pitch + it.ln.d / 2, y + it.ln.h / 2, it.z]) });
                    }
                    ents.sort((p, q) => q.d - p.d);
                    for (const e of ents) {
                        if (e.div) divider(e.div[0], e.div[1], xf, y);
                        else onShelf(e.it, xf, y, e.row, e.lying);
                    }
                }
                // the soft shadow of the shelf above over the tops of the stock
                if (yUp !== null) {
                    const ys = yUp - 0.034, xs = xf + 0.035, a = c.pt([xs, ys, zm]), bb = c.pt([xs, ys - 0.17, zm]);
                    P.veil(g, c.poly([[xs, ys, z0], [xs, ys, z1], [xs, ys - 0.17, z1], [xs, ys - 0.17, z0]]), a, bb, '#24211e', 0.62, 0, { mid: 0.3 });
                }
                // the price rail: off-white enamel, a light cut in along its top, a dark under it
                const xr = xf - 0.004, ya = y - 0.04, yb = y + 0.006;
                T.Q([[xr, yb, z0], [xr, yb, z1], [xr, ya, z1], [xr, ya, z0]], T.L('#e6e3d3', [xr, y, zm]), { seed: `g/lip${b}/${l}`, wob: 0.35, streak: 0.7, drift: 0.02, dir: along, len: 60, bw: 3 });
                T.L3([xr, yb, z0], [xr, yb, z1], T.L('#fbfaf0', [xr, y, zm]), 0.007, { seed: `g/lt${b}/${l}`, n: 3, alpha: 0.95, max: 4 });
                T.L3([xr, ya, z0], [xr, ya, z1], '#5f5c50', 0.008, { seed: `g/ld${b}/${l}`, n: 3, alpha: 0.85, max: 4 });
                // one paper tag for each line, under the middle of its run of facings
                for (const it of items) {
                    if (it.tag == null) continue;
                    const zc = it.tag, tw = 0.023, xt = xr - 0.003, hh = P.h1(P.seedOf(it.seed), 3);
                    if (hh > 0.965) continue;   // a tag gone: the bare rail
                    // now and then one sits crooked in the rail
                    const ra = hh < 0.24 ? (hh / 0.24 - 0.5) * 0.36 : 0, cs = Math.cos(ra), sn = Math.sin(ra);
                    const K = (dz, dy) => c.P({ x: xt, y: y - 0.004 + dz * sn + dy * cs, z: zc + dz * cs - dy * sn });
                    const tl = K(tw, 0), tr = K(-tw, 0), bl = K(tw, -0.031), br = K(-tw, -0.031);
                    if (tl.depth < 0.2 || tr.depth < 0.2 || Math.max(tl.x, tr.x) < -20 || Math.min(tl.x, tr.x) > W + 20) continue;
                    const sale = !it.quiet && it.tagc >= 0.85, tc = it.quiet || it.tagc < 0.6 ? '#f6f3e7' : sale ? '#e6aea5' : '#f1da6c', hp = bl.y - tl.y, bx = bl.x - tl.x;
                    P.area(g, [[tl.x, tl.y], [tr.x, tr.y], [br.x, br.y], [bl.x, bl.y]], T.L(tc, [xt, y, zc]), { seed: it.seed + 't', wob: 0.25, flat: true });
                    if (sale && hp > 9) P.area(g, [[tl.x, tl.y], [tr.x, tr.y], [tr.x + (br.x - tr.x) * 0.26, tr.y + (br.y - tr.y) * 0.26], [tl.x + bx * 0.26, tl.y + hp * 0.26]], T.L('#c9463c', [xt, y, zc]), { seed: it.seed + 'tb', wob: 0.2, flat: true });
                    if (hp > 11) {
                        const n = it.price.length + (hp > 30 ? 1 : 0), ux = (tr.x - tl.x) / (n * 1.08 + 0.3), uy = (tr.y - tl.y) / (n * 1.08 + 0.3), t0 = sale ? 0.32 : 0.14, th = sale ? 0.56 : 0.66;
                        P.letter(g, it.price + (hp > 30 ? '円' : ''), { o: [tl.x + ux * 0.25 + bx * t0, tl.y + uy * 0.25 + hp * t0], u: [ux, uy], v: [bx * th, hp * th] }, { col: sale ? '#7a2a26' : '#3a3a42', w: clamp(hp * 0.075, 0.6, 2.4), seed: it.seed });
                        if (hp > 22 && !sale) P.rule(g, [tl.x + (tr.x - tl.x) * 0.12 + bx * 0.9, tl.y + (tr.y - tl.y) * 0.12 + hp * 0.9], [tl.x + (tr.x - tl.x) * (0.4 + hh * 0.4) + bx * 0.9, tl.y + (tr.y - tl.y) * (0.4 + hh * 0.4) + hp * 0.9], '#8a8a86', Math.max(0.6, hp * 0.04), { seed: it.seed + 'u', alpha: 0.8, dry: 0.3 });
                    } else if (hp > 4) P.rule(g, [lerp(tl.x, tr.x, 0.2), (tl.y + bl.y) / 2], [lerp(tl.x, tr.x, 0.8), (tr.y + br.y) / 2], '#4a4a50', Math.max(0.6, hp * 0.22), { seed: 3, alpha: 0.8 });
                }
                // where two lengths of rail meet
                T.L3([xr - 0.001, ya, z1], [xr - 0.001, yb, z1], '#8c897c', 0.006, { seed: `g/lj${b}/${l}`, alpha: 0.8, max: 2.5 });
                if (!dx && b === 4 && l === 3) {
                    const sb = items.filter((it) => it.ln === LINES.soba);
                    if (sb.length > 1) talker(xr, y, (sb[0].z + sb[1].z) / 2);
                }
                // a wire fence in front of the bags
                if (l === 0 || l === 4) {
                    for (const dy of [0.045, 0.085]) T.L3([xr - 0.004, y + dy, z0 + 0.01], [xr - 0.004, y + dy, z1 - 0.01], '#f4f2e6', 0.005, { seed: `g/w${b}/${l}/${dy}`, n: 3, alpha: 0.92, min: 0.8, max: 3.2, dry: 0.05 });
                    for (let z = z0 + 0.03; z < z1; z += 0.14) T.L3([xr - 0.004, y, z], [xr - 0.004, y + 0.085, z], '#e9e7da', 0.004, { seed: `g/wp${b}/${l}/${z.toFixed(2)}`, alpha: 0.9, min: 0.7, max: 2.6 });
                }
            }
            if (top) return;
            // the kick plate
            T.Q([[xf0 + 0.02, 0, z0], [xf0 + 0.02, 0, z1], [xf0 + 0.02, 0.1, z1], [xf0 + 0.02, 0.1, z0]], T.L('#6a665a', [xf0, 0.05, zm]), { seed: 'g/kick' + b, drift: 0.04, dir: along, wob: 0.4 });
            T.L3([xf0 + 0.02, 0.1, z0], [xf0 + 0.02, 0.1, z1], '#3d3a33', 0.012, { seed: 'g/kl' + b, n: 3, alpha: 0.8 });
        };
        // the end panel that looks at us, if any: a pegboard of sweets
        const endPanel = (z, near) => {
            T.Q([[XE, 0, z], [XE + 0.9, 0, z], [XE + 0.9, GON.top, z], [XE, GON.top, z]], T.L('#d9d6c6', [MID, 0.8, z], 'side', 1.1), { seed: 'g/end' + z, drift: 0.03, dir: Math.PI / 2 });
            if (!near) return;
            const r = P.rng('endpegs'), names = ['gumi', 'ameh', 'mameh'];
            for (let row = 0; row < 3; row++) {
                const yt = 1.36 - row * 0.27;
                for (let i = 0; i < 6; i++) {
                    const ln = LINES[names[(i + row) % 3]], x = XE + 0.07 + i * 0.135 + (r() - 0.5) * 0.01;
                    if (r() < 0.1) continue;
                    const o = [x, yt - ln.h, z - 0.035], it = { dl: (r() - 0.5) * 0.05, dh: (r() - 0.5) * 12 };
                    T.L3([x + ln.w / 2, yt - 0.008, z], [x + ln.w / 2, yt - 0.012, z - 0.05], '#4a4842', 0.006, { seed: 'pg' + row + i });
                    // two on the peg: the one behind shows a sliver of itself
                    const F1 = P.frame(c, [o[0] + 0.012, o[1] + 0.004, o[2] + 0.014], [ln.w, 0, 0], [0, ln.h, 0], [0, 0, ln.d]);
                    if (!T.out(F1) && r() < 0.75) hangItem(g, F1, spec(c, ln, it, [x, yt, z], 0.72, 'left'), 'endpeg/b' + row + '/' + i, { wall: 1 });
                    const F = P.frame(c, o, [ln.w, 0, 0], [0, ln.h, 0], [0, 0, ln.d]);
                    if (!T.out(F)) hangItem(g, F, spec(c, ln, it, [x, yt, z], 1, 'left'), 'endpeg' + row + '/' + i, { wall: 1.75 });
                }
            }
            const a = c.pt([XE + 0.06, 1.47, z - 0.004]), b2 = c.pt([XE + 0.14, 1.47, z - 0.004]), d = c.pt([XE + 0.06, 1.39, z - 0.004]);
            T.Q([[XE + 0.03, 1.385, z - 0.003], [XE + 0.5, 1.385, z - 0.003], [XE + 0.5, 1.48, z - 0.003], [XE + 0.03, 1.48, z - 0.003]], '#c9473a', { seed: 'endhead', flat: true, wob: 0.4 });
            P.letter(g, 'オカシ', { o: a, u: [b2[0] - a[0], b2[1] - a[1]], v: [d[0] - a[0], d[1] - a[1]] }, { col: '#f6eeda', w: clamp((d[1] - a[1]) * 0.12, 0.8, 5), seed: 'okashi', gap: 0.2 });
        };
        if (eye[2] > GON.z1 && !top) endPanel(GON.z1, false);
        for (const b of order) bay(b);
        if (top) return;
        if (eye[2] < GON.z0) endPanel(GON.z0, true);
        // the far end's corner post
        T.Q([[xf0 + 0.02, 0, GON.z1 - 0.035], [xf0 + 0.02, 0, GON.z1], [xf0 + 0.02, GON.top + 0.02, GON.z1], [xf0 + 0.02, GON.top + 0.02, GON.z1 - 0.035]], T.L('#d2cfc0', [xf0, 0.8, GON.z1]), { seed: 'g/post', flat: true, wob: 0.25 });
        T.L3([xf0 + 0.019, 0, GON.z1], [xf0 + 0.019, GON.top + 0.02, GON.z1], '#7f7c6f', 0.006, { seed: 'g/postd', n: 3, alpha: 0.85, max: 3 });
        T.L3([xf0 + 0.019, 0, GON.z1 - 0.035], [xf0 + 0.019, GON.top + 0.02, GON.z1 - 0.035], '#f2f0e4', 0.005, { seed: 'g/postl', n: 3, alpha: 0.85, max: 2.6 });
        for (let y = 0.2; y < GON.top; y += 0.1) T.L3([xf0 + 0.018, y, GON.z1 - 0.022], [xf0 + 0.018, y + 0.035, GON.z1 - 0.022], '#6f6c60', 0.006, { seed: 'g/slot' + y.toFixed(1), alpha: 0.8, max: 2.6, min: 0.6, over: 0 });
    }

    // ------------------------------------------------------------------ what hangs
    // Things on a wire, a thread or a hook: each painted once in its own sprite, at rest, and
    // laid over the painting every frame turned about its hanging point (live(), o.gust).
    //   { key, px, py (the hanging point on screen), box, amp (radians at gust 1),
    //     flut (share of amp that flutters), w, ph (the flutter's speed and phase), paint(g) }
    const HANGERS = {};
    function hangers(view) {
        if (HANGERS[view]) return HANGERS[view];
        const c = cam(view), list = [], xr = GON.x0 + 0.036;
        const add = (key, pivot, pts, amp, flut, paint) => {
            const pp = c.P({ x: pivot[0], y: pivot[1], z: pivot[2] });
            if (pp.depth < 0.3 || pts.some((p) => c.depth(p) < 0.3)) return;
            const bb = P.bbox(pts.concat([pivot]).map((p) => c.pt(p))), pad = 16;
            const box = { x: Math.floor(bb.x - pad), y: Math.floor(bb.y - pad), w: Math.ceil(bb.w + 2 * pad), h: Math.ceil(bb.h + 2 * pad) };
            if (box.x > W || box.y > H || box.x + box.w < 0 || box.y + box.h < 0) return;
            const sd = P.seedOf('hang/' + key);
            list.push({ key, px: pp.x, py: pp.y, box, amp, flut, w: 9 + 7 * P.h1(sd, 1), ph: 6.3 * P.h1(sd, 2), paint: (g) => paint(g, tools(g, c)) });
        };
        if (view !== 'riku') {
            // the aisle sign over the gondola's far end, on two wires from the ceiling
            {
                const { x0, x1, y0, y1, z } = SIGN, xm = (x0 + x1) / 2;
                add('sign', [xm, CEIL, z], [[x0, y0 - 0.02, z], [x1, y0 - 0.02, z], [x1, CEIL, z], [x0, CEIL, z], [x0, y0, z + 0.03], [x1, y0, z + 0.03]], 0.028, 0.3, (g, T) => {
                    for (const x of [x0 + 0.07, x1 - 0.07]) {
                        T.L3([x, y1, z + 0.01], [x, CEIL, z + 0.01], '#7d867c', 0.005, { seed: 'sign/w' + x, max: 2.4, min: 0.8, over: 0 });
                        const hk = c.P({ x, y: y1, z: z + 0.01 });
                        P.dab(g, hk.x, hk.y, 0.03 * hk.s, 0.022 * hk.s, 0, '#5d655f', { seed: 'sign/h' + x });
                    }
                    T.Q([[x0, y0, z], [x1, y0, z], [x1, y0, z + 0.025], [x0, y0, z + 0.025]], '#8e9384', { seed: 'sign/u', flat: true, wob: 0.3 });
                    T.Q([[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], T.L('#ebe6d2', [xm, y0, z - 0.4]), { seed: 'sign/b', drift: 0.025, dir: 0, streak: 0.8, wob: 0.45 });
                    T.Q([[x0, y1 - 0.042, z - 0.001], [x1, y1 - 0.042, z - 0.001], [x1, y1, z - 0.001], [x0, y1, z - 0.001]], T.L('#5f9a86', [xm, y1, z - 0.4]), { seed: 'sign/s', flat: true, wob: 0.35 });
                    T.L3([x0, y1 - 0.05, z - 0.002], [x1, y1 - 0.05, z - 0.002], '#d2a640', 0.008, { seed: 'sign/m', alpha: 0.95, max: 4, n: 2 });
                    // the aisle's number in a disc, the word, what else is down this aisle
                    const dc = [x0 + 0.085, y0 + 0.118, z - 0.002];
                    T.Q(T.ring(dc, [0.052, 0, 0], [0, 0.052, 0], 18), '#b8402c', { seed: 'sign/d', flat: true, wob: 0.3 });
                    T.text3('3', [dc[0] - 0.028, dc[1] + 0.036, z - 0.003], [0.056, 0, 0], [0, -0.072, 0], '#f6eeda', { seed: 'sign/3', wk: 0.15 });
                    T.text3('オカシ', [x0 + 0.165, y1 - 0.066, z - 0.003], [0.1, 0, 0], [0, -0.105, 0], '#8a2f26', { seed: 'sign/t', gap: 0.14, wk: 0.14 });
                    T.text3('スナック カップメン', [x0 + 0.165, y0 + 0.052, z - 0.003], [0.027, 0, 0], [0, -0.032, 0], '#4a5a56', { seed: 'sign/t2', gap: 0.1 });
                    T.Q([[x1 - 0.085, y0 + 0.15, z - 0.002], [x1 - 0.025, y0 + 0.15, z - 0.002], [x1 - 0.055, y0 + 0.09, z - 0.002]], '#5f9a86', { seed: 'sign/a', flat: true, wob: 0.3 });
                    T.L3([x0, y1, z - 0.002], [x1, y1, z - 0.002], '#f8f6ea', 0.006, { seed: 'sign/l1', alpha: 0.9, max: 3 });
                    T.L3([x0, y0, z - 0.002], [x1, y0, z - 0.002], '#6f7468', 0.008, { seed: 'sign/l2', alpha: 0.9, max: 3.5 });
                    T.L3([x1, y0, z - 0.002], [x1, y1, z - 0.002], '#a9ad9c', 0.005, { seed: 'sign/l3', alpha: 0.8, max: 2.5 });
                });
            }
            // a clip strip of sweets hooked over the top rail at the far corner
            {
                const z = GON.z1 - 0.06, x = xr - 0.02, yt = GON.Y[4] - 0.04, names = ['gumi', 'mameh', 'ameh'];
                add('strip', [x, yt, z], [[x, yt + 0.05, z + 0.075], [x, yt + 0.05, z - 0.075], [x, yt - 0.57, z - 0.075], [x, yt - 0.57, z + 0.075]], 0.085, 0.25, (g, T) => {
                    T.L3([x, yt + 0.012, z], [x, yt - 0.53, z], '#e9e6d8', 0.016, { seed: 'strip/s', n: 3, max: 12, over: 0 });
                    T.L3([x - 0.001, yt + 0.012, z + 0.006], [x - 0.001, yt - 0.53, z + 0.006], '#fbfaf0', 0.004, { seed: 'strip/l', n: 3, alpha: 0.8, max: 3 });
                    T.L3([x, yt + 0.01, z], [x + 0.014, yt + 0.046, z], '#c9c6b8', 0.008, { seed: 'strip/h', max: 5 });
                    T.Q([[x - 0.002, yt - 0.05, z + 0.042], [x - 0.002, yt - 0.05, z - 0.042], [x - 0.002, yt + 0.004, z - 0.042], [x - 0.002, yt + 0.004, z + 0.042]], T.L('#c9402e', [x, yt, z]), { seed: 'strip/hd', flat: true, wob: 0.3 });
                    T.text3('100円', [x - 0.003, yt - 0.006, z + 0.035], [0, 0, -0.016], [0, -0.036, 0], '#fff2c8', { seed: 'strip/p', gap: 0.1 });
                    for (let k = 2; k >= 0; k--) {
                        const ln = LINES[names[k]], a = (P.h1(77, k) - 0.5) * 0.16, top = yt - 0.07 - k * 0.152, sn = Math.sin(a), cs = Math.cos(a);
                        // hung by the hole in its header: turned a little about it
                        const hole = [x - 0.006, top - 0.01, z], o3 = [hole[0], hole[1] - (ln.h - 0.01) * cs + (ln.w / 2) * sn, hole[2] + (ln.w / 2) * cs + (ln.h - 0.01) * sn];
                        const F = P.frame(c, o3, [0, -ln.w * sn, -ln.w * cs], [0, ln.h * cs, -ln.h * sn], [ln.d, 0, 0]);
                        hangItem(g, F, spec(c, ln, { dl: (P.h1(78, k) - 0.5) * 0.05, dh: (P.h1(79, k) - 0.5) * 12, seed: 'strip' + k }, [x, top - 0.08, z], 1, 'left'), 'strip/' + k);
                        const hp = c.P({ x: hole[0] - 0.002, y: hole[1], z: hole[2] });
                        P.dab(g, hp.x, hp.y, 0.022 * hp.s, 0.022 * hp.s, 0, '#f6f4e8', { seed: 'strip/c' + k });
                    }
                });
            }
            // the «new» card on two threads under the top rail
            {
                const z = 5.02, x = xr - 0.014, yt = GON.Y[4] - 0.04, w = 0.17, y1 = yt - 0.028, y0 = y1 - 0.108;
                add('new', [x, yt, z], [[x, yt, z + w / 2 + 0.01], [x, yt, z - w / 2 - 0.01], [x, y0 - 0.01, z - w / 2 - 0.01], [x, y0 - 0.01, z + w / 2 + 0.01]], 0.2, 0.3, (g, T) => {
                    for (const sg of [-1, 1]) T.L3([x, yt + 0.002, z + sg * 0.035], [x, y1 - 0.004, z + sg * 0.06], '#d9d6c8', 0.003, { seed: 'new/th' + sg, max: 1.8, min: 0.7, over: 0 });
                    T.Q([[x, y0, z + w / 2], [x, y0, z - w / 2], [x, y1, z - w / 2], [x, y1, z + w / 2]], T.L('#efd24e', [x, y1, z]), { seed: 'new/card', drift: 0.02, wob: 0.4, streak: 0.5 });
                    const fr = [[y0 + 0.008, z + w / 2 - 0.007], [y0 + 0.008, z - w / 2 + 0.007], [y1 - 0.008, z - w / 2 + 0.007], [y1 - 0.008, z + w / 2 - 0.007]];
                    fr.forEach((p, k) => T.L3([x - 0.001, p[0], p[1]], [x - 0.001, fr[(k + 1) % 4][0], fr[(k + 1) % 4][1]], '#b8322a', 0.004, { seed: 'new/f' + k, alpha: 0.9, max: 2.4, min: 0.7 }));
                    T.text3('新発売', [x - 0.002, y1 - 0.02, z + w / 2 - 0.016], [0, 0, -0.043], [0, -0.052, 0], '#b8322a', { seed: 'new/t', gap: 0.06, wk: 0.12 });
                    T.L3([x - 0.002, y0 + 0.022, z + w / 2 - 0.02], [x - 0.002, y0 + 0.022, z - 0.012], '#7a5a20', 0.005, { seed: 'new/s', alpha: 0.8, dry: 0.4, max: 2.2 });
                    const star = [];
                    for (let k = 0; k < 12; k++) star.push([x - 0.002, y0 + 0.024 + Math.sin((k / 12) * Math.PI * 2) * (k % 2 ? 0.011 : 0.018), z - w / 2 + 0.032 + Math.cos((k / 12) * Math.PI * 2) * (k % 2 ? 0.011 : 0.018)]);
                    T.Q(star, '#d8402e', { seed: 'new/b', flat: true, wob: 0.2 });
                    for (const zz of [0.06, -0.06]) {
                        const hp = c.P({ x: x - 0.002, y: y1 - 0.005, z: z + zz });
                        P.dab(g, hp.x, hp.y, 0.012 * hp.s, 0.012 * hp.s, 0, '#6a6a60', { seed: 'new/h' + zz });
                    }
                });
            }
            // three sale tags on strings
            for (const [k, lv, z, col, price] of [[0, 4, 4.71, '#f1da6c', '98'], [1, 4, 4.86, '#e6aea5', '100'], [2, 3, 4.8, '#f6f3e7', '88']]) {
                const x = xr - 0.012, yt = GON.Y[lv] - 0.04, w = 0.05, y1 = yt - 0.014, y0 = y1 - 0.066;
                add('tag' + k, [x, yt, z], [[x, yt, z + w], [x, yt, z - w], [x, y0 - 0.01, z - w], [x, y0 - 0.01, z + w]], 0.3, 0.4, (g, T) => {
                    T.L3([x, yt + 0.002, z], [x, y1 - 0.008, z], '#d9d6c8', 0.003, { seed: 'tag/s' + k, max: 1.8, min: 0.7, over: 0 });
                    T.Q([[x, y0, z + w / 2], [x, y0, z - w / 2], [x, y1 - 0.012, z - w / 2], [x, y1, z - w / 2 + 0.012], [x, y1, z + w / 2 - 0.012], [x, y1 - 0.012, z + w / 2]], T.L(col, [x, y1, z]), { seed: 'tag/c' + k, flat: true, wob: 0.3 });
                    if (k === 2) T.Q([[x - 0.001, y0, z + w / 2], [x - 0.001, y0, z - w / 2], [x - 0.001, y0 + 0.016, z - w / 2], [x - 0.001, y0 + 0.016, z + w / 2]], '#c9463c', { seed: 'tag/r' + k, flat: true, wob: 0.25 });
                    T.text3(price, [x - 0.002, y1 - 0.02, z + w * 0.4], [0, 0, -(w * 0.8) / (price.length * 1.1)], [0, -0.028, 0], k === 1 ? '#7a2a26' : '#3a3a42', { seed: 'tag/p' + k, gap: 0.1, wk: 0.12 });
                    const hp = c.P({ x: x - 0.002, y: y1 - 0.009, z });
                    P.dab(g, hp.x, hp.y, 0.008 * hp.s, 0.008 * hp.s, 0, '#55554e', { seed: 'tag/h' + k });
                });
            }
        }
        HANGERS[view] = list;
        return list;
    }

    // ------------------------------------------------------------------ small life
    // Laid over the cached painting every frame; each a pure function of t and o:
    //   the tube VIEWS[view].flick blinks now and then (o.flick, 0 lit … 1 out, overrides)
    //   whatever hangs swings with o.gust (0…1), its foot going towards −z
    //   the clock's hands show o.clock (seconds since midnight)
    //   through the window: moths round the street lamp, a car with o.car (0…1)
    const twos = (t) => Math.floor(t * 12 + 1e-6);
    function flickLevel(t, o) {
        if (o.flick !== undefined) return clamp(o.flick);
        if (o.stopped) return 0;
        const k = twos(t), n = Math.floor(k / 37), ph = k - n * 37, s0 = 5 + Math.floor(P.h1(977, n) * 22), pat = [1, 0.3, 0.85, 0, 0.55, 1, 0.25];
        return ph >= s0 && ph < s0 + pat.length ? pat[ph - s0] : 0;
    }
    function live(g, env, view, t, o) {
        const c = cam(view), fl = VIEWS[view].flick, lv = fl ? flickLevel(t, o) : 0;
        if (view === 'aisle' && (o.rack ?? o.stopped)) rackOver(g, env, view);
        if (lv > 0.01) {
            const x = TUBES.rows[fl[0]], z = TUBES.z[fl[1]], h = TUBES.len / 2, s = c.seg([x, TUBES.y, z - h], [x, TUBES.y, z + h]);
            if (s) {
                const L = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]), w = clamp(0.036 * c.scaleAt([x, TUBES.y, z]), 1.6, 26), bb = P.bbox(s);
                P.glow(g, (s[0][0] + s[1][0]) / 2, (s[0][1] + s[1][1]) / 2, L * 0.75 + w * 8, w * 11 + L * 0.06, '#4f5a52', 0.42 * lv, 'multiply', Math.atan2(s[1][1] - s[0][1], s[1][0] - s[0][0]));
                const box = { x: Math.floor(bb.x - 3 * w), y: Math.floor(bb.y - 3 * w), w: Math.ceil(bb.w + 6 * w), h: Math.ceil(bb.h + 6 * w) };
                const sp = Motion.sprite('konbini/tube-out/' + view, box, env.k, (gg) => P.tube(gg, s[0], s[1], w, { on: 0, seed: 'tube' + fl[0] + fl[1] }));
                g.save();
                g.globalAlpha = lv;
                sp.draw(g);
                g.restore();
            }
        }
        const gust = clamp(o.gust ?? 0), k = twos(t) / 12;
        for (const h of hangers(view)) {
            // the wind runs down the aisle from the fridges' end (towards −z): in 'akane' that is
            // screen-right, the way the girl's hair goes, so the feet of what hangs go right
            // (time stopped: caught mid-swing, unless a gust is given)
            const sp = Motion.sprite('konbini/hang/' + view + '/' + h.key, h.box, env.k, h.paint), a = o.stopped && o.gust === undefined ? -h.amp * 0.5 * (1 + h.flut * Math.sin(h.ph)) : -h.amp * gust * (1 + h.flut * Math.sin(k * h.w + h.ph));
            if (Math.abs(a) < 1e-4) sp.draw(g);
            else {
                g.save();
                g.translate(h.px, h.py);
                g.rotate(a);
                g.translate(-h.px, -h.py);
                sp.draw(g);
                g.restore();
            }
        }
        clock(g, env, view, o.clock ?? 21 * 3600 + 47 * 60 + t);
        street(g, env, view, t, o);
        if ((view === 'aisle' || view === 'stop') && o.stopped && o.can !== false) stoppedCan(g, env, c, o.can || {});
        if (PAINT1[view]) live1(g, env, view, t, o);
    }
    // The street's own life, seen through the glass (so clipped to the panes, less the
    // posters and the rack): a moth or two round the street lamp, on twos; and with o.car
    // (0…1) a car going down the far lane behind its headlights, right to left in 'riku'.
    function street(g, env, view, t, o) {
        const c = cam(view), car = o.car, driving = car !== undefined && car > 0 && car < 1, hd = c.P({ x: LAMP.hx, y: LAMP.hy, z: LAMP.z });
        const moths = hd.depth > 1 && hd.x > -40 && hd.x < W + 40 && hd.y > -40 && hd.y < H + 40;
        if (c.eye[0] < 0.05 || c.soft || (!driving && !moths)) return;
        const trace = (q) => {
            if (q.length < 3) return;
            g.moveTo(q[0][0], q[0][1]);
            for (let k = 1; k < q.length; k++) g.lineTo(q[k][0], q[k][1]);
            g.closePath();
        };
        g.save();
        g.beginPath();
        for (let i = 0; i < WIN.mull.length - 1; i++) trace(c.poly([[0, WIN.y0, WIN.mull[i] + 0.03], [0, WIN.y0, WIN.mull[i + 1] - 0.03], [0, WIN.y1 - 0.09, WIN.mull[i + 1] - 0.03], [0, WIN.y1 - 0.09, WIN.mull[i] + 0.03]]));
        g.clip();
        g.beginPath();
        g.rect(-100, -100, W + 200, H + 200);
        for (const [za, zb, ya, yb] of POSTERS) trace(c.poly([[0.006, ya, za], [0.006, ya, zb], [0.006, yb, zb], [0.006, yb, za]]));
        if (view === 'riku' || PAINT1[view] || (view === 'aisle' && (o.rack ?? o.stopped))) trace(c.poly([[0.03, 0, RACK.z0], [0.03, 0, RACK.z1], [0.03, 1.1, RACK.z1], [0.03, 1.1, RACK.z0]]));
        g.clip('evenodd');
        if (driving) {
            const zc = lerp(11, -34, car), xs = -6.7, xl = -7.5, fill = (pts3, col) => {
                const q = c.poly(pts3);
                if (q.length < 3) return;
                g.beginPath();
                trace(q);
                g.fillStyle = col;
                g.fill();
            };
            // the light it pushes ahead of itself down the road, and on the kerb beside it
            const p1 = c.P({ x: xl, y: -0.12, z: zc - 5.5 }), p2 = c.P({ x: xl, y: -0.12, z: zc - 1.8 });
            if (p1.depth > 1) P.glow(g, p1.x, p1.y, 6 * p1.s, 0.6 * p1.s, '#f2e4b4', 0.26, 'screen');
            if (p2.depth > 1) P.glow(g, p2.x, p2.y, 2.6 * p2.s, 0.42 * p2.s, '#fff0c4', 0.34, 'screen');
            // the car: its shade on the road, a dark side, glass that holds a little of the
            // sky, someone at the wheel, the shoulder's light, door seams, bumpers, wheels
            const side = (pts) => pts.map(([d, y]) => [xs, y, zc + d]);
            const disc = (d, y, ry, rz) => Array.from({ length: 14 }, (_, k) => [xs + 0.01, y + Math.sin((k / 14) * Math.PI * 2) * ry, zc + d + Math.cos((k / 14) * Math.PI * 2) * rz]);
            const u = c.depth([xs, 0.8, zc]) > 1 && c.depth([xs, 0.8, zc + 4.1]) > 1 ? c.scaleAt([xs, 0.8, zc + 2]) : 0;
            const line = (pts, col, w) => {
                g.strokeStyle = col;
                g.lineWidth = Math.max(0.8, w * u);
                g.beginPath();
                side(pts).forEach((p3, k) => {
                    const q = c.pt(p3);
                    if (k) g.lineTo(q[0], q[1]);
                    else g.moveTo(q[0], q[1]);
                });
                g.stroke();
            };
            fill([[xs + 0.4, -0.118, zc + 0.1], [xs + 0.4, -0.118, zc + 4.1], [xs - 0.3, -0.118, zc + 4.1], [xs - 0.3, -0.118, zc + 0.1]], 'rgba(8,10,24,0.5)');
            fill(side([[0, 0.24], [0.02, 0.62], [0.95, 0.8], [1.4, 1.3], [2.95, 1.34], [3.75, 0.88], [4.1, 0.82], [4.12, 0.24]]), '#111e2c');
            fill(side([[1.08, 0.84], [1.46, 1.24], [2.1, 1.26], [2.1, 0.86]]), '#26374b');
            fill(side([[2.18, 0.86], [2.18, 1.26], [2.86, 1.27], [3.46, 0.88]]), '#26374b');
            fill(disc(1.78, 1.04, 0.12, 0.1), '#091522');
            fill(side([[1.58, 0.86], [1.62, 0.95], [1.94, 0.95], [1.98, 0.86]]), '#091522');
            fill(side([[-0.04, 0.3], [0.12, 0.3], [0.12, 0.43], [-0.04, 0.43]]), '#4c5c72');
            fill(side([[4.0, 0.3], [4.16, 0.3], [4.16, 0.43], [4.0, 0.43]]), '#4c5c72');
            for (const d of [0.78, 3.3]) {
                fill(disc(d, 0.2, 0.31, 0.31), '#07101a');
                fill(disc(d, 0.2, 0.16, 0.16), '#354559');
                fill(disc(d, 0.2, 0.05, 0.05), '#07101a');
            }
            if (u) {
                line([[1.45, 1.335], [2.9, 1.355]], 'rgba(120,132,176,0.8)', 0.014);
                line([[0.04, 0.63], [0.95, 0.81], [3.74, 0.89], [4.09, 0.83]], 'rgba(84,96,146,0.75)', 0.012);
                line([[2.14, 0.3], [2.14, 1.26]], 'rgba(6,8,20,0.8)', 0.012);
                line([[1.0, 0.34], [1.06, 0.83]], 'rgba(6,8,20,0.7)', 0.01);
                line([[3.42, 0.4], [3.46, 0.88]], 'rgba(6,8,20,0.7)', 0.01);
                line([[1.5, 0.74], [1.72, 0.74]], 'rgba(120,132,176,0.7)', 0.012);
                line([[2.26, 0.75], [2.48, 0.75]], 'rgba(120,132,176,0.7)', 0.012);
            }
            const hl = c.P({ x: xs, y: 0.62, z: zc + 0.04 }), tl = c.P({ x: xs, y: 0.74, z: zc + 4.08 });
            if (hl.depth > 1) {
                P.glow(g, hl.x, hl.y, 1.5 * hl.s, 1.0 * hl.s, '#fff3cc', 0.6, 'screen');
                P.glow(g, hl.x, hl.y, 0.3 * hl.s, 0.24 * hl.s, '#ffffff', 0.95, 'screen');
            }
            if (tl.depth > 1) {
                P.glow(g, tl.x, tl.y, 0.6 * tl.s, 0.45 * tl.s, '#e0483a', 0.5, 'screen');
                P.glow(g, tl.x, tl.y, 0.14 * tl.s, 0.11 * tl.s, '#ff9a80', 0.9, 'screen');
            }
        }
        if (moths) {
            const k = o.stopped ? 1201 : twos(t);
            g.fillStyle = 'rgba(255,244,214,0.92)';
            for (let i = 0; i < 2; i++) {
                const a = k * (0.83 + 0.37 * i) + i * 2.1 + 5 * P.n1(4111 + i, k * 0.29), rr = (0.14 + 0.3 * P.n1(4127 + i, k * 0.21)) * hd.s;
                const x = hd.x + Math.cos(a) * rr, y = hd.y + 0.07 * hd.s + Math.sin(a * 1.3 + i) * rr * 0.62, up = (k + i) % 2, wr = (0.024 - 0.006 * i) * hd.s;
                g.beginPath();
                g.ellipse(x - wr * 0.8, y - (up ? wr * 0.5 : 0), wr, up ? wr * 0.5 : wr * 0.8, -0.5, 0, Math.PI * 2);
                g.ellipse(x + wr * 0.8, y - (up ? wr * 0.5 : 0), wr, up ? wr * 0.5 : wr * 0.8, 0.5, 0, Math.PI * 2);
                g.fill();
            }
        }
        g.restore();
    }
    // The wall clock's hands at `seconds` since midnight, where the clock is in the view.
    function clock(g, env, view, seconds) {
        const c = cam(view), { x, y, z, r } = CLOCK, m = c.P({ x, y, z }), sec = Math.floor(seconds);
        if (m.depth < 0.4 || m.x < -80 || m.x > W + 80 || m.y < -80 || m.y > H + 80) return;
        const hand = (turn, len, wm, col, tail) => {
            const a = turn * Math.PI * 2, A = c.pt([x - Math.sin(a) * r * tail, y - Math.cos(a) * r * tail, z - 0.004]), B = c.pt([x + Math.sin(a) * r * len, y + Math.cos(a) * r * len, z - 0.004]);
            g.strokeStyle = col;
            g.lineWidth = Math.max(1, wm * m.s);
            g.beginPath();
            g.moveTo(A[0], A[1]);
            g.lineTo(B[0], B[1]);
            g.stroke();
        };
        g.save();
        g.lineCap = 'round';
        hand((sec / 43200) % 1, 0.5, 0.017, '#2e3036', 0.08);
        hand((sec / 3600) % 1, 0.78, 0.011, '#2e3036', 0.1);
        hand((sec % 60) / 60, 0.82, 0.004, '#b8402c', 0.2);
        g.fillStyle = '#2e3036';
        g.beginPath();
        g.arc(m.x, m.y, Math.max(1.5, 0.014 * m.s), 0, Math.PI * 2);
        g.fill();
        g.restore();
    }

    // ------------------------------------------------------------------ the fridges
    function fridge(g, c) {
        const T = tools(g, c), z = FR.z, S = stock().fridge;
        // (the wall behind and above them is painted by walls()); each door has a lit header
        // that names what is behind it
        const order = FR.E.slice(0, -1).map((_, i) => i).sort((a, b) => c.dist([(FR.E[b] + FR.E[b + 1]) / 2, 1, z]) - c.dist([(FR.E[a] + FR.E[a + 1]) / 2, 1, z]));
        const words = ['ミルク', 'コーヒー', 'ドリンク', 'ビール', 'ジュース', 'オチャ', 'ミルク', 'ドリンク'], wcol = ['#3f7fc0', '#8a4a2a', '#c9462f', '#b8862a', '#d9742e', '#3f7f4c', '#3f7fc0', '#c9462f'];
        for (const i of order) {
            const x0 = FR.E[i], x1 = FR.E[i + 1], xm = (x0 + x1) / 2, xa = x0 + 0.045, xb = x1 - 0.045;
            if (c.depth([xm, 1, z]) < 0.3) continue;
            // inside: the lit back, brightest at the top
            const ins = c.poly([[xa, FR.y0, z], [xb, FR.y0, z], [xb, FR.y1, z], [xa, FR.y1, z]]);
            if (ins.length < 3) continue;
            P.grade(g, ins, c.pt([xm, FR.y1, z]), c.pt([xm, FR.y0, z]), ['#f4fbef', '#e9f6e8', '#dceedd', '#d0e6d4'], { seed: 'fr/in' + i, dir: 0, streak: 0.6, drift: 0.015, wob: 0.3 });
            for (const xs of [xa, xb - 0.03]) T.Q([[xs, FR.y0, z + 0.01], [xs + 0.03, FR.y0, z + 0.01], [xs + 0.03, FR.y1, z + 0.01], [xs, FR.y1, z + 0.01]], '#fbfff6', { seed: 'fr/strip' + i + xs, flat: true, wob: 0.3 });
            for (let l = 0; l < FR.Y.length; l++) {
                const y = FR.Y[l], items = S[i][l], yUp = l < FR.Y.length - 1 ? FR.Y[l + 1] : FR.y1;
                // the rows standing behind the front one: a band of their colours in the cold light
                let run = null;
                const flush = () => {
                    if (!run) return;
                    T.Q([[run.a, y, z + 0.16], [run.b, y, z + 0.16], [run.b, y + run.h * 0.93, z + 0.16], [run.a, y + run.h * 0.93, z + 0.16]], mix(lit(c, run.col, [xm, y, z], 'front', 0.8), '#b9d2c2', 0.35), { seed: `fr/bk${i}/${l}/${run.a.toFixed(2)}`, flat: true, wob: 0.5 });
                    run = null;
                };
                for (const it of items) {
                    if (run && run.ln !== it.ln) flush();
                    if (!run) run = { ln: it.ln, a: it.z - it.ln.w / 2, b: it.z + it.ln.w / 2, h: it.ln.h, col: it.ln.body };
                    run.b = it.z + it.ln.w / 2;
                }
                flush();
                for (const it of items) {
                    if (it.state === 'gone') continue;
                    const ln = it.ln, o = [it.z - ln.w / 2, y + 0.004, z + 0.05 + it.dx * 0.5];
                    const F = P.frame(c, o, [ln.w, 0, 0], [0, ln.h * it.hk, 0], [0, 0, ln.d]);
                    if (!T.out(F)) P.item(g, F, spec(c, ln, it, [it.z, 1.4, z - 0.6], 1.04, it.z - xa < xb - it.z ? 'left' : 'right'), it.seed);
                }
                // the shade under the shelf above, the wire shelf's white edge, its tags
                const a = c.pt([xm, yUp - 0.02, z + 0.04]), b = c.pt([xm, yUp - 0.1, z + 0.04]);
                P.veil(g, c.poly([[xa, yUp - 0.02, z + 0.04], [xb, yUp - 0.02, z + 0.04], [xb, yUp - 0.1, z + 0.04], [xa, yUp - 0.1, z + 0.04]]), a, b, '#4f6a5c', 0.42, 0);
                // a price strip clipped under the wire, a tag on it for every facing
                T.Q([[xa, y - 0.036, z + 0.029], [xb, y - 0.036, z + 0.029], [xb, y - 0.003, z + 0.029], [xa, y - 0.003, z + 0.029]], '#cfdccd', { seed: `fr/ps${i}/${l}`, flat: true, wob: 0.25 });
                T.L3([xa, y, z + 0.03], [xb, y, z + 0.03], '#fafdf4', 0.012, { seed: `fr/sh${i}/${l}`, alpha: 0.95, max: 6 });
                T.L3([xa, y - 0.037, z + 0.03], [xb, y - 0.037, z + 0.03], '#7d9385', 0.006, { seed: `fr/sd${i}/${l}`, alpha: 0.85, max: 3 });
                for (const it of items) {
                    const tw = Math.min(0.021, it.ln.w * 0.36), hh = P.h1(P.seedOf(it.seed), 3), dy = hh < 0.2 ? (hh - 0.1) * 0.05 : 0;
                    const q = c.poly([[it.z - tw, y - 0.006 + dy, z + 0.028], [it.z + tw, y - 0.006 - dy, z + 0.028], [it.z + tw, y - 0.033 - dy, z + 0.028], [it.z - tw, y - 0.033 + dy, z + 0.028]]);
                    if (q.length < 3 || hh > 0.96) continue;
                    P.area(g, q, it.tagc < 0.6 ? '#f8f6ea' : it.tagc < 0.85 ? '#f2dc70' : '#e7b3a9', { seed: it.seed + 't', flat: true, wob: 0.2 });
                    const n = it.price.length;
                    T.text3(it.price, [it.z - tw * 0.82, y - 0.009, z + 0.027], [(tw * 1.64) / (n * 1.1), 0, 0], [0, -0.021, 0], it.tagc >= 0.85 ? '#8a2f2a' : '#40444a', { seed: it.seed + 'p', gap: 0.1, wk: 0.12 });
                }
            }
            // the glass: a cold veil and two slanting reflections
            P.veil(g, ins, c.pt([xm, FR.y1, z]), c.pt([xm, FR.y0, z]), '#eefaf0', 0.1, 0.02);
            const gl = (u0, u1, v0, v1, al) => P.veil(g, c.poly([[lerp(xa, xb, u0), lerp(FR.y0, FR.y1, v1), z], [lerp(xa, xb, u1), lerp(FR.y0, FR.y1, v1), z], [lerp(xa, xb, u1 - 0.32), lerp(FR.y0, FR.y1, v0), z], [lerp(xa, xb, u0 - 0.32), lerp(FR.y0, FR.y1, v0), z]]), c.pt([xm, lerp(FR.y0, FR.y1, v1), z]), c.pt([xm, lerp(FR.y0, FR.y1, v0), z]), '#ffffff', al, 0, { wob: 0.6, seed: 'fr/gl' + i + u0 });
            gl(0.5, 0.66, 0.42, 1, 0.2);
            gl(0.74, 0.79, 0.5, 1, 0.14);
            gl(0.95, 0.985, 0.2, 0.58, 0.17);
            gl(0.36, 0.39, 0.06, 0.3, 0.1);
            // cold glass: a mist creeping up from the foot of the door, clear runs where drops
            // have gone down it
            const mist = [[xa, FR.y0, z], [xb, FR.y0, z]], ms = P.seedOf('mist' + i), rm = P.rng('runs' + i);
            for (let k = 0; k <= 12; k++) mist.push([lerp(xb, xa, k / 12), FR.y0 + 0.34 + 0.24 * P.n1(ms, k * 0.37), z]);
            P.veil(g, c.poly(mist), c.pt([xm, FR.y0, z]), c.pt([xm, FR.y0 + 0.56, z]), '#f1faf2', 0.5, 0.04, { mid: 0.3 });
            for (let k = 0; k < 9; k++) {
                const x = lerp(xa + 0.03, xb - 0.03, rm()), y1 = FR.y0 + 0.12 + rm() * 0.3, y0 = Math.max(FR.y0 + 0.012, y1 - 0.06 - rm() * 0.2), d = c.P({ x, y: y0, z });
                T.L3([x, y1, z], [x + (rm() - 0.5) * 0.012, y0, z], '#a3c4b0', 0.005, { seed: 'run' + i + k, alpha: 0.6, max: 2.4, min: 0.6 });
                if (d.depth > 0.3) P.dab(g, d.x, d.y, 0.012 * d.s, 0.017 * d.s, 0, '#ecf7ee', { seed: 'drop' + i + k, alpha: 0.85 });
            }
            // the frame, dark against the light inside, with the light catching its inner edges
            const fc = T.L('#59605b', [xm, 1, z - 0.3]);
            const bar = (ax, ay, bx, by, sd) => T.Q([[ax, ay, z], [bx, ay, z], [bx, by, z], [ax, by, z]], fc, { seed: 'fr/bar' + i + sd, wob: 0.4, flat: true });
            bar(x0, FR.y0 - 0.04, x0 + 0.045, FR.y1 + 0.04, 'l');
            bar(x1 - 0.045, FR.y0 - 0.04, x1, FR.y1 + 0.04, 'r');
            bar(x0, FR.y1, x1, FR.y1 + 0.045, 't');
            bar(x0, FR.y0 - 0.045, x1, FR.y0, 'b');
            // the rubber gasket round the glass, a brushed light down the bars, the hinges
            for (const [p, q] of [[[xa - 0.005, FR.y0], [xa - 0.005, FR.y1]], [[xb + 0.005, FR.y0], [xb + 0.005, FR.y1]], [[xa, FR.y0 - 0.005], [xb, FR.y0 - 0.005]]]) T.L3([p[0], p[1], z - 0.001], [q[0], q[1], z - 0.001], '#252a27', 0.009, { seed: 'fr/gk' + i + p[0] + p[1], alpha: 0.9, max: 4, n: 2 });
            for (const xx of [x0 + 0.018, x1 - 0.016]) T.L3([xx, FR.y0 - 0.03, z - 0.002], [xx, FR.y1 + 0.03, z - 0.002], '#7f8a82', 0.007, { seed: 'fr/bl' + i + xx, alpha: 0.55, max: 3, n: 3, dry: 0.4 });
            const xh = i % 2 === 0 ? x0 + 0.022 : x1 - 0.022;
            for (const yh of [0.36, 1.72]) T.Q([[xh - 0.017, yh - 0.05, z - 0.004], [xh + 0.017, yh - 0.05, z - 0.004], [xh + 0.017, yh + 0.05, z - 0.004], [xh - 0.017, yh + 0.05, z - 0.004]], '#343a37', { seed: 'fr/hg' + i + yh, flat: true, wob: 0.3 });
            T.L3([xa, FR.y0, z], [xa, FR.y1, z], '#e4f4e6', 0.008, { seed: 'fr/e1' + i, alpha: 0.85, max: 4 });
            T.L3([xb, FR.y0, z], [xb, FR.y1, z], '#e4f4e6', 0.008, { seed: 'fr/e2' + i, alpha: 0.85, max: 4 });
            T.L3([xa, FR.y1, z], [xb, FR.y1, z], '#2f3431', 0.01, { seed: 'fr/e3' + i, alpha: 0.8, max: 4 });
            T.L3([x0, FR.y0 - 0.04, z], [x0, FR.y1 + 0.04, z], '#343a36', 0.007, { seed: 'fr/e4' + i, alpha: 0.9, max: 3 });
            // the handle and its reflection in the glass
            const hx = i % 2 === 0 ? x1 - 0.12 : x0 + 0.12;
            T.L3([hx + (i % 2 === 0 ? -0.03 : 0.03), 0.88, z], [hx + (i % 2 === 0 ? -0.03 : 0.03), 1.3, z], '#3c4a44', 0.02, { seed: 'fr/hr' + i, alpha: 0.3, max: 12 });
            for (const hy of [0.9, 1.3]) T.Q([[hx - 0.024, hy - 0.036, z - 0.002], [hx + 0.024, hy - 0.036, z - 0.002], [hx + 0.024, hy + 0.036, z - 0.002], [hx - 0.024, hy + 0.036, z - 0.002]], '#69736c', { seed: 'fr/hm' + i + hy, flat: true, wob: 0.3 });
            for (const hy of [0.9, 1.3]) T.L3([hx, hy, z], [hx, hy, z - 0.045], '#2c302e', 0.016, { seed: 'fr/hs' + i + hy, max: 10 });
            T.L3([hx, 0.86, z - 0.045], [hx, 1.34, z - 0.045], '#2c302e', 0.026, { seed: 'fr/h' + i, max: 16, dry: 0, n: 2 });
            T.L3([hx - 0.006, 0.88, z - 0.05], [hx - 0.006, 1.32, z - 0.05], '#dff0e2', 0.006, { seed: 'fr/hh' + i, alpha: 0.9, max: 4, n: 2 });
            T.L3([hx + 0.008, 0.9, z - 0.052], [hx + 0.008, 1.1, z - 0.052], '#8fa398', 0.004, { seed: 'fr/hh2' + i, alpha: 0.7, max: 2.5 });
            // stuck on the glass: a price flash, a small plate above the handle
            const sx = i % 2 === 0 ? x1 - 0.25 : x0 + 0.25, sy = 1.58 + (i % 3) * 0.05, star = [];
            for (let k = 0; k < 16; k++) star.push([sx + Math.cos((k / 16) * Math.PI * 2) * (k % 2 ? 0.047 : 0.064), sy + Math.sin((k / 16) * Math.PI * 2) * (k % 2 ? 0.047 : 0.064), z - 0.002]);
            T.Q(star, i % 2 ? '#e2685a' : '#efd04c', { seed: 'fr/st' + i, flat: true, wob: 0.3 });
            T.text3(['100', '88', '120', '98'][i % 4], [sx - 0.04, sy + 0.022, z - 0.003], [0.0245, 0, 0], [0, -0.044, 0], i % 2 ? '#fff4dc' : '#a8322a', { seed: 'fr/stt' + i, gap: 0.1 });
            T.Q([[hx - 0.032, 1.4, z - 0.002], [hx + 0.032, 1.4, z - 0.002], [hx + 0.032, 1.447, z - 0.002], [hx - 0.032, 1.447, z - 0.002]], '#eef2e6', { seed: 'fr/pl' + i, flat: true, wob: 0.3 });
            T.L3([hx - 0.022, 1.432, z - 0.003], [hx + 0.022, 1.432, z - 0.003], '#4a6a8a', 0.007, { seed: 'fr/pl1' + i, alpha: 0.9, max: 3 });
            T.L3([hx - 0.022, 1.414, z - 0.003], [hx + 0.006, 1.414, z - 0.003], '#7a8a94', 0.004, { seed: 'fr/pl2' + i, alpha: 0.8, max: 2 });
            // the header: a light box with a word on it
            const hd = c.poly([[x0, FR.y1 + 0.045, z - 0.02], [x1, FR.y1 + 0.045, z - 0.02], [x1, FR.head, z - 0.02], [x0, FR.head, z - 0.02]]);
            if (hd.length > 2) {
                P.grade(g, hd, c.pt([xm, FR.head, z]), c.pt([xm, FR.y1, z]), ['#e4eedc', '#eef6e6', '#f3faec'], { seed: 'fr/hd' + i, dir: 0, drift: 0.015, streak: 0.5, wob: 0.4 });
                const wd = words[i % words.length], n = [...wd].length, ch = 0.11, tw = n * ch * 1.08, tl = c.pt([xm - tw / 2, FR.head - 0.045, z - 0.021]), tr = c.pt([xm - tw / 2 + ch, FR.head - 0.045, z - 0.021]), bl = c.pt([xm - tw / 2, FR.head - 0.045 - ch, z - 0.021]);
                P.letter(g, wd, { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: wcol[i % wcol.length], w: clamp((bl[1] - tl[1]) * 0.13, 0.7, 6), seed: 'fr/w' + i });
                // its rules in the word's colour, a frost mark at one end and a dot at the other
                const hc = wcol[i % wcol.length], fx = x1 - 0.072, fy = FR.head - 0.1;
                T.L3([x0 + 0.03, FR.head - 0.026, z - 0.021], [x1 - 0.03, FR.head - 0.026, z - 0.021], hc, 0.005, { seed: 'fr/hr1' + i, alpha: 0.8, max: 3, n: 2 });
                T.L3([x0 + 0.03, FR.y1 + 0.072, z - 0.021], [x1 - 0.03, FR.y1 + 0.072, z - 0.021], hc, 0.011, { seed: 'fr/hr2' + i, alpha: 0.85, max: 5, n: 2 });
                for (let k = 0; k < 3; k++) {
                    const an = (k / 3) * Math.PI + 0.26;
                    T.L3([fx - Math.cos(an) * 0.032, fy - Math.sin(an) * 0.032, z - 0.021], [fx + Math.cos(an) * 0.032, fy + Math.sin(an) * 0.032, z - 0.021], '#5f9fd0', 0.008, { seed: 'fr/fs' + i + k, max: 3.5, over: 0 });
                }
                T.Q(T.ring([x0 + 0.07, fy, z - 0.021], [0.024, 0, 0], [0, 0.024, 0], 12), hc, { seed: 'fr/dot' + i, flat: true, wob: 0.25 });
                T.L3([x0, FR.y1 + 0.045, z - 0.021], [x1, FR.y1 + 0.045, z - 0.021], '#6f7a70', 0.008, { seed: 'fr/hb' + i, alpha: 0.85, max: 3.5 });
                T.L3([x0, FR.head, z - 0.02], [x1, FR.head, z - 0.02], '#8f9a8c', 0.01, { seed: 'fr/ht' + i, alpha: 0.8, max: 4 });
                T.L3([x0, FR.y1 + 0.045, z - 0.02], [x0, FR.head, z - 0.02], '#9aa697', 0.006, { seed: 'fr/hv' + i, alpha: 0.7, max: 3 });
            }
            // the grille at its foot
            T.Q([[x0, 0, z - 0.02], [x1, 0, z - 0.02], [x1, FR.y0 - 0.045, z - 0.02], [x0, FR.y0 - 0.045, z - 0.02]], T.L('#474b47', [xm, 0.05, z - 0.4]), { seed: 'fr/gr' + i, flat: true, wob: 0.4 });
            for (let k = 1; k < 3; k++) T.L3([x0 + 0.03, k * 0.03, z - 0.021], [x1 - 0.03, k * 0.03, z - 0.021], '#2a2d2b', 0.006, { seed: 'fr/gs' + i + k, alpha: 0.8, max: 3 });
            // its glow in the air in front of it
            const m = c.P({ x: xm, y: 1.05, z });
            P.glow(g, m.x, m.y, 0.75 * m.s, 1.25 * m.s, '#dff6e6', 0.11, 'screen');
        }
    }

    // ------------------------------------------------------------------ walls
    // A strip of cellophane tape on screen: yellowed, a little see-through, its two ends cut
    // by the dispenser's teeth, a light along one edge.
    function tapeStrip(g, x, y, l, w, rot, seed) {
        const cs = Math.cos(rot), sn = Math.sin(rot), at = (u, v) => [x + u * cs - v * sn, y + u * sn + v * cs];
        const n = Math.max(2, Math.round(w / 3.5)) * 2, pts = [at(-l / 2, -w / 2), at(l / 2, -w / 2)];
        for (let k = 1; k < n; k++) pts.push(at(l / 2 + (k % 2 ? w * 0.14 : 0), -w / 2 + (w * k) / n));
        pts.push(at(l / 2, w / 2), at(-l / 2, w / 2));
        for (let k = n - 1; k > 0; k--) pts.push(at(-l / 2 - (k % 2 ? w * 0.14 : 0), -w / 2 + (w * k) / n));
        P.area(g, pts, '#e4d9a0', { seed, flat: true, wob: 0.12, alpha: 0.72 });
        P.rule(g, at(-l / 2 + w * 0.2, -w * 0.28), at(l / 2 - w * 0.2, -w * 0.28), '#f8f2d2', Math.max(0.6, w * 0.14), { seed: seed + 'h', alpha: 0.7, dry: 0.2 });
        P.rule(g, at(-l / 2, w / 2), at(l / 2, w / 2), '#a3975e', Math.max(0.5, w * 0.07), { seed: seed + 'd', alpha: 0.5 });
    }
    function walls(g, c) {
        const T = tools(g, c);
        // the back wall (the fridges stand against its window end; beyond them it is plain) and
        // the far wall
        const bw = c.poly([[0, 0, FR.z], [FAR, 0, FR.z], [FAR, CEIL, FR.z], [0, CEIL, FR.z]]);
        if (bw.length > 2) P.grade(g, bw, c.pt([4, CEIL, FR.z]), c.pt([4, 0.8, FR.z]), ['#bcc2ad', '#c6c9b3', '#cdceb8', '#c6c5ae'], { seed: 'wall/back', dir: 0, streak: 1.1, drift: 0.022, len: 120 });
        const fw = c.poly([[FAR, 0, -4], [FAR, 0, FR.z], [FAR, CEIL, FR.z], [FAR, CEIL, -4]]);
        if (fw.length > 2) P.grade(g, fw, c.pt([FAR, CEIL, 3]), c.pt([FAR, 0.8, 3]), ['#c0c6b1', '#cacdb7', '#d0d1bb', '#c8c7b0'], { seed: 'wall/far', dir: 0, streak: 1.1, drift: 0.022, len: 120 });
        // the corner where they meet, a little darker
        const k0 = c.pt([FAR, 1.8, FR.z]), k1 = c.pt([FAR - 0.9, 1.8, FR.z]), k2 = c.pt([FAR, 1.8, FR.z - 0.9]);
        P.veil(g, c.poly([[FAR, 0, FR.z], [FAR - 0.9, 0, FR.z], [FAR - 0.9, CEIL, FR.z], [FAR, CEIL, FR.z]]), k0, k1, '#7f8a7a', 0.3, 0);
        P.veil(g, c.poly([[FAR, 0, FR.z], [FAR, 0, FR.z - 0.9], [FAR, CEIL, FR.z - 0.9], [FAR, CEIL, FR.z]]), k0, k2, '#7f8a7a', 0.3, 0);
        // the store's band under the ceiling: jade over a mustard line
        for (const [a, b] of [[[0, 0, FR.z], [FAR, 0, FR.z]], [[FAR, 0, FR.z], [FAR, 0, -4]]]) {
            const q = (y0, y1) => [[a[0], y0, a[2]], [b[0], y0, b[2]], [b[0], y1, b[2]], [a[0], y1, a[2]]], mid = [(a[0] + b[0]) / 2, 2.45, (a[2] + b[2]) / 2];
            T.Q(q(2.4, 2.53), T.L('#6aa08c', mid, 'front', 0.95), { seed: 'band' + a[0], drift: 0.03, dir: T.ang(a, b), wob: 0.4, streak: 0.8 });
            T.Q(q(2.35, 2.375), T.L('#d2a640', mid, 'front', 0.95), { seed: 'bandm' + a[0], flat: true, wob: 0.3 });
            T.L3([a[0], 2.53, a[2]], [b[0], 2.53, b[2]], '#97beac', 0.006, { seed: 'bandl' + a[0], n: 3, alpha: 0.8, max: 2.4 });
        }
        // ---- the back wall beyond the fridges: panel joints, scuffs, a conduit down to the clock
        const zw = FR.z - 0.004, rw = P.rng('bw/wear');
        for (let x = FR.E[3] + 0.5; x < FAR; x += 0.9) {
            T.L3([x, 0, zw], [x, 2.35, zw], '#a2a792', 0.006, { seed: 'bw/j' + x, n: 3, alpha: 0.55, max: 2.2 });
            T.L3([x + 0.012, 0, zw], [x + 0.012, 2.35, zw], '#dadcc7', 0.004, { seed: 'bw/jl' + x, n: 3, alpha: 0.5, max: 1.6 });
        }
        for (let k = 0; k < 30; k++) {
            const x = FR.E[3] + 0.1 + rw() * (FAR - FR.E[3] - 0.2), y = 0.3 + rw() * 1.95, len = 0.03 + rw() * 0.12, an = (rw() - 0.5) * 0.8, lightOne = rw() < 0.4;
            T.L3([x, y, zw], [x + Math.cos(an) * len, y + Math.sin(an) * len, zw], lightOne ? '#e0e2cd' : '#a5a994', 0.006 + rw() * 0.01, { seed: 'bw/s' + k, alpha: 0.25 + rw() * 0.22, dry: 0.5, max: 3, min: 0.5 });
        }
        T.L3([2.345, 2.345, zw], [2.345, 2.375, zw], '#8f6f2a', 0.03, { seed: 'bw/bandj', alpha: 0.5, max: 4 });
        T.L3([0, 2.345, zw], [FAR, 2.345, zw], '#8d927e', 0.006, { seed: 'bw/bandsh', n: 4, alpha: 0.55, max: 2.2 });
        T.L3([CLOCK.x, CLOCK.y + CLOCK.r, zw - 0.01], [CLOCK.x, 2.35, zw - 0.01], '#b4b8a4', 0.014, { seed: 'bw/cond', max: 5 });
        T.L3([CLOCK.x - 0.006, CLOCK.y + CLOCK.r, zw - 0.012], [CLOCK.x - 0.006, 2.35, zw - 0.012], '#e6e8d6', 0.004, { seed: 'bw/condl', alpha: 0.8, max: 2 });
        for (const yy of [2.2, 2.3]) T.L3([CLOCK.x - 0.016, yy, zw - 0.013], [CLOCK.x + 0.016, yy, zw - 0.013], '#8b907e', 0.008, { seed: 'bw/clip' + yy, max: 3 });
        // a hand-lettered notice (staff wanted) with a fringe of tear-off tabs, two of them taken
        const nx0 = 2.3, nx1 = 2.58, ny0 = 1.6, ny1 = 2.0, zn = FR.z - 0.006, pc = T.L('#ece7d2', [2.4, 1.8, FR.z - 0.3]);
        T.Q([[nx0 + 0.014, ny0 + 0.036, zw], [nx1 + 0.014, ny0 + 0.036, zw], [nx1 + 0.014, ny1 - 0.014, zw], [nx0 + 0.014, ny1 - 0.014, zw]], '#8f9480', { seed: 'nt/sh', flat: true, wob: 0.5, alpha: 0.5 });
        T.Q([[nx0, ny0 + 0.05, zn], [nx1, ny0 + 0.05, zn], [nx1, ny1, zn], [nx0, ny1, zn]], pc, { seed: 'nt/paper', drift: 0.02, wob: 0.5, streak: 0.6 });
        T.Q([[nx0, ny1 - 0.088, zn - 0.001], [nx1, ny1 - 0.088, zn - 0.001], [nx1, ny1 - 0.014, zn - 0.001], [nx0, ny1 - 0.014, zn - 0.001]], '#3f5f9a', { seed: 'nt/head', flat: true, wob: 0.4 });
        T.text3('アルバイト', [nx0 + 0.012, ny1 - 0.024, zn - 0.002], [0.047, 0, 0], [0, -0.055, 0], '#f4efdc', { seed: 'nt/1' });
        T.text3('ボシュウ', [nx0 + 0.03, ny1 - 0.108, zn - 0.002], [0.05, 0, 0], [0, -0.062, 0], '#b8402c', { seed: 'nt/2', gap: 0.1 });
        for (let k = 0; k < 4; k++) T.L3([nx0 + 0.03, ny1 - 0.205 - k * 0.028, zn - 0.002], [nx1 - 0.03 - (k === 3 ? 0.1 : (k % 2) * 0.03), ny1 - 0.205 - k * 0.028, zn - 0.002], '#5a5a62', 0.005, { seed: 'nt/l' + k, alpha: 0.7, dry: 0.4, max: 2 });
        for (let k = 0; k < 7; k++) {
            if (k === 2 || k === 5) continue;
            const xa = nx0 + k * 0.04, yb = ny0 + (k % 3 === 0 ? 0.008 : 0);
            T.Q([[xa + 0.003, yb, zn], [xa + 0.037, yb, zn], [xa + 0.037, ny0 + 0.05, zn], [xa + 0.003, ny0 + 0.05, zn]], tone(pc, k % 2 ? -0.02 : 0.01), { seed: 'nt/tab' + k, flat: true, wob: 0.3 });
            T.L3([xa + 0.02, ny0 + 0.012, zn - 0.001], [xa + 0.02, ny0 + 0.044, zn - 0.001], '#6a6a72', 0.004, { seed: 'nt/tl' + k, alpha: 0.7, max: 1.6 });
        }
        T.L3([nx0, ny0 + 0.05, zn - 0.001], [nx1, ny0 + 0.05, zn - 0.001], '#9a9788', 0.003, { seed: 'nt/perf', alpha: 0.6, dry: 0.6, max: 1.4 });
        for (const [tx, ro] of [[nx0, 0.7], [nx1, -0.7]]) {
            const tp = c.P({ x: tx, y: ny1 - 0.006, z: zn - 0.002 });
            if (tp.depth > 0.3) tapeStrip(g, tp.x, tp.y, 0.07 * tp.s, 0.022 * tp.s, ro, 'nt/t' + tx);
        }
        // the clock: a shade on the wall, a dark rim, a cream face, its ticks (the hands are
        // laid on live: clock())
        {
            const { x, y, z, r } = CLOCK, face = (k, dx = 0, dy = 0) => T.ring([x + dx, y + dy, z], [r * k, 0, 0], [0, r * k, 0], 24);
            T.Q(face(1.12, 0.022, -0.028).map((p) => [p[0], p[1], zw]), '#8a8f7c', { seed: 'ck/sh', flat: true, wob: 0.4, alpha: 0.55 });
            T.Q(face(1.09), '#3b413e', { seed: 'ck/rim', flat: true, wob: 0.3 });
            T.Q(face(0.93), T.L('#efecdc', [x, y, z - 0.3]), { seed: 'ck/face', drift: 0.02, wob: 0.3 });
            for (let k = 0; k < 12; k++) {
                const a = (k / 12) * Math.PI * 2, r0 = k % 3 === 0 ? 0.68 : 0.79;
                T.L3([x + Math.sin(a) * r * r0, y + Math.cos(a) * r * r0, z - 0.001], [x + Math.sin(a) * r * 0.88, y + Math.cos(a) * r * 0.88, z - 0.001], '#34363c', k % 3 === 0 ? 0.013 : 0.006, { seed: 'ck/t' + k, max: 5, min: 0.7, over: 0 });
            }
            const rim = face(1.03);
            for (let k = 7; k < 12; k++) T.L3(rim[k], rim[k + 1], '#8d968f', 0.008, { seed: 'ck/rl' + k, alpha: 0.9, max: 3 });
            const gl = face(0.8);
            for (let k = 8; k < 11; k++) T.L3(gl[k], gl[k + 1], '#ffffff', 0.01, { seed: 'ck/gl' + k, alpha: 0.75, max: 4 });
        }
        // a fire extinguisher hung on the wall between the fridges and the shelving, under its
        // sign (white letters down a red plate)
        {
            const xe = 2.19, ze = FR.z - 0.075, base = c.P({ x: xe, y: 0.45, z: ze });
            if (base.depth > 0.4) {
                const s = base.s, red = T.L('#b53d2e', [xe, 0.7, ze]);
                const E = (u, y) => {
                    const q = c.P({ x: xe, y, z: ze });
                    return [q.x + u * q.s, q.y];
                };
                P.area(g, [E(-0.105, 0.43), E(0.02, 0.43), E(0.02, 0.9), E(-0.03, 0.975), E(-0.105, 0.9)], '#868b78', { seed: 'ex/sh', flat: true, wob: 0.6, alpha: 0.5 });
                // the body: shoulders, a rounded foot, a shaded flank, a light down the other
                P.area(g, [E(-0.06, 0.47), E(-0.048, 0.452), E(0.048, 0.452), E(0.06, 0.47), E(0.06, 0.86), E(0.045, 0.905), E(0.022, 0.93), E(-0.022, 0.93), E(-0.045, 0.905), E(-0.06, 0.86)], red, { seed: 'ex/body', drift: 0.03, wob: 0.4, streak: 0.8, dir: Math.PI / 2, len: 80, bw: 4 });
                P.area(g, [E(0.022, 0.455), E(0.048, 0.452), E(0.06, 0.47), E(0.06, 0.86), E(0.045, 0.905), E(0.024, 0.928), E(0.032, 0.86)], tone(red, -0.1), { seed: 'ex/shade', flat: true, wob: 0.3, alpha: 0.85 });
                P.rule(g, E(-0.041, 0.5), E(-0.041, 0.85), '#e58a72', 0.011 * s, { seed: 'ex/hl', alpha: 0.75, taper: 0.5 });
                P.rule(g, E(-0.05, 0.461), E(0.05, 0.461), '#6f211c', Math.max(0.8, 0.008 * s), { seed: 'ex/foot', alpha: 0.8 });
                // its label: a cream panel, a red mark, print, a dark foot
                P.area(g, [E(-0.047, 0.58), E(0.04, 0.58), E(0.04, 0.765), E(-0.047, 0.765)], '#ece7d2', { seed: 'ex/label', flat: true, wob: 0.3 });
                P.dab(g, ...E(-0.026, 0.73), 0.026 * s, 0.026 * s, 0, '#b53d2e', { seed: 'ex/mark' });
                for (let k = 0; k < 4; k++) P.rule(g, E(k ? -0.038 : -0.004, 0.735 - k * 0.034), E(0.03 - (k % 2) * 0.012, 0.735 - k * 0.034), '#4a4a52', Math.max(0.7, 0.006 * s), { seed: 'ex/pr' + k, alpha: 0.8, dry: 0.3 });
                P.area(g, [E(-0.047, 0.58), E(0.04, 0.58), E(0.04, 0.602), E(-0.047, 0.602)], '#3a3a42', { seed: 'ex/lb', flat: true, wob: 0.2 });
                // the strap of its bracket
                P.area(g, [E(-0.066, 0.8), E(0.066, 0.8), E(0.066, 0.823), E(-0.066, 0.823)], '#4b4f52', { seed: 'ex/strap', flat: true, wob: 0.3 });
                P.rule(g, E(-0.06, 0.82), E(0.03, 0.82), '#8d9294', Math.max(0.6, 0.004 * s), { seed: 'ex/strapl', alpha: 0.8 });
                // the valve, its lever and handle, the pin's ring, the gauge
                P.area(g, [E(-0.024, 0.93), E(0.024, 0.93), E(0.02, 0.985), E(-0.02, 0.985)], '#34363c', { seed: 'ex/valve', flat: true, wob: 0.3 });
                P.rule(g, E(-0.03, 1.0), E(0.075, 1.03), '#2c2e34', 0.014 * s, { seed: 'ex/lever', taper: 0.3 });
                P.rule(g, E(-0.02, 0.972), E(0.066, 0.984), '#2c2e34', 0.011 * s, { seed: 'ex/handle', taper: 0.3 });
                P.rule(g, E(-0.026, 1.006), E(0.03, 1.022), '#6a6e76', Math.max(0.6, 0.004 * s), { seed: 'ex/leverl', alpha: 0.8 });
                const ring = P.oval(...E(-0.04, 0.972), 0.012 * s, 0.012 * s, 10);
                P.stroke(g, ring.concat([ring[0]]), Math.max(0.8, 0.004 * s), '#d9b040', { seed: 'ex/pin' });
                P.dab(g, ...E(0.0, 0.956), 0.017 * s, 0.017 * s, 0, '#e9e6d6', { seed: 'ex/gauge' });
                // the hose: out of the valve, down the flank, its nozzle in a clip
                P.stroke(g, [E(0.022, 0.955), E(0.058, 0.952), E(0.08, 0.905), E(0.084, 0.78), E(0.08, 0.64)], 0.016 * s, '#22242a', { seed: 'ex/hose' });
                P.rule(g, E(0.08, 0.645), E(0.078, 0.57), '#22242a', 0.022 * s, { seed: 'ex/nozzle', taper: 0.2 });
                P.rule(g, E(0.087, 0.88), E(0.088, 0.7), '#5a5e66', Math.max(0.6, 0.004 * s), { seed: 'ex/hosel', alpha: 0.7 });
            }
            const sx0 = 2.166, sx1 = 2.238, sy0 = 1.3, sy1 = 1.668, zs = FR.z - 0.008;
            if (c.depth([sx0, sy0, zs]) > 0.4) {
                T.Q([[sx0 + 0.008, sy0 - 0.012, zw], [sx1 + 0.008, sy0 - 0.012, zw], [sx1 + 0.008, sy1 - 0.012, zw], [sx0 + 0.008, sy1 - 0.012, zw]], '#868b78', { seed: 'ex/ssh', flat: true, wob: 0.4, alpha: 0.5 });
                T.Q([[sx0, sy0, zs], [sx1, sy0, zs], [sx1, sy1, zs], [sx0, sy1, zs]], T.L('#b8402c', [2.2, 1.5, FR.z - 0.3]), { seed: 'ex/sign', drift: 0.03, wob: 0.35, streak: 0.6, dir: Math.PI / 2 });
                T.text3('ショウカキ', [sx0 + 0.013, sy1 - 0.022, zs - 0.001], [0.046, 0, 0], [0, -0.057, 0], '#f6f0dc', { seed: 'ex/t', vertical: true, gap: 0.13, wk: 0.13 });
                T.L3([sx0, sy1, zs - 0.001], [sx1, sy1, zs - 0.001], '#e38a74', 0.004, { seed: 'ex/sl', alpha: 0.9, max: 2 });
                T.L3([sx0, sy0, zs - 0.001], [sx1, sy0, zs - 0.001], '#6f211c', 0.005, { seed: 'ex/sd', alpha: 0.9, max: 2.4 });
                for (const yy of [sy0 + 0.012, sy1 - 0.01]) {
                    const sc = c.P({ x: (sx0 + sx1) / 2, y: yy, z: zs - 0.001 });
                    P.dab(g, sc.x, sc.y, 0.008 * sc.s, 0.008 * sc.s, 0, '#e9d9c4', { seed: 'ex/ss' + yy });
                }
            }
        }
        // wall shelving on the far wall under a white canopy: only its top row can be seen
        // over the gondolas
        const xs = FAR - 0.4, S = stock().farw[0];
        T.Q([[xs, 1.52, -2], [xs, 1.52, FR.z], [FAR, 1.52, FR.z], [FAR, 1.52, -2]], T.L('#9f9c8e', [xs, 1.5, 3], 'top', 0.8), { seed: 'fw/deck', flat: true });
        for (const it of S.slice().sort((p, q) => c.dist([xs, 1.6, q.z]) - c.dist([xs, 1.6, p.z]))) {
            if (it.state === 'gone') continue;
            const ln = it.ln, o = [xs + 0.03, 1.523, it.z + ln.w / 2];
            if (c.depth(o) < 0.3) continue;
            const F = P.frame(c, o, [0, 0, -ln.w], [0, ln.h * it.hk, 0], [ln.d, 0, 0]);
            if (!T.out(F)) P.item(g, F, spec(c, ln, it, [xs, 1.6, it.z], 0.92, 'left', 0.3), it.seed);
        }
        T.Q([[xs - 0.004, 1.48, -2], [xs - 0.004, 1.48, FR.z], [xs - 0.004, 1.525, FR.z], [xs - 0.004, 1.525, -2]], T.L('#dedbcc', [xs, 1.5, 3]), { seed: 'fw/lip', flat: true, wob: 0.3 });
        T.Q([[xs - 0.05, 1.86, -2], [xs - 0.05, 1.86, FR.z], [xs - 0.05, 1.98, FR.z], [xs - 0.05, 1.98, -2]], T.L('#e3e1d2', [xs, 1.9, 3]), { seed: 'fw/canopy', drift: 0.02, wob: 0.4, streak: 0.6 });
        T.L3([xs - 0.05, 1.86, -2], [xs - 0.05, 1.86, FR.z], '#f6f8ec', 0.012, { seed: 'fw/cl', n: 4, alpha: 0.9, max: 3 });
        // what is under it, lettered along the canopy: daily goods, sundries, stationery
        ['ニチヨウヒン', 'ザッカ', 'ブンボウグ', 'セッケン'].forEach((wd, k) => {
            const zs = 5.95 - k * 1.75;
            T.text3(wd, [xs - 0.052, 1.962, zs], [0, 0, -0.078], [0, -0.084, 0], '#5d7388', { seed: 'fw/w' + k, gap: 0.12 });
            const dt = c.P({ x: xs - 0.052, y: 1.92, z: zs + 0.09 });
            if (dt.depth > 0.4) P.dab(g, dt.x, dt.y, 0.05 * dt.s, 0.05 * dt.s, 0, '#6aa08c', { seed: 'fw/d' + k });
        });
        T.L3([xs - 0.05, 1.98, -2], [xs - 0.05, 1.98, FR.z], '#b4b8a6', 0.008, { seed: 'fw/ct', n: 4, alpha: 0.8, max: 2.4 });
    }

    // ------------------------------------------------------------------ the street
    // What the front window shows at night: far facades (lit and dark windows, unlit
    // signboards, shutters), the video shop and its sign, a chemist's sign, a noodle shop far
    // off, a drinks machine with a bicycle left by it, street lamps, power poles and their
    // wires, the road with its markings, the pavement lit by the store. Dark blue and warm
    // lights; everything through the same camera.
    function outside(g, c) {
        const T = tools(g, c), r = P.rng('street'), r2 = P.rng('street/detail'), XF = -11.2, RD = -0.118;
        const at = (p) => c.P({ x: p[0], y: p[1], z: p[2] });
        P.grade(g, [[-20, -20], [W + 20, -20], [W + 20, H + 20], [-20, H + 20]], [W / 2, c.cy - 620], [W / 2, c.cy + 20], ['#071727', '#0c1d2e', '#122437', '#1a2c40', '#20344a', '#293a4e'], { seed: 'sky', dir: 0.03, streak: 1, len: 200, bw: 10, wob: 0, drift: 0.02 });
        // ground: far pavement, road, near pavement
        const ground = (x0, x1, y, col, seed) => {
            const q = c.poly([[x0, y, -60], [x1, y, -60], [x1, y, 110], [x0, y, 110]]);
            if (q.length > 2) P.area(g, q, col, { seed, dir: 0, drift: 0.03, len: 120, wob: 0 });
            return q;
        };
        ground(XF, -9, -0.02, '#253345', 'st/farpave');
        ground(-9, -2.6, -0.12, '#1d2836', 'st/road');
        ground(-2.6, 0, -0.02, '#3a4058', 'st/pave');
        // the road's own face: a patch of newer asphalt, cracks, a manhole, a drain at the kerb
        T.Q([[-8.3, RD, -3.6], [-6.4, RD, -3.6], [-6.3, RD, -1.6], [-8.2, RD, -1.6]], '#18222f', { seed: 'st/patch', drift: 0.04, wob: 0.8, alpha: 0.85 });
        for (let k = 0; k < 16; k++) {
            const x = -8.8 + r2() * 6, z = -26 + r2() * 32, a = r2() * 3.1, l = 0.4 + r2() * 1.3;
            T.L3([x, RD, z], [x + Math.cos(a) * l * 0.4, RD, z + Math.sin(a) * l], r2() < 0.5 ? '#131c27' : '#28394e', 0.03, { seed: 'st/crack' + k, alpha: 0.6, dry: 0.5, max: 2.4, min: 0.5, n: 2 });
        }
        const mh = [-4.5, RD + 0.002, -0.2];
        T.Q(T.ring(mh, [0.34, 0, 0], [0, 0, 0.34], 20), '#344356', { seed: 'st/mh0', flat: true, wob: 0.3 });
        T.Q(T.ring(mh, [0.29, 0, 0], [0, 0, 0.29], 20), '#16202d', { seed: 'st/mh1', flat: true, wob: 0.3 });
        for (let k = -2; k <= 2; k++) {
            const d = k * 0.1, hw = Math.sqrt(Math.max(0, 0.27 * 0.27 - d * d));
            T.L3([mh[0] + d, mh[1], mh[2] - hw], [mh[0] + d, mh[1], mh[2] + hw], '#3a4c62', 0.02, { seed: 'st/mha' + k, alpha: 0.85, max: 2.4, min: 0.6, over: 0 });
            T.L3([mh[0] - hw, mh[1], mh[2] + d], [mh[0] + hw, mh[1], mh[2] + d], '#2d3e52', 0.02, { seed: 'st/mhb' + k, alpha: 0.85, max: 2.4, min: 0.6, over: 0 });
        }
        const mr = T.ring(mh, [0.34, 0, 0], [0, 0, 0.34], 20);
        for (let k = 11; k < 16; k++) T.L3(mr[k], mr[k + 1], '#65758d', 0.02, { seed: 'st/mhl' + k, alpha: 0.8, max: 2.2 });
        T.Q([[-8.97, RD, -2.0], [-8.62, RD, -2.0], [-8.62, RD, -1.45], [-8.97, RD, -1.45]], '#0d1723', { seed: 'st/drain', flat: true, wob: 0.3 });
        for (let k = 1; k < 5; k++) T.L3([-8.95, RD, -2.0 + k * 0.11], [-8.64, RD, -2.0 + k * 0.11], '#3f4e63', 0.025, { seed: 'st/dr' + k, max: 2, min: 0.6, over: 0 });
        // a square hydrant cover in its yellow frame; a trench cut along the lane and filled
        {
            const hx = -5.6, hz = -8.0, hq = (d) => [[hx - d, RD + 0.002, hz - d], [hx + d, RD + 0.002, hz - d], [hx + d, RD + 0.002, hz + d], [hx - d, RD + 0.002, hz + d]];
            T.Q(hq(0.36), '#7d7340', { seed: 'st/hy0', flat: true, wob: 0.4, alpha: 0.9 });
            T.Q(hq(0.29), '#263445', { seed: 'st/hy1', flat: true, wob: 0.3 });
            for (let k = -1; k <= 1; k++) T.L3([hx + k * 0.14, RD + 0.003, hz - 0.23], [hx + k * 0.14, RD + 0.003, hz + 0.23], '#415167', 0.025, { seed: 'st/hyl' + k, alpha: 0.85, max: 2.2, min: 0.6, over: 0 });
            T.L3([hx - 0.29, RD + 0.003, hz - 0.29], [hx + 0.29, RD + 0.003, hz - 0.29], '#65758d', 0.02, { seed: 'st/hye', alpha: 0.8, max: 2 });
            T.Q([[-7.05, RD, -15.5], [-6.5, RD, -15.5], [-6.45, RD, -9.2], [-7.0, RD, -9.2]], '#17212e', { seed: 'st/trench', drift: 0.04, wob: 0.7, alpha: 0.8 });
            T.L3([-6.47, RD, -15.5], [-6.45, RD, -9.2], '#334459', 0.03, { seed: 'st/trl', n: 3, alpha: 0.6, max: 2, dry: 0.4 });
            for (let z = -14.6; z < -9.4; z += 1.7) T.L3([-7.03, RD, z], [-6.47, RD, z + 0.05], '#28394e', 0.025, { seed: 'st/trj' + z.toFixed(1), alpha: 0.6, max: 1.8, dry: 0.4 });
            // the noodle shop's door and the video sign, each a smear of its colour on the road
            for (const [zz, col, a0] of [[-17.85, '#e9a85a', 0.17], [-2.5, '#e0527a', 0.12]]) {
                const gp = at([XF, 0, zz]);
                if (gp.depth > 1) P.glow(g, gp.x, gp.y + 0.62 * gp.s, 0.3 * gp.s, 0.5 * gp.s, col, a0, 'screen');
            }
        }
        // kerbs, with the joints between their stones
        T.L3([-9, -0.02, -60], [-9, -0.02, 110], '#556376', 0.1, { seed: 'st/k1', n: 9, alpha: 0.7, max: 4 });
        T.L3([-2.6, -0.02, -60], [-2.6, -0.02, 110], '#667384', 0.12, { seed: 'st/k2', n: 9, alpha: 0.8, max: 6 });
        for (let z = -24; z < 9; z += 0.9) T.L3([-9, -0.125, z], [-9, -0.01, z], '#28394e', 0.03, { seed: 'st/kj' + z.toFixed(1), alpha: 0.8, max: 1.8, min: 0.5, over: 0 });
        // markings: the lane's dashes, a zebra crossing worn by tyres, the stop line before it
        const ZB = 0.25;
        for (let z = -58; z < 110; z += 5.2) if (z + 2.4 < ZB - 1.6 || z > ZB + 3.2) T.L3([-5.8, -0.12, z], [-5.8, -0.12, z + 2.4], '#8a8fa8', 0.12, { seed: 'st/lane' + z, alpha: 0.55, max: 5, dry: 0.3 });
        for (let x = -8.75, k = 0; x < -2.9; x += 0.9, k++) {
            const q = c.poly([[x, RD, ZB], [x + 0.45, RD, ZB], [x + 0.45, RD, ZB + 3], [x, RD, ZB + 3]]);
            if (q.length > 2) P.area(g, q, tone('#8e94ae', (r2() - 0.5) * 0.05), { seed: 'st/zebra' + k, drift: 0.05, wob: 0.6, streak: 0.9, dir: T.ang([x, 0, ZB], [x, 0, ZB + 3]), alpha: 0.9 });
            for (let j = 0; j < 4; j++) {
                const z = ZB + 0.15 + r2() * 2.4, xx = x + 0.06 + r2() * 0.33;
                T.L3([xx, RD + 0.001, z], [xx + (r2() - 0.5) * 0.1, RD + 0.001, z + 0.2 + r2() * 0.5], '#1d2836', 0.035, { seed: 'st/zw' + k + j, alpha: 0.5, dry: 0.6, max: 3, min: 0.5 });
            }
        }
        T.Q([[-8.9, RD, ZB - 1.35], [-5.95, RD, ZB - 1.35], [-5.95, RD, ZB - 1.0], [-8.9, RD, ZB - 1.0]], '#848aa4', { seed: 'st/stop', drift: 0.05, wob: 0.6, streak: 0.8, dir: T.ang([-8.9, 0, ZB - 1.2], [-6, 0, ZB - 1.2]), alpha: 0.85 });
        // the store's own light on the pavement, pane by pane
        for (let i = 0; i < WIN.mull.length - 1; i++) {
            const z0 = WIN.mull[i] + 0.12, z1 = WIN.mull[i + 1] - 0.12, a = c.pt([-0.05, 0, (z0 + z1) / 2]), b = c.pt([-2.5, 0, (z0 + z1) / 2]);
            P.veil(g, c.poly([[-0.05, -0.015, z0], [-0.05, -0.015, z1], [-2.5, -0.015, z1 + 0.5], [-2.5, -0.015, z0 - 0.5]]), a, b, '#d6dcc6', 0.5, 0.04, { wob: 0.8, seed: 'st/spill' + i });
        }
        // the far facades, far ones first
        const blds = [];
        for (let z = -60; z < 110;) {
            const w = 4.6 + r() * 4.2;
            blds.push({ z0: z, z1: z + w, h: 5.6 + Math.floor(r() * 3) * 2.8 + r() * 0.9, col: ['#142435', '#1a2a3c', '#111f2e', '#1a2a3c', '#172739'][Math.floor(r() * 5)], id: blds.length, shop: r() });
            z += w + (r() < 0.25 ? 1.1 : 0.04);
        }
        blds.sort((a, b) => c.dist([XF, 3, (b.z0 + b.z1) / 2]) - c.dist([XF, 3, (a.z0 + a.z1) / 2]));
        const SHOPS = ['カメラ', 'トケイ', 'ホン', 'パン', 'ハナ', 'メガネ', 'スシ', 'クツ'], VZ0 = -3.5, VZ1 = -0.84;
        for (const b of blds) {
            const zm = (b.z0 + b.z1) / 2;
            if (c.depth([XF, 2, b.z0]) < 0.5 && c.depth([XF, 2, b.z1]) < 0.5) continue;
            // the side that looks at us, then the front
            const zs = c.eye[2] < zm ? b.z0 : b.z1;
            T.Q([[XF, -0.1, zs], [XF - 7, -0.1, zs], [XF - 7, b.h, zs], [XF, b.h, zs]], mul(b.col, 0.8), { seed: 'bs' + b.id, flat: true, wob: 0.5 });
            T.Q([[XF, -0.1, b.z0], [XF, -0.1, b.z1], [XF, b.h, b.z1], [XF, b.h, b.z0]], b.col, { seed: 'bf' + b.id, drift: 0.035, dir: Math.PI / 2, wob: 0.6, len: 60 });
            T.L3([XF, b.h, b.z0], [XF, b.h, b.z1], '#41536b', 0.07, { seed: 'br' + b.id, alpha: 0.7, max: 3 });
            // a drainpipe down one edge
            T.L3([XF + 0.05, 0, b.z1 - 0.18], [XF + 0.05, b.h, b.z1 - 0.18], tone(b.col, 0.07), 0.07, { seed: 'bp' + b.id, n: 3, alpha: 0.85, max: 2.2 });
            // windows: most dark. None is lit by chance in the stretch the view 'riku' sees
            // (z −15.6 … 1.5): behind his head the detail is drawing and value only, and the
            // lit ones there are placed by hand further down
            for (let fy = 3.2; fy + 1.3 < b.h; fy += 2.8) for (let wz = b.z0 + 0.7; wz + 1.3 < b.z1; wz += 1.95) {
                const u = r(), u2 = r(), wm = wz + 0.6, calm = wm > -15.6 && wm < 1.5, litw = !calm && u < (fy > 5 ? 0.16 : 0.42), q = [[XF + 0.02, fy, wz], [XF + 0.02, fy, wz + 1.2], [XF + 0.02, fy + 1.05, wz + 1.2], [XF + 0.02, fy + 1.05, wz]];
                const wc = litw ? ['#e6c46e', '#d8dcc0', '#7f9fc4', '#e9b070'][Math.floor(u2 * 4)] : tone(b.col, 0.035, -0.2), key = b.id + '/' + fy + '/' + wz.toFixed(1);
                T.Q(q, wc, { seed: 'bw' + key, flat: true, wob: 0.4 });
                if (litw) {
                    // a curtain half drawn, something on the sill
                    const cz = u2 < 0.5 ? wz + 0.62 : wz;
                    T.Q([[XF + 0.03, fy, cz], [XF + 0.03, fy, cz + 0.58], [XF + 0.03, fy + 1.05, cz + 0.58], [XF + 0.03, fy + 1.05, cz]], mul(wc, 0.72), { seed: 'bc' + key, flat: true, wob: 0.3 });
                    for (let k = 1; k < 3; k++) T.L3([XF + 0.035, fy, cz + k * 0.19], [XF + 0.035, fy + 1.05, cz + k * 0.19], mul(wc, 0.6), 0.03, { seed: 'bcf' + key + k, alpha: 0.6, max: 1.4 });
                    const pl = at([XF + 0.04, fy + 0.14, u2 < 0.5 ? wz + 0.3 : wz + 0.9]);
                    P.dab(g, pl.x, pl.y, 0.28 * pl.s, 0.3 * pl.s, 0, mul(wc, 0.38), { seed: 'bpl' + key });
                    const m = at([XF, fy + 0.5, wz + 0.6]);
                    P.glow(g, m.x, m.y, 1.3 * m.s, 1.1 * m.s, wc, 0.15, 'screen');
                } else if (u2 > 0.5) T.L3([XF + 0.03, fy + 0.12, wz + 0.2 + u2 * 0.3], [XF + 0.03, fy + 0.9, wz + 0.5 + u2 * 0.3], tone(b.col, 0.11), 0.07, { seed: 'bg' + key, alpha: 0.5, max: 2.4, dry: 0.3 });
                T.L3([XF + 0.03, fy, wz + 0.6], [XF + 0.03, fy + 1.05, wz + 0.6], b.col, 0.05, { seed: 'bx' + key, max: 2, alpha: 0.9 });
                T.L3([XF + 0.04, fy - 0.03, wz - 0.06], [XF + 0.04, fy - 0.03, wz + 1.26], tone(b.col, 0.08), 0.05, { seed: 'bsl' + key, max: 1.8, alpha: 0.85 });
                // an air conditioner's outdoor unit under some
                if (u > 0.62 && u < 0.86 && fy < 5) {
                    T.Q([[XF + 0.06, fy - 0.78, wz + 0.25], [XF + 0.06, fy - 0.78, wz + 0.95], [XF + 0.06, fy - 0.22, wz + 0.95], [XF + 0.06, fy - 0.22, wz + 0.25]], tone(b.col, 0.075, -0.1), { seed: 'bac' + key, flat: true, wob: 0.4 });
                    T.Q(T.ring([XF + 0.07, fy - 0.5, wz + 0.5], [0, 0, 0.19], [0, 0.19, 0], 10), tone(b.col, 0.02), { seed: 'bfan' + key, flat: true, wob: 0.3 });
                    T.L3([XF + 0.07, fy - 0.22, wz + 0.25], [XF + 0.07, fy - 0.22, wz + 0.95], tone(b.col, 0.14), 0.03, { seed: 'bacl' + key, max: 1.4, alpha: 0.8 });
                }
            }
            // an unlit signboard between the floors, lettered a shade lighter than the wall
            if (b.h > 6.3 && b.id % 4 !== 1) {
                const za = b.z0 + 0.45, zb = b.z1 - 0.45, wd = SHOPS[b.id % SHOPS.length], n = [...wd].length, ch = Math.min(0.5, (zb - za - 0.7) / (n * 1.14)), fc = tone(b.col, 0.05, 0.06, (b.id % 3 - 1) * 14);
                T.Q([[XF + 0.06, 5.15, za], [XF + 0.06, 5.15, zb], [XF + 0.06, 5.84, zb], [XF + 0.06, 5.84, za]], fc, { seed: 'bfa' + b.id, drift: 0.03, wob: 0.5, dir: Math.PI / 2 });
                T.L3([XF + 0.07, 5.84, za], [XF + 0.07, 5.84, zb], tone(fc, 0.09), 0.04, { seed: 'bfl' + b.id, alpha: 0.8, max: 1.8 });
                T.L3([XF + 0.07, 5.15, za], [XF + 0.07, 5.15, zb], tone(fc, -0.04), 0.04, { seed: 'bfd' + b.id, alpha: 0.8, max: 1.8 });
                T.text3(wd, [XF + 0.08, 5.5 + ch * 0.56, (za + zb) / 2 - (n * ch * 1.14) / 2], [0, 0, ch], [0, -ch * 1.12, 0], tone(fc, 0.13), { seed: 'bft' + b.id, gap: 0.14, wk: 0.12 });
            }
            // the ground floor: a shutter down, its slats and a box for the roll
            if (b.z1 - b.z0 > 5 && !(b.z0 < VZ1 && b.z1 > VZ0)) {
                T.Q([[XF + 0.02, 0, b.z0 + 0.6], [XF + 0.02, 0, b.z1 - 0.6], [XF + 0.02, 2.5, b.z1 - 0.6], [XF + 0.02, 2.5, b.z0 + 0.6]], tone(b.col, 0.03, -0.3), { seed: 'bsh' + b.id, flat: true, wob: 0.5 });
                for (let y = 0.3; y < 2.5; y += 0.3) T.L3([XF + 0.03, y, b.z0 + 0.6], [XF + 0.03, y, b.z1 - 0.6], tone(b.col, -0.03), 0.03, { seed: 'bsl' + b.id + y, alpha: 0.7, max: 1.6 });
                T.Q([[XF + 0.06, 2.5, b.z0 + 0.5], [XF + 0.06, 2.5, b.z1 - 0.5], [XF + 0.06, 2.78, b.z1 - 0.5], [XF + 0.06, 2.78, b.z0 + 0.5]], tone(b.col, 0.06), { seed: 'bsb' + b.id, flat: true, wob: 0.4 });
                T.L3([XF + 0.07, 2.78, b.z0 + 0.5], [XF + 0.07, 2.78, b.z1 - 0.5], tone(b.col, 0.13), 0.035, { seed: 'bsbl' + b.id, alpha: 0.8, max: 1.6 });
                // on the shutter: a notice gone pale, the lock at its foot, a letter box beside it
                const nz = lerp(b.z0 + 1, b.z1 - 1.6, P.h1(911, b.id)), ny = 1.1 + P.h1(913, b.id) * 0.6, zmid = (b.z0 + b.z1) / 2;
                T.Q([[XF + 0.04, ny, nz], [XF + 0.04, ny, nz + 0.42], [XF + 0.04, ny + 0.56, nz + 0.42], [XF + 0.04, ny + 0.56, nz]], tone(b.col, 0.12, -0.1), { seed: 'bnt' + b.id, flat: true, wob: 0.4 });
                for (let k = 0; k < 3; k++) T.L3([XF + 0.05, ny + 0.42 - k * 0.13, nz + 0.06], [XF + 0.05, ny + 0.42 - k * 0.13, nz + 0.36 - (k === 2 ? 0.12 : 0)], tone(b.col, 0.03), 0.03, { seed: 'bntl' + b.id + k, alpha: 0.8, max: 1.4 });
                T.Q([[XF + 0.04, 0.02, zmid - 0.12], [XF + 0.04, 0.02, zmid + 0.12], [XF + 0.04, 0.2, zmid + 0.12], [XF + 0.04, 0.2, zmid - 0.12]], tone(b.col, 0.09), { seed: 'blk' + b.id, flat: true, wob: 0.3 });
                T.Q([[XF + 0.05, 1.0, b.z0 + 0.14], [XF + 0.05, 1.0, b.z0 + 0.48], [XF + 0.05, 1.42, b.z0 + 0.48], [XF + 0.05, 1.42, b.z0 + 0.14]], tone(b.col, 0.1, 0.05, 20), { seed: 'bmb' + b.id, flat: true, wob: 0.3 });
                T.L3([XF + 0.06, 1.3, b.z0 + 0.19], [XF + 0.06, 1.3, b.z0 + 0.43], tone(b.col, -0.02), 0.04, { seed: 'bmbl' + b.id, max: 1.6 });
            }
        }
        // the video shop across the road: its lit front, an awning, and its sign, ビデオ, up the wall
        T.Q([[XF + 0.03, 0.25, VZ0 + 0.2], [XF + 0.03, 0.25, VZ1 - 0.2], [XF + 0.03, 2.25, VZ1 - 0.2], [XF + 0.03, 2.25, VZ0 + 0.2]], '#d9b566', { seed: 'vshop', drift: 0.05, dir: 0, wob: 0.6 });
        for (let k = 0; k < 6; k++) T.Q([[XF + 0.04, 0.5 + (k % 2) * 0.75, VZ0 + 0.3 + k * 0.36], [XF + 0.04, 0.5 + (k % 2) * 0.75, VZ0 + 0.6 + k * 0.36], [XF + 0.04, 1.1 + (k % 2) * 0.75, VZ0 + 0.6 + k * 0.36], [XF + 0.04, 1.1 + (k % 2) * 0.75, VZ0 + 0.3 + k * 0.36]], ['#8a4a3a', '#3f5f8a', '#5a7a4a', '#a8823a'][k % 4], { seed: 'vposter' + k, flat: true, wob: 0.4 });
        T.Q([[XF + 0.05, 2.25, VZ0], [XF + 0.05, 2.25, VZ1], [XF + 0.05, 2.75, VZ1], [XF + 0.05, 2.75, VZ0]], '#24374e', { seed: 'vawn', flat: true, wob: 0.5 });
        for (let k = 1; k < 7; k++) T.L3([XF + 0.06, 2.25, VZ0 + k * 0.38], [XF + 0.06, 2.75, VZ0 + k * 0.38], '#3b516c', 0.05, { seed: 'vawl' + k, alpha: 0.7, max: 2 });
        const vm = at([XF, 1.2, (VZ0 + VZ1) / 2]);
        if (vm.depth > 1) P.glow(g, vm.x, vm.y, 2.4 * vm.s, 1.6 * vm.s, '#e9b866', 0.2, 'screen');
        {
            const za = -2.85, zb = -2.15, y0 = 3.45, y1 = 5.25, sx = XF + 0.3, sm = at([sx, (y0 + y1) / 2, (za + zb) / 2]);
            if (sm.depth > 1) {
                P.glow(g, sm.x, sm.y, 1.5 * sm.s, 1.9 * sm.s, '#f0608a', 0.26, 'screen');
                T.Q([[sx, y0, za], [sx, y0, zb], [sx + 0.25, y0, zb], [sx + 0.25, y1, zb], [sx, y1, zb], [sx, y1, za]], '#8f2c4c', { seed: 'vsign0', flat: true, wob: 0.4 });
                T.Q([[sx, y0, za], [sx, y0, zb], [sx, y1, zb], [sx, y1, za]], '#d8456e', { seed: 'vsign', drift: 0.04, wob: 0.5, dir: Math.PI / 2 });
                T.Q([[sx + 0.01, y0 + 0.08, za + 0.07], [sx + 0.01, y0 + 0.08, zb - 0.07], [sx + 0.01, y1 - 0.08, zb - 0.07], [sx + 0.01, y1 - 0.08, za + 0.07]], '#ef6f8f', { seed: 'vsign2', flat: true, wob: 0.4 });
                T.text3('ビデオ', [sx + 0.02, y1 - 0.16, za + 0.11], [0, 0, 0.48], [0, -0.5, 0], '#fff4dc', { seed: 'bideo', vertical: true, gap: 0.06, wk: 0.14 });
                for (const yy of [y0 + 0.3, y1 - 0.3]) T.L3([sx + 0.1, yy, za], [XF, yy, za], '#1c2939', 0.05, { seed: 'vbr' + yy, max: 2.4 });
            }
        }
        // one lit window beside the sign, its curtain half drawn and a plant on the sill
        {
            const za = -1.9, zb = -1.15, y0 = 3.35, y1 = 4.3, m = at([XF, 3.8, (za + zb) / 2]);
            if (m.depth > 1) {
                T.Q([[XF + 0.03, y0, za], [XF + 0.03, y0, zb], [XF + 0.03, y1, zb], [XF + 0.03, y1, za]], '#e2c272', { seed: 'lw', drift: 0.03, wob: 0.4 });
                T.Q([[XF + 0.04, y0, za], [XF + 0.04, y0, za + 0.34], [XF + 0.04, y1, za + 0.3], [XF + 0.04, y1, za]], '#b08a4a', { seed: 'lw/c', flat: true, wob: 0.4 });
                for (let k = 1; k < 3; k++) T.L3([XF + 0.05, y0, za + k * 0.11], [XF + 0.05, y1, za + k * 0.1], '#8a6a36', 0.03, { seed: 'lw/f' + k, alpha: 0.7, max: 1.5 });
                T.L3([XF + 0.05, y0, (za + zb) / 2 + 0.1], [XF + 0.05, y1, (za + zb) / 2 + 0.1], '#5a4a30', 0.05, { seed: 'lw/m', max: 2.4 });
                T.L3([XF + 0.05, (y0 + y1) / 2 + 0.1, za], [XF + 0.05, (y0 + y1) / 2 + 0.1, zb], '#5a4a30', 0.04, { seed: 'lw/t', max: 2 });
                const pl = at([XF + 0.06, y0 + 0.2, zb - 0.2]);
                P.dab(g, pl.x, pl.y, 0.3 * pl.s, 0.34 * pl.s, 0, '#3a4a30', { seed: 'lw/p' });
                P.dab(g, pl.x, pl.y + 0.2 * pl.s, 0.2 * pl.s, 0.14 * pl.s, 0, '#6a4a34', { seed: 'lw/pot' });
                T.L3([XF + 0.05, y0 - 0.03, za - 0.06], [XF + 0.05, y0 - 0.03, zb + 0.06], '#38485d', 0.06, { seed: 'lw/s', max: 2.4 });
                P.glow(g, m.x, m.y, 1.0 * m.s, 0.9 * m.s, '#e9c070', 0.14, 'screen');
            }
        }
        // planters and an unlit board left out on the far pavement: dark shapes with a lit edge
        for (const [z, kind] of [[-16.0, 0], [-12.6, 1], [-9.3, 0], [-6.1, 0], [1.7, 1], [4.2, 0]]) {
            const q = at([XF + 0.5, 0.3, z]);
            if (q.depth < 1) continue;
            if (kind === 0) {
                T.Q([[XF + 0.55, 0, z - 0.4], [XF + 0.55, 0, z + 0.4], [XF + 0.55, 0.42, z + 0.4], [XF + 0.55, 0.42, z - 0.4]], '#283647', { seed: 'pl' + z, flat: true, wob: 0.4 });
                for (let k = 0; k < 5; k++) P.dab(g, q.x + (k / 4 - 0.5) * 0.66 * q.s, q.y - (0.28 + P.h1(921, k + z * 7) * 0.3) * q.s, 0.3 * q.s, 0.42 * q.s, (k - 2) * 0.3, k % 2 ? '#22324a' : '#2c4050', { seed: 'plf' + z + k });
                T.L3([XF + 0.56, 0.42, z - 0.4], [XF + 0.56, 0.42, z + 0.4], '#55657c', 0.03, { seed: 'pll' + z, max: 1.8, alpha: 0.85 });
            } else {
                T.Q([[XF + 0.7, 0, z - 0.26], [XF + 0.7, 0, z + 0.26], [XF + 0.62, 0.95, z + 0.24], [XF + 0.62, 0.95, z - 0.24]], '#2c3b4e', { seed: 'ab' + z, flat: true, wob: 0.4 });
                T.Q([[XF + 0.7, 0.2, z - 0.2], [XF + 0.7, 0.2, z + 0.2], [XF + 0.63, 0.85, z + 0.18], [XF + 0.63, 0.85, z - 0.18]], '#415166', { seed: 'ab2' + z, flat: true, wob: 0.3 });
                for (let k = 0; k < 3; k++) T.L3([XF + 0.69, 0.7 - k * 0.17, z - 0.13], [XF + 0.69, 0.7 - k * 0.17, z + 0.13 - (k === 2 ? 0.1 : 0)], '#737da6', 0.035, { seed: 'abl' + z + k, max: 1.8, alpha: 0.85 });
            }
        }
        // the chemist's sign in the next pane of the view 'riku': a pale lit box, クスリ
        {
            const za = -0.58, zb = -0.18, y0 = 2.2, y1 = 4.0, sx = XF + 0.25, sm = at([sx, (y0 + y1) / 2, (za + zb) / 2]);
            if (sm.depth > 1) {
                P.glow(g, sm.x, sm.y, 1.2 * sm.s, 1.6 * sm.s, '#bfe6cc', 0.22, 'screen');
                T.Q([[sx, y0, zb], [sx + 0.22, y0, zb], [sx + 0.22, y1, zb], [sx, y1, zb]], '#587a66', { seed: 'ksign0', flat: true, wob: 0.4 });
                T.Q([[sx, y0, za], [sx, y0, zb], [sx, y1, zb], [sx, y1, za]], '#d3ead4', { seed: 'ksign', drift: 0.03, wob: 0.5, dir: Math.PI / 2 });
                T.Q([[sx + 0.01, y1 - 0.34, za + 0.04], [sx + 0.01, y1 - 0.34, zb - 0.04], [sx + 0.01, y1 - 0.05, zb - 0.04], [sx + 0.01, y1 - 0.05, za + 0.04]], '#3f8a66', { seed: 'ksign1', flat: true, wob: 0.3 });
                T.Q(T.ring([sx + 0.02, y1 - 0.195, (za + zb) / 2], [0, 0, 0.09], [0, 0.09, 0], 12), '#e9f4e6', { seed: 'ksign2', flat: true, wob: 0.25 });
                T.text3('クスリ', [sx + 0.02, y1 - 0.44, za + 0.06], [0, 0, 0.28], [0, -0.36, 0], '#2f6a4a', { seed: 'kusuri', vertical: true, gap: 0.1, wk: 0.14 });
                T.L3([sx + 0.02, y0 + 0.07, za + 0.05], [sx + 0.02, y0 + 0.07, zb - 0.05], '#3f8a66', 0.05, { seed: 'ksign3', max: 3, alpha: 0.9 });
            }
        }
        // a noodle shop far down the street: a lit doorway under its curtain, a red lantern,
        // a lit window over it
        {
            const za = -18.3, zb = -17.4, dm = at([XF, 1, (za + zb) / 2]);
            if (dm.depth > 1) {
                T.Q([[XF + 0.03, 3.3, za], [XF + 0.03, 3.3, zb + 0.3], [XF + 0.03, 4.3, zb + 0.3], [XF + 0.03, 4.3, za]], '#d9bb6c', { seed: 'rm/win', flat: true, wob: 0.4 });
                T.L3([XF + 0.04, 3.3, (za + zb) / 2 + 0.15], [XF + 0.04, 4.3, (za + zb) / 2 + 0.15], '#6a5a3a', 0.06, { seed: 'rm/wl', max: 2 });
                P.glow(g, dm.x, dm.y, 1.6 * dm.s, 1.5 * dm.s, '#e9a85a', 0.24, 'screen');
                T.Q([[XF + 0.03, 0, za], [XF + 0.03, 0, zb], [XF + 0.03, 2.05, zb], [XF + 0.03, 2.05, za]], '#e0aa5c', { seed: 'rm/door', drift: 0.05, wob: 0.5 });
                T.Q([[XF + 0.04, 0, za + 0.3], [XF + 0.04, 0, zb - 0.3], [XF + 0.04, 0.9, zb - 0.3], [XF + 0.04, 0.9, za + 0.3]], '#8a5a34', { seed: 'rm/counter', flat: true, wob: 0.4 });
                T.Q([[XF + 0.06, 1.45, za - 0.05], [XF + 0.06, 1.45, zb + 0.05], [XF + 0.06, 2.05, zb + 0.05], [XF + 0.06, 2.05, za - 0.05]], '#8a2f2a', { seed: 'rm/noren', flat: true, wob: 0.5 });
                for (let k = 1; k < 3; k++) T.L3([XF + 0.07, 1.45, za + k * 0.32], [XF + 0.07, 1.85, za + k * 0.32], '#5a1c1a', 0.04, { seed: 'rm/slit' + k, max: 1.6 });
                T.text3('ラーメン', [XF + 0.07, 1.98, za + 0.06], [0, 0, 0.2], [0, -0.3, 0], '#f4e6c4', { seed: 'rm/t', gap: 0.06, wk: 0.13 });
                // someone on a stool at the counter, seen from behind
                const cu = at([XF + 0.3, 1.0, zb - 0.26]);
                P.dab(g, cu.x, cu.y + 0.25 * cu.s, 0.4 * cu.s, 0.8 * cu.s, 0, '#1f2a39', { seed: 'rm/body' });
                P.dab(g, cu.x, cu.y - 0.3 * cu.s, 0.24 * cu.s, 0.27 * cu.s, 0, '#141d28', { seed: 'rm/head' });
                const ln = at([XF + 0.35, 1.5, zb + 0.28]);
                P.glow(g, ln.x, ln.y, 0.7 * ln.s, 0.8 * ln.s, '#e85a3a', 0.4, 'screen');
                P.dab(g, ln.x, ln.y, 0.3 * ln.s, 0.52 * ln.s, 0, '#d8482e', { seed: 'rm/lan' });
                P.dab(g, ln.x, ln.y, 0.12 * ln.s, 0.4 * ln.s, 0, '#f08a4a', { seed: 'rm/lan2', alpha: 0.8 });
            }
        }
        // a drinks machine glowing on the far pavement, a bicycle left in front of it
        {
            const xv = XF + 0.75, za = -0.5, zb = 0.15, zc = (za + zb) / 2, vq = at([xv, 0.95, zc]);
            if (vq.depth > 1) {
                const pool = at([xv + 0.7, 0, zc]);
                P.glow(g, pool.x, pool.y, 1.5 * pool.s, 0.32 * pool.s, '#cfeef2', 0.34, 'screen');
                P.glow(g, vq.x, vq.y, 1.4 * vq.s, 1.7 * vq.s, '#bfe6f0', 0.24, 'screen');
                const zs = c.eye[2] > zc ? zb : za;
                T.Q([[xv, -0.02, zs], [XF, -0.02, zs], [XF, 1.85, zs], [xv, 1.85, zs]], '#56667e', { seed: 'vend/side', flat: true, wob: 0.4 });
                T.Q([[xv, -0.02, za], [xv, -0.02, zb], [xv, 1.85, zb], [xv, 1.85, za]], '#d6e6e6', { seed: 'vend', drift: 0.03, wob: 0.5 });
                T.Q([[xv + 0.01, 1.55, za], [xv + 0.01, 1.55, zb], [xv + 0.01, 1.85, zb], [xv + 0.01, 1.85, za]], '#c9463c', { seed: 'vendt', flat: true, wob: 0.4 });
                T.text3('ドリンク', [xv + 0.02, 1.79, za + 0.045], [0, 0, 0.125], [0, -0.19, 0], '#fff2d6', { seed: 'vend/t', gap: 0.1, wk: 0.14 });
                T.Q([[xv + 0.01, 0.7, za + 0.04], [xv + 0.01, 0.7, zb - 0.16], [xv + 0.01, 1.5, zb - 0.16], [xv + 0.01, 1.5, za + 0.04]], '#f4faf0', { seed: 'vend/win', flat: true, wob: 0.3 });
                for (let row = 0; row < 3; row++) {
                    for (let k = 0; k < 4; k++) {
                        const q = at([xv + 0.02, 0.86 + row * 0.26, za + 0.1 + k * 0.115]), col = ['#c9463c', '#3f7fae', '#e3b84a', '#4f8a5a', '#e58a2e', '#385b7f'][(k + row * 2) % 6];
                        P.dab(g, q.x, q.y, 0.075 * q.s, 0.15 * q.s, 0, col, { seed: 'vc' + row + k });
                        P.dab(g, q.x, q.y - 0.02 * q.s, 0.06 * q.s, 0.03 * q.s, 0, '#f4f0dc', { seed: 'vl' + row + k, alpha: 0.85 });
                    }
                    T.L3([xv + 0.02, 0.76 + row * 0.26, za + 0.05], [xv + 0.02, 0.76 + row * 0.26, zb - 0.17], '#8fa6b8', 0.02, { seed: 'vsh' + row, max: 2, over: 0 });
                }
                T.Q([[xv + 0.01, 0.75, zb - 0.13], [xv + 0.01, 0.75, zb - 0.03], [xv + 0.01, 1.4, zb - 0.03], [xv + 0.01, 1.4, zb - 0.13]], '#8fa2b6', { seed: 'vend/coin', flat: true, wob: 0.3 });
                for (const yy of [1.28, 1.1, 0.9]) {
                    const q = at([xv + 0.02, yy, zb - 0.08]);
                    P.dab(g, q.x, q.y, 0.05 * q.s, 0.045 * q.s, 0, yy > 1.2 ? '#e9d27a' : '#2f3a54', { seed: 'vco' + yy });
                }
                T.Q([[xv + 0.01, 0.14, za + 0.08], [xv + 0.01, 0.14, zb - 0.08], [xv + 0.01, 0.42, zb - 0.08], [xv + 0.01, 0.42, za + 0.08]], '#36425c', { seed: 'vend/flap', flat: true, wob: 0.3 });
                T.Q([[xv + 0.01, -0.02, za], [xv + 0.01, -0.02, zb], [xv + 0.01, 0.08, zb], [xv + 0.01, 0.08, za]], '#6f8296', { seed: 'vendb', flat: true, wob: 0.3 });
                T.L3([xv + 0.02, 1.85, za], [xv + 0.02, 1.85, zb], '#f6fbf4', 0.03, { seed: 'vend/l', max: 2.4, alpha: 0.9 });
            }
            // the bicycle: a dark shape against the machine's light, the lamp catching its top edges
            const xb = -9.75, zb0 = 0.1, B = (dz, y) => c.pt([xb, y, zb0 + dz]), bs = c.scaleAt([xb, 0.5, zb0]), ink = '#0e1824', rimc = '#c4a468';
            if (c.depth([xb, 0.5, zb0 - 0.9]) > 1 && c.depth([xb, 0.5, zb0 + 0.9]) > 1) {
                const lw = Math.max(1.2, 0.034 * bs), sh = at([xb + 0.25, 0, zb0]);
                P.glow(g, sh.x, sh.y, 1.0 * sh.s, 0.1 * sh.s, '#09121c', 0.5, 'multiply');
                const wheel = (dz) => {
                    const rim = T.ring([xb, 0.33, zb0 + dz], [0, 0, 0.33], [0, 0.33, 0], 18).map((p) => c.pt(p)), hub = B(dz, 0.33);
                    for (let k = 0; k < 18; k++) P.rule(g, rim[k], rim[(k + 1) % 18], ink, lw * 1.25, { seed: 'bk/w' + dz + k, over: 0.5, dry: 0 });
                    for (let k = 0; k < 18; k += 3) P.rule(g, hub, rim[k], ink, Math.max(0.6, lw * 0.3), { seed: 'bk/s' + dz + k, alpha: 0.8, over: 0 });
                    for (let k = 3; k < 7; k++) P.rule(g, [rim[k][0], rim[k][1] - lw * 0.5], [rim[k + 1][0], rim[k + 1][1] - lw * 0.5], rimc, Math.max(0.7, lw * 0.4), { seed: 'bk/r' + dz + k, alpha: 0.75, over: 0 });
                };
                wheel(-0.52);
                wheel(0.52);
                const tube = (a, b, w = 1, col = ink) => P.rule(g, B(a[0], a[1]), B(b[0], b[1]), col, lw * w, { seed: 'bk/t' + a[0] + b[1], over: 0, dry: 0 });
                tube([-0.52, 0.33], [-0.08, 0.3]);
                tube([-0.08, 0.3], [-0.24, 0.86], 1.1);
                tube([-0.52, 0.33], [-0.22, 0.78]);
                tube([-0.08, 0.3], [0.2, 0.62], 1.2);
                tube([0.2, 0.62], [0.36, 0.86], 1.2);
                tube([0.36, 0.86], [0.52, 0.33], 1.1);
                tube([0.36, 0.86], [0.3, 1.04]);
                tube([0.22, 1.06], [0.4, 1.03], 1.3);
                tube([-0.36, 0.9], [-0.12, 0.89], 2.2);
                tube([-0.8, 0.7], [-0.3, 0.68], 0.8);
                tube([-0.78, 0.7], [-0.52, 0.33], 0.6);
                tube([-0.1, 0.3], [-0.26, 0.02], 0.7);
                // the basket on the handlebars: wire, see-through
                const bq = [[0.42, 0.74], [0.74, 0.76], [0.78, 1.0], [0.4, 0.98]];
                bq.forEach((p, k) => tube(p, bq[(k + 1) % 4], 0.6));
                for (let k = 1; k < 4; k++) tube([0.42 + k * 0.085, 0.75], [0.4 + k * 0.095, 0.99], 0.35);
                tube([0.41, 0.86], [0.76, 0.88], 0.35);
                tube([-0.36, 0.925], [-0.12, 0.915], 0.5, rimc);
                tube([0.4, 0.995], [0.78, 1.015], 0.45, rimc);
                tube([0.22, 1.08], [0.4, 1.05], 0.4, rimc);
            }
        }
        // street lamps along the far kerb, warm: the head on its arm, the cone of its light,
        // the pool on the pavement and the kerb
        for (let k = -2; k < 4; k++) {
            const z = LAMP.z + k * 20, top = at([LAMP.hx, LAMP.hy, z]);
            if (top.depth < 1) continue;
            const gr = at([LAMP.hx - 0.3, 0, z]);
            P.glow(g, gr.x, gr.y, 3.6 * gr.s, 0.8 * gr.s, '#d9a45c', 0.3, 'screen');
            P.veil(g, c.poly([[LAMP.hx, LAMP.hy, z - 0.2], [LAMP.hx, LAMP.hy, z + 0.2], [LAMP.hx - 0.3, 0, z + 2.2], [LAMP.hx - 0.3, 0, z - 2.2]]), [top.x, top.y], [gr.x, gr.y], '#f0c070', 0.2, 0.03, { op: 'screen' });
            const lb = at([LAMP.x, 0, z]);
            if (lb.depth > 1) P.dab(g, lb.x - 0.14 * lb.s, lb.y + 0.012 * lb.s, 0.5 * lb.s, 0.085 * lb.s, 0, '#0b1623', { seed: 'lps' + z, alpha: 0.5 });
            T.L3([LAMP.x, 0, z], [LAMP.x, LAMP.h, z], '#364252', 0.11, { seed: 'lp' + z, n: 3, max: 5 });
            T.L3([LAMP.x + 0.002, 1.1, z], [LAMP.x + 0.002, 1.3, z], '#a9a587', 0.115, { seed: 'lpn' + z, max: 5.2 });
            T.L3([LAMP.x + 0.003, 1.17, z], [LAMP.x + 0.003, 1.25, z], '#566070', 0.05, { seed: 'lpm' + z, max: 2.4, alpha: 0.8 });
            T.L3([LAMP.x + 0.04, 0, z], [LAMP.x + 0.04, LAMP.h, z], '#8a7a66', 0.03, { seed: 'lpl' + z, n: 3, max: 1.6, alpha: 0.7 });
            T.L3([LAMP.x, 0, z], [LAMP.x, 0.5, z], '#253345', 0.17, { seed: 'lpb' + z, max: 8 });
            T.L3([LAMP.x, LAMP.h, z], [LAMP.hx + 0.1, LAMP.hy + 0.06, z], '#364252', 0.08, { seed: 'la' + z, max: 4 });
            P.glow(g, top.x, top.y, 2.2 * top.s, 2.2 * top.s, '#f0b866', 0.32, 'screen');
            P.glow(g, top.x, top.y, 0.7 * top.s, 0.7 * top.s, '#ffe2a8', 0.7, 'screen');
            P.dab(g, top.x, top.y - 0.07 * top.s, Math.max(4, 0.5 * top.s), Math.max(2, 0.12 * top.s), 0, '#455160', { seed: 'lc' + z });
            P.dab(g, top.x, top.y, Math.max(3, 0.42 * top.s), Math.max(2, 0.2 * top.s), 0, '#fff0c8', { seed: 'lh' + z });
        }
        // power poles along the far kerb: a crossarm, a transformer on some, the wires sagging
        // between them; then the near kerb's, close and dark
        const sag = (a, b, x, y, drop, key, wm, x2 = x) => {
            let prev = null;
            for (let k = 0; k <= 10; k++) {
                const u = k / 10, p = [lerp(x, x2, u), y - drop * 4 * u * (1 - u), lerp(a, b, u)];
                if (prev) T.L3(prev, p, '#0c151f', wm, { seed: key + k, max: 2, min: 0.6, over: 0.5 });
                prev = p;
            }
        };
        const far = [-40, -13.9, 12.1, 38.1, 64], xp = -9.4;
        far.forEach((z, i) => {
            if (c.depth([xp, 3, z]) < 0.8) return;
            T.Q([[xp, 0, z - 0.12], [xp, 0, z + 0.12], [xp, 6.5, z + 0.12], [xp, 6.5, z - 0.12]], '#0e1a28', { seed: 'fpole' + z, flat: true, wob: 0.4 });
            T.L3([xp + 0.01, 0, z + (c.eye[2] > z ? 0.09 : -0.09)], [xp + 0.01, 6.5, z + (c.eye[2] > z ? 0.09 : -0.09)], '#4c586a', 0.04, { seed: 'fpl' + z, n: 3, alpha: 0.7, max: 2.4 });
            T.L3([xp - 0.6, 6.05, z], [xp + 0.6, 6.05, z], '#0e1a28', 0.09, { seed: 'farm' + z, max: 4 });
            T.L3([xp - 0.45, 4.52, z], [xp + 0.45, 4.52, z], '#0e1a28', 0.08, { seed: 'farm2' + z, max: 3 });
            for (const dx of [-0.4, 0.4]) {
                const q = at([xp + dx, 4.6, z]);
                P.dab(g, q.x, q.y, 0.08 * q.s, 0.14 * q.s, 0, '#7d86a6', { seed: 'fins' + z + dx });
            }
            if (i % 2 === 1) {
                // the transformer: a grey can on a bracket, its ribs, three insulators on top
                const zt = z + (c.eye[2] > z ? 0.42 : -0.42);
                T.Q([[xp + 0.3, 3.5, zt - 0.28], [xp + 0.3, 3.5, zt + 0.28], [xp + 0.3, 4.3, zt + 0.28], [xp + 0.3, 4.3, zt - 0.28]], '#46566b', { seed: 'ftr' + z, drift: 0.04, wob: 0.4 });
                for (let k = 1; k < 4; k++) T.L3([xp + 0.31, 3.5, zt - 0.28 + k * 0.14], [xp + 0.31, 4.3, zt - 0.28 + k * 0.14], '#253446', 0.035, { seed: 'ftr' + z + k, max: 1.6, alpha: 0.85 });
                T.L3([xp + 0.31, 4.3, zt - 0.28], [xp + 0.31, 4.3, zt + 0.28], '#8a93b8', 0.045, { seed: 'ftrl' + z, max: 2, alpha: 0.9 });
                T.L3([xp + 0.31, 3.5, zt - 0.3], [xp + 0.31, 3.5, z], '#0e1a28', 0.07, { seed: 'ftrb' + z, max: 2.6 });
                for (let k = 0; k < 3; k++) {
                    const q = at([xp + 0.3, 4.4, zt - 0.18 + k * 0.18]);
                    P.dab(g, q.x, q.y, 0.07 * q.s, 0.16 * q.s, 0, '#7d86a6', { seed: 'fti' + z + k });
                }
                T.L3([xp + 0.3, 4.44, zt], [xp + 0.4, 4.6, z], '#0c151f', 0.02, { seed: 'ftw' + z, max: 1.4, min: 0.5 });
                // the drop to the house across the pavement
                sag(z, z - 2.6, xp, 4.5, 0.12, 'fdrop' + z, 0.022, XF + 0.1);
            }
        });
        for (let i = 0; i < far.length - 1; i++) for (const [x, y] of [[xp - 0.55, 6.1], [xp + 0.55, 6.1], [xp, 6.45], [xp + 0.35, 5.8]]) sag(far[i], far[i + 1], x, y, 0.45, 'fwire' + i + x + y, 0.03);
        for (let i = 0; i < far.length - 1; i++) for (const [x, y] of [[xp - 0.4, 4.62], [xp + 0.4, 4.62], [xp, 4.3]]) sag(far[i], far[i + 1], x, y, 0.4, 'fwlo' + i + x + y, y < 4.4 ? 0.05 : 0.03);
        const poles = [-20, -6, 8, 22, 36, 50];
        for (const z of poles) {
            if (c.depth([-2.85, 3, z]) < 0.6) continue;
            T.Q([[-2.85, 0, z - 0.14], [-2.85, 0, z + 0.14], [-2.85, 9, z + 0.14], [-2.85, 9, z - 0.14]], '#131d29', { seed: 'pole' + z, flat: true, wob: 0.5 });
            T.L3([-2.84, 0, z + (c.eye[2] > z ? 0.11 : -0.11)], [-2.84, 9, z + (c.eye[2] > z ? 0.11 : -0.11)], '#59607c', 0.05, { seed: 'polel' + z, n: 3, alpha: 0.7, max: 5 });
            T.L3([-3.6, 7.6, z], [-2.1, 7.6, z], '#131d29', 0.09, { seed: 'arm' + z, max: 5 });
        }
        for (let i = 0; i < poles.length - 1; i++) for (const [x, y] of [[-3.5, 7.7], [-2.2, 7.7], [-2.85, 8.9]]) sag(poles[i], poles[i + 1], x, y, 0.55, 'wire' + i + x, 0.025);
    }
    // The front window and its wall. The street is painted through the panes; then what
    // the glass itself carries: the tubes' reflections, paper taped inside.
    function windowWall(g, c) {
        const T = tools(g, c), M = WIN.mull;
        const panes = [];
        for (let i = 0; i < M.length - 1; i++) {
            const q = c.poly([[0, WIN.y0, M[i] + 0.03], [0, WIN.y0, M[i + 1] - 0.03], [0, WIN.y1, M[i + 1] - 0.03], [0, WIN.y1, M[i] + 0.03]]);
            if (q.length > 2) panes.push(q);
        }
        if (panes.length) {
            g.save();
            g.beginPath();
            for (const q of panes) {
                g.moveTo(q[0][0], q[0][1]);
                for (let k = 1; k < q.length; k++) g.lineTo(q[k][0], q[k][1]);
                g.closePath();
            }
            g.clip();
            outside(g, c);
            // the store in the glass: the tubes as soft streaks, a faint haze of its light
            P.soft(g, 3.5, (gg) => {
                for (const x of TUBES.rows.slice(0, 2)) for (const z of TUBES.z) {
                    const s = c.seg([-x, TUBES.y, z - 0.6], [-x, TUBES.y, z + 0.6]);
                    if (s) P.rule(gg, s[0], s[1], '#dcebdc', clamp(0.05 * c.scaleAt([-x, TUBES.y, z]), 2, 30), { seed: 'refl' + x + z, alpha: x < 1 ? 0.26 : 0.14, dry: 0 });
                }
            });
            P.veil(g, [[0, 0], [W, 0], [W, H], [0, H]], [W / 2, c.cy - 500], [W / 2, c.cy + 200], '#b7c8c4', 0.1, 0.02);
            // posters taped inside, seen from behind: paper with the lettering showing through
            const poster = (z0, z1, y0, y1, word, ink, seed, extra) => {
                const x = 0.006, q = c.poly([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]]);
                if (q.length < 3 || c.depth([x, y0, z0]) < 0.25) return;
                P.area(g, q, T.L('#d9d6c3', [x, (y0 + y1) / 2, z0], 'front', 0.98), { seed, drift: 0.03, wob: 0.7, dir: Math.PI / 2, streak: 0.7 });
                // read from the street the word runs towards −z; from here it shows reversed
                const n = [...word].length, w = Math.abs(z1 - z0), zr = Math.max(z0, z1), cw = Math.min((w * 0.84) / (n * 1.1), (y1 - y0) * 0.36);
                const tl = c.pt([x, y1 - (y1 - y0) * 0.14, zr - w * 0.08]), tr = c.pt([x, y1 - (y1 - y0) * 0.14, zr - w * 0.08 - cw]), bl = c.pt([x, y1 - (y1 - y0) * 0.14 - cw * 1.15, zr - w * 0.08]);
                P.letter(g, word, { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] }, { col: ink, w: clamp(Math.abs(bl[1] - tl[1]) * 0.15, 0.8, 9), alpha: 0.34, seed, gap: 0.1 });
                const yb = y1 - (y1 - y0) * 0.14 - cw * 1.15 - (y1 - y0) * 0.08;
                T.Q([[x, y0 + (y1 - y0) * 0.1, zr - w * 0.12], [x, y0 + (y1 - y0) * 0.1, zr - w * 0.88], [x, yb, zr - w * 0.88], [x, yb, zr - w * 0.12]], mix('#d9d6c3', ink, 0.16), { seed: seed + 'b', flat: true, wob: 0.6 });
                if (extra) {
                    const e0 = c.pt([x, yb - 0.02, zr - w * 0.2]), e1 = c.pt([x, yb - 0.02, zr - w * 0.2 - cw * 0.6]), e2 = c.pt([x, yb - 0.02 - cw * 0.7, zr - w * 0.2]);
                    P.letter(g, extra, { o: e0, u: [e1[0] - e0[0], e1[1] - e0[1]], v: [e2[0] - e0[0], e2[1] - e0[1]] }, { col: '#5a5a66', w: clamp(Math.abs(e2[1] - e0[1]) * 0.14, 0.7, 6), alpha: 0.3, seed: seed + 'e' });
                }
                // the folds it came in: one across, one down
                T.L3([x, (y0 + y1) / 2 + 0.01, z0], [x, (y0 + y1) / 2 + 0.01, z1], '#f0eee0', 0.004, { seed: seed + 'f1', alpha: 0.6, max: 2.4, dry: 0.3 });
                T.L3([x, (y0 + y1) / 2, z0], [x, (y0 + y1) / 2, z1], '#a9a694', 0.004, { seed: seed + 'f2', alpha: 0.5, max: 2.4, dry: 0.3 });
                T.L3([x, y0, (z0 + z1) / 2], [x, y1, (z0 + z1) / 2], '#b3b09e', 0.004, { seed: seed + 'f3', alpha: 0.45, max: 2.4, dry: 0.3 });
                // tape at the corners, the lower edge lifting a little
                for (const [yy, zz] of [[y1, z0], [y1, z1], [y0, z0], [y0, z1]]) {
                    const t = c.P({ x: x + 0.002, y: yy, z: zz });
                    if (t.depth > 0.25) tapeStrip(g, t.x, t.y, 0.062 * t.s, 0.02 * t.s, ((zz === z0) === (yy === y1) ? 1 : -1) * 0.7, seed + 'tp' + yy + zz);
                }
                T.L3([x, y0, z0], [x, y0, z1], '#8f8d7e', 0.006, { seed: seed + 'l', alpha: 0.7, max: 3 });
                T.L3([x, y1, z0], [x, y1, z1], '#efece0', 0.005, { seed: seed + 't', alpha: 0.8, max: 3 });
            };
            poster(...POSTERS[0], 'セール', '#b8402c', 'poster/a', '100円');
            poster(...POSTERS[1], 'アルバイト', '#2f4f8a', 'poster/b');
            poster(...POSTERS[2], '新発売', '#b8402c', 'poster/c', '198円');
            g.restore();
        }
        // the wall above the glass and the pier at the fridges' end
        const hw = c.poly([[0, WIN.y1, -4], [0, WIN.y1, 5.9], [0, CEIL, 5.9], [0, CEIL, -4]]);
        if (hw.length > 2) P.area(g, hw, '#c2c6b0', { seed: 'win/head', drift: 0.03, dir: T.ang([0, 2.4, 0], [0, 2.4, 4]), streak: 1, wob: 0.4 });
        // the store's band runs on over the window, as on the other walls
        if (hw.length > 2) {
            const al = T.ang([0, 2.4, 0], [0, 2.4, 4]), q = (y0, y1) => [[0.002, y0, -4], [0.002, y0, 5.9], [0.002, y1, 5.9], [0.002, y1, -4]];
            T.Q(q(2.4, 2.53), T.L('#6aa08c', [0, 2.45, 1], 'front', 0.95), { seed: 'win/band', drift: 0.03, dir: al, wob: 0.4, streak: 0.8 });
            T.Q(q(2.35, 2.375), T.L('#d2a640', [0, 2.36, 1], 'front', 0.95), { seed: 'win/bandm', flat: true, wob: 0.3 });
            T.L3([0.003, 2.53, -4], [0.003, 2.53, 5.9], '#97beac', 0.006, { seed: 'win/bandl', n: 5, alpha: 0.8, max: 2.4 });
            T.L3([0.003, 2.345, -4], [0.003, 2.345, 5.9], '#8d927e', 0.006, { seed: 'win/bandsh', n: 5, alpha: 0.55, max: 2.2 });
            for (let z = -3.6; z < 5.9; z += 1.8) T.L3([0.003, 2.27, z], [0.003, 2.35, z], '#a4a994', 0.006, { seed: 'win/hj' + z, alpha: 0.55, max: 2 });
        }
        const pier = c.poly([[0, 0, 5.9], [0, 0, FR.z], [0, CEIL, FR.z], [0, CEIL, 5.9]]);
        if (pier.length > 2) P.area(g, pier, T.L('#c9cab4', [0, 1.3, 6.2], 'front', 1), { seed: 'win/pier', drift: 0.03, dir: Math.PI / 2, wob: 0.4 });
        // the aluminium frame: rails, mullions (their front and the side that looks at us)
        const alu = '#9aa29a';
        const rail = (y0, y1, seed) => {
            T.Q([[0.045, y0, -4], [0.045, y0, 5.9], [0.045, y1, 5.9], [0.045, y1, -4]], T.L(alu, [0, y0, 2]), { seed, flat: true, wob: 0.35 });
            T.L3([0.045, y1, -4], [0.045, y1, 5.9], '#d3dbd0', 0.006, { seed: seed + 'l', n: 5, alpha: 0.8, max: 3 });
            T.L3([0.045, y0, -4], [0.045, y0, 5.9], '#4f5650', 0.007, { seed: seed + 'd', n: 5, alpha: 0.8, max: 3 });
        };
        rail(WIN.y1 - 0.035, WIN.y1 + 0.02, 'win/top');
        // a roller blind in its box at the head of each pane, one of them left a hand down
        for (let i = 0; i < M.length - 1; i++) {
            const za = M[i] + 0.05, zb = M[i + 1] - 0.05, xb = 0.075, drop = [0, 0.11, 0.03, 0][i % 4], zm = (za + zb) / 2;
            if (c.depth([xb, 2.2, za]) < 0.2 && c.depth([xb, 2.2, zb]) < 0.2) continue;
            if (drop) {
                T.Q([[xb - 0.02, 2.16 - drop, za + 0.02], [xb - 0.02, 2.16 - drop, zb - 0.02], [xb - 0.02, 2.16, zb - 0.02], [xb - 0.02, 2.16, za + 0.02]], T.L('#cfd3bf', [0, 2.1, zm]), { seed: 'bl/cloth' + i, drift: 0.02, wob: 0.3 });
                T.L3([xb - 0.021, 2.16 - drop, za + 0.02], [xb - 0.021, 2.16 - drop, zb - 0.02], '#8f9484', 0.012, { seed: 'bl/bar' + i, n: 2, max: 4 });
                T.L3([xb - 0.0215, 2.16 - drop + 0.026, za + 0.02], [xb - 0.0215, 2.16 - drop + 0.026, zb - 0.02], '#b6baa8', 0.004, { seed: 'bl/hem' + i, n: 3, alpha: 0.7, max: 1.8, dry: 0.3 });
                for (let z = za + 0.21; z < zb - 0.1; z += 0.27) T.L3([xb - 0.0215, 2.16 - drop + 0.014, z], [xb - 0.0215, 2.157, z + 0.004], P.h1(71, Math.round(z * 100)) < 0.5 ? '#dde0ce' : '#bfc3b0', 0.005, { seed: 'bl/fold' + i + z.toFixed(2), alpha: 0.5, max: 2 });
            }
            const sa = c.pt([0.01, 2.155, zm]), sb = c.pt([0.01, 2.04, zm]);
            P.veil(g, c.poly([[0.01, 2.04, za], [0.01, 2.04, zb], [0.01, 2.155, zb], [0.01, 2.155, za]]), sa, sb, '#0b1623', 0.34, 0);
            T.Q([[xb, 2.155, za], [xb, 2.155, zb], [xb, 2.235, zb], [xb, 2.235, za]], T.L('#d3d6c4', [0, 2.2, zm]), { seed: 'bl/box' + i, drift: 0.035, wob: 0.3, streak: 1.4, len: 150, bw: 6, dir: T.ang([0, 2.2, za], [0, 2.2, zb]) });
            T.L3([xb + 0.001, 2.183, za], [xb + 0.001, 2.183, zb], '#a9ad9c', 0.004, { seed: 'bl/g' + i, n: 3, alpha: 0.8, max: 2.4 });
            T.L3([xb + 0.001, 2.179, za], [xb + 0.001, 2.179, zb], '#eef0e2', 0.003, { seed: 'bl/gl' + i, n: 3, alpha: 0.7, max: 1.8 });
            for (let z = za + 0.25; z < zb; z += 0.5) {
                const sc = c.P({ x: xb + 0.001, y: 2.212, z });
                if (sc.depth > 0.25) P.dab(g, sc.x, sc.y, 0.012 * sc.s, 0.012 * sc.s, 0, '#8d9284', { seed: 'bl/sc' + i + z.toFixed(2) });
            }
            const lb = c.poly([[xb + 0.001, 2.19, za + 0.5], [xb + 0.001, 2.19, za + 0.66], [xb + 0.001, 2.224, za + 0.66], [xb + 0.001, 2.224, za + 0.5]]);
            if (lb.length > 2 && c.depth([xb, 2.2, za + 0.5]) > 0.3) {
                P.area(g, lb, '#eeeede', { seed: 'bl/lab' + i, flat: true, wob: 0.25 });
                T.L3([xb + 0.002, 2.212, za + 0.52], [xb + 0.002, 2.212, za + 0.64], '#5f7f9a', 0.006, { seed: 'bl/labl' + i, max: 2.4, alpha: 0.85 });
                T.L3([xb + 0.002, 2.2, za + 0.52], [xb + 0.002, 2.2, za + 0.6], '#8a8f86', 0.004, { seed: 'bl/labm' + i, max: 1.8, alpha: 0.8 });
            }
            T.L3([xb, 2.235, za], [xb, 2.235, zb], '#f2f4e6', 0.006, { seed: 'bl/l' + i, n: 2, alpha: 0.9, max: 3 });
            T.L3([xb, 2.155, za], [xb, 2.155, zb], '#6f746a', 0.007, { seed: 'bl/d' + i, n: 2, alpha: 0.85, max: 3 });
            for (const zz of [za + 0.04, zb - 0.04]) T.L3([xb + 0.001, 2.16, zz], [xb + 0.001, 2.23, zz], '#9a9f90', 0.012, { seed: 'bl/e' + i + zz, max: 4 });
            // its cord and toggle
            const zc = zb - 0.012, tg = c.P({ x: xb, y: 1.86, z: zc });
            T.L3([xb, 2.155, zc], [xb, 1.88, zc], '#e6e8da', 0.003, { seed: 'bl/c' + i, max: 1.6, min: 0.6, alpha: 0.9 });
            if (tg.depth > 0.25) P.dab(g, tg.x, tg.y, 0.014 * tg.s, 0.04 * tg.s, 0, '#e9ebdc', { seed: 'bl/t' + i });
        }
        rail(WIN.y0 - 0.05, WIN.y0 + 0.01, 'win/bot');
        for (const m of M.slice().sort((a, b) => c.dist([0, 1.2, b]) - c.dist([0, 1.2, a]))) {
            if (c.depth([0, 1.2, m]) < 0.2) continue;
            const sg = c.eye[2] < m ? -1 : 1;
            T.Q([[0, WIN.y0, m + sg * 0.03], [0.05, WIN.y0, m + sg * 0.03], [0.05, WIN.y1, m + sg * 0.03], [0, WIN.y1, m + sg * 0.03]], T.L('#6c736d', [0, 1.2, m], 'side'), { seed: 'win/ms' + m, flat: true, wob: 0.35 });
            T.L3([0.002, WIN.y0, m + sg * 0.033], [0.002, WIN.y1, m + sg * 0.033], '#2c312e', 0.009, { seed: 'win/mg' + m, n: 3, alpha: 0.85, max: 3.4 });
            T.Q([[0.05, WIN.y0, m - 0.03], [0.05, WIN.y0, m + 0.03], [0.05, WIN.y1, m + 0.03], [0.05, WIN.y1, m - 0.03]], T.L(alu, [0, 1.2, m]), { seed: 'win/mf' + m, wob: 0.35, drift: 0.03, streak: 1.3, len: 170, bw: 5, dir: T.ang([0.05, 0.6, m], [0.05, 1.8, m]) });
            T.L3([0.05, WIN.y0, m - sg * 0.03], [0.05, WIN.y1, m - sg * 0.03], '#d6ded2', 0.006, { seed: 'win/ml' + m, n: 2, alpha: 0.85, max: 3.5 });
            T.L3([0.0505, WIN.y0, m + sg * 0.009], [0.0505, WIN.y1, m + sg * 0.009], '#737b74', 0.004, { seed: 'win/mgr' + m, n: 3, alpha: 0.8, max: 2.2 });
            T.L3([0.0505, WIN.y0, m + sg * 0.014], [0.0505, WIN.y1, m + sg * 0.014], '#c2cbc1', 0.003, { seed: 'win/mgl' + m, n: 3, alpha: 0.7, max: 1.6 });
            const rm = P.rng('win/mw' + m);
            for (const yy of [WIN.y0 + 0.11, 1.16, WIN.y1 - 0.21]) {
                const sc = c.P({ x: 0.051, y: yy, z: m - sg * 0.012 });
                if (sc.depth < 0.25) continue;
                P.dab(g, sc.x, sc.y, 0.011 * sc.s, 0.011 * sc.s, 0, '#6b736d', { seed: 'win/msc' + m + yy });
                if (sc.s > 300) P.rule(g, [sc.x - 0.004 * sc.s, sc.y + 0.002 * sc.s], [sc.x + 0.004 * sc.s, sc.y - 0.002 * sc.s], '#d3dbd0', Math.max(0.6, 0.0016 * sc.s), { seed: 'win/msl' + m + yy, alpha: 0.9 });
            }
            // the ghost of a sticker someone peeled, a stub of old tape, scuffs at trolley height
            const ys = 1.36 + rm() * 0.2, zq = (u) => m - 0.022 + 0.044 * u;
            T.Q([[0.0508, ys, zq(0)], [0.0508, ys, zq(1)], [0.0508, ys + 0.05, zq(1)], [0.0508, ys + 0.036, zq(0.6)], [0.0508, ys + 0.05, zq(0.3)], [0.0508, ys + 0.04, zq(0)]], '#c7cfc5', { seed: 'win/mst' + m, flat: true, wob: 0.3, alpha: 0.7 });
            T.L3([0.051, ys + 0.014, zq(0.15)], [0.051, ys + 0.014, zq(0.8)], '#8f9790', 0.003, { seed: 'win/msk' + m, alpha: 0.6, dry: 0.5, max: 1.6 });
            const tp = c.P({ x: 0.051, y: 0.94 + rm() * 0.1, z: m });
            if (tp.depth > 0.25 && tp.s > 200) tapeStrip(g, tp.x, tp.y, 0.045 * tp.s, 0.016 * tp.s, (rm() - 0.5) * 0.5, 'win/mtp' + m);
            for (let k = 0; k < 7; k++) {
                const y = 0.2 + rm() * (k < 4 ? 0.7 : 1.8), z = m - 0.024 + rm() * 0.048, l = 0.02 + rm() * 0.07;
                T.L3([0.0508, y, z], [0.0508, y + l, z + (rm() - 0.5) * 0.012], rm() < 0.45 ? '#c9d1c7' : '#7c847d', 0.003 + rm() * 0.003, { seed: 'win/mwk' + m + k, alpha: 0.4 + rm() * 0.3, dry: 0.5, max: 2.4, min: 0.5 });
            }
        }
    }

    // ------------------------------------------------------------------ the magazine rack
    // Under the front window, the length of the aisle: a cap at 1.1, a sloping tier of
    // monthlies face out on a lip, a deck of weeklies (leaning, or in piles), a white front
    // rail with their prices, newspapers in a wire rail at its foot.
    function rack(g, c, o = {}) {
        const T = tools(g, c), S = stock().rack, z0 = RACK.z0, z1 = RACK.z1, mute = o.mute ?? 0, zm = clamp(c.eye[2] - 0.6, z0, z1);
        if (c.depth([0.2, 0.8, z0]) < 0.2 && c.depth([0.2, 0.8, z1]) < 0.2) return;
        const al = T.ang([0.2, 0.8, zm - 0.5], [0.2, 0.8, zm + 0.5]), L1 = 19.6 * DEG, s1 = Math.sin(L1), c1 = Math.cos(L1), L2 = 25 * DEG, s2 = Math.sin(L2), c2 = Math.cos(L2);
        const key = (z) => (c.eye[2] > z ? 'right' : 'left'), byDist = (list, x, y) => list.slice().sort((a, b) => c.dist([x, y, b.z]) - c.dist([x, y, a.z]));
        const tag = (it, x, y, hgt) => {
            const tw = 0.03, q = [[x, y - 0.006, it.z - tw], [x, y - 0.006, it.z + tw], [x, y - 0.006 - hgt, it.z + tw], [x, y - 0.006 - hgt, it.z - tw]];
            if (c.depth(q[0]) < 0.25 || c.depth(q[1]) < 0.25) return;
            T.Q(q, T.L(it.tagc < 0.6 ? '#f6f3e7' : it.tagc < 0.85 ? '#f1da6c' : '#e6aea5', [x, y, it.z]), { seed: it.seed + 't', flat: true, wob: 0.25 });
            const pr = String(Number(it.price) + 100) + '円';
            T.text3(pr, [x + 0.001, y - 0.011, it.z - tw * 0.86], [0, 0, (tw * 1.72) / (pr.length * 1.1)], [0, -(hgt - 0.01), 0], it.tagc >= 0.85 ? '#7a2a26' : '#3a3a42', { seed: it.seed + 'p', gap: 0.1, wk: 0.11 });
        };
        // the cap along the glass, and the board the monthlies lean on
        T.Q([[0.03, 1.1, z0], [0.03, 1.1, z1], [0.092, 1.1, z1], [0.092, 1.1, z0]], T.L('#d9d6c6', [0.06, 1.1, zm], 'top', 0.92), { seed: 'rk/cap', drift: 0.025, dir: al, wob: 0.3, streak: 0.8 });
        T.L3([0.034, 1.101, z0], [0.034, 1.101, z1], '#8d8a7c', 0.006, { seed: 'rk/capb', n: 5, alpha: 0.7, max: 3 });
        T.Q([[0.092, 1.068, z0], [0.092, 1.068, z1], [0.092, 1.1, z1], [0.092, 1.1, z0]], T.L('#b3b0a0', [0.09, 1.08, zm]), { seed: 'rk/capf', flat: true, wob: 0.3 });
        T.L3([0.092, 1.1, z0], [0.092, 1.1, z1], '#f4f2e6', 0.006, { seed: 'rk/capl', n: 5, alpha: 0.9, max: 3.5 });
        const rk = P.rng('rk/wear');
        for (let z = z0 + 0.4; z < z1; z += 1.06) {
            T.L3([0.034, 1.101, z], [0.092, 1.101, z], '#8f8c7e', 0.005, { seed: 'rk/cj' + z.toFixed(2), alpha: 0.8, max: 3 });
            T.L3([0.092, 1.07, z], [0.092, 1.1, z], '#7d7a6d', 0.005, { seed: 'rk/cjf' + z.toFixed(2), alpha: 0.8, max: 3 });
            for (const dz of [-0.07, 0.07]) {
                const sc = c.P({ x: 0.064, y: 1.102, z: z + dz });
                if (sc.depth > 0.25) P.dab(g, sc.x, sc.y, 0.014 * sc.s, 0.009 * sc.s, 0, '#8a877a', { seed: 'rk/sc' + z.toFixed(2) + dz });
            }
        }
        for (let k = 0; k < 40; k++) {
            const z = z0 + rk() * (z1 - z0), x = 0.04 + rk() * 0.04, l = 0.02 + rk() * 0.09, lightOne = rk() < 0.4;
            T.L3([x, 1.1015, z], [x + (rk() - 0.5) * 0.02, 1.1015, z + l], lightOne ? '#efede0' : '#a9a698', 0.004 + rk() * 0.004, { seed: 'rk/w' + k, alpha: 0.4 + rk() * 0.3, dry: 0.5, max: 2.6, min: 0.5 });
        }
        T.Q([[0.092, 1.068, z0], [0.092, 1.068, z1], [0.19, 0.79, z1], [0.19, 0.79, z0]], T.L('#8a8779', [0.14, 0.93, zm], 'front', 0.9), { seed: 'rk/slope', drift: 0.03, dir: al, wob: 0.3 });
        for (const it of byDist(S.up, 0.15, 0.95)) {
            const ours = o.ours !== undefined && it.z === o.ours, ln = ours ? OURS : it.ln, D = ln.d * it.copies, o3 = [0.194 + c1 * D, 0.797 + s1 * D, it.z - ln.w / 2];
            if (c.depth([o3[0], 0.95, it.z - ln.w]) < 0.25 || c.depth([o3[0], 0.95, it.z + ln.w]) < 0.25) continue;
            const F = P.frame(c, o3, [0, 0, ln.w], [-s1 * ln.h, c1 * ln.h, 0], [-c1 * D, -s1 * D, 0]);
            if (T.out(F)) continue;
            // its shade on the board, on the side away from the tubes
            const za = it.z - ln.w / 2 + 0.01, zb = it.z + ln.w / 2 + 0.024, hs = ln.h * 0.99;
            T.Q([[0.193, 0.797, za], [0.193, 0.797, zb], [0.193 - s1 * hs, 0.797 + c1 * hs, zb], [0.193 - s1 * hs, 0.797 + c1 * hs, za]], '#4a473e', { seed: it.seed + 'sh', flat: true, wob: 0.5, alpha: 0.42 });
            P.item(g, F, spec(c, ln, it, [0.15, 0.95, it.z], 1, key(it.z), mute), ours ? 'ours' : it.seed);
            // ours: its front cover painted over the block as magazine() paints the copy in his
            // hands (paintSpread on one closed half R whose outside is this face, spine at +z), so
            // the copy he takes off the tier is the one he holds
            if (ours) {
                const n = [c1, s1, 0], foot = v3.sub([o3[0], o3[1], it.z + ln.w / 2], v3.k(n, MAG.t)), Sv = [-s1 * MAG.h, c1 * MAG.h, 0], Nv = v3.k(n, -1);
                const hf = { id: 'R', h: 1, E: [0, 0, -MAG.w], N: Nv, bow: 0 }, gs = { foot, S: Sv, N: Nv, A: [0, 0, -1], halves: [hf] };
                gs.at = (h, s, v, d = 0) => v3.add(v3.add(v3.add(foot, v3.k(Sv, v)), v3.k(h.E, s)), v3.k(h.N, -d));
                paintSpread(g, c, gs);
            }
            // the copies behind the front one: their top edges
            for (let k = 1; k < it.copies; k++) {
                const a = F.p(0.02, 1, k / it.copies), b = F.p(0.98, 1, k / it.copies);
                P.rule(g, a, b, '#8f8a7a', Math.max(0.7, F.hpx * 0.008), { seed: it.seed + 'c' + k, alpha: 0.7, over: 0 });
            }
        }
        // the lip that holds their feet, with their prices; the riser under it
        T.Q([[0.215, 0.775, z0], [0.215, 0.775, z1], [0.215, 0.838, z1], [0.215, 0.838, z0]], T.L('#e6e3d3', [0.215, 0.8, zm]), { seed: 'rk/lip', wob: 0.3, streak: 0.7, drift: 0.02, dir: al, len: 60, bw: 3 });
        T.L3([0.215, 0.838, z0], [0.215, 0.838, z1], '#fbfaf0', 0.007, { seed: 'rk/lipl', n: 5, alpha: 0.95, max: 4 });
        T.L3([0.215, 0.775, z0], [0.215, 0.775, z1], '#5f5c50', 0.008, { seed: 'rk/lipd', n: 5, alpha: 0.85, max: 4 });
        for (const it of S.up) tag(it, 0.216, 0.838, 0.045);
        T.Q([[0.215, 0.46, z0], [0.215, 0.46, z1], [0.215, 0.775, z1], [0.215, 0.775, z0]], T.L('#8f8c7e', [0.215, 0.6, zm], 'front', 0.82), { seed: 'rk/riser', drift: 0.03, dir: al, wob: 0.3 });
        T.Q([[0.215, 0.46, z0], [0.215, 0.46, z1], [0.42, 0.46, z1], [0.42, 0.46, z0]], T.L('#a9a595', [0.3, 0.46, zm], 'top', 0.8), { seed: 'rk/deck', flat: true, wob: 0.3 });
        // the weeklies: one face out with copies behind it, or a pile lying flat
        for (const it of byDist(S.low, 0.33, 0.6)) {
            const ln = it.ln;
            if (c.depth([0.33, 0.6, it.z - ln.w]) < 0.25 || c.depth([0.33, 0.6, it.z + ln.w]) < 0.25) continue;
            if (it.type === 'stack') {
                const hgt = it.n * ln.d, xa = 0.405, F = P.frame(c, [xa, 0.463 + hgt, it.z - ln.w / 2], [0, 0, ln.w], [-ln.h * 0.72, 0, 0], [0, -hgt, 0]);
                if (T.out(F)) continue;
                T.Q([[xa, 0.463, it.z - ln.w / 2], [xa, 0.463, it.z + ln.w / 2], [xa, 0.463 + hgt, it.z + ln.w / 2], [xa, 0.463 + hgt, it.z - ln.w / 2]], T.L('#d3ccb8', [xa, 0.5, it.z], 'front', 0.92), { seed: it.seed + 'e', flat: true, wob: 0.3 });
                for (let k = 1; k < it.n; k++) T.L3([xa + 0.001, 0.463 + k * ln.d, it.z - ln.w / 2], [xa + 0.001, 0.463 + k * ln.d, it.z + ln.w / 2], '#8a8474', 0.004, { seed: it.seed + 'l' + k, alpha: 0.8, max: 2 });
                P.item(g, F, spec(c, ln, it, [0.33, 0.6, it.z], 1.02, key(it.z), mute), it.seed);
            } else {
                const D = ln.d * it.copies, F = P.frame(c, [0.325 + c2 * D, 0.463 + s2 * D * 0.3, it.z - ln.w / 2], [0, 0, ln.w], [-s2 * ln.h, c2 * ln.h, 0], [-c2 * D, -s2 * D * 0.3, 0]);
                if (T.out(F)) continue;
                P.item(g, F, spec(c, ln, it, [0.33, 0.6, it.z], 0.96, key(it.z), mute), it.seed);
                for (let k = 1; k < it.copies; k++) P.rule(g, F.p(0.02, 1, k / it.copies), F.p(0.98, 1, k / it.copies), '#8f8a7a', Math.max(0.7, F.hpx * 0.008), { seed: it.seed + 'c' + k, alpha: 0.7, over: 0 });
            }
        }
        // the front rail with a tag for each, the panel under it, the papers in their wire
        T.Q([[0.42, 0.44, z0], [0.42, 0.44, z1], [0.42, 0.505, z1], [0.42, 0.505, z0]], T.L('#e6e3d3', [0.42, 0.47, zm]), { seed: 'rk/front', wob: 0.3, streak: 0.7, drift: 0.02, dir: al, len: 60, bw: 3 });
        T.L3([0.42, 0.505, z0], [0.42, 0.505, z1], '#fbfaf0', 0.007, { seed: 'rk/frl', n: 5, alpha: 0.95, max: 4 });
        T.L3([0.42, 0.44, z0], [0.42, 0.44, z1], '#5f5c50', 0.008, { seed: 'rk/frd', n: 5, alpha: 0.85, max: 4 });
        for (const it of S.low) tag(it, 0.421, 0.505, 0.05);
        T.Q([[0.42, 0.08, z0], [0.42, 0.08, z1], [0.42, 0.44, z1], [0.42, 0.44, z0]], T.L('#c4c1b1', [0.42, 0.26, zm], 'front', 0.9), { seed: 'rk/panel', drift: 0.03, dir: al, wob: 0.3, streak: 0.8 });
        T.Q([[0.4, 0, z0], [0.4, 0, z1], [0.4, 0.08, z1], [0.4, 0.08, z0]], T.L('#5f5c50', [0.4, 0.04, zm]), { seed: 'rk/kick', flat: true, wob: 0.3 });
        for (const it of byDist(S.news, 0.46, 0.25)) {
            const ln = it.ln;
            if (c.depth([0.47, 0.25, it.z - ln.w]) < 0.25 || c.depth([0.47, 0.25, it.z + ln.w]) < 0.25) continue;
            const F = P.frame(c, [0.485, 0.1, it.z - ln.w / 2], [0, 0, ln.w], [-0.04, ln.h, 0], [-ln.d, 0, 0]);
            if (!T.out(F)) P.item(g, F, spec(c, ln, it, [0.47, 0.25, it.z], 0.95, key(it.z), mute), it.seed);
        }
        for (const y of [0.1, 0.24]) T.L3([0.5, y, z0], [0.5, y, z1], '#eceade', 0.006, { seed: 'rk/wire' + y, n: 5, alpha: 0.9, max: 3 });
        for (let z = z0; z <= z1 + 0.01; z += 0.53) T.L3([0.5, 0.02, z], [0.5, 0.24, z], '#dedccf', 0.005, { seed: 'rk/wp' + z.toFixed(2), alpha: 0.9, max: 2.6 });
    }

    // ------------------------------------------------------------------ checks
    // A metre grid on the floor, a pole with a mark every half metre at each cast mark, the
    // horizon. For looking at, not for the film.
    function grid(g, env, view) {
        const c = cam(view);
        g.save();
        g.lineWidth = 1.2;
        g.font = '15px monospace';
        for (let x = 0; x <= 6; x++) {
            const s = c.seg([x, 0, -3], [x, 0, FR.z]);
            if (!s) continue;
            g.strokeStyle = 'rgba(230,40,160,0.75)';
            g.beginPath();
            g.moveTo(s[0][0], s[0][1]);
            g.lineTo(s[1][0], s[1][1]);
            g.stroke();
        }
        for (let z = -3; z <= 6; z++) {
            const s = c.seg([0, 0, z], [6, 0, z]);
            if (!s) continue;
            g.strokeStyle = 'rgba(230,40,160,0.75)';
            g.beginPath();
            g.moveTo(s[0][0], s[0][1]);
            g.lineTo(s[1][0], s[1][1]);
            g.stroke();
            const p = c.P({ x: 1, y: 0, z });
            if (p.depth > 0.3) {
                g.fillStyle = 'rgba(230,40,160,1)';
                g.fillText('z' + z, p.x + 4, p.y - 4);
            }
        }
        g.strokeStyle = 'rgba(40,160,230,0.9)';
        g.beginPath();
        g.moveTo(0, c.cy);
        g.lineTo(W, c.cy);
        g.stroke();
        g.fillStyle = 'rgba(40,160,230,1)';
        g.fillText(`horizon y ${c.cy} · eye ${c.eye.join(', ')} · f ${c.F}`, 12, c.cy - 6);
        for (const [who, m] of Object.entries(c.marks)) {
            for (let y = 0; y <= 2.5; y += 0.5) {
                const p = c.P({ x: m[0], y, z: m[1] });
                if (p.depth < 0.2) continue;
                g.strokeStyle = 'rgba(255,230,0,0.95)';
                g.beginPath();
                g.moveTo(p.x - 0.25 * p.s, p.y);
                g.lineTo(p.x + 0.25 * p.s, p.y);
                g.stroke();
                g.fillStyle = 'rgba(255,230,0,1)';
                g.fillText(y.toFixed(1) + ' m', p.x + 0.25 * p.s + 4, p.y + 5);
            }
            const a = c.P({ x: m[0], y: 0, z: m[1] }), b = c.P({ x: m[0], y: 2.5, z: m[1] });
            g.beginPath();
            g.moveTo(a.x, a.y);
            g.lineTo(b.x, b.y);
            g.stroke();
        }
        g.restore();
    }
    // Flat grey stand-ins of the cast at their marks, to see where a head falls.
    function standins(g, env, view) {
        const c = cam(view);
        g.save();
        for (const [who, m] of Object.entries(c.marks)) {
            const h = HEIGHT[who], P0 = (dx, y) => {
                const p = c.P({ x: m[0], y, z: m[1] });
                return [p.x + dx * p.s, p.y];
            };
            g.fillStyle = who === 'akane' ? 'rgba(150,150,150,0.92)' : 'rgba(120,120,120,0.92)';
            const s = c.P({ x: m[0], y: h, z: m[1] }).s;
            // body: shoulders to feet
            g.beginPath();
            [[-0.2, h * 0.82], [0.2, h * 0.82], [0.17, h * 0.5], [0.13, 0], [-0.13, 0], [-0.17, h * 0.5]].forEach(([dx, y], i) => {
                const p = P0(dx, y);
                if (i) g.lineTo(p[0], p[1]);
                else g.moveTo(p[0], p[1]);
            });
            g.closePath();
            g.fill();
            // neck and head
            const n0 = P0(0, h * 0.86), hc = P0(0, h - 0.115);
            g.fillRect(n0[0] - 0.05 * s, hc[1], 0.1 * s, n0[1] - hc[1] + 0.06 * s);
            g.beginPath();
            g.ellipse(hc[0], hc[1], 0.095 * s, 0.115 * s, 0, 0, Math.PI * 2);
            g.fill();
            g.fillStyle = 'rgba(40,40,40,0.9)';
            g.font = '16px monospace';
            g.fillText(`${who} ${h} m`, hc[0] + 0.11 * s, hc[1]);
        }
        g.restore();
    }

    // ------------------------------------------------------------------ assembly
    function paintBack(g, view) {
        const c = cam(view);
        g.fillStyle = '#b9bfae';
        g.fillRect(0, 0, W, H);
        if (PAINT1[view]) {
            PAINT1[view](g, c);
            P.mottle(g, 'konbini/' + view, { amp: 16 });
            return;
        }
        shell(g, c);
        walls(g, c);
        windowWall(g, c);
        if (view === 'riku') rack(g, c, { mute: 0.12 });
        fridge(g, c);
        tubes(g, c);
        fittings(g, c);
        gondola(g, c, { dx: 2.03, topOnly: true, mute: 0.3 });
        gondola(g, c);
        P.mottle(g, 'konbini/' + view, { amp: 16 });
    }
    // Everything behind the cast, logical 1440 × 1080: one painting per view, painted once at
    // the output scale and cached, and the small life laid over it every frame (live()).
    //   o: { gust: 0…1, clock: seconds since midnight, car: 0…1, flick: 0…1,
    //        life: false for the painting alone }
    function back(g, env, view, t = 0, o = {}) {
        const box = { x: 0, y: 0, w: W, h: H }, sp = Motion.sprite('konbini/back/' + view, box, env.k, (gg) => { paintBack(gg, view); P.gouache(gg, 1); });
        const soft = o.soft ?? cam(view).soft;
        if (soft > 0) Motion.sprite('konbini/back/' + view + '/soft' + soft, box, env.k, (gg) => soften(gg, sp.canvas, soft * env.k)).draw(g);
        else sp.draw(g);
        if (o.life !== false) live(g, env, view, t, o);
        if (view === 'chest') chestBack(g, env, t, o);   // the solo: the chest's inside, the cast between
    }
    // Whatever stands in front of the cast: nothing in the three views of the style test, unless
    // time is stopped in 'aisle' (a petal hangs by the lens); the magazine in 'over', 'eyes' and
    // 'feet' (o.magazine, see «the magazine»).
    function fore(g, env, view, t = 0, o = {}) {
        if (view === 'chest') return chestFore(g, env, t, o);   // the solo: see «the ice-cream chest»
        if ((view === 'aisle' || view === 'stop') && o.stopped && o.petal !== false) stoppedPetal(g, env, cam(view), o.petal || {});
        const m = o.magazine;
        if (m === false) return;
        if (view === 'over' || view === 'eyes') magazine(g, env, view, { lower: m?.lower ?? (view === 'over' ? 1 : 0.7), soft: m?.soft ?? (view === 'over' ? 10 : 5) });
        if (view === 'feet' && m && m.fall !== undefined) {
            const pose = fallen(m.fall, m);
            if (pose.state === 'held') return;
            const c = cam(view);
            magShadow(g, env, c, pose);
            magPuff(g, c, pose);
            magazine(g, env, view, { pose, soft: m.soft ?? (pose.state === 'falling' ? 2 : 0) });
        }
    }

    // ------------------------------------------------------------------ seen from the street
    // The store as a camera in the street sees it (sets/crossing.js paints the front round it:
    // the glass, the door's leaves, the fascia, the pavement). Nothing here is painted in the
    // three views above, none of which sees the near end of the store, so they stay as they were.
    //   DOOR     the automatic doors at the near end of the window wall: two glass leaves that
    //            part from the middle of the opening z0…z1 (head y1); open, each slides out over
    //            what is beside it (the corner pier, the first pane)
    //   COUNTER  along the near end wall (z = −4), the register at its window end
    //   ENDWALL  the store's outside corner: the front runs on to z = −4.7 past the door
    const DOOR = { z0: -3.85, z1: -2.25, y1: 2.2, frame: 0.055 };
    const COUNTER = { x0: 1.9, x1: 5.4, z0: -4, z1: -3.3, top: 0.95 };
    const ENDWALL = -4.7;
    // the inside's near end: its wall, the counter, the register and the steamer on it, the
    // cigarettes on the wall behind it, the door to the back room
    function nearEnd(g, c) {
        const T = tools(g, c), z = -4, zw = z + 0.004, K = COUNTER;
        if (c.eye[2] < z) return;
        const ew = c.poly([[0, 0, z], [FAR, 0, z], [FAR, CEIL, z], [0, CEIL, z]]);
        if (ew.length > 2) P.grade(g, ew, c.pt([3, CEIL, z]), c.pt([3, 0.8, z]), ['#bcc2ad', '#c6c9b3', '#cdceb8', '#c6c5ae'], { seed: 'end/wall', dir: 0, streak: 1.1, drift: 0.022, len: 120 });
        const q = (y0, y1) => [[0, y0, zw], [FAR, y0, zw], [FAR, y1, zw], [0, y1, zw]];
        T.Q(q(2.4, 2.53), T.L('#6aa08c', [3, 2.45, z], 'front', 0.95), { seed: 'end/band', drift: 0.03, dir: T.ang([0, 2.45, z], [FAR, 2.45, z]), wob: 0.4, streak: 0.8 });
        T.Q(q(2.35, 2.375), T.L('#d2a640', [3, 2.36, z], 'front', 0.95), { seed: 'end/bandm', flat: true, wob: 0.3 });
        T.L3([0, 2.53, zw], [FAR, 2.53, zw], '#97beac', 0.006, { seed: 'end/bandl', n: 3, alpha: 0.8, max: 2.4 });
        // the door to the back room, a little window in it, its kick plate scuffed
        const dq = (x0, x1, y0, y1, dz = 0) => [[x0, y0, zw + dz], [x1, y0, zw + dz], [x1, y1, zw + dz], [x0, y1, zw + dz]];
        T.Q(dq(5.52, 6.02, 0, 2.02), T.L('#a9ae98', [5.8, 1, z]), { seed: 'end/door', drift: 0.03, dir: Math.PI / 2, wob: 0.3 });
        T.Q(dq(5.62, 5.92, 1.38, 1.72, 0.002), '#5d6a62', { seed: 'end/doorw', flat: true, wob: 0.3 });
        T.Q(dq(5.52, 6.02, 0, 0.22, 0.002), T.L('#8f9483', [5.8, 0.1, z]), { seed: 'end/kick', flat: true, wob: 0.3 });
        T.L3([5.52, 2.02, zw + 0.003], [6.02, 2.02, zw + 0.003], '#7d8272', 0.012, { seed: 'end/dh', max: 3 });
        T.L3([5.58, 0.98, zw + 0.004], [5.66, 0.98, zw + 0.004], '#d7dccd', 0.018, { seed: 'end/knob', max: 4 });
        // the cigarettes: a lit cabinet of packs in rows behind the counter
        const cx0 = 2.15, cx1 = 5.25, cy0 = 1.22, cy1 = 2.12;
        T.Q(dq(cx0 - 0.04, cx1 + 0.04, cy0 - 0.05, cy1 + 0.06, 0.004), T.L('#7d8476', [3.7, 1.7, z]), { seed: 'cig/case', flat: true, wob: 0.3 });
        T.Q(dq(cx0, cx1, cy0, cy1, 0.006), '#e6ecdc', { seed: 'cig/back', drift: 0.03, wob: 0.3, streak: 0.5 });
        const PACK = ['#f2efe6', '#c7493a', '#2f4f7a', '#e6d27a', '#3e7a5a', '#f2efe6', '#8a3a3a', '#d8d2c0', '#5a7fa6', '#e9b44c'], rc = P.rng('cig');
        for (let row = 0; row < 4; row++) {
            const y0 = cy0 + 0.04 + row * 0.22, y1 = y0 + 0.16;
            for (let x = cx0 + 0.03; x < cx1 - 0.06; x += 0.066) {
                const col = PACK[Math.floor(rc() * PACK.length)], hx = x + 0.056;
                T.Q(dq(x, hx, y0, y1, 0.01), T.L(col, [x, y0, z], 'front', 1.05), { seed: 'cig/p' + row + x.toFixed(3), flat: true, wob: 0.2 });
                if (rc() < 0.7) T.Q(dq(x + 0.008, hx - 0.008, y0 + 0.07, y0 + 0.1, 0.012), T.L(rc() < 0.5 ? '#f6f4ea' : '#2b2c33', [x, y0, z]), { seed: 'cig/l' + row + x.toFixed(3), flat: true, wob: 0.15 });
            }
            T.L3([cx0, y0 - 0.012, zw + 0.03], [cx1, y0 - 0.012, zw + 0.03], '#f6f8ee', 0.014, { seed: 'cig/rail' + row, n: 3, max: 3 });
            T.L3([cx0, y0 - 0.026, zw + 0.03], [cx1, y0 - 0.026, zw + 0.03], '#6d7469', 0.008, { seed: 'cig/raild' + row, n: 3, max: 2.4, alpha: 0.8 });
        }
        // the counter: its front and its end towards the window, a jade kick, the top's lip
        const fr = c.poly([[K.x0, 0, K.z1], [K.x1, 0, K.z1], [K.x1, K.top, K.z1], [K.x0, K.top, K.z1]]);
        if (fr.length > 2) P.grade(g, fr, c.pt([3, K.top, K.z1]), c.pt([3, 0, K.z1]), [T.L('#dad7c4', [3, 0.8, K.z1]), T.L('#cfccb8', [3, 0.4, K.z1])], { seed: 'ct/front', dir: 0, drift: 0.02, streak: 0.8 });
        if (c.eye[0] < K.x0) T.Q([[K.x0, 0, K.z0], [K.x0, 0, K.z1], [K.x0, K.top, K.z1], [K.x0, K.top, K.z0]], T.L('#c3c0ab', [K.x0, 0.5, -3.6], 'side'), { seed: 'ct/end', drift: 0.025, wob: 0.3 });
        T.Q([[K.x0, 0, K.z1 + 0.002], [K.x1, 0, K.z1 + 0.002], [K.x1, 0.12, K.z1 + 0.002], [K.x0, 0.12, K.z1 + 0.002]], T.L('#5f8f7c', [3, 0.1, K.z1]), { seed: 'ct/kick', flat: true, wob: 0.3 });
        T.Q([[K.x0, K.top - 0.1, K.z1 + 0.003], [K.x1, K.top - 0.1, K.z1 + 0.003], [K.x1, K.top - 0.085, K.z1 + 0.003], [K.x0, K.top - 0.085, K.z1 + 0.003]], '#d2a640', { seed: 'ct/stripe', flat: true, wob: 0.25 });
        if (c.eye[1] > K.top) T.Q([[K.x0 - 0.03, K.top, K.z0], [K.x1, K.top, K.z0], [K.x1, K.top, K.z1 + 0.03], [K.x0 - 0.03, K.top, K.z1 + 0.03]], T.L('#e2e4d6', [3, K.top, -3.6], 'top'), { seed: 'ct/top', drift: 0.02, wob: 0.3, streak: 0.6 });
        T.L3([K.x0 - 0.03, K.top, K.z1 + 0.03], [K.x1, K.top, K.z1 + 0.03], '#f6f7ee', 0.01, { seed: 'ct/lip', n: 4, max: 3 });
        T.L3([K.x0 - 0.03, K.top - 0.03, K.z1 + 0.03], [K.x1, K.top - 0.03, K.z1 + 0.03], '#8f907e', 0.008, { seed: 'ct/lipd', n: 4, max: 2.4, alpha: 0.8 });
        // the register: a cream box, its drawer, a display on a stalk turned to the customer
        const R = [2.15, 2.6, -3.95, -3.5], ry = K.top + 0.24;
        const box = (x0, x1, z0, z1, y0, y1, col, seed) => {
            if (c.eye[1] > y1) T.Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], T.L(col, [x0, y1, z0], 'top'), { seed: seed + 't', flat: true, wob: 0.25 });
            if (c.eye[2] > z1) T.Q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], T.L(col, [x0, y0, z1]), { seed: seed + 'f', flat: true, wob: 0.25 });
            if (c.eye[0] < x0) T.Q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], T.L(col, [x0, y0, z0], 'side'), { seed: seed + 's', flat: true, wob: 0.25 });
        };
        box(R[0], R[1], R[2], R[3], K.top, ry, '#e0dcc6', 'reg');
        T.L3([R[0] + 0.03, K.top + 0.06, R[3] + 0.002], [R[1] - 0.03, K.top + 0.06, R[3] + 0.002], '#8c8a78', 0.008, { seed: 'reg/dr', max: 2.4 });
        box(R[0] + 0.12, R[1] - 0.05, R[2] + 0.12, R[3] - 0.05, ry, ry + 0.04, '#3d403f', 'reg/keys');
        T.L3([2.38, ry, -3.62], [2.38, ry + 0.2, -3.5], '#4a4d4a', 0.02, { seed: 'reg/stalk', max: 4 });
        box(2.26, 2.5, -3.52, -3.47, ry + 0.17, ry + 0.27, '#2f3532', 'reg/disp');
        T.Q([[2.28, ry + 0.19, -3.468], [2.48, ry + 0.19, -3.468], [2.48, ry + 0.25, -3.468], [2.28, ry + 0.25, -3.468]], '#8fd6a6', { seed: 'reg/digits', flat: true, wob: 0.15 });
        // the steamer of buns: a warm glass box with its own light, a sign on its roof
        const S = [3.05, 3.6, -3.95, -3.45], sy = K.top + 0.42;
        box(S[0], S[1], S[2], S[3], K.top, K.top + 0.06, '#b9bba8', 'stm/base');
        const gq = c.poly([[S[0], K.top + 0.06, S[3]], [S[1], K.top + 0.06, S[3]], [S[1], sy, S[3]], [S[0], sy, S[3]]]);
        if (gq.length > 2) {
            P.area(g, gq, '#f4d9a2', { seed: 'stm/glass', drift: 0.04, wob: 0.25, streak: 0.4 });
            for (let k = 0; k < 6; k++) {
                const m = c.P({ x: S[0] + 0.09 + (k % 3) * 0.17, y: K.top + 0.12 + Math.floor(k / 3) * 0.14, z: S[3] - 0.15 });
                if (m.depth > 0.3) P.dab(g, m.x, m.y, 0.12 * m.s, 0.075 * m.s, 0, k % 2 ? '#fbf3e2' : '#f1e3c6', { seed: 'stm/bun' + k });
            }
            T.L3([S[0], K.top + 0.2, S[3]], [S[1], K.top + 0.2, S[3]], '#c9a66a', 0.006, { seed: 'stm/shelf', max: 2 });
        }
        box(S[0], S[1], S[2], S[3], sy, sy + 0.03, '#c94a3a', 'stm/roof');
        T.Q([[S[0] + 0.02, sy + 0.03, S[3] - 0.01], [S[1] - 0.02, sy + 0.03, S[3] - 0.01], [S[1] - 0.02, sy + 0.135, S[3] - 0.01], [S[0] + 0.02, sy + 0.135, S[3] - 0.01]], '#c94a3a', { seed: 'stm/sign', flat: true, wob: 0.2 });
        T.text3('ニクマン', [S[0] + 0.05, sy + 0.12, S[3] - 0.012], [0.1, 0, 0], [0, -0.075, 0], '#f6efe0', { seed: 'stm/word', gap: 0.12 });
        // what else is on the counter: a tray for the change, a rack of lighters, a charity box
        box(2.8, 2.98, -3.6, -3.42, K.top, K.top + 0.015, '#4e6f8f', 'ct/tray');
        box(4.0, 4.3, -3.95, -3.8, K.top, K.top + 0.18, '#d8d4c2', 'ct/lighters');
        const lr = P.rng('ct/lighters');
        for (let k = 0; k < 6; k++) T.L3([4.03 + k * 0.045, K.top + 0.06, -3.795], [4.03 + k * 0.045, K.top + 0.16, -3.795], ['#d9564a', '#4a8fc9', '#e9c94c', '#5fae7a'][Math.floor(lr() * 4)], 0.018, { seed: 'ct/lt' + k, max: 4 });
        box(4.6, 4.78, -3.6, -3.45, K.top, K.top + 0.2, '#e9e6d6', 'ct/charity');
        T.Q([[4.6, K.top + 0.08, -3.448], [4.78, K.top + 0.08, -3.448], [4.78, K.top + 0.15, -3.448], [4.6, K.top + 0.15, -3.448]], '#d2a640', { seed: 'ct/charl', flat: true, wob: 0.2 });
    }
    // the magazine rack from the street: its back panel under the glass and the tops of the
    // monthlies leaning over its cap
    function rackBack(g, c) {
        const T = tools(g, c), z0 = RACK.z0, z1 = RACK.z1, x = 0.03;
        if (c.eye[0] > x || (c.depth([x, 0.8, z0]) < 0.2 && c.depth([x, 0.8, z1]) < 0.2)) return;
        const al = T.ang([x, 0.6, z0], [x, 0.6, z1]), r = P.rng('rk/back');
        // the monthlies' tops over the cap, leaning into the store
        for (let z = z0 + 0.04; z < z1 - 0.2;) {
            const w = 0.18 + r() * 0.06, h = 0.05 + r() * 0.05, col = ['#e7dfc9', '#d9796a', '#7da6c7', '#e8cf72', '#9fc29a', '#e5b0bc', '#f1ede2'][Math.floor(r() * 7)];
            T.Q([[x + 0.12, 1.1, z], [x + 0.12, 1.1, z + w], [x + 0.17, 1.1 + h, z + w], [x + 0.17, 1.1 + h, z]], T.L(col, [0.15, 1.12, z], 'front', 0.92), { seed: 'rk/b/top' + z.toFixed(2), flat: true, wob: 0.2 });
            z += w + 0.012;
        }
        T.Q([[x, 0, z0], [x, 0, z1], [x, 1.1, z1], [x, 1.1, z0]], T.L('#cfd2c0', [x, 0.6, 1.6], 'front', 0.96), { seed: 'rk/b/panel', drift: 0.03, dir: al, wob: 0.3, streak: 1 });
        T.Q([[x - 0.002, 0, z0], [x - 0.002, 0, z1], [x - 0.002, 0.1, z1], [x - 0.002, 0.1, z0]], T.L('#8e9383', [x, 0.05, 1.6]), { seed: 'rk/b/kick', flat: true, wob: 0.3 });
        T.L3([x - 0.003, 1.1, z0], [x - 0.003, 1.1, z1], '#f3f4e8', 0.01, { seed: 'rk/b/cap', n: 5, max: 3 });
        T.L3([x - 0.003, 1.075, z0], [x - 0.003, 1.075, z1], '#9a9e8e', 0.008, { seed: 'rk/b/capd', n: 5, max: 2.4, alpha: 0.8 });
        for (let z = z0 + 1.06; z < z1; z += 1.06) T.L3([x - 0.003, 0.1, z], [x - 0.003, 1.07, z], '#a6ab9a', 0.008, { seed: 'rk/b/j' + z.toFixed(2), alpha: 0.7, max: 2.4 });
        for (let k = 0; k < 14; k++) {
            const zz = z0 + r() * (z1 - z0), y = 0.12 + r() * 0.5, l = 0.04 + r() * 0.12;
            T.L3([x - 0.003, y, zz], [x - 0.003, y + (r() - 0.5) * 0.02, zz + l], r() < 0.5 ? '#e9ebdf' : '#9da190', 0.006, { seed: 'rk/b/s' + k, alpha: 0.35, dry: 0.5, max: 2, min: 0.5 });
        }
    }
    // The inside as a camera in the street sees it through the glass (x < 0): the room, the
    // near end with the counter, the fridges, the tubes, both gondolas, the rack's back. The
    // caller clips it to the panes and the door and lays the glass over it.
    function interior(g, c) {
        shell(g, c);
        walls(g, c);
        nearEnd(g, c);
        fridge(g, c);
        tubes(g, c);
        fittings(g, c);
        gondola(g, c, { dx: 2.03, mute: 0.15 });
        gondola(g, c);
        rackBack(g, c);
    }


    // ================================================================== verse 1
    // Bars 57–73 (segments/verse1.js): five views more, each a camera in the plan with its own
    // painting, the automatic doors from inside, the magazine he reads, and the time stop in
    // 'stop' (and 'aisle'). Nothing of the three views above changes: their paintings, life and fore are as
    // they were whenever none of the options below is given.
    const v3 = {
        add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
        sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        k: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
        dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        unit: (a) => {
            const l = Math.hypot(a[0], a[1], a[2]) || 1;
            return [a[0] / l, a[1] / l, a[2] / l];
        },
    };
    const trace = (g, q) => {
        if (q.length < 3) return;
        g.moveTo(q[0][0], q[0][1]);
        for (let k = 1; k < q.length; k++) g.lineTo(q[k][0], q[k][1]);
        g.closePath();
    };
    // a sprite over the screen box of pts (logical units), padded, kept to the frame's neighbourhood
    function spriteOver(key, pts, pad, env, fn) {
        const bb = P.bbox(pts), x0 = Math.max(-200, Math.floor(bb.x - pad)), y0 = Math.max(-200, Math.floor(bb.y - pad));
        const x1 = Math.min(W + 200, Math.ceil(bb.x + bb.w + pad)), y1 = Math.min(H + 200, Math.ceil(bb.y + bb.h + pad));
        if (x1 - x0 < 2 || y1 - y0 < 2) return null;
        return Motion.sprite(key, { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, env.k, fn);
    }
    // A painting behind a close-up, as a long lens focused on the cast softens it (the manner of
    // sets/avenue.js's 'hip'): blurred by px, and what is light in it blurred again and screened
    // over it, so a lamp stays a glowing shape and does not go grey. The edges are padded with
    // copies of the edge rows first, so the blur does not pull the dark in from outside.
    function soften(gg, src, px) {
        const w = src.width, h = src.height, m = Math.ceil(px * 3) + 2;
        const pad = document.createElement('canvas');
        pad.width = w + 2 * m;
        pad.height = h + 2 * m;
        const p = pad.getContext('2d');
        p.drawImage(src, m, m);
        p.drawImage(src, 0, 0, w, 1, m, 0, w, m);
        p.drawImage(src, 0, h - 1, w, 1, m, h + m, w, m);
        p.drawImage(src, 0, 0, 1, h, 0, m, m, h);
        p.drawImage(src, w - 1, 0, 1, h, w + m, m, m, h);
        for (const [sx, sy, dx, dy] of [[0, 0, 0, 0], [w - 1, 0, w + m, 0], [0, h - 1, 0, h + m], [w - 1, h - 1, w + m, h + m]]) p.drawImage(src, sx, sy, 1, 1, dx, dy, m, m);
        gg.save();
        gg.setTransform(1, 0, 0, 1, 0, 0);
        gg.filter = `blur(${px}px)`;
        gg.drawImage(pad, -m, -m);
        gg.filter = `brightness(0.54) contrast(12.3) blur(${px * 1.8}px)`;
        gg.globalCompositeOperation = 'screen';
        gg.globalAlpha = 0.45;
        gg.drawImage(pad, -m, -m);
        gg.restore();
    }

    // ------------------------------------------------------------------ the doors, from inside
    // The near end of the window wall as the views 'enter' and 'feet' see it down the aisle: the
    // wall's return between the end wall and the door, the door's aluminium frame with the
    // sensor on its head, the track in the floor and the mat inside it, the night street through
    // the opening (painted once: doorway()); the two glass leaves are laid live over it with
    // o.door (doorLeaves()). They hang just outside the glass line (x −0.025) and part from the
    // middle: the one towards the end wall slides behind the wall's return, the other behind
    // the first pane, as sets/crossing.js has them from the street.
    function doorway(g, c) {
        if (c.eye[0] < 0.05 || c.eye[2] < DOOR.z0) return;
        const T = tools(g, c), { z0, z1, y1, frame: fr } = DOOR, alu = '#9aa29a', zm = (z0 + z1) / 2;
        // the street through the opening, and the night's cold in the air of it
        const op = c.poly([[0, 0, z0], [0, 0, z1], [0, y1, z1], [0, y1, z0]]);
        if (op.length > 2) {
            g.save();
            P.path(g, op);
            g.clip();
            outside(g, c);
            const a = c.pt([0, y1, zm]), b = c.pt([0, 0, zm]);
            P.veil(g, op, a, b, '#9fb4c4', 0.05, 0.16);
            g.restore();
        }
        // the window wall's return between the end wall and the door, the strip between the
        // door and the first mullion (the window's bottom rail stops at the door)
        T.Q([[0, 0, -4], [0, 0, z0 - fr], [0, WIN.y1, z0 - fr], [0, WIN.y1, -4]], T.L('#c9cab4', [0, 1.2, -3.9], 'side', 0.96), { seed: 'dw/return', drift: 0.03, dir: Math.PI / 2, wob: 0.3 });
        T.L3([0.002, 0, -4], [0.002, WIN.y1, -4], '#8f927f', 0.01, { seed: 'dw/corner', alpha: 0.7, max: 3 });
        T.Q([[0, 0, -4], [0, 0, z0 - fr], [0, 0.1, z0 - fr], [0, 0.1, -4]], T.L('#8e9383', [0, 0.05, -3.9]), { seed: 'dw/skirt', flat: true, wob: 0.25 });
        // the frame: two jambs, a head, the reveal of the near jamb (the one the aisle looks at)
        const jamb = (za, zb, id) => {
            T.Q([[0.045, 0, za], [0.045, 0, zb], [0.045, y1 + fr, zb], [0.045, y1 + fr, za]], T.L(alu, [0, 1.1, za], 'side'), { seed: 'dw/j' + id, wob: 0.25, drift: 0.03, streak: 1.2, len: 160, bw: 4, dir: Math.PI / 2 });
            T.L3([0.046, 0, zb], [0.046, y1 + fr, zb], '#dfe6dc', 0.006, { seed: 'dw/jl' + id, n: 3, alpha: 0.85, max: 2.6 });
            T.L3([0.046, 0, za], [0.046, y1 + fr, za], '#545b55', 0.006, { seed: 'dw/jd' + id, n: 3, alpha: 0.8, max: 2.6 });
        };
        jamb(z0 - fr, z0, 'a');
        jamb(z1, z1 + fr, 'b');
        T.Q([[0, 0, z0], [0.045, 0, z0], [0.045, y1, z0], [0, y1, z0]], T.L('#7d857e', [0, 1.1, z0], 'side', 0.9), { seed: 'dw/reveal', flat: true, wob: 0.2 });
        T.Q([[0, 0, z1 + fr], [0, 0, -2.13], [0, WIN.y1, -2.13], [0, WIN.y1, z1 + fr]], T.L(alu, [0, 1.1, -2.2], 'side', 0.92), { seed: 'dw/stub', flat: true, wob: 0.25 });
        T.Q([[0.045, y1, z0 - fr], [0.045, y1, z1 + fr], [0.045, y1 + fr, z1 + fr], [0.045, y1 + fr, z0 - fr]], T.L(alu, [0, y1, zm], 'front', 1.02), { seed: 'dw/head', wob: 0.25, flat: true });
        T.L3([0.046, y1, z0 - fr], [0.046, y1, z1 + fr], '#4f5650', 0.007, { seed: 'dw/hd', n: 3, alpha: 0.85, max: 2.6 });
        T.L3([0.046, y1 + fr, z0 - fr], [0.046, y1 + fr, z1 + fr], '#dfe6dc', 0.005, { seed: 'dw/hl', n: 3, alpha: 0.8, max: 2.2 });
        // the sensor on the head: a grey box with a dark window and a red pilot light
        const sx = 0.05, sy = y1 + 0.005;
        T.Q([[sx + 0.07, sy, zm - 0.11], [sx + 0.07, sy, zm + 0.11], [sx + 0.07, sy + 0.06, zm + 0.11], [sx + 0.07, sy + 0.06, zm - 0.11]], T.L('#c9cdc2', [sx, sy, zm]), { seed: 'dw/sen', flat: true, wob: 0.2 });
        if (c.eye[2] > zm + 0.11) T.Q([[sx, sy, zm + 0.11], [sx + 0.07, sy, zm + 0.11], [sx + 0.07, sy + 0.06, zm + 0.11], [sx, sy + 0.06, zm + 0.11]], T.L('#9da397', [sx, sy, zm], 'side'), { seed: 'dw/sens', flat: true, wob: 0.2 });
        T.Q([[sx + 0.071, sy + 0.012, zm - 0.07], [sx + 0.071, sy + 0.012, zm + 0.07], [sx + 0.071, sy + 0.036, zm + 0.07], [sx + 0.071, sy + 0.036, zm - 0.07]], '#2e3436', { seed: 'dw/senw', flat: true, wob: 0.15 });
        const pl = c.P({ x: sx + 0.072, y: sy + 0.046, z: zm + 0.085 });
        if (pl.depth > 0.3) P.dab(g, pl.x, pl.y, Math.max(1.2, 0.012 * pl.s), Math.max(1.2, 0.012 * pl.s), 0, '#e0483a', { seed: 'dw/led' });
        // the track in the floor across the opening, and the mat inside it: dark ribbed rubber
        // with a border, trodden pale down the middle, one corner lifting
        T.Q([[-0.06, 0.002, z0], [0.05, 0.002, z0], [0.05, 0.002, z1], [-0.06, 0.002, z1]], T.L('#8f968e', [0, 0, zm], 'top', 0.95), { seed: 'dw/track', flat: true, wob: 0.2 });
        T.L3([-0.005, 0.003, z0], [-0.005, 0.003, z1], '#3c423f', 0.012, { seed: 'dw/groove', n: 3, alpha: 0.9, max: 3 });
        T.L3([0.05, 0.003, z0], [0.05, 0.003, z1], '#d9ded4', 0.004, { seed: 'dw/trackl', n: 3, alpha: 0.8, max: 2 });
        const mx0 = 0.09, mx1 = 1.25, mz0 = z0 + 0.06, mz1 = z1 - 0.06, my = 0.006;
        if (c.eye[1] > my) {
            T.Q([[mx0, my, mz0], [mx1, my, mz0], [mx1, my, mz1], [mx0, my, mz1]], T.L('#4d5a52', [0.6, 0, zm], 'top', 0.9), { seed: 'dw/mat', drift: 0.04, wob: 0.4, streak: 1, dir: T.ang([0.6, 0, mz0], [0.6, 0, mz1]) });
            T.Q([[mx0 + 0.06, my + 0.001, mz0 + 0.06], [mx1 - 0.06, my + 0.001, mz0 + 0.06], [mx1 - 0.06, my + 0.001, mz1 - 0.06], [mx0 + 0.06, my + 0.001, mz1 - 0.06]], T.L('#3c4740', [0.6, 0, zm], 'top', 0.9), { seed: 'dw/mati', drift: 0.03, wob: 0.3 });
            for (let x = mx0 + 0.1; x < mx1 - 0.08; x += 0.045) T.L3([x, my + 0.002, mz0 + 0.07], [x, my + 0.002, mz1 - 0.07], '#56635a', 0.006, { seed: 'dw/rib' + x.toFixed(3), alpha: 0.55, max: 2.2, min: 0.5, n: 2 });
            T.Q([[0.35, my + 0.002, mz0 + 0.12], [0.9, my + 0.002, mz0 + 0.12], [0.95, my + 0.002, mz1 - 0.12], [0.3, my + 0.002, mz1 - 0.12]], '#6d776e', { seed: 'dw/trod', flat: true, wob: 0.6, alpha: 0.32 });
            T.Q([[mx1 - 0.16, my + 0.002, mz1], [mx1, my + 0.002, mz1], [mx1, my + 0.03, mz1 - 0.13]], T.L('#6c776f', [1.2, 0.02, mz1], 'top', 1.05), { seed: 'dw/curl', flat: true, wob: 0.2 });
            const r = P.rng('dw/grit');
            for (let k = 0; k < 16; k++) {
                const p = c.P({ x: mx0 + 0.1 + r() * (mx1 - mx0 - 0.2), y: my + 0.003, z: mz0 + 0.1 + r() * (mz1 - mz0 - 0.2) });
                if (p.depth > 0.3) P.dab(g, p.x, p.y, Math.max(0.8, 0.012 * p.s), Math.max(0.6, 0.005 * p.s), 0, r() < 0.5 ? '#7b766a' : '#2f3631', { seed: 'dw/gr' + k, alpha: 0.7 });
            }
        }
        // the night in the waxed floor in front of the opening
        const fq = c.poly([[0.02, 0.001, z0], [1.4, 0.001, z0], [1.4, 0.001, z1], [0.02, 0.001, z1]]);
        if (fq.length > 2) P.veil(g, fq, c.pt([0.02, 0, zm]), c.pt([1.4, 0, zm]), '#23324a', 0.28, 0);
    }
    // the leaves at u (0 shut … 1 open), laid live: glass that holds a little of the store's
    // light, an aluminium frame lit from above, the frosted band at hip height, the word ジドウ on
    // its outside face (read backwards from in here). Seen where the opening and the first pane
    // show them, and not through what stands in front (the rack, the mullion).
    function doorLeaves(g, c, u) {
        if (c.eye[0] < 0.05 || c.eye[2] < DOOR.z0) return;
        const { z0, z1, y1 } = DOOR, w = (z1 - z0) / 2, x = -0.025, alu = '#a7aea4';
        const where = [c.poly([[0, 0, z0], [0, 0, z1], [0, y1, z1], [0, y1, z0]]), c.poly([[0, WIN.y0, -2.07], [0, WIN.y0, -0.13], [0, 2.155, -0.13], [0, 2.155, -2.07]])];
        P.soft(g, 0, (gg) => {
            gg.beginPath();
            for (const q of where) trace(gg, q);
            gg.clip();
            const T = tools(gg, c);
            const leaf = (za, zb, id) => {
                const q = c.poly([[x, 0.02, za], [x, 0.02, zb], [x, y1, zb], [x, y1, za]]);
                if (q.length < 3) return;
                P.path(gg, q);
                gg.fillStyle = 'rgba(214,226,222,0.13)';
                gg.fill();
                T.L3([x, 0.25, za + 0.1], [x, 1.95, zb - 0.22], '#f2f6ee', 0.03, { seed: 'lf/r' + id, alpha: 0.18, max: 6 });
                T.Q([[x, 0.98, za], [x, 0.98, zb], [x, 1.04, zb], [x, 1.04, za]], '#e6ece6', { seed: 'lf/band' + id, flat: true, wob: 0.15, alpha: 0.32 });
                for (const [a, b, ya, yb, f] of [[za, za + 0.045, 0.02, y1, 'side'], [zb - 0.045, zb, 0.02, y1, 'side'], [za, zb, 0.02, 0.14, 'front'], [za, zb, y1 - 0.06, y1, 'front']]) {
                    T.Q([[x, ya, a], [x, ya, b], [x, yb, b], [x, yb, a]], T.L(alu, [x, (ya + yb) / 2, a], f), { seed: 'lf/f' + id + a.toFixed(2) + ya, flat: true, wob: 0.15 });
                }
                T.L3([x - 0.001, 0.14, za + 0.045], [x - 0.001, 0.14, zb - 0.045], '#eef2ea', 0.005, { seed: 'lf/bl' + id, alpha: 0.85, max: 2 });
                T.L3([x - 0.001, y1 - 0.06, za + 0.045], [x - 0.001, y1 - 0.06, zb - 0.045], '#4f5650', 0.005, { seed: 'lf/td' + id, alpha: 0.85, max: 2 });
                T.L3([x - 0.001, 0.14, zb - 0.045], [x - 0.001, y1 - 0.06, zb - 0.045], '#5a615b', 0.005, { seed: 'lf/sd' + id, alpha: 0.8, max: 2 });
                T.text3('ジドウ', [x - 0.002, 1.42, zb - 0.18], [0, 0, -0.1], [0, -0.11, 0], '#3a3a42', { seed: 'jd' + id, gap: 0.05, alpha: 0.6 });
            };
            leaf(z0 - w * u, z0 + w - w * u, 'L');
            leaf(z0 + w + w * u, z1 + w * u, 'R');
            // what stands between: the rack's front, top and far end, the first mullion
            gg.globalCompositeOperation = 'destination-out';
            gg.fillStyle = '#000';
            for (const q of [c.poly([[0.5, 0, RACK.z0], [0.5, 0, RACK.z1], [0.5, 1.12, RACK.z1], [0.5, 1.12, RACK.z0]]), c.poly([[0, 1.12, RACK.z0], [0.5, 1.12, RACK.z0], [0.5, 1.12, RACK.z1], [0, 1.12, RACK.z1]]), c.poly([[0, 0, RACK.z0], [0.5, 0, RACK.z0], [0.5, 1.12, RACK.z0], [0, 1.12, RACK.z0]]), c.poly([[0.05, 0, -2.13], [0.05, 0, -2.07], [0.05, 2.3, -2.07], [0.05, 2.3, -2.13]]), c.poly([[0, 0, -2.07], [0.05, 0, -2.07], [0.05, 2.3, -2.07], [0, 2.3, -2.07]])]) {
                if (q.length < 3) continue;
                gg.beginPath();
                trace(gg, q);
                gg.fill();
            }
        });
    }

    // ------------------------------------------------------------------ the magazine
    // The monthly he takes from the rack: our own, ミモザ («mimosa»), the December number, A4
    // (0.21 × 0.285), bound on the right; on its cover a girl in a cream coat and a red scarf on
    // ice blue under a red masthead. Three states, all from its corners in the world:
    //   on the rack's sloping tier, face out, the copy at z ≈ 1.7 in front of his mark (rack()
    //   paints it there when asked, o.ours: the views of verse 1 ask);
    //   open, held to read (held(lower)): from his side the spread's two pages (an outfit
    //   feature, and a page of things to buy), from the other side its covers;
    //   falling from his hands and lying open on the floor (fallen(fall)).
    // magazine(g, env, view, o) paints it in any view from such a pose; spreadAt(pose) gives its
    // corners and spine in metres, for the hands that hold it.
    const OURS = line('mag', 'ミモザ', 0.21, 0.285, 0.013, '#a9c9d6', '#fbf4e2', '#d0473a', 0, 5, { hair: '#2c2430', dress: '#efe6d2' });
    const MAG = { w: 0.21, h: 0.285, t: 0.0065 };
    let OURZ = null;
    const oursZ = () => {
        if (OURZ === null) OURZ = stock().rack.up.reduce((best, it) => (Math.abs(it.z - 1.7) < Math.abs(best - 1.7) ? it.z : best), 99);
        return OURZ;
    };
    // A pose: C the middle of its spine, beta how far the spine rises from level (0 lying, 90°
    // upright), psi its heading (0: the head towards +z), open (1 flat, less: each half turned up
    // towards the inside by (1 − open) × 90°), bow (how far the pages belly out from the spine, m).
    function spreadAt(pose) {
        const cb = Math.cos(pose.beta), sb = Math.sin(pose.beta), cp = Math.cos(pose.psi), spp = Math.sin(pose.psi);
        const S = v3.k([spp * cb, sb, cp * cb], MAG.h), N = [-spp * sb, cb, -cp * sb], A = v3.unit(v3.cross(N, S));
        const foot = v3.sub(pose.C, v3.k(S, 0.5)), phi = (1 - (pose.open ?? 1)) * Math.PI / 2, bow = pose.bow ?? 0;
        const half = (id, h) => {
            const E = v3.k(v3.add(v3.k(A, h * Math.cos(phi)), v3.k(N, Math.sin(phi))), MAG.w), Nh = v3.add(v3.k(N, Math.cos(phi)), v3.k(A, -h * Math.sin(phi)));
            return { id, h, E, N: Nh, bow: bow * (pose.flap?.[id] ?? 1) };
        };
        const geo = { foot, S, N, A, halves: [half('L', -1), half('R', 1)] };
        // a point of a half: s from the spine (0) to the fore-edge (1), v from foot (0) to head (1),
        // d into the half from its inside face (0) to its outside face (MAG.t)
        geo.at = (hf, s, v, d = 0) => {
            const lift = hf.bow * (1 - (1 - s) * (1 - s));
            return v3.add(v3.add(v3.add(foot, v3.k(S, v)), v3.k(hf.E, s)), v3.k(hf.N, lift - d));
        };
        geo.corners = { headL: geo.at(geo.halves[0], 1, 1), headR: geo.at(geo.halves[1], 1, 1), footR: geo.at(geo.halves[1], 1, 0), footL: geo.at(geo.halves[0], 1, 0), spineHead: v3.add(foot, S), spineFoot: foot };
        return geo;
    }
    // held open to read, in his two hands, under his eyes (he stands on his mark, facing down
    // the aisle): its top tipped 25° away from him. lower 0…1: the top edge from his eye line (0)
    // down to under his chin (1), where the view 'over' has it on the frame's lower third.
    function held(lower = 1) {
        const u = clamp(lower), beta = 65 * DEG, head = [0.8, 1.499 - 0.065 * u, 1.94 - 0.015 * u];   // (his eye is at 1.50 m, bowed to read: RikuFig)
        const S = [0, Math.sin(beta) * MAG.h, Math.cos(beta) * MAG.h];
        return { C: v3.sub(head, v3.k(S, 0.5)), beta, psi: 0, open: 0.84, bow: 0.024 };
    }
    // dropped: it leaves his hands at fall = DROP[0], tips forward as it falls and hits the floor
    // open at DROP[1] (the slap: its halves bounce and settle by DROP[2]); then it lies open, head
    // towards the aisle's far end, at LAND. fall runs 0…1 over bar 72 (1.67 s: from 0.2 to 0.5 is
    // the half second a drop from his hands takes).
    const DROP = [0.2, 0.5, 0.64], LAND = { x: 0.7, z: 2.12, psi: 0.42 };
    function fallen(fall, o = {}) {
        const d = o.drop ?? DROP, L = { ...LAND, ...(o.land ?? {}) }, h0 = held(1);
        if (fall <= d[0]) return { ...h0, state: 'held' };
        if (fall < d[1]) {
            const k = (fall - d[0]) / (d[1] - d[0]), kk = k * k;
            return {
                C: [lerp(h0.C[0], L.x, k), lerp(h0.C[1], 0.012, kk), lerp(h0.C[2], L.z, k)],
                beta: lerp(h0.beta, -0.05, Math.min(1, kk * 1.05)), psi: lerp(0, L.psi, k),
                open: 0.84 - 0.1 * Math.sin(k * 7.5), bow: 0.024 + 0.012 * Math.sin(k * 5), state: 'falling', k,
            };
        }
        const k = clamp((fall - d[1]) / (d[2] - d[1])), b = k >= 1 ? 0 : Math.exp(-4 * k) * Math.abs(Math.cos(k * 7.8));
        return { C: [L.x, 0.006, L.z], beta: 0, psi: L.psi, open: 1 - 0.26 * b, bow: 0.012 + 0.03 * b, flap: { L: 1 + b, R: 1 - 0.5 * b }, state: k >= 1 ? 'lying' : 'landing', k };
    }

    // The spread painted from its pose, for camera c. Each half shows its inside (the pages) or its
    // outside (a cover), whichever looks at the camera; the far half first. Page and cover are laid
    // out in their own coordinates (a 0…1 left to right as one reads it or sees it, b 0…1 foot to
    // head), mapped onto the bellied paper, so that print and pictures bend with it. How much is
    // drawn follows its size on screen: glyphs where a character is 7 px or more, else dashes.
    const PAPER = '#f4efe2', ICE = '#a9c9d6', RED = '#d0473a', INK = '#3a3840';
    const KANA = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワンガギグゲゴザジズゼゾダデドバビブベボパピプペポーッャュョ';
    function paintSpread(g, c, geo, o = {}) {
        const E = c.eye, mid = (hf) => geo.at(hf, 0.5, 0.5);
        const order = geo.halves.slice().sort((p, q) => c.dist(mid(q)) - c.dist(mid(p)));
        for (const hf of order) {
            const inside = v3.dot(hf.N, v3.sub(E, mid(hf))) > 0, d = inside ? 0 : MAG.t;
            const sOf = inside ? (hf.id === 'R' ? (a) => a : (a) => 1 - a) : (hf.id === 'R' ? (a) => 1 - a : (a) => a);
            const W3 = (a, b) => geo.at(hf, clamp(sOf(a)), clamp(b), d);
            const M = (a, b) => c.pt(W3(a, b));
            // the light on this face: from the tubes above, by which way it looks
            const n = inside ? hf.N : v3.k(hf.N, -1), kf = 0.8 + 0.22 * clamp(n[1]) - 0.1 * clamp(-n[1]);
            const L = (col, b = 0.5) => lit(c, col, W3(0.5, b), 'front', kf);
            const subdiv = (pts) => {
                const out = [];
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i], q = pts[(i + 1) % pts.length], k = Math.max(1, Math.ceil(Math.max(Math.abs(q[0] - p[0]), Math.abs(q[1] - p[1])) / 0.05));
                    for (let j = 0; j < k; j++) out.push(M(lerp(p[0], q[0], j / k), lerp(p[1], q[1], j / k)));
                }
                return out;
            };
            const off = (pts) => {
                const bb = P.bbox(pts);
                return bb.x > W + 30 || bb.y > H + 30 || bb.x + bb.w < -30 || bb.y + bb.h < -30;
            };
            const R = (pts, col, op = {}) => {
                const q = subdiv(pts);
                if (q.length < 3 || off(q)) return;
                P.area(g, q, L(col, pts[0][1]), { flat: true, wob: 0.2, ...op, seed: op.seed ?? 'mg' + hf.id + pts[0][0].toFixed(3) + pts[0][1].toFixed(3) });
            };
            const box = (a0, b0, a1, b1, col, op) => R([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], col, op);
            const ov = (ca, cb, ra, rb, col, op, nn = 14) => R(Array.from({ length: nn }, (_, i) => [ca + Math.cos((i / nn) * Math.PI * 2) * ra, cb + Math.sin((i / nn) * Math.PI * 2) * rb]), col, op);
            const pxm = (a, b) => {
                const p = M(a, b), q = M(Math.min(1, a + 0.02), b), r = M(a, Math.min(1, b + 0.02));
                return Math.max(Math.hypot(q[0] - p[0], q[1] - p[1]) / (0.02 * MAG.w), Math.hypot(r[0] - p[0], r[1] - p[1]) / (0.02 * MAG.h));
            };
            const Ln = (a0, b0, a1, b1, col, wm, op = {}) => {
                const p = M(a0, b0), q = M(a1, b1);
                if (off([p, q])) return;
                P.rule(g, p, q, L(col), clamp(wm * pxm((a0 + a1) / 2, (b0 + b1) / 2), op.min ?? 0.5, op.max ?? 9), { seed: op.seed ?? 'mgl' + a0.toFixed(3) + b0.toFixed(3), alpha: op.alpha ?? 1, dry: op.dry ?? 0.1, over: 0 });
            };
            // lettering: size in metres; vertical runs down the page
            const TX = (str, a, b, size, col, op = {}) => {
                const ca = size / MAG.w, cb = size / MAG.h, gap = op.gap ?? 0.1, n = [...str].length;
                const cell = (i) => {
                    const aa = op.vertical ? a : a + i * ca * (1 + gap), bb = op.vertical ? b - i * cb * (1 + gap) : b, p = M(aa, bb), q = M(aa + ca, bb), r = M(aa, bb - cb);
                    return { o: p, u: [q[0] - p[0], q[1] - p[1]], v: [r[0] - p[0], r[1] - p[1]] };
                };
                const c0 = cell(0), cl = cell(n - 1), hpx = Math.hypot(c0.v[0], c0.v[1]);
                if (off([c0.o, cl.o])) return;
                if (hpx < 5) {
                    Ln(a + (op.vertical ? ca / 2 : 0), b - (op.vertical ? 0 : cb / 2), op.vertical ? a + ca / 2 : a + n * ca * (1 + gap), op.vertical ? b - n * cb * (1 + gap) : b - cb / 2, col, size * 0.5, { alpha: 0.75, dry: 0.3 });
                    return;
                }
                P.letter(g, str, (i) => cell(i), { col: L(col), w: clamp(hpx * (op.wk ?? 0.11), 0.5, 7), seed: op.seed ?? str + a.toFixed(2), alpha: op.alpha ?? 1 });
            };
            // columns of body text, set vertically, read from the right: n columns from a1 leftwards
            const body = (a1, a0, b1, b0, seed, size = 0.0034) => {
                const pitch = (size * 1.35) / MAG.w, rr = P.rng('mag/body' + seed), rows = Math.floor((b1 - b0) / ((size * 1.08) / MAG.h));
                for (let a = a1 - size / MAG.w; a >= a0; a -= pitch) {
                    const len = rr() < 0.12 ? Math.floor(rows * (0.3 + rr() * 0.5)) : rows;
                    const hpx = (size * pxm(a, b1));
                    if (hpx < 7) {
                        // (o.print: a page seen small, each column a grey band as wide as its characters, as text reads from afar)
                        Ln(a + size / MAG.w / 2, b1, a + size / MAG.w / 2, b1 - len * ((size * 1.08) / MAG.h), INK, size * (o.print ? 0.9 : 0.42), { alpha: o.print ? 0.42 : 0.55, dry: o.print ? 0 : 0.45, seed: 'mgb' + seed + a.toFixed(3) });
                        continue;
                    }
                    let str = '';
                    for (let k = 0; k < len; k++) str += KANA[Math.floor(rr() * KANA.length)];
                    TX(str, a, b1, size, INK, { vertical: true, gap: 0.08, seed: 'mgt' + seed + a.toFixed(3), wk: 0.1, alpha: 0.9 });
                }
            };
            // a girl's head and shoulders as the style draws heads: a wide round face, tall eyes set
            // low with a heavy upper lash, a nose of one tick, hair in pointed strands with a band of
            // light on the crown, a shade under the fringe and under the jaw. (ca, cb) is the face's
            // centre on the page, u its half-width in metres; k.turn turns it a little (−1…1)
            const girl = (ca, cb, u, k = {}) => {
                const tn = k.turn ?? 0, G = (x, y) => [ca + ((x + tn * 0.12 * (1 - Math.abs(x))) * u) / MAG.w, cb + (y * u) / MAG.h];
                const Rg = (pts, col, sd, op = {}) => R(pts.map(([x, y]) => G(x, y)), col, { seed: 'mg/g' + k.seed + sd, ...op });
                const Og = (x, y, rx, ry, col, sd, n = 12, op = {}) => Rg(Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * Math.PI * 2) * rx, y + Math.sin((i / n) * Math.PI * 2) * ry]), col, sd, op);
                const Lg = (x0, y0, x1, y1, col, w, sd, op = {}) => {
                    const p = G(x0, y0), q = G(x1, y1);
                    Ln(p[0], p[1], q[0], q[1], col, w * u, { seed: 'mg/gl' + k.seed + sd, ...op });
                };
                const SK = '#f0c9a4', SKS = '#dfa98a', HR = k.hair ?? '#2c2430', HRL = k.hairLight ?? '#5b4a66', HRD = '#17121a';
                // the hair behind, to the shoulders, in points
                const arc = (rx, y0, ry, n = 9) => Array.from({ length: n }, (_, i) => [rx * Math.cos((i / (n - 1)) * Math.PI), y0 + ry * Math.sin((i / (n - 1)) * Math.PI)]);
                Rg([[-1.32, -0.5], [-1.28, -1.3], [-1.12, -1.85], [-0.98, -1.5], [-0.86, -1.95], [-0.7, -1.35], [0.7, -1.35], [0.86, -1.95], [0.98, -1.5], [1.12, -1.85], [1.28, -1.3], [1.32, -0.5], ...arc(1.24, 0.3, 1.16)], HR, 'hb');
                // the neck and the shade the jaw throws on it
                Rg([[-0.3, -0.6], [0.3, -0.6], [0.34, -1.75], [-0.34, -1.75]], SK, 'nk');
                Rg([[-0.31, -0.7], [0.31, -0.7], [0.33, -1.02], [0, -1.22], [-0.33, -1.02]], SKS, 'nks');
                if (k.body) k.body(G, Rg, Og, Lg);
                // the face
                Rg([[-1, 0.55], [-1.02, 0.0], [-0.92, -0.46], [-0.62, -0.84], [-0.24, -1.04], [0, -1.08], [0.24, -1.04], [0.62, -0.84], [0.92, -0.46], [1.02, 0.0], [1, 0.55], [0.6, 0.95], [-0.6, 0.95]], SK, 'fc');
                // the fringe's shade on the forehead
                Rg([[-1, 0.55], [-0.95, 0.05], [-0.8, 0.38], [-0.62, 0.0], [-0.48, 0.42], [-0.3, 0.12], [-0.16, 0.46], [0.0, 0.18], [0.14, 0.48], [0.3, 0.12], [0.45, 0.44], [0.62, 0.04], [0.8, 0.42], [0.96, 0.08], [1, 0.55], [0.6, 0.95], [-0.6, 0.95]], SKS, 'fs', { alpha: 0.85 });
                // the eyes: white, a tall iris to the lash, its pupil, a light low in it, two glints;
                // the heavy upper lash with its flick, a fine lower lash, the brow
                for (const sx of [-1, 1]) {
                    const ex = sx * 0.4, ey = -0.14;
                    Og(ex, ey, 0.21, 0.23, '#fbf8f2', 'ew' + sx, 14);
                    Og(ex + sx * 0.03, ey - 0.01, 0.14, 0.215, k.iris ?? '#5a3442', 'ei' + sx, 14);
                    Og(ex + sx * 0.03, ey - 0.12, 0.1, 0.08, k.irisLight ?? '#a5606e', 'eil' + sx, 10);
                    Og(ex + sx * 0.03, ey + 0.02, 0.075, 0.12, '#24141c', 'ep' + sx, 10);
                    Og(ex - 0.05, ey + 0.08, 0.05, 0.06, '#ffffff', 'eh' + sx, 8);
                    Og(ex + 0.07, ey - 0.13, 0.025, 0.025, '#ffffff', 'eh2' + sx, 6);
                    Rg([[ex - sx * 0.25, ey + 0.06], [ex - sx * 0.08, ey + 0.24], [ex + sx * 0.14, ey + 0.26], [ex + sx * 0.3, ey + 0.13], [ex + sx * 0.38, ey - 0.02], [ex + sx * 0.26, ey + 0.08], [ex + sx * 0.12, ey + 0.17], [ex - sx * 0.06, ey + 0.17], [ex - sx * 0.22, ey + 0.03]].map(([x, y]) => [x, y]), '#22161e', 'el' + sx);
                    Lg(ex - sx * 0.12, ey - 0.25, ex + sx * 0.16, ey - 0.23, '#6a4248', 0.025, 'ell' + sx, { alpha: 0.8 });
                    Lg(ex - sx * 0.16, ey + 0.46, ex + sx * 0.2, ey + 0.43, HR, 0.04, 'eb' + sx, { alpha: 0.9 });
                }
                // the nose's tick, the mouth and its lower lip, the blush in hatches
                Lg(0.05, -0.38, 0.0, -0.47, SKS, 0.05, 'ns');
                Lg(-0.1, -0.69, 0.1, -0.68, k.lip ?? '#b8404a', 0.04, 'mo');
                Og(0.0, -0.75, 0.07, 0.025, '#e9a49c', 'lip', 8, { alpha: 0.8 });
                for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) Lg(sx * 0.62 - 0.08 + i * 0.07, -0.38, sx * 0.62 - 0.12 + i * 0.07, -0.47, '#ee8f90', 0.025, 'bl' + sx + i, { alpha: 0.75 });
                // the side locks down the cheeks, and the fringe in points over the brow
                for (const sx of [-1, 1]) Rg([[sx * 0.98, 0.6], [sx * 1.12, -0.15], [sx * 1.06, -0.9], [sx * 0.94, -1.38], [sx * 0.88, -0.86], [sx * 0.84, -0.3], [sx * 0.76, 0.42]], HR, 'sl' + sx);
                Rg([...arc(1.14, 0.38, 1.1).reverse(), [1.02, 0.02], [0.86, 0.5], [0.72, 0.12], [0.56, 0.56], [0.4, 0.2], [0.26, 0.62], [0.1, 0.26], [-0.04, 0.64], [-0.2, 0.28], [-0.36, 0.6], [-0.52, 0.16], [-0.68, 0.56], [-0.84, 0.08], [-0.96, 0.52], [-1.06, -0.02]], HR, 'fr');
                // strands drawn into it, and the band of light on the crown
                for (const [x0, x1, y1] of [[-0.5, -0.84, 0.1], [-0.2, -0.52, 0.18], [0.1, -0.2, 0.3], [0.3, 0.1, 0.28], [0.5, 0.4, 0.22], [0.7, 0.72, 0.14]]) Lg(x0, 1.3, x1, y1 + 0.08, HRD, 0.03, 'st' + x0, { alpha: 0.7 });
                const band = [];
                for (let i = 0; i <= 12; i++) {
                    const x = -0.82 + i * (1.64 / 12);
                    band.push([x, 1.16 - 0.3 * x * x]);
                }
                for (let i = 12; i >= 0; i--) {
                    const x = -0.82 + i * (1.64 / 12);
                    band.push([x + (i % 2 ? 0.03 : 0), (i % 2 ? 0.94 : 1.04) - 0.3 * x * x]);
                }
                Rg(band, HRL, 'hl', { alpha: 0.85 });
            };
            // the paper, or the cover's board, and its edges
            box(0, 0, 1, 1, inside ? PAPER : o.coverBody ?? ICE, { flat: false, drift: 0.02, streak: 0.4, wob: 0.15, seed: 'mg/base' + hf.id + inside });
            if (inside && hf.id === 'R') {
                // an outfit for the cold: a photograph of a girl in a cream coat on a winter street at
                // dusk, the headline down its right, columns of text under it, the page's number
                box(0.06, 0.3, 0.7, 0.94, '#8ea4b8', { seed: 'mg/sky' });
                box(0.06, 0.3, 0.7, 0.55, '#c3b4a3', { seed: 'mg/street' });
                R([[0.06, 0.55], [0.06, 0.82], [0.17, 0.82], [0.17, 0.74], [0.27, 0.74], [0.27, 0.6], [0.6, 0.6], [0.6, 0.86], [0.7, 0.86], [0.7, 0.55]], '#5d6878', { seed: 'mg/bldg' });
                for (const [wa, wb] of [[0.09, 0.76], [0.13, 0.7], [0.21, 0.66], [0.63, 0.8], [0.63, 0.7], [0.66, 0.62]]) box(wa, wb, wa + 0.025, wb + 0.03, '#f0d79a', { seed: 'mg/w' + wa + wb });
                const fx = 0.38;
                R([[fx - 0.13, 0.3], [fx - 0.1, 0.66], [fx - 0.05, 0.71], [fx + 0.05, 0.71], [fx + 0.1, 0.66], [fx + 0.14, 0.3]], '#ece2cc', { seed: 'mg/coat' });
                R([[fx + 0.04, 0.3], [fx + 0.08, 0.64], [fx + 0.1, 0.66], [fx + 0.14, 0.3]], '#cfc2a6', { seed: 'mg/coatsh' });
                R([[fx - 0.07, 0.7], [fx + 0.07, 0.7], [fx + 0.06, 0.64], [fx + 0.02, 0.6], [fx + 0.03, 0.47], [fx - 0.01, 0.47], [fx - 0.02, 0.62], [fx - 0.07, 0.65]], '#c8452e', { seed: 'mg/scarf' });
                girl(fx, 0.775, 0.0105, { seed: 'ph', turn: 0.4 });
                box(fx + 0.12, 0.38, fx + 0.2, 0.47, '#d9a441', { seed: 'mg/bag' });
                Ln(fx + 0.13, 0.47, fx + 0.16, 0.51, '#7a5a2a', 0.0016);
                Ln(fx + 0.16, 0.51, fx + 0.19, 0.47, '#7a5a2a', 0.0016);
                Ln(0.06, 0.94, 0.7, 0.94, '#ffffff', 0.0008, { alpha: 0.6 });
                TX('フユノコーデ', 0.78, 0.93, 0.02, RED, { vertical: true, gap: 0.06, wk: 0.13 });
                TX('マチアルキ', 0.735, 0.91, 0.007, INK, { vertical: true, gap: 0.1 });
                TX('3900円', 0.5, 0.36, 0.0042, '#ffffff', { gap: 0.05 });
                body(0.94, 0.06, 0.26, 0.06, 'R1');
                body(0.95, 0.88, 0.6, 0.32, 'R2');
                TX('48', 0.9, 0.03, 0.004, INK);
                TX('ミモザ 12', 0.74, 0.985, 0.0032, '#8a8a90');
            } else if (inside) {
                // things to buy: a band, four little photographs in a grid with their prices, text
                box(0.05, 0.9, 0.95, 0.955, ICE, { seed: 'mg/band' });
                TX('マチアルキ', 0.08, 0.948, 0.011, '#fbf4e2', { gap: 0.08, wk: 0.13 });
                TX('ミモザ 12', 0.06, 0.985, 0.0032, '#8a8a90');
                const cells = [[0.53, 0.5, '#e9dccf', 'bag'], [0.06, 0.5, '#d6e1e4', 'boots'], [0.53, 0.1, '#efe0c6', 'scarf'], [0.06, 0.1, '#dde5d6', 'rouge']];
                cells.forEach(([a0, b0, bg, what], k) => {
                    const a1 = a0 + 0.41, b1 = b0 + 0.3, ca = (a0 + a1) / 2, cb = (b0 + b1) / 2 + 0.02;
                    box(a0, b0 + 0.06, a1, b1, bg, { seed: 'mg/c' + k });
                    if (what === 'bag') {
                        box(ca - 0.12, cb - 0.08, ca + 0.12, cb + 0.06, '#8a5a3a', { seed: 'mg/bag2' });
                        box(ca - 0.12, cb - 0.08, ca + 0.12, cb - 0.05, '#6a4028', { seed: 'mg/bag2s' });
                        Ln(ca - 0.07, cb + 0.06, ca - 0.04, cb + 0.13, '#5a3a22', 0.003);
                        Ln(ca - 0.04, cb + 0.13, ca + 0.04, cb + 0.13, '#5a3a22', 0.003);
                        Ln(ca + 0.04, cb + 0.13, ca + 0.07, cb + 0.06, '#5a3a22', 0.003);
                        box(ca - 0.02, cb + 0.0, ca + 0.02, cb + 0.025, '#d9b45a', { seed: 'mg/clasp' });
                    } else if (what === 'boots') {
                        for (const dx of [-0.07, 0.06]) {
                            R([[ca + dx - 0.04, cb + 0.1], [ca + dx + 0.03, cb + 0.1], [ca + dx + 0.03, cb - 0.06], [ca + dx + 0.1, cb - 0.08], [ca + dx + 0.1, cb - 0.11], [ca + dx - 0.04, cb - 0.11]], '#4a3328', { seed: 'mg/boot' + dx });
                            Ln(ca + dx - 0.04, cb - 0.1, ca + dx + 0.1, cb - 0.1, '#2a1c16', 0.002);
                        }
                    } else if (what === 'scarf') {
                        R([[ca - 0.14, cb + 0.08], [ca + 0.13, cb + 0.1], [ca + 0.1, cb - 0.02], [ca + 0.03, cb - 0.12], [ca - 0.04, cb - 0.12], [ca - 0.02, cb - 0.01]], '#c8452e', { seed: 'mg/sc' });
                        for (let j = 0; j < 4; j++) Ln(ca - 0.12 + j * 0.07, cb + 0.085, ca - 0.1 + j * 0.07, cb - 0.0, '#8a2a24', 0.0025, { alpha: 0.8 });
                        Ln(ca - 0.13, cb + 0.04, ca + 0.11, cb + 0.055, '#f0d0a0', 0.0015, { alpha: 0.7 });
                    } else {
                        R([[ca - 0.02, cb - 0.1], [ca + 0.03, cb - 0.1], [ca + 0.03, cb + 0.02], [ca - 0.02, cb + 0.02]], '#d6b25a', { seed: 'mg/lip' });
                        R([[ca - 0.015, cb + 0.02], [ca + 0.025, cb + 0.02], [ca + 0.025, cb + 0.08], [ca + 0.0, cb + 0.1], [ca - 0.015, cb + 0.07]], '#c8303a', { seed: 'mg/lipb' });
                        Ln(ca - 0.01, cb - 0.09, ca - 0.01, cb + 0.01, '#f6e6a8', 0.0015, { alpha: 0.8 });
                    }
                    TX(['5800円', '8900円', '2900円', '1500円'][k], a0, b0 + 0.045, 0.0042, RED, { gap: 0.05 });
                    Ln(a0 + 0.2, b0 + 0.03, a1, b0 + 0.03, INK, 0.0012, { alpha: 0.5, dry: 0.4 });
                    Ln(a0, b0 + 0.012, a1 - 0.1, b0 + 0.012, INK, 0.0012, { alpha: 0.5, dry: 0.4 });
                });
                TX('49', 0.06, 0.03, 0.004, INK);
            } else if (hf.id === 'R') {
                // the front cover: the girl close, the masthead, cover lines, the price
                box(0.0, 0.0, 1, 0.76, ICE, { seed: 'mg/fc', streak: 0.5, flat: false, drift: 0.03 });
                ov(0.52, 0.4, 0.4, 0.34, '#c4dbe3', { seed: 'mg/fcglow', alpha: 0.7 });
                // her coat to the page's foot (a high collar, its shade), a red scarf round her neck
                // with its end and fringe down the front, then her head
                girl(0.5, 0.47, 0.043, {
                    seed: 'fc', turn: -0.25,
                    body: (G, Rg, Og, Lg) => {
                        Rg([[-3.4, -4], [-3.2, -2.6], [-2.5, -1.9], [-1.2, -1.55], [1.2, -1.55], [2.5, -1.9], [3.2, -2.6], [3.4, -4]], '#ece2cc', 'coat');
                        Rg([[1.0, -1.6], [2.5, -1.9], [3.2, -2.6], [3.4, -4], [1.7, -4], [1.4, -2.6]], '#d3c6aa', 'coats');
                        Rg([[-1.5, -1.5], [-0.9, -0.95], [-0.55, -1.5], [-0.9, -2.6], [-1.7, -2.2]], '#f4ecda', 'collarl');
                        Rg([[1.5, -1.5], [0.9, -0.95], [0.55, -1.5], [0.9, -2.6], [1.7, -2.2]], '#ddd0b4', 'collarr');
                        Lg(-0.4, -2.4, -0.2, -4, '#b9ab8c', 0.05, 'seam');
                        Rg([[-0.95, -1.0], [0.95, -1.0], [1.05, -1.45], [0.6, -1.85], [-0.6, -1.85], [-1.05, -1.45]], '#c8452e', 'scarf');
                        Rg([[0.15, -1.6], [0.62, -1.6], [0.75, -3.4], [0.3, -3.45]], '#c8452e', 'scarfend');
                        Rg([[0.42, -1.65], [0.62, -1.6], [0.75, -3.4], [0.56, -3.42]], '#a8352a', 'scarfends');
                        for (let i = 0; i < 6; i++) Lg(0.3 + i * 0.09, -3.43, 0.29 + i * 0.09, -3.62, '#c8452e', 0.04, 'fringe' + i);
                        for (const x of [-0.6, -0.2, 0.2, 0.6]) Lg(x, -1.05, x * 1.05, -1.8, '#9c2f26', 0.035, 'sfold' + x, { alpha: 0.7 });
                        Lg(-0.95, -1.25, 0.95, -1.2, '#e9725c', 0.03, 'slight', { alpha: 0.7 });
                    },
                });
                box(0, 0.76, 1, 1, RED, { seed: 'mg/mast' });
                TX('ミモザ', 0.08, 0.97, 0.05, '#fbf4e2', { gap: 0.1, wk: 0.15 });
                box(0.84, 0.86, 0.96, 0.95, '#fbf4e2', { seed: 'mg/no' });
                TX('12', 0.855, 0.935, 0.012, RED, { gap: 0.1 });
                TX('フユノコーデ', 0.07, 0.72, 0.02, '#fbf4e2', { vertical: true, gap: 0.06, wk: 0.14 });
                TX('100', 0.7, 0.3, 0.024, '#f1d75a', { gap: 0.05, wk: 0.16 });
                TX('マチアルキ', 0.66, 0.68, 0.009, '#2f4a6a', { gap: 0.08 });
                ov(0.85, 0.6, 0.07, 0.05, '#e8473a', { seed: 'mg/dot' });
                TX('480円', 0.8, 0.615, 0.008, '#fff6da', { gap: 0.05 });
                box(0.04, 0.03, 0.26, 0.08, '#fbf4e2', { seed: 'mg/pricebox' });
                TX('480円', 0.06, 0.07, 0.008, INK, { gap: 0.05 });
                // the gloss: a slant of the tubes' light across it
                R([[0.12, 1], [0.34, 1], [0.16, 0], [0, 0], [0, 0.3]], '#ffffff', { seed: 'mg/gloss', alpha: 0.1 });
            } else {
                // the back cover: a lipstick's advertisement over a white foot with the barcode
                box(0, 0.18, 1, 1, '#8a2a34', { seed: 'mg/bc', streak: 0.5, flat: false, drift: 0.03 });
                ov(0.6, 0.6, 0.38, 0.3, '#a5343f', { seed: 'mg/bcglow', alpha: 0.7 });
                R([[0.42, 0.3], [0.56, 0.26], [0.76, 0.7], [0.62, 0.74]], '#d6b25a', { seed: 'mg/bcl' });
                R([[0.62, 0.74], [0.76, 0.7], [0.82, 0.86], [0.75, 0.92], [0.68, 0.88]], '#c8303a', { seed: 'mg/bcb' });
                Ln(0.47, 0.31, 0.66, 0.72, '#f6e6a8', 0.003, { alpha: 0.8 });
                TX('ベニ', 0.12, 0.92, 0.05, '#fbf4e2', { vertical: true, gap: 0.08, wk: 0.14 });
                TX('フユノイロ', 0.28, 0.9, 0.011, '#f0c0b0', { vertical: true, gap: 0.08 });
                box(0, 0, 1, 0.18, PAPER, { seed: 'mg/bcfoot' });
                for (let k = 0; k < 26; k++) {
                    const a = 0.62 + k * 0.011, wd = [0.0012, 0.0024, 0.0008, 0.0018][(k * 7) % 4];
                    Ln(a, 0.045, a, 0.135, '#22222a', wd, { dry: 0, alpha: 0.95 });
                }
                TX('480円', 0.08, 0.1, 0.007, INK, { gap: 0.05 });
                Ln(0.08, 0.06, 0.4, 0.06, INK, 0.0012, { alpha: 0.5, dry: 0.4 });
            }
            // the spine's strip (outside) or the gutter's shade (inside)
            if (inside) {
                const g0 = hf.id === 'R' ? [0, 0.06] : [0.94, 1];
                R([[g0[0], 0], [g0[1], 0], [g0[1], 1], [g0[0], 1]], '#7c776a', { seed: 'mg/gut' + hf.id, alpha: 0.28 });
                // the gloss of the paper: the tubes in it
                R([[0.1, 0.62], [0.9, 0.7], [0.9, 0.78], [0.1, 0.7]], '#ffffff', { seed: 'mg/sheen' + hf.id, alpha: 0.08 });
            } else {
                const sp = hf.id === 'R' ? [0.969, 1] : [0, 0.031];
                box(sp[0], 0, sp[1], 1, hf.id === 'R' ? RED : '#8a2a34', { seed: 'mg/spine' + hf.id });
                if (hf.id === 'R') TX('ミモザ', 0.972, 0.9, 0.0045, '#fbf4e2', { vertical: true });
            }
            // the edges of the pages: head, fore-edge and foot, where they look at the camera
            const edge = (pts3, col, seed) => {
                const q = c.poly(pts3);
                if (q.length > 2 && !off(q)) P.area(g, q, L(col), { flat: true, wob: 0.1, seed });
            };
            const head = v3.dot(geo.S, v3.sub(E, geo.at(hf, 0.5, 1))) > 0, foot = v3.dot(geo.S, v3.sub(E, geo.at(hf, 0.5, 0))) < 0, fore = v3.dot(hf.E, v3.sub(E, geo.at(hf, 1, 0.5))) > 0;
            const strip = (fn, n, seed) => {
                for (let i = 0; i < n; i++) {
                    const a = fn(i / n, 0), b = fn((i + 1) / n, 0), cc = fn((i + 1) / n, MAG.t), dd = fn(i / n, MAG.t);
                    edge([a, b, cc, dd], '#e9e2cf', seed + i);
                }
                // the leaves' edges, a few fine lines along it
                for (const f of [0.25, 0.5, 0.75]) {
                    const p0 = c.pt(fn(0, MAG.t * f)), p1 = c.pt(fn(1, MAG.t * f));
                    if (!off([p0, p1])) P.rule(g, p0, p1, '#c9bfa6', 0.7, { seed: seed + 'l' + f, alpha: 0.55, dry: 0.3, over: 0 });
                }
                const c0 = c.pt(fn(0, MAG.t)), c1 = c.pt(fn(1, MAG.t));
                if (!off([c0, c1])) P.rule(g, c0, c1, inside ? '#b8402c' : '#efe6d2', 0.9, { seed: seed + 'cv', alpha: 0.8, over: 0 });
            };
            if (head) strip((u, dd) => geo.at(hf, u, 1, dd), 6, 'mg/eh' + hf.id);
            if (foot) strip((u, dd) => geo.at(hf, u, 0, dd), 6, 'mg/ef' + hf.id);
            if (fore) strip((u, dd) => geo.at(hf, 1, u, dd), 6, 'mg/ee' + hf.id);
        }
    }
    // The magazine in a view, as its own sprite (one per pose): soft by o.soft px (a lens focused
    // past it). o: { pose, soft, gouache, print (the text of a page seen small as grey bands: paintSpread) }.
    function magazine(g, env, view, o = {}) {
        const c = cam(view), pose = o.pose ?? held(o.lower ?? 1), geo = spreadAt(pose);
        const pts = [];
        for (const hf of geo.halves) for (const s of [0, 0.5, 1]) for (const v of [0, 0.5, 1]) for (const d of [0, MAG.t]) {
            const p = geo.at(hf, s, v, d);
            if (c.depth(p) > 0.05) pts.push(c.pt(p));
        }
        if (pts.length < 3) return null;
        const soft = o.soft ?? 0, pad = 24 + soft * 4, bb = P.bbox(pts);
        const box = { x: Math.floor(Math.max(-pad, bb.x - pad)), y: Math.floor(Math.max(-pad, bb.y - pad)) };
        box.w = Math.ceil(Math.min(W + pad, bb.x + bb.w + pad) - box.x);
        box.h = Math.ceil(Math.min(H + pad, bb.y + bb.h + pad) - box.y);
        if (box.w < 2 || box.h < 2) return null;
        const key = 'konbini/mag/' + view + '/' + [pose.C, pose.beta, pose.psi, pose.open, pose.bow, pose.flap?.L ?? 1, pose.flap?.R ?? 1].flat().map((v) => v.toFixed(4)).join(',') + (o.print ? '/print' : '');
        const sharp = Motion.sprite(key, box, env.k, (gg) => {
            paintSpread(gg, c, geo, o);
            if (o.gouache !== false) P.gouache(gg, 1);
        });
        const sp = soft > 0 ? Motion.sprite(key + '/soft' + soft, box, env.k, (gg) => {
            gg.save();
            gg.setTransform(1, 0, 0, 1, 0, 0);
            gg.filter = `blur(${(soft * env.k).toFixed(2)}px)`;
            gg.drawImage(sharp.canvas, 0, 0);
            gg.restore();
        }) : sharp;
        sp.draw(g);
        return geo;
    }
    // in 'feet': the shade it throws as it falls, the slap's puff of dust, its contact shade lying
    function magShadow(g, env, c, pose) {
        const geo = spreadAt({ ...pose, C: [pose.C[0], 0.001, pose.C[2]], beta: 0, open: 1, bow: 0 });
        const q = c.poly([geo.corners.footL, geo.corners.footR, geo.corners.headR, geo.corners.headL]);
        if (q.length < 3) return;
        const hgt = Math.max(0, pose.C[1]), a = pose.state === 'lying' || pose.state === 'landing' ? 0.5 : clamp(0.42 - hgt * 0.5, 0, 0.42), blur = 2 + hgt * 40;
        const key = 'konbini/magsh/' + c.view + '/' + [pose.C, pose.psi].flat().map((v) => v.toFixed(3)).join(',') + '/' + a.toFixed(3);
        const sp = spriteOver(key, q, blur * 3 + 4, env, (gg) => P.soft(gg, blur, (g2) => {
            P.path(g2, q);
            g2.fillStyle = `rgba(30,28,22,${a.toFixed(3)})`;
            g2.fill();
        }));
        if (sp) sp.draw(g);
    }
    function magPuff(g, c, pose) {
        if (pose.state !== 'landing' || pose.k > 0.7) return;
        const k = pose.k, r = P.rng('puff'), geo = spreadAt({ ...pose, open: 1, bow: 0 });
        const ring = [geo.corners.footL, geo.corners.footR, geo.corners.headR, geo.corners.headL];
        for (let i = 0; i < 14; i++) {
            const e = ring[i % 4], f = ring[(i + 1) % 4], u = r(), p = [lerp(e[0], f[0], u), 0.01 + k * 0.03 * r(), lerp(e[2], f[2], u)];
            const out = v3.unit(v3.sub(p, pose.C)), q = c.P({ x: p[0] + out[0] * (0.02 + k * 0.08), y: p[1] + k * 0.02, z: p[2] + out[2] * (0.02 + k * 0.08) });
            if (q.depth > 0.1) P.dab(g, q.x, q.y, (0.03 + 0.05 * k) * q.s, (0.012 + 0.02 * k) * q.s, 0, '#cfc8b2', { seed: 'puff' + i, alpha: 0.32 * (1 - k / 0.7) });
        }
    }

    // ------------------------------------------------------------------ the waxed floor ('feet')
    // Seen from 15 cm above it, the lino goes to a dark mirror: olive-grey, the far end's light at
    // the horizon, long smears of what stands on it (the gondola's bottom shelf, the rack's white
    // rails, the counter) under each thing, and the tubes' sheen pulled down the middle of the
    // aisle. The reflection is painted, as the world is, by a camera mirrored in the floor (its
    // picture flipped about the horizon), then dragged towards us: wax is no mirror.
    function waxFloor(g, c) {
        const T = tools(g, c), Z0 = -4, Z1 = FR.z;
        const fl = c.poly([[0, 0, Z0], [FAR, 0, Z0], [FAR, 0, Z1], [0, 0, Z1]]);
        if (fl.length < 3) return;
        P.grade(g, fl, [W / 2, c.cy], [W / 2, H + 40], ['#8d8a74', '#7a7662', '#68634f', '#5f5a46', '#58533f', '#524c3a'], { seed: 'wax', dir: Math.PI / 2, streak: 1.5, len: 260, bw: 6, drift: 0.05, wob: 0, join: 0.6 });
        const m = g.getTransform(), cv = g.canvas, mc = document.createElement('canvas');
        mc.width = cv.width;
        mc.height = cv.height;
        const mg = mc.getContext('2d');
        mg.setTransform(m);
        const cm = P.camera({ eye: [c.eye[0], -c.eye[1], c.eye[2]], target: [c.eye[0] + c.fwd[0], -c.eye[1], c.eye[2] + c.fwd[2]], f: c.F, cx: c.cx, cy: c.cy });
        cm.view = c.view;
        cm.marks = {};
        walls(mg, cm);
        nearEnd(mg, cm);
        windowWall(mg, cm);
        doorway(mg, cm);
        entrance(mg, cm);
        rack(mg, cm, { mute: 0.1 });
        gondola(mg, cm);
        // flipped about the horizon, a near copy sharp and the rest dragged down in longer and
        // longer drips; clear at the horizon, where the wax is a mirror at that angle, going to
        // the floor's own colour towards us
        const rc = document.createElement('canvas');
        rc.width = cv.width;
        rc.height = cv.height;
        const rg = rc.getContext('2d');
        rg.setTransform(1, 0, 0, -1, 0, 2 * c.cy * m.d);
        rg.filter = `blur(${(1.2 * m.d).toFixed(2)}px)`;
        rg.globalAlpha = 0.55;
        rg.drawImage(mc, 0, 0);
        rg.filter = `blur(${(2.2 * m.d).toFixed(2)}px)`;
        for (let i = 1; i < 10; i++) {
            rg.globalAlpha = 0.2 * (1 - i / 12);
            rg.drawImage(mc, 0, -i * i * 1.7 * m.d);
        }
        rg.setTransform(1, 0, 0, 1, 0, 0);
        rg.filter = 'none';
        rg.globalAlpha = 1;
        rg.globalCompositeOperation = 'destination-in';
        const fade = rg.createLinearGradient(0, c.cy * m.d, 0, H * m.d);
        fade.addColorStop(0, 'rgba(0,0,0,1)');
        fade.addColorStop(0.3, 'rgba(0,0,0,0.62)');
        fade.addColorStop(1, 'rgba(0,0,0,0.18)');
        rg.fillStyle = fade;
        rg.fillRect(0, 0, rc.width, rc.height);
        g.save();
        P.path(g, fl);
        g.clip();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.drawImage(rc, 0, 0);
        g.restore();
        g.save();
        P.path(g, fl);
        g.clip();
        // the tubes' sheen: long soft smears down the middle of the aisle, one to each tube, broken
        // where one tube ends and the next begins; brightest near us
        P.soft(g, 10, (gg) => {
            for (const z of TUBES.z) {
                for (const [x, al] of [[TUBES.rows[0], 0.72], [TUBES.rows[0] - 0.22, 0.22], [TUBES.rows[0] + 0.22, 0.22]]) {
                    const a = c.P({ x, y: 0, z: z - 0.55 }), b = c.P({ x, y: 0, z: z + 0.55 });
                    if (a.depth < 0.25 || b.depth < 0.25) continue;
                    const far = a.depth > b.depth ? a : b, near = a.depth > b.depth ? b : a, len = near.y - far.y;
                    const wN = 0.1 * near.s, wF = 0.1 * far.s, tail = len * 4;
                    const q = [[far.x - wF, far.y], [far.x + wF, far.y], [near.x + wN * 1.3, near.y + tail], [near.x - wN * 1.3, near.y + tail]];
                    P.veil(gg, q, [far.x, far.y], [near.x, near.y + tail], '#eef2e0', al * clamp(1.6 / far.depth, 0.25, 1), 0, { mid: al * 0.8, midAt: 0.35 });
                }
            }
        }, { op: 'screen' });
        // a broad sheen where the near floor takes the whole ceiling's light
        P.veil(g, fl, [W / 2, H], [W / 2, c.cy + 60], '#cfd3bf', 0.14, 0);
        // the joints between the tiles, faint in the wax; buffing swirls; heel marks
        for (let x = 0.5; x <= 1.51; x += 0.5) T.L3([x, 0.001, -4], [x, 0.001, c.eye[2]], '#423f31', 0.006, { n: 8, alpha: 0.38, seed: 'wj' + x, max: 2.4, min: 0.5 });
        for (let z = -3.5; z < c.eye[2]; z += 0.5) if (c.depth([1, 0, z]) < 4.5) T.L3([0.42, 0.001, z], [1.52, 0.001, z], '#423f31', 0.006, { n: 4, alpha: 0.34, seed: 'wz' + z, max: 2.4, min: 0.4 });
        const r = P.rng('wax/marks');
        for (let i = 0; i < 26; i++) {
            const x = 0.5 + r() * 0.95, z = c.eye[2] - 0.35 - r() * 3.2, rad = 0.1 + r() * 0.25, a0 = r() * 6, pts = [];
            for (let k = 0; k <= 8; k++) {
                const p = c.P({ x: x + Math.cos(a0 + k * 0.16) * rad, y: 0.001, z: z + Math.sin(a0 + k * 0.16) * rad });
                if (p.depth > 0.2) pts.push([p.x, p.y]);
            }
            if (pts.length > 2) P.stroke(g, pts, Math.max(0.6, 0.004 * c.scaleAt([x, 0, z])), r() < 0.5 ? '#9a967e' : '#464232', { seed: 'swirl' + i, alpha: 0.12 + r() * 0.1 });
        }
        for (let i = 0; i < 18; i++) {
            const x = 0.55 + r() * 0.85, z = c.eye[2] - 0.3 - r() * 2.6, dz = 0.04 + r() * 0.12, dx = (r() - 0.5) * 0.08;
            T.L3([x, 0.001, z], [x + dx, 0.001, z + dz], r() < 0.35 ? '#a7a38c' : '#3b3729', 0.006 + r() * 0.01, { alpha: 0.2 + r() * 0.25, seed: 'heel' + i, dry: 0.5, max: 6, min: 0.5 });
        }
        g.restore();
    }
    // Under the shelves, where the mop does not reach: a grey rim of dust along each kick plate,
    // fluff, a hair, a bottle cap, a 1-yen coin, a crushed receipt, a twist tie, a lost price tag.
    function litter(g, c) {
        const T = tools(g, c), r = P.rng('litter');
        for (const [x, side, z0, z1, id] of [[0.4, 1, RACK.z0, c.eye[2] - 0.2, 'rk'], [GON.x0 + 0.02, -1, GON.z0, c.eye[2] - 0.2, 'gn']]) {
            // the dust line itself, in the corner of floor and kick
            T.L3([x + side * 0.004, 0.002, z0], [x + side * 0.004, 0.002, z1], '#8c8775', 0.012, { n: 10, alpha: 0.55, dry: 0.5, seed: 'dl' + id, max: 7, min: 0.6 });
            T.L3([x + side * 0.012, 0.001, z0], [x + side * 0.012, 0.001, z1], '#2e2b22', 0.01, { n: 10, alpha: 0.4, dry: 0.3, seed: 'dd' + id, max: 6, min: 0.5 });
            // fluff: loose tangles of grey fibre, soft-edged, not lumps
            P.soft(g, 0.9, (gg) => {
                for (let i = 0; i < 22; i++) {
                    const z = z0 + r() * (z1 - z0), p = c.P({ x: x + side * (0.008 + r() * 0.03), y: 0.004, z });
                    if (p.depth < 0.25 || p.x < -40 || p.x > W + 40) continue;
                    const s = (0.006 + r() * 0.016) * p.s;
                    P.dab(gg, p.x, p.y - s * 0.25, s * 1.3, s * 0.45, 0, '#8f8a76', { seed: 'fl' + id + i, alpha: 0.22 });
                    for (let k = 0; k < 4; k++) {
                        const a0 = r() * 6.28, pts = [];
                        for (let j = 0; j < 5; j++) {
                            const a = a0 + j * 0.75, rr = s * (0.5 + 0.3 * (j / 5));
                            pts.push([p.x + Math.cos(a) * rr * 1.5, p.y - s * 0.3 + Math.sin(a) * rr * 0.5]);
                        }
                        P.stroke(gg, pts, Math.max(0.5, s * 0.1), k % 2 ? '#bdb8a3' : '#8f8a76', { seed: 'fb' + id + i + k, alpha: 0.6 });
                    }
                }
            });
        }
        // a few things lost under the rack's kick and by the gondola's
        const thing = (x, z, fn) => {
            const p = c.P({ x, y: 0.002, z });
            if (p.depth > 0.25 && p.x > -60 && p.x < W + 60) fn(p, p.s);
        };
        thing(0.47, 1.25, (p, s) => {
            P.dab(g, p.x, p.y + 0.004 * s, 0.032 * s, 0.01 * s, 0, '#2c2a22', { seed: 'cap/sh', alpha: 0.45 });
            P.dab(g, p.x, p.y, 0.03 * s, 0.012 * s, 0, '#c9463c', { seed: 'cap' });
            P.dab(g, p.x - 0.004 * s, p.y - 0.003 * s, 0.016 * s, 0.005 * s, 0, '#ef8a78', { seed: 'cap/l', alpha: 0.8 });
        });
        thing(0.53, 0.7, (p, s) => {
            P.dab(g, p.x, p.y, 0.02 * s, 0.007 * s, 0, '#b9bdb6', { seed: 'yen' });
            P.dab(g, p.x - 0.003 * s, p.y - 0.001 * s, 0.009 * s, 0.003 * s, 0, '#eef0ea', { seed: 'yen/l', alpha: 0.9 });
        });
        thing(1.44, 1.1, (p, s) => {
            P.area(g, [[p.x - 0.03 * s, p.y], [p.x - 0.01 * s, p.y - 0.018 * s], [p.x + 0.02 * s, p.y - 0.012 * s], [p.x + 0.035 * s, p.y + 0.002 * s], [p.x + 0.01 * s, p.y + 0.008 * s]], '#ece8da', { seed: 'receipt', flat: true, wob: 0.4 });
            P.rule(g, [p.x - 0.02 * s, p.y - 0.004 * s], [p.x + 0.02 * s, p.y - 0.006 * s], '#8a8a8e', Math.max(0.5, 0.0015 * s), { seed: 'receipt/l', alpha: 0.7 });
            P.rule(g, [p.x - 0.01 * s, p.y - 0.012 * s], [p.x + 0.005 * s, p.y + 0.004 * s], '#bdb8a6', Math.max(0.5, 0.002 * s), { seed: 'receipt/c', alpha: 0.8 });
        });
        thing(1.47, 0.45, (p, s) => P.stroke(g, [[p.x - 0.03 * s, p.y], [p.x, p.y - 0.004 * s], [p.x + 0.02 * s, p.y + 0.003 * s], [p.x + 0.035 * s, p.y - 0.002 * s]], Math.max(0.6, 0.003 * s), '#d9b240', { seed: 'tie' }));
        thing(0.5, 1.95, (p, s) => P.stroke(g, [[p.x - 0.05 * s, p.y + 0.002 * s], [p.x - 0.01 * s, p.y - 0.003 * s], [p.x + 0.03 * s, p.y + 0.001 * s], [p.x + 0.06 * s, p.y - 0.004 * s]], Math.max(0.5, 0.0012 * s), '#2a2420', { seed: 'hair', alpha: 0.8 }));
        thing(1.43, 1.75, (p, s) => {
            P.area(g, [[p.x - 0.022 * s, p.y - 0.004 * s], [p.x + 0.02 * s, p.y - 0.008 * s], [p.x + 0.024 * s, p.y + 0.004 * s], [p.x - 0.018 * s, p.y + 0.007 * s]], '#f1da6c', { seed: 'losttag', flat: true, wob: 0.3 });
            P.rule(g, [p.x - 0.012 * s, p.y - 0.001 * s], [p.x + 0.01 * s, p.y - 0.003 * s], '#3a3a42', Math.max(0.5, 0.002 * s), { seed: 'losttag/p', alpha: 0.8 });
        });
        // the rack's foot: a soft shade along its kick, which gondola() gives the gondola
        const sh = c.poly([[0.4, 0.001, RACK.z0], [0.4, 0.001, RACK.z1], [0.62, 0.001, RACK.z1], [0.62, 0.001, RACK.z0]]);
        if (sh.length > 2) P.veil(g, sh, c.pt([0.4, 0, 1]), c.pt([0.62, 0, 1]), '#2e2b22', 0.4, 0);
    }

    // ------------------------------------------------------------------ the time stop ('aisle')
    // From bar 70 to 72 everything holds but her hair (o.stopped, in 'stop' or 'aisle'): a can of
    // soda knocked off the rack's cap by the gust hangs tipping in mid-air with its spray held in
    // droplets over its shade (on the rack's cap); a petal from the gust hangs near the lens
    // (fore), over the dark of the window; what swings is caught mid-swing; the moths hold still
    // round the lamp. The clock's hands are the caller's (o.clock: give a fixed time), and the
    // tube's blink is held out unless o.flick says otherwise.
    //   o.can   { at: [x, y, z], tilt (radians) } or false (default with o.stopped: CAN[view])
    //   o.petal { at: [x, y, z], rot, size } or false (default PETAL[view])
    const CAN = { aisle: { at: [0.28, 1.24, 1.0], tilt: 0.95 }, stop: { at: [0.3, 1.3, 0.9], tilt: 0.95 } };
    const PETAL = { aisle: { at: [0.48, 1.3, -0.17], rot: 0.7, size: 0.018 }, stop: { at: [1.08, 1.64, -0.75], rot: 0.7, size: 0.018 } };
    // where its shade falls: on the rack's cap when it hangs over the rack, else on the floor
    const canShadeAt = (at) => [at[0] + 0.03, at[0] < RACK.front ? RACK.top + 0.004 : 0.002, at[2] + 0.02];
    function stoppedCan(g, env, c, o) {
        const D = CAN[c.view] ?? CAN.aisle, at = o.at ?? D.at, tl = o.tilt ?? D.tilt, m = c.P({ x: at[0], y: at[1], z: at[2] }), sa = canShadeAt(at), fs = c.P({ x: sa[0], y: sa[1], z: sa[2] });
        if (m.depth < 0.3) return;
        const r = 0.3 * m.s, pts = [[m.x - r, m.y - r], [m.x + r, m.y + r]];
        if (fs.depth > 0.3) pts.push([fs.x - 0.2 * fs.s, fs.y - 0.08 * fs.s], [fs.x + 0.2 * fs.s, fs.y + 0.08 * fs.s]);
        const sp = spriteOver('konbini/stopcan/' + c.view + '/' + at.join(',') + '/' + tl, pts, 20, env, (gg) => paintCan(gg, c, at, tl));
        if (sp) sp.draw(g);
    }
    function paintCan(g, c, at, tl) {
        const ln = LINES.sooda, cs = Math.cos(tl), sn = Math.sin(tl);
        // its shade below it, soft for the height it hangs at
        const sa = canShadeAt(at), fs = c.P({ x: sa[0], y: sa[1], z: sa[2] }), hgt = at[1] - sa[1];
        if (fs.depth > 0.3) P.soft(g, 2 + hgt * 8, (gg) => P.dab(gg, fs.x, fs.y, (0.06 + hgt * 0.1) * fs.s, (0.025 + hgt * 0.03) * fs.s, 0, '#2e2b22', { seed: 'can/sh', alpha: clamp(0.5 - hgt * 0.5, 0.2, 0.45) }));
        // tipped about z, over towards the aisle
        const U = [ln.w * cs, -ln.w * sn, 0], V = [ln.h * sn, ln.h * cs, 0], Wd = [0, 0, ln.d];
        const o3 = v3.sub(at, v3.add(v3.add(v3.k(U, 0.5), v3.k(V, 0.5)), v3.k(Wd, 0.5)));
        const F = P.frame(c, o3, U, V, Wd);
        P.item(g, F, { ...spec(c, ln, { dl: 0, dh: 0, seed: 'stopcan' }, at, 1.04, 'left'), turn: -18 }, 'stopcan');
        // the spray out of its mouth, held: a curl of soda and drops along it, each with a light
        const mouth = v3.add(at, v3.k(V, 0.5)), dir = v3.unit(v3.add(v3.k(V, 1), [0.04, 0.03, -0.02])), r = P.rng('can/spray');
        const curl = [];
        for (let k = 0; k <= 7; k++) {
            const t = k / 7, p = v3.add(mouth, [dir[0] * 0.16 * t + 0.02 * t * t, dir[1] * 0.16 * t - 0.09 * t * t, dir[2] * 0.16 * t]);
            curl.push(c.pt(p));
        }
        const sc = c.scaleAt(mouth), mp = c.pt(mouth);
        P.dab(g, mp[0], mp[1], 0.022 * sc, 0.016 * sc, 0, '#eef6f6', { seed: 'can/foam', alpha: 0.85 });
        P.stroke(g, curl, Math.max(1.4, 0.018 * sc), '#bcd6de', { seed: 'can/curl', alpha: 0.7, t0: 0.9, t1: 0.15 });
        P.stroke(g, curl, Math.max(1, 0.008 * sc), '#e4f0f2', { seed: 'can/curlm', alpha: 0.8, t0: 0.8, t1: 0.1 });
        P.stroke(g, curl.slice(1, 5), Math.max(0.8, 0.004 * sc), '#ffffff', { seed: 'can/curll', alpha: 0.9, t0: 0.6, t1: 0.2 });
        for (let i = 0; i < 18; i++) {
            const t = 0.25 + r() * 0.95, p = v3.add(mouth, [dir[0] * 0.17 * t + 0.03 * t * t + (r() - 0.5) * 0.04, dir[1] * 0.17 * t - 0.12 * t * t + (r() - 0.5) * 0.03, dir[2] * 0.17 * t + (r() - 0.5) * 0.04]), q = c.P({ x: p[0], y: p[1], z: p[2] });
            if (q.depth < 0.3) continue;
            const s = (0.005 + r() * 0.008) * q.s;
            P.dab(g, q.x, q.y, s, s * 1.15, 0, '#b4ccd6', { seed: 'drop' + i, alpha: 0.9 });
            P.dab(g, q.x - s * 0.18, q.y - s * 0.22, s * 0.38, s * 0.38, 0, '#ffffff', { seed: 'dropl' + i, alpha: 0.9 });
        }
    }
    function stoppedPetal(g, env, c, o) {
        const D = PETAL[c.view] ?? PETAL.aisle, at = o.at ?? D.at, rot = o.rot ?? D.rot, sz = o.size ?? D.size, m = c.P({ x: at[0], y: at[1], z: at[2] });
        if (m.depth < 0.15) return;
        const R = sz * m.s, sp = spriteOver('konbini/stoppetal/' + c.view + '/' + [at, rot, sz].flat().join(','), [[m.x - R, m.y - R], [m.x + R, m.y + R]], 8, env, (gg) => paintPetal(gg, m, R, rot));
        if (sp) sp.draw(g);
    }
    function paintPetal(g, m, R, rot) {
        const cr = Math.cos(rot), sr = Math.sin(rot);
        // a cherry petal with its notch, turned a little out of the picture's plane (squashed across)
        const shape = [[0, -1], [0.5, -0.45], [0.46, 0.5], [0.1, 0.86], [0, 0.66], [-0.1, 0.86], [-0.46, 0.5], [-0.5, -0.45]];
        const at2 = ([x, y]) => [m.x + (x * 0.7 * cr - y * sr) * R, m.y + (x * 0.7 * sr + y * cr) * R];
        P.soft(g, Math.max(0.6, R * 0.1), (gg) => {
            P.area(gg, shape.map(at2), '#fcd3dc', { seed: 'petal', flat: true, wob: 0.3 });
            P.area(gg, [[0, -1], [0.5, -0.45], [0.46, 0.5], [0.1, 0.86], [0.06, 0.2], [0.12, -0.4]].map(at2), '#f6b6c6', { seed: 'petal/sh', flat: true, wob: 0.2 });
            P.rule(gg, at2([0, -0.85]), at2([0.02, 0.55]), '#eea2b6', Math.max(0.6, R * 0.04), { seed: 'petal/v', alpha: 0.7 });
            P.rule(gg, at2([-0.4, -0.3]), at2([-0.42, 0.4]), '#fff2f4', Math.max(0.6, R * 0.06), { seed: 'petal/l', alpha: 0.8 });
        });
    }


    // ------------------------------------------------------------------ the entrance's corner
    // The bit of the near end wall between the doors and the counter (x 0…1.9), which only the
    // views of verse 1 look at: a coin copier with its «コピー 10円» card on the wall over it, a
    // stack of baskets by the doors, a stand of clear umbrellas against the glass short of the rack, a
    // calendar. (crossing.js's interior() does not paint it: from the street it stays bare.)
    // (the wall faces +z: its lettering runs towards −x, so it reads from inside)
    function entrance(g, c) {
        const T = tools(g, c), z = -4, zw = z + 0.004;
        if (c.eye[2] < -3.3) return;
        const box = (x0, x1, y0, y1, z0, z1, col, seed, op = {}) => {
            if (c.eye[1] > y1) T.Q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], T.L(col, [x0, y1, z1], 'top'), { seed: seed + 't', flat: true, wob: 0.25 });
            if (c.eye[0] > x1) T.Q([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], T.L(col, [x1, y0, z1], 'side', 0.9), { seed: seed + 's', flat: true, wob: 0.25 });
            if (c.eye[0] < x0) T.Q([[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]], T.L(col, [x0, y0, z1], 'side', 0.9), { seed: seed + 'sl', flat: true, wob: 0.25 });
            T.Q([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], T.L(col, [x0, (y0 + y1) / 2, z1]), { seed: seed + 'f', wob: 0.25, drift: 0.02, streak: 0.5, ...op });
        };
        // the calendar: a picture of a mountain in snow over the month's grid, a pin
        const cal = (x0, x1, y0, y1) => [[x0, y0, zw], [x1, y0, zw], [x1, y1, zw], [x0, y1, zw]];
        T.Q(cal(0.28, 0.6, 1.3, 1.82), T.L('#f3efe2', [0.44, 1.5, z]), { seed: 'ent/cal', flat: true, wob: 0.25 });
        T.Q(cal(0.3, 0.58, 1.58, 1.8), '#8eb0c8', { seed: 'ent/cals', flat: true, wob: 0.2 });
        T.Q([[0.3, 1.58, zw + 0.001], [0.39, 1.7, zw + 0.001], [0.44, 1.66, zw + 0.001], [0.5, 1.76, zw + 0.001], [0.58, 1.62, zw + 0.001], [0.58, 1.58, zw + 0.001]], '#f6f6f2', { seed: 'ent/calm', flat: true, wob: 0.3 });
        T.Q([[0.3, 1.58, zw + 0.002], [0.58, 1.58, zw + 0.002], [0.58, 1.6, zw + 0.002], [0.3, 1.6, zw + 0.002]], '#5d7a66', { seed: 'ent/calg', flat: true, wob: 0.2 });
        T.text3('12', [0.57, 1.56, zw + 0.002], [-0.03, 0, 0], [0, -0.04, 0], '#c8452e', { seed: 'ent/caln' });
        for (let r = 0; r < 4; r++) T.L3([0.31, 1.47 - r * 0.042, zw + 0.002], [0.57, 1.47 - r * 0.042, zw + 0.002], '#8a8a8e', 0.008, { seed: 'ent/calr' + r, alpha: 0.6, dry: 0.4, max: 1.6 });
        T.L3([0.44, 1.83, zw + 0.004], [0.44, 1.84, zw + 0.004], '#c8452e', 0.014, { seed: 'ent/pin', max: 3 });
        // the copier: a cream cabinet, its glass lid, a panel of keys and a green read-out, a
        // paper tray at its side, the coin box bolted on its door side; the card over it
        const X0 = 0.98, X1 = 1.7, Z0 = -4, Z1 = -3.42, Y1 = 0.96;
        box(X0, X1, 0, 0.1, Z0, Z1 - 0.03, '#6e7468', 'cp/kick', { flat: true });
        box(X0, X1, 0.1, Y1, Z0, Z1, '#d7d4c2', 'cp/body');
        box(X0, X1, Y1, Y1 + 0.08, Z0, Z1 - 0.04, '#bdbaa8', 'cp/lid');
        T.Q([[X0 + 0.04, 0.4, Z1 + 0.002], [X1 - 0.04, 0.4, Z1 + 0.002], [X1 - 0.04, 0.64, Z1 + 0.002], [X0 + 0.04, 0.64, Z1 + 0.002]], T.L('#c6c3b0', [1.3, 0.5, Z1]), { seed: 'cp/drawer1', flat: true, wob: 0.2 });
        T.Q([[X0 + 0.04, 0.14, Z1 + 0.002], [X1 - 0.04, 0.14, Z1 + 0.002], [X1 - 0.04, 0.36, Z1 + 0.002], [X0 + 0.04, 0.36, Z1 + 0.002]], T.L('#c6c3b0', [1.3, 0.25, Z1]), { seed: 'cp/drawer2', flat: true, wob: 0.2 });
        for (const y of [0.62, 0.34]) T.L3([1.22, y, Z1 + 0.004], [1.46, y, Z1 + 0.004], '#7b7a6c', 0.014, { seed: 'cp/hdl' + y, max: 4 });
        T.Q([[X0 + 0.04, Y1 - 0.12, Z1 + 0.002], [X1 - 0.04, Y1 - 0.12, Z1 + 0.002], [X1 - 0.04, Y1 - 0.02, Z1 + 0.002], [X0 + 0.04, Y1 - 0.02, Z1 + 0.002]], T.L('#9da39a', [1.3, Y1, Z1]), { seed: 'cp/panel', flat: true, wob: 0.2 });
        T.Q([[1.06, Y1 - 0.1, Z1 + 0.004], [1.24, Y1 - 0.1, Z1 + 0.004], [1.24, Y1 - 0.05, Z1 + 0.004], [1.06, Y1 - 0.05, Z1 + 0.004]], '#7fd29a', { seed: 'cp/lcd', flat: true, wob: 0.15 });
        const kc = ['#e9e6d8', '#e9e6d8', '#e9e6d8', '#e8a23c', '#4bb36a'];
        for (let k = 0; k < 5; k++) T.L3([1.32 + k * 0.06, Y1 - 0.07, Z1 + 0.005], [1.35 + k * 0.06, Y1 - 0.07, Z1 + 0.005], kc[k], 0.022, { seed: 'cp/key' + k, max: 5 });
        T.L3([X0, Y1 + 0.08, Z1 - 0.04], [X1, Y1 + 0.08, Z1 - 0.04], '#eeeee2', 0.008, { seed: 'cp/lidl', max: 2.4 });
        box(X1, X1 + 0.16, 0.66, 0.7, Z0 + 0.12, Z1 - 0.12, '#bdbaa8', 'cp/tray');
        box(X0 - 0.14, X0, 0.7, 1.0, Z1 - 0.2, Z1 - 0.02, '#5a6f86', 'cp/coin');
        T.text3('10円', [X0 - 0.015, 0.97, Z1 - 0.018], [-0.035, 0, 0], [0, -0.04, 0], '#f3efe2', { seed: 'cp/coinl', gap: 0.05 });
        T.L3([X0 - 0.09, 0.86, Z1 - 0.017], [X0 - 0.05, 0.86, Z1 - 0.017], '#1e2228', 0.01, { seed: 'cp/slot', max: 3 });
        T.Q(cal(1.06, 1.62, 1.3, 1.6), T.L('#fbf8ee', [1.34, 1.45, z]), { seed: 'cp/card', flat: true, wob: 0.25 });
        T.text3('コピー', [1.58, 1.57, zw + 0.002], [-0.1, 0, 0], [0, -0.12, 0], '#c8452e', { seed: 'cp/word', gap: 0.08 });
        T.text3('10円', [1.28, 1.4, zw + 0.002], [-0.045, 0, 0], [0, -0.06, 0], '#2f4f7a', { seed: 'cp/price', gap: 0.05 });
        for (const [x, y] of [[1.06, 1.6], [1.62, 1.6], [1.06, 1.3], [1.62, 1.3]]) T.L3([x - 0.02, y, zw + 0.003], [x + 0.02, y, zw + 0.003], '#e9d79a', 0.014, { seed: 'cp/tape' + x + y, alpha: 0.85, max: 4 });
        // the baskets, stacked by the doors: each rim a band, the slots in the side, the handles
        const B0 = 0.42, B1 = 0.84, BZ0 = -3.98, BZ1 = -3.62, n = 7, bh = 0.07;
        for (let i = 0; i < n; i++) {
            const y0 = i * bh, y1 = y0 + bh;
            T.Q([[B0, y0, BZ1], [B1, y0, BZ1], [B1, y1, BZ1], [B0, y1, BZ1]], T.L('#c8473c', [0.6, y0, BZ1], 'front', 1 - (n - i) * 0.02), { seed: 'bk/f' + i, flat: true, wob: 0.2 });
            if (c.eye[0] > B1) T.Q([[B1, y0, BZ0], [B1, y0, BZ1], [B1, y1, BZ1], [B1, y1, BZ0]], T.L('#a83a32', [B1, y0, BZ1], 'side'), { seed: 'bk/s' + i, flat: true, wob: 0.2 });
            T.L3([B0, y1 - 0.004, BZ1 + 0.002], [B1, y1 - 0.004, BZ1 + 0.002], '#e2685a', 0.01, { seed: 'bk/rim' + i, max: 3 });
            T.L3([B0, y0 + 0.004, BZ1 + 0.002], [B1, y0 + 0.004, BZ1 + 0.002], '#7e2822', 0.008, { seed: 'bk/rd' + i, max: 2.4, alpha: 0.7 });
        }
        const top = n * bh;
        if (c.eye[1] > top) T.Q([[B0, top, BZ0], [B1, top, BZ0], [B1, top, BZ1], [B0, top, BZ1]], T.L('#8e3028', [0.6, top, -3.8], 'top'), { seed: 'bk/in', flat: true, wob: 0.2 });
        for (let k = 0; k < 7; k++) T.L3([B0 + 0.04 + k * 0.055, top - 0.055, BZ1 + 0.003], [B0 + 0.04 + k * 0.055, top - 0.02, BZ1 + 0.003], '#6a201c', 0.012, { seed: 'bk/slot' + k, alpha: 0.7, max: 3 });
        T.L3([B0 + 0.06, top, BZ1 - 0.02], [B0 + 0.1, top + 0.12, BZ1 - 0.06], '#3a3c40', 0.012, { seed: 'bk/h1', max: 3 });
        T.L3([B0 + 0.1, top + 0.12, BZ1 - 0.06], [B1 - 0.1, top + 0.12, BZ1 - 0.06], '#3a3c40', 0.012, { seed: 'bk/h2', max: 3 });
        T.L3([B1 - 0.1, top + 0.12, BZ1 - 0.06], [B1 - 0.06, top, BZ1 - 0.02], '#3a3c40', 0.012, { seed: 'bk/h3', max: 3 });
        // the umbrellas, clear vinyl, furled in a wire stand against the glass by the doors
        const U = [0.06, 0.3, -1.4, -1.18];   // (clear of where the open leaf slides, z −2.25…−1.45)
        for (let k = 0; k < 4; k++) {
            const x = U[0] + 0.04 + (k % 2) * 0.12, zz = U[2] + 0.05 + Math.floor(k / 2) * 0.1, lean = 0.05 + k * 0.012;
            T.L3([x, 0.04, zz], [x - lean * 0.4, 0.86, zz + lean], '#c9ccc4', 0.008, { seed: 'um/sh' + k, max: 2.4 });
            T.Q([[x - 0.035, 0.12, zz], [x + 0.03, 0.12, zz], [x - lean * 0.35 + 0.025, 0.78, zz + lean * 0.9], [x - lean * 0.35 - 0.025, 0.78, zz + lean * 0.9]], T.L('#e6ecec', [x, 0.5, zz]), { seed: 'um/c' + k, flat: true, wob: 0.3, alpha: 0.55 });
            T.L3([x - lean * 0.4, 0.86, zz + lean], [x - lean * 0.4 + 0.03, 0.9, zz + lean], k % 2 ? '#f3efe2' : '#3a3c40', 0.016, { seed: 'um/hd' + k, max: 4 });
        }
        box(U[0], U[1], 0.0, 0.32, U[2], U[3], '#8a8f88', 'um/stand', { flat: true, alpha: 0.5 });
        T.L3([U[0], 0.32, U[3]], [U[1], 0.32, U[3]], '#d9dcd2', 0.008, { seed: 'um/rim', max: 2.4 });
        T.L3([U[0], 0.16, U[3]], [U[1], 0.16, U[3]], '#d9dcd2', 0.006, { seed: 'um/mid', max: 2, alpha: 0.8 });
        // their shades on the floor
        for (const [x0, x1, z0, z1] of [[X0, X1, Z1, Z1 + 0.08], [B0, B1, BZ1, BZ1 + 0.06]]) {
            const sh = c.poly([[x0, 0.001, z0], [x1, 0.001, z0], [x1, 0.001, z1], [x0, 0.001, z1]]);
            if (sh.length > 2) P.veil(g, sh, c.pt([x0, 0, z0]), c.pt([x0, 0, z1]), '#2e2b22', 0.45, 0);
        }
    }

    // ------------------------------------------------------------------ the five paintings
    const PAINT1 = {
        // 'enter': down the window aisle from just in front of her mark, back to the doors. The
        // window wall and the rack along it on the right, the night through the glass, the
        // gondola's facings on the left, the end wall with the counter and its cigarettes far off,
        // the doors at the far end of the window wall.
        enter(g, c) {
            shell(g, c);
            walls(g, c);
            nearEnd(g, c);
            windowWall(g, c);
            doorway(g, c);
            entrance(g, c);
            rack(g, c, { ours: oursZ() });
            tubes(g, c);
            fittings(g, c);
            gondola(g, c, { dx: 2.03, topOnly: true, mute: 0.3 });
            gondola(g, c);
        },
        // 'over': at his eye over the magazine's top, down the aisle to her back; the fridges'
        // cold light behind her, the gondola's far bays on the right, the rack's far end low left
        over(g, c) {
            shell(g, c);
            walls(g, c);
            windowWall(g, c);
            rack(g, c, { ours: oursZ() });
            fridge(g, c);
            tubes(g, c);
            fittings(g, c);
            gondola(g, c, { dx: 2.03, topOnly: true, mute: 0.3 });
            gondola(g, c);
        },
        // 'eyes': behind his head the window and the night street, the rack's cap under it; the
        // whole of it softened (VIEWS.eyes.soft) as a long lens focused on his face softens it
        eyes(g, c) {
            g.fillStyle = '#16202c';
            g.fillRect(0, 0, W, H);
            shell(g, c);
            walls(g, c);
            windowWall(g, c);
            rack(g, c, { ours: oursZ() });
        },
        // 'stop': the time stop, from against the gondola's facings up the aisle, turned a little
        // to the window: him at the rack near on the left, her past him on his right with the
        // fridges' glow behind her, the clock over the gondola's top on the back wall
        stop(g, c) {
            shell(g, c);
            walls(g, c);
            windowWall(g, c);
            rack(g, c, { ours: oursZ() });
            fridge(g, c);
            tubes(g, c);
            fittings(g, c);
            gondola(g, c, { dx: 2.03, topOnly: true, mute: 0.3 });
            gondola(g, c);
        },
        // 'feet': on the floor at his trainers, down the aisle to the doors
        feet(g, c) {
            shell(g, c);
            waxFloor(g, c);
            walls(g, c);
            nearEnd(g, c);
            windowWall(g, c);
            doorway(g, c);
            entrance(g, c);
            rack(g, c, { ours: oursZ() });
            gondola(g, c);
            litter(g, c);
        },
    };
    // the rack laid over a view that leaves it out ('aisle'), for the time stop
    function rackOver(g, env, view) {
        const c = cam(view);
        Motion.sprite('konbini/rack/' + view, { x: 0, y: 0, w: W, h: H }, env.k, (gg) => {
            rack(gg, c, { ours: oursZ() });
            P.gouache(gg, 1);
        }).draw(g);
    }
    // the life of the five views of verse 1, after the painting
    function live1(g, env, view, t, o) {
        const c = cam(view);
        if (view === 'enter' || view === 'feet') doorLeaves(g, c, clamp(o.door ?? 0));
    }

    // >>> solo · the ice-cream chest >>>
    // ================================================================== the solo: the ice-cream chest
    // Bars 125–127 (segments/solo.js, 205.83–209.13 s): the same store at night, at the chest
    // freezer by the counter, from inside it. Nothing of the other views changes: the chest stands
    // where none of them looks (behind the gondola from 'enter' and 'feet', behind 'aisle', 'stop'
    // and the rest), and interior() (the store from the street) does not paint it.
    //
    // REFERENCES FOLLOWED (looked at, not copied; nothing kept in the repo): photographs of the
    // flat ice-cream cases of Japanese convenience stores of the late 1980s–90s (アイスケース, the
    // makers' flat open-top freezers on castors) and their makers' brochures:
    //   · a white enamelled cabinet some 0.85 high, a kick plinth, a stainless rim, and a lid of two
    //     flat glass panes in aluminium frames that ride in plastic tracks on the long sides, each
    //     pane half the length, one on a higher track so it slides over the other; a pull bar at
    //     each pane's outer end; a sticker on the glass asking you to close the lid;
    //   · inside, a pale blue-white liner with rime that builds up thickest just under the rim and
    //     in the corners (a white crust with a crystalline lower edge, grey-blue where it is thick);
    //     chromed wire dividers into compartments; the makers' open-topped display cartons stood
    //     in them, printed front and sides, filled with the line they hold (lollies lying in layers
    //     with their crimped ends out, cups standing in rows, cones in a row of paper sleeves,
    //     multipack boxes laid flat); price cards clipped to the dividers; a dial thermometer;
    //   · opened in a warm room, the cold air pours over the rim as a low white vapour that rolls
    //     and falls down the outside and is gone in a second or two.
    // Every brand, picture and word on the stock is our own (the maker ユキヤ, the lines below).
    //
    // THE PLAN: the chest x 2.5…3.2, z −2.75…−1.5 (its long side along the aisle), rim 0.86 up,
    // walls 0.065 thick, between the gondola's near end and the counter (COUNTER front z −3.3).
    // Its lid: pane A over z −2.75…−2.105 on the upper track, pane B over −2.145…−1.5 on the lower;
    // A slides +z over B by CHEST.slide × o.lid. Compartments: three bands across x (her side, the
    // middle, the camera's) by four along z, one display carton to each.
    //
    // THE VIEW 'chest': the eye inside the chest among the cartons on the far side from her (its
    // eye 0.72 up, under the rim), tilted up 22°, a wide lens (f 700): the cartons against her wall with
    // their fronts to us at the bottom, the rim across the frame, and through the opening her face
    // leaning over it, him behind her by the counter's corner, the counter with its register and
    // the cigarettes, the copier, the doors to the night street.
    //   marks: akane [2.2, −2.62] (0.3 from the chest's side, in front of the open half, facing +x
    //          into it: VIEWS.chest.face gives each one's heading, rad, 0 = +z, π/2 = +x), riku
    //          [1.4, −2.2] (behind her, at her left shoulder, by the window: the night street behind him,
    //          turned to her)
    //   back(g, env, 'chest', t, o) lays the store, the chest's inside (its walls and rime, the
    //     cartons on her side), then
    //     o.between(g, cam): the cast, CLIPPED to what is outside the chest (the opening: whatever
    //       of them is below the rim is hidden by the chest's walls, as it should be), then
    //     o.inside(g, cam): what is inside the chest nearer than her wall (her hand when she
    //       reaches in), not clipped.
    //   fore(g, env, 'chest', t, o): the cartons nearer the eye, the two panes, the vapour.
    //   o.lid    0 shut … 1 open: how far the near pane (A, the one between the eye and her) is slid
    //   o.breath 0…1: the cold vapour rolling out over her rim and down, changing drawing on twos
    //   o.taken  true: two lollies gone from the top of the row against her wall
    //            (Konbini.chest.taken: where they lay, for her hand)
    //   Konbini.chestLight(x, y, z, t, o) → L(col, k): the store's tubes and the chest's cold light
    //     from below (with L.dir, the way to that light, for a figure's o.light).
    const CHEST = { x0: 2.5, x1: 3.2, z0: -2.75, z1: -1.5, top: 0.86, wall: 0.065, well: 0.3, pane: 0.645, slide: 0.6, trackA: 0.902, trackB: 0.884 };
    const CIN = { x0: CHEST.x0 + CHEST.wall, x1: CHEST.x1 - CHEST.wall, z0: CHEST.z0 + CHEST.wall, z1: CHEST.z1 - CHEST.wall };
    VIEWS.chest = { eye: [3.06, 0.72, -2.3], yaw: 238, pitch: 22, f: 700, cy: 540, marks: { akane: [2.2, -2.62], riku: [1.4, -2.2] }, face: { akane: Math.PI / 2, riku: 1.94 }, flick: null };
    // the store behind the opening: its near end, the window wall and the doors, the ceiling
    PAINT1.chest = (g, c) => {
        shell(g, c);
        walls(g, c);
        nearEnd(g, c);
        windowWall(g, c);
        doorway(g, c);
        entrance(g, c);
        tubes(g, c);
        nearTubes(g, c);
        fittings(g, c);
    };
    // the plan's rows of tubes carried on over the near end (centred at z −2.4, as the rows step
    // every 1.5 from −0.9): the light over the counter and the doors that the views of the far
    // end never needed. Only this view paints them.
    function nearTubes(g, c) {
        const T = tools(g, c), h = TUBES.len / 2, z = -2.4;
        for (const x of TUBES.rows) {
            if (c.depth([x, CEIL, z - h]) < 0.2 && c.depth([x, CEIL, z + h]) < 0.2) continue;
            const m = c.P({ x, y: CEIL, z });
            if (m.depth > 0.3) P.glow(g, m.x, m.y, 1.5 * m.s, 0.55 * m.s, '#f4faea', 0.42, 'screen', T.ang([x, CEIL, z - h], [x, CEIL, z + h]));
            T.Q([[x - 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z - h - 0.04], [x + 0.065, 2.545, z + h + 0.04], [x - 0.065, 2.545, z + h + 0.04]], '#eef2e6', { seed: 'nch' + x, wob: 0.3, flat: true });
            const sx = c.eye[0] < x ? -1 : 1;
            T.Q([[x + sx * 0.065, 2.545, z - h - 0.04], [x + sx * 0.065, 2.545, z + h + 0.04], [x + sx * 0.065, CEIL, z + h + 0.04], [x + sx * 0.065, CEIL, z - h - 0.04]], '#c2cabd', { seed: 'ncs' + x, wob: 0.3, flat: true });
            const s = c.seg([x, TUBES.y, z - h], [x, TUBES.y, z + h]);
            if (s) P.tube(g, s[0], s[1], clamp(0.036 * c.scaleAt([x, TUBES.y, z]), 1.6, 26), { seed: 'ntube' + x });
        }
    }
    // the chest's paints, as the store's tubes light them through the glass: cold, and darker the
    // deeper in the well a thing is
    const IC = { liner: '#e4eef1', linerDeep: '#b3c7cf', frost: '#f4f9f8', frostMid: '#dbe9ee', frostShade: '#a9c0cc', rim: '#e9ede6', rimShade: '#a9b2ae', track: '#8d9796', trackDark: '#58625f', alu: '#c3cbc8', aluShade: '#7f8a89', aluDark: '#4c5654', wire: '#dfe6e6', wireShade: '#7d8c92', card: '#2d2a33' };
    const FACEK = { top: 1.06, front: 0.95, side: 0.8, under: 0.6 };
    const ice = (col, y, face = 'front') => {
        const c0 = P.C(col), k = (FACEK[face] ?? 1) * (1 - 0.3 * clamp((CHEST.top - y) / 0.5)), v = [c0[0] * k, c0[1] * k, c0[2] * k];
        return mix(v, [v[0] * 0.92 + 10, v[1] * 0.98 + 14, v[2] + 22], 0.35);
    };
    // the lines in the chest (our own), each in its maker's display carton
    const ICES = {
        soda: { kind: 'bar', word: 'ソーダ ボー', sub: 'ソーダ アジ', body: '#78bfe3', band: '#f4f6ef', ink: '#1e4a86', hi: '#ffffff', accent: '#e4504a', pic: 'cloud', price: '60円' },
        ichigo: { kind: 'cup', word: 'イチゴ ミルク', sub: 'ミルク タップリ', body: '#f0a1b5', band: '#fbeef0', ink: '#b02d3e', hi: '#fff7f2', accent: '#d8363f', pic: 'berry', price: '120円' },
        cone: { kind: 'cone', word: 'チョコ コーン', sub: 'パリパリ チョコ', body: '#c63a31', band: '#f2e2c2', ink: '#fbf1dc', hi: '#f6d77a', accent: '#5a3324', pic: 'cone', price: '150円' },
        mikan: { kind: 'cup', word: 'ミカン コオリ', sub: 'カジツ イリ', body: '#f2993a', band: '#fff2d4', ink: '#28468a', hi: '#fffbe8', accent: '#4e9a52', pic: 'mikan', price: '100円' },
        azuki: { kind: 'pack', word: 'アズキ バー', sub: '6ポン イリ', body: '#7b3036', band: '#f1e3c6', ink: '#f6ebd4', hi: '#e7c36a', accent: '#c9a04a', pic: 'beans', price: '298円' },
        monaka: { kind: 'flat', word: 'バニラ モナカ', sub: 'サクサク', body: '#d6b153', band: '#6b3f2a', ink: '#4f2a1b', hi: '#fbf1d0', accent: '#f6efdc', pic: 'wafer', price: '120円' },
        yuki: { kind: 'pack', word: 'ユキ ダマ', sub: '2コ イリ', body: '#eef1ee', band: '#3d6fae', ink: '#2b4c86', hi: '#ffffff', accent: '#e05a6a', pic: 'flake', price: '130円' },
    };
    // three bands across x (her wall, the middle, the eye's), four compartments along z
    const BANDS = [[CIN.x0, 2.76], [2.765, 2.95], [2.955, CIN.x1]], COMPS = [CIN.z0, -2.405, -2.125, -1.845, CIN.z1];
    const STOCKED = [['soda', 'ichigo', 'yuki', 'monaka'], ['cone', 'mikan', 'soda', 'azuki'], ['azuki', 'monaka', 'ichigo', 'cone']];
    // how high each band's cartons stand (their floor and rim): her side piled to the load line
    const CARTON = [[0.6, 0.735], [0.47, 0.6], [0.44, 0.58]];
    const TAKEN = [1, 2];   // the two lollies she takes: the 2nd and 3rd of the top layer in her row

    // a 2D painting cached on its own canvas, to be laid on a face in the world
    const LABELS = new Map();
    function label(key, w, h, paint) {
        if (!LABELS.has(key)) {
            const cv = document.createElement('canvas');
            cv.width = w;
            cv.height = h;
            paint(cv.getContext('2d'), w, h);
            LABELS.set(key, cv);
        }
        return LABELS.get(key);
    }
    // lettering on a label: one or two outlines under the ink
    const say = (g, str, x, y, ch, col, o = {}) => {
        const cell = { o: [x, y], u: [ch * (o.aspect ?? 0.92), 0], v: [0, ch] }, seed = o.seed ?? str;
        if (o.edge) P.letter(g, str, cell, { col: o.edge, w: ch * (o.ew ?? 0.34), seed, gap: o.gap ?? 0.06 });
        P.letter(g, str, cell, { col, w: ch * (o.w ?? 0.15), seed, gap: o.gap ?? 0.06 });
    };
    const sayW = (str, ch, o = {}) => [...str].reduce((a, s) => a + (s === ' ' ? 0.5 : 1 + (o.gap ?? 0.06)), 0) * ch * (o.aspect ?? 0.92);
    // the pictures on the packs
    function pic(g, kind, x, y, r, L, seed) {
        const R = P.rng(seed);
        if (kind === 'cloud') {
            for (const [dx, dy, k] of [[-0.55, 0.15, 0.55], [0.55, 0.12, 0.6], [0, -0.2, 0.72], [-0.2, 0.3, 0.6], [0.3, 0.32, 0.55]]) P.area(g, P.oval(x + dx * r, y + dy * r, k * r, k * r * 0.92, 18), '#f8fbf8', { seed: seed + dx, wob: 0.5, flat: true });
            P.area(g, P.oval(x + 0.1 * r, y + 0.55 * r, 1.05 * r, 0.16 * r, 16), '#cfe3ee', { seed: seed + 'sh', flat: true, wob: 0.3 });
            for (const s of [-1, 1]) {
                P.dab(g, x + s * 0.28 * r, y, 0.11 * r, 0.16 * r, 0, '#22324a', { seed: seed + 'e' + s });
                P.dab(g, x + s * 0.28 * r - 0.03 * r, y - 0.04 * r, 0.04 * r, 0.05 * r, 0, '#ffffff', { seed: seed + 'g' + s });
                P.dab(g, x + s * 0.5 * r, y + 0.2 * r, 0.2 * r, 0.11 * r, 0, '#f2a2b0', { seed: seed + 'c' + s, alpha: 0.9 });
            }
            P.stroke(g, [[x - 0.12 * r, y + 0.22 * r], [x, y + 0.3 * r], [x + 0.12 * r, y + 0.22 * r]], Math.max(1, 0.05 * r), '#22324a', { seed: seed + 'm' });
            P.area(g, [[x + 0.95 * r, y - 0.55 * r], [x + 1.05 * r, y - 0.3 * r], [x + 0.95 * r, y - 0.22 * r], [x + 0.85 * r, y - 0.3 * r]], '#4a9ad0', { seed: seed + 'd', flat: true, wob: 0.3 });
        } else if (kind === 'berry') {
            const body = [[x, y + 0.95 * r], [x - 0.62 * r, y + 0.25 * r], [x - 0.8 * r, y - 0.25 * r], [x - 0.5 * r, y - 0.6 * r], [x, y - 0.55 * r], [x + 0.5 * r, y - 0.6 * r], [x + 0.8 * r, y - 0.25 * r], [x + 0.62 * r, y + 0.25 * r]];
            P.area(g, body, '#d8303c', { seed: seed + 'b', wob: 0.8, flat: true });
            P.area(g, [[x - 0.45 * r, y - 0.42 * r], [x - 0.15 * r, y - 0.5 * r], [x - 0.3 * r, y + 0.1 * r], [x - 0.55 * r, y]], '#ef6a6a', { seed: seed + 'h', wob: 0.5, flat: true });
            for (let i = 0; i < 16; i++) P.dab(g, x + (R() - 0.5) * 1.1 * r, y + (R() - 0.35) * 1.0 * r * (1 - 0.3 * R()), 0.07 * r, 0.1 * r, 0.3, '#f7d86a', { seed: seed + 's' + i });
            for (let i = 0; i < 5; i++) {
                const a = -Math.PI / 2 + (i - 2) * 0.55;
                P.area(g, [[x, y - 0.5 * r], [x + Math.cos(a - 0.25) * 0.42 * r, y - 0.55 * r + Math.sin(a - 0.25) * 0.3 * r], [x + Math.cos(a) * 0.55 * r, y - 0.55 * r + Math.sin(a) * 0.36 * r], [x + Math.cos(a + 0.25) * 0.42 * r, y - 0.55 * r + Math.sin(a + 0.25) * 0.3 * r]], '#3f8a44', { seed: seed + 'l' + i, flat: true, wob: 0.3 });
            }
            // the milk round it
            P.area(g, P.oval(x - 0.9 * r, y + 0.75 * r, 0.55 * r, 0.25 * r, 14), '#fdf8f2', { seed: seed + 'm1', flat: true, wob: 0.6 });
            P.area(g, P.oval(x + 0.85 * r, y + 0.8 * r, 0.45 * r, 0.22 * r, 14), '#fdf8f2', { seed: seed + 'm2', flat: true, wob: 0.6 });
        } else if (kind === 'mikan') {
            P.area(g, P.oval(x, y, 0.85 * r, 0.78 * r, 22), '#f07a1e', { seed: seed + 'o', flat: true, wob: 0.4 });
            P.area(g, P.oval(x - 0.25 * r, y - 0.22 * r, 0.32 * r, 0.24 * r, 12), '#f8ad55', { seed: seed + 'h', flat: true, wob: 0.4 });
            for (let i = 0; i < 14; i++) P.dab(g, x + (R() - 0.5) * 1.3 * r, y + (R() - 0.5) * 1.2 * r, 0.06 * r, 0.06 * r, 0, '#d8620f', { seed: seed + 'p' + i, alpha: 0.8 });
            P.area(g, [[x + 0.05 * r, y - 0.72 * r], [x + 0.7 * r, y - 1.05 * r], [x + 0.95 * r, y - 0.8 * r], [x + 0.4 * r, y - 0.62 * r]], '#3e8a42', { seed: seed + 'l', flat: true, wob: 0.3 });
            P.rule(g, [x + 0.1 * r, y - 0.7 * r], [x + 0.75 * r, y - 0.88 * r], '#2a6a30', Math.max(1, 0.05 * r), { seed: seed + 'v' });
            // ice chips
            for (let i = 0; i < 4; i++) P.area(g, [[x - 1.1 * r + i * 0.2 * r, y + 0.9 * r], [x - 0.95 * r + i * 0.2 * r, y + 0.7 * r], [x - 0.82 * r + i * 0.2 * r, y + 0.95 * r]], '#e9f6fb', { seed: seed + 'i' + i, flat: true, wob: 0.2 });
        } else if (kind === 'cone') {
            P.area(g, [[x - 0.45 * r, y - 0.2 * r], [x + 0.45 * r, y - 0.2 * r], [x, y + 1.05 * r]], '#e0b46a', { seed: seed + 'w', flat: true, wob: 0.3 });
            for (let i = -3; i <= 3; i++) {
                P.rule(g, [x + i * 0.13 * r, y - 0.2 * r], [x + i * 0.13 * r + 0.3 * r, y + 0.55 * r], '#b5823e', Math.max(1, 0.035 * r), { seed: seed + 'x' + i, alpha: 0.8 });
                P.rule(g, [x + i * 0.13 * r, y - 0.2 * r], [x + i * 0.13 * r - 0.3 * r, y + 0.55 * r], '#b5823e', Math.max(1, 0.035 * r), { seed: seed + 'y' + i, alpha: 0.8 });
            }
            P.area(g, [[x - 0.55 * r, y - 0.15 * r], [x - 0.5 * r, y - 0.55 * r], [x - 0.2 * r, y - 0.8 * r], [x + 0.15 * r, y - 0.9 * r], [x + 0.5 * r, y - 0.6 * r], [x + 0.55 * r, y - 0.15 * r]], '#5a3022', { seed: seed + 'c', wob: 0.6, flat: true });
            P.stroke(g, [[x - 0.35 * r, y - 0.5 * r], [x, y - 0.68 * r], [x + 0.3 * r, y - 0.45 * r]], Math.max(1, 0.08 * r), '#8a5034', { seed: seed + 'hl' });
            for (let i = 0; i < 6; i++) P.dab(g, x + (R() - 0.5) * 0.8 * r, y - (0.3 + R() * 0.45) * r, 0.07 * r, 0.04 * r, R() * 3, ['#f2d46a', '#e05050', '#7fc0e0'][i % 3], { seed: seed + 'sp' + i });
        } else if (kind === 'beans') {
            P.area(g, [[x - 0.95 * r, y - 0.32 * r], [x + 0.95 * r, y - 0.32 * r], [x + 0.95 * r, y + 0.32 * r], [x - 0.95 * r, y + 0.32 * r]], '#5c2a2c', { seed: seed + 'bar', wob: 0.4, flat: true });
            P.rule(g, [x - 0.85 * r, y - 0.22 * r], [x + 0.85 * r, y - 0.22 * r], '#8a4a46', Math.max(1, 0.06 * r), { seed: seed + 'hl' });
            P.rule(g, [x + 0.95 * r, y], [x + 1.45 * r, y], '#e8d6b0', Math.max(1.2, 0.14 * r), { seed: seed + 'st' });
            for (let i = 0; i < 9; i++) P.dab(g, x + (R() - 0.5) * 1.7 * r, y + (R() - 0.5) * 0.5 * r, 0.16 * r, 0.11 * r, R() * 3, '#3e1a1c', { seed: seed + 'b' + i });
            for (let i = 0; i < 7; i++) {
                const bx = x - 0.9 * r + i * 0.3 * r, by = y + 0.62 * r + (i % 2) * 0.08 * r;
                P.dab(g, bx, by, 0.2 * r, 0.14 * r, 0.4, '#6b2226', { seed: seed + 'a' + i });
                P.dab(g, bx - 0.03 * r, by - 0.03 * r, 0.06 * r, 0.03 * r, 0.4, '#c77a6e', { seed: seed + 'ah' + i });
            }
        } else if (kind === 'wafer') {
            P.area(g, [[x - 1.0 * r, y - 0.55 * r], [x + 1.0 * r, y - 0.55 * r], [x + 1.0 * r, y + 0.55 * r], [x - 1.0 * r, y + 0.55 * r]], '#d39a52', { seed: seed + 'w', wob: 0.3, flat: true });
            for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) P.area(g, [[x - 0.92 * r + i * 0.38 * r, y - 0.47 * r + j * 0.33 * r], [x - 0.6 * r + i * 0.38 * r, y - 0.47 * r + j * 0.33 * r], [x - 0.6 * r + i * 0.38 * r, y - 0.2 * r + j * 0.33 * r], [x - 0.92 * r + i * 0.38 * r, y - 0.2 * r + j * 0.33 * r]], '#e9b96c', { seed: seed + 'c' + i + j, flat: true, wob: 0.2 });
            P.area(g, [[x - 1.0 * r, y - 0.08 * r], [x + 1.0 * r, y - 0.08 * r], [x + 1.0 * r, y + 0.1 * r], [x - 1.0 * r, y + 0.1 * r]], '#fbf3dc', { seed: seed + 'ice', wob: 0.5, flat: true });
        } else if (kind === 'flake') {
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2, ex = x + Math.cos(a) * r, ey = y + Math.sin(a) * r, lw = Math.max(1, 0.1 * r);
                P.rule(g, [x, y], [ex, ey], '#3d6fae', lw, { seed: seed + 'a' + i, dry: 0 });
                for (const k of [0.45, 0.72]) {
                    const mx = x + Math.cos(a) * r * k, my = y + Math.sin(a) * r * k, l = r * (0.36 - k * 0.25);
                    for (const s of [-1, 1]) P.rule(g, [mx, my], [mx + Math.cos(a + s * 0.9) * l, my + Math.sin(a + s * 0.9) * l], '#3d6fae', lw * 0.8, { seed: seed + 'b' + i + k + s, dry: 0 });
                }
            }
            for (const [dx, dy] of [[-1.6, 0.4], [1.5, -0.3]]) {
                P.area(g, P.oval(x + dx * r * 0.8, y + dy * r + 0.6 * r, 0.42 * r, 0.4 * r, 16), '#fbfbf6', { seed: seed + 'd' + dx, flat: true, wob: 0.4 });
                P.rule(g, [x + dx * r * 0.8 - 0.3 * r, y + dy * r + 0.75 * r], [x + dx * r * 0.8 + 0.3 * r, y + dy * r + 0.75 * r], '#d6d9d2', Math.max(1, 0.05 * r), { seed: seed + 'dd' + dx });
            }
        }
    }
    // a carton's printed front (or side): its maker's design for the line
    function cartonArt(name, side) {
        const L = ICES[name], w = side ? 300 : 480, h = side ? 220 : 240;
        return label('chest/carton/' + name + (side ? '/side' : ''), w, h, (g) => {
            const s = 'ct' + name + (side ? 's' : '');
            P.grade(g, [[0, 0], [w, 0], [w, h], [0, h]], [0, 0], [0, h], [tone(L.body, 0.04), L.body, tone(L.body, -0.05)], { seed: s, flat: false, wob: 0, drift: 0.03 });
            // the band along the top, the maker's mark, the perforation to tear the top off
            P.area(g, [[0, 0], [w, 0], [w, h * 0.17], [0, h * 0.19]], L.band, { seed: s + 'band', flat: true, wob: 0.2 });
            const mk = [w * 0.12, h * 0.095];
            P.area(g, P.oval(mk[0], mk[1], w * 0.085, h * 0.07, 16), '#2f5b9a', { seed: s + 'mk', flat: true, wob: 0.2 });
            say(g, 'ユキヤ', mk[0] - w * 0.06, mk[1] - h * 0.035, h * 0.07, '#fbf8ee', { seed: s + 'mkw', aspect: 0.62, w: 0.17 });
            for (let x = w * 0.24; x < w * 0.98; x += w * 0.03) P.rule(g, [x, h * 0.22], [x + w * 0.015, h * 0.22], tone(L.body, -0.25), 1.4, { seed: s + 'p' + x.toFixed(0), dry: 0, alpha: 0.7 });
            if (!side) {
                const ch = h * 0.2, tw = sayW(L.word, ch);
                say(g, L.word, w * 0.38 - Math.min(tw, w * 0.6) * 0.0, h * 0.3, Math.min(ch, (w * 0.58) / (tw / ch)), L.ink, { seed: s + 'w', edge: L.hi, ew: 0.32, w: 0.16 });
                say(g, L.sub, w * 0.4, h * 0.58, h * 0.085, L.ink, { seed: s + 'sub', w: 0.15 });
                pic(g, L.pic, w * 0.2, h * 0.58, h * 0.25, L, s + 'pic');
                // the price, in a burst
                const bx = w * 0.86, by = h * 0.7, br = h * 0.17, pts = [];
                for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, k = i % 2 ? 0.74 : 1; pts.push([bx + Math.cos(a) * br * k, by + Math.sin(a) * br * k]); }
                P.area(g, pts, L.accent === '#f6efdc' ? '#d8363f' : '#f6d24a', { seed: s + 'burst', flat: true, wob: 0.2 });
                const pw = sayW(L.price, h * 0.07);
                say(g, L.price, bx - pw / 2, by - h * 0.035, h * 0.07, '#b0262e', { seed: s + 'pr', w: 0.2, aspect: 0.8 });
                // the small print and a barcode
                for (let i = 0; i < 3; i++) P.rule(g, [w * 0.4, h * (0.75 + i * 0.05)], [w * (0.66 - 0.06 * i), h * (0.75 + i * 0.05)], L.ink, 1.6, { seed: s + 'fp' + i, dry: 0.3, alpha: 0.7 });
                P.area(g, [[w * 0.05, h * 0.83], [w * 0.2, h * 0.83], [w * 0.2, h * 0.96], [w * 0.05, h * 0.96]], '#f8f6ee', { seed: s + 'bc', flat: true, wob: 0.1 });
                for (let i = 0; i < 16; i++) P.rule(g, [w * (0.06 + i * 0.0085), h * 0.845], [w * (0.06 + i * 0.0085), h * 0.935], '#2a2a30', i % 3 ? 1 : 2, { seed: s + 'bl' + i, dry: 0 });
            } else {
                say(g, L.word, w * 0.08, h * 0.32, h * 0.13, L.ink, { seed: s + 'w', edge: L.hi, ew: 0.3, w: 0.16 });
                pic(g, L.pic, w * 0.72, h * 0.72, h * 0.18, L, s + 'pic');
                for (let i = 0; i < 4; i++) P.rule(g, [w * 0.08, h * (0.62 + i * 0.07)], [w * (0.5 - 0.05 * i), h * (0.62 + i * 0.07)], L.ink, 1.4, { seed: s + 'fp' + i, dry: 0.3, alpha: 0.65 });
            }
            // handled cardboard: scuffed corners, a crease, frost on its top edge
            P.rule(g, [w * 0.62, 0], [w * 0.6, h], tone(L.body, -0.12), 2, { seed: s + 'cr', dry: 0.5, alpha: 0.35 });
            P.veil(g, [[0, 0], [w, 0], [w, h], [0, h]], [0, 0], [0, h], '#203040', 0, 0.22);
        });
    }
    // one unit's own wrapper or lid: a lolly's crimped end, a cup's lid, a cone's cap, a pack's face
    function unitArt(name, part) {
        const L = ICES[name];
        if (part === 'end') return label('chest/end/' + name, 120, 60, (g, w, h) => {
            P.area(g, [[0, 0], [w, 0], [w, h], [0, h]], L.body, { seed: 'en' + name, flat: true, wob: 0 });
            P.area(g, [[0, h * 0.38], [w, h * 0.38], [w, h * 0.62], [0, h * 0.62]], L.band, { seed: 'enb' + name, flat: true, wob: 0.2 });
            for (let x = 4; x < w; x += 9) P.rule(g, [x, 2], [x, h - 2], tone(L.body, -0.2), 2, { seed: 'cr' + name + x, dry: 0, alpha: 0.55 });
            P.rule(g, [0, 3], [w, 3], '#ffffff', 2.5, { seed: 'enh' + name, dry: 0.3, alpha: 0.6 });
            P.veil(g, [[0, 0], [w, 0], [w, h], [0, h]], [0, 0], [0, h], '#1c2c3a', 0, 0.35);
        });
        if (part === 'lid') return label('chest/lid/' + name, 200, 200, (g, w, h) => {
            P.area(g, P.oval(w / 2, h / 2, w * 0.49, h * 0.49, 28), L.band, { seed: 'ld' + name, flat: true, wob: 0.1 });
            P.area(g, P.oval(w / 2, h / 2, w * 0.43, h * 0.43, 28), L.body, { seed: 'ldb' + name, flat: true, wob: 0.1 });
            pic(g, L.pic, w * 0.5, h * 0.42, w * 0.2, L, 'ldp' + name);
            say(g, L.word.split(' ')[0], w * 0.5 - sayW(L.word.split(' ')[0], w * 0.1) / 2, h * 0.7, w * 0.1, L.ink, { seed: 'ldw' + name, edge: L.hi, ew: 0.3 });
            P.area(g, P.oval(w * 0.3, h * 0.25, w * 0.12, h * 0.05, 10), '#ffffff', { seed: 'ldh' + name, flat: true, alpha: 0.45, wob: 0.2 });
        });
        return label('chest/face/' + name, 320, 120, (g, w, h) => {
            P.area(g, [[0, 0], [w, 0], [w, h], [0, h]], L.body, { seed: 'pf' + name, flat: true, wob: 0 });
            P.area(g, [[0, h * 0.74], [w, h * 0.74], [w, h], [0, h]], L.band, { seed: 'pfb' + name, flat: true, wob: 0.1 });
            say(g, L.word, w * 0.3, h * 0.2, h * 0.32, L.ink, { seed: 'pfw' + name, edge: L.hi, ew: 0.3 });
            pic(g, L.pic, w * 0.14, h * 0.42, h * 0.3, L, 'pfp' + name);
            P.veil(g, [[0, 0], [w, 0], [w, h], [0, h]], [0, 0], [0, h], '#1c2c3a', 0, 0.25);
        });
    }
    // a label laid on a flat face in the world: o3 its top-left, u3 along its top, v3 down it (m)
    function lay(g, c, src, o3, u3, v3, n = 6) {
        const W3 = (u, v) => [o3[0] + u3[0] * u + v3[0] * v, o3[1] + u3[1] * u + v3[1] * v, o3[2] + u3[2] * u + v3[2] * v];
        const at = (u, v) => c.pt(W3(u, v)), dep = (u, v) => c.depth(W3(u, v));
        const ds = [dep(0, 0), dep(1, 0), dep(1, 1), dep(0, 1)], dmax = Math.max(...ds);
        if (dmax < 0.12) return;
        // (seen from its back the label would read mirrored: then run it the other way along u;
        // judged on a small patch at its deepest corner, which is in front of the eye)
        const [cu, cv] = [[0.1, 0.1], [0.9, 0.1], [0.9, 0.9], [0.1, 0.9]][ds.indexOf(dmax)], p0 = at(cu, cv), pu = at(cu + 0.05, cv), pv = at(cu, cv + 0.05);
        if ((pu[0] - p0[0]) * (pv[1] - p0[1]) - (pu[1] - p0[1]) * (pv[0] - p0[0]) < 0) return lay(g, c, src, W3(1, 0), [-u3[0], -u3[1], -u3[2]], v3, n);
        const sw = src.width, sh = src.height;
        // a label wholly in front: one map; one that runs past the eye (a carton by the lens): only
        // its cells in front, each with its own piece of the art (the carton's paint shows under the rest)
        const m = Math.min(...ds) >= 0.12 ? 1 : 8;
        for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) {
            const u0 = i / m, u1 = (i + 1) / m, v0 = j / m, v1 = (j + 1) / m;
            if (m > 1 && Math.min(dep(u0, v0), dep(u1, v0), dep(u1, v1), dep(u0, v1)) < 0.1) continue;
            const q = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
            const bl = (u, v) => [(q[0][0] * (1 - u) + q[1][0] * u) * (1 - v) + (q[3][0] * (1 - u) + q[2][0] * u) * v, (q[0][1] * (1 - u) + q[1][1] * u) * (1 - v) + (q[3][1] * (1 - u) + q[2][1] * u) * v];
            Motion.quad(g, src, q, m > 1 ? Math.max(2, Math.ceil(n / 2)) : n, { x: u0 * sw, y: v0 * sh, w: (u1 - u0) * sw, h: (v1 - v0) * sh }, { bend: (u, v) => { const p = at(u0 + (u1 - u0) * u, v0 + (v1 - v0) * v), b = bl(u, v); return [p[0] - b[0], p[1] - b[1]]; } });
        }
    }
    // a world box's faces that look at the eye, each in the chest's light: faces(face) → colour
    function box3(g, c, x0, x1, y0, y1, z0, z1, col, seed, o = {}) {
        const T = tools(g, c), E = c.eye, out = {};
        const fq = {
            top: [[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]],
            xp: [[x1, y1, z0], [x1, y1, z1], [x1, y0, z1], [x1, y0, z0]],
            zn: [[x1, y1, z0], [x0, y1, z0], [x0, y0, z0], [x1, y0, z0]],
            zp: [[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]],
        };
        const vis = { top: E[1] > y1, xp: E[0] > x1, zn: E[2] < z0, zp: E[2] > z1 };
        for (const k of ['zn', 'zp', 'xp', 'top']) {
            if (!vis[k] || (o.skip && o.skip.includes(k))) continue;
            const face = k === 'top' ? 'top' : k === 'xp' ? 'front' : 'side', cc = typeof col === 'function' ? col(k) : col;
            T.Q(fq[k], ice(cc, (y0 + y1) / 2, face), { seed: seed + k, flat: true, wob: o.wob ?? 0.25 });
            // (a stacked unit's edges, so the stack reads as so many wrapped pieces)
            if (o.edge) { const f = fq[k]; for (let i = 0; i < 4; i++) T.L3(f[i], f[(i + 1) % 4], ice(tone(cc, -0.4), (y0 + y1) / 2, face), 0.0012, { seed: seed + k + 'e' + i, max: 2.2, min: 0.5, alpha: 0.55 }); }
            out[k] = fq[k];
        }
        return out;
    }
    // the rime on one of the liner's walls: a crust under the rim with a crystalline lower edge,
    // thicker in the corners. along(s) → the wall's top edge at s (0…1), n its normal, down 'y'
    function rime(g, c, a, b, n, seed, o = {}) {
        const T = tools(g, c), R = P.rng(seed), N = 46, top = CHEST.top - 0.004, pts = [], low = [];
        const th = (s) => (o.th ?? 0.05) * (0.55 + 0.45 * P.n1(P.seedOf(seed), s * 7) + 0.9 * Math.max(0, 1 - s * 6) ** 2 + 0.9 * Math.max(0, s * 6 - 5) ** 2);
        for (let i = 0; i <= N; i++) {
            const s = i / N, x = a[0] + (b[0] - a[0]) * s, z = a[2] + (b[2] - a[2]) * s, d = th(s) * (0.75 + 0.5 * R());
            pts.push([x + n[0] * 0.006, top, z + n[2] * 0.006]);
            low.push([x + n[0] * 0.012, top - d, z + n[2] * 0.012]);
        }
        const crust = pts.concat(low.slice().reverse());
        // its shade on the liner just under it, the crust, its lit top, the crystals' edge
        const sh = low.map((p) => [p[0] - n[0] * 0.006, p[1] - 0.018, p[2] - n[2] * 0.006]);
        T.Q(low.concat(sh.slice().reverse()), ice(IC.linerDeep, top - 0.05), { seed: seed + 'sh', flat: true, wob: 0.4, alpha: 0.12 });
        T.Q(crust, mix(ice(IC.frostMid, top), '#ffffff', 0.5), { seed: seed + 'cr', wob: 0.8, flat: true });
        // its underside: a thin bluish edge where the crystals hang
        T.Q(low.concat(low.map((p) => [p[0] - n[0] * 0.002, p[1] + 0.006, p[2] - n[2] * 0.002]).reverse()), mix(ice(IC.frostShade, top - 0.04), '#ffffff', 0.25), { seed: seed + 'ed', wob: 0.6, flat: true, alpha: 0.7 });
        const mid = pts.map((p, i) => [p[0] + n[0] * 0.004, (p[1] + low[i][1]) / 2 + 0.006, p[2] + n[2] * 0.004]);
        T.Q(pts.concat(mid.slice().reverse()), mix(ice(IC.frost, top), '#ffffff', 0.5), { seed: seed + 'hi', wob: 0.9, flat: true });
        for (let i = 0; i < N; i += 1) {
            if (R() < 0.35) continue;
            const p = low[i], l = 0.006 + R() * 0.02, q = [p[0] + n[0] * 0.003, p[1] - l, p[2] + n[2] * 0.003], s = c.seg(p, q);
            if (s) P.rule(g, s[0], s[1], ice(R() < 0.6 ? IC.frost : IC.frostShade, p[1]), Math.max(0.8, 0.004 * c.scaleAt(p)), { seed: seed + 'ic' + i, dry: 0.2, taper: true });
        }
        for (let i = 0; i < 26; i++) {
            const s = R(), p = [a[0] + (b[0] - a[0]) * s + n[0] * 0.014, top - R() * th(s), a[2] + (b[2] - a[2]) * s + n[2] * 0.014], m = c.P({ x: p[0], y: p[1], z: p[2] });
            if (m.depth > 0.12) P.dab(g, m.x, m.y, 0.006 * m.s, 0.004 * m.s, R() * 3, R() < 0.5 ? '#ffffff' : IC.frostShade, { seed: seed + 'sp' + i, alpha: 0.8 });
        }
    }
    // the chest's inside, behind the cast: the liner's walls with their rime, the wire dividers,
    // the price cards, the thermometer and the cartons on her side
    function chestInside(g, c, o = {}) {
        const T = tools(g, c), { x0, x1, z0, z1 } = CIN, top = CHEST.top, fl = CHEST.well;
        const wall = (pts, face, seed) => {
            const q = c.poly(pts);
            if (q.length > 2) P.grade(g, q, c.pt([(pts[0][0] + pts[1][0]) / 2, top, (pts[0][2] + pts[1][2]) / 2]), c.pt([(pts[0][0] + pts[1][0]) / 2, 0.5, (pts[0][2] + pts[1][2]) / 2]), [ice(IC.liner, top, face), ice(mix(IC.liner, IC.linerDeep, 0.3), 0.72, face), ice(mix(IC.liner, IC.linerDeep, 0.65), 0.6, face)], { seed, dir: 0, drift: 0.015, streak: 0.25, wob: 0.08 });
        };
        wall([[x0, top, z1], [x0, top, z0], [x0, fl, z0], [x0, fl, z1]], 'front', 'ch/w/her');
        wall([[x0, top, z0], [x1, top, z0], [x1, fl, z0], [x0, fl, z0]], 'side', 'ch/w/end');
        wall([[x1, top, z0], [x1, top, z1], [x1, fl, z1], [x1, fl, z0]], 'side', 'ch/w/mine');
        // the liner's texture: two ribs stamped along every wall, the red load line printed under
        // the rim with its word, a bloom of frost under the crust and the meltwater that froze down
        // the end wall (as the inside of a shop's ice-cream case is, a few years old)
        for (const [a, b, n, face, id] of [[[x0, 0, z1], [x0, 0, z0], [1, 0, 0], 'front', 'her'], [[x0, 0, z0], [x1, 0, z0], [0, 0, 1], 'side', 'end'], [[x1, 0, z0], [x1, 0, z1], [-1, 0, 0], 'side', 'mine']]) {
            const on = (p, y, d = 0.001) => [p[0] + n[0] * d, y, p[2] + n[2] * d], len = Math.hypot(b[0] - a[0], b[2] - a[2]), du = [(b[0] - a[0]) / len, 0, (b[2] - a[2]) / len];
            for (const y of [0.7, 0.625]) {
                T.L3(on(a, y + 0.004), on(b, y + 0.004), ice('#ffffff', y, face), 0.003, { seed: 'ch/rib+' + id + y, max: 4, alpha: 0.7 });
                T.L3(on(a, y - 0.002), on(b, y - 0.002), ice(IC.linerDeep, y, face), 0.004, { seed: 'ch/rib-' + id + y, max: 5, alpha: 0.55 });
            }
            T.L3(on(a, 0.776, 0.0015), on(b, 0.776, 0.0015), ice('#cf3f46', 0.776, face), 0.005, { seed: 'ch/load' + id, max: 6, alpha: 0.85 });
            // the word reads left to right to whoever faces the wall (the label's own flip does it)
            for (let s = 0.07; s < len - 0.1; s += 0.36) {
                const p = on([a[0] + du[0] * s, 0, a[2] + du[2] * s], 0.795, 0.0015);
                const art = label('chest/load', 220, 40, (gg, w, h) => say(gg, 'ロード ライン', 0, h * 0.08, h * 0.84, '#cf3f46', { seed: 'loadw', w: 0.2 }));
                lay(g, c, art, p, [du[0] * 0.075, 0, du[2] * 0.075], [0, -0.0135, 0], 3);
            }
            const R = P.rng('ch/bloom' + id);
            for (let k = 0; k < 7; k++) {
                const s = R() * len, y = top - 0.05 - R() * 0.06, r = 0.012 + R() * 0.03, cx = a[0] + du[0] * s, cz = a[2] + du[2] * s, pts = [];
                for (let i = 0; i < 9; i++) { const t = (i / 9) * Math.PI * 2, rr = r * (0.7 + 0.5 * R()); pts.push(on([cx + du[0] * Math.cos(t) * rr * 1.6, 0, cz + du[2] * Math.cos(t) * rr * 1.6], y + Math.sin(t) * rr * 0.7, 0.002)); }
                T.Q(pts, mix(ice(IC.frost, y, face), '#ffffff', 0.7), { seed: 'ch/bl' + id + k, wob: 0.6, flat: true, alpha: 0.4 });
            }
            if (id === 'end') for (let k = 0; k < 9; k++) {
                const s = 0.03 + R() * (len - 0.06), y1 = top - 0.04 - R() * 0.03, y0 = y1 - 0.06 - R() * 0.12, px = a[0] + du[0] * s, pz = a[2] + du[2] * s;
                T.L3(on([px, 0, pz], y1, 0.002), on([px + du[0] * 0.004, 0, pz + du[2] * 0.004], y0, 0.002), mix(ice(IC.frost, y0, face), '#ffffff', 0.5), 0.003 + R() * 0.003, { seed: 'ch/drip' + k, max: 6, alpha: 0.6 });
            }
        }
        // the corner where her wall meets the end: a shade down it
        T.L3([x0 + 0.002, top, z0 + 0.002], [x0 + 0.002, 0.55, z0 + 0.002], ice(IC.linerDeep, 0.7), 0.01, { seed: 'ch/corner', alpha: 0.6, max: 6 });
        rime(g, c, [x0, top, z1], [x0, top, z0], [1, 0, 0], 'ch/rime/her', { th: 0.048 });
        rime(g, c, [x0, top, z0], [x1, top, z0], [0, 0, 1], 'ch/rime/end', { th: 0.056 });
        rime(g, c, [x1, top, z0], [x1, top, z1], [-1, 0, 0], 'ch/rime/mine', { th: 0.04 });
        // the rim's inner lip: a rolled stainless edge over the liner
        for (const [a, b, n] of [[[x0, top, z1], [x0, top, z0], [1, 0, 0]], [[x0, top, z0], [x1, top, z0], [0, 0, 1]], [[x1, top, z0], [x1, top, z1], [-1, 0, 0]]]) {
            T.L3([a[0] + n[0] * 0.001, top, a[2] + n[2] * 0.001], [b[0] + n[0] * 0.001, top, b[2] + n[2] * 0.001], ice(IC.rimShade, top, 'under'), 0.006, { seed: 'ch/lip' + a[0] + a[2], n: 6, max: 7 });
            T.L3([a[0] + n[0] * 0.002, top - 0.006, a[2] + n[2] * 0.002], [b[0] + n[0] * 0.002, top - 0.006, b[2] + n[2] * 0.002], ice('#f8fbf8', top), 0.003, { seed: 'ch/lipl' + a[0] + a[2], n: 6, max: 4, alpha: 0.85 });
        }
        // a dial thermometer hooked over the end wall's lip, near her corner
        {
            const tx = x0 + 0.16, ty = top - 0.075, tz = z0 + 0.012, m = c.P({ x: tx, y: ty, z: tz });
            if (m.depth > 0.15) {
                const ring = T.ring([tx, ty, tz], [0.028, 0, 0], [0, 0.028, 0], 22), face = T.ring([tx, ty, tz + 0.002], [0.023, 0, 0], [0, 0.023, 0], 22);
                T.L3([tx, ty + 0.028, tz], [tx, top + 0.006, tz - 0.01], ice(IC.aluShade, top), 0.004, { seed: 'ch/th/hook', max: 5 });
                T.Q(ring, ice('#d24a3c', ty), { seed: 'ch/th/r', flat: true, wob: 0.15 });
                T.Q(face, ice('#f6f4ea', ty), { seed: 'ch/th/f', flat: true, wob: 0.1 });
                for (let k = 0; k < 9; k++) {
                    const a = Math.PI * (1.2 - k * 0.175), p = [tx + Math.cos(a) * 0.019, ty + Math.sin(a) * 0.019, tz + 0.003], q = [tx + Math.cos(a) * 0.015, ty + Math.sin(a) * 0.015, tz + 0.003];
                    T.L3(p, q, '#2c2c34', 0.0012, { seed: 'ch/th/t' + k, max: 3, min: 0.6 });
                }
                T.text3('-20', [tx - 0.011, ty - 0.004, tz + 0.003], [0.007, 0, 0], [0, -0.009, 0], '#2c2c34', { seed: 'ch/th/n', gap: 0.05 });
                T.L3([tx, ty, tz + 0.004], [tx + Math.cos(-0.5) * 0.017, ty + Math.sin(-0.5) * 0.017, tz + 0.004], '#c23a30', 0.0016, { seed: 'ch/th/needle', max: 3 });
            }
        }
        // the cartons on her side, then the wire dividers and their price cards
        for (let ci = 0; ci < 4; ci++) carton(g, c, 0, ci, { taken: o.taken && ci === 0 });
        dividers(g, c, 0);
    }
    // the cartons nearer the eye than her hand ever goes (the middle and the eye's bands)
    function chestNear(g, c) {
        for (let b = 1; b < 3; b++) {
            for (let ci = 3; ci >= 0; ci--) carton(g, c, b, ci, {});
            dividers(g, c, b);
        }
    }
    // the wire between compartments of band b, and the price cards clipped to it
    function dividers(g, c, b) {
        const T = tools(g, c), [xa, xb] = BANDS[b], yt = CARTON[b][1] + 0.05;
        for (let k = 1; k < COMPS.length - 1; k++) {
            const z = COMPS[k];
            T.L3([xa, yt, z], [xb, yt, z], ice(IC.wire, yt, 'top'), 0.004, { seed: 'ch/dv' + b + k, max: 6 });
            for (let x = xa + 0.03; x < xb; x += 0.05) T.L3([x, yt, z], [x, CARTON[b][0], z], ice(IC.wireShade, yt - 0.05), 0.0025, { seed: 'ch/dvv' + b + k + x.toFixed(2), max: 4, alpha: 0.85 });
            // a card on the wire: the line's price, or «new»
            const name = STOCKED[b][k - 1], L = ICES[name], cx = xb - 0.06, cw = 0.07, chh = 0.045, z0 = z - 0.002;
            const art = label('chest/pop/' + name + b, 140, 90, (gg, w, h) => {
                P.area(gg, [[0, 0], [w, 0], [w, h], [0, h]], '#fbf8ec', { seed: 'pop' + name, flat: true, wob: 0 });
                P.area(gg, [[0, 0], [w, 0], [w, h * 0.32], [0, h * 0.32]], b === 0 && k === 1 ? '#d8363f' : L.body, { seed: 'popb' + name, flat: true, wob: 0.1 });
                const top = b === 0 && k === 1 ? '新発売' : L.word.split(' ')[0];
                say(gg, top, w * 0.08, h * 0.05, h * 0.22, '#fbf8ec', { seed: 'popt' + name + b, w: 0.18 });
                say(gg, L.price, w * 0.1, h * 0.45, h * 0.36, '#c0262e', { seed: 'popp' + name + b, w: 0.2, aspect: 0.82 });
            });
            lay(g, c, art, [cx - cw / 2, yt + 0.012, z0], [cw, 0, 0], [0, -chh, 0], 4);
            const clip = c.P({ x: cx, y: yt + 0.014, z: z0 });
            if (clip.depth > 0.12) P.dab(g, clip.x, clip.y, 0.012 * clip.s, 0.006 * clip.s, 0, ice('#3c8a5a', yt), { seed: 'ch/clip' + b + k });
        }
    }
    // one display carton, band b compartment ci, and the line it holds
    function carton(g, c, b, ci, o = {}) {
        const name = STOCKED[b][ci], L = ICES[name], [bx0, bx1] = BANDS[b], xa = bx0 + 0.006, xb = bx1 - 0.008, za = COMPS[ci] + 0.008, zb = COMPS[ci + 1] - 0.008, [y0, y1] = CARTON[b];
        const T = tools(g, c), E = c.eye, R = P.rng('ch/ct' + b + ci), th = 0.004;
        if (c.depth([(xa + xb) / 2, y1, (za + zb) / 2]) < 0.12 && c.depth([xa, y1, za]) < 0.12) return;
        // its far wall's inside, seen over its front, and the stock in it
        T.Q([[xa + th, y1, za], [xa + th, y1, zb], [xa + th, y0 + 0.05, zb], [xa + th, y0 + 0.05, za]], ice(tone(L.body, -0.18), y1 - 0.06, 'side'), { seed: 'ch/ctin' + b + ci, flat: true, wob: 0.2 });
        const fill = units(b, ci);
        for (const u of fill) if (!(o.taken && u.taken)) unit(g, c, name, u);
        if (o.taken) for (const u of fill) if (u.taken) {
            // where it lay: the shadowed hollow, the one below showing its top
            const m = c.P({ x: u.x, y: u.y1, z: u.z });
            if (m.depth > 0.12) P.dab(g, m.x, m.y, u.w * m.s * 0.9, 0.012 * m.s, 0, ice('#2a3a48', u.y1 - 0.1), { seed: 'ch/gap' + u.k, alpha: 0.5 });
        }
        // the carton: its sides (printed), its front (printed), its rim
        const front = [[xb, y1, za], [xb, y1, zb], [xb, y0, zb], [xb, y0, za]];
        if (E[2] < za) lay(g, c, cartonArt(name, true), [xa, y1, za], [xb - xa, 0, 0], [0, y0 - y1, 0], 5);
        if (E[2] > zb) lay(g, c, cartonArt(name, true), [xb, y1, zb], [xa - xb, 0, 0], [0, y0 - y1, 0], 5);
        if (E[0] > xb) {
            T.Q(front, ice(L.body, (y0 + y1) / 2), { seed: 'ch/ctf' + b + ci, flat: true, wob: 0.1 });
            lay(g, c, cartonArt(name, false), [xb + 0.001, y1, zb], [0, 0, za - zb], [0, y0 - y1, 0], 8);
            // its torn-off top's ragged edge and the frost along it
            const tear = [];
            for (let i = 0; i <= 10; i++) tear.push([xb + 0.002, y1 - 0.004 - (i % 2) * 0.004 * R(), zb + ((za - zb) * i) / 10]);
            T.Q(tear.concat([[xb + 0.002, y1 + 0.001, za], [xb + 0.002, y1 + 0.001, zb]]), ice('#efe6d0', y1, 'top'), { seed: 'ch/tear' + b + ci, flat: true, wob: 0.2 });
            for (let i = 0; i < 9; i++) {
                const z = za + R() * (zb - za), m = c.P({ x: xb + 0.003, y: y1 - R() * 0.01, z });
                if (m.depth > 0.12) P.dab(g, m.x, m.y, (0.004 + R() * 0.006) * m.s, 0.003 * m.s, 0, '#f6fbfb', { seed: 'ch/fr' + b + ci + i, alpha: 0.75 });
            }
        }
        T.L3([xb, y1, za], [xb, y1, zb], ice('#f6f0e0', y1, 'top'), 0.003, { seed: 'ch/ctl' + b + ci, max: 5 });
    }
    // the units a carton holds, laid out: lollies in layers with their ends to +x, cups and cones
    // standing in rows, packs and flat bars laid in a pile; a few out of true, as a shop's are
    const UNITS = {};
    function units(b, ci) {
        const key = b + '/' + ci;
        if (UNITS[key]) return UNITS[key];
        const name = STOCKED[b][ci], L = ICES[name], [bx0, bx1] = BANDS[b], xa = bx0 + 0.012, xb = bx1 - 0.014, za = COMPS[ci] + 0.014, zb = COMPS[ci + 1] - 0.014, [y0, y1] = CARTON[b];
        const R = P.rng('ch/u' + key), out = [];
        if (L.kind === 'bar' || L.kind === 'flat') {
            const w = L.kind === 'bar' ? 0.044 : 0.066, h = L.kind === 'bar' ? 0.019 : 0.024, n = Math.floor((zb - za) / (w + 0.004)), layers = Math.round((y1 + 0.045 - y0) / h);
            for (let ly = 0; ly < layers; ly++) for (let i = 0; i < n; i++) {
                const z = za + (i + 0.5) * ((zb - za) / n) + (R() - 0.5) * 0.006, yb = y0 + ly * h, topLayer = ly === layers - 1;
                if (topLayer && R() < 0.12) continue;   // one gone already
                out.push({ kind: L.kind, x0: xa + (R() * 0.012), x1: xb - (R() * 0.01), z, w: w * (0.94 + 0.06 * R()), y0: yb, y1: yb + h * (0.92 + 0.08 * R()), k: ly * 10 + i, taken: b === 0 && ci === 0 && topLayer && TAKEN.includes(i), tilt: (R() - 0.5) * 0.004 });
            }
        } else if (L.kind === 'cup' || L.kind === 'cone') {
            const r = L.kind === 'cup' ? 0.038 : 0.033, nz = Math.floor((zb - za) / (2 * r + 0.004)), nx = Math.floor((xb - xa) / (2 * r + 0.004)), h = L.kind === 'cup' ? 0.06 : 0.07;
            const tiers = L.kind === 'cup' ? 2 : 1;
            for (let tr = 0; tr < tiers; tr++) for (let ix = 0; ix < nx; ix++) for (let iz = 0; iz < nz; iz++) {
                if (tr === tiers - 1 && R() < 0.15) continue;
                const yb = y1 - 0.075 + tr * h + (L.kind === 'cone' ? 0.02 : 0);
                out.push({ kind: L.kind, x: xa + r + ix * (2 * r + 0.004) + (R() - 0.5) * 0.006, z: za + r + iz * (2 * r + 0.004) + (R() - 0.5) * 0.006, r, y0: yb, y1: yb + h, k: tr * 100 + ix * 10 + iz, tilt: (R() - 0.5) * 0.01 });
            }
        } else {
            const d = 0.16, w = Math.min(0.12, zb - za - 0.01), h = 0.045, layers = Math.round((y1 + 0.04 - y0) / h);
            for (let ly = 0; ly < layers; ly++) out.push({ kind: 'pack', x0: xa + 0.004 + R() * 0.008, x1: Math.min(xb, xa + d), z: (za + zb) / 2 + (R() - 0.5) * 0.02, w, y0: y0 + ly * h, y1: y0 + (ly + 1) * h - 0.002, k: ly });
        }
        // far first: by x (her wall first), then down to up
        out.sort((p, q) => ((p.x ?? p.x0) - (q.x ?? q.x0)) || (p.y0 - q.y0));
        return (UNITS[key] = out);
    }
    function unit(g, c, name, u) {
        const L = ICES[name], T = tools(g, c);
        if (u.kind === 'bar' || u.kind === 'flat') {
            const z0 = u.z - u.w / 2, z1 = u.z + u.w / 2, f = box3(g, c, u.x0, u.x1, u.y0, u.y1 + u.tilt, z0, z1, (k) => (k === 'top' ? L.body : tone(L.body, -0.05)), 'ch/b' + name + u.k, { wob: 0.15, edge: true });
            if (f.xp) lay(g, c, unitArt(name, 'end'), [u.x1 + 0.0005, u.y1 + u.tilt, z1], [0, 0, z0 - z1], [0, u.y0 - u.y1 - u.tilt, 0], 3);
            if (f.top && c.scaleAt([u.x1, u.y1, u.z]) > 900) {
                T.L3([u.x0 + 0.02, u.y1 + 0.0005, u.z], [u.x1 - 0.015, u.y1 + 0.0005, u.z], ice(L.band, u.y1, 'top'), u.w * 0.3, { seed: 'ch/bs' + name + u.k, max: 30, alpha: 0.9 });
                const m = c.P({ x: u.x1 - 0.04, y: u.y1, z: u.z });
                if (m.depth > 0.12) P.dab(g, m.x, m.y, 0.018 * m.s, 0.006 * m.s, 0, ice('#ffffff', u.y1, 'top'), { seed: 'ch/bh' + name + u.k, alpha: 0.7 });
            }
        } else if (u.kind === 'cup' || u.kind === 'cone') {
            const E = c.eye, n = 26, ring = (y, r) => T.ring([u.x, y, u.z], [r, 0, 0], [0, 0, r], n);
            // the half of a ring that faces the eye, in order round the ring (one unbroken run)
            const front = (pts) => {
                const n = pts.length, ok = pts.map((p) => (p[0] - u.x) * (E[0] - u.x) + (p[2] - u.z) * (E[2] - u.z) > -1e-4), s0 = ok.findIndex((v, i) => v && !ok[(i - 1 + n) % n]);
                if (s0 < 0) return ok[0] ? pts.slice() : [];
                const out = [];
                for (let i = 0; i < n && ok[(s0 + i) % n]; i++) out.push(pts[(s0 + i) % n]);
                return out;
            };
            const sideBand = (ya, yb, ra, rb, col, seed) => {
                const A = front(ring(ya, ra)), B = front(ring(yb, rb)).reverse();
                if (A.length < 2) return;
                T.Q(A.concat(B), col, { seed, flat: true, wob: 0.1 });
            };
            const rTop = u.r, rBot = u.r * (u.kind === 'cup' ? 0.8 : 0.35), yb = u.kind === 'cone' ? u.y0 - 0.06 : u.y0;
            sideBand(u.y1 - 0.004, yb, rTop, rBot, ice(L.body, u.y0), 'ch/cs' + name + u.k);
            // (a cup's printed side: the line's colour, a pale band round its top with the word on it)
            if (u.kind === 'cup') sideBand(u.y1 - 0.004, u.y1 - 0.022, rTop, rTop * 0.95, ice(L.band, u.y1 - 0.01), 'ch/cb' + name + u.k);
            // and its picture, printed on the side that faces us (only where a cup is big enough to show it)
            if (u.kind === 'cup' && c.scaleAt([u.x, u.y0, u.z]) > 900) {
                const dx = E[0] - u.x, dz = E[2] - u.z, l = Math.hypot(dx, dz) || 1, rm = (rTop + rBot) / 2 + 0.001, m = c.P({ x: u.x + (dx / l) * rm, y: (u.y0 + u.y1 - 0.022) / 2, z: u.z + (dz / l) * rm });
                if (m.depth > 0.12) pic(g, L.pic, m.x, m.y, 0.011 * m.s, L, 'ch/cp' + name + u.k);
            }
            if (u.kind === 'cone') sideBand(u.y1 - 0.034, u.y1 - 0.04, rTop * 0.93, rTop * 0.9, ice(L.hi, u.y1 - 0.04), 'ch/cg' + name + u.k);
            // its two edges as the eye sees them, so a row of cups reads as cups and not as a band
            {
                const dx = E[0] - u.x, dz = E[2] - u.z, l = Math.hypot(dx, dz) || 1, px = -dz / l, pz = dx / l;
                for (const s of [-1, 1]) T.L3([u.x + px * s * rTop, u.y1 - 0.003, u.z + pz * s * rTop], [u.x + px * s * rBot, yb, u.z + pz * s * rBot], ice(tone(u.kind === 'cone' ? L.body : L.band, -0.35), u.y0, 'side'), 0.0022, { seed: 'ch/ce' + name + u.k + s, max: 4, alpha: 0.85 });
                const lip = front(ring(u.y1 - 0.003, rTop * 1.01));
                for (let i = 1; i < lip.length; i++) T.L3(lip[i - 1], lip[i], ice(tone(L.band, -0.25), u.y1, 'side'), 0.0016, { seed: 'ch/cli' + name + u.k + i, max: 3, alpha: 0.7 });
            }
            if (E[1] > u.y1) {
                const rim = ring(u.y1 + u.tilt, rTop * 1.03);
                T.Q(rim, ice(L.band, u.y1, 'top'), { seed: 'ch/cr' + name + u.k, flat: true, wob: 0.1 });
                if (c.scaleAt([u.x, u.y1, u.z]) > 700) lay(g, c, unitArt(name, 'lid'), [u.x - rTop * 0.92, u.y1 + u.tilt + 0.0008, u.z - rTop * 0.92], [0, 0, rTop * 1.84], [rTop * 1.84, 0, 0], 4);
                else T.Q(ring(u.y1 + u.tilt + 0.0005, rTop * 0.85), ice(L.body, u.y1, 'top'), { seed: 'ch/cl' + name + u.k, flat: true, wob: 0.1 });
                // the frost on the lid's edge
                const fz = front(rim);
                if (fz.length > 3) T.L3(fz[0], fz[fz.length - 1], '#f4fafa', 0.002, { seed: 'ch/cf' + name + u.k, alpha: 0.5, max: 3 });
            }
        } else {
            const z0 = u.z - u.w / 2, z1 = u.z + u.w / 2, f = box3(g, c, u.x0, u.x1, u.y0, u.y1, z0, z1, (k) => (k === 'top' ? L.body : tone(L.body, -0.04)), 'ch/p' + name + u.k, { wob: 0.12, edge: true });
            if (f.xp) lay(g, c, unitArt(name, 'face'), [u.x1 + 0.0005, u.y1, z1], [0, 0, z0 - z1], [0, u.y0 - u.y1, 0], 4);
            if (f.top) T.L3([u.x0 + 0.01, u.y1 + 0.0005, z0 + 0.01], [u.x1 - 0.01, u.y1 + 0.0005, z0 + 0.01], ice(L.band, u.y1, 'top'), 0.012, { seed: 'ch/pt' + name + u.k, max: 10, alpha: 0.8 });
        }
    }

    // ------------------------------------------------------------------ the lid, live
    // The two panes: glass that holds a little of the store's light, misted and rimed along its
    // frame on the inside, an aluminium frame with a pull bar at the pane's outer end, and on A
    // the sticker that asks for the lid to be closed (its back to us, the print showing through).
    function panes(g, c, lid) {
        const T = tools(g, c), { x0, x1, z0, z1, pane, slide, trackA, trackB } = CHEST, xa = x0 + 0.012, xb = x1 - 0.012;
        const one = (za, zb, y, id, pull) => {
            const q = c.poly([[xa, y, za], [xb, y, za], [xb, y, zb], [xa, y, zb]]);
            if (q.length < 3) return;
            // the glass: a cold sheen, the tubes' long reflections in it
            P.path(g, q);
            g.fillStyle = 'rgba(206,228,236,0.16)';
            g.fill();
            g.save();
            P.path(g, q);
            g.clip();
            for (const [u, w, a] of [[0.3, 0.05, 0.16], [0.42, 0.018, 0.22], [0.75, 0.035, 0.12]]) {
                const z = za + (zb - za) * u;
                T.Q([[xa, y, z], [xb, y, z + 0.08], [xb, y, z + 0.08 + w], [xa, y, z + w]], '#f4fbfb', { seed: 'ch/gl' + id + u, flat: true, wob: 0.3, alpha: a });
            }
            // mist along the frame, in three steps, and the rime in the corners
            for (const [d, a] of [[0.06, 0.16], [0.04, 0.22], [0.022, 0.32]]) {
                const inner = [[xa + d, y, za + d], [xb - d, y, za + d], [xb - d, y, zb - d], [xa + d, y, zb - d]], outer = [[xa, y, za], [xb, y, za], [xb, y, zb], [xa, y, zb]];
                const qi = c.poly(inner), qo = c.poly(outer);
                if (qi.length > 2 && qo.length > 2) {
                    g.beginPath();
                    trace(g, qo);
                    trace(g, qi);
                    g.fillStyle = `rgba(236,244,246,${a})`;
                    g.fill('evenodd');
                }
            }
            g.restore();
            // the frame: four bars, their undersides lit by the chest, a dark joint inside
            const bar = (pts, seed) => T.Q(pts, ice(IC.alu, y, 'under'), { seed, flat: true, wob: 0.1 });
            const fw = 0.022, fy = y - 0.016;
            bar([[xa, fy, za], [xb, fy, za], [xb, fy, za + fw], [xa, fy, za + fw]], 'ch/fa' + id);
            bar([[xa, fy, zb - fw], [xb, fy, zb - fw], [xb, fy, zb], [xa, fy, zb]], 'ch/fb' + id);
            bar([[xa, fy, za], [xa + fw, fy, za], [xa + fw, fy, zb], [xa, fy, zb]], 'ch/fc' + id);
            bar([[xb - fw, fy, za], [xb, fy, za], [xb, fy, zb], [xb - fw, fy, zb]], 'ch/fd' + id);
            for (const [a, b] of [[[xa + fw, fy, za + fw], [xb - fw, fy, za + fw]], [[xa + fw, fy, zb - fw], [xb - fw, fy, zb - fw]], [[xa + fw, fy, za + fw], [xa + fw, fy, zb - fw]], [[xb - fw, fy, za + fw], [xb - fw, fy, zb - fw]]]) T.L3(a, b, ice(IC.aluDark, y), 0.002, { seed: 'ch/fj' + id + a[0] + a[2], max: 3, alpha: 0.8 });
            // the pull bar on top at the outer end, dark through the glass
            const pz = pull < 0 ? za + 0.045 : zb - 0.045;
            T.Q([[xa + 0.12, y + 0.004, pz - 0.012], [xb - 0.12, y + 0.004, pz - 0.012], [xb - 0.12, y + 0.004, pz + 0.012], [xa + 0.12, y + 0.004, pz + 0.012]], '#465254', { seed: 'ch/pull' + id, flat: true, wob: 0.15, alpha: 0.55 });
            if (id === 'A') {
                // the sticker, from behind: white paper, its print reversed and faint
                const sx0 = 2.55, sx1 = 2.71, sz0 = za + 0.035, sz1 = za + 0.1;
                T.Q([[sx0, y + 0.001, sz0], [sx1, y + 0.001, sz0], [sx1, y + 0.001, sz1], [sx0, y + 0.001, sz1]], '#eef0e8', { seed: 'ch/stk', flat: true, wob: 0.15, alpha: 0.92 });
                T.text3('フタ ヲ シメテネ', [sx1 - 0.008, y + 0.0015, sz1 - 0.018], [-0.017, 0, 0], [0, 0, -0.024], '#b0403c', { seed: 'ch/stkw', gap: 0.06, mirror: true, alpha: 0.45 });
            }
        };
        const zA = z0 + slide * lid;
        one(zA, zA + pane, trackA, 'A', -1);
        one(z1 - pane, z1, trackB, 'B', 1);
        // the tracks the panes ride in, along both long sides
        for (const x of [x0 + 0.012, x1 - 0.012]) {
            T.L3([x, CHEST.top + 0.012, z0], [x, CHEST.top + 0.012, z1], ice('#c9d1cf', CHEST.top, 'under'), 0.012, { seed: 'ch/tr' + x, n: 8, max: 24 });
            T.L3([x, CHEST.top + 0.006, z0], [x, CHEST.top + 0.006, z1], ice(IC.trackDark, CHEST.top, 'under'), 0.003, { seed: 'ch/trg' + x, n: 8, max: 5, alpha: 0.8 });
        }
    }
    // The cold breath of the open chest (o.breath 0…1): white vapour that wells up over the
    // cartons, rolls to her rim and over it, and falls away outside; a new drawing every two frames.
    function breath(g, env, c, t, k) {
        const tw = Math.floor(t * 12 + 1e-6), R = (i, j) => P.h1(9100 + i, j), x0 = CIN.x0;
        const blobs = [];
        for (let i = 0; i < 16; i++) {
            // each puff is born over the cartons and travels to her rim (−x), rising a little, then over and down
            const life = 14, ph = (tw + Math.floor(R(i, 1) * life)) % life, u = ph / life, born = Math.floor((tw + Math.floor(R(i, 1) * life)) / life);
            const z = lerp(CIN.z0 + 0.06, CIN.z1 - 0.3, P.h1(9200 + i, born)), xs = 2.98 - 0.1 * P.h1(9300 + i, born);
            const x = lerp(xs, x0 - 0.12, u), y = u < 0.6 ? 0.77 + 0.08 * Math.sin((u / 0.6) * Math.PI * 0.5) : 0.85 - 0.5 * ((u - 0.6) / 0.4) ** 1.6;
            const r = (0.035 + 0.05 * u) * (0.8 + 0.4 * R(i, 2)), a = 0.6 * Math.sin(Math.PI * u) ** 0.7 * k;
            blobs.push({ x, y, z: z + 0.04 * Math.sin(tw * 0.7 + i), r, a });
        }
        blobs.sort((p, q) => c.depth([q.x, q.y, q.z]) - c.depth([p.x, p.y, p.z]));
        // drawn as an anime cold-mist: each puff a cel of white with its shade side (blue-grey,
        // under and away from the tubes) and a lit crown, a new drawing on every two frames, then
        // the whole of it softened as an airbrushed mist is (a scratch layer, cleared every frame)
        const lay2 = Motion.layer(env, 'konbini/chest/breath', (b) => {
            const puff = (x, y, rx, ry, col, a, seed) => P.area(b, P.oval(x, y, rx, ry, 14), col, { seed, flat: true, wob: 0.45, alpha: clamp(a) });
            blobs.forEach((bl, i) => {
                const m = c.P({ x: bl.x, y: bl.y, z: bl.z });
                if (m.depth < 0.12 || bl.a < 0.01) return;
                const rx = bl.r * m.s * 1.5, ry = bl.r * m.s * 1.0, sd = 'ch/br' + i + '/' + tw;
                puff(m.x + rx * 0.18, m.y + ry * 0.3, rx * 0.95, ry * 0.85, '#a8bfcc', bl.a * 0.55, sd + 's');
                puff(m.x, m.y, rx, ry, '#eef5f8', bl.a, sd + 'b');
                puff(m.x - rx * 0.25, m.y - ry * 0.3, rx * 0.55, ry * 0.4, '#ffffff', bl.a * 0.85, sd + 'h');
            });
            // the low sheet of it lying over her row, and its spill over her rim, falling
            for (let i = 0; i < 6; i++) {
                const zz = -2.66 + i * 0.2 + 0.03 * Math.sin(tw * 0.9 + i * 2), yy = CHEST.top + 0.012 - 0.03 * ((tw + i) % 3);
                const m = c.P({ x: x0 - 0.015, y: yy, z: zz });
                if (m.depth > 0.12) {
                    puff(m.x, m.y + 0.012 * m.s, 0.07 * m.s, 0.03 * m.s, '#a8bfcc', 0.4 * k, 'ch/sp' + i + '/' + tw + 's');
                    puff(m.x, m.y, 0.075 * m.s, 0.028 * m.s, '#f2f8fa', 0.7 * k, 'ch/sp' + i + '/' + tw);
                }
            }
            const p = c.P({ x: x0 + 0.06, y: 0.8, z: -2.3 });
            if (p.depth > 0.12) P.glow(b, p.x, p.y, 0.55 * p.s, 0.06 * p.s, '#eef6f8', 0.35 * k, 'source-over');
        });
        g.save();
        g.filter = `blur(${(2.2 * env.k).toFixed(2)}px)`;
        Motion.drawLayer(g, env, lay2);
        g.restore();
    }
    // the screen region outside the chest, as the eye inside sees it: through the opening
    const opening = (c) => c.poly([[CIN.x0, CHEST.top, CIN.z0], [CIN.x1, CHEST.top, CIN.z0], [CIN.x1, CHEST.top, CIN.z1], [CIN.x0, CHEST.top, CIN.z1]]);
    function chestBack(g, env, t, o) {
        const c = cam('chest'), box = { x: 0, y: 0, w: W, h: H }, taken = !!o.taken;
        Motion.sprite('konbini/chest/in' + (taken ? '/taken' : ''), box, env.k, (gg) => { chestInside(gg, c, { taken }); P.gouache(gg, 1); }).draw(g);
        if (o.between) {
            g.save();
            g.beginPath();
            trace(g, opening(c));
            g.clip();
            o.between(g, c);
            g.restore();
        }
        if (o.inside) o.inside(g, c);
    }
    function chestFore(g, env, t, o) {
        const c = cam('chest'), box = { x: 0, y: 0, w: W, h: H };
        Motion.sprite('konbini/chest/near', box, env.k, (gg) => { chestNear(gg, c); P.gouache(gg, 1); }).draw(g);
        panes(g, c, clamp(o.lid ?? 0));
        const k = clamp(o.breath ?? 0);
        if (k > 0.01) breath(g, env, c, t, k);
    }
    /**
     * The light on the cast at the chest: the store's tubes as the cast's paints already are, and
     * from below the chest's cold, blue-white light, as much as the near pane is open, falling off
     * over a metre and a half from the opening. L(col, k): k −1 turned from the chest … 1 facing it.
     * L.dir: the way to the chest from (x, y, z), for a figure's o.light.
     */
    function chestLight(x, y, z, t = 0, o = {}) {
        const lid = clamp(o.lid ?? 1), zc = CHEST.z0 + CHEST.slide * lid * 0.5 + 0.1, cx = (CIN.x0 + CIN.x1) / 2, p = [cx, CHEST.top - 0.05, zc];
        const d = Math.hypot(x - p[0], y - p[1], z - p[2]), near = clamp(1 - (d - 0.25) / 1.5), u = clamp(0.15 + 0.85 * lid) * near * near;
        const L = (col, k = 0) => {
            const c0 = P.C(col), kk = clamp(k, -1, 1);
            let v = kk < 0 ? mix(c0, [c0[0] * 0.9, c0[1] * 0.93, c0[2] * 0.97], -kk * 0.6) : c0;
            const w = u * clamp((kk + 0.35) / 1.35);
            if (w > 0) v = mix(v, [v[0] * 0.8 + 34, v[1] * 0.93 + 40, v[2] + 56], 0.75 * w);
            return [clamp(v[0], 0, 255), clamp(v[1], 0, 255), clamp(v[2], 0, 255)];
        };
        const dl = Math.hypot(p[0] - x, p[1] - y, p[2] - z) || 1;
        L.dir = [(p[0] - x) / dl, (p[1] - y) / dl, (p[2] - z) / dl];
        return L;
    }
    // what a shot needs to know of the chest: the plan, where the two taken lollies lay
    const chestInfo = {
        PLAN: { ...CHEST, inner: CIN, bands: BANDS, comps: COMPS },
        taken: () => units(0, 0).filter((u) => u.taken).map((u) => [(u.x0 + u.x1) / 2, (u.y0 + u.y1) / 2, u.z]),
        opening,
    };
    // <<< solo · the ice-cream chest <<<

    return { VIEWS, HEIGHT, PLAN: { CEIL, FAR, RACK, GON, FR, WIN, TUBES, CLOCK, SIGN, MIRROR, VENT, LAMP, POSTERS, DOOR, COUNTER, ENDWALL }, cam, back, fore, clock, grid, standins, interior, tapeStrip,
        magazine, held, fallen, spreadAt, MAG,
        chestLight, chest: chestInfo };   // the solo: «the ice-cream chest»
})();
