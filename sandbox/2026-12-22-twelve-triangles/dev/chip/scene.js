// The chip's own page: one still per second, each a sheet of small cameras.
//   node engine/render.mjs sandbox/2026-12-22-twelve-triangles/dev/chip/scene.js --at 0,6,12
// 0 the lid · 1 the pinch from six sides · 2 3 the flick · 4 5 6 the plectrum in her hand at four
// levels · 7 the fist · 8 two palms · 9 10 the rope · 11 the string alone · 12 13 he plays · 14 the
// load · 15 16 25 he gives it · 17 18 into his lap · 19 20 the fist opens and he takes it · 21 she
// holds it out, he hoists it, she hooks it · 22 he gives it back · 23 the flight · 24 she strikes ·
// 26 details · 27 28 29 frames in a row at 24 a second: playing, plucking, flicking on the walk
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const VIEWS = {};
// several cameras in one still: each panel is a whole frame drawn small
function sheet(g, env, cols, rows, list) {
    const [W, H] = env.px;
    list.forEach((v, k) => { const x = Math.round((k % cols) * W / cols), y = Math.round(Math.floor(k / cols) * H / rows), gg = { save() {}, restore() {}, setTransform() {}, drawImage: (cv) => g.drawImage(cv, x, y, W / cols, H / rows) }; shot(gg, env, v, k); });
}
function shot(g, env, v, seed = 0) {
    const nil = () => EarlyCG.soup(), F = { t: 0, bar: v.bar ?? 0, ground: [], still: [], cast: [], live: nil(), people: nil(), loose: nil(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), cam: v.cam };
    v.draw(F);
    if (!F.ground.length) F.ground.push(Plaza.ground());
    env.state.R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, mirrorAt: F.mirrorAt, hole: F.hole, inside: '#4a3560', style: { ...Look.at(F.bar), ...F.style }, seed });
}
const Q1 = () => ({ ...Folk.level(1), handL: 2, handR: 2, gap: 1 });
const PAGES = [
    // lid + pinch close-ups
    () => [3, 2, [0, 0.35, 0.7, 1].map((u) => ({ cam: { eye: [1.2, 2.4, 3], at: [0, 1.35, 0], fov: 0.45 }, draw(F) { const P = Folk.stand('quoin', { yaw: 0.2 }); Folk.draw(F.people, 'quoin', P, Q1()); Chip.draw(F.people, Chip.lift(P, u)); } })).concat([0, 1].map((b) => ({ cam: { eye: b ? [0, 1.75, 3.6] : [3, 1.9, 1.2], at: [0, 1.35, 0], fov: 0.45 }, draw(F) { const P = Folk.stand('quoin'); Folk.draw(F.people, 'quoin', P, Q1()); Chip.draw(F.people, Chip.lift(P, 0.9)); } })))],
    // the pinch itself, from six sides
    () => [3, 2, [0, 1, 2, 3, 4, 5].map((j) => ({ cam: { eye: V3(j, 1.5), at: [0, 1.5, 0], fov: 0.5 }, draw(F) { const P = Folk.stand('quoin'); P.p = [0, 0, 0]; const M = EarlyCG.frame([0, 1.5, 0]); P.hands.R = { M: EarlyCG.frame([0, 1.32, 0], [0, 0, 0]), reach: 99, curl: [Chip.pinch('R').curl, 0.42, 0.3, 0.2], thumb: 1.05, spread: 0.5 }; const s = EarlyCG.soup(); s.color('#b96a47').look({ smooth: 1, gloss: 0.1 }).within(Chip.scl(P.hands.R.M, 1.2), () => Tris.hand(s, -1, 2, P.hands.R)); F.people.all(s); const L = Chip.seat('R', { turn: 0.0, side: -1 }), W = Chip.unit(EarlyCG.mm(P.hands.R.M, L)), c = EarlyCG.mp(Chip.scl(P.hands.R.M, 1.2), Chip.org(L)); Chip.draw(F.people, Chip.scl(Chip.at(W, EarlyCG.V.sub(c, EarlyCG.V.mul(Chip.col(W, 1), Chip.home().base * 0.6 * 0.5))), 0.5)); } }))],
    // the flick, from the front and from his left
    () => [4, 3, [0.1, 0.19, 0.25, 0.42, 0.62, 0.7].flatMap((u) => [0, 1].map((b) => flickView(u, b)))],
    () => [4, 3, [0.7, 0.745, 0.78, 0.82, 0.9, 1].flatMap((u) => [0, 1].map((b) => flickView(u, b)))],
    // strum at four levels, two cameras
    () => [4, 3, [0, 1, 2].flatMap((c) => [0, 1, 2, 3].map((q) => strumView(q, c)))],
    () => [2, 2, [0, 1, 2, 3].map((q) => strumView(q, 2))],
    () => [2, 2, [0, 1, 2, 3].map((q) => strumView(q, 0))],
    // 7 fist opening, two cameras
    () => [4, 3, [0, 0.35, 0.6, 1].flatMap((u) => [0, 1, 2].map((b) => [u, b])).sort((a, b) => a[1] - b[1]).map(([u, b]) => ({ cam: { eye: [[0.9, 1.75, 2.0], [-0.9, 1.7, 1.7], [0.35, 2.1, 1.0]][b], at: [0.2, 1.05, 0.5], fov: b === 2 ? 0.6 : 0.5 }, draw(F) { const P = Folk.stand('quoin'), M = Chip.fist(P, u); Folk.draw(F.people, 'quoin', P, Q1()); Chip.draw(F.people, M); } }))],
    // 8 offer: front, side, above; with and without wind
    () => [3, 2, [0, 1].flatMap((fly) => [0, 1, 2].map((b) => ({ cam: { eye: [[0.5, 1.6, 3.4], [3.2, 1.5, 0.9], [0.5, 2.4, 1.7]][b], at: [0, 1, 0.3], fov: b === 2 ? 0.6 : 0.62 }, draw(F) { const P = Gang.bearer('quoin', { s: 0.3, beat: 0.2, h: 0.9 }); P.brow = -0.5; const M = Chip.offer(P, { fly, t: 0.4 }); Folk.draw(F.people, 'quoin', P, Q1()); Chip.draw(F.people, M); } })))],
    // 9 the rope: whole set, lean, pluck, touch
    () => [3, 2, [ropeView(0, 0), ropeView(1, 1), ropeView(1, 2), ropeView(2, 1), ropeView(2, 2), ropeView(2, 3)]],
    // 10 close
    () => [2, 2, [0, 1].map((k) => ({ cam: { eye: [0.35, 2.1, 1.0], at: [0.2, 1.05, 0.6], fov: 0.4 }, draw(F) { const P = Folk.stand('quoin'), M = k ? Chip.offer(P) : Chip.fist(P, 1); Folk.draw(F.people, 'quoin', P, Q1()); Chip.draw(F.people, M); } })).concat(ropeView(2, 1), ropeView(2, 3))],
    // 11 the string alone
    () => [3, 2, [[0, 0], [1, 0.16], [1, 0.08], [1.5, 0.16], [2, 0.16], [3, 0.16]].map(([bellies, amp], i) => ({ cam: { eye: [0.7, 1.2, 4.6], at: [0.7, 0.45, 0], fov: 0.75 }, draw(F) { Plaza.draw(F, { skip: ['clock'] }); F.hole = [0.5, 0, 1.75, -1.5]; Chip.string(F.lines, Chip.ROPE.a, Chip.ROPE.b, { bellies, amp, t: i * 0.37 }); } }))],
    // 12 the guitarist: front, his left, his right, above; note and rest
    () => [3, 2, [[0, 0.05, 1], [1, 0.05, 1], [2, 0.05, 1], [3, 1.3, 2], [0, 2.9, 2], [1, 5.1, 4]].map(([c, beat, d]) => guitarView(c, beat, d))],
    () => [2, 2, [[4, 0.0, 1], [5, 0, 1], [6, 0.0, 1], [7, 0.0, 1]].map(([c, beat, d]) => guitarView(c, beat, d))],
    // 14 the guitar as a load
    () => [3, 2, [[3.2, 2, 2.4], [0.4, 1.9, 4], [-3.4, 1.8, 1.4], [1.6, 2.6, -3.0], [-1.6, 2.4, 2.2], [-0.4, 1.9, -4]].map((eye, i) => ({ cam: { eye, at: [0, 1.15, -0.1], fov: 0.62 }, draw(F) { const o = Chip.load(0.3 + i * 0.14, { beat: i * 0.25 }); Folk.draw(F.people, 'quoin', o.P, Q1()); Tris.part('guitar', Tris.stand({ guitar: 'world', G: o.G }), 3, {}, F.people); } }))],
    // 15 give: from the side camera, six moments
    () => [4, 2, [0, 0.14, 0.22, 0.34, 0.45, 0.52, 0.65, 1].map((u) => giveView(u, 0))],
    () => [4, 2, [0, 0.14, 0.22, 0.34, 0.45, 0.52, 0.65, 1].map((u) => giveView(u, 1))],
    // 17 settle, with her
    () => [4, 2, [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((u) => settleView(u, 0))],
    () => [4, 2, [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((u) => settleView(u, 1))],
    // 19 begin
    () => [4, 2, [0, 0.15, 0.3, 0.42, 0.52, 0.65, 0.8, 1].map((u) => beginView(u, 0))],
    () => [4, 2, [0, 0.15, 0.3, 0.42, 0.52, 0.65, 0.8, 1].map((u) => beginView(u, 1))],
    // 21 present, hoist, load + hook
    () => [4, 2, [0, 0.3, 0.5, 0.7, 0.85, 1].map((u) => hoistView(u)).concat([0, 3].map((c) => hookView(c)))],
    // 22 give back
    () => [4, 2, [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1].map((u) => backView(u))],
    // 23 the flight, whole
    () => [4, 2, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((u) => airView(u, 0))],
    // 24 she catches it and strikes
    () => [4, 2, [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85, 1].map((u) => strikeView(u))],
    // 25 give, close
    () => [4, 2, [0.25, 0.29, 0.33, 0.37, 0.4, 0.43, 0.46, 0.5].map((u) => giveView(u, 1))],
    // 26 details
    () => [2, 2, [{ cam: { eye: [1.7, 0.75, 1.0], at: [0.56, 0.52, 0.45], fov: 0.4 }, draw(F) { const o = Chip.load(0.4); quoin(F, o.P); guitar(F, o.G); } }, hookView(2), hookView(3), giveView(0.85, 2)]],
    // 27 28 29 frames in a row (BF: a frame in beats)
    () => [4, 2, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => guitarView(4, 1.7 + i * BF, 4))],
    () => [4, 2, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => pluckView(-0.35 + (i % 4) * 2 * BF, i > 3 ? 1 : 0))],
    () => [4, 2, [0, 1, 2, 3, 4, 5, 6, 7].map((i) => walkFlick(0.66 + i / 43.2))],
];
const BF = 1 / 10.8;
const pluckView = (beat, c = 0) => ({ cam: c ? { eye: [0.9, 1.5, 0.1], at: [-0.75, 0.9, -1.35], fov: 0.5 } : { eye: [-2.0, 1.15, 0.5], at: [-0.7, 0.85, -1.3], fov: 0.46 }, draw(F) { Plaza.draw(F, { skip: ['clock'] }); F.hole = [0.5, 0, 1.75, -1.5]; const S = 0.13, P = Folk.stand('quoin', { ...Chip.post(S), brow: -0.3 }), r = Chip.pluck(P, Chip.onRope(S), { beat, per: 1, s: S }); quoin(F, P); Chip.draw(F.people, r.M); Chip.string(F.lines, Chip.ROPE.a, Chip.ROPE.b, { bellies: 2, amp: r.bend ? 0 : Chip.ring(r.since * 0.45), t: beat * 0.45, bend: r.bend }); } });
const walkFlick = (u) => ({ cam: { eye: [-2.6, 2.0, 4.6], at: [-3.3, 1.5, 1.9], fov: 0.6 }, draw(F) { const s = (u - 0.75) * 4 * 0.56, P = Folk.stand('quoin', { p: [-3.4 - s, 0, 1.9], yaw: -Math.PI / 2 }); Folk.walk(P, s + 5); const f = Chip.flick(P, u); quoin(F, P); Chip.draw(F.people, f.M, { edge: { lines: F.lines, eye: this.cam.eye } }); } });
const tris = (F, P, Q = Tris.FULL) => { Tris.draw(F.live, F.lines, P, Q); F.mirrorAt = [P.p[0], 1.2, P.p[2]]; };
const quoin = (F, P) => Folk.draw(F.people, 'quoin', P, Q1()), guitar = (F, G) => Chip.guitar(F.people, G);
const LIGHT = () => Tris.NONE;
const giveView = (u, c) => ({ cam: [{ eye: [-0.9, 1.95, 3.6], at: [-0.95, 1.1, 0.5], fov: 0.62 }, { eye: [-0.7, 1.75, 1.9], at: [-0.98, 1.12, 0.66], fov: 0.5 }, { eye: [-0.8, 1.6, 1.4], at: [-0.95, 1.08, 0.66], fov: 0.4 }][c], draw(F) { const TP = Tris.stand(), Q = Folk.stand('quoin', Chip.beside(TP)); const g = Chip.give(Q, TP, u); quoin(F, Q); tris(F, TP, LIGHT()); Chip.draw(F.people, g.M, { edge: { lines: F.lines, eye: this.cam.eye } }); } });
const airView = (u) => ({ cam: { eye: [-1.6, 1.7, 5.4], at: [-1.7, 1.2, 0.8], fov: 0.72 }, draw(F) { const Q = Folk.stand('quoin', { p: [-3.4, 0, 1.9], yaw: -Math.PI / 2 }), f = Chip.flick(Q, 0.75 + 0.25 * u); quoin(F, Q); const TP = Chip.ready(Tris.stand()); tris(F, TP, LIGHT()); Chip.draw(F.people, f.M, { edge: { lines: F.lines, eye: this.cam.eye } }); } });
const strikeView = (u) => ({ cam: { eye: [-0.7, 1.7, 2.6], at: [-0.35, 1.3, 0.4], fov: 0.55 }, draw(F) { const TP = Tris.play(Tris.stand(), 0.05 + u * 0.45), M = Chip.strike(TP, u, { q: 0 }); tris(F, TP, LIGHT()); if (u >= 1) Chip.lightHand(F.lines, TP); Chip.draw(F.people, M, { edge: { lines: F.lines, eye: this.cam.eye } }); } });
const O0 = { p: [0, 0, 0], yaw: 0 };
const settleView = (u, c) => ({ cam: [{ eye: [-1.7, 1.9, 3.6], at: [0.1, 1.15, 0.4], fov: 0.72 }, { eye: [3.4, 1.9, 1.8], at: [0.2, 1.15, 0.6], fov: 0.72 }][c], draw(F) { const o = Chip.settle(u, O0); bench(F); quoin(F, o.P); guitar(F, o.G); const TP = Tris.stand({ ...Chip.helper(O0), guitar: 'none' }); Chip.guide(TP, o.G); tris(F, TP); } });
const beginView = (u, c) => ({ cam: [{ eye: [0.5, 1.7, 2.8], at: [0.1, 1.05, 0.4], fov: 0.55 }, { eye: [-1.5, 1.9, 1.9], at: [0.1, 1.05, 0.5], fov: 0.5 }][c], draw(F) { const o = Chip.begin(u, 0, O0); bench(F); quoin(F, o.P); guitar(F, o.G); Chip.draw(F.people, o.chip); F.mirrorAt = [0, 1, 1]; } });
const hoistView = (u) => ({ cam: { eye: [3.2, 1.9, 2.6], at: [0, 1.2, 0.5], fov: 0.72 }, draw(F) { const TP = Tris.stand({ p: [0, 0, 1.7], yaw: Math.PI, guitar: 'none' }), G0 = Chip.present(TP), P = Gang.bearer('quoin', { h: 0.5 }); P.brow = -0.6; const o = Chip.hoist(P, G0, u); quoin(F, o.P); guitar(F, o.G); tris(F, TP); } });
const hookView = (c) => ({ cam: [{ eye: [3.0, 2.0, -0.6], at: [-0.2, 1.4, -0.7], fov: 0.62 }, { eye: [0.9, 2.4, -1.9], at: [-0.3, 1.95, -0.9], fov: 0.4 }, { eye: [0.75, 2.35, -0.1], at: [-0.19, 1.78, -0.64], fov: 0.4 }, { eye: [-1.2, 1.9, -0.3], at: [-0.19, 1.78, -0.64], fov: 0.4 }][c], draw(F) { const o = Chip.load(0.4, { beat: 0.3 }); quoin(F, o.P); guitar(F, o.G); const TP = Tris.stand({ ...Chip.behind(o.G), guitar: 'none', hands: { R: Tris.rest(-1), L: Tris.rest(1) } }); Chip.hook(TP, o.G); tris(F, TP); } });
const backView = (u) => ({ cam: { eye: [-3.2, 1.9, 2.8], at: [0, 1.1, 0.7], fov: 0.75 }, draw(F) { const o = Chip.guitarist(1.2, { ...O0, joy: 1 }), TP = Tris.play(Tris.stand({ p: [0.1, 0, 1.85], yaw: Math.PI }), 1.2), b = Chip.giveBack(o.P, TP, o.G, u); bench(F); quoin(F, o.P); tris(F, TP); Chip.draw(F.people, b.chip); } });
const bench = (F) => F.cast.push(Film.memo('bench', (s) => { s.color('#e3c79a').at([0, 0.21, 0], [0, 0, 0], () => s.box(2.2, 0.42, 0.44)); }));
function guitarView(c, beat, density) {
    return { cam: [{ eye: [0.3, 1.45, 3.3], at: [0, 0.95, 0.2], fov: 0.6 }, { eye: [2.8, 1.5, 1.6], at: [0, 0.95, 0.2], fov: 0.6 }, { eye: [-2.6, 1.4, 1.9], at: [0, 0.95, 0.2], fov: 0.6 }, { eye: [0.5, 2.8, 1.9], at: [0, 0.95, 0.2], fov: 0.6 },
        { eye: [-0.1, 1.1, 1.75], at: [-0.1, 0.8, 0.5], fov: 0.5 }, { eye: [-1.0, 1.4, 1.4], at: [-0.12, 0.8, 0.5], fov: 0.5 }, { eye: [0.75, 1.1, 1.6], at: [0.5, 1.0, 0.5], fov: 0.45 }, { eye: [1.5, 1.5, 0.6], at: [0.5, 1.0, 0.5], fov: 0.45 }][c], draw(F) {
        const o = Chip.guitarist(beat, { density, p: [0, 0, 0], yaw: 0, joy: density / 4 }); bench(F); Folk.draw(F.people, 'quoin', o.P, Q1()); Tris.part('guitar', Tris.stand({ guitar: 'world', G: o.G }), 3, {}, F.people); Chip.draw(F.people, o.chip); if (o.string) Chip.string(F.lines, o.string.a, o.string.b, { amp: o.string.amp, t: beat, width: 1.2, ghosts: 5, n: 24 }); F.mirrorAt = [0, 1, 1];
    } };
}
function ropeView(what, c) {
    const S = 0.13, E = Chip.onRope(S);
    return { cam: [{ eye: [0.4, 1.9, 6.2], at: [0.3, 0.7, 0], fov: 0.72 }, { eye: [-0.6, 1.5, 1.6], at: [-0.6, 0.95, -1.4], fov: 0.55 }, { eye: [-2.6, 1.3, 0.7], at: [-0.6, 0.9, -1.4], fov: 0.5 }, { eye: [1.3, 0.75, 2.2], at: [0.6, 0.2, 0], fov: 0.62 }][c], draw(F) {
        Plaza.draw(F, { skip: ['clock'] }); F.hole = [0.5, 0, 1.75, -1.5];
        const P = Folk.stand('quoin', { ...Chip.post(S, { lean: what === 1 }), brow: -0.4 });
        let bend = null, M = null;
        if (what === 1) { Chip.lean(P, S); bend = [S, [0, -0.02, 0]]; } else { const r = Chip.pluck(P, E, { beat: 0.93, per: 1, s: S }); M = r.M; bend = r.bend; }
        Folk.draw(F.people, 'quoin', P, Q1()); if (M) Chip.draw(F.people, M);
        const L = Folk.stand('plinth', { p: [2.6, 0, 2.2], yaw: -2.4, y: 0.1 }); L.feet.R.p = [-0.3, 0, 0.45]; L.feet.L.p = [0.3, 0, 0.45]; Folk.draw(F.people, 'plinth', L, Folk.level(1));
        const TP = Tris.stand({ p: [0, -1.5, 0], guitar: 'none', look: [0.6, 0.9], hands: { R: Tris.rest(-1), L: Tris.rest(1) } }); if (what !== 1) Chip.touch(TP, Chip.onRope(0.5));
        if (c === 0 || c === 3) Tris.draw(F.live, F.lines, TP, Tris.FULL); F.mirrorAt = [0, 0, 0];
        Chip.string(F.lines, Chip.ROPE.a, Chip.ROPE.b, { bellies: 2, amp: what === 1 ? 0 : 0.13, t: 1.3, bend });
    } };
}
const flickView = (u, b) => ({ cam: { eye: b ? [2.9, 2.2, 1.0] : [0.9, 2.3, 3.0], at: [0, 1.6, 0], fov: 0.55 }, draw(F) { const P = Folk.stand('quoin'), f = Chip.flick(P, u, { from: Chip.unit(EarlyCG.frame([0.4, 2, -0.3])) }); if (f.who === 'air') f.M = null; Folk.draw(F.people, 'quoin', P, Q1()); if (f.M) Chip.draw(F.people, f.M); } });
const strumView = (q, c) => ({ cam: { eye: [[0.15, 1.5, 1.9], [-0.9, 1.6, 1.5], [0.7, 0.9, 1.4]][c], at: [-0.05, 1.05, 0.7], fov: 0.42 }, draw(F) { const P = Tris.play(Tris.stand(), 0.1 + 0.12 * c); Tris.draw(F.live, F.lines, P, Tris.level(q)); Chip.strum(F.live, F.lines, P, { q }); F.mirrorAt = [0, 1.2, 0]; } });
const V3 = (j, y) => { const a = j * Math.PI / 3; return [Math.sin(a) * 1.3, y + 0.25, Math.cos(a) * 1.3]; };
Motion.scene({
    fps: 1, duration: 30, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'cast/chip.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) { const [c, r, list] = PAGES[Math.floor(t + 0.01)](); sheet(g, env, c, r, list); },
});
