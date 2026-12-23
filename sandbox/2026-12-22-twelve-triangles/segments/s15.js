// Bars 112 to 121: the haul home, one unbroken take. She is the hub and the lane has become a ring:
// the town walks round her on straight backs, always in at the right edge, behind her, out at the
// left to its place, while the lens, inside the ring, turns against the traffic, once all the way.
// Everything that moves is a function of the bar (PLAN, below); angles are degrees round her from
// the lens of bar 121 (+z) towards the right, so the traffic is «the angle grows».
//   112  she stamps: a ring of light runs out and what it reaches jumps, for it weighs nothing any
//        more. One man catches the fountain; the arcade goes over the lens
//   113  the horizon, dark, on three heads; the light of her eyes goes to its windows
//   115  the arcade: each arch turns round at the moment it is behind her head
//   117  the fountain again, on six; tree, lamp, and a dog going the other way under all of it
//   119  the ball
Film.segment((() => {
    const { V, frame, mm, mp, md, basis, rgb } = EarlyCG, { E, clamp, mix, seg, path, hash } = Film, PI = Math.PI, TAU = PI * 2, D = PI / 180, io = E.io;
    const pol = (a, r, y = 0) => [Math.sin(a * D) * r, y, Math.cos(a * D) * r], RY = (a) => frame([0, 0, 0], [0, a, 0]), wrap = (a) => a - TAU * Math.round(a / TAU), angle = (a, b, u) => a + wrap(b - a) * u;
    const deg = (p) => ((Math.atan2(p[0], p[2]) / D) + 360) % 360, dist = (p) => Math.hypot(p[0], p[2]), K = (list, B) => path(list, B);
    const jumpAt = (B, h) => h * E.bump(clamp((B * 4 - Math.floor(B)  * 4 - 3) / 1)); // off the palms on four, down on one

    // ── the lens ───────────────────────────────────────────────────────────────────────────
    const THETA = [[112, 36], [112.5, 31], [113, 22], [113.5, 10], [114, -6], [114.5, -28], [115, -55], [115.5, -98], [116, -155], [116.5, -212], [117, -262], [117.5, -303], [118, -331], [118.5, -347], [119, -354], [119.6, -357], [120.3, -355], [121, -350]];
    // under her boots, up to her face, at the height of the houses; from the paving when the arches
    // and the fountain go over, and over the lid of the case in between; at the end from the paving again, for all of it to fit under the ball
    const RAD = [[112, 1.95], [112.3, 1.98], [113, 2.95], [113.6, 3.25], [115.3, 3.2], [115.9, 3.45], [116.6, 3.4], [117, 3.25], [117.6, 3.6], [118.4, 3.6], [119, 3.3], [119.6, 3.3], [120.12, 3.75], [120.55, 3.9], [121, 5.4]];
    const EYE = [[112, 0.3], [112.3, 0.3], [113, 1.05], [114, 1.3], [114.6, 1.25], [115.3, 0.75], [115.85, 0.5], [116.2, 0.8], [116.55, 1.65], [116.9, 2.05], [117.2, 1.6], [117.55, 0.7], [118.2, 0.55], [118.8, 1.0], [119.4, 1.2], [120.1, 1.15], [120.6, 1.0], [121, 0.7]];
    const AIM = [[112, 0.5], [112.3, 0.55], [113, 1.5], [114.6, 1.52], [115.3, 1.62], [115.85, 1.7], [116.2, 1.6], [116.55, 1.25], [116.9, 1.08], [117.2, 1.25], [117.55, 1.6], [118.2, 1.62], [118.8, 1.5], [119.4, 1.5], [120.1, 1.15], [120.6, 1.25], [121, 2.02]], ASIDE = [[119.85, 0], [120.2, -0.72], [120.6, -0.72], [121, -0.95]];
    const theta = (B) => K(THETA, B);
    function lens(B) { const a = theta(B), whirl = seg(B, 114.6, 115.6) * (1 - seg(B, 117.2, 118.2)); return { eye: pol(a, K(RAD, B), K(EYE, B)), at: [K(ASIDE, B), K(AIM, B), 0], fov: 0.84 + 0.05 * whirl + 0.05 * seg(B, 120, 120.4), roll: 0.035 * whirl }; }

    // ── the loads ──────────────────────────────────────────────────────────────────────────
    const FO = Plaza.F, TR = Plaza.TREE, LA = Plaza.LAMP, af = deg(FO), rf = dist(FO), at_ = deg(TR), rt = dist(TR), al = deg(LA), rl = dist(LA), STAMP = 112.25;
    // the fountain. First over one man's head; then, richer, on six pairs of hands
    const FA = [[112.72, af], [113, 229], [113.25, 242], [113.5, 259], [114, 264], [115.3, 247], [116.4, 235], [116.8, 205], [117.1, 176], [117.3, 178], [117.5, 186], [117.75, 195.5], [118, 205], [118.25, 213.5], [118.42, af]], FR = [[112.72, rf], [113.2, 4.1], [113.5, 5], [114, 7.2], [116.4, 7.4], [116.8, 6.6], [117.1, 5], [117.3, 4.4], [117.5, 4.15], [118, 4.05], [118.42, rf]];
    const HIGH = 2.28, LOW = 1.5;
    function fountain(B) {
        const up0 = STAMP + 0.05, a = K(FA, B), r = K(FR, B); let y = 0;
        if (B > up0 && B < 112.75) { const u = (B - up0) / (112.75 - up0); y = HIGH * u + 5.2 * u * (1 - u); } else if (B >= 112.75 && B < 114.5) y = HIGH * (1 - seg(B, 114, 114.4)) + 0.1 * E.bump((B - 112.75) / 0.1) * -1; else if (B > 116.4 && B < 118.5) y = LOW * seg(B, 116.4, 116.8) * (1 - 0.74 * seg(B, 118.2, 118.4)) * (B < 118.4 ? 1 : 1 - ((B - 118.4) / 0.08) ** 2) + jumpAt(B, B > 117.5 ? 0.17 : 0);
        return { p: pol(a, r), y: Math.max(0, B >= 118.48 ? 0 : y), yaw: (a - af) * D, home: B <= up0 || B >= 118.48 };
    }
    // the tree on a flat head, the lamp in two hands: first pass 112–114.4, second 117.6–119
    const TA = [[112.3, at_], [112.7, 158], [113, 176], [113.5, 200], [114, 224], [114.4, 243], [115, 252], [116.4, 215], [117.2, 150], [117.7, 122], [118.1, 131], [118.45, 141], [118.72, at_]], TT = [[112.3, rt], [113, 4.3], [114, 4.5], [114.4, 5.5], [115, 7], [116.4, 7.2], [117.2, 6.4], [117.7, 5.4], [118.1, 4.9], [118.45, 4.5], [118.72, rt]];
    const LAA = [[112.7, 146], [113, 157], [113.5, 180], [114, 204], [114.4, 224], [115, 240], [116.4, 205], [117.2, 140], [118, 112], [118.5, 128], [118.95, al]], LR = [[112.7, 4.3], [114, 4.3], [114.4, 5], [115, 7.6], [116.4, 8], [117.2, 7.6], [118, 7.4], [118.95, rl]];

    // the skyline: the angle of its middle
    const sky = (B) => K([[112.2, 58], [113, 86], [113.5, 106], [114, 127], [114.5, 146], [115, 160], [115.5, 174]], B), SKY_Y = 1.6, sent = (B) => clamp((B - 113.95) / 1.08);

    // the arcade: eight arches hinged in a chain. `ring`: where it is as the colonnade; `chain`:
    // any curl, from the frame of its first hinge
    const X0 = Plaza.X0, BAY = Plaza.BAY, CURL = 0.74, TH = Plaza.STEP * CURL, RR = BAY / (2 * Math.sin(TH / 2)), PASS = (b) => 115.25 + 0.18 * b, UNDER = 1.55;
    const lead = (B) => K([[113, 38], [115.25, 104], [116.5, 143], [117.2, 162]], B);
    const ring = (B) => { const a = lead(B); return { f: CURL, yaw: (a - 180) * D, h: pol(a + TH / D / 2, RR) }; }, HOME = { f: 0, yaw: 0, h: [X0, 0, Plaza.Z] };
    function curl(B) {
        if (B <= 112.45 || B >= 118.3) return HOME;
        if (B < 113.4) { const u = seg(B, 112.45, 113.4), R = ring(113.4); return { f: CURL * u, yaw: R.yaw * u, h: V.lerp(HOME.h, R.h, u) }; }
        if (B <= 117) return ring(B);
        const R = ring(117), u = seg(B, 117, 118.28); return { f: CURL * (1 - u), yaw: R.yaw * (1 - u), h: K([[117, R.h], [117.3, [-0.9, 0, -7.6]], [117.7, [-5.2, 0, -8.5]], [118.28, HOME.h]], B) };
    }
    const up4 = (B) => { const h = (q) => 0.62 * Math.max(0, 1 - ((B - q - 0.25) / 0.25) ** 2); return B > 115.5 && B < 118 ? h(115.75) + h(116.75) : 0; }; // thrown on four, caught on two
    const airy = (B) => (B < 112.42 ? 0 : B < 115 ? K([[112.42, 0], [112.52, 1.7], [112.65, 4.2], [112.8, 6.6], [113.1, 8.6], [114.1, 8.8], [114.75, UNDER], [115, UNDER]], B) : UNDER * (1 - seg(B, 117.95, 118.3)) + up4(B));
    function chain(B) {
        const c = curl(B), dy = airy(B), lift = Array.from({ length: 8 }, (_, b) => 0.13 * E.bump((B - 118.3 - 0.028 * b) / 0.09)), th = Plaza.STEP * c.f;
        // where the middle hinge falls, from the first
        let p = [...c.h]; for (let b = 0; b < 4; b++) { const y = c.yaw - b * th; p = V.add(p, [Math.cos(y) * BAY, 0, -Math.sin(y) * BAY]); }
        const yaw = c.yaw - 3.5 * th, H = [X0 + 4 * BAY, Plaza.Z];
        if (c.f < 1e-3) return { dx: 0, z: Plaza.Z, dy, lift, fold: 0 };
        const spin = yaw / c.f, q = [(p[0] - H[0] * (1 - c.f)) / c.f, (p[2] - H[1] * (1 - c.f)) / c.f];
        return { dx: 0, z: Plaza.Z, dy, lift, fold: c.f, spin, at: [q[0] + Math.sin(spin) * Plaza.RING, q[1] + Math.cos(spin) * Plaza.RING] };
    }

    // ── everybody ──────────────────────────────────────────────────────────────────────────
    // a way is [start, [from, to, place], …]: places are functions of the bar, so that one walks
    // from one moving thing to another
    const mark = (bar, n) => () => Marks.at(bar)[n].p, on = (f) => (B) => { const l = f(B); return l.p ?? l; };
    const tree = (B) => pol(K(TA, B), K(TT, B)), lamp = (B) => pol(K(LAA, B), K(LR, B));
    const SLOT = { quoin: [128, 1.72], drum: [82, 1.78], skittle: [35, 1.75], jug: [-22, 1.75], egg: [-78, 1.75], bap: [-126, 1.72] };
    const slot = (n) => (B) => { const w = fountain(B), a = K(FA, B) + SLOT[n][0]; return V.add(w.p, pol(a, SLOT[n][1] + 0.75 * seg(B, 118.24, 118.4))); };
    const pier = (b) => (B) => { const M = Props.arcadeAt(chain(B)).hinge[b], p = mp(M, [0, 0, -0.27]); return [p[0], 0, p[2]]; };
    const sit = (o, r = 4.32) => (B) => pol(sky(B) + o, r);
    const WAYS = {
        quoin: [mark(112, 'quoin'), [112.27, 112.72, on(fountain)], [114.3, 114.9, slot('quoin')], [118.5, 120.6, mark(121, 'quoin')]],
        drum: [mark(112, 'drum'), [112.27, 112.6, tree], [114.6, 116.4, slot('drum')], [118.5, 120.4, mark(121, 'drum')]],
        taper: [mark(112, 'taper'), [112.2, 112.75, (B) => V.add(lamp(B), pol(K(LAA, B), -0.32))], [118.97, 120, mark(121, 'taper')]],
        skittle: [mark(112, 'skittle'), [112.25, 112.8, sit(42)], [115, 116.8, slot('skittle')], [118.45, 120.3, mark(121, 'skittle')]],
        jug: [mark(112, 'jug'), [112.25, 112.8, sit(13)], [115.1, 116.8, slot('jug')], [118.45, 120.3, mark(121, 'jug')]],
        lug: [mark(112, 'lug'), [112.25, 112.8, sit(-17)], [115.4, 117, tree], [118.72, 119.7, mark(121, 'lug')]],
        plinth: [mark(112, 'plinth'), [112.3, 114.7, pier(0)], [118.35, 119.3, mark(121, 'plinth')]],
        bap: [mark(112, 'bap'), [112.27, 114, pier(1)], [116.3, 117.1, slot('bap')], [118.5, 120.6, mark(121, 'bap')]],
        egg: [mark(112, 'egg'), [113, 114.7, pier(2)], [116.35, 117.1, slot('egg')], [118.45, 119.6, mark(121, 'egg')]],
        shim: [mark(112, 'shim'), [112.8, 114.7, pier(3)], [118.35, 119.3, mark(121, 'shim')]],
        bell: [mark(112, 'bell'), [112.5, 114.7, pier(4)], [118.35, 119.3, mark(121, 'bell')]],
        pear: [mark(112, 'pear'), [112.5, 114.7, pier(5)], [118.35, 119.3, mark(121, 'pear')]],
        bobbin: [mark(112, 'bobbin'), [112.6, 114.7, pier(6)], [118.35, 119.3, mark(121, 'bobbin')]],
        top: [mark(112, 'top'), [112.4, 114.7, pier(7)], [118.35, 119.3, mark(121, 'top')]],
    };
    const NAMES = Object.keys(WAYS);
    const round = (p, q, u) => pol(angle(deg(p) * D, deg(q) * D, u) / D, mix(dist(p), dist(q), Math.min(1, u * 2))); // along the ring, not across it: behind the lens, to where their pier will come down
    const place = (n, B) => { const W = WAYS[n]; let p = W[0](B); for (let i = 1; i < W.length; i++) { const [a, b, f] = W[i]; if (B <= a) break; const far = i === 1 && b >= 114 && b < 115; p = B >= b ? f(B) : (far ? round : V.lerp)(p, f(far ? b : B), io((B - a) / (b - a))); } return p; };
    const velocity = (n, B, h = 0.03) => { const a = Math.max(112, B - h), b = Math.min(121, B + h); return V.mul(V.sub(place(n, b), place(n, a)), 1 / (b - a)); };
    // from when to when each of them has a load, and which
    const LOAD = {
        quoin: [[112.62, 114.4, 'well'], [116.5, 118.42, 'well6']], drum: [[112.5, 114.6, 'tree'], [116.5, 118.42, 'well6']], taper: [[112.6, 118.97, 'lamp']], skittle: [[112.6, 114.45, 'sky'], [116.8, 118.42, 'well6']], jug: [[112.6, 114.8, 'sky'], [116.8, 118.42, 'well6']], lug: [[112.6, 115.08, 'sky'], [116.9, 118.76, 'tree']],
        plinth: [[114.4, 118.3, 'arch', 0]], bap: [[114.4, 116.3, 'arch', 1], [117, 118.42, 'well6']], egg: [[114.4, 116.35, 'arch', 2], [117, 118.42, 'well6']], shim: [[114.4, 118.3, 'arch', 3]], bell: [[114.4, 118.3, 'arch', 4]], pear: [[114.4, 118.3, 'arch', 5]], bobbin: [[114.4, 118.3, 'arch', 6]], top: [[114.4, 118.3, 'arch', 7]],
    };
    const RUN = { quoin: [[112, 112.75], [116.5, 121]], drum: [[112, 113], [116, 121]], taper: [[112, 113], [114.5, 121]], skittle: [[115, 121]], jug: [[115, 121]], lug: [[115.5, 121]], bap: [[112, 114.5], [116, 121]], egg: [[116, 121]] };
    const STAMPED = Song.bar(STAMP), after = (t, d, v = 20) => t - STAMPED - d / v;

    // Purl. She waits where bar 112 left her, is seen shorn as the colonnade goes by, runs the
    // other way behind the lens and dives under the fountain a moment before it comes down
    const DOG = [[115.2, 20], [116.45, 20], [117, -18], [117.45, -62], [117.6, -84], [117.85, -128], [118.1, -178], [118.35, -193], [118.8, -194], [119.1, -190.954]], DOGR = [[115.2, 5.1], [115.8, 4.1], [116.45, 4.1], [117, 3.6], [117.6, 3.0], [118.1, 3.1], [118.35, 3.7], [118.8, 5.2], [119.1, V.len(Marks.at(121).purl.p)]];
    const dogAt = (B) => pol(K(DOG, B), K(DOGR, B)), DOGS = (() => { const L = [0]; let q = dogAt(112); for (let i = 1; i <= 900; i++) { const p = dogAt(112 + i / 100); L.push(L[i - 1] + V.len(V.sub(p, q))); q = p; } return L; })();
    const dogRun = (B) => { const x = clamp((B - 112) * 100, 0, 899.999), i = Math.floor(x); return mix(DOGS[i], DOGS[i + 1], x - i); };

    // ── the ball ───────────────────────────────────────────────────────────────────────────
    // Taken off like a jersey. Up to OPEN its rings swell off her from the boots, still round her;
    // then the bowl slides away through her flat side and closes, and what is left of the chrome,
    // from her chest to her crown, is pulled over her head hoop by hoop, each a quoit thrown on it
    const LATS = Ball.RINGS, SIDES = 72, LON = Array.from({ length: SIDES }, (_, k) => [Math.sin((k / SIDES) * TAU), Math.cos((k / SIDES) * TAU)]), GOLD = rgb(Ball.GOLD), TEAL = rgb(Tris.K.teal);
    const DEAL = Score.deals.find((d) => d.id === 'body-0'), OFF = [119.5, 120.75], ringAt = (i) => OFF[0] + ((OFF[1] - OFF[0]) * (LATS - i)) / LATS, KEEP = 10; // rings KEEP..17 go round her, the others over her head
    const pw = (v, e) => Math.sign(v) * Math.abs(v) ** e, BX = [(Tris.B.w / 2) * 1.08, (Tris.B.h / 2) * 1.06, (Tris.B.d / 2) * 1.14].map((v) => v + 0.004);
    const skinAt = (h) => { const v = PI / 2 - h * PI, c = h <= 0 || h >= 1 ? 0 : Math.cos(v), y = Math.sin(v); return LON.map(([x, z]) => [BX[0] * pw(c, 0.42) * pw(x, 0.42), BX[1] * pw(y, 0.42), BX[2] * pw(c, 0.42) * pw(z, 0.42)]); };
    let PAID = null, SKIN = null, ORDER = null; const SEAM = 0.5;
    const paid = () => (PAID ??= Film.plan(DEAL.n, DEAL.t0, DEAL.t1, 0.05)), bodyOrder = () => (ORDER ??= (() => {
        // row by row from the boots up, and each row right round her from the back: peeled like an orange, with a clean edge
        const n = Tris.counts().body[DEAL.a], row = (i) => (i < 40 ? 0 : 1 + Math.floor((i - 40) / 80)), at = (i) => (i < 40 ? i / 40 : ((i - 40) % 80) / 80 + 1e-4 * i / n), key = Array.from({ length: n }, (_, i) => row(i) * 2 + ((at(i) + SEAM) % 1));
        return key.map((_, i) => i).sort((a, b) => key[b] - key[a]);
    })());
    // the height on her body of each circle when its turn comes: just under what is still chrome
    function skin() {
        if (SKIN) return SKIN; const oh = bodyOrder(), M = paid(), seg0 = 40, rows = 26, row = (i) => rows - 1 - (i < seg0 ? 0 : 1 + Math.floor((i - seg0) / (2 * seg0)));
        const whole = (t) => { let k = 0; for (const f of M) if (t < f.dep) k++; let m = rows; for (let i = k; i < oh.length; i++) m = Math.min(m, row(oh[i])); return m / rows; };
        const h = Array.from({ length: LATS + 1 }, (_, i) => Math.min(i / LATS, i === 0 ? 0 : i === LATS ? 1 : whole(mix(DEAL.t0, DEAL.t1, (LATS - i + 1) / LATS)))); for (let i = LATS - 1; i > 0; i--) h[i] = Math.min(h[i], h[i + 1]); h[KEEP] = Math.max(h[KEEP], 0.5); // the neck of the jersey stays under her eyes
        return (SKIN = h.map(skinAt));
    }
    const OPEN = [120.1, 120.3], SPOT = [-1.78, Ball.R, 0.28], LAND = 0.105, HOIST = [120.77, 120.94];
    const UP = [[0, SPOT], [0.35, [-2.9, 4.6, -2.6]], [0.72, [-4.7, 10.2, -8.1]], [0.9, [-5.7, 12.75, -10.9]], [1, Ball.TOP]]; // past the clock, over the tip, and down on it
    const landed = (i) => ringAt(i) + (i >= KEEP ? 0 : i ? LAND : 0.06);
    // where its middle is
    function ballAt(B, r) {
        const c0 = r ? [r.b0[3], r.b0[7], r.b0[11]] : SPOT, u = seg(B, OPEN[0] - 0.03, OPEN[1]), v = clamp((B - HOIST[0]) / (HOIST[1] - HOIST[0])), p = V.lerp(c0, SPOT, u); p[1] = mix(c0[1], SPOT[1], E.in((B - OPEN[0]) / 0.17)) + 0.07 * E.bump((B - OPEN[0] - 0.17) / 0.1);
        return v <= 0 ? p : v >= 1 ? V.add(Ball.TOP, [0, 0.14 * E.bump((B - HOIST[1]) / 0.035), 0]) : K(UP, v * (0.55 + 0.45 * v));
    }
    const closedBall = (n) => Film.memo('s15 ball ' + n, (s) => { s.color(Ball.GOLD).look({ smooth: 1, gloss: 1, chrome: 1 }); const at = (j, k) => { const v = PI / 2 - (PI * j) / n, c = j % n ? Math.cos(v) : 0.004; return [c * LON[k % SIDES][0], Math.sin(v), c * LON[k % SIDES][1]]; }; for (let j = 0; j < n; j++) for (let k = 0; k < SIDES; k++) { const N = [at(j + 1, k), at(j + 1, k + 1), at(j, k + 1), at(j, k)]; s.quad(...N.map((q) => V.mul(q, Ball.R * 1.002)), ...N); } });

    const PLAN = { lens, theta, fountain, tree, lamp, sky, chain, lead, place, velocity, NAMES, airy, pol, deg, dist, purl: (B) => ({ p: dogAt(B) }) };

    return {
        id: 's15', from: 112, to: 121, shots: [[112, 'The town goes home']], plan: PLAN,
        draw(F) {
            const B = F.bar, b = F.beat, t = F.t, four = jumpAt(B, 1); F.cam = lens(B); F.mirrorAt = [0, 1.15, 0];
            const C = chain(B), W = fountain(B), wellM = mm(frame([W.p[0], W.y, W.p[2]], [0, W.yaw, 0]), frame([-FO[0], 0, -FO[2]])), home = B >= 118.3 || B <= 112.42;

            // ── the people ─────────────────────────────────────────────────────────────────
            const out = {};
            NAMES.forEach((n, i) => {
                const S = Folk.SPEC[n], p = place(n, B), v = velocity(n, B), sp = Math.hypot(v[0], v[2]), a = deg(p), fast = (RUN[n] ?? [[118.5, 121]]).some(([x, y]) => B >= x && B < y), cad = fast ? 8 : 4, stride = Math.min(0.95, Math.max(0.04, sp / cad)), phi = cad * (B - 112) + (i % 2), go = clamp((sp - 0.25) / 0.9);
                const rest = B < 113 ? Marks.at(112)[n].yaw : B < 118.3 ? (a + 90) * D : Marks.at(121)[n].yaw, yaw = angle(rest, Math.atan2(v[0], v[2]), io(go)), L = LOAD[n].find(([x, y]) => B >= x - 0.1 && B < y + 0.1), w = L ? io((B - L[0] + 0.1) / 0.1) * (1 - io((B - L[1]) / 0.1)) : 0;
                const walk = (P) => { const q = Folk.stand(n), f0 = q.feet; Folk.walk(P, phi * stride, { stride, lift: 0.13 * Math.min(1, 0.35 + sp / 3), swing: L ? 0 : Math.min(1, stride / 0.5) }); for (const k of ['R', 'L']) { const x = P.feet[k], y = f0[k]; P.feet[k] = { ...x, p: V.lerp(y.p, x.p, go), yaw: mix(y.yaw, x.yaw ?? 0, go), pitch: (x.pitch ?? 0) * go }; } return P; };
                let P = Folk.stand(n, { p: [...p], yaw });
                if (go > 0) walk(P); if (fast) P.tilt = [0.1 * go, 0, 0]; P.y -= 0.02 * go * Math.abs(Math.sin(phi * PI));
                const free = P;
                if (w > 0) {
                    const kind = L[2], o = { p: [...p], yaw, beat: b, k: i, s: phi * stride - (i % 2) * stride, stride, lift: 0.1 }, reach = Moves.tall(n) * 1.03; let top = null, N = 700, m = 1, disc;
                    if (kind === 'well') { top = W.y; N = 700; m = 1; }
                    if (kind === 'well6') { top = W.y; N = 4200; m = 6; disc = [W.p[0], W.p[2], 1.95]; }
                    if (kind === 'sky') { top = SKY_Y - 0.06 * 1 + 0.22 * four; N = 744; m = 3; }
                    if (kind === 'arch') { top = airy(B); N = Plaza.N['arch' + L[3]][Score.thing('arch' + L[3], t)] * 9; m = 1; }
                    if (kind === 'lamp') { P = Gang.bearer(n, { ...o, N: 200, bearers: 1 }); const u = [Math.sin(yaw), 0, Math.cos(yaw)], q = V.add(p, V.mul(u, 0.36)); q[1] = 0; for (const [k, y] of [['R', 1.32], ['L', 1.72]]) Gang.hold(P, k, V.add(q, [0, y + 0.1 * four, 0]), u, [0, 1, 0], { r: 0.052 }); P.tilt = [-0.05, 0, 0]; out.lamp = q; }
                    else {
                        P = Gang.under(n, { ...o, top: top === null ? undefined : Math.min(top, reach), N, bearers: m, disc });
                        if (kind === 'arch' && top > UNDER + 0.12) { // thrown: nothing to do till it comes down but fold one's arms
                            const f = io((top - UNDER - 0.12) / 0.16), Q = Folk.stand(n, { p: [...p], yaw }); walk(Q); const y = S.hip + S.shoulder[1] * 0.86, z = Math.max(0.3, Folk.SPEC[n].on.z + 0.13), x = Math.min(0.2, S.shoulder[0] * 0.55);
                            for (const [k, d] of [['R', -1], ['L', 1]]) Moves.hand(Q, k, [-d * x, y + (d > 0 ? 0.07 : -0.03), z + (d > 0 ? 0.05 : 0)], { fingers: [-d, 0.25, -0.15], palm: [0, 0, -1], curl: 0.35, thumb: 0.3, pole: [d, -0.5, 0.3] }); Q.look = [0, -0.2]; Q.lid = 0.55; Q.mouth = 0.25; P = f >= 1 ? Q : Moves.mix(P, Q, f);
                        }
                        if (n === 'quoin') P.hands.L = { ...P.hands.L, curl: 0.98, thumb: 0.95 }; // the chip is in it
                        out[kind + n] = P.top;
                    }
                    if (w < 1) P = Moves.mix(free, P, w);
                }
                // she stamps: up goes everybody, by what they weigh
                const st = after(t, dist(p)), h = Gang.hop(Folk.size(n, Score.folk(n, t)), st, 0.9); if (h > 0) { P.p = [P.p[0], h, P.p[2]]; P.browLift = 0.6; P.open = 0.4; }
                if (B < 112.4) Moves.look(P, [0, 0.4, 0], { k: seg(B, 112, 112.15) * (1 - seg(B, 112.3, 112.4)) });
                if (B > 120.3) Moves.look(P, B < HOIST[0] ? [SPOT[0], 1.6, SPOT[2]] : ballAt(B), { k: seg(B, 120.3, 120.5) * (1 - seg(B, 120.93, 120.972)) });
                if (n === 'plinth' && B > 120.45) { const pull = seg(B, 120.45, 120.62) * (1 - seg(B, 120.94, 120.972)), Q = { ...P, hands: { ...P.hands } }; for (const [k, y] of [['R', 1.02], ['L', 1.25]]) Gang.hold(Q, k, [-8.1, y - 0.45 * seg(B, HOIST[0], HOIST[1]), -6.35], [Math.sin(yaw), 0, Math.cos(yaw)], [0, 1, 0], { r: 0 }); P = pull >= 1 ? Q : Moves.mix(P, Q, pull); }
                if (P.p[1] < 0.01 && P.feet.R.p && P.feet.L.p && V.len(V.sub(F.cam.eye, P.p)) < 11) Gang.sink(F, P, 0.02 * (0.4 + (P.h ?? 0)));
                Film.folk(F, n, P); out[n] = P;
            });

            // ── the loads ──────────────────────────────────────────────────────────────────
            const skip = [], WELL = ['column', 'basin', 'water', 'bowl'], GREEN = ['leaves', 'trunk', ...Plaza.ORANGES.map((_, i) => 'orange' + i)], load = (n, M) => F.cast.push({ s: Plaza.mesh(n, Score.thing(n, t)), M });
            if (!W.home) {
                skip.push(...WELL, 'jets'); for (const n of WELL) load(n, wellM); F.loose.within(wellM, () => Plaza.jets(F.loose, t, Score.thing('jets', t)));
                const sides = [6, 12, 28, 60][Score.thing('basin', t)] ?? 60, q = (i) => mp(wellM, [FO[0] + Math.sin(((i + (sides <= 8 ? 0.5 : 0)) / sides) * TAU) * 1.95, 0.004, FO[2] + Math.cos(((i + (sides <= 8 ? 0.5 : 0)) / sides) * TAU) * 1.95]); // it has an underside, seen when it is carried
                F.people.look({}).color('#a9808f'); for (let i = 0; i < sides; i++) F.people.tri(mp(wellM, [FO[0], 0.004, FO[2]]), q(i + 1), q(i));
            }
            // the tree on a head, then on its mark
            const T0 = tree(B), head = B < 115.5 ? out.drum : out.lug, onHead = head?.top?.[1] ?? 1.7; let ty = 0;
            if (B > 112.3 && B < 118.9) { const u1 = clamp((B - 112.3) / 0.4), u2 = clamp((B - 118.72) / 0.17); ty = B < 112.7 ? onHead * u1 + 3.4 * u1 * (1 - u1) : B < 115 || B > 116.9 ? (onHead + 0.2 * four * (B < 118.72 ? 1 : 0)) * (1 - u2) + 1.5 * u2 * (1 - u2) : 0; }
            if (B > 112.3 && B < 118.9) { skip.push('leaves', 'trunk', 'orange*'); const M = mm(frame([T0[0], ty, T0[2]], [0, (K(TA, B) - at_) * D, 0]), frame([-TR[0], 0, -TR[2]])); for (const n of GREEN) load(n, M); out.treeM = M; }
            if (B > 112.3 && B < 118.97) { const u = seg(B, 112.3, 112.7), q = out.lamp ?? lamp(B); skip.push('lamp'); load('lamp', mm(frame([mix(LA[0], q[0], u), B < 112.7 ? 2.4 * u * (1 - u) * 2 + 0.34 * u : (0.34 + 0.1 * four) * (1 - seg(B, 118.9, 118.97)), mix(LA[2], q[2], u)]), frame([-LA[0], 0, -LA[2]]))); }
            // the horizon: a strip of dark houses, lit by what her eyes were made of
            const eyes = Score.deals.find((d) => d.id === 'eyes-0'), lit = Math.min(Plaza.LIT, Math.floor((Plaza.LIT * Film.planOf(eyes).filter((f) => t >= f.land).length) / eyes.n));
            const sk = { a: (180 - sky(B)) * D, y: SKY_Y + 0.22 * four, home: sent(B), lights: lit };
            if (B < 115.05) {
                skip.push('hill'); if (B >= 112.5) { Props.skyline(F, sk); }
                F.still.push(Plaza.far()); 
            }
            // the arcade
            const place8 = Props.arcadeAt(C); if (!home || C.lift.some((v) => v > 1e-4)) { skip.push('arcade'); Props.arcade(F, C); }
            Marks.town(F, { skip });

            // ── what her triangles become ──────────────────────────────────────────────────
            const corner = (s, i, M) => { const k = ((i % s.n) + s.n) % s.n; return { c: s.corners(k).map((p) => (M ? mp(M, p) : p)), col: Film.colorOf(s, k) }; }, ends = {};
            ends['eyes-0'] = (i) => { const w = Math.min(Plaza.LIT - 1, Math.floor((i / eyes.n) * Plaza.LIT)), win = Plaza.WINDOWS[w], k = win.k, h = Plaza.HOUSES[k], M = houseM(k, sk), p = mp(M, [win.p[0] - h[0], win.p[1] - h[1], win.p[2] - h[2]]), z = 0.06; return { c: [p, V.add(p, [z, 0, 0]), V.add(p, [0, z, 0])], col: rgb('#ffd98a') }; };
            const toArch = (i, n, x, y) => { const bb = clamp(Math.ceil((mix(x, y, i / n) - 115.25) / 0.18), 0, 7); return corner(Plaza.mesh('arch' + bb, 2), i * 7, place8.bay[bb]); };
            ends['arms-0'] = (i) => toArch(i, 624, 115.5, 116); ends['legs-0'] = (i) => toArch(i, 528, 116.25, 116.75);
            ends['boots-0'] = (i) => corner(Plaza.mesh(i % 3 ? 'basin' : 'column', 1), i * 5, wellM); ends['guitar-0'] = (i) => corner(Plaza.mesh(i % 3 ? 'bowl' : 'column', 2), i * 5, wellM);
            ends['lock-0'] = (i) => corner(i % 4 ? Plaza.mesh('leaves', 2) : Plaza.mesh('orange' + ((i >> 2) % 12), 3), i * 3, out.treeM);

            // ── the dog ────────────────────────────────────────────────────────────────────
            { const p = dogAt(B), q = dogAt(B + 0.02), q0 = dogAt(B - 0.02), d = V.sub(q, q0), sp = Math.hypot(d[0], d[2]) / 0.04, m0 = Marks.at(112).purl.yaw, m1 = Marks.at(121).purl.yaw, P = Purl.stand({ p, yaw: angle(B < 117 ? m0 : m1, Math.atan2(d[0], d[2]), io((sp - 0.4) / 1.6)) }); if (sp > 0.4) Purl.trot(P, dogRun(B), { step: B > 117 && B < 118.3 ? 0.68 : 0.42, lift: 0.15 * clamp(sp / 3) * (sp > 7 ? 1.3 : 1) }); P.wag = Purl.wag(b); const h = Gang.hop(60, after(t, V.len(p)), 0.8); if (h > 0) P.p = [p[0], h, p[2]]; Purl.draw(F.people, P, Score.n('purl', t), { t }); }

            her(F, B, b, t, ends, four);
        },
    };

    // where Props.skyline has house k at that moment: the same sum, for the light that flies to it
    function houseM(k, { a, y, home, r = 4.3, k: z = 0.3 }) {
        const h = Plaza.HOUSES[k], u = io(home * 1.7 - 0.7 * ((h[0] + 13) / 26)), ang = a + (h[0] * z) / r, rad = r + (h[2] < -18.5 ? 0.62 : 0.2) * (z / 0.3), p = V.lerp([Math.sin(ang) * rad, y + (h[1] - 1.2) * z, -Math.cos(ang) * rad], [h[0], h[1], h[2]], u), s = mix(z, 1, u); p[1] += 3.4 * Math.sin(PI * u);
        return mm(frame(p), mm(RY(-ang * (1 - u)), [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0]));
    }

    // ── she ────────────────────────────────────────────────────────────────────────────────
    function yawAt(B) { return K([[112, 0], [112.4, 3], [113, 9], [113.5, 3], [114, -9], [114.5, -27], [115, -52], [115.5, -91], [116, -146], [116.5, -202], [117, -253], [117.5, -295], [118, -325], [118.5, -343], [119, -353], [119.6, -359], [120, -360], [121, -360]], B) * D; }
    function her(F, B, b, t, ends, four) {
        const yaw = yawAt(B), P = Tris.play(Tris.stand({ p: [0, 0, 0], yaw }), b, { amp: 1 });
        // she turns on the spot: a boot is put down on every half beat, where she will be when it is under her
        const turning = io((Math.abs(yawAt(B + 0.03) - yawAt(B - 0.03)) / 0.06 / D - 12) / 30);
        if (turning > 0) for (const [k, o] of [['R', 0], ['L', 0.5]]) {
            const x = b - o, n = Math.floor(x), f = x - n, at = (m) => yawAt((m + o + 0.25) / 4), y = f < 0.5 ? at(n) : mix(at(n), at(n + 1), io((f - 0.5) / 0.5)), rel = y - yaw, h = f < 0.5 ? 0 : Math.sin(PI * (f - 0.5) * 2), q = P.feet[k], c = Math.cos(rel), s = Math.sin(rel), z = Tris.stand().feet[k];
            P.feet[k] = { ...q, p: V.lerp(q.p, [z.p[0] * c + z.p[2] * s, 0.12 * h, -z.p[0] * s + z.p[2] * c], turning), yaw: mix(q.yaw ?? 0, (z.yaw ?? 0) + rel, turning), pitch: mix(q.pitch ?? 0, 0.3 * h, turning) };
        }
        if (B < 112.6) { // the stamp
            const x = (B - 112) / (STAMP - 112), up = x < 1 ? E.bump(clamp(x / 1.12)) ** 0.8 * (x > 0.62 ? 1 - ((x - 0.62) / 0.38) ** 2 : 1) : 0, st = t - STAMPED, hit = st > 0 ? Math.exp(-st * 7) : 0;
            P.feet.R = { ...P.feet.R, p: [P.feet.R.p[0], 0.5 * up, P.feet.R.p[2] + 0.2 * up], pitch: -0.35 * up }; P.y += 0.05 * up - 0.13 * hit * Math.cos(st * 16); P.squash = 1 - 0.07 * hit * Math.cos(st * 16); P.tilt = [P.tilt[0] - 0.1 * up + 0.07 * hit, P.tilt[1], P.tilt[2] - 0.08 * up];
            if (st >= 0) { halo(F, [P.feet.R.p[0], 0, P.feet.R.p[2] + 0.05], st); Gang.slab(F, [P.feet.R.p[0], 0, P.feet.R.p[2] + 0.06], 0.045 * Math.exp(-st * 3)); }
        }
        const hook = seg(B, 120.72, 120.95); if (hook > 0) { const L = P.feet.L, Q = Props.hook({ ...P, feet: { ...P.feet } }, 'L').feet.L; P.feet = { ...P.feet, L: { p: V.add(V.lerp(L.p, Q.p, hook), [0, 0.25 * E.bump(hook), 0]), yaw: mix(L.yaw ?? 0, Q.yaw, hook), pitch: mix(L.pitch ?? 0, 0, hook) } }; }
        if (B < OFF[0] || B >= 120.98) { Film.tris(F, P, { ends, stream: { lift: 0.5 } }); if (Score.her(t).Q.handR === 0) hands(F, B, P); if (B >= 120.98) finished(F, B); return; }
        undress(F, B, P, ends);
    }
    // her two hands of light, as white as the section before leaves them, cooling to their own
    // colour; the one on the neck is drawn over it, open, for as long as she has arms of metal
    function hands(F, B, P) {
        const w = mix(1.5, 1, seg(B, 112.2, 113)), c = V.lerp(rgb('#d9fff4'), rgb(Tris.K.limb), seg(B, 112.2, 113)), col = '#' + c.map((v) => Math.round(clamp(v) * 255).toString(16).padStart(2, '0')).join(''), k = 1 - seg(B, 115.2, 115.5);
        Chip.lightHand(F.lines, P, { col, width: 2.6 * w }); if (k <= 0) return;
        const r = Tris.rig(P), W = { path: (p, c0, x, z) => { const string = c0 === '#fff0c2', x1 = string ? x * 3 * (w - 1) : x * mix(1.15, 1.5, (w - 1) / 0.5) * k; if (x1 > 0.05) F.lines.path(p.map((q) => V.lerp(q, F.cam.eye, 0.02)), string ? '#d9fff4' : col, x1, z); }, line: () => {} };
        Tris.light(W, P, { ...r, armL: r.armL.h.grip ? { ...r.armL, h: { curl: 0.62, thumb: 0.6 } } : r.armL }, { ...Score.her(F.t).levels, arms: 1, legs: 1, boots: 1, guitar: 1, handL: 0, handR: 1 }, 0);
    }
    function halo(F, c, st, { speed = 20, life = 0.75, r0 = 0.3, width = 6 } = {}) {
        if (st < 0 || st > life) return; const u = st / life, r = r0 + speed * st * (1 - 0.35 * u), n = 96;
        for (const [k, w] of [[0, 1], [0.16, 0.5], [0.34, 0.25]]) { const q = r - k * (0.5 + r * 0.08); if (q > 0.05) F.lines.path(Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return [c[0] + Math.sin(a) * q, 0.012, c[2] + Math.cos(a) * q]; }), '#fff0c0', width * w * (1 - u) ** 1.2); }
    }
    function finished(F, B) { const c = ballAt(B); Ball.draw(F, { p: c }); rope(F, B, c); }
    // a line of light from the tip of the tower: it comes down for the ball while the last hoops
    // are in the air, and its other end is in Plinth's fists
    function rope(F, B, c) {
        const down = seg(B, 120.46, 120.66), tip = Plaza.TIP, hands = [-8.1, 1.25 - 0.45 * seg(B, HOIST[0], HOIST[1]), -6.35]; if (down <= 0) return;
        if (B < HOIST[1]) F.lines.line(tip, V.lerp(tip, Ball.top(c), down), '#ffe2a0', 2.2); F.lines.line(tip, V.lerp(tip, hands, down), '#ffe2a0', 1.6 * (1 - seg(B, 120.945, 120.972)));
        const st = Song.bar(B) - Song.bar(HOIST[1]); if (st >= 0) for (const [k, w] of [[0, 5], [0.35, 2.5]]) { const r = 1.05 + 14 * Math.max(0, st - k * 0.06); F.lines.path(Array.from({ length: 49 }, (_, i) => [c[0] + Math.sin((i / 48) * TAU) * r, c[1] - 0.35, c[2] + Math.cos((i / 48) * TAU) * r]), '#fff0c0', w * Math.max(0, 1 - st * 5)); }
    }

    function undress(F, B, P, ends) {
        const t = F.t, u = (B - OFF[0]) / (OFF[1] - OFF[0]), n = clamp(Math.floor(u * LATS + 1e-6), 0, LATS), apart = seg(B, OPEN[0] - 0.03, OPEN[1]);
        // she pulls herself out of it to the right, and then has a look at it
        const see = seg(B, 120.22, 120.34) * (1 - seg(B, 120.56, 120.68)), pull = E.bump(clamp((B - 120.05) / 0.3)); P.tilt = [P.tilt[0], P.tilt[1], P.tilt[2] - 0.13 * pull + 0.1 * see]; P.shift = [P.shift[0] + 0.12 * pull, P.shift[1]]; P.yaw += -0.62 * see; P.look = [-0.9 * see, 0]; if (see > 0) for (const k of ['R', 'L']) { const f = P.feet[k], c = Math.cos(0.62 * see), s = Math.sin(0.62 * see); P.feet[k] = { ...f, p: [f.p[0] * c + f.p[2] * s, f.p[1], -f.p[0] * s + f.p[2] * c], yaw: (f.yaw ?? 0) + 0.62 * see }; }
        const swell = seg(B, 119.6, 120.0) * (1 - seg(B, 120.12, 120.3)); Ball.hold(P, 0, { up: 1, out: swell });
        const r = Tris.rig(P), f = { ...F, live: EarlyCG.soup() }, res = Film.tris(f, P, { ends, only: (p) => p !== 'body' }); Chip.lightHand(F.lines, P);
        // her body: what is left of the chrome from the crown down, and the box of twelve inside it
        const hi = Tris.part('body', P, DEAL.a, { r }), oh = bodyOrder(); let k = 0; for (const x of paid()) if (t < x.dep) k++;
        const a0 = F.live.n; for (let i = 0; i < k; i++) F.live.take(hi, oh[i]);
        const free = E.spring((t - Song.bar(120.72)) * 1.0, 3, 9), z = 0.86 + 0.14 * clamp(free, 0, 1.12); F.live.color(Tris.K.teal).look({}).within(r.body, () => F.live.box(Tris.B.w * z, Tris.B.h * z, Tris.B.d * Math.min(1, z))); F.her = res.n + F.live.n - a0;
        F.live.all(f.live);
        // the rings
        const sk = skin(), c = ballAt(B, r), M = mm(frame(c), frame([0, 0, 0], [r.b0[4] * 0, P.yaw * (1 - apart), 0])), y = OPEN[0], shut = seg(B, y, OPEN[1] - 0.02);
        const dir = (h, kk) => { const v = PI / 2 - h * PI, q = h <= 0 || h >= 1 ? 0.004 : Math.cos(v); return [q * LON[kk][0], Math.sin(v), q * LON[kk][1]]; };
        let done = 0; for (let i = LATS - 1; i >= 0; i--) if (B >= landed(i)) done++;
        const round = B >= OPEN[1]; // it is a ball: as many rings as it has been given
        if (round) { F.glass = { ...F.glass, s: closedBall(Math.max(3, done)), M }; if (done >= LATS) F.live.within(M, Ball.hook); }
        else {
            // still a jersey: circle i between her skin and the gold
            const first = Math.max(KEEP, LATS - n), wide = (i) => mix(0.06, 0.2, i / LATS), x = 1 - u + 1 / LATS, m = (i) => { const q = clamp((x - (i / LATS - wide(i))) / wide(i)); return q * q * (2.2 - 1.2 * q); };
            const pos = [], tone = []; for (let i = KEEP; i <= LATS; i++) { const g = m(i) * (1 - shut), h = mix(i / LATS, (i - KEEP) / (LATS - KEEP), shut); tone[i] = g; pos[i] = LON.map((_, kk) => V.lerp(mp(M, V.mul(dir(h, kk), Ball.R * 1.002)), mp(r.body, sk[i][kk]), g)); }
            band(F.live, pos, tone, first, LATS);
        }
        // the hoops in the air
        for (let i = KEEP - 1; i >= 0; i--) {
            const T0 = ringAt(i), q = clamp((B - T0) / (landed(i) - T0)); if (B < T0 || q >= 1) continue;
            const e = io(q), top = mp(M, [0, Ball.R * 0.93, 0]), from = mp(r.body, [0, sk[i][0][1], 0]), hc = V.add(V.lerp(from, top, e), [0, 0.95 * Math.sin(PI * Math.min(1, q * 1.15)) * (q < 0.87 ? 1 : 1), 0]), rad = mix(1, 0.62, e), pos = [], tilt = frame(hc, [0, 0, 0.9 * Math.sin(PI * e)]);
            for (const j of [i, i + 1]) pos[j] = LON.map(([lx, lz], kk) => { const s0 = V.mul(V.sub(mp(r.body, sk[j][kk]), from), 1 + 0.14 * Math.min(1, q * 6)), flat = mp(tilt, [lx * 0.52 * rad, (i + 0.5 - j) * 0.09, lz * 0.52 * rad]); return V.lerp(V.add(hc, s0), flat, io(q * 2.2)); });
            band(F.live, pos, { [i]: 1 - io(q * 1.6), [i + 1]: 1 - io(q * 1.6) }, i, i + 1, 1);
        }
        // her face, drawn on whatever is left of her
        if (round && F.glass && F.cam) {
            const s = EarlyCG.soup(), w = EarlyCG.wires(); Tris.draw(s, w, P, Tris.level(0), { chrome: 1 }); const b0 = [...r.b0]; b0[3] += 2.4 * (1 - E.out(seg(B, OPEN[1], OPEN[1] + 0.07))); const map = Ball.twin(c, b0, { eye: F.cam.eye }); if (map.out >= 0.02) { F.glass.image = Ball.image(s, c, { map }, F.glass.image); F.glass.lines = Ball.imageLines(w, c, { map }, F.glass.lines); }
        }
        rope(F, B, c);
    }
    // rings a..b−1 between the circles pos[a..b], from teal (tone 1) to gold
    function band(out, pos, tone, a, b, loose = 0) {
        const nor = {}; for (let i = a; i <= b; i++) nor[i] = LON.map((_, k) => { const A = pos[i], up = pos[Math.max(a, i - 1)] ?? A, dn = pos[Math.min(b, i + 1)] ?? A, q = V.cross(V.sub(A[(k + 1) % SIDES], A[(k + SIDES - 1) % SIDES]), V.sub(up[k], dn[k])); return V.len(q) > 1e-9 ? V.norm(q) : [0, i <= a ? 1 : -1, 0]; });
        const col = (i) => V.lerp(GOLD, TEAL, io((tone[i] - 0.45) / 0.5)), put = (p, q, s) => { out.tri(pos[p[0]][p[1]], pos[q[0]][q[1]], pos[s[0]][s[1]], nor[p[0]][p[1]], nor[q[0]][q[1]], nor[s[0]][s[1]]); let o = (out.n - 1) * EarlyCG.ST * 3 + 6; for (const v of [p, q, s]) { const c = col(v[0]); for (let k = 0; k < 3; k++) out.d[o + k] = c[k]; o += EarlyCG.ST; } };
        for (let i = a; i < b; i++) { out.look(loose ? { smooth: 1, chrome: 0.35, glow: 0.42 } : { smooth: 1, gloss: 1, chrome: 1 }); for (let k = 0; k < SIDES; k++) { const j = (k + 1) % SIDES; put([i + 1, k], [i + 1, j], [i, j]); put([i + 1, k], [i, j], [i, k]); } }
    }
})());
