// THE CHIP: the loose triangle of Quoin's left shoulder, the hands that hold it, Quoin with the
// guitar, and the rope that sings. Terracotta on one side, NOTHING on the other: from behind it is
// not there, only its shadow. On his shoulder it has its real size (0.36 × 0.43 m); in a hand, in
// the air and in a palm it is drawn at half that (Chip.SIZE.hand), the size of a big plectrum.
// Who has it: Score.chip(t). It is one triangle: draw it once a frame, and never while 'quoin' has
// it on his shoulder untouched (his own mesh has it until Q.gap is 1).
//
// M is a frame with the chip's size in it: y to its point, z out of the painted side. P, Q are
// Folk poses, T0 a Tris pose, G the guitar's frame (Tris.rig(P).G). u is always 0 .. 1 of the
// action, beats are film beats. Unless it says «→ { P, … }», a call changes the pose it is given.
//
//   Chip.draw(F.people, M, { edge: { lines: F.lines, eye: F.cam.eye } })   edge: always give
//                                     it: the chip is drawn round in light, and never gets lost
//   Chip.guitar(F.people, G, q = 3)   her guitar alone, wherever it is (set her pose guitar 'none',
//                                     or 'world' with G if her own drawing is to include it)
//   THROWN (bars -1 to 0)
//   Chip.lift(P, u)                   → M  on his shoulder, opening like a lid (needs Q.gap 1)
//   Chip.flick(P, u)                  → { who: 'quoin' | 'air', M }  u from -0.15: he takes it at
//                                     0.25 (bar -0.75), lets go at 0.75 (bar -0.25), 1 = bar 0. The
//                                     flight assumes he stands at (-3.4, 0, 1.9), yaw -π/2 at 0.75
//       const f = Chip.flick(P, F.bar + 1); Chip.draw(F.people, f.M)
//   Chip.flight(u, { from, to, turns, high })  → M  the flight alone · Chip.arrive() its end
//   Chip.ready(T0, u)                 her hand of light goes up and waits for it
//   Chip.strike(T0, u, { hand, M, q })  → M  T0 = Tris.play(…) of this instant; from the open hand
//                                     to the strings in one movement; half a beat. hand, M: another
//                                     hand and chip to start from (after give)
//   IN HER HAND
//   Chip.strum(F.live, F.lines, T0, { q })  → M  draws it as a plectrum in the hand that strums;
//                                     q her Q.handR. At q 0 it also draws the four strokes of the
//                                     hand, because Tris.light draws none for a hand on the guitar
//   IN HIS HANDS
//   Chip.fist(P, u, { k, where, show })  → M  shut 0 .. 1 open, the chip in the palm. where: the
//                                     wrist, metres, his own frame; k 'L'
//   Chip.offer(P, { fly, t, reach, high })  → M  on two open palms; fly 0..1 it tries to leave
//       const P = Gang.bearer('quoin', { s, beat, h: 1 }), M = Chip.offer(P, { fly: 0.6, t: F.t });
//   Chip.beside(T0) → { p, yaw } where he stands to give it to her
//   Chip.give(Q, T0, u, { turns, t })  → { who: 'quoin' | 'her', M }  palms, fingers, it turns, her
//                                     palm at 0.5 (put 0.5 on the beat), three strokes shut
//   Chip.hold(P, k, M, { turn, side, grip, fingers })  any hand so that it pinches a chip at M
//   Chip.inHand(P, k, { size })       → M  the chip a holding hand has: works after hold, begin …
//   HE CARRIES THE GUITAR AND THEN PLAYS IT (bars 98 to 112)
//   Chip.present(T0, { reach, high, u })  → G  she holds it out flat on both hands
//   Chip.hoist(P, G0, u)              → { P, G }  he takes it (he faces her at 1.7 m) to his shoulder
//   Chip.load(s, { p, yaw, beat, h }) → { P, G }  walking under it; s metres walked, p moves with it
//   Chip.behind(G) → { p, yaw }  where she stands to pull it back · Chip.hook(T0, G, { u, over })
//                                     her first finger round the neck, under the headstock
//   Chip.settle(u, { p, yaw })        → { P, G }  he is sat down and it is turned into his lap.
//                                     p: his place on the bench, default Plaza.BENCH facing +x
//   Chip.helper({ p, yaw }) → { p, yaw }  where she stands for it · Chip.guide(T0, G, { u }) her hands
//   Chip.begin(u, beat, o)            → { P, G, chip: M }  the fist opens, the right hand takes the
//                                     chip, the left goes to the neck. o as in guitarist: ends on it
//   Chip.guitarist(beat, { density, p, yaw, joy, amp })  → { P, G, chip: M, string, since }
//                                     a note on beat 0 and then density notes a bar: 1, 2, 4. joy
//                                     0..1 the brow goes up. string { a, b, amp }: the one that rings
//       const g = Chip.guitarist(F.beat, { density: 2, joy: 0.5 }); Folk.draw(F.people, 'quoin', g.P, Q);
//       Chip.guitar(F.people, g.G); Chip.draw(F.people, g.chip);
//       if (g.string) Chip.string(F.lines, g.string.a, g.string.b, { amp: g.string.amp, t: F.t, width: 1.2, ghosts: 5, n: 24 });
//   Chip.giveBack(Q, T0, G0, u, { show })  → { G, chip: M }  from his lap to her arms: T0 =
//                                     Tris.play(…), face to face at 1.85 m; show 1 the guitar's face
//                                     passes on his right, −1 on his left
//   THE ROPE (bars 78 to 85)
//   Chip.ROPE { a, b } its ends · Chip.onRope(s) → a point, s 0 the fountain .. 1 Plinth
//   Chip.string(F.lines, a, b, { bellies, amp, t, touch, bend, width, ghosts, n })  bellies 0..3,
//                                     amp metres, t seconds; touch 0..1 a finger lands on the still
//                                     point: n bellies become n + 1; bend [s, by] pushed aside at s
//   Chip.ring(st, amp, life)          → amp st seconds after a pluck
//   Chip.post(s, { lean }) → { p, yaw }  where he stands · Chip.lean(P, s, { u }) his elbow on it
//   Chip.pluck(P, point, { beat, per, s })  → { M, bend, since }  a note every `per` beats, on the
//                                     beat; since: beats since the last one. Give bend to string
//   Chip.touch(T0, point, { u })      the tip of her first finger exactly there, from below
//   MOVING HANDS  Chip.toward(A, B, u) → pose  two poses of one person, the hands by the short way
//                                     round (Tris.blend jumps between world frames)
//                 Chip.prop(P, k, G, x, d, f)  a palm flat against the guitar, on its side towards d
//                 Chip.rest(P, k, G)  whatever that hand is doing, it ends on the guitar and not in it
const Chip = (() => {
    const { V, frame, mm, mp, md, basis, elbow } = EarlyCG, { clamp, mix, ease } = Tris, TAU = Math.PI * 2;
    const SIZE = { shoulder: 1, hand: 0.5 };
    // ── frames ─────────────────────────────────────────────────────────────────────────────
    const col = (M, i) => [M[i], M[4 + i], M[8 + i]], org = (M) => col(M, 3), at = (M, p) => { const o = [...M]; o[3] = p[0]; o[7] = p[1]; o[11] = p[2]; return o; };
    const scl = (M, k) => M.map((v, i) => (i % 4 === 3 ? v : v * k)), unit = (M) => basis(V.norm(col(M, 0)), V.norm(col(M, 1)), V.norm(col(M, 2)), org(M));
    const inv = (M) => { const [a, b, c, d] = [0, 1, 2, 3].map((i) => col(M, i)), bc = V.cross(b, c), k = 1 / V.dot(a, bc), r = [V.mul(bc, k), V.mul(V.cross(c, a), k), V.mul(V.cross(a, b), k)]; return r.flatMap((x) => [...x, -V.dot(x, d)]); };
    const spin = (ax, a, p = [0, 0, 0]) => { const [x, y, z] = V.norm(ax), c = Math.cos(a), s = Math.sin(a), t = 1 - c, R = [t * x * x + c, t * x * y - s * z, t * x * z + s * y, 0, t * x * y + s * z, t * y * y + c, t * y * z - s * x, 0, t * x * z - s * y, t * y * z + s * x, t * z * z + c, 0], q = md(R, p); return at(R, V.sub(p, q)); };
    // two directions make a frame: y as given, z as near as it can be
    const face = (y, z, p) => { y = V.norm(y); z = V.norm(V.sub(z, V.mul(y, V.dot(z, y)))); return basis(V.cross(y, z), y, z, p); };
    // from frame A to frame B, the short way round; sizes blend
    const quat = (M) => {
        const [a, b, c] = [M[0], M[5], M[10]], q = [1 + a + b + c, 1 + a - b - c, 1 - a + b - c, 1 - a - b + c], i = q.indexOf(Math.max(...q)), r = Math.sqrt(q[i]) / 2, k = 0.25 / r, x = M[9] - M[6], y = M[2] - M[8], z = M[4] - M[1], xy = M[1] + M[4], xz = M[2] + M[8], yz = M[6] + M[9];
        return [[r, x * k, y * k, z * k], [x * k, r, xy * k, xz * k], [y * k, xy * k, r, yz * k], [z * k, xz * k, yz * k, r]][i];
    };
    function glide(A, B, u) {
        if (u <= 0) return A; if (u >= 1) return B;
        const a = quat(unit(A)); let b = quat(unit(B)), c = a.reduce((s, v, i) => s + v * b[i], 0); if (c < 0) { b = b.map((v) => -v); c = -c; }
        const an = Math.acos(Math.min(1, c)), sn = Math.sin(an), f = sn < 1e-4 ? [1 - u, u] : [Math.sin((1 - u) * an) / sn, Math.sin(u * an) / sn], q = a.map((v, i) => v * f[0] + b[i] * f[1]), l = Math.hypot(...q), [w, x, y, z] = q.map((v) => v / l), p = V.lerp(org(A), org(B), u);
        return scl([1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), p[0], 2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), p[1], 2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y), p[2]], mix(V.len(col(A, 0)), V.len(col(B, 0)), u));
    }
    // ── the triangle ───────────────────────────────────────────────────────────────────────
    let H = null;
    function home() {
        if (H) return H;
        const [piece, i] = Folk.SPEC.quoin.chip, P = Folk.stand('quoin'), r = Folk.rig(P), s = Folk.piece(piece, P, 1, r), c = s.corners(i).map((p) => mp(inv(r.body), p));
        // the hinge is the edge on the rim; the corner opposite is the point
        const out = (p) => Math.hypot(p[0], p[2]), k = [0, 1, 2].reduce((a, j) => (out(c[j]) < out(c[a]) ? j : a), 0), [a, b, tip] = [c[(k + 1) % 3], c[(k + 2) % 3], c[k]];
        const cen = [0, 1, 2].map((j) => (a[j] + b[j] + tip[j]) / 3), n = V.norm(V.cross(V.sub(b, a), V.sub(tip, a))), L = face(V.sub(tip, V.lerp(a, b, 0.5)), n, cen), I = inv(L), o = i * EarlyCG.ST * 3 + 6;
        const own = [a, b, tip].map((p) => mp(I, p).map((v, j) => (j === 2 ? 0 : v)));
        return (H = { L, c: own, tip: own[2][1], base: own[0][1], col: [s.d[o], s.d[o + 1], s.d[o + 2]] });
    }
    const corners = () => home().c.map((p) => [...p]);
    // Once it is off his shoulder it is lit from inside and drawn round in light: terracotta on
    // terracotta, on stone or under a hand, it is the one triangle nobody may lose. From behind
    // only the drawn line is left
    function draw(out, M, { edge = null } = {}) {
        const h = home(), k = clamp((1 - V.len(col(M, 0))) / 0.3); out.color(V.lerp(h.col, EarlyCG.rgb('#ff8f52'), k)).look({ single: 1, glow: 0.45 * k }).within(M, () => out.tri(...h.c)); out.look({});
        if (edge && k > 0.02) {
            const e = V.sub(edge.eye, org(M)), l = V.len(e), front = V.dot(e, col(M, 2)) > 0, p = h.c.map((q) => mp(M, q)).map((q) => V.add(q, V.mul(V.norm(V.sub(edge.eye, q)), Math.min(0.012, 0.02 * l)))), C = V.lerp(EarlyCG.rgb('#ff8f52'), EarlyCG.rgb('#fff0c8'), front ? 1 : 0.35);
            for (let i = 0; i < 3; i++) edge.lines.line(p[i], p[(i + 1) % 3], C, (front ? 2 : 1.5) * k);
        }
        return 1;
    }
    function lift(P, u = 0) {
        const h = home(), r = Folk.rig(P), e = V.sub(h.c[1], h.c[0]);
        return mm(r.body, mm(h.L, spin(e[0] > 0 ? e : V.mul(e, -1), u * 1.2, h.c[0])));
    }
    // ── fingers ────────────────────────────────────────────────────────────────────────────
    // the joints of the first finger and the thumb of cast/tris.js, freeHand
    const T = (k) => (k === 'L' ? 1 : -1), gs = (P) => (P.who ? Folk.SPEC[P.who].handScale : 1), rigOf = (P) => (P.who ? Folk.rig(P) : Tris.rig(P)), armOf = (P, k) => rigOf(P)[k === 'L' ? 'armL' : 'armR'];
    const indexPad = (t, c) => { let p = [t * 0.078, 0.185, 0.006], a = c * 1.35, q = p; for (const [l, k] of [[0.07125, 1.5], [0.05225, 1.1], [0.038, 0]]) { q = p; p = [p[0], p[1] + Math.cos(a) * l, p[2] - Math.sin(a) * l]; a += c * k; } return V.lerp(p, q, 0.72); };
    const thumbPad = (t, th) => { const o = mix(1, 0.2, th), a = [t * (0.115 + 0.055 * o), 0.13, -0.035 - 0.05 * th], b = [t * (0.085 + 0.1 * o), 0.175, -0.045 - 0.07 * th]; return V.lerp(b, a, 0.5); };
    const TH = 1.05, pinches = {};
    function pinch(k) {
        if (pinches[k]) return pinches[k]; const t = T(k), b = thumbPad(t, TH); let lo = 0.4, hi = 0.8;
        for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (V.len(V.sub(indexPad(t, m), b)) > 0.0595) lo = m; else hi = m; }
        const a = indexPad(t, lo); return (pinches[k] = { curl: lo, c: V.lerp(a, b, 0.5), n: V.norm(V.sub(a, b)) });
    }
    // where a chip is in a hand that pinches it. turn: which way its point looks, 0 away from the
    // palm .. π/2 out by the thumb's side; side 1: its painted face on the first finger's side
    function seat(k, { turn = 0, side = -1 } = {}) { const g = pinch(k), n = g.n, d0 = V.norm(V.sub([0, 0, -1], V.mul(n, -n[2]))); let d1 = V.cross(n, d0); if (d1[0] * T(k) < 0) d1 = V.mul(d1, -1); return face(V.add(V.mul(d0, Math.cos(turn)), V.mul(d1, Math.sin(turn))), V.mul(n, side), g.c); }
    const FINGERS = { ok: [0.42, 0.3, 0.2], fine: [0.2, 0.12, 0.05], play: [0.3, 0.2, 0.12], pick: [0.8, 0.95, 1] };
    // the hand that holds the chip at M (its size included), `hold` along it: −1 the base .. 1 the point
    function hold(P, k, M, { turn = 0, side = -1, grip = 0.6, fingers = 'ok', ...o } = {}) {
        const h = home(), s = V.len(col(M, 0)), g = gs(P), y = (grip < 0 ? -grip * h.base : grip * h.tip), W = at(unit(M), mp(M, [0, y, 0])), L = seat(k, { turn, side });
        P.hands[k] = { M: mm(W, inv(at(L, V.mul(org(L), g)))), curl: [pinch(k).curl, ...FINGERS[fingers]], thumb: TH, spread: fingers === 'ok' || fingers === 'play' ? 0.5 : 0.1, seat: { turn, side, grip }, ...o };
        return P;
    }
    function inHand(P, k = 'R', { size = SIZE.hand, turn, side, grip } = {}) {
        const a = armOf(P, k), h = home();
        const s = { turn: 0, side: -1, grip: 0.6, ...a.h.seat, ...(turn != null && { turn }), ...(side != null && { side }), ...(grip != null && { grip }) }, y = (s.grip < 0 ? -s.grip * h.base : s.grip * h.tip) * size, W = unit(mm(a.H, seat(k, s)));
        return scl(at(W, V.sub(mp(a.H, org(seat(k, s))), V.mul(col(W, 1), y))), size);
    }
    // ── Quoin takes it off his shoulder and throws it away ─────────────────────────────────
    // a key of the hand in the body's own frame at rest, so it follows every lean and step
    const onBody = (P, r) => mm(r.b0, frame([0, -Folk.SPEC[P.who].hip, 0])), setHand = (P, k, M, curl, thumb, o = {}) => { P.hands[k] = { M, curl, thumb, spread: 0.3, ...o }; return P; };
    const TAKE = { turn: Math.PI, side: 1, grip: 0.55 }, OPEN = [0.18, 0.3, 0.24, 0.16], SHUT = () => [pinch('R').curl, ...FINGERS.ok];
    const mixA = (a, b, u) => a.map((v, i) => mix(v, b[i], u));
    function flick(P, u, { from, to } = {}) {
        P.tilt = [P.tilt[0], P.tilt[1], P.tilt[2]];
        const w = ease((u + 0.12) / 0.3) * (1 - 0.35 * ease((u - 0.8) / 0.2)), snap = ease((u - 0.66) / 0.1);
        // he does not turn round for it: only the eyes go, and the brow comes down
        P.brow = mix(P.brow, -0.75, w); P.lid = mix(P.lid, 0.55, w * 0.8); P.mouth = mix(P.mouth, -0.8, w); P.look = [mix(P.look[0], 0.9, w * (1 - snap)), mix(P.look[1], 0.75, w * (1 - snap))];
        P.tilt[1] += 0.12 * w - 0.2 * snap * (1 - ease((u - 0.85) / 0.15) * 0.5); P.tilt[2] += 0.05 * w;
        const r = Folk.rig(P), X = onBody(P, r), was = unit(r.armR.H), h0 = r.armR.h, c0 = Array.isArray(h0.curl) ? h0.curl : [0, 1, 2, 3].map(() => h0.curl ?? 0.3);
        const pole = [-0.55, 0.1, 1], lid = lift(P, ease(u / 0.16));
        hold(P, 'R', lift(P, 1), TAKE); const grab = P.hands.R.M, near = at(grab, V.add(org(grab), V.add(V.mul(col(grab, 1), -0.07), [0, 0.05, 0])));
        const K = [
            [-0.15, was, c0, h0.thumb ?? 0.3], [0.19, near, OPEN, 0.3], [0.25, grab, SHUT(), TH],
            [0.42, mm(X, Tris.palm([-0.12, 2.02, 0.42], [0.55, 0.72, 0.2], [0.55, -0.35, -0.6])), SHUT(), TH], [0.62, mm(X, Tris.palm([-0.16, 2.0, 0.46], [0.42, 0.85, 0.3], [0.6, -0.4, -0.5])), SHUT(), TH],
            [0.75, mm(X, Tris.palm([-0.04, 2.04, 0.06], [0.6, 0.42, -0.68], [0.5, -0.8, 0.05])), SHUT(), TH], [0.8, mm(X, Tris.palm([-0.02, 1.99, 0.0], [0.6, 0.1, -0.8], [0.35, -0.9, -0.1])), [0.05, 0.12, 0.14, 0.12], 0.1], [1, mm(X, Tris.palm([-0.05, 1.97, 0.04], [0.68, 0.12, -0.7], [0.3, -0.95, 0])), [0.12, 0.2, 0.22, 0.2], 0.25],
        ];
        let i = 0; while (i + 2 < K.length && u >= K[i + 1][0]) i++;
        const [a, A, ca, ta] = K[i], [b, B, cb, tb] = K[i + 1], x = clamp((u - a) / (b - a)), e = i === 4 ? x * x : ease(x);
        setHand(P, 'R', glide(A, B, e), mixA(ca, cb, e), mix(ta, tb, e), { pole, spread: 0.5 });
        if (u < 0.25) return { who: 'quoin', M: lid };
        if (u < 0.75) return { who: 'quoin', M: inHand(P, 'R', { ...TAKE, size: mix(SIZE.shoulder, SIZE.hand, ease((u - 0.25) / 0.35)) }) };
        return { who: 'air', M: flight((u - 0.75) / 0.25, { from, to }) };
    }
    // from his fingers, over his shoulder, to an arm's length from her hand: face, nothing, face,
    // nothing, face
    const AT = { p: [-3.4, 0, 1.9], yaw: -Math.PI / 2 }; let F0 = null, F1 = null;
    const release = () => F0 ?? (F0 = flick(Folk.stand('quoin', { ...AT, p: [...AT.p] }), 0.7499).M);
    function arrive() { if (F1) return F1; const a = Tris.rig(ready(Tris.stand())).armR, c = mp(a.H, [0, 0.13, -0.04]), d = V.norm(V.sub(org(release()), c)); return (F1 = scl(face([0.5, 0.75, -0.1], [-0.35, 0.2, 1], V.add(c, V.mul(V.norm([d[0], 0.25, d[2]]), 0.4))), SIZE.hand)); }
    function flight(u, { from = release(), to = arrive(), turns = 2, high = 0.32 } = {}) {
        const M = glide(from, to, clamp(u)), a = org(from), b = org(to), p = V.lerp(a, b, u); p[1] += high * 4 * u * (1 - u);
        return at(mm(spin([0.12, 1, 0.22], TAU * turns * u), at(M, [0, 0, 0])), p);
    }
    // her hand of light up and open, waiting for it (the last beat before the band)
    function ready(P, u = 1) { const M = mm(frame(P.p, [0, P.yaw, 0]), Tris.palm([-0.84, 1.72, 0.42], [-0.12, 1, 0.1], [-0.75, 0.05, 0.65])); const a = Tris.rig(P).armR; P.hands = { ...P.hands, R: { M: glide(unit(a.H), M, ease(u)), curl: mix(0.3, 0.12, u), thumb: 0.1, spread: 0.6, pole: [-1, -0.5, 0.2] } }; return P; }

    // ── a plectrum in her hand, at any level ───────────────────────────────────────────────
    // P(a, r, z) of cast/tris.js strumHand: a along the fingers, r across them towards the thumb
    const SQ = Math.SQRT1_2, S = (a, r, z) => [-0.03 + (a + r) * SQ, 0.03 + (r - a) * SQ, z], RD = [SQ, SQ, 0], AD = [SQ, -SQ, 0];
    const strumSeat = (q) => { const f = 0.95, n = V.add(V.mul(RD, Math.cos(f)), [0, 0, Math.sin(f)]), y = V.add(V.mul(AD, 0.62), V.mul(V.norm(V.sub([0, 0, -1], V.mul(n, -n[2]))), 0.78)); return face(y, n, q === 1 ? S(0.118, 0.07, -0.012) : S(0.11, 0.096, -0.008)); };
    function plectrum(P, { q = 0, size = SIZE.hand, x = -0.1, y = -0.05 } = {}) {
        const a = Tris.rig(P).armR, L = strumSeat(q), W = scl(unit(mm(a.H, L)), size);
        return at(W, V.sub(mp(a.H, org(L)), md(W, [x, y, 0])));
    }
    // the same hand as light: a thumb and three fingers, closed on the chip
    function lightHand(w, P, { col: c = Tris.K.limb, width = 2.6 } = {}) {
        const a = Tris.rig(P).armR, h = (p) => mp(a.H, p), W = a.w;
        w.path([W, h(S(-0.0, 0.142, 0.03)), h(S(0.07, 0.142, 0.012)), h(S(0.112, 0.112, -0.012))], c, width);
        for (const [r, l] of [[0.078, 0.94], [0.0, 1.05], [-0.078, 0.85]]) w.path([W, h(S(0.03, r, 0.05)), h(S(0.06 + 0.06 * l, r * 0.98, 0.0))], c, width);
    }
    // in one call: the chip (and the hand, if it is light) in the hand that strums
    function strum(out, lines, P, { q = 0, ...o } = {}) { const M = plectrum(P, { q, ...o }); if (!q) lightHand(lines, P); draw(out, M, o); return M; }
    // from an open hand to the strum: the hand closes on a chip and goes on through the strings
    // in the same movement. u 0 … 1 = Tris.play as it stands at that instant
    function strike(P, u, { hand, M, q = 0 } = {}) {
        const end = plectrum(P, { q }), S0 = Tris.rig(P), from = hand ?? ready({ ...P, hands: { ...P.hands } }).hands.R, A = from.M, B = mm(S0.armR.H, frame([-0.1, 0.1, 0.03], [0, 0, -2.356])), e = u * u * (3 - 2 * u);
        const grab = clamp(u / 0.4), H = glide(A, B, e); if (u >= 1) return end;
        P.hands = { ...P.hands, R: { ...from, M: H, curl: mix(from.curl, 0.62, ease(grab)), thumb: mix(from.thumb, 0.9, ease(grab)), pole: [-1, 0.2, 0.2] } };
        const W = unit(Tris.rig(P).armR.H), rel = mm(W, glide(scl(face([-0.2, 1, -0.5], [-0.6, 0, 0.9], [-0.03, 0.17, -0.05]), SIZE.hand), mm(inv(B), end), ease((u - 0.4) / 0.6)));
        return grab < 1 ? glide(M ?? arrive(), rel, grab * grab) : rel;
    }

    // ── in the big hands ───────────────────────────────────────────────────────────────────
    // the left fist with the chip shut in it, and the fist opening: u 0 shut .. 1 open. The palm
    // looks up. `where` (metres, his own frame at rest) is the wrist
    function fist(P, u = 0, { k = 'L', where = [0.34, 1.04, 0.46], show = 0.62 } = {}) {
        const t = T(k), r = Folk.rig(P), X = onBody(P, r), up = V.norm([-t * 0.1, Math.cos(show), Math.sin(show)]), F = [-t * 0.62, -0.3, 0.72];
        const c = [0, 1, 2, 3].map((i) => mix(1, 0.1 + 0.03 * i, ease((u - 0.07 * (3 - i)) / 0.7)));
        setHand(P, k, mm(X, Tris.palm([t * where[0], where[1], where[2]], F, up)), c, mix(1, 0.05, ease((u - 0.1) / 0.6)), { spread: 0.5 * u });
        return inPalm(P, k, mix(0.2, SIZE.hand, ease((u - 0.08) / 0.4)), mix(0.125, 0.1, ease(u / 0.4)), mix(-0.03, -0.062, ease(u / 0.2)));
    }
    // lying in an open palm
    const palmed = (P, k, size = SIZE.hand) => scl(unit(mm(armOf(P, k).H, face([T(k) * 0.12, -1, 0], [0, 0, -1], [0, 0.1, -0.062]))), size);
    const inPalm = (P, k, size, y = 0.1, z = -0.062) => { const M = palmed(P, k, size); return at(M, mp(armOf(P, k).H, [0, y, z])); };
    // carried on two open palms. fly 0..1: it tries to lift away like a leaf, t (seconds) sways it
    function offer(P, { fly = 0, t = 0, reach = 0.56, high = 0.92 } = {}) {
        const X = onBody(P, Folk.rig(P));
        for (const [k, d] of [['R', -1], ['L', 1]]) setHand(P, k, mm(X, Tris.palm([d * 0.18, high, reach], [-d * 0.2, 0.1, 0.95], [d * -0.12, 1, 0])), [0.16, 0.12, 0.12, 0.18], 0.05, { spread: 0.25, pole: [d * 0.8, -0.8, -0.2] });
        const a = mp(armOf(P, 'R').H, [0, 0.15, -0.064]), b = mp(armOf(P, 'L').H, [0, 0.15, -0.064]), c = V.lerp(a, b, 0.5), w = Math.sin(t * 2.6) * fly, y = md(X, [-1, 0, 0.3]);
        return scl(mm(at(face(y, [0, 1, 0], c), V.add(c, [0.03 * w, 0.012 + fly * (0.09 + 0.05 * Math.sin(t * 3.7 + 1)), 0])), frame([0, 0, 0], [0.5 * w, 0, 0.42 * fly * Math.sin(t * 3.1 + 0.6)])), SIZE.hand);
    }
    // a chip whose point is at `tip`, pointing along `y`, its painted side looking to `z`
    const pointed = (tip, y, z, size = SIZE.hand) => { const M = face(y, z, tip); return scl(at(M, V.sub(tip, V.mul(col(M, 1), home().tip * size))), size); };
    // one note every `per` beats: the way the point goes, as [across, away from the string] in
    // metres; drag > 0 while it pushes the string aside
    function stroke(beat, per = 1) {
        const x = (((beat % per) + per) % per), k = Math.min(1, per), to = (per - x) / k, since = x / k;
        const KEYS = [[0, [0.045, 0]], [0.16, [0.1, 0.035]], [0.34, [0.02, 0.085]], [0.55, [-0.05, 0.07]]];
        if (to < 0.26) { const u = clamp(1 - (to - 0.14) / 0.12), v = clamp(1 - to / 0.14); return to > 0.14 ? { p: [mix(-0.05, 0, ease(u)), mix(0.07, 0, ease(u))], drag: 0, since: x } : { p: [0.045 * v, 0], drag: v, since: x }; }
        let i = 0; while (i + 2 < KEYS.length && since >= KEYS[i + 1][0]) i++; const u = ease((since - KEYS[i][0]) / (KEYS[i + 1][0] - KEYS[i][0]));
        return { p: [0, 1].map((j) => mix(KEYS[i][1][j], KEYS[i + 1][1][j], u)), drag: 0, since: x };
    }

    // ── the rope that sings ────────────────────────────────────────────────────────────────
    const ROPE = { a: [-1.2, 0.78, -1.7], b: [2.6, 0.04, 2.2] }, onRope = (s, { a, b } = ROPE) => V.lerp(a, b, s);
    function string(w, a, b, { bellies = 1, amp = 0, t = 0, touch = 0, bend = null, col: c = '#ffe2a0', width = 2.2, ghosts = 9, n = 48 } = {}) {
        const d = V.norm(V.sub(b, a)), side = V.norm(V.cross(d, [0, 1, 0])), up = V.cross(side, d), N = Math.max(0, bellies) + touch, lo = Math.floor(N), fr = N - lo;
        const env = (s) => { const f = (m) => (m ? Math.abs(Math.sin(m * Math.PI * s)) : 0); return amp * mix(f(lo), f(lo + 1), fr); };
        const pt = (s, y, z) => { let p = V.lerp(a, b, s); if (bend) { const [s0, by] = bend, k = s < s0 ? s / s0 : (1 - s) / (1 - s0); p = V.add(p, V.mul(by, k)); } return V.add(p, V.add(V.mul(up, y), V.mul(side, z))); };
        if (amp < 0.002 || !N) { w.path(bend ? [pt(0, 0, 0), pt(bend[0], 0, 0), pt(1, 0, 0)] : [a, b], c, width); return; }
        // the same wave at `ghosts` instants of one swing: it lingers where it turns, so there the
        // lines crowd and shine; one more, the brightest, is where it is now
        const hot = EarlyCG.rgb('#fffbe8'), C = EarlyCG.rgb(c), dim = V.mul(EarlyCG.rgb('#e79a5b'), 1);
        const line = (ph, cl, wd) => { const cs = Math.cos(ph), sn = 0.3 * Math.sin(ph); let q = null; for (let i = 0; i <= n; i++) { const s = i / n, e = env(s), p = pt(s, e * cs, e * sn); if (q) w.line(q, p, cl, wd); q = p; } };
        for (let g = 0; g < ghosts; g++) { const ph = ((g + (t * 7.3) % 1) / ghosts) * TAU, k = Math.abs(Math.cos(ph)); line(ph, k > 0.6 ? V.lerp(C, hot, (k - 0.6) * 2) : V.lerp(dim, C, k / 0.6), mix(0.5, 1.5, k ** 3) * (width / 2.2)); }
        for (const ph of [0, Math.PI]) line(ph, hot, width * 0.8);
        line(t * 71, hot, width * 0.6);
    }
    // how wide it still swings st seconds after it was plucked
    const ring = (st, amp = 0.16, life = 1.1) => (st < 0 ? 0 : amp * Math.exp(-st / life) * Math.min(1, st / 0.03));
    // where he stands to lean on the rope at s, or to pluck it: on its far side, facing the lens
    function post(s = 0.13, { lean: l = 0, off = l ? 0.4 : 0.62, slide = l ? 0.6 : 0.1, rope = ROPE } = {}) { const p = onRope(s, rope), d = V.norm([rope.b[0] - rope.a[0], 0, rope.b[2] - rope.a[2]]), f = [-d[2], 0, d[0]]; return { p: [p[0] - f[0] * off + d[0] * slide, 0, p[2] - f[2] * off + d[2] * slide], yaw: Math.atan2(f[0], f[2]) }; }
    // his elbow on the rope at s and the forearm lying along it, as on a bar: the body bends until
    // the elbow is exactly there. u 0 as he was .. 1 leaning. Stand him with post(s, { lean: 1 })
    function lean(P, s = 0.13, { k = 'R', u = 1, rope = ROPE, sink = 0 } = {}) {
        const t = T(k), S = Folk.SPEC[P.who], ark = k === 'L' ? 'armL' : 'armR', d = V.mul(V.norm(V.sub(rope.b, rope.a)), -t), C = V.add(onRope(s, rope), [0, S.arm[2] * 1.08 - sink, 0]), was = keep(P); let lo = 0, hi = 1;
        const pose = (a) => { P.y = was.y - 0.06; P.tilt = [was.tilt[0] + a, was.tilt[1], was.tilt[2] - t * 0.3]; return V.len(V.sub(Folk.rig(P)[ark].sh, C)); };
        for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; if (pose(m) > S.arm[0]) lo = m; else hi = m; }
        pose((lo + hi) / 2); const r = Folk.rig(P), sh = r[ark].sh, wr = V.add(C, V.mul(d, S.arm[1] * 0.98)), pole = md(inv(r.b0), V.sub(C, V.lerp(sh, wr, 0.5)));
        P.hands[k] = { M: Tris.palm(wr, V.add(d, [0, -0.45, 0]), [0, -1, 0]), curl: [0.3, 0.36, 0.42, 0.48], thumb: 0.4, spread: 0.2, pole };
        if (u < 1) { const g = keep(P); P.y = mix(was.y, g.y, ease(u)); P.tilt = mixA(was.tilt, g.tilt, ease(u)); P.hands[k] = between(was, g, k, u); }
        return P;
    }
    // he plucks the rope at E with the chip: beat and per as in stroke(). Returns the chip and
    // what the point is doing to the rope, for string's `bend`
    function pluck(P, E, { beat = 0, per = 1, k = 'R', s = 0.13, size = SIZE.hand } = {}) {
        const f = [Math.sin(P.yaw), 0, Math.cos(P.yaw)], st = stroke(beat, per), by = V.add(V.mul(f, st.p[0]), [0, st.p[1] - 0.25 * st.p[0] * (st.drag ? 1 : 0), 0]), side = V.cross(f, [0, 1, 0]);
        P.tilt = [P.tilt[0] + 0.24, P.tilt[1], P.tilt[2]]; P.y -= 0.03;
        hold(P, k, pointed(V.add(E, by), V.add([0, -1, 0], V.add(V.mul(f, 0.25), V.mul(side, 0.25))), V.add(f, [0, 0.25, 0]), size), { turn: 0, side: 1, grip: -0.7, fingers: 'fine', pole: [T(k), -0.15, 0] });
        return { M: inHand(P, k, { size }), bend: st.drag ? [s, by] : null, since: st.since };
    }
    // the tip of her first finger on a point: the hand comes from below, the finger straight up
    function touch(P, at0, { k = null, u = 1, palm = [0, 0, -1] } = {}) {
        const R = Tris.rig(P), side = k ?? (mp(inv(R.R), at0)[0] > 0 ? 'L' : 'R'), t = T(side), F = [0, 1, 0], M0 = Tris.palm([0, 0, 0], F, md(R.R, palm)), tip = md(M0, [t * 0.078, 0.349, 0.006]), M = at(M0, V.sub(V.sub(at0, tip), [0, 0.003, 0]));
        const was = R[side === 'L' ? 'armL' : 'armR']; P.hands = { ...P.hands, [side]: { M: u < 1 ? glide(unit(was.H), M, ease(u)) : M, curl: [0, 1, 1, 1], thumb: 1, spread: 0, pole: [t * 0.9, -0.8, 0.1] } };
        return P;
    }

    // ── he plays ───────────────────────────────────────────────────────────────────────────
    const SEAT = 0.42, LAP = [-0.1, 0.74, 0.42], TILT = [-0.16, 0.06, 0.34]; // the bench, and the guitar in his lap, in his root's frame
    const root = (P) => frame(P.p, [0, P.yaw, 0]), lapOf = (P) => mm(root(P), frame(LAP, TILT));
    function seated(P, u = 1) {
        const S = Folk.SPEC[P.who]; P.y = mix(P.y, SEAT + 0.05, u); const f = (a, b) => a.map((v, i) => mix(v, b[i], u));
        P.feet = { R: { p: f(P.feet.R.p, [-0.24, 0, 0.4]), yaw: mix(P.feet.R.yaw ?? 0, -0.3, u), pitch: 0 }, L: { p: f(P.feet.L.p, [0.26, 0, 0.36]), yaw: mix(P.feet.L.yaw ?? 0, 0.32, u), pitch: 0 } }; return P;
    }
    // the left hand on a neck: palm under it, four fingers over the strings, thumb behind. x along
    // the neck from the guitar's centre; press: how far each finger is down, first to little
    function neck(P, G, x, { press = [1, 1, 1, 1], roll = 0.95 } = {}) {
        const g = gs(P), c = Math.cos(roll), s = Math.sin(roll), F = [0, c, s], N = [0, s, -c], o = V.sub(V.sub([x, 0, 0.036], V.mul(F, 0.2 * g)), V.mul(N, 0.094 * g));
        P.hands.L = { M: mm(unit(G), face(F, V.mul(N, -1), o)), curl: press.map((v) => mix(0.36, 0.52, v)), thumb: 1.8, spread: 0.15, pole: [0.8, -0.8, 0.1] }; return P;
    }
    // which fingers are down on each beat: the change he found on the rope
    const CHORDS = [[1, 0.2, 1, 0], [0.2, 1, 1, 0.1], [1, 1, 0.1, 1], [1, 0.1, 0.3, 1]], FRETS = [0.74, 0.74, 0.6, 0.68];
    const STR = (x, i) => [x, mix((i - 2.5) * 0.023, (i - 2.5) * 0.0135, clamp((x + 0.21) / 1.19)), mix(0.122, 0.082, clamp((x + 0.21) / 1.19))];
    // Quoin on the bench with her guitar right way up in his lap. beat 0 is the first note;
    // density notes a bar: 1, 2, 4. joy 0 the old brow .. 1 the brow that goes up at last
    function guitarist(beat, { density = 1, p = Plaza.BENCH, yaw = Math.PI / 2, joy = 0, amp = 1, size = SIZE.hand } = {}) {
        const P = seated(Folk.stand('quoin', { p: [...p], yaw })), per = 4 / density, bar = ((beat % 4) + 4) % 4, st = stroke(beat, per), n = Math.floor(beat / per + 1e-6), sway = Math.sin((beat / 4) * TAU), lb = ease((bar - 2.6) / 0.5) * (1 - ease((bar - 3.55) / 0.45)) * amp;
        P.tilt = [0.1 - 0.22 * lb, 0.04 * sway * amp, 0.05 + 0.03 * sway * amp]; P.brow = mix(-0.35, 0.55, joy); P.browLift = mix(-0.2, 1, joy); P.mouth = mix(-0.2, 0.7, joy); P.lid = mix(0.8, 1, joy); P.look = [mix(0.1, 0.35, 0.5 + 0.5 * sway), -0.75];
        const G = mm(lapOf(P), frame([0, 0, 0], [-0.06 * lb, 0, 0.03 * sway * amp])), ch = Math.floor(beat / (density > 2 ? 2 : 4)), k = ease((beat / (density > 2 ? 2 : 4) - ch) / 0.12), pick = (A, i) => A[((i % A.length) + A.length) % A.length];
        neck(P, G, mix(pick(FRETS, ch - 1), pick(FRETS, ch), k), { press: pick(CHORDS, ch).map((v, i) => mix(pick(CHORDS, ch - 1)[i], v, k)) });
        const g = [1, 3, 2, 4][((n % 4) + 4) % 4], s = STR(0.05, density > 1 ? g : 1), tip = mp(G, [s[0], s[1] + 0.012 - st.p[0], s[2] + st.p[1]]);
        plectrumHand(P, G, tip, size);
        return { P, G, chip: inHand(P, 'R', { size }), string: st.since < 1.6 ? { a: mp(G, STR(-0.2, density > 1 ? g : 1)), b: mp(G, STR(0.95, density > 1 ? g : 1)), amp: ring(st.since * 0.447, 0.022, 0.5) } : null, since: st.since };
    }
    // the picking hand: the other three fingers lie along the soundboard, a finger's width off it
    const PK = { y: [0.8, 0.1, -0.5], z: [0, 0.81, 0.59] };
    function plectrumHand(P, G, tip, size = SIZE.hand) { return hold(P, 'R', pointed(tip, md(unit(G), PK.y), md(unit(G), PK.z), size), PLUCK); }

    const guitar = (out, G, q = 3) => { const a = out.n; Tris.part('guitar', Tris.stand({ guitar: 'world', G }), q, {}, out); return out.n - a; };

    // ── what he does first: it is a load ───────────────────────────────────────────────────
    // walking bent under the guitar, flat on the shoulder, the neck out behind. s metres walked
    function load(s, { p = [0, 0, 0], yaw = 0, beat = 0, h = 0.8 } = {}) {
        const P = Gang.bearer('quoin', { p, yaw, s, beat, h }); P.brow = -0.7; P.tilt = [P.tilt[0] + 0.1, P.tilt[1], P.tilt[2] - 0.06]; P.hands.L = { ...P.hands.L, curl: 1, thumb: 1 }; return shoulder(P);
    }
    function shoulder(P) {
        const r = Folk.rig(P), top = mp(r.body, [-0.3, 1.225, 0.06]), b = unit(r.b0), G = mm(at(b, top), mm(frame([0, 0.1, 0], [0, 0, 0]), basis([0.16, 0.1, -0.98], [-0.98, 0.0, -0.16], [0, 1, 0.1], [0, 0, 0])));
        const g = face(col(G, 0), col(G, 2), org(G)), Gm = basis(col(g, 1), V.mul(col(g, 0), -1), col(g, 2), org(g)); // the neck along x, its face up
        const e = mp(Gm, [-0.1, 0.33, -0.1]); P.hands.R = { M: Tris.palm(V.add(e, V.add(V.mul(col(b, 0), -0.02), V.add(V.mul(col(b, 1), -0.13), V.mul(col(b, 2), -0.1)))), V.add(V.mul(col(b, 1), 0.75), V.mul(col(b, 2), 0.6)), col(b, 0)), curl: 0.45, thumb: 0.1, spread: 0.2, pole: [-1, -0.4, 0.3] };
        return { P: rest(P, 'R', Gm, V.mul(col(b, 0), -1)), G: Gm };
    }

    // ── from hand to hand ──────────────────────────────────────────────────────────────────
    // the free hand that lies where a grip does, so that a hand can travel in and out of a grip
    function wristOf(P, k) {
        const a = armOf(P, k); if (a.h.grip === 'strum') return mm(a.H, frame([-0.1, 0.1, 0.03], [0, 0, -2.356]));
        if (a.h.grip === 'fret') return neck({ hands: {} }, rigOf(P).G, a.h.x).hands.L.M; return unit(a.H);
    }
    const four = (h, d = 0.3) => (h.grip ? [0.5, 0.5, 0.5, 0.5] : Array.isArray(h.curl) ? h.curl : [0, 1, 2, 3].map(() => h.curl ?? d));
    // a hand on its way from where it is in A to where it is in B (two poses, or the same one)
    function between(A, B, k, u) {
        if (u <= 0) return A.hands[k]; if (u >= 1) return B.hands[k]; const a = A.hands[k], b = B.hands[k], e = ease(u), t = T(k), pa = a.pole ?? [t * 0.8, -0.65, -0.4], pb = b.pole ?? [t * 0.8, -0.65, -0.4];
        return { M: glide(wristOf(A, k), wristOf(B, k), e), curl: mixA(four(a), four(b), e), thumb: mix(a.thumb ?? 0.4, b.thumb ?? 0.4, e), spread: mix(a.spread ?? 0.3, b.spread ?? 0.3, e), pole: mixA(pa, pb, e), ...((a.seat ?? b.seat) && { seat: a.seat ?? b.seat }) };
    }
    // one pose into another, the hands by the short way round in the world. Works for Tris too
    function toward(A, B, u) { if (u <= 0) return A; if (u >= 1) return B; const P = Tris.blend(A, B, ease(u)); P.hands = { R: between(A, B, 'R', u), L: between(A, B, 'L', u) }; return P; }
    const keep = (P) => ({ ...P, tilt: [...P.tilt], shift: [...P.shift], look: [...P.look], hands: { ...P.hands }, feet: { ...P.feet } });

    // the flat of a hand against the guitar at x along it (0 the sound box, 0.75 the neck), on
    // the side that looks towards `d` (world), fingers along `f`
    // from (x, 0) towards (a, b) in the guitar's own plane, how far its rim is
    const RIM = Array.from({ length: 40 }, (_, i) => { const a = ((i + 0.5) / 40) * TAU, r = 0.37 + 0.055 * Math.cos(a * 2) - 0.03 * Math.cos(a); return [Math.cos(a) * r * 1.12 - 0.02, Math.sin(a) * r * 0.98]; });
    const rim = (x, a, b) => { for (let i = 0; i < 40; i++) { const p = RIM[i], q = RIM[(i + 1) % 40], e = [q[0] - p[0], q[1] - p[1]], w = [p[0] - x, p[1]], D = a * e[1] - b * e[0]; if (Math.abs(D) < 1e-9) continue; const t = (w[0] * e[1] - w[1] * e[0]) / D, s = (w[0] * b - w[1] * a) / D; if (t > 0 && s >= 0 && s <= 1) return t; } return 0.37; };
    // how deep a point of the guitar's own frame is inside it (negative outside): box, neck, head
    const slab = (p, c, h) => Math.min(h[0] - Math.abs(p[0] - c[0]), h[1] - Math.abs(p[1] - c[1]), h[2] - Math.abs(p[2] - c[2]));
    const EDGE = RIM.map((a, i) => { const b = RIM[(i + 1) % 40], n = V.norm([b[1] - a[1], a[0] - b[0], 0]); return [n[0], n[1], n[0] * a[0] + n[1] * a[1]]; });
    const within = (p) => { let d = 0.09 - Math.abs(p[2]); for (const e of EDGE) { if (d < -0.1) break; d = Math.min(d, e[2] - p[0] * e[0] - p[1] * e[1]); } return Math.max(d, slab(p, [0.67, 0, 0.03], [0.31, 0.0475, 0.0375]), slab(p, [1.09, 0, 0], [0.14, 0.095, 0.034])); };
    // the bones of cast/tris.js, freeHand: finger f at a curl, the thumb, and the palm
    const digit = (t, f, c, sp) => { const x = t * (0.078 - f * 0.053), l = [0.95, 1.06, 1, 0.8][f], fan = t * (1.5 - f) * 0.13 * sp, J = [[x, 0.185, 0.006]]; let p = J[0], a = c * 1.35; for (const [n, k] of [[0.075, 1.5], [0.055, 1.1], [0.04, 0]]) { const q = [p[0] + Math.sin(fan) * n * l, p[1] + Math.cos(a) * n * l, p[2] - Math.sin(a) * n * l]; J.push(V.lerp(p, q, 0.5), q); p = q; a += c * k; } return J; };
    const thumbOf = (t, th) => { const o = mix(1, 0.2, th), J = [[t * (0.1 + 0.02 * o), 0.075, -0.02 - 0.03 * th], [t * (0.115 + 0.055 * o), 0.13, -0.035 - 0.05 * th], [t * (0.085 + 0.1 * o), 0.175, -0.045 - 0.07 * th]]; return [J[0], V.lerp(J[0], J[1], 0.5), J[1], V.lerp(J[1], J[2], 0.5), J[2]]; };
    // a hand that lies ON the guitar and not in it: every finger opens until it touches, and if
    // that is not enough the hand backs off along d (world, unit; without it, the way its back
    // looks). It leaves a clear hand alone, and never moves the two fingers that hold a chip
    function rest(P, k, G, d) {
        const h = P.hands[k]; if (!h.M) return P; d ??= V.norm(col(h.M, 2)); const c0 = (f, c) => (h.seat && f < 1 ? c : Math.min(-0.08, c)), t0 = (v) => (h.seat ? v : Math.min(0, v)), t = T(k), g = gs(P), I = mm(inv(unit(G)), mm(h.M, scl(frame([0, 0, 0]), g))), e = md(inv(at(unit(G), [0, 0, 0])), d), want = four(h), sp = h.spread ?? 0.3, th = h.thumb ?? 0.2, SKIN = 0.03 * g, PALM = [-0.075, 0, 0.075].flatMap((x) => [[x, 0.05, 0], [x, 0.12, 0]]);
        const deep = (J, push, r) => J.some((j) => within(V.add(mp(I, j), V.mul(e, push))) > -r + 0.004), last = (f, a, b, n = 12) => { if (!f(b)) return b; let lo = a; for (let i = 1; i <= n; i++) { const m = mix(a, b, i / n); if (f(m)) { let hi = m; for (let j = 0; j < 12; j++) { const c = (lo + hi) / 2; if (f(c)) hi = c; else lo = c; } return lo; } lo = m; } return lo; };
        const bad = (u) => deep(PALM, u, 0.05 * g) || deep(thumbOf(t, t0(th)), u, SKIN) || want.some((c, f) => deep(digit(t, f, c0(f, c), sp), u, SKIN));
        let push = 0; if (bad(0)) { let lo = 0; while (push < 0.4 && bad((push += 0.01))) lo = push; for (let j = 0; j < 10; j++) { const c = (lo + push) / 2; if (bad(c)) lo = c; else push = c; } }
        P.hands[k] = { ...h, M: at(h.M, V.add(org(h.M), V.mul(d, push))), curl: want.map((c, f) => last((v) => deep(digit(t, f, v, sp), push, SKIN), c0(f, c), c)), thumb: last((v) => deep(thumbOf(t, v), push, SKIN), t0(th), th) }; return P;
    }
    function prop(P, k, G, x, d, f, { curl = 0.15, thumb = 0.2, off = 0, ...o } = {}) {
        const n = x > 0.4, g = gs(P), l0 = md(inv(at(unit(G), [0, 0, 0])), d), l = V.norm(n ? [0, l0[1], l0[2]] : l0), flat = Math.max(1e-6, n ? Math.abs(l[1]) : Math.hypot(l[0], l[1])), r = Math.min((n ? 0.0475 : rim(x, l[0] / flat, l[1] / flat)) / flat, (n ? 0.0375 : 0.09) / Math.max(1e-6, Math.abs(l[2])));
        d = md(unit(G), l); const c = mp(unit(G), [x + l[0] * r, l[1] * r, l[2] * r + (n ? 0.03 : 0)]), M = Tris.palm([0, 0, 0], f, V.mul(d, -1)), y = col(M, 1);
        P.hands[k] = { M: at(M, V.add(c, V.add(V.mul(y, -(0.1 + off) * g), V.mul(d, 0.056 * g)))), curl, thumb, spread: 0.3, ...o }; return rest(P, k, G, d);
    }
    // held out flat on both hands, its face up, the neck to the left. For Tris (she gives it) and
    // for Quoin. reach: metres in front, high: of the guitar's middle
    function present(P, { reach = 0.95, high = 1.12, tip = 0.12, u = 1 } = {}) {
        const was = keep(P), R = root(P), G = mm(R, mm(frame([-0.3, high, reach]), mm(frame([0, 0, 0], [-Math.PI / 2 + tip, 0, 0]), frame([0, 0, 0], [0, 0, 0.0])))), f = md(R, [0, 0, 1]), dn = [0, -1, 0];
        prop(P, 'R', G, 0.02, dn, V.add(f, md(R, [0.25, 0, 0])), { pole: [-0.8, -0.8, -0.2] }); prop(P, 'L', G, 0.72, dn, V.add(f, md(R, [-0.2, 0, 0])), { pole: [0.8, -0.8, -0.2] });
        if (u < 1) P.hands = { R: between(was, keep(P), 'R', u), L: between(was, keep(P), 'L', u) }; return G;
    }
    // Quoin takes it from wherever it is and puts it where he puts everything. u 0 G0 .. 1 the
    // shoulder. P: his pose at the end of it, as load() or Gang.bearer make it
    function hoist(P, G0, u) {
        const end = shoulder(keep(P)), A = keep(P), R = root(P), B = end.P, f = md(R, [0, 0, 1]), g0 = clamp(u / 0.3), v = ease((u - 0.3) / 0.7), G = glide(unit(G0), end.G, ease((u - 0.4) / 0.6)), a = org(G0), z = org(end.G), up = ease((u - 0.3) / 0.4), back = ease((u - 0.46) / 0.54), arc = Math.sin(Math.PI * clamp((u - 0.3) / 0.7)) ** 2, out = 0.24 * Math.sin(Math.PI * clamp((u - 0.28) / 0.36)) ** 2; // out and up first, then back over the edge
        const c = [mix(a[0], z[0], back) + f[0] * out, mix(a[1], z[1], up) + 0.26 * arc, mix(a[2], z[2], back) + f[2] * out];
        const M = at(G, c), rel = mm(inv(end.G), B.hands.R.M), Q = keep(P), sag = Math.sin(Math.PI * clamp(u / 0.62)) ** 2; Q.tilt[0] += 0.16 * sag; Q.y -= 0.05 * sag; prop(Q, 'R', G0, 0.0, [0, -1, 0], V.mul(f, 1), { curl: 0.3 });
        const h = { ...B.hands.R, M: mm(M, glide(mm(inv(unit(G0)), Q.hands.R.M), rel, v)) }; Q.hands.R = g0 < 1 ? between(A, { ...Q, hands: { ...Q.hands, R: { ...h, M: Q.hands.R.M } } }, 'R', g0) : h;
        return { P: rest(Q, 'R', M), G: M };
    }
    // her first finger hooked round the neck, just under the headstock, to pull it by; the other
    // three are shut and lifted clear of it. over 1 the hand is above the neck, −1 below it, 0
    // whichever suits that arm (choose one yourself while the guitar turns)
    function hook(P, G, { x = 0.93, k = 'R', u = 1, over = 0, roll = 0.7 } = {}) {
        const t = T(k), g = unit(G), n = col(g, 0), up = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))), c = mp(g, [x, 0, 0.03]), sh = Tris.rig(P)[k === 'L' ? 'armL' : 'armR'].sh, f = V.mul(V.cross(up, n), -t), v = over || (V.dot(f, V.sub(c, sh)) > 0 ? 1 : -1);
        const X = V.mul(V.add(V.mul(n, Math.cos(roll)), V.mul(up, v * Math.sin(roll))), -t), F = V.mul(f, v), M0 = basis(X, F, V.cross(X, F), [0, 0, 0]), M = at(M0, V.sub(c, md(M0, [t * 0.078, 0.18, -0.08])));
        const was = keep(P); P.hands = { ...P.hands, [k]: { M, curl: [0.52, 1, 1, 1], thumb: 0.95, spread: 0, pole: [t * 0.9, -0.7, -0.1] } }; if (u < 1) P.hands[k] = between(was, P, k, u); return P;
    }
    // where she stands to do it, behind whoever carries G away
    const behind = (G) => { const h = mp(unit(G), [0.93, 0, 0]), a = V.norm([G[0], 0, G[8]]), yaw = Math.atan2(-a[0], -a[2]), R = frame([0, 0, 0], [0, yaw, 0]); return { p: V.sub([h[0], 0, h[2]], md(R, [-0.3, 0, 0.72])), yaw }; };
    // Quoin sat down on the bench, the guitar in his lap, not playing yet: one palm on it, the
    // other fist still shut in front of him
    function waiting({ p = Plaza.BENCH, yaw = Math.PI / 2 } = {}) {
        const P = seated(Folk.stand('quoin', { p: [...p], yaw })); P.tilt = [0.04, 0, 0]; P.brow = -0.55; P.browLift = -0.2; P.look = [0.1, -0.6]; P.mouth = -0.4; P.lid = 0.85;
        const G = lapOf(P); fist(P, 0, { where: FIST }); const u = unit(G); P.hands.R = { M: Tris.palm(mp(u, [-0.3, 0.47, 0.03]), md(u, [0.75, -0.6, 0.25]), md(u, [-0.25, -0.75, -0.6])), curl: 0.4, thumb: 0.2, spread: 0.3, pole: [-1, 0.1, -0.2] };
        return { P: rest(P, 'R', G), G };
    }
    const FIST = [0.3, 1.17, 0.5];
    // she turns it right way up into his lap: u 0 he stands before the bench with it on his
    // shoulder .. 1 he is sitting with it in his lap. The guitar goes up, round and down
    function settle(u, { p = Plaza.BENCH, yaw = Math.PI / 2 } = {}) {
        const W = waiting({ p, yaw }), S = Folk.stand('quoin', { p: [...p], yaw, shift: [0, 0.42] }); S.feet.R.p = [-0.24, 0, 0.42]; S.feet.L.p = [0.24, 0, 0.42]; S.y -= 0.04; S.brow = -0.7; S.tilt = [0.1, 0, -0.06]; setHand(S, 'L', mm(root(S), Tris.palm([0.46, 0.7, 0.14], [-0.38, -0.12, 0.92], [-0.1, -1, -0.12])), 1, 1); // the fist on his knee
        const A = shoulder(S), R = root(S), hi = mm(R, frame([0.02, 1.98, 0.86], [-0.7, 0.1, 0.12])), a = ease(u / 0.5), b = ease((u - 0.42) / 0.58), G = glide(glide(A.G, hi, a), W.G, b), sit = ease((u - 0.3) / 0.45), P = toward(A.P, W.P, sit);
        // it leaves his hand and he looks at his empty palm; then the palm comes down on it
        const off = keep(P); setHand(off, 'R', mm(R, Tris.palm([-0.62, 1.55, 0.35], [-0.2, 1, 0.15], [0.3, 0.1, 1])), 0.15, 0.1, { pole: [-1, -0.5, 0] });
        const on = (g) => ({ ...A.P.hands.R, M: mm(g, mm(inv(A.G), A.P.hands.R.M)) }), g1 = glide(A.G, hi, ease(0.24));
        P.hands.R = u < 0.12 ? on(G) : u < 0.6 ? between({ ...P, hands: { ...P.hands, R: on(g1) } }, off, 'R', (u - 0.12) / 0.3) : between(off, { ...P, hands: { ...P.hands, R: W.P.hands.R } }, 'R', (u - 0.6) / 0.35);
        // the fist with the chip in it keeps clear: up beside him while the neck comes down
        const high = keep(P); setHand(high, 'L', mm(root(P), Tris.palm([0.74, 1.34, 0.2], [-0.05, 1, 0.12], [-0.75, -0.1, 0.65])), 1, 1, { pole: [0.9, -0.6, -0.3] });
        P.hands.L = u < 0.6 ? between(A.P, high, 'L', (u - 0.1) / 0.34) : between(high, W.P, 'L', (u - 0.7) / 0.28); P.lid = mix(P.lid, 1, Math.sin(Math.PI * clamp((u - 0.1) / 0.8))); P.browLift = mix(P.browLift, 0.4, Math.sin(Math.PI * clamp((u - 0.1) / 0.8)));
        return { P: rest(P, 'R', G), G };
    }
    // where she stands while she does it, and her two hands on it: one finger hooked under the
    // headstock, the other palm under the box. Give it the G of settle()
    const helper = ({ p = Plaza.BENCH, yaw = Math.PI / 2 } = {}) => { const R = frame(p, [0, yaw, 0]); return { p: mp(R, [0.62, 0, 1.55]), yaw: yaw + Math.PI + 0.28 }; };
    function guide(T0, G, { u = 1 } = {}) { const was = keep(T0), g = unit(G), R = root(T0); hook(T0, G, { x: 0.93, over: 1 }); const d = V.norm(V.add([0, -0.8, 0], md(R, [0.35, 0, -0.45]))); prop(T0, 'L', G, -0.06, d, V.add(md(R, [-0.7, 0, 0.55]), [0, 0.1, 0]), { curl: 0.35, pole: [0.8, -0.8, 0] }); if (u < 1) T0.hands = { R: between(was, keep(T0), 'R', u), L: between(was, keep(T0), 'L', u) }; return T0; }
    // the fist opens: there is the chip; the right hand takes it and the left goes to the neck.
    // u 0 = settle(1) .. 1 = guitarist(beat, o) at that very beat
    function begin(u, beat = 0, o = {}) {
        const W = waiting(o), B = guitarist(beat, o), P = toward(W.P, B.P, (u - 0.6) / 0.4), op = ease(u / 0.3), size = SIZE.hand;
        const up = keep(P); P.look = [mix(P.look[0], 0.3, 1 - ease((u - 0.6) / 0.3)), P.look[1]]; P.browLift = mix(P.browLift, 0.3, op * (1 - ease((u - 0.7) / 0.3)));
        const L = keep(W.P), lies = fist(L, op, { where: FIST }); const R = keep(P); hold(R, 'R', lies, PLUCK);
        const over = keep(R); over.hands.R = { ...R.hands.R, M: at(R.hands.R.M, V.add(org(R.hands.R.M), md(root(P), [-0.1, 0.05, 0.05]))), curl: [0.3, 0.3, 0.25, 0.2], thumb: 0.5 };
        P.hands.R = u < 0.42 ? between(W.P, over, 'R', (u - 0.12) / 0.3) : u < 0.52 ? between(over, R, 'R', (u - 0.42) / 0.1) : between(R, B.P, 'R', (u - 0.55) / 0.45);
        P.hands.L = between(L, B.P, 'L', (u - 0.58) / 0.38); if (P.hands.R.M && u >= 0.52) P.hands.R.seat = { turn: PLUCK.turn, side: PLUCK.side, grip: PLUCK.grip };
        return { P, G: glide(W.G, B.G, ease((u - 0.6) / 0.4)), chip: u < 0.52 ? lies : inHand(P, 'R', { size }), who: u < 0.52 ? 'L' : 'R' };
    }
    // he puts it in her arms. Q: him as guitarist() left him, G0 its G, T0: her as Tris.play() has
    // her, both where they stand (1.75 m, face to face); u 0 in his lap .. 1 on her, playing. The
    // neck goes round by the top, its face to the side `show` of his (1 his right, −1 his left)
    function giveBack(Q, T0, G0, u, { show = 1 } = {}) {
        const A = unit(G0), Z = unit(Tris.rig(T0).G), a = org(A), b = org(Z), away = V.norm([b[0] - a[0], 0, b[2] - a[2]]), side = V.mul(V.cross(away, [0, 1, 0]), show), mid = at(basis([0, 1, 0], V.cross(side, [0, 1, 0]), side, [0, 0, 0]), V.add(V.lerp(a, b, 0.5), [0, 0.02, 0]));
        const where = (w) => { const v = ease((w - 0.18) / 0.6), g = glide(glide(A, mid, v), glide(mid, Z, v), v); return at(g, V.sub(org(g), V.mul(away, 0.16 * Math.sin(Math.PI * v)))); };
        const G = where(u), Gr = where(Math.min(u, 0.4)), mine = V.norm([-away[0], -0.35, -away[2]]), hers = V.norm([away[0], -0.35, away[2]]), up = [0, 1, 0];
        const q0 = keep(Q), q1 = keep(Q), q2 = keep(Q), t1 = keep(T0), t2 = keep(T0), idle = keep(T0), X = root(Q); T0.guitar = t1.guitar = 'world'; T0.G = t1.G = G;
        const chip = { seat: { turn: PLUCK.turn, side: PLUCK.side, grip: PLUCK.grip }, curl: [pinch('R').curl, ...FINGERS.play], thumb: TH };
        prop(q1, 'L', G, 0.56, mine, V.add(up, V.mul(side, 0.4))); q1.hands.L.curl = 0.5; { const w = md(X, [-0.6, -0.45, -0.3]), m = col(Gr, 2), d = V.norm(V.sub(w, V.mul(m, V.dot(w, m)))); prop(q1, 'R', Gr, 0, d, V.add(V.mul(up, 0.6), V.mul(away, 0.8)), chip); } // his right hand on the rim: under the box is out of his reach
        for (const [k, d] of [['R', -1], ['L', 1]]) setHand(q2, k, mm(X, Tris.palm([d * (d < 0 ? 0.62 : 0.4), 0.86, d < 0 ? 0.24 : 0.36], [-d * 0.25, -0.15, 1], [-d * 0.2, -0.9, -0.1])), 0.3, 0.2, k === 'R' ? chip : {});
        // round the rim and not through it: the hands go out in front of the guitar on their way
        const n = col(unit(G), 2), round = (h, w, by) => { const e = Math.sin(Math.PI * clamp(w)) ** 2; return e > 1e-6 && h.M ? { ...h, M: at(h.M, V.add(org(h.M), V.mul(by, e))) } : h; };
        for (const k of ['R', 'L']) Q.hands[k] = u < (k === 'R' ? 0.3 : 0.2) ? (k === 'R' ? round(between(q0, q1, k, u / 0.3), u / 0.3, V.mul(n, 0.2)) : between(q0, q1, k, u / 0.2)) : between(q1, q2, k, k === 'R' ? (u - 0.4) / 0.24 : (u - 0.66) / 0.34);
        if (u < 0.4) rest(Q, 'R', G); if (u > 0.2) rest(Q, 'L', G);
        prop(t1, 'R', G, 0, V.add(md(root(T0), [-1, -0.35, 0]), V.mul(hers, 0.25)), V.add(V.mul(away, -1), V.mul(up, 0.35)), { curl: 0.3, pole: [-1, -0.4, 0.3] }); prop(t1, 'L', G, 0.64, hers, V.add(up, V.mul(side, 0.3)), { curl: 0.45, pole: [0.7, -0.3, 1] }); idle.hands = { R: Tris.rest(-1), L: Tris.rest(1) };
        T0.hands = {}; for (const k of ['R', 'L']) T0.hands[k] = u < 0.57 ? between(idle, t1, k, (u - 0.12) / 0.45) : round(between(t1, { ...t2, guitar: 'world', G }, k, (u - 0.58) / 0.42), (u - 0.58) / 0.42, V.add(V.mul(col(unit(G), 0), k === 'R' ? -0.24 : 0), V.mul(n, k === 'R' ? 0.1 : 0)));
        if (T0.hands.R.M) rest(T0, 'R', G);
        return { G, chip: inHand(Q, 'R') };
    }
    const PLUCK = { turn: 0.65, side: -1, grip: -0.6, fingers: 'play', pole: [-0.9, 0.1, -0.1] };

    // ── he puts it in her hand of light, and she shuts it ──────────────────────────────────
    // where he stands to do it, for her pose T0: at her right hand, facing across her
    const beside = (T0) => ({ p: mp(root(T0), [-1.82, 0, 0.56]), yaw: T0.yaw + Math.PI / 2 });
    const HERS = (k) => face([T(k), 0.1, 0], [0, 0, -1], [T(k) * 0.02, 0.05, -0.022]);
    // u 0 he has it on his two palms (offer) .. 0.25 he has it by its point .. 0.5 it is hers ..
    // 1 shut in three strokes, the point out by her thumb. Q, T0: both poses, both changed.
    // Between 0.25 and 0.5 it turns once in his fingers: face, a line, nothing, a line, face
    function give(Q, T0, u, { turns = 1, t = 0 } = {}) {
        const O = keep(Q), M0 = offer(O, { t }), R = root(T0), open = clamp((u - 0.12) / 0.3), shut = ease((u - 0.56) / 0.22), size = SIZE.hand;
        const T1 = keep(T0); T1.hands.R = { M: mm(R, Tris.palm([-0.9, 1.04, 0.52], [-0.24, -0.16, 0.95], [-0.1, 0.96, 0.18])), curl: 0.04, thumb: 0.1, spread: 0.4, pole: [-0.8, -0.8, -0.2] };
        T0.hands = { ...T0.hands, R: open < 1 ? between(T0, T1, 'R', open) : { ...T1.hands.R, curl: mix(0.04, 0.95, shut), thumb: mix(0.1, 0.9, shut) } };
        const hers = scl(unit(mm(Tris.rig(T1).armR.H, HERS('R'))), size), laid = at(hers, mp(Tris.rig(T1).armR.H, org(HERS('R'))));
        const G1 = { turn: Math.PI, side: -1, grip: 0.8, fingers: 'ok', pole: [-1, 0.25, -0.1] }, hang = { ...O, hands: { ...O.hands } }; setHand(hang, 'L', mm(onBody(Q, Folk.rig(Q)), Tris.palm([0.3, 0.82, 0.42], [-0.2, 0.15, 0.95], [-0.2, 1, 0])), 0.25, 0.1);
        const lift1 = at(M0, V.add(org(M0), [0, 0.0, 0])), P1 = keep(O); hold(P1, 'R', lift1, G1); const out = keep(O); out.hands.R = { ...P1.hands.R, M: at(P1.hands.R.M, V.add(org(P1.hands.R.M), md(root(Q), [-0.1, 0.1, 0]))), curl: [0.3, 0.2, 0.15, 0.1], thumb: 0.5 };
        const P2 = keep(O); hold(P2, 'R', laid, G1); const gone = keep(O); gone.hands.R = { ...P2.hands.R, M: at(P2.hands.R.M, V.add(org(P2.hands.R.M), md(root(Q), [-0.12, 0.12, -0.22]))), curl: [0.15, 0.2, 0.2, 0.2], thumb: 0.2 };
        const go = ease((u - 0.25) / 0.22), M = u < 0.25 ? M0 : u < 0.5 ? (() => { const m = glide(M0, laid, go), p = org(m); p[1] += 0.1 * Math.sin(Math.PI * go); return at(m, p); })() : laid;
        if (u < 0.13) Q.hands.R = between(O, out, 'R', u / 0.13); else if (u < 0.22) Q.hands.R = between(out, P1, 'R', (u - 0.13) / 0.09); else if (u < 0.5) hold(Q, 'R', M, G1); else Q.hands.R = between(P2, gone, 'R', (u - 0.5) / 0.3);
        Q.hands.L = between(O, hang, 'L', (u - 0.3) / 0.4);
        if (u >= 0.25 && u < 0.5) return { who: 'quoin', M: mm(M, spin([0, 1, 0], TAU * turns * ease((u - 0.27) / 0.18))) };
        if (u < 0.5) return { who: 'quoin', M };
        return { who: 'her', M: laid };
    }
    return {
        SIZE, ROPE, BENCHTOP: SEAT, corners, home, draw, guitar,
        lift, flick, flight, release, arrive, ready, strike, plectrum, lightHand, strum,
        hold, inHand, seat, pinch, pointed, fist, inPalm, offer, beside, give,
        present, hoist, load, shoulder, hook, behind, waiting, settle, helper, guide, begin, guitarist, giveBack, seated, neck, lapOf,
        string, ring, onRope, post, lean, pluck, touch, stroke,
        toward, between, prop, rest, within, glide, spin, face, unit, inv, scl, at, org, col,
    };
})();
