// The plaza for the film: the approved set (style-test/plaza.js), every thing at four levels.
// 3 is what the town was proud of, 0 is the least a thing can be made of. Which level a thing
// is at on each bar is not decided here but in score.js.
//
//   Plaza.draw(F)                      everything, as the score says at F.bar
//   Plaza.draw(F, { skip: ['clock'], q: { column: 0 } })      leave out, or force a level
//   Plaza.mesh('basin', 2) · Plaza.N.basin[2]                 one thing and what it is worth
//   Plaza.jets(soup, t, q)             the water, rebuilt every frame
// Places: the fountain F, the tree TREE, the lamp LAMP, the arcade's face at z = Z, the case
// CASE at Tris's right, Tris herself at the origin looking along +z. Metres. There are houses
// behind the camera too, from z = 11.4 on: keep the eye in front of them (z < 11).
const Plaza = (() => {
    const { V } = EarlyCG;
    const C = { stone: '#efdcb8', stone2: '#e3c79a', shade: '#5d4668', shadeD: '#3f3150', rose: '#e39a86', ochre: '#dfa653', cream: '#f4e6c8', plum: '#7d4f73', water: '#5f9fe0', leaf: '#3f8d5a', leafD: '#2f7350', orange: '#f28a2e', trunk: '#8a5a3c', pot: '#c9603f', iron: '#274653', lamp: '#fff0b8', win: '#574b70' };
    const F = [-2.55, 0, -3.1];      // the fountain
    const TREE = [2.45, 0, -3.7], LAMP = [4.6, 0, -6.4];
    const Z = -8.6;                  // the arcade's face
    const memo = new Map();
    const make = (key, fn) => { let s = memo.get(key); if (!s) { s = EarlyCG.soup(); fn(s); memo.set(key, s); } return s; };
    const smooth = (g = 0) => ({ smooth: 1, gloss: g });

    // ── the fountain, turned on a lathe: seg = how many sides it can afford ──
    const basin = (seg) => (s) => s.at(F, [0, 0, 0], () => {
        s.color(C.stone).look(seg > 16 ? smooth(0.15) : {});
        const ph = seg <= 8 ? 0.5 : 0;
        s.lathe([[1.95, 0], [1.95, 0.16], [1.72, 0.2], [1.6, 0.3], [1.66, 0.5], [1.84, 0.6], [1.9, 0.66], [1.9, 0.78], [1.66, 0.78], [1.6, 0.5]], seg, { phase: ph, colors: [C.stone2, C.stone, C.stone2, C.stone2, C.stone2, C.stone, C.stone, C.cream, '#a59ab8'] });
    });
    const water = (seg) => (s) => s.at([F[0], 0.62, F[2]], [0, 0, 0], () => {
        s.color(C.water).look({});
        s.lathe([[1.64, 0], [0, 0]], seg, { phase: seg <= 8 ? 0.5 : 0 });
    });
    const column = (seg) => (s) => s.at([F[0], 0.5, F[2]], [0, 0, 0], () => {
        s.color(C.stone).look(seg > 12 ? smooth(0.2) : {});
        s.lathe([[0.44, 0], [0.44, 0.18], [0.3, 0.26], [0.2, 0.36], [0.19, 0.46], [0.3, 0.62], [0.34, 0.78], [0.28, 0.94], [0.17, 1.06], [0.15, 1.18], [0.24, 1.26], [0.24, 1.34]], seg, { phase: 0.5 });
    });
    const bowl = (seg) => (s) => s.at([F[0], 1.8, F[2]], [0, 0, 0], () => {
        s.color(C.stone).look(seg > 14 ? smooth(0.2) : {});
        const ph = seg <= 8 ? 0.5 : 0;
        s.lathe([[0.2, 0], [0.5, 0.06], [0.78, 0.18], [0.93, 0.34], [1, 0.4], [1, 0.47], [0.88, 0.47], [0.84, 0.4]], seg, { phase: ph, colors: [C.stone2, C.stone2, C.stone2, C.stone, C.cream, C.cream, '#a59ab8'] });
        s.color(C.water).look({}).lathe([[0.86, 0.42], [0, 0.42]], seg, { phase: ph });
        s.color(C.stone).look(seg > 14 ? smooth(0.2) : {});
        s.lathe([[0.16, 0.42], [0.1, 0.6], [0.17, 0.74], [0.2, 0.86], [0.12, 0.99], [0, 1.06]], Math.max(4, seg >> 1), { phase: 0.5 });
    });
    // eight threads of water over the lip, moving down: the drops are lengths of tube
    const JETS = 8;
    function jets(s, t, lvl) {
        const sides = [4, 5, 6, 8][lvl], cuts = [2, 5, 7, 9][lvl], look = [{}, {}, smooth(0.3), smooth(0.5)][lvl];
        for (let j = 0; j < JETS; j++) {
            const a = ((j + 0.5) / JETS) * Math.PI * 2, dir = [Math.sin(a), 0, Math.cos(a)], pts = [], rad = [];
            const at = (u) => { const tt = u * 0.56; return [F[0] + dir[0] * (0.98 + 0.62 * tt), 2.27 + 0.12 * tt - 4.9 * tt * tt - (u > 0.98 ? 0.02 : 0), F[2] + dir[2] * (0.98 + 0.62 * tt)]; };
            for (let i = 0; i <= cuts; i++) {
                const u = i / cuts, w = (u * 3 - t * 2 + j * 0.37) * Math.PI * 2;
                pts.push(at(u)); rad.push((0.05 - 0.012 * u) * (1 + 0.3 * Math.sin(w)));
            }
            s.color(j % 2 ? '#c3def8' : '#9cc6f2').look(look).tube(pts, rad, sides);
        }
        // rings where they fall
        for (let j = 0; j < JETS; j++) {
            const a = ((j + 0.5) / JETS) * Math.PI * 2, n = [4, 6, 10, 14][lvl], u = (t * 2 + j * 0.37) % 1;
            s.color('#d6e9fb').look({}).at([F[0] + Math.sin(a) * 1.33, 0.628, F[2] + Math.cos(a) * 1.33], [0, 0, 0], () => s.lathe([[0.06 + 0.16 * u, 0], [0.03 + 0.16 * u * 0.82, 0.004]], n));
        }
        return s;
    }
    const jetTris = [0, 1, 2, 3].map((l) => jets(EarlyCG.soup(), 0, l).n);

    // ── the orange tree: five clouds of leaves and its oranges ──
    const CLOUDS = [[0, 2.35, 0, 0.82], [-0.62, 1.95, 0.12, 0.6], [0.6, 2.0, 0.2, 0.62], [0.12, 1.86, 0.55, 0.55], [-0.2, 2.75, -0.1, 0.52]];
    const leaves = (seg, rings) => (s) => s.at(TREE, [0, 0, 0], () => CLOUDS.forEach(([x, y, z, r], i) => s.color(i % 2 ? C.leafD : C.leaf).look(seg > 8 ? smooth(0.08) : {}).at([x, y, z], [0, i, 0], () => s.superq(r, r * 0.86, r, 1, 1, seg, rings))));
    const ORANGES = [[-0.95, 1.86, 0.5], [-0.42, 2.12, 0.62], [0.1, 1.72, 1.04], [0.55, 1.86, 0.8], [0.98, 2.2, 0.52], [0.36, 2.42, 0.74], [-0.24, 2.6, 0.62], [-0.52, 2.98, 0.16], [0.2, 2.98, 0.42], [-0.72, 2.42, 0.36], [0.72, 2.62, 0.3], [1.1, 1.78, 0.16]];
    const orange = (i, lvl) => (s) => s.at([TREE[0] + ORANGES[i][0], ORANGES[i][1], TREE[2] + ORANGES[i][2] + (lvl ? 0 : 0.09)], [0.2 * i, i * 0.9, 0.1 * i], () => {
        s.color(C.orange).look(lvl > 1 ? smooth(0.8) : {});
        if (!lvl) s.box(0.24, 0.24, 0.24); else s.superq(0.15, 0.15, 0.15, 1, 1, ...[0, [6, 4], [10, 6], [14, 9]][lvl]);
    });
    const trunk = (seg) => (s) => s.at(TREE, [0, 0, 0], () => {
        s.color(C.trunk).look(seg > 6 ? smooth() : {}).lathe([[0.13, 0.55], [0.1, 0.9], [0.09, 1.5], [0.14, 1.95]], seg, { phase: 0.5 });
        s.color(C.pot).look(seg > 6 ? smooth(0.2) : {}).lathe([[0.36, 0], [0.5, 0.5], [0.56, 0.52], [0.56, 0.64], [0.46, 0.64], [0.44, 0.56], [0, 0.56]], seg * 2, { phase: 0.5, colors: [C.pot, C.pot, C.pot, '#dd7a55', C.trunk, C.trunk] });
    });

    // ── the arcade: seven round arches; n = straight cuts in each arch ──
    const BAY = 2.3, A = 0.78, SP = 1.75, TOP = 3.15, DEEP = 0.55, NB = 8, X0 = -BAY * NB / 2 + 0.6;
    const arch = (b, n) => (s) => {
        const cx = X0 + BAY * (b + 0.5), l = cx - BAY / 2, r = cx + BAY / 2, f = Z, k = Z - DEEP;
        s.color(b % 2 ? C.stone : '#ecd5ae').look({});
        s.quad([l, 0, f], [cx - A, 0, f], [cx - A, TOP, f], [l, TOP, f]); s.quad([cx + A, 0, f], [r, 0, f], [r, TOP, f], [cx + A, TOP, f]);
        const pt = (i) => { const a = Math.PI * (1 - i / n); return n === 1 ? [cx + (i ? A : -A), SP + A * 0.6] : [cx + Math.cos(a) * A, SP + Math.sin(a) * A]; };
        for (let i = 0; i < n; i++) {
            const p = pt(i), q = pt(i + 1);
            s.quad([p[0], p[1], f], [q[0], q[1], f], [q[0], TOP, f], [p[0], TOP, f]);
            const nr = (v) => [cx - v[0], SP - v[1], 0];
            s.color(C.rose).look(n > 6 ? smooth() : {}).quad([q[0], q[1], f], [p[0], p[1], f], [p[0], p[1], k], [q[0], q[1], k], nr(q), nr(p), nr(p), nr(q)); s.color(b % 2 ? C.stone : '#ecd5ae').look({});
        }
        const e = pt(0)[1];
        s.color(C.rose); s.quad([cx - A, 0, f], [cx - A, 0, k], [cx - A, e, k], [cx - A, e, f]); s.quad([cx + A, 0, k], [cx + A, 0, f], [cx + A, e, f], [cx + A, e, k]);
    };
    // the piers' capitals and a keystone ball over each arch: what they sell first
    const knob = (b, seg) => (s) => s.at([X0 + BAY * b, 3.88, Z - 0.1], [0, 0, 0], () => s.color(C.rose).look(seg > 6 ? smooth(0.4) : {}).lathe([[0.16, 0], [0.09, 0.08], [0.19, 0.2], [0.22, 0.32], [0.16, 0.46], [0, 0.54]], seg, { phase: 0.5 }));
    const clock = (seg) => (s) => s.at([-6.1, 7.05, -10.35], [0, 0, 0], () => s.color(C.cream).look(seg > 8 ? smooth(0.3) : {}).at([0, 0, 0], [Math.PI / 2, 0, 0], () => s.lathe([[0.78, 0], [0.78, 0.12], [0.66, 0.16], [0.64, 0.1], [0, 0.1]], seg, { phase: 0.5, colors: [C.ochre, C.ochre, C.ochre, C.cream] })));
    const lamp = (seg) => (s) => s.at(LAMP, [0, 0, 0], () => {
        s.color(C.iron).look(seg > 8 ? smooth(0.6) : {}).lathe([[0.26, 0], [0.26, 0.14], [0.12, 0.3], [0.06, 0.6], [0.05, 2.3], [0.11, 2.4], [0.05, 2.5], [0.18, 2.62]], seg, { phase: 0.5 });
        s.color(C.lamp).look(seg > 8 ? smooth(0.6) : {}).lathe([[0.16, 2.62], [0.28, 2.78], [0.31, 2.95], [0.26, 3.12], [0.12, 3.24]], seg, { phase: 0.5 });
        s.color(C.iron).look({}).lathe([[0.2, 3.24], [0, 3.46]], seg, { phase: 0.5 });
    });

    // ── what never changes: ground, walls, the town going up the hill ──
    const ground = () => make('ground', (s) => {
        s.color('#d8a183').look({}); s.quad([-60, -0.02, 30], [60, -0.02, 30], [60, -0.02, -60], [-60, -0.02, -60]);
        const R = [2.05, 2.5, 3.0, 3.55, 4.1, 4.7, 5.3, 5.95, 6.6, 7.3, 8.0, 8.8, 9.7, 10.7, 11.8, 13, 14.4, 16], cs = ['#eccfa6', '#dba58a', '#e6c096'];
        for (let r = 0; r + 1 < R.length; r++) {
            const n = 30 + r * 5;
            for (let i = 0; i < n; i++) {
                const a = (i + (r % 2) / 2) / n * Math.PI * 2, b = (i + 1 + (r % 2) / 2) / n * Math.PI * 2, p = (x, q) => [F[0] + Math.sin(q) * R[x], 0, F[2] + Math.cos(q) * R[x]];
                if (Math.min(p(r, a)[2], p(r, b)[2], p(r + 1, a)[2], p(r + 1, b)[2]) < Z - 1.7) continue;
                const c = EarlyCG.rgb(cs[(i + r) % 3]), k = 0.96 + 0.05 * ((i * 7 + r * 3) % 4) / 3;
                s.quad(p(r, a), p(r + 1, a), p(r + 1, b), p(r, b), 0, 0, 0, 0, c.map((v) => v * k));
            }
        }
    });
    const house = (s, x, y, z, w, h, d, col, roof, win = 1) => {
        s.color(col).look({}).at([x, y + h / 2, z], [0, 0, 0], () => s.box(w, h, d));
        if (roof === 'hip') s.color(C.pot).at([x, y + h, z], [0, 0, 0], () => { const a = w / 2 + 0.14, b = d / 2 + 0.14, t = [0, Math.min(w, d) * 0.42, 0]; s.tri([-a, 0, b], [a, 0, b], t).tri([a, 0, b], [a, 0, -b], t).tri([a, 0, -b], [-a, 0, -b], t).tri([-a, 0, -b], [-a, 0, b], t); s.quad([-a, 0, -b], [a, 0, -b], [a, 0, b], [-a, 0, b]); });
        else s.color(C.cream).at([x, y + h + 0.06, z], [0, 0, 0], () => s.box(w + 0.16, 0.14, d + 0.16));
        if (win) { const n = Math.max(1, Math.round(w / 1.05)), m = Math.max(1, Math.round(h / 1.35)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) s.color((i * 3 + j * 5 + Math.round(x * 2)) % 4 === 0 ? '#ffd98a' : C.win).at([x + ((i + 0.5) / n - 0.5) * w, y + ((j + 0.55) / m) * h, z + d / 2 + 0.01], [0, 0, 0], () => s.quad([-0.2, -0.3, 0], [0.2, -0.3, 0], [0.2, 0.3, 0], [-0.2, 0.3, 0]));
            const sd = x < 0 ? 1 : -1, nd = Math.max(1, Math.round(d / 1.3)); for (let i = 0; i < nd; i++) for (let j = 0; j < m; j++) s.color((i * 5 + j * 3 + Math.round(x)) % 4 === 0 ? '#ffd98a' : C.win).at([x + sd * (w / 2 + 0.01), y + ((j + 0.55) / m) * h, z + ((i + 0.5) / nd - 0.5) * d], [0, sd * Math.PI / 2, 0], () => s.quad([-0.2, -0.3, 0], [0.2, -0.3, 0], [0.2, 0.3, 0], [-0.2, 0.3, 0])); }
    };
    // the town going up the hill, further and paler: fifteen houses that can be sold (their backs
    // first: hill(0) is what faces the square and from behind there is no town) and carried off.
    // hill(q) is one soup in place, hill(2) the same without Shim's house; Plaza.HOUSES lets a section move them one by one with house()
    const HOUSES = [[-11.5, 1.5, -15, 3.2, 4.4, 3, C.rose, 'hip'], [-8.6, 2.4, -17, 2.8, 5, 3, C.cream, 0], [-3.1, 2, -15.2, 3.2, 3.9, 3, C.ochre, 0], [0.1, 2, -14.6, 2.7, 3.2, 3, C.rose, 'hip'], [3.0, 2, -15.4, 2.8, 4.6, 3, C.cream, 0], [6.0, 1.6, -14.8, 3, 3.5, 3, C.plum, 0], [9.2, 1.6, -15.6, 3.1, 4.8, 3, C.ochre, 'hip'], [-5.2, 5, -20.5, 3, 4, 3, C.plum, 0], [-1.95, 5, -20, 2.7, 3.4, 3, C.cream, 'hip'], [1.95, 5.4, -21, 2.6, 3.8, 3, C.ochre, 0], [4.9, 5, -20.4, 3, 3.3, 3, C.rose, 'hip'], [8.2, 4.6, -21, 3, 3.6, 3, C.cream, 0], [12.4, 3, -19, 3.4, 4.6, 3, C.rose, 0], [-12.5, 4.4, -21.5, 3.4, 4.4, 3, C.ochre, 'hip'],
        [0.03, 5.1, -20.2, 1.1, 3.6, 1.6, C.rose, 'hip']]; // the last one, thirty triangles, arrives on Shim's fingertip and goes in like a book (SLOT)
    const SLOT = -12.5;
    const hill = (q = 1) => make('hill' + q, (s) => {
        if (q) return HOUSES.slice(0, q === 2 ? -1 : undefined).forEach((h) => house(s, ...h));
        const w = hill(1); for (let i = 0; i < w.n; i++) { const c = w.corners(i); if (V.cross(V.sub(c[1], c[0]), V.sub(c[2], c[0]))[2] > 1e-6) s.take(w, i); }
        s.single();
    });
    const town = () => make('town', (s) => {
        const L = X0, R = X0 + BAY * NB, m = (L + R) / 2, w = R - L;
        // the gallery behind the arches, its back wall with a door in each bay
        s.color(C.shade).look({}).quad([L, 0, Z - 1.7], [R, 0, Z - 1.7], [R, TOP, Z - 1.7], [L, TOP, Z - 1.7]);
        for (let b = 0; b < NB; b++) { const cx = L + BAY * (b + 0.5); s.color(C.shadeD).quad([cx - 0.42, 0, Z - 1.68], [cx + 0.42, 0, Z - 1.68], [cx + 0.42, 1.9, Z - 1.68], [cx - 0.42, 1.9, Z - 1.68]); s.color(b % 3 === 1 ? '#ffd98a' : '#8b6d92').quad([cx - 0.3, 1.2, Z - 1.66], [cx + 0.3, 1.2, Z - 1.66], [cx + 0.3, 1.72, Z - 1.66], [cx - 0.3, 1.72, Z - 1.66]); }
        s.color(C.rose).at([m, TOP + 0.1, Z - 0.75], [0, 0, 0], () => s.box(w + 0.3, 0.22, 2.0)); s.color(C.cream).at([m, TOP + 0.42, Z - 0.75], [0, 0, 0], () => s.box(w + 0.1, 0.44, 1.8)); s.color(C.rose).at([m, TOP + 0.68, Z - 0.75], [0, 0, 0], () => s.box(w + 0.3, 0.1, 2.0));
        for (let b = 0; b <= NB; b++) s.color(C.rose).at([L + BAY * b, SP - 0.05, Z + 0.05], [0, 0, 0], () => s.box(0.84, 0.14, 0.12)), s.color(C.stone2).at([L + BAY * b, 0.16, Z + 0.06], [0, 0, 0], () => s.box(0.84, 0.32, 0.14));
        // two wings close the square at the sides
        house(s, L - 2.2, 0, Z + 0.6, 4.2, 5.2, 4.4, C.ochre, 'hip'); house(s, R + 2.4, 0, Z + 0.9, 4.6, 4.6, 4.8, C.rose, 'hip');
        // the clock tower
        s.color(C.stone).at([-6.1, 4.6, -11.6], [0, 0, 0], () => s.box(2.3, 9.2, 2.3)); s.color(C.rose).at([-6.1, 5.85, -11.6], [0, 0, 0], () => s.box(2.6, 0.22, 2.6)); s.color(C.rose).at([-6.1, 8.3, -11.6], [0, 0, 0], () => s.box(2.6, 0.22, 2.6));
        s.color(C.shadeD).at([-6.1, 8.75, -10.44], [0, 0, 0], () => s.quad([-0.5, -0.35, 0], [0.5, -0.35, 0], [0.5, 0.35, 0], [-0.5, 0.35, 0]));
        s.color(C.pot).at([-6.1, 9.2, -11.6], [0, Math.PI / 4, 0], () => s.lathe([[0, 0.01], [1.95, 0], [0, 1.7]], 4));
        // the other side of the square, behind the camera: only the chrome ever sees it
        s.within(EarlyCG.frame([0, 0, 0], [0, Math.PI, 0]), () => { for (const h of [[-9.4, 0, -13, 3.4, 5.2, 3, C.ochre, 'hip'], [-5.9, 0, -13, 3.2, 7.4, 3, C.rose, 0], [-2.5, 0, -13, 3.2, 4.8, 3, C.cream, 'hip'], [0.8, 0, -13, 3, 6.6, 3, C.plum, 0], [4.1, 0, -13, 3.2, 5.0, 3, C.cream, 'hip'], [7.4, 0, -13, 3.2, 7.6, 3, C.ochre, 0], [10.8, 0, -13, 3.4, 5, 3, C.rose, 'hip']]) house(s, ...h); });
        // the hill they stand on and the ones beyond
        const ridge = (z, y, pts, col) => { s.color(col).look({}); for (let i = 0; i + 1 < pts.length; i++) s.quad([pts[i][0], y, z], [pts[i + 1][0], y, z], [pts[i + 1][0], pts[i + 1][1], z - 2], [pts[i][0], pts[i][1], z - 2]); };
        ridge(-16.5, 0, [[-40, 3], [-24, 4.6], [-14, 5.6], [-4, 6.4], [6, 6.2], [16, 4.8], [28, 3.6], [44, 2]], '#6d7f63');
        ridge(-34, 0, [[-70, 9], [-44, 13.5], [-30, 10.5], [-15, 14.5], [0, 11.6], [13, 15.5], [27, 11], [46, 14], [70, 8]], '#7a6a86');
    });
    // the clock's hands are lines: 'hour' in hours, or the film's own evening
    function hands(w, hour) {
        const c = [-6.1, 7.05, -10.2], h = (a, l) => w.line(c, [c[0] + Math.sin(a) * l, c[1] + Math.cos(a) * l, c[2]], C.shadeD, 2.4);
        h((hour / 12) * Math.PI * 2, 0.34); h((hour % 1) * Math.PI * 2, 0.52);
    }
    // ── the things that can be spent, poorest first ──
    const THINGS = {
        column: [4, 8, 16, 36].map((n) => column(n)), basin: [6, 12, 28, 60].map((n) => basin(n)), water: [6, 12, 28, 60].map((n) => water(n)), bowl: [6, 8, 20, 44].map((n) => bowl(n)),
        leaves: [[4, 2], [6, 4], [10, 6], [18, 12]].map((a) => leaves(...a)), trunk: [4, 6, 10, 14].map((n) => trunk(n)), clock: [4, 8, 20, 40].map((n) => clock(n)), lamp: [4, 6, 12, 20].map((n) => lamp(n)),
    };
    ORANGES.forEach((_, i) => (THINGS['orange' + i] = [0, 1, 2, 3].map((l) => orange(i, l))));
    for (let b = 0; b < NB; b++) THINGS['arch' + b] = [1, 3, 8, 22].map((n) => arch(b, n));
    for (let b = 0; b <= NB; b++) THINGS['knob' + b] = [4, 6, 10, 14].map((n) => knob(b, n));
    const NAMES = Object.keys(THINGS), mesh = (name, q) => make(name + ':' + q, THINGS[name][q]);
    const N = Object.fromEntries(NAMES.map((n) => [n, [0, 1, 2, 3].map((q) => mesh(n, q).n)])); N.jets = jetTris;
    const CASE = [1.42, 0, -0.35], HILL = [hill(0).n, hill(1).n];
    // her name in chiselled letters, and what each one is worth
    const nameText = (w) => EarlyCG.soup().color('#ffc23d').text(w, 1.75, 0.45, { weight: 1.6, side: '#c9603f' }), NAME = [...'TRIS'].map((c) => nameText(c).n);
    // the places of the film (metres). LANE: every haul walks along z = LANE; the porters' BENCH
    // is where it starts; WELL: the round of paving under Tris that goes down; TIP: the point of
    // the clock tower, where the ball lives; EYE: the camera of the approved front view
    const LANE = 2.7, BENCH = [-5.6, 0, 2.7], WELL = { x: 0.5, z: 0, r: 1.75, depth: 1.5 }, TIP = [-6.1, 10.9, -11.6], SIGN = [-0.35, 4.35, -4.4];
    function draw(F, { skip = [], q = {}, set = true, hour = 7.4 + F.bar * 0.012 } = {}) {
        const lv = (n) => q[n] ?? Score.thing(n, F.t), out = (n) => skip.some((k) => n === k || (k.endsWith('*') && n.startsWith(k.slice(0, -1))));
        if (set) { F.ground.push(ground()); F.still.push(town()); if (!out('hill') && Score.n('hill', F.t)) F.still.push(hill(Score.n('hill', F.t) < HILL[1] ? 0 : F.bar < SLOT ? 2 : 1)); }
        for (const n of NAMES) if (!out(n) && lv(n) >= 0) (n.startsWith('arch') ? F.still : F.cast).push(mesh(n, lv(n)));
        if (!out('jets')) jets(F.loose, F.t, lv('jets'));
        if (!out('clock')) hands(F.lines, hour);
    }
    return { C, F, TREE, LAMP, Z, BAY, NB, X0, TOP, CASE, LANE, BENCH, WELL, TIP, SIGN, HILL, HOUSES, SLOT, NAME, nameText, hill, arch, knob, ORANGES, NAMES, N, mesh, make, house, ground, town, jets, hands, draw };
})();
