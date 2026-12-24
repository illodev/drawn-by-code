// Section a2 · the yard, the corridor, the tunnel, the starting box (gouache nocturne).
// A01 A02 A06 A07 A11 A12 A13 A14 A15. Paint, palette and light come from dev/gouache/scene.js.
//
// The corridor is one real room (metres: x right, y up, z away; plan in dev/DRAFT.md) painted by one
// function from any eye: A02 from its axis (and re-projected as the camera moves), A07 from beside
// the left wall, A11 from the puppy's height. All its light comes from one lamp and one arch.
(() => {
    const G = Gouache, { sin, cos, min, max, abs, PI, hypot, floor, sqrt, exp, atan2, round } = Math, sm = G.smooth, cl = G.clamp, mixC = G.mixC, hex = G.hex, lerp = G.mix;
    const seg = (t, a, b) => cl((t - a) / (b - a)), io = (u) => u * u * (3 - 2 * u), out = (u) => 1 - (1 - u) ** 3;
    const WASH = G.ramp(['#0a121e', '#0e1c2a', '#14293a', '#1d3a48', '#2b4f59', '#42696d', '#6b8d89', '#9fb6aa', '#d2d8c4']);
    const WARM = G.ramp(['#0c111d', '#171a28', '#2a2630', '#4a3833', '#745237', '#a0743f', '#c99a55', '#e8c57e', '#fbe6ae']);
    const STONE = G.ramp(['#080f19', '#0d1924', '#142632', '#1d3540', '#2c4a52', '#46666a', '#72908c', '#a9bcae']);
    const STRAW = G.ramp(['#0c1420', '#13212d', '#1f323c', '#334644', '#55614c', '#857f58', '#b6a673', '#dccd9c', '#f4eccb']);
    const IRON = G.ramp(['#070c15', '#0d1622', '#182734', '#2c4250', '#4d6a75', '#86a0a3', '#c4d0c6']);
    const NIGHT = G.ramp(['#070d18', '#0b1626', '#102136', '#183148', '#24485a', '#3b6570', '#6a8c8c', '#a7bcb0', '#e3e6d2']);

    // ---- plates: painted once, called by name -------------------------------------------------
    const kept = new Map();
    function plate(name, env, box, fn, ...deps) { const id = name + env.k; let p = kept.get(id); if (!p) kept.set(id, (p = Store.plate('a2', name, env, box, fn, deps.flat().map((d) => (typeof d === 'object' ? JSON.stringify(d) : String(d))).join('|')))); return p; }
    // the last pinholes between the strokes of a wall take the colour beside them
    const solid = (c) => { const n = document.createElement('canvas'); n.width = c.width; n.height = c.height; const q = n.getContext('2d'); q.drawImage(c, 0, 0); q.globalCompositeOperation = 'destination-over'; for (const [x, y] of [[0, 5], [0, -5], [7, 0], [-7, 0], [0, 12], [0, -12]]) q.drawImage(c, x, y); return n; };
    // a drawing in the dusk of a place (dark 1: only colour c times it; 0: as painted) with two kept pictures, not one per shade
    const dusk = (g, S, x, y, k, o, c, dark) => { Cast.put(g, S, x, y, k, { ...o, mul: [c, 1] }); if (dark < 0.98) Cast.put(g, S, x, y, k, { ...o, alpha: (o.alpha ?? 1) * (1 - dark) }); };
    const boxed = (S) => ({ x: S.x, y: S.y, w: S.w / S.k, h: S.h / S.k });
    const show = (g, p, a = 1) => { if (a <= 0) return; g.globalAlpha = a; g.drawImage(p.c, p.x, p.y, p.w, p.h); g.globalAlpha = 1; };
    const sheet = ([x, y, w, h], k, seed, out) => G.sheet({ x, y, w, h }, k, seed, out);
    const memo = new Map(), dog = (pose, o) => { const id = (pose.name ?? pose) + JSON.stringify(o); let s = memo.get(id); if (!s) memo.set(id, (s = Cast.dog('gouache', pose, o))); return s; };
    // another dog in one of her drawings: the ears take the colour of its coat
    const others = new Map(), kin = (pose, coat, o = {}, head) => { const id = pose + coat + JSON.stringify([o, head]); let s = others.get(id); if (!s) { const ok = Galga.D[pose], d = Galga.D[ok ? pose : 'lying']({ ...(head ? { head } : {}) }); d.name = pose + '-kin'; if (coat !== 'white') { for (const q of d.parts) if (q.mat === 'ear') delete q.mat; d.cap = undefined; d.spots = []; } others.set(id, (s = Cast.dog('gouache', d, { ...o, coat: coat === 'white' ? undefined : coat }))); } return s; };
    function wipe(S, m) { for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) { const a = 1 - m.a[i]; if (a === 1) continue; const j = ((y + m.y) * S.w + x + m.x) * 4; for (let z = 0; z < 4; z++) S.p[j + z] *= a; } }

    // ==== the corridor ===========================================================================
    const HW = 1.2, SPR = 1.75, RISE = 0.85, END = 11, LAMP = [0, 1.98, 5], DOORS = [0, 1, 2, 3, 4].map((i) => [2.6 + 1.6 * i, 3.6 + 1.6 * i]), HEAD = [1.34, 1.6];
    const AXIS = { F: 1030, VX: 800, VY: 400, cx: 0, eye: 0.55, cz: 0 };
    const eyeOf = (c) => (X, Y, z) => { const q = c.F / max(0.02, z - c.cz); return [c.VX + (X - c.cx) * q, c.VY + (c.eye - Y) * q]; };
    // what reaches a point of a wall that looks along n: [lamp, moonlight from the arch at the end]
    function light(X, Y, z, n) {
        const dx = LAMP[0] - X, dy = LAMP[1] - Y, dz = LAMP[2] - z, d = hypot(dx, dy, dz), c = max(0, (n[0] * dx + n[1] * dy + n[2] * dz) / d);
        const shade = sm(-0.3, 0.1, dy / hypot(dx, dz, 0.2));   // the enamel shade keeps the vault dark
        const lamp = (0.1 + 0.9 * c) * (0.06 + 0.94 * shade) * 0.95 / (0.55 + d * d * 0.8);
        const moon = 0.5 * exp(-(END - z) / 1.7) * (n[1] > 0.5 ? sm(1.15, 0.5, abs(X)) : 0.5);
        return [lamp, moon];
    }
    const MIST = hex('#36525d');
    function tone(X, Y, z, n, base, dv = 0) {
        const [l, m] = light(X, Y, z, n), v = cl(base + m + l + dv), w = cl(1.25 * (l - 0.02) / (l + 0.15 + m)), c = mixC(WASH(v), WARM(v), w);
        return mixC(c, MIST, 0.42 * (1 - exp(-max(0, z - 4) / 7)));
    }
    const WALLS = [[-HW, [1, 0, 0]], [HW, [-1, 0, 0]]];
    const vaultAt = (a) => [HW * cos(a), SPR + RISE * sin(a)], vaultN = (a) => { const x = -cos(a) / HW, y = -sin(a) / RISE, l = hypot(x, y); return [x / l, y / l, 0]; };
    // Bricks laid one by one on any surface: W(u, v) → [X, Y, z], n(v); u runs with the course.
    function masonry(S, P, W, n, b, base, o = {}) {
        const r = S.r, H = o.H ?? 0.0705, B = 0.238, list = []; let row = 0;
        for (let v = b[2]; v < b[3]; v += H, row++) for (let u = b[0] - (row % 2 ? B / 2 : 0); u < b[1]; u += B) list.push([u, v]);
        list.sort((p, q) => q[0] - p[0]);
        for (const [u, v] of list) {
            const u0 = max(b[0], u), u1 = min(b[1], u + B - 0.012); if (u1 - u0 < 0.03) continue;
            const w = W((u0 + u1) / 2, v + H / 2), A = P(...W(u0, v + H / 2)), C = P(...W(u1, v + H / 2)), D = P(...W((u0 + u1) / 2, v)), E = P(...W((u0 + u1) / 2, v + H)), x = (A[0] + C[0]) / 2, y = (A[1] + C[1]) / 2, len = hypot(A[0] - C[0], A[1] - C[1]);
            if (len < 2.5 || x < S.x - 160 || y < S.y - 120 || x > S.x + S.w / S.k + 160 || y > S.y + S.h / S.k + 120) continue;
            const an = atan2(C[1] - A[1], C[0] - A[0]), h = abs((E[0] - D[0]) * -sin(an) + (E[1] - D[1]) * cos(an)), N = n(v), q = r(), lost = G.fbm(w[2] * 2.1 + v * 3 + 9 * (w[0] > 0), v * 4 + w[0] * 2 + 3);
            const [l, m] = light(...w, N), see = sm(0.3, 0.62, lost + 0.55 * (l + m) + (q - 0.5) * 0.2); if (see < 0.1) continue;
            const c = tone(...w, N, base(w), (r() - 0.5) * 0.1 * see + 0.02), red = G.fbm(w[2] * 1.7 + 40, v * 3 + 11 + w[0]) > 0.62 && q > 0.35;
            G.stroke(S, x, y, len * (0.9 + 0.1 * r()), h * (0.78 + 0.14 * r()), an + (r() - 0.5) * 0.03, red ? mixC(c, [c[0] * 1.16 + 8, c[1] * 0.88, c[2] * 0.92], 0.8) : c, { dry: 0.25 + 0.5 * (1 - see) + r() * 0.35, rag: 0.4, tint: 0.05 });
            if (h > 7 && r() < 0.6 * see) G.stroke(S, x + (r() - 0.5) * len * 0.4, y, len * (0.3 + 0.4 * r()), h * (0.3 + 0.3 * r()), an, tone(...w, N, base(w), r() < 0.55 ? 0.09 : -0.05), { dry: 0.75, rag: 0.8 });
            if (h > 6 && r() < 0.5 * see) { const e = h * 0.46, nx = -sin(an) * e, ny = cos(an) * e, s = ny > 0 ? 1 : -1; G.line(S, [[A[0] + nx * s, A[1] + ny * s], [C[0] + nx * s, C[1] + ny * s]], min(3, 1 + h * 0.06), tone(...w, N, base(w), -0.13), { dry: 0.55, a: 0.8 }); }
        }
    }
    const baseWall = ([X, Y, z]) => 0.15 + 0.07 * (G.fbm(z * 1.3 + X, Y * 2 + 4) - 0.5) - 0.07 * sm(0.5, 0, Y) - 0.05 * sm(3.4, 1.6, z), baseVault = ([X, Y, z]) => 0.1 + 0.05 * (G.fbm(z * 1.5, X * 3 + 9) - 0.5);
    const archZ = (z0, z1, e = 0) => { const c = (z0 + z1) / 2, w = (z1 - z0) / 2 + e, p = [[c - w, -0.02], [c - w, HEAD[0]]]; for (let i = 1; i < 14; i++) { const u = -1 + i / 7; p.push([c + u * w, HEAD[0] + (HEAD[1] - HEAD[0] + e) * sqrt(max(0, 1 - u * u))]); } p.push([c + w, HEAD[0]], [c + w, -0.02]); return p; };
    const zOf = (c, z) => max(z, c.cz + 0.3);
    // what is seen through the doors and the arch: dark cells, and the night outside
    const paintCells = (cam, B) => (g, k) => {
        const S = sheet(B, k * (cam.fine ?? 1), 'cells', k), P = eyeOf(cam), r = S.r;
        G.lay(S, G.polyMask(S, [[B[0], B[1]], [B[0] + B[2], B[1]], [B[0] + B[2], B[1] + B[3]], [B[0], B[1] + B[3]]]), () => WASH(0.03 + 0.04 * r()), 0.2, { w: 60, l: 200, dry: 0.1 });
        for (const [X, n] of WALLS) for (const [z0, z1] of DOORS) {
            if (z1 < cam.cz + 0.4) continue; const s = Math.sign(X), lit = sm(4.6, 6.4, z1);
            // the partition that faces us, with the shadows of the bars on it when the lamp is on our side
            const q = [P(X, 0, z1), P(X, HEAD[1], z1), P(X + s * 1.2, HEAD[1], z1 + 0.05), P(X + s * 1.2, 0, z1 + 0.05)];
            G.lay(S, G.polyMask(S, q), (x, y) => { const Y = cam.eye - (y - cam.VY) * (z1 - cam.cz) / cam.F; return mixC(WASH(0.05 + 0.04 * r()), WARM(0.34 + 0.1 * r() - 0.1 * abs(Y - 0.7)), lit * 0.75 * sm(1.6, 0.9, Y)); }, 1.5, { w: 9, l: 30, dry: 0.3 });
            // straw on the cell's floor
            for (let i = 0; i < 60; i++) { const a = P(X + s * (0.05 + r() * 0.8), 0.01, lerp(zOf(cam, z0), z1, r())), w = cam.F / 5 * 0.16; G.stroke(S, a[0], a[1], w * (0.5 + r()), 1.6 + 2 * r(), (r() - 0.5) * 0.9, STRAW(0.1 + 0.14 * r() + 0.2 * lit), { dry: 0.5 }); }
        }
        // outside: pale mist, a wall top, the moon on wet ground
        const a = P(-0.95, 2.1, END), b = P(0.95, 0, END), hz = P(0, 0.62, END)[1];
        G.lay(S, G.polyMask(S, [[a[0], a[1]], [b[0], a[1]], [b[0], b[1] + 2], [a[0], b[1] + 2]]), (x, y) => (y < hz ? mixC(hex('#5d808b'), hex('#a9c0bb'), cl((y - a[1]) / (hz - a[1]) + 0.3 * (r() - 0.5))) : mixC(hex('#46666f'), hex('#8fa9a5'), r())), 0.05, { w: 10, l: 44, dry: 0.2 });
        for (let i = 0; i < 12; i++) { const x = lerp(a[0], b[0], r()); G.stroke(S, x, hz - 1 + r() * 4, 20 + r() * 26, 4 + 3 * r(), 0, hex('#2d4a55'), { dry: 0.4 }); }
        return G.toCanvas(S);
    };
    // floor, vault, walls, doors with their bars, rod; the openings are left open
    const paintShell = (cam, B, o) => (g, k) => {
        const S = sheet(B, k * (cam.fine ?? 1), 'shell' + (o.seed ?? ''), k), P = eyeOf(cam), r = S.r, zN = cam.cz + 0.3, vp = [cam.VX, cam.VY], toVP = (x, y) => { const a = atan2(y - vp[1], x - vp[0]); return a; };
        const back = (x, y) => { const q = cam.F / max(1e-3, abs(x - vp[0])); return q; };
        const poly = (p, col, an, u) => G.lay(S, G.polyMask(S, p.map((q) => P(...q))), col, an, u);
        // -- the vault: broad pulls, then bricks that run with it
        const ring = []; for (let i = 0; i <= 18; i++) ring.push(vaultAt(PI * i / 18));
        const Zv = (x, y) => { // depth of the vault or walls at a point of the picture: march outwards
            const dx = (x - vp[0]) / cam.F, dy = -(y - vp[1]) / cam.F; let lo = 0.3, hi = END - cam.cz; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2, X = cam.cx + dx * m, Y = cam.eye + dy * m, inn = abs(X) < HW && (Y < SPR || (X / HW) ** 2 + ((Y - SPR) / RISE) ** 2 < 1); if (inn) lo = m; else hi = m; } const m = (lo + hi) / 2; return [cam.cx + dx * m, cam.eye + dy * m, m + cam.cz]; };
        G.lay(S, G.polyMask(S, [...ring.map(([X, Y]) => P(X, Y, zN)), ...ring.map(([X, Y]) => P(X, Y, END)).reverse()]), (x, y) => { const w = Zv(x, y), a = atan2((w[1] - SPR) / RISE, w[0] / HW); return tone(...w, vaultN(a), baseVault(w), (r() - 0.5) * 0.04 - 0.02); }, toVP, { w: 34, l: 130, dry: 0.15 });
        const arc = 1.62; masonry(S, P, (u, v) => [...vaultAt(PI * (0.5 + (v - arc) / arc / 2)), u], (v) => vaultN(PI * (0.5 + (v - arc) / arc / 2)), [zN, END, 0, 2 * arc], baseVault, { H: 0.081 });
        // -- the end wall and its arch
        const eA = []; for (let i = 0; i <= 16; i++) { const a = PI * i / 16; eA.push([0.82 * cos(a), 1.35 + 0.72 * sin(a), END]); }
        poly([[-HW, 0, END], ...ring.map(([X, Y]) => [X, Y, END]).reverse(), [HW, 0, END]], (x, y) => tone(...[(x - vp[0]) * (END - cam.cz) / cam.F, 1, END], [0, 0, -1], 0.16, 0.06 * (r() - 0.5)), 0.1, { w: 9, l: 24, dry: 0.3 });
        wipe(S, G.polyMask(S, [[0.82, -0.05, END], ...eA, [-0.82, -0.05, END]].map((q) => P(...q))));
        G.line(S, [[-0.82, 0, END], ...eA.slice().reverse(), [0.82, 0, END]].map((q) => P(...q)), 3.4, WASH(0.62), { dry: 0.5 });
        // -- the walls
        for (const [X, n] of WALLS) {
            poly([[X, 0, zN], [X, SPR, zN], [X, SPR, END], [X, 0, END]], (x, y) => { const w = Zv(x, y); return tone(X, min(SPR, w[1]), w[2], n, baseWall(w), (r() - 0.5) * 0.05 - 0.02); }, toVP, { w: 30, l: 110, dry: 0.15 });
            masonry(S, P, (u, v) => [X, v, u], () => n, [zN, END, 0, SPR], baseWall);
            // damp from the floor, and the grime a dog's flank leaves
            for (let i = 0; i < 220; i++) { const z = lerp(zN + 0.4, END, r()), Y = 0.32 * r() ** 1.6, p = P(X, Y, z), q = cam.F / (z - cam.cz); G.stroke(S, p[0], p[1], (0.1 + 0.25 * r()) * q * 0.4, 0.03 * q * (0.5 + r()), toVP(...p) + (r() - 0.5) * 0.3, mixC(tone(X, Y, z, n, 0.06), hex('#16302a'), 0.35), { dry: 0.7 + 0.3 * r(), a: 0.8 }); }
            for (let i = 0; i < 70; i++) { const z = lerp(zN + 0.3, END, r() ** 0.8), Y = 0.3 + 1.4 * r(), p = P(X, Y, z), q = cam.F / (z - cam.cz); G.stroke(S, p[0], p[1], 0.35 * q * (0.4 + r()) * 0.6, 0.09 * q * (0.5 + r()), toVP(...p), tone(X, Y, z, n, baseWall([X, Y, z]), (r() - 0.6) * 0.09), { dry: 0.85 + 0.25 * r(), tooth: 0.3, a: 0.7, rag: 1.3 }); }
        }
        // -- the floor: flags, the gutter down the middle
        const F0 = [0, 1, 0], zF = (y) => cam.cz + cam.eye * cam.F / max(1, y - vp[1]), XF = (x, y) => cam.cx + (x - vp[0]) * cam.eye / max(1, y - vp[1]);
        const bF = (X, z) => 0.16 + 0.12 * (G.fbm(X * 2, z * 2.4) - 0.5) - 0.05 * sm(0.8, 1.2, abs(X));
        poly([[-HW, 0, END], [HW, 0, END], [HW, 0, zN], [-HW, 0, zN]], (x, y) => { const X = XF(x, y), z = zF(y); return tone(X, 0, z, F0, bF(X, z), (r() - 0.5) * 0.05); }, 0, { w: 22, l: 120, dry: 0.2 });
        for (let i = 0; i < 1500; i++) { const y = lerp(P(0, 0, END)[1], B[1] + B[3], r() ** 1.5), z = zF(y), X = (r() * 2 - 1) * HW, p = P(X, 0, z), q = cam.F / (z - cam.cz); G.stroke(S, p[0], y, (0.05 + 0.22 * r()) * q, (0.006 + 0.02 * r()) * q * min(1, 1.6 * cam.eye / (z - cam.cz) + 0.15), (r() - 0.5) * 0.05, tone(X, 0, z, F0, bF(X, z), (r() - 0.5) * 0.13), { dry: 0.7 + 0.3 * r() }); }
        const seam = (p, w) => G.line(S, p.map(([X, z]) => P(X, 0, z)), w, WASH(0.05), { dry: 0.5, a: 0.8 });
        for (const X of [-0.72, -0.12, 0.12, 0.7]) for (let z = END; z > zN + 0.2; z -= 0.9) { const z1 = max(zN, z - 0.9); seam([[X, z], [X + 0.01 * (r() - 0.5), z1]], min(4, 0.012 * cam.F / (z - cam.cz))); }
        for (let i = 0, z = zN + 0.2; z < END; z += 0.42 + 0.2 * r(), i++) { const s = i % 2 ? -1 : 1; seam([[s * 0.12, z], [s * HW, z + 0.02 * (r() - 0.5)]], min(3, 0.008 * cam.F / (z - cam.cz))); }
        // wet: what stands in the gutter and in the hollows carries the lamp and the arch down to us
        const wet = (n, X0, w, z0, z1, a) => { for (let i = 0; i < n; i++) { const z = lerp(z0, z1, r()), X = X0 + (r() - 0.5) * w * (0.6 + 0.8 * r()), p = P(X, 0, z), q = cam.F / (z - cam.cz); if (p[1] > B[1] + B[3] + 10) continue; const warm = exp(-(((z - 3.3 - cam.cz * 0.4) / 1.7) ** 2)), cold = sm(6.4, 10.5, z); const c = r() < warm * 0.8 ? WARM(0.45 + 0.42 * r() * warm) : r() < cold ? WASH(0.5 + 0.35 * r() * cold) : WASH(0.12 + 0.16 * r()); G.stroke(S, p[0], p[1], w * q * (0.25 + 0.55 * r()), max(1.4, 0.03 * q * cam.eye / (z - cam.cz) * (0.6 + r()) * 1.4), (r() - 0.5) * 0.03, c, { dry: 0.6 + 0.35 * r(), a, tooth: 0.25 }); } };
        wet(520, 0, 0.19, zN + 0.1, END, 0.95); wet(120, -0.5, 0.34, 1.75, 2.35, 0.8); wet(90, 0.52, 0.3, 3.1, 3.7, 0.85); wet(70, -0.44, 0.3, 6.3, 7.1, 0.85);
        for (let i = 0; i < 230; i++) { const z = lerp(zN + 0.1, 9, r() ** 1.6), s = r() < 0.5 ? -1 : 1, X = s * (HW - 0.55 * r() ** 2), a = P(X, 0.005, z), q = cam.F / (z - cam.cz), L = 0.12 * q * (0.4 + r()), th = (r() - 0.5) * 0.9, [l] = light(X, 0, z, F0); G.line(S, [a, [a[0] + cos(th) * L * 0.5, a[1] + sin(th) * L * 0.2 - 1], [a[0] + cos(th) * L, a[1] + sin(th) * L * 0.4]], max(1, 0.006 * q), STRAW(0.2 + 0.25 * r() + 0.9 * l), { dry: 0.3, tip: [1, L * 0.3] }); }
        // -- the doors
        for (const [X, n] of WALLS) for (let d = 4; d >= 0; d--) {
            const [z0, z1] = DOORS[d]; if (z1 < cam.cz + 0.45) continue; const s = Math.sign(X), a0 = max(z0, zN), q0 = cam.F / (max(z0, zN) - cam.cz);
            const T = (z, Y) => P(X, Y, max(z, zN)), hole = G.polyMask(S, archZ(z0, z1).map(([z, Y]) => T(z, Y)));
            // the head: bricks on end round the arch
            for (let i = 0; i < 13; i++) { const u = -1 + 2 * (i + 0.5) / 13, z = (z0 + z1) / 2 + u * 0.54, Y = HEAD[0] + (HEAD[1] - HEAD[0]) * sqrt(1 - u * u * 0.96) + 0.06; if (z < zN + 0.05) continue; const p = P(X, Y - 0.055, z), e = P(X, Y + 0.075, z + u * 0.035); G.stroke(S, (p[0] + e[0]) / 2, (p[1] + e[1]) / 2, hypot(e[0] - p[0], e[1] - p[1]), max(2, 0.07 * cam.F / (z - cam.cz) * abs(X - cam.cx) / (z - cam.cz) * 0.85), atan2(e[1] - p[1], e[0] - p[0]), tone(X, Y, z, n, 0.2, (r() - 0.5) * 0.12), { dry: 0.35, rag: 0.3 }); }
            wipe(S, hole);
            // the thickness of the wall: the far jamb looks at us, the head shows its underside
            const J = 0.13, jl = z1 > LAMP[2] ? 1 : 0;
            G.lay(S, G.polyMask(S, [P(X, 0, z1), P(X, HEAD[0], z1), P(X + s * J, HEAD[0], z1), P(X + s * J, 0, z1)]), (x, y) => { const Y = cam.eye - (y - vp[1]) * (z1 - cam.cz) / cam.F; return jl ? mixC(WASH(0.2), WARM(0.3 + light(X, Y, z1, [0, 0, -1])[0] * 0.9 + 0.08 * r()), 0.85) : WASH(0.1 + 0.05 * r()); }, 1.55, { w: 7, l: 30, dry: 0.25 });
            // iron: frame, bars, cross rails; each bar has a light on the side of the lamp and one of the moon
            const li = (z, Y) => { const [l, m] = light(X, Y, z, n); return [l, m]; };
            const bar = (p, w, e) => { G.line(S, p, w, IRON(0.09), { dry: 0.12, wob: 0.2 }); const lz = e[2] > 0.12, c = lz ? WARM(min(0.92, 0.3 + e[2] * 1.5)) : IRON(0.36 + 0.7 * e[3]), sd = (LAMP[2] > e[0] ? 1 : -1) * -s * w * 0.3; G.line(S, p.map(([x, y]) => [x + sd, y]), max(1, w * 0.27), c, { dry: 0.75 }); };
            const Yt = (z) => { const u = cl((z - (z0 + z1) / 2) / 0.5, -1, 1); return HEAD[0] + (HEAD[1] - HEAD[0]) * sqrt(max(0, 1 - u * u)); };
            for (let i = 5; i >= 0; i--) { const z = z0 + 0.1 + i * 0.16; if (z < zN + 0.05) continue; bar([T(z, Yt(z)), T(z + 0.004 * (r() - 0.5), 0.8), T(z, 0.03)], 0.021 * cam.F / (z - cam.cz), [z, 0.8, ...li(z, 0.8)]); }
            for (const Y of [0.07, 0.86, HEAD[0]]) { const w = 0.034; G.lay(S, G.polyMask(S, [T(z0, Y + w / 2), T(z1, Y + w / 2), T(z1, Y - w / 2), T(z0, Y - w / 2)]), () => IRON(0.08 + 0.05 * r()), toVP, { w: 7, dry: 0.15 }); const m = [T(z0, Y + w * 0.4), T((z0 + z1) / 2, Y + w * 0.4), T(z1, Y + w * 0.4)], [l] = li((z0 + z1) / 2, Y); G.line(S, m, max(1, 0.006 * cam.F / ((z0 + z1) / 2 - cam.cz)), l > 0.12 ? WARM(min(0.9, 0.3 + l * 1.3)) : IRON(0.45), { dry: 0.75 }); }
            // the lit arris of the jamb nearer to us
            if (z0 > zN) { const [l] = light(X, 0.9, z0, n); G.line(S, [T(z0, HEAD[0]), T(z0, 0.7), T(z0, 0)], max(1.2, 0.02 * q0), l > 0.1 ? WARM(0.34 + 1.2 * l) : WASH(0.42), { dry: 0.6 }); }
            // sill
            G.line(S, [T(z0 - 0.03, 0.01), T((z0 + z1) / 2, 0.012), T(z1 + 0.03, 0.01)], max(2, 0.028 * q0 * 0.5), tone(X, 0, (z0 + z1) / 2, F0, 0.24), { dry: 0.4 });
        }
        // -- the rod over the doors, its eyes
        for (const [X, n] of WALLS) { const s = Math.sign(X), x = X - s * 0.05, R = 1.71, pts = []; for (let z = END - 0.5; z >= zN; z -= 0.4) pts.push([z, P(x, R, z)]);
            for (let i = 1; i < pts.length; i++) { const z = pts[i][0], w = 0.03 * cam.F / (z - cam.cz), [l] = light(x, 1.62, z, n), a = pts[i - 1][1], b = pts[i][1]; G.line(S, [a, b], w, IRON(0.08), { dry: 0.05, wob: 0.1 }); G.line(S, [[a[0], a[1] - w * 0.1], [b[0], b[1] - w * 0.25]], max(1, w * 0.26), l > 0.07 ? WARM(min(0.9, 0.36 + 1.3 * l)) : IRON(0.5), { dry: 0.5 }); }
            for (const [, z1] of DOORS) { if (z1 < zN + 0.2) continue; if (o.bolts) keeper(S, P, cam, X, z1); else bolt(S, P, cam, X, z1, 0); } }
        if (o.lever !== 0) lever(S, P, cam);
        return G.toCanvas(S);
    };
    // One bolt: an arm down from the rod, a flat tongue that runs into a keeper on the jamb.
    function keeper(S, P, cam, X, z1) {
        const r = S.r, x = X - Math.sign(X) * 0.05, q = cam.F / (z1 - cam.cz), [l] = light(x, 1.5, z1, [-Math.sign(X), 0, 0]), p = [P(x, 1.54, z1 + 0.05), P(x, 1.54, z1 + 0.19), P(x, 1.31, z1 + 0.19), P(x, 1.31, z1 + 0.05)];
        G.lay(S, G.polyMask(S, p), () => IRON(0.2 + 0.08 * r()), 1.57, { w: 7, l: 26, dry: 0.1 }); G.line(S, [p[0], p[1]], max(1, 0.009 * q), l > 0.07 ? WARM(min(0.95, 0.4 + 1.2 * l)) : IRON(0.66), { dry: 0.4 }); G.line(S, [p[0], p[3]], max(1, 0.012 * q), IRON(0), { dry: 0.1 });
        for (const Y of [1.505, 1.345]) G.stroke(S, ...P(x, Y, z1 + 0.13), max(1.5, 0.022 * q), max(1.5, 0.022 * q), 0, IRON(0.55), { dry: 0, rag: 0 });
        G.lay(S, G.polyMask(S, [P(x, 1.47, z1 + 0.05), P(x, 1.47, z1 + 0.16), P(x, 1.38, z1 + 0.16), P(x, 1.38, z1 + 0.05)]), () => IRON(0), 0, { w: 6, dry: 0 });
    }
    function bolt(S, P, cam, X, z1, d) {
        const r = S.r, s = Math.sign(X), x = X - s * 0.06, n = [-s, 0, 0], [l] = light(x, 1.5, z1, n), hi = l > 0.07 ? WARM(min(0.95, 0.42 + 1.3 * l)) : IRON(0.62), q = cam.F / (z1 - cam.cz);
        const box = (z0, zz, Y0, Y1, v) => { const p = [P(x, Y1, z0), P(x, Y1, zz), P(x, Y0, zz), P(x, Y0, z0)]; G.lay(S, G.polyMask(S, p), () => IRON(v + 0.06 * r()), 0, { w: 9, dry: 0.12 }); G.line(S, [p[0], p[1]], max(1, 0.007 * q), hi, { dry: 0.5 }); G.line(S, [p[0], p[3]], max(1, 0.005 * q), IRON(0.4), { dry: 0.6 }); };
        box(z1 - 0.3 + d, z1 - 0.24 + d, 1.4, 1.72, 0.14);
        const bar = [[1.394, 0.08], [1.41, 0.24], [1.426, 0.46], [1.442, 0.62], [1.456, 0.36]], za = z1 - 0.44 + d, zb = z1 + 0.03 + d, w = 0.018 * q; for (const [Y, v] of bar) G.line(S, [P(x, Y, za), P(x, Y, (za + zb) / 2), P(x, Y, zb)], max(1.2, w * 1.15), l > 0.07 ? mixC(IRON(v), WARM(cl(v + 0.7 * l)), cl(l * 3)) : IRON(v), { dry: 0.06, wob: 0.05 });
        G.line(S, [P(x, 1.46, za), P(x, 1.46, (za + zb) / 2), P(x, 1.46, zb)], max(1, 0.006 * q), hi, { dry: 0.35 }); G.line(S, [P(x, 1.385, za), P(x, 1.385, zb)], max(1, 0.008 * q), IRON(0), { dry: 0.1 });
        const kn = P(x, 1.36, z1 - 0.37 + d); G.line(S, [P(x, 1.43, z1 - 0.37 + d), kn], max(1.4, 0.03 * q), IRON(0.3), { dry: 0.05 }); G.stroke(S, ...kn, max(2, 0.06 * q), max(2, 0.055 * q), 0, IRON(0.42), { dry: 0, rag: 0 }); G.stroke(S, kn[0] - 0.01 * q, kn[1] - 0.012 * q, max(1, 0.025 * q), max(1, 0.015 * q), 0.3, hi, { dry: 0.1 });
        if (!cam.keep) keeper(S, P, cam, X, z1);
    }
    // The lever on the right wall between doors 1 and 2, as it is seen down the corridor.
    function lever(S, P, cam) {
        const x = HW - 0.05, pv = [4.05, 1.15], r = S.r, Q = (z, Y, o = 0) => P(x - o, Y, z), arc = []; if (pv[0] - 0.5 < cam.cz + 0.3) return;
        for (let i = 0; i <= 12; i++) { const a = PI * (0.62 + 0.88 * i / 12); arc.push(Q(pv[0] + 0.24 * cos(a), pv[1] + 0.24 * sin(a))); }
        G.lay(S, G.polyMask(S, [Q(pv[0] + 0.05, pv[1] - 0.05), Q(pv[0] + 0.05, pv[1] + 0.05), ...arc]), () => IRON(0.12 + 0.1 * r()), 1.2, { w: 6, dry: 0.2 }); G.line(S, arc, 2.4, WARM(0.62), { dry: 0.5 });
        const b = [Q(pv[0], pv[1], 0.05), Q(3.55, pv[1], 0.05)]; G.line(S, b, 9, IRON(0.05), {}); G.line(S, b.map(([a, c]) => [a, c - 2.4]), 2.2, WARM(0.66), { dry: 0.35 }); G.stroke(S, ...Q(3.52, pv[1], 0.05), 15, 15, 0, IRON(0.1), { rag: 0, dry: 0 }); G.stroke(S, Q(3.52, pv[1], 0.05)[0] - 2, Q(3.52, pv[1], 0.05)[1] - 3.5, 6, 3.4, 0.3, WARM(0.85), { rag: 0, dry: 0.1 });
        G.line(S, [Q(pv[0] + 0.02, pv[1] + 0.1), Q(pv[0] + 0.02, 1.7)], 4.5, IRON(0.08), {}); G.line(S, [Q(pv[0], pv[1] + 0.12), Q(pv[0], 1.68)], 1.3, WARM(0.55), { dry: 0.5 });
    }
    const CODE = [keeper, light, tone, masonry, baseWall, baseVault, archZ, bolt, lever, vaultAt, vaultN, eyeOf];
    // The lamp: an enamel shade on its flex, and round it the lit mist in broken strokes.
    const paintLamp = (g, k) => {
        const S = sheet([-300, -330, 600, 620], k * 1.3, 'lamp', k), r = S.r;
        for (let i = 0; i < 520; i++) { const q = sqrt(1 - i / 520), d = 12 + 170 * q * (0.5 + 0.6 * r()), a = r() * 6.283, x = cos(a) * d, y = 10 + sin(a) * d * 0.72 + d * 0.3, near = sm(190, 12, d); if (y < -12 - abs(x) * 0.12 || r() > 0.15 + near) continue;
            G.stroke(S, x, y, 16 + d * 0.4 * (0.5 + r()), 4 + d * 0.05, (r() < 0.3 ? atan2(y - 6, x) + 1.57 : 0.1 * Math.sign(x) * (y > 10 ? 1 : -1)) + (r() - 0.5) * 0.4, mixC(hex('#6b5a44'), hex('#d29a52'), near ** 1.4), { dry: 0.8 + 0.35 * r(), a: 0.1 + 0.42 * near * near, tooth: 0.25 }); }
        G.line(S, [[1, -330], [0, -120], [0, -34]], 3, hex('#0d1521'), { dry: 0.2 });
        G.lay(S, G.polyMask(S, [[-8, -40], [8, -40], [15, -27], [44, -9], [46, -2], [-46, -2], [-44, -9], [-15, -27]]), (x) => (x < -10 ? hex('#30444a') : hex('#121b26')), 0.3, { w: 10, dry: 0.15 });
        G.stroke(S, 0, 2, 74, 9, 0, hex('#e2a552'), { dry: 0.2 }); G.stroke(S, 0, 8, 26, 18, 0, hex('#ffe3a4'), { dry: 0.05 }); G.stroke(S, 0, 7, 14, 10, 0, hex('#fff6dc'), { dry: 0 });
        return G.toCanvas(S);
    };

    // ---- the same painting seen from further in ------------------------------------------------
    // The plate is thrown back on the room it was painted from (cam) and seen from another eye.
    let GL = null;
    function gl(env) {
        if (GL) return GL;
        const c = document.createElement('canvas'); c.width = env.px?.[0] ?? round(1600 * env.k); c.height = env.px?.[1] ?? round(900 * env.k); const g = c.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
        const sh = (t, s) => { const q = g.createShader(t); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); return q; };
        const program = (vs, fs) => { const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, vs)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(p, 0, 'a'); g.linkProgram(p); const at = {}; return { p, u: (n) => at[n] ?? (at[n] = g.getUniformLocation(p, n)) }; };
        const tex = new Map(), buf = g.createBuffer(); g.enableVertexAttribArray(0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.viewport(0, 0, c.width, c.height);
        const bind = (p) => { let T = tex.get(p.c); if (T) return g.bindTexture(g.TEXTURE_2D, T); tex.set(p.c, (T = g.createTexture())); g.bindTexture(g.TEXTURE_2D, T); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, p.c); g.generateMipmap(g.TEXTURE_2D); for (const [n, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, n, v); };
        // the corridor: each pixel's ray meets a wall, the floor or the vault, and takes the paint that was there
        const room = program('attribute vec2 a; varying vec2 v; void main(){ v=vec2(a.x*.5+.5,.5-a.y*.5); gl_Position=vec4(a,0.,1.); }', `precision highp float; varying vec2 v; uniform sampler2D s; uniform vec4 box, c0, e0; uniform vec3 c1, e1;
            void main(){ vec2 q=v*vec2(1600.,900.); vec3 C=e1, r=vec3((q.x-e0.y)/e0.x,-(q.y-e0.z)/e0.x,1.); float t=${END.toFixed(1)}-C.z;
            if(r.y<0.) t=min(t,-C.y/r.y); if(abs(r.x)>1e-5){ float w=(sign(r.x)*${HW}-C.x)/r.x; if(C.y+r.y*w<${SPR}) t=min(t,w); }
            vec2 o=vec2(C.x/${HW},(C.y-${SPR})/${RISE}), d=vec2(r.x/${HW},r.y/${RISE}); float a=dot(d,d), b=dot(o,d), h=b*b-a*(dot(o,o)-1.); if(h>0.&&a>1e-9){ float w=(-b+sqrt(h))/a; if(C.y+r.y*w>=${SPR}) t=min(t,w); }
            vec3 P=C+r*t; float z=max(.05,P.z-c1.z); vec2 u=vec2(c0.y+(P.x-c1.x)*c0.x/z, c0.z+(c1.y-P.y)*c0.x/z); u=(u-box.xy)/box.zw; gl_FragColor=(u.x<0.||u.y<0.||u.x>1.||u.y>1.)?vec4(0.):texture2D(s,u,-.7); }`);
        // anything else: flat pieces of the world, each with the paint that was thrown on it
        const flat = program(`attribute vec3 a; varying vec3 h; uniform vec4 c0, e0; uniform vec3 c1, e1; void main(){ float z=a.z-e1.z, w=a.z-c1.z; h=vec3(c0.y*w+(a.x-c1.x)*c0.x, c0.z*w+(c1.y-a.y)*c0.x, w); gl_Position=vec4((e0.y/800.-1.)*z+(a.x-e1.x)*e0.x/800., (1.-e0.z/450.)*z-(e1.y-a.y)*e0.x/450., 0., z); }`,
            'precision highp float; varying vec3 h; uniform sampler2D s; uniform vec4 box; void main(){ vec2 u=(h.xy/h.z-box.xy)/box.zw; gl_FragColor=(u.x<0.||u.y<0.||u.x>1.||u.y>1.||h.z<.05)?vec4(0.):texture2D(s,u,-.7); }');
        return (GL = { c, g, buf, bind, room, flat });
    }
    const eyes = (g, q, p, cam, eye) => { g.uniform4f(q.u('box'), p.x, p.y, p.w, p.h); g.uniform4f(q.u('c0'), cam.F, cam.VX, cam.VY, 0); g.uniform3f(q.u('c1'), cam.cx, cam.eye, cam.cz); g.uniform4f(q.u('e0'), eye.F, eye.VX, eye.VY, 0); g.uniform3f(q.u('e1'), eye.cx, eye.eye, eye.cz); };
    function project(env, p, cam, eye) {
        const { c, g, buf, bind, room } = gl(env); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); bind(p); g.useProgram(room.p); eyes(g, room, p, cam, eye);
        g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STREAM_DRAW); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLES, 0, 3); return c;
    }
    // list, far to near: [plate, the eye it was painted from, [[A, B, C, D], …] pieces of the world]
    function throwOn(env, eye, list) {
        const { c, g, buf, bind, flat } = gl(env); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.useProgram(flat.p); g.bindBuffer(g.ARRAY_BUFFER, buf);
        for (const [p, cam, quads] of list) { bind(p); eyes(g, flat, p, cam, eye); const v = quads.flatMap(([a, b, q, d]) => [...a, ...b, ...q, ...a, ...q, ...d]); g.bufferData(g.ARRAY_BUFFER, new Float32Array(v), g.STREAM_DRAW); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0); g.drawArrays(g.TRIANGLES, 0, v.length / 3); }
        return c;
    }
    const U = 0.0039;   // metres in a unit of the dogs' drawings

    // ==== A02 · down the corridor =================================================================
    // Far to near: night in the arch · cells · sleeping dogs · walls, doors, bars, floor, rod · muzzles that
    // come out between the bars · lamp with its mist · moth · the dark at our side.
    const A02 = { ...AXIS, fine: 1.4 }, A02B = [0, 0, 1600, 900];
    Film.add('A02', (g, s, sh, env) => {
        const eye = { ...AXIS, cz: 0.05 + 1.75 * (0.85 * sh.u + 0.15 * io(sh.u)), cx: 0.05 * sin(s * 0.5), VX: 800 - 24 * sh.u }, P = eyeOf(eye);
        const cells = plate('cells', env, A02B, paintCells(A02, A02B), CODE, A02), shell = plate('shell', env, A02B, paintShell(A02, A02B, {}), CODE, A02), lamp = plate('lamp', env, [-300, -330, 600, 620], paintLamp);
        g.drawImage(project(env, cells, A02, eye), 0, 0, 1600, 900);
        const rooms = [[0, -1, 'black'], [0, 1, 'fawn'], [1, -1, 'brindle'], [1, 1, 'blue'], [2, -1, 'fawn'], [2, 1, 'black'], [3, 1, 'brindle'], [3, -1, 'blue'], [4, -1, 'white']].reverse(), front = [];
        for (const [d, side, coat] of rooms) {
            const z = DOORS[d][0] + 0.62, X = side * (HW + 0.44), hers = coat === 'white', q = eye.F / (z - eye.cz), S = kin(hers ? 'lying' : 'lieFlat', coat, { k: 1.8, light: z < LAMP[2] ? [0.62, -0.72, 0.3] : [0.55, -0.5, 0.6], level: 0.12 }, hers ? {} : { eye: 0 });
            const [x, y] = P(X, 0.02, z), br = 1 + 0.02 * sin(s * 1.9 + d * 2 + side), put = () => Cast.put(g, S, x, y, U * q * 1.08, { flip: side > 0, sy: br, mul: coat === 'black' ? ['#2b3450', 0.6] : [d > 2 ? '#5f7390' : '#8a94a8', d > 2 ? 0.6 : 0.5] });
            const zq = [DOORS[d][0], DOORS[d][1]].map((v) => max(v, eye.cz + 0.2)), a = P(side * HW, 0, zq[0]), b = P(side * HW, 0, zq[1]), t = P(side * HW, 1.6, zq[0]);
            g.save(); g.beginPath(); g.rect(min(a[0], b[0]), t[1], abs(a[0] - b[0]), a[1] - t[1] + 4); g.clip(); put(); g.restore();
            front.push(() => { const e = P(side * HW, 0, z)[0]; g.save(); g.beginPath(); if (side < 0) g.rect(e, 0, 800, 900); else g.rect(e - 800, 0, 800, 900); g.clip(); put(); g.restore(); });
        }
        g.drawImage(project(env, shell, A02, eye), 0, 0, 1600, 900);
        for (const f of front) f();
        lampAt(g, env, P, eye, s, lamp);
    });
    // the lamp hangs still but its mist breathes; a moth turns round it, and its shadow is on the wall
    function lampAt(g, env, P, eye, s, lamp, moth = true, swing = 0) {
        const [x, y] = P(...LAMP), q = eye.F / (LAMP[2] - eye.cz) / 206, sw = 0.012 * sin(s * 0.8) + swing;
        g.save(); g.translate(x, y); g.scale(q, q); g.rotate(sw); show(g, lamp, 0.93 + 0.07 * sin(s * 9) * sin(s * 2.3)); g.restore();
        if (!moth) return;
        const a = s * 3.1 + 0.8 * sin(s * 1.7), R = 0.17 + 0.05 * sin(s * 2.3), m = P(LAMP[0] + R * cos(a), LAMP[1] - 0.05 + 0.1 * sin(s * 4.3), LAMP[2] - 0.12 + R * sin(a) * 0.6), f = floor(s * 24) % 2, w = 7 * q;
        g.save(); g.translate(...m); g.rotate(a * 0.6 + 0.4 * sin(s * 11)); g.fillStyle = sin(a) > 0 ? '#0f1520' : '#f4deae'; for (const e of [-1, 1]) { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(e * w * (f ? 1 : 0.5), -w * 0.9, e * w * (f ? 1.15 : 0.45), w * 0.1); g.quadraticCurveTo(e * w * 0.5, w * 0.5, 0, w * 0.2); g.fill(); } g.restore();
    }

    // ==== A01 · the yard ==========================================================================
    // Far to near: sky and moon · clouds · stadium · its beams, turning · fields · ground, wet · block on the right ·
    // mist · our block, its gable with the one lit window · bare branches at the top right.
    const YARD = { F: 1100, VX: 800, VY: 380, cx: 0, eye: 4.6, cz: 0 }, MOON = [352, 150];
    const nightAt = (x, y) => { const d = hypot(x - MOON[0], y - MOON[1]), w = hypot((x - 905) * 0.55, (y - 372) * 1.25); return [0.15 + 0.17 * sm(-120, 380, y) + 0.4 * exp(-d / 130) + 0.05 * (G.fbm(x * 0.004, y * 0.008) - 0.5), exp(-w / 95)]; };
    const nightCol = (x, y, dv = 0) => { const [v, w] = nightAt(x, y); return mixC(NIGHT(v + dv + 0.16 * w), WARM(0.42 + 0.34 * w + dv), 0.72 * w); };
    const paintSky = (g, k) => {
        const S = sheet([-60, -60, 1720, 520], k, 'sky'), r = S.r;
        G.lay(S, G.polyMask(S, [[-60, -60], [1660, -60], [1660, 460], [-60, 460]]), (x, y) => nightCol(x, y, (r() - 0.5) * 0.03), (x, y) => 0.12 * sin(x * 0.004 + y * 0.01) - 0.06, { w: 34, l: 170, dry: 0.15 });
        for (let i = 0; i < 90; i++) { const x = r() * 1600, y = r() ** 1.4 * 300; if (hypot(x - MOON[0], y - MOON[1]) < 170) continue; const w = 1.2 + 2 * r() ** 4; G.stroke(S, x, y, w * 1.3, w, r() * 3, NIGHT(0.62 + 0.38 * r()), { dry: 0.1, rag: 0, a: 0.6 + 0.4 * r() }); }
        // light round the moon in broken rings, then the disc
        for (let i = 0; i < 260; i++) { const a = r() * 6.283, d = 66 + 120 * r() ** 1.4, x = MOON[0] + cos(a) * d, y = MOON[1] + sin(a) * d; G.stroke(S, x, y, 22 + 40 * r(), 5 + 7 * r(), a + 1.57, NIGHT(0.3 + 0.42 * exp(-(d - 60) / 60) + 0.06 * r()), { dry: 0.7 + 0.35 * r(), a: 0.7, bend: 2 }); }
        const M = G.mask(S, { x: MOON[0] - 60, y: MOON[1] - 60, w: 120, h: 120 }, (q) => { q.beginPath(); q.arc(MOON[0], MOON[1], 52, 0, 7); q.fill(); });
        G.lay(S, M, (x, y) => mixC(hex('#dfe4d2'), hex('#fbf7e2'), cl(0.7 - (x - MOON[0] + y - MOON[1]) / 120 + 0.3 * (r() - 0.5))), 0.5, { w: 15, l: 40, dry: 0.15 });
        for (const [x, y, w, h] of [[-16, -12, 30, 17], [12, 14, 34, 20], [20, -18, 16, 10], [-20, 22, 18, 9], [2, 32, 22, 8]]) G.stroke(S, MOON[0] + x, MOON[1] + y, w, h, 0.4 + r(), hex('#c3cdbf'), { dry: 0.6, clip: M, a: 0.8 });
        return G.toCanvas(S);
    };
    // banks of cloud: a dark belly, the rim that looks at the moon thick and pale
    const paintCloud = (banks) => (g, k) => {
        const S = sheet([-300, -60, 2200, 420], k, 'cloud' + banks.length), r = S.r;
        for (const [cx, cy, w, h] of banks) for (let i = 0; i < 150; i++) {
            const u = r() * 2 - 1, e = sqrt(1 - u * u) * (0.55 + 0.45 * G.fbm(u * 3 + cx, cy)), v = (r() * 2 - 1) * e, x = cx + u * w, y = cy + v * h + 10 * sin(u * 7 + cx), d = hypot(x - MOON[0], y - MOON[1]), top = sm(0.1, -0.9, v / e), near = exp(-d / 330);
            const warm = exp(-hypot((x - 905) * 0.6, (y - 372)) / 130) * sm(0, 1, v / e + 0.6);
            G.stroke(S, x, y, (60 + 120 * r()) * (1 - 0.4 * abs(u)), 9 + 15 * r(), 0.05 * sin(u * 5) + (r() - 0.5) * 0.12, mixC(NIGHT(0.2 + 0.1 * r() + (0.18 + 0.4 * near) * top), WARM(0.55), warm * 0.8), { dry: 0.55 + 0.45 * r(), a: 0.85, rag: 2, tooth: 0.25 }); }
        return G.toCanvas(S);
    };
    const STAD = [905, 366];
    const paintStadium = (g, k) => {
        const S = sheet([560, 180, 700, 260], k * 1.5, 'stadium', k), r = S.r, [cx, cy] = STAD, W = 218, top = (u) => cy - 40 * sqrt(max(0, 1 - u * u * 0.86)) - 2;
        for (let i = 0; i < 420; i++) { const a = PI + r() * PI, d = 40 + 210 * r() ** 0.8, x = cx + cos(a) * d * 1.35, y = cy - 8 + sin(a) * d * 0.62, f = exp(-d / 105); G.stroke(S, x, y, 20 + 46 * r(), 4 + 7 * r(), (r() - 0.5) * 0.16, WARM(0.4 + 0.5 * f), { dry: 0.8 + 0.3 * r(), a: 0.12 + 0.6 * f, tooth: 0.25 }); }
        const hull = []; for (let i = 0; i <= 24; i++) { const u = -1 + i / 12; hull.push([cx + u * W, top(u)]); } hull.push([cx + W * 0.93, cy + 16], [cx - W * 0.93, cy + 16]);
        G.lay(S, G.polyMask(S, hull), (x, y) => mixC(hex('#141b2b'), hex('#3a2f33'), sm(cy + 10, cy - 40, y) * 0.6 + 0.2 * r()), 0, { w: 7, l: 40, dry: 0.15 });
        // the lit mouth of the bowl, tiers of lamps, like the decks of a liner
        G.lay(S, G.polyMask(S, [...hull.slice(2, 23).map(([x, y]) => [x, y - 1]), ...hull.slice(2, 23).reverse().map(([x, y]) => [x, y + 7])]), () => WARM(0.86 + 0.14 * r()), 0, { w: 4, l: 26, dry: 0.15 });
        for (const [dy, n, q] of [[14, 46, 0.86], [23, 52, 0.7], [32, 40, 0.82], [41, 50, 0.6]]) for (let i = 0; i < n; i++) { const u = -0.95 + 1.9 * (i + 0.5) / n, x = cx + u * W * 0.97, y = min(cy + 13, top(u) + dy * (1 - 0.25 * u * u)); if (r() < 0.12) continue; G.stroke(S, x, y, 4.2, 2.8, 0, WARM(q + 0.14 * r()), { dry: 0, rag: 0.2 }); }
        for (const u of [-0.94, -0.52, 0.5, 0.94]) { const x = cx + u * W, y0 = top(u) + 6, y1 = cy - (abs(u) > 0.8 ? 96 : 116); G.line(S, [[x, y0], [x, y1]], 2.6, hex('#1c2433'), { dry: 0 }); G.line(S, [[x + 1, y0], [x + 1, y1]], 0.8, WARM(0.7), { dry: 0.3 });
            for (let i = 0; i < 40; i++) { const a = r() * 6.283, d = 26 * r(); G.stroke(S, x + cos(a) * d, y1 + sin(a) * d * 0.8, 12, 3, a + 1.57, WARM(0.95 - d * 0.018), { dry: 0.8, a: 0.55 }); }
            for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) G.stroke(S, x - 8 + b * 5.3, y1 - 5 + a * 5, 4.4, 4, 0, hex('#fffbe8'), { dry: 0, rag: 0 }); }
        // trees and a line of posts between it and us
        for (let i = 0; i < 260; i++) { const x = 560 + 700 * r(), h = 5 + 20 * G.fbm(x * 0.03, 7) * r(); G.stroke(S, x, 392 - h * 0.5, h + 5, 7 + 5 * r(), 1.57 + (r() - 0.5) * 0.7, NIGHT(0.05 + 0.06 * r()), { dry: 0.35 }); }
        return G.toCanvas(S);
    };
    // a searchlight's beam: long dry pulls that thin out, drawn along x from its lamp
    const paintBeam = (g, k) => {
        const S = sheet([-10, -70, 900, 140], k, 'beam'), r = S.r; for (let i = 0; i < 26; i++) { const l = 60 + 190 * r(), a = (r() + r() - 1) * 0.045; G.stroke(S, cos(a) * l / 2, sin(a) * l / 2, l, 3 + 3 * r(), a, hex('#fff2cc'), { dry: 0.35 + 0.4 * r(), a: 0.34, tip: [2, l * 0.7] }); }
        for (let i = 0; i < 170; i++) { const d = 30 + 800 * r() ** 1.1, a = (r() + r() - 1) * 0.05, l = 120 + 230 * r(), f = 1 - d / 880; if (d - l / 2 < 4) { G.stroke(S, l / 2 + 2, a * l * 0.5, l, 2.5 + 2.5 * r(), a, hex('#fff0c4'), { dry: 0.6, a: 0.4, tip: [2, l * 0.7] }); continue; } G.stroke(S, d, a * d, l, 2 + 0.03 * d * (0.3 + r()), a, mixC(hex('#8fa6a4'), hex('#ffe9b4'), f ** 1.6), { dry: 0.82 + 0.3 * r(), a: 0.04 + 0.4 * exp(-d / 300), tip: [30, l * 0.5], tooth: 0.2 }); }
        return G.toCanvas(S);
    };
    const WIN1 = { x: -3.6, y: 1.56, w: 0.52, h: 0.5, z: 8 };
    const paintGround = (g, k) => {
        const B = [-200, 370, 2000, 1500], S = sheet(B, k, 'ground'), r = S.r, P = eyeOf(YARD), zF = (y) => 4.6 * 1100 / max(1.5, y - 380), XF = (x, y) => (x - 800) * zF(y) / 1100;
        const wetness = (X, z) => sm(0.44, 0.56, G.fbm(X * 0.42 + 5, z * 0.3 + 2)), col = (x, y, dv) => {
            const z = zF(y), X = XF(x, y), w = wetness(X, z), far = sm(8, 60, z), glit = exp(-(((x - 352 - (y - 380) * 0.1) / (110 + 0.25 * (y - 380))) ** 2)), warm = exp(-(((x - 905) / (120 + 0.2 * (y - 380))) ** 2)) * sm(300, 0, y - 380);
            const v = 0.17 + 0.09 * (G.fbm(X * 0.8, z * 0.5) - 0.5) + 0.12 * far + w * (0.15 + 0.5 * glit * sm(9, 15, z)), lamp = 0.75 * exp(-(((X + 3.6) / 0.75) ** 2)) * sm(8, 7.6, z) * exp(-max(0, 8 - z) / 1.6);
            return mixC(mixC(NIGHT(v + dv), WARM(0.5 + dv * 2 + 0.2 * w), 0.7 * warm * (0.35 + 0.65 * w)), WARM(0.32 + lamp + dv), cl(lamp * (0.7 + 0.9 * w))); };
        G.lay(S, G.polyMask(S, [[-200, 382], [1800, 382], [1800, 1870], [-200, 1870]]), (x, y) => col(x, y, (r() - 0.5) * 0.03), 0, { w: 24, l: 160, dry: 0.15 });
        for (let i = 0; i < 5200; i++) { const y = 384 + 1480 * r() ** 1.7, x = -200 + 2000 * r(), q = (y - 380) / 4.6 / 100; G.stroke(S, x, y, 12 + (30 + 70 * r()) * q, 1.4 + (2 + 6 * r()) * q, (r() - 0.5) * 0.05, col(x, y, (r() - 0.45) * 0.1), { dry: 0.6 + 0.4 * r(), tooth: 0.3 }); }
        // what lies in the wet: the moon in a broken path, the stadium's gold, the window's light at the foot of its wall
        for (let i = 0; i < 2600; i++) { const y = 386 + 1200 * r() ** 1.5, m = r(), cx = m < 0.55 ? 352 + (y - 380) * 0.1 : m < 0.85 ? 905 : 312, z = zF(y), sp = m < 0.85 ? 40 + 0.26 * (y - 380) : 34 + 0.05 * (y - 980), x = cx + (r() + r() + r() - 1.5) * 1.6 * sp, X = XF(x, y), w = wetness(X, z); if (m >= 0.85 ? z > 7.9 || z < 5.5 || r() < 0.55 : m < 0.55 && z < 12) continue; if (r() > 0.12 + 0.88 * w) continue; const q = (y - 380) / 460, f = 1 - abs(x - cx) / (2.6 * sp); G.stroke(S, x, y, 10 + (30 + 90 * r()) * q, 1.4 + (2 + 5 * r()) * q, (r() - 0.5) * 0.04, m < 0.55 ? NIGHT(0.6 + 0.4 * f * r()) : WARM((m < 0.85 ? 0.62 : 0.7) + 0.28 * f * r()), { dry: 0.75 + 0.3 * r(), a: 0.4 + 0.5 * f, tooth: 0.3 }); }
        // cart ruts that run to the far gate
        for (const X of [0.3, 1.9]) for (let z = 40; z > 3; z *= 0.96) { const a = P(X + 0.1 * sin(z), 0, z), b = P(X + 0.1 * sin(z * 0.9), 0, z * 0.9); G.line(S, [a, b], 0.16 * 1100 / z, NIGHT(0.1), { dry: 0.5, a: 0.8, wob: 0.2 }); G.line(S, [[a[0] + 30 / z, a[1]], [b[0] + 30 / z, b[1]]], max(1, 0.035 * 1100 / z), NIGHT(0.4), { dry: 0.7, a: 0.7 }); }
        return G.toCanvas(S);
    };
    // A low block of kennels: X0..X1, eaves and ridge, from z0 to z1. Roof tiles in courses; what looks left is moonlit.
    function block(S, P, b) {
        const r = S.r, { X0, X1, z0, z1, eave = 2.2, ridge = 3.4, over = 0.25 } = b, Xm = (X0 + X1) / 2, poly = (p, col, an, o) => G.lay(S, G.polyMask(S, p.map((q) => P(...q))), col, an, o), dir = (A, B) => { const a = P(...A), c = P(...B); return atan2(c[1] - a[1], c[0] - a[0]); };
        // the long wall that looks at the yard
        const side = b.side === 'right' ? X1 : X0, lit = b.side === 'left' ? 1 : 0;
        poly([[side, 0, z0], [side, eave, z0], [side, eave, z1], [side, 0, z1]], (x, y) => NIGHT((lit ? 0.4 : 0.13) + 0.08 * (G.fbm(x * 0.02, y * 0.03) - 0.5) + 0.05 * (r() - 0.5)), dir([side, 1, z0], [side, 1, z1]), { w: 12, l: 60, dry: 0.25 });
        for (let z = z1 - 1; z > z0 + 0.6; z -= 1.6) { const q = [[side, 0.05, z], [side, 1.65, z], [side, 1.65, z - 0.9], [side, 0.05, z - 0.9]]; poly(q, () => NIGHT(0.03 + 0.04 * r()), 1.57, { w: 7, l: 26, dry: 0.15 }); for (let i = 0; i < 5; i++) G.line(S, [P(side, 0.05, z - 0.09 - i * 0.18), P(side, 1.62, z - 0.09 - i * 0.18)], max(1, 0.02 * 1100 / z), NIGHT(lit ? 0.42 : 0.24), { dry: 0.5 }); }
        // the two slopes, the far one first; courses are pulls across the slope, one row of tiles at a time
        for (const s of b.side === 'right' ? [-1, 1] : [1, -1]) {
            const Xe = s < 0 ? X0 - over : X1 + over, Ye = eave - over * (ridge - eave) / (Xm - X0), T = (u, z) => [lerp(Xm, Xe, u), lerp(ridge, Ye, u), z], za = z0 - 0.2, tone = (u, z) => (s < 0 ? 0.5 : 0.27) + 0.1 * (G.fbm(z * 0.9 + s, u * 5) - 0.5) - 0.08 * u;
            poly([T(0, za), T(0, z1), T(1, z1), T(1, za)], (x, y) => NIGHT((s < 0 ? 0.42 : 0.22) + 0.04 * (r() - 0.5)), dir(T(0.5, za), T(0.5, z1)), { w: 14, l: 70, dry: 0.2 });
            const N = 13; for (let i = 0; i < N; i++) for (let z = z1; z > za; z -= 0.34) { const u = (i + 0.5) / N, a = P(...T(u, z)), c = P(...T(u, max(za, z - 0.31))), d = P(...T((i + 1) / N, z)), len = hypot(c[0] - a[0], c[1] - a[1]), h = hypot(d[0] - a[0], d[1] - a[1]); if (len < 3 || r() < 0.08) continue; const v = tone(u, z) + (r() - 0.5) * 0.11; G.stroke(S, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2, len, max(1.6, h * 1.5), atan2(c[1] - a[1], c[0] - a[0]) + (r() - 0.5) * 0.06, NIGHT(v), { dry: 0.4 + 0.4 * r(), rag: 0.3 }); if (h > 3 && r() < 0.6) G.line(S, [[a[0], a[1] + h * 0.7], [c[0], c[1] + h * 0.7]], max(1, h * 0.12), NIGHT(0.05), { dry: 0.5 }); if (r() < (s < 0 ? 0.35 : 0.16)) G.stroke(S, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - h * 0.3, len * 0.6, max(1, h * 0.25), atan2(c[1] - a[1], c[0] - a[0]), NIGHT(v + 0.24), { dry: 0.7 }); }
            G.line(S, [P(...T(1, za)), P(...T(1, z1))], 2.4, NIGHT(s < 0 ? 0.6 : 0.36), { dry: 0.5 });
        }
        G.line(S, [P(Xm, ridge + 0.03, z0 - 0.2), P(Xm, ridge + 0.03, (z0 + z1) / 2), P(Xm, ridge + 0.03, z1)], max(3, 0.05 * 1100 / z0), NIGHT(0.3), { dry: 0.3 }); G.line(S, [P(Xm - 0.05, ridge + 0.06, z0 - 0.2), P(Xm - 0.05, ridge + 0.06, z1)], max(1.6, 0.02 * 1100 / z0), NIGHT(0.8), { dry: 0.6 });
        for (let z = z0 + 3; z < z1 - 2; z += 5.5) { const w = 0.16, h = 0.75, y = ridge - 0.05, a = P(Xm - w, y, z), c = P(Xm + w, y + h, z); G.lay(S, G.polyMask(S, [[a[0], a[1]], [a[0], c[1]], [c[0], c[1]], [c[0], a[1]]]), (x) => NIGHT(x < lerp(a[0], c[0], 0.35) ? 0.55 : 0.1), 1.57, { w: 5, l: 20, dry: 0.2 }); G.stroke(S, (a[0] + c[0]) / 2, c[1] - 1, (c[0] - a[0]) * 1.5, 0.08 * 1100 / z, 0, NIGHT(0.3), { dry: 0.2 }); }
    }
    const paintRight = (g, k) => {
        const S = sheet([620, 330, 1500, 900], k * 1.2, 'block-right', k), P = eyeOf(YARD), r = S.r;
        // the wall that shuts the yard, its gate half open
        G.lay(S, G.polyMask(S, [P(-2, 0, 36), P(-2, 2.3, 36), P(6, 2.3, 36), P(6, 0, 36)]), () => NIGHT(0.12 + 0.05 * r()), 0, { w: 7, l: 34, dry: 0.2 }); G.line(S, [P(-2, 2.32, 36), P(6, 2.32, 36)], 1.8, NIGHT(0.5), { dry: 0.6 });
        G.lay(S, G.polyMask(S, [P(0.1, 0, 36), P(0.1, 1.9, 36), P(2.1, 1.9, 36), P(2.1, 0, 36)]), () => WARM(0.46 + 0.14 * r()), 0, { w: 6, l: 20, dry: 0.3 }); for (let i = 0; i < 7; i++) G.line(S, [P(0.15 + i * 0.3, 0, 36), P(0.15 + i * 0.3, 1.9, 36)], 1.6, NIGHT(0.05), { dry: 0.2 });
        block(S, P, { X0: 4.6, X1: 9.8, z0: 11, z1: 34, side: 'left' });
        return G.toCanvas(S);
    };
    // our block: its end wall looks at us, whitewash in the shade, and in it one small window with a lamp behind
    const paintLeft = (g, k) => {
        const S = sheet([-420, 330, 1180, 740], k * 1.75, 'block-left', k), P = eyeOf(YARD), r = S.r, z = 8, poly = (p, col, an, o) => G.lay(S, G.polyMask(S, p.map((q) => P(...q))), col, an, o), W = WIN1, s = 1100 / z;
        block(S, P, { X0: -7.2, X1: -2, z0: 8, z1: 34, side: 'right' });
        const gable = [[-7.2, 0, z], [-7.2, 2.2, z], [-4.6, 3.4, z], [-2, 2.2, z], [-2, 0, z]], M = G.polyMask(S, gable.map((q) => P(...q)));
        const tone = (x, y) => { const X = (x - 800) / s, Y = 4.6 - (y - 380) / s, d = hypot(X - W.x, (Y - W.y) * 1.1); return [0.27 + 0.22 * (G.fbm(X * 1.1 + 2, Y * 1.5) - 0.5) - 0.07 * sm(0.7, 0, Y) + 0.05 * sm(-4, -7, X), 0.5 * exp(-max(0, d - 0.3) / 0.28)]; }, col = (x, y, dv) => { const [v, l] = tone(x, y); return mixC(NIGHT(v + dv + l * 0.3), WARM(0.3 + l * 0.7 + dv), cl(l * 1.5)); };
        G.lay(S, M, (x, y) => col(x, y, (r() - 0.5) * 0.03), 0.04, { w: 17, l: 70, dry: 0.15 });
        const H = 0.0705, B = 0.238; let row = 0; for (let Y = 0; Y < 3.4; Y += H, row++) for (let X = -7.2 - (row % 2 ? B / 2 : 0); X < -2; X += B) { const x = 800 + (X + B / 2) * s, y = 380 + (4.6 - Y - H / 2) * s, half = 2.6 * cl((3.4 - Y) / 1.2); if (abs(X + B / 2 + 4.6) > half) continue; const see = sm(0.4, 0.62, G.fbm(X * 1.1 + 3, Y * 1.6 + 7) + 0.4 * tone(x, y)[1]); if (r() > see) continue; G.stroke(S, x, y, B * s * 0.9, H * s * 0.8, (r() - 0.5) * 0.03, col(x, y, (r() - 0.4) * 0.17), { dry: 0.35 + 0.4 * r(), rag: 0.4, clip: M }); if (r() < 0.5) G.line(S, [[x - B * s * 0.45, y + H * s * 0.47], [x + B * s * 0.45, y + H * s * 0.47]], 1.1, col(x, y, -0.12), { dry: 0.6, clip: M }); }
        // the damp foot of the wall, and thin grass against it
        for (let i = 0; i < 240; i++) { const X = -7.2 + 5.2 * r(), Y = 0.42 * r() ** 1.6 * (0.5 + G.fbm(X * 2, 3)), a = P(X, Y, z); G.stroke(S, a[0], a[1], 40 + 60 * r(), 5 + 7 * r(), (r() - 0.5) * 0.08, NIGHT(0.1 + 0.07 * r()), { dry: 0.75, clip: M, a: 0.7 }); }
        for (let i = 0; i < 260; i++) { const X = -7.2 + 5.2 * r(), q = G.fbm(X * 1.4 + 7, 5); if (q < 0.5) continue; const a = P(X, 0, z), h = (q - 0.4) * 110 * (0.4 + r()), b = (r() - 0.5) * h * 0.9; G.line(S, [[a[0], a[1] + 2], [a[0] + b * 0.3, a[1] - h * 0.6], [a[0] + b, a[1] - h]], 1.6 + 1.2 * r(), r() < 0.25 ? NIGHT(0.42) : NIGHT(0.06), { dry: 0.15, tip: [1, h * 0.6] }); }
        // bargeboards: the left one catches the moon
        for (const [a, b, v] of [[[-7.45, 2.08], [-4.6, 3.44], 0.82], [[-4.6, 3.44], [-1.75, 2.08], 0.34]]) { G.line(S, [P(a[0], a[1], z - 0.06), P(b[0], b[1], z - 0.06)], 9, NIGHT(0.1), { dry: 0.1 }); G.line(S, [P(a[0], a[1] + 0.03, z - 0.06), P(b[0], b[1] + 0.03, z - 0.06)], 3, NIGHT(v), { dry: 0.45 }); }
        // the window
        const w0 = P(W.x - W.w / 2, W.y + W.h / 2, z), w1 = P(W.x + W.w / 2, W.y - W.h / 2, z), I = G.polyMask(S, [w0, [w1[0], w0[1]], w1, [w0[0], w1[1]]]);
        for (let i = 0; i < 9; i++) G.stroke(S, lerp(w0[0], w1[0], (i + 0.5) / 9), w0[1] - 6, 10, 7.6, 1.57 + (i - 4) * 0.05, col(w0[0], w0[1], 0.05 * (r() - 0.3)), { dry: 0.3 });
        G.lay(S, I, (x, y) => WARM(0.98 - 0.45 * cl(hypot(x - (w0[0] + w1[0]) / 2 + 8, y - w0[1] - 16) / 60) + 0.06 * (r() - 0.5)), 0.3, { w: 8, l: 18, dry: 0.1 });
        G.stroke(S, (w0[0] + w1[0]) / 2 - 7, w0[1] + 14, 9, 8, 0, hex('#fffbe4'), { dry: 0, rag: 0, clip: I });
        G.line(S, [[w0[0] + 2.5, w0[1]], [w0[0] + 2.5, w1[1]]], 5, WARM(0.5), { dry: 0.2, clip: I }); G.line(S, [[w0[0], w0[1] + 2], [w1[0], w0[1] + 2]], 4, NIGHT(0.05), { dry: 0.1 });
        for (let i = 1; i < 5; i++) { const x = lerp(w0[0], w1[0], i / 5); G.line(S, [[x, w0[1]], [x + (i === 3 ? 1.4 : 0), (w0[1] + w1[1]) / 2], [x, w1[1]]], 3, hex('#0a0f1a'), { dry: 0.05, wob: 0.1 }); } G.line(S, [[w0[0], (w0[1] + w1[1]) / 2 - 2], [w1[0], (w0[1] + w1[1]) / 2 - 2]], 2.8, hex('#0a0f1a'), { dry: 0.05 });
        G.line(S, [[w0[0] - 6, w1[1] + 3], [w1[0] + 6, w1[1] + 3]], 6, NIGHT(0.22), { dry: 0.1 }); G.line(S, [[w0[0] - 6, w1[1]], [w1[0] + 6, w1[1]]], 2, WARM(0.85), { dry: 0.4 });
        for (let i = 0; i < 9; i++) { const x = lerp(w0[0], w1[0], r()), l = 20 + 70 * r(); G.stroke(S, x, w1[1] + 8 + l / 2, l, 3 + 4 * r(), 1.57, mixC(NIGHT(0.1), hex('#1d2a2c'), 0.6), { dry: 0.8, a: 0.7, clip: M }); }
        // a gutter pipe, a tap and its bucket, a bowl on a nail
        const pipe = [P(-2.16, 2.1, z), P(-2.2, 1.2, z), P(-2.18, 0.1, z)]; G.line(S, pipe, 9, NIGHT(0.07), {}); G.line(S, pipe.map(([x, y]) => [x - 2.4, y]), 2, NIGHT(0.4), { dry: 0.5 });
        const bk = P(-2.75, 0, z); G.lay(S, G.polyMask(S, [[bk[0] - 19, bk[1] - 42], [bk[0] + 19, bk[1] - 42], [bk[0] + 14, bk[1]], [bk[0] - 14, bk[1]]]), (x) => NIGHT(0.12 + 0.3 * sm(bk[0] + 2, bk[0] - 18, x)), 1.57, { w: 7, dry: 0.2 }); G.stroke(S, bk[0], bk[1] - 42, 38, 8, 0, NIGHT(0.34), { dry: 0.15 }); G.stroke(S, bk[0] + 2, bk[1] - 41, 30, 4.4, 0, NIGHT(0.05), {});
        return G.toCanvas(S);
    };
    const paintBranch = (g, k) => {
        const S = sheet([1040, -420, 760, 1000], k, 'branch'), r = S.r;
        const grow = (x, y, a, l, w, n) => { if (n < 0 || w < 0.7) return; const m = 4, p = [[x, y]]; let b = a; for (let i = 0; i < m; i++) { b += (r() - 0.5) * 0.5; x += cos(b) * l / m; y += sin(b) * l / m; p.push([x, y, 1 - 0.28 * (i + 1) / m]); } G.line(S, p, w, NIGHT(0.03 + 0.03 * r()), { dry: 0.05, wob: 0.25 }); if (w > 3) G.line(S, p.map(([X, Y]) => [X - w * 0.26, Y - w * 0.2]), w * 0.22, NIGHT(0.5), { dry: 0.75 }); const c = n > 3 ? 2 : 2 + (r() < 0.5); for (let i = 0; i < c; i++) grow(x, y, b + (i - (c - 1) / 2) * 0.75 + (r() - 0.5) * 0.3, l * (0.66 + 0.2 * r()), w * 0.62, n - 1); if (r() < 0.7) { const q = p[2]; grow(q[0], q[1], a + (r() < 0.5 ? -0.8 : 0.8), l * 0.55, w * 0.4, n - 2); } };
        grow(1790, 330, 3.5, 230, 26, 6); grow(1790, 60, 3.0, 200, 18, 5);
        return G.toCanvas(S);
    };
    const paintMist = (g, k) => { const S = sheet([-200, -60, 1400, 130], k, 'mist'), r = S.r; for (let i = 0; i < 190; i++) { const u = r(), x = -60 + 1120 * u, y = (r() + r() - 1) * 44 * sin(PI * u); G.stroke(S, x, y, 90 + 190 * r(), 6 + 12 * r(), (r() - 0.5) * 0.06, NIGHT(0.42 + 0.2 * r()), { dry: 0.8 + 0.3 * r(), a: 0.38, tip: [40, 90], tooth: 0.3 }); } return G.toCanvas(S); };
    const YARDCODE = [block, nightAt, nightCol];
    Film.add('A01', (g, s, sh, env) => {
        const u = 0.45 * sh.u + 0.55 * io(sh.u), eye = { ...YARD, cx: -2.05 * u, eye: lerp(4.6, 1.95, u), cz: 3.35 * u, VY: 380 + 26 * (1 - u) }, up = eye.VY - 380, z = 8;
        const sky = plate('sky', env, [-60, -60, 1720, 520], paintSky, YARDCODE), c1 = plate('cloud1', env, [-300, -60, 2200, 420], paintCloud([[180, 262, 330, 40], [820, 96, 300, 34], [1420, 210, 360, 52]]), '1'), c2 = plate('cloud2', env, [-300, -60, 2200, 420], paintCloud([[330, 176, 260, 22], [1090, 250, 280, 30], [-60, 100, 240, 30], [1560, 60, 220, 30]]), '2');
        const st = plate('stadium', env, [560, 180, 700, 260], paintStadium), beam = plate('beam', env, [-10, -70, 900, 140], paintBeam), gr = plate('ground', env, [-200, 370, 2000, 1500], paintGround), R = plate('right', env, [620, 330, 1500, 900], paintRight, YARDCODE), L = plate('left', env, [-420, 330, 1180, 740], paintLeft, YARDCODE, WIN1), br = plate('branch', env, [1040, -420, 760, 1000], paintBranch), mist = plate('mist', env, [-200, -60, 1400, 130], paintMist);
        const at = (p, dx, dy, a = 1) => { g.globalAlpha = a; g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h); g.globalAlpha = 1; };
        g.fillStyle = '#0c1a2a'; g.fillRect(0, 0, 1600, 900); at(sky, 0, up); at(c1, 30 - s * 9, up);
        at(c2, -s * 17, up); at(st, 0, up);
        // three lamps sweep the low sky, each at its own pace, and the cloud answers
        g.save(); g.globalCompositeOperation = 'screen'; for (const [x, y, w, p, a0] of [[-0.52, 250, 0.62, 0.4, -1.95], [0.5, 250, 0.5, 2.2, -1.1], [0.94, 270, 0.74, 4.1, -0.8]]) { g.save(); g.translate(STAD[0] + x * 218, y + up); g.rotate(a0 + 0.5 * sin(s * w + p)); g.globalAlpha = 0.6; g.drawImage(beam.c, beam.x, beam.y, beam.w, beam.h); g.restore(); } g.restore();
        const flat = (X0, X1, Y0, Y1, q) => [[X0, Y0, q], [X0, Y1, q], [X1, Y1, q], [X1, Y0, q]], roof = (b) => { const m = (b[0] + b[1]) / 2, o = 0.25, e = 2.2 - o * 1.2 / 2.6, a = b[2] - 0.25, c = b[3]; return [[[m, 3.45, a], [m, 3.45, c], [b[0] - o, e, c], [b[0] - o, e, a]], [[m, 3.45, a], [m, 3.45, c], [b[1] + o, e, c], [b[1] + o, e, a]]]; };
        const wall = (X, a, b) => [[X, 0, a], [X, 2.2, a], [X, 2.2, b], [X, 0, b]];
        g.drawImage(throwOn(env, eye, [[gr, YARD, [[[-60, 0, 400], [60, 0, 400], [60, 0, 3.7], [-60, 0, 3.7]]]], [R, YARD, [flat(-2.4, 6.4, 0, 2.6, 36), wall(4.6, 11, 34), ...roof([4.6, 9.8, 11, 34]).reverse()]]]), 0, 0, 1600, 900);
        at(mist, 640 - 60 * u - s * 14, eye.VY + 62 + 40 * u, 0.55); at(mist, 1000 + s * 10, eye.VY + 60 + 40 * u, 0.25);
        const G0 = [[-7.6, 0, z], [-7.6, 2.2, z], [-4.6, 3.62, z], [-1.6, 2.2, z]], G1 = [[-7.6, 0, z], [-1.6, 2.2, z], [-1.6, 0, z], [-1.6, 0, z]];
        g.drawImage(throwOn(env, eye, [[L, YARD, [wall(-2, 8, 34), ...roof([-7.2, -2, 8, 34]), G0, G1]], [br, { ...YARD }, [flat(1, 9, 1, 9, 5.5)]]]), 0, 0, 1600, 900);
    });

    // ==== A06 · boots ===============================================================================
    // Far to near: the dark of the cells · the dogs · wall, doors, bars, rod · floor · far boot · keys · near boot.
    const RUN = { s: 400, H: 560, eye: 0.4, base: 720 }, runX = (i) => 0.6 + 1.6 * i;   // the left wall seen square on: door i from runX(i), 1 m wide
    const runLight = (X, Y) => { const d = hypot(X - 3.9, (Y - 1.9) * 1.2); return 0.62 / (0.6 + d * d * 0.42); };   // the lamp hangs opposite the space between doors 2 and 3
    const runTone = (X, Y, base, dv = 0) => { const l = runLight(X, Y) * sm(-0.6, 0.6, 2.3 - Y), v = cl(base + dv + l * 0.72); return mixC(WASH(v), WARM(v), cl(1.3 * (l - 0.08) / (l + 0.22))); };
    const archX = (i, e = 0) => { const c = runX(i) + 0.5, w = 0.5 + e, p = [[c - w, -0.02], [c - w, HEAD[0]]]; for (let j = 1; j < 16; j++) { const u = -1 + j / 8; p.push([c + u * w, HEAD[0] + (HEAD[1] - HEAD[0] + e) * sqrt(max(0, 1 - u * u))]); } p.push([c + w, HEAD[0]], [c + w, -0.02]); return p; };
    const paintRunCells = (g, k) => {
        const S = sheet([-100, 0, 3700, 740], k, 'runcells'), r = S.r, P = (X, Y) => [X * 400, 720 - Y * 400];
        G.lay(S, G.polyMask(S, [[-100, 0], [3600, 0], [3600, 740], [-100, 740]]), () => WASH(0.03 + 0.05 * r()), 0.1, { w: 50, l: 160, dry: 0.1 });
        for (let i = 0; i < 5; i++) { const X = runX(i), l = runLight(X + 0.5, 1); G.lay(S, G.polyMask(S, [P(X + 0.1, 0.2), P(X + 0.1, 1.25), P(X + 0.9, 1.25), P(X + 0.9, 0.2)]), (x, y) => mixC(WASH(0.1 + 0.05 * r()), WARM(0.16 + l * 0.3 + 0.06 * r()), cl(l * 1.4)), 0.02, { w: 16, l: 70, dry: 0.5 });
            for (let j = 0; j < 90; j++) { const a = P(X + r(), 0.02 + 0.2 * r()), L = 18 + 40 * r(), th = (r() - 0.5) * 0.9; G.line(S, [a, [a[0] + cos(th) * L * 0.5, a[1] + sin(th) * L * 0.4 - 2], [a[0] + cos(th) * L, a[1] + sin(th) * L]], 2.2, STRAW(0.16 + 0.2 * r() + 0.5 * l), { dry: 0.3, tip: [1, 12] }); } }
        return G.toCanvas(S);
    };
    const paintRun = (g, k) => {
        const S = sheet([-100, 0, 3700, 740], k, 'run'), r = S.r, P = (X, Y) => [X * 400, 720 - Y * 400], tn = (x, y, dv) => runTone(x / 400, (720 - y) / 400, 0.15 - 0.06 * sm(600, 720, y) + 0.08 * (G.fbm(x * 0.004, y * 0.006) - 0.5), dv);
        G.lay(S, G.polyMask(S, [[-100, 0], [3600, 0], [3600, 740], [-100, 740]]), (x, y) => tn(x, y, (r() - 0.5) * 0.04 - 0.03), 0.02, { w: 40, l: 170, dry: 0.15 });
        const H = 28.2, B = 95; let row = 0; for (let y = 720; y > -20; y -= H, row++) for (let x = -100 - (row % 2 ? B / 2 : 0); x < 3600; x += B) { const cx = x + B / 2, cy = y - H / 2, q = r(), see = sm(0.32, 0.6, G.fbm(cx * 0.006 + 9, cy * 0.01 + 3) + 0.4 * runLight(cx / 400, (720 - cy) / 400) + (q - 0.5) * 0.2); if (see < 0.12) continue; const c = tn(cx, cy, (r() - 0.45) * 0.1 * see), red = G.fbm(cx * 0.004 + 40, cy * 0.008) > 0.6 && q > 0.4;
            G.stroke(S, cx, cy, B * (0.88 + 0.08 * r()), H * (0.78 + 0.14 * r()), (r() - 0.5) * 0.025, red ? mixC(c, [c[0] * 1.16 + 8, c[1] * 0.88, c[2] * 0.92], 0.8) : c, { dry: 0.25 + 0.5 * (1 - see) + 0.35 * r(), rag: 0.4 }); if (r() < 0.6 * see) G.stroke(S, cx + (r() - 0.5) * 40, cy + (r() - 0.5) * 8, B * (0.3 + 0.4 * r()), H * (0.3 + 0.3 * r()), 0, tn(cx, cy, r() < 0.55 ? 0.09 : -0.05), { dry: 0.75, rag: 0.8 }); if (r() < 0.6 * see) G.line(S, [[x + 2, y], [cx, y + (r() - 0.5)], [x + B - 4, y]], 1.6 + 1.4 * r(), tn(cx, cy, -0.13), { dry: 0.55, a: 0.8 }); if (r() < 0.3 * see) G.line(S, [[x + 6, y - H + 3], [x + B * 0.7, y - H + 3]], 1.5, tn(cx, cy, 0.13), { dry: 0.8 }); }
        for (let i = 0; i < 260; i++) { const x = -100 + 3700 * r(), y = 720 - 90 * r() ** 1.6; G.stroke(S, x, y, 30 + 70 * r(), 8 + 14 * r(), (r() - 0.5) * 0.3, mixC(tn(x, y, -0.05), hex('#16302a'), 0.4), { dry: 0.75 + 0.25 * r(), a: 0.8 }); }
        for (let i = 0; i < 5; i++) {
            const X = runX(i), n = 15; for (let j = 0; j < n; j++) { const u = -1 + 2 * (j + 0.5) / n, a = P(X + 0.5 + u * 0.54, HEAD[0] + 0.26 * sqrt(1 - u * u * 0.96) + 0.07), an = -1.571 + u * 0.8; G.stroke(S, a[0], a[1], 50, 26, an, tn(a[0], a[1], 0.05 + (r() - 0.5) * 0.1), { dry: 0.35, rag: 0.3 }); }
            wipe(S, G.polyMask(S, archX(i).map((q) => P(...q))));
            const clip = G.polyMask(S, archX(i, 0.002).map((q) => P(...q))), l = runLight(X + 0.5, 0.9), hi = (v) => (l > 0.2 ? WARM(min(0.95, 0.4 + l * 0.6 + v)) : IRON(0.5 + v)), ls = X + 0.5 < 3.9 ? 1 : -1;
            G.line(S, [P(X + 0.012, 0), P(X + 0.012, 1.4)], 11, tn(X * 400, 400, 0.04), { dry: 0.3, clip });
            for (let j = 0; j < 7; j++) { const x = X + 0.08 + j * 0.14, p = [P(x, 1.62), P(x + 0.006 * (r() - 0.5), 0.8), P(x, 0.02)]; G.line(S, p, 9.6, IRON(0.08), { dry: 0.1, wob: 0.2, clip }); G.line(S, p.map(([a, b]) => [a + ls * 2.9, b]), 2.4, hi(-0.02), { dry: 0.75, clip }); }
            for (const Y of [0.08, 0.84, HEAD[0]]) { G.stroke(S, ...P(X + 0.5, Y), 400, 15, 0, IRON(0.09), { dry: 0.1, clip, rag: 0 }); G.line(S, [P(X, Y + 0.013), P(X + 0.5, Y + 0.014), P(X + 1, Y + 0.013)], 2.2, hi(0.05), { dry: 0.7, clip }); }
            G.lay(S, G.polyMask(S, [P(X + 0.88, 0.7), P(X + 0.88, 0.98), P(X + 1.02, 0.98), P(X + 1.02, 0.7)]), () => IRON(0.13 + 0.08 * r()), 1.57, { w: 12, dry: 0.2 }); G.line(S, [P(X + 0.88, 0.975), P(X + 1.02, 0.975)], 2.4, hi(0.1), { dry: 0.5 });
            // arm and tongue of the bolt, shut
            for (const [a, b, c, d] of [[X + 0.86, 1.42, 0.05, 0.3], [X + 0.76, 1.42, 0.34, 0.052], [X + 1.05, 1.38, 0.1, 0.13]]) { const p0 = P(a, b + d), p1 = P(a + c, b); G.lay(S, G.polyMask(S, [p0, [p1[0], p0[1]], p1, [p0[0], p1[1]]]), () => IRON(0.12 + 0.08 * r()), 0, { w: 9, dry: 0.12 }); G.line(S, [[p0[0], p0[1] + 1.5], [p1[0], p0[1] + 1.5]], 2.2, hi(0.08), { dry: 0.5 }); }
            G.line(S, [P(X - 0.02, 0.005), P(X + 1.02, 0.005)], 12, tn(X * 400 + 200, 700, 0.1), { dry: 0.3 });
        }
        G.line(S, [P(-0.25, 1.725), P(4, 1.72), P(9, 1.725)], 13, IRON(0.09), { dry: 0.05, wob: 0.1 }); for (let x = -0.2; x < 9; x += 0.5) { const l = runLight(x, 1.7); G.line(S, [P(x, 1.735), P(x + 0.48, 1.735)], 2.6, l > 0.2 ? WARM(min(0.95, 0.42 + 0.7 * l)) : IRON(0.52), { dry: 0.5 }); }
        return G.toCanvas(S);
    };
    const paintRunFloor = (g, k) => {
        const S = sheet([-100, 716, 5400, 190], k, 'runfloor'), r = S.r, H = 560, X = (x, y) => x * 0.4 / (y - H), tn = (x, y, dv) => { const l = runLight(X(x, y), 0) * 1.5, v = cl(0.16 + 0.07 * (G.fbm(X(x, y) * 2, y * 0.02) - 0.5) - 0.05 * sm(740, 716, y) + 0.5 * l + dv); return mixC(WASH(v), WARM(v), cl(1.3 * (l - 0.1) / (l + 0.2))); };
        G.lay(S, G.polyMask(S, [[-100, 716], [5300, 716], [5300, 906], [-100, 906]]), (x, y) => tn(x, y, (r() - 0.5) * 0.04), 0, { w: 18, l: 130, dry: 0.2 });
        for (let i = 0; i < 2600; i++) { const y = 718 + 186 * r(), x = -100 + 5400 * r(), q = (y - H) / 260; G.stroke(S, x, y, (30 + 110 * r()) * q, (2 + 8 * r()) * q, (r() - 0.5) * 0.04, tn(x, y, (r() - 0.5) * 0.12), { dry: 0.7 + 0.3 * r() }); }
        for (let i = 0; i < 24; i++) { const a = -0.2 + i * 0.62; G.line(S, [[a * 156 / 0.4, 716], [a * 340 / 0.4, 900]], 3, WASH(0.05), { dry: 0.5, a: 0.8 }); } G.line(S, [[-100, 770], [2600, 771], [5300, 770]], 2.6, WASH(0.05), { dry: 0.5, a: 0.8 });
        for (let i = 0; i < 520; i++) { const y = 800 + 80 * r(), w = X(1, y), cx = (3.9 + (r() + r() - 1) * 1.5) / w, x = cx; G.stroke(S, x, y, 50 + 120 * r(), 3 + 6 * r(), (r() - 0.5) * 0.03, WARM(0.5 + 0.4 * r()), { dry: 0.7 + 0.3 * r(), a: 0.8, tooth: 0.25 }); }
        for (let i = 0; i < 160; i++) { const x = -100 + 5400 * r(), y = 722 + 50 * r() ** 2, L = 20 + 34 * r(), th = (r() - 0.5) * 0.8; G.line(S, [[x, y], [x + cos(th) * L, y + sin(th) * L * 0.4]], 2, tn(x, y, 0.3), { dry: 0.35, tip: [1, 10] }); }
        return G.toCanvas(S);
    };
    // a ring of keys on its hook, hanging
    const paintKeys = (g, k) => {
        const S = sheet([-60, -30, 120, 190], k * 2, 'keys', k), r = S.r, ring = []; for (let i = 0; i < 26; i++) ring.push([24 * sin(i * 0.2417), 30 - 26 * cos(i * 0.2417)]);
        const key = (a, l, v) => { const T = (u, w) => [24 * sin(a * 0.9) + u * cos(1.571 - a) - w * sin(1.571 - a), 30 + 24 * cos(a * 0.9) + u * sin(1.571 - a) + w * cos(1.571 - a)], bow = []; for (let i = 0; i < 16; i++) bow.push(T(12 + 12 * cos(i * 0.3927), 11 * sin(i * 0.3927)));
            G.line(S, bow, 5.4, IRON(0.1), { closed: true }); G.line(S, [T(22, 0), T(l, 0)], 6.4, IRON(0.1), {}); G.lay(S, G.polyMask(S, [T(l - 20, 0), T(l - 20, 15), T(l - 13, 15), T(l - 13, 9), T(l - 9, 9), T(l - 9, 16), T(l, 16), T(l, 0)]), () => IRON(0.12), 0, { w: 5, dry: 0.1 }); G.line(S, [T(22, -1.6), T(l - 2, -1.6)], 1.8, WARM(v), { dry: 0.3 }); G.line(S, bow.slice(6, 13), 1.7, WARM(v), { dry: 0.35 }); };
        G.line(S, [[0, -30], [1, -14], [0, 4]], 7, hex('#2b2228'), { dry: 0.2 }); key(-0.34, 104, 0.7); key(0.36, 96, 0.8); key(0.02, 118, 0.92); G.line(S, ring, 4.6, IRON(0.1), { closed: true }); G.line(S, ring.slice(12, 24), 1.6, WARM(0.8), { dry: 0.3 });
        return G.toCanvas(S);
    };
    const boot = memoOne((k) => { const d = Galga.D.bootWork(); d.name = 'bootTall'; d.box = [-24, -322, 160, 330]; return Cast.dog('gouache', d, { k, light: [0.35, -0.75, 0.5], level: 0.04 }); });
    function memoOne(fn) { const m = new Map(); return (k) => { let v = m.get(k); if (!v) m.set(k, (v = fn(k))); return v; }; }
    // one leg of a walk: ph 0..1 from the heel's landing. st: the ground covered in a stride (px).
    function step(g, S, xBody, y, k, ph, st, o = {}) {
        const D = 0.62; let x, lift = 0, rot = 0, sh = 0;
        if (ph < D) { const u = ph / D; x = xBody + st * D * (0.5 - u); rot = -0.24 * (1 - sm(0, 0.14, u)) + 0.5 * sm(0.62, 1, u) ** 1.5; sh = lerp(-0.2, 0.2, u) * (1 - sm(0.62, 1, u) * 0.6); }
        else { const u = (ph - D) / (1 - D), e = u * u * (3 - 2 * u); x = xBody + st * D * (e - 0.5); lift = 34 * k * sin(PI * u) ** 0.9 * (1 - 0.4 * u); rot = lerp(0.5, -0.24, sm(0, 0.8, u)) + 0.16 * sin(PI * min(1, u * 1.6)); sh = lerp(0.08, -0.2, u); }
        const px = rot > 0 ? 46 * k : -50 * k;   // it turns on its toe or on its heel
        g.save(); g.translate(x + px, y - lift); g.rotate(rot); g.transform(1, 0, -sh, 1, 0, 0); g.translate(-px, 0); dusk(g, S, 0, 0, k, {}, '#33405e', o); g.restore(); return x;
    }
    Film.add('A06', (g, s, sh, env) => {
        const cam = 0.15 + 0.62 * s + 0.12 * io(sh.u) + 0.42 * io(seg(s, 4.2, 5.72)), dx = -cam * 400, cells = plate('runcells', env, [-100, 0, 3700, 740], paintRunCells, runLight), run = plate('run', env, [-100, 0, 3700, 740], paintRun, runLight, runTone, archX), fl = plate('runfloor', env, [-100, 716, 5400, 190], paintRunFloor, runLight), keys = plate('keys', env, [-60, -30, 120, 190], paintKeys);
        Store.show(g, cells, dx, 0);
        const man = (t) => 0.1 + 1.02 * t + 0.75 * seg(t, 3.4, 5.72) ** 2, coats = ['black', 'brindle', 'fawn', 'blue', 'white'];
        for (let i = 0; i < 5; i++) {
            const X = runX(i), x = X * 400 + dx; if (x > 1700 || x < -500) continue;
            // each lifts its head a little before the boots are at its door
            const wake = [0.35, 1.38, 2.95, 4.15, 4.55][i], q = s - wake, hers = i === 4, l = runLight(X + 0.5, 0.6), o = { k: 1.9, light: [0.3, -0.6, 0.7], level: 0.08 + 0.14 * l };
            const S = hers ? kin('lying', 'white', o) : q < 0 ? kin('lieFlat', coats[i], o, { eye: 0 }) : q < 0.16 ? kin('lieFlat', coats[i], o, { eye: 1 }) : i === 2 && q > 0.5 ? kin('sit', coats[i], o) : kin('lying', coats[i], o, { ear: q > 0.42 ? 'half' : 'back', rot: q < 0.28 ? 0.12 : -0.06 });
            g.save(); g.beginPath(); archX(i).forEach(([a, b], j) => { const p = [a * 400 + dx, 720 - b * 400]; j ? g.lineTo(...p) : g.moveTo(...p); }); g.clip();
            Cast.put(g, S, x + (i === 2 && q > 0.5 ? 170 : 105), 704, 1.62, { sy: 1 + 0.014 * sin(s * 2.1 + i * 2), mul: coats[i] === 'black' ? ['#2b3450', 0.66] : ['#6d7a95', cl(0.75 - l * 0.8)] }); g.restore();
        }
        Store.show(g, run, dx, 0);
        // the floor slides faster the nearer it is
        const k = env.k; for (let y = 716; y < 900; y += 3) g.drawImage(fl.c, 0, (y - 716) * k, fl.w * k, 3 * k + 0.5, fl.x - cam * (y + 1.5 - 560) / 0.4, y, fl.w, 3.3);
        // the man: his boots, trousers cut by the frame, the keys at his thigh
        const K = 3.2, ppm = 820, xb = (man(s) - cam) * ppm + 60, st = 1.5 * ppm, ph = (man(s) / 1.5) % 1, S = boot(3.4), l = runLight(man(s) + 0.5, 0.3);
        const dark = (e) => cl(0.62 - l * 0.8 + e);
        const xf = xb + 26, pf = (ph + 0.5) % 1;
        for (const [x, y, p] of [[xf, 868, pf], [xb, 893, ph]]) { const u = p < 0.62 ? 0.31 - p : 0, X = p < 0.62 ? x + st * (0.31 - p) : x + st * 0.62 * (io((p - 0.62) / 0.38) - 0.5); g.save(); g.globalAlpha = p < 0.62 ? 0.5 : 0.25; g.fillStyle = '#080d18'; g.beginPath(); g.ellipse(X - 10 + 0 * u, y + 2, 215, 13, 0, 0, 7); g.fill(); g.restore(); }
        step(g, S, xf, 868, K * 0.97, pf, st, dark(0.22));
        const sw = 0.34 * sin(ph * 4 * PI - 0.8) + 0.1 * sin(s * 9.7); g.save(); g.translate(xb - 128 + 36 * sin(ph * 2 * PI), -24 + 8 * abs(sin(ph * 2 * PI))); g.rotate(sw); g.scale(1.75, 1.75); g.drawImage(keys.c, keys.x, keys.y, keys.w, keys.h); g.restore();
        step(g, S, xb, 893, K, ph, st, dark(0));
    });

    // a drawing that somebody is still making may be missing, or broken for a minute: then it is left out
    const maybe = (pose, o) => { if (typeof pose === 'string' && !Galga.D[pose]) return null; try { return dog(pose, o); } catch (e) { console.warn(pose + ': ' + e.message); return null; } };

    // a hand without the bar or strap it was drawn on: here the thing it holds is a drawing of its own
    const bares = new Map(), bare = (name, part) => { if (!Galga.D[name]) return name; let d = bares.get(name); if (!d) { d = { ...Galga.D[name]({}), name: name + '-bare' }; d.parts = d.parts.filter((q) => q.n !== part); bares.set(name, d); } return d; };
    const NIGHTED = { black: ['#2b3450', 0.62], brindle: ['#8a94a8', 0.4], fawn: ['#8a94a8', 0.45], blue: ['#8a94a8', 0.5] };

    // ==== A07 · the lever, then the bolts ===========================================================
    // 1. wall · shadows of quadrant, bar and hand · quadrant · rod · bar · hand · flakes of rust.
    // 2. (33.6) cells · dogs, clipped to their doors · wall, bars, floor, rod, keepers · bolts, the far one first · sparks · lamp.
    const PIV = [462, 372], REACH = 590;
    const paintLeverWall = (g, k) => {
        const S = sheet([-60, -60, 1720, 1020], k, 'leverwall'), r = S.r, tn = (x, y, dv) => { const l = 0.5 * exp(-((hypot((x - 330) * 0.75, y + 60) / 620) ** 2)), v = cl(0.13 + 0.07 * (G.fbm(x * 0.004, y * 0.006) - 0.5) + l + dv); return mixC(WASH(v), WARM(v), cl(1.5 * (l - 0.03) / (l + 0.13))); };
        G.lay(S, G.polyMask(S, [[-60, -60], [1660, -60], [1660, 960], [-60, 960]]), (x, y) => tn(x, y, (r() - 0.5) * 0.03 - 0.04), 0.03, { w: 60, l: 260, dry: 0.15 });
        const H = 106, B = 357; let row = 0; for (let y = -60; y < 960; y += H, row++) for (let x = -60 - (row % 2 ? B / 2 : 40); x < 1660; x += B) { const bare = G.fbm(x * 0.003 + 4, y * 0.004 + 1) > 0.56, q = (r() - 0.5) * 0.06; for (let j = 0; j < 16; j++) { const X = x + 14 + (B - 34) * r(), Y = y + 12 + (H - 26) * r(), c = tn(X, Y, q + (r() - 0.5) * 0.08); G.stroke(S, cl(X, x + 60, x + B - 70), Y, 90 + 130 * r(), 16 + 24 * r(), (r() - 0.5) * 0.06, bare ? mixC(c, [c[0] * 1.14 + 6, c[1] * 0.87, c[2] * 0.9], 0.9) : c, { dry: 0.35 + 0.5 * r(), rag: 0.8 }); }
            G.line(S, [[x + 4, y + H - 4], [x + B / 2, y + H - 3 + 2 * r()], [x + B - 10, y + H - 4]], 8, tn(x + B / 2, y + H, -0.14), { dry: 0.4 }); G.line(S, [[x + B - 6, y + 4], [x + B - 5, y + H - 4]], 7, tn(x + B, y, -0.13), { dry: 0.45 }); G.line(S, [[x + 16, y + 7], [x + B * 0.45, y + 6], [x + B - 24, y + 8]], 3.4, tn(x + B / 2, y, 0.14), { dry: 0.7 }); }
        for (let i = 0; i < 70; i++) { const x = 1660 * r(), y = 900 * r(); G.stroke(S, x, y, 4 + 10 * r(), 3 + 7 * r(), 3 * r(), tn(x, y, r() < 0.5 ? -0.14 : 0.12), { dry: 0.3 }); }
        for (let i = 0; i < 20; i++) { const x = 380 + 170 * r(), l = 90 + 260 * r(); G.stroke(S, x, 560 + l / 2, l, 5 + 9 * r(), 1.57, mixC(tn(x, 600, -0.1), hex('#4a2a1c'), 0.5), { dry: 0.8, a: 0.7 }); }   // rust that ran down
        return solid(G.toCanvas(S));
    };
    const paintQuadrant = (g, k) => {
        const S = sheet([-290, -290, 580, 580], k, 'quadrant'), r = S.r, out_ = []; for (let i = 0; i <= 64; i++) { const a = -0.62 + 1.95 * i / 64, R = 250 + (i % 4 < 2 ? 0 : -19); out_.push([R * cos(a), R * sin(a)]); }
        const plateP = [[-70, -96], [40, -118], ...out_, [-10, 120], [-78, 92]];
        const col = (x, y) => IRON(cl(0.3 - 0.0006 * (x + y) + 0.12 * (G.fbm(x * 0.02, y * 0.02) - 0.5) + 0.05 * (r() - 0.5)));
        G.lay(S, G.polyMask(S, plateP), col, (x, y) => atan2(y, x) + 1.57, { w: 26, l: 80, dry: 0.15 });
        G.line(S, out_, 4.5, WARM(0.7), { dry: 0.45 }); G.line(S, [[40, -118], [-70, -96], [-78, 92]], 5, WARM(0.78), { dry: 0.45 }); G.line(S, out_.map(([x, y]) => [x * 0.86, y * 0.86]), 5, IRON(0.02), { dry: 0.3 }); G.line(S, out_.map(([x, y]) => [x * 0.845, y * 0.845]), 2, WARM(0.5), { dry: 0.6 });
        for (let i = 0; i < 60; i++) { const a = -0.5 + 1.7 * r(), R = 60 + 160 * r(); G.stroke(S, R * cos(a), R * sin(a), 14 + 30 * r(), 3 + 6 * r(), a + 1.57 + (r() - 0.5), r() < 0.5 ? mixC(IRON(0.2), hex('#6a3a22'), 0.7) : IRON(0.42), { dry: 0.8, a: 0.7 }); }
        for (const [x, y] of [[-44, -70], [-50, 66], [150, -88], [96, 176]]) { G.stroke(S, x + 3, y + 4, 28, 28, 0, IRON(0), { dry: 0, rag: 0 }); G.stroke(S, x, y, 25, 25, 0.4, IRON(0.3), { dry: 0.05, rag: 0 }); G.stroke(S, x - 4, y - 5, 13, 6, 0.6, WARM(0.84), { dry: 0.2 }); G.line(S, [[x - 9, y + 4], [x + 9, y - 3]], 3, IRON(0.02), {}); }
        return G.toCanvas(S);
    };
    const paintBar = (g, k) => {
        const S = sheet([-130, -80, 900, 160], k, 'bar'), r = S.r, col = (x, y) => { const v = y / 24; return v < -0.45 ? WARM(0.74 + 0.1 * r()) : IRON(cl(0.42 - 0.34 * (v + 0.4) + 0.05 * r())); };
        G.lay(S, G.polyMask(S, [[-104, -20], [-60, -24], [0, -26], [560, -19], [560, 19], [0, 26], [-60, 24], [-104, 20]]), col, 0.004, { w: 8, l: 130, dry: 0.12 });
        G.lay(S, G.polyMask(S, [[548, -24], [690, -28], [712, -22], [722, 0], [712, 22], [690, 28], [548, 24]], true), (x, y) => (y < -13 ? WARM(0.86 + 0.1 * r()) : mixC(IRON(0.36 - y * 0.012), hex('#5a3a28'), 0.35)), 0, { w: 9, l: 70, dry: 0.1 });
        for (const x of [560, 574]) G.line(S, [[x, -23], [x + 2, 0], [x, 23]], 4, IRON(0.02), {});
        const disc = (R, v) => { const c = []; for (let i = 0; i < 28; i++) c.push([R * cos(i * 0.2244), R * sin(i * 0.2244)]); G.lay(S, G.polyMask(S, c), (x, y) => IRON(cl(v - (x + y) * 0.004 + 0.05 * r())), (x, y) => atan2(y, x) + 1.57, { w: 9, l: 34, dry: 0.12 }); G.line(S, c.slice(12, 24), 3.4, WARM(0.84), { dry: 0.35 }); G.line(S, c.slice(0, 11), 4, IRON(0), { dry: 0.2 }); }; disc(58, 0.32); disc(30, 0.46);
        G.line(S, [[-14, 6], [14, -6]], 6, IRON(0.02), {});
        G.stroke(S, -92, 0, 30, 30, 0, IRON(0.14), { rag: 0, dry: 0 }); G.stroke(S, -96, -6, 14, 7, 0.4, WARM(0.8), { dry: 0.2 });
        return G.toCanvas(S);
    };
    const CAM7 = { F: 1100, VX: 1750, VY: 470, cx: 0.7, eye: 1.25, cz: 1.35, fine: 1.1 }, B7 = [-900, -300, 2560, 1500];
    const paintBolt = (d) => (g, k) => { const P = eyeOf(CAM7), z1 = DOORS[d][1], a = P(-HW, 1.76, z1 - 0.5), b = P(-HW, 1.3, z1 + 0.1), S = sheet([a[0] - 30, a[1] - 20, b[0] - a[0] + 60, b[1] - a[1] + 60], k * 1.2, 'bolt' + d, k); bolt(S, P, { ...CAM7, keep: 1 }, -HW, z1, 0); return G.toCanvas(S); };
    const boltBox = (d) => { const P = eyeOf(CAM7), z1 = DOORS[d][1], a = P(-HW, 1.76, z1 - 0.5), b = P(-HW, 1.3, z1 + 0.1); return [a[0] - 30, a[1] - 20, b[0] - a[0] + 60, b[1] - a[1] + 60]; };
    Film.add('A07', (g, s, sh, env) => {
        const CUT = 1.42;
        if (s < CUT) {
            const wallP = plate('leverwall', env, [-60, -60, 1720, 1020], paintLeverWall), quad = plate('quadrant', env, [-290, -290, 580, 580], paintQuadrant), bar = plate('bar', env, [-130, -80, 900, 160], paintBar);
            const come = out(seg(s, 0, 0.32)), strain = seg(s, 0.42, 0.74), pull = seg(s, 0.74, 0.97), e = pull ** 2 * (3 - 2 * pull), bump = s > 0.97 ? exp(-(s - 0.97) * 9) * cos((s - 0.97) * 46) : 0;
            const an = -0.02 - 0.018 * sin(strain * PI) * (1 + 0.5 * sin(s * 90)) + 0.72 * e - 0.05 * bump, kick = s > 0.97 ? 9 * exp(-(s - 0.97) * 10) : 0, zoom = 1.02 + 0.03 * s;
            g.save(); g.translate(800, 450); g.scale(zoom, zoom); g.translate(-800 + kick * sin(s * 130), -450 + kick * cos(s * 97)); Store.show(g, wallP);
            const H1 = maybe(bare(an < 0.44 ? 'handLever1' : 'handLever2', 'bar'), { k: 4.4, light: [-0.6, -0.7, 0.4], level: 0.06 }), gx = PIV[0] + REACH * cos(an), gy = PIV[1] + REACH * sin(an) , hx = gx + 620 * (1 - come), hy = gy - 330 * (1 - come);
            const rod = (dx, dy, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); const x = PIV[0] - 92 * cos(an) + dx, y = PIV[1] - 92 * sin(an) + dy; g.moveTo(x, y); g.lineTo(PIV[0] - 86 + dx, -90 + dy); g.stroke(); };
            const parts = (sd) => { const dx = sd ? 34 : 0, dy = sd ? 42 : 0; rod(dx, dy, '#0a101b', 24); if (!sd) { rod(-7, 0, '#c4995a', 4); rod(4, 0, '#2c3a48', 7); } g.save(); g.translate(PIV[0] + dx, PIV[1] + dy); if (sd) g.filter = 'brightness(0)'; g.drawImage(quad.c, quad.x, quad.y, quad.w, quad.h); g.rotate(an); g.drawImage(bar.c, bar.x, bar.y, bar.w, bar.h); g.restore(); if (H1) Cast.put(g, H1, hx + dx, hy + dy, 4.3, { rot: an < 0.44 ? an * 0.7 : (an - 0.68) * 0.7, tint: sd ? ['#000000', 1] : undefined }); };
            // the shadows on the wall in one tone
            const L = Motion.layer(env, 'a2-shadow', (q) => { const o = g; g = q; parts(true); g = o; }); g.globalAlpha = 0.55; g.drawImage(L, 0, 0, 1600, 900); g.globalAlpha = 1;
            parts(false);
            const r = Motion.rng('rust'); for (let i = 0; i < 46; i++) { const q = s - 0.95 - 0.1 * r(), x0 = 340 + 330 * r(), y0 = 60 + 420 * r(), vx = (r() - 0.4) * 160, w = 2 + 7 * r() ** 2, c = r() < 0.4 ? '#d8a862' : r() < 0.5 ? '#6e4028' : '#1a2230'; if (q < 0) continue; g.fillStyle = c; g.save(); g.translate(x0 + vx * q, y0 + 60 * q + 1500 * q * q); g.rotate(q * 14 + i); g.fillRect(-w, -w * 0.4, 2 * w, w * 0.8); g.restore(); }
            g.restore(); return;
        }
        // the eye goes down the corridor after the bolts, each one thrown as it comes up
        const q = s - CUT, times = [0.06, 0.32, 0.58, 0.84, 1.1], go = 0.95 * io(seg(q, -0.25, 1.5)), eye = { ...CAM7, cz: CAM7.cz + go }, P = eyeOf(eye), cells = plate('cells7', env, B7, paintCells(CAM7, B7), CODE, CAM7), shell = plate('shell7', env, B7, paintShell(CAM7, B7, { bolts: 1, lever: 0, seed: 7 }), CODE, CAM7), lamp = plate('lamp', env, [-300, -330, 600, 620], paintLamp);
        let kx = 0; times.forEach((t, i) => { const e = q - t - 0.07; if (e > 0) kx += (11 - i * 1.4) * exp(-e * 14) * cos(e * 95); });
        g.translate(800, 450); g.scale(1.03, 1.03); g.translate(-800 + kx, -450 + kx * 0.6); g.drawImage(project(env, cells, CAM7, eye), 0, 0, 1600, 900);
        for (const [d, coat, x0, z] of [[2, 'fawn', -1.72, 6.32], [1, 'brindle', -1.72, 4.72], [0, 'black', -1.8, 3.16]]) {
            const e = q - times[d], S = kin(e < 0.02 ? 'lying' : 'stand', coat, { k: 2.4, light: [0.7, -0.6, 0.45], level: coat === 'black' ? 0 : 0.12 }, { ear: e < 0.02 ? 'back' : 'prick', rot: e < 0.02 ? 0.05 : -0.1 }), z1 = DOORS[d][1]; if (z1 - eye.cz < 0.25) continue;
            const f = eye.F / max(0.3, z - eye.cz), [x, y] = P(x0, 0.02, z), a = P(-HW, 0, max(eye.cz + 0.06, DOORS[d][0])), b = P(-HW, 0, z1); g.save(); g.beginPath(); g.rect(a[0], -60, b[0] - a[0], 1100); g.clip(); Cast.put(g, S, x, y - (e > 0 ? 12 * exp(-e * 8) * f / 600 : 0), U * f, { mul: NIGHTED[coat] }); g.restore(); }
        g.drawImage(project(env, shell, CAM7, eye), 0, 0, 1600, 900);
        for (let d = 4; d >= 0; d--) {
            const B = plate('bolt7-' + d, env, boltBox(d), paintBolt(d), bolt, CAM7, light, boltBox, d), z0 = DOORS[d][1] - CAM7.cz, z = z0 - go, e = q - times[d], m = e < 0 ? 0 : min(1, e / 0.075) ** 2 + (e > 0.075 ? 0.14 * exp(-(e - 0.075) * 24) * sin((e - 0.075) * 80) : 0); if (z < 0.5) continue;
            const f = z0 / (z - 0.27 * m); g.save(); g.translate(CAM7.VX, CAM7.VY); g.scale(f, f); g.translate(-CAM7.VX, -CAM7.VY); show(g, B); g.restore();
            if (e > 0.05 && e < 0.8) { const c = P(-HW + 0.06, 1.43, DOORS[d][1] - 0.2), w = CAM7.F / z / 480, r = Motion.rng('spark' + d); if (e < 0.11) { g.fillStyle = '#ffeebc'; g.save(); g.translate(...c); g.scale(w, w); g.beginPath(); for (let i = 0; i < 18; i++) { const a = i * 0.349 + 0.2, R = i % 2 ? 9 : 34 + 40 * r(); g.lineTo(cos(a) * R, sin(a) * R * 0.8); } g.fill(); g.restore(); }
                for (let i = 0; i < 40; i++) { const v = e - 0.05, a = r() * 6.283, sp = 90 + 330 * r(), x = c[0] + (cos(a) * sp * v * 0.9 - 20 * r()) * w, y = c[1] + (sin(a) * sp * v * 0.6 + 800 * v * v * r()) * w, l = (3 + 8 * r()) * w * (1 - v); if (l < 0.4) continue; g.fillStyle = r() < 0.6 ? '#f6d28c' : '#8c9aa0'; g.globalAlpha = cl(1.2 - v * 1.6); g.fillRect(x, y, l * 1.6, l * 0.6); } g.globalAlpha = 1; }
        }
        lampAt(g, env, P, eye, s, lamp, false, 0.05 * exp(-q * 0.8) * sin(q * 7));
    });

    // ==== A11 · she is taken away ===================================================================
    // Far to near: night in the arch · cells · corridor · shadows · man · lead · mother · straw on our side · gate · puppy.
    const CAM11 = { F: 1030, VX: 780, VY: 56, cx: 0, eye: 0.86, cz: 1.2, fine: 1 }, B11 = [-40, -40, 1680, 980];
    // Him from behind. Coat, sleeve and the hand with the lead never change side: only the legs walk. `ph` 0..5: he pushes
    // off, the lifted foot passes the other, its heel comes down in front; then the same with the other leg.
    const manBack = (ph) => {
        const st = ph % 3, m = ph < 3 ? 1 : -1, up = [0, -5, 1][st], sw = [0, 1.5, 0][st] * m;
        const STANCE = [
            { n: 'sole', mat: 'sole', p: [[-43, -10], [-13, -10], [-12, 0, 1], [-44, 0, 1]], flat: 0.5 }, { n: 'shoe', mat: 'leather', p: [[-44, -34], [-12, -34], [-9, -18], [-11, -7], [-45, -7], [-47, -18]], flat: 0.1 },
            { n: 'leg', mat: 'suit', p: [[-56, -345], [0, -345], [-3, -250], [-7, -150], [-6, -60], [-5, -20], [-20, -15], [-36, -16], [-51, -20], [-51, -60], [-52, -150], [-57, -250]], flat: 0.1, bumps: [[-28, -170, 16, 9, 0.2, -3], [-30, -30, 18, 4, 0.1, -2.5], [-24, -44, 18, 4, -0.15, 2]] }];
        const LEGS = [
            // the foot that leaves the ground: its sole turned to us
            [...STANCE, { n: 'leg2', mat: 'suit', p: [[-2, -345], [56, -345], [57, -250], [54, -170], [52, -110], [50, -66], [34, -58], [16, -62], [8, -110], [5, -170], [2, -250]], flat: 0.1, bumps: [[30, -176, 18, 10, -0.2, 3.4], [32, -80, 18, 5, -0.1, -2.6]] },
                { n: 'sole2', mat: 'sole', p: [[18, -72], [32, -76], [46, -71], [48, -48], [46, -22], [40, -8], [30, -5], [21, -10], [16, -28], [15, -50]], flat: 0.45 }, { n: 'heel2', mat: 'leather', p: [[18, -73], [32, -77], [46, -72], [47, -53], [17, -53]], flat: 0.5 }],
            // passing: close to the other, the knee ahead, the heel a hand above the ground
            [{ n: 'sole2', mat: 'sole', p: [[5, -34], [33, -36], [34, -27, 1], [5, -25, 1]], flat: 0.5 }, { n: 'heel2', mat: 'leather', p: [[4, -60], [34, -62], [37, -46], [35, -34], [4, -32], [1, -44]], flat: 0.1 },
                { n: 'leg2', mat: 'suit', p: [[-4, -345], [56, -345], [55, -250], [50, -180], [44, -110], [41, -54], [26, -46], [10, -46], [-2, -52], [-3, -110], [-1, -180], [0, -250]], flat: 0.1, bumps: [[26, -186, 20, 12, -0.2, 4], [22, -66, 18, 5, -0.1, -2.6], [22, -82, 18, 5, 0.12, 2]] }, ...STANCE],
            // the heel comes down ahead of him, so a little higher in the picture; the other heel is leaving the ground
            [{ n: 'sole2', mat: 'sole', p: [[17, -22], [43, -22], [43, -14, 1], [18, -14, 1]], flat: 0.5 }, { n: 'heel2', mat: 'leather', p: [[15, -44], [44, -44], [47, -30], [45, -20], [16, -20], [13, -30]], flat: 0.1 },
                { n: 'leg2', mat: 'suit', p: [[-2, -345], [56, -345], [57, -250], [54, -170], [51, -90], [49, -34], [36, -28], [22, -28], [9, -34], [8, -90], [5, -170], [2, -250]], flat: 0.1, bumps: [[30, -166, 18, 9, -0.2, -3], [30, -44, 18, 4, 0.1, -2.5]] },
                { n: 'leg', mat: 'suit', p: [[-56, -345], [0, -345], [-3, -250], [-7, -150], [-8, -90], [-9, -46], [-22, -40], [-36, -40], [-49, -46], [-51, -90], [-53, -150], [-57, -250]], flat: 0.1, bumps: [[-28, -170, 16, 9, 0.2, 3], [-30, -56, 18, 4, 0.1, -2.5]] },
                { n: 'sole', mat: 'sole', p: [[-43, -48], [-29, -50], [-15, -48], [-12, -32], [-13, -14], [-18, -3], [-30, 0], [-40, -3], [-45, -14], [-46, -32]], flat: 0.45 }, { n: 'shoe', mat: 'leather', p: [[-43, -50], [-29, -53], [-15, -50], [-13, -31], [-45, -31]], flat: 0.5 }],
        ][st].map((q) => ({ ...q, p: q.p.map(([x, y, c]) => (c ? [x * m, y, c] : [x * m, y])), bumps: q.bumps?.map(([x, y, a, b, r, h]) => [x * m, y, a, b, -r * (m < 0 ? 1 : -1), h]) }));
        const T = (pts) => pts.map(([x, y]) => [x + sw, y + up]), crease = [[-258, -170, -26], [-258, -170, -26], [-258, -170, -56]][st], crease2 = [[-258, -180, -76], [-258, -180, -60], [-258, -170, -42]][st];
        return { name: 'manBack' + ph, box: [-96, -520, 192, 528], at: [0, 0], mats: { suit: '#262a40' }, parts: [
            { n: 'sleeve', mat: 'suit', p: T([[-86, -510], [-52, -510], [-50, -400], [-54, -300], [-56, -262], [-76, -262], [-82, -300]]), flat: 0.2 }, { n: 'cuff', mat: 'shirt', p: T([[-76, -266], [-55, -266], [-56, -255], [-75, -255]]), flat: 0.3 }, { n: 'fist', mat: 'skin', p: T([[-76, -256], [-56, -256], [-53, -242], [-57, -228], [-70, -226], [-78, -238]]), flat: 0.1 }, ...LEGS,
            { n: 'coat', mat: 'suit', p: T([[-66, -510], [66, -510], [68, -400], [66, -290], [60, -266], [5, -260], [1, -330], [-3, -260], [-60, -266], [-66, -290], [-68, -400]]), flat: 0.12, bumps: [[-34, -300, 22, 26, 0.1, 2.4], [34, -300, 22, 26, -0.1, 2.4]] }],
        marks: [...[[-72, -231], [-66.5, -229], [-61, -229.5]].map(([x, y]) => ({ line: T([[x + 0.6, y - 16], [x - 0.6, y - 7], [x + 0.4, y]]), w: 0.9, c: 'ink', a: 0.6 })), { line: T([[-55, -253], [-56.5, -243], [-61, -236]]), w: 1.1, c: 'ink', a: 0.55 },
            { line: crease.map((y, i) => [m * [-28, -29, -28][i], y]), w: 1.4, c: 'light', a: 0.18 }, { line: crease2.map((y, i) => [m * [30, st === 1 ? 26 : 31, st === 1 ? 20 : 31][i], y]), w: 1.4, c: 'light', a: 0.14 }, ...(st === 0 ? [{ line: [[20 * m, -40], [32 * m, -37], [46 * m, -41]], w: 1, c: 'ink', a: 0.5 }] : [])] };
    };
    // her between two steps: both hind feet near the ground, one going past the other (the lifted legs of the two drawings, let down)
    const awayPass = (() => {
        const o = { jacket: '#c8161d' }, a = Galga.D.away1(o), b = Galga.D.away2(o), down = (h, hock, foot, d) => { const f = (y) => (y < hock ? y : y < foot - 9 ? hock + (y - hock) * (foot - 9 + d - hock) / (foot - 9 - hock) : y + d); return { ...h, p: h.p.map(([x, y, c]) => (c ? [x, f(y), c] : [x, f(y)])), bumps: h.bumps?.map(([x, y, ...q]) => [x, f(y), ...q]) }; };
        const L = down(a.parts.find((q) => q.n === 'hindL'), 201, 242, 34), R = down(b.parts.find((q) => q.n === 'hindR'), 200, 239, 26); return { ...a, name: 'awayPass', parts: a.parts.map((q) => (q.n === 'hindL' ? L : q.n === 'hindR' ? R : q)), marks: [] };
    })();
    const paintGate11 = (g, k) => {
        const S = sheet([-60, -60, 1720, 1020], k, 'gate11'), r = S.r, P = eyeOf(CAM11), z = CAM11.cz + 1.2, y0 = P(0, 0.02, z)[1], yR = P(0, 0.234, z)[1];
        const bar = (x, w) => { const p = [[x, -60], [x + (r() - 0.5) * 5, 400], [x, y0 + 4]]; G.line(S, p, w, IRON(0.05), { dry: 0.06, wob: 0.15 }); const sd = x < 780 ? 1 : -1; G.line(S, p.map(([a, b]) => [a + sd * w * 0.32, b]), w * 0.24, WARM(0.62 - abs(x - 780) * 0.0003), { dry: 0.75 }); };
        for (let i = -7; i < 8; i++) bar(780 + (i + 0.35) * 122, 17);
        const rail = (y, h) => { G.stroke(S, 800, y, 1760, h, 0, IRON(0.06), { dry: 0.05, rag: 0 }); for (let x = -40; x < 1640; x += 140) G.line(S, [[x, y - h * 0.4], [x + 70, y - h * 0.38], [x + 138, y - h * 0.4]], h * 0.16, WARM(0.62 - abs(x - 720) * 0.0003), { dry: 0.7 }); };
        rail(yR + 11, 22); rail(y0, 20);
        return G.toCanvas(S);
    };
    // our side of the gate: the light comes through it and lies on the straw in long bars
    const paintNear11 = (g, k) => {
        const S = sheet([-60, 700, 1720, 260], k, 'near11'), r = S.r, P = eyeOf(CAM11), y0 = P(0, 0.02, CAM11.cz + 1.2)[1], L = [780, -500];
        G.lay(S, G.polyMask(S, [[-60, y0], [1660, y0], [1660, 960], [-60, 960]]), () => WASH(0.1 + 0.04 * r()), 0, { w: 26, l: 150, dry: 0.15 });
        for (let i = -7; i < 8; i++) { const x = 780 + (i + 0.85) * 122, d = [x - L[0], y0 - L[1]], q = (y) => [L[0] + d[0] * (y - L[1]) / d[1], y]; G.lay(S, G.polyMask(S, [[x - 44, y0 + 8], [x + 44, y0 + 8], [q(960)[0] + 54, 960], [q(960)[0] - 54, 960]]), (a, b) => WARM(0.42 - (b - y0) * 0.0011 - abs(a - 780) * 0.0002 + 0.08 * r()), atan2(d[1], d[0]), { w: 14, l: 60, dry: 0.5 }); }
        for (let i = 0; i < 520; i++) { const x = -40 + 1680 * r(), y = y0 + 12 + 130 * r(), th = (r() - 0.5) * 1.6, l = 40 + 80 * r(), lit = S.p[((min(S.h - 1, max(0, floor((y - 700) * k)))) * S.w + min(S.w - 1, max(0, floor((x + 60) * k)))) * 4] > 60; G.line(S, [[x, y], [x + cos(th) * l * 0.5, y + sin(th) * l * 0.3 - 4], [x + cos(th) * l, y + sin(th) * l * 0.5]], 2.6 + 2.4 * r(), lit ? mixC(STRAW(0.6 + 0.35 * r()), WARM(0.75), 0.5) : STRAW(0.14 + 0.16 * r()), { dry: 0.3, tip: [2, l * 0.3] }); }
        return G.toCanvas(S);
    };
    Film.add('A11', (g, s, sh, env) => {
        const P = eyeOf(CAM11), cells = plate('cells11', env, B11, paintCells(CAM11, B11), CODE, CAM11), shell = plate('shell11', env, B11, paintShell(CAM11, B11, { lever: 0, seed: 11 }), CODE, CAM11), gate = plate('gate11', env, [-60, -60, 1720, 1020], paintGate11, CAM11), near = plate('near11', env, [-60, 700, 1720, 260], paintNear11, CAM11);
        const zoom = 1.03 - 0.025 * sh.u; g.translate(780, 500); g.scale(zoom, zoom); g.translate(-780, -500);
        Store.show(g, cells); Store.show(g, shell);
        // they go down the corridor at a walk; a step every 0.73 s for him, she two to one
        const walk = CAM11.cz + 1.95 + 1.18 * s, lit = (z) => light(0, 0.6, z, [0, 0, z < 5 ? 1 : -1])[0] + 0.4 * light(0, 0.6, z, [0, 1, 0])[0];
        const go = (S, X, z, ku, flip, dark, sway, side) => { const f = CAM11.F / (z - CAM11.cz), [x, y] = P(X, 0, z), kk = ku * f, L = 1.98, D = LAMP[2] - z, h = cl(abs(D) / 1.6, 0.12, 1.5);
            Cast.shadow(g, S, x + sway, y, kk, { flip, lean: (X - LAMP[0]) * 0.28 * (D > 0 ? 1 : 0.4), lay: D > 0 ? h * 0.38 : -min(0.1, h * 0.2), alpha: 0.5, color: '#070c18' });
            return () => dusk(g, S, x + sway, y, kk, { flip }, '#33405e', dark); };
        const zm = walk + 0.12, zd = walk, dm = cl(0.86 - 1.3 * lit(zm), 0.12, 0.86), dd = cl(0.72 - 1.3 * lit(zd), 0.05, 0.72), ph = floor(s / 0.25 + 1e-4) % 6, sway = 4 * sin(s * PI / 0.75 + 0.6), dp = floor(s / 0.1875 + 1e-4) % 4;
        const man = dog(manBack(ph), { k: 2, light: [0, -0.8, 0.55], level: 0.02 }), mum = dog(['away1', awayPass, 'away2', awayPass][dp], { k: 2.1, pose: { jacket: '#c8161d' }, light: [0.1, -0.8, 0.5], level: 0.08 });
        const fm = CAM11.F / (zm - CAM11.cz), a = go(man, 0.62, zm, 0.0032, false, dm, sway), b = mum ? go(mum, -0.12, zd, U * 0.86, false, dd, 4 * sin(s * 8.6)) : () => {};
        a();
        const hnd = [P(0.62, 0, zm)[0] + sway - 65 * 0.0032 * fm, P(0, 0, zm)[1] - 240 * 0.0032 * fm], nk = P(-0.12, 0.7, zd), fd = CAM11.F / (zd - CAM11.cz); g.strokeStyle = '#1a1218'; g.lineWidth = max(1.6, 0.016 * fd); g.lineCap = 'round'; g.beginPath(); g.moveTo(...hnd); g.quadraticCurveTo((hnd[0] + nk[0]) / 2, (hnd[1] + nk[1]) / 2 + 0.012 * fd, nk[0] + 0.03 * fd, nk[1]); g.stroke();
        b();
        Store.show(g, near); Store.show(g, gate);
        // the puppy: up at the bars, a dark back with the corridor's light round it; it stretches, and stretches again
        const z = CAM11.cz + 1.13, f = CAM11.F / (z - CAM11.cz), [px, py] = P(-0.42, 0.0, z), hops = [0.72, 1.45, 2.9], H = hops.map((t) => (s > t && s < t + 0.3 ? sin(PI * (s - t) / 0.3) : 0)).reduce((a, b) => a + b, 0), sq = hops.map((t) => (s > t + 0.3 ? exp(-(s - t - 0.3) * 12) : s > t - 0.12 && s <= t ? 1 : 0)).reduce((a, b) => max(a, b), 0), cry = (s > 1.45 && s < 2.2) || (s > 2.9 && s < 3.4) ? 1 : s >= 3.4 ? 2 : 0;
        const S = maybe('pupLook', { k: 3.7, light: [0.75, -0.5, 0.06], level: 0.02, head: { rot: [-0.08, -0.34, -0.2][cry], ear: 'up' } }), up = 5 * sin(s * 3.1) * (cry === 1 ? 1 : 0.4);
        if (S) { g.fillStyle = '#060a14'; g.globalAlpha = 0.6 - 0.3 * H; g.beginPath(); g.ellipse(px + 6, py + 8, 92 - 26 * H, 13, 0, 0, 7); g.fill(); g.globalAlpha = 1; Cast.put(g, S, px, py + 6 - 34 * H, U * f, { mul: ['#3a4766', 0.72], rot: -0.012 * up + 0.05 * H, sy: 1 + 0.004 * up - 0.05 * sq + 0.03 * H }); }
    });

    // ==== A12 · the tunnel ============================================================================
    // Far to near: wall and floor under the lamps · the same wall and floor in the stadium's white, behind its torn edge ·
    // the white itself, at the right · man 2 (far leg, near leg, coat) · dog 2 · her man · shadow, she · lead, hand · dog 3.
    const TUN = { v: 265, k: 2.15, wall: 0.78, H: 497, base: 733, feet: 806, gap: 1288 };
    const lampX = (n) => 880 + n * TUN.gap;   // in the wall's own px, at the first bass note one hangs over her
    const tunLight = (x, y) => { let l = 0; for (let n = -1; n < 5; n++) { const d = hypot((x - lampX(n)) * 0.8, y - 175); l += (y > 150 ? 1 : 0.55) * 0.75 / (1 + (d / 210) ** 2.1); } return l; };
    const lampTone = (x, y, base, dv = 0) => { const l = tunLight(x, y), v = cl(base + dv + l * 0.72); return mixC(WASH(v), WARM(v), cl(1.25 * (l - 0.1) / (l + 0.3))); };
    const dayTone = (x, y, base, dv = 0) => { const v = cl(0.36 + base * 1.45 + dv * 1.1 - 0.0003 * abs(y - 300)); return mixC(WASH(v), hex('#fff6dc'), sm(0.5, 1, v) * 0.6); };   // the same wall with the stadium's white on it
    const paintTunnel = (lit) => (g, k) => {
        const W = 4600, S = sheet([-60, -20, W, 780], k, 'tunnel'), r = S.r, dado = 436, tunTone = lit ? dayTone : lampTone;
        G.lay(S, G.polyMask(S, [[-60, -20], [W, -20], [W, 760], [-60, 760]]), (x, y) => tunTone(x, y, (y > dado ? 0.09 : 0.24) - 0.13 * sm(160, -20, y), (r() - 0.5) * 0.04), 0.02, { w: 40, l: 180, dry: 0.15 });
        // tiles, half laid; the rows close up where the vault turns over
        let y = dado, row = 0; while (y > -30) { const h = 46 * (y > 190 ? 1 : max(0.3, 1 - (190 - y) / 260)); for (let x = -60 - (row % 2 ? 46 : 0); x < W; x += 92) { const cx = x + 46, cy = y - h / 2, q = r(), gone = G.fbm(cx * 0.006 + 3, cy * 0.01 + 8), T = 0.26 - 0.15 * sm(170, -20, cy) - 0.1 * sm(0.55, 0.72, G.fbm(cx * 0.003, cy * 0.004 + 5)); if (gone > 0.7 && q > 0.2) { G.stroke(S, cx, cy, 84, h * 0.86, 0, mixC(tunTone(cx, cy, 0.1), hex('#4a3630'), 0.5), { dry: 0.4 }); continue; }
            G.stroke(S, cx, cy, 86, h * 0.84, (r() - 0.5) * 0.02, tunTone(cx, cy, T, (r() - 0.5) * 0.08), { dry: 0.15 + 0.35 * r(), rag: 0.15 }); if (q < 0.35) G.stroke(S, cx - 12 + 20 * r(), cy - h * 0.18, 30 + 26 * r(), h * 0.16, -0.03, tunTone(cx, cy, T, 0.17), { dry: 0.55 }); if (q > 0.9) G.line(S, [[x + 10 + 60 * r(), y - h], [x + 30 + 30 * r(), cy], [x + 20 + 50 * r(), y]], 1.6, tunTone(cx, cy, T - 0.2), { dry: 0.3 }); }
            G.line(S, [[-60, y], [W / 2, y + 1], [W, y]], 2.2, WASH(0.12), { dry: 0.6, a: 0.7 }); y -= h; row++; }
        // damp that ran from the joints of the vault, soot over each lamp
        for (let i = 0; i < 150; i++) { const x = W * r(), l = 60 + 240 * r(); G.stroke(S, x, 20 + l / 2 + 60 * r(), l, 6 + 16 * r(), 1.57, mixC(tunTone(x, 200, 0.14), hex('#1c3834'), 0.4), { dry: 0.85, a: 0.6 }); }
        // the dado: dark glazed brick, its capping, scuffs at the height of a dog
        for (let yy = dado + 26, n = 0; yy < 740; yy += 30, n++) for (let x = -60 - (n % 2 ? 55 : 0); x < W; x += 110) { const c = tunTone(x + 55, yy, 0.12 - 0.05 * sm(620, 740, yy), (r() - 0.5) * 0.06); G.stroke(S, x + 55, yy, 103, 25, 0, mixC(c, hex('#12302f'), 0.35), { dry: 0.2 + 0.4 * r(), rag: 0.2 }); if (r() < 0.4) G.stroke(S, x + 40 + 30 * r(), yy - 7, 40 + 30 * r(), 3.4, 0, tunTone(x + 55, yy, 0.12, 0.2), { dry: 0.7 }); }
        for (let i = 0; i < 260; i++) { const x = W * r(), yy = 500 + 130 * (r() + r() - 1) * 0.8; G.stroke(S, x, yy, 30 + 90 * r(), 2 + 5 * r(), (r() - 0.5) * 0.2, tunTone(x, yy, 0.12, r() < 0.6 ? 0.12 : -0.06), { dry: 0.95, a: 0.8 }); }
        G.stroke(S, W / 2 - 60, dado + 4, W + 100, 17, 0, WASH(0.1), { dry: 0.05, rag: 0 }); for (let x = -60; x < W; x += 130) G.line(S, [[x, dado - 3], [x + 64, dado - 3.6], [x + 126, dado - 3]], 3, tunTone(x + 60, dado, 0.3, 0.14), { dry: 0.5 });
        // a pipe along the wall with its brackets, and the lamps in their cages
        for (let x = -60; x < W; x += 100) { G.line(S, [[x, 92], [x + 101, 92]], 15, WASH(0.06), { dry: 0.02, wob: 0.05 }); G.line(S, [[x, 88], [x + 99, 88]], 3, tunTone(x + 50, 110, 0.3, 0.1), { dry: 0.5 }); } for (let x = 120; x < W; x += 430) G.stroke(S, x, 92, 12, 27, 0, WASH(0.1), { dry: 0.1, rag: 0 });
        for (let n = 0; n < 4; n++) { const x = lampX(n), L = 176; for (let i = 0; i < 150; i++) { const a = r() * 6.283, d = 30 + 150 * r() ** 1.2, f = exp(-(d - 30) / 60); G.stroke(S, x + cos(a) * d, L + sin(a) * d * 0.9, 26 + 40 * r(), 7 + 8 * r(), a + 1.57 + (r() - 0.5) * 0.4, WARM(0.62 + 0.34 * f), { dry: 0.75 + 0.3 * r(), a: lit ? 0 : 0.25 + 0.55 * f }); }
            if (lit) { G.line(S, [[x - 20, L - 30], [x - 150, L - 18], [x - 300, L - 6]], 60, dayTone(x, L, 0.02, -0.06), { dry: 0.35, tip: [4, 120] }); }
            G.line(S, [[x, 92], [x, L - 44]], 9, IRON(0.06), {}); G.lay(S, G.polyMask(S, [[x - 34, L - 24], [x - 20, L - 44], [x + 20, L - 44], [x + 34, L - 24]]), () => IRON(0.1 + 0.1 * r()), 0, { w: 8, dry: 0.1 }); const gl_ = [[x - 24, L - 24], [x + 24, L - 24], [x + 26, L + 8], [x + 14, L + 32], [x - 14, L + 32], [x - 26, L + 8]]; G.lay(S, G.polyMask(S, gl_, true), (a, b) => (hypot(a - x, b - L) < 15 ? hex('#fffbe6') : WARM(0.9 + 0.1 * r())), 1.2, { w: 9, l: 18, dry: 0.05 });
            for (const u of [-1, -0.36, 0.36, 1]) G.line(S, [[x + u * 26, L - 24], [x + u * 30, L + 6], [x + u * 13, L + 38]], 3.2, hex('#0d1420'), { dry: 0 }); for (const v of [-6, 14]) G.line(S, [[x - 31, L + v], [x, L + v + 5], [x + 31, L + v]], 3, hex('#0d1420'), { dry: 0 }); }
        G.stroke(S, W / 2 - 60, 742, W + 100, 26, 0, WASH(0.05), { dry: 0.1, rag: 0 });
        return solid(G.toCanvas(S));
    };
    const paintTunFloor = (lit) => (g, k) => {
        const W = 6600, S = sheet([-60, 730, W, 176], k, 'tunfloor'), r = S.r, tn = (x, y, dv) => { const z = (y - 497) / 236, wx = 800 + (x - 800) / z; let l = 0; for (let n = 0; n < 4; n++) l += exp(-(((wx - lampX(n)) / 230) ** 2)); if (lit) return dayTone(x, 300, 0.2 + 0.1 * (G.fbm(x * 0.004, y * 0.02) - 0.5), dv); const v = cl(0.12 + 0.06 * (G.fbm(x * 0.004, y * 0.02) - 0.5) + 0.27 * l + dv); return mixC(WASH(v), WARM(v), cl(l * 0.8)); };
        G.lay(S, G.polyMask(S, [[-60, 730], [W, 730], [W, 906], [-60, 906]]), (x, y) => tn(x, y, (r() - 0.5) * 0.04), 0, { w: 16, l: 150, dry: 0.2 });
        for (let i = 0; i < 3800; i++) { const y = 734 + 172 * r(), x = -60 + W * r(), q = (y - 497) / 300; G.stroke(S, x, y, (40 + 130 * r()) * q, (2 + 7 * r()) * q, (r() - 0.5) * 0.03, tn(x, y, (r() - 0.5) * 0.12), { dry: 0.7 + 0.3 * r() }); }
        for (let i = 0; i < 700; i++) { const y = 770 + 120 * r(), n = floor(r() * 4), z = (y - 497) / 236, x = 800 + (lampX(n) + (r() + r() + r() - 1.5) * 190 - 800) * z; G.stroke(S, x, y, 40 + 110 * r(), 3 + 6 * r(), (r() - 0.5) * 0.03, lit ? hex('#fffbe8') : WARM(0.55 + 0.4 * r()), { dry: 0.7 + 0.3 * r(), a: 0.8, tooth: 0.25 }); }
        for (const y of [752, 800, 862]) G.line(S, [[-60, y], [W / 2, y + 1], [W, y]], 2.4, WASH(0.05), { dry: 0.5, a: 0.7 });
        return solid(G.toCanvas(S));
    };
    const paintWhite = (g, k) => {   // the mouth of the tunnel: an edge of dry strokes, then solid light
        const S = sheet([-1000, -60, 3080, 1020], k, 'white'), r = S.r;
        for (let i = 0; i < 700; i++) { const u = r(), x = -420 + 560 * u, y = -40 + 980 * r(); G.stroke(S, x, y, 200 + 300 * r(), 20 + 46 * r(), (y - 430) * 0.0002, mixC(hex('#9fb4b0'), hex('#fdf7e2'), cl(0.15 + u * 1.1)), { dry: 0.9 - 0.7 * u + 0.2 * r(), a: 0.3 + 0.7 * u, rag: 3, tooth: 0.25 }); }
        G.lay(S, G.polyMask(S, [[60, -60], [2080, -60], [2080, 960], [60, 960]]), () => mixC(hex('#f6efd8'), hex('#fffdf2'), r()), 0.02, { w: 60, l: 300, dry: 0.12 });
        return solid(G.toCanvas(S));
    };
    const bassAt = [51.05, 53.88, 56.8, 59.71], bass = (t, w = 3.2) => { let v = 0; for (const b of bassAt) if (t >= b - 0.02) v = exp(-(t - b) * w); return v; };
    // his leg: the planted shoe stays on its tile while his body goes on over it
    function shoeLeg(g, x, y, k, d, o, fine) {   // d: ground covered, in units; o(S, x, y, k) puts the drawing
        const n = 500 / 6, u = ((d / n) % 6 + 6) % 6, i = floor(u), f = u - i - 0.5, S = maybe('walkShoe' + (i + 1), { k: fine, light: [0.2, -0.75, 0.5], level: 0.03 }); if (!S) return;
        const st = i < 4 ? 1 : 0; g.save(); g.translate(x - st * f * n * k, y); g.transform(1, 0, -st * f * n / 330, 1, 0, 0); o(S, 0, 0, k); g.restore();
    }
    // the skirts of his jacket, over the legs: they go out of the picture at the top
    const coatSide = { name: 'coatSide', box: [-110, -300, 220, 380], at: [0, 0], mats: { suit: '#262a40' }, parts: [{ n: 'back', mat: 'suit', p: [[-70, -310], [40, -310], [52, -120], [50, 40], [40, 62, 1], [-20, 66], [-66, 52, 1], [-74, -60], [-72, -200]], flat: 0.12, bumps: [[-30, 10, 16, 40, 0.1, 2.6], [20, -10, 14, 44, -0.1, -2]] }, { n: 'front', mat: 'suit', p: [[10, -310], [64, -310], [74, -160], [78, 20], [66, 50], [44, 60, 1], [34, 20], [22, -140]], flat: 0.15 }, { n: 'flap', mat: 'suit', p: [[-26, -64, 1], [26, -72, 1], [28, -44, 1], [-24, -36, 1]], flat: 0.4 }], marks: [{ line: [[-46, 54], [-48, -20], [-44, -90]], w: 1.4, c: 'ink', a: 0.6 }, { line: [[34, 20], [22, -140], [12, -300]], w: 1.2, c: 'light', a: 0.2 }] };
    // The straps of the muzzle meet behind her head: the lower one goes up to the nape, and the ear lies over both.
    // S: the drawing with its muzzle, bare: the same without (the ear is taken from it)
    const lacedOf = new Map(), laced = (S, bare_, pose, head) => {
        if (!S || !bare_) return S; let v = lacedOf.get(S.c); if (v) return v;
        const d = Galga.D[pose]({ head }), P = d.face.P, c = document.createElement('canvas'), k = S.c.width / S.box[2], up = Galga.open(P([[-10.4, 12], [-11.6, 6], [-12, 0], [-9, -6]]), 6); c.width = S.c.width; c.height = S.c.height; const q = c.getContext('2d');
        q.drawImage(S.c, 0, 0); q.setTransform(k, 0, 0, k, -S.box[0] * k, -S.box[1] * k); q.strokeStyle = '#2a1c1c'; q.lineWidth = 2.2; q.lineCap = q.lineJoin = 'round'; q.beginPath(); up.forEach(([x, y], i) => (i ? q.lineTo(x, y) : q.moveTo(x, y))); q.stroke();
        q.beginPath(); Galga.closed(q, d.parts.find((e) => e.n === 'ear').p); q.clip(); q.drawImage(bare_.c, S.box[0], S.box[1], S.box[2], S.box[3]);
        lacedOf.set(S.c, (v = { ...S, c })); return v;
    };
    // where a slanted line crosses her neck in a drawing: the two ends of the collar, in its units
    const necks = new Map(), neckOf = (pose) => { let v = necks.get(pose); if (!v) { const ys = []; for (const q of Galga.D[pose]().parts) { if (!/body|neck|chest|trunk/.test(q.n)) continue; q.p.forEach((a, i) => { const b = q.p[(i + 1) % q.p.length], f = ([x, y]) => x - (312 + (y - 40) * 0.3), u = f(a), w = f(b); if (u * w <= 0 && u !== w) ys.push(a[1] + (b[1] - a[1]) * u / (u - w)); }); } const y0 = min(...ys, 200), y1 = Math.max(...ys, y0 + 20); necks.set(pose, (v = ys.length > 1 ? [[312 + (y0 - 40) * 0.3 - 195, y0 - 200], [312 + (y1 - 40) * 0.3 - 195, y1 - 200]] : null)); } return v; };
    Film.add('A12', (g, s, sh, env) => {
        const { v, k, wall, H, base, feet } = TUN, d = v * s, wx = d * k * wall, t = sh.t, kk = env.k;
        const wl = [0, 1].map((q) => plate('tunnel' + q, env, [-60, -20, 4600, 780], paintTunnel(q), tunLight, lampTone, dayTone, TUN)), fl = [0, 1].map((q) => plate('tunfloor' + q, env, [-60, 730, 6600, 176], paintTunFloor(q), dayTone, TUN)), white = plate('white', env, [-1000, -60, 3080, 1020], paintWhite);
        const place = (q, i) => { show(q, { ...wl[i], x: wl[i].x - wx }); const f = fl[i]; for (let y = 730; y < 902; y += 4) { const z = (y + 2 - H) / (base - H); q.drawImage(f.c, 0, (y - 730) * kk, f.w * kk, 4 * kk, f.x - wx * z, y, f.w, 4.4); } };
        place(g, 0);
        // the white of the stadium comes along the wall: its front is a torn edge, and each bass note throws it further
        const end = sh.u ** 1.6, hit = bass(t, 1.9) * (t < 52 ? 0.35 : 1), front = 2150 - 1500 * end - 210 * hit;
        const L = Motion.layer(env, 'a2-day', (q) => { q.clearRect(0, 0, 1600, 900); q.save(); q.transform(1, 0, -0.32, 1, 0, 0); q.drawImage(white.c, white.x + front + 160, white.y, white.w, white.h); q.restore(); q.globalCompositeOperation = 'source-in'; const T = Motion.layer(env, 'a2-day2', (p) => place(p, 1)); q.drawImage(T, 0, 0, 1600, 900); q.globalCompositeOperation = 'source-over'; });
        g.globalAlpha = 0.92; g.drawImage(L, 0, 0, 1600, 900); g.globalAlpha = 1;
        g.save(); g.transform(1, 0, -0.32, 1, 0, 0); g.globalAlpha = 0.9; g.drawImage(white.c, white.x + 160 + 3150 - 1480 * end - 420 * hit * sh.u, white.y, white.w, white.h); g.restore(); g.globalAlpha = 1;
        // the light that falls on a back at x: a lamp of the wall, and the white from the right
        const near_ = (x) => { let b = 9e9; for (let n = 0; n < 4; n++) { const e = x - (lampX(n) - wx); if (abs(e) < abs(b)) b = e; } return b; }, lampOn = (x, w = 250) => exp(-((near_(x) / w) ** 2)), dayOn = (x) => sm(-620, 160, x - front);
        const cyc = (lag) => 'walk' + (1 + floor((((d + lag) / 17) % 8 + 8) % 8)), one = (x, y, kz, lag, number, coat, dim) => {
            const L = lampOn(x + 40), D = dayOn(x + 120), o = { k: 2.25, number, muzzle: 1 }, S = (light, level) => { const [a, b] = [1, 0].map((muzzle) => (coat ? kin(cyc(lag), coat, { ...o, muzzle, light, level }) : dog(cyc(lag), { ...o, muzzle, light, level }))); return laced(a, b, cyc(lag)); }, lo = S([0.85, -0.42, 0.28], coat === 'black' ? -0.08 : -0.02), up = S([0.05, -0.85, 0.4], 0.1);
            Cast.shadow(g, lo, x, y, kz, { lay: 0.17, lean: lerp(cl(-near_(x) / 420, -1.1, 1.1), 1.15, D), alpha: 0.55, color: '#070c18' });
            dusk(g, lo, x, y, kz, {}, coat ? '#33415e' : '#46587c', cl(dim * (1 - 0.75 * D))); if (L > 0.03) Cast.put(g, up, x, y, kz, { alpha: L * (1 - 0.7 * D), mul: ['#ffdfa8', 0.35] }); };
        const man = (x, y, kz, lag, dark) => { const e = (q) => cl(dark + q - 0.4 * lampOn(x) - 0.45 * dayOn(x)), leg = (q, X, Y, K, G_, z) => { shoeLeg(g, X, Y, K, G_, (S, x_, y_, k_) => dusk(g, S, x_, y_, k_, {}, '#2c3856', e(q)), 2); }; leg(0.2, x + 6, y - 10, kz * 0.98, (d + lag) / 0.85 + 250); return () => { leg(0, x, y, kz, (d + lag) / 0.85); const S = maybe(coatSide, { k: 2, light: [0.1, -0.8, 0.5], level: 0.03 }), w = (d + lag) / 0.85 / 250 * 2 * PI; if (S) dusk(g, S, x + 2, y - (318 + 5 * cos(w)) * kz, kz * 1.12, { rot: 0.012 * sin(w / 2) }, '#2c3856', e(0)); }; };
        // number 2 and his man, further back; then she and hers
        man(300, feet - 24, k * 0.82, 90, 0.72)(); one(196, feet - 20, k * 0.95, 61, 2, 'black', 0.6);
        const X = 915 + 10 * sin(s * 1.1), nearLeg = man(X + 176, feet - 14, k * 0.87, 0, 0.66); nearLeg();
        one(X, feet, k, 0, 1, null, 0.5);
        // the lead goes from her collar up to his hand, at the very edge of the picture
        const w = d / 0.85 / 250 * PI, nk = neckOf(cyc(0)) ?? [[116, -178], [126, -148]], [ca, cb] = nk.map(([a, b]) => [X + a * k, feet + b * k]), nx = lerp(ca[0], cb[0], 0.12) + 2, ny = lerp(ca[1], cb[1], 0.12), hx = X + 262 + 10 * sin(w), hy = 74 + 6 * cos(w * 2), hand = maybe(bare('handLead', 'lead'), { k: 2.2, light: [0.1, -0.8, 0.5], level: 0.04 });
        g.lineCap = 'butt'; for (const [c, q, o] of [['#120d16', 15, 0], ['#6b3d24', 10, 0], ['#b0713c', 2.4, -3]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); g.moveTo(ca[0] + o, ca[1] + 1); g.quadraticCurveTo((ca[0] + cb[0]) / 2 + 9 + o, (ca[1] + cb[1]) / 2, cb[0] + o, cb[1] - 1); g.stroke(); }
        for (const [c, q, o] of [['#120d16', 10, 0], ['#8a5630', 4.6, -1.6]]) { g.strokeStyle = c; g.lineWidth = q; g.lineCap = 'round'; g.beginPath(); g.moveTo(hx + o, hy + 6); g.quadraticCurveTo((hx + nx) / 2 + 8 + o, (hy + ny) / 2 + 10, nx + o, ny); g.stroke(); }
        g.strokeStyle = '#120d16'; g.lineWidth = 8; g.beginPath(); g.moveTo(hx - 3, hy + 20); g.quadraticCurveTo(hx - 34, hy + 84, hx - 13, hy + 92); g.quadraticCurveTo(hx + 6, hy + 84, hx + 5, hy + 24); g.stroke();
        if (hand) dusk(g, hand, hx, hy, k * 0.95, {}, '#46587c', cl(0.5 - 0.4 * lampOn(hx) - 0.4 * dayOn(hx)));
        // number 3, on our side: a head and shoulders that come up at the edge
        one(-330 + 150 * sh.u, feet + 118, k * 1.36, 30, 3, 'brindle', 0.75);
    });

    // ==== A13 · her head, and the white ================================================================
    // Far to near: tiles going by · the white, from the right · her neck and head, the wires · the white over her · slips, dust.
    const paintNearTiles = (g, k) => {
        const S = sheet([-60, -40, 3400, 980], k, 'neartiles'), r = S.r, tn = (x, y, b, dv) => { const l = 0.6 * exp(-(((x - 760) / 420) ** 2)) * sm(1000, 0, y), v = cl(b + dv + l * 0.6); return mixC(WASH(v), WARM(v), cl(l * 1.5)); };
        G.lay(S, G.polyMask(S, [[-60, -40], [3340, -40], [3340, 940], [-60, 940]]), (x, y) => tn(x, y, 0.13, (r() - 0.5) * 0.04), 0, { w: 50, l: 230, dry: 0.15 });
        for (let y = 640, n = 0; y > -60; y -= 128, n++) for (let x = -60 - (n % 2 ? 128 : 0); x < 3340; x += 256) { const q = r(); if (q < 0.06) continue; for (let i = 0; i < 6; i++) G.stroke(S, x + 60 + 130 * r(), y - 18 - 92 * r(), 110 + 70 * r(), 34 + 20 * r(), (r() - 0.5) * 0.05, tn(x + 128, y - 64, 0.17 - 0.07 * sm(0.5, 0.7, G.fbm(x * 0.002, y * 0.003)), (r() - 0.5) * 0.06), { dry: 0.35 + 0.4 * r(), rag: 0.8 }); G.line(S, [[x + 14, y - 118], [x + 130, y - 119], [x + 236, y - 118]], 5, tn(x + 128, y - 64, 0.17, 0.12), { dry: 0.7 }); }
        for (let y = 700; y < 940; y += 86) for (let x = -60; x < 3340; x += 290) G.stroke(S, x + 145 + (y % 2) * 60, y, 276, 74, 0, mixC(tn(x, y, 0.08, (r() - 0.5) * 0.04), hex('#12302f'), 0.35), { dry: 0.3 + 0.3 * r(), rag: 0.5 });
        G.stroke(S, 1640, 652, 3460, 34, 0, WASH(0.05), { dry: 0.08, rag: 0 }); G.line(S, [[-60, 638], [1640, 639], [3340, 638]], 5, tn(760, 640, 0.2, 0.1), { dry: 0.6 });
        return solid(G.toCanvas(S));
    };
    Film.add('A13', (g, s, sh, env) => {
        const tiles = plate('neartiles', env, [-60, -40, 3400, 980], paintNearTiles), white = plate('white', env, [-1000, -60, 3080, 1020], paintWhite), rise = 0.12 * seg(s, 0, 1.4) + 0.88 * seg(s, 0.7, 3.2) ** 1.7, hit = sh.t >= 59.7 ? exp(-(sh.t - 59.71) * 2) : 0;
        Store.show(g, tiles, -90 - 560 * s, 0);
        const wx = 1330 - 1790 * rise - 40 * hit; g.save(); g.transform(1, 0, -0.16, 1, 0, 0); Store.show(g, white, wx + 80, 0); g.restore();
        // she walks: the head goes down and up with each step of the forelegs
        const step = sh.t * 265 / 17, w = step / 8 * 4 * PI, K = 7.6 + 0.6 * sh.u, x = 640 - 40 * sh.u, y = 446 + 7 * sin(w - 1.4), rot = 0.012 * sin(w - 1), pose = 'walk' + (1 + floor(step) % 8), blink = s > 1.02 && s < 1.16 ? 0 : s > 0.98 && s < 1.2 ? 0.5 : 1 - 0.38 * sm(1.6, 2.9, s);
        const eye = blink > 0.9 ? 1 : blink > 0.7 ? 0.8 : blink > 0.55 ? 0.62 : blink > 0.2 ? 0.5 : 0, crop = [250, 0, 186, 150], o = { number: 1, muzzle: 1, k: 7.8, crop, brush: 1.35, head: { eye } };
        const strung = (l) => laced(dog(pose, { ...o, ...l }), dog(pose, { ...o, ...l, muzzle: 0 }), pose, { eye }), dim = strung({ light: [-0.35, -0.75, 0.45], level: 0.0 }), lit = strung({ light: [0.86, -0.36, 0.34], level: 0.14 }), A = sm(0.1, 0.62, rise), lampL = exp(-(((-90 - 560 * s + 760 - 640) / 380) ** 2));
        const put = (S, q) => { const [ax, ay] = [365, 62]; g.save(); g.translate(x, y); g.rotate(rot); g.scale(K, K); g.translate(-ax, -ay); g.globalAlpha *= q.alpha ?? 1; Cast.put(g, S, S.at[0], S.at[1], 1, q); g.restore(); };
        // (the joint of jaw and neck is painted thin: something of its own colour goes under it)
        const bareHead = Galga.D[pose](), jaw = bareHead.parts.find((q) => q.n === 'jaw'), chin = bareHead.face.P([[30, 45], [20, 46], [8, 45.4], [4, 40], [8, 32], [28, 34]]), under = (c, a) => { if (!jaw || a <= 0) return; g.save(); g.translate(x, y); g.rotate(rot); g.scale(K, K); g.translate(-365, -62); g.globalAlpha = a; g.fillStyle = c; g.beginPath(); Galga.closed(g, jaw.p); g.fill(); g.beginPath(); Galga.closed(g, chin); g.fill(); g.restore(); }; under('#1a2740', 1); under('#2c4769', A);
        put(dim, { mul: ['#42547a', 1] }); const day = cl(0.38 + 0.5 * lampL); if (A < 1) put(dim, { alpha: day }); if (A > 0) put(lit, { alpha: A });
        // it eats her from the nose back
        const over = sm(0.72, 1, rise); if (over > 0) { g.save(); g.globalAlpha = 0.95 * over; g.drawImage(white.c, white.x + 1500 - 2050 * sm(0.6, 1.02, rise), white.y, white.w, white.h); g.restore(); }
        const r = Motion.rng('slips'); for (let i = 0; i < 60; i++) { const z = 0.4 + 0.9 * r(), sp = 190 + 260 * r(), x0 = 1700 * r(), y0 = 900 * r(), p = r() * 6.283, big = i < 14, a = cl((s - 0.5 - 1.2 * r()) * 1.6) * (1 - 0.5 * over), X = ((x0 - sp * z * s) % 1800 + 1800) % 1800 - 100, Y = y0 + 40 * sin(s * 1.6 + p) + 30 * z * s, w0 = big ? 26 * z : 2.6 * z, h = big ? 15 * z : 2 * z, f = big ? cos(s * 4 * z + p) : 1; if (a <= 0) continue;
            g.save(); g.globalAlpha = a * (big ? 0.95 : 0.8); g.translate(X, Y); g.rotate(p + s * (big ? 1.4 : 0.3)); g.fillStyle = f > 0 ? (rise > 0.75 ? '#c9b98f' : '#efe4c4') : '#9c8f78'; g.beginPath(); g.moveTo(-w0, -h * abs(f)); g.lineTo(w0 * 0.9, -h * abs(f) * 1.1); g.lineTo(w0, h * abs(f)); g.lineTo(-w0 * 0.94, h * abs(f) * 0.9); g.fill(); g.restore(); }
    });

    // ==== A14 · A15 · in the box =====================================================================
    // Far to near: her eye · what it mirrors (bars, stadium lamps, the hare) · the light on it · shadows of the bars that run
    // across · the dark boards of the box, open in one slit. A15: eye, mirror, the dark round it.
    const paintBox = (g, k) => {
        const S = sheet([-100, -200, 1800, 1300], k, 'box'), r = S.r, M = G.polyMask(S, [[-100, -200], [1700, -200], [1700, 1100], [-100, 1100]]);
        G.lay(S, M, (x, y) => mixC(hex('#04070f'), hex('#0b1424'), r() * (0.4 + 0.6 * G.fbm(x * 0.004, y * 0.02))), 0.02, { w: 60, l: 320, dry: 0.02 });
        // the slit is what is left open: its edges are dry, and it is not quite level
        const y = (x) => 452 - (x - 800) * 0.035, slit = G.polyMask(S, [[-100, y(-100) - 128], [500, y(500) - 146], [1100, y(1100) - 140], [1700, y(1700) - 120], [1700, y(1700) + 118], [1100, y(1100) + 140], [500, y(500) + 146], [-100, y(-100) + 130]]); wipe(S, slit);
        for (const e of [-1, 1]) for (let i = 0; i < 150; i++) { const x = -100 + 1800 * r(), q = 134 + 26 * (r() - 0.35); G.stroke(S, x, y(x) + e * (q + 6), 120 + 220 * r(), 10 + 24 * r(), -0.035, hex('#060a14'), { dry: 0.75 + 0.35 * r(), a: 0.9, tooth: 0.3 }); }
        return solid(G.toCanvas(S));
    };
    // What the eye mirrors, bent as on a ball: discs from the rim inwards on black, each one over the last. Clipped to
    // the iris and laid as light. draw(q, R) paints it flat in a disc of radius R.
    const glass = {}; function mirror(g, env, x, y, size, look, a, draw) {
        if (a <= 0) return; const u = size / 100, R = 34, n = Math.ceil(R * u * env.k * 1.1); for (const id of ['a', 'b']) { const c = (glass[id] ??= document.createElement('canvas')); if (c.width < 2 * n) c.width = c.height = 2 * n; const q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, c.width, c.height); if (id === 'a') { q.fillStyle = '#000'; q.fillRect(0, 0, c.width, c.height); } }
        const A = glass.a.getContext('2d'), B = glass.b.getContext('2d'), k = n / R; A.save(); A.setTransform(k, 0, 0, k, n, n); draw(A, R); A.restore(); B.setTransform(k, 0, 0, k, n, n);
        for (let i = 16; i > 0; i--) { const m = i / 16, z = 1.02 - 0.3 * m * m; B.save(); B.beginPath(); B.arc(0, 0, R * m, 0, 7); B.clip(); const h = R / z * 1.0; B.drawImage(glass.a, 0, 0, 2 * n, 2 * n, -h * z * z, -h * z * z, 2 * h * z * z, 2 * h * z * z); B.restore(); }
        g.save(); g.translate(x + (-3 + look[0] * 10) * 0.8 * u, y + (1 + look[1] * 6) * 0.8 * u); g.globalCompositeOperation = 'screen'; g.globalAlpha = a; g.drawImage(glass.b, 0, 0, 2 * n, 2 * n, -R * u, -R * u, 2 * R * u, 2 * R * u); g.restore();
    }
    // the hare, small and bright, with the streaks it leaves
    const hareIn = (q, R, u, a) => {
        const S = maybe('hareSide', { k: 1.5, pose: { arm: 0 }, light: [0.2, -0.9, 0.4], level: 0.3 }); if (a <= 0 || !S) return; const x = lerp(-R * 1.5, R * 1.5, u), y = R * (0.16 - 0.2 * sin(PI * u)); q.save(); q.globalAlpha = a;
        for (const [l, h, dy, c] of [[1.5, 0.03, -0.16, '#8fb6cc'], [2.1, 0.022, -0.05, '#d6e6e2'], [1.2, 0.028, 0.1, '#8fb6cc'], [1.8, 0.016, 0.17, '#5f8ca4']]) { q.fillStyle = c; q.beginPath(); q.moveTo(x - 0.2 * R, y + dy * R); q.lineTo(x - l * R, y + (dy + h * 0.5) * R); q.lineTo(x - 0.2 * R, y + (dy + h) * R); q.fill(); }
        Cast.put(q, S, x, y, R / 215, { rot: 0.24 * (u - 0.5) }); Cast.put(q, S, x, y, R / 215, { rot: 0.24 * (u - 0.5), alpha: 0.6, tint: ['#fffbe6', 0.7] }); q.restore();
    };
    // the bars of the box and the stadium's lights beyond them
    const trackIn = (q, R, a) => { q.save(); q.globalAlpha = a; q.fillStyle = '#2a4450'; for (let i = 0; i < 6; i++) { const x = (-1 + i * 0.36) * R; q.beginPath(); q.moveTo(x, -R); q.lineTo(x + R * 0.2, -R); q.lineTo(x + R * 0.18, R); q.lineTo(x + 0.02 * R, R); q.fill(); } q.fillStyle = '#d8b46c'; for (let i = 0; i < 6; i++) q.fillRect((-0.95 + i * 0.36) * R, -R * 0.36 + (i - 2.5) ** 2 * R * 0.018, R * 0.1, R * 0.045); q.restore(); };
    Film.add('A14', (g, s, sh, env) => {
        const box = plate('box', env, [-100, -200, 1800, 1300], paintBox), pass = seg(s, 1.42, 2.02), glint = pass > 0 && pass < 1 ? sin(PI * pass) : 0, crouch = io(seg(s, 2.0, 2.5)), hum = 0.5 + 0.5 * sin(s * 21) * seg(s, 0.4, 1.4);
        g.fillStyle = '#04070f'; g.fillRect(0, 0, 1600, 900);
        const breathe = 5 * sin(s * 2.4), size = 690 + 40 * sh.u + 34 * crouch, ex = 800 - 14 * crouch, ey = 452 + breathe * (1 - crouch) + 84 * crouch - 16 * exp(-(((s - 2.02) / 0.07) ** 2)), look = [lerp(lerp(-0.25, -0.75, io(seg(s, 0.7, 1.35))), 0.8, io(seg(s, 1.42, 1.98))), lerp(0.05, -0.15, crouch)];
        const lid = s > 0.52 && s < 0.6 ? 0.4 : s > 0.6 && s < 0.68 ? 0 : s > 0.68 && s < 0.77 ? 0.5 : lerp(0.98, 0.76, crouch);
        const pupil = lerp(lerp(0.62, 0.74, seg(s, 0.8, 1.4)), 0.34, sm(0.1, 0.6, pass)) + 0.24 * crouch;
        Cast.eye(g, 'gouache', ex, ey, size, { pupil, lid, look, glint: 0.8 }); if (lid > 0.6) { g.save(); g.beginPath(); g.ellipse(ex, ey + 0.055 * size, 0.4 * size, lerp(0.38, 0.28, crouch) * size, 0, 0, 7); g.clip(); mirror(g, env, ex, ey, size, look, 0.95, (q, R) => { trackIn(q, R, 0.55); hareIn(q, R, io(pass) * 0.5 + pass * 0.5, glint > 0 ? min(1, glint * 1.8) : 0); }); g.restore(); }
        // the light in the slit: dim and blue, and white for a moment when the hare goes by
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${[92, 116, 150].map((v) => round(lerp(v + 14 * hum * seg(s, 0.4, 1.4), 255, glint))).join(',')})`; g.fillRect(0, 0, 1600, 900); g.restore();
        // the shadows of the gate's bars run over her face as it passes
        if (glint > 0) { g.save(); g.globalAlpha = 0.6 * min(1, glint * 1.5); g.fillStyle = '#060a16'; for (let i = -2; i < 7; i++) { const x = i * 330 + 1500 - 1900 * pass; g.beginPath(); g.moveTo(x, 200); g.lineTo(x + 96, 200); g.lineTo(x + 56, 720); g.lineTo(x - 44, 720); g.fill(); } g.restore(); }
        const open = lerp(0.42, 1, io(seg(s, 0, 0.5))) * (1 - 0.12 * crouch); g.save(); g.translate(800, 452); g.scale(1.02, open); g.translate(-800, -452); Store.show(g, box); g.restore(); if (open < 0.999) { g.fillStyle = '#04070f'; g.fillRect(0, 0, 1600, 452 - 640 * open); g.fillRect(0, 452 + 640 * open, 1600, 900); }
    });
    Film.add('A15', (g, s, sh, env) => {
        // nothing but the eye: the dark up to the lids, the glint, the pupil opening
        const u = sh.u, dark = Store.get('a2-a15dark-1-' + env.k, () => { const c = document.createElement('canvas'); c.width = 1600 * env.k; c.height = 900 * env.k; const q = c.getContext('2d'); q.scale(env.k, env.k); q.fillStyle = '#03050c'; q.fillRect(0, 0, 1600, 900); q.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 26; i++) { q.globalAlpha = 0.11; q.beginPath(); q.ellipse(800, 494, 372 - i * 8.6, 262 - i * 6.4, 0, 0, 7); q.fill(); } return c; });
        g.fillStyle = '#03050c'; g.fillRect(0, 0, 1600, 900);
        Cast.eye(g, 'gouache', 786, 492, 772 + 40 * u, { pupil: 0.58 + 0.34 * io(u), lid: 0.8, look: [0.12, -0.1], glint: 1 }); g.save(); g.beginPath(); g.ellipse(786, 540, 300, 262, 0, 0, 7); g.clip(); mirror(g, env, 786, 492, 772 + 40 * u, [0.12, -0.1], 1, (q, R) => trackIn(q, R, 0.42)); g.restore();
        g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5a7090'; g.fillRect(0, 0, 1600, 900); g.restore(); g.drawImage(dark, 0, 0, 1600, 900);
    });
})();
