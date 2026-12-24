// Section c1 · the fire ('80s anime cel): C01–C05 C08 C13–C16 C23 C24 C25 C32.
//
// The kit is the approved frame (dev/cel/scene.js) taken apart into layers; the shots come after it.
// Everything flammable is lit by one idea: fire is drawn, in flats with a designed edge, on twos.
(() => {
let KIT = null;
const kit = (env) => (KIT && KIT.k === env.k ? KIT : (KIT = make(env)));

function make(env) {
    const { clamp, mix, smooth, cv, ctx, hex, css, noise, fbm, ramp, trace } = Cel, { sin, cos, PI, min, max, abs, floor, ceil, round, hypot, pow, sign, sqrt, atan2 } = Math, TAU = PI * 2;
    const once = (f) => { let v; return () => (v ??= f()); };
    // a plate of the approved frame: painted once, kept on disk
    const kept = (name, box, f) => once(() => ({ canvas: Store.get(`c1-${name}-${Store.hash(f.toString() + env.k)}`, () => f().canvas), box, q: env.k }));
    const k = env.k, FULL = { x: -60, y: -40, w: 1720, h: 980 }, cam = Cel.camera({ horizon: 640 });
    const plate = (box, fn, q = k) => { const c = cv(box.w * q, box.h * q), g = ctx(c, true); g.setTransform(q, 0, 0, q, -box.x * q, -box.y * q); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); return { canvas: c, box, q }; };
    const put = (g, p, dx = 0, dy = 0) => g.drawImage(p.canvas, p.box.x + dx, p.box.y + dy, p.box.w, p.box.h);
    const poly = (g, P, fill) => { g.fillStyle = fill; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    // ---- 1 · the night and the smoke -----------------------------------------------------
    const smokeRamp = ramp([[0, '#0d0c1e'], [0.12, '#1a1430'], [0.26, '#311a42'], [0.40, '#56204f'], [0.53, '#8a2b4e'], [0.66, '#c0433a'], [0.78, '#e56f2c'], [0.89, '#f8a441'], [1, '#ffd98a']]);
    const smoke = once(() => {
        // the column by hand: [x, y, depth, radius]. It climbs off the stand, leans after her on
        // the wind and breaks over like a wave at the top right.
        const L = [[-20, 60, 40, 120], [70, -30, 20, 130], [150, 90, 50, 105], [30, 190, 60, 95], [230, -10, 10, 125], [300, 120, 40, 110], [250, 230, 30, 80],
            [400, 10, 30, 135], [440, 160, 60, 112], [390, 280, 40, 78], [560, 60, 50, 140], [540, 230, 70, 92], [500, 330, 40, 62], [640, 300, 50, 66], [690, 170, 70, 112], [700, -20, 20, 140], [760, 285, 40, 64], [610, 385, 30, 48], [735, 360, 25, 44],
            [830, 60, 60, 128], [845, 190, 50, 84], [830, 320, 20, 46], [960, -10, 40, 130], [975, 120, 70, 92], [925, 235, 30, 56], [1080, 40, 60, 104], [1070, 145, 40, 62], [1180, -20, 30, 110], [1190, 78, 55, 72], [1285, 20, 40, 78], [1300, -50, 10, 90], [1372, 34, 30, 44], [1140, 150, 20, 36], [1250, 104, 30, 34], [1420, -20, 10, 60]];
        const r = Motion.rng('lobe-jit');
        return Cel.billows(FULL, 0.5 * k, L.map((l) => [l[0] + 14 * (r() - 0.5), l[1] + 14 * (r() - 0.5), l[2], l[3]]), { seed: 'lobes-2' });
    });
    const skyAll = once(() => {
        const w = ceil(FULL.w * k), h = ceil(FULL.h * k), p = Cel.picture(w, h), Q = smoke(), out = [0, 0, 0], fires = [[60, 330, 1.0], [210, 330, 1.15], [380, 360, 1.1], [560, 390, 0.9], [740, 420, 0.6]];
        const skyR = ramp([[0, '#070b1c'], [0.45, '#121633'], [0.75, '#2b2146'], [0.92, '#4a2c4c'], [1, '#6a3a4a']]), st = Motion.rng('stars');
        const T = new Float32Array(Q.w * Q.h), Fl = new Float32Array(Q.w * Q.h);
        for (let y = 0, i = 0; y < Q.h; y++) for (let x = 0; x < Q.w; x++, i++) {
            if (!Q.A[i]) continue; const X = FULL.x + x / Q.q, Y = FULL.y + y / Q.q; let v = 0;
            for (const [fx, fy, a] of fires) { const dx = fx - X, dy = fy + 40 - Y, dz = 70 - Q.Z[i] * 0.55, d = hypot(dx, dy, dz) || 1, nx = Q.NX[i] * 0.55 + Q.MX[i] * 0.6, ny = Q.NY[i] * 0.55 + Q.MY[i] * 0.6, l = max(0, (nx * dx + ny * dy + Q.NZ[i] * 0.7 * dz) / d * 0.86 + 0.14); v += a * l / (1 + (d / 300) * (d / 300)); }
            v = v * 0.80 * (1 - 0.8 * Q.AO[i]) + 0.13 * max(0, 0.35 - Q.NY[i] * 0.5 + Q.NZ[i] * 0.3) * (1 - Q.AO[i]) + 0.02; T[i] = v; Fl[i] = atan2(Q.NY[i], Q.NX[i]) + PI / 2;
        }
        const samp = (a, u, v) => { const iu = clamp(floor(u), 0, Q.w - 2), iv = clamp(floor(v), 0, Q.h - 2), fu = clamp(u - iu), fv = clamp(v - iv), i = iv * Q.w + iu; return (a[i] * (1 - fu) + a[i + 1] * fu) * (1 - fv) + (a[i + Q.w] * (1 - fu) + a[i + Q.w + 1] * fu) * fv; };
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const X = FULL.x + x / k, Y = FULL.y + y / k, u = x / k * Q.q - 0.5, v = y / k * Q.q - 0.5, a = samp(Q.A, u, v), e = noise(X * 0.004, Y * 0.011);
            skyR(clamp((Y + 60) / 720 + 0.05 * e - 0.10 * smooth(700, 1500, X) + 0.16 * smooth(900, 100, X)), out); let R = out[0], G = out[1], B = out[2];
            { const cold = pow(smooth(250, 640, Y), 1.4) * smooth(820, 1450, X); R = mix(R, 52, cold * 0.85); G = mix(G, 84, cold * 0.85); B = mix(B, 116, cold * 0.85); }
            if (a > 0) { smokeRamp(samp(T, u, v), out); R = mix(R, out[0], a); G = mix(G, out[1], a); B = mix(B, out[2], a); }
            p.R[i] = R; p.G[i] = G; p.B[i] = B; const qi = clamp(round(v), 0, Q.h - 1) * Q.w + clamp(round(u), 0, Q.w - 1); p.F[i] = a > 0.4 ? Fl[qi] : 0.12 * e - 0.2;
        }
        // the same smoke as the upper drone finds it, laid by the same dabs of the same brush: pale blue on
        // the faces turned to the lamp, violet in their shade, the fire still coming up from below
        const lamp = [1122, 62, 230], BM = { x: 420, y: -40, w: 740, h: 420 }, cold = Cel.picture(w, h), coldR = ramp([[0, '#1c1536'], [0.2, '#30275a'], [0.42, '#54588c'], [0.64, '#86a3c2'], [0.84, '#b2d3e2'], [1, '#d6eef4']]), L = new Float32Array(Q.w * Q.h);
        for (let y = 0, i = 0; y < Q.h; y++) for (let x = 0; x < Q.w; x++, i++) {
            if (!Q.A[i]) continue; const X = FULL.x + x / Q.q, Y = FULL.y + y / Q.q; if (X < BM.x - 20 || X > BM.x + BM.w + 20 || Y > BM.y + BM.h + 20) continue;
            const dx = lamp[0] - X, dy = lamp[1] - Y, dz = lamp[2] - Q.Z[i] * 0.55, d = hypot(dx, dy, dz) || 1, nx = Q.NX[i] * 0.55 + Q.MX[i] * 0.6, ny = Q.NY[i] * 0.55 + Q.MY[i] * 0.6, l = max(0, (nx * dx + ny * dy + Q.NZ[i] * 0.7 * dz) / d * 0.84 + 0.10);
            L[i] = 0.05 + 1.22 * l * (1 - 0.8 * Q.AO[i]) / (1 + (d / 430) * (d / 430));
        }
        cold.R.set(p.R); cold.G.set(p.G); cold.B.set(p.B); const x0 = floor((BM.x - FULL.x) * k), y0 = floor((BM.y - FULL.y) * k), x1 = ceil(x0 + BM.w * k), y1 = ceil(y0 + BM.h * k);
        for (let y = max(0, y0 - 9); y < y1 + 9; y++) for (let x = x0 - 9; x < x1 + 9; x++) { const i = y * w + x, u = x / k * Q.q - 0.5, v = y / k * Q.q - 0.5, a = samp(Q.A, u, v); if (a <= 0) continue; coldR(samp(L, u, v), out); const T3 = [p.R, p.G, p.B], C3 = [cold.R, cold.G, cold.B]; for (let c = 0; c < 3; c++) { const f = 0.5 * T3[c][i]; C3[c][i] = mix(T3[c][i], 255 - (255 - out[c]) * (255 - f) / 255, a); } }
        const board = Cel.brushwork(p, { k, seed: 'sky', jitter: 5, wander: 0.35, dry: 0.25, twin: { p: cold, x0, y0, x1, y1 }, sizes: [[96, 30, 2.4, 0], [44, 14, 3, 17], [22, 7.5, 4, 21], [12, 4.2, 5, 24], [7, 2.4, 5, 34]] }), cc = cv(BM.w * k, BM.h * k);
        ctx(cc).drawImage(Cel.toCanvas(board.twin), -x0, -y0);
        return { canvas: Cel.toCanvas(board), box: FULL, q: k, cold: { canvas: cc, box: BM } };
    });

    // ---- 2 · the grandstand, in metres ------------------------------------------------------
    const ST = { o: [-18.4, 31], d: [0.545, 0.838], n: [-0.838, 0.545] };
    const at = (s, q, h) => cam.at(ST.o[0] + s * ST.d[0] + q * ST.n[0], h, ST.o[1] + s * ST.d[1] + q * ST.n[1]);
    const heat = (s, i = 0) => clamp(0.62 + 0.75 * noise(s * 0.16 + 3.3, i * 0.31 + 1.7) + 0.2 * noise(s * 0.6, i * 0.9 + 9));
    const S0 = -12, S1 = 41, BAY = 5.3, TI = 10, tq = (i) => 1.5 + i * 1.1, thh = (i) => 1.4 + i * 0.62;
    // a member of steel or timber: its dark side, and the hot edge on the side of the fire
    const beam = (g, a, b, th, col, hot = 0, side = 1) => {
        const w = max(0.9, th * (a[2] + b[2]) / 2), d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * side, ny = (b[0] - a[0]) / d * side, wa = max(0.9, th * a[2]) / 2, wb = max(0.9, th * b[2]) / 2;
        poly(g, [[a[0] - nx * wa, a[1] - ny * wa], [b[0] - nx * wb, b[1] - ny * wb], [b[0] + nx * wb, b[1] + ny * wb], [a[0] + nx * wa, a[1] + ny * wa]], col);
        if (hot > 0.05 && d > 3) { const f = 0.5, e0 = 0.04, e1 = 0.96, A = [mix(a[0], b[0], e0), mix(a[1], b[1], e0)], B = [mix(a[0], b[0], e1), mix(a[1], b[1], e1)]; g.globalAlpha = min(1, 0.25 + hot); poly(g, [[A[0] + nx * wa, A[1] + ny * wa], [B[0] + nx * wb, B[1] + ny * wb], [B[0] + nx * wb * f, B[1] + ny * wb * f], [mix(A[0], B[0], 0.5) + nx * w * 0.5 * (f - 0.25), mix(A[1], B[1], 0.5) + ny * w * 0.5 * (f - 0.25)], [A[0] + nx * wa * (f + 0.3), A[1] + ny * wa * (f + 0.3)]], hot > 0.62 ? '#ffb347' : hot > 0.35 ? '#ee6d22' : '#a83a22'); g.globalAlpha = 1; }
    };
    const fireR = ramp([[0, '#1b0d1c'], [0.25, '#3d1424'], [0.45, '#8a2321'], [0.65, '#d44d18'], [0.82, '#f58a22'], [1, '#ffcf5e']]);
    const standBox = { x: -60, y: 60, w: 1060, h: 640 };
    const paintPlate = (pl, o) => { const p = Cel.fromCanvas(pl.canvas, o.flow, true); return { canvas: Cel.toCanvas(Cel.brushwork(p, { k, ...o })), box: pl.box, q: k }; };
    // colour that is never one flat black: dabs of plum, rust and bottle green inside a drawn shape
    const pigment = (pl, seed, amt = 1) => {
        const w = pl.canvas.width, h = pl.canvas.height, p = Cel.picture(w, h), C = ['#1a0e20', '#2a1328', '#3c1a28', '#1c1a2c', '#4c2226'].map(hex), sd = Motion.hashStr(seed) % 500;
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const u = clamp(0.5 + 1.1 * fbm(x * 0.010 / k + sd, y * 0.016 / k, 3)) * 3.99, j = floor(u), f = smooth(0.2, 0.8, u - j), a = C[j], e = C[j + 1]; p.R[i] = mix(a[0], e[0], f); p.G[i] = mix(a[1], e[1], f); p.B[i] = mix(a[2], e[2], f); p.F[i] = 0.35 + noise(x * 0.004 / k, y * 0.004 / k + sd); }
        const c = Cel.toCanvas(Cel.brushwork(p, { k, seed, jitter: 9, sizes: [[30, 8, 3, 0], [13, 3.4, 3, 12]] })), g = ctx(pl.canvas); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = amt; g.drawImage(c, 0, 0); g.restore(); return pl;
    };
    const wallCol = (s, j) => fireR.css(clamp([0.99, 0.90, 0.76, 0.60, 0.44][j] * (0.72 + 0.34 * heat(s, 12))));
    const standBack = kept('standBack', standBox, () => {
        const body = paintPlate(plate(standBox, (g) => {
            // through the back wall: the furnace, palest at its foot
            for (let s = S0; s < S1; s += 0.5) for (let j = 0; j < 5; j++) poly(g, [at(s, 14, 6.4 + j * 1.04), at(s + 0.54, 14, 6.4 + j * 1.04), at(s + 0.54, 14, 7.48 + j * 1.04), at(s, 14, 7.48 + j * 1.04)], wallCol(s, j));
            // the steps: each riser takes the light of what burns on the step before it
            for (let i = TI - 1; i >= 0; i--) for (let s = S0; s < S1; s += 0.5) {
                const h1 = thh(i), h0 = i ? thh(i - 1) : 0, v = 0.35 + 0.65 * heat(s, i), P = (S, H) => at(S, i ? tq(i) : 1.2, H);
                for (let j = 0; j < 3; j++) poly(g, [P(s, mix(h0, h1, j / 3)), P(s + 0.54, mix(h0, h1, j / 3)), P(s + 0.54, mix(h0, h1, (j + 1) / 3) + 0.02), P(s, mix(h0, h1, (j + 1) / 3) + 0.02)], fireR.css(i ? [0.86, 0.60, 0.36][j] * pow(v, 1.2) : [0.30, 0.22, 0.16][j] * (0.6 + 0.5 * v)));
            }
            for (const s of [2.6, 13.4, 24, 34]) for (let i = 0; i < TI; i++) poly(g, [at(s, tq(i), thh(i) - 0.62), at(s + 1.1, tq(i), thh(i) - 0.62), at(s + 1.1, tq(i), thh(i)), at(s, tq(i), thh(i))], fireR.css(0.10 + 0.14 * (i % 2)));
        }), { flow: () => 0.28, seed: 'stand', jitter: 7, sizes: [[26, 7, 3, 0], [14, 4, 3, 16], [8, 2.4, 4, 22]] });
        // cladding: corrugated sheets, some gone, some hanging from one nail
        const clad = pigment(plate(standBox, (g) => {
            const r = Motion.rng('cladding'); g.fillStyle = '#000';
            for (let s = S0; s < S1; s += 0.9) { const m = r(), t0 = r(), e = r(); if (m < 0.44) { if (m < 0.2) poly(g, [at(s, 13.9, 6.4), at(s + 0.9, 13.9, 6.4), at(s + 0.9, 13.9, 7.0 + 0.9 * e), at(s + 0.5, 13.9, 6.8 + 0.7 * t0), at(s, 13.9, 7.1 + 0.8 * t0)], '#000'); continue; } if (m < 0.6) { const a = (t0 - 0.4) * 0.5; poly(g, [at(s, 13.9, 11.5), at(s + 0.88, 13.9, 11.4), at(s + 0.88 + a, 13.9, 8.4 + e), at(s + a, 13.9, 8.2 + e)], '#000'); continue; } const b0 = m > 0.86 ? 8.6 + e : 6.4; poly(g, [at(s, 13.9, b0), at(s + 0.9, 13.9, b0 + 0.25 * (t0 - 0.5)), at(s + 0.9, 13.9, 11.6), at(s, 13.9, 11.6)], '#000'); }
            for (const h of [7.6, 9.4, 11.4]) beam(g, at(S0, 13.8, h), at(S1, 13.8, h), 0.12, '#000');
        }), 'clad');
        // the ribs of the sheets and their burnt edges, then on to the wall
        { const c = ctx(clad.canvas); c.save(); c.setTransform(k, 0, 0, k, -standBox.x * k, -standBox.y * k); c.globalCompositeOperation = 'source-atop'; for (let s = S0; s < S1; s += 0.15) { const a = at(s, 13.9, 6.4), b = at(s, 13.9, 11.6), n = noise(s * 1.1, 6); c.strokeStyle = n > 0.2 ? '#8a3222' : '#54222c'; c.globalAlpha = 0.55; c.lineWidth = max(0.5, 0.035 * a[2]); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } for (let i = 0; i < 90; i++) { const s = S0 + (S1 - S0) * i / 90 + noise(i * 1.7, 2), h = 7 + 4 * abs(noise(i * 2.3, 5)), p = at(s, 13.9, h), R = (0.1 + 0.3 * abs(noise(i, 8))) * p[2]; c.globalAlpha = 0.9; c.fillStyle = '#f08a2a'; c.beginPath(); for (let j = 0; j < 9; j++) { const a = j / 9 * TAU, q = R * (0.6 + 0.6 * abs(noise(j * 1.9, i))); j ? c.lineTo(p[0] + cos(a) * q * 0.6, p[1] + sin(a) * q) : c.moveTo(p[0] + q * 0.6, p[1]); } c.closePath(); c.fill(); } c.restore(); }
        const g = ctx(body.canvas); g.drawImage(clad.canvas, 0, 0);
        // the ruled line of every step, hot where something burns behind it, and the benches
        const ln = pigment(plate(standBox, (q) => { for (let i = 1; i < TI; i++) { for (let s = S0; s < S1; s += 1.3) { if (i % 2 === 0 || noise(s * 0.8, i * 7.7) < -0.15) continue; const y = thh(i), a = at(s, tq(i) + 0.4, y), b = at(s, tq(i) + 0.4, y + 0.42), c = at(s + 1.22, tq(i) + 0.4, y + 0.42 + 0.12 * noise(s, i)); beam(q, a, b, 0.09, '#000'); beam(q, b, c, 0.13, '#000'); } beam(q, at(S0, tq(i), thh(i) - 0.05), at(S1, tq(i), thh(i) - 0.05), 0.13, '#000'); } }), 'steps');
        g.drawImage(ln.canvas, 0, 0); g.setTransform(k, 0, 0, k, -standBox.x * k, -standBox.y * k);
        for (let i = 1; i < TI; i++) for (let s = S0; s < S1; s += 0.45) { const v = heat(s, i + 1) + 0.25 * noise(s * 2.2, i * 3); if (v < 0.45) continue; const a = at(s, tq(i), thh(i)), b = at(s + 0.47, tq(i), thh(i)); g.globalAlpha = smooth(0.45, 0.8, v); beam(g, a, b, 0.05, v > 0.8 ? '#ffd277' : v > 0.6 ? '#ff9a35' : '#d9511e'); } g.globalAlpha = 1;
        return body;
    });
    const roofH = (q) => 13.3 - (q + 1.5) * 0.115;
    const standFront = kept('standFront', standBox, () => {
        const frame = (g, hotPass) => {
            const dark = '#000', r = Motion.rng('roof'), bm = (g, a, b, th, c, hot = 0, side = 1) => (hotPass ? hot > 0.05 && beam(g, a, b, th, 'rgba(0,0,0,0)', hot, side) : beam(g, a, b, th, c));
            for (let j = 0; j <= 10; j++) {
                const s = S1 - j * BAY, sag = j === 7 ? 2.6 : j === 6 ? 0.7 : 0, H = (q) => roofH(q) - sag * smooth(12, -1, q), hot = heat(s, 5);
                // corrugated sheets, buckled, with torn ends, seen from below
                if (j) for (let m = 0; m < 7; m++) { const q0 = 13.5 - m * 2.1, q1 = q0 - 2.06, a = r(), e0 = r(), e1 = r(), e2 = r(), e3 = r(); if (a < 0.40 || j === 7 || (j > 7 && m > 4)) continue; const u = BAY * (0.72 + 0.28 * e0), d = -0.7 * e1 * e1; const E = [at(s, q0, H(q0) + 0.42)]; for (let c = 0; c <= 8; c++) E.push(at(s + u - 0.5 * noise(c * 1.9, m + j * 5) * (1 - e2), mix(q0, q1, c / 8), mix(H(q0), H(q1), c / 8) + 0.42 + d * (0.4 + 0.6 * abs(noise(c * 0.9, j)))));  E.push(at(s, q1, H(q1) + 0.42)); if (!hotPass) poly(g, E, dark); else if (e3 > 0.35) for (let c = 0; c < 8; c++) { const f = (c + 0.5) / 8, A = at(s + 0.1, mix(q0, q1, f), mix(H(q0), H(q1), f) + 0.40), B = at(s + u * (0.4 + 0.5 * r()), mix(q0, q1, f), mix(H(q0), H(q1), f) + 0.40 + d * 0.3); g.globalAlpha = 0.5 * hot; g.strokeStyle = c % 2 ? '#a33a22' : '#5c2230'; g.lineWidth = max(0.5, 0.045 * A[2]); g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.globalAlpha = 1; } else for (let c = 0; c < 8; c++) r(); }
                for (let m = 0; m < 6; m++) { const a = r(), e = r(), f = r(); if (!j || a < 0.2) continue; const q = 13 - m * 2.7, br = j === 7 && m > 2; bm(g, at(s, q, H(q) + 0.3), br ? at(s + BAY * 0.6, q, H(q) - 1.9 * e) : at(s + BAY, q, roofH(q) + 0.3 - (j === 8 ? 2.6 * smooth(12, -1, q) : 0)), 0.15, dark, 0.8 * hot * f); }
                const top = (q) => at(s, q, H(q) + 0.25), bot = (q) => at(s, q, H(q) - mix(0.35, 1.5, smooth(-2, 5, q)) * smooth(15, 8, q) - 0.1), qs = [14, 11.6, 9.2, 6.8, 4.5, 2.4, 0.4, -1.5];
                for (let m = 0; m < 7; m++) { bm(g, m % 2 ? top(qs[m]) : bot(qs[m]), m % 2 ? bot(qs[m + 1]) : top(qs[m + 1]), 0.11, dark, 0.25 * hot); bm(g, top(qs[m]), bot(qs[m]), 0.10, dark); bm(g, top(qs[m]), top(qs[m + 1]), 0.24, dark, 0.3 * hot, -1); bm(g, bot(qs[m]), bot(qs[m + 1]), 0.20, dark, 0.95 * hot, 1); }
                bm(g, at(s, 4.5, thh(2)), at(s, 4.5, H(4.5) - 0.8), 0.34, dark, 0.66 * hot, -1); bm(g, at(s, 14, 6), at(s, 14, 11.6), 0.34, dark, 0.5 * hot, -1);
                bm(g, at(s, 4.5, H(4.5) - 3.2), at(s, 1.4, H(1.4) - 1.1), 0.16, dark, 0.5 * hot); bm(g, at(s, 4.5, H(4.5) - 3.2), at(s, 8, H(8) - 1.4), 0.16, dark, 0.4 * hot);
            }
            // the gutter along the roof's edge, broken; the parapet and its handrail
            for (let s = S0; s < S1; s += 1.3) { if (noise(s * 0.5, 71) > 0.12 || s < 9.6) continue; bm(g, at(s, -1.5, 13.6), at(s + 1.32, -1.5, 13.55 + 0.08 * noise(s * 3, 2)), 0.26, dark, 0.7 * heat(s, 5), 1); bm(g, at(s + 0.6, -1.5, 13.5), at(s + 0.6 + 0.5 * noise(s, 3), -1.5, 12.6 + 0.4 * noise(s * 5, 1)), 0.06, dark); }
            for (let s = S0; s < S1; s += 1.7) { const e = 0.25 * noise(s * 1.3, 8), a = at(s, 0.9, 1.4), b = at(s + e, 0.9, 2.5); bm(g, a, b, 0.08, dark, 0.3); if (noise(s, 88) < 0.35) bm(g, b, at(s + 1.7, 0.9, 2.5 + 0.2 * noise(s * 2, 5)), 0.09, dark, 0.8 * heat(s, 1)); if (noise(s, 18) < 0.2) bm(g, at(s, 0.9, 1.95), at(s + 1.7, 0.9, 1.95), 0.06, dark, 0.3); }
            for (const [s0, q0, h0, s1, q1, h1, th] of [[4.2, 9, 10.6, 9.4, 2.2, 2.2, 0.26], [7.6, 11, 11, 5.2, 4, 3.4, 0.22], [18.5, 4.5, 8.8, 21.2, 0.6, 1.5, 0.24], [9.8, 3, 9.6, 13.6, 1.4, 2.0, 0.18]]) bm(g, at(s0, q0, h0), at(s1, q1, h1), th, dark, 0.5);
            // cables that came down with it
            if (!hotPass) for (const [s0, q0, s1, q1, d] of [[11.5, -1.3, 14.2, -1.3, 2.2], [15.6, -1.2, 19.4, 1, 3.0]]) { const a = at(s0, q0, 13.2), b = at(s1, q1, 12.6), m = at((s0 + s1) / 2, (q0 + q1) / 2, 12.8 - 2 * d); g.strokeStyle = '#000'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(a[0], a[1]); g.quadraticCurveTo(m[0], m[1], b[0], b[1]); g.stroke(); }
        };
        const p = pigment(plate(standBox, (g) => frame(g, false)), 'frame'), g = ctx(p.canvas); g.setTransform(k, 0, 0, k, -standBox.x * k, -standBox.y * k); frame(g, true); return p;
    });

    // floodlight towers: a lattice mast with a rack of lamps; `fall` turns it about its foot
    const tower = (g, X, Z, Hm, fall, seed, lampOn) => {
        const r = Motion.rng(seed), dark = '#150b19', c = cos(fall), s = sin(fall), P = (x, y, z) => { const bend = fall ? 0.004 * y * y * fall : 0, a = x + bend; return cam.at(X + a * c + y * s, max(0, y * c - a * s), Z + z); }, W = (y) => mix(1.5, 0.55, y / Hm);
        const N = 11, L = (y, i) => { const w = W(y) / 2; return P([-w, w, w, -w][i], y, [-w, -w, w, w][i]); };
        for (let m = 0; m < N; m++) { const a = Hm * m / N, b = Hm * (m + 1) / N, hot = 0.75 * (1 - m / N) + 0.15; for (const [i, j] of [[2, 3], [1, 2], [3, 0], [0, 1]]) { beam(g, L(a, i), L(b, j), 0.07, '#22112a'); beam(g, L(a, j), L(b, i), 0.07, '#22112a'); beam(g, L(b, i), L(b, j), 0.08, dark); } for (let i = 0; i < 4; i++) beam(g, L(a, i), L(b, i), 0.15, dark, (i === 0 || i === 3 ? hot : 0), 1); }
        // the rack
        const rw = 3.2, rh = 2.2, y0 = Hm - 0.3, F = (u, v) => P(u * rw / 2, y0 + v * rh, -0.45); poly(g, [F(-1.06, -0.06), F(1.06, -0.06), F(1.06, 1.06), F(-1.06, 1.06)], dark);
        for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) { const [x, y, z] = F(-0.75 + i * 0.5, 0.18 + j * 0.32), R = 0.27 * z, on = lampOn && r() < lampOn, br = r(); g.fillStyle = '#37223c'; g.beginPath(); g.ellipse(x, y, R, R * 0.94, 0, 0, TAU); g.fill(); g.fillStyle = on ? '#fff3cf' : br > 0.5 ? '#0b0610' : '#6b3340'; g.beginPath(); g.ellipse(x, y, R * 0.74, R * 0.7, 0, 0, TAU); g.fill(); if (!on) { g.strokeStyle = '#d9672c'; g.lineWidth = max(0.7, R * 0.16); g.beginPath(); g.arc(x, y, R * 0.74, 0.5, 2.1); g.stroke(); } }
        beam(g, F(-1.06, -0.06), F(1.06, -0.06), 0.12, dark, 0.9, -1);
    };

    // ---- 3 · the fires -----------------------------------------------------------------------
    const mk = (seed, n, f) => { const r = Motion.rng(seed); return Array.from({ length: n }, (_, i) => f(r, i, n)); };
    const roofY = (x) => 128 + (x + 0) * 0.305;
    const fireBack = { box: { x: -60, y: -40, w: 1080, h: 720 }, q: 0.5 * k, k, soft: 2.2, deep: 20,
        masses: [[(i) => { const d = [0, 60, 135][i], P = [[-80, 700]]; for (let x = -80; x <= 650; x += 34) P.push([x, roofY(x) + d + 26 * noise(x * 0.012, i * 3 + 1) + 6 + 60 * smooth(420, 650, x)]); P.push([690, 520], [676, 700]); return P; }, 1]],
        tongues: [...mk('roof-thin', 34, (r, i, n) => { const x = -60 + (i + r()) / n * 900, sc = mix(1, 0.5, x / 900); return { x, y: roofY(x) + 40 * sc, h: (120 + 230 * r() * r()) * sc, w: (18 + 26 * r()) * sc, lean: 0.3 + 0.4 * r(), curl: r() < 0.65 ? 0.9 : -0.9, ph: r(), rate: 0.7 + 0.5 * r(), lv: 1 + (r() < 0.6) }; }), ...mk('roof-fire', 30, (r, i, n) => { const x = -70 + (i + 0.8 * r()) / n * 960, big = pow(r(), 1.6), sc = mix(1, 0.55, x / 900); return { x, y: roofY(x) + 70 * sc, h: (150 + 250 * big) * sc, w: (70 + 80 * r()) * sc, lean: 0.24 + 0.34 * r(), curl: r() < 0.7 ? 0.6 + 0.7 * r() : -0.8, ph: r(), rate: 0.55 + 0.4 * r(), lv: 2 }; })],
        licks: mk('roof-licks', 16, (r) => { const x = -40 + r() * 860, sc = mix(1, 0.55, x / 900); return { x, y: roofY(x) - 110 * sc, h: (46 + 60 * r()) * sc, w: (20 + 22 * r()) * sc, lean: 0.5, curl: r() < 0.5 ? 1 : -1, ph: r(), rate: 0.5 + 0.4 * r(), rise: 150 * sc }; }),
        holes: mk('roof-holes', 26, (r) => { const x = -40 + r() * 900, sc = mix(1, 0.55, x / 900); return { x, y: roofY(x) + (20 - 60 * r()) * sc, h: (50 + 60 * r()) * sc, w: (16 + 22 * r()) * sc, lean: 0.35, curl: 0.8, ph: r(), rate: 0.6, rise: 90 * sc, lv: r() < 0.72 ? 1 : 2 }; }) };
    const fireSteps = { box: { x: -60, y: 120, w: 1080, h: 580 }, q: 0.7 * k, k, soft: 1.0, deep: 6,
        tongues: [...mk('wall-fire', 46, (r, i, n) => { const s = S0 + (i + r()) / n * (S1 - S0 - 3), p = at(s, 13.6, 6.5), h = 1.6 + 3.2 * r(); return { x: p[0], y: p[1] + 3, h: h * p[2], w: (0.7 + 0.8 * r()) * p[2], lean: 0.2 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.7 + 0.5 * r(), lv: 2 }; }), ...mk('step-fire', 210, (r) => { const i = floor(r() * 11), s = S0 + r() * (S1 - S0), v = heat(s, i); if (v < 0.5) return null; const p = at(s, i > 9 ? 13.6 : i ? tq(i) - 0.4 : 0.4, i > 9 ? 7.2 : i ? thh(i - 1) : 0), m = (0.9 + 2.3 * r() * v) * (i > 9 ? 1.7 : 1); return { x: p[0], y: p[1] + 2, h: m * p[2], w: (0.6 + 0.6 * r()) * p[2] * (i > 9 ? 1.5 : 1), lean: 0.25 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.7 + 0.5 * r(), lv: 2 }; }).filter(Boolean)].sort((a, b) => a.y - b.y) };
    const fires = new Map(), cel2 = (name, o, t) => { const d = floor(t * 12 + 1e-6), e = fires.get(name); if (e && e.d === d) return e.v; const v = Cel.fire(o, d / 12); fires.set(name, { d, v }); return v; };

    // ---- 4 · the ground --------------------------------------------------------------------------
    const PUD = [[-0.36, 1.42, 0.34, 0.16], [0.55, 1.75, 0.5, 0.18], [-0.9, 2.3, 0.6, 0.35], [0.2, 3.1, 0.9, 0.4], [1.3, 2.6, 0.5, 0.3], [0.64, 1.27, 0.26, 0.06], [0.92, 1.62, 0.30, 0.09], [-2.2, 4.6, 1.4, 0.7], [1.2, 5.6, 1.6, 0.6], [-0.4, 7.6, 2.2, 0.8]];
    const puddle = (X, Z) => { let m = -1; const e = 0.55 * fbm(X * 4.1 + 3, Z * 6.1, 3) + 0.16 * noise(X * 19, Z * 21); for (const [x, z, a, b] of PUD) { const dx = (X - x) / a, dz = (Z - z) / b; m = max(m, 1 - sqrt(dx * dx + dz * dz) + e); } return m; };
    const grBox = { x: -60, y: 636, w: 1720, h: 304 };
    const groundAll = once(() => {
        const w = ceil(grBox.w * k), h = ceil(grBox.h * k), p = Cel.picture(w, h), M = new Float32Array(w * h), out = [0, 0, 0];
        const gr = ramp([[0, '#150f1f'], [0.18, '#271931'], [0.36, '#462541'], [0.52, '#783641'], [0.68, '#b65535'], [0.84, '#ea8a3a'], [1, '#ffd083']]);
        const H = (X, Z, l) => { let v = 0.62 * fbm(X * 2.2, Z * 2.6, 3); const w = 0.05 * noise(X * 1.3, Z * 2); v += 0.34 * abs(noise(X * 1.1 + 40, (Z + w) * 13)) * l; v += 0.42 * fbm(X * 11, Z * 15 + 9, 3) * l; v += 0.10 * noise(X * 46, Z * 60) * clamp(1.7 / Z); return v; };
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const X0 = grBox.x + x / k, Y0 = grBox.y + y / k, q = cam.ground(X0, max(Y0, 641.6)), X = q[0], Z = q[1], l = clamp(3.2 / Z), e = 0.012 * Z;
            const a = H(X, Z, l), b = H(X - 0.55 * e, Z + 0.83 * e, l), slope = clamp((a - b) / e * 0.055, -1, 1);                        // facing the fire: back and left
            const under = smooth(1300, 260, X0) * 0.70 + 0.30 * smooth(1620, 700, X0), sheen = smooth(900, 645, Y0), far = smooth(3.2, 9, Z);
            let v = 0.20 + 0.19 * under + 0.20 * under * sheen + slope * (0.22 + 0.44 * under) + 0.22 * far * under;
            const m = puddle(X, Z); M[i] = smooth(0.0, 0.05 + 0.02 * Z, m); v -= 0.16 * smooth(-0.35, 0, m) * (1 - M[i]); v += 0.55 * (0.25 + 0.75 * under) * smooth(-0.07, -0.015, m) * (1 - M[i]) * smooth(5, 2, Z);
            const pd = hypot((X0 - 1556) / 330, (Y0 - 722) / 62), pool = Math.exp(-pd * pd); v = v + pool * (0.16 + slope * 0.5) + 0.05 * smooth(2.4, 1.2, Z) * smooth(1500, 900, X0); gr(v, out); const cold = clamp(smooth(1000, 1500, X0) * 0.6 + 0.5 * pool); p.R[i] = mix(out[0], out[0] * 0.55 + 14, cold); p.G[i] = mix(out[1], out[1] * 0.8 + 18, cold); p.B[i] = mix(out[2], out[2] * 1.05 + 34, cold); if (pool > 0.02) { p.R[i] += 26 * pool; p.G[i] += 62 * pool; p.B[i] += 66 * pool; } p.F[i] = 0.06 * noise(x * 0.01, y * 0.03) + 0.25 * slope;
        }
        const c = Cel.toCanvas(Cel.brushwork(p, { k, seed: 'ground', jitter: 8, wander: 0.3, sizes: [[64, 9, 2.4, 0], [30, 5, 3, 14], [15, 3, 4, 18], [7, 1.9, 5, 24]] }));
        const pm = cv(w, h), pg = ctx(pm), im = pg.createImageData(w, h); for (let i = 0; i < w * h; i++) im.data[i * 4 + 3] = 255 * M[i]; pg.putImageData(im, 0, 0);
        return { canvas: c, box: grBox, q: k, puddles: pm };
    });

    // the far side: hills, the open field, a torn fence, the rails of the track
    const track = (s, q) => [-7.4 + s * ST.d[0] + q * ST.n[0], 11.6 + s * ST.d[1] + q * ST.n[1]];
    const far = kept('far', { x: -60, y: 380, w: 1720, h: 340 }, () => plate({ x: -60, y: 380, w: 1720, h: 340 }, (g) => {
        const r = Motion.rng('far');
        const ridge = (y0, amp, f, col, sd) => { const P = [[600, 660]]; for (let x = 600; x <= 1660; x += 6) P.push([x, y0 - amp * (0.5 + 0.5 * fbm(x * f, sd, 4)) - 0.018 * (x - 600)]); P.push([1660, 660]); poly(g, P, col); };
        ridge(620, 44, 0.004, '#2b3a5c', 3); ridge(632, 30, 0.009, '#1c2745', 7);
        // a line of trees, each a mass with holes
        for (let i = 0; i < 40; i++) { const x = 880 + i * 20 + 16 * r(), h = 8 + 22 * r() * r(), w = 16 + 26 * r(), n = 9; g.fillStyle = r() < 0.5 ? '#131a31' : '#18213b'; for (let j = 0; j < n; j++) { const u = j / (n - 1) * 2 - 1, y = h * (1 - 0.75 * u * u) * (0.7 + 0.5 * r()); g.beginPath(); g.ellipse(x + u * w * 0.5, 638 - y * 0.5, w * 0.13, y * 0.56, 0.2 * u, 0, TAU); g.fill(); } }
        // lights of the town, cold and few
        for (let i = 0; i < 16; i++) { const x = 1240 + 360 * r(), y = 612 + 16 * r(); g.fillStyle = r() < 0.3 ? '#e9c27a' : '#a9d3e6'; g.globalAlpha = 0.35 + 0.5 * r(); g.fillRect(x, y, 1.5, 1.3); } g.globalAlpha = 1;
    }));
    const rails = kept('rails', { x: -60, y: 480, w: 1720, h: 260 }, () => plate({ x: -60, y: 480, w: 1720, h: 260 }, (g) => {
        const T = (s, q, h) => { const [X, Z] = track(s, q); return cam.at(X, h, Z); }, r = Motion.rng('rails');
        // the verge under the stand: long grass in clumps and gaps, burnt down to stubble in places; where
        // the fire stands right behind it the tips dissolve in the glare
        const blade = (x, y, h, lean, w, c) => { g.fillStyle = c; g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x + lean * 0.12, y - h * 0.62, x + lean, y - h); g.quadraticCurveTo(x + lean * 0.12 + w * 0.7, y - h * 0.55, x + w / 2, y); g.fill(); };
        const clumps = Array.from({ length: 330 }, () => [-3 + 62 * pow(r(), 1.9), 2.5 + 6.5 * r(), r(), r(), r(), r()]).sort((a, b) => b[1] - a[1]);
        for (const [s, q, u, v, w, z] of clumps) {
            const a = T(s, q, 0), m = a[2], den = noise(s * 0.42 + 3, q * 0.35 + 7) + 0.4 * noise(s * 1.9, q); if (a[0] < -60 || a[0] > 1500) continue;
            const warm = smooth(1060, 700, a[0]);
            if (den < -0.10) { if (u < 0.5) for (let i = 0; i < 3 + 3 * v; i++) blade(a[0] + (r() - 0.5) * 0.5 * m, a[1] + 1, (0.03 + 0.07 * r()) * m, 0.04 * m * (r() - 0.4), 0.03 * m, '#1d0f1c'); if (warm > 0.4 && z < 0.4) { g.fillStyle = z < 0.15 ? '#ffb04a' : '#d4501e'; g.beginPath(); g.ellipse(a[0], a[1], (0.03 + 0.07 * v) * m, 0.018 * m, 0, 0, TAU); g.fill(); } continue; }
            const H = (0.07 + 0.50 * pow(u, 2.1)) * (0.65 + 0.8 * clamp(den)) * m, n = 2 + floor(9 * v * v + 3 * clamp(den)), wd = (0.06 + 0.34 * w) * m, glare = warm * (0.35 + 0.65 * smooth(-0.3, 0.5, noise(a[0] * 0.012, 5)));
            const G = g.createLinearGradient(0, a[1], 0, a[1] - max(3, H)); const base = z > 0.72 ? [72, 28, 40] : [30, 15, 30], cool = z > 0.7 ? [44, 58, 84] : [24, 24, 46], c = base.map((e, i) => mix(cool[i], e, warm)), tip = [mix(70, 232, warm), mix(96, 104, warm), mix(124, 34, warm)];
            G.addColorStop(0, css(c)); G.addColorStop(0.5, css(c)); G.addColorStop(1, glare > 0.55 ? css(tip, 0) : css(z > 0.5 ? tip : c, 0.9));
            for (let i = 0; i < n; i++) { const o = (i + r()) / n * 2 - 1, h = H * (0.45 + 0.65 * r()) * (1 - 0.35 * o * o); blade(a[0] + o * wd * 0.5, a[1] + 1.2 * (1 - abs(o)), h, h * (0.22 + 0.42 * o + 0.5 * (r() - 0.4)), max(0.7, 0.028 * m), G); }
            if (H > 0.3 * m && v > 0.4) { g.fillStyle = css(c); g.beginPath(); g.ellipse(a[0] + H * 0.34, a[1] - H * 0.93, 0.02 * m, 0.055 * m, 0.7, 0, TAU); g.fill(); }
        }
        // the white rail beyond the track: posts and a board, seen from their dark side
        for (let i = 11; i >= -2; i--) { const s = i * 2.3, a = T(s, 2.2, 0), b = T(s + 0.05 * (r() - 0.5), 2.2, 0.95), c = T(s + 2.3, 2.2, 0.95), hot = 0.8 * smooth(30, 0, s); if (i === 2 || i === 9) continue; beam(g, a, b, 0.1, '#6b5784', hot, -1); if (i !== 3 && i !== 8 && i !== 11) { beam(g, b, c, 0.13, '#7d6a94', hot, 1); beam(g, T(s, 2.2, 0.45), T(s + 2.3, 2.2, 0.45), 0.07, '#5d4a76', hot * 0.6, 1); } else beam(g, b, T(s + 1.2, 2.2, 0.25), 0.12, '#7d6a94', hot, 1); }
        // the hare's rail: a tube on short stands
        for (let s = -4; s < 44; s += 1.7) { const u = r(), d = 0.5 * (r() - 0.5); if (s > 9 && u < 0.2 + 0.4 * smooth(9, 26, s)) continue; beam(g, T(s + d, 0, u > 0.93 ? 0.1 : 0), T(s + d + 0.10 * (r() - 0.5), 0, 0.3), 0.045 + 0.03 * r(), '#1a0f1e'); } for (let s = -6; s < 90; s += 2) beam(g, T(s, 0, 0.3), T(s + 2.02, 0, 0.3), 0.085, '#23142a', 0.95 * smooth(34, 4, s), 1);
    }));
    const fence = kept('fence', { x: 900, y: 420, w: 760, h: 260 }, () => plate({ x: 900, y: 420, w: 760, h: 260 }, (g) => {
        // chain link, torn open: the way out is a hole somebody's car left
        const F = (u, h) => cam.at(10.6 + u, h, 21 - u * 0.10), dk = '#1c2440', M = (u, h) => { const near = Math.exp(-u * 0.9), sag = 0.35 * near * sin(h * 2.6 + 0.6); return F(u + sag - 0.25 * near, h * (1 - 0.18 * near)); };
        const edge = (h) => 0.28 * abs(noise(h * 5, 2)) + 0.55 * smooth(0.5, 1.1, h) * smooth(2.1, 1.3, h);
        for (const dir of [1, -1]) for (let u = -2.2; u < 5.4; u += 0.13) { g.strokeStyle = dir > 0 ? 'rgba(126,156,190,.55)' : 'rgba(84,108,146,.55)'; g.lineWidth = 0.75; g.beginPath(); let on = false; for (let j = 0; j <= 18; j++) { const h = 2.1 * j / 18, U = dir > 0 ? u + h : u + 2.1 - h; if (U < edge(h) || U > 5.4) { on = false; continue; } const p = M(U, h); on ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); on = true; } g.stroke(); }
        // the cut wires: a few long ends, sprung outwards and hanging
        const r = Motion.rng('wires'); g.strokeStyle = 'rgba(158,190,216,.7)'; g.lineWidth = 0.8; for (let j = 0; j < 9; j++) { const h = 0.35 + 1.5 * (j + 0.6 * r()) / 9, p = M(edge(h), h), l = 9 + 15 * r(), dy = l * (0.15 + 0.75 * r()); g.beginPath(); g.moveTo(p[0] + 3, p[1] - 2); g.quadraticCurveTo(p[0] - l * 0.6, p[1] - l * 0.12, p[0] - l, p[1] + dy); g.stroke(); }
        for (const [u, l] of [[0.16, -0.5], [2.5, 0.04], [4.9, 0]]) { beam(g, F(u, 0), F(u + l, 2.25), 0.085, dk); const a = F(u, 0), c = F(u + l, 2.25); g.strokeStyle = '#7fa6c4'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a[0] + 2.6, a[1]); g.lineTo(c[0] + 2.6, c[1]); g.stroke(); }
        g.strokeStyle = '#4d6a8c'; g.lineWidth = 2; g.beginPath(); for (let u = 0.3; u < 5.4; u += 0.2) { const p = M(u, 2.12); u === 0.3 ? g.moveTo(p[0], p[1]) : g.lineTo(p[0], p[1]); } g.stroke();
    }));

    // the mechanical hare: painted tin on an arm, on fire, still running
    const hareFire = { box: { x: -50, y: -330, w: 100, h: 360 }, q: 1.0 * k, k, soft: 1.7, deep: 8, masses: [[(i) => { const R = [34, 25, 16][i]; return Array.from({ length: 18 }, (_, j) => [cos(j / 18 * TAU) * R, sin(j / 18 * TAU) * R * 1.05 - 6]); }, 2]],
        tongues: mk('hare', 20, (r, i) => ({ x: (r() - 0.5) * (i < 4 ? 10 : 38), y: 4 - 14 * r(), h: i < 4 ? 250 + 50 * r() : 70 + 120 * r() * r(), w: i < 4 ? 62 - 8 * i : 20 + 18 * r(), lean: 0.05 * (r() - 0.5), curl: (r() < 0.5 ? 0.4 : -0.4), ph: r(), rate: 1.2 + 0.7 * r(), lv: 2 })),
        licks: mk('hare-l', 12, (r) => ({ x: (r() - 0.5) * 22, y: -110 - 120 * r(), h: 30 + 30 * r(), w: 8 + 7 * r(), lean: 0, curl: r() < 0.5 ? 0.6 : -0.6, ph: r(), rate: 1.4 + r(), rise: 70 })) };
    const verge = { box: { x: -60, y: 560, w: 1080, h: 110 }, q: k, k, soft: 0.8, deep: 4, tongues: mk('verge', 60, (r, i) => { const s = [1.4, 4.4, 7.2, 8.4, 12.5, 17][i % 6] + (r() - 0.5) * [1.6, 0.7, 1.4, 0.5, 2.6, 2][i % 6], [X, Z] = track(s, 3 + 1.5 * r()), p = cam.at(X, 0, Z), h = (0.18 + 0.5 * r() * r()) * p[2]; return { x: p[0], y: p[1] + 1, h, w: h * (0.32 + 0.2 * r()), lean: 0.3 + 0.35 * r(), curl: r() < 0.6 ? 0.8 : -0.7, ph: r(), rate: 1.1 + 0.8 * r(), lv: r() < 0.7 ? 2 : 1 }; }) };
    const hare = (g, t) => {
        const s = 2.15 + t * 0.5, [X, Z] = track(s, 0), p = cam.at(X, 0.72, Z), foot = cam.at(X - 0.05, 0.33, Z), z = p[2] / 104, f = cel2('hare', hareFire, t), P = (q, c) => poly(g, q, c);
        const gl = g.createRadialGradient(p[0] - 30, foot[1] + 32, 4, p[0] - 30, foot[1] + 32, 210); gl.addColorStop(0, 'rgba(255,150,50,.8)'); gl.addColorStop(0.35, 'rgba(226,82,24,.38)'); gl.addColorStop(1, 'rgba(160,30,20,0)');
        g.save(); g.globalCompositeOperation = 'screen'; g.translate(0, foot[1] + 32); g.scale(1, 0.2); g.translate(0, -foot[1] - 32); g.fillStyle = gl; g.fillRect(p[0] - 250, foot[1] - 180, 460, 430); g.restore();
        g.save(); g.translate(p[0], p[1]); g.rotate(-PI / 2 + 0.05); g.scale(z, z); Cel.halation(g, f.canvas, f.box, 18, 0.9); g.drawImage(f.canvas, f.box.x, f.box.y, f.box.w, f.box.h); g.restore();
        // the machine: trolley on the rail, a bent arm, and a tin hare in riveted plates with straps for legs
        const ink = '#2c0c16', hot = '#ffc765';
        g.save(); g.translate(foot[0], foot[1]); g.scale(z, z); P([[-26, -7], [16, -7], [24, 0], [24, 9], [18, 13], [-26, 13], [-30, 8], [-30, -1]], ink); P([[-26, -7], [16, -7], [18, -5.4], [-27, -5.4]], hot); P([[-20, 1], [12, 1], [12, 2.6], [-20, 2.6]], '#8a2c1c'); g.strokeStyle = ink; g.lineWidth = 4; g.lineJoin = 'miter'; g.beginPath(); g.moveTo(-4, -8); g.lineTo(-10, -22); g.lineTo(2, -36); g.stroke(); g.restore();
        g.save(); g.translate(p[0] + 4, p[1] + 1); g.scale(z * 0.86, z * 0.86); g.rotate(-0.04);
        for (const q of [[[-30, 4], [-24, 7], [-46, 20], [-50, 17]], [[-22, 5], [-16, 8], [-34, 24], [-39, 21]], [[14, 4], [19, 1], [44, 13], [42, 17]], [[8, 6], [13, 4], [34, 21], [31, 24]]]) P(q, ink);
        P([[-37, 0], [-31, -13], [-15, -17], [-13, 9], [-30, 9]], ink); P([[-11.5, -17], [8, -14], [8, 8], [-10, 9.5]], ink); P([[9.6, -13], [20, -11], [22, -2], [16, 6], [9.8, 7]], ink); P([[21, -14], [31, -18], [44, -10], [45, -6], [34, -2], [24, -3]], ink);
        P([[25, -15], [2, -31], [-16, -33], [-14, -28.6], [18, -11]], ink); P([[29, -17], [10, -39], [-7, -44], [-5, -39], [22, -14]], ink); P([[-37, -2], [-44, -6], [-42, 1], [-36, 3]], ink);
        g.fillStyle = hot; for (const [x, y] of [[-27, -7], [-18, -12], [-18, 4], [-7, -11], [-6, 4], [4, -9], [4, 3], [14, -7], [14, 2]]) { g.beginPath(); g.arc(x, y, 1.2, 0, TAU); g.fill(); } g.beginPath(); g.arc(-24, 3, 4.2, 0, TAU); g.lineWidth = 1.2; g.strokeStyle = hot; g.stroke(); g.beginPath(); g.arc(35, -10, 2.4, 0, TAU); g.fillStyle = '#fff4c4'; g.fill(); g.restore();
    };

    // ---- 6 · the drones and their light ------------------------------------------------------------
    const beamAir = once(() => { const w = 430, h = 240, c = cv(w, h), g = ctx(c, true), im = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = clamp(0.62 + 0.95 * fbm(x * 0.018, y * 0.032, 5)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255 * v; } g.putImageData(im, 0, 0); return c; });
    // soft light needs no more than half the pixels
    const halves = new Map(), half = (name, fn) => { let c = halves.get(name); if (!c) halves.set(name, c = cv(800 * k, 450 * k)); const q = ctx(c), z = k / 2; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.clearRect(0, 0, c.width, c.height); q.setTransform(z, 0, 0, z, 0, 0); q.save(); fn(q); q.restore(); return c; };
    const cone = (g, S, L, Rr, a, t, name, reveal, end = 0.24, soft = 1) => {
        // light made visible by the smoke it crosses: brighter near the lamp, broken by the drift
        const c = half('cone-' + name, (q) => {
            const m = [(L[0] + Rr[0]) / 2, (L[1] + Rr[1]) / 2], gr = q.createLinearGradient(S[0], S[1], m[0], m[1]); gr.addColorStop(0, 'rgba(232,252,255,1)'); gr.addColorStop(0.08, 'rgba(196,240,252,.86)'); gr.addColorStop(0.4, 'rgba(140,212,238,.5)'); gr.addColorStop(1, `rgba(96,176,220,${end})`);
            const wedge = (f, al) => { const A = [mix(m[0], L[0], f), mix(m[1], L[1], f)], B = [mix(m[0], Rr[0], f), mix(m[1], Rr[1], f)]; q.globalAlpha = al; q.fillStyle = gr; q.beginPath(); q.moveTo(S[0] - 3, S[1]); q.lineTo(S[0] + 3, S[1]); q.lineTo(B[0], B[1]); q.lineTo(A[0], A[1]); q.fill(); };
            q.filter = `blur(${0.65 * k * soft}px)`; wedge(1, 0.62); q.filter = `blur(${2 * k * soft}px)`; wedge(0.72, 0.42); wedge(0.34, 0.4); q.filter = 'none'; q.globalAlpha = 1;
            q.globalCompositeOperation = 'destination-in'; q.drawImage(beamAir(), -90 + 14 * t, -60 - 6 * t, 1840, 1020);
        });
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(c, 0, 0, 1600, 900); g.restore();
        if (reveal) lightOn(g, S, L, Rr, t, reveal);
    };
    // what the beam finds: the relit board, cut out by a wedge whose edge goes soft with the distance
    const veil = [cv(1, 1), cv(1, 1)], lightOn = (g, S, L, Rr, t, { canvas: C, box: B }) => {
        const z = 0.25 * k, [m, o] = veil, w = ceil(B.w * z), h = ceil(B.h * z); m.width = w; m.height = h; const q = ctx(m); q.setTransform(z, 0, 0, z, -B.x * z, -B.y * z);
        const M = [(L[0] + Rr[0]) / 2, (L[1] + Rr[1]) / 2], N = 16; q.globalCompositeOperation = 'lighter';
        // slices of the beam, each blurrier and dimmer than the one before
        for (let i = 0; i < N; i++) { const a = max(0, i / N - 0.004), b = min(1, (i + 1) / N + 0.004), at = (E, f) => [mix(S[0], E[0], f), mix(S[1], E[1], f)]; q.filter = `blur(${(3 + 15 * i / N) * z}px)`; q.globalAlpha = 0.94 * (1 - smooth(0.42, 1, (i + 0.5) / N)); poly(q, [at(L, a), at(L, b), at(Rr, b), at(Rr, a)], '#fff'); }
        o.width = C.width; o.height = C.height; const n = ctx(o); n.imageSmoothingQuality = 'high'; n.drawImage(m, 0, 0, o.width, o.height); n.globalCompositeOperation = 'source-in'; n.drawImage(C, 2 * (t - 1) * k, 0);
        g.drawImage(o, B.x, B.y, B.w, B.h);
    };
    const drone = (g, x, y, z, tilt, t, aim) => {
        g.save(); g.translate(x, y); g.rotate(tilt); g.scale(z, z); const dk = '#0c0f1f', md = '#1d2440', lt = '#4d6186', hi = '#a8cfe4';
        const rot = (X, Y, rx) => { const a = t * 60 + X; g.fillStyle = 'rgba(140,170,205,.20)'; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.17, 0, 0, TAU); g.fill(); g.strokeStyle = 'rgba(190,220,240,.55)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.17, 0, a % TAU, a % TAU + 1.5); g.stroke(); g.fillStyle = dk; g.fillRect(X - 2.4, Y - 1, 4.8, 9); g.fillStyle = lt; g.fillRect(X - 2.4, Y - 1, 1.2, 8); };
        const arm = (X, Y, w) => { g.strokeStyle = dk; g.lineWidth = w; g.beginPath(); g.moveTo(X * 0.2, -1); g.quadraticCurveTo(X * 0.6, -6, X, Y + 6); g.stroke(); g.strokeStyle = lt; g.lineWidth = w * 0.22; g.beginPath(); g.moveTo(X * 0.2, -1 - w * 0.4); g.quadraticCurveTo(X * 0.6, -6 - w * 0.4, X, Y + 6 - w * 0.4); g.stroke(); };
        rot(-34, -15, 20); rot(36, -16, 20); arm(-34, -15, 3.4); arm(36, -16, 3.4);
        // hull: a shell in planes, the belly towards us
        const H = (P, c) => { g.fillStyle = c; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
        H([[-25, -3], [-15, -11], [14, -12], [27, -4], [24, 5], [9, 11], [-11, 11], [-23, 4]], md); H([[-25, -3], [-15, -11], [14, -12], [27, -4], [12, -5], [-12, -4]], '#2b3556'); H([[-11, 11], [9, 11], [24, 5], [27, -4], [18, 3], [-14, 4]], dk);
        g.strokeStyle = lt; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-25, -3); g.lineTo(-12, -4); g.lineTo(12, -5); g.lineTo(27, -4); g.moveTo(-12, -4); g.lineTo(-14, 4); g.moveTo(12, -5); g.lineTo(18, 3); g.stroke(); g.fillStyle = hi; g.fillRect(-19, -5.4, 4, 1.2); g.fillRect(17, -6.4, 3, 1.1);
        arm(-46, -7, 4.2); arm(49, -8, 4.2); rot(-46, -7, 25); rot(49, -8, 25);
        // skids and the lamp on its gimbal
        g.strokeStyle = dk; g.lineWidth = 2; g.beginPath(); g.moveTo(-15, 9); g.lineTo(-22, 21); g.moveTo(14, 9); g.lineTo(21, 20); g.moveTo(-31, 22); g.lineTo(-11, 21); g.moveTo(11, 20.4); g.lineTo(31, 20); g.stroke();
        g.save(); g.translate(0, 13); g.rotate(aim - tilt); H([[-7, -6], [7, -6], [9, 6], [-9, 6]], md); H([[-7, -6], [-3, -6], [-5, 6], [-9, 6]], lt); g.fillStyle = '#e9fdff'; g.beginPath(); g.ellipse(0, 6, 8.6, 3.4, 0, 0, TAU); g.fill(); g.restore();
        g.fillStyle = (floor(t * 3 + x) % 2) ? '#7fe6ff' : '#2d6f8c'; g.beginPath(); g.arc(-24, 2, 1.6, 0, TAU); g.fill(); g.restore();
    };
    const flare = (g, x, y, r, a) => { g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(240,254,255,${a})`); q.addColorStop(0.12, `rgba(180,236,250,${a * 0.7})`); q.addColorStop(0.4, `rgba(80,150,200,${a * 0.22})`); q.addColorStop(1, 'rgba(40,80,140,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };

    const GR = 1100, MUD = { outer: [[0, '#28142c'], [1, '#371c34']], mid: [[0, '#5e2c37'], [1, '#753a38']], inner: [[0, '#f0903e'], [1, '#ffb55c']], core: '#ffc877' }, MUD2 = { outer: [[0, '#4a2538'], [1, '#54293a']], mid: [[0, '#8a4238'], [1, '#994a39']], inner: [[0, '#cc6a36'], [1, '#d9773a']], core: '#e08342' };
    const jets = (seed, n, F, f) => { const r = Motion.rng(seed), out = []; for (let i = 0; i < n; i++) { const J = f(r, i, n), ph = J.ph ?? (i * 0.618 + 0.13 * r()) % 1; out.push({ ...J, F, ph, sd: r() * 99 }); for (let m = J.fork ?? 3; m > 0; m--) out.push({ F, ph: (ph + 0.03 * r()) % 1, a: J.a + (r() - 0.5) * 0.22, v: J.v * (0.94 + 0.26 * r()), w: J.w * (0.26 + 0.26 * r()), len: J.len * (0.55 + 0.5 * r()), sd: r() * 99, thin: 1 }); } return out; };
    const jet = (J, t, layer) => {
        const p = (((t * 1.55 + J.ph) % 1) + 1) % 1, th = 0.05 + 0.50 * p, tail = max(0, th - J.len * (0.10 + 0.34 * sin(PI * min(1, p * 1.1)))), N = 60, C = [], vx = -cos(J.a) * J.v, vy = -sin(J.a) * J.v, brk = smooth(0.26, 0.62, p), fade = smooth(1, 0.86, p);
        const G = (T) => [J.F[0] + vx * T * (1 - 0.35 * T), J.F[1] + vy * T + 0.5 * GR * T * T];
        for (let i = 0; i <= N; i++) { const u = i / N, T = mix(tail, th, u), q = G(T), a = G(T - 0.004), b = G(T + 0.004), d = hypot(b[0] - a[0], b[1] - a[1]) || 1; let nx = (b[1] - a[1]) / d, ny = -(b[0] - a[0]) / d; if (nx * -0.35 + ny * -0.94 < 0) { nx = -nx; ny = -ny; }
            const body = pow(max(0, sin(PI * pow(u, 1.25))), 0.75) * (tail === 0 ? mix(1, 1, u) : 1), root = tail < 0.02 ? 0.75 * pow(1 - u, 2) * smooth(0, 0.07, u) : 0, cu = (u + 0.10 * noise(u * 4, J.sd)) * (J.thin ? 2.6 : 4.6) + J.sd, fr = cu % 1, neck = mix(1, (0.55 + 0.75 * abs(noise(floor(cu) * 3.7, 9.1))) * pow(sin(PI * pow(fr, 2.3)), 0.9), brk), w = J.w * 0.5 * fade * (0.62 + 0.9 * p - 0.95 * p * p) * (1 - 0.45 * brk) * max(body, root) * neck * (1 + 0.28 * noise(u * 5 + J.sd, floor(t * 12) * 0.35)); C.push([q[0], min(q[1], J.F[1] + 7 + 9 * noise(q[0] * 0.05 + J.sd, 3.3)), nx, ny, w, u]); }
        const up = [], dn = [], E = layer === 0 ? [1, -1] : layer === 1 ? [0.95, -0.22] : [1, 1];
        for (const [x, y, nx, ny, w, u] of C) { const z = w, lit = layer === 2 ? smooth(0.04, 0.4, u) * smooth(1, 0.8, u) * (0.6 + 0.5 * noise(u * 6 + J.sd, 3)) : 1; if (layer === 2) { const o1 = 1 - 0.40 * clamp(lit); up.push([x + nx * z * 0.98, y + ny * z * 0.98]); dn.push([x + nx * z * o1, y + ny * z * o1]); continue; } up.push([x + nx * z * E[0], y + ny * z * E[0]]); dn.push([x + nx * z * E[1], y + ny * z * E[1]]); }
        return [...up, ...dn.reverse()];
    };
    const sheet = (list, pal, box, soft, extra = []) => ({ box, q: k, k, soft, deep: 5, pal, tongues: [], masses: [...extra, ...list.map((J) => [(i, t) => jet(J, t, i), J.lv ?? 2])] });
    const sparkP = mk('sparks-2', 420, (r) => ({ ph: r(), y: 60 + 860 * r(), v: 0.07 + 0.22 * r(), up: 90 + 420 * r(), s: 0.55 + 2.0 * pow(r(), 4), f: 1 + 4 * r(), a: 6 + 30 * r(), c: pow(r(), 1.5), l: 0.12 + 1.2 * r() * r() }));
    const spark = (e, p) => [-80 + 1780 * p, e.y + 120 - e.up * p + e.a * sin(TAU * (p * e.f + e.ph))];
    // each spark is a comma of light: a white head, a tail that cools and thins
    const sparks = (g, t) => { g.save(); g.globalCompositeOperation = 'lighter'; sparkP.forEach((e, i) => {
        const p = (e.ph + t * e.v) % 1, dim = 1 - 0.7 * smooth(0.45, 1, p); if (e.c < p * 0.8) return;
        const N = 6, len = (0.010 + e.v * 0.05) * e.l, Q = Array.from({ length: N + 1 }, (_, j) => spark(e, p - len * j / N)), L = [], R = [];
        for (let j = 0; j <= N; j++) { const a = Q[max(0, j - 1)], b = Q[min(N, j + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1, w = e.s * 0.8 * (1 - j / N) + 0.12, nx = -(b[1] - a[1]) / d * w, ny = (b[0] - a[0]) / d * w; L.push([Q[j][0] + nx, Q[j][1] + ny]); R.push([Q[j][0] - nx, Q[j][1] - ny]); }
        const gr = g.createLinearGradient(Q[0][0], Q[0][1], Q[N][0], Q[N][1]); gr.addColorStop(0, `rgba(255,236,176,${dim})`); gr.addColorStop(0.25, `rgba(255,164,60,${0.9 * dim})`); gr.addColorStop(1, 'rgba(190,40,16,0)'); g.fillStyle = gr; trace(g, [...L, ...R.reverse()]); g.fill(); g.beginPath(); g.ellipse(Q[0][0], Q[0][1], e.s * 0.95, e.s * 0.72, atan2(Q[0][1] - Q[1][1], Q[0][0] - Q[1][0]), 0, TAU); g.fill();
        if (e.s > 1.7) { const c = g.createRadialGradient(Q[0][0], Q[0][1], 0, Q[0][0], Q[0][1], e.s * 6); c.addColorStop(0, `rgba(255,110,30,${0.26 * dim})`); c.addColorStop(1, 'rgba(200,40,10,0)'); g.fillStyle = c; g.fillRect(Q[0][0] - 20, Q[0][1] - 20, 40, 40); }
    }); g.restore(); };
    // embers near the lens: out of focus and smeared by their own speed
    const nearP = mk('near-3', 12, (r, i) => ({ ph: (i + 0.6 * r()) / 12, y: 420 + 520 * r(), v: 0.24 + 0.2 * r(), R: 4.5 + 8 * r() * r(), len: 5 + 6 * r(), up: 60 + 260 * r(), a: 20 + 30 * r(), f: 1 + r() }));
    const nearSparks = (g, t) => { g.save(); for (const e of nearP) { const p = (e.ph + t * e.v) % 1, q = spark(e, p), fd = smooth(0.02, 0.08, p) * smooth(0.78, 0.55, p) * clear(q, [[470, 620, 120, 130], [1230, 330, 200, 160]]), o = spark(e, p - 0.012), an = atan2(q[1] - o[1], q[0] - o[0]); if (fd < 0.02) continue; g.save(); g.globalAlpha = fd; g.translate(q[0], q[1]); g.rotate(an); for (const [m, al] of [[1, 0.6], [0.45, 0.95]]) { g.save(); g.scale(e.len * (m < 1 ? 0.7 : 1), 1); const c = g.createRadialGradient(e.R * 0.28, 0, 0, 0, 0, e.R * m); c.addColorStop(0, `rgba(255,${m < 1 ? 220 : 140},${m < 1 ? 130 : 44},${al})`); c.addColorStop(0.5, `rgba(240,${m < 1 ? 150 : 92},${m < 1 ? 44 : 14},${al * 0.45})`); c.addColorStop(1, 'rgba(180,30,8,0)'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, e.R * m, 0, TAU); g.fill(); g.restore(); } g.restore(); } g.restore(); };

    // ---- 8 · the edge of the track, close to the lens -------------------------------------------------------
    const tuft = (g, x, y, n, h, seed, o = {}) => {
        const r = Motion.rng(seed), W = o.w ?? h * 0.9, C = o.cols ?? ['#160f20', '#221a30', '#2f2338', '#4a2c3a'], lit = o.lit ?? '#f08a38';
        if (!o.bare) { g.fillStyle = C[0]; g.beginPath(); g.ellipse(x - W * 0.04, y + 1, W * 0.5, max(1.6, h * 0.045), 0, 0, TAU); g.fill(); }
        for (let i = 0; i < n * 1.7; i++) { const u = r() * 2 - 1, by = (r() - 0.35) * h * 0.09 * (1 - abs(u)), bx = x + u * W * 0.5, hh = h * (0.45 + 0.65 * r()) * (1 - 0.35 * u * u), lean = (o.lean ?? 0.35) * hh + u * hh * 0.45 + (r() - 0.5) * hh * 0.5, w = (o.bw ?? 0.05) * h * (0.3 + 0.7 * r()), tx = bx + lean, ty = y - hh, cx = bx + lean * 0.15, cy = y - hh * 0.68; r();
            g.fillStyle = C[floor(r() * C.length)]; g.beginPath(); g.moveTo(bx - w * 0.3, y + 2 + by); g.quadraticCurveTo(cx - w * 0.5, cy, tx, ty); g.quadraticCurveTo(cx + w * 0.6, cy + hh * 0.05, bx + w * 0.3, y + 2 + by); g.fill();
            if (r() < (o.hot ?? 0.45)) { g.strokeStyle = lit; g.globalAlpha = 0.5 + 0.5 * r(); g.lineWidth = max(0.6, w * 0.24); g.beginPath(); const a = 0.35; g.moveTo(mix(bx, cx, a) - w * 0.3, mix(y, cy, a)); g.quadraticCurveTo(cx - w * 0.42, cy, tx, ty); g.stroke(); g.globalAlpha = 1; } }
    };
    const turf = kept('turf', { x: -60, y: 640, w: 1720, h: 300 }, () => plate({ x: -60, y: 640, w: 1720, h: 300 }, (g) => {
        const r = Motion.rng('turf'), cold = { lit: '#7fb4cc', cols: ['#121427', '#1a2038', '#232b46', '#2c3550'] };
        // clods and stones: lumps with height, lit from behind, each with its own shadow
        const lump = (x, y, w, sd) => { const h = w * (0.34 + 0.22 * noise(sd, 1)), n = 9, warm = smooth(1300, 700, x), C = x > 1330 ? ['#141528', '#2a3350', '#5f86a0'] : [css([26, 15, 34]), css([mix(58, 104, warm), mix(36, 52, warm), 62]), css([mix(120, 214, warm), mix(72, 112, warm), mix(84, 62, warm)])], P = (f, ox, oy) => Array.from({ length: n }, (_, j) => { const a = j / n * TAU, R = 1 + 0.36 * noise(sd + j * 2.3, 7), up = sin(a) < 0 ? 0.86 : 0.3; return [x + ox + cos(a) * w * 0.5 * R * f, y + oy + sin(a) * h * R * f * up]; }), sm = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, j) => { const m = p[(j + 1) % n], e = [(q[0] + m[0]) / 2, (q[1] + m[1]) / 2]; j ? g.quadraticCurveTo(q[0], q[1], e[0], e[1]) : g.moveTo((p[n - 1][0] + q[0]) / 2, (p[n - 1][1] + q[1]) / 2); if (!j) g.quadraticCurveTo(q[0], q[1], e[0], e[1]); }); g.closePath(); g.fill(); };
            g.fillStyle = 'rgba(14,8,24,.6)'; g.beginPath(); g.ellipse(x + w * 0.25, y + h * 0.3, w * 0.75, h * 0.32, 0, 0, TAU); g.fill(); g.save(); sm(P(1, 0, 0), C[0]); g.clip(); sm(P(0.92, -w * 0.08, -h * 0.22), C[1]); sm(P(0.96, -w * 0.12, -h * 0.98), C[2]); g.restore(); };
        const LU = Array.from({ length: 520 }, (_, i) => { const y = 662 + 262 * pow(r(), 1.5), z = (y - 640) / 160; return [-50 + 1700 * r(), y, (2.6 + 17 * pow(r(), 3.6)) * (0.35 + z), i * 3.7]; }).sort((a, b) => a[1] - b[1]);
        for (const [x, y, w, sd] of LU) if (y > 690 || w > 3) lump(x, y, w, sd);
        const rv = Motion.rng('tuft-shapes');
        for (let i = 0; i < 60; i++) { const x = -40 + 1680 * r(), z = pow(r(), 1.7), y = 672 + 110 * z, h = 9 + 34 * z; if (x > 330 && x < 520 && y > 700) continue; const v = rv(), m = rv(), e = h * (0.45 + 1.25 * v * v); tuft(g, x, y, 3 + floor((4 + 15 * m) * (0.6 + 0.6 * v)), e, 'tf' + i, { w: e * (0.45 + 1.3 * m), lean: -0.05 + 0.75 * rv(), bw: 0.09, ...(x > 1180 ? cold : {}), hot: 0.6 }); }
        for (const [x, y, n, h, w] of [[168, 806, 34, 62, 120], [640, 826, 40, 58, 150], [905, 850, 34, 66, 120], [1180, 806, 30, 46, 110], [1500, 850, 44, 84, 170], [1335, 884, 34, 70, 130]]) tuft(g, x, y, n, h, 'big' + x, { w, bw: 0.06, ...(x > 1280 ? cold : {}) });
    }));
    const litter = kept('litter', { x: -60, y: 640, w: 1720, h: 300 }, () => plate({ x: -60, y: 640, w: 1720, h: 300 }, (g) => {
        const r = Motion.rng('litter');
        for (let i = 0; i < 26; i++) { const x = 250 + 1330 * r(), y = 730 + 160 * r(), z = (y - 640) / 160, h = (26 + 40 * r()) * z, l = (0.2 + 0.5 * r()) * h, cold = x > 1250, tip = [x + l, y - h]; if (x < 560 && y > 780) continue; g.strokeStyle = cold ? '#54708e' : '#74403c'; g.lineWidth = 1.2 * z; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.1, y - h * 0.7, ...tip); g.stroke(); for (let j = 0; j < 7; j++) { const u = j / 7, px = mix(tip[0], x + l * 0.42, u * 0.5), py = mix(tip[1], y - h * 0.72, u * 0.5); g.fillStyle = j % 2 ? (cold ? '#8fc0d4' : '#f0944a') : (cold ? '#4a6685' : '#8e4a3a'); g.beginPath(); g.ellipse(px + (j % 2 ? 1.5 : -1.5) * z, py, 2.6 * z, 1.05 * z, -0.9 + (j % 2 ? 0.7 : -0.2), 0, TAU); g.fill(); } }
        for (let i = 0; i < 22; i++) { const x = 60 + 1500 * r(), y = 700 + 190 * r(), z = (y - 640) / 160, w = (7 + 9 * r()) * z, warm = smooth(1300, 500, x), a = (r() - 0.5) * 0.5, up = r() * 4 * z; if (x > 380 && x < 600 && y > 760) continue; const c = css([mix(120, 226, warm), mix(142, 160, warm), mix(180, 128, warm)]), d = css([mix(50, 96, warm), mix(54, 52, warm), mix(92, 88, warm)]); poly(g, [[x - w, y + a * w], [x - w * 0.1, y - w * 0.18], [x + w, y - a * w * 0.4], [x + w * 0.2, y + w * 0.22]], d); poly(g, [[x - w, y + a * w - up * 0.3], [x - w * 0.1, y - w * 0.18 - up], [x + w * 0.5, y - w * 0.1 - up], [x - w * 0.1, y + w * 0.08]], c); }
        // splinters of the white rail she went through
        for (let i = 0; i < 16; i++) { const x = 90 + 560 * r(), y = 740 + 150 * r(), z = (y - 640) / 160, l = (14 + 34 * r()) * z, a = (r() - 0.5) * 0.9, w = (2.4 + 3 * r()) * z, X = x + cos(a) * l, Y = y + sin(a) * l * 0.4; if (x > 360 && y > 790 && y < 850) continue; poly(g, [[x, y + w * 0.6], [X, Y + w * 0.2], [X + w, Y], [X - w, Y - w * 0.5], [x, y - w * 0.5]], '#6a5a8e'); poly(g, [[x, y - w * 0.5], [X - w, Y - w * 0.5], [X - w * 2, Y - w * 0.1], [x, y]], '#ffbf72'); }
    }));
    // the white rail she has broken through, too near to be sharp
    const nearRail = kept('nearRail', { x: -90, y: 480, w: 1780, h: 460 }, () => { const box = { x: -90, y: 480, w: 1780, h: 460 }, p = plate(box, (g) => {
        const wood = (P, c, l) => { poly(g, P, c); g.save(); g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); g.strokeStyle = 'rgba(60,40,84,.55)'; for (let i = 0; i < 9; i++) { g.lineWidth = 0.8 + (i % 3); g.beginPath(); const y = mix(P[0][1], P[P.length - 1][1], (i + 0.5) / 9), e = mix(P[1][1], P[P.length - 2][1], (i + 0.5) / 9); g.moveTo(P[0][0], y); g.quadraticCurveTo((P[0][0] + P[1][0]) / 2, (y + e) / 2 + 3 * sin(i * 7), P[1][0], e); g.stroke(); } g.restore(); g.strokeStyle = l; g.lineWidth = 4.5; g.beginPath(); g.moveTo(P[0][0], P[0][1] + 2); g.lineTo(P[1][0], P[1][1] + 2); g.stroke(); };
        // left: a post, and the board splintered where she went through
        wood([[-90, 700], [118, 742], [196, 752], [150, 764], [222, 779], [140, 783], [172, 800], [88, 794], [-90, 764]], '#5f5084', '#ffb050');
        poly(g, [[34, 648], [84, 652], [92, 940], [30, 940]], '#6b5b90'); poly(g, [[34, 648], [46, 649], [44, 940], [30, 940]], '#ffb050'); poly(g, [[66, 651], [84, 652], [92, 940], [70, 940]], '#43366a'); poly(g, [[34, 648], [84, 652], [76, 640], [42, 637]], '#d8a27c'); g.fillStyle = '#3a2a50'; for (const [x, y] of [[56, 726], [58, 770]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    }), c = cv(p.canvas.width, p.canvas.height), g = ctx(c); g.filter = `blur(${2.3 * k}px)`; g.drawImage(p.canvas, 0, 0); return { canvas: c, box }; });
    const nearGrass = kept('nearGrass', { x: -90, y: 700, w: 1780, h: 260 }, () => { const box = { x: -90, y: 700, w: 1780, h: 260 }, p = plate(box, (g) => { for (const [x, n, h, w, c] of [[-10, 40, 170, 230, 0], [250, 26, 96, 200, 0], [1610, 44, 190, 250, 1], [1380, 22, 90, 170, 1]]) tuft(g, x, 950, n, h, 'ng' + x, { w, bw: 0.05, bare: 1, hot: 0.55, ...(c ? { lit: '#8cc6dc', cols: ['#0c0f1e', '#141a30', '#1a2340'] } : { cols: ['#120a18', '#1c1024', '#2a162a'] }) }); }), c = cv(p.canvas.width, p.canvas.height), g = ctx(c); g.filter = `blur(${2.4 * k}px)`; g.drawImage(p.canvas, 0, 0); return { canvas: c, box }; });

    // betting slips on the wind, some of them alight
    const slips = mk('slips-5', 34, (r, i) => ({ ph: r(), x: r(), y: 130 + 640 * r(), up: 60 + 240 * r(), v: 0.05 + 0.10 * r(), z: i < 9 ? 12 + 7 * r() : 5 + 5 * r(), a: 14 + 40 * r(), f: 1 + 2 * r(), sp: 2 + 5 * r(), r0: r() * TAU, fire: r() < 0.3, c: r() }));
    // the air is kept clear round the heads and the lamps: things shrink and fade on the way in, nothing pops
    const clear = (q, zones) => zones.reduce((a, [x, y, rx, ry]) => a * smooth(0.85, 1.35, hypot((q[0] - x) / rx, (q[1] - y) / ry)), 1);
    const paper = (g, t, zones = [[1215, 390, 190, 210], [905, 170, 85, 80]]) => { for (const e of slips) { const p = (e.ph + t * e.v) % 1, q = spark(e, p), kp = clear(q, zones); if (kp < 0.05) continue; const tu = sin(e.r0 + t * e.sp), tw = cos(e.r0 * 1.7 + t * e.sp * 0.8), a = e.r0 + t * e.sp * 0.4, w = e.z * kp, h = w * 1.7, P = (u, v) => { const X = u * w * (0.25 + 0.75 * abs(tu)), Y = v * h * (0.35 + 0.65 * abs(tw)) + u * v * w * 0.25; return [q[0] + X * cos(a) - Y * sin(a), q[1] + X * sin(a) + Y * cos(a)]; }, warm = smooth(1300, 500, q[0]), lit = tu > 0;
        poly(g, [P(-0.5, -0.5), P(0.5, -0.5), P(0.5, 0.5), P(-0.5, 0.5)], lit ? css([mix(168, 255, warm), mix(192, 214, warm), mix(222, 150, warm)]) : css([mix(74, 128, warm), mix(80, 66, warm), mix(128, 72, warm)])); poly(g, [P(-0.5, 0.05), P(0.5, 0.0), P(0.5, 0.5), P(-0.5, 0.5)], lit ? css([mix(140, 238, warm), mix(160, 176, warm), mix(198, 116, warm)]) : css([mix(58, 100, warm), mix(62, 46, warm), mix(106, 62, warm)]));
        if (e.z > 9 && lit) { g.strokeStyle = 'rgba(110,60,70,.7)'; g.lineWidth = 0.9; for (let j = 0; j < 5; j++) { const A = P(-0.34, -0.36 + j * 0.15), B = P(j === 3 ? 0.05 : 0.32, -0.36 + j * 0.15); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); } }
        if (e.fire) { const m = P(0.5, 0.5), T = { x: m[0], y: m[1] + 2, h: h * 1.3, w: w * 0.8, lean: -0.5, curl: 0.7, ph: e.ph, rate: 1.4 }; poly(g, [P(0.5, 0.5), P(0.5, 0.0), P(0.1, 0.5)], '#2a1020'); g.fillStyle = '#e2521a'; trace(g, Cel.tongue(T, t)); g.fill(); g.fillStyle = '#ffd070'; trace(g, Cel.tongue(T, t, 0.6, 0.5)); g.fill(); } } };

    const sky = kept('sky', FULL, () => skyAll()), skyCold = kept('skyCold', { x: 420, y: -40, w: 740, h: 420 }, () => skyAll().cold);
    const ground = kept('ground', grBox, () => groundAll()), puddles = kept('puddles', grBox, () => ({ canvas: groundAll().puddles }));


    // ============ WHAT THE SHOTS SHARE ======================================================
    const wrap = (x, m) => ((x % m) + m) % m, seg = (t, a, b) => clamp((t - a) / (b - a)), on2 = (t) => floor(t * 12 + 1e-6) / 12;
    const shelf = new Map(), once2 = (name, f) => { if (!shelf.has(name)) shelf.set(name, f()); return shelf.get(name); };   // made once a page, the same every time
    const box2 = (g, x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const glow = (g, x, y, r, c, a = 1, op = 'screen', sy = 1) => { g.save(); g.globalCompositeOperation = op; g.globalAlpha *= a; g.translate(x, y); g.scale(1, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r), h = hex(c); q.addColorStop(0, css(h, 1)); q.addColorStop(0.35, css(h, 0.5)); q.addColorStop(0.7, css(h, 0.13)); q.addColorStop(1, css(h, 0)); g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    const wash = (g, op, x0, y0, x1, y1, stops, a = 1) => { g.save(); g.globalCompositeOperation = op; g.globalAlpha = a; const q = g.createLinearGradient(x0, y0, x1, y1); for (const [p, c, al = 1] of stops) q.addColorStop(p, css(hex(c), al)); g.fillStyle = q; g.fillRect(-200, -200, 2000, 1300); g.restore(); };
    const floorWash = (g, ...a) => { g.save(); g.beginPath(); g.rect(-60, 640.6, 1720, 400); g.clip(); wash(g, ...a); g.restore(); };
    // a plate of this section: box in units, painted once
    const sheetOf = (name, box, fn, q = k, extra = '') => once(() => ({ canvas: Store.get(`c1-${name}-${Store.hash(fn.toString() + JSON.stringify(box) + q + extra)}`, () => { const c = cv(box.w * q, box.h * q), g = ctx(c, true); g.setTransform(q, 0, 0, q, -box.x * q, -box.y * q); g.lineCap = 'round'; g.lineJoin = 'round'; return fn(g, q) ?? c; }), box, q }));
    const softened = (c, r) => { const o = cv(c.width, c.height), g = ctx(o); g.filter = `blur(${r * k}px)`; g.drawImage(c, 0, 0); return o; };
    const brushed = (c, o) => Cel.toCanvas(Cel.brushwork(Cel.fromCanvas(c, o.flow ?? (() => 0), true), { k, jitter: 7, ...o }));

    // ---- the ground that runs: rows of the floor, each at its own speed ----------------------
    const FP = 6, FW = 2400, FY = 641, FR = ceil((904 - FY) * k);
    const rowOf = Array.from({ length: FR }, (_, r) => { const y = FY + (r + 0.5) / k, q = cam.ground(801, y); return [y, q[0], q[1]]; });   // y, metres a pixel, depth
    const floorPics = once(() => {
        const p = Cel.picture(FW, FR), M = new Float32Array(FW * FR), out = [0, 0, 0], gr = ramp([[0, '#150f1f'], [0.18, '#271931'], [0.36, '#462541'], [0.52, '#783641'], [0.68, '#b65535'], [0.84, '#ea8a3a'], [1, '#ffd083']]);
        const H = (X, Z, l) => 0.62 * fbm(X * 2.2, Z * 2.6, 3) + 0.34 * abs(noise(X * 1.1 + 40, Z * 13)) * l + 0.42 * fbm(X * 9, Z * 15 + 9, 3) * l + 0.10 * noise(X * 30, Z * 60) * clamp(1.7 / Z);
        const pud = (X, Z) => 0.9 * fbm(X * 0.9 + 5, Z * 1.5 + 2, 3) - 0.16;
        const loop = (f, X) => { const b = smooth(FP - 1.2, FP, X); return b ? f(X) * (1 - b) + f(X - FP) * b : f(X); };
        for (let y = 0, i = 0; y < FR; y++) { const Z = rowOf[y][2], l = clamp(3.2 / Z), e = 0.012 * Z; for (let x = 0; x < FW; x++, i++) {
            const X = x / FW * FP, a = loop((u) => H(u, Z, l), X), b = loop((u) => H(u - 0.55 * e, Z + 0.83 * e, l), X), s = clamp((a - b) / e * 0.055, -1, 1), m = loop((u) => pud(u, Z), X);
            M[i] = smooth(0, 0.05, m); gr(0.43 + 0.52 * s - 0.10 * smooth(-0.3, 0, m) * (1 - M[i]) + 0.3 * smooth(-0.05, -0.01, m) * (1 - M[i]), out); p.R[i] = out[0]; p.G[i] = out[1]; p.B[i] = out[2]; } }
        const c = Cel.toCanvas(Cel.brushwork(p, { k, seed: 'floor', jitter: 9, wander: 0.12, sizes: [[90, 7, 2.4, 0], [44, 4, 3, 14], [20, 2.4, 4, 18]] }));
        const w = cv(FW, FR), g = ctx(w), im = g.createImageData(FW, FR); for (let i = 0; i < FW * FR; i++) im.data[i * 4 + 3] = 255 * M[i]; g.putImageData(im, 0, 0);
        return { c, w };
    });
    // the shutter: what goes by is smeared along its way
    const smear = (c, n) => { const o = cv(c.width, c.height), g = ctx(o); for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); const d = (i / (n - 1) - 0.5) * n * 3; for (const m of [-c.width, 0, c.width]) g.drawImage(c, d + m, 0); } g.globalAlpha = 0.45; g.drawImage(c, 0, 0); return o; };
    const mips = (name, f) => once(() => [1, 4, 12].map((d) => Store.get(`c1-${name}-${d}-${Store.hash(floorPics.src + env.k)}`, () => { const s = f(), o = cv(FW / d, FR), g = ctx(o); g.imageSmoothingQuality = 'high'; g.drawImage(s, 0, 0, o.width, FR); return o; })));
    floorPics.src = 'floor-3';
    const FLOOR = mips('floor', () => smear(floorPics().c, 12)), WATER = mips('water', () => smear(floorPics().w, 10)), FLOOR0 = mips('floor0', () => floorPics().c), WATER0 = mips('water0', () => floorPics().w);
    // dist: metres the camera has gone along the track
    const floorRun = (g, dist, maps) => {
        g.imageSmoothingEnabled = true;
        for (let r = 0; r < FR; r++) {
            const [y, mp] = rowOf[r], f = mp * FW / FP, lv = f < 3 ? 0 : f < 9 ? 1 : 2, m = maps[lv], W = m.width, s = mp * W / FP; let sx = wrap((dist - 800 * mp) / FP, 1) * W, x = 0;
            for (let n = 0; n < 40 && x < 1599.9; n++) { const sw = min(W - sx, (1600 - x) * s); if (W - sx < 0.02) { sx = 0; continue; } g.drawImage(m, sx, r, sw, 1, x, y - 0.5 / k, sw / s, 1 / k + 0.35); x += sw / s; sx = 0; }
        }
    };
    // the same night upside down in what is wet: call it with the ground already painted; `extra` draws flipped things
    const wet = (g, src, dist, t, o = {}) => {
        const m = Motion.layer(env, 'c1-mirror', (q) => {
            floorRun(q, dist, o.still ? WATER0() : WATER()); if (o.sheet) { q.globalAlpha = o.sheet; q.fillRect(0, FY, 1600, 300); q.globalAlpha = 1; } q.globalCompositeOperation = 'source-in';
            const f = Motion.layer(env, 'c1-flip', (z) => { z.setTransform(1, 0, 0, 1, 0, 0); const H = src.height, hy = round(640 * k); for (let y = hy; y < H; y += 5) { const d = (y - hy) / (H - hy), w = (0.4 + 9 * d) * k * noise(y * 0.05 / k, 3 + t * 5); const sy = 2 * hy - y - 5; if (sy < 0) break; z.setTransform(1, 0, 0, -1, w, 2 * hy); z.drawImage(src, 0, sy, src.width, 5, 0, sy, src.width, 5); } z.setTransform(k, 0, 0, k, 0, 0); if (o.extra) o.extra(z); });
            q.setTransform(1, 0, 0, 1, 0, 0); q.filter = `blur(${1.2 * k}px)`; q.drawImage(f, 0, 0); q.filter = 'none'; q.setTransform(k, 0, 0, k, 0, 0); q.globalCompositeOperation = 'source-atop'; q.globalAlpha = 0.35; q.fillStyle = o.tone ?? '#3a1d42'; q.fillRect(0, FY, 1600, 300);
        });
        g.save(); g.globalAlpha = o.a ?? 0.9; Motion.drawLayer(g, env, m); g.restore();
    };
    // the size of a dog whose feet are on line y (the approved frame's camera)
    const kAt = (y) => 2.8 * (y - 640) / 160;
    const pose = (t, lag = 0, carry = 0) => (carry ? 'carry_' : '') + Cast.gallop(Song.C0 + t, lag);   // t: seconds since the cut (every cut of C is on a beat)
    const runner = (g, t, o) => {
        const K1 = o.k ?? kAt(o.y), s = Cast.dog('cel', o.pose ?? pose(t, o.lag, o.carry), { k: o.big ?? (K1 > 2 ? 3 : 1.7), ...(o.coat ? { coat: o.coat } : {}), ...(o.number ? { number: o.number } : {}), ...o.opt });
        if (o.shade !== 0) Cast.shadow(g, s, o.x, o.y, K1, { lean: 0.55, lay: 0.2, color: '#170d28', alpha: o.shade ?? 0.62, blur: 1.2, ...o.cast });
        Cast.put(g, s, o.x, o.y, K1, { ...(o.rot ? { rot: o.rot } : {}), ...(o.mul ? { mul: o.mul } : {}), ...(o.tint ? { tint: o.tint } : {}), ...(o.flip ? { flip: 1 } : {}) }); return s;
    };
    // tufts and stones that go by, in metres
    const TUFTS = Array.from({ length: 7 }, (_, i) => sheetOf('tuft' + i, { x: -90, y: -110, w: 180, h: 130 }, (g) => tuft(g, 0, 0, 10 + 5 * i, 52 + 7 * i, 'rt' + i, { w: 60 + 12 * i, lean: -0.1 + 0.16 * i, bw: 0.075, hot: 0.6, ...(i > 4 ? { lit: '#7fb4cc', cols: ['#121427', '#1a2038', '#232b46', '#2c3550'] } : {}) }), k, 'v1'));
    const verdure = Array.from({ length: 64 }, (_, i) => { const r = Motion.rng('verd' + i); return { X: r() * 16, Z: 0.86 + 7 * pow(r(), 1.8), s: 0.4 + 0.8 * r(), n: floor(r() * 5), f: r() < 0.5 ? -1 : 1 }; }).sort((a, b) => b.Z - a.Z);
    const grassRun = (g, dist, z0, z1, cold = 0) => { for (const v of verdure) { if (v.Z < z0 || v.Z >= z1) continue; const X = wrap(v.X - dist, 16) - 8, p = cam.at(X, 0, v.Z); if (p[0] < -160 || p[0] > 1760) continue; const z = p[2] / 900 * v.s, s = TUFTS[cold ? 5 + (v.n % 2) : v.n](); g.save(); g.translate(p[0], p[1]); g.scale(z * v.f * 1.25, z); if (v.Z < 1.15) g.globalAlpha = 0.8; put(g, s); g.restore(); } };

    // ---- burning things: F(x, y) is the second at which a point goes ----------------------------
    // seeds: [x, y, start, speed]; box in units; q: px per unit
    const burnField = (box, q, seeds, seed, amp = 0.16, fr = 0.011) => { const w = ceil(box.w * q), h = ceil(box.h * q), F = new Float32Array(w * h), sd = Motion.hashStr(seed) % 400; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = box.x + x / q, Y = box.y + y / q, n = amp * (fbm(X * fr + sd, Y * fr, 3) + 0.5 * fbm(X * fr * 6, Y * fr * 6 + sd, 3)); let m = 1e9; for (const [sx, sy, s0, v] of seeds) m = min(m, s0 + hypot(X - sx, Y - sy) / v); F[i] = m + n; } return { F, w, h, box, q, at: (X, Y) => { const x = clamp(round((X - box.x) * q), 0, w - 1), y = clamp(round((Y - box.y) * q), 0, h - 1); return F[y * w + x]; } }; };
    // cuts the hole in what g holds and paints its lip: tan, brown, char, a thread of fire
    const burnThrough = (g, B, T, o = {}) => {
        const { F, w, h, box } = B, m = cv(w, h), mg = ctx(m), im = mg.createImageData(w, h), D = im.data, e = cv(w, h), eg = ctx(e), ie = eg.createImageData(w, h), E = ie.data, z = o.z ?? 1, s1 = 0.012 * z, s2 = 0.030 * z, s3 = 0.075 * z, s4 = 0.24 * z;
        for (let i = 0; i < w * h; i++) {
            const u = F[i] - T, j = i * 4; D[j + 3] = 255 * clamp(u / (0.006 * z) + 0.5); if (u > s4 || u < -0.01 * z) continue; let c, a = 1;
            if (u < s1) c = [255, 226, 140]; else if (u < s2) c = [255, 138, 40]; else if (u < s3) { const v = (u - s2) / (s3 - s2); c = [mix(30, 74, v), mix(10, 32, v), mix(16, 24, v)]; } else { const v = (u - s3) / (s4 - s3); c = [mix(92, 170, v), mix(44, 92, v), mix(26, 40, v)]; a = 0.85 * pow(1 - v, 1.5); }
            const lip = i > w && i % w > 0 ? (F[i] - F[i - 1] + F[i] - F[i - w]) * 9 / z : 0; if (u >= s2 && lip > 0.05) for (let q = 0; q < 3; q++) c[q] = min(255, c[q] + [120, 74, 34][q] * min(1, lip) * (u < s3 ? 1 : 0.4));
            E[j] = c[0]; E[j + 1] = c[1]; E[j + 2] = c[2]; E[j + 3] = 255 * a;
        }
        mg.putImageData(im, 0, 0); eg.putImageData(ie, 0, 0); g.save(); g.imageSmoothingQuality = 'high'; g.globalCompositeOperation = o.over ? 'source-atop' : 'source-atop'; g.drawImage(e, box.x, box.y, box.w, box.h); g.globalCompositeOperation = 'destination-in'; g.drawImage(m, box.x, box.y, box.w, box.h); g.restore();
    };
    // the flames that stand on the lip: every point flares as the front goes over it
    const burnFlames = (B, n, seed, o = {}) => { const r = Motion.rng(seed), { box } = B, P = Array.from({ length: n }, () => { const x = box.x + r() * box.w, y = box.y + r() * box.h; return { x, y, F: B.at(x, y), h: (o.h ?? 90) * (0.5 + r()), w: (o.w ?? 26) * (0.6 + 0.8 * r()), lean: 0.1 + 0.5 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 1 + 0.7 * r() }; }); return (T) => P.map((p) => { const u = (T - p.F + 0.03) / (o.life ?? 0.4); if (u <= 0 || u >= 1) return null; const z = sin(PI * pow(u, 0.55)); return { ...p, h: p.h * z, w: p.w * (0.4 + 0.6 * z), lv: 2 }; }).filter(Boolean); };
    const flames = (g, name, t, box, tongues, o = {}) => { const v = cel2(name, { box, q: o.q ?? 0.6 * k, k: o.k ?? k, soft: o.soft ?? 1.1, deep: o.deep ?? 7, tongues, licks: o.licks, holes: o.holes, masses: o.masses, pal: o.pal }, t); if (o.halo !== 0) Cel.halation(g, v.canvas, v.box, o.r ?? 22, o.halo ?? 0.5); put(g, v, o.dx ?? 0, o.dy ?? 0); return v; };

    // ---- the hare, large: the ornament of the race, charred, one ear and its nose bent -------------
    const HARE = (hot) => {
        const bend = (p, a, x0, y0, r) => { const u = clamp((p[0] - x0) / r), A = a * u, c = cos(A), s = sin(A), x = p[0] - x0, y = p[1] - y0; return [x0 + x * c - y * s, y0 + x * s + y * c, ...p.slice(2)]; };
        const drop = (q, n) => { const a = (n === 'fore' ? [1.18, 2.05] : [0.86, 1.70])[hot === 2 ? 1 : 0], X = q[0] - 163, Y = q[1] - 57, w = a * clamp((q[0] - 156) / 26); return [163 + X * cos(w) - Y * sin(w), 57 + X * sin(w) + Y * cos(w), ...q.slice(2)]; };
        const fix = (n) => (p) => { let q = p; if (/^ear$/.test(n)) { const u = clamp((150 - p[0]) / 60); q = [p[0] + 12 * u, p[1] - 26 * u * u]; } return /^fore/.test(n) ? drop(q, n) : bend(q, 0.13, 130, 46, 60); };
        const parts = Deco.HARE.parts.map((p) => ({ ...p, p: p.p.map(fix(p.n)), ...(p.soft ? { soft: p.soft.map((q) => [...(/^fore/.test(p.n) ? drop(q, p.n).slice(0, 2) : bend([q[0], q[1]], 0.13, 130, 46, 60)), q[2]]) } : {}), ...(p.bumps ? { bumps: p.bumps.map((q) => [...(/^fore/.test(p.n) ? drop(q, p.n).slice(0, 2) : bend([q[0], q[1]], 0.13, 130, 46, 60)), ...q.slice(2)]) } : {}), mat: p.far ? 'inner' : 'tin' })), B = (x, y) => bend([x, y], 0.13, 130, 46, 60);
        const seam = (P, w = 1.5, c = 'hot') => ({ line: P.map((p) => B(...p)), w, c, belly: 0.5 });
        return { name: 'c1hare' + hot, box: [-14, -30, 290, 176], at: [122, 74], parts, lw: 1.15, mats: hot === 2 ? { tin: '#fff0c0', inner: '#ffc862', hot: '#ffffff', eye: '#ffffff', ash: '#ffdf8a' } : { tin: '#7d5262', inner: '#3a2036', hot: '#ffc458', eye: '#fff4c4', ash: '#2a1328' },
            marks: [{ fill: [[60, 34], [78, 25], [98, 24], [104, 40], [92, 52], [72, 50]].map((p) => B(...p)), c: 'ash', a: 0.55 }, { fill: [[128, 32], [150, 34], [158, 48], [146, 60], [130, 56]].map((p) => B(...p)), c: 'ash', a: 0.5 },
                seam([[104, 24], [101, 36], [106, 50], [110, 64]], 2.4), seam([[50, 58], [64, 50], [82, 54], [96, 62]], 2), seam([[150, 34], [156, 46], [154, 60], [160, 72]], 2.4), seam([[186, 24], [182, 36], [188, 50]], 2), { line: [[60, 80], [44, 86], [28, 91]], w: 1.3, c: 'hot' }, { line: [[196, 78], [212, 84], [230, 89]].map((p) => drop(p, 'fore')), w: 1.3, c: 'hot' },
                ...[[70, 40], [84, 34], [92, 46], [120, 36], [136, 42], [168, 40], [174, 56], [120, 58]].map(([x, y]) => ({ dot: [...B(x, y), 1.5], c: 'hot' })), { dot: [...B(203, 35), 5.2], c: 'ash' }, { dot: [...B(203.6, 35), 3.8], c: 'eye' }] };
    };
    const hareDrawing = (hot = 1) => Cast.dog('cel', HARE(hot), { k: 2.8 });
    // its fire: all behind it, long and flat. The sheet stands upright and is laid on its side.
    const mane = (len, wide, n, seed) => ({ box: { x: -wide * 1.5, y: -len * 1.12, w: wide * 3, h: len * 1.12 + wide * 1.1 }, q: 0.6 * k, k, soft: 1.8, deep: 11, masses: [[(i) => { const R = [1, 0.72, 0.44][i]; return Array.from({ length: 22 }, (_, j) => [cos(j / 22 * TAU) * wide * 0.62 * R, sin(j / 22 * TAU) * wide * 1.35 * R - wide * 0.5]); }, 2]],
        tongues: mk(seed, n, (r, i) => { const u = i / n; return { x: (r() - 0.5) * wide * (0.5 + 0.8 * u), y: 20 - 70 * r(), h: len * (u < 0.3 ? 0.75 + 0.25 * r() : 0.2 + 0.5 * r()), w: wide * (u < 0.3 ? 0.55 : 0.32) * (0.7 + 0.6 * r()), lean: 0.05 * (r() - 0.5), curl: r() < 0.5 ? 0.45 : -0.45, ph: r(), rate: 1.4 + 0.8 * r(), lv: 2 }; }),
        licks: mk(seed + 'l', 14, (r) => ({ x: (r() - 0.5) * wide * 0.8, y: -len * (0.35 + 0.4 * r()), h: len * (0.08 + 0.1 * r()), w: wide * (0.1 + 0.1 * r()), lean: 0, curl: r() < 0.5 ? 0.6 : -0.6, ph: r(), rate: 1.6 + r(), rise: len * 0.3 })) });
    const MANE = mane(760, 150, 26, 'mane'), MANEW = { ...mane(1100, 170, 30, 'manew'), pal: { outer: [[0, '#c2310f'], [0.4, '#ee6a18'], [1, '#ff9a2c']], mid: [[0, '#ff9e2a'], [0.5, '#ffc648'], [1, '#ffe07c']], inner: [[0, '#ffe48c'], [0.5, '#fff3c4'], [1, '#fffbe8']], core: '#ffffff' } };
    // (x, y): the middle of its back; z: units of the ornament (262 long); arm: how far below the rail runs
    const hareBig = (g, x, y, z, t, o = {}) => {
        const M = o.hot === 2 ? MANEW : MANE, f = cel2(o.name ?? 'mane', M, t), s = hareDrawing(o.hot ?? 1), rot = (o.rot ?? 0) + 0.02 * sin(t * 31), jy = o.still ? 0 : 1.6 * z * noise(floor(t * 12) * 0.7, 4);
        const fire = (a, sc, dx) => { g.save(); g.globalAlpha *= a; g.translate(x + dx, y + jy); g.rotate(rot - PI / 2 + (o.trail ?? 0)); g.scale(z / 2.4 * sc, z / 2.4 * (o.stretch ?? 1)); Cel.halation(g, f.canvas, f.box, 30, 0.9); put(g, f); g.restore(); };
        fire(1, 1, 2 * z);
        if (o.arm) {   // the chrome arm, bent, down to its trolley
            const a = o.arm, ax = x - 4 * z, ay = y + 14 * z + jy, A = [[ax, ay], [ax + 10 * z, ay + a * 0.3], [ax - 14 * z, ay + a * 0.6], [ax - 6 * z, ay + a]];
            for (const [w, c, d] of [[17, '#2a1328', 0], [12, '#6d3c4c', -0.6], [4.5, '#ffb552', -3]]) { g.strokeStyle = c; g.lineWidth = w * z / 1.6; g.lineJoin = 'round'; g.beginPath(); Galga.open(A, 6).forEach((p, i) => (i ? g.lineTo(p[0] + d * z, p[1]) : g.moveTo(p[0] + d * z, p[1]))); g.stroke(); }
            const T = (P, c) => poly(g, P.map(([u, v]) => [ax - 6 * z + u * z, ay + a + v * z]), c); T([[-52, -6], [40, -6], [54, 6], [50, 20], [-50, 20], [-60, 8]], '#24102a'); T([[-52, -6], [40, -6], [44, -2], [-54, -2]], '#ffb552'); T([[-44, 4], [34, 4], [34, 8], [-44, 8]], '#8a3a2a');
        }
        Cast.put(g, s, x, y + jy, z, { rot }); fire(0.62, 0.55, -50 * z);
    };

    // ============ THE STAND, SEEN FLAT ON: a frieze of four bays that repeats ===================
    // It stands on y = 640. lit 1: gutted, the furnace behind it · lit 0: a cold evening of races.
    const FRB = 265, FRW = FRB * 4, frBox = { x: 0, y: 70, w: FRW, h: 580 };
    const nightR = ramp([[0, '#0b0e22'], [0.3, '#151a38'], [0.55, '#232a50'], [0.8, '#3c4672'], [1, '#6a7299']]);
    const tierY = (i) => 556 - i * 23;
    const friezeBack = [0, 1].map((lit) => once(() => ({ box: frBox, q: k, canvas: Store.get(`c1-friezeBack${lit}-${Store.hash('5' + env.k)}`, () => {
        const c = cv(FRW * k, frBox.h * k), g = ctx(c, true); g.setTransform(k, 0, 0, k, 0, -frBox.y * k); const R = lit ? fireR : nightR;
        const hh = (x, i) => { const u = x / FRW * TAU; return clamp(0.62 + 0.42 * noise(3 + 2.2 * cos(u) + i * 0.7, 9 + 2.2 * sin(u)) + 0.2 * noise(5 * cos(u) + i, 5 * sin(u))); };
        for (let x = 0; x < FRW; x += 6) for (let j = 0; j < 9; j++) box2(g, x, 176 + j * 22, 6.6, 22.6, R.css(lit ? clamp((0.30 + 0.08 * j) * (0.7 + 0.45 * hh(x, 12))) : 0.10 + 0.02 * j + 0.05 * hh(x, 3)));
        // openings of the back wall: long panes between its posts
        for (let b = 0; b < 12; b++) { const x = b * FRW / 12 + 12, w = FRW / 12 - 24; for (let j = 0; j < 3; j++) box2(g, x, 206 + j * 42, w, 36, lit ? R.css(0.66 + 0.10 * j + 0.1 * noise(b * 3, j)) : R.css(0.34 + 0.08 * j + 0.08 * noise(b * 3, j))); }
        for (let i = 7; i >= 0; i--) for (let x = 0; x < FRW; x += 6) { const y = tierY(i), v = 0.35 + 0.65 * hh(x, i); for (let j = 0; j < 4; j++) box2(g, x, y - 23 + j * 6, 6.6, 6.6, R.css(lit ? [0.92, 0.66, 0.44, 0.26][j] * pow(v, 1.2) : [0.62, 0.36, 0.26, 0.18][j] * (0.75 + 0.3 * v))); }
        for (let b = 0; b < 4; b++) for (let i = 0; i < 8; i++) { const y = tierY(i), x = b * FRB + 118; box2(g, x, y - 23, 34, 12, R.css(lit ? 0.16 : 0.12)); box2(g, x, y - 11, 34, 11, R.css(lit ? 0.42 : 0.30)); }
        return brushed(c, { seed: 'frieze' + lit, sizes: [[30, 7, 3, 0], [15, 3.6, 3, 14], [8, 2.2, 4, 20]] }); }) })));
    const friezeFront = [0, 1].map((lit) => once(() => ({ box: frBox, q: k, canvas: Store.get(`c1-friezeFront${lit}-${Store.hash('7' + env.k)}`, () => {
        const c = cv(FRW * k, frBox.h * k), g = ctx(c, true); g.setTransform(k, 0, 0, k, 0, -frBox.y * k); g.lineCap = 'round';
        const r = Motion.rng('frieze-front'), dk = lit ? '#190d1c' : '#151a36', mid = lit ? '#2e1424' : '#232a4c', edge = lit ? '#ff9d38' : '#8a8fb4', edge2 = lit ? '#c4481f' : '#4c5480';
        const bar = (x0, y0, x1, y1, w, h = 0) => { g.strokeStyle = dk; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); if (h) { g.strokeStyle = h > 1 ? edge : edge2; g.lineWidth = max(1, w * 0.24); const d = hypot(x1 - x0, y1 - y0) || 1, nx = (y1 - y0) / d * w * 0.36, ny = -(x1 - x0) / d * w * 0.36, s = lit ? 1 : -1; g.beginPath(); g.moveTo(x0 - nx * s, y0 - ny * s); g.lineTo(x1 - nx * s, y1 - ny * s); g.stroke(); } };
        for (const m of [-FRW, 0, FRW]) { g.save(); g.translate(m, 0);
            for (let b = 0; b < 4; b++) {
                const x = b * FRB + 6, sag = lit && b === 2 ? 26 : 0;
                // roof: a deep fascia with stepped ends, a truss hung under it
                if (lit) { for (let s = 0; s < 9; s++) { const u = r(), x0 = x + s * FRB / 9; if (u < 0.34) continue; const d = u > 0.8 ? 14 * r() : 0; poly(g, [[x0, 126 + sag * s / 9 + d], [x0 + FRB / 9 + 1, 126 + sag * s / 9 + d * 0.3], [x0 + FRB / 9 - 6 * r(), 160 + sag * s / 9 - 10 * r()], [x0 + 5 * r(), 160 + sag * s / 9]], u > 0.6 ? mid : dk); g.strokeStyle = '#7a2a22'; g.lineWidth = 1; for (let q = 0; q < 4; q++) { g.beginPath(); g.moveTo(x0 + q * 7 + 3, 129 + d); g.lineTo(x0 + q * 7 + 3, 156); g.stroke(); } } }
                else { box2(g, x - 6, 120, FRB + 1, 42, '#2a3158'); box2(g, x - 6, 120, FRB + 1, 5, '#7d84ac'); box2(g, x - 6, 150, FRB + 1, 3, '#b9925a'); box2(g, x - 6, 157, FRB + 1, 5, dk); for (let q = 0; q < 11; q++) { box2(g, x + 6 + q * 24, 128, 12, 18, '#1b2146'); } }
                bar(x, 166 + sag * 0.2, x + FRB, 166 + sag, 7, 1); bar(x, 206, x + FRB * 0.5, 212 + sag, 5, lit ? 2 : 1); if (!(lit && b === 2)) bar(x + FRB * 0.5, 212 + sag, x + FRB, 206, 5, lit ? 2 : 1);
                for (let q = 0; q < 6; q++) { const a = x + q * FRB / 6, e = x + (q + 1) * FRB / 6; bar(a, q % 2 ? 208 : 168, e, q % 2 ? 168 : 208, 3.2, lit ? 1 : 0); }
                // the post, with its two braces
                bar(x, 160, x, 570, 13, 2); bar(x, 250, x + 40, 210, 6, 1); bar(x, 250, x - 40, 210, 6, 1); box2(g, x - 11, 548, 22, 14, mid);
            }
            // the parapet: panels with a half sun on each (it was navy and gold in the race)
            box2(g, 0, 562, FRW + 1, 84, lit ? '#221020' : '#1a2146'); box2(g, 0, 560, FRW + 1, 7, lit ? '#6a2a24' : '#8d8fb0'); box2(g, 0, 560, FRW + 1, 2.4, edge); box2(g, 0, 638, FRW + 1, 8, dk);
            for (let b = 0; b < 8; b++) { const x = b * FRB / 2 + FRB / 4 + 6, col = lit ? '#8c3a24' : '#b08a4e'; if (lit && (b === 2 || b === 5)) { const hole = (f, c) => poly(g, Array.from({ length: 15 }, (_, i) => { const a = i / 15 * TAU, q = f * (0.72 + 0.5 * abs(noise(i * 1.7 + b, 4))); return [x + cos(a) * 58 * q, 604 + sin(a) * 34 * q]; }), c); hole(1.08, '#8c2a1c'); hole(0.92, '#d9541c'); hole(0.7, '#ffb040'); continue; } g.strokeStyle = col; g.lineWidth = 1.6; g.strokeRect(x - 58, 573, 116, 60); g.fillStyle = col; g.beginPath(); g.arc(x, 632, 13, PI, 0); g.fill(); for (let q = 0; q < 9; q++) { const a = PI + (q + 0.5) / 9 * PI, a0 = a - 0.07, a1 = a + 0.07; poly(g, [[x + cos(a0) * 19, 632 + sin(a0) * 19], [x + cos(a1) * 19, 632 + sin(a1) * 19], [x + cos(a1) * (q % 2 ? 40 : 52), 632 + sin(a1) * (q % 2 ? 40 : 52)], [x + cos(a0) * (q % 2 ? 40 : 52), 632 + sin(a0) * (q % 2 ? 40 : 52)]], col); } }
            g.restore(); }
        return c; }) })));
    // draws the frieze with its left edge at x0 (any value: it repeats), from xa to xb of the stage
    // cut: 'l' or 'r', the side that ends in burnt wood rather than on a line
    const burntEdge = (x, x0) => Array.from({ length: 31 }, (_, i) => { const y = 40 + i * 21; return [x + 34 * noise(y * 0.022, x0 * 0.004) + 15 * noise(y * 0.09, x0 * 0.013), y]; });
    const frieze = (g, parts, x0, xa = 0, xb = 1600, cut = '') => { g.save(); g.beginPath(); if (cut) { const e = burntEdge(cut === 'l' ? xa : xb, x0), far = cut === 'l' ? xb : xa; e.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.lineTo(far, 700); g.lineTo(far, 0); g.closePath(); xa -= 60; xb += 60; } else g.rect(xa, 0, xb - xa, 900); g.clip(); for (let x = x0 + floor((xa - x0) / FRW) * FRW; x < xb; x += FRW) for (const p of parts) put(g, p, x - 0.2, 0); g.restore(); };
    // the stand's own fires, in its coordinates: along the top of the wall, on the tiers, over the roof
    const friezeT = { roof: mk('fr-roof', 26, (r, i, n) => ({ x: (i + r()) / n * FRW, y: 172 + 20 * r(), h: 120 + 210 * r() * r(), w: 44 + 60 * r(), lean: -0.25 - 0.3 * r(), curl: r() < 0.7 ? -0.8 : 0.7, ph: r(), rate: 0.6 + 0.5 * r(), lv: 2, on: r() })),
        in: mk('fr-in', 60, (r, i, n) => { const f = floor(r() * 9); return { x: (i + r()) / n * FRW, y: f > 6 ? 400 : tierY(f), h: 40 + 90 * r() * r() + (f > 6 ? 50 : 0), w: 16 + 26 * r(), lean: -0.2 - 0.3 * r(), curl: r() < 0.6 ? -0.8 : 0.8, ph: r(), rate: 0.7 + 0.6 * r(), lv: 2, on: r() }; }),
        foot: mk('fr-foot', 22, (r, i, n) => ({ x: (i + r()) / n * FRW, y: 646, h: 24 + 70 * r() * r(), w: 12 + 20 * r(), lean: -0.3 - 0.3 * r(), curl: r() < 0.6 ? -0.8 : 0.8, ph: r(), rate: 0.9 + 0.6 * r(), lv: 2, on: r() })) };
    // age(x): how long (0..1) the stand has burnt at stage x. Fires are drawn on twos where the world is then and ride along with it in between
    const friezeFire = (g, name, key, t, X, age, o = {}) => {
        const d = on2(t), x0 = X(d), L = []; for (const T of friezeT[key]) for (let m = floor((-200 - x0) / FRW); x0 + m * FRW < 1800; m++) { const x = x0 + m * FRW + T.x; if (x < -160 || x > 1760) continue; const a = clamp(age(x) * 1.3 - 0.3 * T.on); if (a <= 0.02) continue; L.push({ ...T, ph: T.ph + 0.37 * wrap(m, 3), x, h: T.h * a * (o.up ?? 1), w: T.w * (0.4 + 0.6 * a) }); }
        return flames(g, name, t, o.box ?? { x: -60, y: key === 'roof' ? -60 : 180, w: 1720, h: key === 'roof' ? 300 : 480 }, L, { soft: 1.1, deep: 8, halo: 0.45, r: 24, dx: X(t) - x0, ...o });
    };
    // a pennant on the roof: a pole and a long swallow-tail that a wind from the left holds out
    const pennant = (g, x, y, h, t, col, a) => {   // a: 0 whole … 1 gone
        g.strokeStyle = a > 0 ? '#1d0e1e' : '#59608a'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - h); g.stroke(); g.fillStyle = a > 0 ? '#ffb552' : '#c49a5c'; g.beginPath(); g.arc(x, y - h - 4, 5, 0, TAU); g.fill(); if (a >= 1) return;
        const L = 118 * (1 - a), P = [], Q = [], w = (u) => 9 * sin(u * 7 - t * 15) * u; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([x + L * u, y - h + 4 + w(u) + 4 * u]); Q.push([x + L * u * (u > 0.99 ? 1 : 1), y - h + 40 - 8 * u + w(u)]); }
        const tail = [x + L * 0.80, y - h + 22 + w(0.8)]; poly(g, [...P, tail, ...Q.reverse()], col[0]); poly(g, [...P.map(([a, b], i) => [a, mix(b, P[i][1] + 32, 0.5)]), tail, ...Q], col[1]);
        if (a > 0) { const e = [x + L, y - h + 20 + w(1)]; for (const [f, c] of [[1, '#d94114'], [0.72, '#fb8f22'], [0.42, '#ffd963']]) { g.fillStyle = c; trace(g, Cel.tongue({ x: e[0] - 14, y: e[1] + 24, h: 130 * sin(PI * pow(a, 0.6)), w: 74, lean: -0.5, curl: -0.8, ph: x * 0.01, rate: 1.5 }, on2(t), f, f)); g.fill(); } }
    };
    // mud off her feet: thrown back while a foot drives. It leaves the ground at the line and falls behind.
    const KICK = mk('kick', 90, (r) => ({ ph: r(), a: PI + 0.12 + 0.9 * r() * r(), v: 380 + 620 * r(), s: 1.4 + 6 * pow(r(), 4), at: r() < 0.55 ? 0.62 : 0.05, sp: (r() - 0.5) * 16, rt: r() * TAU, n: 5 + floor(3 * r()), sd: r() * 99, hot: r(), dx: (r() - 0.5) * 30 }));
    const kick = (g, t, x, y, K1, tone = 0) => {
        const tt = on2(t);
        for (const e of KICK) for (const back of [0, 1]) {
            const beat0 = floor(Song.beats(Song.C0 + t));
            const T = (Song.beats(Song.C0 + tt) - (beat0 - back) - e.at - 0.12 * e.ph) * 0.5023; if (T < 0 || T > 0.55) continue; const m = K1 / 2.8, fx = x + (e.at > 0.3 ? -40 : 90) * m + e.dx * m, p = [fx + cos(e.a) * e.v * m * T - 260 * m * T, y + (sin(e.a) * e.v * T + 0.5 * 1500 * T * T) * m]; if (p[1] > y + 14 * m) continue;
            const z = e.s * m * smooth(0, 0.06, T), an = e.rt + e.sp * T, R = (f, ox = 0, oy = 0) => Array.from({ length: e.n }, (_, j) => { const a = an + j / e.n * TAU, q = z * (0.65 + 0.7 * abs(noise(j * 1.7, e.sd))) * f; return [p[0] + ox + cos(a) * q * 1.3, p[1] + oy + sin(a) * q * 0.8]; });
            poly(g, R(1), '#331a30'); if (z > 1.6) { poly(g, R(0.7, -z * 0.2, -z * 0.25), tone ? '#4c5c86' : '#874539'); if (e.hot > 0.4) poly(g, R(0.32, -z * 0.42, -z * 0.45), tone ? '#a8c8e4' : '#ffb55c'); }
        }
    };

    // ============ THINGS OF THESE SHOTS ======================================================
    // the red jacket off anybody's back: cloth that flies. (0, 0) its middle, 100 units half its height; t moves the folds
    const jacket = (g, t, o = {}) => {
        const w = (x, y) => [x + 9 * sin(y * 0.045 + t * 9) + 5 * sin(x * 0.05 + t * 7), y + 8 * sin(x * 0.05 - t * 8)], M = (P) => P.map(([x, y, c]) => (c ? [...w(x, y), c] : w(x, y))), sh = (P, c) => { g.fillStyle = c; g.beginPath(); Galga.closed(g, M(P)); g.fill(); };
        const C = [[-70, -84], [-34, -92], [-12, -78], [14, -78], [36, -92], [72, -82], [92, -40], [84, 0], [94, 44], [78, 90], [40, 82], [4, 94], [-36, 84], [-78, 92], [-94, 46], [-84, 2], [-92, -42]];
        g.strokeStyle = '#a8968c'; g.lineWidth = 5; g.lineCap = 'round'; for (const [a, b, c] of [[[-84, 60], [-120, 84], [-128, 130]], [[84, 60], [118, 90], [112, 138]]]) { const p = [w(...a), w(...b), w(...c)]; g.beginPath(); g.moveTo(...p[0]); g.quadraticCurveTo(...p[1], p[2][0] + 16 * sin(t * 13), p[2][1]); g.stroke(); }
        sh(C, '#d62226'); g.save(); g.beginPath(); Galga.closed(g, M(C)); g.clip();
        for (const P of [[[36, -92], [72, -82], [96, -40], [88, 0], [98, 44], [78, 94], [58, 40], [62, -10], [50, -50]], [[-94, 46], [-60, 30], [-20, 60], [10, 98], [-80, 100]], [[-34, -92], [-24, -50], [-34, -10], [-44, -50]], [[14, 40], [24, 60], [20, 96], [6, 70]]]) sh(P, '#8e1440');
        for (const P of [[[76, -60], [98, -30], [92, 40], [80, 96], [76, 30]], [[-60, 66], [-20, 80], [-10, 98], [-80, 104]]]) sh(P, '#56103c');
        sh([[-70, -84], [-52, -82], [-70, -44], [-78, 2], [-86, 40], [-98, 46], [-90, 0], [-98, -44]], '#ff6a3c');
        // the figure
        const N = [[-30, -34, 1], [-4, -58, 1], [18, -58, 1], [18, 34, 1], [34, 34, 1], [34, 54, 1], [-30, 54, 1], [-30, 34, 1], [-10, 34, 1], [-10, -26, 1], [-24, -18, 1]]; const fine = []; N.forEach((p, i) => { const q = N[(i + 1) % N.length]; for (let j = 0; j < 6; j++) fine.push([mix(p[0], q[0], j / 6), mix(p[1], q[1], j / 6)]); }); g.fillStyle = '#fbeed2'; trace(g, M(fine)); g.fill(); g.save(); trace(g, M(fine)); g.clip(); sh([[4, -70], [30, -60], [40, 60], [8, 64], [10, 0]], '#c39ab0'); g.restore();
        g.restore(); g.strokeStyle = '#2a1730'; g.lineWidth = 3.4; g.beginPath(); Galga.closed(g, M(C)); g.stroke(); g.lineWidth = 1.6; g.setLineDash([7, 5]); g.strokeStyle = '#ffd9a8'; g.beginPath(); Galga.closed(g, M(C.map(([x, y]) => [x * 0.93, y * 0.93]))); g.stroke(); g.setLineDash([]);
    };
    // a drawing that will be put flipped: its figure is painted the other way round, so that it reads right
    const mirrored = (f) => { const keep = Deco.numeral; Deco.numeral = (g, n) => { g.scale(-1, 1); keep(g, n); }; try { return f(); } finally { Deco.numeral = keep; } };
    // the starting boxes: steel, seen from the front; box 1's opening is x 850–1130, y 372–766
    const boxes = sheetOf('boxes', { x: 700, y: 200, w: 940, h: 600 }, (g, q) => {
        const steel = ramp([[0, '#120d20'], [0.3, '#221a38'], [0.6, '#3c2e54'], [0.85, '#6b4a62'], [1, '#c4683c']]);
        for (let x = 782; x < 1640; x += 12) box2(g, x, 262, 12.6, 520, steel.css(clamp(0.62 - (x - 782) / 1500 + 0.16 * ((x / 12) % 2 < 1 ? 1 : -1) + 0.1 * noise(x * 0.02, 3))));
        poly(g, [[752, 236], [1640, 236], [1640, 276], [752, 276]], '#2b2140'); poly(g, [[752, 236], [1640, 236], [1640, 243], [752, 243]], '#d8743a'); poly(g, [[752, 276], [1640, 276], [1640, 290], [782, 290]], '#0f0a1a'); poly(g, [[752, 236], [768, 236], [768, 276], [752, 276]], '#f29a48');
        const open = (x) => { for (let j = 0; j < 40; j++) box2(g, x, 372 + j * 9.9, 280, 10.4, css([mix(16, 40, j / 40), mix(10, 20, j / 40), mix(28, 46, j / 40)])); poly(g, [[x + 280, 372], [x + 280, 766], [x + 214, 744], [x + 214, 390]], '#3a2036'); poly(g, [[x + 280, 766], [x, 766], [x + 40, 744], [x + 214, 744]], '#6a3236'); poly(g, [[x + 250, 372], [x + 280, 372], [x + 280, 766], [x + 250, 756]], '#7a3a34'); };
        for (const x of [850, 1200]) { open(x); g.lineWidth = 13; g.strokeStyle = '#191226'; g.strokeRect(x - 5, 366, 290, 406); g.lineWidth = 3; g.strokeStyle = '#e8863c'; g.beginPath(); g.moveTo(x - 11, 772); g.lineTo(x - 11, 361); g.lineTo(x + 290, 361); g.stroke(); }
        for (let x = 790; x < 1640; x += 58) for (const y of [305, 350]) { g.fillStyle = '#1a1226'; g.beginPath(); g.arc(x, y, 3.4, 0, TAU); g.fill(); g.fillStyle = '#d07a48'; g.beginPath(); g.arc(x - 1, y - 1, 1.5, 0, TAU); g.fill(); }
        return brushed(ctx(g.canvas).canvas, { seed: 'boxes', flow: () => PI / 2, jitter: 6, sizes: [[22, 6, 3, 0], [11, 3, 4, 14], [6, 2, 5, 20]] });
    }, k, '3');
    const plateNo = (g, x, y, n, c) => { for (const [r, f] of [[42, '#1d1426'], [38, '#f3e3c8'], [33, c]]) { g.fillStyle = f; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); } g.save(); g.translate(x, y); g.scale(1.15, 1.15); g.translate(0, 0); g.fillStyle = '#fbeed2'; Deco.numeral(g, n); g.restore(); };
    // a gate of bars as a flat thing: u 0..1 across, v 0..1 up
    const gate = (g, P, o = {}) => { const bar = (a, b, w) => { const A = P(...a), B = P(...b), s = (P(0.5, 0.5)[2] ?? 1); for (const [ww, c, d] of [[w, '#150f20', 0], [w * 0.62, '#3e3450', 0], [w * 0.24, '#f0934a', -w * 0.24]]) { g.strokeStyle = c; g.lineWidth = ww * s; g.beginPath(); g.moveTo(A[0] + d, A[1]); g.lineTo(B[0] + d, B[1]); g.stroke(); } }; g.lineCap = 'butt'; for (let i = 0; i <= 7; i++) bar([i / 7, 0], [i / 7, 1], i % 7 ? 11 : 17); for (const v of o.rails ?? [0.02, 0.62, 0.98]) bar([0, v], [1, v], 14); };

    // small things people drop, lying on wet ground: (x, y) the ground, z units per unit
    const hat = (g, x, y, z, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); const E2 = (cx, cy, a, b, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, TAU); g.fill(); };
        E2(6, 4, 74, 13, 'rgba(10,5,18,0.75)'); E2(0, -4, 72, 15, '#2a1730'); E2(0, -5.5, 70, 13, '#c9a27c'); g.save(); g.beginPath(); g.ellipse(0, -5.5, 70, 13, 0, 0, TAU); g.clip(); E2(16, 0, 66, 13, '#6a3f58'); E2(-6, -9, 66, 9, '#f2c48c'); g.restore();
        const C = [[-38, -8], [-37, -30], [-30, -52], [-10, -56], [4, -50], [20, -57], [33, -48], [38, -28], [39, -8], [20, -2], [-18, -2]]; g.fillStyle = '#b98a6a'; g.beginPath(); Galga.closed(g, C); g.fill(); g.save(); g.beginPath(); Galga.closed(g, C); g.clip(); poly(g, [[4, -70], [60, -70], [60, 10], [14, 10], [22, -20], [8, -44]], '#5e3654'); poly(g, [[-44, -70], [-30, -60], [-26, -30], [-30, 0], [-44, 0]], '#ffcf8e'); poly(g, [[-50, -26], [50, -28], [50, -10], [-50, -8]], '#3a1426'); poly(g, [[-50, -26], [-18, -26], [-20, -8], [-50, -8]], '#a02c2c'); g.restore(); g.strokeStyle = '#2a1730'; g.lineWidth = 2.6; g.beginPath(); Galga.closed(g, C); g.stroke(); g.restore(); };
    const glasses = (g, x, y, z, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); g.fillStyle = 'rgba(10,5,18,0.7)'; g.beginPath(); g.ellipse(4, 5, 62, 9, 0, 0, TAU); g.fill();
        g.strokeStyle = '#2a1730'; g.lineWidth = 5; g.beginPath(); g.moveTo(-40, -16); g.bezierCurveTo(-86, -40, -104, 6, -70, 2); g.stroke(); g.strokeStyle = '#7a4a48'; g.lineWidth = 2; g.stroke();
        for (const dy of [-15, 0]) { const B = [[-46, -10 + dy, 1], [-10, -14 + dy], [8, -18 + dy], [40, -18 + dy, 1], [40, 4 + dy, 1], [8, 4 + dy], [-10, 0 + dy], [-46, -1 + dy, 1]]; g.beginPath(); Galga.closed(g, B); g.fillStyle = '#2c2038'; g.fill(); g.save(); g.clip(); poly(g, [[-50, -14 + dy], [44, -24 + dy], [44, -12 + dy], [-50, -6 + dy]], '#c9703a'); poly(g, [[8, -20 + dy], [16, -20 + dy], [16, 8 + dy], [8, 8 + dy]], '#d8a24a'); g.restore(); g.strokeStyle = '#1a0e20'; g.lineWidth = 2.2; g.stroke(); g.fillStyle = '#9ad2e8'; g.beginPath(); g.ellipse(40, -7 + dy, 4.5, 10.5, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#ffe0a0'; g.beginPath(); g.ellipse(39, -11 + dy, 2, 3.6, 0, 0, TAU); g.fill(); } g.restore(); };
    // wet earth from a dog's height: horizon at y = 330, painted once
    const soil = sheetOf('soil', { x: -60, y: 330, w: 1720, h: 640 }, (g) => {
        const near = ramp([[0, '#f08a38'], [0.06, '#b8482c'], [0.2, '#7c2c34'], [0.45, '#4e1c34'], [0.8, '#2c122a'], [1, '#1c0c20']]), r = Motion.rng('soil');
        for (let y = 330; y < 970; y += 2) { const u = (y - 330) / 570; box2(g, -60, y, 1720, 2.4, near.css(clamp(u))); }
        const rows = []; for (let i = 0; i < 520; i++) rows.push([r(), r() ** 1.5, r(), r(), r()]); rows.sort((a, b) => a[1] - b[1]);
        for (const [a, d, c, e, f] of rows) { const y = 336 + 600 * d, z = 0.1 + 1.25 * d, x = -160 + 1920 * a, w = (30 + 130 * c) * z, h = (5 + 11 * e) * z; const B = (dy, q, col) => { g.fillStyle = col; g.beginPath(); Galga.closed(g, Array.from({ length: 9 }, (_, j) => { const an = j / 9 * TAU, R = q * (0.78 + 0.44 * abs(noise(j * 1.9 + a * 60, d * 40))); return [x + cos(an) * w * R, y + dy + sin(an) * h * R]; })); g.fill(); };
            if (f < 0.11) { B(0, 1.9, '#1c0b1c'); B(1.5 * z, 1.84, d < 0.3 ? '#e8823a' : '#8c3a34'); B(3 * z, 1.7, d < 0.3 ? '#ffc060' : '#c8582c'); B(5 * z, 1.25, d < 0.3 ? '#ffe08a' : '#ee8a3a'); } else { B(3 * z, 1, '#240f22'); B(0, 0.95, near.css(clamp(d * 0.9 + 0.06))); B(-2.4 * z, 0.72, css([mix(214, 116, d), mix(92, 44, d), mix(52, 52, d)])); } }
        return brushed(ctx(g.canvas).canvas, { seed: 'soil', flow: () => 0, jitter: 0.35, sizes: [[30, 5, 3, 0], [15, 3, 4, 12], [8, 2, 5, 18]] });
    }, k, '4');
    // under the boards: bare earth and straw, in the dark and as the beam finds it
    const lairOf = (lit) => (g) => {
        const r = Motion.rng('lair'), gr = lit ? ramp([[0, '#9fc4ee'], [0.25, '#7f9fd2'], [0.6, '#5a6ea8'], [1, '#3c4678']]) : ramp([[0, '#1c1a30'], [0.3, '#15122a'], [1, '#0b0918']]);
        for (let y = 640; y < 960; y += 3) box2(g, -60, y, 1720, 3.4, gr.css(clamp((y - 640) / 300)));
        const E2 = []; for (let i = 0; i < 260; i++) E2.push([r(), r() ** 1.3, r(), r()]); E2.sort((a, b) => a[1] - b[1]);
        for (const [a, d, c, e] of E2) { const x = -80 + 1760 * a, y = 648 + 280 * d, z = 0.3 + 1.1 * d, w = (18 + 60 * c) * z, h = (4 + 7 * e) * z; g.fillStyle = gr.css(clamp(d + 0.3)); g.beginPath(); g.ellipse(x + 3 * z, y + 3 * z, w, h, 0, 0, TAU); g.fill(); g.fillStyle = gr.css(clamp(d * 0.8 - 0.05)); g.beginPath(); g.ellipse(x, y, w * 0.9, h * 0.8, 0, 0, TAU); g.fill(); }
        g.lineCap = 'round'; for (let i = 0; i < 420; i++) { const d = r() ** 1.2, x = -60 + 1720 * r(), y = 655 + 280 * d, a = (r() - 0.5) * 0.9, l = (14 + 34 * r()) * (0.4 + d); g.strokeStyle = lit ? (r() < 0.5 ? '#eaf4ff' : '#b9d4f4') : (r() < 0.5 ? '#2a2744' : '#211d38'); g.lineWidth = (0.8 + 1.8 * r()) * (0.5 + d); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.5, y - 6 * r(), x + l * cos(a), y + l * sin(a) * 0.4); g.stroke(); }
        return brushed(ctx(g.canvas).canvas, { seed: 'lair', flow: () => 0, jitter: 0.4, sizes: [[16, 4, 3, 0], [8, 2, 4, 14]] });
    };
    const lair = sheetOf('lair', { x: -60, y: 640, w: 1720, h: 320 }, lairOf(0), k, '1'), lairLit = sheetOf('lairLit', { x: -60, y: 640, w: 1720, h: 320 }, lairOf(1), k, '1');
    // where a plank broke: long splinters and short ones, slanting one way
    const torn = (seed, i) => { const r = Motion.rng(seed + 'x' + i), n = String(seed).charCodeAt(2) % 2 ? 1 : -1; return n * (i - 4.5) * 9 - 78 * r() ** 2.6 + 16 * r(); };
    // one plank, painted: x, width, top, bottom, the colours of wood in its light
    const plank = (g, x, w, y0, y1, cols, seed, ends = 0) => { const r = Motion.rng(seed), N = 9, e = (y) => Array.from({ length: N + 1 }, (_, i) => [x + w * i / N, y + (ends > 9 ? torn(seed, i) : ends * (r() - 0.5) * (i % 2 ? 2 : 1))]), A = e(y0), B = e(y1).reverse(); poly(g, [...A, ...B], cols[0]); g.save(); trace(g, [...A, ...B]); g.clip(); g.lineCap = 'round'; for (let i = 0; i < w / 3.4; i++) { const u = r() * w, a = 3 + 6 * r(), f = 0.004 + 0.006 * r(), q = r() * 9; g.strokeStyle = cols[1 + floor(r() * (cols.length - 2))]; g.globalAlpha = 0.3 + 0.5 * r(); g.lineWidth = 0.8 + 3 * r() ** 2; g.beginPath(); for (let y = y0 - 30; y <= y1 + 30; y += 24) g.lineTo(x + u + a * sin(y * f + q), y); g.stroke(); } for (let i = 0; i < 2 + w / 90; i++) { const cx = x + w * r(), cy = mix(y0, y1, r()); g.globalAlpha = 0.9; g.fillStyle = cols[1]; g.beginPath(); g.ellipse(cx, cy, 5 + 6 * r(), 9 + 12 * r(), 0, 0, TAU); g.fill(); } g.globalAlpha = 1; g.fillStyle = cols[cols.length - 1]; g.fillRect(x + w - 4, y0 - 20, 4, y1 - y0 + 40); g.fillStyle = cols[1]; g.fillRect(x, y0 - 20, 3, y1 - y0 + 40); g.restore(); };
    const GAPS = [90, 330, 560, 800, 1035, 1275, 1500], boards = sheetOf('boards', { x: -80, y: -40, w: 1760, h: 310 }, (g) => { let x = -80; [...GAPS, 1700].forEach((q, i) => { const W = 38 + ((i - 1) * 37) % 26; plank(g, x, q - x, -60, 246 + (i * 37) % 17, ['#0b0914', '#05040a', '#131022', '#0e0b19', '#1a1730', '#2c2a4a'], 'bd' + i, 3); x = q + 38 + (i * 37) % 26; }); return ctx(g.canvas).canvas; }, k, '2');
    // the broken fence they look through: open between x = 930 and 1500
    const screenBoards = sheetOf('screenb', { x: -80, y: -60, w: 1760, h: 1020 }, (g) => {
        const L = ['#1c1430', '#120c22', '#251a3c', '#2e2046', '#17102a', '#5a3048'], M = ['#241732', '#150d24', '#33203e', '#43283f', '#1d1330', '#e0763a'], P = [[-80, 150, -60, 960, L], [74, 138, -60, 960, L], [216, 160, -60, 960, L], [380, 142, -60, 960, L], [526, 152, -60, 960, L], [682, 130, -60, 960, M], [816, 112, 90, 960, M], [932, 96, 540, 960, M], [1034, 128, 618, 960, M], [1168, 118, 655, 960, M], [1292, 128, 600, 960, M], [1426, 110, 470, 960, M], [1540, 150, -60, 960, L]];
        P.forEach(([x, w, a, b, c], i) => { plank(g, x, w, a, b, c, 'sb' + i, a > 0 ? 34 : 0); if (a > 0) { g.strokeStyle = '#ffb45a'; g.lineWidth = 3; g.beginPath(); for (let j = 0; j <= 9; j++) g.lineTo(x + w * j / 9, a + torn('sb' + i, j)); g.stroke(); } });
        poly(g, [[-80, 760], [1680, 742], [1680, 806], [-80, 826]], '#1a1129'); poly(g, [[-80, 760], [1680, 742], [1680, 747], [-80, 765]], '#a8502e'); g.fillStyle = '#e0763a'; for (let x = -40; x < 1680; x += 71) { g.beginPath(); g.arc(x, 792 - (x + 80) * 0.0108, 4, 0, TAU); g.fill(); }
        return brushed(ctx(g.canvas).canvas, { seed: 'sb', flow: () => PI / 2, jitter: 5, sizes: [[18, 5, 3, 0], [9, 2.4, 4, 12]] });
    }, k, '3');
    // a floodlight tower put by its foot: (x, y) on the picture, z its size, turned by `fall`
    const leaning = (g, x, y, z, fall, t, on = 0.25) => { const f = cam.at(0, 0, 34); g.save(); g.translate(x, y); g.scale(z, z); g.translate(-f[0], -f[1]); tower(g, 0, 34, 21, fall, 'lean', on); g.restore(); };
    // smoke and dust in flat tones: all the darks first, then the lights on top, so that it is one cloud with a drawn edge.
    // P: [x, y, r] · cols: dark, mid, light · (lx, ly) where the light is
    const puffs = (g, P, cols, lx = -0.3, ly = -0.5, a = 1) => { g.save(); g.globalAlpha *= a; [[1, 0], [0.84, 0.30], [0.55, 0.62]].forEach(([q, d], i) => { g.fillStyle = cols[i]; g.beginPath(); for (const [x, y, r] of P) { const R = r * q; if (R <= 0.4) continue; const cx = x + lx * r * d, cy = y + ly * r * d; g.moveTo(cx + R, cy); g.arc(cx, cy, R, 0, TAU); } g.fill(); }); g.restore(); };
    // still black water: what stands above y0 upside down, broken in strips that move on twos
    const black = (g, y0, t, o = {}) => { const c = g.canvas, m = g.getTransform(), S = m.a, Y0 = y0 * S + m.f, h = c.height - Y0, d = on2(t); if (h <= 0) return; const n = 2 * k, q = Motion.layer(env, 'c1-water', (p) => { p.setTransform(1, 0, 0, 1, 0, 0); for (let y = 0; y < h; y += n) { const u = y / h, a = (4 + 34 * u) * k * (sin(y / k * 0.21 + d * 5) * 0.5 + 0.7 * noise(y / k * 0.09, d * 1.3)), sy = Y0 - y * (o.squash ?? 1.25) - n; if (sy < 0) break; p.drawImage(c, 0, sy, c.width, n, a - 50 * k, Y0 + y, c.width + 100 * k, n + 1); } }); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = o.deep ?? '#0a0716'; g.fillRect(0, Y0, c.width, h); g.globalAlpha = o.a ?? 0.8; g.drawImage(q, 0, 0); g.restore(); const r = Motion.rng('blk'); for (let i = 0; i < 90; i++) { const u = r() ** 1.4, y = y0 + 6 + (900 - y0) * u, w = (20 + 150 * r()) * (0.25 + u), x = wrap(1800 * r() + 26 * t * (r() - 0.5), 1800) - 100; if (r() < 0.45 + 0.4 * sin(d * 3 + i)) continue; g.globalAlpha = 0.5; g.fillStyle = r() < 0.5 ? '#0a0716' : (o.glint ?? '#ffb454'); g.beginPath(); g.ellipse(x, y, w, 1 + 3.4 * u, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; };
    // a flat drip: runs from (x, y) down to y + l, thin, with a full drop at its end
    const drip = (g, x, y, w, l, cols) => { if (l < 2) return; const D = (dx, f, c) => { const b = min(w * 0.95, l * 0.5) * f, a = w * 0.42 * f; g.fillStyle = c; g.beginPath(); g.moveTo(x - w * f + dx, y - 3); g.quadraticCurveTo(x - a + dx, y + min(l * 0.3, w), x - a + dx, y + l - b * 1.8); g.quadraticCurveTo(x - b + dx, y + l - b, x - b * 0.96 + dx, y + l - b * 0.5); g.arc(x + dx, y + l - b * 0.5, b * 0.96, PI, 0, true); g.quadraticCurveTo(x + b + dx, y + l - b, x + a + dx, y + l - b * 1.8); g.quadraticCurveTo(x + a + dx, y + min(l * 0.3, w), x + w * f + dx, y - 3); g.closePath(); g.fill(); }; D(0, 1.22, '#2a1730'); D(0, 1, cols[1]); D(-w * 0.14, 0.62, cols[0]); D(-w * 0.26, 0.22, cols[2]); };

    // metal that runs like wax. A(u): the edge it leaves, u 0..1 · R: [[u, length, half width], …] in order along it.
    // One skin with all its runs, thick between them; cols: light, shade, gleam
    const melt = (g, A, R, th, cols, open = 1) => {
        const top = [], low = []; for (let i = 0; i <= 14; i++) { const p = A(i / 14); top.push([p[0], p[1] - th * 0.55]); }
        const S = R.map(([u, l, w]) => { const p = A(u); return [p[0], p[1], max(2, l * open), w]; });
        S.forEach(([x, y, l, w], i) => { const nx = S[i + 1], b = min(w, l * 0.42 + 2); low.push([x - w * 1.5, y + th * 0.75 + l * 0.05], [x - w * 0.86, y + th * 0.6 + l * 0.34], [x - w * 0.66, y + l * 0.72], [x - b, y + l - b * 0.9], [x - b * 0.62, y + l - b * 0.12], [x + b * 0.62, y + l - b * 0.12], [x + b, y + l - b * 0.9], [x + w * 0.66, y + l * 0.72], [x + w * 0.86, y + th * 0.6 + l * 0.34], [x + w * 1.5, y + th * 0.75 + l * 0.05]); if (nx && nx[0] - x > (w + nx[3]) * 1.7) { const p = A((R[i][0] + R[i + 1][0]) / 2); low.push([p[0], p[1] + th * 0.5]); } });
        const C = [...top, ...low.reverse()]; g.beginPath(); Galga.closed(g, C); g.fillStyle = cols[1]; g.fill(); g.save(); g.clip(); g.fillStyle = cols[0]; g.beginPath(); Galga.closed(g, C.map(([x, y]) => [x - 5, y - 3])); g.save(); g.fill(); g.restore();
        for (const [x, y, l, w] of S) { const q = (dx, f, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x + dx * w, y + l * 0.52, w * f, max(1, l * 0.44), 0, 0, TAU); g.fill(); }; q(0.62, 0.34, cols[1]); q(-0.42, 0.17, cols[2]); g.beginPath(); g.ellipse(x - 0.3 * w, y + l - w * 0.95, w * 0.26, w * 0.4, 0.3, 0, TAU); g.fill(); }
        g.strokeStyle = cols[2]; g.lineWidth = 3; g.beginPath(); top.forEach((p, i) => (i ? g.lineTo(p[0], p[1] + th * 0.45) : g.moveTo(p[0], p[1] + th * 0.45))); g.stroke(); g.restore();
        g.strokeStyle = '#2a1730'; g.lineWidth = 3.2; g.lineJoin = 'round'; g.beginPath(); Galga.closed(g, C); g.stroke(); };
    // a wash that keeps to the ground from y on
    const below = (g, y, ...a) => { g.save(); g.beginPath(); g.rect(-100, y, 1800, 1000); g.clip(); wash(g, ...a); g.restore(); };

    // ---- C16: the wall of the ground, from inside, and the road behind it --------------------
    const WY = 236, WB = 668;
    const wallP = sheetOf('wall', { x: -60, y: 190, w: 1720, h: 500 }, (g) => {
        const r = Motion.rng('wall'), base = ramp([[0, '#3a2440'], [0.35, '#5e3348'], [0.7, '#8a4848'], [1, '#b0603f']]);
        g.fillStyle = '#23152c'; g.fillRect(-60, WY, 1720, WB - WY);
        for (let y = WY + 26, j = 0; y < WB; y += 27, j++) for (let x = -90 + (j % 2) * 36; x < 1680; x += 72) { const v = clamp(0.16 + 0.42 * (y - WY) / 430 + 0.30 * Math.exp(-(((x - 300) / 620) ** 2)) + 0.24 * (r() - 0.5) + 0.12 * noise(x * 0.006, y * 0.01)); poly(g, [[x + 1.5, y + 1.5], [x + 70, y + 1.5], [x + 70, y + 25], [x + 1.5, y + 25]], base.css(v)); g.fillStyle = base.css(clamp(v + 0.15)); g.fillRect(x + 2, y + 1.5, 67, 3); }
        for (const x of [70, 560, 1050, 1540]) { poly(g, [[x - 40, WY], [x + 40, WY], [x + 40, WB], [x - 40, WB]], '#4a2a42'); poly(g, [[x - 40, WY], [x - 27, WY], [x - 27, WB], [x - 40, WB]], '#c06a40'); poly(g, [[x + 26, WY], [x + 58, WY + 10], [x + 58, WB], [x + 26, WB]], '#23142c'); }
        poly(g, [[-60, WY - 14], [1660, WY - 14], [1660, WY + 18], [-60, WY + 18]], '#55304a'); poly(g, [[-60, WY - 14], [1660, WY - 14], [1660, WY - 6], [-60, WY - 6]], '#d8804a'); poly(g, [[-60, WY + 18], [1660, WY + 18], [1660, WY + 28], [-60, WY + 28]], '#1a0f22');
        const out = brushed(ctx(g.canvas).canvas, { seed: 'wall', flow: () => 0.1, jitter: 8, sizes: [[13, 4, 3, 0], [7, 2, 4, 14]] }); const q = ctx(out); q.setTransform(k, 0, 0, k, 60 * k, -190 * k); q.strokeStyle = '#1a0f22'; q.lineWidth = 2; for (let x = -60; x < 1660; x += 98) { q.beginPath(); q.moveTo(x, WY - 14); q.lineTo(x + 6, 194); q.stroke(); } q.lineWidth = 1.2; for (const y of [198, 210]) { q.beginPath(); for (let x = -60; x < 1660; x += 49) q.lineTo(x, y + 4 * ((x / 49) % 2)); q.stroke(); } return out;
    }, k, '2');
    // the hole: open to the sky, its two sides stepped by the brick. u how open, side -1 or 1: the edge at each course
    const breachEdge = (side, u) => { const E = []; for (let j = -2, y = WY - 14; y < WB; j++, y = WY + 26 + j * 27 - 27) { if (E.length && y <= E[E.length - 1][1]) continue; const v = clamp((y - WY) / (WB - WY)), n = noise(j * 0.93 + side * 7, 5), x = 985 + side * u * (300 - 70 * v + 78 * n) + side * (j % 2 ? 18 : -18) * u; E.push([round(x), y]); } E.push([E[E.length - 1][0], WB]); return E; };
    const breach = (u) => { const L = breachEdge(-1, u), R = breachEdge(1, u), step = (E) => E.flatMap((p, i) => (i ? [[E[i - 1][0], p[1]], p] : [p])); const l = step(L), q = step(R); return [[l[0][0], 60], ...l, [l[l.length - 1][0], WB + 4], [q[q.length - 1][0], WB + 4], ...q.reverse(), [q[q.length - 1][0], 60]]; };
    // the broken ends of the courses, lit by the night outside
    const breachCore = (g, u) => { const r = Motion.rng('core2'); for (const sd of [-1, 1]) { const Q = breachEdge(sd, u); for (let i = 1; i < Q.length; i++) { const x = Q[i - 1][0], y = Q[i - 1][1], h = Q[i][1] - y, w = 13 + 12 * r(), a = [x, y + 1.5], c = [x - sd * w, y + 5 + 3 * r()]; poly(g, [a, c, [c[0], y + h - 4], [x, y + h - 1]], '#241430'); poly(g, [[x, y + 3], [c[0], c[1] + 1], [c[0], y + h - 6], [x, y + h - 4]], sd > 0 ? ['#b9c6ea', '#93a0cc', '#7480b2'][i % 3] : ['#565a90', '#474a7c', '#656aa0'][i % 3]); } }
        // what fell, along the foot of the wall
        const P = []; for (let i = 0; i < 86; i++) { const a = r() * 2 - 1, m = sign(a) * abs(a) ** 0.6; P.push([985 + m * 330 * u + 24 * (r() - 0.5), WB + 4 + 34 * r() ** 1.6 - 34 * r() * abs(m) ** 2, 9 + 15 * r(), r() * TAU, r()]); } P.sort((a, b) => a[1] - b[1]); for (const [x, y, z, a, c] of P) { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[-z, -z * 0.55], [z, -z * 0.5], [z * 0.9, z * 0.55], [-z * 0.9, z * 0.5]], '#24122a'); g.rotate(-a); poly(g, [[-z * 0.86, -z * 0.1], [-z * 0.1, -z * 0.62], [z * 0.86, -z * 0.2], [z * 0.2, z * 0.4]], c < 0.5 ? '#7d4148' : '#5a3450'); poly(g, [[-z * 0.86, -z * 0.1], [-z * 0.1, -z * 0.62], [z * 0.86, -z * 0.2], [z * 0.1, z * 0.02]], c < 0.6 ? '#c06a48' : '#a6b2de'); g.restore(); } };
    const roadP = sheetOf('road', { x: 500, y: 60, w: 1000, h: 860 }, (g) => {
        const H = 556, V = [1000, H]; { const q = g.createLinearGradient(0, 200, 0, H); q.addColorStop(0, 'rgba(60,72,122,0)'); q.addColorStop(0.55, 'rgba(84,96,142,0.75)'); q.addColorStop(1, 'rgba(150,162,196,1)'); g.fillStyle = q; g.fillRect(500, 200, 1000, H - 200); }
        const r = Motion.rng('road'); poly(g, [[500, H - 26], [640, H - 40], [760, H - 30], [880, H - 44], [1010, H - 34], [1160, H - 46], [1300, H - 30], [1500, H - 40], [1500, H + 6], [500, H + 6]], '#1c2348'); for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.7 ? '#ffdc9a' : '#dcecff'; g.fillRect(520 + 960 * r(), H - 8 - 18 * r(), 2.4, 2.4); }
        for (let y = H; y < 920; y += 3) { const u = (y - H) / 364; box2(g, 500, y, 1000, 3.4, css([mix(46, 20, u), mix(54, 24, u), mix(92, 50, u)])); }
        poly(g, [[V[0] - 5, H], [V[0] + 5, H], [1560, 920], [560, 920]], '#5d688e'); poly(g, [[V[0], H], [V[0] + 5, H], [1560, 920], [1180, 920]], '#6f7ba2'); for (let i = 0; i < 9; i++) { const a = 1 / (1 + i * 0.9), b = 1 / (1 + i * 0.9 + 0.38), y1 = H + 364 * a, y0 = H + 364 * b, X = (y) => 1000 + 60 * (y - H) / 364; poly(g, [[X(y0) - 13 * b, y0], [X(y0) + 13 * b, y0], [X(y1) + 13 * a, y1], [X(y1) - 13 * a, y1]], '#eef0f4'); }
        for (let i = 6; i >= 0; i--) { const q = 1 / (0.62 + i * 0.62), y = H + 200 * q, h = 330 * q; for (const sd of [-1, 1]) { const x = 1000 + sd * 290 * q + 20 * q, tx = x - sd * 74 * q, ty = y - h; g.strokeStyle = '#141b3c'; g.lineWidth = 9 * q; g.beginPath(); g.moveTo(x, y); g.lineTo(x, ty + 24 * q); g.quadraticCurveTo(x, ty, tx, ty); g.stroke(); g.fillStyle = '#fff6da'; g.beginPath(); g.ellipse(tx, ty + 5 * q, 17 * q, 6 * q, 0, 0, TAU); g.fill(); poly(g, [[tx - 10 * q, ty + 7 * q], [tx + 10 * q, ty + 7 * q], [tx + 96 * q, y + 6], [tx - 96 * q, y + 6]], 'rgba(205,222,255,0.16)'); g.fillStyle = 'rgba(226,234,255,0.42)'; g.beginPath(); g.ellipse(tx, y + 6, 100 * q, 15 * q, 0, 0, TAU); g.fill(); } }
        return brushed(ctx(g.canvas).canvas, { seed: 'road', flow: () => 0, jitter: 6, sizes: [[10, 3, 3, 0], [5, 1.6, 4, 14]] });
    }, k, '5');

    // ---- C25: the country from high above, at night: fields, hedges, a road, water ----------
    const LAND = { x: -500, y: -400, w: 2700, h: 1800 };
    const landP = sheetOf('land', LAND, (g) => {
        g.fillStyle = '#090b1e'; g.fillRect(LAND.x, LAND.y, LAND.w, LAND.h); const r = Motion.rng('land'), W = (x, y) => [x + 46 * noise(x * 0.0016, y * 0.0021) + 16 * noise(x * 0.006 + 9, y * 0.007), y + 40 * noise(x * 0.0019 + 5, y * 0.0017)], C = ['#0d1129', '#10152f', '#131836', '#0b0e24', '#161a38', '#111a34', '#181a3a'];
        const cut = (P, n) => { if (!n) return [P]; const i = hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]) > hypot(P[1][0] - P[2][0], P[1][1] - P[2][1]) ? 0 : 1, a = 0.32 + 0.36 * r(), b = clamp(a + 0.12 * (r() - 0.5)), Q = [...P.slice(i), ...P.slice(0, i)], M = [mix(Q[0][0], Q[1][0], a), mix(Q[0][1], Q[1][1], a)], N = [mix(Q[3][0], Q[2][0], b), mix(Q[3][1], Q[2][1], b)]; return [...cut([Q[0], M, N, Q[3]], n - 1), ...cut([M, Q[1], Q[2], N], n - 1)]; };
        const edge = (P) => { const o = []; P.forEach((p, i) => { const q = P[(i + 1) % P.length]; for (let j = 0; j < 8; j++) o.push(W(mix(p[0], q[0], j / 8), mix(p[1], q[1], j / 8))); }); return o; };
        const F = cut([[-600, -500], [2300, -560], [2360, 1500], [-560, 1440]], 6); F.forEach((P, i) => { const E = edge(P); g.save(); trace(g, E); g.fillStyle = C[floor(r() * C.length)]; g.fill(); g.clip(); const a = Math.atan2(P[1][1] - P[0][1], P[1][0] - P[0][0]) + (r() < 0.5 ? 0 : PI / 2), [cx, cy] = P[0]; g.strokeStyle = r() < 0.5 ? '#1b2145' : '#080a1b'; g.globalAlpha = 0.55; g.lineWidth = 1.6; if (r() < 0.7) for (let j = -90; j < 90; j++) { const o = j * 9, x = cx - sin(a) * o, y = cy + cos(a) * o; g.beginPath(); g.moveTo(x - cos(a) * 900, y - sin(a) * 900); g.lineTo(x + cos(a) * 900, y + sin(a) * 900); g.stroke(); } g.restore(); g.strokeStyle = '#04050f'; g.lineWidth = 3 + 4 * r(); trace(g, E); g.stroke(); });
        for (const P of F) for (const [a, b] of [[0, 1], [1, 2]]) if (r() < 0.6) for (let j = 0; j < 22; j++) { const u = j / 22 + 0.02 * r(), p = W(mix(P[a][0], P[b][0], u), mix(P[a][1], P[b][1], u)), R = 4 + 7 * r(); g.fillStyle = '#04060f'; g.beginPath(); g.arc(p[0] + 2, p[1] + 3, R * 1.2, 0, TAU); g.fill(); g.fillStyle = '#141d38'; g.beginPath(); g.arc(p[0] - 1, p[1] - 2, R * 0.7, 0, TAU); g.fill(); }
        // the river and the road, far off
        const way = (P, w, c, h) => { for (const [q, e] of [[w, c], [w * 0.36, h]]) { g.strokeStyle = e; g.lineWidth = q; g.lineCap = 'round'; g.beginPath(); P.forEach((p, i) => { if (!i) g.moveTo(...p); else { const a = P[i - 1], n = P[i + 1] ?? p; g.quadraticCurveTo(...p, (p[0] + n[0]) / 2, (p[1] + n[1]) / 2); } }); g.stroke(); } };
        way([[-500, 980], [-120, 900], [180, 1010], [560, 1090], [900, 1220], [1300, 1190], [1800, 1330], [2300, 1290]], 40, '#1b2750', '#24366a'); way([[1480, -420], [1420, -100], [1560, 180], [1700, 420], [1980, 640], [2260, 720]], 13, '#2a2f55', '#3a4170');
        for (let i = 0; i < 30; i++) { const u = r(), x = 1640 + 560 * u, y = 60 + 380 * r(); g.fillStyle = r() < 0.7 ? '#ffd48a' : '#cfe0ff'; g.globalAlpha = 0.8; g.beginPath(); g.arc(x, y, 1.3 + 1.4 * r(), 0, TAU); g.fill(); } g.globalAlpha = 1;
        return ctx(g.canvas).canvas;
    }, 1.15 * k, '2');
    // the ground when it is over: ash, in drifts, on what was the straight
    const ashP = sheetOf('ash', { x: -60, y: 628, w: 1720, h: 300 }, (g) => {
        const gr = ramp([[0, '#8d8392'], [0.25, '#746c80'], [0.6, '#554e66'], [1, '#37324a']]), r = Motion.rng('ashp'); for (let y = 634; y < 930; y += 2) box2(g, -60, y, 1720, 2.6, gr.css((y - 634) / 290));
        const L = Array.from({ length: 330 }, () => [r(), r() ** 1.3, r(), r(), r()]).sort((a, b) => a[1] - b[1]); for (const [a, d, c, e, f] of L) { const x = -90 + 1780 * a, y = 640 + 270 * d, z = 0.2 + 1.2 * d, w = (24 + 90 * c) * z, h = (3 + 8 * e) * z, B = (dx, dy, q, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x + dx, y + dy, w * q, h * q, 0.03 * (f - 0.5), 0, TAU); g.fill(); }; if (f < 0.14) { B(0, 0, 1, '#2c263a'); B(4 * z, 2 * z, 0.8, '#1f1a2c'); } else { B(3 * z, 4 * z, 1, gr.css(clamp(d + 0.35))); B(0, 0, 0.96, gr.css(clamp(d * 0.8))); B(-6 * z, -2 * z, 0.62, gr.css(clamp(d * 0.62 - 0.2))); } }
        for (let i = 0; i < 60; i++) { const d = r(), x = 1700 * r() - 60, y = 640 + 270 * d, a = 0.5 * (r() - 0.5), l = (16 + 70 * r()) * (0.3 + d); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#1d1828'; g.fillRect(0, 0, l, 3 + 7 * d); g.fillStyle = '#6a6278'; g.fillRect(0, 0, l, 1 + 1.6 * d); g.restore(); }
        return brushed(ctx(g.canvas).canvas, { seed: 'ash', flow: () => 0, jitter: 5, sizes: [[18, 5, 3, 0], [9, 2.4, 4, 14]] });
    }, k, '2');
    // smoke as in the approved sky, for other skies: solid lobes lit by the fires given, painted by the same brush.
    // lobes: [x, y, depth, radius] · fires: [x, y, z towards us, strength]
    const smokeOf = (name, box, lobes, fires, stops, v = '1') => sheetOf('smk-' + name, box, () => {
        const q = 0.5 * k, Q = Cel.billows(box, q, lobes, { seed: name }), w = ceil(box.w * k), h = ceil(box.h * k), R = ramp(stops), c = cv(Q.w, Q.h), g = ctx(c, true), im = g.createImageData(Q.w, Q.h), o = [0, 0, 0];
        for (let y = 0, i = 0; y < Q.h; y++) for (let x = 0; x < Q.w; x++, i++) { if (!Q.A[i]) continue; const X = box.x + x / Q.q, Y = box.y + y / Q.q; let s = 0; for (const [fx, fy, fz, a] of fires) { const dx = fx - X, dy = fy - Y, dz = fz - Q.Z[i] * 0.55, d = hypot(dx, dy, dz) || 1, nx = Q.NX[i] * 0.55 + Q.MX[i] * 0.6, ny = Q.NY[i] * 0.55 + Q.MY[i] * 0.6; s += a * max(0, (nx * dx + ny * dy + Q.NZ[i] * 0.7 * dz) / d * 0.86 + 0.14) / (1 + (d / 330) * (d / 330)); } s = s * 0.8 * (1 - 0.8 * Q.AO[i]) + 0.10 * max(0, 0.35 - Q.NY[i] * 0.5 + Q.NZ[i] * 0.3) * (1 - Q.AO[i]) + 0.02; R(clamp(s), o); im.data[i * 4] = o[0]; im.data[i * 4 + 1] = o[1]; im.data[i * 4 + 2] = o[2]; im.data[i * 4 + 3] = 255 * Q.A[i]; }
        g.putImageData(im, 0, 0); const big = cv(w, h), G = ctx(big); G.imageSmoothingQuality = 'high'; G.drawImage(c, 0, 0, w, h);
        return brushed(big, { seed: name, flow: (x, y) => 0.6 * noise(x * 0.006, y * 0.006), jitter: 6, sizes: [[20, 7, 3, 0], [11, 4, 4, 16], [6, 2.2, 5, 24]] });
    }, k, v);
    // a column: from (x0, y0) by steps of (dx, dy), wider and wider
    const column = (seed, n, x0, y0, dx, dy, r0, r1, bow = 0) => { const r = Motion.rng(seed); return Array.from({ length: n }, (_, i) => { const u = i / (n - 1), R = mix(r0, r1, u) * (0.6 + 0.7 * r()); return [x0 + dx * u + bow * sin(u * PI) + (r() - 0.5) * R * 1.9, y0 + dy * u ** 0.86 + (r() - 0.5) * R * 1.7, 70 * r(), R]; }); };
    const DUSK = [[0, '#0b0818'], [0.14, '#170e26'], [0.32, '#2f1733'], [0.52, '#6a2434'], [0.72, '#b8482c'], [0.88, '#f0903a'], [1, '#ffd488']];
    const smokeC25 = smokeOf('c25', { x: -760, y: -420, w: 1330, h: 760 }, column('c25l', 40, 470, 230, -1080, -330, 34, 150, 0), [[600, 330, 60, 1.5], [430, 300, 40, 1.1], [250, 330, 60, 0.7]], DUSK, '2');
    const smokeC24 = smokeOf('c24', { x: -80, y: -260, w: 1500, h: 700 }, column('c24l', 34, 150, 330, 1050, -420, 34, 130, 0), [[120, 470, 40, 1.4], [330, 470, 40, 0.8]], DUSK, '1');
    const smokeSea = smokeOf('sea', { x: -200, y: -260, w: 1300, h: 760 }, column('seal', 36, 780, 330, -860, -400, 46, 150, 0), [[760, 460, 60, 1.5], [560, 470, 60, 1.0]], DUSK, '1');
    // brick dust: a dome of it, blown out from (0, 0), lit by the fire at our back on the left
    const dustP = [0, 1].map((n) => smokeOf('dust' + n, { x: -560, y: -430, w: 1120, h: 520 }, (() => { const r = Motion.rng('dome' + n), L = []; for (let i = 0; i < 40; i++) { const a = -PI * (0.02 + 0.96 * r()), v = 0.25 + 0.75 * r() ** 0.7; L.push([cos(a) * 400 * v, sin(a) * 280 * v + 20, 90 * r(), 46 + 62 * r() * (1.15 - 0.5 * v)]); } return L; })(), [[-560, -300, 420, 2.0], [-250, 60, 420, 0.9]], [[0, '#2a1634'], [0.2, '#4a2744'], [0.42, '#7c4350'], [0.65, '#b46a52'], [0.85, '#dc9a68'], [1, '#f6c894']], '2'));

    return { wrap, seg, on2, shelf, once2, box2, glow, wash, floorWash, sheetOf, softened, brushed, FP, FW, FY, FR, rowOf, floorPics, smear, mips, FLOOR, WATER, FLOOR0, WATER0, floorRun, wet, kAt, pose, runner, TUFTS, verdure, grassRun, burnField, burnThrough, burnFlames, flames, HARE, hareDrawing, mane, MANE, MANEW, hareBig, FRB, FRW, frBox, nightR, tierY, friezeBack, friezeFront, burntEdge, frieze, friezeT, friezeFire, pennant, KICK, kick, jacket, mirrored, boxes, plateNo, gate, hat, glasses, soil, lairOf, lair, lairLit, torn, plank, GAPS, boards, screenBoards, leaning, puffs, black, drip, melt, below, WY, WB, wallP, breachEdge, breach, breachCore, roadP, LAND, landP, ashP, smokeOf, column, DUSK, smokeC25, smokeC24, smokeSea, dustP,
        env, k, FULL, cam, clamp, mix, smooth, cv, ctx, hex, css, noise, fbm, ramp, trace, once, kept, plate, put, poly, paintPlate, pigment, beam, fireR, heat, at, tower, mk, cel2, half, cone, lightOn, drone, flare, jets, jet, sheet, MUD, MUD2, sparks, nearSparks, tuft, paper, hare, hareFire, verge, roofY, fireBack, fireSteps, grBox, puddle, beamAir, spark,
        sky, skyCold, standBack, standFront, far, rails, fence, ground, puddles, turf, litter, nearRail, nearGrass };
}

// Every shot ends in the camera: grain, gate, halation (as in the approved frame).
const shot = (id, fn) => Film.add(id, (g, t, sh, env) => { const K = kit(env); g.save(); fn(g, t, sh, K, env); g.restore(); Cel.film(g, sh.t, env); });
const { sin, cos, PI, min, max, abs, floor, ceil, round, hypot, pow, atan2 } = Math, TAU = PI * 2;
const E = Ease, BEAT = 60 / 119.44;

// C01 · back to front: the cel night on fire (stand, running ground, rail) · the hare · then the poster of the race,
// a printed sheet with a hole that opens from the hare: thread of fire, char, brown · flames that stand on its lip.
const POSTER = { T: 0.62 };
shot('C01', (g, t, sh, K, env) => {
    const q = Film.byId('B02'), { k } = K, still = K.once2('poster', () => { const c = K.cv(1600 * k, 900 * k), p = c.getContext('2d'); p.setTransform(k, 0, 0, k, 0, 0); Film.shot(p, q, q.a + POSTER.T, env); return c; });
    const box = { x: 0, y: 0, w: 1600, h: 900 }, H0 = [1440, 222], B = K.once2('burn', () => K.burnField(box, 0.5, [[H0[0], H0[1], -0.05, 640], [420, 700, 0.62, 900], [760, 120, 0.72, 1000], [1240, 820, 0.7, 900], [60, 250, 0.9, 900]], 'poster', 0.34, 0.006)), fl = K.once2('burnf', () => K.burnFlames(B, 230, 'pf', { h: 150, w: 44, life: 0.42 }));
    // the camera lets the hare come in to the middle and catches up with it
    const u = E.inOut(E.seg(t, 0.25, 1.7)), z = K.mix(1.07, 1.9, u), hx = K.mix(H0[0], 960, u), hy = K.mix(H0[1], 400, u), V = 900, X = (s) => 300 - V * s, S = K.mix(1, 1.12, u), RY = K.mix(560, 716, u);
    g.save(); g.translate(0, K.mix(-70, 0, u));
    K.put(g, K.sky(), 30 - 20 * t, 0); K.frieze(g, [K.friezeBack[1]()], X(t)); K.friezeFire(g, 'c01-in', 'in', t, X, () => 1, { up: 1.25 }); K.frieze(g, [K.friezeFront[1]()], X(t)); K.friezeFire(g, 'c01-roof', 'roof', t, X, () => 1, { up: 1.35, r: 40, halo: 0.6 });
    K.floorRun(g, 6 + 5 * t, K.FLOOR()); g.fillStyle = '#20101f'; g.fillRect(0, 900, 1600, 120); K.floorWash(g, 'multiply', 0, 0, 1600, 0, [[0, '#ffd2a8'], [1, '#e09a94']]); K.friezeFire(g, 'c01-foot', 'foot', t, X, () => 1, { box: { x: -60, y: 540, w: 1720, h: 120 }, up: 1.3, r: 12 }); K.glow(g, hx - 80, RY + 40, 560, '#ff9a3c', 0.8, 'screen', 0.24);
    g.restore();
    for (let n = 0; n < 12; n++) { const x = K.wrap(200 + n * 220 - V * 1.4 * t, 12 * 220) - 300; g.fillStyle = '#2a1020'; g.fillRect(x - 9, RY, 18, 74); g.fillStyle = '#ff9a35'; g.fillRect(x - 9, RY, 4, 74); } g.fillStyle = '#1a0f26'; g.fillRect(0, RY - 12, 1600, 26); g.fillStyle = '#e8722c'; g.fillRect(0, RY - 11, 1600, 9); g.fillStyle = '#ffc870'; g.fillRect(0, RY - 11, 1600, 3);
    K.hareBig(g, hx, hy, z, t, { arm: RY - hy - 22 * z - 10, rot: K.mix(-0.17, -0.05, u) });
    K.sparks(g, t * 2.4);
    if (t < 1.75) {
        const P = Motion.layer(env, 'c1-poster', (p) => {
            p.drawImage(still, 0, 0, 1600, 900);
            // paper: warmed by what is behind it; the heat runs ahead of the hole
            K.wash(p, 'multiply', 0, 0, 1600, 0, [[0, '#fff0d8'], [1, '#ffd9ae']], 0.6 + 0.4 * E.seg(t, 0, 0.5)); K.glow(p, H0[0], H0[1], 260 + 900 * t, '#ff7a24', 0.55, 'overlay'); if (t < 0.25) { p.globalAlpha = 0.75 * (1 - t / 0.25); p.fillStyle = '#ff8a2a'; p.fillRect(0, 0, 1600, 900); p.globalAlpha = 1; }
            K.burnThrough(p, B, t, { z: 1.5 });
        });
        g.save(); g.globalAlpha = 0.5; g.filter = `blur(${10 * k}px) brightness(0)`; g.drawImage(P, 10, 16, 1600, 900); g.restore();
        Motion.drawLayer(g, env, P); K.flames(g, 'c01-lip', t, { x: -60, y: -60, w: 1720, h: 1020 }, fl(K.on2(t)), { soft: 1.3, deep: 8, r: 26, halo: 0.7 });
    }
    K.nearSparks(g, t * 2);
});

// C02 · one: back to front: sky and burning stand at the left · the shed of the boxes · inside 1, the puppy in the jacket ·
// the gate · she · its hinges' sparks · dust. two (last two beats): fire · the jacket · fire in front of it.
const RAIL = 0.93;   // C02: how high on the gate the rail is that she bites
shot('C02', (g, t, sh, K, env) => {
    const b = t / BEAT, { put, cel2, mix, smooth, k } = K;
    if (b < 4) {
        const slam = 1.72, hit = b > slam ? Math.exp(-(b - slam) * 3.2) : 0, tear = b > 1 ? Math.exp(-(b - 1) * 4) : 0, push = 1 + 0.05 * E.inOut(E.seg(b, 0, 4));
        g.translate(960, 560); g.scale(push * 1.12, push * 1.12); g.translate(-900 - 10 * sin(t * 50) * tear, -530 - 13 * hit * cos(t * 44));
        put(g, K.sky(), 10 - 6 * t, 0); const fb = cel2('back', K.fireBack, t), fs = cel2('steps', K.fireSteps, t); Cel.halation(g, fb.canvas, fb.box, 60, 0.5); put(g, fb); put(g, K.standBack()); put(g, fs); put(g, K.standFront()); Cel.halation(g, fs.canvas, fs.box, 16, 0.5);
        put(g, K.ground()); K.wet(g, g.canvas, 0.2, t, { still: 1, a: 0.6 }); g.fillStyle = '#1c1024'; g.fillRect(-60, 930, 1720, 80); const v = cel2('verge', K.verge, t); put(g, v); put(g, K.rails());
        put(g, K.boxes()); K.plateNo(g, 990, 322, 1, '#c8161d'); K.plateNo(g, 1340, 322, 2, '#2c69b4');
        // the second box is shut
        K.gate(g, (u, w) => [1200 + 280 * u, 766 - 394 * w, 1], { rails: [0.02, 0.6, RAIL] });
        // the light of the fire, let in once the gate is gone
        const inside = E.seg(b, 1, 1.5); K.glow(g, 930, 700, 260, '#ff8a3a', 0.25 + 0.55 * inside, 'screen', 0.8);
        // the puppy: jacket on, off at beat 3
        const off = b >= 3, px = 985 + (off ? -14 * E.out(E.seg(b, 3, 3.5)) : 0), pn = off ? Cast.cycle(['pupWag1', 'pupStand', 'pupWag2', 'pupStand'], t, 12) : 'pupStand', ps = off ? Cast.dog('cel', pn, { k: 2.2 }) : K.mirrored(() => Cast.dog('cel', pn, { k: 2.2, number: 1, mirrored: 1 })), pk = 1.95;
        const wob = b < 1 ? 1.5 * sin(t * 40) : 0; g.save(); if (b < 3) { g.beginPath(); g.rect(850, 300, 280, 600); g.clip(); } Cast.shadow(g, ps, px, 762, pk, { lean: 0.6, lay: 0.18, color: '#12091c' }); Cast.put(g, ps, px + wob, 762, pk, { flip: 1, rot: b > 2 && b < 3 ? -0.10 * sin(PI * (b - 2)) : 0, ...(inside < 0.6 ? { mul: ['#8d7ab8', 0.55] } : {}) }); g.restore();
        // the gate: strains, breaks at the hinge on the beat, comes down flat in front
        const free = 1.4, sx = b < 1 ? 580 - 14 * E.in(E.seg(b, 0, 1)) + 5 * sin(t * 34) : 572 - 40 * E.out(E.seg(b, 1, free)), jaw = b < 1 ? [sx + 279, 400] : [sx + 273, 477];   // the gap between her jaws in pull1 and pull2
        const held = E.out(E.seg(b, 1, 1.12)), a0 = 0.40 * held, s0 = 1 + sin(a0) * 394 * RAIL * 0.0011, fall = E.in(E.seg(b, free, slam)), a = a0 + fall * 1.5, sk = ((jaw[0] - 960) / s0 + 110) / RAIL - 40 * fall;
        const P = (u, w) => { const h = 394 * w, d = Math.sin(a) * h, y = Math.cos(a) * h, s = 1 + d * 0.0011; const x = 850 + 280 * u + sk * w; return [960 + (x - 960) * s - 40 * fall, 766 - y * (a > 1.57 ? 0.25 : 1) + d * 0.34, s]; };
        const drawGate = () => { if (b > 1.1) { g.save(); g.globalAlpha = 0.5 * fall; g.fillStyle = '#0d0716'; const q = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)].map(([x, y]) => [x + 14, y + 16]); K.poly(g, q, '#0d0716'); g.restore(); } K.gate(g, P, { rails: [0.02, 0.6, RAIL] }); };
        if (b < free) drawGate();
        // she: pulls, it gives, she goes in to the puppy, comes up with the cloth
        const she = b < 1 ? ['pull1', sx, 770] : b < 2 ? ['pull2', sx, 772] : b < 3 ? [b < 2.3 ? 'stand' : 'bendLick1', mix(540, 690, E.inOut(E.seg(b, 1.9, 2.4))), 770] : ['proud', mix(690, 630, E.out(E.seg(b, 3, 3.6))), 770];
        const ss = Cast.dog('cel', she[0], { k: 2.2, ...(she[0] === 'stand' ? { head: { ear: 'back' } } : {}) }), sk2 = 1.95;
        Cast.shadow(g, ss, she[1], she[2], sk2, { lean: 0.6, lay: 0.18, color: '#12091c' });
        if (b >= 3) { const w = E.seg(b, 3, 3.9), m = [she[1] + 148 * sk2 - 8, she[2] - 226 * sk2]; g.save(); g.translate(m[0], m[1]); g.rotate(-1.1 + 1.5 * E.back(w) + 0.12 * sin(t * 16)); g.translate(0, 92); g.scale(0.98, 0.98); K.jacket(g, t); g.restore(); }
        Cast.put(g, ss, she[1], she[2], sk2);
        // the end of the rail, between her teeth: over the far lip, inside the near one
        if (b < free) { const [ax, ay, w] = P(0, RAIL); for (const [q, c] of [[14, '#150f20'], [8.7, '#3e3450'], [3.4, '#f0934a']]) { g.strokeStyle = c; g.lineWidth = q * w; g.lineCap = 'butt'; g.beginPath(); g.moveTo(ax - 26, ay); g.lineTo(ax + 24, ay); g.stroke(); }
            g.fillStyle = '#8371aa'; g.beginPath(); g.ellipse(ax - 28, ay - 1, 9, 9.5, 0, 0, TAU); g.fill(); g.strokeStyle = '#2a1730'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.ellipse(ax - 28, ay - 1, 9, 9.5, 0, -1.1, 1.1); g.stroke(); g.lineCap = 'butt'; }   // the corner of her lip, over the rail
        else drawGate();
        // sparks at the hinge as it goes; dust and mud where it lands
        if (b > 0.9 && b < 2.2) { const r = Motion.rng('hinge'), d = t - BEAT * 0.98; g.save(); g.globalCompositeOperation = 'lighter'; for (const [hx, hy] of [[1130, 470], [1130, 690]]) for (let i = 0; i < 46; i++) { const an = r() * TAU, v = 160 + 700 * r(), f = (s) => [hx + cos(an) * v * s, hy + sin(an) * v * s + 700 * s * s], A = f(max(0, d)), C = f(max(0, d - 0.04)); if (d < 0 || d > 0.2 + 0.35 * r()) continue; g.strokeStyle = r() < 0.5 ? '#ffe9a8' : '#ff9a3c'; g.lineWidth = 1 + 2.4 * r(); g.beginPath(); g.moveTo(...C); g.lineTo(...A); g.stroke(); } g.restore(); K.glow(g, 1130, 470, 240, '#ffd080', 0.9 * tear); }
        if (b > slam && b < 3.2) { const d = (b - slam) * BEAT, r = Motion.rng('dust2'); for (let i = 0; i < 40; i++) { const s = r() * 2 - 1, X0 = 930 + s * 300, up = 0.5 + r(), q = E.out(K.clamp(d / 0.7)), R = (16 + 44 * r()) * (0.4 + q), a2 = 1 - K.clamp(d / 0.72); if (a2 <= 0) continue; g.globalAlpha = 0.85 * a2; g.fillStyle = r() < 0.4 ? '#a8543a' : r() < 0.6 ? '#7a3a40' : '#4a2440'; g.beginPath(); g.ellipse(X0 + s * 190 * q, 846 - 90 * q * up * (1 - abs(s) * 0.5), R * 1.5, R, 0, 0, TAU); g.fill(); } g.globalAlpha = 1; }
        K.sparks(g, t * 1.3); put(g, K.nearGrass(), 0, 20); K.nearSparks(g, t);
        return;
    }
    // two: the red cloth goes into the fire
    const d = t - 4 * BEAT, u = E.seg(d, 0, 2 * BEAT), z = 3.3 - 0.9 * u;
    K.wash(g, 'source-over', 0, 0, 1600, 900, [[0, '#d8501c'], [0.45, '#7a1c30'], [1, '#160d24']]); K.glow(g, 260, 620, 900, '#ffb040', 0.7);
    const mkT = (seed, n, x0, x1, y, h, w) => K.mk(seed, n, (r, i) => ({ x: x0 + (x1 - x0) * (i + r()) / n, y: y + 30 * r(), h: h * (0.5 + 0.7 * r()), w: w * (0.6 + 0.8 * r()), lean: 0.1 + 0.35 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.9 + 0.6 * r(), lv: 2 })), FB = K.once2('c02fire', () => mkT('c02b', 16, -100, 1100, 960, 900, 260)), FF = K.once2('c02front', () => mkT('c02f', 14, -100, 1500, 960, 430, 170));
    K.flames(g, 'c02-back', t, { x: -80, y: -60, w: 1760, h: 1040 }, FB, { q: 0.4 * k, soft: 2.4, deep: 22, r: 60, halo: 0.6 });
    const jb = { x: -170, y: -160, w: 340, h: 340 }, JB = K.once2('jb', () => K.burnField(jb, 1.6, [[-150, 60, 0.18, 260], [-60, 150, 0.22, 230], [110, 130, 0.42, 260], [-90, -120, 0.4, 260]], 'jk', 0.22, 0.02)), jf = K.once2('jbf', () => K.burnFlames(JB, 90, 'jf', { h: 70, w: 24, life: 0.3 }));
    const c = K.cv(jb.w * z * k, jb.h * z * k), q = c.getContext('2d'); q.setTransform(z * k, 0, 0, z * k, -jb.x * z * k, -jb.y * z * k); K.jacket(q, K.on2(t)); K.burnThrough(q, JB, K.on2(d), { z: 1.1 });
    g.save(); g.translate(mix(1180, 700, E.out(u)), mix(520, 400, E.out(u)) + 30 * u * u); g.rotate(0.5 - 1.15 * E.out(u)); g.scale(z * (0.82 + 0.18 * cos(d * 5)), z); g.drawImage(c, jb.x, jb.y, jb.w, jb.h); K.flames(g, 'c02-jf', t, { x: -190, y: -230, w: 380, h: 420 }, jf(K.on2(d)), { k: k * 2.4, q: 1.6 * k, soft: 0.8, deep: 4, r: 10, halo: 0.7 }); g.restore();
    K.flames(g, 'c02-front', t, { x: -80, y: 420, w: 1760, h: 560 }, FF, { q: 0.5 * k, soft: 2, deep: 14, r: 40, halo: 0.5 });
    K.sparks(g, t * 2); K.nearSparks(g, t * 2);
});
// C03 · back to front: the night · smoke lit from the left · the stand, cold ahead of the hare and burning behind it ·
// pennants · the light that travels with the hare · the running ground · posts of its rail · the hare · a near post.
shot('C03', (g, t, sh, K) => {
    const V = 1055, HX = 900 + 40 * sin(t * 1.3) + 60 * E.inOut(E.seg(t, 0, 3)), HY = 452 + 7 * sin(t * 2.3), X = (s) => 120 - V * s, front = HX - 60;
    const age = (x) => K.clamp((front - x) / 520);
    K.put(g, K.sky(), 0, 0); K.wash(g, 'multiply', 700, 0, 1500, 0, [[0, '#ffffff'], [1, '#7a86b8']]);
    // the stand: cold, then on fire
    K.frieze(g, [K.friezeBack[1]()], X(t), 0, front + 50); K.frieze(g, [K.friezeBack[0](), K.friezeFront[0]()], X(t), front, 1600, 'l');
    { const e = K.burntEdge(front, X(t)); for (const [w, c] of [[17, '#2a0f1c'], [9, '#e2521a'], [3.5, '#ffe08a']]) { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); e.forEach((p, i) => { if (p[1] < 118) return; i && e[i - 1][1] >= 118 ? g.lineTo(p[0] - 3, p[1]) : g.moveTo(p[0] - 3, p[1]); }); g.stroke(); } }
    K.friezeFire(g, 'c03-in', 'in', t, X, age, { up: 1.25 });
    K.frieze(g, [K.friezeFront[1]()], X(t), 0, front - 6, 'r');
    K.friezeFire(g, 'c03-roof', 'roof', t, X, age, { up: 1.2, r: 40, halo: 0.6 });
    // the edge of the fire itself, where wood that was cold a moment ago goes up
    K.flames(g, 'c03-edge', t, { x: 380, y: -40, w: 700, h: 720 }, K.mk('edge', 40, (r, i) => { const u = i / 40, p = (r() + t * (1.3 + 0.8 * r())) % 1, y = 640 - 470 * u; return { x: front + 14 - 250 * p + 20 * r(), y: y + 20, h: (90 + 150 * r()) * sin(PI * K.clamp(p * 1.1, 0, 1)), w: 34 + 44 * r(), lean: -0.6 - 0.3 * r(), curl: r() < 0.7 ? -0.9 : 0.7, ph: r(), rate: 1 + 0.6 * r(), lv: 2 }; }), { soft: 1.5, deep: 9, r: 30, halo: 0.6 });
    for (let n = 0; n < 9; n++) { const x = 1150 + n * V * BEAT / 1 - V * t; if (x < -200 || x > 1750) continue; K.pennant(g, x, 126, 92, t, n % 2 ? ['#d8d2dc', '#8f8db4'] : ['#c9302c', '#7c1f3a'], K.clamp((front + 20 - x) / 300)); }
    // where the light of the hare falls on what is still cold
    K.glow(g, HX - 40, HY + 40, 620, '#ff7a24', 0.62); K.glow(g, HX - 240, HY, 460, '#ffb050', 0.4);
    K.floorRun(g, 3 + 5.2 * t, K.FLOOR()); K.floorWash(g, 'multiply', 0, 0, 1600, 0, [[0, '#ffd2a8'], [0.5, '#ffc29a'], [0.72, '#8a7ab0'], [1, '#4a4c86']]);
    K.glow(g, HX - 60, 700, 560, '#ff8a2c', 0.75, 'screen', 0.28);
    K.friezeFire(g, 'c03-foot', 'foot', t, X, age, { box: { x: -60, y: 540, w: 1720, h: 120 }, up: 1.3, r: 12 });
    // the rail of the hare: a tube on short stands, red hot behind it
    const RY = 742; for (let n = 0; n < 14; n++) { const x = K.wrap(200 + n * 240 - V * 1.55 * t, 14 * 240) - 400, h = x < HX - 60; g.fillStyle = h ? '#3a1420' : '#1d1c3c'; g.beginPath(); g.moveTo(x - 9, RY); g.lineTo(x + 9, RY); g.lineTo(x + 20, RY + 78); g.lineTo(x - 20, RY + 78); g.fill(); g.fillStyle = h ? '#ff9a35' : '#5d6596'; g.fillRect(x - 9, RY, 4, 78); }
    { const q = g.createLinearGradient(0, 0, 1600, 0); q.addColorStop(0, '#6a1c22'); q.addColorStop(0.3, '#c43c1c'); q.addColorStop(HX / 1600 - 0.06, '#ffc35a'); q.addColorStop(HX / 1600 + 0.03, '#ff9a3c'); q.addColorStop(HX / 1600 + 0.14, '#4a3e66'); q.addColorStop(1, '#2a2e58'); g.fillStyle = '#1a0f26'; g.fillRect(0, RY - 13, 1600, 28); g.fillStyle = q; g.fillRect(0, RY - 11, 1600, 11); g.globalAlpha = 0.55; g.fillRect(0, RY + 6, 1600, 4); g.globalAlpha = 1; }
    K.hareBig(g, HX, HY, 2.5, t, { arm: RY - HY - 58, rot: -0.05 + 0.02 * sin(t * 3) });
    // sparks torn off the wheel
    { const r = Motion.rng('wh' + floor(t * 12)); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const a = PI + 0.1 + 0.7 * r(), l = 60 + 330 * r() * r(), x = HX - 90, y = RY - 8, x1 = x + cos(a) * l, y1 = y + sin(a) * l + l * l * 0.0011; g.strokeStyle = r() < 0.5 ? 'rgba(255,226,150,.95)' : 'rgba(255,140,50,.85)'; g.lineWidth = 1.2 + 2.2 * r(); g.beginPath(); g.moveTo(K.mix(x, x1, 0.5), K.mix(y, y1, 0.5) - 6); g.lineTo(x1, y1); g.stroke(); } g.restore(); }
    K.sparks(g, t * 3);
    // a post close to the lens, once a bar
    for (const at of [0.9, 2.55]) { const x = 1900 - (t - at + 0.35) * 5200; if (x > -300 && x < 1900) { g.save(); g.filter = `blur(${7 * K.k}px)`; g.fillStyle = '#150b1c'; g.fillRect(x, -20, 130, 940); g.fillStyle = '#c4481f'; g.fillRect(x, -20, 26, 940); g.restore(); } }
});

// C05 · back to front: the night with its smoke · hills · the stand on fire, sliding out to the left until its end
// goes by · the hare on the far rail, its light · the wet ground with all of it upside down · she and the puppy ·
// tufts · white posts by the lens. Long and level: nothing in it jumps, only her drawings are on the beat.
shot('C05', (g, t, sh, K) => {
    const V = 5.2, fy = 752, kk = 1.95, x = 610 + 150 * E.inOut(E.seg(t, 0, 4)), X = (s) => 1760 - 330 * s - 2 * K.FRW, end = 1760 - 330 * t, bob = 3 * sin(t * 2.1);
    g.translate(0, bob);
    K.put(g, K.sky(), 40 - 26 * t, 0); K.glow(g, end - 900, 330, 900, '#e2541c', 0.5); K.put(g, K.far(), -14 * t, 0);
    K.frieze(g, [K.friezeBack[1]()], X(t), 0, end); K.friezeFire(g, 'c05-in', 'in', t, X, (x) => (x < 1690 - 330 * K.on2(t) ? 1 : 0), { up: 1.25 }); K.frieze(g, [K.friezeFront[1]()], X(t), 0, end + 8);
    // its last post, and what hangs from it
    { g.fillStyle = '#170b1a'; g.fillRect(end - 8, 118, 20, 530); g.fillStyle = '#ff9d38'; g.fillRect(end - 8, 160, 4, 480); K.poly(g, [[end, 124], [end + 58, 150], [end + 50, 160], [end, 150]], '#1d0f20'); K.poly(g, [[end, 562], [end + 40, 566], [end + 30, 650], [end, 650]], '#1b0d1d'); }
    K.friezeFire(g, 'c05-roof', 'roof', t, X, (x) => (x < 1700 - 330 * K.on2(t) ? 1 : 0), { up: 1.35, r: 46, halo: 0.6 });
    // the hare comes from behind on its rail and is gone
    const hu = E.seg(t, 1.05, 3.35), hx = -320 + 2500 * hu, ry = 668;
    K.floorRun(g, 2 + V * t, K.FLOOR()); K.floorWash(g, 'multiply', 0, 0, 1600, 0, [[0, '#ffdcb8'], [K.clamp(end / 1600 * 0.7, 0.05, 0.7), '#f4b49c'], [K.clamp(end / 1600 + 0.25, 0.3, 0.95), '#7d76b4'], [1, '#4c5596']]); K.floorWash(g, 'screen', 0, 640, 0, 800, [[0, '#d0521e', 0.55], [1, '#401028', 0]], K.clamp(end / 1300));
    const s = Cast.dog('cel', K.pose(t, 0, 1), { k: 2 }), hareAt = (q) => { if (hu > 0 && hu < 1) K.hareBig(q, hx, ry - 96, 0.95, t, { name: 'c05m', arm: 74, rot: -0.04, stretch: 0.9 }); };
    for (const m of [-1, 0, 1, 2, 3, 4, 5, 6, 7]) { const px = K.wrap(m * 230 - V * 150 * t, 9 * 230) - 230; g.fillStyle = '#1a0f20'; g.fillRect(px - 3, ry, 7, 20); g.fillStyle = '#e8762a'; g.fillRect(px - 3, ry, 2, 20); } g.fillStyle = '#1a0f20'; g.fillRect(0, ry - 5, 1600, 9); g.fillStyle = '#d8622a'; g.fillRect(0, ry - 5, K.clamp(end, 0, 1600), 2.5); g.fillStyle = '#6a6a9c'; g.fillRect(max(0, end), ry - 5, 1600, 2);
    if (hu > 0 && hu < 1) K.glow(g, hx - 40, ry + 26, 420, '#ff8a2c', 0.85, 'screen', 0.2);
    K.wet(g, g.canvas, 2 + V * t, t, { a: 0.8, sheet: 0.42, extra: (z) => { z.save(); z.translate(0, 2 * ry - bob); z.scale(1, -1); hareAt(z); z.restore(); z.save(); z.translate(0, 2 * fy + 6); z.scale(1, -1); Cast.put(z, s, x, fy, kk); z.restore(); } });
    hareAt(g);
    K.grassRun(g, V * t, 1.05, 9);
    Cast.shadow(g, s, x, fy, kk, { lean: 0.5, lay: 0.16, color: '#170d28', alpha: 0.6, blur: 1.5 });
    K.sparks(g, t * 1.6);
    const cool = K.clamp((x - end + 100) / 900); Cast.put(g, s, x, fy, kk, cool > 0.02 ? { mul: ['#a9a6dc', round(cool * 6) / 10] } : {});
    if (hu > 0 && hu < 1) { const d = K.clamp(1 - abs(hx - x) / 700); K.glow(g, x, 560, 420, '#ffa040', 0.35 * d); }
    K.paper(g, t * 1.5, [[x + 260, 520, 230, 190]]);
    K.grassRun(g, V * t, 0.85, 1.05);
    for (const at of [0.5, 2.0, 3.5]) { const px = 1900 - (t - at + 0.25) * 4200; if (px > -200 && px < 1800) { g.save(); g.filter = `blur(${6 * K.k}px)`; g.fillStyle = '#3d2f5c'; g.fillRect(px, 560, 64, 400); g.fillStyle = '#ffb050'; g.fillRect(px, 560, 12, 400); g.restore(); } }
    K.nearSparks(g, t * 1.6);
});

// C13 · back to front: the sky · the far drone and its beam · hills · flames over the roof · the stand (its roof comes
// down on «burn») · fence · running ground, wet · verge and rails · the pack · the cold beam · she with the puppy · mud.
shot('C13', (g, t, sh, K) => {
    const { cel2, put, mix, smooth, k } = K, V = 5.6, par = 34 - 24 * t, B = Song.at.burn1 - sh.a, b = t - B, hv = 3 * sin(t * 1.7), hit = b > 0 ? Math.exp(-b * 5) : 0;
    g.translate(800, 450); g.scale(1.02, 1.02); g.translate(-800, -450); if (b > 0) g.translate(10 * hit * sin(t * 60), 14 * hit * cos(t * 47));
    const D1 = [1400 - 40 * t, 92 + hv, 1.18], D2 = [1128, 66 - hv, 0.72], sw = 6 * sin(t * 0.9 - 0.9);
    put(g, K.sky(), par * 0.6, 0);
    const fb = cel2('back', K.fireBack, t), fs = cel2('steps', K.fireSteps, t);
    K.cone(g, [D2[0] - 6, D2[1] + 14], [540, 22 + sw], [640, 262 + sw], 0.34, t, 'b', K.skyCold(), 0, 4);
    put(g, K.far(), par * 0.8, 0);
    for (const [x, w, a] of [[40, 330, 0.95], [330, 300, 0.9], [600, 240, 0.8], [800, 170, 0.6]]) K.glow(g, x + par, K.roofY(x) + 20, w * 1.4, '#d64e1a', a * 0.8, 'source-over');
    g.save(); g.translate(par, 0);
    Cel.halation(g, fb.canvas, fb.box, 60, 0.5); put(g, fb); K.tower(g, -9.6, 46, 21, 0.60 + 0.02 * t, 't2', 0.3);
    put(g, K.standBack()); put(g, fs);
    // the roof: in bays, each hinged at the bay before it, going one after another
    const F = K.standFront(), cut = [-60, 90, 215, 335, 450, 560, 660, 760, 1000], roofLine = (x) => K.roofY(x) + 215;
    if (b <= 0) put(g, F); else {
        const src = F.canvas, bx = F.box, base = (x) => 540 + 0 * x;
        g.save(); g.beginPath(); g.moveTo(-60, roofLine(-60) - 6); g.lineTo(1000, roofLine(1000) - 60); g.lineTo(1000, 700); g.lineTo(-60, 700); g.closePath(); g.clip(); put(g, F); g.restore();
        for (let i = 0; i < 8; i++) { const x0 = cut[i], x1 = cut[i + 1], d = max(0, b - 0.05 * abs(i - 2)), fall = min(1, d * d * 3.4), dy = fall * (250 - i * 17), r = fall * [0.24, -0.2, 0.16, -0.26, 0.2, -0.14, 0.2, -0.1][i], cx = (x0 + x1) / 2, cy = roofLine(cx) - 90;
            g.save(); g.beginPath(); g.moveTo(-60, -40); g.lineTo(1000, -40); g.lineTo(1000, 620); g.lineTo(-60, 560); g.clip(); g.translate(cx, cy + dy); g.rotate(r); g.translate(-cx, -cy); g.beginPath(); g.moveTo(x0 - 4, 60); g.lineTo(x1 + 4, 60); g.lineTo(x1 + 4, roofLine(x1) - 6); g.lineTo(x0 - 4, roofLine(x0) - 6); g.clip(); put(g, F); g.restore(); }
    }
    Cel.halation(g, fs.canvas, fs.box, 16, 0.5); Cel.halation(g, fb.canvas, fb.box, 26, 0.35);
    // what the fall drives up: a wall of flame out of the bays, sparks in a sheet
    if (b > 0) {
        const up = (p) => { const u = K.clamp(b / 0.5 - 0.5 * p); return u <= 0 ? 0 : (1 - (1 - u) ** 3) * (1 - 0.35 * smooth(0.6, 1.4, b)); };
        const T = K.mk('burst', 34, (r, i, n) => { const x = -60 + (i + r()) / n * 900, h = up(r()); return { x, y: 560 - 0.02 * x, h: (260 + 330 * r()) * h * mix(1, 0.6, x / 900), w: (120 + 120 * r()) * mix(1, 0.6, x / 900), lean: 0.1 + 0.4 * r(), curl: r() < 0.6 ? 0.6 : -0.6, ph: r(), rate: 0.9 + 0.6 * r(), lv: 2 }; }).filter((q) => q.h > 20);
        if (T.length) K.flames(g, 'c13-burst', t, { x: -120, y: -60, w: 1160, h: 660 }, T, { soft: 2, deep: 18, q: 0.5 * k, r: 60, halo: 0.8, masses: [[(i) => { const P = [[-120, 640]]; for (let q = -120; q <= 760; q += 30) P.push([q, 560 - [250, 170, 90][i] * up(0.5 + 0.5 * K.noise(q * 0.01, 3)) * mix(1, 0.4, K.clamp(q / 760)) * (1 + 0.35 * K.noise(q * 0.016 + K.on2(t) * 1.7, i))]); P.push([800, 640]); return P; }, 2]] });
        const r = Motion.rng('spk13'); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 170; i++) { const x0 = -40 + 860 * r(), a = -PI / 2 + (r() - 0.42) * 1.5, v = 260 + 720 * r(), d = b - 0.12 * r(), sx = r(); if (d < 0) continue; const f = (q) => [x0 + cos(a) * v * q * (1 - 0.3 * q), 500 + sin(a) * v * q * (1 - 0.35 * q) + 260 * q * q], A = f(d), C = f(max(0, d - 0.045)); g.strokeStyle = sx < 0.5 ? 'rgba(255,224,150,.95)' : 'rgba(255,132,40,.85)'; g.lineWidth = 1 + 2.4 * sx * sx; g.beginPath(); g.moveTo(...C); g.lineTo(...A); g.stroke(); } g.restore();
        K.glow(g, 330, 420, 900, '#ffb85a', 0.75 * hit);
    }
    g.restore();
    put(g, K.fence(), par * 1.2, 0);
    K.floorRun(g, V * t, K.FLOOR()); K.floorWash(g, 'multiply', 0, 0, 1600, 0, [[0, '#ffd8b4'], [0.5, '#f0a890'], [0.75, '#8c78b0'], [1, '#6078b0']]); K.floorWash(g, 'screen', 0, 640, 0, 800, [[0, '#c8501e', 0.6], [1, '#401028', 0]], 1); if (hit) K.glow(g, 400, 660, 900, '#ffa040', 0.7 * hit, 'screen', 0.3);
    const x = 850 + 70 * E.inOut(E.seg(t, 0, 3)), fy = 804, HK = 2.5, s = Cast.dog('cel', K.pose(t, 0, 1), { k: 3 });
    K.wet(g, g.canvas, V * t, t, { a: 0.85, extra: (z) => { z.translate(0, 2 * fy + 4); z.scale(1, -1); Cast.put(z, s, x, fy, HK); } });
    { const v = cel2('verge', K.verge, t); g.save(); g.translate(par, 0); Cel.halation(g, v.canvas, v.box, 9, 0.5); put(g, v); put(g, K.rails()); K.hare(g, t * 1.6 - 1); g.restore(); }
    K.grassRun(g, V * t, 1.5, 9);
    // the pack: dark against the fire, each at its own moment of the stride
    const P = [[610, 692, 0.2, 'fawn'], [330, 696, 0.55, 'red'], [470, 714, 0.8, 'brindle'], [215, 730, 0.42, 'blue'], [70, 764, 0.66, 'black']];
    for (const [px, y, lag, coat] of P) K.runner(g, t, { x: px + 46 * t + 16 * sin(t * 1.3 + lag * 9), y, lag, coat, k: K.kAt(y) * 1.12, mul: ['#e8a48c', 0.3] });
    // cold light ahead of her
    K.cone(g, [D1[0] + 2, D1[1] + 22], [1240 + 60 * t + sw, 716], [1550 + 60 * t + sw, 706], 0.8, t, 'a'); for (const [op, al] of [['overlay', 0.9], ['screen', 0.5]]) K.glow(g, 1395 + 60 * t + sw, 716, 230, '#c8f0fc', al, op, 0.11);
    K.drone(g, D2[0], D2[1], D2[2], -0.08, t, 1.15); K.flare(g, D2[0] - 8, D2[1] + 13, 70, 0.9); K.drone(g, D1[0], D1[1], D1[2], 0.07, t, -0.12); K.flare(g, D1[0] + 2, D1[1] + 23, 120, 1);
    K.grassRun(g, V * t, 1.12, 1.5); K.sparks(g, t * 1.5); K.paper(g, t * 1.4, [[x + 430, 400, 300, 260], [905, 170, 85, 80]]);
    Cast.shadow(g, s, x, fy, HK, { lean: 0.55, lay: 0.2, color: '#170d28', alpha: 0.7, blur: 1.5 }); Cast.put(g, s, x, fy, HK);
    K.kick(g, t, x, fy, HK);
    K.grassRun(g, V * t, 0.85, 1.12); K.nearSparks(g, t * 1.5);
});
// C04 · back to front: fire far off, out of focus · the people's shoes, two rows, all going left · their mirrors in the wet ·
// what they drop · her legs, big, going right · mud · grass and embers against the lens.
shot('C04', (g, t, sh, K, env) => {
    const b = t / BEAT, { put, mix, k } = K, H = 330, R = Motion.rng('c04');
    const thud = b > 1.93 ? Math.exp(-((b - 1.93) % 1) * 5) * (b < 3.5 ? 1 : 0.4) : 0; g.translate(800, 450); g.scale(1.03 + 0.012 * thud, 1.03 + 0.012 * thud); g.translate(-800, -450 + 9 * thud * cos(t * 60));
    // far: the burning stand as soft masses
    K.wash(g, 'source-over', 0, 0, 0, H + 40, [[0, '#3a1230'], [0.45, '#8c2a28'], [0.85, '#e8782c'], [1, '#ffb648']]);
    K.flames(g, 'c04-far', t, { x: -60, y: -80, w: 1720, h: 440 }, K.once2('c04far', () => K.mk('c04far', 26, (r, i) => ({ x: -60 + 1720 * (i + r()) / 26, y: H + 20, h: 190 + 260 * r(), w: 90 + 90 * r(), lean: 0.1 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.7 + 0.5 * r(), lv: 2 }))), { q: 0.25 * k, soft: 3, deep: 26, r: 40, halo: 0.6 });
    // the ground from a dog's height: painted for this shot
    put(g, K.soil()); K.glow(g, 760, H + 20, 900, '#ff8a34', 0.75, 'screen', 0.2);
    // the people: rows of shoes, each row its own size and speed; they run left
    const row = (seed, n, y, z, v, list, mul) => { const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const span = n * 560 * z, x0 = i * span / n + 150 * z * r(), ph = Math.floor(r() * 6), kind = list[Math.floor(r() * list.length)], x = K.wrap(x0 - v * t, span) - 300 * z, up = r();
            for (const leg of [0, 1]) { const fr = (Math.floor(t * 12) + ph + leg * 3) % 6, s = Cast.dog('cel', `walkShoe${fr + 1}`, { k: 2 }), xx = x + (leg ? 46 : 0) * z; Cast.shadow(g, s, xx, y, z, { lean: -0.5, lay: 0.1, color: '#180812', alpha: 0.7 }); Cast.put(g, s, xx, y + (leg ? 0 : -5 * z), z, { flip: 1, ...(mul ? { mul } : {}), ...(kind ? { tint: kind } : {}) }); } } };
    const KINDS = [0, ['#b0703a', 0.34], ['#d8b890', 0.22], ['#8a2f3a', 0.3]];
    row('c04a', 5, H + 60, 1.24, 900, KINDS, ['#7a3a5e', 0.6]); row('c04b', 3, H + 168, 1.72, 1350, KINDS, ['#c07a80', 0.3]);
    // what falls: slips on the wind, a glass rolling, a hat that lands on the first beat
    K.glasses(g, 1220, H + 262, 1.2, -0.08); { const u = E.seg(b, 0, 1), hop = abs(cos(u * PI * 1.5)) * (1 - u) * 190; K.hat(g, mix(700, 520, E.out(u)), H + 262 - hop, 1.35, -0.5 * (1 - u) * cos(u * 9)); }
    for (let i = 0; i < 26; i++) { const x0 = R() * 1900, y0 = H + 40 + 500 * R() ** 1.4, z = 0.5 + (y0 - H) / 300, a = R() * TAU, fly = R() < 0.45, x = fly ? K.wrap(x0 - (300 + 300 * R()) * t, 1900) - 150 : x0 - 150, y = fly ? y0 - 120 * z * abs(sin(t * 3 + a)) : y0; g.save(); g.translate(x, y); g.rotate(a + (fly ? t * 5 : 0)); g.scale(z, z * (fly ? 0.3 + 0.7 * abs(cos(t * 7 + a)) : 0.4)); g.fillStyle = '#5a2c3a'; g.fillRect(-9, -11, 20, 25); g.fillStyle = i % 3 ? '#f0d2ac' : '#ffb45e'; g.fillRect(-10, -13, 20, 25); g.fillStyle = '#b08a80'; for (let j = 0; j < 4; j++) g.fillRect(-7, -9 + j * 5, 14 - (j % 2) * 5, 1.7); g.restore(); }
    // she: one great pass, legs and chest; the forepaws come down on the second beat
    const HX = (s) => 1700 * (s - 2 * BEAT) - 30, zz = 5.5, gy = 846, s = Cast.dog('cel', K.pose(t, C04.lag, 1), { k: 5.5 });   // the puppy hangs from her mouth, as in C05
    if (b > 0.9) { Cast.shadow(g, s, HX(t), gy, zz, { lean: 0.5, lay: 0.1, color: '#12060f', alpha: 0.85 }); Cast.put(g, s, HX(t), gy, zz); K.kick(g, t, HX(t), gy, zz, 0.6); }
    // splash where the paws land
    if (b > 2.03) { const d = t - 2.03 * BEAT, r = Motion.rng('splash'), px = C04.paw; for (let i = 0; i < 70; i++) { const an = -PI * (0.06 + 0.88 * r()), v = 260 + 900 * r(), x = px + cos(an) * v * d + 40 * (r() - 0.5), y = gy + sin(an) * v * d * 0.9 + 1300 * d * d; if (y > gy + 20) continue; const z = (3 + 13 * r() ** 2) * (1 - 0.4 * d); g.fillStyle = r() < 0.35 ? '#ffb04a' : r() < 0.5 ? '#6a2c34' : '#2a1020'; g.beginPath(); g.ellipse(x, y, z, z * 0.7, an, 0, TAU); g.fill(); } const w = E.out(K.clamp(d / 0.5)); g.save(); g.globalAlpha = (1 - w); g.strokeStyle = '#ffc06a'; g.lineWidth = 7 * (1 - w) + 1; g.beginPath(); g.ellipse(px, gy + 6, 60 + 260 * w, 10 + 34 * w, 0, 0, TAU); g.stroke(); g.restore(); }
    put(g, K.nearGrass(), -60, 26); K.sparks(g, t * 1.5); K.nearSparks(g, t * 1.5);
});
const C04 = { lag: 0, paw: 830 };

// C08 · back to front: night, the stand burning far behind as soft discs · smoke · the sleeve and hand · the glass and its
// light · the call going out as thin rings · ash between us and it. The thumb goes down on the second beat.
shot('C08', (g, t, sh, K, env) => {
    const b = t / BEAT, { mix, k } = K, press = b > 1.9 ? 1 : 0, fl = b > 1.98 ? Math.exp(-(b - 1.98) * 3) : 0, z = 12.4 + 0.35 * t;
    K.wash(g, 'source-over', 0, 0, 1600, 900, [[0, '#120b22'], [0.55, '#1f1030'], [1, '#180c22']]); K.glow(g, 150, 560, 1000, '#c2401e', 0.75, 'screen', 0.7);
    { const r = Motion.rng('bokeh'); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 84; i++) { const u = r() ** 1.5, x = 1500 * u - 90 - 30 * t * (0.5 + r()), y = 690 - 560 * r() * (1 - 0.7 * u) - 34 * t * r(), R = 30 + 74 * r(), fk = 0.6 + 0.4 * sin(t * (6 + 9 * r()) + i); g.globalAlpha = (0.22 + 0.42 * r()) * fk * (1 - 0.72 * u); g.fillStyle = ['#ff8a2c', '#ffb84a', '#e2481e', '#ff6a2a'][i % 4]; g.beginPath(); g.arc(x, y, R, 0, TAU); g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#ffd890'; g.stroke(); } g.restore(); }
    { const r = Motion.rng('c08smoke'); for (let i = 0; i < 18; i++) { const x = K.wrap(1900 * r() + 70 * t, 1900) - 150, y = 60 + 330 * r(), R = 180 + 200 * r(); const q = g.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, 'rgba(24,13,34,0.6)'); q.addColorStop(1, 'rgba(24,13,34,0)'); g.fillStyle = q; g.fillRect(x - R, y - R, 2 * R, 2 * R); } }
    const cold = { light: [-0.2, 0.62, 0.72], tones: press ? [[0.96, 1.06, 1.16], [0.50, 0.46, 0.74], [0.26, 0.20, 0.42]] : [[0.80, 0.86, 1.0], [0.42, 0.36, 0.64], [0.22, 0.16, 0.36]] }, s = Cast.dog('cel', 'handPhone', { k: 12, pose: { rings: 4, press }, ...cold }), X = 640 + 6 * sin(t * 2.2) - 14 * t, Y = 440 + 7 * sin(t * 1.7 + 1) + 10 * fl, rot = -0.13 + 0.012 * sin(t * 2.6) + 0.02 * fl;
    const GL = Galga.D.handPhone({ rings: 4, press }).parts.filter((p) => p.n === 'screen').map((p) => p.p), out = b > 1.98 ? [0, 1].map((i) => b - 1.98 - i) : [];
    const HB = [-40, -30, 230, 95], HQ = 12.6 * k, H = K.once2('c08hand' + press, () => { const c = K.cv(HB[2] * HQ, HB[3] * HQ), p = c.getContext('2d'); p.setTransform(HQ, 0, 0, HQ, -HB[0] * HQ, -HB[1] * HQ);
        Cast.put(p, s, 0, 0, 1); p.save(); p.globalCompositeOperation = 'source-atop';
        const n = p.createLinearGradient(-10, 0, 80, 0); n.addColorStop(0, 'rgba(14,8,34,0)'); n.addColorStop(1, 'rgba(12,7,28,0.72)'); p.fillStyle = n; p.fillRect(-60, -60, 260, 130);
        // soot: rubbed on, along the fingers and over the cuff
        const r = Motion.rng('soot'); p.filter = `blur(${5 * k}px)`; for (let i = 0; i < 34; i++) { const a = i < 24, x = a ? -24 + 54 * r() : 24 + 22 * r(), y = a ? 9 + 20 * r() : 8 + 22 * r(); p.globalAlpha = 0.28 + 0.3 * r(); p.fillStyle = '#1a0c1c'; p.beginPath(); p.ellipse(x, y, 2.5 + 5 * r(), 0.7 + 1.3 * r(), 0.5 + 0.5 * r(), 0, TAU); p.fill(); } p.filter = 'none';
        // fire on the edge turned to it
        p.globalAlpha = 1; const w = p.createRadialGradient(-34, 20, 2, -34, 20, 17); w.addColorStop(0, 'rgba(255,120,40,0.75)'); w.addColorStop(1, 'rgba(255,120,40,0)'); p.fillStyle = w; p.fillRect(-60, -10, 60, 60);
        p.restore(); return c;
    });
    g.save(); g.translate(X, Y); g.rotate(rot); g.scale(z, z); g.drawImage(H, HB[0], HB[1], HB[2], HB[3]); g.restore();
    g.save(); g.translate(X, Y); g.rotate(rot); g.scale(z, z);
    // the glass: a map with nothing written on it: an oval, eight sparks; a red ring that turns white when it is pressed
    g.save(); g.beginPath(); for (const P of GL) Galga.closed(g, P); g.clip(); g.transform(0.93, 0.37, -0.30, 0.95, 0, 2); if (!press) { g.fillStyle = '#0b2438'; g.fillRect(-30, -30, 60, 60); K.poly(g, [[-20, -30], [-4, -30], [12, 30], [-6, 30]], '#113549');
        g.strokeStyle = '#8fe6ff'; g.lineWidth = 0.5; for (const [a, c] of [[8.2, 5.2], [5.6, 2.9]]) { g.beginPath(); g.ellipse(-0.6, 5.4, a, c, 0, 0, TAU); g.stroke(); } for (let i = 0; i < 8; i++) { const a = -0.2 - i * 0.3 + t * 1.1; g.fillStyle = i ? '#ffb84a' : '#ffffff'; g.beginPath(); g.arc(-0.6 + 6.9 * cos(a), 5.4 + 4.05 * sin(a), 0.6, 0, TAU); g.fill(); }
        g.globalAlpha = 0.6 + 0.4 * cos(b * TAU); g.fillStyle = '#ff3226'; g.beginPath(); g.arc(-3.4, -5.6, 2.3, 0, TAU); g.fill(); g.globalAlpha = 1; g.strokeStyle = '#ffd0c0'; g.lineWidth = 0.42; g.beginPath(); g.arc(-3.4, -5.6, 3.1, 0, TAU); g.stroke(); }
    else { g.strokeStyle = '#5fb6cc'; g.lineWidth = 0.5; for (const [a, c] of [[8.2, 5.2], [5.6, 2.9]]) { g.beginPath(); g.ellipse(-0.6, 5.4, a, c, 0, 0, TAU); g.stroke(); } g.strokeStyle = '#ffffff'; for (const u of out) if (u > 0 && u < 0.9) { g.lineWidth = 1.6 * (1 - u); g.beginPath(); g.arc(-3.4, -5.6, 3 + 26 * u, 0, TAU); g.stroke(); } }
    g.restore();
    g.globalCompositeOperation = 'screen'; for (const u of out) if (u > 0) { const q = u / 2.1; for (const [d, a] of [[0, 1], [0.05, 0.5]]) { const R = 8 + 150 * (E.out(K.clamp(q)) - d); if (R < 8) continue; g.globalAlpha = 0.75 * a * (1 - K.clamp(q)) ** 1.3; g.strokeStyle = '#bfeaff'; g.lineWidth = 0.5; g.beginPath(); g.ellipse(-2, -4 - R * 0.10, R, R * 0.44, 0, 0, TAU); g.stroke(); } }
    g.restore();
    const lit = press ? 0.6 + 0.5 * fl : 0.42; K.glow(g, X + 30, Y - 60, 480 + 260 * fl, press ? '#d8f4ff' : '#5ab8e8', lit * 0.75, 'screen', 0.8); if (fl > 0.02) K.glow(g, X + 30, Y - 20, 1500, '#c8ecff', 0.5 * fl);
    // ash: big soft flakes near, small sharp ones about the hand, all coming down at their own speed
    const r = Motion.rng('ash8'); for (let i = 0; i < 96; i++) { const near = i > 84, v = (near ? 230 : 70 + 70 * r()), x = K.wrap(1700 * r() - 40 * t + 18 * sin(t * 2 + i), 1700) - 50, y = K.wrap(1000 * r() + v * t, 1000) - 50, R = near ? 13 + 16 * r() : 2.4 + 6 * r() ** 2, a = r() * TAU + t * (r() - 0.5) * 4, warm = r() < 0.16; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = near ? 0.4 : 0.92; g.fillStyle = warm ? '#ff9a4a' : near ? '#4a3a58' : ['#cfc6d8', '#8f86a4', '#6a5f80'][i % 3]; g.beginPath(); Galga.closed(g, [[-R, -0.3 * R], [-0.2 * R, -0.7 * R], [0.8 * R, -0.4 * R], [R, 0.3 * R], [0.1 * R, 0.6 * R], [-0.8 * R, 0.5 * R]]); g.fill(); g.restore(); }
});
// The dogs of the pack, the same five as in the trap (2 black, 3 brindle, 4 blue, 5 fawn, 6 red), out of their jackets since C11.
const PACK = { 2: { coat: 'black' }, 3: { coat: 'brindle' }, 4: { coat: 'blue' }, 5: { coat: 'fawn' }, 6: { coat: 'red' } };

// two lights of the hiding place: what is there in the dark, and what the beam makes of it
const UNLIT = { coat: ['#312f52', '#1d1b38', '#121026'], cap: ['#2a2140', '#1a142e', '#100c1f'], far: ['#1f1d3a', '#15132b', '#0e0c1e'], farCap: ['#1b1630', '#120e22', '#0c0918'], rim: '#4d5288', rimCap: '#46406e', ink: '#06050f', fold: '#0d0b1c', nose: '#07060f' };
const MOON = { coat: ['#eef4ff', '#7f8ecb', '#40467e'], cap: ['#a98a8e', '#5c5688', '#36335e'], far: ['#8d9bd0', '#545c96', '#323668'], farCap: ['#6e6484', '#45416c', '#2c2a50'], rim: '#ffffff', rimCap: '#f4f8ff', ink: '#14122c', fold: '#4a4a80', nose: '#17142c' };

// C14 · back to front: the far side of the hiding place (light leaking under the boards) · the pack lying in a heap ·
// she · the puppy, nearest, against her chest · the dust that the light finds · the boards over them, nearest, black.
// The light is on the far side and moves; it falls through the gaps in slanted blades and finds one eye after another.
shot('C14', (g, t, sh, K, env) => {
    const b = t / BEAT, { mix, k } = K, push = 1 + 0.045 * E.inOut(t / sh.len), br = 0.5 - 0.5 * cos(b * PI);   // breath: one every two bars... beats
    g.translate(800, 520); g.scale(push, push); g.translate(-800, -520);
    // x, feet, size, who, facing left, breath. Only what shows matters: a head with its eye for each, two at the left of her, two at the right
    const FY = 742, dogs = [[446, 660, 1.7, 5, 1, 0.7], [1672, 622, 1.5, 3, 1, 0.3], [396, 758, 2.3, 2, 1, 0.45], [1640, 700, 1.95, 4, 1, 0.1]];
    const heap = (p, light) => {
        const tone = light ? { pal: MOON, light: [0.3, -0.86, 0.4], rim: [0.2, -1] } : { pal: UNLIT, light: [0.3, -0.86, 0.4], rim: [0.2, -1] }, m = light ? { mul: ['#b9d2ff', 0.55] } : { mul: ['#8f8fd0', 0.5] }, theirs = light ? tone : { ...tone, pal: { ...UNLIT, rim: '#a9b4f4', rimCap: '#a9b4f4' } }, mj = light ? m : { mul: ['#7a7cb8', 0.45] };
        for (const [x, y, z, who, flip, lag] of dogs) { const s = Cast.dog('cel', 'lieFlat', { k: 2.4, ...PACK[who], ...theirs }), sd = flip ? -1 : 1; if (!light) Cast.shadow(p, s, x, y, z, { flip, lean: 0.2, lay: 0.08, color: '#04030a', alpha: 0.8 }); p.save(); p.translate(x, y); p.scale(1, 1 + 0.010 * sin((b / 2 + lag) * TAU)); Cast.put(p, s, 0, 0, z, { flip, ...(who === 2 && !light ? { mul: ['#b4b8f0', 0.3] } : mj) }); p.restore();
            // the eye: open, wet, with the light of the gaps in it
            if (!light) { const ex = x + sd * 114.5 * z, ey = y - 36.5 * z; p.fillStyle = '#e08a2e'; p.beginPath(); p.ellipse(ex, ey, 3.1 * z, 2.2 * z, 0.2 * sd, 0, TAU); p.fill(); p.fillStyle = '#07060f'; p.beginPath(); p.arc(ex, ey, 1.7 * z, 0, TAU); p.fill(); p.fillStyle = '#f4f8ff'; p.beginPath(); p.arc(ex - 1.0 * z, ey - 0.9 * z, 0.75 * z, 0, TAU); p.fill(); } }
        const s = Cast.dog('cel', 'lieFlat', { k: 3.2, ...tone }), q = Cast.dog('cel', 'pupFlat', { k: 3.2, ...tone }), px = 836, py = FY + 92, pz = 2.75; if (!light) Cast.shadow(p, s, 800, FY + 34, 3.1, { lean: 0.2, lay: 0.07, color: '#04030a', alpha: 0.85 });
        p.save(); p.translate(800, FY + 34); p.scale(1, 1 + 0.012 * sin(b / 2 * TAU)); Cast.put(p, s, 0, 0, 3.1, m); p.restore();
        // the puppy: nearer than she is, against her chest, its head under her neck; her muzzle stays clear. A dark edge parts white from white
        Cast.shadow(p, q, px, py - 3, pz * 1.035, { lean: 0, lay: -1.03, color: '#05040c', alpha: 0.85, blur: 5 }); if (!light) Cast.shadow(p, q, px, py, pz, { lean: 0.2, lay: 0.10, color: '#04030a', alpha: 0.85 }); Cast.put(p, q, px, py, pz, light ? m : { mul: ['#b4b4ea', 0.5] });
    };
    // the hole: earth, the lit crack at the far side
    K.wash(g, 'source-over', 0, 0, 0, 900, [[0, '#07060f'], [0.6, '#0c0a18'], [1, '#141024']]);
    const sweep = 1500 * (t / sh.len) - 250;   // where the light is behind the wall
    for (let i = 0; i < 9; i++) { const x = 40 + i * 190, w = 172; K.poly(g, [[x, 360], [x + w, 352], [x + w, 640], [x, 640]], i % 2 ? '#0d0b1a' : '#100d1f'); const a = Math.exp(-(((x + w - sweep) / 330) ** 2)); g.fillStyle = K.css([mix(30, 206, a), mix(30, 232, a), mix(54, 255, a)]); g.fillRect(x + w, 352, 6 + 9 * a, 290); }
    { const a = g.createLinearGradient(0, 630, 0, 668); a.addColorStop(0, 'rgba(190,222,255,0.0)'); a.addColorStop(0.4, 'rgba(190,222,255,0.55)'); a.addColorStop(1, 'rgba(190,222,255,0)'); g.fillStyle = a; g.fillRect(-60, 630, 1720, 38); }
    K.put(g, K.lair());
    heap(g, 0);
    // the blades of light: planes through the gaps, all leaning from where the beam is
    const gaps = [90, 330, 560, 800, 1035, 1275, 1500], tilt = mix(0.62, -0.5, E.inOut(t / sh.len)), blade = (p, x, W) => { const y0 = 250, h = 700; p.moveTo(x, y0); p.lineTo(x + W, y0); p.lineTo(x + W * 1.5 + tilt * h, y0 + h); p.lineTo(x - W * 0.3 + tilt * h, y0 + h); p.closePath(); }, strong = (x) => Math.exp(-(((x + tilt * 380 - sweep) / 470) ** 2));
    const lit = Motion.layer(env, 'c14-lit', (p) => { K.put(p, K.lairLit()); heap(p, 1); p.globalCompositeOperation = 'destination-in'; const m = Motion.layer(env, 'c14-mask', (q) => { gaps.forEach((x, i) => { q.globalAlpha = K.clamp(strong(x) * 1.15); q.beginPath(); blade(q, x, 38 + (i * 37) % 26); q.fillStyle = '#fff'; q.fill(); }); }); p.setTransform(1, 0, 0, 1, 0, 0); p.drawImage(m, 0, 0); });
    Motion.drawLayer(g, env, lit);
    // the air in the blades, and the dust that hangs there
    g.save(); g.globalCompositeOperation = 'screen'; gaps.forEach((x, i) => { const a = strong(x); if (a < 0.02) return; const q = g.createLinearGradient(0, 250, 0, 900); q.addColorStop(0, `rgba(170,208,255,${0.46 * a})`); q.addColorStop(1, `rgba(120,150,230,${0.10 * a})`); g.fillStyle = q; g.beginPath(); blade(g, x, 38 + (i * 37) % 26); g.fill(); }); const r = Motion.rng('dust14'); for (let i = 0; i < 260; i++) { const x = 1700 * r() - 50 + 14 * sin(t * (0.5 + r()) + i), y = K.wrap(260 + 640 * r() + 14 * t * (0.5 + r()), 640) + 260, u = gaps.reduce((m, c) => { const q = (x - c - tilt * (y - 250)) / 50; return q > 0 && q < 1.1 ? max(m, strong(c)) : m; }, 0); if (u < 0.1) continue; g.globalAlpha = u * (0.4 + 0.6 * r()); g.fillStyle = '#e6f2ff'; g.beginPath(); g.arc(x, y, 0.8 + 2 * r() ** 3, 0, TAU); g.fill(); } g.restore();
    // the boards over them: nearest thing, moving a little against the rest
    g.save(); g.translate(-16 * (t / sh.len) + 8, 0); K.put(g, K.boards()); gaps.forEach((x, i) => { const W = 38 + (i * 37) % 26, a = strong(x); g.fillStyle = K.css([mix(18, 226, a), mix(20, 240, a), mix(38, 255, a)]); K.poly(g, [[x - 2, -20], [x + W, -20], [x + W, 250], [x, 250]], g.fillStyle); K.poly(g, [[x + W, -20], [x + W + 7, -20], [x + W + 7, 256], [x + W, 250]], K.css([mix(14, 110, a), mix(12, 126, a), mix(26, 170, a)])); }); g.restore();
});

// she and the pack at the boards: the last of the fire on the side of the face, night on the rest
const EMBER = { coat: ['#f6c9a0', '#6c5c98', '#3c3168'], cap: ['#d0703a', '#5e3154', '#3a2046'], far: ['#8d7aa8', '#4e4380', '#322a58'], farCap: ['#7a4650', '#4c2d4e', '#321f42'], rim: '#ffb64a', rimCap: '#ff9a35' };

// C15 · back to front: the night cooling, smoke; the light tower leaning with fire at its foot, seen in the gap · the fence of
// boards they hide behind · the heads in echelon, hers last and nearest · embers. Ears rise one by one on the beats.
shot('C15', (g, t, sh, K, env) => {
    const b = t / BEAT, { mix, k } = K; K.put(g, K.sky(), -40 - 10 * t, 0);
    g.save(); g.translate(1010, 640); g.scale(0.9, 0.9); g.translate(-1010, -640);
    const lean = 0.12 + 0.13 * E.in(t / sh.len) + 0.03 * E.out(E.seg(b, 2, 2.3)) + 0.004 * sin(t * 40) * Math.exp(-abs(b - 2.1) * 3);
    K.flames(g, 'c15-far', t, { x: 700, y: 180, w: 960, h: 520 }, K.once2('c15f', () => K.mk('c15f', 20, (r, i) => { const x = 760 + 820 * (i + r()) / 20, q = Math.exp(-(((x - 1180) / 170) ** 2)); return { x, y: 660, h: 70 + 90 * r() + 260 * q * (0.6 + 0.5 * r()), w: 50 + 60 * r(), lean: 0.1 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.9 + 0.5 * r(), lv: 2 }; })), { q: 0.6 * k, soft: 1.8, deep: 12, r: 44, halo: 0.7 });
    g.restore();
    K.leaning(g, 1130, 650, 0.70, lean, t);
    K.flames(g, 'c15-foot', t, { x: 1010, y: 380, w: 420, h: 300 }, K.once2('c15g', () => K.mk('c15g', 14, (r, i) => ({ x: 1080 + 240 * (i + r()) / 14, y: 656, h: 90 + 150 * r(), w: 36 + 30 * r(), lean: 0.1 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 1 + 0.5 * r(), lv: 2 }))), { soft: 1.4, deep: 9, r: 26, halo: 0.7 });
    K.put(g, K.screenBoards());
    // the light leaves them: a cold edge that goes off to the left in the first beat
    const gone = E.out(E.seg(b, 0, 1.2));
    const heads = [[3, 'brindle', 205, 470, 2.8, 1.0], [4, 'blue', 420, 505, 3.3, 1.5], [2, 'black', 650, 560, 4.0, 2.0], [0, 'white', 960, 640, 5.4, 3.0]];
    for (const [n, coat, x, y, z, at] of heads) { const up = b >= at, q = up ? Math.exp(-(b - at) * 4) : 0, s = Cast.dog('cel', 'stand', { k: 4.6, ...(n ? PACK[n] : {}), head: { ear: up ? 'prick' : 'back' }, light: [0.80, -0.44, 0.42], rim: [0.85, -0.5], pal: EMBER });
        Cast.put(g, s, x - 148 * z, y + 226 * z - 9 * q, z, { mul: ['#8a74b0', 0.4], ...(gone < 1 ? { tint: ['#bfe0ff', 0.3 * (1 - gone)] } : {}) }); }
    // the puppy, under her chin, its ears the last to rise
    { const up = b >= 3.5, q = up ? Math.exp(-(b - 3.5) * 4) : 0, p = Cast.dog('cel', 'pupStand', { k: 3.6, light: [0.80, -0.44, 0.42], rim: [0.85, -0.5], pal: EMBER }); Cast.put(g, p, 1275, 1016 - 8 * q, 3.3, { mul: ['#8a74b0', 0.4], ...(gone < 1 ? { tint: ['#bfe0ff', 0.3 * (1 - gone)] } : {}) }); }
    K.sparks(g, t); K.nearSparks(g, t);
});
// C16 · back to front: road and lamps in the pale night · the wall, with its hole · the tower coming down on it · dust ·
// flying brick · the pack from behind, running out through the hole, the last one nearest.
shot('C16', (g, t, sh, K, env) => {
    const T0 = Song.at.burn2 - Song.C0 - (sh.a - Song.C0), d = t - T0, { mix, k } = K, hit = d > 0 ? Math.exp(-d * 4.6) : 0;   // the word «burn» is the blow
    g.translate(800, 450); g.scale(1.05 + 0.05 * hit + 0.05 * E.in(E.seg(t, 0, T0)), 1.05 + 0.05 * hit + 0.05 * E.in(E.seg(t, 0, T0))); g.translate(-800 + 15 * hit * sin(t * 71), -450 + 20 * hit * cos(t * 58));
    K.put(g, K.sky(), 40 - 8 * t, -60);
    const open = d < 0 ? 0 : [0.5, 0.82, 1][min(2, floor(d * 12))];
    if (!open) K.put(g, K.wallP()); else { const H = K.breach(open); K.put(g, K.roadP()); K.glow(g, 1000, 560, 520, '#cfe0ff', 0.3, 'screen', 0.6);
        g.save(); g.beginPath(); H.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.closePath(); g.rect(1700, -100, -1800, 1100); g.clip('evenodd'); K.put(g, K.wallP()); g.restore(); }
    // the ground on this side, wet, and the fire's light that comes from behind us
    const gy = 660; g.save(); g.beginPath(); g.rect(-80, gy, 1760, 320); g.clip(); g.translate(0, gy - 641); g.fillStyle = '#20101f'; g.fillRect(-80, 640, 1760, 400); K.floorRun(g, 40, K.FLOOR()); g.restore(); K.below(g, gy, 'multiply', 0, 660, 0, 900, [[0, '#d8a090'], [1, '#8a5a74']]); if (open) { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.34 * K.clamp(d * 4); K.poly(g, [[740, gy], [1230, gy], [1520, 940], [420, 940]], '#a9c0ff'); g.restore(); K.breachCore(g, open); }
    K.glow(g, 240, 640, 900, '#ff7a2c', 0.32 + 0.12 * K.noise(K.on2(t) * 7, 1), 'screen', 0.7);
    // the tower: slow, then all at once; it hits, jumps and lies down
    const f = d < 0 ? 0.13 + 1.13 * (E.seg(t, 0, T0)) ** 2.6 : 1.26 + 0.17 * E.out(E.seg(d, 0, 0.22)) - 0.05 * sin(PI * K.clamp((d - 0.2) / 0.25));
    { const T = Motion.layer(env, 'c16-tower', (p) => K.leaning(p, 118, 712, 0.88, f, t, d < 0 ? 0.6 : 0.12)); g.save(); g.globalAlpha = 0.35; g.filter = `blur(${7 * k}px) brightness(0)`; g.drawImage(T, 26 + 60 * (1.5 - f), 34, 1600, 900); g.restore(); g.drawImage(T, 0, 0, 1600, 900); K.flames(g, 'c16-foot', t, { x: -60, y: 480, w: 420, h: 300 }, K.once2('c16f', () => K.mk('c16f', 12, (r, i) => ({ x: 20 + 200 * (i + r()) / 12, y: 724 + 14 * r(), h: 70 + 130 * r(), w: 34 + 30 * r(), lean: 0.1 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 1 + 0.5 * r(), lv: 2 }))), { soft: 1.4, deep: 9, r: 26, halo: 0.7 }); }
    // the pack goes out: she first, the puppy before her chest; each one smaller as it gets there
    // Each comes in from under the frame, back first, and gets whole only as it goes away: L is how far to the side it runs,
    // in units of the dog; z 4.7 is right under us (its back below the edge of the frame), 0.55 is in the breach.
    const run = (at, L, who) => { const u = (d - at) / 1.0; if (u < 0) return; const z = 4.7 / (1 + 7.5 * u), n = Cast.cycle(['away1', 'away2', 'away3', 'away2'], t + at, 12), s = Cast.dog('cel', n, { k: 2.6, ...(who ? PACK[who] : {}) }), leap = 34 * sin(PI * E.seg(u, 0.42, 0.9)), x = 985 + L * z, y = 474 + 340 * z; Cast.shadow(g, s, x, y, z, { lean: 0.5, lay: -0.28, color: '#0a0818', alpha: 0.6 }); Cast.put(g, s, x, y - leap, z, { mul: ['#8f86c8', 0.35] }); };
    // dust: two domes of it, the second one later and lower; it thins from the middle out as the night comes through
    if (d > 0) for (const [n, at, x, y, m, fade] of [[0, 0, 985, 650, 1.12, 0.62], [1, 0.05, 900, 690, 0.86, 0.5]]) { const q = E.out(K.clamp((d - at) / 0.75)), a = 1 - K.clamp((d - 0.2) / fade); if (a <= 0 || d < at) continue; g.save(); g.globalAlpha = a; g.translate(x, y); g.scale((0.26 + q) * m, (0.24 + 0.92 * q) * m); K.put(g, K.dustP[n]()); g.restore(); }
    [[0.0, 8, 0], [0.16, -108, 3], [0.27, 112, 4], [0.47, -205, 2], [0.60, 210, 5]].forEach((a) => run(...a));
    // brick: big pieces at us, small ones up; sparks where the lamps burst
    if (d > 0) { const r = Motion.rng('brk'); for (let i = 0; i < 90; i++) { const an = -PI * (0.04 + 0.92 * r()), v = 340 + 1150 * r(), c = r(), grow = 1 + d * 1.5 * c, x = 985 + 200 * (r() - 0.5) + cos(an) * v * d * grow * 0.8, y = 470 + 200 * (r() - 0.5) + sin(an) * v * d * 0.8 + 1150 * d * d * (0.6 + r()), z = (6 + 17 * c ** 2) * grow, a = r() * TAU + d * (r() - 0.5) * 16; if (y > 1000 || d > 0.95) continue; g.save(); g.translate(x, y); g.rotate(a); const h = z * (0.5 + 0.4 * r()); K.poly(g, [[-z, -h], [z * 0.8, -h * 0.9], [z, h * 0.6], [-z * 0.7, h]], '#2a1730'); K.poly(g, [[-z * 0.88, -h * 0.82], [z * 0.7, -h * 0.74], [z * 0.84, h * 0.5], [-z * 0.6, h * 0.8]], '#9a4a44'); K.poly(g, [[-z * 0.88, -h * 0.82], [z * 0.7, -h * 0.74], [z * 0.5, -h * 0.2], [-z * 0.75, -h * 0.2]], '#ee9050'); g.restore(); }
        const s = Motion.rng('lmp'); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 120; i++) { const an = s() * TAU, v = 200 + 900 * s(), L = 0.25 + 0.6 * s(), P = (q) => [790 + cos(an) * v * q, 500 + sin(an) * v * q + 900 * q * q]; if (d > L) continue; g.strokeStyle = s() < 0.4 ? '#ffffff' : '#ffc060'; g.lineWidth = 1 + 3 * s(); g.beginPath(); g.moveTo(...P(max(0, d - 0.035))); g.lineTo(...P(d)); g.stroke(); } g.restore(); K.glow(g, 790, 480, 900, '#fff0d0', 0.95 * Math.exp(-d * 9)); }
    K.sparks(g, t * 1.5); K.nearSparks(g, t * 1.3);
});

// C23 · four stills, a bar each: what the money bought, burning. In each one thing moves.
// the yacht without its mast and the lights that hung from it: here the mast is a thing apart, because it falls
const bare = () => { const d = Galga.D.yacht(); d.parts = d.parts.filter((p) => p.n !== 'mast'); d.marks = d.marks.filter((m) => !(m.c === '#ffe9a8' || (m.line && m.line[0][0] === 201))); return d; };
const FACES = {
    // the yacht: smoke · fire behind the decks · hull · fire on the decks · its mast going over · black water with all of it
    yacht(g, t, K, env) {
        const { mix, k } = K, Y = 610, z = 3.0, X = 815, s = Cast.dog('cel', bare(), { k: 3 }), sink = 10 * t, rot = 0.035 + 0.02 * t;
        K.wash(g, 'source-over', 0, 0, 0, Y, [[0, '#090818'], [0.55, '#221232'], [0.85, '#55203a'], [1, '#a23c30']]);
        K.put(g, K.smokeSea(), -22 * t, -8 * t);
        const deck = (n, x0, x1, y0, h, w, seed) => K.once2(seed, () => K.mk(seed, n, (q, i) => { const u = (i + q()) / n; return { x: mix(x0, x1, u), y: y0 + 20 * q(), h: h * (0.45 + 0.75 * q()), w: w * (0.6 + 0.8 * q()), lean: -0.15 - 0.4 * q(), curl: q() < 0.7 ? -0.8 : 0.8, ph: q(), rate: 0.8 + 0.6 * q(), lv: 2 }; }));
        g.save(); g.translate(X, Y + sink); g.rotate(rot); g.translate(-X, -Y);
        K.flames(g, 'y-back', t, { x: 160, y: -60, w: 1300, h: 700 }, deck(30, 430, 1180, 470, 420, 110, 'yb'), { soft: 2, deep: 16, r: 60, halo: 0.8 });
        const mast = E.seg(t, 0.95, 1.55), a = -1.25 * mast ** 2.2; const M0 = [X + (214 - 205) * z, Y + (44 - 160) * z];
        Cast.put(g, s, X, Y, z, { mul: ['#6a4a78', 0.62] });
        // windows lit from inside by it
        g.save(); g.globalCompositeOperation = 'screen'; for (const [y, x0, x1] of [[102, 72, 310], [75, 104, 254]]) for (let i = 0; i < 13; i++) { const f = K.noise(i * 3.1, K.on2(t) * 5 + y); K.glow(g, X + (mix(x0, x1, i / 12) - 205) * z, Y + (y - 160) * z, 40, '#ff8a2c', 0.45 + 0.5 * f); } g.restore();
        K.flames(g, 'y-front', t, { x: 160, y: 40, w: 1300, h: 600 }, deck(24, 400, 1130, 505, 220, 62, 'yf'), { soft: 1.6, deep: 10, r: 30, halo: 0.7 });
        g.save(); g.translate(...M0); g.rotate(a); g.strokeStyle = '#2a1424'; g.lineCap = 'round'; g.lineWidth = 15; g.beginPath(); g.moveTo(0, 6); g.lineTo(-26, -250); g.stroke(); g.strokeStyle = '#ffab45'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(-5, 0); g.lineTo(-31, -248); g.stroke(); g.strokeStyle = '#2a1424'; g.lineWidth = 9; g.beginPath(); g.moveTo(-66, -176); g.lineTo(26, -188); g.stroke(); g.restore();
        g.restore();
        K.black(g, Y - 4, t, { a: 0.82 }); K.sparks(g, t * 1.6);
    },
    // the car: the wall behind it burning · the car · its chrome run down like wax · fire before the wheels
    car(g, t, K, env) {
        const { mix, k } = K, Y = 742, z = 3.25, X = 800 - 12 * t, s = Cast.dog('cel', 'car', { k: 3.2 }), AT = [251, 150], pt = (x, y) => [X + (x - AT[0]) * z, Y + (y - AT[1]) * z], C = ['#c4d2e4', '#5c6096', '#ffffff'];
        K.wash(g, 'source-over', 0, 0, 0, 760, [[0, '#2a1030'], [0.5, '#8a2c2a'], [1, '#f08a34']]);
        K.flames(g, 'k-back', t, { x: -80, y: -60, w: 1760, h: 860 }, K.once2('kb', () => K.mk('kb', 26, (q, i) => ({ x: -80 + 1760 * (i + q()) / 26, y: 770, h: 360 + 420 * q(), w: 150 + 110 * q(), lean: 0.1 + 0.3 * q(), curl: q() < 0.6 ? 0.7 : -0.7, ph: q(), rate: 0.7 + 0.5 * q(), lv: 2 }))), { q: 0.4 * k, soft: 2.4, deep: 22, r: 60, halo: 0.5 });
        for (const x of [120, 520, 1090, 1490]) { K.poly(g, [[x - 26, -20], [x + 26, -20], [x + 26, 760], [x - 26, 760]], '#241028'); K.poly(g, [[x - 26, -20], [x - 17, -20], [x - 17, 760], [x - 26, 760]], '#ff9a3c'); }
        K.below(g, 742, 'source-over', 0, 742, 0, 900, [[0, '#8a3a34'], [0.2, '#4a1c34'], [1, '#1a0c20']]); g.save(); g.beginPath(); g.rect(-60, 742, 1720, 200); g.clip(); K.glow(g, 800, 745, 900, '#ff9a3c', 0.7, 'screen', 0.18); g.restore();
        g.fillStyle = 'rgba(14,6,20,0.8)'; g.beginPath(); g.ellipse(X, Y + 12, 760, 26, 0, 0, TAU); g.fill();
        Cast.put(g, s, X, Y, z, { mul: ['#8a5a86', 0.42] });
        // what was chrome: grille, bumper, strip, hub; it runs, gathers and drops
        const pool = 0.3 + 0.7 * E.out(E.seg(t, 0, 2)); for (const [x, y, w, h] of [[452, 160, 168, 17], [384, 163, 90, 10], [220, 163, 120, 11]]) { const p = pt(x, y); for (const [q, c] of [[1.06, '#2a1730'], [1, '#7a7fae'], [0.86, '#dfe8f2']]) { g.fillStyle = c; g.beginPath(); g.ellipse(p[0], p[1], w * q * pool, h * q * pool, 0, 0, TAU); g.fill(); } g.fillStyle = '#ff9a45'; g.beginPath(); g.ellipse(p[0] - 14, p[1] + h * 0.3 * pool, w * 0.6 * pool, h * 0.3 * pool, 0, 0, TAU); g.fill(); }
        const line = (P) => (u) => { const n = P.length - 1, i = min(n - 1, floor(u * n)), f = u * n - i; return pt(mix(P[i][0], P[i + 1][0], f), mix(P[i][1], P[i + 1][1], f)); }, open = (at) => 0.16 + 0.84 * E.inOut(E.seg(t, at, at + 1.9));
        K.melt(g, line([[150, 69], [200, 68.5], [262, 67]]), [[0.08, 60, 7], [0.24, 130, 10], [0.45, 48, 7], [0.62, 96, 9], [0.86, 150, 9]], 7, C, open(0.2));
        K.melt(g, line([[196, 143], [260, 144.4], [336, 143]]), [[0.05, 40, 9], [0.2, 66, 12], [0.4, 34, 8], [0.58, 70, 13], [0.75, 44, 9], [0.94, 62, 11]], 9, C, open(0));
        K.melt(g, line([[372, 124], [384, 128], [397, 124]]), [[0.2, 60, 8], [0.52, 100, 13], [0.85, 44, 8]], 9, C, open(0.1));
        K.melt(g, line([[438, 63], [446, 66], [455, 80]]), [[0.10, 120, 8], [0.62, 300, 15]], 12, C, 0.35 + 0.65 * open(0));   // one long run and a short one: four alike were the fingers of a hand
        K.melt(g, line([[414, 139], [440, 142], [472, 139]]), [[0.1, 40, 9], [0.36, 56, 13], [0.64, 44, 10], [0.9, 60, 12]], 10, C, open(0.15));
        K.flames(g, 'k-front', t, { x: -80, y: 520, w: 1760, h: 440 }, K.once2('kf', () => K.mk('kf', 12, (q, i) => { const x = i < 6 ? -60 + 90 * i * q() : 1260 + 80 * i * q() * 0.4; return { x, y: 940, h: 150 + 230 * q(), w: 90 + 70 * q(), lean: 0.1 + 0.3 * q(), curl: q() < 0.6 ? 0.8 : -0.8, ph: q(), rate: 0.9 + 0.5 * q(), lv: 2 }; })), { q: 0.5 * k, soft: 2, deep: 12, r: 40, halo: 0.5 });
        K.sparks(g, t * 1.4);
    },
    // the vault: darkness · the light behind the door · the door · gold coming through every joint · the pool
    vault(g, t, K, env) {
        const { mix, k } = K, z = 3.55, X = 800, Y = 418, s = Cast.dog('cel', 'vaultDoor', { k: 3.4, light: [-0.2, 0.55, 0.62] }), G = ['#ffc238', '#c8661e', '#fff2b0'];
        K.wash(g, 'source-over', 0, 0, 0, 900, [[0, '#120a1e'], [0.7, '#2a1428'], [1, '#6a2c22']]);
        for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) { const x = -30 + i * 190 + (j % 2) * 95, y = -20 + j * 150; K.poly(g, [[x, y], [x + 184, y], [x + 184, y + 144], [x, y + 144]], (i + j) % 3 ? '#1f1230' : '#251638'); K.poly(g, [[x, y + 139], [x + 184, y + 139], [x + 184, y + 144], [x, y + 144]], '#6a3030'); }
        const beat = t / BEAT, puls = 0.75 + 0.25 * Math.exp(-(beat % 1) * 3); K.glow(g, X, Y + 60, 760, '#ff9a2c', 0.8 * puls);
        g.fillStyle = '#ffdf80'; g.beginPath(); g.arc(X + 10, Y + 10, 112 * z, 0, TAU); g.fill(); g.fillStyle = '#ffb02c'; g.beginPath(); g.arc(X + 14, Y + 14, 116 * z, 0, TAU); g.arc(X + 10, Y + 10, 109 * z, 0, TAU, true); g.fill();
        g.save(); g.translate(X, Y); g.rotate(0.012 * sin(t * 30) * Math.exp(-(beat % 1) * 5)); Cast.put(g, s, 0, 0, z, { mul: ['#a06a8a', 0.5] }); g.restore();
        // runs: out of the ring, over the plate, out from under the rim
        const r = Motion.rng('gold'), arc = (R, a0, a1) => (u) => { const a = mix(a1, a0, u) * PI; return [X + cos(a) * R * z, Y + sin(a) * R * z]; }, runs = (n, lo, hi, w) => Array.from({ length: n }, (_, i) => [(i + 0.3 + 0.4 * r()) / n, lo + (hi - lo) * r() ** 1.5, w * (0.7 + 0.7 * r())]);
        const inner = runs(9, 34, 150, 11), outer = runs(13, 60, 330, 15), op = 0.2 + 0.8 * E.inOut(E.seg(t, -0.2, 1.9));
        const py = 846, lev = 26 + 26 * t; g.fillStyle = '#2a1730'; g.beginPath(); g.ellipse(X, py, 700 + 90 * t, lev + 7, 0, 0, TAU); g.fill();
        for (const [q, c, dy] of [[1, '#c8661e', 0], [0.95, '#ffb02c', -3], [0.72, '#ffdc6a', -5], [0.32, '#fff6c8', -6]]) { g.fillStyle = c; g.beginPath(); g.ellipse(X + 30 * (1 - q), py + dy, (690 + 90 * t) * q, lev * q, 0, 0, TAU); g.fill(); }
        K.melt(g, arc(65, 0.10, 0.90), inner, 11, G, op); K.melt(g, arc(101, 0.07, 0.93), outer.map(([u, l, w]) => [u, min(l, (py + 4 - arc(101, 0.07, 0.93)(u)[1]) / op), w]), 15, G, op);
        // drops that let go, and the ring each one leaves
        for (let i = 0; i < 7; i++) { const x = X - 320 + 640 * r(), ph = (t * 1.3 + r()) % 1, y = Y + 330 + 520 * ph * ph; if (y < py - 6) { g.fillStyle = '#2a1730'; g.beginPath(); g.ellipse(x, y, 10, 14, 0, 0, TAU); g.fill(); g.fillStyle = '#ffc238'; g.beginPath(); g.ellipse(x, y, 7.6, 11.5, 0, 0, TAU); g.fill(); g.fillStyle = '#fff2b0'; g.beginPath(); g.ellipse(x - 2, y - 3, 2.4, 4.4, 0, 0, TAU); g.fill(); } g.strokeStyle = '#fff2b0'; g.globalAlpha = 1 - ph; g.lineWidth = 3; g.beginPath(); g.ellipse(x, py - 3, 14 + 90 * ph, 3 + 13 * ph, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
        K.glow(g, X, py, 900, '#ffb02c', 0.4, 'screen', 0.35); K.nearSparks(g, t);
    },
    // the watch: burning cloth · strap and case · hands · the glass, whole and then cracked · fire on the glass
    watch(g, t, K, env) {
        const { mix, k } = K, z = 3.7, X = 800, Y = 452, b = t / BEAT, crack = b >= 2, jolt = crack ? Math.exp(-(b - 2) * 4) : 0, s = Cast.dog('cel', 'watch', { k: 3.6, pose: { hands: 0 } });
        K.wash(g, 'source-over', 0, 0, 1600, 900, [[0, '#7a2424'], [0.4, '#3a1430'], [1, '#120a1e']]);
        K.flames(g, 'w-back', t, { x: -80, y: -80, w: 1760, h: 1060 }, K.once2('wb', () => K.mk('wb', 16, (q, i) => { const x = -100 + 1800 * (i + q()) / 16; return { x, y: 980, h: (380 + 520 * q()) * (0.5 + 0.7 * abs(x - 800) / 800), w: 170 + 120 * q(), lean: 0.1 + 0.3 * q(), curl: q() < 0.6 ? 0.7 : -0.7, ph: q(), rate: 0.7 + 0.5 * q(), lv: 2 }; })), { q: 0.35 * k, soft: 3, deep: 26, r: 60, halo: 0.6 });
        g.translate(X, Y); g.scale(1 + 0.03 * jolt + 0.02 * t, 1 + 0.03 * jolt + 0.02 * t); g.rotate(-0.16 + 0.015 * jolt * sin(t * 80)); g.save(); g.globalAlpha = 0.6; g.filter = `blur(${14 * k}px) brightness(0)`; Cast.put(g, s, 26, 34, z); g.restore(); Cast.put(g, s, 0, 0, z, { mul: ['#c88a86', 0.3] });
        // it goes until it does not
        const tick = crack ? 4 : floor(b * 2), kick = crack ? 0 : 0.03 * Math.exp(-((b * 2) % 1) * 9), sec = -0.6 + (tick + kick * 4) * 0.105;
        const hand = (a, l, w, c, tail = 0.18) => { g.save(); g.rotate(a); for (const [dx, dy, col] of [[6, 9, 'rgba(60,20,40,0.35)'], [0, 0, c]]) { g.fillStyle = col; g.beginPath(); g.moveTo(-w + dx, l * tail + dy); g.lineTo(-w * 1.3 + dx, -l * 0.6 + dy); g.lineTo(dx, -l + dy); g.lineTo(w * 1.3 + dx, -l * 0.6 + dy); g.lineTo(w + dx, l * tail + dy); g.fill(); } g.restore(); };
        hand(-0.62, 150, 8, '#1b2446'); hand(0.12 + 0.004 * tick, 222, 6.5, '#1b2446'); hand(sec, 250, 2.6, '#c8161d', 0.28); for (const [R, c] of [[17, '#2a1730'], [14, '#e3a636'], [5, '#2a1730']]) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fill(); }
        // the glass: the fire in it, a hard white shape
        g.save(); g.beginPath(); g.arc(0, 0, 78 * z, 0, TAU); g.clip(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.5; g.fillStyle = '#ffb066'; g.beginPath(); g.moveTo(-300, 40); for (let i = 0; i <= 16; i++) { const u = i / 16; g.lineTo(-290 + 330 * u, -40 - 210 * u + 60 * K.noise(i * 0.9, K.on2(t) * 3) - (i % 2) * 34); } g.lineTo(0, -330); g.lineTo(-340, -330); g.fill(); g.globalAlpha = 0.38; K.poly(g, [[120, -300], [200, -300], [-40, 300], [-120, 300]], '#ffffff'); K.poly(g, [[226, -300], [250, -300], [10, 300], [-14, 300]], '#ffffff');
        g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
        if (crack) { const o = [74, -96], r = Motion.rng('crk'), grow = min(1, 0.45 + (b - 2) * 6), rays = []; for (let i = 0; i < 15; i++) { const a = i / 15 * TAU + 0.25 * (r() - 0.5), L = [o]; let c = a; for (let j = 1; j < 8; j++) { c += 0.34 * (r() - 0.5); const q = L[j - 1], l = (18 + 14 * j) * (0.8 + 0.5 * r()); L.push([q[0] + cos(c) * l, q[1] + sin(c) * l]); } rays.push(L.slice(0, 2 + floor(6 * grow))); }
            for (let i = 0; i < 15; i += 1) if (r() < 0.5) { const A = rays[i], B = rays[(i + 1) % 15], j = 1 + floor(3 * r()), m = min(A.length, B.length) - 1; if (m > j) K.poly(g, [A[j], A[min(m, j + 1)], B[min(m, j + 1)], B[j]], ['rgba(255,255,255,0.34)', 'rgba(255,190,120,0.34)', 'rgba(60,40,90,0.28)'][i % 3]); }
            for (const [c, w, dx] of [['#3a2040', 4.4, 1.6], ['#ffffff', 2.2, 0]]) { g.strokeStyle = c; g.lineJoin = 'round'; for (const L of rays) for (let j = 1; j < L.length; j++) { g.lineWidth = w * (1.2 - j / 9); g.beginPath(); g.moveTo(L[j - 1][0] + dx, L[j - 1][1] + dx); g.lineTo(L[j][0] + dx, L[j][1] + dx); g.stroke(); } g.lineWidth = w * 0.6; for (const j of [1, 2, 4]) { g.beginPath(); rays.forEach((L, i) => { if (L[j] && (i * 7 + j) % 5) g.lineTo(L[j][0] + dx, L[j][1] + dx); else if (L[j]) g.moveTo(L[j][0] + dx, L[j][1] + dx); }); g.stroke(); } } g.globalAlpha = jolt; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(o[0], o[1], 60 * jolt + 6, 0, TAU); g.fill(); }
        g.restore();
        if (crack) { const r = Motion.rng('shd'), d = (b - 2) * BEAT; for (let i = 0; i < 34; i++) { const a = r() * TAU, v = 260 + 700 * r(), q = 5 + 15 * r(), x = 74 + cos(a) * v * d, y = -96 + sin(a) * v * d + 900 * d * d, c = a + d * 14 * (r() - 0.5); if (d < 0.02 || d > 0.8) continue; g.save(); g.translate(x, y); g.rotate(c); K.poly(g, [[-q, 0], [q * 0.3, -q * 0.7], [q, q * 0.5]], i % 3 ? '#fff4e0' : '#ffb870'); g.restore(); } }
        g.setTransform(k, 0, 0, k, 0, 0); K.sparks(g, t); K.nearSparks(g, t);
    },
};
// two bars for the first two, then one bar for the last two: [face, its first beat, the beat of its own time it starts on]
const BURN = [['yacht', 0, 0], ['car', 4, 0], ['vault', 8, 1], ['watch', 10, 1]];
shot('C23', (g, t, sh, K, env) => { const b = t / BEAT + 1e-6, [face, at, skip] = BURN.filter((q) => b >= q[1]).pop(), d = t - at * BEAT, z = 1 + 0.02 * d; g.translate(800, 450); g.scale(z, z); g.translate(-800, -450); FACES[face](g, max(0, d + skip * BEAT), K, env); });
// C24 · back to front: the dark, the ruin burning low at the left · the rail that bends · the light it throws on the wet
// ground · its tail · the hare, white hot · sparks. On the third beat the rail ends for it, and it goes up like a comet.
const COMET = { off: 2 * BEAT, at(t) {   // where it is, and how near: round the bend, and then nobody's
    if (t <= COMET.off) { const u = t / COMET.off, a = PI * (1.06 - 0.76 * u); return [650 + 470 * cos(a), 492 + 66 * sin(a), 0.46 * (1.3 / 0.46) ** u]; }
    const d = t - COMET.off, A = COMET.at(COMET.off); return [A[0] + 720 * d + 90 * d * d, A[1] + 30 * d - 610 * d * d - 160 * d * (1 - Math.exp(-d * 9)), A[2] + 0.55 * d]; } };
shot('C24', (g, t, sh, K, env) => {
    const { mix, k } = K, off = t > COMET.off, d = t - COMET.off, jolt = off ? Math.exp(-d * 5) : 0, cam = E.inOut(E.seg(t, COMET.off - 0.1, sh.len + 0.4));
    g.translate(8 * jolt * sin(t * 90), 60 * cam + 9 * jolt * cos(t * 70)); const [x, y, z] = COMET.at(t), q = COMET.at(t + 0.02), p0 = COMET.at(t - 0.02), rot = atan2(q[1] - p0[1], q[0] - p0[0]);
    K.wash(g, 'source-over', 0, -80, 0, 500, [[0, '#070818'], [0.6, '#130f2a'], [1, '#33193a']]); { const r = Motion.rng('st24'); for (let i = 0; i < 90; i++) { g.globalAlpha = 0.3 + 0.7 * r(); g.fillStyle = r() < 0.8 ? '#cfd6f4' : '#ffd9a0'; g.beginPath(); g.arc(700 + 900 * r(), 400 * r() ** 1.4 - 40, 0.8 + 1.3 * r() ** 3, 0, TAU); g.fill(); } g.globalAlpha = 1; }
    K.put(g, K.smokeC24(), 10 * t, -4 * t);
    // the ruin: a black comb of posts with fire at its feet
    K.flames(g, 'c24-far', t, { x: -60, y: 200, w: 800, h: 260 }, K.once2('c24f', () => K.mk('c24f', 26, (r, i) => ({ x: -40 + 640 * (i + r()) / 26, y: 436, h: 40 + 120 * r() * (1 - i / 34), w: 30 + 30 * r(), lean: 0.2 + 0.3 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.9 + 0.5 * r(), lv: 2 }))), { soft: 1.2, deep: 8, r: 34, halo: 0.8 });
    { const r = Motion.rng('comb'); for (let i = 0; i < 17; i++) { const px = -30 + i * 38 + 8 * r(), h = (150 - i * 5) * (0.5 + 0.6 * r()); K.poly(g, [[px, 440], [px + 5, 440 - h], [px + 10, 440 - h + 4], [px + 9, 440]], '#150c1e'); } K.poly(g, [[-60, 350], [240, 336], [240, 343], [-60, 358]], '#150c1e'); }
    // the ground, and on it the light that goes with the hare
    g.save(); g.translate(0, -205); K.floorRun(g, 12, K.FLOOR()); g.restore(); g.fillStyle = '#0c0818'; g.fillRect(-60, 692, 1720, 300); K.below(g, 436, 'multiply', 0, 436, 0, 900, [[0, '#7a5a86'], [1, '#3a2c5c']]); { const m = Motion.layer(env, 'c24-soil', (p) => { p.save(); p.translate(-20, 436 - 330 * 1.25); p.scale(1.25, 1.25); K.put(p, K.soil()); p.restore(); }); g.save(); g.beginPath(); g.rect(-60, 437, 1720, 640); g.clip(); g.drawImage(m, 0, 0, 1600, 900); g.translate(0, 0); g.restore(); g.save(); g.beginPath(); g.rect(-60, 437, 1720, 640); g.clip(); g.fillStyle = 'rgba(14,9,34,0.80)'; g.fillRect(-60, 437, 1720, 640); const gy = off ? 640 + 120 * d : y + 150 * z, lum = off ? Math.exp(-d * 1.3) : 1; K.glow(g, x - 40 * z, gy, 620 * (0.5 + z * 0.6) * (off ? 1 + d : 1), '#ffb050', 0.95 * lum, 'screen', 0.32); K.glow(g, x, gy, 300 * (0.4 + z), '#fff0b8', 0.8 * lum, 'screen', 0.24); g.restore(); }
    // the rail: the same curve the hare follows, laid on its posts, and past the bend it goes on without it
    { const pts = []; for (let i = 0; i <= 60; i++) { const s = COMET.off * (-0.62 + 1.62 * i / 60), c = COMET.at(s); pts.push([c[0], c[1] + 118 * c[2], c[2]]); } const L = pts[60], M = pts[57]; for (let i = 1; i < 26; i++) { const c = i * 1; pts.push([L[0] + (L[0] - M[0]) / 3 * c * 1.5 - i * i * 0.5, L[1] + (L[1] - M[1]) / 3 * c + i * i * 0.62, L[2] + 0.045 * i]); }
        pts.forEach((p, i) => { if (i % (i < 30 ? 8 : 6)) return; g.fillStyle = '#120a1e'; g.fillRect(p[0] - 7 * p[2], p[1], 14 * p[2], 62 * p[2]); const n = Math.exp(-(((p[0] - x) / 300) ** 2)) * (off ? Math.exp(-d * 4) : 1); g.fillStyle = K.css([mix(70, 255, n), mix(50, 200, n), mix(90, 120, n)]); g.fillRect(p[0] - 7 * p[2], p[1], 3 * p[2], 62 * p[2]); });
        const strip = (a, b, f) => { for (let i = 1; i < pts.length; i++) { const p = pts[i - 1], q = pts[i], n = Math.exp(-(((q[0] - x) / 340) ** 2)) * (off ? Math.exp(-d * 4) : 1); K.poly(g, [[p[0], p[1] + a * p[2]], [q[0] + 1, q[1] + a * q[2]], [q[0] + 1, q[1] + b * q[2]], [p[0], p[1] + b * p[2]]], f(n)); } }; strip(-10, 14, () => '#120a1e'); strip(-10, -1, (n) => K.css([mix(96, 255, n), mix(84, 226, n), mix(140, 150, n)])); }
    // its tail: four flats, each a ribbon on the way it has come, torn at the end, redrawn on twos
    const T2 = K.on2(t), life = off ? 0.50 + 0.25 * E.seg(d, 0, 0.5) : 0.42, W = 62 * z;
    [[1, 1.32, '#a8261e'], [0.84, 1.08, '#ee5a1c'], [0.62, 0.80, '#ffa52e'], [0.42, 0.52, '#ffe27a'], [0.26, 0.30, '#fffbe6']].forEach(([l, w, c], ci) => { const A = [], B = [], N = 26; for (let i = 0; i <= N; i++) { const s = i / N, p = COMET.at(t - life * l * s), e = COMET.at(t - life * l * s - 0.01), a = atan2(p[1] - e[1], p[0] - e[0]), pr = (1 - s) ** 0.75 * (0.62 + 0.38 * sin(min(1, s * 7) * PI / 2)), zz = p[2] / z, n1 = 1 + (0.25 + 1.1 * s) * K.noise(s * 7 - T2 * 9, ci * 3 + 1), n2 = 1 + (0.25 + 1.1 * s) * K.noise(s * 7 - T2 * 9, ci * 3 + 40), h = W * w * pr * zz; const sag = -30 * s * s * z; A.push([p[0] - sin(a) * -h * n1, p[1] + cos(a) * -h * n1 + sag]); B.push([p[0] + sin(a) * -h * n2, p[1] - cos(a) * -h * n2 + sag]); } g.fillStyle = c; g.beginPath(); Galga.closed(g, [...A, ...B.reverse()]); g.fill(); });
    { const r = Motion.rng('licks24'); for (let i = 0; i < 44; i++) { const s = r(), ph = (t * 2.2 + r()) % 1, p = COMET.at(t - life * (0.35 + 0.9 * s)), e = COMET.at(t - life * (0.35 + 0.9 * s) - 0.02), a = atan2(p[1] - e[1], p[0] - e[0]), l = (22 + 50 * r()) * p[2] * (1 - ph), sd = (r() - 0.5) * 2.6 * W * (0.6 + ph), X = p[0] - sin(a) * sd, Y = p[1] + cos(a) * sd - 70 * ph * z; if (l < 3) continue; for (const [f, c] of [[1, '#e2461c'], [0.55, '#ffb23a']]) { g.fillStyle = c; g.beginPath(); Galga.closed(g, [[X + cos(a) * l * 0.34 * f, Y + sin(a) * l * 0.34 * f], [X - sin(a) * l * 0.26 * f, Y + cos(a) * l * 0.26 * f], [X - cos(a) * l * 0.5 * f - sin(a) * l * 0.14 * f, Y - sin(a) * l * 0.5 * f + cos(a) * l * 0.14 * f], [X - cos(a) * l * 1.25 * f, Y - sin(a) * l * 1.25 * f - l * 0.22 * f, 1], [X - cos(a) * l * 0.3 * f + sin(a) * l * 0.2 * f, Y - sin(a) * l * 0.3 * f - cos(a) * l * 0.2 * f]]); g.fill(); } } }
    K.glow(g, x, y, 420 * z, '#ffd27a', 0.75);
    K.hareBig(g, x, y, z * 1.0, t, { arm: off ? 0 : 118 * z, rot: K.clamp(rot, -1.0, 0.5) * (off ? 0.9 : 0.5), hot: 2, still: 1, name: 'c24h' });
    if (off) { const r = Motion.rng('break'), P = COMET.at(COMET.off); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 150; i++) { const a = -PI * r() * 1.1 + 0.2, v = 200 + 1100 * r(), L = 0.25 + 0.7 * r(), Q = (s) => [P[0] + cos(a) * v * s, P[1] + 110 * P[2] + sin(a) * v * s + 850 * s * s]; if (d > L) continue; g.strokeStyle = r() < 0.4 ? '#ffffff' : '#ffb84a'; g.lineWidth = 1 + 3.4 * r(); g.beginPath(); g.moveTo(...Q(max(0, d - 0.04))); g.lineTo(...Q(d)); g.stroke(); } g.restore(); K.glow(g, P[0], P[1] + 90, 700, '#fff2c8', 0.9 * jolt); }
    K.nearSparks(g, t * 1.4);
});

// C25 · THE IMAGE OF THE FILM. Seen from straight above and very high. Bottom to top, which is back to front here: the
// country asleep · the light of the fire on it · the oval, burning, far side first · smoke, lit from under · the thread of
// dogs, that nothing covers · a bird's height of thin cloud. It begins low over the dogs, already out in the fields; the
// camera goes up and turns a little, and what they come from enters by the left; they go on, straight.
const RING = { cx: 560, cy: 470, rx: 340, ry: 212 };
shot('C25', (g, t, sh, K, env) => {
    const { mix, k } = K, u = t / sh.len, w = E.inOut(E.seg(u, 0.04, 0.80)), z = 2.3 * (0.89 / 2.3) ** w * (1 - 0.03 * E.seg(u, 0.6, 1)), fx = mix(1330 + 56 * t, 950, w), fy = mix(532, 456, w), rot = mix(-0.075, 0.03, E.inOut(u)), { cx, cy, rx, ry } = RING, D2 = K.on2(t);
    g.fillStyle = '#070818'; g.fillRect(0, 0, 1600, 900); g.translate(800, 450); g.scale(z, z); g.rotate(rot); g.translate(-fx, -fy);
    // low over them the ground flies by; from higher up it seems slower, and it is at rest before the ring is in sight
    K.put(g, K.landP(), 350 * (1 - E.seg(t, 0, 1.9)) ** 2, 0); { const q = g.createLinearGradient(0, 0, 1600, 0); q.addColorStop(0, '#6e6478'); q.addColorStop(0.5, '#7c7690'); q.addColorStop(1, '#a4a6cc'); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = q; g.fillRect(-800, -800, 3400, 2600); g.restore(); } const fl = 0.93 + 0.07 * K.noise(D2 * 5, 2);
    // light on the fields: a glow that dies soon, and over it the lit skin of the ground in two flats with a torn edge
    { g.save(); g.translate(cx, cy); g.scale(1, 0.70); const q = g.createRadialGradient(0, 0, rx * 0.8, 0, 0, rx * 1.95); q.addColorStop(0, `rgba(255,104,36,${0.62 * fl})`); q.addColorStop(0.22, `rgba(196,58,32,${0.40 * fl})`); q.addColorStop(0.5, `rgba(112,32,44,${0.20 * fl})`); q.addColorStop(1, 'rgba(60,20,50,0)'); g.globalCompositeOperation = 'screen'; g.fillStyle = q; g.fillRect(-900, -900, 1800, 1800); g.restore(); }
    { const P = (f, s, wob) => { g.beginPath(); for (let i = 0; i <= 260; i++) { const a = i / 260 * TAU, X = cos(a), Y = sin(a), n = f * (1 + wob * K.noise(X * 5 + s, Y * 5) + 0.9 * wob * K.noise(X * 21 + s, Y * 21) + 0.10 * K.noise(X * 2, D2 * 2 + s)); g.lineTo(cx + X * (rx + n), cy + Y * (ry + n * 0.8)); } g.closePath(); }; g.save(); g.globalCompositeOperation = 'screen'; for (const [f, c, a] of [[58, '#5a1a14', 0.8], [30, '#a83c18', 0.8]]) { P(f, f, 0.2); g.globalAlpha = a * fl; g.fillStyle = c; g.fill(); } g.restore(); }
    // the infield: black, with the light of its rim falling in
    const oval = (a, b) => { g.beginPath(); g.ellipse(cx, cy, a, b, 0, 0, TAU); }; oval(rx - 24, ry - 20); g.fillStyle = '#541a1e'; g.fill(); oval(rx - 56, ry - 45); g.fillStyle = '#2a0e1c'; g.fill(); oval(rx - 104, ry - 78); g.fillStyle = '#100714'; g.fill(); g.save(); oval(rx - 24, ry - 20); g.clip(); { const r = Motion.rng('inf'); for (let i = 0; i < 70; i++) { const a = TAU * r(), q = 0.62 + 0.36 * r() ** 0.6, x = cx + cos(a) * rx * q, y = cy + sin(a) * ry * q; g.fillStyle = r() < 0.55 ? 'rgba(14,6,20,0.45)' : 'rgba(190,64,34,0.30)'; g.save(); g.translate(x, y); g.rotate(atan2(cos(a) * ry, -sin(a) * rx)); g.beginPath(); g.ellipse(0, 0, 14 + 34 * r(), 2 + 4 * r(), 0, 0, TAU); g.fill(); g.restore(); } } g.restore();
    // the thread they leave: wet grass pressed down, red by the fire, then blue, then hardly there
    const a0 = [cx + rx + 6, cy + 46], dir = 0.045, C = cos(dir), S = sin(dir), at = (s, o = 0) => [a0[0] + C * s - S * o, a0[1] + S * s + C * o], LEAD = 520 + 56 * t;
    { const col = K.ramp([[0, '#ffc070'], [0.2, '#d8683e'], [0.42, '#84568a'], [0.75, '#5c70b0'], [1, '#8aa2dc']]); for (const o of [-3.4, 3]) for (let s = -8; s < LEAD - 18; s += 7) { const p = at(s, o + 0.8 * K.noise(s * 0.07, o)), q = at(s + 7.6, o + 0.8 * K.noise((s + 7) * 0.07, o)); g.strokeStyle = col.css(K.clamp(s / LEAD)); g.globalAlpha = 0.85; g.lineWidth = 2; g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.globalAlpha = 1; }
    // the fire: a ring of tongues seen from above; they lean out and with the wind. One place in it is open: theirs
    const ring = K.once2('ring', () => { const all = K.mk('ring', 210, (r, i) => { const a = (i + r()) / 210 * TAU, big = r() ** 2, nearGap = abs(((a - 0.20 + PI) % TAU) - PI) * rx < 40; if (nearGap) return null; return { a, x: cx + cos(a) * (rx + 15 * (r() - 0.5)), y: cy + sin(a) * (ry + 12 * (r() - 0.5)) + 9, h: 44 + 74 * big + 18 * r(), w: 20 + 22 * r(), lean: 0.42 * cos(a) + 0.16 + 0.2 * (r() - 0.5), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.8 + 0.6 * r(), lv: 2 }; }).filter(Boolean).sort((a, b) => a.y - b.y); return all; });
    g.save(); g.lineCap = 'round'; for (const [w, c] of [[52, '#7a1e1c'], [36, '#d8461a'], [20, '#ffa030'], [8, '#ffe48c']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 120; i++) { const a = 0.20 + 0.10 + (TAU - 0.20) * i / 120, n = 1 + 0.022 * K.noise(i * 0.7, D2 * 6 + w); g.lineTo(cx + cos(a) * rx * n, cy + sin(a) * ry * n); } g.stroke(); } g.restore();
    K.flames(g, 'c25-ring', t, { x: cx - rx - 120, y: cy - ry - 170, w: 2 * rx + 240, h: 2 * ry + 260 }, ring, { q: 1.15 * k, soft: 0.8, deep: 5, r: 26, halo: 0.9 });
    // smoke: up and to the left, away from them; its underside red. It rolls: two of it, one going into the other
    for (const o of [0, 0.5]) { const q = (t * 0.10 + o) % 1; g.save(); g.globalAlpha = o ? 0.0 + K.clamp(1.2 * sin(PI * q)) * 0.9 : 1; const sc = 1 + 0.05 * q; g.translate(470, 230); g.scale(sc, sc); g.translate(-470 - 34 * q, -230 - 12 * q); if (!o) K.put(g, K.smokeC25()); g.restore(); }
    // and they: eleven, in three files behind her, each with its shadow thrown a long way by what is behind. All are
    // out of the ring when the shot begins; only the pressed grass still ties them to it
    const COATS = ['black', 'brindle', 'blue', 'fawn', 'red'], PK = [[0, 0, 0], ...Array.from({ length: 10 }, (_, i) => [i < 5 ? i + 2 : 0, 92 + 29 * i + 5 * sin(i * 5.1), [-19, 18, 0][i % 3] + 3 * sin(i * 3.7), COATS[(i * 2 + 1) % 5]])];
    const put6 = PK.map(([who, back, o, coat], i) => { const s = LEAD - back + 5 * sin(t * 2 + i * 1.7); return { i, s, p: at(s, o), a: K.clamp((s + 40) / 40), opt: !i ? {} : who ? PACK[who] : { coat } }; }).filter((d) => d.a > 0).sort((a, b) => a.p[1] - b.p[1]);
    for (const { s, p, a } of put6) { const far = K.clamp(s / 460), L = 62 + 30 * far; g.save(); g.globalAlpha = a; g.translate(...p); g.rotate(dir); const q = g.createLinearGradient(26, 0, 34 + L, 0); q.addColorStop(0, 'rgba(3,3,12,0.95)'); q.addColorStop(1, 'rgba(3,3,12,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(32 + L / 2, 2, L / 2, 8, 0, 0, TAU); g.fill(); g.fillStyle = 'rgba(3,3,12,0.55)'; g.beginPath(); g.ellipse(4, 4, 46, 12, 0, 0, TAU); g.fill(); g.restore(); }
    for (const { i, s, p, a, opt } of put6) { const far = K.clamp(s / 460), q = floor((t + i * 0.11) * 12 + 1e-6) % 4, sp = Cast.dog('cel', ['top1', 'top2', 'top4', 'top2'][q], { k: 1.0, ...opt });   // top3, legs folded under it, is a fish from up here: the gather is a shorter dog
        g.save(); g.globalAlpha = a; Cast.put(g, sp, p[0], p[1], i ? 0.215 : 0.255, { rot: dir, sx: [1, 0.92, 0.80, 0.90][q], tint: i ? [far < 0.5 ? '#ff9a50' : '#a8bcff', opt.coat === 'black' ? 0.24 : 0.05] : ['#fff4e0', 0.18] }); K.glow(g, p[0] - 34, p[1], 40, '#ff9a4a', 0.55 * (1 - far), 'screen'); g.restore(); }
    // sparks that come up as far as the lens; thin cloud going by under it
    { const r = Motion.rng('spk25'); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 90; i++) { const a = r() * TAU, ph = (t * (0.2 + 0.3 * r()) + r()) % 1, x = cx + cos(a) * rx * (1 + 0.9 * ph) - 120 * ph, y = cy + sin(a) * ry * (1 + 0.9 * ph) - 90 * ph; g.globalAlpha = sin(PI * ph); g.fillStyle = r() < 0.5 ? '#ffd27a' : '#ff8a3a'; g.beginPath(); g.arc(x, y, 0.8 + 2.4 * ph * r(), 0, TAU); g.fill(); } g.restore(); }
    { const r = Motion.rng('cld'); for (let i = 0; i < 9; i++) { const x = K.wrap(2600 * r() + 90 * t, 2600) - 500, y = 900 * r() ** 0.6 + (r() < 0.5 ? -260 : 330), R = 220 + 240 * r(), q = g.createRadialGradient(0, 0, 0, 0, 0, R); q.addColorStop(0, `rgba(70,78,128,${0.03 + 0.15 * w})`); q.addColorStop(1, 'rgba(70,78,128,0)'); g.save(); g.translate(x, y); g.scale(1.9, 0.5); g.fillStyle = q; g.fillRect(-R, -R, 2 * R, 2 * R); g.restore(); } }
});

// C32 · back to front: a grey dawn that is not one, the bones of the stand, threads of smoke · ground under ash · the
// telephone that rings for nobody · the hand from the top of the frame, and the torn end of its lead · ash, near.
shot('C32', (g, t, sh, K, env) => {
    const b = t / BEAT, { mix, k } = K, GY = 640;
    K.wash(g, 'source-over', 0, 0, 0, 660, [[0, '#2a2a40'], [0.6, '#4c485e'], [1, '#7c707c']]);
    const bones = K.once2('bones', () => { const c = K.cv(1600 * k, 900 * k), p = c.getContext('2d'); p.setTransform(k, 0, 0, k, 0, 0); p.save(); p.translate(1600, 0); p.scale(-1, 1); p.filter = 'grayscale(0.86) brightness(0.62) contrast(0.9)'; K.put(p, K.standFront()); p.restore(); p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(88,82,106,0.42)'; p.fillRect(0, 0, 1600, 900); return c; });
    g.drawImage(bones, -12 * t, 0, 1600, 900);
    // smoke that has nothing left to do: straight up, then lost
    { const r = Motion.rng('thr'); for (let i = 0; i < 7; i++) { const x0 = 760 + 820 * r() - 12 * t, w0 = 2 + 4 * r(), A = [], B = [], y0 = 470 + 150 * r(); for (let j = 0; j <= 22; j++) { const u = j / 22, y = y0 - 560 * u, x = x0 + (90 * u + 14) * K.noise(u * 4.6 - t * 0.6 + i * 5, i) + 80 * u * u, w = w0 * (1 + 5 * u * u + 1.4 * abs(K.noise(u * 7 - t * 0.6, i + 3))); A.push([x - w, y]); B.push([x + w * (0.8 + 0.3 * K.noise(u * 6 - t, i + 9)), y]); } const q = g.createLinearGradient(0, y0, 0, y0 - 560); q.addColorStop(0, 'rgba(176,166,184,0.5)'); q.addColorStop(1, 'rgba(176,166,184,0)'); g.fillStyle = q; g.beginPath(); Galga.closed(g, [...A, ...B.reverse()]); g.fill(); } }
    K.put(g, K.ashP());
    // a last ember or two
    { const r = Motion.rng('emb'); for (let i = 0; i < 26; i++) { const x = 1600 * r(), y = 650 + 60 * r() ** 2, a = 0.4 + 0.6 * K.noise(t * 2 + i, i); g.globalAlpha = K.clamp(a); g.fillStyle = '#e8683a'; g.fillRect(x - 12 * t, y, 3 + 5 * r(), 2); } g.globalAlpha = 1; }
    // the telephone: face up in the ash; it shakes for the first half of each beat
    { const ring = (b % 1) < 0.55 ? 1 : 0, px = 1010 + ring * 5 * sin(t * 150), py = 800 + ring * 2 * cos(t * 170), rt = -0.10 + ring * 0.016 * sin(t * 130); g.save(); g.translate(px, py); g.rotate(rt); g.transform(1, 0, -0.55, 0.42, 0, 0); g.fillStyle = 'rgba(18,16,30,0.7)'; K.trace(g, [[-128, -58], [144, -58], [144, 88], [-128, 88]]); g.fill(); const rr = (x, y, w, h, r, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); }; rr(-130, -62, 262, 138, 20, '#1a1626'); rr(-130, -70, 262, 138, 20, '#57536a'); rr(-126, -68, 254, 132, 18, '#23202f'); const on = ring ? 1 : 0.55; rr(-108, -56, 218, 108, 6, K.css([mix(30, 196, on), mix(44, 238, on), mix(66, 250, on)])); g.fillStyle = K.css([mix(30, 90, on), mix(60, 178, on), mix(80, 206, on)]); g.beginPath(); g.arc(-36, -2, 27, 0, TAU); g.fill(); rr(22, -34, 62, 26, 13, '#ff5a48'); rr(22, 6, 62, 26, 13, '#54d08a'); g.save(); g.beginPath(); g.rect(-108, -56, 218, 108); g.clip(); K.poly(g, [[34, -56], [70, -56], [10, 52], [-26, 52]], 'rgba(255,255,255,0.35)'); g.restore(); g.fillStyle = '#6e687e'; for (const [x, y, w] of [[-122, -64, 40], [84, 44, 44], [-120, 44, 30]]) { g.beginPath(); g.ellipse(x, y, w, 12, 0.1, 0, TAU); g.fill(); } g.restore();
        K.glow(g, px, py - 20, 330, '#9fe4ff', ring ? 0.75 : 0.32, 'screen', 0.5); g.save(); g.globalAlpha = ring ? 0.8 : 0; g.strokeStyle = '#d8f4ff'; g.lineWidth = 4; g.lineCap = 'round'; for (const sd of [-1, 1]) for (const j of [0, 1]) { g.beginPath(); g.ellipse(px + 10, py, 158 + 26 * j, 44 + 10 * j, 0, sd > 0 ? -0.42 : PI - 0.42, sd > 0 ? 0.42 : PI + 0.42); g.stroke(); } g.restore(); }
    // the hand: still. The lead hangs from it and turns a little; there is no dog at the end of it
    const hx = 520, hy = 300 + 3 * sin(t * 1.4), hz = 3.2, s = Cast.dog('cel', 'handLead', { k: 3.2, pose: { rings: 4, lead: [1, 3] } }), sw = 0.10 * sin(t * 2.3 + 0.6), P = (u) => [hx + 8 + sin(sw * u) * 270 * u + 16 * sin(u * 5 + t * 1.3) * u * (1 - u), hy - 14 + 270 * u];
    { const pts = Array.from({ length: 26 }, (_, i) => P(i / 25)); for (const [w, c, dx] of [[17, '#2a1730', 0], [12, '#7a5648', 0], [4, '#b89078', -3]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'butt'; g.lineJoin = 'round'; g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p[0] + dx, p[1]) : g.moveTo(p[0] + dx, p[1]))); g.stroke(); }
        // the torn end, as it was left when she broke it (B40): seven strands of leather, each curling its own way
        const e = P(1), q0 = P(0.96); g.save(); g.translate(...e); g.rotate(atan2(e[1] - q0[1], e[0] - q0[0])); for (let i = 0; i < 7; i++) { const y = (i - 3) * 2.3, up = i < 3 ? -1 : i > 3 ? 1 : sin(t) > 0 ? 1 : -1, l = 40 + 13 * ((i * 5) % 3), wag = 0.10 * sin(t * 2.6 + i * 1.3), S = [[-6, y]]; let X = 0, Y = y; for (let m = 0; m < 12; m++) { const v = m / 11, h = (0.25 + 1.7 * v + 0.9 * v * v * (1 + (i % 2))) + wag; S.push([X, Y]); X += cos(h) * l / 12; Y += up * sin(h) * l / 12; }
            const L2 = Galga.open(S, 6); for (const [w, c, d] of [[7.4, '#2a1730', 0], [4.6, ['#7a5648', '#96705c', '#b08a74'][i % 3], 0], [1.3, '#d8b8a0', -1.2]]) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); L2.forEach((p, m) => (m ? g.lineTo(p[0], p[1] + d) : g.moveTo(p[0], p[1] + d))); g.stroke(); } } g.restore(); }
    const ex = P(1); g.save(); g.globalAlpha = 0.4; g.fillStyle = '#1a1626'; g.beginPath(); g.ellipse(ex[0] + 30, 842, 150, 15, 0, 0, TAU); g.fill(); g.restore();
    Cast.put(g, s, hx, hy, hz, { mul: ['#9a94ac', 0.62] });
    // ash
    const r = Motion.rng('ash32'); for (let i = 0; i < 120; i++) { const near = i > 106, v = near ? 190 : 50 + 60 * r(), x = K.wrap(1700 * r() + 22 * sin(t * 1.6 + i) - 14 * t, 1700) - 50, y = K.wrap(1000 * r() + v * t, 1000) - 50, R = near ? 12 + 15 * r() : 2 + 5.5 * r() ** 2, a = r() * TAU + t * (r() - 0.5) * 3; g.save(); g.translate(x, y); g.rotate(a); g.globalAlpha = near ? 0.42 : 0.9; g.fillStyle = near ? '#8a8398' : ['#d8d2da', '#a59eb0', '#6d667c'][i % 3]; g.beginPath(); Galga.closed(g, [[-R, -0.3 * R], [-0.2 * R, -0.7 * R], [0.8 * R, -0.4 * R], [R, 0.3 * R], [0.1 * R, 0.6 * R], [-0.8 * R, 0.5 * R]]); g.fill(); g.restore(); }
});
})();
