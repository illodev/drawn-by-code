// The neighbours: eight people of the mountain village, on the common bones (figure.js), painted like the
// keeper (keeper.js): one flat tone per form, lamplight as a band and a few drawn masses, no outlines.
//
//   Neighbours.ids = ['baker', 'postman', 'smith', 'grandfather', 'teacher', 'woodcutter', 'mother', 'boy']
//   Neighbours.baker.pose(g, p, mode)    p from Figure.act.* (each one bends it to a body of their own)
//   Neighbours.baker.head(g, h, mode)    the head alone: (0, 0) is the chin
//   h = { look: [x, y], blink 0..1, brow (- up), mouth: 'shut' | 'smile' | 'o' | 'pant' (none: their own),
//         hat: false (at table: the hair under it), snow: true (a little on the hat), tail, L }
//   (the keeper's `cap: false`, which sit() and eat() send, is NOT read here: say hat: false at the table)
//   p.stick === false: the grandfather without his stick; p.baby === false: the mother without the baby;
//   p.lean 0..1: the postman bends to hear (0.12 of his own accord); far.exact: true: the lantern stays where the
//   pose says, instead of where this body's arm carries it best
//   Standing with nothing to do, near hand 'hang' and no rot: each one puts it where they always put it (the baker on
//   her hip, the postman on his strap, the teacher on her shawl, the woodcutter in his beard, the mother on the baby).
//
// How a face is lit: L.d says where the lamp is and L.w how strong. The warm mass is a wide band of the
// face's own outline that looks at the lamp, so the same head works with a lantern at its height
// (d = [1, -0.1]), by candles from below (d = [0.5, 0.8]) and with hardly any light (w 0.1).
(function (root) {
    const P = PaintedLight, F = Figure, { line, dot, ell, mix, shape } = P, { lerp, clamp, add, sub, len, unit, lp } = F.u;
    const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

    // ================================================================= tools of the drawing
    // points along a closed smooth outline, one every `step`; with the outward normal
    function walk(pts, step) {
        const n = pts.length, S = []; let area = 0;
        for (let i = 0; i < n; i++) {
            const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n], d = pts[(i + 2) % n]; area += b[0] * c[1] - c[0] * b[1];
            for (let k = 0; k < 16; k++) { const t = k / 16; S.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t))); }
        }
        const o = [], m = S.length, sg = area > 0 ? 1 : -1; let acc = 0;
        for (let i = 0; i < m; i++) { const a = S[i], b = S[(i + 1) % m], l = len(sub(b, a)); if (acc <= 0) { const u = unit(sub(S[(i + 3) % m], S[(i - 3 + m) % m])); o.push({ p: a, n: [u[1] * sg, -u[0] * sg], t: u }); acc += step; } acc -= l; }
        return o;
    }
    // a sheep's fleece: the outline goes in low uneven curls
    function curly(pts, amp, step, seed) {
        const r = Motion.rng(seed), W = walk(pts, step / 3), out = []; let i = 0;
        while (i < W.length) { const k = Math.min(W.length - i, 2 + Math.floor(r() * 3)), a = W[i], b = W[Math.min(W.length - 1, i + k - 1)], m = W[Math.min(W.length - 1, i + Math.floor(k / 2))], h = amp * (0.45 + 0.75 * r()) * (0.5 + k / 5); out.push([a.p[0] - a.n[0] * 2, a.p[1] - a.n[1] * 2, 1], [lerp(a.p[0], m.p[0], 0.45) + a.n[0] * h * 0.85, lerp(a.p[1], m.p[1], 0.45) + a.n[1] * h * 0.85], [lerp(b.p[0], m.p[0], 0.3) + b.n[0] * h * 0.95, lerp(b.p[1], m.p[1], 0.3) + b.n[1] * h * 0.95]); i += k; }
        return out;
    }
    // fur: a plain mass, and locks of hair laid over its edge, each its own length, leaning the same way,
    // lit or cold by where they look. o: { len, step, lean, rows, w, dir: a constant flow }
    function fur(f, pts, Mt, L, seed, o = {}) {
        const r = Motion.rng(seed), ln = o.len ?? 12, st = o.step ?? 6, g = f.g, w = clamp(L.w), dk = mix(Mt.base, Mt.deep, 0.5);
        f(pts, Mt.base, [...F.cloth(L, Mt, { core: o.core ?? 22, lit: o.lit ?? 9 }).slice(0, -2), ...(o.more ?? [])], { local: Mt.local, ...o.opt });
        if (f.mode === 'line') return;
        for (let row = (o.rows ?? 3) - 1; row >= 0; row--) for (const { p, n, t } of walk(pts, st)) {
            const k = 0.55 + 0.9 * r(), sg = o.side ?? 1, tx = o.dir ? o.dir[0] : t[0] * sg, ty = o.dir ? o.dir[1] : t[1] * sg, le = (o.lean ?? 1.1) * (0.6 + 0.7 * r()), q = [p[0] - n[0] * row * ln * 0.75 + (r() - 0.5) * st, p[1] - n[1] * row * ln * 0.75 + (r() - 0.5) * st], u = unit([n[0] * (row ? 0.45 : 1) + tx * le, n[1] * (row ? 0.45 : 1) + ty * le]), l = ln * k * 1.35;
            const e = [q[0] + u[0] * l, q[1] + u[1] * l], m = [q[0] + u[0] * l * 0.5 + n[0] * l * 0.12, q[1] + u[1] * l * 0.5 + n[1] * l * 0.12], a = [q[0] - u[0] * l * 0.45, q[1] - u[1] * l * 0.45], hot = n[0] * L.d[0] + n[1] * L.d[1], cold = n[0] * L.c[0] + n[1] * L.c[1], z = r();
            const edge = row < 1, col = !f.lit ? Mt.local : hot > 0.1 && z < w * (0.3 + hot * 0.55) ? (z < 0.14 && edge ? Mt.hot : z < 0.4 ? Mt.warm : Mt.mid) : cold > 0.2 && z < (edge ? 0.5 : 0.22) * (L.cool ?? 1) ? (z < 0.16 ? Mt.cool : mix(Mt.base, Mt.cool, 0.45)) : z > 0.7 ? dk : z > 0.45 ? mix(Mt.base, Mt.local, 0.3) : Mt.base;
            line(g, [a, m, e], (o.w ?? 4.2) * (0.6 + 0.6 * r()), col, f.lit ? 0.92 : 1, 0.35, 0.05);
        }
    }
    // hairs over a mass: from(u) → [x, y], a flow, drawn thin, some dark and some lit
    const hairs = (c, seed, n, at, cols, o = {}) => { const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const pts = at(r(), r, i); line(c, pts, (o.w ?? 2) * (0.6 + 0.8 * r()), cols[Math.floor(r() * cols.length)], (o.a ?? 0.6) * (0.6 + 0.5 * r()), 0.45, 0); } };
    const shift = (pts, dx, dy) => pts.map(([x, y, k]) => [x + dx, y + dy, k]);
    const rot = (pts, a, [cx, cy]) => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([x, y, k]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c, k]); };
    const mul = (pts, a = 0.7, blur = 8, color = '#0a1226') => ({ mass: pts, blur, color, a, mode: 'multiply', spray: 0.2 });
    const ribbon = (pts, w) => { const n = pts.length, L = [], R = []; pts.forEach((p, i) => { const u = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), k = Array.isArray(w) ? w[i] : w, e = i === 0 || i === n - 1 ? 1 : p[2]; L.push([p[0] - u[1] * k, p[1] + u[0] * k, e]); R.push([p[0] + u[1] * k, p[1] - u[0] * k, e]); }); return [...L, ...R.reverse()]; };

    // ================================================================= materials
    const M = (b, o) => F.mat(b, o);
    const LINEN = { base: '#6f7c9c', local: '#dcdcd8', deep: '#2e3a58', mid: '#b99a90', warm: '#e8c6a0', glow: '#ffdfb0', hot: '#fff0cf', soft: '#7fa3cf', cool: '#c4e0f6' };
    const FLEECE = { base: '#6e6874', local: '#d8cdb8', deep: '#2f3048', mid: '#a88470', warm: '#dcb684', glow: '#ffd9a0', hot: '#fff0cf', soft: '#6f8fc0', cool: '#b7d6f0' };
    const FLESH = { base: '#74505f', local: '#dfaf9d', deep: '#46303f', mid: '#b46a5a', warm: '#dd8f6c', glow: '#ffbe8c', hot: '#ffe3b4', soft: '#5f5a90', cool: '#8f8fd0' };
    const LEATHER = M('#3a2318', { mid: '#7a4a2c', warm: '#b87a48', hot: '#ffd29a', local: '#8a5a3a' });
    const BRASS = '#c98a2c';
    const skin = (o = {}) => ({ base: '#74505f', warm: '#dd8f6c', hot: '#ffc793', blood: '#e0512f', local: '#dfaf9d', lid: '#7a4c56', nose: ['#c57a62', '#c9583f'], ...o });
    const SKIN = {
        baker: skin({ warm: '#e39a7a', hot: '#ffd0a2', blood: '#e8553a', local: '#e6b8a4' }),
        postman: skin({ base: '#6f5866', warm: '#d29a78', hot: '#f9cf9c', blood: '#d8573a', local: '#dcb8a2', nose: ['#c48a70', '#cc5a48'] }),
        smith: skin({ base: '#67434a', warm: '#c67a56', hot: '#f3ad76', blood: '#c84a2c', local: '#c08a72', nose: ['#b06a50', '#b84c34'] }),
        grandfather: skin({ base: '#785a68', warm: '#e0a084', hot: '#ffd6ac', blood: '#e2604a', local: '#e6c2b2', nose: ['#cc8874', '#d2604e'] }),
        teacher: skin({ base: '#74606f', warm: '#dcab90', hot: '#ffdcb4', blood: '#dc6a5a', local: '#e8cbbc', nose: ['#cc9480', '#d0705e'] }),
        woodcutter: skin({ base: '#784a50', warm: '#e08a60', hot: '#ffc088', blood: '#e8452a', local: '#dca088', nose: ['#cc6e54', '#d04630'] }),
        mother: skin({ base: '#664456', warm: '#c98262', hot: '#f5b684', blood: '#cc4c34', local: '#c89680', nose: ['#b87058', '#bc5440'] }),
        boy: skin({ base: '#785464', warm: '#e69c78', hot: '#ffd0a0', blood: '#ea5a3a', local: '#e8bca4', nose: ['#d08468', '#dc5a40'] }),
    };

    // A lid is not a form: it is the face, as the face is lit there. On it goes only multiplied shade (never paler than the skin):
    // the crease and the hollow above it. arc: the upper edge of the eye, left to right; ry: half the eye's height; clip: the face
    function lidShade(g, clip, arc, ry) {
        const px = Math.hypot(g.getTransform().a, g.getTransform().b), band = (k) => shape([...arc, ...arc.slice(1, -1).reverse().map(([x, y]) => [x, y + k])]);
        g.save(); if (clip) g.clip(shape(clip)); g.globalCompositeOperation = 'multiply';
        g.filter = `blur(${ry * 0.2 * px}px)`; g.globalAlpha = 0.3; g.fillStyle = '#b07a72'; g.fill(band(ry * 0.45));
        g.filter = `blur(${1.1 * px}px)`; g.globalAlpha = 0.5; g.fillStyle = '#8a4a4a'; g.fill(band(Math.min(3, ry * 0.15))); g.restore();
    }
    // what lies under the lash line (the eye is drawn only there, so nothing shows through the lid)
    function underLash(g, q, m = 6) { const p = new Path2D(), a = q[0], b = q[q.length - 1]; p.moveTo(a[0] - m, a[1] + m); q.forEach((c) => p.lineTo(c[0], c[1])); p.lineTo(b[0] + 6, b[1] + 6); p.lineTo(b[0] + 6, b[1] + 90); p.lineTo(a[0] - m, a[1] + 90); g.clip(p); }
    // the nose hides the eyeball where it is in front of it, also at its root, where its own paint fades out
    function offNose(g, nose) { if (!nose) return; const q = new Path2D(); q.rect(-600, -800, 1300, 1400); q.addPath(shape(nose)); g.clip(q, 'evenodd'); }

    // ================================================================= the head's kit: recipes, not a face
    function kit(g, h, mode, S) {
        const f = F.painter(g, mode), lit = f.lit, L = h.L ?? F.light({ to: [1, -0.15], w: 1 }), d = L.d, w = clamp(L.w), up = clamp(L.w - 1), cool = L.cool ?? 1, c = L.c, look = h.look ?? [0, 0], t = h.t ?? 0;
        const E = (k, color, a, blur = Math.abs(k) * 0.4, o = {}) => w * a > 0.02 && ({ edge: [d[0] * k, d[1] * k], blur, color, a: a * w, ...o });
        const K = { f, g, lit, L, d, w, up, cool, look, t, S, h, E };
        // a plane of skin: the shaded tone, one mass of lamplight, blood, what is drawn in shade, a rim
        K.skin = (pts, o = {}) => {
            const u = o.u ?? 112, k = o.S ?? S;
            f(pts, o.fill ?? k.base, [
                E(u * (o.reach ?? 0.66), k.warm, 1, 13, { spray: 0.12 }), E(u * 0.34, k.hot, 0.72, 11),
                ...(o.blood ?? []).map(([x, y, rx, ry, r = 0, a = 0.6]) => ({ mass: ell(x, y, rx, ry, r), blur: 13, color: k.blood, a: a * (0.35 + 0.65 * w) })),
                ...(o.shade ?? []).map(([q, a = 0.85, blur = 8, col = '#5b2f48']) => ({ mass: q, blur, color: col, a, mode: 'multiply', spray: 0.12 })),
                o.nose && w > 0.05 && { mass: shift(o.nose, -d[0] * 21, -d[1] * 18 + 7), blur: 6, color: '#8a4650', a: 0.8 * w * (1 - 0.65 * clamp(h.blink ?? 0)), mode: 'multiply' },
                ...(o.more ?? []),
                { edge: [c[0] * 13, c[1] * 13], blur: 8, color: '#4c5f9f', a: 0.4 * cool, spray: 0.3 },
                E(3, '#ffe3b4', 0.95, 0.9), { edge: [c[0] * 2.4, c[1] * 2.4], blur: 0.9, color: '#8f9ad8', a: 0.65 * cool },
            ], { local: k.local, grain: 0.16, ...o.opt });
        };
        // sockets, sunk a little into the face
        K.socket = (face, list) => { K.clip = face; if (!lit) return; const B = clamp(h.blink ?? 0); g.save(); g.clip(shape(face)); g.filter = `blur(${lerp(4, 10, B) * Math.hypot(g.getTransform().a, g.getTransform().b)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = lerp(0.5, 0.28, B); for (const [x, y, rx, ry, r = 0] of list) dot(g, x, y, rx, ry, r, '#a5646a'); g.restore(); };
        // what something hides (the bridge of the nose over the far eye)
        K.beside = (pts, paint) => { K.hide = pts; g.save(); const q = new Path2D(); q.rect(-600, -800, 1300, 1400); q.addPath(shape(pts)); g.clip(q, 'evenodd'); paint(); g.restore(); };
        // an eye: { c, r, rot, p: pupil at rest, pr, lid: how much the upper lid covers 0..1, tilt (+ = falls to the right), low, near }
        K.eye = (e) => {
            const [x, y] = e.c, [rx, ry] = e.r, B = Math.min(1, (h.blink ?? 0)), smile = h.mouth === 'smile' ? 1 : 0, wide = h.mouth === 'o' ? 0.12 : 0;
            const C0 = Math.cos(e.rot ?? 0), Q0 = Math.sin(e.rot ?? 0), place = ([p, q]) => [x + p * C0 - q * Q0, y + p * Q0 + q * C0], cv = clamp((e.lid ?? 0.25) - wide, 0.05, 1);
            // the lash line: from corner to corner, and shut it hangs like a smile (0.24 … 0.8 of the half height)
            const lash = (() => { const end = (sg) => { const v = clamp(lerp(-1 + 2 * cv + (e.tilt ?? 0) * sg, 0.24, B), -0.93, 0.93); return [sg * rx * Math.sqrt(1 - v * v), v * ry]; }, a = end(-1), b = end(1), bow = lerp(lerp(-0.34, 0.3, cv), 0.56, B) * ry; return Array.from({ length: 17 }, (_, i) => { const k = i / 16, u = 2 * k - 1; return place([lerp(a[0], b[0], k), lerp(a[1], b[1], k) + bow * (1 - u * u)]); }); })();
            // a far eye that is closing does not stick out of the face, and its lash starts where the nose lets it out
            const tuck = lit && B > 0.35 && !e.near && K.clip, M = g.getTransform(), inNose = ([p, q]) => !!K.hide && g.isPointInPath(shape(K.hide), M.a * p + M.c * q + M.e, M.b * p + M.d * q + M.f);
            const from = tuck ? Math.max(0, lash.findLastIndex((c, i) => i < 10 && inNose(c))) : 0;
            g.save(); if (tuck) g.clip(shape(K.clip)); if (lit) { underLash(g, lash.slice(from), from ? 0 : 6); offNose(g, K.hide); }
            if (!lit || B < 0.9) {
            f(ell(x, y, rx, ry, e.rot ?? 0), e.near ? '#a9a6bc' : '#c9b8b8', [E(rx * 1.15, '#fff3dc', 0.95, 6), { edge: [0, -ry * 0.8], blur: 4.5, color: '#6c6b93', a: 0.8, mode: 'multiply' }, !(w > 0.3) && { edge: [c[0] * rx, c[1] * ry], blur: 5, color: '#8fa6d8', a: 0.5 * cool }], { local: '#f7f3ea', grain: 0.1 });
            const kx = rx / 25, ky = ry / 27, px = x + (e.p?.[0] ?? 0) + clamp(look[0] * kx, -rx * 0.62, rx * 0.5), py = y + (e.p?.[1] ?? 0) + clamp(look[1] * ky, -ry * 0.5, ry * 0.5), [ax, ay] = e.pr ?? [6, 9];
            g.save(); g.clip(shape(ell(x, y, rx, ry, e.rot ?? 0))); dot(g, px, py, ax, ay, 0.05, lit ? '#1a1016' : '#1b1b16'); if (lit && w > 0.1) dot(g, px + d[0] * ax * 0.36, py - ay * 0.4, ax * 0.3, ay * 0.25, 0, '#fff6e0'); g.restore();
            }
            g.restore();
            const lid = (cov, tilt, low) => {      // the lid as a cap of the ball, cut by a line that bends with it
                const X = rx * 1.12, Y = ry * 1.14, bow = lerp(-0.34, 0.3, cov) * ry, s = low ? -1 : 1, yl = s * (-ry + 2 * ry * cov), at = (u) => yl + tilt * u * ry + s * bow * (1 - u * u);
                const side = (sg) => { const v = clamp(at(sg) / Y, -0.93, 0.93); return [sg * X * Math.sqrt(1 - v * v), v * Y]; }, a = side(-1), b = side(1), A0 = Math.atan2(a[1] / Y, a[0] / X), A1 = Math.atan2(b[1] / Y, b[0] / X), out = [[a[0], a[1], 1]];
                let from = A0, to = A1; if (!low) { if (from > 0) from -= Math.PI * 2; } else { if (from < 0) from += Math.PI * 2; if (to > from) to -= Math.PI * 2; }
                for (let i = 1; i < 7; i++) { const q = lerp(from, to, i / 7); out.push([Math.cos(q) * X, Math.sin(q) * Y]); } out.push([b[0], b[1], 1]);
                for (const u of [0.55, 0, -0.55]) out.push([u * X * 0.98, at(u)]);
                return out.map(([p, q, k]) => { const C = Math.cos(e.rot ?? 0), Q = Math.sin(e.rot ?? 0); return [x + p * C - q * Q, y + p * Q + q * C, k]; });
            };
            const cov = lerp(clamp((e.lid ?? 0.25) - wide, 0.05, 1), 0.86, B), low = lerp((e.low ?? 0) + 0.13 * smile, lit ? 0 : 0.1, B);
            if (low > 0.03) f(lid(low, -(e.lowTilt ?? 0), true), mix(S.lid, S.warm, 0.25), [E(ry * 0.9, S.warm, 0.95, 5), { edge: [0, -1.6], blur: 0.8, color: '#4a2430', a: 0.75 }], { local: S.local, grain: 0.12, fade: lit ? [x, y + ry * 1.14, x, y + ry * 0.92] : null });
            if (lit) {
                lidShade(g, K.clip, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 + 0.76 * i / 8); return place([rx * 1.02 * Math.cos(a), ry * (1.04 * Math.sin(a) + 0.24 * B)]); }), ry);
                g.save(); if (tuck) g.clip(shape(K.clip)); offNose(g, K.hide); line(g, lash.slice(from), clamp(ry * 0.13, 2, 2.8), '#24121a', 0.95, 0.4, 0.2); g.restore();
            } else f(lid(cov, (e.tilt ?? 0) * (1 - B), false), S.lid, [E(rx * 0.95, mix(S.warm, S.lid, 0.12), 0.95, 5), { edge: [0, Math.max(1.6, ry * 0.085)], blur: 0.8, color: '#24121a', a: 0.95 }], { local: mix(S.local, '#a06a60', 0.35), grain: 0.12, fade: lit ? [x, y - ry * 1.14, x, y - ry * 0.7] : null });
        };
        // the nose: no line round it; its root is the face, the lamp takes one side, the shade the other
        K.nose = (pts, o) => {
            const k = o.k ?? 26, [a, b, e, q] = o.fade;
            f(pts, S.base, [
                { grad: [a, b, o.tip[0], o.tip[1], [[0, S.nose[0] + '00'], [0.35, S.nose[0]], [1, S.nose[1]]]], a: lerp(0.4, 1, w) },
                E(k * 1.15, mix(S.hot, S.blood, 0.3), 1, k * 0.32), E(k * 0.46, S.hot, 0.95, k * 0.2),
                { edge: [-(w > 0.2 ? d[0] : -c[0]) * k * 0.75, k * 0.12], blur: k * 0.3, color: '#7c3344', a: 0.85, mode: 'multiply' },
                d[1] < 0.35 && { edge: [0, k * 0.42], blur: k * 0.22, color: '#7c3344', a: 0.55, mode: 'multiply' }, ...(o.more ?? []),
                E(2.6, '#fff0c8', 0.95, 0.8), { edge: [c[0] * 2, c[1] * 2], blur: 0.9, color: '#9a8fd0', a: 0.45 * cool },
            ], { local: mix(S.local, S.blood, 0.28), grain: 0.16, fade: lit ? [a, b, e, q] : null });
            if (!lit) return;
            if (o.wing) line(g, o.wing, 2, '#5a1f2c', 0.7, 0.5, 0);
            if (o.hole) { g.fillStyle = '#43141f'; g.fill(shape(o.hole)); }
        };
        // hair, beards, brows: a mass with an edge and a few strands
        K.hair = (pts, H, o = {}) => f(pts, H.base, [E(o.k ?? 22, H.mid, 0.9, (o.k ?? 22) * 0.45, { spray: 0.3 }), E((o.k ?? 22) * 0.45, H.warm, 1, (o.k ?? 22) * 0.2, { spray: 0.2 }), ...(o.more ?? []), o.strands && { paint: o.strands, a: o.sa ?? 0.8 }, E(2, H.hot, 0.8, 0.8), { edge: [c[0] * 2.4, c[1] * 2.4], blur: 0.9, color: H.cool, a: 0.8 * cool }], { local: H.local, grain: 0.13, ...o.opt });
        // a brow lies on the face: a soft shade under it, then its own mass and hairs. o.up: how much of h.brow it takes
        K.brow = (face, pts, H, o = {}) => {
            const dy = (h.brow ?? 0) * (o.up ?? 1) - (h.mouth === 'o' ? 4 : 0), q = shift(pts, 0, dy);
            if (lit && face) { g.save(); g.clip(shape(face)); g.filter = `blur(${2.4 * Math.hypot(g.getTransform().a, g.getTransform().b)}px)`; g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.6; g.fillStyle = '#7c3f4a'; g.translate(-1, 5); g.fill(shape(q)); g.restore(); }
            K.hair(q, H, { k: o.k ?? 12, more: [{ edge: [0.5, 1.8], blur: 0.9, color: H.deep, a: 0.6 }] });
            if (lit) for (const s of o.hairs ?? []) line(g, shift(s, 0, dy), o.hw ?? 1.3, o.hc ?? H.deep, 0.6, 0.5, 0);
        };
        // lips: { at, w: [left, right], lip: [upper, lower], curve: + = the corners hang, teeth(c), rest }
        K.mouth = (m) => {
            const kind = h.mouth ?? m.rest ?? 'shut', [x, y] = m.at, s = kind === 'smile' ? 1 : 0, A = m.w[0] * (1 + 0.22 * s), Z = m.w[1] * (1 + 0.16 * s), [u, l] = m.lip ?? [5, 8], C = m.curve ?? 0, col = m.col ?? '#a5614f', Y = lerp(0.35, 1, w);
            const under = () => { if (lit) line(g, [[x - A * 0.4, y + l + 9], [x + 1, y + l + 12], [x + Z * 0.55, y + l + 9]], 2, '#a0503f', 0.5, 0.5, 0); };
            const lipL = [{ edge: [-10, -3], blur: 6, color: '#5e2736', a: 0.7, mode: 'multiply' }, E(9, '#f0a07c', 0.9, 3), { edge: [0, -u * 0.9], blur: 2, color: '#6a2c38', a: 0.35, mode: 'multiply' }];
            if (kind === 'shut' || kind === 'smile') {
                const yl = y + C - 7 * s, yr = y + C * 0.7 - 7 * s, mid = y + 3 * s;
                f([[x - A, yl, 1], [x - A * 0.45, mid - u * 0.75], [x - 1, mid - u * 0.6], [x + Z * 0.45, mid - u * 0.8], [x + Z, yr, 1], [x + Z * 0.5, mid + l * 0.8], [x, mid + l], [x - A * 0.5, mid + l * 0.75]], col, lipL, { local: mix(S.local, '#b05a50', 0.45), grain: 0.1 });
                line(g, [[x - A - 3, yl - 1.5 - 3 * s], [x - A * 0.5, lerp(yl, mid, 0.75)], [x, mid + 0.6], [x + Z * 0.55, lerp(yr, mid, 0.7)], [x + Z + 2.5, yr - 1 - 3 * s]], 3, '#3a1420', 0.95, 0.5, 0.05);
                if (lit) { line(g, [[x - A - 5, yl - 7 - 2 * s], [x - A - 8, yl], [x - A - 4, yl + 7]], 1.8, '#6d3038', 0.6, 0.5, 0); under(); }
            } else {
                const p = kind === 'pant' ? 1 : 0, H = lerp(8, 14, p) * (m.open ?? 1), W1 = A * lerp(0.72, 0.96, p), W2 = Z * lerp(0.78, 0.98, p), hole = [[x - W1, y + 1 + C * 0.4, 1], [x - W1 * 0.4, y - H * 0.55], [x + W2 * 0.5, y - H * 0.5], [x + W2, y + C * 0.3, 1], [x + W2 * 0.55, y + H * 0.9], [x - W1 * 0.3, y + H]];
                f([[x - W1 - 5, y + 1 + C * 0.4, 1], [x - W1 * 0.4, y - H * 0.55 - u * 0.8], [x + 1, y - H * 0.5 - u * 0.55], [x + W2 * 0.5, y - H * 0.5 - u * 0.8], [x + W2 + 4, y + C * 0.3, 1], [x + W2 * 0.6, y + H * 0.9 + l * 0.8], [x - W1 * 0.3, y + H + l * 0.85]], col, lipL, { local: mix(S.local, '#b05a50', 0.45), grain: 0.1 });
                f(hole, '#2a0d16', [{ mass: ell(x + 2, y + H * 1.0, W1 * 0.8, H * 0.6), blur: 2, color: '#8a3336', a: 0.9 * Y }, m.teeth && { paint: (q) => m.teeth(q, x, y, H, 0) }], { local: '#1b1b16', grain: 0 });
                if (lit) { line(g, [[x - W1 - 8, y - 6], [x - W1 - 10, y + 2], [x - W1 - 7, y + 9]], 1.7, '#6d3038', 0.55, 0.5, 0); under(); }
            }
            return kind;
        };
        K.folds = (list) => { if (lit) for (const [q, W = 2, a = 0.55, col = '#5a2c3c'] of list) line(g, q, W, col, a, 0.45, 0); };
        // an ear: shell, the hollow, the lobe; blood in it
        K.ear = (pts, inner, o = {}) => {
            K.skin(pts, { u: o.u ?? 44, blood: [[...(o.blood ?? pts[2].slice(0, 2)), 24, 30, 0, 0.75]], shade: [[inner, 0.75, 4, '#7c3648']], opt: o.opt });
            K.folds(o.lines ?? []);
        };
        // cloth of a hat: the common recipe, scaled
        K.fur = (pts, Mt, seed, o) => fur(f, pts, Mt, L, seed, o);
        K.cloth = (pts, Mt, o = {}) => f(pts, Mt.base, F.cloth(L, Mt, { core: 40, lit: 15, rim: 3.4, ...o }), { local: Mt.local, ...o.opt });
        K.snow = (pts) => { if (h.snow) f(pts, '#3f86bd', [E(26, '#ffd9a6', 0.8, 8), { edge: [0, -7], blur: 3, color: '#a5dbf5', a: 0.8, spray: 0.5 }, { edge: [0, 5], blur: 3, color: '#1f5f98', a: 0.8, spray: 0.4 }], { local: '#eef4f8' }); };
        return K;
    }

    // ================================================================= the body's kit
    // arms' joints for the hooks (the same path person() walks)
    function joints(D, q, p) {
        const one = (S0, h, near) => { const A = q.pt(S0), [E, W] = F.ik(A, h.at, D.arm.l[0], D.arm.l[1], h.s ?? 1), a = h.abs ? h.rot ?? 0 : Math.atan2(W[1] - E[1], W[0] - E[0]) + (h.rot ?? 0); return { A, E, W, a, mid: add(W, [Math.cos(a) * 74, Math.sin(a) * 74]), kind: h.kind ?? (near ? 'fist' : 'palm'), h }; };
        return { far: one(D.shF, p.far ?? { at: [150, -640] }, false), near: one(D.shN, p.near ?? { at: [30, -640] }, true) };
    }
    // a point of the skirt's cloth: u 0 back … 1 front, v 0 waist … 1 hem (as in Figure.skirt)
    function skirtAt(D, q, p) {
        const S = p.skirt ?? {}, kl = D.skirt.len / 520, sp = lerp(1, 0.8, 1 - kl), B = q.pt([D.waistW[0], -636]), Fp = q.pt([D.waistW[1], -636]), back = (S.back ?? -0.42) * sp, front = (S.front ?? 0.2) * sp, L0 = (S.len ?? 520) * kl, wi = (S.wind ?? 0.6) * kl, t = p.t ?? 0, R = D.seed ?? 0.4;
        return (u, v, k = 1, c) => { const W = lp(B, Fp, u), a = lerp(back, front, clamp(u)) * (0.5 + 0.5 * v ** 0.8), r = L0 * k * v, lo = wi * v * v * (0.35 + 0.65 * (1 - u)); return [W[0] + Math.sin(a) * r + 13 * lo * Math.sin(t * 5.2 - u * 3.4 + R), W[1] + Math.cos(a) * r + 15 * lo * Math.sin(t * 5.2 + 1.1 - u * 4 + R), c]; };
    }
    const button = (f, [x, y], L, r = 9, col = BRASS) => f(ell(x, y, r * 0.9, r), col, [{ mass: ell(x + L.d[0] * r * 0.7, y + L.d[1] * r * 0.7 - 1, r * 0.6, r * 0.7), blur: r * 0.25, color: mix(col, '#fff0c0', 0.75), a: Math.min(1, 0.25 + L.w) }, { edge: [-r * 0.33, r * 0.33], blur: r * 0.17, color: mix(col, '#1a0c10', 0.75), a: 0.9 }], { local: mix(col, '#ffffff', 0.15) });
    const cloth = (f, pts, Mt, L, o = {}) => f(pts, o.fill ?? Mt.base, F.cloth(L, Mt, { core: 40, ...o }), { local: Mt.local, ...o.opt });
    // a person: D as in Figure.person, plus fit(p, D) → the pose bent to this body, handS, and far/near forearms
    function make(D0) {
        let J = null;
        const D = { ...D0 }, B = F.person({ ...D0,
            hand(f, g, kind, L, o) {
                const far = len(sub(o.at, J.far.W)) < len(sub(o.at, J.near.W)), j = far ? J.far : J.near;
                if (far && !J.farDone) { J.farDone = true; D0.forearm?.(f, g, j, L, true); }
                (D0.mitt ?? F.mitt)(f, g, kind, L, { ...o, s: 0.96 * (D0.handS ?? 1), cw: D0.cuffW ?? 1 }, j, far);
            },
            behind(f, g, q, L, p) { J = joints(B.D, q, p); p.J = J; D0.behind?.(f, g, q, L, p); },
            over(f, g, q, L, p) { D0.over?.call(this, f, g, q, L, p); if (D0.throat) { D0.collarBack?.call(this, f, g, q, L, p); throat(f, g, q, this, p, L, D0.throat); } },
            front(f, g, q, L, p) { D0.front?.(f, g, q, L, p); if (p._tool) { p._tool(g, J.far.mid, J.near.mid); B.D.hand(f, g, J.far.kind, L, { at: J.far.W, rot: J.far.a, fy: p.far.fy ?? 1, M: B.D.arm.mitt, cuff: B.D.arm.cuff }); } },
            near(f, g, q, L, p) { D0.forearm?.(f, g, J.near, L, false); D0.near?.(f, g, q, L, p); },
        });
        return { ...B, head: D0.head, pose(g, p = {}, mode = 'lit') {
            let q = { waist: [-17, -632], neck: [58, -950], near: { at: [30, -640] }, far: { at: [150, -640] }, ...p, head: { ...p.head } };
            q.near = { ...q.near }; q.far = { ...q.far }; if (q.tool) { q._tool = q.tool; q.tool = null; }
            q = D0.fit?.(q, B.D) ?? q; if (D0.throat) q.head.neck = false; if (q._tool) grip(q, B.D); return B.pose(g, q, mode);
        } };
    }
    // two hands on one handle: short arms and wide bodies bend to it; the hands never lose their distance, or the shovel would turn round
    function grip(p, D) {
        const n0 = p.neck; for (let i = 0; i < 24; i++) {
            const Q = F.spine(p.waist, p.neck, p.bulge ?? -4).pt, R = 0.96 * (D.arm.l[0] + D.arm.l[1]); let c = [0, 0];
            for (const [h, s0] of [[p.far, D.shF], [p.near, D.shN]]) { const S = Q(s0), d = sub(h.at, S), l = Math.hypot(d[0], d[1]); if (l > R) { const k = (R - l) / l; if (Math.hypot(...c) < l - R) c = [d[0] * k, d[1] * k]; } }
            if (Math.hypot(...c) < 1) break;
            const bend = Math.hypot(p.neck[0] - n0[0], p.neck[1] - n0[1]) < 110 ? 0.6 : 0;
            p.neck = [p.neck[0] - c[0] * bend, p.neck[1] - c[1] * bend * 0.7]; p.waist = [p.waist[0] - c[0] * bend * 0.12, p.waist[1] - c[1] * bend * 0.3];
            for (const h of [p.far, p.near]) h.at = [h.at[0] + c[0] * (1 - bend), h.at[1] + c[1] * (1 - bend)];
        }
    }
    // the arm that carries a lantern: elbow down and close, the forearm rising outwards, so that the lamp hangs clear
    // of it. Placed from the person's own shoulder; `up` (0 hip … 1 the face) is read from the act. p.far.exact: leave it
    const carry = (p, D, o = {}) => {
        const h = p.far; if (!h.hold || h.exact || p._tool || (p.lower ?? 'stand') !== 'stand') return;
        const S = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(D.shF), R = D.arm.l[0] + D.arm.l[1], up = clamp((h.at[1] + 640) / -320, -0.2, 1.1);
        h.at = [S[0] + R * lerp(o.lo?.[0] ?? 0.42, o.hi?.[0] ?? 0.66, up), S[1] + R * lerp(o.lo?.[1] ?? 0.4, o.hi?.[1] ?? -0.2, up)]; h.s = 1; h.rot = lerp(0.1, o.rot ?? 0.3, up);
    };
    // the jacket over the near shoulder down to the seam of the sleeve, so that arm and chest are one garment.
    // o: neck, chest: points of the trunk's frame (neck: from the nape outwards; chest: from below up to the neck), k: how far down the arm
    const cap = (f, g, q, D, j, Mt, L, o) => {
        const u = unit(sub(j.E, j.A)), chest = u[0] > 0.12 ? [] : o.chest.map((p) => q.pt(p)), n0 = [-u[1], u[0]], n = n0[0] < 0 ? n0 : mul2(n0, -1), w = D.arm.w[0] * (o.w ?? 1.06) * (chest.length ? 1 : 0.94), e = lp(j.A, j.E, o.k ?? 0.42), at = (a, b, c) => [...add(add(j.A, n, a), u, b), c], a = [...add(e, n, w * 0.98), 1], b = [...add(e, n, -w * 0.96), 1];
        cloth(f, [...o.neck.map((p) => q.pt(p)), at(w * 0.42, -w * 0.94), at(w * 1.0, -w * 0.12), a, add(e, u, w * 0.16), b, ...chest], Mt, L, { fill: mix(Mt.base, Mt.warm, 0.05), core: w * 0.8, lit: w * 0.34, rim: o.rim ?? 3.2, more: [chest.length && mul([b, ...(chest.length ? chest : [q.pt(o.neck[0])]), at(-w * 0.2, w * 0.2), lp(a, b, 0.62)], 0.45, w * 0.16)] });
        if (f.lit) for (let i = 1; i < 12; i++) { const c = add(lp(a, b, i / 12), u, w * 0.16 * Math.sin(i / 12 * 3.14) - 9); line(g, [add(c, n, 4), add(c, n, -4)], 2, i > 7 ? Mt.hot : Mt.cool, 0.5, 0.5, 0.5); }
    };
    // A NECK COMES OUT OF THE MIDDLE OF ITS COLLAR. It belongs to the trunk, not to the head: it is born at `root` (the trunk's
    // frame), goes up as the trunk does, and enters the jaw at `top` (the head's frame) as the head is turned, wherever the pose
    // has put both. Drawn after the trunk and the back of the collar, before the head; the front of the collar comes later.
    // o: { root, top, w: [foot, middle, jaw], S: skin, apple: how far the Adam's apple sticks out }
    const onHead = (q, D, p) => { const H = p.head ?? {}, r = (H.rot ?? -0.05) + Math.atan2(p.neck[0] - p.waist[0], p.waist[1] - p.neck[1]) * 0.45, c = Math.cos(r), d = Math.sin(r), C = q.pt(D.headAt), s = D.headS ?? 1; return ([x, y]) => { const X = (H.turn ?? 1) < 0 ? -14 - x * s : x * s, Y = y * s; return [C[0] + X * c - Y * d, C[1] + X * d + Y * c]; }; };
    function throat(f, g, q, D, p, L, o) {
        const H = p.head ?? {}, hd = onHead(q, D, p), sg = (H.turn ?? 1) < 0 ? -1 : 1;
        const a = q.pt(o.root).slice(0, 2), b = hd(o.top), l = len(sub(b, a)), ta = q.at(1).t, tb = unit(sub(hd([o.top[0], o.top[1] - 10]), b)), p1 = add(a, ta, l * 0.42), p2 = add(b, tb, -l * 0.4), B = (u) => { const v = 1 - u; return [0, 1].map((i) => v * v * v * a[i] + 3 * v * v * u * p1[i] + 3 * v * u * u * p2[i] + u * u * u * b[i]); };
        const at = (u, k) => { const m = B(u), t = unit(sub(B(Math.min(1, u + 0.03)), B(Math.max(0, u - 0.03)))); return add(m, [-t[1], t[0]], k * sg); }, W = (u) => (u < 0.5 ? lerp(o.w[0], o.w[1], smooth(0, 0.5, u)) : lerp(o.w[1], o.w[2], smooth(0.5, 1, u))), U = [0, 0.18, 0.4, 0.62, 0.82, 1], ap = o.apple ?? 0;
        const front = [[0, 0], [0.16, 0], ...(ap ? [[0.3, 0.1], [0.4, 0.75], [0.5, 1], [0.6, 0.45], [0.68, 0]] : [[0.4, 0], [0.62, 0]]), [0.84, 0], [1, 0]].map(([u, k]) => at(u, W(u) + ap * k));
        const K = kit(g, { ...H, L, t: p.t }, f.mode, o.S), z = [...U.map((u) => at(u, -W(u))), ...front.reverse()]; z[0] = [...z[0], 1]; z[z.length - 1] = [...z[z.length - 1], 1];
        K.skin(z, { u: o.w[0] * 2.7, shade: [[[at(1.04, -60), at(1.04, 60), at(0.66, 44), at(0.74, 8), at(0.6, -10), at(0.62, -50)], 0.85, 8], [[at(-0.04, -60), at(-0.04, 60), at(0.12, 40), at(0.17, 0), at(0.12, -40)], 0.55, 7]], blood: ap ? [[...at(0.5, o.w[1] * 0.6), 13, 12, 0, 0.5]] : [], more: [mul([at(0.9, -o.w[2] * 0.42), at(0.5, -o.w[1] * 0.24), at(0.04, -o.w[0] * 0.3), at(0.04, -o.w[0] * 0.02), at(0.5, 0)], 0.5, 4, '#6d3f56'), mul([at(0.92, o.w[2] * 0.3), at(0.5, o.w[1] * 0.42), at(0.04, o.w[0] * 0.24), at(0.04, o.w[0] * 0.44), at(0.5, o.w[1] * 0.62)], 0.34, 4, '#6d3f56')] });
    }
    // cloth of the shoulder that lies over the first part of an arm: j a joint of p.J, k how far down it, w half its width
    const stub = (f, j, Mt, L, w, k, o = {}) => { const u = unit(sub(j.E, j.A)), n = [-u[1], u[0]], l = len(sub(j.E, j.A)) * k, at = (a, b, c) => [...add(add(j.A, n, a), u, b), c]; cloth(f, [at(-w * 0.7, -w * 0.62), at(0, -w * 0.94), at(w * 0.7, -w * 0.62), at(w, 0), at(w * 1.08, l, 1), at(w * 0.36, l + w * 0.2), at(-w * 0.36, l + w * 0.12), at(-w * 1.08, l, 1), at(-w, 0)], Mt, L, { core: w * 0.8, lit: w * 0.36, ...o, opt: { fade: f.lit ? [...at(0, -w * 0.9).slice(0, 2), ...at(0, -w * 0.05).slice(0, 2)] : null, ...o.opt } }); };
    const mul2 = (a, k) => [a[0] * k, a[1] * k];
    // a clip that is two shapes together, whichever way round each was drawn
    const both = (A, B) => { const turn = (z) => z.reduce((s, p, i) => { const r = z[(i + 1) % z.length]; return s + p[0] * r[1] - r[0] * p[1]; }, 0) < 0 ? [...z].reverse() : z, c = new Path2D(); c.addPath(shape(turn(A))); c.addPath(shape(turn(B))); return c; };
    // where the near sleeve is born: the round end of the arm must not show through as a ball on the chest
    const seam = (f, g, q, D, j, Mt, L) => {
        if (!f.lit) return; const u = unit(sub(j.E, j.A)), w = D.arm.w[0], c = add(j.A, u, -w * 0.42);
        g.save(); g.clip(shape(q(D.torso))); P.form(g, ell(c[0], c[1], w * 1.08, w * 1.2, Math.atan2(u[1], u[0])), { fill: mix(Mt.base, Mt.deep, 0.25), layers: [{ edge: [L.c[0] * w * 0.9, L.c[1] * w * 0.9], blur: w * 0.5, color: Mt.soft, a: 0.35 * L.cool, spray: 0.4 }], soft: w * 0.16, grain: 0.2, dot: 0.62, fade: [...add(j.A, u, w * 0.62), ...add(j.A, u, -w * 0.1)] }); g.restore();
    };
    // standing about with nothing in the far hand: the arm hangs. (the act leaves it out, waiting for a lamp)
    const rest = (p, D, x = 0.2, y = 0.84) => { const h = p.far; if (h.hold || p._tool || !stands(p) || h.kind !== 'palm' || h.at[1] < -760) return; const S = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(D.shF), R = D.arm.l[0] + D.arm.l[1]; p.far = { ...h, at: [S[0] + R * x, S[1] + R * y], s: 1, kind: 'hang', rot: -0.12 }; };
    // is the near hand idle (standing, no swing), so that each one can put it where they always put it?
    const idle = (p) => stands(p) && !p._tool && p.near.kind === 'hang' && p.near.rot === undefined && !p.near.hold;
    const own = (p, x, y, o = {}) => { p.near = { at: F.spine(p.waist, p.neck, p.bulge ?? -4).pt([x, y]).slice(0, 2), s: 1, kind: 'fist', ...o }; };
    const mv = (h, x, y = 0) => { h.at = [h.at[0] + x, h.at[1] + y]; };
    const stands = (p) => (p.lower ?? 'stand') === 'stand';
    const widen = (p, x) => { if (p.feet && stands(p)) p.feet = [[p.feet[0][0] - x, p.feet[0][1], p.feet[0][2]], [p.feet[1][0] + x, p.feet[1][1], p.feet[1][2]]]; };
    const bell = (p, b, fr) => { if (p.skirt) p.skirt = { ...p.skirt, back: p.skirt.back * b[0] + b[1], front: p.skirt.front * fr[0] + fr[1] }; };

    // a knee that comes forward carries the skirt with it: nobody's leg is seen in front of their skirt
    const cover = (p, D) => { if (!stands(p) || !p.feet) return; const S = p.skirt ??= {}, q = F.spine(p.waist, p.neck, p.bulge ?? -4), hip = q.pt([-10, -590]), A = q.pt([D.waistW[1], -636]), kl = D.skirt.len / 520, sp = lerp(1, 0.8, 1 - kl); let need = (S.front ?? 0.2) * sp; p.feet.forEach(([x, y, r = 0], i) => { const K = F.ik([hip[0] + (i ? 22 : -16), hip[1]], [x + Math.sin(r) * 58, y - Math.cos(r) * 58], 292, 262, -1)[0], v = clamp((K[1] - A[1]) / ((S.len ?? 520) * kl), 0.2, 1); need = Math.max(need, Math.atan2(K[0] + D.leg.w[1] + 12 - A[0], K[1] - A[1]) / (0.5 + 0.5 * v ** 0.8)); }); p.skirt = { ...S, front: need / sp }; };
    // seated, a skirt is one cloth: over the lap, round the knee and down to the shins all along the bench. No trouser legs.
    // Returns the points an apron needs, or null when nobody is sitting.
    const lap = (f, g, q, L, p, D, Mt) => {
        if (p.lower !== 'sit') return null;
        const wb = q.pt([D.waistW[0] - 2, -642]).slice(0, 2), wf = q.pt([D.waistW[1] + 2, -642]).slice(0, 2), hip = q.pt([-10, -566]), k = p.knee ?? [hip[0] + 268, hip[1] - 6], seat = p.seat ?? hip[1] + 66, hem = Math.min(-120, (p.feet?.[0]?.[1] ?? 0) - 128), a = [wb[0] - 58, Math.max(hem - 20, seat + 196)], b = [k[0] + 70, hem + 6], n = 5, c = (u) => lp(a, b, u), hems = [];
        for (let i = 0; i <= n; i++) { hems.push([...c(i / n), 1]); if (i < n) { const m = c((i + 0.52) / n); hems.push([m[0], m[1] + 15 + 5 * Math.sin(i * 2.3)]); } }
        const top = (u) => [lerp(wb[0] + 26, k[0] - 6, u), seat - 26 + 14 * u], fold = (i, w, h) => { const u = i / n, t = top(u ** 0.8), e = c(u); return [[t[0] - 3, t[1] + h], [lerp(t[0], e[0], 0.5) - w * 0.7, lerp(t[1], e[1], 0.5)], [e[0] - w, e[1] + 24], [e[0] + w * 0.35, e[1] + 24], [lerp(t[0], e[0], 0.5) + w * 0.1, lerp(t[1], e[1], 0.5)]]; };
        cloth(f, [[...wb, 1], [wb[0] - 26, wb[1] + 50], [wb[0] - 42, seat], [wb[0] - 46, lerp(seat, hem, 0.5)], ...hems, [k[0] + 60, k[1] + 104], [k[0] + 50, k[1] + 4], [k[0] + 2, k[1] - 48], [lerp(wf[0], k[0], 0.4), k[1] - 58], [...wf, 1]], Mt, L, { core: 60, lit: 26, more: [
            mul([[wb[0] - 60, seat + 16], [lerp(wb[0], k[0], 0.5), seat + 2], [k[0] - 40, seat + 26], [k[0] - 56, seat + 96], [lerp(wb[0], k[0], 0.4), seat + 84], [wb[0] - 60, seat + 90]], 0.55, 18),
            mul([wb, [wb[0] + 60, wb[1] + 26], [lerp(wb[0], k[0], 0.55), seat - 30], [wb[0] + 30, seat - 4], [wb[0] - 30, wb[1] + 60]], 0.5, 14),
            ...[1, 2, 3, 4].map((i) => mul(fold(i, 20 + 3 * (i % 2), 26 + 12 * (i % 3)), 0.72, 7)),
            { paint: (cx) => { for (const i of [1, 2, 3, 4]) { const F2 = fold(i, 20, 34); line(cx, [add(F2[0], [7, 6]), add(F2[4], [9, 0]), add(F2[3], [6, 0])], 2.4, mix(Mt.mid ?? Mt.base, Mt.warm ?? Mt.local, 0.5), 0.4, 0.3, 0.3); } } }] });
        return { wb, wf, k, seat, hem };
    };
    const N = {}; const PROPS = {};
    // ================================================================= the baker
    // A bell. Everything about her is enormous but her head, her feet and her patience; she came as she
    // was, sleeves rolled, in the oven's mitts, with a sheepskin thrown over the apron.
    {
        const S = SKIN.baker, HAIR = { ...M('#33303f'), local: '#6e6a74', mid: '#6a5a62', warm: '#a88a80', hot: '#f0d6be', cool: '#8fa8d8', deep: '#191826' }, SKIRT = M('#3a2430', { local: '#6d4650' }), HIDE = M('#4a3322', { local: '#9a7650', mid: '#80563a', warm: '#b98552', hot: '#ffd79a' }), SHIRT = M('#33415f', { local: '#8b98b0', warm: '#c79a7c', hot: '#ffdcae' }), COAT = M('#2b3853', { local: '#76839c', warm: '#b08a72', hot: '#ffdcae' }), OVEN = { base: '#7a4a30', local: '#c07a48', deep: '#3a2224', mid: '#a5623a', warm: '#d58a4e', hot: '#ffdca4', soft: '#6a5876', cool: '#b3a8c0' };
        const face = [[-46, -196], [0, -206], [44, -198], [56, -172], [57, -146], [68, -116], [80, -78], [72, -38], [44, -10], [8, 1], [-34, -5], [-68, -30], [-84, -68], [-78, -108], [-62, -140], [-56, -172]];
        const chins = [[-78, -56], [-74, -14], [-46, 22], [4, 40], [52, 26], [80, -14], [78, -52], [10, -30]];
        const nose = [[17, -146], [20, -128], [13, -114], [11, -100], [20, -89], [36, -86], [53, -92], [61, -106], [57, -119], [46, -125], [38, -131], [31, -148]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K;
            K.skin(chins, { u: 90, shade: [[[[-90, -70], [90, -60], [74, -8], [40, 14], [-10, 18], [-60, 0]], 0.8, 8]], blood: [[-40, 0, 30, 16, 0, 0.5]] });
            K.skin(face, { nose, u: 120, blood: [[-34, -78, 38, 30, 0.2, 0.75], [66, -80, 16, 26, 0, 0.6]], shade: [
                [[[-80, -230], [90, -230], [78, -176], [30, -184], [-20, -180], [-52, -160], [-60, -130], [-80, -130]], 0.85, 7],
                [[[-70, -40], [-40, -44], [-22, -26], [-30, -4], [-70, -6]], 0.45, 9, '#6d3f56'], [[[6, -30], [26, -26], [44, -30], [36, -20], [14, -20]], 0.6, 4, '#8a4650']],
                more: [{ paint: (c) => { const r = Motion.rng('flour'); c.fillStyle = '#fff4e2'; for (let i = 0; i < 170; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 25; dot(c, -46 + Math.cos(a) * q * 1.2, -64 + Math.sin(a) * q * 0.5 - 0.35 * Math.cos(a) * q, 0.5 + 0.9 * r()); } line(c, [[-70, -52], [-46, -62], [-20, -76]], 17, '#fff4e2', 0.35, 0.5, 0.1); }, a: 0.6, blur: 0.5 }] });
            const ear = [[-58, -138], [-72, -150], [-88, -144], [-92, -122], [-80, -98], [-66, -96], [-58, -110]];
            K.ear(ear, [[-66, -134], [-80, -138], [-84, -122], [-74, -106], [-68, -114], [-72, -124]], { lines: [[[[-68, -138], [-82, -140], [-84, -122], [-76, -106]], 2, 0.6]] });
            f([[-73, -94, 1], [-66, -80], [-68, -68], [-76, -66], [-81, -72], [-79, -84]], '#8a2c24', [K.E(9, '#ff9a62', 0.9, 3), { edge: [-2, -2], blur: 1, color: '#e8a0a0', a: 0.6 }], { local: '#b0483a' });      // coral, for Christmas Eve
            K.socket(face, [[-2, -134, 22, 18], [46, -134, 13, 17]]);
            K.beside(nose, () => K.eye({ c: [46, -132], r: [10, 12.5], p: [2.4, 0], pr: [4.2, 6], lid: 0.38, tilt: -0.24, low: 0.14 }));
            K.eye({ c: [0, -131], r: [15.5, 13.5], p: [4, 0], pr: [4.8, 6.4], lid: 0.38, tilt: 0.24, low: 0.14, near: true });
            if (lit && !(h.blink > 0.6)) for (const q of [[[-14, -137], [-20, -141], [-26, -141]], [[-15, -134], [-21, -136], [-27, -134]], [[55, -136], [59, -139], [63, -139]]]) line(g, q, 2, '#24121a', 0.9, 0.3, 0);      // lashes
            K.folds([[[[-20, -112], [-6, -106], [10, -111]], 2.2, 0.6], [[[-24, -122], [-34, -126], [-41, -132]], 1.6, 0.5], [[[-24, -116], [-34, -115], [-42, -118]], 1.5, 0.45], [[[8, -92], [-8, -80], [-16, -62], [-12, -44]], 2.6, 0.6], [[[60, -92], [66, -76], [62, -58]], 1.8, 0.5, '#b0583a'], [[[14, -152], [18, -160], [16, -168]], 2.2, 0.5]]);
            K.brow(face, [[-30, -154, 1], [-20, -164], [-5, -166], [13, -156, 1], [14, -152, 1], [-3, -160], [-18, -158]], HAIR, { k: 7 });
            K.brow(face, [[34, -154, 1], [42, -163], [53, -165], [61, -156, 1], [53, -159], [43, -157], [35, -150, 1]], HAIR, { k: 7 });
            K.mouth({ at: [26, -52], w: [19, 16], lip: [8, 9], curve: 3, col: '#9c3f3c', teeth: (c, x, y, H) => { c.fillStyle = '#e8dcc8'; c.fill(shape([[x - 12, y - H], [x + 14, y - H], [x + 12, y - H * 0.2], [x - 10, y - H * 0.15]])); } });
            K.folds([[[[-6, -10], [18, -5], [44, -14]], 2.2, 0.45, '#8a4650']]);
            K.nose(nose, { fade: [24, -146, 28, -122], tip: [46, -96], k: 21, wing: [[9, -110], [8, -99], [14, -89], [22, -86]], hole: [[22, -86, 1], [28, -90], [35, -88], [38, -83, 1], [30, -83]] });
            // black hair going grey, parted in the middle, pulled over the ears like two curtains
            const veil = (sd, u, r) => (sd ? [[22, -204 + 4 * u], [-8 - 10 * u, -196 + 8 * u], [-40 - 8 * u, -172 + 10 * u], [-56 - 6 * u, -138 + 10 * u]] : [[24, -204 + 4 * u], [44 + 4 * u, -194 + 6 * u], [56 + 2 * u, -176 + 6 * u]]);
            K.hair([[24, -210, 1], [44, -208], [60, -190], [62, -164, 1], [54, -178], [42, -188], [24, -193, 1]], HAIR, { k: 12, strands: (c) => hairs(c, 'bk3', 8, (u, r) => veil(0, r() * 1.4, r), ['#b0a4ac', '#15131f'], { w: 1.8 }) });
            K.hair([[25, -194, 1], [2, -188], [-22, -176], [-38, -156], [-46, -128], [-54, -118, 1], [-68, -134], [-72, -164], [-62, -192], [-30, -210], [22, -212, 1]], HAIR, { k: 16, strands: (c) => hairs(c, 'bk4', 22, (u, r) => veil(1, r() * 2 - 0.4, r), ['#b8acb2', '#15131f', '#8a8494'], { w: 2 }) });
            if (h.hat !== false) {
                // a flour cloth knotted over the forehead, its two ends up like a hare's: she tied it at four this morning
                const check = { paint: (c) => { for (let i = 0; i < 9; i++) { line(c, [[-96 + i * 21, -180], [-84 + i * 19, -226], [-60 + i * 15, -274]], 5, '#3f5f96', 0.45, 0.5, 0.8); } for (let j = 0; j < 5; j++) line(c, [[-100, -186 - j * 20], [-20, -202 - j * 20], [76, -196 - j * 18]], 5, '#3f5f96', 0.45, 0.5, 0.8); }, a: 0.8 };
                K.cloth([[-68, -150, 1], [-90, -178], [-92, -216], [-70, -250], [-26, -266], [24, -262], [58, -238], [68, -206], [64, -178, 1], [44, -200], [18, -208], [-22, -204], [-50, -186]], LINEN, { core: 46, lit: 20, more: [check, mul([[-70, -146], [-96, -180], [-70, -200], [-20, -214], [30, -216], [70, -186], [50, -190], [10, -200], [-40, -188]], 0.45, 7), mul([[30, -262], [0, -240], [-50, -224], [-70, -190], [-50, -196], [-10, -218], [30, -228]], 0.4, 7)] });
                K.cloth([[24, -220, 1], [4, -232], [-18, -252], [-34, -282, 1], [-8, -280], [16, -262], [34, -234, 1]], LINEN, { core: 20, lit: 9, more: [mul([[30, -218], [4, -240], [-30, -280], [-4, -252], [28, -228]], 0.6, 3)] });
                K.cloth([[36, -234, 1], [46, -258], [66, -272], [92, -270, 1], [78, -250], [62, -232], [42, -220, 1]], LINEN, { core: 20, lit: 9, more: [mul([[36, -222], [56, -246], [88, -268], [64, -240], [44, -216]], 0.5, 3)] });
                K.cloth(ell(34, -226, 15, 13, 0.3), LINEN, { core: 16, lit: 8, more: [mul([[22, -230], [34, -222], [44, -230], [34, -216]], 0.4, 3)] });
                K.snow([[-84, -222, 1], [-66, -258], [-26, -276], [6, -272, 1], [-22, -262], [-62, -240]]);
            } else {
                // the cloth off: a parting, and the plait wound round like a loaf
                K.hair([[-70, -160, 1], [-84, -196], [-66, -232], [-24, -248], [22, -244], [52, -224], [61, -186, 1], [44, -204], [24, -210, 1], [-20, -206], [-52, -186]], HAIR, { strands: (c) => hairs(c, 'bk2', 26, (u, r) => { const x = lerp(-60, 54, u); return [[24, -212 - 10 * r()], [lerp(24, x, 0.6), -232 + 4 * r()], [x, -200 + 14 * r()]]; }, ['#b8acb2', '#15131f', '#8a8494'], { w: 2 }) });
                for (let i = 0; i < 8; i++) { const u = i / 7, x = lerp(-62, 48, u), y = -224 - 24 * Math.sin(u * 3.0); K.hair(ell(x, y, 13, 11, lerp(-1.2, 0.9, u), 8), HAIR, { k: 9, strands: (c) => { for (const k of [-4, 0, 4]) line(c, [[x - 10, y + k + 3], [x, y + k - 2], [x + 10, y + k + 1]], 1.6, k ? '#15131f' : '#b8acb2', 0.7); } }); }
            }
            if (lit) { const s = Math.sin(K.t * 3) * 2; line(g, [[-20, -178], [-32, -160], [-28 + s, -142], [-34 + s, -130]], 1.9, '#cbbfc2', 0.8, 0.3, 0); line(g, [[52, -186], [58, -172], [55 + s, -160]], 1.7, '#f0d6be', 0.7, 0.3, 0); }
        };
        const forearm = (f, g, j, L, far) => {
            const u = unit(sub(j.W, j.E)), T = F.tube(add(j.E, u, 2), lp(j.E, j.W, 0.4), j.W, [46, 51, 35]);
            f(T.pts, FLESH.base, F.cloth(L, FLESH, { core: 58, lit: 24, more: [mul([add(j.E, [-u[1] * 90, u[0] * 90]), add(j.E, [u[1] * 90, -u[0] * 90]), add(add(j.E, u, 34), [u[1] * 80, -u[0] * 80]), add(add(j.E, u, 34), [-u[1] * 80, u[0] * 80])], 0.6, 10, '#5b2f48'),
                { paint: (c) => { const r = Motion.rng('fl' + far); c.fillStyle = '#fff4e2'; for (let i = 0; i < 320; i++) { const v = 0.3 + 0.7 * r() ** 0.45, q = lp(j.E, j.W, v), s = (r() - 0.5) * 84; dot(c, q[0] - u[1] * s, q[1] + u[0] * s, 0.6 + 1.3 * r()); } }, a: 0.42 }] }), { local: FLESH.local });
            // the sleeve, rolled three times
            const n = [-u[1], u[0]], R = (k, w1, w2) => [[...add(add(j.E, u, k), n, w1), 1], add(add(j.E, u, k + 12), n, w1 * 1.08), [...add(add(j.E, u, k + 26), n, w2), 1], add(add(j.E, u, k + 34), n, 0), [...add(add(j.E, u, k + 24), n, -w2), 1], add(add(j.E, u, k + 10), n, -w1 * 1.08), [...add(add(j.E, u, k), n, -w1), 1], add(add(j.E, u, k + 6), n, 0)];
            for (const [k, a, b] of [[-30, 55, 57], [-9, 57, 54]]) cloth(f, R(k, a, b), SHIRT, L, { core: 34, lit: 14, rim: 3.4 });
        };
        const bib = (q, at) => [q.pt([-46, -884, 1]), q.pt([112, -890, 1]), q.pt([176, -760]), ...(at ? [at(0.98, 0.04), at(0.985, 0.4), at(0.97, 0.8, 1, 1), at(0.66, 0.845), at(0.3, 0.80, 1, 1), at(0.32, 0.4), at(0.27, 0.05)] : [q.pt([196, -640, 1]), q.pt([60, -622]), q.pt([-96, -640, 1])]), q.pt([-84, -740])];
        N.baker = make({
            s: 0.93, headS: 0.76, headAt: [34, -944], coat: COAT, handS: 1.16, cuffW: 1.1, head, forearm,
            torso: [[-58, -962], [-138, -924], [-202, -838], [-238, -724], [-246, -604, 1], [-60, -580], [120, -586], [226, -608, 1], [226, -712], [196, -816], [136, -906], [62, -958]],
            shN: [-128, -866], shF: [142, -870], waistW: [-222, 206], arm: { w: [60, 53, 38], l: [230, 222], M: SHIRT, mitt: OVEN, cuff: { ...OVEN, base: '#8a5a38' } },
            skirt: { len: 500, n: 6, M: SKIRT, lining: null }, leg: { w: [34, 28, 24], boot: LEATHER, pts: [[-27, -62, 1], [24, -64, 1], [27, -34], [50, -16], [66, 0], [66, 20, 1], [-32, 20, 1], [-33, -10], [-28, -34]] },
            fit(p, D) { bell(p, [0.62, -0.04], [0.7, 0.06]); carry(p, D, { hi: [0.8, -0.16], lo: [0.62, 0.42] }); rest(p, D, 0.3, 0.74); if (idle(p)) own(p, -168, -652, { rot: 0.2 }); else if (p.near.kind === 'hang' && stands(p)) mv(p.near, -92, 46); else if (p.near.kind === 'hang') mv(p.near, -40); if (p._tool) { mv(p.far, 40); mv(p.near, 40); } p.head.rot = (p.head.rot ?? -0.05) * 0.6; return p; },
            over(f, g, q, L, p) {
                const Lp = lap(f, g, q, L, p, this, SKIRT);
                const at = stands(p) ? skirtAt(this, q, p) : null, b = bib(q, at);
                cloth(f, b, LINEN, L, { core: 90, lit: 34, more: [mul(q([[-120, -700], [240, -720], [240, -660], [60, -634], [-120, -650]]), 0.55, 10),
                    ...(at ? [mul([at(0.5, 0.06), at(0.52, 0.4), at(0.5, 0.86), at(0.58, 0.86), at(0.6, 0.4)], 0.5, 9), mul([at(0.76, 0.05), at(0.78, 0.4), at(0.78, 0.86), at(0.85, 0.86), at(0.83, 0.4)], 0.45, 9), mul([at(0.3, 0.05), at(0.34, 0.4), at(0.32, 0.86), at(0.38, 0.86), at(0.4, 0.4)], 0.5, 9)] : []),
                    { edge: [0, 5], blur: 3, color: '#2e3a58', a: 0.5 }] });
                // the string, sunk into her; a pocket with the wooden scraper
                if (f.lit) { line(g, q([[-100, -646], [40, -628], [200, -650]]), 7, '#46536f', 0.8, 0.5, 0.6); line(g, q([[-100, -650], [40, -632], [200, -654]]), 3, '#f0d2ac', 0.7 * clamp(L.w) + 0.2, 0.7, 0.3); }
                if (Lp) {      // the apron comes over the lap with her and hangs from the knee
                    const { wb, wf, k, hem } = Lp, x0 = lerp(wb[0], wf[0], 0.42);
                    cloth(f, [[x0, wb[1] + 8, 1], [x0 + 60, k[1] + 26], [k[0] - 74, k[1] + 58], [k[0] - 86, lerp(k[1] + 58, hem - 70, 0.55)], [k[0] - 98, hem - 66, 1], [k[0] - 20, hem - 50], [k[0] + 62, hem - 66, 1], [k[0] + 58, k[1] + 100], [k[0] + 50, k[1] + 2], [k[0] + 4, k[1] - 50], [lerp(wf[0], k[0], 0.4), k[1] - 60], [wf[0], wf[1] + 2, 1]], LINEN, L, { core: 50, lit: 24, rim: 3.2, more: [mul([[x0 - 10, wb[1] - 10], [wf[0] + 10, wf[1] - 10], [wf[0], wf[1] + 26], [x0 + 10, wb[1] + 36]], 0.55, 8), mul([[k[0] - 40, k[1] - 10], [k[0] - 20, k[1] + 70], [k[0] - 34, hem - 40], [k[0] - 62, hem - 40], [k[0] - 50, k[1] + 70]], 0.55, 8), mul([[k[0] + 14, k[1] + 30], [k[0] + 20, k[1] + 100], [k[0] + 8, hem - 40], [k[0] - 6, hem - 40], [k[0] + 6, k[1] + 100]], 0.45, 7)] });
                }
                if (at) {
                    f([at(0.55, 0.2, 1, 1), at(0.6, 0.02, 1, 1), at(0.66, 0.02, 1, 1), at(0.62, 0.22, 1, 1)], LEATHER.base, F.cloth(L, LEATHER, { core: 14, lit: 6, rim: 2.4 }), { local: LEATHER.local });
                    cloth(f, [at(0.47, 0.15, 1, 1), at(0.6, 0.165), at(0.72, 0.15, 1, 1), at(0.73, 0.34), at(0.6, 0.39), at(0.47, 0.34)], LINEN, L, { core: 40, lit: 14, rim: 3 });
                }
                // the fleece turned out along the two edges of the sheepskin
                const edge = (pts, w, sd) => cloth(f, curly(ribbon(q(pts), w), 13, 26, sd), FLEECE, L, { core: 34, lit: 14, rim: 3, more: [{ paint: (c) => { const r = Motion.rng(sd), A = q(pts); for (let i = 0; i < 46; i++) { const k = r() * (A.length - 1), j = Math.floor(k), o = lp(A[j], A[Math.min(A.length - 1, j + 1)], k - j), x = o[0] + (r() - 0.5) * 50, y = o[1] + (r() - 0.5) * 30; line(c, [[x - 6, y + 2], [x - 1, y - 5], [x + 5, y], [x + 1, y + 4]], 2.2, r() < 0.5 ? '#3a3850' : '#e8cfa8', 0.5, 0.5, 0.2); } } }] });
                edge([[-60, -944], [-74, -860], [-96, -750], [-122, -610]], 26, 'fz1'); edge([[104, -920], [152, -820], [184, -720], [196, -616]], 17, 'fz2');
            },
            front(f, g, q, L, p) {      // the high side of the fleece is always behind her head
                cloth(f, curly(q((p.head?.turn ?? 1) < 0 ? [[-116, -934], [-88, -952], [-34, -934], [26, -950], [78, -978], [116, -950], [110, -906], [60, -880], [0, -884], [-60, -900], [-104, -912]] : [[-116, -948], [-84, -996], [-30, -978], [30, -942], [84, -962], [116, -950], [110, -906], [60, -880], [0, -884], [-60, -900], [-104, -912]]), 16, 30, 'fzc'), FLEECE, L, { core: 50, lit: 22, more: [mul(q([[-70, -1010], [80, -1000], [76, -940], [30, -926], [-30, -944], [-74, -968]]), 0.6, 10, '#2f3048'), { paint: (c) => { const r = Motion.rng('fzd'); for (let i = 0; i < 60; i++) { const [x, y] = q.pt([lerp(-104, 108, r()), -930 + (r() - 0.5) * 76]); line(c, [[x - 6, y + 2], [x - 1, y - 5], [x + 5, y], [x + 1, y + 4]], 2.2, r() < 0.5 ? '#3a3850' : '#e8cfa8', 0.5, 0.5, 0.2); } } }] });
            },
            // the round of the shoulder, solid, up to the collar: the coat is one from the fleece to the rolled cuff
            near(f, g, q, L, p) {
                const j = p.J.near, u = unit(sub(j.E, j.A)), n = [-u[1], u[0]], at = (a, b, c) => [...add(add(j.A, n, a), u, b), c];
                cloth(f, [at(-61, 84, 1), at(-61, 30), at(-60, -8), at(-42, -44), at(0, -58), at(42, -44), at(60, -8), at(61, 30), at(61, 84, 1)], SHIRT, L, { core: 53, lit: 24, opt: { fade: f.lit ? [...at(0, 80).slice(0, 2), ...at(0, 34).slice(0, 2)] : null } });
            },
        });
    }
    // ================================================================= the postman
    // A nail. He has knocked on every door of the valley and hears badly out of all of them: always a little
    // bent, one flap of the cap lifted. The cape was cut for the postman before him, who was short.
    {
        const S = SKIN.postman, STRAW = { ...M('#6a5a48'), local: '#c9a868', mid: '#9a7048', warm: '#d8a864', hot: '#ffe6b0', cool: '#a8bcd8', deep: '#33283a' }, GREEN = M('#17352c', { local: '#3f6a56', mid: '#5a5a48', warm: '#93885e', glow: '#d0a872', hot: '#f0cc8c', soft: '#27665f' }), CAPE = M('#1d4236', { local: '#4a7a62', mid: '#64664c', warm: '#a39562', glow: '#d8b078', hot: '#f6d494', soft: '#2f766c' }), SLEEVE = M('#1c4034', { local: '#46725c', mid: '#5f6248', warm: '#9c9060', glow: '#d4aa74', hot: '#f2d08e', soft: '#2f7468' }), HAT = M('#3b2a26', { local: '#7d5f4a', mid: '#74503a', warm: '#ac7c50', hot: '#ffd49a' }), FUR = { ...FLEECE, base: '#5f5a62', local: '#bfb09a' }, TROUS = M('#191f30', { local: '#3a4358' }), BAG = M('#472a1a', { local: '#94603a', mid: '#885232', warm: '#c08548', hot: '#ffd898' });
        const face = [[-40, -226], [-4, -240], [34, -232], [48, -204], [45, -174], [51, -146], [43, -106], [35, -70], [31, -38], [22, -12], [4, 0], [-14, -8], [-28, -44], [-40, -98], [-46, -162]];
        const neck = [[-26, -40, 1], [-26, 6], [-32, 56], [-40, 98, 1], [26, 102, 1], [24, 84], [31, 66], [40, 52], [34, 36], [22, 22], [16, -14, 1]];
        const nose = [[11, -186], [14, -156], [9, -130], [4, -112], [9, -100], [24, -97], [44, -92], [58, -80], [70, -70], [84, -73], [90, -88], [83, -110], [66, -134], [46, -158], [36, -174], [30, -190]];
        const flapN = [[-46, -232, 1], [-86, -232], [-128, -206], [-152, -164], [-156, -128], [-138, -118], [-114, -136], [-92, -168], [-66, -190], [-44, -192, 1]];
        // the cap is its own thing: he can take it off (Neighbours.props.postCap)
        const capOn = (K, g, f, lit, tl) => {
                // a leather cap with a stub of a peak; the flap he hears with, tied half up and half forgotten
                K.cloth([[-56, -208], [-66, -244], [-58, -280], [-26, -300], [14, -298], [44, -278], [56, -244], [54, -212], [20, -222], [-20, -218]], HAT, { core: 46, lit: 18, more: [mul([[-70, -220], [60, -222], [56, -236], [10, -238], [-40, -232]], 0.5, 6), mul([[-20, -300], [-30, -262], [-26, -222], [-16, -222], [-18, -262], [-8, -300]], 0.45, 4)] });
                if (lit) for (const s of [[[-12, -298], [-22, -262], [-18, -224]], [[-60, -240], [0, -252], [54, -242]]]) { line(g, s, 2.2, '#1a1016', 0.6, 0.5, 0.3); line(g, shift(s, 2.4, 1), 1.1, '#d8a878', 0.4 * K.w, 0.5, 0.3); }
                K.fur([[-60, -202], [-58, -222], [-20, -232], [24, -234], [56, -224], [58, -208], [24, -215], [-20, -211]], FUR, 'pmf', { len: 10, step: 5, core: 16, lit: 7, w: 3.6, dir: [-0.5, 0.75], rows: 2 });
                K.cloth([[14, -224, 1], [44, -232], [72, -228, 1], [94, -210], [90, -201, 1], [62, -208], [28, -210]], HAT, { core: 18, lit: 8, more: [mul([[14, -230], [40, -232], [56, -220], [24, -212]], 0.5, 4)] });
                const q = rot(flapN, tl, [-46, -212]);
                K.fur(rot([[-52, -198], [-84, -182], [-106, -150], [-126, -122], [-146, -116], [-159, -134], [-153, -168], [-128, -208], [-90, -233], [-54, -233]], tl, [-46, -212]), FUR, 'pmg', { len: 12, step: 5.5, core: 18, lit: 7, w: 3.8, dir: [-0.75, 0.75], rows: 2 });
                K.cloth(rot([[-46, -230, 1], [-86, -226], [-124, -200], [-146, -160], [-148, -132], [-136, -126], [-116, -146], [-94, -178], [-66, -200], [-44, -200, 1]], tl, [-46, -212]), HAT, { core: 24, lit: 8, more: [mul(rot([[-40, -236], [-66, -230], [-74, -196], [-44, -190]], tl, [-46, -212]), 0.6, 6)] });
                if (lit) { const e = q[4], sw = Math.sin(K.t * 3.1 + 1) * 5; line(g, [[e[0] + 6, e[1] - 4], [e[0] - 2 + sw * 0.4, e[1] + 22], [e[0] + 6 + sw, e[1] + 46]], 4, '#5a3a28', 1, 0.5, 0.5); }
                // the badge: a letter
                f([[2, -272, 1], [32, -275, 1], [34, -253, 1], [4, -250, 1]], BRASS, [K.E(12, '#ffe7a8', 1, 4), { edge: [-3, 3], blur: 2, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
                if (lit) line(g, [[4, -270], [19, -259], [31, -273]], 2, '#5a3418', 0.85, 0.5, 0.4);
                K.snow([[-60, -262, 1], [-44, -298], [-8, -312], [32, -302], [52, -274, 1], [30, -286], [-6, -296], [-36, -284]]);
        };
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, hat = h.hat !== false, tl = (h.tail ?? 0) * 0.5 + 0.03 * Math.sin(K.t * 3.1);
            if (hat) {      // the far flap, hanging
                K.cloth([[42, -226, 1], [66, -222], [84, -190], [86, -146], [74, -118], [58, -126], [52, -160], [44, -190, 1]], HAT, { core: 22, lit: 10, more: [mul([[40, -230], [58, -220], [62, -160], [54, -120], [40, -150]], 0.6, 6)] });
            }
            // the neck: two cords and an Adam's apple that goes up and down when he has news
            if (h.neck !== false) K.skin(neck, { u: 74, shade: [[[[-60, -50], [60, -50], [44, 20], [20, 34], [-10, 24], [-50, 40]], 0.9, 9]], blood: [[30, 52, 16, 14, 0, 0.5]], more: [mul([[-4, 20], [2, 60], [-6, 130], [-16, 130], [-10, 60]], 0.45, 5, '#6d3f56'), mul([[24, 66], [40, 58], [38, 74], [26, 92]], 0.6, 4, '#7c3f4a')] });
            if (h.neck !== false) K.folds([[[[12, 34], [18, 70], [14, 120]], 2.2, 0.4]]);
            const ear = [[-40, -164], [-56, -184], [-76, -178], [-82, -152], [-74, -122], [-58, -100], [-44, -98], [-38, -124]];
            K.skin(face, { nose, u: 100, blood: [[-20, -96, 18, 26, 0.1, 0.55], [38, -98, 10, 18, 0, 0.4]], shade: [
                [[[-80, -260], [80, -260], [70, -210], [30, -216], [-10, -214], [-36, -190], [-44, -150], [-60, -150]], 0.9, 7],
                [[[-42, -112], [-26, -92], [-18, -60], [-12, -24], [-26, -10], [-44, -60]], 0.75, 8, '#6d3f56'],        // a cheek with nothing in it
                [[[10, -32], [22, -27], [32, -31], [28, -21], [14, -22]], 0.6, 3.5, '#8a4650']] });
            K.ear(ear, [[-46, -156], [-58, -172], [-72, -166], [-74, -146], [-64, -124], [-56, -120], [-62, -142], [-54, -150]], { lines: [[[[-48, -158], [-60, -174], [-74, -164], [-75, -146], [-66, -124]], 2, 0.6], [[[-50, -140], [-58, -146], [-60, -134], [-52, -126]], 1.8, 0.5]] });
            // straw: what is left of it, down the side
            K.hair([[-46, -210, 1], [-52, -186], [-46, -160], [-44, -132], [-39, -104, 1], [-30, -130], [-28, -160], [-24, -190], [-28, -214, 1]], STRAW, { k: 12, strands: (c) => hairs(c, 'pm', 9, (u) => [[-46 + u * 18, -208], [-46 + u * 14, -160], [-40 + u * 6, -112]], ['#e8c98a', '#3a2c38'], { w: 1.8 }) });
            K.socket(face, [[-8, -164, 26, 31], [41, -166, 14, 27]]);
            K.beside(nose, () => K.eye({ c: [41, -166], r: [13.5, 24], p: [3, 1], pr: [4.4, 7.6], lid: 0.3, tilt: 0.16 }));
            K.eye({ c: [-7, -164], r: [23, 26.5], p: [7, 2], pr: [5.8, 8.6], lid: 0.32, tilt: -0.2, near: true });
            K.folds([[[[-31, -150], [-22, -132], [-6, -127], [10, -134]], 2.4, 0.65], [[[-26, -138], [-12, -120], [4, -120]], 1.7, 0.45], [[[36, -140], [42, -136], [50, -140]], 1.7, 0.6, '#8a3f34'], [[[0, -104], [-10, -86], [-10, -62], [-2, -46]], 2.2, 0.6], [[[36, -86], [38, -70], [34, -56]], 1.6, 0.5, '#b0583a'], [[[-36, -166], [-42, -172]], 1.4, 0.5], [[[-36, -158], [-43, -160]], 1.4, 0.5]]);
            // brows: thin, straw, climbing to the middle: always sorry to disturb
            K.brow(face, [[-36, -192, 1], [-22, -202], [-4, -209], [10, -213, 1], [12, -206, 1], [-2, -201], [-18, -194], [-30, -187, 1]], STRAW, { k: 9, hairs: [[[-26, -194], [-14, -200], [-4, -205]]] });
            K.brow(face, [[29, -207, 1], [40, -207], [51, -198, 1], [50, -192, 1], [40, -199], [30, -200, 1]], STRAW, { k: 9 });
            K.mouth({ at: [18, -47], w: [15, 13], lip: [5, 7], curve: 3, open: 0.9 });
            K.nose(nose, { fade: [20, -186, 26, -152], tip: [76, -84], k: 24, wing: [[8, -118], [5, -108], [10, -101], [20, -99]], hole: [[26, -97, 1], [34, -101], [44, -98], [50, -89, 1], [38, -92]], more: [{ mass: [[28, -186], [44, -160], [62, -138], [56, -134], [38, -152], [26, -170]], blur: 5, color: S.hot, a: 0.5 * K.w }] });
            if (lit) { const s = 0.6 + 0.4 * Math.sin(K.t * 1.7); g.save(); g.fillStyle = '#cfe6f6'; g.globalAlpha = 0.85; g.fill(shape([[74, -71, 1], [79.5, -63 + 2 * s], [76, -57 + 3 * s], [72, -62 + 2 * s]])); g.restore(); dot(g, 74.6, -63 + 2 * s, 1.2, 1.8, 0, '#ffffff'); }     // the drop
            if (hat) {
                capOn(K, g, f, lit, tl);
            } else {
                // bare: a long bald egg, three hairs combed across with water
                K.skin([[-48, -186, 1], [-56, -220], [-42, -258], [-8, -276], [28, -264], [47, -230], [48, -200, 1], [30, -214], [0, -216], [-28, -206]], { u: 90, opt: { fade: lit ? [0, -192, 0, -222] : null } });
                K.hair([[-42, -190, 1], [-56, -196], [-66, -216], [-62, -240, 1], [-54, -236], [-52, -254, 1], [-40, -232], [-34, -206, 1]], STRAW, { k: 10, strands: (c) => hairs(c, 'pmb', 10, (u) => [[-38 - u * 8, -196 - u * 8], [-50 - u * 6, -214], [-60 + u * 14, -236 + u * 8]], ['#f0d49a', '#3a2c38'], { w: 1.7 }) });
                if (lit) for (const [a, b] of [[0, 0], [6, 7], [-7, 14]]) line(g, [[-52, -232 + b], [-28, -258 + b * 0.8], [6, -270 + a + b], [34, -252 + a + b]], 2.3, a ? '#caa56a' : '#ecd098', 0.85, 0.3, 0.05);
            }
        };
        PROPS.postCap = (g, h = {}, mode = 'lit') => { const K = kit(g, h, mode, S); capOn(K, g, K.f, K.lit, h.tail ?? 0); };      // in the head's own frame: its brim is at y -210
        N.postman = make({
            s: 1.0, headS: 0.94, headAt: [-16, -1076], coat: GREEN, head,
            throat: { S, root: [-5, -950], top: [4, -40], w: [26, 21, 21], apple: 11 },
            torso: [[-26, -962], [-62, -926], [-74, -850], [-66, -740], [-60, -624, 1], [48, -624, 1], [58, -740], [62, -850], [50, -926], [20, -964]],
            shN: [-56, -888], shF: [48, -890], waistW: [-62, 50], arm: { w: [36, 30, 27], l: [272, 262], M: SLEEVE, mitt: M('#4a4038', { local: '#a89878', warm: '#c8a474', mid: '#8c6a4c', hot: '#ffe0b0' }), cuff: CAPE },
            skirt: { len: 250, n: 3, lining: null }, leg: { w: [27, 21, 17], M: TROUS, boot: LEATHER, pts: [[-26, -92, 1], [22, -94, 1], [24, -44], [54, -22], [94, -6], [96, 21, 1], [-32, 22, 1], [-33, -10], [-28, -44]] },
            fit(p, D) { const k = p.lean ?? 0.12; if (stands(p)) { p.neck = [p.neck[0] + 50 * k, p.neck[1] + 8 * k]; p.bulge = (p.bulge ?? -4) - 34 * k; } bell(p, [0.7, 0], [0.8, 0]); if (stands(p)) { p.waist = [p.waist[0], p.waist[1] - 14]; p.neck = [p.neck[0], p.neck[1] - 14]; } carry(p, D); rest(p, D, 0.16, 0.9); if (idle(p)) own(p, 12, -842, { rot: -0.42 }); p.head.rot = (p.head.rot ?? -0.05) + 0.16 * k; return p; },
            // the bag hangs by its two rings from one strap: over the far shoulder, across the chest under the near arm to the front
            // ring; down the back to the other. It hangs plumb, however he bends
            behind(f, g, q, L, p) { this.strap(f, g, q.pt([26, -944]), this.rings(q)[0], L); },
            rings(q) { const c = q.pt([-98, -622]); return [[c[0] - 66, c[1] + 4], [c[0] + 62, c[1] - 2]]; },
            strap(f, g, a, b, L, w = 13) { if (f.mode === 'line') return line(g, [a, lp(a, b, 0.5), b], 3, '#000', 1, 0.5, 0.8); const z = [a, lp(a, b, 0.5), b].map((v) => v.slice(0, 2)); line(g, z, w, f.lit ? '#2a1810' : '#6a4630', 1, 0.5, 1); if (f.lit) { line(g, shift(z, L.d[0] * 3.4, -1), w * 0.36, '#b87a48', 0.55 * clamp(L.w) + 0.12, 0.5, 0.9); line(g, shift(z, -L.d[0] * 4.6, 0), 1.6, '#6f88a8', 0.4, 0.5, 0.8); } },
            over(f, g, q, L, p) {
                for (const y of [-784, -716, -650]) button(f, q.pt([19, y]), L, 9);
                if (f.lit) line(g, q([[8, -920], [10, -780], [6, -630]]), 2.6, '#06140f', 0.75, 0.5, 0.3);
                // a cape for somebody shorter: it only reaches the first third of his arms, and does not meet in front
                stub(f, p.J.far, CAPE, L, 44, 0.36, { more: [mul([q.pt([10, -970]), q.pt([60, -950]), q.pt([66, -820]), q.pt([30, -800])], 0.45, 12)], opt: { fade: null } });
                cloth(f, q([[-34, -954, 1], [-74, -930], [-86, -880], [-84, -822, 1], [-52, -808], [-12, -812, 1], [2, -870], [8, -944, 1]]), CAPE, L, { core: 48, lit: 18, more: [mul(q([[-40, -950], [-34, -880], [-46, -806], [-60, -808], [-52, -880]]), 0.45, 7), { edge: [0, 5], blur: 3, color: CAPE.deep, a: 0.7 }] });
                cloth(f, q([[12, -948, 1], [16, -870], [34, -812, 1], [58, -816], [74, -826, 1], [74, -890], [54, -934], [28, -956, 1]]), CAPE, L, { core: 30, lit: 14, more: [{ edge: [0, 5], blur: 3, color: CAPE.deep, a: 0.7 }] });
                const [r0, r1] = this.rings(q); this.strap(f, g, q.pt([46, -936]), r1, L);
                // the bag; two letters that will be delivered in January
                const B = (z) => z.map(([x, y, k]) => [r1[0] + 18 + x, r1[1] + 6 + y, k]);
                f(B([[-150, 12, 1], [-142, -28, 1], [-88, -38, 1], [-80, 8, 1]]), LINEN.base, F.cloth(L, LINEN, { core: 26, lit: 10, rim: 2.6 }), { local: LINEN.local });
                cloth(f, B([[-168, 6, 1], [-92, -4], [-6, 6, 1], [4, 92], [-8, 164, 1], [-92, 178], [-174, 158, 1], [-182, 84]]), BAG, L, { core: 44, lit: 16, rim: 3.4, more: [mul(B([[-6, -20], [18, -20], [18, 182], [-28, 174], [-22, 72]]), 0.6, 9)] });
                cloth(f, B([[-174, 2, 1], [-92, -10], [0, 4, 1], [-2, 54], [-46, 94], [-90, 106], [-142, 90], [-178, 48]]), BAG, L, { fill: mix(BAG.base, BAG.warm, 0.12), core: 36, lit: 12, rim: 3, more: [{ edge: [0, 5], blur: 3, color: BAG.deep, a: 0.7 }] });
                f(B([[-102, 78, 1], [-78, 76, 1], [-76, 118, 1], [-100, 120, 1]]), BRASS, [{ edge: [L.d[0] * 9, L.d[1] * 9], blur: 3, color: '#ffe7a8', a: clamp(L.w) }, { edge: [-3, 4], blur: 2, color: '#5a3418', a: 0.8 }], { local: '#d9a640' });
                for (const [x, y] of [r0, r1]) { line(g, [[x - 9, y], [x - 1, y - 9], [x + 9, y - 1], [x + 1, y + 10], [x - 9, y]], 4.6, f.lit ? mix('#7a5020', '#ffd98a', 0.7 * clamp(L.w)) : '#d9a640', 1, 0.5, 1); f([[x - 9, y + 4, 1], [x + 9, y + 4, 1], [x + 8, y + 26, 1], [x - 8, y + 26, 1]], BAG.base, F.cloth(L, BAG, { core: 8, lit: 4, rim: 2 }), { local: BAG.local }); }
            },
            collarBack(f, g, q, L) { f(q([[-46, -940, 1], [-50, -990, 1], [-34, -1006], [-6, -1012], [22, -1007], [38, -992, 1], [36, -940, 1]]), mix(CAPE.base, CAPE.deep, 0.72), [{ edge: [0, 4], blur: 1.4, color: CAPE.soft, a: 0.8 }, { edge: [L.d[0] * 12, 3], blur: 5, color: CAPE.mid, a: 0.5 * clamp(L.w) }], { local: mix(CAPE.local, '#000000', 0.35) }); },
            front(f, g, q, L) {      // the front of the collar, round the foot of the neck and a finger away from it
                cloth(f, q([[-52, -936, 1], [-51, -992, 1], [-36, -978], [-8, -969], [6, -966, 1], [2, -930, 1], [-22, -922]]), CAPE, L, { core: 26, lit: 11 });
                cloth(f, q([[8, -966, 1], [24, -974], [39, -994, 1], [42, -938, 1], [26, -924], [6, -930, 1]]), CAPE, L, { core: 18, lit: 9 });
                button(f, q.pt([5, -936]), L, 9);
            },
            near(f, g, q, L, p) { stub(f, p.J.near, CAPE, L, 48, 0.36, { more: [{ edge: [0, 5], blur: 3, color: CAPE.deep, a: 0.6 }] }); },
        });
    }
    // ================================================================= the smith
    // A wardrobe with a moustache. He speaks little and low, and opens doors carefully, because they come off.
    {
        const S = SKIN.smith, IRON = { ...M('#23222c'), local: '#4a4650', mid: '#4e4048', warm: '#8a6a5e', hot: '#e0b898', cool: '#7f9ccc', deep: '#100f18' }, JACKET = M('#27262f', { local: '#565260', mid: '#5c4648', warm: '#927060', hot: '#e8b88c', soft: '#38537e' }), APRON = M('#4a1c1a', { local: '#8c4034', mid: '#83392a', warm: '#bd6440', glow: '#e89a62', hot: '#ffc88a', soft: '#4c4a80' }), WOOLCAP = M('#27343c', { local: '#5b7078', mid: '#66564c', warm: '#a08268', hot: '#f0c898' }), GLOVE = { base: '#4d3526', local: '#96704e', deep: '#241a22', mid: '#855432', warm: '#bd7f48', hot: '#ffd8a0', soft: '#4c5070', cool: '#9fb0c8' }, TROUS = M('#1f2230', { local: '#464a5a' }), RAG = M('#4c4030', { local: '#a08c64', mid: '#80603c', warm: '#b48a54', hot: '#ffdca0' });
        const face = [[-46, -186], [0, -200], [44, -190], [56, -164], [54, -138], [62, -112], [80, -90], [90, -60], [91, -22], [80, 0], [34, 9], [-26, 8], [-64, -4], [-80, -34], [-76, -84], [-62, -116], [-56, -152]];
        const nose = [[8, -146], [11, -126], [-2, -112], [-12, -96], [-4, -80], [16, -76], [34, -72], [54, -75], [68, -86], [68, -104], [56, -116], [44, -124], [38, -134], [34, -148]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, s = h.mouth === 'smile' ? 1 : 0, o = h.mouth === 'o' || h.mouth === 'pant' ? 1 : 0;
            K.skin(face, { nose, u: 132, blood: [[-30, -92, 24, 20, 0, 0.5], [66, -84, 14, 16, 0, 0.45]], shade: [
                [[[-90, -210], [90, -210], [74, -172], [34, -178], [-16, -172], [-46, -150], [-58, -110], [-90, -110]], 0.9, 8],
                [[[-84, -60], [-50, -44], [-30, -10], [-40, 14], [-90, 10]], 0.6, 10, '#5d3446'],
                [[[-70, -30], [-20, -40], [40, -36], [96, -30], [92, -4], [50, 2], [0, 4], [-60, 0]], 0.34, 9, '#3f4258'],            // the beard he shaved on Sunday
                [[[6, -14], [28, -10], [50, -15], [44, -3], [14, -3]], 0.6, 4, '#7a3c44']],
                more: [{ paint: (c) => { const r = Motion.rng('stubble'); c.fillStyle = '#2a2430'; for (let i = 0; i < 260; i++) { const x = -70 + r() * 158, y = -52 + r() * 56; dot(c, x, y, 0.6 + 0.7 * r()); } }, a: 0.4 },
                    { mass: [[-52, -128], [-30, -122], [-26, -108], [-44, -104], [-60, -112]], blur: 7, color: '#241a26', a: 0.45, spray: 0.7 }] });      // soot, where he wiped himself
            K.folds([[[[28, -8], [30, -1], [29, 6]], 2.6, 0.5]]);
            K.ear([[-56, -132], [-70, -146], [-86, -138], [-90, -114], [-78, -92], [-62, -92], [-56, -108]], [[-62, -128], [-76, -134], [-81, -116], [-72, -102], [-65, -110], [-70, -120]], { lines: [[[[-64, -132], [-78, -134], [-82, -116], [-73, -102]], 2.2, 0.6]] });
            // bristles at the temple
            K.hair([[-50, -184, 1], [-62, -170], [-64, -146], [-54, -132, 1], [-50, -150], [-42, -170]], IRON, { k: 10, strands: (c) => hairs(c, 'smb', 14, (u) => [[-62 + u * 16, -180 + u * 40], [-58 + u * 14, -172 + u * 40]], ['#7a7484', '#0c0b12'], { w: 1.6 }) });
            K.socket(face, [[-8, -136, 23, 17], [40, -137, 14, 16]]);
            K.beside(nose, () => K.eye({ c: [41, -136], r: [10, 11.5], p: [2.6, 0.6], pr: [4.2, 5.8], lid: 0.3, tilt: 0.42 }));
            K.eye({ c: [-7, -135], r: [14.5, 12.5], p: [4, 0.6], pr: [4.9, 6.2], lid: 0.3, tilt: -0.42, near: true });
            K.folds([[[[-25, -124], [-12, -116], [4, -121]], 2.3, 0.6], [[[-24, -138], [-34, -134], [-42, -126]], 1.9, 0.55], [[[-24, -132], [-33, -126], [-38, -118]], 1.6, 0.45], [[[10, -150], [14, -160], [12, -168]], 2.4, 0.55], [[[24, -152], [24, -162]], 2, 0.4]]);
            // two bars of iron, lifted at the middle: that is where the gentleness is
            K.brow(face, [[-40, -146, 1], [-32, -160], [-10, -168], [10, -172, 1], [15, -160, 1], [-4, -154], [-24, -147]], IRON, { hairs: [[[-30, -152], [-18, -159], [-8, -162]], [[-14, -157], [-2, -163], [8, -167]]], hc: '#7a7484' });
            K.brow(face, [[29, -170, 1], [42, -168], [56, -156], [58, -144, 1], [48, -150], [36, -156], [28, -159, 1]], IRON, { hairs: [[[34, -164], [44, -161], [52, -153]]], hc: '#8a8090' });
            // the lower lip, all that is seen of the mouth
            K.mouth({ at: [30, -28 + 2 * s], w: [21, 19], lip: [4, 8], curve: 2 });
            K.nose(nose, { fade: [22, -146, 26, -118], tip: [44, -88], k: 28, wing: [[-6, -106], [-11, -94], [-4, -83], [6, -80]], hole: [[12, -78, 1], [20, -83], [32, -80], [36, -73, 1], [24, -75]], more: [mul([[20, -138], [38, -132], [36, -122], [22, -126]], 0.35, 4, '#7c3344')] });
            // the moustache: a yoke; it goes up with the smile
            const M0 = [[28, -76 - 2 * o], [46, -80], [70, -72], [94, -50 - 10 * s], [112, -24 - 22 * s, 1], [94, -32 - 12 * s], [76, -30 - 2 * s], [58, -36], [40, -40 - 3 * o], [28, -42 - 3 * o], [14, -40 - 3 * o], [-6, -32], [-30, -24 - 2 * s], [-54, -22 - 10 * s], [-80, -34 - 20 * s, 1], [-62, -48 - 8 * s], [-42, -66], [-16, -80], [10, -82]];
            K.hair(M0, IRON, { k: 26, more: [mul([[-20, -86], [60, -86], [56, -70], [28, -66], [-6, -70]], 0.6, 5)], strands: (c) => hairs(c, 'mou', 46, (u) => { const q = u < 0.55 ? u / 0.55 : (u - 0.55) / 0.45, sd = u < 0.55 ? -1 : 1, x0 = 28 + sd * q * 22, y0 = -76 + q * 4; return [[x0, y0], [x0 + sd * (18 + 14 * q), y0 + 14 + 12 * (1 - q)], [x0 + sd * (30 + 40 * q), y0 + 30 + 10 * (1 - q) - 12 * s * q]]; }, ['#8a7c84', '#0b0a12', '#5a5464'], { w: 2.4 }) });
            if (h.hat !== false) {      // a cap knitted for a smaller man: his wife's idea of his head
                const knit = { paint: (c) => { for (let i = 0; i <= 11; i++) { const u = i / 11, x = lerp(-60, 58, u); line(c, [[x, -186], [lerp(x, 0, 0.12) - 3, -216], [lerp(x, 0, 0.55), -246]], 3, '#141c26', 0.65, 0.4, 0.2); line(c, [[x + 4, -186], [lerp(x, 0, 0.12) + 1, -216], [lerp(x, 0, 0.55) + 2, -246]], 1.5, '#c9a888', 0.3 * K.w, 0.4, 0.2); } } };
                K.cloth([[-56, -186], [-60, -212], [-40, -240], [-6, -252], [30, -244], [52, -220], [56, -190], [20, -190], [-20, -188]], WOOLCAP, { core: 38, lit: 14, more: [knit] });
                K.cloth([[-64, -170], [-66, -196], [-24, -206], [24, -209], [62, -198], [63, -174], [24, -182], [-24, -180]], WOOLCAP, { fill: mix(WOOLCAP.base, WOOLCAP.warm, 0.1), core: 22, lit: 9, more: [{ paint: (c) => { for (let i = 0; i <= 14; i++) { const x = lerp(-62, 60, i / 14); line(c, [[x, -172 - 9 * Math.sin(i / 14 * 3.1)], [x + 1, -202 - 4 * Math.sin(i / 14 * 3.1)]], 3.2, '#10161e', 0.6, 0.5, 0.3); } } }, { edge: [0, 4], blur: 2.4, color: '#0c1018', a: 0.6 }] });
                K.snow([[-54, -222, 1], [-38, -254], [-4, -266], [32, -258], [50, -230, 1], [28, -240], [-6, -246], [-34, -238]]);
            } else {
                // cropped iron grey, flat as an anvil
                K.hair([[-56, -140, 1], [-64, -172], [-60, -206], [-50, -222, 1], [0, -230], [46, -222, 1], [56, -200], [56, -172, 1], [40, -186], [8, -190], [-24, -184], [-44, -168]], IRON, { k: 24, strands: (c) => hairs(c, 'smt', 60, (u, r) => { const x = -58 + u * 112, y = -186 - r() * 30; return [[x, y + 6], [x + 2, y - 6]]; }, ['#8d8794', '#0c0b12', '#b09a94'], { w: 1.9 }) });
            }
        };
        N.smith = make({
            s: 1.04, headS: 0.94, headAt: [66, -888], coat: JACKET, handS: 1.26, cuffW: 1.25, head,
            torso: [[-40, -962], [-110, -984], [-172, -964], [-214, -900], [-236, -800], [-216, -690], [-196, -586, 1], [-20, -566], [190, -588, 1], [220, -690], [240, -800], [244, -900], [206, -972], [140, -986], [60, -958]],
            shN: [-196, -906], shF: [180, -890], waistW: [-190, 184], arm: { w: [92, 72, 54], l: [262, 250], M: JACKET, mitt: GLOVE, cuff: { ...GLOVE, base: '#5a3d2a' } },
            skirt: { len: 170, n: 4, lining: null }, leg: { w: [66, 52, 42], M: TROUS, boot: LEATHER, pts: [[-42, -92, 1], [40, -94, 1], [42, -44], [70, -26], [92, -6], [92, 22, 1], [-50, 22, 1], [-52, -10], [-46, -44]] },
            fit(p, D) { widen(p, 34); bell(p, [0.5, 0], [0.5, 0.04]); if (p.near.kind === 'hang') { if (stands(p)) mv(p.near, -150, 104); else mv(p.near, -60); p.near.s = 1; } carry(p, D, { hi: [0.62, -0.14] }); rest(p, D, 0.26, 0.86); if (stands(p)) { p.waist = [p.waist[0], p.waist[1] - 14]; p.neck = [p.neck[0], p.neck[1] - 14]; } if (p._tool) { mv(p.far, 40); mv(p.near, 40); } if (!stands(p)) mv(p.far, 60); p.head.rot = (p.head.rot ?? -0.05) * 0.5; return p; },
            behind(f, g, q, L) {      // the collar, behind the ears
                cloth(f, q([[-90, -950, 1], [-104, -1008, 1], [-40, -1014], [90, -1012], [176, -1000, 1], [180, -940, 1]]), JACKET, L, { fill: JACKET.deep, core: 24, lit: 8 });
            },
            over(f, g, q, L, p) {
                const st = stands(p);
                cloth(f, q([[-56, -936], [-40, -976], [40, -972], [150, -976], [178, -930], [150, -870], [60, -850], [-30, -876]]), RAG, L, { fill: mix(RAG.base, RAG.deep, 0.5), core: 24, lit: 9, rim: 2.8, w: 0.6 });
                // the apron: a whole hide, from the breast to the shins, blackened below
                const at = st ? skirtAt({ ...this, skirt: { len: 520 }, waistW: this.waistW }, q, { ...p, skirt: { ...p.skirt, len: 430, wind: 0.2 } }) : null;
                const b = [q.pt([-70, -862, 1]), q.pt([40, -850]), q.pt([146, -866, 1]), q.pt([168, -760]), ...(at ? [at(0.97, 0.05), at(0.99, 0.5), at(0.97, 0.95, 1, 1), at(0.6, 1.02), at(0.18, 0.95, 1, 1), at(0.16, 0.5), at(0.14, 0.05)] : [q.pt([184, -616, 1]), q.pt([40, -596]), q.pt([-136, -616, 1])]), q.pt([-104, -760])];
                cloth(f, b, APRON, L, { core: 92, lit: 36, more: [
                    ...(at ? [{ mass: [at(0, 0.6), at(1.1, 0.7), at(1.1, 1.1), at(0, 1.1)], blur: 26, color: '#160c12', a: 0.7, spray: 0.7 }, mul([at(0.34, 0.1), at(0.4, 0.5), at(0.36, 1.05), at(0.5, 1.05), at(0.5, 0.5)], 0.5, 12), mul([at(0.72, 0.1), at(0.74, 0.5), at(0.72, 1.05), at(0.82, 1.05), at(0.8, 0.5)], 0.4, 10)] : []),
                    mul(q([[-140, -690], [200, -690], [200, -640], [30, -620], [-140, -640]]), 0.5, 10),
                    { paint: (c) => { const r = Motion.rng('burns'); for (let i = 0; i < 16; i++) { const [x, y] = q.pt([-90 + r() * 240, -840 + r() * 190]); c.fillStyle = r() < 0.7 ? '#160a10' : '#a0583a'; dot(c, x, y, 1.6 + 3.4 * r(), 1.4 + 2.6 * r(), r()); } }, a: 0.75 }] });
                if (f.lit) { line(g, q([[-58, -850], [40, -838], [134, -854]]), 2, '#e0a070', 0.5 * clamp(L.w) + 0.12, 0.5, 0.3); line(g, q([[-150, -640], [20, -620], [190, -642]]), 12, '#1a0c10', 0.9, 0.5, 0.7); line(g, q([[-150, -645], [20, -625], [190, -647]]), 3, '#c07a4c', 0.5 * clamp(L.w) + 0.15, 0.7, 0.4); }
                f(q([[30, -650, 1], [66, -652, 1], [66, -606, 1], [30, -604, 1]]), '#6a7484', [{ edge: [L.d[0] * 14, L.d[1] * 8], blur: 4, color: '#ffe0b0', a: clamp(L.w) }, { edge: [-4, 4], blur: 2, color: '#20242f', a: 0.8 }], { local: '#a8b0b8' });
                f(q([[40, -640, 1], [58, -641, 1], [58, -616, 1], [40, -615, 1]]), '#1a0c10', [], { local: '#1c1f2b', grain: 0 });
                // the neck strap and its two rivets
                for (const s of [[[-58, -860], [-70, -910], [-60, -950]], [[136, -864], [150, -910], [146, -960]]]) { cloth(f, ribbon(q(s), 13), APRON, L, { core: 12, lit: 5, rim: 2.2 }); button(f, q.pt([s[0][0], s[0][1] + 8]), L, 8, '#8a90a0'); }
                if (at) {      // a hammer through the loop of the strings
                    const h0 = at(0.33, 0.0), h1 = at(0.3, 0.34), u = unit(sub(h1, h0)), n = [-u[1], u[0]], H = (x, y, c) => [h0[0] + n[0] * x + u[0] * y, h0[1] + n[1] * x + u[1] * y, c], IR = M('#262c38', { local: '#7a8490', mid: '#5c5a5e', warm: '#a08a78', hot: '#ffe0b4', cool: '#9cc4ea' });
                    cloth(f, [H(-7, -26, 1), H(7, -26, 1), H(9, 60), H(8, 156, 1), H(-8, 156, 1), H(-9, 60)], LEATHER, L, { core: 9, lit: 5, rim: 2, w: 0.8 });
                    cloth(f, [H(-40, -54, 1), H(-16, -58), H(24, -60, 1), H(44, -44, 1), H(24, -30, 1), H(-16, -24), H(-40, -22, 1)], IR, L, { core: 16, lit: 7, rim: 2.6 });
                    if (f.lit) line(g, [H(-16, 6), H(0, 12), H(16, 6)], 7, '#160c10', 1, 0.5, 0.6);
                }
            },
            near(f, g, q, L, p) { cap(f, g, q, this, p.J.near, JACKET, L, { neck: [[-74, -952, 1], [-120, -992]], chest: [[-108, -800], [-84, -880]], k: 0.44 }); },
            front(f, g, q, L) {      // the rag comes round under the jaw to its knot
                cloth(f, q([[-44, -926, 1], [-10, -896], [50, -880], [116, -884], [166, -918, 1], [160, -884], [118, -856], [56, -848], [-4, -864], [-42, -892]]), RAG, L, { core: 26, lit: 12, more: [mul(q([[84, -900], [110, -896], [112, -850], [90, -850]]), 0.6, 5), mul(q([[-50, -932], [20, -890], [100, -886], [170, -924], [160, -906], [110, -874], [40, -872], [-20, -890]]), 0.5, 6)] });
                cloth(f, q([[96, -872, 1], [122, -872], [136, -846], [122, -806, 1], [108, -830], [88, -816, 1], [86, -848]]), RAG, L, { core: 18, lit: 8, rim: 2.6 });
                cloth(f, q(ell(104, -864, 17, 14, 0.2)), RAG, L, { core: 16, lit: 8, rim: 2.4 });
            },
        });
    }
    // ================================================================= the grandfather
    // A question mark leaning on a stick. Nobody woke him: he was awake, he always is. The blanket is the
    // one of his chair, the slippers went into the clogs as they were.
    {
        const S = SKIN.grandfather, WHITE = { base: '#8f8ba6', local: '#ebe8e6', deep: '#4a4668', mid: '#c0a4a0', warm: '#f2dcc4', hot: '#fff6e0', soft: '#8fa8d4', cool: '#cfe2f8' }, OCHRE = M('#5a3f16', { local: '#b08636', mid: '#8a5a24', warm: '#c78f3c', glow: '#f0b45c', hot: '#ffe09a', soft: '#5f6a78', deep: '#241c1c' }), GOWN = { ...LINEN, base: '#5f6c90', local: '#c9cfd8' }, CAP = { ...LINEN, base: '#7d7f98', local: '#e2dccc' }, JOHNS = M('#5a3a3c', { local: '#b08078' }), SLIP = M('#4a2434', { local: '#8f5a68', warm: '#c08078' }), WOOD = M('#3a2a22', { local: '#7d5c40', warm: '#b98850', hot: '#ffdca0' });
        const face = [[-50, -196], [-10, -216], [34, -208], [54, -180], [52, -150], [57, -126], [48, -96], [34, -72], [38, -54], [47, -40], [46, -18], [32, -1], [8, 4], [-14, -8], [-32, -40], [-48, -88], [-56, -146]];
        const nose = [[10, -162], [13, -138], [5, -114], [-1, -94], [4, -74], [20, -62], [40, -54], [60, -56], [74, -70], [74, -92], [62, -112], [48, -130], [38, -146], [32, -164]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, hat = h.hat !== false, w1 = Math.sin(K.t * 2.6), tl = h.tail ?? 0;
            // the far ear, then the neck's strings, then the face
            K.skin([[46, -168, 1], [64, -196], [82, -196], [90, -170], [84, -138], [66, -112], [50, -110, 1]], { u: 40, blood: [[72, -156, 18, 34, 0, 0.8]] });
            K.skin([[-36, -60, 1], [-44, 0], [-56, 34, 1], [8, 44, 1], [22, 18], [22, -10, 1]], { u: 60, shade: [[[[-60, -60], [40, -40], [36, 20], [0, 34], [-50, 20]], 0.85, 9]] });
            if (!hat) K.skin([[-52, -160, 1], [-74, -196], [-66, -238], [-28, -262], [18, -258], [48, -230], [56, -188, 1], [30, -200], [-10, -208], [-40, -188]], { u: 110, shade: [], more: [{ mass: ell(16, -238, 14, 8, -0.3), blur: 6, color: '#ffe8c4', a: 0.7 * K.w }], opt: { fade: null } });
            K.skin(face, { nose, u: 108, blood: [[-26, -92, 24, 22, 0.2, 0.65], [46, -96, 10, 16, 0, 0.5]], shade: [
                hat ? [[[-80, -230], [80, -230], [70, -184], [30, -192], [-10, -190], [-40, -170], [-52, -130], [-80, -130]], 0.85, 8] : [[[-70, -180], [-50, -176], [-44, -130], [-50, -100], [-70, -110]], 0.6, 8],
                [[[-46, -92], [-24, -72], [-6, -50], [6, -34], [-10, -8], [-34, -20], [-50, -60]], 0.7, 8, '#6d3f56'],
                [[[4, -62], [24, -52], [38, -56], [36, -42], [20, -34], [2, -42]], 0.75, 5, '#8a4650']],              // a mouth that sank when the teeth went
                opt: hat ? {} : { fade: lit ? [0, -216, 0, -192] : null } });
            K.socket(face, [[-9, -138, 24, 20], [43, -140, 14, 19]]);
            K.beside(nose, () => K.eye({ c: [43, -138], r: [11.5, 13.5], p: [2.6, 0], pr: [4.4, 6.4], lid: 0.27, tilt: 0.24, low: 0.2, lowTilt: 0.1 }));
            K.eye({ c: [-8, -136], r: [17, 15], p: [5, 0], pr: [5.2, 7], lid: 0.27, tilt: -0.24, low: 0.2, lowTilt: -0.1, near: true });
            K.folds([[[[-28, -126], [-18, -114], [-4, -111], [6, -117]], 2.4, 0.65], [[[-26, -118], [-14, -103], [2, -102]], 1.8, 0.5], [[[-20, -108], [-8, -95], [2, -95]], 1.6, 0.35], [[[-28, -140], [-38, -146], [-46, -154]], 1.8, 0.55], [[[-29, -135], [-40, -136], [-49, -140]], 1.8, 0.55], [[[-28, -129], [-38, -126], [-47, -126]], 1.7, 0.5], [[[-4, -80], [-14, -62], [-14, -44], [-6, -30]], 2.6, 0.65], [[[48, -92], [44, -78], [46, -66]], 1.8, 0.5, '#b0583a'], [[[37, -118], [44, -114], [52, -118]], 1.8, 0.6, '#8a3f34'],
                [[[-30, -72], [-26, -48], [-16, -28]], 2, 0.4], [[[-14, -196], [8, -200], [28, -196]], 1.8, hat ? 0 : 0.45], [[[-22, -184], [4, -190], [32, -186]], 1.8, hat ? 0 : 0.45]]);
            const kind = K.mouth({ at: [24, -46], w: [19, 14], lip: [3, 5], curve: 3, open: 0.8, col: '#96554c' });
            if (lit && (kind === 'shut' || kind === 'smile')) for (const x of [10, 18, 27, 34]) line(g, [[x, -56], [x + 1, -50]], 1.5, '#6d3038', 0.5, 0.5, 0);
            K.nose(nose, { fade: [20, -160, 25, -124], tip: [58, -72], k: 28, wing: [[2, -104], [-2, -90], [4, -76], [14, -71]], hole: [[22, -64, 1], [28, -70], [40, -67], [44, -57, 1], [32, -59]] });
            // white hair: a cloud each side
            K.fur([[-44, -176], [-58, -194], [-76, -190], [-84, -166], [-76, -140], [-58, -126], [-48, -140]], WHITE, 'gfh', { len: 12, step: 5, lean: 1.2, rows: 3, dir: [-0.9, 0.2], core: 12, lit: 5, w: 3.4 });
            // the near ear, that never stopped growing
            const ear = [[-42, -158], [-52, -184], [-74, -196], [-98, -184], [-108, -152], [-102, -118], [-86, -86], [-66, -68], [-50, -74], [-46, -104]];
            K.ear(ear, [[-52, -152], [-66, -178], [-88, -174], [-96, -148], [-90, -118], [-76, -96], [-68, -104], [-78, -130], [-66, -146]], { u: 60, blood: [-76, -130], lines: [[[[-54, -158], [-68, -180], [-90, -174], [-97, -148], [-91, -118], [-78, -96]], 2.6, 0.6], [[[-60, -136], [-72, -146], [-78, -130], [-66, -112]], 2.2, 0.5], [[[-62, -80], [-70, -84]], 1.6, 0.4]] });
            if (lit) for (const q of [[[-52, -126], [-62, -130], [-72, -140]], [[-52, -122], [-64, -122], [-76, -128]], [[-52, -118], [-62, -114], [-72, -114]]]) line(g, q, 1.7, '#f0ecf0', 0.8, 0.3, 0);
            // brows like two owls landing
            const owl = (seed, x0, x1, y, lift, n, side) => { const top = [], bot = [], r = Motion.rng(seed); for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), arc = Math.sin(u * Math.PI) * 9; bot.push([x, y - arc * 0.7 + lift * u]); top.push([x + side * 5, y - 15 - arc + lift * u - 3 * r()], [x + side * (15 + 7 * r()), y - 24 - arc * 1.2 + lift * u - 9 * r() * (0.4 + u), 1]); } return [[...bot[0], 1], ...top, [...bot[n], 1], ...bot.slice(1, n).reverse()]; };
            K.brow(face, owl('ow1', 14, -40, -156, -6, 6, -1), WHITE, { k: 16, hw: 1.5, hc: '#6a668c', hairs: [[[6, -160], [-2, -174], [-12, -184]], [[-8, -162], [-16, -176], [-28, -186]], [[-22, -164], [-32, -176], [-44, -184]]] });
            K.brow(face, owl('ow2', 30, 58, -158, -2, 4, 1), WHITE, { k: 14, hw: 1.4, hc: '#a08878', hairs: [[[36, -162], [42, -174], [50, -180]], [[46, -163], [54, -172], [62, -176]]] });
            if (hat) {
                // the nightcap: the band, the bag, and the tail with its pompom that follows a little late
                const a = tl * 1.1 + 0.05 * w1, T = (q) => rot(q, a, [-60, -262]);
                const stripes = (list) => ({ paint: (c) => { for (const q of list) line(c, q, 11, '#a8742c', 0.75, 0.5, 0.9); } });
                K.cloth(T([[-40, -290, 1], [-86, -290], [-132, -262], [-166, -212], [-184, -158], [-176, -142], [-162, -150], [-140, -190], [-108, -222], [-70, -236, 1]]), CAP, { core: 32, lit: 9, more: [stripes([[[-92, -296], [-88, -262], [-92, -224]], [[-136, -268], [-124, -240], [-112, -214]], [[-168, -224], [-152, -208], [-138, -186]]].map(T)), mul(T([[-40, -260], [-80, -250], [-120, -220], [-150, -170], [-140, -150], [-60, -210]]), 0.5, 10)] });
                const pp = T([[-180, -140]])[0];
                K.fur(ell(pp[0], pp[1] + 8, 19, 19), { ...OCHRE, base: '#7a5620' }, 'pom', { len: 9, step: 4.5, lean: 0.35, rows: 3, core: 16, lit: 8, w: 3.4 });
                K.cloth([[-62, -196], [-78, -236], [-72, -274], [-46, -296], [-8, -290], [30, -262], [54, -226], [60, -196], [20, -204], [-20, -206]], CAP, { core: 44, lit: 18, more: [stripes([[[-46, -204], [-60, -246], [-54, -296]], [[-12, -208], [-22, -250], [-34, -296]], [[24, -208], [14, -242], [-10, -290]], [[52, -200], [44, -224], [22, -262]]]), mul([[-90, -240], [-60, -300], [-40, -300], [-50, -240], [-46, -200], [-80, -190]], 0.45, 10), mul([[-60, -204], [60, -204], [56, -222], [0, -226], [-60, -222]], 0.5, 6)] });
                K.cloth([[-70, -172], [-74, -198], [-30, -214], [22, -218], [64, -204], [66, -180], [24, -194], [-26, -190]], CAP, { fill: mix(CAP.base, CAP.warm, 0.1), core: 22, lit: 9, more: [{ edge: [0, 5], blur: 3, color: CAP.deep, a: 0.6 }] });
                K.snow([[-70, -262, 1], [-50, -306], [-10, -300], [30, -272, 1], [-8, -282], [-46, -286]]);
            } else if (lit) { for (const [x, y, k] of [[-30, -258, -1], [-12, -262, 1], [6, -260, 1]]) line(g, [[x, y], [x + 4 * k, y - 14], [x + 16 * k + 2 * w1, y - 20]], 1.7, '#e8e4ee', 0.85, 0.3, 0); }
        };
        // the plaid: bands along the cloth and across it, laid on the same spine
        const plaid = (q) => ({ paint: (c) => {
            for (const x of [-190, -128, -66, -4, 58, 118]) { line(c, q([[x * 0.35, -970], [x * 0.9, -860], [x, -740], [x * 1.04, -600], [x * 1.08, -440]]), 20, '#26381f', 0.6, 0.5, 0.9); line(c, q([[x * 0.35 + 11, -970], [x * 0.9 + 20, -860], [x + 22, -740], [x * 1.04 + 22, -600], [x * 1.08 + 22, -440]]), 3.4, '#e8c480', 0.5, 0.5, 0.9); }
            for (const y of [-920, -840, -756, -668, -578, -490]) { line(c, q([[-230, y + 26], [-120, y + 6], [0, y], [140, y + 14]]), 20, '#26381f', 0.5, 0.5, 0.9); line(c, q([[-230, y + 44], [-120, y + 24], [0, y + 18], [140, y + 32]]), 3.4, '#8a2e22', 0.7, 0.5, 0.9); }
        }, a: 0.8 });
        N.grandfather = make({
            s: 0.9, headS: 1.02, headAt: [64, -930], coat: OCHRE, head,
            torso: [[-10, -978], [-84, -962], [-150, -890], [-176, -780], [-168, -660], [-180, -540], [-196, -440, 1], [-120, -426], [-40, -450, 1], [20, -430], [84, -470, 1], [92, -600], [98, -740], [100, -860], [74, -950]],
            torsoL: [],
            shN: [-70, -868], shF: [58, -880], waistW: [-96, 60], arm: { w: [42, 36, 30], l: [244, 236], M: GOWN, mitt: M('#4c3a44', { local: '#96788a', warm: '#c0908c', hot: '#ffd8b8' }), cuff: GOWN },
            skirt: { len: 430, n: 4, M: GOWN, lining: null }, leg: { w: [21, 19, 17], M: JOHNS, boot: WOOD, pts: [[-30, -46, 1], [22, -48, 1], [32, -30], [60, -30], [84, -34, 1], [72, 4], [60, 20, 1], [30, 14], [6, 20, 1], [-38, 20, 1], [-40, -16]] },
            fit(p, D) {
                if (stands(p)) { const tool = !!p._tool, x = tool ? 30 : 92, y = tool ? 24 : 92; p.neck = [p.neck[0] + x, p.neck[1] + y]; p.waist = [p.waist[0] - 26, p.waist[1] + 18]; p.bulge = -46; p.head.rot = (p.head.rot ?? -0.05) - (tool ? 0.05 : 0.2); rest(p, D, 0.2, 0.86); p.feet = [[p.feet[0][0] - 14, ...p.feet[0].slice(1)], [p.feet[1][0] - 34, ...p.feet[1].slice(1)]];
                    if (!tool && p.stick !== false && p.near.kind !== 'flat' && !p.near.hold) { const k = Math.sin((p.near.at[0]) * 0.02) * 0; p.near = { at: [182 + k, -470], s: 1, kind: 'fist', rot: -0.1, abs: 1, burn: false, hold: (c, A) => stick(c, A, p) }; } }
                else { p.neck = [p.neck[0] + 40, p.neck[1] + 40]; p.bulge = -36; p.head.rot = (p.head.rot ?? -0.05) - 0.12; }
                carry(p, D, { hi: [0.7, -0.24] }); bell(p, [0.8, 0], [0.9, 0]); return p;
            },
            over(f, g, q, L, p) {
                // the slippers, felt, inside the clogs
                if (stands(p)) for (const [i, w] of [[1, 0.5], [0, 1]]) { const [x, y, a] = p.feet[i]; cloth(f, F.place([[-24, -78], [0, -84], [21, -78], [27, -56], [44, -36], [40, -26, 1], [-34, -36, 1], [-30, -56]], [x, y], a ?? 0), SLIP, { ...L, w: L.w * w }, { core: 16, lit: 7, rim: 2.4 }); }
                const X = f.lit ? 1 : 0; if (!X) return;
                // painted on the blanket itself: the weave, clipped by it, under the light already there
                g.save(); g.clip(shape(q(this.torso))); g.globalAlpha = 0.85; plaid(q).paint(g); g.globalAlpha = 1; g.restore();
                cloth(f, q(this.torso), OCHRE, L, { fill: '#0000', core: 74, lit: 30, w: 0.55, cool: 0.8, more: [mul(q([[-140, -930], [-60, -950], [0, -860], [-20, -780], [-100, -740], [-190, -720]]), 0.5, 16), mul(q([[-150, -640], [-120, -560], [-150, -430], [-110, -430], [-90, -560]]), 0.55, 10), mul(q([[-60, -700], [-30, -580], [-50, -430], [-16, -430], [0, -580]]), 0.55, 10), mul(q([[40, -760], [50, -600], [30, -430], [62, -440], [76, -600]]), 0.5, 9)], opt: { grain: 0 } });
                // the fringe
                const r = Motion.rng('fringe'); for (let i = 0; i < 30; i++) { const u = i / 29, x = lerp(-194, 82, u), y = u < 0.55 ? lerp(-440, -446, u / 0.55) + 10 * Math.sin(u * 11) : lerp(-446, -468, (u - 0.55) / 0.45) + 12 * Math.sin(u * 12), s = q([[x, y - 8], [x - 2 + 4 * r(), y + 12], [x - 4 + 8 * r(), y + 30]]); line(g, s, 5, i % 3 ? '#8a5e24' : '#2c3a22', 1, 0.4, 0.35); }
            },
            front(f, g, q, L) {      // held at the throat with a pin as old as he is
                cloth(f, q([[-64, -962, 1], [-20, -936], [40, -902], [96, -906, 1], [92, -862], [60, -836, 1], [10, -868], [-50, -910]]), OCHRE, L, { fill: mix(OCHRE.base, OCHRE.warm, 0.12), core: 34, lit: 16, more: [mul(q([[-60, -970], [100, -920], [90, -900], [30, -900], [-40, -934]]), 0.55, 7)] });
                button(f, q.pt([66, -866]), L, 11, '#a8a4b0');
            },
            near(f, g, q, L, p) {      // the blanket over the shoulder, down to the elbow
                const J = p.J.near, n = unit(sub(J.E, J.A)), o = [-n[1], n[0]], s = o[0] < 0 ? 1 : -1, e = lp(J.A, J.E, 0.86), a = add(e, [o[0] * s * 58, o[1] * s * 58]), b = add(e, [-o[0] * s * 62, -o[1] * s * 62]);
                const pts = [q.pt([-24, -934, 1]), q.pt([-88, -908]), add(J.A, [o[0] * s * 66, o[1] * s * 60]), [...a, 1], add(lp(a, b, 0.5), n, 20), b, lp(b, q.pt([84, -800]), 0.55), q.pt([88, -844]), q.pt([70, -884, 1]), q.pt([28, -914])];
                const M2 = { ...OCHRE }, wv = { paint: (c) => { for (const k of [0.12, 0.42, 0.72, 1.0]) { const c0 = add(lp(q.pt([-40, -950]), e, k), [0, 0]); line(c, [add(c0, [o[0] * s * 110, o[1] * s * 110]), add(c0, n, 16), add(c0, [-o[0] * s * 110, -o[1] * s * 110])], 20, '#26381f', 0.6, 0.5, 0.9); line(c, [add(add(c0, n, 18), [o[0] * s * 110, o[1] * s * 110]), add(c0, n, 34), add(add(c0, n, 18), [-o[0] * s * 110, -o[1] * s * 110])], 3.4, '#8a2e22', 0.75, 0.5, 0.9); } for (const k of [-46, 0, 46]) { line(c, [add(q.pt([-30, -960]), [o[0] * k * 0.4, o[1] * k * 0.4]), add(J.A, [o[0] * k, o[1] * k]), add(add(e, n, 30), [o[0] * k * 1.1, o[1] * k * 1.1])], 18, '#26381f', 0.55, 0.5, 0.9); line(c, [add(q.pt([-30, -960]), [o[0] * (k * 0.4 + 14), o[1] * (k * 0.4 + 14)]), add(J.A, [o[0] * (k + 16), o[1] * (k + 16)]), add(add(e, n, 30), [o[0] * (k * 1.1 + 16), o[1] * (k * 1.1 + 16)])], 3.2, '#e8c480', 0.5, 0.5, 0.9); } }, a: 0.8 };
                cloth(f, pts, M2, L, { core: 60, lit: 24, more: [wv, mul([q.pt([6, -930]), lp(a, b, 0.8), lp(a, b, 1.15), q.pt([46, -880])], 0.5, 9)] });
            },
        });
        // the stick from the fist to the snow, knotty, with a hook that has polished itself
        function stick(c, A, p) {
            const f = F.painter(c, 'lit'), y = -A.mid[1], L = p.L ?? F.light({ to: [1, -0.2], w: 0.8 });
            cloth(f, [[-9, 0, 1], [-7, y * 0.3], [-10, y * 0.34], [-6, y * 0.4], [-7, y * 0.72], [-9, y * 0.75], [-5, y * 0.8], [-6, y + 6, 1], [7, y + 6, 1], [6, y * 0.7], [8, y * 0.33], [9, 0, 1]], WOOD, L, { core: 9, lit: 5, rim: 2 });
            cloth(f, [[-9, 4, 1], [-10, -30], [-4, -54], [16, -66], [40, -60], [52, -40], [48, -26, 1], [36, -32], [28, -46], [14, -48], [8, -36], [9, 4, 1]], WOOD, L, { core: 10, lit: 5, rim: 2 });
        }
    }
    // ================================================================= the teacher
    // A comma. She taught all of them to read, the grandfather nearly; she was correcting exercise books,
    // the pencil is still in her bun, and the coat is one button out. She will notice tomorrow, with horror.
    {
        const S = SKIN.teacher, SILVER = { ...M('#6f7294'), local: '#d6d6dc', deep: '#363452', mid: '#a08c96', warm: '#dcc4b4', hot: '#fff0dc', soft: '#7e98c8', cool: '#c6daf4' }, PLUM = M('#421a40', { local: '#855078', mid: '#74355c', warm: '#b0647a', glow: '#e29a88', hot: '#ffc8a4', soft: '#5a4c98', cool: '#9a9ae0' }), COAT = M('#38333c', { local: '#7a727a', mid: '#6c5450', warm: '#a6836c', glow: '#dcae84', hot: '#ffdcae', soft: '#4c6490' }), SLEEVE = M('#4c4552', { local: '#8e868e', mid: '#7e6460', warm: '#ba967c', glow: '#e4b88e', hot: '#ffe2b6', soft: '#587298' }), GOLD = '#c98a2c';
        const face = [[-42, -188], [-10, -206], [28, -200], [44, -174], [44, -148], [53, -124], [46, -92], [34, -56], [29, -24], [18, -2], [4, 2], [-10, -9], [-28, -46], [-42, -96], [-47, -148]];
        const nose = [[13, -158], [15, -136], [9, -116], [3, -102], [8, -90], [22, -87], [38, -91], [54, -100], [70, -112], [81, -122], [80, -130], [70, -132], [56, -127], [45, -132], [37, -144], [31, -160]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K;
            // a long neck of cords
            if (h.neck !== false) K.skin([[-24, -40, 1], [-22, 10], [-27, 40], [-29, 66, 1], [22, 68, 1], [18, 40], [16, 20], [16, -10, 1]], { u: 64, shade: [[[[-60, -50], [50, -40], [30, 16], [4, 30], [-40, 24]], 0.85, 8]], more: [mul([[-6, 10], [2, 60], [-4, 110], [-14, 110], [-8, 60]], 0.5, 4, '#6d3f56'), mul([[12, 20], [18, 60], [22, 110], [14, 110], [10, 60]], 0.4, 4, '#6d3f56')] });
            // the bun: high, wound in one piece, with the pencil through it
            f([[-66, -300, 1], [-64, -306, 1], [42, -262, 1], [40, -255, 1]], '#a8481f', [K.E(4, '#ffb45a', 0.9, 1.5)], { local: '#d07a2c' });
            f([[-66, -300, 1], [-64, -306, 1], [-78, -308, 1]], '#d8b890', [], { local: '#e8d0a8', grain: 0 });
            K.hair([[-44, -240], [-58, -266], [-50, -302], [-20, -320], [16, -312], [32, -284], [24, -252], [-6, -236]], SILVER, { k: 34, more: [mul([[-60, -240], [40, -240], [30, -256], [-10, -254], [-44, -260]], 0.55, 7)], strands: (c) => hairs(c, 'tb', 30, (u, r) => { const R = 0.35 + 0.65 * u, a0 = r() * 6.28; return [0, 0.7, 1.4].map((q) => [-12 + Math.cos(a0 + q) * 40 * R, -279 + Math.sin(a0 + q) * 37 * R]); }, ['#f4eef0', '#33304e', '#a8a0b8'], { w: 2.2 }) });
            if (lit) { f([[-12, -274, 1], [26, -262, 1], [26, -255, 1], [-14, -267, 1]], '#a8481f', [K.E(4, '#ffb45a', 0.9, 1.5)], { fade: [-14, -272, 2, -266] }); }
            K.skin(face, { nose, u: 104, blood: [[-20, -92, 22, 16, -0.2, 0.7], [42, -96, 9, 12, 0, 0.6]], shade: [
                [[[-70, -220], [70, -220], [50, -186], [20, -192], [-14, -186], [-36, -160], [-42, -110], [-70, -110]], 0.6, 8],
                [[[-46, -92], [-26, -76], [-12, -44], [-6, -10], [-22, -10], [-44, -50]], 0.7, 7, '#6d3f56'], [[[12, -32], [22, -28], [32, -31], [28, -21], [14, -21]], 0.6, 3.5, '#8a4650']] });
            const ear = [[-44, -140], [-56, -154], [-70, -148], [-73, -126], [-64, -102], [-52, -96], [-44, -112]];
            K.ear(ear, [[-50, -136], [-62, -144], [-66, -126], [-58, -110], [-52, -118], [-56, -130]], { u: 36, lines: [[[[-51, -138], [-63, -146], [-67, -126], [-59, -108]], 1.9, 0.6]] });
            if (lit) { g.fillStyle = '#5e8a94'; dot(g, -57, -91, 4, 5); g.fillStyle = '#d8f0f0'; dot(g, -56, -92.6, 1.3, 1.6); }
            K.socket(face, [[-2, -140, 25, 25], [43, -141, 13, 22]]);
            K.beside(nose, () => K.eye({ c: [42, -141], r: [12, 18], p: [2.6, 2], pr: [4, 6.6], lid: 0.2, tilt: 0.1 }));
            K.eye({ c: [-2, -140], r: [20, 19], p: [6, 2], pr: [5.4, 7.6], lid: 0.2, tilt: -0.12, near: true });
            K.folds([[[[-22, -122], [-10, -113], [6, -118]], 2, 0.5], [[[-24, -140], [-32, -144], [-39, -150]], 1.6, 0.5], [[[-24, -135], [-33, -134], [-41, -136]], 1.6, 0.45], [[[4, -94], [-8, -78], [-10, -60], [-4, -44]], 2.2, 0.55], [[[38, -86], [36, -72], [34, -62]], 1.5, 0.5, '#b0583a'], [[[-26, -66], [-20, -44], [-12, -28]], 1.7, 0.35]]);
            K.brow(face, [[-31, -170, 1], [-20, -180], [-4, -184], [10, -180, 1], [9, -175, 1], [-5, -178], [-18, -174]], SILVER, { k: 6 });
            K.brow(face, [[30, -181, 1], [40, -185], [50, -178, 1], [49, -173, 1], [40, -179], [31, -176, 1]], SILVER, { k: 6 });
            const kind = K.mouth({ at: [20, -50], w: [13, 11], lip: [5, 6], curve: 1, col: '#9c4c48', open: 0.8 });
            if (lit && kind === 'shut') for (const x of [12, 18, 24, 30]) line(g, [[x, -62], [x + 0.6, -57]], 1.3, '#6d3038', 0.45, 0.5, 0);
            K.nose(nose, { fade: [21, -158, 27, -130], tip: [74, -122], k: 19, wing: [[6, -108], [3, -99], [7, -91], [14, -88]], hole: [[20, -87, 1], [28, -91], [38, -91], [42, -88, 1], [32, -85]] });
            // glasses: two small moons of wire, too low; the cord behind the ear and down
            const ring = (x, y, rx, ry, a) => { if (!lit) { g.save(); g.lineWidth = 3; g.strokeStyle = mode === 'line' ? '#1b1b16' : '#d9a640'; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.stroke(); g.restore(); return; }
                g.save(); g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.save(); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.16; g.fillStyle = '#9cc8f0'; g.fillRect(x - 40, y - 40, 80, 80); g.globalAlpha = 0.3 * K.w + 0.08; g.fillStyle = '#ffe9c4'; g.fill(shape([[x - rx, y + ry * 0.4, 1], [x + rx * 0.1, y - ry * 1.1, 1], [x + rx * 0.5, y - ry * 1.1, 1], [x - rx * 0.6, y + ry, 1]])); g.restore();
                g.lineWidth = 3.4; g.strokeStyle = '#5a3a1c'; g.stroke(); g.lineWidth = 2; g.strokeStyle = GOLD; g.stroke(); g.lineWidth = 1.5; g.globalAlpha = 0.25 + 0.7 * K.w; g.strokeStyle = '#ffe9a8'; g.beginPath(); g.ellipse(x, y, rx, ry, a, -1.1, 0.9); g.stroke(); g.restore(); };
            K.beside(nose, () => ring(47, -129, 14.5, 21, 0)); ring(-1, -127, 25, 23, 0.04);
            if (f.mode !== 'line') { line(g, [[23, -132], [29, -139], [34, -133]], 3, GOLD, 1, 0.5, 0.7); line(g, [[-26, -130], [-42, -136], [-58, -142]], 2.6, GOLD, 1, 0.5, 0.7); }
            // the hair: swept up from everywhere to the bun
            const up = (u, r) => { const x = lerp(-50, 44, u); return [[x, lerp(-132, -190, clamp(u * 2.2)) - (u > 0.7 ? (u - 0.7) * -20 : 0)], [lerp(x, -10, 0.35) - 8 * (1 - u), -214 - 6 * r()], [lerp(x, -10, 0.75), -246]]; };
            K.hair([[-46, -112, 1], [-58, -146], [-62, -184], [-50, -222], [-30, -246], [4, -250], [32, -232], [48, -202], [47, -172, 1], [36, -190], [14, -199], [-12, -195], [-32, -178], [-40, -150]], SILVER, { k: 26, more: [mul([[-50, -250], [20, -256], [10, -240], [-30, -238]], 0.6, 6)], strands: (c) => hairs(c, 'tu', 46, (u, r) => up(u, r), ['#f8f2f2', '#33304e', '#a8a0b8'], { w: 2.1 }) });
            if (lit) { const s = Math.sin(K.t * 2.8) * 3; line(g, [[-52, -146], [-66, -132], [-68 + s, -112]], 1.6, '#dcd6e4', 0.85, 0.3, 0); line(g, [[-34, -240], [-56, -252], [-70 + s, -244]], 1.6, '#e8e2ea', 0.8, 0.3, 0); line(g, [[42, -200], [56, -204], [64 + s, -194]], 1.5, '#fff0dc', 0.8, 0.3, 0); line(g, [[-30, -312], [-44, -330], [-40 + s, -340]], 1.5, '#e8e2ea', 0.8, 0.3, 0); }
            K.snow([[-54, -290, 1], [-40, -324], [-10, -334], [20, -322], [30, -300, 1], [6, -310], [-22, -310]]);
        };
        N.teacher = make({
            s: 0.92, headS: 0.96, headAt: [-30, -1072], coat: COAT, head,
            throat: { S, root: [-3, -946], top: [0, -34], w: [19, 15, 17] },
            torso: [[-24, -958], [-66, -920], [-84, -838], [-70, -730], [-62, -624, 1], [44, -624, 1], [56, -740], [66, -840], [54, -922], [16, -960]],
            shN: [-54, -884], shF: [60, -888], waistW: [-64, 48], arm: { w: [36, 30, 26], l: [246, 240], M: SLEEVE, mitt: M('#4c4668', { local: '#9088a8', warm: '#c0a0a0', mid: '#80627a', hot: '#ffe0c8' }), cuff: { ...LINEN } },
            skirt: { len: 505, n: 5, lining: null }, leg: { w: [18, 15, 13], M: M('#1c1a28'), boot: M('#231a26', { local: '#4a3c48', warm: '#8a6a68' }), pts: [[-22, -100, 1], [18, -102, 1], [18, -48], [42, -24], [66, -4], [68, 20, 1], [20, 14], [-4, 20, 1], [-26, 20, 1], [-28, -10], [-24, -50]] },
            fit(p, D) { if (stands(p)) { const k = p._tool ? 0.4 : 1; p.neck = [p.neck[0] + 26 * k, p.neck[1] + 14 * k]; p.waist = [p.waist[0] - 8, p.waist[1]]; p.bulge = (p.bulge ?? -4) - 34 * k; p.head.rot = (p.head.rot ?? -0.05) - 0.03; } else { p.bulge = (p.bulge ?? -4) - 14; } bell(p, [1.05, -0.05], [0.9, 0.06]); carry(p, D); rest(p, D, 0.12, 0.86); if (idle(p)) own(p, 26, -846, { rot: 0.1 }); cover(p, D); if (stands(p) && p.feet) p.feet = [p.feet[0], [p.feet[1][0] - 34, ...p.feet[1].slice(1)]]; return p; },
            over(f, g, q, L, p) {
                lap(f, g, q, L, p, this, COAT);
                if (stands(p)) {      // one side of the coat hangs lower than the other
                    const at = skirtAt(this, q, p);
                    cloth(f, [at(0.8, 0.0, 1, 1), at(0.98, 0, 1, 1), at(1.01, 0.4), at(1.0, 1.09, 1, 1), at(0.9, 1.115), at(0.79, 1.08, 1, 1), at(0.78, 0.5)], COAT, L, { core: 34, lit: 13, more: [{ grad: [...at(0.9, 0).slice(0, 2), ...at(0.9, 1).slice(0, 2), [[0, '#0a122600'], [1, '#0a122666']]], a: 1, mode: 'multiply' }, mul([at(0.76, 0), at(0.84, 0.5), at(0.82, 1.1), at(0.74, 1.1)], 0.5, 8)] });
                    for (const v of [0.12, 0.3, 0.48]) button(f, at(0.9, v), L, 8.5, '#6a5a60');
                    if (f.lit) for (const v of [0.12, 0.3, 0.48]) line(g, [at(0.8, v + 0.05), at(0.85, v + 0.03), at(0.9, v)], 2, '#0a1226', 0.6, 0.3, 0);
                }
                // one button out: the edge runs askew, and what is left over bulges at the neck
                if (f.lit) { line(g, q([[2, -900], [16, -780], [28, -628]]), 2.8, '#120c18', 0.9, 0.4, 0.4); line(g, q([[5.5, -896], [19.5, -780], [31.5, -630]]), 1.4, '#c89a80', 0.25 + 0.5 * clamp(L.w), 0.4, 0.3); }
                for (const [x, y] of [[20, -820], [30, -752], [38, -684]]) { button(f, q.pt([x, y]), L, 8.5, '#6a5a60'); if (f.lit) line(g, q([[x - 6, y], [x - 22, y + 10], [x - 40, y + 26]]), 2.2, '#0a1226', 0.6, 0.3, 0); }
            },
            // the lace goes all the way round the foot of the neck: its back half is behind it
            collarBack(f, g, q, L) {
                f(q([[-34, -940, 1], [-37, -980, 1], [-24, -994], [-2, -999], [20, -994], [32, -981, 1], [30, -940, 1]]), mix(LINEN.base, LINEN.deep, 0.75), [{ edge: [L.d[0] * 9, 3], blur: 4, color: LINEN.mid, a: 0.5 * clamp(L.w) }], { local: mix(LINEN.local, '#3a4668', 0.4) });
                this.lace(g, q, L, f, 10, (u) => [-2.5 - 35 * Math.cos(u * Math.PI), -981 - 17 * Math.sin(u * Math.PI)], 4.4, 0.35);
            },
            lace(g, q, L, f, n, at, r, dim) { if (f.mode === 'line') return; for (let i = 0; i <= n; i++) { const [x, y] = q.pt(at(i / n)), hot = clamp((L.d[0] > 0 ? i / n : 1 - i / n) * 1.5 - 0.45) * clamp(L.w); dot(g, x, y, r, r * 0.9, 0, f.lit ? mix(mix('#8aa0c6', LINEN.hot, hot), LINEN.deep, dim) : LINEN.local); } },
            front(f, g, q, L, p) {
                // the cord of the glasses hangs: straight down from the ear, along the nape, and slack over the edge of the collar
                { const v = (p.head?.turn ?? 1) < 0 ? -1 : 1, e = onHead(q, this, p)([-55, -139]), c = q.pt([v < 0 ? 27 : -31, -981]).slice(0, 2), z = [e, ...[[0.06, 0.34], [0.2, 0.66], [0.5, 0.94], [0.8, 1.04]].map(([x, y]) => [lerp(e[0], c[0], x), lerp(e[1], c[1], y)]), c]; line(g, z, 2.6, f.lit ? '#20182c' : '#1b1b16', 0.95, 0.5, 0.7); if (f.lit) line(g, shift(z, L.d[0] * 1.3, 0), 1, '#b08a90', 0.6, 0.5, 0.6); }
                // a blouse with a neck as high as her opinion of the coat; the coat's wing that found no place
                const rimY = (x) => -979 + 13 * Math.sin((x + 37.5) / 70 * Math.PI);
                cloth(f, q([[-39, -934, 1], [-38, -980, 1], [-22, rimY(-22)], [-2, rimY(-2)], [18, rimY(18)], [33, -981, 1], [34, -936, 1], [16, -918], [-18, -918]]), LINEN, L, { core: 26, lit: 12, rim: 2.6, more: [{ paint: (c) => { for (let i = 0; i < 9; i++) { const x = -34 + i * 8.2; line(c, q([[x, rimY(x)], [x * 1.02, -950], [x * 1.06, -922]]), 2, '#2e3a58', 0.5, 0.5, 0.3); } } }] });
                this.lace(g, q, L, f, 10, (u) => { const x = lerp(-38, 33, u); return [x, rimY(x)]; }, 5, 0);
                cloth(f, q([[30, -950, 1], [58, -978, 1], [70, -930], [58, -884, 1], [36, -904]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.12), core: 20, lit: 9, rim: 3 });
                // the far half of the shawl
                cloth(f, q([[40, -950, 1], [70, -944], [98, -892], [92, -826], [58, -790], [22, -822, 1], [34, -880]]), PLUM, L, { core: 34, lit: 17, more: [mul(q([[36, -950], [62, -900], [46, -830], [24, -820], [30, -890]]), 0.5, 7)] });
                this.tail(f, g, q, L);
            },
            // the end that hangs is under the arm: the whole arm can be followed
            tail(f, g, q, L) { const n = [0, 1];
                const fr = (P0, P1, k, seed) => { const r = Motion.rng(seed); for (let i = 0; i <= k; i++) { const c = lp(P0, P1, i / k), d = add(c, [n[0] * 0 + (r() - 0.5) * 8, 30 + 8 * r()]); line(g, [add(c, [0, -8]), add(lp(c, d, 0.5), [3 * (r() - 0.5), 0]), d], 4.4, f.lit ? (i % 3 === 0 ? '#c0708a' : '#5a2850') : PLUM.local, 1, 0.3, 0.4); } };
                fr(q.pt([22, -706]), q.pt([74, -716]), 6, 'fr2');
                cloth(f, q([[22, -850, 1], [42, -858], [60, -846, 1], [82, -780], [84, -712, 1], [50, -700], [16, -704, 1], [14, -780]]), PLUM, L, { core: 36, lit: 17, more: [mul(q([[24, -850], [44, -800], [44, -700], [26, -700], [18, -800]]), 0.55, 7), mul(q([[20, -856], [62, -852], [58, -830], [30, -826]]), 0.5, 5)] });
                f(q([[26, -842, 1], [42, -856], [58, -842], [52, -824], [34, -824]]), '#7a8a9a', [{ edge: [L.d[0] * 10, L.d[1] * 10], blur: 3, color: '#fff0d0', a: clamp(L.w) }, { edge: [-3, 3], blur: 1.6, color: '#20243a', a: 0.8 }], { local: '#b8c4cc' });
            },
            near(f, g, q, L, p) {      // the plum shawl: thrown round, one end over the other, a fringe with knots
                const J = p.J.near, n = unit(sub(J.E, J.A)), o = [-n[1], n[0]], s = o[0] < 0 ? 1 : -1, e = lp(J.A, J.E, 0.5), a = add(e, [o[0] * s * 52, o[1] * s * 52]), T0 = unit(sub(q.pt([0, -700]), q.pt([0, -900]))), fw = smooth(0.08, 0.5, T0[1] * n[0] - T0[0] * n[1]), b = add(e, [-o[0] * s * lerp(52, 40, fw), -o[1] * s * lerp(52, 40, fw)]), c1 = q.pt([30, -816]), P2 = q.pt([20, lerp(-886, -918, fw)]).slice(0, 2), out = (u, k) => { const m = lp(b, P2, u), v = unit(sub(m, lp(J.A, e, 0.3))); return add(m, v, k); };
                const fr = (P0, P1, k, seed) => { const r = Motion.rng(seed); for (let i = 0; i <= k; i++) { const c = lp(P0, P1, i / k), d = add(c, [n[0] * 0 + (r() - 0.5) * 8, 30 + 8 * r()]); line(g, [add(c, [0, -8]), add(lp(c, d, 0.5), [3 * (r() - 0.5), 0]), d], 4.4, f.lit ? (i % 3 === 0 ? '#c0708a' : '#5a2850') : PLUM.local, 1, 0.3, 0.4); } };
                fr(a, b, 9, 'fr1');
                cloth(f, [q.pt([-40, -958, 1]), q.pt([-84, -930]), add(J.A, [o[0] * s * 54, o[1] * s * 48]), [...a, 1], add(lp(a, b, 0.5), n, 14), [...b, 1], lp(lp(b, c1, 0.6), out(0.36, 20), fw), lp(q.pt([40, -836]), out(0.72, 12), fw), P2, q.pt([-14, -940, 1])], PLUM, L, { core: 56, lit: 22, more: [mul([q.pt([-14, -930]), q.pt([10, -870]), lp(a, b, 0.95), lp(a, b, 0.7)], 0.55, 9), mul([q.pt([-60, -940]), lp(a, b, 0.42), lp(a, b, 0.58), q.pt([-44, -930])], 0.45, 7)] });
                // folded back, the forearm lies in front of everything: elbow to cuff in one piece, and its shadow under it
                const d1 = unit(sub(J.E, J.A)), d2 = unit(sub(J.W, J.E)), k = Math.acos(clamp(d1[0] * d2[0] + d1[1] * d2[1], -1, 1));
                if (k > 1) {
                    const v = [-d2[1], d2[0]], at = (u, h, c) => [...add(lp(J.E, J.W, u), v, h), c], up = v[1] < 0 ? 1 : -1;
                    if (f.lit) { g.save(); g.clip(shape(q(this.torso))); line(g, [at(0.3, -up * 20), at(0.6, -up * 24), at(0.9, -up * 24)].map((c) => add(c, [2, 7])), 22, '#0a1226', 0.42, 0.25, 0.5); g.restore(); }
                    cloth(f, [at(0, -31), at(0.3, -32), at(0.62, -30), at(0.94, -27, 1), at(0.94, 27, 1), at(0.62, 30), at(0.3, 32), at(0, 31)], SLEEVE, L, { core: 27, lit: 13, rim: 4.2, opt: { fade: f.lit ? [...at(0.02, 0).slice(0, 2), ...at(0.24, 0).slice(0, 2)] : null }, more: [mul([at(0.5, -up * 34), at(0.62, up * 8), at(0.7, up * 6), at(0.62, -up * 34)], 0.4, 5)] });
                }
            },
        });
    }
    // ================================================================= the woodcutter
    // A pear with a beard to the belt. The only one who was asleep at the table. He laughs first and asks later.
    {
        const S = SKIN.woodcutter, GINGER = { base: '#532a1c', local: '#b0602e', deep: '#26121a', mid: '#8a4620', warm: '#cc7434', glow: '#f4a250', hot: '#ffd092', soft: '#66587e', cool: '#a69cc4' }, FURH = { base: '#30262c', local: '#74604e', deep: '#120e16', mid: '#5c4234', warm: '#a07850', hot: '#f2cc96', soft: '#46587e', cool: '#8fb0d8' }, JERSEY = M('#2a3a1c', { local: '#6f8048', mid: '#5f5c2c', warm: '#96883e', glow: '#ceb060', hot: '#f4dc94', soft: '#326250', cool: '#7fb8c0' }), TROUS = M('#2c2430', { local: '#645660', mid: '#5c423c', warm: '#947058', hot: '#ecc394' }), FELT = M('#443f4a', { local: '#8d8680', mid: '#76605a', warm: '#ae9078', hot: '#ffe0b4', soft: '#566f9c' });
        const face = [[-58, -196], [0, -210], [50, -198], [62, -164], [68, -130], [66, -92], [48, -50], [0, -30], [-44, -48], [-68, -92], [-66, -146]];
        const nose = [[13, -158], [15, -140], [4, -126], [-2, -106], [4, -86], [22, -74], [44, -72], [66, -80], [80, -98], [80, -120], [68, -137], [52, -143], [40, -148], [34, -160]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, s = h.mouth === 'smile' ? 1 : 0, o = h.mouth === 'o' ? 0.7 : h.mouth === 'pant' ? 1 : 0, sw = Math.sin(K.t * 2.4) * 0.02;
            // the beard hangs to the plumb whatever the head does
            const a = (h.tail ?? 0) + sw, B = (pts) => pts.map(([x, y, k]) => { const v = smooth(-60, 260, y), c = Math.cos(a * v), q = Math.sin(a * v); return [10 + (x - 10) * c - (y + 50) * q, -50 + (x - 10) * q + (y + 50) * c, k]; });
            K.skin(face, { nose, u: 126, blood: [[-34, -100, 30, 24, 0, 0.85], [62, -102, 12, 22, 0, 0.7]], shade: [
                [[[-90, -230], [90, -230], [80, -178], [36, -186], [-10, -182], [-44, -166], [-56, -120], [-90, -120]], 0.88, 8]] });
            K.socket(face, [[-6, -148, 23, 23], [44, -150, 14, 21]]);
            K.beside(nose, () => K.eye({ c: [44, -150], r: [12, 17], p: [1.6, 0], pr: [4.4, 6.8], lid: 0.2, tilt: 0.12, low: 0.12 }));
            K.eye({ c: [-5, -149], r: [18.5, 18.5], p: [4, 0], pr: [5.6, 7.6], lid: 0.2, tilt: -0.1, low: 0.12, near: true });
            K.folds([[[[-23, -133], [-10, -125], [6, -130]], 2.2, 0.6], [[[-25, -146], [-36, -152], [-46, -160]], 1.9, 0.6], [[[-26, -141], [-38, -142], [-49, -146]], 1.9, 0.6], [[[-25, -136], [-37, -132], [-48, -131]], 1.9, 0.55], [[[58, -146], [63, -150]], 1.6, 0.5], [[[-14, -120], [-34, -122], [-48, -114]], 2, 0.4, '#8a3f34']]);
            // brows: two more pieces of beard
            const bushy = (x0, x1, y0, y1, arc, n, seed) => { const r = Motion.rng(seed), T = [], U = []; for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u) - arc * Math.sin(u * 3.14); U.push([x, y + 5]); T.push([x + 2, y - 7 - 3 * r()], [x + (x1 > x0 ? 1 : -1) * 5, y - 12 - 4 * r(), 1]); } return [[...U[0], 1], ...T, [...U[n], 1], ...U.slice(1, n).reverse()]; };
            K.brow(face, bushy(14, -36, -176, -168, 9, 5, 'wb1'), GINGER, { k: 14, hc: '#f0a45c', hairs: [[[8, -176], [0, -186], [-6, -190]], [[-6, -180], [-16, -188], [-22, -190]], [[-18, -178], [-28, -182], [-34, -180]]] });
            K.brow(face, bushy(31, 62, -178, -170, 6, 4, 'wb2'), GINGER, { k: 14, hc: '#ffc27a', hairs: [[[38, -178], [46, -188], [52, -190]], [[48, -178], [56, -184], [60, -182]]] });
            // the beard: one river from the ears to the belt, ending in locks
            const bd = B([[-60, -160, 1], [-74, -140], [-86, -100], [-108, -44], [-124, 30], [-128, 110], [-112, 180], [-98, 236], [-96, 276, 1], [-74, 252], [-64, 290], [-50, 324, 1], [-40, 290], [-22, 320], [2, 356, 1], [14, 312], [30, 326], [48, 336, 1], [50, 290], [70, 286], [86, 284, 1], [84, 238], [104, 170], [114, 90], [108, 10], [96, -50], [80, -92], [70, -112, 1], [62, -84], [44, -66], [20, -58], [-14, -62], [-36, -80], [-50, -112]]);
            const flow = (u, r) => { const x = lerp(-1, 1, u), y0 = -60 + 190 * r(), k = lerp(0.62, 1, clamp((y0 + 60) / 120)); return B([[8 + x * 88 * k, y0], [2 + x * 112, y0 + 60], [-4 + x * 100, y0 + 130], [-6 + x * 76, y0 + 190]]); };
            K.hair(bd, GINGER, { k: 62, more: [
                mul(B([[-90, -110], [-40, -80], [0, -56], [50, -64], [80, -90], [70, -20], [20, 8], [-40, -4], [-90, -50]]), 0.55, 12, '#3a1420'),
                mul(B([[-60, 40], [-30, 60], [-40, 180], [-60, 270], [-84, 200], [-80, 110]]), 0.5, 11, '#3a1420'), mul(B([[10, 60], [34, 90], [30, 220], [8, 330], [-6, 240], [2, 140]]), 0.5, 11, '#3a1420'), mul(B([[64, 40], [80, 80], [72, 200], [54, 260], [54, 160]]), 0.4, 9, '#3a1420'),
                { paint: (c) => hairs(c, 'wg', 16, (u, r) => { const x = r() < 0.5 ? -34 - 14 * r() : 44 + 12 * r(); return B([[x, -40], [x * 1.25, 60], [x * 1.1, 170], [x * 0.8, 250]]); }, ['#c8b8b4', '#e8d8c8'], { w: 3 }), a: 0.6 }],
                strands: (c) => hairs(c, 'wbd', 120, flow, ['#f0a050', '#2a1018', '#7a3a1c', '#ffc27a', '#2a1018'], { w: 2.9 }), sa: 0.85 });
            // the mouth in the middle of it all
            K.mouth({ at: [28, -52 + 2 * s], w: [18, 16], lip: [4, 9], curve: s ? 0 : 1, rest: 'smile', teeth: (c, x, y, H) => { c.fillStyle = '#eadcc4'; c.fill(shape([[x - 14, y - H], [x + 14, y - H], [x + 12, y - H * 0.15], [x - 12, y - H * 0.1]])); } });
            const ear = [[-58, -152], [-70, -168], [-86, -160], [-90, -138], [-80, -116], [-66, -112], [-58, -126]];
            K.ear(ear, [[-64, -148], [-78, -156], [-82, -138], [-74, -122], [-67, -130]], { u: 38, lines: [[[[-65, -150], [-79, -158], [-83, -138], [-75, -121]], 2, 0.6]] });
            K.nose(nose, { fade: [22, -158, 27, -132], tip: [46, -96], k: 33, wing: [[4, -118], [-1, -104], [6, -88], [18, -80]], hole: [[24, -75, 1], [34, -81], [46, -78], [50, -72, 1], [36, -72]], more: [{ paint: (c) => { line(c, [[46, -128], [55, -119], [58, -106]], 1.5, '#b8341e', 0.5); line(c, [[22, -110], [28, -101], [38, -96]], 1.4, '#8a1c1c', 0.4); }, a: 0.7, blur: 0.7 }] });
            // the moustache falls over it like two sleeping foxes
            const wing = (sd) => { const q = (x, y, c) => [32 + sd * x, y, c]; return sd < 0 ? [q(0, -76, 1), q(20, -80), q(48, -70), q(78, -46 - 4 * s), q(104, -34 - 14 * s, 1), q(84, -24 - 6 * s), q(50, -28 - 5 * o), q(22, -44 - 5 * o), q(4, -58 - 4 * o, 1)] : [q(0, -76, 1), q(16, -78), q(36, -68), q(56, -46 - 4 * s), q(76, -38 - 14 * s, 1), q(60, -26 - 6 * s), q(34, -30 - 5 * o), q(14, -46 - 5 * o), q(0, -58 - 4 * o, 1)]; };
            for (const sd of [1, -1]) K.hair(wing(sd), GINGER, { k: 18, more: [{ edge: [0, 6], blur: 4, color: GINGER.deep, a: 0.6 }], strands: (c) => hairs(c, 'wm' + sd, 22, (u) => { const L0 = sd < 0 ? 96 : 68, y = -76 + 16 * u; return [[32 + sd * 2, y], [32 + sd * L0 * 0.45, y + 8 + 10 * u], [32 + sd * L0 * 0.9, -42 + 12 * u - 12 * s]]; }, ['#f6ae5e', '#2a1018', '#ffd092', '#7a3a1c'], { w: 2.5 }) });
            if (h.hat !== false) {
                // half an animal: nobody has asked him which
                K.fur([[-78, -182], [-104, -216], [-108, -262], [-84, -304], [-36, -326], [18, -322], [66, -296], [88, -254], [84, -212], [66, -190], [20, -204], [-30, -200]], FURH, 'wfh', { len: 15, step: 4.6, rows: 8, lean: 1.3, w: 3.4, dir: [-0.6, 0.85], core: 62, lit: 26, more: [mul([[-110, -190], [90, -190], [84, -214], [20, -222], [-60, -218]], 0.6, 9)] });
                K.snow([[-96, -280, 1], [-70, -326], [-20, -342], [34, -334], [74, -300, 1], [26, -314], [-24, -320], [-66, -300]]);
            } else {
                // what a hat does to hair in forty years
                K.hair([[-56, -146, 1], [-78, -164], [-92, -200], [-84, -226, 1], [-76, -222], [-62, -250], [-30, -262, 1], [-20, -250], [10, -258], [40, -246, 1], [44, -232], [62, -216], [70, -186, 1], [60, -184], [50, -196], [20, -206], [-14, -204], [-42, -186]], GINGER, { k: 26, more: [mul([[-90, -204], [-40, -218], [20, -222], [66, -206], [60, -198], [20, -210], [-40, -204], [-88, -190]], 0.5, 4, '#3a1420')], strands: (c) => hairs(c, 'wht', 46, (u, r) => { const x = lerp(-70, 58, u); return [[x + 6, -196 - 6 * r()], [x, -218 - 10 * r()], [x - 14 + 10 * r(), -238 - 18 * r()]]; }, ['#f0a050', '#2a1018', '#ffc27a', '#7a3a1c'], { w: 2.6 }) });
            }
        };
        const knit = (q) => ({ paint: (c) => {      // stars and teeth, white on moss, round the yoke
            const row = (y, h, n, k) => { for (let i = 0; i < n; i++) { const x = lerp(-240, 230, i / (n - 1)), cx = Math.abs(x) / 240, yy = y + 34 * cx * cx; line(c, q([[x - 9, yy + h], [x, yy], [x + 9, yy + h]]), 5, k, 0.85, 0.5, 0.5); } };
            row(-856, 14, 26, '#cfc8a8'); row(-838, 14, 26, '#cfc8a8'); for (let i = 0; i < 13; i++) { const x = lerp(-226, 220, i / 12), yy = -796 + 34 * (x / 240) ** 2; for (const [dx, dy] of [[0, -14], [10, -7], [10, 7], [0, 14], [-10, 7], [-10, -7]]) line(c, q([[x, yy], [x + dx, yy + dy]]), 4.6, '#cfc8a8', 0.8, 0.7, 0.5); } row(-764, 14, 26, '#8a3a20');
            for (let y = -900; y < -520; y += 13) line(c, q([[-260, y + 26], [0, y], [240, y + 24]]), 2.2, '#0f1810', 0.3, 0.5, 0.6);
        }, a: 0.75 });
        N.woodcutter = make({
            s: 1.0, headS: 0.98, headAt: [44, -944], coat: JERSEY, handS: 1.12, head,
            torso: [[-40, -962], [-104, -924], [-164, -824], [-222, -716], [-246, -608], [-216, -520], [-80, -486], [80, -488], [196, -526], [226, -614], [210, -720], [158, -826], [100, -924], [36, -962]],
            shN: [-92, -880], shF: [86, -884], waistW: [-190, 172], arm: { w: [64, 54, 42], l: [244, 234], M: JERSEY, mitt: M('#5a4028', { local: '#a87c48', warm: '#cc9450', mid: '#94622e', hot: '#ffe0a8' }), cuff: JERSEY },
            skirt: { len: 210, n: 3, M: TROUS, lining: null }, leg: { w: [84, 66, 50], M: TROUS, boot: FELT, pts: [[-54, -150, 1], [50, -152, 1], [48, -70], [74, -44], [98, -16], [98, 21, 1], [-58, 22, 1], [-62, -20], [-52, -80]] },
            fit(p, D) { widen(p, 46); bell(p, [0.1, 0], [0.1, 0.02]); if (stands(p)) { p.waist = [p.waist[0], p.waist[1] - 20]; p.neck = [p.neck[0], p.neck[1] - 20]; } rest(p, D, 0.4, 0.76); if (idle(p)) own(p, 0, -742, { rot: 0.2 }); else if (p.near.kind === 'hang') { mv(p.near, stands(p) ? -110 : -30, stands(p) ? 40 : 0); } carry(p, D, { hi: [0.86, -0.2], lo: [0.7, 0.36] }); if (p._tool) { mv(p.far, 50); mv(p.near, 50); } if (!stands(p)) mv(p.far, 20); if (stands(p) && !p._tool) p.neck = [p.neck[0] - 16, p.neck[1]]; return p; },
            over(f, g, q, L, p) {
                if (f.lit) { g.save(); g.clip(shape(q(this.torso))); knit(q).paint(g); g.restore(); cloth(f, q(this.torso), JERSEY, L, { fill: '#0000', core: 92, lit: 38, w: 0.55, cool: 0.7, more: [mul(q([[-130, -900], [-40, -930], [20, -820], [-10, -720], [-130, -660], [-230, -660]]), 0.55, 20), mul(q([[-250, -580], [-120, -540], [60, -530], [230, -580], [200, -480], [-200, -480]]), 0.6, 16)], opt: { grain: 0 } }); }
                // the trousers, up where he likes them, and the braces that do all the work
                if (stands(p)) {
                    const hip = q.pt([-10, -590]), T0 = (x, y) => [...q.pt([x, y]).slice(0, 2), 1];
                    g.save(); g.clip(shape([T0(-224, -540), T0(-120, -508), T0(40, -502), T0(206, -540), [700, -300, 1], [700, 200, 1], [-700, 200, 1], [-700, -300, 1]]));
                    for (const [i, dx, hx, k] of [[1, 22, 76, 0.6], [0, -16, -104, 1]]) { const ft = p.feet[i], a = ft[2] ?? 0, H = add(hip, [dx, 0]), an = add(ft, [Math.sin(a) * 58, -Math.cos(a) * 58]), [E, W] = F.ik(H, an, 292, 262, -1), T = q.pt([hx, -506]).slice(0, 2), z0 = lp(E, W, 0.42), z1 = lp(E, W, 0.12);
                        cloth(f, ribbon([T, lp(T, E, 0.45), E, lp(E, W, 0.42)], [88, 104, 72, 60]), TROUS, { ...L, w: L.w * k }, { core: 62, lit: 22, more: [mul(ell(E[0] - 30, E[1] - 6, 50, 9, -0.3), 0.6, 7), mul(ell(E[0] - 34, E[1] - 38, 60, 9, -0.4), 0.45, 8)], opt: { fade: f.lit ? [...z0, ...z1] : null } }); }
                    g.restore();
                    cloth(f, q([[-226, -566, 1], [-120, -530], [40, -524], [204, -566, 1], [202, -500], [180, -452], [120, -424], [0, -408], [-110, -424], [-176, -462], [-216, -512]]), TROUS, L, { core: 60, lit: 22, more: [mul(q([[-14, -530], [22, -530], [22, -400], [-14, -400]]), 0.6, 10), { mass: q([[-240, -580], [0, -530], [220, -580], [214, -540], [20, -490], [-230, -530]]), blur: 12, color: TROUS.deep, a: 0.8, spray: 0.3 }], opt: { fade: f.lit ? [...q.pt([0, -412]).slice(0, 2), ...q.pt([0, -486]).slice(0, 2)] : null } });
                }
                for (const [s, k] of [[[[-72, -948], [-138, -820], [-176, -700], [-168, -548]], 1], [[[70, -940], [130, -820], [160, -700], [146, -548]], 0.8]]) { cloth(f, ribbon(q(s), 13), LEATHER, L, { core: 12, lit: 6, rim: 2.4, more: [{ paint: (c) => { line(c, q(s.map(([x, y]) => [x - 7, y])), 1.6, '#e0a870', 0.5, 0.5, 0.6); line(c, q(s.map(([x, y]) => [x + 7, y])), 1.6, '#e0a870', 0.5, 0.5, 0.6); }, a: 0.7 }] }); if (stands(p)) button(f, q.pt([s[3][0], s[3][1] + 2]), L, 11 * k, '#7a6a5a'); }
            },
            near(f, g, q, L, p) { cap(f, g, q, this, p.J.near, JERSEY, L, { neck: [[-64, -958], [-96, -950]], chest: [[-40, -800], [-44, -900]], k: 0.4 }); },
        });
    }
    // ================================================================= the mother
    // Tall, broad, tired and standing. There was nobody to leave the baby with, so the baby comes too, inside
    // the coat, asleep: the only one in the village who will not remember it.
    {
        const S = SKIN.mother, DARK = { ...M('#2a1c24'), local: '#5a4038', mid: '#5c3a34', warm: '#94644c', hot: '#f0b888', cool: '#7a8cc4', deep: '#120a12' }, MUSTARD = M('#5e4212', { local: '#c0902c', mid: '#94641c', warm: '#d09434', glow: '#f8c060', hot: '#ffe49c', soft: '#6a7068', cool: '#b0bca8', deep: '#2a1c16' }), COAT = M('#15343c', { local: '#3e6a72', mid: '#4c5a56', warm: '#8c8668', glow: '#cca878', hot: '#f4d09c', soft: '#246a88', cool: '#66b0d8' }), WRAP = M('#4c3a40', { local: '#a8927c', mid: '#7a5c50', warm: '#b48c6c', glow: '#dcb088', hot: '#ffdcae', soft: '#5a6084', cool: '#9cb0d8' }), CAPB = M('#6a3a3c', { local: '#c08078', warm: '#dca088', hot: '#ffe0c0', soft: '#7a70a0' });
        const face = [[-46, -190], [0, -204], [42, -194], [54, -168], [53, -142], [62, -118], [58, -84], [48, -46], [36, -14], [14, 2], [-10, -3], [-38, -30], [-54, -74], [-56, -136]];
        const nose = [[13, -164], [16, -142], [11, -120], [4, -102], [6, -88], [20, -83], [38, -80], [54, -82], [64, -91], [62, -104], [56, -118], [54, -132], [44, -146], [32, -166]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, kr = h.hat !== false, tl = h.tail ?? 0, wv = (x, y, k = 1) => [x + 5 * k * Math.sin(K.t * 3 - x * 0.02), y + 4 * k * Math.sin(K.t * 3 + 1 - x * 0.02)];
            if (kr) {      // the ends of the kerchief, hanging from the nape
                for (const [z, k] of [[[[-78, -134, 1], [-112, -128], [-136, -100], wv(-150, -56), [...wv(-178, -26), 1], wv(-142, -22), [...wv(-122, -2), 1], [-112, -60], [-94, -98], [-70, -116, 1]], 0.4], [[[-82, -134, 1], [-100, -104], [-104, -56], wv(-116, -6), [...wv(-124, 40), 1], wv(-100, 26), [...wv(-78, 32), 1], [-76, -20], [-72, -76], [-64, -122, 1]], 0.8]]) K.cloth(rot(z, tl * 0.6, [-74, -134]), MUSTARD, { core: 20, lit: 8, w: k, more: [mul([z[0], z[2], z[4], z[5], z[7]].map(([x, y]) => [x + 8, y]), 0.55, 5)] });
            }
            K.skin([[-34, -50, 1], [-34, 10], [-42, 50], [-52, 78, 1], [40, 80, 1], [32, 50], [28, 20], [24, -20, 1]], { u: 74, shade: [[[[-60, -60], [60, -50], [44, 14], [10, 30], [-44, 24]], 0.85, 9]] });
            K.skin(face, { nose, u: 118, blood: [[-28, -84, 26, 20, 0, 0.55], [56, -92, 10, 16, 0, 0.45]], shade: [
                [[[-80, -220], [80, -220], [70, -178], [34, -186], [-6, -182], [-36, -164], [-48, -120], [-80, -120]], 0.85, 8],
                [[[-56, -76], [-34, -56], [-20, -28], [-14, -4], [-34, -10], [-56, -40]], 0.55, 9, '#5d3446'], [[[8, -32], [24, -27], [40, -31], [34, -21], [14, -21]], 0.6, 4, '#7c3c48']] });
            const ear = [[-50, -140], [-62, -154], [-76, -146], [-78, -124], [-70, -102], [-58, -98], [-50, -114]];
            K.ear(ear, [[-56, -136], [-68, -144], [-71, -126], [-64, -110], [-58, -118], [-62, -130]], { u: 36, lines: [[[[-57, -138], [-69, -146], [-72, -126], [-65, -108]], 2, 0.6]] });
            if (lit) { g.save(); g.lineWidth = 3; g.strokeStyle = '#8a5a20'; g.beginPath(); g.ellipse(-64, -84, 8, 11, 0, 0, 7); g.stroke(); g.lineWidth = 1.6; g.strokeStyle = '#ffdf9c'; g.globalAlpha = 0.3 + 0.7 * K.w; g.beginPath(); g.ellipse(-64, -84, 8, 11, 0, -1.2, 1.4); g.stroke(); g.restore(); }
            K.socket(face, [[-4, -140, 26, 24], [44, -141, 15, 22]]);
            K.beside(nose, () => K.eye({ c: [44, -142], r: [12.5, 16], p: [2.4, 1], pr: [4.8, 7.4], lid: 0.36, tilt: 0.12 }));
            K.eye({ c: [-4, -140], r: [21, 17.5], p: [5, 1], pr: [6.4, 8.4], lid: 0.36, tilt: -0.14, near: true });
            if (lit && !(h.blink > 0.6)) for (const q of [[[-22, -148], [-29, -152], [-35, -151]], [[-23, -145], [-31, -146], [-37, -143]], [[56, -147], [59, -149], [62, -148]]].slice(0, h.blink > 0.35 ? 2 : 3)) line(g, q, 2, '#1a0c14', 0.95, 0.3, 0);
            K.folds([[[[-26, -128], [-14, -116], [2, -114], [10, -119]], 2.6, 0.75, '#4a2440'], [[[-22, -118], [-10, -107], [6, -108]], 2, 0.5, '#4a2440'], [[[36, -124], [44, -119], [53, -124]], 2, 0.6, '#7a2f34'], [[[2, -92], [-8, -76], [-8, -58]], 2, 0.45]]);
            K.brow(face, [[-34, -166, 1], [-24, -177], [-6, -180], [14, -173, 1], [15, -164, 1], [-4, -169], [-20, -167]], DARK, { k: 9, hc: '#8a5a4c', hairs: [[[-22, -170], [-12, -175], [-2, -176]]] });
            K.brow(face, [[31, -175, 1], [42, -180], [55, -172, 1], [55, -165, 1], [43, -171], [32, -167, 1]], DARK, { k: 9 });
            K.mouth({ at: [25, -48], w: [19, 17], lip: [8, 11], curve: 1, col: '#9a4844', teeth: (c, x, y, H) => { c.fillStyle = '#eee0cc'; c.fill(shape([[x - 13, y - H], [x + 14, y - H], [x + 11, y - H * 0.2], [x - 11, y - H * 0.15]])); } });
            K.nose(nose, { fade: [21, -164, 26, -136], tip: [56, -92], k: 22, wing: [[6, -108], [2, -97], [6, -86], [15, -83]], hole: [[20, -82, 1], [28, -87], [39, -84], [43, -79, 1], [32, -79]] });
            const lock = () => { K.hair([[14, -196, 1], [-16, -192], [-40, -174], [-52, -144], [-56, -112], [-52, -84, 1], [-46, -106], [-42, -138], [-28, -162], [-6, -178], [16, -186, 1]], DARK, { k: 10, strands: (c) => hairs(c, 'mo1', 12, (u) => [[8, -194 + u * 8], [-28 + u * 4, -180 + u * 14], [-48 + u * 5, -140], [-52 + u * 4, -100]], ['#a8705a', '#0c060c'], { w: 1.9 }) }); K.hair([[12, -196, 1], [38, -192], [52, -176], [56, -152, 1], [46, -170], [32, -182], [14, -187, 1]], DARK, { k: 8 }); };
            if (kr) {
                lock();
                const dots = { paint: (c) => { const r = Motion.rng('mk'); for (let i = 0; i < 7; i++) for (let j = 0; j < 10; j++) { const x = -112 + j * 20 + (i % 2) * 10, y = -276 + i * 21 + 0.12 * x; c.fillStyle = '#ffe6b8'; dot(c, x, y, 2.6); for (const [a2, b2] of [[0, -6], [5.5, 2], [-5.5, 2]]) dot(c, x + a2, y + b2, 1.3); } }, a: 0.55 };
                K.cloth([[-60, -116, 1], [-84, -130], [-104, -158], [-114, -196], [-98, -232, 1], [-66, -258], [-24, -272], [20, -266], [50, -244], [63, -212], [64, -178, 1], [44, -196], [16, -206], [-18, -200], [-44, -176], [-54, -144]], MUSTARD, { core: 50, lit: 22, more: [dots,
                    mul([[-66, -116], [-56, -150], [-42, -180], [-14, -206], [18, -212], [50, -200], [36, -218], [0, -226], [-38, -210], [-66, -176], [-76, -130]], 0.55, 7),
                    ...[[[-78, -132], [-84, -176], [-60, -222], [-20, -250], [-52, -216], [-72, -176]], [[-74, -132], [-66, -176], [-34, -212], [10, -232], [-28, -204], [-56, -168]], [[-84, -134], [-102, -170], [-102, -212], [-92, -176]]].map((z) => mul(z, 0.75, 3.4)),
                    ...[[[-82, -140], [-92, -180], [-74, -226], [-36, -258], [-62, -222], [-78, -180]], [[-72, -140], [-72, -176], [-46, -212], [-4, -240], [-36, -208], [-60, -172]]].map((z) => ({ mass: z.map(([x, y]) => [x + 6, y + 3]), blur: 3, color: MUSTARD.warm, a: 0.35 + 0.3 * K.w }))] });
                K.cloth([[-62, -112, 1], [-57, -146], [-44, -177], [-18, -202], [16, -208], [46, -199], [65, -176, 1], [62, -170, 1], [44, -190], [16, -200], [-14, -194], [-38, -171], [-50, -142], [-55, -112, 1]], MUSTARD, { fill: mix(MUSTARD.base, MUSTARD.warm, 0.2), core: 8, lit: 4, rim: 2.2 });
                K.cloth([[-62, -122], [-76, -112], [-92, -122], [-94, -142], [-80, -152], [-66, -144]], MUSTARD, { core: 16, lit: 7, more: [mul([[-94, -140], [-74, -132], [-62, -122], [-70, -140]], 0.5, 4)] });
                K.snow([[-96, -224, 1], [-78, -262], [-40, -284], [6, -284], [40, -264, 1], [2, -272], [-40, -268], [-76, -244]]);
            } else {
                // the kerchief off: a heavy dark mass, twisted low on the neck
                K.hair([[-54, -120], [-80, -138], [-104, -126], [-112, -96], [-96, -70], [-70, -68], [-54, -90]], DARK, { k: 26, strands: (c) => hairs(c, 'mo3', 18, (u, r) => { const a0 = r() * 6, R = 0.4 + 0.6 * r(); return [0, 0.8, 1.6].map((q) => [-82 + Math.cos(a0 + q) * 26 * R, -98 + Math.sin(a0 + q) * 28 * R]); }, ['#a8705a', '#0c060c'], { w: 2.2 }) });
                K.hair([[-56, -102, 1], [-84, -122], [-92, -168], [-78, -216], [-44, -240], [4, -242], [40, -224], [58, -188], [56, -156, 1], [44, -176], [22, -194, 1], [-2, -190], [-30, -170], [-44, -138]], DARK, { k: 40, strands: (c) => hairs(c, 'mo2', 50, (u, r) => { const v = r(); return [[22, -196 - 34 * v], [-14 - 20 * v, -190 - 30 * v], [-48 - 26 * v, -154 - 20 * v], [-62 - 14 * v, -112]]; }, ['#b07a60', '#0c060c', '#7a4c40'], { w: 2.3 }) });
                if (lit) line(g, [[22, -194], [18, -218], [6, -240]], 2.4, '#c98262', 0.6, 0.5, 0.2);
            }
            if (lit) { const s = Math.sin(K.t * 2.7) * 3; line(g, [[-6, -186], [-22, -160], [-20 + s, -136], [-30 + s, -118]], 2.2, '#5a3a38', 0.95, 0.3, 0); line(g, [[-48, -110], [-52, -84], [-44 + s, -66]], 2, '#5a3a38', 0.9, 0.3, 0); }
        };
        // the bundle against her chest, in the trunk's frame: a woollen wrap, a knitted cap, a cheek and a nose
        const baby = (f, g, q, L, p) => {
            const t = p.t ?? 0, br = 2.2 * Math.sin(t * 2.1), B = (pts) => q(pts.map(([x, y, k]) => [x, y + br * 0.5, k])), S0 = SKIN.boy;
            cloth(f, B([[18, -850, 1], [14, -896], [34, -936], [62, -958], [78, -972, 1], [98, -954], [132, -942], [152, -912], [160, -884, 1], [152, -840], [100, -800], [40, -816]]), WRAP, L, { core: 30, lit: 12, rim: 2.8, more: [mul(B([[30, -890], [60, -940], [150, -920], [150, -870], [60, -840]]), 0.7, 8), ...[[[24, -900], [44, -938], [76, -968], [52, -934], [36, -896]], [[82, -966], [112, -944], [146, -910], [112, -936]]].map((z) => mul(B(z), 0.6, 3))] });
            f(B([[56, -878], [74, -906], [104, -912], [128, -898], [135, -876], [130, -850], [100, -832], [66, -844]]), S0.base, [{ edge: [L.d[0] * 46, L.d[1] * 46], blur: 9, color: S0.warm, a: clamp(L.w), spray: 0.1 }, { edge: [L.d[0] * 20, L.d[1] * 20], blur: 8, color: S0.hot, a: 0.7 * clamp(L.w) }, { mass: q(ell(92, -862, 15, 11)), blur: 7, color: S0.blood, a: 0.6 }, mul(B([[50, -920], [140, -920], [136, -892], [96, -888], [66, -868]]), 0.8, 5, '#5b2f48')], { local: S0.local });
            f(B([[116, -886], [128, -888], [142, -878], [142, -865], [129, -860], [117, -866]]), '#c06a58', [{ edge: [L.d[0] * 12, L.d[1] * 12], blur: 4, color: '#ffc09a', a: clamp(L.w) }, { edge: [0, 5], blur: 3, color: '#7c3344', a: 0.6, mode: 'multiply' }, { edge: [L.d[0] * 1.8, L.d[1] * 1.8], blur: 0.8, color: '#ffe9c4', a: 0.9 * clamp(L.w) }], { local: '#e09a88', fade: f.lit ? [...q.pt([114, -876]).slice(0, 2), ...q.pt([125, -875]).slice(0, 2)] : null });
            if (f.lit) { line(g, B([[90, -877], [99, -870], [110, -875]]), 2.8, '#3a1a24', 0.95, 0.5, 0.1); line(g, B([[93, -872], [92, -867]]), 1.6, '#3a1a24', 0.8, 0.5, 0.1); line(g, B([[101, -870], [102, -865]]), 1.6, '#3a1a24', 0.8, 0.5, 0.1); }
            cloth(f, B([[48, -846, 1], [40, -896], [60, -934], [98, -946], [130, -928], [140, -892, 1], [118, -894], [92, -890], [72, -872], [62, -844, 1]]), CAPB, L, { core: 24, lit: 10, rim: 2.6, more: [{ paint: (c) => { for (let i = 0; i < 10; i++) { const u = i / 9; line(c, B([[lerp(50, 136, u), lerp(-850, -894, Math.sin(u * 1.6))], [lerp(56, 126, u), -906 - 14 * Math.sin(u * 3.1)], [92, -944]]), 2.4, '#3a1a24', 0.6, 0.4, 0.2); } } }] });
            fur(f, q(ell(78, -952 + br * 0.5, 10, 10)), { ...FLEECE }, L, 'bpom', { len: 5, step: 3.4, rows: 2, lean: 0.3, w: 2.4, core: 8, lit: 4 });
            // the wrap comes up to the nose: she tucked it in twice on the way
            cloth(f, B([[24, -850, 1], [60, -850], [96, -846], [122, -858], [146, -856, 1], [156, -826], [120, -796], [50, -800]]), WRAP, L, { core: 30, lit: 13, rim: 3, more: [mul(B([[60, -838], [100, -828], [140, -836], [120, -820], [80, -816]]), 0.45, 5)] });
        };
        N.mother = make({
            s: 1.0, headS: 0.94, headAt: [32, -1004], coat: COAT, head,
            torso: [[-42, -960], [-108, -922], [-132, -836], [-120, -730], [-150, -622, 1], [-20, -606], [138, -622, 1], [160, -700], [176, -780], [150, -850], [112, -918], [48, -960]],
            shN: [-88, -872], shF: [82, -880], waistW: [-146, 132], arm: { w: [50, 42, 34], l: [256, 246], M: COAT, mitt: M('#5a2c34', { local: '#a06a64', warm: '#c88470', mid: '#8a4a44', hot: '#ffd8b0' }), cuff: { ...COAT, base: '#1d444c' } },
            skirt: { len: 512, n: 6, lining: null }, leg: { w: [30, 25, 20], M: M('#241c24'), boot: M('#2a1c1c', { local: '#5c4438', warm: '#94684c' }), pts: [[-31, -100, 1], [28, -102, 1], [30, -46], [56, -22], [76, -2], [76, 22, 1], [-38, 22, 1], [-39, -10], [-33, -50]] },
            fit(p, D) {
                bell(p, [0.72, -0.04], [0.8, 0.06]); widen(p, 10); carry(p, D, { hi: [0.68, -0.18] });
                if (p.baby !== false && (p.near.kind === 'hang' || (p.near.kind === 'flat' && p.lower === 'sit')) && !p._tool) { const Q = F.spine(p.waist, p.neck, p.bulge ?? -4).pt; p.near = { at: Q([44, -704]), s: 1, kind: 'hang', rot: -0.12, abs: 1 }; }
                rest(p, D, 0.18, 0.86); return p; },
            behind(f, g, q, L) { cloth(f, q([[-74, -930, 1], [-96, -1004, 1], [-50, -1010], [60, -1006], [108, -996, 1], [92, -920, 1]]), COAT, L, { fill: COAT.deep, core: 22, lit: 8 }); },
            over(f, g, q, L, p) {
                lap(f, g, q, L, p, this, COAT);
                const at = stands(p) ? skirtAt(this, q, p) : null;
                if (f.lit) { if (at) line(g, [at(0.8, 0.0), at(0.82, 0.5), at(0.82, 1)], 2.6, '#06141a', 0.8, 0.4, 0.3); }
                if (at) for (const v of [0.1, 0.3, 0.5]) button(f, at(0.88, v), L, 9.5, '#8a7a5a');
                if (at) {      // a patch, sewn at night
                    const z = [at(0.5, 0.62, 1, 1), at(0.63, 0.6, 1, 1), at(0.645, 0.76, 1, 1), at(0.51, 0.78, 1, 1)], PT = M('#4a3a2c', { local: '#94806a', warm: '#b08c64' }); cloth(f, z, PT, L, { core: 16, lit: 6, rim: 2, w: 0.6 });
                    if (f.lit) for (let i = 0; i < 4; i++) for (const k of [0.15, 0.4, 0.65, 0.9]) { const a = lp(z[i], z[(i + 1) % 4], k), u = unit(sub(z[(i + 1) % 4], z[i])); line(g, [add(a, [-u[1] * 6, u[0] * 6]), add(a, [u[1] * 6, -u[0] * 6])], 2, '#d8b888', 0.65, 0.5, 0.4); }
                }
            },
            front(f, g, q, L, p) {
                cloth(f, q([[108, -900, 1], [132, -968, 1], [112, -972], [78, -944], [60, -900, 1]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.12), core: 22, lit: 12 });
                if (p.baby !== false) baby(f, g, q, L, p);
                // the coat closed over the bundle as far as it goes
                cloth(f, q([[-60, -920, 1], [-24, -900], [20, -852], [70, -824], [120, -822], [158, -846, 1], [176, -790], [168, -712], [140, -624, 1], [-20, -606], [-100, -624, 1], [-96, -760]]), COAT, L, { core: 84, lit: 36, more: [mul(q([[-110, -900], [-40, -880], [10, -780], [-20, -690], [-110, -640]]), 0.6, 16), mul(q([[20, -700], [80, -676], [150, -704], [140, -640], [30, -630]]), 0.5, 12), { edge: [0, -7], blur: 3, color: mix(COAT.base, COAT.warm, 0.5), a: 0.5 }] });
                if (f.lit) { line(g, q([[88, -820], [104, -740], [92, -622]]), 2.6, '#06141a', 0.85, 0.4, 0.3); line(g, q([[91, -818], [107, -740], [95, -624]]), 1.4, '#c8a47c', 0.2 + 0.5 * clamp(L.w), 0.4, 0.2); }
                for (const [x, y] of [[120, -780], [122, -706]]) button(f, q.pt([x, y]), L, 10, '#8a7a5a');
                cloth(f, q([[-58, -934, 1], [-78, -1000, 1], [-44, -996], [-10, -946], [26, -872, 1], [-14, -894]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.12), core: 30, lit: 12 });
            },
            near(f, g, q, L, p) { cap(f, g, q, this, p.J.near, COAT, L, { neck: [[-70, -930, 1], [-100, -936]], chest: [[-34, -830], [-40, -890]], k: 0.4 }); },
        });
    }
    // ================================================================= the boy
    // Eleven years old, all knees and elbows, inside his uncle's army coat. Nobody told him to come and nobody
    // could have stopped him. The saucepan is against whatever there is out there.
    {
        const S = SKIN.boy, STRAWB = { ...M('#6e4a24'), local: '#cf9a48', deep: '#30202a', mid: '#a06a2c', warm: '#e0a448', hot: '#ffe6a0', soft: '#7a7888', cool: '#c0c4cc' }, COAT = M('#3a2b1e', { local: '#84694a', mid: '#6e4c30', warm: '#aa7e4e', glow: '#dcaa6c', hot: '#ffd8a0', soft: '#4a5a72', cool: '#8fb0cc' }), RUST = M('#6e2c14', { local: '#c46636', mid: '#9c441e', warm: '#dc7434', glow: '#ff9c4c', hot: '#ffc684', soft: '#6a5080', cool: '#b094c4' }), TIN = M('#26303e', { local: '#7c8a98', mid: '#5a5c64', warm: '#a89484', glow: '#e8c498', hot: '#fff0d0', soft: '#3f72a4', cool: '#a4d4f4' }), WOOL2 = M('#474452', { local: '#9a94a0', warm: '#bfa088' }), SHORTS = M('#242838', { local: '#525c74' });
        const face = [[-52, -180], [-4, -196], [44, -186], [58, -156], [57, -128], [63, -102], [56, -62], [38, -22], [14, 0], [-12, -2], [-40, -30], [-58, -78], [-62, -134]];
        const nose = [[17, -128], [18, -114], [10, -102], [10, -88], [22, -80], [40, -79], [56, -87], [66, -101], [62, -111], [51, -113], [42, -119], [34, -132]];
        const head = (g, h, mode) => {
            const K = kit(g, h, mode, S), { f, lit } = K, pan = h.hat !== false;
            K.skin([[50, -142, 1], [66, -160], [80, -156], [83, -134], [74, -110], [58, -102, 1]], { u: 30, blood: [[72, -134, 14, 24, 0, 0.9]] });
            K.skin([[-24, -30, 1], [-22, 10], [-30, 50, 1], [26, 52, 1], [20, 10], [20, -14, 1]], { u: 50, shade: [[[[-60, -40], [50, -40], [36, 12], [0, 22], [-40, 14]], 0.85, 8]] });
            const sc = ribbon, stripe = (list) => ({ paint: (c) => { for (const z of list()) line(c, z, 5, '#e8b060', 0.6, 0.5, 0.9); } });
            if (pan) K.cloth(sc([[68, -206], [73, -160], [71, -110], [61, -58], [42, -14], [16, 8]], [10, 9, 9, 9, 9, 9]), RUST, { core: 12, lit: 7, rim: 2.6 });
            K.skin(face, { nose, u: 118, blood: [[-30, -80, 24, 18, 0, 0.7], [56, -84, 10, 14, 0, 0.6]], shade: [
                [[[-80, -210], [80, -210], [70, -166], [30, -174], [-14, -170], [-44, -150], [-54, -110], [-80, -110]], pan ? 0.85 : 0.6, 8],
                [[[8, -20], [24, -15], [42, -20], [34, -9], [14, -9]], 0.5, 4, '#8a4650']],
                more: [{ paint: (c) => { const r = Motion.rng('freckles'); for (let i = 0; i < 46; i++) { const n = i < 30, x = n ? -42 + r() * 50 : 46 + r() * 15, y = (n ? -104 : -106) + r() * 28; c.fillStyle = '#8c3a20'; dot(c, x, y, 0.8 + 0.9 * r(), 0.7 + 0.8 * r()); } }, a: 0.75 }] });
            const ear = [[-54, -138], [-72, -162], [-94, -158], [-102, -132], [-90, -100], [-70, -84], [-56, -96]];
            K.ear(ear, [[-62, -132], [-78, -148], [-90, -140], [-90, -120], [-78, -104], [-70, -112], [-78, -126], [-68, -124]], { u: 40, lines: [[[[-64, -134], [-80, -150], [-93, -142], [-92, -120], [-80, -102]], 2.2, 0.6]] });
            K.socket(face, [[-5, -130, 24, 23], [45, -132, 14, 21]]);
            K.beside(nose, () => K.eye({ c: [45, -133], r: [12, 17.5], p: [2, 0], pr: [4.6, 7], lid: 0.2, tilt: 0.1, low: 0.06 }));
            K.eye({ c: [-5, -131], r: [20, 19], p: [6, 0], pr: [6, 8.2], lid: 0.2, tilt: -0.02, low: 0.06, near: true });
            K.folds([[[[-24, -112], [-10, -104], [6, -108]], 1.8, 0.45], [[[2, -90], [-10, -72], [-10, -56]], 1.9, 0.35], [[[-46, -52], [-40, -44], [-33, -46]], 2.4, 0.8, '#8a2a24'], [[[-44, -46], [-38, -50], [-36, -40]], 2, 0.7, '#8a2a24']]);      // the scab is from the sledge
            K.brow(face, [[-34, -160, 1], [-24, -174], [-6, -180], [10, -174, 1], [10, -166, 1], [-6, -171], [-22, -165]], STRAWB, { k: 9, up: 1.2, hairs: [[[-22, -168], [-12, -174], [-2, -174]]] });
            K.brow(face, [[32, -164, 1], [44, -168], [57, -160, 1], [56, -153, 1], [44, -159], [33, -157, 1]], STRAWB, { k: 9, up: 0.7 });
            // a wide mouth with two big new teeth and the place of the ones that have not come yet
            const teeth = (c, x, y, H, all) => { c.fillStyle = '#f4ead4'; for (const [a, w, l] of [[-9, 9, 1.0], [4.5, 10, 1.05]]) c.fill(shape([[x + a, y - H, 1], [x + a + w, y - H, 1], [x + a + w - 1, y - H + 13 * l], [x + a + w / 2, y - H + 14.5 * l], [x + a + 1, y - H + 13 * l]])); c.fillStyle = '#e0d2b8'; c.fill(shape([[x - 22, y - H, 1], [x - 15, y - H, 1], [x - 16, y - H + 6], [x - 21, y - H + 5]])); };
            const kind = h.mouth ?? 'smile';
            if (kind === 'smile') {
                f([[-10, -54, 1], [8, -52], [24, -51], [40, -54], [54, -62, 1], [48, -38], [30, -26], [10, -30]], '#a5614f', [{ edge: [-10, -3], blur: 6, color: '#5e2736', a: 0.7, mode: 'multiply' }, K.E(9, '#f0a07c', 0.9, 3)], { local: '#c98577', grain: 0.1 });
                f([[-6, -52, 1], [10, -49], [26, -48], [40, -51], [50, -57, 1], [44, -41], [29, -32], [11, -35]], '#2a0d16', [{ mass: ell(26, -32, 16, 7), blur: 2, color: '#8a3336', a: 0.9 }, { paint: (c) => teeth(c, 24, -40, 11) }], { local: '#1b1b16', grain: 0 });
                if (lit) { line(g, [[-14, -62], [-15, -54], [-9, -46]], 2, '#6d3038', 0.65, 0.5, 0); line(g, [[56, -68], [58, -62], [54, -56]], 1.8, '#a0503f', 0.6, 0.5, 0); line(g, [[18, -18], [28, -15], [38, -19]], 1.8, '#a0503f', 0.5, 0.5, 0); }
            } else { K.mouth({ at: [24, -46], w: [18, 17], lip: [4, 7], curve: 1, teeth }); if (kind === 'shut' && lit) { g.fillStyle = '#f4ead4'; g.fill(shape([[18, -45.5, 1], [26, -45.5, 1], [25, -38.5], [19, -38.5]])); } }
            K.nose(nose, { fade: [22, -128, 27, -108], tip: [58, -98], k: 19, wing: [[12, -106], [8, -96], [12, -84], [20, -80]], hole: [[22, -79, 1], [30, -84], [40, -83], [45, -78, 1], [33, -76]] });
            if (lit) line(g, [[33, -77], [34, -70], [32, -65]], 3, '#d8ecf4', 0.7, 0.5, 0.3);
            // straw under the pan, and out of it wherever there is a way
            const tuft = (q, n, sd) => K.hair(q, STRAWB, { k: 10, strands: (c) => hairs(c, sd, n, (u, r) => { const a = q[0], b = q[Math.floor(q.length / 2)]; return [[a[0] + 6 * r(), a[1]], [lerp(a[0], b[0], 0.5) + 10 * (r() - 0.5), lerp(a[1], b[1], 0.5)], b]; }, ['#ffd88a', '#4a2c20'], { w: 1.6 }) });
            if (pan) {
                tuft([[-54, -186, 1], [-66, -170], [-66, -148], [-74, -132, 1], [-60, -138], [-52, -120, 1], [-48, -146], [-40, -168], [-30, -186, 1]], 8, 'bt1');
                tuft([[-30, -188, 1], [-22, -172], [-6, -162, 1], [-4, -176], [12, -160, 1], [16, -176], [32, -166, 1], [30, -190, 1]], 8, 'bt2');
                // the scarf that ties it, near side: over the ear and under the chin
                K.cloth(sc([[-62, -214], [-68, -170], [-66, -114], [-52, -58], [-26, -12], [6, 8], [34, -4], [52, -36]], [10, 10, 14, 13, 16, 13, 9, 1.5]), RUST, { core: 18, lit: 7, rim: 2.6, more: [{ paint: (c) => { for (const [a, b, w, k] of [[-6, 0, 3.4, RUST.deep], [2, 4, 2.4, RUST.deep], [6, 6, 1.6, RUST.hot]]) line(c, [[-64 + a, -170], [-61 + a, -114], [-47 + a, -60 + b], [-22 + a, -16 + b], [4 + a, 2 + b]], w, k, 0.5, 0.5, 0.2); }, a: 0.8, blur: 0.8 }, stripe(() => { const o = []; for (let i = 0; i < 9; i++) o.push([[-92, -204 + i * 27], [-64, -200 + i * 26], [-20, -216 + i * 25]]); return o; }), mul([[-80, -120], [-60, -110], [-40, -60], [-52, -60], [-66, -100]], 0.4, 4)] });
                // the pan: enamel, chipped, a little to one side, its handle behind like a tail
                const A = -0.1, T = (q) => rot(q, A, [0, -210]);
                K.cloth(T([[-64, -236, 1], [-108, -262], [-156, -288], [-186, -302], [-196, -292], [-188, -280], [-150, -262], [-106, -234], [-66, -212, 1]]), TIN, { core: 14, lit: 6, rim: 2.6 });
                if (lit) { g.fillStyle = '#0c1420'; dot(g, ...T([[-181, -290]])[0], 6, 4, 0.4); }
                K.cloth(T([[-72, -198, 1], [-72, -262], [-68, -302, 1], [-20, -312], [30, -311], [70, -300, 1], [73, -260], [72, -196, 1], [30, -188], [-26, -188]]), TIN, { core: 52, lit: 20, more: [
                    { mass: T([[34, -310], [48, -308], [52, -194], [38, -194]]), blur: 6, color: '#ffe4b8', a: 0.75 * K.w }, { mass: T([[-60, -306], [-50, -308], [-48, -196], [-58, -196]]), blur: 5, color: '#8ec4ec', a: 0.6 * K.cool },
                    mul(T([[-14, -264], [6, -272], [20, -258], [10, -238], [-10, -242]]), 0.6, 6), { mass: T([[-14, -244], [6, -236], [18, -246], [14, -234], [-4, -230]]), blur: 3, color: '#c8b8a8', a: 0.5 },
                    { edge: [0, 15], blur: 3, color: '#0c1420', a: 0.45 },
                    { paint: (c) => { c.fillStyle = '#0c1018'; for (const [x, y, a2, b2] of [[-68, -204, 9, 5], [58, -200, 8, 4], [66, -298, 7, 6], [-30, -308, 10, 4]]) { const v = T([[x, y]])[0]; dot(c, v[0], v[1], a2, b2, 0.3); } }, a: 0.85 }] });
                K.cloth(T([[-68, -300, 1], [-30, -314], [30, -316], [70, -299, 1], [32, -292], [-28, -292]]), TIN, { core: 10, lit: 6, rim: 2.2, more: [{ edge: [0, -9], blur: 4, color: '#7fc0ec', a: 0.7 * K.cool, spray: 0.4 }] });
                K.cloth(T([[-80, -200, 1], [-78, -190, 1], [-28, -178], [32, -178], [80, -189, 1], [80, -199, 1], [30, -188], [-28, -188]]), TIN, { fill: '#1a2230', core: 8, lit: 4, rim: 2.4 });
                // the scarf goes over the top
                K.cloth(sc(T([[-68, -194], [-66, -250], [-54, -300], [-10, -319], [30, -314]]), [13, 12, 14, 11, 9]), RUST, { core: 14, lit: 7, rim: 2.6, more: [stripe(() => { const o = []; for (let i = 0; i < 5; i++) o.push(T([[-80, -206 - i * 24], [-56, -210 - i * 24], [-32, -204 - i * 24]])); o.push(T([[-26, -330], [-20, -300]]), T([[4, -330], [8, -300]])); return o; })] });
                K.cloth(sc(T([[24, -315], [58, -300], [70, -256], [73, -200]]), [9, 11, 9, 9]), RUST, { core: 12, lit: 7, rim: 2.6 });
                K.snow(T([[-60, -304, 1], [-40, -326], [0, -334], [40, -326], [62, -304, 1], [20, -314], [-24, -314]]));
            } else {
                // a haystack somebody slept in: every lock is on its own way out
                const lock = (x0, y0, x1, y1, w, b, k = 9) => { const d = unit([x1 - x0, y1 - y0]), n = [-d[1], d[0]], P = (u, v) => [x0 + (x1 - x0) * u + n[0] * (v + b * Math.sin(u * 3.1)), y0 + (y1 - y0) * u + n[1] * (v + b * Math.sin(u * 3.1))]; K.hair([P(-0.1, -w), P(0.35, -w * 0.95), P(0.75, -w * 0.5), [...P(1, 0), 1], P(0.75, w * 0.55), P(0.35, w), P(-0.1, w)], STRAWB, { k, strands: (c) => { for (const v of [-0.55, -0.1, 0.4]) line(c, [P(0.02, v * w), P(0.5, v * w * 0.9), P(0.92, v * w * 0.2)], 1.8, v < 0 ? '#ffe6a8' : '#5a3a20', 0.8, 0.4, 0.1); } }); };
                for (const z of [[-52, -196, -92, -176, 15, 5], [-56, -170, -84, -138, 13, 5], [-44, -214, -86, -222, 16, 6], [-24, -222, -58, -262, 15, -7], [6, -224, -12, -268, 14, 6], [28, -220, 46, -256, 13, -5], [48, -206, 82, -218, 13, 6], [54, -188, 80, -168, 10, -5]]) lock(...z);
                K.hair([[-54, -132, 1], [-66, -160], [-66, -192], [-50, -218], [-20, -230], [20, -230], [48, -214], [60, -186], [60, -158, 1], [44, -170], [10, -178], [-26, -168], [-44, -150]], STRAWB, { k: 24, strands: (c) => hairs(c, 'bh', 50, (u, r) => { const x = lerp(-62, 56, u); return [[lerp(-6, x, 0.45), -226 + 10 * r()], [x * 0.92 - 4, -204 + 14 * r()], [x, -172 + 14 * r()]]; }, ['#ffe09a', '#4a2c20', '#c08038'], { w: 2.3 }) });
                for (const z of [[-40, -188, -58, -128, 12, 6], [-26, -190, -30, -146, 13, 6], [-4, -194, 4, -150, 13, -5], [18, -194, 34, -156, 12, 5], [38, -194, 56, -160, 11, -4], [-30, -214, -8, -168, 11, 7]]) lock(...z);
            }
        };
        // hands: there must be some. The sleeve's end, with the mitten's tip looking out
        const mitt = (f, g, kind, L, o) => {
            const c = Math.cos(o.rot), d = Math.sin(o.rot), q = (pts) => pts.map(([x, y, k]) => [o.at[0] + x * c - y * d, o.at[1] + x * d + y * c, k]), grip = kind === 'fist' || kind === 'palm', dn = Math.sin(o.rot) > 0.5 ? 0 : 1;
            f(q(grip ? [[52, -36], [84, -46], [112, -36], [122, -6], [112, 26], [86, 38], [54, 32]] : [[52, -24], [92, -26], [124, -16], [134, 2], [120, 16], [88, 22], [52, 22]]), F.MAT.WOOL.base, F.cloth(L, { ...F.MAT.WOOL, base: F.MAT.WOOL.base }, { core: 26, lit: 11, rim: 2.6, more: [mul(q([[40, -50], [74, -46], [70, 40], [40, 40]]), 0.75, 6, '#4a3230'), mul(q([[122, -8], [100, -10], [80, -6], [100, -3]]), 0.45, 2.4, '#4a3230')] }), { local: F.MAT.WOOL.local });
            f(q([[-60, -38, 1], [-10, -42], [40, -46], [78, -48, 1], [88, -20], [90 - 4 * dn, 14], [80, 50 + 10 * dn, 1], [40, 46 + 6 * dn], [-10, 42], [-60, 38, 1]]), COAT.base, F.cloth(L, COAT, { core: 40, lit: 17, more: [mul(q([[-20, -40], [0, -10], [-14, 44], [-30, 44], [-20, 0]]), 0.5, 6), mul(q([[20, -46], [40, -6], [26, 48], [12, 48], [22, 0]]), 0.45, 6), { mass: q([[70, -60], [100, -60], [100, 60], [72, 60], [76, 0]]), blur: 4, color: COAT.deep, a: 0.4, mode: 'multiply' }] }), { local: COAT.local, fade: f.lit ? [...q([[-60, 0]])[0].slice(0, 2), ...q([[-26, 0]])[0].slice(0, 2)] : null });
            if (f.lit) line(g, q([[74, -46], [83, -18], [84, 14], [76, 48 + 10 * dn]]), 2.6, COAT.hot, 0.5 * clamp(L.w) + 0.12, 0.5, 0.4);
        };
        N.boy = make({
            s: 0.66, headS: 1.34, headAt: [34, -950], coat: COAT, head, mitt,
            torso: [[-46, -958], [-112, -934], [-146, -860], [-132, -740], [-126, -620, 1], [-10, -606], [100, -620, 1], [112, -740], [124, -860], [98, -936], [44, -958]],
            shN: [-104, -872], shF: [90, -876], waistW: [-124, 36], arm: { w: [54, 50, 46], l: [250, 240], M: COAT },
            skirt: { len: 420, n: 4, lining: null }, leg: { w: [19, 21, 17], M: WOOL2, boot: M('#2a1f1c', { local: '#665040', warm: '#a07450' }), pts: [[-38, -112, 1], [36, -114, 1], [36, -50], [66, -28], [92, -6], [92, 22, 1], [-46, 22, 1], [-48, -14], [-40, -56]] },
            fit(p, D) { bell(p, [0.9, 0], [0.4, -0.02]); widen(p, 4); if (p.near.kind === 'hang' && stands(p)) mv(p.near, -70, 70); carry(p, D, { hi: [0.74, -0.22] }); rest(p, D, 0.24, 0.84); if (stands(p)) { p.waist = [p.waist[0], p.waist[1] - 12]; p.neck = [p.neck[0], p.neck[1] - 12]; } return p; },
            over(f, g, q, L, p) {
                if (stands(p)) {      // knees: bare, blue with cold, and none of his business
                    const at = skirtAt(this, q, p), hip = q.pt([-10, -590]), out = [at(0, 0, 1, 1), at(1, 0, 1, 1), at(1, 0.3), at(1, 0.62), at(1, 1.02, 1, 1), at(0.75, 1.12), at(0, 1.12, 1, 1)], c = new Path2D(); c.rect(-900, -900, 2200, 2000); c.addPath(shape(out)); g.save(); g.clip(c, 'evenodd');
                    for (const [i, dx, k] of [[1, 22, 0.55], [0, -16, 1]]) { const ft = p.feet[i], a = ft[2] ?? 0, H = add(hip, [dx, 0]), an = add(ft, [Math.sin(a) * 58, -Math.cos(a) * 58]), [E, W] = F.ik(H, an, 292, 262, -1), u1 = unit(sub(E, H)), u2 = unit(sub(W, E)), LL = { ...L, w: L.w * k };
                        cloth(f, ribbon([add(E, u1, -92), add(E, u1, -44), E, add(E, u2, 44), add(E, u2, 84)], [20, 20, 26, 21, 20]), FLESH, LL, { core: 26, lit: 11, rim: 2.8, more: [{ mass: ell(E[0] + 6, E[1], 15, 17), blur: 7, color: '#d8503a', a: 0.55 }] });
                        cloth(f, ribbon([add(E, u2, 66), add(E, u2, 98)], [25, 24]), WOOL2, LL, { core: 18, lit: 7, rim: 2.4 });
                        cloth(f, ribbon([H, lp(H, E, 0.5), add(E, u1, -62)], [44, 42, 38]), SHORTS, LL, { core: 26, lit: 9, rim: 2.8 }); }
                    g.restore();
                    // patches, from three different coats
                    const patch = (z, b, l) => { cloth(f, z, M(b, { local: l }), L, { core: 16, lit: 6, rim: 2, w: 0.6 }); if (f.lit) for (let i = 0; i < 4; i++) for (const k of [0.15, 0.4, 0.65, 0.9]) { const a = lp(z[i], z[(i + 1) % 4], k), u = unit(sub(z[(i + 1) % 4], z[i])); line(g, [add(a, [-u[1] * 7, u[0] * 7]), add(a, [u[1] * 7, -u[0] * 7])], 2.6, '#e0c090', 0.7, 0.5, 0.4); } };
                    patch([at(0.62, 0.42, 1, 1), at(0.84, 0.4, 1, 1), at(0.85, 0.62, 1, 1), at(0.63, 0.65, 1, 1)], '#1f3a34', '#5c8070');
                    patch([at(0.12, 0.66, 1, 1), at(0.26, 0.7, 1, 1), at(0.25, 0.88, 1, 1), at(0.12, 0.84, 1, 1)], '#4a2a3a', '#8c5a6c');
                }
                // an army coat: two rows of buttons for a bigger chest; one of them is only its thread
                if (f.lit) { line(g, q([[46, -900], [52, -780], [48, -616]]), 3, '#0f0c10', 0.85, 0.4, 0.4); line(g, q([[50, -896], [56, -780], [52, -618]]), 1.5, '#e0b080', 0.2 + 0.5 * clamp(L.w), 0.4, 0.3); }
                for (const [x, y, k] of [[72, -800, 0], [74, -724, 1], [70, -652, 0], [-8, -802, 0], [-6, -726, 0], [-10, -654, 0]]) if (k) { if (f.lit) { line(g, q([[x - 4, y - 6], [x + 4, y + 4], [x - 2, y + 18], [x + 6, y + 30]]), 2.4, '#d8b080', 0.9, 0.3, 0.3); line(g, q([[x, y - 4], [x + 9, y + 6], [x + 10, y + 16]]), 2, '#d8b080', 0.8, 0.3, 0.3); } } else button(f, q.pt([x, y]), L, 13);
                cloth(f, q([[-116, -932, 1], [-80, -950, 1], [-60, -914, 1], [-108, -892, 1]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.14), core: 14, lit: 6, rim: 2.4 });
            },
            front(f, g, q, L, p) {      // the collar, up to the ears; the knot of the scarf
                cloth(f, q([[-92, -930, 1], [-112, -1010, 1], [-66, -1000], [-14, -946], [34, -892, 1], [-20, -896]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.12), core: 32, lit: 13 });
                cloth(f, q([[112, -930, 1], [132, -1004, 1], [94, -992], [62, -940], [38, -890, 1], [80, -900]]), COAT, L, { fill: mix(COAT.base, COAT.warm, 0.12), core: 26, lit: 13 });
                if (p.head?.hat !== false) { cloth(f, q([[24, -930, 1], [2, -900], [-10, -846, 1], [18, -858], [32, -840, 1], [42, -890], [44, -926, 1]]), RUST, L, { core: 18, lit: 8, rim: 2.6 }); cloth(f, q([[34, -930, 1], [66, -912], [92, -870, 1], [66, -872], [52, -850, 1], [40, -890]]), RUST, L, { core: 18, lit: 8, rim: 2.6 }); cloth(f, q(ell(34, -928, 17, 14, 0.2)), RUST, L, { core: 16, lit: 8, rim: 2.4 }); }
            },
            near(f, g, q, L, p) { cap(f, g, q, this, p.J.near, COAT, L, { neck: [[-84, -936, 1], [-108, -948]], chest: [[-44, -836], [-46, -900, 1]], k: 0.4 }); const J = p.J.near, u = unit(sub(J.W, J.E)), n = [-u[1], u[0]], z = [[-36, -26], [-34, 24], [22, 28], [24, -24]].map(([a, b]) => [...add(add(J.E, u, a + 8), n, b), 1]); cloth(f, z, M('#2c3248', { local: '#6a7490' }), L, { core: 16, lit: 6, rim: 2, w: 0.7 }); if (f.lit) for (let i = 0; i < 4; i++) for (const k of [0.2, 0.5, 0.8]) { const a = lp(z[i], z[(i + 1) % 4], k), v = unit(sub(z[(i + 1) % 4], z[i])); line(g, [add(a, [-v[1] * 7, v[0] * 7]), add(a, [v[1] * 7, -v[0] * 7])], 2.6, '#e0c090', 0.7, 0.5, 0.4); } },
        });
    }
    root.Neighbours = { ids: ['baker', 'postman', 'smith', 'grandfather', 'teacher', 'woodcutter', 'mother', 'boy'].filter((id) => N[id]), ...N, kit, make, props: PROPS };
})(window);
