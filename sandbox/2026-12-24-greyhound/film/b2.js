// Section b2 · what the wins buy, in the art-deco airbrush: B08 B11 B12 B13 B15 B21 B23 B24 B26 B27 B29 B31.
// She wins, he gets something bigger. Every picture is built like a monument, round an axis; each
// thing arrives ON a beat (b = beats since the cut) and then keeps living; she is always in it.
(() => {
    const VER = 1, D = Deco, { clamp, smooth, lerp, poly, mix, rgba, rgb, noise } = D, { sin, cos, PI, abs, min, max, floor, hypot, exp, atan2 } = Math, TAU = PI * 2, BT = 60 / 154, FULL = [-48, -48, 1696, 996];
    const GOLD = '#e6ab41', BRASS = '#b87a2c', IVORY = '#f8ecd2', NIGHT = '#0a1430', INK = '#050914', NAVY = '#13244e', RED = '#c8161d';
    const kept = new Map(), once = (key, fn) => { if (!kept.has(key)) kept.set(key, fn()); return kept.get(key); };
    // a painted sheet of this section, kept on disk; the code that paints it is its key
    const plate = (name, env, make, box = FULL, extra = '') => once('plate-' + name, () => Store.plate('b2', name, env, box, () => { const s = Cast.air.sheet(box), r = make(Cast.air, s, box); return r instanceof HTMLCanvasElement ? r : s.c; }, make.toString() + extra + VER));
    const show = (g, p, dx = 0, dy = 0) => g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h);
    const lit = (g, a, fn, mode = 'screen') => { if (a <= 0.003) return; g.save(); g.globalCompositeOperation = mode; g.globalAlpha *= min(1, a); fn(); g.restore(); };
    const at = (g, x, y, k, rot, fn) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (k !== 1) g.scale(k, k); fn(); g.restore(); };
    const fract = (x) => x - floor(x), out = (a, b, x) => 1 - (1 - clamp((x - a) / (b - a))) ** 3, inn = (a, b, x) => clamp((x - a) / (b - a)) ** 3;
    const beats = (s) => s / BT + 1e-4, hit = (b, n = 0, d = 5) => (b < n ? 0 : exp(-(b - n) * d)), pulse = (b, d = 5) => exp(-fract(b) * d);
    // 0 → 1, arriving with a small overshoot exactly on beat n; d: how many beats it takes
    const arrive = (b, n, d = 0.8, over = 0.06) => { const u = clamp((b - n + d) / d); return b < n ? 1 - (1 - u) ** 2.2 : 1 + over * sin((b - n) * 9) * exp(-(b - n) * 4.5); };
    const path = (g, pts, c, a = 1) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.beginPath(); poly(pts)(g); g.fill(); g.restore(); };
    const lin = (g, x0, y0, x1, y1, s) => { const q = g.createLinearGradient(x0, y0, x1, y1); s.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
    const rad = (g, x, y, r0, r1, s) => { const q = g.createRadialGradient(x, y, r0, x, y, r1); s.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
    const paper = (g, env) => { const c = once('paper', () => Store.get(`b2-paper-${Math.round(env.k * 1000)}`, () => D.paper(Cast.air))); g.save(); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(env.k, 0, 0, env.k, 0, 0); g.drawImage(c, 0, 0, 1600, 900); g.restore(); };
    const flash = (g, a, c = '#fff8e4') => { if (a <= 0.004) return; g.save(); g.globalAlpha = clamp(a); g.fillStyle = c; g.fillRect(-600, -600, 2800, 2100); g.restore(); };
    const dog = (pose, o = {}) => Cast.dog('deco', pose, { number: 1, muzzle: 1, ...o }), thing = (name, k, pose) => Cast.dog('deco', name, pose ? { k, pose } : { k });
    // a point of a drawing in the picture, when it has been put at (x, y, k[, flip])
    const where = (s, p, x, y, k, f = 1) => [x + (p[0] - s.at[0]) * k * f, y + (p[1] - s.at[1]) * k];
    const neck = (s, q, x, y, k, f) => where(s, s.d.face.P([q])[0], x, y, k, f), collar = (s, x, y, k, f = 1) => neck(s, [-14, 40], x, y, k, f), throat = (s, x, y, k, f = 1) => neck(s, [4, 55], x, y, k, f);
    // her collar: a band of leather over the neck, with a gold ring where the lead is tied (front: at the throat)
    // it goes right round: cut by the outline of the neck, and passing under the jaw
    const LIMB = new Set(['tail', 'foreFar', 'hindFar', 'body', 'hind', 'fore']);
    function band(g, s, x, y, k, f = 1, front = false) {
        const P = (u, v) => s.d.face.P([[u, v]])[0], a = P(-26, 30), m = P(6, 69), b = P(44, 54), o = front ? P(4, 57) : P(-15, 40);
        g.save(); g.translate(x, y); g.scale(k * f, k); g.translate(-s.at[0], -s.at[1]); g.save();
        for (const q of s.d.parts) { if (LIMB.has(q.n) && q.n !== 'body') continue; g.beginPath(); if (q.n !== 'body') g.rect(-200, -400, 1000, 1000); Galga.closed(g, q.p); g.clip(q.n === 'body' ? 'nonzero' : 'evenodd'); }
        for (const [c, w, d] of [['#14080a', 7.4, 0], ['#6b3218', 5.6, 0], ['#d9a066', 1.1, -1.5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1] + d); g.quadraticCurveTo(m[0], m[1] + d, b[0], b[1] + d); g.stroke(); } g.restore();
        g.strokeStyle = '#6b3c12'; g.lineWidth = 2.6; g.beginPath(); g.arc(o[0], o[1], 4, 0, 7); g.stroke(); g.strokeStyle = '#ffe2a0'; g.lineWidth = 1.3; g.stroke(); g.restore();
    }
    // A drawing between two of her stances (a: 'stand'): trunk, forelegs and jacket go from one to the other point by
    // point, the head by its own numbers. The hind legs fold too far for that (their paws would melt): they are hung on
    // their bones again, foot and hip put in between and the knee solved. For the one or two drawings (1/12 s each) where
    // she changes her stance. Galga.between, because B22 (b3.js) uses it too.
    const HUNG = { p: [0, 0, 0, 0.2, 0.5, 0.9, 1.2, 1.7, 2, 2, 2, 2.3, 2.7, 3, 3, 3.5, 4, 4, 4, 4, 4, 3.8, 3.3, 3, 3, 2.8, 2.5, 2.2, 2, 2, 1.9, 1.4, 0.8, 0.3, 0, 0], bumps: [0.6, 0.5, 1.5, 2, 2, 2.6, 4], soft: [0, 0.2, 0] };   // the bone under each point, as in cast/ground.js
    function hindLeg(rest, part, A, B, t) {
        const L = (u, v) => [lerp(u[0], v[0], t), lerp(u[1], v[1], t)], R = A.map((m) => m.p), dir = (u, v) => atan2(v[1] - u[1], v[0] - u[0]), len = (u, v) => hypot(v[0] - u[0], v[1] - u[1]), near = (x, y) => x - 2 * PI * Math.round((x - y) / (2 * PI)), M = A.map((m, i) => ({ p: m.p, q: L(m.q, B[i].q), a: lerp(m.a, B[i].a, t) }));
        const h = M[3].a, d = [R[4][0] - R[3][0], R[4][1] - R[3][1]], top = M[1].q, low = [M[4].q[0] - d[0] * cos(h) + d[1] * sin(h), M[4].q[1] - d[0] * sin(h) - d[1] * cos(h)], l1 = len(R[1], R[2]), l2 = len(R[2], R[3]), D = min(len(top, low), (l1 + l2) * 0.9995), m = (l1 * l1 - l2 * l2 + D * D) / (2 * D), k = Math.sqrt(max(0, l1 * l1 - m * m)), e = dir(top, low), knee = [top[0] + cos(e) * m + sin(e) * k, top[1] + sin(e) * m - cos(e) * k];
        M[1].a = near(dir(top, knee) - dir(R[1], R[2]), M[1].a); M[2].q = knee; M[2].a = near(dir(knee, low) - dir(R[2], R[3]), M[2].a); M[3].q = low;
        const turn = (T, x, y) => { const c = cos(T.a), s = sin(T.a), u = x - T.p[0], v = y - T.p[1]; return [T.q[0] + u * c - v * s, T.q[1] + u * s + v * c]; }, hang = ([x, y], b) => { const i = min(4, floor(b)), f = b - i, P = turn(M[i], x, y); if (f < 1e-3) return P; const Q = turn(M[i + 1], x, y); return [lerp(P[0], Q[0], f), lerp(P[1], Q[1], f)]; }, angle = (b) => { const i = floor(b), f = b - i; return f ? lerp(M[i].a, M[i + 1].a, f) : M[i].a; };
        const far = part.n === 'hindFar', B0 = rest.bumps.map((q, i) => [q, HUNG.bumps[i]]).filter(([q, b]) => !far || (b >= 1.5 && q[5] > 0));
        return { ...part, p: rest.p.map((q, i) => hang(q, HUNG.p[i])), bumps: B0.map(([q, b]) => [...hang(q, b), q[2], q[3], q[4] + angle(b), q[5]]), ...(part.soft ? { soft: rest.soft.map((q, i) => [...hang(q, HUNG.soft[i]), q[2]]) } : {}) };
    }
    const between = Galga.between = (a, b, t) => once(`between-${a}-${b}-${t}`, () => {
        const A = Galga.D[a]({}), B = Galga.D[b]({}), mid = (p, q) => (typeof p === 'number' && typeof q === 'number' ? lerp(p, q, t) : Array.isArray(p) && Array.isArray(q) ? q.map((v, i) => mid(p[p.length === q.length ? i : Math.round(i * (p.length - 1) / (q.length - 1))], v)) : p && q && typeof q === 'object' && typeof p === 'object' ? Object.fromEntries(Object.keys(q).map((n) => [n, mid(p[n], q[n])])) : q);
        const rest = Galga.D.stand({}).parts.find((p) => p.n === 'hind'), h = Galga.head(mid({ rot: 0, ...A.face.o }, { rot: 0, ...B.face.o })), body = (d) => d.parts.filter((p) => LIMB.has(p.n));
        const parts = [...mid(body(A), body(B)).map((p) => (p.n === 'hind' ? hindLeg(rest, p, A.dev.hn.M, B.dev.hn.M, t) : p.n === 'hindFar' ? hindLeg(rest, p, A.dev.hf.M, B.dev.hf.M, t) : p)), ...h.parts], all = parts.flatMap((p) => p.p), X = all.map((p) => p[0]), Y = all.map((p) => p[1]), x0 = floor(min(...X) - 9), y0 = floor(min(...Y) - 9);
        return { name: `${a}-${b}`, at: B.at, parts, feet: mid(A.feet, B.feet), spots: mid(A.spots, B.spots), jacket: mid(A.jacket, B.jacket), cap: h.cap, face: h.face, box: [x0, y0, Math.ceil(max(...X) + 12 - x0), Math.ceil(max(...Y) + 9 - y0)] };
    });
    // the lead: a strap of dark leather with its light; sag > 0 slack, 0 taut
    function lead(g, a, b, sag = 0, w = 5) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag]; g.save(); g.lineCap = 'round'; for (const [c, q, d] of [['#0a0609', 1.35, 0], ['#5a2c18', 1, 0], ['#d9a066', 0.28, -0.22]]) { g.strokeStyle = c; g.lineWidth = w * q; g.beginPath(); g.moveTo(a[0], a[1] + d * w); g.quadraticCurveTo(m[0], m[1] + d * w, b[0], b[1] + d * w); g.stroke(); } g.restore(); }
    const glints = (g, L, b) => { for (const [x, y, r, n, d = 3.5] of L) { const a = hit(b, n, d); if (a > 0.02) D.glint(g, x, y, r * (0.6 + 0.4 * a), a, 0.1); } };
    // rays round a centre, cut on one side and sprayed out to the other: a square plate to be turned
    const rays = (name, env, R, n, color, o = {}) => plate(name, env, (A, s) => A.spray(s, (q) => { const G = q.createConicGradient(0, 0, 0), w = o.fill ?? 0.62; for (let i = 0; i < n; i++) { G.addColorStop(i / n, 'rgba(0,0,0,1)'); G.addColorStop((i + w) / n, 'rgba(0,0,0,0)'); G.addColorStop((i + 0.9999) / n, 'rgba(0,0,0,0)'); } q.fillStyle = G; q.beginPath(); q.arc(0, 0, R, 0, 7); q.fill(); q.globalCompositeOperation = 'destination-in'; q.fillStyle = rad(q, 0, 0, o.r0 ?? 0, o.fall ?? R, [[0, 'rgba(0,0,0,1)'], [0.35, 'rgba(0,0,0,.8)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(-R, -R, 2 * R, 2 * R); }, { color, grain: 0.55 }), [-R, -R, 2 * R, 2 * R], [R, n, color, JSON.stringify(o)].join());
    // a soft light of one colour, painted once at 200 units and laid at any size
    const glow = (g, env, x, y, r, a, color = '#ffd27a', ry = r) => { if (a <= 0.004) return; const p = plate('glow' + color.replace('#', '-'), env, (A, s) => A.spray(s, (q) => { q.fillStyle = rad(q, 0, 0, 0, 200, [[0, 'rgba(0,0,0,1)'], [0.18, 'rgba(0,0,0,.72)'], [0.42, 'rgba(0,0,0,.3)'], [0.7, 'rgba(0,0,0,.08)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(-200, -200, 400, 400); }, { color, grain: 0.3 }), [-200, -200, 400, 400], color); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= min(1, a); g.drawImage(p.c, x - r, y - ry, 2 * r, 2 * ry); g.restore(); };
    const shade = (g, x, y, rx, ry, a = 0.6, c = '8,8,24') => { g.save(); g.translate(x, y); g.scale(1, ry / rx); g.fillStyle = rad(g, 0, 0, 0, rx, [[0, `rgba(${c},${a})`], [0.55, `rgba(${c},${a * 0.6})`], [1, `rgba(${c},0)`]]); g.fillRect(-rx, -rx, 2 * rx, 2 * rx); g.restore(); };
    const night = (s, top = INK, low = '#1d3a68', y0 = 0, y1 = 900) => { s.g.fillStyle = lin(s.g, 0, y0, 0, y1, [[0, top], [0.5, NIGHT], [1, low]]); s.g.fillRect(s.x, s.y, s.w, s.h); };
    // spray between two places of any sheet (A.fade only knows the frame)
    const mist = (A, s, x0, y0, x1, y1, a0, a1, o) => A.spray(s, (q) => { q.fillStyle = lin(q, x0, y0, x1, y1, Array.from({ length: 11 }, (_, i) => { const u = i / 10, e = u * u * (3 - 2 * u); return [u, `rgba(0,0,0,${lerp(a0, a1, e)})`]; })); q.fillRect(s.x, s.y, s.w, s.h); }, o);
    const solid = (g, p, c) => { g.fillStyle = c; g.beginPath(); p(g); g.fill(); };

    // ==== B08 · the oval from straight above, and the aeroplane between it and us ==========
    // Back to front: ground (lawn, sand, tiers, roof, towers) · hare and dogs with their shadows · the
    // aeroplane's shadow over them · the aeroplane, its propellers · two shreds of cloud close to the lens.
    const OV = { cx: 800, cy: 450, a: 330 }, ovR = (x, y) => hypot(max(abs(x - OV.cx) - OV.a, 0), y - OV.cy);
    // along the loop at radius r, the way they run (right along the near straight): u in turns → [x, y, angle]
    function lap(u, r) {
        const S = 2 * OV.a, Q = PI * r, T = 2 * (S + Q); let d = fract(u) * T; const { cx, cy, a } = OV;
        if (d < S) return [cx - a + d, cy + r, 0]; d -= S; if (d < Q) { const h = PI / 2 - d / r; return [cx + a + cos(h) * r, cy + sin(h) * r, h - PI / 2]; } d -= Q;
        if (d < S) return [cx + a - d, cy - r, PI]; d -= S; const h = -PI / 2 - d / r; return [cx - a + cos(h) * r, cy + sin(h) * r, h - PI / 2];
    }
    const ovalGround = (env) => plate('b08-ground', env, (A, s, box) => {
        const o3 = [0, 0, 0], L = [[250, 60], [1350, 60], [250, 840], [1350, 840]], light = (x, y) => { let l = 0; for (const [a, b] of L) l += exp(-(((x - lerp(a, 800, 0.32)) / 380) ** 2) - ((y - lerp(b, 450, 0.32)) / 250) ** 2); return min(1.15, l * 1.15); }, C = ['#0b1734', '#16385a', '#3a7d8c'].map(rgb);
        A.per(s, box, (x, y, o, ix, iy) => {
            const r = ovR(x, y), l = light(x, y), e = A.dot(ix, iy, 21) - 0.5, h = atan2(y - 450, x - 800), sx = clamp(x, OV.cx - OV.a, OV.cx + OV.a), arc = sx + atan2(y - OV.cy, x - sx) * 260;
            if (r < 188) { // the lawn: rays mown from the middle, ringed twice
                const w = fract(h / TAU * 32 + 0.5), ring = r > 150 ? 0.25 : 0; let t = 0.18 + 0.42 * l + 0.34 * (1 - w) * (r > 150 ? 0.2 : 1) - ring * 0.3 + e * 0.16; t = clamp(t); const i = t < 0.5 ? 0 : 1, u = t < 0.5 ? t * 2 : t * 2 - 1; for (let j = 0; j < 3; j++) o[j] = lerp(C[i][j], C[i + 1][j], u) * 0.86; return 1;
            }
            if (r < 340) { // the sand: raked bands, each lit at its cut and falling away
                const B = [188, 206, 232, 252, 283, 300, 326, 340]; let i = 0; while (i < 6 && r > B[i + 1]) i++; const u = (r - B[i]) / (B[i + 1] - B[i]); let t = 0.9 - 0.5 * (1 - exp(-u * 2.4)) + 0.05 * sin(r * 2.4 + noise(arc * 0.02, i, 4) * 5) + 0.12 * (noise(arc * 0.03, r * 0.2, 9) - 0.5) + e * 0.16;
                t = t * (0.2 + 0.95 * l); D.SAND(clamp(t), o); return 1;
            }
            if (r < 356) { const t = 1 - abs(r - 348) / 8; for (let j = 0; j < 3; j++) o[j] = [10, 18, 44][j] + [60, 90, 120][j] * t * l; return 1; }
            if (r < 476) { const f = fract((r - 356) / 13.4), i = floor((r - 356) / 13.4); const t = (f < 0.2 ? 0.75 : 0.16 + 0.12 * (1 - f)) * (0.35 + 0.65 * l) + e * 0.06; o[0] = 10 + 110 * t; o[1] = 16 + 84 * t; o[2] = 42 + 62 * t; return 1; }
            if (r < 566) { // the roof: flutes, knife on one side and spray on the other
                const f = fract(arc / 42), u = (r - 476) / 90, t = clamp((1 - f) * 0.8 * (0.45 + 0.55 * l) + 0.2 * (1 - u) + e * 0.12); for (let j = 0; j < 3; j++) o[j] = lerp([9, 17, 42][j], [92, 132, 158][j], t); return 1;
            }
            const t = 0.1 + 0.22 * exp(-(r - 566) / 40) + e * 0.05; o[0] = 6 + 40 * t; o[1] = 11 + 60 * t; o[2] = 28 + 90 * t; return 1;
        }, 4);
        const g = s.g, loop = (r) => (q) => { q.moveTo(OV.cx - OV.a, OV.cy + r); q.lineTo(OV.cx + OV.a, OV.cy + r); q.arc(OV.cx + OV.a, OV.cy, r, PI / 2, -PI / 2, true); q.lineTo(OV.cx - OV.a, OV.cy - r); q.arc(OV.cx - OV.a, OV.cy, r, -PI / 2, PI / 2, true); q.closePath(); };
        const line = (r, w, c, a = 1) => { g.strokeStyle = c; g.lineWidth = w; g.globalAlpha = a; g.beginPath(); loop(r)(g); g.stroke(); g.globalAlpha = 1; };
        line(188, 5, '#f3dcab'); line(192, 1.6, '#7d5426'); line(150, 2, '#8fb9b8', 0.6); line(357, 3.4, '#f1c76e'); line(362, 1.2, '#8a5a26'); line(476, 6, '#e6ab41'); line(482, 1.6, '#fff0c4', 0.9); line(566, 5, '#c78a37'); line(520, 1.4, '#e6ab41', 0.5);
        // hats, from above: brim, crown, its light
        const R = Motion.rng('b08-hats'); for (let i = 0; i < 8; i++) for (let u = 0, r = 365 + i * 13.4, n = (4 * OV.a + TAU * r) / 11.6; u < n; u++) { const [x, y] = lap((u + R() * 0.5) / n, r); if (R() < 0.13) continue; const l = light(x, y), w = 4.1 + 1.3 * R(), T = R() ** 1.5 * (0.3 + 0.7 * l), c = mix(R() < 0.75 ? '#5b3a22' : '#8292a4', '#ffe9ba', T); g.fillStyle = 'rgba(5,8,22,.7)'; g.beginPath(); g.ellipse(x - 1.2, y + 1.8, w, w * 0.92, 0, 0, 7); g.fill(); g.fillStyle = mix(c, '#0a1230', 0.4); g.beginPath(); g.arc(x, y, w, 0, 7); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(x + 0.5, y - 0.6, w * 0.56, 0, 7); g.fill(); }
        // the compass in the lawn
        for (let i = 0; i < 16; i++) { const h = i / 16 * TAU, R1 = i % 2 ? 58 : i % 4 ? 88 : 128, w = 0.16, P = (a, r) => [800 + cos(a) * r, 450 + sin(a) * r]; path(g, [P(h, R1), P(h + w, 26), P(h, 10)], '#e6ab41'); path(g, [P(h, R1), P(h - w, 26), P(h, 10)], '#8a5a26'); } g.fillStyle = '#fff0c4'; g.beginPath(); g.arc(800, 450, 13, 0, 7); g.fill();
        // the four towers and what they throw
        for (const [x, y] of L) { const d = atan2(450 - y, 800 - x); A.spray(s, (q) => { q.save(); q.translate(x, y); q.rotate(d); q.fillStyle = rad(q, 0, 0, 0, 420, [[0, 'rgba(0,0,0,.6)'], [0.3, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]); q.beginPath(); q.moveTo(0, -18); q.lineTo(420, -190); q.lineTo(420, 190); q.lineTo(0, 18); q.fill(); q.restore(); }, { color: '#fff1cc', grain: 0.6 }); at(g, x, y, 1, d, () => { g.fillStyle = '#0a1128'; g.fillRect(-22, -34, 34, 68); g.fillStyle = '#c78a37'; g.fillRect(10, -36, 5, 72); for (let i = -2; i <= 2; i++) { g.fillStyle = '#fffaf0'; g.beginPath(); g.arc(18, i * 13, 5.4, 0, 7); g.fill(); } }); }
    }, [-170, -140, 1940, 1180]);
    const RUN = { coat: ['white', 'black', 'brindle', 'blue'], jacket: [RED, '#2c69b4', '#efe6d2', '#1f7a50'] }, TOP = ['top1', 'top2', 'top3', 'top4'];
    const topDog = (i, b, lag = 0) => Cast.dog('deco', TOP[floor(fract(b + lag) * 4) % 4], { k: 0.6, pose: { jacket: RUN.jacket[i], coat: RUN.coat[i] } });
    Film.add('B08', (g, s, sh, env) => {
        const b = beats(s), z = 1.2 - 0.13 * smooth(0, 8, b), ground = ovalGround(env);
        g.save(); g.translate(800, 450); g.rotate(-0.05 + 0.012 * b); g.scale(z, z); g.translate(-800, -450);
        show(g, ground);
        const DK = 0.5, run = (u, r, k, d) => { const [x, y, h] = lap(u, r); Cast.put(g, d, x - 7, y + 11, k, { rot: h, tint: ['#170b18', 1], alpha: 0.5 }); Cast.put(g, d, x, y, k, { rot: h }); return [x, y]; }, u0 = -0.02 + b * 0.085;
        const [hx, hy] = run(u0 + 0.088, 334, 0.5, thing('hareTop', 0.6));
        [[3, -0.138, 296], [2, -0.092, 240], [1, -0.052, 304], [0, 0, 262]].forEach(([i, du, r]) => run(u0 + du + 0.004 * sin(b * 0.9 + i * 2), r, DK, topDog(i, b, i * 0.23)));
        D.glint(g, hx, hy, 26 + 16 * pulse(b), 0.8, 0.2);
        // the aeroplane comes in over the lower left corner and leaves by the upper right one
        const f = (b - 3.2) / 5.4, h = 0.98 + 0.05 * sin(b * 0.7), X = 800 + f * 1500, Y = 450 - f * 960, K = 1.9, pl = thing('plane', 1.9);
        const sh8 = plate('b08-shadow', env, (A, q) => { q.g.filter = `blur(${5 * A.k}px)`; q.g.save(); Cast.put(q.g, thing('plane', 1.9), 0, 0, 1.55, { tint: ['#0a0a22', 1] }); q.g.restore(); }, [-380, -320, 760, 640]);
        g.save(); g.globalAlpha = 0.62; at(g, X * 0.92 - 40, Y * 0.92 + 190, 1, h, () => show(g, sh8)); g.restore();
        g.restore();
        at(g, X, Y, 1 + 0.03 * sin(b * 1.3), h, () => {
            Cast.put(g, pl, 0, 0, K);
            for (const [x, y, r] of pl.d.props) { const a = b * 9 + x; g.save(); g.translate(x * K, y * K); g.scale(1, 0.34); g.fillStyle = 'rgba(214,230,238,.2)'; g.beginPath(); g.arc(0, 0, r * K, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,244,214,.7)'; g.lineWidth = 2; g.stroke(); for (let i = 0; i < 3; i++) { const q = a + i * TAU / 3; path(g, [[0, 0], [cos(q) * r * K, sin(q) * r * K], [cos(q + 0.5) * r * K, sin(q + 0.5) * r * K]], 'rgba(255,250,232,.42)'); } g.restore(); }
            glints(g, [[120, -30, 90, 3, 2], [-200, 0, 70, 5, 2], [0, -240, 80, 4, 2]], b);
        });
        const cl = plate('b08-cloud', env, (A, q) => { const R = Motion.rng('b08-cloud'); for (const [c, dy, a] of [['#27406e', 26, 0.5], ['#6f8db0', 6, 0.42], ['#e8ecec', -14, 0.4]]) A.spray(q, (p) => { for (let i = 0; i < 16; i++) { const x = (R() - 0.5) * 760, r = 60 + 70 * R(); p.fillStyle = rad(p, x, dy + (R() - 0.5) * 60, 0, r, [[0, `rgba(0,0,0,${a})`], [0.6, `rgba(0,0,0,${a * 0.4})`], [1, 'rgba(0,0,0,0)']]); p.fillRect(x - r, -220, 2 * r, 440); } }, { color: c, grain: 0.18 }); }, [-500, -220, 1000, 440]);
        for (const [x, y, k, v] of [[1700, 60, 1.7, -190], [-300, 900, 2.1, -230], [2500, 830, 1.5, -280]]) at(g, x + v * b, y + 34 * b, k, -0.5, () => { g.globalAlpha = 0.75; show(g, cl); });
        paper(g, env);
    });

    // ==== B11 · the yacht slides in, bow first ============================================
    // Back to front: night and harbour · fireworks · sea · [the yacht: cabin with lit windows · dancing shoes ·
    // awning · she and her cleat, the lead behind her muzzle · hull with its toe rail] · bow wave · near swell.
    const deckY = (x) => 506 - 92 * (max(0, x) / 1480) ** 2.6;
    const hull = (q) => { q.moveTo(-160, deckY(0)); for (let x = 0; x <= 1486; x += 40) q.lineTo(x, deckY(x)); q.lineTo(1500, 408); q.bezierCurveTo(1452, 520, 1392, 640, 1330, 800); q.lineTo(1310, 860); q.lineTo(-160, 860); q.closePath(); };
    const strake = (d0, d1, x1 = 1486) => (q) => { q.moveTo(-160, deckY(0) + d0); for (let x = 0; x <= x1; x += 40) q.lineTo(x, deckY(x) + d0); q.lineTo(x1 + (1486 - x1) * 0, deckY(x1) + (d0 + d1) / 2); for (let x = x1; x >= 0; x -= 40) q.lineTo(x, deckY(x) + d1); q.lineTo(-160, deckY(0) + d1); q.closePath(); };
    const yachtBack = (env) => plate('b11-back', env, (A, s) => {
        const g = s.g, wall = (q) => { q.moveTo(-160, 200); q.lineTo(820, 200); q.quadraticCurveTo(872, 214, 884, 270); q.lineTo(900, 520); q.lineTo(-160, 520); q.closePath(); };
        solid(g, wall, '#d9c6a4'); A.spray(s, (q) => { q.fillStyle = lin(q, 0, 230, 0, 400, [[0, 'rgba(0,0,0,.95)'], [1, 'rgba(0,0,0,.1)']]); q.fillRect(-160, 180, 1100, 340); }, { color: '#3b3048', grain: 0.5, cut: wall }); mist(A, s, 620, 0, 890, 0, 0, 0.85, { color: '#1d2c56', cut: wall, grain: 0.5 });
        // tall lit windows, one rhythm
        for (let i = 0; i < 8; i++) { const x = -130 + i * 122, w = 78, p = (q) => { q.moveTo(x, 505); q.lineTo(x, 320); q.arc(x + w / 2, 320, w / 2, PI, 0); q.lineTo(x + w, 505); q.closePath(); }; g.save(); g.translate(0, 0); solid(g, (q) => { q.moveTo(x - 7, 508); q.lineTo(x - 7, 320); q.arc(x + w / 2, 320, w / 2 + 7, PI, 0); q.lineTo(x + w + 7, 508); q.closePath(); }, '#b87a2c'); solid(g, p, '#f0a83c'); A.spray(s, A.pool(x + w * 0.6, 350, 120, { a0: 1 }), { color: '#fff3c4', cut: p, grain: 0.3, box: [x - 10, 260, w + 20, 260] }); mist(A, s, 0, 505, 0, 400, 0.8, 0, { color: '#8a3c14', cut: p, grain: 0.5, box: [x - 10, 260, w + 20, 260] }); g.fillStyle = '#7a4a1c'; g.fillRect(x + w / 2 - 2, 284, 4, 222); g.restore(); }
        // the deck, running to the bow, warm planks
        const deck = (q) => { q.moveTo(-160, 486); q.lineTo(900, 480); q.lineTo(1470, 408); q.lineTo(1486, 416); q.lineTo(1000, 520); q.lineTo(-160, 530); q.closePath(); }; solid(g, deck, '#a8703a'); mist(A, s, 900, 0, 1450, 0, 0, 0.6, { color: '#f3dcab', cut: deck, grain: 0.5 });
        g.strokeStyle = 'rgba(60,28,14,.55)'; g.lineWidth = 1.4; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(-160, 490 + i * 6); g.lineTo(900, 484 + i * 6); g.lineTo(1470, 409 + i * 2); g.stroke(); }
        // the upper deck, stepped, with a ribbon of windows, and the foot of the funnel
        const up = (q) => { q.moveTo(-160, 66); q.lineTo(560, 66); q.quadraticCurveTo(622, 78, 640, 200); q.lineTo(-160, 200); q.closePath(); }; solid(g, up, '#f3e6ca'); mist(A, s, 0, 205, 0, 110, 0.75, 0, { color: '#6a5a72', cut: up, grain: 0.5 }); mist(A, s, 470, 0, 640, 0, 0, 0.8, { color: '#2a3c6a', cut: up, grain: 0.5 });
        for (let i = 0; i < 9; i++) { const x = -140 + i * 80; g.fillStyle = i % 3 ? '#16264e' : '#ffd98a'; g.beginPath(); g.roundRect(x, 104, 58, 46, 12); g.fill(); g.strokeStyle = '#d9a13a'; g.lineWidth = 3; g.stroke(); }
        const top = (q) => { q.moveTo(-160, -60); q.lineTo(330, -60); q.quadraticCurveTo(380, -10, 384, 66); q.lineTo(-160, 66); q.closePath(); }; solid(g, top, '#e9dabb'); mist(A, s, 0, 70, 0, -10, 0.7, 0, { color: '#5f5a78', cut: top, grain: 0.5 }); mist(A, s, 260, 0, 384, 0, 0, 0.8, { color: '#2a3c6a', cut: top, grain: 0.5 });
        for (const [y, x1] of [[62, 584], [194, 660]]) { g.fillStyle = '#e6ab41'; g.beginPath(); g.roundRect(-170, y, x1 + 170, 9, 5); g.fill(); g.fillStyle = '#fff0c4'; g.fillRect(-170, y + 1.4, x1 + 162, 1.8); }
    }, [-170, -60, 1700, 660]);
    const yachtHull = (env) => plate('b11-hull', env, (A, s) => {
        const g = s.g; solid(g, hull, '#efe1c4');
        mist(A, s, 0, 560, 0, 830, 0, 1, { color: '#3c4a78', cut: hull, grain: 0.6 }); mist(A, s, 0, 690, 0, 850, 0, 0.95, { color: '#0c1638', cut: hull, grain: 0.5 }); mist(A, s, 1180, 460, 1440, 560, 0, 0.75, { color: '#fffdf4', cut: hull, grain: 0.35 }); mist(A, s, 1310, 700, 1440, 640, 0, 0.6, { color: '#6f8db0', cut: hull, grain: 0.6 });
        A.spray(s, A.edge(strake(54, 300), 40, [0, -1], 0.8), { color: '#6b4a3c', grain: 0.6, cut: hull });
        solid(g, strake(34, 54), '#c98a34'); solid(g, strake(36, 42), '#ffe6a6'); solid(g, strake(62, 67), '#e6ab41'); solid(g, strake(74, 77, 1440), '#c98a34');
        // the toe rail, in front of the feet
        solid(g, strake(-9, 3), '#e6ab41'); solid(g, strake(-8, -5.4), '#fff3cc'); solid(g, strake(2, 7), '#6b3c12');
        // round ports with the ball inside
        for (let i = 0; i < 9; i++) { const x = 40 + i * 132, y = deckY(x) + 132, r = 25; g.fillStyle = '#6b3c12'; g.beginPath(); g.arc(x + 1, y + 3, r + 7, 0, 7); g.fill(); g.fillStyle = lin(g, x, y - r, x, y + r, [[0, '#fff0c4'], [0.5, '#e6ab41'], [1, '#8a5a26']]); g.beginPath(); g.arc(x, y, r + 6, 0, 7); g.fill(); g.fillStyle = rad(g, x + 5, y - 6, 0, r * 1.3, [[0, '#fff6d2'], [0.5, '#ffc65a'], [1, '#a34d17']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
        // three wings of gold at the bow, thinning backwards
        for (let i = 0; i < 4; i++) { const y = 508 + i * 26, x = 1424 - i * 11; g.fillStyle = lin(g, x - 330 + i * 40, 0, x, 0, [[0, 'rgba(230,171,65,0)'], [0.5, '#c98a34'], [1, '#ffe6a6']]); g.beginPath(); g.moveTo(x, y); g.lineTo(x - 330 + i * 40, y + 30); g.lineTo(x - 3, y + 8); g.fill(); }
        mist(A, s, 0, 806, 0, 770, 1, 0, { color: '#0b1838', cut: hull, grain: 0.4 });
    }, [-170, 380, 1700, 480]);
    const yachtAwning = (env) => plate('b11-awning', env, (A, s) => {
        const g = s.g, roof = (q) => { q.moveTo(-160, 208); q.lineTo(930, 208); q.quadraticCurveTo(990, 214, 1004, 246); q.lineTo(-160, 246); q.closePath(); }; solid(g, roof, '#f8ecd2'); mist(A, s, 0, 214, 0, 250, 0, 0.75, { color: '#7a6a80', cut: roof, grain: 0.4 });
        for (let i = 0; i < 15; i++) { const x = -160 + i * 78, p = (q) => { q.moveTo(x, 242); q.lineTo(x + 78, 242); q.lineTo(x + 78, 270); q.quadraticCurveTo(x + 39, 304, x, 270); q.closePath(); }; if (x > 960) break; solid(g, p, i % 2 ? '#1a2d5e' : '#f8ecd2'); mist(A, s, 0, 300, 0, 246, 0.6, 0, { color: '#0c1638', cut: p, grain: 0.4, box: [x - 4, 238, 86, 70] }); g.strokeStyle = '#e6ab41'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 270); g.quadraticCurveTo(x + 39, 304, x + 78, 270); g.stroke(); }
        g.fillStyle = '#e6ab41'; g.fillRect(-160, 240, 1164, 5); for (const x of [92, 520, 948]) { g.fillStyle = lin(g, x, 0, x + 13, 0, [[0, '#0a1022'], [0.35, '#6f8db0'], [0.55, '#fffaf0'], [0.75, '#8a5f2c'], [1, '#1d1016']]); g.fillRect(x, 262, 13, 246); }
        for (let i = 0; i < 12; i++) { const x = -120 + i * 92; A.spray(s, A.pool(x, 306, 34, { a0: 0.7 }), { color: '#ffd27a', grain: 0.4, box: [x - 36, 270, 72, 72] }); g.fillStyle = '#fff6dc'; g.beginPath(); g.arc(x, 306, 6, 0, 7); g.fill(); }
    }, [-170, 190, 1200, 340]);
    const seaNight = (env) => plate('b11-sea', env, (A, s) => {
        night(s, INK, '#24507c', 0, 640); const g = s.g, R = Motion.rng('b11');
        // the harbour: a low skyline in setbacks, far
        for (let i = 0; i < 44; i++) { const x = -40 + i * 39, h = 24 + 92 * R() * (0.35 + 0.65 * abs(sin(i * 0.55))), w = 24 + 26 * R(); g.fillStyle = mix('#0d1a3c', '#1c3764', R()); g.fillRect(x, 640 - h, w, h + 4); g.fillRect(x + w * 0.3, 640 - h - 16 * R(), w * 0.4, 20); g.fillStyle = '#ffd27a'; for (let j = 0; j < 7; j++) if (R() < 0.6) { g.globalAlpha = 0.4 + 0.5 * R(); g.fillRect(x + 3 + R() * (w - 8), 640 - h + 6 + R() * (h - 8), 2.6, 3.6); } g.globalAlpha = 1; }
        const sea = (q) => q.rect(-60, 640, 1720, 320); solid(g, sea, '#0b1838'); mist(A, s, 0, 640, 0, 800, 0.8, 0, { color: '#2f6d80', cut: sea, grain: 0.6 });
        for (let i = 0; i < 210; i++) { const y = 646 + 250 * R() ** 1.5, d = (y - 640) / 260, x = R() * 1700 - 50, w = (18 + 150 * d) * (0.4 + R()), c = R(); g.globalAlpha = 0.15 + 0.4 * R(); g.fillStyle = c < 0.5 ? '#4f86a0' : c < 0.8 ? '#071028' : '#e8c27a'; g.beginPath(); g.ellipse(x, y, w, 1 + 3.4 * d, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    });
    // one flower of a firework: rays drawn out, each with its head of light
    function flower(g, x, y, R, u, c, n = 26, seed = 1) {
        if (u < 0 || u > 1) return; const e = 1 - (1 - u) ** 3, a = (1 - u) ** 0.7;
        g.save(); g.translate(x, y); g.globalCompositeOperation = 'screen'; for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const h = (i + j * 0.33) / n * TAU + seed, r1 = R * e * [1, 0.72, 0.42][j], r0 = r1 * (0.35 + 0.55 * u), fall = 60 * u * u, p = [cos(h) * r1, sin(h) * r1 + fall], q = [cos(h) * r0, sin(h) * r0 + fall * 0.5]; g.globalAlpha = a * [1, 0.85, 0.7][j]; g.strokeStyle = lin(g, q[0], q[1], p[0], p[1], [[0, rgba(c, 0)], [1, j === 1 ? '#fff6dc' : c]]); g.lineWidth = 3.4 - j * 0.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke(); g.fillStyle = '#fffdf4'; g.beginPath(); g.arc(p[0], p[1], 2.6 * (1 - u * 0.5), 0, 7); g.fill(); }
        g.restore();
    }
    // feet that dance: two pairs, each on its own half of the beat, up on the beat and down after it
    const dancers = (g, b, list) => { for (const [n, x, y, k, f, lag] of list) { const u = fract(b + lag), up = sin(clamp(u * 1.9) * PI), side = floor(b + lag) % 2 ? 1 : -1; Cast.put(g, Cast.dog('deco', n, { k: 1 }), x + side * 9 * (1 - (1 - clamp(u * 2.4)) ** 2), y - 17 * up, k, { flip: f < 0, rot: -0.07 * f * up }); } };
    Film.add('B11', (g, s, sh, env) => {
        const b = beats(s), x0 = -1040 * (1 - out(-0.5, 2, b)) + 22 * (b - 2), bob = 5 * sin(b * 1.4), pose = b < 2.9 ? 'stand' : b < 3.12 ? between('stand', 'sit', 0.36) : b < 3.34 ? between('stand', 'sit', 0.76) : 'sit';
        show(g, seaNight(env), -8 * b, 0);
        [[1010, 190, 290, 0, '#ffcf6a'], [1380, 250, 260, 1, '#9ad2e0'], [820, 110, 260, 2, '#ffe2a0'], [1330, 190, 330, 3, '#ffb04a'], [960, 200, 270, 4, '#ffcf6a']].forEach(([x, y, r, n, c], i) => { const u = (b - n + 0.12) / 2.1; flower(g, x, y, r, u, c, 24 + i * 2, i); glow(g, env, x, y, r * 1.9, 0.95 * hit(b, n - 0.1, 1.5), '#ffd27a'); flower(g, x, y, r * 0.52, u * 1.1, '#fff6dc', 14, i + 9); });
        // what the sky throws on the water
        for (let i = 0; i < 5; i++) { const a = hit(b, i, 1.6) * 0.6; for (let j = 0; j < 9; j++) { g.globalAlpha = a * (1 - j / 10); g.fillStyle = '#ffd58a'; g.beginPath(); g.ellipse([1010, 1330, 760, 1240, 980][i] + 30 * sin(j * 2 + b * 3), 652 + j * 15, 70 - j * 4, 2.6, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
        g.save(); g.translate(x0, bob);
        show(g, yachtBack(env));
        dancers(g, b, [['shoeOxford', 60, 502, 0.98, 1, 0.5], ['shoeHeel', 210, 504, 0.98, -1, 0], ['shoeSpat', 330, 503, 0.98, 1, 0.5], ['shoeHeel', 452, 504, 0.98, 1, 0], ['shoeOxford', 600, 500, 0.98, -1, 0], ['shoeHeel', 700, 501, 0.98, -1, 0.5], ['shoeSpat', 836, 499, 0.98, -1, 0]]);
        show(g, yachtAwning(env));
        // she, tied: the cleat is ahead of her, at the bow
        const X = 1130, Y = deckY(X) - 2, k = 1.22, d = dog(pose, { k: 1.3 }), n = throat(d, X, Y, k), cl = [1376, deckY(1376) - 8];
        Cast.shadow(g, d, X, Y, k, { lean: -0.5, lay: 0.06, alpha: 0.5 });
        g.fillStyle = '#6b3c12'; g.beginPath(); g.roundRect(cl[0] - 13, cl[1] - 26, 26, 30, 5); g.fill(); g.fillStyle = lin(g, 0, cl[1] - 44, 0, cl[1] - 18, [[0, '#fff3c8'], [0.45, '#e6ab41'], [1, '#6b3c12']]); g.beginPath(); g.moveTo(cl[0] - 58, cl[1] - 38); g.quadraticCurveTo(cl[0], cl[1] - 22, cl[0] + 58, cl[1] - 38); g.quadraticCurveTo(cl[0] + 40, cl[1] - 14, cl[0], cl[1] - 14); g.quadraticCurveTo(cl[0] - 40, cl[1] - 14, cl[0] - 58, cl[1] - 38); g.fill();
        Cast.put(g, d, X, Y, k); band(g, d, X, Y, k, 1, true); lead(g, n, [cl[0], cl[1] - 20], 46 + 10 * sin(b * 2.4), 6);
        for (let i = 0; i < 3; i++) { g.strokeStyle = i % 2 ? '#d9a066' : '#5a2c18'; g.lineWidth = 6; g.beginPath(); g.moveTo(cl[0] - 12 + i * 8, cl[1] - 26); g.lineTo(cl[0] - 4 + i * 8, cl[1] - 8); g.stroke(); }
        show(g, yachtHull(env));
        g.restore();
        // the water she pushes: its own light under the hull, and the wave at the stem
        g.fillStyle = lin(g, 0, 780, 0, 900, [[0, 'rgba(11,24,56,0)'], [0.16, '#0c1c42'], [1, '#050a1c']]); g.fillRect(0, 780, 1600, 120);
        const R = Motion.rng('b11-wave'); for (let i = 0; i < 70; i++) { const u = R(), x = (R() * 1700 + b * 60 * (0.5 + u)) % 1700 - 50, y = 796 + 100 * u; g.globalAlpha = 0.2 + 0.5 * R(); g.fillStyle = i % 3 ? '#e8c27a' : '#6fa6b8'; g.beginPath(); g.ellipse(x, y + 3 * sin(b * 3 + i), 20 + 90 * u, 1.2 + 2.4 * u, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
        const wv = plate('b11-wave', env, (A, q) => { const P = Motion.rng('w'); for (const [c, dy, a] of [['#2f6d80', 10, 0.9], ['#a9c9d0', 0, 0.8], ['#fffaf0', -8, 0.8]]) A.spray(q, (p) => { for (let i = 0; i < 44; i++) { const u = i / 44, x = 520 * (1 - u) - 10, y = -92 * u ** 2.2 + 20 * (P() - 0.5) + dy, r = 16 + 40 * (1 - abs(u - 0.6)); p.fillStyle = rad(p, x, y, 0, r, [[0, `rgba(0,0,0,${a * 0.5})`], [1, 'rgba(0,0,0,0)']]); p.fillRect(x - r, y - r, 2 * r, 2 * r); } }, { color: c, grain: 0.95 }); }, [-80, -190, 660, 260]);
        at(g, x0 + 1312, 812 + bob * 0.4, 1, 0, () => { g.save(); g.scale(-1, 1); show(g, wv); g.restore(); g.save(); g.scale(0.62, 0.8); show(g, wv, -60, 0); g.restore(); });
        paper(g, env);
    });

    // ==== B12 · the vault ==================================================================
    // Back to front: the gold inside (cups on three shelves, its blaze) · the steel wall round the opening ·
    // the door on its hinge at the left, with her reflection · the light on the floor · she, tied, at the right.
    const VA = { x: 760, y: 396, r: 322 };
    const vaultIn = (env) => plate('b12-in', env, (A, s) => {
        const g = s.g; g.fillStyle = '#2a1409'; g.fillRect(s.x, s.y, s.w, s.h);
        A.spray(s, (q) => { q.fillStyle = rad(q, 380, 330, 0, 400, [[0, 'rgba(0,0,0,1)'], [0.5, 'rgba(0,0,0,.75)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(0, 0, 760, 760); }, { color: '#e08a24', grain: 0.4 }); A.spray(s, (q) => { q.fillStyle = rad(q, 380, 300, 0, 250, [[0, 'rgba(0,0,0,1)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(0, 0, 760, 760); }, { color: '#fff0bc', grain: 0.4 });
        for (let i = 0; i < 24; i++) { const h = i / 24 * TAU; g.globalAlpha = 0.22; path(g, [[380, 300], [380 + cos(h) * 600, 300 + sin(h) * 600], [380 + cos(h + 0.13) * 600, 300 + sin(h + 0.13) * 600]], '#fff6d4'); } g.globalAlpha = 1;
        const shelf = (y, d) => { g.fillStyle = lin(g, 0, y, 0, y + d, [[0, '#fff0c4'], [0.2, '#d9952f'], [1, '#5a2d14']]); g.fillRect(0, y, 760, d); }, cup = (x, y, k) => { shade(g, x, y, 60 * k, 12 * k, 0.7, '50,20,6'); Cast.put(g, thing('cup', 1.5), x, y, k); };
        shelf(286, 12); for (const x of [150, 240, 520, 610]) cup(x, 287, 0.62); cup(380, 287, 1); shelf(476, 16); for (const x of [96, 215, 545, 664]) cup(x, 478, 0.82); for (const x of [312, 448]) cup(x, 478, 0.68); shelf(690, 70); for (const x of [150, 610]) cup(x, 694, 1.02); for (const x of [270, 490]) cup(x, 694, 1.18); cup(380, 694, 1.5);
    }, [0, 0, 760, 760]);
    const vaultWall = (env) => plate('b12-wall', env, (A, s) => {
        const g = s.g, { x, y, r } = VA; g.fillStyle = '#101d40'; g.fillRect(-50, -50, 1700, 1000);
        // upright plates of steel, cut and sprayed; two bands of brass
        for (let i = 0; i < 17; i++) { const u = x + (i - 8) * 118 - 59, p = (q) => q.rect(u, -50, 118, 800); mist(A, s, u, 0, u + 118, 0, 0.75, 0, { color: '#4a6c94', cut: p, grain: 0.55, box: [u, -50, 118, 800] }); g.fillStyle = '#060b1c'; g.fillRect(u - 1.5, -50, 3, 800); for (let j = 0; j < 7; j++) { const v = 34 + j * 112; g.fillStyle = '#060b1c'; g.beginPath(); g.arc(u + 13, v + 2, 5, 0, 7); g.fill(); g.fillStyle = '#9fb4c4'; g.beginPath(); g.arc(u + 12, v, 4, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(u + 13, v - 1.4, 1.3, 0, 7); g.fill(); } }
        mist(A, s, 0, -50, 0, 330, 0.85, 0, { color: INK, grain: 0.5 }); A.spray(s, (q) => { q.fillStyle = rad(q, x, y, r, 760, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.8)']]); q.fillRect(-50, -50, 1700, 1000); }, { color: '#060b1e', grain: 0.5 });
        // the floor: black marble with a long polish
        g.fillStyle = '#0a1128'; g.fillRect(-50, 752, 1700, 250); mist(A, s, 0, 752, 0, 860, 0.7, 0, { color: '#3e6b90', cut: (q) => q.rect(-50, 752, 1700, 250), grain: 0.5 }); g.fillStyle = '#e6ab41'; g.fillRect(-50, 744, 1700, 5); g.fillStyle = '#fff0c4'; g.fillRect(-50, 744, 1700, 1.6); g.fillStyle = '#060b1c'; g.fillRect(-50, 749, 1700, 5);
        // the frame: four stepped rings
        for (const [e, a, c] of [[74, '#0a1230', '#6f93b4'], [54, '#8a5a26', '#ffe2a0'], [46, '#0c1636', '#a9c0d0'], [16, '#2a1409', '#f0cd8a']]) { g.fillStyle = lin(g, x + 200, y - r, x - 200, y + r, [[0, c], [0.45, mix(c, a, 0.6)], [1, a]]); g.beginPath(); g.arc(x, y, r + e, 0, 7); g.fill(); }
        for (let i = 0; i < 24; i++) { const h = (i + 0.5) / 24 * TAU, u = x + cos(h) * (r + 31), v = y + sin(h) * (r + 31); g.fillStyle = '#050a1a'; g.beginPath(); g.arc(u - 1, v + 2, 8, 0, 7); g.fill(); g.fillStyle = rad(g, u + 2, v - 3, 0, 9, [[0, '#ffffff'], [0.4, '#b9ccd4'], [1, '#2a4468']]); g.beginPath(); g.arc(u, v, 6.6, 0, 7); g.fill(); }
        g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalCompositeOperation = 'source-over';
    });
    // A disc on a hinge: its left edge at (hx, y), radius r, opened by `a` towards us. The picture c
    // (square) is laid in upright strips, each at its own depth; the rim behind it gives the thickness.
    function swing(g, c, hx, y, r, a, thick = 52) {
        const F = 1900, ca = cos(a), sa = sin(a), P = (u, v, d = 0) => { const X = u * ca + d * sa, Z = u * sa - d * ca, q = F / (F - Z); return [hx + X * q + (hx - 800) * (q - 1), y + v * q + (y - 420) * (q - 1), q]; };
        const oval = (d) => Array.from({ length: 48 }, (_, i) => { const h = i / 48 * TAU; return P(r + cos(h) * r, sin(h) * r, d); });
        if (a > 0.02) for (let i = 14; i >= 0; i--) { const u = i / 14, v = abs(u - 0.5) * 2; path(g, oval(thick * u), i === 14 ? '#1a2c50' : i === 4 || i === 10 ? '#e6ab41' : mix('#dfe8ea', '#22385e', 0.35 + 0.65 * v)); }
        const N = 150, w = c.width / N; for (let i = 0; i < N; i++) { const u0 = i / N * 2 * r, u1 = (i + 1) / N * 2 * r, A0 = P(u0, -r), B0 = P(u0, r), A1 = P(u1, -r); if (A1[0] - A0[0] < 0.05) continue; g.drawImage(c, i * w, 0, w, c.height, A0[0] - 0.4, A0[1], A1[0] - A0[0] + 0.8, B0[1] - A0[1]); }
        return P;
    }
    const work = new Map(), scratch = (name, w, h) => { let c = work.get(name); if (!c || c.width !== w || c.height !== h) { c = document.createElement('canvas'); c.width = w; c.height = h; work.set(name, c); } const g = c.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.filter = 'none'; g.clearRect(0, 0, w, h); return [c, g]; };
    Film.add('B12', (g, s, sh, env) => {
        const b = beats(s), a = 1.3 * (1 - (1 - clamp((b - 0.85) / 1.9)) ** 2.4), open = clamp(a / 1.3), { x, y, r } = VA, z = lerp(1, 1.075, smooth(-0.4, 0.95, b)) - 0.065 * out(0.8, 4, b) + 0.012 * hit(b, 0.85, 7);
        g.save(); g.translate(800, 450); g.scale(z, z); g.translate(-800, -450);
        g.save(); g.beginPath(); g.arc(x, y, r + 2, 0, 7); g.clip(); at(g, x - 380 + 26 * (1 - open), y - 380, 1, 0, () => show(g, vaultIn(env))); g.fillStyle = `rgba(10,8,20,${0.55 * (1 - open)})`; g.fillRect(x - r, y - r, 2 * r, 2 * r); glints(g, [[x + 6, y - 150, 90, 1.6, 2], [x - 116, y + 90, 80, 2, 2], [x + 120, y + 92, 90, 3, 2], [x + 4, y + 60, 120, 3.4, 2]], b); g.restore();
        show(g, vaultWall(env));
        // the blaze: out through the opening, over the floor and on to her
        glow(g, env, x + 40, y, 620, 0.75 * open + 0.12 * pulse(b) * open, '#ffc45e'); glow(g, env, x + 90, 800, 760, 0.8 * open, '#ffb04a', 120);
        // the door's face: polished plate, she in it, the hand wheel over her, turning
        const px = Math.round(2 * r * env.k), [c, q] = scratch('b12', px, px), K = r / 103, k0 = env.k; q.setTransform(k0, 0, 0, k0, r * k0, r * k0);
        Cast.put(q, thing('vaultDoor', 4.4, { wheel: 0 }), 0, 0, K); const you = dog('stand', { k: 1.3 });
        q.globalCompositeOperation = 'source-atop'; q.save(); q.beginPath(); q.arc(0, 0, 0.87 * r, 0, 7); q.clip(); q.globalAlpha = 0.86; Cast.put(q, you, 36 - 70 * open, 262, 1.62, { flip: true, asis: 1, tint: ['#8fb4cc', 0.24] }); q.restore(); q.globalCompositeOperation = 'source-over'; q.globalAlpha = 1;
        const turn = 4.4 * smooth(-0.8, 1, b); q.save(); q.rotate(turn); Cast.put(q, thing('vaultWheel', 3.2), 0, 0, K * 0.56); q.restore();
        // a band of light slides over the steel as the wheel turns
        const v = lerp(-1.5, 1.7, (b + 0.35) / 1.5); if (v < 1.7) { q.save(); q.globalCompositeOperation = 'source-atop'; q.rotate(-0.5); q.fillStyle = lin(q, (v - 0.3) * r, 0, (v + 0.3) * r, 0, [[0, 'rgba(255,255,255,0)'], [0.4, 'rgba(255,253,244,.5)'], [0.5, 'rgba(255,255,255,.75)'], [0.6, 'rgba(255,253,244,.5)'], [1, 'rgba(255,255,255,0)']]); q.fillRect((v - 0.3) * r, -1.2 * r, 0.6 * r, 2.4 * r); q.restore(); }
        shade(g, x - r - 40, y + 30, 210, 420, 0.55 * open); swing(g, c, x - r, y, r, a);
        // she, at the right, looking at it
        const X = 1296, Y = 846, k = 1.3, n = collar(you, X, Y, k, -1); shade(g, X + 40 * open, Y + 2, 240, 20, 0.75); Cast.shadow(g, you, X, Y, k, { flip: true, lean: 0.7 * open, lay: 0.1, alpha: 0.5 * open });
        lead(g, n, [1500, -60], 0, 7); Cast.put(g, you, X, Y, k, { flip: true, tint: ['#0c1434', 0.42] }); if (open > 0.02) { g.save(); g.globalAlpha = open; Cast.put(g, you, X, Y, k, { flip: true, mul: ['#ffdca4', 0.6] }); g.restore(); } band(g, you, X, Y, k, -1);
        g.restore(); flash(g, 0.35 * hit(b, 1.5, 4) * open, '#fff0c0'); paper(g, env);
    });

    // ==== B13 · on wax =====================================================================
    // Back to front: night with rings of sound · platter · the record (grooves, sheen, turning label) · dogs in
    // the groove, each with its shadow · the arm of chrome, the hare on its head, over everything.
    const REC = { x: 770, y: 540, rx: 830, ry: 372 }, onWax = (h, q) => [REC.x + cos(h) * REC.rx * q, REC.y + sin(h) * REC.ry * q];
    const wax = (env) => plate('b13-wax', env, (A, s, box) => {
        const { x: X, y: Y, rx, ry } = REC, g = s.g; g.fillStyle = '#050914'; g.beginPath(); g.ellipse(X, Y + 46, rx + 44, ry + 26, 0, 0, 7); g.fill();
        g.fillStyle = lin(g, X - rx, 0, X + rx, 0, [[0, '#1d2c4e'], [0.2, '#dfe8ea'], [0.34, '#22385e'], [0.6, '#0a1228'], [0.8, '#f0cd8a'], [1, '#5a2d14']]); g.beginPath(); g.ellipse(X, Y + 32, rx + 30, ry + 18, 0, 0, 7); g.fill(); for (let i = 0; i < 150; i++) { const h = i / 150 * TAU; if (sin(h) < -0.1) continue; g.fillStyle = 'rgba(5,9,20,.8)'; g.save(); g.translate(X + cos(h) * (rx + 24), Y + 34 + sin(h) * (ry + 14)); g.fillRect(-4 * abs(sin(h)) - 1, -5, 8 * abs(sin(h)) + 2, 9); g.restore(); }
        g.fillStyle = '#e6ab41'; g.beginPath(); g.ellipse(X, Y + 13, rx + 3, ry + 2, 0, 0, 7); g.fill(); g.fillStyle = '#04070f'; g.beginPath(); g.ellipse(X, Y + 9, rx + 2, ry + 1, 0, 0, 7); g.fill();
        A.per(s, box, (x, y, o, ix, iy) => {
            const u = (x - X) / rx, v = (y - Y) / ry, q = hypot(u, v); if (q > 1.001) return 0; const h = atan2(v, u), e = A.dot(ix, iy, 13) - 0.5, near = 0.5 + 0.5 * v;
            // two wedges of light lie across the grooves, one cold and one warm
            const w1 = max(0, cos(h + 0.95)) ** 26 + max(0, cos(h + 0.95 + PI)) ** 26, w2 = max(0, cos(h + 0.52)) ** 90 + max(0, cos(h + 0.52 + PI)) ** 90;
            const tr = floor(q * 26), gv = 0.5 + 0.5 * sin(q * 26 * TAU * (5 + near)), gap = fract(q * 26) < 0.07 ? 1 : 0, run = q > 0.7 && q < 0.86 ? 1 : 0; let t = 0.05 + 0.07 * near + 0.045 * gv * (0.4 + near) + 0.05 * hashy(tr) + e * 0.05; t += (w1 * 0.5 + w2 * 0.7) * (0.6 + 0.4 * gv); if (gap) t *= 0.5; if (q > 0.985) t += 0.35;
            // the wide groove they run in: a valley, its near side lit
            if (run) { const f = (q - 0.7) / 0.16, m = lerp(1 - f, f, smooth(-0.3, 0.3, v)); t = t * 0.6 + 0.1 + 0.26 * smooth(0.35, 1, m) * (0.5 + 0.5 * near) - 0.05; }
            const c = clamp(t); o[0] = 7 + 215 * c * (0.82 + 0.3 * w2); o[1] = 10 + 216 * c * 0.95; o[2] = 24 + 214 * c; if (run) { o[0] += 46 * t; o[1] += 22 * t; } return clamp((1.001 - q) * 500);
        }, 3);
        for (const q of [0.7, 0.86]) { g.strokeStyle = q > 0.8 ? 'rgba(255,226,160,.75)' : 'rgba(230,171,65,.5)'; g.lineWidth = q > 0.8 ? 3 : 2; g.beginPath(); g.ellipse(X, Y, rx * q, ry * q, 0, 0, 7); g.stroke(); }
    }, [-120, 110, 1840, 900]);
    const hashy = (i) => D.hash(i, 3, 7) - 0.5;
    const label = (env) => plate('b13-label', env, (A, s) => {
        const g = s.g, disc = (r) => (q) => q.arc(0, 0, r, 0, 7); solid(g, disc(268), '#c98a34'); for (let i = 0; i < 32; i++) { const h = i / 32 * TAU; path(g, [[0, 0], [cos(h) * 262, sin(h) * 262], [cos(h + TAU / 64) * 262, sin(h + TAU / 64) * 262]], i % 4 ? '#f3d08a' : '#fff0c4'); } A.spray(s, (q) => { q.fillStyle = rad(q, 0, 0, 60, 268, [[0, 'rgba(0,0,0,.65)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(-270, -270, 540, 540); }, { color: '#8a3c14', cut: disc(262), grain: 0.5 });
        g.lineWidth = 7; g.strokeStyle = '#16264e'; g.beginPath(); g.arc(0, 0, 236, 0, 7); g.stroke(); solid(g, disc(108), '#16264e'); g.lineWidth = 4; g.strokeStyle = '#e6ab41'; g.beginPath(); g.arc(0, 0, 100, 0, 7); g.stroke();
        for (let i = 0; i < 8; i++) { const h = i / 8 * TAU, R1 = i % 2 ? 62 : 92; path(g, [[cos(h) * R1, sin(h) * R1], [cos(h + 0.3) * 24, sin(h + 0.3) * 24], [0, 0]], '#f8dc9a'); path(g, [[cos(h) * R1, sin(h) * R1], [cos(h - 0.3) * 24, sin(h - 0.3) * 24], [0, 0]], '#a86a28'); }
    }, [-270, -270, 540, 540]);
    const tonearm = (env) => plate('b13-arm', env, (A, s) => {
        const base = [1494, 176], tip = [1382, 552], g = s.g, pts = Galga.open([[1520, -60, 15], [1512, 60, 15], [1500, 150, 15], [1492, 260, 14], [1470, 380, 13], [1420, 486, 12], [1392, 536, 12]], 14);
        A.spray(s, (q) => { q.filter = `blur(${10 * A.k}px)`; q.strokeStyle = '#000'; q.lineWidth = 26; q.beginPath(); pts.forEach((p, i) => (i ? q.lineTo(p[0] - 50, p[1] + 46) : q.moveTo(p[0] - 50, p[1] + 46))); q.stroke(); }, { color: '#02040c', alpha: 0.5, grain: 0.4 });
        D.tube(A, s, pts, { wave: 0.03 });
        // the head shell, a slab of chrome with its needle
        const sh = [[1420, 480], [1438, 498], [1414, 566], [1368, 622], [1338, 634], [1330, 616], [1352, 560], [1396, 494]]; g.fillStyle = '#050914'; g.beginPath(); poly(sh.map(([x, y]) => [x - 2, y + 7]))(g); g.fill(); solid(g, poly(sh), '#c9d6da'); mist(A, s, 1360, 640, 1420, 520, 0.95, 0, { color: '#1d3358', cut: poly(sh), grain: 0.4 }); path(g, [[1346, 622], [1337, 652], [1360, 620]], '#fff0c4'); path(g, [[1424, 492], [1432, 500], [1408, 562], [1364, 614], [1352, 616], [1398, 556]], '#ffffff', 0.55);
    }, [1240, -50, 400, 760]);
    Film.add('B13', (g, s, sh, env) => {
        const b = beats(s), down = arrive(b, 1, 1.1, 0.02), z = 1.02 + 0.075 * out(-0.5, 4.5, b);
        const bg = plate('b13-bg', env, (A, q) => { night(q, INK, '#1a3462'); for (let i = 0; i < 6; i++) { const R = 330 + i * 150; A.spray(q, (p) => { p.fillStyle = rad(p, 770, 330, R - 90, R, [[0, 'rgba(0,0,0,0)'], [1, 'rgba(0,0,0,.42)']]); p.beginPath(); p.arc(770, 330, R, 0, 7); p.fill(); }, { color: i % 2 ? '#8a5a26' : '#3e6b90', grain: 0.6 }); } mist(A, q, 0, 0, 0, 260, 0.6, 0, { color: INK, grain: 0.5 }); });
        g.save(); g.translate(800, 450); g.scale(z, z); g.translate(-800, -450); show(g, bg);
        // sound: a ring of gold leaves the record on every beat
        for (let i = 0; i < 4; i++) { const u = (b - i + 0.02) / 1.6; if (u < 0 || u > 1) continue; g.save(); g.globalAlpha = 0.7 * (1 - u); g.strokeStyle = '#ffd27a'; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.arc(770, 330, 300 + 560 * u, PI, TAU); g.stroke(); g.restore(); }
        show(g, wax(env));
        g.save(); g.translate(REC.x, REC.y); g.scale(1, REC.ry / REC.rx); g.rotate(b * 1.15); const L = label(env), kl = 0.3 * REC.rx / 268; g.scale(kl, kl); show(g, L); g.restore();
        g.fillStyle = '#050914'; g.beginPath(); g.ellipse(REC.x, REC.y + 1, 13, 7, 0, 0, 7); g.fill(); g.fillStyle = lin(g, REC.x - 8, 0, REC.x + 8, 0, [[0, '#2a4468'], [0.5, '#fffaf0'], [1, '#8a5f2c']]); g.fillRect(REC.x - 7, REC.y - 24, 14, 24); g.beginPath(); g.ellipse(REC.x, REC.y - 24, 7, 4, 0, 0, 7); g.fill();
        // light caught on the wax goes round with it
        g.save(); g.translate(REC.x, REC.y); g.scale(1, REC.ry / REC.rx); const R = Motion.rng('b13-spark'); for (let i = 0; i < 46; i++) { const q = 0.36 + 0.6 * R(), h = R() * TAU + b * 1.15, l = 0.05 + 0.16 * R(); g.globalAlpha = 0.14 + 0.4 * R(); g.strokeStyle = i % 3 ? '#a9c9d8' : '#ffd99a'; g.lineWidth = 1.4 + 2 * R(); g.beginPath(); g.arc(0, 0, q * REC.rx, h, h + l); g.stroke(); } g.restore();
        // the four in the groove: the first is the nearest to the hare
        [[3, 2.62], [2, 2.13], [1, 1.66], [0, 1.17]].forEach(([i, h0]) => { const h = h0 - 0.02 * b + 0.025 * sin(b * 0.8 + i * 1.9), [x, y] = onWax(h, 0.8), [x2, y2] = onWax(h - 0.05, 0.8), k = 0.92 * (0.62 + 0.38 * sin(h)), d = dog(Cast.gallop(sh.t, i * 0.27), { k: 1, number: i + 1, coat: RUN.coat[i] }), rot = atan2(y2 - y, x2 - x) * 0.62; g.save(); g.translate(x, y); g.rotate(rot); Cast.shadow(g, d, 0, 0, k, { lean: -0.5, lay: 0.22, alpha: 0.75, color: '#02040c' }); g.restore(); Cast.put(g, d, x, y, k, { rot }); });
        // the arm comes down on the beat, and the hare with it
        g.save(); g.translate(1512, 30); g.rotate(-0.16 * (1 - down) + 0.004 * pulse(b, 4)); g.translate(-1512, -30 - 40 * (1 - down)); show(g, tonearm(env)); const hr = thing('hareSide', 1.1, { arm: 0 }); Cast.put(g, hr, 1392, 500, 1.05, { rot: -0.3 }); g.restore();
        if (b > 1) { const u = (b - 1) / 0.8; if (u < 1) { g.save(); g.globalAlpha = 0.8 * (1 - u); g.strokeStyle = '#fff0c4'; g.lineWidth = 5 * (1 - u) + 1; g.beginPath(); g.ellipse(1337, 652, 30 + 170 * u, 13 + 74 * u, 0, 0, 7); g.stroke(); g.restore(); } } glints(g, [[1337, 650, 90, 1, 3], [1476, 420, 60, 2, 3], [1440, 430, 50, 3, 3]], b);
        g.restore(); paper(g, env);
    });

    // ==== B15 · the flock ==================================================================
    // Back to front: night, beams, the moon · the roof of the stand, a stepped tower on the axis · the crowd ·
    // the track and the pack · the pigeons, small ones first, the last ones over the lens.
    const beam = (env) => once('beam', () => { const q = Store.plate('b2', 'beam', env, [0, -15, 1750, 205], () => D.beam(Cast.air, {}).c, VER); return q; });
    const roof = (env) => plate('b15-roof', env, (A, s) => {
        const g = s.g, X = 800, step = (w, y0, y1, r = 26) => (q) => { q.moveTo(X - w, y1); q.lineTo(X - w, y0 + r); q.quadraticCurveTo(X - w, y0, X - w + r, y0); q.lineTo(X + w - r, y0); q.quadraticCurveTo(X + w, y0, X + w, y0 + r); q.lineTo(X + w, y1); q.closePath(); };
        // wings of the canopy, swept out to both sides
        for (const f of [-1, 1]) { const M = (x) => X + f * x, wing = (q) => { q.moveTo(M(0), 590); q.lineTo(M(300), 590); q.bezierCurveTo(M(520), 596, M(720), 628, M(880), 676); q.lineTo(M(880), 730); q.lineTo(M(0), 730); q.closePath(); }; solid(g, wing, '#0d1a3e'); A.spray(s, A.edge(wing, 44, [0, -1], 0.9), { color: '#5d88ac', grain: 0.55 }); for (const [d, h, c] of [[16, 5, '#ffe6ad'], [30, 4, '#e6ab41'], [42, 3, '#b87a2c']]) { g.fillStyle = c; g.beginPath(); g.moveTo(M(0), 590 + d); g.lineTo(M(300), 590 + d); g.bezierCurveTo(M(520), 596 + d, M(720), 628 + d, M(880), 676 + d); g.lineTo(M(880), 676 + d + h); g.bezierCurveTo(M(720), 628 + d + h, M(520), 596 + d + h, M(300), 590 + d + h); g.lineTo(M(0), 590 + d + h); g.fill(); } }
        // the tower: setbacks, each with its flutes, cut at the right and sprayed at the left
        for (const [w, y0, c, e] of [[250, 520, '#0c1838', '#456f98'], [176, 440, '#101f48', '#6b98b8'], [104, 352, '#152a5a', '#8fb4c8'], [44, 268, '#1c3568', '#c4d8dc']]) { const p = step(w, y0, 740); solid(g, p, c); A.spray(s, A.edge(p, 30, [0.75, -0.65], 0.95), { color: e, grain: 0.5, box: [X - w - 4, y0 - 4, 2 * w + 8, 750 - y0] }); const n = max(1, Math.round(w / 40)); for (let i = -n; i <= n; i++) { const x = X + i * w / (n + 0.9); g.fillStyle = lin(g, 0, y0 + 24, 0, y0 + 150, [[0, '#f0c470'], [1, 'rgba(230,171,65,0)']]); g.fillRect(x - 2.4, y0 + 24, 4.8, 126); g.fillStyle = 'rgba(4,8,22,.5)'; g.fillRect(x + 2.4, y0 + 24, 5, 200); } g.fillStyle = '#ffe2a0'; g.fillRect(X - w + 20, y0, 2 * w - 40, 3.4); }
        g.fillStyle = lin(g, X - 8, 0, X + 8, 0, [[0, '#2a4468'], [0.45, '#fffaf0'], [1, '#8a5f2c']]); path(g, [[X - 7, 270], [X, 96], [X + 7, 270]], lin(g, X - 8, 0, X + 8, 0, [[0, '#2a4468'], [0.5, '#fffaf0'], [1, '#8a5f2c']])); g.fillStyle = '#ffdf9a'; g.beginPath(); g.arc(X, 268, 15, PI, 0); g.fill();
        // under the canopy: lamps and hats, then the wall of the track
        g.fillStyle = '#0a1230'; g.fillRect(-60, 724, 1720, 200); mist(A, s, 0, 724, 0, 790, 0.9, 0, { color: '#c98a38', cut: (q) => q.rect(-60, 724, 1720, 80), grain: 0.5 }); const R = Motion.rng('b15');
        for (let j = 0; j < 3; j++) for (let i = 0; i < 62; i++) { const x = -40 + i * 27 + (j % 2) * 13 + 6 * R(), y = 752 + j * 17 + 3 * R(), w = 13 + 3 * R(), t = 1 - j * 0.26; g.fillStyle = mix('#121d42', '#5b3a22', t * R()); g.beginPath(); g.arc(x, y, w * 0.62, PI, 0); g.fill(); g.fillStyle = mix('#3a2a34', '#ffd998', t * (0.3 + 0.7 * R())); g.beginPath(); g.moveTo(x - w * 1.15, y + 2); g.quadraticCurveTo(x, y - w * 0.34, x + w * 1.15, y + 1); g.quadraticCurveTo(x, y + 4, x - w * 1.15, y + 2); g.fill(); }
        g.fillStyle = '#0c1838'; g.fillRect(-60, 800, 1720, 30); g.fillStyle = '#e6ab41'; g.fillRect(-60, 800, 1720, 5); g.fillStyle = '#fff0c4'; g.fillRect(-60, 800, 1720, 1.6); for (let i = 0; i < 43; i++) { const x = -40 + i * 40; for (let j = -2; j <= 2; j++) path(g, [[x, 829], [x + j * 7 - 2.4, 810 + abs(j) * 3], [x + j * 7 + 2.4, 810 + abs(j) * 3]], '#a86a28'); }
        g.fillStyle = lin(g, 0, 830, 0, 950, [[0, '#6b452c'], [0.3, '#c0935c'], [1, '#e8c88e']]); g.fillRect(-60, 830, 1720, 130); mist(A, s, 0, 828, 0, 868, 0.8, 0, { color: '#1c1430', cut: (q) => q.rect(-60, 828, 1720, 60), grain: 0.7 });
    });
    const PIG = [1, 2, 3, 4, 3, 2].map((i) => 'pigeon' + i), PG = [1, 2, 3, 4];
    const flock = once('flock', () => { const R = Motion.rng('flock'), L = []; for (let i = 0; i < 46; i++) { const f = i % 2 ? 1 : -1, h = lerp(0.12, 1.42, R() ** 0.8), near = i > 37; L.push({ f, h, x0: 800 + f * (20 + 420 * R()), y0: 560 + 60 * R(), v: (near ? 330 : 190) * (0.75 + 0.6 * R()), z: near ? 1.9 + 1.5 * R() : 0.28 + 0.75 * R(), t0: (near ? 0.4 : -0.5) + 1.25 * R() * (near ? 1.2 : 1), ph: R() * 4, w: 1.7 + 0.8 * R() }); } return L.sort((a, b) => a.z - b.z); });
    Film.add('B15', (g, s, sh, env) => {
        const b = beats(s), z = 1.08 - 0.06 * out(0, 4, b), sky = plate('b15-sky', env, (A, q) => { D.sky(A, q, { horizon: 640, disc: { x: 800, y: 380 } }); D.moon(A, q, { x: 800, y: 380, r: 322 }); });
        g.save(); g.translate(800, 560); g.scale(z, z); g.translate(-800, -560 + 10 * (1 - b / 4)); show(g, sky);
        for (let i = 0; i < 4; i++) for (const f of [-1, 1]) lit(g, 0.5 + 0.3 * hit(b, i, 3), () => { g.translate(800 + f * (380 + i * 90), 640); g.scale(f, 1); g.rotate(-0.5 - i * 0.24 + 0.05 * sin(b * 0.8 + i)); g.scale(0.8, -1); show(g, beam(env)); });
        show(g, roof(env));
        // the pack goes by below, once
        const x0 = -330 + b * 520; Cast.put(g, thing('hareSide', 1.1, { arm: 0 }), x0 + 420, 812, 0.42, { rot: 0.14 });
        [[3, -560, 842], [2, -380, 850], [1, -190, 846], [0, 0, 858]].forEach(([i, dx, y]) => { const d = dog(Cast.gallop(sh.t, i * 0.27), { k: 1, number: i + 1, coat: RUN.coat[i] }); Cast.shadow(g, d, x0 + dx, y + 6, 0.62, { lean: -0.4, lay: 0.14, alpha: 0.6 }); Cast.put(g, d, x0 + dx, y, 0.62); });
        g.restore();
        for (const p of flock) {
            const u = b - p.t0; if (u < 0) continue; const e = u * p.v * (1 + 0.32 * u * (p.z > 1.5 ? 1.6 : 0.7)), k = p.z * (0.5 + 0.34 * u), x = p.x0 + p.f * cos(p.h) * e, y = p.y0 - sin(p.h) * e * 1.05 - 26 * u, wing = PIG[floor((b * p.w * 2.2 + p.ph) * 1.5) % 6];
            if (x < -300 * k || x > 1600 + 300 * k || y < -200 * k) continue; const far = p.z < 0.6;
            Cast.put(g, thing(wing, p.z > 1.5 ? 3 : 1), x, y, k, { flip: p.f < 0, rot: -p.f * (p.h * 0.62 - 0.1), ...(far ? { tint: ['#6f8db0', 0.35] } : {}) });
        }
        paper(g, env);
    });

    // ==== B21 · the car ====================================================================
    // Back to front: the night front of the stand · the far kerb · [car: body · the wheel with its hubcap,
    // which mirrors her · fenders and lamp] · its light on the ground · she, in front of the bumper · near kerb.
    const front = (env) => plate('b21-front', env, (A, s) => {
        night(s, INK, '#16305c', 0, 760); const g = s.g, R = Motion.rng('b21');
        for (let i = 0; i < 12; i++) { const x = -60 + i * 150, p = (q) => q.rect(x, -50, 118, 780); solid(g, p, '#0f1d42'); mist(A, s, x, 0, x + 118, 0, 0.7, 0, { color: '#35608a', cut: p, grain: 0.6, box: [x, -50, 118, 780] }); g.fillStyle = '#070d22'; g.fillRect(x + 118, -50, 32, 780); const y = 250, G = '#ffcf7a'; A.spray(s, (q) => { q.fillStyle = lin(q, 0, y, 0, y - 260, [[0, 'rgba(0,0,0,.85)'], [1, 'rgba(0,0,0,0)']]); q.beginPath(); q.moveTo(x + 40, y); q.lineTo(x - 6, y - 260); q.lineTo(x + 124, y - 260); q.lineTo(x + 78, y); q.fill(); }, { color: G, cut: p, grain: 0.6, box: [x - 8, -50, 136, 320] }); for (let j = 0; j < 3; j++) { g.fillStyle = ['#8a5a26', '#e6ab41', '#fff0c4'][j]; g.beginPath(); g.moveTo(x + 30 + j * 9, y + j * 4); g.lineTo(x + 88 - j * 9, y + j * 4); g.lineTo(x + 59, y + 66 - j * 14); g.fill(); } }
        mist(A, s, 0, 730, 0, 380, 0.75, 0, { color: '#060b1e', grain: 0.5 }); g.fillStyle = '#e6ab41'; g.fillRect(-60, 706, 1720, 5); g.fillStyle = '#0a1128'; g.fillRect(-60, 711, 1720, 40);
        g.fillStyle = '#0b1330'; g.fillRect(-60, 740, 1720, 260); mist(A, s, 0, 740, 0, 900, 0.7, 0, { color: '#2f5680', cut: (q) => q.rect(-60, 740, 1720, 260), grain: 0.6 }); for (let i = 0; i < 90; i++) { const y = 750 + 200 * R() ** 1.4; g.globalAlpha = 0.12 + 0.25 * R(); g.fillStyle = R() < 0.4 ? '#e8b868' : '#5686a8'; g.beginPath(); g.ellipse(R() * 1700 - 50, y, 30 + 130 * R(), 1 + (y - 740) * 0.02, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
    });
    // what the hubcap sees: the street, the lamps, and she in front of it, looking in
    function mirrorOf(env, pose) {
        return once('mirror-' + (pose.name ? pose.name + pose.at + pose.box : pose), () => { const n = Math.round(420 * env.k), c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.scale(n / 400, n / 400); g.translate(200, 200);
            g.fillStyle = lin(g, 0, -200, 0, 200, [[0, '#f2f4ec'], [0.18, '#a9c4d4'], [0.44, '#1d3a68'], [0.56, '#070a18'], [0.6, '#5a2d14'], [0.76, '#c98a3c'], [1, '#fbe6b4']]); g.fillRect(-200, -200, 400, 400); for (let i = 0; i < 7; i++) { g.fillStyle = '#ffd88a'; g.beginPath(); g.arc(-180 + i * 60, 6 - 4 * abs(i - 3), 4, 0, 7); g.fill(); }
            shade(g, 6, 128, 120, 16, 0.75); Cast.put(g, dog(pose, { k: 1.8 }), 0, 126, 0.92, { flip: true }); return g.getImageData(0, 0, n, n); });
    }
    function bulge(env, img, shift) { // a convex mirror: the middle large, the rim squeezed
        const n = Math.round(300 * env.k), [c, g] = scratch('hub', n, n), o = g.createImageData(n, n), S = img.width, a = o.data, d = img.data;
        for (let y = 0, i = 0; y < n; y++) for (let x = 0; x < n; x++, i += 4) { const u = (x + 0.5) / n * 2 - 1, v = (y + 0.5) / n * 2 - 1, r = hypot(u, v); if (r > 1.02) continue; const f = 0.5 * (1 + 0.95 * r ** 2.2), v2 = v * f + 0.34 * (u * f) ** 2 - 0.02, X = clamp(floor((u * f * 0.62 + 0.47 + shift) * S), 0, S - 1), Y = clamp(floor((v2 * 0.62 + 0.52) * S), 0, S - 1), j = (Y * S + X) * 4, e = 1 - 0.55 * smooth(0.82, 1.02, r); a[i] = d[j] * e; a[i + 1] = d[j + 1] * e; a[i + 2] = d[j + 2] * e; a[i + 3] = 255 * clamp((1.0 - r) * n * 0.5); }
        g.putImageData(o, 0, 0); return c;
    }
    Film.add('B21', (g, s, sh, env) => {
        const b = beats(s), pose = b < 4.36 ? 'stand' : b < 4.58 ? between('stand', 'sit', 0.36) : b < 4.8 ? between('stand', 'sit', 0.76) : 'sit', K = 5, roll = 1 - (1 - clamp((b + 0.35) / 3.35)) ** 2.3, rock = b > 3 ? 7 * sin((b - 3) * 5) * exp(-(b - 3) * 2.4) : 0, X = -1010 + 1150 * roll + rock, Y = 812, z = 1 + 1.25 * smooth(3.1, 5.8, b);
        const W = [X + (384 - 251) * K, Y + (117 - 149.5) * K], fx = lerp(800, W[0] + 120, smooth(3.1, 5.6, b)), fy = lerp(450, W[1] - 40, smooth(3.1, 5.6, b));
        g.save(); g.translate(800, 450); g.scale(z, z); g.translate(-fx, -fy);
        at(g, 0, 0, 1, 0, () => { g.translate(fx * 0.3 - 240, 0); show(g, front(env)); });
        const lampAt = [X + (424 - 251) * K, Y + (72 - 149.5) * K];
        shade(g, X, Y + 6, 1250, 46, 0.85); Cast.put(g, thing('car', K, { layer: 'back' }), X, Y, K);
        const wk = 32.5 * K / 100, wh = thing('wheel', 4.2), turn = (X - 140) / (32.5 * K); Cast.put(g, wh, W[0], W[1], wk);
        // twelve slots in the disc, that show it rolling, and the mirror
        for (let i = 0; i < 12; i++) { const h = i / 12 * TAU + turn, p = (r, d) => [W[0] + cos(h + d) * r * wk, W[1] + sin(h + d) * r * wk]; path(g, [p(47, -0.09), p(52, -0.07), p(52, 0.07), p(47, 0.09)], '#e6ab41', 0.95); }
        const hub = bulge(env, mirrorOf(env, pose), clamp((140 - X) / 900, 0, 0.5) * -1), hr = 43 * wk; g.drawImage(hub, W[0] - hr, W[1] - hr, 2 * hr, 2 * hr); g.strokeStyle = '#050914'; g.lineWidth = 2; g.beginPath(); g.arc(W[0], W[1], hr, 0, 7); g.stroke(); g.save(); g.globalAlpha = 0.85; g.fillStyle = '#fffdf4'; g.beginPath(); g.ellipse(W[0] + hr * 0.42, W[1] - hr * 0.62, hr * 0.2, hr * 0.07, 0.6, 0, 7); g.fill(); g.restore();
        Cast.put(g, thing('car', K, { layer: 'front' }), X, Y, K);
        // the lamp: its eye, and its light running before it over the ground
        glow(g, env, lampAt[0], lampAt[1], 190, 0.95, '#ffe6ae'); lit(g, 0.8, () => { g.translate(lampAt[0], lampAt[1]); g.rotate(0.05); g.scale(1, 1.5); show(g, beam(env)); }); glow(g, env, lampAt[0] + 520, Y + 12, 620, 0.55, '#ffd58a', 60); D.glint(g, lampAt[0] + 4, lampAt[1], 70 + 20 * pulse(b), 0.9, 0.1);
        // she: it stops beside her
        const d = dog(pose, { k: 3 }), dx = 1290, dy = 852, k = 1.5, n = collar(d, dx, dy, k, -1); shade(g, dx, dy + 3, 260, 20, 0.8); Cast.shadow(g, d, dx, dy, k, { flip: true, lean: -0.7, lay: 0.12, alpha: 0.5 * roll }); lead(g, n, [1610, 250], 60 * (b < 4.5 ? 1 : 0.6), 8); Cast.put(g, d, dx, dy, k, { flip: true }); band(g, d, dx, dy, k, -1);
        g.restore(); paper(g, env);
    });

    // ==== B23 · the queen ==================================================================
    // Back to front: gold rays turning round her · disc · podium in three steps · the back of the laurel · she ·
    // the front of the laurel · the lead, up out of the frame · gold falling · a front row of hat brims.
    const podium = (env) => plate('b23-podium', env, (A, s) => {
        const g = s.g, X = 800; for (const [w, y, h, c] of [[640, 806, 200, '#0c1838'], [470, 752, 56, '#12224e'], [330, 694, 60, '#1a3164']]) {
            const p = (q) => q.roundRect(X - w, y, 2 * w, h + 30, [16, 16, 0, 0]); solid(g, p, c); mist(A, s, X - w, 0, X + w, 0, 0, 0.85, { color: '#6b98b8', cut: p, grain: 0.55 }); mist(A, s, 0, y + h + 10, 0, y, 0.8, 0, { color: '#070d22', cut: p, grain: 0.5 });
            const n = Math.round(w / 26); for (let i = -n; i <= n; i++) { g.fillStyle = 'rgba(5,9,24,.55)'; g.fillRect(X + i * w / (n + 0.6) - 1.5, y + 18, 3, h); }
            g.fillStyle = '#e6ab41'; g.beginPath(); g.roundRect(X - w - 5, y - 2, 2 * w + 10, 13, 6); g.fill(); g.fillStyle = '#fff3cc'; g.fillRect(X - w + 4, y, 2 * w - 8, 3); g.fillStyle = '#7d4a1c'; g.fillRect(X - w + 2, y + 11, 2 * w - 4, 3);
        }
    });
    const brims = (env) => plate('b23-brims', env, (A, s) => { const R = Motion.rng('brims'), g = s.g; [[60, 0], [330, 1], [610, 2], [1010, 0], [1290, 1], [1550, 2]].forEach(([x, kind], i) => {
        const y = 880 + 10 * abs(i - 2.5), w = 150 + 14 * R(), t = (R() - 0.5) * 0.1, rim = i % 2 ? '#8fb4c8' : '#f0b860'; g.save(); g.translate(x, y); g.rotate(t);
        const crown = (q) => { if (kind === 0) { q.moveTo(-w * 0.5, 10); q.bezierCurveTo(-w * 0.5, -w * 0.42, -w * 0.34, -w * 0.6, -w * 0.12, -w * 0.52); q.bezierCurveTo(0, -w * 0.45, w * 0.04, -w * 0.46, w * 0.14, -w * 0.53); q.bezierCurveTo(w * 0.36, -w * 0.6, w * 0.5, -w * 0.4, w * 0.5, 10); } else if (kind === 1) { q.moveTo(-w * 0.48, 10); q.lineTo(-w * 0.46, -w * 0.4); q.quadraticCurveTo(0, -w * 0.5, w * 0.46, -w * 0.4); q.lineTo(w * 0.48, 10); } else { q.moveTo(-w * 0.44, 10); q.lineTo(-w * 0.46, -w * 0.78); q.quadraticCurveTo(0, -w * 0.86, w * 0.46, -w * 0.78); q.lineTo(w * 0.44, 10); } q.closePath(); };
        const edge = (q) => { q.moveTo(-w, 6); q.bezierCurveTo(-w * 0.9, -20, -w * 0.5, -8, 0, -4); q.bezierCurveTo(w * 0.5, -8, w * 0.9, -20, w, 2); q.bezierCurveTo(w * 0.8, 34, -w * 0.8, 38, -w, 6); q.closePath(); };
        g.fillStyle = lin(g, -w * 0.5, 0, w * 0.5, -w * 0.4, [[0, '#050914'], [0.6, '#111d40'], [1, mix('#111d40', rim, 0.55)]]); g.beginPath(); crown(g); g.fill(); g.save(); g.beginPath(); crown(g); g.clip(); g.strokeStyle = rim; g.lineWidth = 5; g.globalAlpha = 0.85; g.beginPath(); crown(g); g.stroke(); g.globalAlpha = 1; g.fillStyle = kind === 1 ? '#8a1c22' : '#04070f'; g.fillRect(-w, -30, 2 * w, 26); g.restore();
        g.fillStyle = lin(g, -w, 0, w, 0, [[0, '#0a1228'], [0.6, '#1a2a55'], [1, mix('#1a2a55', rim, 0.6)]]); g.beginPath(); edge(g); g.fill(); g.strokeStyle = rim; g.lineWidth = 3; g.beginPath(); g.moveTo(-w, 6); g.bezierCurveTo(-w * 0.9, -20, -w * 0.5, -8, 0, -4); g.bezierCurveTo(w * 0.5, -8, w * 0.9, -20, w, 2); g.stroke(); g.restore();
    }); });
    // A garland that lies along the neckline of the jacket of drawing d, in that drawing's own units: two branches
    // from a bow in the middle to the edges of the neck. 'back': the leaves that go round behind it.
    const garland = (d, half) => {
        const J = d.jacket.p, up = [J[5][0] - J[0][0], J[5][1] - J[0][1]], l = hypot(...up), N = [up[1] / l * 9, -up[0] / l * 9], C = Galga.open(J.slice(0, 6).map(([x, y]) => [x + N[0], y + N[1]]), 8), n = C.length - 1, parts = [], marks = [];
        const P = (u) => { const i = clamp(u) * n, a = floor(min(i, n - 1)), p = C[a], q = C[a + 1], v = i - a; return [lerp(p[0], q[0], v), lerp(p[1], q[1], v), atan2(q[1] - p[1], q[0] - p[0])]; };
        const leaf = (x, y, h, z) => { const co = cos(h), si = sin(h), p = [[0, 0], [7, -4.6], [16, -5.6], [25, 0, 1], [16, 5.6], [7, 4.6]].map(([u, v, w]) => [x + (u * co - v * si) * z, y + (u * si + v * co) * z, ...(w ? [w] : [])]); parts.push({ n: 'leaf', mat: '#e3a636', p, flat: 0.05 }); marks.push({ line: [p[0], [(p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2], p[3]], w: 0.5, c: 'ink', a: 0.5 }); };
        const M = 0.55, up0 = d.face.rot > 0.06 ? 0.31 : 0.25; if (half === 'back') { for (const [u, s] of [[up0 - 0.05, -1], [0.79, 1]]) { const [x, y, h] = P(u); leaf(x, y, h + (s < 0 ? PI + 0.75 : -0.75), 0.5); } }
        else { for (const s of [-1, 1]) for (let i = 3; i >= 0; i--) for (const e of [-0.78, 0.78]) { const u = s < 0 ? lerp(M - 0.03, up0 + 0.02, i / 3) : lerp(M + 0.03, 0.75, i / 3), [x, y, h] = P(u); leaf(x, y, h + (s < 0 ? PI : 0) + e * (1 - 0.1 * i), 0.68 - 0.04 * i); }
            const [x, y, h] = P(M), T = (L) => L.map(([u, v]) => [x + u * cos(h) - v * sin(h), y + u * sin(h) + v * cos(h)]); parts.push({ n: 'bow', mat: 'red', p: T([[-2, -3], [-12, -7], [-13, 5], [-2, 3]]) }, { n: 'bow', mat: 'red', p: T([[2, -3], [12, -7], [13, 5], [2, 3]]) }, { n: 'knot', mat: 'red', p: T([[-3.4, 0], [0, -3.6], [3.4, 0], [0, 3.6]]) }); }
        return { name: 'garland', box: [J[0][0] - 40, J[0][1] - 40, 130, 130], at: d.at, cell: 0.5, parts, marks };
    };
    Film.add('B23', (g, s, sh, env) => {
        const b = beats(s), tug = arrive(b, 2, 0.5, 0.0), z = 1 + 0.05 * out(0, 5, b) + 0.02 * hit(b, 2, 6), pose = b < 1.72 ? 'stand' : b < 1.94 ? between('stand', 'proud', 0.55) : 'proud';
        g.save(); g.translate(800, 420); g.scale(z, z); g.translate(-800, -420);
        g.fillStyle = '#c9862f'; g.fillRect(-100, -100, 1800, 1100); at(g, 800, 400, 1, 0.055 * b + 0.05 * out(0, 0.4, fract(b)), () => { show(g, rays('b23-r1', env, 1000, 18, '#0d1a40', { fill: 0.56 })); g.globalAlpha = 0.6; show(g, rays('b23-r2', env, 1000, 36, '#fff0c0', { fill: 0.3 })); });
        const disc = plate('b23-disc', env, (A, q) => { D.moon(A, q, { x: 800, y: 392, r: 300 }); const e = q.g; for (const [r, w, c] of [[306, 7, '#fff0c4'], [318, 3, '#e6ab41'], [330, 12, '#12224e'], [343, 4, '#e6ab41']]) { e.strokeStyle = c; e.lineWidth = w; e.beginPath(); e.arc(800, 392, r, 0, 7); e.stroke(); } });
        shade(g, 800, 392, 480, 480, 0.6, '10,16,44'); show(g, disc);
        show(g, podium(env));
        const X = 770, Y = 698, k = 2.12, d = dog(pose, { k: 2.2 }), n = collar(d, X, Y, k);
        Cast.shadow(g, d, X, Y, k, { lean: -0.32, lay: 0.05, alpha: 0.6 }); shade(g, X, Y + 2, 300, 12, 0.6);
        // the laurel comes down flat over her head, smaller as it settles; from the first beat on it lies at the foot
        // of her neck: the near half on it, the far half behind it
        const land = clamp((b - 0.1) / 0.9), fall = land ** 2.2, c = [lerp(1012, 961, smooth(0.8, 1, land)), lerp(-150, 330, fall)], lk = lerp(1.5, 1.02, fall), lr = lerp(-0.25, 0.62, fall);
        const wreath = (half) => { if (b < 1) { at(g, c[0], c[1], 1, lr, () => { g.scale(1, 0.46); Cast.put(g, thing('laurel', 2.2, { half }), 0, 0, lk); }); return; }
            const q = 5 * sin((b - 1) * 9) * exp(-(b - 1) * 4); const L = thing(garland(d.d, half), 2.2); if (half === 'front') Cast.put(g, L, X + 1, Y - q + 6, k, { tint: ['#3a1410', 1], alpha: 0.35 }); Cast.put(g, L, X + q * 0.3, Y - q, k); };
        wreath('back'); lead(g, n, [n[0] + lerp(120, 34, tug), -80], lerp(90, 0, tug), 8); Cast.put(g, d, X, Y, k); band(g, d, X, Y, k); wreath('front');
        g.restore();
        // gold leaf comes down
        const R = Motion.rng('b23-leaf'); for (let i = 0; i < 70; i++) { const q = R(), x = R() * 1700 - 50 + 40 * sin(b * 1.4 + i), y = (R() * 1000 + (120 + 190 * q) * b * BT * 2.4) % 1000 - 50, h = b * (2 + 4 * R()) + i, w = 5 + 9 * q; path(g, [[-w, -w * 0.4], [w, -w * 0.5], [w * 0.9, w * 0.5], [-w * 0.9, w * 0.4]].map(([u, v]) => [x + u * cos(h) - v * 0.8 * sin(h), y + u * sin(h) * 0.5 + v * cos(b * 5 + i)]), i % 4 ? '#ffe2a0' : '#fffaf0', 0.9); }
        at(g, 0, 6 * hit(b, 1, 5) + 9 * hit(b, 3, 5) - 6, 1, 0, () => show(g, brims(env)));
        glints(g, [[160, 800, 150, 2, 4], [1420, 812, 170, 3, 4], [520, 850, 130, 3.5, 4], [1130, 846, 150, 4, 4], [300, 840, 110, 0.5, 4]], b); flash(g, 0.34 * hit(b, 2, 6) + 0.3 * hit(b, 3, 7) + 0.3 * hit(b, 4, 7)); paper(g, env);
    });

    // ==== B24 · cups, doubling =============================================================
    // Back to front: arches of light · floor · she in the middle · the pairs of cups, small to huge, each in front of
    // the one before · the last cup, in front of her.
    Film.add('B24', (g, s, sh, env) => {
        const b = beats(s), bg = plate('b24-bg', env, (A, q) => { night(q, INK, '#16305c'); const e = q.g; for (let i = 6; i >= 0; i--) { const w = 170 + i * 118, y = 560 - i * 92, p = (o) => { o.moveTo(800 - w, 720); o.lineTo(800 - w, y + w * 0.2); o.bezierCurveTo(800 - w, y - w * 0.55, 800 + w, y - w * 0.55, 800 + w, y + w * 0.2); o.lineTo(800 + w, 720); o.closePath(); }; solid(e, p, mix('#24477a', '#0a1430', i / 6)); A.spray(q, A.edge(p, 54, [0, -1], 0.9), { color: mix('#ffcf7a', '#3e6b90', i / 6), grain: 0.6 }); e.strokeStyle = mix('#ffe6ad', '#8a5a26', i / 6); e.lineWidth = 4; e.beginPath(); p(e); e.stroke(); }
            e.fillStyle = '#0a1128'; e.fillRect(-60, 716, 1720, 260); mist(A, q, 0, 716, 0, 900, 0.85, 0, { color: '#8a5a2c', cut: (o) => o.rect(-60, 716, 1720, 260), grain: 0.6 }); e.fillStyle = '#ffe2a0'; e.fillRect(-60, 713, 1720, 4); for (let i = -9; i <= 9; i++) path(e, [[800 + i * 80 - 1, 717], [800 + i * 80 + 1, 717], [800 + i * 230 + 5, 960], [800 + i * 230 - 5, 960]], 'rgba(255,214,140,.22)'); });
        const jolt = [0, 1, 2, 3, 4].reduce((a, n) => a + hit(b, n, 6) * (3 + 5 * n) * cos((b - n) * 26), 0);
        g.save(); g.translate(0, jolt); show(g, bg); glow(g, env, 800, 560, 460, 0.55 + 0.25 * pulse(b), '#ffc45e');
        const X = 800, Y = 800, k = 1.3, d = dog(b > 3.55 ? 'crouch' : 'stand', { k: 1.3 }), n = collar(d, X, Y, k); shade(g, X, Y + 2, 230, 18, 0.75); Cast.shadow(g, d, X, Y, k, { lean: -0.4, lay: 0.12 }); lead(g, n, [820, -60], 0, 6); Cast.put(g, d, X, Y, k); band(g, d, X, Y, k);
        const cup = (m, x, y, kk, f, q) => { const u = clamp((b - m + 0.62) / 0.62); if (u <= 0) return; const drop = (1 - u * u) * -(y + 40 * kk), sq = b > m ? 0.07 * sin((b - m) * 13) * exp(-(b - m) * 4.5) : 0; shade(g, x, y + 2, 96 * kk, 15 * kk, 0.8 * u * u); const c = thing('cup', q); g.save(); g.translate(x, y + drop); g.scale(f, 1); Cast.put(g, c, 0, 0, kk, { sx: 1 + sq, sy: 1 - sq }); g.restore(); };
        [[0, 200, 806, 0.55, 1.2], [1, 330, 824, 1.1, 1.2], [2, 520, 862, 2.2, 2.4], [3, 790, 960, 4.2, 4.4]].forEach(([m, dx, y, kk, q]) => { for (const f of [-1, 1]) cup(m, 800 + f * dx, y, kk, f, q); }); cup(4, 800, 1330, 6.6, 1, 4.4);
        glints(g, [[620, 700, 60, 0, 3], [1000, 700, 60, 0.1, 3], [505, 640, 90, 1, 3], [1165, 640, 90, 1.1, 3], [330, 480, 130, 2, 3], [1370, 480, 130, 2.1, 3], [130, 230, 190, 3, 3], [1540, 230, 190, 3.1, 3], [960, 240, 260, 4, 3]], b);
        g.restore(); flash(g, 0.25 * hit(b, 4, 6), '#ffe9b0'); paper(g, env);
    });

    // ==== B26 · moon, sun, moon ============================================================
    // Back to front: sky of the hour · the disc that rises on each beat · the clock's strokes and hands · the
    // stand and its towers · sand, running · her shadow, she · the near rail, running faster.
    const HOURS = [['night', 0], ['day', 1], ['dusk', 2], ['day', 1], ['night', 0], ['day', 1], ['dusk', 2], ['night', 0]];
    const hourSky = (env, i) => plate('b26-sky' + i, env, (A, q) => { const C = [[INK, '#0d1b40', '#2d5f7c'], ['#5f9fb4', '#bcd6d0', '#fbeecb'], ['#1c0f2c', '#6b2430', '#e08a3a']][i], g = q.g; g.fillStyle = lin(g, 0, -40, 0, 640, [[0, C[0]], [0.55, C[1]], [1, C[2]]]); g.fillRect(-60, -60, 1720, 1020); for (const [R, w] of [[760, 170], [610, 140], [470, 120]]) A.spray(q, (p) => { p.fillStyle = rad(p, 800, 392, R - w, R, [[0, 'rgba(0,0,0,0)'], [1, `rgba(0,0,0,${0.36 - R / 4000})`]]); p.beginPath(); p.arc(800, 392, R, 0, 7); p.fill(); }, { color: ['#4d7c9c', '#fffaf0', '#ffb05a'][i], grain: 0.6 }); }, FULL, String(i));
    const hourDisc = (env, i) => plate('b26-disc' + i, env, (A, q) => { const g = q.g, r = 316, cut = (p) => p.arc(800, 392, r, 0, 7), C = [['#dd9a34', '#fbe3a2', '#a34d17'], ['#fff3d4', '#fffef8', '#f0c470'], ['#b8401c', '#f08a4a', '#4a1020']][i]; solid(g, cut, C[0]); A.spray(q, A.pool(910, 220, 400, { p: 0.9 }), { color: C[1], cut, grain: 0.35 }); mist(A, q, 0, 590, 0, 230, 1, 0, { color: C[2], cut, grain: 0.5 }); }, [470, 60, 660, 660], String(i));
    const course = (env) => plate('b26-ground', env, (A, s, box) => {
        const g = s.g; for (const f of [-1, 1]) { const X = (x) => 800 + f * x; // the stand, both sides, falling to the axis
            const bank = (q) => { q.moveTo(X(900), 360); q.lineTo(X(700), 404); q.lineTo(X(480), 500); q.lineTo(X(330), 566); q.lineTo(X(330), 640); q.lineTo(X(900), 640); q.closePath(); }; solid(g, bank, '#0b1636'); A.spray(s, A.edge(bank, 40, [-f * 0.4, -0.9], 0.85), { color: '#4a78a0', grain: 0.55 });
            for (let j = 0; j < 4; j++) { g.strokeStyle = ['#ffe2a0', '#e6ab41', '#b87a2c', '#7d5426'][j]; g.lineWidth = 5 - j; g.beginPath(); g.moveTo(X(900), 372 + j * 40); g.lineTo(X(700), 416 + j * 34); g.lineTo(X(480), 510 + j * 20); g.lineTo(X(336), 572 + j * 12); g.stroke(); }
            D.tower(A, s, { x: X(610), y: 236, foot: 640, k: 0.95, seed: f + 3, aim: -0.4 * f }); D.tower(A, s, { x: X(420), y: 392, foot: 640, k: 0.55, seed: f + 6, aim: -0.4 * f }); }
        g.fillStyle = '#0a1230'; g.fillRect(-60, 596, 1720, 50); const R = Motion.rng('b26'); for (let i = 0; i < 120; i++) { const x = -40 + i * 14 + 4 * R(), y = 606 + 6 * R(); g.fillStyle = mix('#4a3428', '#ffe0a0', R()); g.beginPath(); g.ellipse(x, y, 7, 3, 0, PI, 0); g.fill(); } g.fillStyle = '#e6ab41'; g.fillRect(-60, 616, 1720, 4); g.fillStyle = '#fff0c4'; g.fillRect(-60, 616, 1720, 1.4); g.fillStyle = '#0c1838'; g.fillRect(-60, 620, 1720, 24);
        A.per(s, [-60, 640, 1720, 320], (x, y, o, ix, iy) => { const d = (y - 640) / 260, B = [0, 0.045, 0.1, 0.19, 0.3, 0.47, 0.7, 1.3]; let i = 0; while (i < 6 && d > B[i + 1]) i++; const u = (d - B[i]) / (B[i + 1] - B[i]), e = A.dot(ix, iy, 31) - 0.5, l = exp(-(((x - 800) / 760) ** 2)); let t = 0.88 - 0.52 * (1 - exp(-u * 2.6)) + e * (0.16 + 0.2 * smooth(0, 0.4, u) * (1 - u)) + 0.1 * (noise(x * 0.006, i * 5 + d * 9, 3) - 0.5); t *= 0.5 + 0.55 * l; D.SAND(clamp(t), o); return 1; }, 6);
    });
    Film.add('B26', (g, s, sh, env) => {
        const b = beats(s) + 0.12, n = min(7, floor(b)), u = out(0, 0.42, fract(b)), i = HOURS[n][1], j = n ? HOURS[n - 1][1] : 0, bb = beats(s);
        show(g, hourSky(env, j)); g.save(); g.globalAlpha = u; show(g, hourSky(env, i)); g.restore();
        if (n) show(g, hourDisc(env, j), 0, -760 * u); show(g, hourDisc(env, i), 0, n ? 620 * (1 - u) : 0);
        // the clock of the stadium, round the disc: its hands run
        const dark = i === 1, c1 = dark ? '#14234c' : '#ffe2a0', c2 = dark ? '#8a5a26' : '#e6ab41'; g.save(); g.translate(800, 392);
        for (let k = 0; k < 60; k++) { const h = k / 60 * TAU, B = k % 5 === 0, r0 = B ? 330 : 346, r1 = 366, w = B ? 7 : 2.4; g.save(); g.rotate(h); g.fillStyle = B ? c1 : c2; g.fillRect(r0, -w / 2, r1 - r0, w); g.restore(); } g.strokeStyle = c1; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 374, 0, 7); g.stroke();
        for (const [per, l, w] of [[0.5, 300, 9], [6, 214, 15]]) for (let e = 4; e >= 0; e--) { const h = (bb - e * 0.028) / per * TAU / 2 - PI / 2; g.save(); g.rotate(h); g.globalAlpha = e ? 0.16 : 1; path(g, [[-46, -w * 0.4], [l * 0.68, -w], [l, 0], [l * 0.68, w], [-46, w * 0.4]], dark ? '#14234c' : '#0a1430'); path(g, [[-40, 0], [l * 0.68, -w * 0.5], [l - 12, 0]], dark ? '#4a6c94' : '#8fb4c8', 0.8); g.restore(); }
        g.fillStyle = c1; g.beginPath(); g.arc(0, 0, 18, 0, 7); g.fill(); g.restore();
        show(g, course(env));
        // the light of the hour on the ground, and the sand running back
        g.save(); g.globalCompositeOperation = 'multiply'; const G = [['#7f93c8', 0.55], ['#fff4dc', 0.2], ['#e0703a', 0.55]]; g.globalAlpha = G[i][1]; g.fillStyle = lin(g, 0, 560, 0, 650, [[0, '#ffffff'], [1, G[i][0]]]); g.fillRect(-60, 560, 1720, 400); g.restore();
        const R = Motion.rng('b26-run'); for (let k = 0; k < 90; k++) { const d = 0.04 + 0.96 * R() ** 0.8, v = 520 + 1500 * d, x = ((R() * 1900 - bb * BT * v) % 1900 + 1900) % 1900 - 150, y = 642 + 250 * d, l = 24 + 170 * d * R(); g.globalAlpha = 0.25 + 0.5 * R(); g.fillStyle = R() < 0.5 ? '#5b3a2a' : '#fff0cc'; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.4, y - 1 - 2.4 * d, x + l, y); g.quadraticCurveTo(x + l * 0.4, y + 1 + 2.4 * d, x, y); g.fill(); } g.globalAlpha = 1;
        const X = 790, Y = 822, k = 2.45, d = dog(Cast.gallop(sh.t), { k: 2.5 }), M = [['#8b9ed4', 0.5], ['#fff6e2', 0.01], ['#f08a50', 0.5]][i];
        Cast.shadow(g, d, X, Y + 4, k, { lean: 0, lay: 0.26, alpha: 0.6, color: '#170b18' });
        // the bend of light behind her: the disc's rim on her back
        Cast.put(g, d, X, Y - 3, k, { tint: [['#ffd27a', '#fffdf4', '#ff8a3c'][i], 1], alpha: 0.9 }); Cast.put(g, d, X, Y, k, { mul: M });
        // near rail
        const rx = ((-bb * BT * 2600) % 420 + 420) % 420; g.save(); g.globalAlpha = 0.95; for (let q = -1; q < 5; q++) { const x = q * 420 + rx; g.fillStyle = lin(g, x - 34, 0, x + 34, 0, [[0, 'rgba(12,24,56,0)'], [0.5, '#0c1838'], [1, 'rgba(12,24,56,0)']]); g.fillRect(x - 34, 872, 68, 40); } g.fillStyle = lin(g, 0, 856, 0, 882, [[0, '#dfe8ea'], [0.3, '#fffdf4'], [0.48, '#0a0d1a'], [0.7, '#9a6227'], [1, '#f0d6a2']]); g.fillRect(-10, 856, 1620, 26); g.restore();
        flash(g, 0.22 * (i === 1 ? hit(fract(b), 0, 8) : 0)); paper(g, env);
    });

    // ==== B27 · the stadium grows on the money =============================================
    // Back to front: the ground of the city, the oval · the far halves of the tiers, the outer first · the dogs ·
    // the near halves and the outer wall · lamps · the two shells of the dome.
    const SQ = 0.5, UP = 0.866, SC = [800, 500], ST = (r, h, a) => [SC[0] + cos(a) * r, SC[1] + sin(a) * r * SQ - h * UP], arcOf = (r, h, a0, a1, n = 40) => Array.from({ length: n + 1 }, (_, i) => ST(r, h, lerp(a0, a1, i / n)));
    const cityFloor = (env) => plate('b27-floor', env, (A, s, box) => {
        A.per(s, box, (x, y, o, ix, iy) => {
            const u = x - SC[0], v = (y - SC[1]) / SQ, r = hypot(u, v), h = atan2(v, u), e = A.dot(ix, iy, 17) - 0.5; if (r < 236) { const w = fract(h / TAU * 24), t = clamp(0.5 - 0.35 * w + 0.2 * (1 - r / 236) + e * 0.16); o[0] = lerp(11, 60, t); o[1] = lerp(27, 128, t); o[2] = lerp(56, 140, t); return 1; }
            if (r < 400) { const B = [236, 262, 292, 318, 352, 376, 400]; let i = 0; while (i < 5 && r > B[i + 1]) i++; const q = (r - B[i]) / (B[i + 1] - B[i]); D.SAND(clamp(0.92 - 0.45 * (1 - exp(-q * 2.4)) + e * 0.16 + 0.1 * (noise(h * 8, i, 5) - 0.5)), o); return 1; }
            const t = 0.12 + 0.5 * exp(-(r - 400) / 190) + e * 0.08; o[0] = 6 + 30 * t; o[1] = 12 + 54 * t; o[2] = 32 + 92 * t; return 1;
        }, 4);
        // the streets come to it from everywhere, with their lamps; blocks of the city between them
        const g = s.g, R = Motion.rng('b27'); for (let i = 0; i < 28; i++) { const a = i / 28 * TAU + 0.11; for (let j = 0; j < 26; j++) { const r = 800 + j * 38, [x, y] = ST(r, 0, a), q = 1.2 + 1.2 * R(); g.globalAlpha = 0.35 + 0.6 * R(); g.fillStyle = R() < 0.7 ? '#ffd27a' : '#fff6dc'; for (const d of [-0.012, 0.012]) { const [X, Y] = ST(r, 0, a + d); g.beginPath(); g.arc(X, Y, q, 0, 7); g.fill(); } } g.globalAlpha = 1; } const blocks = []; for (let i = 0; i < 56; i++) for (let j = 0; j < 12; j++) { const a = (i + 0.5) / 56 * TAU + 0.11 - 0.056 + 0.056, r = 822 + j * 84 + 10 * R(); if (R() < 0.12) continue; blocks.push([a, r, 0.034 + 0.008 * R(), 46 + 16 * R(), (14 + 62 * R() ** 2), R()]); }
        blocks.sort((p, q) => sin(p[0]) * p[1] - sin(q[0]) * q[1]); for (const [a, r, w, d, h, c] of blocks) { const f = sin(a) > 0, P = [ST(r, 0, a - w), ST(r, 0, a + w), ST(r + d, 0, a + w), ST(r + d, 0, a - w)], up = P.map(([x, y]) => [x, y - h]), E = f ? [P[2], P[3]] : [P[0], P[1]], S1 = (cos(a) > 0) === f ? [P[1], P[2]] : [P[0], P[3]]; for (const [q, col] of [[S1, '#0a1230'], [E, '#0e1a3e']]) path(g, [q[0], q[1], [q[1][0], q[1][1] - h], [q[0][0], q[0][1] - h]], col); path(g, up, mix('#13224a', '#24406e', c)); for (let q = 0; q < 6; q++) if (R() < 0.6) { const t = 0.12 + 0.76 * R(), x = lerp(E[0][0], E[1][0], t), y = lerp(E[0][1], E[1][1], t) - h * (0.15 + 0.7 * R()); g.fillStyle = '#ffd27a'; g.globalAlpha = 0.75; g.fillRect(x - 1.4, y - 1.6, 2.8, 3.2); g.globalAlpha = 1; } }
    }, [-560, -330, 2720, 1660]);
    const TIER = (i) => 408 + i * 53;
    Film.add('B27', (g, s, sh, env) => {
        const b = beats(s), N = 6, grow = Array.from({ length: N }, (_, i) => (i < 2 ? 1 : arrive(b, i - 1, 0.5, 0.1))), H = []; let top = 0; for (let i = 0; i < N; i++) { top += 36 * grow[i]; H.push(top); } const last = grow.reduce((a, q, i) => (q > 0.02 ? i : a), 1), z = lerp(1.3, 0.72, smooth(-0.5, 6, b)), close = smooth(5.05, 7, b), RO = TIER(last) + 53 * grow[last], HO = H[last];
        g.fillStyle = INK; g.fillRect(0, 0, 1600, 900); g.save(); g.translate(800, 486 + 62 * smooth(2, 7, b)); g.scale(z, z); g.translate(-800, -500); show(g, cityFloor(env));
        glow(g, env, 800, 470, 900, 0.45, '#5f9ac0', 520);
        // the light the stadium throws up grows with it
        const band = (i, a0, a1, front) => { const h0 = i ? H[i - 1] : 8, h1 = H[i], r0 = TIER(i), r1 = r0 + 53 * grow[i]; if (grow[i] < 0.02) return; path(g, [...arcOf(r0, h0, a0, a1), ...arcOf(r1, h1, a0, a1).reverse()], front ? '#0a1330' : mix('#1c3464', '#34598a', i / N)); if (front) return; for (let q = 0; q < 3; q++) { const u = (q + 0.5) / 3, rr = lerp(r0, r1, u), hh = lerp(h0, h1, u), n = Math.round(rr * (a1 - a0) / 11); for (const c of [0, 1]) { g.fillStyle = c ? '#ffe0a0' : '#a8794a'; g.globalAlpha = grow[i]; g.beginPath(); for (let m = 0; m < n; m++) { if ((D.hash(m, q + i * 4, 5) > 0.55) !== !!c || D.hash(m, q, i + 9) < 0.14) continue; const [x, y] = ST(rr, hh, lerp(a0, a1, (m + 0.5) / n)); g.moveTo(x + 4.6, y); g.ellipse(x, y - 1.5 * abs(sin(b * PI + m)), 4.6, 2.6, 0, 0, 7); } g.fill(); g.globalAlpha = 1; } } const e = arcOf(r1, h1, a0, a1, 60); g.strokeStyle = '#8a5a26'; g.lineWidth = 7; g.beginPath(); e.forEach((p, m) => (m ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.strokeStyle = '#ffe2a0'; g.lineWidth = 2.6; g.stroke(); };
        for (let i = N - 1; i >= 0; i--) band(i, PI * 0.68, TAU + PI * 0.32);
        // the dogs go round
        const L = [[3, 1.02, 340], [2, 0.7, 300], [1, 0.36, 344], [0, 0, 318]].map(([i, d, r]) => { const h = 2.5 - b * 0.42 + d, w = ST(r, 0, h); return { i, h, x: w[0], y: w[1] }; }).sort((a, c) => a.y - c.y); const hh = 2.5 - b * 0.42 - 0.42, hp = ST(392, 14, hh);
        // Each is a standing thing seen from this height: where the track goes across the picture, from the side, shorter as
        // it turns and with its back along the track, the legs always upright; on the bends, from the front (left) or from behind (right)
        for (const p of L) { const fx = sin(p.h), fy = -cos(p.h) * SQ, w = abs(fx), f = fx < 0 ? -1 : 1, u = fract(Song.beats(sh.t) + p.i * 0.27), pose = { muzzle: 1, jacket: RUN.jacket[p.i], coat: RUN.coat[p.i] };
            shade(g, p.x, p.y + 2, lerp(20, 66, w), lerp(15, 10, w), 0.7); g.save(); g.translate(p.x, p.y + 3);
            if (w > 0.54) { g.transform(w, fy * f * 0.34, 0, 0.94, 0, 0); Cast.put(g, dog(Cast.gallop(sh.t, p.i * 0.27), { k: 1, number: p.i + 1, coat: RUN.coat[p.i] }), 0, 0, 0.42, { flip: f < 0 }); }
            else { const d = Cast.dog('deco', (fy > 0 ? (u < 0.38 ? 'front2' : u < 0.6 ? 'front3' : 'front1') : u < 0.42 ? 'away1' : u < 0.78 ? 'away3' : 'away2'), { k: 1, pose }); Cast.put(g, d, 0, 0.3 * (d.at[1] - d.box[1] - d.box[3]), 0.42, { sx: 1 + 0.4 * w, sy: 0.94 }); }
            g.restore(); }
        D.glint(g, hp[0], hp[1] - 10, 40 + 14 * pulse(b), 1, 0.2);
        for (let i = 0; i < N; i++) band(i, PI * 0.32, PI * 0.68, true);
        // the outer wall, fluted, its foot in light
        const wall = [...arcOf(RO, HO, 0, PI, 60), ...arcOf(RO + 6, 0, 0, PI, 60).reverse()]; path(g, wall, lin(g, 0, 640, 0, 900, [[0, '#2a4a7c'], [0.5, '#12224c'], [1, '#0a1230']])); for (let i = 0; i <= 56; i++) { const a = i / 56 * PI, p = ST(RO, HO - 14, a), q = ST(RO + 4, 4, a), w = 1 + 3.4 * sin(a); g.fillStyle = lin(g, 0, q[1], 0, p[1], [[0, '#ffdf9a'], [0.5, '#a86a28'], [1, 'rgba(168,106,40,0)']]); g.fillRect(p[0] - w, p[1], w * 2, q[1] - p[1]); }
        const rim = arcOf(RO, HO, 0, PI, 60); g.strokeStyle = '#8a5a26'; g.lineWidth = 11; g.beginPath(); rim.forEach((p, m) => (m ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); g.strokeStyle = '#fff0c4'; g.lineWidth = 3.4; g.stroke();
        // a row of lamps on the edge of every tier that has arrived
        const nL = 22; for (let i = 0; i < nL; i++) { const a = i / nL * TAU + 0.07, [x, y] = ST(RO, HO, a), l = 34 + 10 * last * 0.5; g.fillStyle = '#16264e'; g.fillRect(x - 2, y - l, 4, l); const near = sin(a) > 0.25; glow(g, env, x, y - l, (46 + 20 * pulse(b) + 34 * hit(b, floor(b), 4)) * (near ? 0.55 : 1), near ? 0.6 : 0.9, '#ffe6ae'); g.fillStyle = '#fffaf0'; g.beginPath(); g.ellipse(x, y - l, 9, 5.4, 0, 0, 7); g.fill(); }
        // the dome: two shells of glass and gold, shut like an eyelid
        if (close > 0.001) {
            const RD = RO - 4, DH = 0.62, M = 12, rib = (al, near) => { const T = PI - Math.atan(2 * DH * UP * sin(al)), [t0, t1] = near ? [0, T] : [T, PI]; return Array.from({ length: 21 }, (_, i) => { const t = lerp(t0, t1, i / 20), w = sin(t) * RD; return [SC[0] + w * cos(al), SC[1] + cos(t) * RD * SQ - HO * UP - w * sin(al) * DH * UP]; }); };
            for (const near of [false, true]) for (const f of [0, 1]) { const reach = close * PI / 2; for (let i = 0; i < M; i++) { const a0 = min(reach, i / M * PI / 2), a1 = min(reach, (i + 1) / M * PI / 2); if (a1 - a0 < 1e-4) break; const A0 = f ? PI - a0 : a0, A1 = f ? PI - a1 : a1, m = (A0 + A1) / 2, l = clamp(0.5 + 0.5 * cos(m - 0.95)); const R0 = rib(A0, near), R1 = rib(A1, near); path(g, [...R0, ...R1.slice().reverse()], near ? lin(g, 0, 60, 0, 760, [[0, mix('#1c3a6a', '#dfeef0', l ** 3)], [0.45, mix('#12264e', '#5f93b4', l ** 2)], [1, mix('#0c1838', '#2a4a7c', l)]]) : mix('#16305c', '#5f93b4', l), near ? 0.6 : 0.85); g.strokeStyle = i === M - 1 || a1 === reach ? '#fff0c4' : '#c98a34'; g.lineWidth = a1 === reach ? 7 : 3; g.beginPath(); R1.forEach((p, q) => (q ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); } }
            for (const [t, w] of [[0.24, 3], [0.36, 3], [0.5, 4], [0.64, 3], [0.76, 3]]) for (const f of [0, 1]) { g.strokeStyle = 'rgba(230,171,65,.75)'; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 20; i++) { const al = i / 20 * close * PI / 2, A = f ? PI - al : al, T = t * PI, q = sin(T) * RD, p = [SC[0] + q * cos(A), SC[1] + cos(T) * RD * SQ - HO * UP - q * sin(A) * DH * UP]; i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
            if (b >= 7) { const p = [800, SC[1] - HO * UP - RD * hypot(SQ, DH * UP)]; D.glint(g, p[0], p[1], 260 * exp(-(b - 7) * 1.6) + 40, 1, 0); }
        }
        g.restore(); flash(g, 0.25 * hit(b, 7, 6)); paper(g, env);
    });

    // ==== B29 · the watch ==================================================================
    // Back to front: cuff, wrist · bracelet · watch · its two slow hands · four dogs and their shadows · the
    // second hand with the hare · the light on the glass. Then we go down on to the dial.
    const wrist = (env) => plate('b29-wrist', env, (A, s) => {
        night(s, '#0a1430', '#16305c'); const g = s.g; for (let i = 0; i < 9; i++) A.spray(s, (q) => { q.fillStyle = lin(q, 0, i * 110 - 60, 0, i * 110 + 50, [[0, 'rgba(0,0,0,.4)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(-60, i * 110 - 60, 1720, 110); }, { color: '#35608a', grain: 0.6 });
        const skin = (q) => { q.moveTo(380, 236); q.bezierCurveTo(700, 222, 940, 222, 1130, 208); q.bezierCurveTo(1290, 190, 1420, 150, 1700, 140); q.lineTo(1700, 790); q.bezierCurveTo(1480, 770, 1330, 716, 1160, 692); q.bezierCurveTo(960, 672, 700, 676, 380, 664); q.closePath(); };
        A.spray(s, (q) => { q.filter = `blur(${16 * A.k}px)`; q.translate(-10, 40); q.fillStyle = '#000'; q.beginPath(); skin(q); q.fill(); }, { color: '#04070f', alpha: 0.8, grain: 0.4 });
        solid(g, skin, '#c4835a'); mist(A, s, 0, 190, 0, 420, 0.9, 0, { color: '#f6cfa4', cut: skin, grain: 0.45 }); mist(A, s, 0, 740, 0, 470, 1, 0, { color: '#4a1f1a', cut: skin, grain: 0.5 }); mist(A, s, 0, 800, 0, 640, 0.6, 0, { color: '#2f7a86', cut: skin, grain: 0.6 });
        for (const [x0, y0, x1, y1] of [[1180, 330, 1640, 300], [1200, 420, 1640, 430], [1190, 520, 1640, 570]]) { A.spray(s, (q) => { q.filter = `blur(${13 * A.k}px)`; q.strokeStyle = '#000'; q.lineWidth = 22; q.beginPath(); q.moveTo(x0, y0); q.lineTo(x1, y1); q.stroke(); }, { color: '#f9dcb4', alpha: 0.55, cut: skin, grain: 0.5 }); A.spray(s, (q) => { q.filter = `blur(${12 * A.k}px)`; q.strokeStyle = '#000'; q.lineWidth = 18; q.beginPath(); q.moveTo(x0, y0 + 32); q.lineTo(x1, y1 + 36); q.stroke(); }, { color: '#6b2f22', alpha: 0.55, cut: skin, grain: 0.5 }); }
        const cuff = (q) => { q.moveTo(300, 176); q.bezierCurveTo(400, 168, 452, 172, 476, 186); q.bezierCurveTo(500, 330, 500, 570, 476, 716); q.bezierCurveTo(440, 730, 380, 730, 300, 724); q.closePath(); }; A.spray(s, (q) => { q.filter = `blur(${10 * A.k}px)`; q.translate(16, 6); q.fillStyle = '#000'; q.beginPath(); cuff(q); q.fill(); }, { color: '#2a0f14', alpha: 0.6, cut: skin, grain: 0.4 }); solid(g, cuff, '#f8f0dc'); mist(A, s, 0, 740, 0, 380, 0.95, 0, { color: '#4a5a86', cut: cuff, grain: 0.5 }); g.strokeStyle = 'rgba(60,70,110,.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(462, 190); g.bezierCurveTo(484, 330, 484, 570, 462, 712); g.stroke();
        g.fillStyle = rad(g, 446, 590, 0, 26, [[0, '#fff6d2'], [0.4, '#e6ab41'], [1, '#6b3c12']]); g.beginPath(); g.arc(442, 598, 21, 0, 7); g.fill();
        const sleeve = (q) => { q.moveTo(-60, 128); q.lineTo(388, 140); q.bezierCurveTo(424, 330, 424, 580, 388, 762); q.lineTo(-60, 780); q.closePath(); }; solid(g, sleeve, '#16244c'); mist(A, s, 0, 120, 0, 400, 0.85, 0, { color: '#6b98b8', cut: sleeve, grain: 0.55 }); mist(A, s, 0, 790, 0, 520, 0.95, 0, { color: '#060a1a', cut: sleeve, grain: 0.5 }); g.fillStyle = '#e6ab41'; for (const y of [560, 612, 664]) { g.beginPath(); g.arc(352, y, 13, 0, 7); g.fill(); }
    });
    const near29 = (env) => plate('b29-near', env, (A, s) => { const g = s.g; g.fillStyle = '#b87650'; g.fillRect(s.x, s.y, s.w, s.h); mist(A, s, 0, -60, 0, 420, 0.95, 0, { color: '#f3c698', grain: 0.45 }); mist(A, s, 0, 960, 0, 400, 1, 0, { color: '#4a1f1a', grain: 0.5 }); A.spray(s, (q) => { q.fillStyle = rad(q, 830, 500, 380, 640, [[0, 'rgba(0,0,0,.75)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(s.x, s.y, s.w, s.h); }, { color: '#4a1c18', grain: 0.5 }); for (const f of [0, 1]) mist(A, s, f ? 1650 : -50, 0, f ? 1250 : 350, 0, 0.75, 0, { color: '#3a1720', grain: 0.55 }); });
    Film.add('B29', (g, s, sh, env) => {
        const b = beats(s), F = 0.42, Z = lerp(F, 1.12, smooth(1.35, 2.75, b)) * (1 + 0.05 * smooth(2.7, 8, b)), k = 4 * Z, jolt = 5 * hit(b, 1, 7) * cos(b * 30);
        g.save(); g.translate(800, 450 + jolt); g.save(); g.scale(Z / F, Z / F); g.translate(-800, -450); show(g, wrist(env)); g.restore(); { const n = smooth(0.62, 0.95, Z); if (n > 0) { g.save(); g.globalAlpha = n; g.scale(0.7 + 0.45 * Z, 0.7 + 0.45 * Z); g.translate(-800, -450); show(g, near29(env)); g.restore(); } }
        // the watch comes down, and on the beat the two halves of the bracelet close behind the wrist
        const lay = inn(-0.45, 0.42, b), kk = k * (1 + 0.5 * (1 - lay)) * (1 - 0.03 * hit(b, 0.42, 6)), shut = inn(0.3, 0.85, b); shade(g, 14 + 40 * (1 - lay), 26 + 120 * (1 - lay), 150 * k * (1.3 - 0.25 * lay), 130 * k, 0.55 * (0.4 + 0.6 * lay)); g.translate(0, -330 * (1 - lay));
        // The bracelet goes round the arm: laid row by row along a curve, each row from as far along it as is seen there, darker as it
        // turns away, and nothing past the edge, where it goes behind. Open it only droops; shut it follows the wrist (137 units from its middle)
        { const st = thing('watchStrap', 1.8), [bx, by, bw] = st.box, q = st.c.width / bw, a0 = lerp(0.42, Math.asin(100 / 137), shut), bend = lerp(0.0115, 1 / 137, shut), end = 100 + (1 - sin(a0)) / bend, p = kk * env.k, n = floor((end - 100) * p), along = (y) => (Math.asin(clamp(sin(a0) + y * bend)) - a0) / bend;
            const c = D.cv(Math.ceil(bw * p), n), t = c.getContext('2d'); for (let j = 0; j < n; j++) { const v0 = along(j / p), v1 = along((j + 1) / p), h = max(1, (v1 - v0) * q); t.drawImage(st.c, 0, clamp((-100 - v1 - by) * q, 0, st.c.height - h), st.c.width, h, 0, j, c.width, 1); }
            for (const f of [-1, 1]) { const u = D.cv(c.width, n), r = u.getContext('2d'); r.drawImage(c, 0, 0); r.globalCompositeOperation = 'source-atop'; r.fillStyle = lin(r, 0, 0, 0, n, f > 0 ? [[0, 'rgba(24,8,16,.12)'], [0.5, 'rgba(24,8,16,.4)'], [1, 'rgba(12,6,18,.92)']] : [[0, 'rgba(40,16,14,0)'], [0.55, 'rgba(40,16,14,.12)'], [1, 'rgba(30,12,16,.75)']]); r.fillRect(0, 0, u.width, n);
                g.save(); g.scale(kk, kk * f); for (const m of [-1, 1]) { g.fillStyle = lin(g, m * 44, 0, m * 60, 0, [[0, 'rgba(42,12,14,.55)'], [1, 'rgba(42,12,14,0)']]); g.fillRect(m > 0 ? 44 : -60, 92, 16, min(end, 133.4) - 92); } g.drawImage(u, bx, 100, bw, n / p); g.restore(); } }
        const w = thing('watch', Z > 0.6 ? 4 : 1.8, { hands: 0, strap: 0 }); Cast.put(g, w, 0, 0, kk); g.scale(kk / 4, kk / 4);
        const needle = (h, l, wd, c, y = 0) => { g.save(); g.translate(0, y); g.rotate(h); path(g, [[-l * 0.2, -wd * 0.4], [l * 0.6, -wd], [l, 0], [l * 0.6, wd], [-l * 0.2, wd * 0.4]], c); g.restore(); };
        // the race, in relief on a ring of sand between the figures and the hands: she and the three behind, from the side, their feet to the middle; the hare ahead, on the second hand
        const a = -PI / 2 - 0.35 + 1.02 * b + 0.05 * sin(b * TAU), P = (h, r) => [cos(h) * r, sin(h) * r], hoop = (r, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); };
        hoop(166, 94, rad(g, 0, 0, 119, 213, [[0, '#8a5426'], [0.16, '#c98f4c'], [0.6, '#dcae68'], [1, '#a86a30']])); for (const r of [134, 149, 165, 182, 198]) hoop(r, 1.4, 'rgba(96,48,22,.35)'); for (const r of [119, 213]) { hoop(r, 7, '#6b3c12'); hoop(r, 4, '#e6ab41'); hoop(r - 0.8, 1.5, '#fff0c4'); }
        const fine = Z > 0.75 ? 0.5 : 0.25;   // painted near the size it is seen at: shrunk much more, its edges depend on which frame was drawn first
        const relief = (d, h, r, q) => { const [x, y] = P(h, r), rot = h + PI / 2; Cast.put(g, d, x - 5, y + 7, q, { rot, tint: ['#3a1a0e', 1], alpha: 0.55 }); Cast.put(g, d, x + 1.6, y - 2, q, { rot, tint: ['#fff3cf', 1], alpha: 0.9 }); Cast.put(g, d, x, y, q, { rot }); };
        for (const i of [3, 2, 1, 0]) relief(dog(Cast.gallop(sh.t, i * 0.27), { k: fine, number: i + 1, coat: RUN.coat[i] }), a - 0.8 - i * 0.84 + 0.03 * sin(b * 1.7 + i * 2), [130, 134, 129, 133][i], 0.34);
        for (const [h, l, wd] of [[-PI / 2 + 2.1 + b * 0.13, 112, 13], [-PI / 2 + 0.4 + b * 0.8, 232, 10]]) { g.save(); g.globalAlpha = 0.3; needle(h, l, wd, '#4a2c18', 9); g.restore(); needle(h, l, wd, '#16244c'); needle(h, l * 0.96, wd * 0.36, '#6b98b8'); }
        g.save(); g.globalAlpha = 0.3; needle(a, 150, 4, '#4a2c18', 8); g.restore(); needle(a, 148, 4.4, '#b87a2c'); needle(a, 144, 1.6, '#fff0c4'); relief(thing('hareSide', fine, { arm: 0 }), a, 166, 0.36);
        g.fillStyle = rad(g, 4, -5, 0, 22, [[0, '#fff6d2'], [0.45, '#e6ab41'], [1, '#6b3c12']]); g.beginPath(); g.arc(0, 0, 19, 0, 7); g.fill();
        // the glass
        lit(g, 0.34, () => { g.fillStyle = lin(g, -200, -260, 60, 120, [[0, 'rgba(255,255,255,.95)'], [0.55, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]); g.beginPath(); g.arc(0, 0, 306, PI * 0.93, PI * 1.62); g.quadraticCurveTo(-40, -110, cos(PI * 0.93) * 306, sin(PI * 0.93) * 306); g.fill(); });
        glints(g, [[300, -250, 190, 1, 3], [-330, -200, 150, 3, 3], [380, 20, 150, 5, 3], [280, -270, 170, 7, 3]], b);
        g.restore(); paper(g, env);
    });

    // ==== B31 · the altar ==================================================================
    // Back to front: rays turning · the aeroplane · [one painting: vault, yachts, steps, cars, cups, watch, glasses]
    // · the dark that comes down over all of it · the pool of light · she, tied to the lowest step.
    const altar = (env) => { const e2 = { ...env, k: env.k * 1.7 }; return once('altar', () => Store.plate('b2', 'b31-altar', e2, [0, 0, 1600, 960], (g) => {
        const step = (w, y, h, c) => { const x = 800 - w, G = lin(g, x, 0, x + 2 * w, 0, [[0, mix(c, '#050914', 0.5)], [0.5, mix(c, '#8fb4c8', 0.3)], [0.74, mix(c, '#8fb4c8', 0.55)], [1, mix(c, '#050914', 0.3)]]); g.fillStyle = G; g.beginPath(); g.roundRect(x, y, 2 * w, h, [12, 12, 0, 0]); g.fill(); const n = Math.round(w / 15); for (let i = 0; i <= n * 2; i++) { g.fillStyle = 'rgba(5,9,22,.4)'; g.fillRect(x + i * w / n, y + 12, 2, h - 12); } g.fillStyle = '#c98a34'; g.beginPath(); g.roundRect(x - 5, y - 2, 2 * w + 10, 9, 5); g.fill(); g.fillStyle = '#fff0c4'; g.fillRect(x, y - 1, 2 * w, 2.4); g.fillStyle = lin(g, 0, y + 7, 0, y + 40, [[0, 'rgba(4,7,18,.75)'], [1, 'rgba(4,7,18,0)']]); g.fillRect(x, y + 7, 2 * w, 33); };
        const put = (n, x, y, k, o = {}, q = 2.6, p) => Cast.put(g, thing(n, q, p), x, y, k, o);
        step(300, 440, 120, '#1a3164'); shade(g, 800, 380, 210, 200, 0.6); put('vaultDoor', 800, 362, 1.36, {}, 2.6);
        step(640, 470, 110, '#152a5a'); for (const f of [-1, 1]) { shade(g, 800 + f * 400, 474, 230, 14, 0.7); put('yacht', 800 + f * 402, 474, 1.04, { flip: f < 0 }, 2); }
        for (const [x, k] of [[168, 0.62], [104, 0.46]]) for (const f of [-1, 1]) put('cup', 800 + f * x, 474, k, { flip: f < 0 }, 1.2);
        step(700, 606, 120, '#12224e'); for (const f of [-1, 1]) { shade(g, 800 + f * 430, 610, 250, 16, 0.75); put('car', 800 + f * 432, 609, 1.02, { flip: f < 0 }, 2); }
        for (const [x, k] of [[168, 0.7], [104, 0.52]]) for (const f of [-1, 1]) { shade(g, 800 + f * x, 610, 46 * k * 1.6, 8, 0.7); put('cup', 800 + f * x, 610, k, { flip: f < 0 }, 1.2); }
        shade(g, 800, 580, 110, 130, 0.55); put('watch', 800, 574, 0.56, {}, 1.4);
        step(770, 724, 130, '#0f1d44'); for (let i = 0; i < 6; i++) for (const f of [-1, 1]) { const x = 74 + i * 104, k = i % 2 ? 0.46 : 0.6; shade(g, 800 + f * x, 728, 60 * k, 8, 0.7); if (i === 2 || i === 5) put('drink', 800 + f * x, 728, 0.52, { flip: f < 0 }, 1.2); else put('cup', 800 + f * x, 728, k, { flip: f < 0 }, 1.2); }
        step(860, 812, 200, '#0b1736');
        // the ring she is tied to, in the lowest step
        g.fillStyle = '#6b3c12'; g.beginPath(); g.arc(860, 838, 9, 0, 7); g.fill(); g.strokeStyle = '#e6ab41'; g.lineWidth = 4.4; g.beginPath(); g.arc(860, 850, 11, 0, 7); g.stroke();
    }, VER + step31)); }, step31 = 'c';
    // a sun of gold blades, behind everything but the rays
    const blades = (env) => plate('b31-blades', env, (A, q) => { const g = q.g;
        for (let i = 0; i < 25; i++) { const h = PI + (i + 0.5) / 25 * PI, l = i % 2 ? 420 : 330, w = 0.045; path(g, [[800 + cos(h - w) * 150, 370 + sin(h - w) * 150], [800 + cos(h) * l, 370 + sin(h) * l], [800 + cos(h + w) * 150, 370 + sin(h + w) * 150]], i % 2 ? '#e6ab41' : '#a86a28'); }
    });
    Film.add('B31', (g, s, sh, env) => {
        const b = beats(s), u = clamp(b / 6.1), e = u * u * (3 - 2 * u), kick = fract(b) < 0.5 && b < 6 ? 0.012 * hit(fract(b), 0, 6) : 0, z = exp(lerp(Math.log(2.75), Math.log(0.94), 1 - (1 - e) ** 1.25)) * (1 + kick), cy = lerp(178, 478, smooth(0, 0.86, u)), dim = smooth(5.2, 6.6, b);
        g.fillStyle = '#0a1430'; g.fillRect(0, 0, 1600, 900); g.save(); g.translate(800, 450); g.scale(z, z); g.translate(-800, -cy);
        g.fillStyle = lin(g, 0, -200, 0, 1100, [[0, '#13244e'], [0.6, '#0c1838'], [1, '#050914']]); g.fillRect(-500, -400, 2600, 1700); at(g, 800, 362, 1, 0.05 * b, () => { const near = smooth(1.55, 1.9, z); g.save(); g.globalAlpha = 1 - near; if (near < 1) show(g, rays('b31-rays', env, 1200, 20, '#e09a34', { fill: 0.7 })); g.globalAlpha = near; if (near > 0) { g.scale(0.42, 0.42); show(g, rays('b31-rays2', env, 1500, 20, '#e09a34', { fill: 0.7, fall: 2800 })); } g.restore(); }); glow(g, env, 800, 330, 560, 0.75 + 0.2 * pulse(b), '#ffc45e');
        show(g, blades(env)); const pl = thing('plane', 3), pk = 1.22, py = 190 + 3 * sin(b); shade(g, 800, py + 40, 300, 130, 0.45, '10,16,40'); Cast.put(g, pl, 800, py, pk); for (const [x, y, r] of pl.d.props) { g.save(); g.translate(800 + x * pk, py + y * pk); g.scale(1, 0.32); g.fillStyle = 'rgba(255,246,222,.28)'; g.beginPath(); g.arc(0, 0, r * pk, 0, 7); g.fill(); for (let i = 0; i < 3; i++) { const q = b * 10 + x + i * TAU / 3; path(g, [[0, 0], [cos(q) * r * pk, sin(q) * r * pk], [cos(q + 0.5) * r * pk, sin(q + 0.5) * r * pk]], 'rgba(255,250,232,.6)'); } g.restore(); }
        show(g, altar(env));
        glints(g, [[800, 90, 60, 0, 3], [740, 300, 70, 1, 3], [1030, 400, 80, 2, 3], [570, 400, 80, 2.1, 3], [840, 548, 60, 3, 3], [1240, 545, 70, 4, 3], [360, 545, 70, 4.1, 3], [960, 660, 60, 5, 3], [640, 660, 60, 5.1, 3]], b);
        // all of it goes dark, and there she is
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = lin(g, 0, 0, 0, 960, [[0, `rgba(40,52,104,${0.35 * dim})`], [0.75, `rgba(28,36,80,${0.75 * dim})`], [1, `rgba(16,20,48,${0.8 * dim})`]]); g.fillRect(-500, -400, 2600, 1700); g.restore();
        const X = 762, Y = 902, k = 0.42, d = dog('sit', { k: 1 }), n = throat(d, X, Y, k); glow(g, env, X + 10, Y - 26, 250, 0.35 + 0.6 * dim, '#ffe6b0', 150); g.save(); g.translate(X + 8, Y + 2); g.scale(1, 0.1); g.fillStyle = rad(g, 0, 0, 0, 150, [[0, `rgba(255,238,196,${0.5 + 0.4 * dim})`], [0.6, `rgba(255,232,180,${0.35 + 0.4 * dim})`], [1, 'rgba(255,232,180,0)']]); g.beginPath(); g.arc(0, 0, 150, 0, 7); g.fill(); g.restore();
        Cast.shadow(g, d, X, Y, k, { lean: -0.6, lay: 0.12, alpha: 0.7 }); Cast.put(g, d, X, Y, k); band(g, d, X, Y, k, 1, true); lead(g, n, [860, 860], 18 + 3 * sin(b * 1.7), 3); g.fillStyle = '#c98a34'; g.beginPath(); g.arc(860, 838, 6, 0, 7); g.fill(); for (const [c, w] of [['#6b3c12', 5], ['#ffe2a0', 2.4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(860, 850, 11, 0, 7); g.stroke(); }
        g.restore(); paper(g, env);
    });
})();
