// Spray: the drawing of the race, over the whole picture. A shot has built its things and lit them;
// here an illustrator of 1935 draws them: a brush line in blue-black, and colour blown through masks.
//
// What such a poster really does:
//  1. FEW TONES. A form is three or four flat values of its own colour. Nothing slides smoothly from
//     light to dark over the whole of it: that is what a model in a computer does.
//  2. ONE SIDE OF A TONE IS CUT, THE OTHER IS SPRAYED. Where the mask lay the edge is sharp; away from
//     it the paint thins out into dots one can count.
//  3. THE LINE is a loaded brush: fat where a form turns into shade or presses on another, a hair where
//     light falls on it, gone where the light eats it. It is never black, never of one width.
//  4. THE DARK IS ONE NAVY, and the shadows of everything fall into it.
//  5. LIGHTS ARE CUT OUT like paper: the cream of the sheet itself.
//
// Spray.paint(px, w, h, o): in place, RGBA bytes, pure. o: { ink, line, tones, dots, seed }
const Spray = (() => {
    const { min, max, abs, sqrt, floor, round, sin, cos, atan2, PI, hypot, exp, pow } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
    const hash = (a, b, c) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483589); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
    // dots thrown by the air: one in every cell of a jittered net, each of its own size. 0 in the heart of a dot, 1 away from all
    const nets = new Map(); function dots(w, h, cell, seed) {
        const key = [w, h, cell, seed].join(); if (nets.has(key)) return nets.get(key); const D = new Float32Array(w * h).fill(9), nx = floor(w / cell) + 2, ny = floor(h / cell) + 2;
        for (let j = -1; j < ny; j++) for (let k = -1; k < nx; k++) { const x = (k + hash(k, j, seed)) * cell, y = (j + hash(k, j, seed + 1)) * cell, r = cell * (0.75 + 0.9 * hash(k, j, seed + 2) ** 2); for (let yy = max(0, floor(y - 2 * cell)); yy < min(h, y + 2 * cell); yy++) for (let xx = max(0, floor(x - 2 * cell)); xx < min(w, x + 2 * cell); xx++) { const d = hypot(xx - x, yy - y) / r; if (d < D[yy * w + xx]) D[yy * w + xx] = d; } }
        // made even: the share of the sheet under each level is the level itself
        const s = Float32Array.from(D).sort(), n = s.length; for (let i = 0; i < n; i++) { let a = 0, b = n - 1; const v = D[i]; while (a < b) { const m = (a + b) >> 1; if (s[m] < v) a = m + 1; else b = m; } D[i] = a / n; } nets.set(key, D); return D;
    }
    // the brush line: a difference of two blurs taken across the edge, then run along it, so that it is one stroke and not a row of specks
    function line(L, w, h, s, o) {
        const N = w * h, E = new Float32Array(N), F = new Float32Array(N), G = new Float32Array(N), t = new Float32Array(N); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = L[i + 1] - L[i - 1] + 0.5 * (L[i + 1 - w] - L[i - 1 - w] + L[i + 1 + w] - L[i - 1 + w]), gy = L[i + w] - L[i - w] + 0.5 * (L[i + w - 1] - L[i - w - 1] + L[i + w + 1] - L[i - w + 1]); E[i] = gx * gx; F[i] = gx * gy; G[i] = gy * gy; }
        for (const a of [E, F, G]) Oil.blur(a, w, h, 3 * s, t);
        const A = new Float32Array(N), D = new Float32Array(N), M = new Float32Array(N), sg = 1.35 * s * o.line, R = Math.ceil(sg * 3.4), g1 = [], g2 = []; for (let k = -R; k <= R; k++) { g1.push(exp(-k * k / (2 * sg * sg)) / sg); g2.push(exp(-k * k / (2 * (sg * 1.6) ** 2)) / (sg * 1.6)); } const n1 = g1.reduce((a, b) => a + b), n2 = g2.reduce((a, b) => a + b);
        const at = (a, x, y) => { x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001); const i = floor(x), j = floor(y), f = x - i, g = y - j, n = j * w + i; return (a[n] * (1 - f) + a[n + 1] * f) * (1 - g) + (a[n + w] * (1 - f) + a[n + w + 1] * f) * g; };
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, a = 0.5 * atan2(2 * F[i], E[i] - G[i]), c = cos(a), q = sin(a); A[i] = a; M[i] = E[i] + G[i]; if (M[i] < 2e-6) continue; let u = 0, v = 0; for (let k = -R; k <= R; k++) { const l = at(L, x + c * k, y + q * k); u += l * g1[k + R]; v += l * g2[k + R]; } D[i] = u / n1 - 0.985 * v / n2; }
        const O = new Float32Array(N), Q = round(5.5 * s); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; if (M[i] < 2e-6) continue; let v = D[i] * 1.2, n = 1.2; for (const sgn of [-1, 1]) { let X = x, Y = y, a = A[i] + PI / 2, dx = cos(a) * sgn, dy = sin(a) * sgn; for (let k = 0; k < Q; k++) { X += dx; Y += dy; if (X < 1 || Y < 1 || X >= w - 2 || Y >= h - 2) break; const j = floor(Y + 0.5) * w + floor(X + 0.5), g = 1 - k / Q * 0.7; v += D[j] * g; n += g; a = A[j] + PI / 2; let ex = cos(a), ey = sin(a); if (ex * dx + ey * dy < 0) { ex = -ex; ey = -ey; } dx = ex; dy = ey; } } O[i] = v / n; }
        return O;
    }
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255);
    function paint(px, w, h, o = {}) {
        const s = w / 1600, N = w * h, R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), L = new Float32Array(N), t = new Float32Array(N), ink = hex(o.ink ?? '#070b20'), cfg = { line: o.line ?? 1, tones: o.tones ?? [0.045, 0.13, 0.27, 0.46, 0.68, 0.90], spread: o.spread ?? 0.62 };
        for (let i = 0, p = 0; i < N; i++, p += 4) { R[i] = px[p] / 255; G[i] = px[p + 1] / 255; B[i] = px[p + 2] / 255; }
        for (const a of [R, G, B]) Oil.blur(a, w, h, 0.9 * s, t); const [r, g, b] = Oil.squint(R, G, B, w, h, max(2, round(4 * s))), [r2, g2, b2] = Oil.squint(R, G, B, w, h, max(1, round(1.5 * s)));
        // a small mask for small things: where the broad one has lost a strap, a heel, a number, the fine one is laid, and little is blown over it
        const fine = new Float32Array(N); for (let i = 0; i < N; i++) fine[i] = min(0.2, abs(r[i] - r2[i]) + abs(g[i] - g2[i]) + abs(b[i] - b2[i])); Oil.blur(fine, w, h, 3 * s, t); for (let i = 0; i < N; i++) { const f = fine[i] = smooth(0.018, 0.06, fine[i]); r[i] += (r2[i] - r[i]) * f; g[i] += (g2[i] - g[i]) * f; b[i] += (b2[i] - b[i]) * f; }
        for (let i = 0; i < N; i++) L[i] = pow(0.3 * r[i] + 0.59 * g[i] + 0.11 * b[i], 0.6); const V = L.slice(); Oil.blur(V, w, h, 2.2 * s, t);
        const O = line(L, w, h, s, cfg), D = dots(w, h, max(1.6, 1.9 * s), 11), T = cfg.tones, n = T.length;
        for (let i = 0, p = 0; i < N; i++, p += 4) {
            const l = max(1e-3, 0.3 * r[i] + 0.59 * g[i] + 0.11 * b[i]); let k = 0; while (k < n - 1 && l > T[k + 1]) k++; const a = T[k], z = T[min(n - 1, k + 1)], f = z > a ? clamp((l - a) / (z - a)) : 0;
            // a tone holds flat, then breaks into dots of the next one: few, many, all
            const sp = cfg.spread * (1 - 0.72 * fine[i]), u = smooth(0.5 - sp / 2, 0.5 + sp / 2, f), v = u > D[i] ? z : a, m = v / l, lit = smooth(0.5, 0.85, v), sat = 1.12 + 0.35 * (1 - lit); let cr = r[i] * m, cg = g[i] * m, cb = b[i] * m; const y = v; cr = y + (cr - y) * sat; cg = y + (cg - y) * sat; cb = y + (cb - y) * sat;
            const dk = 1 - smooth(0.02, 0.16, v); cr += (ink[0] + 0.012 - cr) * dk * 0.75; cg += (ink[1] + 0.02 - cg) * dk * 0.75; cb += (ink[2] + 0.05 - cb) * dk * 0.75;
            // the line: fatter in the shade, a hair in the light
            const th = -0.0022 - 0.006 * smooth(0.55, 0.95, V[i]), q = smooth(th, th - 0.0075, O[i]) * 0.96; cr += (ink[0] - cr) * q; cg += (ink[1] - cg) * q; cb += (ink[2] - cb) * q;
            px[p] = 255 * clamp(cr); px[p + 1] = 255 * clamp(cg); px[p + 2] = 255 * clamp(cb); px[p + 3] = 255;
        }
        return N;
    }
    return { paint, dots, line };
})();
