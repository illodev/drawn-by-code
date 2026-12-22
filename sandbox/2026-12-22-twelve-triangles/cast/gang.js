// People and loads: how a thing is carried, and what its weight does to whoever is under it.
// Weight is triangle count everywhere in this film, so every helper takes N, never kilos.
//
//   Gang.heft(N, bearers)            0 (floats) .. 1 (crushes): the only scale of weight
//   Gang.pace(beat, { per, stride }) metres hauled by that beat: one step every `per` beats, the
//                                    push on the beat and the rest of it standing under the load
//   Gang.under(name, { p, yaw, s, load, top, N, beat })   a bearer, hands flat under a load whose
//                                    underside is at height `top`; s: metres walked
//   Gang.pull(name, { p, yaw, s, rope: [a, b], heft, beat })   a bearer leaning on a rope
//   Gang.rope(w, a, b, { sag, col })  the rope itself, a line of light
//   Gang.hop(N, st, force)           height of the jump of a thing of N triangles st seconds
//                                    after a thud; the light ones stay up there a while
const Gang = (() => {
    const { V, frame, mp } = EarlyCG, { clamp, mix } = Tris;
    // 40 triangles a head float, 1 000 a head crush
    const heft = (N, bearers = 1) => clamp(Math.log(Math.max(1, N / bearers) / 40) / Math.log(25));
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    const pace = (beat, { per = 1, stride = 0.56, push = 0.55 } = {}) => { const k = Math.floor(beat / per), u = beat / per - k; return stride * (k + ease(u / push)); };
    function bearer(name, o) {
        const { p = [0, 0, 0], yaw = 0, s = 0, h = 0.5, beat = 0, k = 0 } = o, S = Folk.SPEC[name], P = Folk.stand(name, { p: [...p], yaw });
        const strain = Math.sin(beat * Math.PI * 2 + k) * 0.012 * h, hit = Math.max(0, 1 - (((beat % 1) + 1) % 1) * 2.6);
        P.squash = mix(1.08, 0.8, h) - 0.04 * h * hit + strain; P.y = S.hip * mix(1.06, 0.86, h);
        P.brow = mix(0.1, 0.85, h); P.browLift = mix(0.6, -0.1, h); P.mouth = mix(0.5, -0.8, h); P.open = 0.5 * h * hit; P.lid = mix(1, 0.62, h);
        if (o.walk !== false) Folk.walk(P, s, { stride: o.stride ?? 0.56, lift: mix(0.18, 0.07, h), swing: 0 });
        return P;
    }
    function under(name, o) {
        const h = o.h ?? heft(o.N ?? 400, o.bearers ?? 4), P = bearer(name, { ...o, h }), S = Folk.SPEC[name], w = o.w ?? Math.max(0.34, S.shoulder[0] * 0.92), R = frame(P.p, [0, P.yaw, 0]);
        for (const [k, d] of [['R', -1], ['L', 1]]) { const a = mp(R, [d * w, 0, 0.06]); a[1] = o.top - 0.055; const out = V.norm([Math.sin(P.yaw) + d * 0.35 * Math.cos(P.yaw), 0, Math.cos(P.yaw) - d * 0.35 * Math.sin(P.yaw)]); Folk.grab(P, k, V.add(a, V.mul(out, -0.09)), { fingers: out, palm: [0, 1, 0], curl: 0.08, thumb: 0.15, pole: [d * 1.2, -0.2, 0.15] }); }
        return P;
    }
    function pull(name, o) {
        const h = o.h ?? heft(o.N ?? 400, o.bearers ?? 4), P = bearer(name, { ...o, h: h * 0.7 }), [a, b] = o.rope, d = V.norm(V.sub(b, a)), S = Folk.SPEC[name];
        P.tilt = [P.tilt[0] + mix(0.12, 0.42, h) * (o.back ? -1 : 1), P.tilt[1], P.tilt[2]];
        // two fists on the rope, one ahead of the other, thumbs up
        const near = V.dot(V.sub(mp(frame(P.p, [0, P.yaw, 0]), [0, 0, 0.36]), a), d), side = V.norm(V.cross([0, 1, 0], d));
        for (const [k, sg, off] of [['R', -1, 0.16], ['L', 1, -0.12]]) { const q = V.add(a, V.mul(d, near + off)), pd = V.mul(side, sg * (V.dot(side, [Math.cos(P.yaw), 0, -Math.sin(P.yaw)]) > 0 ? -1 : 1)); Folk.grab(P, k, V.add(q, V.mul(pd, -0.05)), { fingers: V.norm(V.add(V.mul(d, 0.25), [0, -0.2, 0])).map((v, i) => v + [Math.sin(P.yaw), 0, Math.cos(P.yaw)][i] * 0.9), palm: pd, curl: 1, thumb: 0.9 }); }
        return P;
    }
    const rope = (w, a, b, { sag = 0.1, col = '#ffe2a0', width = 2.2, n = 12 } = {}) => { let q = a; for (let i = 1; i <= n; i++) { const u = i / n, c = V.lerp(a, b, u); c[1] -= sag * 4 * u * (1 - u); w.line(q, c, col, width); q = c; } };
    const hop = (N, st, force = 1) => { if (st <= 0) return 0; const h = (1.3 * force) / (1 + N / 300), g = mix(9.8, 2.2, clamp(1 - N / 400)), v = Math.sqrt(2 * g * h), T = (2 * v) / g; return st < T ? v * st - 0.5 * g * st * st : 0; };
    return { heft, pace, bearer, under, pull, rope, hop };
})();
