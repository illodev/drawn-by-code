// Section c2 · the kennels opened, the drones · '80s anime cel · C06 C07 C09 C10 C11 C12 C26–C31.
//
// The first half pays off the slow part: the corridor, the lever and the tunnel of A, burning now
// at the far end. The second half is cold: white lamps over a dark bridge, and the pack that
// takes them out of the air. The sets are painted once (`board`, `plate`), then only laid down.
(() => {
    const { sin, cos, PI, min, max, abs, floor, ceil, round, hypot, pow, sqrt, atan2, exp, tan } = Math, TAU = PI * 2, S = 'c2';
    const { clamp, mix, smooth, cv, ctx, hex, css, noise, fbm, ramp, trace } = Cel, rng = Motion.rng;
    const on2 = (t) => floor(t * 12 + 1e-6) / 12;                                     // drawn on twos
    const out3 = (u) => 1 - pow(1 - clamp(u), 3), in3 = (u) => pow(clamp(u), 3), back = (u, s = 1.7) => { u = clamp(u) - 1; return u * u * ((s + 1) * u + s) + 1; };
    const beatIn = (sh, t) => Song.beats(t) - Song.beats(sh.a);                      // beats since the cut
    const pulse = (t, d = 5) => exp(-d * Song.beat(t));                              // 1 on the beat, dying
    const poly = (g, P, c) => { if (c) g.fillStyle = c; g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); };
    const line = (g, a, b, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
    const glow = (g, x, y, r, c, a, op = 'screen', sy = 1) => { const q = hex(c), G = g.createRadialGradient(0, 0, 0, 0, 0, r); G.addColorStop(0, css(q, a)); G.addColorStop(0.25, css(q, a * 0.62)); G.addColorStop(0.55, css(q, a * 0.2)); G.addColorStop(1, css(q, 0)); g.save(); g.globalCompositeOperation = op; g.translate(x, y); g.scale(1, sy); g.fillStyle = G; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore(); };
    // zoom about a point: the picture grows by z
    const about = (g, x, y, z, fn) => { g.save(); g.translate(x, y); g.scale(z, z); g.translate(-x, -y); fn(g); g.restore(); };

    // ---- plates --------------------------------------------------------------------------------
    const plate = (name, env, box, fn, extra = '') => Store.plate(S, name, env, box, fn, extra), show = Store.show;
    // a board: every pixel's colour and the way the brush runs, by hand, then painted over with the brush.
    // px(x, y, out) → fills out = [r, g, b, flow, alpha]
    const SIZES = [[60, 10, 2.4, 0], [28, 5, 3, 14], [14, 3, 4, 18], [7, 1.9, 4, 26]];
    const board = (name, env, box, px, o = {}, extra = '') => Store.plate(S, name, env, box, (g, k) => {
        const w = g.canvas.width, h = g.canvas.height, p = Cel.picture(w, h), q = [0, 0, 0, 0, 1]; if (o.alpha) p.A = new Float32Array(w * h);
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { q[3] = 0; q[4] = 1; px(box[0] + (x + 0.5) / k, box[1] + (y + 0.5) / k, q); p.R[i] = q[0]; p.G[i] = q[1]; p.B[i] = q[2]; p.F[i] = q[3]; if (o.alpha) p.A[i] = q[4]; }
        return Cel.toCanvas(Cel.brushwork(p, { k, seed: name, jitter: 6, wander: 0.35, dry: 0.3, sizes: SIZES, ...o }));
    }, px.toString() + JSON.stringify(o) + extra);
    // the same, from shapes laid down flat: sketch(g) → repainted with the brush
    const gouache = (name, env, box, sketch, o = {}, extra = '') => Store.plate(S, name, env, box, (g, k) => { g.lineCap = 'round'; g.lineJoin = 'round'; sketch(g); return Cel.toCanvas(Cel.brushwork(Cel.fromCanvas(g.canvas, o.flow ?? 0.1, true), { k, seed: name, jitter: 6, wander: 0.4, sizes: [[30, 7, 3, 0], [14, 3.6, 3, 14], [7, 2, 4, 22]], ...o })); }, sketch.toString() + JSON.stringify(o) + extra);
    // a scratch canvas at a fraction of the picture's size, for soft light
    const step = (v) => round(v * 20) / 20;
    const scr = new Map(), scratch = (env, name, q, fn) => { const w = ceil(1600 * env.k * q), h = ceil(900 * env.k * q); let c = scr.get(name); if (!c || c.width !== w) scr.set(name, c = cv(w, h)); const g = ctx(c); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none'; g.clearRect(0, 0, w, h); g.setTransform(env.k * q, 0, 0, env.k * q, 0, 0); g.save(); fn(g); g.restore(); return c; };

    // ---- the dogs --------------------------------------------------------------------------------
    // Two lights: the fire at the end of the corridor, and the white lamps from above.
    const EMBER = { coat: ['#f7dcc0', '#75609c', '#3d2f66'], cap: ['#c4682f', '#653252', '#3d2146'], far: ['#8f78ab', '#4f417c', '#33285a'], farCap: ['#7a4350', '#4c2c50', '#341f42'], rim: '#ffb648', rimCap: '#ff9a35' };
    const COLD = { coat: ['#eef5f4', '#7388b6', '#333a68'], cap: ['#bd7345', '#5d4168', '#37284c'], far: ['#8fa2c8', '#4b5b90', '#2b3260'], farCap: ['#7d5d60', '#473a60', '#2c2548'], rim: '#ffffff', rimCap: '#ffd9a6', ink: '#181631', fold: '#7c4a44' };
    const L_FAR = { light: [-0.78, -0.52, 0.12], rim: [-0.9, -0.42], pal: EMBER }, L_FARX = { light: [0.78, -0.52, 0.2], rim: [0.9, -0.42], pal: EMBER }, L_FARR = { light: [-0.5, -0.8, 0.3], rim: [-0.72, -0.7], pal: EMBER }, L_TOP = { light: [-0.22, -0.86, 0.34], rim: [-0.2, -0.98], pal: COLD };
    const kept = new Map(), dog = (pose, o = {}) => { const k = (typeof pose === 'string' ? pose : pose.name) + JSON.stringify(o); let s = kept.get(k); if (!s) kept.set(k, s = Cast.dog('cel', plainly(pose, o), o)); return s; };
    // a dog of another coat, side on, goes through `other`: her orange hood and ears are hers alone
    const plainly = (pose, o) => typeof pose === 'string' && o.coat && o.coat !== 'white' && Galga.D[pose] && !/^(face|pupFace|front|away|top)/.test(pose) ? { ...other(pose, o.coat, { ...(o.number ? { number: o.number } : {}), ...o.pose, ...(o.head ? { head: o.head } : {}) }) } : pose;
    const L_TOPX = { ...L_TOP, light: [0.22, -0.86, 0.34], rim: [0.2, -0.98] };
    const has = (n) => !!Galga.D[n];
    // the first of these drawings that exists already (others are being drawn beside us)
    const first = (...n) => n.find(has) ?? n[n.length - 1];
    // any standing drawing of hers with the puppy hanging from her mouth, as in Galga.D.carry
    const withPup = (name, { swing = 0.3, ...head } = {}) => {
        const id = name + '+pup' + JSON.stringify([swing, head]); let d = kept.get(id); if (d) return d;
        d = Galga.D[name]({ head: { gape: 0.24, ...head } }); const pup = Galga.D.pupCarried({ head: { x: 13, y: 11 } }), m = d.face.P([[86, 34.5]])[0], at = { x: m[0], y: m[1], rot: swing, k: 0.86 }, pl = (p) => Galga.place(p, at);
        d.parts.splice(d.parts.findIndex((q) => q.n === 'skull'), 0, ...Galga.graft(pup, at, 'pup-'));
        d.feet = [...(d.feet ?? []), ...pup.feet.map(([n, x, y, r, k]) => ['pup-' + n, ...pl([[x, y]])[0], r + at.rot, k * at.k])];
        const [x, y, w, h] = d.box, x1 = max(x + w, m[0] + 120), y1 = max(y + h, m[1] + 130), y0 = min(y, m[1] - 60); d.box = [x, y0, x1 - x, y1 - y0];
        d.pupFace = { ...pup.face, K: pup.face.K * at.k, rot: pup.face.rot + at.rot, P: (q) => pl(pup.face.P(q)), jaw: (q) => pl(pup.face.jaw(q)) }; d.pupAt = at; d.name = id; kept.set(id, d); return d;
    };

    // A drawing between two others: every contour of `b` is laid on that of `a` with the same number of points, and stops at v.
    // It goes into Galga.D under `name`, so that coats, shade and shadow treat it as any other.
    const ringed = (p, n = 72) => { const q = Galga.open([...p, p[0]].map(([x, y]) => [x, y]), 6), L = [0]; for (let i = 1; i < q.length; i++) L.push(L[i - 1] + hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1])); const out = []; let j = 0; for (let i = 0; i < n; i++) { const d = L[L.length - 1] * i / n; while (L[j + 1] < d) j++; const f = (d - L[j]) / (L[j + 1] - L[j] || 1); out.push([mix(q[j][0], q[j + 1][0], f), mix(q[j][1], q[j + 1][1], f)]); } return out; };
    const lerpP = (p, q, v) => p.map((a, i) => a.map((x, j) => mix(x, q[i][j] ?? x, v)));
    const blend = (p, q, v) => { if (p.length === q.length) return lerpP(p, q, v); const a = ringed(p), b = ringed(q), n = a.length, m = (r) => [r.reduce((s, z) => s + z[0], 0) / n, r.reduce((s, z) => s + z[1], 0) / n], A = m(a), B = m(b); let best = 1e18, k = 0; for (let s = 0; s < n; s++) { let d = 0; for (let i = 0; i < n; i += 3) { const u = a[i], w = b[(i + s) % n]; d += (u[0] - A[0] - w[0] + B[0]) ** 2 + (u[1] - A[1] - w[1] + B[1]) ** 2; } if (d < best) { best = d; k = s; } } return a.map((u, i) => lerpP([u], [b[(i + k) % n]], v)[0]); };
    const tween = (name, a, b, v) => { Galga.D[name] ??= (u) => {
        const A = typeof a === 'string' ? Galga.D[a](u) : a(u), B = typeof b === 'string' ? Galga.D[b](u) : b(u), dx = A.at[0] - B.at[0], dy = A.at[1] - B.at[1], mv = (p) => p.map((q) => [q[0] + dx, q[1] + dy, ...q.slice(2)]), near = v < 0.5 ? A : B, un = (l) => (near === A ? l : l && mv(l));
        const parts = A.parts.map((p) => { const q = B.parts.find((z) => z.n === p.n); if (!q) return p; const Q = mv(q.p), l = near === A ? p : q; return { ...p, p: blend(p.p, Q, v), soft: p.soft && q.soft && p.soft.length === q.soft.length ? lerpP(p.soft, mv(q.soft), v) : un(l.soft), bumps: p.bumps && q.bumps && p.bumps.length === q.bumps.length ? lerpP(p.bumps, mv(q.bumps), v) : un(l.bumps) }; });
        const both = (f) => (pts) => { const p = A.face[f](pts), q = mv(B.face[f](pts)); return lerpP(p, q, v); }, lists = (k) => (A[k] && B[k] ? A[k].map((p, i) => (B[k][i] ? blend(p, mv(B[k][i]), v) : p)) : A[k]);
        const face = { ...near.face, P: both('P'), jaw: both('jaw'), eye: lerpP([A.face.eye], mv([B.face.eye]), v)[0], rot: mix(A.face.rot, B.face.rot, v), gape: mix(A.face.gape ?? 0, B.face.gape ?? 0, v), o: { ...near.face.o, twixt: [name, v] } };
        let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of parts) for (const [x, y] of p.p) { x0 = min(x0, x); y0 = min(y0, y); x1 = max(x1, x); y1 = max(y1, y); }
        return { ...A, name, parts, cap: lists('cap'), spots: lists('spots'), feet: A.feet?.map((f) => { const q = B.feet?.find((z) => z[0] === f[0]); return q ? [f[0], mix(f[1], q[1] + dx, v), mix(f[2], q[2] + dy, v), ...f.slice(3)] : f; }), marks: undefined, face, box: [floor(x0 - 9), floor(y0 - 9), ceil(x1 - x0 + 21), ceil(y1 - y0 + 18)] }; }; return name; };
    // the leap with its near foreleg in one clean line: the fold at the elbow crossed itself there
    Galga.D.leapC = (u) => { const d = Galga.D.leap(u), f = d.parts.find((p) => p.n === 'fore'); f.flat = 0.3; f.soft = [...f.soft, [253, 30, 13]]; f.p = [[286.5, 42.6], [273, 48], [262, 49.4], [254.6, 44], [253.4, 34], [256.4, 23], [259.6, 12], [260.5, 3.3], [261.8, -13.7], [275.1, -20.9], [291.4, -12.9], [297.6, 2], [294, 16], [286, 27], [300, 26.6], [316.8, 26.4], [324.4, 31.4], [319, 42], [315, 49.6], [314, 56.5], [311.6, 61.8], [307.6, 62.6], [303.4, 57], [301, 48.5], [303, 41.6], [298, 40]]; f.bumps = f.bumps.filter((_, i) => i !== 1 && i !== 2); return d; };
    tween('take1', 'launch', 'leapC', 0.5); tween('duck', 'stand', 'crouch', 0.62); tween('spring', 'crouch', 'leapC', 0.5);

    // the other dogs have neither her hood nor her saddle, from any side
    const plain = new Map(), other = (name, coat, pose) => { const id = name + (coat === 'white' ? '' : '-plain') + JSON.stringify(pose ?? 0); let d = plain.get(id); if (!d) { d = Galga.D[name](pose ?? {}); if (coat !== 'white') { d.parts = d.parts.map((p) => (p.mat === 'ear' || p.mat === 'cap' ? { ...p, mat: 'coat' } : p.cap ? { ...p, cap: [] } : p)); d.cap = undefined; d.spots = []; } d.name = id; plain.set(id, d); } return d; };

    // ================ THE CORRIDOR (plan in dev/DRAFT.md) ===================================
    // metres: x right, y up, z away; the eye at 0.55 m. F is the lens.
    const F = 1030, HW = 1.2, YS = 1.75, RV = 0.85, ZE = 11, DZ = (i) => 2.6 + 1.6 * i, DW = 1, DH = 1.6, archY = (u) => DH - 0.26 * (2 * u - 1) * (2 * u - 1);
    const P3 = (x, y, z) => [800 + F * x / z, 400 - F * (y - 0.55) / z, F / z];
    // close to the end the light only grazes the wall: without this the mouth of the tunnel burns out into a ring
    const grazed = (dz) => 0.22 + 0.78 * smooth(0.4, 3.0, dz);
    const fireOnWall = (z, y) => { const dz = ZE + 0.3 - z, d2 = HW * HW + dz * dz + (y - 1.1) * (y - 1.1); return (7.5 * HW / sqrt(d2) / (d2 + 0.6) + 0.30 * exp(-dz / 3.6)) * grazed(dz) + 0.05; };
    const HALL = ramp([[0, '#0e0a1a'], [0.12, '#1b1230'], [0.26, '#331b42'], [0.42, '#62274c'], [0.58, '#a53c37'], [0.74, '#e06c27'], [0.88, '#f9a53b'], [1, '#ffdc8c']]);
    // bricks: a tone for each one, its joints, and patches where the wall has lost its face
    const brick = (u, v, bl = 0.24, bh = 0.078) => { const r = floor(v / bh), uu = u / bl + (r & 1) * 0.5, c = floor(uu), fu = uu - c, fv = v / bh - r, id = noise(c * 3.17 + 5, r * 7.31 + 2); return [id, fu * bl, (1 - fu) * bl, fv * bh, (1 - fv) * bh]; };
    const doorAt = (y, z) => { const i = floor((z - 2.6) / 1.6); if (i < 0 || i > 4) return null; const u = z - DZ(i); return u < DW ? { i, u, top: archY(u) } : { i, u, top: 0 }; };
    const inArch = (x, y) => y < 1.35 ? 0.78 - abs(x) : 0.78 - hypot(x, (y - 1.35) * 1.02);
    const hall = (env) => board('hall', env, [-80, -50, 1760, 1000], (sx, sy, q) => {
        const dx = (sx - 800) / F, dy = -(sy - 400) / F, Y0 = 0.55; let t = ZE, s = 'end';
        if (dy < 0 && -Y0 / dy < t) { t = -Y0 / dy; s = 'floor'; }
        if (HW / abs(dx) < t) { const y = Y0 + dy * HW / abs(dx); if (y < YS && y > 0) { t = HW / abs(dx); s = 'wall'; } }
        if (s !== 'wall' && dy > 0) { const a = dx * dx / (HW * HW) + dy * dy / (RV * RV), b = 2 * dy * (Y0 - YS) / (RV * RV), c = (Y0 - YS) * (Y0 - YS) / (RV * RV) - 1, D = b * b - 4 * a * c; if (D > 0) { const r = (-b + sqrt(D)) / (2 * a); if (r < t && Y0 + dy * r >= YS - 1e-3) { t = r; s = 'vault'; } } }
        const x = dx * t, y = Y0 + dy * t, z = t, n = fbm(sx * 0.012, sy * 0.012, 3); let v = 0, cool = 0;
        if (s === 'end') { const a = inArch(x, y); if (a > 0) { q[4] = 0; q[0] = 250; q[1] = 150; q[2] = 50; return; } v = 0.15 + 0.42 * exp(a * 11) + 0.03 * n; q[3] = PI / 2; }
        else if (s === 'floor') {
            // flags, worn along the middle, and wet: the arch lies in them upside down
            const row = floor(z / 0.55), ux = x / 0.6 + (row & 1) * 0.5, col = floor(ux), jx = min(ux - col, 1 - ux + col) * 0.6, jz = (z / 0.55 - row) * 0.55, id = noise(col * 5.3 + 1, row * 3.7), w = 0.5 + 0.5 * fbm(x * 3.1 + id * 2, z * 1.7, 3);
            const wob = 0.10 * noise(x * 9, z * 14) + 0.06 * id, ex = dx * ZE + wob * 1.2, ey = Y0 * (ZE - z) / z * (1 + 0.5 * wob), a = inArch(ex, ey), F0 = 0.42 + 0.5 * exp(-z / 3);
            const dz = ZE + 0.4 - z, lit = 0.10 + 2.6 / (dz * dz + 2.2) + 0.05 * id + 0.06 * n;
            v = lit + smooth(-0.35, 0.18, a) * F0 * (0.55 + 0.75 * w) * smooth(0.8, 2.2, z + 1.2) + 0.16 * exp(-pow(x / 0.55, 2)) * w; v -= (jz < 0.03 + 0.004 * z || jx < 0.016 + 0.003 * z ? 0.12 : 0) * (1 - 0.4 * smooth(4, 9, z)); v += jz > 0.5 ? 0.05 : 0; v -= 0.12 * smooth(0.8, 1.18, abs(x));
            q[3] = 0.03;
        } else if (s === 'wall') {
            const d = doorAt(y, z), o = d && d.top && y < d.top; q[3] = atan2(sy - 400, sx - 800);
            if (o) {   // the thickness of the wall, then the cell
                const xi = HW + 0.24, ti = xi / abs(dx), zi = ti, z1 = DZ(d.i) + DW; if (zi > z1) { const yy = Y0 + dy * z1 / 1, b = brick(abs(dx) * z1, Y0 + dy * z1, 0.12, 0.078); v = 0.13 + 0.05 * b[0] - 0.05 * smooth(1.1, 0, Y0 + dy * z1) + 0.02 * d.i; } else { v = 0.035 + 0.03 * n; cool = 1; }
            } else {
                const b = brick(z, y), e = fireOnWall(z, y), wear = smooth(-0.15, 0.45, fbm(z * 1.3 + (dx < 0 ? 40 : 0), y * 2.1, 3)); v = 0.06 + e * (0.82 + 0.34 * b[0]) + 0.05 * n + 0.035 * b[0];
                const joint = min(b[1], b[2]) < 0.012 + 0.002 * z || min(b[3], b[4]) < 0.009 + 0.0016 * z; if (joint) v -= 0.10 * (1 - 0.6 * wear) * (0.6 + e); v += b[2] < 0.05 && !joint ? 0.10 * e : 0;   // the end of each brick turned to the fire
                v += 0.07 * wear * e; v *= 1 - 0.35 * smooth(0.5, 0, y); v *= 1 - 0.4 * smooth(YS - 0.35, YS, y);
                if (d && d.top) { const f = min(d.u, DW - d.u), over = y - d.top; if (over < 0.13) v = v * 0.8 + 0.10 * e + 0.03; }       // the lintel
                else if (d) { const f = min(d.u - DW, 1.6 - d.u); if (f < 0.1 && y < DH) v = v * 0.86 + 0.16 * e + 0.02; if (1.6 - d.u < 0.03 && y < DH) v += 0.5 * e + 0.12; }   // the jambs; the arris that catches the fire
                cool = 0.3 * smooth(4, 1.4, z);
            }
        } else {
            const a = atan2((y - YS) / RV, x / HW), b = brick(z, a * 1.05, 0.24, 0.085), dz = ZE + 0.3 - z, e = (5.4 * 1.2 / sqrt(1.4 + dz * dz) / (1.4 + dz * dz + 1) + 0.22 * exp(-dz / 4)) * grazed(dz) + 0.03; q[3] = atan2(sy - 400, sx - 800);
            v = 0.05 + e * (0.85 + 0.3 * b[0]) + 0.05 * n; if (min(b[1], b[2]) < 0.012 + 0.002 * z || min(b[3], b[4]) < 0.009 + 0.002 * z) v -= 0.07 * (0.4 + e); { const rz = ((z - 1.8) / 3.2 % 1 + 1) % 1 * 3.2; if (rz < 0.28) v = v * 0.9 + (rz > 0.24 ? 0.18 * e + 0.05 : -0.02); }
        }
        HALL(clamp(v), q); if (cool) { q[0] = mix(q[0], q[0] * 0.7 + 6, cool); q[1] = mix(q[1], q[1] * 0.9 + 9, cool); q[2] = mix(q[2], q[2] * 1.05 + 20, cool); }
    }, { alpha: true, jitter: 5 }, 'v2' + [fireOnWall, grazed, brick, doorAt, archY, inArch]);

    // the furnace behind the arch: three flats on twos
    const mk = (seed, n, f) => { const r = rng(seed); return Array.from({ length: n }, (_, i) => f(r, i, n)); };
    const endFire = (k) => ({ box: { x: 690, y: 230, w: 220, h: 250 }, q: k, k, soft: 1.1, deep: 9, masses: [[(i) => { const Y = [404, 424, 444][i], P = [[690, 480]]; for (let x = 690; x <= 910; x += 14) P.push([x, Y + 12 * noise(x * 0.05, i * 4)]); P.push([910, 480]); return P; }, 2]],
        tongues: mk('hall-fire', 15, (r, i, n) => ({ x: 700 + 200 * (i + r()) / n, y: 470, h: 90 + 150 * r(), w: 18 + 14 * r(), lean: 0.1 + 0.2 * r(), curl: r() < 0.6 ? 0.8 : -0.8, ph: r(), rate: 0.7 + 0.5 * r(), lv: 2 })), licks: mk('hall-licks', 8, (r) => ({ x: 720 + 160 * r(), y: 330, h: 30 + 30 * r(), w: 9 + 8 * r(), lean: 0.4, curl: 1, ph: r(), rate: 0.7, rise: 70 })) });
    const fires = new Map(), flames = (name, o, t) => { const d = floor(t * 12 + 1e-6), e = fires.get(name); if (e && e.d === d) return e.v; const v = Cel.fire(o, d / 12); fires.set(name, { d, v }); return v; };
    const layFire = (g, f) => g.drawImage(f.canvas, f.box.x, f.box.y, f.box.w, f.box.h);
    const flicker = (t) => 0.92 + 0.16 * rng('hall-f' + floor(t * 12 + 1e-6))();

    // iron: a bar between two points of the corridor, dark, with the fire on its far side
    const iron = (g, a, b, th, hot, side = 1, col = '#150d1d') => { const w = max(1, th * (a[2] + b[2]) / 2); line(g, a, b, w, col); if (hot > 0.04) { const d = hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / d * w * 0.34 * side, ny = (b[0] - a[0]) / d * w * 0.34 * side; g.globalAlpha = min(1, 0.3 + hot); line(g, [a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], max(0.7, w * 0.3), hot > 0.55 ? '#ffb347' : hot > 0.25 ? '#ec6f26' : '#9c3a35'); g.globalAlpha = 1; } };
    // a bent bar as one stroke, its lit edge moved towards the fire
    const bow = (g, P, th, hot, dx) => { const w = max(1, th * (P[0][2] + P[P.length - 1][2]) / 2); g.save(); g.lineJoin = 'round'; for (const [col, q, d, al] of [['#150d1d', 1, 0, 1], [hot > 0.55 ? '#ffb347' : hot > 0.25 ? '#ec6f26' : '#9c3a35', 0.3, 0.34, min(1, 0.3 + hot)]]) { g.globalAlpha = al; g.strokeStyle = col; g.lineWidth = max(0.7, w * q); g.beginPath(); P.forEach((p, i) => (i ? g.lineTo(p[0] + dx * w * d, p[1] + (dx ? 0 : w * d)) : g.moveTo(p[0] + dx * w * d, p[1] + (dx ? 0 : w * d)))); g.stroke(); } g.restore(); };
    // a door: side -1 left, 1 right; open 0..1 swings its near edge into the corridor
    const door = (g, side, i, open = 0) => {
        const z1 = DZ(i) + DW, a = open * 1.75, hot = clamp(0.16 + fireOnWall(DZ(i) + 0.5, 1) * 1.1), Q = (u, y) => P3(side * (HW - 0.02) - side * sin(a) * u * DW, y, z1 - cos(a) * u * DW); g.lineCap = 'butt';
        const top = (u) => archY(u) - 0.05; for (let j = 0; j <= 6; j++) { const u = 0.04 + 0.92 * j / 6; iron(g, Q(u, 0.05), Q(u, top(u)), j % 6 ? 0.026 : 0.045, hot, side); }
        for (const y of [0.07, 0.8]) iron(g, Q(0.02, y), Q(0.98, y), 0.045, hot, -1); bow(g, Array.from({ length: 13 }, (_, j) => { const u = 0.04 + 0.92 * j / 12; return Q(u, top(u)); }), 0.045, hot, 0);
        { const p = [Q(0.86, 0.74), Q(1.0, 0.74), Q(1.0, 0.95), Q(0.86, 0.95)]; poly(g, p, '#150d1d'); line(g, p[3], p[2], 1.2, '#ec6f26'); }
    };
    // the rod over the doors and its bolts; go 0..1 slides them
    const rods = (g, side, go = () => 0) => { const X = side * (HW - 0.05), y = 1.74; g.lineCap = 'butt'; iron(g, P3(X, y, 1.5), P3(X, y, ZE - 0.2), 0.034, 0.3, side); for (let i = 0; i < 5; i++) { const s = go(i), z = DZ(i) + 0.42 + 0.2 * s, hot = clamp(0.3 + fireOnWall(z, 1.7)); for (const d of [-0.12, 0.34]) iron(g, P3(X, y - 0.05, DZ(i) + 0.42 + d), P3(X, y + 0.06, DZ(i) + 0.42 + d), 0.06, hot, 1); iron(g, P3(X, y, z), P3(X, y - 0.2 + 0.13 * s, z), 0.045, hot, side); iron(g, P3(X, y, z - 0.1), P3(X, y, z + 0.1), 0.066, hot, side); } };
    const lamp = (g, t, a = 0.05) => { const p = P3(0, 2.5, 5), z = p[2], w = a * sin(t * 2.6); g.save(); g.translate(p[0], p[1]); g.rotate(w); line(g, [0, -30], [0, 0.42 * z], 1.6, '#170d1e'); g.translate(0, 0.42 * z); poly(g, [[-0.035 * z, -0.02 * z], [0.035 * z, -0.02 * z], [0.05 * z, 0.04 * z], [0.17 * z, 0.11 * z], [0.17 * z, 0.135 * z], [-0.17 * z, 0.135 * z], [-0.17 * z, 0.11 * z], [-0.05 * z, 0.04 * z]], '#1c1024'); g.fillStyle = '#4a2430'; g.beginPath(); g.ellipse(0, 0.135 * z, 0.165 * z, 0.03 * z, 0, 0, TAU); g.fill(); g.strokeStyle = '#ffae48'; g.lineWidth = 1.6; g.beginPath(); g.ellipse(0, 0.135 * z, 0.165 * z, 0.03 * z, 0, 0.1, PI - 0.1); g.stroke(); g.fillStyle = '#2a1626'; g.beginPath(); g.arc(0, 0.15 * z, 0.045 * z, 0, TAU); g.fill(); g.restore(); };
    // a pair of eyes in the dark of a cell: they open, and hold the light of the fire. o: open 0..1
    const eyes = (g, x, y, r, open, o = {}) => { if (open <= 0.02) return; const gap = r * (o.gap ?? 2.5), c = o.c ?? '#ffd27a'; for (const s of [-1, 1]) { const X = x + s * gap * 0.5, sq = o.sq ?? 1; glow(g, X, y, r * 4.6, c, 0.5 * open); g.fillStyle = '#fff0bd'; g.beginPath(); g.ellipse(X, y, r * 0.62 * sq, r * 0.60 * open, s * 0.16, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(X, y, r * 0.62 * sq, r * 0.60 * open, s * 0.16, 0.1, PI - 0.1); g.fill(); } };
    // the corridor from its near end. o: open(side, i), bolt(side, i), inside(g, side, i): what stands in a cell
    const corridor = (g, env, t, o = {}) => {
        const k = env.k, fl = flicker(t), f = flames('end', endFire(k), t);
        { const G = g.createLinearGradient(0, 236, 0, 470); G.addColorStop(0, '#3b1230'); G.addColorStop(0.45, '#8c2a26'); G.addColorStop(1, '#f58a2c'); g.fillStyle = G; g.fillRect(690, 230, 220, 250); } layFire(g, f); show(g, hall(env));
        glow(g, 800, 385, 520, '#ff7a22', 0.42 * fl); glow(g, 800, 430, 190, '#ffc266', 0.30 * fl);
        for (let i = 4; i >= 0; i--) for (const s of [-1, 1]) {
            if (o.inside) { const a = P3(s * HW, 0, DZ(i)), b = P3(s * HW, 0, DZ(i) + DW), T = P3(s * HW, DH, DZ(i)), T2 = P3(s * HW, DH, DZ(i) + DW); g.save(); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineTo(T2[0], T2[1]); g.lineTo(T[0], T[1]); g.closePath(); g.clip(); o.inside(g, s, i); g.restore(); }
            const op = o.open ? o.open(s, i) : 0; if (!op) door(g, s, i, 0); o.over?.(g, s, i);
        }
        if (o.open) for (let i = 4; i >= 0; i--) for (const s of [-1, 1]) { const op = o.open(s, i); if (op) door(g, s, i, op); o.out?.(g, s, i); }
        rods(g, -1, (i) => (o.bolt ? o.bolt(-1, i) : 0)); rods(g, 1, (i) => (o.bolt ? o.bolt(1, i) : 0)); lamp(g, t, o.swing ?? 0.05);
    };
    // the arch we look through, near and out of focus
    const nearArch = (env) => plate('near-arch', env, [-160, -110, 1920, 1120], (g, k) => {
        const c = cv(g.canvas.width, g.canvas.height), q = ctx(c); q.setTransform(k, 0, 0, k, 160 * k, 110 * k);
        const shape = (d) => { q.beginPath(); q.rect(-200, -200, 2000, 1300); q.moveTo(110 + d, 1010); q.lineTo(96 + d, 330); q.bezierCurveTo(100 + d, 60, 420, -46 + d, 800, -50 + d); q.bezierCurveTo(1180, -46 + d, 1500 - d, 60, 1504 - d, 330); q.lineTo(1490 - d, 1010); q.closePath(); };
        q.fillStyle = '#5c2538'; shape(7); q.fill('evenodd'); q.fillStyle = '#0d0817'; shape(0); q.fill('evenodd'); q.globalCompositeOperation = 'source-atop'; const r = rng('na'); for (let i = 0; i < 500; i++) { const x = r() < 0.5 ? -160 + 280 * r() : 1480 + 280 * r(), y = -100 + 1100 * r(); q.fillStyle = r() < 0.5 ? 'rgba(48,26,60,.5)' : 'rgba(20,12,34,.6)'; q.fillRect(x, y, 30 + 50 * r(), 12 + 8 * r()); }
        g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${5 * k}px)`; g.drawImage(c, 0, 0);
    });
    // sparks and ash in the air of a shot: comma shapes, on the wind. o: { n, x, y, up, seed, c }
    const embers = (g, t, o = {}) => { const r = rng(o.seed ?? 'emb'), n = o.n ?? 60; g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < n; i++) { const ph = r(), v = (o.v ?? 0.16) * (0.6 + r()), y = r() * 900, up = (o.up ?? 260) * (0.4 + r()), a = 8 + 26 * r(), f = 1 + 3 * r(), s = 0.7 + 2.4 * pow(r(), 4), dir = o.dir ?? 1, at = (p) => [dir > 0 ? -60 + 1720 * p : 1660 - 1720 * p, y + 120 - up * p + a * sin(TAU * (p * f + ph))], p = (ph + t * v) % 1, A = at(p), B = at(p - 0.012 - v * 0.03), dim = sin(PI * min(1, p * 1.15)); if (dim <= 0) continue; const G = g.createLinearGradient(A[0], A[1], B[0], B[1]); G.addColorStop(0, `rgba(255,226,160,${dim})`); G.addColorStop(0.3, `rgba(255,150,50,${0.8 * dim})`); G.addColorStop(1, 'rgba(180,30,10,0)'); g.strokeStyle = G; g.lineCap = 'round'; g.lineWidth = s; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); } g.restore(); };

    // what waits behind the bars of a cell seen down the corridor: a head turned to us, nearly lost in the dark, and its eyes
    const COATS = ['black', 'fawn', 'brindle', 'blue', 'red', 'black', 'blue', 'fawn', 'brindle', 'red'];
    const DUSK = { light: [0.5, -0.6, 0.1], tones: [[0.62, 0.42, 0.5], [0.3, 0.22, 0.42], [0.2, 0.14, 0.32]] }, coatHex = { black: '#4a4658', blue: '#8d99ad', fawn: '#dcae78', brindle: '#b98a58', red: '#bd7647' };
    const cellEyes = (sd, i) => { const n = i * 2 + (sd > 0 ? 1 : 0), p = P3(sd * (HW + 0.03 + 0.05 * noise(n, 3)), 0.76 + 0.12 * noise(n * 3.1, 5), DZ(i) + 0.42), k = 0.0019 * p[2]; return { p, k, r: max(2.8, 15 * k) }; };
    const waiting = (q, sd, i, o, up = 0) => { if (o <= 0.02) return; const n = i * 2 + (sd > 0 ? 1 : 0), { p, k, r } = cellEyes(sd, i); if (up) p[1] += (1 - up) * 24 * k;
        if (i < 3) Cast.put(q, dog(other('face', COATS[n]), { k: 1.6, coat: COATS[n], ...DUSK, light: [-sd * 0.8, -0.5, 0.1] }), p[0], p[1] + 136 * k, k, { sx: 0.74, tint: ['#150d22', 0.3 + 0.1 * i] }); eyes(q, p[0], p[1], r, o, { gap: 60 * k / r, sq: 0.8 }); };

    // ---- the wall of the lever, side on: the far end, and so the fire, is on the left -----------------
    // ppm pixels a metre; X0 the pivot of the lever, YF the foot of the wall. u: metres right of the pivot.
    const SIDE = (ppm, X0, YF, lev = 1) => ({ ppm, X0, YF, lev, at: (u, y) => [X0 + u * ppm, YF - y * ppm] }), D1 = [0.34, 1.34], D2 = [-1.26, -0.26];
    const sideWall = (env, V) => board('side' + V.ppm, env, [-90, -90, 1780, 1080], (sx, sy, q) => {
        const { ppm, X0, YF } = V, u = (sx - X0) / ppm, y = (YF - sy) / ppm, n = fbm(sx * 0.009, sy * 0.009, 3); let v;
        if (y < 0) { const z = 1 / (1 - y * 1.9), jx = ((sx - 800) * z / ppm / 0.6 % 1 + 1) % 1; v = 0.13 + 0.26 * exp(-(u + 1.6) / 1.3) + 0.05 * n + 0.10 * smooth(0.2, 0, abs(y)) * 0; v += 0.16 * exp(-(u + 1.2) / 1.2) * smooth(0.35, 0.65, 0.5 + 0.5 * noise(sx * 0.006, sy * 0.05)); if (jx < 0.02 || (y < -0.16 && y > -0.175)) v -= 0.06; if (y > -0.05) v -= 0.09; q[3] = 0.02; HALL(clamp(v), q); return; }
        const lit = 0.13 + 0.50 * exp(-(u + 1.7) / 1.25) * (0.75 + 0.25 * smooth(0, 1.2, y)), inD = (D) => { const w = (u - D[0]) / (D[1] - D[0]); return w > 0 && w < 1 && y < archY(w) ? w : -1; }, a = inD(D1), b = inD(D2);
        if (a >= 0 || b >= 0) {   // the depth of the opening: the jamb on its far side from us
            const D = a >= 0 ? D1 : D2, U = (800 + (sx - 800) * 1.12 - X0) / ppm, Y = (YF - (430 + (sy - 430) * 1.12)) / ppm, w = (U - D[0]) / (D[1] - D[0]);
            if (w > 1) v = 0.10 + lit * 1.15 + 0.10 * noise(y * 12.8, 3) - 0.05 * smooth(0.3, 0, y); else if (w < 0) v = 0.07 + 0.04 * noise(y * 12.8, 7); else if (Y > archY(w)) v = 0.09 + 0.25 * lit; else v = 0.03 + 0.03 * n + 0.10 * lit * smooth(0.55, 1, w) * smooth(1.4, 0.2, y);
            q[3] = w > 1 || w < 0 ? 1.5 : 0.3; HALL(clamp(v), q); if (w >= 0 && w <= 1) { q[2] += 10; q[1] += 3; } return;
        }
        // brick in raking light: the left end of each one bright, its right end and its lower edge in shade
        const br = brick(u + 7, y), wear = smooth(-0.1, 0.4, fbm(u * 1.7 + 9, y * 1.9, 3)), j = min(br[1], br[2]) < 0.008 || min(br[3], br[4]) < 0.0065;
        v = lit * (0.78 + 0.36 * br[0]) + 0.06 * n; if (j) v -= 0.10 * (0.35 + lit) * (1 - 0.5 * wear); else { if (br[1] < 0.024) v += 0.26 * lit * (0.6 + br[0]); if (br[2] < 0.022) v -= 0.16 * lit; if (br[4] < 0.016) v += 0.08 * lit; } v += 0.05 * wear * lit; v *= 1 - 0.35 * smooth(0.35, 0, y); v *= 1 - 0.25 * smooth(1.6, 2, y);
        for (const D of [D1, D2]) { const w = (u - D[0]) / (D[1] - D[0]), e = min(abs(u - D[0]), abs(u - D[1])); if (w > -0.11 && w < 1.11 && y < archY(clamp(w)) + 0.12) { const s = floor(y / 0.156); v = lit * (0.92 + 0.3 * noise(s * 3.3, D[0] * 5)) + 0.03 + 0.05 * n; if (y / 0.156 - s < 0.06) v -= 0.07; if (e < 0.02 && w > 0.5 && w < 1) v += 0.2; } }
        q[3] = 0.06 + 0.2 * n; HALL(clamp(v), q);
    }, { jitter: 6, sizes: [[44, 9, 2.4, 0], [20, 4.4, 3, 13], [10, 2.6, 4, 17], [5, 1.6, 4, 24]] }, JSON.stringify(V) + [brick, archY] + D1 + D2);
    const sideBars = (g, V, D, hot) => { const P = (w, y) => V.at(D[0] + (D[1] - D[0]) * w, y), I = (a, b, th, h) => iron(g, [...a, V.ppm], [...b, V.ppm], th, h, 1); g.lineCap = 'butt'; for (let j = 0; j <= 7; j++) { const w = 0.03 + 0.94 * j / 7; I(P(w, 0.04), P(w, archY(w) - 0.04), j % 7 ? 0.026 : 0.042, hot); } for (const y of [0.06, 0.8]) I(P(1, y), P(0, y), 0.042, hot); bow(g, [P(0.03, 0.04), ...Array.from({ length: 15 }, (_, j) => P(0.03 + 0.94 * j / 14, archY(j / 14) - 0.04)), P(0.97, 0.04)].map((p) => [...p, V.ppm]), 0.042, hot, -1); };
    // the lever: a toothed quadrant bolted to the wall, a bar with a round grip. Units 1/250 m, as the dogs.
    const LEN = 104;
    const QUAD = (() => { const T = []; for (let i = 0; i <= 11; i++) { const a = -0.62 + i * 0.155; T.push([cos(a) * 37, sin(a) * 37, 1], [cos(a + 0.03) * 43, sin(a + 0.03) * 43, 1], [cos(a + 0.085) * 43, sin(a + 0.085) * 43, 1], [cos(a + 0.115) * 37, sin(a + 0.115) * 37, 1]); }
        const ring = (r, n = 14) => Array.from({ length: n }, (_, i) => [cos(i / n * TAU) * r, sin(i / n * TAU) * r]);
        return { name: 'quadrant', box: [-40, -60, 100, 120], at: [0, 0], mats: { iron: '#6a5f78', ironLight: '#8d7f94' }, parts: [{ n: 'plate', mat: 'iron', flat: 0.85, p: [[-26, -52, 1], [-2, -52, 1], [4, -40], [8, -20], [8, 24], [4, 42], [-2, 52, 1], [-26, 52, 1]] }, { n: 'sector', mat: 'ironLight', flat: 0.85, p: [[-6, -6], ...T, [-6, 10]] }],
            marks: [...[[-14, -42], [-14, 42]].flatMap(([x, y]) => [{ dot: [x, y, 4.6], c: '#2a1730' }, { dot: [x - 0.6, y - 0.8, 3.4], c: '#a2909f' }, { line: [[x - 2, y - 2], [x + 2, y + 2]], w: 1, c: 'ink' }]), { line: [[14, -20], [23, -9], [25, 4], [20, 18]], w: 5, c: '#3a2a48' }], _r: ring }; })();
    const BAR = { name: 'bar', box: [-16, -16, LEN + 34, 32], at: [0, 0], mats: { iron: '#7d7086', grip: '#4b3a4c' }, parts: [{ n: 'bar', mat: 'iron', flat: 0.2, p: [[-8, -6.5], [10, -6], [50, -4.6], [LEN - 8, -4], [LEN + 2, -4], [LEN + 2, 4], [LEN - 8, 4], [50, 4.6], [10, 6], [-8, 6.5]] }, { n: 'grip', mat: 'grip', flat: 0, p: Array.from({ length: 12 }, (_, i) => [LEN + 6 + cos(i / 12 * TAU) * 9, sin(i / 12 * TAU) * 8.4]) }, { n: 'hub', mat: 'iron', flat: 0.5, p: Array.from({ length: 14 }, (_, i) => [cos(i / 14 * TAU) * 12, sin(i / 14 * TAU) * 12]) }], marks: [{ dot: [0, 0, 5], c: '#2a1730' }, { dot: [-0.8, -0.8, 3.6], c: '#b7a3a6' }, { line: [[14, -3.4], [50, -2.6], [LEN - 10, -2.2]], w: 1.6, c: '#ffc36a' }] };
    const IRONLIGHT = { light: [-0.72, -0.6, 0.35], tones: [[1.32, 0.98, 0.72], [0.62, 0.42, 0.6], [0.36, 0.24, 0.46]] };
    const lever = (g, x, y, k, a, kk = 3) => { Cast.put(g, dog(QUAD, { k: kk, ...IRONLIGHT }), x, y, k); Cast.put(g, dog(BAR, { k: kk, ...IRONLIGHT }), x, y, k, { rot: a }); };
    // the rod it moves, over the doors, and the crank down to the hub
    const sideRod = (g, V, slide) => { const y = 1.78, I = (a, b, th, h) => iron(g, [...V.at(...a), V.ppm], [...V.at(...b), V.ppm], th, h, 1); g.lineCap = 'butt'; I([3, y], [-3, y], 0.034, 0.6); I([-0.02 + slide, y], [-0.05, V.lev + 0.1], 0.03, 0.4); for (const D of [D1, D2]) { const m = (D[0] + D[1]) / 2; for (const d of [-0.16, 0.16]) I([m + d, y - 0.07], [m + d, y + 0.07], 0.06, 0.5); I([m + slide, y], [m + slide, y - 0.24 + slide], 0.045, 0.7); } };

    // the camera's wear, last of all, on every shot of the section
    const add = (id, fn, wear = {}) => Film.add(id, (g, s, sh, env) => { g.save(); fn(g, s, sh, env, sh.t); g.restore(); Cel.film(g, sh.t, env, wear); });
    // what her paws throw up when she brakes
    const dust = (g, X, Y, b, dir = -1, seed = 'skid') => { if (b < 0 || b > 2.3) return; const r = rng(seed), u = b / 2.3; for (let i = 0; i < 30; i++) { const a = r(), v = r(), e = clamp((u - a * 0.35) / 0.65), w = r(), h = r(), R0 = r(); if (e <= 0 || e >= 1) continue; const x = X + dir * (30 * w + 230 * v * out3(e)), y = Y + 6 - 80 * h * out3(e) * (1 - 0.3 * e), R = (5 + 17 * R0) * (0.5 + e) * (1 - e * e); g.fillStyle = i % 3 ? 'rgba(128,72,86,.6)' : 'rgba(255,170,90,.6)'; g.beginPath(); for (let j = 0; j < 9; j++) { const q = j / 9 * TAU, z = R * (0.8 + 0.35 * noise(j * 1.3, i)); j ? g.lineTo(x + cos(q) * z, y + sin(q) * z * 0.7) : g.moveTo(x + z, y); } g.closePath(); g.fill(); } };
    // sparks struck from iron: short straight strokes from a point. u 0..1
    const strike = (g, x, y, u, n, R, seed, c = ['#fff3cc', '#ffb347']) => { if (u <= 0 || u >= 1) return; const r = rng(seed); g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round'; for (let i = 0; i < n; i++) { const a = r() * TAU, v = R * (0.3 + 0.7 * r()), l = 0.25 + 0.3 * r(), p = out3(u), q = max(0, p - l), G = 0.5 * R * u * u, X = (e) => [x + cos(a) * v * e, y + sin(a) * v * e + G * e]; const A = X(p), B = X(q); g.globalAlpha = 1 - u; line(g, A, B, 1 + 2.4 * r() * (1 - u), c[i % c.length]); } g.restore(); };

    // ================ THE SHOTS =============================================================
    // C06 · from the back: fire beyond the arch · hall board · cells: heads, eyes · bars · rods, lamp ·
    //       her shadow, she with the puppy, dust · near arch (out of focus) · embers
    add('C06', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), z = 1 + 0.045 * smooth(0, 6, b);
        // eyes light up behind the bars, a pair each half beat, from the nearest to the farthest; on the last beat all flare
        const lit = (sd, i) => { const n = 2 + i + (sd > 0 ? 0.5 : 0); return clamp(back((b - n) / 0.35)); }, blink = (sd, i) => (((b * 0.5 + i * 0.37 + sd * 0.2) % 3) < 0.07 ? 0.1 : 1);
        about(g, 800, 400, z, () => corridor(g, env, t, { inside: (q, sd, i) => waiting(q, sd, i, lit(sd, i) * blink(sd, i), lit(sd, i)), over: (q, sd, i) => { const o = lit(sd, i) * blink(sd, i); if (o < 0.02) return; const { p, k, r } = cellEyes(sd, i), n = 2 + i + (sd > 0 ? 0.5 : 0); glow(q, p[0], p[1], r * 9, '#ffc25e', o * (0.34 + 0.5 * exp(-3 * max(0, b - n)) + (b > 5 ? 0.55 * exp(-2.2 * (b - 5)) : 0))); g.save(); g.globalAlpha = 0.45; eyes(q, p[0], p[1], r * 0.9, o, { gap: 60 * k / r / 0.9, sq: 0.8 }); g.restore(); } }));
        // she comes in from the right, skids, and stays, dark against the fire, looking down the row
        const X = b < 1.1 ? mix(1900, 1060, b / 1.1) : 1060 - 215 * out3((b - 1.1) / 1.2), Y = 676, k = 1.86, sw = [0.3, 0.36, 0.3, 0.24][floor(on2(t) * 4) % 4]; let p;
        if (b < 1.1) p = dog('carry_' + Cast.gallop(t, 0.5), { k, ...L_FAR }); else if (b < 2.6) p = dog(withPup('skid', { swing: b < 1.8 ? 0.62 : 0.1 }), { k, ...L_FAR }); else p = dog(withPup('stand', b < 3 ? { swing: sw, rot: 0.02, ear: 'half' } : { swing: sw, rot: b < 4 ? 0.2 : b < 5 ? -0.08 : -0.3, ear: b < 4 ? 'half' : 'prick' }), { k, ...L_FAR });
        about(g, 800, 400, 1 + 0.13 * smooth(0, 6, b), () => { glow(g, X - 20, Y + 8, 420, '#ff8a30', 0.2, 'screen', 0.12); Cast.shadow(g, p, X, Y, k, { flip: true, lay: 0.36, lean: 0.1, color: '#0c0616', alpha: 0.62, blur: 2 }); Cast.put(g, p, X, Y, k, { flip: true }); dust(g, X - 230, Y, b - 1.15); });
        about(g, 800, 400, 1 + 0.16 * smooth(0, 6, b), () => show(g, nearArch(env))); embers(g, t, { n: 34, dir: 1, seed: 'c06' });
    });

    // C07 · wall · cells: heads, eyes · bars · rod, lever · puppy · her shadow, she · near bars (out of focus) · embers
    const V7 = SIDE(520, 560, 772);
    const heads = (g, V, D, list, b) => { const a = V.at(D[0], 0), c = V.at(D[1], 0), top = V.at(0, 1.62)[1]; g.save(); g.beginPath(); g.rect(a[0], top, c[0] - a[0], a[1] - top); g.clip(); for (const [w, y, coat, dir, look] of list) { const p = V.at(D[0] + w * (D[1] - D[0]), y), k = V.ppm / 250 * 0.46; Cast.put(g, dog(other('face', coat, { look, ears: 'up' }), { k: 1.6, coat, ...DUSK, light: [-0.8, -0.4, 0.2] }), p[0], p[1] + 136 * k, k, { tint: ['#1a1026', 0.3] }); { const f = g.createLinearGradient(0, p[1] + 90 * k, 0, p[1] + 200 * k); f.addColorStop(0, 'rgba(20,13,34,0)'); f.addColorStop(1, 'rgba(20,13,34,1)'); g.fillStyle = f; g.fillRect(p[0] - 110 * k, p[1] + 90 * k, 220 * k, 160 * k); } eyes(g, p[0], p[1], 11 * k, (b * 0.4 + w * 7) % 3 < 0.08 ? 0.15 : 1, { gap: 74 / 11 }); } g.restore(); };
    const nearBars = (env) => plate('near-bars', env, [-60, -60, 1720, 1020], (g, k) => { const c = cv(g.canvas.width, g.canvas.height), q = ctx(c); q.setTransform(k, 0, 0, k, 60 * k, 60 * k); for (const [x, w] of [[1490, 46], [1588, 46]]) { q.fillStyle = '#0d0817'; q.fillRect(x, -60, w, 1020); q.fillStyle = '#b4502c'; q.fillRect(x, -60, 7, 1020); } q.fillStyle = '#0d0817'; q.fillRect(1470, 690, 260, 54); q.fillStyle = '#b4502c'; q.fillRect(1470, 690, 260, 6); g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${7 * k}px)`; g.drawImage(c, 0, 0); });
    add('C07', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), V = V7, up = smooth(0.55, 1.0, b), cy = mix(-26, 34, smooth(0.5, 1.9, b)), z = mix(1.0, 1.06, smooth(0.6, 2, b));
        about(g, 700, 330, z, () => { g.translate(0, cy); show(g, sideWall(env, V)); heads(g, V, D2, [[0.3, 0.78, 'black', 1, [0.6, 0]], [0.74, 0.62, 'fawn', 1, [0.8, 0]]], b); heads(g, V, D1, [[0.12, 0.9, 'blue', 1, [0.2, 0]], [0.93, 0.8, 'brindle', 1, [-0.6, 0]]], b + 1); sideBars(g, V, D2, 0.8); sideBars(g, V, D1, 0.45);
            sideRod(g, V, 0); const L = V.at(0, V.lev); glow(g, L[0] + 90, L[1], 330, '#ff9a3c', 0.16 + 0.34 * up); lever(g, L[0], L[1], V.ppm / 250, 0); { const G = V.at(LEN / 250 + 0.02, V.lev + 0.02); if (up > 0) { const f = exp(-6 * max(0, b - 1)) * up; glow(g, G[0], G[1], 90, '#fff0c0', 0.9 * f); } } });
        about(g, 700, 420, z * 1.0 + 0.03 * smooth(0.6, 2, b), () => { g.translate(0, cy * 1.25); const k = 2.2, X = 1150, Y = 842, down = b < 0.62, p = dog(down ? 'bendLick1' : 'stand', { k, ...L_FARX, light: [0.74, -0.5, 0.42], ...(down ? {} : { head: b < 1.0 ? { rot: -0.3, ear: 'half' } : { rot: -0.58, ear: 'prick' } }) }), P = dog(b < 1.1 ? 'pupSit' : 'pupSit', { k, light: [-0.74, -0.5, 0.42], rim: [-0.9, -0.42], pal: EMBER, head: b < 1.2 ? {} : { rot: -0.3 } });
            const px = X - Galga.KISS.bend[0] * k - 8, py = Y + 6; for (const [q, x, y, fl] of [[P, px, py, false], [p, X, Y, true]]) { Cast.shadow(g, q, x, y, k, { flip: fl, lay: 0.10, lean: 0.75, color: '#0c0616', alpha: 0.55, blur: 2 }); Cast.put(g, q, x, y, k, { flip: fl }); } });
        g.save(); g.translate(-60 * smooth(0, 2, b), 0); show(g, nearBars(env)); g.restore(); embers(g, t, { n: 26, seed: 'c07' });
    });

    // C10 · wall · cells · bars · rod, quadrant · she (far of the bar: jaw) · bar · dust, sparks · embers
    let v10 = null; const V10 = () => v10 ?? (v10 = SIDE(620, 430, 800, (800 - (846 - 2.48 * (200 - Galga.D.pull1().teeth[1]))) / 620)), V10c = SIDE(1300, 330, 1744, 1), GIVE = 179.14 - 177.917;
    add('C10', (g, s, sh, env, t) => {
        const close = s < 0.66, V = close ? V10c : V10(), k = V.ppm / 250, d = on2(t), r = rng('strain' + floor(t * 12 + 1e-6)), given = clamp((s - GIVE) / 0.16), heave = s < GIVE ? pow(max(0, sin(Song.beats(t) * PI)), 2) : 0, sk = s > GIVE ? 9 * exp(-9 * (s - GIVE)) : 0;
        const T1 = Galga.D.pull1().teeth, T2 = Galga.D.pull2().teeth, YG = close ? V.at(0, V.lev)[1] - k * (T1[1] - 200) : 846, g1 = YG + k * (T1[1] - 200), g2 = YG + k * (T2[1] - 200), full = Math.asin(min(0.95, (g2 - g1) / (LEN * k))), a = s < GIVE ? (close ? 0.075 : 0.05) * heave + 0.014 * r() : full * back(given, 2.4) , px = V.X0, py = g1, G = [px + cos(a) * (LEN + 6) * k, py + sin(a) * (LEN + 6) * k];
        g.translate((r() - 0.5) * (sk * 2 + 1.5 * heave), (r() - 0.5) * (sk * 2 + 1.5 * heave)); about(g, G[0], G[1], 1 + (close ? 0.05 : 0.04) * s, () => {
            const dy = py - V.at(0, V.lev)[1]; g.save(); g.translate(0, dy); show(g, sideWall(env, V)); if (!close) heads(g, V, D2, [[0.2, 0.86, 'black', 1, [0.7, 0]], [0.66, 0.6, 'fawn', 1, [0.8, 0.2]]], t); heads(g, V, D1, close ? [] : [[0.72, 0.95, 'blue', 1, [-0.7, 0]]], t + 1); sideBars(g, V, D2, 0.8); sideBars(g, V, D1, 0.5); sideRod(g, V, given * 0.12); g.restore();
            glow(g, px, py, 380, '#ff8a30', 0.22);
            // the puppy, where she put it down in C07: under the lever, looking up at her; it starts when the bar gives
            if (!close) { const kp = k * 0.94, st = given > 0 && s < GIVE + 0.3, P = dog(st ? 'pupStand' : 'pupSit', { k: kp, light: [-0.74, -0.5, 0.42], rim: [-0.9, -0.42], pal: EMBER, head: { rot: st ? -0.1 : -0.34 } }), X = V.at(0.24, 0)[0], Y = 852; Cast.shadow(g, P, X, Y, kp, { lay: 0.10, lean: 0.75, color: '#0c0616', alpha: 0.55, blur: 2 }); Cast.put(g, P, X, Y, kp); }
            const pose = given > 0.35 ? 'pull2' : 'pull1', TT = given > 0.35 ? T2 : T1, sp = dog(pose, { k: close ? 5.4 : 2.6, ...L_FARX, light: [0.74, -0.5, 0.42], ...(heave > 0.55 ? { head: { eye: 0.3, rot: (pose === 'pull1' ? -0.2 : 0.02) } } : {}), ...(close ? { crop: [T1[0] - 170, T1[1] - 60, 230, 170] } : {}) }), X = G[0] + k * (TT[0] - 195), Y = given > 0.35 ? YG : YG + (G[1] - py);
            lever(g, px, py, k, a, close ? 5.4 : 3); if (!close) Cast.shadow(g, sp, X, Y, k, { flip: true, lay: 0.10, lean: 0.75, color: '#0c0616', alpha: 0.55, blur: 2 }); Cast.put(g, sp, X, Y, k, { flip: true });
            // the bar passes between her teeth: the near jaw closes over it, the grip comes out at her cheek
            if (s > GIVE) { strike(g, px + 30 * k, py, (s - GIVE) / 0.3, 26, 240, 'give'); dust(g, px + 40, V.at(0, 1.7)[1] + 60, (s - GIVE) * 3, 1, 'give-d'); dust(g, X - 120 * k, Y, (s - GIVE) * 3.4, 1, 'give-p'); }
        });
        // mortar that falls from the rod
        const f = rng('mortar'); for (let i = 0; i < 26; i++) { const x = 1600 * f(), t0 = (s < GIVE ? 0 : GIVE) + 0.3 * f(), v = f(), z = 2 + 5 * f(), u = s - t0, on = s > GIVE || i < 6; if (u < 0 || !on) continue; const y = 40 + 200 * v * u + 900 * u * u; g.fillStyle = i % 2 ? '#8d4a3c' : '#4d2a48'; g.fillRect(x, y, z, z * 0.8); }
        embers(g, t, { n: 24, seed: 'c10' });
    });

    // C11 · the corridor (as C06) · cells: heads · doors, each with its bolt · dogs from the farthest to the
    //       nearest, sorted by z · she and the puppy at the left, near · near arch · embers
    const PACK = (() => { const r = rng('pack11'), L = []; for (let i = 0; i < 5; i++) for (const sd of [-1, 1]) for (let m = 0; m < [2, 3, 4, 4, 4][i]; m++) L.push({ sd, i, m, coat: COATS[(L.length * 3 + 1) % 10], t0: 0, lane: -0.26 + 1.0 * r(), v: 2.7 + 0.8 * r(), lag: r(), num: r() < 0.35 ? 2 + floor(r() * 5) : 0 }); return L; })();
    const T11 = (sd, i) => 0.55 + i * 0.24 + (sd > 0 ? 0.12 : 0);
    const FRONTL = { light: [-0.5, -0.8, 0.16], tones: [[1.04, 0.86, 0.72], [0.5, 0.36, 0.56], [0.3, 0.2, 0.42]] };
    // a drawing with an edge of light round its top: the light is behind it
    const rims = new Map(), rimmed = (g, sp, x, y, k, o = {}, c = '#ffb648', sx = 1) => { const key = JSON.stringify(o.tint ?? 0); let m = rims.get(sp.c); if (!m) rims.set(sp.c, (m = new Map())); let r = m.get(key); if (!r) { const q = sp.c.width / sp.box[2], n = 5, d = cv(sp.c.width + 2 * n * q, sp.c.height + 2 * n * q), a = ctx(d), B = [sp.box[0] - n, sp.box[1] - n, sp.box[2] + 2 * n, sp.box[3] + 2 * n]; a.setTransform(q, 0, 0, q, (sp.at[0] - B[0]) * q, (sp.at[1] - B[1]) * q); for (const [dx, dy] of [[-0.9, -0.6], [0.9, -0.6], [0, -1.3]]) Cast.put(a, sp, dx, dy, 1, { tint: [c, 1] }); Cast.put(a, sp, 0, 0, 1, o); m.set(key, (r = { ...sp, c: d, box: B })); } Cast.put(g, r, x, y, k, { sx }); };
    add('C11', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), sh0 = 7 * exp(-3 * b) + 5 * smooth(3.4, 6, b), r = rng('sk' + floor(t * 12 + 1e-6)); g.translate((r() - 0.5) * sh0, (r() - 0.5) * sh0);
        const bolt = (sd, i) => clamp(back((b - T11(sd, i) + 0.5) / 0.28)), open = (sd, i) => (b < T11(sd, i) ? 0 : clamp(0.04 + back((b - T11(sd, i)) / 0.7, 2.2), 0, 1.12));
        about(g, 800, 400, 1.02 + 0.05 * smooth(0, 6, b), () => {
            corridor(g, env, t, { swing: 0.16, bolt, open, inside: (q, sd, i) => { if (b < T11(sd, i) + 0.02) waiting(q, sd, i, 1, 1); } });
            for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const p = P3(sd * (HW - 0.05), 1.66, DZ(i) + 0.5), u = (b - T11(sd, i) + 0.42) / 0.7; strike(g, p[0], p[1], u, 12, 0.34 * p[2], 'b' + sd + i); }
            // out of the doors in profile, then down the corridor at us; the last strides swerve past us, behind her or at the right, and leave by the edge of the frame
            const L = []; for (const e of PACK) { const u = b - T11(e.sd, e.i) - 0.28 - e.m * 0.8; if (u < 0) continue; const z0 = DZ(e.i) + 0.45, out = 0.55, z = z0 - max(0, u - out) * e.v; if (z < 0.62) continue; L.push({ e, u, z, x: u < out ? mix(e.sd * 1.75, e.sd * 0.62, out3(u / out)) : mix(e.sd * 0.62, e.lane, smooth(0, 1.2, u - out)) + smooth(1.95, 0.64, z) * ((e.lane < 0.02 ? -0.86 : 0.9) - e.lane), out: u < out }); }
            L.sort((p, q) => q.z - p.z); for (const q of L) { const p = P3(q.x, 0, q.z), k = 0.0041 * p[2], dim = step(0.30 * smooth(2.4, 9, q.z)); glow(g, p[0], p[1], 90 * k, '#0a0514', 0.75, 'multiply', 0.18); g.fillStyle = 'rgba(10,5,18,.55)'; g.beginPath(); g.ellipse(p[0], p[1], 46 * k, 9 * k, 0, 0, TAU); g.fill();
                // out of the dark of the cell, in profile: the jamb's shadow has no edge; then it turns to us in two narrow drawings, one of each view
                if (q.out) { const near = P3(q.e.sd * HW, 0, DZ(q.e.i))[0], thin = q.u > 0.55 - 0.17, w = 0.9 * k * 150, c = scratch(env, 'cell', 0.75, (h) => { Cast.put(h, dog(Cast.cycle(['walk2', 'walk4', 'walk6', 'walk8'], q.u * 0.5 + q.e.lag, 12), { k: 1.2, coat: q.e.coat, ...L_FAR, light: [q.e.sd * -0.4, -0.6, 0.2] }), p[0], p[1], k, { flip: q.e.sd > 0, sx: thin ? 0.46 : 0.8, tint: ['#2a1636', dim] }); const G = h.createLinearGradient(near, 0, near - q.e.sd * w, 0); G.addColorStop(0, '#000'); G.addColorStop(0.25, 'rgba(0,0,0,.85)'); G.addColorStop(1, 'rgba(0,0,0,0)'); h.globalCompositeOperation = 'destination-out'; h.fillStyle = G; if (q.e.sd > 0) h.fillRect(near - w, -200, 2200, 1300); else h.fillRect(near + w - 2200, -200, 2200, 1300); }); g.drawImage(c, 0, 0, 1600, 900); }
                else { const st = floor(Cast.stride(t, q.e.lag, 1.5) * 3), sx = q.u - 0.55 < 0.17 ? 0.72 : 1; rimmed(g, dog(other('front' + (1 + st), q.e.coat), { k: 2.4, coat: q.e.coat, ...FRONTL }), p[0], p[1] + [27, 0, 50][st] * k, k, { tint: ['#2a1636', dim] }, '#ffb648', sx); } }
        });
        // she stands aside at the lever's wall and lets them by
        about(g, 800, 400, 1 + 0.10 * smooth(0, 6, b), () => { const k = 3.3, p = dog('stand', { k, ...L_FARX, light: [0.8, -0.45, 0.2], head: { rot: b < 2.2 ? 0.02 : -0.1, ear: b < 1.2 ? 'prick' : 'half' } }); const kp = 3.1, P = dog('pupSit', { k: kp, ...L_FARX, light: [0.8, -0.45, 0.2], head: { rot: [-0.24, -0.1, -0.3, -0.16][floor(b) % 4] } }); Cast.put(g, P, 268, 956, kp); Cast.put(g, p, -34, 948, k, {}); });
        about(g, 800, 400, 1 + 0.14 * smooth(0, 6, b), () => show(g, nearArch(env))); embers(g, t, { n: 40, dir: 1, seed: 'c11' });
    });

    // ================ THE TUNNEL (A12, side on), now a river ==================================
    // C12 · wall of tiles, scrolling (one lamp a beat) · lamps, their light · far row · she and the middle
    //       row · near row · sparks and glass, near
    const PER = 1200, TILE = ramp([[0, '#0b0a18'], [0.2, '#1a1732'], [0.4, '#352a52'], [0.58, '#6a4a66'], [0.75, '#b07a66'], [0.9, '#efbf86'], [1, '#fff0c4']]);
    const wrapN = (x, y) => { const a = x / PER * TAU; return noise(cos(a) * 1.9 + y * 0.004 + 7, sin(a) * 1.9 + y * 0.011); };
    const tiles = (env) => board('tunnel', env, [0, -40, PER, 980], (sx, sy, q) => {
        const n = wrapN(sx, sy); let v; q[3] = 0.02;
        if (sy > 640) { const z = (sy - 640) / 260; v = 0.13 + 0.07 * n + 0.10 * noise(cos(sx / PER * TAU * 3) * 3, sy * 0.09) * (1 - z * 0.4) + 0.05 * exp(-z * 9); if (sy < 652) v = 0.05; TILE(clamp(v), q); q[0] *= 1.08; return; }
        // the tunnel of A12: long tiles, a black band over the dado, the conduit the lamps hang from
        const W = PER / 14, yy = sy / 47, row = floor(yy), u = sx / W + (row & 1) * 0.5, col = ((floor(u) % 14) + 14) % 14, fx = u - floor(u), fy = yy - row, id = noise(col * 3.7 + 2, row * 5.1), near = 0.13 * exp(-pow((sy - 230) / 170, 2));
        if (sy > 104 && sy < 122) v = sy < 108 ? 0.42 : 0.03; else if (sy > 454 && sy < 474) v = sy > 470 ? 0.34 : 0.03;
        else if (sy > 474) { v = 0.20 + 0.05 * id + 0.05 * n; if (fx < 0.02 || fy < 0.05) v -= 0.07; else if (fy < 0.10) v += 0.05; TILE(clamp(v), q); q[0] *= 0.62; q[1] = q[1] * 0.95 + 14; q[2] = q[2] * 1.0 + 14; return; }
        else { v = 0.44 + 0.10 * id + 0.09 * n + near - 0.12 * smooth(110, 0, sy); if (fx < 0.035 || fy < 0.07) v -= 0.22; else if (fy < 0.15) v += 0.09; if (id > 0.62) v -= 0.22; if (noise(col * 9.1, row * 2.3 + 4) > 0.55 && fy > 0.3 && fy < 0.42 && fx > 0.2 && fx < 0.7) v += 0.16; }
        TILE(clamp(v), q);
    }, { jitter: 5, sizes: [[44, 8, 2.4, 0], [20, 4, 3, 16], [9, 2.4, 4, 22]] }, '' + wrapN);
    // the same wall as the eye keeps it at that speed: smeared along the way it goes
    const tilesFast = (env) => plate('tunnel-fast', env, [0, -40, PER, 980], (g, k) => { const p = tiles(env), n = 7, w = 24; g.setTransform(1, 0, 0, 1, 0, 0); for (let i = 0; i < n; i++) { g.globalAlpha = 1 / (i + 1); const x = (i / (n - 1) - 0.5) * w * k; for (const j of [-1, 0, 1]) g.drawImage(p.c, x + j * PER * k, 0); } }, 'v5');
    const wallLamp = (g, x, y, on, u) => { g.save(); g.translate(x, y); g.scale(1, -1); g.fillStyle = '#120d20'; poly(g, [[-30, 30], [30, 30], [18, 48], [6, 52], [6, 100], [-6, 100], [-6, 52], [-18, 48]]); if (on) { glow(g, 0, 0, 150, '#ffe0a0', 1); g.fillStyle = '#fff6d8'; g.beginPath(); g.ellipse(0, 0, 20, 30, 0, 0, TAU); g.fill(); } else { g.fillStyle = '#2c2340'; poly(g, [[-18, 30], [-20, 6], [-10, 14], [-4, -8], [4, 12], [12, 0], [19, 30]]); } g.strokeStyle = on ? '#6b4b3a' : '#4b3c5c'; g.lineWidth = 3.4; for (const X of [-26, -9, 9, 26]) { g.beginPath(); g.moveTo(X, 34); g.quadraticCurveTo(X * 1.05, -36, X * 0.25, -44); g.stroke(); } g.beginPath(); g.moveTo(-28, -4); g.lineTo(28, -4); g.stroke(); g.restore(); };
    const RIVER = [ // [x, y, k, coat, lag, number]
        [1130, 640, 1.3, 'blue', 0.35, 0], [820, 646, 1.32, 'black', 0.8, 2], [520, 638, 1.3, 'fawn', 0.1, 0], [230, 648, 1.32, 'brindle', 0.55, 0], [-60, 640, 1.3, 'black', 0.2, 0], [-350, 646, 1.32, 'red', 0.7, 6],
        [500, 742, 1.72, 'brindle', 0.42, 3], [90, 736, 1.72, 'black', 0.95, 0], [-330, 746, 1.74, 'red', 0.3, 0], [-700, 738, 1.7, 'blue', 0.62, 4]];
    add('C12', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), off = PER * b, x0 = 1010, r = rng('sk' + floor(t * 12 + 1e-6)); g.translate(0, (r() - 0.5) * 5);
        g.fillStyle = '#0b0a18'; g.fillRect(0, 0, 1600, 900); const P = tilesFast(env), sc = ((off - 300) % PER + PER) % PER; for (let x = -sc; x < 1600; x += PER) show(g, P, x, 0);
        // lamps: lit ahead of her, burst on the beat as she passes, dark behind
        for (let n = -1; n < 7; n++) { const x = x0 + PER * n - off, on = b < n; if (x < -400 || x > 2600) continue; if (on) { glow(g, x, 250, 760, '#ffb65c', 0.62); glow(g, x, 720, 620, '#ff9a4a', 0.34, 'screen', 0.24); } wallLamp(g, x, 210, on); }
        { const G = g.createLinearGradient(0, 0, 900, 0); G.addColorStop(0, 'rgba(255,92,24,.34)'); G.addColorStop(1, 'rgba(255,92,24,0)'); g.save(); g.globalCompositeOperation = 'screen'; g.fillStyle = G; g.fillRect(0, 0, 900, 900); g.restore(); }
        const run = ([x, y, k, coat, lag, num], i, warm) => { const X = x + 46 * sin(b * 0.9 + i * 1.9) + 26 * b, p = dog(Cast.gallop(t, lag), { k, coat, ...L_FARR }); Cast.shadow(g, p, X, y, k, { lay: 0.13, lean: -0.6, color: '#080612', alpha: 0.5 }); Cast.put(g, p, X, y, k, { mul: ['#8d78b8', warm] }); };
        RIVER.slice(0, 6).forEach((e, i) => run(e, i, 0.7)); RIVER.slice(6).forEach((e, i) => run(e, i + 6, 0.35));
        { const k = 1.95, X = 960 + 22 * sin(b * 1.1), Y = 776, p = dog('carry_' + Cast.gallop(t), { k, ...L_FARR }); Cast.shadow(g, p, X, Y, k, { lay: 0.13, lean: -0.6, color: '#080612', alpha: 0.6 }); Cast.put(g, p, X, Y, k); }
        // near: two more, their backs, going past the lens
        for (const [x, y, k, coat, lag] of [[-120, 1024, 2.7, 'black', 0.66], [-860, 1040, 2.8, 'fawn', 0.15]]) { const p = dog(Cast.gallop(t, lag), { k: 1.6, coat, ...L_FARR }); Cast.put(g, p, x + 120 * b, y, k, { mul: ['#7a62a4', 0.62] }); }
        for (let n = 0; n < 5; n++) { const u = (b - n) / 0.9, x = x0 + PER * n - off; if (u > 0 && u < 1) { glow(g, x, 210, 520 * (1 - u) + 60, '#fff3d0', pow(1 - u, 2)); strike(g, x + 60 * u, 210, u, 34, 330, 'lamp' + n, ['#ffffff', '#ffe2a0', '#ffb347']); } }
        embers(g, t, { n: 46, v: 0.8, up: 120, dir: -1, seed: 'c12' });
    });

    // ================ THE NIGHT OF THE DRONES ================================================
    const NIGHT = ramp([[0, '#050816'], [0.2, '#0b1026'], [0.42, '#161c3e'], [0.6, '#2a2c58'], [0.76, '#4b3a66'], [0.88, '#7c4660'], [1, '#c0593f']]), SMOKE = ramp([[0, '#070a1a'], [0.16, '#10122c'], [0.34, '#221c42'], [0.5, '#3d2852'], [0.66, '#6d3550'], [0.8, '#b04a3a'], [0.92, '#ec7c35'], [1, '#ffc46e']]);
    // the sky over the river: smoke leaning over from the left, where the track burns under the horizon
    const HZ = 640, sky = (env) => { const box = [-100, -60, 1800, 720]; let Q = null; return Store.plate(S, 'sky', env, box, (g, k) => {
        const L = [[40, 560, 40, 90], [120, 470, 50, 110], [60, 360, 40, 120], [200, 330, 60, 120], [140, 210, 40, 130], [330, 230, 60, 120], [300, 110, 30, 130], [470, 140, 60, 120], [460, 20, 30, 130], [620, 60, 60, 125], [640, -40, 30, 120], [790, 20, 50, 115], [800, 110, 40, 74], [930, -10, 40, 110], [960, 70, 50, 70], [1080, 0, 40, 90], [1200, -20, 30, 90], [1230, 40, 40, 52], [1330, -30, 30, 76], [1470, -40, 30, 70], [560, 220, 40, 66], [420, 330, 40, 60], [260, 440, 50, 66], [1010, 330, 20, 40], [1080, 340, 24, 46], [1160, 336, 20, 38], [1420, 240, 20, 40], [1500, 250, 24, 50], [1580, 244, 20, 44]];
        Q = Cel.billows({ x: box[0], y: box[1], w: box[2], h: box[3] }, 0.5 * k, L, { seed: 'c2-sky' }); const w = g.canvas.width, h = g.canvas.height, p = Cel.picture(w, h), o = [0, 0, 0], T = new Float32Array(Q.w * Q.h);
        for (let y = 0, i = 0; y < Q.h; y++) for (let x = 0; x < Q.w; x++, i++) { if (!Q.A[i]) continue; const X = box[0] + x / Q.q, Y = box[1] + y / Q.q; let v = 0; for (const [fx, fy, a] of [[60, 660, 1.5], [240, 640, 0.9]]) { const dx = fx - X, dy = fy - Y, dz = 90 - Q.Z[i] * 0.5, d = hypot(dx, dy, dz) || 1; v += a * max(0, ((Q.NX[i] * 0.5 + Q.MX[i] * 0.6) * dx + (Q.NY[i] * 0.5 + Q.MY[i] * 0.6) * dy + Q.NZ[i] * 0.6 * dz) / d * 0.85 + 0.12) / (1 + pow(d / 330, 2)); } T[i] = v * 0.85 * (1 - 0.8 * Q.AO[i]) + 0.17 * max(0, 0.3 - Q.NY[i] * 0.6 + Q.NZ[i] * 0.25) * (1 - Q.AO[i]) + 0.03; }
        const at = (a, u, v) => { const iu = clamp(floor(u), 0, Q.w - 2), iv = clamp(floor(v), 0, Q.h - 2), fu = clamp(u - iu), fv = clamp(v - iv), i = iv * Q.w + iu; return (a[i] * (1 - fu) + a[i + 1] * fu) * (1 - fv) + (a[i + Q.w] * (1 - fu) + a[i + Q.w + 1] * fu) * fv; };
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { const X = box[0] + x / k, Y = box[1] + y / k, u = x / k * Q.q - 0.5, v = y / k * Q.q - 0.5, a = at(Q.A, u, v), e = noise(X * 0.004, Y * 0.012), hz = smooth(200, HZ, Y); NIGHT(clamp(0.08 + 0.40 * hz + 0.05 * e + 0.55 * exp(-pow((X - 90) / 430, 2)) * pow(hz, 2.4)), o); let R = o[0], G = o[1], B = o[2]; if (a > 0) { SMOKE(at(T, u, v), o); const b = a * smooth(HZ, HZ - 60, Y); R = mix(R, o[0], b); G = mix(G, o[1], b); B = mix(B, o[2], b); } p.R[i] = R; p.G[i] = G; p.B[i] = B; p.F[i] = a > 0.4 ? 0.6 * noise(X * 0.01, Y * 0.01) - 0.5 : 0.08 * e; }
        const c = Cel.toCanvas(Cel.brushwork(p, { k, seed: 'c2sky', jitter: 5, wander: 0.35, dry: 0.25, sizes: [[90, 26, 2.4, 0], [40, 12, 3, 16], [20, 6, 4, 20], [9, 3, 4, 26]] })), q = ctx(c), r = rng('c2stars'); q.setTransform(k, 0, 0, k, -box[0] * k, -box[1] * k);
        for (let i = 0; i < 150; i++) { const X = 700 + 1000 * r(), Y = 90 + 330 * r(), z = 0.5 + 1.1 * pow(r(), 3); if (at(Q.A, (X - box[0]) * Q.q, (Y - box[1]) * Q.q) > 0.1) continue; q.fillStyle = `rgba(190,215,240,${0.25 + 0.6 * r()})`; q.fillRect(X, Y, z, z); } return c;
    }, 'v2'); };
    // the far bank: roofs and a few lights, and the glow of what burns
    const bank = (env) => plate('bank', env, [-100, 520, 1800, 140], (g) => { const r = rng('bank'); for (const [c, h0, a] of [['#141a38', 46, 0.9], ['#0c1129', 26, 1]]) { let x = -100; while (x < 1700) { const w = 14 + 44 * r(), h = h0 * (0.35 + 0.9 * r() * r()) + (r() < 0.06 ? 34 : 0); g.fillStyle = c; g.fillRect(x, HZ - h, w + 1, h + 4); if (r() < 0.2) g.fillRect(x + w * 0.4, HZ - h - 12, 2, 12); for (let i = 0; i < w * h / 150; i++) if (r() < 0.26) { g.fillStyle = r() < 0.5 ? 'rgba(255,196,120,.8)' : 'rgba(170,205,230,.7)'; g.fillRect(x + 2 + (w - 5) * r(), HZ - h + 4 + (h - 6) * r(), 1.6, 1.9); } x += w; } } }, 'v2');

    // ---- light from above -----------------------------------------------------------------------------
    let AIR = null; const air = () => { if (AIR) return AIR; const w = 430, h = 240, c = cv(w, h), g = ctx(c), im = g.createImageData(w, h); for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) { im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = 255 * clamp(0.66 + 0.9 * fbm(x * 0.018, y * 0.032, 5)); im.data[i * 4 + 3] = 255; } g.putImageData(im, 0, 0); return (AIR = c); };
    // beams: list of { s: [x, y], l: [x, y], r: [x, y], a }: seen because of the smoke they cross
    const beams = (g, env, t, list, a = 0.85, soft = 1, end = 0.22) => { const c = scratch(env, 'beams', 0.5, (q) => {
        q.fillStyle = '#000'; q.fillRect(-10, -10, 1620, 920); q.globalCompositeOperation = 'lighter';
        // three passes (edge, body, core), each laid with one blur for all its beams
        [[0.8, 1, 0.6, 0.5], [3.4, 0.8, 0.34, 0.25], [2.2, 0.36, 0.4, 0.25]].forEach(([blur, f, al, res], n) => { const pass = scratch(env, 'beam' + n, res, (p) => { p.fillStyle = '#000'; p.fillRect(-10, -10, 1620, 920); p.globalCompositeOperation = 'lighter'; for (const b of list) { if (b.a <= 0) continue; const m = [(b.l[0] + b.r[0]) / 2, (b.l[1] + b.r[1]) / 2], G = p.createLinearGradient(b.s[0], b.s[1], m[0], m[1]), w = b.w ?? 3; G.addColorStop(0, 'rgba(236,252,255,1)'); G.addColorStop(0.08, 'rgba(200,240,252,.86)'); G.addColorStop(0.4, 'rgba(146,212,238,.52)'); G.addColorStop(1, `rgba(104,176,220,${end})`); p.globalAlpha = al * b.a; const A = [mix(m[0], b.l[0], f), mix(m[1], b.l[1], f)], B = [mix(m[0], b.r[0], f), mix(m[1], b.r[1], f)]; poly(p, [[b.s[0] - w, b.s[1]], [b.s[0] + w, b.s[1]], B, A], G); } });
            q.filter = `blur(${blur * soft * env.k * 0.5}px)`; q.drawImage(pass, 0, 0, 1600, 900); });
        q.filter = 'none'; q.globalAlpha = 1; q.globalCompositeOperation = 'multiply'; q.drawImage(air(), -90 + 14 * (t % 9), -60 - 6 * (t % 9), 1840, 1020); });
        g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(c, 0, 0, 1600, 900); g.restore(); };
    // the light a beam leaves on the ground: an oval with a cut edge and a soft one
    const pool = (g, x, y, rx, ry, a, rot = 0) => { if (a <= 0) return; for (const [op, al] of [['overlay', 0.9], ['screen', 0.42]]) { g.save(); g.globalCompositeOperation = op; g.globalAlpha = min(1, al * a); g.translate(x, y); g.rotate(rot); g.scale(1, ry / rx); const q = g.createRadialGradient(0, 0, 0, 0, 0, rx); q.addColorStop(0, 'rgba(226,250,255,1)'); q.addColorStop(0.74, 'rgba(160,220,240,.82)'); q.addColorStop(0.88, 'rgba(112,180,216,.38)'); q.addColorStop(1, 'rgba(60,120,170,0)'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, rx, 0, TAU); g.fill(); g.restore(); } };
    const flare = (g, x, y, r, a) => { if (a <= 0) return; g.save(); g.globalCompositeOperation = 'screen'; const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(240,254,255,${a})`); q.addColorStop(0.12, `rgba(180,236,250,${a * 0.7})`); q.addColorStop(0.4, `rgba(80,150,200,${a * 0.22})`); q.addColorStop(1, 'rgba(40,80,140,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
    // The drone of the approved frame. o: { tilt, aim, lamp 0..1, arm 0 (folded) .. 1, spin 0..1, broken }
    const drone = (g, x, y, z, t, o = {}) => {
        const { tilt = 0, aim = 0, lamp: on = 1, arm: A = 1, spin = 1, broken = 0, held = 0, fire = 0 } = o, dk = '#0c0f1f', md = '#1d2440', lt = fire ? '#8598c6' : '#4d6186', hi = '#a8cfe4'; g.save(); g.translate(x, y); g.rotate(tilt); g.scale(z, z); g.lineCap = 'round';
        const end = (X, Y) => [mix(X * 0.24, X, A), mix(4, Y, A) - 10 * sin(PI * A) * 0.4];
        const rot = (X0, Y0, rx) => { const [X, Y] = end(X0, Y0), a = t * 60 + X0; g.fillStyle = dk; g.fillRect(X - 2.4, Y - 1, 4.8, 9); g.fillStyle = lt; g.fillRect(X - 2.4, Y - 1, 1.2, 8); if (spin > 0.05) { g.fillStyle = `rgba(140,170,205,${0.2 * spin})`; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.17, 0, 0, TAU); g.fill(); } if (spin < 0.7) { const L = rx * mix(0.6, 1, A), c = cos(t * 24 * spin + X0); line(g, [X - L * c, Y - 1], [X + L * c, Y], 1.8, dk); line(g, [X - L * c, Y - 1.8], [X + L * c, Y - 0.8], 0.6, lt); } else { g.strokeStyle = 'rgba(190,220,240,.55)'; g.lineWidth = 0.8; g.beginPath(); g.ellipse(X, Y, rx, rx * 0.17, 0, a % TAU, a % TAU + 1.5); g.stroke(); } };
        const arm = (X0, Y0, w) => { const [X, Y] = end(X0, Y0); for (const [c, q, d] of [[dk, 1, 0], [lt, 0.22, 0.4]]) { g.strokeStyle = c; g.lineWidth = w * q; g.beginPath(); g.moveTo(X0 * 0.2, -1 - w * d); g.quadraticCurveTo(X * 0.6 + X0 * 0.05, -6 - w * d, X, Y + 6 - w * d); g.stroke(); } };
        if (!held) { rot(-34, -15, 20); arm(-34, -15, 3.4); } rot(36, -16, 20); arm(36, -16, 3.4);
        poly(g, [[-25, -3], [-15, -11], [14, -12], [27, -4], [24, 5], [9, 11], [-11, 11], [-23, 4]], md); poly(g, [[-25, -3], [-15, -11], [14, -12], [27, -4], [12, -5], [-12, -4]], '#2b3556'); poly(g, [[-11, 11], [9, 11], [24, 5], [27, -4], [18, 3], [-14, 4]], dk);
        g.strokeStyle = lt; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-25, -3); g.lineTo(-12, -4); g.lineTo(12, -5); g.lineTo(27, -4); g.moveTo(-12, -4); g.lineTo(-14, 4); g.moveTo(12, -5); g.lineTo(18, 3); g.stroke(); g.fillStyle = hi; g.fillRect(-19, -5.4, 4, 1.2); g.fillRect(17, -6.4, 3, 1.1);
        if (held) { line(g, [-14, -2], [-49, -4], 5, dk); line(g, [-14, -3.4], [-49, -5.4], 1.2, lt); } else arm(-46, -7, 4.2); if (!broken) { arm(49, -8, 4.2); rot(49, -8, 25); } else line(g, [12, -2], [24, 6], 4.2, dk); if (!held) rot(-46, -7, 25); if (fire) { g.fillStyle = 'rgba(255,140,70,.75)'; g.beginPath(); g.moveTo(-25, -3); g.lineTo(-15, -11); g.lineTo(-3, -11.4); g.lineTo(-14.4, -9.4); g.lineTo(-22, -3.2); g.closePath(); g.fill(); }
        g.strokeStyle = dk; g.lineWidth = 2; g.beginPath(); g.moveTo(-15, 9); g.lineTo(-22, 21); g.moveTo(14, 9); g.lineTo(21, 20); g.moveTo(-31, 22); g.lineTo(-11, 21); g.moveTo(11, 20.4); g.lineTo(31, 20); g.stroke();
        g.save(); g.translate(0, 13); g.rotate(aim - tilt); poly(g, [[-7, -6], [7, -6], [9, 6], [-9, 6]], md); poly(g, [[-7, -6], [-3, -6], [-5, 6], [-9, 6]], lt); g.fillStyle = on > 0.05 ? css([mix(60, 233, on), mix(80, 253, on), mix(100, 255, on)]) : '#1c2338'; g.beginPath(); g.ellipse(0, 6, 8.6, 3.4, 0, 0, TAU); g.fill(); g.restore();
        if (!broken) { g.fillStyle = floor(t * 3 + x) % 2 ? '#7fe6ff' : '#2d6f8c'; g.beginPath(); g.arc(-24, 2, 1.6, 0, TAU); g.fill(); } g.restore();
    };
    // where the lamp of a drone is
    const lampOf = (x, y, z, tilt = 0) => [x - sin(tilt) * 19 * z, y + cos(tilt) * 19 * z];

    // C09 · sky, glow · far roofs · the roof: slabs, vents, parapet · drones, from the last rank to the first ·
    //       their beams, turning to us · an aerial, near
    const roofB = (env) => board('roof', env, [-60, 380, 1720, 560], (sx, sy, q) => {
        const z = 300 / max(8, sy - 470), x = (sx - 800) * z / 300, n = fbm(sx * 0.008, sy * 0.02, 3); let v; if (sy < 500) { q[4] = 0; return; }
        const gx = ((x / 0.9) % 1 + 1) % 1, gz = (z * 2.6) % 1; v = 0.50 + 0.05 * n + 0.24 * exp(-pow((x + 2.6) / 1.7, 2)) * smooth(960, 500, sy) + 0.12 * smooth(620, 505, sy); if (gx < 0.03 || gz < 0.05) v -= 0.08; v += 0.12 * smooth(0.1, 0.4, noise(x * 2.1, z * 5)) * smooth(900, 560, sy); NIGHT(clamp(v), q); q[3] = 0.02; if (sy < 508) { q[0] += 40; q[1] += 26; q[2] += 30; }
    }, { alpha: true, jitter: 6 }, 'v2');
    const roofBits = (env) => plate('roof-bits', env, [-60, 250, 1720, 400], (g) => { const box = (x, y, w, h, d = 14) => { poly(g, [[x, y], [x + w, y], [x + w, y - h], [x, y - h]], '#0d1129'); poly(g, [[x, y], [x - d, y - 5], [x - d, y - h - 4], [x, y - h]], '#5a3450'); poly(g, [[x, y - h], [x + w, y - h], [x + w - d, y - h - 6], [x - d, y - h - 6]], '#2a2c52'); line(g, [x - d, y - h - 6], [x + w - d, y - h - 6], 1.6, '#c9744a'); }; box(90, 520, 170, 96); box(120, 424, 60, 34, 8); box(1310, 516, 220, 120, -14); for (const [x, h] of [[1360, 90], [1400, 128]]) { line(g, [x, 396], [x, 396 - h], 3, '#0a0e22'); line(g, [x - 22, 396 - h + 12], [x + 22, 396 - h + 12], 2, '#0a0e22'); line(g, [x - 16, 396 - h + 26], [x + 16, 396 - h + 26], 2, '#0a0e22'); } for (let i = 0; i < 4; i++) { const x = 1330 + i * 48; for (let j = 0; j < 6; j++) line(g, [x, 494 - j * 11], [x + 34, 494 - j * 11], 2.4, '#222a50'); } }, 'v2');
    const RANKS = (() => { const L = []; [[524, 0.72, 7, 0], [588, 1.15, 6, 0.5], [692, 1.95, 5, 0], [850, 3.35, 4, 0.5]].forEach(([y, z, n, o], j) => { for (let i = 0; i < n; i++) L.push({ x: 800 + (i - (n - 1) / 2) * 172 * pow(z, 0.92) * 1.12, y, z, j, i, n: noise(i * 3.1, j * 7.7) }); }); return L; })();
    add('C09', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), rise = (e) => { const u = max(0, b - 1.15 - 0.10 * e.j - 0.08 * abs(e.n)); return 34 * pow(u, 1.9); };
        about(g, 800, 420, 1.02 + 0.03 * smooth(0, 5, b), () => { g.save(); g.translate(0, 26 * smooth(1, 5, b)); show(g, sky(env), 0, -150); show(g, bank(env), 0, -150); glow(g, 60, 490, 420, '#ff6a26', 0.42 * flicker(t)); show(g, roofB(env)); show(g, roofBits(env)); g.restore(); });
        const list = [], fl = [], zz = 1.02 + 0.07 * smooth(0, 5, b), M = (x, y) => [800 + (x - 800) * zz, 420 + (y - 420) * zz];
        about(g, 800, 420, zz, () => { for (const e of RANKS) {
            const A = back(clamp((b - 0.12 * (3 - e.j) - 0.06 * abs(e.i - 2.5)) / 0.42), 2.2), sp = smooth(0.7, 1.5, b), h = rise(e) * e.z, on = clamp((b - 2 - 0.5 * e.j - 0.10 * e.i) / 0.12), y = e.y + 26 * smooth(1, 5, b) - 22 * e.z - h, x = e.x + 5 * e.z * sin(t * 2.2 + e.i + e.j) * smooth(1.2, 2, b), turn = smooth(3.6, 4.8, b), tilt = 0.05 * sin(t * 2 + e.i * 1.7) * sp;
            const sha = 0.5 * (1 - min(1, h / (90 * e.z))); { const Y = e.y + 26 * smooth(1, 5, b); for (const [q, w] of [[66, 2.2], [50, 1]]) { g.strokeStyle = `rgba(206,196,226,${0.62 - 0.1 * w})`; g.lineWidth = w * e.z; g.beginPath(); g.ellipse(e.x, Y, q * e.z, q * 0.19 * e.z, 0, 0, TAU); g.stroke(); } }
            if (sha > 0) { g.fillStyle = `rgba(4,6,18,${sha})`; g.beginPath(); g.ellipse(e.x, e.y + 26 * smooth(1, 5, b), 44 * e.z, 8 * e.z, 0, 0, TAU); g.fill(); }
            drone(g, x, y, e.z, t, { tilt, arm: A, spin: sp, lamp: on, aim: 0, fire: 1 }); if (on > 0) { const S0 = lampOf(x, y, e.z, tilt), W = mix(60, 400, turn) * e.z, D = mix(330, 900, turn) * e.z, ax = mix(0, (e.x - 800) * 0.5, turn); list.push({ s: M(...S0), l: M(S0[0] + ax - W * 0.5, S0[1] + D), r: M(S0[0] + ax + W * 0.5, S0[1] + D), a: on * mix(0.62, 0.5, turn), w: 7 * e.z }); fl.push([...M(...S0), (54 + 200 * turn) * e.z, on]); }
        } });
        beams(g, env, t, list, 0.8, 1.4, 0.0); for (const [x, y, r, a] of fl) flare(g, x, y, r, a);
        { const w = smooth(4.45, 5, b); if (w > 0) { g.fillStyle = `rgba(226,246,252,${0.92 * w})`; g.fillRect(0, 0, 1600, 900); } }
    }, { halation: 0.1 });

    // C26 · sky, bank, river · far cable · the deck and its truss · dogs, small · near cable, towers · beams, pools ·
    //       drones · their light in the water
    const DECK = 560, cable = (x) => { const T = [330, 1270], y = (u, s) => 178 + 330 * (1 - pow(2 * u - 1, 2)) * s; return x < T[0] ? 178 + 380 * pow((T[0] - x) / 420, 1.15) : x > T[1] ? 178 + 380 * pow((x - T[1]) / 420, 1.15) : y((x - T[0]) / (T[1] - T[0]), 1); };
    const river = (env) => board('river', env, [-60, 636, 1720, 310], (sx, sy, q) => { const z = (sy - 636) / 270, w = noise(sx * 0.010 / (0.25 + z), sy * 0.16 / (0.3 + z)), n = noise(sx * 0.03 / (0.3 + z), sy * 0.4 / (0.35 + z)); let v = 0.30 - 0.18 * z + 0.10 * w + 0.05 * n + 0.62 * exp(-pow((sx - 90 + 40 * w) / (170 + 160 * z), 2)) * (1 - 0.55 * z) * (0.7 + 0.5 * n); if (abs(sy - 770) < 26) v -= 0.05; NIGHT(clamp(v), q); q[3] = 0; }, { sizes: [[70, 6, 2.6, 0], [34, 3.4, 3, 14], [16, 2.2, 4, 18]] });
    const bridge = (env) => plate('bridge', env, [-60, 100, 1720, 700], (g) => {
        const dk = '#0a0e24', md = '#151b3a', lt = '#33406c', hot = '#b4563f', warm = (x) => (x < 700 ? hot : lt); g.lineCap = 'butt';
        for (let x = -60; x < 1680; x += 19) line(g, [x, cable(x) + 8], [x, DECK - 6], 1, '#141a38');
        for (const X of [330, 1270]) { for (const d of [-20, 20]) { poly(g, [[X + d - 8, 160], [X + d + 8, 160], [X + d + 12, 716], [X + d - 12, 716]], dk); line(g, [X + d - 8, 162], [X + d - 11.5, 716], 2, X < 700 ? '#d0673c' : '#4a5c90'); } for (const y of [176, 262, 352, 446, 600, 668]) { poly(g, [[X - 26, y], [X + 26, y], [X + 26, y + 12], [X - 26, y + 12]], dk); line(g, [X - 26, y], [X + 26, y], 1.6, X < 700 ? '#a04c40' : '#3c4b7c'); } for (let i = 0; i < 5; i++) { const y = [188, 274, 364, 458, 612][i], y1 = [262, 352, 446, 550, 668][i]; line(g, [X - 18, y], [X + 18, y1], 3, dk); line(g, [X + 18, y], [X - 18, y1], 3, dk); } poly(g, [[X - 44, 706], [X + 44, 706], [X + 52, 736], [X - 52, 736]], dk); g.fillStyle = '#e8412c'; g.beginPath(); g.arc(X, 152, 3, 0, TAU); g.fill(); }
        // the truss under the deck
        for (let x = -60; x < 1680; x += 38) { line(g, [x, DECK + 8], [x + 19, DECK + 40], 3, dk); line(g, [x + 19, DECK + 40], [x + 38, DECK + 8], 3, dk); line(g, [x, DECK + 8], [x, DECK + 40], 2, dk); } poly(g, [[-60, DECK], [1680, DECK], [1680, DECK + 11], [-60, DECK + 11]], md); poly(g, [[-60, DECK + 37], [1680, DECK + 37], [1680, DECK + 44], [-60, DECK + 44]], dk); for (let x = -60; x < 1680; x += 60) { line(g, [x, DECK], [x + 60, DECK], 1.8, x < 700 ? '#c9643e' : '#54689c'); line(g, [x, DECK + 38], [x + 60, DECK + 38], 1, warm(x)); }
        for (let x = -50; x < 1680; x += 6.2) line(g, [x, DECK - 11], [x, DECK], 0.8, '#2a3460'); line(g, [-60, DECK - 11], [1680, DECK - 11], 1.4, '#46568a');
        for (const dy of [0]) { g.strokeStyle = dk; g.lineWidth = 6; g.beginPath(); for (let x = -60; x <= 1680; x += 10) x === -60 ? g.moveTo(x, cable(x) + dy) : g.lineTo(x, cable(x) + dy); g.stroke(); g.strokeStyle = '#5468a0'; g.lineWidth = 1.4; g.beginPath(); for (let x = -60; x <= 1680; x += 10) x === -60 ? g.moveTo(x, cable(x) - 2) : g.lineTo(x, cable(x) - 2); g.stroke(); }
    }, '' + cable + 'v2');
    const THREAD = (() => { const r = rng('thread'); return Array.from({ length: 30 }, (_, i) => ({ d: i * 21 + 11 * r() + (i ? 20 : 0), lag: r(), coat: COATS[floor(r() * 10)], y: 3 * r(), k: 0.15 + 0.014 * r() })); })();
    add('C26', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), z = 1.27 + 0.07 * smooth(0, 4, b), hx = 700 + 118 * b;     // the head of the thread
        about(g, 760, 560, z, () => { show(g, sky(env), -10 * b, 0); show(g, bank(env), -6 * b, 0); glow(g, 80 - 6 * b, 640, 460, '#ff6a26', 0.5 * flicker(t)); show(g, river(env)); show(g, bridge(env)); { const G = g.createLinearGradient(0, DECK - 60, 0, DECK); G.addColorStop(0, 'rgba(120,122,190,0)'); G.addColorStop(1, 'rgba(132,132,200,.40)'); g.fillStyle = G; g.fillRect(-60, DECK - 60, 1740, 60); } });
        const D = [[hx + 40, 212, 0.66, 0.08], [hx - 210, 240, 0.74, 1.05], [hx + 230, 226, 0.7, 2], [hx - 400, 206, 0.64, 3], [hx + 390, 190, 0.6, 3.45]], list = [], P = [];
        about(g, 760, 560, z, () => {
            for (const [i, [x, y, q, on]] of D.entries()) { const u = b - on, X = x + 9 * sin(t * 1.4 + i) + 20 * max(0, 1 - max(0, u)), a = u < 0 ? 0 : u < 0.12 ? 1 : 0.86, aim = 40 * sin(b * 0.7 + i * 2) * 0.4, S0 = [X, y + 12]; if (a) { const px = X + aim, w = 74; const f = back(clamp(u / 0.18)); list.push({ s: S0, l: [mix(S0[0], px - w, f), mix(S0[1], DECK, f)], r: [mix(S0[0], px + w, f), mix(S0[1], DECK, f)], a, w: 2 }); P.push([px, w, a * smooth(0.1, 0.25, u)]); } }
            for (const [x, w, a] of P) pool(g, x, DECK + 1, w, 9, a);
            for (const e of [...THREAD].reverse()) { const x = hx - e.d, lit = P.some(([px, w]) => abs(x - px) < w), sp = dog(Cast.gallop(t, e.lag), { k: 0.4, coat: e.d ? e.coat : 'white', ...L_TOP }); Cast.put(g, sp, x, DECK + e.y - 1, e.d ? e.k : 0.175, lit ? {} : { mul: ['#7480b8', e.d ? 0.5 : 0.2] }); }
        });
        beams(g, env, t, list.map((l) => ({ ...l, s: [760 + (l.s[0] - 760) * z, 560 + (l.s[1] - 560) * z], l: [760 + (l.l[0] - 760) * z, 560 + (l.l[1] - 560) * z], r: [760 + (l.r[0] - 760) * z, 560 + (l.r[1] - 560) * z] })), 0.95, 0.9, 0.3);
        about(g, 760, 560, z, () => { for (const [i, [x, y, q, on]] of D.entries()) { const u = b - on, X = x + 9 * sin(t * 1.4 + i) + 20 * max(0, 1 - max(0, u)); drone(g, X, y, q, t, { lamp: u > 0 ? 1 : 0, tilt: 0.06 }); if (u > 0) { flare(g, X, y + 12, 60 + 120 * exp(-5 * u), 1);
            const px = X + 16 * sin(b * 0.7 + i * 2); g.save(); g.globalCompositeOperation = 'screen'; for (let j = 0; j < 12; j++) { const Y = 716 + j * 13, w = 30 * (1 - j / 18) * (0.7 + 0.5 * noise(j * 2.1, t * 1.4 + i)); const x1 = px + (6 + 1.6 * j) * noise(j * 1.7, t * 2 + i); g.fillStyle = `rgba(150,214,236,${0.34 * (1 - j / 13)})`; g.beginPath(); g.ellipse(x1, Y + 3 * noise(j * 3.1, i + 4), w, 1.5 + 1.6 * abs(noise(j * 2.7, t + i)), 0, 0, TAU); g.fill(); } g.restore(); } } });
    });

    // C27 · from above: black water · the deck, its line, its rails · the light of six lamps, a ring that turns ·
    //       the pack, back to back · six drones over them, turning a chamber a beat
    const deckTop = (env) => board('deck-top', env, [-200, -200, 2000, 1300], (sx, sy, q) => { const n = fbm(sx * 0.007, sy * 0.007, 3), d = abs(sy - 450); q[3] = 0; let v; if (d > 372) { const w = noise(sx * 0.012, sy * 0.03) + 0.5 * noise(sx * 0.05, sy * 0.10); v = 0.13 + 0.10 * w; q[3] = 0.2 * w; } else if (d > 344) v = d > 368 ? 0.62 : d > 350 ? 0.36 + 0.03 * n : 0.2; else { v = 0.33 + 0.07 * n + 0.05 * noise(sx * 0.09, sy * 0.09) + 0.05 * noise(sx * 0.004, sy * 0.06); const jx = ((sx % 520) + 520) % 520; if (jx < 5) v -= 0.12; if (d < 7 && ((sx % 210) + 210) % 210 < 124) v = 0.80 + 0.16 * noise(sx * 0.11, sy * 0.2); if (d > 300 && d < 308) v = 0.70 + 0.14 * noise(sx * 0.08, 3); if (noise(sx * 0.021, sy * 0.034) > 0.62) v -= 0.07; } DECKR(clamp(v), q); }, { jitter: 6, sizes: SIZES });
    const DECKR = ramp([[0, '#04060f'], [0.16, '#0a0f22'], [0.32, '#1a1f3a'], [0.46, '#2b3052'], [0.62, '#525a7e'], [0.8, '#9aa0b4'], [1, '#e6e6dc']]);
    const topDrone = (g, x, y, z, rot, t, i) => { g.save(); g.translate(x, y); g.rotate(rot); g.scale(z, z); const dk = '#070a18', md = '#1b2140', lt = '#506594'; for (const [X, Y] of [[34, 34], [-34, 34], [34, -34], [-34, -34]]) { line(g, [0, 0], [X, Y], 8, dk); line(g, [X * 0.2 - 1.6, Y * 0.2 - 1.6], [X - 1.6, Y - 1.6], 1.8, lt); g.fillStyle = 'rgba(150,180,215,.16)'; g.beginPath(); g.arc(X, Y, 27, 0, TAU); g.fill(); g.strokeStyle = 'rgba(200,226,244,.6)'; g.lineWidth = 1.1; const a = t * 50 + X + Y * 0.3; g.beginPath(); g.arc(X, Y, 26, a, a + 1.1); g.stroke(); g.beginPath(); g.arc(X, Y, 26, a + PI, a + PI + 1.1); g.stroke(); line(g, [X - 25 * cos(a), Y - 25 * sin(a)], [X + 25 * cos(a), Y + 25 * sin(a)], 2.4, 'rgba(10,14,30,.7)'); g.fillStyle = dk; g.beginPath(); g.arc(X, Y, 6, 0, TAU); g.fill(); }
        poly(g, [[-13, -25], [13, -25], [19, -12], [19, 14], [11, 27], [-11, 27], [-19, 14], [-19, -12]], dk); poly(g, [[-10, -21], [10, -21], [14, -10], [14, 11], [8, 21], [-8, 21], [-14, 11], [-14, -10]], md); poly(g, [[-10, -21], [10, -21], [14, -10], [-14, -10]], '#313d68'); line(g, [-13, -10], [13, -10], 1, lt); line(g, [-13, 11], [13, 11], 1, lt); g.fillStyle = floor(t * 4 + i) % 2 ? '#7fe6ff' : '#2d6f8c'; g.beginPath(); g.arc(0, 16, 2.6, 0, TAU); g.fill(); g.fillStyle = '#ff5a3c'; g.beginPath(); g.arc(0, -16, 2, 0, TAU); g.fill(); g.restore(); };
    const HUDDLE = [['white', 0.05], ['black', 0.62], ['fawn', 1.18], ['brindle', 1.72], ['blue', 2.3], ['red', 2.86], ['black', 3.5], ['fawn', 4.04], ['brindle', 4.6], ['blue', 5.18], ['red', 5.72]];
    // standing, from above: the legs are under them, a paw shows at each corner; w: which pair has just stepped
    const standing = (w) => (o = {}) => { const d = Galga.D.top3(o), foot = (n, x, y, q) => ({ n, far: 0.3, p: Galga.tube([[x - 6, y * 0.55, q], [x, y * 0.9, q * 0.94], [x + 9, y, q * 0.72], [x + 14, y, q * 0.6]]) }), s = w ? 7 : -7; d.parts = [foot('hindFar', 158 + s, -25, 9), foot('hindNear', 158 - s, 25, 9), foot('foreFar', 292 - s, -21, 8), foot('foreNear', 292 + s, 21, 8), ...d.parts.filter((p) => !/^(hind|fore)/.test(p.n))]; return d; };
    Galga.D.topStand1 = standing(0); Galga.D.topStand2 = standing(1);
    // the puppy from above: her drawing with a shorter back and a head and ears that are too big for it
    const small = (name, from) => { Galga.D[name] = (o = {}) => { const d = Galga.D[from](o), H = d.parts.find((p) => p.n === 'skullTop').p, hx = min(...H.map((p) => p[0])) + 8, sq = (p) => p.map(([x, y, ...r]) => [hx - (hx - x) * 0.72, y * 1.16, ...r]), hd = (p) => p.map(([x, y, ...r]) => [hx + (x - hx) * 1.12, y * 1.5, ...r]); d.parts = d.parts.map((p) => { const f = /^(skull|ear|nose)/.test(p.n) ? hd : sq; return { ...p, p: f(p.p), cap: p.cap?.map(f), bumps: undefined }; }); d.marks = (d.marks ?? []).map((m) => (m.fill ? { ...m, fill: hd(m.fill) } : m)); d.box = [60, -62, 400, 124]; return d; }; };
    small('topPup1', 'top1'); small('topPup2', 'top3'); small('topPup3', 'topStand1');
    add('C27', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), n = floor(b), f = b - n, turn = (n + back(clamp(f / 0.42), 2.6)) * TAU / 6, close = smooth(0, 4.4, b), R = mix(430, 322, close), hit = exp(-7 * f), CX = 800, CY = 450;
        about(g, CX, CY, mix(1.0, 1.1, close), () => { g.save(); g.translate(CX, CY); g.rotate(-0.10 + 0.05 * close); g.translate(-CX, -CY); show(g, deckTop(env));
            const at = (i, r = R) => { const a = turn + i * TAU / 6 + PI / 6; return [CX + cos(a) * r, CY + sin(a) * r * 0.985, a]; };
            for (let i = 0; i < 6; i++) { const on = clamp((b - 0.12 * i) / 0.1); const [x, y] = at(i, R * 0.94), top = ((i + n + 1) % 6 + 6) % 6 === 5; pool(g, x, y, 146, 146, on * (1.5 + (top ? 1.6 * hit : 0))); if (top) flare(g, x, y, 420, 0.9 * hit * on); }
            pool(g, CX, CY, 150 + 60 * close, 150 + 60 * close, 0.55 * smooth(0.4, 3, b));
            { g.save(); g.globalCompositeOperation = 'screen'; g.strokeStyle = 'rgba(150,205,230,.30)'; g.lineWidth = 3; g.beginPath(); g.ellipse(CX, CY, R + 150, (R + 150) * 0.985, 0, 0, TAU); g.stroke(); g.globalAlpha = 0.6; g.beginPath(); g.ellipse(CX, CY, R - 158, (R - 158) * 0.985, 0, 0, TAU); g.stroke(); g.restore(); }
            // [when it has come to its place]: they arrive along the deck, still at a gallop, brake, turn their heads outwards and stand;
            // then, at each beat, one step back towards the middle
            const st4 = (q) => { const i = floor(q); return i + out3((q - i) / 0.4); }, back2 = mix(168, 104, clamp(st4(b) / 4)), stepping = f < 0.4 && b > 1.6 && b < 4, d4 = floor(t * 12 + 1e-6), r = rng('come27');
            const come = (ta, x, y, a, lag) => { const u = clamp(b / ta), q = 1 - u, turned = smooth(0.62, 1, u), w = ((a + PI) % TAU + TAU) % TAU - PI; return { x: x - 720 * ta * (q * 0.55 + 0.45 * q * q), y: mix(CY + (y - CY) * 0.62, y, smooth(0.2, 1, u)), rot: w * turned, pose: u < 0.72 ? (d4 + lag) % 4 + 1 : 0 }; };
            HUDDLE.forEach(([coat, a0], i) => { const a = a0 + 0.03 * sin(on2(t) * 5 + i * 2.1), ta = i ? 0.7 + 0.75 * r() : 0.6, rr = back2 + 14 + 3 * sin(on2(t) * 4 + i), c = come(ta, CX + cos(a) * rr, CY + sin(a) * rr, a, i), nm = c.pose ? 'top' + c.pose : 'topStand' + (stepping && (d4 + i) % 2 ? 2 : 1), sp = dog(other(nm, coat), { k: 1.0, coat, light: [-0.25, -0.45, 0.85], tones: COOL }); g.save(); g.globalAlpha = 0.5; Cast.put(g, sp, c.x + 9, c.y + 12, 0.56, { rot: c.rot, tint: ['#04060f', 1] }); g.restore(); Cast.put(g, sp, c.x, c.y, 0.56, { rot: c.rot }); });
            { const c = come(0.75, CX - 6, CY + 10, -0.5 + 0.12 * (floor(b) % 2), 1), sp = dog(other(c.pose ? 'topPup' + (1 + c.pose % 2) : 'topPup3', 'white'), { k: 0.8, light: [-0.25, -0.45, 0.85], tones: COOL }); g.save(); g.globalAlpha = 0.5; Cast.put(g, sp, c.x + 5, c.y + 7, 0.33, { rot: c.rot, tint: ['#04060f', 1] }); g.restore(); Cast.put(g, sp, c.x, c.y, 0.33, { rot: c.rot }); }
            for (let i = 0; i < 6; i++) { const [x, y, a] = at(i), on = clamp((b - 0.12 * i) / 0.1); glow(g, x + 18, y + 26, 120, '#02040c', 0.75, 'multiply'); flare(g, x, y, 150, 0.55 * on); topDrone(g, x, y - 10, 1.72, a + PI / 2, t, i); }
            g.restore(); });
        // the light of each lamp is a well we look down into: its rim, and dust that hangs in it
        { const r = rng('m27'); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 70; i++) { const a = r() * TAU + turn * 0.3, d = 90 + 420 * r(), q = 1 + 2.4 * r(); g.fillStyle = `rgba(200,232,245,${0.15 + 0.4 * r()})`; g.beginPath(); g.arc(CX + cos(a) * d, CY + sin(a) * d, q, 0, TAU); g.fill(); } g.restore(); }
    });
    const COOL = [[0.97, 1.02, 1.06], [0.46, 0.54, 0.80], [0.24, 0.28, 0.5]];

    // ---- the deck of the bridge at a dog's height ------------------------------------------------------
    const HY = 430, deckSide = (env) => board('deck-side', env, [-120, HY, 1840, 520], (sx, sy, q) => { const z = 566 / max(4, sy - HY), x = (sx - 800) * z / 1030, n = fbm(x * 1.6, z * 1.6, 3); let v = 0.30 + 0.09 * n + 0.06 * noise(x * 14, z * 11) * smooth(9, 2, z) + 0.05 * noise(x * 2, z * 9); if (z > 6.4) v = z > 6.7 ? 0.10 : 0.42; else if (z > 3.0 && z < 3.16 && ((x % 3) + 3) % 3 < 1.9) v = 0.74 + 0.1 * n; else { const j = ((x + 1.2) % 4 + 4) % 4; if (j < 0.05) v -= 0.13; v += 0.13 * smooth(0.1, 0.45, fbm(x * 0.9 + 4, z * 2.2, 3)) * smooth(1, 4, z); } DECKR(clamp(v), q); q[3] = 0.02; }, { sizes: [[70, 8, 2.6, 0], [32, 4.4, 3, 14], [15, 2.8, 4, 18], [7, 1.8, 4, 24]] });
    const railing = (env) => plate('railing', env, [-300, -400, 2200, 960], (g) => { const y0 = HY + 566 / 6.4, y1 = y0 - 177, dk = '#0b1026', lt = '#6d84b4'; g.lineCap = 'butt'; for (let i = -3; i < 6; i++) { const X = i * 470 + 120; line(g, [X, y0], [X, -400], 7, dk); line(g, [X - 2.4, y0], [X - 2.4, -400], 1.4, '#33406c'); } for (const [w, d, c] of [[30, 0, '#0c1230'], [4, -12, '#3a4a7a'], [2, 9, '#1a2350']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-300, -120 + d); g.quadraticCurveTo(900, 300 + d, 1950, -20 + d); g.stroke(); } for (let x = -300; x < 1900; x += 29) { line(g, [x, y0], [x, y1 + 8], 4, dk); line(g, [x - 1.2, y0], [x - 1.2, y1 + 8], 0.9, '#3a4a76'); } for (const [y, w] of [[y1, 13], [y0 - 12, 8], [y1 + 26, 6]]) { line(g, [-300, y], [1900, y], w, dk); line(g, [-300, y - w * 0.4], [1900, y - w * 0.4], w * 0.2, lt); } }, 'v4' + HY);
    const night = (g, env, dx = 0, dy = 0) => { g.save(); g.translate(0, dy); show(g, sky(env), dx * 0.3 + 10, HY - HZ); show(g, bank(env), dx * 0.3 + 10, HY - HZ); { const G = g.createLinearGradient(0, HY, 0, HY + 90); G.addColorStop(0, '#1a2046'); G.addColorStop(1, '#0a0e22'); g.fillStyle = G; g.fillRect(-300, HY, 2300, 100); } show(g, railing(env), dx, 0); show(g, deckSide(env), dx, 0); g.restore(); };
    // a strip of light on the ground, laid out in metres and seen from this height; u 0..1: how much of it is lit
    const onDeck = (x, z) => [800 + 1030 * x / z, HY + 566 / z], strip = ([xc, zc, an, L, w], u = 1) => { const c = cos(an), s = sin(an), e = mix(-L, L, u), P = (l, d) => onDeck(xc + c * l - s * d, max(0.8, zc + s * l + c * d)); return { P: [P(-L, -w), P(e, -w), P(e, w), P(-L, w)], a: P(-L, 0), b: P(e, 0) }; };
    const strips = (g, env, list) => { const c = scratch(env, 'strips', 0.5, (q) => { q.globalCompositeOperation = 'lighter'; [[7, 0.35, 1.5], [1.6, 0.75, 1]].forEach(([bl, al, gw], n) => { const pass = scratch(env, 'strip' + n, 0.5, (p) => { p.globalCompositeOperation = 'lighter'; for (const [d, u] of list) if (u > 0) poly(p, strip([d[0], d[1], d[2], d[3], d[4] * gw], u).P, '#d2f0fa'); }); q.filter = `blur(${bl * env.k * 0.5}px)`; q.globalAlpha = al; q.drawImage(pass, 0, 0, 1600, 900); }); }); for (const [op, al] of [['overlay', 1], ['screen', 0.5]]) { g.save(); g.globalCompositeOperation = op; g.globalAlpha = al; g.drawImage(c, 0, 0, 1600, 900); g.restore(); } };
    // her legs apart, her neck from high (0) to stretched low over the puppy (1): one pose, so that her feet never change
    const guard = (v) => { const n = 'guard' + v; Galga.D[n] ??= (u = {}) => { const d = Galga.D.pant({ ...u, neck: [-50 * (1 - v), -14 * (1 - v)], head: { gape: 0, rot: mix(-0.34, -0.40, v) + 0.16 * sin(PI * clamp(v)), eye: 1, ear: v < 0.3 ? 'prick' : 'back', ...u.head } }); d.marks = undefined; return d; }; return n; };
    // she turns down to the puppy that has come out from under her: `stoop`, the first picture of C29
    const stoop = (u = {}) => Galga.D.bendLick1({ ...u, head: { rot: 0.98, gape: 0, eye: 0.8, ...u.head } });
    tween('stoop1', guard(1), stoop, 0.36); tween('stoop2', guard(1), stoop, 0.76); Galga.D.stoop = stoop;
    tween('pupDown1', 'pupLie', 'pupFlat', 0.36); tween('pupDown2', 'pupLie', 'pupFlat', 0.78); tween('pupUp', 'pupLie', 'pupStand', 0.5);
    // where the puppy sits to be licked: its `at`, this far from hers
    const SEAT = [193, 2];
    // what the puppy does in C28, by beats: [from, drawing, its place (0 under her .. 1 at SEAT), flip, sx, height]
    const PUP28 = [[-9, 'pupLie', 0], [1.9, 'pupDown1', 0], [2.07, 'pupDown2', 0], [2.24, 'pupFlat', 0], [2.62, 'pupDown1', 0], [2.79, 'pupUp', 0.02], [2.95, 'pupStand', 0.06], [3.11, 'pupRun2', 0.24], [3.28, 'pupRun3', 0.5], [3.45, 'pupRun4', 0.76], [3.61, 'pupStand', 0.94], [3.78, 'pupSit', 1, 1, 0.7], [3.95, 'pupSit', 1, 1]];
    // C28 · night, river, bank · cable, railing · deck · the pack behind her · crosses of light on the ground ·
    //       puppy, her shadow, she over it · beams crossing · drones · a near dog, dark, cut by the frame
    // [lamp x, y, its size, beat, [strip: x, z in metres, angle, half length, half width]]: two lamps to a cross
    const LAMPS = [[210, 44, 1.35, 0.05, [0.02, 1.5, 0.42, 1.05, 0.10]], [1390, 60, 1.35, 1.0, [0.02, 1.5, PI - 0.42, 1.05, 0.10]], [520, 96, 0.72, 1.9, [-1.45, 2.75, PI - 0.6, 1.0, 0.13]], [40, 130, 0.78, 2.4, [-1.45, 2.75, 0.6, 1.0, 0.13]], [1060, 90, 0.72, 2.15, [1.5, 2.8, 0.6, 1.0, 0.13]], [1560, 140, 0.8, 2.65, [1.5, 2.8, PI - 0.6, 1.0, 0.13]]];
    const BEHIND = [[210, 652, 1.24, 'black', 'stand', true, -0.12, 2.4], [505, 632, 1.08, 'fawn', 'stand', true, 0.1, 1.9], [1452, 640, 1.16, 'brindle', 'stand', false, -0.2, 2.15]];
    add('C28', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), z = 1.0 + 0.05 * smooth(0, 4, b), on = (n) => clamp((b - n) / 0.08), sweep = (n) => out3((b - n) / 0.4), L = LAMPS.map((e, i) => [[...e.slice(0, 4), e[4].map((v, j) => (j === 2 ? v + 0.05 * sin((b - e[3]) * 1.6) * (i % 2 ? -1 : 1) : v))], on(e[3]), sweep(e[3])]);
        about(g, 800, 640, z, () => {
            night(g, env, -14 * b); { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(104,116,172,.62)'; g.fillRect(-100, -100, 1800, 1100); g.restore(); }
            strips(g, env, L.map(([e, , u]) => [e[4], u]));
            for (const [x, y, k, coat, pose, fl, rot, n] of BEHIND) { const p = dog(pose, { k, coat, ...L_TOP, head: { rot: rot + (floor(b + x) % 2 ? 0.06 : 0), ear: 'back' } }); Cast.shadow(g, p, x, y, k, { flip: fl, lay: 0.12, lean: 0.2, color: '#04060f', alpha: 0.6 }); Cast.put(g, p, x, y, k, { flip: fl, mul: ['#5f6cab', b > n ? 0.45 : 0.9] }); }
        });
        const beam = (i0, i1, a) => beams(g, env, t, L.slice(i0, i1).map(([e, o, u]) => { const q = strip(e[4], u); return { s: [e[0], e[1] + 20], l: q.a, r: q.b, a: o * a }; }), 0.75, 1.1, 0.34);
        beam(2, 6, 0.7);
        about(g, 800, 640, z, () => {
            const k = 2.5, X = 800, Y = 806, set = b > 0.7, p = dog(b < 0.5 ? guard(0) : b < 0.67 ? guard(0.16) : b < 0.84 ? guard(0.5) : b < 1.0 ? guard(0.84) : b < 1.17 ? guard(1.05) : b < 3.28 ? guard(1) : b < 3.45 ? 'stoop1' : b < 3.61 ? 'stoop2' : 'stoop', { k, ...L_TOP }), [, pn, at, fl, sq] = PUP28.filter((q) => b >= q[0]).pop(), P = dog(pn, { k, ...(fl ? L_TOPX : L_TOP), ...(pn === 'pupSit' ? { head: { rot: -0.22 } } : {}) }), px = mix(X - 44, X + SEAT[0] * k, at), py = Y - 3 + 10 * at;
            Cast.shadow(g, p, X, Y, k, { lay: 0.11, lean: 0.4, color: '#04060f', alpha: 0.62 }); if (b > 0.9) Cast.shadow(g, p, X, Y, k, { lay: 0.11, lean: -0.5, color: '#04060f', alpha: 0.42 * clamp(b - 0.9) }); if (at > 0) Cast.shadow(g, P, px, py, k * mix(0.92, 1, at), { flip: fl, lay: 0.11, lean: 0.4, color: '#04060f', alpha: 0.6 }); Cast.put(g, P, px, py, k * mix(0.92, 1, at), { flip: fl, sx: sq ?? 1 }); Cast.put(g, p, X, Y, k, b < 0.12 ? { mul: ['#8fa0d4', 0.6] } : {});
        });
        beam(0, 2, 0.62);
        LAMPS.forEach(([x, y, q, n], i) => { drone(g, x, y + 4 * sin(t * 2 + i), q, t, { lamp: b > n ? 1 : 0, aim: x < 800 ? -0.5 : 0.5, tilt: x < 800 ? 0.08 : -0.08 }); if (b > n) flare(g, x, y + 22, 100 * q + 160 * exp(-6 * (b - n)), 1); });
    });

    // C29 · THE KISS: the picture of A09 again (film/a1.js): her head bent from the left, the puppy's face
    //       turned up from the right, the light falling from the upper left. No trick, few things.
    //       night out of focus, dark · the shaft of white light · the puppy · she, her tongue on its cheek · ash, falling
    const softNight = (env) => plate('soft-night', env, [-80, -60, 1760, 1020], (g, k) => { const c = cv(g.canvas.width, g.canvas.height), q = ctx(c); q.setTransform(k, 0, 0, k, 80 * k, 60 * k); q.translate(700, 560); q.scale(1.75, 1.75); q.translate(-760, -560); night(q, env); for (const [x, y, a] of [[300, 120, 1], [980, 70, 0.8], [1180, 200, 0.7], [470, 260, 0.6]]) { flare(q, x, y, 80, 0.9 * a); } g.setTransform(1, 0, 0, 1, 0, 0); g.filter = `blur(${24 * k}px)`; g.drawImage(c, 0, 0); g.filter = 'none'; g.globalCompositeOperation = 'multiply'; const G = g.createRadialGradient(780 * k, 560 * k, 200 * k, 780 * k, 560 * k, 1000 * k); G.addColorStop(0, '#9aa8d4'); G.addColorStop(0.5, '#4a5488'); G.addColorStop(1, '#1a1e40'); g.fillStyle = G; g.fillRect(0, 0, g.canvas.width, g.canvas.height); }, 'v3' + HY);
    const SOFT = { light: [-0.42, -0.78, 0.42], rim: [-0.45, -0.9], pal: COLD }, SOFTX = { ...SOFT, light: [0.34, -0.8, 0.44], rim: [0.4, -0.9] };
    // Her head comes down from the left, steep; the puppy sits facing her with its own face free under her jaw: muzzle, nose, eye.
    // m: her drawing, g: how wide her jaw is, eye 1 open .. 0 shut
    const lid = (f, shut) => { const K = f.K, E = (p) => f.P(p.map(([x, y]) => [45 + x, 1.4 + y])); return shut ? [{ line: E([[-9, -0.6], [-5, 2.8], [0, 4.4], [5, 4.2], [9.4, 2.2]]), w: 2.7 * K, belly: 0.55 }, { line: E([[-7.6, -4.4], [-2, -5.6], [4, -4.2]]), w: 1.1 * K, a: 0.7 }] : [{ fill: E([[-8.8, -1.6], [-6, -6], [-0.8, -7.6], [4.6, -6.6], [8.2, -2.6], [10.4, 2.8], [6, 3.2], [0.6, 2.6], [-4.6, 1.2]]), c: COLD.cap[0] }, { line: E([[-9, -1.4], [-4.6, 1.2], [0.6, 2.6], [6, 3.2], [10.6, 3]]), w: 2.4 * K, belly: 0.5 }, { line: E([[-6.4, -4.8], [-1, -5.8], [5, -4.4]]), w: 1 * K, a: 0.6 }]; };
    const kisser = (ga, eye) => { const id = 'kisser' + ga + '-' + eye; let d = plain.get(id); if (d) return d; d = stoop({ head: { gape: ga, eye: eye ? 0.9 : 0 } }); { const f = d.face, F = (p) => (ga ? f.jaw(p) : f.P(p)); d.marks = [{ fill: F([[24, 36], [30, 28.6], [44, 27.6], [60, 28.4], [74, 29.4], [84.4, 30.4], [87, 34], [84, 38.5], [76, 41.6], [64, 41.8], [50, 41.8], [36, 42.6], [24, 43.9]]), c: COLD.coat[1] }, { fill: f.P([[31, 25], [35, 22.4], [39, 25], [35, 28.4]]), c: COLD.coat[1] }, { fill: f.P([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [19 + 5.4 * cos(i * PI / 4), -12 + 5.4 * sin(i * PI / 4)])), c: COLD.cap[1] }, { line: f.P([[33, 36.4], [39, 38.2], [47, 37], [60, 35.6]]), w: 1.5 * f.K, belly: 0.4 }, { fill: f.P([[61, 24], [64, 16], [72, 12.6], [81, 14.6], [89, 19.6], [90.4, 26], [86, 31.8], [77, 33.6], [66, 32.4]]), c: COLD.coat[1] }, ...(eye === 1 ? [] : lid(f, !eye))]; } d.box = [200, 0, 215, 206]; d.name = id; plain.set(id, d); return d; };
    // the puppy: what the picture shows of it is a head, a neck and one back, in one line; its legs are out of the frame
    const kissed = (eye, rot) => { const id = 'kissed' + eye + '-' + rot; let d = plain.get(id); if (d) return d; d = Galga.D.pupSit({ head: { rot, eye, ear: 'pinned' } }); d.parts = d.parts.filter((p) => !/^(fore|foreFar|hind|hindFar|tail)$/.test(p.n)); const b = d.parts.find((p) => p.n === 'body'); b.bumps = []; d.feet = []; d.box = [-20, -26, 136, 134]; d.name = id; plain.set(id, d); return d; };
    // Her tongue, in the units of her drawing. It lies in the open jaw, comes out over its tip, hangs down to the puppy's cheek, broad
    // and flat against it, and goes up the cheek with its tip curled. e: how far it is out, l: how far up the cheek it is.
    const lobe = (mid, f) => { const c = Galga.open(mid, 8), L = [], R = [], n = c.length; let a = 0; for (let i = 0; i < n; i++) { const p = c[max(0, i - 1)], q = c[min(n - 1, i + 1)]; a = atan2(q[1] - p[1], q[0] - p[0]); const w = c[i][2] * f; L.push([c[i][0] + sin(a) * w, c[i][1] - cos(a) * w]); R.push([c[i][0] - sin(a) * w, c[i][1] + cos(a) * w]); } const e = c[n - 1], w = e[2] * f, tip = []; for (let j = 1; j < 10; j++) { const q = a - PI / 2 + PI * j / 10; tip.push([e[0] + cos(q) * w, e[1] + sin(q) * w]); } return [...L, ...tip, ...R.reverse()]; };
    const lickTongue = (g, d, e, l) => {
        if (e <= 0.03) return; const f = d.face, N = f.P([[100, 22]])[0], A = f.jaw([[62, 28.5]])[0], u = f.P([[84, 35.8]])[0], w = f.jaw([[86, 29]])[0], B = [mix(u[0], w[0], 0.6), mix(u[1], w[1], 0.6)], T0 = l < 0.5 ? [mix(-9, -2, l * 2), mix(14, 16.4, l * 2)] : [mix(-2, 4, l * 2 - 1), mix(16.4, 9.8, l * 2 - 1)], T = [mix(B[0], N[0] + T0[0], e), mix(B[1], N[1] + T0[1], e)], dx = T[0] - B[0], dy = T[1] - B[1], C = [mix(B[0], T[0], 0.42) - (1.2 + 0.5 * l) * e, mix(B[1], T[1], 0.62) + (0.6 + 2.0 * l) * e];
        const mid = [[...A, 2.4], [...B, 3.4], [...C, 4.3], [...T, mix(3, 4.7, e)]], tube = lobe(mid, 1), inner = lobe(mid.map(([x, y, q], i) => [x + 0.7 + 0.2 * i * l, y - 0.6, q]), 0.72), skull = d.parts.find((p) => p.n === 'skull').p, jaw = d.parts.find((p) => p.n === 'jaw').p, path = (p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
        g.save(); for (const p of [skull, jaw]) { g.beginPath(); g.rect(-200, -200, 1000, 800); Galga.closed(g, p); g.clip('evenodd'); }
        // the inside of the mouth
        path([...f.P([[50, 35], [66, 35], [80, 35.4], [90, 33.8]]), ...f.jaw([[86, 29.6], [70, 28.6], [52, 27.6]])]); g.fillStyle = '#3b1530'; g.fill();
        g.save(); g.translate(1.5, 2.2); path(tube); g.fillStyle = 'rgba(48,26,66,.42)'; g.fill(); g.restore();
        path(tube); g.fillStyle = '#a34a5c'; g.fill(); g.save(); path(tube); g.clip(); path(inner); g.fillStyle = '#e0848a'; g.fill(); g.strokeStyle = 'rgba(163,74,92,.8)'; g.lineWidth = 0.7; g.lineCap = 'round'; g.beginPath(); Galga.open(mid.map(([x, y]) => [x, y]), 6).slice(4, -3).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.strokeStyle = 'rgba(255,214,206,.75)'; g.lineWidth = 0.8; g.beginPath(); Galga.open(mid.map(([x, y, q]) => [x + q * 0.42, y - q * 0.42]), 6).slice(8, -2).forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke(); g.restore();
        path(tube); g.strokeStyle = '#3a1730'; g.lineWidth = 0.95; g.lineJoin = 'round'; g.stroke(); g.restore();
    };
    // The fur of its cheek, combed by the tongue: three wet strokes along its way, and the edge of the orange, which it pushes out
    // into points over the white of the neck. N: her nose, l: how far the tongue has gone, down 0..1: how far they have settled
    const locks = (g, N, l, down) => { g.save(); g.translate(N[0], N[1]);
        const u = 0.86 * smooth(0.35, 0.95, l) * mix(1, 0.72, down); if (u > 0) { const P = [[7.6, 14], [9, 17.2], [12.6, 17.6, 5], [9, 20], [12.2, 23, 6], [7.6, 22.6], [8.6, 27.4, 5], [4, 24.4], [2.4, 27.6, 3], [-1, 23], [2, 17]]; g.beginPath(); P.forEach(([x, y, tip], i) => { const c = tip ? [mix(5, x, u), mix(20, y, u)] : [x, y]; if (!i) g.moveTo(...c); else { const q = P[i - 1]; g.quadraticCurveTo((q[0] + c[0]) / 2 + (tip ? -0.3 : 0.5), (q[1] + c[1]) / 2 - (tip ? 0.9 : -0.5), ...c); } }); g.closePath(); g.fillStyle = COLD.cap[0]; g.fill(); }
        g.lineCap = 'round'; for (const [k, [a, c, d, w]] of [[[-10, 13.4], [-4, 17.6], [3.6, 11.4], 0.75], [[-8.4, 16.6], [-2, 20.6], [5.4, 14.6], 0.6], [[-4, 19.8], [1, 21.6], [5.6, 18.4], 0.5]].entries()) { const n = floor(16 * clamp(l * 1.25 - k * 0.12)); for (let i = 0; i < n; i++) { const f = (v) => { const q = 1 - v; return [q * q * a[0] + 2 * q * v * c[0] + v * v * d[0], q * q * a[1] + 2 * q * v * c[1] + v * v * d[1]]; }; line(g, f(i / 16), f((i + 1) / 16), w * sin(PI * (i + 0.7) / 16.4), '#874a3e'); } }
        g.restore(); };
    // [from, how long]: she opens, the tongue goes down to the cheek, up it slowly, and in again; a rest with her nose on its brow
    const LICKS29 = [[0.30, 0.86], [1.24, 0.92]];
    add('C29', (g, s, sh, env, t) => {
        let ga = 0, out = 0, l = 0, push = 0, done = 0, since = 9; for (const [a, n] of LICKS29) { const q = (on2(s + 1e-4) - a) / n; if (q > 0) { if (q >= 0.8) { done = 1; since = (q - 0.8) * n; } } if (q > 0 && q < 1) { ga = q < 0.1 ? 0.14 : q < 0.84 ? 0.28 : 0.12; out = smooth(0.06, 0.24, q) * smooth(0.96, 0.8, q); l = smooth(0.2, 0.78, q); } push = max(push, smooth(0.22, 0.6, q) * smooth(1.3, 0.8, q)); }
        const near = smooth(0, 0.3, s), rest = smooth(2.1, 2.35, s), eyeP = s < 0.14 ? 1.15 : s < 0.3 ? 0.55 : 0, k = 6.7, c = [351, 100], at = (x, y) => [800 + (x - c[0]) * k, 442 + (y - c[1]) * k];
        about(g, 800, 440, 1 + 0.016 * s, () => {
            show(g, softNight(env)); { const G = g.createRadialGradient(780, 380, 120, 800, 430, 980); G.addColorStop(0, 'rgba(8,11,28,.25)'); G.addColorStop(0.6, 'rgba(7,10,26,.72)'); G.addColorStop(1, 'rgba(5,7,20,.94)'); g.fillStyle = G; g.fillRect(-100, -100, 1800, 1100); }
            // the white light comes down on them the way the moon did in the cell
            beams(g, env, t * 0.35, [{ s: [-60, -420], l: [420, 1300], r: [1330, 1000], a: 1, w: 90 }, { s: [240, -420], l: [1180, 1000], r: [1760, 760], a: 0.6, w: 60 }], 0.95, 5, 0.34);
            const m = kisser(ga, s < 0.22 ? 1 : ga || s > 1.16 ? 0 : 0.5), M = dog(m, { k, ...SOFT }), N = m.face.P([[100, 22]])[0], P = dog(kissed(eyeP, push > 0.5 ? -0.34 : -0.22), { k, ...SOFTX }), low = [-0.4 * push, -5 * (1 - near) + 1.2 * rest];
            const pp = at(195 + SEAT[0], 200 + SEAT[1]); Cast.put(g, P, pp[0] - 6 * push - 5 * rest, pp[1] - 5 * push, k, { flip: true, rot: 0.025 * push, sy: 1 + 0.003 * sin(t * 2.6) });
            const mm = at(195 + low[0], 200 + low[1]), hers = (fn) => { g.save(); g.translate(mm[0], mm[1]); g.scale(k, k); g.translate(-195, -200); fn(); g.restore(); };
            if (l > 0 || done) hers(() => locks(g, N, done ? 1 : l, !done ? 0 : out > 0.5 ? min(1 - l, clamp(since / 0.5)) : clamp(since / 0.5)));
            Cast.put(g, M, mm[0], mm[1], k); hers(() => lickTongue(g, m, out, l));
        });
        // ash comes down through the light, like snow
        const r = rng('ash29'); for (let i = 0; i < 60; i++) { const x0 = 1600 * r(), v = 26 + 34 * r(), y0 = 900 * r(), q = 1.2 + 3.6 * r() * r(), h = r() * TAU, y = (y0 + v * s) % 900, x = x0 + 16 * sin(s * 0.9 + h) + 6 * s, inL = smooth(760, 160, abs(x - 300 - y * 0.62)); g.fillStyle = `rgba(222,236,246,${(0.10 + 0.62 * inL) * (0.35 + 0.65 * r())})`; g.beginPath(); g.ellipse(x, y, q, q * 0.6, h + s, 0, TAU); g.fill(); }
    });

    // C30 · lamps out of focus, their beams · her neck and head, from the front
    add('C30', (g, s, sh, env, t) => {
        const b = beatIn(sh, t), up = smooth(0.05, 0.85, b), lip = b > 1.45, z = 1 + 0.07 * smooth(0.5, 3, b), r = rng('sn' + floor(t * 12 + 1e-6)), tr = lip ? 1.8 : 0;
        about(g, 800, 380, 1 + 0.03 * b, () => { show(g, softNight(env)); beams(g, env, t, [[180, 120, 760], [520, 60, 900], [1090, 70, 690], [1430, 140, 860]].map(([x, y, X]) => ({ s: [x, y], l: [X - 170, 960], r: [X + 170, 960], a: 0.6, w: 26 })), 0.62, 7, 0.3); for (const [x, y, q] of [[180, 120, 1], [520, 60, 0.8], [1090, 70, 0.8], [1430, 140, 1]]) { flare(g, x, y, 190 * q, 0.9); const G = g.createRadialGradient(x, y, 14 * q, x, y, 30 * q); G.addColorStop(0, 'rgba(230,250,255,.85)'); G.addColorStop(0.8, 'rgba(206,240,252,.7)'); G.addColorStop(1, 'rgba(190,232,250,0)'); g.fillStyle = G; g.fillRect(x - 40, y - 40, 80, 80); } });
        const pose = { ears: 'back', eyes: b < 0.5 ? 0.5 : lip ? 0.8 : 1, look: b < 0.5 ? [0, 0.9] : [0, 0], lip: lip ? 1 : 0 }, k = 4.15, p = dog('face', { k, pose, light: [-0.32, -0.86, 0.4], tones: COOL }), Y = mix(1130, 868, out3(up));
        about(g, 800, 420, z, () => { const x = 800 + (r() - 0.5) * tr, y = Y + (r() - 0.5) * tr; Cast.put(g, p, x - 5, y - 6, k, { tint: ['#f4fdff', 1] }); Cast.put(g, p, x + 4, y - 5, k, { tint: ['#bfe2f2', 1] }); Cast.put(g, p, x, y, k); });
        const q = rng('ash30'); for (let i = 0; i < 26; i++) { const x = 1600 * q() + 12 * sin(s + i), y = (900 * q() + 60 * s) % 900, w = 2 + 5 * q(); g.fillStyle = `rgba(214,232,244,${0.12 + 0.3 * q()})`; g.beginPath(); g.ellipse(x, y, w, w * 0.6, i, 0, TAU); g.fill(); }
    });

    // C31 · sky, bank · railing, deck · pools · dogs along the rail that jump at the lamps · beams · drones · the ones
    //       that take them, each with its drone in its jaws, and off they run with it · pieces, sparks
    // a point of the head (its own units) from where the drawing is put; the corner of the mouth holds the arm of a drone
    const mouths = new Map(), mouth = (pose, head, pt = [60, 37]) => { const id = pose + JSON.stringify(head ?? 0) + pt; let m = mouths.get(id); if (!m) { const d = Galga.D[pose](head ? { head } : {}), p = d.face.P([pt])[0], a = d.at ?? [195, 200]; mouths.set(id, m = [p[0] - a[0], p[1] - a[1], (d.face.rot ?? 0) + (d.face.gape ?? 0) * 0.6]); } return m; };
    const HELD = [-49, -4], held = (g, x, y, z, t, dir, tilt, o) => { g.save(); g.translate(x, y); g.scale(dir, 1); g.rotate(tilt); drone(g, -HELD[0] * z, -HELD[1] * z, z, t, { ...o, held: 1, broken: 1 }); g.restore(); };
    // [beat of the bite, drone x, y, size, coat, direction, scale of the dog, gallop lag]
    const HUNT = [[1, 610, 212, 1.9, 'white', 1, 1.75, 0], [2, 1130, 190, 1.8, 'black', -1, 1.75, 0.3], [3, 330, 236, 1.75, 'fawn', 1, 1.65, 0.6], [4, 880, 150, 1.6, 'brindle', 1, 1.7, 0.1], [4.5, 1330, 226, 1.8, 'blue', -1, 1.7, 0.8], [5, 760, 200, 2.0, 'white', 1, 1.85, 0]];
    const OFF = 0.62, RUN = 1050;
    const hunter = (g, t, b, e, i, GY) => {
        const [n, dx, dy, z, coat, dir, k, lag] = e, u = b - n; if (u < -1.9 || u > 2.2) return; const m = mouth('leapC'), R0 = -0.10, c0 = cos(dir * R0), s0 = sin(dir * R0), hx = dir * m[0] * k, hy = m[1] * k, bx = dx - dir * 49 * z - (hx * c0 - hy * s0), by = dy - 4 * z - (hx * s0 + hy * c0); let pose, x, y, rot = 0;
        if (u < -OFF) { pose = u > -OFF - 0.17 ? 'gather4' : Cast.gallop(t, lag); x = bx - dir * (300 + RUN * (-OFF - u)); y = GY; }
        else if (u < 0) { const w = (u + OFF) / OFF; const f = clamp((w - 0.2) / 0.8); pose = w < 0.27 ? 'launch' : w < 0.54 ? 'take1' : 'leapC'; x = bx - dir * 300 * (1 - w); y = mix(GY, by, 1 - pow(1 - f, 1.6)); rot = dir * (w < 0.27 ? -0.16 : w < 0.54 ? -0.06 : mix(0.10, R0, (w - 0.54) / 0.46)); }
        else if (u < 0.7) { const w = u / 0.7; pose = w < 0.6 ? 'leapC' : w < 0.8 ? 'flight' : 'reach'; x = bx + dir * 300 * w; y = mix(by, GY, w * w); rot = dir * (w < 0.6 ? mix(R0, 0.5, w / 0.6) : w < 0.8 ? 0.26 : 0.08); }
        else { pose = Cast.gallop(t, lag); x = bx + dir * (300 + RUN * (u - 0.7)); y = GY; }
        if (x < -500 || x > 2100) return; const p = dog(pose, { k: 1.85, coat, ...(dir > 0 ? L_TOP : L_TOPX) }), mm = mouth(pose), c = cos(rot), s = sin(rot), X = dir * mm[0] * k, Y = mm[1] * k, M = [x + X * c - Y * s, y + X * s + Y * c];
        Cast.shadow(g, p, x, GY + 4, k * mix(1, 0.8, clamp((GY - y) / 300)), { flip: dir < 0, lay: 0.09, lean: 0.2, color: '#04060f', alpha: mix(0.55, 0.2, clamp((GY - y) / 300)) });
        const toy = () => { const sk = u > 0.7 ? 0.45 * sin(on2(t) * 30) : 0.15 * sin(on2(t) * 40); held(g, M[0], M[1], z * 0.8, t, dir, mm[2] + dir * rot + 0.16 * clamp(u * 2) + sk, { lamp: u < 0.6 && rng('fl' + i + floor(t * 12))() > 0.45 ? 0.8 : 0, spin: 0.3 * (1 - clamp(u * 2)) }); };
        Cast.put(g, p, x, y, k, { flip: dir < 0, rot, mul: ['#8795cc', step(0.12 + 0.3 * smooth(0, 1, u))] }); if (u >= 0) toy();
        if (u >= 0) { strike(g, M[0], M[1], u / 0.8, 46, 300, 'bite' + i, ['#ffffff', '#bfefff', '#ffd27a']); if (u < 0.3) flare(g, M[0], M[1], 380 * (1 - u / 0.3), 1); }
    };
    // pieces of rotor that turn as they fall
    const bits = (g, u0, x0, y0, z, i) => { const u = u0 * 0.5; if (u < 0 || u > 1.1) return; const r = rng('bits' + i); for (let j = 0; j < 10; j++) { const a = r() * TAU, v = (160 + 330 * r()) * z, x = x0 + cos(a) * v * u, y = y0 + sin(a) * v * u * 0.7 - 120 * u * z + 820 * u * u, w = (6 + 17 * r()) * z, q = a + 14 * u * (r() - 0.3), h = (1.6 + 2.4 * r()) * z; if (y > 930) continue; g.save(); g.translate(x, y); g.rotate(q); poly(g, [[-w, -h], [w * 0.8, -h * 0.5], [w, h * 0.4], [-w * 0.9, h]], '#0c1024'); line(g, [-w, -h], [w * 0.8, -h * 0.5], max(1, h * 0.5), '#9cc4dc'); g.restore(); } };
    // the bite of the fourth beat, close: jaws, rotor, the lamp going out
    const biteClose = (g, env, t, b) => {
        const u = b - 4, r = rng('bc' + floor(t * 12 + 1e-6)), z = 4.6, k = 5.6, hit = u >= 0 ? exp(-5 * u) : 0, dx = 960 + 8 * sin(t * 5) + (u > 0 ? 90 * u : 0), dy = 330 + 8 * sin(t * 7) + (u > 0 ? 300 * u * u : -20 * smooth(-0.45, 0, u)), til = u > 0 ? 0.10 * out3(u / 0.3) + 0.05 * sin(t * 70) : 0.05 * sin(t * 24) * smooth(-0.45, 0, u);
        g.translate((r() - 0.5) * 22 * hit, (r() - 0.5) * 22 * hit); about(g, 900, 200, 1.75, () => { night(g, env, -200, 330); }); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(92,100,160,.7)'; g.fillRect(-60, -60, 1720, 1020); g.restore(); glow(g, 0, 800, 700, '#ff5a22', 0.3);
        const lamp = u < 0 ? 1 : u < 0.4 && r() > 0.4 ? 0.8 : 0, S0 = lampOf(dx, dy, z, til); if (lamp) beams(g, env, t, [{ s: S0, l: [S0[0] - 330, 1100], r: [S0[0] + 260, 1100], a: 0.9 * lamp, w: 34 }], 0.75, 3, 0.4);
        const w = clamp((u + 0.45) / 0.45), rot = u < 0 ? mix(0.16, 0.24, w) : 0.24 + til * 0.8, head = { gape: u < 0 ? mix(0.3, 0.62, smooth(0, 0.7, w)) : 0.2}, c = cos(rot), s = sin(rot), at = (pt) => { const m = mouth('leapC', head, pt); return [(m[0] * c - m[1] * s) * k, (m[0] * s + m[1] * c) * k]; };
        const H = [HELD[0] * z, HELD[1] * z], G = [dx + H[0] * cos(til) - H[1] * sin(til), dy + H[0] * sin(til) + H[1] * cos(til)], from = 1 - pow(w, 1.4), m = at([60, 37]), X = G[0] - m[0] - 420 * from, Y = G[1] - m[1] + 560 * from;
        if (u < 0) { drone(g, dx, dy, z, t, { tilt: til, lamp }); flare(g, S0[0], S0[1], 330, lamp); }
        Cast.put(g, dog('leapC', { k, coat: 'brindle', ...L_TOP, head, crop: [130, -135, 240, 220] }), X, Y, k, { rot });
        if (u >= 0) { held(g, G[0], G[1], z, t, 1, til, { lamp, spin: 0.3 * (1 - clamp(u * 2)) }); if (lamp) flare(g, S0[0], S0[1], 330, lamp); const T = (x, y) => { const q = at([x, y]); return [X + q[0], Y + q[1]]; }; for (const [x, l, h] of [[84, 7.5, 2.6], [90.5, 3.6, 1.7], [76, 3.6, 1.8], [70, 3.4, 1.8]]) { poly(g, [T(x - h, 33.4), T(x + h, 32.8), T(x + 0.4, 33 + l)], '#fff4dc'); line(g, T(x - h, 33.4), T(x + 0.4, 33 + l), 1.4, '#4a3146'); } }
        if (u >= 0) { strike(g, G[0], G[1], u / 0.62, 60, 760, 'close', ['#ffffff', '#bfefff', '#ffd27a']); bits(g, u * 1.4, G[0], G[1], 2.4, 'c'); if (u < 0.22) flare(g, G[0], G[1], 900 * (1 - u / 0.22), 1); }
        embers(g, t, { n: 24, seed: 'bc' });
    };
    // after the last one: the picture of C28 again with nothing left in the sky. Back to front: the night, red on the left · the
    // pack, standing, their heads up · what is left of the drones, smoking; one lamp on the ground that dies · she over the puppy
    const WRECK = [[250, 856, 1.5, 0.22, 0], [1240, 866, 1.9, -0.18, 1], [1480, 800, 1.2, 0.3, 0], [440, 782, 1.0, -0.26, 0]];
    const won = (g, env, t, b) => about(g, 800, 640, 1.0 + 0.035 * b, () => {
        night(g, env, -14 * b); { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = 'rgba(112,112,170,.62)'; g.fillRect(-100, -100, 1800, 1100); g.restore(); } glow(g, 0, 620, 900, '#ff5a22', 0.42);
        const lamp = b < 0.9 ? (rng('dying' + floor(t * 12 + 1e-6))() > 0.35 ? 0.9 - 0.5 * b : 0.15) : 0, up = smooth(0.1, 0.9, b);
        for (const [i, [x, y, k, coat, pose, fl]] of BEHIND.entries()) { const p = dog('stand', { k, coat, ...(fl ? L_TOPX : L_TOP), head: { rot: -0.34 * up + 0.03 * sin(t * 3 + i), ear: b > 0.3 + 0.12 * i ? 'prick' : 'back' } }); Cast.shadow(g, p, x, y, k, { flip: fl, lay: 0.12, lean: 0.5, color: '#04060f', alpha: 0.6 }); Cast.put(g, p, x, y, k, { flip: fl, mul: ['#6f78b4', 0.6] }); }
        if (lamp) glow(g, 1200, 860, 420, '#bfe6ff', 0.6 * lamp);
        for (const [i, [x, y, z, a, on]] of WRECK.entries()) { g.save(); g.globalAlpha = 0.6; g.fillStyle = '#05060f'; g.beginPath(); g.ellipse(x + 10, y + 9 * z, 62 * z, 9 * z, 0, 0, TAU); g.fill(); g.restore(); drone(g, x, y - 6 * z, z, t, { tilt: a, broken: 1, held: 1, lamp: on ? lamp : 0 }); const r = rng('wreck' + i); for (let j = 0; j < 9; j++) { const q = (t * 0.5 + r()) % 1, X = x + 20 * (r() - 0.5) + 46 * q * sin(q * 5 + i), R = (26 + 74 * q) * z * 0.7, Y = y - 10 * z - 250 * q * z * 0.7, a = 0.34 * (1 - q) * min(1, q * 6), G = g.createRadialGradient(X, Y, 0, X, Y, R); G.addColorStop(0, `rgba(150,140,178,${a})`); G.addColorStop(0.5, `rgba(140,132,172,${a * 0.55})`); G.addColorStop(1, 'rgba(130,124,166,0)'); g.fillStyle = G; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } }
        const k = 2.5, X = 800, Y = 806, p = dog('stand', { k, ...L_TOP, head: { rot: -0.30 * up, ear: b > 0.2 ? 'prick' : 'back' } }), P = dog('pupStand', { k, ...L_TOP });
        Cast.shadow(g, p, X, Y, k, { lay: 0.11, lean: 0.5, color: '#04060f', alpha: 0.62 }); Cast.put(g, P, X - 30, Y - 3, k * 0.86); Cast.put(g, p, X, Y, k, { mul: ['#a9a8dc', 0.45] });
        embers(g, t, { n: 46, seed: 'won', v: 0.1 });
    });
    add('C31', (g, s, sh, env, t) => {
        const b = beatIn(sh, t); if (b > 3.52 && b < 4.42) return biteClose(g, env, t, b); if (b >= 6) return won(g, env, t, b - 6);
        const GY = 846, dead = HUNT.filter((e) => b >= e[0]).length, last = smooth(5, 5.3, b), hit = exp(-6 * (b - floor(b))) * (b >= 1 ? 1 : 0), r = rng('k31' + floor(t * 12 + 1e-6)), pan = 40 - 22 * b; g.translate((r() - 0.5) * 12 * hit, (r() - 0.5) * 12 * hit);
        const at = HUNT.map(([, x, y], i) => [x + 14 * sin(t * 1.7 + i * 2), y + 9 * sin(t * 2.3 + i)]), foot = (i) => at[i][0] + 34 * sin(t * 1.3 + i);
        about(g, 800, 640, 1.02 + 0.05 * smooth(0, 7, b) + 0.02 * hit, () => {
            night(g, env, pan, 190); { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(${mix(150, 92, dead / 6)},${mix(160, 88, dead / 6)},${mix(206, 148, dead / 6)},.7)`; g.fillRect(-100, -100, 1800, 1100); g.restore(); } glow(g, 40, 640, 640, '#ff5a22', 0.2 + 0.05 * dead);
            [[150, 'red', false], [470, 'black', false], [690, 'blue', true], [1010, 'fawn', true], [1250, 'black', false], [1490, 'brindle', true]].forEach(([x, coat, fl], i) => { const k = 0.86, D1 = 1 / 6, v = (b + i * 0.37 + 0.02) % 1.5, up = v > 2 * D1 && v < 7 * D1, air = clamp((v - 2 * D1) / (5 * D1)), pose = v < D1 || v >= 7 * D1 && v < 8 * D1 ? 'duck' : v < 2 * D1 ? 'crouch' : v < 3 * D1 || v >= 6 * D1 && up ? 'spring' : up ? 'leapC' : 'stand', tilt = pose === 'leapC' ? 0.35 : pose === 'spring' ? 0.12 : 0, hop = up ? 84 * sin(PI * air) + 90 * tilt * k : 0, X = x + pan * 0.9, Y = 744 + 8 * (i % 2), p = dog(pose, { k: 1.25, coat, ...(fl ? L_TOPX : L_TOP), head: up ? {} : pose === 'stand' ? { rot: -0.42 - 0.12 * (floor(b * 2 + i) % 2), ear: 'prick' } : { rot: -0.3 } }); Cast.shadow(g, p, X, Y, k, { flip: fl, lay: 0.09, lean: 0.2, color: '#04060f', alpha: up ? 0.3 : 0.5 }); Cast.put(g, p, X, Y - hop, k, { flip: fl, mul: ['#6876b2', 0.8], rot: (fl ? 1 : -1) * tilt }); });
            HUNT.forEach(([n], i) => { if (b < n) pool(g, foot(i), GY + 2, 124, 17, 0.95); });
        });
        beams(g, env, t, HUNT.map(([n, , , z], i) => ({ s: lampOf(at[i][0], at[i][1], z), l: [foot(i) - 126, GY + 6], r: [foot(i) + 126, GY + 6], a: b < n ? 0.75 : 0 })), 0.72, 1.1, 0.3);
        HUNT.forEach(([n, , , z], i) => { if (b >= n) return; const fear = smooth(-1, 0, b - n); drone(g, at[i][0], at[i][1] - 12 * fear, z, t, { tilt: 0.06 * sin(t * 3 + i) + 0.12 * fear * sin(t * 20) }); const [lx, ly] = lampOf(at[i][0], at[i][1] - 12 * fear, z); flare(g, lx, ly, 130, 1); });
        HUNT.forEach((e, i) => { if (i !== 3) hunter(g, t, b, e, i, GY); else if (b > 4.42) hunter(g, t, b, e, i, GY); }); HUNT.forEach((e, i) => { if (i !== 3) bits(g, b - e[0], e[1], e[2], 1.1, i); });
        embers(g, t, { n: 20 + 6 * dead, seed: 'c31', v: 0.1 }); if (last > 0) { g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgba(120,108,160,${0.42 * last})`; g.fillRect(-20, -20, 1640, 940); g.restore(); }
    });
})();
