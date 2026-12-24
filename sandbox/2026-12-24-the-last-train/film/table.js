// The table of E2 (63–69): everybody who sits, or stands, at the supper. Global: Table.people(g, t, env), called by Shots.E2
// (film/rooms.js) between Hall.pool and Hall.table: the table's far edge covers everybody from the elbows down, so whatever a
// hand does is done ABOVE that edge (WHO.<id>.E in his own units, up = higher).
//
// EXPOSURE (on twos; six of them one frame off, so the table never moves all at once). Three framings: 63–64.5 the room ·
// 64.5–66.75 her face, the table out of focus behind · 66.75–69 her place (merchant, boy, conductor, teacher, baker).
//   63–63.75    THE FEAST. Everybody talks and laughs, eyes open, faces to each other. Two pieces of bread go along the table:
//               the BOY holds out half of his, 63.33 the MERCHANT TAKES it · the POSTMAN holds out a loaf, 63.42 the VIOLINIST TAKES it ·
//               the SAILOR tells a story to the violinist and the postman · the TEACHER bends to the merchant and the boy · the BAKER, glass in
//               hand, and the CONDUCTOR · the GRANDFATHER and the old couple · NURSE and MOTHER over the sleeping baby · the WOODCUTTER at the fire
//   63.75–64.4  THEY SEE HER, from her chair to the fire (SEE: the eyes; the head is there 0.16 later, «oh», brows up, and 0.33 later the smile)
//     BAKER      63.75, the glass goes down · 63.96–64.29 BRUSHES the crumbs from the cloth of the empty place, two strokes (64.04, 64.21) ·
//                64.33 nods, and her open hand shows it: «we kept it for you». It stays there, out of focus, until 66.4; 65.67 nods again
//     CONDUCTOR, TEACHER 63.79 · BOY 63.83 · SMITH 63.92 · CHILD, NURSE 63.96 · MOTHER, GRANDFATHER 64.0
//     MERCHANT   63.83 · 64.04–64.33 HALF RISES, laughing, the hand with the bread on the table's edge
//     POSTMAN    63.88 · 64.0 NUDGES the violinist's shoulder, who looks: 64.0
//     SAILOR     63.88, the story forgotten, then all his teeth
//     OLD WOMAN  64.04, her shoulder goes into the OLD MAN's, 64.1; he looks: 64.08 · WOODCUTTER 64.08, over his shoulder
//   66.75–67.1  nobody moves but to breathe and blink; they smile at her
//   67.13       the merchant looks at the boy, 67.38 laughs; 67.3 the boy laughs back · 67.88, 68.16 both to her again
//   67.42       the conductor looks down at the bowl of apples in front of him, 67.75 at the baker · 68.34 to her
//   67.58       the baker's eyes, 67.67–67.83 her head turn to him, 67.67–67.92 her shoulders after it, the hand to the far rim of the bowl ·
//               68.0 TAKES it · 68.25–68.42 the head comes back, 68.34–68.58 the shoulders, the bowl last · 68.67 RESTS it by the empty place
// ARMS: every hand that shows can be followed from its shoulder; who is covered by a neighbour keeps both hands under the table (down()). A hand
// needs room from its shoulder, or the elbow comes out behind: see the arms printed by dev/table/scene.js, t = 1 … 7.
// Hands that meet share the frame parity (off: 0) so that a thing is never in two hands, nor in none.
// DEPTH: those who stand, from the fire to the chair · those who sit, from the fire to the chair · the boy · the baker (and the bowl of apples). The one exception is the
// child, in front of the smith.
(function (root) {
    const P = PaintedLight, F = Figure, A = F.act, N = root.Neighbours, Q = root.Passengers, { lerp, clamp, lp, add } = F.u, TAU = Math.PI * 2;
    const EASE = { io: (x) => x * x * (3 - 2 * x), out: (x) => 1 - (1 - x) ** 3, in: (x) => x * x, lin: (x) => x, step: () => 0 };
    // a track: [[second, value, ease of the way INTO it], …]; a value is a number, a point or a word
    const track = (t, K) => {
        if (t <= K[0][0]) return K[0][1];
        for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const [a, v] = K[i - 1], [b, w, e = 'io'] = K[i]; if (typeof v === 'string') return v; const u = EASE[e]((t - a) / (b - a)); return Array.isArray(v) ? v.map((x, j) => lerp(x, w[j], u)) : lerp(v, w, u); }
        return K[K.length - 1][1];
    };
    const near = (x, q) => Math.round(x / q) * q, sm = (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); };
    const edgeAt = (x) => 374 + (x - 345) * 84 / 805;                               // the far edge of the table (scene)

    // ---- places. x: scene; top: how high the neck is, in units of a 1.75 m body (the bench is hidden: the short ones sit on something)
    const WHO = {};
    const seat = (id, x, o = {}) => {
        const X = Math.max(o.stand ? 0 : 330, x), s = 0.104 * (X + 1550) - (o.back ?? 0), k = s / 680, who = o.who ?? id, B = (N[who] ?? Q[who]).D, S = k * B.s, lift = o.top ? (o.top - (o.stand ? 950 : 716) * B.s) * k : 0, y = Hall.at(s, 0) - lift;
        WHO[id] = { id, who, x, y, k, S, B, flip: !!o.flip, off: o.off ?? 0, stand: !!o.stand, E: (y - edgeAt(x)) / S, body: N[who] ?? Q[who] };
    };
    seat('woodcutter', 178, { stand: true, back: 0, flip: true, off: 1 });
    seat('mother', 318, { stand: true, back: 22 }); seat('nurse', 402, { stand: true, back: 22, flip: true, off: 1 });
    seat('sailor', 596, { stand: true, back: 26 }); seat('teacher', 884, { stand: true, back: 26, flip: true, off: 1 });
    seat('couple1', 212, { top: 720 }); seat('couple2', 306, { top: 640, flip: true, off: 1 }); seat('grandfather', 396, { top: 690, flip: true, off: 1 });
    seat('smith', 494, { top: 760 }); seat('violinist', 612, { top: 760, flip: true }); seat('postman', 700, { top: 716, flip: true });
    seat('merchant', 790, { top: 716 }); seat('conductor', 940, { top: 748 }); seat('baker', 1050, { top: 690 });
    seat('child', 432, { top: 590, off: 1 }); seat('boy', 876, { top: 590, flip: true });
    // when we come back from the keeper's face (66.75) the teacher has come a step nearer, and bends to see her
    seat('teacherSat', 964, { who: 'teacher', top: 696, off: 1 });
    const ORDER = ['woodcutter', 'mother', 'nurse', 'sailor', 'teacher', 'couple1', 'couple2', 'grandfather', 'smith', 'child', 'violinist', 'postman', 'merchant', 'conductor', 'teacherSat', 'boy', 'baker'];
    // scene ↔ his own units; a height over the edge of the table
    const own = (W, [x, y]) => [(x - W.x) / W.S * (W.flip ? -1 : 1), (y - W.y) / W.S], over = (W, x, up) => [x, -(W.E + up)];
    // where the wrist must be for the middle of the hand to be at `mid`
    function reach(W, p, side, mid, o = {}) {
        const D = W.B, q = F.spine(p.waist, p.neck, p.bulge ?? -4), Sh = q.pt(side === 'far' ? D.shF : D.shN), s = o.s ?? 1, rot = o.rot ?? 0; let w = [mid[0], mid[1] + 50];
        for (let i = 0; i < 24; i++) { const [E, H] = F.ik(Sh, w, D.arm.l[0], D.arm.l[1], s), a = o.abs ? rot : Math.atan2(H[1] - E[1], H[0] - E[0]) + rot; w = lp(w, [mid[0] - 74 * Math.cos(a), mid[1] - 74 * Math.sin(a)], 0.6); }
        return { at: w, s, rot, exact: true, ...o };
    }

    // ---- what goes from hand to hand: Hall's own food, drawn at 300 px a metre
    const FU = 680 / 300, LF = [0.5, -0.75];
    const thing = (what, W, o = {}) => (g) => { g.save(); g.scale(W.flip ? -FU / W.B.s : FU / W.B.s, FU / W.B.s); g.scale(o.k ?? 1, o.k ?? 1); g.translate(o.x ?? 0, o.y ?? 0); g.rotate(o.rot ?? 0); Hall.food[what](g, LF, o.seed ?? 1); g.restore(); };
    const glass = (W) => thing('glass', W, { y: 2, k: 1.25, seed: 1 });          // its cup shows over the fist
    const slice = (W, x = 0) => (g) => { const l = [-8, -8]; g.save(); g.translate(x, 0); g.scale(1 / W.B.s, 1 / W.B.s); P.form(g, [[-44, 22, 1], [-52, -10], [-40, -44], [-6, -58], [30, -48], [46, -16], [40, 22, 1], [0, 28]], { fill: '#8a4a1c', grain: 0.2, layers: [{ mass: [[-36, 14], [-42, -12], [-32, -36], [-6, -47], [24, -39], [37, -14], [32, 14], [0, 19]], blur: 2, color: '#f0c486', a: 1 }, { edge: l, blur: 4, color: '#ffe6b4', a: 0.7 }] }); g.restore(); };
    const apples = (W) => (g) => { g.save(); g.scale((W.flip ? -1 : 1) * FU / W.B.s, FU / W.B.s); g.translate(0, -4); Hall.food.apples(g, LF, 1); g.restore(); };

    const loaf = (W) => thing('loaf', W, { y: -10, k: 0.9 });

    // ---- turning a head ------------------------------------------------------------------------
    // a → b at the second h: the eyes go first, then a blink with the head down, then it is there and settles
    function to(t, h, a, b) {
        const d = t - h; if (d < 0) return a; const cross = (a.turn ?? 1) !== (b.turn ?? 1), side = cross ? -5.5 : 5.5;
        if (d < 0.08) return { ...a, look: cross ? [side, 0] : b.look, brow: b.brow };
        if (cross && d < 0.16) return { ...a, blink: 1, rot: lerp(a.rot ?? 0, 0.1, 0.7), look: [side, 0] };
        const k = 1 - Math.exp(-(d - 0.16) * 14), o = { ...b, rot: lerp(cross ? 0.12 : a.rot ?? 0, b.rot ?? 0, clamp(k)) }; if (cross && d < 0.25) o.blink = 0.7; return o;
    }
    const blinks = (t, list, base = 0) => { for (const b of list) { const d = t - b; if (d >= 0 && d < 0.085) return 1; if (d >= 0.085 && d < 0.17) return Math.max(base, 0.45); } return base; };
    const sit = (o) => ({ lower: 'sit', t: 0.4, waist: [-20, -400], neck: [26, -716], bulge: -14, feet: [[214, 0, 0], [286, 0, 0]], ...o }), stand = (o) => ({ ...A.stand(), t: 0.4, ...o });
    const air = (t, ph, sp = 1.8, a = 2.6) => near(a * Math.sin(t * sp + ph), 1.3), laugh = (t, ph = 0) => Math.sin(t * 19 + ph);
    const HER = (W, o = {}) => ({ turn: W.flip ? -1 : 1, look: [5, 0.4], rot: W.flip ? 0.02 : -0.02, brow: -6, mouth: 'smile', blink: -0.2, ...o });
    // seeing her: the eyes, the head, «oh», and the smile begins
    function sees(t, W, a, o = {}) {
        const h = SEE[W.who] ?? SEE[W.id], d = t - h, q = to(t, h, a, HER(W, o)); if (d < 0.16) return q;
        return { ...q, mouth: d < 0.33 ? o.first ?? 'o' : o.mouth ?? 'smile', brow: lerp(-9, o.brow ?? -6, clamp((d - 0.3) / 0.5)), blink: q.blink > 0 ? q.blink : lerp(-0.6, -0.2, clamp((d - 0.3) / 0.7)) };
    }
    const lids = (h, t, list) => { const b = blinks(t, list); return b > 0 ? Math.max(b, h.blink ?? 0) : h.blink ?? 0; };
    // the face of somebody who is laughing: the mouth opens and closes, the eyes shut on the biggest of it. open: 'laugh' or 'pant'
    const merry = (t, ph, open, o = {}) => { const q = Math.sin(t * 7.5 + ph); return { turn: 1, look: [3, 0], brow: -5, rot: (o.tilt ?? -0.03) + 0.03 * laugh(t, ph), mouth: q > -0.6 ? open : 'smile', blink: q > 0.8 ? 0.75 : -0.15, ...o }; };
    const hot = (t, W) => 1 - sm(-0.1, 0.12, t - (SEE[W.who] ?? SEE[W.id]));             // how much he is still laughing
    // a hand nobody sees is under the table, and so is its elbow
    const down = (W, x) => ({ at: over(W, x, -170), s: 1, kind: 'fist' });

    // when each one sees her, from her chair to the fire
    const SEE = { baker: 63.75, conductor: 63.79, teacher: 63.79, boy: 63.83, merchant: 63.83, postman: 63.88, sailor: 63.88, smith: 63.92, child: 63.96, nurse: 63.96, violinist: 64.0, mother: 64.0, grandfather: 64.0, couple2: 64.04, couple1: 64.08, woodcutter: 64.08 };

    // the bowl of apples, scene: before the conductor, then with the baker's hand on its far rim (RIM, her units from its middle) to the empty place
    const BOWL = (t) => track(t, [[68.0, [958, 441]], [68.17, [980, 431], 'io'], [68.31, [992, 436], 'lin'], [68.42, [1030, 450], 'in'], [68.5, [1064, 450], 'lin'], [68.59, [1090, 449], 'lin'], [68.67, [1100, 453], 'out'], [70, [1102, 454]]]), RIM = [-88, -26];
    const DO = {
        baker(t, W) {
            const q = hot(t, W), b = air(t, 0.4), nod = track(t, [[64.25, 0], [64.33, 1], [64.42, 0.9], [64.6, 0], [65.5, 0], [65.67, 0.8], [65.92, 0]]);
            const sweep = track(t, [[63.8, 0], [63.96, 0.1], [64.04, 1, 'io'], [64.12, 0.35], [64.21, 1.1, 'io'], [64.29, 0.9]]), offer = track(t, [[64.21, 0], [64.38, 1, 'out'], [66.4, 1], [66.7, 0]]);
            // the bowl of apples: she turns to it without leaving her place, the head first, then the shoulders, the hand last; and comes back the same way
            const lean = track(t, [[67.62, 0], [67.92, 1, 'io'], [68.31, 1], [68.6, 0, 'io']]);
            const p = sit({ neck: [30 + 4 * q * laugh(t) + 34 * sm(63.85, 64.05, t) * (1 - sm(66.3, 66.7, t)) + 14 * nod - 62 * lean, -716 - b + 12 * nod + 6 * lean] });
            let h = sees(t, W, merry(t, 0.6, 'pant', { turn: -1, look: [3, -1], tilt: 0 }), { rot: -0.03, brow: -7 }); h = { ...h, rot: h.rot + 0.2 * nod }; if (nod > 0.4) h.look = [5, 5];
            if (t > 67.5) h = to(t, 67.58, h, { turn: -1, look: [3, 3], rot: 0.04, brow: -6, mouth: 'smile' }); if (t > 68.2) h = to(t, 68.25, h, HER(W, { rot: 0.02, look: [5, 1], brow: -8 }));
            p.head = { ...h, hat: false, blink: lids(h, t, [65.0, 66.3, 67.25, 68.9]) }; p.far = down(W, 200);
            // the glass comes down; she brushes the crumbs off the cloth of the empty place, and her open hand shows it: «we kept it for you»
            if (t < 66.75) { p.near = t < 63.79 ? reach(W, p, 'near', over(W, 170 + 8 * laugh(t, 1), 130), { kind: 'fist', rot: 0.1, hold: glass(W), burn: false }) : reach(W, p, 'near', lp(lp(over(W, 170, 40), over(W, 290, 16), sweep), over(W, 300, 74 + 20 * nod), offer), { kind: 'flat', rot: lerp(0.35, -0.05, offer) }); return p; }
            // her hand goes to the rim on the far side of the bowl and stays there, the arm behind the apples; bend: the elbow is up behind the apples; under 1 it comes a little towards us
            const bowl = own(W, BOWL(t)), rim = add(bowl, RIM), take = track(t, [[67.67, 0], [67.75, 0.2, 'lin'], [67.83, 0.52, 'lin'], [67.92, 0.82, 'lin'], [67.99, 1, 'lin']]), bend = track(t, [[67.66, 1], [67.83, 0.42, 'lin'], [67.99, 0.36, 'lin'], [68.31, 0.36], [68.42, 0.62, 'lin'], [68.6, 1, 'lin']]);
            // (low across her lap: the hand passes under the shoulder)
            p.near = { ...reach(W, p, 'near', add(lp(over(W, 100, 40), rim, take), [0, 34 * Math.sin(Math.PI * take)]), { s: bend, kind: t < 67.74 ? 'flat' : 'fist', abs: true, rot: track(t, [[67.66, 0.05], [67.99, 2.1], [68.17, 2.0], [68.6, 1.0]]) }), burn: false,
                hold: (g, A) => { g.save(); g.translate(bowl[0] - A.mid[0], bowl[1] - A.mid[1]); apples(W)(g); g.restore(); } };
            return p;
        },
        conductor(t, W) {
            const q = hot(t, W), b = air(t, 2), p = sit({ neck: [36 + 5 * q * laugh(t, 2), -716 - b + 6 * sm(64.2, 64.4, t) * (1 - sm(64.6, 65, t))] });
            let h = sees(t, W, merry(t, 1.8, 'laugh', { look: [4, 1] }), { rot: 0.02 });
            if (t > 67.4) h = to(t, 67.42, h, { look: [2, 7], rot: 0.12, brow: -3, mouth: 'smile' }); if (t > 67.7) h = to(t, 67.75, h, { look: [5, 3], rot: 0.04, brow: -5, mouth: 'laugh' }); if (t > 68.3) h = to(t, 68.34, h, HER(W, { look: [5, 0] }));
            p.head = { ...h, hat: false, blink: lids(h, t, [64.9, 66.0, 68.75]) }; p.far = down(W, 200);
            // a bowl of apples stands in front of him, at the edge: it is painted with the baker, who takes it
            p.near = down(W, 60);
            return p;
        },
        boy(t, W) {
            const q = hot(t, W), o = track(t, [[62.9, 0.5], [63.17, 1, 'out'], [63.33, 1], [63.62, 0]]), b = air(t, 1, 2.4), p = sit({ neck: [22 + 20 * o + 4 * q * laugh(t, 4), -716 - b] });
            let h = sees(t, W, { ...merry(t, 2.2, 'smile', { look: [4, -3], tilt: -0.06 }) }, { rot: 0, look: [5, -1] });
            if (t > 67.2) h = to(t, 67.3, h, { look: [4, -4], rot: -0.1, brow: -3, mouth: 'smile' }); if (t > 68.1) h = to(t, 68.16, h, HER(W, { look: [4, 2], rot: 0.04 }));
            p.head = { ...h, hat: false, blink: lids(h, t, [65.75, 67.0, 67.8, 68.8]) }; p.far = down(W, 170);
            p.near = o > 0.02 ? reach(W, p, 'near', lp(over(W, 60, -120), own(W, add(HALF, [13, 3])), o), { kind: 'fist', rot: 0, ...(t < 63.32 ? { hold: slice(W, 13 / W.S), burn: false } : {}) }) : down(W, 60);
            return p;
        },
        merchant(t, W) {
            const r = track(t, [[62.95, 0], [63.33, 1, 'io']]), keep = sm(63.4, 63.7, t), up = track(t, [[63.96, 0], [64.04, -0.12], [64.33, 1, 'io'], [66.0, 1], [66.4, 0]]), b = air(t, 3, 1.5, 2), q = hot(t, W);
            const p = sit({ waist: [-20 + 20 * up, -400 - 78 * up], neck: [24 + 34 * up + 3 * q * laugh(t, 3), -716 - b - 74 * up] });      // «half rises»
            let h = sees(t, W, { ...merry(t, 0.2, 'laugh', { look: t < 63.4 ? [5, 5] : [5, 3] }), ...(t < 63.25 ? { mouth: 'smile' } : {}) }, { rot: 0.02, mouth: t < 65 ? 'laugh' : 'smile' });
            if (t > 67.1) h = to(t, 67.13, h, { look: [5, 4], rot: 0.08, brow: -7, mouth: t < 67.38 ? 'smile' : 'laugh' }); if (t > 67.8) h = to(t, 67.88, h, HER(W, { look: [5, 1], rot: 0, brow: -7 }));
            p.head = { ...h, hat: false, blink: lids(h, t, [65.5, 66.95, 68.0]) }; p.far = down(W, 220);
            const mid = lp(lp(over(W, 40, -120), own(W, add(HALF, [-13, 5])), r), own(W, [804, 382 + 26 * sm(63.92, 64.1, t)]), keep);
            p.near = t < 66 ? reach(W, p, 'near', mid, { kind: 'fist', rot: 0, ...(t >= 63.32 ? { hold: slice(W, 13 / W.S), burn: false } : {}) }) : down(W, 40);
            return p;
        },
        teacher(t, W) {
            const q = hot(t, W), b = air(t, 5, 1.6), low = { near: { at: [60, -560], s: 1, kind: 'fist' }, far: { at: [150, -560], s: 1, kind: 'none' } };
            let h = sees(t, W, { ...merry(t, 3.4, 'pant', { look: [3, 6], tilt: 0.12 }) }, { rot: 0.02 });
            if (W.id === 'teacherSat') { const p = sit({ neck: [34 + 10 * sm(67.4, 67.75, t), -716 - b] }); p.head = { ...h, turn: 1, rot: 0.08 + 0.05 * sm(67.4, 67.75, t), look: [5, 3], brow: -5, hat: false, blink: lids(h, t, [67.2, 68.6]) }; p.far = down(W, 200); p.near = down(W, 40); return p; }
            const p = stand({ ...low, neck: [84 - 20 * sm(63.85, 64.1, t) + 4 * q * laugh(t, 1), -936 - b] }); p.head = { ...h, hat: false, blink: lids(h, t, [66.0]) }; return p;
        },
        postman(t, W) {
            const q = hot(t, W), b = air(t, 0.9), give = track(t, [[62.9, 0.6], [63.25, 1, 'io'], [63.42, 1], [63.7, 0]]), nudge = track(t, [[63.87, 0], [64.0, 1, 'out'], [64.08, 0.88], [64.17, 1], [64.5, 0.95]]);
            const p = sit({ neck: [18 + 5 * q * laugh(t, 2) + 26 * nudge + 14 * give, -716 - b] }), h = sees(t, W, merry(t, 1.1, 'pant', { look: [3, t < 63.42 ? 3 : -4], tilt: t < 63.42 ? 0 : -0.1 }), { rot: 0.02 });
            p.head = { ...h, hat: false, blink: lids(h, t, [65.6, 66.7]) }; p.lean = 0.1; p.far = down(W, 190);
            p.near = nudge > 0 ? reach(W, p, 'near', lp(over(W, 60, -100), own(W, [645, 322]), nudge), { kind: 'flat', rot: 0 }) : give > 0.02 ? reach(W, p, 'near', lp(over(W, 60, -120), own(W, LOAF), give), { kind: 'flat', rot: 0.1, ...(t < 63.41 ? { hold: loaf(W), burn: false } : {}) }) : down(W, 60);
            return p;
        },
        sailor(t, W) {
            const q = hot(t, W), b = air(t, 4), p = stand({ neck: [58 + 8 * q * Math.sin(t * 8), -946 - b], waist: [-17, -632], near: { at: [10, -560], s: 1, kind: 'fist' }, far: { at: [150, -560], s: 1, kind: 'none' } });
            const h = sees(t, W, { ...merry(t, 0, 'laugh', { look: [4, 5], tilt: 0.04 }), mouth: ['laugh', 'o', 'laugh', 'smile'][Math.floor(t * 6) % 4], blink: -0.3 }, { look: [5, 2] });
            p.head = { ...h, hat: false, blink: lids(h, t, [63.35, 66.2, 68.2]) }; return p;
        },
        violinist(t, W) {
            const q = hot(t, W), b = air(t, 2.6), r = track(t, [[63.12, 0], [63.42, 1, 'io']]), keep = sm(63.46, 63.75, t), n = track(t, [[63.96, 0], [64.04, 1, 'out'], [64.21, 0.2]]);
            const p = sit({ neck: [20 + 5 * q * laugh(t, 4) + 14 * n, -716 - b] }), h = sees(t, W, merry(t, 2.8, 'laugh', { look: [3, t < 63.42 ? 5 : 1] }));
            p.head = { ...h, hat: false, blink: lids(h, t, [66.4, 68.4]) }; p.far = down(W, 180);
            p.near = reach(W, p, 'near', lp(lp(over(W, 40, -120), own(W, LOAF), r), own(W, [564, 372]), keep), { kind: 'flat', rot: 0.1, ...(t >= 63.41 ? { hold: loaf(W), burn: false } : {}) }); return p;
        },
        smith(t, W) {
            const q = hot(t, W), p = sit({ neck: [30 + 7 * q * laugh(t, 1.4), -716 - air(t, 1.4, 1.5)], far: down(W, 200), near: down(W, 50) }), h = sees(t, W, merry(t, 3.9, 'pant', { look: [4, -1], tilt: 0 }));
            p.head = { ...h, hat: false, blink: lids(h, t, [65.85, 67.6]) }; return p;
        },
        child(t, W) {
            const q = hot(t, W), p = sit({ neck: [26 + 6 * q * laugh(t, 0.7), -716 - air(t, 4.4, 2.3) - 8 * q * Math.max(0, laugh(t, 0.7))], far: down(W, 170), near: down(W, 50) }), h = sees(t, W, merry(t, 5, 'laugh', { look: [5, -4], tilt: -0.08 }), { look: [5, -1] });
            p.shawl = true;        // the baker put it on him at 56.5 (film/lane.js)
            p.head = { ...h, scarf: 100, hat: false, blink: lids(h, t, [66.25, 67.45, 68.7]) }; return p;
        },
        grandfather(t, W) {
            const ta = Math.sin(t * 5.5) * hot(t, W), p = sit({ neck: [36 + 6 * ta, -716 - air(t, 0.2, 1.4)], far: down(W, 180), near: down(W, 50) }), h = sees(t, W, merry(t, 0.9, 'pant', { look: [4, 1], tilt: 0.03 + 0.05 * ta }), { first: 'smile' });
            p.head = { ...h, hat: false, blink: lids(h, t, [66.6, 68.1]) }; p.stick = false; return p;
        },
        // she laughs with her shoulder against his; and it is the shoulder that tells him: look
        couple2(t, W) {
            const n = track(t, [[64.02, 0], [64.1, 1, 'out'], [64.27, 0.3]]), p = sit({ neck: [30 + 5 * hot(t, W) * laugh(t, 5) + 22 * n, -716 - air(t, 1.8, 1.7)], far: down(W, 170), near: down(W, 50) }), h = sees(t, W, merry(t, 2, 'laugh', { look: [5, 0], tilt: 0.02 }));
            p.head = { ...h, hat: false, blink: lids(h, t, [65.95, 67.7]) }; return p;
        },
        couple1(t, W) {
            const n = track(t, [[64.04, 0], [64.13, 1, 'out'], [64.29, 0.3]]), p = sit({ neck: [36 + 5 * hot(t, W) * laugh(t, 1) - 16 * n, -712 - air(t, 3.1, 1.3)], far: down(W, 170), near: down(W, 50) }), h = sees(t, W, merry(t, 3, 'laugh', { look: [5, 0], tilt: 0.03 }), { look: [5, -1], first: 'smile' });
            p.head = { ...h, hat: false, blink: lids(h, t, [66.3, 68.0]) }; return p;
        },
        mother(t, W) {
            const p = stand({ neck: [58 + 6 * Math.sin(t * 2.2) * hot(t, W), -950 - air(t, 1)], near: { at: [30, -700], s: 1, kind: 'hang' }, far: { at: [150, -640], s: 1, kind: 'none' } }), h = sees(t, W, { look: [3, 5], rot: 0.12, mouth: 'smile', blink: blinks(t, [63.4]) }, { first: 'smile' }); p.head = { ...h, hat: false }; return p;
        },
        nurse(t, W) {
            const p = stand({ neck: [84, -930 - air(t, 2.2)], near: { at: [40, -700], s: 1, kind: 'hang' }, far: { at: [250, -760], s: 1, kind: 'none' } }), h = sees(t, W, { look: [3, 5], rot: 0.14, mouth: 'smile', brow: -4, blink: blinks(t, [63.6]) }); p.head = { ...h, hat: false }; return p;
        },
        woodcutter(t, W) {
            const r = Math.sin(t * 13) * hot(t, W), p = stand({ neck: [74, -944 - air(t, 0.6)], near: { at: [190 + 12 * r, -742 - 8 * r], s: 1, kind: 'flat', rot: -0.1 }, far: { at: [196 - 12 * r, -756 + 8 * r], s: 1, kind: 'flat', rot: -0.05 } });
            const h = sees(t, W, { look: [3, 3], rot: 0.05, mouth: 'smile', brow: -4, blink: blinks(t, [63.4]) }, { first: 'smile' }); p.head = { ...h, hat: false }; return p;
        },
    };
    // the places where things change hands (scene): the bowl conductor → baker; the bread boy → merchant; the loaf postman → violinist
    const JOIN = [958, 432], HALF = [809, 376], LOAF = [586, 353];

    // the light on somebody: the nearest candle, from in front and below; the lanterns, for those who stand, from the side
    function light(W) {
        let c = null; for (const q of Hall.CANDLES) { const d = Math.abs(q[0] - W.x); if (!c || d < c[0]) c = [d, q]; }
        const dx = clamp((c[1][0] - W.x) / 70, -1, 1) || 0.3; return W.id === 'woodcutter' ? F.light({ to: [-1, 0.25], w: 1.1, cool: 0 }) : W.stand ? F.light({ to: [dx || 0.4, 0.35], w: 0.8, cool: 0.05 }) : F.light({ to: [dx * 0.8, 0.62], w: 1, cool: 0.03 });
    }
    // ---- a drawing is painted again only when its pose changes; its size follows the framing in steps
    // the lower half (legs that do not move, in the dark) is a drawing apart, made once
    const slots = {}, TOP = [-560, -1290, 1180, 0], LOW = { baker: 480 };
    function drawn(W, t, res, legs) {
        const u = legs ? 63 : Film.twos(t + W.off / 24) - W.off / 24, p = (DO[W.id] ?? DO[W.who])(u, W), L = W.L ??= light(W), key = res + (legs ? '' : JSON.stringify(p, (_, v) => (typeof v === 'number' ? Math.round(v * 300) / 300 : v))), s = slots[W.id + (legs ? ':legs' : '')] ??= { c: document.createElement('canvas') };
        if (s.key !== key) {
            const e = edgeAt(W.x) - W.y, y0 = TOP[1] * W.k, cut = Math.min(0, e + (LOW[W.who] ?? 60) * W.k), b = legs ? [TOP[0] * W.k, cut, TOP[2] * W.k, 12 - cut] : [TOP[0] * W.k, y0, TOP[2] * W.k, cut - y0];      // cut: a little under the edge of the table
            s.b = b; s.c.width = Math.ceil(b[2] * res); s.c.height = Math.ceil(b[3] * res); const c = s.c.getContext('2d', { willReadFrequently: true }); c.scale(res, res); c.translate(-b[0], -b[1]);
            c.save(); c.scale(W.flip ? -W.k : W.k, W.k); W.body.pose(c, { ...p, L: W.flip ? F.flip(L) : L }, 'lit'); c.restore();
            // over the table it is candlelight, what is under it is dark
            F.grade(c, b, { mul: (q) => { const G = q.createLinearGradient(0, y0, 0, 0), at = (y) => clamp((y - y0) / -y0); G.addColorStop(0, '#f2cfa4'); G.addColorStop(at(e - 130 * W.k * 2.4), '#ffe6c4'); G.addColorStop(at(e - 6), '#e8b88a'); G.addColorStop(at(e + 20), '#3a1a0c'); G.addColorStop(1, '#241008'); return G; }, a: 1, add: '#c8742e', addA: W.stand ? 0.07 : 0.03 });
            s.key = key; s.r = res;
        }
        return s;
    }
    const inView = (g, m, x, y, w, h) => { const q = [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => [m.a * a + m.c * b + m.e, m.b * a + m.d * b + m.f]); return Math.max(...q.map((v) => v[0])) > 0 && Math.min(...q.map((v) => v[0])) < g.canvas.width && Math.max(...q.map((v) => v[1])) > 0 && Math.min(...q.map((v) => v[1])) < g.canvas.height; };

    function people(g, t, env) {
        const m = g.getTransform(), z = Math.hypot(m.a, m.b), res = Math.pow(1.22, Math.ceil(Math.log(z) / Math.log(1.22) - 0.05)), G = P.scratch('table:group', g.canvas.width, g.canvas.height);
        G.setTransform(m);
        for (const id of ORDER) {
            const v = Film.twos(t) + 1e-6, W = WHO[id === 'teacher' && v > 66.75 ? 'teacherSat' : id]; if (id === 'teacherSat' ? v < 66.75 : W.id === 'teacherSat') continue;
            const q = [W.x + TOP[0] * W.k * 0.75, W.y + TOP[1] * W.k, TOP[2] * W.k * 0.75, -TOP[1] * W.k]; if (!inView(g, m, ...q)) continue;
            const parts = [drawn(W, t, res), drawn(W, t, Math.min(res, 2), true)], put = () => { for (const s of parts) G.drawImage(s.c, W.x + s.b[0], W.y + s.b[1], s.c.width / s.r, s.c.height / s.r); };
            // his shadow on whoever is behind him, never on the wall
            G.save(); G.globalCompositeOperation = 'source-atop'; G.shadowColor = 'rgba(38,12,2,0.75)'; G.shadowBlur = 15 * z; G.shadowOffsetX = 20000 - 7 * z; G.shadowOffsetY = 3 * z; G.translate(-20000 / z, 0); put(); G.restore();
            put();
        }
        // each candle warms whoever is near it
        G.save(); G.globalCompositeOperation = 'source-atop'; const fl = Film.flick(t);
        for (const [x, y, s] of Hall.CANDLES) { const R = 190 * s * 1.3, H = G.createRadialGradient(x, y, 4, x, y, R); H.addColorStop(0, `rgba(255,170,80,${0.09 * fl})`); H.addColorStop(1, 'rgba(255,150,60,0)'); G.fillStyle = H; G.fillRect(x - R, y - R, 2 * R, 2 * R); }
        G.restore(); G.setTransform(1, 0, 0, 1, 0, 0);
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(G.canvas, 0, 0, g.canvas.width, g.canvas.height, 0, 0, g.canvas.width, g.canvas.height); g.restore();
    }
    root.Table = { people, WHO, DO, JOIN, ORDER };
})(window);
