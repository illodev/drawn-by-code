// A dog of the film, posed, dressed and seen by the camera of its set: the same layers a drawing of
// galga.js gives (b = { A, NX, NY, NZ, AO, FAR, EAR, CAP, JAC, NUM, TRIM, ID, … }), so the three paints work on it.
//
//   const cam = Rig.lens({ f, cx, cy, horizon | pitch, h, U }, { X, Z, turn });     the set's own camera, and where she stands
//   const b = Rig.shoot(pose, cam, { res, clip, jacket, number, coat });            the layers, in her own units
//   b.put(g, canvas)                                                              what a paint made of them, back on the stage
//
// Her units are those of the drawings (withers at 175). turn: 0 runs to the right, π/2 comes at us, −π/2 goes away.
const Rig = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos, atan2, exp, PI } = Math, { clamp, lerp, smooth, ID, NAMES } = Body;
    const GROUPS = ['trunk', 'head', 'jaw', 'earR', 'earL', 'tail', 'fr', 'fl', 'hr', 'hl', 'mouth', 'tongue', 'teeth'], GI = Object.fromEntries(GROUPS.map((n, i) => [n, i]));
    const legOf = NAMES.map((n) => (/^(hum|rad|mcp|fpaw)R/.test(n) ? 6 : /^(hum|rad|mcp|fpaw)L/.test(n) ? 7 : /^(fem|tib|mtt|hpaw)R/.test(n) ? 8 : /^(fem|tib|mtt|hpaw)L/.test(n) ? 9 : /^tail/.test(n) ? 5 : /^(head|jaw|ear)/.test(n) ? 1 : 0));
    const skins = {};
    // the skin of a body, with what the paints ask of each point of it
    function skin(who = 'greyhound') {
        if (skins[who]) return skins[who]; const spec = Body[who]();
        if (spec.from) { // a body grown from another: the points moved bone by bone, everything else shared
            const a = skin(spec.from), n = a.p.length / 3, q = new Float32Array(n * 3), qn = new Float32Array(n * 3);
            for (let i = 0; i < n; i++) { const p = [a.p[i * 3], a.p[i * 3 + 1], a.p[i * 3 + 2]], sc = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = a.bw[i * 4 + k]; if (w <= 0) continue; const nm = NAMES[a.bi[i * 4 + k]], v = spec.warp(nm, p), s = spec.stretchy(nm); for (let j = 0; j < 3; j++) { q[i * 3 + j] += v[j] * w; sc[j] += s[j] * w; } } const u = [0, 1, 2].map((j) => a.n[i * 3 + j] / (sc[j] || 1)), l = hypot(...u) || 1; for (let j = 0; j < 3; j++) qn[i * 3 + j] = u[j] / l; }
            return (skins[who] = { ...a, q, qn, spec, who, cloth: undefined, trunk: undefined });
        }
        B = globalThis.BAKED?.[who]; let m;
        if (B) { const u = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), nn = new Int8Array(u(B.n).buffer), bw = u(B.bw); m = { spec, p: new Float32Array(u(B.p).buffer), n: Float32Array.from(nn, (v) => v / 127), t: new Uint32Array(u(B.t).buffer), bi: u(B.bi), bw: Float32Array.from(bw, (v) => v / 255), piece: u(B.piece) }; for (let i = 0; i < bw.length; i += 4) { const q = m.bw[i] + m.bw[i + 1] + m.bw[i + 2] + m.bw[i + 3] || 1; for (let k = 0; k < 4; k++) m.bw[i + k] /= q; } } else m = Body.skin(spec, 1);
        const n = m.p.length / 3, grp = new Uint8Array(n), lw = new Float32Array(n);
        for (let i = 0; i < n; i++) {
            const W = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; for (let k = 0; k < 4; k++) W[legOf[m.bi[i * 4 + k]]] += m.bw[i * 4 + k]; let b = 0; for (let k = 1; k < 10; k++) if (W[k] > W[b]) b = k;
            const pc = m.piece[i]; grp[i] = pc === 1 ? 2 : pc === 2 ? (m.p[i * 3 + 2] > 0 ? 3 : 4) : pc >= 3 ? 7 + pc : b; lw[i] = W[6] + W[7] + W[8] + W[9];
        }
        m.grp = grp; m.lw = lw; m.spec = spec; m.who = who; m.head = face(m); return (skins[who] = m);
    }

    // ---- what is painted on the skin, kept as distances in the standing drawing's plane --------------------
    const outline = (pts) => { // the drawing's own curve through the points, as short segments
        const o = []; let x = 0, y = 0; const to = (a, b) => { o.push([a, b]); x = a; y = b; };
        Galga.closed({ moveTo: to, lineTo: to, closePath() {}, bezierCurveTo(a, b, c, d, e, f) { const X = x, Y = y; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; to(u * u * u * X + 3 * u * u * t * a + 3 * u * t * t * c + t * t * t * e, u * u * u * Y + 3 * u * u * t * b + 3 * u * t * t * d + t * t * t * f); } }, quadraticCurveTo(a, b, e, f) { const X = x, Y = y; for (let i = 1; i <= 8; i++) { const t = i / 8, u = 1 - t; to(u * u * X + 2 * u * t * a + t * t * e, u * u * Y + 2 * u * t * b + t * t * f); } } }, pts); return o;
    };
    // → (x, y): how far inside (positive) the shapes a point is
    function sdf(polys, pad = 8) {
        const L = polys.map(outline); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of L) for (const [x, y] of p) { x0 = min(x0, x); x1 = max(x1, x); y0 = min(y0, y); y1 = max(y1, y); }
        x0 -= pad; y0 -= pad; const w = ceil(x1 + pad - x0) + 1, h = ceil(y1 + pad - y0) + 1, V = new Float32Array(w * h);
        for (let j = 0, i = 0; j < h; j++) for (let k = 0; k < w; k++, i++) { const X = x0 + k, Y = y0 + j; let d = 1e9, on = false; for (const p of L) { let c = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) { const [ax, ay] = p[a], [bx, by] = p[b], ex = bx - ax, ey = by - ay, t = clamp(((X - ax) * ex + (Y - ay) * ey) / (ex * ex + ey * ey || 1)), q = hypot(X - ax - ex * t, Y - ay - ey * t); if (q < d) d = q; if ((ay > Y) !== (by > Y) && X < (bx - ax) * (Y - ay) / (by - ay) + ax) c = !c; } on ||= c; } V[i] = on ? d : -d; }
        return (x, y) => { const u = x - x0, v = y - y0, i = clamp(floor(u), 0, w - 2), j = clamp(floor(v), 0, h - 2), q = j * w + i; if (u < 0 || v < 0 || u > w - 1 || v > h - 1) return -pad; const a = u - i, b = v - j; return (V[q] * (1 - a) + V[q + 1] * a) * (1 - b) + (V[q + w] * (1 - a) + V[q + w + 1] * a) * b; };
    }
    let MARKS = null; const figures = {};
    const marks = () => { if (MARKS) return MARKS; const d = Galga.D.stand({ number: 1 }), j = d.jacket, a = sdf([j.p]), h = sdf([j.hole], 14); return (MARKS = { cap: sdf(d.cap), spots: sdf(d.spots), jacket: (x, y) => min(a(x, y), -h(x, y)), num: j.num, box: j.p }); };
    // the figure on the jacket, as an alpha map
    function figure(draw, n) {
        const id = String(draw.length) + draw.name + n; if (figures[id]) return figures[id]; const c = document.createElement('canvas'), R = 26, k = 8; c.width = c.height = R * 2 * k; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(k, 0, 0, k, R * k, R * k); g.fillStyle = '#000'; draw(g, n);
        const D = g.getImageData(0, 0, c.width, c.height).data, w = c.width, V = new Float32Array(w * w); for (let i = 0; i < w * w; i++) V[i] = D[i * 4 + 3] / 255;
        return (figures[id] = (x, y) => { const u = (x + R) * k - 0.5, v = (y + R) * k - 0.5; if (u < 0 || v < 0 || u >= w - 1 || v >= w - 1) return 0; const i = u | 0, j = v | 0, q = j * w + i, a = u - i, b = v - j; return (V[q] * (1 - a) + V[q + 1] * a) * (1 - b) + (V[q + w] * (1 - a) + V[q + w + 1] * a) * b; });
    }

    // ---- the face -------------------------------------------------------------------------------------
    // The head's drawing (100 from occiput to nose) lies on the skull: for a point of it, how far out the skin is.
    function face(m) {
        const { HO, HR, HK } = m.spec, x0 = -24, y0 = -30, w = 272, h = 170, st = 0.5, maps = [new Float32Array(w * h), new Float32Array(w * h)], c = cos(HR), s = sin(HR), at = (i) => { const X = (m.p[i * 3] - HO[0]) / HK, Y = (m.p[i * 3 + 1] - HO[1]) / HK; return [(X * c + Y * s - x0) / st, (X * s - Y * c - y0) / st, m.p[i * 3 + 2]]; };
        for (let k = 0; k < m.t.length; k += 3) {
            const pc = m.piece[m.t[k]]; if (pc > 1 || m.grp[m.t[k]] < 1 || m.grp[m.t[k]] > 2) continue; const A = at(m.t[k]), B = at(m.t[k + 1]), C = at(m.t[k + 2]); if (A[2] < 0 && B[2] < 0 && C[2] < 0) continue;
            const D = (B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1]); if (abs(D) < 1e-9) continue; const M = maps[pc];
            for (let y = max(0, ceil(min(A[1], B[1], C[1]))); y <= min(h - 1, max(A[1], B[1], C[1])); y++) for (let x = max(0, ceil(min(A[0], B[0], C[0]))); x <= min(w - 1, max(A[0], B[0], C[0])); x++) { const v = ((x - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (y - A[1])) / D, u = ((B[0] - A[0]) * (y - A[1]) - (x - A[0]) * (B[1] - A[1])) / D; if (v < -1e-4 || u < -1e-4 || u + v > 1.0001) continue; const z = A[2] + (B[2] - A[2]) * v + (C[2] - A[2]) * u; if (z > M[y * w + x]) M[y * w + x] = z; }
        }
        const get = (M) => (x, y) => { const u = clamp((x - x0) / st, 0, w - 1.01), v = clamp((y - y0) / st, 0, h - 1.01), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * w + i; return (M[q] * (1 - a) + M[q + 1] * a) * (1 - b) + (M[q + w] * (1 - a) + M[q + w + 1] * a) * b; };
        return { skull: get(maps[0]), jaw: get(maps[1]) };
    }
    // one side of the face as the camera sees it: what galga.js calls a drawing's face. o: { eye (0 shut … 1 open), gape }
    function side(m, M, at, sg, R, o) {
        const { H, HK } = m.spec, wp = m.spec.warp ?? ((_, p) => p), on = (bone, z) => (pts) => pts.map(([x, y, ...r]) => [...at(...Pose.app(M[bone], wp(NAMES[bone], H(x, y, 0).map((v, i) => (i === 2 ? sg * (z(x, y) + 0.12) : v))))).slice(0, 2), ...r]);
        const P = on(ID.head, m.head.skull), J = on(ID.jaw, m.head.jaw), [a, b, c] = P([[36, 2], [56, 2], [45, 12]]), K = hypot(b[0] - a[0], b[1] - a[1]) / 20, K2 = hypot(c[0] - (a[0] * 0.55 + b[0] * 0.45), c[1] - (a[1] * 0.55 + b[1] * 0.45)) / 10;
        const h = M[ID.head], nz = sg * (R[6] * h[2] + R[7] * h[5] + R[8] * h[8]);
        return { P, jaw: J, K: sqrt(max(K, 0.2 * HK) * max(K2, 0.2 * HK)), rot: atan2(b[1] - a[1], b[0] - a[0]), open: o.eye ?? 1, gape: o.gape ?? 0, pup: !!m.spec.pup, young: !!m.spec.size, side: sg, turn: nz, eye: P([m.spec.eye])[0], eyeDepth: at(...Pose.app(M[ID.head], wp('head', H(m.spec.eye[0], m.spec.eye[1], 0).map((v, i) => (i === 2 ? sg * m.head.skull(...m.spec.eye) : v)))))[2] };
    }

    // ---- cameras ---------------------------------------------------------------------------------------
    // The camera of a set, from where the dog stands. set: { f, cx, cy (450), horizon or pitch, h (eye height), U (one of her units in the set's) }
    function lens(set, { X = 0, Y = 0, Z = 5, turn = 0 } = {}) {
        const U = set.U ?? 1, cy = set.cy ?? 450, pitch = set.pitch ?? 0, c = cos(turn), s = sin(turn), a = -X / U, b = Z / U;
        return View.camera({ x: 205 + a * c + b * s, y: (set.h - Y) / U, z: -a * s + b * c, yaw: turn, pitch, f: set.f, cx: set.cx ?? 800, cy: set.pitch === undefined && set.horizon !== undefined ? set.horizon : cy });
    }

    // ---- the layers --------------------------------------------------------------------------------------
    const work = {};
    // o: res (buffer px per stage px), clip [x0, y0, x1, y1] on the stage, jacket, number, numeral, eye, fine (samples a side of a pixel, 2),
    //    at (the point of her that is her origin on the stage)
    function shoot(P, cam, o = {}) {
        const m = skin(o.who), { spec } = m, M = Pose.bones(spec, P), K0 = marks(), q = Pose.skin(m, M, (work[m.who] ??= {})); work[m.who].p = q.p; work[m.who].n = q.n;
        const O = o.at ?? [205, 0, 0], A = cam.at(...O), K = cam.flat ? cam.f : cam.f / max(6, A[2]), R = cam.R, C2 = { ...cam, at: (x, y, z) => { const a = cam.at(x, y, z); return [(a[0] - A[0]) / K, (a[1] - A[1]) / K, a[2]]; } };
        let p = q.p; const n = p.length / 3;
        if (o.jacket) { // the cloth lies over the skin: the same points, a little further out
            if (!m.cloth) { m.cloth = new Float32Array(n); for (let i = 0; i < n; i++) if (m.piece[i] === 0) m.cloth[i] = smooth(-0.8, 0.8, K0.jacket(m.p[i * 3], 200 - m.p[i * 3 + 1])) * (1 - smooth(0.55, 0.9, m.lw[i])); }
            p = Float32Array.from(p); for (let i = 0; i < n; i++) { const c = m.cloth[i] * 1.25; if (c) { p[i * 3] += q.n[i * 3] * c; p[i * 3 + 1] += q.n[i * 3 + 1] * c; p[i * 3 + 2] += q.n[i * 3 + 2] * c; } }
        }
        const res = o.res ?? 1, clip = o.clip && [(o.clip[0] - A[0]) / K, (o.clip[1] - A[1]) / K, (o.clip[2] - A[0]) / K, (o.clip[3] - A[1]) / K], s = res * K, F = o.fine ?? 2, r = View.raster([{ p, t: m.t }], C2, s * F, { clip, pad: 5 / max(1, s * 0.4) + 4 });
        if (!r) return null;
        const w = ceil(r.w / F), h = ceil(r.h / F), N = w * h, fl = () => new Float32Array(N), b = { rig: 1, lens: cam, m, M, cam: C2, w, h, s, bx: r.x0, by: r.y0, K, X: A[0], Y: A[1], pose: P };
        for (const k of ['A', 'NX', 'NY', 'NZ', 'FAR', 'EAR', 'CAP', 'JAC', 'NUM', 'TRIM', 'HEM', 'NOSE', 'DEP', 'RX', 'RY', 'RZ']) b[k] = fl(); b.AO = fl(); b.ID = new Uint8Array(N); b.PART = o.parts ? new Uint8Array(N) : null; b.MAT = new Uint8Array(N); const best = fl();
        // how far each limb is behind the one of the other side, and behind the head when she comes at us
        const wp = spec.warp ?? ((_, p) => p), dep = (bone, x, y, z, own) => C2.at(...Pose.app(M[ID[bone]], own ? [x, y, z] : wp(bone, [x, y, z])))[2], ch = dep('chest', 260, 130, 0), hd = dep('head', 320, 215, 0), front = min(ch, hd), far = new Float32Array(GROUPS.length), J = spec.joints;
        for (const [gr, a, c] of [['fr', 'rad', 'R'], ['fl', 'rad', 'L'], ['hr', 'tib', 'R'], ['hl', 'tib', 'L']]) { const v = (S) => dep(a + S, J[a][1], J[a][2] - 20 * (spec.size ?? 1), (S === 'R' ? 1 : -1) * J[a][3], 1), d = v(c), e = v(c === 'R' ? 'L' : 'R'); far[GI[gr]] = max(smooth(9, 22, d - e), 0.6 * smooth(70, 230, d - front)); }
        const back = 0.26 * smooth(90, 280, dep('pelvis', 125, 140, 0) - front); far[GI.tail] = max(back, 0.4 * smooth(120, 300, dep('tail3', 88, 106, 0) - front));
        const S = r.S[0]; b.screen = S; b.normals = q.n; const T = m.t, Rp = m.p, qn = o.broad ? broad(m, q.n, o.broad) : q.n, tri = o.parts ? Lines.parts(m).v : null, fig = o.jacket && o.number !== undefined && o.number !== null ? figure(o.numeral ?? Galga.numeral, o.number) : null, nm = K0.num, cr = cos(-nm.rot), sr = sin(-nm.rot), px = 1 / (s * F), bare = o.bare, capOff = o.cap === false, { HO, HR, HK } = spec, hc = cos(HR), hs = sin(HR);
        for (let y = 0, i = 0; y < r.h; y++) for (let x = 0; x < r.w; x++, i++) {
            const k = r.T[i]; if (k < 0) continue; const a = T[k], c = T[k + 1], e = T[k + 2], v = r.U[i], u = r.V[i]; let wa = (1 - u - v) / S[a * 3 + 2], wb = v / S[c * 3 + 2], wc = u / S[e * 3 + 2]; const l = 1 / (wa + wb + wc); wa *= l; wb *= l; wc *= l;
            const mixv = (Q, j) => Q[a * 3 + j] * wa + Q[c * 3 + j] * wb + Q[e * 3 + j] * wc, rx = mixv(Rp, 0), ry = mixv(Rp, 1), rz = mixv(Rp, 2); let nx = mixv(qn, 0), ny = mixv(qn, 1), nz = mixv(qn, 2);
            let X = R[0] * nx + R[1] * ny + R[2] * nz, Y = -(R[3] * nx + R[4] * ny + R[5] * nz), Z = R[6] * nx + R[7] * ny + R[8] * nz; const g = m.grp[a], pc = m.piece[a]; if (pc === 2 && Z < 0) { X = -X; Y = -Y; Z = -Z; }
            if (Z < 0) { const q2 = hypot(X, Y) || 1; X /= q2; Y /= q2; Z = 0; }
            const D = floor(y / F) * w + floor(x / F), lwv = m.lw[a] * wa + m.lw[c] * wb + m.lw[e] * wc, z = 1 / r.Z[i]; b.A[D]++; b.NX[D] += X; b.NY[D] += Y; b.NZ[D] += Z; b.RX[D] += rx; b.RY[D] += 200 - ry; b.RZ[D] += rz; b.DEP[D] += z;
            if (r.Z[i] > best[D]) { best[D] = r.Z[i]; b.ID[D] = g + 1; b.MAT[D] = pc < 3 ? 0 : pc - 2; if (tri) b.PART[D] = tri[a] + 1; }
            const legw = g >= 6 && g <= 9 ? smooth(0.35, 0.95, lwv) : 0; b.FAR[D] += g >= 6 && g <= 9 ? max(far[g] * legw, back * (g >= 8 ? 1 : 0) * (1 - legw)) : g === 5 ? far[5] : g === 0 ? back * smooth(210, 150, rx) : 0;
            const X2 = rx, Y2 = 200 - ry; let cp = 0;
            if (pc === 2) { b.EAR[D]++; cp = 1; } else if (pc < 2 && !capOff) { const e2 = 0.5 * px; // the hood with its white blaze, the saddle
                if (g === 1 || g === 2 || (g === 0 && rx > 286)) { const HX = ((rx - HO[0]) * hc + (ry - HO[1]) * hs) / HK, wz = lerp(1.1, 4.6, smooth(10, 58, HX)); cp = clamp(0.5 + min(K0.cap(X2, Y2), (abs(rz) - wz) * 0.8) / (2 * e2)); }
                if (g === 0 || g >= 6) { const sp = K0.spots(X2 + (rz < 0 ? 9 : 0), Y2 + (rz < 0 ? -5 : 0) + abs(rz) * 0.0); cp = max(cp, clamp(0.5 + sp / (2 * e2)) * (rz < 0 ? 1 : 1)); } }
                    b.CAP[D] += cp; if ((g === 1 || g === 2) && pc < 2) { const HX = ((rx - HO[0]) * hc + (ry - HO[1]) * hs) / HK, HY = ((rx - HO[0]) * hs - (ry - HO[1]) * hc) / HK; b.NOSE[D] += clamp((HX - 93.4 - 0.05 * (HY - 21) ** 2 + (HY > 27 ? 20 : 0) * -1) * 1.2); }
            if (o.jacket && pc === 0) { const dj = K0.jacket(X2, Y2), lj = 1 - smooth(0.55, 0.9, lwv), jc = clamp(0.5 + dj * F * s / 2) * (lj > 0.5 ? 1 : 0); if (jc > 0) { b.JAC[D] += jc; b.HEM[D] += dj; b.TRIM[D] += clamp(0.5 + (1.75 - dj) * F * s / 2) * jc; if (fig) { const ux = (rz < 0 ? -1 : 1) * (X2 - nm.x), uy = Y2 - nm.y; b.NUM[D] += fig((ux * cr - uy * sr) / nm.k, (ux * sr + uy * cr) / nm.k) * jc; } } }
        }
        const f2 = F * F; for (let i = 0; i < N; i++) { const a = b.A[i]; if (!a) { b.NZ[i] = 1; continue; } const v = 1 / a, l = 1 / (hypot(b.NX[i], b.NY[i], b.NZ[i]) || 1); b.NX[i] *= l; b.NY[i] *= l; b.NZ[i] *= l; for (const k of ['FAR', 'EAR', 'CAP', 'NUM', 'TRIM', 'NOSE', 'DEP', 'RX', 'RY', 'RZ', 'JAC']) b[k][i] *= v; b.HEM[i] *= b.JAC[i] ? 1 / (a * max(0.25, b.JAC[i])) : 0; b.A[i] = a / f2; }
        shade(b); b.groups = GROUPS;
        const fo = { eye: o.eye ?? P.eye ?? 1, gape: P.jaw ?? 0 }; b.faces = [1, -1].map((sg) => side(m, M, C2.at, sg, R, fo)).filter((f) => f.turn > -0.4).sort((a, c) => a.turn - c.turn); b.face = b.faces[b.faces.length - 1] ?? side(m, M, C2.at, 1, R, fo);
        b.d = { parts: [], feet: [], face: b.face, box: [b.bx, b.by, w / s, h / s] };
        b.put = (g, c, a = 1) => { g.save(); g.globalAlpha *= a; g.imageSmoothingQuality = 'high'; g.translate(b.X, b.Y); g.scale(K, K); g.drawImage(c, b.bx, b.by, w / s, h / s); g.restore(); };
        b.world = (g) => g.translate(-b.bx, -b.by); return b;
    }
    // The big planes of the form: the normals mixed with their neighbours' along the skin, so that a flat paint's
    // edge of shadow is one clean curve and never leaks from one limb to another.
    function broad(m, N, times) {
        const n = m.p.length / 3; if (!m.nb) { const L = Array.from({ length: n }, () => new Set()); for (let i = 0; i < m.t.length; i += 3) { const a = m.t[i], b = m.t[i + 1], c = m.t[i + 2]; L[a].add(b).add(c); L[b].add(a).add(c); L[c].add(a).add(b); } m.nb0 = new Uint32Array(n + 1); let q = 0; for (let i = 0; i < n; i++) { m.nb0[i] = q; q += L[i].size; } m.nb0[n] = q; m.nb = new Uint32Array(q); q = 0; for (const s of L) for (const v of s) m.nb[q++] = v; }
        let A = Float32Array.from(N), B = new Float32Array(n * 3); for (let k = 0; k < times; k++) { for (let i = 0; i < n; i++) { let x = A[i * 3] * 2, y = A[i * 3 + 1] * 2, z = A[i * 3 + 2] * 2; for (let j = m.nb0[i]; j < m.nb0[i + 1]; j++) { const v = m.nb[j] * 3; x += A[v]; y += A[v + 1]; z += A[v + 2]; } const l = 1 / (hypot(x, y, z) || 1); B[i * 3] = x * l; B[i * 3 + 1] = y * l; B[i * 3 + 2] = z * l; } const t = A; A = B; B = t; } return A;
    }
    // Where something stands close in front, light does not reach: from the depths alone.
    function shade(b) {
        const { w, h, s, A, DEP, AO } = b, n = w * h, pass = (rad) => { const V = new Float32Array(n), W = new Float32Array(n); for (let i = 0; i < n; i++) if (A[i] > 0.4) { V[i] = DEP[i]; W[i] = 1; } const v = blur(V, w, h, rad * s), q = blur(W, w, h, rad * s); for (let i = 0; i < n; i++) v[i] = q[i] > 0.02 ? v[i] / q[i] : DEP[i]; return v; };
        const near = pass(4.5), wide = pass(12); for (let i = 0; i < n; i++) if (A[i] > 0) { const d = DEP[i] - near[i], e = DEP[i] - wide[i]; AO[i] = min(1, 0.85 * smooth(2.2, 16, d) + 0.45 * smooth(5, 34, e)); }
    }
    function blur(src, w, h, r, passes = 2) {
        r = max(1, Math.round(r)); let a = Float32Array.from(src), b = new Float32Array(w * h); const k = 1 / (2 * r + 1);
        for (let p = 0; p < passes; p++) {
            for (let y = 0; y < h; y++) { let v = 0; const o = y * w; for (let x = -r; x <= r; x++) v += x >= 0 && x < w ? a[o + x] : 0; for (let x = 0; x < w; x++) { b[o + x] = v * k; v += (x + r + 1 < w ? a[o + x + r + 1] : 0) - (x - r >= 0 ? a[o + x - r] : 0); } }
            for (let x = 0; x < w; x++) { let v = 0; for (let y = -r; y <= r; y++) v += y >= 0 && y < h ? b[y * w + x] : 0; for (let y = 0; y < h; y++) { a[y * w + x] = v * k; v += (y + r + 1 < h ? b[(y + r + 1) * w + x] : 0) - (y - r >= 0 ? b[(y - r) * w + x] : 0); } }
        }
        return a;
    }
    // Draws both sides of a face, each only where the skin of that side is seen. draw(g, face): in her units, on a canvas Z times the layers.
    function faces(b, g, Z, draw) {
        const keep = b.face; for (const f of b.faces) {
            { // is that eye there to be seen? the skin at its place is what the lens meets, or a cheek or a brow in front of it
                const e = f.eye, x = floor((e[0] - b.bx) * b.s), y = floor((e[1] - b.by) * b.s), i = x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : y * b.w + x; if (f.turn < 0.25 && (i < 0 || !b.A[i] || b.RZ[i] * f.side < 1 || f.eyeDepth - b.DEP[i] > 1.6)) continue; } const c = document.createElement('canvas'); c.width = b.w * Z; c.height = b.h * Z; const q = c.getContext('2d', { willReadFrequently: true }); b.face = b.d.face = f; q.setTransform(b.s * Z, 0, 0, b.s * Z, -b.bx * b.s * Z, -b.by * b.s * Z); draw(q, f);
            const m = document.createElement('canvas'); m.width = b.w; m.height = b.h; const e = m.getContext('2d'), im = e.createImageData(b.w, b.h); for (let i = 0; i < b.w * b.h; i++) { const id = b.ID[i] - 1; if (b.A[i] && (id === 1 || id === 2)) im.data[i * 4 + 3] = 255 * smooth(-0.5, 0.1, b.RZ[i] * f.side); } e.putImageData(im, 0, 0);
            q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'destination-in'; q.imageSmoothingQuality = 'high'; q.drawImage(m, 0, 0, c.width, c.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(c, 0, 0); g.restore();
        } b.face = b.d.face = keep;
    }
    // Where something held between her jaws is, in her own space (for a pose's `hang`).
    const mouth = (P, x = 87, y = 33, who) => { const m = skin(who), M = Pose.bones(m.spec, P), q = m.spec.H(x, y, 0); return Pose.app(M[ID.head], m.spec.warp ? m.spec.warp('head', q) : q); };
    // The shadow she throws on the ground from a light far away: light = how far (in x and in depth, set axes, per unit of height) it falls.
    // → a mask and where it goes: s.put(g, alpha)
    function shadow(P, set, place, light = [-0.5, 0.35], o = {}) {
        const m = skin(o.who), M = Pose.bones(m.spec, P), q = Pose.skin(m, M, (work[m.who] ??= {})), cam = lens(set, place), c = cos(place.turn ?? 0), s = sin(place.turn ?? 0), n = q.p.length / 3, p = new Float32Array(n * 3); work[m.who].p = q.p; work[m.who].n = q.n;
        const lx = light[0] * c - light[1] * s * -1 * -1, lz = -light[0] * s - light[1] * c; for (let i = 0; i < n; i++) { const y = max(0, q.p[i * 3 + 1]); p[i * 3] = q.p[i * 3] + y * lx; p[i * 3 + 1] = 0; p[i * 3 + 2] = q.p[i * 3 + 2] + y * lz; }
        const res = o.res ?? 0.4, r = View.raster([{ p, t: m.t }], cam, res, { clip: o.clip, pad: 30 }); if (!r) return { put() {} };
        const V = new Float32Array(r.w * r.h); for (let i = 0; i < V.length; i++) V[i] = r.T[i] >= 0 ? 1 : 0; const B = blur(V, r.w, r.h, max(1, (o.soft ?? 5) * res * cam.f / max(60, cam.at(205, 0, 0)[2])), 2), cv = document.createElement('canvas'); cv.width = r.w; cv.height = r.h; const g = cv.getContext('2d'), im = g.createImageData(r.w, r.h), col = (o.color ?? [18, 10, 26]); for (let i = 0; i < V.length; i++) { im.data[i * 4] = col[0]; im.data[i * 4 + 1] = col[1]; im.data[i * 4 + 2] = col[2]; im.data[i * 4 + 3] = 255 * B[i]; } g.putImageData(im, 0, 0);
        return { put(G, a = 0.7) { G.save(); G.globalAlpha *= a; G.globalCompositeOperation = 'multiply'; G.drawImage(cv, r.x0, r.y0, r.w / res, r.h / res); G.restore(); } };
    }
    // Another dog's coat over a painted white one: its colour multiplied, a brindle's stripes from the skin itself (they run with the ribs),
    // a paler chest and toes. b must have been shot with { cap: false }. grey: how much of an old dog's white muzzle.
    const COATS = { black: ['#4a4658', 0], blue: ['#8d99ad', 0], fawn: ['#dcae78', 0], brindle: ['#b98a58', 1], red: ['#bd7647', 0] };
    function coat(b, c, name, o = {}) {
        const [hex, stripes] = COATS[name], q = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), g = c.getContext('2d', { willReadFrequently: true }), k = c.width / b.w, im = g.getImageData(0, 0, c.width, c.height), D = im.data, N = Deco.noise;
        for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
            const j = (y * c.width + x) * 4; if (!D[j + 3]) continue; const i = min(b.h - 1, floor(y / k)) * b.w + min(b.w - 1, floor(x / k)); if (!b.A[i]) continue; const w = (1 - b.JAC[i]) * (b.MAT[i] ? 0 : 1); if (w <= 0) continue;
            const X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], front = smooth(286, 292, X) * smooth(12, 4, abs(Z)) * smooth(62, 74, Y) * smooth(112, 98, Y), white = o.bib === false ? 0 : max(front, smooth(191, 194, Y + 2 * N(X * 0.3, Z * 0.3, 7)));
            let st = 1; if (stripes) { const u = (X + Y * 0.45) * 0.36 + abs(Z) * 0.1 + 2.2 * N(X * 0.05, Y * 0.07, 5), n = N(u * 2.4, Y * 0.05 + X * 0.02, 11), m = N(X * 0.11, Y * 0.09, 23); st = 1 - 0.5 * clamp((n - 0.5) * 7) * clamp((m - 0.22) * 4); }
            const fur = 1 + 0.1 * (N(X * 0.9 + Y * 0.3, Y * 0.25 - X * 0.1 + Z * 0.6, 31) - 0.5); const lum = 0.3 * D[j] + 0.55 * D[j + 1] + 0.15 * D[j + 2], ks = 0.62 * w * (1 - white); for (let z = 0; z < 3; z++) D[j + z] = lerp(D[j + z], lum * [0.98, 0.98, 1.1][z], ks) * lerp(1, lerp(q[z] * st * fur, 0.93, white), w);
        }
        g.putImageData(im, 0, 0); return c;
    }
    // how dark a brindle's stripe is at a pixel of the layers (0 … 1): fine, broken, down the ribs and leaning back
    const stripe = (b, i) => { const N = Deco.noise, X = b.RX[i], Y = b.RY[i], Z = b.RZ[i], u = (X + Y * 0.45) * 0.36 + abs(Z) * 0.1 + 2.2 * N(X * 0.05, Y * 0.07, 5); return clamp((N(u * 2.4, Y * 0.05 + X * 0.02, 11) - 0.52) * 9) * clamp((N(X * 0.11, Y * 0.09, 23) - 0.25) * 6); };
    // The race cloth in another colour, its light and shade kept; the figure is dark on a pale one.
    function dye(b, c, hex) {
        const q = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)), pale = min(...q) > 170, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), D = im.data;
        for (let i = 0; i < b.w * b.h; i++) { const j = b.JAC[i], f = max(b.NUM[i], b.TRIM[i]), k = i * 4; if (j < 0.02 || !D[k + 3]) continue; const hi = max(D[k], D[k + 1], D[k + 2]), lo = min(D[k], D[k + 1], D[k + 2]), v = hi / 214, w = clamp((lo / (hi + 1) - 0.34) * 1.2); for (let z = 0; z < 3; z++) { const cloth = min(255, lerp(q[z] * v, 255 * v, w * (1 - f))); D[k + z] = lerp(D[k + z], lerp(cloth, pale ? D[k + z] * [0.13, 0.15, 0.27][z] : D[k + z], f), j); } }
        g.putImageData(im, 0, 0); return c;
    }
    // The wire muzzle of a race, as an object round the jaws: rings, bars from the first to the nose, and the two
    // straps that hold it. Every line comes back cut where the head hides it, with how much it faces us.
    function cage(b) {
        const { m, M, cam } = b, { HK, H } = m.spec, W = (hx, hy, z) => Pose.app(M[ID.head], H(hx, hy, z)), drop = (b.pose.jaw ?? 0) * 8, R = cam.R;
        // rings: [x at the top, x at the bottom, top, bottom, half width]
        const RINGS = [[50, 53, -7.5, 47 + drop, 10.6], [66, 67, 0.5, 47.5 + drop, 9.6], [81, 82, 8, 46.5 + drop, 8], [95, 96, 14.5, 43.5 + drop * 0.8, 6.2]], TIP = [107.5, 26, 3];
        const ring = ([xa, xb, ya, yb, wz], f) => { const c = cos(f), q = sin(f), v = (1 - c) / 2; return [lerp(xa, xb, v), lerp(ya, yb, v), wz * Math.sign(q) * abs(q) ** 0.72]; };   // f: 0 over the bridge, π under the chin
        const line = (pts, kind) => { // pts in head coordinates with a direction outwards
            const o = []; let run = null; for (const [hx, hy, z, ny, nz] of pts) { const p = W(hx, hy, z), s = cam.at(...p), h = M[ID.head], n = [0, 1, 2].map((r) => h[r * 3 + 1] * -ny + h[r * 3 + 2] * nz), f = R[6] * n[0] + R[7] * n[1] + R[8] * n[2], x = floor((s[0] - b.bx) * b.s), y = floor((s[1] - b.by) * b.s), i = x < 0 || y < 0 || x >= b.w || y >= b.h ? -1 : y * b.w + x, seen = i < 0 || b.A[i] < 0.4 || s[2] < b.DEP[i] + 0.9; if (!seen) { run = null; continue; } if (!run) o.push((run = [])); run.push([s[0], s[1], f, s[2]]); }
            return o.filter((r) => r.length > 1).map((p) => ({ kind, p, f: p.reduce((a, q) => a + q[2], 0) / p.length, d: p.reduce((a, q) => a + q[3], 0) / p.length }));
        };
        const out = []; RINGS.forEach((r, k) => { for (const [a, e] of [[0, PI], [PI, PI * 2]]) out.push(...line(Array.from({ length: 19 }, (_, i) => { const f = lerp(a, e, i / 18), p = ring(r, f); return [...p, -cos(f), sin(f)]; }), k ? 'ring' : 'rim')); });
        const N = 10; for (let j = 0; j < N; j++) { const f = (j + 0.5) / N * PI * 2, pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24 * RINGS.length, k = min(RINGS.length - 1, floor(u)), v = u - k, A = ring(RINGS[k], f), B = k < RINGS.length - 1 ? ring(RINGS[k + 1], f) : [TIP[0], TIP[1] + TIP[2] * -cos(f), TIP[2] * sin(f)], bow = k === RINGS.length - 1 ? sin(v * PI / 2) : v; pts.push([lerp(A[0], B[0], k === RINGS.length - 1 ? sin(v * PI / 2) : v), lerp(A[1], B[1], k === RINGS.length - 1 ? 1 - cos(v * PI / 2) : v), lerp(A[2], B[2], k === RINGS.length - 1 ? 1 - cos(v * PI / 2) : v), -cos(f), sin(f)]); void bow; } out.push(...line(pts, 'bar')); }
        out.push(...line(Array.from({ length: 15 }, (_, i) => { const f = i / 14 * PI * 2; return [TIP[0], TIP[1] - TIP[2] * cos(f), TIP[2] * sin(f), -cos(f), sin(f)]; }), 'ring'));
        // leather on the skin: from the rim, under the ear, round the nape; and round the throat
        const straps = []; for (const sg of [1, -1]) for (const S of [[[52, 9], [36, 12.5], [18, 12.5], [4, 5], [-6, -3]], [[52, 44], [34, 47], [14, 44], [-2, 30], [-7, 12], [-6, -3]]]) straps.push(...line(Galga.open(S, 6).map(([x, y]) => [x, y, sg * (m.head.skull(x, y) + 0.9), 0, sg]), 'strap'));
        return { k: b.face.K, wires: out.sort((p, q) => q.d - p.d), straps };
    }
    // The skin of a pose as it stands, for whoever needs its triangles (shadows, mirrors: rig/world.js)
    const posed = (P, who) => { const m = skin(who), q = Pose.skin(m, Pose.bones(m.spec, P), {}); return { p: q.p, n: q.n, t: m.t }; };
    return { skin, posed, shoot, mouth, shadow, cage, coat, dye, stripe, COATS, lens, faces, blur, sdf, marks, GROUPS, GI };
})();
