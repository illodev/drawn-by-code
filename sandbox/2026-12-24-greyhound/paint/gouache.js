// Gouache nocturne: opaque paint laid with a flat brush, for the slow third of the film.
//
// What this manner really does (studio colour keys of the 1940s, nocturnes in body colour):
//  1. EDGES. A knife edge where a light plane meets a dark one; everywhere else the edge is
//     lost: the same value on both sides, or a stroke that runs over it. There is no line.
//  2. LIGHT. One source. The lit planes are few, cream, thick and laid last; most of the sheet
//     sits in the lower third of the scale. Form turns in four or five planes of tone, side
//     by side, and the join between two planes is a dry stroke, not a blend.
//  3. SHADOW IS COLOUR. Ultramarine, bottle green, violet; the darkest dark is a deep blue.
//     A shadow next to a lit thing takes its reflection.
//  4. TEXTURE is the tool's: bristle streaks along the stroke, a ragged tail where the paint
//     runs out, and the paper's tooth, which shows only in those dry passages.
//  5. IT SIMPLIFIES: big shapes first; a wall is a few courses of brick that emerge where the
//     light needs them and sink where it does not; straw is masses, then single stalks.
//  6. IT NEVER outlines, never fades a flat fill with a gradient, never glows, never blurs.
//     Mist is a run of broken, paler strokes.
//
// Everything is painted by one software brush (`stroke`, `line`) into sheets of premultiplied
// float paint, once, and then blitted. `work` paints a lit form from its value field with
// dabs from large to small, each one as long as the plane it lies on lets it be.
const Gouache = (() => {
    const { floor, ceil, min, max, abs, sqrt, sin, cos, atan2, hypot, PI, round } = Math;
    const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const hex = (h) => (typeof h === 'string' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h);
    const mixC = (a, b, t) => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];
    // A ramp is a row of mixed colours on the palette, dark to light. ramp(v), v in 0..1.
    function ramp(list) {
        const c = list.map(hex), n = c.length - 1;
        return (v) => { const x = clamp(v) * n, i = min(n - 1, floor(x)); return mixC(c[i], c[i + 1], x - i); };
    }

    // ---- value noise and the paper's tooth -------------------------------------------
    const LAT = 256, table = (() => { const r = Motion.rng('gouache-lattice'), t = new Float32Array(LAT * LAT); for (let i = 0; i < t.length; i++) t[i] = r(); return t; })();
    function noise(x, y, px = LAT, py = LAT) { // 0..1; px, py: the period in cells
        const a = floor(x), b = floor(y); let u = x - a, v = y - b;
        u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const w = (n, p) => ((n % p) + p) % p, i = w(a, px), j = w(a + 1, px), k = w(b, py) * LAT, l = w(b + 1, py) * LAT;
        return mix(mix(table[k + i], table[k + j], u), mix(table[l + i], table[l + j], u), v);
    }
    const fbm = (x, y, n = 4) => { let s = 0, a = 0.5, t = 0; for (let i = 0; i < n; i++) { s += a * noise(x + i * 37.3, y + i * 17.1); t += a; a *= 0.5; const u = x * 1.6 + y * 1.2; y = y * 1.6 - x * 1.2; x = u; } return s / t; };
    // Cold-pressed paper: a tile of 1024, equalised so tooth < q covers q of the sheet.
    const TN = 1024;
    let TOOTH = null;
    function tooth() {
        if (TOOTH) return TOOTH;
        const v = new Float32Array(TN * TN), r = Motion.rng('tooth');
        for (let y = 0, i = 0; y < TN; y++) for (let x = 0; x < TN; x++, i++) {
            v[i] = 0.5 * noise(x * 250 / TN, y * 250 / TN, 250, 250) + 0.4 * noise(x * 170 / TN + 40, y * 196 / TN + 9, 170, 196) + 0.16 * noise(x * 60 / TN + 7, y * 70 / TN, 60, 70) + 0.03 * r();
        }
        const hist = new Uint32Array(4096); let lo = 9, hi = -9;
        for (const q of v) { if (q < lo) lo = q; if (q > hi) hi = q; }
        const bin = (q) => min(4095, floor((q - lo) / (hi - lo) * 4095.99));
        for (const q of v) hist[bin(q)]++;
        const cdf = new Float32Array(4096); let s = 0;
        for (let i = 0; i < 4096; i++) { s += hist[i]; cdf[i] = s / v.length; }
        for (let i = 0; i < v.length; i++) v[i] = cdf[bin(v[i])];
        return (TOOTH = v);
    }

    // ---- sheets and masks ------------------------------------------------------------
    // A sheet covers the box {x, y, w, h} of a drawing's own units at k pixels a unit; `out`
    // is the output's scale (pixels per unit of the 1600 frame), which sizes the paper's grain.
    function sheet(box, k, seed = 'sheet', out = k) {
        const w = ceil(box.w * k), h = ceil(box.h * k);
        return { x: box.x, y: box.y, k, w, h, out, p: new Float32Array(w * h * 4), r: Motion.rng(seed), v: null, m: null };
    }
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    function toCanvas(S, mask) {
        const c = cv(S.w, S.h), g = c.getContext('2d'), im = g.createImageData(S.w, S.h), d = im.data, p = S.p;
        for (let i = 0, j = 0; j < d.length; i++, j += 4) {
            const a = p[j + 3]; if (a <= 0.003) continue;
            d[j] = p[j] / a + 0.5; d[j + 1] = p[j + 1] / a + 0.5; d[j + 2] = p[j + 2] / a + 0.5; d[j + 3] = 255 * min(1, a) * (mask ? mask[i] : 1) + 0.5;
        }
        g.putImageData(im, 0, 0);
        return c;
    }
    // Cover of anything drawn with an ordinary 2D context, inside the box of points `b`.
    function mask(S, bbox, fn) {
        const x0 = max(0, floor((bbox.x - S.x) * S.k) - 2), y0 = max(0, floor((bbox.y - S.y) * S.k) - 2);
        const x1 = min(S.w, ceil((bbox.x + bbox.w - S.x) * S.k) + 2), y1 = min(S.h, ceil((bbox.y + bbox.h - S.y) * S.k) + 2);
        const w = max(1, x1 - x0), h = max(1, y1 - y0), c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true });
        g.setTransform(S.k, 0, 0, S.k, -S.x * S.k - x0, -S.y * S.k - y0);
        fn(g);
        const d = g.getImageData(0, 0, w, h).data, a = new Float32Array(w * h);
        for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
        return { x: x0, y: y0, w, h, a };
    }
    const bounds = (pts, e = 0) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of pts) { a = min(a, p[0]); b = min(b, p[1]); c = max(c, p[0]); d = max(d, p[1]); } return { x: a - e, y: b - e, w: c - a + 2 * e, h: d - b + 2 * e }; };
    const trace = (g, pts) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); };
    const polyMask = (S, pts, smoothed) => mask(S, bounds(pts, 3), (g) => { if (smoothed) { g.beginPath(); Galga.closed(g, pts); } else trace(g, pts); g.fill(); });

    // ---- the brush --------------------------------------------------------------------
    // A flat brush pressed along an arc. x, y: the middle; len, wid in the sheet's units;
    // ang: direction of travel. o: bend (sagitta), dry 0..1, rag (ends), tint (how much the
    // bristles differ), a (opacity), clip (a mask), tip [in, out] (tapering lengths, in units),
    // tooth (0.42: how much of the dryness is the paper's grain and how much long bristle streaks),
    // val, mat (what the painter's memory records), wipe (takes paint off instead).
    const NB = 96, bLoad = new Float32Array(NB + 2), bS = new Float32Array(NB + 2), bE = new Float32Array(NB + 2), bT = new Float32Array(NB + 2);
    function stroke(S, x, y, len, wid, ang, col, o = {}) {
        const { k, w, h, p, r } = S, T = tooth(), ts = 1.2 / S.out, cx = (x - S.x) * k, cy = (y - S.y) * k;
        const L = max(0.8, len * k / 2), W = max(0.25, wid * k / 2), ca = cos(ang), sa = sin(ang), be = (o.bend ?? 0) * k, c2 = be / (L * L);
        const dry = o.dry ?? 0.35, rag = (o.rag ?? 0.5) * min(W, L * 0.5), tint = o.tint ?? 0.05, op = o.a ?? 1, clip = o.clip, mem = S.v;
        const tin = (o.tip?.[0] ?? 0) * k, tout = (o.tip?.[1] ?? 0) * k, wipe = o.wipe, tw = o.tooth ?? 0.42;
        const nb = clamp(round(W * 1.25), 3, NB);
        const sd = r() * 251, hw = clamp(2.6 / W, 0.12, 0.6); let slow = 0;
        for (let i = 0; i < nb; i++) {
            slow = slow * 0.55 + (r() - 0.5) * 0.9;
            bLoad[i] = clamp(0.5 + slow); bS[i] = r() * rag * 0.55; bE[i] = r() * rag * 1.5; bT[i] = (r() - 0.5) * 1.3 + slow * 0.8;
        }
        bLoad[nb] = bLoad[nb - 1]; bS[nb] = bS[nb - 1]; bE[nb] = bE[nb - 1]; bT[nb] = bT[nb - 1];
        const ex = abs(ca) * L + abs(sa) * (W + abs(be)) + 2, ey = abs(sa) * L + abs(ca) * (W + abs(be)) + 2;
        const x0 = max(0, floor(cx - ex)), x1 = min(w - 1, ceil(cx + ex)), y0 = max(0, floor(cy - ey)), y1 = min(h - 1, ceil(cy + ey));
        const R = col[0], G = col[1], B = col[2], thin = min(1, 2 * W);
        for (let py = y0; py <= y1; py++) for (let px = x0; px <= x1; px++) {
            const dx = px + 0.5 - cx, dy = py + 0.5 - cy, a = dx * ca + dy * sa;
            if (a < -L - 1 || a > L + 1) continue;
            const b = dy * ca - dx * sa - c2 * a * a + be * 0.5;
            let wd = W; if (tin && a + L < tin) wd *= sqrt(max(0, (a + L) / tin)); if (tout && L - a < tout) wd *= sqrt(max(0, (L - a) / tout));
            let c = wd - abs(b) + 0.5; if (c <= 0) continue; if (c > 1) c = 1; if (c > thin) c = thin;
            const f = clamp((b / W + 1) * 0.5) * (nb - 1), i = f | 0, t = f - i;
            const ld = bLoad[i] + (bLoad[i + 1] - bLoad[i]) * t, s = a + L - bS[i], e = L - a - bE[i];
            if (s < 0 || e < 0) continue; if (s < 1) c *= s; if (e < 1) c *= e;
            const u = (a + L) / (2 * L), th = T[(((py * ts) & 1023) << 10) | ((px * ts) & 1023)];
            // the paint runs out hair by hair (long streaks), and then on the crests of the paper
            const hair = 0.5 * noise(sd + b * 0.7, sd * 0.37 + a * 0.017) + 0.5 * noise(sd * 1.7 + b * hw, sd * 0.61 + a * 0.011), q = (1.2 - dry * (0.3 + 1.05 * u * sqrt(u)) * (1.75 - 1.5 * ld) - th * tw - hair * (1.04 - tw)) * 3.4;
            if (q <= 0) continue; if (q < 1) c *= q;
            const n = py * w + px;
            if (clip) { const mx = px - clip.x, my = py - clip.y; if (mx < 0 || my < 0 || mx >= clip.w || my >= clip.h) continue; c *= clip.a[my * clip.w + mx]; }
            c *= op; if (c <= 0.004) continue;
            const j = n * 4, ic = 1 - c;
            if (wipe) { p[j] *= ic; p[j + 1] *= ic; p[j + 2] *= ic; p[j + 3] *= ic; continue; }
            const m = 1 + tint * (bT[i] + (bT[i + 1] - bT[i]) * t) + (th - 0.5) * 0.045 + (wd - abs(b) < 1.4 && W > 4 ? -0.03 : 0);
            p[j] = p[j] * ic + min(255, R * m) * c; p[j + 1] = p[j + 1] * ic + min(255, G * m) * c; p[j + 2] = p[j + 2] * ic + min(255, B * m) * c; p[j + 3] = p[j + 3] * ic + c;
            if (mem && o.val !== undefined) { mem[n] = mem[n] * ic + o.val * c; if (c > 0.5) S.m[n] = o.mat ?? 0; }
        }
    }
    // A round brush drawn along a polyline [[x, y, press?], …]: ropes, stalks, wires, whiskers.
    // wid: the width at full press; o: dry, a, tint, clip, tip [in, out], closed.
    function line(S, pts, wid, col, o = {}) {
        const { k, w, h, p, r } = S, T = tooth(), ts = 1.2 / S.out, P = o.closed ? [...pts, pts[0]] : pts;
        let tot = 0; const acc = [0];
        for (let i = 1; i < P.length; i++) { tot += hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); acc.push(tot); }
        if (tot <= 0) return;
        const bb = bounds(P, wid + 2 / k), x0 = max(0, floor((bb.x - S.x) * k)), y0 = max(0, floor((bb.y - S.y) * k)), bw = min(w, ceil((bb.x + bb.w - S.x) * k)) - x0, bh = min(h, ceil((bb.y + bb.h - S.y) * k)) - y0;
        if (bw <= 0 || bh <= 0) return;
        const C = new Float32Array(bw * bh), U = new Float32Array(bw * bh), dry = o.dry ?? 0.15, tin = o.tip?.[0] ?? 0, tout = o.tip?.[1] ?? 0, W = wid * k / 2, sd = r() * 200;
        const n = max(2, ceil(tot * k / max(0.45, min(1.6, W * 0.5))));
        for (let s = 0, i = 0; s <= n; s++) {
            const d = tot * s / n; while (i < P.length - 2 && acc[i + 1] < d) i++;
            const f = (d - acc[i]) / max(1e-6, acc[i + 1] - acc[i]), A = P[i], B = P[i + 1];
            let R = W * mix(A[2] ?? 1, B[2] ?? 1, f) * (1 + (noise(sd + d * k * 0.09, 3.3) - 0.5) * (o.wob ?? 0.35));
            if (tin && d < tin) R *= sqrt(d / tin); if (tout && tot - d < tout) R *= sqrt((tot - d) / tout);
            const X = (mix(A[0], B[0], f) - S.x) * k - x0, Y = (mix(A[1], B[1], f) - S.y) * k - y0, lim = min(1, 2 * R), e = R + 1;
            for (let py = max(0, floor(Y - e)); py <= min(bh - 1, Y + e); py++) for (let px = max(0, floor(X - e)); px <= min(bw - 1, X + e); px++) {
                const q = min(lim, R - hypot(px + 0.5 - X, py + 0.5 - Y) + 0.5), m = py * bw + px;
                if (q > C[m]) { C[m] = q; U[m] = s / n; }
            }
        }
        const op = o.a ?? 1, clip = o.clip, tint = o.tint ?? 0.05;
        for (let y = 0, m = 0; y < bh; y++) for (let x = 0; x < bw; x++, m++) {
            let c = C[m]; if (c <= 0) continue;
            const px = x + x0, py = y + y0, th = T[(((py * ts) & 1023) << 10) | ((px * ts) & 1023)], q = (1.16 - dry * (0.35 + U[m]) - th * 0.36 - noise(sd + 31 + U[m] * tot * k * 0.045, 17.7) * 0.62) * 3.4;
            if (q <= 0) continue; if (q < 1) c *= q;
            if (clip) { const mx = px - clip.x, my = py - clip.y; if (mx < 0 || my < 0 || mx >= clip.w || my >= clip.h) continue; c *= clip.a[my * clip.w + mx]; }
            c *= op; const j = (py * w + px) * 4, ic = 1 - c;
            if (o.wipe) { for (let z = 0; z < 4; z++) p[j + z] *= ic; continue; }
            const t = 1 + tint * (noise(sd + U[m] * tot * k * 0.05, 9.1) - 0.5) * 2 + (th - 0.5) * 0.04;
            p[j] = p[j] * ic + min(255, col[0] * t) * c; p[j + 1] = p[j + 1] * ic + min(255, col[1] * t) * c; p[j + 2] = p[j + 2] * ic + min(255, col[2] * t) * c; p[j + 3] = p[j + 3] * ic + c;
        }
    }

    // ---- laying in ----------------------------------------------------------------------
    // Fills a mask with side-by-side flat strokes. col(x, y, r) → colour (or null to leave
    // the paper), ang: a number or (x, y) → angle. o: w, l (units), gap, dry, tint, bend, edge.
    function lay(S, M, col, ang, o = {}) {
        const { k, r } = S, w = o.w ?? 20, l = o.l ?? w * 3.2, sx = l * (o.gap ?? 0.5), sy = w * (o.gapY ?? 0.62), cells = [];
        const bx = M.x / k + S.x, by = M.y / k + S.y, bw = M.w / k, bh = M.h / k, A0 = typeof ang === 'number' ? ang : ang(bx + bw / 2, by + bh / 2), ca = cos(A0), sa = sin(A0);
        const R = hypot(bw, bh) / 2 + l * 0.3, mx = bx + bw / 2, my = by + bh / 2;
        for (let v = -R; v <= R; v += sy) for (let u = -R + (r() * sx); u <= R; u += sx) cells.push([u, v]);
        for (let i = cells.length - 1; i > 0; i--) { const j = floor(r() * (i + 1)); [cells[i], cells[j]] = [cells[j], cells[i]]; }
        for (const [u0, v0] of cells) {
            const u = u0 + (r() - 0.5) * sx * 0.7, v = v0 + (r() - 0.5) * sy * 0.7, x = mx + u * ca - v * sa, y = my + u * sa + v * ca;
            const ix = floor((x - S.x) * k) - M.x, iy = floor((y - S.y) * k) - M.y, e = ceil(w * k * 0.4);
            if (ix < -e || iy < -e || ix >= M.w + e || iy >= M.h + e) continue;
            if (M.a[clamp(iy, 0, M.h - 1) * M.w + clamp(ix, 0, M.w - 1)] < 0.05 && !(o.edge ?? true)) continue;
            const c = col(x, y, r); if (!c) continue;
            stroke(S, x, y, l * (0.65 + r() * 0.7), w * (0.75 + r() * 0.5), (typeof ang === 'number' ? ang : ang(x, y)) + (r() - 0.5) * (o.sway ?? 0.12), c, { dry: (o.dry ?? 0.35) * (0.6 + r() * 0.8), clip: M, tint: o.tint, rag: o.rag, a: o.a, bend: (o.bend ?? 0) * (r() - 0.5) });
        }
    }

    // ---- painting a lit form ------------------------------------------------------------
    // F: { A cover, V value 0..1, M material index, T stroke angle, T2 the same unsmoothed for
    // the `fine` passes (so small dabs run along an edge and never across it), W warmth −1..1 (all at the
    // sheet's pixels), ramps [fn, …], steps (planes of tone) }. passes, large to small:
    // (F.broken: how far each dab's temperature strays, warm or cold, from its neighbours'.)
    // { w, l, err, gap, dry, snap, tol, where(px, py) }: with `err`, a dab is only laid where the
    // paint so far is that far from the value wanted, so detail goes where the form asks for it.
    const WARM = [22, 9, -16], COOL = [-12, -2, 14];
    function work(S, F, passes) {
        const { w, h, k, r } = S, { A, V, M, W } = F, n = w * h, clip = { x: 0, y: 0, w, h, a: A }, steps = F.steps ?? 6;
        S.v = new Float32Array(n).fill(-1); S.m = new Uint8Array(n).fill(255);
        for (const q of passes) {
            const bw = q.w * k, st = max(1, bw * (q.gap ?? 0.5)), cells = [], tol = q.tol ?? 0.13, T = q.fine && F.T2 ? F.T2 : F.T;
            for (let y = st / 2; y < h; y += st) for (let x = st / 2; x < w; x += st) cells.push(x, y);
            for (let i = cells.length / 2 - 1; i > 0; i--) { const j = floor(r() * (i + 1)), a = cells[i * 2], b = cells[i * 2 + 1]; cells[i * 2] = cells[j * 2]; cells[i * 2 + 1] = cells[j * 2 + 1]; cells[j * 2] = a; cells[j * 2 + 1] = b; }
            for (let c = 0; c < cells.length; c += 2) {
                const x = clamp(cells[c] + (r() - 0.5) * st, 0, w - 1), y = clamp(cells[c + 1] + (r() - 0.5) * st, 0, h - 1), i = (y | 0) * w + (x | 0);
                if (A[i] < 0.35 || (q.where && !q.where(x, y, i))) continue;
                const v0 = V[i], m = M ? M[i] : 0, a0 = T[i], ca = cos(a0), sa = sin(a0);
                if (q.err) {
                    let e = 0, z = 0; const d = bw * 0.3;
                    for (let t = 0; t < 5; t++) { const X = x + (t === 1 ? ca : t === 2 ? -ca : t === 3 ? -sa : t === 4 ? sa : 0) * d, Y = y + (t === 1 ? sa : t === 2 ? -sa : t === 3 ? ca : t === 4 ? -ca : 0) * d; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const j = (Y | 0) * w + (X | 0); if (A[j] < 0.3 || (M && M[j] !== m) || abs(V[j] - v0) > tol) continue; e += abs(S.v[j] - V[j]) + (S.m[j] !== m ? 0.5 : 0); z++; }
                    if (z === 0 || e / z < q.err) continue;
                }
                // how far the plane runs each way
                const lim = q.l * k / 2, far = [0, 0]; let sum = 0, cnt = 0, wm = 0;
                for (let s = 0; s < 2; s++) { const f = s ? 1 : -1; let d = 0; for (; d < lim; d += 1.5) { const X = x + ca * d * f, Y = y + sa * d * f; if (X < 0 || Y < 0 || X >= w || Y >= h) break; const j = (Y | 0) * w + (X | 0); if (A[j] < 0.2 || (M && M[j] !== m) || abs(V[j] - v0) > tol) break; sum += V[j]; wm += W ? W[j] : 0; cnt++; } far[s] = d; }
                let L = far[0] + far[1]; if (L < bw * 0.9) L = bw * 0.9;
                const o = clamp((far[1] - far[0]) / 2, -lim, lim), X = x + ca * o, Y = y + sa * o; let v = cnt ? sum / cnt : v0;
                v += (r() - 0.5) * (q.jit ?? 0.05); v = mix(v, round(v * steps) / steps, q.snap ?? 0.6);
                const g = (W && cnt ? wm / cnt : 0) + (r() - 0.5) * (F.broken ?? 0); let col = F.ramps[m](v); if (g) { const z = g > 0 ? WARM : COOL, f = abs(g); col = [col[0] + z[0] * f, col[1] + z[1] * f, col[2] + z[2] * f]; }
                const j2 = clamp((Y + sa * L * 0.4) | 0, 0, h - 1) * w + clamp((X + ca * L * 0.4) | 0, 0, w - 1); let da = T[j2] - a0; da = atan2(sin(da), cos(da)); if (abs(da) > 1.2) da = 0;
                stroke(S, X / k + S.x, Y / k + S.y, L / k, q.w * (0.75 + r() * 0.5), a0 + (r() - 0.5) * (q.sway ?? 0.16), col, { dry: (q.dry ?? 0.4) * (0.5 + r()), bend: clamp(da, -0.7, 0.7) * L / k * 0.16, clip, val: v0, mat: m, tint: q.tint ?? 0.045, rag: q.rag ?? 0.7, a: q.a });
            }
        }
        S.v = S.m = null; seal(S, A);
    }
    // Where the form's own edge was missed by every dab, the nearest paint is pulled over it,
    // so the contour is the drawing's and not the brush's.
    function seal(S, A) {
        const { w, h, p } = S, at = [-1, 1, -w, w, -w - 1, 1 - w, w - 1, w + 1];
        for (let q = 0; q < 5; q++) {
            const todo = [];
            for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
                const i = y * w + x; if (A[i] <= 0.002) continue; const j = i * 4, a = p[j + 3]; if (a >= 0.995) continue;
                if (a > 0.4) { for (let z = 0; z < 4; z++) p[j + z] /= a; continue; }
                let c = 0, R = 0, G = 0, B = 0; for (const d of at) { const n = (i + d) * 4; if (p[n + 3] > 0.9) { c++; R += p[n]; G += p[n + 1]; B += p[n + 2]; } }
                if (c) todo.push(j, R / c, G / c, B / c);
            }
            for (let t = 0; t < todo.length; t += 4) { const j = todo[t]; p[j] = todo[t + 1]; p[j + 1] = todo[t + 2]; p[j + 2] = todo[t + 3]; p[j + 3] = 1; }
        }
    }
    // Directions along the form: perpendicular to the way the surface leans, smoothed as
    // doubled angles so neighbours agree; where the form is flat, `rest` decides.
    function along(NX, NY, A, w, h, rad, rest = 0) {
        const n = w * h, C = new Float32Array(n), D = new Float32Array(n), O = new Float32Array(n);
        for (let i = 0; i < n; i++) { if (A[i] < 0.1) continue; const x = -NY[i], y = NX[i]; C[i] = x * x - y * y + 0.03 * cos(2 * rest); D[i] = 2 * x * y + 0.03 * sin(2 * rest); }
        for (let t = 0; t < 2; t++) { blur(C, w, h, rad); blur(D, w, h, rad); }
        for (let i = 0; i < n; i++) O[i] = atan2(D[i], C[i]) / 2;
        return O;
    }
    function blur(a, w, h, r) {
        const t = new Float32Array(max(w, h)), run = (o, s, n) => { let q = 0; for (let i = -r; i <= r; i++) q += a[o + clamp(i, 0, n - 1) * s]; for (let i = 0; i < n; i++) { t[i] = q / (2 * r + 1); q += a[o + min(n - 1, i + r + 1) * s] - a[o + max(0, i - r) * s]; } for (let i = 0; i < n; i++) a[o + i * s] = t[i]; };
        r = max(1, round(r));
        for (let y = 0; y < h; y++) run(y * w, 1, w);
        for (let x = 0; x < w; x++) run(x, w, h);
        return a;
    }

    // ---- the dog -------------------------------------------------------------------------
    // The coat's colours by light: white fur, cinnamon fur, the ear's inside, the race jacket.
    const COAT = {
        white: ramp(['#0e162b', '#17233e', '#233855', '#38556f', '#5f7f90', '#9cb1b2', '#d5d7c6', '#f3ecd6', '#fffbee']),
        cinnamon: ramp(['#110e20', '#1d1830', '#30253c', '#4b353f', '#70483d', '#986245', '#c28b5e', '#e2b886', '#f7ddb2']),
        jacket: ramp(['#1c0716', '#36091c', '#5e0c1f', '#8f1220', '#bd1a24', '#da3a34', '#ee6a50']),
    };
    // What is not fur on a head (rig/dog.js, visage): bare skin, leather, gums, tongue, teeth, an ear's inside, the eye.
    // The muzzle in gouache: a few mixed greys laid along the wire, a dry light on it, the leather in browns
    const STEEL = (() => {
        const st = ['#10131f', '#283349', '#53677c', '#93a7ac', '#d6dccd', '#fff8e2'].map(hex), br = ['#241408', '#5e3a14', '#a8742a', '#e0b45c', '#fff0bd'].map(hex), le = ['#170d10', '#33191a', '#5c3021', '#8d5433', '#c98f5c'].map(hex), pick = (P, v, o) => { const q = P[clamp(floor(v * P.length), 0, P.length - 1)]; o[0] = q[0]; o[1] = q[1]; o[2] = q[2]; };
        return { line: hex('#0f1322'), edge: 0.2, edgePx: 0.45, shade: [0.45, 0.5, 0.64], soft: 0.45, mat(kind, q, o) {
            const near = smooth(5, 14, q.w), close = kind === 2 || kind === 3 ? smooth(18, 30, q.w) : 0, n = mix(Deco.noise(q.v * (kind === 2 || kind === 3 ? 0.55 : 0.4), q.u * 3 + kind * 5, 41), close && 0.38 + 0.24 * Deco.noise(q.v * 0.09, q.u * 2.2 + kind * 5, 43), close) - 0.5, e = abs(q.u), hand = smooth(14, 34, q.w), l = max(0, q.l) + (hand && hand * (0.1 * (Deco.noise(q.v * 0.16 + 3, q.u * 7 + kind * 5, 47) - 0.5) + 0.07 * (Deco.noise(q.v * 0.5, q.u * 26 + kind * 5, 48) - 0.5)));   // hand: so near, the bristles of the brush that went along it
            if (kind === 2 || kind === 3) { pick(le, 0.14 + 0.66 * l + 0.2 * q.s ** 18 + (0.12 + 0.12 * near) * n - (kind === 3 ? 0.14 * smooth(0.84, 1, e) : 0), o); const th = kind === 3 ? e > 0.66 && e < 0.86 : e < 0.13; if (th && near) { const f = q.v / 1.9 - floor(q.v / 1.9), t = near * smooth(0.1, 0.24, f) * smooth(0.8, 0.62, f) * 0.9; for (let k = 0; k < 3; k++) o[k] = mix(o[k], [206, 178, 130][k] * (0.5 + 0.55 * l), t); } return; }
            const up = 0.5 - 0.5 * q.n[1]; pick(kind === 4 ? br : st, clamp(0.12 + 0.5 * l + 0.2 * up + 0.5 * q.s ** 16 + 0.16 * n - 0.3 * smooth(0.4, 0.08, q.n[2]), 0, 0.999), o);
            if (near && kind !== 4) { const r = (kind === 5 ? 0.45 : 0.5 * smooth(0.7, 0.76, Deco.noise(q.v * 0.2, q.u * 2, 19))) * near; for (let k = 0; k < 3; k++) o[k] = mix(o[k], [112, 66, 44][k] * (0.5 + 0.6 * l), r); }
        } };
    })();
    const FACE = { shade: [0.46, 0.42, 0.56], bare: ramp(['#05060f', '#0d1020', '#191b2d', '#2c2e44', '#4c4f63']), nail: ramp(['#0b0c16', '#1e2030', '#39384a', '#5f5a62', '#a69a90']), pad: ramp(['#06060f', '#141522', '#2a2a3a', '#494654', '#8a8790']), nose: ramp(['#04050d', '#0a0c19', '#15182a', '#2a3047', '#52607a']), hole: hex('#020309'), shine: hex('#f3f6e8'), gum: ramp(['#12060f', '#33121f', '#6f2c36', '#b25a55', '#dd9a86']), tongue: ramp(['#220b17', '#5e1f2c', '#a4474c', '#d9796f', '#f4bba6']), tooth: ramp(['#34343f', '#77787c', '#c4bca4', '#f2e9cf', '#fffdf0']), ear: ramp(['#130e1b', '#38202b', '#784242', '#ba7966', '#e8b89c']), white: ramp(['#1c202b', '#575e68', '#a5a498', '#dcd2bb', '#f5eedc']), vein: ramp(['#1c0d14', '#4e2626', '#8c4a3c', '#b97a5e']), iris: ramp(['#0b0508', '#25100d', '#532812', '#925422', '#c98b3e', '#f0c77c']), pupil: hex('#04040a'), lid3: ramp(['#1a0d15', '#4a272b', '#875046', '#c18a76']), sky: ramp(['#1b2a3c', '#7c9ab0', '#c4d8dc']), lipK: 0.94, wetAt: 0.93, wetTo: 0.965, wetK: 0.8, skyK: 0.2, creaseK: 0.85 };
    const tiers = (v, n) => { const f = v * n, k = floor(f); return clamp((k + smooth(0.3, 0.7, f - k)) / n); }, stray = (b, i, w) => { const x = b.RX[i], y = b.RY[i] + b.RZ[i] * 0.6; return [(noise(x * 1.3 + 40, y * 1.3 + 7) - 0.5) * w, (noise(x * 1.3 + 90, y * 1.3 + 61) - 0.5) * w]; };
    // light(i, X, Y, b) → [value 0..1, warmth −1..1] at a pixel of the buffers. Returns the
    // canvas for Galga.put. o: size (scale of the brushes, 1 = a dog 720 wide on 1600), seed;
    // mats (per pixel: 3, 4… for a material of its own) with ramps (their colours by light).
    function dog(b, light, o = {}) {
        b.paint = 'gouache';
        const { w, h, s } = b, n = w * h, S = sheet({ x: b.bx, y: b.by, w: b.w / s, h: b.h / s }, s, 'dog' + (o.seed ?? 0), o.k ?? 1.2), V = new Float32Array(n), W = new Float32Array(n), M = new Uint8Array(n);
        S.w = w; S.h = h; S.p = new Float32Array(n * 4);
        for (let i = 0; i < n; i++) {
            if (b.A[i] <= 0.002) continue;
            const q = light(i, b.bx + (i % w + 0.5) / s, b.by + (floor(i / w) + 0.5) / s, b);
            V[i] = q[0]; W[i] = q[1]; M[i] = b.JAC[i] > 0.5 ? (b.NUM[i] > 0.5 || b.TRIM[i] > 0.5 ? 0 : 2) : b.CAP[i] > 0.5 ? 1 : o.mats ? o.mats[i] : 0;
        }
        const z = o.size ?? 1, u = (o.k ?? 1.2) / s / z, face = b.face, e = face ? face.P([[52, 12]])[0] : [0, 0], fr = face ? 62 * face.K * s : -1, fx = (e[0] - b.bx) * s, fy = (e[1] - b.by) * s;
        const nearFace = (x, y) => hypot(x - fx, y - fy) < fr;
        const T = along(b.NX, b.NY, b.A, w, h, max(2, 5 * z * (o.k ?? 1.2) / 1.2), o.rest ?? 0), T2 = along(b.NX, b.NY, b.A, w, h, 1, o.rest ?? 0);
        const F = { A: b.A, V, W, M, T, T2, ramps: [COAT.white, COAT.cinnamon, COAT.jacket, ...(o.ramps ?? [])], steps: o.steps ?? 7, broken: 0.5 };
        work(S, F, [
            { w: 34 * u, l: 120 * u, gap: 0.42, dry: 0.15, snap: 0.8, tol: 0.2 },
            { w: 21 * u, l: 90 * u, err: 0.075, dry: 0.4, snap: 0.8, tol: 0.14 },
            { w: 12 * u, l: 58 * u, err: 0.07, dry: 0.45, snap: 0.7, tol: 0.12 },
            { w: 6.4 * u, l: 34 * u, err: 0.075, dry: 0.4, snap: 0.5, tol: 0.11, fine: 1 },
            { w: 3.4 * u, l: 18 * u, err: 0.095, dry: 0.3, snap: 0.3, tol: 0.1, jit: 0.03, fine: 1 },
            { w: 2.2 * u, l: 13 * u, err: 0.16, dry: 0.15, snap: 0.2, tol: 0.1, jit: 0.02, fine: 1 },
            { w: 4 * u, l: 22 * u, err: 0.045, dry: 0.25, snap: 0.3, tol: 0.08, jit: 0.025, where: nearFace, fine: 1 },
            { w: 2.2 * u, l: 11 * u, err: 0.05, dry: 0.15, snap: 0.15, tol: 0.08, jit: 0.02, where: nearFace, fine: 1 },
            ...(o.extra ?? []),
        ]);
        if (b.head) { const P = S.p, c = [0, 0, 0]; Rig.lamp(b, o.key, V); for (let i = 0; i < n; i++) { const g = b.ID[i] - 1, a = P[i * 4 + 3]; if (b.A[i] <= 0.002 || a < 0.01 || g < 1 || g === 5) continue; const j = i * 4, q = stray(b, i, min(0.3, 0.9 * b.px)); for (let z2 = 0; z2 < 3; z2++) c[z2] = P[j + z2] / a; Rig.visage(b, i, c, tiers(V[i], 9), FACE, q[0], q[1]); for (let z2 = 0; z2 < 3; z2++) P[j + z2] = c[z2] * a; } }
        else for (const which of !face || face.pup === undefined ? [] : b.d.pupFace ? [undefined, 'pup'] : [undefined]) details(S, b, V, which, o);
        const canvas = toCanvas(S, b.A); if (b.cloth) Rig.Basket.buckle(canvas, b, STEEL, o.key); if (b.head) Rig.whiskers(canvas, b, (k, d) => (k === 'lash' ? '#0d0d1a' : `rgba(226,218,200,${0.62 * smooth(0.02, 0.4, d)})`), V); if (b.head && (o.muzzle || b.pose.muzzle)) Rig.muzzle(canvas, b, STEEL, o.key); return { S, canvas };
    }
    // The same dog when she MOVES, or the lens does: every touch of the brush is laid at a place on her SKIN (rig/world.js, World.brush),
    // big ones first and smaller ones only where the big one is wrong, so the paint travels with her instead of boiling.
    // light as in dog(). o: size (length of a touch, 1), steps, broken (how far touches differ), mats, ramps.
    // How the brush lies on her trunk: along the back, then round the withers and up the neck (Y down). → along, across, in her units
    function grain(X, Y, Z, U1, U2, i) {
        const cx = 238, cy = -8, TU = 1.02, R = 62, dx = X - cx, dy = Y - cy; if (dx <= 0) { U1[i] = X + 0.7 * Z; U2[i] = Y + 0.75 * abs(Z); return; }
        const f = Math.atan2(dx, dy), w = smooth(0.1, 0.7, f); let u, v; if (f < TU) { u = R * f; v = Math.hypot(dx, dy); } else { const c = Math.cos(TU), q = Math.sin(TU); u = R * TU + dx * c - dy * q; v = dx * q + dy * c; }
        U1[i] = cx + u + 0.7 * Z * (1 - w); U2[i] = cy + v + 0.75 * mix(abs(Z), Z, w);
    }
    function body(b, light, o = {}) {
        b.paint = 'gouache';
        const { w, h, s } = b, n = w * h, S = sheet({ x: b.bx, y: b.by, w: b.w / s, h: b.h / s }, s, 'body' + (o.seed ?? 0), s), V = new Float32Array(n), W = new Float32Array(n), M = new Uint8Array(n), BR = World.brush(), N = 1023, B = 1024, BL = 104, ramps = [COAT.white, COAT.cinnamon, COAT.jacket, ...(o.ramps ?? [])], steps = o.steps ?? 9, U1 = new Float32Array(n), U2 = new Float32Array(n);
        S.w = w; S.h = h; S.p = new Float32Array(n * 4); const D = S.p, cloth = (i) => (b.JAC[i] > 0.5 ? (b.NUM[i] > 0.5 || b.TRIM[i] > 0.5 ? 0 : 2) : b.CAP[i] > 0.5 ? 1 : o.mats ? o.mats[i] : 0);
        for (let i = 0; i < n; i++) { if (b.A[i] <= 0.002) continue; const q = light(i, b.bx + (i % w + 0.5) / s, b.by + (floor(i / w) + 0.5) / s, b); V[i] = q[0]; W[i] = q[1]; M[i] = cloth(i); const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], g = b.ID[i] - 1; if (g >= 6 && g <= 9 && Y > 84 && Y > 97 + 34 * (noise(X * 0.34 + Z * 0.3, Y * 0.06, 47) - 0.5)) { U1[i] = Y + 0.4 * X; U2[i] = X + 0.8 * Z; } else if (b.head && (g === 1 || g === 2)) { const q = Rig.lie(b, i); U1[i] = q[0]; U2[i] = q[1]; } else grain(X, Y, Z, U1, U2, i); }
        const C3 = [0, 0, 0]; if (b.head) Rig.lamp(b, o.key, V);
        // a pixel that caught the light alone (the rim of an ear, seen edge on; a triangle that looks the other way) says nothing: it takes the value of those round it
        { const ch = [], nb = [-1, 1, -w, w, -w - 1, -w + 1, w - 1, w + 1], q = new Float32Array(8); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (b.A[i] <= 0.002) continue; const g = b.ID[i], v = V[i]; let m = 0, up = 0, dn = 0; for (let k = 0; k < 8; k++) { const j = i + nb[k]; if (b.A[j] > 0.6 && b.ID[j] === g) { q[m++] = V[j]; if (V[j] > v + 0.1) up++; else if (V[j] < v - 0.1) dn++; } } if (m > 2 && max(up, dn) * 1.6 > m) { const L = q.subarray(0, m).sort(); ch.push(i, L[m >> 1]); } } for (let k = 0; k < ch.length; k += 2) V[ch[k]] = ch[k + 1]; }
        // the hollow behind the eye, over and under the cheekbone's arch: one soft plane, never further than a tone from the skin round it (a dark pit there, or a lit knob, is a second eye)
        if (b.head && b.m?.spec?.HK) { const { HO, HK, HR } = b.m.spec, c0 = Math.cos(HR), s0 = Math.sin(HR), far = (i) => { const a = (b.RX[i] - HO[0]) / HK, e = (200 - b.RY[i] - HO[1]) / HK; return Math.hypot((a * c0 + e * s0 - 34) / 18, (a * s0 - e * c0 + 2) / 12); }; for (const sg of [1, -1]) { const L = []; let m = 0, sx = 0, sy = 0, sv = 0, tw = 0, xx = 0, xy = 0, yy = 0, xv = 0, yv = 0; for (let i = 0; i < n; i++) { if (b.ID[i] !== 2 || b.RZ[i] * sg <= 0 || b.A[i] < 0.5) continue; const f = far(i); if (f < 1) L.push(i, f); else if (f < 1.5) { const x = i % w, y = floor(i / w), q = V[i]; m++; sx += x; sy += y; sv += q; tw += W[i]; xx += x * x; xy += x * y; yy += y * y; xv += x * q; yv += y * q; } } if (m > 30) { // the skin round it, as a plane of light that leans the way the head turns from the lamp
                sx /= m; sy /= m; sv /= m; tw /= m; xx = xx / m - sx * sx + 1; yy = yy / m - sy * sy + 1; xy = xy / m - sx * sy; xv = xv / m - sx * sv; yv = yv / m - sy * sv; const det = xx * yy - xy * xy, gx = (xv * yy - yv * xy) / det, gy = (yv * xx - xv * xy) / det; for (let j = 0; j < L.length; j += 2) { const i = L[j], v0 = clamp(sv + gx * (i % w - sx) + gy * (floor(i / w) - sy)), v = v0 - 0.8 / steps, v1 = v0 + 0.9 / steps, k = 0.15 + 0.85 * smooth(0.5, 1, L[j + 1]); if (V[i] < v) V[i] = mix(v, V[i], k); else if (V[i] > v1) V[i] = mix(v1, V[i], max(k, 0.4)); if (W[i] < tw) W[i] = mix(tw, W[i], k); } } } }
        // the crests round the eye, and the one that runs from it to the muzzle: in a light that only grazes them they shine as a scratch down her face. Light thinner than two of the head's units has no body to it: it takes the light of its sides
        if (b.head && b.m?.spec?.HK) { const { HO, HK, HR } = b.m.spec, c0 = Math.cos(HR), s0 = Math.sin(HR), r = round(1.7 / b.px), out = []; if (r > 0) for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) { const i = y * w + x; if (b.ID[i] !== 2 || b.A[i] < 0.9) continue; const a = (b.RX[i] - HO[0]) / HK, e = (200 - b.RY[i] - HO[1]) / HK, X = a * c0 + e * s0, Y = a * s0 - e * c0; if (X < 24 || X > 78 || Y < -8 || Y > 22) continue; let v = V[i]; for (const d of [1, w, w + 1, w - 1]) { const q = i - d * r, z = i + d * r; if (b.ID[q] === 2 && b.ID[z] === 2 && b.A[q] > 0.9 && b.A[z] > 0.9) v = min(v, max(V[q], V[z]) + 0.02); } if (v < V[i] - 0.01) out.push(i, v); } for (let k = 0; k < out.length; k += 2) V[out[k]] = out[k + 1]; }
        // lengths of the brushes in her units: never under what a brush leaves on paper; two finer ones when she is near
        const z = o.size ?? 1, px = 1 / (b.K || 1), near = b.head ? smooth(2, 5, b.K * z) : 0, L = [max(34 * z, 60 * px), max(15 * z, 30 * px), max(6.5 * z, 14 * px), ...(near > 0 ? [max(3 * z, 10 * px), max(1.5 * z, 7 * px)] : [])].map((v) => { const e = Math.log2(BL / v), k = floor(e); return [2 ** k, e - k, k]; }), tol = [...(o.tol ?? [0.075, 0.1]), mix(0.5, 0.05, near), mix(0.5, 0.045, near)], last = L.length - 1, part = (i) => { const g = b.ID[i]; return g === 1 || g === 6 ? 1 : g; }, AT = new Int32Array(n).fill(-1), BV = new Float32Array(n).fill(0.5), HV = new Float32Array(n).fill(0.5), LV = new Uint8Array(n);
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            if (b.A[i] <= 0.002) continue; const g = part(i), a = x > 0 && part(i - 1) === g ? -1 : 0, c = x < w - 1 && part(i + 1) === g ? 1 : 0, d = y > 0 && part(i - w) === g ? -1 : 0, e = y < h - 1 && part(i + w) === g ? 1 : 0; let q = i;
            if ((a || c) && (d || e)) {
                const kx = 1 / (c - a), ky = 1 / (e - d), ux = (U1[i + c] - U1[i + a]) * kx, vx = (U2[i + c] - U2[i + a]) * kx, uy = (U1[i + e * w] - U1[i + d * w]) * ky, vy = (U2[i + e * w] - U2[i + d * w]) * ky, det = ux * vy - uy * vx, det1 = abs(det) > 1e-4 ? 1 / det : 0, own = V[i];
                for (let r = 0; r <= last; r++) {
                    let [sc, f, k] = L[r], j = (floor(-U2[i] * sc + k * 311 + r * 97) & N) * B + (floor(U1[i] * sc + k * 173 + r * 59) & N); if (BR.Q[j] < f) { sc *= 2; k++; j = (floor(-U2[i] * sc + k * 311 + r * 97) & N) * B + (floor(U1[i] * sc + k * 173 + r * 59) & N); }
                    const du = BR.X[j] / sc, dv = BR.Y[j] / sc; let X = round(x + (vy * du - uy * dv) * det1), Y = round(y + (ux * dv - vx * du) * det1); const lim = 0.5 * BL / sc * b.K * s; if (abs(X - x) > lim || abs(Y - y) > lim || !det1) { X = x; Y = y; } let t = X < 0 || Y < 0 || X >= w || Y >= h ? i : Y * w + X; if (b.A[t] < 0.6 || part(t) !== g) t = i;
                    BV[i] = BR.V[j]; HV[i] = BR.H[j]; q = t; LV[i] = r; if (r === last || (abs(V[t] - own) < tol[r] && M[t] === M[i])) break;
                }
            }
            AT[i] = q;
        }
        // near her, what shows of one touch between others may be a dot, and dots in rows are not paint: a scrap that small is taken by the touch beside it
        if (near > 0) { const sp = s / b.K, st = new Int32Array(n), seen = new Uint8Array(n), nb = [-1, 1, -w, w], out = []; for (let i = 0; i < n; i++) { if (AT[i] < 0 || seen[i]) continue; const own = BV[i], lv = LV[i], rim = []; let a = 0, z1 = 0; st[z1++] = i; seen[i] = 1; while (a < z1) { const c = st[a++]; for (let k = 0; k < 4; k++) { const e = c + nb[k]; if (e < 0 || e >= n || AT[e] < 0) continue; if (LV[e] === lv && (lv > 1 ? BV[e] === own : abs(V[AT[e]] - V[AT[c]]) < 0.012)) { if (!seen[e]) { seen[e] = 1; st[z1++] = e; } } else if (rim.length < 80) rim.push(e); } }
            if (z1 > (lv > 1 ? 4 * sp : 9 * sp) ** 2 || !rim.length) continue; let e = -1, bd = 0.4; for (const f of rim) { const d = abs(V[AT[f]] - V[i]) + (LV[f] > 1 ? 0.15 : 0) + (abs(V[AT[f]] - V[AT[i]]) < 0.025 ? 0.2 : 0); if (d < bd && M[f] === M[i] && part(f) === part(i)) { bd = d; e = f; } } if (e >= 0) for (let k = 0; k < z1; k++) out.push(st[k], AT[e], BV[e], HV[e]); } for (let k = 0; k < out.length; k += 4) { AT[out[k]] = out[k + 1]; BV[out[k]] = out[k + 2]; HV[out[k]] = out[k + 3]; } }
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            if (b.A[i] <= 0.002) continue; const q = AT[i], br = BV[i], hu = HV[i]; let v = V[q], m = o.crisp || b.NUM[i] > 0 || b.TRIM[i] > 0 ? M[i] : M[q];
            v += (br - 0.5) * (o.broken ?? 0.13) * (0.45 + min(1, v)); const fr = v * steps, k0 = floor(fr); v = clamp((k0 + smooth(0.32, 0.68, fr - k0)) / steps); const col = ramps[m](v), wm = W[q] + (hu - 0.5) * 0.5, Q = wm > 0 ? WARM : COOL, f = abs(wm) * (0.35 + 0.65 * smooth(0, 0.5, v)), j = i * 4; D[j] = clamp(col[0] + Q[0] * f, 0, 255); D[j + 1] = clamp(col[1] + Q[1] * f, 0, 255); D[j + 2] = clamp(col[2] + Q[2] * f, 0, 255); D[j + 3] = 1;
            if (b.head) { const g = b.ID[i] - 1; if (g > 0 && g !== 5) { const s1 = stray(b, i, min(0.26, 0.9 * b.px)); C3[0] = D[j]; C3[1] = D[j + 1]; C3[2] = D[j + 2]; Rig.visage(b, i, C3, tiers(clamp(V[i] * 0.6 + v * 0.4), 9), FACE, s1[0], s1[1]); D[j] = C3[0]; D[j + 1] = C3[1]; D[j + 2] = C3[2]; } }
        }
        if (o.tint) for (let i = 0; i < n; i++) if (b.A[i] > 0.002) o.tint(D, i * 4, i);
        if (!b.head && o.face !== false && b.K * 60 * s > 9) for (const which of !b.face || b.face.pup === undefined ? [] : [undefined]) details(S, b, V, which, o);
        const canvas = toCanvas(S, b.A); if (b.cloth) Rig.Basket.buckle(canvas, b, STEEL, o.key); if (b.head) Rig.whiskers(canvas, b, (k, d) => (k === 'lash' ? '#0d0d1a' : `rgba(226,218,200,${0.62 * smooth(0.02, 0.4, d)})`), V); if (b.head && (o.muzzle || b.pose.muzzle)) Rig.muzzle(canvas, b, STEEL, o.key); return { S, V, canvas };
    }
    // What a small brush says last: eye, nose, lips, whiskers, toes. V: the light, so that a
    // feature in the shade stays in the shade.
    function details(S, b, V, which, o) {
        const F = Galga.features(b, which), K = F.k, px = 1 / S.k, clip = { x: 0, y: 0, w: S.w, h: S.h, a: b.A };
        const lit = (p) => { const i = clamp(floor((p[1] - b.by) * S.k), 0, S.h - 1) * S.w + clamp(floor((p[0] - b.bx) * S.k), 0, S.w - 1); return V[i]; };
        const sh = (dark, light, p) => mixC(hex(dark), hex(light), smooth(0.15, 0.85, lit(p))), off = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy]);
        const blob = (pts, col, w, extra) => { const M = mask(S, bounds(pts, 2), (g) => { g.beginPath(); Galga.closed(g, pts); g.fill(); }); lay(S, M, col, 0.4, { w, l: w * 2.4, dry: 0.12, ...extra }); return M; };
        const nc = F.nose.reduce((a, p) => [a[0] + p[0] / F.nose.length, a[1] + p[1] / F.nose.length], [0, 0]);
        // lips: a dark seam that opens and closes, and the light on the lip under it
        line(S, F.mouth.map((p, i) => [...p, 0.55 + 0.6 * sin(i / F.mouth.length * 3)]), 1.5 * K, sh('#141a35', '#33364a', F.mouth[4]), { dry: 0.15, tip: [1, 4 * K], clip });
        line(S, off(F.mouth.slice(3, -4), 0, 1.7 * K), 1.1 * K, COAT.white(lit(F.mouth[8]) + 0.12), { dry: 0.75, clip });
        line(S, F.cheek, 1.1 * K, COAT.white(max(0, lit(F.cheek[6]) - 0.16)), { dry: 0.7, tip: [2, 4], clip, a: 0.8 });
        // the nose: wet leather, one hard light
        blob(F.nose, (x, y) => mixC(hex('#0b0d1b'), hex('#2b3148'), smooth(nc[1] + 3 * K, nc[1] - 6 * K, y) * 0.9), 3 * K);
        line(S, F.nostril.map((p) => [...p]), 1.5 * K, hex('#04050d'), {});
        stroke(S, nc[0] - 0.6 * K, nc[1] - 4.6 * K, 4.6 * K, 1.5 * K, 0.5, sh('#5c7390', '#e8eee4', off([nc], -2 * K, -5 * K)[0]), { dry: 0.3 });
        // the eye
        const e = F.iris.c, L = lit(e);
        if (F.open > 0.05) {
            line(S, F.brow, 2 * K, COAT.cinnamon(min(1, L + 0.16)), { dry: 0.5, tip: [2, 3], a: 0.9 });
            blob(F.eye, () => hex('#0a0913'), 2 * K);
            const Me = mask(S, bounds(F.eye, 1), (g) => { g.beginPath(); Galga.closed(g, F.eye); g.fill(); });
            for (let i = 0; i < 9; i++) { const a = 0.4 + i * 0.3; stroke(S, e[0] + cos(a) * F.iris.r * 0.62, e[1] + sin(a) * F.iris.r * 0.62, F.iris.r * 0.9, F.iris.r * 0.5, a + 1.57, mixC(hex('#4a2817'), hex('#b8763a'), 0.25 + 0.75 * sin(clamp(a, 0, 3.1))), { dry: 0.1, clip: Me }); }
            stroke(S, e[0] + 0.1 * K, e[1] - 0.2 * K, 2.6 * K, 2.4 * K, 0, hex('#05060d'), { dry: 0, clip: Me });
            line(S, F.lidLine, 1.25 * K, hex('#0d0b18'), { dry: 0.1, tip: [1.5 * K, 2 * K] });
            line(S, off(F.lidLine, 0.3 * K, -1.9 * K), 1.0 * K, COAT.cinnamon(min(1, L + 0.24)), { dry: 0.45, tip: [2 * K, 2 * K] });
            line(S, off(F.eye.slice(4).reverse(), 0, 1.1 * K), 0.9 * K, COAT.cinnamon(min(1, L + 0.2)), { dry: 0.4, tip: [1 * K, 1 * K] });
            stroke(S, F.glint.c[0], F.glint.c[1], 2.1 * K, 1.9 * K, 0.3, hex('#f7f7e8'), { dry: 0, rag: 0 });
        } else {
            // asleep: one dark seam that slopes with the muzzle (a crescent would be a smile), the lid's light above it
            const P = (which === 'pup' ? b.d.pupFace : b.face).P, c = F.pup ? [46, 3] : [45, 1.4], lid = Galga.open(P([[-7, -2.2], [-3.6, 0.3], [0.4, 1.9], [4.4, 2.6], [8, 2.4]].map(([x, y]) => [c[0] + x, c[1] + y])), 6);
            stroke(S, ...P([[c[0], c[1] - 2.4]])[0], 13 * K, 6 * K, atan2(lid[24][1] - lid[0][1], lid[24][0] - lid[0][0]), COAT.cinnamon(min(1, L + 0.17)), { dry: 0.45, bend: -1.5 * K });
            line(S, lid, 2.3 * K, hex('#120c18'), { dry: 0.05, tip: [3 * K, 4 * K], wob: 0.15 });
            line(S, off(lid.slice(3, -3), 0, 2 * K), 1.2 * K, COAT.cinnamon(min(1, L + 0.1)), { dry: 0.6, tip: [2 * K, 3 * K] });
        }
        // a few whiskers, no more than are seen from across a room
        const wh = F.pup ? [] : [[[84, 26], [94, 31], [104, 38]], [[81, 28], [89, 36], [97, 45]], [[86, 24], [98, 26], [109, 31]]];
        for (const w of wh) line(S, Galga.open(b.face.P(w), 5), 0.42 * K, COAT.white(0.5), { dry: 0.5, tip: [0.2, 6 * K], a: 0.55 });
        for (const q of F.feet) {
            for (const t of q.toes) { const l = lit(t[3]); line(S, t, 0.85 * q.k, COAT.white(max(0.02, l - 0.26)), { dry: 0.25, tip: [0.5, 3], clip }); line(S, off(t, 0.1, 0.75 * q.k), 0.5 * q.k, COAT.white(min(1, l + 0.1)), { dry: 0.7, tip: [1, 2], clip }); }
            for (const t of q.nails) { const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3], a = atan2(t[2][1] - t[0][1], t[2][0] - t[0][0]); stroke(S, c[0], c[1], 1.8 * q.k, 0.85 * q.k, a, hex('#1b1c2c'), { dry: 0.05, rag: 0 }); }
        }
    }

    return { clamp, mix, smooth, hex, mixC, ramp, noise, fbm, tooth, sheet, toCanvas, mask, polyMask, bounds, trace, stroke, line, lay, work, seal, along, blur, dog, body, COAT, FACE };
})();
