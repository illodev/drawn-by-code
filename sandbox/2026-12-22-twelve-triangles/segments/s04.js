// Bars 0 to 8: the band comes in and the whole town with it. She catches the chip and strikes in
// one movement, the paving jumps ring after ring until it reaches the arches and shakes the people
// out of them; the square goes round, eight solids take a beat each, two cheeks meet, and four
// porters walk through the middle of it all under a stone table, in step with nobody.
Film.segment({
    id: 's04', from: 0, to: 8,
    shots: [[0, 'She catches it and strikes'], [2, 'The whole square goes round'], [4, 'Eight solids, eight dances'], [6, 'Taper lays her cheek on Bap\'s'], [7, 'The porters go through with a stone table']],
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
        function tris({ up = 0.42, hook = 1 } = {}) {
            const x = b - Math.floor(b), P = Tris.play(Marks.stand(0, 'tris'), b), h = up * 4 * x * (1 - x); P.y += h;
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
                eye: [[0, [-1.35, 0.72, 2.75]], [0.42, [-1.35, 0.72, 2.8]], [1.2, [-1.6, 1.3, 5.7]], [2.6, [-1.65, 2.5, 8.3]], [4.6, [0.1, 2.9, 9.0]], [8, [0.5, 1.9, 8.3]]],
                at: [[0, [-0.93, 1.66, 0.3]], [0.42, [-0.86, 1.5, 0.3]], [1.2, [-1.2, 1.35, -0.2]], [2.6, [-1.5, 1.1, -2.6]], [4.6, [0.35, 1.0, -3.4]], [8, [0.35, 1.35, -2.6]]], fov: 0.84,
            });
            Marks.town(F);
            const heavy = [], sec = (x) => Song.beat(Math.max(0, x)) - Song.beat(0), t = sec(b);
            // the porters: they were leaving, and they go on leaving, round the end of the bench
            for (const n of ['quoin', 'plinth', 'shim', 'lug']) {
                const m = Marks.at(0)[n], P = Gang.tote(n, { from: m.p, yaw: m.yaw - 0.45, beat: b, kind: 'stroll' }); heavy.push(P.p);
                Gang.show(F, P); if (P.pole) Gang.pole(F.people, ...P.pole);
            }
            // she: the chord throws her the highest, as far as the string of her leg lets her
            const u = clamp(b / 0.5), k = b < 0.5 || b > 2 ? 0 : (() => { const x = (b - 0.5) / 1.5; return 0.95 * 4 * x * (1 - x); })(), P = b < 2 ? Tris.play(Marks.stand(0, 'tris'), b) : tris();
            if (b < 2) { P.y += k; for (const f of ['R', 'L']) P.feet[f] = { ...P.feet[f], p: V.add(P.feet[f].p, [f === 'R' ? -0.1 * k : 0, k * 0.93, -0.1 * k]), pitch: 0.5 * k }; if (b > 0.5) Props.hook(P, 'L'); }
            if (u < 1) { const M = Chip.strike(P, u); Film.tris(F, P); Chip.draw(F.people, M, { edge: { lines: F.lines, eye: F.cam.eye } }); } else { Film.tris(F, P); Chip.strum(F.live, F.lines, P, { q: 0 }); }
            // out of every arch, turning
            for (const [n, [i, b0, via, to]] of Object.entries(OUT)) {
                if (n === 'taper' && b < 2.4) continue; // the pier she waits behind is somebody else's until then
                const x0 = ARCH(i), late = n === 'bap' || n === 'taper', side = late ? -1 : 1, x1 = x0 + side * 1.15, hid = x1 + (x1 + 1.2) * 0.095, n0 = late ? 6 : 16, b1 = late ? b0 + 4 : 8.4, v = clamp((b - b0) / (b1 - b0));
                const K = [[0, [hid, 0, -9.68]], [0.12, [x0 + side * 0.3, 0, -9.4]], [0.25, [x0, 0, -8.3]], [0.55, [via[0], 0, via[1]]], [1, [to[0], 0, to[1]]]], h = Math.atan2(to[0] - x0, to[1] + 8.3);
                const P = Moves.steps(Folk.stand(n), (w) => ({ p: Film.path(K, w), yaw: late ? h * ease(w) : side * (-1.4 * (1 - ease(w * 4)) + TAU * 1.5 * ease((w - 0.15) / 0.6) - TAU * 0.5 * 0) + (side * Math.PI + h * 0.4) * ease((w - 0.6) / 0.4) }), v, n0, { lift: 0.13, first: i % 2 ? 'L' : 'R' });
                const d = Math.hypot(P.p[0], P.p[2]), x = (t - sec(0.4) - d / 8.6) / 0.5, hop = x > 0 && x < 1 ? 0.45 * 4 * x * (1 - x) : 0; P.p[1] += hop; heavy.push([P.p[0], 0, P.p[2]]);
                if (n === 'taper') { const duck = E.bump(clamp((v - 0.05) / 0.45)); P.tilt = [0.55 * duck, 0, 0]; P.bend = { a: 0.5 * duck, at: 0.4, k: 1, dir: 0 }; }
                Object.assign(P, { mouth: 0.6, open: late ? 0 : 0.3, browLift: 0.8 }); Moves.arms(P, { out: 0.35 + (late ? 0.2 : 1.15) * ease(v * 4) + 0.7 * Film.pulse(b, 2, i % 2, 1.4) * ease(v * 4) }); Film.folk(F, n, P);
            }
            ripple(t - sec(0.4), { heavy: heavy.slice(0, 4) }); for (const [q, high] of [[2, 0.24], [4, 0.3], [6, 0.24]]) ripple(t - sec(q), { high, heavy, life: 0.4 });
        }

        // Two wheels: four people round her and six round the fountain, all the same step apart, so
        // that the wheels turn opposite ways and mesh like gears, one of these between two of those.
        const PITCH = 3.1, WHEELS = [{ c: [0.8, 0.4], out: 0, who: ['bell', 'top', 'egg', 'jug'], half: 0 }, { c: [Plaza.F[0], Plaza.F[2]], out: 1, who: ['pear', 'drum', 'bobbin', 'skittle', 'bap', 'taper'], half: 0.5 }];
        // where the i-th of a wheel is when it has gone s metres: hands to the neighbours' hands
        function onWheel(w, i, s) {
            const A = WHEELS[0].c, B = WHEELS[1].c, d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d), u = d.map((v) => (w ? -v : v) / l), n = [-d[1] / l, d[0] / l], N = WHEELS[w].who.length, r = (N * PITCH) / TAU, f = s / r + (TAU * (i + WHEELS[w].half)) / N;
            const q = [u[0] * Math.cos(f) + n[0] * Math.sin(f), u[1] * Math.cos(f) + n[1] * Math.sin(f)];
            return { p: [WHEELS[w].c[0] + q[0] * r, 0, WHEELS[w].c[1] + q[1] * r], yaw: Math.atan2(q[0], q[1]) + (WHEELS[w].out ? 0 : Math.PI) };
        }
        // The figure, the same for the ten: two beats running sideways with the arms out to the
        // next one, two beats turning once round with the arms up.
        function goesRound() {
            const w = F.u, az = mix(0.62, 0.02, w), d = mix(6.4, 6.0, w), c = [-0.8, 0.3, -1.3];
            F.cam = { eye: [c[0] + Math.sin(az) * d, mix(9.9, 9.3, ease(w)), c[2] + Math.cos(az) * d], at: c, fov: 0.9 };
            Marks.town(F); playing({ up: 0.7 });
            const st = (q) => Song.beat(b) - Song.beat(q), heavy = [];
            const beat = b - 8, speed = 0.95;
            WHEELS.forEach(({ who }, k) => who.forEach((n, i) => {
                const at = (q) => { const g = onWheel(k, i, speed * q), f = Math.floor(q / 4), z = q - 4 * f; return { p: g.p, yaw: g.yaw + (k ? -1 : 1) * TAU * (f + ease((z - 1.9) / 2.1)) }; };
                const P = Moves.steps(Folk.stand(n), (q) => at(-0.5 + q * 9), (beat + 0.5) / 9, 18, { lift: 0.12, first: i % 2 ? 'L' : 'R' }), z = ((beat % 4) + 4) % 4, up = ease((z - 1.6) / 0.6) * (1 - ease((z - 3.4) / 0.6)); P.y += 0.05 * Math.abs(Math.sin(TAU * b));
                P.tilt = [k ? 0.1 : 0.05, 0, 0]; Object.assign(P, { mouth: 0.55, open: 0.35 * up, browLift: 0.4 + 0.6 * up }); Moves.arms(P, { out: mix(1.5, 2.75, up), len: 0.99 }); Film.folk(F, n, P); heavy.push(P.p);
            }));
            // Purl, straight across both
            const a = [5, 0, 4.5], z = [-6, 0, 0], l = V.len(V.sub(z, a)), m = l * clamp((beat + 0.2) / 8.4), P = Purl.stand({ p: V.lerp(a, z, m / l), yaw: Math.atan2(z[0] - a[0], z[2] - a[2]) }); Purl.trot(P, m); Purl.wag(b); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t }); heavy.push(P.p);
            for (const q of [8, 12]) ripple(st(q), { high: 0.2, heavy, life: 0.44, speed: 7 });
        }

        // eight arches, eight solids, one a beat
        function eight() {
            const k0 = clamp(b - 16, 0, 7), k = k0 - (0.8 * Math.sin(TAU * k0)) / TAU, x = ARCH(k) + 0.12 * Math.max(0, b - 23);
            F.cam = { eye: [x - 0.25, 0.46, -5.36], at: [x, 0.93, -8.0], fov: 0.86 };
            Marks.town(F); F.her = Score.count(F.t);
            ['top', 'bell', 'egg', 'skittle', 'bobbin', 'jug', 'pear', 'drum'].forEach((n, i) => { if (Math.abs(ARCH(i) - x) > 3.6) return; Film.folk(F, n, Moves.dance(n, b + (n === 'jug' ? 1 : 0), { p: [ARCH(i), 0, i % 2 ? -7.55 : -8.05], yaw: 0 })); });
        }

        function cheeks() {
            const C = Moves.BOWCAM; F.cam = { eye: [...C.eye], at: [...C.at], fov: C.fov }; Marks.town(F); F.her = Score.count(F.t);
            const W = Moves.bow('fits', clamp((b - 24) / 2)); for (const n in W) Film.folk(F, n, W[n]);
            // the dance goes on outside the frame: only a shadow comes in, and stops at their feet
            Film.folk(F, 'bell', Moves.dance('bell', b, { p: [1.95, 0, -2.3], yaw: 0.5 }));
        }

        function table() {
            const w = F.u, C = Marks.CAM[8], left = (32 - b) * Gang.STRIDE;
            F.cam = Film.cam(w, { eye: [[0, [1.5, 0.55, 9.6]], [0.35, [1.35, 0.52, 8.4]], [0.75, [0.72, 0.42, 6.2]], [1, C.eye]], at: [[0, [1.7, 1.0, 4.5]], [0.35, [1.2, 1.0, 3.2]], [0.75, [0.1, 0.98, 1.0]], [1, C.at]], fov: C.fov });
            Marks.town(F); playing({ up: 0.42 * (1 - seg(w, 0.7, 0.98)), hook: 1 - seg(w, 0.75, 1) });
            const T = Marks.TABLE, p = [T.p[0] + left, 0, T.p[2]]; Props.table(F, { ...T, p });
            for (const n of ['quoin', 'plinth', 'shim', 'lug']) { const m = Marks.at(8)[n], P = Gang.under(n, { p: [m.p[0] + left, 0, m.p[2]], yaw: m.yaw, beat: b, top: T.top, disc: [p[0], p[2], 1.5], N: 2000 }); Gang.show(F, P); }
            for (const n of Score.CROWD) { const m = Marks.at(8)[n]; Film.folk(F, n, Moves.dance(n, b, { p: [...m.p], yaw: m.yaw, amp: n === 'bap' ? mix(0.35, 1, ease((b - 31.35) / 0.5)) : 1 })); } // Bap keeps his hand off her face until we are past him
            const m = Marks.at(8).purl, P = Purl.stand({ p: [...m.p], yaw: m.yaw }); Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t });
        }

        [strikes, goesRound, eight, cheeks, table][F.i]();
    },
});
