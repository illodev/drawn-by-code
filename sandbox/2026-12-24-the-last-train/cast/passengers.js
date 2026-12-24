// The passengers of the last train: eight people on the common bones (figure.js), more buttoned, more
// tired and less dressed for the snow than the village.
//
//   Passengers.ids = ['conductor', 'violinist', 'sailor', 'couple1', 'couple2', 'merchant', 'nurse', 'child']
//   Passengers.nurse.pose(g, p, mode) → { near, far }      p from Figure.act.* (or from here), as for everybody
//
// The head (p.head) understands: look [x, y] (units of the head, about ±6 × ±7), blink 0..1, brow (+ lower and
//   knit, - raised in the middle), shade 0..1 (how dark the hat keeps the eyes; less when a light comes from in front), front 0..1 (that light: the whole face takes it), mouth 'shut' | 'smile' | 'o' | 'pant' | 'laugh', blink below 0: the lid goes up, down to -1: wide open), hat: false (or cap: false) → their hair,
//   rot, turn; L.d is where the light comes from, also from below.
// The clothes have three palettes, chosen by L.cool: 0.65 and over the night, 0.3 … 0.65 lit from inside with blue
//   edges (behind the carriage window), under 0.3 a room with a fire. Keep L.cool still within a shot: they do not blend.
// Extra parameters of p:
//   violinist  case: true    the violin case hugged with both arms
//   sailor     bag: true     the kitbag over the near shoulder, his fist on its neck
//   merchant   suitcase: true   in the near hand, tied with string
//   couple1    stick: true | [x, y] (the fist)   a walking stick in the far hand; stickTo: x of its point
//   couple2    head.feather: how far the feather is laid back (radians, - flatter)
//   child      horse: true | 'far'   the wooden horse in the near arm, or in the far hand; shawl: the baker's, cream with red stripes, round his shoulders; over: the near arm passes before the scarf from the shoulder on; head.scarf: false pulls the scarf under the chin; a number, that many units down (100: the chin's curve clear of it)
//   conductor  whistle: false leaves it out
// Poses of their own (each returns a p):
//   Passengers.wipe(u, { at, rest })   the child at the window: three rubs beside his face that open (u 0 … 0.75), then the
//                             hand rests on the glass and he looks; pose() returns near = the palm: clear the frost there
//   Passengers.handDown(u, o) the conductor holds out his arm (o.to: where the wrist ends)
//   Passengers.pair(g, ph, { L, t, mode, head1, head2, stand })   the old couple arm in arm, two steps a turn
// Figure.act.eat works for all of them: the spoon is taken to each one's own mouth.
//
// Hands: mittens and gloves of figure.js. The child's open palm is drawn here: his RIGHT hand, the palm on the
// glass towards us, the fingers up, so the thumb is on the viewer's RIGHT (F × N).
(function (root) {
    const P = PaintedLight, { form, line, dot, shape, ell, mix } = P, F = Figure, { cloth, shadow, mat, ik, tube, place } = F, { add, sub, unit, lerp, lp, clamp } = F.u;
    const cl = (base, mid, warm, hot, o = {}) => mat(base, { mid, warm, hot, ...o });
    const shift = (pts, x, y) => pts.map(([a, b, c]) => [a + x, b + y, c]);

    // ============================================================================================
    // What every head is painted with. The drawing (all the outlines) belongs to each of them.
    // ============================================================================================
    const SKIN = (o = {}) => ({ base: '#74505f', hearth: '#6d3d30', warm: '#dd8f6c', hot: '#ffc793', blood: '#e0512f', nose: '#ff9d6e', noseHot: '#ffd29c', deep: '#7c3344', shade: '#8a4650', sock: '#a5646a', line: '#5a2c3c', local: '#dfaf9d', lip: '#a5614f', lipLit: '#ee9c78', ...o });
    const HAIR = (o = {}) => ({ base: '#8f95b4', warm: '#f0d6be', hot: '#fff2dc', line: '#4c4c70', lite: '#e8e4ea', cool: '#b9c6ea', local: '#d6d4dc', hearth: '#a08672', ...o });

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

    function kit(g, h, mode, S) {
        const f = F.painter(g, mode), lit = f.lit, L = h.L ?? F.light({ to: [1, -0.2], w: 0.8 }), D = L.d, w = clamp(L.w), cool = clamp(L.cool ?? 1), low = clamp(D[1] * 1.3);     // low: the light comes from below
        const base = mix(S.hearth, S.base, cool), look = h.look ?? [0, 0], kind = h.mouth ?? 'shut', smile = kind === 'smile' || kind === 'laugh' ? 1 : 0, blink = clamp(h.blink ?? 0), wide = clamp(-(h.blink ?? 0)), dy = h.brow ?? 0;
        const E = (k, color, a, blur, o = {}) => w > 0.02 && ({ edge: [D[0] * k, D[1] * k], blur: blur ?? k * 0.24, color, a: a * w, ...o });
        const C = (k, color, a, blur) => cool > 0.02 && ({ edge: [L.c[0] * k, L.c[1] * k], blur, color, a: a * cool });
        const mul = (mass, blur, color, a) => ({ mass, blur, color, a, mode: 'multiply' });
        let hole = null;
        const beside = (paint) => { if (!hole) return paint(); g.save(); const q = new Path2D(); q.rect(-500, -700, 1100, 1100); q.addPath(shape(hole)); g.clip(q, 'evenodd'); paint(); g.restore(); };
        const K = { f, g, lit, L, D, w, cool, low, base, look, kind, smile, blink, dy, S, E, C, mul, beside, hat: h.hat !== false && h.cap !== false, t: h.t ?? 0, h };
        const ln = (pts, wd, col, a, m = 0.5, e = 0) => { if (lit) line(g, pts, wd, col, a, m, e); };
        K.ln = ln;
        // o: { W: how far the light walks over it, blush: [[x, y, rx, ry, a]], sock: [[x, y, rx, ry]], hat: pts, nose: pts (it throws a shade), dark: [[pts, blur, a]], more }
        K.face = (pts, o = {}) => {
            hole = o.nose ?? null; K.clip = pts; const W = o.W ?? 74;
            f(pts, base, [
                E(W * 1.2, S.warm, 1, W * 0.22, { spray: 0.12 }), E(W * 0.55, S.hot, 0.75, W * 0.2),
                ...(o.lit ?? []).map(([m, a = 0.8, b = 9]) => w > 0.02 && ({ mass: m, blur: b, color: S.warm, a: a * w })),
                h.front && { mass: pts, blur: 14, color: S.warm, a: 0.75 * h.front },
                ...(o.blush ?? []).map(([x, y, rx, ry, a = 0.6]) => ({ mass: ell(x, y, rx, ry), blur: Math.min(rx, ry) * 0.85, color: S.blood, a: a * 0.72 * (0.45 + 0.55 * w) })),
                ...(o.sock ?? []).map(([x, y, rx, ry, a = 0.6]) => mul(ell(x, y, rx, ry), lerp(5, 11, blink), S.sock, a * lerp(0.85, 0.45, blink))),
                o.hat && K.hat && mul(o.hat, 7, '#5b2f48', 0.95 * (1 - 0.75 * low) * (h.shade ?? 1)),
                o.top && !K.hat && mul(o.top, 9, '#7b4550', 0.6 * (1 - low)),
                o.nose && mul(shift(o.nose.filter((p) => p[1] > (o.noseCut ?? -128)), -D[0] * 13, -D[1] * 12 + 4 * (1 - low)), 5, S.shade, 0.8 * (0.35 + 0.65 * w)),
                ...(o.dark ?? []).map(([m, b = 7, a = 0.7, c = '#6d3f56']) => mul(m, b, c, a)),
                ...(o.more ?? []),
                C(20, '#6a5c94', 0.5, 11), C(2.6, '#a9a4dc', 0.8, 0.9), E(3, '#ffe3b4', 0.95, 0.9)], { local: S.local, grain: 0.16 });
        };
        K.ear = (pts, o = {}) => {
            f(pts, mix(base, S.blood, 0.18), [E(26, S.warm, 1, 7), { mass: pts, blur: 0.1, color: S.blood, a: 0.16 + 0.14 * w }, E(9, S.hot, 0.8, 4), ...(o.in ? [mul(o.in, 3.4, '#a05048', 0.75)] : []), C(2.4, '#a9a4dc', 0.7, 0.9), E(2.2, '#ffe3b4', 0.9, 0.8)], { local: mix(S.local, '#d8705c', 0.25), grain: 0.14 });
            for (const q of o.lines ?? []) { ln(shift(q, 1.8 * D[0], 1.8 * D[1] + 1), 1.5, '#ffd2a0', 0.4 * w, 0.4, 0); ln(q, 2.6, '#6b2834', 0.8, 0.4, 0); }
        };
        // e: { x, y, rx, ry, a: tilt, drop: how heavy the lid is, sq: how high the lower one, pr: pupil, near, bags: n }
        K.eye = (e) => {
            const { x, y, rx, ry } = e, ca = Math.cos(e.a ?? 0), sa = Math.sin(e.a ?? 0), at = (u, v, k) => [x + u * rx * ca - v * ry * sa, y + u * rx * sa + v * ry * ca, k], arc = (k) => Math.sqrt(Math.max(0, 1 - k * k));
            const up = clamp(lerp((e.drop ?? 0.12) * (1 - 0.92 * wide), lit ? 0.86 : 1, blink)), sq = clamp((e.sq ?? 0) + 0.2 * smile) * (1 - blink) * (1 - 0.7 * wide), white = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832, c = Math.cos(a), s = Math.sin(a); return at(Math.sign(c) * Math.abs(c) ** 0.92, Math.sign(s) * Math.abs(s) ** 0.96); });
            const lid = (v) => (k) => lerp(-arc(k), arc(k), v);
            const lash = Array.from({ length: 17 }, (_, i) => { const k = Math.sin((i / 16 - 0.5) * Math.PI); return at(k * 1.02, lerp(lid(up)(k), 0.2 + 0.58 * (1 - k * k), blink ** 2)); });
            const go = () => {
                g.save(); if (lit) { underLash(g, lash); offNose(g, hole); }
                if (!lit || blink < 0.9) {
                f(white, mix(e.near ? '#c6c0ce' : '#d6c8c6', '#cfa68c', 1 - cool), [E(rx * 0.95, '#fff3dc', 0.95, rx * 0.3), mul([at(-1.3, -1.4), at(1.3, -1.4), at(1.2, lid(up)(0.8) + 0.3), at(0.4, lid(up)(0.4) + 0.5), at(-0.5, lid(up)(0.5) + 0.62), at(-1.2, 0.7)], ry * 0.22, '#7a78a0', 0.72 * (1 - 0.6 * low))], { local: '#f7f3ea', grain: 0.1 });
                const [pw, ph] = e.pr ?? [rx * 0.33, ry * 0.4], cx = x + (e.cx ?? 0) + look[0], cy = y + (e.cy ?? 1) + look[1];
                g.save(); g.clip(shape(white)); dot(g, cx, cy, pw, ph, 0.05, lit ? '#1a1016' : '#1b1b16'); if (lit) dot(g, cx + pw * 0.4 * Math.sign(D[0] || 1), cy - ph * 0.42, pw * 0.3, ph * 0.24, 0, '#fff6e0'); g.restore();
                }
                g.restore();
                if (sq > 0.04) { const v = (k) => lerp(arc(k), -arc(k), sq * 0.8); f([at(-1.08, 0.25, 1), at(-0.6, v(0.6)), at(0, v(0)), at(0.6, v(0.6)), at(1.08, 0.2, 1), at(0.7, 1.15), at(0, 1.4), at(-0.7, 1.15)], mix(base, S.shade, 0.3), [E(12, S.warm, 0.9, 4), { edge: [0, -1.8], blur: 0.8, color: '#4a2030', a: 0.6 }], { local: S.local, grain: 0.12, fade: [x, y + ry * 1.36, x, y + ry * 0.9] }); }
                const v = lid(up);
                if (lit) {
                    lidShade(g, K.clip, Array.from({ length: 9 }, (_, i) => { const a = Math.PI * (1.12 + 0.76 * i / 8); return at(1.02 * Math.cos(a), 1.08 * Math.sin(a) + 0.24 * blink); }), ry);
                    beside(() => ln(lash, clamp(ry * 0.14, 2.1, 2.8), '#24121a', 0.95, 0.4, 0.2));
                } else f([at(-1.14, 0.06 + up * 0.25, 1), at(-0.84, -0.82), at(0, -1.36), at(0.84, -0.84), at(1.14, 0.03 + up * 0.25, 1), at(0.72, v(0.72)), at(0.1, v(0.1) + 0.02), at(-0.6, v(0.6))], mix(base, S.shade, 0.35), [E(11, S.warm, 0.85, 4), { edge: [0, 2.1], blur: 0.8, color: '#24121a', a: 0.95 }], { local: mix(S.local, '#a8604f', 0.22), grain: 0.12, fade: [x, y - ry * 1.32, x, y - ry * 0.78] });
                for (let i = 0; i < (e.bags ?? 1); i++) { const o = 1.2 + i * 0.42, r = 1 - i * 0.12; beside(() => ln([at(-0.92 * r, o * 0.62), at(-0.3, o * 1.04), at(0.35, o * 1.06), at(0.9 * r, o * 0.72)], 2.3 - i * 0.5, S.line, (e.near ? 0.62 : 0.5) - i * 0.18, 0.5, 0)); }
                if (!lit && blink > 0.6) ln([at(-1, 0.2), at(0, 1), at(1, 0.16)], 3, '#24121a', 0.9, 0.5, 0.1);
            };
            if (e.near && !e.cut) go(); else beside(go);
        };
        // in: which end is the inner one ('r' for the near brow, 'l' for the far one)
        K.brow = (pts, H, inner, strands = []) => {
            const xs = pts.map((p) => p[0]), a = Math.min(...xs), b = Math.max(...xs), d = dy - 1.6 * smile, mv = ([x, y, c]) => { const u = (x - a) / (b - a), i = inner === 'r' ? u : 1 - u; return [x, y + d * (0.45 + 1.05 * i), c]; }, q = pts.map(mv);
            f(q, mix(H.hearth, H.base, cool), [E(H.bk ?? 18, H.warm, H.ba ?? 1, 4), { edge: [0.5, 1.8], blur: 0.9, color: H.line, a: 0.75 }, E(2, H.hot, 0.8 * (H.ba ?? 1) ** 2, 0.8)], { local: H.local, grain: 0.1 });
            for (const s of strands) ln(s.map(mv), 1.3, H.line, 0.65);
        };
        // the nose: no line round it, its root is the face. o: { fade: [x0, y0, x1, y1], k: how broad the light, nostril: pts, wing: pts, red }
        K.nose = (pts, o = {}) => {
            const ys = pts.map((p) => p[1]), y0 = Math.min(...ys), y1 = Math.max(...ys), k = o.k ?? 20, red = o.red ?? 0.5, tip = mix(mix(base, S.blood, 0.2 + red * 0.35), S.blood, w * 0.35);
            if (o.wing) ln(o.wing, 2.4, '#5a1f2c', 0.7, 0.5, 0);       // under the nose, or it cuts a slip of light off its edge
            f(pts, base, [
                { grad: [0, y0, 0, y1, [[0, mix(base, S.warm, 0.3 * w)], [0.4, mix(mix(base, S.warm, 0.6 * w), S.blood, 0.12)], [1, tip]]], a: 1 },
                E(k * 1.7, S.nose, 1, k * 0.36), E(k * 0.72, S.noseHot, 0.95, k * 0.26),
                { edge: [-D[0] * k * 0.9 - 2, -D[1] * k * 0.5 + 5 * (1 - low)], blur: k * 0.34, color: S.deep, a: 0.9, mode: 'multiply' },
                ...(o.more ?? []), E(2.6, '#fff0c8', 0.95, 0.8), C(2, '#a9a4dc', 0.4, 0.8)], { local: o.local ?? mix(S.local, '#d0604a', 0.35), grain: 0.16, fade: lit ? o.fade : null });
            if (o.nostril && lit) { g.fillStyle = '#43141f'; g.fill(shape(o.nostril)); }
        };
        // m: { x, y, w, a: tilt, lip: thickness, droop, teeth, fold: pts from the nostril to the corner }
        K.mouth = (m) => {
            const W = m.w, lip = m.lip ?? 6, ca = Math.cos(m.a ?? 0), sa = Math.sin(m.a ?? 0), at = (u, v, k) => { const X = u * W * (u > 0 ? 0.76 : 1); return [m.x + X * ca - v * sa, m.y + X * sa + v * ca, k]; }, d = m.droop ?? 0;
            const ll = [mul([at(-1.3, -20), at(-0.2, -16), at(-0.3, 20), at(-1.3, 14)], 6, '#5e2736', 0.7), E(9, S.lipLit, 0.9, 3)];
            if (kind === 'o' || kind === 'pant') {
                const b = kind === 'pant' ? 1 : 0, r = 0.6 + 0.16 * b, H = (m.open ?? 1) * (9 + 7 * b), y = 2 + 3 * b;
                f([at(-r, y, 1), at(-r * 0.5, y - H * 0.95), at(0, y - H * 0.84), at(r * 0.45, y - H * 0.92), at(r, y - 1, 1), at(r * 0.55, y + H * 0.95), at(0, y + H * 1.22), at(-r * 0.55, y + H)], S.lip, ll, { local: S.lipLocal ?? '#c98577', grain: 0.1 });
                f([at(-r * 0.74, y, 1), at(-r * 0.35, y - H * 0.52), at(r * 0.35, y - H * 0.5), at(r * 0.76, y - 1, 1), at(r * 0.4, y + H * 0.56), at(-r * 0.3, y + H * 0.62)], '#2a0d16', [{ mass: [at(-0.5, y + H * 0.4), at(0, y + H * 0.05), at(0.5, y + H * 0.3), at(0.3, y + H * 1.2), at(-0.4, y + H * 1.2)], blur: 2, color: '#8a3336', a: 0.9 }], { local: '#1b1b16', grain: 0 });
                ln([at(-0.4, y + H * 1.75), at(0.05, y + H * 1.95), at(0.45, y + H * 1.75)], 1.7, S.line, 0.45);
            } else if (kind === 'laugh') {
                // a laugh: the corners go up, the jaw drops, the upper teeth and the tongue show
                const c = 2.5 * d - 9, H = (m.open ?? 1) * 17 + lip * 0.4;
                f([at(-1.12, c - 1, 1), at(-0.55, -lip * 0.45), at(0, -lip * 0.1), at(0.55, -lip * 0.5), at(1.14, c - 1, 1), at(0.78, H * 0.72), at(0.05, H + lip * 0.75), at(-0.78, H * 0.76)], S.lip, ll, { local: S.lipLocal ?? '#c98577', grain: 0.1 });
                f([at(-1, c + 0.8, 1), at(-0.5, 1.6), at(0, 3), at(0.5, 1.4), at(1.02, c + 0.8, 1), at(0.64, H * 0.62), at(0.03, H * 0.9), at(-0.66, H * 0.66)], '#2a0d16', [{ mass: [at(-0.6, H * 0.8), at(0, H * 0.42), at(0.55, H * 0.72), at(0.4, H * 1.5), at(-0.5, H * 1.5)], blur: 2, color: '#a8443f', a: 0.95 }], { local: '#1b1b16', grain: 0 });
                f([at(-0.86, c + 2.6), at(-0.46, 1.9), at(0, 3.3), at(0.48, 1.7), at(0.86, c + 2.6), at(0.52, 6.4), at(0, 8.2), at(-0.52, 6.8)], '#cbbfc0', [E(16, '#fff3dc', 0.95, 5)], { local: '#f7f3ea', grain: 0 });
                ln([at(-1.22, c - 8), at(-1.4, c), at(-1.24, c + 9)], 2, S.line, 0.65); ln([at(1.24, c - 7), at(1.4, c), at(1.22, c + 7)], 1.8, S.line, 0.5);
            } else {
                const s = smile, c = 5 * d * (1 - 0.9 * s) - 8 * s, mid = 3.5 * s - 1.5 * d * (1 - s);
                if (s && m.teeth) {
                    f([at(-1, c, 1), at(-0.5, -1 + 2 * s), at(0, 1), at(0.5, 0), at(1, c + 1, 1), at(0.6, lip + 5), at(0, lip + 9), at(-0.6, lip + 5)], '#2a0d16', [], { local: '#1b1b16', grain: 0 });
                    f([at(-0.84, c + 3.4), at(-0.4, 1.4), at(0, 2.4), at(0.5, 1.2), at(0.86, c + 4), at(0.5, 7.2), at(0, 8.8), at(-0.5, 7)], '#cbbfc0', [E(16, '#fff3dc', 0.95, 5)], { local: '#f7f3ea', grain: 0 });
                    if (mode !== 'line') { g.fillStyle = '#2a0d16'; g.fill(shape([at(m.teeth - 0.12, 0), at(m.teeth + 0.2, 0), at(m.teeth + 0.18, 10), at(m.teeth - 0.1, 10)])); }
                } else {
                    f([at(-0.94, c * 0.9, 1), at(-0.42, mid - lip * 0.62), at(-0.06, mid - lip * 0.4), at(0.36, mid - lip * 0.6), at(0.92, c * 0.9, 1), at(0.42, mid + lip * 0.9), at(-0.02, mid + lip * 1.1), at(-0.5, mid + lip * 0.8)], S.lip, ll, { local: S.lipLocal ?? '#c98577', grain: 0.1 });
                    line(g, [at(-1.1, c - s), at(-0.55, mid * 0.7 + 0.2), at(0, mid + 0.6), at(0.55, mid * 0.6 - 0.4), at(1.08, c - s)], m.line ?? 3, lit ? '#3a1420' : '#1b1b16', 0.95, 0.5, 0.05);
                }
                ln([at(-1.12, c - 7), at(-1.26, c), at(-1.1, c + 7 + 3 * d)], 1.9, S.line, 0.6);
                ln([at(-0.42, mid + lip + 9), at(0.05, mid + lip + 11.5), at(0.46, mid + lip + 9)], 1.8, S.line, 0.5);
            }
            if (m.fold) ln(m.fold.map(([x, y]) => [x - 3.4 * s2(kind), y - 1.6 * s2(kind)]), 2.1, S.line, 0.55 + 0.15 * smile, 0.4, 0);
        };
        const s2 = (k) => (k === 'smile' || k === 'laugh' ? 1 : 0);
        K.hair = (pts, H, o = {}) => {
            const hb = mix(H.hearth, H.base, cool);
            f(pts, hb, [E(o.k ?? 26, H.warm, o.a ?? 0.95, (o.k ?? 26) * 0.3, { spray: 0.25 }), ...(o.dark ? [mul(o.dark, 7, '#3b3350', 0.75)] : []), ...(o.more ?? []), C(14, mix(H.base, '#5a86c8', 0.6), 0.55, 7), C(2.4, H.cool, 0.8, 0.9), E(2.3, H.hot, 0.9, 0.8)], { local: H.local, grain: 0.14, fade: lit ? o.fade : null });
            for (const s of o.dk ?? []) ln(s, o.lw ?? 1.8, H.line, 0.7, 0.5, 0);
            for (const s of o.lt ?? []) ln(s, 1.4, H.lite, 0.5, 0.5, 0);
        };
        K.cloth = (pts, M, o = {}) => f(pts, o.fill ?? M.base, cloth(L, M, { core: 30, lit: 13, rim: 3.4, ...o }), { local: o.local ?? M.local, grain: o.grain ?? 0.2 });
        // brass and such
        K.metal = (pts, o = {}) => f(pts, o.base ?? '#c98a2c', [E(8, o.hot ?? '#ffe2a0', 1, 2.6), { edge: [-D[0] * 5, -D[1] * 5 + 2], blur: 2.4, color: o.deep ?? '#5a3418', a: 0.8 }], { local: o.local ?? '#d9a640', grain: 0.1 });
        return K;
    }

    // fur: a soft body, and hairs that leave its edge
    function fur(f, g, pts, M, L, o = {}) {
        f(pts, M.base, cloth(L, M, { core: o.core ?? 40, lit: o.lit ?? 16, rim: 0.01, cool: 0.7, more: o.more }), { local: M.local, grain: 0.34 });
        if (!f.lit) return;
        const r = Motion.rng(o.seed ?? 'fur'), n = pts.length, cx = pts.reduce((a, p) => a + p[0], 0) / n, cy = pts.reduce((a, p) => a + p[1], 0) / n, l = o.l ?? 15, D = L.d, w = clamp(L.w);
        for (let i = 0; i < n; i++) {
            const a = pts[i], b = pts[(i + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(2, Math.round(len / (o.gap ?? 7)));
            for (let j = 0; j < m; j++) {
                const p = lp(a, b, (j + r()) / m), d = unit([p[0] - cx, (p[1] - cy) * 1.4]), t = unit(sub(b, a)), dir = unit([d[0] + t[0] * (o.comb ?? 0.8), d[1] + t[1] * (o.comb ?? 0.8)]), q = add(p, d, -l * (0.5 + 0.7 * r())), e = add(p, dir, l * (0.15 + 0.5 * r()));
                const hot = clamp(d[0] * D[0] + d[1] * D[1]) * w, cold = clamp(d[0] * L.c[0] + d[1] * L.c[1]) * L.cool;
                line(g, [q, add(lp(q, e, 0.55), t, (r() - 0.5) * 5), e], 3 + 1.8 * r(), hot > 0.45 ? mix(M.warm, M.hot, r()) : cold > 0.5 ? mix(M.soft, M.cool, r()) : mix(M.base, M.mid, r()), 0.75, 0.3, 0);
            }
        }
        for (let i = 0; i < (o.inner ?? 26); i++) {                                              // tufts inside
            const a = r() * 6.283, k = Math.sqrt(r()) * 0.8, ex = Math.max(...pts.map((p) => p[0])) - cx, ey = Math.max(...pts.map((p) => p[1])) - cy, p = [cx + Math.cos(a) * ex * k, cy + Math.sin(a) * ey * k], dir = unit([p[0] - cx + 14, (p[1] - cy) * 1.5 + 6]);
            line(g, [p, add(add(p, dir, l * 0.5), [0, 2]), add(p, dir, l)], 2.6, r() < 0.5 ? M.deep : mix(M.mid, M.warm, r() * w), 0.5, 0.4, 0);
        }
    }

    // ============================================================================================
    // Cloth with a pattern: painted on the trunk, the near arm and the skirt, following each of them
    // ============================================================================================
    // a point of the skirt as Figure.skirt lays it out (u 0 back … 1 front, v 0 waist … 1 hem)
    function skirtPt(q, p, D) {
        const S = p.skirt ?? {}, kl = (D.skirt?.len ?? 520) / 520, sp = lerp(1, 0.8, 1 - kl), back = (S.back ?? -0.42) * sp, front = (S.front ?? 0.2) * sp, len = (S.len ?? 520) * kl, wi = (S.wind ?? 0.6) * kl, t = p.t ?? 0, R = D.seed ?? 0.4, B = q.pt([D.waistW[0], -636]), A = q.pt([D.waistW[1], -636]), n = D.skirt?.n ?? 4, jig = [0, 0.12, -0.08, 0.1, -0.05, 0.04, 0];
        const ang = (u) => { const i = u * n, a = Math.floor(i), z = (j) => (j > 0 && j < n ? jig[j % 7] * 0.8 : 0); return lerp(back, front, clamp(u + lerp(z(a), z(a + 1), i - a))); };
        return (u, v) => { const W = lp(B, A, u), a = ang(u) * (0.5 + 0.5 * v ** 0.8), k = len * v, lo = wi * v * v * (0.35 + 0.65 * (1 - u)); return [W[0] + Math.sin(a) * k + 13 * lo * Math.sin(t * 5.2 - u * 3.4 + R), W[1] + Math.cos(a) * k + 15 * lo * Math.sin(t * 5.2 + 1.1 - u * 4 + R)]; };
    }
    const armAt = (q, p, D, near) => { const h = near ? p.near ?? { at: [30, -640] } : p.far ?? { at: [150, -640] }, A = q.pt(near ? D.shN : D.shF), [E, W] = ik(A, h.at, D.arm.l[0], D.arm.l[1], h.s ?? 1); return { A, E, W, T: tube(A, E, W, D.arm.w) }; };
    const inside = (g, ins, out, paint) => { g.save(); g.clip(shape(ins)); if (out) { const q = new Path2D(); q.rect(-3000, -3000, 6000, 6000); q.addPath(shape(out)); g.clip(q, 'evenodd'); } paint(); g.restore(); };
    // draw(put, lo, hi, h): put(x, y) is a point of the cloth, x across (lo … hi) and y down (0 … h), in figure units
    function onArm(g, q, p, D, draw, near = true, out = null) {
        const { A, E, W, T } = armAt(q, p, D, near), L1 = Math.hypot(...sub(E, A)), L2 = Math.hypot(...sub(W, E));
        const put = (x, y) => { const k = clamp((y - L1 + 40) / 80), a = add(add(A, T.d1, Math.min(y, L1 + 30)), [-T.d1[1], T.d1[0]], -x), b = add(add(E, T.d2, Math.max(y - L1, -30)), [-T.d2[1], T.d2[0]], -x); return lp(a, b, k * k * (3 - 2 * k)); };
        inside(g, T.pts, out, () => draw(put, -D.arm.w[0], D.arm.w[0], L1 + L2 - 20));
    }
    // the same on the far sleeve, painted from "over": only where neither the trunk nor the skirt hides it
    function onFar(g, q, p, D, draw) {
        g.save(); const not = (pts) => { const c = new Path2D(); c.rect(-3000, -3000, 6000, 6000); c.addPath(shape(pts)); g.clip(c, 'evenodd'); }; not(q(D.torso));
        if ((p.lower ?? 'stand') === 'stand') { const pt = skirtPt(q, p, D), V = [0, 0.3, 0.62, 1]; not([...V.map((v) => [...pt(0, v), 1]), ...[...V].reverse().map((v) => [...pt(1, v), 1])]); }
        onArm(g, q, p, D, (put, lo, hi, h) => draw(put, lo, hi, h - 44), false); g.restore();
    }
    function onSkirt(g, q, p, D, draw, out) {
        if ((p.lower ?? 'stand') !== 'stand') return;
        const pt = skirtPt(q, p, D), W = D.waistW[1] - D.waistW[0], H = 520 * (D.skirt?.len ?? 520) / 520; g.save(); if (out) { const c = new Path2D(); c.rect(-3000, -3000, 6000, 6000); c.addPath(shape(out)); g.clip(c, 'evenodd'); }
        draw((x, y) => pt(clamp(x / W), Math.min(1.0, y / H)), 8, W - 8, H - 6); g.restore();
    }
    // a tailor's check: dark bars, a thin light line between them
    const check = (g, a, b, st, o = {}) => (put, lo, hi, h) => {
        const L = (p, wd, col, al) => { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = wd; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); };
        const run = (F0, n) => Array.from({ length: n + 1 }, (_, i) => F0(i / n)), X = (o) => { const r = []; for (let x = Math.ceil((lo - o) / st) * st + o; x < hi; x += st) r.push(x); return r; };
        g.save(); g.lineCap = 'butt'; g.globalCompositeOperation = 'multiply';
        for (const x of X(0)) L(run((k) => put(x, k * h), 14), o.bar ?? 11, a, o.a ?? 0.5);
        for (let y = st * 0.5; y < h; y += st) L(run((k) => put(lerp(lo, hi, k), y), 16), o.bar ?? 11, a, o.a ?? 0.5);
        g.globalCompositeOperation = 'screen';
        for (const x of X(st / 2)) L(run((k) => put(x, k * h), 14), 2.6, b, o.b ?? 0.36);
        for (let y = st; y < h; y += st) L(run((k) => put(lerp(lo, hi, k), y), 16), 2.6, b, o.b ?? 0.36);
        g.restore();
    };
    // a tweed: slubs of two colours
    const tweed = (g, seed, cols, dens = 0.0056) => (put, lo, hi, h) => {
        const r = Motion.rng(seed), n = Math.round((hi - lo) * h * dens); g.save(); g.lineCap = 'round';
        for (let i = 0; i < n; i++) { const x = lerp(lo, hi, r()), y = h * r(), p = put(x, y), q = put(x + 1.5 + 4 * r(), y + (r() - 0.5) * 7); g.globalAlpha = 0.2 + 0.36 * r(); g.strokeStyle = cols[Math.floor(r() * cols.length)]; g.lineWidth = 1.8 + 2 * r() ** 2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); }
        g.restore();
    };
    const onTorso = (g, q, D, draw) => inside(g, q(D.torso), null, () => draw((x, y) => q.pt([x, y - 990]), Math.min(...D.torso.map((p) => p[0])), Math.max(...D.torso.map((p) => p[0])), 440));

    const button = (f, [x, y], L, r = 8.5, o = {}) => f(ell(x, y, r, r * 1.2), o.base ?? '#c98a2c', [{ mass: [[x + r * 0.1, y - r * 1.6], [x + r * 1.6, y - r * 1.6], [x + r * 1.6, y + r * 0.7], [x + r * 0.35, y + r * 0.25]], blur: r * 0.28, color: o.hot ?? '#ffe7a8', a: Math.min(1, 0.25 + L.w) }, { edge: [-r * 0.36, r * 0.36], blur: 1.6, color: o.deep ?? '#4a2c1c', a: 0.9 }], { local: o.local ?? '#d9a640' });
    const seam = (f, g, pts, L, col = '#0a1226', hi = '#a88878') => { if (!f.lit) return; line(g, pts, 2.8, col, 0.85, 0.4, 0.3); line(g, shift(pts, 3.4, 1), 1.4, hi, 0.5 * clamp(L.w + 0.2), 0.4, 0.2); };
    const glove = (base, o = {}) => ({ ...F.MAT.WOOL, base, local: mix(base, '#c8d0dc', 0.3), deep: mix(base, '#060c1c', 0.55), mid: mix(base, '#c08050', 0.4), warm: mix(base, '#f0b070', 0.62), hot: mix(base, '#ffe6b4', 0.86), soft: mix(base, '#5a78a8', 0.5), cool: mix(base, '#a8cdf0', 0.6), ...o });
    // a relaxed hand hangs clear of a wide body; a hand somebody placed stays where it was put
    const relax = (h, dx, dy = 0) => (h && h.kind === 'hang' ? { ...h, swing: h.at[0] - 120, at: [h.at[0] + dx, h.at[1] + dy] } : h);
    // an empty fist held out (Figure.act.stand without a lamp) is let down
    const empty = (p) => (p.far && p.far.kind === 'palm' && !p.far.hold && !p.tool && p.far.at[1] > -720 && !(p.near?.abs) ? { ...p, far: { at: [118, -570], s: 1, kind: 'hang' } } : p);
    // how each of them stands: the neck back (dn) from where the common poses put it, the legs a little straighter
    const poise = (p, dn, up = 14) => { if ((p.lower ?? 'stand') === 'kneel') return p; const st = (p.lower ?? 'stand') === 'stand' ? up : 0, w = p.waist ?? [-17, -632], n = p.neck ?? [58, -950]; return { ...p, waist: [w[0], w[1] - st], neck: [n[0] - dn, n[1] - st] }; };
    // the dark inside of the skirt, just within its edge, so that no light comes between the panels
    const under = (D) => { const b0 = D.behind; return { ...D, behind(f, g, q, L, p) { if ((p.lower ?? 'stand') === 'stand' && f.mode !== 'line') { const pt = skirtPt(q, p, { waistW: [-88, 62], ...D }), V = [0.02, 0.3, 0.62, 0.93]; g.fillStyle = f.lit ? mix(D.coat.base, '#05060c', 0.6) : (D.skirt?.M ?? D.coat).local; g.fill(shape([...V.map((v) => pt(0.03, v)), ...[0.25, 0.5, 0.75].map((u) => pt(u, 0.95)), ...V.reverse().map((v) => pt(0.97, v))])); } b0?.call(this, f, g, q, L, p); } }; };
    // Figure.act.eat is measured for the girl: here the spoon finds the mouth of whoever eats
    const MOUTH = { conductor: [38, -31], violinist: [24, -44], sailor: [27, -38], couple1: [24, -52], couple2: [30, -40], merchant: [38, -50], nurse: [33, -42], child: [36, -36] };
    const spoon = (p, D) => {
        if (p.near?.kind !== 'spoon') return p;
        const w = p.waist ?? [-17, -632], n = p.neck ?? [58, -950], q = F.spine(w, n, p.bulge ?? -4), r = (p.head?.rot ?? -0.05) + Math.atan2(n[0] - w[0], w[1] - n[1]) * 0.45, m = MOUTH[Object.keys(HEADS).find((k) => HEADS[k] === D.head)].map((v) => v * D.headS), a = q.pt(D.headAt), k = clamp(((p.near.tilt ?? 0.04) + 0.3) / 0.34);
        const to = [a[0] + m[0] * Math.cos(r) - m[1] * Math.sin(r) + 184, a[1] + m[0] * Math.sin(r) + m[1] * Math.cos(r) + 66];
        return { ...p, near: { ...p.near, at: add(p.near.at, sub(to, [322, -668]), k) } };
    };
    // in a coat to the ankles nobody lifts a knee: the foot comes up half as much (the stride, and so the ground, stay as they were)
    const hobble = (p, D) => { const k = lerp(1, 0.52, clamp((D.skirt.len - 300) / 200)); return p.feet && (p.lower ?? 'stand') === 'stand' ? { ...p, feet: p.feet.map(([x, y, r]) => [x, y * k, r === undefined ? r : r * lerp(1, k, 0.8)]) } : p; };
    // THE FAR ARM. Whoever looks must be able to follow it with a finger from the shoulder to the fingertips, round trunks of
    // very different widths; so the hand the common poses ask for is moved until the sleeve that brings it shows.
    //   D.bow    a wide body: the relaxed arm hangs in a bow outside the belly      D.belly: true  too wide for that: the hand stays behind it
    //   far.hug  the forearm comes round in FRONT of what the body carries          far.abs / far.exact: leave it where it was put
    const right = (q, p, D) => { const T = q(D.torso), pt = skirtPt(q, p, D), S = (p.lower ?? 'stand') === 'stand' ? [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8, 1].map((v) => pt(1, v)) : [];
        const at = (y, big) => { let b = null; const see = (P, Q) => { if ((P[1] - y) * (Q[1] - y) <= 0 && P[1] !== Q[1]) { const x = lerp(P[0], Q[0], (y - P[1]) / (Q[1] - P[1])); b = b === null ? x : big ? Math.max(b, x) : Math.min(b, x); } }; T.forEach((P, i) => see(P, T[(i + 1) % T.length])); if (big) S.forEach((P, i) => i && see(S[i - 1], P)); return b; };
        return { front: (y) => at(y, true) ?? q.pt([D.shF[0] - 20, -900])[0], back: (y) => at(y, false) }; };
    // something small on the chest that the near arm covers by more than half is left out: the crumb of it that would show reads as dirt
    const crumb = (q, p, D, [x, y], r = 13) => {
        const T = armAt(q, p, D, true).T.pts, into = (X, Y) => { let c = false; for (let i = 0, j = T.length - 1; i < T.length; j = i++) { const A = T[i], B = T[j]; if ((A[1] > Y) !== (B[1] > Y) && X < (B[0] - A[0]) * (Y - A[1]) / (B[1] - A[1]) + A[0]) c = !c; } return c; };
        let n = 0; for (let i = 0; i < 12; i++) if (into(x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6))) n++; return n > 5;
    };
    // the far forearm once more, over what is in front of the trunk: the half of the sleeve beyond the elbow, the same to the pixel
    const fore = (g, q, p, D) => {
        const f = F.painter(g, MODE), { A, E, W } = armAt(q, p, D, false), a = unit(sub(W, E)), b = unit(sub(A, E)), n = unit(sub(a, b)), u = [-n[1], n[0]], at = (x, y) => [...add(add(E, u, x), n, y), 1];
        g.save(); g.clip(shape([at(-900, 0), at(900, 0), at(900, 900), at(-900, 900)])); F.sleeve(f, A, E, W, D.arm.w, p.L ?? F.light({ to: [1, -0.25], w: 0.7 }), D.arm.M ?? D.coat, { root: false, more: [shadow([q.pt([30, -970]), q.pt([110, -960]), q.pt([118, -830]), q.pt([30, -800])], 0.6, 16)] });
        if (D.weave) onArm(g, q, p, D, (put, lo, hi, h) => D.weave(g)(put, lo, hi, h - 44), false); g.restore();
    };
    const arms = (p, D) => {
        const h0 = p.far ?? { at: [118 + (D.bow ? 40 : 0), -570], kind: 'hang', swing: 0 }, q = F.spine(p.waist ?? [-17, -632], p.neck ?? [58, -950], p.bulge ?? -4);
        if (h0.hug || p.tool) { const o = { ...p, far: p.tool && !h0.hug ? { ...h0, s: -1 } : h0 }, tool = p.tool; o.tool = (g, a, b) => { if (h0.hug) { tool(g, a, b); fore(g, q, o, D); } else { fore(g, q, o, D); tool(g, a, b); } }; return o; }
        if (h0.abs || h0.exact) return p;
        const A = q.pt(D.shF), [l1, l2] = D.arm.l, X = right(q, p, D), stand = (p.lower ?? 'stand') === 'stand', h = { ...h0, at: [...h0.at] };
        if (h.kind === 'hang' && stand && D.belly) return { ...p, far: { ...h, at: q.pt([30, -500]), s: 1, kind: 'none' } };
        if (h.kind === 'hang' && stand && D.bow) { let y = A[1] + 400; for (let i = 0; i < 3; i++) { h.at[0] = X.front(y) + 34 + 0.55 * (h.swing ?? 0); y = A[1] + Math.sqrt(Math.max(1, (0.955 * (l1 + l2)) ** 2 - (h.at[0] - A[0]) ** 2)); } h.at[1] = y; h.s = -1; return { ...p, far: h }; }
        if (h.s === -1) { h.s = 1; if (h.at[1] < A[1] - 30) h.at[0] = Math.max(h.at[0], A[0] + 270); }                                                     // an elbow over the shoulder is the keeper's way, against the wind
        if (h.kind !== 'hang' && stand | (p.lower === 'sit')) h.at[0] = Math.max(h.at[0], X.front(h.at[1]) + 58);
        for (let i = 0; i < 110; i++) { const E = ik(A, h.at, l1, l2, h.s ?? 1)[0], b = X.back(E[1]); if (b === null || E[0] - D.arm.w[1] > b + 8) break; h.at[0] += 3; }        // no elbow through the back
        return { ...p, far: h };
    };
    const make = (build, fit = (p) => p) => { const all = [NIGHT, DUSK, HEARTH].map((c) => { CL = c; return F.person(under(build())); }); CL = NIGHT; return { D: all[0].D, pose: (g, p = {}, mode = 'lit') => { const c = p.L?.cool ?? 1, k = c < 0.3 ? 2 : c < 0.65 ? 1 : 0; CL = [NIGHT, DUSK, HEARTH][k]; MODE = mode; const out = all[k].pose(g, arms(spoon(fit(hobble(empty({ ...p }), all[k].D), all[k].D), all[k].D), all[k].D), mode); CL = NIGHT; MODE = 'lit'; return out; } }; };
    // b, f: how wide the skirt opens behind and in front; D given, a knee that comes forward carries the cloth with it
    const flare = (p, b, f, D) => {
        const S = p.skirt ?? {}, o = { ...S, back: (S.back ?? -0.42) * b, front: (S.front ?? 0.2) * f }; if (!D || (p.lower ?? 'stand') !== 'stand' || !p.feet) return o;
        const w = p.waist ?? [-17, -632], q = F.spine(w, p.neck ?? [58, -950], p.bulge ?? -4), hip = q.pt([-10, -590]), A = q.pt([D.waistW[1], -636]), kl = D.skirt.len / 520, sp = lerp(1, 0.8, 1 - kl); let need = o.front * sp;
        p.feet.forEach((t, i) => { const r = t[2] ?? 0, K = ik([hip[0] + (i ? 22 : -16), hip[1]], [t[0] + Math.sin(r) * 58, t[1] - Math.cos(r) * 58], 292, 262, -1)[0], v = clamp((K[1] - A[1]) / ((S.len ?? 520) * kl), 0.2, 1); need = Math.max(need, Math.atan2(K[0] + D.leg.w[1] + 10 - A[0], K[1] - A[1]) / (0.5 + 0.5 * v ** 0.8)); });
        return { ...o, front: need / sp };
    };

    // ============================================================================================
    // THE HEADS. (0, 0) is the chin; three quarters to the right; each is a construction of its own
    // ============================================================================================
    const HEADS = {};

    // 1 · the conductor: a ball on a disc, two waxed points wider than his face, a cherry of a nose
    HEADS.conductor = (g, h, mode) => {
        const S = SKIN({ warm: '#e08a66', blood: '#e4472c' }), H = HAIR({ base: '#2c2536', warm: '#96603e', hot: '#ffcf94', line: '#120d1a', lite: '#a08c9c', cool: '#8496c8', local: '#4a3c42', hearth: '#2e1a18', bk: 8 }), K = kit(g, h, mode, S), { ln, f, mul, E, lit } = K;
        const nose = [[20, -158], [18, -138], [11, -122], [4, -106], [6, -90], [20, -80], [42, -78], [60, -86], [70, -102], [65, -121], [52, -134], [45, -158]];
        K.ear([[82, -132], [94, -138], [100, -124], [96, -104], [86, -96], [78, -104]]);
        K.hair([[-94, -152], [-88, -178], [-62, -176], [-44, -150], [-44, -112], [-50, -76], [-70, -56], [-88, -66], [-100, -104]], H, { dk: [[[-84, -160], [-82, -120], [-76, -76]], [[-70, -166], [-66, -130], [-62, -80]]], lt: [[[-92, -140], [-90, -110], [-82, -78]]] });
        K.face([[-74, -196], [-46, -224], [-4, -236], [40, -230], [74, -204], [90, -164], [93, -120], [90, -82], [80, -44], [58, -12], [26, 4], [-10, 4], [-46, -10], [-70, -44], [-76, -92], [-82, -150]], {
            W: 82, nose, noseCut: -112, sock: [[2, -138, 25, 25], [58, -142, 19, 24]], blush: [[-22, -92, 34, 24, 0.75], [82, -94, 16, 20, 0.6]], hat: [[-100, -250], [100, -250], [98, -186], [60, -176], [20, -172], [-30, -166], [-90, -150]], lit: [[[[-20, -112], [0, -100], [-10, -80], [-40, -74], [-52, -92], [-40, -110]], 0.4, 10]],
            dark: [[[[-66, -40], [-34, -18], [10, -8], [46, -14], [70, -34], [60, 0], [10, 20], [-50, 6]], 8, 0.55], [[[-20, -66], [40, -60], [84, -70], [88, -48], [40, -36], [-30, -40], [-74, -64]], 8, 0.6, '#5e2f44']],
            more: K.hat ? [] : [{ mass: ell(26, -214, 26, 8, -0.1), blur: 6, color: '#fff0d0', a: 0.55 * K.w }] });
        ln([[-44, -20], [-14, -7], [16, -5]], 2.4, S.line, 0.55); ln([[52, -26], [66, -38], [74, -54]], 2, S.line, 0.4);
        K.eye({ x: 2, y: -139, rx: 18, ry: 19, near: true, cx: 3, drop: 0.07, sq: 0.06, pr: [6, 8], bags: 3 }); K.eye({ x: 58, y: -142, rx: 13, ry: 18, cx: 0, drop: 0.07, sq: 0.06, pr: [4.8, 7.6], bags: 2 });
        K.brow([[-28, -172, 1], [-18, -190], [2, -197], [22, -190, 1], [20, -180, 1], [4, -184], [-14, -176]], H, 'r', [[[-20, -178], [-10, -188], [2, -191]], [[0, -188], [10, -190], [18, -186]]]);
        K.brow([[48, -190, 1], [60, -198], [74, -190], [82, -174, 1], [70, -182], [52, -181, 1]], H, 'l', [[[54, -190], [64, -192], [74, -183]]]);
        K.ear([[-60, -140], [-76, -152], [-94, -142], [-98, -118], [-90, -96], [-74, -84], [-60, -92], [-56, -114]], { in: [[-66, -132], [-82, -138], [-90, -122], [-82, -102], [-72, -104]], lines: [[[-64, -134], [-80, -140], [-88, -124], [-80, -106]], [[-66, -116], [-76, -118], [-76, -104]]] });
        // under the moustache: what is seen of the mouth, a lower lip, and a tuft
        const up = K.smile * 5 + (h.mouth === 'o' || h.mouth === 'pant' || h.mouth === 'laugh' ? 4 : 0), fall = -clamp(K.dy / 6, -0.6, 1) * 5;
        K.mouth({ x: 38, y: -31, w: 17, lip: 6, droop: 0.2, open: 0.8 });
        // the moustache: two waxed points
        const mu = (pts, tip) => pts.map(([x, y, c], i) => [x, y - up * 0.4 - (tip.includes(i) ? up * 2.2 - fall : 0), c]);
        const far = mu([[36, -84], [58, -86], [82, -78], [104, -78], [126, -98], [134, -130, 1], [141, -94], [124, -62], [94, -46], [62, -42], [40, -56]], [4, 5, 6, 7]), near = mu([[42, -84], [22, -88], [-6, -82], [-36, -68], [-66, -70], [-94, -94], [-106, -130, 1], [-112, -90], [-92, -52], [-54, -32], [-14, -30], [22, -38], [44, -58]], [5, 6, 7, 8]);
        K.hair(far, H, { k: 9, dk: [mu([[48, -70], [80, -62], [112, -68], [131, -96]], [3]), mu([[52, -56], [86, -52], [116, -62]], [2])], lt: [mu([[50, -78], [84, -70], [112, -76], [130, -102]], [3])] });
        K.hair(near, H, { k: 10, dk: [mu([[34, -72], [-6, -64], [-46, -54], [-84, -66], [-103, -98]], [3, 4]), mu([[34, -60], [-10, -48], [-50, -42], [-86, -58]], [3]), mu([[36, -50], [0, -38], [-40, -35]], [])], lt: [mu([[32, -80], [-4, -72], [-40, -60], [-78, -70], [-103, -106]], [3, 4]), mu([[30, -54], [-8, -43], [-48, -39], [-78, -50]], [3])] });
        K.nose(nose, { fade: [24, -158, 30, -128], k: 24, red: 1, wing: [[8, -102], [5, -92], [14, -84]] });
        if (K.hat) { // a flat round cap, as wide as a plate, square on the head; a mustard band, a winged badge
            const M = CL.plum, B = cl('#8a5a1a', '#b87a28', '#e0a040', '#ffe09a', { local: '#c08a34' });
            K.cloth([[-92, -214, 1], [-122, -238], [-124, -254], [-70, -270], [0, -276], [74, -272], [124, -258], [122, -242], [92, -216, 1], [30, -204], [-40, -202]], M, { core: 40, lit: 16, more: [shadow([[-120, -236], [-40, -222], [40, -224], [120, -240], [96, -210], [0, -196], [-92, -206]], 0.7, 6)] });
            K.cloth(ell(0, -259, 122, 15, -0.015, 14), mk(M, '#ffffff', 0.06), { core: 12, lit: 6, rim: 2.4, more: [{ edge: [0, -6], blur: 3, color: M.cool, a: 0.7 * K.cool, spray: 0.5 }] });
            K.cloth([[-94, -186, 1], [-44, -174], [34, -176], [92, -192, 1], [92, -218, 1], [32, -204], [-42, -202], [-94, -216, 1]], B, { core: 26, lit: 12, rim: 2.6, more: [shadow([[-100, -222], [-44, -206], [34, -208], [96, -222], [96, -214], [34, -198], [-44, -196], [-100, -210]], 0.6, 3)] });
            ln([[-92, -192], [-44, -180], [34, -182], [91, -197]], 1.8, '#4a2a10', 0.7);
            f([[-6, -182, 1], [40, -188], [92, -196, 1], [126, -176], [120, -162, 1], [80, -170], [30, -170]], '#0f0f1c', [E(20, '#a8683e', 0.9, 5), { mass: [[20, -184], [60, -190], [88, -190], [50, -180]], blur: 3, color: '#6f86b8', a: 0.6 * K.cool }, { edge: [2, 3], blur: 1, color: '#ffc98c', a: 0.8 * K.w }], { local: '#1c1a26' });
            for (const q of [[[32, -226], [12, -240], [-14, -242, 1], [-4, -234], [-10, -229, 1], [2, -225], [-2, -219, 1], [14, -216], [32, -216]], [[46, -227], [64, -241], [88, -244, 1], [80, -236], [86, -231, 1], [74, -227], [78, -221, 1], [62, -217], [46, -217]]]) K.metal(q); K.metal(ell(39, -222, 13, 14.5), { hot: '#fff0c0' });
            if (lit) { g.save(); g.strokeStyle = '#5a3414'; g.lineWidth = 2; g.beginPath(); g.ellipse(39, -222, 7.5, 8.6, 0, 0, 6.3); g.stroke(); for (let i = 0; i < 4; i++) { const a = i * 0.785 + 0.3; g.beginPath(); g.moveTo(39 - 7 * Math.cos(a), -222 - 8 * Math.sin(a)); g.lineTo(39 + 7 * Math.cos(a), -222 + 8 * Math.sin(a)); g.stroke(); } g.restore(); }
        } else { // a bald head, and four hairs drawn across it with great care
            for (const [a, b, c, d] of [[-70, -186, -20, -238], [-72, -176, -14, -230], [-74, -166, -8, -222], [-76, -156, -4, -214]]) ln([[a, b], [a + 16, b - 26], [c, d], [44, d + 6 + (b + 186) * 0.3], [70, -196]], 3.2, '#2a2234', 0.8, 0.4, 0.05);
        }
    };

    // 2 · the violinist: an egg on its point, eyelids like shutters, a blade of a nose, black hair drawn tight
    HEADS.violinist = (g, h, mode) => {
        const S = SKIN({ base: '#4a2c38', hearth: '#4a2820', warm: '#a8603f', hot: '#e8a46c', blood: '#b03c28', nose: '#c8744a', noseHot: '#f0b67e', deep: '#4e1f30', shade: '#6a3340', sock: '#7a4450', line: '#3a1826', local: '#9a6a56', lip: '#7a2f38', lipLit: '#cf6a58', lipLocal: '#8c4048' });
        const H = HAIR({ base: '#151522', warm: '#6a4438', hot: '#d49a6c', line: '#07070e', lite: '#6f7698', cool: '#6d86c0', local: '#2a2830', hearth: '#1a100e', bk: 5, ba: 0.7 }), K = kit(g, h, mode, S), { ln, E } = K;
        const nose = [[18, -160], [18, -138], [15, -118], [10, -104], [12, -94], [22, -89], [37, -85], [53, -79], [62, -81], [62, -92], [54, -110], [44, -134], [34, -160]];
        K.hair(ell(-72, -84, 27, 31, 0.3), H, { k: 8, dk: [[[-92, -96], [-74, -104], [-56, -92]], [[-94, -78], [-74, -84], [-54, -74]], [[-88, -62], [-72, -66], [-58, -60]]], lt: [[[-90, -88], [-74, -95], [-58, -86]]] });
        if (!K.hat) K.hair([[-60, -150], [-68, -196], [-46, -236], [-4, -250], [40, -240], [62, -204], [60, -160], [40, -200], [0, -206], [-30, -190]], H, { k: 12, dk: [[[-58, -190], [-34, -226], [6, -240]], [[-50, -180], [-24, -212], [10, -222]], [[56, -190], [40, -222], [10, -240]]], lt: [[[-46, -212], [-20, -232], [8, -238]]] });
        K.face([[-36, -208], [2, -222], [40, -212], [55, -182], [54, -156], [58, -130], [54, -100], [44, -68], [36, -38], [26, -12], [12, 0], [-4, -3], [-20, -22], [-38, -58], [-48, -100], [-52, -146], [-50, -184]], {
            W: 58, nose, noseCut: -132, sock: [[-6, -138, 25, 20], [42, -142, 16, 20]], blush: [[-22, -88, 18, 16, 0.4]], hat: [[-70, -230], [70, -230], [64, -184], [30, -186], [-6, -182], [-40, -164], [-60, -130]], lit: [[[[-30, -112], [-10, -104], [-6, -90], [-24, -84], [-38, -96]], 0.55, 7]],
            dark: [[[[-46, -96], [-26, -76], [-14, -50], [-8, -20], [-26, -16], [-48, -64]], 8, 0.7, '#3e2036']], top: [[-60, -230], [60, -230], [56, -196], [10, -206], [-40, -186]] });
        K.eye({ x: -6, y: -137, rx: 21, ry: 14, a: -0.06, near: true, cx: 6, drop: 0.42, pr: [6.6, 8.4], bags: 1 }); K.eye({ x: 41, y: -141, rx: 13, ry: 13.5, a: 0.06, cx: 1, drop: 0.42, pr: [5, 8], bags: 1 });
        ln([[-32, -140], [-26, -152], [-8, -159], [12, -152]], 2, S.line, 0.6); ln([[-28, -138], [-36, -143], [-42, -151]], 2.4, '#140a10', 0.9, 0.2, 0); ln([[-24, -143], [-31, -149], [-35, -157]], 2, '#140a10', 0.8, 0.2, 0); ln([[33, -156], [43, -161], [54, -152]], 1.7, S.line, 0.5);          // the fold over the lid
        K.brow([[-36, -166, 1], [-24, -180], [-4, -187], [14, -184, 1], [13, -180, 1], [-4, -181], [-22, -173]], H, 'r'); K.brow([[30, -186, 1], [42, -191], [54, -182], [58, -170, 1], [50, -178], [32, -181, 1]], H, 'l');
        K.mouth({ x: 24, y: -44, w: 17, lip: 7.5, droop: 0.25, line: 2.4, fold: [[-4, -86], [-9, -70], [-6, -54]] });
        K.nose(nose, { fade: [22, -156, 26, -122], k: 15, red: 0.35, wing: [[9, -103], [5, -96], [11, -90]], nostril: [[17, -87, 1], [23, -90.5], [31, -88], [34, -84, 1], [26, -85.5]] });
        // two wings of hair from the parting, over the ears, to the knot
        K.hair([[14, -228], [38, -220], [60, -190], [63, -152], [56, -150], [50, -182], [32, -204], [12, -212]], H, { k: 7, dk: [[[18, -220], [42, -206], [58, -170]]] });
        K.hair([[16, -228], [-22, -226], [-56, -200], [-72, -156], [-72, -112], [-60, -84], [-46, -88], [-42, -116], [-46, -146], [-34, -180], [-8, -202], [16, -212]], H, { k: 10, dk: [[[8, -220], [-28, -208], [-54, -170], [-60, -110]], [[6, -214], [-22, -198], [-46, -164], [-52, -112]]], lt: [[[2, -222], [-34, -210], [-60, -168], [-66, -116]]] });
        K.metal(ell(-50, -78, 5, 6.5), { base: '#c8c0b0', hot: '#fffaf0', local: '#efe8da' });
        if (K.hat) fur(K.f, g, [[-66, -186], [-92, -204], [-102, -238], [-92, -276], [-56, -300], [0, -308], [56, -302], [92, -280], [104, -244], [94, -208], [66, -190], [20, -190], [-20, -186]], CL.fur, K.L, { seed: 'loaf', core: 44, lit: 20, l: 17, gap: 6, inner: 40, more: [shadow([[-110, -200], [-60, -200], [20, -204], [100, -204], [90, -170], [-80, -170]], 0.75, 12), shadow([[-30, -310], [-14, -270], [-20, -230], [-30, -262]], 0.5, 8)] });
    };

    // 3 · the sailor: a lantern jaw, a nose that has been broken twice, ears for sails
    HEADS.sailor = (g, h, mode) => {
        const S = SKIN({ base: '#6a4250', warm: '#d07a50', hot: '#ffba7c', local: '#d49a80', blood: '#d8492c' }), H = HAIR({ base: '#5a3a30', warm: '#c87a38', hot: '#ffcf80', line: '#2c1a1c', lite: '#e0a060', cool: '#a08aa0', local: '#b8743c', hearth: '#5a3420', bk: 12 }), K = kit(g, h, mode, S), { ln, f, E, mul } = K;
        const nose = [[17, -166], [18, -148], [11, -130], [7, -112], [0, -97], [6, -83], [24, -77], [48, -72], [71, -75], [81, -88], [74, -102], [63, -113], [59, -124], [55, -134], [44, -148], [36, -166]];
        K.ear([[60, -146], [76, -168], [94, -166], [98, -142], [88, -112], [70, -100], [60, -110]], { in: [[68, -142], [80, -154], [88, -146], [84, -126], [72, -118]], lines: [[[68, -144], [82, -154], [88, -138], [78, -118]]] });
        K.face([[-44, -210], [0, -222], [46, -210], [62, -180], [62, -154], [68, -130], [69, -98], [74, -64], [73, -26, 1], [50, 0], [12, 8], [-24, 5], [-48, -14, 1], [-60, -56], [-55, -104], [-57, -160]], {
            W: 72, nose, noseCut: -110, sock: [[-2, -144, 24, 21], [46, -146, 17, 21]], blush: [[-26, -92, 20, 17, 0.55], [-50, -120, 10, 20, 0.4]], hat: [[-70, -250], [40, -250], [36, -214], [-20, -204], [-48, -180], [-64, -170]], lit: [[[[-36, -108], [-14, -100], [-14, -84], [-34, -80], [-46, -92]], 0.5, 8]],
            dark: [[[[50, -138], [60, -134], [80, -130], [84, -72], [66, -62], [58, -100]], 4, 0.85, '#9a5648'], [[[-52, -76], [-34, -58], [-24, -30], [-22, -4], [-44, -10], [-62, -50]], 9, 0.7], [[[-30, -60], [6, -64], [52, -62], [68, -40], [50, -6], [10, 0], [-24, -8]], 12, 0.32, '#6a5070']], top: [[-70, -250], [70, -250], [64, -196], [0, -210], [-50, -180]] });
        if (K.lit) { const r = Motion.rng('freckles'); g.fillStyle = '#8a4428'; g.save(); g.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const x = -44 + r() * 50, y = -114 + r() * 30; dot(g, x, y, 1 + r() * 1.3); } g.restore(); }
        K.eye({ x: -2, y: -143, rx: 17, ry: 15, near: true, cx: 4, drop: 0.1, sq: 0.12, pr: [6, 8], bags: 1 }); K.eye({ x: 47, y: -146, rx: 12, ry: 14.5, cx: 1, drop: 0.1, sq: 0.12, pr: [4.8, 7.6], bags: 1 });
        K.brow([[-34, -164, 1], [-28, -178], [-8, -181], [16, -178, 1], [17, -166, 1], [-6, -169], [-26, -166]], H, 'r', [[[-28, -168], [-18, -176], [-8, -177]], [[-8, -172], [4, -176], [13, -174]]]);
        K.brow([[34, -178, 1], [48, -184], [60, -176], [64, -162, 1], [54, -170], [35, -167, 1]], H, 'l', [[[38, -172], [48, -178], [57, -172]]]);
        K.mouth({ x: 27, y: -38, w: 27, a: -0.06, lip: 5, droop: -0.35, teeth: 0.28, open: 1.15, fold: [[-4, -90], [-14, -72], [-13, -50]] });
        ln([[22, -10], [30, -14], [37, -9]], 2, S.line, 0.5);                                             // a cleft in the chin
        K.nose(nose, { fade: [22, -164, 27, -138], k: 18, red: 0.55, wing: [[2, -100], [-2, -90], [6, -82]], nostril: [[14, -80, 1], [20, -84], [28, -81], [33, -75, 1], [24, -77]], more: [mul([[18, -112], [34, -108], [52, -106], [54, -98], [36, -98], [20, -102]], 8, '#a04a3c', 0.4)] });       // broken twice: a bump of the outline, nothing drawn inside
        // hair: cropped at the side, a lick that will not lie down
        K.hair([[-58, -118], [-68, -160], [-64, -200], [-46, -224], [-30, -216], [-44, -184], [-48, -152], [-48, -128]], H, { k: 14, dk: [[[-60, -140], [-60, -176], [-48, -206]], [[-54, -136], [-54, -168], [-46, -188]]] });
        if (!K.hat) K.hair([[-66, -180], [-62, -224], [-26, -250], [22, -256], [62, -232], [66, -196], [54, -178], [44, -206], [10, -216], [-26, -208], [-48, -184]], H, { k: 22, dk: [[[-54, -200], [-26, -234], [16, -242]], [[-40, -200], [-10, -226], [30, -230]], [[56, -200], [44, -226], [20, -240]]], lt: [[[-44, -218], [-14, -240], [22, -248]]] });
        K.hair([[-18, -216, 1], [-10, -238], [16, -254], [48, -250], [70, -228], [74, -204, 1], [60, -216], [66, -192, 1], [46, -212], [40, -192, 1], [24, -212], [4, -212]], H, { k: 14, dk: [[[-2, -226], [18, -240], [44, -234], [62, -218]], [[8, -220], [26, -228], [44, -218]]], lt: [[[2, -234], [24, -246], [48, -240]]] });
        K.ear([[-48, -148], [-66, -172], [-92, -174], [-107, -152], [-100, -118], [-78, -94], [-58, -92], [-48, -108]], { in: [[-58, -142], [-74, -160], [-92, -156], [-94, -132], [-78, -110], [-64, -112]], lines: [[[-56, -146], [-74, -164], [-94, -156], [-94, -128], [-78, -108]], [[-58, -128], [-74, -136], [-76, -118]]] });
        if (K.hat) { // a round cap pushed so far back that only habit holds it; two ribbons
            const M = CL.pea, w = Math.sin(K.t * 5.2) * 5;
            K.cloth([[-84, -214, 1], [-96, -180], [-118, -140 + w], [-112, -96 + w * 1.4, 1], [-104, -108 + w], [-94, -98 + w * 1.4, 1], [-94, -140 + w * 0.6], [-74, -184], [-68, -210, 1]], mk(M, '#05060c', 0.4), { core: 10, lit: 5, rim: 2 });
            K.cloth([[-92, -196, 1], [-124, -222], [-132, -256], [-108, -292], [-64, -310], [-14, -302], [14, -278], [16, -250, 1], [-30, -238], [-70, -214]], M, { core: 40, lit: 16, more: [shadow([[-120, -220], [-70, -240], [-10, -268], [20, -252], [-20, -226], [-88, -190]], 0.7, 8)] });
            K.cloth([[-95, -196, 1], [-72, -218], [-30, -240], [17, -252, 1], [19, -232, 1], [-22, -218], [-60, -196], [-82, -176, 1]], cl('#8d8a88', '#c0a890', '#ecd0a4', '#fff2d0', { local: '#d8d2c6', soft: '#6f8fb8' }), { core: 14, lit: 8, rim: 2.4 });
            ln([[-91, -190], [-68, -210], [-28, -231], [17, -243]], 2.2, '#2a2a3c', 0.6); ln([[-86, -183], [-64, -203], [-25, -224], [18, -237]], 2.2, '#2a2a3c', 0.6);
        }
    };

    // 4 · the old man: a long bone of a head, a beak that wants to meet the chin, eyebrows like thatch
    HEADS.couple1 = (g, h, mode) => {
        const S = SKIN({ base: '#6f5460', warm: '#d39474', hot: '#ffd0a0', local: '#dcb8a4', blood: '#cc5038', line: '#54303c' }), H = HAIR({}), K = kit(g, h, mode, S), { ln, f, E, mul } = K;
        const nose = [[13, -176], [12, -152], [8, -128], [2, -110], [5, -98], [18, -94], [34, -88], [48, -74], [62, -58], [73, -62], [76, -84], [71, -112], [60, -138], [44, -156], [35, -176]];
        K.face([[-42, -212], [-8, -232], [32, -226], [53, -200], [53, -174], [56, -152], [64, -132], [60, -106], [38, -80], [35, -60], [46, -44], [57, -20], [50, 2], [28, 10], [6, 2], [-12, -22], [-30, -58], [-44, -100], [-54, -150], [-54, -188]], {
            W: 62, nose, noseCut: -120, sock: [[-4, -144, 25, 26, 0.85], [38, -148, 17, 24, 0.8]], blush: [[-20, -96, 14, 13, 0.4]], hat: [[-80, -250], [80, -250], [70, -190], [30, -188], [-6, -178], [-40, -160], [-58, -130]], lit: [[[[-30, -118], [-12, -112], [-8, -100], [-26, -94], [-38, -104]], 0.7, 6]],
            dark: [[[[-40, -96], [-22, -78], [-8, -52], [0, -20], [-14, -14], [-36, -50]], 7, 0.9], [[[4, -66], [36, -70], [40, -52], [20, -48], [0, -52]], 7, 0.6, '#7a4456'], [[[8, -34], [34, -36], [40, -26], [16, -22]], 5, 0.6, '#7a4456']], top: [[-60, -230], [50, -236], [50, -206], [-10, -214], [-44, -186]] });
        ln([[-22, -84], [-14, -66], [-8, -44], [-2, -26]], 2.2, S.line, 0.6); ln([[-32, -76], [-22, -54], [-12, -32]], 1.8, S.line, 0.4); for (const y of [0, 9, 18]) ln([[-12, -202 + y], [8, -207 + y], [34, -203 + y]], 1.6, S.line, 0.38);
        K.eye({ x: -5, y: -142, rx: 15.5, ry: 13, a: 0.1, near: true, cx: 4, drop: 0.36, sq: 0.1, pr: [5.4, 7], bags: 3 }); K.eye({ x: 38, y: -146, rx: 11, ry: 12.5, a: -0.08, cx: 1, drop: 0.36, sq: 0.1, pr: [4.4, 6.6], bags: 2 });
        K.mouth({ x: 24, y: -52, w: 20, lip: 3, droop: 0.4, a: 0.03, line: 2.8, open: 0.75, fold: [[-3, -100], [-12, -82], [-10, -62]] }); for (const [a, b] of [[4, -60], [14, -62], [27, -62]]) ln([[a, b], [a + 1, b - 9]], 1.4, S.line, 0.5);
        if (K.lit) K.beside(() => { g.save(); g.lineWidth = 2.6; g.strokeStyle = mix('#5a4a3a', '#ffd890', 0.75 * K.w); g.beginPath(); g.ellipse(62, -122, 11, 15, 0, 0, 6.3); g.stroke(); g.globalAlpha = 0.2; g.fillStyle = '#ffe8c0'; g.fill(); g.restore(); });      // the far lens, all but hidden by the beak
        K.nose(nose, { fade: [22, -172, 27, -134], k: 19, red: 0.4, wing: [[3, -112], [-3, -101], [5, -94]], nostril: [[14, -93, 1], [20, -98], [29, -94], [34, -86, 1], [24, -90]], more: [E(0.01, '#fff', 0, 1), mul([[34, -150], [50, -140], [44, -126], [30, -134]], 5, '#a04a3c', 0.4)] });
        // spectacles, too low to be of any use
        if (K.lit) { g.save(); g.lineWidth = 2.6; g.strokeStyle = mix('#5a4a3a', '#ffd890', 0.75 * K.w); for (const [x, y, rx, ry] of [[-2, -112, 19, 16]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 6.3); g.stroke(); g.save(); g.globalAlpha = 0.14 + 0.1 * K.w; g.fillStyle = '#ffe8c0'; g.fill(); g.restore(); } g.beginPath(); g.moveTo(17, -115); g.quadraticCurveTo(30, -130, 58, -128); g.moveTo(-21, -114); g.lineTo(-58, -132); g.stroke(); g.restore(); ln([[-14, -120], [-8, -124], [0, -125]], 2.2, '#fff6e0', 0.8 * K.w); }
        K.brow([[-40, -158, 1], [-37, -174], [-18, -188], [6, -190], [25, -178, 1], [20, -168], [12, -172, 1], [6, -160], [-4, -167, 1], [-12, -155], [-20, -164, 1], [-30, -150]], H, 'r', [[[-34, -160], [-26, -174], [-12, -180]], [[-16, -166], [-6, -178], [8, -182]], [[4, -168], [12, -177], [20, -177]]]);
        K.brow([[34, -180, 1], [44, -193], [58, -186], [68, -168, 1], [58, -174], [60, -162, 1], [48, -172], [44, -163, 1], [35, -170, 1]], H, 'l', [[[40, -176], [50, -183], [60, -174]]]);
        K.ear([[-46, -150], [-60, -166], [-80, -160], [-88, -134], [-82, -104], [-76, -78], [-64, -66], [-54, -76], [-52, -100], [-46, -120]], { in: [[-54, -144], [-68, -150], [-78, -134], [-72, -108], [-62, -104]], lines: [[[-52, -148], [-68, -154], [-79, -136], [-74, -110]], [[-56, -132], [-66, -130], [-66, -112]]] });
        // what is left of the hair: a fringe from ear to nape
        K.hair([[-46, -154, 1], [-60, -170], [-84, -166], [-98, -140, 1], [-92, -134], [-104, -112, 1], [-94, -110], [-100, -86, 1], [-84, -94], [-78, -84, 1], [-82, -110], [-80, -136], [-66, -150]], H, { k: 12, dk: [[[-68, -158], [-86, -146], [-92, -128]], [[-84, -134], [-90, -114], [-92, -98]]] });
        if (K.hat) { // a soft hat that has been sat on, its brim fallen
            const M = CL.felt;
            K.cloth([[-66, -190, 1], [-84, -226], [-88, -266], [-66, -288], [-30, -290], [6, -274], [38, -258], [56, -232], [62, -194, 1], [0, -184]], M, { core: 40, lit: 16, more: [shadow([[-62, -282], [-24, -276], [16, -258], [40, -244], [14, -248], [-18, -250], [-48, -262]], 0.8, 7), shadow([[-70, -260], [-52, -236], [-56, -206], [-74, -220]], 0.45, 7), shadow([[-80, -214], [0, -206], [70, -216], [66, -184], [-70, -180]], 0.6, 8)] });
            K.cloth([[-72, -188, 1], [-74, -212, 1], [0, -204], [63, -214, 1], [63, -190, 1], [0, -180]], mk(M, '#05060c', 0.5), { core: 14, lit: 8, rim: 2, more: [] });
            K.cloth([[-104, -152], [-96, -180], [-62, -195], [0, -190], [54, -199], [88, -190], [110, -160], [116, -146, 1], [88, -160], [50, -174], [4, -172], [-44, -166], [-82, -146]], M, { core: 18, lit: 9, rim: 3, more: [shadow([[-104, -140], [-44, -162], [4, -168], [50, -170], [112, -140], [50, -164], [0, -162], [-80, -138]], 0.7, 3)] });
        } else for (const q of [[[-60, -168], [-44, -206], [-16, -232], [6, -238]], [[-54, -176], [-34, -206], [-6, -224], [14, -226]], [[-38, -214], [-20, -240], [2, -250]]]) ln(q, 2, '#e6e2ea', 0.7, 0.4, 0);
    };

    // 5 · the old woman: an apple kept all winter, wider than tall; a button for a nose; a white onion of a bun
    HEADS.couple2 = (g, h, mode) => {
        const S = SKIN({ base: '#785460', warm: '#e09478', hot: '#ffcca0', local: '#e4b8a4', blood: '#e2533c' }), H = HAIR({ base: '#a3a6c0', local: '#e4e2e6', hearth: '#b49a84' }), K = kit(g, h, mode, S), { ln, f, E, mul } = K;
        const nose = [[23, -126], [22, -112], [14, -99], [11, -87], [18, -77], [33, -75], [48, -80], [55, -93], [48, -103], [42, -112], [39, -126]];
        K.hair(ell(-44, -222, 40, 33, -0.4, 12), H, { k: 18, dk: [[[-76, -222], [-54, -244], [-24, -236]], [[-70, -206], [-46, -226], [-16, -222]], [[-60, -200], [-40, -210], [-18, -206]]], lt: [[[-74, -214], [-50, -235], [-22, -230]]] });
        K.face([[-68, -152], [-42, -182], [4, -194], [50, -186], [78, -158], [88, -120], [98, -84], [92, -44], [66, -12], [28, 4], [-20, 4], [-62, -14], [-90, -48], [-94, -90], [-80, -126]], {
            W: 78, nose, noseCut: -108, sock: [[-6, -114, 25, 21, 0.7], [50, -117, 19, 20, 0.7]], blush: [[-34, -72, 40, 26, 0.7], [76, -76, 20, 24, 0.65]], hat: [[-90, -210], [90, -210], [84, -160], [40, -164], [-10, -160], [-50, -142], [-80, -110]], lit: [[[[-76, -82], [-46, -96], [-14, -86], [-6, -64], [-22, -46], [-52, -42], [-76, -56]], 0.95, 9], [[[-10, -26], [20, -26], [30, -12], [10, -4], [-14, -10]], 0.5, 6]],
            dark: [[[[-4, -62], [-10, -40], [-28, -28], [-58, -26], [-84, -40], [-58, -36], [-32, -38], [-14, -50]], 5, 0.7], [[[-6, -30], [22, -32], [60, -30], [50, -22], [10, -22]], 5, 0.5], [[[-60, -14], [-20, 2], [30, 2], [66, -14], [30, 16], [-30, 16]], 5, 0.5]], top: [[-90, -210], [90, -210], [80, -170], [0, -182], [-70, -150]] });
        for (const q of [[[-32, -108], [-46, -112], [-58, -122]], [[-32, -104], [-48, -102], [-62, -106]], [[-31, -100], [-44, -94], [-56, -92]]]) ln(q, 1.7, S.line, 0.5);
        ln([[72, -112], [80, -116], [86, -124]], 1.6, S.line, 0.4); ln([[72, -106], [82, -106], [89, -110]], 1.6, S.line, 0.4); for (const y of [0, 8]) ln([[-8, -168 + y], [18, -172 + y], [46, -168 + y]], 1.6, S.line, 0.35);
        K.eye({ x: -7, y: -113, rx: 17, ry: 14, a: 0.06, near: true, cx: 4, drop: 0.16, sq: 0.2, pr: [6, 7.6], bags: 3 }); K.eye({ x: 51, y: -116, rx: 12.5, ry: 13.5, a: -0.06, cx: 1, drop: 0.16, sq: 0.2, pr: [4.8, 7.2], bags: 2 });
        K.brow([[-36, -138, 1], [-24, -149], [-4, -153], [13, -147, 1], [12, -143, 1], [-4, -146], [-22, -142]], H, 'r'); K.brow([[38, -149, 1], [52, -154], [66, -146], [71, -136, 1], [62, -142], [39, -144, 1]], H, 'l');
        K.mouth({ x: 30, y: -40, w: 31, lip: 3.4, droop: -0.35, line: 2.8, open: 0.85, fold: [[2, -86], [-13, -68], [-9, -44]] }); for (const [a, b] of [[8, -48], [20, -50], [34, -50], [44, -49]]) ln([[a, b], [a + 1, b - 9]], 1.5, S.line, 0.42);
        ln([[62, -78], [66, -62], [60, -48]], 1.9, S.line, 0.5);
        K.nose(nose, { fade: [28, -126, 31, -102], k: 17, red: 0.85, wing: [[9, -92], [5, -83], [13, -75]], nostril: [[19, -74.5, 1], [24, -78], [31, -76], [34, -72, 1], [26, -73]] });
        K.hair([[-82, -88], [-98, -124], [-90, -168], [-54, -202], [2, -214], [54, -204], [86, -172], [90, -130], [80, -132], [68, -164], [36, -180], [-6, -180], [-44, -164], [-66, -132], [-68, -100]], H, { k: 22, dk: [[[-84, -108], [-84, -152], [-54, -186], [-20, -200]], [[-76, -108], [-72, -146], [-42, -174], [-10, -190]], [[80, -150], [64, -180], [34, -196]], [[70, -160], [52, -180], [28, -190]]], lt: [[[-90, -124], [-80, -164], [-46, -194]], [[-62, -140], [-38, -166], [-4, -182]]], dark: K.hat ? [[-80, -230], [90, -230], [84, -176], [20, -190], [-50, -176]] : null });
        ln([[-70, -98], [-80, -82], [-78, -66], [-84, -56]], 2, '#d8d8e6', 0.8); ln([[-64, -104], [-70, -88], [-66, -74]], 1.6, '#d8d8e6', 0.7);
        if (K.hat) { // a thimble of felt with a pheasant's feather, on top of everything
            const M = CL.thimble;
            const fa = h.feather ?? 0, fc = Math.cos(fa), fs = Math.sin(fa), fr = (z) => z.map(([x, y, c]) => [x * fc - (y + 214) * fs, -214 + x * fs + (y + 214) * fc, c]), FE = fr([[2, -214, 1], [-24, -246], [-66, -290], [-116, -338], [-158, -366, 1], [-130, -324], [-88, -276], [-44, -232], [-10, -204, 1]]);          // h.feather: how far it is laid back
            f(FE, '#4a2c20', [E(5, '#d08a48', 1, 2), { edge: [L0(K)[0] * 4, L0(K)[1] * 4], blur: 2, color: '#8a8cb4', a: 0.6 * K.cool }, { paint: (c) => { for (let i = 0; i < 11; i++) line(c, fr([[-26 - i * 11.4, -262 - i * 10], [-30 - i * 11.6, -246 - i * 10.4], [-42 - i * 11.4, -236 - i * 10.6]]), 3.6, '#160d14', 0.75); }, a: 1 }], { local: '#9a6a40' });
            ln(fr([[-4, -210], [-50, -260], [-104, -314], [-150, -358]]), 2, '#ffdca0', 0.7, 0.3, 0);
            K.cloth([[-24, -196, 1], [-33, -238, 1], [14, -230], [60, -240, 1], [55, -198, 1], [16, -188]], M, { core: 22, lit: 10, rim: 3, more: [shadow([[-34, -214], [16, -206], [62, -214], [60, -186], [-30, -188]], 0.6, 5)] });
            K.cloth(ell(13, -239, 47, 11, -0.02, 14), mk(M, '#05060c', 0.25), { core: 8, lit: 4, rim: 2, more: [shadow(ell(13, -241, 32, 6), 0.55, 4)] });
            K.cloth([[-50, -186], [-24, -201], [16, -196], [56, -203], [82, -192], [66, -183], [16, -178], [-28, -181]], M, { core: 9, lit: 5, rim: 2.4 });
            K.cloth([[-25, -200, 1], [16, -192], [57, -201, 1], [58, -214, 1], [16, -205], [-28, -213, 1]], CL.ox, { core: 8, lit: 4, rim: 1.4 });
        }
    };

    // 6 · the merchant: a pear, no chin at all, a lip that sticks out; ginger cutlets; a bowler for a smaller man
    HEADS.merchant = (g, h, mode) => {
        const S = SKIN({ base: '#7a4c58', warm: '#e6866a', hot: '#ffbe92', local: '#e2a08e', blood: '#e8402c' }), H = HAIR({ base: '#6a4238', warm: '#d08244', hot: '#ffd08a', line: '#36201f', lite: '#e0a868', cool: '#a892ac', local: '#b06a38' }), GI = cl('#5e3426', '#9c5c32', '#d88e48', '#ffd898', { local: '#b06a38', deep: '#26121a', soft: '#6a4a60', cool: '#b49aae' }), DK = HAIR({ base: '#231c28', warm: '#7a5040', hot: '#e0aa78', line: '#0c0a12', lite: '#8a88a8', cool: '#7a8cc0', local: '#3a3036', hearth: '#2a1816', bk: 6, ba: 0.8 }), K = kit(g, h, mode, S), { ln, f, E, mul } = K;
        const nose = [[12, -160], [9, -140], [-3, -120], [-9, -102], [-4, -86], [12, -78], [36, -77], [60, -78], [76, -88], [81, -106], [70, -124], [52, -136], [36, -160]];
        K.face([[-34, -200], [0, -214], [34, -207], [54, -184], [61, -152], [69, -122], [86, -90], [100, -50], [96, -8], [62, 18], [0, 24], [-60, 16], [-92, -14], [-98, -58], [-80, -100], [-58, -132], [-46, -168]], {
            W: 80, nose, noseCut: -112, sock: [[-4, -146, 22, 20, 0.7], [46, -148, 16, 20, 0.7]], blush: [[-26, -84, 34, 26, 0.8], [84, -84, 18, 24, 0.7]], hat: [[-70, -240], [80, -240], [66, -190], [20, -190], [-20, -182], [-48, -162], [-56, -140]], lit: [[[[-66, -72], [-36, -88], [-14, -76], [-14, -50], [-40, -38], [-64, -46]], 0.5, 10]],
            dark: [[[[-14, -34], [30, -28], [70, -32], [80, -20], [40, -12], [-10, -14], [-44, -26]], 7, 0.7], [[[-90, -8], [-40, 6], [20, 10], [80, 0], [60, 34], [-50, 34]], 7, 0.6]], top: [[-60, -230], [60, -230], [50, -196], [0, -206], [-40, -180]] });
        ln([[-30, -20], [4, -10], [44, -10], [74, -22]], 2.6, S.line, 0.65); ln([[-52, 0], [-6, 10], [46, 9]], 2.2, S.line, 0.45);
        K.eye({ x: -4, y: -145, rx: 15, ry: 14, near: true, cx: 5, drop: 0.3, sq: 0.18, pr: [5.6, 7.2], bags: 3 }); K.eye({ x: 46, y: -147, rx: 10.5, ry: 13.5, cx: 2.5, drop: 0.3, sq: 0.18, pr: [4.6, 7], bags: 2 });      // clear of the bridge: a white with no pupil in it looks like a hole
        K.brow([[-34, -172, 1], [-26, -184], [-4, -186], [18, -176, 1], [18, -163, 1], [0, -170], [-20, -172]], DK, 'r', [[[-26, -174], [-14, -181], [-4, -181]], [[-4, -176], [6, -179], [15, -172]]]);
        K.brow([[29, -175, 1], [44, -186], [58, -178], [62, -164, 1], [50, -172], [30, -162, 1]], DK, 'l', [[[34, -170], [44, -179], [54, -173]]]);
        ln([[20, -178], [23, -168], [21, -158]], 2, S.line, 0.6 * clamp(K.dy / 4 + 0.4));
        // a mouth pushed out like a drawer
        K.mouth({ x: 38, y: -50, w: 25, lip: 7.5, droop: 1, line: 3.2, open: 1, fold: [[-12, -88], [-22, -70], [-16, -46]] });
        if (K.kind === 'shut') f([[17, -47, 1], [36, -44], [57, -46, 1], [56, -34], [40, -28], [22, -33]], mix(S.lip, S.blood, 0.2), [E(9, mix(S.lipLit, S.warm, 0.5), 0.9, 3), { edge: [0, 7], blur: 3, color: '#8a3c44', a: 0.6, mode: 'multiply' }, { mass: ell(44, -41, 7, 2.4), blur: 2, color: '#ffd8b4', a: 0.5 * K.w }], { local: '#c06a5c', grain: 0.1 });
        K.nose(nose, { fade: [22, -158, 28, -130], k: 24, red: 0.95, wing: [[-6, -106], [-12, -94], [-2, -82]], nostril: [[10, -80, 1], [18, -85], [30, -82], [35, -76, 1], [24, -78]] });
        if (K.lit) { for (const q of [[[44, -100], [52, -96], [58, -88]], [[52, -96], [60, -98], [66, -94]], [[40, -92], [46, -88], [48, -83]]]) ln(q, 1.1, '#a02a2c', 0.45); }
        // cutlets
        fur(f, g, [[62, -128], [80, -106], [100, -76], [111, -46], [104, -26], [90, -34], [82, -62], [70, -94]], GI, K.L, { seed: 'chopF', core: 10, lit: 6, l: 8, gap: 5, inner: 0 });
        fur(f, g, [[-46, -162], [-56, -134], [-80, -112], [-102, -80], [-111, -44], [-102, -14], [-80, -2], [-56, -8], [-36, -26], [-24, -50], [-28, -74], [-40, -94], [-43, -118], [-38, -142]], GI, K.L, { seed: 'chopN', core: 26, lit: 11, l: 15, gap: 5, inner: 34, comb: 0.5 });
        K.ear([[-42, -150], [-54, -164], [-72, -158], [-77, -136], [-68, -116], [-54, -112], [-46, -124]], { in: [[-50, -146], [-62, -150], [-68, -136], [-58, -124]], lines: [[[-48, -148], [-62, -152], [-68, -136], [-58, -124]]] });
        if (K.hat) {
            const M = CL.bowler;
            K.cloth([[-54, -198, 1], [-58, -234], [-38, -266], [2, -276], [40, -268], [58, -238], [57, -200, 1], [0, -192]], M, { core: 34, lit: 15, more: [shadow([[-60, -216], [0, -208], [62, -216], [60, -190], [-58, -190]], 0.6, 7), { mass: ell(26, -252, 12, 6, 0.5), blur: 4, color: M.hot, a: 0.6 * K.w }] });
            K.cloth([[-55, -196, 1], [0, -188], [57, -198, 1], [58, -214, 1], [0, -205], [-57, -212, 1]], mk(M, '#05060c', 0.5), { core: 12, lit: 6, rim: 2 });
            K.cloth([[-88, -214], [-80, -198], [-50, -186], [2, -180], [54, -186], [84, -202], [90, -218], [78, -210], [50, -198], [0, -192], [-52, -198], [-76, -208]], M, { core: 14, lit: 8, rim: 3 });
        } else {
            K.hair([[-46, -146, 1], [-62, -170], [-58, -204], [-30, -230], [10, -236], [44, -222], [60, -194], [60, -166, 1], [50, -186], [34, -201, 1], [8, -209], [-14, -200], [-34, -180], [-40, -160]], DK, { k: 12, dk: [[[30, -214], [-2, -220], [-34, -204], [-52, -174]], [[30, -208], [2, -213], [-26, -198], [-46, -166]], [[38, -214], [50, -200], [57, -180]]], lt: [[[26, -222], [-8, -227], [-40, -210], [-56, -180]]], more: [{ mass: ell(-16, -219, 24, 5, -0.42), blur: 4, color: '#d8c0b8', a: 0.55 }] });
            ln([[33, -201], [32, -214], [26, -228]], 2.4, S.warm, 0.7 * K.w, 0.5, 0.2);                       // the parting, made with a ruler
        }
    };

    // 7 · the nurse: a box with the corners rubbed, level eyes, a white lock, a mouth that has given many orders
    HEADS.nurse = (g, h, mode) => {
        const S = SKIN({ base: '#74505c', warm: '#e09672', hot: '#ffcc9c', local: '#e0b29c', lip: '#9a4246', lipLit: '#e0786a', lipLocal: '#b8504c' }), H = HAIR({ base: '#40333a', warm: '#a06c48', hot: '#f6c890', line: '#1a1218', lite: '#b09890', cool: '#98a2c8', local: '#6e5850', hearth: '#40281e', bk: 7 }), K = kit(g, h, mode, S), { ln, f, E, mul } = K;
        const nose = [[16, -154], [15, -134], [10, -117], [4, -104], [6, -90], [19, -84], [38, -83], [54, -83], [61, -91], [58, -104], [50, -117], [44, -134], [38, -154]];
        K.hair(ell(-84, -66, 28, 36, 0.12, 12), H, { k: 10, dk: [[[-104, -84], [-84, -92], [-64, -80]], [[-108, -64], [-86, -70], [-62, -60]], [[-102, -44], [-84, -50], [-64, -42]]], lt: [[[-106, -74], [-86, -81], [-64, -70]]] });
        K.face([[-58, -194], [-20, -212], [36, -208], [64, -186], [68, -150], [65, -118], [71, -82], [70, -42], [54, -8], [20, 5], [-14, 3], [-46, -12], [-64, -46], [-67, -108], [-68, -160]], {
            W: 74, nose, noseCut: -116, sock: [[-3, -136, 27, 21, 0.55], [47, -138, 18, 21, 0.55]], blush: [[-22, -90, 34, 22, 0.55], [66, -92, 14, 20, 0.5]], hat: [[-80, -230], [80, -230], [70, -200], [20, -204], [-30, -190], [-56, -160], [-64, -110], [-80, -110]], lit: [[[[-52, -92], [-26, -100], [-8, -86], [-14, -64], [-42, -58]], 0.7, 9]],
            dark: [[[[-64, -60], [-46, -42], [-36, -16], [-42, 0], [-66, -20]], 9, 0.7], [[[8, -26], [32, -28], [56, -26], [48, -19], [18, -18]], 4, 0.45]], top: [[-80, -230], [80, -230], [66, -190], [0, -204], [-56, -160]] });
        K.eye({ x: -3, y: -135, rx: 19, ry: 15.5, a: -0.03, near: true, cx: 4, drop: 0.12, sq: 0.06, pr: [6.6, 8.6], bags: 2 }); K.eye({ x: 47, y: -138, rx: 13, ry: 15, a: 0.03, cx: 1, drop: 0.12, sq: 0.06, pr: [5.2, 8.2], bags: 1 });
        for (const [q, z] of [[[[-20, -146], [-27, -149], [-31, -155]], 2.2], [[[-23, -141], [-30, -143], [-35, -147]], 2]]) ln(q, z, '#1c1016', 0.9 * (1 - K.blink), 0.2, 0);                                // lashes
        K.brow([[-34, -164, 1], [-24, -175], [-6, -179], [16, -172, 1], [16, -166, 1], [-6, -172], [-22, -168]], H, 'r'); K.brow([[37, -173, 1], [52, -179], [65, -170], [70, -157, 1], [61, -166], [38, -167, 1]], H, 'l');
        ln([[-32, -128], [-44, -130], [-52, -136]], 1.6, S.line, 0.4); ln([[-32, -123], [-44, -121], [-53, -123]], 1.6, S.line, 0.35);
        K.mouth({ x: 33, y: -42, w: 24, lip: 8, droop: 0.05, line: 2.8, open: 0.95, fold: [[-2, -88], [-12, -72], [-8, -52]] });
        ln([[20, -11], [34, -14], [47, -11]], 1.8, S.line, 0.35);
        K.nose(nose, { fade: [23, -152, 28, -126], k: 16, red: 0.5, wing: [[5, -106], [0, -96], [7, -87]], nostril: [[17, -86, 1], [23, -90], [32, -87], [37, -82, 1], [28, -84]] });
        if (K.lit) dot(g, -38, -56, 2.8, 2.6, 0, '#6a343a');                                                // a mole
        K.ear([[-50, -108], [-62, -112], [-68, -98], [-64, -82], [-54, -78], [-48, -90]], {}); K.metal(ell(-57, -74, 4.6, 5), {});
        // hair swept back from the brow, over the ear and into the knot
        K.hair([[14, -214], [-24, -206], [-48, -180], [-56, -146], [-54, -112], [-62, -92], [-80, -78], [-94, -88], [-97, -130], [-90, -180], [-72, -222], [-34, -246], [16, -251], [60, -238], [82, -206], [79, -166], [66, -178], [46, -194], [22, -202]], H, { k: 14, dk: [[[6, -220], [-32, -208], [-60, -172], [-72, -106]], [[20, -228], [-28, -224], [-66, -188], [-82, -110]], [[34, -238], [-20, -238], [-72, -204], [-91, -130]], [[30, -214], [54, -204], [72, -184]], [[40, -230], [62, -216], [77, -190]]], lt: [[[14, -224], [-30, -216], [-62, -180], [-77, -108]], [[24, -240], [-24, -232], [-68, -198], [-88, -120]]] });
        K.hair([[2, -224], [-36, -209], [-63, -172], [-75, -108, 1], [-70, -112], [-58, -160], [-34, -196], [-2, -214]], HAIR({ base: '#77708a', warm: '#d8bca4' }), { k: 7, dk: [[[-10, -214], [-44, -188], [-66, -142]]] });          // the white lock
        if (K.hat) { // a starched cap, folded once, held by a pin; an ox-blood band
            const M = CL.linen;
            K.cloth([[-66, -212, 1], [-84, -258], [-62, -286, 1], [-10, -282], [40, -292, 1], [62, -254], [54, -222, 1], [6, -230]], mk(M, '#1a2238', 0.25), { core: 26, lit: 12 });
            K.cloth([[-70, -206, 1], [-92, -240], [-82, -262, 1], [-36, -252], [12, -256], [58, -270, 1], [72, -240], [62, -214, 1], [8, -224]], M, { core: 30, lit: 14, more: [shadow([[-60, -258], [-50, -236], [-62, -208], [-72, -230]], 0.45, 6)] });
            K.cloth([[-84, -228, 1], [-40, -233], [10, -239], [68, -248, 1], [69, -238, 1], [10, -228], [-40, -222], [-78, -218, 1]], CL.ox, { core: 10, lit: 5, rim: 1.6 });
            line(g, [[30, -214], [44, -232], [58, -252]], 2.4, K.lit ? '#d8c8a0' : '#1b1b16', 1, 0.5, 0.4); K.metal(ell(59, -254, 5.5, 5.5), { base: '#c0b8b0', hot: '#fffaf0', local: '#efe8da' });
        }
    };

    // 8 · the child: two eyes and a nose between a hood and a scarf
    HEADS.child = (g, h, mode) => {
        const S = SKIN({ base: '#7c5764', warm: '#e59a78', hot: '#ffd0a0', local: '#e8baa6', blood: '#ea5038' }), H = HAIR({ base: '#3e2c30', warm: '#a0623c', hot: '#f0b878', line: '#1c1218', lite: '#b0785a', cool: '#8a86b0', local: '#5e4038', hearth: '#40241a', bk: 7 }), K = kit(g, h, mode, S), { ln, f, E, mul } = K, M = CL.moss, t = K.t;
        const nose = [[26, -112], [25, -96], [18, -86], [14, -76], [20, -67], [34, -65], [49, -69], [60, -79], [59, -89], [48, -93], [42, -100], [40, -112]];
        const w = Math.sin(t * 5.2) * 3;
        if (K.hat) K.cloth([[-70, -6], [-104, -60], [-118, -130], [-120, -200], [-118, -258 + w], [-92, -284 + w], [-44, -276], [10, -256], [56, -230], [86, -182], [95, -120], [80, -60], [50, -10], [0, 16]], M, { core: 46, lit: 18, more: [shadow([[-108, -262], [-80, -236], [-40, -238], [10, -240], [-30, -222], [-74, -204]], 0.55, 8), shadow([[-116, -220], [-92, -190], [-90, -130], [-106, -150]], 0.45, 8), shadow([[-70, -190], [-40, -220], [30, -226], [70, -190], [78, -110], [60, -40], [-50, -30], [-70, -90]], 0.85, 9)] });
        K.face([[-62, -170], [-34, -200], [12, -208], [56, -194], [78, -158], [83, -112], [76, -66], [54, -24], [20, -2], [-14, -4], [-46, -28], [-64, -70], [-70, -122]], {
            W: 74, nose, noseCut: -92, sock: [[0, -106, 30, 30, 0.4], [58, -108, 22, 28, 0.4]], blush: [[-20, -72, 34, 22, 0.6], [72, -76, 16, 20, 0.55]], hat: [[-80, -230], [90, -230], [80, -176], [40, -184], [-10, -182], [-50, -150], [-66, -100], [-80, -100]], lit: [[[[-44, -72], [-22, -82], [-4, -68], [-12, -48], [-36, -46]], 0.5, 9]], dark: [[[[-60, -60], [-40, -36], [-20, -12], [-44, -14], [-66, -46]], 8, 0.5]], top: [[-80, -230], [90, -230], [76, -170], [10, -186], [-54, -146]] });
        K.eye({ x: 0, y: -105, rx: 22, ry: 23, near: true, cx: 4, drop: 0.05, sq: 0.04, pr: [8.4, 11], bags: 2 }); K.eye({ x: 57, y: -107, rx: 16, ry: 22.5, cx: 0, drop: 0.05, sq: 0.04, pr: [6.6, 10.6], bags: 1 });
        K.brow([[-30, -146, 1], [-16, -156], [4, -160], [20, -155, 1], [19, -149, 1], [2, -152], [-14, -148]], H, 'r'); K.brow([[44, -157, 1], [58, -161], [72, -153], [77, -142, 1], [68, -149], [45, -151, 1]], H, 'l');
        K.mouth({ x: 36, y: -36, w: 18, lip: 5.4, droop: 0.15, line: 2.6, open: 0.9 });
        K.nose(nose, { fade: [32, -110, 35, -90], k: 15, red: 1, wing: [[17, -82], [13, -75], [20, -68.5]], nostril: [[23, -68, 1], [28, -71], [35, -69], [37, -65.5, 1], [30, -66.5]] });
        if (K.hat) {
            K.hair([[-56, -170, 1], [-40, -206], [6, -220], [56, -206], [78, -176, 1], [66, -166], [58, -148, 1], [48, -168], [34, -150, 1], [22, -172], [4, -152, 1], [-6, -174], [-26, -150, 1], [-32, -172], [-48, -142, 1]], H, { k: 16, dk: [[[-34, -196], [-30, -176], [-28, -160]], [[0, -204], [4, -182], [4, -162]], [[32, -204], [36, -180], [35, -160]]], lt: [[[-16, -202], [-10, -186], [-14, -168]], [[44, -200], [52, -182], [57, -160]]], dark: [[-60, -230], [80, -230], [76, -184], [20, -194], [-44, -178]] });
            // the hood's edge, turned back
            K.cloth([[-52, -14], [-84, -62], [-90, -130], [-74, -186], [-34, -222], [16, -232], [62, -214], [88, -168], [92, -110], [80, -52], [68, -56], [78, -112], [74, -160], [52, -196], [14, -211], [-28, -203], [-60, -174], [-73, -126], [-68, -68], [-40, -24]], mk(M, '#ffffff', 0.05), { core: 13, lit: 7, rim: 3 });
            for (const q of [[[-66, -196], [-58, -180]], [[-86, -150], [-73, -146]], [[-88, -104], [-73, -104]], [[-78, -60], [-64, -62]], [[-28, -224], [-24, -206]], [[22, -230], [20, -213]], [[62, -212], [54, -198]], [[86, -168], [76, -163]], [[90, -118], [80, -116]]]) ln([q[0], lp(q[0], q[1], 0.5), q[1]], 2.4, '#120c08', 0.5, 0.5, 0.2);        // the stitches of the hem
        } else {
            K.ear([[-60, -108], [-74, -122], [-90, -112], [-92, -90], [-82, -72], [-66, -72], [-60, -86]], { in: [[-68, -106], [-80, -110], [-84, -94], [-74, -82]], lines: [[[-66, -108], [-80, -112], [-84, -94], [-74, -82]]] });
            K.hair([[-62, -96, 1], [-86, -122], [-92, -168], [-74, -210], [-84, -232, 1], [-46, -230], [-36, -252, 1], [-4, -238], [22, -254, 1], [44, -232], [80, -204], [90, -160], [84, -126, 1], [74, -156], [62, -174], [48, -150, 1], [36, -176], [18, -154, 1], [2, -178], [-20, -148, 1], [-30, -174], [-46, -140, 1], [-52, -156], [-58, -126]], H, { k: 24, dk: [[[-30, -226], [-34, -196], [-28, -166]], [[4, -230], [10, -200], [16, -170]], [[36, -224], [44, -196], [47, -166]], [[-62, -206], [-74, -168], [-68, -124]], [[70, -200], [80, -168], [82, -140]]], lt: [[[-50, -218], [-62, -186], [-60, -150]], [[-10, -230], [-8, -200], [-16, -168]], [[52, -220], [64, -194], [74, -170]]] });
        }
    };
    const L0 = (K) => K.L.c;

    // ============================================================================================
    // THE CLOTHES
    // ============================================================================================
    const mk = (M, col, k) => ({ ...M, base: mix(M.base, col, k), local: mix(M.local, col, k * 0.7) });
    const NIGHT = {
        plum: cl('#3a1830', '#7c4250', '#c07c64', '#ffcf98', { local: '#6a3a5a', soft: '#50386c', cool: '#9c86c8' }),
        green: cl('#12332c', '#3e5a40', '#93935c', '#f2dc94', { local: '#2f6350', soft: '#1d5c70', cool: '#58b0b4' }),
        fur: cl('#2e2424', '#6a4c3c', '#b08058', '#ffd8a0', { local: '#5a463e', deep: '#120e14', soft: '#4a4a66', cool: '#8a9cc8' }),
        pea: cl('#1b2733', '#4a4c50', '#988068', '#f0c890', { local: '#3c4c58', soft: '#2c587a', cool: '#6aa4c4' }),
        brick: cl('#4a231c', '#84482e', '#c4804c', '#ffcf90', { local: '#8a4a36', soft: '#643848', cool: '#ac8ca6' }),
        ochre: cl('#5a3d18', '#93662a', '#d29a4a', '#ffe09a', { local: '#a87c3c', soft: '#66583c', cool: '#b4ac98' }),
        slate: cl('#2c3644', '#5c5a5c', '#a88c72', '#f6d29c', { local: '#5a6674', soft: '#3a6288', cool: '#80b4d8' }),
        moss: cl('#33221c', '#6a4430', '#b07c50', '#ffd49a', { local: '#6e5040', soft: '#4a4258', cool: '#9494b4' }),
        ox: cl('#4a1218', '#86281e', '#c45434', '#ffa068', { local: '#7e2a2a', soft: '#5a2850', cool: '#9070b0' }),
        linen: cl('#8492ae', '#c0a48c', '#f2d8ac', '#fff6dc', { local: '#e8e6e0', deep: '#3a4a6c', soft: '#6a9acc', cool: '#c8e4f8' }),
        felt: cl('#241d22', '#5a4238', '#9c7454', '#efc48e', { local: '#4a3c3a', soft: '#3a4668', cool: '#7a92c0' }),
        thimble: cl('#2c3a4e', '#5c6060', '#a89474', '#f4d8a0', { local: '#56687e' }),
        bowler: cl('#1c1620', '#54403a', '#94694c', '#ffd09a', { local: '#38303a', soft: '#34406a', cool: '#7c94cc' }),
        dark: cl('#14141f', '#40363c', '#806252', '#e0b080', { local: '#2c2a34', soft: '#263a5a', cool: '#6484b4' }),
        mustard: cl('#8a5c14', '#b87c22', '#eab04a', '#fff0b4', { local: '#d09a3a', deep: '#33240f', soft: '#6a6a58', cool: '#c8c490' }),
        jersey: cl('#7c8698', '#b09a88', '#e8cca0', '#fff2d4', { local: '#dcd8cc', deep: '#36405a', soft: '#5f88b0', cool: '#b8d8ee' }),
        canvas: cl('#6d6654', '#9c8662', '#dcbc84', '#fff0c4', { local: '#c4b896', deep: '#2e2c34', soft: '#5a7088', cool: '#b0c8d4' }),
        leather: cl('#4a2a18', '#80482a', '#c47c40', '#ffd490', { local: '#8a5432', deep: '#1c0f10', soft: '#4a4258', cool: '#8c98b4' }),
        grey: cl('#565a66', '#867874', '#c8ac90', '#ffe8c0', { local: '#a4a0a2', deep: '#262838', soft: '#50708e', cool: '#a8c8de' }),
        dress: cl('#3e4450', '#6e6664', '#b89c80', '#ffe0ac', { local: '#7c828c', soft: '#456c92', cool: '#90bcd8' }),
        sage: cl('#4c5c50', '#84805c', '#c8b67c', '#ffedb4', { local: '#8c9c84', deep: '#1c2824', soft: '#46706c', cool: '#9cc8b8' }),
    };
    // the same clothes in a room lit by fire: nothing blue is left in their shade (chosen when L.cool is low)
    const HEARTH = Object.fromEntries(Object.entries(NIGHT).map(([k, M]) => [k, { ...M, base: k === 'linen' ? '#96745a' : mix(M.base, '#4c230f', 0.42), deep: mix(M.deep, '#170804', 0.7), mid: mix(M.mid, '#8a4a22', 0.3), soft: mix(M.base, '#5a2a14', 0.5) }]));
    const DUSK = Object.fromEntries(Object.entries(NIGHT).map(([k, M]) => [k, Object.fromEntries(Object.entries(M).map(([c, v]) => [c, typeof v === 'string' && v[0] === '#' && typeof HEARTH[k][c] === 'string' ? mix(v, HEARTH[k][c], 0.6) : v]))]));
    let CL = NIGHT, MODE = 'lit';          // the palette and the mode of the pose being painted
    const SHOE = (o = {}) => { const M = { ...F.MAT.BOOTL, ...o }, k = CL === HEARTH ? 1 : CL === DUSK ? 0.6 : 0; return k ? { ...M, base: mix(M.base, mix(M.base, '#4c230f', 0.42), k), deep: mix(M.deep, '#170804', 0.7 * k), mid: mix(M.mid, '#7a4422', 0.45 * k), soft: mix(M.soft, '#4a2414', 0.85 * k) } : M; };

    // ============================================================================================
    // THE THINGS THEY CARRY
    // ============================================================================================
    // the violin case, upright on its broad end: (0, 0) the middle of its waist, 520 long
    function violinCase(f, g, L) {
        const M = cl('#241a22', '#5c3c34', '#a46c4a', '#ffd49a', { local: '#4a3436', soft: '#363e62', cool: '#7c90c4' }), NW = 0.84, side = [[-34, -262], [0, -274], [36, -262], [46, -214], [58, -150], [92, -108], [100, -56], [84, -4], [98, 48], [128, 110], [134, 172], [100, 226], [0, 246], [-100, 226], [-134, 172], [-128, 110], [-98, 48], [-84, -4], [-100, -56], [-92, -108], [-58, -150], [-46, -214]].map(([x, y]) => [x * NW, y]);
        f(shift(side, -13, 5), mix(M.base, '#05060c', 0.5), cloth(L, M, { core: 12, lit: 4, rim: 2.4 }), { local: mix(M.local, '#000000', 0.3) });
        f(side, M.base, cloth(L, M, { core: 40, lit: 15, rim: 3.4, more: [shadow([[-90, -20], [-30, -40], [40, -30], [60, 60], [10, 130], [-90, 110], [-130, 60]], 0.45, 18), { mass: [[30, 60], [90, 90], [100, 160], [70, 190], [60, 130]], blur: 14, color: M.warm, a: 0.3 * L.w }] }), { local: M.local });
        if (f.lit) {
            const inn = side.map(([x, y]) => [x * 0.86, (y + 10) * 0.93 - 8]); g.save(); g.globalAlpha = 0.5; g.strokeStyle = '#0c0a12'; g.lineWidth = 2.6; g.stroke(shape(inn)); g.restore();
            line(g, shift(inn.slice(3, 10), 2, 1.5), 1.6, '#d8a878', 0.5 * clamp(L.w), 0.5, 0.1);
            for (const q of [[[-70, 150], [-40, 172], [-12, 178]], [[20, 196], [48, 190], [60, 180]], [[-30, -180], [-16, -160], [-14, -142]]]) line(g, q, 1.8, '#a88878', 0.4, 0.4, 0);      // scuffs
        }
        const br = { base: '#c98a2c' };
        for (const [x, y, r] of [[80, -60, 0.1], [106, 150, 0]]) f(place([[-14, -13, 1], [9, -13, 1], [12, 0], [9, 13, 1], [-14, 13, 1]], [x, y], r), br.base, [{ mass: [[x - 4, y - 16], [x + 16, y - 16], [x + 16, y + 3], [x + 2, y]], blur: 3, color: '#ffe7a8', a: Math.min(1, 0.25 + L.w) }, { edge: [-3, 3], blur: 1.6, color: '#4a2c1c', a: 0.9 }], { local: '#d9a640' });
        f([[-37, 238, 1], [-84, 225], [-113, 172, 1], [-96, 172], [-74, 207], [-34, 220, 1]], CL.leather.base, cloth(L, CL.leather, { core: 10, lit: 5, rim: 2 }), { local: CL.leather.local });
        f([[37, 238, 1], [84, 225], [113, 172, 1], [96, 172], [74, 207], [34, 220, 1]], CL.leather.base, cloth(L, CL.leather, { core: 10, lit: 5, rim: 2 }), { local: CL.leather.local });
    }
    // the suitcase, hanging from its handle at (0, 0); string both ways, knotted by somebody in a hurry
    function suitcase(f, g, L) {
        const M = CL.leather, B = [[-196, 40, 1], [-60, 34], [80, 36], [198, 44, 1], [203, 150], [196, 264, 1], [60, 272], [-80, 270], [-200, 262, 1], [-204, 150]];
        f(shift(B, 16, -7), mk(M, '#05060c', 0.55).base, cloth(L, M, { core: 12, lit: 6, rim: 2.6 }), { local: mix(M.local, '#000000', 0.35) });
        f([[-50, 40, 1], [-46, 8], [-24, -8], [24, -8], [46, 8], [50, 40, 1], [36, 40, 1], [32, 16], [18, 6], [-18, 6], [-32, 16], [-36, 40, 1]], '#1f1418', cloth(L, M, { core: 8, lit: 5, rim: 2 }), { local: '#3a2a26' });
        f(B, M.base, cloth(L, M, { core: 44, lit: 17, rim: 3.4, more: [shadow([[-210, 200], [0, 220], [210, 200], [210, 280], [-210, 280]], 0.55, 16), shadow([[-60, 30], [60, 30], [50, 70], [-50, 66]], 0.45, 8), { mass: ell(-110, 130, 50, 30, 0.3), blur: 16, color: M.deep, a: 0.35 }] }), { local: M.local });
        for (const [x, y, r] of [[-180, 58, 0], [182, 62, 1.57], [180, 248, 3.14], [-182, 246, 4.71]]) f(place([[-20, -20, 1], [34, -20, 1], [10, 8], [-20, 34, 1]], [x, y], r), mix(M.base, '#0c0810', 0.45), cloth(L, M, { core: 9, lit: 5, rim: 2 }), { local: mix(M.local, '#000000', 0.4) });
        if (f.lit) { // labels of hotels that have closed
            const tag = (x, y, w, h, a, c, paint) => { g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = 0.9; const o = shape([[-w, -h, 1], [w, -h * 0.95, 1], [w * 0.96, h, 1], [-w * 0.98, h * 0.94, 1]]); g.fillStyle = c; g.fill(o); g.clip(o); paint(w, h); g.restore(); }, tone = (a, b) => mix(a, b, 0.35 * clamp(L.w)), fill = (c, p) => { g.fillStyle = c; g.fill(shape(p)); };
            tag(-116, 116, 40, 26, -0.16, tone('#5e7a78', '#e8c890'), (w, h) => { fill('#2c4650', [[-w, h, 1], [-w, 4, 1], [-14, -16, 1], [2, -2, 1], [14, -10, 1], [w, 12, 1], [w, h, 1]]); fill('#c8d0c0', [[-24, -9, 1], [-14, -16, 1], [-5, -8, 1], [-13, -5, 1]]); });          // a mountain
            tag(112, 206, 34, 24, 0.22, tone('#a08a62', '#ffe0a0'), (w, h) => { for (let i = -3; i < 4; i++) fill('#7a3024', [[i * 22, -h, 1], [i * 22 + 8, -h, 1], [i * 22 + 26, h, 1], [i * 22 + 18, h, 1]]); fill(tone('#b8a47c', '#ffe8b8'), ell(0, 0, 20, 13)); line(g, [[-12, 1], [-4, -5], [4, 3], [12, -3]], 2.4, '#3a2420', 0.8); });
        }
        const S = '#c8b088', st = (pts) => { line(g, shift(pts, 2, 4), 8, '#120a0c', f.lit ? 0.6 : 0, 0.5, 0.8); line(g, pts, 7, f.lit ? mix('#8a8078', S, 0.4 + 0.5 * clamp(L.w)) : '#d8c49c', 1, 0.5, 0.85); if (f.lit) line(g, shift(pts, 1, -1.4), 2, '#fff0cc', 0.55 * clamp(L.w), 0.5, 0.8); };
        st([[-207, 158], [-60, 152], [60, 150], [207, 160]]); st([[22, 36], [18, 120], [24, 200], [20, 273]]); st([[-92, 36], [-96, 150], [-90, 272]]);
        st([[22, 150], [44, 128], [66, 134], [56, 156], [24, 152]]); st([[22, 150], [-2, 124], [-24, 134], [-12, 156], [22, 152]]); st([[22, 152], [36, 184], [30, 214]]); st([[20, 152], [4, 180], [2, 206]]);
    }
    // the kitbag, from its neck at (0, 0) down his back, along the angle a
    function kitbag(f, g, L, a, t = 0) {
        const M = CL.canvas, q = (p) => place(p, [0, 0], a), B = [[-18, -26, 1], [-8, -58], [40, -92], [150, -112], [300, -118], [420, -108], [462, -60], [468, 6], [452, 72], [400, 104], [270, 112], [140, 104], [38, 86], [-6, 54], [-16, 26, 1]];
        f(q(B), M.base, cloth(L, M, { core: 62, lit: 24, rim: 4, more: [shadow(q([[30, 20], [160, 40], [320, 44], [460, 30], [450, 120], [40, 110]]), 0.7, 22), shadow(q([[-10, -40], [50, -46], [120, -60], [60, -30], [-10, -20]]), 0.65, 6), shadow(q([[-10, -6], [70, -4], [150, 6], [60, 12], [-10, 8]]), 0.65, 6), shadow(q([[-10, 24], [50, 34], [110, 58], [44, 54], [-10, 40]]), 0.6, 6), shadow(q([[210, -118], [236, -60], [230, 0], [218, -60]]), 0.4, 8)] }), { local: M.local });
        f(q([[438, -98], [466, -58], [472, 6], [456, 70], [434, 96], [446, 40], [450, -10], [446, -56]]), mix(M.base, M.deep, 0.4), cloth(L, M, { core: 8, lit: 4, rim: 2 }), { local: mix(M.local, '#000000', 0.15) });
        if (f.lit) { line(g, q([[60, -20], [180, -30], [330, -26], [440, -30]]), 2.4, '#2e2c34', 0.6, 0.5, 0.2); g.save(); g.globalAlpha = 0.55; const c = q([[300, 34]])[0]; g.translate(...c); g.rotate(a + 0.06); g.fillStyle = '#7a2a28'; g.fill(shape([[-34, -26, 1], [32, -28, 1], [34, 24, 1], [-32, 26, 1]])); g.restore(); const c2 = q([[300, 34]])[0]; g.save(); g.translate(...c2); g.rotate(a + 0.06); line(g, [[-26, -18], [26, -18]], 1.8, '#d8b088', 0.5, 0.5, 0.6); line(g, [[-26, 17], [27, 16]], 1.8, '#d8b088', 0.5, 0.5, 0.6); g.restore(); }      // a patch
        // rope round its neck, and the end of it
        const w = Math.sin(t * 5.2) * 5; for (const k of [0, 9, 18]) line(g, q([[4 + k, -46 - k * 0.7], [10 + k, 0], [2 + k, 44 + k * 0.6]]), 7.5, f.lit ? mix('#8a7a60', '#f0d090', 0.6 * clamp(L.w)) : '#d8c49c', 1, 0.5, 0.7);
        line(g, add2([[0, 20], [-12, 54], [-6 + w * 0.4, 96], [-16 + w, 130]], q([[4, 30]])[0]), 7, f.lit ? mix('#8a7a60', '#f0d090', 0.45 * clamp(L.w)) : '#d8c49c', 1, 0.4, 0.5);
        f(q([[-14, -24, 1], [-30, -44], [-56, -52, 1], [-50, -22], [-66, -2, 1], [-46, 18], [-54, 44, 1], [-28, 38], [-12, 24, 1]]), M.base, cloth(L, M, { core: 14, lit: 7, rim: 2.6 }), { local: M.local });
    }
    const add2 = (pts, o) => pts.map(([x, y]) => [x + o[0], y + o[1]]);
    // a small wooden horse, carved with a knife: (0, 0) the middle of its belly, facing right
    function horse(f, g, L) {
        const W = cl('#8a7258', '#b8925e', '#f0cf94', '#fff6d8', { local: '#dcc49a', deep: '#33241e', soft: '#6a7488', cool: '#c0ccd4' }), leg = (x, y, a, d) => f(place([[-15, -10], [13, -10], [11, 40], [13, 78, 1], [-11, 80, 1], [-10, 40]], [x, y], a), d ? mix(W.base, W.deep, 0.5) : W.base, cloth(d ? { ...L, w: L.w * 0.3 } : L, W, { core: 10, lit: 5, rim: 2.4 }), { local: d ? mix(W.local, '#000000', 0.3) : W.local });
        leg(56, 30, -0.16, 1); leg(-44, 30, 0.2, 1);
        f([[-88, -26], [-112, -30], [-126, 0], [-118, 40, 1], [-106, 16], [-92, 0]], '#2a1a18', cloth(L, W, { core: 6, lit: 4, rim: 1.6 }), { local: '#4a3028' });
        f([[-90, -30], [-50, -40], [0, -30], [36, -46], [58, -92], [74, -128], [84, -150, 1], [94, -128], [122, -112], [148, -84], [146, -66], [126, -62], [102, -72], [92, -40], [84, 4], [62, 38], [10, 34], [-46, 42], [-84, 30], [-98, 0]], W.base, cloth(L, W, { core: 30, lit: 13, rim: 3, more: [shadow([[-80, 16], [0, 14], [60, 20], [90, 0], [70, 50], [-90, 50]], 0.6, 9), shadow([[100, -76], [84, -50], [64, -60], [92, -90]], 0.45, 6)] }), { local: W.local });
        leg(44, 30, 0.1, 0); leg(-62, 28, -0.12, 0);
        f([[-34, -42, 1], [-6, -36], [26, -44, 1], [34, -6], [22, 12, 1], [-6, 8], [-30, 14, 1], [-40, -10]], CL.ox.base, cloth(L, CL.ox, { core: 14, lit: 7, rim: 2.4 }), { local: CL.ox.local });
        f([[78, -146, 1], [62, -124], [44, -84], [24, -50], [14, -52, 1], [26, -88], [44, -128], [64, -152]], '#2a1a18', cloth(L, W, { core: 6, lit: 4, rim: 1.6 }), { local: '#4a3028' });
        if (f.mode !== 'line') { dot(g, 106, -104, 4.4, 4.8, 0, '#160c10'); if (f.lit) { dot(g, 107.4, -106, 1.3, 1.2, 0, '#fff0d0'); dot(g, 138, -78, 2.2, 2, 0, '#2a1412'); for (const q of [[[-70, -14], [-50, -18], [-30, -14]], [[-64, 4], [-54, 0], [-40, 4]], [[56, -60], [66, -48], [70, -30]], [[118, -80], [128, -74], [140, -74]]]) line(g, q, 1.8, '#3a2018', 0.6, 0.4, 0); } }
        line(g, [[118, -108], [112, -84], [104, -72]], 5, f.lit ? '#7a2420' : '#7e2a2a', 1, 0.5, 0.5); line(g, [[112, -88], [80, -60], [30, -42]], 4, f.lit ? '#7a2420' : '#7e2a2a', 1, 0.5, 0.5);
    }

    // ============================================================================================
    // THE PEOPLE
    // ============================================================================================
    const Q = {};

    // 1 · conductor: a chess pawn in a plum frock coat
    Q.conductor = make(() => ({
        s: 0.82, bow: true, seed: 1.1, coat: CL.plum, headAt: [22, -946], headS: 1.04, waistW: [-168, 172], shN: [-84, -862], shF: [98, -862],
        torso: [[-44, -962], [-88, -912], [-128, -840], [-166, -750], [-180, -670], [-168, -606, 1], [0, -586], [172, -606, 1], [190, -680], [180, -764], [138, -850], [90, -916], [58, -962], [6, -970]],
        torsoL: [shadow([[-200, -860], [-90, -890], [-30, -800], [-40, -700], [-90, -590], [-220, -590]], 0.65, 22), shadow([[-180, -636], [0, -618], [180, -636], [180, -580], [-180, -580]], 0.6, 10), shadow([[-110, -960], [120, -960], [110, -900], [10, -884], [-90, -896]], 0.65, 10)],
        skirt: { len: 440, n: 5, lining: null }, arm: { w: [50, 42, 37], l: [232, 222], cuff: cl('#8a5a1a', '#b87a28', '#e0a040', '#ffe09a', { local: '#c08a34' }), mitt: glove('#5a5a66', { local: '#c8c4bc', warm: '#e0c4a0', hot: '#fff4dc', mid: '#a08c80' }) },
        leg: { w: [40, 33, 25], M: SHOE({ base: '#1c0f1c' }), boot: SHOE({ base: '#12101a', local: '#24202c' }) },
        over(f, g, q, L, p) {
            const D = L.d;
            seam(f, g, q([[46, -930], [68, -800], [62, -596]]), L, '#160812', '#c08070');
            for (const x of [22, 100]) for (let i = 0; i < 4; i++) { const b = q.pt([x + (x > 50 ? 22 : -6) * Math.sin(0.4 + i / 3 * 1.5), -866 + i * 72]); if (!crumb(q, p, this, b)) button(f, b, L, 10); }
            // the ticket pouch, on a strap across his belly
            const st = q([[-104, -906], [-44, -820], [40, -716], [138, -626]]); line(g, st, 15, f.lit ? '#1c0f12' : '#3a2a26', 1, 0.5, 0.9); if (f.lit) line(g, shift(st, 3, -5), 2, '#c08a5a', 0.6 * clamp(L.w), 0.5, 0.6);
            if (p.whistle !== false && !crumb(q, p, this, q.pt([108, -802]), 18)) { const a = q.pt([60, -900]), b = q.pt([104, -806]); if (f.mode !== 'line') { g.save(); g.strokeStyle = f.lit ? mix('#7a5a2c', '#ffdc90', 0.6 * clamp(L.w)) : '#d9a640'; g.lineWidth = 3; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(a[0] + 6, b[1] + 30, ...b); g.stroke(); g.restore(); } f(place([[-9, -14, 1], [9, -14, 1], [9, 8], [22, 10], [22, 24], [4, 28], [-10, 18]], b, 0.2), '#c98a2c', [{ mass: [[b[0], b[1] - 20], [b[0] + 24, b[1] - 20], [b[0] + 26, b[1] + 16], [b[0] + 6, b[1] + 10]], blur: 3, color: '#ffe7a8', a: Math.min(1, 0.25 + L.w) }], { local: '#d9a640' }); }
            // the collar: the disc under a pawn's head
            f(q([[-74, -930], [-84, -960], [-60, -986], [10, -996], [82, -984], [106, -954], [92, -926], [20, -912]]), CL.plum.base, cloth(L, CL.plum, { core: 26, lit: 12, more: [shadow(q([[-90, -990], [100, -990], [90, -960], [10, -950], [-70, -958]]), 0.7, 8)] }), { local: mix(CL.plum.local, '#ffffff', 0.08) });
            const tr = q([[-82, -944], [-20, -926], [40, -924], [102, -944]]); line(g, tr, 6, f.lit ? mix('#8a5a1a', '#ffcf70', 0.6 * clamp(L.w)) : '#c08a34', 1, 0.6, 0.8);
        },
        head: HEADS.conductor,
        near(f, g, q, L) { // a shoulder strap with its braid
            const e = q([[-52, -944], [-96, -922], [-136, -880], [-150, -842], [-128, -830], [-92, -850], [-54, -882], [-36, -918]]); f(e, mk(CL.plum, '#ffffff', 0.05).base, cloth(L, CL.plum, { core: 20, lit: 9 }), { local: mix(CL.plum.local, '#ffffff', 0.08) });
            line(g, q([[-34, -920], [-54, -884], [-92, -852], [-130, -832], [-149, -843]]), 7, f.lit ? mix('#8a5a1a', '#ffcf70', 0.55 * clamp(L.w)) : '#c08a34', 1, 0.5, 0.8); button(f, q.pt([-72, -908]), L, 8);
        },
    }), (p0, D) => { const p = poise(p0, 44); return { ...p, skirt: flare(p, 0.62, 1.25, D), near: relax(p.near, -88, 50), far: relax(p.far, 60, 60) }; });

    // 2 · violinist: a nail in bottle green
    const nail = () => ({
        s: 1.1, seed: 2.3, coat: CL.green, headAt: [40, -1046], headS: 0.86, waistW: [-58, 60], shN: [-52, -896], shF: [48, -898],
        torso: [[-26, -968], [-66, -934], [-86, -880], [-80, -790], [-62, -700], [-60, -616, 1], [60, -616, 1], [62, -700], [72, -800], [72, -884], [58, -936], [36, -968]],
        skirt: { len: 566, n: 4, lining: null }, arm: { w: [36, 29, 26], l: [272, 262], cuff: CL.fur, mitt: glove('#4c1f2a', { local: '#863e46', mid: '#803a34', warm: '#bc6a4c', hot: '#f6b484' }) }, leg: { w: [22, 18, 15], pts: [[-30, -84, 1], [24, -86, 1], [27, -44], [48, -18], [82, 4], [85, 22, 1], [8, 22, 1], [0, 9], [-12, 22, 1], [-35, 22, 1], [-37, -20], [-33, -50]], boot: SHOE({ base: '#1e1418', local: '#3a2a2e', mid: '#4a3834' }) },
        over(f, g, q, L, p) {
            // the neck, long as a swan's, out of a collar that does not reach it
            const S = SKIN({ base: '#4a2c38', warm: '#a8603f', hot: '#e8a46c' });
            f(q([[-22, -926, 1], [-6, -984], [4, -1040], [2, -1082, 1], [54, -1078, 1], [46, -1034], [48, -984], [62, -926, 1]]), S.base, [L.w > 0 && { edge: [L.d[0] * 26, L.d[1] * 26], blur: 8, color: S.warm, a: clamp(L.w) }, L.w > 0 && { edge: [L.d[0] * 9, L.d[1] * 9], blur: 4, color: S.hot, a: 0.7 * clamp(L.w) }, shadow(q([[-10, -1100], [70, -1100], [60, -1030], [30, -1010], [0, -1030]]), 0.75, 9, '#2a1420'), { edge: [L.c[0] * 3, L.c[1] * 3], blur: 1, color: '#a9a4dc', a: 0.6 * L.cool }], { local: '#9a6a56' });
            if (f.lit) line(g, q([[24, -1030], [34, -990], [30, -950]]), 2.6, '#2a1420', 0.5, 0.5, 0);
            seam(f, g, q([[34, -936], [44, -800], [32, -620]]), L, '#06140f', '#8a9a68');
            for (let i = 0; i < 7; i++) button(f, q.pt([46 + 6 * Math.sin(i / 2), -906 + i * 44]), L, 5.6, { base: '#1a2a24', hot: '#d8d8a0', deep: '#05100c', local: '#3a5a4c' });
            f(q([[-56, -650, 1], [0, -640], [62, -650, 1], [63, -628, 1], [0, -617], [-58, -627, 1]]), mix(CL.green.base, '#030806', 0.45), cloth(L, CL.green, { core: 12, lit: 6, rim: 2.4 }), { local: mix(CL.green.local, '#000000', 0.25) });
        },
        head: HEADS.violinist,
        collar(f, g, q, L) { fur(f, g, q([[-52, -978], [-20, -988], [16, -974], [58, -986], [80, -958], [74, -926], [44, -900], [10, -888], [-22, -862], [-66, -838], [-102, -846], [-114, -890], [-92, -944]]), CL.fur, L, { seed: 'collar', core: 28, lit: 12, l: 14, gap: 7, inner: 26, more: [shadow(q([[-20, -1000], [60, -1000], [56, -956], [16, -944], [-14, -956]]), 0.6, 8), shadow(q([[-60, -970], [-30, -930], [-36, -870], [-10, -880], [2, -930], [-24, -980]]), 0.4, 9)] }); },
        front(f, g, q, L) { this.collar(f, g, q, L); },
        near(f, g, q, L) { inside(g, q([[-300, -1200, 1], [2, -1200, 1], [2, -700, 1], [-300, -700, 1]]), null, () => this.collar(f, g, q, L)); },
    });
    const lone = (p0, D) => { const p = poise(p0, 18); return { ...p, skirt: flare(p, 0.52, 1.3, D), near: relax(p.near, -34, 150), far: relax(p.far, 0, 120) }; };
    // The case is embraced, upright, its neck on the near shoulder. Both arms come round in FRONT of it, foreshortened (they come
    // towards us), so both palms lie on the wood and we see two backs of the hand:
    //   far = LEFT hand:  palm away from us, fingers to our left, thumb = N × F = up  → kind 'hang' (the back), rot about π, fy -1
    //   near = RIGHT hand: palm away from us, fingers to our right, thumb = F × N = up → kind 'hang', rot a little over 0 (the wrist gives a little, not all), fy 1
    // depth: trunk · case · far forearm, its cuff, its hand · near sleeve, its hand. The far elbow is out in front, to the right.
    const hugging = make(() => { const D = nail(); return { ...D, arm: { ...D.arm, l: [226, 182] } }; }, (p0, D) => {
        const o = lone(p0, D), q = F.spine(o.waist ?? [-17, -632], o.neck ?? [58, -950], o.bulge ?? -4), c = q.pt([42, -706]), u = q.at(0.4).t, a = Math.atan2(u[0], -u[1]);
        o.far = { at: q.pt([66, -730]), s: -1, kind: 'hang', abs: 1, rot: a + 2.94, fy: -1, hug: true }; o.near = { at: q.pt([34, -586]), s: 1, kind: 'hang', abs: 1, rot: a + 0.26, fy: 1 };
        o.tool = (g) => { g.save(); g.translate(...c); g.rotate(a - 0.14); violinCase(F.painter(g, MODE), g, p0.L ?? F.light({ to: [1, -0.25], w: 0.7 })); g.restore(); };
        return o;
    });
    Q.violinist = make(nail, lone); { const alone = Q.violinist.pose; Q.violinist.pose = (g, p = {}, mode) => (p.case ? hugging.pose : alone)(g, p, mode); }

    // 3 · sailor: a triangle on its point
    Q.sailor = make(() => ({
        s: 1.02, bow: true, seed: 0.7, coat: CL.pea, headAt: [40, -962], headS: 0.94, waistW: [-66, 56], shN: [-138, -886], shF: [120, -890],
        torso: [[-52, -968], [-130, -950], [-186, -906], [-178, -830], [-128, -730], [-78, -620, 1], [58, -620, 1], [86, -720], [124, -826], [156, -908], [110, -952], [58, -966]],
        torsoL: [shadow([[-200, -880], [-90, -930], [-30, -820], [-30, -720], [-60, -616], [-160, -640]], 0.7, 20), shadow([[-130, -970], [140, -970], [120, -910], [20, -890], [-100, -910]], 0.5, 12)],
        skirt: { len: 176, n: 3, lining: null }, arm: { w: [62, 47, 39], l: [262, 250], cuff: mk(CL.pea, '#ffffff', 0.07), mitt: glove('#4a4038', { local: '#8a7a64' }) },
        leg: { w: [44, 35, 46], M: SHOE({ base: '#141c28', local: '#30404e', mid: '#46505a', warm: '#8c7a68', soft: '#274a68' }) },
        behind(f, g, q, L, p) { if (p.bag) { g.save(); g.translate(...q.pt([-86, -968])); kitbag(f, g, L, 2.32, p.t ?? 0); g.restore(); } },
        over(f, g, q, L) {
            // the jersey in the open collar, and a bare throat
            const S = SKIN({ base: '#6a4250', warm: '#d07a50' }), J = [[-34, -972, 1], [70, -972, 1], [82, -920], [40, -800, 1], [-4, -860], [-36, -930]];
            f(q([[-30, -900], [-16, -990], [70, -990], [72, -900], [30, -880]]), S.base, [{ edge: [L.d[0] * 26, L.d[1] * 26], blur: 9, color: S.warm, a: clamp(L.w) }, shadow(q([[-30, -1000], [80, -1000], [70, -944], [20, -930], [-26, -946]]), 0.7, 8, '#3a1c2c')], { local: '#d49a80' });
            f(q([[-40, -930, 1], [10, -912], [80, -932, 1], [82, -900], [40, -800, 1], [-4, -850], [-36, -900]]), CL.jersey.base, cloth(L, CL.jersey, { core: 22, lit: 10, rim: 2 }), { local: CL.jersey.local });
            if (f.mode !== 'line') inside(g, q([[-40, -930, 1], [10, -912], [80, -932, 1], [82, -900], [40, -800, 1], [-4, -850], [-36, -900]]), null, () => { for (let y = -904; y < -800; y += 24) line(g, q([[-50, y], [16, y + 16], [90, y]]), 9, f.lit ? '#1d2c48' : '#33466e', 0.9, 0.5, 0.9); });
            seam(f, g, q([[42, -800], [34, -710], [26, -620]]), L);
            for (const [x, y] of [[62, -770], [56, -706], [2, -760], [2, -700]]) button(f, q.pt([x, y]), L, 10, { base: '#141a26', hot: '#c8c0b0', deep: '#04060c', local: '#262e3a' });
            f(q([[-128, -742, 1], [-72, -748, 1], [-62, -700, 1], [-112, -692, 1]]), mix(CL.pea.base, '#04060c', 0.35), cloth(L, CL.pea, { core: 8, lit: 4, rim: 2 }), { local: mix(CL.pea.local, '#000000', 0.2) });
        },
        head: HEADS.sailor,
        front(f, g, q, L) { f(q([[82, -1002, 1], [116, -990], [146, -936, 1], [98, -912, 1], [106, -884, 1], [44, -794, 1], [66, -880], [70, -930]]), CL.pea.base, cloth(L, CL.pea, { core: 30, lit: 15 }), { local: mix(CL.pea.local, '#ffffff', 0.08) }); },
        near(f, g, q, L) { f(q([[-54, -998, 1], [-104, -988], [-140, -926, 1], [-76, -912, 1], [-82, -884, 1], [36, -796, 1], [6, -876], [-26, -930]]), CL.pea.base, cloth(L, CL.pea, { core: 32, lit: 13 }), { local: mix(CL.pea.local, '#ffffff', 0.08) }); },
        hand: (f, g, k, L, o) => F.mitt(f, g, k, L, { ...o, s: 1.14 }),
    }), (p0) => {
        const p = poise(p0, 12, 20), o = { ...p, skirt: flare(p, 0.8, 1), near: relax(p.near, -76, 140), far: relax(p.far, 4, 140) };
        if (p.bag) { const q = F.spine(p.waist ?? [-17, -632], p.neck ?? [58, -950], p.bulge ?? -4), a = q.pt([-34, -900]); o.near = { at: a, s: 1, kind: 'fist', rot: -0.4 }; }
        return o;
    });

    // 4 and 5 · the old couple, cut from the same cloth
    const TWEED = ['#c8603a', '#e8b070', '#1c0e14', '#7a86a8', '#2a1218'];
    const muffler = (f, g, pts, M, L, folds, o = {}) => { f(pts, M.base, cloth(L, M, { core: 24, lit: 12, rim: 3, more: folds.map((q) => shadow(q, 0.5, 5)), ...o }), { local: M.local }); };
    Q.couple1 = make(() => ({
        s: 1.05, weave: (g) => tweed(g, 'tw1f', TWEED), seed: 3.1, coat: CL.brick, headAt: [118, -896], headS: 0.98, waistW: [-78, 64], shN: [-58, -862], shF: [58, -856],
        torso: [[-6, -976], [-72, -986], [-130, -946], [-152, -876], [-142, -780], [-106, -690], [-80, -616, 1], [64, -616, 1], [50, -700], [48, -780], [72, -850], [90, -910], [60, -960]],
        torsoL: [shadow([[-160, -840], [-90, -900], [-20, -840], [-30, -740], [-80, -640], [-170, -640]], 0.6, 20), shadow([[-20, -980], [100, -970], [90, -880], [30, -850], [-10, -900]], 0.6, 12), shadow([[0, -760], [60, -770], [60, -700], [10, -690]], 0.4, 10)],
        skirt: { len: 500, n: 4, lining: null }, arm: { w: [45, 36, 33], l: [266, 256], cuff: mk(CL.brick, '#ffffff', 0.07), mitt: glove('#3a3f38', { local: '#70786c' }) }, leg: { w: [25, 21, 17], M: SHOE({ base: '#2a1e22', local: '#4a3a3c' }), boot: SHOE({ base: '#241a1a', local: '#3e2e2c', mid: '#4e3c38' }) },
        over(f, g, q, L, p) {
            onFar(g, q, p, this, tweed(g, 'tw1f', TWEED)); onTorso(g, q, this, tweed(g, 'tw1', TWEED)); onSkirt(g, q, p, this, tweed(g, 'tw1s', TWEED), q(this.torso));
            const N = SKIN({ base: '#6f5460', warm: '#d39474' });
            f(q([[20, -960, 1], [60, -984], [104, -980], [140, -930], [128, -890], [88, -880], [50, -900]]), N.base, [{ edge: [L.d[0] * 20, L.d[1] * 20], blur: 8, color: N.warm, a: clamp(L.w) }, shadow(q([[60, -990], [150, -980], [140, -900], [100, -900]]), 0.7, 9, '#3a1c2c')], { local: '#dcb8a4' });
            seam(f, g, q([[66, -850], [36, -760], [26, -620]]), L, '#180a0a', '#d08a60');
            for (const y of [-800, -730, -660]) button(f, q.pt([44, y]), L, 9, { base: '#2c1a14', hot: '#e8b880', deep: '#0c0608', local: '#4a2e24' });
            // the upper turn of the muffler: his jaw sinks into it
            this.wool(f, g, q, q([[-30, -944], [-14, -982], [22, -992], [62, -962], [104, -916], [140, -896], [152, -872], [140, -846], [104, -836], [50, -858], [0, -896]]), L, [[[-10, -962], [40, -930], [112, -866], [90, -856], [24, -900]]], [[[24, -1004], [-10, -914]], [[84, -954], [44, -870]], [[136, -906], [112, -826]]]);
        },
        head: HEADS.couple1,
        front(f, g, q, L) {
            const e = q([[70, -846, 1], [116, -842], [120, -772], [106, -696], [112, -640, 1], [64, -634, 1], [64, -700], [60, -776]]); this.wool(f, g, q, e, L, [[[78, -836], [88, -760], [80, -656], [74, -740]]], [[[50, -662], [124, -668]], [[50, -684], [124, -690]], [[50, -706], [124, -712]]]);
            if (f.lit) for (let i = 0; i < 7; i++) line(g, q([[67 + i * 7.2, -640], [68 + i * 7.2, -624], [65 + i * 7.8, -610]]), 4.4, i > 4 ? '#d8bc98' : '#6a6468', 0.95, 0.4, 0.2);
        },
        // a muffler of undyed wool with plum bars across it
        wool(f, g, q, pts, L, folds, bars) {
            muffler(f, g, pts, CL.grey, L, folds.map(q), { core: 28, lit: 13 }); if (f.mode !== 'line') inside(g, pts, null, () => { for (const b of bars) line(g, q([b[0], lp(b[0], b[1], 0.5), b[1]]), 13, f.lit ? '#4a1c2e' : '#6a3a4a', 0.72, 0.5, 0.9); });
        },
        near(f, g, q, L, p) {
            onArm(g, q, p, this, tweed(g, 'tw1a', TWEED));
            const { E, T } = armAt(q, p, this, true), c = add(E, T.b, 12), a = Math.atan2(T.d2[1] + T.d1[1], T.d2[0] + T.d1[0]);          // the patch on the elbow
            inside(g, T.pts, null, () => { f(place(ell(0, 0, 38, 22), c, a), mix(CL.leather.base, CL.leather.deep, 0.35), [{ edge: [L.c[0] * 8, L.c[1] * 8], blur: 5, color: CL.leather.mid, a: 0.5 }], { local: CL.leather.local }); if (f.lit) { g.save(); g.setLineDash([5, 5]); g.lineWidth = 1.8; g.strokeStyle = '#d8a878'; g.globalAlpha = 0.5; g.stroke(shape(place(ell(0, 0, 33, 18), c, a))); g.restore(); } });
            // the lower turn of the muffler, over the shoulders
            this.wool(f, g, q, q([[-66, -936], [-58, -976], [-26, -990], [10, -958], [54, -904], [104, -868], [138, -858], [142, -828], [104, -804], [46, -808], [-6, -838], [-50, -886]]), L, [[[-52, -950], [-8, -906], [56, -846], [116, -826], [50, -830], [-22, -872]]], [[[-6, -990], [-46, -890]], [[52, -920], [10, -826]], [[116, -880], [90, -798]]]);
        },
    }), (p, D) => {
        const n = p.neck ?? [58, -950], sit = p.lower === 'sit', o = { ...p, neck: [n[0] + (sit ? 10 : 22), n[1] + 26], bulge: (p.bulge ?? -4) - 22, skirt: flare(p, 0.62, 1.4, D), near: relax(p.near, 10, 90), far: relax(p.far, 24, 60), head: { ...(p.head ?? {}), rot: (p.head?.rot ?? -0.05) + 0.02 } };
        if (p.stick) { const s = p.stick === true ? [n[0] + 214, n[1] + 330] : p.stick; o.far = { at: [s[0] - 74, s[1]], s: 1, kind: 'fist', abs: 1, rot: 0.1, fy: 1, burn: false, hold: (c, A) => cane(c, A, p.L, p.stickTo) }; }
        return o;
    });
    // the stick: the crook in the fist (0, 0), the point on the snow
    function cane(g, A, L0, to) {
        const L = L0 ?? F.light({ to: [1, -0.25], w: 0.7 }), f = F.painter(g, MODE), y1 = -A.mid[1] - 4, x1 = (to ?? A.mid[0] + 46) - A.mid[0], W = cl('#3a2218', '#7a4a2c', '#c08448', '#ffd898', { local: '#6a4228' });
        f([[-10, -8, 1], [4, -14], [x1 * 0.5 + 8, y1 * 0.5], [x1 + 7, y1, 1], [x1 - 7, y1, 1], [x1 * 0.5 - 8, y1 * 0.5]], W.base, cloth(L, W, { core: 7, lit: 4, rim: 2 }), { local: W.local });
        f([[-10, 4, 1], [-12, -24], [-34, -44], [-60, -36], [-68, -14, 1], [-54, -10, 1], [-50, -22], [-34, -28], [4, -18], [8, 4, 1]].map(([x, y, c]) => [x + 2, y, c]), W.base, cloth(L, W, { core: 7, lit: 4, rim: 2 }), { local: W.local });
    }

    Q.couple2 = make(() => ({
        s: 0.73, bow: true, weave: (g) => tweed(g, 'tw2f', TWEED), seed: 4.4, coat: CL.brick, headAt: [20, -930], headS: 1.12, waistW: [-168, 164], shN: [-116, -850], shF: [118, -852],
        torso: [[-60, -962], [-126, -930], [-172, -860], [-190, -760], [-180, -660], [-172, -610, 1], [0, -598], [166, -610, 1], [184, -690], [180, -790], [156, -880], [104, -940], [60, -964]],
        torsoL: [shadow([[-210, -840], [-110, -900], [-40, -800], [-60, -700], [-100, -600], [-220, -600]], 0.65, 24), shadow([[-130, -970], [140, -970], [130, -890], [20, -860], [-110, -890]], 0.6, 14)],
        skirt: { len: 512, n: 5, lining: null }, arm: { w: [60, 50, 42], l: [226, 214], cuff: mk(CL.brick, '#ffffff', 0.07), mitt: glove('#5a2a34', { local: '#9a5a60' }) }, leg: { w: [44, 40, 34], M: SHOE({ base: '#3a3038', local: '#6a5c60' }), boot: SHOE({ base: '#4a4244', local: '#8a7e7a', mid: '#75645c', warm: '#b89c80', soft: '#4a6078' }) },
        over(f, g, q, L, p) {
            onFar(g, q, p, this, tweed(g, 'tw2f', TWEED)); onTorso(g, q, this, tweed(g, 'tw2', TWEED)); onSkirt(g, q, p, this, tweed(g, 'tw2s', TWEED), q(this.torso));
            seam(f, g, q([[60, -900], [78, -760], [70, -600]]), L, '#180a0a', '#d08a60');
            for (const y of [-800, -730, -660]) button(f, q.pt([92, y]), L, 11, { base: '#2c1a14', hot: '#e8b880', deep: '#0c0608', local: '#4a2e24' });
        },
        head: HEADS.couple2,
        front(f, g, q, L, p) { // a shawl of grey wool, crossed and pinned; p.shawl 'knot': tied under the chin, for a head that hangs (it keeps clear of her mouth)
            const M = CL.grey;
            if (p.shawl === 'knot') {
                muffler(f, g, q([[70, -912], [116, -910], [160, -868], [180, -796], [170, -700, 1], [120, -690, 1], [96, -770], [60, -840], [46, -884]]), M, L, [q([[90, -890], [130, -850], [150, -780], [110, -800]])]);
                muffler(f, g, q([[-90, -954], [-142, -930], [-186, -866], [-204, -780, 1], [-140, -756], [-70, -776], [0, -806], [66, -846, 1], [70, -888], [24, -900], [-36, -912]]), M, L, [q([[-84, -940], [-120, -880], [-150, -800], [-110, -870], [-60, -924]]), q([[-46, -914], [-56, -866], [-76, -800], [-30, -866], [4, -896]])]);
                for (const [e, z] of [[[[48, -850], [74, -850], [76, -800], [92, -756, 1], [54, -746, 1], [48, -800]], [[70, -840], [64, -800], [70, -760], [58, -800]]], [[[66, -852], [90, -848], [104, -808], [128, -776, 1], [98, -758, 1], [78, -806]], [[90, -836], [94, -800], [108, -774], [90, -804]]]]) muffler(f, g, q(e), M, L, [q(z)], { core: 10, lit: 7 });
                muffler(f, g, q([[30, -872], [44, -898], [72, -904], [96, -890], [102, -864], [88, -842], [60, -836], [36, -848]]), M, L, [q([[42, -880], [60, -868], [92, -872], [62, -858]]), q([[46, -856], [66, -848], [88, -854], [66, -842]])], { core: 12, lit: 11 });
                return;
            }
            muffler(f, g, q([[84, -988], [130, -950], [168, -880], [176, -800], [130, -780, 1], [90, -830], [40, -874], [44, -920]]), M, L, [q([[90, -960], [130, -900], [150, -820], [110, -880]])]);
            const fringe = (E, n, seed) => { if (!f.lit) return; const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const u = i / n * (E.length - 1), a = q.pt(lp(E[Math.floor(u)], E[Math.floor(u) + 1], u % 1)), d = [(r() - 0.5) * 6, 26 + 10 * r()]; line(g, [add(a, [0, -5]), add(a, d, 0.5), add(a, d)], 5, r() < 0.45 ? '#b8a490' : '#6c6a78', 0.95, 0.4, 0.2); } };
            fringe([[178, -806], [154, -788], [130, -780], [108, -806], [90, -830], [62, -854]], 15, 'fringe2');
            muffler(f, g, q([[-84, -986], [-140, -948], [-186, -876], [-204, -780, 1], [-140, -756], [-70, -776], [0, -820], [84, -872, 1], [70, -900], [20, -908], [-40, -926]]), M, L, [q([[-80, -962], [-120, -890], [-150, -800], [-110, -880], [-60, -940]]), q([[-50, -936], [-60, -880], [-80, -806], [-30, -880], [0, -916]]), q([[0, -910], [0, -870], [20, -850], [30, -900]])]);
            fringe([[-206, -782], [-172, -762], [-140, -754], [-104, -762], [-70, -774], [-34, -796], [0, -820], [40, -846], [78, -868]], 27, 'fringe');
            const b = q.pt([44, -884]); f(ell(b[0], b[1], 15, 12), '#c98a2c', [{ mass: [[b[0], b[1] - 16], [b[0] + 20, b[1] - 14], [b[0] + 16, b[1] + 6], [b[0] + 4, b[1] + 2]], blur: 3, color: '#ffe7a8', a: Math.min(1, 0.25 + L.w) }], { local: '#d9a640' }); if (f.mode !== 'line') dot(g, b[0], b[1], 7, 5.6, 0, '#5a1a2a');
        },
        near(f, g, q, L, p) { onArm(g, q, p, this, tweed(g, 'tw2a', TWEED)); },
    }), (p0, D) => { const p = poise(p0, 26); return { ...p, skirt: flare(p, 0.46, 0.8, D), near: relax(p.near, -94, 50), far: relax(p.far, 66, 40) }; });

    // 6 · merchant: the belly goes first, he follows
    const CHECK = ['#2a1410', '#ffd890'];
    Q.merchant = make(() => ({
        s: 0.98, belly: true, weave: (g) => check(g, ...CHECK, 54), seed: 5.2, coat: CL.ochre, headAt: [20, -956], headS: 0.9, waistW: [-140, 262], shN: [-94, -872], shF: [96, -884],
        torso: [[-62, -974], [-112, -930], [-142, -850], [-152, -750], [-148, -660], [-140, -590, 1], [40, -556], [256, -588, 1], [302, -660], [308, -736], [272, -824], [190, -896], [100, -958], [20, -980]],
        torsoL: [shadow([[-170, -860], [-70, -900], [10, -800], [30, -700], [-20, -560], [-180, -570]], 0.6, 24), shadow([[-150, -640], [40, -606], [200, -628], [310, -690], [300, -560], [0, -530], [-160, -560]], 0.65, 16), shadow([[-110, -980], [140, -970], [140, -900], [20, -870], [-100, -900]], 0.6, 14), { mass: ell(214, -770, 46, 60, -0.5), blur: 26, color: CL.ochre.warm, a: 0.32 }],
        skirt: { len: 440, n: 5, lining: null }, arm: { w: [58, 47, 39], l: [246, 236], cuff: CL.fur, mitt: glove('#4a2c1c', { local: '#8a5a3a' }) }, leg: { w: [44, 36, 28], M: SHOE({ base: '#201a22', local: '#38303a', mid: '#4a3c3c' }), boot: SHOE({ base: '#2a1a16', local: '#4c3228', mid: '#5c4032' }) },
        over(f, g, q, L, p) {
            onFar(g, q, p, this, check(g, ...CHECK, 54)); onTorso(g, q, this, check(g, ...CHECK, 62)); onSkirt(g, q, p, this, check(g, ...CHECK, 62), q(this.torso));
            seam(f, g, q([[100, -936], [176, -780], [150, -574]]), L, '#241008', '#f0c080');
            for (const [x, y] of [[200, -806], [214, -730], [202, -654]]) button(f, q.pt([x, y]), L, 13, { base: '#3a2016', hot: '#f0c088', deep: '#100808', local: '#5a3626' });
            const ch = q([[96, -716], [136, -682], [190, -700]]); if (f.mode !== 'line') { g.save(); g.strokeStyle = f.lit ? mix('#7a5a2c', '#ffdc90', 0.7 * clamp(L.w)) : '#d9a640'; g.lineWidth = 4; g.setLineDash([7, 4]); g.beginPath(); g.moveTo(...ch[0]); g.quadraticCurveTo(...ch[1], ...ch[2]); g.stroke(); g.restore(); }
        },
        head: HEADS.merchant,
        front(f, g, q, L) { fur(f, g, q([[88, -1000], [130, -960], [142, -900], [118, -840], [82, -776], [68, -850], [46, -900], [60, -940]]), CL.fur, L, { seed: 'm1', core: 26, lit: 13, l: 14, inner: 12 }); },
        near(f, g, q, L, p) {
            onArm(g, q, p, this, check(g, ...CHECK, 54));
            // the ulster's cape over the shoulder
            const { E } = armAt(q, p, this, true), sh = q.pt([-96, -872]), k = clamp((sh[1] + 190 - E[1]) / 200, -0.2, 1), cape = [q.pt([-60, -968]), q.pt([-126, -926]), add(q.pt([-176, -820]), [Math.min(0, E[0] - sh[0]) * 0.35, -30 * k]), [...add(q.pt([-184, -706]), [Math.min(0, E[0] - sh[0]) * 0.4, -60 * k]), 1], add(q.pt([-100, -676]), [0, -40 * k]), [...q.pt([0, -692]), 1], q.pt([10, -790]), q.pt([10, -880]), q.pt([-10, -940])];
            f(cape, CL.ochre.base, cloth(L, CL.ochre, { core: 40, lit: 14, more: [shadow([q.pt([-120, -930]), q.pt([-60, -900]), q.pt([-70, -760]), q.pt([-90, -660]), q.pt([-130, -660]), q.pt([-110, -780])], 0.6, 11), shadow([q.pt([-40, -930]), q.pt([-20, -900]), q.pt([-30, -780]), q.pt([-40, -680]), q.pt([-60, -680]), q.pt([-52, -800])], 0.6, 9)] }), { local: mix(CL.ochre.local, '#ffffff', 0.05) });
            inside(g, cape, null, () => check(g, ...CHECK, 58)((x, y) => q.pt([x * (0.72 + y / 900), y - 990]), -290, 60, 340));
            fur(f, g, q([[-62, -1010], [-104, -986], [-116, -936], [-84, -896], [-22, -872], [34, -816], [74, -770], [62, -850], [36, -910], [-10, -944], [-40, -970]]), CL.fur, L, { seed: 'm2', core: 26, lit: 11, l: 15, inner: 20 });
        },
    }), (p0, D) => {
        const p = poise(p0, 66), o = { ...p, skirt: flare(p, 0.42, 0.3, D), near: relax(p.near, -84, 80), far: relax(p.far, 60, 30) }, w = p.waist ?? [-17, -632];
        if (p.suitcase) { const sw = p.near?.kind === 'hang' ? (p.near.at[0] - 20) * 0.22 : 0; o.near = { at: [w[0] - 84 + sw, w[1] + 120], s: 1, kind: 'fist', abs: 1, rot: 1.5, burn: false, hold: (c) => { c.save(); c.rotate(-sw * 0.003); suitcase(F.painter(c, MODE), c, p.L ?? F.light({ to: [1, -0.25], w: 0.7 })); c.restore(); } }; }
        return o;
    });

    // 7 · nurse: a wardrobe with a cape on
    Q.nurse = make(() => ({
        s: 0.94, seed: 6.6, coat: CL.slate, headAt: [28, -956], headS: 0.98, waistW: [-108, 104], shN: [-104, -884], shF: [104, -886],
        torso: [[-60, -966], [-128, -940], [-146, -880], [-140, -760], [-122, -680], [-110, -616, 1], [106, -616, 1], [122, -700], [134, -790], [134, -890], [108, -944], [56, -966]],
        skirt: { len: 512, n: 5, lining: null, M: CL.dress }, arm: { w: [54, 45, 40], l: [256, 244], M: CL.dress, cuff: CL.linen, mitt: glove('#4c3440', { local: '#8a6470' }) }, leg: { w: [36, 32, 26], M: SHOE({ base: '#22202a' }), boot: SHOE({ base: '#181620', local: '#2c2830' }) },
        hand: (f, g, k, L, o) => F.mitt(f, g, k, L, { ...o, s: 1.12 }),
        over(f, g, q, L, p) {
            const M = CL.linen, C = CL.slate;
            if ((p.lower ?? 'stand') === 'stand') { // the apron, front of the skirt
                const pt = skirtPt(q, p, this), a = [pt(0.5, 0), pt(0.5, 0.3), pt(0.52, 0.6), [...pt(0.54, 0.86), 1], pt(0.76, 0.9), [...pt(0.985, 0.85), 1], pt(0.985, 0.6), pt(0.985, 0.3), pt(0.985, 0)];
                f(a, M.base, cloth(L, M, { core: 40, lit: 16, more: [shadow([pt(0.64, 0), pt(0.66, 0.4), pt(0.68, 0.95), pt(0.74, 0.95), pt(0.72, 0.4), pt(0.7, 0)], 0.42, 9, '#3a4a6c'), shadow([pt(0.8, 0), pt(0.82, 0.4), pt(0.86, 0.95), pt(0.9, 0.95), pt(0.87, 0.4), pt(0.84, 0)], 0.36, 8, '#3a4a6c')] }), { local: M.local });
            }
            f(q([[-20, -950, 1], [80, -950, 1], [100, -800], [104, -616, 1], [-6, -616, 1], [-10, -800]]), M.base, cloth(L, M, { core: 30, lit: 13, more: [shadow(q([[-20, -960], [100, -960], [96, -890], [40, -870], [-10, -890]]), 0.7, 12, '#3a4a6c'), shadow(q([[-14, -900], [20, -860], [16, -700], [10, -610], [-14, -610]]), 0.5, 10, '#3a4a6c')] }), { local: M.local });
            // the cape's two bands, crossed on the chest and pinned behind
            for (const b of [[[92, -930], [40, -850], [-20, -740]], [[-20, -930], [40, -850], [116, -740]]]) f(q(band(b, 13)), CL.ox.base, cloth(L, CL.ox, { core: 9, lit: 5, rim: 2 }), { local: CL.ox.local });
            // a watch pinned upside down, and the waist
            const w = q.pt([72, -800]); f(ell(w[0], w[1], 12, 13), '#c0b8b0', [{ mass: [[w[0], w[1] - 16], [w[0] + 16, w[1] - 16], [w[0] + 16, w[1] + 8], [w[0] + 4, w[1] + 4]], blur: 3, color: '#fffaf0', a: clamp(0.3 + L.w) }], { local: '#efe8da' });
            f(q([[-112, -648, 1], [0, -634], [108, -648, 1], [108, -612, 1], [0, -598], [-112, -612, 1]]), mix(M.base, '#2a3450', 0.15), cloth(L, M, { core: 14, lit: 7, rim: 2.4 }), { local: mix(M.local, '#000000', 0.06) });
            // the far half of the cape
            f(q([[74, -968, 1], [124, -960], [164, -920], [174, -760], [182, -586, 1], [144, -574], [104, -584, 1], [116, -720], [108, -850]]), C.base, cloth(L, C, { core: 34, lit: 15, more: [shadow(q([[90, -940], [116, -860], [122, -720], [110, -580], [140, -580], [140, -740], [126, -880]]), 0.55, 9)] }), { local: C.local });
        },
        head: HEADS.nurse,
        front(f, g, q, L) { // the starched collar
            f(q([[-44, -962], [-52, -936, 1], [10, -902], [30, -900, 1], [92, -936, 1], [86, -964], [20, -934]]), CL.linen.base, cloth(L, CL.linen, { core: 14, lit: 7, rim: 2.4, more: [shadow(q([[-50, -976], [90, -976], [84, -944], [20, -920], [-40, -946]]), 0.55, 6, '#3a4a6c')] }), { local: CL.linen.local });
        },
        near(f, g, q, L, p) {
            const C = CL.slate, { E } = armAt(q, p, this, true), sh = q.pt([-104, -884]), k = clamp((sh[1] + 190 - E[1]) / 190, -0.15, 1.2), dx = Math.min(0, E[0] - 60 - q.pt([-184, -700])[0]), z = (x, y, a, b) => add(q.pt([x, y]), [dx * a, -110 * k * b]);
            const pts = [[...q.pt([-26, -962]), 1], q.pt([-96, -950]), q.pt([-158, -912]), z(-178, -800, 0.6, 0.3), [...z(-190, -580, 1, 0.8), 1], z(-150, -566, 0.8, 0.9), [...z(-112, -588, 0.7, 0.9), 1], z(-70, -566, 0.4, 0.8), [...z(-24, -584, 0.2, 0.5), 1], q.pt([-6, -700]), q.pt([-2, -840])];
            f(pts, C.base, cloth(L, C, { core: 50, lit: 18, more: [
                shadow([q.pt([-120, -930]), q.pt([-104, -860]), z(-104, -720, 0.6, 0.4), z(-112, -580, 0.7, 0.9), z(-150, -560, 0.8, 0.9), z(-138, -730, 0.8, 0.4), q.pt([-140, -880])], 0.6, 12),
                shadow([q.pt([-60, -930]), q.pt([-44, -840]), z(-40, -700, 0.2, 0.4), z(-28, -580, 0.2, 0.6), z(-70, -560, 0.4, 0.8), z(-68, -720, 0.4, 0.4), q.pt([-74, -860])], 0.6, 10), { edge: [0, -3], blur: 1, color: C.cool, a: 0.4 * L.cool }] }), { local: C.local });
            line(g, [q.pt([-3, -840]), q.pt([-7, -700]), z(-24, -586, 0.2, 0.5)], 7, f.lit ? '#6a1c20' : CL.ox.local, 1, 0.5, 0.7);
            const b = q.pt([6, -934]); button(f, b, L, 12);
        },
    }), (p0, D) => { const p = poise(p0, 46); return { ...p, skirt: flare(p, 0.5, 0.9, D), near: relax(p.near, -84, 130), far: relax(p.far, 0, 130) }; });
    const band = (b, w) => { const L = [], R = []; b.forEach((p, i) => { const a = b[Math.max(0, i - 1)], c = b[Math.min(b.length - 1, i + 1)], u = unit(sub(c, a)), n = [-u[1] * w, u[0] * w], k = i === 0 || i === b.length - 1 ? 1 : 0; L.push([p[0] + n[0], p[1] + n[1], k]); R.push([p[0] - n[0], p[1] - n[1], k]); }); return [...L, ...R.reverse()]; };

    // 8 · child: a bell with a scarf round it
    const STR = '#5a2418';
    const scarfFolds = (f, g, q, L, pts, folds, bars = []) => {
        const M = CL.mustard; f(pts, M.base, cloth(L, M, { core: 34, lit: 15, rim: 4, more: folds.map((z) => shadow(q(z), 0.75, 7, '#3a2410')) }), { local: M.local });
        if (f.mode !== 'line') inside(g, pts, null, () => { for (const b of bars) line(g, q(b), 13, f.lit ? STR : '#8a4a30', f.lit ? 0.62 : 0.9, 0.5, 0.9); });
        if (f.lit) inside(g, pts, null, () => { const r = Motion.rng('knit'); for (let i = 0; i < 34; i++) { const p = pts[Math.floor(r() * pts.length)], c = pts[Math.floor(r() * pts.length)], z = lp(p, c, r()); line(g, [z, add(z, [5, 7]), add(z, [12, 9])], 2.6, r() < 0.5 ? '#ffe0a0' : '#5a3a10', 0.35, 0.5, 0); } });
    };
    // the baker's shawl round his shoulders (film/lane.js puts it on him at 56.5: the same wool, the same sixteen points from his neck)
    const CREAM = cl('#8a7a80', '#c09a80', '#f0cc98', '#fff0cc', { local: '#e8dcc4', deep: '#4a3c50', soft: '#7e90b4', cool: '#c4d6ea' });
    const ON = [[-122, 64], [-94, 12], [18, 40], [124, 2], [226, 34], [306, 130], [318, 330], [300, 520], [214, 566], [126, 610], [34, 636], [-44, 590], [-118, 552], [-172, 486], [-178, 330], [-162, 190]];
    function creamShawl(f, g, n, L, sat) {        // sat: he sits, and it lies in folds on his arms: the stripes come up to the shoulder
        const C = (L.cool ?? 0.6) < 0.3 ? { ...CREAM, base: '#bfa184', mid: '#dcb88e', soft: '#a8907c', cool: '#e8d8b8' } : CREAM, at = ([x, y]) => [n[0] - x, n[1] + (sat && y > 64 ? 64 + (y - 64) * 0.42 : y)], z = ON.map(at), k = 1.3, c = (i, j, v) => lp(z[i], z[j], v);
        f(z, C.base, cloth(L, C, { core: 62 * k, lit: 28 * k, rim: 5 * k, more: [shadow([c(1, 13, 0.15), c(2, 12, 0.5), c(3, 11, 0.86), c(4, 11, 0.8), c(3, 12, 0.5)], 0.5, 8 * k, '#4a3a4a'), shadow([c(5, 14, 0.1), c(6, 13, 0.4), c(8, 12, 0.7), c(8, 11, 0.4)], 0.5, 8 * k, '#4a3a4a')] }), { local: C.local });
        const m = [[-66, 70], [-40, 230], [10, 420], [48, 600]].map(at);
        if (f.mode !== 'line') inside(g, z, null, () => {
            for (const [v, w] of [[0.12, 24], [0.23, 9], [0.28, 9]]) line(g, (sat ? [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [6, 7, 8, 9, 10, 11, 12, 13, 14]).map((i) => lp(z[i], z[(34 - i) % 16], v)), w * k, '#8c3428', 0.85, 0.5, 0.6);
            if (f.lit) { for (const [d, w, a] of [[20, 44, 0.16], [13, 26, 0.24], [7, 13, 0.34]]) line(g, m.map((p) => add(p, [-0.86, 0.4], d * k)), w * k, '#3a2438', a, 0.6, 0.5); line(g, m, 7 * k, CREAM.warm, 0.45, 0.6, 0.1); }
        });
    }
    Q.child = make(() => ({
        s: 0.6, bow: true, seed: 7.4, coat: CL.moss, headAt: [18, -934], headS: 1.46, waistW: [-150, 140], shN: [-88, -826], shF: [94, -828],
        torso: [[-50, -940], [-104, -896], [-140, -810], [-158, -700], [-150, -606, 1], [0, -594], [142, -606, 1], [150, -700], [136, -810], [104, -896], [50, -940]],
        torsoL: [shadow([[-170, -800], [-80, -840], [-30, -760], [-40, -660], [-80, -590], [-180, -590]], 0.6, 20), shadow([[-130, -940], [140, -940], [130, -800], [20, -770], [-120, -800]], 0.65, 16)],
        skirt: { len: 420, n: 4, lining: null }, arm: { w: [56, 48, 42], l: [226, 214], cuff: mk(CL.moss, '#ffffff', 0.07), mitt: glove('#6a2a22', { local: '#a8503e', warm: '#e07a48', hot: '#ffd09a', mid: '#a04a30' }) }, leg: { w: [46, 42, 36], M: SHOE({ base: '#26303a', local: '#4a5a66' }), boot: SHOE({ base: '#4a2618', local: '#7a4630', mid: '#8a5236', warm: '#c8884e' }) },
        behind(f, g, q, L, p) { if (p.head?.scarf === false || p.shawl) return; const w = Math.sin((p.t ?? 0) * 5.2) * 12; scarfFolds(f, g, q, L, q([[-70, -910, 1], [-160, -860], [-234, -760 + w], [-270, -560 + w * 2, 1], [-176, -540 + w * 2, 1], [-150, -690 + w], [-90, -800, 1]]), [[[-90, -880], [-170, -780], [-214, -640], [-180, -760]]], [[[-280, -590 + w * 2], [-160, -566 + w * 2]], [[-276, -622 + w * 1.8], [-150, -598 + w * 1.7]], [[-270, -654 + w * 1.6], [-150, -630 + w * 1.5]]]); },
        over(f, g, q, L) {
            seam(f, g, q([[30, -880], [44, -740], [38, -596]]), L, '#12140a', '#b0a060');
            for (const y of [-760, -690, -628]) { const a = q.pt([22, y]), b = q.pt([66, y - 2]); line(g, [a, lp(a, b, 0.5), b], 5, f.lit ? '#14120c' : '#3a3424', 1, 0.5, 0.6); f(place([[-13, -6], [0, -8], [13, -6], [13, 6], [0, 8], [-13, 6]], b, 0.1), '#7a5a34', [{ edge: [L.d[0] * 5, L.d[1] * 5 - 2], blur: 1.6, color: '#ffe0a0', a: clamp(L.w) }, { edge: [-2, 3], blur: 1.4, color: '#2a1810', a: 0.8 }], { local: '#c8a068' }); }
        },
        head: HEADS.child,
        // the scarf goes over the sleeve's root, but a forearm that is up passes before it
        near(f, g, q, L, p) {
            const { E, W, T } = armAt(q, p, this, true), [, wE, wW] = this.arm.w, off = (path) => { const o = new Path2D(); o.rect(-3000, -3000, 6000, 6000); o.addPath(path); g.clip(o, 'evenodd'); }, elbow = new Path2D(), e = add(E, T.b, wE * 0.36); elbow.arc(e[0], e[1], wE * 0.76, 0, 6.2832);      // the crook stays under the wool
            if (p.over) { g.save(); off(shape(T.pts)); this.wrap(f, g, q, L, p); g.restore(); return; }        // an arm that is up from the shoulder: all of it before the wool
            g.save(); off(shape([add(E, T.n2, wE), add(W, T.n2, wW), add(W, T.n2, -wW), add(add(E, T.d2, wE * 1.5), T.n2, -wE * 0.86), add(add(E, T.d2, wE * 0.5), T.n2, -wE * 0.2), add(E, T.n2, 0)].map((z) => [...z, 1]))); off(elbow); this.wrap(f, g, q, L, p); g.restore();
        },
        wrap(f, g, q, L, p) {
            const s = p.head?.scarf, dy = s === false ? 84 : typeof s === 'number' ? s : 0, k = (z) => z.map(([x, y, c]) => [x, y + dy, c]);
            // two turns round the neck: the lower, then the one that hides his mouth
            if (!p.shawl) scarfFolds(f, g, q, L, q(k([[-150, -930], [-60, -900], [20, -888], [110, -904], [170, -936], [186, -870], [148, -806], [40, -772], [-80, -782], [-160, -826], [-182, -884]])), [k([[-140, -850], [-40, -806], [60, -808], [160, -862], [80, -786], [-60, -788]]), k([[-150, -900], [-60, -858], [60, -852], [150, -886], [60, -834], [-60, -838]])], [k([[-124, -930], [-138, -870], [-120, -800]]), k([[110, -930], [132, -870], [116, -790]]), k([[-14, -900], [-6, -840], [-14, -760]])]);
            scarfFolds(f, g, q, L, q(k([[-156, -1046], [-80, -1016], [16, -1016], [96, -1036], [160, -1066], [200, -1006], [186, -920], [100, -874], [10, -862], [-90, -872], [-172, -914], [-194, -982]])), [k([[-144, -950], [-54, -908], [30, -910], [150, -958], [70, -880], [-54, -880]]), k([[-70, -1008], [0, -976], [80, -1000], [20, -952], [-50, -962]])], [k([[-112, -1034], [-132, -944], [-106, -868]]), k([[84, -1036], [114, -950], [94, -862]]), k([[-22, -1022], [-12, -930], [-24, -858]])]);
            if (p.shawl) creamShawl(f, g, p.neck ?? [58, -950], L, p.lower === 'sit');        // over the scarf: a collar of it shows
        },
        hand(f, g, kind, L, o) { kind === 'open' ? openPalm(f, g, L, o) : F.mitt(f, g, kind, L, { ...o, s: 1.12 }); },
    }), (p, D) => {
        const o = { ...p, skirt: flare(p, 0.42, 0.8, D), near: relax(p.near, -40, 10), far: relax(p.far, 60, 0) };
        if (p.horse) { const q = F.spine(p.waist ?? [-17, -632], p.neck ?? [58, -950], p.bulge ?? -4), on = p.horse === 'far' ? 'far' : 'near'; o[on] = { ...(on === 'far' ? { at: q.pt([96, -690]), s: 1 } : { at: q.pt([26, -640]), s: 1 }), kind: 'fist', rot: -0.1, burn: false, hold: (c) => { c.save(); c.rotate(-0.16); c.scale(1.3, 1.3); c.translate(4, 0); horse(F.painter(c, MODE), c, p.L ?? F.light({ to: [1, -0.25], w: 0.7 })); c.restore(); } }; }
        return o;
    });
    // the open mitten seen from the palm, pressed on a glass: the hand grows along +x from the wrist (0, 0) as
    // Figure.mitt's do; fy 1 puts the thumb on -y… his right hand, fingers up, palm to us: the thumb on our right
    const OPEN = { hand: [[-12, -30, 1], [10, -36], [38, -50], [76, -52], [112, -42], [134, -20], [140, 4], [130, 28], [102, 42], [64, 46], [30, 40], [-12, 30, 1]], thumb: [[12, 26], [26, 48], [44, 68], [66, 82], [82, 80], [86, 66], [74, 50], [62, 36], [48, 22], [28, 12]] };
    let lastPalm = null;       // the outlines of the last open mitten drawn (figure units), for whoever paints the glass over it
    function openPalm(f, g, L, o) {
        const M = o.M, s = 1.12, fy = o.fy ?? 1, c = Math.cos(o.rot) * s, d = Math.sin(o.rot) * s, q = (z) => (Array.isArray(z[0]?.[0]) ? z.map(q) : z.map(([x, y, k]) => [o.at[0] + x * c - y * fy * d, o.at[1] + x * d + y * fy * c, k])), D = L.d, w = clamp(L.w), dk = '#3a1418', E = (k, col, a, b) => w > 0.02 && ({ edge: [D[0] * k, D[1] * k], blur: b ?? k * 0.4, color: col, a: a * w, spray: k > 6 ? 0.3 : 0 });
        lastPalm = [q(OPEN.hand), q(OPEN.thumb), q([[-46, -46, 1], [-8, -42, 1], [1, -20], [3, 2], [0, 22], [-8, 43, 1], [-46, 44, 1]])];
        f(q(OPEN.hand), M.base, [E(44, M.mid, 0.9), E(18, M.warm, 1),
            // where the wool is flat on the glass: the heel and the pads, paler, with a hard edge
            { mass: q([[[74, -40], [104, -34], [124, -14], [128, 6], [118, 24], [96, 32], [78, 26], [72, -6]], [[14, -24], [40, -36], [54, -30], [56, 10], [44, 28], [18, 24]]]), blur: 5, color: mix(M.warm, M.hot, 0.35), a: 0.55 * (0.35 + 0.65 * w), spray: 0.3 },
            { mass: q([[56, -40], [68, -44], [74, -6], [70, 34], [58, 36], [62, -4]]), blur: 4.5, color: dk, a: 0.6, mode: 'multiply' }, { mass: q([[-14, -40], [8, -40], [10, 40], [-14, 40]]), blur: 5, color: dk, a: 0.7, mode: 'multiply' },
            E(2.6, M.hot, 0.95, 0.9), { edge: [L.c[0] * 2, L.c[1] * 2], blur: 0.9, color: M.cool, a: 0.7 * L.cool }], { local: M.local });
        const a = q([[10, 14], [36, 36]]); f(q(OPEN.thumb), mix(M.base, M.warm, 0.18), [E(16, M.warm, 0.95), { mass: q([[52, 48], [70, 56], [80, 70], [68, 78], [52, 66]]), blur: 4, color: mix(M.warm, M.hot, 0.35), a: 0.5 * (0.35 + 0.65 * w) }, E(2.3, M.hot, 0.9, 0.9)], { local: mix(M.local, '#ffffff', 0.1), fade: f.lit ? [a[0][0], a[0][1], a[1][0], a[1][1]] : null });
        if (f.lit) { for (let i = -3; i <= 3; i++) line(g, q([[0, i * 8.6], [18, i * 9.4]]), 2.2 * s, '#2c1018', 0.45, 0.5, 0.2); const r = Motion.rng('wool'); for (let i = 0; i < 20; i++) { const z = [20 + r() * 100, -36 + r() * 66]; line(g, q([z, [z[0] + 5, z[1] + 3], [z[0] + 9, z[1]]]), 2, r() < 0.5 ? '#ffc890' : '#4a1a18', 0.3, 0.5, 0); } }
        const C = CL.moss; f(q([[-46, -46, 1], [-8, -42, 1], [1, -20], [3, 2], [0, 22], [-8, 43, 1], [-46, 44, 1], [-40, 20], [-38, 0], [-40, -22]]), C.base, cloth(L, C, { core: 26, lit: 13, rim: 3.4 }), { local: C.local });
    }

    // ============================================================================================
    // POSES OF THEIR OWN
    // ============================================================================================
    const ease = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
    // the child at the glass: three rubs in a circle that opens (u 0 … 0.75), then the hand rests, low, and he looks
    const wipe = (u, o = {}) => {
        const a = clamp(u / 0.75), r = 20 + 46 * a, k = a * 3 * 6.2832 - 1.2, c = o.at ?? [292, -978], rest = ease((u - 0.78) / 0.22), W = [c[0] + r * Math.cos(k), c[1] + r * 0.8 * Math.sin(k)], e = lp(W, o.rest ?? [262, -838], rest);
        return { lower: 'stand', waist: [-10, -632], neck: [40 + 10 * a, -946], bulge: -4, feet: [[-46, 0, 0], [80, 0, 0]], skirt: { back: -0.3, front: 0.2, len: 520, wind: 0 }, horse: 'far', near: { at: e, s: 1, kind: 'open', abs: 1, rot: -1.5708 + 0.22 * Math.cos(k) * (1 - rest) - 0.1 * rest, fy: 1 }, head: { rot: -0.04 + 0.05 * rest, look: [lerp(3, 4, rest), lerp(-1, -1.5, rest)], brow: lerp(0, -5, rest), mouth: rest > 0.5 ? 'o' : 'shut' } };
    };
    // he hands people down: the far arm out and a little down, the palm for them to lean on; u 0 at his side … 1 there
    const handDown = (u, o = {}) => { const k = ease(u), to = o.to ?? [350, -742]; return { waist: [-17 + 4 * k, -632 + 4 * k], neck: [58 + 34 * k, -950 + 10 * k], bulge: -4 - 8 * k, feet: [[-60, 0, 0], [96, 0, 0]], skirt: { back: -0.4, front: 0.2, len: 520, wind: 0.5 }, near: { at: lp([-40, -640], [-56, -650], k), s: 1, kind: 'hang' }, far: { at: lp([190, -610], to, k), s: 1, kind: 'flat', rot: lerp(0.1, 0.5, k), fy: 1 }, head: { rot: -0.05 + 0.1 * k, look: [2.4, 1.6 * k], brow: -2 * k, mouth: 'shut' }, ...(o.over ?? {}) }; };
    // the old couple, arm in arm: he on the far side, his near arm held out before them, her far mitten on it.
    // (0, 0) is between them. ph: turns; she takes three short steps for his two
    function pair(g, ph, o = {}) {
        const t = o.t ?? 0, L = o.L, sw = Math.sin(ph * 6.2832), m = o.mode ?? 'lit', A = o.stand ? F.act.stand() : F.act.stroll(ph, { stride: 74 }), B = o.stand ? F.act.stand() : F.act.stroll(ph * 1.5 + 0.2, { stride: 74 }), s1 = Q.couple1.D.s, s2 = Q.couple2.D.s, x1 = -104, x2 = 84, n1 = A.neck; for (const X of [A, B]) X.feet = X.feet.map(([x, y, r]) => [x, y * 0.7, r * 0.75]);          // they hardly lift their feet
        A.neck = [n1[0] + 6 * sw, n1[1]]; A.near = { at: [n1[0] + 86, n1[1] + 238 + 4 * sw], s: 1, kind: 'fist', rot: 0.16 }; if (o.stick !== false) A.stick = [n1[0] + 262, n1[1] + 300];
        B.neck = [B.neck[0] - 12 + 5 * sw, B.neck[1]]; const h = [(x1 + (n1[0] + 86) * s1 - x2) / s2, (n1[1] + 238 + 4 * sw) * s1 / s2]; B.far = { at: [h[0] - 34, h[1] + 26], s: 1, kind: 'flat', abs: 1, rot: -0.34 }; B.near = { ...B.near, kind: 'hang' };
        g.save(); g.translate(x1, 0); Q.couple1.pose(g, { ...A, t, L, head: { ...A.head, ...(o.head1 ?? {}) } }, m); g.restore();
        g.save(); g.translate(x2, 0); Q.couple2.pose(g, { ...B, t, L, head: { rot: -0.1, feather: -0.62, ...B.head, ...(o.head2 ?? {}) } }, m); g.restore();
    }

    root.Passengers = { ids: ['conductor', 'violinist', 'sailor', 'couple1', 'couple2', 'merchant', 'nurse', 'child'], ...Q, get lastPalm() { return lastPalm; }, wipe, handDown, pair, heads: HEADS, props: { violinCase, suitcase, kitbag, horse } };
})(window);
