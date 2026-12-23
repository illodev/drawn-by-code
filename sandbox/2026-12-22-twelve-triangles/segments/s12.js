// 12 · THE LOAD (bars 87 to 95). Haul 4, right to left, one heave a bar, on Haul's cameras.
//   87 LIFT the heels go over the edge · 89 CROSS something is being carried · 92 TURN the lines
//   open: it is her, on everybody's arms · 93 SET DOWN they put her down where they sit.
// From 87 to 92 she is not drawn at all: what is carried has a shadow and no name.
(() => {
    const { V, frame, mm, mp, md } = EarlyCG, { clamp, mix, seg, E, hash } = Film, PI = Math.PI, Q = PI / 2;
    const W = Plaza.WELL, C = [W.x, W.z], bump = E.bump, lin = (x, a, b) => clamp((x - a) / (b - a));
    const FOUR = ['quoin', 'shim', 'lug', 'plinth'], TEN = Gang.FLAT;
    const on = (a, r, y = 0, out = true) => { const m = Marks.on(a, r, C, out); return { p: [m.p[0], y, m.p[2]], yaw: m.yaw }; };

    // ── 87 · the heels go over the edge ────────────────────────────────────────────────────
    const ANGLE = { quoin: -37, shim: -12, lug: 14, plinth: 47 }, HEAVE = [88, 88.25, 88.5, 88.75];
    function lift(F) {
        const b = F.bar; Marks.town(F);
        FOUR.forEach((n, i) => {
            const gone = 87.25 + 0.25 * i, u = lin(b, gone - 0.16, gone - 0.02), v = lin(b, gone - 0.02, gone + 0.2); if (v >= 1) return;
            const m = Marks.at(87)[n], P = Marks.pose(87, n, F.beat), out = [Math.sin(m.yaw), 0, Math.cos(m.yaw)], back = 0.62 * E.io(v * 1.5), S = Folk.SPEC[n];
            P.p = V.add([...m.p], V.mul(out, -back)); P.p[1] = -2.6 * v * v; P.y -= 0.05 * bump(u);
            const f = P.feet.R, hover = E.io(u); P.feet.R = { ...f, p: [f.p[0], f.p[1] + 0.09 * Math.sin(PI * hover * 0.8), f.p[2] - 0.4 * hover + back * 0.6], pitch: 0.35 * bump(u) };
            if (n === 'quoin') P.hands.L = { ...P.hands.L, curl: 1, thumb: 0.9 }; // it is still in there
            if (v > 0) for (const h of ['R', 'L']) Moves.arm(P, h, { out: mix(0.15, 2.95, Math.min(1, v * 2.5)), fwd: 0.05, len: 1 }); // arms up, clear of the next pair of shoes
            Film.folk(F, n, P);
        });
        TEN.forEach((n, i) => {
            const t0 = 88.08 + 0.078 * i, v = lin(b, t0, t0 + 0.2); if (v <= 0 || v >= 1) return;
            const a = 30 + 17 * (((i * 0.618) % 1) - 0.5) * 2, m = on(a, W.r - 0.56 - 0.3 * hash(i, 2)), cam = F.cam.eye, look = Math.atan2(cam[0] - m.p[0], cam[2] - m.p[2]);
            const P = Folk.stand(n, { p: [m.p[0], 0.75 - 3.6 * v * v - 0.4 * v, m.p[2]], yaw: look + (i % 2 ? 1 : -1) * (Q - 0.07) });
            for (const h of ['R', 'L']) Moves.arm(P, h, { out: 2.95, fwd: 0.05, len: 1 }); Film.folk(F, n, P); // arms up: nothing of them reaches over the rim
        });
        // the rim goes down with every heave, most of all with the first
        HEAVE.forEach((h, i) => { const w = (i ? 0.035 : 0.06) * bump(lin(b, h - 0.03, h + 0.2)); if (w > 0.002) for (const a of [14, 24, 34, 44]) for (const r of [0.22, 0.75]) Gang.slab(F, on(a, W.r + r).p, w * (r < 0.5 ? 1 : 0.6)); });
        HEAVE.forEach((h, i) => { const x = (b - h + 0.04) / 0.26; if (x <= 0 || x > 1.6) return; const a = 33 - 6 * (b - 88), s = i % 2 ? 1 : -1, pt = (da, r, y) => on(a + da, r, y).p;
            Props.stream(F.loose, F.t, { path: [pt(s * 22, W.r + 2.6, 0), pt(s * 20, W.r + 1.3, 0), pt(s * 9, W.r + 0.35, 0), pt(s * 5, W.r - 0.05, 0.02), pt(s * 3, W.r - 0.4, -0.5)], n: 220, speed: 3.4, width: 0.22, height: 0.09, head: x, tail: x - 0.75, seed: i * 31 }); });
    }

    // ── the crew under her ─────────────────────────────────────────────────────────────────
    // the narrow one next to the lens and the widest on the far side: when the camera comes
    // round, nobody stands in front of the ten thin ones as they open
    const ORDER = Object.keys(Gang.UNDER), AT = { shim: [1.2, 0.66], lug: [-1.42, 0.8], plinth: [-0.8, -0.98] };
    // the bodies from Gang.beneath, the shoes and the clock from Haul
    function crew(F, { open = null } = {}) {
        const L = Haul.at(4, F.bar), [x, z] = Haul.trail(4, Haul.walked(4, F.bar)), G = Gang.beneath(ORDER, { p: [x, 0, z], yaw: -Q, beat: F.beat, top: 1.45, step: Gang.step('her', F.beat), open: open ?? 0.05, at: AT });
        G.folk.forEach((P, i) => { const [a, c] = AT[P.who] ?? Gang.UNDER[P.who], T = Haul.walk(Folk.stand(P.who), 4, F.bar, { off: [-c, a], k: i, bend: 0 }); P.feet = T.feet; });
        return { L, ...G };
    }
    function cross(F) {
        Marks.town(F); const K = crew(F); for (const P of K.folk) { Gang.sink(F, P); Gang.show(F, P); }
        // one great shadow over all of them
        const [x, , z] = K.L, n = 26, s = F.people.color('#000000').look({}); for (let i = 0; i < n; i++) { const q = (k) => { const a = (k / n) * 2 * PI, e = 0.55; return [x + Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** e * 1.35, -0.05, z + Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** e * 1.05]; }; s.tri([x, -0.05, z], q(i), q(i + 1)); }
        if (F.bar > 91.9) her(F, K);
    }
    // upright and astonished: the guitar held by the neck, the other arm out for balance
    function her(F, K) {
        const y = K.load[1], b = F.bar, wob = Math.sin(F.beat * PI) * 0.05, P = Tris.stand({ p: [K.load[0], y, K.load[2]], yaw: -Q }); Tris.play(P, F.beat, { amp: 0 });
        P.tilt = [-0.05 - 0.1 * Haul.sag(b), 0.5 * wob, wob]; P.brow = 0.85; P.look = [0.25 * Math.sin(F.beat * PI * 0.5), -0.55 + 0.5 * seg(b, 92.55, 92.85)]; P.lockSwing = [-wob, -0.08 * Haul.sag(b)];
        const R = frame(P.p, [0, P.yaw, 0]); P.hands.R = { M: mm(R, Tris.palm([-1.25, 1.55 + 0.5 * wob, 0.18], [-1, 0.32 - 2 * wob, 0.15], [0, -1, 0])), curl: 0.08, thumb: 0.3, pole: [-0.6, -0.6, -0.2] };
        for (const [k, d] of [['R', -1], ['L', 1]]) P.feet[k] = { ...P.feet[k], p: [d * 0.29, 0, 0.05], yaw: d * 0.2 };
        F.mirrorAt = [P.p[0], y + 1.15, P.p[2]]; Film.tris(F, P); return P;
    }
    function turn(F) { Marks.town(F); Props.name(F); const K = crew(F, { open: 0.02 }); for (const P of K.folk) { Gang.sink(F, P); Gang.show(F, P); } her(F, K); }

    // ── 93 · set down ──────────────────────────────────────────────────────────────────────
    // As anything heavy is brought to its place, backwards: they have turned round, two steps,
    // and she looks out over the arms from in front. Then over their heads and down on the bench.
    const FROM = { ...Gang.UNDER, quoin: [0.95, -0.55], shim: [1.45, 0.1], lug: [2.1, -0.75], plinth: [2.75, 0.15] }, ROW = ['taper', 'bap', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum', 'plinth', 'shim', 'lug'];
    const OFF = 93.56, THUD = 94, SEAT = Marks.at(95).tris.p, flip = (f) => ({ ...f, p: [-f.p[0], f.p[1], -f.p[2]], pitch: -(f.pitch ?? 0) });
    // the whole paving under her weight: down a hand's breadth, up, and still
    const give = (b) => { const s = (b - THUD) * 4; return s <= 0 ? 0 : 0.13 * Math.exp(-s * 1.5) * Math.cos(s * 5.2) * Math.min(1, s * 14); };
    const well = (x, z) => Math.exp(-((x - SEAT[0]) ** 2 + (z - SEAT[2]) ** 2) / 9);
    function bowed(F, k) { // the plain underneath goes down whole, or it would show through
        if (Math.abs(k) < 5e-4) return;
        F.ground = F.ground.map((e) => { const g = e.s ?? e, d = g.d.slice(0, g.n * 3 * EarlyCG.ST), o = Object.assign(Object.create(Object.getPrototypeOf(g)), g, { d }); for (let i = 0; i < d.length; i += EarlyCG.ST) d[i + 1] -= d[i + 1] < -0.01 ? Math.max(0, k) : k * well(d[i], d[i + 2]); return e.s ? { ...e, s: o } : o; });
    }
    function set(F) {
        const b = F.bar, k = give(b); F.cam = Film.cam(b, {
            eye: [[93, [0.3, 1.2, 3.75]], [93.5, [0.1, 1.15, 3.7]], [94, [-0.3, 1.3, 3.85]], [95, [-0.35, 1.3, 3.8]]],
            at: [[93, [-4.2, 2.3, 2.7]], [93.5, [-4.4, 2.35, 2.8]], [93.72, [-5.0, 2.2, 2.3]], [94, [-5.6, 1.16, 1.5]], [95, [-5.6, 1.12, 1.5]]], fov: 0.84 });
        const shy = seg(b, 94.04, 94.2) * (1 - seg(b, 94.82, 94.96)); // the head of the guitar is in his face
        Marks.town(F, { skip: ['bench'] }); F.cast.push({ s: Plaza.bench(), M: frame([0, -k * well(-5.6, 2.7), 0]) }); Props.name(F); bowed(F, k);
        const u = lin(b, OFF, THUD), [cx, cz] = Haul.trail(4, Haul.walked(4, b)), st = Gang.step('her', Math.min(b, 93.5) * 4), G = Gang.beneath(ORDER, { p: [cx, 0, cz], yaw: Q, beat: F.beat, top: 1.45, step: st, open: 0.12, at: FROM }), hop = Math.max(0, (b - THUD) * 4);
        G.folk.forEach((P, i) => {
            const n = P.who, [a, c] = FROM[n], T = Haul.walk(Folk.stand(n), 4, b, { off: [c, -a], k: i, bend: 0 }); P.feet = { R: flip(T.feet.L), L: flip(T.feet.R) }; P.look = [0.2 * (hash(i, 7) - 0.5), 0.6];
            if (b < OFF) { Gang.sink(F, P); return void Gang.show(F, P); }
            const m = Marks.at(95)[n], j = ROW.indexOf(n), Z = Marks.pose(95, n, F.beat), late = j < 0 ? 0.3 : 0.34 + 0.13 * j, slide = b < THUD ? late : late * (1 - E.out(lin(b, THUD + 0.03 + 0.012 * j, THUD + 0.24 + 0.034 * Math.max(0, j)))), z = Z.p[2] - slide, dip = -k * well(Z.p[0], z);
            if (n === 'quoin') { // he sits down beside her
                Z.p = [Z.p[0], Z.p[1] + dip, z]; const w = seg(b, OFF + 0.08, OFF + 0.36), R = Moves.mix(P, Z, w); if (w >= 1) { Z.tilt = [Z.tilt[0] - 0.06 * shy, Z.tilt[1] + 0.12 * shy, Z.tilt[2] - 0.3 * shy]; Z.look = [mix(Z.look[0], -1, shy), Z.look[1]]; Z.brow = mix(Z.brow, 0.5, shy); return void Gang.show(F, Z); } R.p[1] += 0.16 * bump(w); return void Film.folk(F, n, R);
            }
            const t0 = OFF + 0.02 + 0.012 * (12 - j), t1 = Math.min(THUD, t0 + 0.2 + 0.02 * j), v = lin(b, t0, t1), jump = 0.5 * 9 * (hop / 4 * 1.79) * Math.max(0, 0.16 + 0.03 * hash(i, 9) - (hop / 4) * 1.79);
            if (v >= 1) { Z.p = [Z.p[0], dip + jump, z]; const press = Math.exp(-(((b - THUD - 0.24 - 0.034 * j) / 0.05) ** 2)); Z.tilt = [Z.tilt[0], Z.tilt[1], Z.tilt[2] + 0.09 * press - 0.1 * bump(lin(b, THUD + 0.03, THUD + 0.24 + 0.034 * j))]; return void Gang.show(F, Z); }
            // they run off to the right, thin as they are, and turn up again in their places
            const from = P.p, R = Moves.cheer(Folk.stand(n, { p: [mix(from[0], Z.p[0], E.io(v)), 0, mix(from[2], z, v < 0.1 ? 5 * v * v : v - 0.05 + 0.05 * v)], yaw: Q + Q * seg(v, 0, 0.18) * (1 - seg(v, 0.82, 1)) }), 1);
            Folk.walk(R, (from[2] - R.p[2]) * 0.8, { stride: 0.8 }); R.tilt[0] += 0.22 * bump(v); Film.folk(F, n, v < 0.12 ? Moves.mix(P, R, v / 0.12) : R);
        });
        // she takes the raised arms for the ovation, and lifts the guitar to it
        const L = G.load, A = Tris.stand({ p: [L[0], L[1], L[2]], yaw: Q }), C2 = Marks.pose(95, 'tris', F.beat), up = E.io(lin(b, 93.12, 93.36)) * (1 - E.io(lin(b, 93.6, 93.84))), joy = lin(b, 93.04, 93.2), v = lin(b, OFF, THUD);
        Tris.play(A, F.beat, { amp: 0.15 }); A.brow = 0.8 * (1 - joy); A.look = [0, mix(0, -0.15, joy)]; A.tilt[0] -= 0.12 * up; A.y += 0.05 * bump(lin(b, 93.3, 93.46)) * up;
        const P = v <= 0 ? A : Tris.blend(A, C2, E.io(lin(v, 0.25, 1))); if (v >= 1) { P.p = [SEAT[0], -k * well(SEAT[0], SEAT[2]), SEAT[2]]; }
        else if (v > 0) { const e = E.io(v), drop = v * v; P.p = [mix(L[0], SEAT[0], e), mix(L[1], 0, drop) + 0.2 * Math.sin(PI * v), mix(L[2], SEAT[2], e)]; for (const [h, d] of [['R', -1], ['L', 1]]) P.feet[h] = { ...P.feet[h], p: [P.feet[h].p[0], P.feet[h].p[1] + 0.12 * bump(v), P.feet[h].p[2] + 0.25 * bump(v)], pitch: -0.5 * bump(v) }; }
        if (b >= THUD) { const s = (b - THUD) * 4; P.squash = 1 - 0.14 * Math.exp(-s * 2.2) * Math.cos(s * 7); P.lockSwing = [P.lockSwing[0], P.lockSwing[1] - 0.16 * Math.exp(-s * 1.8) * Math.cos(s * 6)]; P.lid = Math.min(1, 0.15 + s * 1.2); P.brow = 0.6 * Math.exp(-s); }
        P.tilt = [P.tilt[0], P.tilt[1], P.tilt[2] - 0.13 * shy];
        // (until then the other arm is out for balance, as it was before the cut)
        if (up > 0 || b < 93.5) { const first = b < 93.5, r = Tris.rig({ ...P, guitar: 'play' }), hi = mm(r.b0, frame([0.8, 1.02, 0.3], [0, 0, -1.42])); P.guitar = 'world'; P.G = Chip.glide(r.G, hi, up); const o = md(r.b0, [0.5 * bump(up), -0.34 * bump(up), 0.15 * bump(up)]); P.G[3] += o[0]; P.G[7] += o[1]; P.G[11] += o[2]; P.hands.L = { grip: 'fret', x: mix(0.8, 0.6, up) }; const pal = mm(frame(P.p, [0, P.yaw, 0]), Tris.palm([-0.95, P.y + 0.62, 0.25], [-0.5, 1, 0.1], [0.3, 0, 1])); const wob = Math.sin(F.beat * PI) * 0.05, out = mm(frame(P.p, [0, P.yaw, 0]), Tris.palm([-1.25, 1.55 + 0.5 * wob, 0.18], [-1, 0.32 - 2 * wob, 0.15], [0, -1, 0])), HR = Chip.glide(first ? out : r.armR.H, pal, up), o2 = md(r.b0, first ? [0, 0, 0.1 * bump(up)] : [-0.55 * bump(up), -0.15 * bump(up), 0.15 * bump(up)]); HR[3] += o2[0]; HR[7] += o2[1]; HR[11] += o2[2]; P.hands.R = { M: HR, curl: (first ? 0.08 : 0.6) * (1 - up), thumb: 0.3, pole: [-1, -0.4, 0] }; }
        F.mirrorAt = [P.p[0], P.p[1] + 1.15, P.p[2]]; Film.tris(F, P);
    }

    Film.segment({
        id: 's12', from: 87, to: 95, shots: Haul.shots(4),
        draw(F) {
            // a cut may fall a hair before its bar: the cameras are asked for the bar of the shot
            const cut = [87, 89, 92, 93, 95], b = clamp(F.bar, cut[F.i] + 1e-4, cut[F.i + 1] - 1e-4);
            F.cam = Haul.cam(4, b); F.style = Haul.style(4, b); if (F.i === 2) F.cam.at = V.add(F.cam.at, [0, 0, -0.55 * seg(b, 92.3, 92.85)]);
            [lift, cross, turn, set][F.i](F);
        },
    });
})();
