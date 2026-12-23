// 5 · A NOSE, A HAND, A CURL (bars 8 to 25). Six people pay her, each in the way their own mesh
// can: a nose stretched into a spike, rings that slide off a body, a skirt that unzips into a
// ribbon, a curl that is shaken off, a bun broken like bread, an orange peeled in one strip. The
// triangles that leave are the ones that arrive: every quiet deal of the score is drawn here,
// with the score's own times (Film.planOf), and what is left over goes to its seat in the case.
Film.segment({
    id: 's05', from: 8, to: 25,
    shots: [[8, 'From under the load, the shoes stop'], [10, 'Bap pulls his nose and it reaches her'], [12, 'She smells for the first time'], [14, 'Taper gives her two eyes'], [16, 'The Top unwinds into boots'], [17, 'Purl shakes and loses a curl'], [18, 'Quoin’s hands join in without him'], [20, 'Bap breaks his bun in two and she has hands'], [22, 'An orange is peeled in one strip'], [24, 'The cheek does not fit']],
    setup() {
        const { V, frame, mm, mp, md, rgb, basis } = EarlyCG, { seg, path, mix, clamp, E, cen, hash } = Film, TAU = Math.PI * 2, io = E.io;
        const at = (n) => Song.beat(n), deal = (id) => Score.deals.find((d) => d.id === id), bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u)), lerp3 = (a, b, u) => V.lerp(a, b, u);
        const when = (bar) => Song.bar(bar); // the second of a bar, as the score counts it
        const inv = Moves.inv, org = (M) => [M[3], M[7], M[11]];

        // ── shared by every shot ───────────────────────────────────────────────────────────
        // the square; `as`: the second the score is asked for, while what somebody has just paid
        // is still in the air and not in the case (the jets keep the real time)
        function town(F, { skip = [], as = null } = {}) {
            if (as === null) return Marks.town(F, { skip });
            const G = Object.create(F); G.t = as; Marks.town(G, { skip: [...skip, 'jets'] }); Plaza.jets(F.loose, F.t, Score.thing('jets', F.t));
        }
        // a triangle that has come to rest in the case, as Props.heap draws them
        const rest = (F, i) => { const k = Props.coin(i); F.loose.color(k.col).look({ gloss: 0.14, single: 1 }).tri(k.c[0], k.c[1], k.c[2]).tri(k.c[0], k.c[2], k.c[1], 0, 0, 0, k.col.map((v) => v * 0.86)); };
        // the townspeople who only watch: at the foot of the arcade, where bar 25 wants them. A shot
        // names only the ones who stand clear of what changes hands
        function watch(F, names, { to = [0, 1.2, 0], amp = 0.35 } = {}) { for (const n of names) { const m = Marks.at(25)[n]; Film.folk(F, n, Moves.look(quiet(n, F.beat, m, amp), to, { k: 0.8 })); } }
        // their own dance, elbows in: they stand a metre apart
        function quiet(n, b, m, amp) { const P = Moves.dance(n, b, { p: [...m.p], yaw: m.yaw, amp }); if (n !== 'bell') P.hands = Folk.stand(n).hands; return P; }
        // Tris, weightless: she hangs over the ground by the foot in the handle of the case
        function floating(beat, { p = [0, 0, 0], yaw = 0, h = 0.1, amp = 0.6, ...o } = {}) {
            const P = Tris.play(Tris.stand({ p: [...p], yaw }), beat, { amp }); P.y += h + 0.03 * Math.sin(beat * 0.5 * Math.PI + 1);
            P.feet.R = { p: [-0.2, h * 0.9 + 0.05 + 0.02 * Math.sin(beat * Math.PI), 0.02], yaw: -0.2, pitch: 0.55 }; Object.assign(P, o); return Props.hook(P, 'L');
        }
        // her with the chip: every frame draws it once
        function tris(F, P, o = {}) { const r = Film.tris(F, P, o); if (P.hands.R.grip === 'strum') Chip.strum(F.live, F.lines, P, { q: r.Q.handR }); return r; }

        // a hand of the cast that pinches: the pads of thumb and first finger on a point
        const TIP = (() => { const s = -1; let p = [s * 0.078, 0.185, 0.006], a = 0.7 * 1.35; const l = 0.95; for (const [n, k] of [[0.075, 1.5], [0.055, 1.1], [0.04, 0]]) { p = [p[0], p[1] + Math.cos(a) * n * l, p[2] - Math.sin(a) * n * l]; a += 0.7 * k; } return V.lerp(p, [s * 0.105, 0.175, -0.115], 0.5); })();
        function pinch(P, k, q, { fingers, palm, ...o }) { const g = Folk.SPEC[P.who].handScale, M = Tris.palm([0, 0, 0], fingers, palm), d = md(M, V.mul(k === 'R' ? TIP : [-TIP[0], TIP[1], TIP[2]], g)); P.hands[k] = { M: [M[0], M[1], M[2], q[0] - d[0], M[4], M[5], M[6], q[1] - d[1], M[8], M[9], M[10], q[2] - d[2]], curl: [0.7, 0.74, 0.82, 0.9], thumb: 1, spread: 0.3, ...o }; return P; }

        // ── 8 to 10 · from under the load ──────────────────────────────────────────────────
        // Between two porters, on our belly. The dances run down one after another, a beat apart, and
        // each pair of shoes turns its toes to two feet of light. The load gives a little: they wait
        const STOPS = { drum: 34, bap: 35, jug: 35.5, top: 36, egg: 36.5, bell: 37, skittle: 37, pear: 37.5, taper: 38 };
        const PASS = { bobbin: { to: [-2.35, 2.35], t: [32.5, 36.6], end: 37.2 } };
        function shoes(F) {
            const b = F.beat, C = Marks.CAM[8], sag = 0.13 * E.back((b - 32.9) / 0.9), top = Marks.TABLE.top - sag, e = seg(b, 32, 35.2);
            F.cam = { eye: V.add(V.lerp(C.eye, [-0.08, 0.13, 5.42], e), V.mul([0.05, 0.02, -0.12], seg(b, 35, 40, E.io))), at: V.lerp(C.at, [0.27, 1.24, 0], e), fov: mix(C.fov, 1.13, e) };
            town(F); Props.table(F, { ...Marks.TABLE, top });
            for (const n of Score.CROWD) {
                const m = Marks.at(8)[n], w = PASS[n]; let P = Marks.pose(8, n, b);
                if (w) { // across the picture, right to left, one step a half beat
                    const d = V.sub([w.to[0], 0, w.to[1]], m.p), l = V.len(d), u = clamp((b - w.t[0]) / (w.t[1] - w.t[0])), go = Math.atan2(d[0], d[2]), W = Folk.walk(Folk.stand(n, { p: V.add(m.p, V.mul(d, u)), yaw: go }), l * u, { stride: l / 8 }), stop = Moves.look(Folk.stand(n, { p: [w.to[0], 0, w.to[1]], yaw: Math.atan2(-w.to[0], -w.to[1]) }), [0, 1.2, 0]);
                    P = u >= 1 ? Moves.mix(W, stop, seg(b, w.t[1], w.end)) : Moves.mix(P, W, seg(b, 32.1, 32.9));
                } else { const u = seg(b, STOPS[n] - 0.8, STOPS[n]); if (u > 0) P = Moves.mix(P, Moves.look(Folk.stand(n, { p: [...m.p], yaw: m.yaw }), [0, 1.2, 0]), u); }
                Film.folk(F, n, P);
            }
            for (const n of ['quoin', 'plinth', 'shim', 'lug']) {
                const m = Marks.at(8)[n], P = Gang.under(n, { p: [...m.p], yaw: m.yaw, beat: b, top, disc: [0, 5, 1.5], N: 2000 });
                if (n === 'quoin') {
                    // the shoe next to us comes up beside the other, and then it cannot help it: it is on
                    // the beat. After six of them he puts the other one on top
                    const L0 = P.feet.L, R0 = P.feet.R, c = seg(b, 32.4, 33.3), f = b - Math.floor(b), up = b > 33.3 && b < 38.35 ? E.io((f - 0.35) / 0.35) * (1 - clamp((f - 0.88) / 0.12) ** 2) : 0, over = seg(b, 38.0, 38.75, (x) => E.io(x)), tw = 0.13 * bump((b - 38.95) / 0.3) + 0.08 * bump((b - 39.45) / 0.25), k = 0.5 * up * (1 - over) + tw;
                    P.feet.L = { p: [mix(L0.p[0], 0.24, c), mix(L0.p[1], 0, c) + 0.09 * bump(c) + Folk.onToe(-k, 1.2), mix(L0.p[2], 0.34, c)], yaw: mix(L0.yaw, 0.1, c), pitch: mix(L0.pitch, 0, c) - k };
                    P.feet.R = { p: [mix(R0.p[0], 0.2, over), 0.158 * E.out(over * 1.6) + 0.17 * bump(over) + 0.09 * tw, mix(R0.p[2], 0.33, over)], yaw: mix(R0.yaw, 0.55, over), pitch: mix(R0.pitch, 0, over) - 0.35 * bump(over) - tw };
                }
                Gang.show(F, P);
            }
            const m = Marks.at(8).purl; Purl.draw(F.people, Object.assign(Purl.stand({ p: [...m.p], yaw: m.yaw }), { wag: Purl.wag(b) }), Score.n('purl', F.t), { t: F.t });
            tris(F, Marks.pose(8, 'tris', b));
        }

        // ── 10 to 12 · the nose ────────────────────────────────────────────────────────────
        // his round nose and his left cheek, drawn out into one spike: g 0 as they are .. 1 all of it
        // goes to the tip T. Every triangle: { c, col, s: how near the tip }, the tip's four last
        function spike(P, r, T, g) {
            const out = [], N = mp(r.head, [0, -0.03, 0]), C = mp(r.body, [0.3, 0.72, 0.53]), ax = V.norm(V.sub(T, N)), L = V.len(V.sub(T, N));
            const HX = md(r.head, [1, 0, 0]), X = V.norm(V.sub(HX, V.mul(ax, V.dot(HX, ax)))), Y = V.cross(ax, X), line = (s) => V.add(V.lerp(N, T, s), [0, -0.1 * g * L * s * (1 - s), 0]);
            const NM = mm(r.head, frame([0, -0.03, 0])), CM = mm(r.body, frame([0.3, 0.72, 0.53], [0, 0.5, 0]));
            const one = (soup, M, [rx, ry, rz], cheek) => {
                const I = inv(M);
                const warp = (p) => {
                    const q = mp(I, p), w = clamp(q[2] / rz), a = q[0] / rx, b = q[1] / ry, e = g * io(w * 2.2); if (e <= 0) return [p, 0];
                    const s = cheek ? 0.6 * w ** 1.6 : 0.1 + 0.9 * w ** 2.2, wide = Math.hypot(a, b) || 1, R = (cheek ? 0.115 : 0.082) * (1 - s) ** 0.75 * (cheek ? 1 : 1) + (s > 0.985 ? 0 : 0.012), k = Math.min(1, wide) / wide;
                    const mid = cheek ? V.lerp(V.add(C, V.mul(ax, s * L * 0.9)), line(s), io(s / 0.5)) : line(s);
                    return [V.lerp(p, V.add(mid, V.add(V.mul(X, a * k * R), V.mul(Y, b * k * R))), e), s * e];
                };
                for (let i = 0; i < soup.n; i++) { const v = soup.corners(i).map(warp); out.push({ c: v.map((x) => x[0]), col: Film.colorOf(soup, i), s: (v[0][1] + v[1][1] + v[2][1]) / 3, cheek }); }
            };
            one(Folk.piece('cheekL', P, 2, r), CM, [0.13, 0.12, 0.1], true); one(Folk.piece('nose', P, 2, r), NM, [0.07, 0.06, 0.084], false);
            return out.map((q, i) => ({ ...q, i })).sort((a, b) => a.s - b.s || a.i - b.i);
        }
        // He stands behind the case of the guitar, to the right; the spike goes over the case to her, so
        // his left side, the one that pays, is the side we see, and what is left over falls into it
        const N1 = deal('nose1'), HIM = [2.12, 0.62], HERS = 0.74;
        function noseCast(b) {
            const pull = E.io((b - 40.55) / 2.35), snap = b - Song.at(N1.t0), T = floating(b, { yaw: HERS + 0.05 * bump((b - 42) / 3), amp: 0.4, h: 0.1 });
            const back = snap > 0 ? Math.exp(-snap * 1.7) * Math.cos(snap * 4.4) : 0, hers = snap > 0 ? Math.exp(-snap * 2) * Math.cos(snap * 5) : 0, lean = seg(b, 42.2, 43), let1 = E.out(snap / 0.32); // it lets go in three frames, not in one
            T.tilt = [T.tilt[0] + (snap < 0 ? 0.12 * lean : mix(0.12, -0.16 * hers, let1)), T.tilt[1], T.tilt[2]]; T.look = [0.1, snap > 0.9 ? -1 : -0.35]; T.blink = bump((b - 45.6) / 0.22); T.brow = 0.35 * lean;
            const B = Folk.stand('bap', { p: [HIM[0] - 0.12 * pull, 0, HIM[1]], yaw: -1.22 });
            B.tilt = [snap < 0 ? mix(-0.06, 0.17, pull) : mix(0.17, 0.03 - 0.27 * back, let1), 0, 0]; B.y += 0.03 * pull;
            const cross = seg(b, 41, 42) * (1 - seg(b, 44.6, 45.2)); B.look = [0.15 * cross, -0.5 * cross]; B.mouth = mix(0.35, -0.35, pull * (snap < 0 ? 1 : 0)); B.brow = 0.6 * pull * (snap < 0 ? 1 : 0); B.open = snap > 0 ? 0.7 * bump(snap / 1.1) : 0; if (snap > 0) { B.mouth = mix(0, 0.9, seg(b, 45, 45.8)); B.browLift = mix(0.9, 0.5, seg(b, 45, 46)); B.blink = bump((b - 44.02) / 0.3) + bump((b - 46.3) / 0.22); }
            const tr = Tris.rig(T), base = mp(tr.body, [0, 0.16, 0.4]), apex = mp(tr.body, [0, 0.15, 0.57]); let r = Folk.rig(B); const from = mp(r.head, [0, -0.03, 0.1]);
            const tip = b < 43 ? V.lerp(from, base, pull * mix(0.97, 1, seg(b, 42.6, 43))) : V.lerp(base, apex, seg(b, 43.05, 43.7));
            const away = seg(b, 43.75, 43.98); // his hand has done; from there it only looks on
            if (snap < 0) { const d = V.norm(V.sub(base, from)); pinch(B, 'R', V.add(V.lerp(tip, from, b < 43 ? 0.06 : 0.12), [0.1 * away, -0.1 * away, -0.25 * away]), { fingers: V.add(d, [0, 0.35, 0.25]), palm: [0.35, -0.25, 1], round: 1.0, reach: 1.25, pole: [-0.4, -1, 0.3] }); r = Folk.rig(B); }
            else if (snap < 1) { const u = E.io(snap / 0.95), h = (LAST ??= noseCast(Song.at(N1.t0) - 0.01).B.hands.R), e = r.armR.H, c = V.add(V.lerp(org(h.M), org(e), u), [-0.12 * bump(u), 0.1 * bump(u), 0.18 * bump(u)]), M = glide(h.M, e, u); M[3] = c[0]; M[7] = c[1]; M[11] = c[2]; B.hands.R = { ...h, M, curl: h.curl.map((v) => mix(v, 0.25, u)), thumb: mix(1, 0.2, u), round: mix(1, 0, u) }; r = Folk.rig(B); }
            return { T, tr, B, r, tip, from, pull, snap };
        }
        function nose(F) {
            const b = F.beat, C = noseCast(b), { T, tr, B, r, tip, snap } = C;
            F.cam = Film.cam(b, { eye: [[40, [1.35, 1.2, 2.75]], [41, [1.25, 1.2, 2.8]], [43, [0.98, 1.24, 3.2]], [44, [0.95, 1.24, 3.2]], [45.2, [0.95, 1.15, 3.55]], [48, [0.88, 1.2, 3.35]]], at: [[40, [1.55, 1.12, 0.6]], [41, [1.35, 1.14, 0.55]], [43, [0.98, 1.25, 0.4]], [44, [0.97, 1.25, 0.4]], [45.2, [1.0, 1.02, 0.2]], [48, [0.85, 1.12, 0.2]]], fov: 0.8 });
            town(F, { as: snap >= 0 && b < 47.8 ? N1.t0 - 0.01 : null });
            const before = snap < 0; Film.folk(F, 'bap', B, { only: before ? (p) => p !== 'nose' && p !== 'cheekL' : null });
            if (before) {
                const S = spike(B, r, tip, seg(b, 40.35, 41.3)), her = Tris.part('nose', T, 1, { r: tr }), k = seg(b, 43.05, 43.7), out = F.people;
                S.forEach((q, i) => { const m = i - (S.length - 4); let c = q.c, col = q.col; if (m >= 0) { c = c.map((p, j) => V.lerp(p, her.corners(m)[j], k)); col = V.lerp(col, rgb(Tris.K.red), k); } out.color(col).look({}).tri(...c); });
            } else {
                // what is left springs back to his face, and while it does it falls to pieces from the
                // tip: seven handfuls, each from where the spike was at that moment
                const n = 196, S = back(b), when = (g) => 44.05 + 0.13 * g;
                for (let i = 0; i < n; i++) { const g = Math.floor((i / n) * 7), dep = when(g) + 0.1 * hash(i, 2), land = dep + 1.0 + 0.55 * hash(i, 4), at = (L) => L[L.length - 5 - i], k = Props.coin(i); if (b >= land) rest(F, i); else if (b >= dep) { const q = at(SNAP[g] ??= back(when(g))); Film.fly(F.air, q.c, k.c, q.col, k.col, (b - dep) / (land - dep), hash(i, 6), { lift: 0.42, side: [0, 0, 0.1], size: 0.75, scatter: 0.45 }); } else { const q = at(S); F.people.color(q.col).look({}).tri(...q.c); } }
            }
            tris(F, T);
        }
        let LAST = null; // his hand as it was when the spike broke
        const SNAP = []; // the spike as each handful left it
        function back(b) { const C = noseCast(b), u = E.out((b - 44) / 0.55), d = V.norm(V.sub(C.tip, C.from)); return spike(C.B, C.r, V.lerp(C.tip, V.add(C.from, V.mul(d, 0.34 + 0.05 * Math.sin(b * 26))), u), 1); }

        // ── 12 to 14 · she smells ──────────────────────────────────────────────────────────
        // moves her body, not her mark: world metres from where she stands
        const carry = (P, d) => { const c = Math.cos(P.yaw), s = Math.sin(P.yaw); P.shift = [P.shift[0] + d[0] * c - d[2] * s, P.shift[1] + d[0] * s + d[2] * c]; P.y += d[1]; return P; };
        function smell(F) {
            const b = F.beat, up = path([[49.5, 0], [50.1, 0.1], [51.5, 1], [52.8, 1], [54.7, 0.1], [56, 0.04]], b), sniffs = [48.35, 48.85, 49.35].reduce((a, x) => a + bump((b - x) / 0.3), 0), turn = seg(b, 48.5, 50.4), bliss = seg(b, 51.2, 51.7) * (1 - seg(b, 52.7, 53.2));
            F.cam = Film.cam(b, { eye: [[48, [0.75, 1.62, 2.1]], [49.4, [0.8, 1.52, 2.2]], [51.4, [0.75, 0.9, 3.85]], [54, [0.82, 0.98, 3.65]], [56, [1.0, 1.12, 3.05]]], at: [[48, [0.25, 1.5, 0.2]], [49.4, [0.45, 1.5, 0.2]], [51.4, [1.2, 1.45, 0.3]], [54, [1.18, 1.32, 0.3]], [56, [1.22, 1.2, 0.4]]], fov: 0.8 });
            const B = Folk.stand('bap', { p: [HIM[0], 0, HIM[1]], yaw: -1.22 }); B.look = [0.1, mix(0, 1, seg(b, 50.4, 51.2)) - 0.5 * seg(b, 53.4, 54.6)]; B.mouth = 0.9; B.browLift = mix(0.4, 1, up); B.tilt = [0.03 - 0.05 * up, 0, 0.03 * Math.sin(b * Math.PI / 2)]; B.blink = bump((b - 50.9) / 0.25); B.y -= 0.02 * (0.5 - 0.5 * Math.cos(b * TAU));
            // the nose goes first: whatever the box does, its point is a finger from the bun
            const T = floating(b, { yaw: mix(0.3, 0.66, turn), amp: 0.35, h: 0.1 }), breath = 0.04 * (bump((b - 51.45) / 0.45) + bump((b - 52.0) / 0.45) + bump((b - 52.5) / 0.45));
            T.tilt = [T.tilt[0] + 0.06 * sniffs + 0.62 * up - 0.14 * bump((b - 49.4) / 0.8), T.tilt[1], T.tilt[2] + 0.06 * Math.sin(b * 1.4) * up - 0.1 * up]; T.look = [0.3 * turn, mix(-1, 0.1, seg(b, 49.3, 49.7))]; T.lid = 1 - 0.62 * bliss; T.brow = 0.35 * bliss; T.blink = bump((b - 48.05) / 0.2);
            const bunAt = mp(Folk.rig(B).body, [0, 1.2, 0]), tip = mp(Tris.rig(T).body, [0, 0.15, 0.57]), side = V.norm([-1, 0.25, 0.4]); carry(T, V.mul(V.sub(V.add(bunAt, V.mul(side, 0.27 - breath)), tip), up)); T.feet.R = { p: [T.shift[0] - 0.24, 0.14 + 0.85 * up, T.shift[1] - 0.3 * up], yaw: -0.2, pitch: 0.7 };
            if (b > 52.0) { // he gives her a hand down: his palm under a hand of light, then his thumb over it
                const k = seg(b, 52.0, 52.8), g = seg(b, 52.8, 53.1), rT = Tris.rig(T), sh = rT.armL.sh, q = V.lerp([1.42, 1.5, 0.8], [1.12, 1.02, 0.62], seg(b, 53, 54.7)), h0 = rT.armL.H, to = V.sub(q, sh), d = V.norm(V.add(V.norm(to), [0, -0.1, 0]));
                T.hands.L = { M: glide(h0, Tris.palm(V.add(sh, V.mul(V.norm(to), Math.min(0.94, V.len(to)))), d, [0, -1, 0.1]), k), curl: 0.25 + 0.3 * g, thumb: 0.3 + 0.5 * g, pole: [0.4, -0.6, 0.6] };
                const H = Tris.rig(T).armL.H, c = mp(H, [0, 0.16, -0.055]), f = V.norm(V.add(V.mul(d, -1), [0, 0.25, 0])), gs = Folk.SPEC.bap.handScale, r0 = Folk.rig(B).armR.H, M = Tris.palm(V.sub(c, V.mul(f, 0.14 * gs)), f, [0, 1, 0.1]); B.hands.R = { M: glide(r0, M, k), curl: 0.15 + 0.45 * g, thumb: 0.2 + 0.7 * g, round: 0.95 * k, reach: 1.1, pole: [-0.5, -1, 0.2] };
            }
            // … and with the other he feels the place where his cheek was round, from the ear to the nose
            const pat = seg(b, 53.6, 54.3); if (pat > 0) { const r = Folk.rig(B), v = 0.05 * Math.sin((b - 54.3) * Math.PI) * pat, n = V.norm([0.62, 0.08, 0.78]), c = V.add([0.4 - v, 0.68, 0.6 + 0.4 * v], V.mul(n, 0.02)), f = V.norm(V.sub([-0.8, 0.28, 0.5], V.mul(n, V.dot([-0.8, 0.28, 0.5], n)))), M = Tris.palm(mp(r.body, V.sub(c, V.mul(f, 0.17))), md(r.body, f), md(r.body, V.mul(n, -1))); B.hands.L = { M: glide(r.armL.H, M, pat), curl: 0.1, thumb: 0.1, spread: 0.2, round: 0.9 * pat, reach: 0.95, pole: [1, -0.5, -0.1] }; }
            town(F); watch(F, ['bell', 'pear']); Film.folk(F, 'bap', B); tris(F, T);
        }

        // ── 14 to 16 · two rings ───────────────────────────────────────────────────────────
        const E1 = deal('eyes1'), LADY = [2.42, 0.12];
        // a hoop: a band of n sides on the frame M (y along its axis), radius r, w wide
        const hoop = (M, r, w, n, z = r) => Array.from({ length: 2 * n }, (_, i) => { const k = i >> 1, p = (a, h) => mp(M, [Math.sin((a / n) * TAU) * r, h * w, Math.cos((a / n) * TAU) * z]); return i % 2 ? [p(k, -0.5), p(k + 1, 0.5), p(k, 0.5)] : [p(k, -0.5), p(k + 1, -0.5), p(k + 1, 0.5)]; });
        function lady(b) {
            // she comes up again in three notches: a body of fourteen sides has corners in it
            const down = E.io((b - 56.2) / 3.0), nod = bump((b - 59.6) / 2.2), notch = [62.45, 62.95, 63.45].reduce((a, x) => a + E.back((b - x) / 0.32, 2.4), 0) / 3, k = down * (1 - notch), P = Folk.stand('taper', { p: [LADY[0], 0, LADY[1]], yaw: -1.12 });
            P.tilt = [0.34 * k + 0.08 * nod, 0, 0]; P.bend = { a: 1.0 * k + 0.52 * nod + 0.001, k: 0.95, at: 0.25, dir: 0 }; P.shift = [0, -0.18 * k]; P.y -= 0.06 * k; P.mouth = mix(0.4, 0.75, notch); P.browLift = 0.6 * k + 0.5 * bump((b - 63) / 1.4); P.look = [mix(0.2, 0, k), -0.4 * seg(b, 56, 56.5) + 0.2 * k]; P.blink = bump((b - 57.8) / 0.25) + bump((b - 63.62) / 0.22);
            return P;
        }
        function eyes(F) {
            const b = F.beat, P = lady(b), T = floating(b, { yaw: 0.66, amp: 0.35, h: 0.1 }), up = seg(b, 57, 59) * (1 - 0.7 * seg(b, 63.2, 63.8)), paid = F.t >= when(15);
            F.cam = Film.cam(b, { eye: [[56, [0.75, 0.7, 4.25]], [59, [0.85, 1.05, 3.75]], [61.6, [0.8, 1.42, 3.0]], [64, [0.95, 1.4, 3.35]]], at: [[56, [1.2, 1.55, 0]], [59, [1.05, 1.5, 0.1]], [61.6, [0.85, 1.55, 0.2]], [64, [1.05, 1.6, 0.2]]], fov: 0.84 });
            T.tilt = [T.tilt[0] - 0.24 * up, T.tilt[1], T.tilt[2]]; T.look = [0.45 * up, 0.8 * up]; T.blink = bump((b - 62.35) / 0.34) + bump((b - 62.95) / 0.34); if (F.t >= E1.t0) { const q = b - 62; T.squash = 1 + 0.05 * Math.exp(-q * 4) * Math.sin(q * 14); }
            town(F, { as: paid && b < 63.9 ? when(15) - 0.01 : null }); watch(F, ['pear', 'bobbin']); Film.folk(F, 'taper', P);
            if (paid) {
                const r = Folk.rig(P), tr = Tris.rig(T), her = Tris.part('eyes', T, 1, { r: tr }), pal = [rgb('#ffe08a'), rgb('#c9a24a'), rgb('#4b3768')];
                const on = (y) => { const S = Folk.spine(P, y, r), q = Math.min(2.04, y); return [S, Folk.radius('taper', q) * 1.09 + 0.018]; };
                for (const e of [0, 1]) if (F.t < E1.t0) {
                    const u = (b - 60 - 0.18 * e) / (1.82 - 0.18 * e), slide = E.in(clamp(u / 0.5)) , [M0, r0] = on(mix(1.15 - 0.2 * e, 2.16, slide)), v = E.io((u - 0.5) / 0.36), w = E.io((u - 0.84) / 0.16);
                    const s = e ? 1 : -1, C = mm(tr.body, frame([s * 0.235, 0.36, 0.42 + 0.35 * bump(v)], [Math.PI / 2, 0, 0])), G = v <= 0 ? M0 : v >= 1 ? C : glide(M0, C, v);
                    const H = hoop(G, mix(r0, 0.205, v), 0.09, 12), rot = (c, i) => { const j = (i < 12 ? 24 : 0) + e * 12 + (i % 12); return her.corners(j).map((q, a) => V.lerp(c[a], q, w)); };
                    H.forEach((c, i) => { const j = (i < 12 ? 24 : 0) + e * 12 + (i % 12); F.people.color(V.lerp(pal[0], Film.colorOf(her, j), w)).look({}).tri(...show(F, rot(c, i))); });
                }
                // the rest of what she pays goes the same way, over her head, and falls into the case
                let c0 = 196; for (let h = 0; h < 10; h++) {
                    const n = h < 7 ? 14 : 13, dep = 60.05 + 0.13 * h, off = dep + 1.0 + 0.05 * h, y0 = 1.9 - 0.19 * h, [M0, r0] = on(mix(y0, 2.14, E.in((b - dep) / (off - dep)))), col = pal[y0 > 1.34 ? 0 : y0 > 1.02 ? 1 : 2];
                    if (b < off) hoop(M0, r0, 0.06, n).forEach((c) => F.people.color(col).look({}).tri(...show(F, c)));
                    else { const u = b - off, A = hoop(M0, r0, 0.06, n), d = V.mul([M0[1], M0[5], M0[9]], 0.35); A.forEach((c, i) => { const land = 0.75 + 0.6 * hash(i, h), k = Props.coin(c0 + i); if (u >= land) rest(F, c0 + i); else Film.fly(F.air, c, k.c, col, k.col, u / land, hash(i, h + 5), { lift: 0.12, side: d, size: 0.8, scatter: 0.35 }); }); }
                    c0 += 2 * n;
                }
            }
            tris(F, T);
        }
        const glide = (A, B, u) => { const n = (M) => [0, 1, 2].map((k) => V.norm([M[k], M[4 + k], M[8 + k]])), a = n(A), c = n(B), y = V.norm(V.lerp(a[1], c[1], u)), z0 = V.lerp(a[2], c[2], u), z = V.norm(V.sub(z0, V.mul(y, V.dot(z0, y)))); return basis(V.cross(y, z), y, z, V.lerp(org(A), org(B), u)); };

        // ── strips: triangles that never let go of one another ─────────────────────────────
        // a way through space by its length: way(points)(d) → { p, t }, d metres from the first point
        function way(K, n = 72) {
            const Q = K.map((p, i) => [i, p]), pts = Array.from({ length: n + 1 }, (_, i) => path(Q, (i / n) * (K.length - 1))), L = [0]; for (let i = 1; i <= n; i++) L.push(L[i - 1] + V.len(V.sub(pts[i], pts[i - 1])));
            const f = (d) => { let i = 1; while (i < n && L[i] < d) i++; const u = (d - L[i - 1]) / (L[i] - L[i - 1] || 1), t = V.norm(V.sub(pts[i], pts[i - 1])); return { p: V.lerp(pts[i - 1], pts[i], u), t }; }; f.L = L[n]; return f;
        }
        // the j-th triangle of a zigzag band w wide that advances `adv` a triangle, starting at d
        const link = (at, d, j, adv, w, up) => { const c = [0, 1, 2].map((k) => { const q = at(d + k * adv), n = up(d + k * adv, q), s = V.norm(V.sub(n, V.mul(q.t, V.dot(n, q.t)))); return V.add(q.p, V.mul(s, ((j + k) % 2 ? 0.5 : -0.5) * w)); }); return c; };
        // … and the corners of a seat turned round to the ones nearest, so that nothing turns over
        const close = (c, q) => { let m = 1e9, o = q; for (const p of [q, [q[1], q[2], q[0]], [q[2], q[0], q[1]]]) { const d = p.reduce((a, x, i) => a + V.len(V.sub(x, c[i])), 0); if (d < m) { m = d; o = p; } } return o; };
        // paper has two faces and both are lit: a thin thing always shows the camera its front
        const show = (F, c) => (V.dot(V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0])), V.sub(F.cam.eye, c[0])) < 0 ? [c[0], c[2], c[1]] : c);
        const settle = (c, q, k) => { const o = close(c, q); return c.map((p, i) => V.lerp(p, o[i], k)); };
        // how many have landed, as a number that flows: L the seconds at which each one lands
        const fed = (L, t) => { if (t <= L[0]) return 0; if (t >= L[L.length - 1]) return L.length; let i = 1; while (L[i] <= t) i++; return i + (t - L[i - 1]) / (L[i] - L[i - 1] || 1) - 0; };
        // the seats of a quiet deal in the order in which the core fills them (Film.tris)
        function seats(id, P, r) { const d = deal(id), p = d.part, lo = Tris.part(p, P, d.a, { r }), hi = Tris.part(p, P, d.b, { r }), need = hi.n - lo.n, oh = Film.sorted(p, d.b, d.order, true); return { M: Film.planOf(d), seat: (i) => { const k = oh[Math.min(hi.n - 1, i + Math.floor((lo.n * i) / need))]; return { c: hi.corners(k), col: Film.colorOf(hi, k), k }; }, n: need }; }

        // ── 16 to 17 · the Top unwinds ─────────────────────────────────────────────────────
        const TOP = [-1.78, 0, 0.1], turnTop = (b) => 64 + path([[64, 0], [65, 1.1], [66, 2.7], [67, 3.65], [68, 4]], b);
        // she falls when the boots have made her heavy
        function booted(b) {
            const T = floating(b, { yaw: 0.2, amp: 0.4, h: 0.1 }), out = seg(b, 66.02, 66.5), fall = E.in((b - 66.72) / 0.28), lift = seg(b, 66.35, 66.7), st = b - 67;
            const H = T.feet.L, home = { p: [0.33, 0, 0.14], yaw: 0.3, pitch: 0 }, u = out;
            T.feet.L = u <= 0 ? H : { p: [mix(H.p[0], home.p[0], u), mix(H.p[1], 0, u) + 0.2 * bump(u) + 0.3 * lift * (1 - fall), mix(H.p[2], home.p[2], u)], yaw: mix(H.yaw, home.yaw, u), pitch: 0.6 * bump(u) - 0.35 * lift * (1 - fall) };
            const R0 = T.feet.R; T.feet.R = { p: [mix(R0.p[0], -0.3, lift), mix(R0.p[1], 0, fall), mix(R0.p[2], 0.02, lift)], yaw: mix(R0.yaw, -0.3, lift), pitch: mix(R0.pitch, 0, Math.max(lift * 0.6, fall)) };
            T.y = mix(T.y + 0.08 * lift, Tris.B.y, fall); if (st > 0) { const k = Math.exp(-st * 4) * Math.cos(st * 9); T.squash = 1 - 0.13 * k; T.y -= 0.05 * k; }
            T.look = [0.1, mix(-0.2, -1, seg(b, 65.3, 65.8)) + 0.9 * seg(b, 67.25, 67.5)]; T.blink = bump((b - 66.98) / 0.3); T.brow = 0.4 * lift * (1 - fall); return T;
        }
        function boots(F) {
            const b = F.beat, t = F.t, T = booted(b), tr = Tris.rig(T), P = Moves.dance('top', turnTop(b), { p: [...TOP], yaw: 0, amp: 1 });
            F.cam = Film.cam(b, { eye: [[64, [-0.35, 0.62, 4.0]], [65.4, [-0.2, 0.42, 3.8]], [66.8, [-0.08, 0.15, 3.25]], [68, [-0.12, 0.22, 3.55]]], at: [[64, [-0.32, 1.0, 0]], [65.4, [-0.28, 0.92, 0]], [66.8, [-0.24, 0.9, 0]], [68, [-0.32, 0.98, 0]]], fov: 0.84 });
            const st = b - 67, dip = st > 0 ? 0.024 * (1 - 0.5 * seg(b, 67.5, 68)) : 0; if (dip) { const M = frame(T.p, [0, T.yaw, 0]); Gang.slab(F, mp(M, [0.33, 0, 0.22]), dip); T.feet.L.p[1] -= dip; }
            const paid = b >= 65, G = [seats('legs1', T, tr), seats('boots1', T, tr)];
            town(F, { as: paid && b < 67.95 ? at(64.9) : null }); Film.folk(F, 'top', P);
            if (paid) {
                // her widest part comes off as three bands, one above the other: they stay round her, on
                // her slope, until their turn comes, and the end runs off at her side towards Tris
                const pink = [rgb('#e0607e'), rgb('#f6e6c6')], plum = [rgb('#8c3f63'), rgb('#e9a7a0')], Bd = Folk.rig(P).body, ax = V.norm([Bd[1], Bd[5], Bd[9]]), O = org(Bd), X = V.norm(V.sub([1, 0, 0], V.mul(ax, ax[0]))), Z = V.cross(X, ax);
                const rim = (a, y, g = 0.03) => { const R = Folk.radius('top', y) + g; return V.add(V.add(O, V.mul(ax, y * P.squash)), V.add(V.mul(X, Math.sin(a) * R), V.mul(Z, Math.cos(a) * R))); }, wind = (a, y, turns) => Array.from({ length: Math.round(turns * 18) }, (_, i) => rim(a - (i / 18) * TAU, y));
                const lie = (off, y) => (d, q) => { const k = seg(d, off - 0.35, off + 0.1); if (k <= 0) return [0, 1, 0]; const e = V.sub(q.p, V.add(O, V.mul(ax, V.dot(V.sub(q.p, O), ax)))), sl = (Folk.radius('top', y + 0.04) - Folk.radius('top', y - 0.04)) / 0.08; return V.lerp([0, 1, 0], V.norm(V.add(ax, V.mul(V.norm(e), sl))), k); };
                // two of them, one a leg: legs first, then boots, each from the hip down
                for (const side of [-1, 1]) {
                    const l = tr.legs[side < 0 ? 0 : 1], o = tr.legs[side < 0 ? 1 : 0], mine = []; for (const g of G) for (const f of g.M) { const q = g.seat(f.seat), c = cen(q.c); if (near(c, l) < near(c, o)) mine.push({ ...q, land: f.land }); }
                    const L = mine.map((q) => q.land), n0 = fed(L, t), head = (1 - E.io((b - 65) / (Song.at(L[0]) - 65))), front = V.lerp(l.hip, l.a, clamp(0.35 + n0 / 40)), y = side < 0 ? 0.6 : 0.7, AW = 1.25;
                    const K = []; for (let i = 0; i <= 14; i++) { const v = i / 14, a = -side * v * TAU * 1.3 + 1.2, R = mix(0.1, 0.24, v); K.push(V.add(V.add(front, [0, 0.05 * v, 0]), [Math.sin(a) * R, 0.02, Math.cos(a) * R])); }
                    const S = rim(AW, y); for (const v of [0.35, 0.7]) K.push(V.add(V.lerp(K[14], S, v), [0, 0.1 * Math.sin(Math.PI * v), 0.16])); const at2 = way([...K, ...wind(AW, y, 2)], 220), free = way(K.concat([S]), 80).L, adv = 0.062, up = lie(free, y);
                    mine.forEach((q, j) => { if (t >= q.land) return; const d = free * head + (j - n0) * adv, k = E.io(1 - (j - n0) / 7) * (1 - head), c = link(at2, Math.min(at2.L - 0.2, d), j, adv, 0.098, up); F.air.color(V.lerp(pink[j % 2], q.col, k)).look({ gloss: 0.25 }).tri(...show(F, settle(c, q.c, k))); });
                }
                // the third, what is left over, goes round behind the two of them and into the case
                const n = 168, i0 = 470, land = (i) => at(65.9 + 1.9 * (i / n)), L = Array.from({ length: n }, (_, i) => land(i)), n0 = fed(L, t), head = 1 - E.io((b - 65.05) / 0.85), AW = 2.4, y = 0.79, W = way([[1.42, 0.32, -0.35], [1.24, 0.95, -0.7], [0.5, 1.12, -1.15], [-0.6, 0.92, -1.0], ...wind(AW, y, 2)], 220), free = way([[1.42, 0.32, -0.35], [1.24, 0.95, -0.7], [0.5, 1.12, -1.15], [-0.6, 0.92, -1.0], rim(AW, y)], 60).L, up = lie(free, y);
                for (let i = 0; i < n; i++) { if (t >= L[i]) { rest(F, i0 + i); continue; } const d = free * head + (i - n0) * 0.062, k = E.io(1 - (i - n0) / 6) * (1 - head), q = Props.coin(i0 + i), c = link(W, Math.min(W.L - 0.2, d), i, 0.062, 0.098, up); F.air.color(V.lerp(plum[i % 2], q.col, k)).look({ gloss: 0.25 }).tri(...show(F, settle(c, q.c, k))); }
            }
            if (st > 0 && st < 1.0) { const R = 0.45 + 2.6 * st ** 0.75, M = mp(frame(T.p, [0, T.yaw, 0]), [0.2, 0.012, 0.15]); F.lines.path(Array.from({ length: 72 }, (_, i) => [M[0] + Math.sin((i / 72) * TAU) * R, 0.012, M[2] + Math.cos((i / 72) * TAU) * R]), '#fff0c2', 4.2 * (1 - st) + 0.8, true); }
            tris(F, T);
        }
        const near = (c, l) => { const ab = V.sub(l.a, l.hip), u = clamp(V.dot(V.sub(c, l.hip), ab) / V.dot(ab, ab), 0, 1.4); return V.len(V.sub(c, V.add(l.hip, V.mul(ab, u)))); };

        // ── 17 to 18 · the curl ────────────────────────────────────────────────────────────
        function curl(F) {
            const b = F.beat, T = Tris.play(Tris.stand({ yaw: 0.3 }), b, { amp: 0.6 }), got = clamp((b - 71) / 0.75), hit = b - 71.5;
            // on the paving with the boots; then up, as the shake goes through her, to where a curl can fly
            F.cam = Film.cam(b, { eye: [[68, [0.72, 0.13, 2.35]], [69, [0.74, 0.2, 2.45]], [70.6, [0.9, 0.7, 3.35]], [72, [0.84, 0.95, 3.62]]], at: [[68, [0.72, 0.55, 0]], [69, [0.72, 0.62, 0]], [70.6, [0.62, 1.08, 0]], [72, [0.6, 1.16, 0]]], fov: 0.84 });
            const m = 1.05 * (1 - seg(b, 67.2, 68.75)), D = Purl.stand({ yaw: -1.95 }); D.wag = Purl.wag(b) * (1 - seg(b, 68.7, 69)); if (m > 0) Purl.trot(D, -m); const k = seg(b, 68.2, 68.75) * (1 - seg(b, 69.3, 70)); Purl.sniff(D, k, b); D.p = [1.02 + 0.93 * m, 0, 0.8 + 0.37 * m]; Purl.shake(D, (b - 69) / 3);
            const gone = seg(b, 70.85, 71.05); if (gone > 0) { D.head = D.head.map((v, i) => mix(v, [-0.42, 0.1, 0.1][i], gone)); D.lid = mix(D.lid, 1, gone); D.look = [mix(D.look[0], 0.2, gone), mix(D.look[1], 1, gone)]; D.brow = mix(D.brow, 1, gone); D.y += 0.03 * bump((b - 71.5) / 0.4); }
            T.look = [mix(0.7, 0.35, seg(b, 71, 71.3)), mix(-0.9, 0.95, seg(b, 71.0, 71.3))]; T.tilt = [T.tilt[0] + 0.1 * seg(b, 68, 68.6) * (1 - seg(b, 70.8, 71.1)), T.tilt[1], T.tilt[2]]; if (hit > 0) { T.squash = 1 - 0.1 * Math.exp(-hit * 5) * Math.cos(hit * 12); T.brow = 0.5; } T.blink = bump((b - 69.7) / 0.25);
            town(F); watch(F, ['jug']); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t }); if (b >= 71 && got < 1) Purl.spring(F.live, D, T, got); tris(F, T, { only: b >= 71 && got < 1 ? (p) => p !== 'lock' : null });
        }

        // ── 18 to 20 · his hands ───────────────────────────────────────────────────────────
        function splice(F) {
            const b = F.beat, W = Splice.pose(b, { stop: seg(F.bar, 19, 19.9, (x) => x) }), T = Tris.play(Tris.stand({ yaw: -0.25 }), b, { amp: 1 });
            // ten fingers and a rope in front, two hands of light and a guitar behind, and one time for
            // both. When he hears it we have come round to his face
            F.cam = Film.cam(b, { eye: [[72, [-5.35, 1.18, 5.75]], [74, [-5.3, 1.17, 5.62]], [76, [-4.75, 1.13, 4.5]], [77.9, [-4.08, 1.1, 4.12]], [80, [-3.95, 1.08, 4.02]]], at: [[72, [-4.45, 1.12, 2.85]], [74, [-4.42, 1.11, 2.75]], [76, [-4.75, 1.05, 2.7]], [77.9, [-5.0, 1.04, 2.7]], [80, [-5.05, 1.04, 2.72]]], fov: [[72, 1.0], [74, 0.97], [76, 0.78], [80, 0.76]] });
            // the ones who have paid, and the ones who are thinking about it, where bar 25 will find
            // them: all of them look at her, and nobody at him
            town(F); Film.folk(F, 'quoin', W.P); Splice.rope(F.lines, W.rope); tris(F, T);
            if (b < 77) { watch(F, ['drum', 'egg', 'bell', 'pear', 'bobbin', 'top', 'taper']); const D = Purl.stand({ p: [1.15, 0, 0.75], yaw: -1.9 }); D.wag = Purl.wag(b); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t }); }
        }

        // ── 20 to 22 · the bun ─────────────────────────────────────────────────────────────
        // The bun is 196 triangles: a cube of 12 that stays his, two halves of 78 (an arm, 30, and a
        // hand, 48, each) and 28 crumbs from where it breaks, which fall into the case
        const loaf = (() => { let S = null; return () => S ??= (() => { const P = Folk.stand('bap'), s = Folk.piece('hat', P, 2), I = inv(Folk.rig(P).body), L = Array.from({ length: s.n }, (_, i) => ({ c: s.corners(i).map((p) => V.sub(mp(I, p), [0, 1.2, 0])), col: Film.colorOf(s, i) })).map((q) => ({ ...q, m: cen(q.c) })).sort((a, b) => a.m[0] - b.m[0]), up = (a, b) => b.m[1] - a.m[1]; return { R: L.slice(0, 78).sort(up), crumbs: L.slice(78, 106), L: L.slice(118).sort(up), rest: L.slice(106, 118) }; })(); })();
        const HIS = [1.78, 0.62], Q0 = [0.6, 1.08, 0.42], ACROSS = V.norm([HIS[0], 0, HIS[1]]), NEAR = [-ACROSS[2], 0, ACROSS[0]]; // the line between the two, and across it, towards us
        const wrist = (s, d = 0) => V.add(V.add(Q0, [s * 0.06, 0.03 + s * 0.11, 0]), V.add(V.mul(NEAR, -s * 0.27), V.mul(ACROSS, d))); // s −1 her right, 1 her left
        const palmOf = (P, M, y = 0.13) => mp(M, [0, y * (P.who ? Folk.SPEC[P.who].handScale : 1), -0.05]);
        const plant = (P, d) => { const c = Math.cos(d), n = Math.sin(d); P.yaw += d; for (const k of ['L', 'R']) { const f = P.feet[k], [x, y, z] = f.p; P.feet[k] = { ...f, p: [x * c - z * n, y, x * n + z * c], yaw: (f.yaw ?? 0) - d }; } return P; };
        function breaker(b) { // Bap, in five poses
            // he turns to us to break it, on feet that stay where they are, and back to her to throw
            const turn = path([[80, 0], [80.8, 0.1], [82, 0.62], [83, 0.66], [83.45, 0.1], [84, 0]], b), at0 = () => plant(Folk.stand('bap', { p: [HIS[0], 0, HIS[1]], yaw: -1.16 }), turn), r0 = Folk.rig(at0()), W = (p) => mp(r0.body, p), D = (v) => md(r0.body, v);
            const both = (y, z, x, o) => { const P = at0(); for (const [h, s] of [['R', -1], ['L', 1]]) Folk.grab(P, h, W([s * x, y, z]), { fingers: D(o.f(s)), palm: D(o.p(s)), curl: o.c ?? 0.4, thumb: o.t ?? 0.5, round: o.round ?? 0.7, reach: 1.05, ...(o.pole && { pole: o.pole(s) }) }); return P; };
            const K = [
                [80, at0()], [80.4, both(1.0, 0.1, 0.72, { f: (s) => [-s * 0.4, 1, 0], p: (s) => [-s, -0.4, 0], c: 0.2, t: 0.1, round: 0.1, pole: (s) => [s, -0.2, 0.3] })], [80.8, both(1.2, 0.03, 0.28, { f: (s) => [-s * 0.2, 0.7, -0.4], p: (s) => [-s, 0, 0], round: 0.1, pole: (s) => [s, 0.3, 0.3] })], [81.2, both(1.36, 0.1, 0.27, { f: (s) => [0, 0.7, -0.2], p: (s) => [-s, 0, 0], round: 0.2, pole: (s) => [s, 0, 0.5] })],
                [82.1, both(0.62, 0.92, 0.25, { f: (s) => [0, 0.4, 1], p: (s) => [-s, 0.1, 0] })], [82.4, both(0.62, 0.94, 0.22, { f: (s) => [0, 0.3, 1], p: (s) => [-s, 0.1, 0] })],
                [83, both(0.7, 0.94, 0.5, { f: (s) => [-s * 0.2, 0.6, 1], p: (s) => [-s, 0.35, 0] })], [83.28, both(0.98, 1.02, 0.42, { f: (s) => [0, 0.5, 1], p: (s) => [-s * 0.4, 0.9, 0.1], c: 0.1, t: 0 })],
            ];
            const give = at0(); for (const [h, s] of [['R', -1], ['L', 1]]) { const q = V.add(wrist(-s, 0.2), [0, -0.095, 0]), d = V.norm(V.add(V.mul(ACROSS, -1), [0, 0.12, 0])); give.hands[h] = { M: Tris.palm(V.add(q, V.mul(d, -0.12)), d, [0, 1, 0.0]), curl: 0.25 + 0.3 * seg(b, 86.9, 87.4), thumb: 0.2, round: 0.9, reach: 1.1, pole: [s * 0.6, -1, -0.2] }; }
            K.push([84.2, both(0.72, 0.7, 0.72, { f: (s) => [s * 0.2, 1, 0.3], p: (s) => [-s * 0.7, 0, 1], c: 0.15, t: 0.1 })], [85.4, both(0.62, 0.82, 0.5, { f: (s) => [-s * 0.3, 1, 0.3], p: (s) => [-s * 0.9, 0, 0.3], c: 0.2, t: 0.2 })], [86.6, give]);
            let i = 0; while (i < K.length - 1 && b >= K[i + 1][0]) i++; const P = i >= K.length - 1 ? K[i][1] : Moves.mix(K[i][1], K[i + 1][1], seg(b, K[i][0], K[i + 1][0]));
            const pull = seg(b, 82.4, 82.95) * (1 - seg(b, 83, 83.12)), fling = bump((b - 82.95) / 0.7), nod = bump((b - 87.1) / 0.6);
            P.tilt = [0.05 + 0.1 * seg(b, 81.4, 82.3) - 0.16 * pull + 0.16 * fling - 0.06 * seg(b, 84, 85) + 0.05 * nod, 0, 0.04 * Math.sin(b * 9) * pull]; P.squash = 1 - 0.05 * pull + 0.05 * fling;
            P.look = [0, mix(mix(0.9, -0.7, seg(b, 80.8, 81.8)), 0.15, seg(b, 83, 83.6)) - 0.5 * seg(b, 86.2, 86.8) + 0.55 * seg(b, 87.3, 87.6)]; P.mouth = mix(mix(0.3, -0.2, pull), 1, seg(b, 83.2, 84)); P.open = 0.3 * pull + 0.45 * seg(b, 84, 84.4) * (1 - 0.6 * seg(b, 85, 86)); P.brow = 0.8 * pull; P.browLift = mix(0.3, 1, seg(b, 83.2, 84)); P.blink = bump((b - 81.5) / 0.22) + bump((b - 85.6) / 0.22) + bump((b - 87.55) / 0.22);
            return P;
        }
        function catcher(b) { // Tris: lets go of the strings, holds up two wrists of light, and has hands
            const T = Tris.play(Tris.stand({ yaw: 0.5 }), b, { amp: 0.4 * (1 - seg(b, 81, 82)) }), k = seg(b, 81.7, 83.1), t = b - 84, sag = t > 0 ? Math.exp(-t * 2.6) * Math.sin(Math.min(t * 9, 9)) * 0.13 : 0, over = seg(b, 86.75, 87.35), look = seg(b, 84.6, 85.2);
            if (k > 0) {
                const r0 = Tris.rig(T), side = { R: -1, L: 1 };
                for (const h of ['R', 'L']) {
                    const s = side[h], free = { p: [s * 0.62, 0.86, 0.5], r: [0, 0, 0], curl: 0.2, thumb: 0.1 }, A = { ...T, hands: { ...T.hands, [h]: free } }, arm = h === 'R' ? 'armR' : 'armL', M0 = glide(r0[arm].H, Tris.rig(A)[arm].H, seg(k, 0, 0.45, E.io)), d = V.norm(V.add(ACROSS, [0, 0.1, 0]));
                    const up = Tris.palm(V.add(wrist(s, -0.12), [0, -sag + 0.05 * Math.sin(b * 2.2 + s) * (1 - over), 0]), d, [0, 1, -0.1]), on = Tris.palm(V.add(wrist(s, -0.06), [0, 0.02, 0]), d, [0, -1, 0.0]);
                    // over the thumb: the palms turn inwards and down, on to his
                    const mid = Tris.palm(V.add(wrist(s, -0.1), [0, 0.1, 0]), V.norm(V.add(d, [0, 0.25, 0])), V.mul(NEAR, s)), M = k < 1 ? glide(M0, up, k) : over <= 0 ? up : over < 0.5 ? glide(up, mid, E.in(over * 2)) : glide(mid, on, E.out(over * 2 - 1));
                    T.hands[h] = { M, curl: 0.12 + 0.35 * seg(b, 87.2, 87.5), thumb: 0.15 + 0.4 * seg(b, 87.2, 87.5), pole: [s * 0.8, -0.8, 0], reach: 1.06 };
                }
            }
            T.tilt = [T.tilt[0] - 0.05 * seg(b, 82.6, 83.2) + 0.05 * sag * 5 + 0.05 * look, T.tilt[1], T.tilt[2]]; T.look = [mix(0.35, 0.3, k), path([[80, 0.35], [81, 0.45], [82.2, 0], [83.3, 0.5], [84, -0.4], [84.6, -0.75], [86.8, -0.75], [87.4, 0.1], [88, 0.15]], b)]; T.brow = 0.5 * seg(b, 83, 83.5) * (1 - 0.5 * seg(b, 87, 87.5)); T.blink = bump((b - 82.5) / 0.22) + bump((b - 85.05) / 0.22) + bump((b - 86.05) / 0.22); if (t > 0) T.squash = 1 - 0.35 * sag;
            return T;
        }
        // the chip, while she needs both hands: under the strings, where the neck begins
        const tuck = (T, b) => { const u = seg(b, 81.7, 82.05), G = Tris.rig(T).G, A = frame([-0.02, 0.02, 0.17], [0.2, 0, -2.2]), B = frame([0.3, 0.005, 0.105], [0.05, 0.12, -1.35]), M = mm(G, glide(A, B, u)); return M.map((v, i) => (i % 4 === 3 ? v : v * Chip.SIZE.hand)); };
        function bun(F) {
            const b = F.beat, t = F.t, P = breaker(b), T = catcher(b), r = Folk.rig(P), tr = Tris.rig(T), LO = loaf(), broke = t >= when(20.75), rot = [r.body[0], r.body[1], r.body[2], 0, r.body[4], r.body[5], r.body[6], 0, r.body[8], r.body[9], r.body[10], 0];
            F.cam = Film.cam(b, { eye: [[80, [1.1, 1.6, 3.75]], [82.3, [1.0, 1.5, 3.5]], [83.6, [0.86, 1.45, 3.7]], [86, [0.85, 1.6, 3.4]], [88, [0.86, 1.6, 3.2]]], at: [[80, [0.95, 1.25, 0.4]], [82.3, [0.92, 1.2, 0.45]], [83.6, [0.8, 1.22, 0.4]], [86, [0.78, 1.2, 0.4]], [88, [0.78, 1.22, 0.4]]], fov: 0.8 });
            town(F, { as: broke && b < 87.9 ? at(82.9) : null }); watch(F, ['jug']); Film.folk(F, 'bap', P, { only: b < 80.9 || b >= 83.95 ? null : (p) => p !== 'hat' });
            // where the bread is: on his head, in his hands, open, in the air, on her wrists
            const hR = palmOf(P, r.armR.H), hL = palmOf(P, r.armL.H), mid = V.lerp(hR, hL, 0.5), X = V.norm(V.sub(hL, hR)), open = seg(b, 82.4, 83), cubeAt = b < 83 ? mid : null;
            const inHand = (s) => { const M = [...rot]; const c = V.add(mid, V.mul(X, s * 0.2 * open)); M[3] = c[0]; M[7] = c[1]; M[11] = c[2]; return mm(M, frame([0, 0, 0], [0, 0, -s * 0.5 * open])); };
            if (b >= 80.9) {
                const go = 83.08, down = 84, lists = halves(T, tr);
                for (const [s, L, k] of [[-1, LO.R, 'armR'], [1, LO.L, 'armL']]) {
                    const u = clamp((b - go) / (down - go)), H = tr[k].H, W = mm(H, frame([0, 0.1, -0.06], [-Math.PI / 2, 0, s * 0.35])); let M;
                    if (u <= 0) M = inHand(s); else { const A = held(s); M = u >= 1 ? W : mm(glide(A, W, E.io(u)), frame([0, 0, 0], [u * TAU, 0, 0])); if (u < 1) M[7] += 0.62 * bump(u); }
                    L.forEach((q, i) => {
                        const f = lists[s < 0 ? 'R' : 'L'][i], c = q.c.map((p) => mp(M, p)); if (t >= f.land && b >= 84) return; const v = b < 84 ? 0 : E.io((t - f.dep) / (f.land - f.dep));
                        if (v <= 0) return void F.people.color(q.col).look({}).tri(...show(F, c)); const o = settle(c, f.c, v), n = V.mul([0, 1, 0], 0.09 * bump(v)); F.people.color(V.lerp(q.col, f.col, v)).look({}).tri(...show(F, o.map((p) => V.add(p, n))));
                    });
                }
                // the cube that was inside it all the time goes back on his head
                if (b < 83.95) { const u = seg(b, 82.98, 83.95), on = mp(r.body, [0, 1.2, 0]), c = V.add(V.lerp(mid, on, u), [0, 0.42 * bump(u), 0]), M = mm([...rot.slice(0, 3), c[0], ...rot.slice(4, 7), c[1], ...rot.slice(8, 11), c[2]], frame([0, 0, 0], [u * TAU, 0, 0])), sc = 0.72 + 0.28 * seg(b, 82.6, 83.2), S = cube(); S.forEach((q) => F.people.color(q.col).look({}).tri(...q.c.map((p) => mp(M, V.mul(p, sc))))); }
                // crumbs
                const all = LO.crumbs; all.forEach((q, i) => { const dep = 82.97 + 0.12 * hash(i, 1), land = 83.8 + 0.5 * hash(i, 2), k = Props.coin(638 + i), c0 = q.c.map((p) => V.add(broke ? held(0).slice(3, 4).concat(held(0)[7], held(0)[11]) : mid, md(rot, p))); if (b >= land) { if (b < 87.9) rest(F, 638 + i); } else if (b >= dep) Film.fly(F.air, c0, k.c, q.col, k.col, (b - dep) / (land - dep), hash(i, 4), { lift: 0.25, side: [0, 0, 0.12], size: 0.8, scatter: 0.4 }); else F.people.color(q.col).look({}).tri(...show(F, c0)); });
                if (b < 83.0) LO.rest.forEach((q) => { const M = inHand(1); F.people.color(q.col).look({}).tri(...show(F, q.c.map((p) => mp(M, p)))); });
            }
            const quiet = b >= 81.7; if (quiet) Chip.draw(F.people, tuck(T, b), { edge: { lines: F.lines, eye: F.cam.eye } }); tris(F, T);
        }
        const cube = (() => { let S = null; return () => S ??= (() => { const P = Folk.stand('bap'), s = Folk.piece('hat', P, 0), I = inv(Folk.rig(P).body), L = Array.from({ length: s.n }, (_, i) => ({ c: s.corners(i).map((p) => mp(I, p)), col: Film.colorOf(s, i) })), m = V.mul(L.reduce((a, q) => V.add(a, cen(q.c)), [0, 0, 0]), 1 / L.length); return L.map((q) => ({ ...q, c: q.c.map((p) => V.sub(p, m)) })); })(); })();
        // the frame of a half at the instant he lets go of it (0: the middle)
        const HELD = {}; const held = (s) => HELD[s] ??= (() => { const P = breaker(83.08), r = Folk.rig(P), hR = palmOf(P, r.armR.H), hL = palmOf(P, r.armL.H), c = V.add(V.lerp(hR, hL, 0.5), V.mul(V.norm(V.sub(hL, hR)), s * 0.2)), B = r.body; return mm([B[0], B[1], B[2], c[0], B[4], B[5], B[6], c[1], B[8], B[9], B[10], c[2]], frame([0, 0, 0], [0, 0, -s * 0.5])); })();
        // her two arms and her two hands, triangle by triangle, in the order in which they land
        function halves(T, tr) {
            const out = { R: [], L: [] }, far = (c, a) => Math.min(near(c, { hip: a.sh, a: a.e }), near(c, { hip: a.e, a: a.w })), side = (c) => (far(c, tr.armR) < far(c, tr.armL) ? 'R' : 'L');
            { const g = seats('arms1', T, tr); for (const f of g.M) { const q = g.seat(f.seat); out[side(cen(q.c))].push({ ...q, dep: f.dep, land: f.land }); } }
            for (const [id, k] of [['handR1', 'R'], ['handL1', 'L']]) { const g = seats(id, T, tr); for (const f of g.M) out[k].push({ ...g.seat(f.seat), dep: f.dep, land: f.land }); }
            return out;
        }

        // ── 22 to 24 · the orange ──────────────────────────────────────────────────────────
        // The skin is one strip of 212 wound from pole to pole, under it a cube of 12. Of the strip the
        // first 74 are the guitar, 86 run on into the case, and the last 52 cut the corners of her box
        const PEEL = { n: 212, r: 0.15, turns: 10, home: [3.55, 1.78, -3.54] }, OUT = [0.24, -0.1, 0.2], COL = [rgb('#ff9a2e'), rgb('#ffe2b0'), rgb('#f28a2e'), rgb('#ffa94a')];
        const S0 = 88.35, S1 = 90.95; // it starts to come off; its end is at the guitar
        const skin = (j) => { const v = clamp(j / PEEL.n), z = 1 - 2 * v, a = v * TAU * PEEL.turns, q = Math.sqrt(Math.max(0, 1 - z * z)); return [Math.sin(a) * q, -z, Math.cos(a) * q]; }; // from the bottom, where the end hangs, to the stalk
        const peeled = (() => { let L = null; return () => (L ??= [...Film.planOf(deal('guitar1')).map((f) => f.land).sort((a, b) => a - b), ...Array.from({ length: 86 }, (_, i) => at(92.45 + 1.75 * (i / 86))), ...Film.planOf(deal('body1')).map((f) => f.land).sort((a, b) => a - b)]); })();
        // the box while its corners are cut: the rounder body, with every corner that no triangle has
        // reached yet folded out flat on the box, so that she is a closed solid in every frame
        const FOLD = {};
        function cutting(F, T, r) {
            const { M, n } = seats('body1', T, r), hi = Tris.part('body', T, 1, { r }), lo = hi.n - n, B = Tris.B, len = [0, 1, 2].map((c) => V.len([r.body[c], r.body[4 + c], r.body[8 + c]])), at0 = inv(basis(...[0, 1, 2].map((c) => V.norm([r.body[c], r.body[4 + c], r.body[8 + c]])), org(r.body)));
            const half = [B.w / 2, B.h / 2, B.d / 2], big = [1.09, 1.05, 1.12], loc = (p) => mp(at0, p).map((v, c) => v / len[c]), key = (q) => q.map((v) => Math.round(v * 50)).join();
            if (!FOLD.t) { // the second in which the first triangle reaches each corner of each facet
                const oh = Film.sorted('body', 1, 'down', true), L = M.map((f) => f.land).sort((x, y) => x - y), t = {}, K = Array.from({ length: hi.n }, (_, i) => hi.corners(i).map((p) => key(loc(p))));
                for (let i = 0; i < hi.n; i++) { let have = 1; while (have < n && have + Math.floor((lo * have) / n) <= i) have++; for (const k of K[oh[i]]) t[k] = Math.min(t[k] ?? 1e9, L[have - 1]); }
                FOLD.t = K.map((c) => c.map((k) => t[k]));
            }
            const out = (v, c) => (Math.abs(v) > 0.1 * half[c] ? Math.sign(v) * half[c] : 0), flat = (q) => { const y = q[1] / (half[1] * big[1]); return [out(q[0], 0), Math.abs(y) > 0.8 ? Math.sign(y) * half[1] : y * half[1], out(q[2], 2)]; };
            F.live.color(rgb(Tris.K.teal)).look({});
            for (let i = 0; i < hi.n; i++) { const c = hi.corners(i).map((p, k) => { const q = loc(p); return mp(r.body, V.lerp(flat(q), q, E.out(clamp((F.t - FOLD.t[i][k] + 0.02) / 0.1)))); }); if (V.len(V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))) > 1e-5) F.live.tri(...c); }
        }
        function orange(F) {
            const b = F.beat, t = F.t, joy = seg(b, 91.9, 92.3), T = Tris.play(Tris.stand({ yaw: mix(0.35, 0.05, seg(b, 92, 93)) }), b, { amp: mix(0.35, 1, joy) });
            T.look = [path([[89, 0.9], [90.4, 0.8], [91, 0.3], [92, 0.2], [92.6, 0], [94.4, 0.5], [95.2, 0], [96, 0]], b), path([[89, 0.2], [90.6, 0], [91.1, -0.7], [92, -0.7], [92.5, 0], [94.4, 0.3], [95, 1], [95.9, 0.8]], b)]; T.brow = 0.5 * (1 - seg(b, 91.5, 92.5)) + 0.6 * seg(b, 94.6, 95.1); T.blink = bump((b - 90.95) / 0.22) + bump((b - 92.02) / 0.3) + bump((b - 94.1) / 0.22); if (b > 95.95) T.squash = 1 + 0.04 * Math.sin((b - 95.95) * 20);
            const tr = Tris.rig(T), G = (p) => mp(tr.G, p), L = peeled(), n0 = fed(L, t);
            const sg = seats('guitar1', T, tr), sb = seats('body1', T, tr), byLand = (s) => s.M.map((f) => ({ ...s.seat(f.seat), land: f.land })).sort((a, b) => a.land - b.land), seat = [...byLand(sg), ...Array.from({ length: 86 }, (_, i) => { const k = Props.coin(666 + i); return { c: k.c, col: k.col, coin: 666 + i }; }), ...byLand(sb)];
            // where the end is being fed in: the edge of the guitar, the case, the corners of the box
            const toCase = seg(b, 91.85, 92.6), toBox = seg(b, 94.0, 94.9), i1 = clamp(Math.floor(n0), 160, 211), live = V.lerp(cen(seat[i1].c), cen(seat[Math.min(211, i1 + 1)].c), n0 - Math.floor(n0));
            const sway = (k, a) => [a * Math.sin(b * 2.1 + k * 1.9), a * Math.cos(b * 1.7 + k), a * Math.sin(b * 1.3 + k * 2.3)], o = V.add(PEEL.home, V.mul(OUT, (0.55 + 0.45 * seg(b, 88, 88.6)) * (1 - E.back((b - 93.3) / 0.5)) + 0.03 * Math.sin(b * 9) * seg(b, 88.2, 89) * (1 - seg(b, 93, 93.5))));
            const e0 = G([0.36, -0.3, 0.05]), KA = [e0, V.add(e0, [0.28, -0.12, 0.3]), [1.25, 1.0, 1.15], [1.75, 1.5, 0.75], [2.1, 1.35, -0.2], [2.7, 1.75, -1.2], [3.3, 1.35, -1.95], [3.95, 1.75, -2.6]], KB = [[1.42, 0.22, -0.32], [1.4, 0.75, -0.3], [1.2, 1.5, -0.05], [1.65, 2.05, 0.35], [2.2, 1.65, -0.2], [2.75, 1.75, -1.2], [3.3, 1.4, -1.95], [3.9, 1.75, -2.6]], KC = [live, V.add(live, V.add([0.22, 0.2, 0.1], [0, 0, 0])), [0.95, 2.25, 0.25], [1.35, 2.0, -0.2], [1.5, 1.4, -0.4], [1.45, 0.9, -0.35], [1.42, 0.5, -0.33], [1.42, 0.2, -0.32]];
            const K = KA.map((p, k) => V.add(V.lerp(V.lerp(p, KB[k], toCase), KC[k], toBox), k > 1 ? sway(k, 0.07) : [0, 0, 0])), AD = 0.062;
            // how much is off it: until the end arrives the strip runs out, then it follows
            const wayTo = (N) => { const v = skin(N), P0 = V.add(o, V.mul(v, PEEL.r)); return way([...K, V.add(P0, V.add(V.mul(v, 0.16), [0, -0.02, 0])), P0], 200); };
            const run = E.io((b - S0) / (S1 - S0)) * 0.5 + 0.5 * clamp((b - S0) / (S1 - S0)); let N = clamp(run * 110, 0, 212), W = wayTo(N); for (let k = 0; k < 3; k++) { const full = W.L / AD; N = clamp(b < S1 ? run * full : n0 + full, 0, 212); W = wayTo(N); }
            const front = b < S1 ? W.L - N * AD : 0; // metres from the guitar to the end
            // the camera goes with the end of the strip, and stays with her
            F.cam = Film.cam(b, { eye: [[88, [4.25, 1.7, -2.45]], [88.6, [4.3, 1.62, -2.2]], [89.4, [3.5, 1.5, 0.3]], [90.2, [2.0, 1.4, 2.7]], [91, [0.95, 1.3, 3.2]], [93, [0.62, 1.25, 3.65]], [96, [0.45, 1.3, 3.55]]], at: [[88, [3.72, 1.7, -3.45]], [88.6, [3.76, 1.62, -3.3]], [89.4, [2.9, 1.5, -1.9]], [90.2, [1.3, 1.35, 0.1]], [91, [0.55, 1.22, 0.3]], [93, [0.6, 1.2, 0]], [96, [0.4, 1.25, 0]]], fov: [[88, 0.62], [88.6, 0.7], [89.4, 0.84], [96, 0.84]] });
            town(F, { skip: ['orange11'], as: b < 95.96 ? at(87.9) : null }); watch(F, ['jug']);
            // the cube on its stalk; it was in there all the time
            const bare = seg(N, 40, 200), sc = 0.7 + 0.3 * E.back((b - 93.3) / 0.5) * (bare > 0.95 ? 1 : 0), cM = frame(V.add(o, V.mul([0, 0, 0.09], seg(b, 93.3, 93.8))), [2.2, 9.9, 1.1]); F.people.color(COL[2]).look({}).within(cM, () => F.people.box(0.24 * sc, 0.24 * sc, 0.24 * sc));
            const lit = V.norm(V.add([-0.46, 0.68, 0.76], V.mul(V.norm(V.sub(F.cam.eye, F.cam.at)), 0.7))); // it lies half towards the sun and half towards us
            for (let j = Math.floor(n0); j < 212; j++) {
                if (t >= L[j]) continue; const d = front + (j - n0) * AD; let c;
                if (j < N) {
                    const fresh = clamp((N - j) / 14), w = mix(0.045, 0.105, E.io(fresh)), ad = AD; c = link(W, Math.min(W.L - 2 * ad, Math.max(0, d)), j, ad, w, (x, q) => { const a = Math.sin(x * 1.3 + b * 0.8) * 0.45, u = V.norm(V.cross(q.t, lit)); return V.add(u, V.mul(V.cross(q.t, u), a)); });
                    const q = seat[j], k = b < S1 ? 0 : E.io(1 - (j - n0) / 8); if (k > 0) c = settle(c, q.c, k); const col = V.lerp(V.lerp(COL[2 + (j % 2)], COL[j % 2], fresh), q.col, k);
                    F.air.color(col).look({ gloss: 0.2 }).tri(...show(F, c));
                } else { const m = skin(j + 1), q = Math.max(0.05, Math.hypot(m[0], m[2])), up = [(-m[0] * m[1]) / q, q, (-m[2] * m[1]) / q]; c = [0, 1, 2].map((k) => { const v = skin(j + k), s = ((j + k) % 2 ? 0.5 : -0.5) * clamp(0.036 / Math.max(0.2, Math.hypot(v[0], v[2])), 0.036, 0.12); return V.add(o, V.mul(V.norm(V.add(V.mul(v, PEEL.r), V.mul(up, s))), PEEL.r)); }); F.people.color(COL[2 + (j % 2)]).look({ gloss: 0.6 }).tri(...show(F, c)); }
            }
            if (b < 95.96) for (let j = 74; j < 160; j++) if (t >= L[j]) rest(F, 666 + j - 74);
            const cut = Film.planOf(deal('body1')).some((f) => t >= f.land) && t < deal('body1').t1; tris(F, T, { only: cut ? (p) => p !== 'body' : null }); if (cut) { cutting(F, T, tr); F.her = Score.count(t); }
        }
        // ── 24 to 25 · the bow ─────────────────────────────────────────────────────────────
        // bar 6 again: the same place, the same two. On beat 1 her cheek meets a corner; while they
        // change sides somebody crosses in front with a coil of rope on his shoulder, and he is not
        // looking at them: he is looking at the top of the tower
        function knocks(F) {
            const b = F.beat, u = path([[96, 0.1], [97, 0.3], [98, 0.5], [99, 0.84], [100, 1]], b); F.cam = { ...Moves.BOWCAM };
            town(F); const W = Moves.bow('knocks', u); for (const n in W) Film.folk(F, n, W[n]);
            // three at the foot of the arcade, where bar 25 has them: they feel the knock in their own cheeks
            for (const n of ['pear', 'bobbin', 'top']) {
                const m = Marks.at(25)[n], k = b < 98.5 ? 97 : 99, d = b - k, q = quiet(n, b, m, 0.3); if (n === 'top') q.yaw = m.yaw + 0.2 * Math.sin(b * Math.PI * 0.5); // too good to miss by spinning
                const P = Moves.look(Moves.mix(q, Marks.pose(25, n, b), seg(b, 99.2, 99.9)), V.add(org(Folk.rig(W.bap).body), [0, 0.4, 0]), { k: 1 - seg(b, 99.4, 100) }); if (d > 0 && d < 0.6) { P.squash = 1 - 0.09 * bump(d / 0.6); P.blink = bump(d / 0.6); }
                Film.folk(F, n, P);
            }
            const yaw = -1.52, walked = 1.24 * (b - 97), p = V.add([6.02, 0, -1.05], V.mul([-1, 0, -0.04], walked)), P = Folk.walk(Folk.stand('quoin', { p, yaw }), walked, { stride: 0.62, swing: 0.7 });
            if (walked > -0.6 && walked < 3.6) {
                P.y += 0.02 * Math.cos(b * TAU * 2); P.tilt = [-0.24, 0, 0.02 * Math.sin(b * TAU)]; P.look = [0.35, 1]; P.brow = -0.5; P.browLift = 1; P.open = 0.35; const r = Folk.rig(P), sh = mp(r.body, [0.6, 1.02, 0.02]), fw = V.norm([-1, 0, 0]), lf = V.norm(md(r.body, [1, 0, 0]));
                const at0 = V.add(sh, V.mul(lf, 0.13)), R = 0.31; Props.coil(F, { M: basis(fw, [0, 1, 0], lf, at0), r: R, turns: 7, width: 3 });
                Folk.grab(P, 'L', V.add(at0, V.add(V.mul(fw, R * 0.62 - 0.06), [0, -R * 1.45, 0])), { fingers: V.add(V.mul(lf, -0.25), V.add([0, 0.8, 0], V.mul(fw, 0.7))), palm: V.add(V.mul(lf, -1), V.mul(fw, 0.2)), curl: 0.85, thumb: 0.8, pole: [0.7, -0.5, -1] }); Film.folk(F, 'quoin', P);
            }
        }

        return { shots: [shoes, nose, smell, eyes, boots, curl, splice, bun, orange, knocks] };
    },
    draw(F, S) { S.shots[F.i](F); },
});
