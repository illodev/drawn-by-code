// THE GOLDEN BALL and what is seen in it. A mirror ball of exactly 2,592 triangles, a true
// convex image of whoever stands near it, and the two bars in which Tris puts it on and takes it
// off. Metres; `p` or `C` is always the CENTRE of the ball. Set F.cam before drawing any of it.
//
//   Ball.R 0.95 · Ball.N 2592 · Ball.REST its centre when it rests at (−2.4, 0, 1.4) · Ball.TOP on
//   the tower's tip · Ball.at([x, 0, z]) → centre of a ball that rests on that point
//
//   Ball.draw(F, { p, spin, tilt })        the ball alone, with as many rings as the score says are
//                                          left (none: nothing). Casts its shadow, mirrors the
//                                          square, carries its iron ring. It is F.glass: one a frame
//   Ball.meet(F, P, { p, spin, tilt })     INSTEAD of Film.tris: Tris in pose P as the score has
//                                          her, AND the ball with her in it, at any distance.
//        { as: Tris.level(0) }             what she is in the metal, if not what she is outside
//        { grow: 1.5 }                     her image so much bigger: far shots (tower 3.5)
//        + any option of Film.tris         → what Film.tris returns
//        Ball.meet(F, Tris.stand({ p: [0, 0, 1.4], yaw: -1.6, guitar: 'none' }), { p: Ball.REST });
//   Do not also put her in F.people: she would be in the metal twice. Everybody else goes there.
//   Camera: 20–35° behind her while she faces the metal (the eyes in it look at us), pure
//   profile, at the ball's height, for the cheek.
//   Ball.rope(F.lines, p, to, { sag, tilt })   the rope, a line of light from its ring to `to`
//
//   Her flat side on the metal. n is the direction from the centre to the point they share:
//   const n = Ball.rim(p, F.cam.eye, 0.35, 1)   the point of the ball's OUTLINE as the lens sees
//                                          it, 0.35 rad above the middle, 1 right / −1 left: there
//                                          and only there flat and round meet in a single pixel
//   Ball.lay(P, p, n, { side, gap })       moves pose P until her side ('R' her right, 'L' her left,
//                                          'front' her face) faces the metal, `gap` metres away.
//                                          Two such poses mix with Tris.blend
//   Ball.palm(P, 'R', p, n, gap)           a free hand laid flat on the metal at direction n
//
//   Putting it on, bars 31.25–32.75, and taking it off, 119.5–120.75:
//   Ball.dress(F, P)                       INSTEAD of Film.tris, bars 31–33 and 119–121: Tris in
//                                          pose P (Tris.play) with the guitar held out in front of
//                                          the ball, the rings, and her body and face under them,
//                                          all from F.t. From 121 on: Ball.meet with p where the
//                                          ball stands, and let her walk out of it
//   its parts, if you need them: Ball.progress(t) → 0..1 while the rings move, beyond it before and
//   after · Ball.hold(P, u, { up, out }) the guitar (P.guitar becomes 'world'; out 0..1 by hand, for
//   while the ball is lowered) · Ball.wear(F, P, u, { up }) the rings alone → triangles drawn
//
//   Ball.image(soup, C, { eye, grow, tint }) · Ball.imageLines(wires, C, { eye, grow })   the image
//   of anything else: F.glass.image and F.glass.lines, after Ball.draw. Nothing in the metal
//   counts as triangles.
const Ball = (() => {
    const { V, frame, mm, mp, md, rgb } = EarlyCG;
    const R = 0.95, SIDES = 72, RINGS = 18, BAND = SIDES * 2, N = BAND * RINGS, GOLD = '#eb9c30', OUT = 1.002; // vertices 2 mm out and facets 2 mm in: touching is touching
    const at = (g) => [g[0], (g[1] ?? 0) + R, g[2]], REST = at([-2.4, 0, 1.4]), TOP = at(Plaza.TIP);
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, mix = (a, b, u) => a + (b - a) * u;
    // circle i (0 the crown .. 18 the foot) and side k of the ball: latitude and longitude. The
    // poles are open by the width of a thread, so that every ring is 72 whole quads
    const LAT = Array.from({ length: RINGS + 1 }, (_, i) => { const v = Math.PI / 2 - (i * Math.PI) / RINGS; return [i % RINGS ? Math.cos(v) : 0.004, Math.sin(v)]; });
    const LON = Array.from({ length: SIDES }, (_, k) => { const a = (k / SIDES) * Math.PI * 2; return [Math.sin(a), Math.cos(a)]; });
    const dir = (i, k) => [LAT[i][0] * LON[k % SIDES][0], LAT[i][1], LAT[i][0] * LON[k % SIDES][1]];
    const memo = new Map(), make = (key, fn) => { let s = memo.get(key); if (!s) { s = EarlyCG.soup(); fn(s); memo.set(key, s); } return s; };
    // the lowest `rings` rings of the ball round the origin
    const mesh = (rings = RINGS) => make('ball' + rings, (s) => {
        s.color(GOLD).look({ smooth: 1, gloss: 1, chrome: 1 });
        for (let i = RINGS - rings; i < RINGS; i++) for (let k = 0; k < SIDES; k++) { const n = [dir(i + 1, k), dir(i + 1, k + 1), dir(i, k + 1), dir(i, k)]; s.quad(...n.map((q) => V.mul(q, R * OUT)), ...n); }
    });
    // what it hangs from: a stud and an iron ring, outside the ledger like ropes and poles
    const HOOK = 0.085, hook = (s) => {
        s.color('#4a5a63').look({ smooth: 1, gloss: 0.8 }).lathe([[0.075, R - 0.012], [0.07, R + 0.022], [0.032, R + 0.034], [0.028, R + 0.052], [0, R + 0.056]], 14);
        const n = 16, pts = Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [Math.cos(a) * 0.062, R + HOOK + 0.02 + Math.sin(a) * 0.062, 0]; }); s.tube(pts, 0.0135, 6, { cap: false });
    };
    const left = (t) => Math.round(Score.n('ball', t) / BAND);
    function draw(F, { p = REST, spin = 0, tilt = [0, 0], rings = left(F.t), ring = true } = {}) {
        if (rings <= 0) return 0;
        const M = frame(p, [tilt[0], spin, tilt[1]]); F.mirrorAt ??= p; F.glass = { ...F.glass, s: mesh(rings), M };
        if (ring && rings === RINGS) F.live.within(M, hook);
        return rings * BAND;
    }
    const top = (p, tilt = [0, 0], spin = 0) => mp(frame(p, [tilt[0], spin, tilt[1]]), [0, R + HOOK + 0.08, 0]);
    function rope(w, p, to, { sag = 0, col = '#ffe2a0', width = 2.2, tilt, n = 10 } = {}) {
        const a = top(p, tilt); let q = a;
        for (let i = 1; i <= (sag ? n : 1); i++) { const u = i / (sag ? n : 1), c = V.lerp(a, to, u); c[1] -= sag * 4 * u * (1 - u); w.line(q, c, col, width); q = c; }
        return w;
    }

    // ── what a convex mirror shows ─────────────────────────────────────────────────────────
    // Near the metal the image is a solid inside the ball: what is s metres off the surface is
    // seen R·s/(R + 2s) behind it, on the same radius. At contact the two touch; a plane comes
    // out as the round end of an egg. It looks the same from any side, so a flat box in profile
    // has a belly. From afar that is no longer where the square round her is mirrored, so with
    // distance the image goes over to where THIS lens sees it, found on the metal ray by ray.
    const solid = (C) => (p) => { const q = V.sub(p, C), d = V.len(q) || 1e-6, s = Math.max(-0.4, d - R); return V.add(C, V.mul(q, Math.min(R, (R * (R + s)) / (R + 2 * s)) / d)); };
    function seen(C, eye) {
        const e = V.sub(eye, C), le = V.len(e), x = V.mul(e, 1 / le);
        return (p) => {
            const q = V.sub(p, C), dq = V.len(q), cx = V.dot(q, x), side = V.sub(q, V.mul(x, cx)), sl = V.len(side), y = sl > 1e-6 ? V.mul(side, 1 / sl) : [0, 0, 0], th = Math.atan2(sl, cx);
            let a = 0, b = th; // the point of the metal where the angles in and out are the same
            for (let i = 0; i < 18; i++) { const m = (a + b) / 2, c = Math.cos(m), s = Math.sin(m), ex = le - R * c, ey = -R * s, px = dq * Math.cos(th) - R * c, py = dq * Math.sin(th) - R * s; (ex * c + ey * s) / Math.hypot(ex, ey) > (px * c + py * s) / (Math.hypot(px, py) || 1e-6) ? (a = m) : (b = m); }
            const S = seen.at = V.add(C, V.add(V.mul(x, R * Math.cos(a)), V.mul(y, R * Math.sin(a)))), l = V.len(V.sub(p, S));
            return V.add(S, V.mul(V.norm(V.sub(S, eye)), (0.6 * R * l) / (R + l)));
        };
    }
    const middle = (s) => { let c = [0, 0, 0], n = 0; for (let v = 0; v < s.n * 3; v++) { const o = v * EarlyCG.ST; c = [c[0] + s.d[o], c[1] + s.d[o + 1], c[2] + s.d[o + 2]]; n++; } return V.mul(c, 1 / Math.max(1, n)); };
    // the map for a thing whose middle is at c: near a solid, far as the lens sees it
    function lens(C, c, { eye = null, far = null, grow = 1 } = {}) {
        const g = Math.max(0, V.len(V.sub(c, C)) - R), w = eye ? far ?? ease((g - 0.75) / 2.2) : 0, A = solid(C), Z = w > 0 ? seen(C, eye) : null;
        const f = (p) => (w <= 0 ? A(p) : w >= 1 ? Z(p) : V.lerp(A(p), Z(p), w)), o = f(c);
        const m = grow === 1 ? f : (p) => V.add(o, V.mul(V.sub(f(p), o), grow));
        return Object.assign(m, { g, scale: R / (R + 2 * g) });
    }
    // HER image. The plain rule makes a slice of her: true, and nobody one would want to be. So
    // in the metal she is what the rule promises, a round one: the box swollen until it has
    // shoulders, a belly and cheeks, mirrored, smaller by what the metal makes it at that distance,
    // and standing behind the surface as far as the rule says. The point of her that is nearest to
    // the ball is the one that touches: at contact the round cheek lies on the same tangent as the
    // flat side and the two share that point, and no other.  b0: her body's frame (Tris.rig)
    const HB = [Tris.B.w / 2, Tris.B.h / 2, Tris.B.d / 2];
    function twin(C, b0, { eye = null, far = null, grow = 1, swell = 3, size = 0.74, depth = 0.6 } = {}) {
        const O = [b0[3], b0[7], b0[11]], ax = [0, 1, 2].map((k) => [b0[k], b0[4 + k], b0[8 + k]]), loc = (p) => { const q = V.sub(p, O); return ax.map((v, k) => V.dot(q, v) / HB[k]); };
        const wld = (t) => [0, 1, 2].reduce((a, k) => V.add(a, V.mul(ax[k], t[k] * HB[k])), [0, 0, 0]);
        const soft = (t) => { const m = Math.max(...t.map(Math.abs)), l = (Math.abs(t[0]) ** swell + Math.abs(t[1]) ** swell + Math.abs(t[2]) ** swell) ** (1 / swell); return l < 1e-6 ? t : t.map((v) => (v * m * 1.07) / l); };
        const skin = (t) => V.norm([0, 1, 2].reduce((a, k) => V.add(a, V.mul(ax[k], (Math.sign(t[k]) * Math.abs(t[k]) ** (swell - 1)) / HB[k])), [0, 0, 0]));
        const tk = loc(C).map((v) => clamp(v, -1, 1)), K = V.add(O, wld(tk)), q = V.sub(K, C), s = Math.max(0, V.len(q) - R), n = V.len(q) > 1e-4 ? V.norm(q) : [0, 1, 0], D = R + s, out = ease((V.len(q) / R - 0.4) / 0.6), small = R / (R + 2 * s);
        // turned a little so that the skin at the nearest point looks straight at the metal
        const n0 = skin(soft(tk)), to = V.mul(n, -1), cr = V.cross(n0, to), sn = V.len(cr), cs = V.dot(n0, to), k = sn > 1e-6 ? V.mul(cr, 1 / sn) : [0, 1, 0], k0 = wld(soft(tk));
        const rot = (v) => { const d = V.dot(k, v) * (1 - cs), x = V.cross(k, v); return [0, 1, 2].map((i) => v[i] * cs + x[i] * sn + k[i] * d); };
        const A = (p) => {
            const w = rot(V.sub(wld(soft(loc(p))), k0)), a = V.dot(w, n), y = V.sub(w, V.mul(n, a)), g = (size * small) / (1 + (0.3 * Math.max(0, a)) / D), l = V.len(y) * g, rho = 0.62;
            return V.add(C, V.add(V.mul(n, (R * D) / (R + 2 * s) - depth * small * a - rho * (Math.sqrt(1 + (l / rho) ** 2) - 1)), V.mul(y, g)));
        };
        // far away: where this lens sees her, mirrored in the piece of metal she is seen on, and
        // not squeezed as she would be near the rim: she stays round until she is a dot
        const w = eye ? far ?? ease((s - 1) / 2.4) : 0; let Z = null;
        if (w > 0) { const o = seen(C, eye)(O), m = V.norm(V.sub(seen.at, C)), kz = (0.78 * R) / (R + 2 * Math.max(0, V.len(V.sub(O, C)) - R)); Z = (p) => { const v = wld(soft(loc(p))); return V.add(o, V.mul(V.sub(v, V.mul(m, 2 * V.dot(v, m))), kz)); }; }
        const f = w <= 0 ? A : w >= 1 ? Z : (p) => V.lerp(A(p), Z(p), w), o = out < 1 ? V.add(C, V.mul(n, R)) : f(O), S = solid(C); grow *= out; // she grows out of the point where she comes through
        return Object.assign(grow === 1 ? f : (p) => V.add(o, V.mul(V.sub(f(p), o), grow)), { out, g: s, scale: small, normal: (p) => skin(soft(loc(p))), K, n, touch: (p) => (w >= 1 ? 0 : (1 - w) * ease(1 - (V.len(V.sub(p, C)) - R) / 0.25)), S });
    }
    // The image of a soup. tint 0..1 how much gold the metal puts on it; round 0..1 how much of
    // the curve the light sees (0: the flat tones of the real thing); grid: the longest edge
    // left, metres on the real thing
    function image(src, C, { eye, far, grow, map = null, tint = 0.12, round = map?.normal ? 0.9 : 0.5, grid } = {}, out = EarlyCG.soup()) {
        if (!src.n) return out;
        const c = middle(src), f = map ?? lens(C, c, { eye, far, grow }), G = grid ?? 0.07 * (1 + f.g * 0.8), ST = EarlyCG.ST, a = V.norm(V.sub(c, C)), gold = rgb(GOLD), K = gold.map((v) => mix(1, v * 1.22, tint));
        const vert = (P, n, col, l) => {
            if (f.normal) return [f(P), V.norm(V.lerp(n, f.normal(P), round)), col, [Math.max(l[0], 0.9 * Math.max(0, col[1] - Math.max(col[0], 0.1))), l[1], l[2]]];
            const q = V.sub(P, C), d = V.len(q), u = V.mul(q, 1 / d), s = Math.max(0, d - R), k = (R + 2 * s) / R, rad = V.dot(n, u);
            // the outside of the image there, turned back like the light is: a round body, same lamp
            let m = V.add(V.mul(u, -rad * k * k), V.mul(V.sub(n, V.mul(u, rad)), k)); m = V.norm(V.sub(m, V.mul(a, 2 * V.dot(m, a))));
            return [f(P), V.norm(V.lerp(n, m, round)), col, l];
        };
        const emit = (A, B, D) => {
            if ((out.n + 1) * ST * 3 > out.d.length) { const d = new Float32Array(out.d.length * 2); d.set(out.d); out.d = d; }
            let o = out.n * ST * 3; for (const v of [A, D, B]) { const [p, n, col, l] = vert(v.p, V.norm(v.n), v.c, v.l); for (const x of [p, n, col, l]) for (let i = 0; i < 3; i++) out.d[o++] = x[i]; } out.n++;
        };
        const half = (A, B) => ({ p: V.lerp(A.p, B.p, 0.5), n: V.lerp(A.n, B.n, 0.5), c: V.lerp(A.c, B.c, 0.5), l: A.l }), long = (A, B) => V.len(V.sub(A.p, B.p)) > G;
        // halve every edge that is too long, by its own length alone: neighbours agree, no cracks
        const cut = (A, B, D) => {
            const x = long(A, B), y = long(B, D), z = long(D, A), n = x + y + z;
            if (!n) return emit(A, B, D);
            if (n === 3) { const p = half(A, B), q = half(B, D), r = half(D, A); cut(A, p, r); cut(p, B, q); cut(r, q, D); return cut(p, q, r); }
            if (n === 1) { if (y) return cut(B, D, A); if (z) return cut(D, A, B); const p = half(A, B); cut(A, p, D); return cut(p, B, D); }
            if (!x) return cut(B, D, A); if (!y) return cut(D, A, B); // the two long ones first
            const p = half(A, B), q = half(B, D); cut(p, B, q); cut(A, p, q); return cut(A, q, D);
        };
        for (let i = 0; i < src.n; i++) cut(...[0, 1, 2].map((v) => { const o = i * ST * 3 + v * ST, d = src.d; return { p: [d[o], d[o + 1], d[o + 2]], n: [d[o + 3], d[o + 4], d[o + 5]], c: [d[o + 6] * K[0], d[o + 7] * K[1], d[o + 8] * K[2]], l: [d[o + 9], d[o + 10], d[o + 11] >= 2 ? 3 : 1] }; }));
        return out;
    }
    // the image of light: the same map, lines a little thinner where it is small
    function imageLines(src, C, { eye, far, grow, c = null, map = null, tint = 0.1, thin = 1 } = {}, out = EarlyCG.wires()) {
        const L = src.a, S = 72; if (!L.length) return out;
        if (!c) { c = [0, 0, 0]; for (let i = 0; i < L.length; i += S) c = V.add(c, [L[i], L[i + 1], L[i + 2]]); c = V.mul(c, S / L.length); }
        const f0 = map ?? lens(C, c, { eye, far, grow }), f = f0.touch ? Object.assign((p) => V.lerp(f0(p), f0.S(p), f0.touch(p)), { g: f0.g, scale: f0.scale }) : f0, gold = rgb(GOLD).map((v) => mix(1, v * 1.2, tint)), step = 0.09 * (1 + f.g * 0.8);
        for (let i = 0; i < L.length; i += S) {
            const p = [L[i], L[i + 1], L[i + 2]], q = [L[i + 3], L[i + 4], L[i + 5]], n = Math.max(1, Math.ceil(V.len(V.sub(q, p)) / step)), col = [0, 1, 2].map((k) => L[i + 8 + k] * gold[k]), w = L[i + 11] * thin * clamp(1.5 * f.scale * (grow ?? 1), 0.4, 1);
            let a = f(p); for (let k = 1; k <= n; k++) { const b = f(V.lerp(p, q, k / n)); out.line(a, b, col, w); a = b; }
        }
        return out;
    }

    // ── Tris and the ball ──────────────────────────────────────────────────────────────────
    function meet(F, P, { p = REST, as = null, pose = P, far, grow, tint, round, spin, tilt, ring, ...o } = {}) {
        if (!F.cam) throw new Error('Ball.meet: set F.cam first, the mirror depends on where the lens is');
        const f = { ...F, live: EarlyCG.soup(), lines: EarlyCG.wires() }, r = Film.tris(f, P, o); F.her = f.her; if (f.ends) F.ends = f.ends;
        F.live.all(f.live); F.lines.a.push(...f.lines.a);
        if (!draw(F, { p, spin, tilt, ring })) return r;
        let s = f.live, w = f.lines; if (as) { s = EarlyCG.soup(); w = EarlyCG.wires(); Tris.draw(s, w, pose, as, { chrome: 1 }); }
        const map = twin(p, as ? Tris.rig(pose).b0 : r.r.b0, { eye: F.cam.eye, far, grow });
        if (map.out < 0.02) return r;
        F.glass.image = image(s, p, { map, tint, round }, F.glass.image); F.glass.lines = imageLines(w, p, { map, grow }, F.glass.lines);
        return r;
    }
    // the point of the ball's outline, seen from `eye`, `lean` radians above its middle
    function rim(C, eye, lean = 0.35, side = 1) {
        const e = V.sub(eye, C), l = V.len(e), z = V.mul(e, 1 / l), x = V.norm(V.cross([0, 1, 0], z)), y = V.cross(z, x), k = R / l, m = Math.sqrt(1 - k * k);
        return V.add(V.mul(z, k), V.add(V.mul(x, side * m * Math.cos(lean)), V.mul(y, m * Math.sin(lean))));
    }
    // yaw, tilt and place that turn one of her flat sides to the metal. step: how far from under
    // her body the feet stay behind (a box that leans on something); nod turns her on the point
    function lay(P, C, n, { side = 'R', gap = 0, nod = 0, y = P.y, u = 0, step = null, yaw = null } = {}) {
        const up = V.norm(V.sub([0, 1, 0], V.mul(n, n[1]))), B = Tris.B, cs = Math.cos(nod), sn = Math.sin(nod); let X, Y, Z;
        if (side === 'front') { Z = V.mul(n, -1); const x0 = V.cross(up, Z); Y = V.add(V.mul(up, cs), V.mul(x0, sn)); X = V.cross(Y, Z); } else { X = side === 'R' ? n : V.mul(n, -1); const z0 = V.cross(X, up); Y = V.add(V.mul(up, cs), V.mul(z0, sn)); Z = V.cross(X, Y); }
        const l = side === 'front' ? [u, 0, B.d / 2] : [side === 'R' ? -B.w / 2 : B.w / 2, 0, u], K = V.add(C, V.mul(n, R + gap));
        l[1] = clamp((K[1] - y - X[1] * l[0] - Z[1] * l[2]) / Y[1], -B.h / 2 + 0.03, B.h / 2 - 0.03);
        const c = V.sub(K, V.add(V.mul(X, l[0]), V.add(V.mul(Y, l[1]), V.mul(Z, l[2])))), a = Math.atan2(Z[0], Z[2]), h = V.norm([n[0], 0, n[2]]), q = step ?? 0.55 * Math.max(0, n[1]);
        P.yaw = yaw ?? a; P.tilt = [Math.asin(clamp(-Z[1], -1, 1)), a - P.yaw, Math.atan2(X[1], Y[1])]; P.p = [c[0] + h[0] * q, P.p[1], c[2] + h[2] * q]; P.y = c[1] - P.p[1];
        const s = [-h[0] * q, -h[2] * q], cy = Math.cos(P.yaw), sy = Math.sin(P.yaw); P.shift = [s[0] * cy - s[1] * sy, s[0] * sy + s[1] * cy];
        return P;
    }
    // a hand laid on the metal at direction n, fingers along `fingers` as far as the curve lets them
    function palm(P, k, C, n, gap = 0, { fingers = [0, 1, 0], curl = 0.06, spread = 0.7, thumb = 0.1, pole = [0, 0.4, 1] } = {}) {
        const f = V.norm(V.sub(fingers, V.mul(n, V.dot(fingers, n)))), at = V.add(V.add(C, V.mul(n, R + gap + 0.014)), V.mul(f, -0.13));
        P.hands = { ...P.hands, [k]: { M: Tris.palm(at, f, V.mul(n, -1)), curl, spread, thumb, pole } }; return P;
    }

    // ── putting it on ──────────────────────────────────────────────────────────────────────
    // her body at level 2 and 3 is this rounded box; circle i and side k of the ball have their
    // place on it, so every ring of gold has a ring of skin to go to
    const E = 0.42, pw = (v, e) => Math.sign(v) * Math.abs(v) ** e, BX = [(Tris.B.w / 2) * 1.08, (Tris.B.h / 2) * 1.06, (Tris.B.d / 2) * 1.14].map((v) => v + 0.002);
    const skinAt = (V0) => { const v = Math.PI / 2 - V0 * Math.PI, c = V0 <= 0 || V0 >= 1 ? 0 : Math.cos(v), y = Math.sin(v); return LON.map(([x, z]) => [BX[0] * pw(c, E) * pw(x, E), BX[1] * pw(y, E), BX[2] * pw(c, E) * pw(z, E)]); };
    const DEAL = [[31.25, 32.75], [119.5, 120.75]];
    // How far down her body each circle lies when it lands. The score pays her body a little out
    // of step with the rings, so a circle lands where, at that moment, the skin above it is whole:
    // the gold never uncovers a place that has not been paid for
    const DEALT = (up) => Score.deals.find((x) => x.part === 'body' && x.who === 'ball' && (x.b < x.a) === !!up), seats = new Map();
    // when each triangle of her body changes hands: as the score says; taking it off, with the rings
    const paid = (up) => (up ? Film.plan(DEALT(1).n, ...DEAL[1].map(Score.T), 0.05) : Film.planOf(DEALT(0)));
    function seat(up) {
        let r = seats.get(up); if (r) return r;
        const d = DEALT(up), low = Tris.counts().body[Math.min(d.a, d.b)], q = Math.max(d.a, d.b), [seg, rows] = q === 2 ? [20, 12] : [40, 26], [T0, T1] = DEAL[up].map(Score.T), oh = Film.sorted('body', q, d.order, !up), M = paid(up);
        const row = (i) => rows - 1 - (i < seg ? 0 : 1 + Math.floor((i - seg) / (2 * seg))); // counted from the top
        const whole = (t) => { let k = 0; for (const f of M) if (up ? t < f.dep : t >= f.land) k++; if (!up) k += Math.floor((low * k) / d.n); let m = rows; for (let i = k; i < oh.length; i++) m = Math.min(m, row(oh[i])); return m / rows; };
        r = Array.from({ length: RINGS + 1 }, (_, i) => Math.min(i / RINGS, i === 0 ? 0 : i === RINGS ? 1 : whole(up ? T0 + ((T1 - T0) * (RINGS - i + 1)) / RINGS : T0 + ((T1 - T0) * i) / RINGS)));
        for (let i = RINGS - 1; i > 0; i--) r[i] = Math.min(r[i], r[i + 1]);
        r = r.map(skinAt); seats.set(up, r); return r;
    }
    // u where circle i has landed: i / 18, exactly when the score takes the ring above it. The
    // lower a ring the longer it takes, like a stocking coming down
    const going = (i, u, up) => { const x = up ? 1 - u + 1 / RINGS : u, w = mix(up ? 0.08 : 0.17, 0.42, i / RINGS), q = clamp((x - (i / RINGS - w)) / w); return q * q * (2.2 - 1.2 * q); };
    const progress = (t) => { const [a, b] = DEAL[t < Score.T(80) ? 0 : 1].map(Score.T); return (t - a) / (b - a); };
    const count = (u, up) => { const k = clamp(Math.floor(clamp(u) * RINGS + 1e-6), 0, RINGS); return up ? k : RINGS - k; };
    // the front of the ball at the height of the guitar, in her body's frame
    const front = (u, up) => { const SKIN = seat(up); let z = BX[2]; for (let i = 4; i < RINGS - 2; i++) { const m = going(i, u, up), y = mix(R * LAT[i][1], SKIN[i][0][1], m); if (y < 0.3 && y > -0.8) z = Math.max(z, mix(R * LAT[i][0], SKIN[i][0][2], m)); } return z; };
    function hold(P, u = 0, { up = 0, out = null } = {}) {
        const z = out === null ? front(u, up) - BX[2] : out * (R - BX[2]), B = Tris.B, y = P.y - (B.h / 2) * (1 - P.squash);
        P.G = mm(frame(P.p, [0, P.yaw, 0]), mm(frame([P.shift[0], y, P.shift[1]], P.tilt), frame([-0.1, -0.27, B.d / 2 + 0.16 + Math.max(0, z)], [-0.06, 0.05, 0.32]))); P.guitar = 'world';
        return P;
    }
    function wear(F, P, u = progress(F.t), { up = 0, chrome = up ? 0.85 : 0, out = F.live } = {}) {
        const n = count(u, up); if (!n) return 0;
        const SKIN = seat(up), r = Tris.rig(P), pos = [], m = LAT.map((_, i) => going(i, u, up)), gold = rgb(GOLD), teal = rgb(Tris.K.teal), a0 = out.n;
        F.mirrorAt ??= [r.b0[3], r.b0[7], r.b0[11]];
        for (let i = 0; i <= RINGS; i++) pos.push(LON.map((_, k) => V.lerp(mp(r.b0, V.mul(dir(i, k), R * OUT)), mp(r.body, SKIN[i][k]), m[i])));
        const nor = pos.map((row, i) => row.map((_, k) => (i % RINGS ? V.norm(V.cross(V.sub(row[(k + 1) % SIDES], row[(k + SIDES - 1) % SIDES]), V.sub(pos[i - 1][k], pos[i + 1][k]))) : md(r.b0, [0, i ? -1 : 1, 0]))));
        const tone = m.map((x) => ease((x - 0.45) / 0.5)), col = tone.map((x) => V.lerp(gold, teal, x));
        for (let i = RINGS - n; i < RINGS; i++) {
            const x = (tone[i] + tone[i + 1]) / 2; out.look({ smooth: 1, gloss: 1, chrome: mix(1, chrome, x) });
            for (let k = 0; k < SIDES; k++) { const j = (k + 1) % SIDES, q = [[i + 1, k], [i + 1, j], [i, j], [i, k]]; tri(out, q[0], q[1], q[2], pos, nor, col); tri(out, q[0], q[2], q[3], pos, nor, col); }
        }
        return out.n - a0;
    }
    // taking it off, her body is drawn here and not by Film.tris: what is left of the chrome from
    // the crown down, and inside it the box of twelve, a little small until the ball has room
    function undress(F, P, u, r, out = F.live) {
        const d = DEALT(1), a = out.n, hi = Tris.part('body', P, d.a, { r }), oh = Film.sorted('body', d.a, d.order, false); let k = 0; for (const f of paid(1)) if (F.t < f.dep) k++;
        for (let i = 0; i < k; i++) out.take(hi, oh[i]);
        const z = 1 - 0.16 * going(3, u, 1); out.color(Tris.K.teal).look({}).within(r.body, () => out.box(Tris.B.w * z, Tris.B.h * z, Tris.B.d * z)); return out.n - a;
    }
    // her face stands proud of her skin, so it is cut where the gold begins: the edge of the
    // rings comes down over her eyes like a blind going up
    function face(src, i0, i1, r, u, up, out) {
        const B = r.body, ax = [0, 1, 2].map((k) => [B[k], B[4 + k], B[8 + k]]), O = [B[3], B[7], B[11]], loc = (p, k) => V.dot(V.sub(p, O), ax[k]) / V.dot(ax[k], ax[k]), SKIN = seat(up), ze = Tris.B.d / 2 + 0.06, first = RINGS - count(u, up); let e = -9, y0, z0;
        for (let i = first; i <= RINGS && e === -9; i++) { const q = V.lerp(mp(r.b0, V.mul(dir(i, 0), R * OUT)), mp(B, SKIN[i][0]), going(i, u, up)), y = loc(q, 1), z = loc(q, 2); if (z >= ze) e = i === first ? y : mix(y0, y, (ze - z0) / (z - z0)); y0 = y; z0 = z; }
        const ST = EarlyCG.ST, one = EarlyCG.soup();
        for (let i = i0; i < i1; i++) {
            const c = src.corners(i), h = c.map((p) => loc(p, 1) - e); if (h.every((v) => v >= 0)) { out.take(src, i); continue; } if (h.every((v) => v <= 0)) continue;
            const pts = []; for (let k = 0; k < 3; k++) { const j = (k + 1) % 3; if (h[k] >= 0) pts.push(c[k]); if (h[k] >= 0 !== h[j] >= 0) pts.push(V.lerp(c[k], c[j], h[k] / (h[k] - h[j]))); }
            for (let k = 1; k + 1 < pts.length; k++) { out.take(src, i); [pts[0], pts[k], pts[k + 1]].forEach((p, v) => { const o = ((out.n - 1) * 3 + v) * ST; for (let x = 0; x < 3; x++) out.d[o + x] = p[x]; }); }
        }
    }
    // the whole of it, instead of Film.tris: Tris in pose P with her guitar held out, the rings,
    // and her body and face under them, all from the clock
    function dress(F, P, o = {}) {
        const up = F.t > Score.T(80) ? 1 : 0, u = progress(F.t), mine = up && u > 0 && u < 1.2; F.mirrorAt ??= [P.p[0], P.p[1] + P.y, P.p[2]];
        if (P.guitar === 'play' && u > -1 && u < 2) hold(P, u, { up });
        const may = (p) => (!o.only || o.only(p)) && !(mine && p === 'body'), f = { ...F, live: EarlyCG.soup() }, r = Film.tris(f, P, mine ? { ...o, only: may } : o); if (f.ends) F.ends = f.ends; if (!mine) F.her = f.her;
        if (u <= 0 || u >= 1.2) F.live.all(f.live);
        else {
            const s = f.live, c = Tris.counts(), a = (may('nose') ? c.nose[r.Q.nose] : 0) + (may('eyes') ? c.eyes[r.Q.eyes] : 0), b = s.n - (r.Q.eyes ? 0 : Tris.paint(EarlyCG.soup(), P, r.r));
            face(s, 0, a, r.r, u, up, F.live); for (let i = a; i < b; i++) F.live.take(s, i); face(s, b, s.n, r.r, u, up, F.live);
            if (mine) { const n = undress(F, P, u, r.r); if (!o.only) F.her = r.n + n; }
        }
        wear(F, P, u, { up }); return r;
    }
    // a triangle with a colour at each corner
    function tri(out, a, b, c, pos, nor, col) { out.tri(pos[a[0]][a[1]], pos[b[0]][b[1]], pos[c[0]][c[1]], nor[a[0]][a[1]], nor[b[0]][b[1]], nor[c[0]][c[1]]); let o = (out.n - 1) * EarlyCG.ST * 3 + 6; for (const v of [a, b, c]) { for (let k = 0; k < 3; k++) out.d[o + k] = col[v[0]][k]; o += EarlyCG.ST; } }
    return { R, N, RINGS, GOLD, REST, TOP, at, mesh, hook, draw, meet, rope, top, image, imageLines, lens, twin, rim, lay, palm, progress, hold, wear, dress, front };
})();
