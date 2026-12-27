// '80s anime cel: the third paint of the film («The flight»).
//
// What this manner really does (theatrical anime features, 1984–1989):
//  1. EDGES. The character is ink and flat paint on acetate: a thin line that swells on the
//     weight-bearing, shaded side and dies where the light eats the form. The background has no
//     line at all: edges there are one gouache shape cut against another.
//  2. LIGHT. One source, stated by the story (the fire). On the cel it is not a gradient but a
//     second and a third drawing: a shadow shape and a sliver of rim, each with an outline that
//     somebody designed. In the background it is a ramp of real colours painted wet to dry.
//  3. COLOUR IN SHADOW. Never the local colour plus black. Fire light throws violet-blue
//     shadow; smoke goes orange, magenta, bruise violet, night; blacks are plum or bottle green.
//  4. TEXTURE. Bristles and dry brush on the board; none on the cel. Over everything, the film:
//     grain, a little gate softness, red halation round what was exposed from behind.
//  5. WHAT IT SIMPLIFIES. The character (three values, a handful of inner lines) so that it can
//     move; the background keeps all the detail, massed into big readable values.
//  6. WHAT IT NEVER DOES. An even outline, an airbrushed gradient on the character, a glow that
//     is not a light, fire made of noise: flames and smoke are drawn shapes that curl, neck,
//     break off and leave holes.
const Cel = (() => {
    const { min, max, abs, floor, ceil, sin, cos, sqrt, PI, exp, pow, hypot, atan2, round } = Math;
    const TAU = PI * 2;
    const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const mix = (a, b, t) => a + (b - a) * t;
    const smooth = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = max(1, ceil(w)); c.height = max(1, ceil(h)); return c; };
    const ctx = (c, read) => c.getContext('2d', read ? { willReadFrequently: true } : undefined);
    const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
    const css = (c, a = 1) => `rgba(${round(c[0])},${round(c[1])},${round(c[2])},${a})`;

    // ---- value noise -----------------------------------------------------------------
    const TB = (() => { const r = Motion.rng('cel-noise'); return Float32Array.from({ length: 65536 }, () => r() * 2 - 1); })();
    function noise(x, y) {
        const a = floor(x), b = floor(y); let u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
        const i = a & 255, j = (a + 1) & 255, k = (b & 255) << 8, l = ((b + 1) & 255) << 8;
        const p = TB[k + i], q = TB[k + j], r = TB[l + i], s = TB[l + j];
        return p + (q - p) * u + (r + (s - r) * u - p - (q - p) * u) * v;
    }
    function fbm(x, y, oct = 4) { let n = 0, f = 0.5; for (let i = 0; i < oct; i++) { n += f * noise(x, y); const u = 1.66 * x + 1.12 * y + 7.3; y = 1.66 * y - 1.12 * x + 3.1; x = u; f *= 0.5; } return n; }

    // A colour ramp [[position, '#hex'], …] as a lookup: at(v, out) fills out[0..2].
    function ramp(stops) {
        const N = 1024, T = new Float32Array((N + 1) * 3), S = stops.map(([p, c]) => [p, hex(c)]);
        for (let i = 0; i <= N; i++) { const v = i / N; let j = 0; while (j < S.length - 2 && v > S[j + 1][0]) j++; const u = clamp((v - S[j][0]) / (S[j + 1][0] - S[j][0])); for (let c = 0; c < 3; c++) T[i * 3 + c] = mix(S[j][1][c], S[j + 1][1][c], u); }
        const f = (v, out) => { const i = (clamp(v) * N | 0) * 3; out[0] = T[i]; out[1] = T[i + 1]; out[2] = T[i + 2]; return out; };
        f.css = (v, a) => css(f(v, [0, 0, 0]), a);
        return f;
    }
    // Separable box blur, three passes: close to a Gaussian of radius r (in pixels).
    function blur(src, w, h, r, passes = 3) {
        if (r < 0.5) return Float32Array.from(src);
        let a = Float32Array.from(src), b = new Float32Array(w * h); const R = max(1, round(r * 0.88)), n = 2 * R + 1;
        for (let p = 0; p < passes; p++) {
            for (let y = 0; y < h; y++) { const o = y * w; let s = a[o] * (R + 1); for (let x = 1; x <= R; x++) s += a[o + min(w - 1, x)]; for (let x = 0; x < w; x++) { b[o + x] = s / n; s += a[o + min(w - 1, x + R + 1)] - a[o + max(0, x - R)]; } }
            for (let x = 0; x < w; x++) { let s = b[x] * (R + 1); for (let y = 1; y <= R; y++) s += b[min(h - 1, y) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += b[min(h - 1, y + R + 1) * w + x] - b[max(0, y - R) * w + x]; } }
        }
        return a;
    }

    // ============ THE CHARACTER =========================================================
    // A part's contour as dense samples: position, outward normal, distance along it.
    function contour(pts, step = 1.1) {
        const n = pts.length, P = (i) => pts[(i + n) % n], q = [];
        for (let i = 0; i < n; i++) {
            const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2), k = 1 / 6;
            const a = p1[2] ? p1 : [p1[0] + (p2[0] - p0[0]) * k, p1[1] + (p2[1] - p0[1]) * k], b = p2[2] ? p2 : [p2[0] - (p3[0] - p1[0]) * k, p2[1] - (p3[1] - p1[1]) * k];
            const m = max(3, ceil(hypot(p2[0] - p1[0], p2[1] - p1[1]) / step));
            for (let j = 0; j < m; j++) { const t = j / m, u = 1 - t, A = u * u * u, B = 3 * u * u * t, C = 3 * u * t * t, D = t * t * t; q.push([A * p1[0] + B * a[0] + C * b[0] + D * p2[0], A * p1[1] + B * a[1] + C * b[1] + D * p2[1]]); }
        }
        let area = 0; const N = q.length; for (let i = 0; i < N; i++) { const a = q[i], b = q[(i + 1) % N]; area += a[0] * b[1] - b[0] * a[1]; }
        const sg = area > 0 ? 1 : -1, out = []; let s = 0;
        for (let i = 0; i < N; i++) {
            const a = q[(i + N - 2) % N], b = q[(i + 2) % N], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, p = q[i], o = q[(i + 1) % N];
            out.push({ x: p[0], y: p[1], nx: sg * (b[1] - a[1]) / d, ny: -sg * (b[0] - a[0]) / d, s }); s += hypot(o[0] - p[0], o[1] - p[1]);
        }
        out.length_ = s; return out;
    }
    // A ribbon of varying width along samples: w(i) is the full width, `inside` how much of it
    // falls inside the form (0.5 = centred on the contour).
    function ribbon(g, S, W, inside = 0.5) {
        let n = S.length, i = 0; const closedRun = W.every((w) => w > 0.02); if (!closedRun && W[0] > 0.02 && W[n - 1] > 0.02) { let z = 0; while (W[z] > 0.02) z++; S = [...S.slice(z), ...S.slice(0, z)]; W = [...W.slice(z), ...W.slice(0, z)]; }   // a stroke that runs over the loop's first point is one stroke
        while (i < n) {
            while (i < n && !(W[i] > 0.02)) i++; if (i >= n) break;
            let j = i; while (j < n && W[j] > 0.02) j++;
            g.beginPath();
            for (let k = i; k < j; k++) { const p = S[k], w = W[k] * (1 - inside); k === i ? g.moveTo(p.x + p.nx * w, p.y + p.ny * w) : g.lineTo(p.x + p.nx * w, p.y + p.ny * w); }
            if (closedRun) { const p = S[0], w = W[0] * (1 - inside); g.lineTo(p.x + p.nx * w, p.y + p.ny * w); const q = W[0] * inside; g.lineTo(p.x - p.nx * q, p.y - p.ny * q); }
            for (let k = j - 1; k >= i; k--) { const p = S[k], w = W[k] * inside; g.lineTo(p.x - p.nx * w, p.y - p.ny * w); }
            g.closePath(); g.fill(); i = j;
        }
    }
    const smoothLoop = (W, r) => { const n = W.length; let a = W; for (let p = 0; p < 2; p++) { const b = new Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let k = -r; k <= r; k++) s += a[(i + k + n) % n]; b[i] = s / (2 * r + 1); } a = b; } return a; };
    // An open pen mark through points, thin at both ends, `w` at its belly.
    function pen(g, pts, w, belly = 0.45) {
        const c = Galga.open(pts, 7), n = c.length, L = [], R = [];
        for (let i = 0; i < n; i++) {
            const a = c[max(0, i - 1)], b = c[min(n - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (n - 1);
            const v = u < belly ? u / belly : (1 - u) / (1 - belly), k = w * 0.5 * pow(max(0, sin(v * PI / 2)), 0.8) + w * 0.04, nx = -(b[1] - a[1]) / d * k, ny = (b[0] - a[0]) / d * k;
            L.push([c[i][0] + nx, c[i][1] + ny]); R.push([c[i][0] - nx, c[i][1] - ny]);
        }
        g.beginPath(); L.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); for (let i = n - 1; i >= 0; i--) g.lineTo(R[i][0], R[i][1]); g.closePath(); g.fill();
    }

    const FIRE = {
        coat: ['#f8e4cf', '#8071ab', '#4a3d78'], cap: ['#c9713a', '#70395a', '#45264e'], far: ['#9b88b8', '#5d508c', '#3c3166'], farCap: ['#83494f', '#5b3558', '#3c2447'],
        rim: '#ffc75c', rimCap: '#ffab3f', ink: '#2a1730', fold: '#9c4d2e', nose: '#2b1a2c',
    };
    // Paints a drawing's buffers as a cel: ink, three flat values, the face.
    // o (or a function of the buffers that returns it): { light [x,y,z] (towards the light), rim [x,y],
    //   pal, line (stage px at 1), eye, pupEye (scale), forms (designed shadow shapes), marks (pen lines), folds, rims,
    //   mute { part: [[x, y, r], …] } (where a part's own contour must not be drawn) }
    function dog(b, o = {}) {
        if (typeof o === 'function') o = o(b);
        const d = b.d, s = b.s, w = b.w, h = b.h, n = w * h, pal = { ...FIRE, ...o.pal };
        const L0 = o.light ?? [-0.56, -0.70, 0.44], rl = hypot(...(o.rim ?? [-0.66, -0.75])), RL = (o.rim ?? [-0.66, -0.75]).map((v) => v / rl);
        const lw = o.line ?? 0.72, th0 = o.threshold ?? 0.26, C = d.parts.map((p) => contour(p.p));
        const world = (g) => g.setTransform(s, 0, 0, s, -b.bx * s, -b.by * s);
        // 1 · the light of each part on its own, smoothed inside its own outline, so a shadow
        // shape never leaks across a line
        const lit = new Float32Array(n).fill(1), hs = min(s * 0.5, 1.7); let joint = new Float32Array(n);
        d.parts.forEach((part, pi) => {
            const c = cv(w, h), g = ctx(c, true); world(g); g.fillStyle = '#000'; g.beginPath(); Galga.closed(g, part.p); g.fill();
            if (part.soft) { g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of part.soft) { const q = g.createRadialGradient(x, y, r * 0.35, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(0.5, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } }
            let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of C[pi]) { x0 = min(x0, p.x); y0 = min(y0, p.y); x1 = max(x1, p.x); y1 = max(y1, p.y); }
            const q = Galga.build({ ...d, parts: [part], spots: [], cap: [], box: [x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8] }, hs), m = q.w * q.h, V = new Float32Array(m), M = new Float32Array(m);
            for (let i = 0; i < m; i++) { M[i] = q.A[i] > 0.5 ? 1 : 0; V[i] = M[i] * (q.NX[i] * L0[0] + q.NY[i] * L0[1] + q.NZ[i] * L0[2]); }
            const rad = (part.n === 'body' ? 5 : /skull|jaw|ear/.test(part.n) ? 1.9 : 2.6) * (o.smooth ?? 1) * (/^pup-/.test(part.n) || d.cell ? 0.8 : 1) * hs, Bv = blur(V, q.w, q.h, rad), Bm = blur(M, q.w, q.h, rad);
            for (let i = 0; i < m; i++) Bv[i] = Bv[i] / max(0.08, Bm[i]);
            const X0 = max(0, floor((q.bx - b.bx) * s)), Y0 = max(0, floor((q.by - b.by) * s)), X1 = min(w, ceil((q.bx + q.w / hs - b.bx) * s)), Y1 = min(h, ceil((q.by + q.h / hs - b.by) * s)); if (X1 <= X0 || Y1 <= Y0) return;
            const D = g.getImageData(X0, Y0, X1 - X0, Y1 - Y0).data;
            for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) {
                const al = D[((y - Y0) * (X1 - X0) + x - X0) * 4 + 3] / 255; if (al <= 0) continue;
                const u = ((x + 0.5) / s + b.bx - q.bx) * hs - 0.5, v = ((y + 0.5) / s + b.by - q.by) * hs - 0.5, iu = clamp(floor(u), 0, q.w - 2), iv = clamp(floor(v), 0, q.h - 2), fu = u - iu, fv = v - iv, k = iv * q.w + iu;
                const val = (Bv[k] * (1 - fu) + Bv[k + 1] * fu) * (1 - fv) + (Bv[k + q.w] * (1 - fu) + Bv[k + q.w + 1] * fu) * fv, i = y * w + x;
                lit[i] += (val - (part.far ? 0.1 : 0) - lit[i]) * al; if (part.soft && al < 0.97) joint[i] = 1;
            }
        });
        // where a limb melts into the trunk the two lights are blended wide, as one skin
        { const V = new Float32Array(n), M = new Float32Array(n), In = new Float32Array(n), E = new Float32Array(n); for (let i = 0; i < n; i++) { M[i] = b.A[i] > 0.9 && b.FAR[i] < 0.4 ? 1 : 0; V[i] = lit[i] * M[i]; In[i] = joint[i] * M[i]; }
            const F = blur(V, w, h, 6 * s), Fm = blur(M, w, h, 6 * s); joint = blur(In, w, h, 5 * s); for (let i = 0; i < n; i++) if (M[i]) lit[i] = mix(lit[i], F[i] / max(0.1, Fm[i]), smooth(0.05, 0.45, joint[i]));
            // the shape itself is then drawn again with a rounder hand: blur the mask, not the light
            for (let i = 0; i < n; i++) E[i] = M[i] * smooth(th0 - 0.05, th0 + 0.05, lit[i]); const R = blur(E, w, h, 3.6 * s), Rm = blur(M, w, h, 3.6 * s); for (let i = 0; i < n; i++) if (M[i]) lit[i] = mix(lit[i], th0 + (R[i] / max(0.1, Rm[i]) - 0.5) * 0.9, smooth(0.05, 0.3, joint[i]) * smooth(-0.5, -0.1, lit[i] - th0)); }
        const ao = blur(b.AO, w, h, 1.2 * s), tone = new Float32Array(n); for (let i = 0; i < n; i++) tone[i] = lit[i] - ao[i] * 0.34;
        // 2 · flat paint at twice the size of the board, so that every edge between two flats is a clean
        // drawn edge once reduced: base, shadow, and small darks where the form tucks under itself
        const Z = o.fine ?? 2, S2 = s * Z, W2 = w * Z, H2 = h * Z, N2 = W2 * H2, wide = (g) => g.setTransform(S2, 0, 0, S2, -b.bx * S2, -b.by * S2), unit = (g) => g.setTransform(1, 0, 0, 1, 0, 0);
        const fill = (g, p, c) => { g.fillStyle = c; g.beginPath(); Galga.closed(g, p); g.fill(); };
        // each part's cover, with its soft joints
        const cover = d.parts.map((part) => { const c = cv(W2, H2), g = ctx(c); wide(g); fill(g, part.p, '#000'); if (part.soft && !/jaw$/.test(part.n)) { g.globalCompositeOperation = 'destination-out'; for (const [x, y, r] of part.soft) { const q = g.createRadialGradient(x, y, r * 0.35, x, y, r); q.addColorStop(0, '#000'); q.addColorStop(0.5, 'rgba(0,0,0,.62)'); q.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } } return c; });
        const work = cv(W2, H2), wg = ctx(work), clean = () => { unit(wg); wg.globalCompositeOperation = 'source-over'; wg.clearRect(0, 0, W2, H2); };
        // the plan of the colours: red is cinnamon, green the limbs on the far side
        const plan = cv(W2, H2), pg = ctx(plan, true);
        d.parts.forEach((part, pi) => {
            const far = part.far ? '#00ff00' : '#000000', hood = part.far ? '#ffff00' : '#ff0000'; clean(); wide(wg); wg.fillStyle = part.mat === 'ear' ? hood : far; wg.fillRect(b.bx, b.by, w / s, h / s);
            if (part.mat !== 'ear') for (const q of part.cap ?? (/^(skull|jaw)$/.test(part.n) ? d.cap : part.n === 'body' ? [...(d.cap ?? []), ...(d.spots ?? [])] : part.n === 'hind' ? d.spots : []) ?? []) fill(wg, q, hood);
            unit(wg); wg.globalCompositeOperation = 'destination-in'; wg.drawImage(cover[pi], 0, 0); pg.drawImage(work, 0, 0);
            // where the head melts into the neck the hood keeps its drawn edge
            if (part.soft && /skull$/.test(part.n) && (part.cap ?? d.cap)?.[0]) { clean(); wide(wg); fill(wg, part.p, '#000'); wg.globalCompositeOperation = 'source-in'; fill(wg, (part.cap ?? d.cap)[0], hood); unit(wg); pg.drawImage(work, 0, 0); }
        });
        // shadow shapes designed for the pose lie over the ones the light gives:
        // { p: contour, on: [part names], v: 0 lit · 1 shadow · 2 dark }
        const plot = cv(W2, H2), lg = ctx(plot, true);
        for (const f of o.forms ?? []) {
            clean(); wide(wg); const on = (q) => (typeof f.on === 'function' ? f.on(q.n) : f.on.includes(q.n)); unit(wg);
            d.parts.forEach((q, pi) => { wg.globalCompositeOperation = on(q) ? 'source-over' : 'destination-out'; wg.drawImage(cover[pi], 0, 0); });
            wg.globalCompositeOperation = 'source-in'; wide(wg); if (f.pen) { wg.fillStyle = ['#000000', '#808080', '#ffffff'][f.v ?? 1]; pen(wg, f.p, f.pen, f.belly ?? 0.5); } else fill(wg, f.p, ['#000000', '#808080', '#ffffff'][f.v ?? 1]);
            unit(wg); lg.drawImage(work, 0, 0);
        }
        const col = (a) => a.map(hex), K = { coat: col(pal.coat), cap: col(pal.cap), far: col(pal.far), farCap: col(pal.farCap) };
        const c = cv(W2, H2), g = ctx(c, true), im = g.createImageData(W2, H2), D = im.data, PL = pg.getImageData(0, 0, W2, H2).data, LG = lg.getImageData(0, 0, W2, H2).data, T2 = new Float32Array(N2);
        for (let y = 0, i = 0; y < H2; y++) { const v = clamp((y + 0.5) / Z - 0.5, 0, h - 1.001), iv = v | 0, fv = v - iv; for (let x = 0; x < W2; x++, i++) { const u = clamp((x + 0.5) / Z - 0.5, 0, w - 1.001), iu = u | 0, fu = u - iu, q = iv * w + iu; T2[i] = (tone[q] * (1 - fu) + tone[q + 1] * fu) * (1 - fv) + (tone[q + w] * (1 - fu) + tone[q + w + 1] * fu) * fv; } }
        for (let y = 0, i = 0; y < H2; y++) for (let x = 0; x < W2; x++, i++) {
            const A2 = PL[i * 4 + 3]; if (!A2) continue;
            const v = T2[i], vx = x < W2 - 1 ? T2[i + 1] - v : 0, vy = y < H2 - 1 ? T2[i + W2] - v : 0, gr = clamp(hypot(vx, vy) * 1.4, 0.002, 0.2);
            let sh = clamp((th0 - v) / gr + 0.5), dk = clamp((th0 - 0.62 - v) / gr + 0.5);
            const la = LG[i * 4 + 3] / 255; if (la) { const lv = LG[i * 4] / 127.5; sh = mix(sh, min(1, lv), la); dk = mix(dk, max(0, lv - 1), la); }
            const cp = clamp((PL[i * 4] / 255 - 0.5) * 1.6 + 0.5), fr = clamp((PL[i * 4 + 1] / 255 - 0.5) * 1.6 + 0.5);
            for (let k = 0; k < 3; k++) { const p = mix(mix(K.coat[0][k], K.cap[0][k], cp), mix(K.far[0][k], K.farCap[0][k], cp), fr), q = mix(mix(K.coat[1][k], K.cap[1][k], cp), mix(K.far[1][k], K.farCap[1][k], cp), fr), r = mix(mix(K.coat[2][k], K.cap[2][k], cp), mix(K.far[2][k], K.farCap[2][k], cp), fr); D[i * 4 + k] = mix(mix(p, q, sh), r, dk); }
            D[i * 4 + 3] = A2;
        }
        g.putImageData(im, 0, 0);
        // 3 · rim and ink, part by part, each hidden by what stands in front of it
        const rimC = cv(W2, H2), rg = ctx(rimC), inkC = cv(W2, H2), ig = ctx(inkC), tmp = cv(W2, H2), tg = ctx(tmp), front = cv(W2, H2), fg = ctx(front);
        const alphaAt = (X, Y) => { const x = round((X - b.bx) * s), y = round((Y - b.by) * s); return x < 0 || y < 0 || x >= w || y >= h ? 0 : b.A[y * w + x] * (b.FAR[y * w + x] > 0.4 ? 0.25 : 1); };
        for (let pi = d.parts.length - 1; pi >= 0; pi--) {
            const part = d.parts[pi], S = C[pi], pup = /^pup-/.test(part.n), sc = pup ? 0.72 : 1, seed = Motion.hashStr(part.n) % 997;
            const melt = S.map((p) => { let m = 1; for (const [x, y, r] of part.soft ?? []) m = min(m, smooth(r * 0.62, r * 1.12, hypot(p.x - x, p.y - y))); for (const [x, y, r] of o.mute?.[part.n] ?? []) m = min(m, smooth(r * 0.8, r * 1.2, hypot(p.x - x, p.y - y))); return m; });
            const face = S.map((p) => { const d = p.nx * RL[0] + p.ny * RL[1]; return o.around ? max(d, o.around * (0.75 + 0.25 * d)) : d; });
            // the rim: only where the fire can reach, i.e. nothing of the dog stands outside that edge
            const R = smoothLoop(S.map((p, i) => { const f = smooth(0.12, 0.95, face[i]); if (f <= 0) return 0; const open = 1 - max(alphaAt(p.x + p.nx * 1.1, p.y + p.ny * 1.1), alphaAt(p.x + p.nx * 2.6, p.y + p.ny * 2.6), alphaAt(p.x + p.nx * 5, p.y + p.ny * 5)); return f * smooth(0.3, 0.9, open) * (part.far ? 0.55 : 1) * (0.78 + 0.34 * noise(p.s * 0.045 + seed, 3.1)) * melt[i]; }), 3).map((v) => (v < 0.05 ? 0 : v * (o.rimWidth ?? 3.6) * sc));
            const paintPart = (dst, dg, fill, W, inside) => { tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.clearRect(0, 0, W2, H2); wide(tg); tg.fillStyle = fill; ribbon(tg, S, W, inside); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'destination-out'; tg.drawImage(front, 0, 0); dg.setTransform(1, 0, 0, 1, 0, 0); dg.globalCompositeOperation = 'destination-over'; dg.drawImage(tmp, 0, 0); };
            paintPart(rimC, rg, '#fff', R, 1);
            const wl = S.map((p, i) => {
                const under = smooth(-0.55, 0.75, -face[i]), hot = R[i] / (3.1 * sc);
                let v = mix(0.62, 1.42, under) * (0.86 + 0.3 * noise(p.s * 0.06 + seed, 9.7)) * melt[i];
                v *= 1 - 0.55 * smooth(0.35, 0.9, hot); if (hot > 0.45 && noise(p.s * 0.03 + seed * 1.7, 5.5) > 0.32) v = 0;   // lit out
                return v;
            });
            const wi = smoothLoop(wl, 2).map((v) => (v < 0.1 ? 0 : v * lw * sc * (part.far ? 0.85 : 1)));
            // a scrap of line that never gets to a full stroke is a hair on the cel: wipe it
            for (let i = 0, N = wi.length; i < N; i++) { if (!wi[i] || (i && wi[i - 1])) continue; let j = i, m = 0; while (j < N && wi[j]) m = max(m, wi[j++]); if (m < 0.62 * lw * sc && i > 0 && j < N) wi.fill(0, i, j); }
            paintPart(inkC, ig, pal.ink, wi, 0.55);
            fg.setTransform(1, 0, 0, 1, 0, 0); fg.drawImage(cover[pi], 0, 0);
        }
        // the rim takes two flat colours, coat and cinnamon
        rg.globalCompositeOperation = 'source-in'; rg.setTransform(1, 0, 0, 1, 0, 0);
        { const c2 = cv(W2, H2), q = ctx(c2), im2 = q.createImageData(W2, H2), E = im2.data, a = hex(pal.rim), e = hex(pal.rimCap); for (let i = 0; i < N2; i++) { if (!PL[i * 4 + 3]) continue; const cp = PL[i * 4] / 255; for (let k = 0; k < 3; k++) E[i * 4 + k] = mix(a[k], e[k], cp); E[i * 4 + 3] = 255; } q.putImageData(im2, 0, 0); rg.drawImage(c2, 0, 0); }
        g.globalCompositeOperation = 'source-atop'; g.drawImage(rimC, 0, 0);
        if (o.rims) { wide(g); g.fillStyle = pal.rim; for (const q of o.rims) { g.beginPath(); Galga.closed(g, q); g.fill(); } unit(g); }
        g.globalCompositeOperation = 'source-over'; g.drawImage(inkC, 0, 0);
        // 4 · the few lines inside the form, and the face
        wide(g); if (o.inner !== false) innerMarks(g, d, pal, lw); for (const [pts, wd, c] of o.folds ?? []) { g.fillStyle = c ?? pal.fold; pen(g, pts, wd * d.face.K, 0.6); } (o.marks ?? []).forEach((m) => { g.fillStyle = m[2] ?? pal.ink; pen(g, m[0], m[1] * lw); });
        face(g, Galga.features(b), d.face, pal, lw, o); if (d.pupFace) face(g, Galga.features(b, 'pup'), d.pupFace, pal, lw * 0.8, { ...o, eye: o.pupEye ?? 1.1 });
        g.setTransform(1, 0, 0, 1, 0, 0);
        unit(g); const half = cv(w, h), hg = ctx(half); hg.imageSmoothingQuality = 'high'; hg.drawImage(c, 0, 0, w, h);
        return { canvas: half, fine: c, put: (G) => { G.save(); G.imageSmoothingQuality = 'high'; Galga.put(G, b, c); G.restore(); } };
    }
    // What is not fur on a head (rig/dog.js, visage), in flats: each stuff two or three values with a clean edge between them.
    const flat = (list) => { const L = list.map(([t, c]) => [t, hex(c)]); return (v, o) => { let k = 0; o[0] = L[0][1][0]; o[1] = L[0][1][1]; o[2] = L[0][1][2]; for (k = 1; k < L.length; k++) { const w = clamp((v - L[k][0]) / 0.03 + 0.5); for (let z = 0; z < 3; z++) o[z] = mix(o[z], L[k][1][z], w); } return o; }; };
    // The muzzle in cel: one flat, one shade and a painted glint inside the ink
    const STEEL = (() => {
        const M = { 1: ['#c4c2dc', '#6f6596', '#fff6e0'], 2: ['#8a4a34', '#4a2436', '#c97e50'], 3: ['#9a5638', '#52293a', '#cf8a58'], 4: ['#e7ab4a', '#8c5634', '#fff0b8'], 5: ['#a5a0c4', '#5b5284', '#e9e4f0'] }, C = {}; for (const k in M) C[k] = M[k].map(hex);
        return { line: hex('#2a1530'), edge: 0.26, edgePx: 1.1, shade: [0.62, 0.5, 0.68], soft: 0.2, crisp: 1, mat(kind, q, o) {
            const [a, d, e] = C[kind], near = smooth(6, 14, q.w), g = kind === 2 || kind === 3 ? q.s > 0.985 - 0.02 * Deco.noise(q.v * 0.5, 0, 5) : q.s > 0.93; let c = q.l < 0.18 ? d : g ? e : a; o[0] = c[0]; o[1] = c[1]; o[2] = c[2];
            if (near > 0.3 && (kind === 3 ? abs(q.u) > 0.66 && abs(q.u) < 0.84 : kind === 2 && abs(q.u) < 0.12)) { const f = q.v / 2.4 - floor(q.v / 2.4); if (f > 0.2 && f < 0.7) { const t = q.l < 0.18 ? [150, 110, 110] : [244, 214, 160]; o[0] = t[0]; o[1] = t[1]; o[2] = t[2]; } }
        } };
    })();
    const FACE = { shade: [0.62, 0.5, 0.66], bare: flat([[0, '#1c0d18'], [0.62, '#341f33']]), nail: flat([[0, '#2b1a2c'], [0.3, '#5d4658'], [0.6, '#8d7078'], [0.94, '#d9bda8']]), pad: flat([[0, '#241528'], [0.3, '#40293f']]), sole: flat([[0, '#7567a0']]), solePad: flat([[0, '#54477f']]), nose: flat([[0, '#170d18'], [0.3, '#2b1a2c'], [0.7, '#4c3a58']]), hole: hex('#0c060f'), shine: hex('#fff4d6'), gum: flat([[0, '#2a0a1e'], [0.16, '#5a1a2c'], [0.5, '#b04f58']]), tongue: flat([[0, '#6d2c50'], [0.24, '#a84a64'], [0.5, '#e2807a']]), tooth: flat([[0, '#8d78a8'], [0.22, '#c9b4c8'], [0.5, '#fff4de']]), ear: flat([[0, '#45264e'], [0.24, '#8a4a5a'], [0.56, '#dd9477']]), white: flat([[0, '#5c4c86'], [0.25, '#9f8ab8'], [0.55, '#efdcd6']]), vein: flat([[0, '#7a3f58'], [0.5, '#b5705f']]), iris: flat([[0, '#1f0b10'], [0.14, '#55200f'], [0.36, '#8c3d10'], [0.52, '#cf7826'], [0.72, '#ffb950']]), pupil: hex('#12070c'), lid3: flat([[0, '#5a2c40'], [0.5, '#a86058']]), sky: flat([[0, '#4a5c9a'], [0.5, '#bfe9f7']]), lipK: 1, wetAt: 0.945, wetTo: 0.95, wetK: 0.85, skyK: 0, creaseK: 0, poreK: 0.6, hairK: 0, skinK: 0, crisp: 1 };
    // The same cel from a body of the rig (rig/dog.js), at any angle. b: Rig.shoot(pose, cam, { res: 2 × the board's px, broad, parts: 1 }).
    // An animator does not paint freckles: islands of light in the shade, or of shade in the light, smaller than `light`, `dark` (square stage px up to K 3; nearer, they grow with her), sink into what lies round them.
    // Only islands inside one part of her; what touches an edge stays.
    function tidy(b, tone, th, light, dark) {
        const q = max(1, Math.round(b.s * 0.25)), w = ceil(b.w / q), h = ceil(b.h / q), n = w * h, V = new Uint8Array(n), P = new Uint8Array(n), L = new Int32Array(n).fill(-1), st = new Int32Array(n), S = [];
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const j = min(b.h - 1, y * q + (q >> 1)) * b.w + min(b.w - 1, x * q + (q >> 1)); if (b.A[j] > 0.5 && !b.MAT[j]) { V[i] = tone[j] >= th ? 2 : 1; P[i] = b.ID[j] === 3 ? 2 : b.ID[j]; } }
        let any = 0;
        for (let k = 0; k < n; k++) { if (!V[k] || L[k] >= 0) continue; const id = S.length; let c = 0, top = 0, edge = 0, far = 0; st[top++] = k; L[k] = id; while (top) { const i = st[--top], x = i % w, y = (i / w) | 0; c++; for (let e = 0; e < 4; e++) { const X = x + (e === 0) - (e === 1), Y = y + (e === 2) - (e === 3), j = Y * w + X; if (X < 0 || Y < 0 || X >= w || Y >= h || !V[j]) { far++; continue; } if (P[j] !== P[i]) { far++; if (V[j] !== V[i]) continue; } if (V[j] !== V[i]) { edge++; continue; } if (L[j] < 0) { L[j] = id; st[top++] = j; } } } const lim = (V[k] === 2 ? light : P[k] === 2 ? dark * 3 : dark) * (b.s / q * max(1, b.K / 3)) ** 2, d = c < lim && far <= 0.06 * (edge + far) ? smooth(1, 0.55, c / lim) : 0; S.push(d); if (d) any = 1; }
        if (!any) return; const near = new Uint8Array(n); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) if (L[i] >= 0 && S[L[i]]) for (let Y = max(0, y - 1); Y <= min(h - 1, y + 1); Y++) for (let X = max(0, x - 1); X <= min(w - 1, x + 1); X++) near[Y * w + X] = 1;
        for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) {
            const cx = (x / q) | 0, cy = (y / q) | 0; if (!near[cy * w + cx] || b.MAT[i]) continue; const v = tone[i], side = v >= th ? 2 : 1, o = abs(v - th) < 0.05 ? 3 - side : 0; let d = V[cy * w + cx] === side ? S[L[cy * w + cx]] : -1, e = 1, got = 0;
            if (d < 0 || (!d && o)) { let z = -1; for (let Y = max(0, cy - 1); Y <= min(h - 1, cy + 1); Y++) for (let X = max(0, cx - 1); X <= min(w - 1, cx + 1); X++) { const j = Y * w + X; if (V[j] === side && d < 0) z = max(z, S[L[j]]); if (o && V[j] === o) { got = 1; e = min(e, S[L[j]]); } } if (d < 0) d = max(0, z); }
            if (d) tone[i] = mix(v, side === 2 ? th - 0.05 : th + 0.05, d); else if (got && e) tone[i] = mix(v, side === 2 ? th + 0.05 : th - 0.05, e);   // and the seam round it, on the other side
        }
    }
    // o: light, rim, pal, line, threshold, rimWidth, eye as in dog(); coat { base, … }: another dog's colours; marks false: no creases.
    function body(b, o = {}) {
        b.paint = 'cel';
        const s = b.s, w = b.w, h = b.h, n = w * h, pal = { ...FIRE, ...o.pal }, L0 = o.light ?? [-0.56, -0.70, 0.44], rl = hypot(...(o.rim ?? [-0.66, -0.75])), RL = (o.rim ?? [-0.66, -0.75]).map((v) => v / rl), th0 = o.threshold ?? 0.26;
        const lw = 1.5 * (o.line ?? 0.72) * (o.weight ?? 1) * min(1, 9 / b.K) ** 0.55, wide = (g) => g.setTransform(s, 0, 0, s, -b.bx * s, -b.by * s), unit = (g) => g.setTransform(1, 0, 0, 1, 0, 0), ao = blur(b.AO, w, h, 1.6 * s), tone = new Float32Array(n);
        for (let i = 0; i < n; i++) tone[i] = b.A[i] ? b.NX[i] * L0[0] + b.NY[i] * L0[1] + b.NZ[i] * L0[2] - ao[i] * 0.5 - b.FAR[i] * 0.12 : 0;
        if (o.shade) for (let i = 0; i < n; i++) if (b.A[i]) tone[i] -= 0.9 * o.shade[i];   // what another thing's shadow covers (World.hound)
        if (b.head && b.K > 4.5 && b.RX) { const M = new Float32Array(n), T = new Float32Array(n), r = 0.36 * b.K * s; for (let i = 0; i < n; i++) if (b.A[i] && b.JAC[i] < 0.02 && (b.ID[i] === 1 || (b.ID[i] === 2 && b.RX[i] < 24))) { M[i] = b.ID[i] === 1 ? 1 : smooth(24, 14, b.RX[i]); T[i] = tone[i] * M[i]; } const m2 = blur(M, w, h, r), t2 = blur(T, w, h, r), e = smooth(4.5, 6, b.K); for (let i = 0; i < n; i++) if (M[i]) tone[i] = mix(tone[i], t2[i] / max(1e-4, m2[i]), M[i] * e); }   // near, the edge of the shade on her neck is one stroke, not the skin's every ripple
        if (o.tidy !== false && b.PART) { tidy(b, tone, th0 - 0.62, 50, 30); tidy(b, tone, th0, 62, 26); }
        const col = (a) => a.map(hex), K = { coat: col(pal.coat), cap: col(pal.cap), far: col(pal.far), farCap: col(pal.farCap), jac: col(pal.jacket ?? ['#c33a35', '#7a2046', '#48163c']), num: col(pal.number ?? ['#fbeede', '#9f8ab8', '#5c4c86']) }, nose = hex(pal.nose), MATS = { 1: col(['#5a1a2c', '#3a1026', '#2a0a1e']), 2: col(['#e2807a', '#a84a64', '#6d2c50']), 3: col(['#fff4de', '#c9b4c8', '#8d78a8']) };
        const c = cv(w, h), g = ctx(c, true), im = g.createImageData(w, h), D = im.data, coat = o.coat, C3 = [0, 0, 0], FC = o.faceColors ? { ...FACE, ...o.faceColors } : FACE; if (b.head) { Rig.lamp(b, o.glint ?? [L0[0], L0[1], 0.5]); for (const q of b.head.sides) q.crisp = 1; }
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const A = b.A[i]; if (!A) continue; const v = tone[i], vx = x < w - 1 && b.A[i + 1] ? tone[i + 1] - v : 0, vy = y < h - 1 && b.A[i + w] ? tone[i + w] - v : 0, gr = clamp(hypot(vx, vy) * 1.4, 0.002, 0.1), crease = b.FOLD && b.JAC[i] > 0.5 ? clamp(b.FOLD[i] / A / max(0.02, 1.4 * hypot(x < w - 1 ? b.FOLD[i + 1] - b.FOLD[i] : 0, y < h - 1 ? b.FOLD[i + w] - b.FOLD[i] : 0)) + 0.5) : 0, sh = max(crease, clamp((th0 - v) / gr + 0.5)), dk = max(crease && v < th0 ? crease : 0, clamp((th0 - 0.62 - v) / gr + 0.5)), cp = b.CAP[i], fr = b.FAR[i] > 0.01 ? clamp((b.FAR[i] - 0.42) * 40 + 0.5) * 0.85 : 0, mt = b.MAT[i], st = o.stripes ? Rig.stripe(b, i) : 0;
            for (let k = 0; k < 3; k++) {
                let p, q, r; if (mt) [p, q, r] = MATS[mt].map((z) => z[k]); else { p = mix(mix(K.coat[0][k], K.cap[0][k], cp), mix(K.far[0][k], K.farCap[0][k], cp), fr); q = mix(mix(K.coat[1][k], K.cap[1][k], cp), mix(K.far[1][k], K.farCap[1][k], cp), fr); r = mix(mix(K.coat[2][k], K.cap[2][k], cp), mix(K.far[2][k], K.farCap[2][k], cp), fr); }
                if (b.JAC[i]) { const j = b.JAC[i], u = max(b.NUM[i], b.TRIM[i]); p = mix(p, mix(K.jac[0][k], K.num[0][k], u), j); q = mix(q, mix(K.jac[1][k], K.num[1][k], u), j); r = mix(r, mix(K.jac[2][k], K.num[2][k], u), j); }
                if (st && !mt) { const e = st * (1 - b.JAC[i]); p = mix(p, p * 0.42, e); q = mix(q, q * 0.5, e); r = mix(r, r * 0.6, e); }
                D[i * 4 + k] = mix(mix(mix(p, q, sh), r, dk), nose[k], b.head ? 0 : b.NOSE[i]);
            }
            if (b.head) { const id = b.ID[i] - 1; if (id > 0 && id !== 5) { C3[0] = D[i * 4]; C3[1] = D[i * 4 + 1]; C3[2] = D[i * 4 + 2];
                // near: the brush says fur with a few ticks where the tone turns, laid along it
                if (b.FU && b.FU[i] && id < 3) { const u = b.RX[i], v = b.RY[i] + 0.7 * b.RZ[i], nr = smooth(0.2, 0.05, b.px), tick = smooth(0.4, 0.46, b.FU[i]) * smooth(0.02, 0.07, Deco.noise(u * 0.17, v * 0.23, 91) - mix(0.68, 0.54, nr) + 0.14 * sh * (1 - dk)); if (tick) { const q = (b.CAP[i] > 0.5 ? K.cap : K.coat)[sh > 0.5 ? 2 : 1]; for (let k = 0; k < 3; k++) C3[k] = mix(C3[k], q[k], tick * mix(0.45, 0.65, nr)); } }
                Rig.visage(b, i, C3, 0.1 + 0.3 * (1 - dk) + 0.45 * (1 - sh), FC); D[i * 4] = C3[0]; D[i * 4 + 1] = C3[1]; D[i * 4 + 2] = C3[2]; } }
            D[i * 4 + 3] = 255 * A;
        }
        g.putImageData(im, 0, 0);
        // rim and ink: contour by contour from the farthest, each wiped where a nearer part is seen
        const rimC = cv(w, h), rg = ctx(rimC), inkC = cv(w, h), ig = ctx(inkC), LS = Lines.contours(b, { clip: o.clip }), seen = {};
        const wipe = (gi) => { if (seen[gi]) return; const m = cv(w, h), q = ctx(m), im2 = q.createImageData(w, h); for (let i = 0; i < n; i++) if (b.PART[i] === gi + 1) im2.data[i * 4 + 3] = 255 * b.A[i]; q.putImageData(im2, 0, 0); seen[gi] = 1; for (const t of [rg, ig]) { unit(t); t.globalCompositeOperation = 'destination-out'; t.drawImage(m, 0, 0); t.globalCompositeOperation = 'source-over'; } };
        for (const { part, gi, of, S } of LS) {
            for (const k of of ?? [gi]) wipe(k); const fn = S.fine ?? 1, seed = Motion.hashStr(part) % 997, sm = S.map((p) => (/^(foot|hock|ear|jaw)/.test(p.part ?? part) ? 0.85 : 1)), small = max(...sm), far = b.FAR, at = (p) => { const x = clamp(floor((p.x - p.nx - b.bx) * s), 0, w - 1), y = clamp(floor((p.y - p.ny - b.by) * s), 0, h - 1); return far[y * w + x]; };
            const melt = S.map((p) => (p.vis && !p.edge ? smooth(1.6, 5.5, p.jump) : 0)), face = S.map((p) => { const d = p.nx * RL[0] + p.ny * RL[1]; return o.around ? max(d, o.around * (0.75 + 0.25 * d)) : d; });
            const R = smoothLoop(S.map((p, i) => { const f = smooth(0.12, 0.95, face[i]); return f <= 0 ? 0 : f * smooth(16, 60, p.jump) * (1 - 0.45 * at(p)) * (0.78 + 0.34 * noise(p.s * 0.045 + seed, 3.1)) * melt[i]; }), Math.round(3 / fn)).map((v) => (v < 0.05 ? 0 : v * (o.rimWidth ?? 3.6) * min(1, 14 / b.K))).map((v, i) => v * sm[i]);
            wide(rg); rg.fillStyle = '#fff'; ribbon(rg, S, R, 1);
            const wl = S.map((p, i) => { const under = smooth(-0.55, 0.75, -face[i]), hot = R[i] / (3.1 * sm[i]); let v = mix(0.62, 1.42, under) * (0.86 + 0.3 * noise(p.s * 0.06 + seed, 9.7)) * melt[i]; v *= 1 - 0.55 * smooth(0.35, 0.9, hot); if (hot > 0.45 && noise(p.s * 0.03 + seed * 1.7, 5.5) > 0.32) v = 0; return v; });
            const wi = smoothLoop(wl, Math.round(2 / fn)).map((v, i) => (v < 0.1 ? 0 : v * lw * sm[i] * (1 - 0.15 * at(S[i]))));
            for (let i = 0, N = wi.length; i < N; i++) { if (!wi[i] || (i && wi[i - 1])) continue; let j = i, m = 0; while (j < N && wi[j]) m = max(m, wi[j++]); if ((m < 0.5 * lw * small || j - i < 4 / fn) && i > 0 && j < N) wi.fill(0, i, j); }
            wide(ig); ig.fillStyle = pal.ink; ribbon(ig, S, wi, 0.55);
        }
        rg.globalCompositeOperation = 'source-in'; unit(rg);
        { const c2 = cv(w, h), q = ctx(c2), im2 = q.createImageData(w, h), E = im2.data, a = hex(pal.rim), e = hex(pal.rimCap), j = hex(pal.rimJacket ?? pal.rim), tg = hex(pal.rimTongue ?? '#ffa691'); for (let i = 0; i < n; i++) { if (!b.A[i]) continue; const cp = b.CAP[i], z = b.JAC[i], tn = b.ID[i] === 12; for (let k = 0; k < 3; k++) E[i * 4 + k] = tn ? tg[k] : mix(mix(a[k], e[k], cp), j[k], z); E[i * 4 + 3] = 255; } q.putImageData(im2, 0, 0); rg.drawImage(c2, 0, 0); }
        unit(g); g.globalCompositeOperation = 'source-atop'; g.drawImage(rimC, 0, 0); g.globalCompositeOperation = 'source-over';
        if (o.marks !== false) { wide(g); g.fillStyle = pal.ink; for (const m of Lines.marks(b)) { if (b.JAC[0] || m.len < 2.2 || (m.kind === 'throat' && (b.cloth || b.K > 4.5)) || (m.kind === 'blade' && b.cloth) || Array.from({ length: 21 }, (_, i) => i / 20).some((u) => { const f = u * (m.pts.length - 1), a = m.pts[floor(f)], c = m.pts[min(m.pts.length - 1, floor(f) + 1)], q = [mix(a[0], c[0], f % 1), mix(a[1], c[1], f % 1)], i = clamp(floor((q[1] - b.by) * s), 0, h - 1) * w + clamp(floor((q[0] - b.bx) * s), 0, w - 1), id = b.ID[i] - 1; return id > 0 && id < 5 || id > 9; })) continue; if (b.cloth) { const q = m.pts[m.pts.length >> 1], i = clamp(floor(((q[1] ?? q.y) - b.by) * s), 0, h - 1) * w + clamp(floor(((q[0] ?? q.x) - b.bx) * s), 0, w - 1); if (b.JAC[i] > 0.3) continue; } g.globalAlpha = 1 - 0.5 * m.far; pen(g, m.pts, m.w * lw, 0.5); } g.globalAlpha = 1; }
        g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(inkC, 0, 0);
        if (b.cloth) Rig.Basket.buckle(c, b, STEEL, o.light); if (b.head) { wide(g); g.fillStyle = pal.ink; const k = lw * clamp(b.head.kz / 0.42, 0.5, 1.4) * 0.72; for (const m of Rig.strokes(b)) if (!(b.head.young && /cheek|bone|corner|temple/.test(m.kind))) { const n = max(1, floor(m.p.length / 6)), p = m.p.filter((_, i) => i % n === 0 || i === m.p.length - 1); if (p.length > 1) pen(g, p, m.w * k * 1.1, m.kind === 'lid' ? 0.4 : 0.5); } unit(g); Rig.whiskers(c, b, (kd) => (kd === 'lash' ? pal.ink : 'rgba(255,240,220,.85)')); if (o.muzzle || b.pose.muzzle) Rig.muzzle(c, b, STEEL, o.light); }
        else Rig.faces(b, g, 1, (q, f) => face(q, Galga.features(b), f, pal, lw, o));
        return { canvas: c, b, put: (G, a) => b.put(G, c, a) };
    }
    // Tendons, ribs, toes: the drawing's own creases, as pen marks that start and die inside
    // the form. Grooves are the bumps with a negative height; ribs the narrow upright ones.
    function innerMarks(g, d, pal, lw) {
        g.fillStyle = pal.ink;
        d.parts.forEach((p) => {
            if (p.far) return; const pup = /^pup-/.test(p.n), ribs = [];
            for (const [x, y, rx, ry, a, H] of p.bumps ?? []) {
                const q = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)];
                if (!pup && H < 0 && ry < 2 && !/skull|ear/.test(p.n)) pen(g, [q(-rx * 0.55, 0.3), q(-rx * 0.1, -0.35), q(rx * 0.5, 0.2)], 0.95 * lw, 0.35);
                if (rx < 4 && ry > 10) ribs.push([x, y, ry, a]);
            }
            if (!pup) ribs.slice(0, 5).forEach(([x, y, ry, a], i) => { if (i === 3) return; const q = (u, v) => [x + u * cos(a) - v * sin(a), y + u * sin(a) + v * cos(a)]; pen(g, [q(2.4, -ry * (0.12 + 0.05 * i)), q(3.6, ry * 0.26), q(2.8, ry * (0.62 - 0.04 * i))], 0.8 * lw, 0.6); });
        });
    }
    function face(g, F, f, pal, lw, o) {
        const k = F.k, path = (p) => { g.beginPath(); Galga.closed(g, p); };
        // nose: wet leather, a flat highlight and the fire on its upper edge
        g.fillStyle = pal.nose; path(F.nose); g.fill();
        g.save(); path(F.nose); g.clip(); const nx = F.nose.reduce((a, p) => a + p[0], 0) / F.nose.length, ny = F.nose.reduce((a, p) => a + p[1], 0) / F.nose.length;
        g.fillStyle = '#6d5a86'; g.beginPath(); g.ellipse(nx + 0.4 * k, ny - 3.4 * k, 3.4 * k, 1.7 * k, 0.75, 0, TAU); g.fill(); g.fillStyle = '#ffd9a0'; g.beginPath(); g.ellipse(nx - 0.8 * k, ny - 4.6 * k, 1.7 * k, 0.75 * k, 0.6, 0, TAU); g.fill(); g.restore();
        g.fillStyle = '#120a16'; pen(g, F.nostril.filter((_, i) => i % 5 === 0), 1.5 * k, 0.6);
        g.fillStyle = pal.ink; const thin = (p) => p.filter((_, i) => i % 5 === 0);
        pen(g, thin(F.mouth), 1.5 * lw, 0.3); if (!F.pup && !f.young) pen(g, thin(F.cheek), 0.95 * lw, 0.5);
        eye(g, f, o.eye ?? 1);
        for (const q of F.feet) { g.fillStyle = pal.ink; g.globalAlpha = q.far ? 0.75 : 1; for (const p of q.toes) pen(g, thin(p), 0.95 * lw * q.k, 0.4); for (const p of q.nails) pen(g, [[(p[0][0] + p[3][0]) / 2, (p[0][1] + p[3][1]) / 2], p[1], p[2]], 1.15 * q.k, 0.3); g.globalAlpha = 1; }
    }
    // A sighthound's eye: a dark oval rim of bare skin, a big dark iris that fills it, a sliver of white
    // at the back corner when she is afraid, the fire in it once and the searchlight once.
    function eye(g, f, z) {
        const pup = f.pup, c = pup ? [47, 4] : [45, 1.4], M = (pts) => f.P(pts.map(([x, y, q]) => (q ? [c[0] + x * z, c[1] + y * z, q] : [c[0] + x * z, c[1] + y * z]))), sh = (pts, col) => { g.fillStyle = col; g.beginPath(); Galga.closed(g, M(pts)); g.fill(); };
        const el = (x, y, rx, ry, a, col) => { const q = M([[x, y]])[0], u = f.K * z; g.fillStyle = col; g.beginPath(); g.ellipse(q[0], q[1], rx * u, ry * u, a + f.rot, 0, TAU); g.fill(); };
        // the lid on its way down: the edge of it at this moment, from corner to corner
        const op = min(1, f.open ?? 1), yl = mix(pup ? 1.9 : 2.7, pup ? -4 : -5.5, op), lid = pup ? [[-6, 0.4], [-3, yl * 0.8], [0.5, yl], [4, yl * 0.75], [7.2, 2.2]] : [[-7, -0.6], [-3.6, yl * 0.82], [0.4, yl], [4.4, yl * 0.72 + 0.4], [8.4, 2.6]];
        if (f.open < 0.05) { if (!pup) { g.fillStyle = '#1c0d18'; pen(g, M(lid), 1.35 * f.K * z, 0.5); } return; }
        const E = pup
            ? { rim: [[-6, 0.2, 1], [-3.6, -2.9], [0.4, -4], [4, -2.7], [7.2, 2.2, 1], [3.2, 3.6], [-0.8, 3.9], [-4, 2.6]], in: [[-4.7, 0.2], [-2.8, -1.8], [0.4, -2.7], [3.3, -1.7], [5.4, 1.4], [2.8, 2.6], [-0.7, 2.9], [-3.3, 1.8]], iris: [0.7, 0.2, 3.7, 3.5], pupil: [0.9, 0, 2.1, 2.0] }
            : { rim: [[-7.0, -1.2, 1], [-4.7, -4.1], [-0.6, -5.6], [3.6, -4.7], [6.2, -1.6], [8.4, 2.6, 1], [4.9, 3.8], [0.3, 4.5], [-4.2, 3.0]], in: [[-5.7, -1.0], [-4.0, -3.1], [-0.6, -4.5], [3.1, -3.7], [5.1, -1.2], [5.9, 1.1], [3.8, 2.8], [0.2, 3.5], [-3.6, 2.2]], iris: [0.75, -0.45, 4.95, 4.75], pupil: [1.3, -0.6, 2.7, 2.7] };
        if (f.young) Object.assign(E, { rim: [[-6.8, 0.6, 1], [-4.8, -4.4], [-0.2, -6.4], [4.4, -5], [6.6, -1], [7, 2.8, 1], [4, 5], [0, 5.7], [-4.2, 4]], in: [[-5.6, 0.4], [-4, -3.5], [-0.2, -5.2], [3.8, -4], [5.5, -0.6], [5.2, 2.2], [3, 3.9], [0, 4.5], [-3.4, 3]], iris: [0.2, -0.3, 5.3, 5.2], pupil: [0.5, -0.4, 3.2, 3.2] });
        sh(E.rim, '#1c0d18'); g.save(); g.beginPath(); Galga.closed(g, M(E.in)); g.clip();
        sh(E.rim, pup ? '#54303a' : '#bfa0b2');
        const [ix, iy, rx, ry] = E.iris; el(ix, iy, rx + 0.45, ry + 0.45, 0, '#1f0b10'); el(ix, iy, rx, ry, 0, '#55200f'); el(ix - 0.3, iy + ry * 0.40, rx * 0.84, ry * 0.5, 0.08, '#84390f'); el(ix - rx * 0.3, iy + ry * 0.62, rx * 0.42, ry * 0.17, 0.25, '#cf7826');
        el(...E.pupil, 0, '#12070c'); sh([[-7, -7], [7, -7], [7.4, -1.6], [3.4, iy - ry * 0.62], [-0.4, iy - ry * 0.78], [-4.2, iy - ry * 0.5], [-7, 0]], '#2a1016');
        g.restore();
        // the fire behind her, small and shaped like itself, and the lamp ahead
        const fx = ix - rx * 0.42, fy = iy - ry * 0.36, u = pup ? 0.8 : 1; sh([[fx - 1.35 * u, fy + 0.5 * u], [fx - 0.9 * u, fy - 0.8 * u], [fx - 0.1 * u, fy - 1.5 * u, 1], [fx + 0.5 * u, fy - 0.5 * u], [fx + 1.25 * u, fy - 0.7 * u, 1], [fx + 1.1 * u, fy + 0.7 * u], [fx, fy + 1.1 * u]], '#ffc163'); el(fx - 0.1 * u, fy + 0.2 * u, 0.62 * u, 0.5 * u, 0, '#fff4d6');
        el(ix + rx * 0.52, iy - ry * 0.16, 0.62 * u, 0.8 * u, 0.2, '#bfe9f7');
        if (op < 0.95) {
            g.save(); g.beginPath(); Galga.closed(g, M(E.rim)); g.clip(); sh([[-9, -9, 1], [10, -9, 1], [10, 2.8, 1], ...[...lid].reverse(), [-9, -0.4, 1]], '#c56a38'); g.restore();
            g.fillStyle = '#1c0d18'; pen(g, M(lid), 1.5 * f.K * z, 0.5);
        }
        // the wet edge of the lower lid
        g.fillStyle = '#d98a63'; pen(g, M(pup ? [[-3.2, 2.5], [-0.6, 3.4], [3, 3]] : [[-3.6, 2.6], [0.2, 3.85], [4.6, 3.1]]), 0.62 * f.K * z, 0.5);
    }

    // ============ THE BOARD: gouache =====================================================
    // A picture to paint from: colour, the way the brush should run, and (optional) cover.
    const picture = (w, h) => ({ w, h, R: new Float32Array(w * h), G: new Float32Array(w * h), B: new Float32Array(w * h), F: new Float32Array(w * h), A: null });
    function fromCanvas(c, flow, alpha) {
        const w = c.width, h = c.height, p = picture(w, h), D = ctx(c, true).getImageData(0, 0, w, h).data, n = w * h; if (alpha) p.A = new Float32Array(n);
        for (let i = 0; i < n; i++) { p.R[i] = D[i * 4]; p.G[i] = D[i * 4 + 1]; p.B[i] = D[i * 4 + 2]; if (alpha) p.A[i] = D[i * 4 + 3] / 255; }
        if (typeof flow === 'function') for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) p.F[i] = flow(x, y); else if (flow) p.F.set(flow);
        return p;
    }
    function toCanvas(p) { const c = cv(p.w, p.h), g = ctx(c), im = g.createImageData(p.w, p.h), D = im.data; for (let i = 0; i < p.w * p.h; i++) { D[i * 4] = p.R[i]; D[i * 4 + 1] = p.G[i]; D[i * 4 + 2] = p.B[i]; D[i * 4 + 3] = p.A ? p.A[i] * 255 : 255; } g.putImageData(im, 0, 0); return c; }
    // Repaints a picture with a flat brush, large to small. Every dab has bristles: streaks of
    // slightly different paint, a clean start and a dry, ragged end. Small brushes only go
    // where the large ones missed the picture, as a painter would.
    // o: { k (px per unit), sizes [[length, width, cover, tolerance], …] in units, seed, jitter, dry,
    //      twin: { p, x0, y0, x1, y1 } }: a second picture of the same subject in another light, laid
    //      inside that window (in pixels) by the very same dabs. Returned as out.twin.
    function brushwork(p, o) {
        const { w, h } = p, n = w * h, k = o.k, r = Motion.rng(o.seed ?? 'board'), jt = o.jitter ?? 7, dry = o.dry ?? 0.35;
        const out = { ...p, R: new Float32Array(n), G: new Float32Array(n), B: new Float32Array(n) };
        const T = 512, tone = Float32Array.from({ length: T }, () => r() * 2 - 1), reach = Float32Array.from({ length: T }, () => r()), gap = Float32Array.from({ length: T }, () => r());
        { const q = 14 * k, a = blur(p.R, w, h, q, 2), b = blur(p.G, w, h, q, 2), c = blur(p.B, w, h, q, 2); out.R.set(a); out.G.set(b); out.B.set(c); }
        const tw = o.twin, q2 = tw && { ...tw.p, R: blur(tw.p.R, w, h, 14 * k, 2), G: blur(tw.p.G, w, h, 14 * k, 2), B: blur(tw.p.B, w, h, 14 * k, 2) }; if (tw) out.twin = q2;
        for (const [len0, wid0, cover, tol] of o.sizes) {
            const L = len0 * k, W = max(1.6, wid0 * k), sr = W * 0.3, a = blur(p.R, w, h, sr, 2), b = blur(p.G, w, h, sr, 2), c = blur(p.B, w, h, sr, 2), a2 = tw && blur(tw.p.R, w, h, sr, 2), b2 = tw && blur(tw.p.G, w, h, sr, 2), c2 = tw && blur(tw.p.B, w, h, sr, 2);
            const N = round(n * cover / (L * W)), nb = max(3, W / max(1.1, 1.25 * k));
            for (let q = 0; q < N; q++) {
                const cx = r() * w, cy = r() * h, r1 = r(), r2 = r(), r3 = r(), r4 = r(), r5 = r(), i = (cy | 0) * w + (cx | 0);
                if (p.A && p.A[i] < 0.35) continue;
                const both = tw && cx > tw.x0 && cx < tw.x1 && cy > tw.y0 && cy < tw.y1; let one = true, two = both;
                if (tol) { const lim = tol * (0.6 + 0.8 * r5); one = abs(a[i] - out.R[i]) + abs(b[i] - out.G[i]) + abs(c[i] - out.B[i]) >= lim; two = both && (one || abs(a2[i] - q2.R[i]) + abs(b2[i] - q2.G[i]) + abs(c2[i] - q2.B[i]) >= lim); if (!one && !two) continue; }
                const an = p.F[i] + (r1 - 0.5) * (o.wander ?? 0.5), ca = cos(an), sa = sin(an), hl = L * (0.32 + 0.34 * r2), hw = W * (0.36 + 0.26 * r3), cu = (r4 - 0.5) * 0.9 / max(8, L), sd = (r5 * T) | 0;
                const lum = (r3 - 0.5) * jt * 1.6, cr = a[i] + lum + (r1 - 0.5) * jt, cg = b[i] + lum + (r4 - 0.5) * jt * 0.7, cb = c[i] + lum + (r2 - 0.5) * jt * 1.3, dr2 = two ? a2[i] + lum + (r1 - 0.5) * jt : 0, dg2 = two ? b2[i] + lum + (r4 - 0.5) * jt * 0.7 : 0, db2 = two ? c2[i] + lum + (r2 - 0.5) * jt * 1.3 : 0, R0 = hypot(hl, hw) + 2, flip = r2 > 0.5 ? 1 : -1;
                const x0 = max(0, floor(cx - R0)), x1 = min(w - 1, ceil(cx + R0)), y0 = max(0, floor(cy - R0)), y1 = min(h - 1, ceil(cy + R0));
                for (let y = y0; y <= y1; y++) for (let x = x0, j = y * w + x0; x <= x1; x++, j++) {
                    const dx = x - cx, dy = y - cy, u = (dx * ca + dy * sa) * flip, v = -dx * sa + dy * ca - cu * u * u, av = abs(v); if (av > hw + 0.6 || abs(u) > hl + 1) continue;
                    const br = (v / hw * 0.5 + 0.5) * nb, bi = floor(br), bf = br - bi, m0 = (sd + bi) & 511, m1 = (m0 + 1) & 511, rc = reach[m0] + (reach[m1] - reach[m0]) * bf, tn = tone[m0] + (tone[m1] - tone[m0]) * bf;
                    let al = min(1, hw + 0.6 - av); const end = hl * (0.52 + 0.5 * rc) - u, st = u + hl * (0.93 + 0.07 * rc); if (end <= 0 || st <= 0) continue;
                    al *= min(1, end * 0.55 / k) * min(1, st);
                    const dr = u / hl; if (dr > 0 && gap[m0] < dry * dr) al *= 0.25;
                    const t = tn * jt * 0.75; if (two) { q2.R[j] += (dr2 + t - q2.R[j]) * al; q2.G[j] += (dg2 + t - q2.G[j]) * al; q2.B[j] += (db2 + t * 1.1 - q2.B[j]) * al; if (!one) continue; } out.R[j] += (cr + t - out.R[j]) * al; out.G[j] += (cg + t - out.G[j]) * al; out.B[j] += (cb + t * 1.1 - out.B[j]) * al;
                }
            }
        }
        return out;
    }

    // Smoke as a painter masses it: big lobes with smaller lobes on them, each a turned form,
    // lit by the fires beneath. Returns depth, normals and cover; `light` turns them into tone.
    // lobes: [x, y, z, r, seed] in units; box in units; q: px per unit.
    function billows(box, q, lobes, o = {}) {
        const w = ceil(box.w * q), h = ceil(box.h * q), n = w * h, Z = new Float32Array(n).fill(-1e6), NX = new Float32Array(n), NY = new Float32Array(n), NZ = new Float32Array(n), A = new Float32Array(n), MX = new Float32Array(n), MY = new Float32Array(n), ID = new Int32Array(n).fill(-1);
        const WX = new Float32Array(n), WY = new Float32Array(n), wf = o.warp ?? 0.009, wa = o.warpAmp ?? 26, fine = o.fine ?? 5;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = box.x + x / q, Y = box.y + y / q; WX[i] = X + wa * fbm(X * wf, Y * wf, 2) + fine * fbm(X * wf * 5, Y * wf * 5, 3); WY[i] = Y + wa * fbm(X * wf + 31, Y * wf + 17, 2) + fine * fbm(X * wf * 5 + 9, Y * wf * 5 + 5, 3); }
        const all = [], r = Motion.rng(o.seed ?? 'smoke'), pad = wa + fine;
        const kids = o.kids ?? [11, 6];
        // a lobe is a solid ball with smaller balls bedded in its skin, most of them on its crown
        const add = (x, y, z, R, lv, id, top) => {
            all.push([x, y, z, R, id, top]); if (lv <= 0 || R < (o.least ?? 16)) return;
            const m = kids[kids.length - lv] ?? 6, off = r() * TAU;
            for (let i = 0; i < m; i++) { const a = off + (i + r() * 0.7) / m * TAU, e = 0.35 + 0.65 * r(), zz = sqrt(max(0, 1 - e * e)), rr = R * (0.34 + 0.20 * r()); add(x + cos(a) * e * (R - rr * 0.55), y + sin(a) * e * (R - rr * 0.55), z + zz * (R - rr * 0.55), rr, lv - 1, id, top); }
        };
        lobes.forEach((l, i) => add(l[0], l[1], l[2] ?? 0, l[3], o.levels ?? 2, i, l));
        for (const [X, Y, z, R, id, T] of all) {
            const x0 = max(0, floor((X - R - pad - box.x) * q)), x1 = min(w - 1, ceil((X + R + pad - box.x) * q)), y0 = max(0, floor((Y - R - pad - box.y) * q)), y1 = min(h - 1, ceil((Y + R + pad - box.y) * q)), R2 = R * R;
            for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x0; x <= x1; x++, i++) { const dx = WX[i] - X, dy = WY[i] - Y, d = R2 - dx * dx - dy * dy; if (d <= 0) continue; const s = sqrt(d), zz = z + s; A[i] = max(A[i], min(1, s * q * 0.35)); if (zz > Z[i]) { Z[i] = zz; NX[i] = dx / R; NY[i] = dy / R; NZ[i] = s / R; ID[i] = id; MX[i] = clamp((WX[i] - T[0]) / T[3], -1.2, 1.2); MY[i] = clamp((WY[i] - T[1]) / T[3], -1.2, 1.2); } }
        }
        const zf = Float32Array.from(Z, (v) => (v < -1e5 ? 0 : v)), sc = o.crease ?? 15, zb = blur(zf, w, h, sc * q), AO = new Float32Array(n);
        for (let i = 0; i < n; i++) AO[i] = A[i] ? clamp((zb[i] - zf[i]) / (sc * 2.6) + 0.06) : 0;
        return { w, h, q, box, Z, NX, NY, NZ, MX, MY, A, AO, ID, lobes: all };
    }

    // ============ BACKLIT EFFECTS ========================================================
    // One tongue of fire: a spine that sways and hooks at the tip, thick low down, pinched and
    // swollen as it climbs. T: { x, y, h, w, lean, curl, ph, rate }. f: how much of it (inner
    // layers are shorter and thinner). Returns a closed contour.
    function tongue(T, t, fh = 1, fw = 1, s0 = 0, s1 = 1) {
        const N = 22, L = [], R = [], a = t * T.rate + T.ph, H = T.h * fh * (0.86 + 0.14 * sin(TAU * a * 0.7 + T.ph * 9)), cs = T.curl ?? 0, P = [];
        for (let i = 0; i <= N; i++) {
            const s = s0 + (s1 - s0) * i / N, e = max(0, s - 0.6) / 0.4;
            const sway = T.h * 0.085 * s * sin(TAU * (1.05 * s - a) + T.ph * 5) + T.h * 0.03 * s * sin(TAU * (2.3 * s - a * 1.7) + T.ph * 11);
            P.push([T.x + (T.lean ?? 0) * T.h * pow(s * fh, 1.45) + sway + cs * T.h * 0.17 * e * e, T.y - H * (s - 0.16 * abs(cs) * e * e * e), s]);
        }
        for (let i = 0; i <= N; i++) {
            const p = P[i], u = P[max(0, i - 1)], v = P[min(N, i + 1)], d = hypot(v[0] - u[0], v[1] - u[1]) || 1, s = p[2], l = (s - s0) / (s1 - s0);
            const cap = s0 > 0 ? pow(max(0, sin(PI * pow(l, 0.62))), 0.9) * 0.8 : pow(max(0, 1 - s), 0.9) * (1 - 0.18 * s);
            const wd = T.w * fw * 0.5 * cap * (1 + 0.30 * sin(TAU * (1.45 * s - a * 1.25) + T.ph * 7) * smooth(0, 0.3, s));
            const nx = -(v[1] - u[1]) / d * wd, ny = (v[0] - u[0]) / d * wd, bias = 1 + 0.35 * sin(TAU * (0.9 * s - a) + T.ph * 3);
            L.push([p[0] + nx * bias, p[1] + ny * bias]); R.push([p[0] - nx * (2 - bias), p[1] - ny * (2 - bias)]);
        }
        return [...L, ...R.reverse()];
    }
    const trace = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
    // A sheet of fire. Three drawings (outer, middle, inner) go to the three channels of one
    // matte; a small blur and a hard threshold run the tongues together the way ink does, so
    // necks and forks are round and tips stay sharp; then each is filled like a coloured gel.
    // o: { box, q (px per unit of the matte), tongues, masses [[pts, level], …], holes, licks, soft, pal, k }
    const FLAME = { outer: [[0, '#7c1022'], [0.4, '#b3211a'], [1, '#d94114']], mid: [[0, '#d9430f'], [0.5, '#f26a14'], [1, '#fb8f22']], inner: [[0, '#fb9a24'], [0.5, '#ffc23c'], [1, '#ffd963']], core: '#fff2b4' };
    const pals = new Map();
    function fire(o, t) {
        const { box, q } = o, w = ceil(box.w * q), h = ceil(box.h * q), a = cv(w, h), g = ctx(a, true);
        g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.setTransform(q, 0, 0, q, -box.x * q, -box.y * q); g.globalCompositeOperation = 'lighter';
        const lay = [['#ff0000', 1, 1], ['#00ff00', 0.76, 0.66], ['#0000ff', 0.5, 0.4]];
        for (const [pts, lv] of o.masses ?? []) for (let i = 0; i <= lv; i++) { g.fillStyle = lay[i][0]; trace(g, pts(i, t)); g.fill(); }
        lay.forEach(([c, fh, fw], i) => {
            g.fillStyle = c;
            for (const T of o.tongues) { if ((T.lv ?? 2) < i) continue; trace(g, tongue(T, t, fh * (1 - 0.12 * i * (0.5 + 0.5 * sin(T.ph * 37 + i))), fw)); g.fill(); }
            for (const T of o.licks ?? []) { if (i > 1) continue; const p = (((t * T.rate * 0.8 + T.ph * 3.7) % 1) + 1) % 1, z = sin(PI * pow(p, 0.7)); if (z < 0.12) continue; const Q = { ...T, h: T.h * (0.5 + 0.7 * z), w: T.w * z, x: T.x + (T.lean ?? 0) * T.rise * p, y: T.y - T.rise * p }; trace(g, tongue(Q, t, 1, i ? 0.5 : 1, i ? 0.22 : 0.06, i ? 0.86 : 1)); g.fill(); }
        });
        g.globalCompositeOperation = 'multiply';
        for (const H of o.holes ?? []) { const p = (((t * H.rate + H.ph) % 1) + 1) % 1, z = sin(PI * p); if (z < 0.1) continue; g.fillStyle = H.lv === 1 ? '#ff00ff' : H.lv === 2 ? '#ffff00' : '#000000'; trace(g, tongue({ ...H, h: H.h * z, w: H.w * z, y: H.y - H.rise * p }, t, 1, 1, 0.05, 1)); g.fill(); }
        const k = o.k, W = ceil(box.w * k), Hh = ceil(box.h * k), b = cv(W, Hh), bg = ctx(b, true); bg.filter = `blur(${(o.soft ?? 1.6) * k}px)`; bg.imageSmoothingQuality = 'high'; bg.drawImage(a, 0, 0, W, Hh); bg.filter = 'none';
        // a second, wider blur of the same matte: how deep inside the flame a point is
        const sw = ceil(W / 6), sh = ceil(Hh / 6), s1 = cv(sw, sh), s1g = ctx(s1, true); s1g.filter = `blur(${(o.deep ?? 9) * k / 6}px)`; s1g.drawImage(b, 0, 0, sw, sh);
        const im = bg.getImageData(0, 0, W, Hh), D = im.data, E = s1g.getImageData(0, 0, sw, sh).data;
        const P = { ...FLAME, ...o.pal }, key = JSON.stringify(P); if (!pals.has(key)) pals.set(key, [ramp(P.outer), ramp(P.mid), ramp(P.inner), hex(P.core)]);
        const [r0, r1, r2, core] = pals.get(key), c0 = [0, 0, 0], c1 = [0, 0, 0], c2 = [0, 0, 0], sl = 1 / (255 * 0.17);
        for (let y = 0, i = 0; y < Hh; y++) for (let x = 0; x < W; x++, i += 4) {
            const R = D[i]; if (R < 60) { D[i + 3] = 0; continue; }
            const eu = min(sw - 1.01, max(0, x / 6 - 0.5)), ev = min(sh - 1.01, max(0, y / 6 - 0.5)), ei = eu | 0, ej = ev | 0, ef = eu - ei, eg = ev - ej, e = (ej * sw + ei) * 4, e2 = e + 4, e3 = e + sw * 4, e4 = e3 + 4, w1 = (1 - ef) * (1 - eg), w2 = ef * (1 - eg), w3 = (1 - ef) * eg, w4 = ef * eg, S = (c) => (E[e + c] * w1 + E[e2 + c] * w2 + E[e3 + c] * w3 + E[e4 + c] * w4) / 255, a0 = clamp((R - 118) * sl), a1 = clamp((D[i + 1] - 118) * sl), a2 = clamp((D[i + 2] - 118) * sl);
            r0(S(0) * 1.05 - 0.05, c0); if (a1 > 0) { r1(S(1) * 1.1 - 0.05, c1); for (let c = 0; c < 3; c++) c0[c] += (c1[c] - c0[c]) * a1; }
            if (a2 > 0) { const dp = S(2); r2(dp, c2); const cr = smooth(0.66, 0.9, dp); for (let c = 0; c < 3; c++) c0[c] += (c2[c] + (core[c] - c2[c]) * cr - c0[c]) * a2; }
            D[i] = c0[0]; D[i + 1] = c0[1]; D[i + 2] = c0[2]; D[i + 3] = 255 * a0 * (o.alpha ?? 1);
        }
        bg.putImageData(im, 0, 0); return { canvas: b, box };
    }
    // The halo of an exposed matte: the film's own, red outside, warm inside. Added light.
    function halation(g, src, box, r, a, tint = '#ff5a1c') {
        const q = 0.25, c = cv(src.width * q * 0.5 + 40, src.height * q * 0.5 + 40), h = ctx(c), k = src.width / box.w, z = q * 0.5;
        h.filter = `blur(${r * k * z}px)`; h.drawImage(src, 20, 20, src.width * z, src.height * z); h.filter = 'none'; h.globalCompositeOperation = 'source-atop'; h.globalAlpha = 0.55; h.fillStyle = tint; h.fillRect(0, 0, c.width, c.height);
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.imageSmoothingQuality = 'high'; const u = 1 / (k * z); g.drawImage(c, box.x - 20 * u, box.y - 20 * u, c.width * u, c.height * u); g.restore();
    }
    // ---- the camera of the set: metres to the stage, pitch and all ------------------------
    function camera({ f = 1350, h = 0.18, horizon = 640, cx = 800, cy = 450 } = {}) {
        const p = Math.atan((horizon - cy) / f), S = sin(p), C = cos(p);
        return {
            f, h, horizon,
            at(X, Y, Z) { const y = Y - h, zc = max(0.05, y * S + Z * C); return [cx + f * X / zc, cy - f * (y * C - Z * S) / zc, f / zc]; },
            ground(x, y) { const dy = f * S + (cy - y) * C, dz = f * C - (cy - y) * S; if (dy >= -1e-3) return null; const t = -h / dy; return [(x - cx) * t, dz * t]; },
        };
    }
    // ============ THE FILM ================================================================
    // Grain, softness of the gate, a red halo on what is really bright, a warm fade.
    let grains = null;
    function film(c, t, env, o = {}) {
        const W = env.px[0], H = env.px[1], k = env.k;
        if (!grains || grains.W !== W) {
            const r = Motion.rng('grain'), G = [];
            for (let f = 0; f < 3; f++) {
                const n = W * H, a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = r() + r() + r() - 1.5; const b = blur(a, W, H, 0.62 * k, 1), e = new Float32Array(n); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; e[i] = (a[i] * 0.45 + a[y * W + min(W - 1, x + 1)] * 0.25 + a[min(H - 1, y + 1) * W + x] * 0.25) + b[i] * 1.3; }
                const g2 = cv(W, H), q = ctx(g2), im = q.createImageData(W, H), D = im.data; for (let i = 0; i < n; i++) { const v = 128 + e[i] * 46; D[i * 4] = v + (a[(i * 7 + 13) % n]) * 7; D[i * 4 + 1] = v; D[i * 4 + 2] = v + (a[(i * 5 + 101) % n]) * 11; D[i * 4 + 3] = 255; } q.putImageData(im, 0, 0); G.push(g2);
            }
            grains = { W, G };
        }
        const fr = round(t * 24), r = Motion.rng('gate' + fr), src = c.canvas;
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
        const sw = ceil(W / 5), sh = ceil(H / 5), s = cv(sw, sh), sg = ctx(s); sg.imageSmoothingQuality = 'high'; sg.drawImage(src, 0, 0, sw, sh);
        const hi = cv(sw, sh), hg = ctx(hi); hg.drawImage(s, 0, 0); hg.globalCompositeOperation = 'multiply'; hg.drawImage(s, 0, 0); hg.drawImage(hi, 0, 0); hg.fillStyle = '#ff7a3a'; hg.fillRect(0, 0, sw, sh);
        const hb = cv(sw, sh), bg = ctx(hb); bg.filter = `blur(${7 * k / 5}px)`; bg.drawImage(hi, 0, 0);
        c.globalCompositeOperation = 'screen'; c.globalAlpha = o.halation ?? 0.34; c.imageSmoothingQuality = 'high'; c.drawImage(hb, 0, 0, W, H);
        c.globalCompositeOperation = 'source-over'; c.globalAlpha = o.soft ?? 0.3; const so = cv(W, H), og = ctx(so); og.filter = `blur(${0.85 * k}px)`; og.drawImage(src, 0, 0); c.drawImage(so, 0, 0);
        c.globalAlpha = 1; c.globalCompositeOperation = 'multiply'; const v = c.createRadialGradient(W * 0.5, H * 0.48, H * 0.45, W * 0.5, H * 0.5, W * 0.66); v.addColorStop(0, '#fff6ea'); v.addColorStop(0.6, '#f6e6de'); v.addColorStop(1, '#a898b0'); c.fillStyle = v; c.fillRect(0, 0, W, H);
        c.globalCompositeOperation = 'screen'; c.fillStyle = '#150c12'; c.fillRect(0, 0, W, H);
        for (let i = 0; i < 7; i++) { const x = r() * W, y = r() * H, q = (0.5 + 0.9 * r()) * k; c.fillStyle = r() < 0.6 ? 'rgba(210,190,180,.5)' : 'rgba(255,240,220,.7)'; c.beginPath(); c.ellipse(x, y, q * (1 + r()), q * 0.7, r() * 3, 0, TAU); c.fill(); }
        c.globalCompositeOperation = 'overlay'; c.globalAlpha = (o.grain ?? 0.15) * (typeof Film !== 'undefined' && Film.finish && !Film.raw ? 0.12 : 1); const G = grains.G[fr % 3], fx = r() > 0.5 ? -1 : 1, fy = r() > 0.5 ? -1 : 1; c.translate(fx < 0 ? W : 0, fy < 0 ? H : 0); c.scale(fx, fy); c.drawImage(G, 0, 0);
        c.restore();
    }

    return { FACE, picture, fromCanvas, toCanvas, brushwork, billows, tongue, trace, fire, halation, camera, film, clamp, mix, smooth, cv, ctx, hex, css, noise, fbm, ramp, blur, contour, ribbon, pen, dog, body, FIRE };
})();
