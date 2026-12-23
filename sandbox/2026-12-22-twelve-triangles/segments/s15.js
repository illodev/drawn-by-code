// Bars 112 to 121: the haul home, one unbroken take. She is the hub and the lane has become a ring:
// the town walks round her on straight backs, always in at the right edge, behind her, out at the
// left to its place, while the lens, inside the ring, turns against the traffic, once all the way.
// It breathes: lens and traffic go together, then nearly rest while something of hers is paid, with
// clean sky behind it and the load it is for at the right. Every load hops on every step.
// Everything that moves is a function of the bar (PLAN, below); angles are degrees round her from
// the lens of bar 121 (+z) towards the right, so the traffic is «the angle grows».
//   112  a boot, close. It comes down, a ring of light runs out and what it reaches jumps, for it
//        weighs nothing any more. Quoin catches the fountain on the tip of his pole
//   113  the horizon, dark, on three heads; the light of her eyes goes to its windows, and they
//        throw it home over the wall, three houses at a time
//   115  the arcade: each arch turns round while her triangles are landing on it
//   117  the fountain again, on six; tree, lamp, and a dog going the other way under all of it
//   119  the gold swells round her and she steps out of it: a flat box beside its round self. She
//        looks, lays a hand on it, turns away; and only then does the rope take it
Film.segment((() => {
    const { V, frame, mm, mp, md, basis, rgb } = EarlyCG, { E, clamp, mix, seg, path, hash } = Film, PI = Math.PI, TAU = PI * 2, D = PI / 180, io = E.io;
    const pol = (a, r, y = 0) => [Math.sin(a * D) * r, y, Math.cos(a * D) * r], RY = (a) => frame([0, 0, 0], [0, a, 0]), wrap = (a) => a - TAU * Math.round(a / TAU), angle = (a, b, u) => a + wrap(b - a) * u;
    const deg = (p) => ((Math.atan2(p[0], p[2]) / D) + 360) % 360, dist = (p) => Math.hypot(p[0], p[2]), K = (list, B) => path(list, B);
    // what is carried hops at every step and is down again on the beat; on four, when she leans back,
    // it leaves the palms by a hand's breadth
    const hop = (B) => { const x = B * 4, n = Math.floor(x + 1e-6); return (n % 4 === 3 ? 0.17 : 0.075) * E.bump((x - n - 0.12) / 0.88); };

    // ── the lens ───────────────────────────────────────────────────────────────────────────
    // through the points of a list without ever turning back or past them: where two slow stretches
    // have a fast one between them they stay slow. Its ends go on at the speed they had
    const flow = (L) => { const d = L.slice(1).map((p, i) => (p[1] - L[i][1]) / (p[0] - L[i][0])), m = L.map((_, i) => (i === 0 ? d[0] : i === d.length ? d.at(-1) : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i]))); return (x) => { let i = 0; while (i + 2 < L.length && x >= L[i + 1][0]) i++; const h = L[i + 1][0] - L[i][0], u = clamp((x - L[i][0]) / h), v = 1 - u; return L[i][1] * v * v * (1 + 2 * u) + m[i] * h * u * v * v + L[i + 1][1] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * v; }; };
    const theta = flow([[111.6, 40], [112.3, 34], [112.7, 21], [113, 13], [113.5, -12], [114.3, -20], [115.55, -118], [115.85, -127], [116.3, -183], [116.6, -193], [117.15, -258], [117.45, -269], [117.8, -298], [118.1, -307], [118.5, -345], [119, -351], [119.6, -358], [120, -361], [120.45, -360], [121, -350], [121.3, -345]]);
    // a boot on the paving; up and back with the ring of light to the whole of her; low when the
    // arches and the fountain go over; then the two-shot of bar -10, and from the paving again
    const RAD = [[111.6, 1.92], [112.28, 1.76], [112.7, 3.6], [113.5, 3.25], [114.3, 3.2], [115.3, 3.25], [115.85, 3.4], [116.6, 3.5], [117.15, 3.6], [117.6, 3.55], [118.4, 3.55], [119, 3.5], [119.5, 3.8], [119.85, 4.6], [120.3, 4.5], [120.75, 5.25], [121, 5.4], [121.3, 5.5]];
    const EYE = [[111.6, 0.22], [112.28, 0.2], [112.7, 0.8], [113.1, 0.95], [113.5, 1.25], [114.3, 1.3], [115.3, 0.85], [115.85, 0.72], [116.3, 0.85], [116.7, 1.2], [117.15, 1.3], [117.6, 1.0], [118.1, 0.7], [118.5, 0.8], [119, 1.2], [119.5, 1.35], [119.85, 1.45], [120.35, 1.35], [120.75, 0.8], [121, 0.7], [121.3, 0.65]];
    const AIM = [[111.6, 0.32], [112.12, 0.31], [112.28, 0.24], [112.7, 1.5], [113.1, 1.56], [113.5, 1.5], [114.3, 1.52], [115.3, 1.62], [115.85, 1.68], [116.3, 1.5], [116.7, 1.22], [117.15, 1.12], [117.6, 1.32], [118.1, 1.62], [118.5, 1.6], [119, 1.44], [119.5, 1.28], [119.85, 1.12], [120.35, 1.2], [120.75, 1.95], [121, 2.02], [121.3, 2.05]];
    const FOV = [[112.28, 0.47], [112.7, 0.92], [113.4, 0.84], [114.6, 0.84], [115.6, 0.89], [117.2, 0.89], [118.2, 0.84], [119, 0.82], [119.5, 0.72], [119.85, 0.63], [120.3, 0.63], [120.75, 0.88], [121, 0.89]];
    // the whole lens to one side, and only what it looks at
    const TRUCK = [[111.6, -0.03], [112.28, -0.05], [112.7, 0], [119.3, 0], [119.85, -1], [120.35, -1], [120.8, -0.25], [121, -0.2]], ASIDE = [[120.35, 0], [120.8, -0.7], [121, -0.75], [121.3, -0.8]];
    function lens(B) { const whirl = seg(B, 114.6, 115.6) * (1 - seg(B, 117.2, 118.2)), x = K(TRUCK, B); return { eye: V.add(pol(theta(B), K(RAD, B), K(EYE, B)), [x, 0, 0]), at: [x + K(ASIDE, B), K(AIM, B), B < 112.7 ? 0.1 * (1 - seg(B, 112.28, 112.7)) : 0], fov: K(FOV, B), roll: 0.035 * whirl }; }

    // ── the loads ──────────────────────────────────────────────────────────────────────────
    const FO = Plaza.F, TR = Plaza.TREE, LA = Plaza.LAMP, af = deg(FO), rf = dist(FO), at_ = deg(TR), rt = dist(TR), al = deg(LA), rl = dist(LA), STAMP = 112.25;
    // the fountain. First on the tip of one man's pole, slowly spinning; then, richer, on six pairs of hands
    const FA = flow([[112.72, af], [112.95, 222], [113.15, 231], [113.35, 246], [113.55, 262], [114, 272], [115.3, 250], [116.4, 229], [116.9, 236], [117.15, 237], [117.45, 229], [117.8, 215], [118.1, 213.5], [118.42, af]]), FR = [[112.72, rf], [113.2, 4.1], [113.5, 5], [114, 7.2], [116.4, 7.2], [116.8, 6.2], [117.15, 5.2], [117.45, 4.5], [118.1, 4.03], [118.42, rf]];
    const HIGH = 2.28, LOW = 1.5, TAKE = 112.75, POLE = { long: 1.95, r: 0.033, ahead: 0.44 };
    function fountain(B) {
        const up0 = STAMP + 0.05, a = FA(B), r = K(FR, B), alone = B > up0 && B < 114.6; let y = 0;
        if (B > up0 && B < TAKE) { const u = (B - up0) / (TAKE - up0); y = HIGH * u + 5.2 * u * (1 - u); } else if (B >= TAKE && B < 114.6) y = HIGH * (1 - seg(B, 114.1, 114.5)) + hop(B) * 1.3 * seg(B, 113, 113.1) - 0.12 * E.bump((B - TAKE) / 0.1); else if (B > 116.4 && B < 118.5) y = LOW * seg(B, 116.4, 116.8) * (1 - 0.74 * seg(B, 118.2, 118.4)) * (B < 118.4 ? 1 : 1 - ((B - 118.4) / 0.08) ** 2) + (B > 116.9 && B < 118.2 ? hop(B) : 0);
        const k = alone ? seg(B, TAKE - 0.1, TAKE + 0.1) : 0;
        return { p: pol(a, r), y: Math.max(0, B >= 118.48 ? 0 : y), yaw: (a - af) * D + (alone ? 2.4 * (B - up0) : 0), tilt: [0.05 * k * Math.sin(B * 21), 0.05 * k * Math.sin(B * 17 + 1)], home: B <= up0 || B >= 118.48 };
    }
    // the tree on a flat head, the lamp in two hands: first pass 112–114.4, second 117.6–119
    const TA = flow([[112.3, at_], [112.7, 160], [113, 178], [113.25, 194], [113.5, 207], [114.2, 221], [114.6, 236], [115.2, 248], [116.4, 205], [117.2, 150], [117.7, 118], [118.1, 126], [118.45, 137], [118.72, at_]]), TT = [[112.3, rt], [113, 4.3], [114, 4.5], [114.4, 5.5], [115, 7], [116.4, 7.2], [117.2, 6.4], [117.7, 5.4], [118.1, 4.9], [118.45, 4.5], [118.72, rt]];
    const LAA = flow([[112.6, 143], [113, 158], [113.25, 174], [113.5, 192], [114.2, 208], [114.6, 222], [115.2, 236], [116.4, 205], [117.2, 140], [118, 112], [118.5, 128], [118.95, al]]), LR = [[112.7, 4.3], [114, 4.3], [114.4, 5], [115, 7.6], [116.4, 8], [117.2, 7.6], [118, 7.4], [118.95, rl]];

    // the skyline: the angle of its middle. It stays at her right while her eyes are paid; then it is
    // thrown home from there, from its left end on, three houses on every half beat, low over the wall
    const sky = flow([[112.2, 52], [113, 74], [113.5, 80], [114.3, 86], [114.7, 98], [115.2, 112], [115.6, 122]]), SKY_Y = 1.6, SMALL = 0.3, TOWN = Plaza.HOUSES.length;
    const RANK = Plaza.HOUSES.map((h, k) => [h[0], k]).sort((a, b) => a[0] - b[0]).reduce((R, [, k], i) => ((R[k] = i), R), []), HOME = (k) => 114.375 + 0.125 * Math.floor(RANK[k] / 3) - 0.012 * (RANK[k] % 3), FLY = 0.29, DONE = 114.9;

    // the arcade: eight arches hinged in a chain. `ring`: where it is as the colonnade; `chain`:
    // any curl, from the frame of its first hinge
    const X0 = Plaza.X0, BAY = Plaza.BAY, CURL = 0.74, TH = Plaza.STEP * CURL, RR = BAY / (2 * Math.sin(TH / 2)), PASS = (b) => 115.25 + 0.18 * b, UNDER = 1.55;
    const lead = flow([[113, 30], [114.6, 62], [115, 78], [115.25, 88], [115.55, 98], [115.85, 103], [116.3, 120], [116.6, 127], [117.15, 159], [117.5, 176]]);
    const ring = (B) => { const a = lead(B); return { f: CURL, yaw: (a - 180) * D, h: pol(a + TH / D / 2, RR) }; }, OUT = 117.44, WALL = { f: 0, yaw: 0, h: [X0, 0, Plaza.Z] };
    function curl(B) {
        if (B <= 112.45 || B >= 118.3) return WALL;
        if (B < 113.4) { const u = seg(B, 112.45, 113.4), R = ring(113.4); return { f: CURL * u, yaw: R.yaw * u, h: V.lerp(WALL.h, R.h, u) }; }
        if (B <= OUT) return ring(B);
        // out of the picture at the left, it is a row again when it comes in at the right, along its wall
        const u = seg(B, OUT, 118.25), v = 1 - u, c = CURL * 0.22 * v; return { f: c, yaw: 3.5 * Plaza.STEP * c, h: [X0 + 4.4 * v, 0, Plaza.Z + 1.1 * (1 - seg(B, 117.9, 118.28))] };
    }
    const airy = (B) => (B < 112.42 ? 0 : B < 115 ? mix(K([[112.42, 0], [112.52, 1.7], [112.65, 4.2], [112.8, 6.6], [113.1, 8.6], [113.9, 8.8]], B), UNDER, seg(B, 113.9, 114.55)) : UNDER * (1 - seg(B, 117.95, 118.3))) + hop(B) * seg(B, 114.5, 114.6) * (1 - seg(B, 117.9, 118)); // on their hands from here on, and hopping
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
    const tree = (B) => pol(TA(B), K(TT, B)), lamp = (B) => pol(LAA(B), K(LR, B)), behind = (B) => V.add(pol(FA(B), K(FR, B)), pol(FA(B) - 90, POLE.ahead));
    const SLOT = { quoin: [152, 1.72], drum: [92, 1.78], skittle: [40, 1.75], jug: [-18, 1.75], egg: [-74, 1.75], bap: [-126, 1.72] };
    const slot = (n) => (B) => { const w = fountain(B), a = FA(B) + SLOT[n][0]; return V.add(w.p, pol(a, SLOT[n][1] + 0.75 * seg(B, 118.24, 118.4))); };
    const pier = (b) => (B) => { const M = Props.arcadeAt(chain(B)).hinge[b], p = mp(M, [0, 0, -0.27]); return [p[0], 0, p[2]]; };
    const sit = (o, r = 4.32) => (B) => pol(sky(B) + o, r);
    const WAYS = {
        quoin: [mark(112, 'quoin'), [112.3, 112.7, behind], [114.4, 115, slot('quoin')], [118.5, 120.6, mark(121, 'quoin')]],
        drum: [mark(112, 'drum'), [112.27, 112.6, tree], [114.6, 116.4, slot('drum')], [118.5, 120.4, mark(121, 'drum')]],
        taper: [mark(112, 'taper'), [112.2, 112.75, (B) => V.add(lamp(B), pol(LAA(B), -0.32))], [118.97, 120, mark(121, 'taper')]],
        skittle: [mark(112, 'skittle'), [112.25, 112.8, sit(42)], [115, 116.8, slot('skittle')], [118.45, 120.3, mark(121, 'skittle')]],
        jug: [mark(112, 'jug'), [112.25, 112.8, sit(13)], [115.1, 116.8, slot('jug')], [118.45, 120.3, mark(121, 'jug')]],
        lug: [mark(112, 'lug'), [112.25, 112.8, sit(-17)], [115.4, 117, tree], [118.72, 119.7, mark(121, 'lug')]],
        plinth: [mark(112, 'plinth'), [112.3, 114.7, pier(0)], [118.35, 119.3, mark(121, 'plinth')]],
        bap: [mark(112, 'bap'), [112.27, 114, pier(1)], [116.3, 117.1, slot('bap')], [118.5, 120.6, mark(121, 'bap')]],
        egg: [mark(112, 'egg'), [113, 114.7, pier(2)], [116.35, 117.1, slot('egg')], [118.45, 119.6, mark(121, 'egg')]],
        shim: [mark(112, 'shim'), [112.27, 112.55, () => pol(6, 5.4)], [112.8, 114.7, pier(3)], [118.35, 119.3, mark(121, 'shim')]],
        bell: [mark(112, 'bell'), [112.5, 114.7, pier(4)], [118.35, 119.3, mark(121, 'bell')]],
        pear: [mark(112, 'pear'), [112.5, 114.7, pier(5)], [118.35, 119.3, mark(121, 'pear')]],
        bobbin: [mark(112, 'bobbin'), [112.27, 112.55, () => pol(40, 5.6)], [112.7, 114.7, pier(6)], [118.35, 119.3, mark(121, 'bobbin')]],
        top: [mark(112, 'top'), [112.4, 114.7, pier(7)], [118.35, 119.3, mark(121, 'top')]],
    };
    const NAMES = Object.keys(WAYS);
    const round = (p, q, u) => pol(angle(deg(p) * D, deg(q) * D, u) / D, mix(dist(p), dist(q), Math.min(1, u * 2))); // along the ring, not across it: behind the lens, to where their pier will come down
    const place = (n, B) => { const W = WAYS[n]; let p = W[0](B); for (let i = 1; i < W.length; i++) { const [a, b, f] = W[i]; if (B <= a) break; const far = (b >= 114 && b < 115 && a < 114) || (a >= 114 && a < 118 && !f.close); p = B >= b ? f(B) : (far ? round : V.lerp)(p, f(a < 114 && far ? b : B), io((B - a) / (b - a))); } return p; };
    const velocity = (n, B, h = 0.03) => { const a = Math.max(112, B - h), b = Math.min(121, B + h); return V.mul(V.sub(place(n, b), place(n, a)), 1 / (b - a)); };
    // from when to when each of them has a load, and which
    const LOAD = {
        quoin: [[111.8, 114.4, 'pole'], [116.5, 118.42, 'well6']], drum: [[112.5, 114.6, 'tree'], [116.5, 118.42, 'well6']], taper: [[112.6, 118.97, 'lamp']], skittle: [[112.6, 114.2, 'sky'], [116.8, 118.42, 'well6']], jug: [[112.6, 114.42, 'sky'], [116.8, 118.42, 'well6']], lug: [[112.6, 114.62, 'sky'], [116.9, 118.76, 'tree']],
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
    // Her bars 31 to 33 backwards: ring by ring from the boots up the gold swells off her until she
    // is the golden ball once more, her two eyes on it, and then the flat box steps out at its side
    const LATS = Ball.RINGS, SIDES = 72, LON = Array.from({ length: SIDES }, (_, k) => [Math.sin((k / SIDES) * TAU), Math.cos((k / SIDES) * TAU)]), GOLD = rgb(Ball.GOLD), TEAL = rgb(Tris.K.teal);
    const DEAL = Score.deals.find((d) => d.id === 'body-0'), OFF = [119, 119.6];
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
        const h = Array.from({ length: LATS + 1 }, (_, i) => Math.min(i / LATS, i === 0 ? 0 : i === LATS ? 1 : whole(mix(DEAL.t0, DEAL.t1, (LATS - i + 1) / LATS)))); for (let i = LATS - 1; i > 0; i--) h[i] = Math.min(h[i], h[i + 1]); 
        return (SKIN = h.map(skinAt));
    }
    // the ball glides out from round her and settles; two heaves, one a beat, and it is home
    const SPOT = [-1.86, Ball.R, 0], APART = [119.62, 119.87], HOIST = [120.47, 120.965], SEEN = [-1, 1.4, 4.55];
    const UP = [[0, SPOT], [0.1, [-1.95, 1.7, -0.2]], [0.35, [-2.9, 4.9, -2.6]], [0.7, [-4.7, 10.2, -8.1]], [0.9, [-5.7, 12.75, -10.9]], [1, Ball.TOP]]; // past the clock, over the tip, and down on it
    const heave = flow([[HOIST[0] - 0.01, 0], [HOIST[0], 0], [120.56, 0.13], [120.68, 0.36], [120.74, 0.4], [120.82, 0.62], [120.92, 0.9], [HOIST[1], 1], [HOIST[1] + 0.01, 1]]);
    function ballAt(B) {
        const c0 = [0, Tris.B.y, 0], u = seg(B, ...APART), v = heave(B), p = V.lerp(c0, SPOT, u); p[1] = mix(c0[1], SPOT[1], E.in((B - 119.7) / 0.17) - 0.05 * E.bump((B - 119.87) / 0.05));
        return v <= 0 ? p : v >= 1 ? V.add(Ball.TOP, [0, 0.14 * E.bump((B - HOIST[1]) / 0.035), 0]) : K(UP, v);
    }

    // ── she: where she is turned, what she looks at ────────────────────────────────────────────
    // she turns with the lens, a moment after it
    const yawAt = (B) => mix(0, mix(theta(B - 0.05), -360, seg(B, 118.9, 119.4)), seg(B, 112.5, 113.3)) * D;
    // she sees each thing off: down at the boot, after the triangles, and at last down at the gold
    const GAZE = [[112, [0.2, -0.9, 0]], [112.35, [0.2, -0.8, 0]], [112.6, [-0.2, 0.4, 0]], [113.2, [0.1, 0.1, 0]], [113.5, [0.7, 0.35, 0]], [114.4, [0.8, 0.3, 0]], [114.7, [0, 0, 0]], [115.45, [0, 0, 0]], [115.6, [0.8, 0.3, 0]], [116, [0.7, 0.4, 0]], [116.2, [0.3, -0.5, 0]], [116.7, [0.2, -0.7, 0]], [117.05, [0.3, -0.8, 0]], [117.55, [0.8, -0.2, 0]], [117.75, [0.5, -0.6, 0]], [118.2, [0.8, 0.2, 0]], [118.45, [-0.6, 0.1, 0]], [118.65, [0.4, 0.8, 0]], [118.98, [0.8, 0.4, 0]], [119.1, [0, -0.9, 0]], [119.45, [0, -0.7, 0]], [119.6, [0, 0, 0]]];
    const inBody = (r) => { const M = r.body, ax = [0, 1, 2].map((k) => [M[k], M[4 + k], M[8 + k]]), O = [M[3], M[7], M[11]]; return (p) => ax.map((a) => V.dot(V.sub(p, O), a) / V.dot(a, a)); };
    const t0 = (B, x) => Song.bar(B) - Song.bar(x);

    // the stamp throws the lid of the case flat on its back; her foot in the handle shuts it up again
    const lidAt = (B) => 1 + 0.74 * E.in((B - STAMP - 0.03) / 0.14) * (1 - seg(B, 120.82, 120.95)) - 0.05 * E.bump((B - STAMP - 0.17) / 0.07);

    const PLAN = { lens, theta, fountain, tree, lamp, sky, chain, lead, place, velocity, NAMES, airy, pol, deg, dist, purl: (B) => ({ p: dogAt(B) }) };

    return {
        id: 's15', from: 112, to: 121, shots: [[112, 'The town goes home']], plan: PLAN,
        draw(F) {
            const B = F.bar, b = F.beat, t = F.t, up = hop(B); F.cam = lens(B); F.mirrorAt = [0, 1.15, 0];
            const C = chain(B), W = fountain(B), wellM = mm(frame([W.p[0], W.y, W.p[2]], [W.tilt[0], W.yaw, W.tilt[1]]), frame([-FO[0], 0, -FO[2]])), home = B >= 118.3 || B <= 112.42;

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
                    if (kind === 'well6') { top = W.y; N = 4200; m = 6; disc = [W.p[0], W.p[2], 1.95]; }
                    if (kind === 'sky') { top = SKY_Y - 0.06 + (B < 114.3 ? up : 0); N = 744; m = 3; }
                    if (kind === 'arch') { top = airy(B); N = Plaza.N['arch' + L[3]][Score.thing('arch' + L[3], t)] * 9; m = 1; }
                    if (kind === 'lamp') { P = Gang.bearer(n, { ...o, N: 200, bearers: 1 }); const u = [Math.sin(yaw), 0, Math.cos(yaw)], q = V.add(p, V.mul(u, 0.36)); q[1] = 0; for (const [k, y] of [['R', 1.32], ['L', 1.72]]) Gang.hold(P, k, V.add(q, [0, y + up, 0]), u, [0, 1, 0], { r: 0.052 }); P.tilt = [-0.05, 0, 0]; out.lamp = q; }
                    else if (kind === 'pole') { // it stands before him as he left it; then he runs it in under the fountain, and that comes down on its tip
                        P = Gang.bearer(n, { ...o, N: 120, bearers: 1 }); const got = seg(B, TAKE - 0.1, TAKE), foot = Math.max(0, mix(0.3 * seg(B, 112.3, 112.55), W.y - POLE.long, got)), u = [Math.sin(yaw), 0, Math.cos(yaw)], q = V.lerp(V.add(p, V.mul(u, POLE.ahead)), W.p, got); q[1] = foot;
                        const free2 = Folk.stand(n, { p: [...p], yaw }).hands.R; Gang.hold(P, 'L', V.add(q, [0, 1.5 - 0.3 * got, 0]), u, [0, 1, 0], { r: POLE.r + 0.008 }); if (B > 112.34) { Gang.hold(P, 'R', V.add(q, [0, 0.8, 0]), u, [0, 1, 0], { r: POLE.r + 0.008 }); P.hands.R = Chip.between({ ...P, hands: { ...P.hands, R: free2 } }, P, 'R', seg(B, 112.34, 112.6)); } else P.hands.R = free2;
                        P.look = [0, 0.8 * got]; P.browLift = 0.6 * got; F.people.color('#8a5a3c').look({}).tube([q, V.add(q, [0, POLE.long, 0])], POLE.r, 5, { phase: 0.25 });
                    }
                    else {
                        P = Gang.under(n, { ...o, top: top === null ? undefined : Math.min(top, reach), N, bearers: m, disc });
                        if (n === 'quoin') P.hands.L = { ...P.hands.L, curl: 0.98, thumb: 0.95 }; // the chip is in it
                        out[kind + n] = P.top;
                    }
                    if (w < 1) P = Moves.mix(free, P, w);
                }
                // she stamps: up goes everybody, by what they weigh
                const st = after(t, dist(p)), h = Gang.hop(Folk.size(n, Score.folk(n, t)), st, 0.9); if (h > 0) { P.p = [P.p[0], h, P.p[2]]; P.browLift = 0.6; P.open = 0.4; }
                if (B < 112.4) Moves.look(P, [0, 0.4, 0], { k: seg(B, 112, 112.15) * (1 - seg(B, 112.3, 112.4)) });
                if (B > 119.6) Moves.look(P, ballAt(B), { k: seg(B, 119.6, 119.9) * (1 - seg(B, 120.93, 120.972)) });
                if (n === 'plinth' && B > 120.2) { const pull = seg(B, 120.2, 120.4) * (1 - seg(B, 120.94, 120.972)), Q = { ...P, hands: { ...P.hands } }; for (const [k, y] of [['R', 1.02], ['L', 1.25]]) Gang.hold(Q, k, [-8.1, y - 0.45 * heave(B), -6.35], [Math.sin(yaw), 0, Math.cos(yaw)], [0, 1, 0], { r: 0 }); P = pull >= 1 ? Q : Moves.mix(P, Q, pull); }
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
            if (B > 112.3 && B < 118.9) { const u1 = clamp((B - 112.3) / 0.4), u2 = clamp((B - 118.72) / 0.17); ty = B < 112.7 ? onHead * u1 + 3.4 * u1 * (1 - u1) : B < 115 || B > 116.9 ? (onHead + (B < 118.72 ? up : 0)) * (1 - u2) + 1.5 * u2 * (1 - u2) : 0; }
            if (B > 112.3 && B < 118.9) { skip.push('leaves', 'trunk', 'orange*'); const M = mm(frame([T0[0], ty, T0[2]], [0, (TA(B) - at_) * D, 0]), frame([-TR[0], 0, -TR[2]])); for (const n of GREEN) load(n, M); out.treeM = M; }
            if (B > 112.3 && B < 118.97) { const u = seg(B, 112.3, 112.7), q = out.lamp ?? lamp(B); skip.push('lamp'); load('lamp', mm(frame([mix(LA[0], q[0], u), B < 112.7 ? 2.4 * u * (1 - u) * 2 + 0.34 * u : (0.34 + up) * (1 - seg(B, 118.9, 118.97)), mix(LA[2], q[2], u)]), frame([-LA[0], 0, -LA[2]]))); }
            // the horizon: a strip of dark houses, lit by what her eyes were made of
            const eyes = Score.deals.find((d) => d.id === 'eyes-0'), lit = Math.min(Plaza.LIT, Math.floor((Plaza.LIT * Film.planOf(eyes).filter((f) => t >= f.land).length) / eyes.n));
            const sk = { a: (180 - sky(B)) * D, y: SKY_Y + (B < 114.3 ? up : 0), lights: lit };
            if (B < DONE) {
                skip.push('hill');
                if (B >= 112.5) { // their slope thins away under them as it rises in its place; the houses are ours
                    const f = { ...F, still: [] }; Props.skyline(f, { ...sk, home: clamp((B - 114.1) / (DONE - 114.1)) }); F.still.push(...f.still.slice(TOWN)); Plaza.HOUSES.forEach((_, k) => F.still.push(Props.house(k, houseM(k, sk, B), { lights: lit })));
                }
                F.still.push(Plaza.far());
            }
            // the arcade
            const place8 = Props.arcadeAt(C); if (!home || C.lift.some((v) => v > 1e-4)) { skip.push('arcade'); Props.arcade(F, C); }
            Marks.town(F, { skip, case: { open: lidAt(B) } });

            // ── what her triangles become ──────────────────────────────────────────────────
            const corner = (s, i, M) => { const k = ((i % s.n) + s.n) % s.n; return { c: s.corners(k).map((p) => (M ? mp(M, p) : p)), col: Film.colorOf(s, k) }; }, ends = {};
            ends['eyes-0'] = (i) => { const w = Math.min(Plaza.LIT - 1, Math.floor((i / eyes.n) * Plaza.LIT)), win = Plaza.WINDOWS[w], k = win.k, h = Plaza.HOUSES[k], M = houseM(k, sk, B), p = mp(M, [win.p[0] - h[0], win.p[1] - h[1], win.p[2] - h[2]]), z = 0.06; return { c: [p, V.add(p, [z, 0, 0]), V.add(p, [0, z, 0])], col: rgb('#ffd98a') }; };
            const toArch = (i, n, x, y) => { const bb = clamp(Math.ceil((mix(x, y, i / n) - 115.25) / 0.18), 0, 7); return corner(Plaza.mesh('arch' + bb, 2), i * 7, place8.bay[bb]); };
            ends['arms-0'] = (i) => toArch(i, 624, 115.5, 116); ends['legs-0'] = (i) => toArch(i, 528, 116.25, 116.75);
            ends['boots-0'] = (i) => corner(Plaza.mesh(i % 3 ? 'basin' : 'column', 1), i * 5, wellM); ends['guitar-0'] = (i) => corner(Plaza.mesh(i % 3 ? 'bowl' : 'column', 2), i * 5, wellM);
            ends['lock-0'] = (i) => corner(i % 4 ? Plaza.mesh('leaves', 2) : Plaza.mesh('orange' + ((i >> 2) % 12), 3), i * 3, out.treeM);

            // ── the dog ────────────────────────────────────────────────────────────────────
            { const p = dogAt(B), q = dogAt(B + 0.02), q0 = dogAt(B - 0.02), d = V.sub(q, q0), sp = Math.hypot(d[0], d[2]) / 0.04, m0 = Marks.at(112).purl.yaw, m1 = Marks.at(121).purl.yaw, P = Purl.stand({ p, yaw: angle(B < 117 ? m0 : m1, Math.atan2(d[0], d[2]), io((sp - 0.4) / 1.6)) }); if (sp > 0.4) Purl.trot(P, dogRun(B), { step: B > 117 && B < 118.3 ? 0.68 : 0.42, lift: 0.15 * clamp(sp / 3) * (sp > 7 ? 1.3 : 1) }); P.wag = Purl.wag(b); const h = Gang.hop(60, after(t, V.len(p)), 0.8); if (h > 0) P.p = [p[0], h, p[2]]; Purl.draw(F.people, P, Score.n('purl', t), { t }); }

            her(F, B, b, t, ends);
        },
    };

    // where house k is: on their heads, turned to her; or on its way home, growing as it goes, so
    // that from the ring it hardly changes size: it goes back into the distance it came out of
    function houseM(k, { a, y }, B) {
        const h = Plaza.HOUSES[k], z = SMALL, r = 4.3, u = clamp((B - HOME(k) + FLY) / FLY), ang = a + (h[0] * z) / r, rad = r + (h[2] < -18.5 ? 0.62 : 0.2), p = V.lerp([Math.sin(ang) * rad, y + (h[1] - 1.2) * z, -Math.cos(ang) * rad], h.slice(0, 3), u), s = mix(z, 1, u ** 1.15); p[1] += 7.2 * u * (1 - u);
        return mm(frame(p), mm(RY(-ang * (1 - io(u))), [s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0]));
    }

    // ── she ────────────────────────────────────────────────────────────────────────────────
    function her(F, B, b, t, ends) {
        const yaw = yawAt(B), look = K(GAZE, B), P = Tris.play(Tris.stand({ p: [0, 0, 0], yaw, look: [look[0], look[1]] }), b, { amp: 1 }); P.blink = Math.max(...[112.7, 114.02, 115.2, 116.9, 118.5].map((x) => E.bump((B - x) / 0.1)));
        // she turns on the spot: a boot is put down on every half beat, where she will be when it is under her
        const turning = io((Math.abs(yawAt(B + 0.03) - yawAt(B - 0.03)) / 0.06 / D - 12) / 30);
        if (turning > 0) for (const [k, o] of [['R', 0], ['L', 0.5]]) {
            const x = b - o, n = Math.floor(x), f = x - n, at = (m) => yawAt((m + o + 0.25) / 4), y = f < 0.5 ? at(n) : mix(at(n), at(n + 1), io((f - 0.5) / 0.5)), rel = y - yaw, h = f < 0.5 ? 0 : Math.sin(PI * (f - 0.5) * 2), q = P.feet[k], c = Math.cos(rel), s = Math.sin(rel), z = Tris.stand().feet[k];
            P.feet[k] = { ...q, p: V.lerp(q.p, [z.p[0] * c + z.p[2] * s, 0.12 * h, -z.p[0] * s + z.p[2] * c], turning), yaw: mix(q.yaw ?? 0, (z.yaw ?? 0) + rel, turning), pitch: mix(q.pitch ?? 0, 0.3 * h, turning) };
        }
        if (B < 112.6) { // the stamp
            const up = B < STAMP ? K([[111.9, 0.2], [112, 0.34], [112.13, 0.54], [112.18, 0.53], [STAMP, 0]], B) : 0, st = t - STAMPED, hit = st > 0 ? Math.exp(-st * 7) : 0;
            P.feet.R = { ...P.feet.R, p: [P.feet.R.p[0], 0.5 * up, P.feet.R.p[2] + 0.2 * up], pitch: -0.35 * up }; P.y += 0.05 * up - 0.13 * hit * Math.cos(st * 16); P.squash = 1 - 0.07 * hit * Math.cos(st * 16); P.tilt = [P.tilt[0] - 0.1 * up + 0.07 * hit, P.tilt[1], P.tilt[2] - 0.08 * up];
            if (st >= 0) { halo(F, [P.feet.R.p[0], 0, P.feet.R.p[2] + 0.05], st); Gang.slab(F, [P.feet.R.p[0], 0, P.feet.R.p[2] + 0.06], 0.045 * Math.exp(-st * 3)); }
        }
        if (B >= OFF[1]) return beside(F, B, P);
        if (B >= OFF[0]) return undress(F, B, P, ends);
        const res = Film.tris(F, P, { ends, stream: { lift: 0.5 } }), on = res.r, pay = Score.her(t).deals.filter((d) => d.b === 0).map((d) => d.part);
        // under what is leaving there is already what stays: a painted square, a line of light
        if (pay.includes('eyes')) Tris.paint(F.live, P, on, (Tris.B.d / 2) * 1.12 + 0.016);
        for (const p of pay) if (['arms', 'legs', 'boots', 'guitar'].includes(p)) { const d = Score.her(t).deals.find((x) => x.part === p), k = p === 'guitar' ? seg((t - d.t0) / (d.t1 - d.t0), 0.25, 0.8) : 1, w = { path: (q, c, x, z) => { if (k > 0.02) F.lines.path(q, c, x * k, z); }, line: (q, r, c, x) => { if (k > 0.02) F.lines.line(q, r, c, x * k); } }; Tris.light(w, P, on, { ...Score.her(t).Q, arms: 1, legs: 1, boots: 1, guitar: 2, handL: 1, handR: 1, [p]: 0 }, 0); }
        if (Score.her(t).Q.handR === 0) hands(F, B, P);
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
    // a line of light from the tip of the tower: it comes down for the ball while the last hoops
    // are in the air, and its other end is in Plinth's fists
    function rope(F, B, c) {
        const down = seg(B, 120.22, 120.42), tip = Plaza.TIP, hands = [-8.1, 1.25 - 0.45 * heave(B), -6.35]; if (down <= 0) return;
        if (B < HOIST[1]) F.lines.line(tip, V.lerp(tip, Ball.top(c), down), '#ffe2a0', 2.2); F.lines.line(tip, V.lerp(tip, hands, down), '#ffe2a0', 1.6 * (1 - seg(B, 120.945, 120.972)));
        const st = Song.bar(B) - Song.bar(HOIST[1]); if (st >= 0) for (const [k, w] of [[0, 5], [0.35, 2.5]]) { const r = 1.05 + 14 * Math.max(0, st - k * 0.06); F.lines.path(Array.from({ length: 49 }, (_, i) => [c[0] + Math.sin((i / 48) * TAU) * r, c[1] - 0.35, c[2] + Math.cos((i / 48) * TAU) * r]), '#fff0c0', w * Math.max(0, 1 - st * 5)); }
    }

    // the surface the gold makes at that moment, from its lowest ring to the last one given
    function shell(B, P, r) {
        const u = (B - OFF[0]) / (OFF[1] - OFF[0]), n = clamp(Math.floor(u * LATS + 1e-6), 0, LATS), first = LATS - n, sk = skin(), M = frame([r.b0[3], r.b0[7], r.b0[11]], [0, P.yaw, 0]), x = 1 - u + 1 / LATS, pos = [], tone = [];
        const m = (i) => { const w = mix(0.066, 0.24, i / LATS), q = clamp((x - (i / LATS - w)) / w); return q * q * (2.2 - 1.2 * q); };
        for (let i = first; i <= LATS; i++) { const v = PI / 2 - (i / LATS) * PI, c = i % LATS ? Math.cos(v) : 0.004, g = (tone[i] = m(i)); pos[i] = LON.map(([a, z], k) => V.lerp(mp(M, V.mul([c * a, Math.sin(v), c * z], Ball.R * 1.002)), mp(r.body, sk[i][k]), g)); }
        return { pos, tone, first, n };
    }
    // her painted eyes lie on whatever is in front of her there: her own skin, the swelling gold, the
    // ball while she steps out of it. So there is a gaze in every frame of the change
    function gaze(F, P, r, front) {
        const open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.018, 0.145 * open), n = 6, s = F.live; s.look({});
        for (const e of [-1, 1]) for (const [x, y, w, hh, col, dz] of [[0, 0, 0.145, h, Tris.K.white, 0.012], ...(open > 0.22 ? [[P.look[0] * 0.06, P.look[1] * 0.055 * open, 0.065, Math.min(0.075, h * 0.85), Tris.K.dark, 0.02]] : [])]) {
            const at = (i, j) => { const q = [e * 0.235 + x + w * ((2 * i) / n - 1), 0.36 + y + hh * ((2 * j) / n - 1)]; return mp(r.body, [q[0], q[1], front(q[0], q[1]) + dz]); };
            s.color(col); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) s.quad(at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1));
        }
    }
    function undress(F, B, P, ends) {
        const t = F.t; Ball.hold(P, 0, { up: 1, out: seg(B, 119.1, 119.48) }); P.tilt = [P.tilt[0] + 0.05 * E.bump((B - 119.05) / 0.6), P.tilt[1], P.tilt[2]];
        const r = Tris.rig(P), f = { ...F, live: EarlyCG.soup() }, res = Film.tris(f, P, { ends, only: (p) => p !== 'body' }), eyes = Tris.paint(EarlyCG.soup(), P, r); Chip.lightHand(F.lines, P);
        for (let i = 0; i < f.live.n - eyes; i++) F.live.take(f.live, i);
        // her body: what is left of the chrome from the crown down, and the box of twelve inside it
        const hi = Tris.part('body', P, DEAL.a, { r }), oh = bodyOrder(); let k = 0; for (const x of paid()) if (t < x.dep) k++;
        const a0 = F.live.n; for (let i = 0; i < k; i++) F.live.take(hi, oh[i]);
        F.live.color(Tris.K.teal).look({}).within(r.body, () => F.live.box(Tris.B.w * 0.86, Tris.B.h * 0.86, Tris.B.d * 0.86)); F.her = res.n + F.live.n - a0;
        const S = shell(B, P, r), loc = inBody(r), flat = (Tris.B.d / 2) * 1.12; if (S.n) band(F.live, S.pos, S.tone, S.first, LATS);
        // the front of the gold over a point of her face
        const Q = S.pos.map((row) => row.map(loc)), front = (x, y) => { let z = flat; for (let i = S.first; i < LATS; i++) for (let kk = 0; kk < SIDES; kk++) { const j = (kk + 1) % SIDES, [a, b, c, d] = [Q[i][kk], Q[i][j], Q[i + 1][j], Q[i + 1][kk]]; if (a[2] < 0 && c[2] < 0) continue; for (const [p, q, w] of [[a, b, c], [a, c, d]]) { const A = (q[0] - p[0]) * (w[1] - p[1]) - (w[0] - p[0]) * (q[1] - p[1]); if (Math.abs(A) < 1e-9) continue; const g = ((x - p[0]) * (w[1] - p[1]) - (w[0] - p[0]) * (y - p[1])) / A, l = ((q[0] - p[0]) * (y - p[1]) - (x - p[0]) * (q[1] - p[1])) / A; if (g >= -1e-3 && l >= -1e-3 && g + l <= 1.001) z = Math.max(z, p[2] + g * (q[2] - p[2]) + l * (w[2] - p[2])); } } return z; };
        gaze(F, P, r, front);
    }
    // she is twelve again. She steps out of the ball, and is beside it: she looks, lays a hand on the
    // metal, turns away; and only then does the rope take it
    function beside(F, B, P) {
        const c = ballAt(B), out = seg(B, ...APART), play = { ...P, feet: { ...P.feet } }; play.p = [0, 0, 0]; play.yaw = 0;
        const lift = (Q, k, y) => { const g = Q.feet[k]; Q.feet = { ...Q.feet, [k]: { ...g, p: [g.p[0], g.p[1] + y, g.p[2]], pitch: (g.pitch ?? 0) + 1.6 * y } }; };
        // half turned to it, the hand that strums off the strings
        const to = Tris.play(Tris.stand({ yaw: -0.5, look: [-0.9, -0.1] }), F.beat, { amp: 0.25 }); to.hands = { ...to.hands, R: { p: [-0.98, 1.3, 0.42], r: [-0.5, 0.2, 0.55], curl: 0.2, spread: 0.8, thumb: 0.1 } };
        const touch = Tris.play(Tris.stand({ look: [-0.75, -0.25], lid: 0.8 }), F.beat, { amp: 0 }); Ball.lay(touch, SPOT, Ball.rim(SPOT, SEEN, 0.35), { side: 'R', gap: 0.2 }); touch.tilt[2] *= 0.8; Ball.palm(touch, 'R', SPOT, V.norm([0.5, 0.75, 0.42]), 0.004, { fingers: [-1, 0.3, 0.1] });
        const away = Tris.play(Tris.stand({ yaw: 0.42, look: [0.8, 0.1] }), F.beat, { amp: 0.5 });
        let Q = play; Q.tilt = [Q.tilt[0], Q.tilt[1], Q.tilt[2] - 0.12 * E.bump((B - 119.64) / 0.26)]; Q.look = V.lerp([0, 0, 0], [-0.8, -0.1, 0], seg(B, 119.79, 119.87)).slice(0, 2);
        const a = seg(B, 119.84, 119.95), h = seg(B, 119.91, 120.02), w = seg(B, 120.28, 120.41), z = seg(B, 120.55, 120.75);
        Q = Chip.toward(Q, to, a); Q = Chip.toward(Q, touch, h); if (w > 0) Q = Chip.toward(Q, away, w); if (z > 0) Q = Chip.toward(Q, Tris.play(Tris.stand(), F.beat), z);
        lift(Q, 'L', 0.1 * E.bump(a) + 0.12 * E.bump(w) + 0.08 * E.bump(z)); lift(Q, 'R', 0.1 * E.bump((B - 119.9) / 0.1) + 0.1 * E.bump((B - 120.36) / 0.1)); Q.blink = Math.max(seg(B, 119.6, 119.65) * (1 - seg(B, 119.79, 119.84)), E.bump((B - 120.24) / 0.07)); // eyes shut while it goes over her head
        const hook = seg(B, 120.76, 120.95); if (hook > 0) { const L = Q.feet.L, H = Props.hook({ ...Q, feet: { ...Q.feet } }, 'L').feet.L; Q.feet = { ...Q.feet, L: { p: V.add(V.lerp(L.p, H.p, hook), [0, 0.25 * E.bump(hook), 0]), yaw: mix(L.yaw ?? 0, H.yaw, hook), pitch: mix(L.pitch ?? 0, 0, hook) } }; }
        const held = 1 - seg(B, 119.8, 119.9); if (held > 0) Ball.hold(Q, 0, { up: 1, out: held });
        const r = Ball.meet(F, Q, { p: c, ring: false }).r; if (Q.hands.R.grip) Chip.lightHand(F.lines, Q);
        // the iron ring comes up out of the metal when it is a thing again
        const ring = E.back((B - 119.85) / 0.1); if (ring > 0) F.live.within(mm(frame(c), [ring, 0, 0, 0, 0, 1, 0, 0.06 * (ring - 1), 0, 0, ring, 0]), Ball.hook);
        if (out < 1) { const o = inBody(r)(c), flat = Tris.B.d / 2 - 0.006; gaze(F, Q, r, (x, y) => { const d = Ball.R ** 2 - (x - o[0]) ** 2 - (y - o[1]) ** 2; return d > 0 ? Math.max(flat, o[2] + Math.sqrt(d)) : flat; }); }
        const st = t0(B, 119.87); if (st >= 0) { halo(F, [SPOT[0], 0, SPOT[2]], st, { speed: 9, life: 0.5, r0: 0.5, width: 4 }); if (B < HOIST[0] + 0.05) Gang.slab(F, [SPOT[0], 0, SPOT[2] + 0.4], 0.03 * (1 - seg(B, HOIST[0], HOIST[0] + 0.05))); }
        rope(F, B, c);
    }
    // rings a..b−1 between the circles pos[a..b], from teal (tone 1) to gold
    function band(out, pos, tone, a, b, loose = 0) {
        const nor = {}; for (let i = a; i <= b; i++) nor[i] = LON.map((_, k) => { const A = pos[i], up = pos[Math.max(a, i - 1)] ?? A, dn = pos[Math.min(b, i + 1)] ?? A, q = V.cross(V.sub(A[(k + 1) % SIDES], A[(k + SIDES - 1) % SIDES]), V.sub(up[k], dn[k])); return V.len(q) > 1e-9 ? V.norm(q) : [0, i <= a ? 1 : -1, 0]; });
        const col = (i) => V.lerp(GOLD, TEAL, io((tone[i] - 0.45) / 0.5)), put = (p, q, s) => { out.tri(pos[p[0]][p[1]], pos[q[0]][q[1]], pos[s[0]][s[1]], nor[p[0]][p[1]], nor[q[0]][q[1]], nor[s[0]][s[1]]); let o = (out.n - 1) * EarlyCG.ST * 3 + 6; for (const v of [p, q, s]) { const c = col(v[0]); for (let k = 0; k < 3; k++) out.d[o + k] = c[k]; o += EarlyCG.ST; } };
        for (let i = a; i < b; i++) { out.look(loose ? { smooth: 1, chrome: 0.35, glow: 0.42 } : { smooth: 1, gloss: 1, chrome: 1 }); for (let k = 0; k < SIDES; k++) { const j = (k + 1) % SIDES; put([i + 1, k], [i + 1, j], [i, j]); put([i + 1, k], [i, j], [i, k]); } }
    }
})());
