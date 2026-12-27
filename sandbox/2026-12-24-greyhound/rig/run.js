// How a greyhound gallops: the double-suspension stride of the approved drawings, with feet that stand still on
// the ground while they carry her.   Run.pose(u, stride) · Run.race([[beat, speed], …]) → where she is and how her legs are.
const Run = (() => {
    const { sin, cos, PI, floor, min, max } = Math, { clamp, lerp, smooth } = Body, GAL = ['strike', 'gather1', 'gather2', 'gather3', 'gather4', 'plant', 'reach', 'flight'], fr = (u) => u - floor(u);
    // when each foot stands (in strides) and where it comes down
    const STAND = { fr: [0, 0.165, 332], fl: [0.13, 0.3, 326], hr: [0.6, 0.755, 208], hl: [0.565, 0.7, 176] };
    const win = (u, a, b, e) => { let v = 0; for (const k of [-1, 0, 1]) v = max(v, smooth(a + k - e, a + k + e * 0.3, u) * (1 - smooth(b + k - e * 0.2, b + k + e, u))); return v; };
    // What the draft's eight drawings did not have: weight. A curve through keys [u, v], closed, smooth.
    const loop = (K) => (u) => { const n = K.length; let i = n - 1; while (i > 0 && K[i][0] > u) i--; if (K[0][0] > u) i = n - 1; const at = (j) => { const q = K[((j % n) + n) % n]; return [q[0] + floor(j / n), q[1]]; }, [a, p] = at(i), [b, q] = at(i + 1), [a0, p0] = at(i - 1), [b1, q1] = at(i + 2), x = u < a ? u + 1 : u, h = b - a, t = (x - a) / h, m0 = (q - p0) / (b - a0) * h, m1 = (q1 - p) / (b1 - a) * h, t2 = t * t, t3 = t2 * t; return p * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + q * (3 * t2 - 2 * t3) + m1 * (t3 - t2); };
    // One stride: 0 the first forepaw strikes · 0.15 all her weight is on the forelegs · 0.3 the last one leaves · 0.44 folded in the air · 0.6 the hind feet strike ahead of where
    // the fore ones stood · 0.68 the haunches take her · 0.755 they let go · 0.88 stretched in the air. She falls into the legs and is thrown up out of them; the whole trunk rocks on that; the
    // back closes like a bow and opens; head, ears and tail are carried by it and come late.
    const BOB = loop([[0, 1], [0.12, -11], [0.26, -6], [0.43, 9], [0.58, 0], [0.67, -13], [0.755, -4], [0.88, 13]]),
        ROCK = loop([[0, -0.015], [0.13, -0.085], [0.28, -0.06], [0.44, 0.0], [0.58, 0.035], [0.7, 0.095], [0.8, 0.09], [0.92, 0.035]]),
        BOW = loop([[0, -0.35], [0.14, -0.05], [0.3, 0.55], [0.45, 1], [0.58, 0.72], [0.7, 0], [0.8, -0.6], [0.9, -0.62]]),   // 1 folded … −0.6 stretched
        NOD = loop([[0, -0.03], [0.17, 0.10], [0.32, 0.07], [0.48, -0.05], [0.62, -0.02], [0.74, 0.07], [0.85, -0.02], [0.93, -0.08]]),   // the neck: thrown up as the legs stop her, out and low in the flight
        LAPB = loop([[0, 0.96], [0.12, 0.72], [0.22, 0.62], [0.36, 0.84], [0.5, 0.98], [0.64, 0.80], [0.72, 0.68], [0.84, 0.9]]), LAPF = loop([[0, 0.15], [0.12, 0.5], [0.22, 1.05], [0.36, 0.7], [0.5, 0.2], [0.64, 0.45], [0.72, 0.95], [0.84, 0.5]]);
    const chance = (n, k) => { let h = Math.imul(n + 77, 374761393) ^ Math.imul(k + 13, 668265263); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 * 2 - 1; };
    function pose(u, stride = 980, o = {}) {
        const q = plain(u, stride, o), w = (o.wild ?? 1) * smooth(0.45, 0.95, stride / 980); if (!w) return q; const n = floor(u), e = fr(u);
        // no two strides are the same: each has its own height, reach and way of the ears, and passes into the next
        const va = (k) => lerp(chance(n, k), chance(n + 1, k), smooth(0, 1, e)), y = BOB(e) * w * (1 + 0.28 * va(1)), a = ROCK(e) * w * (1 + 0.2 * va(2)), c = BOW(e) * w * (1 + 0.15 * va(3)), nd = NOD(fr(e - 0.02)) * w * (1 + 0.3 * va(4)), add = (b, p) => [(b?.[0] ?? 0) + p, b?.[1] ?? 0, b?.[2] ?? 0], ear = (S, k) => { const d = fr(e - 0.05 - 0.03 * k); return [lerp(q.ear[0], LAPB(d) + 0.05 * va(5 + k), w), lerp(q.ear[1], LAPF(d) * (1 + 0.25 * va(7 + k)), w)]; };
        // a leg in the air goes with the trunk it hangs from; one that stands stays where it stands
        const legs = {}; for (const l of ['fr', 'fl', 'hr', 'hl']) { const [s0, s1] = STAND[l], air = 1 - win(e, s0, s1, 0.045), up = y + (l[0] === 'f' ? 165 * a - 9 * c : 0); legs[l] = { ...q[l], y: max(0, q[l].y + air * up), x: q[l].x + air * (l[0] === 'f' ? -6 : 9) * max(0, c) + air * (l[0] === 'f' ? 10 : -8) * max(0, -c) }; }
        return { ...q, ...legs, y: (q.y ?? 0) + y, x: (q.x ?? 0) + 5 * w * sin(2 * PI * (e - 0.62)), stretch: (q.stretch ?? 0) - 10 * c, pelvis: add(q.pelvis, a + (c > 0 ? 0.24 : 0.17) * c), loin: add(q.loin, (c > 0 ? -0.30 : -0.21) * c), chest: add(q.chest, (c > 0 ? -0.18 : -0.13) * c), neck1: add(q.neck1, -0.55 * a + 0.10 * c + nd), neck2: add(q.neck2, 0.05 * c + nd * 0.3), head: add(q.head, -0.42 * a + 0.03 * c - 1.15 * nd),
            tail: q.tail.map((t, i) => { const d = fr(e - 0.06 - 0.055 * i); return [t[0] * (1 - 0.35 * w) + w * ((i ? 0.03 : 0.46) + (i ? 0.12 + 0.05 * i : 0.13) * sin(2 * PI * (d - 0.1)) + 0.05 * sin(4 * PI * d)), (t[1] ?? 0) + 0.06 * va(9 + i) * w]; }), ...(o.ear || o.earR || o.earL ? {} : { ear: undefined, earR: ear('R', 0), earL: ear('L', 1) }), ...o };
    }
    function plain(u, stride = 980, o = {}) {
        u = fr(u); const P = Pose.cycle(GAL.map((n) => Poses[n]), u), q = { ...P }, r = clamp(stride / 980);
        for (const l of ['fr', 'fl', 'hr', 'hl']) {
            const [a, b, x0] = STAND[l], L = { ...P[l] }, front = l[0] === 'f', S = l[1] === 'r' ? 1 : -1, d = fr(u - a + 0.5) - 0.5, X = x0 - (1 - r) * (b - a) * 490 - stride * d, w = win(u, a, b, 0.045); void S;
            L.x = lerp(L.x, X, w); L.y = lerp(max(0, L.y), 0, w); L.paw = lerp(L.paw ?? 0, 0.02 - 0.9 * smooth(b - 0.05, b + 0.02, a + d), w * (front ? 0.8 : 0.5));
            L.z = front ? lerp(8.5, 5.5, w) : lerp(9, 17, smooth(120, 190, L.x) * (1 - w * 0.5)); q[l] = L;
        }
        const k = u * 2 * PI; q.y = (P.y ?? 0) + (1 - r) * -4; q.chest = [P.chest[0], 0.03 * sin(k + 1), 0.05 * sin(k)]; q.pelvis = [P.pelvis[0], -0.04 * sin(k + 1), -0.04 * sin(k + 0.6)]; q.neck1 = [P.neck1[0] - (o.low ?? 0.24), -0.03 * sin(k + 1), -0.03 * sin(k)];
        q.head = [P.head[0] + (o.low ?? 0.24) * 0.85, 0.02 * sin(k), 0.02 * sin(k + 1)];
        q.tail = P.tail.map((t, i) => [t[0], (t[1] ?? 0) + 0.12 * sin(k - 0.5 - i * 0.7)]); q.ear = [0.93 + 0.1 * sin(k - 1.2), 0.42 + 0.26 * cos(k - 1.6)]; q.jaw = 0.2 + 0.09 * sin(k + 2); q.eye = 1; return { ...q, ...o };
    }
    // keys: [beat, speed in units a beat]; o: { s0, u0, rate(speed) strides a beat }. → { s(b), v(b), u(b), stride(b), falls: [{ leg, b, s, z }] }
    function race(keys, o = {}) {
        const N = 96, B0 = o.from ?? 0, B1 = o.to ?? 8, n = Math.ceil((B1 - B0) * N) + 1, vAt = (b) => { let i = 0; while (i < keys.length - 2 && b > keys[i + 1][0]) i++; const [a, p] = keys[i], [c, q] = keys[i + 1]; return lerp(p, q, smooth(a, c, b)); }, rate = o.rate ?? ((v) => (v <= 1 ? 0 : v / lerp(460, 985, smooth(150, 950, v)))), S = new Float64Array(n), U = new Float64Array(n);
        S[0] = o.s0 ?? 0; U[0] = o.u0 ?? 0.6; for (let i = 1; i < n; i++) { const v = vAt(B0 + (i - 0.5) / N); S[i] = S[i - 1] + v / N; U[i] = U[i - 1] + rate(v) / N; }
        const get = (A) => (b) => { const x = clamp((b - B0) * N, 0, n - 1.001), i = floor(x); return A[i] + (A[i + 1] - A[i]) * (x - i); }, s = get(S), u = get(U), stride = (b) => { const v = vAt(b), q = rate(v); return q ? v / q : 460; }, falls = [];
        for (const leg of ['fr', 'fl', 'hr', 'hl']) for (let k = floor(U[0]); k <= U[n - 1]; k++) { const w = k + STAND[leg][0]; if (w <= U[0] || w >= U[n - 1]) continue; let i = 1; while (U[i] < w) i++; const b = B0 + (i - 1 + (w - U[i - 1]) / (U[i] - U[i - 1])) / N; falls.push({ leg, b, s: s(b) + STAND[leg][2] - 205, z: (leg[1] === 'r' ? 1 : -1) * (leg[0] === 'f' ? 5.5 : 13), v: vAt(b), key: leg + k }); }
        return { s, u, v: vAt, stride, falls: falls.sort((a, b) => a.b - b.b), pose: (b, q) => pose(u(b), stride(b), q) };
    }
    // A puppy carried by the scruff goes limp: the back round, the hind legs and the tail drawn up, the forepaws hanging; every loose thing
    // late behind the swing. at: where the jaws hold it (Rig.mouth); swing, lag: radians, lag = the same swing a moment ago; face: which way it looks.
    function hung(at, swing = 0, lag = 0, o = {}) {
        const f = lag - swing; return { pelvis: [0], loin: [-0.42 + 0.12 * f], chest: [-0.3], neck1: [-0.16], neck2: [-0.34], head: [-0.42 + 0.3 * f, o.look ?? 0, 0.12 * f], ear: [0.62 + 0.3 * f, 1.5 + 0.4 * f], jaw: o.jaw ?? 0, eye: o.eye ?? 1,
            tail: [[-0.9, 0], [-0.7, 0.1], [-0.6, 0.1], [-0.4, 0], [-0.2, 0]].map(([p, y]) => [p - 0.3 * f, y]),
            fr: { swing: -0.42 + 0.5 * f, fold: 0.75, bend: 1.0, paw: -0.75 + 0.5 * f }, fl: { swing: -0.62 + 0.65 * f, fold: 0.55, bend: 0.8, paw: -0.9 + 0.6 * f }, hr: { swing: -0.62 + 0.4 * f, fold: 1.05, paw: -0.55 }, hl: { swing: -0.85 + 0.5 * f, fold: 0.9, paw: -0.7 },
            hang: { bone: 'neck1', p: [286, 204, 0], at, turn: [1.62 + swing, o.yaw ?? 0, o.roll ?? 0] }, ...o.pose };
    }
    return { pose, race, hung, STAND };
})();
