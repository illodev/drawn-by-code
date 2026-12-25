// HAND CHECK SHEET: every hand of the film, as it will be used. `node tools/shot.mjs cast-hands --at <page>`: the whole number is the page, what follows it the moment inside it.
//
//   0   the owner's open right hand (airbrush), from its back, its palm, its thumb's side and its little finger's side, with its measures; the worker's (gouache) under it
//   1   the same in cel, and the glove; a left hand beside a right one
//   2 … 16   one use a page at its key moment, large, in the paint it needs; 2.1 … 2.9 other moments of it (tenths of its length)
//   20 … 34   the same uses as strips: twelve consecutive drawings, left to right, top to bottom
//   40 … 54   the same moment, close, from four other sides (to look for a finger that goes through something)
//
// Which hand each use shows, from where, and the order of its fingers from front to back is written over each of them in rig/hand.js, before its code.
const USES = Object.fromEntries(Object.entries(Hand.uses).map(([k, u]) => [k, { ...u, make: (t, o) => { const q = u.make(t, o); return { ...q, list: [...q.prop, ...q.hand] }; } }]));
const HANDS = (() => {
    const W = World, add = (a, b) => a.map((v, i) => v + b[i]);
    // use: [name, paint, the moment (seconds), the strip's first and last moment, what the light is]
    const LIST = [
        ['lever', 'gouache', 1.2, 0.36, 1.5], ['jacket', 'gouache', 0.8, 0.3, 1.5], ['muzzle', 'gouache', 1.62, 0.2, 1.7], ['lead', 'gouache', 0.5, 0, 1.55], ['keys', 'gouache', 0.45, 0, 1.55], ['phone', 'deco', 0.86, 0.2, 1.6], ['lighter', 'deco', 1.8, 0.45, 1.85],
        ['rail', 'deco', 1.46, 1.18, 1.46], ['glove', 'deco', 1.5, 0.3, 1.55], ['snap', 'deco', 0.32, 0.14, 0.42], ['watch', 'deco', 1.02, 0.05, 1.1], ['ear', 'deco', 0.9, 0.1, 1.72], ['fist', 'deco', 0.66, 0.44, 0.76], ['coat', 'deco', 2.06, 0.2, 2.15], ['soot', 'cel', 1.3, 1.0, 1.66],
    ];
    const BG = { gouache: ['#1b2a44', '#0a1120'], deco: ['#1d2450', '#090b1c'], cel: ['#3a2454', '#150f28'] };
    // the light of each paint: one warm lamp up on the left, a cold edge from behind on the right; the fire of C from below
    const light = (st, mid, cast, far = 1) => { const at = (x, y, z) => add(mid, [x * far, y * far, z * far]); return st === 'gouache' ? { lamps: [{ at: at(-0.55, 0.75, 0.6), to: mid, cone: 0.8, color: '#ffcf8c', power: 1.7, reach: 1.6 * far, soft: 0.012, cast }, { dir: [0.9, 0.35, -0.5], color: '#7ea6ff', power: 0.8, span: 0.7 * far, about: mid, soft: 0.01 }, { dir: [0.3, 0.1, 1], color: '#8fa6d8', power: 0.16, span: 0.7 * far, about: mid }], sky: ['#6f8cc4', '#4a3a34', 0.22] }
        : st === 'deco' ? { lamps: [{ at: at(-0.5, 0.8, 0.65), to: mid, cone: 0.8, color: '#ffe2b4', power: 1.6, reach: 1.7 * far, soft: 0.012, cast }, { dir: [0.95, 0.4, -0.45], color: '#86a4ff', power: 0.9, span: 0.7 * far, about: mid, soft: 0.01 }, { dir: [0.4, 0.05, 1], color: '#a8b4e8', power: 0.18, span: 0.7 * far, about: mid }], sky: ['#8c9ad8', '#54404a', 0.24] }
            : { lamps: [{ at: at(-0.5, 0.75, 0.7), to: mid, cone: 0.9, color: '#ffe0b8', power: 1.5, reach: 2 * far, soft: 0.004, cast }, { dir: [0.9, 0.2, -0.5], color: '#ff8a4a', power: 0.8, span: 0.7 * far, about: mid }], sky: ['#a08cd8', '#5a3050', 0.3] }; };
    const paper = (g, st, x = 0, y = 0, w = 1600, h = 900) => { const q = g.createRadialGradient(x + w * 0.42, y + h * 0.4, 0, x + w * 0.45, y + h * 0.5, w * 0.65); q.addColorStop(0, BG[st][0]); q.addColorStop(1, BG[st][1]); g.fillStyle = q; g.fillRect(x, y, w, h); };
    // one moment of a use, painted into a box of the page
    function moment(g, env, [name, st], t, box = [0, 0, 1600, 900], o = {}) {
        const U = USES[name], q = U.make(t, o.hand), cam = o.cam ? o.cam(U, q) : U.cam(t, q), mid = q.mid ?? [0, 0, 0], dogs = [q.dog ?? []].flat(), L0 = light(st, mid, q.list.filter((e) => e.mat !== 'chrome'), name === 'ear' || name === 'coat' ? 1.5 : 1), res = env.k * box[2] / 1600, mats = Hand.mats(st); g.save(); g.beginPath(); g.rect(...box); g.clip(); paper(g, st, ...box); g.translate(box[0], box[1]); g.scale(box[2] / 1600, box[2] / 1600); const H = 1600 * box[3] / box[2], dy = (H - 900) / 2; g.translate(0, dy);
        if (q.fire && q.fire.lit > 0.05) L0.lamps.push({ at: q.fire.at, color: '#ffa040', power: 1.1 * q.fire.lit, reach: 0.07 }); if (name === 'ear') { L0.lamps[0].at = add(mid, [-0.45, -0.75, 0.9]); L0.lamps[0].cast = null; L0.lamps.push({ at: [-0.03, 1.5, 0.1], color: '#8fdcff', power: 0.9, reach: 0.09 }); } if (name === 'soot') { L0.lamps[0].power = 0.16; L0.lamps[0].color = '#b9a0ff'; L0.lamps.push({ at: add(mid, [0.0, 0.028, 0.034]), color: '#8fdcff', power: 2.6, reach: 0.085, soft: 0.02 }); L0.sky[2] = 0.3; }
        const L = Hand.shoot(q.list, cam, { style: st, res, mats, ...L0, clip: [0, -dy, 1600, 900 + dy], ...(st === 'cel' ? { ink: 2.6 } : {}) }); if (L) L.put(g); for (const d of dogs) W.hound(g, cam, d.place, d.P, { style: st === 'gouache' ? 'body' : st, res, lamps: L0.lamps, sky: L0.sky, behind: [Hand.onSkin(L)], clip: [-70, -70 - dy, 1670, 970 + dy], who: d.who, light: st === 'gouache' ? 0.9 : 0.72, cap: false });
        if (q.fire && q.fire.lit > 0.05) W.glow(g, cam, q.fire.at, 0.12, '#ffb050', 0.5 * q.fire.lit); if (name === 'soot') W.glow(g, cam, [0, 0, 0], 0.22, '#8fd4ff', 0.28); g.restore();
    }
    const num = (g, s, x, y, size = 15, a = 'center') => { g.font = `600 ${size}px "Helvetica Neue", Arial, sans-serif`; g.textAlign = a; g.fillStyle = 'rgba(236,226,204,.8)'; g.fillText(s, x, y); };
    // an open hand from its four sides, each its own shoot; measures in millimetres
    function open(g, env, st, who, y0, h, o = {}) {
        paper(g, st, 0, y0, 1600, h); const views = [[0, 0, 1], [0, 0, -1], [-1, 0, 0.12], [1, 0, 0.12]], P = o.pose ?? Hand.pose({}, Hand.FLAT);
        views.forEach((back, i) => { const x = (i - 1.5) * 0.232, list = Hand.things(P, { who, side: o.side?.[i] ?? 'right', at: { at: [x, -0.082, 0], fingers: [0, 1, 0], back }, rings: o.rings, id: i % 3 === 0 ? '' : String(i % 3 + 1), sleeve: { kind: who === 'worker' ? 'work' : who === 'glove' ? 'coat' : 'shirt', long: 200 } }), mid = [x, 0.01, 0], L0 = light(st, mid, list), cam = W.look([0, 0.012, 1.7], [0, 0.012, 0], { f: 900 / 0.265 * 1.7 * (h / 900) , cx: 800, cy: y0 + h / 2 }), L = Hand.shoot(list, cam, { style: st, res: env.k, mats: Hand.mats(st), ...L0, clip: [i * 400, y0, i * 400 + 400, y0 + h] }); if (L) L.put(g); });
        if (o.measure) { const K = h / 0.265, X = (x) => 800 + x * K, Y = (y) => y0 + h / 2 - (y - 0.012) * K, B = Hand.KINDS[who], xs = -1.5 * 0.232, top = 0.092 + 0.0025 + (B.fingers.middle.L[0] + B.fingers.middle.L[1] + B.fingers.middle.L[2]) / 1000 - 0.082, line = (a, b, c, d) => { g.strokeStyle = 'rgba(236,226,204,.55)'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); }, xl = X(xs - 0.103), marks = [top, 0.03, -0.082]; line(xl, Y(top), xl, Y(-0.082)); for (const m of marks) line(xl - 6, Y(m), xl + 6, Y(m)); num(g, String(Math.round((top - 0.03) * 1000)), xl + 10, Y((top + 0.03) / 2) + 5, 14, 'left'); num(g, String(112), xl + 10, Y(-0.026) + 5, 14, 'left'); }
    }
    const strip = (g, env, u, i, n = 12, cols = 4) => { const rows = Math.ceil(n / cols), w = 1600 / cols, h = 900 / rows; for (let k = 0; k < n; k++) { const t = u[3] + (u[4] - u[3]) * k / (n - 1), b = [(k % cols) * w, Math.floor(k / cols) * h, w - 3, h - 3]; moment(g, env, u, t, b); num(g, String(k + 1), b[0] + 16, b[1] + 22, 14); } };
    return { LIST, moment, open, strip, paper, num, light };
})();
Film.page = (g, t, env) => {
    const page = Math.floor(t + 1e-6), f = t - page, T0 = performance.now(); g.fillStyle = '#0b0d18'; g.fillRect(0, 0, 1600, 900);
    if (page === 0) { HANDS.open(g, env, 'deco', 'owner', 0, 450, { rings: 4, measure: 1 }); HANDS.open(g, env, 'gouache', 'worker', 450, 450, { measure: 1 }); }
    else if (page === 1) { HANDS.open(g, env, 'cel', 'owner', 0, 450, { rings: 4 }); HANDS.open(g, env, 'deco', 'glove', 450, 450, { side: ['right', 'right', 'left', 'left'], pose: Hand.pose({ index: [6, 10, 6, 7], middle: [8, 12, 6, 1], ring: [10, 14, 8, -4], little: [12, 16, 8, -12], thumb: [42, 18, 58, 6, 4] }) }); }
    else if (page < 20) { const u = HANDS.LIST[page - 2]; if (u) HANDS.moment(g, env, u, f > 0.02 ? f * USES[u[0]].len : u[2]); }
    else if (page < 40) { const u = HANDS.LIST[page - 20]; if (u) HANDS.strip(g, env, u, page - 20); }
    else { const u = HANDS.LIST[page - 40]; if (u) [[-0.9, 0.35, 0.5], [0.7, 0.5, 0.5], [0.1, -0.7, 0.75], [0, 1, 0.12]].forEach((d, i) => HANDS.moment(g, env, u, f > 0.02 ? f * USES[u[0]].len : u[2], [(i % 2) * 800, (i >> 1) * 450, 797, 447], { cam: (U, q) => World.look(q.mid.map((v, j) => v + d[j] * 0.75), q.mid, { mm: 74 }) })); }
    console.log('page', t, (performance.now() - T0).toFixed(0), 'ms');
};
