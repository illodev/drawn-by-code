// The townspeople: one puppet, many specs. Nobody here has a head: like Tris, who is a box with
// a face, each one is a single pure solid with the face set in it. Same poses, walk, hands and frames as Tris
// (cast/tris.js: Tris.rest, Tris.walk, Tris.palm, Tris.blend), plus a face that can sneer:
// brows and a mouth. Each person is made of pieces at levels 0..3, like Tris; a hand at level 0
// is a stump, worth nothing.
//
//   const P = Folk.stand('NAME', { p, yaw, … });      Tris.walk(P, metres) works on it too
//   Folk.draw(F.people, 'NAME', P, Q)                 → triangles; Q from Score.folk(name, t)
//   Folk.define('NAME', spec)                         see cast/people.js
// Pose, besides Tris's fields: headTilt [pitch, yaw, roll], brow (− cross .. + worried),
// browLift −1..1, mouth −1 sour .. 1 smile, open 0..1, squash, blink, look.
const Folk = (() => {
    const { V, frame, mm, mp, md, elbow } = EarlyCG, { clamp, mix } = Tris;
    const PIECES = ['body', 'nose', 'face', 'extra', 'handL', 'handR', 'arms', 'legs', 'shoes'];
    const WIDE = [1.3, 1.06, 1.01, 1]; // few sides cut corners: a poor body is no thinner
    const SEG = [4, 8, 14, 28], RING = [2, 4, 8, 14], LIMB = [3, 5, 8, 12], CUT = [2, 2, 6, 12];
    const SPEC = {};
    // spec, metres: { hip: height of the hips, body: [[r, y], …] turned profile from the hips up
    //   (or solid: (s, q, H) => any other solid), deep: z scale of the body, bodyColors: one per
    //   profile segment, face: [y, z]: the middle of the face, on the skin of the solid (eyes,
    //   nose and mouth are placed from there), nose: (s, q, H) => round that point,
    //   eye: { x, y, z, r, white, dark }, brow: { y, w, t, color }, mouth: { y, z, w, color },
    //   extra: (s, q, H, P) => what they wear or are proud of, in the body's frame,
    //   shoulder: [x, y, z], arm: [upper, fore, radius],
    //   leg: radius, hipX, stanceX, skin, sleeve, trousers, shoe, handScale, gloss }
    const define = (name, spec) => { SPEC[name] = { deep: 0.85, arm: [0.42, 0.44, 0.075], leg: 0.09, hipX: 0.16, handScale: 1, gloss: 0.15, headScale: 1, ...spec }; };
    const stand = (name, o = {}) => { const S = SPEC[name], x = S.stanceX ?? S.hipX + 0.05; return { who: name, p: [0, 0, 0], yaw: 0, y: S.hip, shift: [0, 0], tilt: [0, 0, 0], headTilt: [0, 0, 0], squash: 1, look: [0, 0], blink: 0, lid: 1, brow: 0, browLift: 0, mouth: -0.1, open: 0, lockSwing: [0, 0], hands: { R: hang(name, -1), L: hang(name, 1) }, feet: { R: { p: [-x, 0, 0], yaw: -0.25, pitch: 0 }, L: { p: [x, 0, 0.04], yaw: 0.25, pitch: 0 } }, ...o }; };
    // an arm hanging at the side, the palm to the thigh
    const hang = (name, s) => { const S = SPEC[name], [x, y] = S.shoulder, l = (S.arm[0] + S.arm[1]) * 0.93; return { p: [s * (x + 0.1), S.hip + y - l, 0.08], r: [Math.PI, s * -1.2, 0], curl: 0.35, thumb: 0.4 }; };
    function rig(P) {
        const S = SPEC[P.who], R = frame(P.p, [0, P.yaw, 0]), q = P.squash, iq = 1 / Math.sqrt(q);
        const b0 = mm(R, frame([P.shift[0], P.y, P.shift[1]], P.tilt)), body = [b0[0] * iq, b0[1] * q, b0[2] * iq, b0[3], b0[4] * iq, b0[5] * q, b0[6] * iq, b0[7], b0[8] * iq, b0[9] * q, b0[10] * iq, b0[11]];
        const n = mp(body, [0, S.face[0], S.face[1]]), h0 = mm([b0[0], b0[1], b0[2], n[0], b0[4], b0[5], b0[6], n[1], b0[8], b0[9], b0[10], n[2]], frame([0, 0, 0], P.headTilt)), hs = S.headScale, head = h0.map((v, i) => (i % 4 === 3 ? v : v * hs));
        const arm = (k, s) => {
            const h = P.hands[k], sh = mp(body, [s * S.shoulder[0], S.shoulder[1], S.shoulder[2] ?? 0]), max = (S.arm[0] + S.arm[1]) * 0.985;
            const H0 = h.M ?? mm(R, frame(h.p, h.r ?? [0, 0, 0])), w0 = [H0[3], H0[7], H0[11]], d = V.sub(w0, sh), l = V.len(d), w = l > max ? V.add(sh, V.mul(d, max / l)) : w0;
            const g = S.handScale, H = H0.map((v, i) => (i % 4 === 3 ? w[i >> 2] : v * g));
            return { sh, w: mp(H, [0, -0.02, 0]), e: elbow(sh, w, S.arm[0], S.arm[1], md(b0, h.pole ?? [s * 0.8, -0.6, -0.45])), H, h };
        };
        const leg = (k, s) => { const f = P.feet[k], M = mm(R, frame(f.p, [f.pitch ?? 0, f.yaw ?? 0, 0])), a = mp(M, [0, 0.13, -0.02]), hip = mp(body, [s * S.hipX, 0.03, 0]), l = S.hip * 0.53; return { hip, a, k: elbow(hip, a, l, l, md(R, [s * 0.22, 0, 1])), M, s }; };
        return { S, R, body, b0, head, armR: arm('R', -1), armL: arm('L', 1), legs: [leg('R', -1), leg('L', 1)] };
    }
    function piece(name, P, q, r = rig(P), s = EarlyCG.soup()) {
        const S = r.S, L = (g = S.gloss) => (q < 2 ? {} : { smooth: 1, gloss: g });
        if (name === 'body') s.color(S.bodyColors[0]).look(L()).within(mm(r.body, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, S.deep, 0]), () => (S.solid ? S.solid(s, q, { seg: SEG[q], ring: RING[q], look: L, P }) : s.lathe(S.body.map(([a, b]) => [a * WIDE[q], b]), SEG[q], { phase: 0.5, colors: S.bodyColors })));
        else if (name === 'nose') S.nose && s.color(S.skin).look(L(0.4)).within(r.head, () => S.nose(s, q, { seg: SEG[q], ring: RING[q], look: L, P }));
        else if (name === 'extra') { if (S.extra) s.look(L()).within(r.body, () => S.extra(s, q, { seg: SEG[q], ring: RING[q], look: L, P })); }
        else if (name === 'face') {
            if (!q) return s;
            const e = S.eye, open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.12, open), shut = open < 0.2, n = [0, 6, 12, 20][q], k = [0, 2, 4, 7][q];
            s.within(r.head, () => {
                for (const d of [-1, 1]) {
                    // the pupil slides on the ball of the eye; shut, it is folded away inside
                    s.color(e.dark ?? '#2a2036').look(L(0.6)).at(shut ? [d * e.x, e.y, e.z - e.r * 1.4] : [d * e.x + P.look[0] * e.r * 0.42, e.y + P.look[1] * e.r * 0.42 * h, e.z + e.r * 0.62], [0, 0, 0], () => s.superq(e.r * 0.42, e.r * 0.46 * Math.min(1, h * 1.3), e.r * 0.3, 1, 1, n, k));
                    s.color(e.white ?? '#fdf6e4').look(L(0.5)).at([d * e.x, e.y, e.z], [0, 0, 0], () => s.superq(e.r, e.r * h, e.r * 0.8, 1, 1, n, k + 1));
                    // the brow: a bar that says what the mouth does not
                    s.color(S.brow.color).look(L(0.1)).at([d * e.x, e.y + e.r * 1.25 + S.brow.y + P.browLift * e.r * 0.5, e.z + e.r * 0.62], [0, d * 0.25, -d * P.brow * 0.75], () => { const w = S.brow.w, t = S.brow.t ?? 0.035; q < 2 ? s.box(w * 2, t * 1.6, t * 1.4) : s.superq(w, t * 0.85, t * 0.8, 0.8, 0.9, n, k); });
                }
                // the mouth: a lip bent by `mouth`, two lips when it opens
                const m = S.mouth, c = q === 1 ? 2 : q === 2 ? 6 : 10, lip = (sg) => Array.from({ length: c + 1 }, (_, i) => { const x = (i / c) * 2 - 1; return [x * m.w * (1 - 0.18 * P.open), m.y + (x * x - 0.35) * P.mouth * m.w * 0.55 + sg * P.open * m.w * 0.5 * (1 - x * x), m.z - x * x * (m.round ?? 0.05)]; });
                s.color(m.color ?? '#4a2238').look(L(0.3)); for (const sg of [-1, 1]) s.tube(lip(sg), (m.t ?? 0.02), [0, 3, 6, 8][q], { round: q > 1 ? 0.8 : 0 });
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
        const S = r.S, e = S.eye, open = clamp(P.lid * (1 - P.blink)), h = Math.max(0.12, open), z = (S.flatZ ?? e.z) + 0.012;
        s.look({}).within(r.head, () => {
            const q = (x, y, w, hh, c, dz, rz = 0) => s.color(c).at([x, y, z + dz], [0, 0, rz], () => s.quad([-w, -hh, 0], [w, -hh, 0], [w, hh, 0], [-w, hh, 0]));
            for (const d of [-1, 1]) { q(d * e.x, e.y, e.r * 0.9, e.r * 0.9 * h, e.white ?? '#fdf6e4', 0); if (open > 0.2) q(d * e.x + P.look[0] * e.r * 0.4, e.y + P.look[1] * e.r * 0.4, e.r * 0.36, e.r * 0.4 * Math.min(1, h * 1.3), e.dark ?? '#2a2036', 0.003); q(d * e.x, e.y + e.r * 1.25 + S.brow.y + P.browLift * e.r * 0.5, S.brow.w, (S.brow.t ?? 0.035) * 0.7, S.brow.color, 0.004, -d * P.brow * 0.75); }
            const m = S.mouth; for (const d of [-1, 1]) q(d * m.w * 0.5, m.y - 0.1 * P.mouth * m.w, m.w * 0.52, 0.016, m.color ?? '#4a2238', 0.002, d * P.mouth * 0.5);
        });
    }
    function draw(out, name, P, Q, { only = null } = {}) { const r = rig(P); let n = 0; for (const p of PIECES) { if (only && !only(p)) continue; const a = out.n; piece(p, P, Q[p], r, out); n += out.n - a; } if (!Q.face && !(only && !only('face'))) paint(out, P, r); return n; }
    const level = (q) => Object.fromEntries(PIECES.map((p) => [p, q])), cache = {};
    const counts = (name) => cache[name] ?? (cache[name] = Object.fromEntries(PIECES.map((p) => [p, [0, 1, 2, 3].map((q) => piece(p, stand(name), q).n)])));
    const size = (name, Q) => PIECES.reduce((a, p) => a + counts(name)[p][Q[p]], 0);
    return { PIECES, SPEC, define, stand, hang, rig, piece, paint, draw, level, counts, size };
})();
