// The townspeople: one puppet, many specs. Nobody here has a head: like Tris, who is a box with
// a face, each one is a single pure solid with the face set in it. Same poses, walk, hands and
// frames as Tris (cast/tris.js: Tris.rest, Tris.walk, Tris.palm, Tris.blend), plus a face that can sneer:
// brows and a mouth. Each person is made of pieces at levels 0..3, like Tris; a hand at level 0
// is a stump, worth nothing. A piece at level −1 is gone: without `back` a person is a front and
// nothing more, a shell that shows its inside (F.inside) to whoever walks round it.
// Q may also say (the score does): front 1, sold everything that looks away, limbs too, hands
// excepted: from behind there is nobody, only two hands and a shadow; flat 0..1, thickness gone, the
// same triangles in one plane, and then a person seen from behind is not there at all: a line when
// edge on, and a shadow; gap 1: the loose triangle named by the spec's `chip: [piece, index]` is
// missing from its place.
//
//   const P = Folk.stand('NAME', { p, yaw, … });      Tris.walk(P, metres) works on it too
//   Folk.walk(P, metres) is the same walk with this person's own arms and stance
//   Folk.grab(P, 'R', point, { fingers, palm, curl })  a hand closed or laid on a point in the world
//   Folk.draw(F.people, 'NAME', P, Q)                 → triangles; Q from Score.folk(name, t)
//   Folk.define('NAME', spec)                         see cast/people.js
// Pose, besides Tris's fields: headTilt [pitch, yaw, roll], brow (− cross .. + worried),
// browLift −1..1, mouth −1 sour .. 1 smile, open 0..1, squash, blink, look. And, all optional:
//   P.bend = { a, k, at, dir }   the whole solid (skin, face, shoulders and so the arms) bent like
//       a stalk by `a` radians: k 1 one long curve .. 0 one fold, like a ruler's, at the height
//       share `at`; dir: towards where, a yaw relative to the person (0 forwards, π/2 to their
//       left). Same triangles. { a: 1.4, k: 1, dir: -Math.PI / 2 } bows to their right
//   P.over = [pitch, yaw, roll], P.pivot   the whole person, feet and all, tipped about the point
//       P.pivot metres (0) over P.p: whoever falls, hangs from something or floats
//   P.eye = F.cam.eye   who is looking, for a person sold to a front (Q.front): then from behind
//       there is nobody, not even the crumbs a high camera would see. Hands and shadow stay
//   P.against = { cheekL: { c, ax, r } }   that piece lies against a round bar (a point of its
//       axis, the axis, its radius, in the world): what would go into the bar is laid on its skin
//   hands.R/L: also { m } a frame in the person's own root (P.p can move afterwards, unlike M);
//       press: d, a palm laid flat, nothing of the hand further than d on the side it looks to (in
//       hand units: half a palm is 0.052); reach: metres the arm may stretch to; round: radians its
//       shoulder slides round the solid towards the front (a round belly is wider than its arms are
//       long). feet.R/L: also m, M (instead of p) and roll
//   Folk.point(P, [x, y, z])     a point of their body (metres, y from the hips) in the world
//   Folk.spine(P, y)             a frame standing on their axis at that height, bend included:
//                                whatever is worn, or slides along them, goes there
//   Folk.radius(name, y)         radius of the solid at that height (z: × SPEC[name].deep)
//   Folk.beside(name, y)         how far out (x) a wrist at that height clears their body
//   Folk.onToe(pitch, shoeScale) height of a foot that stands on its toe (pitch > 0) or its heel
const Folk = (() => {
    const { V, frame, mm, mp, md, elbow } = EarlyCG, { clamp, mix } = Tris;
    const PIECES = ['body', 'back', 'nose', 'face', 'extra', 'cheekL', 'cheekR', 'hat', 'handL', 'handR', 'arms', 'legs', 'shoes'];
    const WIDE = [1.3, 1.06, 1.01, 1]; // few sides cut corners: a poor body is no thinner
    const SEG = [4, 8, 14, 28], RING = [2, 4, 8, 14], LIMB = [3, 5, 8, 12], CUT = [2, 2, 6, 12];
    const SPEC = {};
    // spec, metres: { hip: height of the hips, body: [[r, y], …] turned profile from the hips up
    //   (or solid: (s, q, H) => any other solid), deep: z scale of the body, bodyColors: one per
    //   profile segment, face: y of the middle of the face; it is laid on the skin of the solid by
    //   itself, tilted and curved like it (with `solid` give skin: [z, radius of curvature]),
    //   nose: (s, q, H) => round that point, z outwards,
    //   eye: { x, y, r, white, dark }, brow: { y, w, t, color }, mouth: { y, w, t, color },
    //   extra: (s, q, H) => what they wear or are proud of, in the body's frame; cheekL, cheekR,
    //   hat: the same, for what can be sold separately (Bap),
    //   shoulder: [x, y, z], arm: [upper, fore, radius],
    //   leg: radius, hipX, stanceX, skin, sleeve, trousers, shoe, handScale, gloss }
    const define = (name, spec) => { SPEC[name] = { deep: 0.85, arm: [0.42, 0.44, 0.075], leg: 0.09, hipX: 0.16, handScale: 1, gloss: 0.15, headScale: 1, ...spec };
        const S = SPEC[name], y = S.face; let r = S.skin3?.[1] ?? 0.4, z = S.skin3?.[0] ?? 0.3, a = S.skin3?.[2] ?? 0;
        if (S.body) { let i = 0; while (i + 2 < S.body.length && S.body[i + 1][1] <= y) i++; const [r0, y0] = S.body[i], [r1, y1] = S.body[i + 1]; r = mix(r0, r1, (y - y0) / (y1 - y0 || 1)); z = r * S.deep; a = Math.atan(((r1 - r0) / (y1 - y0 || 1)) * S.deep); }
        S.on = { z: z * 0.985, r, tilt: a, flat: S.flat ?? (S.body ? -z * 0.066 : 0) }; S.eye = { y: 0, ...S.eye }; S.brow = { y: 0, w: S.eye.r * 1.5, t: 0.04, ...S.brow }; S.mouth = { t: 0.02, ...S.mouth };
    };
    // how far the skin falls away at x to the side of the middle of the face
    const fall = (S, x) => S.deep * (S.on.r - Math.sqrt(Math.max(0, S.on.r ** 2 - Math.min(Math.abs(x), S.on.r * 0.9) ** 2)));
    const stand = (name, o = {}) => { const S = SPEC[name], x = S.stanceX ?? S.hipX + 0.05; return { who: name, p: [0, 0, 0], yaw: 0, y: S.hip, shift: [0, 0], tilt: [0, 0, 0], headTilt: [0, 0, 0], squash: 1, look: [0, 0], blink: 0, lid: 1, brow: 0, browLift: 0, mouth: -0.1, open: 0, lockSwing: [0, 0], hands: { R: hang(name, -1), L: hang(name, 1) }, feet: { R: { p: [-x, 0, 0], yaw: -0.25, pitch: 0 }, L: { p: [x, 0, 0.04], yaw: 0.25, pitch: 0 } }, ...o }; };
    // an arm hanging at the side, the palm to the thigh; it goes round whatever they are wide
    // with, and whoever has their shoulders near the ground bends it
    const plumb = (name, s) => { const S = SPEC[name], [x, y] = S.shoulder, l = (S.arm[0] + S.arm[1]) * 0.93; return { p: [s * (x + 0.1), S.hip + y - l, 0.08], r: [Math.PI, s * -1.2, 0], curl: 0.35, thumb: 0.4, hang: 1 }; };
    const hang = (name, s) => {
        const S = SPEC[name], h = plumb(name, s), [x, y] = S.shoulder, L = (S.arm[0] + S.arm[1]) * 0.97; let w = Math.max(h.p[1], 0.03 + 0.3 * S.handScale) - S.hip, X = x + 0.1;
        for (let i = 0; i < 4; i++) { X = Math.max(x + 0.1, beside(name, w)); const d = Math.hypot(X - x, y - w); if (d > L) w += (d - L) * 1.2; }
        return { ...h, p: [s * X, S.hip + w, 0.08] };
    };
    // how far out a wrist at height y (from the hips) has to be for a straight arm to clear the body
    const beside = (name, y) => { const S = SPEC[name], [x, y0] = S.shoulder, r = S.arm[2] * 0.95; let X = 0; if (S.body) for (let i = 7; i <= 14; i++) { const t = i / 14, h = mix(y0, y, t); if (h > 0 && h < height(S)) X = Math.max(X, x + (radius(name, h) + r - x) / t); } return X; };
    // the walk of cast/tris.js with this person's stance and arms; feet never slide if P.p moves
    // by the same metres. swing 0 keeps the hands where they are (loads, poles, ropes)
    function walk(P, s, { stride = 0.56, lift = 0.13, swing = 1 } = {}) {
        const S = SPEC[P.who], x = S.stanceX ?? S.hipX + 0.05, lock = P.lockSwing, q = Math.sin((s / (stride * 2)) * 2 * Math.PI);
        Tris.walk(P, s, { stride, lift, arms: false }); P.lockSwing = lock; P.feet.R.p[0] = -x; P.feet.L.p[0] = x;
        for (const f of [P.feet.R, P.feet.L]) f.p[1] = Math.max(f.p[1], onToe(f.pitch, S.shoeScale)); // up on the toe, not through the paving
        if (swing) for (const [k, d] of [['R', -1], ['L', 1]]) { const h = hang(P.who, d), a = -0.42 * q * d * swing; P.hands[k] = { ...h, p: [h.p[0], h.p[1] + 0.06 * Math.abs(a), h.p[2] + a * 0.9], r: [Math.PI + a * 0.8, h.r[1], 0] }; }
        return P;
    }
    // the height of a foot that stands on its toe (pitch > 0) or its heel
    const onToe = (pitch, k = 1) => k * (pitch > 0 ? 0.2 : -0.09) * Math.sin(pitch);
    const grab = (P, k, at, { fingers = [0, 0, 1], palm = [0, 1, 0], curl = 0.25, thumb = 0.3, ...o } = {}) => { P.hands[k] = { M: Tris.palm(at, fingers, palm), curl, thumb, ...o }; return P; };
    // where somebody stands: their feet's frame, looking along +z
    function root(P) { const R = frame(P.p, [0, P.yaw, 0]), h = P.pivot ?? 0; return P.over ? mm(R, mm(frame([0, h, 0], P.over), frame([0, -h, 0]))) : R; }
    const height = (S) => (S.body ? S.body[S.body.length - 1][1] : 1), radius = (who, y) => { const B = SPEC[who].body; let i = 0; while (i + 2 < B.length && B[i + 1][1] <= y) i++; const [r0, y0] = B[i], [r1, y1] = B[i + 1]; return mix(r0, r1, clamp((y - y0) / (y1 - y0 || 1))); };
    // P.bend: the axis of the solid goes straight up to y0, turns `a` radians between y0 and y1
    // and goes straight on; every section stays square to it. { p: place, n: direction, spine }
    function bender(P, S, b0) {
        const B = P.bend; if (!B || Math.abs(B.a) < 1e-5) return null;
        const H = height(S) * P.squash, a = B.a, k = clamp(B.k ?? 1), dir = B.dir ?? 0, d = [Math.sin(dir), 0, Math.cos(dir)]; let j = clamp(B.at ?? 0.4) * H;
        const hard = k < 0.02; if (hard && S.body) j = S.body.reduce((m, [, y]) => (Math.abs(y * P.squash - j) < Math.abs(m - j) ? y * P.squash : m), 1e9); // a ruler has its hinge on a ring
        const y0 = hard ? j : j * (1 - k), y1 = hard ? j : j + (H - j) * k, L = y1 - y0, miter = 1 / Math.max(0.55, Math.cos(a / 2));
        const at = (y) => { // [angle, along d, up, widening]
            if (hard && Math.abs(y - j) < 1e-4) return [a / 2, 0, j, miter];
            if (y <= y0) return [0, 0, y, 1]; const t = L > 1e-6 ? Math.min(1, (y - y0) / L) : 1, th = a * t, r = L / a, e = Math.max(0, y - y1);
            return [th, r * (1 - Math.cos(th)) + e * Math.sin(a), y0 + r * Math.sin(th) + e * Math.cos(a), 1];
        };
        const inv = (v) => [b0[0] * v[0] + b0[4] * v[1] + b0[8] * v[2], b0[1] * v[0] + b0[5] * v[1] + b0[9] * v[2], b0[2] * v[0] + b0[6] * v[1] + b0[10] * v[2]], o = [b0[3], b0[7], b0[11]];
        const turn = (v, th) => { const c = v[0] * d[0] + v[2] * d[2], C = Math.cos(th), Z = Math.sin(th), g = c * (C - 1) + v[1] * Z; return [v[0] + d[0] * g, v[1] * C - c * Z, v[2] + d[2] * g]; };
        const p = (w) => { const l = inv(V.sub(w, o)), [th, x, h, m] = at(l[1]), q = turn([l[0] + d[0] * (m - 1) * (l[0] * d[0] + l[2] * d[2]), 0, l[2] + d[2] * (m - 1) * (l[0] * d[0] + l[2] * d[2])], th); return mp(b0, [q[0] + d[0] * x, q[1] + h, q[2] + d[2] * x]); };
        const n = (w, v) => md(b0, turn(inv(v), at(inv(V.sub(w, o))[1])[0]));
        return { p, n };
    }
    const BENT = new Set(['body', 'back', 'nose', 'face', 'extra', 'cheekL', 'cheekR', 'hat']);
    // triangles a.. of a soup, bent; a flat facet gets the normal of where it has gone
    function warp(s, a, r) {
        const d = s.d, ST = EarlyCG.ST;
        for (let i = a; i < s.n; i++) {
            const o = [0, 1, 2].map((k) => (i * 3 + k) * ST), w = o.map((x) => [d[x], d[x + 1], d[x + 2]]), p = w.map(r.bend.p), f = V.norm(V.cross(V.sub(p[1], p[0]), V.sub(p[2], p[0])));
            o.forEach((x, k) => { const n = d[x + 11] % 2 > 0.5 ? r.bend.n(w[k], [d[x + 3], d[x + 4], d[x + 5]]) : f; for (let c = 0; c < 3; c++) { d[x + c] = p[k][c]; d[x + 3 + c] = n[c]; } });
        }
    }
    // a hand pressed flat: nothing of it goes further than d on the side of the palm
    function palmed(s, a, H, d) {
        const z = [H[2], H[6], H[10]], g = V.dot(z, z), D = s.d, ST = EarlyCG.ST;
        for (let v = a * 3; v < s.n * 3; v++) { const o = v * ST, k = ((D[o] - H[3]) * z[0] + (D[o + 1] - H[7]) * z[1] + (D[o + 2] - H[11]) * z[2]) / g; if (k < -d) for (let i = 0; i < 3; i++) D[o + i] -= z[i] * (k + d); }
    }
    // a soft piece against a round bar
    function lay(s, a, { c, ax, r }) {
        const d = s.d, u = V.norm(ax);
        for (let v = a * 3; v < s.n * 3; v++) { const o = v * EarlyCG.ST, w = V.sub([d[o], d[o + 1], d[o + 2]], c), k = V.dot(w, u), e = V.sub(w, V.mul(u, k)), l = V.len(e); if (l < r) { const n = V.mul(e, 1 / (l || 1)); for (let i = 0; i < 3; i++) { d[o + i] = c[i] + u[i] * k + n[i] * r; d[o + 3 + i] = -n[i]; } } }
    }
    const point = (P, at, r = rig(P)) => { const w = mp(r.body, at); return r.bend ? r.bend.p(w) : w; };
    function spine(P, y, r = rig(P)) { const w = mp(r.body, [0, y, 0]), ax = [0, 1, 2].map((k) => [r.b0[k], r.b0[4 + k], r.b0[8 + k]]); return r.bend ? EarlyCG.basis(...ax.map((v) => r.bend.n(w, v)), r.bend.p(w)) : EarlyCG.basis(...ax, w); }
    function rig(P) {
        const S = SPEC[P.who], R = root(P), q = P.squash, iq = 1 / Math.sqrt(q);
        const b0 = mm(R, frame([P.shift[0], P.y, P.shift[1]], P.tilt)), body = [b0[0] * iq, b0[1] * q, b0[2] * iq, b0[3], b0[4] * iq, b0[5] * q, b0[6] * iq, b0[7], b0[8] * iq, b0[9] * q, b0[10] * iq, b0[11]];
        const n = mp(body, [0, S.face, S.on.z]), h0 = mm([b0[0], b0[1], b0[2], n[0], b0[4], b0[5], b0[6], n[1], b0[8], b0[9], b0[10], n[2]], frame([0, 0, 0], [P.headTilt[0] + S.on.tilt, P.headTilt[1], P.headTilt[2]])), hs = S.headScale, head = h0.map((v, i) => (i % 4 === 3 ? v : v * hs)), bend = bender(P, S, b0);
        const arm = (k, s) => {
            const h = P.hands[k], az = h.round ?? 0, s0 = mp(body, [s * S.shoulder[0] * Math.cos(az), S.shoulder[1], (S.shoulder[2] ?? 0) + S.shoulder[0] * S.deep * Math.sin(az)]), sh = bend ? bend.p(s0) : s0, L = S.arm[0] + S.arm[1], max = Math.max(h.reach ?? 0, L * 0.985);
            const H0 = h.M ?? mm(R, h.m ?? frame(h.p, h.r ?? [0, 0, 0])), w0 = [H0[3], H0[7], H0[11]].map((v, i) => (bend && h.hang ? v + sh[i] - s0[i] : v)), d = V.sub(w0, sh), l = V.len(d), w = l > max ? V.add(sh, V.mul(d, max / l)) : w0;
            const g = S.handScale, H = H0.map((v, i) => (i % 4 === 3 ? w[i >> 2] : v * g)), wr = mp(H, [0, -0.02, 0]), po = md(b0, h.pole ?? [s * 0.8, -0.6, -0.45]), x = Math.max(1, V.len(V.sub(w, sh)) / L);
            return { sh, w: wr, e: elbow(sh, w, S.arm[0] * x, S.arm[1] * x, bend ? bend.n(s0, po) : po), H, h };
        };
        const leg = (k, s) => { const f = P.feet[k], M = f.M ?? mm(R, f.m ?? frame(f.p, [f.pitch ?? 0, f.yaw ?? 0, f.roll ?? 0])), a = mp(M, [0, 0.13, -0.02]), hip = mp(body, [s * S.hipX, 0.03, 0]), l = S.hip * 0.53; return { hip, a, k: elbow(hip, a, l, l, md(R, [s * 0.22, 0, 1])), M, s }; };
        return { S, R, body, b0, head, bend, armR: arm('R', -1), armL: arm('L', 1), legs: [leg('R', -1), leg('L', 1)] };
    }
    // which triangles of a piece look away when its owner stands still, the hands hanging: what
    // `front` leaves out. A list fixed once, so a pose never changes what anyone is worth
    const masks = new Map(), LIMBS = ['nose', 'face', 'extra', 'cheekL', 'cheekR', 'hat', 'arms', 'legs', 'shoes'];
    function mask(who, name, q) {
        const key = who + name + q; let m = masks.get(key); if (m) return m;
        // how many: what the ledger was closed with (the limbs in their plain rings); which: those
        // that face the front most
        const P = stand(who, { hands: { R: plumb(who, -1), L: plumb(who, 1) } }), front = (s) => Array.from({ length: s.n }, (_, i) => { const c = s.corners(i), n = V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0])); return [n[2], n[2] / (V.len(n) || 1), i]; });
        const N = front(piece(name, P, q, { ...rig(P), rest: 1 })).filter((x) => x[0] > 1e-9).length;
        m = front(piece(name, P, q)).sort((a, b) => (Math.abs(a[1] - b[1]) < 1e-7 ? a[2] - b[2] : b[1] - a[1])).slice(0, N).map((x) => x[2]).sort((a, b) => a - b);
        masks.set(key, m); return m;
    }
    // a piece as the score has it: the front only, and pressed flat
    function part(name, P, Q, r, out) {
        const q = Q[name], a = out.n;
        if (Q.front && name === 'back') return out;
        if (Q.front && q >= 0 && LIMBS.includes(name)) { const t = piece(name, P, q, r); for (const i of mask(P.who, name, q)) out.take(t, i); } else piece(name, P, q, r, out);
        if (Q.front && !name.startsWith('hand')) out.single(a);
        if (Q.gap && SPEC[P.who].chip?.[0] === name) { const [, i] = SPEC[P.who].chip, w = EarlyCG.ST * 3; out.d.copyWithin((a + i) * w, (a + i + 1) * w, out.n * w); out.n--; }
        if (Q.flat > 0) press(out, a, out.n, P, Q.flat);
        if (Q.front && P.eye && !name.startsWith('hand')) unseen(out, a, P, Q.flat > 0.98);
        return out;
    }
    // Sold to a front and seen from P.eye: as the eye goes round behind them, a triangle that still
    // shows it a corner is turned to look the other way. At the side there is half a person, a
    // rim after that, and from 140 degrees on nobody. The shadow has no back and does not change
    function unseen(s, a, P, flat) {
        const R = root(P), e = V.sub(P.eye, [R[3], R[7], R[11]]); e[1] = 0; const E = V.norm(e), c = E[0] * R[2] + E[2] * R[10]; if (c > (flat ? 0 : 0.1)) return;
        const m = flat ? 1.01 : c > -0.3 ? (0.1 - c) / 0.4 - 1 : Math.min(1.01, (-0.3 - c) / 0.45), ST = EarlyCG.ST, W = ST * 3;
        for (let i = a; i < s.n; i++) { const [p, q, r] = s.corners(i), n = V.cross(V.sub(q, p), V.sub(r, p)), l = Math.hypot(n[0], n[2]) || 1; if ((n[0] * E[0] + n[2] * E[2]) / l < m && V.dot(n, V.sub(P.eye, p)) > 0) { const o = i * W, t = s.d.slice(o, o + ST); s.d.copyWithin(o, o + ST, o + 2 * ST); s.d.set(t, o + ST); } }
    }
    // towards the plane through the feet that faces where its owner faces
    function press(s, a, b, P, k) {
        const R = root(P), n = [R[2], R[6], R[10]], d = s.d, ST = EarlyCG.ST;
        for (let v = a * 3; v < b * 3; v++) { const o = v * ST, h = ((d[o] - R[3]) * n[0] + (d[o + 1] - R[7]) * n[1] + (d[o + 2] - R[11]) * n[2]) * k * 0.985; d[o] -= n[0] * h; d[o + 1] -= n[1] * h; d[o + 2] -= n[2] * h; }
        if (k > 0.98) s.single(a, b);
        return s;
    }
    // an arm or a leg: its rings are turned with their owner, front to the front, wherever it
    // points, so that half of it can be sold and nothing on it ever jumps round
    function limb(s, r, pts, radii, sides, { turn = 0.5, ...o }) {
        if (r.rest) return s.tube(pts, radii, sides, { ...o, phase: 0.5 });
        // a poor limb has one joint and few sides: without this it pinches to a point when it folds
        if (pts.length === 3) { const c = V.dot(V.norm(V.sub(pts[1], pts[0])), V.norm(V.sub(pts[2], pts[1]))); radii = [radii[0], radii[1] * Math.min(1.45, 1 / Math.sqrt(Math.max(0.3, (1 + c) / 2))), radii[2]]; }
        const t = V.norm(V.sub(pts[1], pts[0])), u = V.norm(V.cross(Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], t)), v = V.cross(t, u), f = [0, 1, 2].map((k) => -r.R[k * 4 + 2] - 0.17 * r.R[k * 4 + 1]);
        return s.tube(pts, radii, sides, { ...o, phase: turn + (Math.atan2(V.dot(f, v), V.dot(f, u)) / (Math.PI * 2)) * sides });
    }
    function piece(name, P, q, r = rig(P), s = EarlyCG.soup()) {
        const a = s.n; build(name, P, q, r, s);
        if (r.bend && BENT.has(name)) warp(s, a, r);
        if (P.against?.[name]) lay(s, a, P.against[name]);
        return s;
    }
    function build(name, P, q, r, s) {
        const S = r.S, L = (g = S.gloss) => (q < 2 ? {} : { smooth: 1, gloss: g });
        if (q < 0) return s;
        if (name === 'body' || name === 'back') { if (name === 'back' && S.solid) return s; s.color(S.bodyColors[0]).look(L()).within(mm(r.body, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, S.deep, 0]), () => (S.solid ? S.solid(s, q, { seg: SEG[q], ring: RING[q], look: L, P }) : s.lathe(S.body.map(([a, b]) => [a * WIDE[q], b]), SEG[q], { phase: 0.5, colors: S.bodyColors, half: name === 'body' ? 1 : -1 }))); }
        else if (name === 'nose') S.nose && s.color(S.skin).look(L(0.4)).within(r.head, () => S.nose(s, q, { seg: SEG[q], ring: RING[q], look: L, P }));
        else if (name === 'cheekL' || name === 'cheekR' || name === 'hat') { if (S[name]) s.look(L()).within(r.body, () => S[name](s, q, { seg: SEG[q], ring: RING[q], look: L, P })); }
        else if (name === 'extra') { if (S.extra) s.look(L()).within(r.body, () => S.extra(s, q, { seg: SEG[q], ring: RING[q], look: L, P })); }
        else if (name === 'face') {
            if (q < 1) return s;
            const e = { ...S.eye, z: S.eye.r * 0.1 + 0.022 - fall(S, S.eye.x - S.eye.r * 0.85) }, open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.12, open), shut = open < 0.2, n = [0, 6, 12, 20][q], k = [0, 2, 4, 7][q];
            s.within(r.head, () => {
                for (const d of [-1, 1]) {
                    // the pupil slides on the ball of the eye; shut, it is folded away inside
                    s.color(e.dark ?? '#2a2036').look(L(0.6)).at(shut ? [d * e.x, e.y, e.z + e.r * 0.3] : [d * e.x + P.look[0] * e.r * 0.42, e.y + P.look[1] * e.r * 0.42 * h, e.z + e.r * 0.62], [0, 0, 0], () => s.superq(e.r * 0.42, e.r * 0.46 * Math.min(1, h * 1.3), e.r * 0.3, 1, 1, n, k, { half: 1 }));
                    s.color(e.white ?? '#fdf6e4').look(L(0.5)).at([d * e.x, e.y, e.z], [0, 0, 0], () => s.superq(e.r, e.r * h, e.r * 0.8, 1, 1, n, k + 1, { half: 1 }));
                    // the brow: a bar that says what the mouth does not
                    s.color(S.brow.color).look(L(0.1)).at([d * e.x, e.y + e.r * 1.25 + S.brow.y + P.browLift * e.r * 0.5, S.brow.t * 0.8 + 0.016 - fall(S, Math.max(0, e.x - S.brow.w * 0.6))], [0, d * 0.3, -d * P.brow * 0.75], () => { const w = S.brow.w, t = S.brow.t; q < 2 ? s.box(w * 2, t * 1.6, t * 1.4) : s.superq(w, t * 0.85, t * 0.8, 0.8, 0.9, n, k); });
                }
                // the mouth: a lip bent by `mouth`, two lips when it opens
                const m = S.mouth, c = q === 1 ? 2 : q === 2 ? 6 : 10, lip = (sg) => Array.from({ length: c + 1 }, (_, i) => { const x = (i / c) * 2 - 1; return [x * m.w * (1 - 0.18 * P.open), m.y + (x * x - 0.35) * P.mouth * m.w * 0.55 + sg * P.open * m.w * 0.5 * (1 - x * x), m.t + 0.018 - fall(S, x * m.w)]; });
                s.color(m.color ?? '#4a2238').look(L(0.3)); for (const sg of [-1, 1]) s.tube(lip(sg), m.t, [0, 3, 6, 8][q], { round: q > 1 ? 0.8 : 0 });
            });
        } else if (name === 'handL' || name === 'handR') { if (!q) return s; const a = name === 'handL' ? r.armL : r.armR; const from = s.n; s.color(S.skin).look(L(0.1)).within(a.H, () => Tris.hand(s, name === 'handL' ? 1 : -1, q, a.h)); if (a.h.press) palmed(s, from, a.H, a.h.press); }
        else if (name === 'arms') for (const a of [r.armR, r.armL]) { const n = CUT[q], w = S.arm[2]; limb(s.color(S.sleeve).look(L(0.05)), r, q < 2 ? [a.sh, a.e, a.w] : Tris.bend(a.sh, a.e, a.w, n), Array.from({ length: n + 1 }, (_, i) => w * (1 - 0.3 * (i / n)) * (S.cuff && i === n ? S.cuff : 1)), LIMB[q], { turn: q < 2 ? 0.5 : 0, round: q > 1 ? 0.6 : 0 }); }
        else if (name === 'legs') for (const l of r.legs) { const n = CUT[q], w = S.leg; limb(s.color(S.trousers).look(L(0.05)), r, q < 2 ? [l.hip, l.k, l.a] : Tris.bend(l.hip, l.k, l.a, n), Array.from({ length: n + 1 }, (_, i) => w * (1 - 0.18 * (i / n))), LIMB[q], { turn: q === 1 ? 0.5 : 0 }); }
        else if (name === 'shoes') for (const l of r.legs) s.color(S.shoe).look(L(0.5)).within(l.M, () => { const k = S.shoeScale ?? 1; s.at([0, 0.065 * k, 0.07 * k], [0, 0, 0], () => (q < 2 ? s.box(0.17 * k, 0.13 * k, 0.32 * k) : s.superq(0.095 * k, 0.068 * k, 0.175 * k, 0.6, 0.85, SEG[q], RING[q] >> 1))); });
        else throw new Error('Folk: no piece called ' + name);
        return s;
    }
    // the face of someone with no mesh to spare: paint, not counted
    function paint(s, P, r) {
        const S = r.S, e = S.eye, open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.12, open), z = S.on.flat + 0.012, a = s.n;
        s.look({}).within(r.head, () => {
            const q = (x, y, w, hh, c, dz, rz = 0) => s.color(c).at([x, y, z + dz], [0, 0, rz], () => s.quad([-w, -hh, 0], [w, -hh, 0], [w, hh, 0], [-w, hh, 0]));
            for (const d of [-1, 1]) { q(d * e.x, e.y, e.r * 0.9, e.r * 0.9 * h, e.white ?? '#fdf6e4', 0); if (open > 0.2) q(d * e.x + P.look[0] * e.r * 0.4, e.y + P.look[1] * e.r * 0.4, e.r * 0.36, e.r * 0.4 * Math.min(1, h * 1.3), e.dark ?? '#2a2036', 0.003); q(d * e.x, e.y + e.r * 1.25 + S.brow.y + P.browLift * e.r * 0.5, S.brow.w, S.brow.t * 0.7, S.brow.color, 0.004, -d * P.brow * 0.75); }
            const m = S.mouth; for (const d of [-1, 1]) q(d * m.w * 0.5, m.y - 0.1 * P.mouth * m.w, m.w * 0.52, 0.016, m.color ?? '#4a2238', 0.002, d * P.mouth * 0.5);
        });
        if (r.bend) warp(s, a, r);
    }
    function draw(out, name, P, Q, { only = null } = {}) { const r = rig(P); let n = 0; for (const p of PIECES) { if (only && !only(p)) continue; const a = out.n; part(p, P, Q, r, out); n += out.n - a; } if (Q.face < 1 && !(only && !only('face'))) { const a = out.n; paint(out, P, r); if (Q.front) out.single(a); if (Q.flat > 0) press(out, a, out.n, P, Q.flat * 0.98).single(a, out.n); } return n; }
    const level = (q) => Object.fromEntries(PIECES.map((p) => [p, q])), cache = {};
    const counts = (name) => cache[name] ?? (cache[name] = Object.fromEntries(PIECES.map((p) => [p, [0, 1, 2, 3].map((q) => piece(p, stand(name), q).n)])));
    const size = (name, Q) => PIECES.reduce((a, p) => a + (Q[p] < 0 || (Q.front && p === 'back') ? 0 : Q.front && LIMBS.includes(p) ? mask(name, p, Q[p]).length : counts(name)[p][Q[p]]), Q.gap && SPEC[name].chip ? -1 : 0);
    return { PIECES, SPEC, define, stand, hang, beside, onToe, walk, grab, root, rig, point, spine, radius, height: (who) => height(SPEC[who]), piece, part, press, mask, paint, draw, level, counts, size };
})();
