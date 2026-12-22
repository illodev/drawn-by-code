// The townspeople: one puppet, many specs. Nobody here has a head: like Tris, who is a box with
// a face, each one is a single pure solid with the face set in it. Same poses, walk, hands and frames as Tris
// (cast/tris.js: Tris.rest, Tris.walk, Tris.palm, Tris.blend), plus a face that can sneer:
// brows and a mouth. Each person is made of pieces at levels 0..3, like Tris; a hand at level 0
// is a stump, worth nothing. A piece at level −1 is gone: without `back` a person is a front and
// nothing more, a shell that shows its inside (F.inside) to whoever walks round it.
// Q may also say (the score does): front 1, sold everything that looks away, limbs too, hands
// excepted: from behind there is nobody, only two hands and a shadow; flat 0..1, thickness gone, the same triangles in one plane, and then a person seen
// from behind is not there at all: a line when edge on, and a shadow; gap 1: the loose triangle
// named by the spec's `chip: [piece, index]` is missing from its place.
//
//   const P = Folk.stand('NAME', { p, yaw, … });      Tris.walk(P, metres) works on it too
//   Folk.walk(P, metres) is the same walk with this person's own arms and stance
//   Folk.grab(P, 'R', point, { fingers, palm, curl })  a hand closed or laid on a point in the world
//   Folk.draw(F.people, 'NAME', P, Q)                 → triangles; Q from Score.folk(name, t)
//   Folk.define('NAME', spec)                         see cast/people.js
// Pose, besides Tris's fields: headTilt [pitch, yaw, roll], brow (− cross .. + worried),
// browLift −1..1, mouth −1 sour .. 1 smile, open 0..1, squash, blink, look.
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
    // an arm hanging at the side, the palm to the thigh
    const hang = (name, s) => { const S = SPEC[name], [x, y] = S.shoulder, l = (S.arm[0] + S.arm[1]) * 0.93; return { p: [s * (x + 0.1), S.hip + y - l, 0.08], r: [Math.PI, s * -1.2, 0], curl: 0.35, thumb: 0.4 }; };
    // the walk of cast/tris.js with this person's stance and arms; feet never slide if P.p moves
    // by the same metres. swing 0 keeps the hands where they are (loads, poles, ropes)
    function walk(P, s, { stride = 0.56, lift = 0.13, swing = 1 } = {}) {
        const S = SPEC[P.who], x = S.stanceX ?? S.hipX + 0.05, lock = P.lockSwing, q = Math.sin((s / (stride * 2)) * 2 * Math.PI);
        Tris.walk(P, s, { stride, lift, arms: false }); P.lockSwing = lock; P.feet.R.p[0] = -x; P.feet.L.p[0] = x;
        if (swing) for (const [k, d] of [['R', -1], ['L', 1]]) { const h = hang(P.who, d), a = -0.42 * q * d * swing; P.hands[k] = { ...h, p: [h.p[0], h.p[1] + 0.06 * Math.abs(a), h.p[2] + a * 0.9], r: [Math.PI + a * 0.8, h.r[1], 0] }; }
        return P;
    }
    const grab = (P, k, at, { fingers = [0, 0, 1], palm = [0, 1, 0], curl = 0.25, thumb = 0.3, ...o } = {}) => { P.hands[k] = { M: Tris.palm(at, fingers, palm), curl, thumb, ...o }; return P; };
    function rig(P) {
        const S = SPEC[P.who], R = frame(P.p, [0, P.yaw, 0]), q = P.squash, iq = 1 / Math.sqrt(q);
        const b0 = mm(R, frame([P.shift[0], P.y, P.shift[1]], P.tilt)), body = [b0[0] * iq, b0[1] * q, b0[2] * iq, b0[3], b0[4] * iq, b0[5] * q, b0[6] * iq, b0[7], b0[8] * iq, b0[9] * q, b0[10] * iq, b0[11]];
        const n = mp(body, [0, S.face, S.on.z]), h0 = mm([b0[0], b0[1], b0[2], n[0], b0[4], b0[5], b0[6], n[1], b0[8], b0[9], b0[10], n[2]], frame([0, 0, 0], [P.headTilt[0] + S.on.tilt, P.headTilt[1], P.headTilt[2]])), hs = S.headScale, head = h0.map((v, i) => (i % 4 === 3 ? v : v * hs));
        const arm = (k, s) => {
            const h = P.hands[k], sh = mp(body, [s * S.shoulder[0], S.shoulder[1], S.shoulder[2] ?? 0]), max = (S.arm[0] + S.arm[1]) * 0.985;
            const H0 = h.M ?? mm(R, frame(h.p, h.r ?? [0, 0, 0])), w0 = [H0[3], H0[7], H0[11]], d = V.sub(w0, sh), l = V.len(d), w = l > max ? V.add(sh, V.mul(d, max / l)) : w0;
            const g = S.handScale, H = H0.map((v, i) => (i % 4 === 3 ? w[i >> 2] : v * g));
            return { sh, w: mp(H, [0, -0.02, 0]), e: elbow(sh, w, S.arm[0], S.arm[1], md(b0, h.pole ?? [s * 0.8, -0.6, -0.45])), H, h };
        };
        const leg = (k, s) => { const f = P.feet[k], M = mm(R, frame(f.p, [f.pitch ?? 0, f.yaw ?? 0, 0])), a = mp(M, [0, 0.13, -0.02]), hip = mp(body, [s * S.hipX, 0.03, 0]), l = S.hip * 0.53; return { hip, a, k: elbow(hip, a, l, l, md(R, [s * 0.22, 0, 1])), M, s }; };
        return { S, R, body, b0, head, armR: arm('R', -1), armL: arm('L', 1), legs: [leg('R', -1), leg('L', 1)] };
    }
    // which triangles of a piece look away when its owner stands still, the hands hanging: what
    // `front` leaves out. A list fixed once, so a pose never changes what anyone is worth
    const masks = new Map(), LIMBS = ['nose', 'face', 'extra', 'cheekL', 'cheekR', 'hat', 'arms', 'legs', 'shoes'];
    function mask(who, name, q) {
        const key = who + name + q; let m = masks.get(key); if (m) return m;
        const s = piece(name, stand(who), q); m = [];
        for (let i = 0; i < s.n; i++) { const c = s.corners(i); if (V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))[2] > 1e-9) m.push(i); }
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
        return out;
    }
    // towards the plane through the feet that faces where its owner faces
    function press(s, a, b, P, k) {
        const n = [Math.sin(P.yaw), 0, Math.cos(P.yaw)], d = s.d, ST = EarlyCG.ST;
        for (let v = a * 3; v < b * 3; v++) { const o = v * ST, h = ((d[o] - P.p[0]) * n[0] + (d[o + 2] - P.p[2]) * n[2]) * k * 0.985; d[o] -= n[0] * h; d[o + 2] -= n[2] * h; }
        if (k > 0.98) s.single(a, b);
        return s;
    }
    function piece(name, P, q, r = rig(P), s = EarlyCG.soup()) {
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
        } else if (name === 'handL' || name === 'handR') { if (!q) return s; const a = name === 'handL' ? r.armL : r.armR; s.color(S.skin).look(L(0.1)).within(a.H, () => Tris.hand(s, name === 'handL' ? 1 : -1, q, a.h)); }
        else if (name === 'arms') for (const a of [r.armR, r.armL]) { const n = CUT[q], w = S.arm[2]; s.color(S.sleeve).look(L(0.05)).tube(q < 2 ? [a.sh, a.e, a.w] : Tris.bend(a.sh, a.e, a.w, n), Array.from({ length: n + 1 }, (_, i) => w * (1 - 0.3 * (i / n)) * (S.cuff && i === n ? S.cuff : 1)), LIMB[q], { phase: 0.5, round: q > 1 ? 0.6 : 0 }); }
        else if (name === 'legs') for (const l of r.legs) { const n = CUT[q], w = S.leg; s.color(S.trousers).look(L(0.05)).tube(q < 2 ? [l.hip, l.k, l.a] : Tris.bend(l.hip, l.k, l.a, n), Array.from({ length: n + 1 }, (_, i) => w * (1 - 0.18 * (i / n))), LIMB[q], { phase: 0.5 }); }
        else if (name === 'shoes') for (const l of r.legs) s.color(S.shoe).look(L(0.5)).within(l.M, () => { const k = S.shoeScale ?? 1; s.at([0, 0.065 * k, 0.07 * k], [0, 0, 0], () => (q < 2 ? s.box(0.17 * k, 0.13 * k, 0.32 * k) : s.superq(0.095 * k, 0.068 * k, 0.175 * k, 0.6, 0.85, SEG[q], RING[q] >> 1))); });
        else throw new Error('Folk: no piece called ' + name);
        return s;
    }
    // the face of someone with no mesh to spare: paint, not counted
    function paint(s, P, r) {
        const S = r.S, e = S.eye, open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.12, open), z = S.on.flat + 0.012;
        s.look({}).within(r.head, () => {
            const q = (x, y, w, hh, c, dz, rz = 0) => s.color(c).at([x, y, z + dz], [0, 0, rz], () => s.quad([-w, -hh, 0], [w, -hh, 0], [w, hh, 0], [-w, hh, 0]));
            for (const d of [-1, 1]) { q(d * e.x, e.y, e.r * 0.9, e.r * 0.9 * h, e.white ?? '#fdf6e4', 0); if (open > 0.2) q(d * e.x + P.look[0] * e.r * 0.4, e.y + P.look[1] * e.r * 0.4, e.r * 0.36, e.r * 0.4 * Math.min(1, h * 1.3), e.dark ?? '#2a2036', 0.003); q(d * e.x, e.y + e.r * 1.25 + S.brow.y + P.browLift * e.r * 0.5, S.brow.w, S.brow.t * 0.7, S.brow.color, 0.004, -d * P.brow * 0.75); }
            const m = S.mouth; for (const d of [-1, 1]) q(d * m.w * 0.5, m.y - 0.1 * P.mouth * m.w, m.w * 0.52, 0.016, m.color ?? '#4a2238', 0.002, d * P.mouth * 0.5);
        });
    }
    function draw(out, name, P, Q, { only = null } = {}) { const r = rig(P); let n = 0; for (const p of PIECES) { if (only && !only(p)) continue; const a = out.n; part(p, P, Q, r, out); n += out.n - a; } if (Q.face < 1 && !(only && !only('face'))) { const a = out.n; paint(out, P, r); if (Q.front) out.single(a); if (Q.flat > 0) press(out, a, out.n, P, Q.flat * 0.98).single(a, out.n); } return n; }
    const level = (q) => Object.fromEntries(PIECES.map((p) => [p, q])), cache = {};
    const counts = (name) => cache[name] ?? (cache[name] = Object.fromEntries(PIECES.map((p) => [p, [0, 1, 2, 3].map((q) => piece(p, stand(name), q).n)])));
    const size = (name, Q) => PIECES.reduce((a, p) => a + (Q[p] < 0 || (Q.front && p === 'back') ? 0 : Q.front && LIMBS.includes(p) ? mask(name, p, Q[p]).length : counts(name)[p][Q[p]]), Q.gap && SPEC[name].chip ? -1 : 0);
    return { PIECES, SPEC, define, stand, hang, walk, grab, rig, piece, part, press, mask, paint, draw, level, counts, size };
})();
