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
    // From inside the hole, where she stands: the wall she sank past, lit, four pairs of heels
    // on its rim, and they come in backwards, one a beat
    const FALL = { quoin: 87.25, shim: 87.5, lug: 87.75, plinth: 88 };
    // the top of the heap in the hole (as Props.heapWell heaps it): k 1 hollow round her .. 0 flat
    const swell = (x, z, k) => { const d = Math.hypot(x * 0.95, z), g = E.io((d - 0.55) / 1.1); return k * (-0.16 + 0.5 * g * (0.62 + 0.38 * Math.sin(Math.atan2(z, x) - 0.5)) + 0.05 * Math.sin(x * 5) * Math.sin(z * 4.3 + 1)) + 0.018 * Math.sin(x * 9 + z * 7); };
    // a shoe put on a point of the world
    const plant = (P, k, q, o = {}) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw), x = q[0] - P.p[0], z = q[2] - P.p[2]; P.feet[k] = { yaw: k === 'R' ? -0.25 : 0.25, pitch: 0, ...o, p: [c * x - s * z, q[1] - P.p[1], s * x + c * z] }; };
    const spot = (P, k, at) => { const S = Folk.SPEC[P.who], d = (k === 'R' ? -1 : 1) * (S.stanceX ?? S.hipX + 0.05); return [at[0] + d * Math.cos(P.yaw), at[1], at[2] - d * Math.sin(P.yaw)]; };
    // the shade of something nobody sees, on the wall of the hole and, past its rim, on the paving:
    // every triangle carried along the light
    const LIT = [-0.42, 0.47, -0.8], WALL = EarlyCG.rgb('#ecd9b2');
    function shade(F, s) {
        const k = V.norm(F.style.keyDir), d = V.mul(k, -1), R = W.r - 0.012, dk = Look.at(F.bar).shadow, col = WALL.map((v, i) => v * dk[i]), aa = d[0] * d[0] + d[2] * d[2], out = F.loose; out.look({ smooth: 1 });
        const hit = (p) => { const x = p[0] - W.x, z = p[2] - W.z, bb = x * d[0] + z * d[2], D = bb * bb - aa * (x * x + z * z - R * R); if (D < 0) return null; const t = (-bb + Math.sqrt(D)) / aa; return [p[0] + t * d[0], p[1] + t * d[1], p[2] + t * d[2]]; };
        const n = (p) => V.norm([W.x - p[0], 0, W.z - p[2]]), put = (a, b, c) => out.tri(a, b, c, n(a), n(b), n(c), col);
        for (let i = 0; i < s.n; i++) {
            const c = s.corners(i), q = c.map(hit); if (q.some((p) => !p)) continue;
            if (q.some((p) => p[1] > 0)) { const g = c.map((p) => { const t = Math.max(0, p[1]) / k[1]; return [p[0] + t * d[0], -0.05, p[2] + t * d[2]]; }); if (g.every((p) => Math.hypot(p[0] - W.x, p[2] - W.z) > W.r + 0.01)) F.people.look({}).color('#000000').tri(...g); }
            if (q.every((p) => p[1] > -0.004)) continue; if (V.dot(V.cross(V.sub(q[1], q[0]), V.sub(q[2], q[0])), n(q[0])) < 0) q.reverse(); const P = [];
            q.forEach((a, j) => { const b = q[(j + 1) % 3], ya = a[1] + 0.004, yb = b[1] + 0.004; if (ya <= 0) P.push(a); if (ya * yb < 0) P.push(V.lerp(a, b, ya / (ya - yb))); });
            for (let j = 1; j + 1 < P.length; j++) put(P[0], P[j], P[j + 1]);
        }
    }
    const mesh = (P) => { const s = EarlyCG.soup(), r = Tris.rig(P); for (const p of Tris.PARTS) if (p !== 'eyes' && p !== 'nose' && p !== 'guitar') Tris.part(p, P, 2, { r }, s); return s; };
    // she is there: the lens stands where she does, and has her shadow in front of it
    const hers = (F, y) => { const H = Tris.stand({ p: [0, y, 0], yaw: 0.5, guitar: 'none' }); for (const [h, d] of [['R', -1], ['L', 1]]) H.hands[h] = Tris.rest(d); H.tilt[2] = 0.03 * Math.sin(F.beat * PI); shade(F, mesh(H)); };
    // no leg longer than it is: a shoe that cannot reach comes after its hip
    function legs(P) { const I = Moves.inv(Folk.root(P)), H = Folk.rig(P).legs, L = Folk.SPEC[P.who].hip * 1.12; ['R', 'L'].forEach((k, i) => { const f = P.feet[k], h = mp(I, H[i].hip), d = V.sub([f.p[0], f.p[1] + 0.13, f.p[2]], h), l = V.len(d); if (l > L) { const q = V.add(h, V.mul(d, L / l)); f.p = [q[0], q[1] - 0.13, q[2]]; } }); return P; }
    // one of the four, over the edge and down on the heap at bar L
    function drop(F, n, i, k, level) {
        const b = F.bar, L = FALL[n], t0 = L - 0.17, m = Marks.at(87)[n], out = [Math.sin(m.yaw), 0, Math.cos(m.yaw)], hip = Folk.SPEC[n].hip, r1 = 1.12 - 0.1 * (i % 2), T = [C[0] + out[0] * r1, 0, C[1] + out[2] * r1]; T[1] = level + swell(T[0], T[2], k) - 0.03;
        const u = lin(b, t0, L), v = clamp((b - L) / 0.3), crouch = E.bump(lin(b, L - 0.36, L - 0.08)), Q = Marks.pose(87, n, F.beat), air = E.io(u * 1.6) * (1 - E.io(v * 1.4)), lead = i % 2 ? 'L' : 'R', trail = i % 2 ? 'R' : 'L';
        for (const h of ['R', 'L']) Moves.arm(Q, h, { out: 1.25 - 0.25 * (h === lead), fwd: 0.1, len: 0.94 }); const P = Moves.mix(Marks.pose(87, n, F.beat), Q, air);
        if (n === 'quoin') P.hands.L = { ...P.hands.L, curl: 1, thumb: 0.9 }; // it is still in there
        const e = u * (0.45 + 0.55 * u), land = v > 0 ? Math.exp(-v * 5) * Math.cos(v * 7) : 0; P.p = [mix(m.p[0], T[0], e), mix(0, T[1], u ** 1.7), mix(m.p[2], T[2], e)];
        P.y = hip * (1 - 0.34 * crouch - 0.42 * land - 0.12 * E.io(v)); P.squash = 1 - 0.05 * crouch - 0.12 * land; P.tilt = [P.tilt[0] + 0.16 * crouch * (1 - u) - 0.1 * air + 0.12 * land, 0, 0.05 * Math.sin(PI * v) * (i % 2 ? 1 : -1)];
        // one shoe feels for the ground behind and below, the other one holds the rim until it must go
        const a = lin(b, L - 0.29, t0), f0 = spot(P, lead, m.p), g0 = spot(P, trail, m.p), f1 = spot(P, lead, T), g1 = spot(P, trail, T), w = lin(b, t0 + 0.05, L + 0.035), feel = V.add(V.lerp(f0, f1, 0.5), [0, 0.5 * (f0[1] - f1[1]) - 0.16, 0]);
        plant(P, lead, u > 0 ? V.lerp(feel, f1, u) : V.add(V.lerp(f0, feel, E.io(a)), [0, 0.1 * E.bump(a), 0]), { pitch: 0.55 * E.io(a) * (1 - u) });
        plant(P, trail, V.add([mix(g0[0], g1[0], E.io(w)), mix(0, g1[1], w ** 1.7), mix(g0[2], g1[2], E.io(w))], [0, 0.06 * E.bump(w), 0]), { pitch: 0.6 * E.bump(w * 0.9) + 0.35 * lin(b, L - 0.24, t0 + 0.05) * (1 - w) });
        // down, and round to her, each by his own shoulder
        const w2 = lin(b, L + 0.2, L + 0.62); if (w2 > 0) { P.y = hip * 0.88; P.squash = 1; P.tilt = [0.06, 0, 0]; Moves.turnAway(P, w2, { by: i ? PI * 0.9 : -PI * 0.9, n: 4 }); }
        Film.folk(F, n, w2 > 0 ? P : legs(P));
    }
    function lift(F) {
        const b = F.bar, k = b < 87.9 ? 1 - E.io(b - 86.9) : 0, level = -0.88 - 0.1 * k; F.style = { ...F.style, keyDir: LIT };
        F.cam = Film.cam(b, { eye: [[86.8, [0.3, -0.36, -1.2]], [88.3, [0.75, -0.4, -1.2]]], at: [[86.8, [0.3, -0.12, 1.6]], [88.3, [0.95, -0.2, 1.6]]], fov: 0.8 });
        Marks.town(F, { skip: ['south'], level }); FOUR.forEach((n, i) => drop(F, n, i, k, level)); hers(F, -1.5);
    }

    // ── 88 · every heave is a step ─────────────────────────────────────────────────────────
    // The heap comes up under all of them, a step a beat, until it is level with the paving
    const HEAVE = [88, 88.25, 88.5, 88.75], step = (b, len = 0.13) => HEAVE.reduce((a, h) => a + E.back(lin(b, h + 0.015, h + 0.015 + len), 1.1), 0) / 4;
    // the flat town waits on the rim in single file, edge on, thin as letters going into a box.
    // One a beat goes in, and with it the whole file moves up one place
    const FILE = ['top', 'pear', 'jug', 'taper', 'bell', 'egg', 'bobbin', 'skittle', 'drum', 'bap'], IN = [[0.42, -0.98], [0.86, -0.12], [1, 0.36], [1.02, 0.95]];
    const place = (q, y) => { // q: places from the first landing; behind it the file on the paving, ahead of it under her
        if (q >= 0) { const i = Math.min(2, Math.floor(q)), u = Math.min(1, q - i), a = IN[3 - i], c = IN[2 - i]; return [mix(a[0], c[0], u), y, mix(a[1], c[1], u)]; }
        const r = (d) => [1.56 + 0.1 * d, 0, 1.52 + 0.56 * d]; if (q < -1) return r(-q - 1); const v = q + 1, a = r(0); return [mix(a[0], IN[3][0], v), mix(0, y, v * v) + 0.1 * Math.sin(PI * Math.min(1, v * 1.3)) * (v < 0.77), mix(a[2], IN[3][1], v)];
    };
    // the heap as it stands, and every triangle of it shaken: up and over, some more than others
    function stir(F, kick) {
        for (const e of F.still.filter((x) => x.s?.n === 9600)) {
            F.still.splice(F.still.indexOf(e), 1); const s = e.s, o = F.loose, n0 = o.n; for (let i = 0; i < s.n; i++) o.take(s, i); const d = o.d, ST = EarlyCG.ST;
            for (let i = 0; i < s.n; i += 2) { const a = (n0 + i) * ST * 3, g = kick(d[a], d[a + 2], hash(i, 21)) * hash(i, 22); for (let v = 0; v < 6; v++) d[a + v * ST + 1] += e.M[7] + g * (0.7 + 0.6 * hash(i * 6 + v % 3 + (v > 2 ? 3 - 2 * (v % 3 > 0) : 0), 23)); }
        }
    }
    // two of the four, one at each side of her, with their hands under what the lens stands on
    const SIDE = { plinth: [1.26, -0.62, -0.9], quoin: [-0.4, 0.62, 0.8] };
    function heaver(F, n, y, i) {
        const b = F.bar, S = Folk.SPEC[n], [x, z, turn] = SIDE[n], ey = F.cam.eye, d = HEAVE.reduce((a, h) => a + E.bump(lin(b, h - 0.09, h + 0.05)), 0), u = HEAVE.reduce((a, h) => a + E.bump(lin(b, h + 0.02, h + 0.2)), 0), in0 = n === 'plinth' ? 1 - lin(b, 88, 88.14) : 0;
        const P = Folk.stand(n, { p: [x, y - 0.03, z], yaw: Math.atan2(ey[0] - x, ey[2] - z) - 0.12 * turn }); P.y = S.hip * (0.86 - 0.22 * d + 0.1 * u - 0.25 * in0); P.squash = 1 - 0.06 * d + 0.04 * u; P.tilt = [0.2 + 0.14 * d - 0.16 * u, 0, 0.04 * turn * Math.sin(F.beat * PI / 2)]; P.brow = 0.2 - 0.9 * u; P.look = [-0.5 * Math.sign(turn), -0.7]; P.open = 0.5 * u;
        for (const k of ['R', 'L']) Moves.arm(P, k, { out: 0.12, fwd: 0.8 + 0.25 * u - 0.2 * d, len: 0.94 }); Film.folk(F, n, P);
    }
    function rise(F) {
        const b = F.bar, e = step(b), y = mix(-0.88, -0.03, e), c = mix(-0.88, -0.03, step(b - 0.02, 0.24)), beat = (b - 88) * 4; F.style = { ...F.style, keyDir: LIT };
        F.cam = { eye: [-0.42 + 0.1 * (b - 88), c + 0.55, -1.2], at: [1.35 + 0.1 * (b - 88), c + 0.58, 1.1], fov: 0.9 }; const ey = F.cam.eye;
        Marks.town(F, { skip: ['south'], level: y });
        const push = HEAVE.reduce((a, h) => a + E.bump(lin(b, h, h + 0.13)), 0); stir(F, () => 0.12 * push);
        // what is still loose on the square goes in after them, over the edge at both sides
        [[66, 0], [12, 5]].forEach(([a, sd]) => { const at = (r, h, da = 0) => { const p = on(a + da, r).p; return [p[0], h, p[2]]; }; Props.stream(F.loose, F.t, { path: [at(W.r + 3.4, 0, 14), at(W.r + 1.4, 0, 6), at(W.r + 0.2, 0.02), at(W.r - 0.12, 0.03), at(W.r - 0.3, y - 0.1), at(W.r - 0.9, y - 0.12)], n: 420, speed: 3, width: 0.3, height: 0.08, head: 1.2, tail: b < 88.8 ? -0.2 : 4 * (b - 88.8), seed: sd }); });
        for (const n of ['plinth', 'quoin']) heaver(F, n, y);
        FILE.forEach((n, i) => { // lands on beat i of the bar
            const lag = 0.025 * ((i * 3) % 4) * (i > 1), q0 = beat - i - lag, k = Math.floor(q0), u = E.io((q0 - k - 0.42) / 0.58), q = k + (k === -1 ? lin(q0 - k, 0.36, 1) : u) + 0, p = place(Math.min(3, q), y); if (q >= 3) return;
            const look = Math.atan2(ey[0] - p[0], ey[2] - p[2]), P = Folk.stand(n, { p, yaw: look + (Q - 0.16) }), since = q0, land = since > 0 && since < 1 ? Math.exp(-since * 5) * Math.cos(since * 9) : 0;
            Folk.walk(P, 0.26 * q, { stride: 0.26, lift: 0.07, swing: 0 }); if (k === -1 && q > -1) P.feet = Folk.stand(n).feet; P.y -= 0.16 * land * P.y + 0.05 * push * (q >= 0); P.bend = { a: 0.35 * land + 0.05 * Math.sin(F.beat * PI + i * 2), k: 1, dir: 0 };
            Film.folk(F, n, P);
        });
        hers(F, mix(-1.5, -0.03, e));
    }

    // ── the crew under her ─────────────────────────────────────────────────────────────────
    // the narrow one next to the lens and the widest on the far side: when the camera comes
    // round, nobody stands in front of the ten thin ones as they open
    const ORDER = Object.keys(Gang.UNDER), AT = { shim: [1.25, 1.12], lug: [-1.42, 0.62], plinth: [-0.8, -1.12], quoin: [0.62, -0.8] };
    // the same long lens and the same tripod as the other hauls (Haul.flat), but low on their shoes
    // and cut under her soles; then in along itself and round to the front, as Haul.cam(4) goes
    const steady = (b) => { let s = 0; for (let i = 0; i < 24; i++) s += Haul.at(4, Math.max(89, b + (i + 0.5) / 48 - 0.25))[0]; return s / 24; };
    const LOW = -0.36, CUT = 1.3, solo = (b) => E.io((b - 91.55) / 0.92), round = (b) => E.io((b - 92.02) / 0.98) * Q * 0.88;
    function follow(b) {
        const [, z] = Haul.trail(4, Haul.walked(4, b)), B = Haul.flat(steady(b) + 0.12 * (1 - solo(b)), Haul.trail(4, Math.min(Haul.walked(4, b), 6))[1], LOW, CUT), w = solo(b), u = E.io(b - 92), a = round(b), r = Math.exp(mix(Math.log(B.eye[2] - z), Math.log(5), w)), H = mix(CUT - LOW, 4.3, u), x = B.at[0];
        if (w <= 0) return B; const eye = [x - Math.sin(a) * r, mix(B.eye[1], 1.15, w), z + Math.cos(a) * r];
        return { eye, at: [x, mix(B.at[1], 2.02, u), z], fov: mix(B.fov, 2 * Math.atan(H / 2 / r), E.io(w * 8)), near: eye[2] > 11 ? (eye[2] - 11.3) / Math.cos(a) + 0.35 : undefined };
    }
    // the bodies from Gang.beneath, the shoes and the clock from Haul
    function crew(F, { open = null } = {}) {
        const b = F.bar, L = Haul.at(4, b), [x, z] = Haul.trail(4, Haul.walked(4, b)), G = Gang.beneath(ORDER, { p: [x, 0, z], yaw: -Q, beat: F.beat, top: 1.45, step: Gang.step('her', F.beat), open: open ?? 0.05, at: AT }), side = 1 - round(b) / (Q * 0.88), hv = Haul.sag(b);
        G.folk.forEach((P, i) => {
            const [a, c] = AT[P.who] ?? Gang.UNDER[P.who], T = Haul.walk(Folk.stand(P.who), 4, b, { off: [-c, a], k: i, bend: 0 }); P.feet = T.feet;
            // the four put a shoulder to it, and that turns their faces out to us
            const t = { quoin: 0.95, lug: 1.05, plinth: 0.95, shim: 0.6 }[P.who]; if (t) { P.tilt = [P.tilt[0], P.tilt[1] + t * side, P.tilt[2]]; P.look = [mix(P.look[0], -0.3, side), 0.75]; P.brow = mix(P.brow, 0.95, hv); P.open = Math.max(P.open ?? 0, 0.5 * hv); }
        });
        return { L, ...G };
    }
    function cross(F) {
        F.cam = follow(F.bar); Marks.town(F); const K = crew(F); for (const P of K.folk) { Gang.sink(F, P); Gang.show(F, P); }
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
    function turn(F) { F.cam = follow(F.bar); F.cam.at = V.add(F.cam.at, [0, 0, -0.55 * seg(F.bar, 92.3, 92.85)]); Marks.town(F); Props.name(F); const K = crew(F, { open: 0.02 }); for (const P of K.folk) { Gang.sink(F, P); Gang.show(F, P); } her(F, K); }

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
        const shy = 0; // the head of the guitar is in his face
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
        id: 's12', from: 87, to: 95, shots: [[87, 'The heels go over the edge'], [88, 'Every heave is a step'], [89, 'Something is being carried'], [92, 'The lines open'], [93, 'They put her down where they sit']],
        draw(F) {
            // a cut may fall a hair before its bar: the cameras are asked for the bar of the shot
            const cut = [87, 88, 89, 92, 93, 95], b = clamp(F.bar, cut[F.i] + 1e-4, cut[F.i + 1] - 1e-4);
            F.cam = Haul.cam(4, b); F.style = Haul.style(4, b);
            [lift, rise, cross, turn, set][F.i](F);
        },
    });
})();
