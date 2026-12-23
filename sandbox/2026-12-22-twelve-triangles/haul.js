// THE HAULS. The same action five times, seen from the same four places, so that each one is
// recognised before it is understood: LIFT (rig A, on the paving), CROSS (rig B, the frieze: side
// on, a very long lens, flat as a relief), TURN (rig C, from the load, looking at her), SET DOWN
// (rig D, the approved front view). This file owns those cameras and the CLOCK of the step: where
// the load is, when each foot lands, how high it is carried. A section only acts it out.
// Times are bars of the song (F.bar), lengths metres, angles radians. id: 1 the ball (bars 25 to
// 33) · 2 the arcade (43 to 51) · 3 the horizon (61 to 69) · 4 Tris (87 to 95) · 5 the chip (121 to 124).
//
//   draw(F) {
//       F.cam = Haul.cam(1, F.bar); F.style = Haul.style(1, F.bar);      // the picture and its light
//       const L = Haul.at(1, F.bar);                                     // [x, y, z] of the load
//       const P = Haul.walk(Folk.stand('quoin'), 1, F.bar, { off: [1.35, 0.5] });   // feet that never slide
//   }
//   shots: Haul.shots(1)                          [[25, 'Lift'], [27, 'Cross'], [30, 'Turn'], [31, 'Set']]
//
// THE CAMERA
//   Haul.cam(id, bar, { rig, x, zoom })  → { eye, at, fov, roll, near } for F.cam. rig: force 'A' 'B'
//       'C' or 'D'; x: hold the frieze on another x; zoom: > 1 shows more. Cuts fall exactly on
//       the bars of Haul.RIGS(id): [[from, to, 'A', 'lift'], …]. Haul 3 cuts wide inside its LIFT,
//       on 62. Haul 4 has NO cut at 92: from 91.55 the long lens comes in along itself and then
//       goes round to the front, one move. Haul 5 has only B and D (121 to 123, 123 to 124)
//   Haul.style(id, bar)  → what goes in F.style: in B no haze and a lower sun (long shadows). The
//       sun changes sides in haul 4 (look.js), for its set-down looks towards −x
//   Haul.FRIEZE    the picture of B, the same in hauls 1, 2, 3 and 5: 8.45 m wide, 170 px a metre (at 1440
//       × 1080), the paving line of the lane at 954 px from the top and she, at z 0, with her
//       soles at 922. What it holds on to: 1, 5 the load · 2 her · 3 the fountain (x −1.2). Haul 4: same tripod
//       and lens axis, but closer: 2.7 m wide, the top edge at 1.24 m: hands and load never enter
//   Haul.edges(id, bar, z = LANE)  → [left, right], the x of the frieze's edges at depth z: come in
//       from beyond them. Haul.screen(cam, p) → [px, py, metres away] of 1440 × 1080, any camera
//   Haul.FRONT, Haul.LOW   the two ends of rig D
//
// THE LOAD
//   Haul.at(id, bar)  → [x, y, z], the middle of its underside, with the knock of every step; also
//       Haul.x(id, bar), Haul.y(id, bar). 1: down the rope from Plaza.TIP by 25.9, heave on 26.5,
//       knee 0.4, hip 0.8, shoulder 1.32 (a bar each), 1.8 from 30.5, over her at 31, down at 31.2 (0.29:
//       the centre of the ball at 1.24); poles at z ± 0.5 touch the ball 0.14 above its underside · 2: { dx, dy, z } of Plaza.arcade · 3: dx of the houses · 4: the
//       soles of her boots, out of the well by 89, on the bench at 94 (0.42: the seat) · 5: the chip
//         Plaza.arcade(F, { dx: L[0], dy: L[1], z: L[2] })                          with L = Haul.at(2, F.bar)
//   Haul.load(id, bar)  → all of it: { rig, name, from, to, u 0..1 in that rig, p, x, y, z, steps, hit, sag, N }
//   Haul.hit(id, bar)   1 the instant a foot lands, 0 a third of a beat later: slabs, squash, poles
//   Haul.sag(bar)       haul 4: how far all are bent, 0..1; down on beat 1, up again by beat 3
//   Haul.horizon(bar, z = -15)  → metres to the right a thing of the skyline at depth z has gone. Each
//       depth has its own, and so in the frieze they go as one strip at the runners' speed:
//         F.still.push({ s: Plaza.hill(1), M: EarlyCG.frame([Haul.horizon(F.bar, -15), 0, 0]) })
//       Plaza.land −17, Plaza.far −62; Plaza.draw(F, { skip: ['hill'] }). It is out of the picture by 65.9
//   Haul.strip(bar)     → { p, yaw, flat, k, edge } for Props.hill(F, …), bars 66 to 66.75: the town swung
//       round until rig C sees it edge on, one upright line over the runners, from 66.5
//
// THE CREW
//   Haul.of(id).crew     { quoin: [a, b, k], … }: their places. a, b: 1, 4, 5 metres ahead of the load along
//       x and towards the lens · 2 the pier (0 .. 8) and metres in front of the arcade's face · 3 metres behind
//       Quoin along the way and to the lens. k: 0, 2.. start with the right foot, 1, 3.. the left
//   Haul.walk(P, id, bar, { off: [a, b], k, lift, bend: 1 })  → P with p, yaw and both feet: each shoe
//       stays where it landed until its next step. Then hands and faces are yours (Folk.grab, …). Haul 2
//       takes them off the ground, those on the right first, and pedals; by 47 nobody touches it
//   Haul.body(id, bar, [a, b])  → [x, z, yaw] only the place · Haul.track(metres) the way of haul 3
//   Haul.walked(id, bar)  → steps so far, eased as the body moves; whole on every landing
//   Haul.PLAN[0 .. 4]    { id, name, from, to, dir 1 to the right −1 to the left, hold, lift, cross, turn, set:
//       [from, to], heave, land, per (beats a step), N, bearers, weight, crew, feet: [{ t: it lands, g: bars it takes }] }
//
// WORTH KNOWING. Steps land ON the beat: 1 every half bar (four quick ones in bar 30, to be over her at
// 31) · 2 every beat · 3 two a beat · 4 on beats 2 and 3 of each bar, the heave on 1, dead still on 4 · 5
// every beat. The load is continuous over every cut but one: at 45 the arcade has jumped from its
// wall to the lane (same speed both sides). Haul.at(2) and Score.arcade are the same from 45 to 48.5; before and
// after that only Haul.at is true. dev/haul/section.js acts all five with stand-ins; dev/haul/check.mjs
// measures them.
const Haul = (() => {
    const { V, frame, mm, mp } = EarlyCG, { clamp, mix, path, seg } = Film, LANE = Plaza.LANE, STRIDE = 0.56, SOUTH = 48.7, RIGHT = Math.PI / 2;
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, last = (a) => a[a.length - 1];
    const FRONT = typeof Marks === 'undefined' ? { eye: [0.2, 1.6, 4.45], at: [-0.4, 1.52, 0], fov: 0.84 } : Marks.FRONT, LOW = { eye: [1.3, 0.7, 4.48], at: [0.22, 1.77, 0], fov: 0.84 };
    // every `d` bars from a to b: a foot lands there; g: how long its step takes (bars)
    const steps = (a, b, d, g) => Array.from({ length: Math.round((b - a) / d) + 1 }, (_, i) => ({ t: a + i * d, g }));

    const line = (names, f) => Object.fromEntries(names.map((n, i) => [n, f(i)]));
    // ── the plan ───────────────────────────────────────────────────────────────────────────
    const PLAN = [
        { id: 1, name: 'the ball', from: 25, to: 33, dir: 1, hold: 'load', lift: [25, 27], cross: [27, 30], turn: [30, 31], set: [31, 33], heave: 26.5, land: 31.2, per: 2, N: 2592, bearers: 4, weight: 1,
            crew: { quoin: [1.35, 0.5, 0], shim: [1.8, -0.5, 1], plinth: [-1.35, 0.5, 1], lug: [-1.8, -0.5, 0] },
            feet: [...steps(27, 30, 0.5, 0.275), ...steps(30.25, 31, 0.25, 0.19)] },
        { id: 2, name: 'the arcade', from: 43, to: 51, dir: 1, hold: 'tris', lift: [43, 45], cross: [45, 48], turn: [48, 49], set: [49, 51], heave: 44, land: 50.25, per: 1, N: 768, bearers: 4, weight: 0.12,
            crew: { lug: [7, 0.45, 0], shim: [5, 0.45, 1], plinth: [3, 0.45, 2], quoin: [1, 0.45, 3] },
            feet: steps(44.25, 48.75, 0.25, 0.41) },
        { id: 3, name: 'the horizon', from: 61, to: 69, dir: 1, hold: 'fountain', lift: [61, 63], cross: [63, 66], turn: [66, 67], set: [67, 69], heave: 62, land: 67, per: 0.5, N: 311, bearers: 14, weight: 0.25,
            crew: { quoin: [0, 0, 0], ...line(['shim', 'plinth', 'lug', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap', 'taper'], (i) => [0.8 + 0.78 * i, i % 2 ? 0.36 : -0.36, i + 1]) },
            feet: [{ t: 62.06, g: 0.06 }, { t: 62.125, g: 0.06 }, ...steps(62.25, 67.5, 0.125, 0.18)] },
        { id: 4, name: 'Tris', from: 87, to: 95, dir: -1, hold: 'load', lift: [87, 89], cross: [89, 92], turn: [92, 93], set: [93, 95], heave: 88, land: 94, per: null, N: 10028, bearers: 14, weight: 1,
            crew: { quoin: [-0.62, 0.42, 0], plinth: [-0.6, -0.5, 1], shim: [0.62, 0.5, 2], lug: [0.62, -0.45, 3], ...line(['top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap'], (i) => [-0.36 + 0.09 * i, ((i % 3) - 1) * 0.3, i + 4]), taper: [1.05, 0, 13] },
            feet: [89, 90, 91, 92, 93].flatMap((b) => [{ t: b + 0.25, g: 0.23 }, { t: b + 0.5, g: 0.23 }]) },
        { id: 5, name: 'the chip', from: 121, to: 124, dir: 1, hold: 'load', lift: null, cross: [121, 123], turn: null, set: [123, 124], heave: 121, land: 123, per: 1, N: 1, bearers: 1, weight: 0.8,
            crew: { quoin: [0, 0, 0] },
            feet: steps(121.25, 123, 0.25, 0.2) },
    ];
    const of = (id) => { const h = PLAN[id - 1]; if (!h) throw new Error('Haul: there are five hauls, not ' + id); return h; };
    const RIGS = [['A', 'lift'], ['B', 'cross'], ['C', 'turn'], ['D', 'set']];
    function rig(id, bar) { const h = of(id); let r = null; for (const [k, n] of RIGS) if (h[n] && (!r || bar >= h[n][0] - 1e-6)) r = { rig: k, name: n, from: h[n][0], to: h[n][1] }; r.u = clamp((bar - r.from) / (r.to - r.from)); return r; }
    const RIGSOF = (id) => { const h = of(id); return RIGS.filter(([, n]) => h[n]).map(([k, n]) => [h[n][0], h[n][1], k, n]); };
    const shots = (id) => { const h = of(id); return RIGS.filter(([, n]) => h[n]).flatMap(([, n]) => (id === 3 && n === 'lift' ? [[61, 'Lift'], [62, 'Lift, wide']] : [[h[n][0], n[0].toUpperCase() + n.slice(1)]])); };

    // ── the clock: how many steps have been walked ─────────────────────────────────────────
    function walked(id, bar) { const f = of(id).feet; let n = 0; while (n < f.length && bar >= f[n].t) n++; return n === f.length ? n : n + ease((bar - (f[n].t - f[n].g)) / f[n].g); }
    // the thud after a foot lands: 1 on the landing, gone a third of a beat later
    function hit(id, bar) { let k = 0; for (const { t } of of(id).feet) { const d = bar - t; if (d < -0.03) break; k = d < 0 ? Math.max(k, 1 + d / 0.03) : clamp(1 - d / 0.09); } return k * k; }
    // haul 3: metres the runners have run. Three beats of nothing, a jerk, then at a run
    const RUN = [[62, 0], [62.06, 0.62], [62.12, 0.74], [62.3, 0.76], [62.5, 0.86], [62.75, 1.2], [63, 1.9], [63.2, 2.796]], SPEED = 8 * STRIDE;
    const ran = (bar) => { if (bar <= 62) return bar < 61 ? 0 : -0.05 * Math.abs(Math.sin((bar - 61) * 4 * Math.PI)); if (bar < 63) return path(RUN, bar); if (bar < 66) return 1.9 + SPEED * (bar - 63); const w = Math.min(1.5, bar - 66); return 1.9 + SPEED * (3 + w - (w * w) / 3); };
    // haul 2: metres the arcade is off its place, to the right. The score's straight line while it
    // crosses; before it, the walk away from the wall; after it, over her and back home
    const LAST = Score.arcade(48.75);
    function dragged(bar, lane = bar >= 45) {
        if (!lane) return 0;
        const v = Plaza.BAY * 2; if (bar <= 48.5) return Score.arcade(bar);
        if (bar < 49) { const w = bar - 48.5; return Score.arcade(48.5) + v * (w - w * w); }
        return LAST * (1 - ease((bar - 49) / 1.1));
    }
    const ACROSS = [[48, 0], [48.3, 0.25], [48.6, 1.15], [48.75, 1.95], [49, 3.75], [49.4, 7.6], [49.8, 10.7], [50.1, 11.3]], HOP = [[44, 0], [44.1, 0.72], [44.2, 0.95], [44.4, 0.22], [44.55, 0.34], [44.7, 0.24], [45, 0.2], [45.5, 0.2], [46, 0.26], [46.5, 0.44], [47, 0.82], [47.5, 1.02], [48, 1.06], [48.75, 0.96], [49, 1.0], [49.4, 1.3], [49.8, 0.6], [50.25, 0], [51, 0]];

    // ── where whoever carries it is ────────────────────────────────────────────────────────
    // the middle of the crew after n steps (hauls 1, 4, 5): [x, z, yaw]
    function trail(id, n) {
        if (id === 1) return n <= 7 ? [-3.6 + STRIDE * n, LANE - 0.46 * ease((n - 1) / 6), RIGHT + RIGHT * ease(n - 6.6)] : [mix(0.32, 0, (n - 7) / 4), mix(2.24, 0, (n - 7) / 4), RIGHT + RIGHT * ease(n - 6.6)];
        if (id === 4) { const w = (n - 6) / 4; return n <= 6 ? [-0.535 * n, 0.9 + 1.1 * ease(n / 6.5), -RIGHT] : [-3.21 - 2.14 * w + 1.1 * w * w, mix(1.96, 3, w), -RIGHT]; }
        return [-5.1 + STRIDE * n, LANE - 1.4 * ease(n / 8), RIGHT];
    }
    // haul 3: the way the line runs, by metres: along the lane, round to the left behind the
    // picture and back towards her
    const BEND = 3.3, TURN = 2.2;
    function track(s) {
        const x = -3 + s, w = x - BEND, half = Math.PI * TURN; if (w <= 0) return [x, LANE, RIGHT];
        if (w < half) { const a = w / TURN; return [BEND + TURN * Math.sin(a), LANE - TURN + TURN * Math.cos(a), RIGHT + a]; }
        return [BEND - (w - half), LANE - 2 * TURN, 3 * RIGHT];
    }
    // one of the crew: off = [ahead of the load or behind it, towards the lens or away from it].
    // Haul 3: [metres behind the first, to the lens]; haul 2: [pier 0 .. 8, from the arcade's face]
    function body(id, bar, off = [0, 0], lane) {
        if (id === 2) return [Plaza.X0 + Plaza.BAY * off[0] + dragged(bar, lane), face(bar, lane) + off[1], (lane ?? bar >= 45) ? RIGHT : 0];
        if (id === 3) { const [x, z, a] = track(ran(bar) - off[0]); return [x - Math.cos(a) * off[1], z + Math.sin(a) * off[1], a]; }
        const [x, z, a] = trail(id, walked(id, bar)); return [x + off[0], z + off[1], a];
    }
    const face = (bar, lane = bar >= 45) => (lane ? LANE - path(ACROSS, bar) : Plaza.Z + 2.3 * Math.max(0, bar - 44) ** 2);

    // ── the load ───────────────────────────────────────────────────────────────────────────
    const RISE = { 1: [[26, 0.1], [26.5, 0.1], [26.66, 0.46], [26.8, 0.4], [28, 0.4], [28.16, 0.86], [28.3, 0.8], [29, 0.8], [29.16, 1.38], [29.3, 1.32], [30, 1.32], [30.1, 1.36], [30.45, 1.8], [30.6, 1.84], [31, 1.8]], 4: [[88, -1.5], [88.2, -0.8], [88.25, -0.84], [88.45, -0.02], [88.5, -0.06], [88.7, 0.7], [88.75, 0.66], [88.95, 1.45], [89, 1.45]] };
    // where the load is: the middle of its underside, metres
    function at(id, bar) {
        if (id === 1) {
            const s = trail(1, 0); if (bar < 26) { const u = ease((bar - 25.05) / 0.85), T = Plaza.TIP; return [mix(T[0], s[0], u), mix(T[1], 0.1, u) - 0.5 * Math.sin(Math.PI * u) + 0.12 * Math.sin(Math.PI * clamp((bar - 25.9) / 0.1)), mix(T[2], s[1], u)]; }
            const [x, z] = trail(1, walked(1, bar)); if (bar >= 31) return [0, mix(1.8, 0.29, clamp((bar - 31) / 0.2) ** 2) - 0.045 * hit(1, bar) * clamp((31.2 - bar) / 0.2), 0]; return [x, path(RISE[1], bar) - 0.045 * hit(1, bar), z];
        }
        if (id === 2) return [dragged(bar), path(HOP, bar), face(bar)];
        if (id === 3) return [horizon(bar), 0, 0];
        if (id === 4) {
            if (bar < 89) return [0, bar < 88 ? -1.5 : path(RISE[4], bar), 0.9 * ease((bar - 88) / 1)];
            const [x, z] = trail(4, walked(4, bar)), u = clamp((bar - 93.55) / 0.45), y = 1.45 - 0.1 * sag(bar); return [mix(x, Plaza.BENCH[0], ease(u)), mix(y, 0.42, u * u) + 0.22 * Math.sin(Math.PI * u), mix(z, 3.15, ease(u))];
        }
        const [x, z] = trail(5, walked(5, bar)), b = bar * 4; return [x + 0.42, 1.0 - 0.03 * hit(5, bar) + 0.05 * Math.max(0, Math.sin((b - 0.35) * 2 * Math.PI)) ** 2, z];
    }
    // haul 4: how far everybody is bent, 0..1: down on beat 1 with the heave, up again by beat 3
    const sag = (bar) => { const u = ((bar % 1) + 1) % 1; return u < 0.12 ? ease(u / 0.12) : 1 - ease((u - 0.3) / 0.4); };
    // how far the hill has been dragged by the bar: one tug a beat. A frame after the shoulders it
    // comes, two thirds of the way in four frames, and all but stops until the next one. Up to 63 the
    // town goes in one piece; in the frieze a thing at depth z moves so that on its screen it keeps up
    // with the runners, as if they were painted on the same strip
    function horizon(bar, z = -15) {
        const come = (v) => 1 - (1 - clamp(v)) ** 2.7, b = bar - 1 / 43; if (bar < 63) return [[62, 3.1], [62.25, 1.1], [62.5, 1.3], [62.75, 1.5]].reduce((s, [t, d]) => s + d * come((b - t) * 4), 0);
        const v = Math.max(0, (b - 63) * 4), n = Math.floor(v); return (1.9 + (SPEED / 4) * (n - 0.45 + come(v - n))) * ((SOUTH - z) / (SOUTH - LANE));
    }

    // haul 3, bars 66 to 66.75: the hill swung round behind the runners, until rig C sees it edge
    // on, one upright line over their heads. What Props.hill(F, …) takes; it stays edge on after
    function strip(bar) {
        const u = clamp((bar - 66) / 0.5), e = 1 - (1 - u) ** 2, E = turn(3, bar).eye, p = [mix(horizon(66, -17), 7.2, e), 1.3 * ease(u), mix(-17, 0.9, e)];
        return { p, yaw: Math.atan2(E[2] - p[2], p[0] - E[0]) * ease(u), flat: 1, k: mix(1, 0.2, e), edge: 3 * ease((u - 0.8) / 0.2) };
    }

    // ── feet that never slide ──────────────────────────────────────────────────────────────
    // Puts a person of the crew in their place and their shoes on the paving where each of their
    // steps landed. The next foot is in the air exactly while the body moves
    function walk(P, id, bar, { off = [0, 0], k = 0, lift = null, bend = 1 } = {}) {
        const h = of(id), f = h.feet, N = f.length, S = Folk.SPEC[P.who], wide = S.stanceX ?? S.hipX + 0.05, up = lift ?? { 1: 0.07, 2: 0.16, 3: 0.16, 4: 0.05, 5: 0.08 }[id];
        const on = id === 2 ? bar >= 45 : undefined, B = body(id, bar, off, on), T = (n) => (n <= 0 ? f[0].t - 1 : n > N ? f[N - 1].t + 0.25 : f[n - 1].t), G = (n) => (n > N ? 0.2 : f[Math.max(1, n) - 1].g);
        // the place of the shoe that lands with step n: under the middle of its time on the ground
        const plant = (n) => { if (n <= 0) { const a = body(id, T(1) - G(1), off, on), b = body(id, T(1), off, on); return a.map((v, i) => mix(v, b[i], n ? -0.16 : 0.24)); } if (n >= N) return body(id, T(N), off, on); const a = body(id, T(n), off, on), b = body(id, T(n + 2) - G(n + 2), off, on); return a.map((v, i) => (v + b[i]) / 2); };
        const c = Math.cos(B[2]), s = Math.sin(B[2]), feet = {};
        for (const [key, side, par] of [['R', -1, 1], ['L', 1, 0]]) {
            let n = (par + k) % 2 === 0 ? 0 : -1; while (n + 2 <= N + 1 && bar >= T(n + 2)) n += 2;
            const put = (q) => [q[0] + side * wide * Math.cos(q[2]), q[1] - side * wide * Math.sin(q[2]), q[2]], A = put(plant(n)), m = n + 2, C = m <= N + 1 ? put(plant(m)) : A;
            const u = m <= N + 1 ? clamp((bar - (T(m) - G(m))) / G(m)) : 0, e = ease(u), X = A.map((v, i) => mix(v, C[i], e)), x = X[0] - B[0], z = X[1] - B[1], len = Math.hypot(C[0] - A[0], C[1] - A[1]);
            feet[key] = { p: [c * x - s * z, up * Math.sin(Math.PI * u) * clamp(len / 0.4, 0.3, 1), s * x + c * z], yaw: X[2] - B[2] + side * 0.12, pitch: u > 0 && u < 1 ? mix(0.45, -0.3, e) * Math.sin(Math.PI * Math.min(1, u * 1.15)) : 0 };
        }
        P.p = [B[0], 0, B[1]]; P.yaw = B[2]; P.feet = feet;
        if (id === 2 && bar >= 50.2) for (const [key, side] of [['R', -1], ['L', 1]]) feet[key] = { p: [side * wide, 0, 0], yaw: side * 0.2, pitch: 0 };
        else if (id === 2) { const a = off5(bar, off[0]); if (a > 0) { const w = bar > 48.7 ? 1 : clamp(a / 0.16), ph = bar * 4 * Math.PI + k * 1.3; P.p[1] = a; for (const [key, side] of [['R', 0], ['L', Math.PI]]) { const o = feet[key], g = { p: [(key === 'R' ? -1 : 1) * wide * 0.8, 0.07 + 0.09 * Math.sin(ph + side), 0.05 + 0.2 * Math.cos(ph + side)], pitch: 0.35 + 0.3 * Math.sin(ph + side) }; o.p = o.p.map((v, i) => mix(i === 1 ? v - a : v, g.p[i], w)); o.pitch = mix(o.pitch, g.pitch, w); } } }
        if (bend) { const q = walked(id, bar) * Math.PI + k * Math.PI; P.tilt = [P.tilt[0], P.tilt[1] + 0.06 * bend * Math.sin(q), P.tilt[2] + 0.04 * bend * Math.sin(q)]; }
        return P;
    }
    // haul 2: how high the pier has lifted whoever hangs from it: those on the right go first
    const GRIP = 1.36, REACH = 1.66, off5 = (bar, pier) => (bar < 45 ? 0 : Math.max(0, path(HOP, bar - 0.09 * (7 - pier)) + GRIP - REACH));

    // ── rig B, the frieze ──────────────────────────────────────────────────────────────────
    // One tripod for the five: 46 m south of the lane, 5 m up, a lens of 0.14. The paving line of
    // the lane is always at the same height of the picture. Haul 4 looks through the same lens
    // from the same tripod, and only comes closer: its top edge is under the raised wrists
    const FRIEZE = { h: 3.4, z: SOUTH, bottom: -0.74, top: 5.6, bottom4: -0.8, top4: 1.24, aspect: 4 / 3, width: 8.45, paving: 954, metre: 170 };
    function flat(x, z, bottom, top, zoom = 1) {
        const D = SOUTH - z, c = (top + bottom) / 2, r = ((top - bottom) / 2) * zoom, a = Math.atan((c + r - FRIEZE.h) / D), b = Math.atan((c - r - FRIEZE.h) / D), m = (a + b) / 2, pitch = -m;
        return { eye: [x, FRIEZE.h, SOUTH], at: [x, FRIEZE.h + D * Math.tan(m), z], fov: a - b, near: (SOUTH - 11.3) * Math.cos(pitch) + FRIEZE.h * Math.sin(pitch) + 0.1 };
    }
    // a place that follows the load without its jerks: its mean over the length of a step
    const steady = (id, bar, w, c = 0) => { let s = 0; for (let i = 0; i < 24; i++) s += at(id, Math.max(c, bar + ((i + 0.5) / 24 - 0.5) * w))[0]; return s / 24; };
    const HOLD = { tris: 0, fountain: -1.2 };
    const IN4 = 91.55, flat4 = (bar, x = null, zoom = 1) => flat(x ?? steady(4, bar, 0.5, 89), trail(4, Math.min(walked(4, bar), 6))[1], FRIEZE.bottom4, FRIEZE.top4, zoom);
    function frieze(id, bar, { x = null, zoom = 1 } = {}) {
        if (id === 4) return bar >= IN4 && x === null && zoom === 1 ? turn(4, bar) : flat4(bar, x, zoom);
        return flat(x ?? (id === 1 ? mix(-3.04 + 0.1, 0.32 - 0.1, (bar - 27) / 3) : id === 5 ? mix(-4.95, -0.65, (bar - 121) / 2) : HOLD[of(id).hold]), LANE, FRIEZE.bottom, FRIEZE.top, zoom);
    }

    // ── rigs A, C and D ────────────────────────────────────────────────────────────────────
    const key = (K, u) => ({ eye: path(K.map((k) => [k[0], k[1]]), u), at: path(K.map((k) => [k[0], k[2]]), u) });
    const eased = (K, u) => key(K, ease(u));
    function lift(id, bar) {
        const h = of(id), k = 0.02 * h.weight * hit(id, bar);
        if (id === 1) { // from the paving: the ball comes down past the clock, then along the poles
            const c = key([[25, [-0.7, 0.16, 4.5], [-5.4, 7.2, -6.5]], [25.35, [-0.7, 0.16, 4.45], [-5.0, 5.2, -4.2]], [25.75, [-0.1, 0.16, 3.6], [-3.8, 1.5, 1.6]], [26, [0.3, 0.17, 3.0], [-3.5, 0.95, 2.62]], [27, [0.36, 0.17, 2.95], [-3.4, 1.0, 2.62]]], bar);
            c.eye[1] -= k; return { ...c, fov: 0.84 };
        }
        if (id === 2) return { ...key([[43, [-8.35, 0.17, -6.3], [-3.4, 1.0, -8.15]], [44, [-8.3, 0.17, -6.3], [-3.4, 1.05, -8.1]], [45, [-8.1, 0.17, -5.4], [-3.2, 1.0, -7.2]]], bar), fov: 0.84 };
        if (id === 3) return bar < 62 ? { ...key([[61, [-1.3, 0.2, 4.0], [-4.6, 0.75, 2.5]], [62, [-1.25, 0.2, 3.95], [-4.6, 0.75, 2.5]]], bar), fov: 0.84 } : { ...key([[62, [-1.2, 1.9, 10.4], [-1.2, 2.9, -8]], [63, [-1.2, 1.9, 10.3], [-1.2, 2.9, -8]]], bar), fov: 0.9 };
        // haul 4: a metre wide, on the stone, sliding along the rim of the well, one pair of heels a beat
        const w = Plaza.WELL, a = path([[87, -37], [87.25, -33], [87.5, -10], [87.75, 15], [88, 34], [88.4, 34], [89, 24]], bar) * Math.PI / 180, r = w.r + path([[87, 1.2], [88, 1.2], [88.5, 1.45], [89, 1.5]], bar), q = [w.x + Math.sin(a) * w.r, w.z + Math.cos(a) * w.r];
        return { eye: [w.x + Math.sin(a) * r, 0.13 - k, w.z + Math.cos(a) * r], at: [q[0], -0.03 - k, q[1]], fov: 0.62 };
    }
    function turn(id, bar) {
        const u = Math.max(0, bar - of(id).turn[0]), L = at(id, bar);
        if (id === 1) return { ...key([[0, V.add([L[0], 0, L[2]], [2.25, 2.0, 0.2]), [0.12, 1.55, 0.72]], [0.35, V.add([L[0], 0, L[2]], [2.3, 1.84, 0.2]), [0.06, 1.55, 0.5]], [0.6, V.add([L[0], 0, L[2]], [2.4, 1.7, 0.24]), [0, 1.6, 0.25]], [1, V.add([L[0], 0, L[2]], [2.5, 1.66, 0.2]), [0.02, 1.66, 0.02]]], u), fov: 0.84 };
        if (id === 2) return { ...key([[0, [Plaza.X0 + 1.15 + L[0] + 0.7, 1.35, L[2] + 4.1], [-0.4, 1.85, 0]], [0.75, [Plaza.X0 + 1.15 + L[0] + 0.3, 1.3, L[2] + 3.6], [0, 1.75, 0]], [1, [Plaza.X0 + 1.15 + L[0] + 0.2, 1.3, L[2] + 3.4], [0, 1.6, 0]]], u), fov: 0.94 };
        if (id === 3) return { ...key([[0, [-2.6, 1.35, 1.7], [3.2, 1.9, 0.2]], [1, [-2.5, 1.3, 1.6], [3.2, 1.9, 0.1]]], u), fov: 0.84 };
        // haul 4: no cut. The long lens comes in along itself until it is a plain one, and only
        // then goes round to the front, a slow quarter turn
        const B = flat4(bar), n = trail(4, walked(4, bar)), w = SOLO(bar), a = ease((u - 0.02) / 0.98) * RIGHT * 0.88, r = Math.exp(mix(Math.log(SOUTH - n[1]), Math.log(5), w)), H = mix(FRIEZE.top4 - FRIEZE.bottom4, 4.3, ease(u)), e = ease(u);
        const x = B.at[0], z = n[1], eye = [x - Math.sin(a) * r, mix(FRIEZE.h, 1.15, w), z + Math.cos(a) * r];
        return { eye, at: [x, mix(B.at[1], 2.02, e), z], fov: mix(B.fov, 2 * Math.atan(H / 2 / r), ease(w * 8)), near: eye[2] > 11 ? (eye[2] - 11.3) / Math.cos(a) + 0.35 : undefined };
    }
    // the lens starts coming in during the dead stop before the cut, where it cannot be noticed
    const SOLO = (bar) => ease((bar - IN4) / 0.92);
    function set(id, bar) {
        const u = clamp((bar - of(id).set[0]) / (of(id).set[1] - of(id).set[0])), K = [[0, FRONT.eye, FRONT.at], [0.5, [0.95, 1.12, 4.25], [0.02, 1.64, 0]], [0.8, [1.24, 0.74, 4.5], [0.2, 1.76, 0]], [1, LOW.eye, LOW.at]];
        if (id === 3) return { ...key(K, 1 - ease(u / 0.9)), fov: 0.84 };
        if (id === 4) { const c = key([[0, [-0.35, 1.5, 5.35], [0.05, 2.62, 0]], [0.4, [0.1, 1.25, 4.9], [0.1, 2.15, 0]], [0.62, [0.7, 0.95, 4.4], [0.12, 1.5, 0]], [1, [1.25, 0.8, 4.4], [0.2, 1.5, 0]]], u), M = frame([Plaza.BENCH[0], 0, 3.15], [0, RIGHT, 0]); return { eye: mp(M, c.eye), at: mp(M, c.at), fov: 0.84 }; }
        if (id === 5) return { ...key([[0, [0.16, 1.34, 2.9], [-0.1, 1.1, 1.0]], [1, [0.12, 1.32, 2.75], [-0.04, 1.12, 0.9]]], u), fov: 0.62 };
        return { ...key(K, u), fov: 0.84 };
    }
    function cam(id, bar, o = {}) {
        const r = o.rig ?? rig(id, bar).rig; if (!of(id)[RIGS.find(([k]) => k === r)?.[1]]) throw new Error(`Haul.cam: haul ${id} has no rig ${r}`);
        const c = { A: () => lift(id, bar), B: () => frieze(id, bar, o), C: () => turn(id, bar), D: () => set(id, bar) }[r]();
        return { roll: 0, ...c };
    }
    function style(id, bar) {
        const r = rig(id, bar), w = id === 4 && 'BC'.includes(r.rig) ? 1 - SOLO(bar) : r.rig === 'B' ? 1 : 0, k = Look.at(bar).keyDir;
        if (w <= 0) return {};
        return { hazeFrom: mix(14, 64, w), keyDir: [k[0] * mix(1, 1.25, w), k[1] * mix(1, 0.74, w), k[2] * mix(1, 0.94, w)] };
    }

    const x = (id, bar) => at(id, bar)[0], y = (id, bar) => at(id, bar)[1];
    // the picture. screen: where a point falls, in pixels of 1440 × 1080, and how far it is
    function screen(c, p) { const f = V.norm(V.sub(c.at, c.eye)), r = V.norm(V.cross(f, [0, 1, 0])), u = V.cross(r, f), d = V.sub(p, c.eye), z = V.dot(d, f), k = 540 / Math.tan(c.fov / 2) / z; return [720 + V.dot(d, r) * k, 540 - V.dot(d, u) * k, z]; }
    // the x of the left and right edges of the frieze, for a thing at depth z
    function edges(id, bar, z = LANE) { const c = cam(id, bar, { rig: 'B' }), w = Math.tan(c.fov / 2) * FRIEZE.aspect * (SOUTH - z); return [c.eye[0] - w, c.eye[0] + w]; }
    // everything of one moment at once
    function load(id, bar) { const r = rig(id, bar), p = at(id, bar), n = walked(id, bar); return { ...r, p, x: p[0], y: p[1], z: p[2], steps: n, hit: hit(id, bar), sag: id === 4 ? sag(bar) : 0, N: of(id).N }; }

    return { x, y, load, screen, edges, PLAN, of, rig, RIGS: RIGSOF, cam, style, shots, FRIEZE, FRONT, LOW, STRIDE, walked, hit, ran, dragged, face, body, track, trail, at, sag, horizon, strip, walk, flat, frieze };
})();
