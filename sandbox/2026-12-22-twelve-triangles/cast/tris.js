// Tris for the film: the approved design (style-test/tris.js) as a puppet that can act, bought
// piece by piece. One pose drives every level, so she is the same person at 12 triangles and at
// ten thousand.
//
//   const P = Tris.stand({ p: [0, 0, 0], yaw: 0 });          a pose (plain data); change any field
//   Tris.play(P, beat)                                        hands on the guitar, on the beat
//   Tris.walk(P, metres)                                      feet that never slide
//   Tris.draw(out, lines, P, Q, { chrome })                   → how many triangles were drawn
//   Tris.part(name, P, q, look)                               one piece as its own soup
//
// Q: the level of each piece, { body: 0..3, eyes, nose, handL, handR, boots, guitar, lock, arms,
// legs }. 0 = light, not mesh (the body: a box of 12), 1 = flat facets, 2 = rounder, Gouraud,
// 3 = the full mesh. A piece has the same number of triangles in every pose.
//
// Frames: her root is on the ground, she looks along +z, y up. HANDS: a hand's own frame has the
// fingers along +y and the palm looking to −z; the thumb is then on +x for the LEFT hand and on
// −x for the RIGHT one (F × N and N × F, skill hands). `hands.R/L`:
//   { grip: 'strum', v }            v −1..1 along the stroke
//   { grip: 'fret', x }             x along the neck, 0.55 (near the body) .. 0.9
//   { p, r, curl, spread, thumb }   free: wrist at p, turned r, in her root's frame; curl 0 open
//                                   .. 1 fist (or one per finger, first to little), thumb 0..1
//   { M, … }                        free, with the wrist's frame given in the world
const Tris = (() => {
    const { V, frame, mm, mp, md, basis, elbow } = EarlyCG;
    const K = { teal: '#1fb0a6', red: '#e5472e', gold: '#ffc23d', guitar: '#f2ab27', guitarD: '#b5651f', dark: '#17303b', white: '#fdf6e4', line: '#ffb52e', limb: '#48d8c8' };
    const B = { w: 1.06, h: 1.3, d: 0.74, y: 1.24 };
    const PARTS = ['nose', 'eyes', 'handL', 'handR', 'boots', 'guitar', 'lock', 'arms', 'legs', 'body'];
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
    const DROP = (n, k = 1) => Array.from({ length: n }, (_, i) => { const a = ((i + 0.5) / n) * Math.PI * 2, r = 0.37 + 0.055 * Math.cos(a * 2) - 0.03 * Math.cos(a); return [(Math.cos(a) * r * 1.12 - 0.02) * k, Math.sin(a) * r * 0.98 * k]; });

    // ── poses ──────────────────────────────────────────────────────────────────────────────
    const stand = (o = {}) => ({
        p: [0, 0, 0], yaw: 0, y: B.y, shift: [0, 0], tilt: [-0.05, 0, 0], squash: 1,
        look: [0, 0], blink: 0, lid: 1, brow: 0,        // gaze −1..1; lid 0..1 how open; brow: + worried, − cross
        lockSwing: [0, 0], guitar: 'play', G: null,     // 'play' on her body · 'back' · 'world' (G) · 'none'
        hands: { R: { grip: 'strum', v: 0 }, L: { grip: 'fret', x: 0.8 } },
        feet: { R: { p: [-0.3, 0, -0.02], yaw: -0.32, pitch: 0 }, L: { p: [0.33, 0, 0.12], yaw: 0.32, pitch: 0 } },
        ...o,
    });
    const rest = (side) => ({ p: [side * 0.74, 0.86, 0.16], r: [Math.PI, side * 0.35, 0], curl: 0.35, thumb: 0.3 }); // an arm hanging, palm to the thigh
    // on the beat: strums on eighths, leans back on beat four, taps the left foot; `amp` 0..1
    function play(P, beat, { amp = 1, frets = [0.8, 0.8, 0.62, 0.72], strum = null } = {}) {
        const bar = ((beat % 4) + 4) % 4, S = (x) => Math.sin(x * Math.PI * 2), lean = ease((bar - 2.6) / 0.5) * (1 - ease((bar - 3.55) / 0.45)) * amp;
        const i = Math.floor(beat / 2), f = (k) => frets[((k % frets.length) + frets.length) % frets.length], x = mix(f(i - 1), f(i), ease((beat / 2 - i) / 0.14));
        P.y = P.y - 0.035 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2)) * amp + 0.03 * lean;
        P.shift = [P.shift[0] + 0.05 * S(beat / 4) * amp, P.shift[1]];
        P.tilt = [P.tilt[0] - 0.24 * lean, P.tilt[1] + 0.1 * S(beat / 8 + 0.1) * amp, P.tilt[2] - 0.05 * S(beat / 4) * amp];
        P.hands = { R: { grip: 'strum', v: strum ?? Math.cos(beat * Math.PI * 2) * mix(0.5, 1, amp) }, L: { grip: 'fret', x } };
        const tap = Math.max(0, S(beat / 2 + 0.25)) * amp; P.feet = { ...P.feet, L: { ...P.feet.L, p: [P.feet.L.p[0], P.feet.L.p[1] + 0.045 * tap, P.feet.L.p[2]], pitch: -0.2 * tap } };
        P.lockSwing = [0.03 * S(beat / 4 - 0.12) * amp, -0.05 * lean];
        return P;
    }
    // a walk, from the metres walked: a planted foot stays where it is on the ground. Move
    // P.p by the same metres along her heading, or the feet will slide.
    function walk(P, s, { stride = 0.62, lift = 0.15, arms = true } = {}) {
        const ph = s / (stride * 2), foot = (o, side) => {
            const c = ((ph + o) % 1 + 1) % 1; // 0..0.55 planted, then it swings forward
            if (c < 0.55) return { p: [side * 0.24, 0, stride * 2 * (0.275 - c)], yaw: side * 0.12, pitch: c > 0.45 ? (c - 0.45) * 5 : c < 0.06 ? -(0.06 - c) * 5 : 0 };
            const u = (c - 0.55) / 0.45, e = ease(u); return { p: [side * 0.24, lift * Math.sin(Math.PI * u), stride * 2 * mix(-0.275, 0.275, e)], yaw: side * 0.12, pitch: mix(0.5, -0.3, e) };
        };
        P.feet = { R: foot(0, -1), L: foot(0.5, 1) };
        const c = Math.cos(ph * 4 * Math.PI), q = Math.sin(ph * 2 * Math.PI);
        P.y += 0.03 * c - 0.02; P.tilt = [P.tilt[0] + 0.07, P.tilt[1] + 0.07 * q, P.tilt[2] + 0.05 * q]; P.lockSwing = [0.03 * q, -0.03 - 0.03 * c];
        if (arms) for (const [k, side, sg] of [['R', -1, 1], ['L', 1, -1]]) if (!P.hands[k].grip) { const a = 0.36 * q * sg; P.hands[k] = { ...rest(side), p: [side * 0.74, 0.86 + 0.05 * Math.abs(a), 0.12 + a * 0.8], r: [Math.PI + a, side * 0.35, 0] }; }
        return P;
    }
    // from one pose to another (numbers blend; grips switch halfway)
    function blend(A, C, u) {
        if (u <= 0) return A; if (u >= 1) return C;
        const f = (a, c) => (typeof a === 'number' && typeof c === 'number' ? mix(a, c, u) : Array.isArray(a) && Array.isArray(c) && a.length === c.length ? a.map((x, i) => f(x, c[i])) : a && c && typeof a === 'object' && typeof c === 'object' && (a.grip ?? '') === (c.grip ?? '') && !a.M && !c.M ? Object.fromEntries(Object.keys({ ...a, ...c }).map((k) => [k, k in a && k in c ? f(a[k], c[k]) : a[k] ?? c[k]])) : u < 0.5 ? a : c);
        return f(A, C);
    }

    // ── the skeleton: every joint in the world ─────────────────────────────────────────────
    function rig(P) {
        const R = frame(P.p, [0, P.yaw, 0]), q = P.squash, iq = 1 / Math.sqrt(q);
        const b0 = mm(R, frame([P.shift[0], P.y - (B.h / 2) * (1 - q), P.shift[1]], [P.tilt[0], P.tilt[1], P.tilt[2]]));
        const body = [b0[0] * iq, b0[1] * q, b0[2] * iq, b0[3], b0[4] * iq, b0[5] * q, b0[6] * iq, b0[7], b0[8] * iq, b0[9] * q, b0[10] * iq, b0[11]];
        const G = P.guitar === 'world' ? P.G : P.guitar === 'back' ? mm(b0, frame([0.05, 0.02, -B.d / 2 - 0.16], [0, Math.PI, 0.95])) : mm(b0, frame([-0.1, -0.27, B.d / 2 + 0.16], [-0.06, 0.05, 0.32]));
        const arm = (k, s) => {
            const h = P.hands[k], sh = mp(body, [s * (B.w / 2 + 0.01), h.grip ? (s < 0 ? 0.1 : -0.02) : 0.08, h.grip ? 0.12 : 0.04]);
            if (h.grip === 'strum') { const c = [0.02 * h.v, 0.115 * h.v + 0.02, 0.21], w = mp(G, [c[0] - 0.1, c[1] + 0.1, c[2] + 0.025]); return { sh, w, e: elbow(sh, w, 0.42, 0.66, md(b0, [-1, 0.3, 0.55])), H: mm(G, frame(c)), h }; }
            if (h.grip === 'fret') { const w = mp(G, [h.x, -0.1, 0]); return { sh, w, e: elbow(sh, w, 0.44, 0.46, md(b0, [0.7, -1, -0.1])), H: mm(G, frame([h.x, 0, 0.03])), h }; }
            // free: the wrist goes where it is asked to, as far as the arm reaches
            let H = h.M ?? mm(R, frame(h.p, h.r ?? [0, 0, 0])); const w0 = [H[3], H[7], H[11]], d = V.sub(w0, sh), l = V.len(d), max = h.reach ?? 1.02;
            const w = l > max ? V.add(sh, V.mul(d, max / l)) : w0; H = [...H]; H[3] = w[0]; H[7] = w[1]; H[11] = w[2];
            return { sh, w: mp(H, [0, -0.02, 0]), e: elbow(sh, w, 0.5, 0.54, md(b0, h.pole ?? [s * 0.8, -0.7, -0.35])), H, h };
        };
        const leg = (k, s) => { const f = P.feet[k], a = mp(R, [f.p[0], f.p[1] + 0.16, f.p[2]]), hip = mp(body, [s * 0.24, -B.h / 2 + 0.02, 0]); return { hip, a, k: elbow(hip, a, 0.27, 0.27, md(R, [s * 0.25, 0, 1])), M: mm(R, frame(f.p, [f.pitch ?? 0, f.yaw ?? 0, 0])), s }; };
        return { R, body, b0, G, armR: arm('R', -1), armL: arm('L', 1), legs: [leg('R', -1), leg('L', 1)] };
    }

    // ── meshes ─────────────────────────────────────────────────────────────────────────────
    const bend = (a, b, c, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, z = V.lerp(V.lerp(a, b, u), V.lerp(b, c, u), u); return V.lerp(u < 0.5 ? V.lerp(a, b, u * 2) : V.lerp(b, c, u * 2 - 1), z, 0.62); });
    const crom = (J, n) => Array.from({ length: n + 1 }, (_, i) => { const x = (i / n) * (J.length - 1), k = Math.min(J.length - 2, Math.floor(x)), u = x - k, p = (q) => J[clamp(q, 0, J.length - 1)], a = p(k - 1), b = p(k), c = p(k + 1), d = p(k + 2); return [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u)); });
    const FQ = { 2: [5, 6], 3: [9, 10] }, PQ = { 2: [10, 6], 3: [20, 10] };
    // a finger: a tube through its joints whose last rings close as a ball, not as a pencil
    const finger = (s, J, r, q) => {
        const [n, k] = FQ[q], cap = q === 2 ? 2 : 3, m = n - cap, P = crom(J, 24), L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + V.len(V.sub(P[i], P[i - 1])));
        const at = (l) => { let i = 1; while (i < 24 && L[i] < l) i++; return V.lerp(P[i - 1], P[i], (l - L[i - 1]) / (L[i] - L[i - 1])); }, tot = L[24], R = r * 0.84, body = tot - R, pts = [], rad = [];
        for (let i = 0; i <= m; i++) { const u = i / m; pts.push(at(body * u)); rad.push(mix(r * 1.02, R, u * u)); }
        for (let i = 1; i <= cap; i++) { const a = (i / (cap + 0.35)) * Math.PI / 2; pts.push(at(body + R * Math.sin(a))); rad.push(R * Math.cos(a)); }
        s.tube(pts, rad, k, { round: 0.25 });
    };
    const palm = (s, a, b, c, q) => s.superq(a, b, c, 0.8, 0.72, ...PQ[q]);
    // the two grips on the guitar, exactly as approved in the style test
    function fretHand(s, q) {
        if (q === 1) { s.at([0, -0.075, -0.02], [0, 0, 0], () => s.box(0.24, 0.1, 0.17)); for (let f = 0; f < 3; f++) s.at([-0.078 + f * 0.078, 0.02, 0.085], [0.25, 0, 0], () => s.box(0.066, 0.17, 0.055)); return; }
        s.at([0, -0.09, -0.02], [0, 0, 0], () => palm(s, 0.142, 0.07, 0.1, q));
        for (let f = 0; f < 4; f++) { const x = 0.1 - f * 0.066, l = [0.92, 1.08, 1, 0.8][f]; finger(s, [[x * 0.95, -0.1, 0.02], [x, -0.058, 0.082], [x, 0.0, 0.103], [x + 0.004, 0.045 * l, 0.092], [x + 0.006, 0.07 * l, 0.066]], 0.0335 * (f === 3 ? 0.9 : 1), q); }
        finger(s, [[0.08, -0.1, -0.06], [0.1, -0.03, -0.11], [0.085, 0.05, -0.1]], 0.036, q);
    }
    function strumHand(s, q) {
        const c = Math.SQRT1_2, P = (a, r, z) => [-0.03 + (a + r) * c, 0.03 + (r - a) * c, z];
        if (q === 1) { s.at(P(-0.03, 0, 0.03), [0, 0, 0.785], () => s.box(0.2, 0.17, 0.1)); s.within(mm(frame(P(0.08, -0.02, 0.0), [0, 0, 0.785]), frame([0, 0, 0], [-0.45, 0, 0])), () => s.box(0.155, 0.12, 0.07)); s.at(P(0.05, 0.115, 0.01), [0, 0, 0.6], () => s.box(0.062, 0.15, 0.065)); s.at(P(0.02, -0.04, 0.0), [0, 0, 0.785], () => s.box(0.05, 0.05, 0.05)); return; }
        s.at(P(-0.03, 0, 0.035), [0, 0, 0.785], () => palm(s, 0.112, 0.105, 0.052, q));
        for (let f = 0; f < 4; f++) { const r = 0.078 - f * 0.054, l = [0.94, 1.06, 1, 0.82][f]; finger(s, [P(0.02, r, 0.046), P(0.06, r, 0.06), P(0.06 + 0.055 * l, r * 0.98, 0.036), P(0.06 + 0.062 * l, r * 0.96, -0.012)], 0.0315 * (f === 3 ? 0.9 : 1), q); }
        finger(s, [P(-0.07, 0.085, 0.03), P(0.0, 0.142, 0.03), P(0.07, 0.142, 0.012), P(0.105, 0.115, -0.012)], 0.033, q);
    }
    // a free hand: palm from the wrist up, four fingers that curl towards −z, thumb at the side
    function freeHand(s, side, q, h) {
        const T = side; // the thumb: +x on the left hand, −x on the right
        const cu = Array.isArray(h.curl) ? h.curl : [0, 1, 2, 3].map(() => h.curl ?? 0.25), sp = h.spread ?? 0.3, th = h.thumb ?? 0.2;
        if (q === 1) {
            s.at([0, 0.09, 0], [0, 0, 0], () => s.box(0.21, 0.18, 0.09)); const m = (cu[1] + cu[2]) / 2;
            if (m - cu[0] > 0.4) { // pointing: the other three folded in one block, the first finger out
                s.at([-T * 0.03, 0.15, -0.065], [0, 0, 0], () => s.box(0.145, 0.11, 0.085)); s.at([T * 0.075, 0.17, 0], [-cu[0] * 1.5, 0, 0], () => s.at([0, 0.1, 0], [0, 0, 0], () => s.box(0.06, 0.22, 0.07)));
            } else {
                s.at([0, 0.17, 0.0], [-m * 1.5, 0, 0], () => s.at([0, 0.065, 0], [0, 0, 0], () => s.box(0.2, 0.13, 0.075)));
                s.at([0, 0.17 + 0.13 * Math.cos(m * 1.5), -0.13 * Math.sin(m * 1.5)], [-m * 3, 0, 0], () => s.at([0, 0.045, 0], [0, 0, 0], () => s.box(0.19, 0.1, 0.068)));
            }
            s.at([T * 0.1, 0.07, -0.01], [-0.4 * th, 0, -T * mix(0.75, 0.15, th)], () => s.at([0, 0.06, 0], [0, 0, 0], () => s.box(0.062, 0.15, 0.065))); return;
        }
        s.at([0, 0.095, 0], [0, 0, 0], () => palm(s, 0.112, 0.108, 0.052, q));
        for (let f = 0; f < 4; f++) {
            const x = T * (0.078 - f * 0.053), l = [0.95, 1.06, 1, 0.8][f], c = cu[f], fan = T * (1.5 - f) * 0.13 * sp;
            const J = [[x * 0.9, 0.12, 0.008]]; let p = [x, 0.185, 0.006], a = c * 1.35;
            J.push(p); for (const [len, k] of [[0.075, 1.5], [0.055, 1.1], [0.04, 0]]) { p = [p[0] + Math.sin(fan) * len * l, p[1] + Math.cos(a) * len * l, p[2] - Math.sin(a) * len * l]; J.push(p); a += c * k; }
            finger(s, J, 0.0325 * (f === 3 ? 0.9 : 1), q);
        }
        const o = mix(1, 0.2, th); finger(s, [[T * 0.05, 0.03, 0], [T * (0.1 + 0.02 * o), 0.075, -0.02 - 0.03 * th], [T * (0.115 + 0.055 * o), 0.13, -0.035 - 0.05 * th], [T * (0.085 + 0.1 * o), 0.175, -0.045 - 0.07 * th]], 0.035, q);
    }
    const lockPts = (P, q) => {
        const n = [0, 7, 14, 22][q], flat = q === 1, pts = [], rad = [], turns = flat ? 0.95 : 1.18, [sx, sz] = P.lockSwing;
        for (let i = 0; i <= n; i++) {
            const u = i / n, a = Math.PI * 0.95 - u * turns * Math.PI * 2 * 0.86, R = (flat ? 0.27 : 0.3) * (1 - 0.6 * u), k = Math.min(1, u * 2);
            pts.push([-0.12 + 0.3 * (0.35 + u * 0.35) + Math.cos(a) * R + sx * k * 2, B.h / 2 + 0.26 + Math.sin(a) * R * 0.92, 0.14 + 0.12 * u + sz * k * 2]);
            rad.push((flat ? 0.125 : 0.145) * (1 - u) ** 0.75 + 0.02 + (flat ? 0 : 0.11 * Math.max(0, 1 - u / 0.2) ** 2));
        }
        pts[0] = [-0.25, B.h / 2 - 0.1, 0.06]; rad[0] = flat ? 0.15 : 0.3; return [pts, rad];
    };
    // one piece at level q (≥ 1; the body also at 0). chrome 0..1 scales the mirror at level 3
    function part(name, P, q, { chrome = 1, r = rig(P) } = {}, s = EarlyCG.soup()) {
        if (!q && name !== 'body') return s;
        const flat = q <= 1, L = (g, c) => (flat ? {} : { smooth: 1, gloss: g, chrome: q === 3 ? c * chrome : 0 }), zf = flat ? B.d / 2 + 0.05 : B.d / 2 + 0.03;
        if (name === 'body') {
            s.color(K.teal).look(L(1, 0.85)).within(r.body, () => (q === 0 ? s.box(B.w, B.h, B.d) : q === 1 ? s.superq((B.w / 2) * 1.09, (B.h / 2) * 1.05, (B.d / 2) * 1.12, 0.5, 0.5, 8, 5, { phase: 0.5 }) : s.superq((B.w / 2) * 1.08, (B.h / 2) * 1.06, (B.d / 2) * 1.14, 0.42, 0.42, ...(q === 2 ? [20, 12] : [40, 26]))));
        } else if (name === 'nose') s.within(r.body, () => {
            s.color(K.red).look(L(0.8, 0));
            if (flat) { const n = 0.075; s.at([0, 0.17, zf - 0.02], [0, 0, 0], () => { const c = [[-n, -n * 0.9, 0], [n, -n * 0.9, 0], [0, n, 0]], a = [0, -0.02, 0.17]; s.tri(c[0], c[1], a).tri(c[1], c[2], a).tri(c[2], c[0], a).tri(c[0], c[2], c[1]); }); }
            else s.at([0, 0.17, zf + 0.02], [0, 0, 0], () => s.superq(0.072, 0.066, 0.07, 1, 1, ...(q === 2 ? [10, 6] : [14, 9])));
        });
        else if (name === 'eyes') s.within(r.body, () => {
            // the pupils first: they arrive before the whites, or an eye goes blank on the way.
            // Shut, a pupil is folded inside the head: the mesh keeps its size
            const open = clamp(P.lid * (1 - P.blink)), shut = open < 0.22, h = Math.max(0.05, open), gx = P.look[0] * 0.06, gy = P.look[1] * 0.055 * open;
            for (const e of [-1, 1]) s.color(K.dark).look(L(0.35, 0)).at(shut ? [e * 0.235, 0.36, 0] : [e * 0.235 + gx, 0.36 + gy, zf + (flat ? 0.025 : 0.02)], [0, 0, -e * P.brow * 0.5], () => { const k = Math.min(1, h * 1.75); flat ? s.box(0.13, 0.15 * k, 0.05) : s.superq(0.068, 0.08 * k, 0.035, 0.4, 0.4, ...(q === 2 ? [12, 4] : [16, 6])); });
            for (const e of [-1, 1]) s.color(K.white).look(L(0.5, 0)).at([e * 0.235, 0.36, zf - 0.02], [0, 0, -e * P.brow * 0.5], () => (flat ? s.box(0.29, 0.29 * h, 0.08) : s.superq(0.15, 0.15 * h, 0.055, 0.35, 0.35, ...(q === 2 ? [16, 4] : [20, 8]))));
        });
        else if (name === 'handL' || name === 'handR') {
            const a = name === 'handL' ? r.armL : r.armR; s.color(K.limb).look(L(0.7, 0.55));
            s.within(a.H, () => (a.h.grip === 'fret' ? fretHand(s, q) : a.h.grip === 'strum' ? strumHand(s, q) : freeHand(s, name === 'handL' ? 1 : -1, q, a.h)));
        } else if (name === 'boots') for (const l of r.legs) s.color(K.red).look(L(1, 0.6)).within(l.M, () => {
            if (flat) { s.at([0, 0.19, -0.02], [0, 0, 0], () => s.box(0.2, 0.22, 0.2)); s.at([0, 0.11, 0.09], [0, 0, 0], () => s.box(0.24, 0.12, 0.4)); s.color(K.dark).at([0, 0.03, 0.09], [0, 0, 0], () => s.box(0.27, 0.06, 0.44)); return; }
            const [a, b, c] = q === 2 ? [10, 12, 5] : [18, 20, 9];
            s.at([0, 0, -0.02], [0, 0, 0], () => s.lathe([[0.1, 0.06], [0.105, 0.2], [0.115, 0.29], [0.135, 0.3], [0.135, 0.34], [0.1, 0.35]], a));
            s.at([0, 0.105, 0.09], [0, 0, 0], () => s.superq(0.13, 0.085, 0.22, 0.75, 0.85, b, c)); s.color(K.dark).look(L(0.6, 0)).at([0, 0.03, 0.09], [0, 0, 0], () => s.superq(0.145, 0.032, 0.235, 0.3, 0.85, b, 4));
        });
        else if (name === 'guitar') s.within(r.G, () => {
            s.color(K.guitar).look(L(0.35, 0)).prism(DROP([0, 8, 20, 40][q]), -0.09, 0.09, { bevel: flat ? 0 : 0.03, side: K.guitarD, smoothSide: !flat });
            s.color('#7a3f16').look(L(0.6, 0)).at([0.5, 0, 0.03], [0, 0, 0], () => s.box(0.98, 0.095, 0.075));
            s.color(K.guitarD).look(L(0.6, 0)).at([1.09, 0, 0.0], [0, 0.16, 0], () => (flat ? s.box(0.26, 0.17, 0.06) : s.superq(0.14, 0.095, 0.034, 0.25, 0.4, ...(q === 2 ? [12, 4] : [24, 6]))));
            s.color(K.dark).look({}).at([0.12, 0, 0.0915], [Math.PI / 2, 0, 0], () => s.lathe([[0.1, 0], [0, 0.002]], [0, 6, 18, 32][q]));
            s.color(K.dark).at([-0.21, 0, 0.1], [0, 0, 0], () => s.box(0.045, 0.22, 0.035));
            if (q < 2) return;
            s.color('#fff3d6').look({}).at([0.12, 0, 0.09], [Math.PI / 2, 0, 0], () => s.lathe([[0.135, 0], [0.135, 0.004], [0.112, 0.004]], q === 2 ? 18 : 32));
            for (let g = 0; g < 6; g++) s.color('#fffbe8').look({}).tube([[-0.21, (g - 2.5) * 0.023, 0.122], [0.98, (g - 2.5) * 0.0135, 0.082]], 0.0032, q === 2 ? 3 : 4);
            if (q < 3) return;
            for (let f = 0; f < 10; f++) s.color('#ffe9b0').at([0.36 + f * 0.058 * (1 + f * 0.012), 0, 0.07], [0, 0, 0], () => s.box(0.008, 0.094, 0.008));
            for (const [g, e] of [[0, 1], [1, 1], [2, 1], [0, -1], [1, -1], [2, -1]]) s.color(K.gold).look(L(1, 0.8)).at([1.0 + g * 0.08, e * 0.125, -0.01 - g * 0.012], [0, 0, 0], () => s.superq(0.026, 0.03, 0.02, 0.8, 0.8, 8, 4));
        });
        else if (name === 'lock') { const [pts, rad] = lockPts(P, q); s.color(K.red).look(L(1, 0.6)).within(r.body, () => s.tube(pts, rad, [0, 5, 9, 14][q], { phase: 0.5, round: flat ? 0 : 0.9 })); }
        else if (name === 'arms') { s.color(K.limb).look(L(0.7, 0.75)); for (const a of [r.armR, r.armL]) { const n = q === 2 ? 6 : 12; flat ? s.tube([a.sh, a.e, a.w], [0.085, 0.068, 0.042], 5, { phase: 0.5 }) : s.tube(bend(a.sh, a.e, a.w, n), Array.from({ length: n + 1 }, (_, i) => 0.08 - 0.022 * (i / n)), q === 2 ? 8 : 12, { round: 0.9 }); } }
        else if (name === 'legs') { s.color(K.limb).look(L(0.7, 0.75)); for (const l of r.legs) { const n = q === 2 ? 5 : 10; flat ? s.tube([l.hip, l.k, V.add(l.a, [0, 0.04, 0])], [0.1, 0.085, 0.07], 5, { phase: 0.5 }) : s.tube(bend(l.hip, l.k, V.add(l.a, [0, 0.08, 0]), n), Array.from({ length: n + 1 }, (_, i) => 0.095 - 0.02 * (i / n)), q === 2 ? 8 : 12); } }
        else throw new Error('Tris: no piece called ' + name);
        return s;
    }
    // ── what a piece is before it is bought: light, or paint ───────────────────────────────
    function light(w, P, r, Q, ring = 0) {
        const at = (M) => (q) => mp(M, q), g = at(r.G);
        if (!Q.arms) for (const a of [r.armR, r.armL]) w.path([a.sh, a.e, a.w], K.limb, 3.4);
        // a hand of light: three strokes for the fingers and one for the thumb
        for (const [k, a, T] of [['handR', r.armR, -1], ['handL', r.armL, 1]]) if (!Q[k] && !a.h.grip) { const h = at(a.H), c = Array.isArray(a.h.curl) ? a.h.curl[1] : a.h.curl ?? 0.25; // from an open hand to a closed one: the knuckles bend after the fingers
            const f = Math.max(0, c - 0.35) * 1.5, y = 0.13 * Math.cos(f), z = -0.13 * Math.sin(f), e = f + c * 2, k = clamp((c - 0.5) / 0.5);
            for (const x of [-0.07, 0, 0.07]) w.path([h([0, 0, 0]), h([x, y, z]), h([x * (1.15 - 0.3 * k), y + 0.12 * Math.cos(e), z - 0.12 * Math.sin(e)])], K.limb, 2.6);
            w.path([h([0, 0.02, 0]), h([T * 0.12, 0.1 - 0.02 * k, -0.02 - 0.05 * k]), ...(k > 0 ? [h([T * (0.12 - 0.1 * k), 0.1, -0.03 - 0.09 * k])] : [])], K.limb, 2.6); }
        for (const l of r.legs) {
            if (!Q.legs) w.path([l.hip, l.k, Q.boots ? V.add(l.a, [0, 0.1, 0]) : l.a], K.limb, 3.4);
            if (!Q.boots) { const f = at(l.M); w.path([f([0, 0.16, 0]), f([0, 0.03, 0]), f([0, 0.03, 0.26])], K.limb, 3.4); }
        }
        if (!Q.guitar && P.guitar !== 'none') {
            const D = DROP(8);
            for (const z of [-0.09, 0.09]) w.path(D.map((q) => g([q[0], q[1], z])), K.line, 2.4, true);
            D.forEach((q) => w.line(g([q[0], q[1], -0.09]), g([q[0], q[1], 0.09]), K.line, 2.0));
            for (const y of [-0.047, 0.047]) w.line(g([0.4, y, 0.06]), g([0.98, y, 0.06]), K.line, 2.4);
            w.path([[0.98, -0.047], [0.97, -0.085], [1.22, -0.085], [1.22, 0.085], [0.97, 0.085], [0.98, 0.047]].map((q) => g([q[0], q[1], 0.05])), K.line, 2.4);
            w.path(Array.from({ length: 6 }, (_, i) => g([0.12 + Math.cos((i * Math.PI) / 3) * 0.1, Math.sin((i * Math.PI) / 3) * 0.1, 0.092])), K.line, 2, true);
        }
        if (Q.guitar < 2 && P.guitar !== 'none') for (let i = 0; i < 6; i++) { const k = 0.006 * Math.sin(ring * 190 + i * 2) * (1 + i * 0.1); w.path([g([-0.21, (i - 2.5) * 0.026, 0.1 + (Q.guitar ? 0.022 : 0)]), g([0.3, (i - 2.5) * 0.02 + k, 0.09 + (Q.guitar ? 0.02 : 0)]), g([0.98, (i - 2.5) * 0.0135, 0.062 + (Q.guitar ? 0.012 : 0)])], '#fff0c2', 0.9); }
    }
    // the painted eyes of a cheap head: a texture, not mesh, so they are not in the count
    function paint(s, P, r, z = B.d / 2 + 0.004) {
        const open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.018, 0.145 * open), n0 = s.n;
        s.look({}).within(r.body, () => { for (const e of [-1, 1]) s.at([e * 0.235, 0.36, z], [0, 0, -e * P.brow * 0.5], () => { const q = (x, y, w, hh, c, dz) => s.color(c).quad([x - w, y - hh, dz], [x + w, y - hh, dz], [x + w, y + hh, dz], [x - w, y + hh, dz]); q(0, 0, 0.145, h, K.white, 0); if (open > 0.22) q(P.look[0] * 0.06, P.look[1] * 0.055 * open, 0.065, Math.min(0.075, h * 0.85), K.dark, 0.003); }); });
        return s.n - n0;
    }
    const FULL = Object.fromEntries(PARTS.map((p) => [p, 3])), NONE = Object.fromEntries(PARTS.map((p) => [p, 0]));
    const level = (q) => Object.fromEntries(PARTS.map((p) => [p, q]));
    // everything at once. Returns her triangles as drawn: what the counter shows
    function draw(out, lines, P, Q = NONE, { chrome = 1, ring = 0, only = null } = {}) {
        const r = rig(P); let n = 0;
        for (const p of PARTS) { if (p === 'guitar' && P.guitar === 'none') continue; if (only && !only(p)) continue; const a = out.n; part(p, P, Q[p], { chrome, r }, out); n += out.n - a; }
        if (!Q.eyes) paint(out, P, r, B.d / 2 * (Q.body ? 1.12 : 1) + 0.004 + (Q.body ? 0.012 : 0));
        light(lines, P, r, Q, ring);
        return n;
    }
    let N = null; const counts = () => N ?? (N = Object.fromEntries(PARTS.map((p) => [p, [0, 1, 2, 3].map((q) => part(p, stand(), q).n)])));
    const size = (Q) => PARTS.reduce((a, p) => a + counts()[p][Q[p]], 0);
    // a wrist's frame from where it is, where the fingers point and where the palm looks:
    // Tris.palm([x, y, z], [0, 0, 1], [0, 1, 0]) is a hand held out, palm up, under a load
    const palmAt = (p, fingers, palmDir) => { const y = V.norm(fingers), z0 = V.mul(palmDir, -1), z = V.norm(V.sub(z0, V.mul(y, V.dot(z0, y)))); return basis(V.cross(y, z), y, z, p); };
    // the same hand for the rest of the cast (cast/folk.js): side 1 left, −1 right
    const hand = (s, side, q, h) => freeHand(s, side, q, h);
    return { hand, palm: palmAt, bend, K, B, PARTS, FULL, NONE, level, stand, rest, play, walk, blend, rig, part, light, paint, draw, counts, size, ease, mix, clamp };
})();
