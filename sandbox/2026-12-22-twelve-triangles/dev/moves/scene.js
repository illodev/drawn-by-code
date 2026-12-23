// The check page of cast/moves.js and cast/folk.js: one case a second (--at 0,1,2 …). The cases
// are named in CASES; `node engine/render.mjs …/dev/moves/scene.js --at 0,1 --size 720`.
const DIR = 'sandbox/2026-12-22-twelve-triangles/';
const CASES = [];
const add = (name, fn) => CASES.push([name, fn]);
const D = Math.PI / 180, row = (n, k, step) => (k - (n - 1) / 2) * step;
const scoreQ = (n, bar, more) => ({ ...Score.folk(n, Film.T0(bar)), ...more });
// ── 0–15: the poor, as the score has them: front, at 80 degrees, from behind, front at 45 ──
for (const bar of [38, 58, 70, 110.5]) for (const [yaw, high] of [[0, 1.6], [80 * D, 1.6], [Math.PI, 1.6], [Math.PI * 0.86, 4.6]]) add(`poor ${bar} at ${(yaw / D).toFixed(0)}`, (F) => {
    F.bar = bar; F.t = Film.T0(bar); Plaza.draw(F); F.cam = { eye: [0, high, 10], at: [0, 1.1, 1.4], fov: 0.56 };
    Score.CROWD.forEach((n, k) => { const P = Folk.stand(n, { p: [row(5, k % 5, 1.6), 0, k < 5 ? 0.2 : 2.6], yaw, eye: F.cam.eye }); Folk.draw(F.people, n, P, scoreQ(n, bar)); });
});
// ── 16–19: faces of the poor, close ──
for (const [bar, who] of [[24.2, ['bap', 'taper']], [38, ['bap', 'jug']], [58, ['bap', 'taper']], [70, ['bap', 'jug']]]) add('close ' + bar, (F) => {
    F.bar = bar; F.t = Film.T0(bar); Plaza.draw(F); F.cam = { eye: [0, 1.7, 5.2], at: [0, 1.35, 0], fov: 0.62 };
    who.forEach((n, r) => [0, 45 * D, 80 * D, 100 * D].forEach((yaw, k) => { const P = Folk.stand(n, { p: [row(4, k, 1.15) , 0, r ? -1.2 : 0.4], yaw, eye: F.cam.eye }); Folk.draw(F.people, n, P, scoreQ(n, bar)); }));
});
// ── 20–29: each dance at eight eighths of two beats, front; 30–39 from the side ──
const ALL = ['top', 'bell', 'egg', 'skittle', 'bobbin', 'jug', 'pear', 'drum', 'bap', 'taper'];
for (const yaw of [0, Math.PI / 2]) for (const n of ALL) add(`dance ${n} ${yaw ? 'side' : 'front'}`, (F) => {
    F.bar = 5; Plaza.draw(F, { skip: ['orange*', 'leaves', 'trunk', 'basin', 'water', 'column', 'bowl', 'jets'] });
    for (let k = 0; k < 8; k++) Folk.draw(F.people, n, Moves.dance(n, k * 0.25, { p: [row(4, k % 4, 2.1), 0, k < 4 ? -1.6 : 1.7], yaw }), Score.folk(n, 0));
    F.cam = { eye: [0, 2.6, 10.6], at: [0, 0.85, 0], fov: 0.5 };
});
// ── 40–59: the bow: fits, knocks, short, fits flat, along u; 60–67 close, at the contact ──
const bowAt = (F, bar, kind, u, o = {}, cam) => { F.bar = bar; F.t = Film.T0(bar); Plaza.draw(F); F.cam = cam ?? Moves.BOWCAM; const { flat, ...B } = o, W = Moves.bow(kind, u, { ...B, flat: flat ?? Score.folk('taper', F.t).flat }); for (const n of ['taper', 'bap']) { W[n].eye = F.cam.eye; Folk.draw(F.people, n, W[n], Score.folk(n, F.t)); } return W; };
for (const [bar, kind, us] of [[6.5, 'fits', [0, 0.4, 0.7, 1]], [24, 'knocks', [0.15, 0.3, 0.37, 0.44, 0.52, 0.6, 0.68, 0.76, 0.84, 0.95]], [54, 'short', [0.5, 1]], [109.5, 'fits', [0.4, 0.8, 1]], [58, 'short', [1]]]) for (const u of us) add(`bow ${kind} ${bar} ${u}`, (F) => bowAt(F, bar, kind, u));
for (const [bar, kind, u] of [[6.5, 'fits', 1], [24, 'knocks', 0.3], [24, 'knocks', 0.9], [54, 'short', 1]]) for (const side of [0, 1]) add(`close ${kind} ${side}`, (F) => { const c = kind === 'knocks' && u > 0.5 ? 5.05 : 4.6; bowAt(F, bar, kind, u, {}, side ? { eye: [c + 1.9, 2.7, -3.1], at: [c, 1.25, -4.25], fov: 0.5 } : { eye: [c - 0.3, 1.5, -1.6], at: [c, 1.3, -4.4], fov: 0.5 }); });
// ── 70–: the crowd's actions, everybody at once: two rows in the open square ──
while (CASES.length < 70) add('', () => {});
const BARE = ['orange*', 'leaves', 'trunk', 'basin', 'water', 'column', 'bowl', 'jets'], ALL14 = ['shim', 'quoin', 'skittle', 'taper', 'pear', 'bell', 'bobbin', 'lug', 'plinth', 'jug', 'drum', 'top', 'egg', 'bap'];
const crowd = (name, fn, { bar = 5, yaw = 0, cam, Q, who = ALL14, step = 1.55, gone = [] } = {}) => add(name, (F) => {
    F.bar = bar; F.t = Film.T0(bar); Plaza.draw(F, { skip: BARE }); F.cam = cam ?? { eye: [0, 2.5, 10.8], at: [0, 1.05, 0], fov: 0.56 }; const m = Math.ceil(who.length / 2);
    who.forEach((n, k) => { const P = Folk.stand(n, { p: [row(m, k % m, step), 0, k < m ? -1.4 : 1.4], yaw, eye: F.cam.eye }), q = { ...(Q ? Q(n) : Score.folk(n, 0)) }; for (const g of gone) q[g] = -1; const W = fn(P, F, n, k) ?? P; if (W.who) Folk.draw(F.people, n, W, q); });
});
const NOHANDS = { gone: ['handL', 'handR'] };
crowd('clap: met', (P) => Moves.clap(P, 1)); crowd('clap: open', (P) => Moves.clap(P, 2)); crowd('clap: met, side', (P) => Moves.clap(P, 1), { yaw: 1.2 }); // 70 71 72
crowd('miss: crossed', (P) => Moves.clapMiss(P, 1), NOHANDS); crowd('miss: open', (P) => Moves.clapMiss(P, 2), NOHANDS); crowd('miss up', (P) => Moves.clapMiss(P, 1, { up: 1 }), { bar: 73 }); crowd('clap up', (P) => Moves.clap(P, 1, { up: 1 })); // 73–76
crowd('cheer 1', (P) => Moves.cheer(P, 1)); crowd('cheer 0.4', (P) => Moves.cheer(P, 0.4)); crowd('carryUp', (P) => Moves.carryUp(P)); // 77 78 79
for (const u of [0.25, 0.5, 0.65, 0.85]) crowd('pay ' + u, (P) => Moves.pay(P, u)); // 80–83
crowd('backOff', (P, F, n, k) => Moves.backOff(P, 0.1 * k)); crowd('turnAway', (P, F, n, k) => Moves.turnAway(P, (k % 7) / 6)); // 84 85
const SEAT = (F, P) => { F.live.color('#8a5a3c').look({}).at([P.p[0], 0.21, P.p[2]], [0, 0, 0], () => F.live.box(1.4, 0.42, 0.5)); };
crowd('sit', (P, F) => { SEAT(F, P); return Moves.sit(P); }); crowd('sit under, side', (P, F) => { F.live.color('#8a5a3c').look({}).at([P.p[0], 0.21, P.p[2]], [0, P.yaw, 0], () => F.live.box(1.4, 0.42, 0.5)); return Moves.sit(P, { on: 'under' }); }, { yaw: 0.9 }); // 86 87
crowd('lean', (P, F) => { F.live.color('#c98a6a').look({}).at([P.p[0], 1.1, P.p[2]], [0, P.yaw, 0], () => F.live.box(0.9, 2.2, 0.2)); P.p = [P.p[0] + Math.sin(P.yaw) * 0.1, 0, P.p[2] + Math.cos(P.yaw) * 0.1]; return Moves.lean(P); }, { yaw: 1.1 }); // 88
for (const u of [0.1, 0.35, 0.6, 1]) crowd('leaf ' + u, (P, F, n, k) => Moves.leaf(P, u, k), { bar: 70, Q: (n) => Score.folk(n, Film.T0(70)) }); // 89–92
crowd('look', (P, F, n, k) => { const T = [0.2, 2.2, 2.2]; F.live.color('#2a2036').at(T, [0, 0, 0], () => F.live.box(0.12, 0.12, 0.12)); return Moves.look(P, T); }); // 93
for (const [e, a] of [[[0, 2.5, 10.8], [0, 1.05, 0]], [[-6, 1.2, 6], [0, 0.6, 0]], [[0, 6, 7], [0, 0, 0]]]) add('shadowWalk', (F) => { F.bar = 75; F.t = Film.T0(75); Plaza.draw(F, { skip: BARE }); F.cam = { eye: e, at: a, fov: 0.62 }; ALL14.forEach((n, k) => Moves.shadowWalk(F.people, n, { p: [row(7, k % 7, 1.5), 0, k < 7 ? -1.4 : 1.6], yaw: 2.4, s: 0.13 * k, key: Look.at(75).keyDir })); }); // 94 95 96
// ── 97–: things in motion, eight consecutive frames (24 a second) of one actor ──
const film = (name, from, fn, { who, bar = 5, step = 1.6, cam, Q, gone = [] } = {}) => add(name, (F) => { F.bar = bar; F.t = Film.T0(bar); Plaza.draw(F, { skip: BARE }); F.cam = cam ?? { eye: [0, 3, 10.6], at: [0, 0.8, 0], fov: 0.44 }; for (let k = 0; k < 8; k++) { const P = Folk.stand(who, { p: [row(4, k % 4, step), 0, k < 4 ? -1.7 : 1.5], eye: F.cam.eye }), q = { ...(Q ?? Score.folk(who, 0)) }; for (const g of gone) q[g] = -1; Folk.draw(F.people, who, fn(P, from + k * (134 / 60 / 24), k), q); } });
film('clap, frame by frame', 0.35, (P, b) => Moves.clap(P, b), { who: 'bell' }); film('miss, frame by frame', 0.35, (P, b) => Moves.clapMiss(P, b), { who: 'bell', ...NOHANDS }); // 97 98
crowd('pay 0.5, side', (P) => Moves.pay(P, 0.5), { yaw: 1.25 }); film('turnAway', 0, (P, b, k) => Moves.turnAway(P, k / 7), { who: 'skittle' }); film('backOff', 0, (P, b, k) => { P.yaw = 1.2; return Moves.backOff(P, k * 0.12); }, { who: 'pear' }); film('steady', 0, (P, b, k) => { P.yaw = -Math.PI / 2 + k * 0.35; return Moves.steady(P, [P.p[0] + Math.sin(P.yaw) * 0.62, 1.95, Math.cos(P.yaw) * 0.62], [Math.sin(P.yaw), 0, Math.cos(P.yaw)]); }, { who: 'taper' }); // 99–102
for (const n of ALL) film('dance in motion ' + n, 0.6, (P, b) => Moves.dance(n, b, { p: P.p }), { who: n, step: 1.7 }); // 103–112
// ── 113–116: the clap at the instant of contact, close: from the front and from the side, fingers and blocks ──
for (const [q, bar] of [[2, 5], [1, 57]]) for (const side of [0, 1]) add(`clap close q${q} ${side}`, (F) => {
    F.bar = bar; F.t = Film.T0(5); Plaza.draw(F, { skip: BARE }); F.cam = { eye: [0, 1.55, 4.6], at: [0, 0.98, 0], fov: 0.5 };
    ['bell', 'bap', 'jug'].forEach((n, k) => { const P = Folk.stand(n, { p: [row(3, k, 1.2), 0, 0], yaw: side ? 1.25 : -0.35 }); Moves.clap(P, 1, { q }); Folk.draw(F.people, n, P, { ...Score.folk(n, 0), handL: q, handR: q }); });
});
for (const u0 of [0.27, 0.55]) add('knock in motion ' + u0, (F) => { F.bar = 24; F.t = Film.T0(24); Plaza.draw(F, { skip: BARE }); F.cam = { eye: [0, 4.2, 11], at: [0, 0.9, 0], fov: 0.62 }; for (let k = 0; k < 8; k++) { const W = Moves.bow('knocks', u0 + k * 0.0196, { at: [row(4, k % 4, 2.7), k < 4 ? -2.2 : 1.6] }); for (const n of ['taper', 'bap']) Folk.draw(F.people, n, W[n], Score.folk(n, F.t)); } }); // 117 118
for (const q of [2, 1]) for (const [eye, n] of [[[0, 1.3, 2.6], 'jug'], [[1.6, 1.2, 2.2], 'jug'], [[0, 1.3, 2.6], 'plinth']]) add('contact', (F) => { F.bar = 5; Plaza.draw(F, { skip: BARE }); F.cam = { eye, at: [0, 0.6, 0.55], fov: 0.42 }; Folk.draw(F.people, n, Moves.clap(Folk.stand(n), 1, { q }), { ...Score.folk(n, 0), handL: q, handR: q }); }); // 119–124
add('close fits 109', (F) => bowAt(F, 109.5, 'fits', 1, {}, { eye: [4.3, 1.5, -1.6], at: [4.6, 1.3, -4.4], fov: 0.5 })); // 125
for (const [bar, flat] of [[109.5, 1], [110.25, 0.5], [110.9, 0]]) add('fits, filling again ' + flat, (F) => bowAt(F, bar, 'fits', 1, { flat }, { eye: [3.4, 2.2, 0.2], at: [4.85, 1.2, -4.6], fov: 0.55 })); // 126 127 128
for (const h of [0, 1]) add('dances from behind ' + h, (F) => { F.bar = 5; Plaza.draw(F, { skip: BARE }); F.cam = { eye: [0, 2.6, 10.6], at: [0, 0.95, 0], fov: 0.52 }; ALL.forEach((n, k) => Folk.draw(F.people, n, Moves.dance(n, h * 0.5 + 1, { p: [row(5, k % 5, 1.85), 0, k < 5 ? -1.6 : 1.7], yaw: Math.PI * 0.94 }), Score.folk(n, 0))); }); // 129 130
Motion.scene({
    fps: 1, duration: 200, logical: [1440, 1080],
    uses: ['styles/early-cg/early-cg.js', ...['song.js', 'cast/tris.js', 'cast/folk.js', 'cast/people.js', 'cast/gang.js', 'cast/moves.js', 'set/plaza.js', 'score.js', 'look.js', 'film.js'].map((f) => DIR + f)],
    setup(env) { return { R: EarlyCG.renderer(env) }; },
    draw(g, t, env) {
        const i = Math.floor(t + 0.01), F = { t: 0, bar: 0, beat: 0, ground: [], still: [], cast: [], loose: EarlyCG.soup(), lines: EarlyCG.wires(), xray: EarlyCG.wires(), live: EarlyCG.soup(), people: EarlyCG.soup() };
        if (!CASES[i]) return;
        CASES[i][1](F);
        env.state.R.frame(g, { cam: F.cam, ground: F.ground, still: [...F.still, ...F.cast], shadowStill: F.cast, liveSet: F.loose, castSet: F.people, live: F.live, lines: F.lines, xray: F.xray, inside: '#4a3560', style: F.style ?? Look.at(F.bar), seed: i });
    },
});
