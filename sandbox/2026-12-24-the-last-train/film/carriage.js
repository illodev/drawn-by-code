// B4 · 24–28.5 s · she digs, and the wind puts it back.   D3 · 50.25–54 s · the same place, eight people and light.
// Set: set/carriage.js. Everybody is drawn on twos (12 drawings a second); the camera, the snow and the light move on ones.
//
// B4, EXPOSURE (drawing n; film second = 24 + n / 12). A handful is 9 drawings: 0 the hands go IN (24, 24.75, 25.5, 26.25, 27) ·
//   1 deep · 2–3 scooped · 4 pulled · 5 thrown behind her · 6 follow through · 7–8 over the top and down again.
//   n  0  24.00  first handful, already in. She believes it. The hole opens
//   n  9  24.75  second: deeper, the shoulders in it. The hole is at its best; powder has begun to run into it
//   n 18  25.50  third: faster than her arms can go. What she wins is less than what falls
//   n 27  26.25  fourth: fury. The teeth. The right side slides in behind her hands
//   n 36  27.00  fifth: in up to the elbows … n 38 27.17 and she leaves them there. She sees it close
//   n 40–43      sits back on her heels, the mittens come to her thighs. Breath. (27.33, 27.92)
//   n 41  27.42  behind the glass of the door somebody: a shadow, then a glove flat on the frost
//   n 44  27.67  the eyes go up; n 45–46 the head after them: 27.75 she sees the glove
//   n 48  28.00  the eyes leave it, far to the left; a blink; n 49 the head goes round over the shoulder: the village
//   n 52  28.33  she has decided: the weight forward, a hand on the knee, up. Cut on the move (C1: she runs, right → left)
// DEPTH: back · smoke · windows and who is in them · side · door · the shadow behind its glass · halo · steam · drift · powder that
//   pours into the hole · near ground · her lamp · she · snow over her hands · the lip before her knees · what she throws · breath · gusts · snow · trunks
//
// D3, EXPOSURE (n; 50.25 + n / 12). Each digs in a time of their own; the blade goes in where it is heard:
//   50.25 smith · 50.63 baker · 51 keeper · 51.38 woodcutter · 51.75 postman, and the smith for the second time · 52.12 keeper, the last one
//   51.84  the smith leaves it there and stands his shovel up before him (52.3)
//   51.95  the woodcutter lets his shovel stand and goes for the handle · 52.33 he has it · 52.42 a tug: it sticks · 52.5 it GIVES
//   52.5   the gold falls on what each has turned to the door (gild; the rest stays by night), and they look · 52.3–52.7 the frost closes on the child's window
//   52.58  inside, the conductor, very straight, a hand to the side · 53.0 he holds out his arm
//   53.1   from behind his coat, the child of the window · 53.5 the mitten in the glove · 53.7 the first step down
//   53.1   the keeper lets her shovel down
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
        put(c, x, B.sit[id], B.s, (q) => Passengers[id].pose(q, { t: n / 12, ...sit, neck: [sit.neck[0], sit.neck[1] + 2.5 * Math.sin(n * 0.26 + seed)], case: id === 'violinist', L: flip ? F.flip(L) : L, head: { rot: o.rot ?? 0.02, look: [flip ? -look[0] : look[0], look[1]], blink: bl ? 1 : 0, mouth: o.mouth ?? 'shut', brow: o.brow ?? 0, ...(o.bare && { cap: false, hat: false }) } }, 'lit'), flip);
    }
    const kid = (c, n, o = {}) => put(c, C.HOLE.x - 65, C.BODY.seat, C.BODY.s, (q) => { const p = Passengers.wipe(1, { at: C.wipeAt(), rest: [286, -800] }); return Passengers.child.pose(q, { t: n / 12, ...p, L: F.light({ to: [0.25, -1], w: 1, cool: 0 }), head: { ...p.head, look: o.look ?? [2.4, 1.6], blink: (n % 31) === 4 ? 1 : 0, mouth: 'shut' } }, 'lit'); });
    function riders(n, o) {
        const m = Math.floor(n / 3) * 3, one = (v, fn) => (c) => kept(c, 'ride' + v + (v === 1 && o.gone ? 'alone' : ''), o.key + (v === 1 ? n : m), [-300, -780, 600, 800], (q) => fn(q, v === 1 ? n : m), o.res), look = o.look;
        return {
            0: one(0, (c, k) => { rider(c, 'couple1', -146, false, k, { look, bare: true }); rider(c, 'couple2', 108, true, k, { look, bare: true, mouth: o.glad ? 'smile' : 'shut' }); }),
            1: one(1, (c, k) => { rider(c, 'violinist', 226, true, k, { look, bare: true }); if (!o.gone) kid(c, k, { look }); }),
            2: one(2, (c, k) => rider(c, 'nurse', -70, false, k, { look })), 4: one(4, (c, k) => rider(c, 'sailor', -110, false, k, { look })), 5: one(5, (c, k) => rider(c, 'merchant', 150, true, k, { look, brow: 3 })),
        };
    }
    const windows = (g, id, t, n, o) => { const R = riders(n, o); C.windows(g, id, Object.fromEntries([0, 1, 2, 3, 4, 5].map((v) => [v, { wipe: v === 1 && !o.gone ? 0.85 : 0, people: R[v], light: C.breathe(t, v) }]))); };

    // ================================================================= B4
    const HER = { x: 628, y: 850, s: 0.54 }, LAMP = [1104, 632];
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
        if (n < 38) {
            const [i, j] = inn(n), [i2, j2] = inn(n - 1), k = FURY[i];
            near = j < 5 || j > 6 ? HAND[j] : more(HAND[j], [-26, -640], 0.86 + 0.045 * Math.min(i, 3)); far = more(FAR[j2], [420, -440], j2 < 3 ? 1 : FURY[i2]);
            neck = more(NECK[j], [140, -615], k); waist = more(WAIST[j], [-22, -345], k);
            rot = [0.12, 0.2, 0.16, 0.1, 0.02, -0.06, -0.08, 0.0, 0.06][j] + 0.06; look = [[1.6, 2.2], [1.4, 2.6], [1.4, 2.6], [1.6, 2.4], [2.2, 2.0], [2.6, 1.8], [2.6, 1.6], [2.4, 1.8], [2, 2]][j];
            tail = [0.3, 0.55, 0.1, -0.35, -0.55, -0.3, 0.1, 0.4, 0.35][j] * k; brow = 2 + i * 2.1; mouth = j < 2 && i > 0 ? 'shut' : 'pant'; blink = j === 1 && i > 1 ? 0.85 : 0.1 + 0.07 * i;
        } else {
            near = [...track(n, [[38, [500, -424]], [39, [490, -414]], [41, [280, -350]], [43, [58, -246]], [51, [54, -246]], [53, [96, -262]]]), track(n, [[38, 0.55], [43, 1.0]])];
            far = [...track(n, [[38, [552, -444]], [40, [530, -430]], [42, [320, -340]], [44, [122, -240]], [51, [118, -240]], [53, [170, -280]]]), track(n, [[38, 0.55], [44, 0.95]])];
            const heave = [0, -7, -12, -8, 0, 5, 2, -4, -8, -5, 0, 3][Math.max(0, n - 42) % 12];
            neck = track(n, [[38, [250, -556]], [39, [246, -550]], [41, [160, -622]], [43, [84, -684]], [46, [62, -700]], [48, [62, -698]], [49, [40, -704]], [50, [44, -694]], [52, [76, -726]], [53, [104, -762]], [54, [124, -792]]]); neck = [neck[0], neck[1] + heave * (n < 51 ? 1 : 0.3)];
            waist = track(n, [[38, [0, -333]], [43, [-46, -344]], [50, [-44, -346]], [52, [-26, -376]], [53, [-6, -416]], [54, [6, -446]]]);
            rot = track(n, [[38, 0.3], [41, 0.26], [44, 0.1], [46, -0.32], [48, -0.3], [49, -0.02], [50, 0.02], [52, 0.0], [53, 0.12]]);
            look = step(n, [[38, [1.4, 2.6]], [42, [1.6, 1.8]], [44, [2.2, -2.2]], [45, [2.0, -2.6]], [46, [1.8, -2.6]], [48, [-2.8, -0.6]], [49, [1.6, 0]], [50, [2.8, -0.4]], [52, [2.8, 0]]]);
            tail = step(n, [[38, 0.3], [40, 0], [41, -0.35], [43, -0.15], [44, 0], [45, 0.25], [46, 0.35], [47, 0.1], [49, -0.5], [50, 0.45], [51, 0.1], [52, -0.2], [53, -0.4]]);
            brow = step(n, [[38, 2], [40, -2], [44, -4], [46, -6], [49, -3], [50, -5], [52, 2]]); mouth = step(n, [[38, 'shut'], [40, 'pant'], [46, 'o'], [48, 'o'], [50, 'pant'], [52, 'shut']]); blink = step(n, [[38, 0], [39, 0.5], [40, 0], [48, 0.5], [49, 1], [50, 0]]); turn = n >= 49 ? -1 : 1;
        }
        const w = n < 44 ? 1.15 : track(n, [[44, 1.1], [50, 0.8]]);
        return { lower: 'kneel', knees: 60, t: n / 12, L: F.light({ to: [0.92, 0.32], w, cool: 0.9, from: [-0.7, -0.6] }), waist, neck: [neck[0], neck[1] + breath], bulge: n < 42 ? -26 : -14, near: { at: near.slice(0, 2), s: 1, kind: 'flat', rot: near[2], abs: true }, far: { at: far.slice(0, 2), s: 1, kind: 'flat', rot: far[2], abs: true }, head: { rot, look, tail, brow, mouth, blink, turn, snow: true } };
    }
    // a point of her pose, on the picture
    const hers = ([x, y]) => [HER.x + x * HER.s, HER.y + y * HER.s];
    const mouthOf = (n) => { const p = digger(n), d = p.head.turn; return hers([p.neck[0] + (d > 0 ? 112 : -96), p.neck[1] + 6]); };

    // the man behind the door's glass: a shadow that comes up to it, and a glove
    function glove(q, k) {
        q.save(); q.translate(153, -418 + 12 * (1 - k)); q.rotate(0.12); q.scale(1.25, 1.25); const M = '#e9dcc4', S = '#a87448';
        const hand = [[-8, 12, 1], [-9, 2], [-10, -5], [-10.5, -15], [-9, -19], [-7, -15], [-6.2, -8], [-5.6, -20], [-3.6, -24.5], [-1.6, -20], [-1.6, -9], [-0.4, -21], [1.8, -25], [3.8, -20.5], [3, -8.5], [4.6, -17], [6.8, -20], [8.4, -16.5], [7.4, -5], [8, 0], [12.5, -5.5], [15.4, -5.6], [15, -2], [9.6, 6.4], [7.5, 12, 1]];
        P.form(q, hand, { fill: M, grain: 0.1, dot: 0.5, layers: [{ edge: [-2, -2], blur: 1.4, color: S, a: 0.75 }, { mass: P.ell(-1, 3, 6.2, 4.4), blur: 1.4, color: '#fff6e0', a: 0.9 }, { edge: [0.8, 0.8], blur: 0.4, color: '#fffdf2', a: 0.7 }] });
q.restore();
    }
    const cuff = (q, k) => { q.save(); q.translate(153, -418 + 12 * (1 - k)); q.rotate(0.12); q.scale(1.25, 1.25); q.fillStyle = '#4a2136'; q.fill(P.shape([[-9, 11, 1], [9, 11, 1], [15, 46], [22, 110, 1], [-22, 110, 1], [-14, 46]])); q.fillStyle = '#b9803a'; q.fill(P.shape([[-9, 10, 1], [9, 10, 1], [10, 16, 1], [-10, 16, 1]])); q.restore(); };
    const warden = (q, n, k) => put(q, 80 - 22 * (1 - k), 0, 0.441 * 1.12, (c) => Passengers.conductor.pose(c, { t: n / 12, ...F.act.stand(), L: F.light({ to: [-0.4, -0.6], w: 0.5, cool: 0 }), head: { rot: 0.02, look: [-1.6, 1.6], mouth: 'shut' } }, 'lit'));

    root.Shots.B4 = (g, t, env) => {
        const id = 'B4', n = Math.floor((t - 24) * 12 + 1e-6), u = seg(t, 23.6, 28.7), storm = Film.storm(t), { dug, wind } = C.dig(id, 24 + n / 12), fl = Film.flick(t), z = 1.0 + 0.07 * u;
        const iron = [[LAMP[0] - 20, 600, 330, 1]], snow = [[LAMP[0] - 40, 690, 350 + 140 * (fl - 1), 1]];
        g.save(); camera(g, 860, 560, z, -10 * u, 6 * u);
        C.back(g, id); C.smoke(g, t, id, 0.8); windows(g, id, t, n, { key: 'B', res: 0.5, look: [1.8, 1.4] }); C.side(g, id, iron); C.door(g, id, 0, 0.35);
        const seen = ease(seg(n, 39, 43)); if (seen > 0) C.behindDoor(g, id, { soft: (q) => { warden(q, n, seen); if (n >= 42) cuff(q, seg(n, 42, 44)); }, k: Math.min(1, seen * 1.6), touch: n >= 42 ? (q) => glove(q, seg(n, 42, 44)) : undefined });
        C.halo(g, t, id); C.leak(g, t, id); C.drift(g, dug, id, snow); C.refill(g, t, id, dug, wind); C.near(g, id, snow);
        // her lamp, pushed into the snow beside the hole
        Film.lantern(g, LAMP[0], LAMP[1] + 62, 270, 0.6 * fl); put(g, LAMP[0], LAMP[1], 0.58, (c) => { c.rotate(0.05); Lamp.draw(c, fl); }); C.lip(g, LAMP[0] + 2, LAMP[1] + 104, 92, 2, 0.8); 
        // she
        P.glow(g, LAMP[0], LAMP[1] + 66, 34, '#ffd890', 0.5 * fl); P.dot(g, HER.x - 30, HER.y + 4, 150, 13, 0, '#0b2747aa'); kept(g, 'her', 'n' + n, [300, 260, 800, 660], (c) => put(c, HER.x, HER.y, HER.s, (q) => Keeper.pose(q, digger(n), 'lit')), 1.08);
        if (n < 41) { // the fingers are in the snow
            const p = digger(n), j = n < 38 ? n % 9 : 1, deep = [0.7, 1][j] ?? 0; if (deep) C.bury(g, id, dug, [p.near, p.far].map((h) => { const [x, y] = hers(h.at), r = 40 * deep; return [x + Math.cos(h.rot - 0.2) * 62, y + Math.sin(h.rot - 0.2) * 62, r]; }), snow); }
        C.lip(g, HER.x - 140, HER.y + 20, 220, 0, 0); C.lip(g, HER.x + 34, HER.y + 14, 210, 1, 0.22);
        // what the hands move: a burst where they go in, a load behind her
        for (let i = 0; i < 5; i++) {
            const at = C.CUES.B4[i], a = hers(HAND[0]), b = hers(HAND[5]), k = FURY[i];
            C.toss(g, t - at - 0.02, { x: a[0] + 50, y: a[1] + 10, vx: -40, vy: -260 * k, n: 7 + 2 * i, size: 5 + 0.7 * i, spread: 130, ground: 770, warm: 0.8, seed: 'in' + i, g: 2600 });
            if (i < 4) C.toss(g, t - at - 0.4, { x: b[0] - 50, y: b[1], vx: -430 * k, vy: -330 * k, n: 8 + 2 * i, size: 11 + 2 * i, ground: HER.y + 6, warm: 0.25, seed: 'out' + i, g: 2600 });
        }
        // the side of the hole slides in: 26.3, 27.05, 27.3
        [[26.3, 6], [27.03, 9], [27.32, 11], [27.6, 7]].forEach(([s, m], i) => { const [x, y] = C.crestAt(id, 0.02 - 0.05 * i, 0.35, 0.1); C.toss(g, t - s, { x: x - 6, y: y + 24, vx: -120 - 20 * i, vy: -40, n: Math.ceil(m / 2), size: 14, spread: 60, ground: 772 + 9 * i, warm: 0.5, seed: 'fall' + i, g: 1300 }); C.toss(g, t - s - 0.05, { x: x + 26, y: y + 40, vx: -60, vy: -90, n: Math.ceil(m / 2), size: 9, spread: 150, ground: 780, warm: 0.6, seed: 'fell' + i, g: 900 }); });
        [[24.62, 7], [25.36, 16], [26.1, 25], [27.2, 38], [27.6, 43], [28.02, 48], [28.3, 51]].forEach(([s, m], i) => { const [x, y] = mouthOf(Math.max(m, Math.min(n, m + 3))); C.breath(g, t - s, x, y, m >= 49 ? -1 : 1, i > 3 ? 1.25 : 0.95, i); });
        C.powder(g, t, id, storm); g.restore();
        Film.snow(g, t, env, { wind: storm, fall: 1, n: 340, near: 12, warm: [[LAMP[0], 690, 260]] });
        g.save(); camera(g, 860, 560, 1 + 0.11 * u, -22 * u, 6 * u); C.front(g, id); g.restore();
    };

    // ================================================================= D3
    // (what is thrown goes up and back, over the head)
    // who, where (x of the feet, how far out), which way, when the blade goes in, how long a turn takes
    const ROW = [
        { id: 'teacher', x: 1418, z: 0.7, flip: true, c: 50.9, T: 1.3 }, { id: 'postman', x: 164, z: 0.72, c: 51.75, T: 1.3 },
        { id: 'baker', x: 76, z: 0.94, c: 50.63, T: 1.5 }, { id: 'keeper', x: 776, z: 0.94, c: 51, T: 1.12 }, { id: 'woodcutter', x: 1222, z: 0.96, flip: true, c: 51.38, T: 1.5 },
        { id: 'smith', x: 302, z: 1.04, c: 50.25, T: 1.5 }, { id: 'boy', x: 1512, z: 1.2, flip: true, c: 51.2, T: 0.95 }, { id: 'girl', x: 628, z: 1.2 },
    ].map((w) => ({ ...w, y: C.apronAt('D3', w.x) + 14 + 40 * w.z, s: C.CAM.D3.near(C.CAM.D3.X(w.x), w.z) * 1.75 / 1190 }));
    const STAND = [[484, 820, 0.95], [1554, 566, 0.86]], GL = [[600, 716], [694, 704]], DOOR = [1010, 560], T0 = 50.25;
    const opened = (t) => track(t, [[52.4, 0], [52.44, 0.03], [52.47, 0.012], [52.5, 0.02], [52.58, 0.2], [52.66, 0.24], [52.96, 0.93], [53.06, 1], [53.16, 0.975], [53.28, 1]]);
    // where the light comes from for somebody whose chest is at (x, y): the lanterns, all through the shot. What the door gives comes on top (gild)
    function lightAt(x, y, t, flip, own) {
        const S = [[STAND[0][0], STAND[0][1] - 50, 1, 330], [STAND[1][0], STAND[1][1] - 50, 1, 330], [...GL[0], 1.1, 360], [...GL[1], 1.1, 360]], V = [0, 0]; let w = 0.16;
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
    const PLANT = [0, 312, -640, 326, -372, -34, -618, 70, -944, 0], SLOPE = { shN: [-122, -812], shF: [160, -880], torso: [[-40, -958], [-92, -934], [-152, -890], [-200, -834], [-228, -770], [-216, -690], [-196, -586, 1], [-20, -566], [190, -588, 1], [220, -690], [240, -790], [236, -870], [200, -936], [140, -964], [60, -958]] };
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
    const dig = (u, id) => { if (id === 'smith') return forge(u); const p = F.act.shovel(u), f = frac(u), k = id === 'keeper' ? ease(seg(f, 0.45, 0.62)) * (1 - ease(seg(f, 0.86, 1))) : 0; return { ...p, far: { ...p.far, at: [p.far.at[0] + 104 * k, p.far.at[1] + 26 * k] }, near: { ...p.near, at: [p.near.at[0] + 74 * k, p.near.at[1] + 4 * k] } }; };
    // the shovel with what it carries
    const spade = (u, seed, full = true) => (c, a, b) => { F.shovel(c, a, b); const f = frac(u); if (!full || f < 0.42 || f > 0.7351) return; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], x = b[0] + d[0] * 268, y = b[1] + d[1] * 268; for (const [i, e, h, s] of [[0, -40, -24, 34], [1, 36, -22, 30], [2, 0, -46, 36]]) C.clod(c, x + d[0] * e, y + d[1] * e + h, s, seed + i, 0, 0.6); };
    const blade = (u, id) => { const p = dig(u, id), [a, b] = p.mids?.map((v) => [v[0] * 1.04, v[1] * 1.04]) ?? [[p.far.at[0] + 74, p.far.at[1]], [p.near.at[0] + 74, p.near.at[1] + 10]], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [b[0] + (b[0] - a[0]) / l * 268, b[1] + (b[1] - a[1]) / l * 268]; };
    const toDoor = (w, t) => ease(seg(t, 52.52 + Math.abs(w.x - 1010) / 3600, 52.72 + Math.abs(w.x - 1010) / 3600));     // the light reaches them, then they look
    function worker(w, n, t) {
        let { u, stop } = turnOf(w, t); const down = w.id === 'keeper' ? ease(seg(t, 53.02, 53.4)) : 0; u -= 0.31 * down; const plant = w.id === 'smith' ? ease(seg(t, stop, stop + 0.46)) : 0, p = plant ? forge(u, plant) : dig(u, w.id), k = toDoor(w, t), rest = Math.max(0, t - stop), y = -3 * Math.sin(rest * 5), side = w.x > 1010;
        const h = k > 0.5 ? { rot: -0.06, look: [2.4, side ? -0.6 : -0.9], mouth: 'o', brow: -5 } : { rot: p.head.rot, look: [1, 1.8], mouth: frac(u) > 0.42 && frac(u) < 0.7 ? 'pant' : 'shut', brow: 2 };
        return { ...p, t: n / 12, neck: [p.neck[0] - 14 * k, p.neck[1] + y - 10 * k], tool: spade(u, w.id, down < 0.3 && !plant), L: lightAt(w.x, w.y - 260, t, w.flip), baby: false, stick: false, head: { ...h, blink: k > 0.1 && k < 0.6 ? 1 : 0, snow: true } };
    }
    // the woodcutter: digs, lets go, takes the handle, tugs, and the door comes off the ice all at once
    function woodcutter(w, n, t) {
        if (t < 51.96) return { x: w.x, p: worker(w, n, t) };
        const grip = [1050, 460], x = track(t, [[51.96, w.x], [52.25, 1244], [52.42, 1244], [52.46, 1250], [52.5, 1246], [52.6, 1268], [52.75, 1286], [53, 1290]]), q = F.act.stand(), at = ([a, b]) => [(x - a) / w.s - 74, (b - w.y) / w.s], hold = at(grip);
        const lean = track(t, [[51.96, 90], [52.25, 84], [52.4, 60], [52.46, -14], [52.5, 40], [52.6, -60], [52.75, -20], [53, 20]]), a = ease(seg(t, 52.0, 52.28)), free = ease(seg(t, 52.58, 52.76)), fling = Math.sin(Math.PI * seg(t, 52.58, 53.05)), out = 130 * Math.sin(Math.PI * a);
        const nearHold = [lerp(lerp(150, hold[0] - 8, a) + out, 150 + 110 * fling, free), lerp(lerp(-560, hold[1] + 22, a), -500 - 190 * fling, free)], farHold = [lerp(lerp(190, hold[0] + 8, a) + out, 230 + 90 * fling, free), lerp(lerp(-600, hold[1] - 30, a), -520 - 240 * fling, free)];
        return { x, p: { ...q, t: n / 12, waist: [-17 + lean * 0.1, -618], neck: [58 + lean, -940 + Math.abs(lean) * 0.12], feet: [[-86, 0, 0], [104, 0, lean < 0 ? -0.18 : 0]], near: { at: nearHold, s: 1, kind: free > 0.5 ? 'flat' : 'fist', rot: 0.05 }, far: { at: farHold, s: 1, kind: free > 0.5 ? 'palm' : 'fist', rot: 0 }, L: lightAt(x, w.y - 260, t, true), head: { rot: track(t, [[52, 0.1], [52.42, 0.08], [52.48, -0.1], [52.6, -0.16], [53, -0.02]]), look: [2.2, t > 52.5 ? -0.4 : 0.6], mouth: t > 52.4 && t < 52.56 ? 'pant' : t > 52.56 ? 'o' : 'shut', brow: t < 52.52 ? 4 : -5, blink: t > 52.53 && t < 52.64 ? 1 : 0, snow: true } } };
    }
    // the girl with the two lamps: hers and the keeper's
    function lights(w, n, t) {
        const k = toDoor(w, t), e = 0.03 * Math.sin(n * 0.6), p = Girl.act.stand(), mine = (c) => { c.save(); c.rotate(0.04 + e); c.scale(1.74, 1.74); Tin.draw(c, 1, Film.flick(t, 3)); c.restore(); }, big = (c) => { c.save(); c.rotate(-0.03 - e); c.scale(1.6, 1.6); Lamp.draw(c, Film.flick(t)); c.restore(); };
        const cheer = seg(t, 51, 51.2) * (1 - seg(t, 51.5, 51.7));
        return { ...p, t: n / 12, neck: [30 + 10 * k, -816 + 2 * Math.sin(n * 0.5) - 6 * k], near: { at: [-150, -640 - 16 * cheer], s: -1, kind: 'fist', rot: 0.1, hold: mine }, far: { at: [196, -690 - 40 * cheer - 60 * k], s: 1, kind: 'palm', hold: big }, glow: 1, L: lightAt(w.x, w.y - 180, t, false, true), head: { rot: -0.03 - 0.05 * k, look: k > 0.4 ? [2.6, -1.8] : cheer > 0.4 ? [2.4, -1] : [0.8, -1.4], up: 0.35 + 0.3 * k, mouth: k > 0.4 ? 'o' : 'shut', brow: -3 * k, blink: n % 29 === 16 ? 1 : 0 } };
    }
    const PEOPLE = { keeper: () => Keeper, girl: () => Girl };
    function folk(c, n0, t0) {
        for (const w of ROW) {
            // whoever has stopped only breathes: a new drawing every third one
            const still = w.id === 'keeper' ? 53.45 : w.id === 'woodcutter' ? 53.05 : w.id === 'girl' ? 99 : Math.max(turnOf(w, 0).stop, 52.8) + 0.1, n = t0 > still ? Math.floor(n0 / 3) * 3 : n0, t = T0 + n / 12;
            const W = w.id === 'woodcutter' ? woodcutter(w, n, t) : { x: w.x, p: w.id === 'girl' ? lights(w, n, t) : worker(w, n, t) }, who = PEOPLE[w.id]?.() ?? Neighbours[w.id];
            P.dot(c, W.x + (w.flip ? 14 : -14), w.y + 2, 66, 7, 0, '#0a203a88'); if (w.id === 'woodcutter' && t >= 51.96) { put(c, w.x, w.y - 6, w.s, (q) => F.shovel(q, [128, -650], [150, -340]), true); C.lip(c, w.x - 60, w.y + 1, 60, 3, 0.35 + 0.4 * opened(t)); }
            kept(c, 'p' + w.id, 'n' + n, [W.x - 330, w.y - 620, 660, 690], (k) => put(k, W.x, w.y, w.s, (q) => { const paint = (e, p) => (w.id === 'smith' ? smith(e, p) : who.pose(e, p, 'lit')); paint(q, W.p); gild(q, w, W.p, Math.min(1, opened(t) * 1.1), w.id === 'keeper' ? (e, p) => GOLD().pose(e, p, 'lit') : paint); }, w.flip), 1.05); if (w.id === 'smith' && t > 52.05) { const [a, b] = W.p.mids, l = Math.hypot(b[0] - a[0], b[1] - a[1]); C.lip(c, w.x + (b[0] + (b[0] - a[0]) / l * 352) * 1.04 * w.s, w.y + (b[1] + (b[1] - a[1]) / l * 352) * 1.04 * w.s + 4, 72, 2, 0.9); } C.lip(c, W.x + 2, w.y + 5, 104, w.x % 4, w.x < 860 ? 0.9 : 0.35 + 0.4 * opened(t));
        }
    }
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
        put(c, x, y, s, (q) => Passengers.child.pose(q, { ...base, t: n / 12, neck: [44 + 12 * d, -946 + 14 * d], feet: [[-46 - 20 * d, -20 * up, 0], [80 + 10 * d, 40 * up, 0.3 * up]], horse: 'far', near: { at: F.u.lp([60, -620], wrist([x + 8, y - 150], meet(t), [x, y], KS), k), s: 1, kind: k > 0.4 ? 'flat' : 'hang', rot: k > 0.4 ? 0.25 : 0 }, L: inner(false, 0.9), head: { rot: 0.04, look: t < 53.4 ? [-2.4, 0.8] : t < 53.6 ? [3, -2.4] : [-1.5, 2.6], mouth: t > 53.8 ? 'smile' : 'shut', brow: -4, blink: n === 40 ? 1 : 0 } }, 'lit'));
    }

    let was = null;
    root.Shots.D3 = (g, t, env) => {
        const id = 'D3', n = Math.floor((t - T0) * 12 + 1e-6), tw = T0 + n / 12, u = seg(t, 50, 54.2), storm = Film.storm(t), { dug } = C.dig(id, tw), open = opened(t), z = 1 + 0.06 * u;
        const G = GL, iron = [[STAND[0][0], 690, 390, 1], [650, 660, 430, 1], [STAND[1][0] - 40, 500, 330, 1]], snow = [[STAND[0][0], 780, 330, 1], [646, 800, 400, 1], [STAND[1][0] - 20, 590, 330, 1]];
        g.save(); camera(g, 1010, 540, z, -16 * u, 0);
        C.back(g, id); C.smoke(g, t, id, 0.8); const panes = (gone) => windows(g, id, t, n, { key: 'D' + (t > 52.6 ? 1 : 0), res: 0.42, look: t > 52.6 ? [2.8, 0.6] : [1.6, 1.8], glad: t > 52.6, gone }), left = seg(t, 52.3, 52.7);
        // the child goes from the glass and the frost closes over the place he had wiped, by degrees: at the end it is a window like the others
        if (left > 0 && left < 1) { panes(false); const q = (was ??= document.createElement('canvas')).getContext('2d'); was.width = g.canvas.width; was.height = g.canvas.height; q.drawImage(g.canvas, 0, 0); panes(true); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1 - ease(left); g.drawImage(was, 0, 0); g.restore(); } else panes(left >= 1);
        C.side(g, id, iron);
        C.halo(g, t, id); C.leak(g, t, id, 0.8);
        C.door(g, id, open, 0.45);
        C.drift(g, dug, id, snow); C.near(g, id, snow); C.spill(g, id, open);
        // the ice round the door breaks
        C.toss(g, t - 52.5, { x: 1100, y: 380, vx: 40, vy: -60, n: 6, size: 8, spread: 60, dust: 0.5, ground: 800, warm: 1, seed: 'ice', g: 2600 }); C.toss(g, t - 52.52, { x: 950, y: 262, vx: 10, vy: -40, n: 7, size: 11, spread: 110, dust: 0.5, ground: 800, warm: 1, seed: 'ice2', g: 2600 });
        if (open > 0.04) { g.save(); g.clip(C.doorway(id)); kept(g, 'inside', 'n' + n, [900, 220, 260, 500], (c) => { if (tw >= 53 && tw < 53.7) child(c, n, tw); conductor(c, n, tw); }, 1.1); g.restore(); if (open < 0.75) C.door(g, id, open, 0.45); }
        if (tw >= 53.7) kept(g, 'steps', 'n' + n, [880, 380, 240, 420], (c) => child(c, n, tw), 1.1);
        C.lantern(g, ...STAND[1], t, 1);
        // snow in the air: each load leaves the blade where the blade is, goes up over the heads and comes down behind the row: never before a face
        for (const w of ROW) if (w.c) for (let k = -1; k < 3; k++) { const out = w.c + (k + 0.735 - 0.36) * w.T, { stop } = turnOf(w, t); if (out > stop - 0.01 || (w.id === 'woodcutter' && out > 51.96)) continue; const b = blade(0.735, w.id), d = w.flip ? -1 : 1;
            C.toss(g, t - out, { x: w.x + d * b[0] * w.s, y: w.y + b[1] * w.s - 14, vx: (d * ({ smith: -560, keeper: -150 }[w.id] ?? -330) + 50 * Math.sin(w.x + k)) * w.s / 0.361, vy: (-1040 - 90 * Math.sin(w.x * 3 + k)) * (w.s / 0.361) ** 0.5, n: 9, size: 12, spread: 100, ground: w.y - 8, warm: 0.65, seed: w.id + k }); }
        const enter = (own) => { for (const w of ROW) if (w.c && own === ['keeper', 'woodcutter', 'smith', 'boy'].includes(w.id)) for (let k = -1; k < 3; k++) { const into = w.c + k * w.T, { stop } = turnOf(w, t), d = w.flip ? -1 : 1, e = blade(0.36, w.id); if (into < stop && !(w.id === 'woodcutter' && into > 51.96)) C.toss(g, t - into, { x: w.x + d * e[0] * w.s, y: w.y + e[1] * w.s, vx: d * 30, vy: -190, n: 3, size: 6, ground: w.y + 4, warm: 0.6, seed: 'i' + w.id + k }); } };     // a blade goes in: those at the wall behind everybody
        enter(false);
        // breath: born before the mouth, and behind everybody, so that it veils nobody's face
        ROW.forEach((w, i) => { for (const a of [50.5 + i * 0.13, 51.5 + i * 0.11, 52.75 + i * 0.05, 53.6 + i * 0.04]) if (t >= a) { const [x, y] = mouth(w, a); C.breath(g, t - a, x, y, w.flip ? -1 : 1, 0.62 * w.s / 0.5, w.id + a); } });
        const box = [-60, 260, 1720, 680]; kept(g, 'folk', 'n' + n, box, (c) => folk(c, n, tw), 1.05);
        for (const [x, y] of G) Film.lantern(g, x, y, 230, 0.3 * Film.flick(t, x)); C.lantern(g, ...STAND[0], t, 0);
        enter(true);
        { const w = ROW.find((v) => v.id === 'keeper'), b = blade(0.68, 'keeper'); C.toss(g, t - 53.12, { x: w.x + b[0] * w.s, y: w.y + b[1] * w.s, vx: 40, vy: 10, n: 7, size: 11, dust: 0.35, ground: w.y + 10, warm: 0.8, seed: 'let' }); }
        C.powder(g, t, id, storm); g.restore();
        Film.snow(g, t, env, { wind: storm, fall: 0.75, n: 280, warm: [[1010 - 16 * u, 560, 420 * open], [646, 700, 220]] });
        g.save(); camera(g, 1010, 540, 1 + 0.1 * u, -30 * u, 0); C.front(g, id); g.restore();
    };
})(window);
