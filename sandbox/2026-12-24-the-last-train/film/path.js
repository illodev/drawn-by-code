// The wood, in motion: C1 (the keeper runs for help) and D2 (the row of lights reaches the train).
// The sets, the lights and the little people are in set/path.js.
//
// C1 · 28.5–31.5 · exposure sheet, on twos. The run: a foot every 0.375 s (9 frames), four drawings a step, on the frames 0 2 4 6 of it.
//   28.5 28.875 29.25 29.625   a foot lands. Out from behind the giant on the right, behind the big trunk (28.95–29.4), out again.
//   29.79  the near toe catches under the snow; the body goes on without it, the lamp flies forward on its bail, the free hand opens.
//   30.17  DOWN: knee and hand in the snow, together. 30.25 the lamp's foot hits it too, and her head goes on down.
//   30.33–30.54  the flame nearly dies: a flicker (30.42), its lowest at 30.5. The wood closes on her. She only looks at the lamp.
//   30.58  it takes; 30.67 she lifts it; 30.75 the far foot is under her and she pushes; the wood opens again, wider than before (30.92).
//   31.0  31.375   running. The flame settles until 31.4. The cut finds her in full stride.
// Depth, back to front: the wood and its fog · the pool and the blades of shadow · her prints · small firs lit · the snow she kicks behind her ·
// the keeper · the snow heaped in front of what is in it · the flame's glow · front trunks and their lit edges · the two giants (their own parallax) ·
// the dark that closes · the snow in the air.
// Camera: a slow push on her, 1.02 → 1.3, moving on both cuts.
//
// D2 · 45.75–50.25 · exposure sheet. ONE column that travels: the keeper first, the girl at her heels, then everybody, all at the same pace.
//   45.75  they are already on their way: the keeper before the near bend, the row behind her back to the last house, where people keep coming out.
//   → 49.4 the night goes by: everybody advances together on ones, six quick steps a second, the gaps always the same. The head: near bend 46.33,
//          firs 46.83, far bend 47.66, the two pines 48.08. A lantern that leaves the village at 46.08 is at the near bend at 47.7.
//   49.4   she stops before the engine and puts her lamp up (up by 49.48); the girl by her side. 49.62 the engine answers THEM: a whistle of steam.
//   Behind them the row walks the last of it at its real pace, every foot staying where it fell (Path's `legs`).
// Nobody appears on the snow: they come out from behind the last house, lit from the first drawing. The gold is where the column is.
// Depth, back to front, in each fold of the hills: ground · trodden path · gold · lit trees behind · pools · halos · people by their feet's y ·
// the houses (nearest fold) · trees in front. Then the snow in the air. The halo of a flame is painted behind whoever carries it, never over them.
// Camera: back and up, near things shrinking faster than far ones, at an even speed through both cuts.
(function (root) {
    const P = PaintedLight, { lerp, clamp } = Ease, TAU = Math.PI * 2, sm = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };

    // --- C1 ------------------------------------------------------------------------------------------
    // x runs in figure units along the way she goes (to the left of the picture); f = frames since 28.5
    const K = 150 / 1190, X0 = 1366, GO = 1000, REACH = 215, OFF = [0, 0.222, 0.444, 0.667], T0 = Film.S.C1[0];
    // every time a foot takes her weight: the frame, where, which side; the ones before the cut are what she comes from
    const STEPS = [...Array.from({ length: 13 }, (_, i) => ({ f: (i - 9) * 9, x: (i - 9) * GO + REACH, far: ((i - 9) % 2 + 2) % 2 === 1 })), { f: 54, x: 4395, far: true, soft: true }, { f: 60, x: 5005, far: false }, { f: 69, x: 6005, far: true }];
    const CATCH = 31, DOWN = 40, KNEE = 4262, HAND = 4570;                       // the toe catches; knee, hand and lamp are in the snow; where
    // a foot in the air: how far through (0 leaves the snow, 1 lands) → [forward of the hips, height, turn]
    const AIR = [[0, -230, 0, 0.75], [0.15, -330, -110, 1.1], [0.36, -290, -300, 1.35], [0.5, -110, -300, 1], [0.64, 90, -230, 0.45], [0.8, 260, -130, -0.05], [1, 215, 0, -0.2]];
    const along = (T, u) => { let i = 1; while (i < T.length - 1 && T[i][0] < u) i++; const a = T[i - 1], b = T[i], k = clamp((u - a[0]) / (b[0] - a[0])); return a.slice(1).map((v, j) => lerp(v, b[j + 1], k)); };
    // the feet of the run: k = which step, d = which of its four drawings
    const foot = (side, k, d) => { const own = side === 'near' ? 0 : 1, mine = ((k - own) % 2 + 2) % 2 === 0; if (mine && d < 3) return [REACH - GO * OFF[d], 0, d === 0 ? -0.2 : d === 1 ? 0 : 0.6]; return along(AIR, ((mine ? d * 2 : 9 + d * 2) - 4) / 14); };
    // The fall, drawing by drawing: x the hips; waist, neck; near = the free hand, far = the lamp's; a the lamp's angle, k its flame; coat [back, front, length];
    // head [turn, look]; feet [near, far]; kneel = the coat on the snow
    const FALL = {
        31: { x: 3444, waist: [-24, -598], neck: [138, -896], near: [230, -690], far: [420, -850], a: -0.1, k: 1.02, coat: [-1.12, 0.2, 492], head: [0.06, [1.6, 1]], feet: [[-150, -22, 0.95], [-229, 0, 0.6]] },
        33: { x: 3640, waist: [-6, -572], neck: [230, -838], near: [350, -680], far: [600, -880], a: -0.42, k: 1, coat: [-1.2, 0.26, 488], head: [0.02, [1.6, 1.6]], feet: [[-330, -16, 1.05], [-300, -120, 1.1]] },
        36: { x: 3872, waist: [14, -506], neck: [326, -712], near: [560, -450], far: [740, -740], a: -0.66, k: 0.94, coat: [-1.3, 0.4, 470], head: [0.06, [1.6, 2.2]], feet: [[-356, -8, 1.1], [-40, -190, 0.8]] },
        38: { x: 4040, waist: [22, -420], neck: [340, -590], near: [560, -190], far: [740, -470], a: -0.36, k: 0.8, coat: [-1.2, 0.5, 430], head: [0.12, [1.6, 2.4]], feet: [[-350, -6, 1.15], [70, -96, 0.5]] },
        40: { x: 4170, kneel: 1, waist: [2, -330], neck: [262, -520], near: [372, -62], far: [628, -262], a: 0.16, k: 0.5, head: [0.26, [1.6, 2.6]] },
        42: { x: 4192, kneel: 1, waist: [-14, -308], neck: [244, -462], near: [350, -56], far: [590, -168], a: -0.2, k: 0.26, head: [0.34, [1.6, 2.6]] },
        44: { x: 4194, kneel: 1, waist: [-14, -314], neck: [240, -476], near: [348, -56], far: [588, -166], a: 0.05, k: 0.12, head: [0.28, [1.6, 2.4]] },
        46: { x: 4194, kneel: 1, waist: [-16, -320], neck: [234, -490], near: [348, -56], far: [588, -166], a: 0, k: 0.17, head: [0.2, [1.8, 1.8]] },
        48: { x: 4194, kneel: 1, waist: [-16, -322], neck: [234, -496], near: [348, -56], far: [588, -166], a: 0, k: 0.08, head: [0.18, [1.8, 1.8]] },
        50: { x: 4196, kneel: 1, waist: [-16, -326], neck: [232, -506], near: [346, -56], far: [586, -178], a: 0.03, k: 0.24, head: [0.12, [1.8, 1.2]] },
        52: { x: 4204, kneel: 1, waist: [-10, -346], neck: [236, -548], near: [338, -56], far: [560, -372], a: 0.12, k: 0.58, head: [0.02, [1.8, 0.4]] },
        54: { x: 4240, waist: [2, -452], neck: [250, -694], near: [300, -196], far: [640, -590], a: 0.1, k: 0.9, coat: [-0.62, 0.42, 420], head: [-0.04, [1.6, 0.2]], feet: [[-330, -20, 1.05], [155, 0, -0.05]] },
        56: { x: 4370, waist: [-14, -536], neck: [206, -812], near: [230, -440], far: [620, -790], a: 0.14, k: 1.14, coat: [-0.8, 0.36, 462], head: [-0.05, [1.6, 0]], feet: [[-330, -96, 1.15], [25, 0, 0.1]] },
        58: { x: 4570, waist: [-26, -594], neck: [158, -888], near: [60, -560], far: [500, -870], a: -0.26, k: 1.2, coat: [-0.98, 0.3, 486], head: [-0.02, [1.6, 0]], feet: [[70, -230, 0.45], [-175, 0, 0.45]] },
    };
    const AFTER = { '4.0': 1.18, '4.1': 1.14, '4.2': 1.1, '4.3': 1.07, '5.0': 1.04, '5.1': 1.02 };       // the flame settles
    // which drawing is up at t: a step of the run (k, d), or one of the fall
    const when = (t) => {
        const f = Math.floor((t - T0) * 24 + 1e-4); if (f >= CATCH && f < 60) { const n = Object.keys(FALL).map(Number).filter((v) => v <= f).pop(); return { f, n, id: 'fall' + n }; }
        const e = f < CATCH ? f : f - 60 + 36, k = Math.floor(e / 9), d = Math.min(3, Math.floor((((e % 9) + 9) % 9) / 2)); return { f, k, d, id: k + '.' + d };
    };
    const memo = new Map(), GLASS = [[-20, 90, 1], [-31, 108], [-32, 126], [-25, 154, 1], [27, 153, 1], [33, 125], [31, 107], [21, 89, 1]];
    // the lamp in her hand; when the flame goes down the glass goes with it
    const lampAt = (a, k) => (c) => { c.rotate(a); Lamp.draw(c, k); if (k < 0.8) { const u = 1 - k / 0.8; c.save(); c.beginPath(); P.trace(c, GLASS); c.globalAlpha = 0.86 * u; c.fillStyle = '#2a130f'; c.fill(); c.restore(); P.glow(c, 0, 132, 26, '#ff9a3c', 0.95); P.dot(c, 0, 134, 3.6, 5.6 + 4 * k, 0, '#ffe9ae'); } };
    const lightOf = (k, low) => Figure.light({ to: [1, low ? 0.35 : 0.05], w: lerp(0.12, 1.15, clamp(k)), cool: 0.9 });
    const done = (id, p, x, a, k) => { const far = Keeper.pose(document.createElement('canvas').getContext('2d'), p, 'flat').far, o = { id, p, x, flame: [far[0] - Math.sin(a) * 122, far[1] + Math.cos(a) * 122], k }; memo.set(id, o); return o; };
    function runner(k, d) {
        const id = `${k}.${d}`; if (memo.has(id)) return memo.get(id);
        const q = k + d * 2 / 9, c1 = Math.cos(Math.PI * q), bob = [2, 22, -10, -34][d], n = [124, -890 + bob], a = [0.12, -0.3, -0.12, 0.08][d], fl = AFTER[id] ?? 1;
        const p = { t: q * 0.375, waist: [-30, -590 + bob], neck: n, bulge: -12, feet: [foot('near', k, d), foot('far', k, d)],
            skirt: { back: [-1.12, -1.03, -1.12, -1.22][d], front: [0.44, 0.3, 0.16, 0.34][d], len: 492, wind: 1.4 },
            near: { at: [n[0] - 70 - 150 * c1, n[1] + 214 - 40 * Math.abs(c1)], s: 1, kind: 'fist', rot: -0.3 },
            far: { at: [n[0] + 286 + 44 * c1, n[1] + 62 + 34 * Math.cos(2 * Math.PI * q)], s: 1, kind: 'palm', hold: lampAt(a, fl) },
            head: { rot: 0.02 + 0.04 * Math.sin(TAU * q), look: [1.6, 0], mouth: 'pant', brow: -3, blink: 0, tail: [-0.12, 0.1, 0.2, 0.02][d] }, L: lightOf(1) };
        return done(id, p, (k < 4 ? k * GO : 4790 + (k - 4) * GO) + GO * OFF[d], a, fl);
    }
    function faller(n) {
        const id = 'fall' + n; if (memo.has(id)) return memo.get(id); const F = FALL[n], low = n > 38 && n < 54;
        const p = { t: n / 24, waist: F.waist, neck: F.neck, bulge: low ? -26 : -14, ...(F.kneel ? { lower: 'kneel', knees: KNEE - F.x, feet: [[0, 0, 0], [0, 0, 0]] } : { feet: F.feet, skirt: { back: F.coat[0], front: F.coat[1], len: F.coat[2], wind: 1.4 } }),
            near: { at: F.near, s: 1, kind: n >= 36 && n < 54 ? 'flat' : 'fist', rot: n >= 36 && n < 54 ? 0.5 : -0.3 }, far: { at: F.far, s: 1, kind: 'palm', hold: lampAt(F.a, F.k) },
            head: { rot: F.head[0], look: F.head[1], mouth: n > 30 && n < 44 ? 'o' : 'pant', brow: n < 50 ? -5 : -3, blink: n === 42 ? 1 : 0, tail: { 31: 0, 33: 0.2, 36: 0.5, 38: 0.6, 40: 0.2, 42: -0.35, 44: -0.2, 46: -0.05, 48: 0.02, 50: 0, 52: -0.1, 54: -0.2, 56: 0, 58: 0.15 }[n] }, L: lightOf(F.k, low) };
        return done(id, p, F.x, F.a, F.k);
    }
    const drawn = (t) => { const w = when(t); return { ...w, R: w.n ? faller(w.n) : runner(w.k, w.d) }; };
    // painted, and then darkened from the flame outwards when the flame is low
    function dimmed(c, R) {
        Keeper.pose(c, R.p, 'lit'); const a = 0.72 * sm((0.9 - R.k) / 0.8); if (a < 0.01) return;
        const G = c.createRadialGradient(...R.flame, 60, ...R.flame, 620); for (const v of [0, 0.25, 0.5, 0.75, 1]) G.addColorStop(v, `rgba(8,24,52,${(a * sm(v * 1.15)).toFixed(3)})`); c.save(); c.globalCompositeOperation = 'source-atop'; c.fillStyle = G; c.fillRect(KBOX.x, KBOX.y, KBOX.w, KBOX.h); c.restore();
    }
    const GROUND = Path.RUN_Y, sx = (x) => X0 - x * K, KBOX = { x: -900, y: -1330, w: 1760, h: 1400 };
    // The camera: a slow push from the whole wood to her, 1.02 → 1.3, most of it before she is down; it is moving at both cuts. [zoom, left, top]
    const frameOf = (u) => { const e = 0.25 * u + 0.75 * (1 - (1 - u) ** 1.7), Z = 1.02 * (1.3 / 1.02) ** e; return [Z, lerp(14, 116, 0.5 * (u + e)), lerp(8, 172, e)]; };
    function C1(g, t, env) {
        const { f, R } = drawn(t), bx = sx(R.x), lamp = [bx - R.flame[0] * K, GROUND + R.flame[1] * K], u = (t - T0) / 3, [Z, left, top] = frameOf(u), dark = sm((0.95 - R.k) / 0.85);
        g.save(); g.scale(Z, Z); g.translate(-left, -top);
        Path.run(g, t, env, lamp, (c) => {
            kick(c, f, false, R.k);
            c.save(); c.translate(bx, GROUND); c.scale(-K, K); Motion.sprite('path:c1' + R.id, KBOX, env.k * K * 1.9, (h) => dimmed(h, R)).draw(c); c.restore();
            lip(c, f, R.k, lamp); kick(c, f, true, R.k);
        }, { k: R.k, bodies: [[bx + 4, 0.2, 5, 0.6]], near: lerp(-46, 34, u), under: (c) => prints(c, f, bx, lamp, R.k), res: 1.2,
            // the wood closes on her as the flame goes down
            after: dark > 0.01 ? (c) => { const r = lerp(620, 210, dark), G = c.createRadialGradient(lamp[0] + 30, lamp[1] - 30, r * 0.16, lamp[0] + 30, lamp[1] - 30, r * 2.1); for (const v of [0, 0.2, 0.4, 0.6, 0.8, 1]) G.addColorStop(v, `rgba(3,10,24,${(0.82 * dark * sm(v)).toFixed(3)})`); c.fillStyle = G; c.fillRect(-20, -20, 1640, 940); } : null });
        g.restore();
        Film.snow(g, t, env, { wind: 0.8, near: 6, warm: [[(lamp[0] - left) * Z, (lamp[1] - top) * Z, 40 + 110 * clamp(R.k)]] });
    }
    // snow by the lamp or by the night, as the flame goes: n 0 the night … 1 beside the lamp. Behind her it is her own shadow
    const tone = (cold, mid, hot) => (n) => (n < 0.5 ? P.mix(cold, mid, n * 2) : P.mix(mid, hot, n * 2 - 1)), DEEP = tone('#0c2a49', '#4a3034', '#6a3a1e'), WALL = tone('#2c6592', '#c08a60', '#ffdf98'), LOOSE = tone('#1b4a74', '#9a7058', '#e3a74e'), CREST = tone('#2c6592', '#d8a878', '#fff0bc');
    const nearness = (lamp, k) => (x) => { const d = x - lamp[0]; return clamp(clamp(1.08 - Math.abs(d) / 330) * (1 - 0.45 * sm((d - 45) / 40)) * (0.05 + 0.95 * Math.min(1, k))); };
    const hollow = (g, x, y, r, h, n) => { P.dot(g, x + r * 0.1, y, r, h, 0.03, DEEP(n)); P.dot(g, x + r * 0.35, y + h * 0.78, r * 0.72, h * 0.34, 0.03, WALL(n)); };
    // broken snow: small lumps, more of them low, the light on the upper ones
    function crumbs(g, x, y, w, h, n, seed) {
        const r = Motion.rng('crumbs' + seed), c = Math.round(w * 2.6);
        for (let i = 0; i < c; i++) { const u = r() + r() - 1, v = i / c, a = (0.5 + 1.15 * r() ** 2.2) * (1.15 - 0.5 * Math.abs(u)), top = h * (1 - u * u); P.dot(g, x + u * w * 1.25, y + 2.2 - v * (top + 1.4), a * (1.1 + 0.5 * r()), a * 0.8, 0.5 * (r() - 0.5), (v + 0.35 * (r() - 0.5) > 0.5 ? CREST : LOOSE)(n)); }
    }
    // what she leaves: hollows, their far wall lit by the lamp when it is near; the storm fills the old ones
    const DOWNS = [[KNEE + 40, 1.6, 14, 5.4], [KNEE - 110, 2, 13, 3.4], [KNEE - 335, 4, 9, 6], [HAND + 10, 4.4, 8, 6.4]];
    function prints(g, f, bx, lamp, k) {
        const near = nearness(lamp, k);
        STEPS.forEach((q, i) => {
            if (q.f > f) return; const x = sx(q.x), y = GROUND + (q.far ? -3.4 : 2.6), a = clamp(1.05 - (x - bx) / 900) * (f - q.f < 2 ? 0.6 : 1), n = near(x); if (a <= 0) return;
            g.save(); g.globalAlpha = a; hollow(g, x, y, 10, 2.7, n); if (f >= q.f + 6) crumbs(g, x - 2, y + 2.4, 10, 1.4, n, i); g.restore();
        });
        if (f < CATCH + 2) return;
        // the boot dragged from where it caught: one trough, ragged, deep at first; the snow it pushed lies along our side
        const a = sx(3270), b = lerp(a, sx(3880), clamp((f - CATCH) / 9)), r = Motion.rng('trough'), N = 22, up = [], lo = [];
        for (let i = 0; i <= N; i++) { const u = i / N, x = lerp(sx(3270), sx(3880), u), h = (1.5 + 1.7 * (1 - u) ** 0.6) * (0.75 + 0.5 * r()) * Math.min(1, i * 0.7, (N - i) * 0.8 + 0.2), w = 0.8 * Math.sin(u * 9 + 1); if (x < b) break; up.push([x, GROUND - 0.6 + w - h * 0.8]); lo.push([x, GROUND - 0.6 + w + h * 0.8]); }
        g.save();
        if (up.length > 2) { const G = g.createLinearGradient(a, 0, b, 0); for (const v of [0, 0.33, 0.66, 1]) G.addColorStop(v, DEEP(near(lerp(a, b, v)))); g.fillStyle = G; g.beginPath(); P.trace(g, [...up, ...lo.slice().reverse()]); g.fill(); for (let i = 1; i < lo.length - 1; i += 2) crumbs(g, lo[i][0], lo[i][1] + 0.6, 6.5, 1.5, near(lo[i][0]), 't' + i); }
        // her knee, her hand, the lamp's foot
        if (f >= DOWN) { hollow(g, sx(KNEE - 90), GROUND + 1, 27, 3.6, near(sx(KNEE - 90))); hollow(g, sx(HAND), GROUND + 2.4, 8.5, 2.6, near(sx(HAND))); } if (f >= 42) hollow(g, sx(4796), GROUND - 1, 7.5, 2.1, near(sx(4796)));
        if (f >= 54) DOWNS.forEach(([x, y, w, h], i) => crumbs(g, sx(x), GROUND + y + 2, w, h * 0.5, near(sx(x)), 'd' + i)); if (f >= 52) crumbs(g, sx(4786), GROUND + 1.6, 8, 1.6, near(sx(4786)), 'l');
        g.restore();
    }
    // what is in the snow goes IN: broken snow heaped in front of the sole, and of the knee, the hand and the lamp while she is down. It stays when they leave
    function lip(g, f, k, lamp) {
        const near = nearness(lamp, k);
        STEPS.forEach((q, i) => { if (f >= q.f && f < q.f + 6) crumbs(g, sx(q.x), GROUND + 2 + (q.far ? -3 : 2), 12, 4, near(sx(q.x)), i); });
        if (f >= DOWN && f < 54) DOWNS.forEach(([x, y, w, h], i) => crumbs(g, sx(x), GROUND + y, w, h, near(sx(x)), 'd' + i)); if (f >= 42 && f < 52) crumbs(g, sx(4786), GROUND, 8, 3.8, near(sx(4786)), 'l');
    }
    // the snow each foot throws up behind it; more, and forwards, when she comes down
    const PUFFS = [...STEPS.filter((q) => q.f > -10).map((q) => ({ f: q.f, x: q.x, n: q.soft ? 7 : 13 })), { f: CATCH, x: 3310, n: 12 }, { f: DOWN, x: KNEE + 60, n: 30, big: 1 }, { f: DOWN, x: HAND + 30, n: 22, big: 1 }];
    function kick(g, f, front, k) {
        const w = clamp(k * 1.1), c0 = CREST(w), c1 = LOOSE(w);
        PUFFS.forEach((q, i) => {
            const age = (f - q.f) / 24, big = q.big; if (age < 0 || age > (big ? 0.62 : 0.4)) return; const r = Motion.rng('kick' + i), x = sx(q.x);
            for (let j = 0; j < q.n; j++) { const fr = r() < 0.5, vx = big ? (r() - 0.6) * 240 : 30 + 130 * r(), vy = -(big ? 50 + 185 * r() : 40 + 110 * r()), s = (big ? 0.8 : 0.7) + 1.5 * r() ** 2, X = x + (r() - 0.5) * (big ? 26 : 16) + vx * age, Y = GROUND + 1 + vy * age + 460 * age * age; if (fr !== front || Y > GROUND + 5) continue; g.globalAlpha = clamp(1.4 - age * (big ? 2.1 : 3.3)) * 0.9; P.dot(g, X, Y, s, s * 0.85, 0, r() < 0.6 ? c0 : c1); }
        });
        g.globalAlpha = 1;
    }

    // --- D2 ------------------------------------------------------------------------------------------
    // road lengths are in persons (1 = 1190 figure units). The row is ONE column: places in it are counted from its head, and what moves is the column.
    // The gap between two places grows with the distance on the ground (1.25 persons near us, 2 by the train), so that on the screen it is even enough
    // for the eye to follow a lamp; and in a frame nobody covers more than a third of a gap: past half of it lights seem to stand still, or to go back
    const A = Film.S.D2[0], Bz = Film.S.D2[1], T9 = 49.4, L0 = 12.4, END = 61.1, PLACES = 35, WALK = 0.7;
    const ROAD = (() => { const n = 1240, M = [0]; for (let i = 0; i < n; i++) M.push(M[i] + Path.road((i + 0.5) / n).s ** 0.48); const k = PLACES / M[Math.round(END / Path.LONG * n)]; return { n, M: M.map((v) => v * k) }; })();
    const placeAt = (l) => { const x = clamp(l / Path.LONG) * ROAD.n, i = Math.min(ROAD.n - 1, Math.floor(x)); return lerp(ROAD.M[i], ROAD.M[i + 1], x - i); };
    const roadAt = (m) => { if (m < 0) return m * 1.25; let a = 0, b = ROAD.n; while (b - a > 1) { const c = (a + b) >> 1; if (ROAD.M[c] <= m) a = c; else b = c; } return (a + (m - ROAD.M[a]) / (ROAD.M[b] - ROAD.M[a])) / ROAD.n * Path.LONG; };
    // how many places the column has advanced: already going at the cut, a little faster through the S, and it comes to rest as she reaches the engine
    const GONE = (() => { const n = 400, v = (w) => (0.86 + 0.26 * sm(w / 0.5)) * sm((1 - w) / 0.1), S = [0]; for (let i = 0; i < n; i++) S.push(S[i] + v((i + 0.5) / n)); const k = (placeAt(END) - placeAt(L0)) / S[n]; return (t) => { const x = clamp((t - A) / (T9 - A)) * n, i = Math.min(n - 1, Math.floor(x)); return lerp(S[i], S[i + 1], x - i) * k; }; })();
    const HEAD0 = placeAt(L0), herAt = (t) => roadAt(HEAD0 + GONE(t));
    const pass = (l) => { if (l <= L0) return -1e9; l = Math.min(l, END - 0.05); let a = A, b = T9; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; if (herAt(m) < l) a = m; else b = m; } return b; };
    // the drawings while the night flies: six steps a second, and a new drawing with every move, so that nobody ever slides in a frozen pose:
    // hers are C1's eight, one a frame; the girl's four and everybody's coats on twos, their legs on ones
    const nth = (t) => Math.floor((t - A) * 24 + 1e-3), pace = (t) => (t >= T9 - 1e-3 ? { n: -1, g: -1 } : { n: nth(t) % 8, g: (nth(t) >> 1) % 4 });
    const heel = (t) => lerp(1.02, 0.74, sm((t - T9 + 0.35) / 0.35));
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
        const m = n & 3, a = n >= 0 ? (who === 'keeper' ? [0.12, -0.3, -0.12, 0.08][m] : [-0.22, 0.12, -0.16, 0.2][m]) : who === 'keeper' ? SWING[j] : SWING[Math.max(0, j - 1)] * 0.8, r = who === 'keeper' ? 122 : 76 * TINK, F = [at[0] - Math.sin(a) * r, at[1] + Math.cos(a) * r]; hands.set(id, F); return F;
    }
    const leader = (who, at) => {
        const now = (t) => { const c = pace(t); return [who === 'girl' ? c.g : c.n, c.n < 0 ? lifted(t) : 0]; };
        return { at, glow: who === 'keeper' ? 0.6 : 0.42,
            flame: (t, s) => lamp(who, ...now(t)).map((v) => v * big(s) / 1190),
            draw(g, env, t, s) {
                const [n, j] = now(t), z = big(s) / 1190, L = SIZE.find((v) => v >= big(s)) ?? SIZE[2], b = BOXES[who];
                g.save(); g.scale(z, z); Motion.sprite(`path:${who}${n}.${j}`, b, env.k * L / 1190 * 1.1, (c) => pose[who](c, PAIR[who](n, j))).draw(g); g.restore();
                if (who === 'keeper' && s < 40) { const p = PAIR.keeper(n, j), k = clamp((40 - s) / 16), [x, y] = [p.neck[0] * z, (p.neck[1] - 130) * z], u = big(s); P.line(g, [[x - 0.01 * u, y + 0.02 * u], [x - 0.13 * u, y - 0.03 * u], [x - (n < 0 ? 0.2 : 0.3) * u, y + (n & 1 ? 0.03 : -0.05) * u]], 0.085 * u, '#d8362c', k, 0.9, 0.35); }
            } };
    };
    // the rest of the column, from the girl's back to the village. At the end the ones we know best are the ones near us
    const LAST = 33, WHO = Path.CROWD.map((q, i) => (q ? i : -1)).filter((i) => i >= 0), ROW = Array.from({ length: 40 }, (_, i) => { const r = Motion.rng('place' + i); return { who: WHO[i <= LAST ? LAST - i : i], m: -1.8 - i + (r() - 0.5) * 0.22, off: r(), inc: [0.125, 0.104, 0.125, 0.114][i % 4] }; });
    // while the night flies: quick little steps, no two neighbours in step. Once she has stopped, they walk the last of it at their own pace, foot by foot
    function folk(t) {
        const late = t >= T9 - 1e-3, u = late ? Film.twos(t) : t, m = HEAD0 + GONE(u), on = Math.max(0, u - T9) * WALK;
        return ROW.map((q) => ({ who: q.who, l: roadAt(m + q.m) + on, go: late ? undefined : nth(t) * q.inc + q.off }));
    }
    const COLUMN = { folk, head: herAt, pass, lead: [leader('girl', (t) => herAt(t) - heel(t)), leader('keeper', herAt)] };
    function D2(g, t, env) {
        const cam = (Bz + 0.25 - t) / (Bz - A);                                    // 1.05 on the first frame, 0.05 on the last: it never starts nor stops
        Path.wide(g, t, env, COLUMN, { cam, rise: -90, wind: 0.62, over1: (c) => Path.whistle(c, env, t - 49.62), air: null });
        const w = 0.26 * Film.storm(A), warm = [[230, 730], [330, 750], [430, 760], [560, 760], [740, 750], [930, 700]].map(([x, y], i) => [x, y, t > 45.7 + Math.max(0, i - 3) * 0.2 ? 90 : 1]);
        Film.snow(g, t, env, { n: 210, wind: w, fall: 0.42, near: 0, warm });
    }
    root.PathFilm = { ROW, runner, faller, FALL, when, drawn, PAIR, pose, herAt, roadAt, placeAt, GONE, folk };
    Object.assign(root.Shots, { C1, D2 });
})(window);
