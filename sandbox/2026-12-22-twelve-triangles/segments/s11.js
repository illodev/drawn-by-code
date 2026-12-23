// 11 · FROM BELOW (bars 69 to 87). One thing moves at a time and the camera holds.
//   69 she sinks out of her own portrait · 72 she waits for the applause, seen from among those
//   in front, who from behind are not there: only their shadows have arms · 74 the shadows go home
//   alone · 75 to the foot of the wall · 76 Quoin's hands remember a neck · 78 the porters rope her, and this load does
//   not move · 80 he leans on the rope and it sings · 82 two people play one rope · 85 four backs
(() => {
    const { V, frame, mm, mp } = EarlyCG, { clamp, mix, seg, E, pulse, hash } = Film, PI = Math.PI, DEG = PI / 180;
    const W = Plaza.WELL, C = [W.x, 0, W.z], bump = E.bump, lin = (x, a, b) => clamp((x - a) / (b - a));
    const T0 = (b) => Film.T0(b);
    const FLAT = ['bell', 'pear', 'egg', 'jug', 'bobbin', 'drum', 'skittle', 'top', 'bap', 'taper'];
    // the round and she on it: two creaks and it drops, on beat 3 of 69, 70 and 71
    const well = (F) => Score.well(F.bar), FALLS = [69.5, 70.5, 71.5], fell = (b) => { const t = FALLS.filter((x) => x <= b).at(-1); return t ? (b - t) * 4 : 99; }; // beats since
    const jolt = (b, late = 0) => { const x = fell(b - late) - 0.32; return x < 0 ? 0 : Math.exp(-x * 2.6) * Math.cos(x * 9); };
    const at = (P, k, p, o) => Folk.grab(P, k, p, o);
    const purl = (F, p = [4.6, 0, -4.4], yaw = -0.7) => Purl.draw(F.people, Purl.stand({ p, yaw }), Score.n('purl', F.t), { t: F.t });
    const fist = (P) => { P.hands.L = { ...P.hands.L, curl: 1, thumb: 0.9 }; return P; };
    // (down in the well the chrome would be nothing but heap: it is shown the square from a little higher)
    const her = (F, P) => { F.mirrorAt = [P.p[0], Math.max(P.p[1] + 1.15, F.bar < 72 ? -9 : 0.85), P.p[2]]; return Film.tris(F, P); };

    // ── 69 · the portrait stays; only she goes ─────────────────────────────────────────────
    // where s10 leaves three of the porters: two whole in the picture, one out of it
    const PORTERS = { ...Marks.at(69), ...Object.fromEntries([['shim', -3.78, -1.75], ['plinth', -2.82, -1.0], ['lug', -5.0, 0.3]].map(([n, x, z]) => [n, Marks.face(x, z)])) };
    // the paving round the rim: she drags the round down, the slabs that rest on it are levered up
    // and break in two; when it drops they fall back. Nothing is left of it afterwards
    let RIM = null; const rim = () => RIM ?? (RIM = (() => {
        const L = new Map(), X = { cam: { eye: [0, 2, 5] }, bar: 69, ground: { push() {} } }, K = W.r + 0.08;
        for (const r of [1.95, 2.25, 2.55]) for (let i = 0; i < 44; i++) { const a = (i / 44) * 2 * PI, s = Gang.slab(X, V.add(C, [Math.cos(a) * r, 0, Math.sin(a) * r]), 0.02); if (s && s.m[2] < 1.3 && V.len(V.sub(s.m, PORTERS.plinth.p)) > 0.8) L.set(s.m.join(), s); }
        return [...L.values()].map(({ q, c, m }, i) => { // two halves, each cut where the kerb begins
            const o = V.norm([m[0] - C[0], 0, m[2] - C[2]]), far = (p) => V.dot(V.sub(p, C), o), k = hash(i, 6) < 0.5 ? 0 : 1, d0 = Math.max(K, Math.min(...q.map(far)));
            const half = (T) => T.flatMap((p, j) => { const n = T[(j + 1) % 3], fp = far(p) - K, fn = far(n) - K, out = fp >= 0 ? [p] : []; if (fp >= 0 !== fn >= 0) out.push(V.lerp(p, n, fp / (fp - fn))); return out; });
            return { c, g: (0.45 + 0.55 * hash(i, 5)) * (d0 < 2 ? 1 : 0.45), rise: (p) => far(p) - d0, H: [half([q[k], q[k + 1], q[k + 2]]), half([q[k + 2], q[(k + 3) % 4], q[k]])].filter((h) => h.length > 2) };
        });
    })());
    function pry(F) {
        const x = (F.bar - 69) % 1, up = 0.4 * seg(x, 0.02, 0.07) + 0.6 * seg(x, 0.25, 0.31), u = x < 0.5 ? up : 1 - seg(x, 0.52, 0.6); if (u <= 0) return;
        const s = EarlyCG.soup().look({});
        rim().forEach((R, i) => R.H.forEach((T, j) => {
            const h = 0.34 * u * R.g * (j === i % 2 ? 1 : 0.4), P = T.map((p) => [p[0], 0.003 + Math.max(0, h * R.rise(p)), p[2]]), top = V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0]))[1] > 0 ? P : [...P].reverse();
            for (let e = 1; e + 1 < top.length; e++) s.tri(top[0], top[e], top[e + 1], 0, 0, 0, R.c);
            top.forEach((a, e) => { const d = top[(e + 1) % top.length]; s.quad(a, [a[0], 0.002, a[2]], [d[0], 0.002, d[2]], d, 0, 0, 0, 0, R.c.map((v) => v * 0.4)); });
        }));
        F.ground.push(s);
    }
    // triangles of the heap thrown up where the round lands, or by a drum: t seconds since
    function hops(F, t, y, { n = 60, high = 0.5, seed = 0 } = {}) {
        if (t < 0 || t > 0.75) return;
        for (let i = 0; i < n; i++) {
            const a = hash(i, seed + 20) * 2 * PI, r = Math.sqrt(hash(i, seed + 21)) * 1.62, x = C[0] + Math.cos(a) * r, z = Math.sin(a) * r; if (Math.abs(x) < 0.6 && Math.abs(z) < 0.5) continue;
            const v = 3.1 * Math.sqrt(high) * (0.45 + 0.55 * hash(i, seed + 22)), h = v * t - 4.9 * t * t; if (h < 0) continue;
            const c = [x + (hash(i, seed + 23) - 0.5) * 0.5 * t, y + h, z + (hash(i, seed + 24) - 0.5) * 0.5 * t], w = t * (6 + 9 * hash(i, seed + 25)) + i, M = frame(c, [w, i, w * 0.6]), q = 0.06; F.people.color(COINS[i % COINS.length]).look({ single: 0 }).tri(mp(M, [-q, -q * 0.6, 0]), mp(M, [q, -q * 0.6, 0]), mp(M, [0, q, 0]));
        }
        F.people.look({});
    }
    const COINS = ['#f2b134', '#fff0c8', '#f07f3c', '#ffd27a', '#e98a6f', '#8fd6cf'];
    function sinks(F) {
        const b = F.bar, w = well(F), x = (b - 69) % 1; F.cam = { ...Marks.CAM[69] };
        Plaza.draw(F); if (w < 0) Props.well(F, w); Props.case(F, { p: [1.42, w, -0.35], open: 1 }); // Marks.town, but the heap goes down with the round and not before it
        if (b <= 69) Props.heap(F, Score.heap(F.t)); else Props.heapWell(F, Score.heap(F.t), Math.max(w + 0.62 * seg(b, 69.4, 71.6), w + 0.02), { hollow: 1, mix: mix(0.02, 1, 0.2 * seg(b, 69.3, 69.5) + 0.45 * seg(b, 69.5, 70.4) + 0.35 * seg(b, 70.5, 71.6)) });
        if (b > 69) pry(F); Props.name(F); purl(F);
        FALLS.forEach((t, i) => hops(F, F.t - T0(t + 0.085), w + 0.62 * seg(b, 69.4, 71.6), { n: 90, high: 0.75, seed: i * 7 }));
        for (const n of [...FLAT, 'plinth', 'shim', 'lug']) {
            const m = PORTERS[n], i = FLAT.indexOf(n), h = hash(i + 3, 2), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }), big = i < 0 ? 1 : 0.6, late = 0.012 * V.len(V.sub(m.p, C)) + 0.02 * h, j = jolt(b, late), st = fell(b - late) - 0.32;
            // up at her; at the first creak, down at what is under her; and after every drop, further down
            const heap = seg(b, 69.06 + 0.06 * h, 69.16 + 0.06 * h) * (1 - 0.8 * seg(b, 69.86 + 0.1 * h, 69.96 + 0.1 * h) * (b < 70 ? 1 : 0)) * (b < 70 ? 1 : seg(x, 0.02, 0.1) * (1 - seg(x, 0.84, 0.94)));
            Moves.look(P, V.lerp([0, 1.5 + w, 0], [0.9, w + 0.25, 0.3], heap));
            const arms = key(b, [[69, 1], [69.25, 0.93], [69.5, 0.86], [69.62, 0.5], [69.8, 0.62], [70, 0.92], [70.25, 0.86], [70.5, 0.8], [70.62, 0.46], [70.82, 0.6], [71.05, 0.92], [71.5, 0.82], [71.62, 0.46], [71.8, 0.7], [71.97, 1]].map(([t, v]) => [t + late, v])), creak = bump(lin(x, 0.01, 0.12)) + bump(lin(x, 0.25, 0.37));
            P.brow = 0.7 * heap; P.browLift = 0.5 * heap; P.open = st > 0 && st < 1.4 ? 0.7 * Math.exp(-st * 1.6) : 0;
            P.y -= 0.03 * creak * big * (b > 69 ? 1 : 0); if (st > 0 && st < 0.6) P.y += 0.16 * big * Math.sin(PI * st / 0.6); // off their feet, and down
            P.tilt[0] += 0.1 * heap + 0.16 * big * j; P.tilt[2] += (0.16 * big * jolt(b, late + 0.02) + 0.03 * creak) * (h < 0.5 ? -1 : 1);
            if (i < 0 && st > 0.5 && st < 2) { const k = h < 0.5 ? 'R' : 'L', d = k === 'R' ? -1 : 1, u = clamp((st - 0.5) / 0.5) * (1 - seg(st, 1.5, 2)); Moves.step(P, k, [d * (Folk.SPEC[n].hipX + 0.17 * u), -0.16 * u], { lift: 0.08 * bump((st - 0.5) / 0.5), yaw: d * 0.3 }); } // a step back to stay up
            Moves.cheer(P, arms); Film.folk(F, n, P);
        }
        const P = Tris.play(Tris.stand({ p: [0, w, 0] }), F.beat), j = jolt(b), live = seg(b, 69, 69.4), st = fell(b) - 0.32;
        P.lid = 1 - 0.4 * live; P.brow = 0.15 * live; if (b > 69 && x < 0.5) P.lid = mix(P.lid, 1, Math.max(bump(lin(x, 0.02, 0.2)), bump(lin(x, 0.26, 0.46)))); if (st > -0.3 && st < 1.2) { const k = seg(st, -0.3, -0.1) * (1 - seg(st, 0.7, 1.2)); P.lid = mix(P.lid, 1, k); P.browLift = 0.6 * k; }
        P.look = V.lerp([...P.look, 0], [0.35, -0.8, 0], b > 69 && x > 0.24 && x < 0.5 ? seg(x, 0.24, 0.29) * (1 - seg(x, 0.42, 0.48)) : 0).slice(0, 2);
        P.y -= 0.06 * Math.max(0, j); P.squash = (P.squash ?? 1) * (1 - 0.09 * j); P.lockSwing = [P.lockSwing[0], P.lockSwing[1] + 0.16 * bump(lin(x, 0.5, 0.62)) - 0.1 * j]; her(F, P);
    }

    // ── 72 · she waits ─────────────────────────────────────────────────────────────────────
    // The lens stands among those in front, who from behind are not there. What is there is
    // their shadow: each stands so far off that the hands of it meet on the stone at the rim.
    const BACK = ['bell', 'pear', 'egg', 'jug', 'bobbin'], FORE = ['taper', 'bap', 'skittle', 'drum', 'top'];
    const SUN = Math.atan2(-0.5, 0.78), LONG = Math.hypot(0.5, 0.78) / 0.62, S = [Math.sin(SUN), 0, Math.cos(SUN)], X = [Math.cos(SUN), 0, -Math.sin(SUN)];
    const REACH = { taper: 3.12, bap: 1.95, skittle: 2.2, drum: 1.72, top: 1.92 }; // how high the raised hands of each get
    const fore = (n) => { const i = FORE.indexOf(n), x = [-1.95, -0.98, 0, 1.0, 1.95][i], rim = Math.sqrt(Math.max(0, 1.95 ** 2 - x * x)), p = V.add(C, V.add(V.mul(X, x), V.mul(S, rim + REACH[n] * LONG))); return { p, yaw: SUN + PI }; };
    // both arms up and out, and on 2 and 4 together with all their might: they go through
    function swing(P, beat, big = 1) {
        const x = (((beat + 1) % 2) + 2) % 2, n = Folk.SPEC[P.who], y = REACH[P.who] ?? n.hip + n.body.at(-1)[1] + 0.2, wide = 0.52 * big;
        const k = Film.path([[0, 0], [0.16, -0.5], [0.45, -0.3], [0.95, 0.9], [1.3, 1], [1.62, 1.08], [2, 0]], x), dip = 0.1 * bump(lin(x, 0.3, 1.1));
        for (const [h, d] of [['R', -1], ['L', 1]]) Moves.hand(P, h, [d * k * wide, y - dip - 0.12 * Math.abs(k) ** 3, 0.12], { fingers: [d * (k - 0.2) * 0.7, 1, 0], palm: [-d, 0, 0], reach: 1.25, pole: [d, -0.2, 0.1] });
        P.y += 0.05 * bump(lin(x, 1.5, 2)) + 0.05 * bump(lin(x, 0, 0.5)); return P;
    }
    const key = (x, K) => Film.path(K, x);
    function waits(F) {
        const b = F.bar, e = V.add(C, V.add(V.mul(S, 5.5), V.mul(X, 0.1))); F.cam = { eye: [e[0], 2.6, e[2]], at: V.add(V.add(C, V.mul(S, 1.1)), [0, -0.75, 0]), fov: 0.84 }; Marks.town(F); purl(F);
        for (const n of BACK) { const m = Marks.at(69)[n], P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }); swing(P, F.beat); Film.folk(F, n, P); }
        for (const n of FORE) { const P = Folk.stand(n, fore(n)); swing(P, F.beat); Film.folk(F, n, P); }
        // she shuts her eyes to hear it better; then one side, then the other
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: SUN * 0.8 }), 0, { amp: 0, strum: 1 });
        P.lid = key(b, [[72, 1], [72.1, 1], [72.18, 0.04], [72.42, 0.04], [72.5, 1], [73.7, 1], [73.85, 0.72], [74, 0.72]]);
        P.brow = key(b, [[72, 0.2], [72.2, 0.5], [72.45, 0.5], [72.55, 0.1], [73.3, 0.4], [73.8, 0.9]]);
        P.look = [key(b, [[72, 0], [72.55, 0], [72.64, 0.9], [73.0, 0.9], [73.1, -0.9], [73.5, -0.9], [73.6, 0], [74, 0]]), key(b, [[72, 0.2], [72.2, 0.5], [72.55, 0], [74, -0.1]])];
        P.tilt = [key(b, [[72, -0.05], [72.2, -0.2], [72.42, -0.2], [72.55, 0.06], [73.6, 0.06], [73.85, -0.02]]), 0.32 * P.look[0], -0.06 * P.look[0]];
        P.y += key(b, [[72, 0], [72.42, 0.02], [72.6, 0.07], [73.55, 0.07], [73.85, -0.05], [74, -0.05]]); P.lockSwing = [0.04 * P.look[0], -0.06 * (P.tilt[0] + 0.05)]; her(F, P);
    }

    // ── 74 · the shadows go home alone ─────────────────────────────────────────────────────
    // First from behind her: one after the other they turn to go, are a line, and are not there.
    const GO = [['bell', 74.05, -2.75, '#dd9c35'], ['pear', 74.22, -2.85, '#7d5cab'], ['egg', 74.39, -2.95, '#ecd3ab'], ['jug', 74.56, -2.95, '#4562ab'], ['bobbin', 74.73, -2.8, '#e2bf92']];
    const TURN = [[0, 0], [1, 6], [2, 20], [3, 40], [4, 58], [5, 73], [6, 84], [7, 90], [8, 90], [9, 90]]; // degrees, by drawings
    function home(F) {
        const b = F.bar, x = F.sb; F.cam = Film.cam(x, { eye: [[-0.4, [0.36, 1.72, 4.35]], [1.4, [-0.1, 1.72, 4.35]]], at: [[-0.4, [0.52, 0.55, -3.2]], [1.4, [0.46, 0.55, -3.2]]], fov: 0.82 });
        Marks.town(F); Props.name(F); purl(F); const sun = Look.at(b).keyDir, on = (t) => (b - t) * 43;
        GO.forEach(([n, t0, way, col], i) => {
            const m = Marks.at(69)[n], f = on(t0 + 0.02), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw }), a = Math.atan2(F.cam.eye[0] - m.p[0], F.cam.eye[2] - m.p[2]), by = ((way - a + 5 * PI) % (2 * PI)) - PI;
            if (f < 7.5) {
                const go = seg(f, -7, 0), phi = key(f, TURN) * DEG; Moves.look(P, [0, 0.1, 0], { k: 1 - go }); P.look[0] = mix(P.look[0], Math.sign(by), go); P.y -= 0.05 * bump(lin(f, -5, 2));
                const up = 1 - seg(x, 0.0 + 0.1 * hash(i, 1), 0.14 + 0.1 * hash(i, 1)); if (up > 0) Moves.cheer(P, 0.9 * up); P.mouth = mix(P.mouth, -0.05, 1 - up); P.brow = 0.35 * (1 - up);
                P.yaw = mix(m.yaw, a, seg(f, -2, 1)) + Math.sign(by) * phi; Film.folk(F, n, P);
            }
            if (f >= 5.5 && f < 9.5) { const S = Folk.SPEC[n], top = S.hip + S.body.at(-1)[1], q = V.add(m.p, V.mul(V.norm(V.sub(F.cam.eye, m.p)), 0.05)), w = f < 8.5 ? 2.4 : 1.2; F.lines.line([q[0], 0.02, q[2]], [q[0], S.hip, q[2]], '#3a2c54', w); F.lines.line([q[0], S.hip, q[2]], [q[0], top, q[2]], col, w); }
            if (f >= 7.5) shade(F, n, { p: m.p, yaw: way, s: 1.35 * Math.max(0, F.t - T0(t0 + 0.23)), flat: 1 - seg(f, 7.5, 12), sun });
        });
        // her head goes with each of them, and after the last one there is nobody left to look at
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: PI }), 0, { amp: 0, strum: 1 }), k = key(b, [[74, 0.05], [74.2, 0.02], [74.36, -0.1], [74.53, -0.24], [74.7, -0.38], [74.87, -0.5], [75, -0.5]]); P.tilt = [-0.12 + 0.12 * seg(b, 74.86, 74.98), k, 0.1 * k]; P.brow = 0.8; P.y += 0.07 * seg(x, 0.1, 0.4) - 0.09 * seg(b, 74.86, 74.98); P.lockSwing = [0.5 * (k - key(b - 0.06, [[74, 0.05], [74.2, 0.02], [74.36, -0.1], [74.53, -0.24], [74.7, -0.38], [74.87, -0.5], [75, -0.5]])), 0.05]; her(F, P);
    }
    // somebody's shadow with nobody over it, s metres on from p
    function shade(F, n, { p, yaw, s, flat = 0, sun, stride = 0.62, pose }) {
        const P = Folk.walk(Folk.stand(n, { p: [p[0] + Math.sin(yaw) * s, 0, p[2] + Math.cos(yaw) * s], yaw }), s, { stride }); pose?.(P); return Moves.shadow(F.people, n, P, { key: sun, Q: Folk.level(1), flat });
    }
    // Then the doors under the arcade. They come across the paving one behind the other, each goes
    // in under its arch, and there the light goes on. The last one is still applauding.
    // [who, which bay, metres to its arch at the cut]; nobody else is in the picture
    const HOMES = [['drum', 2, 0.85], ['bap', 1, 1.75], ['skittle', 3, 2.55], ['taper', 2, 3.6], ['top', 1, 5.1]], PACE = 1.9;
    const pane = (F, bay, u) => { // the window of a door; u 0 dark .. 1 lit, and what it throws on the floor
        const cx = -5.15 + 2.3 * (bay - 1), z = -10.25, s = F.people, C1 = EarlyCG.rgb('#8b6d92'), L = V.lerp(EarlyCG.rgb('#ffd98a'), EarlyCG.rgb('#fffdf0'), clamp(2 - u)); s.color(u > 0 ? L : C1).look(u > 0 ? { glow: 0.5 } : {}).quad([cx - 0.3, 1.2, z], [cx + 0.3, 1.2, z], [cx + 0.3, 1.72, z], [cx - 0.3, 1.72, z]);
        s.look({}); if (u > 0) F.ground.push(EarlyCG.soup().look({}).color('#ffd06f').quad([cx - 0.36, 0.006, -9.98], [cx - 0.62, 0.006, -9.2], [cx + 0.62, 0.006, -9.2], [cx + 0.36, 0.006, -9.98]));
    };
    function wall(F) {
        const b = F.bar, u = F.sb; F.cam = Film.cam(u, { eye: [[-0.3, [-6.35, 2.95, -1.6]], [1.3, [-6.2, 2.85, -2.2]]], at: [[-0.3, [-4.35, 0.2, -7.5]], [1.3, [-4.25, 0.25, -7.8]]], fov: 0.84 });
        Marks.town(F); Props.name(F); const sun = Look.at(b).keyDir, way = SUN + PI, st = F.st;
        HOMES.forEach(([n, bay, d], i) => {
            const arch = [-5.05 + 2.3 * (bay - 1), 0, -8.9], left = d - PACE * st; if (left < -1.4) return;
            shade(F, n, { p: V.add(arch, V.mul(S, d)), yaw: way, s: PACE * st, sun, stride: 0.85, pose: (q) => { if (n === 'top') swing(q, F.beat, 0.9); else { const w = 0.07 * Math.sin(F.beat * PI + i); q.tilt[2] += w; q.tilt[0] += 0.08; } } });
        });
        [[2, 75.25], [1, 75.5], [3, 75.75]].forEach(([bay, t]) => pane(F, bay, b < t ? 0 : 1 + clamp((b - t) / 0.1)));
        her(F, Tris.stand({ p: [0, -1.5, 0], yaw: PI }));
    }

    // ── 76 · his hands remember without him ────────────────────────────────────────────────
    // He has a hank of rope for what comes next and stands at the rim with his back to her. The
    // two necks meet in the middle of the picture, and the two hands on them change on the beat.
    const FRET = [0.82, 0.66, 0.76, 0.58], fretAt = (beat) => { const i = Math.floor(beat), g = (k) => FRET[((k % 4) + 4) % 4]; return mix(g(i - 1), g(i), E.io((beat - i) / 0.24)); };
    const CHORDS = [[0.74, 0.88, 0.78, 0.44], [0.86, 0.5, 0.88, 0.76], [0.44, 0.86, 0.6, 0.88], [0.86, 0.76, 0.42, 0.72]];
    const HIM = { p: [1.5, 0, 1.92], yaw: -0.98 }, SPLICED = ['#ffe2a0', '#fff0c8', '#ffd27a'];
    function neck(F) {
        const b = F.bar, x = F.beat, u = F.sb; F.cam = Film.cam(u, { eye: [[-0.3, [-2.42, 2.62, 4.0]], [2.3, [-2.16, 2.56, 3.86]]], at: [[-0.3, [0.86, 0.14, 0.86]], [2.3, [0.9, 0.16, 0.88]]], fov: 0.71 }); Marks.town(F); Props.name(F); purl(F);
        const T = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: -0.5 }), x, { amp: 0.7 }); T.hands.L = { grip: 'fret', x: fretAt(x) }; T.look = [0.2 * seg(b, 77.28, 77.34), 0.25]; her(F, T);
        // see: he sees what his hand is doing (77) · it does one more on 77.25 · there · here · and sits
        const see = seg(b, 77.0, 77.08), shock = seg(b, 77.25, 77.3), there = seg(b, 77.47, 77.53) * (1 - seg(b, 77.6, 77.65)), here = seg(b, 77.6, 77.65), sat = key(b, [[77.66, 0], [77.7, -0.05], [77.8, 1], [78, 1]]), down = seg(b, 77.68, 77.79), easy = 1 - see;
        const R = frame(HIM.p, [0, HIM.yaw, 0]), w = (v) => mp(R, v), W3 = (v) => EarlyCG.md(R, v), P = Folk.stand('quoin', { p: [...HIM.p], yaw: HIM.yaw }), bob = 0.5 - 0.5 * Math.cos(x * 2 * PI), q4 = ((x % 4) + 4) % 4, back = E.io((q4 - 2.6) / 0.5) * (1 - E.io((q4 - 3.55) / 0.45)) * easy;
        P.shift = [0.04 * Math.sin(x * PI / 2) * easy, 0]; P.y -= 0.03 * bob * easy; P.tilt = [-0.02 - 0.13 * back - 0.1 * bump(lin(b, 77.25, 77.45)), -0.16 * see + 0.16 * shock - 0.5 * there + 0.35 * here, -0.05 * Math.sin(x * PI / 2) * easy];
        P.look = [mix(mix(0.15, -0.9, see), 0.1, here) - 0.2 * there, mix(mix(0.25, -0.6, see), 0.05, Math.max(there, here))]; P.lid = mix(mix(0.62, 1, see), 1, shock); P.brow = mix(0.32 * easy, 0.55, shock); P.browLift = mix(mix(0.7, -0.2, see), 0.9, shock); P.mouth = mix(mix(0.35, 0, see), -0.45, shock); P.open = 0.5 * bump(lin(b, 77.25, 77.5));
        // the hank: from the fist at his hip up to the other hand, like hers and lower than his chin
        const E0 = [0.36, 0.7, 0.44], E1 = [-0.66, 1.06, 0.46], d = V.norm(V.sub(E1, E0)), up = V.norm(V.cross([0, 0, 1], d)), wide = up[1] < 0 ? V.mul(up, -1) : up, i = Math.floor(x), f = x - i, last = Math.min(x, 309), li = Math.floor(last), lf = Math.min(1, (last - li + (x >= 309 ? x - 309 : 0)) / 0.24);
        const ch = CHORDS[li % 4], cp = CHORDS[(li + 3) % 4], along = (fretAt(b < 77.25 ? x : 309 + Math.min(0.99, x - 309)) - 0.58) / 0.24, H = V.lerp(E0, E1, 0.52 + 0.42 * along);
        Splice.hold(P, 'R', w(H), { fingers: W3(V.norm(V.add([0, 0.16, 1], V.mul(d, 0.06)))), palm: W3(V.add(wide, [0, 0, -0.12])), local: [-0.004, 0.146, -0.06], curl: ch.map((c, k) => mix(cp[k], c, E.io(lf)) - 0.4 * bump(lf) * (c !== cp[k] ? 1 : 0)), thumb: 0.75, spread: 0.55, pole: [-0.9, -0.8, 0.05] });
        Splice.hold(P, 'L', w(E0), { fingers: W3([-0.1, 0.1, 1]), palm: W3(V.add(V.mul(d, 0.25), [-0.9, 0.25, 0])), local: [0, 0.16, -0.07], curl: 1, thumb: 0.9, pole: [1, -0.5, -0.5] });
        let Q = P; if (sat !== 0) {
            const Z = Gang.sit('quoin', { at: [...HIM.p], yaw: HIM.yaw, hang: false, beat: 0, press: 0.3 }); Z.y = 0.1; Z.look = P.look; Z.tilt = [-0.04, P.tilt[1], 0]; for (const k of ['lid', 'mouth']) Z[k] = P[k]; Z.brow = 0.5; Z.browLift = 0.6;
            for (const [k, s] of [['R', -1], ['L', 1]]) Z.hands[k] = { M: Tris.palm(w([s * 0.47, 0.1, 0.05]), W3([-s, -0.12, 0.12]), W3([0, -1, 0])), curl: k === 'L' ? 0.9 : 0.1, thumb: 0.2, pole: [s * 1.1, 0.2, -0.5] };
            Q = Moves.mix(P, Z, sat); const land = Math.exp(-Math.max(0, b - 77.8) * 22) * (b > 77.79 ? 1 : 0); Q.squash = (Q.squash ?? 1) * (1 - 0.14 * land); Q.y += 0.12 * bump(lin(b, 77.68, 77.79)); Q.look = [mix(Q.look[0], 0.75, seg(b, 77.86, 77.9)), mix(Q.look[1], 0.7, seg(b, 77.86, 77.9))];
        }
        Film.folk(F, 'quoin', Q);
        // six turns of real rope, and its end on the stones; let go, it is a heap at his feet
        const L = V.len(V.sub(E1, E0)), mid = V.lerp(E0, E1, 0.5), fall = lin(b, 77.68, 77.77), N = 44, sw = 0.012 * Math.sin(x * PI) * easy;
        for (let k = 0; k < 6; k++) {
            const l = L / 2 + 0.1 + 0.016 * ((k * 5) % 6), ww = 0.03 + 0.011 * k, zz = 0.02 * (((k * 7) % 5) / 2 - 1), pts = Array.from({ length: N + 1 }, (_, j) => { const a = (j / N) * 2 * PI + 0.5, c = Math.cos(a), sn = Math.sin(a), sag = 0.05 * (1 - Math.abs(c)) * (sn < 0 ? 1 : 0.2), q = V.add(V.add(V.add(mid, V.mul(d, c * l)), V.mul(wide, ww * sn - sag * (0.5 + 0.12 * k) + sw * sn)), [0, 0, 0.045 + zz + 0.012 * sn]);
                const lie = [-0.2 + Math.cos(a) * (0.2 + 0.012 * k), 0.014 + 0.012 * k, 1.0 + Math.sin(a) * (0.17 + 0.012 * ((k * 5) % 6))]; return w(fall > 0 ? [mix(q[0], lie[0], fall), mix(q[1], lie[1], fall * fall), mix(q[2], lie[2], fall)] : q); });
            for (const l of Splice.laid(pts, { r: 0.0105, lay: 0.1, width: 2.2 })) F.lines.path(l.pts, SPLICED[(SPLICED.indexOf(l.col) + k) % 3], l.w);
        }
        const tip = V.add(mid, V.add(V.mul(d, -L / 2 - 0.1), [0, 0, 0.05])), g = (v, y0) => [v[0], mix(v[1], y0, fall * fall), v[2]];
        for (const l of Splice.laid(Splice.curve([tip, V.add(tip, [0.07, -0.1, 0.02]), [0.55, 0.32, 0.5], [0.56, 0.03, 0.52], [0.7, 0.014, 0.62], [0.95, 0.014, 0.5], [1.05, 0.014, 0.2]].map((v) => w(g(v, 0.014))), 50), { r: 0.0105, lay: 0.1, width: 2.2 })) F.lines.path(l.pts, l.col, l.w);
    }

    // ── 78 · this load does not move ───────────────────────────────────────────────────────
    // d along the rope from the fountain to Plinth, f across it towards the sun and the lens
    const DIR = V.norm(V.sub(Chip.ROPE.b, Chip.ROPE.a)), D = V.norm([DIR[0], 0, DIR[2]]), FV = [-D[2], 0, D[0]], loc = (d, f, y = 0) => [D[0] * d + FV[0] * f, y, D[2] * d + FV[2] * f];
    // my own rope: the fountain's rim to the place where Plinth ends up sitting on it
    const R = { a: Chip.ROPE.a, b: [2.25, 0.15, 1.85] }, on = (s) => V.lerp(R.a, R.b, s), GOLD = '#ffe2a0';
    const MEN = ['plinth', 'lug', 'quoin', 'shim'], RA = loc(2.75, -0.32, 0.5), RB = loc(7.0, -0.32, 0.72), POP = 79.5, BACKWARDS = Math.atan2(-D[0], -D[2]);
    const heave = (n, i, beat) => { // the loop low on their waists, never across a face
        const P = Gang.heave(n, { rope: [RA, RB], p: loc(3.35 + 0.85 * i, -0.32), beat: beat - 312, per: 2, bare: n !== 'quoin', slip: 0.15, k: i, side: i % 2 ? -1 : 1 }), knot = V.lerp(RA, RB, clamp((V.dot(P.p, D) - 2.75 - 0.75) / 4.25));
        if (P.ropes) { P.ropes = []; Gang.noose(P, knot, { q: 0, y: n === 'plinth' ? 0.12 : 0.1 }); } return P;
    };
    const strand = (J, u) => { const L = [0]; for (let i = 1; i < J.length; i++) L.push(L[i - 1] + V.len(V.sub(J[i], J[i - 1]))); const l = u * L.at(-1); let i = 1; while (i < J.length - 1 && L[i] < l) i++; return V.lerp(J[i - 1], J[i], (l - L[i - 1]) / (L[i] - L[i - 1] || 1)); };
    function rope(F) {
        const b = F.bar, v = lin(b, POP, POP + 0.15), tug = Math.max(0, 1 - Math.min(...[78, 78.5, 79, 79.5].map((h) => (b >= h ? (b - h) / 0.3 : 9)))) * (v ? 0 : 1);
        F.cam = { eye: loc(-2.3, 1.85, 2.25), at: loc(2.1, -0.4, 0.06), fov: 0.72 }; Marks.town(F); Props.name(F);
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0], yaw: -0.75 }), F.beat, { amp: 0.6 }); P.look = [0.95, 0.35]; P.tilt[2] -= 0.05 * tug; P.shift[0] += 0.04 * tug;
        if (v > 0) { P.look = [0.1, 1]; P.brow = 0.5; P.tilt[0] -= 0.12 * E.io(v); P.lockSwing[1] += 0.12 * bump(v); } her(F, P);
        MEN.forEach((n, i) => {
            const H = heave(n, i, Math.min(F.beat, POP * 4 + 0.2)), w = lin(b, POP + 0.03, POP + 0.13 + 0.015 * i); if (w <= 0) return void Gang.show(F, H);
            const at = n === 'plinth' ? [R.b[0], 0, R.b[2]] : V.add([H.p[0], 0, H.p[2]], V.mul(D, 0.3)), Z = Gang.sit(n, { at, yaw: BACKWARDS, beat: F.beat, hang: false, bare: n !== 'quoin', k: i }), q = Moves.mix(H, Z, w * w); delete q.ropes; delete q.grips;
            const k = b - (POP + 0.13 + 0.015 * i); if (k > 0) { q.squash *= 1 - 0.16 * Math.exp(-k * 14) * Math.cos(k * 40); q.browLift = 0.6; q.brow = 0.6 * Math.exp(-k * 3); } q.open = 0.6 * bump(w); Film.folk(F, n, q);
        });
        // under her arms, round the solid; when it slips off it goes up over the curl and falls tight
        const r = Tris.rig(P), L = (x, z) => mp(r.body, [x, -0.16, z]), c = [L(-0.56, -0.43), L(-0.56, 0.43), L(0.56, 0.43), L(0.56, -0.43)], e = E.io(v * 1.15), end = V.lerp(RA, R.b, e);
        if (v < 1) for (const J of [[R.a, c[0], c[1], c[2], RA], [R.a, c[0], c[3], c[2], RA]]) { let q = null; for (let i = 0; i <= 40; i++) { const u = i / 40, p0 = strand(J, u), p1 = V.lerp(R.a, end, u), p = V.add(v ? V.lerp(p0, p1, e) : p0, [0, 1.25 * bump(v) * Math.sin(PI * u) ** 2, 0]); if (q) F.lines.line(q, p, GOLD, 2.2); q = p; } }
        else Chip.string(F.lines, R.a, R.b, { bellies: 1, amp: Chip.ring(F.t - T0(POP + 0.15), 0.12, 0.35), t: F.t });
        if (!v) F.lines.line(RA, RB, GOLD, 2.2);
    }

    // his triangle, drawn round in light: it must be seen in his hand and against the dusk
    const chip = (F, M) => { Chip.draw(F.people, M); const c = Chip.corners().map((p) => mp(M, p)).map((p) => V.add(p, V.mul(V.norm(V.sub(F.cam.eye, p)), 0.012))); for (let i = 0; i < 3; i++) F.lines.line(c[i], c[(i + 1) % 3], '#fff0c8', 2); };

    // ── 80 · it sings ──────────────────────────────────────────────────────────────────────
    const S0 = 0.07, IN = 80.25, OUT = 81;
    function shake(F, from, k) { // the thin town trembles with the rope: feet still, tops loose
        if (k < 1e-4) return; const s = Math.sin(F.frame * 2.4) * k, c = Math.cos(F.frame * 2.9) * k * 0.4;
        for (const L of ['still', 'cast']) for (let i = from[L]; i < F[L].length; i++) { const e = F[L][i]; F[L][i] = { s: e.s ?? e, M: mm([1, s, 0, 0, 0, 1, 0, 0, 0, c, 1, 0], e.M ?? [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]) }; }
    }
    const HERS = loc(1.22, -0.92, -1.5), LOOK = Math.atan2(FV[0], FV[2]); // she has come over to the rope, behind it like him
    const stool = (F) => Film.folk(F, 'plinth', Gang.sit('plinth', { at: [R.b[0], 0, R.b[2]], yaw: BACKWARDS, beat: F.beat, hang: false, bare: true }));
    function sings(F) {
        const b = F.bar, st = F.t - T0(IN), so = F.t - T0(OUT), lay = seg(b, IN - 0.12, IN) * (1 - seg(b, OUT, OUT + 0.08)), amp = b < IN ? 0 : (b < OUT ? 0.2 * (1 - Math.exp(-st * 6)) : 0.2 * Math.exp(-so / 0.5));
        F.cam = { eye: loc(-1.75, 2.0, 1.15), at: loc(-0.95, -0.7, 0.86), fov: 0.7 }; const from = { still: F.still.length, cast: F.cast.length }; Marks.town(F); Props.name(F); shake(F, from, amp * 0.09);
        const P = Folk.stand('quoin', { ...Chip.post(S0, { lean: 1, rope: R }) }); fist(P); if (lay > 0) Chip.lean(P, S0, { u: lay, rope: R });
        const g = b < 81.08 ? 0 : Film.path([[81.08, 0], [81.16, 1], [81.46, 1], [81.56, -1], [81.86, -1], [81.96, 0]], b); // who was that?
        P.look = [g, b < 81 ? -0.35 * seg(b, IN, IN + 0.1) : 0]; P.tilt[1] += 0.3 * g; P.browLift = Math.max(P.browLift ?? 0, 0.8 * seg(b, IN + 0.02, IN + 0.08)); P.brow = mix(P.brow, 0.35, seg(b, IN + 0.02, IN + 0.08)); Film.folk(F, 'quoin', P);
        Chip.string(F.lines, R.a, R.b, { bellies: 1, amp, t: F.t, width: 2.6, ghosts: 13, bend: lay > 0 ? [S0, [0, -0.02 * lay, 0]] : null }); stool(F);
        const T = Tris.play(Tris.stand({ p: HERS, yaw: LOOK }), F.beat, { amp: 0.3 }); T.y -= 0.3; her(F, T);
    }

    // ── 82 · two people play one rope ──────────────────────────────────────────────────────
    const NOTES = [82.5, 83.5, 83.75, 84, 84.25, 84.5, 84.75, 85.2], SPLIT = 83;
    function plays(F) {
        const b = F.bar, next = NOTES.find((n) => n > b), last = NOTES.filter((n) => n <= b).at(-1) ?? 60, to = (next - b) * 4, since = (b - last) * 4;
        F.cam = Film.cam(b, { eye: [[82, loc(-1.2, 1.6, 1.12)], [83, loc(-1.2, 1.55, 1.12)], [83.55, loc(0.3, 1.2, 0.72)], [83.72, loc(0.35, 1.2, 0.72)], [84.1, loc(-0.1, 3.95, 0.74)], [85, loc(-0.1, 3.95, 0.74)]], at: [[82, loc(-1.3, -0.7, 0.92)], [83, loc(-1.25, -0.7, 0.92)], [83.55, loc(0.42, -0.5, 0.5)], [83.72, loc(0.42, -0.5, 0.5)], [84.1, loc(-0.13, -0.7, 0.7)], [85, loc(-0.13, -0.7, 0.7)]], fov: 0.72 });
        const from = { still: F.still.length, cast: F.cast.length }; Marks.town(F); Props.name(F);
        const lastOf = Math.max(...NOTES.filter((n) => n <= b), 0), amp = lastOf ? Chip.ring(F.t - T0(lastOf), 0.14, 1.3) : 0; shake(F, from, amp * 0.05);
        const lean = seg(b, 84.65, 84.78), P = Folk.stand('quoin', { ...Chip.post(S0, { rope: R }) }); fist(P); P.tilt[0] -= 0.26 * lean + 0.24 * seg(b, 82.25, 82.35);
        let bend = null; if (b > 82.25) { const r = Chip.pluck(P, on(S0), { beat: to < 0.3 ? 50 - to : since, per: 50, s: S0 }); bend = r.bend;
            // eyes on the string; then along it, for on 83 it has done something he did not do
            const a = seg(b, 82.98, 83.06), z = seg(b, 84.62, 84.76); P.look = [mix(-0.5, 0.95, a), mix(-0.75, -0.25, a)]; P.browLift = Math.max(P.browLift ?? 0, 0.8 * a * (1 - z)); P.brow = mix(P.brow, 0.3, a); P.tilt[1] += 0.16 * a; P.lid = mix(P.lid ?? 1, 0.35, z); P.mouth = mix(P.mouth, 0.35, z); Film.folk(F, 'quoin', P); chip(F, r.M); } else { const M = Chip.fist(P, seg(b, 82, 82.2), { k: 'L', show: 0.85 }); P.look = [0.45, -0.75]; P.brow = mix(P.brow, 0.2, 0.7); Film.folk(F, 'quoin', P); chip(F, M); }
        const T = Tris.play(Tris.stand({ p: HERS, yaw: LOOK }), F.beat, { amp: 0.4 }); T.look = [0.4, 0.5]; T.y -= 0.07; Chip.touch(T, on(0.5), { k: 'R', u: seg(b, 82.7, 83) }); T.tilt[0] -= 0.13 * lean; T.lid = 1 - 0.6 * lean; her(F, T);
        Chip.string(F.lines, R.a, R.b, { bellies: 1, amp, t: F.t, bend, touch: seg(b, SPLIT, SPLIT + 0.08) }); stool(F);
    }

    // ── 85 · four backs ────────────────────────────────────────────────────────────────────
    function backs(F) {
        const b = F.bar; F.cam = { eye: [-0.3, 0.92, -4.7], at: [0.45, 0.8, 1.6], fov: 0.48 }; Marks.town(F, { skip: ['south'] }); const L = Look.at(b), dim = (c, k) => c.map((v) => v * k); F.style = { ambUp: dim(L.ambUp, 1.05), ambDn: dim(L.ambDn, 1.0) }; // dark against the dusk, their faces still to be read
        Props.name(F); purl(F, [5.6, 0, -5.2], -0.8);
        for (const n of FLAT) if (n !== 'taper') Film.folk(F, n, Folk.stand(n, { ...Marks.at(87)[n], p: [...Marks.at(87)[n].p] }));
        for (const [n, t] of [['quoin', 85.5], ['shim', 85.64], ['lug', 85.72], ['plinth', 85.8]]) {
            const m = Marks.at(87)[n], u = lin(b, t, t + 0.3), P = Folk.stand(n, { p: [...m.p], yaw: m.yaw + (n === 'plinth' ? -PI : PI) }); Moves.look(P, [0, 0.3, 0.6], { k: 1 - u });
            if (n === 'quoin' && u <= 0) { // the thing she is asking for, and what he does with it
                const M = Chip.fist(P, 1 - seg(b, 85.32, 85.46), { k: 'L', where: [0.66, 1.0, 0.46], show: 1.2 }); P.look = [mix(0.5, 0, seg(b, 85.2, 85.3)), -0.7 + 0.3 * seg(b, 85.2, 85.3)]; Film.folk(F, n, P); if (b < 85.45) chip(F, M); continue;
            }
            if (n === 'quoin') fist(P); if (n === 'lug' && u < 0.6) Moves.arm(P, 'R', { out: 0.05, fwd: 0.45, len: 0.9 }); Moves.turnAway(P, u, { by: PI });
            if (n === 'plinth' && b < 85.86) { const Z = Gang.sit(n, { at: [R.b[0], 0, R.b[2]], yaw: BACKWARDS, beat: F.beat, hang: false, bare: true }), w = seg(b, 85.62, 85.86); Film.folk(F, n, w > 0 ? Moves.mix(Z, P, w) : Z); continue; }
            Film.folk(F, n, P);
        }
        // he has got up from the end of the rope, and it goes down the hole
        const fall = Math.max(0, F.t - T0(85.66)); if (fall === 0) Chip.string(F.lines, R.a, R.b, { bellies: 1, amp: 0, t: F.t });
        else if (fall < 0.9) { let q = null; for (let i = 0; i <= 30; i++) { const s = (i / 30) * (1 - 0.9 * fall), p0 = V.add(on(s), V.mul(FV, -0.46 * Math.min(1, fall / 0.1))), p = [p0[0], p0[1] - 4.9 * fall * fall * (0.5 + Math.sin(PI * s)), p0[2]]; if (Math.hypot(p[0] - C[0], p[2] - C[2]) > W.r) p[1] = Math.max(0.02, p[1]); if (q) F.lines.line(q, p, GOLD, 2.2); q = p; } }
        const P = Tris.play(Tris.stand({ p: [0, -1.5, 0] }), F.beat, { amp: mix(0.4, 1, seg(b, 86.3, 86.9)) }), out = seg(b, 85, 85.25) * (1 - seg(b, 86.4, 86.9));
        if (out > 0) for (const [k, d] of [['R', -1], ['L', 1]]) { const r = Tris.rig(P), H = (k === 'R' ? r.armR : r.armL).H; P.hands[k] = { M: Chip.glide(H, Tris.palm([d * 0.8, 0.2, 0.45], [d * 0.35, 0.25, 1], [0, 1, 0]), out), curl: 0.1, thumb: 0.1, pole: [d, -0.6, 0] }; }
        P.look = [0, 0.7]; P.brow = 0.6; P.tilt[0] += 0.3 * out; P.y -= 0.1 * out; her(F, P);
    }

    Film.segment({
        id: 's11', from: 69, to: 87,
        shots: [[69, 'She sinks out of her own portrait'], [72, 'She waits for the applause'], [74, 'The shadows go home alone'], [75, 'To the foot of the wall'], [76, 'His hands remember'], [78, 'This load does not move'], [80, 'It sings'], [82, 'Two people play one rope'], [85, 'Four backs']],
        draw(F) { [sinks, waits, home, wall, neck, rope, sings, plays, backs][F.i](F); },
    });
})();
