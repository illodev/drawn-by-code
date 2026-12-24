// Section a1 · the cell, in gouache: A03 A04 A05 A08 A09 A10.
//
// The place is the approved frame of dev/gouache/scene.js, brought here as separate plates that a
// camera can move through: the same room in metres (x right, y up, z away; the eye at 0.55 m),
// so a dolly is a real one: the wall, the floor row by row, the side wall column by column and
// the dogs, each at its own distance. The nearer shots look into the same room through a smaller
// window (`window_`), painted again at that size with the same functions, never enlarged.
(() => {
    const VX = 1290, VY = 430, EYE = 0.55, FOC = 1030;
    const at = (X, Y, z) => [VX + X * FOC / z, VY + (EYE - Y) * FOC / z];
    const floorAt = (x, y) => { const s = (y - VY) / EYE; return [(x - VX) / s, FOC / s]; };
    const WALL = { z: 2.697, s: 382 }, LEFT = -2.51;
    const MUM = { x: 262, y: 372, k: 2.02, z: 1.61, s: 640, base: 782, bars: 0.068 }, PUP = { x: 556, y: 671, k: 1.616, z: 1.508, s: 683, base: 807, bars: 0.03 };
    const DOOR = { x0: 1130, x1: 1470, spring: 128, crown: 74, base: 640 };
    // the shaft in the air: rays out of one point beyond the window
    const RAY = { x: -176, y: -130, a0: 0.436, a1: 0.99 };
    const G = Gouache, sm = G.smooth, cl = G.clamp, mix = G.mix, TAU = Math.PI * 2;

    // ==== the room, painted =================================================================
    const room = (() => {
    // the part of the room being painted, in the approved frame's units, and how many times nearer
    const FULL = { x: -40, y: -40, w: 1680, h: 990, z: 1.08 }; let V0 = FULL;
    const sheet = (b, env, seed, fine = 1) => { const x = Math.max(b.x, V0.x), y = Math.max(b.y, V0.y), w = Math.max(2, Math.min(b.x + b.w, V0.x + V0.w) - x), h = Math.max(2, Math.min(b.y + b.h, V0.y + V0.h) - y); return G.sheet({ x, y, w, h }, env.k * V0.z * (V0.z > 1.5 ? 1 : fine), seed, env.k); };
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
        for (const [b, D] of st.pairs) for (let o = -0.1; o <= 0.1; o += 0.05) {
            const t = (D.z + o - z) / Q; if (t < 0) continue;
            v *= 1 - cover(b, D, VX + (X - t) * D.s, D.base - t * M * D.s);
        }
        return v * (1 - 0.92 * sm(-0.3, 0.02, X));
    }
    // Contact shade round the dogs, at a point of the screen.
    function contact(st, x, y) {
        let v = 0;
        for (const [b, D] of st.pairs) for (const [dx, dy, a] of [[-4, -10, 0.34], [-14, -20, 0.22], [-24, -34, 0.16], [6, -24, 0.14], [-40, -44, 0.1]]) v += a * cover(b, D, x + dx, y + dy);
        return Math.min(1, v);
    }

    // ---- palettes: the room at night, and the same room where the siren's light falls -----
    let WASH, BRICK, STONE, STRAW, IRON, LIFT = 0, COAT, warm = 0;
    function palette(mode) {
        warm = mode === 'siren' ? 1 : 0; LIFT = warm ? 0.17 : 0;
        const R = (a, b) => G.ramp(warm ? b : a);
        WASH = R(['#0a121e', '#0e1c2a', '#14293a', '#1d3a48', '#2b4f59', '#42696d', '#6b8d89', '#9fb6aa', '#d2d8c4'], ['#160d18', '#26121a', '#40191a', '#66291b', '#953f1c', '#c45d22', '#e68434', '#f7b05a', '#ffdc9c']);
        BRICK = R(['#0f101c', '#191a28', '#23232f', '#302e38', '#413b40', '#574d4b', '#77685d'], ['#1a0b14', '#320f16', '#561716', '#842714', '#b84217', '#e06a26', '#f79c48']);
        STONE = R(['#080f19', '#0d1924', '#142632', '#1d3540', '#2c4a52', '#46666a', '#72908c', '#a9bcae'], ['#120a14', '#241118', '#3e1a19', '#64291a', '#96431d', '#c86526', '#ec9140', '#fcc47a']);
        STRAW = R(['#0c1420', '#13212d', '#1f323c', '#334644', '#55614c', '#857f58', '#b6a673', '#dccd9c', '#f4eccb'], ['#150b14', '#2a1318', '#4a2018', '#743418', '#a7521c', '#d67a26', '#f2a23e', '#ffc86c', '#ffe9b0']);
        IRON = R(['#070c15', '#0d1622', '#182734', '#2c4250', '#4d6a75', '#86a0a3', '#c4d0c6'], ['#0d0810', '#190d14', '#331717', '#66291a', '#ab4e1f', '#ec8a3a', '#ffd08a']);
        COAT = warm ? { white: G.ramp(['#1c0d18', '#35151d', '#5a221e', '#8c3a1e', '#c25f26', '#e98a38', '#fbb35e', '#ffd793', '#fff3cf']), cinnamon: G.ramp(['#170a14', '#2b1018', '#4b1818', '#742616', '#a43c16', '#cf5a1c', '#ec7f2e', '#fbab52', '#ffd78e']), jacket: G.ramp(['#25060f', '#500910', '#8c0f10', '#c81e10', '#ee3c16', '#ff6b2a', '#ffb25c']) } : G.COAT;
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
        return v + LIFT * (0.6 + 0.8 * sm(700, 200, y));
    }
    // Temperature drifts over the whitewash: ultramarine and violet in the dark, green low down.
    function tinge(c, x, y) {
        if (warm) return c;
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
                const bare = G.fbm(x * 0.013 + 40, y * 0.02 + 11) + 0.08 * sm(430, 640, y) > 0.73 && k > 0.2 && !V0.plain;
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
        const S = sheet({ x: 1090, y: 30, w: 420, h: 640 }, env, 'corridor'), r = S.r, A = -0.68, B = 0.72;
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
        const S = sheet({ x: 1130, y: 60, w: 340, h: 480 }, env, 'lamp'), r = S.r, cx = 1296, cy = 303;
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
        const S = sheet({ x: -40, y: -40, w: 1680, h: 760 }, env, 'walls'), r = S.r, corner = 1290 + LEFT * WALL.s;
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
        // the opening, and the thickness of the wall seen on both sides
        const hole = G.polyMask(S, doorPath()); wipeMask(S, hole);
        G.lay(S, G.polyMask(S, [[1130, 126], [1144, 140], [1144, 622], [1130, 641]]), (x, y, q) => WASH(0.36 + 0.08 * q() - 0.14 * sm(480, 640, y)), 1.57, { w: 8, l: 40, dry: 0.3 });
        G.lay(S, G.polyMask(S, [[1470, 126], [1455, 140], [1455, 622], [1470, 641]]), (x, y, q) => WASH(0.22 + 0.06 * q()), 1.57, { w: 8, l: 40, dry: 0.3 });
        windowHole(S);
        return S;
    }
    // A racing muzzle on its peg, nearly lost in the dark to the right of the gate.
    function muzzle(env) {
        const S = sheet({ x: 1480, y: 250, w: 110, h: 180 }, env, 'muzzle', 2), r = S.r, x = 1537, y = 268, H = [[86, 25, 8.5, 0], [108, 22, 7.5, 1.5], [128, 17, 6, 3], [143, 10, 4, 4.5]], E = (h, a) => [x + h[3] + h[1] * Math.cos(a), y + h[0] + h[2] * Math.sin(a)];
        for (let i = 0; i < 26; i++) G.stroke(S, x + 12 + (r() - 0.5) * 38, y + 110 + (r() - 0.5) * 66, 20 + r() * 26, 6 + r() * 8, 1.3 + r() * 0.4, WASH(0.05), { dry: 0.7, a: 0.7 });
        for (const h of H) G.line(S, Array.from({ length: 13 }, (_, i) => E(h, Math.PI + i * Math.PI / 12)), 1.5, IRON(0.2), { dry: 0.3 });
        G.line(S, Galga.open([E(H[0], 3.3), [x - 19, y + 48], [x - 3, y + 2], [x + 4, y + 1], [x + 21, y + 46], E(H[0], -0.2)], 6), 4.6, G.hex('#2b2631'), { dry: 0.2 }); G.line(S, Galga.open([E(H[0], 3.3), [x - 19.6, y + 48], [x - 4, y + 2]], 6), 1.4, G.hex('#6a5f5e'), { dry: 0.6 });
        for (const a of [2.9, 2.2, 1.57, 0.9, 0.25]) { const p = Galga.open(H.map((h) => E(h, a)), 5); G.line(S, p, 2.4, IRON(0.12), { dry: 0.1 }); G.line(S, p.map((q) => [q[0] - 0.8, q[1]]), 1, IRON(0.34 + 0.12 * (a - 0.25)), { dry: 0.55 }); }
        for (const h of H) { const p = Array.from({ length: 15 }, (_, i) => E(h, Math.PI - i * Math.PI / 14)); G.line(S, p, 2.6, IRON(0.14), { dry: 0.1 }); G.line(S, p.slice(0, 9).map((q) => [q[0], q[1] - 0.8]), 1.1, IRON(0.7), { dry: 0.6 }); }
        G.stroke(S, x + 1, y, 13, 6, 0.2, IRON(0.24), { dry: 0.1 }); G.stroke(S, x - 2, y - 2, 6, 1.8, 0.2, IRON(0.75), { dry: 0.2 });
        return S;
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
        const S = sheet({ x: 1080, y: 50, w: 420, h: 620 }, env, 'gate'), r = S.r, clip = G.polyMask(S, doorPath(-1)), top = (x) => { const u = (x - 1300) / 170; return DOOR.spring - 54 * Math.sqrt(Math.max(0, 1 - u * u)); };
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
        const J = { x: 1024, y: 146 }, zz = Math.max(1, V0.z) ** 0.75, S = sheet({ x: 930, y: 120, w: 190, h: 290 }, env, 'jacket', 2), r = S.r, { w, h, k } = S, n = w * h;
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
        G.work(S, { A, V, M: Mt, T, W, ramps: [COAT.white, COAT.cinnamon, COAT.jacket], steps: 7 }, [[20, 80, 0, 0.2, 0.8], [11, 60, 0.07, 0.45, 0.8], [6, 36, 0.07, 0.45, 0.6], [3, 18, 0.08, 0.3, 0.6]].map(([w, l, err, dry, snap]) => ({ w: w / zz, l: l / zz, gap: err ? 0.5 : 0.45, err: err || undefined, dry, snap, sway: err ? 0.32 : 0.16, rag: 1.4 })));
        // a cream binding round the edge, laid by hand: it catches on the lit side, sinks on the other
        const smooth = Galga.open([...out, out[0]].map((q) => [q[0], q[1]]), 6);
        for (let i = 0; i < smooth.length - 5; i += 5) { const q = smooth.slice(i, i + 7), X = q[2][0] - J.x, Y = q[2][1] - J.y, side = sm(-30, 34, X + (Y - 100) * 0.2), v = 0.5 - 0.4 * side + 0.1 * (r() - 0.5) - 0.08 * sm(60, 0, Y); if (r() < 0.16 + 0.34 * side) continue; G.line(S, q, 3.4 + r(), COAT.white(v), { dry: 0.35, wob: 0.4, clip: m }); }
        // the nail, and the tapes that tie it under a belly
        G.line(S, [[J.x + 5, J.y - 9], [J.x + 2, J.y + 6]], 3.6, IRON(0.02), {}); G.stroke(S, J.x + 6, J.y - 9, 9, 5.5, 0.35, IRON(0.34), { dry: 0.05, rag: 0.2 }); G.stroke(S, J.x + 4.6, J.y - 10.4, 5, 1.8, 0.35, IRON(0.85), { dry: 0.1 });
        for (const [p, v] of [[[[-57, 196], [-60, 208], [-54, 220], [-57, 232], [-64, 239], [-62, 249]], 0.42], [[[63, 188], [66, 200], [61, 212], [64, 224]], 0.2]]) { const q = Galga.open(p.map(([x, y]) => [J.x + x, J.y + y]), 6); G.line(S, q, 4.4, COAT.white(v), { dry: 0.25, wob: 0.5 }); G.line(S, q.map(([x, y]) => [x + 1.4, y]), 1.2, COAT.white(v - 0.16), { dry: 0.4 }); }
        return S;
    }

    // ---- 5 · floor and straw -------------------------------------------------------------------
    const bed = (X, z) => { const a = (X + 1.02) / 1.18, b = (z - 1.62) / 0.46, d = Math.sqrt(a * a + b * b) + 0.5 * (G.fbm(X * 2.6 + 3, z * 5 + 7) - 0.5); return sm(1.08, 0.72, d); };
    function strawTone(st, X, z) { const p = at(X, 0, z), l = floorLight(st, X, z), c = contact(st, p[0], p[1]); return [0.17 + 0.07 * sm(-2.3, -1.2, X) + 0.16 * (G.fbm(X * 2.2 + 20, z * 4 + 5) - 0.5) + 0.56 * l - 0.17 * c * (1 - 0.35 * l), l]; }
    function floor(env, st) {
        const S = sheet({ x: -40, y: 610, w: 1680, h: 340 }, env, 'floor'), r = S.r;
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
    // A dog lit by the window: b its buffers, D its place in the frame. The moon comes through
    // the bars; what the lit straw throws back up is read off the floor, column by column.
    // o: fall(x, y) 0..1 how much is left of the light there (a face lit, the rest in the dark)
    function moonDog(env, st, b, D, o = {}) {
        const back = new Float32Array(65); for (let i = 0; i < 64; i++) { let q = 0; for (let u = -2; u <= 2; u++) for (let z = 1.3; z < 1.75; z += 0.05) q += floorLight(st, (200 + (i + u) * 16 - VX) / 640, z); back[i] = Math.min(1, q / 45 * 2.2); }
        const lit = (x) => { const u = cl((x - 200) / 16, 0, 62.99), i = u | 0; return mix(back[i], back[i + 1], u - i); }, R = o.round ?? 0.07, rad = 9 * env.k * (o.near ?? 1), NZ = G.blur(G.blur(b.NZ.map((v, i) => v * b.A[i]), b.w, b.h, rad), b.w, b.h, rad);
        return G.dog(b, (i, X, Y) => {
            const x = D.x + X * D.k, y = D.y + Y * D.k, nx = b.NX[i], ny = b.NY[i], nz = b.NZ[i], nl = nx * LD[0] + ny * LD[1] + nz * LD[2];
            const l = moon((x - VX) / D.s, Math.max(0, (D.base - y) / D.s), D.z - R * NZ[i], 0.003, D.bars, true) * (1 - b.FAR[i] * 0.4), d = sm(-0.08, 0.86, nl), ao = b.AO[i], low = sm(0.45, 0.05, (D.base - y) / D.s), sky = sm(-0.45, 0.95, nl);
            const v = 0.1 + 0.06 * (0.5 - 0.5 * ny) + 0.17 * sky + 0.63 * d * (0.1 + 0.9 * l) * (1 - 0.5 * ao) + (0.07 + 0.2 * lit(x)) * Math.max(0, ny) * low + 0.1 * Math.max(0, nx) * (1 - nz * 0.5) - 0.13 * ao - 0.05 * b.FAR[i];
            return [cl((v + (o.lift ?? 0)) * (o.fall ? o.fall(x, y) : 1)), 0.5 * Math.max(0, ny) * low - 0.1 * (1 - d) + 0.2 * l * d];
        }, { k: env.k, seed: o.seed ?? 0, size: o.size ?? 1 }).canvas;
    }

    // Stalks that come up over the dogs' lower edge: they lie in the straw, not on it.
    function tufts(env, st, b, D, n, seed) {
        const S = sheet({ x: D.x - 40, y: D.base - 130, w: b.w / b.s * D.k + 90, h: 190 }, env, seed), r = S.r;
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
        const S = sheet({ x: 900, y: 500, w: 640, h: 400 }, env, 'props', 2), r = S.r;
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
        G.work(S, { A, V, M: Mt, T, ramps: [COAT.white, G.ramp(['#0b1026', '#14204a', '#22397a', '#4f73a6', '#a9c2cf']), G.ramp(['#0c0d16', '#231d22', '#4a3a34']), G.ramp(['#0a1322', '#152a3c', '#35586a', '#9db8bb', '#f0f0df'])], steps: 7 }, [{ w: 14, l: 50, gap: 0.45, dry: 0.15 }, { w: 7, l: 30, err: 0.06, dry: 0.35 }, { w: 3.4, l: 18, err: 0.07, dry: 0.3 }, { w: 1.8, l: 9, err: 0.09, dry: 0.15, snap: 0.3 }]);
        // its shadow, thrown the way the moon throws them all
        for (let i = 0; i < 46; i++) { const u = r(); G.stroke(S0, cx + 30 + u * 74, cy + 46 + (r() - 0.35) * 17 * (1 - 0.4 * u) + u * 9, 30 + r() * 40, 5 + r() * 5, 0.1, STRAW(0.04 + 0.05 * r()), { dry: 0.5 + 0.5 * u }); }
        const ox = Math.round((S.x - S0.x) * k), oy = Math.round((S.y - S0.y) * k);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, a = A[i / 4]; if (a <= 0) continue; const j = ((y + oy) * S0.w + x + ox) * 4; for (let z = 0; z < 4; z++) S0.p[j + z] = S0.p[j + z] * (1 - a) + S.p[i + z] * a; }
        for (let i = 0; i < 70; i++) { const x = cx - 66 + r() * 120, y = cy + 51 + r() * 9 - Math.abs(x + 10 - cx) * 0.17, l = 12 + r() * 30; G.line(S0, [[x, y], [x + l * 0.5, y - 5 * r()], [x + l, y - 9 * r() + 3]], 1.6 + r() * 1.4, STRAW(x < cx ? 0.24 + 0.55 * r() ** 1.4 : 0.14 + 0.2 * r()), { dry: 0.3, tip: [2, l * 0.2] }); }
    }

    // ---- 7 · the lit air -----------------------------------------------------------------------------
    function shaft(env) {
        const S = sheet({ x: -40, y: -40, w: 1300, h: 980 }, env, 'shaft'), r = S.r, n = 330;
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
    function dust(g, env, t, size = 1) {
        // it only shows where the light has come in past the window's edge
        const r = Motion.rng('dust'), q = winQuad(LEFT); g.save(); g.beginPath(); [q[1], [1700, 700], [1700, 1000], [560, 1000], q[3], q[2]].forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.clip();
        for (let i = 0; i < 170; i++) {
            const u = r(), d0 = r(), p = r() * 6.283, z = r(), sp = 0.4 + r(), a = RAY.a0 + (RAY.a1 - RAY.a0) * (0.04 + 0.92 * u) + 0.012 * Math.sin(t * 0.5 * sp + p), d = 330 + 1000 * ((d0 + t * 0.006 * sp) % 1);
            const x = RAY.x + Math.cos(a) * d + 5 * Math.sin(t * 0.7 * sp + p * 2), y = RAY.y + Math.sin(a) * d + 4 * Math.cos(t * 0.6 * sp + p), w = (0.7 + 1.9 * z ** 3) * size;
            const e = sm(0, 0.08, (d - 330) / 1000) * sm(1, 0.85, (d - 330) / 1000);
            g.globalAlpha = e * (0.35 + 0.55 * z) * (0.75 + 0.25 * Math.sin(t * 1.3 * sp + p)); g.fillStyle = z > 0.6 ? '#eef0dc' : '#a9c3c2';
            g.save(); g.translate(x, y); g.rotate(a + p); g.beginPath(); g.moveTo(-w, 0.1 * w); g.lineTo(-0.2 * w, -0.55 * w); g.lineTo(w, -0.2 * w); g.lineTo(0.4 * w, 0.6 * w); g.closePath(); g.fill(); g.restore();
        }
        g.restore();
    }

    // ---- called by the shots --------------------------------------------------------------------
    // One thing of the room, for a view, in one of the two lights: painted once and kept.
    // st(): the dogs whose shadows lie on the floor; built only if something has to be painted.
    const LAYERS = { corridor, lamp, walls, muzzle, gate, jacket, floor, props, shaft, tufts: (env, st) => tufts(env, st, ...st.tuft) }, meta = new Map(), VERSION = 1;
    const BOX = { corridor: [1090, 30, 420, 640], lamp: [1130, 60, 340, 480], walls: [-40, -40, 1680, 760], muzzle: [1480, 250, 110, 180], gate: [1080, 50, 420, 620], jacket: [930, 120, 190, 290], floor: [-40, 610, 1680, 340], props: [900, 500, 640, 400], shaft: [-40, -40, 1300, 980] };
    function layer(what, env, { view = FULL, mode = 'night', st = null, tag = '', box } = {}) {
        const b = box ?? BOX[what], x = Math.max(b[0], view.x), y = Math.max(b[1], view.y), key = `a1-${what}-${mode}${tag}-` + Store.hash([LAYERS[what], palette, bricks, wallTone, tinge, straw, stalk, VERSION, JSON.stringify([view, b, env.k])].join('|')); let L = meta.get(key);
        if (!L) {
            const c = Store.get(key, () => { V0 = view; palette(mode); const S = LAYERS[what](env, st && st()); V0 = FULL; palette('night'); return G.toCanvas(S); }), k = env.k * view.z * (view.z > 1.5 ? 1 : /jacket|props|muzzle/.test(what) ? 2 : 1);
            meta.set(key, (L = { c, x, y, w: c.width / k, h: c.height / k }));
        }
        return L;
    }
    palette('night');
    palette('siren'); const SIREN = COAT; palette('night');
    return { SIREN, layer, FULL, moon, floorLight, contact, cover, dust, moonDog, palette: () => ({ WASH, STONE, STRAW, IRON, COAT }) };
    })();

    // ==== the camera =========================================================================
    // c: { x, y, d } metres to the right, up and forward of the eye of the approved frame.
    // A plane at z is scaled about the vanishing point; the floor and the side wall, which run
    // away from us, are laid down in strips, each at its own distance.
    const persp = (c, z) => { const q = z - (c.d ?? 0); return [z / q, -(c.x ?? 0) * FOC / q, (c.y ?? 0) * FOC / q]; };
    function plane(g, c, z, fn) { const [f, dx, dy] = persp(c, z); g.save(); g.translate(VX + dx, VY + dy); g.scale(f, f); g.translate(-VX, -VY); fn(); g.restore(); }
    const show = (g, L, a = 1) => { if (a <= 0) return; const o = g.globalAlpha; g.globalAlpha = o * a; g.drawImage(L.c, L.x, L.y, L.w, L.h); g.globalAlpha = o; };
    // rows of a plate that lies on the floor, from y0 (its far edge) down
    function onFloor(g, c, plates, y0 = 640, y1 = 950, st = 4) {
        for (let y = y0; y < y1; y += st) {
            const [f, dx, dy] = persp(c, EYE * FOC / (y + st / 2 - VY)); g.save(); g.translate(VX + dx, VY + dy); g.scale(f, f); g.translate(-VX, -VY);
            for (const L of plates) { const k = L.c.width / L.w, a = Math.max(y, L.y), b = Math.min(y + st + 0.8, L.y + L.h); if (b > a) g.drawImage(L.c, 0, (a - L.y) * k, L.c.width, (b - a) * k, L.x, a, L.w, b - a); } g.restore();
        }
    }
    // the back wall as it is; the side wall, left of the corner, in columns
    function onWalls(g, c, L) {
        const k = L.c.width / L.w, corner = 331, st = 6;
        for (let x = L.x; x < corner; x += st) { const z = LEFT * FOC / (x + st / 2 - VX), [f, dx, dy] = persp(c, z); g.save(); g.translate(VX + dx, VY + dy); g.scale(f, f); g.translate(-VX, -VY); const w = Math.min(st + 0.8, corner - x + 0.8); g.drawImage(L.c, (x - L.x) * k, 0, w * k, L.c.height, x, L.y, w, L.h); g.restore(); }
        plane(g, c, WALL.z, () => g.drawImage(L.c, (corner - L.x) * k, 0, L.c.width - (corner - L.x) * k, L.c.height, corner, L.y, L.w - (corner - L.x), L.h));
    }

    // ==== the two of them ======================================================================
    // Paintings of our own of a drawing, kept by name: `light(b)` → the canvas.
    const painted = new Map(), known = new Map(), cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
    function painting(name, d, s, paint, extra = '', o) {
        const key = `a1-${name}-` + Store.hash(JSON.stringify([d.parts, d.cap, d.spots, d.box, d.face?.o, s]) + paint.toString() + room.moonDog + extra + (o ? 'J' : '')); let p = painted.get(key);
        if (!p) painted.set(key, (p = { c: Store.get(key, () => paint(Galga.build(d, s, o))), box: d.box, d }));
        return p;
    }
    // one painting with a piece of another in it, the join lost inside the form: spots [x, y, r] in the drawing's units
    function patched(base, other, spots) {
        const key = base.c.width + '|' + [base, other].map((p) => known.get(p) ?? (known.set(p, known.size), known.size - 1)) + JSON.stringify(spots); let p = painted.get(key); if (p) return p;
        const k = base.c.width / base.box[2], w = base.c.width, h = base.c.height, m = cv(w, h), q = m.getContext('2d');
        for (const [x, y, r] of spots) { const X = (x - base.box[0]) * k, Y = (y - base.box[1]) * k, v = q.createRadialGradient(X, Y, r * k * 0.72, X, Y, r * k); v.addColorStop(0, '#000'); v.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = v; q.fillRect(X - r * k, Y - r * k, 2 * r * k, 2 * r * k); }
        const c = cv(w, h), g = c.getContext('2d'), u = cv(w, h), v = u.getContext('2d'); g.drawImage(base.c, 0, 0); g.globalCompositeOperation = 'destination-out'; g.drawImage(m, 0, 0);
        v.drawImage(other.c, 0, 0); v.globalCompositeOperation = 'destination-in'; v.drawImage(m, 0, 0); g.globalCompositeOperation = 'lighter'; g.drawImage(u, 0, 0);
        p = { c, box: base.box, d: base.d }; painted.set(key, p); return p;
    }
    // A breath: the painting in columns, each pulled up a little from the ground, most at `x0`.
    // b: { x: where the ribs swell most, w: how far, y: the line that does not move, a: how much,
    //      lift: [x0, x1, d] the columns from x0 to x1 raised little by little to d: a head carried higher }
    function breathing(g, p, b, amt) {
        const { c, box } = p, k = c.width / box[2], st = 3; const [lx, mx, lift] = b.lift ?? [0, 1, 0]; if (Math.abs(amt * b.a) < 1e-4 && !lift) { g.drawImage(c, box[0], box[1], box[2], box[3]); return; }
        // on the painting's own pixels, column beside column: overlapped, their soft edges would show as a comb
        const pad = Math.ceil(c.height * 0.1), W = c.width, H = c.height + pad, q = (lung ?? (lung = cv(1, 1))).getContext('2d'); if (lung.width < W || lung.height < H) { lung.width = Math.max(lung.width, W); lung.height = Math.max(lung.height, H); } q.clearRect(0, 0, W + 2, H + 2);
        for (let X = 0; X < W; X += st) { const x = box[0] + X / k, w = Math.min(st, W - X), f = 1 + Math.exp(-(((x - b.x) / b.w) ** 2)) * b.a * amt, y0 = b.y + (box[1] - b.y) * f - lift * cl((x - lx) / (mx - lx)) ** 1.6; q.drawImage(c, X, 0, w, c.height, X, pad + (y0 - box[1]) * k, w, c.height * f); }
        g.drawImage(lung, 0, 0, W, H, box[0], box[1] - pad / k, box[2], box[3] + pad / k);
    }
    let lung = null;
    // in 1.5 s, out 2.1 s, a rest: 0..1
    const breath = (t, per = 4.1, lag = 0) => { const u = (((t + lag) / per) % 1 + 1) % 1; return u < 0.36 ? sm(0, 0.36, u) : 1 - sm(0.38, 0.86, u); };
    // eyes: which lid at t, for a list of blinks: 0 open, 1 half, 2 shut
    const blink = (t, list) => { for (const b of list) { const d = t - b; if (d >= 0 && d < 0.25) return d < 0.05 || d > 0.17 ? 1 : 2; } return 0; };
    const ease = (a, b, t) => sm(a, b, t), pulse = (t, a, up, hold, down) => sm(a, a + up, t) * (1 - sm(a + up + hold, a + up + hold + down, t));

    // what throws the shadows on the straw, for the full view
    let full = null; const FULLST = (env) => () => full ?? (full = { pairs: [[Galga.build('lying', MUM.k * env.k), MUM], [Galga.build('pupAsleep', PUP.k * env.k), PUP]] });
    const placed = (g, D, fn) => { g.save(); g.translate(D.x, D.y); g.scale(D.k, D.k); fn(); g.restore(); };

    // ==== A03 · the cell (the approved frame, alive) ============================================
    // Far to near: corridor and its lamp · gate · walls with the window · jacket and muzzle on their
    // nails · floor, straw, bowl, chain · the moon's shaft and dust · her · straw over her · the
    // puppy · straw over it · one stalk close to us.
    // Action: on the first chord the moon comes out of a cloud and finds the two of them awake and
    // asleep. She breathes, blinks, an ear turns on the second chord; on the third
    // the puppy sighs and she looks down at it.
    Film.add('A03', (g, s, sh, env) => {
        const st = FULLST(env), t = sh.t, u = ease(-0.12, 1.15, sh.u), cam = { d: 0.17 * u, x: -0.06 * u, y: -0.01 * u };
        const L = (w, o) => room.layer(w, env, { st, ...o }), moonL = 0.55 + 0.45 * pulse(s, -0.6, 1.0, 9, 1) - 0.16 * pulse(s, 1.9, 0.7, 0.2, 0.9) - 0.12 * pulse(s, 4.7, 0.6, 0.3, 0.9);
        const k = env.k * 1.12, eyes = blink(s, [1.35, 4.15, 4.45]), ear = s > 2.89 && s < 3.4;
        const mum = (tag, head) => painting('mum-' + tag, Galga.D.lying({ head }), MUM.k * k, (b) => room.moonDog(env, st(), b, MUM), ''), pup = (tag, head) => painting('pup-' + tag, Galga.D.pupAsleep({ head }), PUP.k * k, (b) => room.moonDog(env, st(), b, PUP, { seed: 1, round: 0.045, lift: 0.035, size: 0.8 }), '');
        g.fillStyle = '#0a1220'; g.fillRect(0, 0, 1600, 900);
        plane(g, cam, 6, () => { show(g, L('corridor')); show(g, L('lamp'), 0.9 + 0.1 * Math.sin(t * 9) * Math.sin(t * 2.3)); moth(g, t); });
        plane(g, cam, WALL.z, () => show(g, L('gate')));
        onWalls(g, cam, L('walls'));
        plane(g, cam, WALL.z - 0.05, () => { show(g, L('muzzle')); swaying(g, L('jacket'), t, 1); });
        const F = L('floor'), Pr = L('props'); plane(g, cam, WALL.z, () => { const kk = Pr.c.width / Pr.w; g.drawImage(Pr.c, 0, 0, Pr.c.width, (640 - Pr.y) * kk, Pr.x, Pr.y, Pr.w, 640 - Pr.y); });
        onFloor(g, cam, [F, Pr], 610);
        plane(g, cam, 2.2, () => show(g, L('shaft'), moonL)); plane(g, cam, 1.9, () => { g.globalAlpha = moonL; room.dust(g, env, t); g.globalAlpha = 1; });
        const low = Math.round(ease(5.7, 6.45, s) * 4) / 4 * 0.42; let m = low ? painting('mum-low', bent(low), MUM.k * k, (b) => room.moonDog(env, st(), b, MUM), '') : mum('awake', {}); const e = m.d.face.eye;
        if (eyes) m = patched(m, mum(eyes === 1 ? 'half' : 'shut', { eye: eyes === 1 ? 0.45 : 0 }), [[e[0], e[1], 9]]);
        if (ear) m = patched(m, mum('ear', { ear: 'prick' }), [[e[0] - 28, e[1] - 25, 37]]);   // wide enough for both ears, folded and pricked, tip and all
        plane(g, cam, MUM.z, () => { placed(g, MUM, () => breathing(g, m, { x: 168, w: 62, y: 196, a: 0.05 }, breath(t, 4.4))); show(g, L('tufts', { box: [MUM.x - 40, MUM.base - 130, 356 * MUM.k + 90, 190], tag: '-mum', st: () => ({ ...st(), tuft: [st().pairs[0][0], MUM, 520, 'tufts-mum'] }) })); });
        const p = pup('asleep', {});
        plane(g, cam, PUP.z, () => { placed(g, PUP, () => breathing(g, p, { x: 44, w: 30, y: 80, a: 0.075 }, breath(t, 2.3, 0.6) + 0.5 * pulse(s, 5.75, 0.25, 0.1, 0.5))); show(g, L('tufts', { box: [PUP.x - 40, PUP.base - 130, 136 * PUP.k + 90, 190], tag: '-pup', st: () => ({ ...st(), tuft: [st().pairs[1][0], PUP, 260, 'tufts-pup-'] }) })); });
        // a cloud leaves the moon as the chord falls
        const dim = 1 - moonL; if (dim > 0.01) { g.globalCompositeOperation = 'multiply'; g.globalAlpha = Math.min(1, dim * 1.5); g.fillStyle = '#3d4d7a'; g.fillRect(0, 0, 1600, 900); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; }
    });
    // The jacket on its nail, its hem in the draught: rows, each a little further along the same wave.
    function swaying(g, L, t, amp, nail = 146) {
        const k = L.c.width / L.w, st = 3; for (let y = 0; y < L.h; y += st) { const q = Math.max(0, L.y + y - nail) / 210, dx = amp * (5.5 * q ** 1.4 * Math.sin(t * 1.15) + 2.6 * q * q * Math.sin(t * 2.7 - q * 3.4)); g.drawImage(L.c, 0, y * k, L.c.width, Math.min(st + 0.7, L.h - y) * k, L.x + dx, L.y + y, L.w, Math.min(st + 0.7, L.h - y)); }
    }
    // a moth round the lamp of the corridor
    function moth(g, t) { const a = t * 2.1, x = 1296 + 24 * Math.sin(a * 1.3) + 9 * Math.sin(a * 3.7), y = 312 + 17 * Math.cos(a * 1.7) + 6 * Math.sin(a * 5.1), w = 2.6 * Math.abs(Math.sin(t * 34)) + 0.8; g.fillStyle = '#ffe9b8'; g.beginPath(); g.ellipse(x, y, w, 1.5, 0.5, 0, 7); g.fill(); }

    // ==== nearer: a window on the same room =====================================================
    // V { x, y, w }: the part of the frame of A03 that fills the picture; m: paint beyond it, for the camera
    const window_ = (x, y, w, m = 0.06) => { const h = w * 9 / 16; return { x, y, w, h, Z: 1600 / w, paint: { x: x - w * m, y: y - h * m, w: w * (1 + 2 * m), h: h * (1 + 2 * m), z: 1600 / w, plain: 1 } }; };
    const through = (g, V, fn) => { g.save(); g.scale(V.Z, V.Z); g.translate(-V.x, -V.y); fn(); g.restore(); };
    // a picture that only some plates can use: a sheet over the whole frame, in the frame's units
    const card = (name, env, paint, box = [-60, -60, 1720, 1020]) => { const key = `a1-${name}-` + Store.hash(paint.toString() + box + env.k); let L = painted.get(key); if (!L) painted.set(key, (L = { c: Store.get(key, () => { const S = G.sheet({ x: box[0], y: box[1], w: box[2], h: box[3] }, env.k, name); paint(S, room.palette()); return G.toCanvas(S); }), x: box[0], y: box[1], w: box[2], h: box[3] })); return L; };
    // straw close to the lens, along the bottom edge: a few big dark stalks, bent, some of them lit at the tip
    const nearStraw = (S, P) => { const r = S.r; for (let i = 0; i < 46; i++) { const x = -40 + r() * 1700, e = Math.abs(x - 800) / 800, y = 905 + r() * 50, a = -1.571 + (r() < 0.5 ? -1 : 1) * (0.5 + r() * 0.95), l = (90 + r() * 170) * (0.45 + 0.75 * e) + 120 * e * e * r(), X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; G.line(S, [[x, y], [(x + X) / 2 + (r() - 0.5) * 12, (y + Y) / 2 - r() * 14], [X, Y]], 7 + r() * 9, P.STRAW(0.06 + 0.2 * r() + (r() < 0.2 ? 0.28 : 0)), { dry: 0.35, tip: [4, l * 0.55] }); } };

    // ==== A04 · the two of them, close ===========================================================
    // Far to near: wall · floor and straw · the shaft · her (neck, forelegs, head) · the puppy, lying
    // on her forelegs · straw over it · dust · stalks at the lens.
    // Action: the puppy sleeps; she does not. She shuts her eyes, bends her neck down over it, stays,
    // looks; a last word of the voice and she lifts her head again to where the door is.
    const V4 = window_(552, 462, 534), PUP4 = { ...PUP, x: 690, y: 622, base: 772 };
    // her neck between two drawings: 0 as she lies in A03, 1 bent down over the puppy
    const NECK = [[[216, 97.6], [220, 95]], [[229, 87.6], [236, 85.5]], [[239, 75.6], [250, 77.5]], [[247, 62], [266, 71]], [[257, 49], [283, 69]], [[274, 50], [293, 80]], [[283, 66], [287, 96]], [[279.6, 82], [276, 103]], [[277.6, 95], [273, 110]], [[280, 107], [277, 119]], [[285, 120], [283, 130]], [[287.6, 134], [286, 140]]];
    function bent(u, head = {}) {
        const d = Galga.D.lying({ head: { x: mix(262, 282, u) + 3 * Math.sin(u * Math.PI), y: mix(54, 80, u), rot: mix(-0.06, 0.8, u), ear: u > 0.5 ? 'back' : 'half', ...head } }), b = d.parts.find((q) => q.n === 'body'), i = b.p.findIndex((q) => q[0] === 216);
        NECK.forEach(([p, q], j) => { b.p[i + j] = [mix(p[0], q[0], u), mix(p[1], q[1], u)]; });
        b.bumps = b.bumps.map((q) => (q[0] === 254 ? [mix(254, 248, u), mix(84, 88, u), 30, 5, mix(-1, -0.5, u), 1.5] : q[0] === 264 ? [mix(264, 262, u), mix(98, 102, u), 24, 4, mix(-1.2, -0.65, u), -1.4] : q)); return d;
    }
    let st4 = null; const ST4 = (env) => () => st4 ?? (st4 = { pairs: [[Galga.build('lying', MUM.k * env.k), MUM], [Galga.build('pupAsleep', PUP.k * env.k), PUP4]] });
    Film.add('A04', (g, s, sh, env) => {
        const st = ST4(env), t = sh.t, V = V4, u = sh.u, cam = { x: 0.012 - 0.03 * u, d: 0.03 * u }, k = env.k * V.Z, L = (w, o) => room.layer(w, env, { view: V.paint, st, ...o });
        const q = mix(mix(0.42, 1, ease(1.5, 2.75, s)), 0.3, ease(4.3, 5.2, s)), pose = Math.round(q * 9) / 9;
        const mum = (eye) => { const d = bent(pose, { eye }); d.box = [96, 18, 280, 196]; return painting('close-mum', d, MUM.k * k, (b) => { const p = st(); return room.moonDog(env, p, b, MUM, { near: V4.Z, fall: (x, y) => 1 - [[2, 3, 0.16], [4, 7, 0.13], [5, 12, 0.1], [4, 18, 0.07], [2, 25, 0.05]].reduce((a, [i, j, w]) => a + w * room.cover(...p.pairs[1], x + i, y + j), 0) }); }); };
        const pup = (head) => painting('close-pup', Galga.D.pupAsleep({ head }), PUP.k * k, (b) => room.moonDog(env, st(), b, PUP4, { seed: 1, round: 0.045, lift: 0.07, near: V4.Z }));
        g.fillStyle = '#0a1220'; g.fillRect(0, 0, 1600, 900);
        through(g, V, () => {
            plane(g, cam, WALL.z, () => show(g, L('walls'))); onFloor(g, cam, [L('floor')], 640, V.y + V.h + 20, 2);
            plane(g, cam, 2.1, () => show(g, L('shaft'), 0.75 + 0.2 * Math.sin(t * 0.8)));
            const lids = blink(s, [1.32, 4.2]) || (s > 3.15 && s < 3.75 ? (s < 3.25 || s > 3.62 ? 1 : 2) : 0), base = mum(pose > 0.5 ? 0.72 : 1); let m = base; if (lids) { const e = base.d.face.eye; m = patched(base, mum(lids === 1 ? 0.4 : 0), [[e[0], e[1], 9]]); }
            plane(g, cam, MUM.z, () => placed(g, MUM, () => breathing(g, m, { x: 150, w: 55, y: 196, a: 0.035 }, breath(t, 4.4))));
            plane(g, cam, PUP.z, () => { placed(g, PUP4, () => breathing(g, pup({}), { x: 44, w: 32, y: 80, a: 0.08 }, breath(t, 2.3, 0.6) + 0.9 * pulse(s, 3.0, 0.5, 0.15, 0.7))); });
            plane(g, cam, 1.4, () => room.dust(g, env, t, 0.42));
        });
        g.save(); g.translate(-14 + 40 * u, 0); show(g, card('nearStraw', env, nearStraw)); g.restore();
    });

    // ==== A05 · the siren ========================================================================
    // Far to near: corridor · gate · wall · muzzle and jacket on their nails · THE SAME, painted in
    // the siren's light with their shadows thrown on the wall, seen only where the beam falls
    // (the window's bars are in it) · her head and neck, night and lit in the same way.
    // Action: the beam turns past twice, left to right: over her face, the jacket, the gate, the
    // muzzle. At the second her head comes up and her ears stand.
    const V5 = window_(590, 72, 1000), HER5 = { x: 262, y: 54, sx: 262, sy: 520, k: 5.3 };
    // what the window lets through, as a mask: four slats of light with the bars' shadows between, ragged where the brush ran dry
    const beamCard = (S) => {
        const r = S.r, slat = (x0, x1, y0, y1) => G.lay(S, G.polyMask(S, [[x0 + 90, y0], [x1 + 90, y0], [x1 - 90, y1], [x0 - 90, y1]]), () => [255, 255, 255], 1.77, { w: 26, l: 210, dry: 0.3, gapY: 0.5, rag: 1.2, tint: 0 });
        for (const [a, b] of [[30, 150], [172, 300], [324, 452], [476, 580]]) { slat(a, b, -40, 470); slat(a - 8, b - 8, 500, 1000); }
        for (let i = 0; i < 60; i++) { const y = r() * 940, side = r() < 0.5; G.stroke(S, (side ? 20 : 590) + 90 - y * 0.18 + (r() - 0.5) * 26, y, 130, 12, 1.77, [255, 255, 255], { dry: 0.9, tint: 0 }); }
    };
    const off = [], buffer = (n, env) => { const c = off[n] ?? (off[n] = cv(env.W * env.k, env.H * env.k)), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.setTransform(env.k, 0, 0, env.k, 0, 0); return q; };
    const darkOf = new Map(), dark = (L, col = '#150a14') => { const key = L.c; if (darkOf.has(key)) return { ...L, c: darkOf.get(key) }; const c = cv(L.c.width, L.c.height), q = c.getContext('2d'); q.drawImage(L.c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); darkOf.set(key, c); return { ...L, c }; };
    // everything drawn by `lit` shows only inside the beam, whose middle is at screen x
    function inBeam(g, env, n, x, wide, a, lit) {
        if (x < -420 * wide || x > 1600 + 420 * wide || a <= 0) return; const q = buffer(n, env); lit(q); q.setTransform(env.k, 0, 0, env.k, 0, 0); q.globalCompositeOperation = 'destination-in'; q.translate(x, 0); q.scale(wide, 1); const B = card('beam', env, beamCard, [-90, -30, 790, 960]); q.drawImage(B.c, B.x - 305, B.y, B.w, B.h);
        g.save(); g.globalAlpha = a; g.drawImage(q.canvas, 0, 0, env.W, env.H); g.restore();
    }
    // her, by the siren: hard light from the left, everything it touches orange
    // (white fur and cinnamon fur by colours mixed for it: a tint over the night's blues would go green)
    const orangeDog = (env, b, size = 1) => { const P = room.SIREN, n = b.w * b.h, mats = new Uint8Array(n); for (let i = 0; i < n; i++) mats[i] = b.CAP[i] > 0.5 ? 4 : 3; return G.dog({ ...b, CAP: new Float32Array(n) }, (i) => { const v = -0.86 * b.NX[i] - 0.36 * b.NY[i] + 0.36 * b.NZ[i]; return [cl(0.2 + 0.8 * sm(-0.15, 0.8, v) - 0.3 * b.AO[i] - 0.14 * b.FAR[i], 0.02, 1), 0]; }, { k: env.k, size, mats, ramps: [P.white, P.cinnamon] }).canvas; };
    Film.add('A05', (g, s, sh, env) => {
        const st = FULLST(env), t = sh.t, V = V5, u = sh.u, cam = { d: 0.06 + 0.08 * u, x: 0.02 * u }, L = (w, o) => room.layer(w, env, { view: V.paint, st, ...o });
        // where the beam is on the wall (screen x), pass by pass
        const pass = (a, d) => (s < a || s > a + d ? null : -380 + 2560 * ((s - a) / d)), x = pass(0.02, 1.35) ?? pass(1.62, 1.5) ?? 9999;
        // she comes in as A04 leaves her (head up, ears half), shrinks from the light when it reaches her, and at the second pass is up again
        const up = ease(1.86, 2.3, s), duck = ease(0.18, 0.5, s), pose = Math.round((mix(mix(0.3, 0.62, duck), -0.12, up) - 0.1 * ease(1.0, 1.3, s) * (1 - up)) * 10) / 10;
        const head = { ear: up > 0.55 ? 'prick' : up > 0.2 || duck < 0.5 ? 'half' : 'back', eye: up > 0.3 ? 1.12 : duck < 0.5 ? 1 : 0.85 }, box = [96, -26, 280, 200], k = env.k * HER5.k;
        const her = (how, h = {}) => { const d = bent(pose, { ...head, ...h }); d.box = box; return painting('siren-' + how, d, k, how === 'lit' ? (b) => orangeDog(env, b) : (b) => room.moonDog(env, FULLST(env)(), b, MUM, { near: 2 }), how === 'lit' ? orangeDog.toString() : ''); };
        const wall = (q, mode, bx) => through(q, V, () => {
            plane(q, cam, WALL.z, () => { show(q, L('gate', { mode })); show(q, L('walls', { mode })); });
            const Mz = L('muzzle', { mode }), Jk = L('jacket', { mode }), mu = (m, x, y, k, a) => { q.save(); q.globalAlpha = a; q.translate(1537 + x, 268 + y); q.scale(k, k); q.translate(-1537, -268); show(q, m); q.restore(); };
            plane(q, cam, WALL.z, () => {
                if (mode === 'siren') { const o = (bx / V.Z + V.x); q.save(); q.translate((1024 - o) * 0.16 + 14, 16); swaying(q, dark(Jk, '#2c1016'), t, 1); q.restore(); mu(dark(L('muzzle')), (1537 - o) * 0.2 + 10, 14, 2.7, 0.8); }
                mu(Mz, 0, 0, 1.55, 1); swaying(q, Jk, t, 1);
            });
        });
        g.fillStyle = '#0a1220'; g.fillRect(0, 0, 1600, 900);
        through(g, V, () => { plane(g, cam, 6, () => { show(g, L('corridor')); show(g, L('lamp'), 0.92 + 0.08 * Math.sin(t * 9)); }); });
        wall(g, 'night'); inBeam(g, env, 0, x, 1, 1, (q) => wall(q, 'siren', x));
        const place = (q, p) => { q.save(); q.translate(HER5.sx - 14 * u - 34 * up, HER5.sy + 8 * u); q.scale(HER5.k, HER5.k); q.translate(-HER5.x, -HER5.y); breathing(q, p, { x: 170, w: 55, y: 196, a: 0.03 }, breath(t, 3)); q.restore(); };
        place(g, her('night')); inBeam(g, env, 1, x + 160, 1.25, 1, (q) => place(q, her('lit')));
    });

    // ==== A08 · the puppy opens its eyes ===========================================================
    // Far to near: the wall, out of focus · her flank and foreleg, big · straw · the puppy's face, from the front ·
    // straw against its chest; all of it twice, night and lit, the second seen only where the light has come · dust.
    // Action: the gate swings: its light comes in from the right with the bars' shadows in it, slides
    // over the face with the shadow of the bars; the ears go up, the eyes open, and look at who is there.
    const doorCard = (S) => { const r = S.r; G.lay(S, G.polyMask(S, [[70, -40], [2960, -40], [2960, 960], [0, 960]]), () => [255, 255, 255], 1.6, { w: 40, l: 300, dry: 0.2, gapY: 0.5, rag: 1.2, tint: 0 }); G.lay(S, G.polyMask(S, [[150, -40], [2960, -40], [2960, 960], [90, 960]]), () => [255, 255, 255], 1.6, { w: 60, l: 300, dry: 0, tint: 0 }); for (const x of [250, 520, 800]) G.line(S, [[x + 34, -40], [x + 10, 450], [x - 30, 980]], 44, [0, 0, 0], { wipe: 1, dry: 0.12, wob: 0.1 }); G.line(S, [[20, 640], [796, 662]], 38, [0, 0, 0], { wipe: 1, dry: 0.12, wob: 0.1 }); for (let i = 0; i < 40; i++) { const y = r() * 940; G.stroke(S, 66 - y * 0.07 + (r() - 0.5) * 26, y, 130, 10, 1.64, [255, 255, 255], { dry: 0.95, tint: 0 }); } };
    // her body without her head: what is behind the puppy when we look at its face
    const flank = () => { const d = Galga.D.lying(); d.parts = d.parts.filter((q) => !/skull|jaw|ear/.test(q.n)); d.cap = []; delete d.face; d.face = Galga.head({ x: -900, y: -900, k: 0.5 }).face; d.box = [120, 40, 200, 130]; return d; };
    const pupFace = (pose) => { const d = Galga.D.pupFace(pose); d.name = 'pupFace-a1'; for (const m of d.marks) if (m.line && m.w > 1.45 && m.w < 1.55) { m.w = 1.05; m.a = 0.8 * (m.a ?? 1); } for (const q of d.parts) if (q.mat === 'ear') q.soft = q.soft.map(([x, y, r]) => [x * 0.94, y + 5, r * 0.75]); return d; };
    Film.add('A08', (g, s, sh, env) => {
        const t = sh.t, u = sh.u, k = 7.3 * (1 + 0.05 * u);
        const eyes = s < 0.98 ? 0 : s < 1.07 ? 0.72 : 0.95, look = s < 1.46 ? [0.25, 0.1] : [0.8, -0.5], ears = s < 1.02 ? 'back' : 'up';
        const face = (lit) => Cast.dog('gouache', pupFace({ eyes, look: eyes ? look : [0, 0], ears }), { k: 7.6, light: lit ? [0.74, -0.34, 0.42] : [-0.6, -0.7, 0.3], level: lit ? 0.02 : -0.2 });
        const fl = (lit) => painting('flank' + (lit ? 1 : 0), flank(), 8.4 * env.k, (b) => { const m = new Uint8Array(b.w * b.h); for (let i = 0; i < m.length; i++) m[i] = b.CAP[i] > 0.5 ? 4 : 3; return G.dog(lit ? { ...b, CAP: new Float32Array(m.length) } : b, (i) => { const v = lit ? 0.8 * b.NX[i] - 0.3 * b.NY[i] + 0.36 * b.NZ[i] : -0.5 * b.NX[i] - 0.75 * b.NY[i] + 0.3 * b.NZ[i]; return [cl(0.1 + (lit ? 0.42 : 0.5) * sm(0, 0.95, v) - 0.3 * b.AO[i], 0.02, 1), 0]; }, { k: env.k, size: 1.5, ...(lit ? { mats: m, ramps: [FLANK, KISSRAMP[1]] } : {}) }).canvas; });
        const scene = (q, lit) => {
            show(q, lit ? wallLit(env) : wallNight(env));
            const b = fl(lit); q.save(); q.translate(790 - 26 * u, 610); q.scale(8.6, 8.6); q.translate(-232, -150); breathing(q, b, { x: 200, w: 50, y: 196, a: 0.02 }, breath(t, 4.4)); q.restore();
            show(q, card('bedStraw' + (lit ? 1 : 0), env, lit ? bedLit : bedDark), 1);
            const nod = 5 * Math.sin(t * 2.4) + 26 * (1 - ease(0.95, 1.3, s)); Cast.put(q, face(lit), 790 + 10 * u, 838 + nod, k, { rot: 0.05 - 0.09 * ease(1.0, 1.45, s), mul: lit ? ['#ffd9a4', 0.75] : ['#5676ac', 0.72] });
            q.save(); q.translate(0, 26); show(q, card('bedFront' + (lit ? 1 : 0), env, lit ? bedFrontLit : bedFrontDark)); q.restore();
        };
        // the light keeps to the right of its left ear: that side stays in the night
        scene(g, 0); const open_ = 1 - (1 - cl(s / 1.05)) ** 2.4, q = buffer(0, env); scene(q, 1); q.globalCompositeOperation = 'destination-in'; const D = card('door', env, doorCard, [-60, -40, 3000, 1000]); q.drawImage(D.c, mix(1620, -640, open_), D.y, D.w, D.h);
        g.drawImage(q.canvas, 0, 0, 1600, 900); motes(g, t, 0.8);
    });
    // straw round the puppy: masses, then stalks; behind it (y from 640) and in front of its chest
    const bed = (S, P, y0, lo, hi, n) => { const r = S.r; for (let i = 0; i < n; i++) { const f = i / n, x = r() * 1720 - 60, y = y0 + (990 - y0) * r() ** 0.7 + 30 * Math.sin(x * 0.006 + 1), big = f < 0.3, a = (r() - 0.5) * (big ? 0.7 : 1.8), l = big ? 130 + r() * 160 : 70 + r() * 210; if (big) G.stroke(S, x, y, l, 24 + r() * 26, a, P.STRAW(lo + 0.08 * r()), { dry: 0.45 }); else G.line(S, [[x - Math.cos(a) * l / 2, y - Math.sin(a) * l * 0.3], [x, y - 10 * r()], [x + Math.cos(a) * l / 2, y + Math.sin(a) * l * 0.3]], 5 + r() * 7, P.STRAW(lo + (hi - lo) * r() ** 1.6), { dry: 0.3, tip: [3, l * 0.3] }); } };
    const FLANK = G.ramp(['#1d1420', '#38242e', '#5a3d40', '#84604f', '#b28a68', '#dab588', '#f4dcae']);
    const bedDark = (S, P) => bed(S, P, 690, 0.08, 0.36, 620), bedLit = (S) => bed(S, WARMSTRAW, 690, 0.12, 0.95, 620), bedFrontDark = (S, P) => bed(S, P, 850, 0.06, 0.34, 260), bedFrontLit = (S) => bed(S, WARMSTRAW, 850, 0.1, 0.85, 260);
    const WARMSTRAW = { STRAW: G.ramp(['#160f1c', '#2c1d24', '#4d3428', '#7a552f', '#a97b3e', '#d2a456', '#efcb82', '#ffeebb']) };

    // ==== A09 · the kiss ==========================================================================
    // Far to near: wall · the moon's shaft · straw · the puppy, sitting, its face up · her tongue · her, bent down
    // over it (her muzzle in front of its face) · dust · stalks at the lens. The moon is on the two heads and nothing else.
    // Action: she comes down to it, it shuts its eyes; she licks its face, slowly, three times, with rests; at each
    // it pushes up into her. At the end both have their eyes shut.
    const LICKS = [[1.32, 1.1], [2.86, 1.15], [4.4, 1.2]];
    const KISSRAMP = [G.ramp(['#0f1430', '#1a2248', '#2d3560', '#50547a', '#84808f', '#bba79c', '#e6ceae', '#faeacb', '#fffbee']), G.ramp(['#150e24', '#261732', '#43253c', '#6b373c', '#98533a', '#c47744', '#e4a060', '#f7c88a', '#ffe8bc'])];
    Film.add('A09', (g, s, sh, env) => {
        const t = sh.t, u = sh.u, K = Galga.KISS?.lie ?? [163, 2], c = [328, 100], k = 7.7, cam = 0.985 + 0.075 * u;
        // the moon comes from above, behind her; its light is lost a head's length away from the kiss
        const light = (toHer) => (b) => { const n = b.w * b.h, mats = new Uint8Array(n); for (let i = 0; i < n; i++) mats[i] = b.CAP[i] > 0.5 ? 4 : 3; const cn = G.dog({ ...b, CAP: new Float32Array(n) }, (i, X, Y) => { const [x, y, f] = toHer(X, Y), nx = b.NX[i] * f, v = -0.42 * nx - 0.8 * b.NY[i] + 0.42 * b.NZ[i], d = Math.hypot((x - c[0]) / 1.5, y - c[1] + 8), q = 0.3 + 0.7 * sm(92, 26, d); return [cl((0.12 + 0.9 * sm(-0.1, 0.85, v) - 0.32 * b.AO[i] + 0.1 * Math.max(0, nx * f)) * q, 0.02, 1), 0]; }, { k: env.k, mats, ramps: KISSRAMP }).canvas; if (b.d.marks) Cast.marks(cn, b, b.d, 'gouache'); return cn; };
        const dep = light.toString() + c, mum = (n, head) => { const d = Galga.D['lieLick' + n]({ head }); d.box = [196, 22, 200, 190]; if (n === 2) d.marks = []; else d.parts.find((q) => q.n === 'jaw').p = d.face.jaw([[28, 30], [42, 28], [58, 27], [72, 28], [85, 29], [88.5, 34], [85, 39.4], [77, 42.4], [66, 42], [55, 39.4], [46, 35.4], [36, 33]]); /* with the mouth shut its back end stays inside the cheek */ return painting('kiss-mum' + n, d, k * env.k * 1.05, light((x, y) => [x, y, 1]), dep + JSON.stringify(d.marks ?? 0)); };
        const pd = [Galga.D.pupKissed(), (Galga.D.pupKissed2 ?? Galga.D.pupKissed)(), Galga.D.pupKissed({ head: { eye: 1.1 } }), Galga.D.pupKissed({ head: { eye: 0.45 } })], pup = pd.map((d, i) => painting('kiss-pup' + i, d, k * env.k * 1.05, light((x, y) => [213 + K[0] - (x - d.at[0]), 208 + K[1] + y - d.at[1], -1]), dep));
        // each lick: down to the cheek, the tongue goes up it, away; the last one ends with her eyes shut and her muzzle resting there
        let f = 0, push = 0; for (const [a, l] of LICKS) { const q = (s - a) / l; if (q > 0 && q < 1) f = q < 0.14 ? 1 : q < 0.52 ? 2 : q < 0.84 ? 3 : 1; push = Math.max(push, pulse(s, a + l * 0.12, l * 0.35, 0.15, l * 0.7)); }
        let lap = 0; for (const [a, l] of LICKS) { const q = (s - a) / l; if (q > 0 && q < 1) lap = cl((q - 0.14) / 0.38); }
        // between the drawings her head travels: it comes up from the lick, and goes down again before the next drawing takes over
        let rise = 0; for (const [a, l] of LICKS) { const up = a + 0.52 * l, dn = a + 0.84 * l; if (s >= up && s < dn) rise = -13 * (1 - sm(up - 0.04, up + 0.2, s)) - 8.5 * sm(dn - 0.16, dn + 0.04, s); else if (s >= dn && s < dn + 0.3) rise = 4.5 * (1 - sm(dn - 0.04, dn + 0.2, s)); }
        const rest = s > 5.6, look = f === 3 ? 0.62 : 0.45, base = mum(1, { eye: 0.45 }), m = f <= 1 && !rest ? base : patched(base, rest ? mum(1, { eye: 0 }) : mum(f, f === 2 ? {} : { eye: look }), [[308, 82, 95]]);
        g.fillStyle = '#070d1a'; g.fillRect(0, 0, 1600, 900);
        g.save(); g.translate(800, 430); g.scale(cam, cam); g.translate(-800, -430);
        show(g, card('kissDark', env, kissDark)); g.globalAlpha = 0.62 + 0.38 * Math.max(pulse(s, 0, 0.7, 0.3, 1.2), pulse(s, 1.3, 0.5, 0.3, 1.2), pulse(s, 2.8, 0.5, 0.3, 1.2), pulse(s, 4.4, 0.8, 2, 1)); show(g, card('kissShaft', env, kissShaft)); g.globalAlpha = 1;
        const on = (fn, dx = 0, dy = 0) => { g.save(); g.translate(800 + dx, 440 + dy); g.scale(k, k); g.translate(-c[0], -c[1]); fn(); g.restore(); };
        show(g, card('kissStraw', env, kissStraw));
        on(() => { g.translate(213 + K[0], 208 + K[1]); g.scale(-1, 1); g.rotate(0.03 * push + 0.006 * Math.sin(t * 1.3)); const i = push > 0.45 ? 1 : s < 0.72 ? 2 : s < 0.86 ? 3 : 0; g.translate(-pd[i].at[0], -pd[i].at[1]); breathing(g, pup[i], { x: 40, w: 30, y: 98, a: 0.03 }, breath(t, 2.3)); }, -10 * push - 12 * ease(5.3, 5.9, s), 0);
        if (f === 2 && !rest) on(() => { const [o, a, b] = mum(2, {}).d.face.P([[0, 0], [1, 0], [0, 1]]), T = card('tongue', env, tongueCard, [700, 180, 660, 300]), e = Math.sin(lap * Math.PI); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]); g.translate(91, 36); g.rotate(0.24 - 0.42 * lap); g.scale(0.62 + 0.4 * e, 0.86); g.translate(-91, -36); const sh = dark(T, '#3a1420'); g.globalAlpha = 0.35; g.drawImage(sh.c, T.x / 11 - 0.6, T.y / 11 + 1.6, T.w / 11, T.h / 11); g.globalAlpha = 1; g.drawImage(T.c, T.x / 11, T.y / 11, T.w / 11, T.h / 11); });
        on(() => { breathing(g, m, { x: 215, w: 40, y: 196, a: 0.02, lift: [228, 338, 13 * (1 - ease(0.05, 1.15, s)) + 1.6 * (f === 3 ? 1 : 0) + rise + 0.8 * Math.sin(t * 1.7) * (f ? 0 : 1) * ease(1, 1.4, s)] }, breath(t, 4.4)); });
        g.restore(); motes(g, t, 1);
        g.save(); g.translate(30 - 60 * u, 24); show(g, card('nearStraw', env, nearStraw)); g.restore();
    });
    // her tongue, in the units of her head times 11: laid with the brush along its length, its edge turned up to the light
    const tongueCard = (S) => {
        const r = S.r, P = G.ramp(['#3a142c', '#6e2a40', '#a84c5a', '#d27478', '#ea9c94', '#f8c4b2', '#ffe6d2']), edge = [[70, 31], [84, 31.4], [94, 32], [101, 31], [106.5, 28.6], [111, 25.4], [114.6, 23.2], [117.4, 23.8], [118.2, 26.4], [115.6, 30.4], [110.6, 34.6], [103, 38], [94, 39.4], [82, 38.6], [70, 38]].map(([x, y]) => [x * 11, y * 11]), M = G.polyMask(S, Galga.open([...edge, edge[0]], 6)), mid = [[70, 34.6], [88, 35.2], [99, 35], [107, 31.4], [113, 26.6], [117, 23]].map(([x, y]) => [x * 11, y * 11]);
        const dir = (x) => (x < 1060 ? -0.06 : x < 1170 ? -0.42 : -0.75), side = (x, y) => { let b = 1e9, v = 0; const q = Galga.open(mid, 6); for (const [a, c] of q) { const d = Math.hypot(x - a, y - c); if (d < b) { b = d; v = (y - c) / 42; } } return v; };
        G.lay(S, M, () => P(0.36), -0.3, { w: 14, l: 60, dry: 0 }); for (let i = 0; i < 420; i++) { const x = 760 + r() * 540, y = 240 + r() * 190, v = side(x, y); G.stroke(S, x, y, 30 + r() * 46, 5 + r() * 7, dir(x), P(cl(0.5 - 0.34 * v + 0.12 * (r() - 0.5) - 0.36 * sm(1030, 900, x) - (Math.abs(v) < 0.09 ? 0.1 : 0))), { dry: 0.4, clip: M }); }
        G.line(S, Galga.open([[99, 31.6], [105.4, 29.2], [110.6, 25.4], [114.4, 23]].map(([x, y]) => [x * 11, y * 11]), 6), 6, P(0.9), { dry: 0.55, clip: M });
    };

    // ==== A10 · the jacket, the muzzle ==============================================================
    // (a) Far to near: wall · the corridor's light on it, with the bars' shadows · the arm's shadow · nail ·
    // jacket · the hand that pinches it at the top, the arm cut by the frame.
    // (b) the red cloth, whole frame, right to left; the cut is behind it.
    // (c) wall with the barred light · the muzzle's far wires · her head, her neck in the red jacket ·
    // the near wires · the strap over her cheek · the two hands.
    // (d) her eye, what is mirrored in it, the lid · wires, too near to be sharp.
    // Action: hand, pinch, pull (chord); red; the cage comes and shuts (chord), the strap is drawn tight; her eye: the
    // door's light narrows in it and goes out.
    const V10 = window_(738, 96, 380), NAIL = [(1024 - 738) * 1600 / 380, 214], CUT = { cloth: 1.5, c: 1.86, shut: 2.66, d: 3.2 };
    // the cloth as it passes: folds that run with it, a cream binding on both edges, a corner of the figure
    const RED = G.ramp(['#2a0710', '#560b14', '#8e1016', '#c41c1a', '#e83a24', '#ff6b42', '#ffae7c']), WARMWHITE = KISSRAMP[0];
    const clothBox = [-80, -60, 2760, 1020], clothCard = (S) => {
        const { w, h, k } = S, n = w * h, r = S.r, A = new Float32Array(n), V = new Float32Array(n), W = new Float32Array(n), T = new Float32Array(n), M = new Uint8Array(n).fill(1);
        const L = [], R = []; for (let y = -60; y <= 960; y += 30) { L.push([70 + 70 * Math.sin(y * 0.006 + 1) + 26 * Math.sin(y * 0.021), y]); R.push([2530 + 90 * Math.sin(y * 0.0052 + 2.4) + 30 * Math.sin(y * 0.019 + 1), y]); }
        const out = [...L, ...R.slice().reverse()].map((q) => [...q, 1]), m = G.polyMask(S, out); for (let y = 0, i = 0; y < m.h; y++) for (let x = 0; x < m.w; x++, i++) A[(y + m.y) * w + x + m.x] = m.a[i];
        const ph = (x, y) => (y + 0.13 * x + 60 * Math.sin(x * 0.0021 + 0.6) + 26 * Math.sin(x * 0.0057)) / 118, F = (a) => Math.sin(a * 2.2 + 0.6 * Math.sin(a * 0.9)) + 0.4 * Math.sin(a * 5.3 + 1.2);
        for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
            const X = (x + 0.5) / k + S.x, Y = (y + 0.5) / k + S.y, a = ph(X, Y), d = (F(a + 0.02) - F(a - 0.02)) / 0.04, sl = 0.13 + 0.126 * Math.cos(X * 0.0021 + 0.6) + 0.148 * Math.cos(X * 0.0057);
            V[i] = cl(0.5 - 0.085 * d + 0.06 * F(a) + 0.08 * sm(1200, 200, Math.abs(X - 1300)) - 0.06); T[i] = -Math.atan(sl); W[i] = 0;
            const nx = X - 1150 + 16 * F(a), ny = Y - 90; if ((nx > 0 && nx < 210 && ny > 0) || (ny > 0 && ny < 170 && nx > -190 + ny * 0.5 && nx <= 0)) { M[i] = 0; V[i] = cl(V[i] + 0.16); }
        }
        G.work(S, { A, V, M, T, W, ramps: [WARMWHITE, RED], steps: 7 }, [[60, 330, 0, 0.2, 0.8], [30, 210, 0.07, 0.45, 0.8], [15, 120, 0.07, 0.45, 0.6]].map(([w, l, err, dry, snap]) => ({ w, l, gap: err ? 0.5 : 0.45, err: err || undefined, dry, snap, sway: 0.16, rag: 1.4 })));
        for (const E of [L, R]) { const p = Galga.open(E, 4), o = E === L ? 9 : -9; for (let i = 0; i < p.length - 7; i += 6) { const f = F(ph(p[i][0], p[i][1])); G.line(S, p.slice(i, i + 8).map(([x, y]) => [x + o, y]), 22, WARMWHITE(0.5 + 0.14 * f + 0.1 * (r() - 0.5)), { dry: 0.3, wob: 0.4, clip: m }); } }
    };
    // the wall of the cell close behind a head, out of focus: courses of brick, night or lit by the gate
    const brickWall = (P, lo, hi) => (S) => {
        const r = S.r; G.lay(S, G.polyMask(S, [[-60, -60], [1660, -60], [1660, 960], [-60, 960]]), () => P(lo * 0.6), 0.02, { w: 60, l: 260, dry: 0.15 });
        for (let j = 0; j < 9; j++) for (let i = -1; i < 7; i++) { const x = i * 290 + (j % 2) * 145 + r() * 14, y = -40 + j * 116, v = lo + (hi - lo) * r() ** 1.4; for (let q = 0; q < 6; q++) G.stroke(S, x + 138 + (r() - 0.5) * 40, y + 12 + q * 16.5, 230 + r() * 40, 21, (r() - 0.5) * 0.05, P(v + 0.07 * (r() - 0.5)), { dry: 0.25, a: 0.95 }); }
    };
    const NIGHTWALL = G.ramp(['#070c1a', '#0b1628', '#12263a', '#1d3c4e', '#33586a', '#5a7f8a']), LITWALL = G.ramp(['#1a0f18', '#34191c', '#5a2a1f', '#8a4826', '#bd7434', '#e0a052', '#f8cf8c']);
    const made = new Map(), once = (key, w, h, fn) => { let c = made.get(key); if (!c) { c = cv(w, h); fn(c.getContext('2d'), w, h); made.set(key, c); } return c; };
    const soft = (L, px) => ({ ...L, c: once(L.c.width + 'soft' + px + (known.get(L) ?? (known.set(L, known.size), known.size - 1)), L.c.width, L.c.height, (q) => { q.filter = `blur(${px * L.c.width / L.w}px)`; q.drawImage(L.c, 0, 0); }) });
    // a card drawn as the eye sees it go by: spread along x over `px`
    const smear = (L, px) => once('smear' + px, L.c.width, L.c.height, (q) => { const n = 40, d = px * L.c.width / L.w; for (let i = 0; i < n; i++) { q.globalAlpha = 1 / (i + 1); q.drawImage(L.c, (i / (n - 1) - 0.5) * d, 0); } });
    const wallNight = (env) => soft(card('wallNight', env, brickWall(NIGHTWALL, 0.2, 0.62)), 5), wallLit = (env) => soft(card('wallLit', env, brickWall(LITWALL, 0.2, 0.6)), 5);
    // the cage, in the units of her head (Galga.head) times 11: iron, a dark edge, the gate's light on the side towards it
    const cageCard = (near) => (S) => {
        const M = { hoops: [[[52, -9], [59, 13], [57, 36], [51, 49]], [[66, -3], [73, 17], [71, 39], [65, 51]], [[81, 4], [88, 21], [86, 41], [80, 52]], [[95, 10], [100, 23], [99, 38], [94, 48]]], bars: [[[51, -9], [66, -3], [82, 4], [96, 11], [108, 21]], [[56, 13.5], [72, 17], [90, 21], [110, 27]], [[57, 32], [72, 35], [90, 37], [109, 35]], [[50, 49], [66, 51], [82, 52], [96, 47.5], [107, 40]]], nose: [[107, 19], [111.4, 26], [110.6, 34], [106, 41.4]] };
        const wire = (p, w, a, b) => { const q = Galga.open(p.map(([x, y]) => [x * 11, y * 11]), 8); G.line(S, q.map(([x, y]) => [x - 2, y + 4]), w + 6, G.hex('#0c0d18'), { dry: 0.05, wob: 0.3 }); G.line(S, q, w, G.hex(a), { dry: 0.1, wob: 0.3 }); G.line(S, q.map(([x, y]) => [x + 2, y - 3]), w * 0.36, G.hex(b), { dry: 0.55, wob: 0.3 }); };
        if (!near) { for (const h of M.hoops) wire(h.map(([x, y], i) => [i === 1 || i === 2 ? x - 11 : x, y]), 8, '#1c2836', '#3c4a56'); wire([[54, 6], [72, 9], [90, 14], [108, 24]], 7, '#1c2836', '#3c4a56'); return; }
        for (const b of M.bars) wire(b, 14, '#5b6470', '#f0d6a4'); for (const h of M.hoops) wire(h, 15, '#6f7780', '#ffe6b4'); wire(M.nose, 16, '#83868a', '#fff0c8');
        for (const [x, y] of [[57, 9.4], [51, 46]]) { G.line(S, [[x * 11 - 22, y * 11 - 16], [x * 11 + 14, y * 11 - 12], [x * 11 + 14, y * 11 + 20], [x * 11 - 22, y * 11 + 18], [x * 11 - 22, y * 11 - 16]], 9, G.hex('#a88a4e'), { dry: 0.15 }); }
    };
    // leather: drawn again each time, for it moves; units of her head
    function leather(g, pts, w) { const p = Galga.open(pts, 10), tr = (dx, dy) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x + dx, y + dy) : g.moveTo(x + dx, y + dy))); g.stroke(); }; g.lineCap = 'round'; g.lineJoin = 'round'; for (const [c, lw, dx, dy, a] of [['#0d0b16', w + 0.9, -0.15, 0.5, 0.9], ['#4a2a22', w, 0, 0, 1], ['#7a4a30', w * 0.62, 0.1, -0.35, 1], ['#b67c4c', w * 0.16, 0.2, -w * 0.3, 0.9]]) { g.strokeStyle = c; g.lineWidth = lw; g.globalAlpha = a; tr(dx, dy); } g.globalAlpha = 1; g.setLineDash([0.9, 1.1]); g.strokeStyle = '#d9b07a'; g.lineWidth = 0.3; tr(0.1, w * 0.26); g.setLineDash([]); }

    function a10jacket(g, s, env, t) {
        const V = V10, L = (w, o) => room.layer(w, env, { view: V.paint, st: FULLST(env), ...o }), reach = ease(0.08, 0.92, s), tug = pulse(s, 1.0, 0.12, 0.05, 0.12), off_ = cl((s - 1.42) / 0.3), pull = off_ * off_, cam = { d: 0.03 + 0.12 * cl(s / 1.7), x: 0.01 * s };
        const px = NAIL[0] - 330 * (1 - reach) - 520 * pull, py = 214 - 150 * (1 - reach) + 12 * Math.sin(reach * Math.PI) - 14 * tug - 170 * pull, rot = -0.46 + 0.1 * (1 - reach) + 0.05 * tug - 0.2 * pull;
        const hand = Cast.dog('gouache', 'handJacket', { k: 6.2, light: [0.72, -0.5, 0.48] });
        const J = (q, lit) => { q.save(); if (s > 1) { q.translate(-520 * pull, -14 * tug - 170 * pull); q.translate(...NAIL); q.rotate(0.55 * pull - 0.03 * tug); q.scale(1 + 0.5 * pull, 1 + 0.5 * pull); q.translate(-NAIL[0], -NAIL[1]); } through(q, V, () => swaying(q, L('jacket', lit ? { mode: 'siren' } : {}), t, s > 1 ? 1 - ease(1, 1.1, s) * 0.6 : 1)); q.restore(); };
        const scene = (q, lit) => {
            through(q, V, () => plane(q, cam, WALL.z, () => show(q, L('walls', lit ? { mode: 'siren' } : {}))));
            if (lit) { const d = dark({ c: hand.c }, '#2c1016').c; q.save(); q.globalAlpha = 0.85; q.translate(px - 90 - 60 * (1 - reach), py + 74 + 40 * (1 - reach)); q.rotate(rot); q.scale(6.2, 6.2); q.drawImage(d, hand.box[0], hand.box[1], hand.box[2], hand.box[3]); q.restore(); }
            if (s > 1.4) { q.fillStyle = lit ? '#ffb45e' : '#5f7f8c'; q.beginPath(); q.ellipse(NAIL[0] + 25, 175, 20, 11, 0.35, 0, 7); q.fill(); q.fillStyle = '#120c16'; q.fillRect(NAIL[0] + 5, 176, 14, 30); }
            J(q, lit); Cast.put(q, hand, px, py, 6.2, { rot, mul: lit ? ['#ffc98c', 0.6] : ['#4f6c9c', 0.8] });
        };
        g.fillStyle = '#0a1220'; g.fillRect(0, 0, 1600, 900); scene(g, 0);
        const q = buffer(0, env); scene(q, 1); q.globalCompositeOperation = 'destination-in'; const D = card('door', env, doorCard, [-60, -40, 3000, 1000]); q.drawImage(D.c, 380 - 40 * ease(0, 1.7, s), D.y, D.w, D.h); g.drawImage(q.canvas, 0, 0, 1600, 900);
    }
    // her by the gate's light: from the right, warm; the side away from it violet
    const gateDog = (env) => (b) => { const n = b.w * b.h, mats = new Uint8Array(n); for (let i = 0; i < n; i++) mats[i] = b.JAC?.[i] > 0.5 ? (Math.max(b.NUM?.[i] ?? 0, b.TRIM?.[i] ?? 0) > 0.5 ? 3 : 5) : b.CAP[i] > 0.5 ? 4 : 3; const c = G.dog({ ...b, CAP: new Float32Array(n) }, (i) => { const v = 0.78 * b.NX[i] - 0.42 * b.NY[i] + 0.34 * b.NZ[i]; return [cl(0.2 + 0.72 * sm(-0.25, 0.85, v) - 0.34 * b.AO[i] - 0.16 * b.FAR[i], 0.02, 1), 0]; }, { k: env.k, mats, ramps: [KISSRAMP[0], KISSRAMP[1], RED] }).canvas; if (b.d.marks) Cast.marks(c, b, b.d, 'gouache'); return c; };
    // his other hand: a fist round the front hoop of the cage (the hand of the lever without its bar)
    const cageGrip = (() => { const d = Galga.D.handLever2(); return { ...d, name: 'cageGrip', parts: d.parts.filter((q) => q.n !== 'bar') }; })();
    function a10muzzle(g, s, env, t) {
        const k = 9 * (1 + 0.035 * (s - CUT.c)), come = cl((s - 2.1) / (CUT.shut - 2.1)), away = 1 - come ** 1.7, hit = pulse(s, CUT.shut, 0.05, 0.02, 0.34), tight = ease(2.76, 2.96, s);
        const h = s < 2.3 ? { ear: 'half', eye: 1 } : s < CUT.shut ? { ear: 'half', eye: 1.15 } : s < CUT.shut + 0.14 ? { ear: 'back', eye: 0 } : { ear: 'back', eye: 0.8 };
        const d = Galga.D.stand({ head: h }); d.box = [220, -62, 172, 120]; const her = painting('gate-stand', d, 9.4 * env.k, gateDog(env), gateDog.toString(), { jacket: 1, number: 1, numeral: Deco.numeral }), P = d.face.P, [o, a, b] = P([[0, 0], [1, 0], [0, 1]]), e = d.face.eye;
        show(g, wallNight(env)); const q = buffer(0, env); show(q, wallLit(env)); q.globalCompositeOperation = 'destination-in'; const D = card('door', env, doorCard, [-60, -40, 3000, 1000]); q.drawImage(D.c, 640 - 50 * (s - CUT.c), D.y, D.w, D.h); g.drawImage(q.canvas, 0, 0, 1600, 900); motes(g, t, 0.7);
        g.save(); g.translate(775 - 26 * hit - 10 * tight, 372 + 10 * hit + 3 * Math.sin(t * 2)); g.rotate(-0.045 * hit - 0.02 * tight); g.scale(k, k); g.translate(-e[0], -e[1]);
        const head = (fn) => { g.save(); g.transform(a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]); fn(); g.restore(); }, box = [440, -200, 860, 900], X = 78 * away, Y = -8 * away;
        const cage = (n) => { const L = card('cage' + n, env, cageCard(n), box); head(() => { g.translate(X, Y); g.rotate(0.16 * away); g.drawImage(L.c, box[0] / 11, box[1] / 11, box[2] / 11, box[3] / 11); }); };
        cage(0); g.drawImage(her.c, d.box[0], d.box[1], d.box[2], d.box[3]); cage(1);
        // the strap hangs from the cage, swings up as it shuts, is caught and drawn tight behind the ears
        const up = ease(2.5, 2.74, s), T = g.getTransform(), end = [mix(mix(22 + X, 4, up), -24, tight), mix(mix(48 + Y + 5 * Math.sin(s * 14) * (1 - up), 20, up), -15, tight)];
        head(() => { leather(g, [[57.4 + X, 9.4 + Y], [mix(mix(44, 40, up) + X, 36, tight), mix(mix(24, 22, up) + Y, 12.4, tight)], [mix(mix(31, 22, up) + X, 14, tight), mix(mix(38, 26, up) + Y, 4, tight)], end], 3.8); if (tight > 0.5) leather(g, [[50, 47], [30, 47], [10, 43], [-7, 29], [-14, 8], end], 3.6); });
        // both straps go in under the ear and come out behind it, where he holds them
        if (h.ear === 'back') { const E = d.parts.find((q) => q.n === 'ear').p; g.save(); g.beginPath(); Galga.closed(g, E); g.clip(); g.drawImage(her.c, d.box[0], d.box[1], d.box[2], d.box[3]); g.restore(); }
        const pt = ([x, y]) => { const [w] = P([[x, y]]), W = T.transformPoint(new DOMPoint(w[0], w[1])); return [W.x / env.k, W.y / env.k]; }, A = pt(end), ra = 0.16 * away, B = pt([X + 100 * Math.cos(ra) - 24 * Math.sin(ra), Y + 100 * Math.sin(ra) + 24 * Math.cos(ra)]);
        g.restore();
        const hand = Cast.dog('gouache', 'handJacket', { k: 8, light: [0.72, -0.5, 0.48] }), handR = Cast.dog('gouache', cageGrip, { k: 8, light: [0.5, -0.5, 0.5], level: 0.08 }), leave = ease(CUT.shut + 0.2, CUT.shut + 0.6, s), grab = 1 - ease(2.4, 2.72, s);
        if (grab < 1) Cast.put(g, hand, A[0] - 420 * grab, A[1] - 420 * grab, 8, { rot: 0.05, mul: ['#b08a90', 0.6] });
        Cast.put(g, handR, B[0] + 900 * leave, B[1] + 120 * leave, 8, { rot: -1.05 + 0.2 * leave, mul: ['#ffd2a0', 0.5] });
    }
    function a10eye(g, s, env, t) {
        const q = s - CUT.d, close = ease(0.36, 0.84, q), lid = q > 0.14 && q < 0.36 ? (q < 0.19 || q > 0.3 ? 0.5 : 0) : 1, look = [0.25 + 0.1 * Math.sin(t * 3), 0.05], size = 800 * (1 + 0.05 * q), x = 780 + 10 * q, y = 452;
        Cast.eye(g, 'gouache', x, y, size, { pupil: 0.34 + 0.42 * ease(0.4, 0.96, q), lid: lid * 0.92, look, muzzle: 1 });
        // the gate in it, bent by the ball of the eye: an arch of light behind bars, that narrows
        const w = 13 * (1 - close); if (lid === 1 && w > 0.3) {
            const u = size / 100, bend = (X, Y) => { const f = 1 / Math.sqrt(1 + (X * X + Y * Y) / 900); return [X * f, Y * f]; }, poly = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i++) { const [a, b] = [pts[i], pts[(i + 1) % pts.length]]; for (let j = 0; j < 8; j++) g.lineTo(...bend(mix(a[0], b[0], j / 8), mix(a[1], b[1], j / 8))); } g.closePath(); g.fill(); };
            g.save(); g.translate(x + (-3 + look[0] * 10) * 0.6 * u + 2 * u, y + 2 * u); g.scale(u, u); g.globalCompositeOperation = 'screen'; const x0 = 19 - 2 * w, arch = [[x0, 27], [x0, -14], [x0 + w * 0.35, -23], [x0 + w, -26], [19 - w * 0.35, -23], [19, -14], [19, 27]];
            g.globalAlpha = 0.9; g.fillStyle = '#a85f24'; poly(arch); g.fillStyle = '#6b4a20'; poly(arch.map(([X, Y]) => [mix(X, 19 - w, 0.45), mix(Y, 6, 0.4)])); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 0.85; g.fillStyle = '#160a0c'; for (let i = 1; i < 5; i++) { const X = x0 + 2 * w * i / 5; poly([[X - 0.55, -26], [X + 0.55, -26], [X + 0.55, 27], [X - 0.55, 27]]); } for (const Y of [-13, 12]) poly([[x0, Y - 0.6], [19, Y - 0.6], [19, Y + 0.6], [x0, Y + 0.6]]); g.restore();
        }
        g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.2 + 0.62 * close; g.fillStyle = '#5c74ad'; g.fillRect(0, 0, 1600, 900); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    Film.add('A10', (g, s, sh, env) => {
        const t = sh.t; if (s >= CUT.d) return a10eye(g, s, env, t); if (s >= CUT.c) a10muzzle(g, s, env, t); else a10jacket(g, s, env, t);
        const u = (s - CUT.cloth) / 0.72; if (u > 0 && u < 1) { const X = (v) => mix(1650, -2720, v + 0.045 * Math.sin(v * TAU)), C = card('cloth', { ...env, k: env.k * 0.6 }, clothCard, clothBox); g.drawImage(smear(C, 90), X(u), C.y, C.w, C.h); }
    });

    // behind the kiss: the wall gone to a few broad dark pulls, a little paler where the moon crosses
    const kissDark = (S) => { const r = S.r, P = G.ramp(['#070c1a', '#0b1426', '#102036', '#183048']); G.lay(S, G.polyMask(S, [[-60, -60], [1660, -60], [1660, 960], [-60, 960]]), (x, y, q) => P(0.35 + 0.35 * (q() - 0.5) + 0.35 * sm(700, 100, Math.hypot(x - 760, y - 260))), 0.02, { w: 60, l: 260, dry: 0.3 }); for (let i = 0; i < 90; i++) { const x = r() * 1700 - 50, y = Math.round(r() * 11) * 76 + 10; G.stroke(S, x, y, 150 + r() * 160, 52, 0, P(0.3 + 0.5 * r() * sm(900, 200, Math.hypot(x - 760, y - 300))), { dry: 0.75 + 0.2 * r(), a: 0.7 }); } };
    const kissShaft = (S) => { const r = S.r; for (let i = 0; i < 150; i++) { const b = [0.1, 0.36, 0.62, 0.88][i % 4], a = 0.78 + (r() - 0.5) * 0.02, o = -420 + (b + (r() - 0.5) * 0.2) * 1250, d = 360 + r() * 640, x = o + Math.cos(a) * d, y = -300 + Math.sin(a) * d, near = sm(620, 120, Math.hypot(x - 780, y - 300)); G.stroke(S, x, y, 380 + r() * 460, i < 50 ? 70 + r() * 60 : 12 + r() * 38, a, G.mixC(G.mixC(G.hex('#1b3048'), G.hex('#55707e'), 0.2 + 0.6 * r()), G.hex('#c4b596'), near * 0.45 * r()), { dry: i < 50 ? 0.5 : 0.8 + 0.3 * r(), a: 0.32 * sm(1150, 480, d), rag: 3, tint: 0.03, tooth: 0.2, tip: [60, 300] }); } };
    const kissStraw = (S, P) => { const r = S.r; for (let i = 0; i < 520; i++) { const x = r() * 1700 - 50, y = 800 + r() ** 0.8 * 170, e = sm(760, 80, Math.abs(x - 900)), a = (r() - 0.5) * 1.5 + (r() < 0.5 ? Math.PI : 0), l = 60 + r() * 150; G.line(S, [[x, y], [x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.2 - 8 * r()], [x + Math.cos(a) * l, y + Math.sin(a) * l * 0.42]], 4 + r() * 6, P.STRAW(0.1 + 0.12 * r() + 0.45 * e * r() ** 1.5), { dry: 0.3, tip: [3, l * 0.4] }); } };
    // specks in the light, near and far
    function motes(g, t, a) { const r = Motion.rng('motes'); for (let i = 0; i < 90; i++) { const z = r(), p = r() * TAU, x0 = r() * 1700, y0 = r() * 900, sp = 0.3 + r(), x = ((x0 + t * 9 * sp) % 1700) - 50 + 14 * Math.sin(t * 0.5 * sp + p), y = (y0 + t * 5 * sp) % 900 + 9 * Math.cos(t * 0.6 * sp + p * 2), w = 0.8 + 2.4 * z ** 4; g.globalAlpha = a * (0.25 + 0.6 * z) * (0.7 + 0.3 * Math.sin(t * 1.4 * sp + p)); g.fillStyle = z > 0.6 ? '#f3ecd6' : '#a9c3c2'; g.beginPath(); g.ellipse(x, y, w, w * 0.62, p, 0, 7); g.fill(); } g.globalAlpha = 1; }
})();
