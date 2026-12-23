// Purl, the town's poodle: nine balls of wool on five boxes. Nobody's dog. Each curl is a ball
// wound out of one strip of 80 triangles (eight rings of five corners: the very mesh of Tris's
// first forelock, so that a curl can unwind into it), each box is 12: the body, the head, the
// tail, and two more slit lengthways into four legs on points, 6 triangles a leg. 720 + 60 = 780.
// The nose is the front face of the head. Eyes, brows and mouth are paint, not in the count,
// like everybody's who has no mesh to spare. She looks along +z, stands on y = 0; metres.
//
//   const P = Purl.stand({ p: [1, 0, 2], yaw: 0.6 });    a pose (plain data); change any field
//   P.wag = Purl.wag(F.beat);                            the tail, from side to side, one beat each
//   Purl.trot(P, metres);                                paws that never slide, if P.p moves by the
//                                                        same metres along her heading (0.42 a step)
//   const n = Purl.draw(F.people, P, Score.n('purl', F.t), { t: F.t });    → n
//   Purl.sniff(P, k, F.beat);     k 0..1: bows, nose to the ground · Purl.put(P, [x, z]) then
//                                 moves her so that the nose is over that point
//   Purl.sit(P, k);  Purl.duck(P, k);   k 0..1: sits; goes flatter, to pass under a low load
//   Purl.shake(P, u);             from the nose to the tail in 3 beats; the curl on top of the
//                                 head comes off at u = Purl.SPRING (2/3). u = (F.beat − 69) / 3
//                                 puts that on 17.75, when the score takes it from her
//   Purl.spring(out, P, T, u);    that curl on its way to Tris (pose T), u 0..1: 80 triangles that
//                                 unwind and end as her forelock, exactly. While it flies draw her
//                                 without: Film.tris(F, T, { only: (p) => p !== 'lock' })
//   Purl.curl(P, k)               one curl in its place, a soup of 80 · Purl.nose(P) its point
//
// The curls leave in this order, and come back in the opposite one: 0 the topknot, 1–4 the four
// ankles, 5 the ruff, 6 and 7 the ears, 8 the tail. With { t } a curl that has just come back
// swells out with a bounce by itself.
// Pose: head [pitch, yaw, roll] from the level whatever the body does (pitch + is down), neck
// (metres the head is pushed out), wag −1..1, tail (pitch), y, front, rear (how far the body, the
// shoulders, the hips are above their place), roll, twist [front, rear], look [her left, up]
// −1..1, lid 0..1 (0.66: she looks down on people), blink, brow (− cross .. + worried), sway [x, y, z]
// metres that the loose curls hang back, paws { FL, FR, HL, HR }: [x, y, z] in her frame,
// curls { k: { d: [x, y, z], s, r: [x, y, z] } } what one curl does by itself.
const Purl = (() => {
    const { V, frame, mm, mp, md, elbow, basis } = EarlyCG, TAU = Math.PI * 2;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, u) => a + (b - a) * u, ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2);
    const C = { curl: '#ddcfec', box: '#a489cc', leg: '#957abf', nose: '#3d2b55', white: '#fdf6e4', dark: '#2a2036', brow: '#4b3768', lip: '#5c4580', red: '#e5472e' };
    const SPRING = 2 / 3, CURLS = 9, BOXES = 60, EACH = 80, STEP = 0.42;
    // the joints of the body, the paws under them, and how long a leg is
    const Z = 0.25, X = 0.11, HIP = 0.5, SHO = 0.52, LEG = { F: 0.547, H: 0.575 }, NECK = [0, 0.27, 0.05];
    const PAWS = { FL: [X, 0, Z + 0.01], FR: [-X, 0, Z + 0.01], HL: [X + 0.01, 0, -Z - 0.05], HR: [-X - 0.01, 0, -Z - 0.05] };
    const BALL = [
        { on: 'head', p: [0, 0.305, -0.03], r: 0.21, a: [0.25, 0, -0.35], loose: 0.8 },
        { on: 'FL', r: 0.1, a: [0, 0.4, 0.2], loose: 0.15 }, { on: 'HR', r: 0.1, a: [0, 1.3, -0.2], loose: 0.15 }, { on: 'FR', r: 0.1, a: [0, 2.1, -0.2], loose: 0.15 }, { on: 'HL', r: 0.1, a: [0, 0.9, 0.2], loose: 0.15 },
        { on: 'body', p: [0, 0.115, 0.27], r: 0.225, a: [0.5, 0.3, 0.2], loose: 0.25 },
        { on: 'head', p: [-0.2, -0.02, -0.045], r: 0.135, a: [0.2, 0.2, 0.5], loose: 1 }, { on: 'head', p: [0.2, -0.02, -0.045], r: 0.135, a: [0.2, -0.2, -0.5], loose: 1 },
        { on: 'tail', p: [0, 0.27, 0], r: 0.12, a: [0.3, 0.5, 0], loose: 0.5 },
    ];
    // the shake reaches the curls from the nose to the tail; the topknot, the loosest, is the last
    const WAVE = [6, 7, 5, 1, 3, 2, 4, 8, 0];

    const stand = (o = {}) => ({ p: [0, 0, 0], yaw: 0, y: 0, front: 0, rear: 0, roll: 0, twist: [0, 0], head: [0, 0, 0], neck: 0, wag: 0, tail: 0, look: [0, 0], lid: 0.66, blink: 0, brow: 0, sway: [0, 0, 0], paws: Object.fromEntries(Object.entries(PAWS).map(([k, v]) => [k, [...v]])), curls: {}, ...o });
    // a metronome: at one end on every beat, and it waits there a moment
    const wag = (beat, k = 1) => { const c = Math.cos(Math.PI * beat); return k * Math.sign(c) * Math.abs(c) ** 0.6; };

    // ── what she does ──────────────────────────────────────────────────────────────────────
    // a trot: the paws of a diagonal together, and between one and the other nobody on the ground
    function trot(P, s, { step = STEP, lift = 0.15 } = {}) {
        const cyc = step * 2, on = 0.42, ph = s / cyc;
        const paw = (o) => { const c = (((ph + o) % 1) + 1) % 1; if (c < on) return [0, (on / 2 - c) * cyc]; const u = (c - on) / (1 - on); return [Math.sin(Math.PI * u) ** 0.8, mix(-on / 2, on / 2, ease(u)) * cyc]; };
        for (const [k, o, h] of [['FL', 0, 1], ['HR', 0, 0.62], ['FR', 0.5, 1], ['HL', 0.5, 0.62]]) { const [y, z] = paw(o); P.paws[k] = [PAWS[k][0] * 0.8, lift * h * y, PAWS[k][2] + z]; }
        const f = (ph - 0.46) * 2 * TAU, b = Math.cos(f); P.y += 0.024 * b; P.roll += 0.03 * Math.sin(ph * TAU); P.front += 0.008 * Math.cos(f - 0.5);
        P.head = [P.head[0] - 0.05 * Math.cos(f - 0.7), P.head[1], P.head[2]]; P.sway = V.add(P.sway, [0, -0.035 * Math.cos(f - 1.1), -0.018]); P.tail += 0.1 * Math.cos(f - 1.3);
        return P;
    }
    const shiftPaw = (P, ks, d) => { for (const k of ks) P.paws[k] = V.add(P.paws[k], d); };
    function sniff(P, k, beat = 0) {
        const e = ease(k), q = Math.sin(beat * 2 * TAU) * 0.5 + 0.5; // two sniffs a beat
        P.front -= 0.25 * e; P.rear += 0.02 * e; P.neck += 0.13 * e; shiftPaw(P, ['FL', 'FR'], [0, 0, -0.05 * e]); P.paws.FL[0] += 0.06 * e; P.paws.FR[0] -= 0.06 * e; P.head = [mix(P.head[0], 0.5 - 0.06 * q, e), P.head[1], P.head[2]]; P.lid = mix(P.lid, 0.85, e); P.look = [P.look[0], mix(P.look[1], -0.7, e)];
        return P;
    }
    function sit(P, k) { const e = ease(k); P.rear -= 0.33 * e; P.front += 0.03 * e; shiftPaw(P, ['HL', 'HR'], [0, 0, 0.3 * e]); P.paws.HL[0] += 0.07 * e; P.paws.HR[0] -= 0.07 * e; P.tail -= 0.55 * e; P.seated = e; return P; }
    function duck(P, k) { const e = ease(k); P.y -= 0.11 * e; P.neck += 0.06 * e; P.head = [P.head[0] + 0.12 * e, P.head[1], P.head[2]]; P.crouch = e; return P; }
    // like a wet dog: a wave of twists that runs down her, one curl after another flung out by it
    function shake(P, u) {
        if (u <= 0 || u >= 1) return P; const b = u * 3, w = (at, len = 1.15) => bump((b - at) / len), s = (lag) => Math.sin((b * 2 - lag) * TAU);
        const h = w(-0.1, 1.5) * s(0), f = w(0.25, 1.35) * s(0.2), r = w(0.6, 1.4) * s(0.45), t = w(0.95, 1.4) * s(0.7);
        P.head = [P.head[0] + 0.12 * w(-0.1, 1.5), P.head[1] + 0.2 * h, P.head[2] + 0.85 * h]; P.twist = [P.twist[0] + 0.55 * f, P.twist[1] + 0.65 * r]; P.wag += 1.7 * t; P.y -= 0.025 * w(0, 2.2); P.blink = Math.max(P.blink, w(-0.1, 1.9) > 0.12 ? 1 : 0);
        const spread = 0.035 * ease(b * 3) * (1 - ease((b - 2.2) * 2)); for (const [k, d] of [['FL', 1], ['FR', -1], ['HL', 1], ['HR', -1]]) P.paws[k][0] += d * spread;
        WAVE.forEach((k, i) => {
            const at = ((i + 0.6) * 2) / 9, m = i < 8 ? bump((b - at + 0.34) / 0.75) : ease(b / 2) ** 2, sw = s(0.15 + i * 0.1), c = (P.curls[k] ??= {});
            c.out = (c.out ?? 0) + (i < 8 ? 0.055 : 0.1) * m; c.d = V.add(c.d ?? [0, 0, 0], [0.05 * m * sw, 0, 0]); c.r = V.add(c.r ?? [0, 0, 0], [0, 0, 0.9 * m * sw]); c.s = (c.s ?? 1) * (1 + 0.1 * m);
        });
        // and there it goes: she stops with her head up, looking for it
        const o = ease((b - 1.94) * 5) * (1 - ease((b - 2.75) * 4)); if (o > 0) { P.head = P.head.map((v, i) => mix(v, [-0.2, 0, 0.12][i], o)); P.lid = mix(P.lid, 1, o); P.look = [mix(P.look[0], 0, o), mix(P.look[1], 1, o)]; P.brow = mix(P.brow, 0.9, o); }
        return P;
    }

    // ── the skeleton ───────────────────────────────────────────────────────────────────────
    function rig(P) {
        const R = frame(P.p, [0, P.yaw, 0]), yr = HIP + P.y + P.rear, yf = SHO + P.y + P.front, L = 2 * Z, dy = clamp(yf - yr, -L * 0.9, L * 0.9), run = Math.sqrt(L * L - dy * dy), k = Math.abs(P.rear) / (Math.abs(P.rear) + Math.abs(P.front) + 1e-6);
        // the end that has not moved keeps its place over its paws
        const zf = mix(-Z + run, Z, k), a = Math.atan2(dy, run), body = mm(R, frame([0, (yr + yf) / 2, zf - run / 2], [-a, 0, P.roll]));
        const turn = (v, w) => { const c = Math.cos(w), s = Math.sin(w); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]]; }, B = (v) => turn(v, mix(P.twist[1], P.twist[0], clamp((v[2] + Z) / L)));
        const n = mp(body, B([NECK[0], NECK[1] - (P.crouch ?? 0) * 0.05, Z + NECK[2]])), H = mm(R, frame([0, 0, 0], [P.head[0], P.head[1], P.head[2]])), f = md(H, [0, 0, 1]), head = [...H]; for (const i of [0, 1, 2]) head[i * 4 + 3] = n[i] + f[i] * P.neck;
        // the wag is on a slant, or from the side nobody would see it
        const w = P.wag * 0.5, tb = mp(body, B([0, 0.07, -Z - 0.035])), T0 = mm(body, frame([0, 0, 0], [-0.3 - P.tail, 0.6, 0])), tail = mm([T0[0], T0[1], T0[2], tb[0], T0[4], T0[5], T0[6], tb[1], T0[8], T0[9], T0[10], tb[2]], frame([0, 0, 0], [0, 0, -w]));
        const legs = {}; for (const [q, s, front] of [['FL', 1, 1], ['FR', -1, 1], ['HL', 1, 0], ['HR', -1, 0]]) { const hip = mp(body, B([s * X * 0.72, 0.02, front ? Z : -Z])), paw = mp(R, P.paws[q]), u = front ? 0 : P.seated ?? 0, pole = md(R, [s * (0.1 + 0.4 * u), u, front ? 1 : -1 + 1.5 * u]); legs[q] = { hip, paw, pole, k: elbow(hip, paw, LEG[q[0]] * 0.52, LEG[q[0]] * 0.48, pole) }; }
        return { R, body, B, head, tail, legs };
    }
    // the frame of curl k: where its box holds it, pushed out by what the curl is doing
    function seat(P, r, k) {
        const b = BALL[k], c = P.curls[k] ?? {}; let at, up, M;
        if (b.on === 'head' || b.on === 'tail') { M = b.on === 'head' ? r.head : r.tail; at = mp(M, b.p); up = md(M, V.norm(b.p)); }
        else if (b.on === 'body') { M = r.body; at = mp(M, r.B(b.p)); up = md(M, [0, 0.4, 0.9]); }
        else { const l = r.legs[b.on]; M = r.R; at = V.lerp(l.paw, l.k, 0.46); up = V.norm(V.sub(V.lerp(l.paw, l.k, 0.46), l.hip)); up = V.norm(md(r.R, [Math.sign(b.on[1] === 'L' ? 1 : -1), 0.2, 0.3])); }
        at = V.add(at, V.mul(up, c.out ?? 0)); at = V.add(at, md(r.R, V.add(V.mul(P.sway, b.loose), c.d ?? [0, 0, 0])));
        if (b.on.length === 2) at = [at[0], Math.max(at[1], P.p[1] + b.r * (c.s ?? 1)), at[2]]; // an ankle that goes low pushes its curl up the leg
        const A = c.r ? V.add(b.a, c.r) : b.a, F = mm([M[0], M[1], M[2], at[0], M[4], M[5], M[6], at[1], M[8], M[9], M[10], at[2]], frame([0, 0, 0], A)), s = b.r * (c.s ?? 1);
        return F.map((v, i) => (i % 4 === 3 ? v : v * s));
    }
    // a ball wound from one strip: eight rings of five, each turned a little on the last
    const TWIST = 0.2, RINGS = Array.from({ length: 8 }, (_, i) => { const a = (Math.PI * (i + 0.55)) / 8.1, y = -Math.cos(a), q = Math.sin(a); return Array.from({ length: 5 }, (_, k) => { const t = (k + i * TWIST) * TAU / 5; return [Math.sin(t) * q, y, Math.cos(t) * q]; }); }), TIPS = [[0, -1, 0], [0, 1, 0]];
    function skein(s, R, T) {
        const n = R.length, m = R[0].length;
        for (let i = 0; i + 1 < n; i++) for (let k = 0; k < m; k++) s.quad(R[i][k], R[i][(k + 1) % m], R[i + 1][(k + 1) % m], R[i + 1][k]);
        for (let k = 0; k < m; k++) s.tri(R[0][(k + 1) % m], R[0][k], T[0]); for (let k = 0; k < m; k++) s.tri(R[n - 1][k], R[n - 1][(k + 1) % m], T[1]);
        return s;
    }
    function curl(P, k, s = EarlyCG.soup(), r = rig(P)) { return s.color(C.curl).look({}).within(seat(P, r, k), () => skein(s, RINGS, TIPS)); }
    // eight corners, bottom then top, each from the back right round: 12 triangles
    function hexa(s, c, col, face) {
        const [a, b, d, e, f, g, h, i] = c; // a back right · b back left · d front left · e front right (bottom), then the same on top
        s.color(face ?? col).quad(e, d, h, i); s.color(col); s.quad(b, a, f, g).quad(d, b, g, h).quad(a, e, i, f).quad(i, h, g, f).quad(a, b, d, e); return s;
    }
    // [z, half width, y] of the bottom and of the top edge, at the back and at the front
    const wedge = (bb, bt, fb, ft) => [[-bb[1], bb[2], bb[0]], [bb[1], bb[2], bb[0]], [fb[1], fb[2], fb[0]], [-fb[1], fb[2], fb[0]], [-bt[1], bt[2], bt[0]], [bt[1], bt[2], bt[0]], [ft[1], ft[2], ft[0]], [-ft[1], ft[2], ft[0]]];
    const BODY = wedge([-0.31, 0.085, -0.075], [-0.33, 0.085, 0.1], [0.3, 0.115, -0.12], [0.34, 0.085, 0.25]);
    const HEAD = { b: [-0.12, 0.14, -0.08], t: [-0.12, 0.085, 0.15], fb: [0.41, 0.055, -0.07], ft: [0.385, 0.032, 0.035] }, HEAD8 = wedge(HEAD.b, HEAD.t, HEAD.fb, HEAD.ft);
    const TAIL = wedge([-0.03, 0.03, -0.04], [-0.033, 0.033, 0.25], [0.03, 0.03, -0.04], [0.033, 0.033, 0.25]);
    function boxes(s, r) {
        s.look({}).within(r.body, () => hexa(s, BODY.map(r.B), C.box)); s.within(r.head, () => hexa(s, HEAD8, C.box, C.nose)); s.within(r.tail, () => hexa(s, TAIL, C.box));
        // a leg: hip, three corners at the knee, and a point to stand on
        s.color(C.leg); for (const l of Object.values(r.legs)) { const y = V.norm(V.sub(l.hip, l.paw)), z = V.norm(V.sub(l.pole, V.mul(y, V.dot(l.pole, y)))), x = V.cross(y, z), K = [0, 1, 2].map((i) => V.add(l.k, V.add(V.mul(z, Math.cos((i * TAU) / 3) * 0.04), V.mul(x, Math.sin((i * TAU) / 3) * 0.04)))); for (let i = 0; i < 3; i++) { s.tri(K[i], K[(i + 1) % 3], l.hip); s.tri(K[(i + 1) % 3], K[i], l.paw); } }
        return s;
    }
    // the painted face: on the two sides of the head, which lean in, so it is seen from in front
    // and from above as well
    function paint(s, P, r) {
        const open = clamp(P.lid * (1 - P.blink)), at = (d, z, y, k) => { const u = (z - HEAD.b[0]) / (HEAD.fb[0] - HEAD.b[0]), lo = mix(HEAD.b[2], HEAD.fb[2], u), hi = mix(HEAD.t[2], HEAD.ft[2], u), v = (y - lo) / (hi - lo); return [d * (mix(mix(HEAD.b[1], HEAD.fb[1], u), mix(HEAD.t[1], HEAD.ft[1], u), v) + k), y, z]; };
        s.look({}).within(r.head, () => { for (const d of [-1, 1]) {
            const q = (c, k, p) => { const v = p.map(([z, y]) => at(d, z, y, k)); if (d < 0) v.reverse(); s.color(c).quad(v[0], v[1], v[2], v[3]); }, rect = (c, k, z, y, w, h, t = 0) => q(c, k, [[z - w, y - h - t], [z - w, y + h - t], [z + w, y + h + t], [z + w, y - h + t]]);
            const z = 0.165, y = 0.008, w = 0.05, h = 0.044, lo = y - h, top = lo + 2 * h * Math.max(0.1, open);
            q(open > 0.15 ? C.white : C.brow, 0.002, [[z - w, lo], [z - w, top], [z + w, top], [z + w, lo]]);
            if (open > 0.15) { const pw = 0.022, ph = Math.min(0.028, h * open * 0.9), pz = z + clamp(0.35 - d * P.look[0] * 0.75, -1, 1) * (w - pw), py = clamp(y - h * (1 - open) * 0.8 + P.look[1] * h * 0.45, lo + ph, top - ph); rect(C.dark, 0.0035, pz, py, pw, ph); }
            rect(C.brow, 0.004, z + 0.002, y + h + 0.013 + 0.004 * P.brow, w * 1.1, 0.0085, 0.012 * P.brow - 0.006);
            rect(C.lip, 0.002, 0.315, -0.043, 0.06, 0.005, -0.006);
        } });
        return s;
    }
    // how long ago the score last gave her a curl, seconds
    const age = (t, n) => { for (let k = 1; k <= 14; k++) { const m = Score.n('purl', t - k / 24); if (m !== n) return m < n ? (k - 1) / 24 : 9; } return 9; };
    function draw(out, P, n = BOXES + CURLS * EACH, { t = null } = {}) {
        const r = rig(P), have = clamp(Math.round((n - BOXES) / EACH), 0, CURLS), a0 = out.n; boxes(out, r);
        const a = t === null ? 9 : age(t, n), pop = a > 0.6 ? 1 : 0.15 + 0.85 * (1 - Math.exp(-9 * (a + 0.03)) * Math.cos((a + 0.03) * 21));
        for (let k = CURLS - have; k < CURLS; k++) { if (k === CURLS - have && pop !== 1) { const c = P.curls[k] ?? {}; curl({ ...P, curls: { ...P.curls, [k]: { ...c, s: (c.s ?? 1) * pop } } }, k, out, r); } else curl(P, k, out, r); }
        const m = out.n - a0; paint(out, P, r); return m;
    }
    const nose = (P) => mp(rig(P).head, [0, -0.02, 0.4]);
    const put = (P, [x, z]) => { const n = nose(P); P.p = [P.p[0] + x - n[0], P.p[1], P.p[2] + z - n[2]]; return P; };

    // ── the curl that becomes a forelock ───────────────────────────────────────────────────
    // both are one strip of eight rings of five: corner by corner, so nothing is made or lost
    const ringsOf = (s) => { const c = (i) => s.corners(i), R = []; for (let i = 0; i < 8; i++) R.push(Array.from({ length: 5 }, (_, k) => (i < 7 ? c(2 * (i * 5 + k))[0] : c(2 * (30 + k) + 1)[2]))); return [R, [c(70)[2], c(75)[2]]]; };
    function spring(out, P, T, u, { high = 0.7 } = {}) {
        const [A, a] = ringsOf(curl(P, 0)), [B, b] = ringsOf(Tris.part('lock', T, 1)), mid = (R) => V.mul(R.flat().reduce(V.add, [0, 0, 0]), 1 / 40), ca = mid(A), cb = mid(B);
        const f = clamp(u / 0.72), e = 1 - (1 - f) ** 1.5, w = clamp((u - 0.46) / 0.54), un = w <= 0 ? 0 : 1 - Math.exp(-4 * w) * Math.cos(w * 9.5) * (1 - w); // flies, then lets go and shivers
        const c = V.add(V.lerp(ca, cb, e), [0, high * 4 * f * (1 - f) * 0.5, 0]), spin = (1 - f) * f * 9, cs = Math.cos(spin), sn = Math.sin(spin), sq = 1 + 0.22 * Math.sin(Math.PI * f) * Math.cos(u * 30);
        const p = (v, z) => { const d = V.sub(v, ca), q = [(d[0] * cs - d[1] * sn) / Math.sqrt(sq), (d[0] * sn + d[1] * cs) * sq, d[2] / Math.sqrt(sq)]; return V.lerp(V.add(c, q), V.add(z, V.mul(V.sub(c, cb), 1 - un)), un); };
        const R = A.map((r, i) => r.map((v, k) => p(v, B[i][k]))), Tp = [p(a[0], b[0]), p(a[1], b[1])], red = clamp((u - 0.5) / 0.16);
        out.color(V.lerp(EarlyCG.rgb(C.curl), EarlyCG.rgb(C.red), red)).look({}); return skein(out, R, Tp);
    }
    return { C, SPRING, STEP, CURLS, EACH, BOXES, BALL, WAVE, stand, wag, trot, sniff, sit, duck, shake, rig, curl, draw, spring, nose, put };
})();
