// 14 · APPLAUSE (bars 104 to 112). The shots of before, backwards. The clap that wore out a town
// in section 9 goes back along the same line, at the same height: now it is her two hands that
// stay on one spot of the picture and wear out, and the others that come by and get theirs.
Film.segment({
    id: 's14', from: 104, to: 112,
    shots: [[104, 'She claps for him, and it costs her'], [108, 'She pulls her nose, and the cheek fits'], [110, 'They turn round, and there is somebody there'], [111, 'Quoin gives the guitar back']],
    setup() {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, PI = Math.PI, HALF = PI / 2;
        const free = (o = {}) => Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, ...o });
        // ── the line of the applause: x beats from 416. Lens and hands go to the right (towards
        // −z), the row comes to meet them; clap j falls on beat 1 + 2j
        const X = -4.2, H = 0.97, CZ = (x) => path([[1, 3.3], [3, 2.14], [13, -1.02]], x, (v) => v), lens = (x) => path([[0, 3.08], [1, 2.95], [3, 2.11], [13, -1.05]], x, (v) => v);
        const CLAPS = [1, 3, 5, 7, 9, 11, 13, 15], openness = (x) => { let a = -1, b = 1; for (const c of CLAPS) if (x >= c) { a = c; b = c + 2; } if (x < 1) return 1 - E.in(clamp((x - 0.45) / 0.55)); if (x >= 15) return 0.55 * E.io((x - 15.12) / 0.6); const u = (x - a) / (b - a); return u < 0.5 ? E.out(clamp((u - 0.045) / 0.4)) : 1 - E.in(clamp((u - 0.52) / 0.48)); };
        // where the last clap is: to him; the lens goes back past her and has them both, face to face
        const END = { eye: [-2.25, 1.12, 1.3], pan: 0.06 }, dir = (a) => [-Math.cos(a), 0, Math.sin(a)], rt = (a) => [-Math.sin(a), 0, -Math.cos(a)], from = (d, r) => { const q = V.add(V.add(END.eye, V.mul(dir(END.pan), d)), V.mul(rt(END.pan), r)); return [q[0], 0, q[2]]; };
        // her: from the bench, up, along the line, and round to him
        const REACH = 0.74, seat = (beat) => { const m = Marks.pose(104, 'tris', beat), P = Object.assign(m, { guitar: 'none' }); P.shift = [P.shift[0] - 0.2, P.shift[1]]; for (const k of ['R', 'L']) P.feet[k] = { ...P.feet[k], p: [P.feet[k].p[0] - 0.14, ...P.feet[k].p.slice(1)] }; P.look = [0.1, -0.95]; P.lid = 1; return P; };
        const HER = (x) => {
            const up = E.io((x - 1.05) / 1.5), turn = E.io((x - 0.9) / 1.8), back = E.io((x - 13.05) / 1.6), C = [mix(-4.62, X, up), H + 0.05 * (1 - up), CZ(x)], yaw = mix(mix(HALF, PI - 0.78, turn), 0.5, back), f = [Math.sin(yaw), 0, Math.cos(yaw)];
            const A = V.sub([C[0], 0, C[2]], V.mul(f, REACH)), Z = from(2.5, 0.82), P = free({ p: V.lerp([A[0], 0, A[2]], Z, back), yaw }), S0 = seat(416 + x);
            Tris.walk(P, 0.317 * clamp(x - 1, 0, 12.2) + 0.5 * back, { stride: 0.42, arms: false }); if (back > 0) { C[0] = P.p[0] + f[0] * REACH; C[2] = P.p[2] + f[2] * REACH; C[1] = H + 0.34 * back; }
            if (up <= 0) return { P: S0, C, yaw: S0.yaw + 0.1 };
            return { P: up < 1 ? Tris.blend(S0, P, up) : P, C, yaw };
        };
        // two hands that meet at C: s the side, f forwards, o how far apart
        const clapHands = (P, C, yaw, o, low = -0.7) => {
            const f = [Math.sin(yaw), 0, Math.cos(yaw)], l = [Math.cos(yaw), 0, -Math.sin(yaw)]; P.hands = {};
            for (const [k, s] of [['R', -1], ['L', 1]]) {
                const F0 = V.norm(V.add(V.add([0, 0.86, 0], V.mul(f, 0.5 + 0.14 * s * (1 - o))), V.mul(l, s * 0.5 * o))), n = V.norm(V.add(V.mul(l, -s), V.mul(f, 0.35 * o)));
                P.hands[k] = { M: Tris.palm(V.add(V.add(C, V.mul(l, s * (0.03 + 0.355 * o))), V.mul(F0, -0.1)), F0, n), curl: 0.1 + 0.08 * o, thumb: -0.25, spread: 0.35, pole: [s, low, 0.1] };
            }
            return P;
        };
        const her = (x) => {
            const { P, C, yaw } = HER(x), o = openness(x), R0 = Tris.rig(seat(416 + x)).R; clapHands(P, C, yaw, o, mix(-0.7, -2.2, E.io((x - 13) / 1.6)));
            if (x < 1) { // the hands of the cut: held up, a face apart
                const A = { ...P, hands: Object.fromEntries([['R', -1], ['L', 1]].map(([k, s]) => [k, { M: Tris.palm(mp(R0, [s * 0.48 - 0.09, 1.04, 0.9]), md(R0, [s * 0.04, 1, 0.2]), md(R0, [-s, 0, -0.12])), curl: 0.12, spread: 0.9, thumb: 0, pole: [s * 0.35, -1, 0] }])) }, B = { ...P }, u = seg(x, 0.1, 0.75, (v) => v); P.hands = { R: Chip.between(A, B, 'R', u), L: Chip.between(A, B, 'L', u) };
            }
            const hit = CLAPS.reduce((m, k) => m + Math.exp(-(((x - k) / 0.28) ** 2)), 0); P.y -= 0.02 * hit; P.look = [x < 1.2 ? 0.1 : mix(0.5, 0.75, E.io((x - 13) / 1.5)), mix(-0.95, -0.2, E.io((x - 0.9) / 0.6))]; P.blink = Math.max(P.blink ?? 0, x < 14 ? 0.5 * hit : 0); return { P, C };
        };
        // ── the row: two a clap, coming along the line towards the music
        const ORDER = [...Score.ROW].reverse(), GO = [[5.0, -4.2], [5.0, 3.4], [4.3, 1.75], [5.2, 1.5], [4.6, 2.4], [6.0, 1.9], [4.9, 2.6], [3.9, 2.5], [4.2, 3.2], [3.4, 3.1], [3.6, 3.9], [3.0, 3.6], [2.6, 3.3]].map(([d, r]) => from(d, r));
        const pairAt = (i) => { const j = i >> 1; return i < 2 ? [[-6.4, 1.22], [-5.65, 0.82]][i] : [-5.05 - 0.5 * (i % 2), CZ(1 + 2 * j) - (i === 12 ? 1.3 : 0.98) - (i % 2 ? 0.52 : 0)]; };
        const place = (i, x) => {
            const j = i >> 1, xj = 1 + 2 * j, m = pairAt(i), z0 = 1.05 - 0.74 * i, x0 = -5.6 - (i % 2) * 0.55, len = m[1] - z0;
            if (x < xj) { const u = clamp(x / xj), e = mix(u, E.io(u), 0.5); return { p: [mix(x0, m[0], e), 0, z0 + len * e], s: len * e, v: 1 }; }
            // out of her way first, round the back of the bench
            const G = GO[i], K = [[m[0], m[1]], [-6.45 - 0.2 * (i % 3), m[1] + 0.5], [G[0], G[2]]], l1 = Math.hypot(K[1][0] - K[0][0], K[1][1] - K[0][1]), l2 = Math.hypot(K[2][0] - K[1][0], K[2][1] - K[1][1]), go = clamp((x - xj - 0.8) * (j === 5 ? 0.85 : 0.55), 0, l1 + l2), [a, b, u] = go < l1 ? [K[0], K[1], go / l1] : [K[1], K[2], (go - l1) / l2];
            return { p: [mix(a[0], b[0], u), 0, mix(a[1], b[1], u)], s: len + go, v: go > 0 && go < l1 + l2 ? 1 : 0 };
        };
        const OUT = { plinth: 0.6, top: 0.62, jug: 0.58, pear: 0.6, bell: 0.57, egg: 0.58, drum: 0.54, lug: 0.6 }; // how far in front of them their hands clear their own girth
        const walker = (i, x) => {
            const n = ORDER[i], xj = 1 + 2 * (i >> 1), w = place(i, x), near = E.io((x - xj + 1.3) / 0.8), after = E.io((x - xj - 1.0) / 1.6), end = E.io((x - 12.6) / 1.8), P = Folk.stand(n, { p: w.p, yaw: mix(mix(mix(0.62, 0.95, near), 1.25, after), 1.0, end) }); if (w.v) Folk.walk(P, w.s, { arms: false }); P.look = [mix(0.1, 0.5, near) * (1 - after), 0.1];
            // the stumps held out for what is coming; then the first clap is theirs, on the beat between two of hers
            const own = [xj + 1, ...CLAPS.filter((c) => c > xj + 1)], o = (() => { let a = null, b = own[0]; for (const c of own) if (x >= c) { a = c; b = own[own.indexOf(c) + 1] ?? 99; } if (a === null) return near; const u = clamp((x - a) / Math.min(2, b - a)); return b === 99 ? 0.3 * E.io(u * 3) : Math.sin(PI * u) ** 0.8; })();
            if (n === 'taper') P.bend = { a: 0.85 * E.io(x / 0.9) * (1 - E.io((x - 5) / 3)), k: 1, at: 0.4, dir: -HALF };
            if (near > 0) { const A = { ...P, hands: { ...P.hands } }; Moves.clap(P, 0, { q: 1, u: x < xj + 0.5 ? 0.85 * o : 0.5 * o, reach: x < xj + 0.5 ? 0.62 : 0.5, ...(OUT[n] && { z: OUT[n] }) }); if (near < 1) { const r = Folk.rig(A); void r; for (const k of ['R', 'L']) P.hands[k] = near < 0.5 ? A.hands[k] : P.hands[k]; } }
            if (x > xj + 0.6) { P.mouth = 0.8; P.browLift = 0.6; } P.blink = E.bump((x - xj - 0.68) / 0.36); return P;
        };
        // ── the spray: every triangle of her hands is thrown to the right, low, at their wrists; first
        // they have hands, and then out of those a thin line of them goes up and is a face, from the
        // chin to the brow. On the next beat nothing is in the air and it opens its eyes
        const bits = new Map(); // the triangles a pair is owed, as [person, piece, index]
        const owed = (j) => { let L = bits.get(j); if (L) return L; L = []; for (const i of [2 * j, 2 * j + 1]) if (i < 13) { const n = ORDER[i], P = Folk.stand(n), r = Folk.rig(P); for (const p of ['handR', 'handL', 'face']) { const c = Folk.piece(p, P, 1, r), ys = Array.from({ length: c.n }, (_, k) => c.centre(k)[1]), lo = Math.min(...ys), hi = Math.max(...ys); for (let k = 0; k < c.n; k++) L.push([i, p, k, (ys[k] - lo) / (hi - lo)]); } } const w = (q) => (q[1] === 'face' ? 2 + q[3] : 0) + Film.hash(q[2] * 7 + q[0], 3) * (q[1] === 'face' ? 0.25 : 1); L.sort((a, b) => w(a) - w(b)); bits.set(j, L); return L; };
        const LAND = (q, m, n) => (q[1] === 'face' ? 0.6 + 0.34 * clamp((m / n - 0.47) / 0.53) : 0.3 + 0.3 * (m / n)); // beats after the clap
        // ── what stands at the edge of the hole at 110, in the order in which they turn
        const RING = { taper: [-1.5, -1.15], bap: [-1.72, 0.12], top: [-0.65, -2.0], bell: [0.05, -2.75], pear: [0.75, -2.95], bobbin: [1.42, -2.75], egg: [2.1, -2.2], jug: [2.75, -1.45], skittle: [2.62, -0.5], drum: [1.2, -4.3], plinth: [3.5, -3.3], shim: [0.1, -4.6], lug: [4.5, -2.4] };
        return { X, H, END, dir, lens, CZ, CLAPS, openness, her, free, walker, place, owed, LAND, ORDER, RING, PI, HALF, clapHands };
    },
    draw(F, S) {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, b = F.bar, beat = F.beat, { PI, HALF, free, ORDER } = S;
        // bought to the front only, an arm that lifts comes apart: here arms are drawn all round
        const show = (P, { Q = Score.folk(P.who, F.t), only = () => true } = {}) => { P.eye = F.cam.eye; if (!(Q.front && Q.arms >= 0)) return Gang.show(F, P, { Q, only }); Gang.show(F, P, { Q, only: (p) => p !== 'arms' && only(p) }); if (only('arms')) Folk.part('arms', P, { ...Q, front: 0 }, Folk.rig(P), F.people); };
        // her hands are light from 107 on: drawn over in the colour of it, so that they are seen
        const glow = (T, w = 1.5, plays = false) => { const r = Tris.rig(T), open = (a) => (a.h.grip ? { ...a, h: { curl: 0.62, thumb: 0.6 } } : a), W = { path: (p, c, k, z) => F.lines.path(p.map((q) => V.lerp(q, F.cam.eye, 0.02)), '#d9fff4', k * w, z), line: () => {} }; Tris.light(W, T, { ...r, armR: open(r.armR), armL: open(r.armL) }, { ...Score.her(F.t).levels, arms: 1, legs: 1, boots: 1, guitar: 1, handL: 0, handR: plays ? 1 : 0 }, 0); if (plays) Chip.lightHand(F.lines, T, { col: '#d9fff4', width: 2.6 * w }); };
        const player = (o) => { Film.folk(F, 'quoin', o.P); if (o.chip) Chip.draw(F.people, o.chip, { edge: { lines: F.lines, eye: F.cam.eye } }); if (o.string) Chip.string(F.lines, o.string.a, o.string.b, { amp: o.string.amp, t: F.t, width: 1.3, ghosts: 5, n: 24 }); return Chip.guitar(F.people, o.G); }; // the 1 168 in his arms are hers to count
        const Q0 = Marks.at(104).quoin.p, plays = (o = {}) => Chip.guitarist(beat - 404, { p: [Q0[0], 0, Q0[2]], yaw: HALF, density: 4, joy: 1, ...o });

        // her hands while they wear out: the core takes the triangles away in the order of the mesh,
        // which leaves a hole where a finger was. Here it goes from the tips to the wrist: fine
        // skin up to a line across the hand, coarse beyond it, as many as the score says
        const worn = (T) => {
            const st = Score.her(F.t), r = Tris.rig(T), L = { chrome: st.chrome, r }, a0 = F.live.n;
            for (const p of ['handR', 'handL']) {
                const d = st.deals.find((q) => q.part === p); if (!d) { Tris.part(p, T, st.Q[p], L, F.live); continue; }
                const H = (p === 'handL' ? r.armL : r.armR).H, ax = [H[1], H[5], H[9]], run = (q) => { const m = Tris.part(p, T, q, L), y = Array.from({ length: m.n }, (_, i) => V.dot(m.centre(i), ax)); return { m, y, o: y.map((_, i) => i).sort((a, b) => y[a] - y[b] || a - b) }; };
                const hi = run(d.a), lo = run(d.b), have = Film.planOf(d).reduce((k, f) => k + (F.t < f.dep ? 1 : 0), 0); let cut = lo.m.n; while (cut > 0 && (have + cut > hi.m.n || (cut < lo.m.n && have + cut > 0 && hi.y[hi.o[have + cut - 1]] < lo.y[lo.o[cut]] + 0.012))) cut--; if (!have) cut = 0;
                for (let i = 0; i < have + cut; i++) F.live.take(hi.m, hi.o[i]); for (let i = cut; i < lo.m.n; i++) F.live.take(lo.m, lo.o[i]);
            }
            return F.live.n - a0;
        };

        // ── she claps for him ──────────────────────────────────────────────────────────────────
        const applause = () => {
            const x = beat - 416, d = E.io(x / 1.3), t = E.io((x - 13.05) / 1.6), z = S.lens(x), eye = V.lerp(V.lerp([-2.8, 1.3, 3.08], [S.X + 2.4, S.H + 0.02, z], d), S.END.eye, t), a = S.END.pan * t;
            F.cam = { eye, at: V.add(eye, V.add(V.mul(S.dir(a), 2.4), [0, -0.06 * (1 - d) + 0.12 * t, 0])), fov: mix(mix(0.75, 0.68, d), 0.72, t) };
            Marks.town(F, { skip: ['fountain', 'jets', 'basin', 'bowl', 'column', 'water'] }); const me = plays(); me.P.look = [mix(me.P.look[0], 0.8, E.io((x - 13.6) / 0.6)), me.P.look[1]]; const his = player(me);
            const HH = S.her(x), T = HH.P;
            // the row
            for (let i = 12; i >= 0; i--) {
                const xj = 1 + 2 * (i >> 1), P = S.walker(i, x), q = Score.folk(ORDER[i], F.t); show(P, x > xj + 0.96 ? {} : { Q: { ...q, handL: 0, handR: 0, face: 0 } });
            }
            const pairs = new Map(), target = (i, p) => { const key = i + p; if (!pairs.has(key)) { const P = S.walker(i, x), n = ORDER[i], Q = { ...Score.folk(n, F.t), handL: 1, handR: 1, face: 1 }; P.eye = F.cam.eye; pairs.set(key, Folk.part(p, P, Q, Folk.rig(P), EarlyCG.soup())); } return pairs.get(key); };
            for (let j = 0; j < 7; j++) { const xj = 1 + 2 * j; if (x < xj || x > xj + 0.96) continue; const L = S.owed(j); L.forEach((o, m) => { const [i, p, k] = o; if (x - xj >= S.LAND(o, m, L.length)) { const s = target(i, p); if (k < s.n) F.people.take(s, k); } }); }
            // the spray
            for (let j = 0; j < 7; j++) {
                const xj = 1 + 2 * j; if (x < xj || x > xj + 1.2) continue; const tj = Song.beat(416 + xj), TP = S.her(xj).P, L = S.owed(j), src = j < 4 ? [[j < 2 ? 'handR' : 'handL', 3]] : j === 4 ? [['handR', 2]] : j === 5 ? [['handL', 2]] : [['handR', 1], ['handL', 1]];
                const H = src.map(([p, q]) => Tris.part(p, TP, q)), all = H.reduce((s, h) => s + h.n, 0), N = j < 4 ? 450 : j < 6 ? 412 : 96;
                for (let m = 0; m < N; m++) {
                    let k = Math.floor(((m + 0.5) / N) * all), h = 0; while (k >= H[h].n) k -= H[h++].n; const u0 = 0.03 + 0.16 * Film.hash(m, j), c = H[h].corners(k), col = Film.colorOf(H[h], k), r = Film.hash(m, j + 20), g = Film.hash(m, j + 40);
                    const o = Film.cen(c), spin = (t) => { const w = 7 + 9 * g, n = V.norm([1, 0.55 + 0.75 * Math.sin(t * w + r * 9), 0.75 * Math.cos(t * w * 0.8 + g * 9)]), e = V.norm(V.cross(n, [0.1, 1, 0.2])), v = V.cross(n, e); return [0, 1, 2].map((i) => { const q = t * w * 0.6 + r * 6 + i * 2.094; return V.add(V.mul(e, Math.cos(q) * 0.039), V.mul(v, Math.sin(q) * 0.039)); }); };
                    const put = (pts, colr) => F.air.color(colr).look({ gloss: 0.5, single: 1 }).tri(...pts);
                    if (m < L.length) {
                        // for somebody: out of her palm, over in an arc, turning, and home
                        const [i, p, q] = L[m], face = p === 'face', land = S.LAND(L[m], m, L.length), u = (x - xj - u0) / (land - u0); if (u <= 0 || u >= 1) continue; const G = target(i, p); if (q >= G.n) continue; const to = G.corners(q), e = Film.cen(to), w = seg(u, 0, 0.25), z = seg(u, 0.72, 1), K = spin(u * 0.6), j3 = (h) => [0.05 * (h - 0.5), 0.05 * (Film.hash(m, 60) - 0.5), 0.09 * (g - 0.5)];
                        // a hand's goes straight there under the chins; a face's goes by the wrists as well, and then up
                        const by = face ? mp(Folk.root(S.walker(i, x)), [0, 0.86, 0.62]) : null, v = u < 0.55 ? E.io(u / 0.55) * 0.5 : 0.5 + 0.5 * E.io((u - 0.55) / 0.45), at = face ? V.add(v < 0.5 ? V.lerp(o, by, v * 2) : V.lerp(by, e, v * 2 - 1), V.mul(j3(r), E.bump(u) * 1.6)) : V.add(V.lerp(o, e, mix(u, E.io(u), 0.4)), [0.2 * (g - 0.3) * E.bump(u), (0.16 * r - 0.1) * E.bump(u), (g - 0.5) * 0.16 * E.bump(u)]), thin = face ? mix(1, 0.5, seg(u, 0.3, 0.55)) : 0.85;
                        put([0, 1, 2].map((k) => V.add(at, V.lerp(V.lerp(V.sub(c[k], o), V.mul(K[k], thin), w), V.sub(to[k], e), z))), V.lerp(col, Film.colorOf(G, q), seg(u, 0.35, 0.95)));
                    } else {
                        const t = (x - xj - u0) * 0.447; if (t <= 0 || t > 0.5) continue; const at = [o[0] + (0.5 * r - 0.2) * t, o[1] + 0.3 * g * t - 3.6 * t * t, o[2] - (2.4 + 2.4 * r) * t], w = seg(t, 0, 0.1), K = spin(t); if (at[1] < 0.02) continue; put([0, 1, 2].map((k) => V.add(at, V.lerp(V.sub(c[k], o), K[k], w))), col);
                    }
                }
            }
            F.her = Film.tris(F, T, { only: (p) => p !== 'handR' && p !== 'handL' }).n + worn(T) + his;
            if (x > 13.02) glow(T, 0.9 + 0.8 * t); F.mirrorAt = V.add(T.p, [0.2, 1.2, 0]);
        };

        // ── her nose for his cheek ─────────────────────────────────────────────────────────────
        const nose = () => {
            const x = beat - 432, A = [-3.4, 1.3], Y = 0.42, W = (p) => mp(frame([A[0], 0, A[1]], [0, Y, 0]), p), D = (v) => md(frame([0, 0, 0], [0, Y, 0]), v);
            const c = E.io((x - 3.7) / 2.4), eye = W([mix(0.62, -0.3, c), mix(1.4, 1.55, c), mix(4.6, 5.55, c)]), at = W([mix(0.45, 0.06, c), mix(1.37, 1.36, c), 0]); F.cam = { eye, at, fov: mix(0.61, 0.635, c) };
            Marks.town(F, { skip: ['bench'] }); F.mirrorAt = W([1.7, 1.2, 0.3]);
            const u = E.io((x - 4.35) / 1.65), q = Score.folk('bap', F.t), fl = q.flat, O = Moves.bow('fits', u, { at: A, yaw: Y, flat: Score.folk('taper', F.t).flat }), snap = x - 3.955, pull = E.io((x - 0.25) / 1.35), tense = snap < 0 ? 1 : 0;
            const B = O.bap; if (u <= 0) { B.look = [0.9, 0.15]; B.browLift = 0.5 * pull; B.mouth = tense ? 0.1 : 0.9; B.open = 0.35 * pull * tense; B.tilt = [0, 0, -0.05 * pull * tense + 0.09 * (snap > 0 ? Math.exp(-snap * 6) * Math.cos(snap * 14) : 0)]; O.taper.look = [-0.6, -0.8 * pull]; }
            // an arm flung out for joy, once it is in the air
            if (u > 0) { const J = { ...B, hands: { ...B.hands } }, N = { ...B, hands: { ...Folk.stand('bap').hands } }; Moves.arm(J, 'R', { out: mix(0.3, 2.85, E.io((x - 4.4) / 1.3)), len: 0.93 - 0.42 * E.bump((x - 4.45) / 1.25), palm: [0.75, 0, 0.6], curl: 0.12, thumb: 0, pole: [-0.3, -1, 0.02] }); B.hands.R = Chip.between(N, J, 'R', seg(x, 4.35, 4.65)); }
            // she leans in with it, and is thrown back when it goes
            const kick = snap > 0 ? E.out(snap / 0.12) * Math.exp(-snap * 1.5) * Math.cos(snap * 4.4) : 0, T = free({ p: W([1.72, 0, 0.3]), yaw: Y - HALF + 0.42 }); T.tilt = [0.2 * pull * tense - 0.26 * kick, 0, 0]; T.look = [-0.4, snap > 1 ? 0.35 : -0.1]; T.lid = tense ? mix(1, 0.7, pull) : 1; T.blink = E.bump((x - 5.6) / 0.35);
            const r = Tris.rig(T), rb = Folk.rig(B), R = Folk.root(B), nB = [R[2], R[6], R[10]], cheek = mp(rb.body, [0.3, 0.72, 0.53]), deep = V.dot(V.sub(cheek, [R[3], R[7], R[11]]), nB) * fl * 0.985, C1 = V.add(V.sub(cheek, V.mul(nB, deep)), D([0.03, 0, 0.03]));
            const nz = Tris.part('nose', T, 3), N0 = mp(r.body, [0, 0.17, Tris.B.d / 2 + 0.05]), fw = md(r.body, [0, 0, 1]), first = V.add(N0, V.mul(fw, 0.07)), quiver = tense && x > 2 ? 0.012 * Math.sin(x * 23) * seg(x, 2, 4) : 0, tip = V.add(V.lerp(first, C1, pull), [0, quiver, 0]);
            const spike = (tp) => { const ax = V.sub(tp, N0), L = V.len(ax), a = V.norm(ax), out = []; for (let i = 0; i < nz.n; i++) { let w = 0; const c = nz.corners(i).map((p) => { const d = V.sub(p, N0), h = V.dot(d, fw), s = clamp((h / 0.07 + 0.35) / 1.35) ** 2.1, l = V.sub(d, V.mul(fw, h)); w += s / 3; const thick = mix(1.05, 0.2, s ** 0.7) + 0.55 * pull * clamp((s - 0.86) / 0.14) ** 2; return V.add(V.add(N0, V.add(V.mul(a, s * L), [0, -0.09 * L * s * (1 - s), 0])), V.add(V.mul(l, thick), V.mul(fw, Math.min(0, h)))); }); out.push({ c, col: Film.colorOf(nz, i), s: w }); } return out; };
            // her hand of light on the corner of it
            const grip = V.lerp(first, tip, 0.86), lead = V.norm(V.sub(C1, N0)), toLens = V.norm(V.sub(eye, grip)); if (tense) T.hands.R = { M: Tris.palm(V.add(grip, V.add(V.mul(lead, -0.2), [0, -0.07, 0])), V.add(lead, [0, 0.35, 0]), V.mul(toLens, -1)), curl: 0.42, thumb: 0.9, spread: 0.1, pole: [-0.3, -1, 0.2] }; else T.hands.R = Chip.between({ ...T, hands: { ...T.hands, R: { M: Tris.palm(V.add(V.lerp(grip, N0, 0.4 * E.out(snap / 0.8)), [0, 0.1 * E.out(snap / 0.5), 0]), V.add(V.mul(lead, 0.5), [0, 1, 0]), V.mul(toLens, -1)), curl: 0.15, thumb: 0, spread: 1.2, pole: [-0.3, -1, 0.2] } } }, T, 'R', seg(snap, 1.0, 2.2));
            Film.tris(F, T, { only: (p) => p !== 'nose' }); glow(T);
            const mine = ['cheekL', 'cheekR', 'hat'], ball = (p) => { const s = Folk.part(p, B, p === 'hat' ? q : { ...q, flat: 0 }, rb, EarlyCG.soup()); if (p !== 'hat') for (let i = 0; i < s.n * 3; i++) for (let k = 0; k < 3; k++) s.d[i * EarlyCG.ST + k] -= nB[k] * deep; return s; };
            if (tense) { show(B, { Q: { ...q, cheekL: 0, cheekR: 0, hat: 0 } }); for (const k of spike(tip)) F.live.color(k.col).look({ smooth: 0, gloss: 0.8 }).tri(...k.c); }
            else {
                // what was one solid goes over to his side of it, the far end first, and rounds up
                B.eye = F.cam.eye; show(B, { only: (p) => !mine.includes(p) && p !== 'handR' }); { const h = Folk.part('handR', B, { ...q, flat: 0 }, Folk.rig(B), EarlyCG.soup()), W = Folk.rig(B).armR.w, dz = V.dot(V.sub(W, [R[3], R[7], R[11]]), nB) * fl * 0.985; for (let i = 0; i < h.n * 3; i++) for (let k = 0; k < 3; k++) h.d[i * EarlyCG.ST + k] -= nB[k] * dz; for (let i = 0; i < h.n; i++) F.people.take(h, i); } const L = spike(C1).sort((a, b) => b.s - a.s), parts = mine.map(ball), all = parts.reduce((a, s) => a + s.n, 0); let m = 0;
                for (const s of parts) { if (snap < 0.22 * (m / all) + 0.13) Folk.part(mine[parts.indexOf(s)], B, { ...q, cheekL: 0, cheekR: 0, hat: 0 }, rb, F.people); m += s.n; }
                m = 0; for (const s of parts) for (let i = 0; i < s.n; i++, m++) { const v = E.back(clamp((snap - 0.22 * (m / all)) / 0.33), 1.6); if (v === 1) { F.people.take(s, i); continue; } const k = L[Math.floor((m / all) * L.length)], to = s.corners(i), c = k.c.map((p, j) => V.lerp(p, to[j], v)), n = V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0])); if (V.dot(n, V.sub(eye, c[0])) < 0) c.reverse(); F.people.color(V.lerp(k.col, Film.colorOf(s, i), clamp(v))).look({ single: 1 }).tri(...c); }
            }
            // until the gift has gone over nobody stands on its line: Taper comes round from behind Bap
            const come = clamp((x - 3.6) / 1.3); if (come < 1) { const e = [...O.taper.p], yw = O.taper.yaw, s = V.add(e, D([-1.5, 0, -1.5])); Moves.steps(O.taper, (v) => ({ p: V.lerp(s, e, v), yaw: yw }), come, 4); }
            show(O.taper);
        };

        // ── somebody there ─────────────────────────────────────────────────────────────────────
        // the pan of the balance: as the heap runs out the round of paving comes up through it
        const pan = () => mix(-0.03, Score.well(b) - 0.14, E.io((b - 110) / 0.55));
        const turn = () => {
            const x = beat - 440, w = Score.well(b), rim = (a, r, y) => [0.5 + r * Math.sin(a), y, r * Math.cos(a)]; F.cam = { eye: [0.2, 1.72, 4.35], at: [0.42, 0.55, -3.2], fov: 0.82 }; Marks.town(F, { level: pan() }); F.mirrorAt = [0, 1.2, 0];
            // out over the edge on the left and round it, a brook a hand deep, past everybody's heels
            const way = [[0.5, w + 0.3, 0.2], rim(-1.2, 1.45, Math.max(0.05, w + 0.5)), rim(-1.45, 1.8, 0.28), ...Array.from({ length: 9 }, (_, i) => rim(-1.75 - i * 0.36, 1.92, 0.12))];
            Props.stream(F.loose, F.t, { path: way, n: 900, speed: 4.2, width: 0.44, height: 0.2, head: clamp((x + 0.9) / 3.6), tail: clamp((x - 3.3) / 1.4), size: 1.1, seed: 4 });
            ORDER.forEach((n, i) => {
                const t = 0.28 * i, u = x - t, [px, pz] = S.RING[n], front = Math.atan2(0.2 - px, 4.35 - pz), dir = i % 2 ? 1 : -1, u1 = E.io((u + 0.5) / 0.5), u2 = E.out(u / 0.75), yaw = front + dir * (HALF * u1 + (HALF + 0.12) * u2 * 0.98), P = Folk.stand(n, { p: [px, 0, pz], yaw });
                if (u < 0) { P.browLift = 0.5; P.brow = 0.15; P.mouth = 0.5; P.look = [0, -0.4]; } P.y += 0.06 * E.bump((u + 0.5) / 0.5) + 0.05 * E.bump(u / 0.7);
                const go = Math.max(0, u - 1.0) * 0.5; if (go > 0) { Folk.walk(P, go); P.p = V.add(P.p, V.mul([Math.sin(yaw), 0, Math.cos(yaw)], go)); } show(P);
                // theirs, up out of the brook and on to them, while they turn
                if (u > -0.45 && u < 0.95) { const r = Folk.rig(P), A = Math.atan2(px - 0.5, pz), src = rim(A, 1.95, 0.14), Q = { ...Score.folk(n, F.t), front: 0, flat: 0 }, s = Folk.part('body', P, Q, r, EarlyCG.soup()); Folk.part('back', P, Q, r, s); const N = 110; for (let m = 0; m < N; m++) { const h = Film.hash(m, i), k = Math.floor(((m + 0.5) / N) * s.n), c = s.corners(k), e = Film.cen(c), st = -0.42 + 0.9 * h, v = (u - st) / 0.42; if (v <= 0 || v >= 1) continue; const g = Film.hash(m, i + 30), o = V.add(src, [0.9 * (g - 0.5) * Math.cos(A), 0.1 * h, -0.9 * (g - 0.5) * Math.sin(A)]), q = V.add(V.lerp(o, e, E.io(v)), V.mul(V.norm([e[0] - px, 0.3, e[2] - pz]), 0.22 * E.bump(v))), th = v * 7 + m, R = 0.045, nn = V.norm([Math.cos(th), 0.6, 1]), ex = V.norm(V.cross(nn, [0.2, 1, 0])), ey = V.cross(nn, ex); F.air.color(V.lerp(['#f7a92e', '#ff8c2a', '#f3d9b0', '#7ec8d8', '#e98a7c'].map((c) => EarlyCG.rgb?.(c) ?? c)[m % 5], Film.colorOf(s, k), clamp(v * 1.4 - 0.4))).look({ gloss: 0.4, single: 1 }).tri(...[0, 1, 2].map((j) => { const z = V.add(q, V.add(V.mul(ex, R * Math.cos(j * 2.094 + th * 0.4)), V.mul(ey, R * Math.sin(j * 2.094 + th * 0.4)))); return v > 0.7 ? V.lerp(z, c[j], (v - 0.7) / 0.3) : z; })); } }
            });
        };

        // ── the guitar given back ──────────────────────────────────────────────────────────────
        const give = () => {
            const x = beat - 444, w = Score.well(b), HERE = [-1.27, 0, 0.12], HIS = [-3.09, 0, -0.2], Y0 = Math.atan2(HERE[0] - HIS[0], HERE[2] - HIS[2]), walk = E.io((x - 2.45) / 1.45), go = [mix(HERE[0], 0, walk), 0, mix(HERE[2], 0, walk)], pn = E.io((x - 2.75) / 1.25);
            F.cam = { eye: V.lerp([-2.25, 1.38, 3.3], [-0.7, 1.32, 2.95], pn), at: V.lerp([-2.12, 1.17, 0], [-0.22, 1.18, 0], pn), fov: mix(0.74, 0.82, pn) }; Marks.town(F, { level: pan() }); F.mirrorAt = V.add(go, [0, 1.2, 0]);
            for (const n of Score.ROW) if (!['plinth', 'top', 'bap', 'bell', 'pear', 'shim'].includes(n)) show(Marks.pose(112, n, beat));
            // no, says she with the whole of her: his
            const no = Math.sin(clamp(x / 1.05) * PI * 4) * (1 - clamp(x / 1.15) ** 2), u = clamp((x - 1.15) / 1.4); go[1] = Math.hypot(go[0] - 0.5, go[2]) < 1.75 ? w : 0;
            const T1 = Tris.play(Tris.stand({ p: go, yaw: mix(Y0 + PI + 0.42, PI * 2, E.io((x - 2.45) / 1.3)) }), beat, { amp: seg(x, 2.8, 3.6) }); if (walk > 0 && walk < 1) Tris.walk(T1, 1.28 * walk, { stride: 0.42, arms: false }); const T0 = { ...T1, hands: { ...T1.hands }, tilt: [T1.tilt[0], T1.tilt[1] + 0.34 * no, T1.tilt[2]] };
            const G = Chip.guitarist(3 + x, { p: HIS, yaw: Y0, density: 1, joy: 1 }), Q = G.P; Q.y = Folk.SPEC.quoin.hip; Q.feet = Folk.stand('quoin').feet; Q.look = [0.1, x > 0.7 && x < 1.4 ? -0.8 : 0.3];
            const q = Chip.giveBack(Q, T0, G.G, u, { show: 1 });
            if (u < 0.55) { const R0 = Tris.rig(Tris.stand({ p: HERE, yaw: Y0 + PI + 0.42 })).R, A = { ...T0, hands: Object.fromEntries([['R', -1], ['L', 1]].map(([k, s]) => [k, { M: Tris.palm(mp(R0, [s * 0.36, 0.98 + 0.03 * no * s, 0.6]), md(R0, [s * 0.25, 1, 0.15]), md(R0, [0, 0.1, 1])), curl: 0.05, thumb: 0, spread: 1, pole: [s, -0.8, 0] }])) }, B = { ...T0, hands: { ...T0.hands } }; const v = seg(u, 0.08, 0.55, (q) => q), b0 = E.bump(clamp(v * 0.8 + 0.1)) * clamp((1 - v) * 5) * clamp(v * 5); T0.hands = {}; for (const k of ['R', 'L']) { const h = Chip.between(A, B, k, v), o = md(R0, [(k === 'L' ? 0.24 : -0.1) * b0, 0, 0.14 * b0]); if (!h.M) { T0.hands[k] = h; continue; } const M = [...h.M]; M[3] += o[0]; M[7] += o[1]; M[11] += o[2]; T0.hands[k] = { ...h, M, pole: V.lerp(h.pole ?? [k === 'L' ? 0.8 : -0.8, -0.65, -0.4], [k === 'L' ? 1 : -1, -0.35, 0.2], b0) }; } }
            // his pole, that leant on the rim of the fountain all this while: he stands it in front of him
            // and tries it like a string, with a thumb
            const LEN = 1.95, at = (u, l, y) => { const d = [Math.sin(Y0), 0, Math.cos(Y0)], z = [Math.cos(Y0), 0, -Math.sin(Y0)]; return V.add(V.add([HIS[0], y, HIS[2]], V.mul(d, u)), V.mul(z, l)); }, up = E.io((x - 2.5) / 0.42), foot = V.lerp([-2.5, 0, -0.72], at(0.74, -0.1, 0), up), dirP = V.norm(V.lerp([-0.04, 0.8, -0.58], [0, 1, 0], up)), P = (y) => V.add(foot, V.mul(dirP, y)), since = x - 3.0, amp = since > 0 ? 0.06 * Math.exp(-since * 1.6) : 0.035 * seg(x, 2.88, 3.0), swing = since > 0 ? Math.cos(since * 30) : 1, GRIP = mix(0.9, 1.52, up);
            const fwd = V.sub(at(1, 0, 0), at(0, 0, 0)), left = V.sub(at(0, 1, 0), at(0, 0, 0)), bow = (y, k = 1) => V.add(P(y), V.mul(fwd, -k * amp * swing * Math.sin(Math.min(1, y / GRIP) * PI) + (y > GRIP ? k * 0.4 * amp * swing * ((y - GRIP) / (LEN - GRIP)) : 0)));
            F.people.color('#8a5a3c').look({}).tube(Array.from({ length: 13 }, (_, i) => bow((i / 12) * LEN)), 0.033, 5, { phase: 0.25 }); if (since > 0 && since < 1.2) for (const k of [-0.9, 1.1, -1.6, 1.8]) F.lines.path(Array.from({ length: 13 }, (_, i) => bow((i / 12) * GRIP, k / (swing || 1))), '#f6d9b0', 1.1 * Math.exp(-since * 1.4));
            if (x > 2.1) {
                const hold = { ...Q, hands: { ...Q.hands } }, k = seg(x, 2.2, 2.5), done = seg(x, 3.02, 3.2), tip = V.add(P(0.84), V.mul(fwd, -amp * swing * 0.9 * (since > 0 ? 0 : 1))), wrist = V.sub(V.sub(V.sub(tip, V.mul(fwd, 0.2 + 0.2 * done + 0.12 * (1 - seg(x, 2.7, 2.9)))), [0, 0.17, 0]), V.mul(left, 0.045));
                Folk.grab(hold, 'L', V.sub(V.sub(P(GRIP), V.mul(fwd, 0.13)), V.mul(left, -0.06)), { fingers: V.add(fwd, [0, 0.15, 0]), palm: V.mul(left, -1), curl: 0.8, thumb: 0.8, pole: [1, -0.6, -0.2] });
                Folk.grab(hold, 'R', wrist, { fingers: fwd, palm: left, curl: 0.62, thumb: 0.05, pole: [-1, 0.1 - 0.6 * seg(x, 2.8, 3), -0.1 - 0.4 * seg(x, 2.8, 3)] });
                Q.hands = { L: x < 2.5 ? Chip.between(Q, hold, 'L', k) : hold.hands.L, R: (() => { const v = seg(x, 2.3, 2.8), h = Chip.between(Q, hold, 'R', v), M = [...h.M ?? []], o = V.mul(left, -0.55 * E.bump(v)); if (!M.length) return h; M[3] += o[0]; M[7] += o[1]; M[11] += o[2]; return { ...h, M, pole: V.lerp(h.pole ?? [-0.8, -0.65, -0.4], [-1, 0.15, 0.1], E.bump(clamp(v * 0.9 + 0.1))) }; })() }; Q.look = [0.05, mix(0.3, -0.35, seg(x, 2.5, 2.8))]; Q.mouth = mix(Q.mouth ?? 0.5, 1, seg(since, 0.05, 0.25)); Q.browLift = 0.8 * seg(since, 0, 0.15); Q.blink = E.bump((since - 0.35) / 0.3);
            }
            Film.folk(F, 'quoin', Q); if (q.chip && x < 2.3) Chip.draw(F.people, q.chip, { edge: { lines: F.lines, eye: F.cam.eye } }); if (G.string && u < 0.12) Chip.string(F.lines, G.string.a, G.string.b, { amp: G.string.amp, t: F.t, width: 1.3, ghosts: 5, n: 24 });
            const T = u < 1 ? T0 : T1; Film.tris(F, T); glow(T, 1.5, u >= 1);
            // the paving clicks level: a slab, and a ring of light
            const lv = x - 3.6; if (lv > 0) F.lines.path(Array.from({ length: 49 }, (_, i) => [0.5 + (1.75 + 0.5 * lv) * Math.sin((i / 48) * PI * 2), 0.012, (1.75 + 0.5 * lv) * Math.cos((i / 48) * PI * 2)]), '#fff2d0', 3.2 * (1 - lv / 0.6));
        };
        [applause, nose, turn, give][F.i]();
    },
});
