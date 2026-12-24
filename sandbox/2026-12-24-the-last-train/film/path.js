// The wood, in motion: C1 (the keeper runs for help) and D2 (the row of lights reaches the train).
// The sets, the lights and the little people are in set/path.js.
//
// C1 · 28.5–31.5 · exposure sheet. A foot lands every 0.375 s (9 frames): four drawings a step, on the frames 0 2 4 6 of it
// (the last held three), so that every contact falls exactly on its cue. Step k = 0…7; near foot on the even ones.
//   28.5   0  out from behind the giant on the right, lamp first. She thinks of nothing but the next tree.
//   28.875–29.625  1 2 3  the run: long steps, body thrown forward, coat and kerchief straight behind, lamp pumping in front.
//   30.0   4  the near foot lands; 30.17 the far one catches under the snow and stays behind; 30.25 the body goes on without it.
//   30.375 5  she catches herself with a lunge, one mitten on the snow, the lamp almost down on it: the light dips, the wood closes.
//   30.54–30.625   she pushes herself up; the lamp swings up past where it was, and the wood opens wider than before.
//   30.75  6  running again (she never stopped), the light settling over six drawings, until 31.2; 31.125  7. The cut finds her in full stride.
// Depth, back to front: the wood and its fog · the pool and the blades of shadow · her prints · small firs lit · the snow she kicks behind her ·
// the keeper · the flame's glow · front trunks and their lit edges · the two giants (their own parallax) · the snow in the air.
// Camera: goes with her, slower than she does (it falls behind), moving on both cuts.
//
// D2 · 45.75–50.25 · exposure sheet. The keeper opens the row and the girl is at her heels, from the first frame to the engine's lamp.
//   45.75  the keeper, alone, at the corner of the last house: the run of C1, a foot down on 45.75, 46.125, 46.5. She looks only ahead.
//   46.125 the girl comes out from behind the house with her lantern, two steps to each of hers, and makes up the distance.
//   46.5   the first neighbour, from behind the house · 46.875 the second, behind the girl's back.
//   46.875 → the night goes by faster: the two of them run on (now a drawing a frame) and the lamps light one after another where they have
//          been: round the near bend at 47.88, past the firs at 48.06 (the second phrase), the far bend at 48.44, the two pines at 48.66.
//   49.5   she stops before the engine and puts her lamp up (up by 49.58); the girl by her side. 49.62 the engine answers THEM: a whistle of steam.
//   Behind them everybody goes on walking, and people keep coming out from behind the house.
// Whoever appears is solid from the first drawing: the night's dark blue with a flame in the hand (2 frames), half lit, nearly, lit; their
// snow opens from the flame in 0.22 s. The halo of a flame is painted behind whoever carries it, never over them.
// Neighbours walk 0.70 of their height a second on the ground; every foot stays on its spot for 0.6 of its cycle (Path's `legs`).
// Depth, back to front, in each fold of the hills: ground · trodden path · gold · lit trees behind · pools · halos · people by their feet's y ·
// the houses (nearest fold) · trees in front. Then the snow in the air.
// Camera: back and up, near things shrinking faster than far ones, at an even speed through both cuts.
(function (root) {
    const P = PaintedLight, { lerp, clamp } = Ease, TAU = Math.PI * 2, sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

    // --- C1 ------------------------------------------------------------------------------------------
    const K = 150 / 1190, X0 = 1424, GO = 1000, OFF = [0, 0.222, 0.444, 0.667], LEN = [1, 1, 1, 1, 0.8, 0.5, 0.92, 1], T0 = Film.S.C1[0];
    const XS = LEN.reduce((a, l) => [...a, a[a.length - 1] + l * GO], [0]), stepX = (k) => (k < 0 ? k * GO : XS[Math.min(k, 8)]), reach = (k) => (k === 5 ? 300 : 215), plant = (k) => stepX(k) + reach(k);
    // a foot in the air: how far through (0 leaves the snow, 1 lands) → [forward of the hips, height, turn]
    const AIR = [[0, -230, 0, 0.75], [0.15, -330, -110, 1.1], [0.36, -290, -300, 1.35], [0.5, -110, -300, 1], [0.64, 90, -230, 0.45], [0.8, 260, -130, -0.05], [1, 215, 0, -0.2]];
    const along = (T, u) => { let i = 1; while (i < T.length - 1 && T[i][0] < u) i++; const a = T[i - 1], b = T[i], k = clamp((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
    // what the stumble does to each foot, by step and drawing
    const TRIP = { far: { '4.0': [-300, -190, 1.2], '4.1': [-270, -50, 1], '4.2': [-250, 4, 0.95], '4.3': [60, -70, 0.3] }, near: { '4.3': [-330, -6, 0.9], '5.0': [-330, -26, 1], '5.1': [-350, 0, 1.05], '5.2': [-190, -150, 1.1], '5.3': [70, -210, 0.4] } };
    function foot(side, k, d) {
        const own = side === 'near' ? 0 : 1, key = `${k}.${d}`, t = TRIP[side][key]; if (t) return t;
        const x = stepX(k) + (LEN[k] ?? 1) * GO * OFF[d], mine = ((k - own) % 2 + 2) % 2 === 0;
        if (mine && d < 3) { const r = plant(k) - x; return [r, 0, d === 0 ? -0.2 : d === 1 ? 0 : 0.6]; }
        const w = ((mine ? d * 2 : 9 + d * 2) - 4) / 14; return along(AIR, w);
    }
    // the body, the hands and the lamp in the stumble: waist, neck, near hand, lamp hand, the lamp's angle, the flame, the coat [back, front, length], head [turn, look]
    const FALL = {
        '4.2': { waist: [-16, -588], neck: [196, -856], near: [250, -640], far: [500, -850], swing: 0.3, k: 1, coat: [-1.2, 0.34, 492], head: [0.1, [1.6, 1]] },
        '4.3': { waist: [10, -548], neck: [290, -776], near: [440, -470], far: [590, -640], swing: 0.45, k: 0.86, coat: [-1.28, 0.4, 480], head: [0.22, [1.6, 2]] },
        '5.0': { waist: [30, -452], neck: [322, -634], near: [500, -120], far: [612, -400], swing: -0.5, k: 0.6, coat: [-0.95, 0.5, 420], head: [0.2, [1.6, 2.4]], flat: 1 },
        '5.1': { waist: [30, -420], neck: [318, -596], near: [400, -66], far: [596, -262], swing: -0.75, k: 0.42, coat: [-0.72, 0.46, 380], head: [0.06, [1.6, 1.6]], flat: 1 },
        '5.2': { waist: [6, -508], neck: [262, -742], near: [300, -260], far: [560, -470], swing: 0.4, k: 0.66, coat: [-0.74, 0.34, 440], head: [-0.06, [1.6, 0]] },
        '5.3': { waist: [-22, -584], neck: [166, -884], near: [190, -600], far: [470, -1000], swing: 0.55, k: 1.06, coat: [-0.92, 0.3, 486], head: [-0.04, [1.6, 0]] },
        '6.0': { waist: [-28, -592], neck: [130, -892], near: [20, -650], far: [420, -1040], swing: -0.4, k: 1.2, coat: [-1.05, 0.44, 492], head: [0, [1.6, 0]] },
        '6.1': { swing: -0.42, k: 1.17, far: [420, -970] }, '6.2': { swing: 0.2, k: 1.13, far: [415, -905] }, '6.3': { swing: 0.3, k: 1.09 }, '7.0': { k: 1.06 }, '7.1': { k: 1.03 },
    };
    const when = (t) => { const f = Math.floor((t - T0) * 24 + 1e-4), k = Math.floor(f / 9), d = Math.min(3, Math.floor((((f % 9) + 9) % 9) / 2)); return { f, k, d }; };
    const memo = new Map();
    function runner(k, d) {
        const id = `${k}.${d}`; if (memo.has(id)) return memo.get(id);
        const q = k + d * 2 / 9, c1 = Math.cos(Math.PI * q), F = FALL[id] ?? {}, bob = [2, 22, -10, -34][d], waist = F.waist ?? [-30, -590 + bob], n = F.neck ?? [124, -890 + bob], a = F.swing ?? [0.12, -0.3, -0.12, 0.26][d], wild = k > 3 && k < 6;
        const hold = (c) => { c.rotate(a); Lamp.draw(c, F.k ?? 1); };
        const p = { t: q * 0.375, waist, neck: n, bulge: -12, feet: [foot('near', k, d), foot('far', k, d)],
            skirt: { back: F.coat?.[0] ?? [-1.12, -1.03, -1.12, -1.22][d], front: F.coat?.[1] ?? [0.44, 0.3, 0.16, 0.34][d], len: F.coat?.[2] ?? 492, wind: 1.4 },
            near: { at: F.near ?? [n[0] - 70 - 150 * c1, n[1] + 214 - 40 * Math.abs(c1)], s: 1, kind: F.flat ? 'flat' : 'fist', rot: F.flat ? 0.5 : -0.3 },
            far: { at: F.far ?? [n[0] + 286 + 44 * c1, n[1] + 62 + 34 * Math.cos(2 * Math.PI * q)], s: -1, kind: 'palm', hold },
            head: { rot: F.head?.[0] ?? 0.02 + 0.04 * Math.sin(TAU * q), look: F.head?.[1] ?? [1.6, 0], mouth: 'pant', brow: wild ? -5 : -3, blink: 0, tail: [-0.12, 0.1, 0.2, 0.02][d] + (wild ? 0.25 : 0) }, L: Figure.light({ to: [1, 0.05], w: 1.15, cool: 0.9 }) };
        const dry = document.createElement('canvas').getContext('2d'), far = Keeper.pose(dry, p, 'flat').far;
        const o = { p, x: stepX(k) + (LEN[k] ?? 1) * GO * OFF[d], flame: [far[0] - Math.sin(a) * 122, far[1] + Math.cos(a) * 122], k: F.k ?? 1 }; memo.set(id, o); return o;
    }
    const GROUND = Path.RUN_Y, sx = (x) => X0 - x * K;
    function C1(g, t, env) {
        const { f, k, d } = when(t), R = runner(k, d), bx = sx(R.x), lamp = [bx - R.flame[0] * K, GROUND + R.flame[1] * K];
        // the camera goes with her and falls behind
        const u = (t - Film.S.C1[0]) / 3, Z = 1.05, cx = lerp(-74, -8, u), cy = -26;
        g.save(); g.translate(cx, cy); g.scale(Z, Z);
        Path.run(g, t, env, lamp, (c) => {
            kick(c, f, k, false);
            c.save(); c.translate(bx, GROUND); c.scale(-K, K); Film.hold(c, env, `c1runner@${k}.${d}`, [-900, -1330, 1760, 1400], (h) => Keeper.pose(h, R.p, 'lit'), 2); c.restore();
            lip(c, k, d); kick(c, f, k, true);
        }, { k: R.k, bodies: [[bx + 4, 0.2, 5, 0.6]], near: lerp(-46, 34, u), under: (c) => prints(c, k, d, bx, lamp) });
        g.restore();
        Film.snow(g, t, env, { wind: 0.8, near: 6, warm: [[lamp[0] * Z + cx, lamp[1] * Z + cy, 150]] });
    }
    // what she leaves: a hollow, its far wall lit by the lamp when it is near; the storm fills the old ones
    function prints(g, k, d, bx, lamp) {
        for (let i = k; i > k - 10; i--) {
            const x = sx(plant(i)), odd = ((i % 2) + 2) % 2, y = GROUND + (odd ? -3.4 : 2.6), back = (x - bx) / 900, a = clamp(1.05 - back) * (i === k && d < 1 ? 0.6 : 1), near = clamp(1 - Math.abs(x - lamp[0]) / 330); if (a <= 0) continue;
            g.save(); g.globalAlpha = a; P.dot(g, x + 1, y, 10.5, 3.1, 0.04, P.mix('#0b2745', '#4a2418', near * 0.8)); P.dot(g, x + 4.4, y + 2.3, 8, 1.3, 0.03, P.mix('#4f93b8', '#ffc67a', near)); P.dot(g, x + 13, y + 0.6, 4, 1.5, 0.2, P.mix('#12365a', '#7a4226', near * 0.8)); g.restore();
        }
        if (k >= 5) { // where she nearly went down: a furrow, and her mitten
            const a = sx(stepX(4) + 200), b = sx(stepX(5) + 330), n = clamp(1 - Math.abs(a - lamp[0]) / 330), m = sx(stepX(5) + 520); g.save(); g.globalAlpha = 0.9;
            // the boot dragged: deep where it caught, broken, shallower as the foot came free; the snow it pushed lies along our side
            for (const [u0, u1, w, dy] of [[0, 0.3, 6, 0], [0.26, 0.55, 4.4, 1.1], [0.62, 0.82, 2.8, 0.2]]) { const x0 = lerp(a, b, u0), x1 = lerp(a, b, u1), y = GROUND - 3.6 + dy; P.line(g, [[x0, y], [lerp(x0, x1, 0.4), y - 1.3], [x1, y + 0.7]], w, P.mix('#0b2745', '#4a2418', n * 0.8), 0.9, 0.5, 0.05); P.line(g, [[x0 - 2, y + w * 0.55], [lerp(x0, x1, 0.45), y + w * 0.62 - 1], [x1 + 2, y + w * 0.4 + 0.6]], 1.5, P.mix('#4f93b8', '#ffc67a', n), 0.85, 0.3, 0.05); }
            for (const [u, d, r] of [[0.12, 5, 2.4], [0.24, 6.6, 1.5], [0.4, 4.6, 2], [0.58, 5.8, 1.3], [0.74, 4.2, 1.6], [0.9, 5, 1.1]]) P.dot(g, lerp(a, b, u), GROUND + d - 2, r, r * 0.7, 0, P.mix('#5b9fc4', '#ffce86', n));
            if (k > 5 || d > 0) P.dot(g, m, GROUND + 5, 7, 2.4, 0, P.mix('#0b2745', '#4a2418', n * 0.8)); if (k > 5 || d > 0) P.dot(g, m + 2, GROUND + 7, 5.6, 1.1, 0, P.mix('#4f93b8', '#ffc67a', n)); g.restore();
        }
    }
    // the foot goes IN: a lip of snow in front of the sole that is down
    function lip(g, k, d) { if (d > 2) return; const x = sx(plant(k)), y = GROUND + 1.5; g.fillStyle = '#d9914c'; g.beginPath(); P.trace(g, [[x - 13, y + 3], [x - 10, y - 1], [x - 3, y - 3.2], [x + 3, y - 1.8], [x + 9, y - 2.8], [x + 14, y + 3]]); g.fill(); P.line(g, [[x - 11, y - 0.4], [x - 3, y - 3], [x + 3, y - 1.8], [x + 9, y - 2.6]], 0.9, '#ffe0a4', 0.9, 0.5, 0.2); }
    // the snow each foot throws up behind it; more, and forwards, when she comes down on her hand
    function kick(g, f, k, front) {
        for (let i = k; i >= k - 1; i--) {
            const big = i === 5, age = (f - i * 9) / 24; if (age < 0 || age > (big ? 0.62 : 0.4)) continue; const r = Motion.rng('kick' + i), x = sx(plant(i)) - (big ? 26 : 0);
            for (let j = 0; j < (big ? 34 : 13); j++) { const fr = r() < 0.5, vx = big ? (r() - 0.62) * 250 : 30 + 130 * r(), vy = -(big ? 60 + 190 * r() : 40 + 110 * r()), s = (big ? 0.8 : 0.7) + 1.5 * r() ** 2, X = x + (r() - 0.5) * 16 + vx * age, Y = GROUND + 1 + vy * age + 460 * age * age; if (fr !== front || Y > GROUND + 5) continue; g.globalAlpha = clamp(1.4 - age * (big ? 2.1 : 3.3)) * 0.9; P.dot(g, X, Y, s, s * 0.85, 0, r() < 0.6 ? '#ffe2ae' : '#f0b870'); }
        }
        g.globalAlpha = 1;
    }

    // --- D2 ------------------------------------------------------------------------------------------
    // road lengths are in persons (1 = 1190 figure units); a step of hers is the one of C1
    const A = Film.S.D2[0], Bz = Film.S.D2[1], SPEED = 0.7, STEP = GO / 1190, BEAT = 0.375, T1 = A + 3 * BEAT, T9 = 49.5, L0 = 1.2, END = 61.1;
    // how far she has got. Three real steps, then the night goes by faster and faster, and she comes to a stop at the engine's lamp
    const RUN = (() => {
        const n = 600, dt = (T9 - T1) / n, v0 = STEP / BEAT, D = END - L0 - 3 * STEP, shape = (w, top) => (v0 + top * sm(w / 0.44)) * sm((1 - w) / 0.13), sum = (top) => { let a = 0; for (let i = 0; i < n; i++) a += shape((i + 0.5) / n, top) * dt; return a; };
        let lo = 0, hi = 200; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (sum(m) < D) lo = m; else hi = m; }
        const L = [L0 + 3 * STEP], PH = [3]; for (let i = 0; i < n; i++) { const v = shape((i + 0.5) / n, lo); L.push(L[i] + v * dt); PH.push(PH[i] + Math.min(v / STEP, 6.4) * dt); }
        return { n, dt, L, PH };
    })();
    const table = (T, t) => { const x = clamp((t - T1) / RUN.dt, 0, RUN.n), i = Math.min(RUN.n - 1, Math.floor(x)); return lerp(T[i], T[i + 1], x - i); };
    const ahead = (t) => (t < T1 ? L0 + (t - A) / BEAT * STEP : table(RUN.L, t));
    const pass = (l) => { if (l <= L0 + 0.5) return -1e9; l = Math.min(l, END - 0.05); let a = A, b = T9; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (ahead(m) < l) a = m; else b = m; } return b; };
    // her drawing: 0…7, four a step. While we can count her steps they are C1's, on the same frames, and the foot stays where it fell; then one a frame
    const pace = (t) => { if (t >= T9 - 0.02) return { n: -1, q: 3 }; if (t < T1 - 1e-3) { const f = Math.floor((t - A) * 24 + 1e-3), k = Math.floor(f / 9), d = Math.min(3, Math.floor((f % 9) / 2)); return { n: (k % 2) * 4 + d, q: k + OFF[d], half: k * 2 + (d >> 1) }; } const ph = table(RUN.PH, t); return { n: Math.floor(ph * 4) % 8, half: 6 }; };
    const herAt = (t) => { const c = pace(t); return t < T1 - 1e-3 ? L0 + c.q * STEP : ahead(t); };
    // the girl comes out from behind the house half a second later and makes up the distance; at the train she stops by her side
    const heel = (t) => (t < T1 + 0.4 ? lerp(1.3, 0.98, sm((A + pace(t).half * BEAT / 2 - A - 0.3) / 0.85)) : lerp(0.98, 0.72, sm((t - 49.1) / 0.4)));
    const lifted = (t) => clamp(Math.floor((t - T9 + 1e-3) * 12), 0, 7);              // the drawings after she stops: the lamp goes up, swings, hangs still
    const SWING = [0.5, -0.34, 0.22, -0.12, 0.06, -0.03, 0, 0], TINK = 1.9, warmL = Figure.light({ to: [1, 0.05], w: 1.1, cool: 0.8 });
    const PAIR = {
        keeper(n, j) {
            if (n >= 0) return runner(n >> 2, n & 3).p;
            const S0 = Keeper.act.stand(), up = [0.62, 1, 1][Math.min(2, j)], a = SWING[j]; return { ...S0, waist: [-10, -632], neck: [70, -946], feet: [[-120, 0, 0.25], [96, 0, 0]], skirt: { back: [-0.86, -0.6, -0.46][Math.min(2, j)], front: 0.26, len: 505, wind: 0.6 }, near: { at: [-10, -610], s: 1, kind: 'fist', rot: 0.1 }, far: { at: [lerp(420, 330, up), lerp(-820, -1290, up)], s: -1, kind: 'palm', hold: (c) => { c.rotate(a); Lamp.draw(c, 1); } }, head: { rot: -0.1, look: [1.6, -1], mouth: 'o', brow: -4, tail: [0.2, 0.1, 0][Math.min(2, j)] }, L: warmL };
        },
        // two steps to each of hers: contact, push · contact, push
        girl(n, j) {
            const hold = (a) => (c) => { c.rotate(a); c.scale(TINK, TINK); Tin.draw(c, 1, 1); };
            if (n < 0) { const S0 = Girl.act.stand(); return { ...S0, near: { at: [S0.neck[0] + 170, S0.neck[1] + 150 - 60 * Math.min(1, j / 2)], s: 1, kind: 'palm', hold: hold(SWING[Math.max(0, j - 1)] * 0.8) }, head: { ...S0.head, look: [1, -1.4], mouth: 'o', wind: 0.3 }, glow: 1, L: warmL }; }
            const m = n & 3, p = Girl.act.run([0.02, 0.24, 0.52, 0.74][m]), st = 0.222 * GO / Girl.D.s / 2, on = m % 2 ? [-st - 14, 0, 0.62] : [st - 14, 0, -0.16], air = m % 2 ? [150, -150, 0.05] : [-250, -170, 1.1], h = p.neck;
            return { ...p, feet: m < 2 ? [on, air] : [air, on], near: { at: [h[0] + 200, h[1] + 230 + (m % 2 ? -16 : 16)], s: 1, kind: 'palm', hold: hold([-0.22, 0.12, -0.16, 0.2][m]) }, far: { at: [h[0] + 60 + (m < 2 ? 70 : -80), h[1] + 240], s: 1, kind: 'fist', rot: -0.2 }, head: { ...p.head, mouth: 'pant' }, glow: 1, L: warmL };
        },
    };
    const SIZE = [30, 46, 78], BOXES = { keeper: { x: -760, y: -1560, w: 1560, h: 1640 }, girl: { x: -560, y: -1040, w: 1160, h: 1100 } }, hands = new Map();
    const pose = { keeper: (c, p) => Keeper.pose(c, p, 'lit').far, girl: (c, p) => Girl.pose(c, { t: 0.2, shawl: true, ...p }, 'lit').near };
    // far away they are a little taller than they should be, so that they can still be told from the rest
    const big = (s) => s * lerp(1.32, 1.04, clamp((s - 18) / 44));
    function lamp(who, n, j) {
        const id = who + n + '.' + j; if (hands.has(id)) return hands.get(id); const p = PAIR[who](n, j), at = pose[who](document.createElement('canvas').getContext('2d'), p);
        const m = n & 3, a = n >= 0 ? (who === 'keeper' ? [0.12, -0.3, -0.12, 0.26][m] : [-0.22, 0.12, -0.16, 0.2][m]) : who === 'keeper' ? SWING[j] : SWING[Math.max(0, j - 1)] * 0.8, r = who === 'keeper' ? 122 : 76 * TINK, F = [at[0] - Math.sin(a) * r, at[1] + Math.cos(a) * r]; hands.set(id, F); return F;
    }
    const leader = (who, at) => {
        const now = (t) => { const c = pace(t); return [c.n < 0 ? -1 : who === 'girl' ? c.n % 4 : c.n, c.n < 0 ? lifted(t) : 0]; };
        return { at, glow: who === 'keeper' ? 0.6 : 0.42,
            flame: (t, s) => lamp(who, ...now(t)).map((v) => v * big(s) / 1190),
            draw(g, env, t, s) {
                const [n, j] = now(t), z = big(s) / 1190, L = SIZE.find((v) => v >= big(s)) ?? SIZE[2], b = BOXES[who];
                g.save(); g.scale(z, z); Motion.sprite(`path:${who}${n}.${j}`, b, env.k * L / 1190 * 1.1, (c) => pose[who](c, PAIR[who](n, j))).draw(g); g.restore();
                if (who === 'keeper' && s < 40) { const p = PAIR.keeper(n, j), k = clamp((40 - s) / 16), [x, y] = [p.neck[0] * z, (p.neck[1] - 130) * z], u = big(s); P.line(g, [[x - 0.01 * u, y + 0.02 * u], [x - 0.13 * u, y - 0.03 * u], [x - (n < 0 ? 0.2 : 0.3) * u, y + (n & 1 ? 0.03 : -0.05) * u]], 0.085 * u, '#d8362c', k, 0.9, 0.35); }
            } };
    };
    // the rest of the row: where each one is at 45.75, and the second at which their lamp is lit: when the girl has gone by
    const N = 57, FIRST = 0.2, SECOND = 0.93, TOP = 56.9, BEHIND = [57, 58, 59, 60, 61];
    const HOME = Array.from({ length: N }, (_, i) => { const r = Motion.rng('gap' + i); return i === 0 ? FIRST : lerp(SECOND, TOP, (i - 1) / (N - 2)) + (i > 2 && i < N - 1 ? (r() - 0.5) * 0.3 : 0); });
    const BORN = HOME.map((h, i) => { if (i < 2) return A + (i + 2) * BEAT; let a = T1, b = T9; for (let j = 0; j < 26; j++) { const m = (a + b) / 2; if (ahead(m) - heel(m) - 0.95 < h + SPEED * (m - A)) a = m; else b = m; } return b; });
    const ROW = { t0: A, v: SPEED, head: ahead, pass, who: [...BEHIND.slice().reverse(), ...Array.from({ length: N }, (_, i) => i)], born: [...BEHIND.map(() => -1e9), ...BORN], home: [...BEHIND.map((_, i) => FIRST - 1.12 * (BEHIND.length - i)), ...HOME],
        lead: [leader('girl', (t) => herAt(t) - heel(t)), leader('keeper', herAt)] };
    // a ladder and a sledge need the empty place behind them, not ahead
    for (let j = 0; j < ROW.who.length - 1; j++) if (['ladder', 'sledge'].includes(Path.CROWD[ROW.who[j]]?.with) && !Path.CROWD[ROW.who[j + 1]]) { [ROW.who[j], ROW.who[j + 1]] = [ROW.who[j + 1], ROW.who[j]]; j++; }
    function D2(g, t, env) {
        const cam = (Bz + 0.25 - t) / (Bz - A);                                    // 1.05 on the first frame, 0.05 on the last: it never starts nor stops
        Path.wide(g, t, env, ROW, { cam, rise: -90, wind: 0.62, over1: (c) => Path.whistle(c, env, t - 49.62), air: null });
        const w = 0.26 * Film.storm(A), warm = [[230, 730], [330, 750], [430, 760], [560, 760], [740, 750], [930, 700]].map(([x, y], i) => [x, y, t > 45.8 + i * 0.36 ? 90 : 1]);
        Film.snow(g, t, env, { n: 210, wind: w, fall: 0.42, near: 0, warm });
    }
    root.PathFilm = { ROW, BORN, runner, when, PAIR, pose, ahead };
    Object.assign(root.Shots, { C1, D2 });
})(window);
