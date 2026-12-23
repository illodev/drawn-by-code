// THE SCORE: what everything is made of at every moment. The one place where triangles change
// hands; the sections, the counter, the plaza and the people all read it, and nobody else
// decides it. `node tools/state.mjs 43` prints the state of the film at a bar.
//   Score.her(t)          { Q: her pieces, deals: those under way, chrome }
//   Score.count(t)        what the counter shows: her real triangles, the chip included
//   Score.chip(t)         who has the chip: 'quoin' 'air' 'her' 'ground' 'fist'
//   Score.thing(name, t)  level of a thing of the plaza (−1: not there)
//   Score.folk(name, t)   a person's pieces, plus front, flat, gap (cast/folk.js)
//   Score.n(name, t)      triangles in: hill, ball, name, purl
//   Score.heap(t)         triangles lying in the case or on their way
//   Score.well(bar)       height of the round of paving under Tris, 0 or below
//   Score.arcade(bar)     metres the whole arcade is shifted along x in haul 2
//   Score.ledger(t)       all of it; the total never changes (tools/check-film.mjs)
const Score = (() => {
    // ── what happens (bars; bar 0 is the band's entry) ─────────────────────────────────────
    // her deals: [id, who with, piece, new level, first triangle leaves at, last one lands at, {…}]
    //   order 'down' | 'up'  the change sweeps her from the top, or from the feet
    //   quiet 1              the section draws what flies; the core only builds the piece
    //   at [bars]            in bursts on those bars · same bar twice: all at once
    //   hits [[bar, n], …]   n triangles are in their place by each of those bars (a finger, a beat)
    //   from, hi, lo         the giver's own piece and its level before and after
    //   dur                  seconds each triangle flies (0.6)
    const HER = [
        ['nose1', 'bap', 'nose', 1, 11, 11],
        ['eyes1', 'taper', 'eyes', 1, 15.5, 15.5],
        ['legs1', 'top', 'legs', 1, 16.25, 16.5, { order: 'down', quiet: 1 }],
        ['boots1', 'top', 'boots', 1, 16.5, 16.75, { order: 'down', quiet: 1 }],
        ['lock1', 'purl', 'lock', 1, 17.75, 17.75],
        ['arms1', 'bap', 'arms', 1, 21, 21.25, { quiet: 1 }], ['handR1', 'bap', 'handR', 1, 21.25, 21.5, { quiet: 1, order: 'up' }], ['handL1', 'bap', 'handL', 1, 21.5, 21.75, { quiet: 1, order: 'up' }],
        ['guitar1', 'orange', 'guitar', 1, 22.5, 23, { quiet: 1 }], ['body1', 'orange', 'body', 1, 23.5, 24, { quiet: 1, order: 'down' }],
        // haul 1: the ball closes on her, ring by ring from the crown
        ['lock2', 'ball', 'lock', 2, 31.25, 31.5, { order: 'down', quiet: 1 }], ['body2', 'ball', 'body', 2, 31.25, 32.75, { order: 'down', quiet: 1, dur: 0.05 }], ['guitar2', 'ball', 'guitar', 2, 31.75, 32.25, { order: 'down', quiet: 1 }],
        ['legs2', 'ball', 'legs', 2, 32.4, 32.65, { order: 'down', quiet: 1 }], ['boots2', 'ball', 'boots', 2, 32.6, 32.9, { order: 'down', quiet: 1 }],
        // verse 2: paid by backs
        ['eyes2', 'backs', 'eyes', 2, 33.6, 34.4], ['arms2', 'backs', 'arms', 2, 35, 35.9], ['nose2', 'backs', 'nose', 2, 36, 36.5],
        ['boots3', 'balls', 'boots', 3, 41.25, 42, { quiet: 1, order: 'up' }],
        // haul 2: a pier wipes her out and behind it she is richer
        ['legs3', 'arcade', 'legs', 3, 45.5, 45.5], ['arms3', 'arcade', 'arms', 3, 46, 46], ['guitar3', 'arcade', 'guitar', 3, 46.5, 46.5],
        // behind her back
        ['eyes3', 'plaza', 'eyes', 3, 51.75, 52.25], ['lock3', 'plaza', 'lock', 3, 52.75, 53.5], ['nose3', 'plaza', 'nose', 3, 54.25, 54.75],
        ['handL3', 'claps', 'handL', 3, 58.95, 59.45, { quiet: 1, order: 'up', hits: [[59.1875, 608], [59.25, 176], [59.3125, 176], [59.375, 176], [59.4375, 176]] }],
        ['handR3', 'claps', 'handR', 3, 59.25, 59.9, { quiet: 1, order: 'up', hits: [[59.5, 596], [59.625, 176], [59.75, 176], [59.875, 364]] }],
        // haul 3
        ['body3', 'horizon', 'body', 3, 67, 68, { order: 'up', quiet: 1 }],
        // what she gives back
        ['handR-2', 'row', 'handR', 2, 104.25, 105, { at: [104.25, 104.75], quiet: 1 }], ['handL-2', 'row', 'handL', 2, 105.25, 106, { at: [105.25, 105.75], quiet: 1 }],
        ['handR-1', 'row', 'handR', 1, 106.25, 106.5, { at: [106.25], quiet: 1 }], ['handL-1', 'row', 'handL', 1, 106.75, 107, { at: [106.75], quiet: 1 }],
        ['handR-0', 'row', 'handR', 0, 107.25, 107.5, { at: [107.25], quiet: 1 }], ['handL-0', 'row', 'handL', 0, 107.25, 107.5, { at: [107.25], quiet: 1 }],
        ['nose-0', 'bap', 'nose', 0, 109, 109],
        ['eyes-0', 'horizon', 'eyes', 0, 113.5, 114.5], ['arms-0', 'arcade', 'arms', 0, 115.5, 116], ['legs-0', 'arcade', 'legs', 0, 116.25, 116.75],
        ['boots-0', 'fountain', 'boots', 0, 117.1, 117.6], ['guitar-0', 'fountain', 'guitar', 0, 117.75, 118.25], ['lock-0', 'tree', 'lock', 0, 118.6, 119],
        ['body-0', 'ball', 'body', 0, 119, 119.6, { order: 'up', quiet: 1, dur: 0.05 }],
    ];
    // the chip, the one triangle that is given twice
    const CHIP = [[-99, 'quoin'], [-0.25, 'air'], [0, 'her'], [60, 'ground'], [60.75, 'fist'], [123.75, 'her']];
    // the town: thing (or 'arch*'): [[bar, level], …]; everything starts at 3
    const BAYS = 8, PASS = (k) => 45.25 + 0.5 * k; // the bar at which the k-th bay to arrive is over her
    const TOWN = { orange11: [[22, 0]] };
    for (let b = 0; b < BAYS; b++) TOWN['arch' + b] = [[PASS(BAYS - 1 - b), 0], [115.25 + 0.18 * b, 3]];
    for (let b = 0; b <= BAYS; b++) TOWN['knob' + b] = [[41 + 0.125 * b, 0], [115.25 + 0.18 * b, 3]];
    for (const n of ['column', 'basin', 'water', 'bowl', 'jets']) TOWN[n] = [[52, 0], [117.4, 1], [117.9, 2], [118.4, 3]];
    for (const n of ['leaves', 'trunk']) TOWN[n] = [[53, 0], [118.5, 1], [118.75, 2], [119, 3]];
    for (const n of ['clock', 'lamp']) TOWN[n] = [[53.5, 0], [118.75, 3]];
    for (let i = 0; i < 12; i++) TOWN['orange' + i] = [...(i === 11 ? [[22, 0]] : [[52.9 + 0.02 * i, 0]]), [118.6 + 0.04 * i, 3]];
    // everybody. The row is the order in which the way back runs along them (haul 4 and the
    // applause), from its far end
    const ROW = ['lug', 'shim', 'plinth', 'drum', 'skittle', 'jug', 'egg', 'bobbin', 'pear', 'bell', 'top', 'bap', 'taper'];
    const CROWD = ['bap', 'taper', 'top', 'bell', 'pear', 'bobbin', 'egg', 'jug', 'skittle', 'drum'], GANG = ['plinth', 'shim', 'lug'];
    const RICH = { body: 3, back: 3, nose: 2, face: 2, extra: 2, cheekL: 2, cheekR: 2, hat: 2, handL: 2, handR: 2, arms: 2, legs: 2, shoes: 2 }, COARSE = Folk.level(1);
    const low = (q) => ({ body: q, back: q, nose: q, face: q, extra: q, cheekL: q, cheekR: q, hat: q, arms: q, legs: q, shoes: q });
    const SELL = { bell: 33.5, pear: 34, egg: 34.5, jug: 34.6, drum: 34.65, skittle: 34.7, bobbin: 34.75, top: 34.8, bap: 34.85, taper: 34.9 };
    const FOLD = { bell: 53.25, pear: 53.25, egg: 53.5, jug: 53.5, drum: 53.75, skittle: 53.75, bobbin: 54, top: 54, bap: 54.25, taper: 54.5 };
    // the clap runs along another file: the first of it has two beats, then one a beat, and the
    // porters come last, two of them on beat 233 at either side of Quoin, who does not clap
    const CLAPS = ['bell', 'drum', 'jug', 'egg', 'bobbin', 'pear', 'skittle', 'top', 'taper', 'bap', 'lug', 'shim', 'plinth'];
    const CLAP = (k) => (CLAPS.indexOf(ROW[k]) ? Math.min(233, 222 + CLAPS.indexOf(ROW[k])) : 221) / 4, BACK = (k) => 104.25 + 0.5 * Math.floor((ROW.length - 1 - k) / 2), WHOLE = (k) => 110 + 0.07 * (ROW.length - 1 - k);
    const FOLK = { quoin: { start: { ...COARSE, handL: 2, handR: 2 }, steps: [[-0.25, { gap: 1 }]] } };
    for (const n of CROWD) {
        const k = ROW.indexOf(n);
        FOLK[n] = { start: RICH, steps: [[SELL[n], { front: 1 }], [FOLD[n], { ...low(1), ...(n === 'bap' ? { nose: 0, cheekL: 0, cheekR: 0, hat: 0 } : {}) }], [CLAP(k), { handL: 0, handR: 0 }], [68 + 0.04 * k, low(0)], [BACK(k), { handL: 1, handR: 1, face: 1 }], [WHOLE(k), { ...RICH, front: 0 }]], flat: [[68.25, 0], [69, 1], [WHOLE(k), 1], [WHOLE(k) + 0.25, 0]] };
    }
    for (const n of GANG) { const k = ROW.indexOf(n); FOLK[n] = { start: COARSE, steps: [[CLAP(k), { handL: 0, handR: 0 }], [68 + 0.04 * k, low(0)], [BACK(k), { handL: 1, handR: 1, face: 1 }], [WHOLE(k), COARSE]] }; }
    FOLK.bap.steps.push([11, { nose: 0, cheekL: 0 }], [20.75, { hat: 0 }], [109, { cheekL: 2, cheekR: 2, hat: 2 }]);
    FOLK.taper.steps.push([15, { body: 2, back: 2 }]);
    FOLK.top.steps.push([16.25, { body: 1, back: 1 }]);
    // the rest: [[bar, triangles], …], a ramp is [bar, bar, from, to, steps]
    const BALL = 2592, RINGS = 18, CURL = 80, EXTRA = {
        hill: [[-99, Plaza.HILL[1]], [36, Plaza.HILL[0]], [66.9, 0], [112.5, Plaza.HILL[1]]],
        ball: [[-99, BALL], [31.25, 32.75, BALL, 0, RINGS], [119, 119.6, 0, BALL, RINGS]],
        name: [[-99, 0], ...[0, 1, 2, 3].map((i) => [68 + i / 4, Plaza.NAME.slice(0, i + 1).reduce((a, b) => a + b, 0)]), ...[0, 1, 2, 3].map((i) => [97 + i / 4, Plaza.NAME.slice(i + 1).reduce((a, b) => a + b, 0)])],
        purl: [[-99, 60 + 9 * CURL], [17.75, 60 + 8 * CURL], [54.25, 60], [118, 119.25, 60, 60 + 9 * CURL, 9]],
    };
    // the round of paving under her: a piston, half a metre a bar; it fills with what she was paid
    // and comes up again when that leaves
    const WELL = [[69, 0], // beats 1 and 2 of each bar it creaks, on 3 it drops
        ...[0, 1, 2].flatMap((i) => [[0.05, 0.03], [0.25, 0.03], [0.3, 0.07], [0.5, 0.07], [0.59, 0.54], [0.67, 0.5], [0.99, 0.5]].map(([x, y]) => [69 + i + x, -0.5 * i - y])), [110, -1.5], [111.9, 0]];
    // ───────────────────────────────────────────────────────────────────────────────────────
    const T = (b) => Math.max(0, Song.bar(b)), state = Object.fromEntries(Tris.PARTS.map((p) => [p, 0])), SPAN = Folk.PIECES;
    const deals = [...HER].sort((x, y) => x[4] - y[4]).map(([id, who, part, b, b0, b1, o = {}]) => { const d = { id, who, part, a: state[part], b, t0: T(b0), t1: T(b1), ...o, at: o.at?.map(T), hits: o.hits?.map(([b, k]) => [T(b), k]) }; state[part] = b; const N = Tris.counts()[part]; d.n = Math.abs(N[d.b] - N[d.a]); return d; });
    const NAMES = [...Plaza.NAMES, 'jets'], town = {};
    for (const n of NAMES) town[n] = [[0, 3], ...(TOWN[n] ?? []).map(([b, q]) => [T(b), q])].sort((a, b) => a[0] - b[0]);
    const last = (rows, t) => { let r = rows[0]; for (const x of rows) if (t >= x[0] - 1e-4) r = x; return r; };
    const thing = (n, t) => { if (!town[n]) throw new Error('Score: no thing called ' + n); return last(town[n], t)[1]; };
    const folkRows = {}; for (const [n, f] of Object.entries(FOLK)) folkRows[n] = { Q: f.start, flat: f.flat?.map(([b, v]) => [T(b), v]), steps: f.steps.map(([b, q]) => [T(b), q]).sort((a, b) => a[0] - b[0]) };
    const folk = (n, t) => {
        const f = folkRows[n]; if (!f) throw new Error('Score: nobody called ' + n); const Q = { front: 0, flat: 0, gap: 0, ...f.Q }; for (const [s, q] of f.steps) if (t >= s - 1e-4) Object.assign(Q, q);
        if (f.flat) { const K = f.flat; let i = 0; while (i + 2 < K.length && t >= K[i + 1][0]) i++; const u = Math.min(1, Math.max(0, (t - K[i][0]) / (K[i + 1][0] - K[i][0]))); Q.flat = K[i][1] + (K[i + 1][1] - K[i][1]) * u; }
        return Q;
    };
    const chip = (t) => { let r = CHIP[0][1]; for (const [b, w] of CHIP) if (b > -98 && t >= T(b) - 1e-4) r = w; return r; };
    // rings of the ball that have already gone (or come): Score.rings(t) 18 .. 0
    const n = (name, t) => { let v = 0; for (const r of EXTRA[name]) { if (t < T(r[0]) - 1e-4) break; v = r.length === 2 ? r[1] : r[2] + (r[3] - r[2]) * (Math.floor(Math.min(1, (t - T(r[0])) / (T(r[1]) - T(r[0])) + 1e-6) * r[4]) / r[4]); } return Math.round(v); };
    // a deal under way: how many have left, how many have landed
    const flow = (d, t) => { let left = 0, land = 0; for (const f of Film.planOf(d)) { if (t >= f.dep) left++; if (t >= f.land) land++; } return { left, land }; };
    function her(t) {
        const Q = Object.fromEntries(Tris.PARTS.map((p) => [p, 0])), on = [];
        for (const d of deals) { if (t >= d.t1 - 1e-4) Q[d.part] = d.b; else if (t >= d.t0 - 1e-4) { Q[d.part] = d.a; on.push(d); } }
        return { Q, deals: on, chrome: 1 };
    }
    function count(t) { const s = her(t); let k = Tris.size(s.Q) + (chip(t) === 'her' ? 1 : 0); for (const d of s.deals) { const f = flow(d, t); k += d.b > d.a ? f.land : -f.left; } return k; }
    const plaza = (t) => NAMES.reduce((a, x) => a + (thing(x, t) < 0 ? 0 : Plaza.N[x][thing(x, t)]), 0), people = (t) => Object.keys(folkRows).reduce((a, x) => a + Folk.size(x, folk(x, t)), 0);
    const rest = (t) => ['hill', 'ball', 'name', 'purl'].reduce((a, x) => a + n(x, t), 0), loose = (t) => (['air', 'ground', 'fist'].includes(chip(t)) ? 1 : 0);
    const TOTAL = Tris.size(her(0).Q) + plaza(0) + people(0) + rest(0);
    const ledger = (t) => { const L = { her: count(t), plaza: plaza(t), people: people(t), rest: rest(t), chip: loose(t) }; L.purse = TOTAL - L.her - L.plaza - L.people - L.rest - L.chip; L.total = L.her + L.plaza + L.people + L.rest + L.chip + L.purse; return L; };
    function well(bar) { let i = 0; if (bar <= WELL[0][0] || bar >= WELL.at(-1)[0]) return 0; while (bar >= WELL[i + 1][0]) i++; let u = (bar - WELL[i][0]) / (WELL[i + 1][0] - WELL[i][0]); u = u * u * (3 - 2 * u); return WELL[i][1] + (WELL[i + 1][1] - WELL[i][1]) * u; }
    const arcade = (bar) => Plaza.BAY * 2 * (bar - 45.25) - (Plaza.X0 + Plaza.BAY * (BAYS - 0.5));
    return { her, count, chip, thing, folk, n, ledger, heap: (t) => ledger(t).purse, well, arcade, TOTAL, deals, FOLK, town, T, ROW, CROWD, GANG, SELL, FOLD, CLAP, CLAPS, BACK, WHOLE, PASS, BALL, RINGS, CURL };
})();
