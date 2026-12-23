// THE SCORE: what everything is made of at every moment. The one place where triangles change
// hands; the sections, the counter, the plaza and the people all read it.
//   Score.her(t)          { Q: her pieces, deals: those under way, chrome }
//   Score.count(t)        what the counter shows: her real triangles
//   Score.thing(name, t)  level of a thing of the plaza · Score.folk(name, t) a person's pieces
//   Score.purse(t)        triangles lying in the case or on their way to it
//   Score.ledger(t)       all of it; the total never changes (tools/check-film.mjs)
const Score = (() => {
    // ── what happens (bars; bar 0 is the band's entry) ─────────────────────────────────────
    // her deals: [id, who with, piece, new level, first triangle leaves at, last one lands at,
    //   their piece, its level when they had it, its level without it]  (the last three optional;
    //   with them the giver steps by themselves: at the first triangle paid, at the last returned)
    const HER = [['a', 'bap', 'nose', 1, 0.5, 1], ['b', 'bap', 'handL', 2, 1, 2.6, 'handL', 2, 0], ['c', 'top', 'boots', 1, 1.5, 2.5], ['d', 'bap', 'handL', 0, 4, 5.5, 'handL', 2, 0]];
    // the town: thing (or 'arch*'): [[bar, level], …]
    const TOWN = {};
    // the people: { name: { start: level or pieces, steps: [[bar, piece or '*', level], …] } }
    const FOLK = { bap: { start: 2 }, top: { start: 2 } };
    const CHROME = [[-30, 1]];
    // ───────────────────────────────────────────────────────────────────────────────────────
    const T = (b) => Math.max(0, Song.bar(b)), state = Object.fromEntries(Tris.PARTS.map((p) => [p, 0]));
    const deals = [...HER].sort((x, y) => x[4] - y[4]).map(([id, who, part, b, b0, b1, from, hi, lo]) => { const d = { id, who, part, a: state[part], b, t0: T(b0), t1: T(b1), from, hi, lo }; state[part] = b; const N = Tris.counts()[part]; d.n = Math.abs(N[d.b] - N[d.a]); return d; });
    const NAMES = [...Plaza.NAMES, 'jets'], town = {};
    for (const n of NAMES) { const rows = Object.entries(TOWN).filter(([k]) => k === n || (k.endsWith('*') && n.startsWith(k.slice(0, -1)))).flatMap(([, v]) => v); town[n] = [[0, 3], ...rows.map(([b, q]) => [T(b), q])].sort((a, b) => a[0] - b[0]); }
    const thing = (n, t) => { let q = 3; for (const [s, l] of town[n]) if (t >= s - 1e-4) q = l; return q; };
    const folkRows = {}; for (const [n, f] of Object.entries(FOLK)) folkRows[n] = { Q: typeof f.start === 'number' ? Folk.level(f.start) : { ...f.start }, steps: [...(f.steps ?? []).map(([b, p, q]) => [T(b), p, q]), ...deals.filter((d) => d.who === n && d.from).map((d) => (d.b > d.a ? [d.t0, d.from, d.lo] : [d.t1, d.from, d.hi]))].sort((a, b) => a[0] - b[0]) };
    const folk = (n, t) => { const f = folkRows[n]; if (!f) throw new Error('Score: nobody called ' + n); const Q = { ...f.Q }; for (const [s, p, q] of f.steps) if (t >= s - 1e-4) { if (p === '*') for (const k of Folk.PIECES) Q[k] = q; else Q[p] = q; } return Q; };
    // a deal under way: how many have left, how many have landed
    const flow = (d, t) => { let left = 0, land = 0; for (const f of Film.plan(d.n, d.t0, d.t1)) { if (t >= f.dep) left++; if (t >= f.land) land++; } return { left, land }; };
    function her(t) {
        const Q = Object.fromEntries(Tris.PARTS.map((p) => [p, 0])), on = [];
        for (const d of deals) { if (t >= d.t1 - 1e-4) Q[d.part] = d.b; else if (t >= d.t0 - 1e-4) { Q[d.part] = d.a; on.push(d); } }
        let chrome = 1; for (const [b, c] of CHROME) if (t >= T(b)) chrome = c;
        return { Q, deals: on, chrome };
    }
    function count(t) { const s = her(t); let n = Tris.size(s.Q); for (const d of s.deals) { const f = flow(d, t); n += d.b > d.a ? f.land : -f.left; } return n; }
    const air = (t) => her(t).deals.reduce((a, d) => { const f = flow(d, t); return a + f.left - f.land; }, 0);
    const plaza = (t) => NAMES.reduce((a, n) => a + Plaza.N[n][thing(n, t)], 0), people = (t) => Object.keys(folkRows).reduce((a, n) => a + Folk.size(n, folk(n, t)), 0);
    const TOTAL = Tris.size(her(0).Q) + plaza(0) + people(0);
    const ledger = (t) => { const L = { her: count(t), air: air(t), plaza: plaza(t), people: people(t) }; L.purse = TOTAL - L.her - L.air - L.plaza - L.people; L.total = L.her + L.air + L.plaza + L.people + L.purse; return L; };
    return { her, count, thing, folk, ledger, purse: (t) => ledger(t).purse, TOTAL, deals, FOLK, town, T };
})();
