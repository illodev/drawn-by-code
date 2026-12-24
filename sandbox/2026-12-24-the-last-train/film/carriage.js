// B4 · 24–28.5 s · she digs, and the wind puts it back.   D3 · 50.25–54 s · the same place, eight people and light.
// Set: set/carriage.js. Everybody is drawn on twos (12 drawings a second); the camera, the snow and the light move on ones.
//
// B4, EXPOSURE (drawing n; film second = 24 + n / 12). A handful is 9 drawings: 0 the hands go IN (24, 24.75, 25.5, 26.25, 27) ·
//   1 deep · 2–3 scooped · 4 pulled · 5 thrown behind her · 6 follow through · 7–8 over the top and down again.
//   n  0  24.00  first handful, already in. The hole opens, and stays open
//   n  9  24.75  second: deeper, the shoulders in it
//   n 18  25.50  third: the door shows. She is winning
//   n 27  26.25  fourth, the teeth. 26.3 and 26.6 a trickle runs down from above: she does not look
//   n 33  26.75  a crack opens behind her hands, from the crest down · n 34 all of it · n 35 26.92 the slab lets go
//   n 36  27.00  fifth: the hands go in, and it comes down on them. n 37 27.08 it has them, n 39 27.25 up to the elbows; the hole is gone
//   n 38         the face turned from it, the eyes shut · n 40 she looks at her arms · n 41–42 she pulls: nothing · n 43 27.58 it lies still
//   n 42  27.50  behind the glass of the door somebody: a shadow (n 39), then a glove flat on the frost
//   n 44  27.67  the eyes go up over it all, n 45 the head after them: she sees the glove. n 46 the breath and the shoulders fall: no use
//   n 47  27.92  the arms come out, the head goes round over the shoulder with a blink; n 48–49 the village, far to the left
//   n 50  28.17  back to the lantern at her knees, the mitten open over it · n 51 28.25 it closes on the bail · n 52 28.33 it leaves the snow, and its light with it
//   n 53  28.42  the weight on the other hand, up, the head already round to the left. Cut on the move (C1: she runs, right → left, the lantern in that hand)
// DEPTH: back · smoke · windows and who is in them · side · door · the shadow behind its glass · halo · steam · drift · the slab on it · powder
//   · near ground · her lamp, its foot in the snow · lumps · she · snow over her hands, the slab over her forearms · snow over her knees · what she throws · breath · gusts · snow · trunks
//
// D3, EXPOSURE (n; 50.25 + n / 12). Each digs in a time of their own; the blade goes in where it is heard:
//   50.25 smith · 50.63 baker · 51 keeper · 51.38 woodcutter · 51.75 postman, and the smith for the second time · 52.12 keeper, the last one
//   51.79  the woodcutter's last throw · 51.92 the shovel tipped · 52.0 it stands in the snow · 52.08 he lets go · 52.33 he has the handle · 52.42 a tug: it sticks · 52.5 it GIVES
//   51.84  the smith leaves his there and stands it up before him (52.3)
//   51.92  the child at the window turns to the violinist, 52.0 and 52.08 two words, 52.17 a nod, 52.25–52.42 down under the sill, that head after him. The wiped place stays open
//   The girl: the keeper's lamp held high for her, 51.42–51.83 she changes arm, leans out to see past her; 52.58 a step, 52.75 it lands
//   The faces: teeth under the load, a breath with each throw, a look at whoever is next to them (GLANCE)
//   52.5   the gold falls on what each has turned to the door (gild; the rest stays by night), and they look
//   52.58  inside, the conductor, very straight, a hand to the side · 53.0 he holds out his arm
//   53.1   from behind his coat, the child of the window · 53.5 the mitten in the glove · 53.7 the first step down
//   53.1   the keeper lets her shovel down · 53.17–53.45 the child sees her, she sees him: 53.42 she smiles, and then the others, one by one · 53.88 again, from the step
// DEPTH: back · smoke · windows · side and corridor · halo · steam · leaf · drift · near ground · the light of the door ·
//   child, conductor, the leaf again while it crosses them · child on the steps · the lantern on the drift · what is thrown, the ice, breath: nothing in the air goes before a face · the row, from the wall to us · lantern · snow at the blades · gusts · snow · trunks
(function (root) {
    const P = PaintedLight, C = Carriage, F = Figure, { lerp, clamp } = F.u, seg = (t, a, b) => clamp((t - a) / (b - a)), ease = (k) => k * k * (3 - 2 * k), frac = (x) => ((x % 1) + 1) % 1;
    // a channel: [[n, v], …]: eased between two keys · step: held
    const track = (n, K) => { let i = K.findIndex(([m]) => m > n); if (i < 0) return K[K.length - 1][1]; if (!i) return K[0][1]; const [a, u] = K[i - 1], [b, v] = K[i], k = ease((n - a) / (b - a)); return Array.isArray(u) ? u.map((x, j) => lerp(x, v[j], k)) : lerp(u, v, k); };
    const step = (n, K) => K.reduce((v, [m, w]) => (n >= m ? w : v), K[0][1]);
    // one canvas a slot, at the size of the film whatever the camera does; painted again when its drawing changes
    const slots = {};
    function kept(g, slot, key, [x, y, w, h], fn, res = 1) {
        const r = (P.res ?? 1) * res, s = slots[slot] ??= { c: document.createElement('canvas') }, k = key + '@' + r;
        if (s.key !== k) { s.c.width = Math.ceil(w * r); s.c.height = Math.ceil(h * r); const c = s.c.getContext('2d'); c.scale(r, r); c.translate(-x, -y); fn(c); s.key = k; }
        g.drawImage(s.c, x, y, w, h); return s.c;
    }
    const put = (g, x, y, s, fn, flip) => { g.save(); g.translate(x, y); g.scale(flip ? -s : s, s); const r = fn(g); g.restore(); return r; };
    const camera = (g, x, y, z, dx = 0, dy = 0) => { g.translate(x + dx, y + dy); g.scale(z, z); g.translate(-x, -y); };

    // --- the people in the windows ------------------------------------------------------------------
    // they hardly move: a breath, a blink of their own, and what they look at. o: { look: [x, y], child: false, wiped }
    function rider(c, id, x, flip, n, o = {}) {
        const B = C.BODY, L = F.light({ to: [0.25, -1], w: 1, cool: 0 }), sit = F.act.sit(), seed = id.length * 7 + id.charCodeAt(1), bl = (n + seed * 5) % 37 === 0, look = o.look ?? [0.8, 0.4];
        put(c, x, B.sit[id], B.s, (q) => Passengers[id].pose(q, { t: n / 12, ...sit, ...(o.waist && { waist: o.waist }), neck: [(o.neck ?? sit.neck)[0], (o.neck ?? sit.neck)[1] + 2.5 * Math.sin(n * 0.26 + seed)], case: id === 'violinist', L: flip ? F.flip(L) : L, head: { rot: o.rot ?? 0.02, look: [flip ? -look[0] : look[0], look[1]], blink: bl ? 1 : o.blink ?? 0, mouth: o.mouth ?? 'shut', brow: o.brow ?? 0, ...(o.bare && { cap: false, hat: false }) } }, 'lit'), flip);
    }
    // the child as B3 leaves him: the knees bent, the scarf under the chin, the hand at rest beside the hole (film/window.js)
    const LOW = 30, kid = (c, n, o = {}) => put(c, C.HOLE.x - 65 + (o.dx ?? 0), C.BODY.seat + LOW + (o.drop ?? 0), C.BODY.s, (q) => { const up = LOW / (C.BODY.s * Passengers.child.D.s), p = Passengers.wipe(1, { at: C.wipeAt(), rest: [236, -868 - up] }); return Passengers.child.pose(q, { t: n / 12, ...p, near: { ...p.near, rot: -1.27 }, L: F.light({ to: [0.25, -1], w: 1, cool: 0 }), head: { ...p.head, look: o.look ?? [2.4, 1.6], blink: (n % 31) === 4 ? 1 : 0, mouth: o.mouth ?? 'smile', ...(o.rot !== undefined && { rot: o.rot }), scarf: 100, brow: o.brow ?? p.head.brow } }, 'lit'); });
    function riders(n, o) {
        const m = Math.floor(n / 3) * 3, one = (v, fn) => (c) => kept(c, 'ride' + v, o.key + (v === 1 ? n : m), [-300, -780, 600, 800], (q) => fn(q, v === 1 ? n : m), o.res), look = o.look;
        return {
            0: one(0, (c, k) => { rider(c, 'couple1', -244, false, k, { look, bare: true }); rider(c, 'couple2', 184, true, k, { look, mouth: o.glad ? 'smile' : 'shut' }); }),
            1: one(1, (c, k) => { rider(c, 'violinist', 226, true, k, { look, bare: true, ...o.violin }); if (!o.gone) kid(c, k, { look, ...o.kid }); }),
            2: one(2, (c, k) => rider(c, 'nurse', -70, false, k, { look })), 4: one(4, (c, k) => rider(c, 'sailor', -110, false, k, { look })), 5: one(5, (c, k) => rider(c, 'merchant', 150, true, k, { look, brow: 3 })),
        };
    }
    const windows = (g, id, t, n, o) => { const R = riders(n, o); C.windows(g, id, Object.fromEntries([0, 1, 2, 3, 4, 5].map((v) => [v, { wipe: v === 1 ? 0.85 : 0, people: R[v], light: C.breathe(t, v) }])));
        // what is flat on the glass has an edge of its own in front of the steam: his mitten, as at the end of B3
        if (o.palm) { const M = C.place(1, id); g.save(); g.transform(M.a, M.b, M.c, M.d, M.e, M.f); g.globalAlpha *= 0.72; kept(g, 'palm', o.key + n, [0, -520, 260, 420], (c) => {
            kid(c, n, { look: o.look, ...o.kid }); const U = new Path2D(); for (const z of Passengers.lastPalm) U.addPath(P.shape(z));
            c.globalCompositeOperation = 'destination-in'; put(c, C.HOLE.x - 65 + (o.kid?.dx ?? 0), C.BODY.seat + LOW, C.BODY.s * Passengers.child.D.s, (q) => q.fill(U)); }, o.res); g.restore(); } };

    // ================================================================= B4
    // the violinist as B3 leaves her: leaning over the child's hood, awake
    const NEAR = { waist: [-3, -400], neck: [43, -732], rot: 0.07 }, LEAN = (n) => ({ ...NEAR, look: [2, 2], blink: n % 41 === 9 ? 1 : n < 33 ? -0.35 : -0.6, brow: n < 33 ? -4 : -7, mouth: n < 5 || (n >= 33 && n < 47) ? 'o' : 'shut' });
    const HER = { x: 628, y: 850, s: 0.54 }, LAMP = [930, 697], GRAB = [513, -341];
    // the hands of a handful, from her feet: [x, y, where the mitten points]. The near one throws behind her; the far one follows
    // a drawing later and drags what is left down to her knees: it never goes behind her body, so both arms can always be followed
    const HAND = [[452, -484, 0.2], [504, -440, 0.5], [436, -384, 1.0], [252, -340, 1.3], [0, -320, 2.3], [-426, -372, 2.75], [-496, -520, 3.2], [-40, -400, 2.2], [330, -512, 0.45]];
    const FAR = [[508, -500, 0.2], [560, -458, 0.5], [498, -396, 0.95], [410, -346, 1.15], [330, -326, 1.2], [300, -366, 1.0], [336, -470, 0.6], [420, -520, 0.4], [486, -536, 0.2]];
    const NECK = [[224, -596], [246, -566], [220, -580], [156, -622], [104, -648], [70, -662], [66, -662], [126, -650], [194, -624]], WAIST = [[-4, -338], [0, -334], [-10, -338], [-26, -346], [-36, -352], [-42, -354], [-38, -354], [-24, -350], [-10, -342]];
    const FURY = [0.84, 0.92, 1, 1.08, 1.04];
    const more = (a, mid, k) => a.map((v, i) => (i < 2 ? mid[i] + (v - mid[i]) * k : v));
    function digger(n) {
        const inn = (m) => { const i = clamp(Math.floor(m / 9), 0, 4), j = m < 0 ? 8 : m % 9; return [i, j]; }, breath = Math.sin(n * 0.5) * 2;
        let near, far, neck, waist, rot, look, tail, mouth = 'pant', brow = 2, blink = 0, turn = 1;
        if (n < 37) {
            const [i, j] = inn(n), [i2, j2] = inn(n - 1), k = FURY[i];
            near = j < 5 || j > 6 ? HAND[j] : more(HAND[j], [-26, -640], 0.86 + 0.045 * Math.min(i, 3)); far = more(FAR[j2], [420, -440], j2 < 3 ? 1 : FURY[i2]);
            neck = more(NECK[j], [140, -615], k); waist = more(WAIST[j], [-22, -345], k);
            rot = [0.12, 0.2, 0.16, 0.1, 0.02, -0.06, -0.08, 0.0, 0.06][j] + 0.06; look = [[1.6, 2.2], [1.4, 2.6], [1.4, 2.6], [1.6, 2.4], [2.2, 2.0], [2.6, 1.8], [2.6, 1.6], [2.4, 1.8], [2, 2]][j];
            tail = [0.3, 0.55, 0.1, -0.35, -0.55, -0.3, 0.1, 0.4, 0.35][j] * k; brow = 2 + i * 2.1; mouth = j < 2 && i > 0 ? 'shut' : 'pant'; blink = j === 1 && i > 1 ? 0.85 : 0.1 + 0.07 * i;
        } else {
            // the forearms stay where the slab has them (n 37–47): it is the back that pulls
            const tug = track(n, [[40, 0], [41, 0.8], [42, 1], [43, 0.2], [44, 0]]);
            near = [...track(n, [[37, [508, -436]], [38, [500, -424]], [46, [500, -424]], [47, [452, -418]], [48, [410, -404]], [49, [440, -396]], [50, [506, -362]], [51, GRAB], [52, [492, -400]], [53, [418, -474]]]), track(n, [[38, 0.55], [47, 0.6], [49, 0.7], [51, 0.9], [53, 1.0]])]; near[0] -= 9 * tug;
            far = [...track(n, [[37, [560, -450]], [38, [552, -440]], [46, [552, -440]], [47, [508, -430]], [48, [440, -392]], [49, [340, -318]], [50, [246, -268]], [51, [214, -262]], [53, [196, -276]]]), track(n, [[38, 0.55], [46, 0.55], [50, 0.95]])]; far[0] -= 9 * tug;
            neck = track(n, [[37, [250, -560]], [38, [222, -588]], [39, [196, -604]], [40, [204, -598]], [41, [168, -624]], [42, [158, -630]], [43, [184, -614]], [44, [180, -622]], [45, [158, -642]], [46, [156, -628]], [47, [128, -648]], [48, [104, -664]], [49, [112, -660]], [50, [176, -618]], [51, [196, -604]], [52, [176, -650]], [53, [150, -728]], [54, [140, -780]]]);
            waist = track(n, [[37, [2, -334]], [39, [-8, -338]], [42, [-34, -346]], [43, [-22, -342]], [47, [-24, -344]], [48, [-34, -346]], [50, [-14, -342]], [51, [-6, -346]], [52, [-2, -374]], [53, [4, -416]], [54, [10, -446]]]);
            rot = track(n, [[37, 0.3], [38, 0.02], [39, -0.04], [40, 0.24], [41, 0.1], [42, 0.04], [43, 0.16], [44, 0.02], [45, -0.34], [46, -0.28], [47, -0.02], [48, 0.02], [49, 0.02], [50, 0.2], [51, 0.24], [52, 0.12], [53, 0.02]]);
            look = step(n, [[37, [1.4, 2.6]], [40, [1.8, 2.6]], [44, [2.2, -2.4]], [45, [1.8, -2.6]], [47, [1.6, 0]], [48, [2.8, -0.4]], [50, [2.2, 2.8]], [53, [2.8, -0.2]]]);
            tail = step(n, [[37, 0.4], [38, -0.5], [39, -0.35], [40, 0.2], [41, -0.3], [42, -0.1], [43, 0.2], [44, 0], [45, 0.35], [46, 0.1], [47, -0.5], [48, 0.45], [49, 0.1], [50, 0.5], [51, 0.1], [52, -0.3], [53, -0.5]]);
            brow = step(n, [[37, 6], [38, 8], [40, -5], [41, 7], [43, -4], [45, -6], [47, -3], [48, -5], [50, 1], [53, 2]]); mouth = step(n, [[37, 'shut'], [40, 'o'], [41, 'shut'], [43, 'pant'], [45, 'o'], [46, 'shut'], [48, 'pant'], [50, 'shut']]);
            blink = step(n, [[37, 0.5], [38, 1], [40, 0], [41, 0.7], [42, 0.8], [43, 0], [46, 0.35], [47, 1], [48, 0], [50, 0.2], [52, 0]]); turn = n === 53 || (n >= 47 && n < 50) ? -1 : 1;
        }
        const w = n < 44 ? 1.15 : track(n, [[44, 1.1], [50, 0.8]]);
        return { lower: 'kneel', knees: 60, t: n / 12, L: F.light({ to: [0.92, 0.32], w, cool: 0.9, from: [-0.7, -0.6] }), waist, neck: [neck[0], neck[1] + breath * (n > 36 && n < 40 ? 0 : 1)], bulge: n < 47 || (n > 49 && n < 53) ? -26 : -14, near: { at: near.slice(0, 2), s: 1, kind: n > 50 ? 'fist' : 'flat', rot: near[2], abs: true, ...(n > 50 && { hold: (c) => { c.save(); c.rotate([0.05, -0.1, 0.16][n - 51] ?? 0); Lamp.draw(c, Film.flick(24 + n / 12)); c.restore(); } }) }, far: { at: far.slice(0, 2), s: 1, kind: 'flat', rot: far[2], abs: true }, head: { rot, look, tail, brow, mouth, blink, turn, snow: true } };
    }
    // where the slab lies over her forearms: hands first, the elbows last
    const ARMS = [[968, 640, 64], [920, 640, 64], [876, 640, 58], [905, 600, 50], [842, 640, 46], [842, 606, 36]];
    // a point of her pose, on the picture; where the ring of the lamp is: in the snow, and from n 51 in her hand
    const hers = ([x, y]) => [HER.x + x * HER.s, HER.y + y * HER.s];
    const lampOf = (n) => { if (n < 51) return LAMP; const { at, rot } = digger(n).near; return hers([at[0] + 74 * Math.cos(rot), at[1] + 74 * Math.sin(rot)]); };
    const mouthOf = (n) => { const p = digger(n), d = p.head.turn; return hers([p.neck[0] + (d > 0 ? 112 : -96), p.neck[1] + 6]); };

    // the man behind the door's glass: a shadow that comes up to it, and a glove. The palm is on the pane; the wrist, the cuff and the sleeve
    // go on down from it, further from the glass at each step, till the steam has them (cuff: the same arm, all behind the steam)
    const SLEEVE = [[-10.5, 26, 1], [10.5, 26, 1], [14, 46], [22, 110, 1], [-22, 110, 1], [-14, 46]], BAND = [[-10.6, 20.5, 1], [10.4, 20.5, 1], [11.2, 28, 1], [-11.4, 28, 1]], hand = (q, k, fn) => { q.save(); q.translate(153, -418 + 12 * (1 - k)); q.rotate(0.12); q.scale(1.25, 1.25); fn(q); q.restore(); };
    const glove = (q, k) => hand(q, k, (e) => kept(e, 'glove', 'k', [-30, -30, 60, 100], (c) => { const S = '#a87448';
        P.form(c, SLEEVE, { fill: '#6b2f36', grain: 0.15, layers: [{ edge: [-5, 0], blur: 3, color: '#a85a44', a: 0.8 }, { edge: [5, 0], blur: 3, color: '#4a2136', a: 0.7 }] }); P.form(c, BAND, { fill: '#c98f42', grain: 0.1, layers: [{ edge: [-3, 0], blur: 2, color: '#ffdc98', a: 0.8 }, { edge: [0, 2.4], blur: 1.2, color: '#8a5626', a: 0.8 }] });
        P.form(c, [[-9.4, 23.5, 1], [-6.6, 14], [-8.4, 7], [-9, 2], [-10, -5], [-10.5, -15], [-9, -19], [-7, -15], [-6.2, -8], [-5.6, -20], [-3.6, -24.5], [-1.6, -20], [-1.6, -9], [-0.4, -21], [1.8, -25], [3.8, -20.5], [3, -8.5], [4.6, -17], [6.8, -20], [8.4, -16.5], [7.4, -5], [8, 0], [12.5, -5.5], [15.4, -5.6], [15, -2], [9.6, 6.4], [6.4, 13.5], [9, 23.5, 1]], { fill: '#e9dcc4', grain: 0.1, dot: 0.5, layers: [{ edge: [-2, -2], blur: 1.4, color: S, a: 0.75 }, { mass: P.ell(-1, 3, 6.2, 4.4), blur: 1.4, color: '#fff6e0', a: 0.9 }, { mass: [[-9, 12], [0, 14.5], [8, 12], [7, 17], [-7, 17]], blur: 1.6, color: S, a: 0.55 }, { edge: [0.8, 0.8], blur: 0.4, color: '#fffdf2', a: 0.7 }] });
        c.globalCompositeOperation = 'destination-in'; const G = c.createLinearGradient(0, 2, 0, 56); for (const [u, a] of [[0, 1], [0.2, 0.9], [0.45, 0.55], [1, 0]]) G.addColorStop(u, `rgba(0,0,0,${a})`); c.fillStyle = G; c.fillRect(-30, -30, 60, 100); }, 1.5));
    const cuff = (q, k) => hand(q, k, (c) => { c.fillStyle = '#5a2838'; c.fill(P.shape(SLEEVE)); c.fillStyle = '#c08a3e'; c.fill(P.shape(BAND)); c.fillStyle = '#e9dcc4'; c.fill(P.shape([[-9.4, 22, 1], [-6.6, 14], [-9, 4], [8, 4], [6.4, 13.5], [9, 22, 1]])); });
    const warden = (q, n, k) => put(q, 80 - 22 * (1 - k), 0, 0.441 * 1.12, (c) => Passengers.conductor.pose(c, { t: n / 12, ...F.act.stand(), L: F.light({ to: [-0.4, -0.6], w: 0.5, cool: 0 }), head: { rot: 0.02, look: [-1.6, 1.6], mouth: 'shut' } }, 'lit'));

    root.Shots.B4 = (g, t, env) => {
        const id = 'B4', n = Math.floor((t - 24) * 12 + 1e-6), u = seg(t, 23.6, 28.7), storm = Film.storm(t), { dug, wind, slide: d, crack } = C.dig(id, 24 + n / 12), fl = Film.flick(t), z = 1.0 + 0.07 * u;
        const [LX, LY] = lampOf(n), iron = [[LX + 60, LY - 90, 330, 1]], snow = [[LX + 40, LY + 6, 370 + 140 * (fl - 1), 1]], tau = t - 26.8333, tilt = n < 37 ? 0.05 : 0.05 - 0.1 * Math.exp(-(n - 37) * 0.35) * Math.cos((n - 37) * 1.5);
        g.save(); camera(g, 860, 560, z, -10 * u, 6 * u);
        C.back(g, id); C.smoke(g, t, id, 0.8); windows(g, id, t, n, { key: 'B', res: 0.5, look: [1.8, 1.4], palm: true, violin: LEAN(n), kid: n < 33 ? {} : n < 47 ? { mouth: 'o', brow: -8 } : { mouth: 'shut', brow: 2 } }); C.side(g, id, iron); C.door(g, id, 0, 0.35);
        const seen = ease(seg(n, 39, 43)); if (seen > 0) C.behindDoor(g, id, { soft: (q) => { warden(q, n, seen); if (n >= 42) cuff(q, seg(n, 42, 44)); }, k: Math.min(1, seen * 1.6), touch: n >= 42 ? (q) => glove(q, seg(n, 42, 44)) : undefined });
        C.halo(g, t, id); C.leak(g, t, id); C.drift(g, dug, id, snow, d); if (d < 1) C.crack(g, crack); if (d < 2) C.refill(g, t, id, dug, wind); C.plumeOf(g, tau - 1 / 12); C.near(g, id, snow);
        // her lamp stands IN the snow: a dent, the foot, and the lip that has come up before it. The dent stays when she takes it
        C.bed(g, LAMP[0], LAMP[1] + 91); Film.lantern(g, LX, LY + 58, 270, 0.6 * fl); if (n < 51) put(g, LX, LY, HER.s, (c) => { c.rotate(tilt); Lamp.draw(c, fl); }); C.bed(g, LAMP[0], LAMP[1] + 91, true);
        C.tumble(g, (n - 35) / 12, snow);
        const puffs = (late) => [[24.62, 7], [25.36, 16], [26.1, 25], [27.35, 40], [27.84, 46], [28.1, 49]].forEach(([s, m], i) => { if (late !== i > 3) return; const [x, y] = mouthOf(Math.max(m, Math.min(n, m + (i > 2 ? 0 : 3)))); C.breath(g, t - s, x, y, m >= 47 ? -1 : 1, i > 3 ? 1.25 : 0.95, i); });
        puffs(true);
        C.toss(g, t - 27.92, { x: 868, y: 640, vx: -90, vy: -60, n: 9, size: 9, spread: 90, dust: 0.6, ground: 776, warm: 0.6, seed: 'free', g: 2200 });
        // she
        if (n < 51) P.glow(g, LX, LY + 61, 34, '#ffd890', 0.5 * fl); P.dot(g, HER.x - 30, HER.y + 4, 150, 13, 0, '#0b2747aa'); kept(g, 'her', 'n' + n, [300, 260, 800, 660], (c) => put(c, HER.x, HER.y, HER.s, (q) => Keeper.pose(q, digger(n), 'lit')), 1.08);
        if (n === 51) C.bed(g, LAMP[0], LAMP[1] + 91, true);      // the hand has it, and it has not moved yet
        if (n > 50) { P.glow(g, LX, LY + 61, 34, '#ffd890', 0.5 * fl); C.toss(g, t - 28.34, { x: LAMP[0], y: LAMP[1] + 80, vx: 0, vy: 20, n: 6, size: 6, spread: 50, dust: 0.5, ground: LAMP[1] + 100, warm: 1, seed: 'foot', g: 2600 }); }
        if (n < 37) { // the fingers are in the snow
            const p = digger(n), deep = [0.7, 1][n % 9] ?? 0; if (deep) C.bury(g, id, dug, [p.near, p.far].map((h) => { const [x, y] = hers(h.at), r = 40 * deep; return [x + Math.cos(h.rot - 0.2) * 62, y + Math.sin(h.rot - 0.2) * 62, r]; }), snow); }
        if (d >= 3 && n < 47) C.bury2(g, d, ARMS.slice(0, n < 39 ? 4 : 6), snow);
        C.lip(g, HER.x - 140, HER.y + 20, 220, 0, 0); C.lip(g, HER.x + 34, HER.y + 14, 210, 1, 0.22);
        // what the hands move: a burst where they go in, a load behind her
        for (let i = 0; i < 5; i++) {
            const at = C.CUES.B4[i], a = hers(HAND[0]), b = hers(HAND[5]), k = FURY[i];
            C.toss(g, t - at - 0.02, { x: a[0] + 50, y: a[1] + 10, vx: -40, vy: -260 * k, n: 7 + 2 * i, size: 5 + 0.7 * i, spread: 130, ground: 770, warm: 0.8, seed: 'in' + i, g: 2600 });
            if (i < 4) C.toss(g, t - at - 0.4, { x: b[0] - 50, y: b[1], vx: -430 * k, vy: -330 * k, n: 8 + 2 * i, size: 11 + 2 * i, ground: HER.y + 6, warm: 0.25, seed: 'out' + i, g: 2600 });
        }
        // a warning, from above: 26.3, and more of it at 26.6
        [[26.3, 5, 0.16], [26.6, 8, 0.24]].forEach(([s, m, X], i) => { const [x, y] = C.crestAt(id, X, 0.97, 0.1); C.toss(g, t - s, { x: x - 14, y: y + 40, vx: -90, vy: -20, n: m, size: 8 + 3 * i, spread: 46, ground: 660 + 12 * i, warm: 0.5, seed: 'warn' + i, g: 1100 }); });
        puffs(false); C.powder(g, t, id, storm); g.restore();
        Film.snow(g, t, env, { wind: storm, fall: 1, n: 340, near: 12, warm: [[LAMP[0], 690, 260]] });
        g.save(); camera(g, 860, 560, 1 + 0.11 * u, -22 * u, 6 * u); C.front(g, id); g.restore();
    };

    // ================================================================= D3
    // (what is thrown goes up and back, over the head)
    // who, where (x of the feet, how far out), which way, when the blade goes in, how long a turn takes
    const ROW = [
        { id: 'teacher', x: 1418, z: 0.7, flip: true, c: 50.9, T: 1.3 }, { id: 'postman', x: 164, z: 0.72, c: 51.75, T: 1.3 },
        { id: 'baker', x: 76, z: 0.94, c: 50.63, T: 1.5 }, { id: 'keeper', x: 776, z: 0.94, c: 51, T: 1.12 }, { id: 'woodcutter', x: 1222, z: 0.96, flip: true, c: 51.38, T: 1.1 },
        { id: 'smith', x: 302, z: 1.04, c: 50.25, T: 1.5 }, { id: 'boy', x: 1512, z: 1.2, flip: true, c: 51.2, T: 0.95 }, { id: 'girl', x: 628, z: 1.2 },
    ].map((w) => ({ ...w, y: C.apronAt('D3', w.x) + 14 + 40 * w.z, s: C.CAM.D3.near(C.CAM.D3.X(w.x), w.z) * 1.75 / 1190 }));
    const STAND = [[484, 820, 0.95], [1554, 566, 0.86]], DOOR = [1010, 560], T0 = 50.25;
    // the lantern at the engine's side hangs from a shepherd's crook planted in the bank: the pole goes down behind the boy
    const HOOK = [1547, 461.5];
    const crook = (g) => kept(g, 'crook', 'k', [1490, 400, 90, 320], (c) => {
        P.form(c, [[1518, 716, 1], [1521.5, 600], [1521, 470], [1523, 452, 1], [1529.5, 452, 1], [1528.5, 480], [1529.5, 600], [1527, 716, 1]], { fill: '#33251f', grain: 0.2, layers: [{ edge: [-3.4, 0], blur: 1.6, color: '#c07a38', a: 0.85, spray: 0.3 }, { edge: [2, 0], blur: 0.8, color: '#5f9cc0', a: 0.7 }] });
        const L = [[1526, 462], [1525.5, 440], [1531, 428], [1541, 426], [1548.5, 433], [1549.5, 446], [1547.5, 459], [1543, 461.5], [1540.5, 457]]; P.line(c, L, 5, '#1d1a20', 1, 0.8, 0.5); P.line(c, L.map(([x, y]) => [x - 0.8, y - 1]), 1.3, '#a9c6d6', 0.75, 0.6, 0.4);
        for (const y of [457, 466]) P.line(c, [[1521, y + 1], [1526, y + 2.4], [1530.6, y]], 2.6, '#1d1a20', 1, 0.8, 0.8);
        P.form(c, [[1519, 454], [1520, 448.5], [1524, 446.5], [1529, 448], [1531.5, 453], [1526, 456]], { fill: '#7fbcd8', grain: 0.1, layers: [{ edge: [0, -2], blur: 0.8, color: '#e2f4fa', a: 0.9 }] });
    }, 1.4);
    const opened = (t) => track(t, [[52.4, 0], [52.44, 0.03], [52.47, 0.012], [52.5, 0.02], [52.58, 0.2], [52.66, 0.24], [52.96, 0.93], [53.06, 1], [53.16, 0.975], [53.28, 1]]);
    // where the light comes from for somebody whose chest is at (x, y): the lanterns, all through the shot. What the door gives comes on top (gild)
    function lightAt(x, y, t, flip, own) {
        const S = [[STAND[0][0], STAND[0][1] - 50, 1, 330], [STAND[1][0], STAND[1][1] - 50, 1, 330], ...lampsAt(t).map((q) => [...q, 1.1, 360])], V = [0, 0]; let w = 0.16;
        for (const [a, b, k, r] of S) { const d = Math.hypot(a - x, b - y) || 1, q = k * clamp(1.15 - d / r); if (own && d < 90) continue; V[0] += (a - x) / d * q; V[1] += (b - y) / d * q; w = Math.max(w, q); }
        const L = F.light({ to: Math.hypot(...V) > 0.02 ? V : [1, -0.2], w: Math.min(1.25, w), cool: 1 }); return flip ? F.flip(L) : L;
    }
    // THE OPEN DOOR ON THEM. Everybody stays the figure of the night; over it goes a second drawing lit from the door, and only as far as the
    // light gets: what faces the door, dying before the middle of the body (as in C3). Each has a line, in the frame of the trunk
    // [x, y] from the head down, or on the ground's ('g'); the light is what lies in front of it. k: how much reaches them.
    const GILT = { mid: '#8f5a40', warm: '#dc9250', glow: '#f7b868', hot: '#ffe6ac' }, LINE = {
        keeper: { k: 1, soft: 38, at: [[80, -1330], [78, -1090], [44, -960], [38, -820], [32, -650], ['g', 66, -330], ['g', 116, -40]] },
        woodcutter: { k: 1, soft: 46, at: [[20, -1330], [20, -1080], [50, -930], [66, -780], [84, -600], ['g', 270, -585]] },
        girl: { k: 0.75, soft: 34, at: [[96, -1300], [96, -900], [70, -760], [84, -560], ['g', 100, -330], ['g', 110, -60]] },
        smith: { k: 0.6, soft: 40, at: [[112, -1330], [104, -960], [160, -900], [172, -700], ['g', 176, -500], ['g', 206, -200]] },
        teacher: { k: 0.5, soft: 34, at: [[96, -1330], [96, -1000], [80, -900], [76, -650], ['g', 110, -60]] }, boy: { k: 0.5, soft: 34, at: [[96, -1330], [96, -900], [84, -760], [84, -560], ['g', 100, -60]] },
    };
    const GOLD = () => (GOLD.her ??= F.person({ ...Keeper.D, coat: { ...F.MAT.COAT, ...GILT } }));
    let spare = null;
    function gild(q, w, p, k, paint) {
        const T = LINE[w.id]; if (!T || k <= 0.02) return; const m = q.getTransform(), z = Math.hypot(m.a, m.b), c = (spare ??= document.createElement('canvas')).getContext('2d', { willReadFrequently: false }), S = F.spine(p.waist ?? [-17, -632], p.neck ?? [58, -950], p.bulge ?? -4), D = (PEOPLE[w.id]?.() ?? Neighbours[w.id]).D.s;
        spare.width = q.canvas.width; spare.height = q.canvas.height; c.setTransform(m); paint(c, { ...p, L: F.light({ to: [1, 0.08], w: 1.4, cool: 0.8 }) });
        c.globalCompositeOperation = 'destination-in'; c.scale(D, D); c.filter = `blur(${T.soft * D * z}px)`; const e = T.at.map((v) => (v[0] === 'g' ? [v[1], v[2]] : S.pt(v)));
        c.beginPath(); c.moveTo(1600, -1700); c.lineTo(e[0][0], -1700); for (const v of e) c.lineTo(v[0], v[1]); c.lineTo(e.at(-1)[0], e.at(-1)[1] + (T.at.at(-1)[2] < -400 ? 0 : 200)); c.lineTo(1600, e.at(-1)[1] + (T.at.at(-1)[2] < -400 ? 0 : 200)); c.fill();
        q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = k * T.k; q.drawImage(spare, 0, 0); q.restore();
    }
    // the turn of a shovel, and where it stops: the first throw after 52.1, in the air; the smith, with the blade in the snow, and then he stands the shovel up before him; the postman, upright, when he has thrown his
    const HOLDS = 0.735, turnOf = (w, t) => { if (w.id === 'smith' || w.id === 'postman') { const stop = w.c + (w.id === 'smith' ? 1.06 : 0.64) * w.T; return { u: 0.36 + (Math.min(t, stop) - w.c) / w.T, stop }; } const u = (s) => 0.36 + (s - w.c) / w.T, k = Math.ceil(u(52.12) - HOLDS), stop = w.c + (k + HOLDS - 0.36) * w.T; return { u: Math.min(u(t), k + HOLDS), stop }; };
    // THE SMITH does not bend for a shovel: a stroke of his own, given by where the middle of each fist is, [u, far, near, waist, neck, head],
    // in front of the apron, so that both sleeves can be followed to the handle; the near shoulder hangs from the neck and goes with the arm
    const FORGE = [[0, 290, -650, 358, -440, -34, -610, 92, -924, 0.1], [0.3, 312, -566, 392, -330, -34, -600, 138, -900, 0.16], [0.42, 312, -560, 392, -322, -34, -600, 142, -898, 0.17], [0.6, 250, -650, 334, -462, -38, -606, 96, -924, 0.06], [0.69, 196, -650, 286, -612, -42, -610, 66, -936, 0], [0.78, 244, -600, 320, -726, -44, -612, 52, -942, -0.04], [0.88, 252, -655, 324, -560, -40, -610, 66, -936, 0.03], [1, 290, -650, 358, -440, -34, -610, 92, -924, 0.1]];
    const PLANT = [0, 316, -668, 300, -470, -34, -618, 70, -944, 0], SLOPE = { shN: [-122, -812], shF: [160, -880], torso: [[-40, -958], [-92, -934], [-152, -890], [-200, -834], [-228, -770], [-216, -690], [-196, -586, 1], [-20, -566], [190, -588, 1], [220, -690], [240, -790], [236, -870], [200, -936], [140, -964], [60, -958]] };
    function forge(u, plant = 0) {
        const f = frac(u), i = FORGE.findIndex((k, j) => f < (FORGE[j + 1]?.[0] ?? 2)), a = FORGE[i], b = FORGE[i + 1], e = ease(seg(f, a[0], b[0])), v = a.map((x, j) => lerp(lerp(x, b[j], e), PLANT[j], plant)), up = 60 * Math.sin(Math.PI * plant), D = Neighbours.smith.D;
        const waist = [v[5], v[6]], neck = [v[7], v[8]], q = F.spine([waist[0], waist[1] - 14], [neck[0], neck[1] - 14], -10), out = { waist, neck, bulge: -10, feet: [[-92, 0, 0], [118, 0, 0]], skirt: { back: -0.34, front: 0.24, len: 505, wind: 0.4 }, head: { rot: v[9] }, mids: [] };
        for (const [h, sh, M, kind] of [['far', SLOPE.shF, [v[1], v[2] - up], 'palm'], ['near', SLOPE.shN, [v[3], v[4] - up], 'fist']]) {      // the wrist that puts the middle of the fist there, and no further than the arm goes
            const S = q.pt(sh), [l1, l2] = [D.arm.l[0], D.arm.l[1] + 74], d = Math.hypot(M[0] - S[0], M[1] - S[1]), k = Math.min(1, 0.985 * (l1 + l2) / d), T = [S[0] + (M[0] - S[0]) * k, S[1] + (M[1] - S[1]) * k], E = F.ik(S, T, l1, l2, 1)[0], r = Math.hypot(T[0] - E[0], T[1] - E[1]);
            out[h] = { at: [T[0] - (T[0] - E[0]) / r * 74 - 40, T[1] - (T[1] - E[1]) / r * 74], s: 1, kind, rot: 0 }; out.mids.push(T);
        }
        return out;
    }
    // his jacket cut for that shoulder, only while he is painted here
    function smith(c, p) {
        const D = Neighbours.smith.D, was = { shN: D.shN, shF: D.shF, torso: D.torso, near: D.near, behind: D.behind }, bend = (q, fn) => { const r = Object.assign((z) => z.map(r.pt), q); r.pt = (v) => q.pt(fn(v)); return r; };
        Object.assign(D, SLOPE, { near(f, g, q, L, o) { was.near.call(this, f, g, bend(q, ([x, y, z]) => (y < -940 ? [x, -896 + (y + 952) * 0.4, z] : [x, y, z])), L, o); }, behind(f, g, q, L, o) { was.behind.call(this, f, g, bend(q, ([x, y, z]) => (y < -930 ? [x * 0.8, -926 + (y + 950) * 0.5, z] : [x, y, z])), L, o); } });
        try { return Neighbours.smith.pose(c, p, 'lit'); } finally { Object.assign(D, was); }
    }
    const dig = (u, id) => { if (id === 'smith') return forge(u); const p = F.act.shovel(u), f = frac(u), k = id === 'keeper' ? ease(seg(f, 0.45, 0.62)) * (1 - ease(seg(f, 0.86, 1))) : 0, far = [p.far.at[0] + 104 * k, p.far.at[1] + 26 * k], near = [p.near.at[0] + 74 * k, p.near.at[1] + 4 * k];
        // the far elbow must not come out through her back: both hands go forward on the shaft until it is inside
        if (id === 'keeper') { const D = Keeper.D, l = D.arm?.l ?? [262, 252], A = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(D.shF ?? [62, -890]); for (let i = 0; i < 30 && F.ik(A, far, l[0], l[1], 1)[0][0] < p.waist[0] - 34; i++) { far[0] += 6; near[0] += 4.6; } }
        return { ...p, far: { ...p.far, at: far }, near: { ...p.near, at: near } }; };
    // the shovel with what it carries
    const spade = (u, seed, full = true) => (c, a, b) => { F.shovel(c, a, b); const f = frac(u); if (!full || f < 0.42 || f > 0.7351) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], x = b[0] + d[0] * 268, y = b[1] + d[1] * 268; for (const [i, e, h, s] of [[0, -40, -24, 34], [1, 36, -22, 30], [2, 0, -46, 36]]) C.clod(c, x + d[0] * e, y + d[1] * e + h, s, seed + i, 0, 0.6); };
    // the smith's, let down till it stands: the lower fist slides on the shaft, and the blade reaches the ground
    const stood = (k) => (c, a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], q = lerp(l, Math.max(l, (16 - a[1]) / d[1] - 370), k); F.shovel(c, a, [a[0] + d[0] * q, a[1] + d[1] * q]); };
    const blade = (u, id) => { const p = dig(u, id), [a, b] = p.mids?.map((v) => [v[0] * 1.04, v[1] * 1.04]) ?? [[p.far.at[0] + 74, p.far.at[1]], [p.near.at[0] + 74, p.near.at[1] + 10]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) / l * 268, b[1] + (b[1] - a[1]) / l * 268]; };
    // the looks: [who, from, to, look, how far the head bends, turn, mouth]
    const GLANCE = [['baker', 50.92, 51.2, [2.6, -2.2], -0.14, 1, 'pant'], ['smith', 51.0, 51.24, [-2.6, 0.6], 0.02], ['woodcutter', 51.0, 51.24, [2.6, -0.2], -0.12], ['keeper', 51.75, 51.95, [2.6, -0.8], -0.12, 1, 'pant'], ['boy', 51.55, 51.8, [2.4, -2], -0.16], ['teacher', 51.42, 51.62, [2.2, 1], -0.02],
        ['smith', 53.55, 54.2, [5.5, -1.6], 0, -1], ['postman', 53.6, 54.2, [2.4, 1.4], 0.04], ['boy', 53.6, 54.2, [2.2, -2], -0.1]];
    const GLAD = { keeper: 53.42, smith: 53.4, baker: 53.5, postman: 53.6, teacher: 53.5, boy: 53.3 };
    const toDoor = (w, t) => ease(seg(t, 52.52 + Math.abs(w.x - 1010) / 3600, 52.72 + Math.abs(w.x - 1010) / 3600));     // the light reaches them, then they look
    function worker(w, n, t) {
        let { u, stop } = turnOf(w, t); const down = w.id === 'keeper' ? ease(seg(t, 53.02, 53.4)) : 0; u -= 0.31 * down; const plant = w.id === 'smith' ? ease(seg(t, stop, stop + 0.46)) : 0, p = plant ? forge(u, plant) : dig(u, w.id), k = toDoor(w, t), rest = Math.max(0, t - stop), y = -3 * Math.sin(rest * 5), side = w.x > 1010;
        // the face of a stroke: set on the way in, the teeth under the load, the breath with the throw; between two of them a look at whoever is next to them
        const f = frac(u), seen = GLANCE.find(([id, a, b]) => id === w.id && t >= a && t < b), late = GLAD[w.id] ?? 53.55, face = f >= 0.42 && f < 0.66 ? { bite: true, brow: 7, blink: 0.35, look: [1.6, 1.4] } : f >= 0.66 && f < 0.9 ? { mouth: 'pant', brow: -3, look: [2, -0.6] } : f >= 0.3 && f < 0.42 ? { mouth: 'shut', brow: 6, blink: 0.5, look: [1.4, 2.4] } : { mouth: 'shut', brow: 2, look: [1, 1.8] };
        const h = k > 0.5 ? (t < late ? { rot: -0.06, look: [2.4, side ? -0.6 : -0.9], mouth: 'o', brow: -5 } : { rot: -0.03, look: [2.4, side ? -0.4 : -0.5], mouth: 'smile', brow: -3, ...(seen && { rot: seen[4] ?? 0, look: seen[3], turn: seen[5] ?? 1 }) }) : seen ? { rot: p.head.rot + (seen[4] ?? 0), look: seen[3], mouth: seen[6] ?? 'smile', brow: -3, turn: seen[5] ?? 1 } : { rot: p.head.rot, ...face, ...(rest > 0 && { bite: false, mouth: 'pant', brow: 0, blink: 0 }) };
        return { ...p, t: n / 12, ...(down && { waist: [p.waist[0] - 6 * down, p.waist[1] - 6 * down] }), neck: [p.neck[0] - 14 * k - 40 * down, p.neck[1] + y - 10 * k - 26 * down], tool: plant ? stood(plant) : spade(u, w.id, down < 0.3), L: lightAt(w.x, w.y - 260, t, w.flip), baby: false, stick: false, head: { ...h, blink: k > 0.1 && k < 0.6 ? 1 : h.blink ?? 0, snow: true } };
    }
    // the woodcutter: throws his last one (51.79), stands the shovel in the snow (52.0), lets go, takes the handle (52.33), tugs, and the door comes off the ice all at once
    const POST = [[226, -655], [236, -345]];      // where it stands before him: the upper fist, and a point low on the shaft
    function woodcutter(w, n, t) {
        if (t < 51.87) return { x: w.x, p: worker(w, n, t) };
        const DS = Neighbours.woodcutter.D.s;
        if (t < 52.04) {
            const v = t < 51.95 ? 0.5 : 1, d = dig(0.8, w.id), P2 = (a, b) => a.map((q, i) => lerp(q, b[i], v)), up = 34 * Math.sin(Math.PI * v), lift = 40 * Math.sin(Math.PI * v);
            return { x: w.x, p: { ...d, t: n / 12, waist: P2(d.waist, [-12, -616]), neck: P2(d.neck, [118, -924]), far: { at: P2(d.far.at, [POST[0][0] - 74, POST[0][1] - 4]).map((q, i) => q - i * up), s: 1, kind: 'palm', rot: 0.05 }, near: { at: P2(d.near.at, [POST[0][0] - 70, POST[0][1] + 128]).map((q, i) => q - i * up), s: 1, kind: 'fist', rot: 0.05 },
                tool: (c, a, b) => { if (v === 1) return F.shovel(c, ...POST); const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; F.shovel(c, [a[0], a[1] - lift * 0.2], [a[0] + (b[0] - a[0]) / l * 300, a[1] + (b[1] - a[1]) / l * 300]); }, L: lightAt(w.x, w.y - 260, t, true), baby: false, stick: false, head: { rot: v < 1 ? 0.04 : 0.1, look: v < 1 ? [1.6, 1.4] : [2.4, -0.4], mouth: v < 1 ? 'pant' : 'shut', brow: 3, snow: true } } };
        }
        const grip = [1050, 460], x = track(t, [[52.0, w.x], [52.28, 1244], [52.42, 1244], [52.46, 1250], [52.5, 1246], [52.6, 1268], [52.75, 1286], [53, 1290]]), q = F.act.stand(), at = ([a, b]) => [(x - a) / w.s / DS - 74, (b - w.y) / w.s / DS], hold = at(grip);
        const lean = track(t, [[52.0, 60], [52.25, 84], [52.4, 60], [52.46, -14], [52.5, 40], [52.6, -60], [52.75, -20], [53, 20]]), a = ease(seg(t, 52.0, 52.3)), free = ease(seg(t, 52.58, 52.76)), fling = Math.sin(Math.PI * seg(t, 52.58, 53.05)), out = 60 * Math.sin(Math.PI * a), glad = t > 53.4;
        const nearHold = [lerp(lerp(156, hold[0] - 8, a) + out, 150 + 110 * fling, free), lerp(lerp(-527, hold[1] + 22, a), -500 - 190 * fling, free)], farHold = [lerp(lerp(152, hold[0] + 8, a) + out, 230 + 90 * fling, free), lerp(lerp(-659, hold[1] - 30, a), -520 - 240 * fling, free)];
        return { x, p: { ...q, t: n / 12, waist: [-17 + lean * 0.1, -618], neck: [58 + lean, -940 + Math.abs(lean) * 0.12], feet: [[-86, 0, 0], [104, 0, lean < 0 ? -0.18 : 0]], near: { at: nearHold, s: 1, kind: free > 0.5 ? 'flat' : 'fist', rot: 0.05 }, far: { at: farHold, s: 1, kind: free > 0.5 ? 'palm' : 'fist', rot: 0 }, L: lightAt(x, w.y - 260, t, true), head: { rot: track(t, [[52, 0.1], [52.42, 0.08], [52.48, -0.1], [52.6, -0.16], [53, -0.02]]), look: [2.2, t > 52.5 ? -0.4 : 0.6], bite: t > 52.4 && t < 52.56, mouth: t > 52.56 ? (glad ? 'smile' : 'o') : 'shut', brow: t < 52.52 ? 6 : -5, blink: t > 52.53 && t < 52.64 ? 1 : t > 52.4 && t < 52.5 ? 0.5 : 0, snow: true } } };
    }
    // THE GIRL WITH THE TWO LAMPS, hers (the near hand) and the keeper's (the far one): she gives light. The far one is held out high over the keeper's
    // back, till 51.42; at 50.6 a look at the smith's shovel going by; it gets heavy, it comes down and the other goes up (51.83), and leaning out she
    // looks past the keeper; 52.5 the door: a start, and a step (52.58 the foot goes, 52.75 it lands). An arm that is up is straight: the lamp hangs clear of it
    const STEPS = [[27, 0], [28, 5], [29, 20], [30, 36], [31, 42], [32, 44]], girlX = (w, n) => w.x + track(n, STEPS);
    function lights(w, n, t, dark) {
        const k = toDoor(w, t), e = 0.03 * Math.sin(n * 0.6), p = Girl.act.stand(), mine = (c) => { c.save(); c.rotate(0.04 + e); c.scale(1.74, 1.74); Tin.draw(c, 1, Film.flick(t, 3)); c.restore(); }, big = (c) => { c.save(); c.rotate(-0.03 - e); c.scale(1.6, 1.6); Lamp.draw(c, Film.flick(t)); c.restore(); };
        const a = track(t, [[51.5, 0], [51.83, 1], [52.8, 1], [53.2, 0.8]]), b = track(t, [[51.42, 1], [51.75, 0]]), lean = track(t, [[51.6, 0], [51.85, 1], [52.45, 1], [52.52, -0.35], [52.75, 0.5], [53.1, 0.3]]), go = n - 27, u = (girlX(w, n) - w.x) / (w.s * Girl.D.s), side = t > 50.6 && t < 50.95;
        // the feet, from where the body is: the far one steps, the near one follows
        const back = -70, front = 66, whole = 44 / (w.s * Girl.D.s), F1 = go <= 0 ? front : go === 1 ? front + 0.35 * whole - u : go === 2 ? front + 0.85 * whole - u : front + whole - u, F0 = go <= 1 ? back - (go === 1 ? u : 0) : go === 2 ? back - u : go === 3 ? back + 0.45 * whole - u : go === 4 ? back + 0.9 * whole - u : back + whole - u;
        const feet = [[F0, go === 3 ? -34 : go === 4 ? -12 : 0, go === 2 ? 0.45 : go === 3 ? 0.4 : 0], [F1, go === 1 ? -46 : go === 2 ? -30 : 0, go === 1 ? 0.1 : go === 2 ? -0.24 : 0]], bob = [0, 6, -12, 4, 0][clamp(go, 0, 4)], strain = 6 * Math.sin(n * 1.7);
        const h = k > 0.4 ? { rot: -0.08, look: [2.6, -1.6], up: 0.5, mouth: t > 53.35 ? 'grin' : 'o', brow: -5 } : side ? { rot: -0.03, turn: -1, look: [2.0, -1.4], up: 0.4, mouth: t < 50.6 ? 'shut' : 'smile', brow: -2 } : lean > 0.3 ? { rot: 0.1, look: [3, -0.8], up: 0.2, mouth: 'o', brow: -3 } : { rot: -0.02, look: [2.2, -1.6], up: 0.4, mouth: 'pant', brow: 1 };
        return { ...p, shawl: true, t: n / 12, feet, waist: [-12 + 16 * lean, -540 + bob], neck: [30 + 74 * lean + (side ? -16 : 0), -816 + 2 * Math.sin(n * 0.5) + 14 * Math.abs(lean) + bob], near: { at: [lerp(-190, -400, a), lerp(-470, -1066, a) + strain * a], s: a > 0.5 ? -1 : 1, kind: 'fist', rot: 0.1, hold: mine }, far: { at: [lerp(216, 392, b), lerp(-490, -1070, b) + strain * b], s: 1, kind: 'fist', hold: big }, glow: 1, L: dark ? null : lightAt(w.x, w.y - 180, t, false, true), head: { ...h, blink: n === 11 || n === 27 || n === 38 ? 1 : 0 } };
    }
    // the light of the two, on the picture
    const lampsAt = (t) => { const w = ROW.find((v) => v.id === 'girl'), n = Math.floor((t - T0) * 12 + 1e-6), p = lights(w, n, T0 + n / 12, true), S = w.s * Girl.D.s, X = girlX(w, n); return [p.near, p.far].map((h) => [X + h.at[0] * S, w.y + (h.at[1] + 150) * S]); };
    const PEOPLE = { keeper: () => Keeper, girl: () => Girl };
    // the near snow over the soles: each boot stands IN it. feet: of the pose; S: units to the picture; own: how warm the light is there
    function ankles(c, x, y, d, S, feet, seed, lit, own) {
        for (const [i, [fx, fy]] of feet.entries()) { if (fy < -14) continue; const X = x + d * fx * S, Y = y + (fy + 22) * S; C.sink(c, 'D3', [[-26, 17], [4, 18], [36, 18], [66, 16]].map(([u, r], j) => [X + d * u * S, Y + (d < 0 ? 3 : 6.5) + 2 * Math.sin(seed * 3 + i * 5 + j * 2.4), r]), lit); for (const [u, v, q] of [[-52, 4, 4.2], [88, 6, 5], [104, 11, 3]]) C.clod(c, X + d * u * S, Y - 3 + v * 0.6, q * (0.8 + 0.4 * Math.sin(seed + i * 3 + u)), 'f' + seed + i + u, 0, own); }
    }
    // teeth set against a weight, over the mouth of the cast: [x, y, half width] in the head's frame ((0, 0) = the chin)
    const JAW = { postman: [18, -46, 17], baker: [26, -51, 21], smith: [30, -27, 20], teacher: [20, -50, 13], woodcutter: [28, -52, 18], boy: [24, -45, 19], keeper: [24, -39, 23] };
    function bite(g, [x, y, w]) {
        P.form(g, [[x - w - 3, y - 3, 1], [x - w * 0.5, y - 9.5], [x + 1, y - 9], [x + w * 0.55, y - 10], [x + w + 2, y - 5, 1], [x + w * 0.9, y + 6], [x + w * 0.3, y + 11.5], [x - w * 0.5, y + 11], [x - w - 1, y + 6]], { fill: '#8f4a44', grain: 0.1, layers: [{ edge: [5, 3], blur: 3, color: '#dc8a68', a: 0.7 }, { edge: [-6, 0], blur: 4, color: '#5e2736', a: 0.8 }] });
        const T = [[x - w + 2, y - 2, 1], [x - w * 0.4, y - 5.5], [x + w * 0.5, y - 5.5], [x + w - 2, y - 3, 1], [x + w * 0.75, y + 4.5], [x, y + 7], [x - w * 0.8, y + 4.5]]; P.form(g, T, { fill: '#eadfc6', grain: 0.08, layers: [{ edge: [5, 2], blur: 2.5, color: '#8c6f68', a: 0.8 }, { edge: [-4, 0], blur: 2, color: '#7a5a58', a: 0.7 }] });
        g.save(); g.clip(P.shape(T)); P.line(g, [[x - w, y + 0.6], [x, y + 1.6], [x + w, y - 0.4]], 1.7, '#4a2028', 0.95, 0.8, 0.8); for (let i = -2; i <= 2; i++) P.line(g, [[x + i * w * 0.34, y - 7], [x + i * w * 0.34 + 0.6, y + 8]], 1.1, '#6a4444', 0.7, 0.8, 0.8); g.restore();
        P.line(g, [[x - w - 9, y - 9], [x - w - 12, y - 1], [x - w - 8, y + 8]], 1.9, '#6d3038', 0.7, 0.5, 0); P.line(g, [[x + w + 6, y - 9], [x + w + 9, y - 2], [x + w + 6, y + 6]], 1.7, '#6d3038', 0.6, 0.5, 0);
    }
    const biting = (w, p, fn) => { const D = (PEOPLE[w.id]?.() ?? Neighbours[w.id]).D; if (!p.head.bite) return fn(); const head = D.head; D.head = function (g, h, m) { head.call(this, g, h, m); if (m !== 'line') bite(g, JAW[w.id]); }; try { return fn(); } finally { D.head = head; } };
    const HELD = {};      // where the two fists of a drawing had the shaft (each drawing always writes the same)
    function folk(c, n0, t0, lit) {
        for (const w of ROW) {
            // whoever has stopped only breathes: a new drawing every third one
            const still = w.id === 'keeper' ? 53.45 : w.id === 'woodcutter' ? 53.05 : w.id === 'girl' ? 99 : Math.max(turnOf(w, 0).stop, 52.8) + 0.1, n = t0 > still ? Math.floor(n0 / 3) * 3 : n0, t = T0 + n / 12;
            const W = w.id === 'woodcutter' ? woodcutter(w, n, t) : { x: w.id === 'girl' ? girlX(w, n) : w.x, p: w.id === 'girl' ? lights(w, n, t) : worker(w, n, t) }, who = PEOPLE[w.id]?.() ?? Neighbours[w.id];
            const shade = (v, x) => P.dot(c, x + (v.flip ? 14 : -14), v.y + 2, 66, 7, 0, '#0a203a88'); if (w.id === 'postman') { const v = ROW.find((q) => q.id === 'smith'); shade(v, v.x); }      // the smith's lies on the ground, under the blades that go in between his feet
            if (w.id !== 'smith') shade(w, W.x); const S = w.s * who.D.s, warm = w.x < 860 ? 0.85 : 0.3 + 0.45 * opened(t); if (w.id === 'woodcutter' && t >= 52.04) { put(c, w.x, w.y, S, (q) => F.shovel(q, ...POST), true); blunt(c, w.x - (POST[1][0] + 12) * S, w.y, S, lit, warm, 1); }
            // two of them dig between the smith's boots: what of the blade is under the ground is not seen
            const into = w.id === 'baker' || w.id === 'postman', tool = W.p.tool; if (into) W.p.tool = (q, a, b) => { HELD[w.id + n] = [[...a], [...b]]; tool(q, a, b); };
            kept(c, 'p' + w.id, 'n' + n, [W.x - 330, w.y - 620, 660, 690], (k) => { put(k, W.x, w.y, w.s, (q) => { const paint = (e, p) => biting(w, p, () => (w.id === 'smith' ? smith(e, p) : who.pose(e, p, 'lit'))); paint(q, W.p); gild(q, w, W.p, Math.min(1, opened(t) * 1.1), w.id === 'keeper' ? (e, p) => GOLD().pose(e, p, 'lit') : paint); }, w.flip);
                if (into) { k.save(); k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#000'; const x = w.x + 320 * S, y = w.y + 3; k.fill(P.shape([[x, y + 90, 1], [x, y, 1], ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [x + 14 * i, y + 1.6 * Math.sin(i * 2.1)]), [x + 260, y, 1], [x + 260, y + 90, 1]])); k.restore(); } }, 1.05);
            // … and the snow it has pushed up where it goes in
            if (into) { const [a, b] = HELD[w.id + n], dy = (b[1] - a[1]) / Math.hypot(b[0] - a[0], b[1] - a[1]), top = w.y + 3, X = w.x + (b[0] + (b[0] - a[0]) / (b[1] - a[1]) * (3 / S - b[1])) * S, half = 68 * S / dy;
                if (dy > 0.3 && w.y + (b[1] + 340 * dy) * S > top + 3) { C.sink(c, 'D3', [-0.8, -0.27, 0.27, 0.8].map((q, i) => [X + q * half, top + 12 + 1.5 * Math.sin(i * 2.3), 15]), lit); for (const [i, q, r] of [[0, -1.1, 3.4], [1, -0.5, 2.4], [2, 0.4, 2.8], [3, 1.05, 4]]) C.clod(c, X + q * half, top + 1 + 2 * Math.sin(i * 2), r, 'bk' + w.id + i, 0, warm); } }
            // the shovels that have stopped, each with its edge in the snow
            if (w.id === 'smith' && t > 52.26) { const [p, q] = W.p.mids; blunt(c, w.x + (p[0] + (q[0] - p[0]) / (q[1] - p[1]) * (16 - p[1])) * S, w.y, S, lit, warm, 2); }
            if ((w.id === 'keeper' && t > 53.38) || (w.id === 'postman' && t > 52.66)) { const f = W.p.far.at, m = W.p.near.at, d = [m[0] - f[0], m[1] + 10 - f[1]], l = Math.hypot(...d), e = [m[0] + 74 + d[0] / l * 352, m[1] + 10 + d[1] / l * 352]; edge(c, w.x + e[0] * S, w.y + e[1] * S, [-d[1] / l, d[0] / l], S, lit, warm, w.id === 'keeper' ? 3 : 4); }
            if (w.id === 'woodcutter' && t >= 51.99 && t < 52.04) blunt(c, w.x - (POST[1][0] + 12) * S, w.y, S, lit, warm, 1);
            ankles(c, W.x, w.y, w.flip ? -1 : 1, S, W.p.feet, w.x % 7, lit, warm);
        }
    }
    // the blade of a shovel that stands in the snow: the ground over its edge, and what it has pushed up
    function blunt(c, x, y, S, lit, warm, seed) { C.sink(c, 'D3', [[x - 20, y + 12, 21], [x, y + 14, 22], [x + 20, y + 12, 21]], lit); for (let i = 0; i < 5; i++) C.clod(c, x - 25 + 12 * i, y + 3 + 3 * Math.sin(i * 2.1 + seed), 3.4 + 2 * Math.sin(i * 1.7 + seed), 'bl' + seed + i, 0, warm); }
    // … and one that rests on it aslant: n runs along its edge
    function edge(c, x, y, n, S, lit, warm, seed) { C.sink(c, 'D3', [-46, -16, 16, 46].map((u) => [x + n[0] * u * S, y + n[1] * u * S + 9, 15]), lit); for (const [u, q] of [[-58, 4], [-22, 2.6], [30, 3.4], [66, 4.6]]) C.clod(c, x + n[0] * u * S, y + n[1] * u * S - 1, q, 'ed' + seed + u, 0, warm); }
    // where the mouth of each is at t, on the picture: the breath starts before it
    const mouth = (w, t) => { const n = Math.floor((t - T0) * 12 + 1e-6), d = w.flip ? -1 : 1, W = w.id === 'woodcutter' ? woodcutter(w, n, t) : { x: w.x, p: w.id === 'girl' ? null : worker(w, n, t) }; if (!W.p) return [w.x + 62, w.y - 250 * w.s / 0.362]; const s = w.s * (PEOPLE[w.id]?.() ?? Neighbours[w.id]).D.s; return [W.x + d * (W.p.neck[0] + 128) * s, w.y + (W.p.neck[1] + 26) * s]; };
    // the conductor and the child, inside the door and on its steps. In the units of the cast, from the floor of the door
    const FLOOR = C.CAM.D3.p(0.2, 0, -0.06), CS = C.CAM.D3.near(0.2, 0) * 1.75 / 1190, STEP = [C.CAM.D3.p(-0.14, 0, 0), C.CAM.D3.p(-0.12, -0.27, 0.16), C.CAM.D3.p(-0.12, -0.56, 0.36)];
    const inner = (flip, w = 1) => { const L = F.light({ to: [0.1, -1], w, cool: 0.15 }); return flip ? F.flip(L) : L; };
    const down = (t) => ease(seg(t, 53.62, 53.86)), KS = CS * Passengers.child.D.s, QS = CS * Passengers.conductor.D.s;
    const kidAt = (t) => { const a = ease(seg(t, 53.0, 53.34)), d = down(t); return [lerp(lerp(1034, STEP[0][0] - 24, a), STEP[1][0] - 42, d), lerp(STEP[0][1], STEP[1][1], d) - 12 * Math.sin(Math.PI * d)]; };
    // where the two hands meet, on the picture: the glove hardly moves, it is the child who goes down
    const meet = (t) => { const [x] = kidAt(t); return [x + 50 + 12 * down(t), lerp(STEP[0][1] - 146, STEP[1][1] - 194, down(t))]; };
    // the wrist of an arm that comes from S so that the mitten is at M (both on the picture)
    const wrist = (S, M, o, q, flip) => { const d = Math.hypot(M[0] - S[0], M[1] - S[1]) || 1, x = M[0] - (M[0] - S[0]) / d * 62 * q, y = M[1] - (M[1] - S[1]) / d * 62 * q; return [(flip ? o[0] - x : x - o[0]) / q, (y - o[1]) / q]; };
    function conductor(c, n, t) {
        const k = ease(seg(t, 53.0, 53.3)), x = track(t, [[52.5, FLOOR[0] - 10], [52.9, FLOOR[0] + 30]]), to = wrist([x - 34, FLOOR[1] - 224], meet(Math.max(t, 53.34)).map((v, i) => v + [9, -9][i] * down(t)), [x, FLOOR[1]], QS, true), p = Passengers.handDown(k, { to }), push = 1 - ease(seg(t, 52.62, 52.95));
        put(c, x, FLOOR[1], CS, (g) => Passengers.conductor.pose(g, { ...p, t: n / 12, far: push > 0.02 ? { at: [lerp(150, 330, push), lerp(-640, -760, push)], s: 1, kind: 'flat', rot: -0.2 } : p.far, L: inner(true, 1.05), head: { ...p.head, look: k > 0.3 ? [2, 1.8] : [2.2, 0.2], blink: n === 33 ? 1 : 0 } }, 'lit'), true);
    }
    function child(c, n, t) {
        const [x, y] = kidAt(t), k = ease(seg(t, 53.34, 53.52)), d = seg(t, 53.62, 53.86), s = CS, up = Math.sin(Math.PI * d), base = Passengers.wipe(1);
        put(c, x, y, s, (q) => Passengers.child.pose(q, { ...base, t: n / 12, neck: [44 + 12 * d, -946 + 14 * d], feet: [[-46 - 20 * d, -20 * up, 0], [80 + 10 * d, 40 * up, 0.3 * up]], horse: 'far', near: { at: F.u.lp([60, -620], wrist([x + 8, y - 150], meet(t), [x, y], KS), k), s: 1, kind: k > 0.4 ? 'flat' : 'hang', rot: k > 0.4 ? 0.25 : 0 }, L: inner(false, 0.9), head: { rot: 0.04, scarf: false, ...(t < 53.16 ? { look: [-3, 0.6] } : t < 53.45 ? { turn: -1, look: [3.4, 0.4], rot: 0.02 } : t < 53.6 ? { look: [3, -2.4] } : t < 53.86 ? { look: [-1.5, 2.8] } : { turn: -1, look: [3, -0.4] }), mouth: t > 53.8 ? 'smile' : 'shut', brow: -5, blink: n === 40 ? 1 : 0 } }, 'lit'));
    }

    // seven drawings, [the child, the violinist]: the eyes, two words, a nod, and under the sill
    const TELL = [[{ look: [5.4, -0.6], rot: 0.04, dx: 4 }, { look: [-2, 1], rot: 0.02 }], [{ look: [5.8, -1.8], rot: 0.14, mouth: 'o', brow: -7, dx: 14}, { look: [-3.2, 1.6], rot: 0.08, blink: -0.3, brow: -3 }], [{ look: [5.8, -1.8], rot: 0.08, mouth: 'pant', brow: -7, dx: 16, drop: -5}, { look: [-3.6, 2], rot: 0.16, blink: -0.5, brow: -6 }], [{ look: [5.4, -0.6], rot: 0.2, mouth: 'smile', brow: -5, dx: 18, drop: 7}, { look: [-3.6, 2.4], rot: 0.2, blink: -0.4, mouth: 'smile', brow: -4 }],
        [{ look: [5, 3], rot: 0.24, dx: 26, drop: 46, mouth: 'smile'}, { look: [-3.4, 3.6], rot: 0.26, blink: -0.3, mouth: 'smile', brow: -3 }], [{ look: [5, 4], rot: 0.28, dx: 34, drop: 140 }, { look: [-3, 4.8], rot: 0.33, mouth: 'smile', brow: -2 }], [{ look: [5, 4], rot: 0.28, dx: 40, drop: 270 }, { look: [-2.4, 5.4], rot: 0.36, mouth: 'smile', brow: -2 }]];
    root.Shots.D3 = (g, t, env) => {
        const id = 'D3', n = Math.floor((t - T0) * 12 + 1e-6), tw = T0 + n / 12, u = seg(t, 50, 54.2), storm = Film.storm(t), { dug } = C.dig(id, tw), open = opened(t), z = 1 + 0.06 * u;
        const G = lampsAt(t), iron = [[STAND[0][0], 690, 390, 1], [650, 660, 430, 1], [STAND[1][0] - 40, 500, 330, 1]], snow = [[STAND[0][0], 780, 330, 1], [646, 800, 400, 1], [STAND[1][0] - 20, 590, 330, 1]];
        g.save(); camera(g, 1010, 540, z, -16 * u, 0);
        C.back(g, id); C.smoke(g, t, id, 0.8); const m = Math.min(n - 20, 7), after = t > 52.6;
        // 51.92 the child leaves the glass and says it to the violinist; 52.25 goes down under the sill, and that head follows him. What he had wiped stays open
        windows(g, id, t, n, { key: 'D' + (after ? 1 : 0), res: 0.42, look: after ? [2.8, 0.6] : [1.6, 1.8], glad: after, gone: m > 6, palm: m < 1, violin: { ...NEAR, look: [1.6, 1.8], blink: n % 41 === 9 ? 1 : -0.3 }, ...(m >= 0 && { kid: TELL[Math.min(6, m)][0], violin: m < 7 ? { ...NEAR, ...TELL[m][1] } : { ...NEAR, look: after ? [2.8, 0.6] : [-1.5, 3], mouth: 'smile', rot: n < 30 ? 0.2 : 0.04 } }) });
        C.side(g, id, iron);
        C.halo(g, t, id); C.leak(g, t, id, 0.8);
        C.door(g, id, open, 0.45);
        C.drift(g, dug, id, snow); C.near(g, id, snow); C.spill(g, id, open);
        // the ice round the door breaks
        C.toss(g, t - 52.5, { x: 1100, y: 380, vx: 40, vy: -60, n: 6, size: 8, spread: 60, dust: 0.5, ground: 800, warm: 1, seed: 'ice', g: 2600 }); C.toss(g, t - 52.52, { x: 950, y: 262, vx: 10, vy: -40, n: 7, size: 11, spread: 110, dust: 0.5, ground: 800, warm: 1, seed: 'ice2', g: 2600 });
        if (open > 0.04) { g.save(); g.clip(C.doorway(id)); kept(g, 'inside', 'n' + n, [900, 220, 260, 500], (c) => { if (tw >= 53 && tw < 53.7) child(c, n, tw); conductor(c, n, tw); }, 1.1); g.restore(); if (open < 0.75) C.door(g, id, open, 0.45); }
        if (tw >= 53.7) kept(g, 'steps', 'n' + n, [880, 380, 240, 420], (c) => child(c, n, tw), 1.1);
        crook(g); g.save(); g.translate(...HOOK); g.rotate(0.022 * Math.sin(t * 2.3)); g.translate(-HOOK[0], -HOOK[1]); C.lantern(g, ...STAND[1], t, 1, 1, false); g.restore();
        // snow in the air: each load leaves the blade where the blade is, goes up over the heads and comes down behind the row: never before a face
        for (const w of ROW) if (w.c) for (let k = -1; k < 3; k++) { const out = w.c + (k + 0.735 - 0.36) * w.T, { stop } = turnOf(w, t); if (out > stop - 0.01 || (w.id === 'woodcutter' && out > 51.9)) continue; const b = blade(0.735, w.id), d = w.flip ? -1 : 1;
            C.toss(g, t - out, { x: w.x + d * b[0] * w.s, y: w.y + b[1] * w.s - 14, vx: (d * ({ smith: -560, keeper: -150 }[w.id] ?? -330) + 50 * Math.sin(w.x + k)) * w.s / 0.361, vy: (-1040 - 90 * Math.sin(w.x * 3 + k)) * (w.s / 0.361) ** 0.5, n: 9, size: 12, spread: 100, ground: w.y - 8, warm: 0.65, seed: w.id + k }); }
        const enter = (own) => { for (const w of ROW) if (w.c && own === ['keeper', 'woodcutter', 'smith', 'boy'].includes(w.id)) for (let k = -1; k < 3; k++) { const into = w.c + k * w.T, { stop } = turnOf(w, t), d = w.flip ? -1 : 1, e = blade(0.36, w.id); if (into < stop && !(w.id === 'woodcutter' && into > 51.9)) C.toss(g, t - into, { x: w.x + d * e[0] * w.s, y: w.y + e[1] * w.s, vx: d * 30, vy: -190, n: 3, size: 6, ground: w.y + 4, warm: 0.6, seed: 'i' + w.id + k }); } };     // a blade goes in: those at the wall behind everybody
        enter(false);
        // breath: born before the mouth, and behind everybody, so that it veils nobody's face
        const puff = (w, a, q) => { if (t >= a && t < a + 1) { const [x, y] = mouth(w, a); C.breath(g, t - a, x, y, w.flip ? -1 : 1, q * w.s / 0.5, w.id + a.toFixed(2)); } };
        ROW.forEach((w, i) => { if (w.c) for (let k = -1; k < 3; k++) { const out = w.c + (k + 0.7 - 0.36) * w.T; if (out > 50.2 && out < Math.min(turnOf(w, t).stop, w.id === 'woodcutter' ? 51.9 : 99)) puff(w, out, 1.05); } else puff(w, 51.4, 0.62); for (const a of [52.75 + i * 0.05, 53.6 + i * 0.04]) puff(w, a, 0.62); });
        const box = [-60, 260, 1720, 680]; kept(g, 'folk', 'n' + n, box, (c) => folk(c, n, tw, snow), 1.05);
        for (const [x, y] of G) Film.lantern(g, x, y, 230, 0.3 * Film.flick(t, x)); C.lantern(g, ...STAND[0], t, 0, 1, false); C.sink(g, id, [[STAND[0][0] - 25, STAND[0][1] + 7, 21], [STAND[0][0], STAND[0][1] + 11, 22], [STAND[0][0] + 25, STAND[0][1] + 8, 21]], snow);
        enter(true);
        { const w = ROW.find((v) => v.id === 'keeper'), b = blade(0.68, 'keeper'); C.toss(g, t - 53.12, { x: w.x + b[0] * w.s, y: w.y + b[1] * w.s, vx: 40, vy: 10, n: 7, size: 11, dust: 0.35, ground: w.y + 10, warm: 0.8, seed: 'let' }); }
        // the last crumbs off the woodcutter's blade as it is tipped, and the blade in the snow (52.0)
        { const w = ROW.find((v) => v.id === 'woodcutter'), S = w.s * Neighbours.woodcutter.D.s; C.toss(g, t - 51.88, { x: w.x - 330 * S, y: w.y - 330 * S, vx: -30, vy: 60, n: 6, size: 8, spread: 60, dust: 0.5, ground: w.y + 4, warm: 0.6, seed: 'tip' }); C.toss(g, t - 52.0, { x: w.x - (POST[1][0] + 12) * S, y: w.y, vx: 0, vy: -220, n: 6, size: 6, spread: 90, dust: 0.4, ground: w.y + 8, warm: 0.5, seed: 'post' }); }
        C.powder(g, t, id, storm); g.restore();
        Film.snow(g, t, env, { wind: storm, fall: 0.75, n: 280, warm: [[1010 - 16 * u, 560, 420 * open], [646, 700, 220]] });
        g.save(); camera(g, 1010, 540, 1 + 0.1 * u, -30 * u, 0); C.front(g, id); g.restore();
    };
})(window);
