// The lines an animator would ink round a posed body: the contour of every part, which dies where the
// part grows out of the next and swells where it stands in front of something.
//   Lines.contours(b) → far to near: [{ part, of, S: [{ x, y, nx, ny, s, jump, vis, part }] }]   of: the parts whose picture it goes round (none: a line inside them)
//   Lines.marks(b)    → creases drawn on the skin itself: [{ kind, w, pts, far }]
const Lines = (() => {
    const { min, max, abs, hypot, floor, ceil } = Math, { clamp, lerp, smooth, ID, NAMES } = Body;
    const PART = NAMES.map((n) => { const S = n.slice(-1), k = n.slice(0, -1); return /^(pelvis|loin)$/.test(n) ? 'rump' : n === 'chest' || /^scap/.test(n) ? 'chest' : /^neck/.test(n) ? 'neck' : n === 'head' || n === 'jaw' ? n : /^tail/.test(n) ? 'tail' : /^ear/.test(n) ? 'ear' + S : /^(mcp|fpaw)/.test(n) ? 'foot' + S : /^(mtt|hpaw)/.test(n) ? 'hock' + S : k + S; });
    const names = [...new Set(PART), 'tongue'], PI2 = Object.fromEntries(names.map((n, i) => [n, i])), LEG = /^(hum|rad|foot|fem|tib|hock)/;
    // bones that go on into each other: between them a line needs a real step
    const JOIN = new Set(); for (const [a, b] of [['rump', 'chest'], ['chest', 'neck'], ['neck', 'head'], ['head', 'jaw'], ['neck', 'jaw'], ['rump', 'tail'], ...['R', 'L'].flatMap((S) => [['chest', 'hum' + S], ['hum' + S, 'rad' + S], ['rad' + S, 'foot' + S], ['rump', 'fem' + S], ['fem' + S, 'tib' + S], ['tib' + S, 'hock' + S], ['head', 'ear' + S]])]) { JOIN.add(a + b); JOIN.add(b + a); }
    function parts(m) { // each triangle's part, once
        if (m.tri) return m.tri; const n = m.p.length / 3, v = new Uint8Array(n), W = new Float32Array(names.length); for (let i = 0; i < n; i++) { W.fill(0); for (let k = 0; k < 4; k++) W[PI2[PART[m.bi[i * 4 + k]]]] += m.bw[i * 4 + k]; let b = 0; for (let k = 1; k < W.length; k++) if (W[k] > W[b]) b = k; const pc = m.piece[i]; v[i] = pc === 1 ? PI2.jaw : pc === 2 ? (m.p[i * 3 + 2] > 0 ? PI2.earR : PI2.earL) : pc === 4 ? PI2.tongue : pc >= 3 ? 255 : b; }
        const L = names.map(() => []); for (let k = 0; k < m.t.length; k += 3) { const g = v[m.t[k]]; if (g < 255) L[g].push(m.t[k], m.t[k + 1], m.t[k + 2]); } return (m.tri = { v, lists: L.map((q) => Uint32Array.from(q)) });
    }
    // Parts that make one limb are inked round as one, so the line runs on over the joint; inside, each has its own line only where it stands before the next.
    const CHAINS = [['rump', 'chest', 'neck', 'tail'], ...['R', 'L'].flatMap((S) => [['hum' + S, 'rad' + S, 'foot' + S], ['fem' + S, 'tib' + S, 'hock' + S]])].map((C) => C.map((n) => PI2[n]));
    function jobs(m, lists) {
        if (m.jobs) return m.jobs; const out = [], done = new Set(); for (const C of CHAINS) { const L = C.filter((g) => lists[g].length); if (L.length < 2) continue; const t = new Uint32Array(L.reduce((a, g) => a + lists[g].length, 0)); let k = 0; for (const g of L) { t.set(lists[g], k); k += lists[g].length; } out.push({ t, gi: L[0], of: L }); for (const g of L) { done.add(g); out.push({ t: lists[g], gi: g, of: [], mates: L }); } }
        lists.forEach((t, gi) => { if (t.length && !done.has(gi)) out.push({ t, gi, of: [gi] }); }); return (m.jobs = out);
    }
    // closed loops round a map of cover, between its samples
    function loops(V, w, h) {
        const next = new Map(), out = [], T = 0.5, X = (i, j) => { const a = V[j * w + i], b = V[j * w + i + 1]; return [i + (T - a) / (b - a), j]; }, Y = (i, j) => { const a = V[j * w + i], b = V[(j + 1) * w + i]; return [i, j + (T - a) / (b - a)]; };
        const key = (d, i, j) => (j * w + i) * 2 + d, pt = (k) => { const q = k >> 1, i = q % w, j = (q / w) | 0; return k & 1 ? Y(i, j) : X(i, j); };
        for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
            const a = V[j * w + i] > T, b = V[j * w + i + 1] > T, c = V[(j + 1) * w + i + 1] > T, d = V[(j + 1) * w + i] > T, n = a | (b << 1) | (c << 2) | (d << 3); if (!n || n === 15) continue;
            const t = key(0, i, j), r = key(1, i + 1, j), o = key(0, i, j + 1), l = key(1, i, j), S = (p, q) => next.set(p, q);   // the form on the left of the way
            switch (n) { case 1: S(t, l); break; case 2: S(r, t); break; case 3: S(r, l); break; case 4: S(o, r); break; case 5: S(t, l); S(o, r); break; case 6: S(o, t); break; case 7: S(o, l); break; case 8: S(l, o); break; case 9: S(t, o); break; case 10: S(r, t); S(l, o); break; case 11: S(r, o); break; case 12: S(l, r); break; case 13: S(t, r); break; case 14: S(l, t); }
        }
        while (next.size) { const k0 = next.keys().next().value, L = []; let k = k0; for (;;) { const n = next.get(k); if (n === undefined) break; next.delete(k); L.push(pt(k)); k = n; if (k === k0) break; } if (L.length > 8) out.push(L); }
        return out;
    }
    const round = (L, r) => { const n = L.length; let a = L; for (let p = 0; p < 2; p++) { const b = new Array(n); for (let i = 0; i < n; i++) { let x = 0, y = 0; for (let k = -r; k <= r; k++) { const q = a[(i + k + n * 4) % n]; x += q[0]; y += q[1]; } b[i] = [x / (2 * r + 1), y / (2 * r + 1)]; } a = b; } return a; };
    function contours(b, o = {}) {
        const m = b.m, { lists } = parts(m), S0 = b.cam, n = m.p.length / 3, q = b.screen, fine = clamp(4 / b.K, 0.4, 1), s = min(b.s, (o.max ?? 4) / Math.sqrt(fine)), out = [], A = (X, Y) => { const x = floor((X - b.bx) * b.s), y = floor((Y - b.by) * b.s); return x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : y * b.w + x; };
        const edge = o.clip ? [b.bx + 1.2, b.by + 1.2, b.bx + b.w / b.s - 1.2, b.by + b.h / b.s - 1.2] : null, X0 = b.bx - 2, Y0 = b.by - 2, X1 = b.bx + b.w / b.s + 2, Y1 = b.by + b.h / b.s + 2;
        let lastDepth = 0; jobs(m, lists).forEach(({ t, gi, of, mates }, order) => {
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, dz = 0; for (let k = 0; k < t.length; k += 3) { const i = t[k] * 3; if (q[i + 2] < 2) continue; x0 = min(x0, q[i]); x1 = max(x1, q[i]); y0 = min(y0, q[i + 1]); y1 = max(y1, q[i + 1]); dz += q[i + 2]; }
            if (mates) dz = lastDepth * t.length; else lastDepth = dz / t.length; x0 = max(x0 - 2, X0); y0 = max(y0 - 2, Y0); x1 = min(x1 + 2, X1); y1 = min(y1 + 2, Y1); if (!(x1 > x0 && y1 > y0)) return;
            const w = ceil((x1 - x0) * s) + 3, h = ceil((y1 - y0) * s) + 3, Z = new Float32Array(w * h), V = new Float32Array(w * h);
            for (let k = 0; k < t.length; k += 3) {
                const a = t[k] * 3, c = t[k + 1] * 3, e = t[k + 2] * 3; if (q[a + 2] < 2 || q[c + 2] < 2 || q[e + 2] < 2) continue; const ax = (q[a] - x0) * s + 1, ay = (q[a + 1] - y0) * s + 1, bx = (q[c] - x0) * s + 1, by = (q[c + 1] - y0) * s + 1, cx = (q[e] - x0) * s + 1, cy = (q[e + 1] - y0) * s + 1, D = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(D) < 1e-9) continue;
                const xa = max(0, ceil(min(ax, bx, cx))), xb = min(w - 1, floor(max(ax, bx, cx))), ya = max(0, ceil(min(ay, by, cy))), yb = min(h - 1, floor(max(ay, by, cy))), za = 1 / q[a + 2], zb = 1 / q[c + 2], zc = 1 / q[e + 2];
                for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const px = x - ax, py = y - ay, v = (px * (cy - ay) - (cx - ax) * py) / D, u = ((bx - ax) * py - px * (by - ay)) / D; if (v < -1e-5 || u < -1e-5 || v + u > 1.00001) continue; const z = za + (zb - za) * v + (zc - za) * u, i = y * w + x; if (z > Z[i]) Z[i] = z; V[i] = 1; }
            }
            for (let y = 0; y < h; y++) { V[y * w] = 0; V[y * w + w - 1] = 0; } for (let x = 0; x < w; x++) { V[x] = 0; V[(h - 1) * w + x] = 0; }
            const B = Rig.blur(V, w, h, 1, 1); for (let y = 0; y < h; y++) { B[y * w] = 0; B[y * w + w - 1] = 0; } for (let x = 0; x < w; x++) { B[x] = 0; B[(h - 1) * w + x] = 0; }
            const own = (X, Y) => { const x = Math.round((X - x0) * s + 1), y = Math.round((Y - y0) * s + 1); let z = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const k = (y + j) * w + x + i; if (x + i >= 0 && x + i < w && y + j >= 0 && y + j < h && Z[k] > z) z = Z[k]; } return z ? 1 / z : 0; };
            for (const L0 of loops(B, w, h)) {
                const L = round(L0, max(1, Math.round(s * 0.7 * fine))).map(([x, y]) => [(x - 1) / s + x0, (y - 1) / s + y0]), P = []; let len = 0; for (let i = 0; i < L.length; i++) len += hypot(L[(i + 1) % L.length][0] - L[i][0], L[(i + 1) % L.length][1] - L[i][1]); if (len < 6) continue;
                const N = max(8, Math.round(len / (o.step ?? 1.1 * fine))); { let i = 0, d = 0; for (let k = 0; k < N; k++) { const want = len * k / N; for (;;) { const a = L[i % L.length], c = L[(i + 1) % L.length], e = hypot(c[0] - a[0], c[1] - a[1]); if (d + e >= want || i > L.length) { const u = e ? (want - d) / e : 0; P.push([a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u]); break; } d += e; i++; } } }
                const S = P.map((p, i) => { const a = P[(i + N - 2) % N], c = P[(i + 2) % N], d = hypot(c[0] - a[0], c[1] - a[1]) || 1; return { x: p[0], y: p[1], nx: (c[1] - a[1]) / d, ny: -(c[0] - a[0]) / d, s: len * i / N }; });
                { let a = 0; for (let i = 0; i < N; i++) a += P[i][0] * P[(i + 1) % N][1] - P[(i + 1) % N][0] * P[i][1]; const inside = own(S[0].x - S[0].nx, S[0].y - S[0].ny); if (a < 0) for (const p of S) { p.nx = -p.nx; p.ny = -p.ny; } S.fine = fine; void inside; }
                // the normals must leave the form: a hole's contour turns the other way
                { let v = 0; for (const p of S) { v += (own(p.x - p.nx * 0.9, p.y - p.ny * 0.9) > 0) - (own(p.x + p.nx * 0.9, p.y + p.ny * 0.9) > 0); } if (v < 0) for (const p of S) { p.nx = -p.nx; p.ny = -p.ny; } }
                for (const p of S) {
                    const d = own(p.x - p.nx * 1.3, p.y - p.ny * 1.3) || own(p.x - p.nx * 0.6, p.y - p.ny * 0.6), i1 = A(p.x - p.nx * 0.9, p.y - p.ny * 0.9), vis = i1 < 0 || !b.A[i1] ? 1 : d - b.DEP[i1] < 3 ? 1 : 0; let j = 1e9, me = i1 >= 0 && b.PART && b.PART[i1] && b.PART[i1] < 256 && (of.includes(b.PART[i1] - 1)) ? b.PART[i1] - 1 : gi;
                    let nb = 0; for (const e of [1.1, 2.1]) { const i = A(p.x + p.nx * e, p.y + p.ny * e), v = i < 0 || b.A[i] < 0.3 ? 200 : b.DEP[i] - d; if (v < j) { j = v; nb = i >= 0 && b.PART ? b.PART[i] : 0; } }
                    // where the skin simply goes on into the next part, both sides of the cut face the same way: no line
                    { const a = A(p.x - p.nx * 1.2, p.y - p.ny * 1.2), c = A(p.x + p.nx * 1.2, p.y + p.ny * 1.2); if (j < 40 && a >= 0 && c >= 0 && b.A[a] > 0.3 && b.A[c] > 0.3) j *= 1 - smooth(0.62, 0.9, b.NX[a] * b.NX[c] + b.NY[a] * b.NY[c] + b.NZ[a] * b.NZ[c]) * (1 - smooth(14, 26, j)); }
                    if (j < 100 && nb && nb !== 256 && JOIN.has(names[me] + names[nb - 1])) j *= /^(foot|hock|rad|tib)/.test(names[me]) && /^(foot|hock|rad|tib)/.test(names[nb - 1]) ? (m.spec.size ? 0.1 : 0.4) : m.spec.size ? 0.4 : 0.7;
                    p.jump = j; p.part = names[me]; p.on = mates && nb && mates.includes(nb - 1) && j > 1.6 ? 1 : 0; p.vis = d ? vis : 0; p.edge = edge && (p.x < edge[0] || p.y < edge[1] || p.x > edge[2] || p.y > edge[3]) ? 1 : 0;
                }
                if (mates) { // a line inside the limb: where it stands before the next part, and a little beyond
                    const r = Math.ceil(4 / (len / N)), K = S.map((p) => p.on); for (let i = 0; i < N; i++) { if (!K[i] || K[(i + N - 1) % N]) continue; let j = i, top = 0; while (K[j % N] && j < i + N) top = max(top, S[j++ % N].jump); if ((j - i) * len / N < 5 && top < 7) for (let e = i; e < j; e++) K[e % N] = 0; }   // the corner of a cut is no step
                    const W = K.map((_, i) => { if (K[i]) return 1; for (let e = 1; e <= r; e++) if (K[(i + e) % N] || K[(i - e + N * 4) % N]) return 1 - e / (r + 1); return 0; }); if (!K.some((v) => v)) continue; S.forEach((p, i) => { p.jump *= W[i]; }); }
                out.push({ part: names[gi], gi, of, order, S, depth: dz / t.length });
            }
        });
        return out.sort((a, c) => c.depth - a.depth || a.order - c.order);
    }

    // ---- creases: lines on the rest skin (the standing drawing's plane, y down), carried by it -------------
    // Pen marks of the approved drawings: ribs, the tendon of the heel, the blade, the elbow, the thigh, the toes.
    const CREASES = [
        ['rib', 0.8, [[196, 58], [199, 72], [198, 86]]], ['rib', 0.8, [[208, 60], [211.6, 75], [210.6, 90]]], ['rib', 0.8, [[220, 64], [223.4, 79], [222.6, 92]]],
        ['tendon', 0.95, [[121, 134], [114, 141], [107.6, 147]]], ['blade', 0.85, [[262, 44], [271, 56], [277, 68]]], ['elbow', 0.9, [[252, 98], [256.6, 104], [262, 106.6]]], ['thigh', 0.85, [[160, 78], [163, 90], [161, 101]]], ['wrist', 0.7, [[262.6, 163], [266, 165], [269.6, 164]]],
        ['throat', 0.66, [[292, 17.4], [297, 21.4], [300.6, 28]]],
    ];
    // the grooves between the toes, over the top of the paw: from the front
    const TOES = [[116, 191, 11.5, 1.6], [269, 191, 10, 0]].flatMap(([x, y, z, l], k) => [-3.2, 0, 3.2].map((d) => ({ kind: 'toe', w: 0.85, hind: k === 0, rest: [[x + 5, y - 3.2, z + d * 0.94], [x + 10 + l, y - 1.4, z + d * 1.04], [x + 15 + l - abs(d) * 0.5, y + 3.4, z + d * 1.1]] })));
    function anchors(m) { // the skin's point nearest to each point of a mark, on both sides
        if (m.marks) return m.marks; const n = m.p.length / 3, out = [];
        const near = (x, y, z, sg) => { let b = -1, bd = 1e9; for (let i = 0; i < n; i++) { if (m.piece[i] || m.p[i * 3 + 2] * sg < 0) continue; const dx = m.p[i * 3] - x, dy = 200 - m.p[i * 3 + 1] - y, dz = z === null ? (40 - abs(m.p[i * 3 + 2])) * 0.12 : abs(m.p[i * 3 + 2]) - z, d = dx * dx + dy * dy + dz * dz * (z === null ? 1 : 1); if (d < bd) { bd = d; b = i; } } return b; };
        for (const sg of [1, -1]) { for (const [kind, w, p] of CREASES) out.push({ kind, w, side: sg, v: p.map(([x, y]) => near(x, y, null, sg)) }); for (const t of TOES) out.push({ kind: t.kind, w: t.w, side: sg, v: t.rest.map((q) => near(...q, sg)) }); }
        return (m.marks = out);
    }
    function marks(b) {
        const q = b.screen, N = b.normals, R = b.cam.R; return anchors(b.m).map((k) => { let hid = 0; const pts = k.v.map((i) => { const x = q[i * 3], y = q[i * 3 + 1], u = floor((x - b.bx) * b.s), v = floor((y - b.by) * b.s), j = v * b.w + u, nz = R[6] * N[i * 3] + R[7] * N[i * 3 + 1] + R[8] * N[i * 3 + 2]; if (u < 0 || v < 0 || u >= b.w || v >= b.h || !b.A[j] || q[i * 3 + 2] - b.DEP[j] > 2.5 || nz < 0.18) hid++; return [x, y]; }), l = hypot(pts[0][0] - pts[2][0], pts[0][1] - pts[2][1]), i = k.v[1], j = floor((q[i * 3 + 1] - b.by) * b.s) * b.w + floor((q[i * 3] - b.bx) * b.s); return hid ? null : { ...k, pts, len: l, far: b.FAR[j] ?? 0 }; }).filter(Boolean);
    }
    return { contours, marks, parts, names, PI: PI2, LEG };
})();
