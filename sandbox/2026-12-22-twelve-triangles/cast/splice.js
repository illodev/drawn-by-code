// Quoin's hands and his rope: the splice he works at on the bench, and the coil he holds as if
// it were the neck of a guitar. The rope is what it is in the rest of the film, light: three
// strands laid round each other, wires that weigh nothing. (Load after gang.js.)
//
//   const W = Splice.pose(F.beat, { stop });     bars 18–20 · → { P, rope }
//   const W = Splice.neck(F.beat, u);            bars 76–78 · → { P, rope, part }
//   Film.folk(F, 'quoin', W.P); Splice.rope(F.lines, W.rope);      that is the whole drawing
//
// Both take { p, yaw }: the point of the bench he sits on, on the ground, and where he faces;
// by default the middle of Plaza.BENCH, facing the square (+x). W.P is a pose of Folk's like any
// other: change the look, the tilt or the shoes afterwards; leave the hands and the body where
// they are or the rope will be left in the air.
//
// Splice.pose: one strand a beat goes over its neighbour and under the next: his right hand on
//   the even beats, his left on the odd ones, and the pull is on the beat. stop 0 he works
//   without looking; 0 .. 0.4 his brow comes down and the fingers slow and stop; 0.55 .. 0.85 one
//   finger, by itself, does one more; 1 dead still. For the script: Film.seg(F.bar, 19, 19.9, (x) => x)
// Splice.neck: u 0..1 over eight beats. He stands before the bench and coils, a turn a beat (to
//   0.36); the free hand has gone up the coil and stays, four fingers changing on the beat (to
//   0.64); he sees it (0.66) and nothing moves; looks one way, looks the other (0.72 .. 0.84);
//   drops the coil and sits down on both hands (0.84 .. 1). The free hand is the RIGHT one: his
//   left fist is shut round the chip from bar 60 to 82, so he is Tris in a mirror.
//   { free: 'L' } gives the hand she uses.
// Splice.tips(P, 'R') → { thumb, index, pinch } in the world: where the fingers of a hand meet.
// Splice.hold(P, 'R', point, …)  puts the pinch of a hand on a point.
const Splice = (() => {
    const { V, frame, mm, mp, md } = EarlyCG, { clamp, mix, ease } = Tris, TAU = Math.PI * 2, bump = (u) => (u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2);
    const seg = (x, a, b) => ease((x - a) / (b - a)), SEAT = 0.42, COL = ['#ffe2a0', '#fff0c8', '#ffd27a'], WIDTH = 2.6;
    const home = (o) => ({ p: [...(o.p ?? Plaza.BENCH)], yaw: o.yaw ?? Math.PI / 2 });

    // ── where the fingers are: the free hand of cast/tris.js, in the hand's own frame ──
    const SIDE = { R: -1, L: 1 };
    function fingertip(side, f, c, sp = 0.3) {
        const l = [0.95, 1.06, 1, 0.8][f], fan = side * (1.5 - f) * 0.13 * sp; let p = [side * (0.078 - f * 0.053), 0.185, 0.006], a = c * 1.35;
        for (const [len, k] of [[0.075, 1.5], [0.055, 1.1], [0.04, 0]]) { p = [p[0] + Math.sin(fan) * len * l, p[1] + Math.cos(a) * len * l, p[2] - Math.sin(a) * len * l]; a += c * k; }
        return p;
    }
    const thumbtip = (side, th) => { const o = mix(1, 0.2, th); return [side * (0.085 + 0.1 * o), 0.175, -0.045 - 0.07 * th]; };
    const PINCH = { c: 0.7, th: 1 }, pinchOf = (side) => V.lerp(fingertip(side, 0, PINCH.c), thumbtip(side, PINCH.th), 0.5);
    const G = () => Folk.SPEC.quoin.handScale;
    // the hand turned with its fingers along `fingers` and its palm to `palm`, its pinch on `at`
    function hold(P, k, at, { fingers, palm, local = pinchOf(SIDE[k]), ...o }) {
        const M = Tris.palm([0, 0, 0], fingers, palm), d = md(M, V.mul(local, G())); M[3] = at[0] - d[0]; M[7] = at[1] - d[1]; M[11] = at[2] - d[2];
        P.hands[k] = { M, curl: [PINCH.c, 0.74, 0.82, 0.9], thumb: PINCH.th, spread: 0.3, ...o }; return P;
    }
    function tips(P, k) {
        const r = Folk.rig(P), a = k === 'R' ? r.armR : r.armL, h = a.h, c = Array.isArray(h.curl) ? h.curl : [0, 1, 2, 3].map(() => h.curl ?? 0.25), i = mp(a.H, fingertip(SIDE[k], 0, c[0], h.spread)), t = mp(a.H, thumbtip(SIDE[k], h.thumb ?? 0.2));
        return { index: i, thumb: t, pinch: V.lerp(i, t, 0.5), fingers: [0, 1, 2, 3].map((f) => mp(a.H, fingertip(SIDE[k], f, c[f], h.spread))) };
    }

    // ── the rope ───────────────────────────────────────────────────────────────────────────
    const curve = (J, n = 24) => Array.from({ length: n + 1 }, (_, i) => { const x = (i / n) * (J.length - 1), k = Math.min(J.length - 2, Math.floor(x)), u = x - k, p = (q) => J[clamp(q, 0, J.length - 1)], [a, b, c, d] = [p(k - 1), p(k), p(k + 1), p(k + 2)]; return [0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u)); });
    const len = (q) => q.reduce((a, p, i) => (i ? a + V.len(V.sub(p, q[i - 1])) : 0), 0);
    // three strands laid round a path: r metres thick, one turn every `lay` metres; the thickness
    // may change along it (r: number or (metres) → r)
    function laid(pts, { r = 0.017, lay = 0.13, phase = 0, width = WIDTH } = {}) {
        const R = typeof r === 'function' ? r : () => r, L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + V.len(V.sub(pts[i], pts[i - 1])));
        const tot = L[L.length - 1], n = Math.max(6, Math.ceil(tot / 0.0095)), out = [[], [], []]; let u = null, j = 0;
        for (let i = 0; i <= n; i++) {
            const l = (i / n) * tot; while (j + 2 < L.length && L[j + 1] < l) j++; const p = V.lerp(pts[j], pts[j + 1], (l - L[j]) / (L[j + 1] - L[j] || 1)), t = V.norm(V.sub(pts[Math.min(pts.length - 1, j + 1)], pts[j]));
            u = u ?? V.cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t); u = V.norm(V.sub(u, V.mul(t, V.dot(u, t)))); const v = V.cross(t, u);
            for (let k = 0; k < 3; k++) { const a = (l / lay + k / 3) * TAU + phase; out[k].push(V.add(p, V.add(V.mul(u, Math.cos(a) * R(l)), V.mul(v, Math.sin(a) * R(l))))); }
        }
        return out.map((q, k) => ({ pts: q, col: COL[k], w: width }));
    }
    const rope = (w, list) => { for (const l of list) w.path(l.pts, l.col, l.w); return w; };
    // a coil lying down: n turns that spread a little, from the middle of the pile outwards
    const pile = (c, { n = 4, r = 0.2, from = 0, h = 0.02 } = {}) => Array.from({ length: n * 14 + 1 }, (_, i) => { const a = from + (i / 14) * TAU, k = i / (n * 14), q = r * (1 - 0.16 * Math.sin(a * 0.37 + 1) - 0.1 * k); return [c[0] + Math.cos(a) * q, c[1] + h * (1 + 2.4 * k), c[2] + Math.sin(a) * q * 0.92]; });

    // ── bars 18–20: the splice ─────────────────────────────────────────────────────────────
    // he sits forward on the bench, FWD metres from its middle: his legs are short for it
    const SEATED = () => ({ R: { p: [-0.2, 0, 0.6], yaw: -0.3, pitch: 0 }, L: { p: [0.21, 0, 0.58], yaw: 0.3, pitch: 0 } });
    const FWD = 0.17, WORK = [0, 0.92, 0.66], GRIP = 0.15; // where the ropes marry, in his frame, and how far apart the hands wait
    function pose(beat, { stop = 0, sway = 1, ...o } = {}) {
        const at = home(o), R = frame(at.p, [0, at.yaw, 0]), P = Folk.stand('quoin', { ...at, y: SEAT + 0.03, shift: [0, FWD] }), w = (v) => mp(R, v), W = (v) => md(R, v);
        const A = 1 - ease(stop / 0.4), n = Math.floor(beat), f = beat - n, k = n & 1 ? 'L' : 'R', s = SIDE[k], one = bump((stop - 0.55) / 0.3), nod = Math.cos(beat * TAU) * A;
        P.feet = SEATED();
        P.tilt = [0.1 + 0.012 * nod, 0.05 * Math.sin((beat / 4) * TAU) * A * sway, 0.03 * Math.sin((beat / 4) * TAU) * A * sway];
        // he looks at the tower, not at his hands; then he hears it
        const h = ease(stop / 0.3); P.look = [mix(0.55, 0, h), mix(0.35, -0.95, h)]; P.brow = mix(-0.05, -0.42, h); P.browLift = mix(0.4, -0.25, h) - 0.25 * one; P.mouth = mix(-0.1, -0.75, h); P.lid = mix(0.86, 0.9, h); P.headTilt = [0.06 * h, 0, 0];
        // the hand at work: in and over with its strand, opens, back under with the other one
        const over = seg(f, 0.02, 0.34), back = seg(f, 0.5, 0.92), go = over - back, open = bump((f - 0.26) / 0.4) * A, pull = bump((f - 0.8) / 0.4) + bump((f + 0.2) / 0.4);
        const wait = (d) => [d * GRIP, WORK[1] + 0.13, WORK[2] + 0.02], grip = {};
        for (const [q, d] of [['R', -1], ['L', 1]]) {
            const busy = q === k, m = busy ? A : 0, g = wait(d), in1 = V.add(g, [-d * 0.155 * go * m, (0.045 * bump(f / 0.5) - 0.05 * bump((f - 0.42) / 0.5) + 0.012 * pull) * m, (0.05 * bump(f / 0.52) - 0.04 * bump((f - 0.42) / 0.5)) * m]);
            in1[0] += d * 0.014 * pull * A; grip[q] = in1; const o1 = q === 'R' ? one : 0, fl = (i) => 0.11 * A * Math.sin((beat * 0.5 + i * 0.17 + (d > 0 ? 0.5 : 0)) * TAU);
            hold(P, q, w(in1), { fingers: W([-d * 0.76, 0.12 + 0.16 * go * m, 0.56]), palm: W([-d * 0.5, 0.42, -0.66]), curl: [PINCH.c - 0.4 * (busy ? open : 0) - 0.5 * o1, 0.74 - 0.22 * (busy ? open : 0) + fl(0), 0.82 + fl(1), 0.9 + fl(2)], thumb: PINCH.th - 0.45 * (busy ? open : 0), pole: [d * 1.2, -0.7, -0.2] });
        }
        // three strands, by place: his right, his left, and the one in the middle. While the fingers
        // are open they change places (hh); as he stops they settle, one a place: PLACE
        const hh = seg(f, 0.34, 0.6), C = [0, WORK[1] + 0.12, WORK[2] + 0.03], held = grip[k], idle = k === 'R' ? 'L' : 'R', flick = V.mul([0.05, 0.09, 0.05], one);
        const PLACE = [[V.add(grip.R, flick), -1, -1], [C, 0.15, 0], [grip.L, 1, 1]], ends = [
            [V.lerp(held, C, hh), mix(s, 0.15, hh), mix(s, 0, hh), 0.05 * bump(f / 0.62) * A],             // goes over
            [V.lerp(C, held, hh), mix(0.15, s, hh), mix(0, s, hh), -0.05 * bump((f - 0.25) / 0.7) * A],    // comes back under
            [grip[idle], -s, -s, 0] ];
        const lines = [0, 1, 2].map((id) => {
            const e = ends[(((id + n) % 3) + 3) % 3], q = PLACE[id], x = V.lerp(q[0], e[0], A), out = mix(q[1], e[1], A), b = V.add(WORK, [mix(q[2], e[2], A) * 0.02, -0.01, 0.012]), sw = 0.02 * Math.sin((beat + id * 0.3) * TAU) * A, up = Math.abs(out);
            return { pts: curve([b, V.add(V.lerp(b, x, 0.55), [out * 0.012, 0, e[3] + 0.012]), x, V.add(x, [out * 0.04, mix(0.03, 0.07, up), 0.035]), V.add(x, [out * 0.1 + sw, mix(0.03, 0.085, up), 0.085]), V.add(x, [out * 0.14 + sw * 2, mix(-0.03, 0.02, up), 0.12])], 28).map(w), col: COL[id], w: WIDTH };
        });
        // the two ropes that he is making into one: from the coil at his side, and down to the ground
        const y = WORK[1], z = WORK[2], coil = pile([-0.66, SEAT + 0.008, 0.0], { n: 3, r: 0.18, from: 0.9 }), join = (e, l) => 0.012 * Math.min(1, 0.3 + Math.abs(l - e) / 0.03) + 0.009 * bump((Math.abs(l - e) - 0.01) / 0.2);
        const one1 = curve([...coil.filter((_, i) => i % 2 === 0), [-0.56, SEAT + 0.03, 0.2], [-0.42, SEAT + 0.07, 0.26], [-0.27, SEAT + 0.17, 0.36], [-0.15, y - 0.26, 0.56], [-0.045, y - 0.1, z - 0.01], WORK], 150).map(w), L1 = len(one1);
        const two = curve([WORK, [0.05, y - 0.1, z - 0.01], [0.17, y - 0.28, 0.58], [0.29, SEAT + 0.12, 0.5], [0.37, SEAT - 0.1, 0.52], [0.41, 0.1, 0.55], [0.45, 0.016, 0.62], [0.57, 0.016, 0.7], [0.7, 0.016, 0.6]], 60).map(w);
        const up = [...laid(one1, { r: (l) => join(L1, l) }), ...laid(two, { r: (l) => join(0, l) })];
        return { P, rope: [...lines, ...up], at: { work: w(WORK), R: w(grip.R), L: w(grip.L) } };
    }
    // ── bars 76–78: the coil that is a neck ────────────────────────────────────────────────
    // the chords of the free hand, first finger to little: how far each one is bent
    const CHORDS = [[0.74, 0.88, 0.78, 0.44], [0.86, 0.54, 0.88, 0.78], [0.46, 0.86, 0.62, 0.88], [0.86, 0.76, 0.44, 0.74]];
    const NECKPT = (side) => [side * 0.004, 0.146, -0.06]; // where the coil runs through the hand, in its frame
    function neck(beat, u, o = {}) {
        const at = home(o), free = o.free ?? 'R', fist = free === 'R' ? 'L' : 'R', m = SIDE[free], R = frame(at.p, [0, at.yaw, 0]), P = Folk.stand('quoin', { ...at }), w = (v) => mp(R, v), W = (v) => md(R, v);
        const STAND = FWD + 0.4, coilU = 0.36, hears = 0.64, sat = seg(u, 0.86, 0.95), low = seg(u, 0.84, 0.9), let1 = seg(u, 0.845, 0.875), n = Math.floor(beat), f = beat - n;
        const see = seg(u, hears, hears + 0.03), l1 = seg(u, 0.71, 0.74) * (1 - seg(u, 0.76, 0.805)), l2 = seg(u, 0.76, 0.805) * (1 - seg(u, 0.835, 0.86)), play = seg(u, coilU - 0.02, coilU + 0.05) * (1 - see), alive = 1 - see;
        // the body: standing in front of the bench; back and down on to it at the end
        const lean = ease(((((beat % 4) + 4) % 4) - 2.6) / 0.5) * (1 - ease(((((beat % 4) + 4) % 4) - 3.55) / 0.45)) * play;
        P.shift = [0.03 * Math.sin((beat / 4) * TAU) * alive * (1 - sat), mix(STAND, FWD - 0.02, sat)]; P.y = mix(Folk.SPEC.quoin.hip - 0.03 * (0.5 - 0.5 * Math.cos(beat * TAU)) * alive, SEAT + 0.15, sat) - 0.05 * bump((u - 0.84) / 0.12); P.squash = mix(1, 0.82, seg(u, 0.93, 0.965)) + 0.03 * bump((u - 0.95) / 0.05);
        P.tilt = [mix(0.02 - 0.16 * lean, 0.16, sat) + 0.25 * bump((u - 0.84) / 0.13), m * (0.12 * play - 0.1 * see * (1 - sat)) + m * (0.55 * l1 - 0.22 * l2), m * 0.035 * play + m * 0.05 * sat];
        const kick = seg(u, 0.915, 0.96); P.feet = { R: { p: [-0.2, 0.06 * kick, STAND + 0.02 - 0.03 * kick], yaw: -0.28, pitch: -0.45 * kick }, L: { p: [0.21, 0.06 * kick, STAND - 0.03 * kick], yaw: 0.28, pitch: -0.45 * kick } };
        // the face: easy; then the eyes go down the arm to the hand
        P.look = [mix(mix(-m * 0.2, m * 0.95, see), m * 1.0, l1) - m * 1.9 * l2 * see, mix(mix(0.2, -0.45, see), 0.1, Math.max(l1, l2, sat))]; P.brow = mix(mix(0, -0.5, see), 0.4, Math.max(l1, l2) * 0.6 + sat * 0.5); P.browLift = mix(mix(0.35, -0.35, see), 0.2, sat); P.lid = mix(mix(0.75, 1, see), 0.8, sat); P.mouth = mix(mix(0.15, -0.5, see), -0.3, sat); P.blink = bump((u - 0.665) / 0.02);
        // the coil: a long hank from the fist to the free hand, leaning like a guitar on her body
        const hip = P.y - Folk.SPEC.quoin.hip, z0 = STAND + 0.36, E0 = [-m * 0.27, 0.82 + hip * 0.5 + 0.02 * lean, z0], E1 = [m * 0.41, 1.12 + hip * 0.5 + 0.05 * lean, z0 + 0.02], d = V.norm(V.sub(E1, E0)), acr = V.norm(V.cross([0, 0, 1], d)), wide = acr[1] < 0 ? V.mul(acr, -1) : acr;
        // coiling, the free hand runs down the coil and up again once a beat, and lays a turn
        const work = seg(coilU + 0.01 - u, 0, 0.03), c0 = beat - 8 * u, done = beat - c0, run = work * (0.5 - 0.5 * Math.cos(done * TAU)), hx = 1 - 0.68 * run, H = V.add(V.lerp(E0, E1, hx), [0, 0.05 * Math.sin(done * TAU) * work, 0.11 * bump(done - Math.floor(done)) * work]);
        const ch = CHORDS[((n % 4) + 4) % 4], cp = CHORDS[(((n - 1) % 4) + 4) % 4], k = clamp(f / 0.22), curls = ch.map((c, i) => mix(0.8, mix(cp[i], c, ease(k)) - 0.4 * bump(f / 0.26) * (c !== cp[i] ? 1 : 0), play + see * 1.0));
        const F1 = V.norm(V.add([0, 0.16, 1], V.mul(d, 0.06))), pal = V.add(wide, [0, 0, -0.12]);
        hold(P, free, w(H), { fingers: W(F1), palm: W(pal), local: NECKPT(m), curl: curls, thumb: 0.75, spread: 0.55, pole: [m * 0.9, -0.8, 0.05] });
        hold(P, fist, w(E0), { fingers: W([m * 0.1, 0.1, 1]), palm: W(V.add(V.mul(d, 0.25), [m * 0.9, 0.25, 0])), local: [0, 0.16, -0.07], curl: 1, thumb: 0.9, pole: [-m * 1, -0.5, -0.5] });
        // and under him: palms down on the bench, in from the sides, until the thighs have them
        if (low > 0) for (const q of [free, fist]) { const s = SIDE[q], A = P.hands[q].M, B = Tris.palm(w([s * (q === fist ? 0.41 : 0.45), SEAT + (q === fist ? 0.12 : 0.05), FWD - (q === fist ? 0.17 : 0.12)]), W([-s, 0, q === fist ? 0.35 : 0.42]), W([0, -1, 0])), e = seg(u, 0.85, 0.94), up = bump((u - 0.85) / 0.1) * 0.06; P.hands[q] = { ...P.hands[q], M: near(A, B, e, W([s * 0.12 * bump(e), up, 0])), curl: q === fist ? 1 : curls.map((c) => mix(c, 0.06, e)), thumb: q === fist ? 0.9 : mix(0.75, 0.2, e), pole: [s * 1.2, 0.1, mix(-0.3, -0.5, e)] }; }
        // the turns: each goes round both hands; the last one is still being laid
        const turns = clamp(1 + done, 1, 4), T = [], lie = pile([m * 0.62, 0.014, STAND + 0.28], { n: 4, r: 0.21, from: 0.5 }), side = 0.009;
        for (let i = 0; i < Math.ceil(turns - 1e-6); i++) {
            const g = clamp(turns - i), L = V.len(V.sub(E1, E0)), l = L / 2 + 0.115 + 0.01 * i, y0 = (i - 1.5) * side * 2, part = i === Math.ceil(turns - 1e-6) - 1 && work > 0;
            // from the top down, round the fist, and up again to the hand that brings it
            const hand = (hx - 0.5) * L + 0.02, foot = part ? mix(hand, -l, seg(g, 0.36, 0.5)) : -l, stop = part && g > 0.5 ? hand : l, loop = (t) => { const c = t < 0.44 ? [mix(l, foot, t / 0.44), -1, 0] : t < 0.5 ? [foot, 0, (t - 0.44) / 0.06] : t < 0.94 ? [mix(foot, stop, (t - 0.5) / 0.44), 1, 0] : [stop, 0, -(t - 0.94) / 0.06]; const an = Math.abs(c[2]) * Math.PI, y = c[1] || (c[2] > 0 ? -Math.cos(an) : Math.cos(an)), x = c[0] - Math.sign(c[2]) * Math.sin(an) * side * (part ? 0 : 1); return V.add(V.add(V.lerp(E0, E1, 0.5), V.mul(d, x)), V.add(V.mul(wide, y0 + side * 0.9 * y), [0, 0, 0.022 + 0.008 * y + 0.004 * i])); };
            const N = 50; T.push({ pts: Array.from({ length: N + 1 }, (_, j) => { const q = loop(part ? (j / N) * (g <= 0.5 ? 0.44 : 0.94) : j / N); return let1 > 0 ? drop(q, at01(lie, (i + j / N) / 4), u) : q; }).map(w), col: COL[i % 3], w: WIDTH - 0.3 });
        }
        // what is not coiled yet comes up from the paving to his hand; afterwards it is the end that hangs
        const from = i0(T, R), tail = curve([from, V.add(from, [m * 0.05, 0, 0.03]), [m * 0.66, 0.62, STAND + 0.38], [m * 0.68, 0.06, STAND + 0.36], [m * 0.78, 0.014, STAND + 0.22], [m * 0.98, 0.014, STAND + 0.3]], 40).map((v) => (let1 > 0 ? [v[0], mix(v[1], 0.014, Math.min(1, let1 * 1.1)), v[2]] : v)).map(w);
        const part = u < coilU ? 'coil' : u < hears ? 'play' : u < 0.7 ? 'see' : u < 0.845 ? 'look' : 'sit';
        return { P, part, rope: [...T, ...laid(tail, { r: 0.012 })], at: { neck: w(E1), low: w(E0), dir: W(d) } };
    }
    const i0 = (T, R) => { const l = T[T.length - 1].pts; return inv(R, l[l.length - 1]); };
    const at01 = (q, x) => { const k = clamp(x) * (q.length - 1), i = Math.min(q.length - 2, Math.floor(k)); return V.lerp(q[i], q[i + 1], k - i); };
    // it falls: straight down under its own (very small) weight, and lies there
    const drop = (a, b, u) => { const e = clamp((u - 0.845) / 0.075), k = e * e; return [mix(a[0], b[0], ease(e)), mix(a[1], b[1], k), mix(a[2], b[2], ease(e))]; };
    // one hand's frame into another, by its axes
    function near(A, B, e, off) {
        const c = (M, i) => [M[i], M[4 + i], M[8 + i]], y = V.norm(V.lerp(c(A, 1), c(B, 1), e)), z = V.lerp(c(A, 2), c(B, 2), e), p = V.add(V.lerp(c(A, 3), c(B, 3), e), off); return Tris.palm(p, y, V.mul(z, -1));
    }
    const inv = (M, p) => { const d = [p[0] - M[3], p[1] - M[7], p[2] - M[11]]; return [0, 1, 2].map((i) => M[i] * d[0] + M[4 + i] * d[1] + M[8 + i] * d[2]); };
    return { hold, tips, fingertip, thumbtip, laid, curve, pile, rope, pose, neck, SEAT };
})();
