// 9 · BEHIND HER BACK (bars 51 to 61). One long glide, no beat in the camera; the beat is what
// comes out the other side.
Film.segment({
    id: 's09', from: 51, to: 61,
    shots: [[51, 'She plays, and what passes behind her comes out poor'], [53, 'They go in curved and come out folded'], [54.5, 'The bow that does not fit'], [55, 'One clap wears out thirteen pairs of hands'], [59, 'Ten fingers open'], [60, 'She drops the plectrum']],
    setup() {
        const { V, frame, mm, mp, md } = EarlyCG, { E, clamp, mix, path, seg } = Film, DEG = Math.PI / 180;
        // ── the glide: a spiral round her that begins at her three quarters, slowly, and then keeps one speed. Angle from the lens (+z) towards the
        // right, radius, integrated once at 1/200 of a bar. The far side of her at each bar is
        // where things change: the fountain at 52, the tree at 53, a couple a beat from 53.25
        const G = { step: 1 / 200, a: [] }, R = (b) => 2.0 + 1.05 * E.io((52.1 - b) / 1.2) + 2.0 * E.io((b - 52.55) / 1.9), SPEED = 2.0 * 67 * DEG;
        { const rate = (b) => mix(0.08, 1, E.io((b - 51) / 1.25)) * ((b) => { const dr = b < 52.4 ? 0 : (R(b + 1e-3) - R(b - 1e-3)) / 2e-3; return Math.sqrt(Math.max(0.05, SPEED ** 2 - dr * dr)) / Math.max(2, b < 52.4 ? 2 : R(b)); })(b), n = Math.round(4.2 / G.step); let a = 0; for (let i = 0; i <= n; i++) { G.a.push(a); a -= rate(51 + (i + 0.5) * G.step) * G.step; } const k = G.a[Math.round(1 / G.step)]; G.a = G.a.map((v) => v - k + 34 * DEG); }
        const angle = (b) => { const x = clamp((b - 51) / G.step, 0, G.a.length - 1.001), i = Math.floor(x); return mix(G.a[i], G.a[i + 1], x - i); };
        const lens = (b) => { const a = angle(b), r = R(b); return [Math.sin(a) * r, 0, Math.cos(a) * r]; };
        // a point behind her: d metres beyond her on the line from the lens at bar b, w to the left of the picture
        const behind = (b, d, w = 0) => { const a = angle(b), u = [-Math.sin(a), 0, -Math.cos(a)], l = [-Math.cos(a), 0, Math.sin(a)]; return V.add(V.mul(u, d), V.mul(l, w)); };
        // ── the dune is their stage: how high it stands at (x, z) when the heap is N, read from
        // the seats of its last triangles
        const FIELD = new Map(), CELL = 0.25, X0 = -1.5, Z0 = -4.5, NX = 30, NZ = 30;
        const field = (k) => { let f = FIELD.get(k); if (f) return f; const w = new Float64Array(NX * NZ), h = new Float64Array(NX * NZ); f = new Float64Array(NX * NZ);
            for (let i = k * 2000 - 3500; i < k * 2000; i++) { const c = Film.cen(Props.coin(i).c), x = (c[0] - X0) / CELL, z = (c[2] - Z0) / CELL, i0 = Math.round(x), j0 = Math.round(z); for (let i1 = i0 - 1; i1 <= i0 + 1; i1++) for (let j1 = j0 - 1; j1 <= j0 + 1; j1++) if (i1 >= 0 && j1 >= 0 && i1 < NX && j1 < NZ) { const q = Math.exp(-((x - i1) ** 2 + (z - j1) ** 2) * 1.6); w[j1 * NX + i1] += q; h[j1 * NX + i1] += q * c[1]; } }
            for (let i = 0; i < NX * NZ; i++) f[i] = h[i] / (w[i] + 0.8); FIELD.set(k, f); return f; };
        const dune = (N, x, z) => { const k = N / 2000, k0 = Math.floor(k), at = (f) => { const u = clamp((x - X0) / CELL, 0, NX - 1.001), v = clamp((z - Z0) / CELL, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v); return mix(mix(f[j * NX + i], f[j * NX + i + 1], u - i), mix(f[(j + 1) * NX + i], f[(j + 1) * NX + i + 1], u - i), v - j); }; return mix(at(field(k0)), at(field(k0 + 1)), k - k0); };
        // the way they dance: over the crest of the dune, from the right of the picture to the left
        const WAY = [[20, 4.4], [60, 3.1], [95, 2.5], [130, 2.5], [160, 3.3], [185, 4.8], [200, 6.5]], LONG = []; { let s = 0, q = null; for (let d = 20; d <= 200; d++) { const r = path(WAY, d), p = [Math.sin(d * DEG) * r, 0, Math.cos(d * DEG) * r]; if (q) s += V.len(V.sub(p, q)); q = p; LONG.push([s, p, d]); } }
        const along = (s) => { let i = 0; while (i + 2 < LONG.length && LONG[i + 1][0] < s) i++; return V.lerp(LONG[i][1], LONG[i + 1][1], (s - LONG[i][0]) / (LONG[i + 1][0] - LONG[i][0])); };
        const metres = (b) => { const d = (angle(b) + Math.PI) / DEG; let i = 0; while (i + 2 < LONG.length && LONG[i + 1][2] < d) i++; return mix(LONG[i][0], LONG[i + 1][0], d - LONG[i][2]); };
        // ── the line of the claps: a file of people three quarters to the lens, all looking to the left,
        // where she plays. The lens runs along it with faces and hands in the picture and slows down
        // on every clap: PEOPLE CLAP THEIR HANDS AWAY. At its end Quoin, a porter at either side of him
        const FILE = Score.CLAPS, LINE = { D: 1.3, Q: 3.1, Z: 2.75, YAW: -0.72 }, HIT = (i) => (i ? Math.min(233, 222 + i) : 221);
        // where each one's two hands meet: x, and height
        const SPOTX = (i) => LINE.Q + (i === 12 ? -0.98 : i === 11 ? 0.78 : 1.6 + LINE.D * (10 - i));
        const VIEW = FILE.slice(0, 11).map((_, i) => SPOTX(i) + 0.22).concat(LINE.Q);
        const lensX = (beat) => { const c = clamp(beat - 222, 0, 11), p = c - 0.72 * Math.sin(c * Math.PI * 2) / (Math.PI * 2), i = Math.min(10, Math.floor(p)); return mix(VIEW[i], VIEW[i + 1], p - i) + 0.05 * (221.4 - Math.min(beat, 222)); };
        // how high the lens is (it has to go up for Taper, who is twice anybody's height) and how far off
        const lensY = (beat) => 1.05 + 0.82 * E.bump((beat - 229.05) / 1.9) ** 1.3 + 0.07 * E.io((beat - 232.2) / 0.9), lensD = (beat) => mix(2.95, 3.4, E.io((beat - 232.1) / 1.0));
        const clapper = (i, d) => {
            const n = FILE[i], S0 = Folk.SPEC[n], first = i === 0, P = Folk.stand(n, { yaw: i === 12 ? 0.5 : LINE.YAW + 0.12 * Math.sin(i * 2.4) }), q = Score.folk(n, 0).handL;
            // hanging, up and open, together on the beat, and then two stumps to look at
            const near = E.io((d + (first ? 1.6 : 1.25)) / 0.45), shut = E.in((d + 0.5) / 0.5), apart = E.io((d - 0.5) / 0.35), u = d < 0 ? 1 - shut : 0;
            const sad = E.io((d - 0.38) / 0.25), pull = E.bump((d + 0.62) / 0.6);
            if (n === 'taper') P.bend = { a: 0.3 + 0.25 * sad, k: 0, at: 0.5, dir: 0 };
            P.tilt = [0.05 + 0.1 * shut * (1 - sad) - 0.06 * pull + 0.05 * sad, 0, 0]; P.squash = 1 - 0.05 * E.bump((d + 0.12) / 0.4); P.y -= 0.02 * E.bump((d + 0.1) / 0.4);
            const A = { ...P, hands: { ...P.hands } }; Moves.clap(A, 0, { u, q });
            P.met = A.met; P.hands = Moves.mix(P, A, near).hands;
            if (apart > 0) { const B = { ...P, hands: { ...P.hands } }; stumps(B); P.hands = Moves.mix(P, B, apart).hands; }
            Object.assign(P, { mouth: mix(0.75, -0.55, sad), open: mix(0.35 * (1 - shut), 0.45, sad), browLift: mix(0.35, 1.0, sad), brow: mix(0, 0.65, sad), lid: mix(1, 1.12, sad), blink: d > -0.1 && d < 0.12 ? 1 : 0, look: [mix(-0.35, 0.1, sad), mix(0.05, -0.8, sad)] });
            const c = Moves.contact(P); P.p = [SPOTX(i) - c[0], 0, LINE.Z + 0.3 - c[2]]; return P;
        };
        // the two wrists held out side by side in front of their eyes
        const stumps = (P) => { const m = P.met, up = Math.max(0, Folk.SPEC[P.who].face - 0.1 - m[1]) * 0.55; for (const [k, s] of [['R', -1], ['L', 1]]) Moves.hand(P, k, [s * 0.12, m[1] + 0.02 + up, m[2] + 0.02], { fingers: [-s * 0.1, 1, 0.35], palm: [0, 0.3, -1], space: 'body', round: P.hands[k].round, pole: [s, -0.8, 0.1] }); };
        // worn out by one clap, from the fingertips to the wrist, and thrown over their heads towards her
        const wear = (F, s, d, seed) => {
            const f = [Math.sin(LINE.YAW) * 0.6, 0.8, Math.cos(LINE.YAW) * 0.6], n = s.n, L = Array.from({ length: n }, (_, i) => [V.dot(s.centre(i), f), i]).sort((a, b) => b[0] - a[0]), sec = 0.447;
            L.forEach(([, i], j) => {
                const h = Film.hash(i, seed), g = Film.hash(i, seed + 7), dep = 0.24 + 0.28 * (j / n) + 0.05 * (h - 0.5), t = (d - dep) * sec, c = s.corners(i); if (t <= 0) return void F.people.color(Film.colorOf(s, i)).look({ gloss: 0.3, single: 1 }).tri(...c);
                if (t > 0.4) return; const m = Film.cen(c), v = [-(1.6 + 2.6 * h), 3.6 + 2.2 * g, -(0.6 + 1.6 * Film.hash(i, seed + 3))], p = [m[0] + v[0] * t, m[1] + v[1] * t - 1.6 * t * t, m[2] + v[2] * t];
                const a = t * (9 + 14 * g), ax = V.norm([h - 0.5, g - 0.5, 0.7]), cs = Math.cos(a), sn = Math.sin(a), grow = 1 + E.io(t / 0.12) * (0.026 / (V.len(V.sub(c[0], m)) + 1e-4) - 1), r = (q) => { const w = V.mul(V.sub(q, m), grow), x = V.cross(ax, w), e = V.dot(ax, w) * (1 - cs); return [0, 1, 2].map((o) => p[o] + w[o] * cs + x[o] * sn + ax[o] * e); };
                F.air.color(Film.colorOf(s, i)).look({ gloss: 0.3, single: 1 }).tri(r(c[0]), r(c[1]), r(c[2]));
            });
        };
        // Quoin: his arms folded low, on the cream band, and one hand laid flat for anybody to see
        const wall = (beat) => {
            const P = Folk.stand('quoin', { p: [LINE.Q, 0, LINE.Z - 0.25], yaw: -0.12 }), X = Folk.root(P), arm = (k, w, f, n, o) => Folk.grab(P, k, mp(X, w), { fingers: md(X, f), palm: md(X, n), ...o });
            arm('L', [0.0, 0.79, 0.34], [-1, 0.12, -0.35], [-0.35, 0, -1], { curl: 0.12, thumb: 0.3, spread: 0.1, pole: [1, -0.8, -0.2] }); arm('R', [0.0, 0.87, 0.44], [1, 0.1, -0.16], [-0.16, 0, -1], { curl: [0.06, 0.08, 0.1, 0.13], thumb: 0.05, spread: 0.55, pole: [-1, -0.8, 0.1] });
            const look = Film.path([[232, [-0.9, 0]], [233.3, [-0.9, -0.1]], [233.55, [0.9, -0.45]], [234.4, [0.9, -0.45]], [234.62, [-0.9, -0.5]], [235.3, [-0.9, -0.5]], [235.5, [0.1, -0.9]], [236, [0.1, -0.9]]], beat);
            P.look = look; P.lid = 0.62; P.brow = -0.25; P.mouth = -0.5; P.blink = E.bump((beat - 234.42) / 0.3); return P;
        };
        // ── her two hands of brick: a paddle that shuts, and the thumb and the fingers jump out of it one
        // by one. On the right the first finger and the thumb come last, because they hold the chip.
        // j: 0 first finger .. 3 little, 4 thumb. OPEN: the beat each is there, the hits of the score
        const OPEN = { L: [237, 237.25, 237.5, 237.75, 236.75], R: [239.5, 239, 238.5, 238, 239.5] }, FREE = 239.62, pop = (x) => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
        const CUM = { L: [[608, 0], [176, 1], [176, 2], [176, 3], [176, 4]], R: [[596, 0], [176, 1], [176, 2], [364, 3]] };
        // the first finger and the thumb of the right, brick or not, meet at c, in the hand; N is the way
        // the painted side looks and U where its point goes
        const PINCH = { m: 0.8, th: 0.81, c: [-0.08, 0.152, -0.14], N: V.norm([0.05, 0.42, -0.9]), U: [-0.8, 0.62, 0] };
        const hands = (T, beat) => {
            const L = { M: Tris.palm([0.52, 1.08, 0.84], [0.22, 1, 0.06], [-0.14, 0.0, 1]), spread: 1.1, pole: [0.6, -1, 0.3] }, R = { M: Tris.palm([-0.36, 1.12, 0.84], [-0.2, 1, 0.1], [0.2, -0.1, 1]), spread: 1.1, pole: [-0.35, -1, 0.7] }, wag = (k) => 0.03 * Math.sin((beat - 239.6) * 9 + k) * E.io((beat - 239.7) / 0.2);
            const shut = mix(0.12, 1, E.io((beat - 236.12) / 0.4)); L.curl = [0, 1, 2, 3].map((j) => mix(shut, 0.03 + wag(j), pop(beat - OPEN.L[j]))); L.thumb = mix(shut, -0.15, pop(beat - OPEN.L[4]));
            R.curl = [0, 1, 2, 3].map((j) => mix(PINCH.m, 0.03 + wag(j + 4), pop(beat - OPEN.R[j]))); R.thumb = mix(1, -0.15, pop(beat - OPEN.R[4])); T.hands.L = L; T.hands.R = R; return { L, R };
        };
        // where the chip is while two fingers have it, and after: a breath in the air, a push, and down
        const pinched = (H) => { const y = V.norm(V.sub(PINCH.U, V.mul(PINCH.N, V.dot(PINCH.U, PINCH.N)))), h = Chip.home(), k = 0.5, Y = md(H, y), Z = md(H, PINCH.N), X = V.cross(Y, Z), c = mp(H, PINCH.c), p = V.add(c, V.mul(Y, k * 0.42 * -h.base)); return EarlyCG.basis(V.mul(X, k), V.mul(Y, k), V.mul(Z, k), p); };
        const bloom = (F, T, k, h, beat, d) => {
            const side = k === 'L' ? 1 : -1, H = Tris.rig(T)['arm' + k].H, q3 = EarlyCG.soup(); q3.color(Tris.K.limb).look({ smooth: 1, gloss: 0.7, chrome: 0.55 * Score.her(F.t).chrome }).within(H, () => Tris.hand(q3, side, 3, h));
            const brick = (fn) => { const b = EarlyCG.soup().color(Tris.K.limb).look({}); b.within(H, () => fn(b)); return Array.from({ length: b.n }, (_, i) => [b, i]); }, part = (a, b) => Array.from({ length: b - a }, (_, i) => [q3, a + i]), finger3 = (j) => part(360 + 200 * j, 560 + 200 * j);
            const fold = (b, x, w, m, g = 0) => { b.at([x, 0.17, 0], [-m * 1.5, 0, 0], () => b.at([0, 0.065, 0], [0, 0, 0], () => b.box(w, 0.13 - g, 0.075))); b.at([x, 0.17 + 0.13 * Math.cos(m * 1.5), -0.13 * Math.sin(m * 1.5)], [-m * 3, 0, 0], () => b.at([0, 0.045, 0], [0, 0, 0], () => b.box(w - 0.004, 0.1, 0.068))); };
            const palm = (b) => b.at([0, 0.09, 0], [0, 0, 0], () => b.box(0.21, 0.18, 0.09)), thumb = (b) => (k === 'R' ? b.at([-0.086, 0.05, -0.03], [-PINCH.th, 0, 0], () => b.at([0, 0.068, 0], [0, 0, 0], () => b.box(0.062, 0.15, 0.062))) : b.at([side * 0.1, 0.07, -0.01], [-0.4 * h.thumb, 0, -side * mix(0.75, 0.15, clamp(h.thumb))], () => b.at([0, 0.06, 0], [0, 0, 0], () => b.box(0.062, 0.15, 0.065)))), box = (j) => brick((b) => fold(b, side * (0.078 - j * 0.053), 0.049, clamp(h.curl[j])));
            const mitten = brick((b) => { palm(b); fold(b, 0, 0.2, clamp(h.curl[1])); thumb(b); }), PALM = part(0, 360), TH = part(1160, 1360);
            const G = k === 'L' ? [[mitten, [...PALM, ...TH], [0, 1, 2, 3]], [box(0), finger3(0)], [box(1), finger3(1)], [box(2), finger3(2)], [box(3), finger3(3)]] : [[mitten, [...PALM, ...finger3(3)], [0, 1, 2, 4]], [box(2), finger3(2)], [box(1), finger3(1)], [[...box(0), ...brick(thumb)], [...finger3(0), ...TH]]];
            // so many have landed: they fill the hand in this order, and the counter says the same number
            const M = Film.planOf(d); let have = 0, n0 = F.live.n; for (const f of M) if (F.t >= f.land) have++; let left = have, cum = 0; const seats = [], put = ([s, i]) => F.live.take(s, i);
            G.forEach(([lo, hi, bricks], g) => {
                const need = CUM[k][g][0], got = clamp(left, 0, need), full = bricks ? [...hi, ...(bricks.flatMap((j) => (j === 4 ? brick(thumb) : box(j))))] : hi, old = Math.floor((lo.length * got) / need); left -= got;
                for (let i = 0; i < need; i++) seats.push(full[Math.min(full.length - 1, i + Math.floor((lo.length * i) / need))]);
                if (g && have < CUM[k][0][0]) return; // still inside the mitten
                const show = bricks && have >= need ? hi : full.slice(0, got + old); show.forEach(put); lo.slice(old).forEach(put);
            });
            for (const f of M) if (F.t >= f.dep && F.t < f.land) { const [s, i] = seats[f.seat], c = s.corners(i), w = Film.hash(f.seat, 3), g = Film.hash(f.seat, 5), p = [1.5 + 0.9 * g, 2.1 + 0.7 * w, 1.5 + 0.5 * (g - 0.4)], z = 0.03; Film.fly(F.air, [p, V.add(p, [z, 0, 0]), V.add(p, [0, z, 0])], c, EarlyCG.rgb(SKIN[f.seat % SKIN.length]), Film.colorOf(s, i), (F.t - f.dep) / (f.land - f.dep), w, { lift: 0.05, scatter: 0.3, size: 0.32 }); }
            return F.live.n - n0;
        };
        const SKIN = ['#e8b184', '#f0d2b4', '#a9b8dc', '#f3d9bd', '#efc6a0', '#c9b8dd', '#f0c98a', '#eab09a', '#f0b9a0', '#ffe9ad'];
        // the chip from her fingers to the paving: it squirts out of them like soap, is on the ground on
        // beat 241, takes one more leap and is lying there from 242.4, in the right half of the picture
        const END = [-1.95, 0, 2.45], HOP = [[-1.0, 0, 1.75], [-1.74, 0, 2.27]], SEC = 0.447;
        const chipAt = (beat, M0) => {
            if (beat <= FREE) return M0; const h = Chip.home(), at0 = mp(M0, [0, 0, 0]), leg = beat < 241 ? 0 : beat < 242 ? 1 : 2, u = leg === 0 ? (beat - FREE) / (241 - FREE) : leg === 1 ? beat - 241 : E.out((beat - 242) / 0.55);
            const T1 = (241 - FREE) * SEC, t = u * T1, p = leg === 0 ? V.lerp(at0, HOP[0], u) : leg === 1 ? V.lerp(HOP[0], HOP[1], u) : V.lerp(HOP[1], END, u), face = 0.35, lie = [-1.12, face - 0.25, 0.12];
            // it turns over in the air and always comes round with its painted side to us
            const spin = leg === 0 ? [0.5 * Math.sin(u * 9) * (1 - u), 0.5 * Math.sin(u * 7) * (1 - u), 0] : leg === 1 ? [-0.25 * u, face * u, -0.6 - Math.PI * 1.9 * u] : null;
            const R0 = leg === 0 ? mm(mm(frame([0, 0, 0], spin), unit(M0)), frame([0, 0, 0], [0, 0, 5.1 * u])) : null, R1 = leg === 1 ? frame([0, 0, 0], spin) : null, w = leg === 2 ? E.io((beat - 242) / 0.42) : 0, rock = leg === 2 ? 0.16 * Math.sin((beat - 242.4) * 15) * Math.exp(-Math.max(0, beat - 242.4) * 6) * (beat > 242.4 ? 1 : 0) : 0;
            const R = leg === 0 ? turn(R0, frame([0, 0, 0], [0, 0, -0.6]), E.io((u - 0.55) / 0.45)) : leg === 1 ? R1 : frame([0, 0, 0], [mix(-0.25, lie[0], w) + rock, mix(face, lie[1], w), mix(-0.6 - Math.PI * 1.9, lie[2] - Math.PI * 2, w)]);
            const M = mm(R, [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0]); M[3] = p[0]; M[11] = p[2]; const low = Math.min(...h.c.map((c) => mp(M, c)[1])), v0 = (4.9 * T1 * T1 - at0[1]) / T1;
            M[7] = leg === 0 ? mix(at0[1] + v0 * t - 4.9 * t * t, -low + 0.006, E.io((u - 0.8) / 0.2)) : 0.006 - low + (leg === 1 ? 1.35 * u * (1 - u) : 0); return M;
        };
        const unit = (M) => { const k = V.len([M[0], M[4], M[8]]); return M.map((v, i) => (i % 4 === 3 ? 0 : v / k)); }, turn = (A, B, u) => { if (u <= 0) return A; const c = (M, i) => [M[i], M[4 + i], M[8 + i]], y = V.norm(V.lerp(c(A, 1), c(B, 1), u)), z0 = V.lerp(c(A, 2), c(B, 2), u), z = V.norm(V.sub(z0, V.mul(y, V.dot(z0, y)))); return EarlyCG.basis(V.cross(y, z), y, z, [0, 0, 0]); };
        // Quoin on his mark, down on his heels: first his shadow, then the big left hand, flat over the
        // chip on beat 243; it shuts, and goes up shut to his chest. The eyes last, and they go to her
        const catcher = (beat) => {
            const fall = E.in((beat - 242.25) / 0.72), shut = E.io((beat - 243.08) / 0.3), up = E.io((beat - 243.34) / 0.55);
            const A = Folk.stand('quoin', { p: [-3.0, 0, 2.7], yaw: mix(1.3, 1.05, up) }); A.y = mix(0.3, 0.4, up); A.tilt = [mix(mix(0.3, 0.72, fall), 0.12, up), -0.1, 0]; A.shift = [0, 0.1 * (1 - up)]; A.feet.R.p = [-0.24, 0, -0.18]; A.feet.L.p = [0.2, 0, 0.22];
            const w = [END[0] - mix(0.62, 0.24, fall) - 0.02 * shut, mix(1.35, 0.1, fall) + 0.08 * shut, END[2]], X = Folk.root(A), c = mp(X, [0.3, 0.6, 0.62]);
            const f = V.norm(V.lerp([1, mix(mix(0.5, 0.0, fall), -0.62, shut), 0.1], md(X, [-0.35, 1, 0.15]), up)), n = V.norm(V.lerp([mix(0.5, 0, fall), -1, 0.12], md(X, [0, 0.1, -1]), up)), arc = E.bump(up) * 0.16;
            Folk.grab(A, 'L', V.add(V.lerp(w, c, up), [arc, 0, arc]), { fingers: f, palm: n, curl: mix(mix(0.05, 0.1, fall), 1, shut), thumb: mix(-0.1, 1, shut), spread: 0.9 * (1 - shut), pole: [0.4, 1 - 1.6 * up, -0.6] });
            Object.assign(A, { look: path([[242, [0.2, -0.9]], [243.55, [0.2, -0.9]], [243.72, [0.85, 0.1]]], beat), lid: mix(0.9, 0.66, up), brow: mix(0, -0.35, up), mouth: -0.3, blink: E.bump((beat - 243.5) / 0.22) });
            const palm = mp(Folk.rig(A).armL.H, [0, 0.13, -0.05]); return { P: A, shut, palm };
        };
        return { catcher, hands, pinched, chipAt, bloom, LINE, FILE, HIT, lensX, lensY, lensD, clapper, wear, wall, angle, R, lens, behind, dune, along, metres };
    },
    draw(F, S) {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, b = F.bar, beat = F.beat, N = Score.heap(F.t);
        const show = (P, o) => { const a = F.people.n, r = Gang.show(F, P, o); (F.who ??= {})[P.who] = [a, F.people.n]; return r; };
        const face = (p, off = 0) => Math.atan2(F.cam.eye[0] - p[0], F.cam.eye[2] - p[2]) + off, high = (p, k = 0.06) => [p[0], Math.max(0, S.dune(N, p[0], p[2]) - k), p[2]];
        // one leap a beat: the metres are covered in the air
        const leap = (x) => Math.floor(x) + E.io((x - Math.floor(x) - 0.12) / 0.76);
        const glide = () => {
            const e = S.lens(b), w = E.io((b - 52.6) / 2.2), a = S.angle(b), left = [-Math.cos(a), 0, Math.sin(a)];
            F.cam = { eye: V.add(e, [0, mix(1.12, 0.95, w) + 0.2 * E.io((52 - b) / 1.1), 0]), at: V.add([0, mix(1.32, 1.36, w), 0], V.mul(left, path([[51, 0.12], [51.5, 0.1], [52.2, 0.3], [53.1, 0.46], [54.1, 0.62], [54.7, 0.95]], b))), fov: mix(0.86, 0.64, E.io((b - 53.6) / 1.3)) };
            Marks.town(F, {}); F.mirrorAt = [0, 1.15, 0];
            // the porters at the wall, and for the first beats the others, on their marks behind the lens
            for (const n of b < 51.4 ? ['quoin', ...Score.ROW] : ['quoin', 'plinth', 'shim', 'lug']) show(Marks.pose(51, n, beat));
            // the couples: each is exactly behind her on its bar, and goes on to the left of the picture
            const COUPLES = [['bell', 53.25, 0.3, 0.3], ['pear', 53.25, -0.45, -0.3], ['egg', 53.5, 0.35, 0.42], ['jug', 53.5, -0.4, -0.5], ['drum', 53.75, 0.3, 0.3], ['skittle', 53.75, -0.45, -0.3], ['bobbin', 54, 0.3, 0.3], ['top', 54, -0.45, -0.3]], PACE = 1.9;
            for (const [n, at, out, by] of COUPLES) {
                if (b < 51.4) continue;
                const s = S.metres(at) + PACE * (leap(beat) - leap(at * 4)) + by; if (s < 0.2 || s > 13) continue;
                const q = S.along(s), l = Math.hypot(q[0], q[2]), p = high(V.mul(q, (l - out) / l)); // Egg and Jug sit and kick when they dance: here, on the run, that would look like a fall
                if (n !== 'egg' && n !== 'jug') { show(Moves.dance(n, beat, { p, yaw: face(p, 0.3), amp: 0.6 })); continue; }
                const P = Folk.stand(n, { p, yaw: face(p, 0.5) }), hop = Math.sin(Math.PI * (beat - Math.floor(beat))); Folk.walk(P, s * 0.7); Moves.cheer(P, beat, { u: 0.8 }); P.p[1] += 0.1 * hop; P.tilt = [0.04, 0, 0.09 * Math.sin(beat * Math.PI)]; P.mouth = 0.7; show(P);
            }
            const T = Marks.pose(51, 'tris', beat);
            // Bap bounces along after them, and Taper, one long curve: she goes in, and that is the cut
            const way = (K) => { let i = 0; while (i + 2 < K.length && b >= K[i + 1][0]) i++; const u = (b - K[i][0]) / (K[i + 1][0] - K[i][0]); return high(V.lerp(K[i][1], K[i + 1][1], u)); };
            if (b > 53.7) { const p = way([[53.75, S.behind(53.75, 2.3, -2.6)], [54.25, S.behind(54.25, 2.1, 0)], [54.6, S.behind(54.5, 2.3, 2.1)]]); show(Moves.dance('bap', beat, { p, yaw: face(p, 0.4), amp: 0.7 })); }
            if (b > 53.9) { const p = way([[53.95, S.behind(53.95, 2.5, -3.2)], [54.5, S.behind(54.5, 2.0, -0.1)], [54.7, S.behind(54.5, 2.0, 0.8)]]), P = Folk.stand('taper', { p, yaw: face(p, 0.9) }); P.bend = { a: 0.75 + 0.2 * Math.sin(beat * Math.PI), k: 1, dir: 0.4 }; Folk.walk(P, 1.3 * (beat - 215)); show(P); }
            { // Purl trots across behind everybody, and loses her last eight curls where nobody sees it
                const K = [[52.2, [6.4, 0, 1.2]], [54.25, S.behind(54.25, 3.4, 0)], [55.1, S.behind(54.25, 4.0, 2.6)]], j = b < 54.25 ? 0 : 1, u = clamp((b - K[j][0]) / (K[j + 1][0] - K[j][0])), d = V.sub(K[j + 1][1], K[j][1]), D = Purl.stand({ p: high(V.lerp(K[j][1], K[j + 1][1], u), 0.03), yaw: Math.atan2(d[0], d[2]) });
                Purl.trot(D, V.len(d) * u + (j ? V.len(V.sub(K[1][1], K[0][1])) : 0)); D.wag = Purl.wag(beat); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t });
            }
            const mesh = (k, q) => Plaza.mesh(k, q), from = (l, pick) => (i) => { const s = l[i % l.length], j = pick(i, s.n); return { c: s.corners(j), col: Film.colorOf(s, j) }; }, some = (i, n) => Math.floor(Film.hash(i, 77) * n);
            Film.tris(F, T, { ends: { eyes3: from([mesh('bowl', 3)], some), lock3: from([mesh('leaves', 3)], some), nose3: from([Folk.piece('nose', Folk.stand('bap', { p: S.behind(54.25, 2.1, 0) }), 2)], some) }, stream: b < 52.5 ? { lift: 0.35, side: V.add(V.mul(left, 1.15), V.mul(e, 0.35)), size: 1.1, scatter: 0.7 } : b < 54 ? { lift: 1.0, side: [0, 0, 0], size: 1.1, scatter: 0.6 } : { lift: 0.3, side: V.add(V.mul(left, -1.15), V.mul(e, 0.1)), scatter: 0.6 } }); Chip.strum(F.live, F.lines, T, { q: 1 });
        };
        // ── the bow, for the second time: the same marks and the same lens as in bar 6, and they are
        // made of so little that there is a hand's breadth of air between the cheeks. It stays there
        const short = () => {
            F.cam = { ...Moves.BOWCAM, eye: V.add(Moves.BOWCAM.eye, [0.05 * (219 - beat), 0, 0]) }; Marks.town(F); F.mirrorAt = [0, 1.15, 0];
            const O = Moves.bow('short', path([[217.6, 0.05], [218, 0.32], [218.86, 1], [219, 1]], beat)); O.bap.p[0] -= 0.27; O.taper.p[0] += 0.13; O.taper.y += 0.03; show(O.bap); show(O.taper);
            Film.tris(F, Marks.pose(51, 'tris', beat));
        };
        // ── the track ──────────────────────────────────────────────────────────────────────────
        const track = () => {
            const x = S.lensX(beat), H = S.lensY(beat); F.cam = { eye: [x + 0.12, H, S.LINE.Z + S.lensD(beat)], at: [x, H - 0.02, S.LINE.Z], fov: 0.56 }; Marks.town(F); F.mirrorAt = [0, 1.15, 0];
            S.FILE.forEach((n, i) => {
                const d = beat - S.HIT(i); if (d < -2.2 || d > (i > 10 ? 9 : 2.6)) return; const lv = Score.folk(n, 0).handL, P = S.clapper(i, d), met = !Score.folk(n, F.t).handL;
                show(P);
                if (met && d < 1.6) for (const h of ['handR', 'handL']) S.wear(F, Folk.piece(h, S.clapper(i, 0), lv), d, i + (h === 'handR' ? 0.5 : 0));
            });
            if (beat > 230.5) show(S.wall(beat));
            Film.tris(F, Marks.pose(51, 'tris', beat));
        };
        // ── ten fingers ────────────────────────────────────────────────────────────────────────
        const opened = (x) => Tris.play(Tris.stand({ p: [0, 0, 0], yaw: 0.1, tilt: [-0.05, 0, 0] }), x, { amp: 0.25 });
        const fingers = () => {
            const u = (beat - 236) / 4; F.cam = { eye: [mix(0.02, 0.2, u), 1.5, 3.3], at: [mix(0.1, 0.12, u), 1.3, 0.7], fov: 0.5 }; Marks.town(F); F.mirrorAt = [0.3, 1.3, 0.8];
            const T = opened(beat), H = S.hands(T, beat);
            T.look = path([[236, [0.7, -0.75]], [237.8, [0.7, -0.6]], [238.0, [-0.6, -0.7]], [239.3, [-0.6, -0.6]], [239.55, [0.1, -0.4]]], beat); T.lid = 1 + 0.12 * E.io((beat - 239.4) / 0.2); T.blink = E.bump((beat - 237.72) / 0.3);
            const r = Film.tris(F, T, { only: (p) => !/^hand/.test(p) }), deals = Score.her(F.t).deals; let n = r.n;
            for (const k of ['L', 'R']) { const d = deals.find((x) => x.part === 'hand' + k), a = F.live.n; if (d) n += S.bloom(F, T, k, H[k], beat, d); else { Tris.part('hand' + k, T, Score.her(F.t).Q['hand' + k], { chrome: Score.her(F.t).chrome }, F.live); n += F.live.n - a; } }
            F.her = n;
            Chip.draw(F.people, S.chipAt(beat, S.pinched(Tris.rig(T).armR.H)), { edge: { lines: F.lines, eye: F.cam.eye } });
        };
        // ── the plectrum ───────────────────────────────────────────────────────────────────────
        const drop = () => {
            // one lens all the way: down with the chip, still while it lies there, and up to him
            const T0 = opened(240); S.hands(T0, 240); const M0 = S.pinched(Tris.rig(T0).armR.H), c = S.chipAt(beat, M0);
            F.cam = Film.cam(beat, { eye: [[239.6, [-0.3, 1.42, 2.1]], [240, [-0.42, 1.24, 2.3]], [240.5, [-0.72, 0.8, 2.85]], [241.2, [-1.3, 0.42, 3.42]], [242.2, [-1.72, 0.36, 3.5]], [243.3, [-1.76, 0.35, 3.5]], [243.95, [-1.66, 0.62, 3.8]], [244.4, [-1.64, 0.64, 3.84]]], at: [[239.6, [-0.42, 1.44, 1]], [240, [-0.5, 1.26, 1.2]], [240.5, [-0.8, 0.72, 1.45]], [241.2, [-1.3, 0.24, 1.8]], [242.2, [-2.06, 0.24, 2.4]], [243.3, [-2.1, 0.26, 2.4]], [243.95, [-2.66, 1.06, 2.8]], [244.4, [-2.68, 1.08, 2.8]]], fov: 0.72 });
            Marks.town(F); F.mirrorAt = [0, 1.15, 0];
            for (const n of Score.ROW) show(Marks.pose(61, n, beat));
            const Q = S.catcher(beat); show(Q.P); for (const j of [0, 1, 2]) { c[3 + 4 * j] = mix(c[3 + 4 * j], Q.palm[j], E.io(Q.shut * 1.4)); for (const i of [0, 1, 2]) c[i + 4 * j] *= 1 - 0.55 * Q.shut; }
            if (Q.shut < 0.9) Chip.draw(F.people, c, { edge: { lines: F.lines, eye: F.cam.eye } });
            const A = opened(beat); S.hands(A, beat); A.look = path([[240, [-0.2, -0.5]], [240.8, [-0.8, -1]]], beat); A.tilt[0] += 0.12 * E.io((beat - 240) / 0.8);
            Film.tris(F, Chip.toward(A, Marks.pose(61, 'tris', beat), seg(beat, 242.6, 243.6, (v) => clamp(v))));
        };
        [glide, glide, short, track, fingers, drop][F.i]();
    },
});
