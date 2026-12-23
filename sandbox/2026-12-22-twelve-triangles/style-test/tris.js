// Tris, the street musician, at the three levels the style test shows. One pose drives all
// three, so she is the same person at 12 triangles and at thousands: the teal, the square
// eyes, the forelock, the way she leans back on beat four.
//   0  a box (12 triangles). Limbs, guitar and mouth are vector lines: light, not mesh. The
//      eyes are painted on (a texture), as on any cheap model.
//   1  about 400, flat facets
//   2  thousands, smooth, chrome
const Tris = (() => {
    const { V, frame, mm, mp, md, basis, elbow } = EarlyCG;
    const K = { teal: '#1fb0a6', tealD: '#15807c', red: '#e5472e', gold: '#ffc23d', guitar: '#f2ab27', guitarD: '#b5651f', dark: '#17303b', white: '#fdf6e4', line: '#ffb52e', limb: '#48d8c8' };
    const lerp = (a, b, u) => a + (b - a) * u;
    const B = { w: 1.06, h: 1.3, d: 0.74 }; // the body's box
    // the guitar's outline: a drop, narrow at the neck, its own shape
    const DROP = (n, k = 1) => Array.from({ length: n }, (_, i) => {
        const a = ((i + 0.5) / n) * Math.PI * 2, r = 0.37 + 0.055 * Math.cos(a * 2) - 0.03 * Math.cos(a);
        return [(Math.cos(a) * r * 1.12 - 0.02) * k, Math.sin(a) * r * 0.98 * k];
    });

    // Everything that moves, at second t (120 BPM: a beat is 0.5 s)
    function pose(t) {
        const beat = t * 2, bar = beat % 4, S = (x) => Math.sin(x * Math.PI * 2);
        const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
        const lean = ease((bar - 2.6) / 0.5) * (1 - ease((bar - 3.55) / 0.45)); // back on beat four
        const fin = ease((t - 5.0) / 0.35);
        const bounce = 0.035 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2)) * (1 - fin * 0.7);
        const sway = 0.05 * S(beat / 4);
        const y = 1.24 - bounce + 0.03 * lean;
        const body = frame([sway, y, 0], [-0.24 * lean - 0.05 - 0.1 * fin, 0.16 + 0.1 * S(beat / 8 + 0.1), -0.05 * S(beat / 4)]);
        // strumming on eighths: down on the beat, up on the off-beat; one long stroke to end
        let str = Math.cos(beat * Math.PI * 2);
        if (t > 4.75) str = lerp(Math.cos(9.5 * Math.PI * 2), 1, 0);
        if (t >= 4.5) str = t < 5 ? 1 + 0.15 * ease((t - 4.62) / 0.3) : lerp(1.15, -2.1, ease((t - 5) / 0.16));
        const fret = [0.80, 0.80, 0.62, 0.72, 0.80, 0.55][Math.min(5, Math.floor(t))];
        const prev = [0.80, 0.80, 0.80, 0.62, 0.72, 0.80][Math.min(5, Math.floor(t))];
        const blink = [1.31, 3.31, 5.62].some((b) => t >= b && t < b + 0.125) ? 1 : 0;
        return { t, body, str, fret: lerp(prev, fret, ease((t % 1) / 0.14)), blink, look: [0.03 * S(beat / 8), -0.012 + 0.02 * lean], tap: Math.max(0, S(beat / 2 + 0.25)) * (1 - fin), fin, lean };
    }
    // the guitar's frame hangs on the body, its neck up to her left (the viewer's right)
    const guitarM = (p) => mm(p.body, frame([-0.1, -0.27, B.d / 2 + 0.16], [-0.06, 0.05, 0.32]));

    function rig(p) {
        const G = guitarM(p), side = (s) => mp(p.body, [s * (B.w / 2 + 0.01), s < 0 ? 0.1 : -0.02, 0.12]);
        // right hand over the strings below the hole; left hand on the neck, from underneath
        const hr = [0.0 + 0.02 * p.str, 0.115 * p.str + 0.02, 0.21], hl = [p.fret, -0.1, 0.035];
        const wr = mp(G, [hr[0] - 0.1, hr[1] + 0.1, hr[2] + 0.025]), wl = mp(G, [hl[0], -0.1, 0.0]);
        const sr = side(-1), sl = side(1);
        const er = elbow(sr, wr, 0.42, 0.66, [-1, 0.3, 0.55]), el = elbow(sl, wl, 0.44, 0.46, [0.7, -1, -0.1]);
        const hip = (s) => mp(p.body, [s * 0.24, -B.h / 2 + 0.02, 0]), foot = (s) => [s * 0.3 + (s > 0 ? 0.03 : 0), 0.16, s > 0 ? 0.12 : -0.02];
        const legs = [-1, 1].map((s) => { const h = hip(s), a = V.add(foot(s), [0, s > 0 ? 0.045 * p.tap : 0, 0]); return { h, a, k: elbow(h, a, 0.27, 0.27, [s * 0.25, 0, 1]), s }; });
        return { G, hr, hl, arms: [[sr, er, wr], [sl, el, wl]], legs };
    }
    // a rounded path through a joint, for the smooth limbs
    const bend = (a, b, c, n) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, k = 0.62, p = V.lerp(a, b, u), q = V.lerp(b, c, u), z = V.lerp(p, q, u); const poly = u < 0.5 ? V.lerp(a, b, u * 2) : V.lerp(b, c, u * 2 - 1); return V.lerp(poly, z, k); });

    // ── hands ──
    // a finger: a tube through its joints, rounded into one skin
    const finger = (s, J, r) => {
        const n = 9, pts = [], rad = [];
        for (let i = 0; i <= n; i++) {
            const x = (i / n) * (J.length - 1), k = Math.min(J.length - 2, Math.floor(x)), u = x - k, p = (q) => J[Math.max(0, Math.min(J.length - 1, q))];
            const a = p(k - 1), b = p(k), c = p(k + 1), d = p(k + 2);
            pts.push([0, 1, 2].map((m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * u + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * u * u + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * u * u * u)));
            rad.push(r * (1.02 - 0.2 * (i / n) ** 2));
        }
        s.tube(pts, rad, 10, { round: 0.85 });
    };
    // Left hand on the neck, seen from the front of the guitar: a fist round a bar with the
    // fingers towards the camera (skill hands): the palm under the neck, the fingers coming
    // from below over the strings, tips on them. Fingers point up (F = +y), the palm looks back
    // at the neck (N = −z): on a left hand the thumb is on N × F = +x, the headstock's side, so
    // the first finger is there too, the little one nearest the body, and the thumb is hidden
    // behind the neck.
    function fretHand(s, M, lvl) {
        s.within(M, () => {
            if (lvl === 1) {
                s.at([0, -0.075, -0.02], [0, 0, 0], () => s.box(0.24, 0.1, 0.17));
                for (let f = 0; f < 3; f++) s.at([-0.078 + f * 0.078, 0.02, 0.085], [0.25, 0, 0], () => s.box(0.066, 0.17, 0.055));
                return;
            }
            s.at([0, -0.09, -0.02], [0, 0, 0], () => s.superq(0.142, 0.07, 0.1, 0.8, 0.7, 20, 10));
            for (let f = 0; f < 4; f++) { const x = 0.1 - f * 0.066, l = [0.92, 1.08, 1, 0.8][f]; finger(s, [[x * 0.95, -0.1, 0.02], [x, -0.058, 0.082], [x, 0.0, 0.103], [x + 0.004, 0.045 * l, 0.092], [x + 0.006, 0.07 * l, 0.066]], 0.0335 * (f === 3 ? 0.9 : 1)); }
            finger(s, [[0.08, -0.1, -0.06], [0.1, -0.03, -0.11], [0.085, 0.05, -0.1]], 0.036);
        });
    }
    // Right hand over the strings, its back to the camera: the wrist comes from above the
    // drop's edge along d = (1, −1), the fingers go on along d and curl in to the strings.
    // F = d, the palm looks at the guitar (N = −z): the thumb is on F × N = (1, 1), the neck's
    // side, beside the first finger, and the little finger is the lowest.
    function strumHand(s, M, lvl) {
        const q = Math.SQRT1_2, P = (a, r, z) => [-0.03 + (a + r) * q, 0.03 + (r - a) * q, z]; // a along d, r towards the thumb
        s.within(M, () => {
            if (lvl === 1) {
                s.at(P(-0.03, 0, 0.03), [0, 0, 0.785], () => s.box(0.2, 0.17, 0.1));
                s.within(EarlyCG.mm(frame(P(0.08, -0.02, 0.0), [0, 0, 0.785]), frame([0, 0, 0], [-0.45, 0, 0])), () => s.box(0.155, 0.12, 0.07)); s.at(P(0.05, 0.115, 0.01), [0, 0, 0.6], () => s.box(0.062, 0.15, 0.065));
                return;
            }
            s.at(P(-0.03, 0, 0.035), [0, 0, 0.785], () => s.superq(0.112, 0.105, 0.052, 0.8, 0.75, 20, 10));
            for (let f = 0; f < 4; f++) { const r = 0.078 - f * 0.054, l = [0.94, 1.06, 1, 0.82][f]; finger(s, [P(0.02, r, 0.046), P(0.06, r, 0.06), P(0.06 + 0.055 * l, r * 0.98, 0.036), P(0.06 + 0.062 * l, r * 0.96, -0.012)], 0.0315 * (f === 3 ? 0.9 : 1)); }
            finger(s, [P(-0.07, 0.085, 0.03), P(0.0, 0.142, 0.03), P(0.07, 0.142, 0.012), P(0.105, 0.115, -0.012)], 0.033);
        });
    }

    // ── the three meshes ── the order in which triangles arrive is the order of `parts`
    function mesh(t, lvl) {
        const s = EarlyCG.soup(), p = pose(t), r = rig(p);
        if (lvl === 0) { s.color(K.teal).look({}).within(p.body, () => s.box(B.w, B.h, B.d)); return { s, p, r }; }
        const flat = lvl === 1, L = (g, c) => (flat ? {} : { smooth: 1, gloss: g, chrome: c });
        const eyeH = (p.blink ? 0.05 : 1);
        // the face
        s.within(p.body, () => {
            const z = flat ? B.d / 2 + 0.05 : B.d / 2 + 0.03;
            s.color(K.red).look(L(0.8, 0));                                   // the nose
            if (flat) { const n = 0.075; s.at([0, 0.17, z - 0.02], [0, 0, 0], () => { const q = [[-n, -n * 0.9, 0], [n, -n * 0.9, 0], [0, n, 0]], a = [0, -0.02, 0.17]; s.tri(q[0], q[1], a).tri(q[1], q[2], a).tri(q[2], q[0], a).tri(q[0], q[2], q[1]); }); }
            else s.at([0, 0.17, z + 0.02], [0, 0, 0], () => s.superq(0.072, 0.066, 0.07, 1, 1, 14, 9));
            // the pupils arrive before the whites, or an eye goes blank on the way
            for (const e of [-1, 1]) if (!p.blink) s.color(K.dark).look(L(0.35, 0)).at([e * 0.235 + p.look[0] + 0.02, 0.36 + p.look[1], z + (flat ? 0.025 : 0.02)], [0, 0, 0], () => (flat ? s.box(0.13, 0.15, 0.05) : s.superq(0.068, 0.08, 0.035, 0.4, 0.4, 16, 6)));
                // shut, the pupil is folded away inside the head: the mesh keeps its size
                else s.color(K.dark).look(L(0.35, 0)).at([e * 0.235, 0.36, 0], [0, 0, 0], () => (flat ? s.box(0.13, 0.15, 0.05) : s.superq(0.068, 0.08, 0.035, 0.4, 0.4, 16, 6)));
            for (const e of [-1, 1]) s.color(K.white).look(L(0.5, 0)).at([e * 0.235, 0.36, z - 0.02], [0, 0, 0], () => (flat ? s.box(0.29, 0.29 * eyeH, 0.08) : s.superq(0.15, 0.15 * eyeH, 0.055, 0.35, 0.35, 20, 8)));
        });
        // hands
        s.color(flat ? K.limb : K.limb).look(L(0.7, flat ? 0 : 0.55));
        fretHand(s, mm(r.G, frame([r.hl[0], 0.0, 0.03])), lvl);
        strumHand(s, mm(r.G, frame(r.hr)), lvl);
        // boots
        for (const l of r.legs) {
            const pitch = l.s > 0 ? -0.2 * p.tap : 0, M = frame([l.a[0], 0, l.a[2]], [pitch, l.s * 0.32, 0]);
            s.color(K.red).look(L(1, flat ? 0 : 0.6)).within(M, () => {
                if (flat) { s.at([0, 0.19, -0.02], [0, 0, 0], () => s.box(0.2, 0.22, 0.2)); s.at([0, 0.11, 0.09], [0, 0, 0], () => s.box(0.24, 0.12, 0.4)); s.color(K.dark).at([0, 0.03, 0.09], [0, 0, 0], () => s.box(0.27, 0.06, 0.44)); return; }
                s.at([0, 0, -0.02], [0, 0, 0], () => s.lathe([[0.1, 0.06], [0.105, 0.2], [0.115, 0.29], [0.135, 0.3], [0.135, 0.34], [0.1, 0.35]], 18));
                s.at([0, 0.105, 0.09], [0, 0, 0], () => s.superq(0.13, 0.085, 0.22, 0.75, 0.85, 20, 9)); s.color(K.dark).look(L(0.6, 0)).at([0, 0.03, 0.09], [0, 0, 0], () => s.superq(0.145, 0.032, 0.235, 0.3, 0.85, 20, 4));
            });
        }
        // the guitar
        s.within(r.G, () => {
            s.color(K.guitar).look(L(0.35, 0)).prism(DROP(flat ? 8 : 40), -0.09, 0.09, { bevel: flat ? 0 : 0.03, side: K.guitarD, smoothSide: !flat });
            s.color('#7a3f16').look(L(0.6, 0)).at([0.5, 0, 0.03], [0, 0, 0], () => s.box(0.98, 0.095, 0.075));
            s.color(K.guitarD).look(L(0.6, 0)).at([1.09, 0, 0.0], [0, 0.16, 0], () => (flat ? s.box(0.26, 0.17, 0.06) : s.superq(0.14, 0.095, 0.034, 0.25, 0.4, 24, 6)));
            s.color(K.dark).look({}).at([0.12, 0, 0.0915], [Math.PI / 2, 0, 0], () => s.lathe([[0.1, 0], [0, 0.002]], flat ? 6 : 32));
            s.color(K.dark).at([-0.21, 0, 0.1], [0, 0, 0], () => s.box(0.045, 0.22, 0.035));
            if (!flat) {
                s.color('#fff3d6').look({}).at([0.12, 0, 0.09], [Math.PI / 2, 0, 0], () => s.lathe([[0.135, 0], [0.135, 0.004], [0.112, 0.004]], 32));
                for (let f = 0; f < 10; f++) s.color('#ffe9b0').at([0.36 + f * 0.058 * (1 + f * 0.012), 0, 0.07], [0, 0, 0], () => s.box(0.008, 0.094, 0.008));
                for (let g = 0; g < 6; g++) s.color('#fffbe8').look({}).tube([[-0.21, (g - 2.5) * 0.023, 0.122], [0.98, (g - 2.5) * 0.0135, 0.082]], 0.0032, 4);
                for (const [g, q] of [[0, 1], [1, 1], [2, 1], [0, -1], [1, -1], [2, -1]]) s.color(K.gold).look(L(1, 0.8)).at([1.0 + g * 0.08, q * 0.125, -0.01 - g * 0.012], [0, 0, 0], () => s.superq(0.026, 0.03, 0.02, 0.8, 0.8, 8, 4));
            }
        });
        // the forelock: a flick at 5 joints, a full curl when she can pay for it
        s.within(p.body, () => {
            const n = flat ? 7 : 22, pts = [], rad = [], turns = flat ? 0.95 : 1.18;
            for (let i = 0; i <= n; i++) {
                const u = i / n, a = Math.PI * 0.95 - u * turns * Math.PI * 2 * 0.86, R = (flat ? 0.27 : 0.3) * (1 - 0.6 * u);
                pts.push([-0.12 + 0.3 * (0.35 + u * 0.35) + Math.cos(a) * R, B.h / 2 + 0.06 + 0.2 + Math.sin(a) * R * 0.92, 0.14 + 0.12 * u]);
                rad.push((flat ? 0.125 : 0.145) * (1 - u) ** 0.75 + 0.02 + (flat ? 0 : 0.11 * Math.max(0, 1 - u / 0.2) ** 2));
            }
            pts[0] = [-0.25, B.h / 2 - 0.1, 0.06]; rad[0] = flat ? 0.15 : 0.3;
            s.color(K.red).look(L(1, flat ? 0 : 0.6)).tube(pts, rad, flat ? 5 : 14, { phase: 0.5, round: flat ? 0 : 0.9 });
        });
        // arms and legs
        s.color(K.limb).look(L(0.7, flat ? 0 : 0.75));
        for (const [a, b, c] of r.arms) flat ? s.tube([a, b, c], [0.085, 0.068, 0.042], 5, { phase: 0.5 }) : s.tube(bend(a, b, c, 12), Array.from({ length: 13 }, (_, i) => 0.08 - 0.022 * (i / 12)), 12, { round: 0.9 });
        for (const l of r.legs) flat ? s.tube([l.h, l.k, V.add(l.a, [0, 0.04, 0])], [0.1, 0.085, 0.07], 5, { phase: 0.5 }) : s.tube(bend(l.h, l.k, V.add(l.a, [0, 0.08, 0]), 10), Array.from({ length: 11 }, (_, i) => 0.095 - 0.02 * (i / 10)), 12);
        // the body last: a box still, with its corners cut, then with its corners gone
        s.color(K.teal).look(L(1, flat ? 0 : 0.85)).within(p.body, () => (flat
            ? s.superq(B.w / 2 * 1.09, B.h / 2 * 1.05, B.d / 2 * 1.12, 0.5, 0.5, 8, 5, { phase: 0.5 })
            : s.superq(B.w / 2 * 1.08, B.h / 2 * 1.06, B.d / 2 * 1.14, 0.42, 0.42, 40, 26)));
        return { s, p, r };
    }
    // the paint and the light of the first level: eyes, mouth, limbs, a guitar of lines
    function wires(w, t, { p, r }, fade) {
        const at = (M) => (q) => mp(M, q), b = at(p.body), g = at(r.G);
        for (const [a, m, c] of r.arms) w.path([a, m, c], K.limb, 3.4);
        for (const l of r.legs) { w.path([l.h, l.k, l.a], K.limb, 3.4); const f = [Math.sin(l.s * 0.5), Math.cos(l.s * 0.5)]; w.path([l.a, V.add(l.a, [0, -0.13, 0]), V.add(l.a, [f[0] * 0.26, -0.13 + 0.03 * 0, f[1] * 0.26])], K.limb, 3.4); }
        const D = DROP(8);
        for (const z of [-0.09, 0.09]) w.path(D.map((q) => g([q[0], q[1], z])), K.line, 2.4, true);
        D.forEach((q) => w.line(g([q[0], q[1], -0.09]), g([q[0], q[1], 0.09]), K.line, 2.0));
        for (const y of [-0.047, 0.047]) w.line(g([0.4, y, 0.06]), g([0.98, y, 0.06]), K.line, 2.4);
        w.path([[0.98, -0.047], [0.97, -0.085], [1.22, -0.085], [1.22, 0.085], [0.97, 0.085], [0.98, 0.047]].map((q) => g([q[0], q[1], 0.05])), K.line, 2.4);
        w.path(Array.from({ length: 6 }, (_, i) => g([0.12 + Math.cos(i * Math.PI / 3) * 0.1, Math.sin(i * Math.PI / 3) * 0.1, 0.092])), K.line, 2, true);
        for (let i = 0; i < 6; i++) { const k = 0.006 * Math.sin(p.t * 190 + i * 2) * (1 + i * 0.1); w.path([g([-0.21, (i - 2.5) * 0.026, 0.1]), g([0.3, (i - 2.5) * 0.02 + k, 0.09]), g([0.98, (i - 2.5) * 0.0135, 0.062])], '#fff0c2', 0.9); }
    }
    // the painted face of level 0 (quads on the box's front, a texture and not mesh)
    function paint(s, p) {
        const z = B.d / 2 + 0.004, h = p.blink ? 0.018 : 0.145;
        s.look({}).within(p.body, () => {
            const q = (x, y, w, hh, c, dz = 0) => s.color(c).quad([x - w, y - hh, z + dz], [x + w, y - hh, z + dz], [x + w, y + hh, z + dz], [x - w, y + hh, z + dz]);
            for (const e of [-1, 1]) { q(e * 0.235, 0.36, 0.145, h, K.white); if (!p.blink) { q(e * 0.235 + p.look[0] + 0.02, 0.36 + p.look[1], 0.065, 0.075, K.dark, 0.003); } }
        });
        return s;
    }
    return { K, pose, rig, mesh, wires, paint, guitarM };
})();
