// '80s anime cel · «The flight»: the look frame of the film's last third.
// She drives off the ground with her daughter in her mouth while the racetrack burns.
// The frame shown is t = 1. The dog's drawing holds; fire, smoke, lights, sparks and sand move.
Motion.scene({
    fps: 24, duration: 4, logical: [1600, 900],
    uses: ['sandbox/2026-12-24-greyhound/galga.js', 'sandbox/2026-12-24-greyhound/paint/cel.js'],
    setup: (env) => Flight(env),
    draw(g, t, env) { env.state.draw(g, t); },
    post(c, t, env) { if (!env.state.raw) Cel.film(c, t, env); },
});

function Flight(env) {
    const { clamp, mix, smooth, cv, ctx, hex, css, noise, fbm, ramp, trace } = Cel, { sin, cos, PI, min, max, abs, floor, ceil, round, hypot, pow, sqrt, atan2 } = Math, TAU = PI * 2;
    const k = env.k, FULL = { x: -60, y: -40, w: 1720, h: 980 }, cam = Cel.camera({ horizon: 640 });
    const make = (f) => f(); // built once, at setup
    const plate = (box, fn, q = k) => { const c = cv(box.w * q, box.h * q), g = ctx(c, true); g.setTransform(q, 0, 0, q, -box.x * q, -box.y * q); g.lineCap = 'round'; g.lineJoin = 'round'; fn(g); return { canvas: c, box, q }; };
    const put = (g, p, dx = 0, dy = 0) => g.drawImage(p.canvas, p.box.x + dx, p.box.y + dy, p.box.w, p.box.h);
    const poly = (g, P, fill) => { g.fillStyle = fill; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    const DOG = { x: 274, y: 162, k: 2.8, rot: -0.055, foot: [487, 800] };
    const onDog = (g) => { g.translate(...DOG.foot); g.rotate(DOG.rot); g.translate(DOG.x - DOG.foot[0], DOG.y - DOG.foot[1]); g.scale(DOG.k, DOG.k); };

    // ---- 1 · the night and the smoke -----------------------------------------------------
    const smokeRamp = ramp([[0, '#0d0c1e'], [0.12, '#1a1430'], [0.26, '#311a42'], [0.40, '#56204f'], [0.53, '#8a2b4e'], [0.66, '#c0433a'], [0.78, '#e56f2c'], [0.89, '#f8a441'], [1, '#ffd98a']]);
    const smoke = make(() => {
        // the column by hand: [x, y, depth, radius]. It climbs off the stand, leans after her on
        // the wind and breaks over like a wave at the top right.
        const L = [[-20, 60, 40, 120], [70, -30, 20, 130], [150, 90, 50, 105], [30, 190, 60, 95], [230, -10, 10, 125], [300, 120, 40, 110], [250, 230, 30, 80],
            [400, 10, 30, 135], [440, 160, 60, 112], [390, 280, 40, 78], [560, 60, 50, 140], [540, 230, 70, 92], [500, 330, 40, 62], [640, 300, 50, 66], [690, 170, 70, 112], [700, -20, 20, 140], [760, 285, 40, 64], [610, 385, 30, 48], [735, 360, 25, 44],
            [830, 60, 60, 128], [845, 190, 50, 84], [830, 320, 20, 46], [960, -10, 40, 130], [975, 120, 70, 92], [925, 235, 30, 56], [1080, 40, 60, 104], [1070, 145, 40, 62], [1180, -20, 30, 110], [1190, 78, 55, 72], [1285, 20, 40, 78], [1300, -50, 10, 90], [1372, 34, 30, 44], [1140, 150, 20, 36], [1250, 104, 30, 34], [1420, -20, 10, 60]];
        const r = Motion.rng('lobe-jit');
        return Cel.billows(FULL, 0.5 * k, L.map((l) => [l[0] + 14 * (r() - 0.5), l[1] + 14 * (r() - 0.5), l[2], l[3]]), { seed: 'lobes-2' });
    });
    const sky = make(() => {
        const w = ceil(FULL.w * k), h = ceil(FULL.h * k), p = Cel.picture(w, h), Q = smoke, out = [0, 0, 0], fires = [[60, 330, 1.0], [210, 330, 1.15], [380, 360, 1.1], [560, 390, 0.9], [740, 420, 0.6]];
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
    const standBack = make(() => {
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
    const standFront = make(() => {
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
    const ground = make(() => {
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
    const far = make(() => plate({ x: -60, y: 380, w: 1720, h: 340 }, (g) => {
        const r = Motion.rng('far');
        const ridge = (y0, amp, f, col, sd) => { const P = [[600, 660]]; for (let x = 600; x <= 1660; x += 6) P.push([x, y0 - amp * (0.5 + 0.5 * fbm(x * f, sd, 4)) - 0.018 * (x - 600)]); P.push([1660, 660]); poly(g, P, col); };
        ridge(620, 44, 0.004, '#2b3a5c', 3); ridge(632, 30, 0.009, '#1c2745', 7);
        // a line of trees, each a mass with holes
        for (let i = 0; i < 40; i++) { const x = 880 + i * 20 + 16 * r(), h = 8 + 22 * r() * r(), w = 16 + 26 * r(), n = 9; g.fillStyle = r() < 0.5 ? '#131a31' : '#18213b'; for (let j = 0; j < n; j++) { const u = j / (n - 1) * 2 - 1, y = h * (1 - 0.75 * u * u) * (0.7 + 0.5 * r()); g.beginPath(); g.ellipse(x + u * w * 0.5, 638 - y * 0.5, w * 0.13, y * 0.56, 0.2 * u, 0, TAU); g.fill(); } }
        // lights of the town, cold and few
        for (let i = 0; i < 16; i++) { const x = 1240 + 360 * r(), y = 612 + 16 * r(); g.fillStyle = r() < 0.3 ? '#e9c27a' : '#a9d3e6'; g.globalAlpha = 0.35 + 0.5 * r(); g.fillRect(x, y, 1.5, 1.3); } g.globalAlpha = 1;
    }));
    const rails = make(() => plate({ x: -60, y: 480, w: 1720, h: 260 }, (g) => {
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
    const fence = make(() => plate({ x: 900, y: 420, w: 760, h: 260 }, (g) => {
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
    const beamAir = make(() => { const w = 430, h = 240, c = cv(w, h), g = ctx(c, true), im = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const v = clamp(0.62 + 0.95 * fbm(x * 0.018, y * 0.032, 5)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255; im.data[i * 4 + 3] = 255 * v; } g.putImageData(im, 0, 0); return c; });
    // soft light needs no more than half the pixels
    const halves = new Map(), half = (name, fn) => { let c = halves.get(name); if (!c) halves.set(name, c = cv(800 * k, 450 * k)); const q = ctx(c), z = k / 2; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.filter = 'none'; q.clearRect(0, 0, c.width, c.height); q.setTransform(z, 0, 0, z, 0, 0); q.save(); fn(q); q.restore(); return c; };
    const cone = (g, S, L, Rr, a, t, name, reveal, end = 0.24, soft = 1) => {
        // light made visible by the smoke it crosses: brighter near the lamp, broken by the drift
        const c = half('cone-' + name, (q) => {
            const m = [(L[0] + Rr[0]) / 2, (L[1] + Rr[1]) / 2], gr = q.createLinearGradient(S[0], S[1], m[0], m[1]); gr.addColorStop(0, 'rgba(232,252,255,1)'); gr.addColorStop(0.08, 'rgba(196,240,252,.86)'); gr.addColorStop(0.4, 'rgba(140,212,238,.5)'); gr.addColorStop(1, `rgba(96,176,220,${end})`);
            const wedge = (f, al) => { const A = [mix(m[0], L[0], f), mix(m[1], L[1], f)], B = [mix(m[0], Rr[0], f), mix(m[1], Rr[1], f)]; q.globalAlpha = al; q.fillStyle = gr; q.beginPath(); q.moveTo(S[0] - 3, S[1]); q.lineTo(S[0] + 3, S[1]); q.lineTo(B[0], B[1]); q.lineTo(A[0], A[1]); q.fill(); };
            q.filter = `blur(${0.65 * k * soft}px)`; wedge(1, 0.62); q.filter = `blur(${2 * k * soft}px)`; wedge(0.72, 0.42); wedge(0.34, 0.4); q.filter = 'none'; q.globalAlpha = 1;
            q.globalCompositeOperation = 'destination-in'; q.drawImage(beamAir, -90 + 14 * t, -60 - 6 * t, 1840, 1020);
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

    // ---- 7 · sand, dust, sparks ------------------------------------------------------------------------
    const FEET = [[DOG.x + 66 * DOG.k, 798], [DOG.x + 34 * DOG.k, 729]];
    // Wet sand as an effects animator draws it, made like the flames: jets thrown back low from the
    // paw, thick at the root, forked and pointed at the end, necking into clods and drops as they
    // fly. Three flats with a cut edge: mud, the side the fire reaches, a sliver of its light.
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
    const paw = [FEET[0][0] - 8, FEET[0][1] + 6];
    // the heap the paw has just pushed up behind it
    const heap = [[(i, t) => { const n = 26, w = [62, 54, 40][i], h = [21, 15, 11][i], X = paw[0] - 34 - 3 * i, Y = paw[1] + 5 - [0, 3, 8][i]; return [...Array.from({ length: n }, (_, j) => { const u = j / (n - 1), e = pow(sin(PI * pow(u, 0.72)), 0.8) * (0.8 + 0.34 * noise(u * 9 + i * 0.4, 2)); return [X - w + 2 * w * u, Y - h * e]; }), [X + w * 0.6, Y + [5, 0, -4][i]], [X + w * 0.2, Y + [2, -2, -5][i]], [X - w * 0.15, Y + [8, 1, -4][i]], [X - w * 0.55, Y + [3, -1, -4][i]]]; }, 1]];
    const FANBOX = { x: 40, y: 540, w: 480, h: 300 };
    const fanBack = sheet(jets('fan-back', 7, paw, (r, i, n) => ({ a: 0.42 + 0.52 * (i + r()) / n, v: 700 + 260 * r(), w: 30 + 16 * r(), len: 1.0, fork: 3 })), MUD2, FANBOX, 1.1);
    const fan = sheet(jets('fan', 11, paw, (r, i, n) => { const u = (i + r()) / n; return { a: 0.10 + 0.56 * pow(u, 1.3), v: 1010 - 330 * u + 120 * r(), w: 42 - 16 * u + 10 * r(), len: 1.05, fork: 3 }; }), MUD, FANBOX, 0.9, heap);
    // what drips off the paw that has already left the ground
    const toe = [DOG.x + 38 * DOG.k, 736], drip = sheet(jets('drip', 5, toe, (r, i, n) => ({ a: 0.05 + 0.5 * i / n, v: 240 + 220 * r(), w: 12 + 6 * r(), len: 0.8, fork: 2 })), MUD, { x: 200, y: 660, w: 210, h: 150 }, 0.75);
    // clods with three planes, and flecks; on twos, like everything that is drawn
    const grit = mk('grit-3', 150, (r) => ({ f: r() < 0.8 ? 0 : 1, ph: r(), a: PI + 0.10 + 0.95 * pow(r(), 1.2), v: 420 + 640 * r(), s: r() < 0.10 ? 4 + 8 * r() * r() : 1.0 + 2.3 * r(), n: 5 + floor(r() * 3), rt: r() * TAU, sp: (r() - 0.5) * 16, sd: r() * 99 }));
    const clods = (g, t0) => {
        const t = floor(t0 * 12 + 1e-6) / 12;
        for (const e of grit) {
            const p = (e.ph + t * 1.25) % 1, T = p * 0.66, [fx, fy] = e.f ? toe : paw, sv = e.f ? 0.4 : 1, x = fx + cos(e.a) * e.v * sv * T * (1 - 0.3 * T), y = fy + sin(e.a) * e.v * sv * T + 0.5 * GR * T * T; if (y > 822 || (e.f && y > 790)) continue;
            const vx = cos(e.a) * e.v * sv, vy = sin(e.a) * e.v * sv + GR * T, sp = hypot(vx, vy), an = atan2(vy, vx), z = e.s * smooth(0, 0.08, p);
            if (e.s < 4) { const l = z * (1.6 + sp * 0.0032), ca = cos(an), sa = sin(an), h = z * 0.62; g.fillStyle = e.sd > 66 ? '#ffb75c' : e.sd > 30 ? '#8a4738' : '#351b33'; g.beginPath(); g.moveTo(x - ca * l, y - sa * l); g.quadraticCurveTo(x - sa * h, y + ca * h, x + ca * h, y + sa * h); g.quadraticCurveTo(x + sa * h, y - ca * h, x - ca * l, y - sa * l); g.fill(); continue; }
            const P = (k1, ox = 0, oy = 0) => Array.from({ length: e.n }, (_, j) => { const a = e.rt + e.sp * T + j / e.n * TAU, R = z * (0.6 + 0.8 * abs(noise(j * 1.7, e.sd))) * k1; return [x + ox + cos(a) * R, y + oy + sin(a) * R * 0.86]; });
            poly(g, P(1), '#331a30'); g.save(); g.beginPath(); P(1).forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); poly(g, P(1, -z * 0.34, -z * 0.42), '#874539'); poly(g, P(1, -z * 0.9, -z * 0.95), '#ffb55c'); g.restore();
        }
    };
    const sandBehind = (g, t) => put(g, cel2('fan-back', fanBack, t));
    const sand = (g, t) => {
        // rings run out over the water from the paw
        const [fx, fy] = [FEET[0][0] - 2, FEET[0][1] + 6]; g.save(); g.lineCap = 'round';
        for (let i = 0; i < 3; i++) { const p = (i / 3 + t * 0.8) % 1, R = 24 + 120 * p, al = (1 - p) * 0.8; for (const [a0, a1, c] of [[-0.35, 0.55, '#ffc879'], [0.75, 1.5, '#5a3c68'], [-0.9, -0.5, '#d9693a']]) { g.strokeStyle = c; g.globalAlpha = al; g.lineWidth = 2.1 * (1 - 0.6 * p); g.beginPath(); g.ellipse(fx, fy, R, R * 0.12, 0, a0 + 0.2 * noise(i, p * 3), a1); g.stroke(); } }
        g.restore(); put(g, cel2('drip', drip, t)); put(g, cel2('fan', fan, t)); clods(g, t);
    };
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
    const turf = make(() => plate({ x: -60, y: 640, w: 1720, h: 300 }, (g) => {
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
    const litter = make(() => plate({ x: -60, y: 640, w: 1720, h: 300 }, (g) => {
        const r = Motion.rng('litter');
        for (let i = 0; i < 26; i++) { const x = 250 + 1330 * r(), y = 730 + 160 * r(), z = (y - 640) / 160, h = (26 + 40 * r()) * z, l = (0.2 + 0.5 * r()) * h, cold = x > 1250, tip = [x + l, y - h]; if (x < 560 && y > 780) continue; g.strokeStyle = cold ? '#54708e' : '#74403c'; g.lineWidth = 1.2 * z; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l * 0.1, y - h * 0.7, ...tip); g.stroke(); for (let j = 0; j < 7; j++) { const u = j / 7, px = mix(tip[0], x + l * 0.42, u * 0.5), py = mix(tip[1], y - h * 0.72, u * 0.5); g.fillStyle = j % 2 ? (cold ? '#8fc0d4' : '#f0944a') : (cold ? '#4a6685' : '#8e4a3a'); g.beginPath(); g.ellipse(px + (j % 2 ? 1.5 : -1.5) * z, py, 2.6 * z, 1.05 * z, -0.9 + (j % 2 ? 0.7 : -0.2), 0, TAU); g.fill(); } }
        for (let i = 0; i < 22; i++) { const x = 60 + 1500 * r(), y = 700 + 190 * r(), z = (y - 640) / 160, w = (7 + 9 * r()) * z, warm = smooth(1300, 500, x), a = (r() - 0.5) * 0.5, up = r() * 4 * z; if (x > 380 && x < 600 && y > 760) continue; const c = css([mix(120, 226, warm), mix(142, 160, warm), mix(180, 128, warm)]), d = css([mix(50, 96, warm), mix(54, 52, warm), mix(92, 88, warm)]); poly(g, [[x - w, y + a * w], [x - w * 0.1, y - w * 0.18], [x + w, y - a * w * 0.4], [x + w * 0.2, y + w * 0.22]], d); poly(g, [[x - w, y + a * w - up * 0.3], [x - w * 0.1, y - w * 0.18 - up], [x + w * 0.5, y - w * 0.1 - up], [x - w * 0.1, y + w * 0.08]], c); }
        // splinters of the white rail she went through
        for (let i = 0; i < 16; i++) { const x = 90 + 560 * r(), y = 740 + 150 * r(), z = (y - 640) / 160, l = (14 + 34 * r()) * z, a = (r() - 0.5) * 0.9, w = (2.4 + 3 * r()) * z, X = x + cos(a) * l, Y = y + sin(a) * l * 0.4; if (x > 360 && y > 790 && y < 850) continue; poly(g, [[x, y + w * 0.6], [X, Y + w * 0.2], [X + w, Y], [X - w, Y - w * 0.5], [x, y - w * 0.5]], '#6a5a8e'); poly(g, [[x, y - w * 0.5], [X - w, Y - w * 0.5], [X - w * 2, Y - w * 0.1], [x, y]], '#ffbf72'); }
    }));
    // the white rail she has broken through, too near to be sharp
    const nearRail = make(() => { const box = { x: -90, y: 480, w: 1780, h: 460 }, p = plate(box, (g) => {
        const wood = (P, c, l) => { poly(g, P, c); g.save(); g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); g.clip(); g.strokeStyle = 'rgba(60,40,84,.55)'; for (let i = 0; i < 9; i++) { g.lineWidth = 0.8 + (i % 3); g.beginPath(); const y = mix(P[0][1], P[P.length - 1][1], (i + 0.5) / 9), e = mix(P[1][1], P[P.length - 2][1], (i + 0.5) / 9); g.moveTo(P[0][0], y); g.quadraticCurveTo((P[0][0] + P[1][0]) / 2, (y + e) / 2 + 3 * sin(i * 7), P[1][0], e); g.stroke(); } g.restore(); g.strokeStyle = l; g.lineWidth = 4.5; g.beginPath(); g.moveTo(P[0][0], P[0][1] + 2); g.lineTo(P[1][0], P[1][1] + 2); g.stroke(); };
        // left: a post, and the board splintered where she went through
        wood([[-90, 700], [118, 742], [196, 752], [150, 764], [222, 779], [140, 783], [172, 800], [88, 794], [-90, 764]], '#5f5084', '#ffb050');
        poly(g, [[34, 648], [84, 652], [92, 940], [30, 940]], '#6b5b90'); poly(g, [[34, 648], [46, 649], [44, 940], [30, 940]], '#ffb050'); poly(g, [[66, 651], [84, 652], [92, 940], [70, 940]], '#43366a'); poly(g, [[34, 648], [84, 652], [76, 640], [42, 637]], '#d8a27c'); g.fillStyle = '#3a2a50'; for (const [x, y] of [[56, 726], [58, 770]]) { g.beginPath(); g.arc(x, y, 5, 0, TAU); g.fill(); }
    }), c = cv(p.canvas.width, p.canvas.height), g = ctx(c); g.filter = `blur(${2.3 * k}px)`; g.drawImage(p.canvas, 0, 0); return { canvas: c, box }; });
    const nearGrass = make(() => { const box = { x: -90, y: 700, w: 1780, h: 260 }, p = plate(box, (g) => { for (const [x, n, h, w, c] of [[-10, 40, 170, 230, 0], [250, 26, 96, 200, 0], [1610, 44, 190, 250, 1], [1380, 22, 90, 170, 1]]) tuft(g, x, 950, n, h, 'ng' + x, { w, bw: 0.05, bare: 1, hot: 0.55, ...(c ? { lit: '#8cc6dc', cols: ['#0c0f1e', '#141a30', '#1a2340'] } : { cols: ['#120a18', '#1c1024', '#2a162a'] }) }); }), c = cv(p.canvas.width, p.canvas.height), g = ctx(c); g.filter = `blur(${2.4 * k}px)`; g.drawImage(p.canvas, 0, 0); return { canvas: c, box }; });

    // ---- 5 · the dog ----------------------------------------------------------------------------------
    // the key drawing's notes for this pose: which shadows the animator drew, and the few lines inside
    const notes = (b) => {
        const H = (p) => b.d.face.P(p), Q = (p) => b.d.pupFace.P(p), trunk = (n) => /^(body|hind|fore|tail)$/.test(n), pup = (n) => /^pup-(body|hind|fore)$/.test(n);
        return {
            eye: 1.22, pupEye: 1.2, inner: false,
            forms: [
                // the trunk is lit; then the belly, up into the hollow of the flank
                { v: 0, on: trunk, p: [[176, 60], [240, 50], [290, 40], [306, 60], [302, 100], [302, 126], [290, 160], [230, 160], [190, 140], [172, 116], [170, 90]] },
                { on: trunk, p: [[150, 122], [153, 108], [158.6, 101], [166, 97.6], [173.4, 97.8], [181, 102.4], [190, 109], [201, 114.6], [214, 118], [230, 119.4], [247, 117], [262, 112], [274, 105], [282, 106], [288, 120], [294, 140], [284, 152], [236, 154], [190, 138]] },
                // four ribs, blades of shade that lean back from the spine, each its own length
                ...[[205, 91, 197.4, 108.6, 1.9], [216.6, 90.6, 208.4, 112.4, 2.3], [228, 94, 219.8, 114.6, 2.1], [239, 101, 232.4, 115.6, 1.5]].map(([x0, y0, x1, y1, q]) => { const at = (u, d) => [x0 + (x1 - x0) * u - d, y0 + (y1 - y0) * u - d * 0.3]; return { on: trunk, p: [[x0, y0, 1], at(0.3, q * 1.0), at(0.62, q * 1.5), [x1, y1, 1], at(0.66, q * 0.36), at(0.34, q * 0.1)] }; }),
                // the keel of the chest turns right under: the darkest of the three
                { v: 2, on: trunk, p: [[214, 138, 1], [230, 137.4], [248, 133], [264, 126], [276, 118, 1], [283, 126], [290, 138], [270, 146], [240, 152]] },
                { v: 2, on: trunk, p: [[126, 150, 1], [138, 136], [146, 125], [153, 116], [160, 107.6, 1], [158, 118], [150, 130], [138, 145]] },
                // behind the shoulder blade, from the withers to the elbow; the neck and the front of the chest
                { on: trunk, p: [[267, 72, 1], [271, 84], [277, 96], [283, 106], [288, 118], [290, 131], [284, 124], [277, 112], [270, 101], [266, 87]] },
                { on: (n) => trunk(n) || /^(skull|jaw)$/.test(n), p: [[328, 66], [317, 62.6], [308.4, 65.6], [301.4, 71], [295.4, 80], [293.4, 91], [296.4, 101], [301, 110], [302.4, 119], [299, 129], [290.6, 137, 1], [288, 150], [304, 152], [312, 134], [324, 118], [326, 70]] },
                // the foreleg: one plane of light along the top, broken at the wrist
                { on: ['fore'], p: [[300, 128], [330, 126], [400, 170], [404, 200], [340, 196], [290, 160], [288, 144]] },
                { v: 0, on: ['fore'], p: [[303, 135, 1], [318, 130], [340, 144], [362, 160], [378, 176], [398, 182], [392.6, 188.4, 1], [380, 189.2], [369, 186.2], [360, 180], [353.4, 171.6, 1], [343, 164.4], [331, 157.4], [319, 151], [309, 143.6]] },
                // the thigh: the seam of the hamstring, and the tendon over the hock
                { on: trunk, p: [[126, 97, 1], [128, 110], [125.4, 124], [118, 138], [107, 149, 1], [114, 136], [119.6, 122], [122, 110]] },
                { on: trunk, p: [[100, 153, 1], [94, 161], [85, 168.6], [76.6, 176, 1], [82, 166.4], [90, 158.4]] },
                // her head: the ear lit with its fallen edge in shade, the jaw behind the scruff
                { v: 0, on: ['ear'], p: H([[-40, -30], [30, -30], [30, 14], [-40, 14]]) },
                { on: ['ear'], p: H([[15.5, -7.4, 1], [8, -5.6], [-4, -3], [-18, -0.6], [-32, 3, 1], [-30, 9], [-8, 7], [6, 5]]) },
                { on: ['jaw'], p: H([[20, 20], [100, 20], [100, 60], [20, 60]]) },
                // the puppy: skin drawn up into the grip, the flap of the ear, the tucked leg
                { v: 0, on: pup, p: [[336, 72], [352, 60], [374, 58], [376, 80], [360, 92], [344, 92]] },
                { on: pup, p: [[361.4, 66, 1], [364.8, 73], [363.4, 79], [374, 82], [376, 66]] },
                { on: ['pup-jaw'], p: Q([[0, 0], [100, 0], [100, 60], [0, 60]]) },
                { v: 0, on: ['pup-fore'], p: [[330, 84], [380, 84], [380, 130], [330, 130]] },
                { on: ['pup-fore', 'pup-body'], p: [[346.2, 97.4, 1], [351, 104], [358, 110], [364.6, 113.8], [370.6, 119.4], [371, 124, 1], [380, 118], [374, 104], [364, 97], [357.6, 95.4], [351.4, 95]] },
                { on: ['pup-hind'], p: [[330, 128], [350, 124], [352, 150], [338, 150], [332, 140]] },
                { v: 0, on: ['pup-hind'], p: [[336.4, 131.4, 1], [341.4, 133.6], [345.4, 138], [346.4, 142.6, 1], [341.6, 140.6], [338, 136.6]] },
                { on: ['pup-tail'], p: [[300, 120], [350, 120], [350, 155], [300, 155]] },
                { v: 0, on: ['pup-tail'], p: [[317, 124, 1], [319.6, 131], [325, 138], [333, 144, 1], [323, 142], [316, 135]] },
                { v: 0, on: ['pup-ear'], p: Q([[-34, -40], [28, -40], [28, 34], [-34, 34]]) },
                { v: 0, on: ['pup-ear', 'pup-skull'], p: Q([[14, -14], [24, -14], [24, -4], [14, -4]]) },
                { on: ['pup-ear'], p: Q([[11.6, -5, 1], [6, -4], [-3, 1], [-13, 9.5], [-23.4, 20, 1], [-20, 30], [-6, 22], [8, 8]]) },
            ],
            mute: { 'pup-hind': [[315, 108, 8]], 'pup-skull': [[357, 88, 11]], 'pup-body': [[357, 88, 9]], 'pup-jaw': [[356, 90, 14]], 'pup-earFar': [[358, 86, 9]] },
            rims: [[[113.4, 87.6, 1], [110.6, 93], [109.6, 98.4], [107.6, 104], [105.4, 111, 1], [108.4, 108], [111, 102], [112.8, 96], [113.4, 91]]],
            marks: [[[[355.6, 70.4], [350.4, 77], [346.6, 86]], 1.15], [[[351.6, 70.4], [345, 76.6], [339.6, 84.6]], 0.9], [[[360, 70.6], [357.8, 74], [356.6, 77.8]], 0.8]],
            // the worry: the coat folds over the inner end of the eye
            folds: [[H([[38.5, -6.6], [44, -9.2], [50, -7.2], [54.5, -2.6]]), 1.9]],
        };
    };
    const b = Galga.build('carry', DOG.k * k), galga = make(() => Cel.dog(b, notes)), dogBox = { x: DOG.x + b.bx * DOG.k, y: DOG.y + b.by * DOG.k, w: b.w / k, h: b.h / k };
    // the finished cel, already on its pegs: reduced once from the double-size painting, then only laid down
    const cel = make(() => { const box = { x: 290, y: 100, w: 1130, h: 740 }; return plate(box, (g) => { g.imageSmoothingQuality = 'high'; onDog(g); g.drawImage(galga.fine, b.bx, b.by, b.w / b.s, b.h / b.s); }); });
    // her shadow, thrown towards us by the fire: every ground point asks which height of her stands in its light
    const shadow = make(() => { const q = 0.5 * k, w = ceil(grBox.w * q), h = ceil(grBox.h * q), a = new Float32Array(w * h), Z0 = cam.ground(800, 800)[1], ppm = cam.at(0, 0, Z0)[2]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const G = cam.ground(grBox.x + x / q, grBox.y + y / q); if (!G || G[1] > Z0) continue; const H = (Z0 - G[1]) / 0.66, X1 = 800 + (G[0] - H * 0.42) * ppm - DOG.foot[0], Y1 = -H * ppm, cr = cos(-DOG.rot), sr = sin(-DOG.rot), X = DOG.foot[0] + X1 * cr - Y1 * sr, Y = DOG.foot[1] + X1 * sr + Y1 * cr, u = floor((X - dogBox.x) * k), v = floor((Y - dogBox.y) * k); if (u >= 0 && v >= 0 && u < b.w && v < b.h) a[y * w + x] = b.A[v * b.w + u]; }
        const s1 = Cel.blur(a, w, h, 1.3 * q, 2), c = cv(w, h), g = ctx(c), im = g.createImageData(w, h); for (let i = 0; i < w * h; i++) { im.data[i * 4] = 26; im.data[i * 4 + 1] = 15; im.data[i * 4 + 2] = 46; im.data[i * 4 + 3] = 255 * 0.86 * s1[i]; } g.putImageData(im, 0, 0); return { canvas: c, box: grBox }; });
    const celShadow = (() => { const c = cv(b.w + 40, b.h + 40), g = ctx(c); g.filter = `blur(${3 * k}px)`; g.drawImage(galga.canvas, 20, 20); g.filter = 'none'; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#140a1c'; g.fillRect(0, 0, c.width, c.height); return c; })();

    // the fire, exposed from behind, eats a little into her outline: only the edge of the cel takes it
    const edge = (() => { const c = cv(b.w / 2, b.h / 2), g = ctx(c), w = c.width, h = c.height; g.drawImage(galga.canvas, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#000'; g.fillRect(0, 0, w, h); const i = cv(w, h), q = ctx(i); q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.globalCompositeOperation = 'destination-out'; q.drawImage(c, 0, 0); const o = cv(w, h), n = ctx(o); n.filter = `blur(${5 * k}px)`; n.drawImage(i, 0, 0); n.filter = 'none'; n.globalCompositeOperation = 'destination-in'; n.drawImage(c, 0, 0); return o; })();
    const wrap = (g, bg) => { const c = half('wrap', (q) => { q.drawImage(bg, 0, 0, 1600, 900); q.globalCompositeOperation = 'multiply'; q.drawImage(bg, 0, 0, 1600, 900); q.globalCompositeOperation = 'destination-in'; onDog(q); Galga.put(q, b, edge); }); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.9; g.drawImage(c, 0, 0, 1600, 900); g.restore();
        const d = half('wrapWarm', (q) => { const f = q.createLinearGradient(330, 0, 1080, 0); f.addColorStop(0, 'rgba(255,158,78,.85)'); f.addColorStop(0.55, 'rgba(255,164,90,.6)'); f.addColorStop(1, 'rgba(255,170,110,0)'); q.fillStyle = f; q.fillRect(0, 0, 1600, 900); q.globalCompositeOperation = 'destination-in'; onDog(q); Galga.put(q, b, edge); }); g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.8; g.drawImage(d, 0, 0, 1600, 900); g.restore(); };
    // betting slips on the wind, some of them alight
    const slips = mk('slips-5', 34, (r, i) => ({ ph: r(), x: r(), y: 130 + 640 * r(), up: 60 + 240 * r(), v: 0.05 + 0.10 * r(), z: i < 9 ? 12 + 7 * r() : 5 + 5 * r(), a: 14 + 40 * r(), f: 1 + 2 * r(), sp: 2 + 5 * r(), r0: r() * TAU, fire: r() < 0.3, c: r() }));
    // the air is kept clear round the heads and the lamps: things shrink and fade on the way in, nothing pops
    const clear = (q, zones) => zones.reduce((a, [x, y, rx, ry]) => a * smooth(0.85, 1.35, hypot((q[0] - x) / rx, (q[1] - y) / ry)), 1);
    const paper = (g, t) => { for (const e of slips) { const p = (e.ph + t * e.v) % 1, q = spark(e, p); kp = clear(q, [[1215, 390, 190, 210], [905, 170, 85, 80]]); if (kp < 0.05) continue; const tu = sin(e.r0 + t * e.sp), tw = cos(e.r0 * 1.7 + t * e.sp * 0.8), a = e.r0 + t * e.sp * 0.4, w = e.z * kp, h = w * 1.7, P = (u, v) => { const X = u * w * (0.25 + 0.75 * abs(tu)), Y = v * h * (0.35 + 0.65 * abs(tw)) + u * v * w * 0.25; return [q[0] + X * cos(a) - Y * sin(a), q[1] + X * sin(a) + Y * cos(a)]; }, warm = smooth(1300, 500, q[0]), lit = tu > 0;
        poly(g, [P(-0.5, -0.5), P(0.5, -0.5), P(0.5, 0.5), P(-0.5, 0.5)], lit ? css([mix(168, 255, warm), mix(192, 214, warm), mix(222, 150, warm)]) : css([mix(74, 128, warm), mix(80, 66, warm), mix(128, 72, warm)])); poly(g, [P(-0.5, 0.05), P(0.5, 0.0), P(0.5, 0.5), P(-0.5, 0.5)], lit ? css([mix(140, 238, warm), mix(160, 176, warm), mix(198, 116, warm)]) : css([mix(58, 100, warm), mix(62, 46, warm), mix(106, 62, warm)]));
        if (e.z > 9 && lit) { g.strokeStyle = 'rgba(110,60,70,.7)'; g.lineWidth = 0.9; for (let j = 0; j < 5; j++) { const A = P(-0.34, -0.36 + j * 0.15), B = P(j === 3 ? 0.05 : 0.32, -0.36 + j * 0.15); g.beginPath(); g.moveTo(...A); g.lineTo(...B); g.stroke(); } }
        if (e.fire) { const m = P(0.5, 0.5), T = { x: m[0], y: m[1] + 2, h: h * 1.3, w: w * 0.8, lean: -0.5, curl: 0.7, ph: e.ph, rate: 1.4 }; poly(g, [P(0.5, 0.5), P(0.5, 0.0), P(0.1, 0.5)], '#2a1020'); g.fillStyle = '#e2521a'; trace(g, Cel.tongue(T, t)); g.fill(); g.fillStyle = '#ffd070'; trace(g, Cel.tongue(T, t, 0.6, 0.5)); g.fill(); } } };

    const draw = (g, t) => {
        const d12 = floor(t * 12 + 1e-6), wv = Motion.rng('weave' + round(t * 24)), fl = 0.94 + 0.12 * Motion.rng('flicker' + d12)(); g.translate((wv() - 0.5) * 0.6, (wv() - 0.5) * 0.5);
        const hv = 3 * sin(t * 1.7), D1 = [1478, 92 + hv, 1.18], D2 = [1128, 66 - hv, 0.72], sw = 6 * sin(t * 0.9 - 0.9);
        put(g, sky, 2 * (t - 1), 0);
        const fb = cel2('back', fireBack, t), fs = cel2('steps', fireSteps, t);
        cone(g, [D2[0] - 6, D2[1] + 14], [540, 22 + sw], [640, 262 + sw], 0.34, t, 'b', sky.cold, 0, 4);
        put(g, far);
        tower(g, -20.6, 44, 19, 0, 't1', 0); { for (const [x, w, a] of [[40, 330, 0.95], [330, 300, 0.9], [600, 240, 0.8], [800, 170, 0.6]]) { const y = roofY(x) + 20, q = g.createRadialGradient(x, y, 10, x, y, w); q.addColorStop(0, `rgba(214,78,26,${a})`); q.addColorStop(0.45, `rgba(176,44,28,${a * 0.62})`); q.addColorStop(1, 'rgba(120,24,44,0)'); g.fillStyle = q; g.fillRect(x - w, y - w, 2 * w, 2 * w); } } Cel.halation(g, fb.canvas, fb.box, 60, 0.5 * fl); put(g, fb);
        tower(g, -9.6, 46, 21, 0.60 + 0.02 * t, 't2', 0.3);
        { const top = [858 + 6 * t, 196 + 5 * t], r = Motion.rng('rack' + floor(t * 12 + 1e-6)); g.strokeStyle = '#1a0d1e'; g.lineCap = 'round'; for (const [x, y, cx, cy, w] of [[700, 372, 690, 210, 1.5], [974 + 8 * sin(t * 5), 292, 968, 226, 1.3], [918 + 6 * sin(t * 7), 306, 880, 262, 1.1]]) { g.lineWidth = w; g.beginPath(); g.moveTo(...top); g.quadraticCurveTo(cx, cy, x, y); g.stroke(); }
          g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 26; i++) { const a = r() * TAU, l = 8 + 46 * r() * r(), e = 1 + 5 * r(), x = top[0] + 88 + cos(a) * e, y = top[1] - 36 + sin(a) * e, x1 = x + cos(a) * l, y1 = y + sin(a) * l + l * l * 0.008; g.strokeStyle = r() < 0.5 ? 'rgba(255,220,150,.9)' : 'rgba(255,140,50,.8)'; g.lineWidth = 0.7 + r(); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + x1) / 2, (y + y1) / 2 - 2, x1, y1); g.stroke(); } g.restore(); flare(g, top[0] + 88, top[1] - 36, 46, 0.6); }
        put(g, standBack); put(g, fs); put(g, standFront); Cel.halation(g, fs.canvas, fs.box, 16, 0.5 * fl); Cel.halation(g, fb.canvas, fb.box, 26, 0.35 * fl);
        put(g, fence);
        // the ground, and in its water the same night upside down
        const mirror = Motion.layer(env, 'mirror', (q) => { q.setTransform(1, 0, 0, 1, 0, 0); const src = g.canvas, H = src.height, hy = 640 * k; q.filter = `blur(${0.9 * k}px)`; q.save(); q.beginPath(); q.rect(0, hy, src.width, H - hy); q.clip(); for (let y = ceil(hy); y < H; y += 6) { const d = (y - hy) / (H - hy), w = (0.4 + 7 * d) * k * noise(y * 0.045 / k, 3 + t * 1.6); q.save(); q.beginPath(); q.rect(0, y, src.width, 6.5); q.clip(); q.setTransform(1, 0, 0.0, -1, w, 2 * hy); q.drawImage(src, 0, 0); q.restore(); } q.restore(); q.filter = 'none'; q.setTransform(k, 0, 0, k, 0, 0); q.save(); q.translate(0, 1604); q.scale(1, -1); q.globalAlpha = 0.85; put(q, cel); q.restore(); q.globalCompositeOperation = 'multiply'; q.fillStyle = '#c9a9b8'; q.fillRect(0, 640, 1600, 260); q.globalCompositeOperation = 'screen'; { const f = q.createLinearGradient(850, 0, 1500, 0); f.addColorStop(0, 'rgba(50,90,120,0)'); f.addColorStop(1, 'rgba(60,112,140,.5)'); q.fillStyle = f; q.fillRect(0, 640, 1600, 260); } for (let i = 0; i < 26; i++) { const y = 712 + i * 7.5, w = 1 - i / 34, n = noise(i * 1.7, t * 1.3), cx = 1556 + 26 * n, hw = 150 * w * (0.75 + 0.35 * noise(i * 2.3, 5 + t)), f = q.createLinearGradient(cx - hw, 0, cx + hw, 0); f.addColorStop(0, 'rgba(110,190,220,0)'); f.addColorStop(0.3, 'rgba(120,200,226,.34)'); f.addColorStop(0.5, 'rgba(190,240,250,.62)'); f.addColorStop(0.7, 'rgba(120,200,226,.34)'); f.addColorStop(1, 'rgba(110,190,220,0)'); q.fillStyle = f; q.fillRect(cx - hw, y, hw * 2, 7.6); } q.globalCompositeOperation = 'destination-in'; q.drawImage(ground.puddles, grBox.x, grBox.y, grBox.w, grBox.h); });
        put(g, ground); put(g, shadow); Motion.drawLayer(g, env, mirror);
        { const v = cel2('verge', verge, t); Cel.halation(g, v.canvas, v.box, 9, 0.55 * fl); put(g, v); } put(g, rails); hare(g, t);
        put(g, litter); put(g, turf);
        // cold light on the sand, just ahead of her
        cone(g, [D1[0] + 2, D1[1] + 22], [1402 + sw, 716], [1712 + sw, 706], 0.8, t, 'a');
        for (const [op, al] of [['overlay', 0.9], ['screen', 0.5]]) { g.save(); g.globalCompositeOperation = op; g.globalAlpha = al; g.translate(1556 + sw, 712); g.scale(1, 0.085); const q = g.createRadialGradient(0, 0, 0, 0, 0, 172); q.addColorStop(0, 'rgba(214,248,255,1)'); q.addColorStop(0.72, 'rgba(150,216,238,.8)'); q.addColorStop(0.88, 'rgba(110,180,214,.4)'); q.addColorStop(1, 'rgba(60,120,170,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 172, 0, TAU); g.fill(); g.restore(); }
        drone(g, D2[0], D2[1], D2[2], -0.08, t, 1.15); flare(g, D2[0] - 8, D2[1] + 13, 70, 0.9);
        drone(g, D1[0], D1[1], D1[2], 0.07, t, -0.05); flare(g, D1[0] + 2, D1[1] + 23, 120, 1);
        sandBehind(g, t); sparks(g, t); paper(g, t);
        const plateBehind = half('behind', (q) => { q.filter = `blur(${7 * k}px)`; q.drawImage(g.canvas, 0, 0, 1600, 900); });
        g.save(); g.translate(5, 7); onDog(g); g.globalAlpha = 0.34; const u = 20 / b.s; g.drawImage(celShadow, b.bx - u, b.by - u, celShadow.width / b.s, celShadow.height / b.s); g.restore();
        put(g, cel); wrap(g, plateBehind);
        sand(g, t);
        put(g, nearRail); put(g, nearGrass); nearSparks(g, t);
    };
    return { draw };
}
