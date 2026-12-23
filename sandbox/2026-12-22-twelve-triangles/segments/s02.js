// 2 · UP (bars −15.87, the band of drums, to −6, drums alone). The drums are the porters: every hit is a foot or a
// load. One look teaches the law of the town (a house on a fingertip, one round orange that
// bends a back), the next one shows her what she wants to be, and the third takes it away.
Film.segment({
    id: 's02', from: -15.87, to: -6,
    shots: [[-15.87, 'She opens her eyes and the evening is there'], [-13.875, 'One man carries a house, another man carries an orange'], [-12, 'Four men bring the golden ball'], [-10.5, 'A flat box meets itself, round'], [-9, 'The ball is hoisted away from her'], [-7.345, 'She looks up, and runs']],
    setup() {
        const { V, frame, mm, mp } = EarlyCG, { E, seg, clamp, mix, path } = Film, T = Film.T0, HALF = Math.PI / 2, unit = (a) => V.norm(a);
        const on = (F, bar) => F.t - T(bar); // seconds since a hit
        const free = (o = {}) => Tris.stand({ guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) }, ...o });
        const palmUp = (x, y, z, s) => ({ M: Tris.palm([x, y, z], [s * 0.18, 1, 0.12], [-s * 0.62, 0.05, -0.8]), curl: 0.12, spread: 1, thumb: 0, pole: [s * 1, -0.75, 0.5] });
        // a chain of poses: [[bar it is reached, bars it takes, pose], …]
        const chain = (bar, K) => { let P = K[0][2]; for (let i = 1; i < K.length; i++) { const [b, d, Q] = K[i]; if (bar <= b - d) break; P = Chip.toward(P, Q, (bar - b + d) / d); } return P; };
        // a stamp: a ring of light that runs out over the paving
        const halo = (F, c, st, { speed = 9, life = 0.9, r0 = 0.3, width = 5, from = 0, to = Math.PI * 2 } = {}) => {
            if (st < 0 || st > life) return; const u = st / life, r = r0 + speed * st * (1 - 0.35 * u), n = 72;
            for (const [k, w] of [[0, 1], [0.16, 0.5], [0.34, 0.25]]) { const q = r - k * (0.5 + r * 0.08); if (q > 0.05) F.lines.path(Array.from({ length: n + 1 }, (_, i) => { const a = mix(from, to, i / n); return [c[0] + Math.sin(a) * q, 0.012, c[2] + Math.cos(a) * q]; }), '#fff0c0', width * w * (1 - u) ** 1.2); }
        };
        // her cheek on the metal, on the ball's outline as `eye` sees it
        const cheek = (gap, eye, { nod = 0, ...o } = {}) => { const P = free(o), C = Ball.REST; Ball.lay(P, C, Ball.rim(C, eye, 0.35), { side: 'R', gap, nod }); return Ball.palm(P, 'R', C, unit([0.34, 0.8, 0.5]), gap * 0.6, { fingers: [-1, 0.25, 0.1] }); };
        const orange = Plaza.mesh('orange11', 3), O = [Plaza.TREE[0] + 1.1, 1.78, Plaza.TREE[2] + 0.16];
        const fruit = (F, c, rot = [0, 0, 0]) => { const M = mm(frame(c, rot), frame([-O[0], -O[1], -O[2]])); F.cast.push({ s: orange, M }); return M; };
        // what a thing weighs, drawn on it: every edge of its mesh, once, in light
        const edges = (s) => { const seen = new Set(), L = [], key = (p) => p.map((v) => v.toFixed(3)).join(); for (let i = 0; i < s.n; i++) { const c = s.corners(i); for (let k = 0; k < 3; k++) { const p = c[k], q = c[(k + 1) % 3], a = key(p), b = key(q), id = a < b ? a + b : b + a; if (a !== b && !seen.has(id)) { seen.add(id); L.push([p, q]); } } } return L; };
        // one pose of a man into another, the shoes one after the other and off the ground
        const rise = (A, B, u) => {
            const P = Moves.mix(A, B, E.io(u)), W = (Q, k) => { const f = Q.feet[k], c = Math.cos(Q.yaw), n = Math.sin(Q.yaw); return [Q.p[0] + f.p[0] * c + f.p[2] * n, f.p[1], Q.p[2] - f.p[0] * n + f.p[2] * c]; }, c = Math.cos(P.yaw), n = Math.sin(P.yaw), far = B.p[0] > A.p[0] === Math.cos(B.yaw) > 0 ? 'L' : 'R';
            P.feet = Object.fromEntries(['R', 'L'].map((k) => { const v = clamp(k === far ? u / 0.55 : (u - 0.45) / 0.55), w = V.lerp(W(A, k), W(B, k), E.io(v)), x = w[0] - P.p[0], z = w[2] - P.p[2]; return [k, { p: [x * c - z * n, w[1] + 0.13 * E.bump(v), x * n + z * c], yaw: mix(A.yaw + (A.feet[k].yaw ?? 0), B.yaw + (B.feet[k].yaw ?? 0), E.io(v)) - P.yaw, pitch: mix(A.feet[k].pitch ?? 0, 0, v) + 0.5 * E.bump(v) }]; })); return P;
        };
        const WEB = { orange: edges(orange), house: edges(Plaza.houseMesh(14)) }, web = (F, name, M, col, w) => { if (w > 0.05) for (const [p, q] of WEB[name]) F.lines.line(mp(M, p), mp(M, q), col, w); };
        return { V, frame, mm, mp, E, seg, clamp, mix, path, T, HALF, unit, on, free, palmUp, chain, halo, fruit, cheek, web, rise, O };
    },
    draw(F, S) { const { V, frame, mm, mp, E, seg, clamp, mix, path, T, HALF, unit, on, free, palmUp, chain, halo, fruit, web, O } = S, b = F.bar, beat = F.beat;
        const show = (P, depth) => { Gang.sink(F, P, depth); return Gang.show(F, P); };
        // ── she opens her eyes ─────────────────────────────────────────────────────────────
        const wake = () => {
            // the camera was already leaning in, in the dark (s01), and goes on doing it
            const C = Marks.CAM[-16], lean = E.io((F.t - 17.45) / 6); F.cam = { ...C, at: V.add(C.at, [0, 0.1 * lean, 0]), fov: mix(0.84, 0.76, lean) }; Marks.town(F, { skip: ['orange11'] });
            const HIT = { eL: -15.76, eR: -15.642, aR: -15.51, aL: -15.395, lR: -15.27, lL: -15.165, thud: -14.375 }, grow = (h) => E.back((on(F, h) + 0.03) / 0.13, 2.4), kick = (h, k) => k * Math.exp(-on(F, h) / 0.12) * (on(F, h) >= 0 ? 1 : 0);
            const out = (s) => ({ p: [s * 1.42, 1.4, 0.22], r: [0, 0, -s * 1.5], curl: 0, spread: 1, thumb: 0 }), up = (s) => ({ p: [s * 1.12, 1.74, 0.15], r: [0, 0, -s * 0.7], curl: 0.1, spread: 1, thumb: 0 });
            const A = Tris.stand({ guitar: 'none', hands: { R: out(-1), L: out(1) } }), B = free({ yaw: 0.05 }), H = free({ yaw: 0.16, tilt: [0.05, 0, 0], look: [0.55, -0.8], hands: { R: palmUp(-1.12, 1.2, 0.62, -1), L: palmUp(1.0, 1.3, 0.7, 1) } }), H2 = { ...H, look: [-0.6, -0.75], tilt: [0.05, 0.05, 0.04] };
            const J = free({ yaw: 0.16, tilt: [-0.08, 0, 0.03], look: [-0.9, 0.3], hands: { R: up(-1), L: up(1) } }), Z = free({ yaw: 0.1, look: [-1, 0.1] });
            const P = chain(b, [[-16, 0, A], [-15.05, 0.1, B], [-14.82, 0.16, H], [-14.58, 0.1, H2], [-14.31, 0.07, J], [-13.95, 0.2, Z]]);
            const st = on(F, HIT.thud), D = T(-13.95) - T(HIT.thud), y = st > 0 && st < D ? path([[0, 0], [0.3, 0.98], [0.42, 0.98], [D, 0]], st) : 0;
            P.p = [0, y, 0]; const air = clamp(y / 0.3); for (const k of ['R', 'L']) P.feet[k] = { ...P.feet[k], p: [P.feet[k].p[0], 0.02 * air, P.feet[k].p[2]], pitch: 0.7 * air };
            if (b < -15.05) P.look = b < -15.55 ? [b < HIT.eR ? 0.3 : 0, 0.2] : b < HIT.lR ? [b < HIT.aL ? -1 : 1, -0.1] : [0, -1];
            const r = Tris.rig(P), gone = (x) => b < x;
            Tris.part('body', P, 0, { r }, F.live);
            // one eye a hit: the lid snaps up and over
            const lidOf = (h) => clamp(E.back((on(F, h) + 0.04) / 0.13, 3), 0, 1.25), bl = Film.pulse(beat + 64, 100, 5.4, 0) + E.bump((on(F, -14.95) + 0.05) / 0.14);
            for (const [k, h] of [[0, HIT.eR], [1, HIT.eL]]) if (!gone(h)) { const s = EarlyCG.soup(); Tris.paint(s, { ...P, lid: lidOf(h) * (1 - bl) }, r, Tris.B.d / 2 + 0.004); const h2 = s.n / 2; for (let i = 0; i < h2; i++) F.live.take(s, k * h2 + i); }
            // the limbs are lines, and a line is drawn from one end to the other
            const line = (pts, u, w) => { if (u <= 0) return; const L = pts.slice(1).map((p, i) => V.len(V.sub(p, pts[i]))), all = L.reduce((x, y2) => x + y2, 0) * u; let s = 0; const q = [pts[0]]; for (let i = 0; i < L.length; i++) { const e = i === L.length - 1 ? all - s : Math.min(L[i], all - s); if (e <= 0) break; q.push(V.lerp(pts[i], pts[i + 1], e / L[i])); s += L[i]; } F.lines.path(q, Tris.K.limb, w); };
            if (b > HIT.lL + 0.12) Tris.light(F.lines, P, r, Tris.NONE, F.t);
            else {
                for (const [h, a, t] of [[HIT.aR, r.armR, -1], [HIT.aL, r.armL, 1]]) { const u = grow(h); if (gone(h)) continue; line([a.sh, a.e, a.w], u, 3.4); const w = E.back((on(F, h) - 0.06) / 0.12, 2.6), g = (q) => mp(a.H, q); if (w > 0) { for (const x of [-0.07, 0, 0.07]) line([g([0, 0, 0]), g([x, 0.13, 0]), g([x * 1.15, 0.25, 0])], w, 2.6); line([g([0, 0.02, 0]), g([t * 0.12, 0.1, -0.02])], w, 2.6); } }
                for (const [h, l] of [[HIT.lR, r.legs[0]], [HIT.lL, r.legs[1]]]) if (!gone(h)) { const f = (q) => mp(l.M, q); line([l.hip, l.k, l.a, f([0, 0.03, 0]), f([0, 0.03, 0.26])], grow(h), 3.4); }
            }
            F.her = 12; halo(F, [-5.6, 0, 2.9], on(F, HIT.thud) + 0.12, { speed: 26, life: 0.75, width: 9, r0: 1.5 });
        };
        // ── a house on a fingertip, an orange that bends a back ─────────────────────────────
        // One picture, held, from the height of a shoe: he can hardly lift his next foot under one
        // small round orange, and behind him another strolls by with a tower on one finger
        const lane = () => {
            const q = beat + 56, ex = mix(0.25, 1.1, q / 8); F.her = 12;
            F.cam = { eye: [ex, 0.36, 8.7], at: [ex + 0.36, 2.52, 2.4], fov: 1.04 }; Marks.town(F, { skip: ['orange11', 'hill'] });
            F.still.push(Plaza.hill(2), Plaza.land(), Plaza.far()); // his house is still on his finger
            const P = Gang.finger('shim', { from: [-0.9, 0, 1.75], yaw: HALF, beat: q, hand: 'R' }), H = Props.house(14, frame(P.tip, [0.02 * Math.sin(beat * 2.1), HALF, 0.03 * Math.sin(beat * 1.7)]));
            show(P, 0); F.cast.push(H);
            // his knees give on the deep drum of 25.16, when it is plain what an orange is
            const LIT = -12.632, HEAVY = -12.379, st = on(F, HEAVY), sag = st > 0 ? 0.5 * Math.exp(-st / 0.5) * E.out(st / 0.1) : 0;
            const L = Gang.under('lug', { kind: 'ball', stride: 0.32, beat: q, from: [-0.1, 0, 4.95], yaw: 0.62, h: Gang.heft(224 * 4) + sag, w: 0.1, ahead: 0, split: 0.1, splay: -0.5 }), O1 = fruit(F, V.add(L.top, [0, 0.16, 0]));
            L.look = path([[-13.6, [-0.1, -0.6]], [-13.4, [0.25, 0.95]], [-12.45, [0.7, 0.85]], [-12.33, [0.2, 0.9]]], b); L.blink = E.bump((b + 13.5) / 0.09); L.brow = 0.55; show(L, 0.045);
            const glow = (h, w) => (on(F, h) < -0.01 ? 0 : w * (1 + 0.8 * Math.exp(-(on(F, h) + 0.01) / 0.07))); web(F, 'house', H.M, '#fff6dc', glow(LIT, 2.2)); web(F, 'orange', O1, '#fff6dc', glow(HEAVY, 1.3));
        };
        // ── the ball, from the paving ──────────────────────────────────────────────────────
        // It comes to her: she is clear of the last man, and once it is down the two on our side
        // straighten up and step away, so that there is nothing between the gold and us
        const four = () => {
            const k0 = (b + 12) / 1.5, hit = on(F, -11), o = Math.max(0, hit), y = mix(Gang.POLE.shoulder, 0.09, seg(b, -11.47, -11, E.in));
            F.cam = { eye: [mix(0.32, 0.46, k0), 0.17, 6.15], at: [mix(-1.12, -0.98, k0), 1.42, 0.6], fov: 0.93 };
            const C = Gang.poles(['lug', 'shim', 'plinth', 'quoin'], { step: Gang.step('ball', Math.min(beat, -46) + 48), from: [-2.4 - 0.56 * 2, 0, 1.4], yaw: HALF, y, x: [1.38, 0.4], beat });
            const p = [C.load[0], Math.max(Ball.R, C.load[1]), C.load[2]];
            Marks.town(F, { skip: ['orange*', 'water', 'jets'] });
            Plaza.ORANGES.forEach((_, i) => F.cast.push({ s: Plaza.mesh('orange' + i, 3), M: frame([0, 0.5 * Gang.hop(224, o - 0.02 * i, 0.5), 0]) }));
            const wy = Gang.hop(60, o, 0.18); F.cast.push({ s: Plaza.mesh('water', 3), M: frame([0, wy, 0]) }); F.loose.within(frame([0, wy, 0]), () => Plaza.jets(F.loose, F.t, 3));
            C.folk.forEach((Q, i) => {
                const n = Q.who, u = clamp((hit - 0.12 - 0.08 * [1, 0, 3, 2][i]) / 0.6), d = i % 2 ? 1 : -1, near = i < 2;
                if (u <= 0) return show(Q);
                const q = [-2.4 + (near ? (d > 0 ? 1.72 : -2.5) : d * 1.0), 0, near ? 2.3 : 0.2], B = Folk.stand(n, { p: q, yaw: near ? (d > 0 ? 3.75 : 1.9) : HALF - d * 0.35, brow: 0.3, mouth: -0.2, squash: 1 - 0.03 * Math.sin(F.t * 7 + i) });
                Moves.look(B, n === 'quoin' ? [2, 2.4, -3] : [p[0], 1.3, p[2]], { turn: 0.5 }); show(S.rise(Q, B, u));
            });
            // the stone throws her up, and she comes down turned to it
            const at = [mix(0.85, 0.6, clamp(o / 0.72)), path([[0, 0], [0.24, 0.55], [0.32, 0.55], [0.72, 0]], o), 0.1], air = clamp(at[1] / 0.25), P = Chip.toward(free({ p: at, yaw: -0.75, look: [-0.7, 0.55] }), free({ p: at, yaw: -1.2, look: [-0.5, 0.2], lid: 1.15 }), seg(hit, 0.02, 0.65));
            for (const k of ['R', 'L']) P.feet[k] = { ...P.feet[k], pitch: 0.7 * air };
            C.draw(F.people); if (hit < 0.2) C.sling(F.lines);
            Ball.meet(F, P, { p }); halo(F, [-2.4, 0, 1.4], hit, { speed: 12 });
        };
        // ── the two-shot ───────────────────────────────────────────────────────────────────
        const meet = () => {
            const az = 0.42 * (1 - seg(b, -10.5, -9.55)), d = mix(6.2, 5.3, seg(b, -10.5, -9.2));
            F.cam = { eye: [-1.62 + d * Math.sin(az), 1.55, 1.4 + d * Math.cos(az)], at: [-1.62, 1.16, 1.4], fov: 0.44 }; Marks.town(F); const C = Ball.REST;
            const facing = (gap, s, o = {}) => { const P = free(o); if (s !== null) Tris.walk(P, s); return Ball.lay(P, C, unit([1, 0.04, 0.12]), { side: 'front', gap, nod }); };
            const cheek = (gap, o) => S.cheek(gap, F.cam.eye, o);
            const nod = 0.11 * E.bump((b + 10.13) / 0.24), hum = b > -9.5 ? 0.012 * Math.sin((b + 9.5) * 12) : 0, wink = E.bump((b + 9.33) / 0.1); const w = seg(b, -10.5, -10.1), g = mix(0.95, 0.28, w), t = seg(b, -9.95, -9.68), c = seg(b, -9.72, -9.5);
            const P = Chip.toward(facing(g, w < 1 ? g : null, { look: [0, -0.1] }), cheek(mix(0.22, 0, c), { look: V.lerp([-0.9, 0.1, 0], [-0.4, -0.3, 0], c).slice(0, 2), lid: mix(1, 0.55, c) * (1 - wink), nod: hum }), t);
            // the turn is a step of the left foot; coming in to the metal is two, right and then left
            const lift = (k, y, dx) => { const f = P.feet[k], cy = Math.cos(P.yaw), sy = Math.sin(P.yaw); P.feet[k] = { ...f, p: [f.p[0] + dx * cy, f.p[1] + y, f.p[2] + dx * sy], pitch: (f.pitch ?? 0) + 2.2 * y }; };
            const cu = clamp((b + 9.72) / 0.22), way = (u) => 0.22 * (c - E.io(clamp(u))); lift('L', 0.16 * E.bump(t) + 0.1 * E.bump((cu - 0.45) / 0.55), cu > 0 && cu < 1 ? way((cu - 0.45) / 0.55) : 0); lift('R', 0.1 * E.bump(cu / 0.55), cu > 0 && cu < 1 ? way(cu / 0.55) : 0);
            Ball.meet(F, P, {});
        };
        // ── up ─────────────────────────────────────────────────────────────────────────────
        const up = () => {
            // a heave a beat, the big ones on the backbeat; between two the load hangs and gives a little
            const K = [[-9, [-2.4, 0.95, 1.4]], [-8.75, [-2.55, 1.75, 1.3]], [-8.5, [-3.5, 3.2, 0.3]], [-8.25, [-4.6, 4.4, -1.6]], [-8, [-6.2, 6.35, -4.0]], [-7.75, [-7.3, 7.7, -6.0]], [-7.5, [-7.0, 10.6, -9.0]], [-7.4, [-6.1, 12.35, -11.6]]];
            let i = 0; while (i + 2 < K.length && b >= K[i + 1][0]) i++; const u = clamp((b - K[i][0]) / (K[i + 1][0] - K[i][0])), e = i > 4 ? mix(clamp(u / 0.85), E.out(u / 0.85), 0.35) : E.out(u / 0.7);
            const p = V.add(V.lerp(K[i][1], K[i + 1][1], e), [0, -0.05 * E.bump((u - 0.6) / 0.4), 0]), knock = on(F, -7.4) / 0.08; if (knock > 0) p.splice(0, 3, ...V.lerp(K[7][1], Ball.TOP, clamp(knock) ** 2));
            const c = seg(b, -9, -8.1), eo = V.lerp([0.78, 0.6, 5.3], [1.0, 0.1, 4.7], c), ao = V.lerp([0.78, 0.21, 0], [0.42, 0.06, 0], c);
            F.cam = { eye: V.add(p, eo), at: V.add(p, ao), fov: mix(0.44, 0.62, c) }; Marks.town(F);
            const h = clamp((p[1] - 0.95) / 10), look = (x, y, z) => ({ p: [-0.72, 0, 1.4], yaw: x, tilt: [y, 0, z] });
            const A = S.cheek(0, [-1.62, 1.55, 6.7], { look: [-0.4, -0.3], lid: 0.55 }), B = free({ ...look(-0.5, 0.05, 0.3), look: [-1, 0.3], lid: 1.1, hands: { R: { p: [-0.9, 1.5, 0.5], r: [-0.3, 0, 0.9], curl: 0, spread: 1 }, L: Tris.rest(1) } }), D = free({ ...look(-1.6, -0.35, 0), look: [0, 1], hands: { R: { p: [-0.5, 2.0, 0.7], r: [-0.2, 0, 0.1], curl: 0.1, spread: 1 }, L: Tris.rest(1) } });
            const P = chain(b, [[-9, 0, A], [-8.86, 0.13, B], [-8.6, 0.2, D]]); P.tilt = [P.tilt[0] - 0.3 * h, P.tilt[1], P.tilt[2]]; P.p = V.add(P.p, [0.045 * seg(b, -9, -8.97) * (1 - seg(b, -8.92, -8.8)), 0, 0]); if (b > -8.6) { const k = seg(b, -8.55, -7.6); P.yaw = mix(-1.6, -2.6, k); P.p = V.lerp(P.p, [0, 0, 0], k); }
            Ball.meet(F, P, { p, grow: 1 + 1.6 * h }); Ball.rope(F.lines, p, [p[0] * 0.3 - 6.1 * 0.7, 30, p[2] * 0.3 - 11.6 * 0.7]);
            // who pulls: four men at the foot of the arcade, heels in, a heave a beat
            const yR = 0.95, R = [[-2.7, 0.75, -7.75], [-8.6, 0.72, -7.75]], G = [];
            ['quoin', 'plinth', 'shim', 'lug'].forEach((n, k) => { const Q = Gang.heave(n, { rope: R, p: [-3.75 - 1.12 * k, 0, -7.75], side: k % 2 ? 1 : -1, beat: beat + 36, per: 1, slip: 0.1, k }); G.push(...Q.grips); show(Q); });
            Gang.rope(F.lines, ...R, { sag: 0.01, grips: G }); F.lines.path([R[0], [-2.7, 4.02, -8.3]], '#ffe2a0', 2.2); F.lines.path([[-2.7, 4.02, -8.3], [-6.1, 30, -11.6]], '#ffe2a0', 2.2);
            F.hud = 1 - seg(b, -7.67, -7.62);
        };
        // ── down ───────────────────────────────────────────────────────────────────────────
        const down = () => {
            const p = Ball.TOP; const cr = seg(b, -7.2, -6.0); F.cam = { eye: V.lerp([-4.7, 14.4, -11.5], [-3.7, 13.6, -7.9], cr), at: V.lerp([-2.1, 0, -3.6], [-2.6, 0, -4.0], cr), fov: mix(1.06, 0.98, cr), roll: Math.PI }; Marks.town(F, { skip: ['south'] }); F.hud = 0;
            const go = seg(b, -6.95, -6, (v) => clamp(v)), route = [[0, [0, 0, 0]], [0.12, [-0.7, 0, 0.1]], [0.36, [-3.7, 0, 0.1]], [0.58, [-5.2, 0, -2.6]], [0.8, [-5.35, 0, -6.4]], [1, [-5.1, 0, -10]]], at = (u) => path(route, clamp(u));
            // the square looks up; then it is a line, and the line runs
            const W = at(go), d = V.sub(at(go + 0.03), at(go - 0.03)), m = Array.from({ length: 20 }, (_, i) => V.len(V.sub(at(((i + 1) * go) / 20), at((i * go) / 20)))).reduce((x, y) => x + y, 0), run = seg(b, -7.02, -6.84), breath = 0.03 * Math.sin(F.t * 5);
            const A = free({ yaw: -2.7, tilt: [-1.08 + breath, 0, 0.04], shift: [0, -0.1], look: [0, 0.4], hands: { R: { p: [-0.95, 1.35, -0.25], r: [0.3, 0, 1.2], curl: 0.1, spread: 1 }, L: { p: [0.95, 1.3, -0.2], r: [0.3, 0, -1.2], curl: 0.1, spread: 1 } } });
            const R = free({ yaw: Math.atan2(d[0], d[2]), tilt: [0.2, 0, 0] }); if (go > 0) Tris.walk(R, m, { stride: 1.05, lift: 0.3 });
            const P = Chip.toward(A, R, run), y = 0.22 * Math.abs(Math.sin((m / 1.05) * Math.PI)) * run + 1.3 * E.bump((go - 0.76) / 0.2); P.p = [W[0], y, W[2]]; if (run >= 1) P.yaw = R.yaw; Ball.meet(F, P, { p, grow: 2.5 });
            for (const n of Folk.PORTERS) show(Marks.pose(-6, n, beat), 0);
            const a = seg(F.t, 34.2, 34.3) * (1 - seg(F.t, 35.9, 36)); if (a > 0) F.over.push((c) => { c.globalAlpha = a; for (const [d, k] of [[5, '#17303b'], [0, '#fdf6e4']]) EarlyCG.caption(c, 'TWELVE TRIANGLES', 96 + d, 992 + d, 66, k); });
        };
        [wake, lane, four, meet, up, down][F.i]();
    },
});
