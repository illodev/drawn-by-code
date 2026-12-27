// Oil: the whole picture of the slow third is painted, not only the dogs. What a shot has built
// (sets, bodies, light) is only the subject in front of the easel; this is the painter. It never
// copies a pixel: it looks at the subject through half-closed eyes and lays strokes.
//
// What a night picture in oils really does:
//  1. THE GROUND. A toned canvas, warm umber, that stays visible between strokes and in the darks.
//  2. FROM BIG TO SMALL. A two-inch flat covers the masses; smaller brushes only return where the
//     picture is still wrong. A wall is thirty strokes; an eye is ten.
//  3. A STROKE FOLLOWS THE FORM, is one colour that turns as it picks up what lies under it, starts
//     loaded, ends dry; bristles leave furrows and push a ridge to each side.
//  4. DARKS THIN, LIGHTS THICK. The weave of the canvas shows in the shadows; the lit planes stand
//     out from it and catch the studio's lamp.
//  5. COLOUR IS BROKEN. Neighbouring strokes of one plane differ: a warmer one, a cooler one.
//
// Oil.paint(px, w, h, o) → paints in place. px: RGBA bytes. Pure: the same picture gives the same
// strokes; where the picture did not change, neither do they. o: { seed, focus: [[x, y, r, k]…] in
// pixels (where the painter looks hardest), brushes, finish }.
const Oil = (() => {
    const { min, max, abs, sqrt, floor, ceil, round, sin, cos, atan2, PI, hypot, exp } = Math, clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const hash = (a, b = 0, c = 0) => { let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 - 58); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; h = Math.imul(h, 2246822519); return ((h ^ (h >>> 13)) >>> 0) / 4294967296; };
    const vnoise = (x, y, s) => { const i = floor(x), j = floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g), a = hash(i, j, s), b = hash(i + 1, j, s), c = hash(i, j + 1, s), d = hash(i + 1, j + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; };
    // ---- looking ----------------------------------------------------------------------------------
    function blur1(a, w, h, r, t) {   // one box pass each way
        const n = 2 * r + 1; for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let i = -r; i <= r; i++) s += a[o + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { t[o + x] = s / n; s += a[o + min(w - 1, x + r + 1)] - a[o + max(0, x - r)]; } }
        for (let x = 0; x < w; x++) { let s = 0; for (let i = -r; i <= r; i++) s += t[clamp(i, 0, h - 1) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / n; s += t[min(h - 1, y + r + 1) * w + x] - t[max(0, y - r) * w + x]; } }
    }
    const blur = (a, w, h, sigma, t) => { const r = max(1, round(sigma * 0.9)); blur1(a, w, h, r, t); blur1(a, w, h, r, t); if (sigma > 3) blur1(a, w, h, r, t); return a; };
    // half-closed eyes: each point takes the calmest of the four squares round it, so masses go flat and their edges stay
    function squint(R, G, B, w, h, r) {
        const W1 = w + 1, sat = (f) => { const s = new Float64Array(W1 * (h + 1)); for (let y = 0; y < h; y++) { let q = 0; for (let x = 0; x < w; x++) { q += f(y * w + x); s[(y + 1) * W1 + x + 1] = s[y * W1 + x + 1] + q; } } return s; };
        const L = (i) => 0.3 * R[i] + 0.59 * G[i] + 0.11 * B[i], sr = sat((i) => R[i]), sg = sat((i) => G[i]), sb = sat((i) => B[i]), sl = sat(L), s2 = sat((i) => L(i) ** 2), sum = (s, x0, y0, x1, y1) => s[y1 * W1 + x1] - s[y0 * W1 + x1] - s[y1 * W1 + x0] + s[y0 * W1 + x0];
        const oR = new Float32Array(w * h), oG = new Float32Array(w * h), oB = new Float32Array(w * h);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            let wr = 0, a = 0, b = 0, c = 0;
            for (let q = 0; q < 4; q++) {
                const x0 = q & 1 ? x : max(0, x - r), x1 = q & 1 ? min(w, x + r + 1) : x + 1, y0 = q & 2 ? y : max(0, y - r), y1 = q & 2 ? min(h, y + r + 1) : y + 1, n = (x1 - x0) * (y1 - y0), m = sum(sl, x0, y0, x1, y1) / n, v = max(0, sum(s2, x0, y0, x1, y1) / n - m * m), k = 1 / (1e-5 + v * v * 60 + v * 0.02);
                wr += k; a += k * sum(sr, x0, y0, x1, y1) / n; b += k * sum(sg, x0, y0, x1, y1) / n; c += k * sum(sb, x0, y0, x1, y1) / n;
            }
            const i = y * w + x; oR[i] = a / wr; oG[i] = b / wr; oB[i] = c / wr;
        }
        return [oR, oG, oB];
    }
    // the way the form runs at every point: the direction along which the picture changes least, near and, where near says nothing, far
    function flow(L, w, h, s, seed) {
        const E = new Float32Array(w * h), F = new Float32Array(w * h), Gg = new Float32Array(w * h), t = new Float32Array(w * h), A = new Float32Array(w * h), K = new Float32Array(w * h);
        for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = L[i + 1] - L[i - 1] + 0.5 * (L[i + 1 - w] - L[i - 1 - w] + L[i + 1 + w] - L[i - 1 + w]), gy = L[i + w] - L[i - w] + 0.5 * (L[i + w - 1] - L[i - w - 1] + L[i + w + 1] - L[i - w + 1]), m = 1 / (0.04 + hypot(gx, gy)); E[i] = gx * gx * m; F[i] = gx * gy * m; Gg[i] = gy * gy * m; }
        const e = E.slice(), f = F.slice(), g = Gg.slice(); for (const a of [E, F, Gg]) blur(a, w, h, 5 * s, t); for (const a of [e, f, g]) blur(a, w, h, 26 * s, t);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const i = y * w + x, a = 0.5 * atan2(2 * F[i], E[i] - Gg[i]) + PI / 2, c = hypot(E[i] - Gg[i], 2 * F[i]), a2 = 0.5 * atan2(2 * f[i], e[i] - g[i]) + PI / 2, c2 = hypot(e[i] - g[i], 2 * f[i]) * 0.22, wx = x / (74 * s) + 1.3 * vnoise(x / (90 * s), y / (90 * s), seed + 2), wy = y / (58 * s) + 1.3 * vnoise(x / (80 * s), y / (80 * s), seed + 3), n = (hash(floor(wx), floor(wy), seed) - 0.5) * 1.9 + 0.45 + 0.5 * (vnoise(x / (420 * s), y / (300 * s), seed + 4) - 0.5), c3 = 0.0065;
            const X = c * cos(2 * a) + c2 * cos(2 * a2) + c3 * cos(2 * n), Y = c * sin(2 * a) + c2 * sin(2 * a2) + c3 * sin(2 * n); A[i] = 0.5 * atan2(Y, X); K[i] = c;
        }
        return { A, K };
    }
    // ---- laying -----------------------------------------------------------------------------------
    const BR = 64, HAIRS = (() => { const T = []; for (let k = 0; k < 24; k++) { const a = new Float32Array(BR); for (let j = 0; j < BR; j++) a[j] = 0.5 * vnoise(j / 2.1, 3.3, k + 50) + 0.32 * vnoise(j / 6, 9.1, k + 90) + 0.18 * hash(j, k, 7); T.push(a); } return T; })();
    // the canvas is stretched: the picture goes on round its edge, mirrored, and what the frame cuts was painted too (its last rows alone were a fringe of combed colour)
    function paint(px, w, h, o = {}) {
        const e = 12, W = w + 2 * e, H = h + 2 * e, q = new Uint8ClampedArray(W * H * 4), a = new Uint32Array(px.buffer, px.byteOffset, w * h), b = new Uint32Array(q.buffer), m = (i, n) => { const v = abs(i - e); return v < n ? v : 2 * n - 2 - v; };
        for (let y = 0; y < H; y++) { const r = m(y, h) * w; for (let x = 0; x < W; x++) b[y * W + x] = a[r + m(x, w)]; }
        const id = lay(q, W, H, { ...o, scale: w / 1600, focus: (o.focus ?? []).map(([x, y, r, k]) => [x + e, y + e, r, k]) }); for (let y = 0; y < h; y++) a.set(b.subarray((y + e) * W + e, (y + e) * W + e + w), y * w); return id;
    }
    function lay(px, w, h, o = {}) {
        const s = o.scale ?? w / 1600, N = w * h, seed = (o.seed ?? 1) | 0, t = new Float32Array(N), R = new Float32Array(N), G = new Float32Array(N), B = new Float32Array(N), fin = o.finish ?? 1;
        for (let i = 0, p = 0; i < N; i++, p += 4) { R[i] = px[p] / 255; G[i] = px[p + 1] / 255; B[i] = px[p + 2] / 255; }
        // the painter's palette: masses pulled together in the dark, a little more colour than the eye gave, warm lights against cool shadows
        for (let i = 0; i < N; i++) { let l = 0.3 * R[i] + 0.59 * G[i] + 0.11 * B[i], sat = 1.16 + 0.25 * (1 - l), k = clamp((l - 0.08) / 0.5), v = l * (0.86 + 0.2 * k) + 0.012, wm = (k - 0.42) * 0.045; R[i] = clamp(v + (R[i] - l) * sat + wm); G[i] = clamp(v + (G[i] - l) * sat + wm * 0.25); B[i] = clamp(v + (B[i] - l) * sat - wm * 0.9); }
        const [r1, g1, b1] = squint(R, G, B, w, h, max(2, round(3.2 * s))), L = new Float32Array(N); for (let i = 0; i < N; i++) L[i] = 0.3 * r1[i] + 0.59 * g1[i] + 0.11 * b1[i];
        const { A, K } = flow(L, w, h, s, seed);
        // the canvas: umber rubbed thin, and its weave
        const cr = new Float32Array(N), cg = new Float32Array(N), cb = new Float32Array(N), H = new Float32Array(N), done = new Int32Array(N);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, n = vnoise(x / (60 * s), y / (18 * s), seed + 5) * 0.6 + vnoise(x / (9 * s), y / (3 * s), seed + 6) * 0.4; cr[i] = 0.20 + 0.10 * n; cg[i] = 0.135 + 0.065 * n; cb[i] = 0.105 + 0.04 * n; }
        const look = new Float32Array(N).fill(1); for (const [fx, fy, fr, fk = 0.3] of o.focus ?? []) for (let y = max(0, floor(fy - fr * 2)); y < min(h, fy + fr * 2); y++) for (let x = max(0, floor(fx - fr * 2)); x < min(w, fx + fr * 2); x++) { const d = hypot(x - fx, y - fy) / fr; look[y * w + x] = min(look[y * w + x], fk + (1 - fk) * clamp(d * d * 0.8 - 0.35)); }
        let id = 0;
        const layers = o.brushes ?? [{ r: 34, T: 0, len: [3, 8] }, { r: 21, T: 0.022, len: [3, 8] }, { r: 12.5, T: 0.040, len: [3, 9] }, { r: 7.2, T: 0.066, len: [3, 10] }, { r: 4.1, T: 0.118, len: [3, 14] }, { r: 2.3, T: 0.20, len: [3, 24], near: 1 }, { r: 1.35, T: 0.15, len: [3, 20], near: 1, face: 1 }];
        layers.forEach((q, li) => {
            const r = q.r * s, [sr, sg, sb] = squint(R, G, B, w, h, max(1, round(r * 0.75))), step = max(2, r * (li ? 0.95 : 1.05)), nx = ceil(w / step) + 1, ny = ceil(h / step) + 1, list = [];
            const err = (i) => abs(sr[i] - cr[i]) * 0.9 + abs(sg[i] - cg[i]) * 1.2 + abs(sb[i] - cb[i]) * 0.7;
            for (let j = 0; j < ny; j++) for (let k = 0; k < nx; k++) {
                const sd = hash(k, j, li * 31 + seed), sd2 = hash(k, j, li * 31 + 7 + seed); let x = (k + sd - 0.5) * step, y = (j + sd2 - 0.5) * step;
                if (li) {   // where, in this patch, is the picture most wrong, and is it wrong enough?
                    let e = 0, n = 0, best = -1, m = max(1, floor(step / 4)); for (let yy = max(0, floor(j * step - step / 2)); yy < min(h, j * step + step / 2); yy += m) for (let xx = max(0, floor(k * step - step / 2)); xx < min(w, k * step + step / 2); xx += m) { const v = err(yy * w + xx); e += v; n++; if (v > best) { best = v; x = xx; y = yy; } }
                    if (!n) continue; if (q.face && look[clamp(round(y), 0, h - 1) * w + clamp(round(x), 0, w - 1)] > 0.6) continue; const lk = look[clamp(round(y), 0, h - 1) * w + clamp(round(x), 0, w - 1)], dim = 0.75 + 0.9 * (1 - clamp(L[clamp(round(y), 0, h - 1) * w + clamp(round(x), 0, w - 1)] * 2.6)); if (e / n < q.T * (lk < 1 ? lk : dim * (q.near ? 2.2 : 1)) / fin) continue;
                }
                const i = clamp(round(y), 0, h - 1) * w + clamp(round(x), 0, w - 1); list.push([x, y, i, sr[i] * 0.3 + sg[i] * 0.59 + sb[i] * 0.11 + 0.5 * hash(k, j, li + 400 + seed), k, j]);
            }
            list.sort((a, b) => a[3] - b[3]);   // darks first, lights on top, with luck in it
            for (const [x0, y0, i0, , k, j] of list) stroke(x0, y0, i0, r, q, li, hash(k, j, li * 17 + 3 + seed), hash(k, j, li * 17 + 4 + seed), hash(k, j, li * 17 + 5 + seed), sr, sg, sb);
        });
        function stroke(x0, y0, i0, r, q, li, z1, z2, z3, sr, sg, sb) {
            id++; let C0 = sr[i0], C1 = sg[i0], C2 = sb[i0]; const l0 = 0.3 * C0 + 0.59 * C1 + 0.11 * C2;
            // broken colour: this load is a little warmer or cooler, lighter or darker than its neighbour
            const br = (li < 3 ? 1 : 0.55) * (0.35 + 0.65 * clamp(l0 * 3)), dv = (z1 - 0.5) * 0.075 * br * (0.5 + l0), dw = (z2 - 0.5) * 0.085 * br * (0.4 + l0), dg = (z3 - 0.5) * 0.035 * br; C0 = clamp(C0 + dv + dw); C1 = clamp(C1 + dv + dg); C2 = clamp(C2 + dv - dw);
            // the way it goes: from its middle both ways along the form, until the form stops being this colour
            const P = [[x0, y0]], go = (sgn, n) => { let x = x0, y = y0, a = A[i0] + (z3 - 0.5) * (li < 2 ? 0.5 : 0.25), dx = cos(a) * sgn, dy = sin(a) * sgn; for (let m = 0; m < n; m++) { x += dx * r; y += dy * r; if (x < -r || y < -r || x >= w + r || y >= h + r) break; const i = clamp(round(y), 0, h - 1) * w + clamp(round(x), 0, w - 1), d = abs(sr[i] - sr[i0]) + abs(sg[i] - sg[i0]) + abs(sb[i] - sb[i0]); if (d > (li ? 0.16 : 0.3)) break; sgn > 0 ? P.push([x, y]) : P.unshift([x, y]); const b = A[i]; let ex = cos(b), ey = sin(b); if (ex * dx + ey * dy < 0) { ex = -ex; ey = -ey; } dx = dx * 0.45 + ex * 0.55; dy = dy * 0.45 + ey * 0.55; const l = hypot(dx, dy) || 1; dx /= l; dy /= l; } };
            const n = q.len[0] + z2 * (q.len[1] - q.len[0]) * (li > 2 ? 0.35 + 0.65 * clamp(K[i0] * 14) : 1); go(1, ceil(n * 0.6)); go(-1, floor(n * 0.45)); if (P.length < 2) P.push([x0 + cos(A[i0]) * r * 1.1, y0 + sin(A[i0]) * r * 1.1]); if (z1 > 0.5) P.reverse();
            const len = (P.length - 1) * r, T = HAIRS[floor(z3 * 23.99)], st = 0.55, body = (0.35 + 0.95 * clamp(l0 * 1.5)) * (li < 2 ? 0.8 : 1), hw = r * (0.85 + 0.3 * z1), nv = max(2, ceil(hw * 2 / st)); let u = 0;
            const dry = 0.62 + 0.3 * z2, load = li ? 0.94 : 0.97;
            for (let m = 0; m < P.length - 1; m++) {
                const [ax, ay] = P[m], [bx, by] = P[m + 1], [px0, py0] = P[max(0, m - 1)], [qx, qy] = P[min(P.length - 1, m + 2)], sl = hypot(bx - ax, by - ay) || 1, ns = ceil(sl / st);
                for (let e = 0; e < ns; e++) {
                    const f = e / ns, f2 = f * f, f3 = f2 * f, x = 0.5 * (2 * ax + (bx - px0) * f + (2 * px0 - 5 * ax + 4 * bx - qx) * f2 + (3 * ax - px0 - 3 * bx + qx) * f3), y = 0.5 * (2 * ay + (by - py0) * f + (2 * py0 - 5 * ay + 4 * by - qy) * f2 + (3 * ay - py0 - 3 * by + qy) * f3), tx = 0.5 * ((bx - px0) + 2 * (2 * px0 - 5 * ax + 4 * bx - qx) * f + 3 * (3 * ax - px0 - 3 * bx + qx) * f2), ty = 0.5 * ((by - py0) + 2 * (2 * py0 - 5 * ay + 4 * by - qy) * f + 3 * (3 * ay - py0 - 3 * by + qy) * f2), tl = hypot(tx, ty) || 1, nX = -ty / tl, nY = tx / tl;
                    const uu = (u + f * sl) / len, wd = hw * min(1, 0.55 + uu * 9) * (uu > 0.8 ? 1 - (uu - 0.8) * 1.3 : 1);
                    for (let v = 0; v < nv; v++) {
                        const c = (v + 0.5) / nv * 2 - 1, X = round(x + nX * c * wd), Y = round(y + nY * c * wd); if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const i = Y * w + X; if (done[i] === id) continue;
                        const hb = T[floor((c * 0.5 + 0.5) * (BR - 1))], wob = uu + (hb - 0.5) * 0.35; if (wob > dry && hb < 0.35 + (wob - dry) * 2.4) continue; if (abs(c) > 0.86 && hb < 0.42) continue;
                        done[i] = id; const pick = 0.10 + 0.22 * uu, k = load * (0.72 + 0.28 * min(1, hb * 1.9)), sh = (hb - 0.5) * 0.055 * (0.3 + l0);
                        cr[i] += ((C0 + sh) * (1 - pick) + cr[i] * pick - cr[i]) * k; cg[i] += ((C1 + sh) * (1 - pick) + cg[i] * pick - cg[i]) * k; cb[i] += ((C2 + sh) * (1 - pick) + cb[i] * pick - cb[i]) * k;
                        const ridge = abs(c) > 0.74 ? 0.5 : 0, end = uu > 0.9 ? 0.35 : 0; H[i] = H[i] * 0.3 + body * (0.25 + hb * 0.95 + ridge + end) * min(1.25, 0.45 + r / (9 * s) * 0.5);
                    }
                }
                u += sl;
            }
        }
        // the hand drags the paint a little along its way: no stairs on an edge
        { const a = cr.slice(), b = cg.slice(), c = cb.slice(), d = H.slice(), q = [-2.6, -1.7, -0.85, 0, 0.85, 1.7, 2.6], k = [0.5, 0.8, 1, 1.1, 1, 0.8, 0.5];
            for (let y = 3; y < h - 4; y++) for (let x = 3; x < w - 4; x++) { const i = y * w + x, an = A[i], X = cos(an), Y = sin(an); let r = 0, g = 0, l = 0, m = 0; for (let j = 0; j < 7; j++) { const u = x + X * q[j], v = y + Y * q[j], xi = floor(u), yi = floor(v), f = u - xi, e = v - yi, n = yi * w + xi, w0 = (1 - f) * (1 - e) * k[j], w1 = f * (1 - e) * k[j], w2 = (1 - f) * e * k[j], w3 = f * e * k[j]; r += a[n] * w0 + a[n + 1] * w1 + a[n + w] * w2 + a[n + w + 1] * w3; g += b[n] * w0 + b[n + 1] * w1 + b[n + w] * w2 + b[n + w + 1] * w3; l += c[n] * w0 + c[n + 1] * w1 + c[n + w] * w2 + c[n + w + 1] * w3; m += d[n] * w0 + d[n + 1] * w1 + d[n + w] * w2 + d[n + w + 1] * w3; } cr[i] = r / 5.7; cg[i] = g / 5.7; cb[i] = l / 5.7; H[i] = m / 5.7; } }
        // the studio's lamp on the paint, from the upper left: ridges catch it, furrows lose it; in the thin darks the weave comes through
        const rel = o.relief ?? 1; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) H[y * w + x] += (1 - clamp(H[y * w + x] * 1.6)) * 0.22 * (0.5 + 0.5 * sin(x * 2.05 / max(0.8, s * 1.2)) * sin(y * 2.05 / max(0.8, s * 1.2) + (floor(x * 2.05 / max(0.8, s * 1.2) / PI) & 1) * PI));
        t.set(H); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x; H[i] = (t[i] * 4 + (t[i - 1] + t[i + 1] + t[i - w] + t[i + w]) * 2 + t[i - w - 1] + t[i - w + 1] + t[i + w - 1] + t[i + w + 1]) / 16; }
        for (let y = 0, p = 0; y < h; y++) for (let x = 0; x < w; x++, p += 4) {
            const i = y * w + x, dx = x ? H[i] - H[i - 1] : 0, dy = y ? H[i] - H[i - w] : 0, d = clamp((dx + dy * 1.25) * 0.75 * rel, -0.34, 0.42), l = 0.3 * cr[i] + 0.59 * cg[i] + 0.11 * cb[i], m = 1 + d * (0.85 - 0.25 * l), g = max(0, d - 0.12) * 0.16;
            px[p] = 255 * clamp(cr[i] * m + g); px[p + 1] = 255 * clamp(cg[i] * m + g); px[p + 2] = 255 * clamp(cb[i] * m + g * 0.92); px[p + 3] = 255;
        }
        return id;
    }
    return { paint, squint, flow, blur };
})();
