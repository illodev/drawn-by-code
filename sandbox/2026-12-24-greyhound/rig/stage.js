// The straight of a race track as a place: one lens for the ground, the stands, the rail, the boxes and the dogs.
// Axes in dog units (175 = her withers, 0.72 m): X to the right, y up, s along the running direction (towards us). The lens stands at
// s = cam.s, h above the sand, and looks back at the dogs: a thing at s is cam.s − s away.
//   cam = { f, cx, horizon, h, s, X }      cam as `set` of Rig.lens (U = 1)
const Stage = (() => {
    const { min, max, abs, floor, ceil, hypot, sin, cos, PI, sqrt, exp } = Math, { clamp, lerp, smooth } = Body, fr = (x) => x - floor(x);
    const kept = new Map(), once = (k, fn) => { if (!kept.has(k)) kept.set(k, fn()); return kept.get(k); };
    const at = (cam, X, y, s) => { const Z = cam.s - s, k = cam.f / Z; return [cam.cx + (X - (cam.X ?? 0)) * k, cam.horizon + (cam.h - y) * k, k, Z]; };

    // ---- sand: a tile of what the harrow, the paws and the rain left, already lit from the right --------------
    const TW = 1024, TL = 1024, UX = 0.5, US = 1.5;   // texels, units a texel
    const sand = () => once('sand', () => {
        const N = Deco.noise, H = new Float32Array(TW * TL), per = (x, y, sx, sy, seed) => { // periodic value noise
            const px = TW / sx, py = TL / sy, u = x / sx, v = y / sy, i = floor(u), j = floor(v), a = u - i, b = v - j, h = (p, q) => Deco.hash(((p % px) + px) % px, ((q % py) + py) % py, seed), A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b); return lerp(lerp(h(i, j), h(i + 1, j), A), lerp(h(i, j + 1), h(i + 1, j + 1), A), B); }; void N;
        for (let y = 0; y < TL; y++) for (let x = 0; x < TW; x++) {
            const X = x + 9 * (per(x, y, 128, 256, 1) - 0.5), fu = fr(X / 128), rake = fr((x + 5 * (per(x, y, 64, 128, 2) - 0.5)) / 16);
            const big = fu < 0.72 ? smooth(0, 0.72, fu) : 1 - smooth(0.72, 1, fu), comb = rake < 0.65 ? rake / 0.65 : (1 - rake) / 0.35;
            H[y * TW + x] = 9 * big + 1.7 * comb * (0.25 + 0.9 * per(x, y, 64, 32, 5)) + 3.4 * (per(x, y, 32, 16, 3) - 0.5) + 2 * (per(x, y, 8, 4, 4) - 0.5) + 1.1 * (per(x, y, 2, 1, 6) - 0.5);
        }
        const R = Motion.rng('stage-sand'), dab = (cx, cy, rx, ry, a) => { for (let j = -ceil(ry * 1.6); j <= ry * 1.6; j++) for (let i = -ceil(rx * 1.6); i <= rx * 1.6; i++) { const d = (i / rx) ** 2 + (j / ry) ** 2, q = (((cy + j) % TL + TL) % TL) * TW + ((cx + i) % TW + TW) % TW; H[q] += a * (exp(-d * 2.2) - 0.28 * exp(-((sqrt(d) - 1.25) ** 2) * 9)); } };
        for (let i = 0; i < 1500; i++) { const r = 1.5 + 4.5 * R() ** 3; dab(floor(R() * TW), floor(R() * TL), r * 1.2, r * 0.5, 1.4 + r * 0.9); }   // clods
        for (let i = 0; i < 26; i++) { const X = floor(R() * TW), Y = floor(R() * TL); dab(X, Y, 11, 4.2, -9); for (const [a, b] of [[-9, 4], [-3.4, 6], [3.4, 6], [9, 4]]) dab(X + a, Y + b, 4.2, 1.9, -7); }   // paw marks
        const V = new Float32Array(TW * TL); for (let y = 0; y < TL; y++) for (let x = 0; x < TW; x++) { const q = (a, b) => H[(((y + b) % TL + TL) % TL) * TW + ((x + a) % TW + TW) % TW], dx = (q(1, 0) - q(-1, 0)) / 2, dy = (q(0, 1) - q(0, -1)) / 2; V[y * TW + x] = clamp(0.56 - 0.42 * dx + 0.13 * dy + 0.014 * (q(0, 0) - 4), -0.2, 1.3); }
        // coarser and coarser across, and summed along the run: any length of it in two reads
        const L = []; let A = V, w = TW; for (let m = 0; m < 7; m++) { const C = new Float32Array(w * (TL + 1)); for (let x = 0; x < w; x++) { let s = 0; for (let y = 0; y < TL; y++) { C[y * w + x] = s; s += A[y * w + x]; } C[TL * w + x] = s; } L.push({ w, C }); const B = new Float32Array((w >> 1) * TL); for (let y = 0; y < TL; y++) for (let x = 0; x < w >> 1; x++) B[y * (w >> 1) + x] = (A[y * w + x * 2] + A[y * w + x * 2 + 1]) / 2; A = B; w >>= 1; } return L;
    });
    const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
    // Paints the ground into the box. o: { box, res, smear (units the ground moves while the shutter is open), light(X, s, Z) → 0…1.4, tone, ramp }
    function ground(cam, o = {}) {
        const box = o.box ?? [-120, -120, 1840, 1140], res = o.res ?? 1, w = ceil(box[2] * res), h = ceil(box[3] * res), y0 = max(0, ceil((cam.horizon + 0.6 - box[1]) * res)), c = canvas(w, h - y0), g = c.getContext('2d'), im = g.createImageData(w, h - y0), D = im.data, L = sand(), q = [0, 0, 0], ramp = o.ramp ?? Deco.SAND, A = Cast.air, far = o.haze ?? [236, 178, 96], lit = o.light ?? (() => 1);
        for (let y = y0; y < h; y++) {
            const sy = (y + 0.5) / res + box[1], Z = cam.f * cam.h / (sy - cam.horizon), k = cam.f / Z, S = cam.s - Z, dz = Z * Z / (cam.f * cam.h) / res, len = max(dz, o.smear ?? 0, US) / US, ux = 1 / (k * res * UX), mip = clamp(Math.log2(max(1, ux)), 0, 5.99), m0 = floor(mip), mf = mip - m0, hz = smooth(o.hazeFrom ?? 2600, o.hazeTo ?? 9000, Z), v = (S / US) % TL, a = ((v - len / 2) % TL + TL) % TL;
            const sum = (l, x) => { const { w: W, C } = L[l], i0 = floor(x), f = x - i0, rd = (i) => { const j = ((i % W) + W) % W, at = (t) => { let e = 0; while (t >= TL) { t -= TL; e += C[TL * W + j]; } const n = floor(t), r = t - n; return e + C[n * W + j] + (C[(n + 1) * W + j] - C[n * W + j]) * r; }; return (at(a + len) - at(a)) / len; }; return rd(i0) * (1 - f) + rd(i0 + 1) * f; };
            const step = 4, nx = ceil(w / step) + 1, LT = new Float32Array(nx); for (let i = 0; i < nx; i++) LT[i] = lit(((i * step + 0.5) / res + box[0] - cam.cx) / k + (cam.X ?? 0), S, Z);
            for (let x = 0; x < w; x++) {
                const X = ((x + 0.5) / res + box[0] - cam.cx) / k + (cam.X ?? 0), t0 = X / UX, e = x / step, ei = floor(e), li = LT[ei] + (LT[ei + 1] - LT[ei]) * (e - ei); let t = sum(m0, t0 / 2 ** m0); if (mf > 0.02) t += (sum(m0 + 1, t0 / 2 ** (m0 + 1)) - t) * mf;
                const gr = A.dot(x, y, 81) - 0.5; t = 0.5 + (t - 0.5) * (o.contrast ?? 1.15); t = t * (0.22 + 0.86 * li) + gr * 0.2 * (1 - abs(2 * clamp(t) - 1)) * (1 - 0.6 * hz); ramp(clamp(t), q);
                const j = ((y - y0) * w + x) * 4; for (let z = 0; z < 3; z++) D[j + z] = q[z] + (far[z] * (0.55 + 0.6 * li) - q[z]) * hz * 0.75; D[j + 3] = 255;
            }
        }
        g.putImageData(im, 0, 0); return { put: (G) => G.drawImage(c, box[0], box[1] + y0 / res, w / res, (h - y0) / res) };
    }
    // An upright surface along the run at X, from a picture of it seen from the front (T: { c, u (units a px), len, top }), column by column.
    function wall(G, cam, X, T, o = {}) {
        const res = o.res ?? 1, box = o.box ?? [-120, -120, 1840, 1140], side = X > (cam.X ?? 0) ? 1 : -1, D = abs(X - (cam.X ?? 0)), sm = o.smear ?? 0, c = o.canvas, g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = 'high';
        const xe = side > 0 ? box[0] + box[2] : box[0], n = floor(abs(xe - cam.cx) * res), cxp = (cam.cx - box[0]) * res;
        for (let i = 2; i < n; i++) {
            const dx = (i + 0.5) / res, Z = cam.f * D / dx, k = cam.f / Z; if (Z > (o.far ?? 14000)) continue; if (Z < (o.near ?? 10)) break; const S = cam.s - Z - (o.from ?? 0), dz = Z / dx / res; if (o.end !== undefined && cam.s - Z > o.end) continue;
            const L = max(dz, sm) / T.u, y1 = (cam.horizon + (cam.h - (o.y ?? 0)) * k - box[1]) * res, y0 = y1 - T.top * k * res, x = side > 0 ? cxp + i : cxp - i - 1, W = T.c.width; let a = ((S / T.u - L / 2) % W + W) % W; const l = min(L, W);
            const t = T.mips ? T.mips[clamp(floor(Math.log2(max(1, L))), 0, T.mips.length - 1)] : T.c, q = t.width / W; a *= q; const lq = max(1, l * q); if (a + lq <= t.width) g.drawImage(t, a, 0, lq, t.height, floor(x), y0, 1.02, y1 - y0); else { const p = t.width - a; g.drawImage(t, a, 0, max(0.5, p), t.height, floor(x), y0, 1.02, y1 - y0); g.globalAlpha = 1 - p / lq; g.drawImage(t, 0, 0, max(0.5, lq - p), t.height, floor(x), y0, 1.02, y1 - y0); g.globalAlpha = 1; }
        }
        g.restore();
    }
    // the same picture blurred along its length, halves of halves: what a shutter and distance make of it
    function mips(T, n = 9) { const out = [T.c]; let c = T.c; for (let i = 1; i < n; i++) { const w = max(1, c.width >> 1), d = canvas(w, c.height), g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, w, c.height); out.push(d); c = d; } T.mips = out; return T; }


    // ---- a tunnel: a section drawn along the run ----------------------------------------------------------
    // profile: [[X, y], …] closed (floor from left to right, up the right wall, over the vault, down the left). tex: { c, wet?, len } a picture
    // of it unrolled, s to the right and the profile downwards, `len` units long and repeating.
    function section(profile, step = 6) {
        const P = [], n = profile.length; let v = 0; for (let i = 0; i < n; i++) { const [ax, ay] = profile[i], [bx, by] = profile[(i + 1) % n], l = hypot(bx - ax, by - ay); P.push({ ax, ay, bx, by, l, v, nx: -(by - ay) / l, ny: (bx - ax) / l }); v += l; } void step; return { P, v };
    }
    function pile(tex, S, tw = 1536, th = 2048) { // the picture as sums along the run, coarser and coarser across: colour and wetness
        const c = canvas(tw, th), g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(tex.c, 0, 0, tw, th); const D = g.getImageData(0, 0, tw, th).data; g.clearRect(0, 0, tw, th); if (tex.wet) g.drawImage(tex.wet, 0, 0, tw, th); const W = g.getImageData(0, 0, tw, th).data, L = [];
        let A = new Float32Array(tw * th * 4); for (let i = 0; i < tw * th; i++) { for (let k = 0; k < 3; k++) A[i * 4 + k] = D[i * 4 + k]; A[i * 4 + 3] = tex.wet ? W[i * 4] / 255 : 0; }
        for (let m = 0, h = th; m < 6; m++) { const C = new Float32Array((tw + 1) * h * 4); for (let y = 0; y < h; y++) for (let k = 0; k < 4; k++) { let q = 0; for (let x = 0; x < tw; x++) { const j = (y * (tw + 1) + x) * 4 + k; C[j] = q; q += A[(y * tw + x) * 4 + k]; } C[(y * (tw + 1) + tw) * 4 + k] = q; } L.push({ h, C }); const B = new Float32Array(tw * (h >> 1) * 4); for (let y = 0; y < h >> 1; y++) for (let x = 0; x < tw * 4; x++) B[y * tw * 4 + x] = (A[y * 2 * tw * 4 + x] + A[(y * 2 + 1) * tw * 4 + x]) / 2; A = B; h >>= 1; }
        return { L, tw, th, len: tex.len, v: S.v };
    }
    // o: { box, res, smear, light(X, y, s, nx, ny, out [r, g, b]), haze(Z, out [r, g, b, a]), shine(px, py, wet, X, s, out [r, g, b]) }  (px, py: the stage)
    function tunnel(cam, S, T, o) {
        const box = o.box ?? [-60, -60, 1720, 1020], res = o.res ?? 1, w = ceil(box[2] * res), h = ceil(box[3] * res), c = canvas(w, h), g = c.getContext('2d'), im = g.createImageData(w, h), D = im.data, NA = 4096, RD = new Float32Array(NA), RV = new Float32Array(NA), RI = new Uint8Array(NA), X0 = cam.X ?? 0;
        for (let i = 0; i < NA; i++) { // what every direction out of the vanishing point meets
            const a = (i + 0.5) / NA * PI * 2 - PI, dx = cos(a), dy = -sin(a); let best = 1e9; S.P.forEach((e, k) => { const ex = e.bx - e.ax, ey = e.by - e.ay, D2 = dx * ey - dy * ex; if (abs(D2) < 1e-9) return; const qx = e.ax - X0, qy = e.ay - cam.h, t = (qx * ey - qy * ex) / D2, u = (qx * dy - qy * dx) / D2; if (t > 0.01 && u >= -1e-6 && u <= 1.000001 && t < best) { best = t; RD[i] = t; RV[i] = e.v + u * e.l; RI[i] = k; } });
        }
        const tl = T.tw / T.len, tv = T.th / T.v, sm = (o.smear ?? 0) * tl, st = 6, gw = ceil(w / st) + 2, gh = ceil(h / st) + 2, LT = new Float32Array(gw * gh * 3), HZ = new Float32Array(gw * gh * 4), q = [0, 0, 0], z4 = [0, 0, 0, 0], sh = [0, 0, 0];
        const dir = (x, y) => { const X = x / res + box[0] - cam.cx, Y = y / res + box[1] - cam.horizon, r = hypot(X, Y) || 0.01; let a = (Math.atan2(Y, X) + PI) / (PI * 2) * NA; if (a >= NA) a -= NA; return [r, a | 0, X, Y]; };
        const lights = (part) => { for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const [r, a] = dir(x * st, y * st), d = RD[a], Z = cam.f * d / r, e = S.P[RI[a]], u = (RV[a] - e.v) / e.l, i = y * gw + x; o.light(e.ax + (e.bx - e.ax) * u, e.ay + (e.by - e.ay) * u, cam.s - Z, e.nx, e.ny, q); LT[i * 3] = q[0]; LT[i * 3 + 1] = q[1]; LT[i * 3 + 2] = q[2]; o.haze(Z, z4); for (let k = 0; k < 4; k++) HZ[i * 4 + k] = z4[k]; } void part; }; lights();
        for (let y = 0; y < h; y++) { const gy = y / st, j0 = gy | 0, fy = gy - j0; for (let x = 0; x < w; x++) {
            const [r, a] = dir(x + 0.5, y + 0.5), d = RD[a], Z = cam.f * d / r, k = Z / cam.f / res, dz = Z / r / res, len = min(T.tw, max(1, dz * tl, sm)), acr = k * tv, m = clamp(Math.log2(max(1, acr)) * 1.0, 0, 4.99), m0 = m | 0, mf = m - m0; let p = ((cam.s - Z) * tl - len / 2) % T.tw; if (p < 0) p += T.tw;
            let R = 0, G = 0, B = 0, W = 0; for (let e = 0; e < (mf > 0.05 ? 2 : 1); e++) {
                const M = T.L[m0 + e], v = RV[a] * tv / 2 ** (m0 + e) - 0.5, vi = floor(v), vf = v - vi, we = e ? mf : mf > 0.05 ? 1 - mf : 1; for (let n = 0; n < 2; n++) {
                    const row = ((vi + n) % M.h + M.h) % M.h * (T.tw + 1) * 4, wt = we * (n ? vf : 1 - vf) / len, C = M.C; let A = p, E = p + len, wrap = 0; if (E > T.tw) { E -= T.tw; wrap = 1; }
                    const ai = A | 0, af = A - ai, ei = min(T.tw - 1, E | 0), ef = E - ei, ja = row + ai * 4, je = row + ei * 4, jt = row + T.tw * 4;
                    R += wt * (C[je] + (C[je + 4] - C[je]) * ef - C[ja] - (C[ja + 4] - C[ja]) * af + (wrap ? C[jt] : 0)); G += wt * (C[je + 1] + (C[je + 5] - C[je + 1]) * ef - C[ja + 1] - (C[ja + 5] - C[ja + 1]) * af + (wrap ? C[jt + 1] : 0)); B += wt * (C[je + 2] + (C[je + 6] - C[je + 2]) * ef - C[ja + 2] - (C[ja + 6] - C[ja + 2]) * af + (wrap ? C[jt + 2] : 0)); W += wt * (C[je + 3] + (C[je + 7] - C[je + 3]) * ef - C[ja + 3] - (C[ja + 7] - C[ja + 3]) * af + (wrap ? C[jt + 3] : 0));
                }
            }
            const gx = x / st, i0 = gx | 0, fx = gx - i0, n0 = j0 * gw + i0, w1 = (1 - fx) * (1 - fy), w2 = fx * (1 - fy), w3 = (1 - fx) * fy, w4 = fx * fy, li = (V, s, k2) => V[n0 * s + k2] * w1 + V[(n0 + 1) * s + k2] * w2 + V[(n0 + gw) * s + k2] * w3 + V[(n0 + gw + 1) * s + k2] * w4;
            R *= li(LT, 3, 0); G *= li(LT, 3, 1); B *= li(LT, 3, 2); if (RI[a] === 0 && o.shine) { o.shine(x / res + box[0], y / res + box[1], W, Z, sh); R += sh[0]; G += sh[1]; B += sh[2]; } const ha = li(HZ, 4, 3), i = (y * w + x) * 4; D[i] = R + (li(HZ, 4, 0) - R) * ha; D[i + 1] = G + (li(HZ, 4, 1) - G) * ha; D[i + 2] = B + (li(HZ, 4, 2) - B) * ha; D[i + 3] = 255;
        } }
        g.putImageData(im, 0, 0); return { c, put: (G) => { G.imageSmoothingQuality = 'high'; G.drawImage(c, box[0], box[1], w / res, h / res); } };
    }

    // ---- what the paws throw -------------------------------------------------------------------------------
    // Sand in the air: every grain leaves the place where the paw stood, back and up, falls by gravity and stays behind.
    // falls: [{ b, X, s, v, key, n }] ; sec(b) → seconds
    const TONES = ['#6b4526', '#a87644', '#d8b078', '#f3dcab', '#fff6de'], G0 = 2380;
    const grains = (key, n) => once('gr' + key + n, () => { const R = Motion.rng('stage-' + key); return Array.from({ length: n }, () => { const big = R(); return { a: (R() + R() - 1) * 0.9, e: 0.35 + 1.0 * R() ** 1.3, v: 0.25 + 0.75 * R() ** 1.4, d: R() * 0.06, r: 0.22 + 0.5 * R() ** 2 + (big > 0.95 ? 0.4 + 1.1 * R() : 0), t: floor(R() * 5), x: (R() - 0.5) * 14, z: (R() - 0.5) * 16, w: R() * 6 }; }); });
    function spray(g, cam, f, age, o = {}) {
        if (age <= 0 || age > 0.8) return; const n = o.n ?? 160; g.lineCap = 'round';
        for (const p of grains(f.key, n)) {
            const q = age - p.d; if (q <= 0) continue; const V = (o.v ?? 900) * p.v, vs = -cos(p.e) * cos(p.a) * V, vx = cos(p.e) * sin(p.a) * V, vy = sin(p.e) * V, y = vy * q - G0 * q * q / 2; if (y < -2) continue;
            const s = f.s + p.x + vs * q, X = f.X + p.z + vx * q, A = at(cam, X, y, s); if (A[3] < 30) continue; const q0 = max(0, q - 0.009), B = at(cam, f.X + p.z + vx * q0, vy * q0 - G0 * q0 * q0 / 2, f.s + p.x + vs * q0 - (o.cv ?? 0) * 0.006);
            g.strokeStyle = TONES[p.t]; g.lineWidth = max(0.5, p.r * A[2] * 1.25); g.globalAlpha = clamp(1.4 - A[2] * 0.08) * 0.95; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke();
        }
        g.globalAlpha = 1;
    }
    return { at, section, pile, tunnel, ground, wall, mips, spray, once, canvas, grains, TONES };
})();
