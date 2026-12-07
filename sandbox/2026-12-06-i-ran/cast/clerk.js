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
        shirt: '#f6f2ee', shirtShade: '#cfc6dc', apron: '#44508c', apronShade: '#2f366c', apronLight: '#5a66a6', stitch: '#97a3d8',
        pink: '#f3a9c0', paper: '#fbf5ea', pen: '#474c88', marker: '#dd7f98', cap: '#f4d87f',
        skin: '#efcab9', skinShade: '#d5a597', nail: '#f8e6de',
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
        // ---- the shirt: his torso's outline, the sides of it turning away in the shade tone
        const side = (sd) => ys.map((y) => pt(front(sd * 0.985, y, lean, 0.004)));
        const torso = side(-1).concat(side(1).reverse());
        const shadeSide = (sd) => {
            const outer = side(sd), inner = ys.map((y) => pt(front(sd * (y < 1.02 ? 0.8 : 0.72 - 0.06 * clamp((y - 1.1) / 0.2)), y, lean, 0.006)));
            return outer.concat(inner.reverse());
        };
        Cel.piece(g, { shape: torso.map(([x, y]) => [x, y]), fill: col(C.shirt), shade: [[shadeSide(-1), col(C.shirtShade)], [shadeSide(1), col(C.shirtShade)]], line: { w: Cel.LINE }, seed: 'ck-t' });
        // the shirt blousing over the waistband at his sides: two short soft folds each side
        for (const sd of [-1, 1]) for (const [s0, y0, s1, y1] of [[0.83, 1.03, 0.9, 1.07], [0.86, 1.08, 0.95, 1.1]]) Cel.line(g, [pt(front(sd * s0, y0, lean, 0.006)), pt(front(sd * (s0 + s1) / 2, (y0 + y1) / 2 + 0.006, lean, 0.006)), pt(front(sd * s1, y1, lean, 0.006))], { w: Cel.FINE, seed: 'ck-f' + sd + y0 });

        // ---- the apron: a skirt from the waistband down, the bib up from it; navy cotton
        const apronIn = (s0, s1, y0, y1, out, m = 6) => {
            const a = [], b = [];
            for (let i = 0; i <= m; i++) { const y = lerp(y0, y1, i / m); a.push(pt(front(typeof s0 === 'function' ? s0(y) : s0, y, lean, out))); b.push(pt(front(typeof s1 === 'function' ? s1(y) : s1, y, lean, out))); }
            return a.concat(b.reverse());
        };
        const WB = [0.983, 1.018];   // the waistband
        const skirt = apronIn(-0.965, 0.965, Y0, WB[0], 0.009);
        const bibW = (y) => 0.66 - 0.05 * clamp((y - 1.02) / 0.3);
        const bib = apronIn((y) => -bibW(y), (y) => bibW(y), WB[1] - 0.004, Y1, 0.012);
        // the shade on the cloth where it turns away from us, wider under the arms
        const turn = (s0, s1, y0, y1, out) => [apronIn(-s1, -s0, y0, y1, out), apronIn(s0, s1, y0, y1, out)];
        Cel.piece(g, { shape: skirt, fill: col(C.apron), shade: turn(0.74, 0.97, Y0, WB[0], 0.009).map((s) => [s, col(C.apronShade, -0.2)]), line: { w: Cel.LINE }, seed: 'ck-s' });
        Cel.piece(g, { shape: bib, fill: col(C.apron), shade: [...turn(bibW(1.2) - 0.1, bibW(1.2), WB[1], Y1, 0.012).map((s) => [s, col(C.apronShade, -0.2)]), [apronIn(-0.6, 0.6, WB[1] - 0.004, WB[1] + 0.012, 0.012), col(C.apronShade, -0.2)]], line: { w: Cel.LINE }, seed: 'ck-b' });
        // the bib's hem: a row of stitches a centimetre inside each edge
        for (const sd of [-1, 1]) {
            const pts = ys.filter((y) => y > WB[1] + 0.01).map((y) => pt(front(sd * (bibW(y) - 0.035), y, lean, 0.013)));
            Cel.line(g, pts, { w: Cel.FINE * 0.7, color: col(C.stitch), seed: 'ck-st' + sd, taper: [0, 0], tip: 1, profile: (u) => (Math.floor(u * 40) % 2 ? 0 : 1) });
        }
        // the waistband, folded over and stitched, and its ties going round his sides to his back
        const band = apronIn(-1.0, 1.0, WB[0], WB[1], 0.013, 2);
        Cel.piece(g, { shape: band, fill: col(C.apronLight), shade: turn(0.8, 1.0, WB[0], WB[1], 0.013).map((s) => [s, col(C.apron, -0.2)]), line: { w: Cel.LINE }, seed: 'ck-w' });
        for (const y of [WB[0] + 0.006, WB[1] - 0.006]) Cel.line(g, [-0.9, -0.45, 0, 0.45, 0.9].map((s) => pt(front(s, y, lean, 0.014))), { w: Cel.FINE * 0.6, color: col(C.stitch), seed: 'ck-ws' + y, taper: [0, 0], tip: 1, profile: (u) => (Math.floor(u * 52) % 2 ? 0 : 1) });
        // gathers under the waistband where the ties pull the skirt in: short folds, alternate lengths
        [-0.62, -0.3, 0.08, 0.36, 0.66].forEach((s, i) => Cel.line(g, [pt(front(s, WB[0] - 0.003, lean, 0.01)), pt(front(s + 0.03, WB[0] - (i % 2 ? 0.05 : 0.08), lean, 0.01))], { w: Cel.FINE, seed: 'ck-g' + i, taper: [0.05, 0.5] }));

        // the pocket on the bib (his left, our right), stitched on, the shop's mark on it, two pens in it
        const PK = { s0: 0.04, s1: 0.5, y0: 1.035, y1: 1.098 }, pq = (s, y) => pt(front(s, y, lean, 0.016));
        const pocket = [pq(PK.s0, PK.y1), pq(PK.s1, PK.y1), pq(PK.s1, PK.y0 + 0.008), pq(PK.s1 - 0.03, PK.y0), pq(PK.s0 + 0.03, PK.y0), pq(PK.s0, PK.y0 + 0.008)];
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
        Cel.piece(g, { shape: pocket, fill: col(C.apron), shade: [[[pq(PK.s0, PK.y1), pq(PK.s1, PK.y1), pq(PK.s1, PK.y1 - 0.008), pq(PK.s0, PK.y1 - 0.008)], col(C.apronShade, -0.2)]], line: { w: Cel.FINE }, seed: 'ck-pk' });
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
    const LIGHT = [-0.35, 0.9, 0.08], FALL = [0.22, -0.95, 0.12], SHADOW = { fall: FALL, color: '#3a2f55', alpha: 0.24 };
    function arm(g, c, A, L, o = {}) {
        const col = (k, s = 0) => P.css(L(P.C(k), s)), S = A.shoulder, E = A.elbow, up = unit(sub(S, E)), seed = o.seed ?? 'ca';
        // the bare arm between the roll and the elbow, then the roll, then the sleeve up out of the frame
        const at = (d) => add(E, mul(up, d));
        const bare = tube(c, at(0), at(0.06), 0.034, 0.036);
        Cel.piece(g, { shape: bare.pts.map((p, i) => (i === 1 || i === 2 ? [p[0], p[1]] : [p[0], p[1], 1])), fill: col(C.skin), shade: [], line: false, seed: seed + 'b' });
        Cel.line(g, [bare.pts[0], bare.pts[1]], { w: Cel.LINE, seed: seed + 'b0' });
        Cel.line(g, [bare.pts[3], bare.pts[2]], { w: Cel.LINE, seed: seed + 'b1' });
        const sleeve = tube(c, at(0.105), S, 0.046, 0.052), roll = tube(c, at(0.045), at(0.108), 0.05, 0.051);
        Cel.piece(g, { shape: sleeve.pts, fill: col(C.shirt), shade: [[[sleeve.pts[0], sleeve.pts[1], [lerp(sleeve.pts[1][0], sleeve.pts[2][0], 0.3), lerp(sleeve.pts[1][1], sleeve.pts[2][1], 0.3)], [lerp(sleeve.pts[0][0], sleeve.pts[3][0], 0.35), lerp(sleeve.pts[0][1], sleeve.pts[3][1], 0.35)]], col(C.shirtShade)]], line: { w: Cel.LINE }, seed: seed + 's' });
        // the roll: a fat band of folded cloth, two folds round it, its lower edge a little ragged
        const rp = roll.pts, mid2 = (p, q, u) => [lerp(p[0], q[0], u), lerp(p[1], q[1], u)];
        Cel.piece(g, { shape: [rp[0], mid2(rp[0], rp[1], 0.5), rp[1], rp[2], mid2(rp[3], rp[2], 0.5), rp[3]], fill: col(C.shirt), shade: [[[rp[0], mid2(rp[0], rp[1], 0.5), rp[1], mid2(rp[1], rp[2], 0.32), mid2(rp[0], rp[3], 0.32)], col(C.shirtShade)]], line: { w: Cel.LINE }, seed: seed + 'r' });
        for (const u of [0.38, 0.7]) Cel.line(g, [mid2(rp[3], rp[0], 0.1), mid2(mid2(rp[3], rp[2], u), mid2(rp[0], rp[1], u), 0.5), mid2(rp[2], rp[1], 0.12)].map((p, i) => (i === 1 ? [p[0] + roll.nx * 0, p[1] + 2.5] : p)), { w: Cel.FINE, seed: seed + 'rf' + u, taper: [0.3, 0.3] });
        // the forearm and the hand, from the view's camera; their shadow on the counter
        const V = Hand3.view(c);
        Hand3.draw(g, V.arm(A), V.cam, {
            fill: col(C.skin, 0.3), shade: col(C.skinShade, 0.3), nail: col(C.nail, 0.5), seed, light: V.dir(LIGHT), behind: (o.behind ?? []).map(V.box),
            shadow: o.shadow === false ? null : { plane: V.plane([0, 1, 0], [0, o.floor ?? 0.95, 0]), light: V.dir(FALL), color: SHADOW.color, alpha: SHADOW.alpha, solid: o.solid },
        });
    }
    return { AT, ARM, C, SHADOW, shoulders, body, arm };
})();
