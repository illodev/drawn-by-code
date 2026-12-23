// Bars 0 to 8: the band comes in and the whole town with it. She catches the chip and strikes in
// one movement, the paving jumps ring after ring until it reaches the arches and shakes the people
// out of them; the square goes round her; we meet four of them, two beats each, the last one lights
// the lamp of the square; two cheeks meet, and four porters walk through the middle of it all under
// a stone table, in step with nobody. Cameras are moving when a shot starts and when it ends: the
// keys of every path go on past its two cuts.
Film.segment({
    id: 's04', from: 0, to: 8,
    shots: [[0, 'She catches it and strikes'], [2, 'The whole square goes round'], [4, 'The Top spins'], [4.5, 'The Jug pours himself'], [5, 'Bap lands as flat as a bun'], [5.5, 'Taper lights the lamp'], [6, 'Taper lays her cheek on Bap\'s'], [7, 'The porters go through with a stone table']],
    draw(F) {
        const { V, mp, mm, frame } = EarlyCG, { E, clamp, mix, seg, hash } = Film, b = F.beat, TAU = Math.PI * 2;
        const ARCH = (i) => Plaza.X0 + Plaza.BAY * (i + 0.5), ease = E.io;

        // ── the paving ─────────────────────────────────────────────────────────────────────
        // The slabs of Plaza.ground, one by one: { c: corners, m: middle, d: metres from her }.
        // What carries weight stays where it is: the well-head, the pot, the lamp, the bench, the case.
        const slabs = Film.memo('s04 slabs', () => {
            const g = Plaza.ground(), L = [], W = EarlyCG.ST * 3, still = [[Plaza.TREE, 0.75], [Plaza.LAMP, 0.6], [[-5.6, 0, 2.7], 1.45], [Plaza.CASE, 0.98]];
            for (let i = 0; i + 1 < g.n; i++) {
                const a = g.corners(i), e = g.corners(i + 1); if (a.some((p) => Math.abs(p[1]) > 1e-4) || Math.hypot(a[0][0] - Plaza.F[0], a[0][2] - Plaza.F[2]) < 2.04 || V.len(V.sub(a[2], e[1])) > 1e-6 && V.len(V.sub(a[0], e[0])) > 1e-6) continue;
                const c = [a[0], a[1], a[2], e[2]], m = [0, 1, 2].map((k) => c.reduce((s, p) => s + p[k], 0) / 4), o = i * W + 6; i++;
                if (still.some(([p, r]) => Math.hypot(m[0] - p[0], m[2] - p[2]) < r)) continue;
                L.push({ c, m, d: Math.hypot(m[0], m[2]), col: [g.d[o], g.d[o + 1], g.d[o + 2]], h: hash(L.length, 4) });
            }
            return L;
        });
        // a ring of slabs thrown up `st` seconds after the strike: it runs outwards from her at
        // `speed`; each slab goes up as one stone, tips outwards and falls back into its seat
        function ripple(st, { speed = 8.6, high = 0.5, life = 0.46, heavy = [] } = {}) {
            if (st <= 0) return;
            for (const s of slabs) {
                const T = life * (0.94 + 0.12 * s.h), x = (st - s.d / speed) / T; if (x <= 0 || x >= 1) continue;
                if (heavy.some((p) => Math.hypot(p[0] - s.m[0], p[2] - s.m[2]) < 0.62)) continue; // a porter holds his stone down
                const h = high * Math.exp(-s.d / 11) * 4 * x * (1 - x), a = 0.3 * Math.sin(TAU * x) * Math.min(1, h * 6), r = [s.m[0] / (s.d || 1), s.m[2] / (s.d || 1)], ca = Math.cos(a), sa = Math.sin(a), up = [-r[0] * sa, ca, -r[1] * sa], th = 0.1;
                const top = s.c.map((p) => { const q = V.mul(V.sub(p, s.m), 0.985), k = q[0] * r[0] + q[2] * r[1]; return [s.m[0] + q[0] + r[0] * k * (ca - 1), h + 0.012 + Math.abs(sa) * 0.35 + k * sa, s.m[2] + q[2] + r[1] * k * (ca - 1)]; }), low = top.map((p) => V.sub(p, V.mul(up, th)));
                F.loose.look({}).color('#6f4456'); const y = s.c.map((p) => [p[0], 0.004, p[2]]); F.loose.quad(y[0], y[1], y[2], y[3]);
                F.people.look({}).color(s.col).quad(top[0], top[1], top[2], top[3]);
                F.people.color(s.col.map((v) => v * 0.62)); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; if (low[i][1] < 0 && low[j][1] < 0 && h < 0.02) continue; F.people.quad(top[i], low[i], low[j], top[j]); }
            }
        }

        // ── Tris ───────────────────────────────────────────────────────────────────────────
        // Light has no weight: she bounces on every beat like a cork, on the string of one leg
        // whose foot is under the handle of the case. She is on the ground on the beat itself.
        function tris({ up = 0.42, hook = 1, yaw = 0 } = {}) {
            const x = b - Math.floor(b), P = Tris.play(Marks.stand(0, 'tris', { yaw }), b), h = up * 4 * x * (1 - x); P.y += h;
            const f = P.feet.R; P.feet.R = { ...f, p: [f.p[0] - 0.12 * h, f.p[1] + h * 0.92, f.p[2] - 0.1 * h], pitch: 0.5 * h };
            if (hook > 0) { const a = P.feet.L.p, pa = P.feet.L.pitch; Props.hook(P, 'L'); const q = P.feet.L; P.feet.L = { ...q, p: V.lerp(a, q.p, hook), pitch: pa * (1 - hook) }; } else P.feet.L = { ...P.feet.L, p: V.add(P.feet.L.p, [0, h, 0]) };
            return P;
        }
        const playing = (o) => { const P = tris(o); Film.tris(F, P); Chip.strum(F.live, F.lines, P, { q: 0 }); return P; };

        // ── the shots ──────────────────────────────────────────────────────────────────────

        // where everybody comes from (an arch) and where they run to, by way of; from which beat
        const OUT = {
            top: [0, 0.4, [-6.6, -4.2], [-1.95, 3.0]], bell: [1, 1.5, [-5.4, -6.0], [-5.15, -3.4]], egg: [2, 1.2, [-2.4, -6.3], [-0.35, -5.2]], skittle: [3, 0.8, [-0.1, -4.6], [0.7, -2.5]],
            bobbin: [4, 0.6, [3.35, -5.2], [3.5, 0.5]], jug: [5, 1.0, [5.7, -6.5], [5.2, 0.1]], pear: [6, 0.4, [6.9, -4.0], [2.95, 3.5]], drum: [7, 1.2, [8.3, -5.4], [7.2, -1.6]],
            taper: [5, 3.2, [4.2, -7.7], [3.5, -6.6]], bap: [0, 2.8, [-7.3, -7.2], [-7.0, -6.0]],
        };
        function strikes() {
            F.cam = Film.cam(b, {
                eye: [[-0.3, [-1.32, 0.72, 2.7]], [0, [-1.35, 0.72, 2.75]], [0.3, [-1.38, 0.74, 3.1]], [1.2, [-1.6, 1.3, 5.7]], [2.6, [-1.65, 2.5, 8.3]], [4.6, [0.1, 2.9, 9.0]], [8, [0.5, 1.95, 8.3]], [9.5, [0.62, 1.5, 7.9]]],
                at: [[-0.3, [-0.95, 1.68, 0.3]], [0, [-0.93, 1.66, 0.3]], [0.3, [-0.88, 1.46, 0.3]], [1.2, [-1.2, 1.35, -0.2]], [2.6, [-1.5, 1.1, -2.6]], [4.6, [0.35, 1.0, -3.4]], [8, [0.35, 1.32, -2.6]], [9.5, [0.35, 1.5, -2.3]]], fov: 0.84,
            });
            Marks.town(F, { skip: ['lamp'] }); lamp(false);
            const heavy = [], sec = (x) => Song.beat(Math.max(0, x)) - Song.beat(0), t = sec(b);
            // the porters: they were leaving, and they go on leaving, round the end of the bench
            for (const n of ['quoin', 'plinth', 'shim', 'lug']) {
                const m = Marks.at(0)[n], P = Gang.tote(n, { from: m.p, yaw: m.yaw - (n === 'plinth' ? 1.1 : n === 'quoin' ? 0.45 : 0.1), beat: b, kind: 'stroll' }); heavy.push(P.p);
                Gang.show(F, P); if (P.pole) Gang.pole(F.people, ...P.pole);
            }
            // she: the chord throws her the highest, as far as the string of her leg lets her
            const HIT = 0.32, u = clamp(b / HIT), k = b < HIT || b > 2 ? 0 : (() => { const x = (b - HIT) / (2 - HIT); return 0.95 * 4 * x * (1 - x); })(), P = b < 2 ? Tris.play(Marks.stand(0, 'tris'), b) : tris();
            if (b < 2) { P.y += k; for (const f of ['R', 'L']) P.feet[f] = { ...P.feet[f], p: V.add(P.feet[f].p, [f === 'R' ? -0.1 * k : 0, k * 0.93, -0.1 * k]), pitch: 0.5 * k }; if (b > HIT) Props.hook(P, 'L'); }
            if (u < 1) { const M = Chip.strike(P, u); Film.tris(F, P); Chip.draw(F.people, M, { edge: { lines: F.lines, eye: F.cam.eye } }); } else { Film.tris(F, P); Chip.strum(F.live, F.lines, P, { q: 0 }); }
            // out of every arch, turning
            for (const [n, [i, b0, via, to]] of Object.entries(OUT)) {
                if (n === 'taper' && b < 2.4) continue; // the pier she waits behind is somebody else's until then
                const x0 = ARCH(i), late = n === 'bap' || n === 'taper', side = late ? -1 : 1, x1 = x0 + side * 1.15, hid = x1 + (x1 + 1.2) * 0.095, n0 = late ? 6 : 16, b1 = late ? b0 + 4 : 8.4, v = clamp((b - b0) / (b1 - b0));
                const K = [[0, [hid, 0, -9.68]], [0.12, [x0 + side * 0.3, 0, -9.4]], [0.25, [x0, 0, -8.3]], [0.55, [via[0], 0, via[1]]], [1, [to[0], 0, to[1]]]], h = Math.atan2(to[0] - x0, to[1] + 8.3);
                const P = Moves.steps(Folk.stand(n), (w) => ({ p: Film.path(K, w), yaw: late ? h * ease(w) : side * (-1.4 * (1 - ease(w * 4)) + TAU * 1.5 * ease((w - 0.15) / 0.6)) + (side * Math.PI + h * 0.4) * ease((w - 0.6) / 0.4) }), v, n0, { lift: 0.13, first: i % 2 ? 'L' : 'R' });
                const d = Math.hypot(P.p[0], P.p[2]), x = (t - sec(0.22) - d / 8.6) / 0.5, hop = x > 0 && x < 1 ? 0.45 * 4 * x * (1 - x) : 0; P.p[1] += hop; heavy.push([P.p[0], 0, P.p[2]]);
                if (n === 'taper') { const duck = E.bump(clamp((v - 0.05) / 0.45)); P.tilt = [0.55 * duck, 0, 0]; P.bend = { a: 0.5 * duck, at: 0.4, k: 1, dir: 0 }; }
                Object.assign(P, { mouth: 0.6, open: late ? 0 : 0.3, browLift: 0.8 }); Moves.arms(P, { out: 0.35 + (late ? 0.2 : 1.15) * ease(v * 4) + 0.7 * Film.pulse(b, 2, i % 2, 1.4) * ease(v * 4) }); Film.folk(F, n, P);
            }
            ripple(t - sec(0.22), { heavy: heavy.slice(0, 4) }); for (const [q, high] of [[2, 0.24], [4, 0.3], [6, 0.24]]) ripple(t - sec(q), { high, heavy, life: 0.4 });
        }

        // Two wheels: six people round her, five places round the fountain (the fourth is Purl's), all
        // the same step apart, so that the wheels turn opposite ways and mesh like gears, one of these
        // between two of those. Nobody comes nearer to her than 1.6 m.
        const PITCH = 2.95, WHEELS = [{ c: [0.74, 0.9], out: 0, who: ['bell', 'top', 'egg', 'jug', 'skittle', 'drum'], half: 0 }, { c: [Plaza.F[0], Plaza.F[2]], out: 1, who: ['pear', 'taper', 'bobbin', 'purl', 'bap'], half: 0.5 }];
        // where the i-th of a wheel is when it has gone s metres: hands to the neighbours' hands
        function onWheel(w, i, s) {
            const A = WHEELS[0].c, B = WHEELS[1].c, d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d), u = d.map((v) => (w ? -v : v) / l), n = [-d[1] / l, d[0] / l], N = WHEELS[w].who.length, r = (N * PITCH) / TAU, f = s / r + (TAU * (i + WHEELS[w].half)) / N;
            const q = [u[0] * Math.cos(f) + n[0] * Math.sin(f), u[1] * Math.cos(f) + n[1] * Math.sin(f)];
            return { p: [WHEELS[w].c[0] + q[0] * r, 0, WHEELS[w].c[1] + q[1] * r], yaw: Math.atan2(q[0], q[1]) + (WHEELS[w].out ? 0 : Math.PI) };
        }
        // The figure, the same for the ten: two beats running sideways with the arms out to the
        // next one, two beats turning once round with the arms up.
        function goesRound() {
            // from her right hand side, so that the place where the wheels mesh is beside her and not behind
            const w = mix(-0.06, 1.06, F.u), az = mix(-0.5, -1.0, w), d = mix(5.9, 5.1, w), c = [0.55, 0.45, 0.6];
            F.cam = { eye: [c[0] + Math.sin(az) * d, mix(9.3, 8.1, w), c[2] + Math.cos(az) * d], at: c, fov: 0.9 };
            Marks.town(F, { skip: ['lamp'] }); lamp(false); playing({ up: 0.7, yaw: -0.4 });
            const st = (q) => Song.beat(b) - Song.beat(q), heavy = [];
            const beat = b - 8, speed = 0.95;
            WHEELS.forEach(({ who }, k) => who.forEach((n, i) => {
                if (n === 'purl') { const m = speed * beat, g = onWheel(k, i, m), h = onWheel(k, i, m + 0.02), P = Purl.stand({ p: g.p, yaw: Math.atan2(h.p[0] - g.p[0], h.p[2] - g.p[2]) }); Purl.trot(P, m); P.wag = Purl.wag(b); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t }); return void heavy.push(P.p); }
                const at = (q) => { const g = onWheel(k, i, speed * q), f = Math.floor(q / 4), z = q - 4 * f; return { p: g.p, yaw: g.yaw + (k ? -1 : 1) * TAU * (f + ease((z - 1.9) / 2.1)) }; };
                const P = Moves.steps(Folk.stand(n), (q) => at(-0.5 + q * 9), (beat + 0.5) / 9, 18, { lift: 0.12, first: i % 2 ? 'L' : 'R' }), z = ((beat % 4) + 4) % 4, up = ease((z - 1.6) / 0.6) * (1 - ease((z - 3.4) / 0.6)); P.y += 0.05 * Math.abs(Math.sin(TAU * b));
                P.tilt = [k ? 0.1 : 0.05, 0, 0]; Object.assign(P, { mouth: 0.55, open: 0.35 * up, browLift: 0.4 + 0.6 * up }); Moves.arms(P, { out: mix(1.5, 2.75, up), len: 0.99 }); Film.folk(F, n, P); heavy.push(P.p);
            }));
            for (const q of [8, 12]) ripple(st(q), { high: 0.2, heavy, life: 0.44, speed: 7 });
        }

        // ── the four we get to know ────────────────────────────────────────────────────────
        // Two beats each: a new body on the first, what only that body can do on the second. The one
        // we meet is always at the same place of the picture; two more dance behind.
        const lead = (at, eye, from, to, look = 0.95, fov = 0.8) => { const w = mix(-0.35, 1.35, F.u); F.cam = { eye: [at[0] + mix(from, to, w), eye[0], at[1] + mix(eye[1], eye[1] - 0.35, w)], at: [at[0] - 0.12 + mix(from, to, w) * 0.35, look, at[1]], fov }; Marks.town(F, { skip: ['lamp'] }); lamp(b >= 23); F.her = Score.count(F.t); };
        const back = (n, x, z, amp = 0.8, yaw = 0) => Film.folk(F, n, Moves.dance(n, b, { p: [x, 0, z], yaw, amp }));
        function top() { // she waits with her face to us, whips once round and is there on the beat
            const at = [-5.5, -5.9]; lead(at, [0.6, 3.5], -0.5, 0.05);
            const w = Film.path([[15.5, 15.94], [16.3, 16.06], [17, 17], [17.65, 17.05], [18.4, 17.5]], b), P = Moves.dance('top', w, { p: [at[0], 0, at[1]], yaw: 0.12 }), k = E.bump((b - 17) / 0.7); P.y += 0.05 * k; P.open = 0.25 + 0.4 * k; P.browLift = 0.5 + 0.5 * k; Film.folk(F, 'top', P);
            back('bell', -7.35, -8.0); back('egg', -3.0, -7.9);
        }
        function jug() {
            const at = [0.95, -6.1]; lead(at, [0.62, 3.5], -0.5, 0.05);
            const w = Film.path([[17.6, 19.0], [18.35, 19.14], [19, 20], [19.7, 20.2], [20.5, 20.7]], b), P = Moves.dance('jug', w, { p: [at[0] + 0.1, 0, at[1]], yaw: 0.1 }); Film.folk(F, 'jug', P);
            back('skittle', -0.75, -8.0); back('bobbin', 2.7, -7.8);
        }
        function bap() {
            const at = [3.4, -5.9]; lead(at, [0.6, 3.45], 0.72, 1.05, 0.98);
            Film.folk(F, 'bap', Moves.dance('bap', b, { p: [at[0], 0, at[1]], yaw: 0.1 })); back('drum', 1.4, -7.6);
        }
        // The lamp of the square: grey until Taper gives it light, on a beat, and with a ring of it.
        function lamp(on, flick = 1) {
            const q = Score.thing('lamp', F.t), key = !on ? 'dull' : flick > 0.7 ? 'lit' : 'low';
            F.cast.push(Film.memo('s04 lamp ' + key + q, (r) => {
                const m = Plaza.mesh('lamp', q), c0 = EarlyCG.rgb(Plaza.C.lamp), W = EarlyCG.ST; r.all(m); const c1 = EarlyCG.rgb(on ? (key === 'lit' ? '#fff3c4' : '#f0cf8c') : '#8d86a3');
                for (let v = 0; v < r.n * 3; v++) { const o = v * W; if (Math.abs(r.d[o + 6] - c0[0]) + Math.abs(r.d[o + 7] - c0[1]) + Math.abs(r.d[o + 8] - c0[2]) > 0.01) continue; for (let i = 0; i < 3; i++) r.d[o + 6 + i] = c1[i]; if (on) r.d[o + 9] = -0.8; }
            }));
        }
        const GLOBE = [Plaza.LAMP[0], 2.94, Plaza.LAMP[2]], POST = [6.15, 0, -5.95];
        // Taper with her light on a stick: one long reach, and on 23 the big one has it too
        function lights() {
            const w = mix(-0.35, 1.35, F.u); F.cam = { eye: [mix(5.95, 5.6, w), mix(0.6, 0.7, w), mix(-0.95, -1.3, w)], at: [5.0, 1.72, -6.2], fov: 0.84 }; Marks.town(F, { skip: ['lamp'] }); F.her = Score.count(F.t); lamp(b >= 23);
            const up = E.io((b - 21.5) / 1.4) * (1 - E.io((b - 23.3) / 0.75)), on = E.out((b - 23) / 0.5), hit = E.bump((b - 23) / 0.6), P = Folk.stand('taper', { p: [...POST], yaw: -0.1 });
            P.bend = { a: 0.62 * up + 0.1 * on, k: 1, at: 0.25, dir: -1.7 }; P.shift = [0.1 * up, 0]; P.y += 0.05 * up - 0.03 * hit; P.look = [mix(-0.85 * up, 0.05, on), mix(0.8 * up, -0.4, on)]; P.mouth = mix(0.35, 1, on); P.open = 0.35 * hit; P.browLift = 0.3 + 0.6 * Math.max(hit, up * 0.5); P.blink = E.bump((b - 23.62) / 0.22);
            const stand0 = [5.62, 1.12, -5.78], Q = V.add(GLOBE, [0.43, -0.04, 0.14]), d1 = V.norm([-0.42, 1, -0.1]), y = V.norm(V.lerp([0.02, 1, 0], d1, up)), o = V.lerp(stand0, V.sub(Q, V.mul(d1, 1.17)), up), X = V.norm(V.cross(y, [0, 0, 1])), M = EarlyCG.basis(X, y, V.cross(X, y), o);
            Folk.grab(P, 'R', V.add(mp(M, [0, -0.02, 0]), [0.055, 0, 0]), { fingers: [-0.1, 0.05, 1], palm: [-1, 0, 0], curl: 0.9, thumb: 0.8, pole: [-0.9, -0.7, -0.2] }); const hip = Folk.point(P, [0.15, 0.62, -0.2]); Folk.grab(P, 'L', hip, { fingers: [-0.9, 0.35, -0.1], palm: [0, 0.1, -1], curl: 0.35, pole: [1, -0.1, -0.7] });
            Film.folk(F, 'taper', P); Props.lantern(F, M);
            const Bq = Moves.look(Moves.dance('bap', b, { p: [3.35, 0, -5.9], yaw: 0.4, amp: 0.22 }), GLOBE, { k: 0.75 }); Bq.browLift = 0.5 + 0.5 * on; Film.folk(F, 'bap', Bq); back('pear', 7.95, -8.0, 0.7);
            const st = b - 23; if (st > 0 && st < 1) { const R = 0.36 + 1.5 * st ** 0.7, e = V.norm(V.sub(F.cam.eye, GLOBE)), x = V.norm(V.cross([0, 1, 0], e)), z = V.cross(e, x); F.lines.path(Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * TAU; return V.add(GLOBE, V.add(V.mul(x, Math.cos(a) * R), V.mul(z, Math.sin(a) * R))); }), '#fff0c2', 4 * (1 - st) + 0.6, true); }
        }

        // The hit of 59.45 falls in the middle of the hold, and all it does is press them together
        function cheeks() {
            const C = Moves.BOWCAM; F.cam = { eye: [...C.eye], at: [...C.at], fov: C.fov }; Marks.town(F, { skip: ['lamp'] }); F.her = Score.count(F.t);
            const st = F.t - 59.44, k = st < 0 ? 0 : E.out(st / 0.09) * (1 - E.io((st - 0.1) / 0.32)), hop = st > 0 ? E.bump((st - 0.02) / 0.26) : 0; lamp(true, st > 0.02 && st < 0.1 || st > 0.16 && st < 0.2 ? 0.5 : 1);
            const W = Moves.bow('fits', clamp((b - 24) / 2)), d = [-0.06 * k, -0.022 * k, 0]; W.taper.shift[0] += d[0]; W.taper.y += d[1]; W.bap.squash *= 1 - 0.075 * k; W.bap.shift[0] -= 0.018 * k; for (const v of Object.values(W.bap.against ?? {})) v.c = V.add(v.c, d); for (const n in W) W[n].mouth += 0.25 * k;
            Film.folk(F, 'taper', W.taper); Film.folk(F, 'bap', W.bap, { only: (p) => p !== 'hat' }); W.bap.y += 0.15 * hop; Film.folk(F, 'bap', W.bap, { only: (p) => p === 'hat' });
            Props.lantern(F, frame([7.45, 0.32, Plaza.Z + 0.36], [-0.2, 0, 0.04])); // her stick, against the wall
            // the dance goes on outside the frame: only a shadow comes in, and stops at their feet
            Film.folk(F, 'bell', Moves.dance('bell', b, { p: [1.95, 0, -2.3], yaw: 0.5 }));
        }

        // Four men, one step a beat, and the stone goes with their steps. The lens keeps the gap between
        // the first two and the last two open on her all the way, and sinks through it under the table.
        function table() {
            const st = Gang.step('arcade', b - 28), left = 4 * Gang.STRIDE - st.s, T = Marks.TABLE, p = [T.p[0] + left, 0, T.p[2]], dip = 0.02 * st.hit;
            F.cam = Film.cam(b, Marks.CAM[8].way); Marks.town(F); playing({ up: 0.42 * (1 - seg(b, 31, 31.95)), hook: 1 - seg(b, 31, 32) }); Props.table(F, { ...T, p, top: T.top - dip });
            ['quoin', 'plinth', 'shim', 'lug'].forEach((n) => { const m = Marks.at(8)[n], P = Gang.under(n, { from: [m.p[0] + 4 * Gang.STRIDE, 0, m.p[2]], yaw: m.yaw, kind: 'arcade', beat: b - 28, top: T.top - dip, disc: [p[0], p[2], 1.5], N: 2000 }); Gang.show(F, P); });
            for (const n of Score.CROWD) { const m = Marks.at(8)[n]; Film.folk(F, n, Moves.dance(n, b, { p: [...m.p], yaw: m.yaw })); }
            const m = Marks.at(8).purl, P = Purl.stand({ p: [...m.p], yaw: m.yaw }); P.wag = Purl.wag(b); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t });
        }

        [strikes, goesRound, top, jug, bap, lights, cheeks, table][F.i]();
    },
});
