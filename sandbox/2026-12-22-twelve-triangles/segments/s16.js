// Bars 121 to 125: the fifth haul. One man under one triangle, step by step across the restored
// town, with the whole of his strength; then from his hand to hers; and the square as it was at
// bar 2, one chord, and everybody has hands to clap with.
Film.segment({
    id: 's16', from: 121, to: 125,
    shots: [[121, 'Cross'], [123, 'He puts it in her hand'], [124, 'She strikes, and they have hands to clap with']],
    draw(F) {
        const { V, mp, mm, frame } = EarlyCG, { E, clamp, mix, seg, hash } = Film, b = F.beat, TAU = Math.PI * 2, ease = E.io;
        const T1 = 123 * 4, T2 = 124 * 4, edge = () => ({ edge: { lines: F.lines, eye: F.cam.eye } });
        // she, playing; k: how much of the play is left in her
        const tris = (amp = 1) => { const P = Tris.play(Marks.stand(121, 'tris'), b, { amp }); return P; };

        // her hand of light held up to him, open, as at bar 0; shut: its strokes close on what is in it
        const held = (T, shut) => ({ M: mm(Tris.rig(T).R, Tris.palm([-0.68, 1.12, 0.46], [-0.2, 1, 0.12], [-0.62, 0.05, 0.78])), curl: mix(0.08, 0.8, shut), thumb: mix(0.1, 0.9, shut), spread: 0.5 * (1 - shut), pole: V.lerp([-0.9, -0.7, 0.1], [-1, 0.2, 0.2], shut) });

        // ── one step a beat ────────────────────────────────────────────────────────────────
        function cross() {
            const QX = Marks.at(121).quoin.p[0]; F.cam = Haul.cam(5, F.bar, { zoom: 0.6, x: QX + 0.3 + (Haul.body(5, 123)[0] - QX) * 0.785 * (F.bar - 121) / 2 }); F.cam.at = V.add(F.cam.at, [0, -0.95 * V.len(V.sub(F.cam.at, F.cam.eye)) / Math.abs(F.cam.eye[2] - 1.1), 0]); F.style = Haul.style(5, F.bar); Marks.town(F); // close: one man, one triangle
            const u = F.bar - 121, T = tris(mix(1, 0.3, ease(u * 2))); Props.hook(T, 'L');
            const open = seg(F.bar, 122.35, 122.8); if (open > 0) T.hands.R = Chip.between(T, { ...T, hands: { ...T.hands, R: held(T, 0) } }, 'R', open); // she stops, and holds out her hand
            Film.tris(F, T); if (!open) Chip.lightHand(F.lines, T);
            // Quoin: bent as under the ball. What he has on his palms keeps trying to leave, and
            // he keeps getting himself under it
            // his steps are a fifth shorter than the haul's, so that he comes to rest beside her, not
            // in front of her; the shoes go with it, or they would slide
            const X0 = Marks.at(121).quoin.p[0], K = 0.785, [hx, z, yaw] = Haul.body(5, F.bar), x = X0 + (hx - X0) * K, P = Gang.bearer('quoin', { p: [hx, 0, z], yaw, beat: b, walk: false, h: 1 }); Haul.walk(P, 5, F.bar);
            P.p = [x, P.p[1], P.p[2]]; for (const f of ['R', 'L']) P.feet[f] = { ...P.feet[f], p: [P.feet[f].p[0], P.feet[f].p[1], P.feet[f].p[2] * K] };
            const f = b - Math.floor(b), k = Haul.hit(5, F.bar), away = E.bump(clamp((f - 0.12) / 0.8)); P.y -= 0.03 * k; P.tilt[0] += 0.16 + 0.05 * k; P.look = [0, -0.5 + 0.5 * away];
            const M = Chip.offer(P, { reach: 0.56 + 0.05 * away, high: 0.84 + 0.1 * away }), side = Math.floor(b) % 2 ? 1 : -1, c = Chip.org(M);
            // it stands over his palms like a leaf on edge, its painted side to us, and rocks
            const up = Chip.scl(Chip.face([0.5 * side * (away - 0.35) + 0.15 * Math.sin(F.t * 5), 1, 0.1], [-0.42 + 0.2 * Math.sin(F.t * 2.1), 0.2, 0.9], V.add(c, [0.05 + 0.06 * away, 0.13 + 0.12 * away, 0.03])), Chip.SIZE.hand * 1.25);
            Gang.sink(F, P); Film.folk(F, 'quoin', P); Chip.draw(F.people, up, edge());
            for (const n of [...Score.CROWD, 'plinth', 'shim', 'lug']) { const Q = Marks.stand(121, n); Q.brow = -0.1; Q.browLift = 0.6; Q.mouth = 0.45; Film.folk(F, n, Moves.look(Q, V.lerp([Q.p[0] + 3 * Math.sin(Q.yaw), 1.2, Q.p[2] + 3 * Math.cos(Q.yaw)], [x + 0.42, 1.1, z], ease(u * 2.5)), { k: ease(u * 2.5) })); }
            // Purl the other way
            const m = 0.84 * (b - 121 * 4), D = Purl.stand({ p: [8.9 - m * 0.993, 0, 1.93 - m * 0.12], yaw: Math.atan2(-0.993, -0.12) }); Purl.trot(D, m); Purl.wag(b); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t });
        }

        // ── from his hand to hers ──────────────────────────────────────────────────────────
        const SEAT = [-0.745, 1.225, 0.53];                                          // the middle of the triangle once she has it
        function gives() {
            const q = b - T1; F.cam = Film.cam(F.u, { eye: [[0, [-1.0, 0.3, 2.5]], [1, [-0.92, 0.26, 2.36]]], at: [[0, [-1.02, 1.3, 0.5]], [1, [-0.95, 1.32, 0.5]]], fov: 0.6 });
            Marks.town(F);
            const T = tris(0.25), off = ease((q - 1) / 1.6), yaw = 1.05, r = 0.56, C = [-1.22, 0, 0.52], Q = Gang.bearer('quoin', { p: [C[0] - Math.sin(yaw) * r, 0, C[2] - Math.cos(yaw) * r], yaw, beat: b, walk: false, h: mix(0.55, 0.1, off) });
            Q.look = [0.1 + 0.4 * off, 0.1]; Q.brow = mix(0.6, 0, off); Q.browLift = 0.9 * off; Q.mouth = mix(-0.4, 0.35, off); Q.open = 0;
            const bed = Chip.org(Chip.offer(Q, { reach: r, high: mix(0.86, 0.78, off) }));
            // it leaves his palms on the beat, turns once in the air between the two of them, and
            // stands up in the hand of light, which shuts on it
            const go = ease(q / 2.6), turn = Film.path([[0, 0], [0.7, TAU * 0.13], [1.0, TAU * 0.25], [1.25, TAU * 0.75], [1.5, TAU * 0.86], [2.3, TAU]], q), at = V.add(V.lerp(V.add(bed, [0, 0.15, 0]), SEAT, go), [0, 0.16 * E.bump(clamp(q / 2.7)), 0]), M = Chip.scl(Chip.face([-0.25 * (1 - go) - 0.2 * go, 1, 0.05 * go], [Math.sin(turn - 0.3 * go), 0, Math.cos(turn - 0.3 * go)], at), Chip.SIZE.hand);
            const hand = held(T, seg(q, 2.3, 3.0)); T.hands = { ...T.hands, R: hand }; let N = M;
            if (q > 3.5) { const T0 = tris(mix(0.25, 1, ease((q - 3.5) / 0.5))); N = Chip.strike(T0, clamp((q - 3.5) / 0.5), { hand, M }); Object.assign(T, T0); }
            Props.hook(T, 'L'); Film.tris(F, T); Film.folk(F, 'quoin', Q); Chip.draw(F.people, N, edge());
        }

        // ── the picture of bar 2 ───────────────────────────────────────────────────────────
        // the slabs of the paving, and a ring of them running out from her: as in bar 0
        const slabs = Film.memo('s16 slabs', () => {
            const g = Plaza.ground(), L = [], W = EarlyCG.ST * 3, still = [[Plaza.TREE, 0.75], [Plaza.LAMP, 0.6], [[-5.6, 0, 2.7], 1.45], [Plaza.CASE, 0.98]];
            for (let i = 0; i + 1 < g.n; i++) {
                const a = g.corners(i), e = g.corners(i + 1); if (a.some((p) => Math.abs(p[1]) > 1e-4) || Math.hypot(a[0][0] - Plaza.F[0], a[0][2] - Plaza.F[2]) < 2.04 || V.len(V.sub(a[2], e[1])) > 1e-6 && V.len(V.sub(a[0], e[0])) > 1e-6) continue;
                const c = [a[0], a[1], a[2], e[2]], m = [0, 1, 2].map((k) => c.reduce((s, p) => s + p[k], 0) / 4), o = i * W + 6; i++;
                if (still.some(([p, r]) => Math.hypot(m[0] - p[0], m[2] - p[2]) < r)) continue;
                L.push({ c, m, d: Math.hypot(m[0], m[2]), col: [g.d[o], g.d[o + 1], g.d[o + 2]], h: hash(L.length, 4) });
            }
            return L;
        });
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

        // the same lens over the same corner as at bar 2 (segments/s04.js), and the same two wheels
        // of people, four round her and six round the fountain
        const PITCH = 3.1, WHEELS = [{ c: [0.8, 0.4], who: ['bell', 'top', 'egg', 'jug'], half: 0 }, { c: [Plaza.F[0], Plaza.F[2]], who: ['pear', 'drum', 'bobbin', 'skittle', 'bap', 'taper'], half: 0.5 }];
        function onWheel(w, i, s) {
            const A = WHEELS[0].c, B = WHEELS[1].c, d = [B[0] - A[0], B[1] - A[1]], l = Math.hypot(...d), u = d.map((v) => (w ? -v : v) / l), n = [-d[1] / l, d[0] / l], N = WHEELS[w].who.length, r = (N * PITCH) / TAU, f = s / r + (TAU * (i + WHEELS[w].half)) / N;
            return [WHEELS[w].c[0] + (u[0] * Math.cos(f) + n[0] * Math.sin(f)) * r, 0, WHEELS[w].c[1] + (u[1] * Math.cos(f) + n[1] * Math.sin(f)) * r];
        }
        function clap() {
            const q = b - T2, st = Song.beat(b) - Song.beat(T2), w = F.u, az = mix(0.62, 0.52, w), d = 6.4, c = [-0.8, 0.3, -1.3], heavy = [];
            F.cam = { eye: [c[0] + Math.sin(az) * d, mix(9.9, 9.6, ease(w)), c[2] + Math.cos(az) * d], at: c, fov: 0.9 };
            // everything goes up by its weight, when the chord gets to it: she the highest
            const hop = (N, p, force = 1.5) => Gang.hop(N, st - Math.hypot(p[0], p[2] ?? p[1]) / 14, force), lift = (names, N, p) => { const h = hop(N, p); for (const n of names) F.cast.push({ s: Plaza.mesh(n, Score.thing(n, F.t)), M: frame([0, h, 0]) }); return h; };
            const well = ['column', 'basin', 'water', 'bowl'], tree = ['leaves', 'trunk', ...Plaza.ORANGES.map((_, i) => 'orange' + i)];
            Marks.town(F, { skip: [...well, 'leaves', 'trunk', 'orange*', 'lamp', 'knob*', 'jets'] });
            const h = lift(well, 2790, Plaza.F); lift(tree, 5060, Plaza.TREE); lift(['lamp'], 460, Plaza.LAMP); for (let i = 0; i <= Plaza.NB; i++) lift(['knob' + i], 126, [Plaza.X0 + Plaza.BAY * i, 0, Plaza.Z]);
            F.loose.within(frame([0, h, 0]), () => Plaza.jets(F.loose, F.t, Score.thing('jets', F.t)));
            const T = tris(1), up = Gang.hop(13, st, 0.8); T.y += up; T.feet.R = { ...T.feet.R, p: V.add(T.feet.R.p, [-0.12 * up, up * 0.95, -0.1 * up]), pitch: 0.4 * up }; Props.hook(T, 'L'); Film.tris(F, T); Chip.strum(F.live, F.lines, T, { q: 0 });
            const puts = (n, p, yaw, o = {}) => { const P = Folk.stand(n, { p, yaw }); if (o.path) Moves.steps(P, o.path, clamp(q / 4), 4, { lift: 0.07 }); const N = Folk.size(n, Score.folk(n, F.t)); heavy.push([...P.p]); P.p = [P.p[0], hop(N, P.p, 1.7), P.p[2]]; Moves.look(P, o.at ?? [0, 1.3 + up, 0], { k: o.k ?? 1 }); Moves.clap(P, b, { on: [2, 4], q: Score.folk(n, F.t).handR, reach: n === 'top' ? 0.22 : 0.36 }); Film.folk(F, n, P); };
            WHEELS.forEach(({ who }, k) => who.forEach((n, i) => { const path = (v) => { const p = onWheel(k, i, (k ? 0.45 : 0.75) + (k ? -0.1 : 0.2) * v); const o = { top: [0.2, -0.3], jug: [0.3, 0.55] }[n] ?? [0, 0]; p[0] += o[0]; p[2] += o[1]; return { p, yaw: Math.atan2(-p[0], -p[2]) }; }, g = path(0); puts(n, g.p, g.yaw, { path }); }));
            for (const [n, x, z] of [['plinth', 4.7, -1.75], ['shim', -3.9, 2.2], ['lug', 4.4, 0.75]]) puts(n, [x, 0, z], Math.atan2(-x, -z));
            puts('quoin', [-2.4, 0, 0.85], 1.15, { at: [0, 1.6, 0.9] });
            const D = Purl.stand({ p: [2.35, 0, 1.55], yaw: Math.PI + 0.55 }); D.p[1] = hop(780, [2.35, 0, 1.55], 1.7); Purl.wag(b); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t });
            ripple(st, { heavy, high: 0.42 });
        }

        [cross, gives, clap][F.i]();
    },
});
