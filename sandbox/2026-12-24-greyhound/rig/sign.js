// The sign between the two of them: ONE EAR. It is how they say «I am here», in the straw, across the track, through the bars and at the very end.
//
//   HE lifts the right one, always the right one: it comes up in three drawings, half out of its fold, trembles once and stays; the left never
//   stands, it lies folded over. His head goes over to one side, towards the ear that lies. Then he waits.
//   SHE answers with the ear on his side, a moment late (three drawings; later and lower the more tired she is): half up and folded over, never
//   pricked, and her brow with it. Tired to the bone it is a tremble at the root and no more.
//   Nobody else in the film makes this movement, and the two of them make it for nobody else. Any other ear that moves (flicks, listening) is small and pairs.
//
//   Sign.k(q, { at, hold, back }) → 0 … 1 (a little over): how far the ear is up, q seconds, called at `at`; hold: seconds it stays (none: for good)
//   Sign.his(P, k)            on a finished pose of the puppy; k from Sign.k · o.tilt: 0 for a head that something holds
//   Sign.hers(P, k, { side: 1 her right | −1 her left, tired: 0 … 1 })   on a finished pose of hers (Moves…, Run.pose)
//   Sign.glance(P, k, yaw, { pitch, roll })   she looks aside while she runs: radians, + to her right; the eyes go first, the neck little: her run does not stop
const Sign = (() => {
    const { min, max, sin, exp, PI } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, lerp = (a, b, t) => a + (b - a) * t;
    const RISE = 0.13, k = (q, o = {}) => { const t = q - (o.at ?? 0), h = o.hold; if (t <= 0) return 0; const up = smooth(0, o.rise ?? RISE, t) + 0.16 * exp(-max(0, t - RISE) * 9) * sin(clamp((t - RISE) * 26, 0, 40)) * (t > RISE ? 1 : 0); return h === undefined ? up : up * (1 - smooth(h, h + (o.back ?? 0.35), t)); };
    const ear = (P, S) => { const e = P['ear' + S] ?? P.ear ?? [0, 0]; return [e[0] ?? 0, e[1] ?? 0, e[2] ?? 0, e[3] ?? 0]; }, to = (a, b, q) => a.map((v, i) => lerp(v, b[i], q)), add = (a, p, y = 0, r = 0) => [(a?.[0] ?? 0) + p, (a?.[1] ?? 0) + y, (a?.[2] ?? 0) + r];
    const UP = [0.36, 0.62, -0.10, 0.10], DOWN = [1.28, 1.12, 0.12, -0.2];
    const his = (P, k, o = {}) => { if (k <= 0) return P; const t = (o.tilt ?? 1) * clamp(k), q = { ...P, earR: to(ear(P, 'R'), UP, k), earL: to(ear(P, 'L'), DOWN, clamp(k) * 0.9) }; q.head = add(P.head, 0.03 * t, 0, -0.24 * t); q.neck2 = add(P.neck2, 0, 0, -0.08 * t); q.brow = max(P.brow ?? 0, clamp(k)); return q; };
    const HER = [0.14, 0.62, -0.06, 0.10], LAID = [1.22, 0.80, 0.08, -0.7];   // up, its tip still falling over; the other one lies: one ear only is what makes it a sign
    const hers = (P, k, o = {}) => { if (k <= 0) return P; const tired = o.tired ?? 0, c = clamp(k), S = (o.side ?? 1) > 0 ? 'R' : 'L', N = S === 'R' ? 'L' : 'R', top = to(HER, [0.62, 0.95, 0.1, 0], tired), q = { ...P, ['ear' + S]: to(ear(P, S), top, k), ['ear' + N]: to(ear(P, N), LAID, 0.85 * c) }, d = (o.side ?? 1) * (o.tilt ?? 1) * c * lerp(1, 0.5, tired); q.head = add(P.head, 0.05 * c * (1 - tired), 0, 0.10 * d); q.brow = max(P.brow ?? 0, 0.8 * c); if (P.lids !== undefined) q.lids = P.lids + 0.1 * c * (1 - tired); return q; };
    const glance = (P, k, yaw, o = {}) => { if (!k) return P; const y = yaw * clamp(k), p = (o.pitch ?? 0) * clamp(k), r = (o.roll ?? 0) * clamp(k); return { ...P, neck1: add(P.neck1, 0, 0.16 * y), neck2: add(P.neck2, p * 0.3, 0.24 * y, r * 0.3), head: add(P.head, p * 0.7, 0.52 * y, r * 0.7), look: [clamp((P.look?.[0] ?? 0) + 0.5 * yaw * smooth(0, 0.35, k) * (o.eyes ?? 1), -0.6, 0.6), P.look?.[1] ?? 0] }; };
    return { k, his, hers, glance, RISE };
})();
