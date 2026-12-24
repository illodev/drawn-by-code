// The table of E2 (63–69): everybody who sits, or stands, at the supper. Global: Table.people(g, t, env), called by Shots.E2
// (film/rooms.js) between Hall.pool and Hall.table: the table's far edge covers everybody from the elbows down, so whatever a
// hand does is done ABOVE that edge (WHO.<id>.E in his own units, up = higher).
//
// EXPOSURE (on twos; seven of them one frame off, so the table never moves all at once). From her chair to the fire:
//   BAKER       63.0 laughs at what the conductor says, glass in hand; it comes down · 64.46 sees them come in, 64.62 the head is there ·
//               64.95 looks at the chair, 65.0–65.08 NODS at it, small, «there it is» · 66.5 still, half a smile · 67.58 the head, 67.75 the body
//               turn to the conductor · 68.17 TAKES the bowl · 68.42 turns back with it · 68.67 rests it on the table's edge, by her place
//   CONDUCTOR   63.21 the spoon at his mouth · 63.75 down in his bowl · 64.42 up again, and there it STAYS until 67.21 · 64.56 turns, mouth open ·
//               67.42 turns body and all to the merchant · 67.71 TAKES the bowl of apples over the boy's head · 67.92 turns back · 68.17 gives it on
//   BOY         63.3 holds out half his bread · 63.83 it is TAKEN · chews, proud · 64.6 turns, mouth open · 67.3 looks at the merchant ·
//               67.5–68.1 his eyes follow the bowl over his own hair · 68.16 back to her
//   MERCHANT    63.2 looks at the bread as if it were a bill · 63.83 TAKES it · 64.2 it goes over to the near hand · 64.33 a bite · 64.68 turns, his mouth full ·
//               67.13 looks at the boy, 67.38 SMILES · 67.25–67.71 lifts the bowl of apples and passes it
//   TEACHER     (standing behind the boy) 63.15–64.1 pours wine into the glass of her other hand · 64.1–64.4 glass and bottle go down ·
//               64.54 turns · 66.5 (we come back from the keeper's face) she has come a step nearer and bends between conductor and baker ·
//               67.42–67.71 her GLASS GOES UP: the postman's is out of that framing
//   POSTMAN     laughs at the story · 64.72 turns · 67.3 his glass goes up, 67.58 at the top, 68.2 he drinks to her (only a wide shows it)
//   SAILOR      (standing) tells of a fish: the arms open, 63.4 wide, 64.1 wider, 64.75 wider still · 64.76 sees her; the arms stay open, forgotten ·
//               65.4–66.4 they come down by themselves · 67.5 «this big» once more, small
//   VIOLINIST   63.42 holds the loaf out to the smith · 63.92 he TAKES it · 64.8 turns · 67.4 laughs
//   SMITH       63.92 TAKES the loaf · 64.4 smells it, eyes shut · 64.84 turns
//   CHILD       feeds the wooden horse with a spoon: 63.5, 64.5 · 64.86 turns · 67.5–67.8 holds the horse up so that it sees her
//   GRANDFATHER, OLD WOMAN, OLD MAN   three heads together, he is telling the couple who is who · 64.9, 64.94, 64.97 turn
//   NURSE, MOTHER  (standing) the baby between them, asleep · 64.88, 64.92 turn · 67.6 back to the baby
//   WOODCUTTER  has just come in and warms his hands at the fire · 65.0 the last one to turn · 67.8 back to the fire
// The hush runs from right to left, 64.46 → 65.0 (the eyes; the head is there 0.16 later); then nobody moves but to breathe and blink until 67.2.
// Hands that meet share the frame parity (off: 0) so that a thing is never in two hands, nor in none: boy and merchant, violinist
// and smith, merchant, conductor and baker.
// DEPTH: those who stand, from the fire to the chair · those who sit, from the fire to the chair · the boy · the baker. The one exception is the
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
    seat('smith', 494, { top: 760 }); seat('violinist', 612, { top: 760, flip: true }); seat('postman', 700, { top: 716, flip: true, off: 1 });
    seat('merchant', 790, { top: 716 }); seat('conductor', 940, { top: 748 }); seat('baker', 1050, { top: 690 });
    seat('child', 432, { top: 590, off: 1 }); seat('boy', 876, { top: 590, flip: true });
    // when we come back from the keeper's face (66.5) the teacher has come a step nearer, and bends to see her
    seat('teacherSat', 982, { who: 'teacher', top: 690, off: 1 });
    // two of them turn on the bench, body and all, to take the bowl from behind
    seat('conductorL', 940, { who: 'conductor', top: 748, flip: true }); seat('bakerL', 1050, { who: 'baker', top: 690, flip: true });
    const ORDER = ['woodcutter', 'mother', 'nurse', 'sailor', 'teacher', 'couple1', 'couple2', 'grandfather', 'smith', 'child', 'violinist', 'postman', 'merchant', 'teacherSat', 'conductor', 'boy', 'baker'];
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
    const slice = (W, bitten = 0) => (g) => { const l = [-8, -8]; g.save(); g.scale(1 / W.B.s, 1 / W.B.s); P.form(g, [[-44, 22, 1], [-52, -10], [-40, -44], [-6, -58], [30, -48], [46, -16], [40, 22, 1], [0, 28]], { fill: '#8a4a1c', grain: 0.2, layers: [{ mass: [[-36, 14], [-42, -12], [-32, -36], [-6, -47], [24, -39], [37, -14], [32, 14], [0, 19]], blur: 2, color: '#f0c486', a: 1 }, { edge: l, blur: 4, color: '#ffe6b4', a: 0.7 }] }); g.restore(); };
    const apples = (W) => (g) => { g.save(); g.scale((W.flip ? -1 : 1) * FU / W.B.s, FU / W.B.s); g.translate(0, -4); Hall.food.apples(g, LF, 1); g.restore(); };

    const soup = (g, [x, y]) => { P.form(g, P.ell(x, y - 2, 19, 5.5), { fill: '#b4622a', grain: 0, layers: [{ edge: [-3, -3], blur: 2, color: '#ffd08a', a: 0.9 }] }); P.dot(g, x + 4, y - 4, 5, 3, 0, '#e8923c'); };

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
    const HER = (W, o = {}) => ({ turn: W.flip ? -1 : 1, look: [5, 0.4], rot: W.flip ? 0.02 : -0.02, brow: -3, mouth: 'shut', ...o });

    const DO = {
        baker(t, W) {
            const R = W.flip ? -1 : 1, hot = sm(64.45, 64.3, t), b = air(t, 0.4), gl = track(t, [[62.8, [230, 255]], [63.5, [240, 190]], [63.9, [240, 190]], [64.5, [260, 130]], [64.9, [275, 100]]]);
            const nod = track(t, [[64.84, 0], [64.92, -0.3], [65.0, 0.75], [65.08, 1], [65.17, 0.3], [65.25, 0]]), take = sm(67.75, 68.17, t), give = sm(68.4, 68.7, t);
            const p = sit({ neck: [30 + 3.6 * hot * laugh(t) + 26 * give + 18 * nod, -716 - b + 15 * nod + 6 * give] });
            const talk = { turn: -R, rot: 0.02 + 0.03 * hot * laugh(t), look: [3, 0.5], brow: -4, mouth: 'smile', blink: blinks(t, [63.6]) };
            let h = to(t, 64.46, talk, HER(W, { rot: -0.04, look: [5, 0], brow: -7 })); if (t > 64.84 && t < 65.3) h = { ...h, look: t < 64.95 ? [5, 0] : t < 65.12 ? [2, 8] : [5, 0], rot: h.rot + 0.27 * nod, mouth: 'smile' };
            if (t > 65.3) h = { ...h, look: track(t, [[66.6, [5, 0]], [66.8, [5, 2]]]), mouth: 'smile', brow: -8 };
            if (t > 67.5) h = to(t, 67.58, h, { turn: -R, look: [2, 2], rot: 0.04, brow: -6, mouth: 'smile' }); if (t > 68.2) h = to(t, 68.25, h, HER(W, { rot: 0.02, look: [5, 1], mouth: 'smile', brow: -8 }));
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.1, 67.25, 68.9])) };
            const pass = own(W, track(t, [[68.17, JOIN[1]], [68.34, [1022, 426]], [68.42, [1058, 434]], [68.67, [1100, 443], 'out'], [70, [1102, 444]]]));
            p.far = t < 66.4 ? reach(W, p, 'far', over(W, ...gl), { kind: 'fist', rot: 0.1, hold: glass(W), burn: false }) : { at: over(W, 190, -60), s: 1, kind: 'none' };
            p.near = t < 67.74 ? { at: over(W, 30 + 4 * hot * laugh(t, 1), 40), s: 1, kind: 'fist' } : reach(W, p, 'near', t < 68.17 ? lp(over(W, 70, 50), own(W, JOIN[1]), take) : pass, { kind: 'flat', rot: 0.05, ...(t < 68.17 ? {} : { hold: apples(W), burn: false }) });
            return p;
        },
        conductor(t, W) {
            const k = track(t, [[62.9, 0.5], [63.21, 1, 'out'], [63.35, 1], [63.75, 0], [63.95, 0], [64.42, 0.9, 'out'], [67.21, 0.86], [67.42, 0]]), down = sm(67.3, 67.55, t), b = air(t, 2), bowl = over(W, 235, 96);
            const p = sit({ neck: [36 + 10 * (1 - k) * (1 - down), -716 - b] }), m = [330, -664], dip = [bowl[0] + 165, bowl[1] - 46];
            let h = { look: [1, lerp(5, 1, k)], rot: lerp(0.14, 0.03, k), brow: 0, mouth: k > 0.92 ? 'o' : 'shut', blink: blinks(t, [63.29, 63.9], k > 0.95 ? 0.5 : 0) };
            h = to(t, 64.56, h, HER(W, { rot: -0.02, brow: -5, mouth: 'o' })); if (t > 66.6) h.mouth = 'shut';
            if (t > 67.2) h = to(t, 67.25, h, { turn: -(W.flip ? -1 : 1), look: [3, 0], rot: 0, brow: -4, mouth: 'smile' }); if (t > 67.7) h = to(t, 67.75, h, HER(W, { look: [4, 3], rot: 0.06, mouth: 'smile' })); if (t > 68.4) h.look = [5, 0];
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.9, 68.75])) };
            const got = t >= 67.71 && t < 68.17, rch = sm(67.38, 67.71, t), P1 = own(W, track(t, [[67.71, JOIN[0]], [67.84, [886, 340], 'in'], [67.92, [920, 366], 'lin'], [68.17, JOIN[1], 'out']]));
            const wr = lp(dip, m, k), up = Math.sin(Math.PI * clamp(k)) * -26;
            if (t < 67.42) { p.bare = true; p.near = { at: [wr[0], wr[1] + up + 200 * down], s: 1, kind: 'spoon', tilt: lerp(-0.3, 0.04, k), food: k > 0.1 && (t < 63.29 || t > 64) ? soup : null }; p.far = reach(W, p, 'far', add(bowl, [0, 190 * down]), { kind: 'flat', rot: 0.1, hold: thing('bowl', W, { y: -14 }), burn: false }); }
            else { const back = sm(68.2, 68.6, t); p.near = reach(W, p, 'near', t < 67.71 ? lp(over(W, 90, 20), P1, rch) : got ? P1 : lp(own(W, JOIN[1]), over(W, 70, 20), back), { kind: 'flat', rot: 0.05, ...(got ? { hold: apples(W), burn: false } : {}) }); p.far = { at: over(W, 250, -60), s: 1, kind: 'none' }; }
            return p;
        },
        boy(t, W) {
            const o = track(t, [[62.8, 0.3], [63.3, 1, 'out'], [63.83, 1], [64.1, 0]]), b = air(t, 1, 2.4), mid = own(W, HALF), chew = t > 64 && t < 64.7 ? Math.sin(t * 24) : 0;
            const p = sit({ neck: [22 + 24 * o, -716 - b] });
            let h = { look: [4, -2], rot: -0.04 + 0.02 * chew, brow: -3, mouth: t < 64 ? 'smile' : chew > 0 ? 'shut' : 'smile', blink: blinks(t, [63.65]) };
            h = to(t, 64.6, h, HER(W, { rot: 0, brow: -5, mouth: 'o', look: [5, -1] })); if (t > 67.2) h = to(t, 67.3, h, { look: [4, -4], rot: -0.1, brow: -3, mouth: 'smile' });
            if (t > 67.5 && t < 68.1) h = { ...h, look: track(t, [[67.5, [4, -5]], [67.75, [0, -7]], [68.0, [-5, -4]]]), rot: -0.16 }; if (t > 68.1) h = to(t, 68.16, h, HER(W, { mouth: 'smile', look: [4, 2], rot: 0.04 }));
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.75, 66.9, 68.8])) };
            p.far = o > 0.02 ? reach(W, p, 'far', lp(over(W, 150, 60), mid, o), { kind: 'fist', rot: 0, ...(t < 63.83 ? { hold: slice(W), burn: false } : {}) }) : { at: over(W, 170, 40), s: 1, kind: 'fist' };
            p.near = reach(W, p, 'near', over(W, 96, 78 + 10 * chew), { kind: 'fist', rot: 0, hold: slice(W, 1), burn: false });
            return p;
        },
        merchant(t, W) {
            const r = track(t, [[63.45, 0], [63.83, 1, 'io'], [63.92, 0.95], [64.16, 0.1]]), bite = track(t, [[64.1, 0], [64.34, 1, 'out'], [64.45, 1], [64.7, 0.3], [67.0, 0.3], [67.24, 0]]), b = air(t, 3, 1.5, 2), mid = own(W, HALF);
            const p = sit({ neck: [20 + 16 * r, -716 - b] }), mouthAt = [44, -728], mine = t >= 64.16 && t < 67.25;        // the bread goes over to his near hand, the one that can reach his mouth in front of him;
            let h = { look: track(t, [[62.9, [1, 1]], [63.2, [5, 3]], [63.45, [5, 4]], [63.6, [5, 0]], [64.1, [2, 4]]]), rot: 0.02 + 0.08 * bite, brow: track(t, [[63.2, 1], [63.4, -5]]), mouth: t > 64.25 && t < 64.45 ? 'o' : 'shut', blink: blinks(t, [63.42, 64.5]) };
            h = to(t, 64.68, h, HER(W, { rot: 0, brow: -4 })); if (t > 67.1) h = to(t, 67.13, h, { look: [4, 5], rot: 0.1, brow: -4, mouth: t > 67.38 ? 'smile' : 'shut' }); if (t > 67.8) h = { ...h, look: [5, 2], rot: 0.05, mouth: 'smile' };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.5, 66.85, 68.0])) };
            const lift = track(t, [[67.25, 0], [67.46, 0.45], [67.71, 1]]), go = t > 67.25 && t < 68.05, back = sm(67.75, 68.05, t);
            p.far = go ? reach(W, p, 'far', lp(lp(over(W, 210, -140), own(W, JOIN[0]), lift), over(W, 230, -120), back), { kind: 'flat', rot: 0.05, ...(t < 67.71 ? { hold: apples(W), burn: false } : {}) })
                : t > 63.4 && !mine ? reach(W, p, 'far', lp(over(W, 200, 60), mid, r), { kind: 'fist', rot: 0, ...(t >= 63.83 && t < 64.2 ? { hold: slice(W), burn: false } : {}) }) : { at: over(W, 240, 10), s: 1, kind: 'fist' };
            p.near = mine ? reach(W, p, 'near', lp(over(W, 70, track(t, [[67.0, 60], [67.24, -130]])), mouthAt, bite), { kind: 'fist', rot: 0, hold: slice(W), burn: false }) : { at: over(W, 10, 26), s: 1, kind: 'fist' };
            return p;
        },
        teacher(t, W) {
            const pour = track(t, [[62.9, 0.3], [63.15, 1, 'out'], [64.08, 1], [64.25, 0]]), b = air(t, 5, 1.6), p = stand({ neck: [64 - 6 * pour, -944 - b] });
            let h = { look: [3, 5], rot: 0.1, brow: 0, mouth: 'shut', blink: blinks(t, [63.7], 0.15) }; h = to(t, 64.54, h, HER(W, { rot: 0 })); if (t > 67.4) h = { ...h, mouth: 'smile', look: [5, 2] };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.0, 67.2, 68.6])) };
            // both beside her, to our left: the glass in the far hand, the bottle in the near one over it
            if (W.id === 'teacherSat') {      // her glass goes up over the baker's cap: the one raised glass this framing shows
                const up = track(t, [[67.42, 0], [67.71, 1, 'out'], [68.3, 1], [68.6, 0.75]]); Object.assign(p, sit({ neck: [34, -716 - b - 6 * up] })); p.head = { ...p.head, turn: 1, rot: 0.1 - 0.06 * up, mouth: t > 67.25 ? 'smile' : 'shut', look: [5, 3 - 2 * up], brow: -3 };
                p.far = reach(W, p, 'far', own(W, lp([1050, 372], [1058, 286], up)), { kind: 'fist', rot: 0, hold: glass(W), burn: false }); p.near = { at: over(W, 60, 20), s: 1, kind: 'fist' }; return p;
            }
            const G = own(W, track(t, [[64.1, [840, 308]], [64.21, [838, 336], 'lin'], [64.29, [836, 396], 'lin'], [64.4, [838, 446], 'out']])), bo = own(W, track(t, [[62.9, [880, 292]], [63.15, [875, 259], 'out'], [64.1, [875, 259]], [64.21, [846, 298], 'lin'], [64.29, [852, 374], 'lin'], [64.4, [872, 440], 'out']])), a = lerp(0.1, 2.05, pour);
            p.far = reach(W, p, 'far', G, { kind: 'fist', rot: 0, hold: glass(W), burn: false });
            p.near = reach(W, p, 'near', bo, { kind: 'fist', rot: 0, burn: false, tilted: near(a, 0.02), hold: (g) => { g.save(); g.rotate(a); thing('bottle', W, { y: 34, k: 0.95 })(g); g.restore(); if (pour > 0.93) P.line(g, [[132 * Math.sin(a), -132 * Math.cos(a)], [132 * Math.sin(a) + 7, -132 * Math.cos(a) + 26], [132 * Math.sin(a) + 8, -132 * Math.cos(a) + 74]], 7, '#8a1622', 0.95, 0.5, 0.5); } });
            return p;
        },
        postman(t, W) {
            const hot = t < 64.85 ? 1 : t > 67.5 ? 0.35 : 0, b = air(t, 0.9), up = track(t, [[67.3, 0], [67.58, 1, 'out'], [68.05, 1], [68.25, 0.72]]), p = sit({ neck: [18 + 5 * hot * laugh(t, 2) + (t > 66.4 ? 46 : 0), -716 - b - 8 * up] });
            let h = { look: [3, -6], rot: -0.16 + 0.04 * hot * laugh(t, 2), brow: -3, mouth: 'smile', blink: blinks(t, [63.3, 64.2], 0.25) };
            h = to(t, 64.72, h, HER(W, { rot: 0.02, brow: -4 })); if (t > 67.25) h = { ...h, mouth: t > 68.2 && t < 68.5 ? 'o' : 'smile', rot: lerp(0.02, -0.08, up), brow: -4 };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.6, 66.7, 68.3])) }; p.lean = 0.1;
            p.near = reach(W, p, 'near', lp(over(W, 60, 190 + 8 * hot * laugh(t, 2)), over(W, 250, 560), up), { kind: 'fist', rot: 0, hold: glass(W), burn: false }); p.far = { at: over(W, 190, 20 + 10 * hot * laugh(t, 3)), s: 1, kind: 'flat', rot: 0.1 };
            return p;
        },
        sailor(t, W) {
            const wide = track(t, [[62.9, 0.35], [63.4, 0.55, 'out'], [63.8, 0.5], [64.1, 0.8, 'out'], [64.45, 0.76], [64.75, 1, 'out'], [65.4, 1], [66.4, 0.1], [67.5, 0.1], [67.75, 0.45, 'out'], [69, 0.42]]), low = track(t, [[65.4, 0], [66.4, 1], [67.5, 1], [67.75, 0.35]]), b = air(t, 4), beat = t < 64.9 ? Math.sin(t * 8) : 0;
            const p = stand({ neck: [58 + 4 * beat, -946 - b], waist: [-17, -632] });
            let h = { look: [4, 5], rot: 0.06 + 0.04 * beat, brow: -5, mouth: t < 64.9 ? (Math.floor(t * 6) % 3 === 1 ? 'smile' : 'o') : 'shut', blink: blinks(t, [63.35, 64.3]) };
            h = to(t, 64.76, h, HER(W, { rot: -0.02, mouth: 'o', look: [5, 2] })); if (t > 65.8) h.mouth = 'shut'; if (t > 67.4) h = to(t, 67.42, h, { look: [4, 5], rot: 0.08, mouth: 'smile', brow: -4 });
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.2, 68.2])) };
            p.near = reach(W, p, 'near', [lerp(-300, -450, wide) + 80 * low, lerp(-820, -640, low) - 70 * wide + 10 * beat], { kind: 'flat', s: -1, rot: 0, fy: -1 }); p.far = reach(W, p, 'far', [lerp(330, 480, wide) - 80 * low, lerp(-820, -640, low) - 70 * wide - 10 * beat], { kind: 'flat', rot: 0 });
            return p;
        },
        violinist(t, W) {
            const o = track(t, [[63.05, 0], [63.42, 1, 'out'], [63.92, 1], [64.2, 0]]), hot = t < 64.9 ? 0.6 : t > 67.4 ? 0.8 : 0, b = air(t, 2.6), p = sit({ neck: [20 + 20 * o + 3 * hot * laugh(t, 4), -716 - b] });
            let h = { look: [3, 2], rot: 0.04, brow: -2, mouth: 'smile', blink: blinks(t, [63.2, 64.4], 0.2) }; h = to(t, 64.8, h, HER(W, { rot: 0 })); if (t > 67.35) h = to(t, 67.4, h, { look: [3, 0], rot: 0 + 0.03 * laugh(t, 4), brow: -3, mouth: 'smile', blink: 0.3 });
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.4, 68.4])) };
            p.far = o > 0.02 ? reach(W, p, 'far', lp(over(W, 150, 40), own(W, LOAF), o), { kind: 'flat', rot: 0.1, ...(t < 63.92 ? { hold: thing('loaf', W, { y: -10, k: 0.9 }), burn: false } : {}) }) : { at: over(W, 180, 26), s: 1, kind: 'fist' };
            p.near = { at: over(W, 30, 30), s: 1, kind: 'fist' };
            return p;
        },
        smith(t, W) {
            const r = track(t, [[63.55, 0], [63.92, 1], [64.05, 1], [64.4, 0]]), sn = track(t, [[64.1, 0], [64.4, 1], [64.7, 0.9], [65.2, 0.4]]), b = air(t, 1.4, 1.5), p = sit({ neck: [30 + 10 * r, -716 - b] });
            let h = { look: [3, 1], rot: 0.02 + 0.08 * sn, brow: -1, mouth: 'smile', blink: blinks(t, [63.8], t > 64.35 && t < 64.8 ? 0.9 : 0) }; h = to(t, 64.84, h, HER(W, { brow: -3 })); if (t > 67.5) h = { ...h, look: [4, 1], mouth: 'smile', rot: 0.04 };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.85, 67.6])) };
            const mid = lp(lp(over(W, 210, 40), own(W, LOAF), r), [196, -(W.E + 150)], sn); p.far = reach(W, p, 'far', mid, { kind: 'flat', rot: 0, ...(t >= 63.92 ? { hold: thing('loaf', W, { y: -10, k: 0.9 }), burn: false } : {}) });
            p.near = reach(W, p, 'near', lp(over(W, 60, 40), add(mid, [-120, 30]), Math.max(r * (t > 63.9 ? 1 : 0), sn)), { kind: 'flat', rot: 0.05 });
            return p;
        },
        child(t, W) {
            const s = (c) => track(t, [[c - 0.4, 0], [c, 1, 'out'], [c + 0.15, 1], [c + 0.4, 0]]), k = Math.max(s(63.5), s(64.5)) * (t < 64.98 ? 1 : 0.6), show = track(t, [[67.5, 0], [67.8, 1, 'out']]), b = air(t, 4.4, 2.3), p = sit({ neck: [26 + 8 * k, -716 - b] });
            let h = { look: [4, 4 - 2 * k], rot: 0.1 - 0.03 * k, brow: -2, mouth: k > 0.8 ? 'o' : 'shut', blink: blinks(t, [63.9]) }; h = to(t, 64.86, h, HER(W, { brow: -5, look: [5, -1] })); if (t > 67.4) h = { ...h, brow: -6, mouth: 'smile' };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.25, 67.45, 68.7])) }; 
            p.far = reach(W, p, 'far', lp(over(W, 240, 120), over(W, 250, 350), show), { kind: 'fist', rot: 0, burn: false, hold: (g) => { g.save(); g.rotate(-0.12 + 0.05 * k); g.scale(1.8, 1.8); Q.props.horse(F.painter(g, 'lit'), g, W.L); g.restore(); } });
            p.near = show > 0.5 || t > 67.3 ? { at: over(W, 70, 40), s: 1, kind: 'fist' } : { at: over(W, lerp(470, 520, k), lerp(10, 178, k)), s: 1, kind: 'spoon', tilt: 0.05, food: k > 0.1 ? soup : null }; p.bare = t <= 67.3;
            return p;
        },
        grandfather(t, W) {
            const b = air(t, 0.2, 1.4), ta = t < 65 ? Math.sin(t * 5.5) : 0, p = sit({ neck: [36, -716 - b] });
            let h = { look: [4, 0], rot: 0.02 + 0.05 * ta, brow: -2, mouth: ta > 0.2 ? 'o' : 'smile', blink: blinks(t, [63.5, 64.6]) }; h = to(t, 64.9, h, HER(W, { rot: 0.02 })); if (t > 67.4) h = { ...h, mouth: 'smile', rot: 0.02 + 0.06 * Math.max(0, Math.sin((t - 67.4) * 7)) * (t < 68.4 ? 1 : 0) };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.6, 68.1])) }; p.stick = false;
            p.far = { at: over(W, 190, 90 + 26 * ta), s: 1, kind: 'flat', rot: -0.3 }; p.near = { at: over(W, 60, 24), s: 1, kind: 'fist' }; return p;
        },
        couple2(t, W) {
            const b = air(t, 1.8, 1.7), p = sit({ neck: [26 + 3 * (t < 65 ? laugh(t, 5) : 0), -716 - b] });
            let h = { look: track(t, [[62.9, [4, -2]], [63.9, [4, -2]], [64.0, [-5, 0]], [64.5, [-5, 0]], [64.6, [4, -2]]]), rot: 0, brow: -2, mouth: 'smile', blink: blinks(t, [63.95, 64.55], 0.2) }; h = to(t, 64.94, h, HER(W, { rot: 0.02 })); if (t > 67.3) h = { ...h, mouth: 'smile', brow: -6, rot: 0.08 };
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [65.95, 67.7])) }; p.far = { at: over(W, 170, 36), s: 1, kind: 'flat' }; p.near = { at: over(W, 40, 34), s: 1, kind: 'fist' }; return p;
        },
        couple1(t, W) {
            const b = air(t, 3.1, 1.3), p = sit({ neck: [36, -712 - b] }); let h = { look: [4, 1], rot: 0.06, brow: -1, mouth: 'shut', blink: blinks(t, [64.1], 0.3) }; h = to(t, 64.97, h, HER(W, { rot: 0, look: [5, -1] })); if (t > 67.5) h.mouth = 'smile';
            p.head = { ...h, hat: false, blink: Math.max(h.blink ?? 0, blinks(t, [66.3, 68.0], 0.2)) }; p.far = { at: over(W, 210, 40), s: 1, kind: 'fist' }; p.near = { at: over(W, 60, 30), s: 1, kind: 'fist' }; return p;
        },
        mother(t, W) {
            const r = Math.sin(t * 2.2), p = stand({ neck: [58 + 6 * r, -950 - air(t, 1)], near: { at: [30, -700], s: 1, kind: 'hang' }, far: { at: [150, -640], s: 1, kind: 'none' } });
            let h = { look: [2, 6], rot: 0.12, mouth: 'smile', blink: blinks(t, [63.7], 0.3) }; h = to(t, 64.92, h, HER(W, { rot: 0 })); if (t > 67.5) h = to(t, 67.6, h, { look: [2, 6], rot: 0.1, mouth: 'smile', blink: 0.3 }); p.head = { ...h, hat: false }; return p;
        },
        nurse(t, W) {
            const p = stand({ neck: [84, -930 - air(t, 2.2)], near: { at: [40, -700], s: 1, kind: 'hang' }, far: { at: [250, -760], s: 1, kind: 'flat', rot: 0 } });
            let h = { look: [3, 6], rot: 0.16, mouth: 'smile', blink: blinks(t, [64.4], 0.2) }; h = to(t, 64.88, h, HER(W, { rot: 0 })); if (t > 67.6) h = to(t, 67.7, h, { look: [3, 6], rot: 0.14, mouth: 'smile', blink: 0.2 }); p.head = { ...h, hat: false }; return p;
        },
        woodcutter(t, W) {
            const go = t < 65.0 || t > 67.9 ? 1 : 0, r = Math.sin(t * 13) * go, p = stand({ neck: [74, -944 - air(t, 0.6)], near: { at: [190 + 12 * r, -742 - 8 * r], s: 1, kind: 'flat', rot: -0.1 }, far: { at: [196 - 12 * r, -756 + 8 * r], s: 1, kind: 'flat', rot: -0.05 } });
            let h = { look: [3, 4], rot: 0.08, mouth: 'smile', blink: blinks(t, [63.4, 64.7]) }; h = to(t, 65.0, h, HER(W, { rot: 0 })); if (t > 67.7) h = to(t, 67.8, h, { look: [3, 4], rot: 0.08, mouth: 'smile' }); p.head = { ...h, hat: false }; return p;
        },
    };
    // the places where things change hands (scene): the bowl merchant → conductor → baker; the bread boy → merchant; the loaf
    const JOIN = [[856, 299], [988, 412]], HALF = [836, 346], LOAF = [552, 346];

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
            const v = Film.twos(t) + 1e-6, W = WHO[id === 'teacher' && v > 66.5 ? 'teacherSat' : id === 'conductor' && v > 67.41 && v < 67.91 || id === 'baker' && v > 67.74 && v < 68.41 ? id + 'L' : id]; if (id === 'teacherSat' ? v < 66.5 : W.id === 'teacherSat') continue;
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
    root.Table = { people, WHO, DO, JOIN };
})(window);
