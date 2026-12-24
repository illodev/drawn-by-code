// Painted Light · drawn shapes, lit by hand.
//
// How the light works (measured on hand-drawn films lit after the drawing): a form is ONE flat
// tone; the modelling lives in a narrow band along its edge (a crisp bright rim, then a soft
// saturated core) and in a few shadow masses drawn on purpose. Nothing is inflated.
//
//   const P = PaintedLight;                       // no state: a pure painter over a 2D context
//   P.form(g, pts, { fill, layers: [...], grain })
//     pts    [[x, y, 1?], …]  a closed outline through the points; a third 1 = a corner
//     fill   a colour, or (c) => fillStyle
//     layers, painted in order and always inside the outline:
//       { edge: [dx, dy], blur, color, a, mode, spray }   the band that faces (dx, dy), as wide as its length
//       { mass: pts, blur, color, a, mode, spray }        a drawn mass of light or of shadow
//       { grad: [x0, y0, x1, y1, [[t, color], …]], a, mode, spray }
//       { paint: (c) => …, a, mode, blur, spray }         anything drawn in local coordinates
//     fade: [x0, y0, x1, y1]  the form is born out of what is under it (a nose out of a brow)
//     mode: any canvas blend mode ('multiply', 'screen', 'soft-light'…); spray 0..1: how much
//     the soft edge breaks into sprayed dots instead of a clean gradient
(function (root) {
    const TAU = Math.PI * 2;

    // --- outlines: smooth where the points are smooth, broken where a corner is asked for ---------
    function trace(c, pts, closed = true, ten = 0.36) {
        const n = pts.length, at = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
        const tan = (p, q, r) => { if (q[2]) return null; const x = r[0] - p[0], y = r[1] - p[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; };
        c.moveTo(pts[0][0], pts[0][1]);
        for (let i = 0; i < (closed ? n : n - 1); i++) {
            const a = at(i - 1), b = at(i), d = at(i + 1), e = at(i + 2), L = Math.hypot(d[0] - b[0], d[1] - b[1]) * ten;
            const t1 = tan(a, b, d), t2 = tan(b, d, e), s = [(d[0] - b[0]) * 0.3, (d[1] - b[1]) * 0.3];
            c.bezierCurveTo(...(t1 ? [b[0] + t1[0] * L, b[1] + t1[1] * L] : [b[0] + s[0], b[1] + s[1]]), ...(t2 ? [d[0] - t2[0] * L, d[1] - t2[1] * L] : [d[0] - s[0], d[1] - s[1]]), d[0], d[1]);
        }
        if (closed) c.closePath();
        return c;
    }
    const shape = (pts) => (pts instanceof Path2D ? pts : trace(new Path2D(), pts));
    const bounds = (pts) => { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const [x, y] of pts) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } const p = Math.max(c - a, d - b) * 0.12 + 4; return [a - p, b - p, c + p, d + p]; };

    // --- scratch canvases and the spray grain --------------------------------------------------
    // (kept by size: compositing touches the whole canvas, so a small form must get a small one)
    const pool = {};
    function scratch(name, w, h) {
        const b = (v) => { let q = 64; while (q < v) q *= q >= 512 ? 1.25 : 1.5; return Math.ceil(q); }, bw = b(w), bh = b(h), key = `${name}:${bw}x${bh}`;
        let c = pool[key];
        if (!c) { const k = document.createElement('canvas'); k.width = bw; k.height = bh; c = pool[key] = k.getContext('2d', { willReadFrequently: true }); }
        c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.filter = 'none';
        c.clearRect(0, 0, bw, bh);
        return c;
    }
    // a tile whose values are evenly spread over 0..1, with dots about `cell` px wide
    const tiles = new Map(), N = 512;
    function tile(cell) {
        const key = Math.round(cell * 4) / 4;
        if (tiles.has(key)) return tiles.get(key);
        const r = Motion.rng('spray' + key), w = new Float32Array(N * N), v = new Float32Array(N * N), s = Math.max(0.45, key * 0.42), R = Math.ceil(s * 2.5), K = [];
        for (let i = -R; i <= R; i++) K.push(Math.exp(-i * i / (2 * s * s)));
        for (let i = 0; i < N * N; i++) w[i] = r();
        for (const [from, to, sx, sy] of [[w, v, 1, 0], [v, w, 0, 1]]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let q = 0; for (let i = -R; i <= R; i++) q += K[i + R] * from[((y + i * sy + N) % N) * N + ((x + i * sx + N) % N)]; to[y * N + x] = q; }
        const o = Array.from({ length: N * N }, (_, i) => i).sort((a, b) => w[a] - w[b]), out = new Float32Array(N * N);
        o.forEach((i, k) => { out[i] = k / (N * N); });
        tiles.set(key, out); return out;
    }
    function dissolve(c, w, h, amount, cell, ox, oy) {
        const im = c.getImageData(0, 0, w, h), d = im.data, T = tile(cell);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const i = (y * w + x) * 4 + 3, a = d[i] / 255; if (a <= 0 || a >= 1) continue;
            const n = T[((y + oy) & 511) * N + ((x + ox) & 511)], s = Math.max(0, Math.min(1, (a - n) / 0.22 + 0.5));
            d[i] = 255 * (a + (s - a) * amount);
        }
        c.putImageData(im, 0, 0);
    }
    // film-like tooth: a neutral grey tile laid with overlay
    const teeth = new Map();
    function tooth(cell) {
        const key = Math.round(cell * 4) / 4; if (teeth.has(key)) return teeth.get(key);
        const T = tile(key), k = document.createElement('canvas'); k.width = k.height = N; const c = k.getContext('2d'), im = c.createImageData(N, N);
        for (let i = 0; i < N * N; i++) { const v = 128 + (T[i] - 0.5) * 150; im.data.set([v, v, v, 255], i * 4); }
        c.putImageData(im, 0, 0); teeth.set(key, k); return k;
    }

    // the size of a sprayed dot belongs to the picture, not to the thing painted: set
    // PaintedLight.res = env.k once per scene, or a close-up gets coarser dots
    const unit = (sc) => root.PaintedLight.res ?? Math.max(sc, 0.6);

    // --- one form ------------------------------------------------------------------------------
    function form(g, pts, o = {}) {
        const m = g.getTransform(), sc = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1, path = shape(pts), bb = o.box ?? bounds(pts);
        const C = [[bb[0], bb[1]], [bb[2], bb[1]], [bb[2], bb[3]], [bb[0], bb[3]]].map(([x, y]) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f]);
        const x0 = Math.max(0, Math.floor(Math.min(...C.map((p) => p[0])))), y0 = Math.max(0, Math.floor(Math.min(...C.map((p) => p[1]))));
        const x1 = Math.min(g.canvas.width, Math.ceil(Math.max(...C.map((p) => p[0])))), y1 = Math.min(g.canvas.height, Math.ceil(Math.max(...C.map((p) => p[1])))), w = x1 - x0, h = y1 - y0;
        if (w <= 0 || h <= 0) return;
        const set = (c) => c.setTransform(m.a, m.b, m.c, m.d, m.e - x0, m.f - y0);
        const T = scratch('T', w, h); set(T);
        T.fillStyle = typeof o.fill === 'function' ? o.fill(T) : o.fill ?? '#888'; T.fill(path);
        for (const l of o.layers ?? []) {
            if (!l) continue;
            const U = scratch('U', w, h), b = (l.blur ?? 0) * sc; set(U);
            if (l.edge) {
                const [dx, dy] = l.edge, L = Math.hypot(dx, dy) || 1, ex = (l.blur ?? 0) * 1.5, q = (L + ex) / L;
                U.setTransform(1, 0, 0, 1, 0, 0); U.fillStyle = l.color; U.fillRect(0, 0, w, h); set(U);
                U.globalCompositeOperation = 'destination-out'; if (b > 0.2) U.filter = `blur(${b}px)`;
                U.translate(-dx * q, -dy * q); U.fillStyle = '#000'; U.fill(path); if (ex) { U.lineWidth = ex * 2; U.lineJoin = 'round'; U.strokeStyle = '#000'; U.stroke(path); }
                U.filter = 'none'; set(U);
            } else {
                if (b > 0.2) U.filter = `blur(${b}px)`;
                if (l.mass) { U.fillStyle = l.color; for (const s of (Array.isArray(l.mass[0]?.[0]) ? l.mass : [l.mass])) U.fill(shape(s)); }
                else if (l.grad) { const [ax, ay, bx, by, st] = l.grad, G = U.createLinearGradient(ax, ay, bx, by); st.forEach(([t, c]) => G.addColorStop(t, c)); U.fillStyle = G; U.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); }
                else if (l.paint) l.paint(U);
                U.filter = 'none'; U.globalAlpha = 1; set(U);
            }
            if (l.spray) dissolve(U, w, h, l.spray, (l.dot ?? 1.5) * unit(sc) * (o.dot ?? 1), x0, y0);
            U.globalCompositeOperation = 'destination-in'; U.fillStyle = '#000'; U.fill(path);
            T.setTransform(1, 0, 0, 1, 0, 0); T.globalAlpha = l.a ?? 1; T.globalCompositeOperation = l.mode ?? 'source-over'; T.drawImage(U.canvas, 0, 0, w, h, 0, 0, w, h); T.globalAlpha = 1; T.globalCompositeOperation = 'source-over'; set(T);
        }
        if (o.grain !== 0) {
            const U = scratch('U', w, h); U.fillStyle = U.createPattern(tooth(1.5 * unit(sc) * (o.dot ?? 1)), 'repeat'); U.translate(-(x0 % N), -(y0 % N)); U.fillRect(0, 0, w + N, h + N); U.setTransform(1, 0, 0, 1, 0, 0);
            U.globalCompositeOperation = 'destination-in'; U.drawImage(T.canvas, 0, 0, w, h, 0, 0, w, h);      // only where there is paint, and as much as there is
            U.clearRect(w, 0, U.canvas.width, U.canvas.height); U.clearRect(0, h, U.canvas.width, U.canvas.height);
            T.setTransform(1, 0, 0, 1, 0, 0); T.globalCompositeOperation = 'soft-light'; T.globalAlpha = o.grain ?? 0.2; T.drawImage(U.canvas, 0, 0, w, h, 0, 0, w, h);
            T.globalAlpha = 1; T.globalCompositeOperation = 'source-over';
        }
        // soft-light and friends must never add coverage: the outline is cut once more
        set(T); T.globalCompositeOperation = 'destination-in'; T.fillStyle = '#000'; T.fill(path);
        if (o.fade) { const G = T.createLinearGradient(...o.fade); G.addColorStop(0, '#0000'); G.addColorStop(1, '#000'); T.fillStyle = G; T.fillRect(bb[0], bb[1], bb[2] - bb[0], bb[3] - bb[1]); }
        T.globalCompositeOperation = 'source-over';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); if (o.soft) g.filter = `blur(${o.soft * sc}px)`; g.drawImage(T.canvas, 0, 0, w, h, x0, y0, w, h); g.restore();
    }

    // --- small tools ----------------------------------------------------------------------------
    // a line that swells and thins: seams, twigs, lashes (never a contour)
    function line(c, pts, w, col, a = 1, m = 0.4, ends = 0.05) {
        const Q = [], n = pts.length - 1, at = (i) => pts[Math.max(0, Math.min(n, i))];
        for (let i = 0; i < n; i++) for (let s = 0; s < 14; s++) { const t = s / 14, p = [at(i - 1), at(i), at(i + 1), at(i + 2)]; Q.push([0, 1].map((j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t * t * t))); }
        Q.push(pts[n].slice(0, 2));
        const L = [], R = [], K = Q.length - 1;
        for (let i = 0; i <= K; i++) { const p = Q[Math.max(0, i - 1)], q = Q[Math.min(K, i + 1)], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, t = i / K, k = w / 2 * (ends + (1 - ends) * Math.sin((t < m ? t / m : (1 - t) / (1 - m)) * Math.PI / 2)), x = -(q[1] - p[1]) / l * k, y = (q[0] - p[0]) / l * k; L.push([Q[i][0] + x, Q[i][1] + y]); R.push([Q[i][0] - x, Q[i][1] - y]); }
        c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); L.concat(R.reverse()).forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fill(); c.restore();
    }
    const dot = (c, x, y, rx, ry = rx, rot = 0, col) => { if (col) c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fill(); };
    // a pool of light: additive, soft to nothing
    function glow(c, x, y, r, col, a = 1, sy = 1, mode = 'screen') { const q = (v) => col + Math.round(255 * v).toString(16).padStart(2, '0'); c.save(); c.globalCompositeOperation = mode; c.globalAlpha *= a; c.translate(x, y); c.scale(1, sy); const G = c.createRadialGradient(0, 0, 0, 0, 0, r); for (const t of [0, 0.08, 0.18, 0.32, 0.5, 0.7, 0.86, 1]) G.addColorStop(t, q(Math.pow(1 - t, 2.4))); c.fillStyle = G; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); }
    // sprayed dots; d(x, y) in 0..1 is the density
    function spray(c, seed, box, n, col, d, r0 = 0.6, r1 = 1.8, a = 1) { const r = Motion.rng(seed); c.save(); c.globalAlpha *= a; c.fillStyle = col; c.beginPath(); for (let i = 0; i < n; i++) { const x = box[0] + r() * box[2], y = box[1] + r() * box[3], q = r(), s = r0 + (r1 - r0) * r() ** 2; if (q < d(x, y)) { c.moveTo(x + s, y); c.arc(x, y, s, 0, TAU); } } c.fill(); c.restore(); }
    const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');
    const ell = (x, y, rx, ry, rot = 0, n = 10) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, u = Math.cos(a) * rx, v = Math.sin(a) * ry; return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });

    root.PaintedLight = { trace, shape, form, line, dot, glow, spray, mix, ell, tooth, scratch };
})(window);
