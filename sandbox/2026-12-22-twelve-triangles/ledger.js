// The ledger: no triangle is made or lost. What the plaza stops being made of flies to Tris
// (the change, to the case at her feet, and from there to her name overhead), and
// Tris + plaza + air + case + name never varies.
// No drawing here: tools/check-ledger.mjs runs it over every frame.
const Ledger = (() => {
    const POPS = [2, 4];             // the second she recompiles into the next level
    const ease = (u) => u * u * (3 - 2 * u);
    let L = null, NM = null;
    // her name, chiselled, standing over the arcade
    const nameMesh = () => NM ?? (NM = EarlyCG.soup().color('#ffc23d').look({ gloss: 1, chrome: 0.72 }).text('TRIS', 1.75, 0.45, { weight: 1.6, side: '#e5472e' }));
    function build() {
        if (L) return L;
        const N = [0, 1, 2].map((l) => Tris.mesh(0, l).s.n);
        // payments: every step of every thing, in time order, with the mesh it was
        const pay = [];
        for (const o of Plaza.things) for (let k = 1; k < o.steps.length; k++) pay.push({ t: o.steps[k][0], from: Plaza.meshOf(o, k - 1), n: Plaza.meshOf(o, k - 1).n - Plaza.meshOf(o, k).n, name: o.name });
        for (let k = 1; k < 3; k++) { const j = Plaza.jets(EarlyCG.soup(), Plaza.JET_STEPS[k][0], k - 1); pay.push({ t: Plaza.JET_STEPS[k][0], from: j, n: j.n - Plaza.jetTris[k], name: 'jets' }); }
        pay.sort((a, b) => a.t - b.t);
        const flights = [];
        for (const lv of [1, 2]) {
            const t0 = lv === 1 ? 0 : POPS[0], t1 = POPS[lv - 1], need = N[lv] - N[lv - 1];
            const mine = pay.filter((q) => q.t >= t0 && q.t < t1), total = mine.reduce((a, q) => a + q.n, 0);
            if (total < need) throw new Error(`Ledger: level ${lv} needs ${need} triangles and the plaza pays ${total}`);
            let g = 0;
            for (const q of mine) for (let i = 0; i < q.n; i++, g++) {
                // spread evenly: the change (total − need) goes to the case
                const mineN = Math.floor(((g + 1) * need) / total) > Math.floor((g * need) / total);
                const h = ((g * 0.61803399) % 1), dep = q.t + 0.34 * h * (t1 - q.t > 0.8 ? 1 : 0.35);
                const land = Math.min(t1 - 0.03 - 0.1 * ((g * 0.31) % 1), dep + 0.42 + 0.3 * ((g * 0.754877) % 1));
                flights.push({ lv, dep, land, src: q.from, si: Math.floor((i / q.n) * q.from.n), name: q.name, to: mineN ? 'her' : 'case', h });
            }
        }
        // seats in the order of landing: the first to arrive is the first triangle of the mesh
        for (const lv of [1, 2]) flights.filter((f) => f.lv === lv && f.to === 'her').sort((a, b) => a.land - b.land).forEach((f, i) => (f.seat = i));
        const change = flights.filter((f) => f.to === 'case').sort((a, b) => a.land - b.land);
        change.forEach((f, i) => (f.seat = i));
        // then the change in the case jumps up and becomes her name overhead
        const nName = nameMesh().n;
        if (change.length < nName) throw new Error(`Ledger: her name needs ${nName} triangles and the case holds ${change.length}`);
        const name = Array.from({ length: nName }, (_, i) => { const u = i / nName, dep = 4.0 + 0.5 * u; return { dep, land: dep + 0.42 + 0.06 * ((i * 0.618) % 1), seat: i, coin: change.length - 1 - i }; });
        L = { N, flights, pay, change, name };
        return L;
    }
    const level = (t) => (t >= POPS[1] - 1e-6 ? 2 : t >= POPS[0] - 1e-6 ? 1 : 0);
    // the four accounts at second t
    function accounts(t) {
        const { N, flights, name } = build(), lv = level(t);
        let her = N[lv], air = 0, box = 0, sign = 0;
        for (const f of flights) {
            if (t < f.dep) continue;
            if (t < f.land) air++; else if (f.to === 'case') box++; else if (f.lv > lv) her++;
        }
        for (const f of name) if (t >= f.dep) { box--; if (t < f.land) air++; else sign++; }
        let plaza = 0;
        for (const o of Plaza.things) plaza += Plaza.meshOf(o, Plaza.stepAt(o.steps, t)).n;
        plaza += Plaza.jetTris[Plaza.stepAt(Plaza.JET_STEPS, t)];
        // announced but not left yet: still on the thing that pays
        let due = 0; for (const f of flights) if (t < f.dep && paid(f, t)) due++;
        return { her, air, box, sign, plaza: plaza + due, total: her + air + box + sign + plaza + due, lv };
    }
    const payT = new Map();
    function paid(f, t) { if (!payT.size) for (const q of build().pay) payT.set(q.from, q.t); return t >= payT.get(f.src) - 1e-6; }
    return { build, level, accounts, paid, nameMesh, POPS, ease };
})();
