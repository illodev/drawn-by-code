// A place as a place: solids in metres, with materials, textures and lamps, seen through ONE lens, together with the dogs.
//
//   const cam = World.look([0, 0.55, 3], [0, 0.6, -4], { mm: 32, roll: 0.03 });      a lens: where it stands, what it looks at
//   const L = World.shoot(things, cam, { style: 'gouache', mats, lamps, sky, res: env.k });   → a layer: L.put(g)
//   const b = Rig.shoot(pose, World.dog(cam, { x: 0.4, z: -2, turn: 0.6 }), { res: env.k })    a dog in the same place
//
// Axes: x to the right, y up, z towards us (cam at yaw 0 looks along −z). 175 of her units are 0.72 m (World.UNIT).
// A thing is a list of { g: mesh, M: transform, mat }. Everything that builds one returns such a list, so they are joined with [...a, ...b].
const World = (() => {
    const { min, max, abs, hypot, sqrt, floor, ceil, sin, cos, atan2, PI, round, log2, exp } = Math, { clamp, lerp, smooth } = Body, UNIT = 0.72 / 175, TAU = PI * 2;
    const rgb = (h) => (typeof h === 'string' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

    // ---- the lens ---------------------------------------------------------------------------------------
    // Same kind of camera as View.camera, so everything that takes one takes this. f: px of the 1600 stage (or mm, of a 36 mm frame).
    function lensOf(R, E, o) {
        const f = o.f ?? 1600 * (o.mm ?? 35) / 36, X = o.cx ?? 800, Y = o.cy ?? 450; if (o.roll) { const c = cos(o.roll), s = sin(o.roll), a = R.slice(0, 3), b = R.slice(3, 6); for (let i = 0; i < 3; i++) { R[i] = a[i] * c + b[i] * s; R[3 + i] = b[i] * c - a[i] * s; } }
        return { R, E, f, X, Y, flat: 0, world: 1, at: (x, y, z) => { const a = x - E[0], b = y - E[1], c = z - E[2], d = -(R[6] * a + R[7] * b + R[8] * c); return [X + f * (R[0] * a + R[1] * b + R[2] * c) / d, Y - f * (R[3] * a + R[4] * b + R[5] * c) / d, d]; } };
    }
    const look = (from, to, o = {}) => { const b = unit(sub(from, to)), r = unit(cross(o.up ?? (abs(b[1]) > 0.999 ? [0, 0, -1] : [0, 1, 0]), b)), u = cross(b, r); return lensOf([...r, ...u, ...b], from, o); };
    // yaw > 0 turns to the left, pitch > 0 looks up
    const camera = (o) => { const y = o.yaw ?? 0, p = o.pitch ?? 0, E = [o.x ?? 0, o.y ?? 0.55, o.z ?? 0]; return look(E, [E[0] - sin(y) * cos(p), E[1] + sin(p), E[2] - cos(y) * cos(p)], o); };
    // the same lens seen in a mirror lying at height h (a wet floor)
    const mirror = (cam, h = 0) => { const R = cam.R.slice(); R[1] *= -1; R[4] *= -1; R[7] *= -1; const E = [cam.E[0], 2 * h - cam.E[1], cam.E[2]]; return { ...cam, R, E, mirrored: 1, at: (x, y, z) => cam.at(x, 2 * h - y, z) }; };
    // The lens as a dog standing at (x, y, z) has it, for Rig.shoot. turn: 0 runs to the right, π/2 comes along +z; slope: nose up. size: 1 (she), others a little more or less.
    const seat = ({ turn = 0, slope = 0, bank = 0, size = 1, x = 0, y = 0, z = 0 }) => { const c = cos(turn), s = sin(turn), a = cos(slope), b = sin(slope), e = cos(bank), h = sin(bank), Q = [c, 0, -s, 0, 1, 0, s, 0, c], Z = [a, -b * e, b * h, b, a * e, -a * h, 0, h, e], M = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) M.push(Q[i * 3] * Z[j] + Q[i * 3 + 1] * Z[3 + j] + Q[i * 3 + 2] * Z[6 + j]); return { M, k: UNIT * size, P: [x, y, z] }; };
    function dog(cam, place) {
        const { M, k, P } = seat(place), R = [], W = cam.R, d = sub(cam.E, P); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) R.push(W[i * 3] * M[j] + W[i * 3 + 1] * M[3 + j] + W[i * 3 + 2] * M[6 + j]);
        const E = [0, 1, 2].map((j) => (M[j] * d[0] + M[3 + j] * d[1] + M[6 + j] * d[2]) / k + (j ? 0 : 205)), { f, X, Y } = cam; return { R, E, f, X, Y, flat: 0, unit: k, place, set: cam, at: (x, y, z) => { const a = x - E[0], b = y - E[1], c = z - E[2], q = -(R[6] * a + R[7] * b + R[8] * c); return [X + f * (R[0] * a + R[1] * b + R[2] * c) / q, Y - f * (R[3] * a + R[4] * b + R[5] * c) / q, q]; } };
    }
    // a point of hers (her units) in metres, and back
    const from = (place, p) => { const { M, k, P } = seat(place), a = (p[0] - 205) * k, b = p[1] * k, c = p[2] * k; return [0, 1, 2].map((i) => P[i] + M[i * 3] * a + M[i * 3 + 1] * b + M[i * 3 + 2] * c); };
    const into = (place, p) => { const { M, k, P } = seat(place), d = sub(p, P); return [0, 1, 2].map((j) => (M[j] * d[0] + M[3 + j] * d[1] + M[6 + j] * d[2]) / k + (j ? 0 : 205)); };

    // ---- transforms --------------------------------------------------------------------------------------
    const I = [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0], mul = (A, B) => { const o = new Array(12); for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) o[r * 3 + c] = A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]; o[9 + r] = A[r * 3] * B[9] + A[r * 3 + 1] * B[10] + A[r * 3 + 2] * B[11] + A[9 + r]; } return o; }, app = (A, p) => [0, 1, 2].map((r) => A[r * 3] * p[0] + A[r * 3 + 1] * p[1] + A[r * 3 + 2] * p[2] + A[9 + r]);
    // { x, y, z, rx, ry, rz, s | sx, sy, sz }: scaled, turned about z, then x, then y, then moved
    const tf = (o) => { if (Array.isArray(o)) return o; const s = o.s ?? 1, [a, b] = [cos(o.rz ?? 0), sin(o.rz ?? 0)], [c, d] = [cos(o.rx ?? 0), sin(o.rx ?? 0)], [e, f] = [cos(o.ry ?? 0), sin(o.ry ?? 0)], Z = [a, -b, 0, b, a, 0, 0, 0, 1, 0, 0, 0], X = [1, 0, 0, 0, c, -d, 0, d, c, 0, 0, 0], Y = [e, 0, f, 0, 1, 0, -f, 0, e, o.x ?? 0, o.y ?? 0, o.z ?? 0]; return mul(Y, mul(X, mul(Z, [o.sx ?? s, 0, 0, 0, o.sy ?? s, 0, 0, 0, o.sz ?? s, 0, 0, 0]))); };
    const put = (thing, o, more) => { const T = tf(o); return thing.map((q) => ({ ...q, ...more, M: q.M ? mul(T, q.M) : T })); };
    const dress = (thing, mat) => thing.map((q) => ({ ...q, mat: typeof mat === 'function' ? mat(q.mat) : mat }));
    // from where to where: a transform that lays a thing's y axis along a → b (a rod, a rope's link)
    const along = (a, b, o = {}) => { const y = unit(sub(b, a)), x = unit(cross(o.side ?? (abs(y[2]) > 0.9 ? [0, 1, 0] : [0, 0, 1]), y)), z = cross(x, y); return [x[0], y[0], z[0], x[1], y[1], z[1], x[2], y[2], z[2], ...a]; };

    // ---- meshes ------------------------------------------------------------------------------------------
    // g = { p, n, uv (metres on the surface), t }
    const thing = (g, mat = 'base') => [{ g: { p: Float32Array.from(g.p), n: Float32Array.from(g.n), uv: Float32Array.from(g.uv), t: Uint32Array.from(g.t) }, mat, M: null }];
    const blank = () => ({ p: [], n: [], uv: [], t: [] }), face = (g, P, N, U) => { const k = g.p.length / 3; for (let i = 0; i < P.length; i++) { g.p.push(...P[i]); g.n.push(...(N.length === 3 && typeof N[0] === 'number' ? N : N[i])); g.uv.push(...U[i]); } for (let i = 1; i < P.length - 1; i++) g.t.push(k, k + i, k + i + 1); };
    // A flat quadrilateral a b c d (counter-clockwise from the lower left, seen from the front); its picture is u along a → b, v along a → d.
    function quad(a, b, c, d, mat, o = {}) { const g = blank(), n = unit(cross(sub(b, a), sub(d, a))), w = hypot(...sub(b, a)), h = hypot(...sub(d, a)), u0 = o.u ?? 0, v0 = o.v ?? 0; face(g, [a, b, c, d], n, [[u0, v0], [u0 + w, v0], [u0 + w, v0 + h], [u0, v0 + h]]); return thing(g, mat); }
    // Any surface p(u, v), u and v from 0 to 1, with its normals. closed: u goes round. size: [metres of u, metres of v] of the picture.
    function surf(fn, nu, nv, mat, o = {}) {
        const g = blank(), P = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) P.push(fn(i / nu, j / nv)); const at = (i, j) => P[j * (nu + 1) + i], [su, sv] = o.size ?? [1, 1];
        for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
            const a = o.closed ? at((i - 1 + nu) % nu, j) : at(max(0, i - 1), j), b = o.closed ? at((i + 1) % nu, j) : at(min(nu, i + 1), j), c = at(i, max(0, j - 1)), d = at(i, min(nv, j + 1)); let n = cross(sub(b, a), sub(d, c)); if (hypot(...n) < 1e-12) { const e = at((i + (nu >> 1)) % (nu + 1), j ? max(0, j - 1) : min(nv, 1)); n = cross(sub(b, a), sub(at(i, min(nv, j + 1)), e)); if (hypot(...n) < 1e-12) { const m = at(i, j ? j - 1 : 1); n = sub(at(i, j), m); } } n = unit(n); if (o.flip) n = n.map((v) => -v);
            g.p.push(...at(i, j)); g.n.push(...n); g.uv.push(i / nu * su, j / nv * sv);
        }
        for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; g.t.push(a, b, d, a, d, c); } return thing(g, mat);
    }
    // A box about its middle; b: the round of its edges.
    function box(w, h, d, mat, o = {}) {
        const g = blank(), b = min(o.b ?? 0, w / 2, h / 2, d / 2), W = [w / 2, h / 2, d / 2], ax = [[0, 1, 2], [1, 2, 0], [2, 0, 1]];
        for (const [k, i, j] of ax) for (const s of [1, -1]) { const n = [0, 0, 0]; n[k] = s; const c = (p, q) => { const v = [0, 0, 0]; v[k] = s * W[k]; v[i] = p * (W[i] - b); v[j] = q * (W[j] - b); return v; }, U = (p, q) => (i === 1 || (k === 1 && i === 2) ? [q * (W[j] - b) + W[j], p * (W[i] - b) + W[i]] : [p * (W[i] - b) + W[i], q * (W[j] - b) + W[j]]), L = s > 0 ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : [[-1, -1], [-1, 1], [1, 1], [1, -1]]; face(g, L.map(([p, q]) => c(p, q)), n, L.map(([p, q]) => U(p, q))); }
        if (b > 0) {
            const N = o.round ?? 2; for (const [k, i, j] of ax) for (const p of [1, -1]) for (const q of [1, -1]) for (let e = 0; e < N; e++) { // the twelve edges along k
                const f0 = e / N * PI / 2, f1 = (e + 1) / N * PI / 2, pt = (f, s) => { const v = [0, 0, 0], n = [0, 0, 0]; n[i] = p * cos(f); n[j] = q * sin(f); v[k] = s * (W[k] - b); v[i] = p * (W[i] - b) + n[i] * b; v[j] = q * (W[j] - b) + n[j] * b; return [v, n]; }, A = [pt(f0, -1), pt(f0, 1), pt(f1, 1), pt(f1, -1)]; face(g, A.map((z) => z[0]), A.map((z) => z[1]), [[0, 0], [W[k] * 2, 0], [W[k] * 2, b], [0, b]]);
            }
            for (const p of [1, -1]) for (const q of [1, -1]) for (const r of [1, -1]) { const S = (f, e) => { const n = [p * cos(f) * cos(e), q * sin(e), r * sin(f) * cos(e)]; return [[p * (W[0] - b) + n[0] * b, q * (W[1] - b) + n[1] * b, r * (W[2] - b) + n[2] * b], n]; }; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const A = [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]].map(([u, v]) => S(u / N * PI / 2, v / N * PI / 2)); face(g, A.map((z) => z[0]), A.map((z) => z[1]), [[0, 0], [b, 0], [b, b], [0, b]]); } }
        }
        return thing(g, mat);
    }
    // Turned on a lathe about y: profile [[radius, y], …] from the bottom up (outside to the right of the way). Corners sharper than 35° stay corners.
    function lathe(prof, mat, o = {}) {
        const n = o.n ?? 36, g = blank(), a0 = o.from ?? 0, a1 = o.to ?? TAU, S = []; for (let i = 0; i < prof.length - 1; i++) { const [r, y] = prof[i], [q, z] = prof[i + 1], l = hypot(q - r, z - y); if (l < 1e-9) continue; S.push({ r, y, q, z, l, n: [(z - y) / l, -(q - r) / l] }); }
        let v = 0; S.forEach((s, i) => { const nb = (t) => (t && t.n[0] * s.n[0] + t.n[1] * s.n[1] > (o.crease ?? 0.82) ? unit([t.n[0] + s.n[0], t.n[1] + s.n[1], 0]) : s.n), A = nb(S[i - 1]), B = nb(S[i + 1]), k = g.p.length / 3, R = max(s.r, s.q); for (let j = 0; j <= n; j++) { const a = lerp(a0, a1, j / n), c = cos(a), e = sin(a); g.p.push(s.r * c, s.y, -s.r * e, s.q * c, s.z, -s.q * e); g.n.push(A[0] * c, A[1], -A[0] * e, B[0] * c, B[1], -B[0] * e); g.uv.push((a - a0) * R, v, (a - a0) * R, v + s.l); } for (let j = 0; j < n; j++) { const q = k + j * 2; g.t.push(q, q + 2, q + 3, q, q + 3, q + 1); } v += s.l; });
        return thing(g, mat);
    }
    const cyl = (r, h, mat, o) => lathe([[0, 0], [r, 0], [r, h], [0, h]], mat, o), ball = (r, mat, o = {}) => lathe(Array.from({ length: (o.m ?? 14) + 1 }, (_, i) => { const a = -PI / 2 + PI * i / (o.m ?? 14); return [max(0, r * cos(a)), r * sin(a)]; }), mat, o), ring = (R, r, mat, o = {}) => lathe(Array.from({ length: (o.m ?? 12) + 1 }, (_, i) => { const a = TAU * i / (o.m ?? 12); return [R + r * cos(a), r * sin(a)]; }), mat, o);
    // A tube along points; r: a number or r(0 … 1). closed: its end meets its beginning.
    function tube(path, r, mat, o = {}) {
        const n = o.n ?? 10, m = path.length, g = blank(), R = typeof r === 'function' ? r : () => r, C = o.closed, T = path.map((_, i) => unit(sub(path[C ? (i + 1) % m : min(m - 1, i + 1)], path[C ? (i - 1 + m) % m : max(0, i - 1)]))); let u = unit(cross(T[0], abs(T[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0])), s = 0; const cnt = C ? m + 1 : m;
        for (let q = 0; q < cnt; q++) { const i = q % m, t = T[i], w = cross(t, u); u = unit(cross(w, t)); const b = cross(t, u), k = R(C ? q / m : i / (m - 1)); if (q) s += hypot(...sub(path[i], path[(q - 1) % m])); for (let j = 0; j <= n; j++) { const a = j / n * TAU, c = cos(a), e = sin(a), N = [0, 1, 2].map((z) => u[z] * c + b[z] * e); g.p.push(...path[i].map((v, z) => v + N[z] * k)); g.n.push(...N); g.uv.push(a * k, s); } }
        for (let q = 0; q < cnt - 1; q++) for (let j = 0; j < n; j++) { const a = q * (n + 1) + j, c = a + n + 1; g.t.push(a, a + 1, c + 1, a, c + 1, c); }
        if (!C && o.caps !== false) for (const [i, sg] of [[0, -1], [m - 1, 1]]) { const k = g.p.length / 3, t = T[i].map((v) => v * sg), at = i * (n + 1); g.p.push(...path[i]); g.n.push(...t); g.uv.push(0, 0); for (let j = 0; j <= n; j++) { g.p.push(...[0, 1, 2].map((z) => g.p[(at + j) * 3 + z])); g.n.push(...t); g.uv.push(0, 0); } for (let j = 0; j < n; j++) g.t.push(k, k + 1 + j, k + 2 + j); }
        return thing(g, mat);
    }
    const rod = (a, b, r, mat, o) => tube([a, b], r, mat, { n: 8, ...o });
    // Triangles of a flat outline with holes (ears cut one by one).
    function ears(out, holes = []) {
        const area = (P) => P.reduce((s, p, i) => { const q = P[(i + 1) % P.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), idx = []; const all = []; const add = (P, ccw) => { const L = (area(P) > 0) === ccw ? P.slice() : P.slice().reverse(), k = all.length; all.push(...L); return L.map((_, i) => k + i); };
        let ring = add(out, true); const H = holes.map((h) => add(h, false)).sort((a, b) => max(...b.map((i) => all[i][0])) - max(...a.map((i) => all[i][0])));
        const crosses = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < -1e-14 && o(c, d, a) * o(c, d, b) < -1e-14; };
        for (const h of H) { let best = null; for (let i = 0; i < h.length; i++) for (let j = 0; j < ring.length; j++) { const a = all[h[i]], b = all[ring[j]], d = hypot(a[0] - b[0], a[1] - b[1]); if (best && d >= best.d) continue; let ok = true; for (const L of [ring, ...H]) for (let k = 0; ok && k < L.length; k++) if (crosses(a, b, all[L[k]], all[L[(k + 1) % L.length]])) ok = false; if (ok) best = { d, i, j }; } if (!best) continue; const r = [...h.slice(best.i), ...h.slice(0, best.i + 1)]; ring = [...ring.slice(0, best.j + 1), ...r, ...ring.slice(best.j)]; }
        const L = ring.slice(); let guard = 0; while (L.length > 3 && guard++ < 9000) { let cut = false; for (let i = 0; i < L.length; i++) { const a = all[L[(i - 1 + L.length) % L.length]], b = all[L[i]], c = all[L[(i + 1) % L.length]], cr = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); if (cr <= 1e-14) { if (cr > -1e-14) { L.splice(i, 1); cut = true; break; } continue; } let ok = true; for (const j of L) { const p = all[j]; if (p === a || p === b || p === c || (p[0] === a[0] && p[1] === a[1]) || (p[0] === b[0] && p[1] === b[1]) || (p[0] === c[0] && p[1] === c[1])) continue; const s = (u, v) => (v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0]); if (s(a, b) >= 0 && s(b, c) >= 0 && s(c, a) >= 0) { ok = false; break; } } if (ok) { idx.push(L[(i - 1 + L.length) % L.length], L[i], L[(i + 1) % L.length]); L.splice(i, 1); cut = true; break; } } if (!cut) L.splice(0, 1); }
        if (L.length === 3) idx.push(...L); return { all, idx };
    }
    // A plate cut to an outline [[x, y], …] (metres), d thick about z = 0, with holes; b: its bevel. d = 0: a sheet.
    function plate(out, d, mat, o = {}) {
        const g = blank(), { all, idx } = ears(out, o.holes ?? []), h = d / 2, b = o.b ?? 0; for (const s of d ? [1, -1] : [1]) { const k = g.p.length / 3; for (const [x, y] of all) { g.p.push(x, y, s * h); g.n.push(0, 0, s); g.uv.push(x, y); } for (let i = 0; i < idx.length; i += 3) s > 0 ? g.t.push(k + idx[i], k + idx[i + 1], k + idx[i + 2]) : g.t.push(k + idx[i], k + idx[i + 2], k + idx[i + 1]); }
        if (d) for (const [P0, sg] of [[out, 1], ...(o.holes ?? []).map((q) => [q, -1])]) { const ar = P0.reduce((s, p, i) => { const q = P0[(i + 1) % P0.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0), P = (ar > 0) === (sg > 0) ? P0 : P0.slice().reverse(), m = P.length, E = P.map((p, i) => { const q = P[(i + 1) % m], l = hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[1] - p[1]) / l, -(q[0] - p[0]) / l, l]; }); let u = 0; P.forEach((p, i) => { const q = P[(i + 1) % m], e = E[i], nb = (f) => (f[0] * e[0] + f[1] * e[1] > (o.crease ?? 0.8) ? unit([f[0] + e[0], f[1] + e[1], 0]) : [e[0], e[1], 0]), A = nb(E[(i - 1 + m) % m]), B = nb(E[(i + 1) % m]); face(g, [[p[0], p[1], h], [p[0], p[1], -h], [q[0], q[1], -h], [q[0], q[1], h]], [A, A, B, B], [[u, 0], [u, d], [u + e[2], d], [u + e[2], 0]]); u += e[2]; }); } void b;
        return thing(g, mat);
    }
    // A solid from a distance function (Body's net): anything soft, cast or carved. box [x0, y0, z0, x1, y1, z1], h: cell.
    function sdf(dist, bx, h, mat, o = {}) { const m = Body.solid(dist, bx, h, o.smooth ?? 2), g = { p: m.p, n: m.n, uv: [], t: m.t }; for (let i = 0; i < m.p.length; i += 3) { const [x, y, z] = [m.p[i], m.p[i + 1], m.p[i + 2]], [a, b, c] = [abs(m.n[i]), abs(m.n[i + 1]), abs(m.n[i + 2])]; g.uv.push(...(b > a && b > c ? [x, z] : a > c ? [z, y] : [x, y])); } return thing(g, mat); }
    const sminus = (a, b, k) => { const h = clamp(0.5 + 0.5 * (b - a) / k); return lerp(b, a, h) - k * h * (1 - h); };
    // A body of the rig as something that throws a shadow or shows in a mirror: posed, in metres.
    const body = (P, place, who, mat = 'coat') => { const { p, n, t } = Rig.posed(P, who), { M, k, P: at } = seat(place); return [{ g: { p, n, uv: new Float32Array(p.length / 3 * 2), t }, mat, M: [...M.map((v) => v * k), ...[0, 1, 2].map((r) => at[r] - 205 * k * M[r * 3])] }]; };

    // ---- textures ----------------------------------------------------------------------------------------
    // A picture that lies on a surface and repeats: w × h metres, ppm px a metre. paint(g, w, h) paints its colour with the metre as unit,
    // x along u and y DOWN from v = h; relief(g, w, h): the same in greys, light = out, deep = metres between black and white.
    const kept = new Map();
    function texture(key, o) {
        if (kept.has(key)) return kept.get(key); const pw = 2 ** round(log2(o.w * (o.ppm ?? 256))), ph = 2 ** round(log2(o.h * (o.ppm ?? 256))), draw = (fn) => { const c = document.createElement('canvas'); c.width = pw; c.height = ph; const g = c.getContext('2d', { willReadFrequently: true }); g.setTransform(pw / o.w, 0, 0, ph / o.h, 0, 0); const r = fn(g, o.w, o.h, pw, ph); return (r instanceof HTMLCanvasElement ? r : c).getContext('2d', { willReadFrequently: true }).getImageData(0, 0, pw, ph).data; };
        const C = draw(o.paint), H = o.relief ? draw(o.relief) : null, deep = (o.deep ?? 0.01) / 255, mips = []; let A = new Float32Array(pw * ph * 6); for (let i = 0; i < pw * ph; i++) { A[i * 6] = C[i * 4]; A[i * 6 + 1] = C[i * 4 + 1]; A[i * 6 + 2] = C[i * 4 + 2]; A[i * 6 + 3] = C[i * 4 + 3] / 255; }
        if (H) { const wx = pw / o.w / 2, wy = ph / o.h / 2; for (let y = 0; y < ph; y++) for (let x = 0; x < pw; x++) { const q = (a, b) => H[(((y + b + ph) % ph) * pw + (x + a + pw) % pw) * 4] * deep, i = (y * pw + x) * 6; A[i + 4] = (q(1, 0) - q(-1, 0)) * wx; A[i + 5] = (q(0, -1) - q(0, 1)) * wy; } }   // slopes along u and v
        let w = pw, h = ph; for (;;) { mips.push({ A, w, h }); if (w === 1 && h === 1) break; const W = max(1, w >> 1), Hh = max(1, h >> 1), B = new Float32Array(W * Hh * 6); for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) for (let k = 0; k < 6; k++) { const x1 = min(w - 1, x * 2 + 1), y1 = min(h - 1, y * 2 + 1); B[(y * W + x) * 6 + k] = (A[(y * 2 * w + x * 2) * 6 + k] + A[(y * 2 * w + x1) * 6 + k] + A[(y1 * w + x * 2) * 6 + k] + A[(y1 * w + x1) * 6 + k]) / 4; } A = B; w = W; h = Hh; }
        const T = { w: o.w, h: o.h, mips, px: sqrt(pw * ph / (o.w * o.h)), relief: !!H, clamp: o.clamp }; kept.set(key, T); return T;
    }
    // one bilinear read, with weight, added to out[0 … 5]
    function read(T, l, u, v, k, out) {
        const { A, w, h } = T.mips[l]; let x = u / T.w, y = 1 - v / T.h; if (T.clamp) { x = x < 0 ? 0 : x > 0.99999 ? 0.99999 : x; y = y < 0 ? 0 : y > 0.99999 ? 0.99999 : y; } x = (x - floor(x)) * w - 0.5; y = (y - floor(y)) * h - 0.5; const i = floor(x), j = floor(y), a = x - i, b = y - j, i0 = i < 0 ? w - 1 : i, i1 = i + 1 >= w ? 0 : i + 1, j0 = (j < 0 ? h - 1 : j) * w, j1 = (j + 1 >= h ? 0 : j + 1) * w, p = (j0 + i0) * 6, q = (j0 + i1) * 6, r = (j1 + i0) * 6, s = (j1 + i1) * 6, wa = (1 - a) * (1 - b) * k, wb = a * (1 - b) * k, wc = (1 - a) * b * k, wd = a * b * k;
        for (let z = 0; z < 6; z++) out[z] += A[p + z] * wa + A[q + z] * wb + A[r + z] * wc + A[s + z] * wd;
    }
    // Brushwork: a field of strokes that repeats. For every texel: the value and the hue of its stroke (0 … 1), and the way to the stroke's
    // middle (X, Y, texels), so that a stroke is ONE touch of ONE colour: what the brush had on it where it was put down.
    let BR = null; const BN = 1024, BL = 104;   // BL: a usual stroke's length, texels
    function brush() {
        if (BR) return BR; const n2 = BN * BN, V = new Float32Array(n2).fill(0.5), H = new Float32Array(n2).fill(0.5), X = new Float32Array(n2), Y = new Float32Array(n2), Q = new Float32Array(n2), R = Motion.rng('world-brush');
        for (let n = 0; n < 3000; n++) { const big = 1 - n / 3000, L = (22 + 46 * R()) * (0.6 + 0.7 * big), W = (7 + 11 * R()) * (0.6 + 0.6 * big), a = (R() - 0.5) * 0.5, bow = (R() - 0.5) * 0.004, x0 = R() * BN, y0 = R() * BN, v = R(), hue = R(), pick = R(), c = cos(a), s = sin(a), seed = floor(R() * 999);
            for (let j = -ceil(W); j <= W; j++) { const br = Deco.hash(j, seed, 3) - 0.5, end = L * (0.8 + 0.4 * Deco.hash(j, seed, 7)), f = abs(j) / W; for (let i = -ceil(L); i <= end; i++) { if (f > 1 || hypot(max(0, abs(i) - L + W) / W, f) > 1.02) continue; if (i > L * 0.5 && Deco.hash(j, seed + (i >> 4), 11) < (i / L - 0.5) * 1.3) continue; const jj = j + bow * i * i, u = i * c - jj * s, w = i * s + jj * c, q = (floor(y0 + w + BN * 2) % BN) * BN + floor(x0 + u + BN * 2) % BN; V[q] = clamp(v + br * 0.3); H[q] = hue; X[q] = -u; Y[q] = w; Q[q] = pick; } } }
        return (BR = { V, H, X, Y, Q });
    }

    // ---- lamps -------------------------------------------------------------------------------------------
    // { at: [x, y, z], color, power, reach (metres at which it has fallen to a half), to, cone (half angle, radians), soft (metres of its edge), wrap,
    //   cast: things that throw shadows, still: things that do and never move (their map is kept under `key`) }   or { dir: [x, y, z] towards the light, … , span: metres of the map, about: its middle }
    function lampMap(l, casters, size) {
        const T = l.at && (l.to ?? [l.at[0], l.at[1] - 1, l.at[2]]); let cam; if (l.dir) { const d = unit(l.dir), c = l.about ?? [0, 0, 0], E = c.map((v, i) => v + d[i] * 60), q = look(E, c, {}), k = size / (l.span ?? 12); cam = { R: q.R, E, f: 1, at: (x, y, z) => { const a = x - E[0], b = y - E[1], e = z - E[2]; return [size / 2 + k * (q.R[0] * a + q.R[1] * b + q.R[2] * e), size / 2 - k * (q.R[3] * a + q.R[4] * b + q.R[5] * e), -(q.R[6] * a + q.R[7] * b + q.R[8] * e)]; }, flatK: k }; } else { const f = size / 2 / Math.tan(min(l.cone ?? 1.2, 1.45) * 1.04); cam = look(l.at, T, { f, cx: size / 2, cy: size / 2 }); }
        const D = new Float32Array(size * size).fill(1e9); for (const q of flat(casters)) { if (q.noshadow) continue; const { p, t, n } = q, S = new Float64Array(n * 3); for (let i = 0; i < n; i++) { const a = cam.at(p[i * 3], p[i * 3 + 1], p[i * 3 + 2]); S[i * 3] = a[0]; S[i * 3 + 1] = a[1]; S[i * 3 + 2] = a[2]; }
            for (let k = 0; k < t.length; k += 3) { const a = t[k] * 3, b = t[k + 1] * 3, c = t[k + 2] * 3; if (S[a + 2] < 0.03 || S[b + 2] < 0.03 || S[c + 2] < 0.03) continue; const ax = S[a], ay = S[a + 1], bx = S[b], by = S[b + 1], cx = S[c], cy = S[c + 1], d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay); if (abs(d) < 1e-9) continue; const x0 = max(0, floor(min(ax, bx, cx) - 0.5)), x1 = min(size - 1, ceil(max(ax, bx, cx))), y0 = max(0, floor(min(ay, by, cy) - 0.5)), y1 = min(size - 1, ceil(max(ay, by, cy))); for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5 - ax, py = y + 0.5 - ay, v = (px * (cy - ay) - (cx - ax) * py) / d, u = ((bx - ax) * py - px * (by - ay)) / d; if (v < -0.02 || u < -0.02 || v + u > 1.02) continue; const z = cam.flatK ? S[a + 2] + (S[b + 2] - S[a + 2]) * v + (S[c + 2] - S[a + 2]) * u : 1 / (1 / S[a + 2] + (1 / S[b + 2] - 1 / S[a + 2]) * v + (1 / S[c + 2] - 1 / S[a + 2]) * u), i = y * size + x; if (z < D[i]) D[i] = z; } } }
        return { cam, D, size, V: cam.R, k: cam.flatK ?? 0 };
    }
    const TAPS = [[0, 0], [0.9, 0.2], [-0.5, 0.8], [-0.7, -0.6], [0.4, -0.9], [0.35, 0.5], [-0.95, 0.15], [0.1, -0.45]];
    function prepare(lamps) {
        return lamps.map((l) => { const q = { ...l, C: rgb(l.color ?? '#ffffff').map((v) => v / 255), P: l.power ?? 1, maps: [] }; if (l.dir) q.d = unit(l.dir); if (l.at && (l.to || l.cone)) { q.ax = unit(sub(l.to ?? [l.at[0], l.at[1] - 1, l.at[2]], l.at)); q.c1 = cos(l.cone ?? 1.2); q.c0 = cos((l.cone ?? 1.2) * (1 - (l.edge ?? 0.18))); }
            const size = l.map ?? 1024; if (l.still) { const k = 'map' + (l.key ?? 'x') + JSON.stringify([l.at, l.to, l.dir, l.cone, l.span, l.about, size]); if (!kept.has(k)) kept.set(k, lampMap(l, l.still, size)); q.maps.push(kept.get(k)); } if (l.cast?.length) q.maps.push(lampMap(l, l.cast, size)); return q; });
    }
    // how much of a lamp reaches a point: 0 … 1 (no angle of the surface yet), through its shadows
    function reach(l, x, y, z, nx, ny, nz, h) {
        let s = 1; const cs = cos(h * TAU), sn = sin(h * TAU); for (let k = 0; k < l.maps.length; k++) {
            const m = l.maps[k], { cam, D, size, V } = m, E = cam.E, a = x + nx * 0.012 - E[0], b = y + ny * 0.012 - E[1], e = z + nz * 0.012 - E[2], dz = -(V[6] * a + V[7] * b + V[8] * e); if (dz < 0.03) continue; const q = m.k ? m.k : cam.f / dz, px = size / 2 + q * (V[0] * a + V[1] * b + V[2] * e), py = size / 2 - q * (V[3] * a + V[4] * b + V[5] * e), r = max(0.6, (l.soft ?? 0.02) * q * (m.k ? 1 : 0.7)), lim = dz - 0.006 - dz * 0.0025 - r / q * 0.6; let c = 0, n = 0;
            for (; n < 8; n++) { if (n === 4 && (c === 0 || c === 4)) break; const t = TAPS[n], X = floor(px + (t[0] * cs - t[1] * sn) * r), Y = floor(py + (t[0] * sn + t[1] * cs) * r); if (X < 0 || Y < 0 || X >= size || Y >= size || D[Y * size + X] > lim) c++; }
            s *= c / n; if (s <= 0) return 0;
        } return s;
    }

    // ---- the picture -------------------------------------------------------------------------------------
    // things to world triangles, each piece with its number
    function flat(things) {
        const out = []; for (const q of things) { if (!q) continue; const { g, M } = q, n = g.p.length / 3; if (!M) { out.push({ ...q, p: g.p, nn: g.n, uv: g.uv, t: g.t, n }); continue; } const p = new Float32Array(n * 3), N = new Float32Array(n * 3), d = M[0] * (M[4] * M[8] - M[5] * M[7]) - M[1] * (M[3] * M[8] - M[5] * M[6]) + M[2] * (M[3] * M[7] - M[4] * M[6]), sg = d < 0 ? -1 : 1, C = [M[4] * M[8] - M[5] * M[7], M[5] * M[6] - M[3] * M[8], M[3] * M[7] - M[4] * M[6], M[2] * M[7] - M[1] * M[8], M[0] * M[8] - M[2] * M[6], M[1] * M[6] - M[0] * M[7], M[1] * M[5] - M[2] * M[4], M[2] * M[3] - M[0] * M[5], M[0] * M[4] - M[1] * M[3]];
            for (let i = 0; i < n; i++) { const x = g.p[i * 3], y = g.p[i * 3 + 1], z = g.p[i * 3 + 2], a = g.n[i * 3], b = g.n[i * 3 + 1], c = g.n[i * 3 + 2]; for (let r = 0; r < 3; r++) p[i * 3 + r] = M[r * 3] * x + M[r * 3 + 1] * y + M[r * 3 + 2] * z + M[9 + r]; const X = (C[0] * a + C[1] * b + C[2] * c) * sg, Y = (C[3] * a + C[4] * b + C[5] * c) * sg, Z = (C[6] * a + C[7] * b + C[8] * c) * sg, l = 1 / (hypot(X, Y, Z) || 1); N[i * 3] = X * l; N[i * 3 + 1] = Y * l; N[i * 3 + 2] = Z * l; } out.push({ ...q, p, nn: N, uv: g.uv, t: g.t, n }); }
        return out;
    }
    // How each paint turns light into colour. night: what a surface is with no light on it, up to a half; steps: planes of tone; stroke: how much the brush shows;
    // stipple: airbrush grain; lift: towards white at full light.
    const STYLES = {
        gouache: { night: ['#0a1023', '#111c37', '#1f3150', '#38505f'], steps: 9, hard: 0.7, stroke: 0.2, pull: 0.72, hue: 0.12, stipple: 0, lift: [255, 246, 216], brushSize: 46, sink: 0.6 },
        deco: { night: ['#060917', '#0c1330', '#141f45', '#33406a'], steps: 0, stroke: 0, hue: 0, stipple: 0.11, lift: [255, 248, 226], curve: 0.55 },
        painted: { night: ['#150d28', '#22173e', '#372a5a', '#5a4470'], steps: 14, hard: 0.3, stroke: 0.12, pull: 0.55, hue: 0.08, stipple: 0.015, lift: [255, 240, 208], brushSize: 40, sink: 0.35 },
        cel: { night: ['#1c1230', '#2c1f4a', '#4a3a72', '#6b5890'], steps: 0, stroke: 0, hue: 0, stipple: 0, flat: 1, lift: [255, 246, 220], ink: '#241433', line: 1.5 },
    };
    // What polished metal sees round it, by where it looks: the deco plate (gold below the line, blue above it).
    const plateEnv = (x, y, z, out) => { Deco.PLATE(0.5 + 0.5 * clamp(y * 1.15 + 0.06 * sin(x * 3 + z)), out); };
    const goldEnv = (x, y, z, out) => { const t = 0.5 + 0.5 * clamp(y * 1.1 + 0.08 * sin(x * 4 + z * 2)), s = GOLD(t); out[0] = s[0]; out[1] = s[1]; out[2] = s[2]; };
    const GR = [[0, '#2a1208'], [0.2, '#7a4314'], [0.36, '#d9962e'], [0.47, '#ffe59a'], [0.52, '#4a230c'], [0.62, '#b87420'], [0.8, '#f4c757'], [1, '#fff6cf']].map(([t, c]) => [t, rgb(c)]), GOLD = (t) => { let i = 0; while (i < GR.length - 2 && t > GR[i + 1][0]) i++; const [a, A] = GR[i], [b, B] = GR[i + 1], k = clamp((t - a) / (b - a)); return A.map((v, z) => lerp(v, B[z], k)); };

    // taps: looks at the paint per pixel (2 where there are strokes)
    // o: { style ('gouache' … or an object over one: { ...World.STYLES.deco, … }), mats, lamps, sky: [colour from above, from below, how much], res, fine (samples a side, 2), clip,
    //      air: { color, from, to, most }, ink (cel: line width; a mat can say ink: 0), env(x, y, z, out), gain, pad }
    // mats: name → { color, tex (World.texture), gloss 0 … 1, metal: 'chrome' | 'gold' | an env function, mirror 0 … 1, glow (added, 0 … ∞ of its colour), bump, dark, alpha, brush: 0 … 1 }
    // → { c, box, res, D (depth, metres), A, put(g, alpha) } or null if nothing is in sight
    function shoot(things, cam, o = {}) {
        const st = typeof o.style === 'object' ? { ...STYLES[o.style.on ?? 'deco'], ...o.style } : STYLES[o.style ?? 'deco'], res = o.res ?? 1, F = o.fine ?? 2, TP = o.taps ?? (st.stroke ? 2 : 1), near = o.near ?? 0.04, Q = flat(things), W = cam.R, E = cam.E, f = cam.f;
        const clip = o.clip ?? [-(o.pad ?? 0), -(o.pad ?? 0), 1600 + (o.pad ?? 0), 900 + (o.pad ?? 0)]; let [bx0, by0, bx1, by1] = [1e9, 1e9, -1e9, -1e9];
        for (const q of Q) { q.v = new Float64Array(q.n * 3); let behind = 0, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i < q.n; i++) { const a = q.p[i * 3] - E[0], b = q.p[i * 3 + 1] - E[1], c = q.p[i * 3 + 2] - E[2], w = -(W[6] * a + W[7] * b + W[8] * c), X = cam.X * w + f * (W[0] * a + W[1] * b + W[2] * c), Y = cam.Y * w - f * (W[3] * a + W[4] * b + W[5] * c); q.v[i * 3] = X; q.v[i * 3 + 1] = Y; q.v[i * 3 + 2] = w; if (w < near) behind++; else { const sx = X / w, sy = Y / w; if (sx < x0) x0 = sx; if (sx > x1) x1 = sx; if (sy < y0) y0 = sy; if (sy > y1) y1 = sy; } } if (behind === q.n) { q.off = 1; continue; } if (behind) [x0, y0, x1, y1] = clip; bx0 = min(bx0, x0); by0 = min(by0, y0); bx1 = max(bx1, x1); by1 = max(by1, y1); }
        const m0 = 4 / res; bx0 = max(clip[0], bx0 - m0); by0 = max(clip[1], by0 - m0); bx1 = min(clip[2], bx1 + m0); by1 = min(clip[3], by1 + m0); if (!(bx1 > bx0 && by1 > by0)) return null; bx0 = floor(bx0 * res) / res; by0 = floor(by0 * res) / res;
        const w = ceil((bx1 - bx0) * res), h = ceil((by1 - by0) * res), s = res * F, wf = w * F, hf = h * F, IW = new Float32Array(wf * hf), TI = new Int32Array(wf * hf).fill(-1); let nt = 0; for (const q of Q) if (!q.off) { q.t0 = nt; nt += q.t.length / 3; } const EE = new Float64Array(nt * 9), QI = new Uint16Array(nt), OK = new Uint8Array(nt);
        // edge functions straight from the homogeneous corners: nothing has to be cut at the lens
        Q.forEach((q, qi) => { if (q.off) return; const { v, t } = q; for (let k = 0; k < t.length; k += 3) {
            const id = q.t0 + k / 3, a = t[k] * 3, b = t[k + 1] * 3, c = t[k + 2] * 3, wa = v[a + 2], wb = v[b + 2], wc = v[c + 2]; QI[id] = qi; if (wa < near && wb < near && wc < near) continue; const xa = v[a], ya = v[a + 1], xb = v[b], yb = v[b + 1], xc = v[c], yc = v[c + 1], A0 = yb * wc - wb * yc, B0 = wb * xc - xb * wc, C0 = xb * yc - yb * xc, det = xa * A0 + ya * B0 + wa * C0; if (abs(det) < 1e-12) continue;
            const e = id * 9, d = 1 / det; EE[e] = A0 * d; EE[e + 1] = B0 * d; EE[e + 2] = C0 * d; EE[e + 3] = (yc * wa - wc * ya) * d; EE[e + 4] = (wc * xa - xc * wa) * d; EE[e + 5] = (xc * ya - yc * xa) * d; EE[e + 6] = (ya * wb - wa * yb) * d; EE[e + 7] = (wa * xb - xa * wb) * d; EE[e + 8] = (xa * yb - ya * xb) * d; OK[id] = 1;
            let x0 = 0, y0 = 0, x1 = wf - 1, y1 = hf - 1; if (wa >= near && wb >= near && wc >= near) { const ax = xa / wa, bx = xb / wb, cx = xc / wc, ay = ya / wa, by = yb / wb, cy = yc / wc; x0 = max(0, ceil((min(ax, bx, cx) - bx0) * s - 0.5)); x1 = min(wf - 1, floor((max(ax, bx, cx) - bx0) * s - 0.5)); y0 = max(0, ceil((min(ay, by, cy) - by0) * s - 0.5)); y1 = min(hf - 1, floor((max(ay, by, cy) - by0) * s - 0.5)); if (x0 > x1 || y0 > y1) continue; }
            const i1 = 1 / s, e0 = EE[e] * i1, e1 = EE[e + 3] * i1, e2 = EE[e + 6] * i1, lim = 1 / near, bias = q.lift ? 1 + q.lift : 1; for (let y = y0; y <= y1; y++) { const sy = by0 + (y + 0.5) * i1, sx = bx0 + (x0 + 0.5) * i1; let p = EE[e] * sx + EE[e + 1] * sy + EE[e + 2], r = EE[e + 3] * sx + EE[e + 4] * sy + EE[e + 5], u = EE[e + 6] * sx + EE[e + 7] * sy + EE[e + 8]; for (let x = x0, i = y * wf + x0; x <= x1; x++, i++, p += e0, r += e1, u += e2) { if (p < 0 || r < 0 || u < 0) continue; const iw = (p + r + u) * bias; if (iw > IW[i] && iw < lim) { IW[i] = iw; TI[i] = id; } } }
        } });
        // where something stands close in front, less light: from the depths, at a quarter of the size
        const aw = ceil(w / 4) + 1, ah = ceil(h / 4) + 1, AO = new Float32Array(aw * ah); if (o.ao !== 0) { const Dq = new Float32Array(aw * ah), Wq = new Float32Array(aw * ah); for (let y = 0; y < ah; y++) for (let x = 0; x < aw; x++) { const i = min(hf - 1, y * 4 * F) * wf + min(wf - 1, x * 4 * F); if (TI[i] >= 0) { Dq[y * aw + x] = IW[i]; Wq[y * aw + x] = 1; } } for (const [rad, k] of [[3, 0.5], [10, 0.55]]) { const r = max(1, rad * res * 0.8), a = Rig.blur(Dq, aw, ah, r), b = Rig.blur(Wq, aw, ah, r); for (let i = 0; i < AO.length; i++) if (Wq[i]) { const d = a[i] / max(0.02, b[i]) / Dq[i]; AO[i] += k * smooth(1.02, 1.5, d); } } }
        const lamps = prepare(o.lamps ?? []), NR = st.night.map(rgb), sky = o.sky ? [rgb(o.sky[0]).map((v) => v / 255), rgb(o.sky[1]).map((v) => v / 255), o.sky[2] ?? 0.2] : [[0.6, 0.75, 1], [0.4, 0.4, 0.5], 0.18], BRS = st.stroke ? brush() : null, air = o.air && { C: rgb(o.air.color), a: o.air.from ?? 0, b: o.air.to ?? 30, m: o.air.most ?? 0.8 }, gain = o.gain ?? 1;
        const M = {}; for (const q of Q) if (!M[q.mat]) { const m = o.mats?.[q.mat] ?? {}; M[q.mat] = { ...m, q: rgb(m.color ?? '#b8b0a4'), env: m.metal === 'gold' ? goldEnv : typeof m.metal === 'function' ? m.metal : m.metal ? o.env ?? plateEnv : null, k: m.metal ? m.mirror ?? 0.9 : m.mirror ?? 0 }; }
        const col = new Float32Array(4), tx = new Float64Array(6), rf = [0, 0, 0], DD = new Float32Array(w * h).fill(1e9), CV = new Float32Array(w * h), PI2 = o.ids ? new Uint16Array(w * h) : null;
        // the colour of a triangle where the ray of (px, py) meets it
        const ink = [];
        function shade(id, px, py, ix, iy) {
            const q = Q[QI[id]], m = M[q.mat], e = id * 9, k = (id - q.t0) * 3, a = q.t[k], b = q.t[k + 1], c = q.t[k + 2]; let e0 = EE[e] * px + EE[e + 1] * py + EE[e + 2], e1 = EE[e + 3] * px + EE[e + 4] * py + EE[e + 5], e2 = EE[e + 6] * px + EE[e + 7] * py + EE[e + 8]; const iw = e0 + e1 + e2, z = 1 / iw, sum = z; e0 *= sum; e1 *= sum; e2 *= sum;
            const P = q.p, N = q.nn, x = P[a * 3] * e0 + P[b * 3] * e1 + P[c * 3] * e2, y = P[a * 3 + 1] * e0 + P[b * 3 + 1] * e1 + P[c * 3 + 1] * e2, zz = P[a * 3 + 2] * e0 + P[b * 3 + 2] * e1 + P[c * 3 + 2] * e2; let nx = N[a * 3] * e0 + N[b * 3] * e1 + N[c * 3] * e2, ny = N[a * 3 + 1] * e0 + N[b * 3 + 1] * e1 + N[c * 3 + 1] * e2, nz = N[a * 3 + 2] * e0 + N[b * 3 + 2] * e1 + N[c * 3 + 2] * e2, l = 1 / (sqrt(nx * nx + ny * ny + nz * nz) || 1); nx *= l; ny *= l; nz *= l;
            const vx = E[0] - x, vy = E[1] - y, vz = E[2] - zz, vl = 1 / sqrt(vx * vx + vy * vy + vz * vz); if (nx * vx + ny * vy + nz * vz < 0) { nx = -nx; ny = -ny; nz = -nz; }
            const U = q.uv, ua = U[a * 2], va = U[a * 2 + 1], ub = U[b * 2], vb = U[b * 2 + 1], uc = U[c * 2], vc = U[c * 2 + 1], T = m.tex, hand = BRS && m.brush !== 0; let u = ua * e0 + ub * e1 + uc * e2, v = va * e0 + vb * e1 + vc * e2, r = m.q[0], g = m.q[1], bl = m.q[2], al = 1, vv = 0, hu = 0, X0 = x, Y0 = y, Z0 = zz, mean = null;
            if (T || hand) {
                // how far the picture moves from one pixel to the next: its size here, and how slanted it lies
                const d = 1 / res; let p = EE[e] * d, s2 = EE[e + 3] * d, t2 = EE[e + 6] * d, S = 1 / (iw + p + s2 + t2); const f0 = e0 * iw, f1 = e1 * iw, f2 = e2 * iw, ux = (ua * (f0 + p) + ub * (f1 + s2) + uc * (f2 + t2)) * S - u, wx = (va * (f0 + p) + vb * (f1 + s2) + vc * (f2 + t2)) * S - v; p = EE[e + 1] * d; s2 = EE[e + 4] * d; t2 = EE[e + 7] * d; S = 1 / (iw + p + s2 + t2); const uy = (ua * (f0 + p) + ub * (f1 + s2) + uc * (f2 + t2)) * S - u, wy = (va * (f0 + p) + vb * (f1 + s2) + vc * (f2 + t2)) * S - v, lx = sqrt(ux * ux + wx * wx), ly = sqrt(uy * uy + wy * wy), major = max(lx, ly), minor = max(min(lx, ly), major / 7, 1e-7);
                let tX = 0, tY = 0, tZ = 0, bX = 0, bY = 0, bZ = 0; if (hand || (T && T.relief)) { const p0 = a * 3, p1 = b * 3, p2 = c * 3, d1x = P[p1] - P[p0], d1y = P[p1 + 1] - P[p0 + 1], d1z = P[p1 + 2] - P[p0 + 2], d2x = P[p2] - P[p0], d2y = P[p2 + 1] - P[p0 + 1], d2z = P[p2 + 2] - P[p0 + 2], u1 = ub - ua, v1 = vb - va, u2 = uc - ua, v2 = vc - va, D = 1 / (u1 * v2 - u2 * v1 || 1e-9); tX = (d1x * v2 - d2x * v1) * D; tY = (d1y * v2 - d2y * v1) * D; tZ = (d1z * v2 - d2z * v1) * D; bX = (d2x * u1 - d1x * u2) * D; bY = (d2y * u1 - d1y * u2) * D; bZ = (d2z * u1 - d1z * u2) * D; }
                let pull = 0; if (hand) { // the touch this pixel belongs to
                    const sz = (m.size ?? 1) * st.brushSize * res, o2 = clamp(log2(BL / (major * sz)), -6, 16), k0 = floor(o2), kf = o2 - k0, tn = m.turn, su = tn ? v : u, sv = tn ? -u : v; let sc = 2 ** k0, i = (floor(sv * -sc + k0 * 311) & 1023) * BN + (floor(su * sc + k0 * 173) & 1023); if (BRS.Q[i] < kf) { sc *= 2; i = (floor(sv * -sc + (k0 + 1) * 311) & 1023) * BN + (floor(su * sc + (k0 + 1) * 173) & 1023); }
                    vv = BRS.V[i] - 0.5; hu = (BRS.H[i] - 0.5) * st.hue * (m.brush ?? 1); pull = st.pull * (m.pull ?? 1); const du0 = BRS.X[i] / sc * pull, dv0 = BRS.Y[i] / sc * pull, du = tn ? -dv0 : du0, dv = tn ? du0 : dv0; u += du; v += dv; X0 += tX * du + bX * dv; Y0 += tY * du + bY * dv; Z0 += tZ * du + bZ * dv; }
                if (T) { tx.fill(0); const n = hand && pull > 0.5 ? 1 : min(7, max(1, ceil(major / minor - 0.3))), lod = clamp(log2(max(1, (n === 1 ? major * 0.7 : minor) * T.px * (hand ? 1 + 2 * pull : 1))), 0, T.mips.length - 1.001), l0 = floor(lod), lf = lod - l0, Mu = lx > ly ? ux : uy, Mv = lx > ly ? wx : wy; for (let i = 0; i < n; i++) { const t = n > 1 ? (i + 0.5) / n - 0.5 : 0, U0 = u + Mu * t, V0 = v + Mv * t; if (n > 3) read(T, lf > 0.5 ? l0 + 1 : l0, U0, V0, 1 / n, tx); else { if (lf < 0.97) read(T, l0, U0, V0, lf > 0.03 ? (1 - lf) / n : 1 / n, tx); if (lf > 0.03) read(T, l0 + 1, U0, V0, lf < 0.97 ? lf / n : 1 / n, tx); } }
                    r = tx[0]; g = tx[1]; bl = tx[2]; al = tx[3]; mean = T.mips[T.mips.length - 1].A; if (m.color) { r *= m.q[0] / 255; g *= m.q[1] / 255; bl *= m.q[2] / 255; }
                    if (T.relief && m.bump !== 0) { const B = m.bump ?? 1; nx -= B * (tx[4] * tX + tx[5] * bX); ny -= B * (tx[4] * tY + tx[5] * bY); nz -= B * (tx[4] * tZ + tx[5] * bZ); l = 1 / sqrt(nx * nx + ny * ny + nz * nz); nx *= l; ny *= l; nz *= l; }
                }
            }
            // light
            const ao = AO[min(ah - 1, iy >> 2) * aw + min(aw - 1, ix >> 2)], hm = 0.5 + 0.5 * ny, dk = 1 - (m.dark ?? 0), hs = Deco.hash(ix, iy, 5); let R = lerp(sky[1][0], sky[0][0], hm) * sky[2] * (1 - 0.75 * ao), G = lerp(sky[1][1], sky[0][1], hm) * sky[2] * (1 - 0.75 * ao), B = lerp(sky[1][2], sky[0][2], hm) * sky[2] * (1 - 0.75 * ao), sp = 0;
            for (let i = 0; i < lamps.length; i++) { const L = lamps[i]; let lx, ly, lz, at = L.P; if (L.d) { lx = L.d[0]; ly = L.d[1]; lz = L.d[2]; } else { lx = L.at[0] - X0; ly = L.at[1] - Y0; lz = L.at[2] - Z0; const d2 = lx * lx + ly * ly + lz * lz, d = sqrt(d2) || 1e-6; lx /= d; ly /= d; lz /= d; const rr = L.reach ?? 3; at *= 1 / (1 + d2 / (rr * rr)); if (L.ax) { const cs = -(lx * L.ax[0] + ly * L.ax[1] + lz * L.ax[2]); if (cs < L.c1) continue; at *= smooth(L.c1, L.c0, cs); } }
                const wr = L.wrap ?? 0.08; let nl = (nx * lx + ny * ly + nz * lz + wr) / (1 + wr); if (nl <= 0 || at < 0.004) continue; if (L.maps.length) at *= reach(L, X0, Y0, Z0, nx, ny, nz, hand ? 0.3 : hs); if (at < 0.004) continue; nl *= at * (1 - 0.35 * ao); R += nl * L.C[0]; G += nl * L.C[1]; B += nl * L.C[2];
                if (m.gloss) { let hx = lx + vx * vl, hy = ly + vy * vl, hz = lz + vz * vl; const hl = 1 / sqrt(hx * hx + hy * hy + hz * hz), c1 = max(0, (nx * hx + ny * hy + nz * hz) * hl); sp += at * c1 ** (m.shine ?? 40) * m.gloss; } }
            R *= gain * dk; G *= gain * dk; B *= gain * dk; let t = 0.3 * R + 0.55 * G + 0.15 * B; const it = t > 1e-4 ? 1 / t : 0; const tr = R * it, tg = G * it, tb = B * it;
            // the hand of this paint: every touch a little off, and what is in the dark sinks into one mass
            if (hand) t += vv * st.stroke * (m.brush ?? 1) * (0.3 + min(1, t)); if (st.sink && mean) { const k2 = st.sink * (1 - smooth(0.05, 0.5, t)); r = lerp(r, mean[0], k2); g = lerp(g, mean[1], k2); bl = lerp(bl, mean[2], k2); }
            if (st.curve) t = lerp(t, smooth(0, 1.05, t), st.curve); if (st.stipple) t += (hs - 0.5) * st.stipple * (0.25 + min(1, t)) * (1 - clamp(t - 0.9)); if (st.steps) { const x1 = max(0, t) * st.steps, i = floor(x1), fr = x1 - i, hd = st.hard ?? 0.5; t = (i + smooth(0.5 - (1 - hd) / 2, 0.5 + (1 - hd) / 2, fr)) / st.steps; } if (st.flat) t = t > (m.lit ?? st.lit ?? 0.42) ? max(0.82, min(1, t)) : t > (m.half ?? st.half ?? 0.14) ? 0.4 : 0.2;
            t = max(0, t); const nq = min(2.999, t * 6), ni = nq | 0, nf = nq - ni, w0 = smooth(0.03, 0.62, t), ga = min(1.12, 0.42 + 0.62 * t), up = clamp((t - 0.82) * 0.62, 0, 0.62), A0 = NR[ni], A1 = NR[ni + 1];
            const mixc = (z2, al2, ti) => { const n0 = A0[z2] + (A1[z2] - A0[z2]) * nf, own = al2 * lerp(1, ti, 0.75) * ga; let k2 = n0 * (0.55 + al2 / 330) * (1 - w0) + own * w0; return k2 + (st.lift[z2] * min(1.1, ti) - k2) * up; };
            let cr = mixc(0, r * (1 + hu), tr), cg = mixc(1, g, tg), cb = mixc(2, bl * (1 - hu), tb);
            if (m.env) { const d = 2 * (nx * vx + ny * vy + nz * vz) * vl, X = nx * d - vx * vl, Y = ny * d - vy * vl, Z = nz * d - vz * vl; m.env(X, Y, Z, rf, x, y, zz); const fr = m.metal ? m.k : m.k * (0.25 + 0.75 * (1 - clamp((nx * vx + ny * vy + nz * vz) * vl)) ** 3), li = m.metal ? lerp(0.3, 1.05, smooth(0, 0.7, t)) * (1 - 0.6 * ao) : 1; cr = lerp(cr, rf[0] * li, fr); cg = lerp(cg, rf[1] * li, fr); cb = lerp(cb, rf[2] * li, fr); }
            if (sp > 0) { const k2 = st.flat ? (sp > 0.45 ? 0.8 : 0) : min(0.95, sp); cr += (255 - cr) * k2; cg += (250 - cg) * k2; cb += (236 - cb) * k2; }
            if (m.glow) { const G0 = m.glow; cr = min(255, cr + r * G0); cg = min(255, cg + g * G0); cb = min(255, cb + bl * G0); }
            if (air) { const k2 = smooth(air.a, air.b, z) * air.m; cr = lerp(cr, air.C[0], k2); cg = lerp(cg, air.C[1], k2); cb = lerp(cb, air.C[2], k2); }
            col[0] = cr; col[1] = cg; col[2] = cb; col[3] = al * (m.alpha ?? 1); return z;
        }
        const c = document.createElement('canvas'); c.width = w; c.height = h; const G = c.getContext('2d', { willReadFrequently: true }), im = G.createImageData(w, h), DT = im.data, F2 = F * F, ids = new Int32Array(F2), cnt = new Uint8Array(F2);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            let n = 0, hit = 0; const i0 = y * F * wf + x * F; for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const id = TI[i0 + j * wf + i]; if (id < 0) continue; hit++; const q = QI[id], iw = IW[i0 + j * wf + i]; let k = 0; for (; k < n; k++) { if (ids[k] === id) break; const p = ids[k]; if (QI[p] === q) { const e = p * 9, X = bx0 + (x + 0.5) / res, Y = by0 + (y + 0.5) / res, w2 = (EE[e] + EE[e + 3] + EE[e + 6]) * X + (EE[e + 1] + EE[e + 4] + EE[e + 7]) * Y + EE[e + 2] + EE[e + 5] + EE[e + 8]; if (abs(w2 / iw - 1) < 0.012) break; } } if (k === n) { ids[n] = id; cnt[n++] = 1; } else cnt[k]++; }
            if (!hit) continue; let R = 0, Gg = 0, B = 0, A = 0, d = 1e9; const X = bx0 + (x + 0.5) / res, Y = by0 + (y + 0.5) / res; for (let k = 0; k < n; k++) { let z, a; if (TP > 1) { z = shade(ids[k], X - 0.26 / res, Y - 0.17 / res, x, y); a = col[3] * cnt[k] / 2; R += col[0] * a; Gg += col[1] * a; B += col[2] * a; A += a; z = shade(ids[k], X + 0.26 / res, Y + 0.17 / res, x, y); a = col[3] * cnt[k] / 2; } else { z = shade(ids[k], X, Y, x, y); a = col[3] * cnt[k]; } R += col[0] * a; Gg += col[1] * a; B += col[2] * a; A += a; const z2 = z > 0 ? z : 1e9; if (z2 < d && col[3] > 0.4) d = z2; } if (A <= 0) continue; const i = y * w + x, j = i * 4; DT[j] = R / A; DT[j + 1] = Gg / A; DT[j + 2] = B / A; DT[j + 3] = 255 * A / F2; DD[i] = d; CV[i] = A / F2; if (PI2) PI2[i] = QI[ids[0]] + 1;
        }
        G.putImageData(im, 0, 0);
        if (st.ink && o.ink !== 0) lines(G, st, o);
        // Ink where one thing ends in front of another, and where a form turns sharply; thicker low and to the right, thinner in the light.
        function lines(G) {
            const E0 = new Float32Array(wf * hf), nrm = (id) => { const q = Q[QI[id]], k = (id - q.t0) * 3, a = q.t[k] * 3, b = q.t[k + 1] * 3, c = q.t[k + 2] * 3, P = q.p, x = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], y = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]]; return unit(cross(x, y)); }, NN = new Map(), get = (id) => { let v = NN.get(id); if (!v) NN.set(id, (v = nrm(id))); return v; }, own = (id) => (id < 0 ? -1 : M[Q[QI[id]].mat].ink === 0 ? -2 : QI[id]);
            const test = (i, j) => { const a = TI[i], b = TI[j]; if (a === b) return 0; const p = own(a), q = own(b); if (p === -2 && q === -2) return 0; if (a < 0 || b < 0) return p === -2 || q === -2 ? 0 : 1; const d = IW[i] / IW[j]; if (d > 1.05 || d < 0.952) return (d > 1 ? p : q) === -2 ? 0 : 1; if (p !== q) return Q[p >= 0 ? p : 0]?.weld && Q[q >= 0 ? q : 0]?.weld === Q[p >= 0 ? p : 0]?.weld ? 0 : 0.7; return abs(dot(get(a), get(b))) < 0.72 ? 0.55 : 0; };
            for (let y = 0; y < hf - 1; y++) for (let x = 0; x < wf - 1; x++) { const i = y * wf + x, v = max(test(i, i + 1), test(i, i + wf)); if (v) E0[i] = v; }
            const lw = (o.ink ?? st.line) * s / 2, B = Rig.blur(E0, wf, hf, max(1, lw), 2), C = rgb(st.ink), cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g2 = cv.getContext('2d'), im2 = g2.createImageData(w, h), pk = 1 / (2 * max(1, round(lw)) + 1); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let v = 0; for (let j = 0; j < F; j++) for (let i = 0; i < F; i++) { const q = B[(y * F + j) * wf + x * F + i] / pk; v += smooth(0.16, 0.4, q * (0.82 + 0.36 * Deco.noise(x * 0.03 / res, y * 0.03 / res, 9))); } const k = (y * w + x) * 4; im2.data[k] = C[0]; im2.data[k + 1] = C[1]; im2.data[k + 2] = C[2]; im2.data[k + 3] = 255 * v / F2; } g2.putImageData(im2, 0, 0); G.drawImage(cv, 0, 0);
        }
        return layer(c, [bx0, by0, w / res, h / res], res, DD, CV, w, h, cam, { ids: PI2, lamps });
    }
    const layer = (c, box, res, D, A, w, h, cam, more) => ({ c, box, res, D, A, w, h, cam, ...more, put(g, a = 1) { g.save(); g.globalAlpha *= a; g.imageSmoothingQuality = 'high'; g.drawImage(c, box[0], box[1], box[2], box[3]); g.restore(); } });
    // The depth of a layer at a place on the stage (1e9: nothing there)
    const deep = (L, x, y) => { const i = floor((x - L.box[0]) * L.res), j = floor((y - L.box[1]) * L.res); return i < 0 || j < 0 || i >= L.w || j >= L.h ? 1e9 : L.D[j * L.w + i]; };

    // ---- a dog among solids ------------------------------------------------------------------------------
    // b: Rig.shoot's layers, taken with World.dog's lens. Every pixel of her: where it is in the set.
    function spot(b, i, out) { // → out [x, y, z, nx, ny, nz, stage x, stage y, metres away]
        const L = b.lens, cam = L.set, px = b.X + (b.bx + (i % b.w + 0.5) / b.s) * b.K, py = b.Y + (b.by + ((i / b.w | 0) + 0.5) / b.s) * b.K, d = b.DEP[i] * L.unit, a = (px - cam.X) / cam.f * d, c = -(py - cam.Y) / cam.f * d, R = cam.R, E = cam.E, X = b.NX[i], Y = -b.NY[i], Z = b.NZ[i];
        out[0] = E[0] + R[0] * a + R[3] * c - R[6] * d; out[1] = E[1] + R[1] * a + R[4] * c - R[7] * d; out[2] = E[2] + R[2] * a + R[5] * c - R[8] * d; out[3] = R[0] * X + R[3] * Y + R[6] * Z; out[4] = R[1] * X + R[4] * Y + R[7] * Z; out[5] = R[2] * X + R[5] * Y + R[8] * Z; out[6] = px; out[7] = py; out[8] = d; return out;
    }
    // The set's lamps on her: for each pixel how much light (1 = the lamp at full), and its colour. o: { lamps, sky }
    function light(b, o) {
        const lamps = prepare(o.lamps ?? []), n = b.w * b.h, V = new Float32Array(n), C = new Float32Array(n * 3), q = new Float64Array(9), sky = o.sky ? [rgb(o.sky[0]).map((v) => v / 255), rgb(o.sky[1]).map((v) => v / 255), o.sky[2] ?? 0.2] : [[0.6, 0.75, 1], [0.4, 0.4, 0.5], 0.18];
        for (let i = 0; i < n; i++) { if (!b.A[i]) continue; spot(b, i, q); const [x, y, z, nx, ny, nz] = q, hm = 0.5 + 0.5 * ny, ao = b.AO[i]; let R = lerp(sky[1][0], sky[0][0], hm) * sky[2], G = lerp(sky[1][1], sky[0][1], hm) * sky[2], B = lerp(sky[1][2], sky[0][2], hm) * sky[2]; for (const L of lamps) { let lx, ly, lz, at = L.P; if (L.d) [lx, ly, lz] = L.d; else { lx = L.at[0] - x; ly = L.at[1] - y; lz = L.at[2] - z; const d2 = lx * lx + ly * ly + lz * lz, d = sqrt(d2) || 1e-6; lx /= d; ly /= d; lz /= d; const rr = L.reach ?? 3; at *= 1 / (1 + d2 / (rr * rr)); if (L.ax) { const cs = -(lx * L.ax[0] + ly * L.ax[1] + lz * L.ax[2]); if (cs < L.c1) continue; at *= smooth(L.c1, L.c0, cs); } } const wr = 0.16, nl = (nx * lx + ny * ly + nz * lz + wr) / (1 + wr); if (nl <= 0) continue; if (L.maps.length) at *= reach({ ...L, maps: L.maps }, x, y, z, nx * 3, ny * 3, nz * 3, 0.3); at *= nl; R += at * L.C[0]; G += at * L.C[1]; B += at * L.C[2]; } const e = 1 - 0.6 * ao; R *= e; G *= e; B *= e; const t = 0.3 * R + 0.55 * G + 0.15 * B; V[i] = t; const it = t > 1e-4 ? 1 / t : 1; C[i * 3] = R * it; C[i * 3 + 1] = G * it; C[i * 3 + 2] = B * it; }
        return { V, C };
    }
    // A dog in a place, painted with that place's lamps, hidden by what stands in front of her.
    //   World.hound(g, cam, { x, z, turn, … }, pose, { style, lamps, sky, res: env.k, behind: [L], who, … }) → { b, c, put(g, a) } or null
    // The lamps are the set's own list (their shadow maps too: a bar's shadow falls across her). style: 'gouache' (painted afresh, touch by touch:
    // for a still lens and a held pose), 'body' (gouache whose touches stay on her skin: for anything that moves), 'deco', 'cel'.
    // light: how much of the lamps she takes (1); rimLight: her edge against the dark from the lamps behind (0 … 1); haze: { color, k }; paint: more for the paint itself;
    // jacket, number, numeral, cap, bare, eye, res, fine: as in Rig.shoot. g null: nothing is drawn, only returned.
    function hound(g, cam, place, P, o = {}) {
        const st = o.style ?? 'deco', lens = dog(cam, place), cel = st === 'cel', b = Rig.shoot(P, lens, { clip: [-70, -70, 1670, 970], ...(cel ? { fine: 1, broad: 14, parts: 1 } : {}), ...(o.jacket ? { numeral: Deco.numeral } : {}), ...o, res: (o.res ?? 1) * (cel ? 2 : 1), at: undefined }); if (!b) return null;
        const n = b.w * b.h, W = cam.R, E = cam.E, C = from(place, [205, 105, 0]); let c;
        // the lamp that counts most where she stands, seen by the lens: [x right, y down, z towards us]
        const strength = (l) => { if (l.dir) return (l.power ?? 1); const d = sub(l.at, C), r = l.reach ?? 3, q = (l.power ?? 1) / (1 + dot(d, d) / (r * r)); if (!l.to && !l.cone) return q; const ax = unit(sub(l.to ?? [l.at[0], l.at[1] - 1, l.at[2]], l.at)), cs = -dot(unit(d), ax); return q * smooth(cos((l.cone ?? 1.2) * 1.25), cos((l.cone ?? 1.2) * 0.8), cs); }, dirOf = (l) => { const d = l.dir ? unit(l.dir) : unit(sub(l.at, C)); return [dot(W.slice(0, 3), d), -dot(W.slice(3, 6), d), dot(W.slice(6, 9), d)]; };
        const by = (o.lamps ?? []).filter((l) => l.dogs !== false).map((l) => ({ l, k: strength(l), d: dirOf(l) })).sort((p, q) => q.k - p.k), key = o.key ?? by[0]?.d ?? [-0.4, -0.7, 0.55];
        const li = cel && !o.cast ? null : light(b, { lamps: (o.lamps ?? []).filter((l) => l.dogs !== false), sky: o.sky }), G = o.light ?? 1;
        // the edge that lamps behind her light: brighter the more the skin turns away from us towards them
        const rims = by.filter((q) => q.d[2] < 0.25 && q.k > 0.05), rim = (i) => { const e = smooth(0.62, 0.1, b.NZ[i]) * (o.rimLight ?? 0.8); if (e <= 0) return 0; let v = 0; for (const q of rims) v += q.k * smooth(0.1, 0.8, b.NX[i] * q.d[0] + b.NY[i] * q.d[1]); return min(1, v) * e * (1 - 0.8 * b.AO[i]); };
        if (st === 'gouache' || st === 'body') {
            const val = (i) => { const q = li.V[i] * G, v = 1 - exp(-1.25 * q) , r = rim(i); return [min(1, max(v, r * 0.9) + 0.03), clamp((li.C[i * 3] - li.C[i * 3 + 2]) * 0.9, -0.8, 0.9)]; }; c = st === 'body' ? Gouache.body(b, val, { size: 1, ...o.paint }).canvas : Gouache.dog(b, val, { size: b.K * 0.5, ...o.paint }).canvas;
        } else if (st === 'deco') {
            const l3 = unit([key[0], key[1], max(0.15, key[2])]), tone = (i) => { const q = li.V[i] * G; return clamp(smooth(0, 1.05, q ** 0.8) + rim(i) * 0.55); }, R = Deco.dog(Cast.air, b, b.s, { light: l3, tone, ...o.paint }); Deco.face(Cast.air, R, o.paint ?? {}); c = R.c;
            if (o.tint !== 0) { const q = c.getContext('2d', { willReadFrequently: true }), im = q.getImageData(0, 0, c.width, c.height), D = im.data, kk = o.tint ?? 0.55; if (c.width === b.w) { for (let i = 0; i < n; i++) if (D[i * 4 + 3]) { const f = kk * smooth(0.12, 0.6, li.V[i] * G); for (let z = 0; z < 3; z++) D[i * 4 + z] *= lerp(1, min(1.12, li.C[i * 3 + z]), f); } q.putImageData(im, 0, 0); } }
        } else {
            const bk = rims[0]?.d ?? [-0.66, -0.75], l3 = unit([key[0], key[1], max(o.front ?? 0.3, key[2])]); let shade = null; if (o.cast && li) { shade = new Float32Array(n); const q = new Float64Array(9), L = prepare([o.cast])[0]; for (let i = 0; i < n; i++) if (b.A[i]) { spot(b, i, q); shade[i] = 1 - reach(L, q[0], q[1], q[2], q[3] * 3, q[4] * 3, q[5] * 3, 0.3); } }
            const R = Cel.body(b, { light: l3, rim: [bk[0], bk[1]], shade, threshold: 0.22, ...o.paint }); c = R.canvas;
        }
        if (o.coat) c = Rig.coat(b, c, o.coat); if (o.dye) c = Rig.dye(b, c, o.dye); if (o.haze) { const q = c.getContext('2d'), z = rgb(o.haze.color); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = `rgba(${z.map((v) => v | 0)},${o.haze.k})`; q.fillRect(0, 0, c.width, c.height); q.globalCompositeOperation = 'source-over'; }
        if (o.behind) behind(b, c, o.behind); const put = (G2, a = 1) => b.put(G2, c, a); if (g) put(g, o.alpha ?? 1); return { b, c, put };
    }
    // Takes out of a painted dog (canvas c, any whole multiple of b's size) what the solids of the layers hide.
    function behind(b, c, layers) {
        const k = c.width / b.w, g = c.getContext('2d', { willReadFrequently: true }), im = g.getImageData(0, 0, c.width, c.height), D = im.data, un = b.lens.unit; for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) { const j = (y * c.width + x) * 4; if (!D[j + 3]) continue; const xx = min(b.w - 1, x / k | 0), yy = min(b.h - 1, y / k | 0), i = yy * b.w + xx, px = b.X + (b.bx + (x + 0.5) / k / b.s) * b.K, py = b.Y + (b.by + (y + 0.5) / k / b.s) * b.K, d = (b.A[i] ? b.DEP[i] : 0) * un; if (!d) continue; let keep = 1; for (const L of layers) { if (!L) continue; const u = (px - L.box[0]) * L.res - 0.5, v = (py - L.box[1]) * L.res - 0.5, i0 = floor(u), j0 = floor(v), a = u - i0, e = v - j0; let cov = 0; for (let q = 0; q < 4; q++) { const X = i0 + (q & 1), Y = j0 + (q >> 1); if (X < 0 || Y < 0 || X >= L.w || Y >= L.h) continue; if (L.D[Y * L.w + X] < d - 0.012) cov += L.A[Y * L.w + X] * ((q & 1) ? a : 1 - a) * ((q >> 1) ? e : 1 - e); } keep *= 1 - min(1, cov); } D[j + 3] *= keep; }
        g.putImageData(im, 0, 0); return c;
    }
    // The shadow that moving things throw on a layer already painted (a set that stands still is painted once). lamp: one lamp; casts: the things.
    // → { put(g, alpha) }: multiplied over the set. color: what is left without that lamp.
    function shadow(L, lamp, casts, o = {}) {
        const [l] = prepare([{ ...lamp, still: null, cast: casts, soft: o.soft ?? lamp.soft ?? 0.03 }]), r = o.res ?? 0.5, w = ceil(L.box[2] * r), h = ceil(L.box[3] * r), c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), C = rgb(o.color ?? '#1a2036'), cam = L.cam, R = cam.R, E = cam.E;
        const at = (X, Y) => { const d = deep(L, X, Y); if (d > 1e8) return null; const a = (X - cam.X) / cam.f * d, b = -(Y - cam.Y) / cam.f * d; return [E[0] + R[0] * a + R[3] * b - R[6] * d, E[1] + R[1] * a + R[4] * b - R[7] * d, E[2] + R[2] * a + R[5] * b - R[8] * d]; };
        const m = l.maps[0]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const X = L.box[0] + (x + 0.5) / r, Y = L.box[1] + (y + 0.5) / r, p = at(X, Y); if (!p) continue; const q = m.cam.at(...p); if (q[2] < 0 || q[0] < 0 || q[1] < 0 || q[0] >= m.size || q[1] >= m.size) continue; let fall = 1; if (l.at) { const d = sub(l.at, p), dd = hypot(...d), rr = l.reach ?? 3; fall = 1 / (1 + dd * dd / (rr * rr)); if (l.ax) { const cs = -dot(d, l.ax) / dd; fall *= smooth(l.c1, l.c0, cs); } } const s = 1 - reach(l, p[0], p[1], p[2], 0, 0, 0, Deco.hash(x, y, 5)); if (s <= 0) continue; const j = (y * w + x) * 4; im.data[j] = C[0]; im.data[j + 1] = C[1]; im.data[j + 2] = C[2]; im.data[j + 3] = 255 * s * min(1, (o.even ? 1 : fall * (l.P ?? 1) * 1.3)); }
        g.putImageData(im, 0, 0); return { c, put(G, a = 0.8) { G.save(); G.globalAlpha *= a; G.globalCompositeOperation = 'multiply'; G.imageSmoothingQuality = 'high'; G.drawImage(c, L.box[0], L.box[1], L.box[2], L.box[3]); G.restore(); } };
    }
    // A picture of a place seen by a lens that does not move, kept while its shot lasts (the last few only): World.still('A03', env, () => World.shoot(…)).
    // What moves is drawn over it: dogs (hound), their shadows (shadow), smaller shoots of the things that move, hidden by it (veil).
    const shelf = new Map(); function still(key, env, make) { const k = key + '@' + (env?.k ?? 1).toFixed(4); let v = shelf.get(k); if (v !== undefined) { shelf.delete(k); shelf.set(k, v); return v; } v = make(); shelf.set(k, v); if (shelf.size > 7) shelf.delete(shelf.keys().next().value); return v; }
    // Takes out of layer A what the solids of the others hide (a lamp that swings behind bars: its own small shoot, veiled by the set). Changes A.
    function veil(A, layers) { if (!A) return A; const G = A.c.getContext('2d', { willReadFrequently: true }), im = G.getImageData(0, 0, A.w, A.h), D = im.data; for (let y = 0, i = 0; y < A.h; y++) for (let x = 0; x < A.w; x++, i++) { if (!D[i * 4 + 3]) continue; const px = A.box[0] + (x + 0.5) / A.res, py = A.box[1] + (y + 0.5) / A.res; let k = 1; for (const L of layers) { if (!L) continue; const X = floor((px - L.box[0]) * L.res), Y = floor((py - L.box[1]) * L.res); if (X < 0 || Y < 0 || X >= L.w || Y >= L.h) continue; const j = Y * L.w + X; if (L.D[j] < A.D[i] - 0.004 - A.D[i] * 0.002) k *= 1 - L.A[j]; } if (k < 1) { D[i * 4 + 3] *= k; A.A[i] *= k; if (k < 0.5) A.D[i] = 1e9; } } G.putImageData(im, 0, 0); return A; }
    // The bloom round a lamp at a point of the place: r metres wide, additive, gone when something of the layers stands in front of it.
    function glow(g, cam, at, r, color, a = 1, layers = []) { const [x, y, d] = cam.at(...at); if (d < 0.05) return; let v = 0; const R = r * cam.f / d, q = min(R * 0.06, 6); for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (layers.every((L) => !L || deep(L, x + i * q, y + j * q) > d - 0.08)) v += 0.2; if (!v) return; const C = rgb(color), G = g.createRadialGradient(x, y, 0, x, y, R), k = a * v, f = (t) => `rgba(${C.map((z) => z | 0)},${t * k})`; G.addColorStop(0, f(0.9)); G.addColorStop(0.08, f(0.55)); G.addColorStop(0.25, f(0.22)); G.addColorStop(0.55, f(0.06)); G.addColorStop(1, f(0)); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = G; g.fillRect(x - R, y - R, R * 2, R * 2); g.restore(); }
    return { UNIT, still, veil, glow, look, camera, mirror, dog, from, into, tf, put, dress, along, mul, app, quad, surf, box, lathe, cyl, ball, ring, tube, rod, plate, sdf, sminus, body, thing, texture, shoot, STYLES, deep, spot, light, hound, behind, shadow, layer, brush, goldEnv, plateEnv, GOLD, rgb, unit, sub, cross, dot };
})();
