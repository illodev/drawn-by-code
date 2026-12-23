// 9 · BEHIND HER BACK (bars 51 to 61). One long glide, no beat in the camera; the beat is what
// comes out the other side.
Film.segment({
    id: 's09', from: 51, to: 61,
    shots: [[51, 'She plays, and what passes behind her comes out poor'], [53, 'Two people go in curved and come out folded'], [55, 'One clap wears out thirteen pairs of hands'], [59, 'Ten fingers open'], [60, 'She drops the plectrum']],
    setup() {
        const { V, frame, mm, mp, md } = EarlyCG, { E, clamp, mix, path, seg } = Film, DEG = Math.PI / 180;
        // ── the glide: a spiral round her at one speed. Angle from the lens (+z) towards the
        // right, radius, integrated once at 1/200 of a bar. The far side of her at each bar is
        // where things change: the fountain at 52, the tree at 53, a couple a beat from 53.25
        const G = { step: 1 / 200, a: [] }, R = (b) => 2.0 + 0.55 * E.io((51.9 - b) / 1.1) + 2.0 * E.io((b - 52.55) / 1.9), SPEED = 2.0 * 67 * DEG;
        { const rate = (b) => { const dr = b < 52.4 ? 0 : (R(b + 1e-3) - R(b - 1e-3)) / 2e-3; return Math.sqrt(Math.max(0.05, SPEED ** 2 - dr * dr)) / Math.max(2, b < 52.4 ? 2 : R(b)); }, n = Math.round(4.2 / G.step); let a = 0; for (let i = 0; i <= n; i++) { G.a.push(a); a -= rate(51 + (i + 0.5) * G.step) * G.step; } const k = G.a[Math.round(1 / G.step)]; G.a = G.a.map((v) => v - k + 34 * DEG); }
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
        // the bow stands where, when the glide ends, both are clear of her
        const eye = V.add(lens(55), [0, 0.9, 0]), at = behind(55, 2.0, 1.75), yaw = Math.atan2(eye[0] - at[0], eye[2] - at[2]);
        // ── the line of the claps: they stand in file along z = Z, all looking to the left, and
        // clap k falls on beat 220 + k at x = X − kD, H metres high. The lens runs beside them,
        // one place a beat; section 14 has the same height, the same lens and the opposite way
        const LINE = { D: 1.35, X: 20.15, Z: 2.7, H: 0.95, YAW: -1.87 };
        const side = (x) => ({ eye: [x, LINE.H + 0.02, LINE.Z + 1.62], at: [x, LINE.H + 0.02, LINE.Z], fov: 0.62 });
        const lunge = (d) => clamp(-d, -0.22, 0.16) * LINE.D * E.io((0.5 - Math.abs(d)) / 0.3); // the hands go with the lens for a moment
        const OUT = { plinth: 0.57, top: 0.6, jug: 0.56, pear: 0.55, bell: 0.55, egg: 0.55, drum: 0.5 };
        const clapper = (n, k, d, go = null) => {
            const u = d < 0 ? 1 - (1 - clamp(-d / 0.75)) ** 2.2 : E.out(d / 0.6) * 0.8, P = Folk.stand(n, { p: [0, 0, 0], yaw: LINE.YAW }), S0 = Folk.SPEC[n], c0 = [LINE.X - k * LINE.D, LINE.H, LINE.Z];
            const o = { q: k < 3 ? 1 : 2, y: LINE.H - S0.hip, z: OUT[n] }, base = Moves.contact(Moves.clap(Folk.stand(n, { yaw: LINE.YAW }), 0, { ...o, u: 0 }));
            P.tilt = [0.1 * E.bump((d + 0.4) / 0.8), 0, 0]; Moves.clap(P, 0, { ...o, u }); P.p = [c0[0] - base[0] + (go ?? lunge(d)) - 0.28 * E.io((-d - 0.55) / 0.4), 0, c0[2] - base[2]]; return P;
        };
        // worn out by one clap: from the fingertips to the wrist, thrown to the left
        const wear = (F, s, d, seed) => {
            const f = [Math.sin(LINE.YAW) * 0.6, 0.8, Math.cos(LINE.YAW) * 0.6], n = s.n, L = Array.from({ length: n }, (_, i) => [V.dot(s.centre(i), f), i]).sort((a, b) => b[0] - a[0]), sec = 0.447;
            L.forEach(([, i], j) => {
                const h = Film.hash(i, seed), g = Film.hash(i, seed + 7), dep = 0.03 + 0.4 * (j / n) ** 0.8 + 0.06 * (h - 0.5), t = (d - dep) * sec; if (t <= 0) { const w = lunge(d); return void F.people.color(Film.colorOf(s, i)).look({ gloss: 0.3, single: 1 }).tri(...s.corners(i).map((q) => [q[0] + w, q[1], q[2]])); }
                if (t > 0.55) return; const w0 = lunge(dep), c = s.corners(i).map((q) => [q[0] + w0, q[1], q[2]]), m = Film.cen(c), v = [-(4.2 + 3.2 * h), 1.5 * (g - 0.35) + 0.5, 1.1 * (Film.hash(i, seed + 3) - 0.35)], p = [m[0] + v[0] * t, m[1] + v[1] * t - 3.2 * t * t, m[2] + v[2] * t];
                const a = t * (9 + 14 * g), ax = V.norm([h - 0.5, g - 0.5, 0.7]), cs = Math.cos(a), sn = Math.sin(a), grow = 1 + E.io(t / 0.12) * (0.028 / (V.len(V.sub(c[0], m)) + 1e-4) - 1), r = (q) => { const w = V.mul(V.sub(q, m), grow), x = V.cross(ax, w), e = V.dot(ax, w) * (1 - cs); return [0, 1, 2].map((o) => p[o] + w[o] * cs + x[o] * sn + ax[o] * e); };
                F.air.color(Film.colorOf(s, i)).look({ gloss: 0.3, single: 1 }).tri(r(c[0]), r(c[1]), r(c[2])).tri(r(c[0]), r(c[2]), r(c[1]));
            });
        };
        // what is still in the air when the track has stopped goes past him to the left, to her
        const pour = (F, cx) => { for (let i = 0; i < 60; i++) { const h = Film.hash(i, 61), g = Film.hash(i, 62), t = F.beat - 235.25 - 0.9 * (i / 60); if (t < 0 || t > 0.5) continue; const x = cx + 1.0 - 4.4 * t, y = 0.98 + 0.42 * (g - 0.5) + 0.1 * Math.sin(t * 5 + h * 6), z = LINE.Z + 0.5 + 0.35 * h, a = t * (9 + 9 * g) + h * 6, r = 0.03, q = (k) => [x + r * Math.cos(a + k * 2.09), y + r * Math.sin(a + k * 2.09), z + 0.6 * r * Math.sin(a * 1.3 + k * 2.09)]; F.air.color(EarlyCG.rgb(SKIN[i % SKIN.length])).look({ gloss: 0.3, single: 1 }).tri(q(0), q(1), q(2)).tri(q(0), q(2), q(1)); } };
        const wall = (d) => {
            const P = Folk.stand('quoin', { p: [LINE.X - 13 * LINE.D, 0, LINE.Z - 0.35], yaw: -0.2 });
            const tap = [1, 1.5, 2].reduce((m, x) => m + E.bump((d - x + 0.4) / 0.42), 0), X = Folk.root(P), arm = (k, w, f, n, pole) => Folk.grab(P, k, mp(X, w), { fingers: md(X, f), palm: md(X, n), curl: [k === 'R' ? 0.18 - 0.3 * tap : 0.18, 0.2, 0.24, 0.3], thumb: 0.55, spread: 0.4, pole });
            arm('L', [-0.03, 0.9, 0.46], [-1, 0.3, -0.14], [-0.14, 0, -1], [0.8, -1, 0]); arm('R', [0.03, 1.05, 0.6], [1, 0.02, -0.3], [0.3, 0, -1], [-0.8, -1, 0.3]);
            P.look = [-0.9, -0.1]; P.lid = 0.45; P.blink = E.bump((d - 0.62) / 0.3); return P;
        };
        // ── her two bricks open: a finger on each half beat, thumb and first finger last on the
        // right, because they hold the chip. OPEN[k][j]: j 0 first finger .. 3 little, 4 thumb
        const OPEN = { L: [236, 236.5, 237, 237.5, 235.5], R: [239.5, 239, 238.5, 238, 239.5] };
        const pop = (x) => (x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x)); // x in beats since it opened
        const run = (beat) => mix(0.5, 0.86, E.io((beat - 238.7) / 1.25)), press = (beat) => [0, 1, 2, 3].map((j) => clamp(0.5 + 1.1 * Math.sin((beat * 2 - j / 4) * Math.PI * 2)));
        const hands = (T, beat) => {
            const Y = 1.03, L = { M: Tris.palm([0.47, Y, 0.8], [0.12, 1, -0.05], [-0.1, 0.0, 1]), spread: 0.9, pole: [0.5, -1, 0.3] }; L.curl = [0, 1, 2, 3].map((j) => mix(1, 0.04, pop(beat - OPEN.L[j]))); L.thumb = mix(1, -0.1, pop(beat - OPEN.L[4])); T.hands.L = L;
            const go = seg(beat, 237.95, 238.7, (v) => v); if (go > 0) { const B = { ...T, hands: { ...T.hands } }; Chip.neck(B, Tris.rig(T).G, run(beat), { press: press(beat) }); T.hands.L = Chip.between(T, B, 'L', go); }
            Chip.hold(T, 'R', EarlyCG.basis([0.5, 0, 0], [0, 0.5, 0], [0, 0, 0.5], [0, 1.3, 0.9]), { fingers: 'ok', turn: -0.5 }); T.hands.R = { ...T.hands.R, M: Tris.palm([-0.02, Y + 0.02, 0.82], [-0.1, 1, -0.05], [0.12, 0, 1]), pole: [-0.35, -1, 0.7] };
            const R = T.hands.R, held = R.curl, h0 = Chip.home(), pin = mp(Chip.inHand(T, 'R'), [0, 0.6 * h0.tip, 0]), at = (() => { const y = V.norm([-0.72, -0.66, -0.1]), z = V.norm([0.25, -0.15, 1]), x = V.norm(V.cross(y, z)), M = EarlyCG.basis(V.mul(x, 0.5), V.mul(y, 0.5), V.mul(V.cross(x, y), 0.5), pin); const q = mp(M, [0, 0.6 * h0.tip, 0]); for (let j = 0; j < 3; j++) M[3 + 4 * j] += pin[j] - q[j]; return M; })(), free = (beat - OPEN.R[4]) * 0.447; R.curl = [0, 1, 2, 3].map((j) => (j ? mix(1, 0.05, pop(beat - OPEN.R[j])) : mix(held[0], 0.04, pop(beat - OPEN.R[0])))); R.thumb = mix(R.thumb, -0.1, pop(beat - OPEN.R[4]));
            let chip = at; if (free > 0) { chip = mm(EarlyCG.frame([0, 0, 0], [free * 5, 0, 0]), at); for (const j of [3, 7, 11]) chip[j] = at[j]; chip[7] -= 4.9 * free * free; chip[11] += 0.5 * free; }
            return { L: T.hands.L, R, chip };
        };
        const PART = [[360, 560], [560, 760], [760, 960], [960, 1160], [1160, 1360]], PALM = [0, 360];
        const bloom = (F, T, k, h, beat) => {
            const side = k === 'L' ? 1 : -1, H = Tris.rig(T)['arm' + k].H, out = F.live, first = Math.min(...OPEN[k]), q3 = EarlyCG.soup(); q3.color(Tris.K.limb).look({ smooth: 1, gloss: 0.7, chrome: 0.55 * Score.her(F.t).chrome }).within(H, () => Tris.hand(q3, side, 3, h));
            const box = (j) => { const x = side * (0.078 - j * 0.053), m = clamp((h.curl[j] + 0.02) * 1), b = EarlyCG.soup().color(Tris.K.limb).look({}); b.within(H, () => {
                if (j === 4) return b.at([side * 0.1, 0.07, -0.01], [-0.4 * h.thumb, 0, -side * mix(0.75, 0.15, clamp(h.thumb))], () => b.at([0, 0.06, 0], [0, 0, 0], () => b.box(0.062, 0.15, 0.065)));
                b.at([x, 0.17, 0], [-m * 1.5, 0, 0], () => b.at([0, 0.065, 0], [0, 0, 0], () => b.box(0.05, 0.13, 0.075))); b.at([x, 0.17 + 0.13 * Math.cos(m * 1.5), -0.13 * Math.sin(m * 1.5)], [-m * 3, 0, 0], () => b.at([0, 0.045, 0], [0, 0, 0], () => b.box(0.048, 0.1, 0.068))); }); return b; };
            const fly = (a, b, at, seed) => { for (let i = a; i < b; i++) { const w = Film.hash(i, seed), dep = at - 0.9 + 0.45 * w, land = dep + 0.42; if (beat >= land) { out.take(q3, i); continue; } if (beat < dep) continue; const u = (beat - dep) / (land - dep), c = q3.corners(i), g = Film.hash(i, 5), p = [2.2 + 0.6 * g, 1.35 + 0.7 * (w - 0.5), 0.9 + 0.5 * (g - 0.4)], z = 0.03; Film.fly(F.air, [p, V.add(p, [z, 0, 0]), V.add(p, [0, z, 0])], c, EarlyCG.rgb(SKIN[i % SKIN.length]), EarlyCG.rgb(Tris.K.limb), u, w, { lift: 0.05, scatter: 0.3, size: 0.6 }); } };
            fly(...PALM, first, 1); if (beat < first) out.color(Tris.K.limb).look({}).within(H, () => out.at([0, 0.09, 0], [0, 0, 0], () => out.box(0.21, 0.18, 0.09)));
            PART.forEach(([a, b], j) => { if (beat < OPEN[k][j]) out.all(box(j)); fly(a, b, OPEN[k][j], 2 + j); });
        };
        const SKIN = ['#e8b184', '#f0d2b4', '#a9b8dc', '#f3d9bd', '#efc6a0', '#c9b8dd', '#f0c98a', '#eab09a', '#f0b9a0', '#ffe9ad'];
        // the chip on the paving: up and down once a beat, half a turn each time
        const LOW = [-2.0, 0.13, 3.8], END = [-1.95, 0, 2.75], HOP = [[239.2, [-0.05, 1.0, 0.75]], [240, [-1.15, 0, 1.25]], [241, [-1.55, 0, 1.75]], [242, [-1.82, 0, 2.25]], [243, END]], RISE = [0, 0.62, 0.45, 0.2];
        const bounce = (x) => {
            let i = 0; while (i + 2 < HOP.length && x >= HOP[i + 1][0]) i++; const u = clamp((x - HOP[i][0]) / (HOP[i + 1][0] - HOP[i][0])), p = V.lerp(HOP[i][1], HOP[i + 1][1], u), w = Math.sin((x - 240) * Math.PI), last = i === 3;
            const to = Math.atan2(LOW[0] - p[0], LOW[2] - p[2]), M = mm(frame([0, 0, 0], last ? [-1.45 * E.io((u - 0.1) / 0.8), to, -0.1 - 0.5 * u] : [0.12 * w, to + Math.PI * (x - 240), 0.5 * w - 0.1]), [0.5, 0, 0, 0, 0, 0.5, 0, 0, 0, 0, 0.5, 0]), low = Math.min(...Chip.home().c.map((c) => mp(M, c)[1]));
            M[3] = p[0]; M[11] = p[2]; M[7] = 0.006 - low + (i ? 4 * RISE[i] * u * (1 - u) : 0.9 * (1 - u * u)); return M;
        };
        // Quoin on his mark, down on his heels: first his shadow, then the big left hand, flat on the
        // chip on beat 243; it shuts, and goes away shut
        const catcher = (beat) => {
            const fall = E.in((beat - 242.25) / 0.72), shut = E.io((beat - 243.08) / 0.34), up = E.io((beat - 243.5) / 0.5), M61 = Marks.pose(61, 'quoin', beat);
            const A = Folk.stand('quoin', { p: [-3.0, 0, 2.7], yaw: Math.PI / 2 }); A.y = 0.3; A.tilt = [mix(0.3, 0.72, fall), -0.1, 0]; A.shift = [0, 0.1]; A.feet.R.p = [-0.24, 0, -0.18]; A.feet.L.p = [0.2, 0, 0.22];
            const w = [END[0] - mix(0.62, 0.22, fall) - 0.02 * shut, mix(1.35, 0.095, fall) + 0.1 * shut, END[2] - 0.0];
            Folk.grab(A, 'L', w, { fingers: [1, mix(mix(0.5, 0.0, fall), -0.62, shut), 0.1], palm: [mix(0.5, 0, fall), -1, 0.12], curl: mix(mix(0.05, 0.1, fall), 1, shut), thumb: mix(-0.1, 1, shut), spread: 0.9 * (1 - shut), pole: [0.4, 1, -0.6] });
            const P = up > 0 ? Moves.mix(A, M61, up) : A, palm = mp(Folk.rig(P).armL.H, [0, 0.13, -0.05]); return { P, shut, palm };
        };
        return { LOW, catcher, hands, bloom, bounce, LINE, side, clapper, wear, wall, pour, angle, R, lens, behind, dune, along, metres, BOW: { at: [at[0], at[2]], yaw } };
    },
    draw(F, S) {
        const { V, frame, mm, mp, md } = EarlyCG, { E, seg, clamp, mix, path } = Film, b = F.bar, beat = F.beat, N = Score.heap(F.t);
        const show = (P, o) => { const a = F.people.n, r = Gang.show(F, P, o); (F.who ??= {})[P.who] = [a, F.people.n]; return r; };
        const face = (p, off = 0) => Math.atan2(F.cam.eye[0] - p[0], F.cam.eye[2] - p[2]) + off, high = (p, k = 0.06) => [p[0], Math.max(0, S.dune(N, p[0], p[2]) - k), p[2]];
        // one leap a beat: the metres are covered in the air
        const leap = (x) => Math.floor(x) + E.io((x - Math.floor(x) - 0.12) / 0.76);
        const glide = () => {
            const e = S.lens(b), w = E.io((b - 52.6) / 2.2), a = S.angle(b), left = [-Math.cos(a), 0, Math.sin(a)];
            F.cam = { eye: V.add(e, [0, mix(1.12, 0.95, w) + 0.2 * E.io((52 - b) / 1.1), 0]), at: V.add([0, mix(1.32, 1.36, w), 0], V.mul(left, mix(0.05, 0.76, E.io((b - 53.9) / 0.9)))), fov: mix(0.86, 0.64, E.io((b - 53.6) / 1.3)) };
            Marks.town(F, {}); F.mirrorAt = [0, 1.15, 0];
            // the porters at the wall, and for the first beats the others, on their marks behind the lens
            for (const n of b < 51.4 ? ['quoin', ...Score.ROW] : ['quoin', 'plinth', 'shim', 'lug']) show(Marks.pose(51, n, beat));
            // the couples: each is exactly behind her on its bar, and goes on to the left of the picture
            const COUPLES = [['bell', 53.25, 0.3], ['pear', 53.25, -0.5], ['egg', 53.5, 0.3], ['jug', 53.5, -0.5], ['drum', 53.75, 0.3], ['skittle', 53.75, -0.5], ['bobbin', 54, 0.3], ['top', 54, -0.5]], PACE = 1.05;
            for (const [n, at, out] of COUPLES) {
                if (b < 51.4) continue;
                const s = S.metres(at) + PACE * (leap(beat) - leap(at * 4)); if (s < 0.2 || s > 13) continue;
                const q = S.along(s), l = Math.hypot(q[0], q[2]), p = high(V.mul(q, (l - out) / l)); show(Moves.dance(n, beat, { p, yaw: face(p, 0.3) }));
            }
            const T = Marks.pose(51, 'tris', beat);
            if (b > 53.4) { // the bow: she comes in as one long curve, he bounces ahead of her; the post
                // comes out the other side and folds once, like a ruler, on beat 219
                const O = Moves.bow('short', seg(b, 54.73, 54.86, (v) => E.back(v, 1.2)), { ...S.BOW }), P0 = Moves.bow('short', 0, { ...S.BOW }), way = (K) => { let i = 0; while (i + 2 < K.length && b >= K[i + 1][0]) i++; const u = clamp((b - K[i][0]) / (K[i + 1][0] - K[i][0])), p = V.lerp(K[i][1], K[i + 1][1], u); return high(p); };
                const B0 = [...P0.bap.p], T0 = [...P0.taper.p], stop = (b0) => (b >= b0);
                let B = O.bap; if (!stop(54.55)) { const p = way([[53.75, S.behind(53.75, 2.3, -2.4)], [54.25, S.behind(54.25, 2.1, 0)], [54.55, B0]]); B = Moves.dance('bap', beat, { p, yaw: O.bap.yaw - 0.4 }); } else B.p = high(B.p); show(B);
                let T1 = O.taper; if (!stop(54.68)) { const p = way([[53.95, S.behind(53.95, 2.3, -2.4)], [54.5, S.behind(54.5, 2.0, 0)], [54.68, T0]]); if (b < 54.5) T1 = Moves.bow('fits', 0.62 * seg(b, 53.78, 54.14), { ...S.BOW }).taper; Folk.walk(T1, 1.3 * (beat - 218.7)); T1.p = [p[0], p[1] + (T1.p[1] ?? 0) * 0, p[2]]; } else T1.p = high(T1.p); show(T1);
            }
            { // Purl trots across behind everybody, and loses her last eight curls where nobody sees it
                const K = [[52.2, [6.4, 0, 1.2]], [54.25, S.behind(54.25, 3.4, 0)], [55.1, S.behind(54.25, 4.0, 2.6)]], j = b < 54.25 ? 0 : 1, u = clamp((b - K[j][0]) / (K[j + 1][0] - K[j][0])), d = V.sub(K[j + 1][1], K[j][1]), D = Purl.stand({ p: high(V.lerp(K[j][1], K[j + 1][1], u), 0.03), yaw: Math.atan2(d[0], d[2]) });
                Purl.trot(D, V.len(d) * u + (j ? V.len(V.sub(K[1][1], K[0][1])) : 0)); D.wag = Purl.wag(beat); Purl.draw(F.people, D, Score.n('purl', F.t), { t: F.t });
            }
            const mesh = (k, q) => Plaza.mesh(k, q), from = (l, pick) => (i) => { const s = l[i % l.length], j = pick(i, s.n); return { c: s.corners(j), col: Film.colorOf(s, j) }; }, some = (i, n) => Math.floor(Film.hash(i, 77) * n);
            Film.tris(F, T, { ends: { eyes3: from([mesh('bowl', 3)], some), lock3: from([mesh('leaves', 3)], some), nose3: from([Folk.piece('nose', Folk.stand('bap', { p: S.behind(54.25, 2.1, 0) }), 2)], some) }, stream: b < 52.5 ? { lift: 0.35, side: V.add(V.mul(left, 1.15), V.mul(e, 0.35)), size: 1.1, scatter: 0.7 } : b < 54 ? { lift: 1.0, side: [0, 0, 0], size: 1.1, scatter: 0.6 } : { lift: 0.3, side: V.add(V.mul(left, -1.15), V.mul(e, 0.1)), scatter: 0.6 } }); Chip.strum(F.live, F.lines, T, { q: 1 });
        };
        // ── the track: the same clap on the same spot of the picture, thirteen times ───────────
        const track = () => {
            const { D, X, Z, H } = S.LINE, k0 = Math.min(13, beat - 220), cx = X - k0 * D; F.cam = S.side(cx); Marks.town(F); F.mirrorAt = [0, 1.15, 0];
            Score.ROW.forEach((n, k) => {
                const d = beat - 220 - k; if (d < -1.6 || d > 1.3) return; const lv = k < 3 ? 1 : 2, P = S.clapper(n, k, d);
                show(P, { only: (p) => p !== 'arms' && (!/^hand/.test(p) || d < 0) }); Folk.piece('arms', P, 1, Folk.rig(P), F.people);
                if (d >= 0) for (const h of ['handR', 'handL']) S.wear(F, Folk.piece(h, S.clapper(n, k, 0, 0), lv), d, k + (h === 'handR' ? 0.5 : 0));
            });
            if (k0 > 11) { show(S.wall(beat - 233)); S.pour(F, cx); }
            Film.tris(F, Marks.pose(51, 'tris', beat));
        };
        // ── ten fingers ────────────────────────────────────────────────────────────────────────
        const fingers = () => {
            const u = E.io((beat - 236) / 4); F.cam = { eye: [mix(0.2, 0.36, u), 1.46, 2.6], at: [mix(0.24, 0.31, u), 1.1, 0.7], fov: 0.47 }; Marks.town(F); F.mirrorAt = [0.3, 1.3, 0.8];
            // the wrists go by behind her, one a beat, on their way to the ropes
            Score.ROW.forEach((n, k) => { const x = 6.2 + 1.35 * (12 - k) - 1.35 * (beat - 236) - 2, z = -3.0; if (x < -1 || x > 7) return; const P = Folk.stand(n, { p: [x, Math.max(0, S.dune(N, x, z) - 0.05), z], yaw: -Math.PI / 2 }); Folk.walk(P, -x); Moves.clapMiss(P, beat + k, { on: [1, 2, 3, 4] }); show(P); });
            const T = Tris.play(Tris.stand({ p: [0, 0, 0], yaw: 0.45, tilt: [-0.14, 0, 0] }), beat, { amp: 0.25 }), H = S.hands(T, beat, F.t); Film.tris(F, T, { only: (p) => !/^hand/.test(p) });
            for (const k of ['L', 'R']) S.bloom(F, T, k, H[k], beat);
            if (H.chip) Chip.draw(F.people, H.chip, { edge: { lines: F.lines, eye: F.cam.eye } });
        };
        // ── the plectrum ───────────────────────────────────────────────────────────────────────
        const drop = () => {
            F.cam = { eye: S.LOW, at: [-1.12, 0.62, 0.72], fov: 0.74 }; Marks.town(F); F.mirrorAt = [0, 1.15, 0];
            for (const n of Score.ROW) show(Marks.pose(61, n, beat));
            const Q = S.catcher(beat); show(Q.P); const c = S.bounce(beat); for (const j of [0, 1, 2]) { c[3 + 4 * j] = mix(c[3 + 4 * j], Q.palm[j], E.io(Q.shut * 1.4)); for (const i of [0, 1, 2]) c[i + 4 * j] *= 1 - 0.55 * Q.shut; }
            if (Q.shut < 0.9) Chip.draw(F.people, c, { edge: { lines: F.lines, eye: F.cam.eye } });
            const T = Marks.pose(61, 'tris', beat); Film.tris(F, T);
        };
        [glide, glide, track, fingers, drop][F.i]();
    },
});
