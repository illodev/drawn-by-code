// Section b3 · the owner and her (deco): the story's cause.
// B04 B07 B14 B17 B18 B19 B20 B22 B30 B32 B33 · the turn: B36 B37 B38 B39 B40.
// The owner is only shoes, a hand, rings and a hat brim, always from a dog's height and cut by the
// frame. The thread: a hand with one ring (B07), one more a beat (B17), four rings for good.
// Each shot's order in depth is written over it, from the back to the front.
(() => {
    const { C, lerp, clamp, smooth, mix, rgba, poly, ramp, noise } = Deco, { sin, cos, PI, abs, min, max, floor, exp, hypot, atan2 } = Math;
    const seg = (t, a, b) => clamp((t - a) / (b - a)), ss = (t, a, b) => smooth(a, b, t), out = (u) => 1 - (1 - u) ** 3, inn = (u) => u * u * u, back = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;
    const BT = 240 / 154 / 4, TAU = 2 * PI;
    // beats since the shot began (every shot of the section starts on a quarter of a bar)
    const beatOf = (sh) => max(0, Song.beats(sh.t + 1e-4) - Math.round(Song.beats(sh.a)));
    // a blow on the beat: 1 at the beat, dying at rate r
    const hit = (b, r = 5) => exp(-(b - floor(b)) * r);

    // ---- plates --------------------------------------------------------------------------
    // A painted layer, kept: L(env, name, box, (s, A, g) => …, res). res: how much finer than the
    // frame it is painted (for a camera that goes in). s is a sheet of the deco studio A.
    const memo = new Map();
    function L(env, name, box, fn, res = 1, extra = '') {
        const key = name + '@' + env.k; if (memo.has(key)) return memo.get(key);
        const k = env.k * res, c = Store.get(`b3-${name}-${Store.hash(fn.toString() + extra + [box, k])}`, () => {
            const A = res === 1 && box[2] <= 1700 && box[3] <= 1000 ? Cast.air : Deco.studio({ ...env, k, W: max(1600, box[0] + box[2]), H: max(900, box[1] + box[3]) });
            const s = A.sheet(box); fn(s, A, s.g); return s.c;
        });
        const p = { c, x: box[0], y: box[1], w: c.width / k, h: c.height / k }; memo.set(key, p); return p;
    }
    const FULL = [-48, -48, 1696, 996];
    const show = (g, p, dx = 0, dy = 0) => g.drawImage(p.c, p.x + dx, p.y + dy, p.w, p.h);
    const at = (g, x, y, k, rot, fn) => { g.save(); g.translate(x, y); if (rot) g.rotate(rot); if (k !== 1) g.scale(k, k); fn(g); g.restore(); };
    // the camera: the point (cx, cy) in the middle of the frame, zoom z
    const cam = (g, cx, cy, z, rot, fn) => { g.save(); g.translate(800, 450); g.scale(z, z); if (rot) g.rotate(rot); g.translate(-cx, -cy); fn(g); g.restore(); };
    // the sheet the poster is printed on, over every shot
    const paper = (g, env) => g.drawImage(Store.get('b3-paper-' + env.px.join('x'), () => Deco.paper(Cast.air)), 0, 0, 1600, 900);
    const dark = (g, a, c = C.ink) => { g.save(); g.globalAlpha *= a; g.fillStyle = c; g.fillRect(-60, -60, 1720, 1020); g.restore(); };
    const solid = (g, path, c) => { g.fillStyle = c; g.beginPath(); path(g); g.fill(); };
    const lin = (g, x0, y0, x1, y1, st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
    const rad = (g, x, y, r, st, r0 = 0) => { const q = g.createRadialGradient(x, y, r0, x, y, r); st.forEach(([u, c]) => q.addColorStop(u, c)); return q; };
    const glow = (g, x, y, r, c, a = 1) => { g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= a; g.fillStyle = rad(g, x, y, r, [[0, rgba(c, 1)], [0.25, rgba(c, 0.5)], [0.6, rgba(c, 0.12)], [1, rgba(c, 0)]]); g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore(); };
    const beam = (g, env, x, y, a, f, al) => { const s = L(env, 'beam', [0, -15, 1750, 205], (s, A) => { const b = Deco.beam(A, {}); s.g.drawImage(b.c, b.x, b.y, b.w, b.h); }); g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= al; g.translate(x, y); g.rotate(a); g.scale(1, f); show(g, s); g.restore(); };
    // things built from contours, in the light of the film
    const thing = (d, o = {}) => call(d, o);
    // a rope of points as a leather lead: dark edge, tan body, a thread of light, stitches
    function leather(g, pts, w = 12, o = {}) {
        const p = Galga.open(pts, 10), run = (dx, dy) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy))); g.stroke(); };
        g.save(); g.lineCap = o.cap ?? 'round'; g.lineJoin = 'round';
        g.strokeStyle = '#0a0710'; g.lineWidth = w * 1.18; run(0, 0); g.strokeStyle = o.c ?? '#6e3218'; g.lineWidth = w; run(0, 0);
        g.strokeStyle = o.d ?? '#2c0f0c'; g.lineWidth = w * 0.42; run(w * 0.12, w * 0.3); g.strokeStyle = o.l ?? '#d98a4a'; g.lineWidth = w * 0.18; run(-w * 0.08, -w * 0.3);
        g.strokeStyle = '#f3cf94'; g.lineWidth = w * 0.07; g.setLineDash([w * 0.42, w * 0.36]); run(0, -w * 0.08); g.restore();
    }
    // rays from a point, two tones, as on a poster; painted live (cheap: triangles with one gradient)
    function rays(g, x, y, n, a0, c, al, R = 1900) { g.save(); g.globalAlpha *= al; g.fillStyle = rad(g, x, y, R, [[0, rgba(c, 1)], [0.35, rgba(c, 0.55)], [1, rgba(c, 0)]]); g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + i * TAU / n, w = PI / n; g.moveTo(x, y); g.lineTo(x + cos(a) * R, y + sin(a) * R); g.lineTo(x + cos(a + w) * R, y + sin(a + w) * R); } g.fill(); g.restore(); }

    // Sand seen level, in long furrows across the picture: hz the horizon, lit by pools [x, y, rx, ry, power].
    function sand(A, s, box, { hz, pools, f = 900, gain = 1, night = 0.5 }) {
        A.per(s, box, (x, y, o, ix, iy) => {
            const z = f / max(6, y - hz), X = (x - 800) * z / f, dz = z / max(6, y - hz);
            let l = 0; for (const [cx, cy, rx, ry, p] of pools) { const u = (x - cx) / rx, v = (y - cy) / ry; l += p * exp(-(u * u + v * v) * 1.3); }
            const c = z * 0.62 + 0.12 * noise(X * 0.5, z, 3), i = floor(c), u = 1 - (c - i); let t = lerp(0.9, 0.42, 1 - exp(-u * 2.4)) + 0.1 * (Deco.hash(i, 5, 2) - 0.5);
            const vis = 1 - smooth(0.05, 0.3, dz * 6); t += vis * 0.14 * (noise(X * 0.8, z * 9, 7) - 0.5) + 0.1 * (noise(X * 6, z * 34, 9) - 0.5) + 0.09 * (noise(x * 0.8, y * 1.1, 31) - 0.5);
            const e = A.dot(ix, iy, 81); t += (e - 0.5) * 0.22 * smooth(0.05, 0.4, u);
            t = t * (0.22 + 0.85 * l) * gain; Deco.SAND(clamp(t), o); const n = smooth(0.5, 0.05, l) * night; o[0] = lerp(o[0], 12, n); o[1] = lerp(o[1], 16, n); o[2] = lerp(o[2], 42, n); return 1;
        }, 6);
    }
    // The far side of the oval: tiers of hats in the lamplight, a wall with brass lines, globes on a rail.
    function crowd(s, A, y, h, seed, { x0 = -48, x1 = 1648, size = 11, rows = 5, wall = 34, lit = 1 } = {}) {
        const g = s.g, R = Motion.rng(seed);
        g.fillStyle = lin(g, 0, y - h, 0, y, [[0, '#0a1230'], [1, '#14224a']]); g.fillRect(x0, y - h, x1 - x0, h);
        for (let r = 0; r < rows; r++) { const yy = y - wall - (rows - 1 - r) * (h - wall) / rows - 4, w0 = size * (0.7 + 0.5 * r / rows); for (let x = x0 - R() * 20; x < x1; x += w0 * (2 + 1.1 * R())) { const lt = R(), w = w0 * (0.85 + 0.35 * R()); if (R() < 0.1) continue; g.globalAlpha = 0.45 + 0.5 * lt; g.fillStyle = mix('#1a2448', '#33426e', R()); g.fillRect(x - w * 0.6, yy, w * 1.2, w * 1.6); g.fillStyle = mix('#7d5426', '#ffdf9c', lt * lit); g.beginPath(); g.moveTo(x - w * 1.2, yy); g.quadraticCurveTo(x, yy - w * 1.1, x + w * 1.2, yy); g.quadraticCurveTo(x, yy - w * 0.2, x - w * 1.2, yy); g.fill(); g.fillStyle = '#19213f'; g.beginPath(); g.ellipse(x, yy - w * 0.5, w * 0.62, w * 0.62, 0, PI, 0); g.fill(); } }
        g.globalAlpha = 1; g.fillStyle = lin(g, 0, y - wall, 0, y, [[0, '#1b3560'], [1, '#0a1230']]); g.fillRect(x0, y - wall, x1 - x0, wall + 1);
        for (const [u, t, c] of [[0, 4, '#ffe2a0'], [8, 2, '#c78a37'], [13, 1.4, '#7d5426']]) { g.fillStyle = c; g.fillRect(x0, y - wall + u, x1 - x0, t); }
        A.spray(s, A.fade(0, y - h - 10, 0, y - h + h * 0.7, 0.75, 0, 1), { color: '#0a1230', grain: 0.5, box: [x0, y - h - 2, x1 - x0, h] });
    }
    function globes(s, A, y, n, seed, x0 = 0, x1 = 1600) { for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; A.spray(s, A.pool(x, y, 34, { p: 1.3, a0: 0.85 }), { color: '#f0c470', grain: 0.4, box: [x - 38, y - 38, 76, 76] }); s.g.fillStyle = '#fff6dc'; s.g.beginPath(); s.g.arc(x, y, 5, 0, 7); s.g.fill(); } }
    // a slip of paper: x, y, size, turn, tilt (−1..1, how much of its face we see)
    function slip(g, x, y, k, rot, tilt, c = '#f1e4c4') { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k * tilt); const f = tilt < 0 ? 0.62 : 1; g.fillStyle = f < 1 ? '#b79a78' : c; g.beginPath(); g.moveTo(-15, -9); g.quadraticCurveTo(0, -12, 15, -9); g.lineTo(15, 9); g.quadraticCurveTo(0, 6, -15, 9); g.closePath(); g.fill(); g.fillStyle = rgba('#7a3a20', 0.75 * f); g.fillRect(-11, -5.6, 14, 1.8); g.fillStyle = rgba('#1a2448', 0.55); g.fillRect(-11, -1.4, 22, 1.2); g.fillRect(-11, 1.8, 19, 1.2); g.restore(); }

    // the same slip lying on the ground: turned first, then laid down
    const lying = (g, x, y, k, rot, flat = 0.34) => { g.save(); g.translate(x, y); g.scale(1, flat); slip(g, 0, 0, k, rot, 1); g.restore(); };

    // Until cast/views.js has it: an eye good enough to place things in.
    const eye = (g, x, y, size, o = {}) => {
        if (Cast.eye) {   // its mirror is cut in rings of two arcs with no moveTo between them, which leaves a row of dark teeth: here each arc starts its own path
            if (o.reflect) g.arc = function (X, Y, R, a, b, c) { const e = b === 7 ? TAU : b; if (c) this.moveTo(X + R, Y); CanvasRenderingContext2D.prototype.arc.call(this, X, Y, R, a, e, c); };
            Cast.eye(g, 'deco', x, y, size, o); delete g.arc; return;
        }
        const r = size * 0.3, li = o.lid ?? 1; g.save(); g.translate(x, y); g.fillStyle = rad(g, 0, 0, size * 1.4, [[0, '#8a4a22'], [0.6, '#5b2a14'], [1, '#160a10']]); g.fillRect(-2000, -2000, 4000, 4000);
        g.beginPath(); g.moveTo(-size / 2, size * 0.06); g.quadraticCurveTo(0, -size * 0.42 * li, size / 2, size * 0.04); g.quadraticCurveTo(0, size * 0.36 * li, -size / 2, size * 0.06); g.fillStyle = '#0a0609'; g.fill(); g.clip();
        g.translate((o.look?.[0] ?? 0) * r * 0.4, (o.look?.[1] ?? 0) * r * 0.4); g.fillStyle = rad(g, 0, r * 0.3, r, [[0, '#ffc45e'], [0.5, '#c46a1c'], [0.85, '#5e2509'], [1, '#160604']]); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#050308'; g.beginPath(); g.arc(0, 0, r * lerp(0.25, 0.92, o.pupil ?? 0.5), 0, 7); g.fill();
        if (o.reflect) { g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip(); o.reflect(g, r); g.restore(); } g.fillStyle = '#fff'; g.beginPath(); g.arc(-r * 0.4, -r * 0.45, r * 0.1, 0, 7); g.fill(); g.restore();
    };

    // The four dogs of the race. lag: another moment of the stride for each.
    const RACE = [[1, undefined, 0], [2, 'black', 0.34], [3, 'brindle', 0.61], [4, 'blue', 0.17]];
    const call = (name, o = {}) => {
        try {
            // painting changes the relief of the parts it is given, and the puppy's parts are the same arrays at every call:
            // without a copy each frame finds a drawing it has never seen and paints it again
            if (/^pup(L|S|W|A)/.test(name) && Galga.D[name]) { const d = Galga.D[name]({ ...(o.number ? { number: o.number } : {}), ...o.pose, ...(o.head ? { head: o.head } : {}) }); d.name = name; d.parts = d.parts.map((p) => ({ ...p, ...(p.bumps ? { bumps: p.bumps.map((b) => [...b]) } : {}) })); return Cast.dog('deco', d, o); }
            return Cast.dog('deco', name, o);
        } catch (e) { console.warn(name + ': ' + e.message); return { put: () => {}, box: [0, 0, 1, 1], at: [0, 0], c: Deco.cv(1, 1), k: 1, face: {} }; }
    };
    const racer = (i, t, k) => call(Cast.gallop(t, RACE[i][2]), { number: RACE[i][0], muzzle: 1, coat: RACE[i][1], k });

    // ==== B04 · the shoes at the rail ==========================================================
    // night, disc, lamps › far tiers › sand › the four dogs › low wall and rail › legs and shoes, the
    // far foot of each behind the near one › slips on the ground and in the air
    Film.add('B04', (g, s, sh, env) => {
        const b = beatOf(sh), px = -18 * s;
        const sky = L(env, 'b04sky', FULL, (s, A, g) => {
            const D = { x: 985, y: 330, r: 250 }; Deco.sky(A, s, { horizon: 520, disc: D }); Deco.moon(A, s, D); Deco.tower(A, s, { x: 470, y: 120, k: 0.95, foot: 480, seed: 4 }); Deco.tower(A, s, { x: 1390, y: 170, k: 0.75, foot: 480, seed: 5, aim: -0.5 });
            crowd(s, A, 552, 120, 'b04crowd', { size: 12 }); globes(s, A, 425, 13, 1, -10, 1630);
            sand(A, s, [-48, 550, 1696, 250], { hz: 500, pools: [[800, 640, 900, 90, 1.25]], gain: 1.05 });
        });
        const front = L(env, 'b04front', FULL, (s, A, g) => {
            // the low wall with its lip of brass; the paving on our side of it
            const top = 716; g.fillStyle = lin(g, 0, top, 0, 780, [[0, '#e6ab41'], [0.06, '#ffe2a0'], [0.12, '#5b3513'], [0.16, '#16264e'], [1, '#080e22']]); g.fillRect(-48, top, 1696, 70);
            A.per(s, [-48, 776, 1696, 172], (x, y, o, ix, iy) => { const z = 260 / (y - 700), X = (x - 800) * z / 400, i = floor(X * 1.1 + 40), j = floor(z * 2.2), fx = X * 1.1 + 40 - i, fz = z * 2.2 - j, joint = min(fx, 1 - fx) < 0.012 * z || min(fz, 1 - fz) < 0.05 ? 0.45 : 1; let l = (0.3 + 0.12 * Deco.hash(i, j, 4) + 0.1 * (noise(x * 0.05, y * 0.2, 2) - 0.5) + 0.12 * (A.dot(ix, iy, 9) - 0.5)) * joint; l *= 1.15 - 0.55 * smooth(780, 930, y); l += 0.34 * exp(-(((x - 900) / 420) ** 2)) * smooth(880, 780, y) * joint; o[0] = 14 + 150 * l * l * 1.5 + 60 * l; o[1] = 20 + 120 * l * l * 1.3 + 62 * l; o[2] = 46 + 60 * l * l + 78 * l; return 1; }, 5);
            const post = (x) => { g.fillStyle = lin(g, x - 15, 0, x + 15, 0, [[0, '#070b18'], [0.3, '#5f86a8'], [0.52, '#fffaf0'], [0.62, '#8a5a2a'], [0.8, '#2a1610'], [1, '#0a0c1a']]); g.fillRect(x - 15, 190, 30, 530); }; [120, 640, 1160, 1680].forEach(post);
            Deco.tube(A, s, Array.from({ length: 60 }, (_, i) => [-60 + i * 30, 178, 30]), { wave: 0.012 });
            const R = Motion.rng('b04slips'); for (let i = 0; i < 26; i++) { const x = R() * 1640 - 20, y = 800 + 95 * R(), k = 0.7 + 1.5 * (y - 780) / 120; g.save(); g.globalAlpha = 0.5; g.fillStyle = '#04060f'; g.beginPath(); g.ellipse(x - 4 * k, y + 4 * k, 16 * k, 4 * k, 0, 0, 7); g.fill(); g.restore(); lying(g, x, y, k, R() * 6); }
        });
        show(g, sky, px * 0.25); for (let i = 0; i < 3; i++) beam(g, env, 470 + px * 0.25, 105, 0.2 + i * 0.3 + 0.02 * sin(s * 2 + i), 1, 0.5); for (let i = 0; i < 3; i++) beam(g, env, 1390 + px * 0.25, 155, PI - 0.15 - i * 0.28 + 0.02 * sin(s * 2.3 + i), -1, 0.45);
        // twice they tear past: they enter on the first beat of each bar and are gone in a beat and a half
        const PASS = [0.55, 4.55], run = (p) => (b - p) / 1.25;
        for (const p of PASS) for (const i of [3, 2, 1, 0]) { const u = run(p) - i * 0.13; if (u < -0.35 || u > 1.5) continue; const x = lerp(-260, 1860, u) + px * 0.5, y = 690 - i * 11, S = racer(i, sh.t, 1.5); Deco.slip(g, x - 120, y - 110, 0, [[0, -34, 520, 7, 0.5], [30, 6, 640, 9, 0.4], [10, 44, 420, 6, 0.45]], s); Cast.shadow(g, S, x, y, 1.5, { lay: 0.16, lean: -0.5, alpha: 0.6 }); Cast.put(g, S, x, y, 1.5); }
        show(g, front, px * 0.6);
        // legs: [drawing, x, ground, scale, which way the toes point]. As the pack goes by each pair goes up on its toes, the near
        // foot first, leaning after the dogs, and comes down again; in between, a toe taps on the beat
        const LEGS = [['shoeOxford', 70, 838, 3.5, 1], ['shoeHeel', 560, 822, 3.4, -1], ['shoeSpat', 1010, 846, 3.55, 1], ['jade', 1470, 826, 3.4, -1]];
        const tip = (x, late) => { let v = 0; for (const p of PASS) { const a = p + 1.25 * ((x + 260) / 2120) - 0.3 + late; v += smooth(0, 1, seg(b, a, a + 0.35)) * (1 - smooth(0, 1, seg(b, a + 1.1 + 0.5 * late, a + 1.6 + 0.5 * late))); } return v; };
        const HEEL = Galga.D.shoeHeel(); LEGS.forEach(([n, x, y, k, dir], j) => { for (const far of [1, 0]) {
            const S = n === 'jade' ? thing({ ...HEEL, name: 'heelJade', mats: { ...HEEL.mats, pump: '#1c7a68', stocking: '#8a5a48' } }, { k: 3.5 }) : call(n, { k: 3.5 }), up = tip(x, far ? 0.22 : 0), tap = !far && j % 2 ? hit(b, 7) * (1 - min(1, up * 3)) : 0;
            const r = dir * (up * (/Heel|jade/.test(n) ? 0.10 : 0.15) - 0.045 * tap), foot = S.d.feet?.[0], X = x + px + (far ? 118 : 0), Y = y - (far ? 26 : 0), z = k * (far ? 0.96 : 1), piv = dir * z * (tap && !up ? -26 : 30), bx = X + piv - piv * cos(r), by = Y - piv * sin(r);
            Cast.shadow(g, S, X, Y, k, { flip: dir < 0, lay: 0.1, lean: -0.7, alpha: 0.55 }); Cast.put(g, S, bx, by, z, { flip: dir < 0, tint: far ? ['#0a1230', 0.5] : undefined, rot: r });
        } });
        // the wind they leave: slips in the air
        const R = Motion.rng('b04air'); for (let i = 0; i < 16; i++) { const p = PASS[i % 2], t0 = p + 0.3 + 0.9 * R(), u = b - t0, x0 = R() * 1300, vx = 150 + 260 * R(), h = 120 + 240 * R(), q = R(); if (u < 0 || u > 4.4) continue; const e = 1 - exp(-u * 1.6); slip(g, x0 + vx * e * 1.6, 800 - h * sin(min(1, u / 3.4) * PI) + 30 * q, 1.5 + 1.6 * q, q * 6 + u * 1.6, cos(u * (3 + 3 * q) + q * 6)); }
        paper(g, env);
    });

    // ==== B07 · the telephones ===============================================================
    // night with rays › five telephones from the far one to the near one, each with its reflection in
    // the counter › arcs of the ringing › the hand that lifts the nearest receiver, its cord
    const PHONE = { name: 'phone', box: [-74, -96, 148, 104], at: [0, 0], cell: 0.8, mats: { bake: '#1c1826', dial: '#efe0bd' }, parts: [
        { n: 'foot', mat: 'gold', p: [[-66, -7, 1], [66, -7, 1], [68, 0, 1], [-68, 0, 1]], flat: 0.3 },
        { n: 'shell', mat: 'bake', p: [[-64, -7, 1], [-62, -20], [-52, -38], [-41, -54], [-34, -68], [-28, -75, 1], [28, -75, 1], [34, -68], [41, -54], [52, -38], [62, -20], [64, -7, 1]], flat: 0.1, bumps: [[0, -72, 30, 3, 0, 2]] },
        { n: 'hornL', mat: 'gold', p: [[-34, -74], [-33, -88], [-38, -93], [-44, -90], [-42, -80], [-38, -72]], flat: 0.2 }, { n: 'hornR', mat: 'gold', p: [[34, -74], [33, -88], [38, -93], [44, -90], [42, -80], [38, -72]], flat: 0.2 },
        { n: 'ring', mat: 'gold', p: Array.from({ length: 16 }, (_, i) => [cos(i * TAU / 16) * 28, -36 + sin(i * TAU / 16) * 27]), flat: 0.2 },
        { n: 'face', mat: 'dial', p: Array.from({ length: 16 }, (_, i) => [cos(i * TAU / 16) * 23.4, -36 + sin(i * TAU / 16) * 22.6]), flat: 0.8 },
        { n: 'hub', mat: 'gold', p: Array.from({ length: 12 }, (_, i) => [cos(i * TAU / 12) * 8, -36 + sin(i * TAU / 12) * 7.7]), flat: 0.2 },
    ], marks: [...Array.from({ length: 10 }, (_, i) => ({ dot: [cos(-1 + i * 0.52) * 16.2, -36 + sin(-1 + i * 0.52) * 15.6, 3.5], c: '#17131f' })), ...Array.from({ length: 10 }, (_, i) => ({ dot: [cos(-1 + i * 0.52) * 16.2 + 0.8, -36 + sin(-1 + i * 0.52) * 15.6 + 1, 1.6], c: '#c98a38', a: 0.8 })), { line: [[20, -18], [25, -14], [27, -11]], w: 2.4, c: 'gold' }, { line: [[-54, -30], [-44, -46], [-36, -62]], w: 1.5, c: 'light', a: 0.35 }, { line: [[-58, -11], [0, -12], [58, -11]], w: 0.9, c: 'gold', a: 0.9 }] };
    const RECEIVER = { name: 'receiver', box: [-74, -26, 148, 50], at: [0, 0], cell: 0.8, mats: { bake: '#1c1826' }, parts: [
        { n: 'bar', mat: 'bake', p: [[-60, 2], [-56, -9], [-40, -16], [-18, -19], [18, -19], [40, -16], [56, -9], [60, 2], [48, 3], [36, -5], [16, -9], [-16, -9], [-36, -5], [-48, 3]], flat: 0.1 },
        { n: 'cupL', mat: 'bake', p: [[-69, 14], [-66, 3], [-58, -3], [-46, -1], [-40, 7], [-39, 15]], flat: 0.1 }, { n: 'cupR', mat: 'bake', p: [[69, 14], [66, 3], [58, -3], [46, -1], [40, 7], [39, 15]], flat: 0.1 },
        { n: 'lipL', mat: 'gold', p: [[-71, 13, 1], [-38, 14, 1], [-39, 19, 1], [-69, 18.6, 1]], flat: 0.2 }, { n: 'lipR', mat: 'gold', p: [[71, 13, 1], [38, 14, 1], [39, 19, 1], [69, 18.6, 1]], flat: 0.2 },
    ], marks: [{ line: [[-46, -11], [-18, -16.4], [18, -16.4], [46, -11]], w: 1.8, c: 'light', a: 0.7 }, { line: [[-17, -19], [-17.6, -14], [-17, -9]], w: 1.4, c: 'gold' }, { line: [[17, -19], [17.6, -14], [17, -9]], w: 1.4, c: 'gold' }] };
    const part = (d, f, tag) => ({ ...d, name: d.name + tag, parts: d.parts.filter(f), marks: tag === 'A' ? d.marks.filter((m) => m.c === 'light' || (m.line && m.w < 1)) : d.marks.filter((m) => !(m.c === 'light' || (m.line && m.w < 1))) });
    const isBake = (p) => p.mat === 'bake', NIGHT = ['#5a5c8a', 0.85];
    // the curly cord, from the receiver's end (a) to the body of the telephone (c): it hangs in a belly, and is drawn out as the receiver goes up
    const end = (x, y, k, r) => { const [u, v] = [55 * k, 19 * k]; return [x + u * cos(r) - v * sin(r), y + u * sin(r) + v * cos(r)]; };
    const cord = (g, a, c, k) => {
        const d = hypot(a[0] - c[0], a[1] - c[1]), slack = max(0, 1 - d / (190 * k)), n = 26, R = (3.4 + 1.6 * slack) * k, p = [], at = (u) => { const w = 4 * u * (1 - u); return [lerp(a[0], c[0], u) + (16 + 34 * slack) * k * w, lerp(a[1], c[1], u) + 22 * slack * k * w]; };
        for (let i = 0; i <= n * 10; i++) { const u = i / (n * 10), q = at(u), h = u * n * TAU, e = min(1, 14 * u, 14 * (1 - u)); p.push([q[0] + R * e * cos(h), q[1] + 0.62 * R * e * sin(h)]); }
        const line = (w, col, dx, dy) => { g.strokeStyle = col; g.lineWidth = w * k; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0] + dx, q[1] + dy) : g.moveTo(q[0] + dx, q[1] + dy))); g.stroke(); };
        g.save(); g.lineJoin = g.lineCap = 'round'; line(2.7, '#04050c', 0, 0); line(1.7, '#1d2747', 0, 0); line(0.55, '#8ea6c8', -0.35 * k, -0.45 * k); g.restore();
    };
    Film.add('B07', (g, s, sh, env) => {
        const b = beatOf(sh), VP = [1500, 250], h0 = hit(b, 4);
        const bg = L(env, 'b07bg', FULL, (s, A, g) => {
            g.fillStyle = C.night; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(1500, 250, 1250, { p: 0.9 }), { color: '#1f4274', grain: 0.55 }); A.spray(s, A.pool(1500, 250, 520, { p: 1 }), { color: '#b0702a', grain: 0.6 }); A.spray(s, A.fade(0, -48, 0, 330, 0.8, 0), { color: C.ink, grain: 0.5 });
        });
        const counter = L(env, 'b07counter', FULL, (s, A, g) => {
            const p = poly([[-60, 960], [-60, 560], [1500, 262], [1660, 262], [1660, 960]]); solid(g, p, '#0a0d20'); A.spray(s, A.edge(p, 90, [-0.19, -0.98], 0.9), { color: '#3b6a94', grain: 0.5, cut: p }); A.spray(s, A.pool(1450, 330, 760, { ry: 200, rot: -0.2, a0: 0.8 }), { color: '#8a5526', grain: 0.6, cut: p });
            for (const [u, w, c] of [[0, 7, '#ffe2a0'], [16, 4, '#c78a37'], [27, 2.4, '#7d5426']]) solid(g, poly([[-60, 560 + u], [1500, 262 + u * 0.1], [1500, 262 + (u + w) * 0.1 + 0.6], [-60, 560 + u + w]]), c);
        });
        show(g, bg); rays(g, ...VP, 18, 0.05 + floor(b) * 0.09, '#e0a040', 0.3 + 0.35 * h0); show(g, counter);
        const P = thing(part(PHONE, isBake, 'A'), { k: 4.4 }), P2 = thing(part(PHONE, (p) => !isBake(p), 'B'), { k: 4.4 }), Q = thing(part(RECEIVER, isBake, 'A'), { k: 4.4 }), Q2 = thing(part(RECEIVER, (p) => !isBake(p), 'B'), { k: 4.4 });
        for (let i = 5; i >= 0; i--) {
            const z = 1 + i * 0.62 + 0.03 * s, k = 4.3 / z, x = VP[0] + (390 - VP[0]) / z, y = VP[1] + (800 - VP[1]) / z, off = i === 0 && b > 4, bb = b - i * 0.06, j = off || bb < 0 ? 0 : hit(bb, 5), n = floor(bb), wob = off ? 0 : sin(bb * 40 + i) * 0.03 * hit(bb, 2.2), jump = off ? 0 : max(0, sin(min(1, (bb - n) * 2.1) * PI)) * 1;
            const put = (S, dx, dy, r) => { Cast.put(g, S, x + dx, y + dy, k, { rot: r, mul: NIGHT }); Cast.put(g, S === P ? P2 : Q2, x + dx, y + dy, k, { rot: r }); };
            // its reflection in the polished counter
            g.save(); g.globalAlpha = 0.2; g.translate(x, y + 2); g.scale(1, -0.8); g.translate(-x, -y); put(P, 0, 0, 0); g.restore();
            g.save(); g.globalAlpha = 0.6; g.fillStyle = '#03050d'; g.beginPath(); g.ellipse(x - 8 * k, y + 2, 72 * k, 7 * k, 0, 0, 7); g.fill(); g.restore();
            put(P, 0, -5 * k * jump, wob * 0.7); if (!off) put(Q, 0, (-90 - 26 * jump) * k, wob * 2.4 + (n % 2 ? 1 : -1) * 0.13 * jump);
            if (!off) { const r = wob * 2.4 + (n % 2 ? 1 : -1) * 0.13 * jump; cord(g, end(x, y + (-90 - 26 * jump) * k, k, r), [x + 60 * k, y - (9 + 5 * jump) * k], k); }
            if (j > 0.03 && !off) { g.save(); g.lineCap = 'round'; for (let q = 0; q < 3; q++) for (const m of [-1, 1]) { const r = (74 + q * 17 + (1 - j) * 34) * k, a = m > 0 ? -0.62 : PI + 0.62; g.globalAlpha = j * (0.95 - q * 0.25); g.strokeStyle = '#ffdf98'; g.lineWidth = (4.2 - q) * k; g.beginPath(); g.arc(x, y - 62 * k, r, a - 0.3, a + 0.3); g.stroke(); } g.restore(); }
        }
        // the hand: comes down on the fourth beat, lifts it out of the frame on the fifth
        if (b > 3) { const x = 390, y = 800 - 90 * 4.3, dn = out(seg(b, 3.1, 4)), up = inn(seg(b, 4.55, 6.4)), hy = lerp(-420, 0, dn) - 900 * up, HR = Galga.D.handReceiver({ rings: 1 }), S = thing({ ...HR, name: 'handBare', parts: HR.parts.filter((p) => !/^(handle|ear|mouth|gold)/.test(p.n)) }, { k: 4.4 }), X = x + 60 * up, Y = y + hy - 40;
            if (b > 4) { for (const D of [Q, Q2]) Cast.put(g, D, X, Y + 40, 4.3, { rot: 0.10 * up, mul: NIGHT }); cord(g, end(X, Y + 40, 4.3, 0.10 * up), [390 + 60 * 4.3, 800 - 9 * 4.3], 4.3); }
            Cast.put(g, S, X, Y + 40, 4.3); Deco.glint(g, X + 40, Y + 10, 60 * hit(max(0, b - 4), 3) * (b > 4), 1, 0.2); }
        paper(g, env);
    });

    // ---- fire: a flame that stands up, h high, its foot at (x, y) ------------------------------
    function flame(g, x, y, h, t, a = 1) {
        const sw = 0.05 * sin(t * 9.1) + 0.03 * sin(t * 17.3), tall = 1 + 0.05 * sin(t * 13.7);
        glow(g, x, y - h * 0.45, h * 2.2, '#d8701e', 0.55 * a); glow(g, x, y - h * 0.4, h * 0.9, '#ffc870', 0.6 * a);
        const drop = (w, H, dy) => { const X = x + sw * H, Y = y + dy; g.beginPath(); g.moveTo(X + sw * H, Y - H * tall); g.bezierCurveTo(X + w * 0.35, Y - H * 0.66, x + w, Y - H * 0.42, x + w * 0.86, Y - H * 0.18); g.bezierCurveTo(x + w * 0.7, Y + H * 0.02, x - w * 0.7, Y + H * 0.02, x - w * 0.86, Y - H * 0.18); g.bezierCurveTo(x - w, Y - H * 0.42, X - w * 0.2, Y - H * 0.62, X + sw * H, Y - H * tall); g.closePath(); };
        g.save(); g.globalAlpha *= a;
        for (const [w, H, dy, st] of [[0.23, 1, 0, [[0, '#c8400f'], [0.35, '#f08a20'], [0.8, '#ffb83e'], [1, '#e8641c']]], [0.165, 0.76, -0.02, [[0, '#ff9d2a'], [0.4, '#ffd06a'], [1, '#fff0b8']]], [0.1, 0.5, -0.05, [[0, '#ffe9a6'], [0.5, '#fffdf0'], [1, '#fff6d0']]]]) { drop(w * h, H * h, dy * h); g.fillStyle = lin(g, 0, y - h, 0, y, st); g.fill(); }
        g.globalCompositeOperation = 'screen'; g.fillStyle = rad(g, x, y - h * 0.03, h * 0.2, [[0, 'rgba(70,130,255,.9)'], [0.5, 'rgba(40,90,220,.4)'], [1, 'rgba(20,40,160,0)']]); g.fillRect(x - h * 0.2, y - h * 0.22, h * 0.4, h * 0.3); g.restore();
    }
    // smoke that climbs in one long ribbon, thinner as it goes
    function smoke(g, x, y, H, t, a = 0.4, seed = 0) { g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'butt'; for (let j = 0; j < 3; j++) for (let i = 0; i < 26; i++) { const u = i / 26, f = (v) => [x + (30 + j * 9) * sin(v * 7 - t * 2.3 + j * 0.9 + seed) * v + 26 * v * sin(t * 0.9 + seed), y - H * v], p = f(u), q = f(u + 1 / 26); g.globalAlpha = a * (1 - u) ** 1.2 * [0.5, 0.3, 0.2][j]; g.strokeStyle = '#a9b9d6'; g.lineWidth = 3 + 26 * u * (1 + j * 0.5); g.beginPath(); g.moveTo(...p); g.lineTo(...q); g.stroke(); } g.restore(); }
    // lights out of focus: lamps far away
    function bokeh(g, seed, n, x0, y0, w, h, r, t = 0, cs = ['#ffdf98', '#e0a040', '#8fb0d8']) { const R = Motion.rng(seed); g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < n; i++) { const x = x0 + w * R(), y = y0 + h * R(), q = r * (0.4 + 0.9 * R()), c = cs[floor(R() * cs.length)], a = (0.12 + 0.3 * R()) * (0.85 + 0.15 * sin(t * 6 + i)); g.globalAlpha = a; g.fillStyle = rad(g, x, y, q, [[0, rgba(c, 0.55)], [0.82, rgba(c, 0.7)], [0.93, rgba(c, 0.95)], [1, rgba(c, 0)]]); g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.restore(); }

    // ==== B14 · the lighter, and the flame in her eye =========================================
    // dark with far lamps › smoke › the cigar from the left › the flame › the hand with the lighter. Cut: her eye, the flame in it
    // the cigar: a dark leaf wound on the slant, its veins, a band, and an end cut flat, with the rolled filler seen in it
    const CIGAR = { name: 'cigar', box: [-10, -30, 330, 60], at: [310, 0], cell: 0.9, mats: { leaf: '#43200f', band: '#c8161d' }, parts: [
        { n: 'leaf', mat: 'leaf', p: [[-4, -20], [80, -23], [200, -23], [290, -21.5], [298, -20, 1], [298, 20, 1], [290, 21.5], [200, 23], [80, 23], [-4, 20]], flat: 0.05 },
        { n: 'band', mat: 'band', p: [[78, -24, 1], [122, -24, 1], [126, 0], [122, 24, 1], [78, 24, 1], [82, 0]], flat: 0.05 }, { n: 'b1', mat: 'gold', p: [[74, -24, 1], [80, -24, 1], [84, 0], [80, 24, 1], [74, 24, 1], [78, 0]], flat: 0.05 }, { n: 'b2', mat: 'gold', p: [[120, -24, 1], [126, -24, 1], [130, 0], [126, 24, 1], [120, 24, 1], [124, 0]], flat: 0.05 },
        { n: 'cut', mat: '#8a5426', p: Array.from({ length: 16 }, (_, i) => [298 + cos(i * TAU / 16) * 10.5, sin(i * TAU / 16) * 20]), flat: 0.9 } ],
        marks: [[140, -8, 190, 4], [170, 12, 230, 2], [200, -14, 262, -8], [20, 6, 66, 10], [230, 8, 284, 12]].map(([a, b, c, d]) => ({ line: [[a, b], [(a + c) / 2, (b + d) / 2 + 3], [c, d]], w: 1, c: 'ink', a: 0.5 }))
            .concat([34, 160, 216, 268].flatMap((x) => [{ line: [[x + 15, -22], [x + 9, -9], [x - 3, 9], [x - 13, 22]], w: 1.7, c: '#160805', a: 0.85, belly: 0.1 }, { line: [[x + 17, -22], [x + 11, -9], [x - 1, 9], [x - 11, 22]], w: 0.9, c: '#c98a4e', a: 0.6, belly: 0.1 }]))
            .concat([{ line: Array.from({ length: 17 }, (_, i) => [298 + cos(i * TAU / 16) * 10.2, sin(i * TAU / 16) * 19.6]), w: 1.6, c: '#1d0b06', a: 0.95, belly: 0.05 }, { line: Array.from({ length: 34 }, (_, i) => [298 + cos(i * 0.52) * 8.6 * (1 - i / 36), sin(i * 0.52) * 16.6 * (1 - i / 36)]), w: 1.2, c: '#32150a', a: 0.9, belly: 0.1 }])
            .concat([{ dot: [100, 0, 7], c: 'gold' }, { dot: [100, 0, 3.6], c: '#c8161d' }]) };
    // The hand with the lighter; up: the thumb, once it has struck the wheel, bends back out of the fire (0..1). Only the
    // thumb and the skin at its root move, the more the nearer the tip.
    const lighterHand = (up) => {
        const d = Galga.D.handLighter({ rings: 1 }); if (!up) return d;
        const turn = ([x, y, ...z]) => { const a = 0.74 * up * smooth(17, 5, y), c = cos(a), s = sin(a), u = x - 10.5, v = y - 15; return [10.5 + u * c - v * s, 15 + u * s + v * c, ...z]; }, skin = ([x, y, ...z]) => (x > 2 ? turn([x, y, ...z]) : [x, y, ...z]);
        return { ...d, name: 'handLighter-' + up, parts: d.parts.map((p) => (p.n === 'thb' ? { ...p, p: p.p.map(turn), soft: p.soft?.map(turn), bumps: p.bumps?.map((q) => { const [x, y] = turn(q); return [x, y, q[2], q[3], (q[4] ?? 0) + 0.74 * up * smooth(17, 5, q[1]), ...q.slice(5)]; }) } : p.n === 'palm' ? { ...p, p: p.p.map(skin) } : p)), marks: d.marks.map((m) => (m.line && m.line[0][1] < 14 ? { ...m, line: m.line.map(turn) } : m.fill && m.fill[0][1] < 14 ? { ...m, fill: m.fill.map(turn) } : m)) };
    };
    Film.add('B14', (g, s, sh, env) => {
        const b = beatOf(sh);
        if (b < 2) {
            const lit = seg(b, 0.42, 0.6), bg = L(env, 'b14bg', FULL, (s, A, g) => { g.fillStyle = '#060a1a'; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(800, 420, 900, { p: 1 }), { color: '#16284e', grain: 0.6 }); A.spray(s, A.fade(0, 900, 0, 500, 0.7, 0), { color: C.ink, grain: 0.5 }); });
            const warm = L(env, 'b14warm', FULL, (s, A, g) => { A.spray(s, A.pool(800, 420, 980, { p: 0.8, a0: 0.85 }), { color: '#5a2413', grain: 0.6 }); A.spray(s, A.pool(800, 430, 560, { p: 0.9, a0: 0.9 }), { color: '#b8611f', grain: 0.65 }); });
            show(g, bg); bokeh(g, 'b14', 16, -40, 40, 1700, 420, 60, s); g.save(); g.globalAlpha = lit * (0.8 + 0.08 * sin(s * 23)); show(g, warm); g.restore();
            const z = 1 + 0.03 * s; cam(g, 800, 430, z, 0, (g) => {
                const puff = ss(b, 0.9, 1.5), S = thing(CIGAR, { k: 2.6 }), cx = 776 + 14 * puff, cy = 326, r = 0.16, FX = 806, FY = 540;
                Cast.put(g, S, cx, cy, 2.6, { rot: r, mul: [mix('#7c6a80', '#c08a56', lit), 0.9] });
                at(g, cx, cy, 1, r, (g) => { const e = puff * (0.85 + 0.15 * sin(s * 31)); g.save(); g.globalAlpha = e; g.fillStyle = rad(g, -28, 4, 48, [[0, '#fff0b0'], [0.4, '#ff9a30'], [0.8, '#d8380f'], [1, 'rgba(160,20,8,.5)']]); g.beginPath(); g.ellipse(-31, 0, 25, 48, 0, 0, 7); g.fill(); g.restore(); });
                smoke(g, cx - 10, cy - 40, 420, s * 1.4, 0.55 * puff);
                const S2 = call(lighterHand(b < 0.42 ? 0 : b < 0.6 ? 0.8 : 1), { k: 7 }); if (lit) flame(g, FX, FY, 235 * back(lit), s); Cast.put(g, S2, FX, FY + 4, 7, { mul: ['#50507c', 1 - lit] });
                if (b < 0.6) { Deco.glint(g, FX + 40, FY + 30, 130 * hit(b, 5), 1, 0.3); if (b > 0.36) for (let i = 0; i < 12; i++) { const a = -PI * (0.1 + 0.8 * Deco.hash(i, 1, 3)), l = (b - 0.36) * (500 + 500 * Deco.hash(i, 2, 3)); g.strokeStyle = '#ffe3a0'; g.lineWidth = 3; g.beginPath(); g.moveTo(FX + cos(a) * l * 0.6, FY + sin(a) * l * 0.6); g.lineTo(FX + cos(a) * l, FY + sin(a) * l); g.stroke(); } }
            });
        } else {
            const u = seg(b, 2, 4), z = 1 + 0.05 * u; g.fillStyle = '#120a10'; g.fillRect(0, 0, 1600, 900);
            cam(g, 800, 450, z, 0, (g) => eye(g, 800, 450, 1320, { glint: 0.55, pupil: 0.42 - 0.06 * hit(b, 4), lid: 1, look: [0, 0], muzzle: 1, reflect: (g, r) => { glow(g, 0, -r * 0.05, r * 0.7, '#b8611f', 0.22); flame(g, 0, r * 0.2, r * 0.4, s); } }));
        }
        paper(g, env);
    });

    // ==== the rail of the stand, seen from over it: far lights, then a chrome bar across the frame ====
    const night = (env) => L(env, 'night', FULL, (s, A, g) => {   // the stadium out of focus, behind close shots
        const D = { x: 1060, y: 330, r: 270 }; Deco.sky(A, s, { horizon: 560, disc: D }); Deco.moon(A, s, D); crowd(s, A, 610, 130, 'nightcrowd', { size: 15 }); globes(s, A, 474, 11, 1, -20, 1640); sand(A, s, [-48, 608, 1696, 340], { hz: 560, pools: [[800, 760, 900, 160, 1.1]] });
        const c = Deco.cv(s.c.width, s.c.height), q = Deco.ctx(c); q.filter = `blur(${9 * A.k}px)`; q.drawImage(s.c, 0, 0); g.drawImage(c, s.x, s.y, s.w, s.h);
    });
    const bar = (env, name, y, r) => L(env, 'bar' + name, [-48, y - r - 6, 1696, r * 2 + 12], (s, A) => Deco.tube(A, s, Array.from({ length: 60 }, (_, i) => [-60 + i * 30, y, r]), { wave: 0.02, seed: 5 }), 1, [y, r]);

    // ==== B17 · a ring a beat =================================================================
    // the stadium, blurred › rays from the hand › the chrome rail › slips that jump › the hand › glints
    Film.add('B17', (g, s, sh, env) => {
        const b = beatOf(sh), n = min(3, floor(b)), f = b - n, q = hit(b, 6), jolt = q * sin(f * 40) * 9;
        show(g, night(env), 0, jolt * 0.3); dark(g, 0.32 - 0.1 * q, '#0a1230'); rays(g, 800, 560, 16, 0.1 + n * 0.196, n % 2 ? '#8fb6e0' : '#f0b850', 0.16 + 0.42 * q);
        g.save(); g.translate(0, jolt); const wall = L(env, 'b17wall', [-48, 640, 1696, 320], (s, A, g) => { g.fillStyle = lin(g, 0, 640, 0, 960, [[0, '#050814'], [0.3, '#152650'], [1, '#080d20']]); g.fillRect(-48, 640, 1696, 320); for (const [y, h, c] of [[792, 9, '#ffe2a0'], [812, 5, '#c78a37'], [826, 3, '#7d5426']]) { g.fillStyle = c; g.fillRect(-48, y, 1696, h); } A.spray(s, A.pool(800, 700, 700, { ry: 120, a0: 0.7 }), { color: '#3b6a94', grain: 0.6 }); }); show(g, wall); show(g, bar(env, '17', 640, 92));
        const up = f < 0.6 ? 0 : smooth(0.6, 0.86, f) * (n === 3 ? 0 : 1), dn = f > 0.88 && n < 3 ? inn((f - 0.88) / 0.12) : 0, h = up * (1 - dn);
        g.save(); g.globalAlpha = 0.6 - 0.35 * h; g.fillStyle = rad(g, 800, 590, 330, [[0, '#05060f'], [0.6, 'rgba(5,6,15,.7)'], [1, 'rgba(5,6,15,0)']]); g.translate(0, 590 * 0.72); g.scale(1, 0.28); g.beginPath(); g.arc(800, 590, 330, 0, 7); g.fill(); g.restore();
        const R = Motion.rng('b17'); for (let i = 0; i < 9; i++) { const x = 90 + i * 178 + 60 * R(), k = 2.6 + R(), r = R() * 6; if (abs(x - 800) < 330) continue; const jump = 70 * (0.5 + R()) * sin(min(1, f * 1.9) * PI); slip(g, x, 566 - jump, k, 0.4 * sin(r) + f * 0.6 * sin(r * 3), 0.38 + 0.5 * sin(min(1, f * 1.9) * PI)); }
        const S = call('handRail', { k: 8, pose: { rings: n + 1 } }); Cast.put(g, S, 800, 585 - 250 * h, 8, { rot: -0.1 * h, sy: 1 - 0.05 * q });
        g.restore(); for (let i = 0; i < 5; i++) { const a = -PI * (0.12 + 0.19 * i) + n * 0.1, l = 330 + 260 * (1 - q); g.strokeStyle = rgba('#ffe6ad', q); g.lineWidth = 9 * q; g.beginPath(); g.moveTo(800 + cos(a) * l * 1.15, 560 + sin(a) * l * 0.8); g.lineTo(800 + cos(a) * (l + 130) * 1.15, 560 + sin(a) * (l + 130) * 0.8); g.stroke(); }
        paper(g, env);
    });

    // ==== B18 · the glove shuts; her pupil opens ===============================================
    // black › the little light and its rays › the glove. Cut: her eye; the lamps of the track fly into it
    Film.add('B18', (g, s, sh, env) => {
        const b = beatOf(sh);
        if (b < 1.5) {
            const shut = inn(seg(b, 0.15, 1)), bg = L(env, 'b18bg', FULL, (s, A, g) => { g.fillStyle = '#050817'; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(800, 520, 820, { p: 0.9 }), { color: '#1b3568', grain: 0.6 }); A.spray(s, A.pool(800, 640, 700, { ry: 130, a0: 0.8 }), { color: '#6b4a2a', grain: 0.6 }); });
            show(g, bg); rays(g, 800, 540, 22, s * 0.5, '#ffd98a', 0.75 * (1 - shut)); glow(g, 800, 540, 520 * (1 - 0.7 * shut), '#ffcf70', 1 - shut);
            if (shut < 1) { g.fillStyle = rad(g, 792, 530, 40, [[0, '#fffdf0'], [0.5, '#ffd877'], [1, '#b8741f']]); g.beginPath(); g.arc(800, 540, 34, 0, 7); g.fill(); Deco.glint(g, 800, 540, 260, 1 - shut, 0.2 + s); }
            const S = call('handGlove', { k: 7 }); Cast.put(g, S, 800, lerp(-160, 560, out(seg(b, -0.1, 1))) + 14 * hit(max(0, b - 1), 6) * (b >= 1), 7, { rot: 0.12 * (1 - shut), sx: 1.12 - 0.12 * shut });
            if (b > 1) dark(g, 0.75 * ss(b, 1.05, 1.45));
        } else {
            const u = seg(b, 1.5, 4), op = back(seg(b, 1.75, 2.5)), rush = seg(b, 2.2, 4), z = 1 + 0.5 * inn(u);
            g.fillStyle = '#0c0710'; g.fillRect(0, 0, 1600, 900);
            cam(g, 800, 450, z, 0, (g) => eye(g, 800, 450, 1500, { glint: 1 - 0.8 * seg(b, 2, 2.8), pupil: lerp(0.16, 0.95, clamp(op)), lid: 1.05, look: [0, 0], reflect: (g, r) => { const e = inn(rush); g.save(); g.globalAlpha = smooth(0, 0.2, rush); for (let i = 0; i < 9; i++) { const a = PI + (i + 0.5) * PI / 9, q = r * lerp(0.86, 0.3, e); glow(g, cos(a) * q, sin(a) * q * 0.8 + r * 0.14, r * 0.13, '#ffe6b0', 0.9); } g.restore(); } }));
            // we go into the pupil: rows of floodlights, ring after ring, come out of its middle and fly past us
            g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round';
            for (let j = 0; j < 9; j++) { const v = (b - 1.95 - 0.21 * j) / 1.15; if (v <= 0 || v >= 1) continue; const q = v ** 2.4, n = 12, d = 24 + 1150 * q, w = 2 + 34 * q, al = min(1, v * 3.5), d0 = 24 + 1150 * max(0, v - 0.09) ** 2.4;
                for (let i = 0; i < n; i++) { const a = (i + 0.5 * (j % 2)) * TAU / n + 0.05 * s, cx = cos(a), sy = sin(a) * 0.72, x = 800 + cx * d, y = 450 + sy * d, c = ['#ffe2a0', '#fff3cf', '#bcd8f4'][(i + j) % 3]; glow(g, x, y, w * 6, '#ffb850', 0.6 * al); const T = [-sin(a), cos(a) * 0.72]; for (const m of [-1, 0, 1]) for (const h of [0, 1]) { const X = x + (T[0] * m * 1.5 - cx * h * 1.5) * w, Y = y + (T[1] * m * 1.5 - sy * h * 1.5) * w; g.globalAlpha = al * 0.35; g.strokeStyle = c; g.lineWidth = w * 0.7; g.beginPath(); g.moveTo(lerp(X, 800 + cx * d0, 0.35), lerp(Y, 450 + sy * d0, 0.35)); g.lineTo(X, Y); g.stroke(); g.globalAlpha = al; g.fillStyle = '#fffbea'; g.beginPath(); g.arc(X, Y, w * 0.62, 0, 7); g.fill(); } } }
            g.restore(); glow(g, 800, 450, 900, '#ffe9b8', 0.75 * inn(seg(b, 3.3, 4)));
        }
        paper(g, env);
    });

    // ==== B19 · binoculars =====================================================================
    // the stadium, blurred, dark › the two far pairs, the two near ones: sleeve, housing, lenses (in each, the race), fingers › the rail
    const CIRC = (x, y, r, n = 18) => Array.from({ length: n }, (_, i) => [x + cos(i * TAU / n) * r, y + sin(i * TAU / n) * r]);
    const finger = (x, y, a, r0, r1, w) => { const P = (r, v) => [x + cos(a) * r - sin(a) * v, y + sin(a) * r + cos(a) * v]; return [P(r0, -w), P((r0 + r1) / 2, -w * 1.06), P(r1 - w * 0.5, -w * 0.9), P(r1 + w * 0.2, 0), P(r1 - w * 0.5, w * 0.9), P((r0 + r1) / 2, w * 1.06), P(r0, w)]; };
    const BINO = (glove) => ({ name: 'bino', box: [-190, -110, 380, 540], at: [0, 0], cell: 1.2, mats: { gl: glove, body: '#231f33' }, parts: [
        ...[-1, 1].flatMap((m) => [{ n: 'cuff',mat: 'shirt', p: [[m * 84, 62], [m * 142, 38], [m * 156, 66], [m * 92, 92]], flat: 0.1 }, { n: 'palm', mat: 'gl', p: [[m * 60, 40], [m * 112, -8], [m * 134, 12], [m * 140, 44], [m * 118, 74], [m * 84, 80]], flat: 0.05 },
            ...[0, 1, 2, 3].map((i) => ({ n: 'f' + i, mat: 'gl', p: finger(m * [72, 80, 82, 78][i], [-47, -23, 2, 26][i], (m > 0 ? 0 : PI) + m * [-0.5, -0.22, 0.02, 0.24][i], -6, [40, 47, 46, 38][i], 12.6), flat: 0.05 }))]),
        { n: 'bridge', mat: 'body', p: [[-26, -34], [0, -40], [26, -34], [24, 18], [0, 26], [-24, 18]], flat: 0.1 }, { n: 'pin', mat: 'gold', p: CIRC(0, -8, 11), flat: 0.1 },
        ...[-1, 1].flatMap((m) => [{ n: 'rim', mat: 'gold', p: CIRC(m * 62, 0, 60), flat: 0.1 }, { n: 'tube', mat: 'body', p: CIRC(m * 62, 0, 55), flat: 0.1 }]) ], marks: [] });
    // Who holds them: a hat, a head all in its shade (no features, ever), the shoulders, and the arms coming up from the
    // elbows. Same origin as BINO, which goes over it. hat: 0 felt with a dent, 1 bowler, 2 top hat
    const sym = (R) => [...R, ...R.slice().reverse().filter(([x]) => x).map(([x, y, ...z]) => [-x, y, ...z])];
    const WATCHER = (hat, coat, felt, band) => ({ name: 'watcher', box: [-300, -300, 600, 780], at: [0, 0], cell: 1.6, mats: { cloth: coat, felt, band }, parts: [
        { n: 'trunk', mat: 'cloth', p: sym([[0, 160], [44, 158], [96, 190], [190, 218], [236, 262], [254, 340], [260, 474], [0, 474]]), flat: 0.1 },
        { n: 'shirt', mat: 'shirt', p: sym([[0, 158], [34, 160], [0, 300]]), flat: 0.5 }, { n: 'tie', mat: 'band', p: [[-9, 176], [9, 176], [13, 270], [0, 296], [-13, 270]], flat: 0.2 },
        ...[-1, 1].map((m) => ({ n: 'lapel', mat: 'cloth', p: [[m * 40, 152], [m * 78, 178], [m * 84, 236], [m * 4, 330], [m * 22, 236]], flat: 0.2 })),
        { n: 'head', mat: '#1c1420', p: sym([[0, -110], [84, -110], [90, -10], [84, 66], [62, 126], [30, 160], [0, 168]]), flat: 0.1 },
        { n: 'crown', mat: 'felt', p: sym([[[0, -196], [20, -204], [52, -216], [86, -196], [104, -146], [108, -84], [0, -76]], [[0, -224], [50, -217], [88, -192], [108, -142], [109, -84], [0, -76]], [[0, -282], [60, -280], [113, -272], [104, -180], [100, -84], [0, -76]]][hat]), flat: 0.05 },
        { n: 'ribbon', mat: 'band', p: sym([[0, -112], [104, -124], [108, -88], [0, -74]]), flat: 0.1 },
        { n: 'brim', mat: 'felt', p: sym([[0, -92], [104, -99], [150, -106], [186, -102], [184, -88], [116, -62], [0, -50]]), flat: 0.3 },
        ...[-1, 1].map((m) => ({ n: 'sleeve', mat: 'cloth', p: [[m * 92, 90], [m * 152, 62], [m * 196, 156], [m * 250, 300], [m * 264, 474], [m * 142, 474], [m * 136, 312], [m * 104, 180]], flat: 0.05 })) ],
        marks: [{ fill: sym([[0, -50], [88, -56], [88, 0], [80, 70], [60, 124], [28, 156], [0, 164]]), c: '#04060f', a: 0.72 }, { line: [[-182, -88], [-116, -63], [0, -51], [116, -63], [182, -88]], w: 2.6, c: '#ffd98a', a: 0.8 }, ...[-1, 1].map((m) => ({ line: [[m * 206, 180], [m * 214, 214], [m * 238, 262]], w: 2, c: 'ink', a: 0.5 }))] });
    // a hat brim from right below: the dark lining, the lamplight along its edge
    const BRIM = { name: 'brim', box: [-262, -112, 524, 224], at: [0, 0], cell: 1.2, mats: { felt: '#20264a', lining: '#1c0d10' }, parts: [
        { n: 'brim', mat: 'felt', p: Array.from({ length: 22 }, (_, i) => { const a = i * TAU / 22; return [cos(a) * 250, sin(a) * 96 - 14 * cos(a) ** 4]; }), flat: 0.9, bumps: [[0, 78, 200, 10, 0, 3], [-210, 0, 18, 60, 0, 3], [210, 0, 18, 60, 0, 3]] } ],
        marks: [{ fill: Array.from({ length: 18 }, (_, i) => { const a = i * TAU / 18; return [cos(a) * 146, sin(a) * 52 - 14]; }), c: '#4a2018' }, { fill: Array.from({ length: 18 }, (_, i) => { const a = i * TAU / 18; return [cos(a) * 137, sin(a) * 46 - 16]; }), c: '#1c0d10' }, { line: [[-246, 8], [-180, 64], [0, 93], [180, 64], [246, 8]], w: 3.4, c: '#ffd98a', a: 0.9 }] };
    // what is seen through a glass: the bend with the disc behind it, and the pack going by
    function lens(g, env, x, y, r, t, lag) {
        const pic = L(env, 'lens', [-110, -110, 220, 220], (s, A, g) => { g.fillStyle = lin(g, 0, -110, 0, 30, [[0, '#0b1636'], [1, '#2a5a86']]); g.fillRect(-110, -110, 220, 220); g.fillStyle = lin(g, 0, -80, 0, 30, [[0, '#f8d98c'], [1, '#c9782a']]); g.beginPath(); g.arc(20, -20, 62, 0, 7); g.fill(); crowd(s, A, 26, 30, 'lens', { x0: -110, x1: 110, size: 4, rows: 3, wall: 10 }); g.fillStyle = lin(g, 0, 26, 0, 110, [[0, '#a87848'], [0.25, '#f0d6a2'], [1, '#8a5a38']]); g.fillRect(-110, 26, 220, 90); for (let i = 0; i < 7; i++) { g.fillStyle = 'rgba(70,36,30,.28)'; g.fillRect(-110, 34 + i * i * 2.2, 220, 1.4 + i * 0.7); } }, 1.6);
        g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); g.translate(x, y); g.scale(r / 100, r / 100); show(g, pic);
        for (const i of [3, 2, 1, 0]) { const u = 52 - i * 58 + 14 * sin(t * 3 + i + lag), S = racer(i, t, 0.5); Cast.shadow(g, S, u, 62 - i * 4, 0.36, { lay: 0.14, lean: -0.4, alpha: 0.5 }); Cast.put(g, S, u, 62 - i * 4, 0.36); }
        g.fillStyle = rad(g, 0, 0, 104, [[0, 'rgba(4,8,24,0)'], [0.72, 'rgba(4,8,24,.05)'], [0.92, 'rgba(4,8,24,.6)'], [1, 'rgba(4,8,24,.95)']]); g.fillRect(-110, -110, 220, 220);
        g.globalCompositeOperation = 'screen'; g.strokeStyle = 'rgba(200,225,255,.6)'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.arc(0, 0, 80, -2.5, -1.75); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 80, -1.6, -1.45); g.stroke(); g.restore();
    }
    Film.add('B19', (g, s, sh, env) => {
        const b = beatOf(sh); show(g, night(env)); dark(g, 0.6, '#070c22');
        // [x, resting height, scale, beat, glove, hat, coat, felt, ribbon]: one a beat, two behind and two in front, never in a file
        const G = [[1052, 290, 1.3, 1, '#7a4a2c', 2, '#1a2142', '#141830', '#6a1420'], [574, 306, 1.3, 2, '#4a3c68', 0, '#33233c', '#2c2034', '#8a5a26'], [204, 566, 1.76, 0, '#e9e4da', 1, '#1d2748', '#181d38', '#2c4a74'], [1392, 572, 1.8, 3,'#34508a', 0, '#2a2438', '#3a2620', '#8d1420']];
        for (const [x, y, k, at0, gl, ...who] of G) { const u = seg(b, at0 - (at0 ? 0.08 : 0.3), at0 + 0.4), h = back(u); if (u <= 0) continue; const Y = y + (740 - y + 290 * k) * (1 - h) + 9 * hit(b, 5) * (b > at0 + 0.9) + 5 * sin(s * 3 + at0), r = 0.05 * sin(at0 * 2 + s * 2.4), D = thing(BINO(gl), { k: 2.2 });
            at(g, x, Y, k, r * 0.5, (g) => Cast.put(g, thing(WATCHER(...who), { k: 2 }), 0, 0, 1, { mul: ['#525a8a', 0.92] }));
            at(g, x, Y, k, r, (g) => { Cast.put(g, D, 0, 0, 1); for (const m of [-1, 1]) lens(g, env, m * 62, 0, 47, sh.t + at0 * 0.4, at0); }); if (b >= at0 && b < at0 + 1) Deco.glint(g, x + 62 * k, Y - 26 * k, 130 * hit(b, 3.4), 1, 0.2); }
        const wall = L(env, 'b19wall', [-48, 770, 1696, 190], (s, A, g) => { g.fillStyle = lin(g, 0, 770, 0, 930, [[0, '#060a1a'], [0.3, '#142650'], [1, '#070b1c']]); g.fillRect(-48, 770, 1696, 190); for (const [y, h, c] of [[850, 7, '#ffe2a0'], [866, 4, '#c78a37'], [877, 2.4, '#7d5426']]) { g.fillStyle = c; g.fillRect(-48, y, 1696, h); } A.spray(s, A.pool(800, 830, 800, { ry: 60, a0: 0.6 }), { color: '#3b6a94', grain: 0.6 }); });
        show(g, wall); show(g, bar(env, '19', 770, 44)); paper(g, env);
    });

    // ==== B20 · the hole in the fence ===========================================================
    // night, disc, tiers › sand › her, passing, the others behind › the fence in perspective › the hole › the puppy's head coming out of it
    // the puppy's near foreleg laid over an edge, from the shoulder to the toes; at: where it crosses the edge
    const REACH = { name: 'pupReach', box: [-126, -46, 172, 100], at: [0, 0], cell: 0.6, parts: [{ n: 'fore', mat: 'coat', flat: 0.05, soft: [[-108, 10, 36]], p: [[-118, -18], [-92, -22], [-64, -19], [-40, -13], [-22, -11], [-6, -13], [10, -12], [24, -7], [33, 2], [36, 12], [31, 20], [20, 23], [8, 19], [-6, 13], [-20, 9], [-38, 9], [-62, 15], [-90, 28], [-116, 42]], bumps: [[26, 3, 9, 3.6, 0.5, 2.6], [24, 11, 9, 3.6, 0.35, 2.6], [16, 17, 8, 3.2, 0.2, 2.4], [0, 0, 14, 5, 0.1, 1.6], [-60, -4, 34, 6, 0.05, 2]] }],
        marks: [{ line: [[15, 4], [24, 6], [33, 10]], w: 1.3, c: 'ink', a: 0.8 }, { line: [[12, 12], [20, 13.6], [28, 18]], w: 1.3, c: 'ink', a: 0.8 }, ...[[34, 8], [32, 16.6], [21.6, 22]].map(([x, y]) => ({ fill: [[x - 1.6, y - 1.6], [x + 3, y - 0.6], [x + 4.6, y + 3], [x + 0.4, y + 2.2]], c: '#1d1420' })), { line: [[-60, -15], [-30, -9], [0, -10], [20, -5]], w: 1.6, c: 'light', a: 0.5 }] };
    const FENCE = { v: [1210, 470], x0: -420, y0: -560, y1: 1420 };
    Film.add('B20', (g, s, sh, env) => {
        const b = beatOf(sh), bg = L(env, 'b20bg', FULL, (s, A, g) => {
            const D = { x: 1230, y: 330, r: 235 }; Deco.sky(A, s, { horizon: 520, disc: D }); Deco.moon(A, s, D); Deco.tower(A, s, { x: 1500, y: 110, k: 0.9, foot: 480, seed: 8, aim: -0.5 }); crowd(s, A, 560, 90, 'b20crowd', { size: 11 }); globes(s, A, 462, 14, 1, 0, 1620); sand(A, s, [-48, 558, 1696, 390], { hz: 505, pools: [[1150, 700, 640, 130, 1.3], [900, 860, 500, 80, 0.5]] });
        });
        const fence = L(env, 'b20fence', [-108, -108, 1060, 1116], (s, A, g) => {
            const F = FENCE, X = (i) => F.v[0] - (F.v[0] - F.x0) / (1 + i * 0.19), Y = (x, y) => F.v[1] + (y - F.v[1]) * (F.v[0] - x) / (F.v[0] - F.x0), R = Motion.rng('fence');
            for (let i = 11; i >= 0; i--) { const a = X(i), c = X(i + 1) - (X(i + 1) - a) * 0.05, tone = R(), top = F.y0 + 60 * R(), p = poly([[a, Y(a, top)], [(a + c) / 2, Y((a + c) / 2, top - 46)], [c, Y(c, top)], [c, Y(c, F.y1)], [a, Y(a, F.y1)]]); if (a > 860) continue;
                solid(g, p, mix('#122447', '#1f4358', tone)); const box = [max(-108, a - 6), -108, c - a + 60, 1116];
                A.spray(s, A.fade(c + 4, 0, a, 0, 0.8, 0, 0.9), { color: mix('#c98a4a', '#e8b46a', tone), alpha: 0.6, grain: 0.6, cut: p, box }); A.spray(s, A.fade(a, 0, a + (c - a) * 0.4, 0, 0.9, 0), { color: '#070c22', grain: 0.5, cut: p, box });
                g.save(); g.beginPath(); p(g); g.clip(); for (let j = 0; j < 9; j++) { const u = a + (c - a) * (0.08 + 0.84 * R()), y0 = F.y0 + 1500 * R(), l = 200 + 700 * R(); g.strokeStyle = R() < 0.5 ? 'rgba(4,8,22,.55)' : 'rgba(240,200,140,.22)'; g.lineWidth = 1 + 2 * R(); g.beginPath(); g.moveTo(u, Y(u, y0)); g.quadraticCurveTo(u + 6 * (R() - 0.5) * 3, Y(u, y0 + l / 2), u + 4 * (R() - 0.5), Y(u, y0 + l)); g.stroke(); }
                for (const yy of [40, 900]) { const n = (a + c) / 2, y = Y(n, yy), r = 6 * (F.v[0] - n) / 900; g.fillStyle = '#05070f'; g.beginPath(); g.arc(n, y, r, 0, 7); g.fill(); g.fillStyle = '#e9c88c'; g.beginPath(); g.arc(n + r * 0.3, y - r * 0.3, r * 0.4, 0, 7); g.fill(); } g.restore(); }
            A.spray(s, A.fade(0, 960, 0, 640, 0.8, 0), { color: '#050816', grain: 0.5, cut: poly([[-108, -48], [X(11), -48], [X(11), 1000], [-108, 1000]]) });
        });
        show(g, bg, -12 * s);
        for (const i of [3, 2, 1, 0]) { const x = 700 + 430 * (b - 0.75) - i * 470, y = 720 - i * 10, S = racer(i, sh.t, 1.45); if (x < 400 || x > 2000) continue; Cast.shadow(g, S, x, y, 1.45, { lay: 0.18, lean: -0.4, alpha: 0.6 }); Deco.slip(g, x - 150, y - 130, 0, [[0, -30, 330, 6, 0.5], [20, 10, 400, 7, 0.4], [0, 50, 280, 5, 0.4]], s); Cast.put(g, S, x, y, 1.45); }
        const z = 1.02 + 0.03 * s; cam(g, 300, 520, z, 0, (g) => { g.translate(-500, 70); show(g, fence);
            // the hole: broken edges, black inside. One outline for the rim and for everything that is seen through it
            const hx = 330, hy = 545, hole = (r, ox = 0) => { for (let i = 0; i < 22; i++) { const a = i / 22 * TAU, q = r * 1.22 * (0.88 + 0.2 * Deco.hash(i, 3, 6)); g[i ? 'lineTo' : 'moveTo'](hx + ox + cos(a) * 128 * q, hy + sin(a) * 205 * q); } g.closePath(); }, rim = (r, ox) => { g.beginPath(); hole(r, ox); };
            rim(1.085, 9); g.fillStyle = '#e2ae68'; g.fill(); rim(1.05, 3); g.fillStyle = '#6a3b20'; g.fill(); rim(1); g.fillStyle = '#03050e'; g.fill();
            // the puppy comes up behind the planks: a first shove to the eye, a second to the whole head; then the head goes after her
            const push = 0.5 * back(seg(b, 0.02, 0.4)) + 0.5 * back(seg(b, 0.85, 1.2)), after = smooth(1.7, 3.2, b), S = call('pupStand', { k: 6.6, head: { rot: b < 1.9 ? 0.1 : -0.04 } }), px = hx - 334 - 120 * (1 - push) + 14 * after, py = hy + 478 + 300 * (1 - push) + 6 * sin(b * PI * 2) * hit(b, 3);
            // a paw over the edge, with its foreleg, in three drawings: raised inside, coming over, down on the wood
            const n = b < 1.28 ? 0 : b < 1.5 ? 1 : b < 1.72 ? 2 : 3, [ox, oy, r] = [[0, 0, 0], [-62, -46, -0.62], [-20, -34, -0.3], [0, 0, 0.1]][n], W = thing(REACH, { k: 2.4 }), x = hx + 128 + ox, y = hy + 122 + oy + (n === 3 ? 7 * exp(-(b - 1.72) * 6) : 0), leg = (o = {}, d = 0) => n && Cast.put(g, W, x + d, y + 2.6 * d, 1.75, { rot: r, ...o });
            g.save(); rim(1); g.clip(); Cast.put(g, S, px, py, 6.4, { rot: 0.03 * sin(b * PI) }); leg();
            g.fillStyle = lin(g, hx - 160, 0, hx + 10, 0, [[0, 'rgba(3,5,14,.92)'], [0.4, 'rgba(3,5,14,.55)'], [1, 'rgba(3,5,14,0)']]); g.fillRect(hx - 180, hy - 280, 200, 560); g.fillStyle = lin(g, 0, hy + 110, 0, hy + 250, [[0, 'rgba(3,5,14,0)'], [1, 'rgba(3,5,14,.8)']]); g.fillRect(hx - 180, hy + 110, 360, 150);
            for (const [w, a] of [[46, 0.22], [26, 0.3], [12, 0.45]]) { rim(1); g.strokeStyle = `rgba(3,5,14,${a})`; g.lineWidth = w; g.stroke(); } g.restore();
            // what is over the edge is drawn over the wood, and lights nothing but itself
            if (n > 1) { g.save(); g.beginPath(); g.rect(hx + 60, hy - 60, 500, 420); g.clip(); if (n === 3) { g.save(); g.beginPath(); g.rect(-400, -600, 3000, 3000); hole(1); g.clip('evenodd'); leg({ tint: ['#070c22', 1], alpha: 0.5 }, 5); g.restore(); } g.beginPath(); g.rect(hx + 92, hy - 60, 500, 420); g.clip(); leg(); g.restore(); }
        });
        paper(g, env);
    });

    // ==== B22 · snap: she sits; snap: she stands ================================================
    // a fluted wall with brass › a pool of light on the floor › her › the hand from the top, sparks at the finger tips
    const hall = (env) => L(env, 'hall', FULL, (s, A, g) => {
        g.fillStyle = '#0a1230'; g.fillRect(-48, -48, 1696, 996); for (let i = 0; i < 18; i++) { const x = -60 + i * 100; g.fillStyle = lin(g, x, 0, x + 100, 0, [[0, '#070c22'], [0.35, '#16294f'], [0.62, '#2c5680'], [0.75, '#16294f'], [1, '#070c22']]); g.fillRect(x, -48, 100, 690); }
        A.spray(s, A.fade(0, -48, 0, 460, 0.95, 0), { color: '#050817', grain: 0.55 }); A.spray(s, A.pool(650, 520, 620, { a0: 0.75 }), { color: '#8a5526', grain: 0.6, cut: poly([[-48, -48], [1648, -48], [1648, 640], [-48, 640]]) });
        for (const [y, h, c] of [[600, 8, '#ffe2a0'], [616, 5, '#c78a37'], [628, 3, '#7d5426']]) { g.fillStyle = c; g.fillRect(-48, y, 1696, h); }
        g.fillStyle = lin(g, 0, 640, 0, 948, [[0, '#0b1433'], [1, '#060a1c']]); g.fillRect(-48, 640, 1696, 310); g.strokeStyle = 'rgba(110,150,200,.18)'; g.lineWidth = 2; for (let i = -14; i <= 14; i++) { g.beginPath(); g.moveTo(650 + i * 70, 640); g.lineTo(650 + i * 260, 950); g.stroke(); } for (const y of [664, 706, 772, 872]) { g.beginPath(); g.moveTo(-48, y); g.lineTo(1648, y); g.stroke(); }
        A.spray(s, A.pool(650, 790, 560, { ry: 118, p: 0.5 }), { color: '#e8bd7a', grain: 0.45 }); A.spray(s, A.pool(650, 785, 420, { ry: 84, p: 0.8, a0: 0.9 }), { color: '#fff0c8', grain: 0.3 });
    });
    // dn: 0 standing … 1 sitting; two drawings between one stance and the other, made by Galga.between (it lives in film/b2.js)
    const between = (dn) => Galga.between?.('stand', 'sit', dn) ?? (dn > 0.5 ? 'sit' : 'stand');
    Film.add('B22', (g, s, sh, env) => {
        const b = beatOf(sh), dn = b < 0.34 ? 0 : b < 0.555 ? 0.36 : b < 0.77 ? 0.76 : b < 2.34 ? 1 : b < 2.555 ? 0.68 : b < 2.77 ? 0.28 : 0, down = dn === 1, f = down ? b - 0.77 : b < 2.77 ? 9 : b - 2.77, sq = exp(-f * 7) * cos(f * 14), z = 1 + 0.012 * hit(b % 2 < 1 ? b % 2 : 9, 5) + 0.05 * (s / sh.len);
        cam(g, 800 + 20 * s, 450 + 20 * s, z, 0, (g) => {
            show(g, hall(env)); beam(g, env, 650, -260, PI / 2 - 0.05, 3.4, 0.5); beam(g, env, 650, -260, PI / 2 + 0.05, -3.4, 0.5);
            const wait = b % 2 > 1.3, S = call(down ? 'sit' : dn ? between(dn) : 'stand', { number: 1, muzzle: 1, k: 2.5, head: wait ? { tilt: down ? 0.16 : 0.12, ear: 'half' } : {} }), br = 0.006 * sin(s * 7), x = 640, y = 800; Cast.shadow(g, S, x, y, 2.5, { lay: 0.13, lean: -0.55, alpha: 0.75 }); Cast.put(g, S, x, y, 2.5, { sy: 1 + (down ? -0.07 : 0.05) * sq + br, sx: 1 + (down ? 0.04 : -0.03) * sq });
            for (let i = 0; i < 34; i++) { const h = (q) => Deco.hash(i, q, 22), y = (820 * h(1) + (14 + 26 * h(2)) * s * (h(3) < 0.5 ? 1 : -1) + 820) % 820, w = 60 + 0.2 * y; g.globalAlpha = 0.5 * (0.4 + 0.6 * sin(s * 3 + i) ** 2); g.fillStyle = '#ffe9bf'; g.beginPath(); g.arc(650 + (h(4) - 0.5) * 2 * w + 10 * sin(s * 1.4 + i), y, 1 + 2.2 * h(5), 0, 7); g.fill(); } g.globalAlpha = 1;
        });
        const snap = b % 2, on = snap < 0.9, H = call(on ? 'handSnap2' : 'handSnap1', { k: 7, pose: { rings: 4 } }), hx = 1300, hy = 392 + 10 * sin(s * 3) + (on ? 16 * exp(-snap * 6) : -14 * ss(snap, 1.2, 1.9)); Cast.put(g, H, hx, hy, 6.4, { rot: -1.5 });
        const q = exp(-snap * 5); if (q > 0.02) { g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffe6ad'; for (let i = 0; i < 9; i++) { const a = 1.0 + i * 0.42, l0 = 60 + 130 * (1 - q), l1 = l0 + (i % 2 ? 60 : 110) * q; g.globalAlpha = q; g.lineWidth = 11 * q; g.beginPath(); g.moveTo(hx + cos(a) * l0, hy + sin(a) * l0); g.lineTo(hx + cos(a) * l1, hy + sin(a) * l1); g.stroke(); } g.restore(); Deco.glint(g, hx, hy, 170 * q, q, 0.4); }
        paper(g, env);
    });

    // ---- the red jacket when nobody wears it -----------------------------------------------------
    // Held by its two shoulders; o.one: hanging from a single nail. The figure bends with the cloth.
    const JACKET = (one) => ({ name: 'jacket' + (one ? 1 : 2), box: [-78, -100, 156, 196], at: [0, one ? -92 : -80], cell: 0.9, mats: { cloth: '#c8161d', deep: '#7a0b14' }, parts: [
        ...[-1, 1].map((m) => ({ n: 'tie', mat: 'shirt', p: Galga.tube([[m * 44, 66, 1.6], [m * 52, 78, 1.5], [m * 46, 90, 1.2]]) })),
        { n: 'back', mat: 'deep', p: one ? [[-20, -70], [0, -90], [20, -70], [26, -40], [0, -30], [-26, -40]] : [[-50, -78], [0, -54], [50, -78], [40, -40], [0, -30], [-40, -40]], flat: 0.4 },
        { n: 'cloth', mat: 'cloth', flat: 0.08, p: one ? [[0, -94, 1], [14, -78], [32, -64], [46, -54], [52, -34], [47, -6], [54, 30], [62, 60], [44, 72], [27, 64], [9, 77], [-9, 67], [-27, 78], [-46, 66], [-61, 56], [-53, 20], [-47, -10], [-52, -36], [-42, -56], [-28, -68], [-13, -80]]
            : [[-58, -82, 1], [-40, -66], [-18, -52], [0, -48], [18, -52], [40, -66], [58, -82, 1], [60, -50], [54, -14], [60, 26], [66, 60], [46, 74], [28, 64], [9, 78], [-9, 66], [-28, 78], [-47, 66], [-65, 58], [-60, 22], [-54, -16], [-60, -50]],
            bumps: [[-34, 10, 6, 62, 0.06, 5], [-14, 20, 5, 54, 0.02, -4], [12, 14, 6, 60, -0.03, 4.4], [34, 12, 5, 58, -0.08, -4.4], [46, 20, 5, 44, -0.1, 4], [0, -50, 30, 5, 0, 3]] },
    ], marks: [{ fill: [[-6, -30, 1], [14, -30, 1], [15, 24, 1], [24, 25, 1], [24, 37, 1], [-15, 36, 1], [-15, 24, 1], [-5, 24, 1], [-6, -12, 1], [-17, -8, 1], [-17, -20, 1]], c: '#f3e4c4' }, { line: [[10, -28], [12, 0], [11, 34]], w: 3, c: '#b98a70', a: 0.5 }, { line: [[-30, -40], [-35, 0], [-32, 60]], w: 3, c: '#5a0610', a: 0.5 }, { line: [[32, -40], [36, 6], [40, 62]], w: 3.4, c: '#5a0610', a: 0.5 },
        { line: [[-60, 55], [-46, 64], [-27, 75], [-9, 65], [9, 75], [27, 62], [44, 70], [61, 58]], w: 2.2, c: '#f3e4c4', a: 0.95, belly: 0.1 }] });

    // The drawings between the cloth that hangs from two hands (t 1) and the jacket on a back (t 0): the same outline, point by
    // point, from the shoulder she wears it on. WORN is in the units of JACKET(0) as B37 holds it over her ('dog') and over the puppy ('pup')
    const STEP = 1 / (12 * BT);   // a drawing, in beats
    const WORN = {
        dog: [[204, 18], [213, 17], [222, 16], [234, 14], [244, 11], [253, 7], [262, 2], [268, 41], [300, 56], [309, 74], [308, 90], [288, 106], [270, 112], [260, 114], [250, 116], [240, 115], [230, 114], [212, 108], [203, 92], [198, 60], [198, 38]].map(([x, y]) => [(2.5 * (x - 195) - 76) / 2.3, (2.5 * (y - 200) + 380) / 2.3 - 80]),
        pup: [[6, 26], [14, 16], [30, 14.6], [48, 13], [66, 10], [80, 7], [92, 6], [100, 36], [105, 62], [109, 92], [115.6, 98.6], [96, 104], [82, 101], [64, 103], [42, 100], [18, 102], [-8, 100.6], [-29, 100], [-13, 91], [2, 66], [9, 39]].map(([x, y]) => [(2.9 * (x - 52) + 30) / 2.55, (2.9 * (y - 100) + 292) / 2.244 - 80]) };
    const cloths = {}, CLOTH = (kind, t) => cloths[kind + t] ?? (cloths[kind + t] = (() => {
        const J = JACKET(0), H = J.parts.find((q) => q.n === 'cloth').p, W = WORN[kind], xs = W.map((q) => q[0]), ys = W.map((q) => q[1]), x0 = min(...xs), x1 = max(...xs), y0 = min(...ys), y1 = max(...ys);
        const F = ([x, y, ...r]) => [lerp(lerp(x0, x1, (x + 65) / 131), x, t), lerp(lerp(y0, y1, (y + 82) / 160), y, t), ...r], nk = kind === 'dog' ? 0.74 : 0.84, nc = kind === 'dog' ? [0, -66] : [-6, -30], N = ([x, y, ...r]) => [lerp(x * nk + nc[0], x, t), lerp(y * nk + nc[1], y, t), ...r], cloth = H.map(([x, y], i) => [lerp(W[i][0], x, t), lerp(W[i][1], y, t), t > 0.5 && (i === 0 || i === 6) ? 1 : 0]);
        return { ...J, name: 'cloth' + kind + Math.round(t * 100), corners: [cloth[0], cloth[6]], box: [-110, -150, 230, 252], parts: J.parts.filter((q) => t > 0.5 || q.n !== 'back').map((q) => ({ ...q, p: q.n === 'cloth' ? cloth : q.p.map(F), bumps: q.bumps?.map(([x, y, a, b, r, h]) => [...F([x, y]), a, b * lerp(0.6, 1, t), r - 0.5 * (1 - t), h]) })),
            marks: [{ ...J.marks[0], fill: J.marks[0].fill.map(N) }, { ...J.marks[1], line: J.marks[1].line.map(N) }, ...J.marks.slice(2, 4).map((m) => ({ ...m, line: m.line.map(F) })), { ...J.marks[4], line: cloth.slice(10, 18).map(([x, y]) => [x * 0.985, y - 3]) }] };
    })());

    // ==== B30 · jacket on, jacket off ===========================================================
    // brick wall, window, barred door › the nail and the jacket › straw › her › the puppy › the red cloth flying across
    const kennel = (env) => L(env, 'kennel', FULL, (s, A, g) => {
        g.fillStyle = '#0a1230'; g.fillRect(-48, -48, 1696, 996); const R = Motion.rng('kennel');
        for (let r = 0; r < 17; r++) for (let i = -1; i < 16; i++) { const x = i * 112 + (r % 2) * 56 - 20, y = -40 + r * 42, t = R(); g.fillStyle = mix('#101d42', '#27466c', t ** 1.6); g.fillRect(x + 2, y + 2, 107, 37); if (t > 0.5) { g.fillStyle = 'rgba(150,190,220,.12)'; g.fillRect(x + 2, y + 2, 107, 3); } if (t < 0.2) { g.fillStyle = 'rgba(140,70,40,.3)'; g.fillRect(x + 2, y + 2, 107, 37); } }
        A.spray(s, A.fade(0, 700, 0, 200, 0.75, 0), { color: '#070c22', grain: 0.6 }); A.spray(s, A.pool(1480, 330, 620, { a0: 0.85 }), { color: '#050817', grain: 0.6 });
        // the barred window
        g.fillStyle = '#060a1a'; g.fillRect(96, 58, 268, 216); g.fillStyle = lin(g, 0, 70, 0, 262, [[0, '#7fa6cc'], [1, '#dfeaf0']]); g.fillRect(110, 72, 240, 188); for (let i = 1; i < 4; i++) { g.fillStyle = '#070b1c'; g.fillRect(104 + i * 62, 66, 15, 200); g.fillStyle = '#a9c2d6'; g.fillRect(106 + i * 62, 66, 3, 200); } g.fillStyle = '#070b1c'; g.fillRect(104, 158, 250, 13);
        // the door with its bars, the lamp of the corridor behind it
        g.fillStyle = '#04060f'; g.fillRect(1310, 90, 250, 560); g.save(); g.beginPath(); g.rect(1326, 106, 218, 544); g.clip(); g.fillStyle = '#0d1734'; g.fillRect(1320, 100, 240, 560); A.spray(s, A.pool(1436, 260, 260, { a0: 1 }), { color: '#c98a3a', grain: 0.6, box: [1326, 106, 218, 544] }); g.fillStyle = '#fff0c0'; g.beginPath(); g.arc(1436, 236, 17, 0, 7); g.fill(); g.restore();
        for (let i = 0; i < 6; i++) { const x = 1334 + i * 39; g.fillStyle = lin(g, x, 0, x + 13, 0, [[0, '#05070f'], [0.5, '#6d8298'], [1, '#05070f']]); g.fillRect(x, 106, 13, 544); } g.fillStyle = '#0b1128'; g.fillRect(1326, 300, 218, 16); g.fillRect(1326, 520, 218, 16);
        // floor and straw
        g.fillStyle = lin(g, 0, 650, 0, 948, [[0, '#0b1332'], [0.3, '#1c2a4c'], [1, '#0a0f26']]); g.fillRect(-48, 650, 1696, 300); g.lineCap = 'round';
        for (let i = 0; i < 1500; i++) { const y = 664 + 270 * R() ** 0.9, x = -40 + 1680 * R(), n = (y - 640) / 290, d = exp(-(((x - 760) / 560) ** 2)), a = (R() - 0.5) * 1.3 + (R() < 0.5 ? 0 : PI), l = (18 + 42 * R()) * (0.5 + n); g.globalAlpha = 0.3 + 0.7 * d * R() ** 0.4; g.strokeStyle = mix('#3a3a4c', ['#f0d49a', '#c8914a', '#8a6a4a'][floor(R() * 3)], d); g.lineWidth = (1.4 + 2.2 * R()) * (0.5 + n); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + cos(a) * l * 0.5, y + sin(a) * l * 0.12 - 5 * n, x + cos(a) * l, y + sin(a) * l * 0.3); g.stroke(); } g.globalAlpha = 1;
        A.spray(s, A.fade(0, 948, 0, 800, 0.7, 0), { color: '#050817', grain: 0.5 });
    });
    const nail = (g, x, y) => { g.fillStyle = '#05070f'; g.fillRect(x - 5, y - 6, 16, 9); g.fillStyle = '#d9c8a0'; g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); g.fillStyle = '#4a3a2c'; g.beginPath(); g.arc(x + 1.4, y + 1.4, 4, 0, 7); g.fill(); };
    // on, off, on: the beats at which the red changes its place, closer and closer
    const SWAP = [1, 2.5, 3.5, 4.5, 5, 5.5, 6];
    Film.add('B30', (g, s, sh, env) => {
        const b = beatOf(sh), n = SWAP.filter((q) => b >= q).length, on = n % 2 === 1, last = n ? SWAP[n - 1] : -9, f = (b - last) * BT * 24, z = 1 + 0.018 * exp(-f * 0.5), K = 2.55, X = 600, Y = 812, NX = 1136, NY = 146;
        cam(g, 800, 470, z, 0, (g) => {
            show(g, kennel(env));
            // the light changes sides with the jacket: the moon when it hangs, the lamp of the corridor when she wears it
            if (!on) { for (let i = 0; i < 4; i++) beam(g, env, 236, 90 + i * 38, 0.72 + i * 0.045, 2.4, 0.6); g.save(); g.globalAlpha = 0.24; g.globalCompositeOperation = 'multiply'; g.fillStyle = '#5f8fd0'; g.fillRect(-60, -60, 1720, 1020); g.restore(); }
            else { glow(g, 1436, 240, 980, '#d98a34', 0.6); beam(g, env, 1436, 230, PI - 0.62, -3.2, 0.7); beam(g, env, 1436, 230, PI - 0.8, -3.2, 0.5); }
            // the cloth goes over in two drawings (one, when the beats run short): off the nail in the air, then half on her; and back
            const steps = n && (SWAP[n] ?? 7) - last > 0.7 && last - (SWAP[n - 2] ?? 0) > 0.7 ? 2 : 1, q = floor((b - last) / STEP + 1e-6), fly = n && q < steps ? 1 : 0, half = fly && (on ? q === steps - 1 : q === 0 && steps > 1);
            if (!on && !fly) { const sw = 0.09 * exp(-f * 0.12) * cos(f * 0.7), J = thing(JACKET(1), { k: 1.9 }); g.save(); g.globalAlpha = 0.5; Cast.put(g, J, NX - 16, NY + 12, 1.9, { rot: sw, tint: ['#03050e', 1] }); g.restore(); Cast.put(g, J, NX, NY, 1.9, { rot: sw }); }
            nail(g, NX, NY - 2);
            const S = call('stand', { ...(on && !fly ? { number: 1 } : {}), k: 2.6, head: { rot: on ? 0.1 : 0.22 } }); Cast.shadow(g, S, X, Y, K, { lay: 0.13, lean: on ? -0.9 : 0.5, alpha: 0.7 }); Cast.put(g, S, X, Y, K, { mul: on ? ['#ffd9a0', 0.35] : ['#8fb4e8', 0.45], sy: 1 - 0.015 * exp(-f * 0.4) });
            // the puppy answers a little after the cloth, and gets up in drawings: down on its legs, up, over, still. Each time closer, each time higher
            const lag = 0.3, m = SWAP.filter((v) => b >= v + lag).length, e = m ? floor((b - SWAP[m - 1] - lag) / STEP + 1e-6) : 9, POSE = ['pupLie', 'pupLie', 'pupSit', 'pupSit', 'pupStand', 'pupStand', 'pupWag1', 'pupWag2'], now = e < 1 ? m - 1 : m, moves = m && POSE[m] !== POSE[m - 1], sq = moves ? [0.9, 0.86, 1.05][e] ?? 1 : 1, px = 1330 - now * 26, won = now % 2 === 1;
            const P = call(POSE[now] ?? 'pupWag1', { k: 2.6, head: { rot: won ? -0.12 : -0.34 } }); Cast.shadow(g, P, px, 842, 2.6, { flip: 1, lay: 0.14, lean: on ? -0.9 : 0.5, alpha: 0.7 }); Cast.put(g, P, px, 842, 2.6, { flip: 1, sy: sq, sx: 2 - sq, mul: on ? ['#ffd9a0', 0.35] : ['#8fb4e8', 0.45] });
            if (half) Cast.put(g, thing(CLOTH('dog', 0.35), { k: 3 }), X + 77.5, Y - 388 - (on ? 14 : 26), 2.346);
            else if (fly) { const J = thing(JACKET(1), { k: 1.9 }); for (let i = 2; i >= 0; i--) { const w = on ? 0.3 - i * 0.1 : 0.3 + i * 0.12; g.save(); g.globalAlpha = i ? 0.26 / i : 1; Cast.put(g, J, lerp(NX, 700, w), lerp(NY, 330, w) - 110 * sin(w * PI), 1.95, { rot: (on ? -1 : 1) * (0.34 - 0.08 * i) }); g.restore(); } }
        });
        paper(g, env);
    });

    // ==== B32 · from her eyes ==================================================================
    // sky, turning rays › the ring of floodlights › the coat, wider than the frame, its upper arms hanging from the shoulders ›
    // the underside of the brim, cut by the top › neck and collar in its shade › each hand and, over its cuff, its forearm,
    // which comes up from an elbow at the lower corner › the ash that falls towards us › her own lids
    // Hands (he faces us): picture left is his RIGHT hand, forearm from below, the glass and the palm to us: thumb on the
    // picture's right, the fingertips over the far edge. Picture right is his LEFT, forearm from below, the palm to the
    // middle of the picture's right side: the thumb nearest to us, the index over the cigar. (handPhone as drawn, handCigar mirrored.)
    const ARMS = {};
    const armless = (n, o = {}) => { const key = n + JSON.stringify(o); return ARMS[key] ??= (() => {   // the hand and its cuff; the sleeve is the coat's
        const d = Galga.D[n](o), mid = (k) => { const p = d.parts.find((q) => q.n === k).p; return [p.reduce((v, q) => v + q[0], 0) / p.length, p.reduce((v, q) => v + q[1], 0) / p.length]; }, c = mid('cuff'), e = mid('sleeve'), l = hypot(e[0] - c[0], e[1] - c[1]), u = [(e[0] - c[0]) / l, (e[1] - c[1]) / l];
        const far = (m) => { const q = m.line ?? m.fill ?? [m.dot], x = q.reduce((v, r) => v + r[0], 0) / q.length, y = q.reduce((v, r) => v + r[1], 0) / q.length; return (x - c[0]) * u[0] + (y - c[1]) * u[1] > 3; };
        return { d: { ...d, name: key.replace(/\W/g, ''), parts: d.parts.filter((q) => q.n !== 'sleeve'), marks: (d.marks ?? []).filter((m) => !far(m)) }, cuff: c, dir: atan2(u[1], u[0]) };
    })(); };
    // a sleeve of the coat from the cuff W to the elbow E, half widths a and b
    function forearm(env, name, W, E, a, b, m) {
        const l = hypot(E[0] - W[0], E[1] - W[1]), u = [(E[0] - W[0]) / l, (E[1] - W[1]) / l], Q = (x, y) => [W[0] + u[0] * x - u[1] * y, W[1] + u[1] * x + u[0] * y], h = (x) => lerp(a, b, clamp(x / l));
        return L(env, name, [min(W[0], E[0]) - 200, W[1] - 130, 520, 420], (s, A, g) => {
            const path = (q) => Galga.closed(q, [Q(-2, -a), Q(7, 0), Q(-2, a), Q(l * 0.3, h(l * 0.3) * 1.05), Q(l * 0.62, h(l * 0.6) * 0.98), Q(l, b), Q(l + b * 0.7, b * 0.8), Q(l + b, 0), Q(l + b * 0.7, -b * 0.8), Q(l, -b), Q(l * 0.62, -h(l * 0.6) * 1.04), Q(l * 0.3, -h(l * 0.3))]);
            g.save(); g.shadowColor = 'rgba(2,3,10,.9)'; g.shadowBlur = 34 * env.k; g.shadowOffsetX = -14 * env.k; g.shadowOffsetY = 12 * env.k; solid(g, path, '#0d1533'); g.restore(); A.spray(s, A.edge(path, 64, [0.5, -0.5], 0.95), { color: '#4a6a96', grain: 0.55, cut: path }); A.spray(s, A.edge(path, 60, [-0.6, 0.5], 0.9), { color: '#050817', grain: 0.5, cut: path }); A.spray(s, A.edge(path, 15, [0.6, -0.5], 0.85), { color: '#f0c478', grain: 0.5, cut: path });
            g.save(); g.beginPath(); path(g); g.clip(); g.lineCap = 'round';
            for (const [x, y, x2, y2, w] of [[0.5, -0.9, 0.62, 0.1, 9], [0.66, -1, 0.8, 0.3, 11], [0.84, -1, 0.9, 0.5, 10], [0.34, 0.95, 0.5, 0.2, 7], [0.72, 1, 0.7, 0.45, 8]]) for (const [d, c, al] of [[0, '#04060f', 0.6], [7, '#5a7aa4', 0.34]]) { const p = Q(l * x + d, h(l * x) * y), q = Q(l * x2 + d, h(l * x2) * y2), k = Q(l * (x + x2) / 2 + 16 + d, h(l * x) * (y + y2) / 2); g.globalAlpha = al; g.strokeStyle = c; g.lineWidth = d ? w * 0.6 : w; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(...k, ...q); g.stroke(); }
            g.globalAlpha = 0.7; g.strokeStyle = '#6f8fb8'; g.lineWidth = 2; g.beginPath(); g.moveTo(...Q(10, -a)); g.quadraticCurveTo(...Q(20, 0), ...Q(10, a)); g.stroke(); g.globalAlpha = 1;
            for (let i = 0; i < 4; i++) { const p = Q(30 + i * 24, m * a * 0.62); g.fillStyle = '#04060f'; g.beginPath(); g.arc(p[0] + 1.5, p[1] + 2, 8, 0, 7); g.fill(); g.fillStyle = '#c78a37'; g.beginPath(); g.arc(...p, 6.6, 0, 7); g.fill(); g.fillStyle = '#ffe6ae'; g.beginPath(); g.arc(p[0] + 1.6, p[1] - 2, 2.4, 0, 7); g.fill(); }
            g.restore(); g.strokeStyle = 'rgba(4,6,16,.95)'; g.lineWidth = 4; g.beginPath(); path(g); g.stroke();
        });
    }
    const HALO = [0.42, 0.1, -0.22, -0.56, -0.9].flatMap((a) => [a, PI - a]);
    Film.add('B32', (g, s, sh, env) => {
        const b = beatOf(sh), lean = 10 * sin(s * 1.3);
        const bg = L(env, 'b32bg', FULL, (s, A, g) => { g.fillStyle = C.night; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(800, 250, 1000, { a0: 0.95 }), { color: '#28578a', grain: 0.55 }); A.spray(s, A.pool(800, 250, 640, { a0: 0.9 }), { color: '#d9a04a', grain: 0.55 }); A.spray(s, A.pool(800, 250, 420, { a0: 0.8 }), { color: '#fff0c8', grain: 0.4 }); });
        const lamps = L(env, 'b32lamps', FULL, (s, A, g) => { for (const a of HALO) { const i = floor(a * 7), x = 800 + cos(a) * 660, y = 300 + sin(a) * 330; Deco.tower(A, s, { x, y: y + 20, k: 0.98, foot: y + 21, seed: 20 + i, aim: 0 }); } });
        const coat = L(env, 'b32coat', FULL, (s, A, g) => {
            const body = (q) => { q.moveTo(-60, 960); q.lineTo(-60, 820); q.bezierCurveTo(150, 560, 330, 420, 560, 330); q.bezierCurveTo(640, 296, 960, 296, 1040, 330); q.bezierCurveTo(1270, 420, 1450, 560, 1660, 820); q.lineTo(1660, 960); q.closePath(); };
            solid(g, body, '#0b1129'); A.spray(s, A.edge(body, 80, [0, -1], 0.95), { color: '#4a6a96', grain: 0.55, cut: body }); A.spray(s, A.edge(body, 26, [0, -1], 0.9), { color: '#f0c478', grain: 0.5, cut: body });
            // shirt and tie, the lapels over them, two gold buttons
            const shirt = poly([[640, 310], [960, 310], [830, 860], [770, 860]]); solid(g, shirt, '#c9cdd6'); A.spray(s, A.fade(0, 300, 0, 620, 0.98, 0.1), { color: '#0a1230', grain: 0.4, cut: shirt });
            const tie = poly([[768, 330], [832, 330], [846, 420], [870, 780], [800, 880], [730, 780], [754, 420]]); solid(g, tie, '#1a2350'); A.spray(s, A.fade(0, 320, 0, 640, 0.95, 0.05), { color: '#04060f', grain: 0.4, cut: tie }); A.spray(s, A.fade(880, 0, 790, 0, 0.7, 0), { color: '#c98a38', grain: 0.7, cut: tie, alpha: 0.5 });
            g.save(); g.beginPath(); body(g); g.clip(); for (const m of [-1, 1]) { const q = (p) => p.map(([x, y]) => [800 + m * x, y]), lap = poly(q([[150, 318], [250, 330], [330, 470], [270, 520], [300, 560], [40, 960], [-6, 960], [30, 850]])); solid(g, lap, '#141d3e'); A.spray(s, A.edge(lap, 40, [m * 0.6, -0.6], 0.8), { color: '#55749c', grain: 0.55, cut: lap }); g.strokeStyle = 'rgba(4,6,16,.9)'; g.lineWidth = 4; g.beginPath(); lap(g); g.stroke(); } g.restore();
            // the upper arms: from the shoulders down, out of the frame at its lower corners
            for (const m of [-1, 1]) { const arm = (q) => Galga.closed(q, [[-396, 486], [-470, 402], [-590, 452], [-690, 560], [-770, 720], [-800, 1000, 1], [-440, 1000, 1], [-412, 820], [-384, 640]].map(([x, y, c]) => [800 - m * x, y, c])); g.save(); g.beginPath(); body(g); g.clip(); solid(g, arm, '#0c1430'); A.spray(s, A.edge(arm, 74, [0, -1], 0.95), { color: '#4a6a96', grain: 0.55, cut: arm }); A.spray(s, A.edge(arm, 46, [-m, 0.1], 0.8), { color: '#40608c', grain: 0.6, cut: arm }); A.spray(s, A.edge(arm, 90, [m, 0.4], 0.85), { color: '#050817', grain: 0.5, cut: arm }); g.strokeStyle = 'rgba(4,6,16,.95)'; g.lineWidth = 5; g.beginPath(); arm(g); g.stroke(); g.restore(); }
            A.spray(s, A.edge(body, 26, [0, -1], 0.9), { color: '#f0c478', grain: 0.5, cut: body });
        });
        // under the hat: the neck goes up into the warm shade of the brim and is lost in it; the collar and the knot stay in the light
        const neck = L(env, 'b32neck', [440, -20, 720, 560], (s, A, g) => {
            g.save(); g.translate(800, 180); g.scale(1.75, 1); g.fillStyle = rad(g, 0, 0, 185, [[0, 'rgba(23,11,16,1)'], [0.62, 'rgba(23,11,16,1)'], [0.82, 'rgba(23,11,16,.55)'], [1, 'rgba(23,11,16,0)']]); g.beginPath(); g.arc(0, -10, 185, 0, 7); g.fill(); g.restore();
            const mass = (q) => Galga.closed(q, [[712, 450], [706, 372], [700, 330], [690, 290], [690, 230], [910, 230], [910, 290], [900, 330], [894, 372], [888, 450]]);
            solid(g, mass, '#170b10'); A.spray(s, A.fade(0, 440, 0, 318, 0.95, 0), { color: '#7a3d20', grain: 0.55, cut: mass }); A.spray(s, A.fade(910, 0, 850, 0, 0.8, 0), { color: '#a8562a', grain: 0.6, cut: mass, alpha: 0.6 }); A.spray(s, A.fade(0, 296, 0, 384, 1, 0), { color: '#170b10', grain: 0.45, cut: mass }); A.spray(s, A.fade(700, 0, 770, 0, 0.8, 0), { color: '#170b10', grain: 0.5, cut: mass });
            const knot = poly([[764, 424], [836, 424], [822, 492], [778, 492]]); solid(g, knot, '#26305e'); A.spray(s, A.fade(840, 0, 780, 0, 0.8, 0), { color: '#d99a48', grain: 0.6, cut: knot, alpha: 0.6 }); g.strokeStyle = '#04060f'; g.lineWidth = 3; g.beginPath(); knot(g); g.stroke();
            for (const m of [-1, 1]) { const wing = poly([[800 + m * 104, 322], [800 + m * 82, 352], [800 + m * 6, 430], [800 + m * 62, 512], [800 + m * 134, 424], [800 + m * 124, 344]]); solid(g, wing, '#d3d2d2'); A.spray(s, A.fade(0, 320, 0, 450, 0.95, 0), { color: '#4a2a2c', grain: 0.5, cut: wing }); A.spray(s, A.edge(wing, 20, [m * 0.7, 0.3], 0.7), { color: m > 0 ? '#f0b468' : '#5a78a4', grain: 0.5, cut: wing }); g.strokeStyle = '#0a0a18'; g.lineWidth = 3.4; g.beginPath(); wing(g); g.stroke(); }
        });
        show(g, bg); g.save(); g.translate(800, 520); rays(g, 0, -200, 20, s * 0.12, '#fff0c0', 0.25 + 0.25 * hit(b, 3)); g.restore();
        show(g, lamps, lean * 0.3); HALO.forEach((a) => { glow(g, 800 + cos(a) * 660 + lean * 0.3, 296 + sin(a) * 330, 210, '#fff0c0', 0.45 + 0.5 * hit(b, 3)); });
        g.save(); g.translate(800, 960); g.scale(1.13 + 0.02 * s, 1.13 + 0.02 * s); g.translate(-800 + lean, -960);
        const sc = 1.13 + 0.02 * s, press = (b % 1) < 0.4 && b < 6 ? 1 : 0, tap = b > 2.6 && b < 3.3 ? sin((b - 2.6) / 0.7 * PI) : 0;
        show(g, coat); Cast.put(g, thing(BRIM, { k: 2.4 }), 800, 128, 1.95, { rot: -0.03 + 0.01 * sin(s * 2) }); show(g, neck);
        // an arm: hand and forearm turn together about the elbow E, so that nothing comes apart. Gives back where the hand's `at` is
        const arm = (n, o, W, E, k, flip, a, b, m, turn, draw) => { const H = armless(n, o), f = flip ? -1 : 1, to = atan2(E[1] - W[1], E[0] - W[0]), rot = to - (flip ? PI - H.dir : H.dir), x = H.cuff[0] * f * k, y = H.cuff[1] * k, hx = W[0] - (x * cos(rot) - y * sin(rot)), hy = W[1] - (x * sin(rot) + y * cos(rot));
            g.save(); g.translate(...E); g.rotate(turn); g.translate(-E[0], -E[1]); Cast.put(g, thing(H.d, { k }), hx, hy, k, { rot, flip }); if (draw) draw(hx, hy, rot); show(g, forearm(env, 'b32' + n, W, E, a, b, m)); g.restore(); const p = hx - E[0], q = hy - E[1]; return [E[0] + p * cos(turn) - q * sin(turn), E[1] + p * sin(turn) + q * cos(turn)]; };
        const [cx, cy] = arm('handCigar', { rings: 4 }, [1296, 706], [1360, 962], 4.9, 1, 92, 122, 1, -0.07 * tap + 0.008 * sin(s * 1.7), (x, y) => { glow(g, x, y, 90, '#ff7a20', 0.8); g.fillStyle = '#ffb050'; g.beginPath(); g.ellipse(x, y, 11, 14, 0.9, 0, 7); g.fill(); }); smoke(g, cx, cy - 12, 470, s, 0.45, 2);
        const [hx, hy] = arm('handPhone', { rings: 4, press }, [372, 690], [304, 936], 5.6, 0, 98, 124, -1, 0.012 * press + 0.014 * sin(s * 2), (x, y, rot) => {
            // what the telephone shows: the track from above, the dogs as sparks on it (the same screen as in C08), level with the glass
            g.save(); g.translate(x, y); g.rotate(rot); g.scale(5.6, 5.6); g.beginPath(); for (const q of armless('handPhone', { rings: 4, press }).d.parts) if (q.n === 'screen') Galga.closed(g, q.p); g.clip(); g.transform(0.30, -0.95, 0.93, 0.37, 0, 0); g.fillStyle = press ? '#1d5f86' : '#0b2a44'; g.fillRect(-40, -40, 80, 80);
            g.strokeStyle = '#a8efff'; g.lineWidth = 0.7; for (const [a, c] of [[8.2, 5.2], [5.6, 2.9]]) { g.beginPath(); g.ellipse(-4.4, 3, a, c, 0, 0, TAU); g.stroke(); } for (let i = 0; i < 6; i++) { const a = -0.2 - i * 0.34 + s * 1.6; g.fillStyle = i ? '#ffc860' : '#ffffff'; g.beginPath(); g.arc(-4.4 + 6.9 * cos(a), 3 + 4.05 * sin(a), 0.75, 0, TAU); g.fill(); }
            g.fillStyle = '#ff4030'; g.beginPath(); g.arc(-8.6, -6, 1.9, 0, TAU); g.fill(); g.restore(); });
        glow(g, hx + 10, hy - 20, 300, press ? '#bfe0ff' : '#5f96d8', 0.4 + 0.3 * press); g.restore(); const tipX = 800 + (cx - 800 + lean) * sc, tipY = 960 + (cy - 960) * sc;   // the lit end, in the frame
        // the ash: it breaks off, turns, comes down on us and fills the eye
        const R = Motion.rng('ash'), u = (b - 2.95) / 2.45; if (u > 0 && u < 1.05) for (let i = 0; i < 70; i++) { const w = clamp(u - 0.16 * R()), q = w * w, x = lerp(tipX, 800 + 900 * (R() - 0.5), q) + 18 * w * sin(w * 9 + i), y = lerp(tipY, 460 + 520 * (R() - 0.5), q) + 90 * sin(w * PI), r = (1.6 + 3.4 * R()) * (1 + 8 * q * R()), a = R() * 6 + w * 5; g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = mix('#4a4854', '#cfc8c4', R()); g.globalAlpha = 0.95 * (1 - 0.5 * q); g.beginPath(); for (let j = 0; j < 7; j++) { const h = j / 7 * TAU, l = r * (0.6 + 0.6 * Deco.hash(i, j, 9)); g[j ? 'lineTo' : 'moveTo'](cos(h) * l * 1.3, sin(h) * l * 0.8); } g.closePath(); g.fill(); if (R() < 0.3 && w < 0.7) { g.fillStyle = '#ff9a40'; g.beginPath(); g.arc(0, 0, r * 0.3, 0, 7); g.fill(); } g.restore(); }
        // her lids: shut on the first frames, a blink when the ash arrives, another, half open
        const lid = max(0.8 * (1 - seg(b, 0, 0.5)), b > 5.2 ? 1 - abs(b - 5.5) / 0.32 : 0, b > 6.2 ? 0.9 - abs(b - 6.45) / 0.3 : 0, b > 5.8 ? 0.2 : 0);
        if (lid > 0) for (const m of [-1, 1]) { g.save(); g.translate(800, 450); g.scale(1, m); const y = lerp(-600, 30, smooth(0, 1, lid)), sag = 300 * (1 - 0.85 * lid); g.shadowColor = '#0a0406'; g.shadowBlur = 70 * env.k; g.fillStyle = '#0a0406'; g.beginPath(); g.moveTo(-1000, -900); g.lineTo(-1000, y - 60); g.quadraticCurveTo(0, y + sag, 1000, y - 60); g.lineTo(1000, -900); g.fill(); g.shadowBlur = 0; g.globalAlpha = 0.5; g.fillStyle = lin(g, 0, y - 260, 0, y + sag * 0.5, [[0, 'rgba(90,38,22,0)'], [0.9, 'rgba(120,52,28,.9)'], [1, 'rgba(30,10,8,0)']]); g.beginPath(); g.moveTo(-1000, y - 360); g.lineTo(-1000, y - 90); g.quadraticCurveTo(0, y + sag - 40, 1000, y - 90); g.lineTo(1000, y - 360); g.fill(); g.restore(); }
        paper(g, env);
    });

    // ==== B33 · the wall of cages ==============================================================
    // the dark behind › in each cell its light, a dog in a jacket, its bars › the frame of the wall. The camera goes back.
    // On a beat she turns her head, and the turn runs outwards from her, cage by cage, in half a beat; two beats later, back the same way.
    // A turn is drawings at 1/12 s: 0 to the right · 1 lowered, foreshortened · 2 towards us · 3 as 1, to the left · 4 to the left
    const CW = 300, CH = 262, KIN = [['stand', 3, 'brindle'], ['sit', 2, 'black'], ['proud', 5, 'fawn'], ['sit', 4, 'blue'], ['stand', 6, 'red'], ['sit', 3, 'fawn'], ['proud', 2, 'blue'], ['stand', 5, 'black'], ['sit', 1, undefined], ['proud', 4, 'brindle']];
    const heads = {}, NECK = [[0, 0], [3, 7], [5, 10], [3, 7], [0, 0]], HEAD = (p, n) => heads[p + n] ?? (heads[p + n] = (() => {
        const o = Galga.D[p]({ neck: NECK[n] }).face.o, up = p === 'proud' ? 0.1 : -0.12; if (n === 0) return { d: Galga.D[p]() };
        const head = n === 1 ? { rot: (o.rot ?? 0) + 0.26 } : n === 2 ? { k: 0.24, x: o.x + 3, y: o.y + 6, rot: 0.9 } : { flip: 1, x: o.x + (n === 3 ? 13 : 17), y: o.y - 1, rot: up - (n === 3 ? 0.18 : 0) }, d = Galga.D[p]({ neck: NECK[n], head });
        if (n === 1 || n === 3) {   // half way round: the head shorter, the same height
            const x0 = d.face.o.x, q = 0.7, f = (r) => [x0 + (r[0] - x0) * q, ...r.slice(1)], P = d.face.P, W = /^(earFar|jaw|skull|ear)$/;
            d.parts = d.parts.map((r) => (W.test(r.n) ? { ...r, p: r.p.map(f), soft: r.soft?.map(f), bumps: r.bumps?.map((v) => [x0 + (v[0] - x0) * q, v[1], v[2] * q, ...v.slice(3)]) } : r)); d.cap = d.cap?.map((r) => r.map(f)); const jaw = d.face.jaw; d.face = { ...d.face, P: (r) => P(r).map(f), jaw: (r) => jaw(r).map(f), eye: f(d.face.eye) }; if (d.nose) d.nose = f(d.nose);
        }
        return { d, at: [o.x, o.y] };
    })());
    const faces = {}, FRONTAL = (coat) => faces[coat] ?? (faces[coat] = (() => { const d = Galga.D.face({ coat, muzzle: 1, ears: 'back', far: 1 }), parts = d.parts.filter((q) => !/neck|throat/.test(q.n)); return { ...d, name: 'frontal' + (coat ?? ''), parts }; })());   // the head alone, towards us
    // the drawing of a turn at `beats` after it began
    const TURNING = (v) => (v < 0 ? 0 : min(4, 1 + floor(v * BT * 12 + 1e-6)));
    Film.add('B33', (g, s, sh, env) => {
        const b = beatOf(sh), z = lerp(2.3, 0.62, smooth(0, 1, seg(b, 0.2, 7.6)) * 0.9 + 0.1 * seg(b, 0, 8)), f = (b % 1), nod = exp(-f * 7);
        const back0 = L(env, 'cell', [0, 0, CW, CH], (s, A, g) => { g.fillStyle = '#0a1230'; g.fillRect(0, 0, CW, CH); A.spray(s, A.pool(150, 60, 190, { a0: 1 }), { color: '#b97a34', grain: 0.6 }); A.spray(s, A.pool(150, 30, 90, { a0: 0.9 }), { color: '#ffe0a0', grain: 0.5 }); g.fillStyle = lin(g, 0, 214, 0, CH, [[0, '#6a4526'], [1, '#1c1420']]); g.fillRect(0, 214, CW, 50); g.fillStyle = '#fff4d0'; g.beginPath(); g.ellipse(150, 16, 20, 9, 0, 0, 7); g.fill(); g.fillStyle = '#0a0d1c'; g.beginPath(); g.moveTo(122, 14); g.lineTo(178, 14); g.lineTo(164, 0); g.lineTo(136, 0); g.fill(); }, 1.4);
        const front = L(env, 'cellf', [0, 0, CW, CH], (s, A, g) => { for (let i = 1; i < 7; i++) { const x = i * CW / 7; g.fillStyle = lin(g, x - 2.6, 0, x + 2.6, 0, [[0, '#05070f'], [0.35, '#8fa6bc'], [0.55, '#ffffff'], [0.7, '#7a5a3a'], [1, '#05070f']]); g.fillRect(x - 2.4, 8, 4.8, CH - 18); } g.fillStyle = lin(g, 0, 196, 0, 203, [[0, '#dfe8ee'], [0.5, '#2a3a5a'], [1, '#05070f']]); g.fillRect(0, 196, CW, 6);
            const fr = (x, y, w, h) => { g.fillStyle = '#101c40'; g.fillRect(x, y, w, h); }; fr(0, 0, CW, 9); fr(0, CH - 13, CW, 13); fr(0, 0, 9, CH); fr(CW - 9, 0, 9, CH); g.fillStyle = '#e6ab41'; g.fillRect(0, CH - 11, CW, 2.6); g.fillStyle = '#5f86a8'; g.fillRect(0, 0, CW, 2); g.fillRect(0, 0, 2, CH); for (const [x, y] of [[5, 5], [CW - 5, 5], [5, CH - 6], [CW - 5, CH - 6]]) { g.fillStyle = '#d9c8a0'; g.beginPath(); g.arc(x, y, 2, 0, 7); g.fill(); } }, 1.4);
        g.fillStyle = '#060a1a'; g.fillRect(0, 0, 1600, 900);
        cam(g, 0, 0, z, 0.0, (g) => { g.translate(-CW / 2 + 16 * sin(s * 0.8), -CH / 2 + 40 * s - 60);
            const nx = Math.ceil(800 / z / CW) + 1, ny = Math.ceil(450 / z / CH) + 1;
            for (let j = -ny - 1; j <= ny; j++) for (let i = -nx; i <= nx; i++) {
                const q = i === 0 && j === 0 ? 8 : (((i * 3 + j * 7 + 400) % 10) + 10) % 10, [pose, num, coat] = KIN[q === 8 && (i || j) ? 1 : q], x = i * CW, y = j * CH; if (x * z > 1000 || y * z > 640) continue;
                g.save(); g.translate(x, y); show(g, back0); const lag = min(0.5, 0.17 * hypot(i, j)), turn = b < 3 ? TURNING(b - 1 - lag) : 4 - TURNING(b - 3 - lag), H = HEAD(pose, turn), S = thing({ ...H.d, name: pose + turn }, { number: num, coat, muzzle: 1, k: 1.7 });
                g.beginPath(); g.rect(0, 0, CW, CH); g.clip(); Cast.shadow(g, S, 146, 246, 0.86, { lay: 0.1, lean: -0.3, alpha: 0.6 }); Cast.put(g, S, 142, 246, 0.88, { sy: 1 - 0.03 * nod }); if (turn === 2) { const dye = { red: '#bd7647', fawn: '#dcae78' }[coat], F = thing(FRONTAL(dye ? undefined : coat), { k: 0.6 }); /* red and fawn: a hood like hers, dyed as in profile */ Cast.put(g, F, 142 + (H.at[0] + 8 - S.at[0]) * 0.88, 246 + (H.at[1] - 14 - S.at[1]) * 0.88 + 0.22 * 0.9 * (F.at[1] - 0), 0.22, { sy: 0.9, ...(dye ? { mul: [dye, 1] } : {}) }); } show(g, front); g.restore();
            } });
        g.save(); g.fillStyle = rad(g, 800, 450, 1000, [[0, 'rgba(4,7,20,0)'], [0.6, 'rgba(4,7,20,.12)'], [1, 'rgba(4,7,20,.8)']]); g.fillRect(0, 0, 1600, 900); g.restore(); paper(g, env);
    });

    // ==== THE TURN ================================================================================
    // ==== B36 · the drink ======================================================================
    // One world and a camera that follows the liquid. From the back: the stadium, blurred › the panelled wall
    // under the ledge › the hare on its rail, the motor, its cables, the open box › the ledge of wood › the
    // puddle › the glass › the fist › the stream in front of the wall › steam, sparks
    const SPILL = [[1072, 572], [1150, 577], [1240, 574], [1322, 580], [1362, 592]], CABLE = [[1468, 1158], [1520, 1196], [1580, 1206], [1640, 1186], [1692, 1176]], DOME = [[1364, 1034], [1392, 1052], [1426, 1086], [1452, 1126], [1468, 1158]];
    const MOTOR = { name: 'motor', box: [-210, -190, 420, 250], at: [0, 0], cell: 1.1, mats: { shell: '#8fa3b8', deep: '#1b2446' }, parts: [
        { n: 'foot', mat: 'steel', p: [[-180, 30, 1], [170, 30, 1], [186, 50, 1], [-196, 50, 1]], flat: 0.1 }, { n: 'neck', mat: 'deep', p: [[-150, 6, 1], [146, 6, 1], [160, 34, 1], [-168, 34, 1]], flat: 0.1 },
        { n: 'shell', mat: 'chrome', p: [[-176, 12], [-182, -30], [-164, -80], [-124, -118], [-66, -140], [0, -146], [60, -136], [112, -110], [146, -72], [162, -28], [164, 12]], flat: 0.1 },
        { n: 'band', mat: 'gold', p: [[-180, -8, 1], [163, -8, 1], [165, 14, 1], [-178, 14, 1]], flat: 0.2 }, { n: 'cap', mat: 'gold', p: [[-46, -138], [-40, -160], [-16, -172], [14, -172], [38, -160], [44, -136], [0, -132]], flat: 0.1 } ],
        marks: [...[0, 1, 2, 3, 4, 5].map((i) => ({ fill: [[-120 + i * 24, -86 + abs(i - 2.5) * 5, 1], [-108 + i * 24, -88 + abs(i - 2.5) * 5, 1], [-112 + i * 24, -26, 1], [-124 + i * 24, -26, 1]], c: '#05060f', a: 0.92 })), ...[0, 1, 2, 3, 4, 5].map((i) => ({ line: [[-107 + i * 24, -86 + abs(i - 2.5) * 5], [-109 + i * 24, -56], [-111 + i * 24, -27]], w: 2, c: 'light', a: 0.8 })), { dot: [92, -58, 17], c: '#0a1024' }, { dot: [92, -58, 13], c: '#c8161d' }, { dot: [88, -62, 4], c: 'light', a: 0.9 }, ...[-160, -90, -20, 50, 120].map((x) => ({ dot: [x, 3, 3.4], c: '#3a2210' }))] };
    // liquid along a line, as far as u: [x, y] points, w its width; a full, round front
    function juice(g, pts, u, w, t, o = {}) {
        if (u <= 0) return null; const P = Galga.open(pts, 12), n = max(2, Math.round((P.length - 1) * min(1, u))), q = P.slice(0, n + 1), e = q[q.length - 1], W = (i) => w * (0.82 + 0.26 * sin(i * 0.55 + 1) + 0.1 * sin(i * 0.33 - t * 7)) * (o.taper ? 1 - 0.45 * i / P.length : 1), fl = o.flat ?? 1;
        const side = (m, k) => q.map((p, i) => { const a = q[max(0, i - 1)], b = q[min(q.length - 1, i + 1)], d = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / d * W(i) * m * k, p[1] + (b[0] - a[0]) / d * W(i) * m * k * fl]; });
        const body = (k, dx, dy, c) => { g.fillStyle = c; g.beginPath(); poly([...side(-1, k), ...side(1, k).reverse()])(g); g.fill(); g.beginPath(); g.ellipse(e[0] + dx, e[1] + dy, W(n) * k * 1.25, W(n) * k * 1.25 * (fl < 1 ? fl * 1.2 : 1), 0, 0, 7); g.fill(); };
        body(1.14, 0, 1.5, '#6a1f08'); body(1, 0, 0, '#e8641c'); g.save(); g.translate(-w * 0.1, -w * 0.22 * fl); body(0.6, 0, 0, '#ff9338'); g.translate(-w * 0.06, -w * 0.18 * fl); body(0.22, 0, 0, '#ffe0a0'); g.restore(); return e;
    }
    function zap(g, x0, y0, x1, y1, seed, w) { g.beginPath(); g.moveTo(x0, y0); for (let i = 1; i < 7; i++) { const v = i / 7, d = hypot(x1 - x0, y1 - y0) * 0.22; g.lineTo(lerp(x0, x1, v) + (Deco.hash(i, seed, 1) - 0.5) * d, lerp(y0, y1, v) + (Deco.hash(i, seed, 2) - 0.5) * d); } g.lineTo(x1, y1); g.lineJoin = 'round'; g.strokeStyle = 'rgba(110,170,255,.7)'; g.lineWidth = w * 3; g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = w; g.stroke(); }
    Film.add('B36', (g, s, sh, env) => {
        const b = beatOf(sh), K = (v) => Motion.keys(v, b);
        const cx = K([[0, 690], [2.1, 720], [3.4, 1170], [4.3, 1330], [5.1, 1420], [6.6, 1600], [9, 1640]]), cy = K([[0, 372], [2.1, 392], [3.4, 560], [4.3, 930], [5.1, 1060], [6.6, 1120], [9, 1110]]), z = K([[0, 1.12], [2.1, 1.12], [3.4, 1.3], [4.3, 1.3], [5.1, 1.45], [6.6, 1.5], [9, 1.62]]);
        const shock = b >= 1 ? exp(-(b - 1) * 5) * sin((b - 1) * 34) * 13 : 0;
        const wall = L(env, 'b36wall', [-260, 560, 2580, 1000], (s, A, g) => {
            g.fillStyle = '#0c1737'; g.fillRect(-260, 560, 2580, 1000); for (let i = -2; i < 8; i++) { const x = 330 + i * 260; g.fillStyle = lin(g, x, 0, x + 40, 0, [[0, '#070c22'], [0.45, '#2c5680'], [0.7, '#6f95b2'], [1, '#070c22']]); g.fillRect(x, 700, 40, 640); const c = [x + 150, 1190], box = [x + 30, 900, 240, 300];
                for (let j = 0; j < 11; j++) { const a0 = PI + 0.08 + j * (PI - 0.16) / 11, a1 = a0 + 0.17, r = j % 2 ? 118 : 146, p = poly([[c[0] + cos(a0) * 50, c[1] + sin(a0) * 50], [c[0] + cos(a0) * r, c[1] + sin(a0) * r], [c[0] + cos(a1) * r, c[1] + sin(a1) * r], [c[0] + cos(a1) * 50, c[1] + sin(a1) * 50]]); g.fillStyle = rad(g, ...c, 150, [[0.3, 'rgba(214,150,60,.75)'], [1, 'rgba(70,100,140,.3)']]); g.beginPath(); p(g); g.fill(); } g.fillStyle = '#a86f2c'; g.beginPath(); g.arc(...c, 38, PI, 0); g.fill(); }
            A.spray(s, A.fade(0, 660, 0, 860, 0.95, 0), { color: '#040714', grain: 0.5 }); for (const [y, h, c] of [[1204, 9, '#ffe2a0'], [1222, 5, '#c78a37']]) { g.fillStyle = c; g.fillRect(-260, y, 2580, h); }
            g.fillStyle = lin(g, 0, 1240, 0, 1560, [[0, '#080c1e'], [0.2, '#5a4038'], [1, '#d3a86e']]); g.fillRect(-260, 1240, 2580, 320); const R = Motion.rng('b36sand'); for (let i = 0; i < 2600; i++) { const y = 1262 + 290 * R(), r = 0.6 + 2 * R() * (y - 1240) / 300; g.fillStyle = R() < 0.5 ? 'rgba(40,20,24,.5)' : 'rgba(255,236,196,.45)'; g.beginPath(); g.arc(-260 + 2580 * R(), y, r, 0, 7); g.fill(); }
            A.spray(s, A.pool(1580, 1090, 560, { ry: 330, a0: 0.55 }), { color: '#4d7ca4', grain: 0.6 });
            Deco.tube(A, s, Array.from({ length: 64 }, (_, i) => [-280 + i * 42, 1290, 17]), { wave: 0.01 });
            // the open box with its copper terminals
            g.fillStyle = '#05070f'; g.fillRect(1668, 1106, 132, 128); g.fillStyle = lin(g, 1660, 0, 1810, 0, [[0, '#8fa6bc'], [0.4, '#24365e'], [1, '#0a1230']]); g.lineWidth = 9; g.strokeStyle = g.fillStyle; g.strokeRect(1668, 1106, 132, 128); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const x = 1694 + i * 38, y = 1140 + j * 54; g.fillStyle = '#5b2a12'; g.fillRect(x - 12, y - 14, 24, 28); g.fillStyle = rad(g, x + 3, y - 4, 13, [[0, '#ffd9a0'], [0.5, '#c9702c'], [1, '#4a1c0c']]); g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.strokeStyle = '#2a0f08'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 6, y - 5); g.lineTo(x + 6, y + 5); g.stroke(); }
        }, 1.5);
        const ledge = L(env, 'b36ledge', [-220, 520, 2560, 200], (s, A, g) => {
            A.per(s, [-220, 536, 2560, 60], (x, y, o, ix, iy) => { const v = (y - 536) / 60, n = noise(x * 0.006 + 2 * noise(x * 0.002, y * 0.03, 4), y * 0.34, 3), f = noise(x * 0.03, y * 1.2, 8); let t = 0.34 + 0.3 * v + 0.34 * (n - 0.5) + 0.16 * (f - 0.5) + 0.32 * exp(-(((x - 760) / 520) ** 2)) * (0.4 + v); Deco.TAN(clamp(t), o); return 1; }, 5);
            g.fillStyle = lin(g, 0, 594, 0, 676, [[0, '#ffe2b0'], [0.05, '#b8672c'], [0.2, '#5c2812'], [0.75, '#2c100c'], [1, '#0d0610']]); g.fillRect(-220, 594, 2560, 82); g.fillStyle = lin(g, 0, 676, 0, 694, [[0, '#ffe9b0'], [0.4, '#c78a37'], [1, '#4a2410']]); g.fillRect(-220, 676, 2560, 17); g.fillStyle = 'rgba(3,5,14,.65)'; g.fillRect(-220, 693, 2560, 27);
        }, 1.5);
        g.fillStyle = '#060a1a'; g.fillRect(0, 0, 1600, 900); cam(g, 800 + (cx - 700) * 0.2, 510 + clamp((cy - 392) * 0.3, 0, 60), 1.34, 0, (g) => show(g, night(env))); dark(g, 0.38, '#0a1230');
        cam(g, cx, cy + shock * 0.5, z, 0, (g) => {
            show(g, bar(env, '36', 470, 26), 0, 0); g.save(); g.translate(1640, 0); show(g, bar(env, '36', 470, 26)); g.restore();
            show(g, wall); const H = call('hareSide', { k: 1.7 }); Cast.put(g, H, 1960, 1284, 1.15);
            // cables, the motor
            for (const [dy, c] of [[26, '#141a30'], [13, '#1c1420'], [0, '#22283e']]) { const p = CABLE.map(([x, y], i) => [x - 30 + dy, y + dy * (i === 4 ? 1.4 : 0.8)]); g.lineCap = 'round'; const q = Galga.open(p, 8), run = (o) => { g.beginPath(); q.forEach((e, i) => (i ? g.lineTo(e[0], e[1] + o) : g.moveTo(e[0], e[1] + o))); g.stroke(); }; g.strokeStyle = '#04050c'; g.lineWidth = 21; run(0); g.strokeStyle = c; g.lineWidth = 17; run(0); g.strokeStyle = 'rgba(150,185,220,.65)'; g.lineWidth = 3; run(-5); g.setLineDash([3, 7]); g.strokeStyle = 'rgba(214,150,60,.6)'; g.lineWidth = 15; run(0); g.setLineDash([]); }
            const M = thing(MOTOR, { k: 2 }), hum = 0.8 * sin(s * 70); Cast.put(g, M, 1330, 1212 + hum, 1.1);
            juice(g, DOME, seg(b, 4.15, 5), 11, s); juice(g, CABLE, seg(b, 4.95, 6.5), 9, s);
            g.save(); g.translate(0, shock); show(g, ledge);
            // the glass: jumps, lands on the edge of its foot, goes over, rolls to rest
            const jump = b > 1 && b < 1.62 ? sin((b - 1) / 0.62 * PI) : 0, th = b < 1.62 ? -0.1 * jump : b < 2.35 ? lerp(0, 1.62, inn(seg(b, 1.55, 2.35))) : 1.62 - 0.09 * exp(-(b - 2.35) * 4) * abs(cos((b - 2.35) * 9)), k = 1.55, pv = [806 + 34 * k, 574], X = pv[0] - 34 * k * cos(th), Y = pv[1] - 34 * k * sin(th) - 74 * jump;
            g.save(); g.globalAlpha = 0.55; g.fillStyle = '#14060a'; g.beginPath(); g.ellipse(lerp(806, 960, seg(b, 1.7, 2.35)) - 30, 578, lerp(70, 210, seg(b, 1.7, 2.35)) * (1 - 0.3 * jump), 9, 0, 0, 7); g.fill(); g.restore();
            const full = th < 0.7 ? 0.8 : th < 1.45 ? 0.4 : 0, G = call('drink', { k: 2.4, pose: { full } });
            juice(g, SPILL, 0.62 * out(seg(b, 1.98, 2.7)) + 0.38 * seg(b, 2.5, 3.45), 23, s, { flat: 0.55 });
            Cast.put(g, G, X, Y, k, { rot: th }); if (full === 0) { g.save(); g.globalAlpha = 0.9 - 0.4 * seg(b, 2.4, 4); g.fillStyle = '#ee6a18'; g.beginPath(); g.ellipse(1098, 566, 54, 14, 0.05, 0, 7); g.fill(); g.fillStyle = '#ffb65a'; g.beginPath(); g.ellipse(1098, 560, 38, 4.5, 0.05, 0, 7); g.fill(); g.restore(); }
            // what flies out of it when it falls: drops, ice, the slice of orange
            for (let i = 0; i < 26; i++) { const h = (q) => Deco.hash(i, q, 36), u = (b - 2.02 - 0.4 * h(1)) * BT; if (u < 0 || u > 0.7) continue; const x = 1092 + 40 * h(2) + (180 + 620 * h(3)) * u, y = 530 + 36 * h(4) - (120 + 330 * h(5)) * u + 1500 * u * u, r = 3 + 8 * h(6) ** 2; if (y > 590) continue; g.fillStyle = '#7a2608'; g.beginPath(); g.arc(x, y + 1, r + 1.4, 0, 7); g.fill(); g.fillStyle = '#f0751c'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#ffe2a8'; g.beginPath(); g.arc(x + r * 0.3, y - r * 0.35, r * 0.3, 0, 7); g.fill(); }
            for (let i = 0; i < 3; i++) { const u = out(seg(b, 2.1 + i * 0.12, 3.5 + i * 0.2)); if (u <= 0) continue; at(g, 1060 + (110 + 62 * i) * u, 566 + i * 7 - 60 * sin(min(1, u * 2.4) * PI) * (u < 0.42), 1, 0.4 + i + 3 * u, (g) => { g.fillStyle = 'rgba(255,214,160,.85)'; g.fillRect(-15, -14, 30, 28); g.fillStyle = 'rgba(255,250,236,.95)'; g.fillRect(-15, -14, 30, 6); g.fillRect(-15, -14, 5, 28); g.fillStyle = 'rgba(200,90,30,.45)'; g.fillRect(4, 4, 11, 10); }); }
            // the fist
            const lift = b < 1 ? (b < 0.55 ? out(seg(b, -0.2, 0.55)) : 1 - inn(seg(b, 0.55, 1))) : 0, gone = inn(seg(b, 3, 4)), F = call('handFist', { k: 6, pose: { rings: 4 } }); if (gone < 1) { g.save(); g.globalAlpha = 0.6 * (1 - lift * 0.8); g.fillStyle = '#10050a'; g.beginPath(); g.ellipse(400, 584, 190, 11, 0, 0, 7); g.fill(); g.restore(); Cast.put(g, F, 410 - 500 * gone, 580 - 330 * lift - 60 * gone, 5.6, { rot: -0.32 * lift }); }
            if (b >= 1 && b < 1.7) { const q = 1 - seg(b, 1, 1.7); g.save(); g.lineCap = 'round'; g.strokeStyle = '#ffe6ad'; for (let i = 0; i < 7; i++) { const a = -PI * (0.02 + i * 0.1), l = 170 + 170 * (1 - q); g.globalAlpha = q; g.lineWidth = 10 * q; g.beginPath(); g.moveTo(450 + cos(a) * l, 560 + sin(a) * l * 0.8); g.lineTo(450 + cos(a) * (l + 80), 560 + sin(a) * (l + 80) * 0.8); g.stroke(); } g.restore(); }
            g.restore();
            // over the edge and down: first a tongue, then a stream that thins and breaks into drops
            const fall = seg(b, 3.35, 4.15); if (fall > 0) { const y1 = lerp(604, 1034, inn(fall) * 0.6 + fall * 0.4), n = 16, L0 = [], R0 = []; for (let i = 0; i <= n; i++) { const v = i / n, y = lerp(596, y1, v), w = (13 - 6 * v + 2.6 * sin(v * 11 - s * 26)) * (1 - 0.35 * seg(b, 6, 9)), x = 1364 + 2 * sin(v * 6 - s * 12); L0.push([x - w, y]); R0.push([x + w, y]); } const P = (dx, m) => poly([...L0.map(([x, y], i) => [lerp(R0[i][0], x, m) + dx, y]), ...R0.map(([x, y]) => [x + dx, y]).reverse()]); solid(g, poly([...L0.map(([x, y]) => [x - 2.4, y]), ...R0.map(([x, y]) => [x + 2.4, y]).reverse()]), '#6a1f08'); solid(g, P(0, 1), '#ec6a1a'); solid(g, P(-2, 0.45), '#ff9d40'); solid(g, P(-3, 0.14), '#ffe6b0'); g.fillStyle = '#ec6a1a'; g.beginPath(); g.arc(1364, y1, 13, 0, 7); g.fill(); g.fillStyle = '#ffe6b0'; g.beginPath(); g.arc(1368, y1 - 4, 3.4, 0, 7); g.fill(); }
            if (b > 4.1) for (let i = 0; i < 22; i++) { const h = (q) => Deco.hash(i, q, 41), T = 0.42, u = ((s * 1 + h(1) * T) % T), a = -PI * (0.12 + 0.76 * h(2)), v = 140 + 260 * h(3), x = 1364 + cos(a) * v * u, y = 1030 + sin(a) * v * u + 900 * u * u, r = 2 + 4 * h(4); g.globalAlpha = 1 - u / T; g.fillStyle = h(5) < 0.3 ? '#ffd9a0' : '#ee6a18'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.globalAlpha = 1;
            // it hisses on the hot steel, and then it gets to the copper
            if (b > 4.2) { g.save(); g.globalCompositeOperation = 'screen'; for (let i = 0; i < 26; i++) { const h = (q) => Deco.hash(i, q, 52), T = 1.1, u = ((s * 1.15 + h(1) * T) % T) / T, x = lerp(1370, b > 6.4 && i % 2 ? 1735 : 1450, h(2)) + 50 * sin(u * 4 + i), y = 1050 + 60 * h(3) - 330 * u, r = 26 + 130 * u; g.globalAlpha = 0.42 * sin(u * PI) * seg(b, 4.2, 5); g.fillStyle = rad(g, x, y, r, [[0, 'rgba(214,226,240,.8)'], [1, 'rgba(150,180,215,0)']]); g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); }
            const e = b - 6.45; if (e > 0) { const n = floor(s * 24 / 2), on = Deco.hash(n, 1, 7) < 0.78 || e < 0.5, pw = on ? 0.6 + 0.4 * Deco.hash(n, 2, 7) : 0.15; glow(g, 1732, 1168, 520, '#4f8dff', 0.8 * pw); glow(g, 1732, 1168, 230, '#fff2d0', pw); if (on) for (let i = 0; i < 4; i++) zap(g, 1694 + 38 * floor(3 * Deco.hash(n, i, 3)), 1140 + 54 * (i % 2), 1694 + 38 * floor(3 * Deco.hash(n, i, 4)) + 60 * (Deco.hash(n, i, 5) - 0.5), 1120 + 120 * Deco.hash(n, i, 6), n * 7 + i, 4); if (on) Deco.glint(g, 1732 + 60 * (Deco.hash(n, 9, 1) - 0.5), 1165, 300 * pw, 1, n);
                g.save(); g.globalCompositeOperation = 'screen'; g.lineCap = 'round'; for (let i = 0; i < 90; i++) { const h = (q) => Deco.hash(i, q, 77), T = 0.75, u = (s + h(1) * T) % T; if ((s - u) < 6.45 * BT) continue; const a = -PI * (0.04 + 0.92 * h(2)), v = 240 + 620 * h(3) ** 2, f = (u) => [1730 + cos(a) * v * u, 1160 + sin(a) * v * u + 760 * u * u], p = f(u), q = f(max(0, u - 0.035)); g.globalAlpha = 1 - u / T; g.strokeStyle = ['#ffffff', '#ffd98a', '#ff9d3a'][i % 3]; g.lineWidth = 2 + 3 * h(5); g.beginPath(); g.moveTo(...q); g.lineTo(...p); g.stroke(); } g.restore(); }
        });
        paper(g, env);
    });

    // ==== B37 · the jacket changes its owner =====================================================
    // a plain dark wall › one pool of light › her › the puppy › the red cloth › the two hands. Nothing else
    Film.add('B37', (g, s, sh, env) => {
        const b = beatOf(sh), K = 2.5, X = 520, Y = 806, PX = 1130, PY = 818, PK = 2.9;
        const bg = L(env, 'b37bg', FULL, (s, A, g) => { g.fillStyle = '#080d22'; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(860, 420, 860, { a0: 0.85 }), { color: '#1d3a68', grain: 0.6 }); g.fillStyle = lin(g, 0, 676, 0, 948, [[0, '#0a1028'], [1, '#070a18']]); g.fillRect(-48, 676, 1696, 280); A.spray(s, A.fade(0, 676, 0, 640, 0.7, 0), { color: '#050817', grain: 0.5 }); A.spray(s, A.pool(850, 818, 800, { ry: 116, p: 0.6 }), { color: '#c99a5c', grain: 0.5 }); A.spray(s, A.pool(850, 812, 600, { ry: 78, p: 0.8, a0: 0.85 }), { color: '#fff0c8', grain: 0.35 }); });
        cam(g, 800 + 40 * ss(b, 3.4, 6), 450 + 24 * ss(b, 3.4, 6), 1 + 0.09 * ss(b, 3.4, 7), 0, (g) => {
            show(g, bg); beam(g, env, 860, -330, PI / 2 - 0.06, 5.4, 0.42); beam(g, env, 860, -330, PI / 2 + 0.06, -5.4, 0.42);
            // her: she lets it be done, then follows the cloth down with her eyes
            const off = b >= 1, rot = b < 1.5 ? 0.12 : b < 3 ? 0.24 : b < 4.2 ? 0.44 : 0.62, S = call('stand', { ...(off ? {} : { number: 1 }), muzzle: 1, k: 2.7, head: { rot, ear: b > 4 ? 'back' : 'half' } }); Cast.shadow(g, S, X, Y, K, { lay: 0.12, lean: -0.5, alpha: 0.75 }); Cast.put(g, S, X, Y + 4 * sin(min(1, max(0, b - 1)) * PI), K);
            // the puppy: bare, then under it
            const on = b >= 4, w = floor(s * 12), P = call(on && b > 4.4 ? ['pupWag1', 'pupStand', 'pupWag2', 'pupStand'][w % 4] : 'pupStand', { ...(on ? { number: 1 } : {}), k: 3.2, head: b >= 5.5 ? { flip: 1, x: 96, y: 10, rot: 0.3 } : { rot: b < 2.4 ? -0.22 : b < 4 ? -0.34 : 0.12 } }), sq = on ? exp(-(b - 4) * 3.4) * cos((b - 4) * 10) : 0; Cast.shadow(g, P, PX, PY, PK, { lay: 0.12, lean: -0.5, alpha: 0.75 }); Cast.put(g, P, PX, PY - (b > 5.5 ? 16 * max(0, sin((b % 1) * 2 * PI)) : 0), PK, { sy: 1 - 0.09 * sq, sx: 1 + 0.05 * sq });
            // the cloth and the hands: off her back, over in an arc, down
            // Two drawings between the jacket on her and the cloth held up, and two between the cloth and the jacket on the puppy
            const land = 4 - 2 * STEP, lift = smooth(0, 1, seg(b, 1.35, 1.95)), go = smooth(0, 1, seg(b, 1.6, 3.1)), dn = smooth(0, 1, seg(b, 2.95, land)), x = lerp(X + 76, PX - 30, go), y = lerp(lerp(Y - 380, Y - 610, lift) - 50 * sin(go * PI), PY - 292, dn), sway = 0.1 * sin(b * 2.6) * (1 - dn) * seg(b, 1.4, 1.9);
            const kind = b < 2.5 ? 'dog' : 'pup', t = b < 1 ? 0 : b < 1 + 2 * STEP ? [0.35, 0.7][floor((b - 1) / STEP)] ?? 0.7 : b < land ? 1 : b < 4 ? [0.55, 0.2][floor((b - land) / STEP)] ?? 0.2 : 0, come = 1 - out(seg(b, -0.25, 0.75)), leave = inn(seg(b, 4.15, 5.3)), J = CLOTH(kind, t), H = call('handJacket', { k: 4 }), up = -560 * come - 640 * leave, k = 2.3 + 0.25 * dn, ky = k * (1 - 0.12 * dn);
            if (b >= 1 && b < 4) { g.save(); g.translate(x, y); g.rotate(sway); Cast.put(g, thing(J, { k: 3 }), 0, 0, k, { sy: ky / k }); g.restore(); }
            if (b >= land && b < 4) { g.save(); g.beginPath(); g.rect(PX + 10, PY - 420, 240, 194); g.clip(); Cast.put(g, P, PX, PY, PK); g.restore(); }   // its head comes out of the collar
            if (leave < 1) J.corners.forEach(([u, v], i) => { const m = i ? 1 : -1, c = cos(sway), q = sin(sway), lx = u * k, ly = (v + 80) * ky; Cast.put(g, H, x + lx * c - ly * q + m * 50 * leave, y + lx * q + ly * c + 8 + up, 3.6, { flip: m > 0, rot: m * -(0.28 + 0.44 * go) }); });
        });
        paper(g, env);
    });

    // ==== the starting box from the front (B38, B40, and small in her eye in B39) ==================
    // o: far 0..1 (how deep in the box the puppy stands), gate 0..1 (down), door 0..1 (the light at the back), pup: options of its face
    // back door › walls and floor › the hand that pushes › the puppy: chest, face, the cloth over them › the gate › the frame with the plate
    const mir = (p) => p.map(([x, y, ...r]) => [-x, y, ...r]), both = (p, o) => [{ ...p, ...o, p: p.p }, { ...p, ...o, p: mir(p.p), bumps: p.bumps?.map(([x, y, a, b, t, h]) => [-x, y, a, b, -t, h]) }];
    // the puppy from the front, sitting inside the jacket of its mother. In the units of `pupFace` (chin at y = 106, ground at 300)
    const PUPLOW = { name: 'pupLow', box: [-150, 90, 300, 222], at: [0, 300], cell: 0.7, parts: [
        { n: 'back', mat: '#8a0f18', p: [[-50, 138], [50, 138], [96, 194], [116, 256], [122, 298], [0, 304], [-122, 298], [-116, 256], [-96, 194]], flat: 0.2 },
        { n: 'chest', mat: 'coat', p: [[-36, 134], [36, 134], [54, 166], [50, 220], [42, 262], [-42, 262], [-50, 220], [-54, 166]], flat: 0.1, bumps: [[0, 170, 9, 50, 0, -2], [-22, 176, 12, 36, 0.1, 2.4], [22, 176, 12, 36, -0.1, 2.4]] },
        ...both({ n: 'leg', mat: 'coat', p: [[8, 214], [34, 210], [38, 250], [36, 282], [42, 296], [36, 303], [20, 305], [8, 301], [7, 288], [10, 262]], flat: 0.05, soft: [[22, 214, 16]], bumps: [[14, 298, 3.4, 7, 0.1, 1.8], [23, 299, 3.4, 7, 0, 1.8], [32, 297, 3.4, 7, -0.1, 1.8]] }) ],
        marks: [...[-1, 1].flatMap((m) => [[18.6, 292, 18.4, 303], [27.6, 292, 28, 303]].map(([a, b, c, d]) => ({ line: [[m * a, b], [m * (a + c) / 2, (b + d) / 2], [m * c, d]], w: 1.3, c: 'ink', a: 0.8 })))] };
    const PUPCLOTH = { name: 'pupCloth', box: [-150, 90, 300, 226], at: [0, 300], cell: 0.7, mats: { cloth: '#c8161d' }, parts: [
        ...both({ n: 'flap', mat: 'cloth', flat: 0.08, p: [[48, 128], [55, 118], [66, 126], [86, 152], [108, 200], [128, 256], [144, 300], [132, 309], [114, 302], [96, 311], [78, 303], [60, 309], [50, 300], [48, 262], [56, 222], [60, 184], [54, 156]], bumps: [[78, 220, 6, 60, -0.28, 4], [98, 236, 6, 56, -0.34, -4], [66, 244, 5, 46, -0.1, 3.6], [116, 262, 5, 40, -0.4, 3.6]] }),
        { n: 'breast', mat: 'cloth', flat: 0.08, p: [[-59, 117], [-47, 143], [-20, 158], [0, 161], [20, 158], [47, 143], [59, 117], [68, 156], [50, 184], [26, 198], [0, 202], [-26, 198], [-50, 184], [-68, 156]], bumps: [[0, 176, 50, 6, 0, 2.6], [-30, 170, 24, 4, 0.5, -2.6], [30, 170, 24, 4, -0.5, -2.6]] } ],
        marks: [{ line: [[-57, 121], [-45, 145], [-20, 160], [0, 163], [20, 160], [45, 145], [57, 121]], w: 2.6, c: '#f3e4c4', belly: 0.1 }, { line: [[-52, 183], [-26, 196], [0, 200], [26, 196], [52, 183]], w: 2, c: '#f3e4c4', a: 0.9, belly: 0.1 }, ...[-1, 1].flatMap((m) => [{ line: [[m * 51, 298], [m * 49.6, 262], [m * 57.6, 222], [m * 60, 190]], w: 2.4, c: '#f3e4c4', a: 0.95, belly: 0.1 }, { line: [[m * 52, 300], [m * 61, 306], [m * 78, 300], [m * 96, 308], [m * 114, 299], [m * 132, 306], [m * 141, 299]], w: 2.4, c: '#f3e4c4', a: 0.95, belly: 0.1 }, { line: [[m * 74, 150], [m * 92, 210], [m * 104, 290]], w: 3, c: '#4a060e', a: 0.55 }])] };
    const BOX = { x0: 430, x1: 1170, y0: 156, y1: 862, v: [800, 452], q: 0.3 };
    const boxSet = (env) => L(env, 'boxset', FULL, (s, A, g) => {
        const { x0, x1, y0, y1, v, q } = BOX, I = ([x, y]) => [v[0] + (x - v[0]) * q, v[1] + (y - v[1]) * q], c = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d = c.map(I);
        g.fillStyle = '#05070f'; g.fillRect(x0 - 10, y0 - 10, x1 - x0 + 20, y1 - y0 + 20);
        const face = (a, b, col, dark, light) => { const p = poly([c[a], c[b], d[b], d[a]]); solid(g, p, col); const m = [(c[a][0] + c[b][0]) / 2, (c[a][1] + c[b][1]) / 2], n = [(d[a][0] + d[b][0]) / 2, (d[a][1] + d[b][1]) / 2]; A.spray(s, A.fade(...m, ...n, 0.9, 0, 0.8), { color: dark, grain: 0.55, cut: p }); A.spray(s, A.fade(...n, lerp(n[0], m[0], 0.75), lerp(n[1], m[1], 0.75), 0.75, 0), { color: light, grain: 0.6, cut: p }); };
        face(0, 1, '#1b2b50', '#04060f', '#6f95b2'); face(3, 0, '#22365f', '#060a1a', '#8fb0c8'); face(1, 2, '#1b2b50', '#050817', '#6f95b2'); face(2, 3, '#4a3630', '#0d0a14', '#e0b878');
        // the seams and rivets of the sheet metal
        g.lineWidth = 2; for (const u of [0.24, 0.46, 0.64, 0.8]) { const e = c.map(([x, y]) => { const w = 1 / (1 + u * (1 / q - 1)); return [v[0] + (x - v[0]) * w, v[1] + (y - v[1]) * w]; }); g.strokeStyle = 'rgba(3,5,14,.85)'; g.beginPath(); poly(e)(g); g.stroke(); g.strokeStyle = 'rgba(160,195,220,.35)'; g.beginPath(); poly(e.map(([x, y]) => [x + (x < 800 ? 2 : -2), y]))(g); g.stroke(); for (let i = 1; i < 7; i++) for (const m of [0, 1]) { const x = e[m][0], y = lerp(e[m][1], e[3 - m][1], i / 7); g.fillStyle = 'rgba(200,220,235,.55)'; g.beginPath(); g.arc(x + (m ? 6 : -6), y, 2.6 * (1 - u * 0.6), 0, 7); g.fill(); } }
        // the front of the row of boxes: enamel, brass, the next boxes shut on each side
        const front = (q) => { q.rect(-60, -60, 1720, 1020); q.moveTo(x0, y0); q.lineTo(x0, y1); q.lineTo(x1, y1); q.lineTo(x1, y0); q.closePath(); }; g.fillStyle = '#12224a'; g.beginPath(); front(g); g.fill('evenodd');
        const cut = (q) => { q.rect(-60, -60, 1720, y0 + 60); q.rect(-60, y1, 1720, 200); q.rect(-60, y0, x0 + 60, y1 - y0); q.rect(x1, y0, 600, y1 - y0); }; A.spray(s, A.fade(0, -40, 0, 330, 0.75, 0), { color: '#3f6d98', grain: 0.55, cut }); A.spray(s, A.fade(0, 900, 0, 560, 0.9, 0), { color: '#050817', grain: 0.55, cut }); for (const m of [0, 1600]) A.spray(s, A.fade(m, 0, lerp(m, 800, 0.4), 0, 0.85, 0), { color: '#050817', grain: 0.55, cut });
        for (const x of [x0 - 32, x1 + 8]) { g.fillStyle = lin(g, x, 0, x + 24, 0, [[0, '#0a0f24'], [0.3, '#8fa6bc'], [0.5, '#ffffff'], [0.62, '#8a5a2a'], [1, '#0a0f24']]); g.fillRect(x, -48, 24, y1 + 60); }
        for (const [y, h, c] of [[y0 - 22, 8, '#ffe2a0'], [y0 - 10, 5, '#c78a37']]) { g.fillStyle = c; g.fillRect(-48, y, 1696, h); }
        for (const [a, b] of [[-60, 330], [1270, 1660]]) { g.fillStyle = '#04060f'; g.fillRect(a, y0 + 10, b - a, y1 - y0 - 10); for (let i = 0; i < 6; i++) { const x = a + 14 + i * 72; g.fillStyle = lin(g, x, 0, x + 22, 0, [[0, '#05070f'], [0.4, '#4a6484'], [1, '#05070f']]); g.fillRect(x, y0 + 10, 22, y1 - y0 - 10); } }
        g.fillStyle = lin(g, 0, y1, 0, 948, [[0, '#3a2a2c'], [0.4, '#8a6242'], [1, '#c99a62']]); g.fillRect(-48, y1, 1696, 90); const R = Motion.rng('boxsand'); for (let i = 0; i < 900; i++) { g.fillStyle = R() < 0.5 ? 'rgba(30,16,22,.5)' : 'rgba(255,232,190,.4)'; g.beginPath(); g.arc(1700 * R() - 50, y1 + 6 + 84 * R(), 0.8 + 1.8 * R(), 0, 7); g.fill(); }
        // the round plate: 1
        const px = 800, py = 72; g.fillStyle = '#05070f'; g.beginPath(); g.arc(px - 4, py + 6, 70, 0, 7); g.fill(); g.fillStyle = lin(g, 0, py - 68, 0, py + 68, [[0, '#ffe9b0'], [0.5, '#c78a37'], [1, '#4a2410']]); g.beginPath(); g.arc(px, py, 68, 0, 7); g.fill(); g.fillStyle = rad(g, px + 18, py - 24, 90, [[0, '#ffffff'], [0.5, '#f3e6c8'], [1, '#b99a72']]); g.beginPath(); g.arc(px, py, 59, 0, 7); g.fill(); g.save(); g.translate(px, py); g.scale(2.1, 2.1); g.fillStyle = '#c8161d'; Deco.numeral(g, 1); g.restore();
    });
    const BARS = [-3, -2, -1, 0, 1, 2, 3].map((i) => 800 + i * 104);
    const gate = (env) => L(env, 'gate', [400, -60, 800, 940], (s, A, g) => {
        const { x0, x1 } = BOX; for (const [y, r] of [[-20, 12], [842, 15], [590, 9]]) Deco.tube(A, s, Array.from({ length: 12 }, (_, i) => [x0 + 4 + i * (x1 - x0 - 8) / 11, y, r]), { wave: 0.01 });
        for (const x of BARS) { const r = 10; g.fillStyle = lin(g, x - r, 0, x + r, 0, [[0, '#04060f'], [0.16, '#1d3050'], [0.38, '#b9ccd4'], [0.5, '#ffffff'], [0.58, '#c58a3c'], [0.72, '#4a2010'], [0.86, '#0a0d1c'], [1, '#5686a8']]); g.fillRect(x - r, -20, 2 * r, 866); }
    });
    const lampAt = (env) => L(env, 'boxdoor', [560, 280, 480, 360], (s, A) => { A.spray(s, A.pool(800, 452, 230, { ry: 170, a0: 1 }), { color: '#ffe0a0', grain: 0.4 }); });
    function puppy(g, x, y, k, o = {}) {
        const low = thing(PUPLOW, { k: 2 }), cloth = thing(PUPCLOTH, { k: 2 }), F = call('pupFace', { k: 2, pose: { ears: o.ears ?? 'back', eyes: o.eyes ?? 1.1, look: o.look ?? [0, 0] } }), sh = { mul: o.mul };
        g.save(); g.globalAlpha *= 0.6; g.fillStyle = '#03040b'; g.beginPath(); g.ellipse(x, y, 150 * k, 13 * k, 0, 0, 7); g.fill(); g.restore();
        Cast.put(g, low, x, y, k, sh); Cast.put(g, F, x + (o.hx ?? 0) * k, y - (194 + (o.hy ?? 0)) * k, k, { ...sh, rot: o.tilt ?? 0 }); Cast.put(g, cloth, x, y, k, sh);
    }
    function boxFront(g, env, o) {
        const { v, q } = BOX, w = 1 / (1 + (o.far ?? 0) * (1 / q - 1)), X = v[0], Y = v[1] + (846 - v[1]) * w;
        show(g, boxSet(env)); g.save(); g.globalAlpha = o.door ?? 0; g.fillStyle = '#ffe9b8'; g.fillRect(v[0] - 370 * q, v[1] - 296 * q, 740 * q, 706 * q); show(g, lampAt(env)); g.restore(); if ((o.door ?? 0) < 1) { g.save(); g.globalAlpha = 1 - (o.door ?? 0); g.fillStyle = '#0a1024'; g.fillRect(v[0] - 370 * q, v[1] - 296 * q, 740 * q, 706 * q); g.restore(); }
        g.save(); g.beginPath(); g.rect(BOX.x0, BOX.y0, BOX.x1 - BOX.x0, BOX.y1 - BOX.y0 + 20); g.clip(); if (o.hand) o.hand(g, X, Y, w); puppy(g, X, Y, 1.86 * w, o.pup); g.restore();
        if (o.over) o.over(g);
        if (o.gate !== undefined) { const G = gate(env), dy = -900 * (1 - o.gate); g.save(); g.beginPath(); g.rect(BOX.x0, BOX.y0, 740, 720); g.clip(); g.globalAlpha = 0.45; g.fillStyle = '#02030a'; for (const x of BARS) { g.fillRect(x - 24, BOX.y0 + dy, 22, 700); } g.globalAlpha = 1; show(g, G, 0, dy); g.restore(); }
    }

    // ==== B38 · pushed into box 1 ================================================================
    // back door › walls › the hand that pushes, behind the puppy › the puppy in the cloth › the gate › the frame, the plate with the 1 › dust
    Film.add('B38', (g, s, sh, env) => {
        const b = beatOf(sh), step = b < 0.75 ? 0.62 * out(seg(b, 0, 0.6)) : 0.62 + 0.38 * out(seg(b, 0.75, 1.4)), far = 0.8 * (1 - step), fall = b < 1.75 ? 0 : b < 2 ? inn(seg(b, 1.75, 2)) : 1 - 0.035 * abs(sin((b - 2) * 9)) * exp(-(b - 2) * 4), bang = b > 2 ? exp(-(b - 2) * 5) : 0;
        cam(g, 800, 452, 1.02 + 0.05 * bang, 0, (g) => { g.translate(5 * bang * sin(b * 60), 12 * bang * cos(b * 47));
            boxFront(g, env, { far, gate: fall, door: b < 2.2 ? 1 : 1 - 0.8 * seg(b, 2.2, 2.7), pup: { eyes: b > 2 ? 1.2 : 0.95, ears: b > 2 ? 'back' : 'up', look: b > 2 ? [0, 0] : [0.5, -0.3], tilt: b < 1.75 ? 0.09 * sin(b * 8) * (1 - step) : 0, hy: b > 2 ? -7 * exp(-(b - 2) * 3) : 6 * abs(sin(b * 5)) * (1 - step) },
                hand: (g, X, Y, w) => { const u = seg(b, 1.35, 1.9); if (u < 1) Cast.put(g, call('handEmpty', { k: 5, pose: { rings: 4, lead: 0 } }), X + (76 + 60 * u) * w, Y - (430 + 420 * inn(u)) * w * 1.1, 4.2 * w, { mul: ['#5a6aa0', 0.35] }); } });
            if (bang > 0.05) { const R = Motion.rng('b38'); g.save(); g.globalAlpha = bang; for (let i = 0; i < 40; i++) { const x = 440 + 720 * R(), v = 60 + 200 * R(), u = b - 2; g.fillStyle = '#e8c890'; g.beginPath(); g.arc(x, 858 - v * u + 160 * u * u, 1.5 + 4 * R(), 0, 7); g.fill(); } g.restore(); Deco.glint(g, 800, 856, 260 * bang, bang, 0); } });
        paper(g, env);
    });

    // ==== B39 · she sees it ======================================================================
    // her eye with the box in it. Cut: far lights › her, the collar on her neck › the lead, slack and then tight › its clasp and ring › the fist
    Film.add('B39', (g, s, sh, env) => {
        const b = beatOf(sh);
        if (b < 2) {
            const w = back(seg(b, 0.25, 0.65)); g.fillStyle = '#120a10'; g.fillRect(0, 0, 1600, 900);
            cam(g, 800 + 2 * sin(s * 50) * w, 450, 1.04 + 0.05 * w + 0.03 * s, 0, (g) => eye(g, 800, 450, 1320, { pupil: lerp(0.5, 0.72, w), lid: lerp(0.72, 1.12, w), look: [0, 0], reflect: (g, r) => { g.save(); g.globalAlpha = 0.94; g.beginPath(); g.ellipse(0, r * 0.05, r * 0.6, r * 0.62, 0, 0, 7); g.clip(); const k = r * 2.3 / 900; g.scale(k, k); g.translate(-836, -452); boxFront(g, env, { far: 0, gate: 1, door: 0.1, pup: { eyes: 1.2 } }); g.restore(); g.fillStyle = rad(g, 0, r * 0.05, r * 0.64, [[0, 'rgba(6,4,10,0)'], [0.7, 'rgba(6,4,10,.25)'], [1, 'rgba(6,4,10,.98)']]); g.beginPath(); g.ellipse(0, r * 0.05, r * 0.64, r * 0.66, 0, 0, 7); g.fill(); } }));
        } else {
            const u = back(seg(b, 2.25, 2.7)), tight = clamp(seg(b, 2.25, 2.7)), v = b > 2.7 ? exp(-(b - 2.7) * 3.2) * sin((b - 2.7) * 46) : 0;
            show(g, night(env), -30 * u); dark(g, 0.5, '#080d22');
            const LEADHAND = Galga.D.handLead({ rings: 4 }), hx = 330 + 30 * u, hy = 262 + 12 * u, [nx, ny, ring] = her(g, 790 + 74 * u, 1206 - 6 * u + 3 * v, 4.1, { rot: 0.045 * u, head: b < 2.25 ? 0.1 : -0.04, ear: b < 2.25 ? 'half' : 'back' });
            const mx = (hx + nx) / 2, my = lerp(640, (hy + ny) / 2, tight) + 24 * v; leather(g, [[hx + 6, hy + 10], [lerp(hx, mx, 0.5), lerp(hy, my, lerp(0.76, 0.5, tight))], [mx, my], [lerp(nx, mx, 0.5), lerp(ny, my, lerp(0.76, 0.5, tight))], [nx, ny]], 22); ring(atan2(ny - lerp(ny, my, lerp(0.76, 0.5, tight)), nx - lerp(nx, mx, 0.5)));
            // the end of the lead comes out at the top of the fist, folds over the thumb and hangs down in front of the fingers, soft: it swings when the lead is pulled
            const fist = thing({ ...LEADHAND, name: 'leadHand', parts: LEADHAND.parts.filter((p) => !/^lead/.test(p.n)) }, { k: 5.4 }), rot = 0.1 * u, sw = 2.2 * sin(s * 3.1) + 9 * (b > 2.25 ? exp(-(b - 2.25) * 1.3) * sin((b - 2.25) * 5) : 0), T = ([x, y]) => [hx + 5.2 * (x * cos(rot) - y * sin(rot)), hy + 5.2 * (x * sin(rot) + y * cos(rot))];
            const tail = () => leather(g, [[12, -14], [17, -23], [22, -28.6], [27, -29], [30, -23.5], [29.4 + 0.1 * sw, -14], [27 + 0.3 * sw, -4], [28 + 0.6 * sw, 6], [31.4 + 0.9 * sw, 15], [30.4 + 1.2 * sw, 24]].map(T), 20);
            tail(); Cast.put(g, fist, hx, hy, 5.2, { rot });
            g.save(); g.beginPath(); poly([[23, -60], [90, -60], [90, 60], [23, 60]].map(T))(g); g.clip(); tail(); g.restore();
            if (b > 2.6 && b < 3.4) { const q = 1 - seg(b, 2.6, 3.4), R = Motion.rng('b39'); for (let i = 0; i < 30; i++) { const w = R(), x = lerp(hx, nx, w), y = lerp(hy, ny, w); g.globalAlpha = q; g.fillStyle = '#ffe0a8'; g.beginPath(); g.arc(x + (R() - 0.5) * 240 * (1 - q), y + (R() - 0.5) * 240 * (1 - q), 1 + 4 * R(), 0, 7); g.fill(); } g.globalAlpha = 1; }
        }
        paper(g, env);
    });
    // Her, from the side, with her collar on; her foot line at (x, y). Gives back the ring the lead is tied to
    function her(g, x, y, k, o = {}) {
        const S = call('stand', { muzzle: 1, k: min(6.4, k * 1.1), head: { rot: o.head ?? 0.1, ear: o.ear ?? 'back' } }), r = o.rot ?? 0, P = (X, Y) => { const a = (X - 195) * k, b = (Y - 200) * k; return [x + a * cos(r) - b * sin(r), y + a * sin(r) + b * cos(r)]; };
        Cast.put(g, S, x, y, k, { rot: r }); g.save(); g.translate(...P(272, 0)); g.rotate(r); g.scale(k / 6.4, k / 6.4);
        leather(g, [[-8, -10], [40, 38], [100, 70], [162, 86], [222, 80]], 40, { c: '#5a2016', l: '#c06a3c' });
        g.restore(); const e = P(272 - 24 / 6.4, -18 / 6.4);
        return [...e, (a) => at(g, e[0], e[1], k / 6.4, a, (g) => {   // the ring, and the clasp the lead ends in
            const ring = (w, c) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(0, 0, 25, 0, TAU); g.stroke(); }; ring(16, '#2a140c'); ring(10, lin(g, 0, -26, 0, 26, [[0, '#fff3c8'], [0.5, '#d99a3a'], [1, '#5b3513']]));
            g.fillStyle = '#2a140c'; g.beginPath(); g.roundRect(-92, -26, 72, 52, 12); g.fill(); g.fillStyle = lin(g, 0, -22, 0, 22, [[0, '#fff3c8'], [0.35, '#e0a648'], [0.7, '#8a5422'], [1, '#d99a3a']]); g.beginPath(); g.roundRect(-88, -22, 64, 44, 9); g.fill(); g.fillStyle = '#4a2410'; for (const x of [-74, -40]) { g.beginPath(); g.arc(x, 0, 5, 0, 7); g.fill(); } })];
    }

    // ==== B40 · silence ==========================================================================
    // the box as in B38 and nothing that moves but a light that comes round. Cut on the bar: a dark wall ›
    // her, trembling, her collar › the lead, its strands parting until one is left › the clasp and the ring. Nothing else
    Film.add('B40', (g, s, sh, env) => {
        const cut = Song.B(55) - sh.a;
        if (s < cut) {
            const u = s / cut, x = lerp(-300, 1900, smooth(0, 1, u) * 0.6 + 0.4 * u), scene = (g, over) => boxFront(g, env, { far: 0, gate: 1, door: 0, over, pup: { eyes: s > 0.92 && s < 1.0 ? 0.1 : 1.15, ears: 'back', look: [0, 0.05] } });
            cam(g, 800, 512, 1.34 + 0.03 * u, 0, (g) => {
                scene(g); g.save(); g.globalCompositeOperation = 'multiply'; g.fillStyle = '#44548c'; g.fillRect(-100, -100, 1800, 1100); g.restore();
                // the light of the hare going round: the same picture, lit, through a soft moving slot
                const c = lit(env), q = c.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, c.width, c.height); q.setTransform(env.k, 0, 0, env.k, 0, 0); scene(q, (q) => { q.save(); q.beginPath(); q.rect(BOX.x0, BOX.y0, 740, 720); q.clip(); q.globalCompositeOperation = 'multiply'; for (const bx of BARS) { const sx = bx + (bx - x) * 0.3 + (bx < x ? -14 : 14); q.fillStyle = lin(q, sx - 17, 0, sx + 17, 0, [[0, 'rgba(20,22,48,0)'], [0.36, 'rgba(20,22,48,.5)'], [0.64, 'rgba(20,22,48,.5)'], [1, 'rgba(20,22,48,0)']]); q.fillRect(sx - 17, 0, 34, 900); } q.restore(); });
                q.globalCompositeOperation = 'soft-light'; q.fillStyle = 'rgba(255,236,196,.95)'; q.fillRect(0, 0, 1600, 900);
                q.globalCompositeOperation = 'destination-in'; q.fillStyle = lin(q, x - 460, 0, x + 460, 160, [[0, 'rgba(0,0,0,0)'], [0.24, 'rgba(0,0,0,.3)'], [0.4, 'rgba(0,0,0,1)'], [0.6, 'rgba(0,0,0,1)'], [0.76, 'rgba(0,0,0,.3)'], [1, 'rgba(0,0,0,0)']]); q.fillRect(0, 0, 1600, 900); g.drawImage(c, 0, 0, 1600, 900);
            });
        } else {
            const b = (s - cut) / BT, u = clamp((s - cut) / (sh.len - cut)), tr = (n) => 2.6 * (noise(s * 26, n, 5) - 0.5) * (0.5 + u);
            const bg = L(env, 'b40bg', FULL, (s, A, g) => { g.fillStyle = '#070b1d'; g.fillRect(-48, -48, 1696, 996); A.spray(s, A.pool(1150, 420, 900, { a0: 0.9 }), { color: '#1c3a66', grain: 0.6 }); A.spray(s, A.fade(0, 948, 0, 520, 0.85, 0), { color: '#04060f', grain: 0.55 }); });
            show(g, bg); const go = max(0, b - SNAP) * BT, c = ss(b, 1.0, 3.3); cam(g, 800 - 90 * c, 450 - 80 * c, 1 + 0.2 * c, 0, (g) => {
                const [nx, ny, ring] = her(g, 474 + tr(1) + 900 * go * go * 4, 1716 + tr(2), 6.2, { rot: 0.02 + tr(3) * 0.0012, head: 0.03, ear: 'back' });
                fray(g, [-60, 60], [nx, ny], 0.5, b, s); ring(atan2(ny - 60, nx + 60));
            });
        }
        paper(g, env);
    });
    let litC = null; const lit = (env) => { const w = Math.round(1600 * env.k), h = Math.round(900 * env.k); if (!litC || litC.width !== w) litC = Deco.cv(w, h); return litC; };
    // A lead under too much pull. a, b: its ends; at m of its length the leather parts strand by strand
    // (PART: the beats at which each lets go); the strands curl back; the last one holds, and then goes too: the two halves fly apart
    const PART = [0.3, 0.8, 1.25, 1.7, 2.15, 2.6, 3.3], SNAP = 3.3;
    function fray(g, a, c, m, b, t) {
        const d = hypot(c[0] - a[0], c[1] - a[1]), r = atan2(c[1] - a[1], c[0] - a[0]), W = 46, n = 7, gone = PART.filter((q) => b >= q).length, off = max(0, b - SNAP) * BT, gap = 26 + 15 * min(6, gone) + 5 * sin(t * 40) * (gone > 4 && gone < 7) + 1500 * off * (1 - 0.7 * off), mid = d * m, jolt = PART.reduce((v, q) => v + (b >= q ? exp(-(b - q) * 7) * sin((b - q) * 40) : 0), 0) * 5;
        g.save(); g.translate(a[0], a[1] + jolt); g.rotate(r); g.lineCap = 'round';
        const end = (x0, x1, dir) => { leather(g, [[x0, 0], [lerp(x0, x1, 0.5), 0], [x1, 0]], W, { cap: 'butt' }); g.save(); g.fillStyle = lin(g, x1 - dir * 60, 0, x1, 0, [[0, 'rgba(200,130,74,0)'], [1, 'rgba(226,160,100,.95)']]); g.fillRect(min(x1, x1 - dir * 60), -W / 2, 60, W); g.restore(); };
        end(-80, mid - gap, 1); end(d, mid + gap, -1);
        for (let i = 0; i < n; i++) {
            const y = (i - 3) * W / n, order = [5, 1, 3, 0, 4, 2, 6].indexOf(i), when = PART[order], broke = b >= when, cs = ['#8a4a26', '#c07a44', '#e0a468'];
            const strand = (pts, w) => { const p = Galga.open(pts, 8); for (const [c, q, o] of [['#1c0a0a', w * 1.35, 0], [cs[i % 3], w, 0], ['#ffdfae', w * 0.26, -w * 0.24]]) { g.strokeStyle = c; g.lineWidth = q; g.beginPath(); p.forEach((e, j) => (j ? g.lineTo(e[0], e[1] + o) : g.moveTo(e[0], e[1] + o))); g.stroke(); } };
            if (!broke) { const thin = order === 6 ? 1 - 0.6 * seg(b, 2.1, 3.3) : 1, tw = order === 6 && gone > 5 ? 2 * sin(t * 60) : 0; strand([[mid - gap - 14, y], [mid - gap * 0.4, y * 0.8 + tw], [mid + gap * 0.4, y * 0.8 - tw], [mid + gap + 14, y]], 8.4 * thin); }
            else {   // it springs back and curls: a line whose direction turns more and more
                const u = 1 - exp(-(b - when) * 5), up = i < 3 ? -1 : i > 3 ? 1 : when > 1.5 ? 1 : -1, l = 62 + 16 * ((i * 5) % 3), wag = 0.12 * sin(t * 22 + i) * exp(-(b - when) * 1.6);
                for (const e of [-1, 1]) { const q = [[mid + e * (gap + 12), y]]; let x = mid + e * gap, Y = y; for (let j = 0; j < 14; j++) { const v = j / 13, h = u * (0.5 + 2.6 * v + 1.5 * v * v * (1 + (i % 2))) + wag; q.push([x, Y]); x -= e * cos(h) * l / 13; Y += up * sin(h) * l / 13; } strand(q, 5.4); }
            }
        }
        PART.forEach((q, j) => { const u = (b - q) * BT; if (u < 0 || u > 0.5) return; for (let i = 0; i < 9; i++) { const h = (z) => Deco.hash(i, z, 60 + j), an = h(1) * TAU, v = 90 + 260 * h(2); g.globalAlpha = 1 - u / 0.5; g.fillStyle = '#e8b47a'; g.fillRect(mid + cos(an) * v * u, sin(an) * v * u + 300 * u * u, 2 + 4 * h(3), 2); } }); g.globalAlpha = 1; g.restore();
    }
})();
