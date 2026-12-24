// The kennels, at night. One look frame (t = 1) of the film's slow third, in gouache.
//
// The run is a real room: x to the right, y up, z away from the eye, in metres; the eye is
// at the height of the dog's. The moon comes in by the window on the left wall, so the bars'
// shadow on the straw, on the dogs and the dogs' own shadow all come out of one function.
(() => {
    const DIR = 'sandbox/2026-12-24-greyhound/';
    const VX = 1290, VY = 430, EYE = 0.55, FOC = 1030;
    const at = (X, Y, z) => [VX + X * FOC / z, VY + (EYE - Y) * FOC / z];
    const floorAt = (x, y) => { const s = (y - VY) / EYE; return [(x - VX) / s, FOC / s]; };
    const WALL = { z: 2.697, s: 382 }, LEFT = -2.51;
    const MUM = { x: 262, y: 372, k: 2.02, z: 1.61, s: 640, base: 782, bars: 0.068 }, PUP = { x: 556, y: 671, k: 1.616, z: 1.508, s: 683, base: 807, bars: 0.03 };
    const DOOR = { x0: 1130, x1: 1470, spring: 128, crown: 74, base: 640 };
    // the shaft in the air: rays out of one point beyond the window
    const RAY = { x: -176, y: -130, a0: 0.436, a1: 0.99 };

    let G, sm, cl;
    // ---- the moon ---------------------------------------------------------------------
    // Light through the window's bars reaching (X, Y, z): 0..1.
    const M = 0.8, Q = 0.35, BAR = { g: 0.19, h: 0.019, o: 1.83 };
    // On a body the crossbar is left out: with it the stripes read as markings of the coat.
    function moon(X, Y, z, soft = 0.003, shift = 0, body = false) {
        const run = X - LEFT, y = Y + run * M, zw = z + run * Q + (body ? 0.15 * Y : 0);
        const e = soft + run * 0.0016;
        let v = sm(1.02 - e, 1.02 + e, y) * sm(2.38 + e, 2.38 - e, y) * sm(1.78 - e, 1.78 + e, zw) * sm(2.82 + e, 2.82 - e, zw);
        const g = body ? 0.076 : BAR.g, h = body ? 0.0082 : BAR.h, b = (zw + shift - BAR.o) / g, d = Math.abs(b - Math.round(b)) * g;
        v *= sm(h - e * 0.5, h + e, d);
        if (!body) v *= sm(0.02 - e * 0.5, 0.02 + e, Math.abs(y - 1.74));
        return v;
    }
    const cover = (b, D, x, y) => { const i = Math.floor(((x - D.x) / D.k - b.bx) * b.s), j = Math.floor(((y - D.y) / D.k - b.by) * b.s); return i < 0 || j < 0 || i >= b.w || j >= b.h ? 0 : b.A[j * b.w + i]; };
    // The floor at (X, z): the moon, less the dogs' shadows, less what fades towards the door.
    function floorLight(st, X, z) {
        let v = moon(X, 0, z); if (v <= 0) return 0;
        for (const [b, D] of [[st.mum, MUM], [st.pup, PUP]]) for (let o = -0.1; o <= 0.1; o += 0.05) {
            const t = (D.z + o - z) / Q; if (t < 0) continue;
            v *= 1 - cover(b, D, VX + (X - t) * D.s, D.base - t * M * D.s);
        }
        return v * (1 - 0.92 * sm(-0.3, 0.02, X));
    }
    // Contact shade round the dogs, at a point of the screen.
    function contact(st, x, y) {
        let v = 0;
        for (const [b, D] of [[st.mum, MUM], [st.pup, PUP]]) for (const [dx, dy, a] of [[-4, -10, 0.34], [-14, -20, 0.22], [-24, -34, 0.16], [6, -24, 0.14], [-40, -44, 0.1]]) v += a * cover(b, D, x + dx, y + dy);
        return Math.min(1, v);
    }

    // ---- palettes -----------------------------------------------------------------------
    let WASH, BRICK, STONE, STRAW, IRON;
    function palettes() {
        WASH = G.ramp(['#0a121e', '#0e1c2a', '#14293a', '#1d3a48', '#2b4f59', '#42696d', '#6b8d89', '#9fb6aa', '#d2d8c4']);
        BRICK = G.ramp(['#0f101c', '#191a28', '#23232f', '#302e38', '#413b40', '#574d4b', '#77685d']);
        STONE = G.ramp(['#080f19', '#0d1924', '#142632', '#1d3540', '#2c4a52', '#46666a', '#72908c', '#a9bcae']);
        STRAW = G.ramp(['#0c1420', '#13212d', '#1f323c', '#334644', '#55614c', '#857f58', '#b6a673', '#dccd9c', '#f4eccb']);
        IRON = G.ramp(['#070c15', '#0d1622', '#182734', '#2c4250', '#4d6a75', '#86a0a3', '#c4d0c6']);
    }
    const ang = (x, y) => Math.atan2(y - RAY.y, x - RAY.x);
    // How much the lit air stands in front of a point of the back wall.
    function air(x, y) { const a = ang(x, y), d = Math.hypot(x - RAY.x, y - RAY.y); return sm(RAY.a0 - 0.07, RAY.a0 + 0.1, a) * sm(RAY.a1 + 0.08, RAY.a1 - 0.08, a) * sm(1500, 300, d); }

    function wallTone(x, y) {
        let v = 0.27 + 0.13 * (G.fbm(x * 0.005, y * 0.008) - 0.5) * 2;
        v += 0.1 * air(x, y);
        v -= 0.13 * sm(260, -40, y) * sm(300, 700, x);           // the dark under the roof
        v += 0.1 * sm(190, 20, Math.hypot((x - 1010) * 0.8, (y - 510))); // counterchange: paler behind her chest
        v += 0.05 * sm(230, 40, Math.hypot(x - 1010, y - 240));          // and round the jacket
        v -= 0.07 * sm(260, 40, Math.hypot((x - 640) * 0.7, y - 520));   // darker behind her back
        v -= 0.12 * sm(1400, 1560, x);
        v -= 0.09 * sm(560, 640, y);
        return v;
    }
    // Temperature drifts over the whitewash: ultramarine and violet in the dark, green low down.
    function tinge(c, x, y) {
        const v = G.fbm(x * 0.0042 + 60, y * 0.006 + 8), a = sm(0.5, 0.72, v) * 0.5, b = sm(420, 640, y) * 0.42 * sm(0.62, 0.36, v);
        return G.mixC(G.mixC(c, [c[0] * 1.35 + 6, c[1] * 0.82, c[2] * 1.16 + 6], a), [c[0] * 0.95, c[1] * 1.08, c[2] * 0.72], b);
    }

    // ---- brickwork: each brick is one or two pulls of a flat brush ----------------------
    // P(u, v): the plane's point on screen; the joints are the ground colour left showing.
    function bricks(S, P, box, tone, o = {}) {
        const r = S.r, H = 0.0705, B = 0.238; let row = 0;
        for (let v = 0; v < box.v1; v += H, row++) {
            for (let u = box.u0 - (row % 2 ? B / 2 : 0) - r() * 0.012; u < box.u1; u += B) {
                const w = B - 0.010 + (r() - 0.5) * 0.006, a = P(Math.max(box.u0, u + 0.004), v + H / 2), b = P(Math.min(box.u1, u + w), v + H / 2), c = P(u + w / 2, v), d = P(u + w / 2, v + H);
                const x = (a[0] + b[0]) / 2, y = (a[1] + b[1]) / 2, len = Math.hypot(b[0] - a[0], b[1] - a[1]), h = Math.abs(d[1] - c[1]);
                if (len < 3 || x < S.x - 60 || y < S.y - 40 || x > S.x + S.w / S.k + 60) continue;
                const T = tone(x, y), an = Math.atan2(b[1] - a[1], b[0] - a[0]), lost = G.fbm(x * 0.011 + 9, y * 0.016 + 3), k = r();
                const see = sm(0.36, 0.62, lost + 0.22 * (T - 0.2) + (k - 0.5) * 0.16);   // how far this brick comes out of the dark
                if (see < 0.12) continue;
                const bare = G.fbm(x * 0.013 + 40, y * 0.02 + 11) + 0.08 * sm(430, 640, y) > 0.73 && k > 0.2;
                const t = T - 0.06 * (1 - see) + (r() - 0.5) * 0.09 * see, pick = (v) => (bare ? BRICK(v * 1.15) : tinge(WASH(v), x, y));
                G.stroke(S, x, y, len * (0.93 + r() * 0.08), h * (0.8 + r() * 0.13), an + (r() - 0.5) * 0.025, pick(t), { dry: 0.25 + 0.5 * (1 - see) + r() * 0.35, rag: 0.4, tint: 0.05, bend: (r() - 0.5) * 1.5 });
                if (r() < 0.65 * see) G.stroke(S, x + (r() - 0.5) * len * 0.4, y + (r() - 0.5) * h * 0.3, len * (0.3 + r() * 0.4), h * (0.35 + r() * 0.3), an, pick(t + (r() < 0.55 ? 0.055 : -0.05)), { dry: 0.75, rag: 0.8 });
                if (r() < 0.6 * see) G.line(S, [[a[0], a[1] + h * 0.46], [x, y + h * 0.47 + (r() - 0.5)], [b[0], b[1] + h * 0.46]], 1.6 + r() * 1.6, tinge(WASH(T - 0.17), x, y), { dry: 0.55, a: 0.8 });
                if (T > 0.27 && r() < 0.45 * see) G.line(S, [[a[0] + len * r() * 0.3, a[1] - h * 0.36], [b[0] - len * r() * 0.4, b[1] - h * 0.37]], 1.5, tinge(WASH(T + 0.13), x, y), { dry: 0.8 });
            }
        }
    }

    // ---- 1 · the corridor, seen through the gate ------------------------------------------
    function corridor(env) {
        const S = G.sheet({ x: 1090, y: 30, w: 420, h: 640 }, env.k, 'corridor'), r = S.r, A = -0.68, B = 0.72;
        const mist = (x, y) => { const d = Math.hypot((x - 1296) * 0.9, y - 330); return G.mixC(G.hex('#29434f'), G.hex('#41606a'), sm(260, 20, d)); };
        const fog = (z) => 1 - Math.exp(-(z - 2.4) / 6.5), C = (c, z, x, y) => G.mixC(c, mist(x, y), fog(z));
        const quad = (pts, col, an, o) => G.lay(S, G.polyMask(S, pts), col, an, o);
        quad([[1090, 30], [1510, 30], [1510, 670], [1090, 670]], (x, y) => mist(x, y), 0.05, { w: 34, dry: 0.2 });
        // floor and roof
        quad([at(A, 0, 13), at(B, 0, 13), at(B, 0, 2.3), at(A, 0, 2.3)], (x, y, q) => { const [X, z] = floorAt(x, y); return C(STONE(0.3 + 0.1 * (q() - 0.5) + 0.14 * sm(0.3, 0.02, Math.abs(X - 0.05))), z, x, y); }, 0, { w: 9, l: 60, dry: 0.45 });
        quad([at(A, 2.1, 13), at(B, 2.1, 13), at(B, 2.1, 2.6), at(A, 2.1, 2.6)], (x, y) => C(STONE(0.12), FOC * 1.55 / Math.max(20, VY - y), x, y), 0, { w: 12, l: 60, dry: 0.4 });
        for (let z = 12; z > 3; z -= 1.5) { const a = at(A, 2.1, z), b = at(B, 2.1, z); G.stroke(S, (a[0] + b[0]) / 2, a[1] + 0.05 * FOC / z, b[0] - a[0], 0.13 * FOC / z, 0, C(STONE(0.08), z, 1290, a[1]), { dry: 0.3 }); }
        // the end wall: a low door
        quad([at(A, 0, 13), at(B, 0, 13), at(B, 2.1, 13), at(A, 2.1, 13)], (x, y) => C(WASH(0.42), 11, x, y), 0, { w: 8, dry: 0.4 });
        quad([at(-0.2, 0, 13), at(0.36, 0, 13), at(0.36, 1.5, 13), at(-0.2, 1.5, 13)], (x, y) => C(STONE(0.05), 9, x, y), 1.57, { w: 6, dry: 0.3 });
        // the other runs, pier and gate, pier and gate
        for (let z = 11.7; z > 3; z -= 1.3) for (const X of [A, B]) {
            const z1 = z + 1.3, zp = z + 0.4, near = sm(5.5, 0.8, Math.abs(z - 8)), D = (c, q, x, y) => G.mixC(c, mist(x, y), fog(q) * 0.72);
            quad([at(X, 0, z1), at(X, 0, z), at(X, 2.1, z), at(X, 2.1, z1)], (x, y, q) => C(WASH(0.44 + 0.1 * (q() - 0.5) - 0.18 * sm(500, 640, y) - 0.12 * sm(260, 90, y)), z, x, y), X < 0 ? 0.1 : -0.1, { w: 8, l: 22, dry: 0.35 });
            quad([at(X, 0.02, z1 - 0.04), at(X, 0.02, zp), at(X, 1.55, zp), at(X, 1.62, (zp + z1) / 2), at(X, 1.55, z1 - 0.04)], (x, y, q) => D(STONE(0.02 + 0.06 * q()), z, x, y), 1.5, { w: 8, dry: 0.15 });
            for (let q = z1 - 0.08; q > zp; q -= 0.14) { const a = at(X, 0.03, q), b = at(X, 1.52, q); G.line(S, [a, b], 0.016 * FOC / q, G.mixC(C(IRON(0.55), q, a[0], 330), G.hex('#7d6247'), 0.5 * near * r()), { dry: 0.35 }); }
            for (const Y of [0.14, 0.9]) { const a = at(X, Y, z1), b = at(X, Y, zp); G.line(S, [a, b], 0.03 * FOC / z, C(IRON(0.42), z, a[0], a[1]), { dry: 0.3 }); }
            // the arris that looks at the lamp, and the jamb's shadow next to it
            const e = at(X, 0, zp), f = at(X, 1.55, zp); if (z < 8) { G.line(S, [[f[0], Math.max(40, f[1])], e], 0.03 * FOC / z, G.mixC(C(WASH(0.62), z, e[0], 300), G.hex('#94703f'), 0.7 * near), { dry: 0.6 }); }
        }
        // the wet gutter carries the lamp to the threshold
        for (let i = 0; i < 90; i++) { const y = 500 + 165 * r() ** 0.8, w = 5 + (y - 480) * 0.16, x = 1296 + (r() - 0.5) * w * 1.7; G.stroke(S, x, y, w * (0.7 + r()), 1.6 + (y - 480) * 0.018, 0, G.mixC(G.hex('#a8743c'), G.hex('#4c5250'), sm(500, 650, y) * 0.8 + r() * 0.2), { dry: 0.7 }); }
        return S;
    }
    // The lamp and the lit mist round it: broken strokes, warm to cold.
    function lamp(env) {
        const S = G.sheet({ x: 1130, y: 60, w: 340, h: 480 }, env.k, 'lamp'), r = S.r, cx = 1296, cy = 303;
        for (let i = 0; i < 420; i++) {
            const q = Math.sqrt(1 - i / 420), d = 6 + 96 * q * (0.6 + 0.6 * r()), a = r() * 6.283, x = cx + Math.cos(a) * d * 0.9, y = cy + 6 + Math.sin(a) * d * 0.95 + d * 0.2, near = sm(100, 6, d);
            if (r() > 0.12 + near * 1.1) continue;
            G.stroke(S, x, y, 9 + d * 0.42 * (0.5 + r()), 3 + d * 0.09, (r() - 0.5) * 0.7 + 0.2, G.mixC(G.hex('#4a5c5c'), G.hex('#b98548'), near ** 1.6), { dry: 0.7 + 0.35 * r(), a: 0.35 + 0.5 * near });
        }
        G.line(S, [[cx + 1, 60], [cx, 180], [cx, cy - 18]], 1.8, G.hex('#141d28'), { dry: 0.3 });
        G.lay(S, G.polyMask(S, [[cx - 5, cy - 20], [cx + 5, cy - 20], [cx + 9, cy - 13], [cx + 22, cy - 5], [cx + 23, cy - 1], [cx - 23, cy - 1], [cx - 22, cy - 5], [cx - 9, cy - 13]]), (x) => (x < cx - 6 ? G.hex('#2d3f46') : G.hex('#141c26')), 0.3, { w: 6, dry: 0.15 });
        G.stroke(S, cx, cy + 1, 36, 5, 0, G.hex('#e2a552'), { dry: 0.25 }); G.stroke(S, cx, cy + 4, 13, 9, 0, G.hex('#ffdf9c'), { dry: 0.1 });
        return S;
    }

    // ---- 2 · the walls --------------------------------------------------------------------
    const doorPath = (e = 0) => { const c = (DOOR.x0 + DOOR.x1) / 2, w = (DOOR.x1 - DOOR.x0) / 2 + e, p = [[c - w, DOOR.base + 40], [c - w, DOOR.spring]]; for (let i = 1; i < 24; i++) { const u = -1 + i / 12; p.push([c + u * w, DOOR.spring - (DOOR.spring - DOOR.crown + e * 0.8) * Math.sqrt(1 - u * u * 0.999) ** 1.0]); } p.push([c + w, DOOR.spring], [c + w, DOOR.base + 40]); return p; };
    const WIN = { z0: 2.08, z1: 2.5, y0: 0.98, y1: 1.42, d: 0.22 };
    const winQuad = (X, z0 = WIN.z0, z1 = WIN.z1) => [at(X, WIN.y1, z0), at(X, WIN.y1, z1), at(X, WIN.y0, z1), at(X, WIN.y0, z0)];
    function walls(env) {
        const S = G.sheet({ x: -40, y: -40, w: 1680, h: 760 }, env.k, 'walls'), r = S.r, corner = 1290 + LEFT * WALL.s;
        const back = G.polyMask(S, [[corner, -40], [1640, -40], [1640, 650], [corner, 650]]), side = G.polyMask(S, [[-40, -40], [corner + 1, -40], [corner + 1, 641], [-40, 900]]);
        const sideTone = (x, y) => { const w = Math.hypot((x - 150) * 0.8, y - 130); return 0.21 + 0.12 * (G.fbm(x * 0.01, y * 0.01) - 0.5) + 0.1 * sm(200, 90, w) - 0.1 * sm(300, 700, y); };
        G.lay(S, back, (x, y, q) => tinge(WASH(wallTone(x, y) - 0.075 + (q() - 0.5) * 0.04), x, y), 0.03, { w: 46, l: 190, dry: 0.15 });
        G.lay(S, side, (x, y, q) => tinge(WASH(sideTone(x, y) - 0.08 + (q() - 0.5) * 0.04), x, y), 0.5, { w: 40, l: 120, dry: 0.15 });
        bricks(S, (X, Y) => at(X, Y, WALL.z), { u0: LEFT, u1: 0.95, v1: 1.7 }, wallTone);
        bricks(S, (z, Y) => at(LEFT, Y, WALL.z - z), { u0: 0, u1: 0.75, v1: 1.75 }, sideTone);
        // damp climbing from the floor, and where backs and flanks have rubbed the wall
        for (let i = 0; i < 260; i++) { const x = 330 + r() * 1310, h = 30 + 90 * G.fbm(x * 0.012, 5) * r(), y = 642 - r() * h; G.stroke(S, x, y, 24 + r() * 70, 7 + r() * 14, (r() - 0.5) * 0.3, r() < 0.7 ? G.mixC(WASH(wallTone(x, y) - 0.14), G.hex('#16302a'), 0.45) : WASH(wallTone(x, y) - 0.02), { dry: 0.75 + r() * 0.25, a: 0.8 }); }
        for (let i = 0; i < 110; i++) { const x = 380 + r() * 720, y = 490 + (r() + r() - 1) * 80, T = wallTone(x, y); G.stroke(S, x, y, 14 + r() * 46, 2 + r() * 5, (r() - 0.5) * 0.35, WASH(T + (r() < 0.6 ? 0.055 : -0.09)), { dry: 0.95, bend: (r() - 0.5) * 1.5 }); }
        // broad dry pulls that sink parts of the brickwork back into the wall
        for (let i = 0; i < 150; i++) { const x = 340 + r() * 1300, y = r() * 640; if (Math.hypot(x - 1010, (y - 400) * 0.6) < 130) continue; G.stroke(S, x, y, 90 + r() * 200, 20 + r() * 34, (r() - 0.5) * 0.25 + (r() < 0.3 ? 0.5 : 0), tinge(WASH(wallTone(x, y) - 0.05 + (r() - 0.5) * 0.05), x, y), { dry: 0.8 + r() * 0.3, tooth: 0.3, a: 0.75, rag: 1.4 }); }
        // rain that came in over the sill, year after year
        for (let i = 0; i < 46; i++) { const x = 30 + r() * 225, y = 240 + (x - 47) * 0.16 + r() * 60, l = 60 + r() * 220; G.stroke(S, x + 2, y + l / 2, l, 4 + r() * 13, 1.57 + (r() - 0.5) * 0.05, r() < 0.6 ? G.mixC(WASH(0.1), G.hex('#132c2a'), 0.5) : WASH(0.3), { dry: 0.8 + r() * 0.3, tooth: 0.2, a: 0.7 }); }
        // where paws have asked for the door
        for (const [x, y, q] of [[1086, 604, 0], [1098, 590, 1], [1062, 612, 2]]) for (let i = 0; i < 4; i++) G.line(S, [[x + i * 5.5, y - 26 + i * 1.5 + q * 4], [x + 1 + i * 5.2 - q, y - 8], [x - 3 + i * 5 - q * 2, y + 14 - i * 2]], 1.7, WASH(0.55 - 0.05 * q), { dry: 0.75, tip: [2, 10] });
        // the corner
        G.line(S, [[corner, -40], [corner + 1, 300], [corner - 1, 642]], 5, WASH(0.06), { dry: 0.35 });
        // the arch: bricks on end
        const c = 1300, n = 21;
        for (let i = 0; i < n; i++) { const u = -1 + 2 * (i + 0.5) / n, X = c + u * 172, Y = DOOR.spring - 56 * Math.sqrt(1 - u * u * 0.98), a = -1.571 + u * 0.95, T = wallTone(X, Y) + (r() - 0.5) * 0.08 + 0.05; G.stroke(S, X + Math.cos(a) * 20, Y + Math.sin(a) * 20, 40, 14, a, (r() < 0.3 ? BRICK(T * 1.3) : WASH(T)), { dry: 0.35, rag: 0.3 }); }
        muzzle(S);
        // the opening, and the thickness of the wall seen on both sides
        const hole = G.polyMask(S, doorPath()); wipeMask(S, hole);
        G.lay(S, G.polyMask(S, [[1130, 126], [1144, 140], [1144, 622], [1130, 641]]), (x, y, q) => WASH(0.36 + 0.08 * q() - 0.14 * sm(480, 640, y)), 1.57, { w: 8, l: 40, dry: 0.3 });
        G.lay(S, G.polyMask(S, [[1470, 126], [1455, 140], [1455, 622], [1470, 641]]), (x, y, q) => WASH(0.22 + 0.06 * q()), 1.57, { w: 8, l: 40, dry: 0.3 });
        windowHole(S);
        return S;
    }
    // A racing muzzle on its peg, nearly lost in the dark to the right of the gate.
    function muzzle(S) {
        const r = S.r, x = 1537, y = 268, H = [[86, 25, 8.5, 0], [108, 22, 7.5, 1.5], [128, 17, 6, 3], [143, 10, 4, 4.5]], E = (h, a) => [x + h[3] + h[1] * Math.cos(a), y + h[0] + h[2] * Math.sin(a)];
        for (let i = 0; i < 26; i++) G.stroke(S, x + 12 + (r() - 0.5) * 38, y + 110 + (r() - 0.5) * 66, 20 + r() * 26, 6 + r() * 8, 1.3 + r() * 0.4, WASH(0.05), { dry: 0.7, a: 0.7 });
        for (const h of H) G.line(S, Array.from({ length: 13 }, (_, i) => E(h, Math.PI + i * Math.PI / 12)), 1.5, IRON(0.2), { dry: 0.3 });
        G.line(S, Galga.open([E(H[0], 3.3), [x - 19, y + 48], [x - 3, y + 2], [x + 4, y + 1], [x + 21, y + 46], E(H[0], -0.2)], 6), 4.6, G.hex('#2b2631'), { dry: 0.2 }); G.line(S, Galga.open([E(H[0], 3.3), [x - 19.6, y + 48], [x - 4, y + 2]], 6), 1.4, G.hex('#6a5f5e'), { dry: 0.6 });
        for (const a of [2.9, 2.2, 1.57, 0.9, 0.25]) { const p = Galga.open(H.map((h) => E(h, a)), 5); G.line(S, p, 2.4, IRON(0.12), { dry: 0.1 }); G.line(S, p.map((q) => [q[0] - 0.8, q[1]]), 1, IRON(0.34 + 0.12 * (a - 0.25)), { dry: 0.55 }); }
        for (const h of H) { const p = Array.from({ length: 15 }, (_, i) => E(h, Math.PI - i * Math.PI / 14)); G.line(S, p, 2.6, IRON(0.14), { dry: 0.1 }); G.line(S, p.slice(0, 9).map((q) => [q[0], q[1] - 0.8]), 1.1, IRON(0.7), { dry: 0.6 }); }
        G.stroke(S, x + 1, y, 13, 6, 0.2, IRON(0.24), { dry: 0.1 }); G.stroke(S, x - 2, y - 2, 6, 1.8, 0.2, IRON(0.75), { dry: 0.2 });
    }
    function wipeMask(S, m) { for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) { const a = 1 - m.a[i]; if (a === 1) continue; const j = ((y + m.y) * S.w + x + m.x) * 4; for (let z = 0; z < 4; z++) S.p[j + z] *= a; } }
    function windowHole(S) {
        const r = S.r, inn = winQuad(LEFT), out = winQuad(LEFT - WIN.d), I = G.polyMask(S, inn), O = G.polyMask(S, out);
        for (let y = 0, i = 0; y < O.h; y++) for (let x = 0; x < O.w; x++, i++) { const u = x + O.x - I.x, v = y + O.y - I.y; O.a[i] *= u < 0 || v < 0 || u >= I.w || v >= I.h ? 0 : I.a[v * I.w + u]; }
        G.lay(S, I, (x, y, q) => WASH(0.52 + 0.14 * sm(256, 170, x) + 0.1 * (q() - 0.5) - 0.12 * sm(60, 0, y)), 1.5, { w: 15, l: 46, dry: 0.3 });           // the far reveal
        G.lay(S, O, (x, y, q) => G.mixC(G.hex('#7c9bad'), G.hex('#c3d1ca'), cl(0.2 + (y / 260) + 0.35 * (q() - 0.5) + 0.3 * (G.fbm(x * 0.02, y * 0.03) - 0.5))), -0.18, { w: 17, l: 60, dry: 0.15 });
        const so = [inn[0], inn[1], [out[1][0], out[1][1]], [out[0][0], out[0][1]]]; G.lay(S, G.polyMask(S, so), (x, y, q) => WASH(0.36 + 0.1 * q() + 0.08 * sm(60, 230, x)), 0.26, { w: 9, l: 40, dry: 0.3 });
        const b0 = LEFT - 0.1;
        for (let i = 0; i < 5; i++) { const z = 2.045 + i * 0.098, a = at(b0, WIN.y1 + 0.02, z), b = at(b0, WIN.y0 - 0.01, z), w = 0.019 * FOC / z; G.line(S, [[a[0], a[1]], [(a[0] + b[0]) / 2 + (r() - 0.5) * 2, (a[1] + b[1]) / 2], b], w, IRON(0.1), { clip: I, dry: 0.15 }); G.line(S, [[a[0] + w * 0.36, a[1]], [b[0] + w * 0.36, b[1]]], 1.5, IRON(0.72), { clip: I, dry: 0.7 }); }
        const a = at(b0 + 0.012, 1.2, 1.99), b = at(b0 + 0.012, 1.2, 2.5); G.stroke(S, b[0] + 3, b[1] + 1, 20, 22, 1.4, WASH(0.78), { clip: I, dry: 0.4 }); G.stroke(S, b[0] + 2, b[1] + 1, 9, 15, 0.2, IRON(0), { clip: I, dry: 0.1 }); G.line(S, [a, b], 11, IRON(0.08), { clip: I, dry: 0.15 }); G.line(S, [[a[0], a[1] - 4], [b[0], b[1] - 4]], 1.6, IRON(0.65), { clip: I, dry: 0.6 });
        // a cobweb in the corner of the room
        web(S, [331, 6], [[331, 92, 1], [356, 78, 1], [386, 60, 1], [420, 36, 1], [440, 8, 1]], WASH(0.5), 1.1); web(S, [329, 2], [[329, 70, 1], [306, 62, 1], [286, 40, 1], [270, 14, 1]], WASH(0.42), 1.0);
        // the lit arris all round
        G.line(S, [inn[1], inn[2]], 3.4, WASH(0.8), { dry: 0.6 }); G.line(S, [inn[2], inn[3]], 4, WASH(0.62), { dry: 0.65 });
    }

    // Threads from a corner, and sagging ones between them, some of them gone.
    function web(S, o, ends, col, w, clip) {
        const r = S.r; for (const e of ends) G.line(S, [o, [(o[0] + e[0]) / 2 + (r() - 0.5) * 2, (o[1] + e[1]) / 2 + 1.5], e], w, col, { dry: 0.55, clip, a: 0.8 });
        for (let q = 0.24; q < 0.95; q += 0.13 + r() * 0.06) for (let i = 1; i < ends.length; i++) { if (r() < 0.18) continue; const a = ends[i - 1], b = ends[i], p = (e) => [o[0] + (e[0] - o[0]) * q, o[1] + (e[1] - o[1]) * q], A = p(a), B = p(b); G.line(S, [A, [(A[0] + B[0]) / 2 + (o[0] - (A[0] + B[0]) / 2) * 0.12, (A[1] + B[1]) / 2 + (o[1] - (A[1] + B[1]) / 2) * 0.12 + 1.5], B], w * 0.85, col, { dry: 0.7, clip, a: 0.75 }); }
    }

    // ---- 3 · the gate ----------------------------------------------------------------------
    function gate(env) {
        const S = G.sheet({ x: 1080, y: 50, w: 420, h: 620 }, env.k, 'gate'), r = S.r, clip = G.polyMask(S, doorPath(-1)), top = (x) => { const u = (x - 1300) / 170; return DOOR.spring - 54 * Math.sqrt(Math.max(0, 1 - u * u)); };
        const bar = (x, y0, y1, w, lit, bent) => { const d = bent ? -8 : (r() - 0.5) * 4, p = Galga.open([[x, y0], [x + d * 0.3, y0 + (y1 - y0) * 0.35], [x + d, y0 + (y1 - y0) * 0.68], [x + (r() - 0.5), y1]], 5); G.line(S, p, w, IRON(0.09), { clip, dry: 0.12, wob: 0.2 }); G.line(S, p.map(([a, b]) => [a - w * 0.3, b]), w * 0.24, IRON(lit), { clip, dry: 0.85 }); G.line(S, p.map(([a, b]) => [a + w * 0.34, b]), w * 0.2, G.hex('#5a5145'), { clip, dry: 0.95, a: 0.8 }); };
        const rail = (y, h, lit) => { G.stroke(S, 1300, y, 330, h, 0.002, IRON(0.1), { clip, dry: 0.12, rag: 0 }); G.line(S, [[1144, y - h * 0.4], [1300, y - h * 0.38], [1460, y - h * 0.4]], 1.8, IRON(lit), { clip, dry: 0.85 }); };
        for (const x of [1170, 1206, 1242, 1278, 1314, 1350, 1386, 1422]) bar(x + (r() - 0.5) * 4, top(x), 606, 6.6 + 1.6 * r(), 0.42 + 0.2 * r(), x === 1206);
        rail(152, 13, 0.5); rail(352, 13, 0.55); rail(598, 15, 0.5);
        bar(1149, 100, 634, 13, 0.62); bar(1453, 100, 634, 13, 0.3);
        web(S, [1157, 160], [[1157, 226, 1], [1172, 212, 1], [1188, 196, 1], [1202, 178, 1], [1212, 160, 1]], G.hex('#6f8f93'), 0.9);
        // the lock
        G.lay(S, G.polyMask(S, [[1143, 446], [1184, 448], [1184, 498], [1143, 497]]), (x, y, q) => IRON(0.16 + 0.12 * q()), 1.57, { w: 12, dry: 0.3 });
        G.line(S, [[1143, 447], [1183, 449]], 2, IRON(0.7), { dry: 0.6 }); G.line(S, [[1144, 448], [1144, 497]], 2, IRON(0.62), { dry: 0.6 }); G.line(S, [[1166, 466], [1166, 480]], 4, IRON(0), {}); G.stroke(S, 1130, 476, 34, 8, 0, IRON(0.2), { dry: 0.2 }); G.line(S, [[1114, 473], [1146, 473]], 1.6, IRON(0.75), { dry: 0.5 });
        return S;
    }

    // ---- 4 · the race jacket on its nail ------------------------------------------------------
    function jacket(env) {
        const J = { x: 1024, y: 146 }, S = G.sheet({ x: 930, y: 120, w: 190, h: 290 }, env.k * 2, 'jacket', env.k), r = S.r, { w, h, k } = S, n = w * h;
        const out = [[-7, 1], [3, -2], [12, 3], [24, 18], [43, 30], [59, 50], [63, 74], [58, 100], [62, 128], [60, 158], [67, 192, 1], [50, 187], [38, 196], [26, 207], [10, 200], [-6, 192], [-20, 204], [-34, 214], [-48, 204], [-61, 198, 1], [-56, 168], [-59, 140], [-52, 112], [-57, 84], [-50, 56], [-32, 34], [-17, 17]].map(([x, y]) => [J.x + x, J.y + y]);
        const A = new Float32Array(n), V = new Float32Array(n), W = new Float32Array(n), Mt = new Uint8Array(n).fill(2), T = new Float32Array(n);
        const m = G.polyMask(S, out, true); for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) A[(y + m.y) * w + x + m.x] = m.a[i];
        // folds fall from the nail and open; f: how far the cloth stands out along each
        const F = (a, y) => { const o = sm(10, 90, y); return 0.95 * Math.sin(a * 5.4 + 0.9 + 0.9 * a * a) + 0.42 * Math.sin(a * 11.5 + 2.4 + y * 0.01) * o + 0.12 * Math.sin(a * 24 + y * 0.03) * o; };
        const fold = (x, y) => x / (16 + 0.36 * y);
        const num = G.mask(S, { x: J.x - 50, y: J.y + 60, w: 100, h: 110 }, (g) => { g.translate(J.x - 4, J.y + 116); g.rotate(-0.05); g.scale(2.1, 2.05); g.beginPath(); [[-3.5, -19], [6, -19], [6, 13], [11, 13], [11, 20], [-9, 20], [-9, 13], [-3.5, 13], [-3.5, -9.5], [-10, -7], [-10, -14]].forEach(([x, y], i) => { const X = x + 0.8 * Math.sin(y * 0.16 + x * 0.3), Y = y + 0.9 * Math.sin(x * 0.45); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.closePath(); g.fill(); });
        const nm = (x, y) => { const u = x - num.x, v = y - num.y; return u < 0 || v < 0 || u >= num.w || v >= num.h ? 0 : num.a[(v | 0) * num.w + (u | 0)]; };
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const X = (x + 0.5) / k + S.x - J.x, Y = (y + 0.5) / k + S.y - J.y, a = fold(X, Math.max(0, Y)), e = 0.01, d = (F(a + e, Y) - F(a - e, Y)) / (2 * e) * 0.115;
            const shade = sm(-16, 18, X + (Y - 100) * 0.2);
            V[i] = cl(0.46 + 0.27 * d + 0.08 * F(a, Y) - 0.31 * shade - 0.1 * sm(150, 210, Y) - 0.08 * sm(30, 0, Y));
            T[i] = 1.5708 - Math.atan(a * 0.36) * 0.9; W[i] = 0;
            const q = nm(x - 2.2 * k * F(a, Y), y); if (q > 0.5) { Mt[i] = 0; V[i] = cl(V[i] * 0.95 + 0.12); }
        }
        for (let i = 0; i < 70; i++) { const u = r(), y = J.y + 30 + u * 185; G.stroke(S, J.x + 58 + (r() - 0.5) * 34 - 20 * (1 - u), y, 40 + r() * 40, 9 + r() * 10, 1.45, WASH(0.07 + 0.05 * r()), { dry: 0.6 + 0.4 * r(), tooth: 0.2 }); }
        G.work(S, { A, V, M: Mt, T, W, ramps: [G.COAT.white, G.COAT.cinnamon, G.COAT.jacket], steps: 7 }, [{ w: 20, l: 80, gap: 0.45, dry: 0.2, snap: 0.8 }, { w: 11, l: 60, err: 0.07, dry: 0.45, snap: 0.8, sway: 0.3, rag: 1.4 }, { w: 6, l: 36, err: 0.07, dry: 0.45, sway: 0.34, rag: 1.5 }, { w: 3, l: 18, err: 0.08, dry: 0.3 }]);
        // a cream binding round the edge, laid by hand: it catches on the lit side, sinks on the other
        const smooth = Galga.open([...out, out[0]].map((q) => [q[0], q[1]]), 6);
        for (let i = 0; i < smooth.length - 5; i += 5) { const q = smooth.slice(i, i + 7), X = q[2][0] - J.x, Y = q[2][1] - J.y, side = sm(-30, 34, X + (Y - 100) * 0.2), v = 0.5 - 0.4 * side + 0.1 * (r() - 0.5) - 0.08 * sm(60, 0, Y); if (r() < 0.16 + 0.34 * side) continue; G.line(S, q, 3.4 + r(), G.COAT.white(v), { dry: 0.35, wob: 0.4, clip: m }); }
        // the nail, and the tapes that tie it under a belly
        G.line(S, [[J.x + 5, J.y - 9], [J.x + 2, J.y + 6]], 3.6, IRON(0.02), {}); G.stroke(S, J.x + 6, J.y - 9, 9, 5.5, 0.35, IRON(0.34), { dry: 0.05, rag: 0.2 }); G.stroke(S, J.x + 4.6, J.y - 10.4, 5, 1.8, 0.35, IRON(0.85), { dry: 0.1 });
        for (const [p, v] of [[[[-57, 196], [-60, 208], [-54, 220], [-57, 232], [-64, 239], [-62, 249]], 0.42], [[[63, 188], [66, 200], [61, 212], [64, 224]], 0.2]]) { const q = Galga.open(p.map(([x, y]) => [J.x + x, J.y + y]), 6); G.line(S, q, 4.4, G.COAT.white(v), { dry: 0.25, wob: 0.5 }); G.line(S, q.map(([x, y]) => [x + 1.4, y]), 1.2, G.COAT.white(v - 0.16), { dry: 0.4 }); }
        return S;
    }

    // ---- 5 · floor and straw -------------------------------------------------------------------
    const bed = (X, z) => { const a = (X + 1.02) / 1.18, b = (z - 1.62) / 0.46, d = Math.sqrt(a * a + b * b) + 0.5 * (G.fbm(X * 2.6 + 3, z * 5 + 7) - 0.5); return sm(1.08, 0.72, d); };
    function strawTone(st, X, z) { const p = at(X, 0, z), l = floorLight(st, X, z), c = contact(st, p[0], p[1]); return [0.17 + 0.07 * sm(-2.3, -1.2, X) + 0.16 * (G.fbm(X * 2.2 + 20, z * 4 + 5) - 0.5) + 0.56 * l - 0.17 * c * (1 - 0.35 * l), l]; }
    function floor(env, st) {
        const S = G.sheet({ x: -40, y: 610, w: 1680, h: 340 }, env.k, 'floor'), r = S.r;
        const tone = (x, y) => { const [X, z] = floorAt(x, y), l = floorLight(st, X, z), d = sm(260, 0, Math.abs(x - 1296) * 0.8 + Math.max(0, y - 660) * 0.7); return 0.2 + 0.12 * (G.fbm(X * 2, z * 4) - 0.5) + 0.14 * d + 0.42 * l - 0.1 * sm(820, 930, y) - 0.12 * contact(st, x, y); };
        G.lay(S, G.polyMask(S, [[-40, 900], [330, 640], [1130, 640], [1130, 622], [1470, 622], [1470, 640], [1640, 640], [1640, 950], [-40, 950]]), (x, y, q) => STONE(tone(x, y) + (q() - 0.5) * 0.04), 0, { w: 26, l: 150, dry: 0.2 });
        for (let i = 0; i < 1500; i++) { const x = -20 + r() * 1640, y = 642 + r() ** 1.2 * 280, s = (y - VY) / EYE / 640, [X, z] = floorAt(x, y); if (bed(X, z) > 0.8) continue; G.stroke(S, x, y, (14 + r() * 80) * s, (2 + r() * 8) * s, (r() - 0.5) * 0.06, STONE(tone(x, y) + (r() - 0.5) * 0.12), { dry: 0.7 + 0.3 * r() }); }
        const FL = (p, w, v, o) => G.line(S, p.map(([X, z]) => at(X, 0, z)), w, STONE(v), o);
        FL([[-0.62, 2.62], [-0.36, 2.0], [-0.1, 1.42], [0.05, 1.1]], 2.6, 0.04, { dry: 0.5 }); FL([[0.62, 2.7], [0.6, 2.0], [0.62, 1.05]], 2.8, 0.05, { dry: 0.45 }); FL([[-2.5, 2.02], [-0.4, 2.0], [0.95, 2.02]], 2.2, 0.06, { dry: 0.6 });
        FL([[0.62, 1.72], [0.5, 1.66], [0.44, 1.72], [0.3, 1.68], [0.26, 1.58]], 1.8, 0.03, { dry: 0.3, tip: [1, 24] }); FL([[0.44, 1.72], [0.4, 1.86], [0.46, 1.95]], 1.4, 0.04, { dry: 0.4, tip: [1, 14] });
        for (let i = 0; i < 210; i++) { const u = r(), z = 2.66 - u * 1.12, X = 0.01 + 0.1 * u + (r() - 0.5) * (0.34 - 0.2 * u), p = at(X, 0, z); G.stroke(S, p[0], p[1], (30 + r() * 60) * (2 / z) ** 0.5, 2 + r() * 4, (r() - 0.5) * 0.05, G.mixC(STONE(0.3 + 0.3 * r() * (1 - 0.5 * u)), G.hex('#8a6a44'), r() < 0.16 * (1 - u) ? 0.55 : 0), { dry: 0.75 + 0.3 * r(), tooth: 0.25 }); }
        straw(S, st, 1);
        for (let n = 0; n < 8; n++) for (let i = 0; i < 42; i++) {
            const X = -1.5 + r() * 1.25, z = BAR.o + n * BAR.g - (X - LEFT) * Q + (r() - 0.5) * 0.012, p = at(X, 0, z), q = at(X + 0.05, 0, z - 0.05 * Q), lit = Math.max(floorLight(st, X, z + 0.045), floorLight(st, X, z - 0.045)); if (lit < 0.5 || z < 1.12) continue;
            G.stroke(S, p[0], p[1], 26 + r() * 46, 0.03 * EYE * FOC / z / z * (0.7 + r() * 0.6), Math.atan2(q[1] - p[1], q[0] - p[0]) + (r() - 0.5) * 0.12, STRAW(0.13 + 0.09 * r()), { dry: 0.45 + 0.4 * r(), a: 0.85, rag: 1.5 });
        }
        return S;
    }
    // Straw: masses with a broad brush, clumps, then stalks one by one, the far ones first.
    function straw(S, st) {
        const r = S.r, L = [];
        const put = (n, w, l, lev, dry, tip) => { for (let i = 0; i < n; i++) { const X = -2.5 + r() * 2.75, z = 1.12 + r() * 1.25; if (r() > bed(X, z)) continue; L.push([z + (r() - 0.5) * 0.02, X, w * (0.7 + r() * 0.7), l * (0.6 + r() * 0.8), lev, dry, tip, r()]); } };
        put(1300, 0.032, 0.17, 0, 0.45, 0); put(3400, 0.0125, 0.17, 1, 0.45, 0.2); put(7000, 0.0042, 0.2, 2, 0.25, 0.14);
        for (let i = 0; i < 240; i++) L.push([1.15 + r() * 1.4, -2.4 + r() * 3.2, 0.0042, 0.1 + r() * 0.12, 2, 0.3, 0.12, r()]);
        L.sort((a, b) => (Math.floor(b[0] * 14) - Math.floor(a[0] * 14)) || a[4] - b[4]);
        for (const [z, X, w, l, lev, dry, tip, q] of L) stalk(S, st, X, z, l, w, lev, dry, tip, q);
    }
    function stalk(S, st, X, z, l, w, lev, dry, tip, q) {
        const r = S.r, th = (q - 0.5) * [0.9, 1.7, 2.6][lev] + 0.2 * Math.sin(X * 5), dx = Math.cos(th) * l / 2, dz = Math.sin(th) * l / 2, up = lev === 2 ? (r() - 0.3) * 0.045 : 0;
        const a = at(X - dx, 0.01, z - dz), b = at(X + dx, 0.012 + up, z + dz), s = FOC / z, len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 2) return;
        // a stalk takes the light it lies in most of; a long one across a shadow's edge is cut there
        const d = r(), bend = (r() - 0.5) * 0.12 * len, nx = -(b[1] - a[1]) / len, ny = (b[0] - a[0]) / len, N = lev === 2 ? Math.max(1, Math.min(12, Math.round(len / 9))) : 1;
        const tone = (u) => { const [T, l] = strawTone(st, X + (u * 2 - 1) * dx, z + (u * 2 - 1) * dz); return [T + (lev === 0 ? -0.07 + d * 0.06 : lev === 1 ? (d - 0.6) * 0.16 : (d - 0.38) * (T > 0.4 ? 0.42 : 0.2)), l]; };
        const pt = (u) => { const e = bend * 4 * u * (1 - u); return [a[0] + (b[0] - a[0]) * u - nx * e, a[1] + (b[1] - a[1]) * u - ny * e]; };
        const piece = (u0, u1, v, dr) => { const A = pt(u0), B = pt(u1), C = pt((u0 + u1) / 2), L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < w * s * 1.6) return; G.stroke(S, C[0], C[1], L, w * s, Math.atan2(B[1] - A[1], B[0] - A[0]), STRAW(v), { dry: dr, bend: -bend * (u1 - u0) ** 2, tip: tip ? [len * 0.06, u1 === 1 ? len * tip : len * 0.05] : null, rag: tip ? 0 : 0.8, tint: 0.07 }); };
        const q0 = tone(0.5); if (N < 3) return piece(0, 1, q0[0], dry);
        const L = Array.from({ length: N }, (_, i) => tone((i + 0.5) / N)), lit = L.map((e) => e[1] > 0.45), n = lit.filter(Boolean).length;
        if (n <= N * 0.25 || n >= N * 0.75) return piece(0, 1, (n < N / 2 ? L.filter((_, i) => !lit[i]) : L.filter((_, i) => lit[i])).reduce((m, e, _, c) => m + e[0] / c.length, 0), dry);
        piece(0, 1, Math.min(...L.map((e) => e[0])), dry);
        for (let i = 0, j; i < N; i = j + 1) { j = i; if (!lit[i]) continue; while (j < N && lit[j]) j++; piece(i / N, j / N, L[(i + j - 1) >> 1][0], dry * 0.6); }
    }

    // ---- 6 · the dogs ----------------------------------------------------------------------------
    const LD = [-0.63, -0.70, 0.34];
    function dogs(env, st) {
        // what the lit straw throws back up, column by column
        const back = new Float32Array(65); for (let i = 0; i < 64; i++) { let q = 0; for (let u = -2; u <= 2; u++) for (let z = 1.3; z < 1.75; z += 0.05) q += floorLight(st, (200 + (i + u) * 16 - VX) / 640, z); back[i] = Math.min(1, q / 45 * 2.2); }
        const lit = (x) => { const u = cl((x - 200) / 16, 0, 62.99), i = u | 0; return G.mix(back[i], back[i + 1], u - i); };
        const make = (b, D, R, seed) => { const NZ = G.blur(G.blur(b.NZ.map((v, i) => v * b.A[i]), b.w, b.h, 9 * env.k), b.w, b.h, 9 * env.k); return G.dog(b, (i, X, Y) => {
            const x = D.x + X * D.k, y = D.y + Y * D.k, nx = b.NX[i], ny = b.NY[i], nz = b.NZ[i], nl = nx * LD[0] + ny * LD[1] + nz * LD[2];
            const l = moon((x - VX) / D.s, Math.max(0, (D.base - y) / D.s), D.z - R * NZ[i], 0.003, D.bars, true) * (1 - b.FAR[i] * 0.4), d = sm(-0.08, 0.86, nl), ao = b.AO[i];
            const low = sm(0.45, 0.05, (D.base - y) / D.s);
            const sky = sm(-0.45, 0.95, nl);
            let v = 0.1 + 0.06 * (0.5 - 0.5 * ny) + 0.17 * sky + 0.63 * d * (0.1 + 0.9 * l) * (1 - 0.5 * ao) + (0.07 + 0.2 * lit(x)) * Math.max(0, ny) * low + 0.1 * Math.max(0, nx) * (1 - nz * 0.5) - 0.13 * ao - 0.05 * b.FAR[i];
            return [cl(v + (seed ? 0.035 : 0)), 0.5 * Math.max(0, ny) * low - 0.1 * (1 - d) + 0.2 * l * d];
        }, { k: env.k, seed, size: seed ? 0.8 : 1 }); };
        return [make(st.mum, MUM, 0.07, 0), make(st.pup, PUP, 0.045, 1)];
    }

    // Stalks that come up over the dogs' lower edge: they lie in the straw, not on it.
    function tufts(env, st, b, D, n, seed) {
        const S = G.sheet({ x: D.x - 40, y: D.base - 130, w: b.w / b.s * D.k + 90, h: 190 }, env.k, seed), r = S.r;
        for (let i = 0; i < n; i++) {
            const x = D.x + (b.bx + r() * b.w / b.s) * D.k; let y = D.base + 30; while (y > D.base - 110 && cover(b, D, x, y) < 0.5) y -= 1.5;
            if (y <= D.base - 110 || G.fbm(x * 0.028 + seed.length, 4) < 0.42) continue;
            const [X, z] = floorAt(x, D.base + 6), l = floorLight(st, X, z), a = (r() < 0.5 ? 0 : Math.PI) + (r() - 0.5) * 0.5 + (r() < 0.5 ? -1 : 1) * r() * 0.55, len = 16 + r() * 46, bx = x, by = y + 3 + r() * 7, up = Math.abs(Math.sin(a)) * len * 0.8;
            const tx = bx + Math.cos(a) * len, ty = by - up; G.line(S, [[bx, by], [(bx + tx) / 2 + (r() - 0.5) * 5, (by + ty) / 2 - r() * 4], [tx, ty]], 1.7 + r() * 1.5, STRAW(0.16 + 0.5 * l + (r() - 0.35) * (l > 0.3 ? 0.4 : 0.26)), { dry: 0.3, tip: [2, len * 0.5] });
        }
        return S;
    }

    // ---- things on the floor: the bowl, the chain, the drain ----------------------------------------
    function props(env, st) {
        const S = G.sheet({ x: 900, y: 500, w: 640, h: 400 }, env.k * 2, 'props', env.k), r = S.r;
        // the drain, iron, half choked
        const D = (u, v) => at(0.1 + u * 0.1, 0, 1.47 - v * 0.085);
        G.lay(S, G.polyMask(S, [D(-1.2, -1.2), D(1.2, -1.2), D(1.2, 1.2), D(-1.2, 1.2)]), (x, y, q) => STONE(0.12 + 0.08 * q()), 0, { w: 9, dry: 0.4 });
        G.lay(S, G.polyMask(S, [D(-1, -1), D(1, -1), D(1, 1), D(-1, 1)]), (x, y, q) => IRON(0.24 + 0.12 * q()), 0, { w: 8, dry: 0.45 });
        for (let i = 0; i < 7; i++) { const u = -0.78 + i * 0.26; const y0 = -0.72 - 0.1 * r(), y1 = 0.7 + 0.1 * r(); G.line(S, [D(u, y0), D(u + 0.01, y1)], 6 + r(), IRON(0.0), { dry: 0.15, wob: 0.5 }); if (r() < 0.7) G.line(S, [D(u - 0.08, y0), D(u - 0.08, y1 * r())], 1.3, IRON(0.45 + 0.2 * r()), { dry: 0.7 }); }
        for (let i = 0; i < 26; i++) { const x = 1290 + r() * 130, y = 790 + r() * 42, a = (r() - 0.5) * 1.6, l = 18 + r() * 44; G.line(S, [[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.2 - 3 * r()], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.42]], 1.6 + r() * 1.3, STRAW(0.16 + 0.2 * r()), { dry: 0.35, tip: [2, l * 0.5] }); }
        G.line(S, [D(-1, -1), D(1, -1)], 1.6, IRON(0.55), { dry: 0.75 }); G.line(S, [D(-1, 1.02), D(1, 1.02)], 2.6, IRON(0.0), { dry: 0.3 });
        // the ring in the wall and the chain that runs down and away into the straw
        G.stroke(S, 1085, 548, 17, 15, 0.05, IRON(0.16), { dry: 0.15 }); G.line(S, [[1077, 541], [1092, 541]], 1.6, IRON(0.7), { dry: 0.5 });
        const ring = []; for (let i = 0; i < 20; i++) ring.push([1085 + 9.5 * Math.sin(i * 0.314), 560 + 11 * Math.cos(i * 0.314)]);
        const path = Galga.open([[1085, 570], [1088, 604], [1086, 638], [1078, 662], [1056, 676], [1026, 680], [1000, 690], [972, 703], [944, 706]], 14);
        for (const q of path.filter((_, i) => i % 2 === 0)) if (q[1] > 655) G.stroke(S, q[0] + 5, q[1] + 6, 20, 5, 0.1, STRAW(0.05), { dry: 0.5, a: 0.8 });
        let acc = 0, link = 0; for (let i = 1; i < path.length; i++) { const p = path[i], q = path[i - 1], d = Math.hypot(p[0] - q[0], p[1] - q[1]); acc += d; if (acc < 9.2) continue; acc -= 9.2; link++;
            const a = Math.atan2(p[1] - q[1], p[0] - q[0]) + (r() - 0.5) * 0.35, c = Math.cos(a), n = Math.sin(a), T = (u, v) => [p[0] + u * c - v * n, p[1] + u * n + v * c], lit = p[1] > 650 ? 0.62 : 0.4;
            if (link % 2) { const e = []; for (let j = 0; j < 14; j++) e.push(T(7.4 * Math.cos(j * 0.449), 4.3 * Math.sin(j * 0.449))); G.line(S, e, 2.7, IRON(0.1), { closed: true, dry: 0.1 }); const up = c > 0 ? -1 : 1; G.line(S, [T(-4.5, 3.8 * up), T(0, 4.6 * up), T(4.5, 3.8 * up)], 1.2, IRON(lit + 0.25 * r()), { dry: 0.35 }); }
            else { G.line(S, [T(-6.6, 0), T(6.6, 0)], 3.4, IRON(0.14), { dry: 0.1 }); G.line(S, [T(-4, -0.8), T(3, -0.8)], 1.1, IRON(lit + 0.3 * r()), { dry: 0.35 }); } }
        G.line(S, ring, 3, IRON(0.12), { closed: true }); G.line(S, ring.slice(9, 17), 1.2, IRON(0.72), { dry: 0.4 });
        // the chain goes under the straw, not over it
        for (let i = 0; i < 60; i++) { const q = path[Math.floor(path.length * (0.52 + 0.48 * r() ** 0.7)) - 1], a = (r() - 0.5) * 1.5, l = 16 + r() * 34, x = q[0] - 8 + r() * 14 - l / 2, y = q[1] + (r() - 0.4) * 12, [X, z] = floorAt(x, y), e = floorLight(st, X, z); G.line(S, [[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.18 - 2 * r()], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.4]], 1.7 + r() * 1.5, STRAW(0.17 + 0.52 * e + (r() - 0.4) * 0.34), { dry: 0.25, tip: [1.5, l * 0.2] }); }
        bowl(S, st);
        return S;
    }
    function bowl(S0, st) {
        const cx = 1112, cy = 748, S = G.sheet({ x: 1040, y: 715, w: 150, h: 100 }, S0.k, 'bowl', S0.out), { w, h, k } = S, n = w * h, r = S.r, A = new Float32Array(n), V = new Float32Array(n), Mt = new Uint8Array(n), T = new Float32Array(n);
        const R = 57, dent = (a) => 1 - 0.05 * Math.exp(-(((a - 0.55) / 0.22) ** 2)) - 0.012 * Math.sin(a * 5);
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const X = (x + 0.5) / k + S.x - cx, Y = (y + 0.5) / k + S.y - cy, a = Math.atan2(Y / 0.31, X), q = Math.hypot(X, Y / 0.31) / (R * dent(a));
            const t = cl(Y / 42), wd = R * (0.985 - 0.2 * t ** 1.6) - 3.2 * Math.exp(-(((Y - 17) / 10) ** 2)) * (X > 0 ? 1 : 0), bot = 41 + 13 * Math.sqrt(Math.max(0, 1 - (X / 45) ** 2));
            const top = sm(1.015, 0.985, q), body = Y > 0 ? sm(wd + 0.5, wd - 0.5, Math.abs(X)) * sm(bot + 0.5, bot - 0.5, Y) : 0; A[i] = Math.max(top, body); if (A[i] < 0.01) continue;
            if (top > 0.5) {
                const nx = X / R; T[i] = Math.atan2(X * 0.31, -Y / 0.31);
                if (q > 0.93) { Mt[i] = 1; V[i] = 0.35 + 0.5 * sm(0.5, -0.9, nx) + 0.12 * sm(0, 1, -Y / 17); if (Math.sin(a * 7 + 1) > 0.93 || (a > 1.9 && a < 2.05)) { Mt[i] = 2; V[i] = 0.3; } }
                else if (Math.hypot(X - 1, (Y - 4.5) / 0.29) < 43) { Mt[i] = 3; T[i] = 0; V[i] = 0.16 + 0.75 * sm(5, 2, Math.abs(X * 0.16 + (Y - 5) + 4)) * sm(30, 8, Math.abs(X + 10)); }
                else { Mt[i] = 0; V[i] = 0.17 + 0.46 * sm(-0.35, 0.85, nx) - 0.05 * sm(0, 1, -Y / 17); }
            } else {
                const nx = X / wd, nl = -0.7 * nx + 0.42 * Math.sqrt(Math.max(0, 1 - nx * nx)); T[i] = 0.02 - X * 0.0035; Mt[i] = 0;
                V[i] = 0.13 + 0.62 * sm(-0.15, 0.85, nl) - 0.12 * sm(0.75, 1, t) + 0.06 * sm(0.6, 1, nx) - 0.2 * Math.exp(-(((X - 26) / 9) ** 2 + ((Y - 17) / 8) ** 2)) + 0.16 * Math.exp(-(((X - 37) / 6) ** 2 + ((Y - 19) / 8) ** 2));
                const c1 = Math.hypot(X + 24, (Y - 30) * 1.2), c2 = Math.hypot(X - 8, (Y - 44) * 1.6); if (c1 < 4.2 + Math.sin(a * 9) || c2 < 6 + Math.sin(a * 40) * 1.5) { Mt[i] = 2; V[i] = 0.24; }
            }
        }
        G.work(S, { A, V, M: Mt, T, ramps: [G.COAT.white, G.ramp(['#0b1026', '#14204a', '#22397a', '#4f73a6', '#a9c2cf']), G.ramp(['#0c0d16', '#231d22', '#4a3a34']), G.ramp(['#0a1322', '#152a3c', '#35586a', '#9db8bb', '#f0f0df'])], steps: 7 }, [{ w: 14, l: 50, gap: 0.45, dry: 0.15 }, { w: 7, l: 30, err: 0.06, dry: 0.35 }, { w: 3.4, l: 18, err: 0.07, dry: 0.3 }, { w: 1.8, l: 9, err: 0.09, dry: 0.15, snap: 0.3 }]);
        // its shadow, thrown the way the moon throws them all
        for (let i = 0; i < 46; i++) { const u = r(); G.stroke(S0, cx + 30 + u * 74, cy + 46 + (r() - 0.35) * 17 * (1 - 0.4 * u) + u * 9, 30 + r() * 40, 5 + r() * 5, 0.1, STRAW(0.04 + 0.05 * r()), { dry: 0.5 + 0.5 * u }); }
        const ox = Math.round((S.x - S0.x) * k), oy = Math.round((S.y - S0.y) * k);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = A[i / 4]; if (a <= 0) continue; const j = ((y + oy) * S0.w + x + ox) * 4; for (let z = 0; z < 4; z++) S0.p[j + z] = S0.p[j + z] * (1 - a) + S.p[i + z] * a; }
        for (let i = 0; i < 70; i++) { const x = cx - 66 + r() * 120, y = cy + 51 + r() * 9 - Math.abs(x + 10 - cx) * 0.17, l = 12 + r() * 30; G.line(S0, [[x, y], [x + l * 0.5, y - 5 * r()], [x + l, y - 9 * r() + 3]], 1.6 + r() * 1.4, STRAW(x < cx ? 0.24 + 0.55 * r() ** 1.4 : 0.14 + 0.2 * r()), { dry: 0.3, tip: [2, l * 0.2] }); }
    }

    // ---- 7 · the lit air -----------------------------------------------------------------------------
    function shaft(env) {
        const S = G.sheet({ x: -40, y: -40, w: 1300, h: 980 }, env.k, 'shaft'), r = S.r, n = 330;
        const far = (a, d) => [RAY.x + Math.cos(a) * d, RAY.y + Math.sin(a) * d], q = winQuad(LEFT), clip = G.polyMask(S, [q[1], far(RAY.a0 - 0.03, 1500), [1260, 940], far(RAY.a1 + 0.03, 1500), q[3], q[2]]);
        // four blades of light between the bars, no two alike: a few broad planes of paint, then
        // long dry pulls over them; they thin out before they reach the dog
        const blades = [[0.1, 0.17, 0.8], [0.375, 0.21, 1], [0.64, 0.17, 0.72], [0.885, 0.2, 1]];
        for (let i = 0; i < n; i++) {
            const [m, w, q] = blades[i % 4], broad = i < 90, a = RAY.a0 + (RAY.a1 - RAY.a0) * (m + (r() - 0.5) * w * (broad ? 0.6 : 1.05)), d = 400 + r() ** (broad ? 1.6 : 1.2) * 800, f = sm(1250, 380, d);
            if (far(a, d)[1] > 630 || r() > 0.35 + 0.65 * q) continue;
            const c = f > 0.5 ? G.mixC(G.hex('#3a5c66'), G.hex('#769794'), f * 2 - 1) : G.mixC(G.hex('#223d49'), G.hex('#3a5c66'), f * 2);
            G.stroke(S, ...far(a, d), broad ? 300 + r() * 260 : 160 + r() * 380, (broad ? 34 + r() * 24 : 7 + r() * 22) * (0.5 + d / 1000), a + (r() - 0.5) * 0.012, G.mixC(c, G.hex('#a9bfb4'), broad ? 0 : r() ** 4 * 0.4), { dry: broad ? 0.45 + 0.2 * r() : 0.7 + 0.4 * r(), a: (broad ? 0.3 : 0.32) * (0.3 + 0.7 * sm(1000, 700, d)), rag: 3, tint: 0.03, tooth: 0.2, tip: [40, 200], clip });
        }
        return S;
    }
    function dust(g, env, t) {
        // it only shows where the light has come in past the window's edge
        const r = Motion.rng('dust'), q = winQuad(LEFT); g.save(); g.beginPath(); [q[1], [1700, 700], [1700, 1000], [560, 1000], q[3], q[2]].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
        for (let i = 0; i < 170; i++) {
            const u = r(), d0 = r(), p = r() * 6.283, z = r(), sp = 0.4 + r(), a = RAY.a0 + (RAY.a1 - RAY.a0) * (0.04 + 0.92 * u) + 0.012 * Math.sin(t * 0.5 * sp + p), d = 330 + 1000 * ((d0 + t * 0.006 * sp) % 1);
            const x = RAY.x + Math.cos(a) * d + 5 * Math.sin(t * 0.7 * sp + p * 2), y = RAY.y + Math.sin(a) * d + 4 * Math.cos(t * 0.6 * sp + p), w = 0.7 + 1.9 * z ** 3;
            const e = sm(0, 0.08, (d - 330) / 1000) * sm(1, 0.85, (d - 330) / 1000);
            g.globalAlpha = e * (0.35 + 0.55 * z) * (0.75 + 0.25 * Math.sin(t * 1.3 * sp + p)); g.fillStyle = z > 0.6 ? '#eef0dc' : '#a9c3c2';
            g.save(); g.translate(x, y); g.rotate(a + p); g.beginPath(); g.moveTo(-w, 0.1 * w); g.lineTo(-0.2 * w, -0.55 * w); g.lineTo(w, -0.2 * w); g.lineTo(0.4 * w, 0.6 * w); g.closePath(); g.fill(); g.restore();
        }
        g.restore();
    }

    // ---- the frame -------------------------------------------------------------------------------------
    Motion.scene({
        logical: [1600, 900], fps: 24, duration: 4, uses: [DIR + 'galga.js', DIR + 'paint/gouache.js'],
        setup(env) {
            G = Gouache; sm = G.smooth; cl = G.clamp; palettes();
            const st = { mum: Galga.build('lying', MUM.k * env.k), pup: Galga.build('pupAsleep', PUP.k * env.k) };
            const lay = (S) => ({ x: S.x, y: S.y, w: S.w / S.k, h: S.h / S.k, c: G.toCanvas(S) });
            // far to near; each layer is one painted sheet with paint beyond the frame to move over
            st.corridor = lay(corridor(env)); st.lamp = lay(lamp(env)); st.walls = lay(walls(env)); st.gate = lay(gate(env)); st.jacket = lay(jacket(env));
            st.floor = lay(floor(env, st)); st.shaft = lay(shaft(env));
            [st.mumC, st.pupC] = dogs(env, st); st.props = lay(props(env, st));
            st.mumT = lay(tufts(env, st, st.mum, MUM, 520, 'tufts-mum')); st.pupT = lay(tufts(env, st, st.pup, PUP, 260, 'tufts-pup-'));
            return st;
        },
        draw(g, t, env) {
            const st = env.state, put = (L, a = 1) => { g.globalAlpha = a; g.drawImage(L.c, L.x, L.y, L.w, L.h); g.globalAlpha = 1; };
            const dog = (D, b, C) => { g.save(); g.translate(D.x, D.y); g.scale(D.k, D.k); Galga.put(g, b, C.canvas); g.restore(); };
            g.fillStyle = '#0a1220'; g.fillRect(0, 0, env.W, env.H);
            put(st.corridor); put(st.lamp, 0.94 + 0.06 * Math.sin(t * 9) * Math.sin(t * 2.3)); put(st.gate); put(st.walls); put(st.jacket); put(st.floor); put(st.props);
            put(st.shaft, 0.92 + 0.08 * Math.sin(t * 0.9)); dust(g, env, t);
            dog(MUM, st.mum, st.mumC); put(st.mumT); dog(PUP, st.pup, st.pupC); put(st.pupT);
        },
    });
})();
