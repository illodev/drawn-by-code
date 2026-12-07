// cel-anime · the background painter. Global: CelPaint. Depends on engine/core.js (Motion).
//
// A 1990s TV anime puts flat cels over backgrounds painted by hand in poster colour
// (gouache). This file is the manner of those backgrounds as reusable helpers, so that a
// set is written as a plan in metres plus a list of things to paint:
//
//   · opaque paint whose tone drifts: never a dead flat fill (area), never a smooth CSS
//     gradient (grade: a few steps with soft joins, broken by the brush);
//   · quiet brushwork: dry-brush streaks (streaks), dabs (dab), strokes (stroke);
//   · edges painted, not ruled: every polygon wobbles a little (wob), every ruled line has
//     an unsteady width, thin spots and ends that overrun (rule), with the lighter «cut-in»
//     line along top edges and the darker one in recesses (lip);
//   · light that is designed: soft cast shadows (shadow, veil), airbrushed glows (glow),
//     fluorescent tubes (tube);
//   · many small objects, each its own little painting of 3–8 strokes (item), drawn through
//     a projected box (frame) so that they sit in the set's perspective;
//   · hand lettering in katakana, a few kanji and digits drawn as strokes (letter), for
//     labels, price tags and shop signs of our own;
//   · one perspective camera (camera): eye, target, focal length → screen.
//
// Everything is seeded by the piece (a string or a number that names it), never by the
// frame. Nothing here animates: paint a set once into a sprite (Motion.sprite) and keep
// only the small life live. No grain, blur or colour cast is baked in: the film finish is
// styles/cel-anime/film.js.
const CelPaint = (() => {
    // ------------------------------------------------------------------ numbers
    const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
    const lerp = (a, b, t) => a + (b - a) * t;
    const seedOf = (s) => (typeof s === 'number' ? Math.floor(s * 7.31) : Motion.hashStr(String(s))) | 0;
    const rng = (s) => Motion.rng(seedOf(s) >>> 0);
    // integer hash → [0, 1)
    const hashI = (n) => {
        n = Math.imul(n ^ (n >>> 15), 0x2c1b3c6d);
        n = Math.imul(n ^ (n >>> 12), 0x297a2d39);
        n ^= n >>> 15;
        return (n >>> 0) / 4294967296;
    };
    const h1 = (s, i) => hashI(s ^ Math.imul(i | 0, 0x9e3779b1));
    // smooth value noise, [-1, 1]
    const n1 = (s, x) => {
        const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f);
        const a = h1(s, i), b = h1(s, i + 1);
        return (a + (b - a) * u) * 2 - 1;
    };
    const n2 = (s, x, y) => {
        const xi = Math.floor(x), yi = Math.floor(y);
        let fx = x - xi, fy = y - yi;
        fx = fx * fx * (3 - 2 * fx);
        fy = fy * fy * (3 - 2 * fy);
        const c = (i, j) => hashI(s ^ Math.imul(xi + i, 374761393) ^ Math.imul(yi + j, 668265263));
        const a = c(0, 0) + (c(1, 0) - c(0, 0)) * fx, b = c(0, 1) + (c(1, 1) - c(0, 1)) * fx;
        return (a + (b - a) * fy) * 2 - 1;
    };

    // ------------------------------------------------------------------ colour
    // Colours are '#rrggbb' or [r, g, b]; every helper takes either.
    const C = (c) => {
        if (typeof c !== 'string') return c;
        const n = parseInt(c.slice(1), 16);
        return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const css = (c, a = 1) => {
        c = C(c);
        const r = clamp(Math.round(c[0]), 0, 255), g = clamp(Math.round(c[1]), 0, 255), b = clamp(Math.round(c[2]), 0, 255);
        return a >= 1 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${Math.max(0, a).toFixed(3)})`;
    };
    const mix = (a, b, t) => {
        a = C(a);
        b = C(b);
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
    };
    const mul = (c, k) => {
        c = C(c);
        return [c[0] * k, c[1] * k, c[2] * k];
    };
    const rgb2hsl = (c) => {
        const r = c[0] / 255, g = c[1] / 255, b = c[2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
        if (d < 1e-6) return [0, 0, l];
        const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
        const h = mx === r ? ((g - b) / d + (g < b ? 6 : 0)) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
        return [h * 60, s, l];
    };
    const hsl2rgb = (h, s, l) => {
        h = ((h % 360) + 360) % 360;
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
        const f = (t) => {
            t = ((t % 1) + 1) % 1;
            return t < 1 / 6 ? p + (q - p) * 6 * t : t < 0.5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
        };
        return [f(h / 360 + 1 / 3) * 255, f(h / 360) * 255, f(h / 360 - 1 / 3) * 255];
    };
    // tone(c, dl, ds, dh): lighter/darker by dl (−1…1 of lightness), saturation × (1 + ds),
    // hue + dh degrees. Darker paint is a little more saturated, as mixed pigment is.
    const tone = (c, dl = 0, ds = 0, dh = 0) => {
        const [h, s, l] = rgb2hsl(C(c));
        return hsl2rgb(h + dh, clamp(s * (1 + ds) + (dl < 0 ? -dl * 0.12 : 0)), clamp(l + dl));
    };

    // ------------------------------------------------------------------ camera
    // One pinhole camera per view. World in metres, y up. The camera is level by default
    // (verticals stay vertical, as on a layout): `target` gives its heading only and the
    // picture is framed with the principal point (cx, cy), a shift lens. cy is the horizon.
    //   camera({ eye: [x, y, z], target: [x, y, z], f, cx, cy })      f in logical units
    //   cam.pt([x, y, z]) → [X, Y]        cam.P({ x, y, z }) → { x, y, s, depth }
    //   cam.poly(pts3) → screen polygon clipped at the near plane
    //   cam.seg(a3, b3) → [A, B] or null  cam.depth(p3), cam.dist(p3), cam.floorY(x, z)
    //   cam.ground(X, Y, y0) → the world point on the plane y = y0 under a screen point
    function camera(o) {
        const E = o.eye, F = o.f, cx = o.cx ?? 720, cy = o.cy ?? 540, near = o.near ?? 0.1;
        let f = [o.target[0] - E[0], o.level === false ? o.target[1] - E[1] : 0, o.target[2] - E[2]];
        const fl = Math.hypot(f[0], f[1], f[2]);
        f = [f[0] / fl, f[1] / fl, f[2] / fl];
        const rl = Math.hypot(f[2], f[0]);
        const r = [f[2] / rl, 0, -f[0] / rl];
        const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]];
        const cc = (p) => {
            const x = p[0] - E[0], y = p[1] - E[1], z = p[2] - E[2];
            return [x * r[0] + y * r[1] + z * r[2], x * u[0] + y * u[1] + z * u[2], x * f[0] + y * f[1] + z * f[2]];
        };
        const proj = (c) => [cx + (F * c[0]) / c[2], cy - (F * c[1]) / c[2]];
        const pt = (p) => {
            const c = cc(p);
            if (c[2] < 1e-3) c[2] = 1e-3;
            return proj(c);
        };
        const P = (p) => {
            const c = cc([p.x, p.y ?? 0, p.z]);
            return { x: cx + (F * c[0]) / c[2], y: cy - (F * c[1]) / c[2], s: F / c[2], depth: c[2] };
        };
        const depth = (p) => cc(p)[2];
        const dist = (p) => Math.hypot(p[0] - E[0], p[1] - E[1], p[2] - E[2]);
        function poly(pts3) {
            const cs = pts3.map(cc), out = [];
            for (let i = 0; i < cs.length; i++) {
                const a = cs[i], b = cs[(i + 1) % cs.length], ia = a[2] >= near, ib = b[2] >= near;
                if (ia) out.push(proj(a));
                if (ia !== ib) {
                    const t = (near - a[2]) / (b[2] - a[2]);
                    out.push(proj([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, near]));
                }
            }
            return out;
        }
        function seg(a3, b3) {
            let a = cc(a3), b = cc(b3);
            if (a[2] < near && b[2] < near) return null;
            if (a[2] < near) a = [a[0] + (b[0] - a[0]) * ((near - a[2]) / (b[2] - a[2])), a[1] + (b[1] - a[1]) * ((near - a[2]) / (b[2] - a[2])), near];
            if (b[2] < near) b = [b[0] + (a[0] - b[0]) * ((near - b[2]) / (a[2] - b[2])), b[1] + (a[1] - b[1]) * ((near - b[2]) / (a[2] - b[2])), near];
            return [proj(a), proj(b)];
        }
        const ground = (X, Y, y0 = 0) => {
            // ray through the screen point, in world space
            const d = [(X - cx) / F, -(Y - cy) / F, 1];
            const w = [d[0] * r[0] + d[1] * u[0] + d[2] * f[0], d[0] * r[1] + d[1] * u[1] + d[2] * f[1], d[0] * r[2] + d[1] * u[2] + d[2] * f[2]];
            const t = (y0 - E[1]) / w[1];
            return [E[0] + w[0] * t, y0, E[2] + w[2] * t];
        };
        return { eye: E, fwd: f, right: r, up: u, F, cx, cy, horizon: cy, near, pt, P, cc, depth, dist, poly, seg, ground, floorY: (x, z) => pt([x, 0, z])[1], scaleAt: (p) => F / Math.max(1e-3, depth(p)) };
    }

    // A small box in the world, as a frame for painting something in it: o is its
    // front-bottom-left corner, U (along its width), V (up) and W (into its depth) its
    // edges in metres. F.p(u, v, w) → screen point (0…1 on each edge; trilinear between the
    // eight projected corners, exact enough for anything small). F.vis says which faces look
    // at the camera; F.hpx / F.wpx are its height and width on screen in logical units.
    function frame(cam, o, U, V, W) {
        const k = [];
        for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) for (let l = 0; l < 2; l++) k.push(cam.pt([o[0] + i * U[0] + j * V[0] + l * W[0], o[1] + i * U[1] + j * V[1] + l * W[1], o[2] + i * U[2] + j * V[2] + l * W[2]]));
        const p = (u, v, w = 0) => {
            const a = (1 - u) * (1 - v) * (1 - w), b = (1 - u) * (1 - v) * w, c = (1 - u) * v * (1 - w), d = (1 - u) * v * w;
            const e = u * (1 - v) * (1 - w), f = u * (1 - v) * w, g = u * v * (1 - w), h = u * v * w;
            return [a * k[0][0] + b * k[1][0] + c * k[2][0] + d * k[3][0] + e * k[4][0] + f * k[5][0] + g * k[6][0] + h * k[7][0],
                a * k[0][1] + b * k[1][1] + c * k[2][1] + d * k[3][1] + e * k[4][1] + f * k[5][1] + g * k[6][1] + h * k[7][1]];
        };
        const E = cam.eye, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
        const rel = [E[0] - o[0], E[1] - o[1], E[2] - o[2]];
        const vis = {
            front: dot(rel, W) < 0, back: dot(rel, W) > dot(W, W),
            left: dot(rel, U) < 0, right: dot(rel, U) > dot(U, U),
            bottom: dot(rel, V) < 0, top: dot(rel, V) > dot(V, V),
        };
        const a = p(0.5, 0, 0), b = p(0.5, 1, 0), c0 = p(0, 0.5, 0), c1 = p(1, 0.5, 0);
        return { p, vis, hpx: Math.hypot(b[0] - a[0], b[1] - a[1]), wpx: Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), depth: cam.depth([o[0] + (U[0] + V[0] + W[0]) / 2, o[1] + (U[1] + V[1] + W[1]) / 2, o[2] + (U[2] + V[2] + W[2]) / 2]) };
    }

    // ------------------------------------------------------------------ paths
    const path = (g, pts, closed = true) => {
        g.beginPath();
        g.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
        if (closed) g.closePath();
    };
    const bbox = (pts) => {
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
        for (const p of pts) {
            if (p[0] < x0) x0 = p[0];
            if (p[0] > x1) x1 = p[0];
            if (p[1] < y0) y0 = p[1];
            if (p[1] > y1) y1 = p[1];
        }
        return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    };
    // A hand never rules a clean edge: every edge of the polygon wavers by ±amp (logical
    // units), slowly, and returns to its corners. Closed unless closed === false.
    function wob(pts, seed, amp = 0.6, step = 16, closed = true) {
        if (amp <= 0) return pts;
        const s = seedOf(seed), out = [], n0 = pts.length, last = closed ? n0 : n0 - 1;
        for (let i = 0; i < n0; i++) {
            const a = pts[i];
            out.push(a);
            if (i >= last) break;
            const b = pts[(i + 1) % n0], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = Math.floor(L / step);
            if (n < 2) continue;
            const nx = -dy / L, ny = dx / L, ph = h1(s, i * 7919 + 3) * 97;
            for (let j = 1; j < n; j++) {
                const u = j / n, env = Math.min(1, Math.min(u, 1 - u) * 5);
                const d = (n1(s + i * 31, ph + (u * L) / (step * 2.6)) + 0.35 * n1(s + i * 17 + 5, ph + (u * L) / (step * 0.9))) * amp * env;
                out.push([a[0] + dx * u + nx * d, a[1] + dy * u + ny * d]);
            }
        }
        return out;
    }
    // the part of the logical plane the canvas shows (so that a wall that runs far off the
    // frame keeps its brushwork inside the frame)
    const seen = (g, bb) => {
        const m = g.getTransform(), x0 = -m.e / m.a, y0 = -m.f / m.d, x1 = x0 + g.canvas.width / m.a, y1 = y0 + g.canvas.height / m.d;
        const x = Math.max(bb.x, x0 - 20), y = Math.max(bb.y, y0 - 20);
        return { x, y, w: Math.max(0, Math.min(bb.x + bb.w, x1 + 20) - x), h: Math.max(0, Math.min(bb.y + bb.h, y1 + 20) - y) };
    };
    // points of an ellipse, for small round things
    const oval = (cx, cy, rx, ry, n = 14, rot = 0) => Array.from({ length: n }, (_, i) => {
        const a = (i / n) * Math.PI * 2, x = Math.cos(a) * rx, y = Math.sin(a) * ry;
        return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)];
    });
    // convex hull (monotone chain), for the silhouette of a turned solid
    function hull(pts) {
        const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
        const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lo = [], up = [];
        for (const q of p) {
            while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
            lo.push(q);
        }
        for (let i = p.length - 1; i >= 0; i--) {
            const q = p[i];
            while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop();
            up.push(q);
        }
        return lo.slice(0, -1).concat(up.slice(0, -1));
    }

    // ------------------------------------------------------------------ brushwork
    // Dry-brush streaks inside a box (call it inside a clip): each streak is a small bundle
    // of bristle lines of one slightly different tone, with ragged ends.
    //   o: { seed, col, n, len, w, dir (radians), spread, dv (tone drift ±), a (alpha), cols }
    function streaks(g, box, o) {
        const r = rng(o.seed ?? 'streaks'), n = o.n ?? 40, len = o.len ?? 90, w = o.w ?? 5, dir = o.dir ?? 0, sp = o.spread ?? 0.06, dv = o.dv ?? 0.03, al = o.a ?? 0.35;
        g.lineCap = 'butt';
        for (let i = 0; i < n; i++) {
            const x = box.x + r() * box.w, y = box.y + r() * box.h, a = dir + (r() - 0.5) * 2 * sp, L = len * (0.35 + r() * 0.9), ww = w * (0.4 + r() * 0.9);
            const c = o.cols ? o.cols(x, y, r) : tone(o.col, (r() - 0.5) * 2 * dv, 0, (r() - 0.5) * 6);
            const ca = Math.cos(a), sa = Math.sin(a), m = 2 + Math.floor(r() * 3), bend = (r() - 0.5) * L * 0.04;
            g.strokeStyle = css(c, al * (0.45 + r() * 0.55));
            for (let j = 0; j < m; j++) {
                const off = (j / Math.max(1, m - 1) - 0.5) * ww + (r() - 0.5), s0 = -L / 2 + r() * L * 0.18, s1 = L / 2 - r() * L * 0.18;
                g.lineWidth = Math.max(0.5, (ww / m) * (0.5 + r() * 0.8));
                g.beginPath();
                g.moveTo(x + ca * s0 - sa * off, y + sa * s0 + ca * off);
                g.quadraticCurveTo(x - sa * (off + bend), y + ca * (off + bend), x + ca * s1 - sa * off, y + sa * s1 + ca * off);
                g.stroke();
            }
        }
    }
    // Soft patches of a slightly different tone (call inside a clip): the drift of a wash.
    function blotch(g, box, o) {
        const r = rng(o.seed ?? 'blotch'), n = o.n ?? 6, dv = o.dv ?? 0.035, dir = o.dir ?? 0, R0 = o.r ?? Math.sqrt(box.w * box.h) * 0.22;
        for (let i = 0; i < n; i++) {
            const x = box.x + r() * box.w, y = box.y + r() * box.h, R = clamp(R0 * (0.5 + r()), 6, 260);
            const c = tone(o.col, (r() - 0.5) * 2 * dv, 0, (r() - 0.5) * 8), a = (o.a ?? 0.55) * (0.5 + r() * 0.5);
            const grd = g.createRadialGradient(0, 0, 0, 0, 0, R);
            grd.addColorStop(0, css(c, a));
            grd.addColorStop(0.55, css(c, a * 0.55));
            grd.addColorStop(1, css(c, 0));
            g.save();
            g.translate(x, y);
            g.rotate(dir + (r() - 0.5) * 0.5);
            g.scale(1.5 + r(), 0.6 + r() * 0.3);
            g.fillStyle = grd;
            g.fillRect(-R, -R, 2 * R, 2 * R);
            g.restore();
        }
    }
    // An area of opaque paint: a wobbled polygon filled with its colour, then (when it is
    // big enough to show) drifted with soft patches and dragged over with the brush.
    //   o: { seed, wob, step, drift (tone ±, default 0.03), dir (brush direction, radians),
    //        streak (density × , 0 = none), len, bw (brush width), flat, alpha }
    function area(g, pts, col, o = {}) {
        if (pts.length < 3) return pts;
        col = C(col);
        const seed = o.seed ?? 'area', P = wob(pts, seed, o.wob ?? 0.6, o.step ?? 18);
        path(g, P);
        g.fillStyle = css(col, o.alpha ?? 1);
        g.fill();
        const bb = seen(g, bbox(P)), A = bb.w * bb.h;
        if (o.flat || A < 700) return P;
        g.save();
        g.clip();
        const drift = o.drift ?? 0.03, dir = o.dir ?? 0;
        blotch(g, bb, { seed: seed + '/b', col, n: Math.round(clamp(A / 14000, 2, 26)), dv: drift, dir });
        const sd = o.streak ?? 1;
        if (sd > 0) streaks(g, bb, { seed: seed + '/s', col, n: Math.round(clamp(A / 2600, 3, 260) * sd), len: o.len ?? clamp(Math.sqrt(A) * 0.4, 14, 150), w: o.bw ?? clamp(Math.sqrt(A) * 0.03, 2, 7), dir, dv: drift * 0.9, a: 0.32 });
        g.restore();
        return P;
    }
    // A stepped gradient between two screen points: plateaus of each colour with short soft
    // joins (join = the share of a step given to the blend). Colours may carry alpha as a
    // fourth component. The canvas gradient only lays the bed; grade() breaks it up.
    function stepGrad(g, a, b, cols, join = 0.4) {
        const grd = g.createLinearGradient(a[0], a[1], b[0], b[1]), n = cols.length;
        for (let i = 0; i < n; i++) {
            const c = C(cols[i]), al = c[3] ?? 1, u0 = i / n, u1 = (i + 1) / n, e = (join * 0.5) / n;
            grd.addColorStop(clamp(i === 0 ? 0 : u0 + e), css(c, al));
            grd.addColorStop(clamp(i === n - 1 ? 1 : u1 - e), css(c, al));
        }
        return grd;
    }
    // A brush-laid gradation: the polygon is graded from a to b (screen points) through
    // `cols` in steps, and strokes of the neighbouring tones are dragged across the joins.
    //   o: { seed, wob, join, dir (default: along the bands), streak, len, bw, drift, flat }
    function grade(g, pts, a, b, cols, o = {}) {
        if (pts.length < 3) return pts;
        cols = cols.map(C);
        const seed = o.seed ?? 'grade', P = wob(pts, seed, o.wob ?? 0.6, o.step ?? 18);
        path(g, P);
        g.fillStyle = stepGrad(g, a, b, cols, o.join ?? 0.45);
        g.fill();
        const bb = seen(g, bbox(P)), A = bb.w * bb.h;
        if (o.flat || A < 700) return P;
        const ax = b[0] - a[0], ay = b[1] - a[1], al2 = ax * ax + ay * ay, n = cols.length;
        const at = (x, y, r) => {
            const u = clamp(((x - a[0]) * ax + (y - a[1]) * ay) / al2 + (r() - 0.5) * (0.9 / n), 0, 0.9999) * n, i = Math.floor(u);
            return tone(cols[i], (r() - 0.5) * 2 * (o.drift ?? 0.02));
        };
        g.save();
        g.clip();
        const dir = o.dir ?? Math.atan2(ay, ax) + Math.PI / 2, sd = o.streak ?? 1;
        if (sd > 0) streaks(g, bb, { seed: seed + '/s', cols: at, n: Math.round(clamp(A / 1700, 4, 420) * sd), len: o.len ?? clamp(Math.sqrt(A) * 0.45, 16, 170), w: o.bw ?? clamp(Math.sqrt(A) * 0.035, 2, 8), dir, a: o.sa ?? 0.4 });
        g.restore();
        return P;
    }
    // A glaze: one colour whose alpha runs from a0 at a to a1 at b. For the shadow under a
    // shelf lip, the darkening towards a corner, a spill of light.
    function veil(g, pts, a, b, col, a0, a1, o = {}) {
        if (pts.length < 3) return;
        const grd = g.createLinearGradient(a[0], a[1], b[0], b[1]);
        grd.addColorStop(0, css(col, a0));
        if (o.mid !== undefined) grd.addColorStop(o.midAt ?? 0.5, css(col, o.mid));
        grd.addColorStop(1, css(col, a1));
        const op = g.globalCompositeOperation;
        if (o.op) g.globalCompositeOperation = o.op;
        path(g, o.wob ? wob(pts, o.seed ?? 'veil', o.wob, 14) : pts);
        g.fillStyle = grd;
        g.fill();
        g.globalCompositeOperation = op;
    }
    // A line ruled with a brush against a stick: its width breathes, it wavers a hair, it
    // has thin spots where the paint ran out, and it overruns its ends a little.
    //   o: { seed, alpha, wob, over, dry (0…1 share of thin spots), taper }
    function rule(g, a, b, col, w = 1, o = {}) {
        let dx = b[0] - a[0], dy = b[1] - a[1];
        const L = Math.hypot(dx, dy);
        if (!(L > 0.4)) return;
        dx /= L;
        dy /= L;
        const s = seedOf(o.seed ?? Math.round(a[0] * 13 + a[1] * 71 + b[0] * 29 + b[1] * 7)), over = o.over ?? Math.min(2.2, L * 0.03);
        const n = Math.max(2, Math.ceil(L / 6)), nx = -dy, ny = dx, wa = o.wob ?? Math.min(0.6, 0.18 + w * 0.16), dry = o.dry ?? 0.12, ph = h1(s, 11) * 50;
        const le = [], ri = [];
        for (let i = 0; i <= n; i++) {
            const u = i / n, d = -over + (L + 2 * over) * u;
            const off = n1(s, ph + d / 42) * wa + n1(s + 5, ph + d / 11) * wa * 0.35;
            let ww = w * (0.74 + 0.42 * (n1(s + 9, ph + d / 19) * 0.5 + 0.5));
            if (o.taper !== false) ww *= Math.min(1, 0.45 + u * 9, 0.45 + (1 - u) * 9);
            if (dry > 0 && n1(s + 3, ph + d / 13) * 0.5 + 0.5 > 1 - dry) ww *= 0.35;
            const x = a[0] + dx * d + nx * off, y = a[1] + dy * d + ny * off;
            le.push([x + (nx * ww) / 2, y + (ny * ww) / 2]);
            ri.push([x - (nx * ww) / 2, y - (ny * ww) / 2]);
        }
        path(g, le.concat(ri.reverse()));
        g.fillStyle = css(col, o.alpha ?? 1);
        g.fill();
    }
    // The cut-in pair along an edge: a light line on the lit side (dy < 0 puts it above the
    // edge a→b) and, if `dark` is given, a dark one on the other.
    //   o: { light, dark, w, off (distance from the edge), alpha, seed }
    function lip(g, a, b, o = {}) {
        const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w = o.w ?? 1.2, off = o.off ?? w * 0.6;
        const sh = (p, d) => [p[0] + nx * d, p[1] + ny * d];
        if (o.dark) rule(g, sh(a, off), sh(b, off), o.dark, w * (o.dw ?? 1), { seed: o.seed, alpha: o.da ?? o.alpha ?? 0.8, dry: 0.08 });
        if (o.light) rule(g, sh(a, -off), sh(b, -off), o.light, w, { seed: (o.seed ?? 0) + 1, alpha: o.alpha ?? 0.9, dry: o.dry ?? 0.2 });
    }
    // One brush stroke along a polyline: pressed down, drawn, lifted (the width swells from
    // `t0` of w to w and thins to `t1` of w), with an uneven edge.
    //   o: { alpha, t0, t1, seed, bristle (tone of 2–3 hairs laid inside) }
    function stroke(g, pts, w, col, o = {}) {
        // resample
        const d = [0];
        for (let i = 1; i < pts.length; i++) d.push(d[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
        const L = d[d.length - 1];
        if (!(L > 0.3)) return;
        const n = Math.max(3, Math.ceil(L / 5)), s = seedOf(o.seed ?? Math.round(pts[0][0] * 17 + pts[0][1] * 5 + L * 3)), t0 = o.t0 ?? 0.6, t1 = o.t1 ?? 0.25;
        const at = (q) => {
            let i = 1;
            while (i < d.length - 1 && d[i] < q) i++;
            const u = (q - d[i - 1]) / Math.max(1e-6, d[i] - d[i - 1]);
            return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * u, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * u];
        };
        const le = [], ri = [], mid = [];
        for (let i = 0; i <= n; i++) {
            const u = i / n, p = at(u * L), q = at(Math.min(L, u * L + 0.6)), q0 = at(Math.max(0, u * L - 0.6));
            let tx = q[0] - q0[0], ty = q[1] - q0[1];
            const tl = Math.hypot(tx, ty) || 1;
            tx /= tl;
            ty /= tl;
            const prof = Math.min(1, t0 + (1 - t0) * u * 6, t1 + (1 - t1) * (1 - u) * 4);
            const ww = w * prof * (0.86 + 0.28 * (n1(s, u * L / 9) * 0.5 + 0.5));
            le.push([p[0] - (ty * ww) / 2, p[1] + (tx * ww) / 2]);
            ri.push([p[0] + (ty * ww) / 2, p[1] - (tx * ww) / 2]);
            mid.push([p, tx, ty, ww]);
        }
        path(g, le.concat(ri.reverse()));
        g.fillStyle = css(col, o.alpha ?? 1);
        g.fill();
        if (o.bristle !== undefined && w > 3) {
            g.lineCap = 'butt';
            for (let j = 0; j < 3; j++) {
                const off = (h1(s, j + 40) - 0.5) * 0.7, i0 = Math.floor(h1(s, j + 50) * n * 0.3), i1 = n - Math.floor(h1(s, j + 60) * n * 0.3);
                g.strokeStyle = css(tone(col, o.bristle * (j % 2 ? 1 : -1)), 0.5);
                g.lineWidth = Math.max(0.5, w * 0.12);
                g.beginPath();
                for (let i = i0; i <= i1; i++) {
                    const [p, tx, ty, ww] = mid[i], x = p[0] - ty * ww * off, y = p[1] + tx * ww * off;
                    if (i === i0) g.moveTo(x, y);
                    else g.lineTo(x, y);
                }
                g.stroke();
            }
        }
    }
    // A dab: one touch of the brush, an uneven lozenge.
    function dab(g, x, y, w, h, rot, col, o = {}) {
        const s = seedOf(o.seed ?? Math.round(x * 31 + y * 17 + w * 5)), n = 9, pts = [];
        for (let i = 0; i < n; i++) {
            const a = (i / n) * Math.PI * 2, k = 0.82 + 0.3 * h1(s, i), px = (Math.cos(a) * w * k) / 2, py = (Math.sin(a) * h * k) / 2;
            pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]);
        }
        g.beginPath();
        for (let i = 0; i < n; i++) {
            const p = pts[i], q = pts[(i + 1) % n], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
            if (i === 0) g.moveTo(m[0], m[1]);
            const r2 = pts[(i + 2) % n];
            g.quadraticCurveTo(q[0], q[1], (q[0] + r2[0]) / 2, (q[1] + r2[1]) / 2);
        }
        g.closePath();
        g.fillStyle = css(col, o.alpha ?? 1);
        g.fill();
    }

    // ------------------------------------------------------------------ light
    // Paint `fn(gg)` on a spare canvas and lay it back blurred by `blur` logical units: the
    // soft edge of an airbrush. o: { alpha, op }. Costs a full-canvas blur: for static
    // paintings only.
    const spare = [];
    let spareDepth = 0;
    function soft(g, blur, fn, o = {}) {
        const c = g.canvas, m = g.getTransform();
        let t = spare[spareDepth];
        if (!t) t = spare[spareDepth] = document.createElement('canvas');
        if (t.width !== c.width || t.height !== c.height) {
            t.width = c.width;
            t.height = c.height;
        }
        const tg = t.getContext('2d');
        tg.setTransform(1, 0, 0, 1, 0, 0);
        tg.clearRect(0, 0, t.width, t.height);
        tg.setTransform(m);
        spareDepth++;
        tg.save();
        fn(tg);
        tg.restore();
        spareDepth--;
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        if (blur > 0) g.filter = `blur(${(blur * Math.hypot(m.a, m.b)).toFixed(2)}px)`;
        g.globalAlpha = o.alpha ?? 1;
        if (o.op) g.globalCompositeOperation = o.op;
        g.drawImage(t, 0, 0);
        g.restore();
    }
    /**
     * Gouache: what a background painter's brush does to small detail, measured against the
     * genre's painted backgrounds (a shelf of goods is dabs of their colours with a lighter
     * stroke for a label, not legible print). An edge-keeping smoothing of everything painted
     * so far on g's canvas, a weighted Kuwahara filter: each pixel takes the mean of the four
     * (r+1)² squares that have it at a corner, each weighted by how flat it is
     * (1 / (variance + eps)^q). An edge between two flat areas stays sharp; lettering,
     * hatching and pin-sized marks turn into dabs of their own colour. r is in logical units
     * (the canvas's scale makes it pixels): 1, which softens a painting's pixel-sized edges
     * and keeps its small things (radius 3 at 1440 turned a shop's spines and a sign's small
     * print into noise: «the filter is so strong it has wiped out a lot of small detail»).
     * For a cached painting only (it reads back the whole canvas), and never for the cels:
     * the characters keep their crisp line, as cels on a painted background did.
     */
    function gouache(g, r = 1, o = {}) {
        const c = g.canvas, w = c.width, h = c.height, m = g.getTransform(), R = Math.max(1, Math.round(r * Math.hypot(m.a, m.b))), k = R + 1, kk = k * k, q = o.q ?? 4, eps = o.eps ?? 1e-4, n = w * h;
        const d = g.getImageData(0, 0, w, h), px = d.data, ch = Array.from({ length: 6 }, () => new Float32Array(n)), tmp = new Float32Array(n);
        // premultiplied colour, alpha, luma and its square
        for (let i = 0, p = 0; i < n; i++, p += 4) {
            const a = px[p + 3] / 255, r_ = (px[p] / 255) * a, g_ = (px[p + 1] / 255) * a, b_ = (px[p + 2] / 255) * a, L = 0.299 * r_ + 0.587 * g_ + 0.114 * b_;
            ch[0][i] = r_; ch[1][i] = g_; ch[2][i] = b_; ch[3][i] = a; ch[4][i] = L; ch[5][i] = L * L;
        }
        // each channel in place becomes the mean of the k × k square whose top-left corner is the pixel
        const box = (src) => {
            for (let y = 0; y < h; y++) {
                const o0 = y * w;
                let sum = 0;
                for (let x = 0; x < k; x++) sum += src[o0 + Math.min(w - 1, x)];
                for (let x = 0; x < w; x++) { tmp[o0 + x] = sum; sum += src[o0 + Math.min(w - 1, x + k)] - src[o0 + x]; }
            }
            for (let x = 0; x < w; x++) {
                let sum = 0;
                for (let y = 0; y < k; y++) sum += tmp[Math.min(h - 1, y) * w + x];
                for (let y = 0; y < h; y++) { src[y * w + x] = sum / kk; sum += tmp[Math.min(h - 1, y + k) * w + x] - tmp[y * w + x]; }
            }
        };
        ch.forEach(box);
        const [cr, cg, cb, ca, cl, cl2] = ch;
        for (let y = 0; y < h; y++) {
            const ys = [Math.max(0, y - R) * w, y * w];
            for (let x = 0; x < w; x++) {
                const xs0 = Math.max(0, x - R);
                let sw = 0, sr = 0, sg = 0, sb = 0, sa = 0;
                for (let yi = 0; yi < 2; yi++) for (let xi = 0; xi < 2; xi++) {
                    const j = ys[yi] + (xi ? x : xs0), v = Math.max(0, cl2[j] - cl[j] * cl[j]), wt = 1 / (v + eps) ** q;
                    sw += wt; sr += cr[j] * wt; sg += cg[j] * wt; sb += cb[j] * wt; sa += ca[j] * wt;
                }
                const p = (y * w + x) * 4, a = sa / sw;
                if (a <= 0.0005) { px[p + 3] = 0; continue; }
                px[p] = Math.round((255 * sr) / sw / a); px[p + 1] = Math.round((255 * sg) / sw / a); px[p + 2] = Math.round((255 * sb) / sw / a); px[p + 3] = Math.round(255 * a);
            }
        }
        g.putImageData(d, 0, 0);
    }
    // A cast shadow with a soft edge.
    const shadow = (g, pts, col, alpha = 0.3, blur = 6, o = {}) => soft(g, blur, (gg) => {
        path(gg, pts);
        gg.fillStyle = css(col);
        gg.fill();
    }, { alpha, op: o.op ?? 'multiply' });
    // An airbrushed glow: an ellipse of light that falls off to nothing. op 'screen' adds
    // light; 'source-over' lays a haze; 'multiply' with a dark colour is a soft shade.
    function glow(g, x, y, rx, ry, col, a = 0.5, op = 'screen', rot = 0) {
        const grd = g.createRadialGradient(0, 0, 0, 0, 0, 1);
        grd.addColorStop(0, css(col, a));
        grd.addColorStop(0.35, css(col, a * 0.62));
        grd.addColorStop(0.7, css(col, a * 0.2));
        grd.addColorStop(1, css(col, 0));
        g.save();
        g.globalCompositeOperation = op;
        g.translate(x, y);
        g.rotate(rot);
        g.scale(rx, ry);
        g.fillStyle = grd;
        g.fillRect(-1, -1, 2, 2);
        g.restore();
    }
    // A bare fluorescent tube between two screen points, w thick on screen: a halo, the
    // glass, a hotter core, the two dark end caps. o: { col, halo, on (0…1), caps }
    function tube(g, a, b, w, o = {}) {
        const on = o.on ?? 1, col = o.col ?? '#f4fbef', hc = o.halo ?? '#d8f3df', L = Math.hypot(b[0] - a[0], b[1] - a[1]), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        if (on > 0.02) {
            glow(g, mx, my, L * 0.62 + w * 7, w * 9 + L * 0.05, hc, 0.34 * on, 'screen', ang);
            glow(g, mx, my, L * 0.54 + w * 2, w * 3.2, col, 0.6 * on, 'screen', ang);
        }
        rule(g, a, b, mix('#9aa79c', col, on), w, { seed: o.seed, wob: 0.15, dry: 0, over: 0, taper: false });
        if (on > 0.02) rule(g, [a[0] + (b[0] - a[0]) * 0.04, a[1] + (b[1] - a[1]) * 0.04], [a[0] + (b[0] - a[0]) * 0.96, a[1] + (b[1] - a[1]) * 0.96], '#ffffff', w * 0.45, { seed: (o.seed ?? 1) + 2, wob: 0.1, dry: 0.2, over: 0, alpha: 0.85 * on });
        if (o.caps !== false && w > 1.4) for (const [p, q] of [[a, b], [b, a]]) {
            const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
            rule(g, [p[0] - ux * w * 0.5, p[1] - uy * w * 0.5], [p[0] + ux * w * 0.5, p[1] + uy * w * 0.5], '#8c958c', w * 1.15, { wob: 0, dry: 0, over: 0, taper: false });
        }
    }
    // The tooth of the paint over a finished painting: a slow mottle of lighter and darker
    // (soft-light, so colour is kept) with a faint drag along `dir` (0 = horizontal). It is
    // the drift of the pigment, not film grain. o: { amp (0…127, default 20), alpha, q }
    function mottle(g, seed, o = {}) {
        const c = g.canvas, q = o.q ?? 3, w = Math.ceil(c.width / q), h = Math.ceil(c.height / q), s = seedOf(seed), amp = o.amp ?? 20;
        const t = document.createElement('canvas');
        t.width = w;
        t.height = h;
        const tg = t.getContext('2d'), im = tg.createImageData(w, h), d = im.data, k = (o.k ?? c.width / 1440) / q;
        for (let y = 0, i = 0; y < h; y++) {
            for (let x = 0; x < w; x++, i += 4) {
                const X = x / k, Y = y / k;
                const v = n2(s, X / 190, Y / 150) * 0.5 + n2(s + 1, X / 52, Y / 40) * 0.3 + n2(s + 2, X / 110, Y / 6) * 0.14 + n2(s + 3, X / 7, Y / 120) * 0.08;
                const gcol = clamp(128 + v * amp * 2, 0, 255);
                d[i] = d[i + 1] = d[i + 2] = gcol;
                d[i + 3] = 255;
            }
        }
        tg.putImageData(im, 0, 0);
        g.save();
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.globalCompositeOperation = 'soft-light';
        g.globalAlpha = o.alpha ?? 1;
        g.imageSmoothingEnabled = true;
        g.imageSmoothingQuality = 'high';
        g.drawImage(t, 0, 0, c.width, c.height);
        g.restore();
    }

    // ------------------------------------------------------------------ lettering
    // Katakana, a few kanji and digits as strokes in a 100 × 100 cell (y down), so that a
    // label or a sign is lettered by hand in any perspective. Voiced kana are built from
    // their base (ガ = カ + ゛) and small kana are their base at 0.68.
    const GL = {
        ア: '15,22 86,22 62,46|50,38 48,62 39,79 24,93', イ: '75,10 50,38 15,60|52,38 52,95', ウ: '50,8 50,26|18,28 18,52|18,28 82,28 76,60 58,82 35,95',
        エ: '25,25 75,25|50,25 50,80|12,80 88,80', オ: '12,32 88,32|60,10 60,88 48,82|58,34 38,60 12,80', カ: '12,30 82,30 80,75 74,92 62,86|48,10 46,50 36,75 16,95',
        キ: '20,30 80,24|12,58 88,50|42,8 58,95', ク: '42,10 32,32 15,52|40,24 82,24 74,55 56,80 30,96', ケ: '35,10 28,30 12,52|32,32 90,32|65,32 62,62 50,82 32,96',
        コ: '18,25 82,25 82,82|15,82 84,82', サ: '10,35 90,35|34,12 34,60|68,10 68,55 60,78 40,96', シ: '18,20 34,30|12,46 28,56|20,90 55,80 88,42',
        ス: '20,22 78,22 56,60 15,94|54,60 88,94', セ: '10,42 86,30 70,56|36,12 36,76 44,86 86,86', ソ: '20,20 32,44|82,16 74,54 56,80 30,96',
        タ: '42,10 32,32 15,52|40,24 82,24 74,55 56,80 30,96|36,46 66,66', チ: '76,12 24,24|10,50 90,50|52,22 52,50 46,76 28,96', ツ: '16,24 26,46|44,20 52,42|84,18 76,54 58,80 30,96',
        テ: '24,18 76,18|10,44 90,44|52,44 48,70 30,96', ト: '34,10 34,95|34,40 78,64', ナ: '10,38 90,38|52,10 52,50 44,76 24,96',
        ニ: '24,28 76,28|10,80 90,80', ヌ: '20,22 78,22 60,60 20,94|34,46 84,88', ネ: '50,8 50,22|20,28 76,28 46,56 12,74|50,54 50,96|56,56 88,74',
        ノ: '78,14 68,50 50,78 20,96', ハ: '36,26 30,56 12,88|60,24 72,54 90,88', ヒ: '24,14 24,78 32,86 84,86|80,32 24,46',
        フ: '16,22 84,22 74,56 56,82 28,96', ヘ: '10,64 38,32 90,76', ホ: '10,34 90,34|50,10 50,92 42,86|32,52 14,80|68,52 86,80',
        マ: '14,24 86,24 50,64|36,52 62,84', ミ: '28,16 70,28|26,44 66,56|20,72 76,90', ム: '46,12 16,80 82,74|64,52 86,92',
        メ: '76,14 56,56 20,94|30,36 78,80', モ: '22,22 78,22|10,50 90,50|44,22 44,80 52,88 86,88', ヤ: '10,42 86,30 70,56|38,10 56,96',
        ユ: '24,30 68,30 64,80|10,80 90,80', ヨ: '20,20 80,20 80,86|24,52 80,52|18,86 80,86', ラ: '26,16 74,16|14,40 86,40 76,66 58,86 30,98',
        リ: '28,16 28,62|72,12 72,56 62,80 40,98', ル: '32,18 32,60 12,92|58,12 58,90 90,62', レ: '26,12 26,90 88,50',
        ロ: '18,24 18,86|18,24 82,24 82,86|18,86 82,86', ワ: '18,22 18,48|18,22 82,22 76,56 58,82 30,98', ン: '18,22 36,36|20,92 56,82 88,44', ー: '10,50 90,50',
        円: '16,18 16,94|16,18 84,18 84,90 74,86|50,18 50,56|16,56 84,56', 本: '10,30 90,30|50,8 50,96|48,32 34,60 10,82|52,32 66,60 90,82|32,72 68,72',
        日: '24,12 24,92|24,12 76,12 76,92|24,52 76,52|24,92 76,92', 大: '10,36 90,36|50,10 48,44 36,70 12,94|52,40 66,70 90,94',
        新: '28,6 28,16|10,19 48,19|18,26 22,36|40,25 35,36|6,40 50,40|8,58 48,58|28,42 28,96|26,60 6,82|30,60 48,76|90,10 62,20|62,20 62,56 54,94|62,44 96,44|80,44 80,96',
        発: '20,12 40,12 10,36|26,22 34,30|58,10 72,26 92,36|78,8 66,22|88,14 80,24|26,46 74,46|10,62 90,62|38,62 34,80 14,96|62,62 62,88 70,94 90,94 90,84',
        売: '16,20 84,20|50,6 50,36|28,36 72,36|12,48 10,62|12,50 88,50 84,62|38,60 34,80 14,96|62,60 62,88 70,94 90,94 90,84',
        // a few plain kanji for shop signs (a family name, a trade in one sign)
        山: '50,8 50,84|14,38 14,84 86,84 86,38', 川: '24,12 24,58 12,92|50,20 50,84|80,10 80,94', 田: '16,16 16,88|16,16 84,16 84,88|16,52 84,52|50,16 50,88|16,88 84,88',
        中: '18,30 18,64|18,30 82,30 82,64|18,64 82,64|50,6 50,96', 小: '50,8 50,88 38,80|28,38 12,72|72,38 88,72', 上: '50,10 50,84|50,44 82,44|10,84 90,84',
        米: '28,14 38,32|72,14 62,32|10,46 90,46|50,8 50,94|48,48 14,88|52,48 86,88', 肉: '14,22 14,94|14,22 86,22 86,90 76,84|50,6 50,22|50,26 34,46|50,30 68,48|50,54 28,80|50,58 72,80',
        古: '10,30 90,30|50,8 50,54|24,54 24,90|24,54 76,54 76,90|24,90 76,90', 店: '50,4 50,16|12,16 90,16|16,16 16,60 8,94|56,24 56,52|56,38 84,38|34,56 34,90|34,56 82,56 82,90|34,90 82,90',
        酒: '12,14 22,24|8,38 18,48|8,92 22,66|30,16 92,16|36,34 36,90|36,34 88,34 88,90|36,90 88,90|54,16 54,56|72,16 72,56|36,68 88,68',
        花: '10,20 90,20|32,8 32,32|68,8 68,32|34,40 14,66|24,54 24,94|80,42 52,62|56,36 56,84 64,92 88,92 90,80', 茶: '10,18 90,18|32,6 32,30|68,6 68,30|50,30 12,58|50,30 88,58|26,62 74,62|50,50 50,94 42,88|34,72 20,90|66,72 82,90',
        屋: '20,8 84,8 84,26 20,26|20,8 20,52 8,92|30,40 88,40|58,42 38,58 82,56|72,48 84,62|58,62 58,90|36,74 84,74|26,92 92,92',
        丸: '34,8 30,40 12,66|8,34 62,34 60,82 68,92 90,92 90,78|26,56 42,70', 三: '20,20 80,20|26,52 74,52|10,86 90,86', 一: '10,50 90,50', 二: '22,26 78,26|10,80 90,80',
        0: '50,12 74,26 78,54 70,82 50,92 30,82 22,54 28,24 50,12', 1: '34,30 54,12 54,92', 2: '26,30 40,14 64,14 74,32 62,54 24,90 78,90',
        3: '26,20 50,12 72,24 66,44 46,50 70,58 76,78 54,92 26,84', 4: '64,92 64,12 20,66 82,66', 5: '72,14 32,14 28,48 54,42 74,56 72,80 50,92 26,84',
        6: '68,14 40,34 26,64 34,86 54,92 72,80 72,60 54,50 30,60', 7: '24,14 76,14 46,92', 8: '50,50 30,36 34,18 50,12 66,18 70,36 50,50 28,68 30,84 50,92 70,84 72,68 50,50',
        9: '72,40 54,54 32,46 28,26 46,12 68,18 72,40 66,72 40,92',
    };
    const VOICED = { ガ: 'カ', ギ: 'キ', グ: 'ク', ゲ: 'ケ', ゴ: 'コ', ザ: 'サ', ジ: 'シ', ズ: 'ス', ゼ: 'セ', ゾ: 'ソ', ダ: 'タ', ヂ: 'チ', ヅ: 'ツ', デ: 'テ', ド: 'ト', バ: 'ハ', ビ: 'ヒ', ブ: 'フ', ベ: 'ヘ', ボ: 'ホ' };
    const HALFV = { パ: 'ハ', ピ: 'ヒ', プ: 'フ', ペ: 'ヘ', ポ: 'ホ' };
    const SMALL = { ッ: 'ツ', ャ: 'ヤ', ュ: 'ユ', ョ: 'ヨ', ァ: 'ア', ィ: 'イ', ェ: 'エ', ォ: 'オ' };
    const glyphCache = {};
    const VBAR = [[[0.52, 0.08], [0.48, 0.5], [0.5, 0.92]]];   // ー in a vertical line of text
    // a stroke's corner stays a corner; its bends become curves
    function smoothStroke(p) {
        if (p.length < 3) return p;
        const out = [p[0]];
        for (let i = 1; i < p.length - 1; i++) {
            const a = p[i - 1], b = p[i], c = p[i + 1];
            const v1 = [b[0] - a[0], b[1] - a[1]], v2 = [c[0] - b[0], c[1] - b[1]];
            const cosang = (v1[0] * v2[0] + v1[1] * v2[1]) / ((Math.hypot(v1[0], v1[1]) * Math.hypot(v2[0], v2[1])) || 1);
            if (cosang < 0.45) {
                out.push(b);
                continue;
            }
            const m0 = [a[0] + v1[0] * 0.6, a[1] + v1[1] * 0.6], m1 = [b[0] + v2[0] * 0.4, b[1] + v2[1] * 0.4];
            for (let k = 0; k <= 4; k++) {
                const t = k / 4, u = 1 - t;
                out.push([u * u * m0[0] + 2 * u * t * b[0] + t * t * m1[0], u * u * m0[1] + 2 * u * t * b[1] + t * t * m1[1]]);
            }
        }
        out.push(p[p.length - 1]);
        return out;
    }
    function glyph(ch) {
        if (glyphCache[ch]) return glyphCache[ch];
        let base = ch, mark = 0, small = false;
        if (VOICED[ch]) [base, mark] = [VOICED[ch], 1];
        else if (HALFV[ch]) [base, mark] = [HALFV[ch], 2];
        else if (SMALL[ch]) [base, small] = [SMALL[ch], true];
        const src = GL[base];
        if (!src) return (glyphCache[ch] = []);
        let st = src.split('|').map((s) => smoothStroke(s.split(' ').map((q) => q.split(',').map((v) => Number(v) / 100))));
        if (small) st = st.map((s) => s.map(([x, y]) => [0.5 + (x - 0.5) * 0.66, 0.98 + (y - 1) * 0.66]));
        if (mark === 1) st = st.concat([[[0.76, 0.03], [0.84, 0.17]], [[0.88, 0], [0.96, 0.14]]]);
        if (mark === 2) st = st.concat([oval(0.88, 0.1, 0.085, 0.085, 10).concat([[0.965, 0.1]])]);
        return (glyphCache[ch] = st);
    }
    const hasGlyph = (ch) => !!(GL[ch] || VOICED[ch] || HALFV[ch] || SMALL[ch]);
    // letter(g, 'セール', cell, o): cell is { o: [x, y] top-left of the first glyph's cell,
    // u: [dx, dy] one cell to the right, v: [dx, dy] one cell down } (so any slant or
    // perspective), or a function i → such a cell. o: { col, w (stroke width, logical
    // units), alpha, gap (extra advance in cells), vertical, seed, jitter, mirror }.
    // A space advances half a cell. Characters with no strokes are skipped.
    function letter(g, text, cell, o = {}) {
        const chars = [...text], w = o.w ?? 2, s = seedOf(o.seed ?? text), jit = o.jitter ?? 0.018;
        g.save();
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.strokeStyle = css(o.col ?? '#2a2a30', o.alpha ?? 1);
        let adv = 0;
        chars.forEach((ch, i) => {
            if (ch === ' ') {
                adv += 0.5;
                return;
            }
            const c = typeof cell === 'function' ? cell(i) : cell, ax = typeof cell === 'function' ? 0 : adv;
            const ox = c.o[0] + (o.vertical ? c.v[0] : c.u[0]) * ax, oy = c.o[1] + (o.vertical ? c.v[1] : c.u[1]) * ax;
            const st = o.vertical && ch === 'ー' ? VBAR : glyph(ch);
            st.forEach((pts, j) => {
                g.lineWidth = w * (0.85 + 0.3 * h1(s, i * 31 + j));
                g.beginPath();
                pts.forEach(([x, y], k) => {
                    if (o.mirror) x = 1 - x;
                    x += (h1(s, i * 977 + j * 53 + k * 7) - 0.5) * 2 * jit;
                    y += (h1(s, i * 977 + j * 53 + k * 7 + 3) - 0.5) * 2 * jit;
                    const X = ox + c.u[0] * x + c.v[0] * y, Y = oy + c.u[1] * x + c.v[1] * y;
                    if (k === 0) g.moveTo(X, Y);
                    else g.lineTo(X, Y);
                });
                g.stroke();
            });
            adv += 1 + (o.gap ?? 0.08);
        });
        g.restore();
    }

    // ------------------------------------------------------------------ small objects
    // item(g, F, spec, seed): one small thing painted in the box F (see frame): each its own
    // little painting. The amount of drawing follows its size on screen (F.hpx): a body and
    // a label block when tiny; shade, highlight, cap and stripes when small; lettering and
    // fine marks when large.
    //   spec: { kind, body, label, accent, ink, design (0…), text (kana), pic, cap, lit,
    //           turn (degrees a round label is turned from the front), flash (false: no
    //           price flash on it) }
    //   kinds: 'box' 'bag' 'cup' 'bowl' 'can' 'bottle' 'carton' 'tray' 'hang' 'mag' 'slab' 'news'
    //   spec.lit: { side: 0.78, top: 1.1, key: 'left' | 'right' } how the faces take the light
    const COVER = ['ハル', 'ユメ', 'タビ', 'コイ', 'ナツ', 'マチ', 'ウタ', 'ホシ', 'アキ', 'フユ'];   // what a cover promises
    function item(g, F, sp, seed) {
        const s = seedOf(seed), R = rng(s), px = F.hpx, big = px >= 58, rich = px >= 78, huge = px >= 105, tiny = px < 24;
        const body = C(sp.body), label = C(sp.label ?? '#e9e2cf'), accent = C(sp.accent ?? '#c4473a'), ink = C(sp.ink ?? '#2b2a33');
        const lit = sp.lit ?? {}, kSide = lit.side ?? 0.76, kTop = lit.top ?? 1.1, keyL = (lit.key ?? 'left') === 'left', turn = sp.turn ?? 0;
        const wa = clamp(px * 0.012, 0.15, 1.0);
        const lw = clamp(px / 55, 0.5, 2.6);
        const p = F.p;
        const up0 = p(0.5, 0, 0), up1 = p(0.5, 1, 0), bdir = Math.atan2(up1[1] - up0[1], up1[0] - up0[0]) + (h1(s, 5) - 0.5) * 0.5;
        // brush = true: a large face also takes a little drift and a few dragged streaks, so
        // that a packet seen close is still paint and not a flat shape
        const fill = (pts, col, a = 1, wobble = wa, brush = false) => {
            const P2 = wobble > 0.2 ? wob(pts, s + Math.round(pts[0][0] * 3), wobble, 9) : pts;
            path(g, P2);
            g.fillStyle = css(col, a);
            g.fill();
            if (!brush || !rich) return;
            const bb = bbox(P2), A = bb.w * bb.h;
            if (A < 2400) return;
            const cc = C(col);
            g.save();
            g.clip();
            blotch(g, bb, { seed: s + 11 + Math.round(bb.w), col: cc, n: 3, dv: 0.04, a: 0.5 * a, dir: bdir });
            streaks(g, bb, { seed: s + 13 + Math.round(bb.h), col: cc, n: Math.round(clamp(A / 1300, 4, 18)), len: Math.sqrt(A) * 0.55, w: clamp(Math.sqrt(A) * 0.03, 2, 5), dir: bdir, dv: 0.04, a: 0.3 * a });
            g.restore();
        };
        const q = (u0, v0, u1, v1, w = 0) => [p(u0, v0, w), p(u1, v0, w), p(u1, v1, w), p(u0, v1, w)];
        const line = (a, b, col, w, a1 = 1) => rule(g, a, b, col, w, { seed: s + Math.round(a[0] + b[1]), alpha: a1, over: 0.4, dry: 0.15 });
        // a row of text on the front face: real kana when large, ticks when small
        const text = (u0, v0, u1, v1, col, str, w = 0, o = {}) => {
            if (tiny) return;
            const a = p(u0, v1, w), b = p(u1, v1, w), c = p(u0, v0, w);
            if (big && str) {
                const n = [...str].length, cw = Math.min((u1 - u0) / (n * 1.06), (v1 - v0) * (o.aspect ?? 1.1));
                const cu = [((b[0] - a[0]) / (u1 - u0)) * cw, ((b[1] - a[1]) / (u1 - u0)) * cw], cv = [c[0] - a[0], c[1] - a[1]];
                const x0 = (u1 - u0 - cw * n * 1.06) / 2 / (u1 - u0);
                letter(g, str, { o: [a[0] + (b[0] - a[0]) * x0, a[1] + (b[1] - a[1]) * x0], u: cu, v: cv }, { col, w: clamp(Math.hypot(cv[0], cv[1]) * 0.13, 0.7, 4.5), seed: s, gap: 0.06 });
            } else {
                const n = 2 + Math.floor(R() * 3);
                for (let i = 0; i < n; i++) {
                    const ua = lerp(u0, u1, i / n + 0.06), ub = lerp(u0, u1, (i + 0.72) / n), vm = (v0 + v1) / 2 + (R() - 0.5) * (v1 - v0) * 0.3;
                    line(p(ua, vm, w), p(ub, vm, w), col, Math.max(0.6, Math.abs(c[1] - a[1]) * 0.42), 0.9);
                }
            }
        };
        // small print: a line of short dashes of uneven length
        const print = (u0, u1, v, col, w = 0, k = 1) => {
            let u = u0, i = 0;
            while (u < u1 - 0.02) {
                const du = Math.min(u1 - u, (0.04 + h1(s, 300 + i + Math.round(v * 97)) * 0.1) * (u1 - u0) * 2.2);
                line(p(u, v, w), p(u + du * 0.82, v, w), col, lw * 0.5 * k, 0.75);
                u += du + 0.025 * (u1 - u0);
                i++;
            }
        };
        // a price burst: a jagged star with a number in it
        const burst = (cu, cv, ru, col, digits, w = 0, inkc = '#fff6da') => {
            const rv = (ru * F.wpx) / px, pts = [];
            for (let i = 0; i < 16; i++) {
                const a = (i / 16) * Math.PI * 2 + h1(s, 91) * 0.4, rr = i % 2 ? 0.7 : 1;
                pts.push(p(cu + Math.cos(a) * rr * ru, cv + Math.sin(a) * rr * rv, w));
            }
            fill(pts, col, 1, 0);
            if (!rich || !digits) return;
            const n = digits.length, cw = (ru * 1.15) / n, a = p(cu - ru * 0.58, cv + rv * 0.42, w), b = p(cu - ru * 0.58 + cw, cv + rv * 0.42, w), c2 = p(cu - ru * 0.58, cv - rv * 0.42, w);
            letter(g, digits, { o: a, u: [b[0] - a[0], b[1] - a[1]], v: [c2[0] - a[0], c2[1] - a[1]] }, { col: inkc, w: clamp(Math.hypot(c2[0] - a[0], c2[1] - a[1]) * 0.14, 0.6, 3), seed: s + 7 });
        };
        const num2 = () => String(10 + Math.floor(h1(s, 93) * 9) * 10);
        // a little picture: 0 a face, 1 a robot, 2 a round sweet, 3 a star, 4 a wave,
        // 5 a figure in a dress, 6 roofs under a moon, 7 a flower
        const pic = (cu, cv, ru, rv, kind, w = 0) => {
            const e = (du, dv, su, sv, n = 12) => oval(0, 0, 1, 1, n).map(([x, y]) => p(cu + du * ru + x * su * ru, cv + dv * rv + y * sv * rv, w));
            if (kind === 0) {
                fill(e(0, 0.12, 0.92, 1.0), tone(sp.hair ?? '#3a2a32', 0, 0), 1, 0);
                fill(e(0.04, -0.12, 0.62, 0.7), '#f0c9a4', 1, 0);
                if (!tiny) {
                    fill(e(-0.2, -0.1, 0.11, 0.16, 6), ink, 1, 0);
                    fill(e(0.3, -0.1, 0.11, 0.16, 6), ink, 1, 0);
                    fill([p(cu - 0.75 * ru, cv + 0.25 * rv, w), p(cu + 0.2 * ru, cv + 0.62 * rv, w), p(cu + 0.8 * ru, cv + 0.3 * rv, w), p(cu + 0.7 * ru, cv + 0.95 * rv, w), p(cu - 0.8 * ru, cv + 0.9 * rv, w)], tone(sp.hair ?? '#3a2a32', 0.03), 1, 0);
                    if (rich) {
                        fill(e(-0.17, -0.06, 0.035, 0.05, 5), '#ffffff', 1, 0);
                        fill(e(0.33, -0.06, 0.035, 0.05, 5), '#ffffff', 1, 0);
                        line(p(cu - 0.02 * ru, cv - 0.42 * rv, w), p(cu + 0.14 * ru, cv - 0.44 * rv, w), '#b8605a', lw * 0.6, 0.9);
                        fill(e(-0.4, 0.55, 0.16, 0.08, 6), tone(sp.hair ?? '#3a2a32', 0.16), 0.9, 0);
                    }
                }
            } else if (kind === 1) {
                fill([p(cu - 0.7 * ru, cv - 0.6 * rv, w), p(cu + 0.7 * ru, cv - 0.6 * rv, w), p(cu + 0.85 * ru, cv + 0.5 * rv, w), p(cu - 0.85 * ru, cv + 0.5 * rv, w)], '#8fa2b8', 1, wa * 0.6);
                fill([p(cu - 0.55 * ru, cv - 0.1 * rv, w), p(cu + 0.55 * ru, cv - 0.1 * rv, w), p(cu + 0.5 * ru, cv + 0.22 * rv, w), p(cu - 0.5 * ru, cv + 0.22 * rv, w)], accent, 1, 0);
                if (!tiny) {
                    line(p(cu, cv + 0.6 * rv, w), p(cu, cv + 0.98 * rv, w), '#dfe6ea', lw);
                    fill([p(cu - 0.85 * ru, cv - 0.9 * rv, w), p(cu + 0.85 * ru, cv - 0.9 * rv, w), p(cu + 0.6 * ru, cv - 0.6 * rv, w), p(cu - 0.6 * ru, cv - 0.6 * rv, w)], '#5d6f8a', 1, 0);
                    if (rich) {
                        fill(e(-0.26, 0.06, 0.1, 0.1, 6), '#fff3b0', 1, 0);
                        fill(e(0.26, 0.06, 0.1, 0.1, 6), '#fff3b0', 1, 0);
                        line(p(cu - 0.7 * ru, cv + 0.5 * rv, w), p(cu - 0.85 * ru, cv - 0.5 * rv, w), '#c5d2de', lw * 0.6, 0.8);
                    }
                }
            } else if (kind === 2) {
                fill(e(0, 0, 0.9, 0.9), accent, 1, 0);
                if (!tiny) fill(e(-0.25, 0.25, 0.3, 0.26, 7), tone(accent, 0.2), 1, 0);
                if (rich) {
                    fill(e(0.2, -0.3, 0.55, 0.42, 8), mul(accent, 0.84), 0.7, 0);
                    line(p(cu + 0.1 * ru, cv + 0.9 * rv, w), p(cu + 0.3 * ru, cv + 1.3 * rv, w), tone('#4f7a3a', 0, 0), lw * 0.9, 0.9);
                }
            } else if (kind === 3) {
                const pts = [];
                for (let i = 0; i < 10; i++) {
                    const a = (i / 10) * Math.PI * 2 + 0.3, rr = i % 2 ? 0.45 : 1;
                    pts.push(p(cu + Math.cos(a) * rr * ru, cv + Math.sin(a) * rr * rv, w));
                }
                fill(pts, accent, 1, 0);
                if (rich) fill(e(-0.15, 0.15, 0.2, 0.2, 6), tone(accent, 0.2), 0.9, 0);
            } else if (kind === 5) {
                // a figure in a dress, cut at the knee, a hand on her hip
                const dress = C(sp.dress ?? accent), hair = tone(sp.hair ?? '#3a2a32', 0, 0), at = (pts) => pts.map(([x, y]) => p(cu + x * ru, cv + y * rv, w));
                fill(e(0, 0.72, 0.34, 0.3), hair, 1, 0);
                fill(at([[-0.36, 0.22], [0.32, 0.22], [0.66, -1.0], [-0.62, -1.0]]), dress, 1, wa * 0.5);
                fill(at([[-0.4, 0.5], [0.38, 0.5], [0.3, 0.2], [-0.34, 0.2]]), tone(dress, 0.07), 1, 0);
                fill(e(0.02, 0.7, 0.2, 0.2), '#f0c9a4', 1, 0);
                fill(at([[-0.3, 0.88], [0.3, 0.92], [0.34, 0.66], [0.14, 0.84], [-0.26, 0.64]]), hair, 1, 0);
                if (!tiny) {
                    stroke(g, at([[-0.38, 0.46], [-0.56, 0.12], [-0.6, -0.24]]), Math.max(1, px * ru * 0.2), '#f0c9a4', { seed: s + 21 });
                    stroke(g, at([[0.36, 0.46], [0.62, 0.14], [0.3, 0.14]]), Math.max(1, px * ru * 0.2), '#f0c9a4', { seed: s + 22 });
                    if (rich) {
                        line(p(cu - 0.34 * ru, cv + 0.2 * rv, w), p(cu + 0.3 * ru, cv + 0.2 * rv, w), tone(dress, -0.12), lw * 0.9, 0.9);
                        fill(at([[0.12, 0.2], [0.32, 0.22], [0.66, -1.0], [0.34, -1.0]]), mul(dress, 0.8), 0.8, 0);
                        fill(e(-0.06, 0.7, 0.03, 0.035, 5), ink, 1, 0);
                        fill(e(0.1, 0.7, 0.03, 0.035, 5), ink, 1, 0);
                        line(p(cu - 0.5 * ru, cv - 0.98 * rv, w), p(cu + 0.56 * ru, cv - 0.98 * rv, w), tone(dress, 0.16), lw * 0.7, 0.8);
                    }
                }
            } else if (kind === 6) {
                // roofs against a sky, a moon, a few lit windows
                const at = (pts) => pts.map(([x, y]) => p(cu + x * ru, cv + y * rv, w)), dk = mul(accent, 0.62);
                fill(at([[-1, -1], [1, -1], [1, 1], [-1, 1]]), tone(accent, 0.1, -0.1), 1, 0);
                fill(e(0.5, 0.52, 0.24, 0.24), label, 1, 0);
                [[-1, -0.5, -0.1], [-0.52, -0.16, 0.42], [-0.18, 0.28, -0.3], [0.26, 0.62, 0.12], [0.6, 1, -0.4]].forEach(([x0, x1, top], i) => {
                    fill(at([[x0, -1], [x1, -1], [x1, top], [x0, top]]), i % 2 ? dk : mul(dk, 0.84), 1, 0);
                    if (!tiny) for (let k = 0; k < 3; k++) if (h1(s, 40 + i * 5 + k) < 0.6) fill(at([[x0 + 0.08 + (k % 2) * 0.16, top - 0.2 - k * 0.24], [x0 + 0.18 + (k % 2) * 0.16, top - 0.2 - k * 0.24], [x0 + 0.18 + (k % 2) * 0.16, top - 0.32 - k * 0.24], [x0 + 0.08 + (k % 2) * 0.16, top - 0.32 - k * 0.24]]), '#f1da8a', 1, 0);
                });
            } else if (kind === 7) {
                // a flower: six petals, a stem and a leaf
                if (!tiny) {
                    stroke(g, [p(cu, cv - 0.1 * rv, w), p(cu + 0.1 * ru, cv - 0.6 * rv, w), p(cu + 0.04 * ru, cv - 1.05 * rv, w)], Math.max(1, px * ru * 0.12), '#4f7a3a', { seed: s + 23 });
                    fill(e(0.42, -0.6, 0.3, 0.14), '#5f8a44', 1, 0);
                }
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2 + h1(s, 81);
                    fill(e(Math.cos(a) * 0.48, 0.3 + Math.sin(a) * 0.48, 0.34, 0.34, 8), k % 2 ? accent : tone(accent, 0.07), 1, 0);
                }
                fill(e(0, 0.3, 0.24, 0.24, 8), label, 1, 0);
                if (rich) fill(e(-0.06, 0.36, 0.09, 0.09, 6), tone(label, 0.1, 0.2), 1, 0);
            } else {
                for (let j = 0; j < (rich ? 2 : 1); j++) {
                    const pts = [];
                    for (let i = 0; i <= 8; i++) pts.push(p(cu + (i / 8 - 0.5) * 2 * ru, cv - j * 0.55 * rv + Math.sin(i * 1.6 + j) * 0.35 * rv, w));
                    stroke(g, pts, Math.max(1, px * (j ? 0.03 : 0.05)), j ? tone(accent, 0.12) : accent, { seed: s + j });
                }
            }
        };
        // a turned solid: rings of its profile (r = half-width as a share of the box, 0…0.5)
        const ring = (v, r, n = 14) => Array.from({ length: n }, (_, i) => {
            const a = (i / n) * Math.PI * 2;
            return p(0.5 + Math.cos(a) * r, v, 0.5 + Math.sin(a) * r);
        });
        // a patch of the surface of a turned solid between angles a0…a1 (0 = our right,
        // 90° = front, 180° = left) and heights v0…v1, radius by rf(v)
        const wrap = (a0, a1, v0, v1, rf) => {
            const pts = [], n = 6;
            for (let i = 0; i <= n; i++) {
                const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
                pts.push(p(0.5 + Math.cos(a) * rf(v0), v0, 0.5 - Math.sin(a) * rf(v0)));
            }
            for (let i = n; i >= 0; i--) {
                const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180;
                pts.push(p(0.5 + Math.cos(a) * rf(v1), v1, 0.5 - Math.sin(a) * rf(v1)));
            }
            return pts;
        };
        const wpt = (a, v, rf) => wrap(a, a, v, v, rf)[0];
        // text following the turned surface, centred on the front
        const wrapText = (a0, a1, v0, v1, rf, col, str) => {
            if (tiny) return;
            const chars = [...(str || '')];
            if (!big || !chars.length) {
                const n = 3;
                for (let i = 0; i < n; i++) {
                    const aa = a1 - ((a1 - a0) * (i + 0.15)) / n, ab = a1 - ((a1 - a0) * (i + 0.8)) / n, vm = (v0 + v1) / 2;
                    line(wpt(aa, vm, rf), wpt(ab, vm, rf), col, Math.max(0.6, px * (v1 - v0) * 0.4), 0.9);
                }
                return;
            }
            const vm = (v0 + v1) / 2, A = wpt(a0, vm, rf), B = wpt(a1, vm, rf), arc = Math.hypot(B[0] - A[0], B[1] - A[1]);
            while (chars.length > 2 && arc / chars.length < 9.5) chars.pop();
            const n = chars.length, da = (a1 - a0) / n;
            letter(g, chars.join(''), (i) => {
                const aL = a1 - da * i - da * 0.06, aR = a1 - da * (i + 1) + da * 0.06;
                const tl = wpt(aL, v1, rf), tr = wpt(aR, v1, rf), bl = wpt(aL, v0, rf);
                return { o: tl, u: [tr[0] - tl[0], tr[1] - tl[1]], v: [bl[0] - tl[0], bl[1] - tl[1]] };
            }, { col, w: clamp(px * (v1 - v0) * 0.13, 0.7, 4.5), seed: s });
        };
        const wrapLine = (a0, a1, v, rf, col, w, a = 0.85) => {
            const n = 5;
            for (let i = 0; i < n; i++) line(wpt(a0 + ((a1 - a0) * i) / n, v, rf), wpt(a0 + ((a1 - a0) * (i + 1)) / n, v, rf), col, w, a);
        };
        const turned = (rf, col, o = {}) => {
            // silhouette: hull of the rings at the profile's stations
            const st = o.stations ?? [0, 1];
            let pts = [];
            for (const v of st) pts = pts.concat(ring(v, rf(v)));
            fill(hull(pts), col, 1, wa, true);
        };

        const kind = sp.kind;
        if (kind === 'box' || kind === 'slab' || kind === 'tray') {
            const dsg = sp.design ?? 0;
            if (kind === 'tray') {
                // a display carton: a row of bars standing in it, then its low cut front
                const n = sp.n ?? 6;
                if (F.vis.top) fill([p(0, 0.5, 0), p(1, 0.5, 0), p(1, 0.5, 1), p(0, 0.5, 1)], mul(body, 0.6), 1, 0);
                for (let i = 0; i < n; i++) {
                    const u0 = 0.04 + (i / n) * 0.92, u1 = u0 + (0.92 / n) * 0.86, top = 0.9 + 0.1 * h1(s, i), c = tone(i % 2 ? label : accent, (h1(s, i + 9) - 0.5) * 0.06);
                    if (i === Math.floor(h1(s, 77) * n * 1.4)) continue;
                    fill(q(u0, 0.2, u1, top, 0.25), c, 1, wa * 0.5);
                    if (F.vis.top) fill([p(u0, top, 0.25), p(u1, top, 0.25), p(u1, top, 0.6), p(u0, top, 0.6)], tone(c, 0.1), 1, 0);
                    if (!tiny) {
                        fill(q(u0 + 0.01, top * 0.5, u1 - 0.01, top * 0.72, 0.25), i % 2 ? accent : label, 1, 0);
                        if (big) {
                            line(p(u0, 0.2, 0.25), p(u0, top, 0.25), mul(c, 0.7), lw * 0.7, 0.7);
                            line(p(u0 + 0.012, top * 0.8, 0.25), p(u1 - 0.012, top * 0.8, 0.25), i % 2 ? accent : label, lw * 0.6, 0.8);
                        }
                    }
                }
                if (F.vis.right) fill([p(1, 0, 0), p(1, 0, 1), p(1, 0.62, 1), p(1, 0.42, 0)], mul(body, kSide));
                if (F.vis.left) fill([p(0, 0, 0), p(0, 0, 1), p(0, 0.62, 1), p(0, 0.42, 0)], mul(body, kSide));
                fill(q(0, 0, 1, 0.42), body, 1, wa, true);
                if (!tiny) {
                    fill(q(0.08, 0.08, 0.92, 0.34), tone(body, -0.06), 1, 0);
                    text(0.14, 0.1, 0.86, 0.32, label, sp.text);
                    line(p(0, 0.42, 0), p(1, 0.42, 0), tone(body, 0.14), lw);
                    if (big) {
                        line(p(0, 0, 0), p(1, 0, 0), mul(body, 0.5), lw, 0.7);
                        burst(0.9, 0.36, 0.085, '#f1d75a', rich ? num2() : '', 0, '#b03a2e');
                    }
                }
                return;
            }
            if (F.vis.top) fill([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], sp.pagesTop ? '#e2dccb' : mul(body, kTop));
            if (F.vis.right) fill([p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)], sp.pages ? '#cfc8b6' : mul(body, kSide));
            if (F.vis.left) fill([p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], sp.pages ? '#cfc8b6' : mul(body, kSide * 1.08));
            if (sp.pages && !tiny && (F.vis.right || F.vis.left)) {
                const u = F.vis.right ? 1 : 0;
                for (let i = 1; i < 4; i++) line(p(u, i / 4, 0.05), p(u, i / 4 + 0.02, 0.95), '#a59f90', lw * 0.5, 0.6);
            } else if (big && !sp.pages && (F.vis.right || F.vis.left)) {
                // the side panel's own print: a band and two lines of small type
                const u = F.vis.right ? 1 : 0;
                fill([p(u, 0.62, 0.12), p(u, 0.62, 0.88), p(u, 0.84, 0.88), p(u, 0.84, 0.12)], mul(label, kSide), 0.9, 0);
                line(p(u, 0.4, 0.15), p(u, 0.4, 0.8), mul(label, kSide), lw * 0.6, 0.7);
                line(p(u, 0.3, 0.15), p(u, 0.3, 0.6), mul(label, kSide), lw * 0.6, 0.7);
            }
            fill(q(0, 0, 1, 1), body, 1, wa, true);
            if (kind === 'slab') {
                // a spine: title, a number box, a band
                fill(q(0.03, 0.12, 0.2, 0.88), accent, 1, 0);
                if (!tiny) {
                    text(0.26, 0.2, 0.78, 0.84, label, sp.text, 0, { aspect: 1.2 });
                    fill(q(0.84, 0.15, 0.96, 0.85), label, 1, 0);
                    line(p(0, 1, 0), p(1, 1, 0), tone(body, 0.16), lw, 0.8);
                }
                return;
            }
            if (dsg === 0) {
                fill(q(0.1, 0.16, 0.9, 0.62), label);
                if (!tiny) {
                    text(0.16, 0.24, 0.84, 0.54, ink, sp.text);
                    fill(q(0, 0.82, 1, 0.92), accent, 1, 0);
                    if (big) {
                        line(p(0.1, 0.16, 0), p(0.9, 0.16, 0), accent, lw * 0.8, 0.9);
                        print(0.14, 0.86, 0.7, tone(body, 0.2));
                    }
                }
            } else if (dsg === 1) {
                fill(q(0, 0.3, 1, 0.66), label, 1, 0);
                if (!tiny) {
                    text(0.1, 0.36, 0.9, 0.6, accent, sp.text);
                    pic(0.78, 0.82, 0.12, (0.12 * F.wpx) / px, 2);
                    if (big) {
                        line(p(0, 0.3, 0), p(1, 0.3, 0), accent, lw * 0.7, 0.85);
                        line(p(0, 0.66, 0), p(1, 0.66, 0), accent, lw * 0.7, 0.85);
                        print(0.08, 0.6, 0.84, tone(body, 0.22));
                        print(0.08, 0.86, 0.14, tone(body, 0.18));
                    }
                }
            } else if (dsg === 2) {
                fill([p(0, 1, 0), p(1, 1, 0), p(1, 0.55, 0), p(0, 0.3, 0)], accent, 1, 0);
                if (!tiny) {
                    text(0.1, 0.66, 0.74, 0.92, label, sp.text);
                    pic(0.68, 0.26, 0.2, (0.2 * F.wpx) / px, sp.pic ?? 2);
                    if (big) {
                        line(p(0, 0.3, 0), p(1, 0.55, 0), tone(accent, 0.2), lw * 0.8, 0.8);
                        print(0.08, 0.5, 0.2, tone(body, -0.14));
                        print(0.08, 0.42, 0.12, tone(body, -0.14));
                    }
                }
            } else if (dsg === 3) {
                const n = 5;
                for (let i = 0; i < n; i += 2) fill(q(i / n, 0, (i + 1) / n, 1), accent, 1, 0);
                fill(q(0.14, 0.3, 0.86, 0.7), label);
                if (!tiny) {
                    text(0.2, 0.36, 0.8, 0.64, ink, sp.text);
                    if (big) {
                        for (const v of [0.3, 0.7]) line(p(0.14, v, 0), p(0.86, v, 0), ink, lw * 0.6, 0.7);
                        pic(0.5, 0.84, 0.07, (0.07 * F.wpx) / px, 3);
                    }
                }
            } else {
                pic(0.5, 0.56, 0.3, (0.3 * F.wpx) / px, sp.pic ?? 3);
                if (!tiny) {
                    fill(q(0, 0, 1, 0.24), label, 1, 0);
                    text(0.1, 0.04, 0.9, 0.2, ink, sp.text);
                    if (big) {
                        line(p(0, 0.24, 0), p(1, 0.24, 0), accent, lw * 0.8, 0.85);
                        print(0.1, 0.9, 0.9, tone(body, 0.2));
                    }
                }
            }
            if (!tiny) {
                line(p(0, 1, 0), p(1, 1, 0), tone(body, 0.16), lw, 0.85);
                line(p(keyL ? 0 : 1, 0, 0), p(keyL ? 0 : 1, 1, 0), tone(body, 0.1), lw * 0.8, 0.6);
                line(p(0, 0, 0), p(1, 0, 0), mul(body, 0.55), lw, 0.7);
            }
            if (rich) {
                // the fine marks that are still there up close: a bar code, a corner flash
                fill(q(0.06, 0.02, 0.24, 0.13), '#f3eedd', 1, 0);
                for (let i = 0; i < 6; i++) line(p(0.08 + i * 0.026, 0.035, 0), p(0.08 + i * 0.026, 0.115, 0), ink, lw * (i % 2 ? 0.35 : 0.6), 0.85);
                if (sp.flash !== false && h1(s, 70) < 0.5) burst(0.86, 0.9, 0.1, '#f1d75a', num2(), 0, '#b03a2e');
                // a soft light down the lit side of the face
                fill(q(keyL ? 0 : 0.86, 0.02, keyL ? 0.14 : 1, 0.98), '#ffffff', 0.1, 0);
            }
            return;
        }
        if (kind === 'mag') {
            // a magazine face out: pages on its side and top, a cover with a masthead, a
            // picture, cover lines and a price flash
            if (F.vis.top) fill([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], '#e6dfcd', 1, 0);
            // bound on the right, as Japanese magazines are: the spine there, the pages on the left
            if (F.vis.right) fill([p(1, 0, 0), p(1, 0, 1), p(1, 1, 1), p(1, 1, 0)], mul(sp.spine ?? accent, 0.85), 1, 0);
            if (F.vis.left) fill([p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)], '#cfc7b3', 1, 0);
            fill(q(0, 0, 1, 1), body, 1, wa, true);
            const dsg = sp.design ?? 0, asp = F.wpx / Math.max(1, px);
            if (dsg === 2) fill(q(0, 0, 1, 0.34), tone(body, -0.1, 0.1), 1, 0);
            pic(dsg === 1 ? 0.42 : 0.56, dsg === 2 ? 0.5 : 0.42, 0.3, 0.3 * asp, sp.pic ?? 0);
            fill(q(0, 0.76, 1, 1), dsg === 1 ? body : accent, 1, 0);
            if (!tiny) {
                text(0.06, 0.79, 0.94, 0.97, dsg === 1 ? accent : label, sp.text, 0, { aspect: 1.25 });
                for (let i = 0; i < 3; i++) {
                    const v = 0.1 + i * 0.16 + h1(s, i) * 0.04, left = h1(s, i + 5) > 0.5;
                    fill(q(left ? 0.05 : 0.62, v, left ? 0.34 : 0.95, v + 0.07), i === 1 ? '#f1d75a' : label, 1, 0);
                    if (huge) text(left ? 0.065 : 0.635, v + 0.01, left ? 0.325 : 0.935, v + 0.06, ink, COVER[Math.abs(s + i * 7) % COVER.length]);
                    else if (big) line(p(left ? 0.07 : 0.64, v + 0.035, 0), p(left ? 0.3 : 0.9, v + 0.035, 0), ink, lw * 0.6, 0.8);
                }
                fill(oval(0, 0, 1, 1, 10).map(([x, y]) => p(0.84 + x * 0.1, 0.64 + y * 0.1 * asp, 0)), '#e8473a', 1, 0);
                line(p(0, 1, 0), p(1, 1, 0), tone(body, 0.18), lw, 0.8);
                line(p(0, 0, 0), p(0, 1, 0), mul(body, 0.7), lw * 0.8, 0.6);
                if (big) {
                    // the issue's number by the masthead, a rule under it, the price's box
                    line(p(0.04, 0.76, 0), p(0.96, 0.76, 0), dsg === 1 ? accent : label, lw * 0.6, 0.8);
                    fill(q(0.05, 0.03, 0.2, 0.09), '#f3eedd', 1, 0);
                    print(0.24, 0.9, 0.05, ink);
                    line(p(1, 0, 0), p(1, 1, 0), tone(body, 0.12), lw * 0.7, 0.7);
                    // the gloss of the cover: a slant of light across it, a shade where it bows at the foot
                    fill([p(0.12, 1, 0), p(0.34, 1, 0), p(0.16, 0, 0), p(0, 0, 0), p(0, 0.3, 0)], '#ffffff', 0.09, 0);
                    fill(q(0, 0, 1, 0.05), mul(body, 0.6), 0.3, 0);
                }
            }
            return;
        }
        if (kind === 'news') {
            // a folded newspaper: grey columns, a black masthead down the right, a photo
            fill(q(0, 0, 1, 1), body, 1, wa, true);
            if (F.vis.top) fill([p(0, 1, 0), p(1, 1, 0), p(1, 1, 1), p(0, 1, 1)], tone(body, 0.05), 1, 0);
            if (!tiny) {
                fill(q(0.8, 0.45, 0.95, 0.95), ink, 1, 0);
                fill(q(0.08, 0.5, 0.42, 0.9), '#8d8c86', 1, 0);
                const rows = big ? 7 : 3;
                for (let i = 0; i < rows; i++) line(p(0.08 + (i >= rows / 2 ? 0.38 : 0), 0.4 - (i % Math.ceil(rows / 2)) * (0.34 / Math.ceil(rows / 2)), 0), p(0.4 + (i >= rows / 2 ? 0.36 : 0), 0.4 - (i % Math.ceil(rows / 2)) * (0.34 / Math.ceil(rows / 2)), 0), '#77766f', lw * 0.7, 0.7);
                if (big) text(0.48, 0.52, 0.76, 0.9, accent, sp.text);
                line(p(0, 1, 0), p(1, 1, 0), '#f4efe0', lw, 0.8);
            }
            return;
        }
        if (kind === 'bag') {
            // a pillow bag: crimped top, a belly that takes the light, an emblem
            const out = [[0.05, 0], [0.5, -0.012], [0.95, 0], [1.0, 0.3], [1.015, 0.55], [0.985, 0.82], [0.955, 0.9], [0.97, 1]];
            const teeth = tiny ? 1 : 7;
            for (let i = teeth; i >= 0; i--) out.push([0.03 + (0.94 * i) / teeth, 1 + (i % 2 ? 0.014 : 0)]);
            out.push([0.045, 0.9], [0.015, 0.82], [-0.015, 0.55], [0, 0.3]);
            fill(out.map(([u, v]) => p(u, v, 0.3)), body, 1, wa, true);
            if (!tiny) {
                // the shade of the belly: below and on the far side of the light
                fill([[0.05, 0], [0.5, -0.012], [0.95, 0], [1.0, 0.3], [0.9, 0.2], [0.5, 0.13], [0.1, 0.2], [0, 0.3]].map(([u, v]) => p(u, v, 0.3)), mul(body, 0.8), 1, 0);
                const su = keyL ? [0.8, 1.015] : [0.2, -0.015];
                fill([[su[0], 0.12], [su[1] * 0.985 + (keyL ? 0 : 0.015), 0.3], [su[1], 0.55], [keyL ? 0.985 : 0.015, 0.82], [su[0] + (keyL ? 0.06 : -0.06), 0.8], [su[0] + (keyL ? 0.09 : -0.09), 0.5]].map(([u, v]) => p(u, v, 0.3)), mul(body, 0.86), 0.9, 0);
                // a broad soft light on the belly's lit side
                if (rich) fill(oval(0, 0, 1, 1, 12).map(([x, y]) => p((keyL ? 0.3 : 0.7) + x * 0.2, 0.62 + y * 0.2, 0.3)), tone(body, 0.07), 0.55, 0);
            }
            const dsg = sp.design ?? 0;
            if (dsg === 0) {
                fill(oval(0, 0, 1, 1, 14).map(([x, y]) => p(0.5 + x * 0.34, 0.47 + y * 0.24, 0.3)), label);
                if (!tiny) {
                    pic(0.5, 0.36, 0.14, (0.14 * F.wpx) / px, sp.pic ?? 2, 0.3);
                    text(0.24, 0.46, 0.76, 0.62, accent, sp.text, 0.3);
                    if (big) {
                        // a ring inside the emblem, small type under it, a band at the foot
                        const rg = oval(0, 0, 1, 1, 18).map(([x, y]) => p(0.5 + x * 0.31, 0.47 + y * 0.215, 0.3));
                        for (let i = 0; i < rg.length; i++) line(rg[i], rg[(i + 1) % rg.length], accent, lw * 0.45, 0.6);
                        fill(q(0.02, 0.07, 0.98, 0.15, 0.3), tone(body, -0.08), 0.9, 0);
                        print(0.16, 0.84, 0.11, tone(body, 0.22), 0.3);
                        print(0.26, 0.74, 0.8, tone(body, 0.2), 0.3);
                    }
                }
            } else if (dsg === 1) {
                fill([p(0, 0.62, 0.3), p(1.0, 0.74, 0.3), p(1.0, 0.5, 0.3), p(0, 0.38, 0.3)], label, 1, 0);
                if (!tiny) {
                    text(0.12, 0.44, 0.88, 0.68, accent, sp.text, 0.3);
                    pic(0.3, 0.22, 0.13, (0.13 * F.wpx) / px, sp.pic ?? 2, 0.3);
                    pic(0.62, 0.2, 0.1, (0.1 * F.wpx) / px, sp.pic ?? 2, 0.3);
                    if (big) {
                        line(p(0, 0.62, 0.3), p(1, 0.74, 0.3), accent, lw * 0.7, 0.85);
                        line(p(0, 0.38, 0.3), p(1, 0.5, 0.3), accent, lw * 0.7, 0.85);
                        print(0.14, 0.86, 0.82, tone(body, 0.2), 0.3);
                        print(0.5, 0.86, 0.1, tone(body, 0.18), 0.3);
                    }
                }
            } else {
                fill(q(0.02, 0.6, 0.98, 0.88, 0.3), accent, 1, 0);
                if (!tiny) {
                    text(0.12, 0.64, 0.88, 0.85, label, sp.text, 0.3);
                    pic(0.5, 0.32, 0.2, (0.2 * F.wpx) / px, sp.pic ?? 4, 0.3);
                    if (big) {
                        line(p(0.02, 0.6, 0.3), p(0.98, 0.6, 0.3), label, lw * 0.6, 0.8);
                        print(0.2, 0.8, 0.52, tone(body, 0.2), 0.3);
                        print(0.14, 0.86, 0.1, tone(body, 0.18), 0.3);
                    }
                }
            }
            if (!tiny) {
                // the seals, a highlight down the lit side, crinkles
                fill(q(0.045, 0.9, 0.955, 1, 0.3), tone(body, 0.09), 0.85, 0);
                if (big) for (let i = 1; i < 9; i++) line(p(0.05 + i * 0.1, 0.91, 0.3), p(0.05 + i * 0.1, 0.995, 0.3), mul(body, 0.8), lw * 0.5, 0.6);
                const hu = keyL ? 0.13 : 0.87;
                stroke(g, [p(hu, 0.84, 0.3), p(hu + (keyL ? -0.03 : 0.03), 0.6, 0.3), p(hu, 0.3, 0.3)], Math.max(1, px * 0.045), tone(body, 0.16), { seed: s, alpha: 0.8 });
                if (big) {
                    line(p(0.3, 0.9, 0.3), p(0.36, 0.78, 0.3), mul(body, 0.78), lw * 0.7, 0.6);
                    line(p(0.7, 0.9, 0.3), p(0.66, 0.8, 0.3), tone(body, 0.14), lw * 0.7, 0.7);
                    line(p(0.05, 0, 0.3), p(0.95, 0, 0.3), mul(body, 0.6), lw, 0.7);
                    fill(q(0.06, 0.005, 0.94, 0.05, 0.3), tone(body, 0.07), 0.8, 0);
                }
                if (rich) {
                    // more crinkles fanning from the seals, each a light beside a dark
                    for (let i = 0; i < 6; i++) {
                        const u0 = 0.1 + h1(s, 30 + i) * 0.8, top = i % 2 === 0, v0 = top ? 0.9 : 0.05, v1 = top ? 0.84 - h1(s, 50 + i) * 0.1 : 0.1 + h1(s, 50 + i) * 0.08, du = (h1(s, 60 + i) - 0.5) * 0.09;
                        line(p(u0, v0, 0.3), p(u0 + du, v1, 0.3), tone(body, 0.14), lw * 0.55, 0.7);
                        line(p(u0 + 0.02, v0, 0.3), p(u0 + du + 0.02, v1, 0.3), mul(body, 0.72), lw * 0.55, 0.55);
                    }
                    // the rim light on the lit edge and along the top of the seal
                    const eu = keyL ? 0.0 : 1.0, sg = keyL ? 1 : -1;
                    stroke(g, [p(eu + sg * 0.012, 0.3, 0.3), p(eu - sg * 0.004, 0.56, 0.3), p(eu + sg * 0.026, 0.83, 0.3)], Math.max(1, px * 0.016), tone(body, 0.26), { seed: s + 3, alpha: 0.9 });
                    line(p(0.05, 0.992, 0.3), p(0.95, 0.992, 0.3), tone(body, 0.22), lw * 0.6, 0.75);
                    if (sp.flash !== false && h1(s, 70) < 0.45) burst(keyL ? 0.8 : 0.2, 0.8, 0.1, '#f1d75a', num2(), 0.3, '#b03a2e');
                }
            }
            return;
        }
        if (kind === 'cup' || kind === 'bowl' || kind === 'can') {
            const rb = kind === 'cup' ? 0.36 : kind === 'bowl' ? 0.3 : 0.5, rt = 0.5, rf = (v) => rb + (rt - rb) * v;
            turned(rf, body);
            const shA = keyL ? [0, 52] : [128, 180], hiA = keyL ? 128 : 52;
            if (kind === 'can') {
                fill(wrap(8, 172, 0.1, 0.9, rf), body, 1, 0);
                fill(wrap(20, 160, sp.design === 1 ? 0.1 : 0.34, sp.design === 1 ? 0.9 : 0.66, rf), label, 1, 0);
                if (sp.design === 2) fill(wrap(8, 172, 0.1, 0.24, rf), accent, 1, 0);
                if (!tiny) {
                    wrapText(55 + turn, 125 + turn, sp.design === 1 ? 0.36 : 0.4, sp.design === 1 ? 0.7 : 0.62, rf, accent, sp.text);
                    fill(wrap(0, 180, 0.93, 1, rf), '#c9cdc9', 1, 0);
                    fill(wrap(0, 180, 0, 0.05, rf), '#aab0ac', 1, 0);
                    if (big) {
                        // a thin line each side of the label, a mark of its own, small type
                        const va = sp.design === 1 ? 0.14 : 0.34, vb = sp.design === 1 ? 0.86 : 0.66;
                        wrapLine(22, 158, va, rf, accent, lw * 0.5, 0.8);
                        wrapLine(22, 158, vb, rf, accent, lw * 0.5, 0.8);
                        fill(oval(0, 0, 1, 1, 8).map(([x, y]) => wpt(90 + turn + x * 9, (sp.design === 1 ? 0.8 : 0.78) + y * 0.05, rf)), sp.design === 1 ? accent : label, 1, 0);
                        wrapLine(70 + turn, 110 + turn, sp.design === 1 ? 0.24 : 0.2, rf, sp.design === 1 ? accent : label, lw * 0.5, 0.7);
                        wrapLine(4, 176, 0.93, rf, '#f2f5f1', lw * 0.5, 0.8);
                    }
                }
            } else {
                fill(wrap(4, 176, 0.18, 0.74, rf), label, 1, 0);
                if (sp.design === 1) fill(wrap(4, 176, 0.18, 0.3, rf), accent, 1, 0);
                if (sp.design === 2) fill(wrap(60 + turn, 120 + turn, 0.2, 0.72, rf), accent, 1, 0);
                if (!tiny) wrapText(52 + turn, 128 + turn, sp.design === 1 ? 0.36 : 0.3, sp.design === 1 ? 0.68 : 0.62, rf, sp.design === 2 ? body : accent, sp.text);
                if (big) {
                    // the band's edges, a swirl of steam, small type round the foot
                    wrapLine(6, 174, 0.74, rf, accent, lw * 0.55, 0.85);
                    wrapLine(6, 174, 0.18, rf, sp.design === 1 ? tone(accent, -0.08) : accent, lw * 0.55, 0.85);
                    wrapLine(30, 150, 0.1, rf, tone(body, -0.14), lw * 0.45, 0.7);
                    if (kind === 'cup') {
                        const a0 = 148 + turn * 0.3, sw = [];
                        for (let i = 0; i <= 6; i++) sw.push(wpt(a0 - Math.sin(i * 1.3) * 5, 0.34 + i * 0.05, rf));
                        stroke(g, sw, Math.max(0.8, px * 0.02), sp.design === 2 ? accent : tone(accent, 0.1), { seed: s + 5, alpha: 0.85 });
                    }
                }
            }
            if (!tiny) {
                fill(wrap(shA[0], shA[1], 0, 1, rf), mul(body, 0.62), 0.42, 0);
                fill(wrap(hiA - 9, hiA + 7, 0.06, 0.94, rf), '#ffffff', kind === 'can' ? 0.5 : 0.3, 0);
                if (rich) fill(wrap(hiA - 26, hiA - 14, 0.1, 0.9, rf), '#ffffff', 0.12, 0);
            }
            if (F.vis.top) {
                const lid = sp.cap ? C(sp.cap) : kind === 'can' ? [205, 209, 204] : tone(label, 0.02);
                fill(ring(1, rt, 16), mul(lid, 0.82), 1, 0);
                fill(ring(1, rt * 0.86, 16), lid, 1, 0);
                if (!tiny && kind !== 'can') {
                    fill(ring(1, rt * 0.4, 10), accent, 1, 0);
                    if (big) {
                        line(p(0.5, 1, 0.5), p(0.5 + rt * 0.8, 1, 0.3), mul(lid, 0.75), lw * 0.7, 0.7);
                        // the lid's tab, a line of type round it, the light on its rim
                        fill([p(0.5 - 0.09, 1, 0.02), p(0.5 + 0.09, 1, 0.02), p(0.5 + 0.06, 1, -0.07), p(0.5 - 0.06, 1, -0.07)], tone(lid, 0.05), 1, 0);
                        const rr = ring(1, rt * 0.64, 14);
                        for (let i = 2; i < 9; i++) line(rr[i], rr[i + 1], mul(lid, 0.72), lw * 0.5, 0.7);
                        const r2 = ring(1, rt * 0.95, 16);
                        for (let i = 8; i < 13; i++) line(r2[i], r2[i + 1], '#ffffff', lw * 0.6, 0.75);
                    }
                }
                if (!tiny && kind === 'can') {
                    fill(oval(0, 0, 1, 1, 8).map(([x, y]) => p(0.5 + x * 0.12, 1, 0.42 + y * 0.2)), '#8e9692', 1, 0);
                    if (big) {
                        const r2 = ring(1, rt * 0.9, 14);
                        for (let i = 7; i < 12; i++) line(r2[i], r2[i + 1], '#ffffff', lw * 0.5, 0.7);
                    }
                }
            } else if (!tiny) {
                fill(wrap(0, 180, 0.93, 1, rf), kind === 'can' ? '#c9cdc9' : tone(label, -0.07), 1, 0);
                if (big && kind !== 'can') wrapLine(4, 176, 0.995, rf, tone(label, 0.1), lw * 0.6, 0.8);
            }
            if (!tiny) line(wpt(8, 0, rf), wpt(172, 0, rf), mul(body, 0.5), lw, 0.6);
            return;
        }
        if (kind === 'bottle') {
            const rf = (v) => (v < 0.6 ? 0.48 : v < 0.8 ? 0.48 - ((v - 0.6) / 0.2) * 0.28 : v < 0.9 ? 0.2 : 0.23);
            const liq = sp.liquid ? C(sp.liquid) : body, cap = C(sp.cap ?? accent);
            turned(rf, liq, { stations: [0, 0.6, 0.7, 0.8, 0.9] });
            fill(wrap(0, 180, 0.9, 1, rf), cap, 1, 0);
            if (F.vis.top) fill(ring(1, 0.23, 10), tone(cap, 0.1), 1, 0);
            fill(wrap(4, 176, 0.2, 0.52, rf), label, 1, 0);
            if (!tiny) {
                if (sp.design === 1) fill(wrap(4, 176, 0.2, 0.28, rf), accent, 1, 0);
                wrapText(55 + turn, 125 + turn, 0.28, 0.48, rf, accent, sp.text);
                const shA = keyL ? [0, 50] : [130, 180], hiA = keyL ? 130 : 50;
                if (big) {
                    // the empty neck above the drink, the cap's ridges, a small label at the shoulder
                    fill(wrap(6, 174, 0.8, 0.9, rf), tone(liq, 0.14, -0.2), 0.75, 0);
                    wrapLine(8, 172, 0.8, rf, tone(liq, -0.1), lw * 0.5, 0.7);
                    for (let a = 30; a <= 150; a += 20) line(wpt(a, 0.905, rf), wpt(a, 0.99, rf), mul(cap, 0.72), lw * 0.5, 0.7);
                    wrapLine(6, 174, 0.52, rf, accent, lw * 0.5, 0.8);
                    wrapLine(6, 174, sp.design === 1 ? 0.28 : 0.2, rf, accent, lw * 0.5, 0.8);
                    fill(oval(0, 0, 1, 1, 8).map(([x, y]) => wpt(90 + turn + x * 10, 0.66 + y * 0.03, rf)), tone(label, -0.02), 0.9, 0);
                    wrapLine(70 + turn, 112 + turn, 0.235, rf, mix(label, ink, 0.5), lw * 0.45, 0.7);
                }
                fill(wrap(shA[0], shA[1], 0, 0.6, rf), mul(liq, 0.55), 0.45, 0);
                fill(wrap(hiA - 8, hiA + 5, 0.05, 0.6, rf), '#ffffff', 0.45, 0);
                fill(wrap(hiA - 6, hiA + 4, 0.62, 0.78, rf), '#ffffff', 0.35, 0);
                if (big) line(wpt(10, 0, rf), wpt(170, 0, rf), mul(liq, 0.5), lw * 0.8, 0.6);
            }
            return;
        }
        if (kind === 'carton') {
            // a gable-top carton
            if (F.vis.right) fill([p(1, 0, 0), p(1, 0, 1), p(1, 0.8, 1), p(1, 1, 0.5), p(1, 0.8, 0)], mul(body, kSide));
            if (F.vis.left) fill([p(0, 0, 0), p(0, 0, 1), p(0, 0.8, 1), p(0, 1, 0.5), p(0, 0.8, 0)], mul(body, kSide));
            fill(q(0, 0, 1, 0.8), body, 1, wa, true);
            fill([p(0, 0.8, 0), p(1, 0.8, 0), p(1, 0.97, 0.5), p(0, 0.97, 0.5)], mul(body, 0.9), 1, 0);
            fill([p(0, 0.95, 0.5), p(1, 0.95, 0.5), p(1, 1.03, 0.5), p(0, 1.03, 0.5)], tone(body, 0.04), 1, 0);
            fill(q(0, sp.design === 1 ? 0.5 : 0.1, 1, sp.design === 1 ? 0.78 : 0.4), accent, 1, 0);
            if (!tiny) {
                text(0.12, sp.design === 1 ? 0.54 : 0.14, 0.88, sp.design === 1 ? 0.74 : 0.36, label, sp.text);
                pic(0.5, sp.design === 1 ? 0.28 : 0.6, 0.2, (0.2 * F.wpx) / px, sp.pic ?? 2);
                line(p(0, 0.8, 0), p(1, 0.8, 0), mul(body, 0.72), lw * 0.8, 0.7);
                line(p(keyL ? 0 : 1, 0, 0), p(keyL ? 0 : 1, 0.8, 0), '#ffffff', lw * 0.8, 0.5);
                if (big) {
                    line(p(0.5, 0.82, 0.05), p(0.5, 0.95, 0.42), mul(body, 0.78), lw * 0.6, 0.6);
                    print(0.12, 0.88, sp.design === 1 ? 0.44 : 0.46, mix(body, accent, 0.6));
                    print(0.12, 0.6, 0.05, mix(body, ink, 0.4));
                    line(p(0, 0, 0), p(1, 0, 0), mul(body, 0.55), lw * 0.8, 0.6);
                }
            }
            return;
        }
        if (kind === 'hang') {
            // a bag on a peg: a header card with its hole, the sweets showing through
            fill(q(0.04, 0, 0.96, 0.78), tone(body, 0.12, -0.3), 0.92);
            const n = tiny ? 3 : rich ? 11 : 7;
            for (let i = 0; i < n; i++) {
                const u = 0.2 + h1(s, i) * 0.6, v = 0.1 + h1(s, i + 20) * 0.5, c = [accent, label, body][i % 3];
                fill(oval(0, 0, 1, 1, 7).map(([x, y]) => p(u + x * 0.11, v + (y * 0.11 * F.wpx) / px, 0)), c, 1, 0);
                if (rich) fill(oval(0, 0, 1, 1, 5).map(([x, y]) => p(u - 0.03 + x * 0.035, v + ((0.03 + y * 0.035) * F.wpx) / px, 0)), tone(c, 0.2), 0.9, 0);
            }
            fill(q(0, 0.74, 1, 1), sp.head ?? accent);
            if (!tiny) {
                text(0.12, 0.78, 0.88, 0.9, label, sp.text);
                fill(oval(0, 0, 1, 1, 8).map(([x, y]) => p(0.5 + x * 0.07, 0.95 + (y * 0.07 * F.wpx) / px, 0)), '#3b3836', 1, 0);
                stroke(g, [p(0.16, 0.7, 0), p(0.13, 0.4, 0), p(0.17, 0.08, 0)], Math.max(0.8, px * 0.035), '#ffffff', { seed: s, alpha: 0.55 });
                line(p(0.04, 0, 0), p(0.96, 0, 0), mul(body, 0.7), lw, 0.7);
                if (big) {
                    line(p(0, 0.74, 0), p(1, 0.74, 0), tone(C(sp.head ?? accent), 0.18), lw * 0.6, 0.8);
                    line(p(0.05, 0.03, 0), p(0.95, 0.03, 0), '#ffffff', lw * 0.5, 0.5);
                    line(p(0.86, 0.66, 0), p(0.88, 0.12, 0), mul(body, 0.7), lw * 0.5, 0.4);
                }
            }
            return;
        }
    }

    return {
        // numbers and colour
        clamp, lerp, rng, seedOf, h1, n1, n2, C, css, mix, mul, tone,
        // camera
        camera, frame,
        // paths
        path, bbox, wob, oval, hull,
        // brush
        area, grade, stepGrad, veil, streaks, blotch, rule, lip, stroke, dab,
        // light
        soft, shadow, glow, tube, mottle, gouache,
        // lettering and small objects
        letter, hasGlyph, item,
    };
})();
