// Every move of the library (rig/moves.js), as strips of consecutive drawings. node tools/shot.mjs cast-moves --at 0,1 --size 2400
//   page n (whole seconds): the move LIST[n], 8 drawings from the side, three quarters and the front; n + 0.5: the same in gouache ('body')
//   100 … : the moves of BIG large, 2 drawings in 'cel' or 'body'. 1000 + 10 n: LIST[n] running, for clips: --clip 1130-1134 --mute (there is no song that far on)
{ const M = Moves, UNIT = 0.72 / 175, PI = Math.PI, one = (name, o) => (u) => M[name](u, o), loop = (f, secs) => (u) => f(u * secs), hung = (f, v) => (u) => M.carried(f(u), { u, k: v });
// name, what it is, seconds, u → pose or pair, { k: picture px per metre, at: [x, y, z] metres the lens looks at, from, to: part of the move, n }
const LIST = [
    ['stand', 'alive: breath, weight, an ear', 6, loop((s) => M.stand(s, { alert: 0.4 }), 6)],
    ['walk', 'one stride', 0.95, (u) => M.walk(u), { go: 1 }],
    ['walk tired', 'one stride', 1.15, (u) => M.walk(u, { mood: 'tired' }), { go: 1 }],
    ['walk lame', 'the right hind leg hardly touches (o.limp \'hr\')', 1.05, (u) => M.walk(u, { limp: 'hr' }), { go: 1 }],
    ['trot', 'one stride', 0.5, (u) => M.trot(u), { go: 1 }],
    ['heavy', 'the last metres of the race (B35)', 0.42, (u) => M.heavy(u), { go: 1 }],
    ['sit', 'then rise is the way back', 0.95, one('sit')],
    ['stretch', 'chest down, a yawn, then one hind leg trails', 1.75, one('stretch')],
    ['rise', '', 0.9, one('rise'), { go: 1 }],
    ['lieDown', 'a pair of legs at a time, a long breath out (C36)', 3.6, one('lieDown')],
    ['headDown', 'to sleep (C37)', 2.8, one('headDown')],
    ['getUp', 'from her elbows, with great effort (C34)', 4.6, one('getUp'), { go: 1 }],
    ['hear', 'A05', 0.75, one('hear')],
    ['lookBack', 'over her shoulder', 0.95, one('lookBack')],
    ['explode', 'out of the box', 0.46, one('explode'), { go: 1 }],
    ['skid', 'C06', 1.25, one('skid'), { go: 1 }],
    ['jumpOver', 'C26, C19', 0.44, one('jumpOver'), { k: 125, go: 1 }],
    ['fall', 'C26', 1.9, one('fall'), { k: 125, go: 1 }],
    ['leverGrab', 'C10', 0.8, one('leverGrab'), { at: [0.1, 0.55, 0], k: 125 }],
    ['leverPull', 'one heave', 1.1, loop((s) => M.leverPull(s), 1.1), { at: [0.1, 0.55, 0], k: 125 }],
    ['leverPull', 'hang: all her weight', 1.1, loop((s) => M.leverPull(s, { hang: 1 }), 1.1), { at: [0.1, 0.55, 0], k: 125 }],
    ['leverGive', '', 0.95, one('leverGive'), { at: [0.1, 0.55, 0], k: 125 }],
    ['tear', 'the gate, with her teeth (C02)', 1.2, loop((s) => M.tear(s), 1.2)],
    ['tearGive', '', 0.9, one('tearGive'), { go: 1 }],
    ['leapRail', 'B41', 1.05, one('leapRail'), { k: 110, at: [0.1, 0.5, 0], go: 1 }],
    ['snap', 'a drone in the air (C31)', 1.2, one('snap'), { k: 105, at: [0.05, 0.75, 0], go: 1 }],
    ['worry', 'and shakes it', 0.6, loop((s) => M.worry(s), 0.6)],
    ['shake', 'from the head to the tail', 1.4, one('shake'), { from: 0.28, to: 0.46 }],
    ['jolt', 'C29: standing over it', 0.9, (u) => M.jolt(u, { from: M.astride(0) })],
    ['stepOver', 'C28', 1.8, one('stepOver'), { go: 1 }],
    ['coverDown', 'elbows, then hips', 0.8, one('coverDown'), { at: [0.1, 0.45, 0], k: 125 }],
    ['nudge', 'C31: gets another to its feet', 2.6, one('nudge')],
    ['pupWake', '', 2.6, one('pupWake'), { pup: 1 }],
    ['pupSit', '', 0.7, one('pupSit'), { pup: 1 }],
    ['pupUp', 'on its hind legs at the bars (A11)', 1.15, one('pupUp'), { pup: 1, k: 290, at: [0.03, 0.21, 0] }],
    ['pupMiss', 'jumps, misses, falls back (A11)', 2.2, one('pupMiss'), { pup: 1, k: 275, at: [0.02, 0.23, 0] }],
    ['pupRun', 'one bound', 0.33, (u) => M.pupRun(u), { pup: 1, go: 1 }],
    ['pupTumble', 'falls over its own paws (C34)', 1.7, one('pupTumble'), { pup: 1, go: 1, k: 290 }],
    ['pupTrot', 'beside her', 0.42, (u) => M.pupTrot(u), { pup: 1, go: 1 }],
    ['pupFlinch', 'a gate falls', 0.8, one('pupFlinch'), { pup: 1 }],
    ['curled', 'in the straw (A03)', 4, loop((s) => M.curled(s), 4)],
    ['lickLying', 'three licks (A09)', 4.2, one('lickLying'), { from: 0.13, to: 0.4, k: 260, at: [0.36, 0.3, 0.1] }],
    ['lickStanding', 'three licks (C29)', 4.2, one('lickStanding'), { from: 0.13, to: 0.4, k: 220, at: [0.42, 0.34, 0] }],
    ['hiding', 'under the boards (C14)', 3, loop((s) => M.hiding(s), 3), { k: 170, at: [0.2, 0.2, 0] }],
    ['headUnder', 'C34', 3.2, one('headUnder'), { k: 170, at: [0.42, 0.22, 0] }],
    ['scruffPull', 'C34', 4, one('scruffPull'), { k: 170, at: [0.42, 0.22, 0] }],
    ['settle', 'turns round twice and fits itself in (C36)', 5, one('settle'), { k: 170, at: [0.18, 0.22, 0.1] }],
    ['chinOver', 'C38, one ear', 1.2, loop((s) => M.chinOver(s, { ear: M.ear1(s - 0.2) }), 1.2), { k: 200, at: [0.4, 0.18, 0] }],
    ['putDown', 'C07', 2.7, one('putDown'), { at: [0.2, 0.36, 0], k: 125 }],
    ['carried', 'at a run', 0.41, hung((u) => Run.pose(u, 900), 0.2), { at: [0.1, 0.4, 0], k: 120, go: 1 }],
];
// what she does it to, as bare lines in her units: the lever, the gate's bar, the rail and the hare's back, the drone, the puppy's bars
const PROPS = {
    lever: (P) => { const a = P.bar ?? 0, [x, y] = M.GRIP.lever; return [[[x + M.BAR, y - 40, 0], [x + M.BAR, y + 40, 0]], [[x + M.BAR, y, 0], [x + M.BAR * (1 - Math.cos(a)), y - M.BAR * Math.sin(a), 0]]]; },
    tear: (P) => { const [x, y] = M.GRIP.tear, g = P.grip ?? [0, 0, 0]; return [[[x, 0, -30], [x, 220, -30]], [[x, 0, 30], [x, 220, 30]], [[x, y, -30], [x + g[0], y + g[1], g[2]]], [[x + g[0], y + g[1], g[2]], [x, y, 30]]]; },
    leapRail: () => [[[455, 0, 0], [455, 160, 0]], [[455, 160, -40], [455, 160, 40]], [[660, 40, 0], [800, 40, 0]]],
    snap: (P, u) => { const m = Rig.mouth(P), [x, y, z] = u < 0.5 ? [380, 400, 0] : [m[0] + (P.go ?? 0), m[1], m[2] ?? 0]; return [[[x - 14, y, z], [x + 14, y, z]], [[x, y - 6, z - 14], [x, y - 6, z + 14]]]; }, worry: (P) => PROPS.snap(P, 1),
    pupUp: () => [-36, -12, 12, 36].map((z) => [[M.BARS, 0, z], [M.BARS, 110, z]]), pupMiss: () => PROPS.pupUp(),
};
const BIG = [['lickLying', 'cel', 0.2, 0.31, 0.45, 260 * 2.2, [0.38, 0.3, 0.12]], ['lickStanding', 'body', 0.2, 0.31, 0.6, 520, [0.46, 0.4, 0]], ['curled', 'body', 0, 0.6, 0.5, 330, [0.1, 0.22, 0.1]], ['chinOver', 'body', 0.2, 0.4, 0.6, 480, [0.36, 0.16, 0]], ['scruffPull', 'cel', 0.14, 0.72, 0.55, 420, [0.42, 0.22, 0]], ['headUnder', 'body', 0.2, 0.52, 0.45, 420, [0.42, 0.22, 0]], ['getUp', 'cel', 0.2, 0.9, 0.6, 300, [0.1, 0.32, 0]], ['pupMiss', 'body', 0.12, 0.6, 0.5, 620, [0.03, 0.17, 0]], ['leverPull', 'body', 0, 0.5, 0.4, 300, [0.1, 0.5, 0]], ['snap', 'cel', 0.25, 0.6, 0.5, 200, [0.2, 0.75, 0]], ['walk', 'body', 0, 0.75, 0.6, 300, [0.05, 0.38, 0]], ['lieDown', 'body', 0.25, 0.85, 0.7, 300, [0.05, 0.3, 0]]];
const BG = { cel: '#4a3a5e', body: '#26364a', deco: '#1a2c58' }, KEY = [-0.45, -0.7, 0.55];
// one drawing: r = pose or { her, pup, at }, seen from yaw, pitch; k px a metre; at: what is in the middle of the box [x0, y0, x1, y1]
function drawing(g, env, r, box, yaw, pitch, k, at, who, style = 'cel', lines = []) {
    const X = (box[0] + box[2]) / 2, Y = (box[1] + box[3]) / 2, far = 9, to = [at[0], at[1], at[2]], cp = Math.cos(pitch), from = [to[0] + far * Math.sin(yaw) * cp, to[1] - far * Math.sin(pitch), to[2] + far * Math.cos(yaw) * cp], cam = World.look(from, to, { f: k * far, cx: X, cy: Y });
    g.save(); g.beginPath(); g.rect(box[0], box[1], box[2] - box[0], box[3] - box[1]); g.clip(); g.lineWidth = 0.7; // the ground: a line every 10 cm, from far to near, and three across
    const x0 = Math.round(at[0] * 10) / 10; for (let i = -14; i <= 14; i++) { const q = x0 + i * 0.1, a = cam.at(q, 0, -0.4), b = cam.at(q, 0, 0.4), c = cam.at(x0 - 1.4, 0, i * 0.4 / 14), d = cam.at(x0 + 1.4, 0, i * 0.4 / 14); g.strokeStyle = 'rgba(255,255,255,.17)'; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); if (i % 7 === 0) { g.moveTo(c[0], c[1]); g.lineTo(d[0], d[1]); } g.stroke(); }
    const o = { style, res: env.k, key: KEY, clip: box, sky: ['#a9b8d8', '#6a5a5a', 0.55], lamps: [{ dir: [-0.5, 0.8, 0.6], color: '#ffe2b8', power: 1.5 }] }, w = r.her ? M.both({}, r) : null, sh = (P, place, wh) => Rig.shadow(P, cam, place, [0.35, 0.2], { who: wh, clip: box, soft: 3, res: env.k * 0.6 }).put(g, 0.5);
    g.strokeStyle = '#ffd98a'; g.lineWidth = 2; for (const [a, b] of lines) { const p = cam.at(...a.map((v, i) => (v - (i ? 0 : 205)) * UNIT)), q = cam.at(...b.map((v, i) => (v - (i ? 0 : 205)) * UNIT)); g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
    if (w) { sh(r.her, w.her); sh(r.pup, w.pup, 'puppy'); const H = World.hound(g, cam, w.her, r.her, o); World.hound(g, cam, w.pup, r.pup, { ...o, who: 'puppy', behind: [M.layer(H)] }); } else { const pl = M.at({}, r); sh(r, pl, who); World.hound(g, cam, pl, r, { ...o, who }); }
    g.restore();
}
const props = (name, r, u) => (PROPS[name] ?? (name.startsWith('lever') ? PROPS.lever : () => []))(r, u);
const along = (o, r, at) => (o.go ? [at[0] + ((r.her ?? r).go ?? 0) * UNIT, at[1], at[2]] : at);   // the lens goes with her
const label = (g, a, b, x = 16, y = 26) => { g.fillStyle = '#ffe9b0'; g.font = '600 19px sans-serif'; g.fillText(a, x, y); const w = g.measureText(a).width; g.fillStyle = 'rgba(255,255,255,.65)'; g.font = '15px sans-serif'; g.fillText(b, x + w + 12, y); };
Film.page = (g, t, env) => {
    const T0 = performance.now(), n = Math.floor(t);
    if (n >= 1000) { const i = Math.floor((t - 1000) / 10), s = (t - 1000) % 10, [name, txt, secs, f, o = {}] = LIST[i], u = s / (secs + (/stand|walk|trot|heavy|pull|tear$|worry|curled|hiding|pupRun|carried/i.test(name) ? 0 : 0.6)), v = Math.min(1, u % 1), k = (o.k ?? (o.pup ? 330 : 150)) * 3.6, at = o.at ?? [0, o.pup ? 0.16 : 0.36, 0]; g.fillStyle = BG.cel; g.fillRect(0, 0, 1600, 900); const r = f(o.go ? u : Math.min(1, v * (secs + 0.6) / secs)); drawing(g, env, r, [0, 0, 1600, 900], 0.35, -0.12, k, along(o, r, at), o.pup ? 'puppy' : undefined, 'cel', props(name, r, v)); label(g, name, txt); return; }
    if (n >= 100) { const [name, st, a, b, yaw, k, at] = BIG[n - 100], f = LIST.find((q) => q[0] === name), o = f[4] ?? {}; g.fillStyle = BG[st]; g.fillRect(0, 0, 1600, 900); [[a, yaw], [b, yaw]].forEach(([u, y], i) => drawing(g, env, f[3](u), [i * 800, 0, i * 800 + 800, 900], y, -0.1, k, at, o.pup ? 'puppy' : undefined, st, props(name, f[3](u), u))); label(g, `${name}  u ${a} · ${b}`, st); console.log('ms', (performance.now() - T0).toFixed(0)); return; }
    const [name, txt, secs, f, o = {}] = LIST[n], st = t % 1 >= 0.5 ? 'body' : 'cel', N = 8, k = o.k ?? (o.pup ? 330 : 142), at = o.at ?? [o.pup ? 0.03 : 0.085, o.pup ? 0.16 : 0.42, 0], u0 = o.from ?? 0, u1 = o.to ?? 1, cyc = /^(walk|trot|heavy|pupRun|pupTrot|carried)/.test(name); g.fillStyle = BG[st]; g.fillRect(0, 0, 1600, 900);
    for (let i = 0; i < N; i++) { const u = u0 + (u1 - u0) * i / (cyc ? N : N - 1), r = f(u); [[0, -0.12], [0.85, -0.16], [PI / 2, -0.12]].forEach(([yaw, p], j) => drawing(g, env, r, [i * 200, j * 300, i * 200 + 200, j * 300 + 300], yaw, p, j ? k * 0.95 : k, along(o, r, at), o.pup ? 'puppy' : undefined, st, props(name, r, u))); g.fillStyle = 'rgba(255,255,255,.55)'; g.font = '12px sans-serif'; g.fillText('u ' + u.toFixed(2), i * 200 + 8, 294); }
    label(g, `${n} ${name}`, `${txt}${txt ? ' · ' : ''}${secs} s`); console.log(name, 'ms', (performance.now() - T0).toFixed(0));
};
}
