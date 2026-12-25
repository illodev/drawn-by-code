// How a greyhound gallops: the double-suspension stride of the approved drawings, with feet that stand still on
// the ground while they carry her.   Run.pose(u, stride) · Run.race([[beat, speed], …]) → where she is and how her legs are.
const Run = (() => {
    const { sin, cos, PI, floor, min, max } = Math, { clamp, lerp, smooth } = Body, GAL = ['strike', 'gather1', 'gather2', 'gather3', 'gather4', 'plant', 'reach', 'flight'], fr = (u) => u - floor(u);
    // when each foot stands (in strides) and where it comes down
    const STAND = { fr: [0, 0.165, 332], fl: [0.13, 0.3, 326], hr: [0.6, 0.755, 208], hl: [0.565, 0.7, 176] };
    const win = (u, a, b, e) => { let v = 0; for (const k of [-1, 0, 1]) v = max(v, smooth(a + k - e, a + k + e * 0.3, u) * (1 - smooth(b + k - e * 0.2, b + k + e, u))); return v; };
    function pose(u, stride = 980, o = {}) {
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
