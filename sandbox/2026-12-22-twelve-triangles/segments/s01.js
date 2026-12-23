// 1 · A BOX WITH TWELVE SHADOWS (0 to 18.9 s, before there is a pulse). One move, no cut. The
// twelve triangles of Tris's own body hang over ten metres of floor, each one scaled about the
// eye E, so from E, and only from there, they are the box she will be: the same pixels. What
// gives them away is the light, which knows how many they are: twelve shadows, that walk home.
// Everything here is timed in seconds, on the attacks of the first notes and of the first drums:
// the shadows are the drums' dancers. The day comes in with the band of drums, at 18.92 s.
Film.segment({
    id: 's01', from: -26.4, to: -15.87,
    shots: [[-26.4, 'One triangle turns round, and from behind it is not there'], [-23, 'It comes back, and it is a box'], [-21.3, 'The eye slips aside and the box comes apart'], [-18, 'The shadows walk home']],
    setup() {
        const { V, rgb } = EarlyCG, CAM = Marks.CAM[-16], E = CAM.eye, L = Look.at(-16), kd = V.norm(L.keyDir);
        // ── the void: the paving of the square with the lights off, every slab one flat tone, that
        // goes out slab by slab. On the cut of bar −16 the same slabs are there in the evening
        const VOID = rgb('#181022'), POOL = rgb('#57406f'), floor = EarlyCG.soup(), src = Plaza.ground(), lamp = [0, 1, 2].map((k) => L.ambUp[k] + L.key[k] * kd[1]);
        const pool = (q, tone) => { const x = q[0] + 1.1, z = q[2] + 2.3, r = Math.hypot((x * 0.8 + z * 0.6) / 10, (x * 0.6 - z * 0.8) / 7.4); return V.lerp(VOID, POOL, Math.max(0, Film.E.io(1.1 - r) * tone)).map((v, j) => v / lamp[j]); };
        for (let i = 0; i < src.n; i++) {
            const c = src.corners(i), o = i * EarlyCG.ST * 3 + 6, y = src.d[o] * 0.35 + src.d[o + 1] * 0.5 + src.d[o + 2] * 0.15, big = V.len(V.sub(c[1], c[0])) + V.len(V.sub(c[2], c[0])) > 7;
            floor.color(pool(Film.cen(c), big ? 0 : 0.8 + 1.7 * (y - 0.74))).look({}).tri(...c);
        }
        // the joints between the rings of slabs
        const at = (r, k) => [Math.sin(k * Math.PI / 24) * r, -0.004, Math.cos(k * Math.PI / 24) * r];
        for (let j = 0; j < 14; j++) for (let k = 0; k < 48; k++) { const Q = [at(j, k), at(j + 1, k), at(j + 1, k + 1), at(j, k + 1)]; floor.color(pool(Film.cen(Q), 0.72)).quad(...Q); }
        // ── the twelve. s: how far along the rays of E each one hangs (1 where it belongs). The six
        // that look away from E are nobody's business but the light's, so they are also slid aside
        const body = Tris.part('body', Tris.stand(), 0), A0 = Math.atan2(kd[0], kd[2]) - Math.PI / 2; // turned away from the eye and edge on to the light: neither seen nor cast
        // HOME: the hit each one is home on, going round the box as a roll goes round the drums; the
        // biggest one holds out for a second and comes in on the lock, with the two nobody had seen
        const LOCK = 16.695, HOME = [15.23, LOCK, 14.58, 14.47, 15.55, 15.45, 14.89, 15.33, LOCK, 15.11, LOCK, 14.78];
        const HANG = [[1.16], [0.2], [0.62, -3.84, 1.37], [1.15, -6.51, 0.71], [0.57], [0.86], [0.72, -1.17, 1.86], [1.2, 1.62, -3.42], [2.8], [1.9], [0.9, 0.48, 1.45], [1.2, -6.4, -3.6]];
        const END = [0, -Math.PI, Math.PI / 2, -Math.PI / 2], T = HANG.map(([s, ox = 0, oz = 0], i) => {
            const c = body.corners(i), n = V.norm(V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))), f = i >> 1; // 0 front · 1 back · 2 left of her · 3 right of her · 4 top · 5 bottom
            return { i, f, s, home: HOME[i], o: [ox, 0, oz], c, n, yaw: Math.atan2(n[0], n[2]), end: END[f] };
        });
        return { floor, VOID, T, E, L, A0, LOCK };
    },
    draw(F, S) {
        const { V, rgb } = EarlyCG, { E, T, A0 } = S, { path, mix, E: ez } = Film, t = F.t, io = ez.io, TAU = Math.PI * 2;
        // ── the camera: in to E by the time there is a box; out and back along one curve; still
        const OUT = [[0, E], [0.3, [2.52, 2.62, 4.02]], [0.62, [3.35, 2.66, 3.35]], [1, [4.5, 2.75, 3.05]]], LOOK = [[0, [0, 1, 0]], [0.3, [0, 0.98, 0]], [1, [0.35, 0.74, -0.6]]];
        // it is stopped dead by the first drum, and from the last one before the day it leans in, through the cut
        const x = Film.clamp((t - 8.9) / 2.7), w = t < 11.7 ? mix(io(x), x * x, 0.6) : 1 - io((t - 11.95) / 2.4), into = io(t / 7.1), lean = io((t - 17.45) / 6);
        F.cam = t < 7.1 ? { eye: V.lerp([3.15, 1.75, 7.1], E, into), at: V.lerp([0.62, 1.05, 0], [0, 1, 0], into), fov: 0.84 } : { eye: path(OUT, w), at: V.add(path(LOOK, w), [0, 0.1 * lean, 0]), fov: mix(0.84, 0.76, lean) };
        // ── the light: the evening's own key, so the box will not change by a shade on the cut
        const up = mix(0.25, 1, io(t / 1.5)), sky = (c) => V.mul(rgb(c), up);
        F.style = { ...S.L, key: V.mul(S.L.key, up), ambUp: V.mul(S.L.ambUp, up), sky: ['#191124', '#1f152c', '#130c1b', '#0a0610'].map(sky), haze: V.mul(S.VOID, up), hazeFrom: 60, shadow: [0.17, 0.15, 0.26] };
        F.ground = [S.floor];
        // ── the panes. The first one turns by itself; when its shadow has thinned to a line there are
        // twelve lines, and from there on they turn as one, like the slats of a blind
        // The first one has made a whole turn by then: face, line, nothing (from the note of 3.09 to that of
        // 4.43, with its shadow at its widest), line, face
        const D = Math.PI / 180, YAW = [[0, -66.2 * D], [1.53, 18 * D], [3.0, 119.5 * D], [3.75, 163 * D], [4.4, 299.5 * D], [5.5, TAU]], turn = path(YAW, t), blind = path([[5.5, A0], [6.3, -60.5 * D], [7.5, 0]], t), u = io((t - 5.5) / 2);
        for (const p of T) {
            const g = home(t, p), s = mix(p.s, 1, g) * (1 + shake(t, p.i)), v = p.c.map((q) => V.add(V.lerp(E, q, s), V.mul(p.o, 1 - g))), c = Film.cen(v); let P = v;
            if (t < 7.5) {
                const yaw = p.i === 0 ? turn : p.f === 0 ? blind : p.f === 2 ? path([[5.5, A0], [6.3, -60.5 * D], [7.5, p.end]], t) : mix(A0, p.end, u);
                const from = p.f < 4 ? p.n : [0, p.n[1], 0], tilt = Math.asin(p.f < 4 ? p.n[1] : 0);
                // upright panes turn about the vertical; lids and floors swing out of the same upright line
                P = p.f < 4 ? spin(spin(v, c, [Math.cos(p.yaw), 0, -Math.sin(p.yaw)], tilt * (1 - io((t - 5.5) / 2))), c, [0, 1, 0], yaw - p.end) : swing(v, c, p.n, [Math.sin(A0), 0, Math.cos(A0)], 1 - u);
                if (p.i === 0 && t < 5.5) P = spin(v, c, [0, 1, 0], yaw - p.end);
            }
            F.live.color(Tris.K.teal).look({ single: 1 }).tri(...P);
            // on edge it is a line of light, or it would be gone a moment too soon
            const n = V.norm(V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0]))), e = V.norm(V.sub(F.cam.eye, c)), k = V.dot(n, e);
            if (k < 0.1 && k > -0.03) { const [a, b] = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => [P[a], P[b], V.len(V.cross(e, V.sub(P[b], P[a])))]).sort((x, y) => y[2] - x[2])[0]; F.lines.line(a, b, '#31d3c6', 1.8 * (k > 0 ? 1 - 0.8 * k / 0.1 : 1 + k / 0.03)); }
        }
        F.her = 12; F.hud = t < S.LOCK - 0.005 ? 0 : 1;

        // a shadow is thrown home and lands on its hit, a little too far; the last three hold back first
        function home(t, p) { const h = p.home, x = (t - h) / 0.2 + 1, late = h === S.LOCK ? -0.14 * io((t - 15.75) / 0.6) : 0; return x < 0 ? late : x < 1 ? mix(late, 1, x ** 2.2) : 1 + 0.07 * ring(t - h); }
        // a drum struck: in along the ray and back
        function ring(d) { return d <= 0 || d > 0.6 ? 0 : 1.45 * Math.exp(-d / 0.09) * Math.sin(d * 26); }
        // the drums while she is in pieces shake the panes; once she is whole, only the shadow moves
        function shake(t, i) { let k = 0; for (const [h, a, m, r] of [[11.6, -0.075, 1, 0], [11.71, -0.02, 1, 0], [11.8, -0.055, 1, 0], [13.33, -0.05, 4, 0], [13.43, -0.05, 4, 1], [13.53, -0.05, 4, 2], [13.765, -0.05, 4, 3], [17.01, -0.1, 1, 0], [17.11, -0.12, 1, 0], [17.33, -0.2, 1, 0]]) if (i % m === r) k += a * ring(t - h); return k; }
        function spin(P, c, ax, an) { const cs = Math.cos(an), sn = Math.sin(an); return an === 0 ? P : P.map((q) => { const d = V.sub(q, c), k = V.dot(ax, d) * (1 - cs), x = V.cross(ax, d); return [0, 1, 2].map((j) => c[j] + d[j] * cs + x[j] * sn + ax[j] * k); }); }
        function swing(P, c, n, n0, k) { return spin(P, c, V.norm(V.cross(n, n0)), Math.acos(V.dot(n, n0)) * k); }
    },
});
