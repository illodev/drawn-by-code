// People and loads: how a thing is carried, and what its weight does to whoever is under it.
// Weight is triangle count everywhere in this film: every helper takes N (triangles), never kilos.
//
// HOW TO USE IT. A helper returns a pose P (Folk's, in the world) or a crew { folk: [P…], load }.
//     Plaza.draw(F); F.cam = …;                         // the camera first: the slabs need it
//     const C = Gang.crew('ball', { beat });            // the whole haul on the lane, or by hand:
//     for (const P of C.folk) { Gang.sink(F, P); Gang.show(F, P); }
//     C.draw(F.people); C.sling(F.lines);               // poles and ropes; the ball's middle is C.load
// Gang.show draws the person as the score has them (Film.folk) plus what comes with the pose (the
// loop of rope, the bend of a reed); { Q } to force levels. Metres, radians, beats (4 a bar; count
// them from the bar where the haul starts); yaw 0 looks along +z, π/2 to the right of the picture.
// Common fields: p [x, y, z] where they stand · or from + kind + beat, and they walk by themselves
// from there · yaw · beat · k 0, 1, 2… (who: other foot, other brow) · N and bearers (or h 0..1, how
// crushed: heft) · bare 1: no hands yet, only stumps · step: the result of Gang.step
//
// THE STEP   Gang.step(kind, beat) → { s: metres walked since beat 0, push: 0..1 effort, hit: 0..1
//     landing, squash, lift: metres a shoe rises, phase: walk cycles, k, u }. Shoes land ON the beat.
//     'ball' one step in 2 beats · 'arcade' 1 a beat · 'horizon' 2 a beat, a run · 'her' one heave a
//     bar: steps on beats 1 and 2, dead still on 3 and 4 · 'chip' 1 a beat · 'stroll' no effort.
//     Strides of 0.56 m (Gang.STRIDE): ten steps are the lane.
//     const x = -5.6 + Gang.step('ball', beat).s;
// Gang.crew(kind, { names, from, yaw, beat, … }) or Gang.crew(names, { kind, … }) → the crew of a haul,
//     in step and not clones. from: the lane's start [-5.6, 0, 2.7] ('her': [0, 0, 2.7], to the left).
//       'ball'    → see poles          'her' → see beneath
//       'arcade'  { air, gap 4.6 } → { folk, load: middle of the first one's pier, at its bottom edge }
//                 air: a number, or one per porter
//       'horizon' { to: [x, y, z] what they drag, gap 0.78, wide 0.36 } → { folk, rope: [a, b], grips,
//                 load }; then Gang.rope(F.lines, ...C.rope, { sag: 0.02, grips: C.grips })
//       'chip'    → { folk: [Quoin], load: the point between his palms }
// Gang.heft(N, bearers) → 0..1: 40 triangles a head float, 1 000 a head crush. Gang.hop(N, st, force)
//     → metres off the ground st beats after a hit.
//
// ON A ROPE   Gang.pull(name, { rope: [load, end], p, side ±1, back, brace, step, N }) one beside a
//     straight rope with both fists closed on it. p says only where along it; side: which side (+1
//     the rope is at their left). Without `back` they walk away from the load, with it they face it and
//     go backwards. Keep the rope between 0.5 and 0.65 m high, or it crosses Lug's and Plinth's eyes.
//       const P = Gang.pull('shim', { rope: [a, b], p: [1, 0, 1], side: -1, step: st, N: 2592 });
//       Gang.rope(F.lines, a, b, { sag: 0, grips: P.grips }); // the line is cut inside each fist
// Gang.loop(name, { from, yaw, kind, beat, to: [x, y, z] }) no hands: the rope round the waist, tied at
//     `to` behind; leaning, at a run. The loop is in P.ropes, drawn by show. Gang.noose(P, to) ties one
//     on any pose.
// Gang.heave(name, { rope, p, beat, per 2, bare, slip 0.16 }) the load does not move: heels in, one tug
//     every `per` beats, and they slide `slip` metres towards it at each. P.slip: metres so far.
// Gang.sit(name, { at, yaw, hang, press 0..1 }) sitting: hang true, on an edge (at: its front, on top),
//     legs down; hang false, on the ground, on the end of a rope. Gang.sitOn = on an edge.
// Gang.rope(wires, a, b, { sag, col, width, grips }) the line itself.
//
// POLES   Gang.poles(names, { p | from + kind, yaw, y, radius 0.95, w 0.45 }) → { folk, lines, load: middle
//     of the ball, rest(r): height of the middle of a ball of radius r, draw(soup), sling(wires) }.
//     names: near pole back, front, far pole back, front. y: height of the poles, any value from
//     Gang.POLE.touch (0.21, the ball on the paving) to .shoulder (1.45, over their heads); up to 1.12
//     they stand beside them, from 1.36 on under them: cross that gap within half a beat (the heave).
//       const C = Gang.poles(undefined, { p: [-5.6, 0, 2.7], y: mix(0.21, 1.45, ease(u)), beat });
// Gang.pole(soup, a, b, { sag, r 0.045 }) one wooden pole, bent by `sag` metres in the middle.
// Gang.poleAt([a, b, sag], u) → a point of its axis. Gang.shoulder(name, c, side, o) one porter at a bar.
// Gang.tote(name, { from, yaw, beat, slope }) one walking with a bare pole on the shoulder: P.pole = [a, b].
//
// UNDER A LOAD   Gang.under(name, { p, yaw, step, top, N, w, disc: [x, z, r] }) flat hands under something
//     whose underside is `top` metres high; without top it is just over their head: P.top, the point
//     it rests on (Lug and her orange). disc: hands never past the edge of a round table.
// Gang.aloft(name, { from, yaw, beat, air 0..1, k, thick 0.81 }) the arcade as it gets lighter: a walk under
//     the pier, palms up · from 0.1 palms on its two faces · the arms, the knees, the toes, and one after
//     another the shoes leave the paving (Lug at 0.23, Plinth 0.31, Shim 0.61, Quoin 0.75). P.gap: metres
//     off the ground. Gang.edge(air) → height of its bottom edge, 1.5 .. 2.75; or give `top` yourself.
// Gang.beneath(names, { p | from, yaw, beat, top 1.45 }) → { folk, load: where her soles stand }. Thirteen
//     under her and Taper behind; the flat ones 5 cm apart, thin as lines from the side, bending on the
//     heave. at: { name: [across, along] } moves one. Tris.stand({ p: C.load, yaw: C.yaw }).
// Gang.finger(name, { from, yaw, beat, hand }) a stroll with a whole house on one fingertip: P.tip.
// Gang.palms(name, { from, yaw, beat }) two open palms with something tiny on them: P.palm.
//
// THE PAVING   Gang.slab(F, p, depth 0.025) the slab under p goes down that many metres. Gang.sink(F, P,
//     depth) does it under both shoes as they take weight, and lowers them with the stone: after
//     F.cam is set, before Gang.show.
const Gang = (() => {
    const { V, frame, mm, mp, basis } = EarlyCG, { clamp, mix } = Tris;
    const STRIDE = 0.56, ROPE = '#ffe2a0', WOOD = '#8a5a3c', UP = [0, 1, 0];
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, frac = (x) => x - Math.floor(x), hash = (i, k = 0) => frac(Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453);
    // 40 triangles a head float, 1 000 a head crush
    const heft = (N, bearers = 1) => clamp(Math.log(Math.max(1, N / bearers) / 40) / Math.log(25));

    // ── the step ───────────────────────────────────────────────────────────────────────────
    const pace = (beat, { per = 1, stride = STRIDE, push = 0.55 } = {}) => { const k = Math.floor(beat / per), u = beat / per - k; return stride * (k + ease((u - 1 + push) / push)); };
    // per: beats a step; push: the share of them the foot is in the air; lift: how high it goes
    const STEPS = { ball: { per: 2, push: 0.46, lift: 0.075 }, arcade: { per: 1, push: 0.72, lift: 0.13 }, horizon: { per: 0.5, push: 1, lift: 0.2 }, her: { per: 1, push: 0.8, lift: 0.07 }, chip: { per: 1, push: 0.62, lift: 0.075 }, stroll: { per: 1, push: 0.95, lift: 0.15 } };
    function step(kind, beat, stride = STRIDE) {
        const S = STEPS[kind]; if (!S) throw new Error('Gang.step: ball, arcade, horizon, her, chip or stroll, not ' + kind);
        let n = beat / S.per, stop = 0; // steps so far, with the dead stop of `her` taken out
        if (kind === 'her') { const bar = Math.floor(beat / 4), b = beat - bar * 4; n = bar * 2 + Math.min(2, b); stop = Math.max(0, b - 2); }
        const k = Math.floor(n + 1e-6), u = clamp(n - k), run = S.push >= 1, s = stride * (k + (run ? u - 0.055 * Math.sin(u * Math.PI * 2) : ease((u - 1 + S.push) / S.push)));
        const since = kind === 'her' && stop > 0 ? stop : u * S.per, len = run ? 0.4 : 0.75, hit = beat <= 0 && k <= 0 ? 0 : clamp(1 - since / len) ** 2 * ease(since / (run ? 0.09 : 0.14)) * 1.35, drive = run || stop > 0 ? 0 : clamp(1 - Math.abs(u - 1 + S.push * 0.75) * 3.2);
        // `her`: the heave is on beat 1, before any foot has moved
        const b1 = beat - Math.floor(beat / 4) * 4, push = kind === 'her' ? clamp(1 - b1 / 1.6) ** 1.5 * ease(b1 / 0.16) * 1.15 : Math.max(hit, drive);
        const down = kind === 'her' && !stop && beat - Math.floor(beat / 4) * 4 < 1 ? since + 2 : since; // beats since a shoe came down
        return { kind, s, k, u, since: down, rest: run ? 0 : ease(down / 0.22) * (1 - ease((u - 1 + S.push) / (S.push * 0.25))), push, hit, squash: 1 - 0.05 * hit - (kind === 'her' ? 0.04 * push : 0), lift: S.lift, phase: s / (stride * 2) };
    }

    // ── the skeleton of a load ─────────────────────────────────────────────────────────────
    // heading and left hand side of a yaw; turning P's hips and chest: lean along the way he
    // walks (+ forward), then twist towards one side
    const dirs = (yaw) => ({ u: [Math.sin(yaw), 0, Math.cos(yaw)], l: [Math.cos(yaw), 0, -Math.sin(yaw)] });
    const lean = (a, twist, roll = 0) => { const M = mm(frame([0, 0, 0], [a, 0, roll]), frame([0, 0, 0], [0, twist, 0])); return [Math.asin(clamp(-M[6], -1, 1)), Math.atan2(M[2], M[10]), Math.atan2(M[4], M[5])]; };
    // radius of somebody's body y metres above the hips, as poor as it may get
    const radius = (S, y) => { const b = S.body; if (y <= b[0][1]) return b[0][0]; for (let i = 0; i + 1 < b.length; i++) if (y <= b[i + 1][1]) return mix(b[i][0], b[i + 1][0], (y - b[i][1]) / (b[i + 1][1] - b[i][1] || 1)); return 0; };
    const tall = (S) => S.body[S.body.length - 1][1];
    // half the width of a body, turned by `twist`, between heights y0 and y1
    const girth = (S, y0, y1, twist, q) => { const top = tall(S) - 0.03; y0 = Math.min(y0, top); y1 = Math.min(Math.max(y1, y0), top); let r = Math.max(radius(S, y0), radius(S, y1)); for (const [x, y] of S.body) if (y > y0 && y < y1) r = Math.max(r, x); r *= 1.05 / Math.sqrt(q); return Math.hypot(r * Math.cos(twist), r * S.deep * Math.sin(twist)); };
    // everything every bearer has in common: the step, the heft, the face. Fields: see the top
    function bearer(name, o) {
        const { yaw = 0, beat = 0, k = 0 } = o, S = Folk.SPEC[name], lag = o.lag ?? 0, st = o.step ?? (o.kind ? step(o.kind, beat - lag, o.stride) : null), s = st ? st.s : o.s ?? 0, h = o.h ?? (o.N === undefined ? 0.5 : heft(o.N, o.bearers ?? 4)), { u } = dirs(yaw);
        const P = Folk.stand(name, { p: o.from ? V.add(o.from, V.mul(u, s)) : [...(o.p ?? [0, 0, 0])], yaw }), strain = Math.sin(beat * Math.PI * 2 + k * 2.4) * 0.008 * h, hit = st ? st.hit : Math.max(0, 1 - frac(beat) * 2.6) * ease(frac(beat) / 0.12), j = (i) => hash(k + 7 * name.length, i) - 0.5;
        P.squash = (mix(1.08, 0.765, h) + strain) * (st ? 1 - (1 - st.squash) * mix(0.3, 1, h) : 1 - 0.05 * h * hit);
        P.brow = mix(0.05, 0.85, h) + 0.2 * j(1); P.browLift = mix(0.6, -0.15, h) + 0.2 * j(2); P.mouth = mix(0.5, -0.85, h); P.open = 0.55 * h * hit; P.lid = mix(1, 0.6, h) - 0.15 * h * hit; P.look = [0.3 * j(3), mix(0.25, -0.1, h)];
        if (o.walk !== false) Folk.walk(P, s + (k % 2) * (o.stride ?? STRIDE), { stride: o.stride ?? STRIDE, lift: o.lift ?? st?.lift ?? mix(0.17, 0.07, h), swing: 0 });
        // once it has landed a shoe lies down flat, and stays so while nobody moves
        if (st?.since !== undefined && o.walk !== false) for (const [f, a] of [[P.feet.R, 0], [P.feet.L, 0.5]]) { const c = frac(s / (2 * (o.stride ?? STRIDE)) + (k % 2) / 2 + a + 1e-9); if (c < 0.06) f.pitch *= 1 - ease(st.since / (st.kind === 'horizon' ? 0.12 : 0.22)); else if (c > 0.45 && c < 0.55) f.pitch *= 1 - 0.75 * st.rest; }
        roll(P); P.y = S.hip * mix(1.04, 0.83, h) - 0.03 * h * hit + (o.walk === false ? 0 : 0.012 * (1 - h)); P.sway = P.tilt; P.h = h; P.st = st; P.s = s; P.hit = hit;
        return P;
    }

    // a shoe turns about its toe or its heel, not about the ankle: no sole goes through the ground
    function roll(P) {
        const z = Folk.SPEC[P.who].shoeScale ?? 1;
        for (const f of [P.feet.R, P.feet.L]) { const a = f.pitch ?? 0, e = a > 0 ? 0.23 * z : -0.09 * z; f.p = [f.p[0], f.p[1] + e * Math.sin(a), f.p[2] + e * (1 - Math.cos(a))]; }
        return P;
    }
    // hips turned or pushed out of the way: the shoes go with them, by a fixed amount (no sliding)
    function follow(P, shift, tilt, u = 0.9) {
        const S = Folk.SPEC[P.who], M = frame([shift[0], P.y, shift[1]], tilt);
        for (const [k, d] of [['R', -1], ['L', 1]]) { const h = mp(M, [d * S.hipX, 0, 0]), f = P.feet[k]; f.p = [f.p[0] + (h[0] - d * S.hipX) * u, f.p[1], f.p[2] + h[2] * u]; }
        return P;
    }
    // no hand further than its arm goes: a shoulder slides round the solid towards what it holds,
    // and then the arm, a tube, gives a little. Last thing every pose here does
    // (up 0..1: a hand raised by somebody wide. The shoulder goes under the hand and the elbow
    // stays outside the brim)
    function settle(P, most = 1.15, long = 1.15) {
        const S = Folk.SPEC[P.who], M = Folk.rig(P).body, L = S.arm[0] + S.arm[1], max = L * 0.96;
        for (const [k, d] of [['R', -1], ['L', 1]]) {
            const h = P.hands[k], w = h.M ? [h.M[3], h.M[7], h.M[11]] : null; if (!w) continue;
            const far = (a) => V.len(V.sub(w, mp(M, [d * S.shoulder[0] * Math.cos(a), S.shoulder[1], (S.shoulder[2] ?? 0) + S.shoulder[0] * S.deep * Math.sin(a)]))), up = ease((h.up ?? 0) * 1.5); let c = 0;
            if (up < 1 && far(0) > max) {
                for (let i = 1; i <= 12; i++) if (far((most * i) / 12) < far(c)) c = (most * i) / 12;
                for (let e = most / 24; e > 1e-4; e /= 2) { if (c + e <= most && far(c + e) < far(c)) c += e; else if (c - e >= 0 && far(c - e) < far(c)) c -= e; }
                if (far(c) <= max) { let a = 0; for (let i = 0; i < 18; i++) { const m = (a + c) / 2; if (far(m) > max) a = m; else c = m; } }
            }
            if (up > 0) {
                const q = [0, 1, 2].map((i) => V.dot(V.sub(w, [M[3], M[7], M[11]]), [M[i], M[4 + i], M[8 + i]])), a = clamp(Math.atan2(q[2] / S.deep, Math.max(0.06, q[0] * d)), -1.05, 0.95);
                c = mix(c, a, up); h.pole = V.lerp(h.pole, [d * Math.cos(a) * 1.2, 0.05, Math.sin(a) * 1.2], up);
            }
            if (c || far(0) > max) { h.round = c; h.reach = Math.min(L * long, Math.max(L * 0.985, far(c) + 0.002)); }
        }
        return P;
    }

    // ── hands ──────────────────────────────────────────────────────────────────────────────
    // closed round a bar through q (r: its radius, 0 for a rope): F where the fingers cross it,
    // T the way the thumb lies along it (thumb = F × palm on the right hand, palm × F on the
    // left: skill hands). Without hands (`bare`) the stump is laid on the bar
    function hold(P, k, q, F, T, { r = 0, bare = 0, pole, curl, thumb = 0.95 } = {}) {
        const g = Folk.SPEC[P.who].handScale, f = V.norm(V.sub(F, V.mul(T, V.dot(F, T)))), n = k === 'R' ? V.cross(T, f) : V.cross(f, T), w = bare ? V.sub(q, V.mul(n, r)) : V.sub(q, V.add(V.mul(f, (r ? 0.14 : 0.125) * g), V.mul(n, r ? 0.047 * g + r : 0.066 * g)));
        P.hands[k] = { M: basis(V.cross(f, V.mul(n, -1)), f, V.mul(n, -1), w), curl: curl ?? (r ? 0.8 : 0.98), thumb, spread: 0.1, ...(pole ? { pole } : {}) }; (P.grips ??= []).push(q);
        return P;
    }
    // Lug and Plinth are wider than their arms are long: over their head one hand goes ahead and the
    // other behind (the one on the side of the eye, so that the face is seen), up round the brim
    const WIDE = { lug: 1, plinth: 1 }, ahead = (P, k, z, near) => (WIDE[P.who] ? (k === (near ?? (dirs(P.yaw).l[2] >= 0 ? 'L' : 'R')) ? -z : z) : 0);
    // laid flat: the middle of the palm at q, looking along n
    function lay(P, k, q, F, n, { bare = 0, pole, curl = 0.06, thumb = 0.1, spread = 0.25 } = {}) {
        const g = Folk.SPEC[P.who].handScale, f = V.norm(V.sub(F, V.mul(n, V.dot(F, n)))), w = bare ? q : V.sub(q, V.add(V.mul(f, 0.1 * g), V.mul(n, 0.049 * g)));
        P.hands[k] = { M: basis(V.cross(f, V.mul(n, -1)), f, V.mul(n, -1), w), curl, thumb, spread, ...(pole ? { pole } : {}) };
        return P;
    }
    // from one hand to another: the wrist in a straight line, the palm turning
    const turn = (A, B, u) => { const c = (M, i) => [M[i], M[4 + i], M[8 + i]], f = V.norm(V.lerp(c(A, 1), c(B, 1), u)), z0 = V.lerp(c(A, 2), c(B, 2), u), z = V.norm(V.sub(z0, V.mul(f, V.dot(z0, f)))); return basis(V.cross(f, z), f, z, V.lerp(c(A, 3), c(B, 3), u)); };
    const swap = (a, b, u) => (u <= 0 ? a : u >= 1 ? b : { ...a, M: turn(a.M, b.M, u), curl: mix(a.curl, b.curl, u), thumb: mix(a.thumb, b.thumb, u), spread: mix(a.spread, b.spread, u), up: mix(a.up ?? 0, b.up ?? 0, u), pole: a.pole && b.pole ? V.lerp(a.pole, b.pole, u) : a.pole ?? b.pole });
    const reach = (S) => (S.arm[0] + S.arm[1]) * 0.975;

    // ── flat hands under a load ────────────────────────────────────────────────────────────
    // `top` is the underside. A tall one folds until he fits, a short one stretches his knees
    function under(name, o) {
        const P = bearer(name, o), S = Folk.SPEC[name], top = o.top ?? P.p[1] + P.y + tall(S) * P.squash + 0.24 * S.handScale, w = o.w ?? Math.max(0.3, S.shoulder[0] * 0.8), z = o.split ?? (w < 0.4 ? 0.36 : 0), g = S.handScale, room = top - (o.p?.[1] ?? o.from?.[1] ?? 0) - 0.03;
        fit(P, S, room, room - 0.05 * g, Math.max(0, S.shoulder[0] / Math.sqrt(P.squash) - w));
        const R = frame(P.p, [0, P.yaw, 0]), { u, l } = dirs(P.yaw), splay = o.splay ?? 0.35;
        for (const [k, d] of [['R', -1], ['L', 1]]) { const q = mp(R, [d * w, 0, (o.ahead ?? 0.05) + ahead(P, k, z, o.near)]); if (o.disc) { const [cx, cz, r] = o.disc, v = Math.hypot(q[0] - cx, q[2] - cz); if (v > r - 0.12) { q[0] = cx + ((q[0] - cx) * (r - 0.12)) / v; q[2] = cz + ((q[2] - cz) * (r - 0.12)) / v; } } q[1] = top - 0.002; lay(P, k, q, V.add(u, V.mul(l, d * splay)), UP, { bare: o.bare, pole: [d * 1.2, -0.15, 0.1] }); if (WIDE[name] && z) P.hands[k].up = 1; }
        P.tilt = [P.sway[0] * 0.4 + 0.02, P.sway[1] * 0.5, P.sway[2] * 0.6]; P.top = V.add([P.p[0], top, P.p[2]], V.mul(u, o.ahead ?? 0.05));
        return settle(P);
    }
    // legs and squash so that the head stays below `head` and the wrists get to `wrist`, metres
    // above the shoes; out: how far aside of the shoulder the wrist is
    function fit(P, S, head, wrist, out = 0, knees = 0.62) {
        const H = tall(S), arm = Math.sqrt(Math.max(0, reach(S) ** 2 - out ** 2)), need = () => wrist - arm - S.shoulder[1] * P.squash;
        if (P.y < need()) P.y = Math.min(S.hip * 1.04, need()); // stretch the knees, then the body
        if (P.y < need()) P.squash = Math.min(1.12, (wrist - arm - P.y) / S.shoulder[1]);
        if (P.y + H * P.squash > head) P.y = Math.max(S.hip * knees, head - H * P.squash);
        if (P.y + H * P.squash > head) P.squash = Math.max(0.6, (head - P.y) / H);
        return P;
    }

    // ── on a rope ──────────────────────────────────────────────────────────────────────────
    // The rope goes straight from a (the load) to b and each one stands beside it, half turned to it,
    // leaning against the pull; `p` only says where along it, and on which side
    const TWIST = { shim: 0.75, quoin: 0.9, plinth: 0.85, lug: 0.95 }, SLANT = { lug: 0.5, plinth: 0.5, quoin: 0.8 }; // the wide ones lean with their hips, not with their hat
    function pull(name, o) {
        const [a, b] = o.rope, d = V.norm(V.sub(b, a)), flat = V.norm([d[0], 0, d[2]]), way = V.mul(flat, o.back ? -1 : 1), yaw = Math.atan2(way[0], way[2]);
        const h = o.h ?? heft(o.N ?? 400, o.bearers ?? 4), P = bearer(name, { ...o, yaw, h, walk: o.brace ? false : o.walk, s: (o.s ?? 0) * (o.back ? -1 : 1) }), S = Folk.SPEC[name], { u, l } = dirs(yaw);
        const run = V.dot(V.sub(P.p, a), flat) / V.dot(d, flat), c = V.add(a, V.mul(d, run)), side = o.side ?? (V.dot(V.sub(P.p, c), l) > 0.001 ? -1 : 1), tw = side * (o.twist ?? TWIST[name] ?? 0.85), y = c[1] - P.p[1];
        const hard = o.hard ?? 1, ln = mix(0.16, 0.5, h) * hard * (SLANT[name] ?? 1) * (o.back ? -1 : 1);
        P.y = Math.min(P.y, S.hip * (o.back ? 0.86 : 0.95)); const yb = (y - P.y) / P.squash, dist = girth(S, yb - 0.12, yb + 0.12, tw, P.squash) + 0.075;
        P.p = V.add([c[0], P.p[1], c[2]], V.mul(l, -side * dist)); P.shift = [0, o.back ? -0.1 : 0.05]; P.tilt = lean(ln, tw + P.sway[1] * 0.4, P.sway[2] * 0.5);
        if (o.brace) stance(P, S, o.back, h); follow(P, P.shift, lean(ln, tw));
        // the hand of the far shoulder goes ahead, under the rope; the near one behind, over it
        const fwd = Math.sign(V.dot(u, d)), n = V.mul(l, side), [K, J] = side > 0 ? ['R', 'L'] : ['L', 'R'], T = V.mul(d, fwd), e = K === 'R' ? -1 : 1, mid = Math.sin(ln) * (y - P.y) + (o.back ? (name === 'quoin' ? 0.2 : 0.32) : 0.12) + P.shift[1];
        const put = (z1, z2) => { P.grips = []; hold(P, K, V.add(c, V.mul(T, z1)), V.add(n, [0, 0.45, 0]), T, { bare: o.bare, pole: [e * 0.7, -1, -0.2] }); hold(P, J, V.add(c, V.mul(T, z2)), V.add(n, [0, -0.45, 0]), T, { bare: o.bare, pole: [-e * 0.6, -0.35, -1] }); };
        put(mid + 0.155, mid - 0.155);
        P.look = [-side * 0.75, 0.1];
        return settle(P);
    }
    // feet apart along the way: pushing off the toes, or heels in
    function stance(P, S, back, h, slide = 0) {
        const x = S.stanceX ?? S.hipX + 0.05, L = S.hip;
        P.feet = back ? { R: { p: [-x, 0, 0.62 * L], yaw: -0.15, pitch: -0.36 }, L: { p: [x, 0, 0.22 * L], yaw: 0.2, pitch: -0.2 } } : { R: { p: [-x, 0, -0.72 * L], yaw: -0.2, pitch: 0.42 }, L: { p: [x, 0, 0.36 * L], yaw: 0.15, pitch: 0 } };
        return roll(P);
    }
    // the waist somebody's rope goes round: metres above the hips
    const WAIST = { quoin: 0.3, plinth: 0.42, shim: 0.3, lug: 0.24, bap: 0.36, taper: 0.42, top: 0.24, bell: 0.4, pear: 0.42, bobbin: 0.42, egg: 0.36, jug: 0.3, skittle: 0.42, drum: 0.34 };
    // a loop of rope round the waist of P, on the skin of a body of level q, and its knot on the
    // side of the point `to`, from where the rope goes on to it
    function noose(P, to, { q = 1, y = WAIST[P.who] ?? 0.35 } = {}) {
        const S = Folk.SPEC[P.who], M = Folk.rig(P).body, seg = [4, 8, 14, 28][q], r = radius(S, y) * [1.3, 1.06, 1.01, 1][q] * 1.02 + 0.006, ring = Array.from({ length: seg }, (_, i) => { const a = ((i + 0.5) / seg) * Math.PI * 2; return mp(M, [Math.sin(a) * r, y, Math.cos(a) * r * S.deep]); });
        let i = 0; const D = (p) => V.len(V.sub(p, to)); ring.forEach((p, j) => { if (D(p) < D(ring[i])) i = j; }); const e = D(ring[(i + 1) % seg]) < D(ring[(i + seg - 1) % seg]) ? (i + 1) % seg : (i + seg - 1) % seg, knot = V.lerp(ring[i], ring[e], 0.5);
        (P.ropes ??= []).push([...ring, ring[0]], [ring[i], V.lerp(knot, to, 0.16), ring[e]], [V.lerp(knot, to, 0.16), to]);
        P.knot = knot; return P;
    }
    // no hands: the rope is round the waist and the whole body pulls it
    function loop(name, o) {
        const P = bearer(name, { lag: 0.05 * hash(o.k ?? 0, 1), ...o, h: o.h ?? 0.35 }), S = Folk.SPEC[name], h = P.h, q = Math.sin((P.s / STRIDE + (o.k ?? 0) % 2) * Math.PI), { u } = dirs(P.yaw), hard = o.hard ?? 1, ln = mix(0.24, 0.5, h) * hard * Math.max(0.7, SLANT[name] ?? 1);
        P.y = S.hip * mix(0.98, 0.86, h) + 0.03 * Math.abs(q) - 0.02; P.shift = [0, 0.06]; P.tilt = lean(ln + 0.03 * Math.abs(q), 0.16 * q, 0.05 * q);
        // the arms run: elbows bent, stumps going like pistons
        const M = frame([P.shift[0], P.y, P.shift[1]], P.tilt);
        for (const [k, d] of [['R', -1], ['L', 1]]) { const a = -q * d, sh = mp(M, [d * S.shoulder[0], S.shoulder[1] * P.squash, 0]), L = S.arm[0] + S.arm[1]; P.hands[k] = { p: [sh[0] + d * 0.07, sh[1] - L * (0.42 - 0.16 * Math.max(0, a)), sh[2] + 0.12 + L * 0.42 * a], r: [mix(1.9, 0.7, 0.5 + 0.5 * a), -d * 0.3, 0], curl: 0.9, thumb: 0.8, pole: [d * 0.35, -0.5, -1] }; }
        if (o.to) noose(P, o.to, { q: o.q ?? 1 });
        return P;
    }
    // a load that does not move: heels in, on 1 and on 3, and it is the porter who slides
    function heave(name, o) {
        const b = (o.beat ?? 0) - 0.05 * hash(o.k ?? 0, 1), per = o.per ?? 2, n = Math.floor(b / per), v = b / per - n, tug = ease(v / 0.12) * (1 - ease((v - 0.55) / 0.45)), slip = (o.slip ?? 0.16) * (n + ease((v - 0.1) / 0.45)), [a, c] = o.rope, d = V.norm(V.sub(a, c)), w = V.norm([d[0], 0, d[2]]);
        const at = V.add(o.p ?? c, V.mul(w, slip)), yaw = Math.atan2(w[0], w[2]), h = mix(0.5, 1, tug), st = { s: 0, hit: tug, squash: 1 - 0.05 * tug, lift: 0 }; let P;
        if (!o.bare) P = pull(name, { ...o, p: at, back: true, brace: true, h, hard: mix(0.7, 1.12, tug), step: st });
        else {
            // beside the rope, tied to it a little further on; the stumps press the loop down in front
            P = bearer(name, { ...o, p: at, from: null, yaw, h, walk: false, step: st }); const S = Folk.SPEC[name], { u, l } = dirs(yaw), m = V.dot(V.sub(at, c), w) / V.dot(d, w), q = V.add(c, V.mul(d, m)), side = o.side ?? (V.dot(V.sub(at, q), l) > 0.001 ? -1 : 1), y = WAIST[name] ?? 0.35;
            P.y = S.hip * mix(0.84, 0.72, tug); P.p = V.add([q[0], at[1], q[2]], V.mul(l, -side * (girth(S, y - 0.2, y + 0.3, 0, P.squash) + 0.1))); P.shift = [0, -0.14]; P.tilt = lean(-mix(0.24, 0.56, tug) * (SLANT[name] ?? 1), side * 0.2, 0.03 * Math.sin(b * 3 + (o.k ?? 0))); stance(P, S, true, h);
            const M = frame([0, P.y, -0.14], P.tilt); for (const [k, e] of [['R', -1], ['L', 1]]) P.hands[k] = { p: mp(M, [e * S.shoulder[0] * 0.75, y * P.squash + 0.02, radius(S, y) * S.deep / Math.sqrt(P.squash) * 0.72 + 0.1]), r: [1.5, 0, 0], curl: 0.8, thumb: 0.6, pole: [e * 1, -0.5, -0.4] };
            noose(P, V.add(q, V.mul(d, 0.85 / V.dot(d, w))), { q: o.q ?? 0 });
        }
        P.slip = slip; P.tug = tug; return P;
    }
    // sitting on something: `at` is the middle of its front edge, or the ground
    function sit(name, o) {
        const S = Folk.SPEC[name], { at = [0, 0, 0], yaw = 0, beat = 0, k = 0, hang = true, press = 0.4 } = o, P = Folk.stand(name, { p: [...at], yaw }), z = -S.hip * 0.5, bob = Math.sin(beat * Math.PI + k * 1.7), x = S.hipX + 0.05, leg = S.hip * 1.06;
        P.squash = mix(1, 0.9, press); P.y = 0.01; P.shift = [0, hang ? z : 0]; P.tilt = [hang ? 0.06 + 0.05 * press : -0.12, 0.04 * bob, 0.03 * bob]; P.brow = mix(0, 0.6, press); P.mouth = mix(0.35, -0.5, press); P.browLift = 0.3; P.look = [0.2 * bob, hang ? -0.5 : 0.1]; P.seat = hang ? 0 : 1;
        const f = (d) => { const w = Math.sin(beat * Math.PI + k * 1.7 + (d > 0 ? Math.PI * 0.8 : 0)); return hang ? { p: [d * x, -leg * 0.5 - 0.1, 0.05 + 0.07 * w], yaw: d * 0.2, pitch: 0.12 - 0.35 * w } : { p: [d * (x + 0.06), 0.06, leg * 0.94], yaw: d * 0.3, pitch: -0.95 }; };
        P.feet = { R: f(-1), L: f(1) }; const R = frame(P.p, [0, yaw, 0]), { u, l } = dirs(yaw), wide = Math.max(S.shoulder[0] * 1.06, radius(S, 0.1) + 0.13);
        for (const [n, d] of [['R', -1], ['L', 1]]) lay(P, n, mp(R, [d * wide, 0.003, (hang ? z : 0) + 0.1]), V.add(u, V.mul(l, d * 0.5)), [0, -1, 0], { bare: o.bare, pole: [d * 1, 0.1, -0.6] });
        return P;
    }
    const sitOn = (name, o) => sit(name, { ...o, hang: true });
    const rope = (w, a, b, { sag = 0.1, col = ROPE, width = 2.2, n = 12, grips = [] } = {}) => {
        // cut where it goes through a fist: from far away a line is drawn over what it is in
        const d = V.sub(b, a), L = V.len(d), cut = grips.map((q) => V.dot(V.sub(q, a), d) / (L * L)).filter((u) => u > 0 && u < 1).sort((x, y) => x - y), at = (u) => { const c = V.lerp(a, b, u); c[1] -= sag * 4 * u * (1 - u); return c; }, e = 0.1 / L;
        const run = (u0, u1) => { const m = Math.max(1, Math.round((u1 - u0) * n)); let q = at(u0); for (let i = 1; i <= m; i++) { const c = at(mix(u0, u1, i / m)); w.line(q, c, col, width); q = c; } };
        let u = 0; for (const c of cut) { if (c - e > u) run(u, c - e); u = Math.max(u, c + e); } if (u < 1) run(u, 1);
    };

    // ── poles ──────────────────────────────────────────────────────────────────────────────
    const poleAt = (L, u) => { const c = V.lerp(L[0], L[1], u); c[1] -= (L[2] ?? 0) * 4 * u * (1 - u); return c; };
    const pole = (s, a, b, { sag = 0, r = 0.045, cuts = sag ? 6 : 1, sides = 5, col = WOOD } = {}) => s.color(col).look({}).tube(Array.from({ length: cuts + 1 }, (_, i) => poleAt([a, b, sag], i / cuts)), r, sides, { phase: 0.25 });
    // one bearer at the bar c (a point of its axis), which runs along his way. Below his head he
    // stands beside it, half turned; when it goes over he goes under
    function shoulder(name, c, side, o) {
        const P = bearer(name, { ...o, p: [c[0], o.ground ?? 0, c[2]], from: null }), S = Folk.SPEC[name], { u, l } = dirs(P.yaw), r = o.r ?? 0.045, y = c[1] - P.p[1], g = S.handScale, n = V.mul(l, side), H = tall(S), q0 = P.squash;
        const e = ease((y - 1.12) / 0.24), sh = S.shoulder[0] / Math.sqrt(P.squash);
        // above: hands from both sides, over the pole when the head is against it, up to it when it is far
        const A = { ...P, hands: {}, grips: [] }, head = y - r - 0.075; fit(A, S, head, y - 0.09 * g, Math.max(0, sh - 0.14), 0.66);
        const near = clamp(1 - (head - (A.y + H * A.squash)) / 0.3), al = mix(1.25, 0.42, near);
        for (const [k, d] of [['R', -1], ['L', 1]]) { const F = V.add(V.mul(l, -d * Math.cos(al)), [0, Math.sin(al), 0]); hold(A, k, V.add(c, V.mul(u, WIDE[name] ? ahead(P, k, 0.47, o.near) : d * 0.135)), F, V.mul(u, -1), { r, bare: o.bare, pole: [d * 1.1, mix(-0.3, 0.55, near), mix(0.1, -0.5, near)] }); if (WIDE[name]) A.hands[k].up = 1; }
        // beside: both hands under it, thumbs apart, the back and the knees do the lifting
        const B = { ...P, hands: {}, grips: [] }, low = clamp(1 - y / 0.8), tw = side * mix(0.9, 1.25, low); B.y = Math.min(P.y, S.hip * mix(0.86, name === 'quoin' ? 0.44 : 0.6, low));
        const yb = (y - B.y) / B.squash, off = girth(S, Math.max(0, yb - 0.15), Math.max(0.05, yb + 0.12), tw, B.squash) + r + 0.06 + 0.14 * low + 0.17 * ease(1 - Math.abs(y - B.y - S.shoulder[1] * B.squash) / 0.4);
        for (const [k, d] of [['R', -1], ['L', 1]]) hold(B, k, V.add(c, V.mul(u, -d * side * 0.17)), V.add(n, [0, 0.12, 0]), V.mul(u, -d * side), { r, bare: o.bare, pole: [d * 0.9, -0.5, -0.5] });
        P.y = mix(B.y, A.y, e) - 0.34 * S.hip * Math.sin(Math.PI * e) * clamp(H - 0.7); P.squash = mix(B.squash, A.squash, e) * (1 - 0.1 * Math.sin(Math.PI * e)); P.hands = { R: swap(B.hands.R, A.hands.R, e), L: swap(B.hands.L, A.hands.L, e) }; P.grips = B.grips;
        const t0 = lean(0, tw), t1 = [0.03, 0, 0]; P.tilt = [mix(t0[0] + (0.1 + 0.5 * low) * (SLANT[name] ?? 1), t1[0] + P.sway[0] * 0.3, e), mix(t0[1], P.sway[1] * 0.5, e), mix(t0[2], P.sway[2] * 0.5, e)];
        follow(P, [0, 0], [t0[0] * (1 - e), t0[1] * (1 - e), 0]);
        // two quick side steps take him under it: the shoe on that side first
        if (e > 0 && e < 1) for (const [k, d] of [['R', -1], ['L', 1]]) { const v = clamp(d === side ? e * 2 : e * 2 - 1), f = P.feet[k]; f.p = [f.p[0] + side * off * 0.5 * (ease(v) - e), f.p[1] + 0.07 * Math.sin(Math.PI * v), f.p[2]]; }
        P.p = V.add([c[0], P.p[1], c[2]], V.mul(n, -off * (1 - e))); P.look = [mix(side * -0.2, 0, e), mix(-0.4, 0.2, e)];
        return settle(P);
    }
    // a pole and nothing on it: one porter walks with it over one shoulder, one hand on its front
    // half, the other arm swinging. P.pole = [a, b], its two ends
    const SHELF = { lug: [0.34, 0.75], plinth: [0.36, 0.82], quoin: [0.3, 1.22], shim: [0.24, 0.72] };
    function tote(name, o) {
        const P = bearer(name, { kind: 'stroll', h: 0.12, lift: 0.13, ...o }), S = Folk.SPEC[name], k = o.hand ?? (dirs(P.yaw).l[2] >= 0 ? 'R' : 'L'), d = k === 'R' ? -1 : 1, r = o.r ?? 0.045, len = o.len ?? 3.24, q = Math.sin((P.s / STRIDE + ((o.k ?? 0) % 2)) * Math.PI), free = k === 'R' ? 'L' : 'R', { l } = dirs(P.yaw);
        const [x, y] = SHELF[name] ?? [S.shoulder[0], S.shoulder[1] + 0.1]; P.tilt = [P.sway[0] * 0.5 + 0.02, P.sway[1] * 0.5, P.sway[2] * 0.5]; P.brow = 0.1; P.mouth = 0.1; P.look = [0, 0.1];
        const M = mm(frame(P.p, [0, P.yaw, 0]), frame([P.shift[0], P.y, P.shift[1]], P.tilt)), m = mp(M, [d * x, y * P.squash + r, -0.05]), a = o.slope ?? 0.1, { u } = dirs(P.yaw), dir = [u[0] * Math.cos(a), -Math.sin(a), u[2] * Math.cos(a)];
        P.pole = [V.add(m, V.mul(dir, -len * 0.56)), V.add(m, V.mul(dir, len * 0.44))];
        hold(P, k, V.add(m, V.mul(dir, o.grip ?? (name === 'shim' ? 0.42 : 0.62))), V.add(V.mul(l, -d * 0.35), UP), V.mul(dir, -1), { r, bare: o.bare, pole: [d * 1.1, -0.4, 0.3] }); P.hands[k].up = WIDE[name] ? 1 : 0;
        const L = (S.arm[0] + S.arm[1]) * 0.8, w = -0.3 * q * -d; P.hands[free] = { p: [-d * (S.shoulder[0] + 0.12), Math.max(P.y + S.shoulder[1] * P.squash - L, 0.42 * S.handScale + 0.07), 0.1 + w], r: [Math.PI + w, d * 1.2, 0], curl: 0.45, thumb: 0.5 };
        return settle(P);
    }
    // four porters, two poles and the thing slung between them. y: height of the poles at the
    // shoulders. Order of the names: near pole back, front; far pole back, front
    const POLE = { ground: 0.045, touch: 0.21, knee: 0.42, hip: 0.75, shoulder: 1.45 };
    function poles(names = ['plinth', 'lug', 'shim', 'quoin'], o = {}) {
        const { p = [0, 0, 0], yaw = Math.PI / 2, y = POLE.shoulder, w = 0.45, N = 2592, beat = 0, x = [1.12, 0.4], len = 1.62, radius: R = 0.95, r = 0.045 } = o, st = o.step ?? (o.kind ? step(o.kind, beat, o.stride) : null), c = o.from ? V.add(o.from, V.mul(dirs(yaw).u, st?.s ?? o.s ?? 0)) : p, { u, l } = dirs(yaw), h = o.h ?? heft(N, names.length), hit = st ? st.hit : 0;
        const sag = (o.sag ?? 0.13 * h) * (1 + 0.35 * hit) * ease((y - 0.05) / 0.16), near = V.dot(l, [0, 0, 1]) >= 0 ? 1 : -1, lines = [near, -near].map((d) => { const m = V.add(c, V.mul(l, d * w)), f = 4 * (0.5 + x[d === near ? 0 : 1] / (2 * len)) * (0.5 - x[d === near ? 0 : 1] / (2 * len)), Y = y + sag * f; return [[...V.sub(m, V.mul(u, len))], [...V.add(m, V.mul(u, len))], sag].map((q, i) => (i < 2 ? [q[0], c[1] + Y, q[2]] : q)); });
        const folk = names.map((n, i) => { const L = lines[i >> 1], d = i >> 1 ? -near : near, z = (i % 2 ? 1 : -1) * x[i >> 1]; return shoulder(n, poleAt(L, 0.5 + z / (2 * len)), -d, { ...o, from: null, yaw, h, beat, step: o.kind ? null : st, kind: o.kind, s: st?.s ?? o.s, k: i, r, ground: c[1] }); });
        const mid = poleAt(lines[0], 0.5)[1], rest = (rr) => mid + Math.sqrt(Math.max(0, (rr + r) ** 2 - w * w));
        return { folk, lines, w, y: mid, load: [c[0], rest(R), c[2]], rest, draw: (s) => { for (const L of lines) pole(s, L[0], L[1], { sag: L[2], r }); }, sling: (wires, rr = R, col = ROPE) => { const b = rest(rr); for (const z of [-0.34, 0.34]) { const pt = (a) => { const q = Math.sqrt(rr * rr - z * z) + 0.006; return V.add(V.add([c[0], b, c[2]], V.mul(u, z)), V.add(V.mul(l, Math.sin(a) * q), [0, -Math.cos(a) * q, 0])); }, m = Math.asin(w / Math.sqrt(rr * rr - z * z)); wires.path(Array.from({ length: 9 }, (_, i) => pt(mix(-m, m, i / 8))), col, 2.2); } } };
    }

    // ── the load that gets lighter ─────────────────────────────────────────────────────────
    // height of its bottom edge when it is `air` light, and the four of them under it, then on it
    const edge = (air) => mix(1.5, 2.75, clamp(air));
    function aloft(name, o) {
        const air = clamp(o.air ?? 0), top = o.top ?? edge(air), N = o.N ?? 768 * (96 / 768) ** air, P = bearer(name, { kind: 'arcade', ...o, N, lift: mix(0.12, 0.2, air) }), S = Folk.SPEC[name], g = S.handScale, half = (o.thick ?? 0.81) / 2, room = top - P.p[1];
        const grab = ease((air - 0.1) / 0.22), flatW = Math.min(half - 0.06, 0.2), w = mix(flatW, half + 0.002, grab), wy = room - 0.05 * g, sh = S.shoulder[0], y0 = P.y, k = o.k ?? 0;
        fit(P, S, mix(room - 0.03, 9, grab), wy, Math.max(0, sh / Math.sqrt(P.squash) - w));
        // arms, knees, toes, and then there is nothing left to stretch
        const lead = () => wy - Math.sqrt(Math.max(0.01, reach(S) ** 2 - Math.max(0, sh / Math.sqrt(P.squash) - w - 0.05) ** 2)) - sh2(), sh2 = () => S.shoulder[1] * P.squash; let hip = Math.max(P.y, lead()), gap = Math.max(0, hip - S.hip * 1.06);
        P.squash = mix(P.squash, 1.1, ease(gap / 0.3)); hip = Math.max(P.y, lead()); gap = Math.max(0, hip - S.hip * 1.06); P.y = hip - gap; P.p = V.add(P.p, [0, gap, 0]); P.gap = gap;
        const loose = ease(gap / 0.35), b = (o.beat ?? 0) + 0.21 * k, sw = Math.sin(b * Math.PI) * 0.1 * loose; // hanging, he swings from his hands
        P.tilt = [P.sway[0] * (1 - loose) + sw - 0.07 * loose, P.sway[1] * (1 - loose) + 0.12 * loose * Math.sin(b * Math.PI * 0.5 + k), P.sway[2]]; P.shift = [0, -0.45 * sw - 0.04 * loose];
        const { u, l } = dirs(P.yaw), at = [P.p[0], top, P.p[2]];
        for (const [kk, d] of [['R', -1], ['L', 1]]) {
            const A = {}, a = { who: name, hands: A }, z = V.mul(u, 0.05 + ahead(P, kk, 0.28, o.near)), pl = [d * 1.1, -0.2, 0.1];
            lay(a, kk, V.add(V.add(at, z), V.add(V.mul(l, d * flatW), [0, -0.002, 0])), V.add(u, V.mul(l, d * 0.2)), UP, { pole: pl }); const f = A[kk];
            // palms against the two faces of the pier, fingers up: a thing to hold on to
            lay(a, kk, V.add(V.add(at, V.mul(u, ahead(P, kk, 0.2, o.near) || d * 0.03)), V.add(V.mul(l, d * (half + 0.004)), [0, 0.05 * g, 0])), V.add(UP, V.mul(u, 0.12)), V.mul(l, -d), { pole: pl }); P.hands[kk] = swap(f, A[kk], grab); if (WIDE[name]) P.hands[kk].up = 1;
        }
        P.feet = Object.fromEntries(Object.entries(P.feet).map(([kk, f]) => [kk, { ...f, p: [f.p[0], f.p[1] + 0.05 * loose, f.p[2] * mix(1, 0.8, loose) - 0.3 * sw], pitch: mix(f.pitch, f.pitch * 0.6 + 0.4, loose) }]));
        P.brow = mix(P.brow, -0.1 + 0.9 * loose, grab); P.browLift = mix(P.browLift, 0.95, grab); P.lid = mix(P.lid, 1.05, grab); P.open = Math.max(P.open, 0.55 * loose); P.mouth = mix(P.mouth, -0.35, loose); P.look = [0.4 * Math.sin(b + k), mix(0.2, -0.85, loose)];
        return settle(P);
    }

    // ── fourteen of them under her ─────────────────────────────────────────────────────────
    // in the frame of the way they go: [across, along], metres from the middle of her boots
    const UNDER = { egg: [0.36, 0.22], bell: [-0.32, 0.165], drum: [0.1, 0.11], top: [-0.52, 0.055], jug: [0.52, 0], bobbin: [0.02, -0.055], bap: [0.26, -0.11], pear: [-0.68, -0.165], skittle: [0.7, -0.22], taper: [0, -0.45], lug: [1.1, 0.72], plinth: [-1.08, 0.76], quoin: [0.52, -0.86], shim: [-0.45, -0.78] };
    const FLAT = ['bap', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'taper'];
    function beneath(names = Object.keys(UNDER), o = {}) {
        const { yaw = -Math.PI / 2, beat = 0, top = 1.45, N = 10028 + 776, heads = 14 } = o, st = o.step ?? step(o.kind ?? 'her', beat), { u, l } = dirs(yaw), c = o.from ? V.add(o.from, V.mul(u, st.s)) : o.p ?? [0, 0, 0], h = o.h ?? heft(N, heads), sink = 0.05 * st.push, T = top - sink, face = o.face ?? (V.dot(l, [0, 0, 1]) >= 0 ? 1 : -1);
        const folk = names.map((n, i) => {
            const [x, z] = o.at?.[n] ?? UNDER[n], S = Folk.SPEC[n], flat = FLAT.includes(n), q = V.add(c, V.add(V.mul(l, x), V.mul(u, z))), P = bearer(n, { yaw: yaw + (flat ? face * (o.open ?? 0.01 + 0.012 * hash(i, 4)) : 0), p: q, step: st, beat, k: i, h, stride: STRIDE }), behind = n === 'taper';
            const bare = o.bare ?? n !== 'quoin'; P.tilt = [flat ? 0 : P.sway[0] * 0.4 + 0.03, 0, P.sway[2] * 0.5]; if (flat) P.p = [...q];
            // where each hand goes: under her boots, never past their edge
            const tg = [-1, 1].map((d) => { if (behind) return [d * 0.24, z, T + 0.95 + 0.06 * d]; const X = clamp(x + d * 0.24, -0.47, 0.47), Z = flat ? z : clamp(z + (z > 0 ? -0.6 : 0.62), -0.12, 0.29); return [X, Z, T]; }), corner = !flat && Math.abs(x) > 0.8;
            if (behind) { P.squash = 1 - 0.03 * st.push; P.y = S.hip * 0.98; } else { const out = Math[corner ? 'min' : 'max'](...tg.map(([X, Z], j) => Math.min(0.5, Math.hypot(x + (j ? 1 : -1) * S.shoulder[0] * (flat ? 0.55 : 1) / Math.sqrt(P.squash) - X, z - Z)))); fit(P, S, T - 0.03, T - 0.02, out, 0.62); }
            for (const [j, k, d] of [[0, 'R', -1], [1, 'L', 1]]) { const [X, Z, Y] = tg[j], w = V.add(c, V.add(V.add(V.mul(l, X), V.mul(u, Z)), [0, Y, 0])), pl = [d * 1, -0.1, 0.15]; if (corner && d * x > 0) { P.hands[k] = { p: [d * (radius(S, 0.16) / Math.sqrt(P.squash) + 0.05), P.y + 0.16 * P.squash, 0.02], r: [1.6, d * 0.5, 0], curl: 0.6, thumb: 0.5, pole: [d * 1, 0.1, -0.5] }; continue; } if (bare) { P.hands[k] = { M: basis(V.mul(l, 1), UP, V.mul(V.cross(UP, l), 1), V.sub(w, [0, 0.0, 0])), curl: 0, pole: pl }; } else lay(P, k, w, V.add(V.mul(u, z > 0 ? -1 : 1), V.mul(l, d * 0.2)), UP, { pole: pl }); }
            P.bow = flat ? -(0.03 + 0.09 * st.push) * (0.85 + 0.3 * hash(i, 5)) : 0; P.bowTop = Math.min(T - c[1], P.y + tall(S) * P.squash + 0.4); if (behind) P.bowTop = 2.9;
            P.brow = mix(0.5, 0.9, hash(i, 6)); P.look = [0.3 * (hash(i, 7) - 0.5), behind ? 0.6 : 0.5]; return settle(P, 1.15, flat ? 1.25 : 1.15);
        });
        return { folk, load: [c[0], T, c[2]], yaw, st };
    }
    // bends what has just been drawn, triangles a..b of a soup: a reed between the ground and the
    // load. k metres along the way its owner faces, feet and top stay where they are
    function bow(s, a, b, P, k = P.bow, top = P.bowTop ?? 1.6) {
        const { u } = dirs(P.yaw), d = s.d, ST = EarlyCG.ST;
        for (let v = a * 3; v < b * 3; v++) { const o = v * ST, y = clamp((d[o + 1] - P.p[1]) / top), e = k * Math.sin(Math.PI * y); d[o] += u[0] * e; d[o + 2] += u[2] * e; }
        return s;
    }

    // ── one alone ──────────────────────────────────────────────────────────────────────────
    // a whole house on one fingertip: P.tip is where it stands
    function finger(name, o) {
        const P = bearer(name, { kind: 'stroll', h: 0, ...o }), S = Folk.SPEC[name], q = o.q ?? 1, g = S.handScale, b = o.beat ?? 0, { u, l } = dirs(P.yaw), k = o.hand ?? 'R', d = k === 'R' ? -1 : 1, sw = Math.sin((P.s / STRIDE) * Math.PI);
        Folk.walk(P, P.s, { stride: STRIDE, lift: 0.15 }); roll(P); P.squash = 1.05; P.y = S.hip * 1.03 + 0.015 * Math.abs(sw); P.tilt = [-0.05, 0.08 * sw, -d * 0.05 + 0.04 * sw]; P.brow = -0.15; P.browLift = 0.8; P.mouth = 0.7; P.open = 0; P.lid = 0.62; P.look = [0.3, 0.1];
        const M = mm(frame(P.p, [0, P.yaw, 0]), frame([0, P.y, 0], P.tilt)), sh = mp(M, [d * S.shoulder[0], S.shoulder[1] * P.squash, 0]), L = S.arm[0] + S.arm[1], w = V.add(sh, V.add([0, L * 0.86 + 0.012 * Math.sin(b * Math.PI * 2), 0], V.add(V.mul(l, d * 0.12), V.mul(u, 0.1))));
        P.hands[k] = { M: basis(V.cross(UP, V.mul(u, -d * 0)), UP, V.mul(u, 0), w), curl: [0, 1, 1, 1], thumb: 0.9, spread: 0, pole: [d * 1, -0.5, 0.2] };
        const pal = V.mul(u, -1), z = V.mul(pal, -1); P.hands[k].M = basis(V.cross(UP, z), UP, z, w); // the palm looks back at him
        // the other hand on the hip: it weighs nothing
        const f = k === 'R' ? 'L' : 'R', y = 0.2; lay(P, f, mp(M, [-d * (radius(S, y) / Math.sqrt(P.squash) + 0.03), y * P.squash, 0.02]), V.add(V.mul(u, 0.75), [0, -0.5, 0]), V.mul(l, d), { curl: 0.25, thumb: 0.7, pole: [-d * 1, 0.1, -0.35] });
        P.tip = mp(mm(P.hands[k].M, [g, 0, 0, 0, 0, g, 0, 0, 0, 0, g, 0]), [(k === 'L' ? 1 : -1) * (q < 2 ? 0.075 : 0.078), q < 2 ? 0.392 : 0.372, q < 2 ? 0 : 0.006]);
        return P;
    }
    // two open palms held out in front, and something very small on them: P.palm is where it lies
    function palms(name, o) {
        const P = bearer(name, { kind: 'chip', ...o, h: o.h ?? 0.86 }), S = Folk.SPEC[name], { u, l } = dirs(P.yaw), y = o.y ?? P.y + S.shoulder[1] * P.squash - 0.36, z = o.z ?? 0.66, g = S.handScale, c = V.add([P.p[0], P.p[1] + y, P.p[2]], V.mul(u, z));
        P.tilt = [0.12 + 0.05 * (P.st?.push ?? 0), P.sway[1] * 0.5, P.sway[2] * 0.6];
        for (const [k, d] of [['R', -1], ['L', 1]]) lay(P, k, V.add(c, V.mul(l, d * 0.115 * g)), V.add(u, V.mul(l, -d * 0.35)), V.norm(V.add(UP, V.mul(l, -d * 0.18))), { curl: 0.16, thumb: 0.15, pole: [d * 1, -0.7, -0.2] });
        P.palm = V.add(c, [0, 0.01, 0]); P.look = [0, -0.55]; return settle(P);
    }

    // ── a whole crew ───────────────────────────────────────────────────────────────────────
    const LANE = [-5.6, 0, 2.7];
    function crew(kind, o = {}) {
        if (Array.isArray(kind)) return crew(o.kind ?? 'horizon', { ...o, names: kind });
        const yaw = o.yaw ?? (kind === 'her' ? -Math.PI / 2 : Math.PI / 2), from = o.from ?? (kind === 'her' ? [0, 0, LANE[2]] : LANE), beat = o.beat ?? 0;
        if (kind === 'ball') return poles(o.names, { ...o, kind, from, yaw });
        if (kind === 'her') return beneath(o.names, { ...o, kind, from, yaw });
        const st = step(kind, beat), { u, l } = dirs(yaw), names = o.names ?? { arcade: ['lug', 'plinth', 'shim', 'quoin'], horizon: ['quoin', 'shim', 'plinth', 'lug', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'bap', 'taper'], chip: ['quoin'] }[kind];
        const gap = o.gap ?? { arcade: 4.6, horizon: 0.78 }[kind] ?? 1, wide = o.wide ?? { horizon: 0.36 }[kind] ?? 0, at = (i) => V.add(from, V.add(V.mul(u, -i * gap), V.mul(l, i ? (i % 2 ? 1 : -1) * wide : 0)));
        if (kind === 'arcade') { const air = o.air ?? 0, A = (i) => (Array.isArray(air) ? air[i] : air); return { folk: names.map((n, i) => aloft(n, { ...o, kind, from: at(i), yaw, beat, k: i, air: A(i) })), load: V.add(V.add(from, V.mul(u, st.s)), [0, o.top ?? edge(A(0)), 0]), st }; }
        if (kind === 'chip') { const P = palms(names[0], { ...o, kind, from, yaw, beat }); return { folk: [P], load: P.palm, st }; }
        // the rope runs down the middle of the pack, from Quoin's fists to whatever they drag
        const y = o.height ?? 0.86, head = V.add(V.add(from, V.mul(u, st.s)), [0, y, 0]), tail = o.to ?? V.add(head, V.add(V.mul(u, -(names.length + 3) * gap), [0, 0.5, 0])), R = [tail, V.add(head, V.mul(u, 0.75))], on = (p) => { const k = V.dot(V.sub(p, tail), V.sub(R[1], tail)) / V.dot(V.sub(R[1], tail), V.sub(R[1], tail)); return V.lerp(tail, R[1], k); };
        const folk = names.map((n, i) => (i === 0 && !(o.bare > 0) ? pull(n, { kind, from: at(0), side: o.side ?? 1, beat, k: 0, N: 4000, bearers: 14, hard: 1.1, rope: R }) : loop(n, { kind, from: at(i), yaw, beat, k: i, q: o.q ?? 1, h: 0.3 + 0.25 * hash(i, 3), to: on(V.add(at(i), V.mul(u, st.s - 0.75))) })));
        return { folk, rope: R, grips: folk[0].grips ?? [], load: tail, st };
    }

    // ── the paving ─────────────────────────────────────────────────────────────────────────
    let SLABS = null;
    const slabs = () => SLABS ?? (SLABS = (() => { const g = Plaza.ground(), L = []; for (let i = 0; i + 1 < g.n; i += 2) { const a = g.corners(i), b = g.corners(i + 1); if (Math.abs(a[0][1]) > 1e-4) continue; const q = [a[0], a[1], a[2], b[2]], o = i * EarlyCG.ST * 3 + 6; L.push({ q, c: [g.d[o], g.d[o + 1], g.d[o + 2]], m: [0, 1, 2].map((k) => (q[0][k] + q[1][k] + q[2][k] + q[3][k]) / 4) }); } return L; })());
    const cross2 = (a, b, p) => (b[0] - a[0]) * (p[2] - a[2]) - (b[2] - a[2]) * (p[0] - a[0]);
    const clipTo = (poly, Q, sg) => { for (let i = 0; i < Q.length && poly.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], out = []; for (let j = 0; j < poly.length; j++) { const p = poly[j], n = poly[(j + 1) % poly.length], dp = sg * cross2(a, b, p), dn = sg * cross2(a, b, n); if (dp >= 0) out.push(p); if ((dp > 0 && dn < 0) || (dp < 0 && dn > 0)) out.push(V.lerp(p, n, dp / (dp - dn))); } poly = out; } return poly; };
    // The slab of the paving under p goes down `depth` metres (0.02 to 0.03). The ground is one
    // mesh and stays whole: the hole is drawn on top of it as the lens sees it, walls, floor and
    // the shadow of its edge, so F.cam must be set first
    function slab(F, p, depth = 0.025) {
        if (depth < 0.0015) return null; let s = null, best = 2;
        for (const x of slabs()) { const d = Math.hypot(x.m[0] - p[0], x.m[2] - p[2]); if (d < best) { const sg = Math.sign(cross2(x.q[0], x.q[1], x.m)); if (x.q.every((a, i) => sg * cross2(a, x.q[(i + 1) % 4], p) >= -1e-6)) { best = d; s = x; } } }
        if (!s) return null; const E = F.cam?.eye ?? [p[0], 6, p[2] + 6], L = Look.at(F.bar ?? 0), kd = V.norm(F.style?.keyDir ?? L.keyDir), shade = F.style?.shadow ?? L.shadow, t = E[1] / (E[1] + depth), Q = s.q, sg = Math.sign(cross2(Q[0], Q[1], s.m));
        const flat = (q) => [E[0] + (q[0] - E[0]) * t, 0, E[2] + (q[2] - E[2]) * t], out = EarlyCG.soup().look({ smooth: 1 });
        const put = (poly, y, n, c) => { poly = clipTo(poly, Q, sg).map((q) => [q[0], y, q[2]]); for (let i = 1; i + 1 < poly.length; i++) { const T = [poly[0], poly[i], poly[i + 1]]; if (V.cross(V.sub(T[1], T[0]), V.sub(T[2], T[0]))[1] < 0) T.reverse(); out.tri(...T, n, n, n, c); } };
        const y0 = 0.0012 + depth * 0.03;
        put(Q, y0, UP, s.c.map((v, i) => v * shade[i])); // the floor in the shadow of its own edge
        put(Q.map((q) => flat([q[0] - (kd[0] / kd[1]) * depth, 0, q[2] - (kd[2] / kd[1]) * depth])), y0 + 0.0006, UP, s.c.map((v) => v * 0.96));
        Q.forEach((a, i) => { const b = Q[(i + 1) % 4], w = V.norm([b[2] - a[2], 0, a[0] - b[0]]), n = V.dot(w, V.sub(s.m, a)) > 0 ? w : V.mul(w, -1); if (V.dot(n, V.sub(E, a)) > 0) put([a, b, flat(b), flat(a)], y0 + 0.0012, n, s.c.map((v) => v * 0.74)); });
        F.ground.push(out); return s;
    }
    // how much weight each shoe of P has on it, 0..1, and the slabs under them; the shoes go down
    // with the stone. Call it before drawing P
    function sink(F, P, depth = 0.026 * (P.h ?? 1)) {
        const M = frame(P.p, [0, P.yaw, 0]), z = Folk.SPEC[P.who].shoeScale ?? 1; if (P.seat !== undefined) { if (P.seat) slab(F, P.p, depth); return P; } // sitting: under the whole of him
        for (const k of ['R', 'L']) { const f = P.feet[k], a = f.pitch ?? 0, low = f.p[1] - (a > 0 ? 0.23 : -0.09) * z * Math.sin(a), q = mp(M, [f.p[0], 0, P.bow ? 0 : f.p[2] + 0.07 * z]), d = depth * clamp(1 - (low + P.p[1]) / 0.035) * clamp(1.25 - Math.max(0, a) * 1.6); if (d > 0.0015 && slab(F, q, d)) f.p = [f.p[0], f.p[1] - d, f.p[2]]; }
        return P;
    }
    // draws a pose of this file: the person as the score has them, and what comes with the pose
    function show(F, P, { Q = null, out = F.people, ...o } = {}) {
        const a = out.n, r = Film.folk(F, P.who, P, { Q, out, ...o }); if (P.bow) bow(out, a, out.n, P);
        for (const l of P.ropes ?? []) F.lines.path(l, ROPE, 2.2); return r;
    }
    const hop = (N, st, force = 1) => { if (st <= 0) return 0; const h = (1.3 * force) / (1 + N / 300), g = mix(9.8, 2.2, clamp(1 - N / 400)), v = Math.sqrt(2 * g * h), T = (2 * v) / g; return st < T ? v * st - 0.5 * g * st * st : 0; };
    return { heft, pace, step, STEPS, STRIDE, bearer, fit, hold, lay, under, pull, loop, noose, heave, sit, sitOn, rope, POLE, pole, poleAt, shoulder, tote, poles, edge, aloft, UNDER, FLAT, beneath, bow, finger, palms, crew, slab, sink, show, hop, WAIST };
})();
