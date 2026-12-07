// i-ran · the video shop's clerk, as the customer at the counter sees him (the `counter` view of
// sets/videoshop.js). Global: Clerk. Needs Cel, CelPaint, Hand3.
//
// A young man in the shop's apron (navy, the shop's mark in pink on the bib's pocket, two pens
// in it) over a white shirt whose sleeves are rolled up above the elbow. The customer stands a
// quarter of a metre from the counter and looks down at it, so the frame cuts the clerk at the
// chest: what is seen of him is the apron's bib and waistband, the shirt at his sides, his upper
// arms going up out of the frame, his forearms and his hands on the counter. His hands come out
// of his arms and his arms out of his body: everything is a thing in the room's metres (x towards
// the customer, y up, z to the clerk's left, which is our right) drawn by the view's camera.
//
//   Clerk.shoulders(lean)          his two shoulder joints [right, left]; lean { x, z }: how far
//                                  his chest goes towards the customer and sideways
//   Clerk.body(g, c, L, o)         his middle behind the counter (draw it between what is beyond
//                                  the counter and its top); o.lean; L(col, k) the room's light
//   Clerk.arm(g, c, arm, L, o)     one arm: its rolled sleeve on the upper arm, then the forearm
//                                  and the hand (Hand3) with their shadow on the counter
//   Clerk.ARM                      the bones' lengths and the hand's size
const Clerk = (() => {
    const P = CelPaint, clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), lerp = (a, b, u) => a + (b - a) * u;
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
    const len = (a) => Math.hypot(a[0], a[1], a[2]), unit = (a) => mul(a, 1 / (len(a) || 1));

    // where he stands: square to the counter, the middle of him 2 cm to our right of the mat's
    // middle, his belly 4 cm behind the counter's far edge (x −1.95)
    const AT = { x: -2.1, z: 0.02 }, HD = 0.112, HIP = 0.9, SHY = 1.43;
    // half his width at a height (the torso is round: a little less at the waist, more at the chest)
    const HW = (y) => (y < 1.0 ? lerp(0.15, 0.158, clamp((y - 0.86) / 0.14)) : lerp(0.158, 0.172, clamp((y - 1.0) / 0.32)));
    const ARM = { upper: 0.3, fore: 0.258, size: 1.04 };
    const C = {
        // (the shades are the paint darker and warm-neutral, as the genre's catalogue had them: no lavender)
        shirt: '#f4efe6', shirtShade: '#c8baa8', apron: '#3c4568', apronShade: '#232840', apronLight: '#4d5780', stitch: '#8d96b0',
        pink: '#e9a2ac', paper: '#f6efdf', pen: '#3e4a70', marker: '#cf7a86', cap: '#ecd078',
        skin: '#f7d0c6', skinShade: '#dc9c8c', nail: '#fbe6de',   // lands lighter and pinker than the room, as skin does on the print reference
    };
    const lean0 = { x: 0, z: 0 };
    const shoulders = (lean = lean0) => [-1, 1].map((sd) => [AT.x + 0.012 + lean.x, SHY - 0.12 * Math.abs(lean.x), AT.z + sd * 0.168 + lean.z * 1.1]);
    // the middle of the torso at a height, as he leans from the hips
    const mid = (y, lean) => { const k = clamp((y - HIP) / (SHY - HIP)); return [AT.x + lean.x * k, y, AT.z + lean.z * k]; };
    // a place on the front of him: s across (−1 his right side, our left; 1 his left), at height y
    const front = (s, y, lean, out = 0) => { const m = mid(y, lean), hw = HW(y), sc = clamp(Math.abs(s), 0, 1); return [m[0] + (HD + out) * Math.sqrt(Math.max(0, 1 - sc * sc)), y, m[2] + s * (hw + out * 0.5)]; };

    /** His middle behind the counter. */
    function body(g, c, L, o = {}) {
        const lean = o.lean ?? lean0, col = (k, s = 0) => P.css(L(P.C(k), s)), Y0 = 0.84, Y1 = 1.5, n = 14;
        const ys = Array.from({ length: n + 1 }, (_, i) => lerp(Y0, Y1, i / n)), pt = (p) => c.pt(p);
        // the apron's plan: a skirt from the waistband down, the bib up from it (navy cotton)
        const WB = [0.983, 1.018];   // the waistband
        const bibW = (y) => 0.66 - 0.05 * clamp((y - 1.02) / 0.3);
        // a piece of cloth on the front of him, between s0 and s1 across (numbers, or functions of
        // the height) and y0 and y1 up, out off his skin: its outline runs along his round front
        // (up one side, across the top, down the other, back across the foot), never as a chord
        // between his sides, which lays the cloth flat through the middle of him
        const apronIn = (s0, s1, y0, y1, out, m = 6, n = 16) => {
            const S0 = (y) => (typeof s0 === 'function' ? s0(y) : s0), S1 = (y) => (typeof s1 === 'function' ? s1(y) : s1), Pt = (sv, y) => pt(front(sv, y, lean, out)), o = [];
            for (let i = 0; i <= m; i++) { const y = lerp(y0, y1, i / m); o.push(Pt(S0(y), y)); }
            for (let k = 1; k < n; k++) o.push(Pt(lerp(S0(y1), S1(y1), k / n), y1));
            for (let i = m; i >= 0; i--) { const y = lerp(y0, y1, i / m); o.push(Pt(S1(y), y)); }
            for (let k = n - 1; k > 0; k--) o.push(Pt(lerp(S0(y0), S1(y0), k / n), y0));
            return o;
        };
        // a band across him whose upper edge is yTop(s) (a function, for a wavy edge) and lower edge y1
        const across = (s0, s1, yTop, y1, out, m = 28) => {
            const a = [], b = [];
            for (let i = 0; i <= m; i++) { const sv = lerp(s0, s1, i / m); a.push(pt(front(sv, yTop(sv), lean, out))); b.push(pt(front(sv, typeof y1 === 'function' ? y1(sv) : y1, lean, out))); }
            return a.concat(b.reverse());
        };

        // ---- the shirt: his torso's outline. Its shade (one tone, hard-edged): the sides turning
        // away, wider up at the armpits; and a strip beside each edge of the bib, which stands a
        // little off the shirt and keeps the light off it
        const side = (sd) => ys.map((y) => pt(front(sd * 0.985, y, lean, 0.004)));
        const torso = side(-1).concat(side(1).reverse());
        const shadeSide = (sd) => {
            const outer = side(sd), inner = ys.map((y) => pt(front(sd * (y < 1.02 ? 0.8 : 0.74 - 0.12 * clamp((y - 1.1) / 0.25)), y, lean, 0.006)));
            return outer.concat(inner.reverse());
        };
        const bibEdge = (sd) => apronIn((y) => sd * (bibW(y) - 0.01), (y) => sd * (bibW(y) + 0.075), WB[1], Y1, 0.007);
        Cel.piece(g, { shape: torso.map(([x, y]) => [x, y]), fill: col(C.shirt), shade: [[shadeSide(-1), col(C.shirtShade)], [shadeSide(1), col(C.shirtShade)], [bibEdge(-1), col(C.shirtShade)], [bibEdge(1), col(C.shirtShade)]], line: { w: Cel.LINE }, seed: 'ck-t' });
        // the shirt blousing over the waistband at his sides: two short soft folds each side
        for (const sd of [-1, 1]) for (const [s0, y0, s1, y1] of [[0.83, 1.03, 0.9, 1.07], [0.86, 1.08, 0.95, 1.1]]) Cel.line(g, [pt(front(sd * s0, y0, lean, 0.006)), pt(front(sd * (s0 + s1) / 2, (y0 + y1) / 2 + 0.006, lean, 0.006)), pt(front(sd * s1, y1, lean, 0.006))], { w: Cel.FINE, seed: 'ck-f' + sd + y0 });

        // ---- the apron, with volume: one shade tone with hard edges where the cloth turns away
        // from the light overhead (his chest rounds off at the sides and tucks in under to the
        // waist; the cloth bunches over the waistband and hangs in gathers under it; the
        // pocket and the band each throw a shade under them) and the folds the ties pull
        const dark = col(C.apronShade, -0.2);
        const skirt = apronIn(-0.965, 0.965, Y0, WB[0], 0.009);
        const bib = apronIn((y) => -bibW(y), (y) => bibW(y), WB[1] - 0.004, Y1, 0.012);
        const chest = (sd) => apronIn((y) => sd * lerp(0.36, 0.5, clamp((y - WB[1]) / (Y1 - WB[1]))), (y) => sd * (bibW(y) + 0.02), WB[1] - 0.004, Y1, 0.012, 10);
        const bunch = across(-0.72, 0.72, (sv) => WB[1] + 0.02 + 0.007 * Math.sin(sv * 17 + 0.6) + 0.004 * Math.sin(sv * 41), WB[1] - 0.006, 0.012);
        const PK = { s0: 0.04, s1: 0.5, y0: 1.035, y1: 1.098 }, pq = (sv, y) => pt(front(sv, y, lean, 0.016));
        const underPocket = apronIn(PK.s0 + 0.03, PK.s1 + 0.015, PK.y0 - 0.011, PK.y0 + 0.001, 0.012, 2, 8);
        // the pull folds from his chest's sides down towards the middle of his waist: a line with a sliver of shade under it
        const PULL = [[0.6, 1.17, 0.3, 1.05], [0.56, 1.24, 0.22, 1.1]];
        const pullShade = (sd, [s0, y0, s1, y1]) => [pt(front(sd * s0, y0, lean, 0.012)), pt(front(sd * s1, y1, lean, 0.012)), pt(front(sd * (s1 + 0.07), y1 - 0.004, lean, 0.012)), pt(front(sd * (s0 + 0.015), y0 - 0.016, lean, 0.012))];
        Cel.piece(g, {
            shape: bib, fill: col(C.apron),
            shade: [[chest(-1), dark], [chest(1), dark], [bunch, dark], [underPocket, dark], ...[-1, 1].flatMap((sd) => PULL.map((f) => [pullShade(sd, f), dark]))],
            inside: (gg) => [-1, 1].forEach((sd) => PULL.forEach(([s0, y0, s1, y1], i) => Cel.line(gg, [pt(front(sd * s0, y0, lean, 0.012)), pt(front(sd * (s0 + s1) / 2, (y0 + y1) / 2 - 0.004, lean, 0.012)), pt(front(sd * s1, y1, lean, 0.012))], { w: Cel.FINE, seed: 'ck-pl' + sd + i, taper: [0.5, 0.5] }))),
            line: { w: Cel.LINE }, seed: 'ck-b',
        });
        // the skirt: its sides turning away, the band's shade under it, and a gather under each fold
        const turn = (s0, s1, y0, y1, out) => [apronIn(-s1, -s0, y0, y1, out), apronIn(s0, s1, y0, y1, out)];
        const GATHER = [-0.62, -0.3, 0.08, 0.36, 0.66];
        const overhang = across(-0.97, 0.97, () => WB[0] + 0.002, (sv) => WB[0] - 0.016 - 0.006 * Math.sin(sv * 13 + 1.1), 0.009);
        const gather = (sv, i) => [pt(front(sv - 0.005, WB[0] - 0.003, lean, 0.01)), pt(front(sv + 0.03, WB[0] - (i % 2 ? 0.05 : 0.08), lean, 0.01)), pt(front(sv + 0.075, WB[0] - 0.003, lean, 0.01))];
        Cel.piece(g, { shape: skirt, fill: col(C.apron), shade: [...turn(0.74, 0.97, Y0, WB[0], 0.009).map((sh) => [sh, dark]), [overhang, dark], ...GATHER.map((sv, i) => [gather(sv, i), dark])], line: { w: Cel.LINE }, seed: 'ck-s' });
        // the bib's hem: a row of stitches a centimetre inside each edge
        for (const sd of [-1, 1]) {
            const pts = ys.filter((y) => y > WB[1] + 0.01).map((y) => pt(front(sd * (bibW(y) - 0.035), y, lean, 0.013)));
            Cel.line(g, pts, { w: Cel.FINE * 0.7, color: col(C.stitch), seed: 'ck-st' + sd, taper: [0, 0], tip: 1, profile: (u) => (Math.floor(u * 40) % 2 ? 0 : 1) });
        }
        // the waistband, folded over and stitched, and its ties going round his sides to his back
        // (round him: its top catches the light, its lower half turns under)
        const band = apronIn(-1.0, 1.0, WB[0], WB[1], 0.013, 2);
        Cel.piece(g, { shape: band, fill: col(C.apronLight), shade: [...turn(0.8, 1.0, WB[0], WB[1], 0.013).map((sh) => [sh, col(C.apron, -0.2)]), [apronIn(-1.0, 1.0, WB[0] - 0.002, WB[0] + 0.015, 0.013, 2), col(C.apron, -0.1)]], line: { w: Cel.LINE }, seed: 'ck-w' });
        for (const y of [WB[0] + 0.006, WB[1] - 0.006]) Cel.line(g, [-0.9, -0.45, 0, 0.45, 0.9].map((s) => pt(front(s, y, lean, 0.014))), { w: Cel.FINE * 0.6, color: col(C.stitch), seed: 'ck-ws' + y, taper: [0, 0], tip: 1, profile: (u) => (Math.floor(u * 52) % 2 ? 0 : 1) });
        // gathers under the waistband where the ties pull the skirt in: short folds, alternate lengths
        [-0.62, -0.3, 0.08, 0.36, 0.66].forEach((s, i) => Cel.line(g, [pt(front(s, WB[0] - 0.003, lean, 0.01)), pt(front(s + 0.03, WB[0] - (i % 2 ? 0.05 : 0.08), lean, 0.01))], { w: Cel.FINE, seed: 'ck-g' + i, taper: [0.05, 0.5] }));

        // the pocket on the bib (his left, our right), stitched on, the shop's mark on it, two pens in it
        const along = (sa, sb, y, k = 8) => Array.from({ length: k + 1 }, (_, i) => pq(lerp(sa, sb, i / k), y));
        const pocket = [...along(PK.s0, PK.s1, PK.y1), pq(PK.s1, PK.y0 + 0.008), ...along(PK.s1 - 0.03, PK.s0 + 0.03, PK.y0), pq(PK.s0, PK.y0 + 0.008)];
        // the pens first: they stand in the pocket, their tops over its mouth
        const pen = (s, h, w, body, cap, seed) => {
            const a = pq(s - w, PK.y1 - 0.01), b = pq(s + w, PK.y1 - 0.01), cTop = pq(s + w, PK.y1 + h), dTop = pq(s - w, PK.y1 + h);
            Cel.piece(g, { shape: [[a[0], a[1], 1], [b[0], b[1], 1], [cTop[0], cTop[1]], [(cTop[0] + dTop[0]) / 2, (cTop[1] + dTop[1]) / 2 - 2], [dTop[0], dTop[1]]], fill: body, line: { w: Cel.FINE }, seed });
            const k0 = pq(s - w * 0.9, PK.y1 + h * 0.55), k1 = pq(s + w * 0.9, PK.y1 + h * 0.55);
            Cel.line(g, [k0, k1], { w: Cel.FINE * 0.8, seed: seed + 'k' });
            return { cap: [pq(s, PK.y1 + h * 0.2), pq(s, PK.y1 + h * 0.95)], capCol: cap };
        };
        const p1 = pen(0.15, 0.042, 0.03, col(C.pen), col(C.paper), 'ck-p1'), p2 = pen(0.3, 0.032, 0.04, col(C.marker), col(C.cap), 'ck-p2');
        Cel.line(g, p1.cap, { w: Cel.FINE * 0.9, color: col(C.paper), seed: 'ck-clip' });     // the ballpoint's clip
        Cel.piece(g, { shape: pocket, fill: col(C.apron), shade: [[[...along(PK.s0, PK.s1, PK.y1), ...along(PK.s1, PK.s0, PK.y1 - 0.01)], col(C.apronShade, -0.2)], [[...along(PK.s0, PK.s1, PK.y0 + 0.012), ...along(PK.s1, PK.s0, PK.y0 - 0.002)], col(C.apronShade, -0.2)]], line: { w: Cel.FINE }, seed: 'ck-pk' });
        Cel.line(g, [pq(PK.s0 + 0.035, PK.y1 - 0.004), pq(PK.s1 - 0.035, PK.y1 - 0.004)], { w: Cel.FINE * 0.6, color: col(C.stitch), seed: 'ck-pks', taper: [0, 0], tip: 1, profile: (u) => (Math.floor(u * 18) % 2 ? 0 : 1) });
        // the shop's mark: a pink ring with a tape in it
        const mk = pq((PK.s0 + PK.s1) / 2, (PK.y0 + PK.y1) / 2 - 0.004), r = Math.abs(pq(PK.s0 + 0.12, PK.y0)[0] - pq(PK.s0, PK.y0)[0]);
        g.save(); g.fillStyle = col(C.pink); g.beginPath(); g.ellipse(mk[0], mk[1], r * 0.9, r * 0.62, 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = col(C.apron); g.fillRect(mk[0] - r * 0.42, mk[1] - r * 0.24, r * 0.84, r * 0.48);
        g.fillStyle = col(C.pink); for (const dx of [-0.2, 0.2]) { g.beginPath(); g.arc(mk[0] + dx * r, mk[1], r * 0.1, 0, Math.PI * 2); g.fill(); }
        g.restore();
        // a pull fold on the bib towards the arm that reaches furthest
        const pull = clamp(Math.abs(lean.z) / 0.04) * 0.8 + 0.2, sdp = lean.z >= 0 ? 1 : -1;
        Cel.line(g, [pt(front(sdp * 0.18, 1.04, lean, 0.013)), pt(front(sdp * 0.4, 1.08, lean, 0.013)), pt(front(sdp * (0.4 + 0.18 * pull), 1.12, lean, 0.013))], { w: Cel.FINE, seed: 'ck-pf', taper: [0.4, 0.4] });
    }

    // ---- an arm: the rolled sleeve on the upper arm, then the forearm and hand
    // The upper arm as the camera sees a round thing along it: its two edges a radius either
    // side of its line on the screen (the radius at the distance of each end).
    const tube = (c, a, b, ra, rb) => {
        const A = c.pt(a), B = c.pt(b), sa = c.scaleAt(a), sb = c.scaleAt(b), dx = B[0] - A[0], dy = B[1] - A[1], dl = Math.hypot(dx, dy) || 1, nx = -dy / dl, ny = dx / dl;
        return { A, B, nx, ny, pts: [[A[0] + nx * ra * sa, A[1] + ny * ra * sa], [B[0] + nx * rb * sb, B[1] + ny * rb * sb], [B[0] - nx * rb * sb, B[1] - ny * rb * sb], [A[0] - nx * ra * sa, A[1] - ny * ra * sa]] };
    };
    // the light on his skin, and the way it falls to the counter (what he holds throws its shadow the same way: SHADOW)
    const LIGHT = [-0.35, 0.9, 0.08], FALL = [0.22, -0.95, 0.12], SHADOW = { fall: FALL, color: '#3d2e28', alpha: 0.28 };
    function arm(g, c, A, L, o = {}) {
        const col = (k, s = 0) => P.css(L(P.C(k), s)), S = A.shoulder, E = A.elbow, up = unit(sub(S, E)), seed = o.seed ?? 'ca';
        // the sleeve up out of the frame and its roll; the bare arm between the roll and the
        // elbow is the hand's picture's (Hand3: it melts into the forearm at the elbow), hidden
        // inside the sleeve by a box along it
        const at = (d) => add(E, mul(up, d));
        const sleeve = tube(c, at(0.105), S, 0.046, 0.052), roll = tube(c, at(0.045), at(0.108), 0.05, 0.051);
        Cel.piece(g, { shape: sleeve.pts, fill: col(C.shirt), shade: [[[sleeve.pts[0], sleeve.pts[1], [lerp(sleeve.pts[1][0], sleeve.pts[2][0], 0.3), lerp(sleeve.pts[1][1], sleeve.pts[2][1], 0.3)], [lerp(sleeve.pts[0][0], sleeve.pts[3][0], 0.35), lerp(sleeve.pts[0][1], sleeve.pts[3][1], 0.35)]], col(C.shirtShade)]], line: { w: Cel.LINE }, seed: seed + 's' });
        // the roll: a fat band of folded cloth, two folds round it, its lower edge a little ragged
        const rp = roll.pts, mid2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
        Cel.piece(g, { shape: [rp[0], mid2(rp[0], rp[1], 0.5), rp[1], rp[2], mid2(rp[3], rp[2], 0.5), rp[3]], fill: col(C.shirt), shade: [[[rp[0], mid2(rp[0], rp[1], 0.5), rp[1], mid2(rp[1], rp[2], 0.32), mid2(rp[0], rp[3], 0.32)], col(C.shirtShade)]], line: { w: Cel.LINE }, seed: seed + 'r' });
        for (const u of [0.38, 0.7]) Cel.line(g, [mid2(rp[3], rp[0], 0.1), mid2(mid2(rp[3], rp[2], u), mid2(rp[0], rp[1], u), 0.5), mid2(rp[2], rp[1], 0.12)].map((p, i) => (i === 1 ? [p[0] + roll.nx * 0, p[1] + 2.5] : p)), { w: Cel.FINE, seed: seed + 'rf' + u, taper: [0.3, 0.3] });
        // the forearm and the hand, from the view's camera; their shadow on the counter
        const V = Hand3.view(c), Lu = len(sub(S, E)), side1 = unit(Math.abs(up[1]) < 0.9 ? [up[2], 0, -up[0]] : [1, 0, 0]), side2 = [up[1] * side1[2] - up[2] * side1[1], up[2] * side1[0] - up[0] * side1[2], up[0] * side1[1] - up[1] * side1[0]];
        const sleeveBox = { c: at((0.046 + Lu) / 2), ax: [up, side1, side2], h: [(Lu - 0.046) / 2, 0.05, 0.05] };
        Hand3.draw(g, V.arm({ ...A, bare: 0.1 }), V.cam, {
            fill: col(C.skin, 0.3), shade: col(C.skinShade, 0.3), nail: col(C.nail, 0.5), seed, light: V.dir(LIGHT), behind: [sleeveBox, ...(o.behind ?? [])].map(V.box),
            shadow: o.shadow === false ? null : { plane: V.plane([0, 1, 0], [0, o.floor ?? 0.95, 0]), light: V.dir(FALL), color: SHADOW.color, alpha: SHADOW.alpha, solid: o.solid },
        });
    }
    return { AT, ARM, C, SHADOW, shoulders, body, arm };
})();
