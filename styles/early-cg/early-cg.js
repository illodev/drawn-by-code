// Early CG kit: computer animation as it left a mid-'80s graphics workstation.
// Real triangle meshes through a z-buffer (WebGL2, no raymarching), lit per vertex, with the
// facets on show, then photographed as composite video.
//
//   const s = EarlyCG.soup();                    a triangle soup; every call adds real triangles
//   s.color('#1f9e98').look({ smooth: 0 });      0 flat facets · 1 Gouraud; gloss, chrome 0..1;
//                                                glow: its own light, nothing shades it
//   s.at([x, y, z], [rx, ry, rz], () => { … });  a local frame
//   s.box(w, h, d) · s.lathe(profile, seg) · s.superq(rx, ry, rz, e1, e2, seg, rings)
//   s.tube(points, radii, sides) · s.prism(outline, z0, z1) · s.text('TRIS', size, depth)
//   s.n                                          how many triangles it holds (the real count)
//   const R = EarlyCG.renderer(env);             R.frame(g, { cam, still, live, lines, … })
//
// Nothing here is random and nothing is kept between frames but caches.
const EarlyCG = (() => {
    const ST = 12; // floats per vertex: position 3, normal 3, colour 3, gloss, chrome, smooth
    const V = {
        add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
        sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
        mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
        dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
        cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
        len: (a) => Math.hypot(a[0], a[1], a[2]),
        norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
        lerp: (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u],
    };
    // affine transforms, row-major 3×4
    const ID = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0];
    const mm = (A, B) => {
        const o = new Array(12);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o[r * 4 + c] = A[r * 4] * B[c] + A[r * 4 + 1] * B[4 + c] + A[r * 4 + 2] * B[8 + c] + (c === 3 ? A[r * 4 + 3] : 0);
        return o;
    };
    const mp = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2] + M[3], M[4] * p[0] + M[5] * p[1] + M[6] * p[2] + M[7], M[8] * p[0] + M[9] * p[1] + M[10] * p[2] + M[11]];
    const md = (M, p) => [M[0] * p[0] + M[1] * p[1] + M[2] * p[2], M[4] * p[0] + M[5] * p[1] + M[6] * p[2], M[8] * p[0] + M[9] * p[1] + M[10] * p[2]];
    const T = (p) => [1, 0, 0, p[0], 0, 1, 0, p[1], 0, 0, 1, p[2]];
    const RX = (a) => { const c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0]; };
    const RY = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, 0, s, 0, 0, 1, 0, 0, -s, 0, c, 0]; };
    const RZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return [c, -s, 0, 0, s, c, 0, 0, 0, 0, 1, 0]; };
    const frame = (p, r = [0, 0, 0]) => mm(T(p), mm(RY(r[1]), mm(RX(r[0]), RZ(r[2]))));
    // a frame from three axes (columns) and an origin
    const basis = (x, y, z, p) => [x[0], y[0], z[0], p[0], x[1], y[1], z[1], p[1], x[2], y[2], z[2], p[2]];
    const rgb = (c) => (Array.isArray(c) ? c : [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));

    // ── Lettering ─────────────────────────────────────────────────────────────────────
    // An alphabet of straight strokes with cut corners on a 4 × 6 grid, the same strokes for
    // the flat captions (EarlyCG.caption) and for the chiselled letters (soup.text).
    const O8 = [[0, 1], [1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 1]];
    const GLYPHS = {
        A: [[[0, 0], [1.45, 6], [2.55, 6], [4, 0]], [[0.6, 1.9], [3.4, 1.9]]],
        E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3], [3.2, 3]]],
        G: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.8], [2.3, 2.8]]],
        I: [[[0, 0], [0, 6]]],
        L: [[[0, 6], [0, 0], [3.6, 0]]],
        N: [[[0, 0], [0, 6], [0.9, 6], [3.1, 0], [4, 0], [4, 6]]],
        R: [[[0, 0], [0, 6], [3, 6], [4, 5], [4, 3.8], [3, 2.8], [0, 2.8]], [[2.35, 2.45], [4, 1.1], [4, 0]]],
        S: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3.1], [3, 2.9], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1]]],
        T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
        V: [[[0, 6], [1.45, 0], [2.55, 0], [4, 6]]],
        W: [[[0, 6], [0.9, 0], [1.7, 0], [2.4, 4.4], [3.2, 4.4], [3.9, 0], [4.7, 0], [5.6, 6]]],
        0: [O8],
        1: [[[0.5, 4.7], [1.3, 6], [2, 6], [2, 0]]],
        2: [[[0, 5], [1, 6], [3, 6], [4, 5], [4, 3.9], [0, 1.5], [0, 0], [4, 0]]],
        3: [[[0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3.1], [1.6, 3.1]], [[3, 3.1], [4, 2.1], [4, 1], [3, 0], [1, 0], [0, 1]]],
        4: [[[3, 0], [3, 6], [2.1, 6], [0, 2.7], [0, 1.7], [4, 1.7]]],
        5: [[[3.8, 6], [0.3, 6], [0, 3.3], [3, 3.6], [4, 2.6], [4, 1], [3, 0], [1, 0], [0, 1]]],
        6: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.4], [3, 3.4], [0, 3.1]]],
        7: [[[0, 6], [4, 6], [4, 4.9], [1.6, 0]]],
        8: [[[1, 3.1], [0, 4], [0, 5], [1, 6], [3, 6], [4, 5], [4, 4], [3, 3.1], [1, 3.1], [0, 2.1], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.1], [3, 3.1]]],
        9: [[[0, 1], [1, 0], [3, 0], [4, 1], [4, 5], [3, 6], [1, 6], [0, 5], [0, 3.6], [1, 2.6], [4, 2.9]]],
        // the few small letters a signature needs
        i: [[[0.5, 0], [0.5, 4]], [[0.5, 5.5], [0.5, 6]]], l: [[[0.5, 0], [0.5, 6]]], v: [[[0, 4], [1.5, 0], [2, 0], [3.5, 4]]],
        o: [[[0, 1], [1, 0], [2.6, 0], [3.6, 1], [3.6, 3], [2.6, 4], [1, 4], [0, 3], [0, 1]]],
        d: [[[3.6, 6], [3.6, 0]], [[3.6, 3], [2.6, 4], [1, 4], [0, 3], [0, 1], [1, 0], [2.6, 0], [3.6, 1]]],
        e: [[[0, 2], [3.6, 2], [3.6, 3], [2.6, 4], [1, 4], [0, 3], [0, 1], [1, 0], [3.2, 0]]],
        a: [[[0.4, 4], [2.6, 4], [3.5, 3.1], [3.5, 0]], [[3.5, 2.3], [1, 2.3], [0, 1.5], [0, 0.8], [0.9, 0], [2.5, 0], [3.5, 0.9]]],
        u: [[[0, 4], [0, 1], [1, 0], [2.5, 0], [3.5, 1]], [[3.5, 4], [3.5, 0]]],
        C: [[[4, 5], [3, 6], [1, 6], [0, 5], [0, 1], [1, 0], [3, 0], [4, 1]]], '×': [[[0.2, 0.7], [3, 3.5]], [[0.2, 3.5], [3, 0.7]]],
    };
    const adv = (ch) => (ch === ' ' ? 3 : Math.max(...GLYPHS[ch].flat().map((p) => p[0])) + 2.3);
    const textWidth = (str, size) => (([...str].reduce((a, c) => a + adv(c), 0) - 2.3 + 1) * size) / 7;
    // flat caption on a 2D canvas: baseline-left at (x, y), cap height `size`
    function caption(g, str, x, y, size, color) {
        const u = size / 7;
        g.save();
        g.strokeStyle = color;
        g.lineWidth = u * 1.05;
        g.lineJoin = 'miter';
        g.lineCap = 'square';
        let cx = x + u / 2;
        for (const ch of str) {
            if (ch !== ' ') {
                g.beginPath();
                for (const line of GLYPHS[ch]) line.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](cx + p[0] * u, y - u / 2 - p[1] * u));
                g.stroke();
            }
            cx += adv(ch) * u;
        }
        g.restore();
    }

    // ── The triangle soup ─────────────────────────────────────────────────────────────
    class Soup {
        constructor() { this.d = new Float32Array(ST * 3 * 256); this.n = 0; this.M = ID; this.c = [1, 1, 1]; this.l = { smooth: 0, gloss: 0, chrome: 0, single: 0 }; }
        color(c) { this.c = rgb(c); return this; }
        look(l) { this.l = { smooth: 0, gloss: 0, chrome: 0, single: 0, ...l }; if (l.glow) this.l.gloss = -l.glow; return this; }
        at(p, r, fn) { return this.within(frame(p, r), fn); }
        within(M, fn) { const o = this.M; this.M = mm(o, M); fn(this); this.M = o; return this; }
        // one triangle, counter-clockwise from outside; n0..n2 are used when the look is smooth
        tri(a, b, c, n0, n1, n2, col) {
            if ((this.n + 1) * ST * 3 > this.d.length) { const d = new Float32Array(this.d.length * 2); d.set(this.d); this.d = d; }
            const M = this.M, P = [mp(M, a), mp(M, b), mp(M, c)];
            const f = V.norm(V.cross(V.sub(P[1], P[0]), V.sub(P[2], P[0])));
            const s = this.l.smooth && n0, N = s ? [n0, n1, n2].map((n) => V.norm(md(M, n))) : [f, f, f], k = col ?? this.c;
            let o = this.n * ST * 3;
            for (let i = 0; i < 3; i++) {
                const d = this.d;
                d[o++] = P[i][0]; d[o++] = P[i][1]; d[o++] = P[i][2];
                d[o++] = N[i][0]; d[o++] = N[i][1]; d[o++] = N[i][2];
                d[o++] = k[0]; d[o++] = k[1]; d[o++] = k[2];
                d[o++] = this.l.gloss; d[o++] = this.l.chrome; d[o++] = (s ? 1 : 0) + (this.l.single ? 2 : 0);
            }
            this.n++;
            return this;
        }
        quad(a, b, c, d, na, nb, nc, nd, col) { this.tri(a, b, c, na, nb, nc, col); return this.tri(a, c, d, na, nc, nd, col); }
        box(w, h, d) {
            const x = w / 2, y = h / 2, z = d / 2;
            this.quad([-x, -y, z], [x, -y, z], [x, y, z], [-x, y, z]);
            this.quad([x, -y, -z], [-x, -y, -z], [-x, y, -z], [x, y, -z]);
            this.quad([x, -y, z], [x, -y, -z], [x, y, -z], [x, y, z]);
            this.quad([-x, -y, -z], [-x, -y, z], [-x, y, z], [-x, y, -z]);
            this.quad([-x, y, z], [x, y, z], [x, y, -z], [-x, y, -z]);
            return this.quad([-x, -y, -z], [x, -y, -z], [x, -y, z], [-x, -y, z]);
        }
        // a turned solid: profile [[r, y], …] from the bottom up (outside), corners sharper than
        // 40° stay corners; colors: one per profile segment; half: 1 only the side facing +z,
        // −1 only the other one (the two together are the whole solid)
        lathe(pr, seg, { phase = 0, colors, crease = 0.76, half = 0 } = {}) {
            const sn = [];
            for (let j = 0; j + 1 < pr.length; j++) { const dr = pr[j + 1][0] - pr[j][0], dy = pr[j + 1][1] - pr[j][1], l = Math.hypot(dr, dy) || 1; sn.push([dy / l, -dr / l]); }
            const nAt = (j, e) => { // normal at end e (0 bottom, 1 top) of segment j
                const o = e ? sn[j + 1] : sn[j - 1], m = sn[j];
                return o && o[0] * m[0] + o[1] * m[1] > crease ? [m[0] + o[0], m[1] + o[1]] : m;
            };
            for (let j = 0; j < sn.length; j++) {
                const [r0, y0] = pr[j], [r1, y1] = pr[j + 1], n0 = nAt(j, 0), n1 = nAt(j, 1), col = colors ? rgb(colors[j]) : undefined;
                for (let i = 0; i < seg; i++) {
                    const a = ((i + phase) / seg) * Math.PI * 2, b = ((i + 1 + phase) / seg) * Math.PI * 2;
                    if (half && (Math.cos((a + b) / 2) > -1e-6) !== half > 0) continue;
                    const ca = Math.sin(a), sa = Math.cos(a), cb = Math.sin(b), sb = Math.cos(b);
                    const p = [ca * r0, y0, sa * r0], q = [cb * r0, y0, sb * r0], r = [cb * r1, y1, sb * r1], s = [ca * r1, y1, sa * r1];
                    const np = [ca * n0[0], n0[1], sa * n0[0]], nq = [cb * n0[0], n0[1], sb * n0[0]], nr = [cb * n1[0], n1[1], sb * n1[0]], ns = [ca * n1[0], n1[1], sa * n1[0]];
                    if (r0 > 1e-6) this.tri(p, q, r1 > 1e-6 ? r : s, np, nq, r1 > 1e-6 ? nr : ns, col);
                    if (r1 > 1e-6) this.tri(p, r, s, np, nr, ns, col);
                }
            }
            return this;
        }
        // superellipsoid: e = 1 is round, towards 0 it is a box with rounded edges
        // (half: only the side facing +z, for what is set in a skin and never seen from behind)
        superq(rx, ry, rz, e1, e2, seg, rings, { phase = 0, warp, half = 0 } = {}) {
            const sp = (v, e) => Math.sign(v) * Math.abs(v) ** e;
            const pt = (i, j) => {
                const v = -Math.PI / 2 + (Math.PI * j) / rings, u = ((i + phase) / seg) * Math.PI * 2;
                const cv = j === 0 || j === rings ? 0 : Math.cos(v), sv = Math.sin(v), su = Math.sin(u), cu = Math.cos(u);
                const p = [rx * sp(cv, e1) * sp(su, e2), ry * sp(sv, e1), rz * sp(cv, e1) * sp(cu, e2)];
                const n = [sp(cv, 2 - e1) * sp(su, 2 - e2) / rx, sp(sv, 2 - e1) / ry, sp(cv, 2 - e1) * sp(cu, 2 - e2) / rz];
                return [warp ? warp(p) : p, n];
            };
            for (let j = 0; j < rings; j++) for (let i = 0; i < seg; i++) {
                if (half && Math.cos(((i + 0.5 + phase) / seg) * Math.PI * 2) < -1e-6) continue;
                const a = pt(i, j), b = pt(i + 1, j), c = pt(i + 1, j + 1), d = pt(i, j + 1);
                if (j > 0) this.tri(a[0], b[0], j < rings - 1 ? c[0] : d[0], a[1], b[1], j < rings - 1 ? c[1] : d[1]);
                if (j < rings - 1) this.tri(a[0], c[0], d[0], a[1], c[1], d[1]);
            }
            return this;
        }
        // a tube along points; radii: a number or one per point; closed ends are flat fans
        tube(pts, radii, sides, { phase = 0, cap = true, round = 0 } = {}) {
            const n = pts.length, R = (i) => (Array.isArray(radii) ? radii[i] : radii);
            const tan = pts.map((_, i) => V.norm(V.sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])));
            let u = V.norm(V.cross(Math.abs(tan[0][1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], tan[0]));
            const rings = pts.map((p, i) => {
                u = V.norm(V.sub(u, V.mul(tan[i], V.dot(u, tan[i]))));
                const v = V.cross(tan[i], u), ring = [];
                for (let k = 0; k < sides; k++) {
                    const a = ((k + phase) / sides) * Math.PI * 2, nn = V.add(V.mul(u, Math.cos(a)), V.mul(v, Math.sin(a)));
                    ring.push([V.add(p, V.mul(nn, R(i))), nn]);
                }
                return ring;
            });
            for (let i = 0; i + 1 < n; i++) for (let k = 0; k < sides; k++) {
                const a = rings[i][k], b = rings[i][(k + 1) % sides], c = rings[i + 1][(k + 1) % sides], d = rings[i + 1][k];
                this.quad(a[0], b[0], c[0], d[0], a[1], b[1], c[1], d[1]);
            }
            if (cap) for (const [i, s] of [[0, -1], [n - 1, 1]]) {
                const nn = V.mul(tan[i], s), tip = V.add(pts[i], V.mul(nn, round * R(i)));
                for (let k = 0; k < sides; k++) {
                    const a = rings[i][k], b = rings[i][(k + 1) % sides];
                    if (s > 0) this.tri(a[0], b[0], tip, round ? a[1] : nn, round ? b[1] : nn, nn); else this.tri(b[0], a[0], tip, round ? b[1] : nn, round ? a[1] : nn, nn);
                }
            }
            return this;
        }
        // a slab cut to an outline (star-shaped about its centre), counter-clockwise from +z
        prism(out, z0, z1, { bevel = 0, side, smoothSide = false } = {}) {
            const n = out.length, c = out.reduce((a, p) => [a[0] + p[0] / n, a[1] + p[1] / n], [0, 0]);
            const inn = out.map((p) => { const d = Math.hypot(p[0] - c[0], p[1] - c[1]); const k = (d - bevel) / d; return [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]; });
            const nrm = out.map((_, i) => { const a = out[(i + n - 1) % n], b = out[(i + 1) % n]; return V.norm([b[1] - a[1], a[0] - b[0], 0]); });
            const sc = side ? rgb(side) : undefined, F = [0, 0, 1], B = [0, 0, -1], ls = this.l;
            for (let i = 0; i < n; i++) {
                const j = (i + 1) % n, a = out[i], b = out[j], ai = inn[i], bi = inn[j];
                const na = nrm[i], nb = nrm[j];
                this.tri([c[0], c[1], z1], [ai[0], ai[1], z1], [bi[0], bi[1], z1], F, F, F);
                this.tri([c[0], c[1], z0], [b[0], b[1], z0], [a[0], a[1], z0], B, B, B);
                if (bevel) this.quad([a[0], a[1], z1 - bevel], [b[0], b[1], z1 - bevel], [bi[0], bi[1], z1], [ai[0], ai[1], z1], na, nb, F, F);
                if (!smoothSide) this.l = { ...ls, smooth: 0 };
                this.quad([a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1 - bevel], [a[0], a[1], z1 - bevel], na, nb, nb, na, sc);
                this.l = ls;
            }
            return this;
        }
        // chiselled letters: every stroke is a ridge, and the z-buffer mitres them where they
        // meet. Centred on x, standing on y = 0; `size` is the cap height.
        text(str, size, depth, { weight = 1.15, side } = {}) {
            const u = size / 7, h = (weight * u) / 2;
            let x = -textWidth(str, size) / 2 + u / 2;
            const sc = side ? rgb(side) : undefined;
            for (const ch of str) {
                if (ch !== ' ') for (const line of GLYPHS[ch]) {
                    const closed = line.length > 2 && line[0][0] === line.at(-1)[0] && line[0][1] === line.at(-1)[1], pts = (closed ? line.slice(0, -1) : line).map((p) => [x + p[0] * u, u / 2 + p[1] * u]), n = pts.length;
                    const dir = (i) => { const a = pts[(i + n) % n], b = pts[(i + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
                    // left and right edge at every joint, mitred; a free end runs on half a width
                    const zt = h * 0.9, sec = pts.map((p, i) => {
                        const first = !closed && i === 0, last = !closed && i === n - 1, a = first ? dir(0) : dir(i - 1), b = last ? dir(n - 2) : dir(i);
                        const m = [-(a[1] + b[1]), a[0] + b[0]], k = 2 / (m[0] * m[0] + m[1] * m[1]), e = first ? -h : last ? h : 0;
                        const L = [p[0] + m[0] * k * h + a[0] * e, p[1] + m[1] * k * h + a[1] * e], R = [p[0] - m[0] * k * h + a[0] * e, p[1] - m[1] * k * h + a[1] * e];
                        return { L: [...L, 0], R: [...R, 0], C: [...p, zt], l: [...L, -depth], r: [...R, -depth] };
                    });
                    for (let i = 0; i < n - (closed ? 0 : 1); i++) {
                        const p = sec[i], q = sec[(i + 1) % n];
                        this.quad(p.R, q.R, q.C, p.C); this.quad(p.C, q.C, q.L, p.L);
                        this.quad(p.r, q.r, q.R, p.R, 0, 0, 0, 0, sc); this.quad(p.L, q.L, q.l, p.l, 0, 0, 0, 0, sc); this.quad(p.l, q.l, q.r, p.r, 0, 0, 0, 0, sc);
                    }
                    if (!closed) { const p = sec[0], q = sec[n - 1]; this.tri(p.L, p.R, p.C).tri(q.R, q.L, q.C); this.quad(p.l, p.r, p.R, p.L, 0, 0, 0, 0, sc); this.quad(q.r, q.l, q.L, q.R, 0, 0, 0, 0, sc); }
                }
                x += adv(ch) * u;
            }
            return this;
        }
        // triangles a..b are one-sided: seen from behind they are not there (their shadow is).
        // look({ single: 1 }) says the same while they are being made
        single(a = 0, b = this.n) { for (let v = a * 3; v < b * 3; v++) { const o = v * ST + 11; if (this.d[o] < 2) this.d[o] += 2; } return this; }
        // corner positions of triangle i
        corners(i) { const d = this.d, o = i * ST * 3; return [0, 1, 2].map((k) => [d[o + k * ST], d[o + k * ST + 1], d[o + k * ST + 2]]); }
        centre(i) { const c = this.corners(i); return [0, 1, 2].map((a) => (c[0][a] + c[1][a] + c[2][a]) / 3); }
        // copy triangle i of another soup as it is
        take(src, i) {
            if ((this.n + 1) * ST * 3 > this.d.length) { const d = new Float32Array(this.d.length * 2); d.set(this.d); this.d = d; }
            this.d.set(src.d.subarray(i * ST * 3, (i + 1) * ST * 3), this.n * ST * 3);
            this.n++;
            return this;
        }
        all(src) { for (let i = 0; i < src.n; i++) this.take(src, i); return this; }
    }
    // vector lines (the wireframe look): they are light on a screen, not geometry
    class Wires {
        constructor() { this.a = []; }
        line(p, q, color, w = 2) {
            const c = rgb(color);
            for (const [e, s] of [[0, -1], [0, 1], [1, 1], [0, -1], [1, 1], [1, -1]]) this.a.push(...p, ...q, e, s, ...c, w);
            return this;
        }
        path(pts, color, w, close) { for (let i = 0; i + 1 < pts.length + (close ? 1 : 0); i++) this.line(pts[i], pts[(i + 1) % pts.length], color, w); return this; }
        // the edges of a mesh, each once
        mesh(s, color, w) {
            const seen = new Set(), key = (p) => p.map((v) => v.toFixed(3)).join();
            for (let i = 0; i < s.n; i++) { const c = s.corners(i); for (let k = 0; k < 3; k++) { const p = c[k], q = c[(k + 1) % 3], a = key(p), b = key(q), id = a < b ? a + b : b + a; if (!seen.has(id)) { seen.add(id); this.line(p, q, color, w); } } }
            return this;
        }
    }

    // ── The renderer ──────────────────────────────────────────────────────────────────
    const SKY = `
uniform vec3 uSky[4]; uniform float uBands;
vec3 sky(vec3 d) {
    float e = clamp(d.y, -0.05, 1.0);
    float u = clamp(sqrt(max(e, 0.0)) , 0.0, 1.0);
    u = floor(u * uBands + 0.5) / uBands;             // the frame buffer had few levels: it bands
    return u < 0.38 ? mix(uSky[0], uSky[1], u / 0.38) : u < 0.68 ? mix(uSky[1], uSky[2], (u - 0.38) / 0.30) : mix(uSky[2], uSky[3], (u - 0.68) / 0.32);
}`;
    const LIT_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aL;
uniform mat4 uVP, uM; uniform vec3 uEye, uKeyDir, uKey, uAmbUp, uAmbDn; uniform vec4 uHaze;
out vec3 vG; flat out vec3 vF; out vec3 vN; out vec3 vW; out vec3 vC; flat out vec2 vL; out float vH;
void main() {
    vec3 P = (uM * vec4(aP, 1.0)).xyz;
    vec3 N = normalize(mat3(uM) * aN), E = normalize(uEye - P), H = normalize(E + uKeyDir);
    float df = max(dot(N, uKeyDir), 0.0);
    vec3 c = aC * (mix(uAmbDn, uAmbUp, N.y * 0.5 + 0.5) + uKey * df);
    c += max(aL.x, 0.0) * (df > 0.0 ? pow(max(dot(N, H), 0.0), 26.0) : 0.0) * vec3(1.0, 0.97, 0.9);
    if (aL.x < 0.0) c = mix(c, aC, min(-aL.x, 1.0)); // glow: a lamp is not lit, it lights
    vG = c; vF = c; vN = N; vW = P; vC = aC; vL = aL.yz;
    float dist = length(uEye - P);
    vH = clamp((dist - uHaze.w) / 60.0, 0.0, 0.75);
    gl_Position = uVP * vec4(P, 1.0); if (abs(gl_Position.w) < 1e-4) gl_Position.w = 1e-4; // see SHADOW_VS
}`;
    const LIT_FS = `#version 300 es
precision highp float;
in vec3 vG; flat in vec3 vF; in vec3 vN; in vec3 vW; in vec3 vC; flat in vec2 vL; in float vH;
uniform vec3 uEye; uniform vec4 uHaze, uClip, uInside, uHole; uniform samplerCube uEnv; uniform float uHasEnv;
out vec4 o;
void main() {
    if (dot(uClip.xyz, vW) > uClip.w) discard;                    // cut open by a plane
    if (vL.y > 1.5 && !gl_FrontFacing) discard;                   // a triangle has one side
    if (uHole.z > 0.0 && (length(vW.xz - uHole.xy) < uHole.z) != (uHole.w > 0.5)) discard;
    if (uInside.a > 0.5 && !gl_FrontFacing) { o = vec4(mix(uInside.rgb * (0.8 + 0.2 * normalize(vN).y), uHaze.rgb, vH), 1.0); return; }
    vec3 c = mod(vL.y, 2.0) > 0.5 ? vG : vF;
    if (vL.x > 0.0 && uHasEnv > 0.5) {
        vec3 N = normalize(vN), I = normalize(vW - uEye), R = reflect(I, N);
        vec3 e = texture(uEnv, R, 0.6).rgb;
        float f = pow(1.0 - max(dot(N, -I), 0.0), 3.0), lum = dot(e, vec3(0.3, 0.59, 0.11));
        // a tinted mirror: the reflection keeps its own colours, pulled towards the metal's
        vec3 m = e * mix(vC * 1.55, vec3(1.02), 0.34); m = (m - 0.34) * 1.28 + 0.36; m = mix(m, vC * (0.3 + 1.3 * lum), 0.22) + f * 0.4 * e;
        m += max(c - vC, 0.0) * 0.6;
        c = mix(c, m, vL.x);
    }
    o = vec4(mix(c, uHaze.rgb, vH), 1.0);
}`;
    // the highlight that lies on the metal, over whatever is seen in it (f.glass)
    const GLINT_FS = `#version 300 es
precision highp float;
in vec3 vG; in vec3 vC; in vec3 vW; flat in vec2 vL; uniform vec4 uClip; out vec4 o;
void main() { if (dot(uClip.xyz, vW) > uClip.w) discard; o = vec4(max(vG - vC, 0.0) * 0.6 * vL.x, 1.0); }`;
    const SKY_FS = `#version 300 es
precision highp float;
in vec2 q; uniform mat3 uRay; ${SKY}
out vec4 o;
void main() { o = vec4(sky(normalize(uRay * vec3(q, 1.0))), 1.0); }`;
    const QUAD_VS = `#version 300 es
precision highp float;
layout(location=0) in vec2 p; out vec2 q;
void main() { q = p; gl_Position = vec4(p, 0.99999, 1.0); }`;
    const SHADOW_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aP; uniform mat4 uVP, uM; uniform vec3 uKeyDir; uniform float uY; out vec2 vP;
void main() { vec3 a = (uM * vec4(aP, 1.0)).xyz, p = a - uKeyDir * ((max(a.y, uY) - uY) / uKeyDir.y); p.y = uY; vP = p.xz; gl_Position = uVP * vec4(p, 1.0); if (abs(gl_Position.w) < 1e-4) gl_Position.w = 1e-4; }`;
    // (a corner exactly beside the eye has w = 0, and the software rasteriser then smears its
    // triangle over the picture: chrome standing at x = 0 saw paving stones the size of a house)
    const FLAT_FS = `#version 300 es
precision highp float; in vec2 vP; uniform vec3 uCol; uniform vec4 uHole; out vec4 o;
void main() { if (uHole.z > 0.0 && (length(vP - uHole.xy) < uHole.z) != (uHole.w > 0.5)) discard; o = vec4(uCol, 1.0); }`;
    const LINE_VS = `#version 300 es
precision highp float;
layout(location=0) in vec3 aA; layout(location=1) in vec3 aB; layout(location=2) in vec2 aS; layout(location=3) in vec3 aC; layout(location=4) in float aW;
uniform mat4 uVP; uniform vec3 uEye; uniform vec2 uRes; uniform float uPx; flat out vec3 vC;
void main() {
    // a hair nearer than the edge it is drawn on: 0.4 % of the way to the eye, but never more
    // than 5 cm, or through a long lens a rope is painted over the fists that hold it
    vec4 a = uVP * vec4(mix(aA, uEye, min(0.004, 0.05 / distance(aA, uEye))), 1.0), b = uVP * vec4(mix(aB, uEye, min(0.004, 0.05 / distance(aB, uEye))), 1.0);
    vec2 pa = a.xy / a.w * uRes, pb = b.xy / b.w * uRes, d = normalize(pb - pa + vec2(1e-5, 0.0)), n = vec2(-d.y, d.x);
    vec4 c = aS.x < 0.5 ? a : b;
    c.xy += (n * aS.y + d * (aS.x < 0.5 ? -0.5 : 0.5)) * aW * uPx / uRes * c.w;
    vC = aC; gl_Position = c;
}`;
    const LINE_FS = `#version 300 es
precision highp float; flat in vec3 vC; out vec4 o; void main() { o = vec4(vC, 1.0); }`;
    // Composite video: brightness sharp and a little rung, colour narrow and late. Then up to
    // the output with crisp edges.
    const VIDEO_FS = `#version 300 es
precision highp float;
in vec2 q; uniform sampler2D uTex, uOver; uniform vec2 uIn, uOut; uniform float uSeed, uBleed, uFade;
out vec4 o;
const mat3 YIQ = mat3(0.299, 0.596, 0.211, 0.587, -0.274, -0.523, 0.114, -0.322, 0.312);
const mat3 RGB = mat3(1.0, 1.0, 1.0, 0.956, -0.272, -1.106, 0.621, -0.647, 1.703);
vec3 tap(vec2 p) {          // sharp bilinear: whole pixels with a one-output-pixel join
    vec2 s = uOut / uIn, f = fract(p - 0.5) - 0.5, i = p - f;
    f = clamp(f * s, -0.5, 0.5);
    return texture(uTex, (i + f) / uIn).rgb;
}
float hash(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }
void main() {
    vec2 uv = q * 0.5 + 0.5, p = uv * uIn;
    vec3 c = YIQ * tap(p);
    float u = uIn.y / 540.0;    // widths are given for a 540-line picture
    float y = c.x + 0.14 * (c.x - 0.5 * dot(tap(p - vec2(0.8 * u, 0.0)) + tap(p + vec2(0.8 * u, 0.0)), vec3(0.299, 0.587, 0.114)));
    vec2 iq = vec2(0.0); float w = 0.0;
    for (int i = -4; i <= 4; i++) { float k = exp(-float(i * i) / 7.0); iq += k * (YIQ * texture(uTex, (p + vec2((float(i) - 0.8) * uBleed * u, 0.0)) / uIn).rgb).yz; w += k; }
    c = RGB * vec3(y, iq / w * 1.06);
    c *= uFade;
    vec4 t = texture(uOver, vec2(uv.x, uv.y));
    c = mix(c, t.rgb / max(t.a, 1e-4), t.a);
    c += (hash(vec3(floor(p / u * vec2(1.0, 2.0)), uSeed)) - 0.5) * 0.010;
    vec2 e = abs(q); c *= 1.0 - 0.10 * smoothstep(0.75, 1.35, length(e));
    o = vec4(c, 1.0);
}`;
    const perspective = (fov, asp, n, f) => { const t = 1 / Math.tan(fov / 2); return [t / asp, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };
    const ID4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], col4 = (M) => [M[0], M[4], M[8], 0, M[1], M[5], M[9], 0, M[2], M[6], M[10], 0, M[3], M[7], M[11], 1];
    const lookAt = (e, c, up) => {
        const z = V.norm(V.sub(e, c)), x = V.norm(V.cross(up, z)), y = V.cross(z, x);
        return { m: [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -V.dot(x, e), -V.dot(y, e), -V.dot(z, e), 1], x, y, z };
    };
    const m4 = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; };
    const DEFAULTS = {
        sky: ['#f7b08c', '#e88f84', '#8e6f92', '#2c4a63'], bands: 46,
        key: [0.78, 0.71, 0.6], keyDir: [-0.5, 0.62, 0.78], ambUp: [0.5, 0.49, 0.56], ambDn: [0.38, 0.38, 0.46],
        haze: '#d99a8c', hazeFrom: 14, shadow: [0.42, 0.47, 0.6], bleed: 0.9,
    };

    function renderer(env, o = {}) {
        const w = o.w ?? env.px[0], // the output's own size: every string and edge counts
             h = Math.round((w * env.px[1]) / env.px[0]), ss = o.ss ?? 2, SW = w * ss, SH = h * ss, CS = o.cube ?? 512;
        const cv = document.createElement('canvas');
        [cv.width, cv.height] = env.px;
        const gl = cv.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false });
        if (!gl) throw new Error('EarlyCG: no WebGL2');
        const prog = (vs, fs) => {
            const p = gl.createProgram();
            for (const [t, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
                const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
                if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('EarlyCG shader: ' + gl.getShaderInfoLog(s));
                gl.attachShader(p, s);
            }
            gl.linkProgram(p);
            if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('EarlyCG link: ' + gl.getProgramInfoLog(p));
            const loc = {}; p.u = (n) => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(p, n)));
            return p;
        };
        const P = { lit: prog(LIT_VS, LIT_FS), sky: prog(QUAD_VS, SKY_FS), shadow: prog(SHADOW_VS, FLAT_FS), line: prog(LINE_VS, LINE_FS), video: prog(QUAD_VS, VIDEO_FS) };
        const tex = (W, H, filter) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); if (W) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
        const fbo = () => gl.createFramebuffer();
        // multisampled scene → resolved → box-filtered down to the frame buffer's own size
        const msaa = Math.min(4, gl.getParameter(gl.MAX_SAMPLES)), F1 = fbo(), F2 = fbo(), F3 = fbo(), rc = gl.createRenderbuffer(), rd = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, rc); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, msaa, gl.RGBA8, SW, SH);
        gl.bindRenderbuffer(gl.RENDERBUFFER, rd); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, msaa, gl.DEPTH24_STENCIL8, SW, SH);
        gl.bindFramebuffer(gl.FRAMEBUFFER, F1);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, rc);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, rd);
        const T2 = tex(SW, SH, gl.LINEAR), T3 = tex(w, h, gl.LINEAR), TO = tex(0, 0, gl.LINEAR);
        for (const [f, t] of [[F2, T2], [F3, T3]]) { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); }
        // the cube the chrome looks at: the real place, rendered from where the metal stands
        const cube = gl.createTexture(), FC = fbo(), cd = gl.createRenderbuffer();
        gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube);
        for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA8, CS, CS, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.bindRenderbuffer(gl.RENDERBUFFER, cd); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH24_STENCIL8, CS, CS);
        const white = gl.createTexture(); gl.bindTexture(gl.TEXTURE_CUBE_MAP, white);
        for (let i = 0; i < 6; i++) gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

        const quadVao = gl.createVertexArray(); gl.bindVertexArray(quadVao);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const mkVao = (layout, stride) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); let off = 0; layout.forEach((n, i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride * 4, off * 4); off += n; }); return { v, b }; };
        const still = new WeakMap(), dyn = mkVao([3, 3, 3, 3], ST), lin = mkVao([3, 3, 2, 3, 1], 12);
        const upload = (s) => { let m = still.get(s); if (!m) { m = mkVao([3, 3, 3, 3], ST); gl.bufferData(gl.ARRAY_BUFFER, s.d.subarray(0, s.n * ST * 3), gl.STATIC_DRAW); m.n = s.n * 3; still.set(s, m); } return m; };

        function world(f, VP, eye, ray, res, flip, mirror) {
            const S = { ...DEFAULTS, ...f.style }, kd = V.norm(S.keyDir);
            gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.depthFunc(gl.LEQUAL);
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT | gl.STENCIL_BUFFER_BIT);
            gl.useProgram(P.sky); gl.uniformMatrix3fv(P.sky.u('uRay'), false, ray); gl.uniform3fv(P.sky.u('uSky'), S.sky.map(rgb).flat()); gl.uniform1f(P.sky.u('uBands'), S.bands);
            gl.depthMask(false); gl.bindVertexArray(quadVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
            const lit = P.lit; gl.useProgram(lit);
            gl.uniformMatrix4fv(lit.u('uVP'), false, VP); gl.uniform3fv(lit.u('uEye'), eye); gl.uniform3fv(lit.u('uKeyDir'), kd); gl.uniform3fv(lit.u('uKey'), S.key); gl.uniform3fv(lit.u('uAmbUp'), S.ambUp); gl.uniform3fv(lit.u('uAmbDn'), S.ambDn);
            gl.uniform4f(lit.u('uHaze'), ...rgb(S.haze), S.hazeFrom); gl.uniformMatrix4fv(lit.u('uM'), false, ID4);
            gl.uniform4f(lit.u('uClip'), ...(f.clip ?? [0, 0, 0, 1])); gl.uniform4f(lit.u('uInside'), ...rgb(f.inside ?? '#000000'), f.inside ? 1 : 0);
            gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_CUBE_MAP, mirror ? white : cube); gl.uniform1i(lit.u('uEnv'), 0); gl.uniform1f(lit.u('uHasEnv'), mirror ? 0 : 1);
            const draw = (list, P) => { for (const e of list ?? []) { const s = e.s ?? e; if (!s.n) continue; const m = upload(s); if (e.M) gl.uniformMatrix4fv(P.u('uM'), false, col4(e.M)); gl.bindVertexArray(m.v); gl.drawArrays(gl.TRIANGLES, 0, m.n); if (e.M) gl.uniformMatrix4fv(P.u('uM'), false, ID4); } };
            const live = (s) => { if (s?.n) { gl.bindVertexArray(dyn.v); gl.bindBuffer(gl.ARRAY_BUFFER, dyn.b); gl.bufferData(gl.ARRAY_BUFFER, s.d.subarray(0, s.n * ST * 3), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, s.n * 3); } };
            // the ground; a hole [x, z, r, y] is the round piece of it that has gone down to y
            const H = f.hole, hole = (P, inside) => gl.uniform4f(P.u('uHole'), H ? H[0] : 0, H ? H[1] : 0, H ? H[2] : 0, inside);
            hole(lit, 0); draw(f.ground, lit);
            if (H) { hole(lit, 1); draw((f.ground ?? []).map((e) => ({ s: e.s ?? e, M: mm(frame([0, H[3], 0], [0, 0, 0]), e.M ?? ID) })), lit); }
            gl.uniform4f(lit.u('uHole'), 0, 0, 0, 0);
            // one flat dark shape on the ground, however many triangles throw it
            gl.useProgram(P.shadow); gl.uniformMatrix4fv(P.shadow.u('uVP'), false, VP); gl.uniform3fv(P.shadow.u('uKeyDir'), kd); gl.uniform3fv(P.shadow.u('uCol'), S.shadow); gl.uniform1f(P.shadow.u('uY'), f.shadowY ?? 0.006); gl.uniformMatrix4fv(P.shadow.u('uM'), false, ID4);
            gl.enable(gl.BLEND); gl.blendFunc(gl.ZERO, gl.SRC_COLOR); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.EQUAL, 0, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); gl.depthMask(false);
            const G = f.glass, ball = G?.s?.n ? [{ s: G.s, M: G.M ?? ID }] : [];
            const cast = () => { draw(f.shadowStill, P.shadow); if (!mirror || G) live(f.live); live(f.castSet); if (G && G.shadow !== false) draw(ball, P.shadow); };
            hole(P.shadow, 0); cast();
            if (H) { hole(P.shadow, 1); gl.uniform1f(P.shadow.u('uY'), H[3] + 0.006); cast(); }
            gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.depthMask(true);
            gl.useProgram(lit);
            draw(f.still, lit); live(f.liveSet); live(f.castSet); if (!mirror) live(f.live);
            if (ball.length && !mirror) glass(f, G, ball, VP, eye, res, kd, S, draw, live);
            for (const [w, seen] of mirror ? [] : [[f.lines, 1], [f.xray, 0]]) if (w?.a.length) {
                if (!seen) gl.disable(gl.DEPTH_TEST);
                strokes(w, VP, eye, res); gl.enable(gl.DEPTH_TEST);
            }
        }
        function strokes(w, VP, eye, res) {
            gl.useProgram(P.line); gl.uniformMatrix4fv(P.line.u('uVP'), false, VP); gl.uniform3fv(P.line.u('uEye'), eye); gl.uniform2f(P.line.u('uRes'), res[0], res[1]); gl.uniform1f(P.line.u('uPx'), res[1] / 540);
            gl.bindVertexArray(lin.v); gl.bindBuffer(gl.ARRAY_BUFFER, lin.b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(w.a), gl.DYNAMIC_DRAW); gl.drawArrays(gl.TRIANGLES, 0, w.a.length / 12);
        }
        // a convex mirror with a true image in it: the ball is drawn like any other solid and marks
        // where it is seen; there, and only there, the image is drawn in a depth of its own; then
        // the metal's highlight goes over it and its depth is put back, so that whatever is drawn
        // later sorts against the ball and not against what it shows
        function glass(f, G, ball, VP, eye, res, kd, S, draw, live) {
            const lit = P.lit, far = () => { gl.useProgram(P.sky); gl.bindVertexArray(quadVao); gl.depthFunc(gl.ALWAYS); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthFunc(gl.LEQUAL); };
            gl.clear(gl.STENCIL_BUFFER_BIT); gl.enable(gl.STENCIL_TEST); gl.stencilFunc(gl.ALWAYS, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
            draw(ball, lit);
            gl.stencilFunc(gl.LEQUAL, 1, 255); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); // 1: ball, 2 and up: image
            gl.colorMask(false, false, false, false); far(); gl.colorMask(true, true, true, true);
            gl.useProgram(lit); gl.uniform4f(lit.u('uClip'), 0, 0, 0, 1); gl.stencilOp(gl.KEEP, gl.KEEP, gl.INCR); live(G.image); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP); gl.uniform4f(lit.u('uClip'), ...(f.clip ?? [0, 0, 0, 1]));
            if (G.lines?.a.length) strokes(G.lines, VP, eye, res);
            gl.colorMask(false, false, false, false); far(); gl.useProgram(lit); draw(ball, lit); gl.colorMask(true, true, true, true);
            const gp = (P.glint ??= prog(LIT_VS, GLINT_FS)); gl.useProgram(gp);
            gl.uniformMatrix4fv(gp.u('uVP'), false, VP); gl.uniformMatrix4fv(gp.u('uM'), false, ID4); gl.uniform3fv(gp.u('uEye'), eye); gl.uniform3fv(gp.u('uKeyDir'), kd); gl.uniform3fv(gp.u('uKey'), S.key); gl.uniform3fv(gp.u('uAmbUp'), S.ambUp); gl.uniform3fv(gp.u('uAmbDn'), S.ambDn);
            gl.uniform4f(gp.u('uHaze'), ...rgb(S.haze), S.hazeFrom); gl.uniform4f(gp.u('uClip'), ...(f.clip ?? [0, 0, 0, 1]));
            // only where the image is: the ball's own pixels have their highlight already
            gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.stencilFunc(gl.LEQUAL, 2, 255); draw(ball, gp);
            gl.disable(gl.BLEND); gl.disable(gl.STENCIL_TEST); gl.useProgram(lit);
        }
        const FACES = [[[1, 0, 0], [0, -1, 0]], [[-1, 0, 0], [0, -1, 0]], [[0, 1, 0], [0, 0, 1]], [[0, -1, 0], [0, 0, -1]], [[0, 0, 1], [0, -1, 0]], [[0, 0, -1], [0, -1, 0]]];
        return {
            canvas: cv, w, h,
            // f: { cam: { eye, at, fov, roll, near }, over: canvas, style, seed, fade: 0 black .. 1,
            //      ground, still, shadowStill: [soup | { s: soup, M: frame }]   uploaded once,
            //      liveSet: soup (seen in mirrors, no shadow), castSet: soup (mirrors and shadow),
            //      live: soup (shadow, not in mirrors: whoever wears the chrome),
            //      lines: wires, xray: wires over everything,
            //      mirrorAt: [x, y, z] | null, clip: [nx, ny, nz, d] cuts away n·p > d,
            //      inside: colour of the back of every face,
            //      hole: [x, z, r, y] the round piece of ground that has sunk to height y,
            //      glass: { s: soup, M, image: soup, lines: wires } a convex mirror with a true
            //      image in it: s is drawn here (not in live or still too) and throws its shadow
            //      (shadow: false, no); image and lines are already where the mirror shows them,
            //      inside it, and are seen only through s. set/ball.js of twelve-triangles makes
            //      them. While there is a glass, what is live throws its shadow in the mirror }
            frame(g, f) {
                if (f.mirrorAt) {
                    gl.bindFramebuffer(gl.FRAMEBUFFER, FC); gl.viewport(0, 0, CS, CS);
                    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_STENCIL_ATTACHMENT, gl.RENDERBUFFER, cd);
                    FACES.forEach(([dir, up], i) => {
                        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_CUBE_MAP_POSITIVE_X + i, cube, 0);
                        const L = lookAt(f.mirrorAt, V.add(f.mirrorAt, dir), up), VP = m4(perspective(Math.PI / 2, 1, 0.1, 120), L.m);
                        world(f, VP, f.mirrorAt, [...L.x, ...L.y, ...V.mul(L.z, -1)], [CS, CS], false, true);
                    });
                    gl.bindTexture(gl.TEXTURE_CUBE_MAP, cube); gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
                }
                const c = f.cam, roll = c.roll ?? 0, L = lookAt(c.eye, c.at, [Math.sin(roll), Math.cos(roll), 0]), asp = w / h, t = Math.tan(c.fov / 2);
                const VP = m4(perspective(c.fov, asp, c.near ?? 0.1, 120), L.m);
                gl.bindFramebuffer(gl.FRAMEBUFFER, F1); gl.viewport(0, 0, SW, SH);
                world(f, VP, c.eye, [...V.mul(L.x, t * asp), ...V.mul(L.y, t), ...V.mul(L.z, -1)], [SW, SH], false, false);
                gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F1); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F2); gl.blitFramebuffer(0, 0, SW, SH, 0, 0, SW, SH, gl.COLOR_BUFFER_BIT, gl.NEAREST);
                gl.bindFramebuffer(gl.READ_FRAMEBUFFER, F2); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, F3); gl.blitFramebuffer(0, 0, SW, SH, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.LINEAR);
                gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.disable(gl.DEPTH_TEST);
                const v = P.video; gl.useProgram(v);
                gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, T3); gl.uniform1i(v.u('uTex'), 0);
                gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, TO); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
                if (f.over) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, f.over); else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
                gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
                gl.uniform1i(v.u('uOver'), 1); gl.uniform2f(v.u('uIn'), w, h); gl.uniform2f(v.u('uOut'), cv.width, cv.height); gl.uniform1f(v.u('uSeed'), (f.seed ?? 0) % 997); gl.uniform1f(v.u('uBleed'), (f.style?.bleed ?? DEFAULTS.bleed)); gl.uniform1f(v.u('uFade'), f.fade ?? 1);
                gl.bindVertexArray(quadVao); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.activeTexture(gl.TEXTURE0);
                g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cv, 0, 0, env.px[0], env.px[1]); g.restore();
            },
        };
    }
    // two bones between a and b, bending towards `pole`
    function elbow(a, b, l1, l2, pole) {
        const d = V.sub(b, a), D = Math.min(V.len(d), (l1 + l2) * 0.999), x = V.norm(d);
        const p = V.norm(V.sub(pole, V.mul(x, V.dot(pole, x)))), k = (l1 * l1 - l2 * l2 + D * D) / (2 * D);
        return V.add(a, V.add(V.mul(x, k), V.mul(p, Math.sqrt(Math.max(0, l1 * l1 - k * k)))));
    }
    return { ST, V, rgb, mm, mp, md, frame, basis, elbow, soup: () => new Soup(), wires: () => new Wires(), caption, textWidth, renderer, DEFAULTS };
})();
