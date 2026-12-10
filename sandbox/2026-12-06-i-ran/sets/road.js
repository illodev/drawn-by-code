// i-ran · the station road: from the covered avenue's near mouth (z = 0 of sets/avenue.js) along
// the same axis towards −z to the level crossing. Global: Road. Needs CelPaint, CelFilm, Song,
// Sky, Town, Mob, Hand3 and sets/avenue.js (Avenue: its kit and its rigs) loaded first.
//
// THE PLAN (metres, the avenue's: x across, positive to the right as you look up the avenue,
// so on the left of whoever walks out of it towards −z; y up; z along):
//   the carriageway between x = ±3.0 (white edge lines), a strip outside each line with the
//   gutter's concrete lids along the property line at x = ±3.6
//   the walker's left (x > 0, the side the walk's pans look at) from the mouth:
//     −0.4 … −7.4    a single-storey house set back behind a block wall, a pine over the wall;
//                    a cat on the wall (bar 34)
//     −7.5           a concrete pole with a street lamp (lamp 0)
//     −7.8 … −11.6   the electronics shop 田中デンキ, built to the line: its window holds a stack
//                    of televisions, each on its own channel (a weather map, a baseball game, our
//                    own cartoon cat, a test card); on bar 37's downbeat every screen goes to snow
//     −11.6 … −17.6  a vacant lot for sale (weeds, a rope fence), a telephone box and a drinks
//                    machine at its corner; behind it allotments, so the green light shows
//                    through it over the far roofs (bar 36)
//     −17.6 … −23    an old wooden house close to the line, its lattice front, pots, a bicycle
//     … generic houses, walls and small shops (seen down the road in the lamps' shot) …
//     −80 … −88      a two-storey block of flats with its outside stair
//     −88 … −97.5    the little station カモメ: its front to the road behind a forecourt, the
//                    clock in its gable (5:47 when it is right), the canopy over the doors
//     −96 … −97.5    a block wall at the forecourt's end (a cat on it, bar 41)
//     −97.5 … −106   the bicycle park: a rack of bicycles along the line (a cat under one), a
//                    shed with a corrugated roof (a cat on it)
//     −106 … −115.5  shrubs, the railway's fence at −115.5; the corridor −116 … −124 is the
//                    level crossing's (sets/crossing.js) and stays empty here
//   the other side (x < 0): houses behind walls, a garage, small shops, to −113
//   the poles along x = 3.45 every 23 m carry the street lamps (z −7.5, −30.5, −53.5, −76.5,
//   −101); a back street's line of tall poles at x = 16 carries the wires the gulls sit on
//
// THE LIGHT: two paintings, dusk (0) and night (1), mixed by night(t) = smoothstep from bar 32
// to bar 51, as the avenue mixes its two. What comes on by itself is not mixed but switched:
// each lit window is its own piece with its own time (on twos, a flicker for a tube), each lamp
// is drawn live (on at its time in the dusk; in bar 43 they go out in a row towards the lamps'
// camera, one every half beat from beat ½, and come back together on beat 3½). The green light hangs low ahead at (+2000, 300 → 40 by bar
// 48, −1000), in the sky's layer, so the houses hide it and the gaps show it.
//
// THE VIEWS:
//   the walk's pan: Avenue's rig 'side' (the eye 2.4 m to his right, looking +x) on the road's
//     camera z, Road.Z(t): Road.back(g, env, 'pan', t, o) and Road.fore(g, env, 'pan', t, o)
//   'clock': the insert on the station's clock (bar 39): its hands spin, then stop at 5:47
//   'lamps': from near the crossing up the road towards the avenue, Riku small (bar 43)
//   the reels' insert: Avenue's rig 'reels' (bars 33 and 45), Avenue.sideBack(g, env, 'reels', t,
//     { z: Road.Z(t) }): the road is painted for it where Z puts him (−9…−0.4, −110…−97)
const Road = (() => {
    const K = Avenue.kit, { P, T, pc, mix, mul, tone, css, clamp, lerp, smooth, W, H, tools, area, grade, poly, rule, rect, mid, cellOn, centre, makeCam, RIGS, WORLDS, SPEED, AZ_Z } = K;
    const TT = Town.T, DEG = Math.PI / 180;
    const B = (n, k = 0) => Song.B(n, k);
    /** The road's dusk (0) to night (1). */
    const night = (t) => smooth(B(32), B(51), t);
    const twos = (t, at = 0) => Song.twos(t, at);
    const HALF = 3.6, LINE = 2.95, POLE_X = 3.45;

    // ------------------------------------------------------------------ paints
    const C = {
        block: pc('#dccfc4'), blockDark: pc('#b9aaa2'), cap: pc('#ece2d8'), moss: pc('#8a9b78'),
        hedge: pc('#6f9483'), hedgeDark: pc('#4f7469'), hedgeLit: pc('#9fbd96'), pine: pc('#5d8579'), pineDark: pc('#3f6260'), bark: pc('#8a6d6a'),
        tar: T.tar, tarDark: pc('#6f6a6c'), lid: pc('#c9c1bc'), lidDark: pc('#9d9592'), lineW: pc('#f6efe6'),
        pole: pc('#b9b6b8'), poleDark: pc('#8e8a90'), wire: pc('#4d4b58'), lampHead: pc('#dfe3df'),
        sash: pc('#d6d9dc'), glassDusk: pc('#8f9fb6'), glassNight: pc('#46506c'), curtain: TT.cloth,
        lit: pc('#ffe2a8'), litDeep: pc('#f7b56e'), tube: pc('#f2fbf0'),
        weed: pc('#9cad7c'), weedDark: pc('#6d8668'), weedDry: pc('#c9b98a'), earth: pc('#b5a093'), gravel: pc('#c8bcb2'),
        wood: pc('#9d7b6c'), woodDark: pc('#6d5552'), woodPale: pc('#c9a98f'),
        green: pc('#5e9e7c'), phone: pc('#8dc98f'),
    };
    const WALLS = TT.walls, ROOFS = TT.roofs;
    const NIGHT_TINT = pc('#2e3656'), DUSK_TINT = pc('#8a86a8'), NIGHT_HAZE = pc('#4b5478');

    // ------------------------------------------------------------------ the plan
    // Every lot: { kind, s (side: 1 the pans' side), z0 (its near end, towards the mouth), z1 (far), … }
    const PLAN = [];
    const lot = (o) => PLAN.push(o);
    // the pans' side, worked out shot by shot (see the table above)
    lot({ kind: 'home', s: 1, z0: -0.4, z1: -7.4, back: 2.6, deep: 7.5, floors: 1, wall: 0, roof: 1, gate: 0.9, pine: 4.6, name: '中川', bikes: [[1.9, 0.2, 'blue'], [2.6, 0.25, 'red']], hedge: true });
    lot({ kind: 'tv', s: 1, z0: -7.8, z1: -11.6 });
    lot({ kind: 'vacant', s: 1, z0: -11.6, z1: -17.6 });
    lot({ kind: 'old', s: 1, z0: -17.6, z1: -23.0 });
    // the stretch between, generic (seen only down the road, small)
    {
        const r = P.rng('road/plots');
        for (const s of [1, -1]) {
            let z = s > 0 ? -23.4 : -0.4;
            const end = s > 0 ? -79.6 : -112.8;
            while (z > end + 4) {
                const w = 6 + r() * 5, roll = r(), z1 = Math.max(end, z - w);
                if (s < 0 && z > -11 && z1 < -11) { z = -11; continue; }
                if (roll < 0.52) lot({ kind: 'home', s, z0: z, z1, back: 1.6 + r() * 3, deep: 7 + r() * 3, floors: r() < 0.55 ? 2 : 1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), gate: 0.6 + r() * (w - 2.5), pine: r() < 0.4 ? w * (0.5 + r() * 0.3) : null, name: ['山田', '小川', '田中', '大川', '古川', '上田', '中山'][Math.floor(r() * 7)], hedge: r() < 0.45, seed: z * s });
                else if (roll < 0.72) lot({ kind: 'shop', s, z0: z, z1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), shut: r() < 0.6, name: ['タバコ', 'コメ', 'サケ', 'クリーニング', 'パン'][Math.floor(r() * 5)], seed: z * s });
                else if (roll < 0.84) lot({ kind: 'garage', s, z0: z, z1, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), seed: z * s });
                else lot({ kind: 'home', s, z0: z, z1, back: 1.2, deep: 8, floors: 2, wall: Math.floor(r() * WALLS.length), roof: Math.floor(r() * ROOFS.length), gate: 1.0, name: '本田', hedge: false, seed: z * s });
                z = z1 - 0.3;
            }
        }
    }
    // the station's end of the road, on the pans' side
    lot({ kind: 'flats', s: 1, z0: -80.0, z1: -88.0 });
    lot({ kind: 'station', s: 1, z0: -88.0, z1: -97.5 });
    lot({ kind: 'bikes', s: 1, z0: -97.5, z1: -106.0 });
    lot({ kind: 'verge', s: 1, z0: -106.0, z1: -115.5 });
    // and opposite it, near the crossing (big in the lamps' shot)
    lot({ kind: 'home', s: -1, z0: -100.4, z1: -106.6, back: 2.2, deep: 8, floors: 2, wall: 4, roof: 3, gate: 4.8, pine: 2.0, name: '大田', hedge: false, seed: 7 });
    lot({ kind: 'shop', s: -1, z0: -106.9, z1: -112.8, wall: 2, roof: 5, shut: false, name: 'タバコ', seed: 8, corner: true });
    const LAMPS = [-7.5, -30.5, -53.5, -76.5, -101].map((z, i) => ({ i, z, x: POLE_X, y: 4.25, arm: 0.85 }));
    const POLES = LAMPS.map((l) => l.z).concat([-19, -42, -65, -88.6, -112.4].map((z) => z)).map((z) => ({ z, lamp: LAMPS.find((l) => l.z === z) }));
    // the back street's tall poles the gulls' wires hang from, at x = 16
    const BACK = { x: 16, y: 8.1, poles: [8, -14, -36, -58, -80, -102] };
    const STATION = { xf: HALF + 2.6, z0: -88.6, z1: -96.6, h: 3.0, porch: 1.0, pz0: -91.35, pz1: -94.15, apex: 4.7 };
    const CLOCK = { x: STATION.xf - STATION.porch - 0.09, y: 3.55, z: -92.75, r: 0.34, h: 5, m: 47 };   // in the porch's gable
    const CATS = [
        { id: 'wall34', x: HALF + 0.11, y: 1.42, z: -6.9, psi: Math.PI / 2, coat: 'tabby', size: 1.0, at: null },
        { id: 'wall', x: HALF + 0.11, y: 1.17, z: -96.8, psi: Math.PI / 2 - 0.2, coat: 'calico', size: 1.0, at: 1 },
        { id: 'roof', x: HALF + 2.3, y: 2.38, z: -98.6, psi: Math.PI / 2 + 0.3, fur: '#4a4150', furDark: '#2e2934', size: 0.95, at: 2 },
        { id: 'bike', x: HALF - 0.08, y: 0.0, z: -99.7, psi: Math.PI / 2 + 0.1, fur: '#e9aa72', furDark: '#c47f52', size: 0.92, at: 3 },
    ];
    const GULLS = [[-1.2, 0, 1], [-2.0, 1, -1], [-4.4, 2, 1], [-5.1, 1, 1], [-19.5, 0, -1], [-21.0, 2, 1], [-95.5, 1, 1], [-96.4, 0, -1], [-103.5, 2, 1]];

    // ------------------------------------------------------------------ the light
    // L: 0 the dusk, 1 the night. k: how a surface takes the light (−1 turned away … 1 to the sky).
    function lightOf(c, L) {
        const azOf = (p) => Math.atan2(p[0] - c.eye[0], p[2] - c.eye[2]) / DEG + AZ_Z;
        const hazeD = (p) => Sky.at(azOf(p), 1.2);
        return (col, p, k = 0) => {
            col = pc(col);
            const d = Math.max(0.5, c.dist(p)), mouth = smooth(-6, -0.4, p[2]) * (1 - smooth(0.8, 4, Math.abs(p[0]) - HALF));
            let out;
            if (!L) {
                const v = 0.84 + 0.09 * k + 0.04 * clamp(p[1] / 6);
                out = mix([col[0] * v * 0.95, col[1] * v * 0.93, col[2] * v * 1.02], DUSK_TINT, 0.16 - 0.04 * k);
                out = mix(out, hazeD(p), 0.75 * (1 - Math.exp(-d / 150)));
            } else {
                const v = 0.4 + 0.07 * k + 0.05 * clamp(p[1] / 6);
                out = mix([col[0] * v * 0.82, col[1] * v * 0.88, col[2] * v * 1.12], NIGHT_TINT, 0.36 - 0.06 * k);
                out = mix(out, NIGHT_HAZE, 0.7 * (1 - Math.exp(-d / 110)));
            }
            return mix(out, mix(mul(col, 0.95), T.inside, 0.25), mouth * (L ? 0.45 : 0.3));
        };
    }

    // ------------------------------------------------------------------ the painter's kit for one camera
    // Builds the avenue's tools on the road's light: E.L(col, p, k), E.box, E.cyl, E.fill, E.line, E.text…
    function kitFor(g, c, L, o = {}) {
        const Lf = lightOf(c, L), dz = (z, x = 0, y = 1.2) => c.depth([x, y, z]);
        const S = {
            eve: !!L,
            light: (col, z, k = 0, y = 1.2, x = 0) => Lf(col, [x ?? 0, y, z], k),
            lightD: (col, z, k = 0, y = 1.2, x = 0) => Lf(col, [x ?? 0, y, z], k),
            glowing: (col, z, x = 0, y = 1.2) => (L ? pc(col) : mix(pc(col), Lf(col, [x, y, z], 0.4), 0.18)),
            inside: (col, z, k = 0, x = 0, y = 1.2) => mix(mul(pc(col), 0.92 + 0.1 * k), T.inside, 0.22),
            sAt: (z, x = 0, y = 1.2) => c.F / Math.max(0.5, dz(z, x, y)),
            dz,
            unit: (u) => { if (o.units) o.units.push({ ...u, d: dz(u.z, u.x ?? 0, 1) }); },
            live: () => {},
        };
        const E = tools(g, c, S);
        E.Lf = Lf;
        E.vis = (p) => c.depth(p) > Math.max(c.near, 0.2);
        // a stroke through points of the plan, cut where it passes behind the near plane (a wire
        // that runs past the camera would otherwise project to points a million pixels off)
        E.stroke3 = (pts3, wd, col, so) => {
            const nr = Math.max(c.near, 0.05), runs = [];
            let run = [];
            for (let i = 0; i < pts3.length; i++) {
                const p = pts3[i], d = c.depth(p);
                if (i > 0) {
                    const q = pts3[i - 1], dq = c.depth(q);
                    if ((d >= nr) !== (dq >= nr)) { const u = (nr - dq) / (d - dq); run.push(c.pt([q[0] + (p[0] - q[0]) * u, q[1] + (p[1] - q[1]) * u, q[2] + (p[2] - q[2]) * u])); if (d < nr) { runs.push(run); run = []; } }
                }
                if (d >= nr) run.push(c.pt(p));
            }
            runs.push(run);
            for (const r of runs) if (r.length > 1) P.stroke(g, r, wd, col, so);
        };
        E.night = L;
        return E;
    }
    // a map on an upright face of the plan that faces the road (side s): a along the road from
    // the lot's near end (z0, towards −z), y up, out d towards the road from the face at X
    const faceOf = (s, X, z0) => (a, y, d = 0) => [s * (X - d), y, z0 - a];
    // its quad map (u, v) → screen, u from a0 to a1, v from y0 to y1, turned to read left to right
    const qOf = (E, A, a0, a1, y0, y1, d = 0) => E.lr((u, v) => E.pt(A(lerp(a0, a1, u), lerp(y0, y1, v), d)));
    const w = (E, p, k, lo = 0.5, hi = 14) => clamp(E.sc(p) * k, lo, hi);

    // ------------------------------------------------------------------ small things
    // A block wall along the line from a0 to a1 (A: its face's map), h high: concrete blocks,
    // a cap, the rain's streaks, moss at its foot, a run of open blocks
    function blockWall(E, A, a0, a1, h, seed, o = {}) {
        const { g } = E, pm = A((a0 + a1) / 2, h / 2), sc = E.sc(pm), r = P.rng('rd/bw' + seed), q = qOf(E, A, a0, a1, 0, h);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(C.block, A(a0, h, 0), 0.25), E.L(C.block, pm, 0.05), E.L(mix(C.block, C.blockDark, 0.4), A(a0, 0.1, 0), -0.1)], { seed: 'rd/bw' + seed, drift: 0.025, streak: 0.5, wob: 0.4 });
        const len = a1 - a0;
        if (sc > 18) {
            // (the joints dark enough to survive the night's grade and the gouache)
            const jc = E.L(mix(C.blockDark, T.deep, 0.45), pm, -0.3);
            for (let y = 0.2; y < h - 0.05; y += 0.2) E.line(A(a0, y, 0.002), A(a1, y, 0.002), jc, clamp(sc * 0.013, 1.2, 2.6), { alpha: 0.75, dry: 0.2, seed: y });
            if (sc > 30) for (let y = 0, row = 0; y < h - 0.05; y += 0.2, row++) for (let a = a0 + (row % 2 ? 0.2 : 0); a < a1; a += 0.4) E.line(A(a, y, 0.002), A(a, Math.min(h - 0.08, y + 0.2), 0.002), jc, clamp(sc * 0.012, 1.1, 2.4), { alpha: 0.65, dry: 0.3 });
            // blocks a shade apart from one another, as a wall of them is
            if (sc > 30) for (let y = 0, row = 0; y < h - 0.25; y += 0.2, row++) for (let a = a0 + (row % 2 ? 0.2 : 0); a < a1 - 0.4; a += 0.4) { const v = P.rng('bwb' + seed + row + '/' + a.toFixed(1))(); if (v < 0.35) E.fill([A(a + 0.01, y + 0.01, 0.001), A(a + 0.39, y + 0.01, 0.001), A(a + 0.39, y + 0.19, 0.001), A(a + 0.01, y + 0.19, 0.001)], E.L(mix(C.block, v < 0.17 ? T.deep : T.white, 0.12), pm, 0), 0.6); }
        }
        // a course of open blocks (the classic pierced pattern), and through them the garden's dark
        if (o.open && sc > 30) {
            const y0 = h - 0.6;
            for (let a = a0 + 0.4; a < a1 - 0.6; a += 0.8) {
                const qq = qOf(E, A, a, a + 0.4, y0, y0 + 0.2, 0.002);
                for (const [u0, u1] of [[0.08, 0.46], [0.54, 0.92]]) poly(g, [qq(u0, 0.15), qq(u1, 0.15), qq((u0 + u1) / 2, 0.85)], E.L(C.hedgeDark, pm, -0.8), 0.95);
            }
        }
        // the cap, its top lit by the sky
        E.box(A(a0 - 0.03, h, 0.03), A(a1 + 0.03, h + 0.07, -0.18), C.cap, {});
        if (sc > 16) for (let k = 0; k < Math.max(3, Math.round(len * 2.4)); k++) { const a = a0 + r() * len; E.line(A(a, h, 0.004), A(a, h - 0.2 - r() * 0.75, 0.004), E.L(mix(C.tarDark, T.deep, 0.3), pm, -0.3), clamp(sc * (0.025 + 0.035 * r()), 1, 7), { alpha: 0.18 + 0.18 * r(), dry: 0.4, t1: 0.25 }); }
        // the damp's blooms low on it, the salt come out of the joints near its foot
        if (sc > 16) for (let k = 0; k < Math.max(2, Math.round(len * 1.2)); k++) { const a = a0 + 0.1 + r() * (len - 0.2), p = E.pt(A(a, 0.15 + r() * 0.4, 0.003)); P.dab(g, p[0], p[1], sc * (0.15 + 0.2 * r()), sc * (0.1 + 0.12 * r()), r() * 3, E.L(mix(C.block, C.tarDark, 0.5), pm, -0.3), { alpha: 0.16, seed: k + 70 }); }
        if (sc > 30) for (let k = 0; k < Math.max(3, Math.round(len * 3)); k++) { const a = a0 + r() * len, y = 0.2 * (1 + Math.floor(r() * 3)), p = E.pt(A(a, y - 0.01, 0.003)); P.dab(g, p[0], p[1], sc * (0.04 + 0.05 * r()), sc * (0.012 + 0.015 * r()), 0, E.L(T.white, pm, 0.4), { alpha: 0.3, seed: k + 90 }); }
        o.dress?.(A, pm, sc);
        if (sc > 16) for (let k = 0; k < Math.round(len * 2); k++) { const a = a0 + r() * len, p = E.pt(A(a, 0.04 + r() * 0.12, 0.01)); P.dab(g, p[0], p[1], sc * (0.06 + 0.1 * r()), sc * (0.03 + 0.04 * r()), 0, E.L(C.moss, A(a, 0, 0), -0.1), { alpha: 0.5, seed: k }); }
    }
    // a hedge over a wall: clipped, a mass of small leaves, lit on top
    function hedge(E, A, a0, a1, y0, y1, seed) {
        const { g } = E, r = P.rng('rd/hd' + seed), pm = A((a0 + a1) / 2, (y0 + y1) / 2, -0.25), sc = E.sc(pm);
        const pts = [];
        for (let i = 0; i <= 16; i++) { const a = lerp(a0, a1, i / 16); pts.push(E.pt(A(a, y1 - 0.06 * r(), -0.2))); }
        pts.push(E.pt(A(a1, y0, -0.25)), E.pt(A(a0, y0, -0.25)));
        area(g, pts, E.L(C.hedge, pm, 0), { seed: 'rd/hd' + seed, wob: 0.8, drift: 0.04 });
        if (sc < 14) return;
        // the hollows first (the dark inside the clipped mass), then the leaves in clumps, the top's lit
        const n = Math.round((a1 - a0) * (y1 - y0) * 34);
        for (let k = 0; k < n; k++) {
            const a = lerp(a0, a1, r()), y = lerp(y0, y1 - 0.12, r()), p = E.pt(A(a, y, -0.16));
            P.dab(g, p[0], p[1], sc * (0.06 + 0.05 * r()), sc * (0.03 + 0.03 * r()), r() * 3, E.L(mix(C.hedgeDark, T.deep, 0.3), A(a, y, -0.2), -0.6), { alpha: 0.55, seed: k });
        }
        const m = Math.round((a1 - a0) * (y1 - y0) * 150);
        for (let k = 0; k < m; k++) {
            const a = lerp(a0, a1, r()), up = Math.sqrt(r()), y = lerp(y0 + 0.04, y1 - 0.02, up), cl = r(), p = E.pt(A(a, y, -0.18 - 0.04 * up));
            const col = up > 0.82 ? (cl < 0.6 ? C.hedgeLit : C.hedge) : up < 0.35 ? (cl < 0.6 ? C.hedgeDark : C.hedge) : cl < 0.2 ? C.hedgeLit : cl < 0.55 ? C.hedgeDark : C.hedge;
            const sz = sc * (0.025 + 0.025 * r());
            P.dab(g, p[0], p[1], sz, sz * (0.6 + 0.3 * r()), r() * 3, E.L(col, A(a, y, -0.2), up - 0.25), { alpha: 0.9, seed: k + 7 });
        }
        // the sky on its clipped top: a broken light edge
        if (sc > 40) for (let a = a0 + 0.05; a < a1 - 0.05; a += 0.06 + 0.06 * r()) { const p = E.pt(A(a, y1 - 0.02 - 0.03 * r(), -0.22)); P.dab(g, p[0], p[1], sc * 0.03, sc * 0.012, 0, E.L(mix(C.hedgeLit, T.white, 0.25), A(a, y1, -0.2), 0.4), { alpha: 0.75, seed: a * 100 }); }
    }
    // a pruned pine: a crooked trunk and its foliage in flat clouds, tier on tier
    function pine(E, p, h, seed) {
        const { g } = E, r = P.rng('rd/pn' + seed), sc = E.sc(p);
        const trunk = [p, [p[0] + 0.15, p[1] + h * 0.35, p[2] - 0.2], [p[0] - 0.1, p[1] + h * 0.7, p[2] + 0.1], [p[0] + 0.2, p[1] + h, p[2]]];
        E.stroke3(trunk, clamp(sc * 0.16, 1, 30), E.L(C.bark, p, -0.2), { t0: 1, t1: 0.45, seed: 'pt' + seed });
        E.stroke3(trunk, clamp(sc * 0.05, 0.6, 9), E.L(mix(C.bark, T.white, 0.3), p, 0.3), { t0: 0.6, t1: 0.3, alpha: 0.5, seed: 'pt2' + seed });
        const tiers = [[0.45, 1.1, -0.5], [0.66, 0.85, 0.45], [0.85, 0.75, -0.25], [1.0, 0.62, 0.2]];
        for (const [u, R, off] of tiers) {
            const c0 = [p[0] + 0.1, p[1] + h * u, p[2] + off], cp = E.pt(c0), Rx = R * sc, Ry = R * sc * 0.38;
            for (const [k, col, dy] of [[1.1, C.pineDark, 0.25], [1, C.pine, 0], [0.75, C.hedgeLit, -0.25]]) {
                for (let i = 0; i < 26; i++) {
                    const a = r() * Math.PI * 2, rr = Math.sqrt(r()) * k;
                    P.dab(g, cp[0] + Math.cos(a) * Rx * rr, cp[1] + Math.sin(a) * Ry * rr + dy * Ry, sc * (0.12 + 0.08 * r()), sc * (0.06 + 0.04 * r()), (r() - 0.5) * 0.6, E.L(col, c0, -dy * 2), { alpha: 0.9, seed: i });
                }
            }
        }
    }
    // potted plants in a row along a front
    function pots(E, A, a0, a1, seed) {
        const r = P.rng('rd/pt' + seed);
        for (let a = a0; a < a1; a += 0.32 + r() * 0.2) {
            const p = A(a, 0, 0.22 + r() * 0.15), rr = 0.1 + r() * 0.06, col = [C.woodPale, T.brick, pc('#7c8fa8'), T.tin][Math.floor(r() * 4)];
            K.pot(E, p, rr, rr * 1.3, col, { r: rr * (1.4 + r()), n: 10 + Math.floor(r() * 8) });
        }
    }

    // ------------------------------------------------------------------ the houses
    // A building is painted as pieces, each moving as the walk's pan moves it (Avenue's MOVES): its
    // front (the face to the road: it slides), its two ends (square to the road: they scale about
    // the frame's middle and are painted from where they are seen best), its roof's slope to the
    // road (sheared, as the ground is). From a walker's eye nothing else of it shows.
    const RIG_X = -3.0;   // where the walk's eye is, across the road (Avenue's rig 'side')
    // b: { s, xf (its front, out from the middle), xb (its back), za (its end towards the mouth), zb,
    //      h (the eaves), top (the front's top, if a parapet), wall, seed,
    //      roof: { rise, col, over, aerial } (a gable roof, its ridge along the road),
    //      front(A, len): dresses the front (A: faceOf the front from za), end(Z, ze, sg): an end }
    function bldg(E, b) {
        const { s, xf, xb, za, zb, h } = b, len = za - zb, A = faceOf(s, xf, za), dn = xf - RIG_X;
        const rf = b.roof, ov = rf?.over ?? 0.45, top = b.top ?? h, yr = h + (rf?.rise ?? 0);
        E.put([s * xf, h / 2, (za + zb) / 2], () => {
            if (!b.holes) facade(E, A, 0, len, 0, top, b.wall, b.seed);
            b.front?.(A, len);
        }, 1, [[s * xf - 0.3, 0, zb - 0.1], [s * xf + 0.3, top + 0.4, za + 0.1]]);
        for (const [ze, sg] of [[za, 1], [zb, -1]]) {
            if (b.noEnd === sg) continue;
            E.put([s * (xf + 0.6), h / 2, ze], () => endFace(E, b, ze, sg), 2, [[s * xf, 0, ze - 0.3], [s * (xb + ov), yr + 0.4, ze + 0.3]], { mv: { zw: ze }, at: ze + sg * 0.72 * dn });
        }
        if (rf) {
            const xe = xf - ov, xr = (xf + xb) / 2, x1 = s * xe, x2 = s * xr;
            E.put([x1, h, (za + zb) / 2], () => roofSlope(E, b), 0, [[Math.min(x1, x2) - 0.2, h - 0.3, zb - ov], [Math.max(x1, x2) + 0.2, yr + (rf.aerial ? 2.6 : 0.4), za + ov]], { mv: { plane: [yr - h, -(x2 - x1), (yr - h) * x1 - (x2 - x1) * h] } });
        }
    }
    // a wall's face: its paint as the light takes it, the rain run down from its top, its footing
    function facade(E, A, a0, a1, y0, y1, col, seed) {
        const { g } = E, pm = A((a0 + a1) / 2, (y0 + y1) / 2), sc = E.sc(pm), q = qOf(E, A, a0, a1, y0, y1), r = P.rng('rd/fc' + seed);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(col, A(a0, y1), 0.12), E.L(col, pm, 0.02), E.L(col, A(a0, y0), -0.1)], { seed: 'rd/fc' + seed, drift: 0.025, streak: 0.5, wob: 0.4 });
        if (sc < 8) return;
        const len = a1 - a0;
        for (let k = 0; k < Math.round(len * 2.2); k++) { const a = a0 + r() * len; E.line(A(a, y1 - 0.04, 0.003), A(a, y1 - 0.3 - r() * 1.8, 0.003), E.L(mix(col, T.tar, 0.5), pm, -0.3), clamp(sc * (0.02 + 0.05 * r()), 0.6, 9), { alpha: 0.18 + 0.16 * r(), dry: 0.3, seed: k }); }
        // the damp's blooms, soft, and the odd crack in the render
        for (let k = 0; k < Math.round(len * 0.5); k++) { const a = a0 + r() * len, y = y0 + 0.4 + r() * (y1 - y0 - 0.6), p = E.pt(A(a, y, 0.003)); P.dab(g, p[0], p[1], sc * (0.25 + 0.35 * r()), sc * (0.18 + 0.25 * r()), r() * 3, E.L(mix(col, T.tar, 0.35), pm, -0.2), { alpha: 0.1, seed: k + 50 }); }
        if (sc > 25) for (let k = 0; k < Math.round(len * 0.4); k++) { let a = a0 + 0.2 + r() * (len - 0.4), y = y0 + 0.5 + r() * (y1 - y0 - 0.8); const pts = []; for (let j = 0; j < 6; j++) { pts.push(A(a, y, 0.004)); a += (r() - 0.5) * 0.12; y -= 0.06 + r() * 0.08; } E.stroke3(pts, clamp(sc * 0.006, 0.4, 1.4), E.L(mix(col, T.deep, 0.5), pm, -0.3), { t0: 0.3, t1: 0.1, alpha: 0.6, seed: k }); }
        E.fill([A(a0, y0, 0.004), A(a1, y0, 0.004), A(a1, y0 + 0.28, 0.004), A(a0, y0 + 0.28, 0.004)], E.L(mix(col, C.tarDark, 0.35), pm, -0.2), 0.75);
        if (sc > 30) for (let k = 0; k < Math.round(len * 2); k++) { const a = a0 + r() * len, y = y0 + 0.3 + r() * (y1 - y0 - 0.5), p = E.pt(A(a, y, 0.003)); P.dab(g, p[0], p[1], sc * (0.05 + 0.08 * r()), sc * (0.03 + 0.05 * r()), r() * 3, E.L(mix(col, r() < 0.5 ? T.white : T.tar, 0.18), pm, 0), { alpha: 0.35, seed: k }); }
    }
    // An end of a building (z = ze, facing sg·z): its wall, the gable over it with its bargeboards
    // and the roof's verge, the rain down it, a small frosted window, the gas meter
    function endFace(E, b, ze, sg) {
        const { g } = E, { s, xf, xb, h } = b, rf = b.roof, ov = rf?.over ?? 0.45, xr = (xf + xb) / 2, yr = h + (rf?.rise ?? 0), top = b.top ?? h;
        const Z = (x, y, d = 0) => [s * x, y, ze + sg * d], pm = Z((xf + xb) / 2, h / 2);
        if (!E.sees(pm, [0, 0, sg])) return;
        const sc = E.sc(pm), col = b.wall, r = P.rng('rd/ef' + b.seed + sg);
        const q = E.lr((u, v) => E.pt(Z(lerp(xf, xb, u), lerp(0, top, v))));
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(col, Z(xf, top), -0.15), E.L(col, pm, -0.3), E.L(col, Z(xf, 0), -0.4)], { seed: 'rd/ef' + b.seed + sg, drift: 0.03, streak: 0.5, wob: 0.4 });
        if (rf) {
            E.fill([Z(xf, h - 0.01), Z(xb, h - 0.01), Z(xr, yr - 0.08)], E.L(col, Z(xr, h + 0.5), -0.25));
            // the verge: the roof's edge in section, its tiles' ends, and the bargeboards under it
            const vt = 0.14, rc = rf.col;
            E.fill([Z(xf - ov, h - 0.05, 0.25), Z(xr, yr, 0.25), Z(xb + ov, h - 0.05, 0.25), Z(xb + ov, h + vt - 0.05, 0.25), Z(xr, yr + vt, 0.25), Z(xf - ov, h + vt - 0.05, 0.25)], E.L(mix(rc, T.deep, 0.25), pm, 0.1));
            for (const xe of [xf - ov, xb + ov]) E.line(Z(xe, h - 0.06, 0.26), Z(xr, yr - 0.02, 0.26), E.L(C.woodDark, pm, -0.1), w(E, pm, 0.07, 0.8, 8), { dry: 0 });
            if (sc > 22) for (let u = 0.04; u < 1; u += 0.06) for (const xe of [xf - ov, xb + ov]) { const p = E.pt(Z(lerp(xe, xr, u), lerp(h - 0.05, yr, u) + vt * 0.6, 0.27)); P.dab(g, p[0], p[1], sc * 0.06, sc * 0.05, 0, E.L(rc, pm, 0.3), { alpha: 0.9, seed: u * 100 + xe }); }
        } else if (b.top) E.box(Z(xf - 0.05, top, 0.02), Z(xb + 0.05, top + 0.12, -0.12), C.cap, {});
        if (sc < 8) return;
        for (let k = 0; k < Math.round((xb - xf) * 2); k++) { const x = lerp(xf, xb, r()); E.line(Z(x, top - 0.03, 0.003), Z(x, top - 0.3 - r() * 1.8, 0.003), E.L(mix(col, T.tar, 0.5), pm, -0.4), clamp(sc * (0.02 + 0.05 * r()), 0.6, 8), { alpha: 0.18 + 0.16 * r(), dry: 0.3, seed: k }); }
        for (let k = 0; k < Math.round((xb - xf) * 0.6); k++) { const x = lerp(xf + 0.3, xb - 0.3, r()), y = 0.5 + r() * (top - 0.9), p = E.pt(Z(x, y, 0.003)); P.dab(g, p[0], p[1], sc * (0.25 + 0.35 * r()), sc * (0.2 + 0.3 * r()), r() * 3, E.L(mix(col, T.tar, 0.35), pm, -0.4), { alpha: 0.1, seed: k + 50 }); }
        // the joints of the boards the wall is clad in, or of its render's panels
        if (sc > 20) for (let y = 0.45; y < top - 0.1; y += b.clad ? 0.18 : 0.9) E.line(Z(xf, y, 0.003), Z(xb, y, 0.003), E.L(mix(col, T.deep, 0.35), pm, -0.4), clamp(sc * (b.clad ? 0.006 : 0.008), 0.4, 1.6), { alpha: b.clad ? 0.5 : 0.3, dry: 0.3, seed: y });
        E.fill([Z(xf, 0, 0.004), Z(xb, 0, 0.004), Z(xb, 0.28, 0.004), Z(xf, 0.28, 0.004)], E.L(mix(col, C.tarDark, 0.4), pm, -0.4), 0.8);
        if (b.endWin !== false && xb - xf > 3) {
            const x0 = xf + 1.2 + r() * Math.max(0, xb - xf - 3.4), wq = E.lr((u, v) => E.pt(Z(x0 + 0.6 * u, 1.3 + 0.7 * v, 0.01)));
            poly(g, rect(wq, 0, 1, 0, 1), E.night ? mix(C.lit, C.glassNight, 0.55) : E.L(mix(C.glassDusk, T.white, 0.35), pm, 0.2));
            for (const [a2, b2] of [[wq(0, 0), wq(1, 0)], [wq(1, 0), wq(1, 1)], [wq(1, 1), wq(0, 1)], [wq(0, 1), wq(0, 0)]]) rule(g, a2, b2, E.L(C.sash, pm, 0), w(E, pm, 0.035, 0.6, 4), { dry: 0 });
            if ((b.top ?? h) > 4.5) { const wq2 = E.lr((u, v) => E.pt(Z(x0 + 0.6 * u, 3.9 + 0.8 * v, 0.01))); poly(g, rect(wq2, 0, 1, 0, 1), E.L(mix(C.glassDusk, T.white, 0.2), pm, 0.1)); for (const [a2, b2] of [[wq2(0, 0), wq2(1, 0)], [wq2(1, 0), wq2(1, 1)], [wq2(1, 1), wq2(0, 1)], [wq2(0, 1), wq2(0, 0)]]) rule(g, a2, b2, E.L(C.sash, pm, 0), w(E, pm, 0.035, 0.6, 4), { dry: 0 }); }
        }
        E.line(Z(xf + 0.12, top, 0.06), Z(xf + 0.12, 0.05, 0.06), E.L(T.tin, pm, -0.1), w(E, pm, 0.06, 0.6, 6), { dry: 0 });
        b.end?.(Z, ze, sg);
    }
    // The slope of a gable roof towards the road (its ridge along the road): tiles in courses with
    // their ribs, patches of other tiles, the eave's row of round tile ends, the gutter under it,
    // the ridge's cap, a television aerial
    function roofSlope(E, b) {
        const { g } = E, { s, xf, xb, za, zb, h, seed } = b, rf = b.roof, col = rf.col, ov = rf.over ?? 0.45;
        const xe = s * (xf - ov), xr = s * (xf + xb) / 2, y0 = h, yr = h + rf.rise, z0 = za + ov * 0.6, z1 = zb - ov * 0.6;
        const pm = [lerp(xe, xr, 0.5), y0 + rf.rise / 2, (z0 + z1) / 2], sc = E.sc(pm), len = z0 - z1, run = Math.hypot(xr - xe, rf.rise);
        const q = (u, v) => E.pt([lerp(xe, xr, v), lerp(y0, yr, v), lerp(z0, z1, u)]);
        if (!E.sees(pm, [-s * rf.rise, Math.abs(xr - xe), 0]) && E.eye[1] < y0) { /* (seen from under the eave: only its edge) */ }
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 0), q(0.5, 1), [E.L(col, pm, 0.05), E.L(col, pm, 0.45), E.L(mix(col, T.white, 0.12), pm, 0.75)], { seed: 'rd/rf' + seed, drift: 0.03, streak: 0.6, dir: Math.PI / 2 });
        if (sc > 10) {
            for (let v = 0.09; v < 0.97; v += 0.26 / run) { rule(g, q(0, v), q(1, v), E.L(mix(col, T.deep, 0.55), pm, -0.4), clamp(sc * 0.012, 0.5, 2), { alpha: 0.6, dry: 0.15, seed: v }); if (sc > 30) rule(g, q(0, v + 0.04 / run), q(1, v + 0.04 / run), E.L(mix(col, T.white, 0.3), pm, 0.6), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.4, dry: 0.4, seed: v + 9 }); }
            if (sc > 26) for (let u = 0.3 / len; u < 1; u += 0.3 / len) rule(g, q(u, 0.02), q(u, 0.97), E.L(mix(col, T.deep, 0.4), pm, -0.2), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.35, dry: 0.3, seed: u });
            const r = P.rng('rd/rt' + seed);
            for (let k = 0; k < Math.round(len * 0.8); k++) { const u = r(), v = 0.1 + r() * 0.8; poly(g, rect(q, u, u + 0.3 / len, v, v + 0.26 / run), E.L(tone(col, (r() - 0.5) * 0.12, 0.05), pm, 0.3), 0.7); }
            for (let k = 0; k < Math.round(len * 0.6); k++) { const u = r(), v = r() * 0.9, p = q(u, v); P.dab(g, p[0], p[1], sc * (0.2 + 0.3 * r()), sc * (0.06 + 0.06 * r()), 0, E.L(mix(col, C.moss, 0.5), pm, 0.2), { alpha: 0.25, seed: k }); }
        }
        // the eave's tile ends, its gutter, a bracket now and then
        E.line([xe, y0, z0], [xe, y0, z1], E.L(mix(col, T.deep, 0.6), pm, -0.5), w(E, pm, 0.09, 1, 10), { dry: 0 });
        if (sc > 18) for (let a = 0; a < len; a += 0.3) { const p = E.pt([xe, y0 + 0.02, z0 - a]); P.dab(g, p[0], p[1], sc * 0.075, sc * 0.065, 0, E.L(col, [xe, y0, z0 - a], 0.2), { alpha: 0.95, seed: a * 10 }); if (sc > 40) P.dab(g, p[0], p[1], sc * 0.03, sc * 0.03, 0, E.L(mix(col, T.deep, 0.5), [xe, y0, z0 - a], -0.3), { alpha: 0.8, seed: a * 10 + 1 }); }
        const gx = xe - s * 0.08;
        E.line([gx, y0 - 0.1, z0], [gx, y0 - 0.1, z1], E.L(T.tin, pm, 0.2), w(E, pm, 0.09, 0.8, 9), { dry: 0 });
        E.line([gx, y0 - 0.14, z0], [gx, y0 - 0.14, z1], E.L(mix(T.tin, T.deep, 0.4), pm, -0.4), w(E, pm, 0.03, 0.5, 3), { dry: 0 });
        if (sc > 20) for (let a = 0.5; a < len; a += 0.9) E.line([gx, y0 - 0.14, z0 - a], [xe, y0 - 0.02, z0 - a], E.L(T.steelDark, pm, 0), w(E, pm, 0.015, 0.4, 2), { dry: 0 });
        // the ridge and its cap
        E.line([xr, yr + 0.04, z0 + 0.1], [xr, yr + 0.04, z1 - 0.1], E.L(mix(col, T.deep, 0.3), pm, 0.3), w(E, [xr, yr, (z0 + z1) / 2], 0.18, 1.2, 18), { dry: 0 });
        if (sc > 16) for (let a = 0.15; a < len; a += 0.32) { const p = E.pt([xr, yr + 0.07, z0 - a]); P.dab(g, p[0], p[1], sc * 0.05, sc * 0.03, 0, E.L(mix(col, T.white, 0.2), [xr, yr, z0 - a], 0.6), { alpha: 0.5, seed: a * 7 }); }
        for (const ze of [z0 + 0.1, z1 - 0.1]) { const p = E.pt([xr, yr + 0.1, ze]), ss = E.sc([xr, yr, ze]); P.dab(g, p[0], p[1], ss * 0.17, ss * 0.2, 0, E.L(mix(col, T.deep, 0.4), [xr, yr, ze], 0.1), { alpha: 0.95, seed: ze }); }
        if (rf.aerial && sc > 6) {
            const ap = [xr, yr, lerp(z0, z1, 0.3)], top = [xr, yr + 2.3, ap[2]], wc = E.L(C.wire, ap, 0);
            E.line(ap, top, wc, w(E, ap, 0.03, 0.7, 3), { dry: 0 });
            E.line([xr, yr + 1.9, ap[2]], [xr, yr + 1.9, ap[2] - 1.4], wc, w(E, ap, 0.025, 0.6, 2.5), { dry: 0 });
            for (let k = 0; k < 7; k++) { const z = ap[2] - 0.2 * k, l = 0.6 - 0.05 * k; E.line([xr - l / 2, yr + 1.9, z], [xr + l / 2, yr + 1.9, z], wc, w(E, ap, 0.015, 0.5, 2), { dry: 0 }); }
            E.line(top, [xr + s * 1.2, yr, ap[2] + 0.6], wc, w(E, ap, 0.008, 0.4, 1.2), { alpha: 0.7, dry: 0 });
        }
    }
    // A window on a face (A, as faceOf), a0…a1 along, y0…y1: an aluminium sash, frosted or with
    // curtains, dark at dusk and lit at night (the window's own piece is switched on its own time)
    function windowOn(E, A, a0, a1, y0, y1, seed, o = {}) {
        const { g } = E, pm = A((a0 + a1) / 2, (y0 + y1) / 2, 0), sc = E.sc(pm), r = P.rng('rd/wn' + seed), q = qOf(E, A, a0, a1, y0, y1, -0.04);
        const lit = E.night && !o.dark, cur = C.curtain[Math.floor(r() * C.curtain.length)], drape = r();
        if (o.litOnly && !lit) return;
        const sky = E.L(E.night ? C.glassNight : C.glassDusk, pm, 0.6);
        if (lit) {
            grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [mix(C.lit, T.white, 0.25), C.lit, C.litDeep], { seed: 'rd/wl' + seed, flat: sc < 40 });
            if (o.frost) poly(g, rect(q, 0, 1, 0, 1), mix(C.lit, T.white, 0.4), 0.35);
            else { const [u0, u1] = drape < 0.4 ? [0, 0.35] : drape < 0.7 ? [0.6, 1] : [0, 0.22]; poly(g, rect(q, u0, u1, 0, 1), mix(cur, C.litDeep, 0.25), 0.9); if (drape >= 0.7) poly(g, rect(q, 0.78, 1, 0, 1), mix(cur, C.litDeep, 0.25), 0.9); }
            S_unit(E, { p: pm, c: q(0.5, 0.5), r: Math.max(a1 - a0, y1 - y0) * sc * 0.55, col: css(C.lit) });
        } else {
            grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(mix(C.glassDusk, T.white, 0.15), pm, 0.5), sky, E.L(mix(C.glassDusk, T.deep, 0.3), pm, -0.2)], { seed: 'rd/wd' + seed, flat: sc < 40 });
            if (o.frost) poly(g, rect(q, 0, 1, 0, 1), E.L(T.white, pm, 0.2), 0.3);
            else if (drape < 0.7) poly(g, rect(q, drape < 0.4 ? 0 : 0.6, drape < 0.4 ? 0.35 : 1, 0, 1), E.L(mix(cur, T.deep, 0.2), pm, -0.1), 0.7);
            if (sc > 24) poly(g, [q(0.15, 1), q(0.28, 1), q(0.12, 0), q(0, 0), q(0, 0.2)], E.L(T.white, pm, 0.8), 0.14);   // the sky's sheen
        }
        // the frame: the two sashes overlapping in the middle, the sill
        const fr = E.L(C.sash, pm, 0.2), fw = w(E, pm, 0.035, 0.6, 5);
        for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)], [q(0.5, 0), q(0.5, 1)]]) rule(g, a, b, fr, fw, { dry: 0 });
        if (sc > 30) rule(g, q(0.53, 0), q(0.53, 1), E.L(T.deep, pm, -0.4), fw * 0.4, { dry: 0, alpha: 0.6 });
        E.box(A(a0 - 0.05, y0 - 0.05, 0.06), A(a1 + 0.05, y0, -0.02), C.sash, {});
        // its storm shutters' box beside it, and a hood over it
        if (o.box) E.box(A(o.box > 0 ? a1 : a0 - (a1 - a0) / 2, y0 - 0.05, 0.12), A(o.box > 0 ? a1 + (a1 - a0) / 2 : a0, y1 + 0.05, 0), o.boxCol ?? C.sash, { k: -0.05 });
        if (o.bars && sc > 18) for (let u = 0.12; u < 1; u += 0.12) E.line(A(lerp(a0, a1, u), y0, 0.05), A(lerp(a0, a1, u), y1, 0.05), E.L(T.steelDark, pm, 0.1), fw * 0.7, { dry: 0 });
    }
    // (a unit: what a lit thing lays round itself; registered on the painting's list when it has one)
    function S_unit(E, u) { E.S?.unit?.({ id: 'w', kind: 'window', z: u.p[2], x: u.p[0], p: u.p, polys: [], c: u.c, r: u.r, col: u.col }); }

    // a house behind a wall: the wall with its gate, a hedge or a pine over it, the house set back
    function home(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, A0 = faceOf(s, HALF, z0), seed = 'h' + (L.seed ?? z0);
        const xf = HALF + L.back, xb = xf + L.deep, hgt = L.floors === 2 ? 5.6 : 2.9, wall = WALLS[L.wall % WALLS.length], rf = ROOFS[L.roof % ROOFS.length];
        const za = z0 - 0.6, zb = z1 + 0.6, hl = za - zb;
        const wins = [], n = Math.max(1, Math.floor((hl - 2.8) / 1.9));
        for (let fl = 0; fl < L.floors; fl++) for (let i = 0; i < n + (fl ? 1 : 0); i++) {
            const a0 = fl ? 0.5 + i * ((hl - 1.0) / (n + 1)) : 2.8 + i * 1.9, a1 = a0 + 1.3, y0 = fl ? 3.4 : 0.85, y1 = fl ? 4.6 : 1.95;
            if (a1 < hl - 0.3) wins.push({ a0, a1, y0, y1, k: seed + fl + i, frost: fl === 0 && i === 0, box: fl ? 0 : 1 });
        }
        const ea = Math.min(hl - 1.2, 1.6);
        bldg(E, {
            s, xf, xb, za, zb, h: hgt, wall, seed, roof: { rise: 1.7 + (L.floors === 2 ? 0.2 : 0), col: rf, aerial: L.floors === 2 || z0 > -10 },
            front: (Ah) => {
                const pm = Ah(hl / 2, hgt / 2), sc = E.sc(pm);
                if (sc > 8) {
                    E.line(Ah(hl - 0.25, hgt, 0.08), Ah(hl - 0.25, 0.05, 0.08), E.L(T.tin, pm, 0), w(E, pm, 0.06, 0.6, 6), { dry: 0 });
                    E.box(Ah(0.5, 1.5, 0.1), Ah(0.78, 1.85, 0), T.tin, {});
                    for (const a of [1.0, 1.32]) E.cyl(Ah(a, 0, 0.25), 0.15, 0.15, 1.15, pc('#9fb4c4'), { top: T.tin });
                }
                // the entrance: a glazed sliding door under a little hood
                E.box(Ah(ea - 0.1, 0, 0.02), Ah(ea + 1.0, 2.05, 0), C.woodDark, {});
                const dq = qOf(E, Ah, ea, ea + 0.9, 0.05, 1.95, -0.01);
                if (sc > 12) { poly(E.g, rect(dq, 0.05, 0.95, 0.04, 0.96), E.night ? mix(C.lit, C.woodPale, 0.4) : E.L(C.glassDusk, pm, 0.3)); for (let v = 0.2; v < 1; v += 0.2) rule(E.g, dq(0, v), dq(1, v), E.L(C.woodDark, pm, 0), w(E, pm, 0.02, 0.5, 3), { dry: 0 }); rule(E.g, dq(0.5, 0), dq(0.5, 1), E.L(C.woodDark, pm, 0), w(E, pm, 0.03, 0.5, 3), { dry: 0 }); }
                E.box(Ah(ea - 0.25, 2.1, 0.55), Ah(ea + 1.15, 2.16, 0), rf, {});
                for (const u of wins) windowOn(E, Ah, u.a0, u.a1, u.y0, u.y1, u.k, { frost: u.frost, box: u.box, dark: true });
                if (L.floors === 2 && sc > 10) {   // the upstairs: a balcony's rail with the washing on its pole
                    const b0 = 0.4, b1 = Math.min(hl - 0.4, 4.2);
                    E.box(Ah(b0, 3.0, 0.75), Ah(b1, 3.08, 0), C.sash, {});
                    for (let a = b0; a <= b1; a += 0.12) E.line(Ah(a, 3.08, 0.74), Ah(a, 3.95, 0.74), E.L(C.sash, pm, 0.2), w(E, pm, 0.012, 0.4, 2), { dry: 0 });
                    E.line(Ah(b0, 3.95, 0.74), Ah(b1, 3.95, 0.74), E.L(C.sash, pm, 0.3), w(E, pm, 0.035, 0.5, 4), { dry: 0 });
                    const rr = P.rng('rd/wash' + seed);
                    E.line(Ah(b0 + 0.2, 4.6, 0.45), Ah(b1 - 0.2, 4.6, 0.45), E.L(T.tin, pm, 0.2), w(E, pm, 0.025, 0.5, 3), { dry: 0 });
                    for (let a = b0 + 0.4; a < b1 - 0.4; a += 0.35 + rr() * 0.3) { const ww = 0.25 + rr() * 0.3, hh = 0.35 + rr() * 0.45, col = [T.white, pc('#c7d6e8'), pc('#efc9c1'), pc('#e8e0b8'), pc('#9fb0c8')][Math.floor(rr() * 5)]; E.fill([Ah(a, 4.6, 0.45), Ah(a + ww, 4.6, 0.45), Ah(a + ww - 0.02, 4.6 - hh, 0.45), Ah(a + 0.02, 4.6 - hh, 0.45)], E.L(col, pm, 0.15)); }
                }
            },
        });
        // its windows on the road's side, each lit on its own time (the night painting only)
        for (const u of wins) {
            E.tag = 'win';
            const Ah = faceOf(s, xf, za);
            E.put(Ah((u.a0 + u.a1) / 2, (u.y0 + u.y1) / 2, 0.06), () => windowOn(E, Ah, u.a0, u.a1, u.y0, u.y1, u.k, { frost: u.frost, box: u.box, litOnly: true }), 0, [[s * (xf - 0.2), u.y0 - 0.2, za - u.a1 - 0.2], [s * (xf + 0.1), u.y1 + 0.2, za - u.a0 + 0.2]]);
            E.tag = null;
        }
        // the wall along the line, its gate, what grows over it
        E.put(A0(len / 2, 0.8, 0.0), () => {
            const g0 = L.gate, g1 = L.gate + 1.1, h = 1.35;
            if (g0 > 0.1) blockWall(E, A0, 0, g0, h, seed + 'a', { open: len > 5 });
            if (g1 < len - 0.1) blockWall(E, A0, g1, len, h, seed + 'b', { open: len > 5 });
            const pm = A0(g0 + 0.55, 0.9), sc = E.sc(pm);
            for (const a of [g0 - 0.25, g1]) E.box(A0(a, 0, 0.04), A0(a + 0.25, h + 0.25, -0.25), C.cap, {});
            const nq = qOf(E, A0, g0 - 0.21, g0 - 0.04, 0.9, 1.3, 0.045);
            poly(E.g, rect(nq, 0, 1, 0, 1), E.L(C.woodPale, pm, 0.2));
            E.text(nq, L.name ?? '中川', { u: 0.18, v: 0.95, cw: 0.64, ch: 0.43, down: true, col: E.L(T.ink, pm, 0), bold: 0.14, min: 1.6 });
            E.box(A0(g1 + 0.02, 1.0, 0.12), A0(g1 + 0.23, 1.3, 0.04), pc('#c9584f'), {});
            if (sc > 20) for (let a = g0 + 0.05; a < g0 + 0.6; a += 0.08) E.line(A0(a, 0.08, -0.02), A0(a, 1.15, -0.02), E.L(pc('#3f4a57'), pm, 0.1), w(E, pm, 0.018, 0.5, 3), { dry: 0 });
            E.line(A0(g0 + 0.05, 1.15, -0.02), A0(g0 + 0.6, 1.15, -0.02), E.L(pc('#3f4a57'), pm, 0.1), w(E, pm, 0.03, 0.5, 4), { dry: 0 });
            // (the path inside the gate, up to the door: stepping stones)
        }, 1, [[s * (HALF - 0.6), 0, z1 - 0.3], [s * (HALF + 0.4), 2.4, z0 + 0.3]]);
        // the hedge in the garden behind the wall, over its top (a cat on the wall sits before it)
        if (L.hedge) E.put(A0(len / 2, 1.6, -0.22), () => { const g0 = L.gate, g1 = L.gate + 1.1, h = 1.35; if (g0 > 0.4) hedge(E, A0, 0.1, g0 - 0.3, h + 0.05, h + 0.75, seed + 'a'); if (g1 < len - 0.6) hedge(E, A0, g1 + 0.3, len - 0.1, h + 0.05, h + 0.7, seed + 'b'); }, 1, [[s * (HALF + 0.1), 1.2, z1 - 0.3], [s * (HALF + 0.5), 2.3, z0 + 0.3]]);
        if (L.pine) E.put([s * (HALF + 1.2), 2, z0 - L.pine], () => pine(E, [s * (HALF + 1.3), 0, z0 - L.pine], 3.6, seed), 1, [[s * (HALF + 0.1), 0, z0 - L.pine - 2], [s * (HALF + 2.6), 4.2, z0 - L.pine + 2]]);
        for (const [a, d, col] of L.bikes ?? []) E.put(A0(a, 0.5, 0.35), () => K.bicycle(E, A0(a, 0, 0.32 + d), s > 0 ? Math.PI / 2 + 0.06 : -Math.PI / 2 - 0.06, T[col], { r: 0.31 }), 0, [[s * (HALF - 0.9), 0, z0 - a - 1.4], [s * (HALF - 0.1), 1.2, z0 - a + 0.4]]);
    }
    // the gutter along the line: concrete lids with their grips, a steel grating now and then
    function gutter(E, s, z0, z1) {
        const { g } = E, pm = [s * (HALF - 0.18), 0, (z0 + z1) / 2], sc = E.sc(pm);
        E.fill([[s * (HALF - 0.35), 0.004, z0], [s * HALF, 0.004, z0], [s * HALF, 0.004, z1], [s * (HALF - 0.35), 0.004, z1]], E.L(C.lid, pm, 0.25));
        if (sc > 14) for (let z = z0; z > z1; z -= 0.6) {
            E.line([s * (HALF - 0.35), 0.006, z], [s * HALF, 0.006, z], E.L(C.lidDark, pm, -0.3), w(E, [s * HALF, 0, z], 0.012, 0.4, 2), { alpha: 0.8 });
            if (sc > 40) for (const u of [0.35, 0.65]) { const p = E.pt([s * (HALF - 0.17), 0.006, z - 0.6 * u]); P.dab(g, p[0], p[1], E.sc([s * HALF, 0, z]) * 0.03, E.sc([s * HALF, 0, z]) * 0.012, 0, E.L(C.lidDark, pm, -0.5), { alpha: 0.8 }); }
        }
    }

    // ------------------------------------------------------------------ the electronics shop 田中デンキ
    // Built to the line, two storeys behind a flat parapet front. Its display window holds a rack of
    // televisions, each on its own channel (drawn live: see TVS); the shop behind is lit by its tubes.
    const TV = { z0: -7.8, z1: -11.6, d: -0.42, win: [0.12, 2.62, 0.45, 2.3], door: [2.74, 3.7] };
    // the sets on the rack: a along the front from its near end, y, the screen inside the cabinet
    const TVS = (() => {
        const out = [], chs = ['weather', 'ball', 'cat', 'test', 'cat', 'weather', 'ball', 'test', 'cat', 'ball', 'weather'];
        const rows = [[0.47, 3, 0.74, 0.62, 0.25, 'wood'], [1.12, 4, 0.56, 0.47, 0.2, 'black'], [1.62, 4, 0.52, 0.43, 0.24, 'silver']];
        let i = 0;
        for (const [y, n, cw, chh, a0, kind] of rows) for (let k = 0; k < n; k++) {
            const a = a0 + k * (cw + 0.04) + (n === 3 ? 0.02 : 0), sw = cw * (kind === 'wood' ? 0.66 : 0.72), sh = chh * 0.72;
            out.push({ i, kind, cab: [a, a + cw, y, y + chh], scr: [a + (kind === 'wood' ? 0.05 : (cw - sw) / 2), a + (kind === 'wood' ? 0.05 : (cw - sw) / 2) + sw, y + chh * 0.17, y + chh * 0.17 + sh], ch: chs[i % chs.length] });
            i++;
        }
        return out;
    })();
    function tvShop(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, xf = HALF, xb = HALF + 8, wall = pc('#d7cfc2'), A = faceOf(s, xf, z0);
        bldg(E, {
            s, xf, xb, za: z0, zb: z1, h: 6.0, top: 6.45, wall, seed: 'tv', endWin: false, holes: true,
            front: (A2) => tvFront(E, A2, len),
            end: (Z, ze, sg) => {
                const pm = Z(xf + 3, 3), sc = E.sc(pm);
                if (sg > 0 && sc > 6) {   // the side towards the house: the shop's own advertisement painted on it, faded
                    const q = E.lr((u, v) => E.pt(Z(lerp(xf + 1.4, xf + 6.2, u), lerp(3.2, 5.6, v), 0.004)));
                    poly(E.g, rect(q, 0, 1, 0, 1), E.L(mix(pc('#e9e1cf'), wall, 0.35), pm, -0.2), 0.9);
                    poly(E.g, rect(q, 0, 1, 0.78, 1), E.L(mix(pc('#4f7fbf'), wall, 0.3), pm, -0.2), 0.9);
                    E.text(q, 'カラーテレビ', { u: 0.06, v: 0.72, cw: 0.13, ch: 0.42, col: E.L(mix(pc('#c8473d'), wall, 0.3), pm, -0.1), bold: 0.15 });
                    E.text(q, '田中デンキ', { u: 0.22, v: 0.24, cw: 0.11, ch: 0.2, col: E.L(mix(T.ink, wall, 0.4), pm, -0.1), bold: 0.12 });
                }
                if (sg < 0 && sc > 6) {   // the side over the vacant lot: an air conditioner's outdoor unit on a bracket, its pipes
                    E.box(Z(xf + 1.0, 3.3, 0.35), Z(xf + 1.8, 3.9, 0.05), pc('#dcdad2'), { k: -0.2 });
                    E.line(Z(xf + 1.0, 3.6, 0.1), Z(xf + 0.6, 3.6, 0.02), E.L(pc('#e8e2d4'), pm, 0), w(E, pm, 0.05, 0.6, 5), { dry: 0 });
                    E.line(Z(xf + 0.6, 3.6, 0.02), Z(xf + 0.6, 4.6, 0.02), E.L(pc('#e8e2d4'), pm, 0), w(E, pm, 0.05, 0.6, 5), { dry: 0 });
                    const fq = E.lr((u, v) => E.pt(Z(lerp(xf + 1.05, xf + 1.5, u), lerp(3.35, 3.85, v), 0.36)));
                    if (sc > 20) for (let k = 0; k < 6; k++) rule(E.g, fq(0.1, 0.15 + k * 0.14), fq(0.9, 0.15 + k * 0.14), E.L(T.deep, pm, -0.4), 1, { alpha: 0.5 });
                }
            },
        });
        // the interior beyond the glass: its back wall with the shelves of boxed goods, the counter
        E.put([s * (xf + 3.0), 1.2, (z0 + z1) / 2], () => tvInside(E, A, len), 0, [[s * (xf + 0.5), 0, z1], [s * (xf + 3.1), 2.4, z0]]);
        // its ceiling with the tubes (seen from under it through the top of the window)
        E.put([s * (xf + 0.6), 2.35, (z0 + z1) / 2], () => {
            const q = (u, v) => E.pt([s * lerp(xf, xf + 3.0, v), 2.35, lerp(z0, z1, u)]), pm = [s * (xf + 1.5), 2.35, (z0 + z1) / 2];
            poly(E.g, rect(q, 0, 1, 0, 1), E.I(pc('#e9e6da'), pm, 0.2));
            for (const v of [0.25, 0.65]) { rule(E.g, q(0.08, v), q(0.92, v), C.tube, w(E, pm, 0.05, 1, 6), { dry: 0 }); P.glow(E.g, ...q(0.5, v), w(E, pm, 1.6, 20, 240), w(E, pm, 0.3, 6, 60), C.tube, 0.5, 'screen'); }
        }, 0, [[s * xf, 2.3, z1], [s * (xf + 3.0), 2.4, z0]], { mv: { plane: [0, 1, 2.35] } });
        // the rack of televisions in the window (their screens are drawn live, at this depth)
        E.put([s * (xf - TV.d), 1.2, (z0 + z1) / 2], () => tvRack(E, A), 0, [[s * (xf + 0.3), 0.3, z1], [s * (xf + 1.0), 2.3, z0]]);
        // its projecting sign, lettered on both faces (each face square to the road)
        for (const sg of [1, -1]) {
            const zs = z0 - len + 0.12 + (sg > 0 ? 0.06 : 0);
            E.put([s * (xf - 0.35), 4.5, zs], () => {
                const Z = (d, y) => [s * (xf - d), y, zs], q = E.lr((u, v) => E.pt(Z(lerp(0.08, 0.78, u), lerp(3.4, 5.7, v)))), pm = Z(0.4, 4.5);
                if (!E.sees(pm, [0, 0, sg])) return;
                poly(E.g, rect(q, 0, 1, 0, 1), E.G(pc('#f4efe2'), pm));
                poly(E.g, rect(q, 0, 1, 0.86, 1), E.G(pc('#cf4a3f'), pm));
                poly(E.g, rect(q, 0, 1, 0, 0.06), E.G(pc('#cf4a3f'), pm));
                E.text(q, 'デンキ', { u: 0.2, v: 0.8, cw: 0.6, ch: 0.23, down: true, col: E.G(pc('#2c4f93'), pm), bold: 0.16 });
                for (const [a2, b2] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(E.g, a2, b2, E.L(T.steelDark, pm, 0), w(E, pm, 0.03, 0.6, 3), { dry: 0 });
                E.line(Z(0, 3.6), Z(0.08, 3.6), E.L(T.steelDark, pm, 0), w(E, pm, 0.03, 0.6, 3), { dry: 0 });
                E.line(Z(0, 5.5), Z(0.08, 5.5), E.L(T.steelDark, pm, 0), w(E, pm, 0.03, 0.6, 3), { dry: 0 });
            }, 0, [[s * (xf - 0.8), 3.3, zs - 0.1], [s * xf, 5.8, zs + 0.1]], { mv: { zw: zs }, at: zs + sg * 0.72 * 6.4 });
        }
        E.tag = 'win';
        E.put(A(1.5, 4.6, 0.02), () => { if (E.night) windowOn(E, A, 0.6, 2.4, 4.0, 5.2, 'tv-up', { litOnly: true }); }, 0, [[s * (xf - 0.3), 3.8, z0 - 2.6], [s * (xf + 0.1), 5.4, z0 - 0.4]]);
        E.tag = null;
    }
    function tvFront(E, A, len) {
        const { g } = E, pm = A(len / 2, 1.5), sc = E.sc(pm), [w0, w1, wy0, wy1] = TV.win, [d0, d1] = TV.door;
        // the plinth under the window, in small blue-grey tiles
        const pq = qOf(E, A, w0, w1, 0, wy0, 0.002);
        poly(g, rect(pq, 0, 1, 0, 1), E.L(pc('#8d9aa8'), pm, 0));
        if (sc > 30) { for (let v = 0.25; v < 1; v += 0.25) rule(g, pq(0, v), pq(1, v), E.L(T.white, pm, 0.3), 0.8, { alpha: 0.35 }); for (let u = 0; u < 1; u += 0.025) rule(g, pq(u, 0), pq(u, 1), E.L(T.white, pm, 0.3), 0.7, { alpha: 0.3 }); }
        // the window and the door are holes in the front: what is inside shows through (the frame only)
        const fr = E.L(pc('#c9ced2'), pm, 0.3), fw = w(E, pm, 0.05, 0.8, 7);
        // the front's paint round them (left, between, right, above)
        // (the front's paint round them: above, and the piers left, between and right)
        const wall = pc('#d7cfc2'), fill = (a0, a1, y0, y1) => facade(E, A, a0, a1, y0, y1, wall, 'tv' + a0 + y0);
        fill(0, len, wy1, 6.45); fill(0, w0, 0, wy1); fill(w1, d0, 0, wy1); fill(d1, len, 0, wy1);
        for (const [a0, a1, y0, y1] of [[w0, w1, wy0, wy1], [d0, d1, 0.02, wy1]]) {
            const q = qOf(E, A, a0, a1, y0, y1, 0.01);
            for (const [a2, b2] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(g, a2, b2, fr, fw, { dry: 0 });
            rule(g, q(0.5, 0), q(0.5, 1), fr, fw * 0.7, { dry: 0 });
            // a sheen across the glass, the sky's in it
            poly(g, [q(0.08, 1), q(0.3, 1), q(0.12, 0), q(-0.05, 0)].map((p) => p), E.L(T.white, pm, 0.6), 0.07);
        }
        // the door's lettering: the shop's hours on a card, a sticker
        const dq = qOf(E, A, d0, d1, 0.02, wy1, 0.012);
        poly(g, rect(dq, 0.1, 0.4, 0.55, 0.68), E.L(T.paper, pm, 0.3));
        E.text(dq, '9ー7', { u: 0.12, v: 0.66, cw: 0.08, ch: 0.1, col: E.L(T.ink, pm, 0), min: 1.4 });
        // the shutter's box over them, the fascia with the shop's name, its lamps
        E.box(A(0, wy1 + 0.02, 0.18), A(len, wy1 + 0.26, 0), pc('#b9bcbf'), {});
        const fq = qOf(E, A, 0.05, len - 0.05, 2.62, 3.32, 0.04);
        E.box(A(0.02, 2.6, 0.06), A(len - 0.02, 3.34, 0), pc('#e9e4d8'), {});
        poly(g, rect(fq, 0, 1, 0, 1), E.G(pc('#f6f1e4'), pm));
        poly(g, rect(fq, 0, 1, 0, 0.12), E.G(pc('#2d5aa6'), pm));
        E.text(fq, '田中デンキ', { u: 0.07, v: 0.88, cw: 0.165, ch: 0.66, col: E.G(pc('#c4372f'), pm), bold: 0.15 });
        for (const u of [0.15, 0.5, 0.85]) { const a = lerp(0.05, len - 0.05, u); E.line(A(a, 3.36, 0.02), A(a, 3.5, 0.3), E.L(T.steelDark, pm, 0), w(E, pm, 0.02, 0.5, 2), { dry: 0 }); E.box(A(a - 0.07, 3.42, 0.36), A(a + 0.07, 3.5, 0.24), T.steelDark, {}); }
        // upstairs: its window (the curtains drawn), a flower box, the parapet's cap
        windowOn(E, A, 0.6, 2.4, 4.0, 5.2, 'tv-up', { dark: true, box: 0 });
        E.box(A(0.55, 3.82, 0.22), A(2.45, 4.0, 0), pc('#7f6a5e'), {});
        if (sc > 14) { const r = P.rng('rd/tvfl'); for (let k = 0; k < 14; k++) { const p = E.pt(A(0.65 + r() * 1.7, 4.02 + r() * 0.12, 0.12)); P.dab(g, p[0], p[1], sc * 0.09, sc * 0.06, 0, E.L(r() < 0.3 ? pc('#d9705e') : C.hedge, A(1.5, 4, 0.1), 0.2), { alpha: 0.9, seed: k }); } }
        E.box(A(-0.02, 6.38, 0.05), A(len + 0.02, 6.5, -0.2), C.cap, {});
        E.line(A(len - 0.12, 6.4, 0.06), A(len - 0.12, 0.05, 0.06), E.L(T.tin, pm, 0), w(E, pm, 0.055, 0.6, 6), { dry: 0 });
    }
    // what is inside the shop: the back wall's shelves of boxes, the counter with its till, a fan on a stand
    function tvInside(E, A, len) {
        const { g } = E, X = 3.0, pm = A(len / 2, 1.2, -X), sc = E.sc(pm), r = P.rng('rd/tvin');
        const q = qOf(E, A, -0.2, len + 0.2, 0, 2.35, -X);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.I(pc('#e6e1d5'), pm, 0.2), E.I(pc('#ddd6c8'), pm, 0), E.I(pc('#c9c1b3'), pm, -0.2)], { seed: 'rd/tvin', flat: sc < 20 });
        // shelves on the back wall, the boxes on them: rice cookers, radio-cassettes, fans
        for (const y of [0.6, 1.15, 1.7]) {
            E.box(A(-0.1, y - 0.03, -X + 0.42), A(len + 0.1, y, -X), pc('#b9b4aa'), { lit: E.I });
            for (let a = 0.05; a < len - 0.2; ) {
                const bw = 0.22 + r() * 0.3, bh = 0.18 + r() * 0.3, col = [pc('#e8e3d6'), pc('#c9d6e4'), pc('#e9c7a0'), pc('#d8584d'), pc('#9fb6cf'), T.white][Math.floor(r() * 6)];
                E.box(A(a, y, -X + 0.36), A(a + bw, y + bh, -X + 0.04), col, { lit: E.I });
                if (sc > 20) { const bq = qOf(E, A, a, a + bw, y, y + bh, -X + 0.361); poly(g, rect(bq, 0.12, 0.88, 0.55, 0.75), E.I(mix(col, T.deep, 0.5), pm, 0), 0.8); }
                a += bw + 0.04;
            }
        }
        // the counter on the right, its glass top, a till and a calendar on the wall behind
        E.box(A(2.5, 0, -1.6), A(len, 0.95, -2.2), pc('#9a8274'), { lit: E.I });
        E.box(A(2.7, 0.95, -1.75), A(3.05, 1.18, -2.05), pc('#5e6168'), { lit: E.I });
        const cq = qOf(E, A, 1.0, 1.45, 1.75, 2.25, -X + 0.002);
        poly(g, rect(cq, 0, 1, 0, 1), E.I(T.paper, pm, 0.3));
        poly(g, rect(cq, 0, 1, 0.55, 1), E.I(pc('#7fa3c9'), pm, 0.1));
        if (sc > 25) for (let k = 0; k < 20; k++) { const u = 0.1 + (k % 5) * 0.18, v = 0.1 + Math.floor(k / 5) * 0.11; poly(g, rect(cq, u, u + 0.08, v, v + 0.06), E.I(T.ink, pm, 0), 0.5); }
        // a fan on its stand by the door, turned to the street
        const fp = A(3.2, 0, -0.9), fc = A(3.2, 1.15, -0.9);
        E.line(fp, fc, E.I(T.steel, pm, 0), w(E, pm, 0.025, 0.6, 3), { dry: 0 });
        E.cyl(fp, 0.16, 0.14, 0.05, pc('#cfd8e0'), { lit: E.I });
        const [fx, fy] = E.pt(fc), fr = E.sc(fc) * 0.2;
        P.path(g, P.oval(fx, fy, fr * 0.55, fr, 16)); g.fillStyle = css(E.I(pc('#bfd3e6'), fc, 0), 0.6); g.fill();
        g.lineWidth = Math.max(0.6, fr * 0.06); g.strokeStyle = css(E.I(T.steel, fc, 0.3)); g.stroke();
    }
    // the rack in the window: its steel shelves and the cabinets (their screens are dark here: TVS live)
    function tvRack(E, A) {
        const { g } = E, d = TV.d, pm = A(1.3, 1.2, d), sc = E.sc(pm);
        // a black cloth over the low stage, the rack's uprights and shelves
        E.box(A(0.12, 0.3, d + 0.05), A(2.62, 0.47, d - 0.5), pc('#3e3a44'), {});
        for (const a of [0.15, 2.58]) E.line(A(a, 0.47, d + 0.01), A(a, 2.12, d + 0.01), E.L(T.steel, pm, 0.2), w(E, pm, 0.03, 0.6, 4), { dry: 0 });
        for (const y of [1.1, 1.6, 2.1]) E.box(A(0.12, y - 0.025, d + 0.04), A(2.62, y, d - 0.5), pc('#aeb3b8'), {});
        for (const t of TVS) {
            const [a0, a1, y0, y1] = t.cab, col = t.kind === 'wood' ? pc('#8a6a55') : t.kind === 'black' ? pc('#3c3a40') : pc('#b9bcc2');
            E.box(A(a0, y0, d), A(a1, y1, d - 0.42), col, {});
            const q = qOf(E, A, a0, a1, y0, y1, d + 0.002);
            if (t.kind === 'wood' && sc > 14) {   // the woodgrain, the speaker's cloth on the right, the knobs
                const r = P.rng('rd/wg' + t.i);
                for (let k = 0; k < 8; k++) { const v = r(); rule(g, q(0, v), q(1, v + (r() - 0.5) * 0.05), E.L(mix(col, T.deep, 0.35), pm, -0.2), 0.7, { alpha: 0.4, dry: 0.5, seed: k }); }
                poly(g, rect(q, 0.76, 0.95, 0.12, 0.88), E.L(pc('#5b4a44'), pm, -0.2));
                if (sc > 30) for (let v = 0.18; v < 0.85; v += 0.07) rule(g, q(0.77, v), q(0.94, v), E.L(pc('#7a6658'), pm, 0), 0.6, { alpha: 0.6 });
                for (const v of [0.78, 0.6]) { const p = q(0.855, v); P.dab(g, p[0], p[1], sc * 0.045, sc * 0.045, 0, E.L(pc('#c9c6c0'), pm, 0.4), { seed: v * 10 }); }
            } else if (sc > 14) {   // a plastic set: the bezel round the screen, a row of buttons under it, the mark
                poly(g, rect(q, 0.08, 0.92, 0.04, 0.13), E.L(mix(col, T.deep, 0.25), pm, -0.1));
                for (let k = 0; k < 5; k++) { const p = q(0.55 + k * 0.07, 0.085); P.dab(g, p[0], p[1], sc * 0.018, sc * 0.012, 0, E.L(pc('#d8dde2'), pm, 0.4), { seed: k }); }
                const p = q(0.2, 0.085); P.dab(g, p[0], p[1], sc * 0.012, sc * 0.012, 0, pc('#ff6a50'), { seed: 'pw' });
                poly(g, rect(q, 0.4, 0.6, 0.94, 0.97), E.L(pc('#e8e8e8'), pm, 0.4), 0.8);
            }
            // the screen, off: dark green-grey glass (TVS draws over it)
            const sq = qOf(E, A, t.scr[0], t.scr[1], t.scr[2], t.scr[3], d + 0.003);
            poly(g, rect(sq, -0.03, 1.03, -0.04, 1.04), E.L(mix(col, T.deep, 0.45), pm, -0.3));
            poly(g, rect(sq, 0, 1, 0, 1), E.L(pc('#3d4a48'), pm, 0));
            // a price card on its top
            if (sc > 18) { const pq = qOf(E, A, a0 + 0.05, a0 + 0.2, y1, y1 + 0.09, d - 0.05); poly(g, rect(pq, 0, 1, 0, 1), E.L(T.paper, pm, 0.4)); E.text(pq, ['29800', '19800', '39800', '14800'][t.i % 4], { u: 0.06, v: 0.8, cw: 0.17, ch: 0.5, col: E.L(pc('#c4372f'), pm, 0), min: 1.2 }); }
        }
        // radio-cassettes on the top shelf, their two speakers each
        for (const [a, col] of [[0.35, pc('#2f2f35')], [1.25, pc('#b9bcc2')], [1.95, pc('#c84a3e')]]) {
            E.box(A(a, 2.1, d - 0.05), A(a + 0.5, 2.27, d - 0.25), col, {});
            if (sc > 20) for (const u of [0.2, 0.8]) { const p = E.pt(A(a + 0.5 * u, 2.185, d - 0.049)); P.dab(g, p[0], p[1], sc * 0.11, sc * 0.11, 0, E.L(T.deep, pm, -0.4), { seed: a + u }); P.dab(g, p[0], p[1], sc * 0.04, sc * 0.04, 0, E.L(T.steel, pm, 0.3), { seed: a + u + 1 }); }
        }
    }
    // The screens, drawn live (on twos, at the rack's depth): each on its channel; on bar 37's
    // downbeat every one goes to snow at once (a white flash for a drawing, then the noise)
    const SNOW = [];
    function snowCanvas(i) {
        if (SNOW[i]) return SNOW[i];
        const cv = document.createElement('canvas'); cv.width = 72; cv.height = 54;
        const cg = cv.getContext('2d'), im = cg.createImageData(72, 54), r = P.rng('snow' + i);
        for (let k = 0; k < 72 * 54; k++) { const row = Math.floor(k / 72), v = Math.floor(40 + 215 * Math.pow(r(), 1.6) * (0.85 + 0.15 * Math.sin(row * 0.9 + i))); im.data[k * 4] = v; im.data[k * 4 + 1] = v; im.data[k * 4 + 2] = Math.min(255, v + 8); im.data[k * 4 + 3] = 255; }
        cg.putImageData(im, 0, 0);
        return (SNOW[i] = cv);
    }
    function screens(g, c, t) {
        const tt = twos(t), n = Math.floor(tt * 12 + 1e-6), A = faceOf(1, HALF, TV.z0), snow = tt >= B(37) - 1e-6, flash = snow && tt < B(37) + 1 / 12 + 1e-6;
        for (const s of TVS) {
            const [a0, a1, y0, y1] = s.scr, d = TV.d + 0.006;
            const o = c.pt(A(a0, y1, d)), ex = c.pt(A(a1, y1, d)), ey = c.pt(A(a0, y0, d));
            const ux = [ex[0] - o[0], ex[1] - o[1]], vy = [ey[0] - o[0], ey[1] - o[1]];
            if (Math.max(o[0], ex[0]) < -20 || Math.min(o[0], ex[0]) > W + 20) continue;
            g.save();
            g.transform(ux[0], ux[1], vy[0], vy[1], o[0], o[1]);
            const rr = 0.09;
            g.beginPath(); g.moveTo(rr, 0); g.lineTo(1 - rr, 0); g.quadraticCurveTo(1, 0, 1, rr * 1.3); g.lineTo(1, 1 - rr * 1.3); g.quadraticCurveTo(1, 1, 1 - rr, 1); g.lineTo(rr, 1); g.quadraticCurveTo(0, 1, 0, 1 - rr * 1.3); g.lineTo(0, rr * 1.3); g.quadraticCurveTo(0, 0, rr, 0); g.closePath();
            g.clip();
            if (flash) { g.fillStyle = '#f4f8ff'; g.fillRect(0, 0, 1, 1); }
            else if (snow) { g.imageSmoothingEnabled = false; g.drawImage(snowCanvas((n + s.i * 5) % 8), 0, 0, 1, 1); g.imageSmoothingEnabled = true; g.fillStyle = 'rgba(190,205,230,0.12)'; g.fillRect(0, 0, 1, 1); }
            else CHANNELS[s.ch](g, n + s.i * 3, s.i);
            // the tube: scanlines, its corners darker, the glass's highlight
            const px = Math.hypot(...vy);
            if (px > 18) { g.fillStyle = 'rgba(0,0,0,0.16)'; for (let y = 0; y < 1; y += 2.2 / px) g.fillRect(0, y, 1, 0.9 / px); }
            const vg = g.createRadialGradient(0.5, 0.5, 0.2, 0.5, 0.5, 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,20,30,0.5)'); g.fillStyle = vg; g.fillRect(0, 0, 1, 1);
            g.fillStyle = 'rgba(255,255,255,0.13)'; g.beginPath(); g.moveTo(0.05, 0.05); g.lineTo(0.55, 0.05); g.lineTo(0.2, 0.45); g.lineTo(0.05, 0.4); g.fill();
            g.restore();
        }
        // their light on the glass and the pavement before the window
        const m = c.pt(A(1.35, 1.25, 0)), sc = c.F / c.depth(A(1.35, 1.25, 0));
        P.glow(g, m[0], m[1], sc * 1.6, sc * 0.9, snow ? pc('#dfe8ff') : pc('#bcd4ff'), snow ? 0.22 : 0.14, 'screen');
    }
    // figures in a screen's unit square (P.letter's strokes, so they need no font)
    const digits = (g, str, x, y, cw, ch, col, lw) => P.letter(g, str, { o: [x, y], u: [cw, 0], v: [0, ch] }, { col, w: lw, jitter: 0.01 });
    // the channels, drawn in the screen's unit square (u right, v down); k: the drawing's number
    const CHANNELS = {
        // the weather: the sea, islands of our own, the isobars, a sun, a cloud with its rain, the temperature
        weather(g, k, i) {
            const sea = g.createLinearGradient(0, 0, 0, 1); sea.addColorStop(0, '#3d6fc0'); sea.addColorStop(1, '#2b56a3'); g.fillStyle = sea; g.fillRect(0, 0, 1, 1);
            g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.012;
            for (const r0 of [0.18, 0.3, 0.42]) { g.beginPath(); g.ellipse(0.22, 0.75, r0 * 1.3, r0, -0.4, 0, Math.PI * 2); g.stroke(); }
            g.fillStyle = '#76b86c';
            for (const [x, y, a, b, rot] of [[0.62, 0.3, 0.2, 0.07, -0.7], [0.48, 0.52, 0.17, 0.06, -0.4], [0.33, 0.66, 0.1, 0.05, -0.2], [0.78, 0.13, 0.08, 0.06, -0.3]]) { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, Math.PI * 2); g.fill(); }
            const blink = (k >> 2) % 2;
            g.fillStyle = '#ffb347'; g.beginPath(); g.arc(0.6, 0.32, 0.07, 0, Math.PI * 2); g.fill();
            if (blink) { g.strokeStyle = '#ffd27a'; g.lineWidth = 0.02; for (let a = 0; a < 6.28; a += 0.785) { g.beginPath(); g.moveTo(0.6 + Math.cos(a) * 0.09, 0.32 + Math.sin(a) * 0.09); g.lineTo(0.6 + Math.cos(a) * 0.12, 0.32 + Math.sin(a) * 0.12); g.stroke(); } }
            g.fillStyle = '#f2f4f8'; for (const [x, y, r] of [[0.4, 0.55, 0.06], [0.46, 0.52, 0.075], [0.52, 0.56, 0.055]]) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
            g.strokeStyle = '#9fd0ff'; g.lineWidth = 0.014; for (const x of [0.41, 0.46, 0.51]) { g.beginPath(); g.moveTo(x, 0.62 + 0.02 * blink); g.lineTo(x - 0.02, 0.68 + 0.02 * blink); g.stroke(); }
            g.fillStyle = '#ffe14a'; g.fillRect(0.74, 0.72, 0.2, 0.18); digits(g, '24', 0.76, 0.74, 0.07, 0.13, '#c4372f', 0.022);
            g.fillStyle = '#1d3c78'; g.fillRect(0, 0, 1, 0.12); g.fillStyle = '#ffffff'; g.fillRect(0.05, 0.04, 0.3, 0.04);
        },
        // the night game, from behind the pitcher: the stripes of the outfield, the diamond, the score in its corner
        ball(g, k, i) {
            g.fillStyle = '#3f9a55'; g.fillRect(0, 0, 1, 1);
            g.fillStyle = '#4aa860'; for (let x = 0; x < 1; x += 0.2) g.fillRect(x, 0, 0.1, 1);
            g.fillStyle = '#c69468'; g.beginPath(); g.moveTo(0.5, 0.3); g.lineTo(0.9, 0.62); g.lineTo(0.5, 1.05); g.lineTo(0.1, 0.62); g.closePath(); g.fill();
            g.fillStyle = '#3f9a55'; g.beginPath(); g.moveTo(0.5, 0.42); g.lineTo(0.75, 0.62); g.lineTo(0.5, 0.86); g.lineTo(0.25, 0.62); g.closePath(); g.fill();
            g.fillStyle = '#d4a275'; g.beginPath(); g.ellipse(0.5, 0.62, 0.07, 0.04, 0, 0, 6.28); g.fill();
            g.fillStyle = '#ffffff'; for (const [x, y] of [[0.5, 0.33], [0.86, 0.62], [0.14, 0.62], [0.5, 0.97]]) g.fillRect(x - 0.015, y - 0.01, 0.03, 0.02);
            const wind = (k >> 3) % 2;   // the pitcher: set, then his leg up
            g.fillStyle = '#f4f4f4'; g.fillRect(0.485, 0.5, 0.03, 0.08); g.beginPath(); g.arc(0.5, 0.485, 0.018, 0, 6.28); g.fill();
            if (wind) { g.fillRect(0.51, 0.54, 0.04, 0.015); g.fillRect(0.46, 0.5, 0.03, 0.012); }
            g.fillStyle = '#9aa3b3'; g.fillRect(0.47, 0.88, 0.025, 0.06); g.fillStyle = '#2b2b33'; g.fillRect(0.5, 0.9, 0.03, 0.05);
            g.fillStyle = 'rgba(12,14,30,0.85)'; g.fillRect(0.03, 0.04, 0.36, 0.2);
            digits(g, '3', 0.23, 0.065, 0.05, 0.07, '#ffe14a', 0.016); digits(g, '1', 0.23, 0.155, 0.05, 0.07, '#ffe14a', 0.016);
            g.fillStyle = '#ffffff'; g.fillRect(0.06, 0.075, 0.12, 0.04); g.fillRect(0.06, 0.165, 0.12, 0.04);
            for (let j = 0; j < 3; j++) { g.fillStyle = j < 2 ? '#5fe07a' : '#555'; g.beginPath(); g.arc(0.31 + j * 0.0, 0.08 + j * 0.05, 0.012, 0, 6.28); g.fill(); }
        },
        // our own cartoon cat: a round orange tabby in a blue scarf, waving, on a dotted pink ground
        cat(g, k, i) {
            g.fillStyle = '#ffe3ea'; g.fillRect(0, 0, 1, 1);
            g.fillStyle = '#ffc2cf'; for (let y = 0.05; y < 1; y += 0.15) for (let x = ((y * 20) % 2 ? 0.08 : 0.15); x < 1; x += 0.15) { g.beginPath(); g.arc(x, y, 0.025, 0, 6.28); g.fill(); }
            const bob = ((k >> 1) % 2) * 0.025, wave = (k >> 2) % 2;
            g.save(); g.translate(0.5, 0.58 + bob);
            g.fillStyle = '#f39a3c'; g.strokeStyle = '#4a2a1e'; g.lineWidth = 0.018;
            g.beginPath(); g.ellipse(0, 0.32, 0.26, 0.2, 0, 0, 6.28); g.fill(); g.stroke();   // its body
            g.save(); g.rotate(wave ? -0.5 : -0.1); g.beginPath(); g.ellipse(0.27, 0.12, 0.06, 0.13, 0.4, 0, 6.28); g.fill(); g.stroke(); g.restore();   // the paw it waves
            for (const m of [-1, 1]) { g.beginPath(); g.moveTo(m * 0.12, -0.2); g.lineTo(m * 0.3, -0.36); g.lineTo(m * 0.29, -0.1); g.closePath(); g.fill(); g.stroke(); }
            g.beginPath(); g.ellipse(0, -0.03, 0.31, 0.25, 0, 0, 6.28); g.fill(); g.stroke();   // its head
            g.fillStyle = '#c96a22'; for (const x of [-0.06, 0, 0.06]) { g.beginPath(); g.moveTo(x - 0.02, -0.27); g.lineTo(x + 0.02, -0.27); g.lineTo(x, -0.16); g.fill(); }
            g.fillStyle = '#fff6ea'; g.beginPath(); g.ellipse(0, 0.08, 0.15, 0.1, 0, 0, 6.28); g.fill();
            g.fillStyle = '#2a1a16'; for (const m of [-1, 1]) { g.beginPath(); g.ellipse(m * 0.11, -0.05, 0.045, 0.065, 0, 0, 6.28); g.fill(); }
            g.fillStyle = '#ffffff'; for (const m of [-1, 1]) { g.beginPath(); g.arc(m * 0.11 + 0.015, -0.08, 0.017, 0, 6.28); g.fill(); }
            g.fillStyle = '#e8687a'; g.beginPath(); g.moveTo(-0.025, 0.03); g.lineTo(0.025, 0.03); g.lineTo(0, 0.06); g.fill();
            g.strokeStyle = '#4a2a1e'; g.lineWidth = 0.01; for (const m of [-1, 1]) for (const dy of [0.06, 0.1]) { g.beginPath(); g.moveTo(m * 0.13, dy); g.lineTo(m * 0.3, dy + (dy - 0.08) * 1.5); g.stroke(); }
            g.fillStyle = '#3f74c9'; g.fillRect(-0.24, 0.18, 0.48, 0.07);
            g.restore();
        },
        // the test card: bars, the reversed strip, the black and white blocks
        test(g, k, i) {
            const top = ['#c0c0c0', '#c0c000', '#00c0c0', '#00c000', '#c000c0', '#c00000', '#0000c0'], mid = ['#0000c0', '#131313', '#c000c0', '#131313', '#00c0c0', '#131313', '#c0c0c0'];
            for (let j = 0; j < 7; j++) { g.fillStyle = top[j]; g.fillRect(j / 7, 0, 1 / 7 + 0.002, 0.67); g.fillStyle = mid[j]; g.fillRect(j / 7, 0.67, 1 / 7 + 0.002, 0.08); }
            for (const [x0, x1, col] of [[0, 0.18, '#00214c'], [0.18, 0.36, '#ffffff'], [0.36, 0.54, '#32006a'], [0.54, 1, '#131313']]) { g.fillStyle = col; g.fillRect(x0, 0.75, x1 - x0 + 0.002, 0.25); }
        },
    };

    // ------------------------------------------------------------------ the vacant lot
    // For sale: weeds (goldenrod and grasses), a rope fence on stakes, the agent's board; at its
    // corner on the road a telephone box and a drinks machine, both lit; behind it the allotments
    // (rows of cabbages and leeks, a cucumber frame, a tin shed), so over it the sky and the light show.
    function vacant(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, A = faceOf(s, HALF, z0);
        // the telephone box and the drinks machine at the corner
        E.put(A(0.7, 1.1, -0.1), () => phoneBox(E, A, 0.22, 1.05, -0.08), 0, [[s * (HALF + 0.05), 0, z0 - 1.15], [s * (HALF + 1.0), 2.4, z0 - 0.15]]);
        E.put(A(1.65, 0.9, -0.18), () => vending(E, A, 1.18, 2.12, -0.18), 0, [[s * (HALF + 0.15), 0, z0 - 2.2], [s * (HALF + 0.95), 2.0, z0 - 1.1]]);
        // the rope fence along the line, on its stakes
        E.put(A(4, 0.4, -0.05), () => {
            const pm = A(4, 0.4), sc = E.sc(pm), stakes = [2.35, 3.6, 4.85, len - 0.1];
            for (const a of stakes) { E.box(A(a - 0.03, 0, -0.03), A(a + 0.03, 0.72, -0.09), C.woodPale, {}); }
            for (let i = 0; i < stakes.length - 1; i++) {
                const a0 = stakes[i], a1 = stakes[i + 1], pts = [];
                for (let k = 0; k <= 10; k++) { const u = k / 10; pts.push(E.pt(A(lerp(a0, a1, u), 0.6 - 0.1 * Math.sin(u * Math.PI), -0.06))); }
                if (E.c.depth(A(a0, 0.6, -0.06)) < 0.3 || E.c.depth(A(a1, 0.6, -0.06)) < 0.3) continue;
                P.stroke(E.g, pts, clamp(sc * 0.02, 0.8, 3), E.L(pc('#e8c43a'), pm, 0.2), { t0: 1, t1: 1 });
                if (sc > 20) for (let k = 0; k < 10; k += 2) rule(E.g, pts[k], pts[k + 1], E.L(T.ink, pm, 0), clamp(sc * 0.02, 0.8, 3), { dry: 0, alpha: 0.85 });
            }
        }, 0, [[s * (HALF - 0.1), 0, z1], [s * (HALF + 0.1), 0.8, z0 - 2.2]]);
        // the agent's board, on two posts, set back a little
        E.put(A(4.3, 1.1, -0.7), () => {
            const pm = A(4.3, 1.1, -0.7), sc = E.sc(pm);
            for (const a of [3.85, 4.75]) E.box(A(a - 0.03, 0, -0.66), A(a + 0.03, 0.75, -0.72), C.woodDark, {});
            E.box(A(3.7, 0.72, -0.64), A(4.9, 1.55, -0.68), T.white, {});
            const q = qOf(E, A, 3.7, 4.9, 0.72, 1.55, -0.639);
            poly(E.g, rect(q, 0, 1, 0.82, 1), E.L(pc('#c8473d'), pm, 0.1));
            E.text(q, '売', { u: 0.06, v: 0.78, cw: 0.24, ch: 0.38, col: E.L(pc('#c8473d'), pm, 0), bold: 0.16 });
            E.text(q, 'ヤマダ', { u: 0.38, v: 0.7, cw: 0.15, ch: 0.2, col: E.L(T.ink, pm, 0), bold: 0.13 });
            E.text(q, '33ー0612', { u: 0.06, v: 0.3, cw: 0.105, ch: 0.18, col: E.L(T.ink, pm, 0), bold: 0.13 });
            if (sc > 16) for (let k = 0; k < 5; k++) E.line(A(3.72 + k * 0.28, 1.54, -0.639), A(3.72 + k * 0.28 + 0.05, 1.1 + 0.1 * Math.sin(k * 3), -0.639), E.L(T.rust, pm, 0), clamp(sc * 0.02, 0.6, 3), { alpha: 0.2, dry: 0.5 });
        }, 0, [[s * (HALF + 0.5), 0, z0 - 5], [s * (HALF + 0.9), 1.7, z0 - 3.6]]);
        // the weeds, in bands across the lot (each at its own depth)
        for (const [x0, x1, k] of [[HALF + 0.2, HALF + 1.6, 0], [HALF + 1.6, HALF + 3.6, 1], [HALF + 3.6, HALF + 6, 2], [HALF + 6, 12, 3]]) {
            E.put([s * x0, 0.5, (z0 + z1) / 2], () => weeds(E, s, x0, x1, z0 - (k ? 0.1 : 2.3), z1 + 0.1, 'v' + k, k === 3 ? 0.9 : 1.15), 0, [[s * x0, 0, z1], [s * x1, 1.6, z0]]);
        }
        // the back: a low wire fence, then the allotments
        E.put([s * 12, 0.5, (z0 + z1) / 2], () => {
            const pm = [s * 12, 0.5, (z0 + z1) / 2];
            for (let z = z0; z >= z1 - 0.01; z -= 1.5) E.line([s * 12, 0, z], [s * 12, 0.95, z], E.L(T.steelDark, pm, 0), w(E, pm, 0.03, 0.5, 3), { dry: 0 });
            for (const y of [0.35, 0.65, 0.92]) E.line([s * 12, y, z0], [s * 12, y, z1], E.L(T.steel, pm, 0.2), w(E, pm, 0.01, 0.4, 1.4), { dry: 0, alpha: 0.8 });
        }, 0, [[s * 11.9, 0, z1], [s * 12.1, 1, z0]]);
        allotments(E, s, z0 + 0.6, z1 - 0.8);
    }
    // weeds over a patch: goldenrod in flower over a mat of grasses, foxtails, a few dry stalks
    function weeds(E, s, x0, x1, z0, z1, seed, ht = 1.1) {
        const { g } = E, r = P.rng('rd/wd' + seed), pm = [s * (x0 + x1) / 2, 0.4, (z0 + z1) / 2], sc = E.sc(pm);
        const n = Math.round((z0 - z1) * (x1 - x0) * (sc > 40 ? 9 : 5));
        const base = [];
        for (let i = 0; i <= 14; i++) { const z = lerp(z0, z1, i / 14); base.push(E.pt([s * x0, 0.25 + 0.2 * r(), z])); }
        base.push(E.pt([s * x0, 0, z1]), E.pt([s * x0, 0, z0]));
        area(g, base, E.L(C.weedDark, pm, -0.1), { seed: 'rd/wb' + seed, wob: 1, drift: 0.05 });
        const list = [];
        for (let k = 0; k < n; k++) list.push([lerp(x0, x1, r()), lerp(z0, z1, r()), r(), r(), r(), r()]);
        list.sort((a, b) => E.c.depth([s * b[0], 0, b[1]]) - E.c.depth([s * a[0], 0, a[1]]));
        for (const [x, z, a, b, c2, d2] of list) {
            const p0 = [s * x, 0, z], kind = a < 0.22 ? 'gold' : a < 0.4 ? 'fox' : a < 0.48 ? 'dry' : 'grass', h = (kind === 'gold' ? 0.8 + 0.5 * b : kind === 'fox' ? 0.5 + 0.3 * b : 0.25 + 0.4 * b) * ht;
            const lean = (c2 - 0.5) * 0.3, top = [s * x, h, z + lean], ss = E.sc(p0), pts = [E.pt(p0), E.pt([s * x, h * 0.55, z + lean * 0.4]), E.pt(top)];
            if (kind === 'grass') { for (let j = 0; j < 3; j++) { const zz = z + (j - 1) * 0.06; P.stroke(g, [E.pt([s * x, 0, zz]), E.pt([s * x, h * 0.6, zz + (j - 1) * 0.1]), E.pt([s * x, h * (0.8 + 0.2 * d2), zz + (j - 1) * 0.22 + lean])], clamp(ss * 0.03, 0.6, 5), E.L(d2 < 0.5 ? C.weed : C.weedDark, p0, 0.2 + 0.3 * j / 3), { t0: 1, t1: 0.1 }); } continue; }
            P.stroke(g, pts, clamp(ss * 0.018, 0.5, 4), E.L(kind === 'dry' ? C.weedDry : C.weedDark, p0, 0), { t0: 1, t1: 0.4 });
            if (kind === 'gold') {
                // its leaves up the stem, its plume of yellow flowers, bent at the top
                for (let j = 1; j < 5; j++) { const p = E.pt([s * x, h * j / 6, z + lean * j / 6]); P.dab(g, p[0] + (j % 2 ? 1 : -1) * ss * 0.04, p[1], ss * 0.09, ss * 0.025, (j % 2 ? -0.5 : 0.5), E.L(C.weed, p0, 0.1), { alpha: 0.9, seed: x * 100 + j }); }
                for (let j = 0; j < 7; j++) { const u = 0.72 + j * 0.045, p = E.pt([s * x, h * u, z + lean * u + (j % 2 ? 0.04 : -0.04)]); P.dab(g, p[0], p[1], ss * 0.07, ss * 0.045, 0.5, E.L(j > 4 ? pc('#f3d36a') : pc('#d9b64a'), p0, 0.5), { alpha: 0.95, seed: x * 50 + j }); }
            } else if (kind === 'fox') { const p = pts[2], p2 = E.pt([s * x, h * 0.85, z + lean * 0.85]); P.stroke(g, [p2, p], clamp(ss * 0.05, 0.8, 7), E.L(C.weedDry, p0, 0.5), { t0: 0.6, t1: 0.3 }); }
        }
    }
    // the allotments behind the lot: furrows (in the ground), rows of crops each at its own depth,
    // a cucumber frame of bamboo, a tin shed with a blue drum, a persimmon at the back
    function allotments(E, s, z0, z1) {
        const rows = [[13.4, 'cabbage'], [15.0, 'leek'], [16.8, 'frame'], [18.6, 'cabbage'], [20.2, 'leek'], [22.0, 'aubergine']];
        for (const [x, kind] of rows) E.put([s * x, 0.4, (z0 + z1) / 2], () => cropRow(E, s, x, z0, z1, kind), 0, [[s * (x - 0.4), 0, z1], [s * (x + 0.4), 2.2, z0]]);
        // the shed
        bldg(E, { s, xf: 23.5, xb: 25.6, za: -14.0, zb: -16.4, h: 2.1, wall: pc('#a9b4b8'), seed: 'ashed', roof: { rise: 0.35, col: pc('#8d9aa3'), over: 0.2 }, endWin: false,
            front: (A, len) => { const pm = A(1.2, 1), sc = E.sc(pm), q = qOf(E, A, 0, len, 0, 2.1, 0.002); if (sc > 12) for (let u = 0.04; u < 1; u += 0.05) rule(E.g, q(u, 0), q(u, 1), E.L(mix(pc('#a9b4b8'), T.deep, 0.3), pm, -0.2), 0.8, { alpha: 0.5 }); E.box(A(0.7, 0, 0.01), A(1.6, 1.8, 0), pc('#8e979c'), {}); for (let k = 0; k < 4; k++) E.line(A(0.2 + k * 0.6, 2.05, 0.003), A(0.25 + k * 0.6, 0.8 + k * 0.2, 0.003), E.L(T.rust, pm, 0), w(E, pm, 0.04, 0.6, 4), { alpha: 0.4, dry: 0.4 }); } });
        E.put([s * 23.0, 0.45, -16.9], () => E.cyl([s * 23.0, 0, -16.9], 0.29, 0.29, 0.88, pc('#3f76c4'), { top: pc('#2f5a9a') }), 0, [[s * 22.6, 0, -17.3], [s * 23.4, 1, -16.5]]);
        // the persimmon, its fruit
        E.put([s * 25.5, 2.5, -12.4], () => {
            const p = [s * 25.5, 0, -12.4], r = P.rng('rd/kaki'), sc = E.sc(p);
            E.stroke3([p, [s * 25.4, 1.4, -12.3], [s * 25.6, 2.6, -12.6]], clamp(sc * 0.18, 1, 14), E.L(C.bark, p, -0.2), { t0: 1, t1: 0.5 });
            for (const [k, col] of [[1, C.pineDark], [0.8, C.pine], [0.55, C.hedgeLit]]) for (let i = 0; i < 40; i++) { const a = r() * 6.28, rr = Math.sqrt(r()) * k, q = E.pt([s * 25.5, 3.1 + Math.sin(a) * rr * 1.2, -12.4 + Math.cos(a) * rr * 1.9]); P.dab(E.g, q[0], q[1], sc * 0.3, sc * 0.18, r(), E.L(col, p, 0.2), { alpha: 0.9, seed: i }); }
            for (let i = 0; i < 12; i++) { const a = r() * 6.28, rr = 0.3 + r() * 0.7, q = E.pt([s * 25.4, 3.0 + Math.sin(a) * rr, -12.4 + Math.cos(a) * rr * 1.6]); P.dab(E.g, q[0], q[1], sc * 0.09, sc * 0.09, 0, E.L(pc('#f08a3c'), p, 0.3), { seed: i + 99 }); }
        }, 0, [[s * 24, 0, -15], [s * 27, 4.6, -10]]);
    }
    function cropRow(E, s, x, z0, z1, kind) {
        const { g } = E, r = P.rng('rd/crop' + x), pm = [s * x, 0.3, (z0 + z1) / 2], sc = E.sc(pm);
        if (kind === 'frame') {
            // bamboo poles crossed in an A along the row, a pole along their tops, the vines on the net
            for (let z = z0; z >= z1; z -= 0.9) { for (const m of [-1, 1]) E.line([s * (x + m * 0.35), 0, z], [s * (x - m * 0.08), 1.9, z], E.L(pc('#c9b27a'), pm, 0.2), w(E, pm, 0.025, 0.6, 3), { dry: 0 }); }
            E.line([s * x, 1.82, z0], [s * x, 1.82, z1], E.L(pc('#c9b27a'), pm, 0.2), w(E, pm, 0.025, 0.6, 3), { dry: 0 });
            const n = Math.round((z0 - z1) * 22);
            for (let k = 0; k < n; k++) { const z = lerp(z0, z1, r()), y = 0.2 + r() * 1.55, p = E.pt([s * (x - 0.3 + 0.3 * y / 1.9), y, z]); P.dab(g, p[0], p[1], sc * (0.1 + 0.06 * r()), sc * (0.08 + 0.05 * r()), r() * 3, E.L(r() < 0.3 ? C.hedgeLit : C.hedge, pm, 0.2 + y / 4), { alpha: 0.9, seed: k }); if (r() < 0.06) P.dab(g, p[0], p[1] + sc * 0.08, sc * 0.03, sc * 0.12, 0, E.L(C.pineDark, pm, 0), { seed: k + 500 }); }
            return;
        }
        for (let z = z0 - 0.2; z > z1 + 0.2; z -= kind === 'leek' ? 0.12 : 0.45) {
            const p = [s * (x + (r() - 0.5) * 0.1), 0, z], q = E.pt(p), ss = E.sc(p);
            if (kind === 'cabbage') { for (const [k, col, dy] of [[1, C.hedgeDark, 0], [0.75, pc('#8fb38a'), -0.05], [0.45, pc('#b8d0a0'), -0.09]]) P.dab(g, q[0], q[1] - ss * (0.14 + dy), ss * 0.42 * k, ss * 0.26 * k, 0, E.L(col, p, 0.3), { alpha: 0.95, seed: z * 10 + k }); }
            else if (kind === 'leek') { for (let j = 0; j < 3; j++) P.stroke(g, [q, E.pt([p[0], 0.35, z + (j - 1) * 0.05]), E.pt([p[0], 0.6 + 0.15 * r(), z + (j - 1) * 0.12])], clamp(ss * 0.035, 0.6, 5), E.L(j ? C.weed : pc('#e3eadb'), p, 0.3), { t0: 1, t1: 0.3 }); }
            else { E.line(p, [p[0], 0.75, z], E.L(pc('#c9b27a'), p, 0.2), clamp(ss * 0.015, 0.5, 2), { dry: 0 }); for (let j = 0; j < 5; j++) { const pp = E.pt([p[0], 0.2 + j * 0.12, z + (j % 2 ? 0.1 : -0.1)]); P.dab(g, pp[0], pp[1], ss * 0.16, ss * 0.09, (j % 2 ? 0.4 : -0.4), E.L(C.hedgeDark, p, 0.2), { alpha: 0.9, seed: z * 30 + j }); } const f = E.pt([p[0], 0.3, z + 0.08]); P.dab(g, f[0], f[1], ss * 0.06, ss * 0.12, 0.3, E.L(pc('#5b3c6e'), p, 0.4), { seed: z * 7 }); }
        }
    }
    // The telephone box: a cream frame round four panes of glass, the light in its roof, the band
    // with the handset's sign, inside on its shelf the green telephone and the directory under it
    function phoneBox(E, A, a0, a1, d) {
        const { g } = E, d1 = d - (a1 - a0), pm = A((a0 + a1) / 2, 1.2, d), sc = E.sc(pm), H2 = 2.22, cream = pc('#ece4cf');
        const glass = (q) => { poly(g, rect(q, 0, 1, 0.04, 0.92), mix(E.L(pc('#a8c4c8'), pm, 0.3), C.tube, 0.35), 0.38); };
        // the back panes and the far side first (seen through the front), then the phone, then the near panes
        const faces = [['back', (u, v) => E.pt(A(lerp(a0, a1, u), lerp(0, H2, v), d1))], ['near', (u, v) => E.pt(A(a0, lerp(0, H2, v), lerp(d, d1, u)))], ['far', (u, v) => E.pt(A(a1, lerp(0, H2, v), lerp(d1, d, u)))]];
        E.fill([A(a0, 0.02, d), A(a1, 0.02, d), A(a1, 0.02, d1), A(a0, 0.02, d1)], E.G(mix(cream, C.tube, 0.4), pm), 0.9);
        for (const [, f] of faces) glass(E.lr(f));
        // the shelf, the telephone (green, its handset on its cradle), the directory hung under it
        E.box(A(a0 + 0.08, 1.0, d1 + 0.32), A(a1 - 0.08, 1.04, d1 + 0.02), cream, { lit: (c, p, k) => E.G(c, p) });
        E.box(A(a0 + 0.2, 1.04, d1 + 0.28), A(a1 - 0.2, 1.38, d1 + 0.06), C.phone, { lit: (c, p, k) => mix(E.G(c, p), C.tube, 0.1) });
        if (sc > 14) {
            const hq = qOf(E, A, a0 + 0.22, a1 - 0.22, 1.38, 1.46, d1 + 0.18);
            poly(g, rect(hq, 0, 1, 0, 1), E.G(mix(C.phone, T.deep, 0.2), pm));
            const kq = qOf(E, A, a0 + 0.2, a1 - 0.2, 1.04, 1.38, d1 + 0.281);
            for (let k = 0; k < 12; k++) { const p = kq(0.3 + (k % 3) * 0.18, 0.2 + Math.floor(k / 3) * 0.13); P.dab(g, p[0], p[1], sc * 0.018, sc * 0.014, 0, E.G(T.white, pm), { seed: k }); }
            poly(g, rect(kq, 0.75, 0.92, 0.55, 0.85), E.G(pc('#2f6b3e'), pm));
            E.box(A(a0 + 0.25, 0.7, d1 + 0.12), A(a1 - 0.25, 0.95, d1 + 0.04), pc('#e3c54b'), { lit: (c, p) => E.G(c, p) });
        }
        // the frame: corner posts, the roof with its light and the band, the door's handle
        const post = (a, dd) => E.box(A(a - 0.03, 0, dd + 0.03), A(a + 0.03, H2, dd - 0.03), cream, {});
        post(a1, d1); post(a0, d1);
        for (const [, f] of faces) { const q = E.lr(f); for (const v of [0.04, 0.46, 0.92]) rule(g, q(0, v), q(1, v), E.L(cream, pm, 0.1), w(E, pm, 0.035, 0.6, 4), { dry: 0 }); }
        glass(qOf(E, A, a0, a1, 0, H2, d));
        const fq = qOf(E, A, a0, a1, 0, H2, d);
        for (const v of [0.04, 0.46, 0.92]) rule(g, fq(0, v), fq(1, v), E.L(cream, pm, 0.2), w(E, pm, 0.035, 0.6, 4), { dry: 0 });
        rule(g, fq(0.15, 0.4), fq(0.15, 0.55), E.L(T.steel, pm, 0.3), w(E, pm, 0.025, 0.6, 3), { dry: 0 });
        post(a0, d); post(a1, d);
        E.box(A(a0 - 0.05, H2, d + 0.05), A(a1 + 0.05, H2 + 0.22, d1 - 0.05), cream, {});
        const bq = qOf(E, A, a0 - 0.05, a1 + 0.05, H2 + 0.03, H2 + 0.19, d + 0.051);
        poly(g, rect(bq, 0, 1, 0, 1), E.G(pc('#5fae6e'), pm));
        if (sc > 16) { // the handset's sign: a white receiver
            const c0 = bq(0.5, 0.5), ww = Math.hypot(...[bq(1, 0.5)[0] - bq(0, 0.5)[0], 0]) * 0.18;
            P.stroke(g, [[c0[0] - ww, c0[1] + ww * 0.25], [c0[0] - ww * 0.6, c0[1] - ww * 0.35], [c0[0] + ww * 0.6, c0[1] - ww * 0.35], [c0[0] + ww, c0[1] + ww * 0.25]], Math.max(1, ww * 0.35), pc('#ffffff'), { t0: 1, t1: 1 });
        }
        S_unit(E, { p: A((a0 + a1) / 2, 1.6, d), c: E.pt(A((a0 + a1) / 2, 1.6, d)), r: sc * 0.6, col: css(C.tube) });
    }
    // The drinks machine: white with a red crown, its window of dummy cans in three rows on a lit
    // ground, the buttons under them (a red one sold out), the coin panel, the flap at its foot
    // (o: body, band: its paints; word: the band's lettering; bin: false, no bin beside it)
    function vending(E, A, a0, a1, d, o = {}) {
        const { g } = E, d1 = d - 0.72, pm = A((a0 + a1) / 2, 1.0, d), sc = E.sc(pm), Hm = 1.83, body = pc(o.body ?? '#eeeae2');
        E.box(A(a0, 0, d), A(a1, Hm, d1), (n) => (n === 'top' ? mix(body, T.deep, 0.15) : body), {});
        const q = qOf(E, A, a0, a1, 0, Hm, d + 0.002);
        poly(g, rect(q, 0, 1, 0.86, 1), E.L(pc(o.band ?? '#d2463d'), pm, 0.2));
        if (o.word && sc > 14) { const qq = E.lr(q), cw = Math.min(0.8 / E.text.width(o.word), 0.2); E.text(qq, o.word, { u: 0.5 - (cw * E.text.width(o.word)) / 2, v: 0.985, cw, ch: 0.11, col: E.G(mix(body, T.white, 0.5), pm), bold: 0.14, min: 1.4 }); }
        poly(g, rect(q, 0.05, 0.95, 0.42, 0.84), E.G(pc('#f6f6ee'), pm));
        const r = P.rng('rd/vend'), cols = [pc('#d8463e'), pc('#2f5fb0'), pc('#f2c23c'), pc('#3f9a55'), pc('#f0f0f0'), pc('#7b4a2e'), pc('#e07a2e'), pc('#5bb8d6')];
        for (let row = 0; row < 3; row++) {
            const v0 = 0.45 + row * 0.13;
            for (let k = 0; k < 7; k++) {
                const u0 = 0.08 + k * 0.122, col = cols[Math.floor(r() * cols.length)];
                poly(g, rect(q, u0, u0 + 0.08, v0 + 0.03, v0 + 0.11), E.G(col, pm));
                if (sc > 30) poly(g, rect(q, u0 + 0.01, u0 + 0.025, v0 + 0.035, v0 + 0.105), E.G(T.white, pm), 0.5);
                const b = q(u0 + 0.04, v0 + 0.012); P.dab(g, b[0], b[1], sc * 0.03, sc * 0.015, 0, E.G(r() < 0.12 ? pc('#ff5a4a') : pc('#a6f0a0'), pm), { seed: row * 10 + k });
            }
        }
        // the coin panel, the change cup, the flap
        poly(g, rect(q, 0.68, 0.92, 0.2, 0.38), E.L(pc('#c7c9cc'), pm, 0.1));
        if (sc > 20) { const p = q(0.8, 0.32); P.dab(g, p[0], p[1], sc * 0.04, sc * 0.008, 0, E.L(T.deep, pm, 0), { seed: 'slot' }); poly(g, rect(q, 0.72, 0.88, 0.22, 0.26), E.G(pc('#ff6a3c'), pm), 0.7); }
        poly(g, rect(q, 0.1, 0.62, 0.06, 0.16), E.L(pc('#2a2a30'), pm, -0.3));
        poly(g, rect(q, 0.1, 0.62, 0.14, 0.16), E.L(pc('#5a5a62'), pm, 0.2));
        S_unit(E, { p: A((a0 + a1) / 2, 1.2, d), c: q(0.5, 0.63), r: sc * 0.5, col: css(pc('#eef6ff')) });
        // a rubbish bin for the cans beside it
        if (o.bin !== false) E.cyl(A(a1 + 0.25, 0, d - 0.2), 0.2, 0.2, 0.75, pc('#3f74c4'), { top: pc('#2b4f8a') });
    }

    // ------------------------------------------------------------------ the old house
    // Two storeys of dark weatherboard and plaster close to the line: a wooden lattice over the
    // window by the door, the sliding door of frosted panes, the little tiled roof between the
    // floors (its own sheared piece), upstairs a rail and a bamboo blind half down, pots at its foot.
    // An end wall clad in corrugated tin (an old house's side, x from xf to xb, h high): painted
    // once and faded, the sheets lapped, rust run down from every lap and gathered at the foot;
    // a frosted window low, one upstairs, a hood over the kitchen's fan, the gutter's downpipe
    function tinEnd(E, Z, xf, xb, h, seed) {
        const { g } = E, pm = Z((xf + xb) / 2, h / 2), sc = E.sc(pm), r = P.rng('rd/tin' + seed), tin = pc('#9a7a70'), rust = pc('#d4834a');
        const q = E.lr((u, v) => E.pt(Z(lerp(xf, xb, u), lerp(0.22, h, v), 0.01)));
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(tin, Z(xf, h), -0.1), E.L(tin, pm, -0.25), E.L(mix(tin, rust, 0.3), Z(xf, 0.3), -0.35)], { seed: 'rd/tin' + seed, drift: 0.05, streak: 0.7, wob: 0.3 });
        if (sc < 8) return;
        // the corrugations, a light crest and its dark trough
        const step = 0.076 * (sc > 45 ? 1 : sc > 22 ? 2 : 4);
        if (sc > 14) for (let x = xf + 0.03; x < xb - 0.02; x += step) {
            E.line(Z(x, 0.24, 0.012), Z(x, h - 0.02, 0.012), E.L(mix(tin, T.deep, 0.55), pm, -0.45), clamp(sc * 0.02, 1.2, 3), { alpha: 0.6, dry: 0.2, seed: x });
            if (sc > 30) E.line(Z(x + step * 0.45, 0.24, 0.012), Z(x + step * 0.45, h - 0.02, 0.012), E.L(mix(tin, T.white, 0.45), pm, 0.1), clamp(sc * 0.014, 1.1, 2.2), { alpha: 0.45, dry: 0.3, seed: x + 1 });
        }
        // the laps of the sheets, and the rust from them and from the nails
        const laps = [1.95, 3.7];
        for (const y of laps) { E.line(Z(xf, y - 0.015, 0.013), Z(xb, y - 0.015, 0.013), E.L(mix(tin, T.deep, 0.6), pm, -0.4), clamp(sc * 0.02, 1.2, 3), { alpha: 0.7, dry: 0 }); E.line(Z(xf, y + 0.01, 0.013), Z(xb, y + 0.01, 0.013), E.L(mix(tin, T.white, 0.4), pm, 0.2), clamp(sc * 0.016, 1, 2.5), { alpha: 0.7, dry: 0 }); }
        for (let k = 0; k < Math.round((xb - xf) * 6); k++) {
            const x = xf + 0.1 + r() * (xb - xf - 0.2), y0 = [h - 0.05, ...laps][k % 3];
            E.line(Z(x, y0, 0.014), Z(x, y0 - 0.25 - r() * 1.3, 0.014), E.L(rust, pm, 0.15), clamp(sc * (0.02 + 0.045 * r()), 1.4, 8), { alpha: 0.4 + 0.3 * r(), dry: 0.15, t1: 0.2, seed: k });
        }
        for (let k = 0; k < Math.round((xb - xf) * 2); k++) { const x = xf + 0.2 + r() * (xb - xf - 0.4), y = 0.3 + r() * 0.5, p = E.pt(Z(x, y, 0.014)); P.dab(g, p[0], p[1], sc * (0.15 + 0.3 * r()), sc * (0.08 + 0.12 * r()), 0, E.L(mix(rust, T.deep, 0.2), pm, -0.2), { alpha: 0.45, seed: k }); }
        // the foot: a concrete plinth, splashed
        E.fill([Z(xf, 0, 0.02), Z(xb, 0, 0.02), Z(xb, 0.24, 0.02), Z(xf, 0.24, 0.02)], E.L(pc('#b3aaa2'), pm, -0.3));
        // the windows: frosted glass in an aluminium frame (lit inside at night), a rail before the upper one
        for (const [x0, x1, y0, y1] of [[xf + 2.1, xf + 2.8, 1.25, 1.9], [xf + 1.4, xf + 2.6, 3.95, 4.75]]) {
            const wq = E.lr((u, v) => E.pt(Z(lerp(x0, x1, u), lerp(y0, y1, v), 0.02)));
            poly(g, rect(wq, -0.06, 1.06, -0.06, 1.06), E.L(pc('#cfd3d4'), pm, 0.2));
            poly(g, rect(wq, 0, 1, 0, 1), E.night ? mix(C.lit, C.glassNight, 0.55) : E.L(mix(C.glassDusk, T.white, 0.4), pm, 0.25));
            if (sc > 16) { rule(g, wq(0.5, 0), wq(0.5, 1), E.L(C.sash, pm, 0), w(E, pm, 0.03, 0.5, 3), { dry: 0 }); P.dab(g, ...wq(0.3, 0.3), sc * 0.12, sc * 0.08, 0, pc('#ffffff'), { alpha: 0.12 }); }
            if (y0 > 3) { const rq = E.lr((u, v) => E.pt(Z(lerp(x0 - 0.1, x1 + 0.1, u), lerp(y0 - 0.05, y0 + 0.45, v), 0.16))); for (let u = 0; u <= 1.001; u += 0.125) rule(g, rq(u, 0), rq(u, 1), E.L(T.tin, pm, -0.1), w(E, pm, 0.02, 0.5, 3), { dry: 0 }); rule(g, rq(0, 1), rq(1, 1), E.L(T.tin, pm, 0), w(E, pm, 0.035, 0.6, 4), { dry: 0 }); }
        }
        // the kitchen fan's hood, its grease run down the tin
        const hx = xf + 4.6, hq = E.lr((u, v) => E.pt(Z(lerp(hx, hx + 0.36, u), lerp(1.85, 2.2, v), 0.12)));
        E.line(Z(hx + 0.18, 1.84, 0.02), Z(hx + 0.18, 1.1, 0.02), E.L(mix(rust, T.deep, 0.4), pm, -0.3), clamp(sc * 0.12, 0.6, 14), { alpha: 0.35, dry: 0.7 });
        poly(g, rect(hq, 0, 1, 0, 1), E.L(T.tin, pm, 0.1));
        poly(g, rect(hq, 0, 1, 0, 0.25), E.L(mix(T.tin, T.deep, 0.4), pm, -0.3));
        // the downpipe from the gutter, its brackets
        const px = xb - 0.15;
        E.line(Z(px, h, 0.07), Z(px, 0.05, 0.07), E.L(pc('#b9b3a8'), pm, 0.05), w(E, pm, 0.075, 0.7, 7), { dry: 0 });
        if (sc > 20) for (let y = 0.8; y < h; y += 1.4) E.line(Z(px - 0.06, y, 0.075), Z(px + 0.06, y, 0.075), E.L(T.deep, pm, -0.2), w(E, pm, 0.025, 0.5, 3), { dry: 0 });
    }
    function oldHouse(E, L) {
        const { s, z0, z1 } = L, xf = HALF + 0.35, za = z0 - 0.3, zb = z1 + 0.3, len = za - zb, board = pc('#7d6158'), plaster = pc('#e6dccb'), tile = pc('#5f6878');
        bldg(E, {
            s, xf, xb: xf + 7, za, zb, h: 5.3, wall: plaster, seed: 'old', roof: { rise: 1.5, col: tile, aerial: true }, endWin: false,
            end: (Z, ze, sg) => tinEnd(E, Z, xf, xf + 7, 5.3, 'old' + sg),
            front: (A) => {
                const { g } = E, pm = A(len / 2, 1.5), sc = E.sc(pm), r = P.rng('rd/old');
                // the weatherboard of the lower storey: boards overlapping, each its shade under it
                const bq = qOf(E, A, 0, len, 0, 2.7, 0.003);
                grade(g, rect(bq, 0, 1, 0, 1), bq(0.5, 1), bq(0.5, 0), [E.L(board, pm, 0.05), E.L(board, pm, -0.1)], { seed: 'rd/oldb', drift: 0.04, streak: 0.6 });
                if (sc > 12) for (let y = 0.3; y < 2.7; y += 0.18) rule(g, bq(0, y / 2.7), bq(1, y / 2.7), E.L(mix(board, T.deep, 0.5), pm, -0.4), clamp(sc * 0.012, 0.5, 2.2), { alpha: 0.7, dry: 0.2, seed: y });
                if (sc > 12) for (let a = 0.9; a < len; a += 0.9) rule(g, bq(a / len, 0), bq(a / len, 1), E.L(mix(board, T.deep, 0.4), pm, -0.3), clamp(sc * 0.03, 0.6, 4), { dry: 0, alpha: 0.8 });
                // the window by the door behind its lattice
                const wq = qOf(E, A, 0.3, 2.1, 0.75, 2.05, 0.01);
                poly(g, rect(wq, 0, 1, 0, 1), E.night ? mix(C.litDeep, C.woodDark, 0.25) : E.L(mix(C.glassDusk, C.woodDark, 0.35), pm, 0.1));
                const lq = qOf(E, A, 0.25, 2.15, 0.7, 2.1, 0.13);
                for (let u = 0.02; u < 1; u += 0.045) rule(g, lq(u, 0), lq(u, 1), E.L(pc('#6b4f45'), pm, 0.1), clamp(sc * 0.035, 0.6, 5), { dry: 0 });
                for (const v of [0, 1]) rule(g, lq(0, v), lq(1, v), E.L(pc('#5d443c'), pm, 0), clamp(sc * 0.06, 0.8, 7), { dry: 0 });
                // the door: frosted panes in a wooden frame, its step
                const dq = qOf(E, A, 2.45, 3.55, 0.12, 2.05, 0.02);
                poly(g, rect(dq, 0, 1, 0, 1), E.night ? mix(C.lit, plaster, 0.45) : E.L(mix(T.white, C.glassDusk, 0.35), pm, 0.25));
                if (sc > 10) { for (let v = 0.25; v < 1; v += 0.25) rule(g, dq(0, v), dq(1, v), E.L(C.woodDark, pm, 0), w(E, pm, 0.03, 0.5, 3), { dry: 0 }); for (const u of [0, 0.5, 1]) rule(g, dq(u, 0), dq(u, 1), E.L(C.woodDark, pm, 0), w(E, pm, 0.05, 0.6, 5), { dry: 0 }); }
                E.box(A(2.35, 0, 0.35), A(3.65, 0.12, 0), pc('#b5aca4'), {});
                // the name plate, the milk box, the meter
                const nq = qOf(E, A, 3.72, 3.88, 1.35, 1.75, 0.02);
                poly(g, rect(nq, 0, 1, 0, 1), E.L(C.woodPale, pm, 0.2));
                E.text(nq, '古川', { u: 0.16, v: 0.94, cw: 0.68, ch: 0.43, down: true, col: E.L(T.ink, pm, 0), bold: 0.14, min: 1.6 });
                E.box(A(3.75, 0.95, 0.2), A(3.98, 1.2, 0.02), pc('#e9e2cf'), {});
                // upstairs: two windows, a rail before them, a bamboo blind half down on one
                for (const [a0, a1, k] of [[0.5, 2.0, 0], [2.6, 4.0, 1]]) {
                    windowOn(E, A, a0, a1, 3.35, 4.6, 'old' + k, { dark: true });
                    const rq = qOf(E, A, a0 - 0.1, a1 + 0.1, 3.3, 3.85, 0.18);
                    for (let u = 0; u <= 1.001; u += 0.1) rule(g, rq(u, 0), rq(u, 1), E.L(C.woodDark, pm, 0.1), w(E, pm, 0.025, 0.5, 3), { dry: 0 });
                    rule(g, rq(0, 1), rq(1, 1), E.L(C.woodDark, pm, 0.2), w(E, pm, 0.05, 0.6, 5), { dry: 0 });
                    if (k) { const sq = qOf(E, A, a0, a1, 3.9, 4.62, 0.05); poly(g, rect(sq, 0, 1, 0, 1), E.L(pc('#c9ad7c'), pm, 0.1)); if (sc > 16) for (let v = 0.05; v < 1; v += 0.07) rule(g, sq(0, v), sq(1, v), E.L(pc('#a68a5e'), pm, -0.1), 0.7, { alpha: 0.6 }); }
                }
                if (sc > 10) for (let k = 0; k < 8; k++) { const a = r() * len; E.line(A(a, 2.65, 0.004), A(a, 1.2 + r(), 0.004), E.L(T.deep, pm, -0.4), clamp(sc * 0.03, 0.5, 4), { alpha: 0.12, dry: 0.5 }); }
            },
        });
        // the little roof between the floors
        const xe = s * (xf - 0.75), x2 = s * xf;
        E.put([xe, 2.7, (za + zb) / 2], () => {
            const q = (u, v) => E.pt([lerp(xe, x2, v), lerp(2.62, 2.95, v), lerp(za + 0.1, zb - 0.1, u)]), pm = [xe, 2.75, (za + zb) / 2], sc = E.sc(pm);
            grade(E.g, rect(q, 0, 1, 0, 1), q(0.5, 0), q(0.5, 1), [E.L(tile, pm, 0), E.L(tile, pm, 0.4)], { seed: 'rd/hisashi', drift: 0.03, streak: 0.5, dir: Math.PI / 2 });
            if (sc > 12) for (let u = 0; u < 1; u += 0.3 / len) rule(E.g, q(u, 0), q(u, 1), E.L(mix(tile, T.deep, 0.4), pm, -0.2), clamp(sc * 0.01, 0.5, 2), { alpha: 0.5 });
            E.line([xe, 2.62, za + 0.1], [xe, 2.62, zb - 0.1], E.L(mix(tile, T.deep, 0.5), pm, -0.4), w(E, pm, 0.07, 0.8, 8), { dry: 0 });
            if (sc > 18) for (let a = 0; a < len; a += 0.28) { const p = E.pt([xe, 2.64, za - a]); P.dab(E.g, p[0], p[1], sc * 0.06, sc * 0.05, 0, E.L(tile, pm, 0.3), { alpha: 0.9, seed: a * 9 }); }
            // under it, its brackets
            for (let a = 0.4; a < len; a += 1.5) E.line([x2, 2.3, za - a], [lerp(x2, xe, 0.8), 2.6, za - a], E.L(C.woodDark, pm, -0.2), w(E, pm, 0.05, 0.6, 5), { dry: 0 });
        }, 0, [[Math.min(xe, x2) - 0.1, 2.2, zb], [Math.max(xe, x2) + 0.1, 3.0, za]], { mv: { plane: [0.33, -(x2 - xe), 0.33 * xe - (x2 - xe) * 2.62] } });
        E.tag = 'win';
        const Aw = faceOf(s, xf, za);
        for (const [a0, a1, k] of [[0.5, 2.0, 0], [2.6, 4.0, 1]]) E.put(Aw((a0 + a1) / 2, 4, 0.06), () => windowOn(E, Aw, a0, a1, 3.35, 4.6, 'old' + k, { litOnly: true }), 0, [[s * (xf - 0.2), 3.2, za - a1 - 0.2], [s * (xf + 0.1), 4.8, za - a0 + 0.2]]);
        E.tag = null;
        E.put(Aw(1.5, 0.3, 0.3), () => pots(E, Aw, 0.2, 2.2, 'old'), 0, [[s * (xf - 0.6), 0, za - 2.4], [s * xf, 1, za]]);
        E.put(Aw(4.3, 0.5, 0.45), () => K.bicycle(E, Aw(4.6, 0, 0.42), s > 0 ? Math.PI / 2 + 0.1 : -Math.PI / 2, T.green, { r: 0.31, basket: true }), 0, [[s * (xf - 1.0), 0, za - 4.9], [s * xf, 1.2, za - 3.2]]);
    }

    // ------------------------------------------------------------------ the other lots
    // a small shop to the line: two storeys, its shutter down or its front open and lit, its board
    function shop(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, seed = 'sh' + L.seed, wall = WALLS[L.wall % WALLS.length], rf = ROOFS[L.roof % ROOFS.length];
        const za = z0 - 0.2, zb = z1 + 0.2, l2 = za - zb;
        bldg(E, {
            s, xf: HALF + 0.2, xb: HALF + 8.5, za, zb, h: 5.6, wall, seed, roof: { rise: 1.6, col: rf, aerial: true },
            front: (A) => {
                const { g } = E, pm = A(l2 / 2, 1.2), sc = E.sc(pm), a0 = 0.3, a1 = l2 - 0.3;
                if (L.shut) shutterOn(E, A, a0, a1, 2.5, seed);
                else {
                    const q = qOf(E, A, a0, a1, 0.05, 2.5, 0.003);
                    poly(g, rect(q, 0, 1, 0, 1), E.I(pc('#efe6d2'), pm, 0.2));
                    const r = P.rng('rd/sp' + seed);
                    for (let k = 0; k < 4; k++) { const v = 0.2 + k * 0.2; poly(g, rect(q, 0.05, 0.95, v, v + 0.03), E.I(pc('#b9b4aa'), pm, 0)); for (let u = 0.07; u < 0.92; u += 0.04 + r() * 0.05) poly(g, rect(q, u, u + 0.03, v + 0.03, v + 0.03 + 0.1 * (0.5 + r())), E.I([pc('#d8463e'), pc('#2f5fb0'), pc('#f2c23c'), T.white, pc('#7b4a2e')][Math.floor(r() * 5)], pm, 0.1), 0.95); }
                    S_unit(E, { p: A(l2 / 2, 1.3, 0), c: q(0.5, 0.55), r: sc * l2 * 0.35, col: css(T.inside) });
                }
                // its board over the front, the name on it
                E.box(A(0.1, 2.6, 0.12), A(l2 - 0.1, 3.3, 0), pc('#f3ecdc'), {});
                const bq = qOf(E, A, 0.1, l2 - 0.1, 2.6, 3.3, 0.121), nm = L.name ?? 'タバコ', red = nm === 'タバコ';
                poly(g, rect(bq, 0, 1, 0, 1), (L.shut ? E.L : E.G)(red ? pc('#c8473d') : pc('#f3ecdc'), pm));
                const cw = Math.min(0.8 / E.text.width(nm), 0.16);
                E.text(bq, nm, { u: 0.5 - (cw * E.text.width(nm)) / 2, v: 0.85, cw, ch: 0.7, col: (L.shut ? E.L : E.G)(red ? T.white : pc('#2d5aa6'), pm), bold: 0.15 });
                windowOn(E, A, 0.6, Math.min(2.2, l2 - 0.4), 3.6, 4.7, seed + 'u', { dark: true, box: 1 });
                if (l2 > 4.2) windowOn(E, A, 2.8, Math.min(4.2, l2 - 0.4), 3.6, 4.7, seed + 'v', { dark: true });
                E.line(A(l2 - 0.15, 5.5, 0.06), A(l2 - 0.15, 0.05, 0.06), E.L(T.tin, pm, 0), w(E, pm, 0.055, 0.6, 6), { dry: 0 });
                if (red && !L.shut) { const cq = qOf(E, A, a0, a0 + 0.9, 0.9, 1.1, 0.2); poly(g, rect(cq, 0, 1, 0, 1), E.I(pc('#c8473d'), pm, 0.2)); }
            },
        });
        E.tag = 'win';
        const Aw = faceOf(s, HALF + 0.2, za);
        E.put(Aw(1.4, 4.1, 0.06), () => windowOn(E, Aw, 0.6, Math.min(2.2, l2 - 0.4), 3.6, 4.7, seed + 'u', { litOnly: true, box: 1 }), 0, [[s * (HALF - 0.1), 3.4, za - 2.4], [s * (HALF + 0.4), 4.9, za - 0.4]]);
        E.tag = null;
        if (L.corner) {   // the tobacco shop's red sign out over the road, and its machine
            E.put([s * (HALF - 0.3), 3.0, z0 - 0.4], () => {
                const p = [s * (HALF - 0.55), 3.0, z0 - 0.4], q = E.lr((u, v) => E.pt([s * lerp(HALF + 0.1, HALF - 1.1, u), lerp(2.7, 3.25, v), z0 - 0.4]));
                poly(E.g, rect(q, 0, 1, 0, 1), E.G(pc('#c8473d'), p));
                E.text(q, 'タバコ', { u: 0.12, v: 0.84, cw: 0.24, ch: 0.68, col: E.G(T.white, p), bold: 0.16 });
            }, 0, [[s * (HALF - 1.2), 2.6, z0 - 0.5], [s * (HALF + 0.2), 3.4, z0 - 0.3]]);
            E.put([s * (HALF - 0.3), 0.9, z0 - 3], () => vending(E, faceOf(s, HALF, z0), 2.6, 3.5, 0.6), 0, [[s * (HALF - 0.8), 0, z0 - 3.6], [s * HALF, 2, z0 - 2.5]]);
        }
    }
    // a shutter down over a front: its slats, the box, a notice taped on it
    function shutterOn(E, A, a0, a1, top, seed) {
        const { g } = E, pm = A((a0 + a1) / 2, top / 2), sc = E.sc(pm), q = qOf(E, A, a0, a1, 0.02, top, 0.01);
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(T.shutter, pm, 0.2), E.L(T.shutter, pm, -0.05)], { seed: 'rd/shut' + seed, drift: 0.02, streak: 0.4 });
        if (sc > 8) for (let v = 0.03; v < 1; v += 0.075 / top * 1.0) rule(g, q(0, v), q(1, v), E.L(T.joint, pm, -0.4), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.45, dry: 0.1, seed: v });
        E.box(A(a0 - 0.05, top, 0.25), A(a1 + 0.05, top + 0.28, 0), T.tin, {});
        if (sc > 12) { const r = P.rng('rd/note' + seed), u = 0.2 + r() * 0.5; poly(g, rect(q, u, u + 0.12, 0.45, 0.62), E.L(T.paper, pm, 0.3)); }
    }
    // a house behind its carport: the steel posts and the corrugated roof, a little car under it
    function garage(E, L) {
        const { s, z0, z1 } = L, len = z0 - z1, seed = 'g' + L.seed, wall = WALLS[L.wall % WALLS.length], rf = ROOFS[L.roof % ROOFS.length];
        home(E, { ...L, kind: 'home', back: 5.2, deep: 7, floors: 2, gate: 0.4, pine: null, hedge: false, seed: seed, name: '上田' });
        const A = faceOf(s, HALF, z0);
        E.put(A(len / 2, 2.2, -2.5), () => {
            const pm = A(len / 2, 2.2, -2.5), sc = E.sc(pm);
            for (const a of [0.6, len - 0.6]) E.line(A(a, 0, -0.5), A(a, 2.3, -0.5), E.L(T.steel, pm, 0.2), w(E, pm, 0.06, 0.6, 6), { dry: 0 });
            E.fill([A(0.3, 2.35, -0.4), A(len - 0.3, 2.35, -0.4), A(len - 0.3, 2.45, -5.0), A(0.3, 2.45, -5.0)], E.L(pc('#c9d6cf'), pm, -0.4), 0.8);
            E.line(A(0.3, 2.35, -0.4), A(len - 0.3, 2.35, -0.4), E.L(T.steel, pm, 0.3), w(E, pm, 0.08, 0.6, 7), { dry: 0 });
            // the car: a small white box of a car, its windows, its wheels
            const c0 = -1.4, c1 = -4.6, a0 = len / 2 - 0.75, a1 = len / 2 + 0.75;
            E.box(A(a0, 0.25, c0), A(a1, 0.95, c1), pc('#eceae4'), {});
            E.box(A(a0 + 0.08, 0.95, c0 - 0.6), A(a1 - 0.08, 1.5, c1 + 0.4), pc('#e4e2dc'), {});
            const wq = qOf(E, A, a0 + 0.12, a1 - 0.12, 1.0, 1.45, c0 - 0.59);
            poly(E.g, rect(wq, 0, 1, 0, 1), E.L(C.glassDusk, pm, 0.3));
            for (const a of [a0 + 0.2, a1 - 0.2]) { const p = E.pt(A(a, 0.25, c0 - 0.01)); P.dab(E.g, p[0], p[1], sc * 0.2, sc * 0.08, 0, E.L(T.tyre, pm, -0.4), { seed: a }); }
            const lq = qOf(E, A, a0, a1, 0.55, 0.75, c0 + 0.001);
            for (const u of [0.1, 0.9]) { const p = lq(u, 0.5); P.dab(E.g, p[0], p[1], sc * 0.09, sc * 0.06, 0, E.L(pc('#f4e9c8'), pm, 0.4), { seed: u }); }
        }, 0, [[s * HALF, 0, z1], [s * (HALF + 5.2), 2.6, z0]]);
    }

    // ------------------------------------------------------------------ the flats コーポ大川
    // Two storeys of flats with their doors to the road: the walkway along the upper floor with its
    // panelled rail (its own piece, a metre out), the steel stair up to it at the near end, the
    // kitchen windows with their bars, a lamp over each door, the meters, the bicycles below.
    const FLATS = { z0: -80.0, z1: -88.0, xf: HALF + 2.4 };
    function flats(E, L) {
        const { s } = L, { xf } = FLATS, za = FLATS.z0 - 0.4, zb = FLATS.z1 - 0.3, len = za - zb, wall = pc('#e5d9c4'), A = faceOf(s, xf, za);
        const doors = [];
        for (let i = 0; i < 4; i++) doors.push(1.4 + i * 1.6);
        bldg(E, {
            s, xf, xb: xf + 7, za, zb, h: 5.7, wall, seed: 'flats', roof: { rise: 0.9, col: pc('#7c8aa3'), over: 0.5, aerial: true },
            front: (Af) => {
                const { g } = E, pm = Af(len / 2, 2.8), sc = E.sc(pm);
                for (const y0 of [0, 2.9]) for (const a of doors) {
                    // the door, its number, the kitchen window with bars beside it, the meter box, the lamp
                    E.box(Af(a, y0, 0.02), Af(a + 0.8, y0 + 1.95, 0), pc('#7f8fa6'), {});
                    const dq = qOf(E, Af, a, a + 0.8, y0, y0 + 1.95, 0.021);
                    if (sc > 14) { const p = dq(0.85, 0.48); P.dab(g, p[0], p[1], sc * 0.03, sc * 0.03, 0, E.L(T.steel, pm, 0.4), { seed: a + y0 }); poly(g, rect(dq, 0.3, 0.7, 0.8, 0.88), E.L(T.white, pm, 0.3)); E.text(dq, String((y0 ? 200 : 100) + doors.indexOf(a) + 1), { u: 0.33, v: 0.875, cw: 0.11, ch: 0.06, col: E.L(T.ink, pm, 0), min: 1.2 }); }
                    windowOn(E, Af, a + 0.95, a + 1.45, y0 + 1.0, y0 + 1.6, 'fl' + a + y0, { dark: true, frost: true, bars: true });
                    E.box(Af(a - 0.35, y0 + 1.2, 0.1), Af(a - 0.1, y0 + 1.55, 0), pc('#d8d6cf'), {});
                }
                if (sc < 10) return;
                // The wall's weather and what is on it: the siding's joints; rain run from every sill
                // (rust from the bars) and from under the walkway's slab; the damp low on it; the
                // gas pipes up to the meters, their dials; the post boxes by the stair; the notice
                // for the rubbish; a broom and a bucket by a door
                const r = P.rng('rd/flw'), dirt = E.L(mix(wall, T.tar, 0.55), pm, -0.3), jc = E.L(mix(wall, T.deep, 0.4), pm, -0.3);
                for (let a = 0.46; a < len; a += 0.91) E.line(Af(a, 0.3, 0.003), Af(a, 5.62, 0.003), jc, clamp(sc * 0.009, 1, 2), { alpha: 0.45, dry: 0.2 });
                for (const y of [0.3, 2.72, 5.62]) E.line(Af(0, y, 0.003), Af(len, y, 0.003), jc, clamp(sc * 0.012, 1, 2.4), { alpha: 0.6, dry: 0.2 });
                for (const y0 of [0, 2.9]) for (const a of doors) {
                    for (let k = 0; k < 3; k++) { const u = a + 0.97 + r() * 0.46; E.line(Af(u, y0 + 0.97, 0.004), Af(u + (r() - 0.5) * 0.05, y0 + 0.35 + r() * 0.45, 0.004), k ? dirt : E.L(T.rust, pm, -0.1), clamp(sc * (0.02 + 0.03 * r()), 1, 6), { alpha: 0.24 + 0.16 * r(), dry: 0.35, t1: 0.2 }); }
                    E.line(Af(a + 0.4, y0 + 1.97, 0.004), Af(a + 0.42, y0 + 2.6 - (y0 ? 0 : 0.1), 0.004), dirt, clamp(sc * 0.03, 1, 4), { alpha: 0.15, dry: 0.4 });
                }
                for (let k = 0; k < Math.round(len * 2.5); k++) { const a = r() * len; E.line(Af(a, 2.7, 0.004), Af(a, 2.7 - 0.25 - r() * 0.8, 0.004), dirt, clamp(sc * (0.02 + 0.04 * r()), 1, 6), { alpha: 0.16 + 0.14 * r(), dry: 0.4, t1: 0.2 }); }
                for (let k = 0; k < 9; k++) { const a = r() * len, p = E.pt(Af(a, 0.25 + r() * 0.5, 0.003)); P.dab(g, p[0], p[1], sc * (0.2 + 0.25 * r()), sc * (0.12 + 0.15 * r()), r() * 3, E.L(mix(wall, C.tarDark, 0.45), pm, -0.3), { alpha: 0.18, seed: k + 300 }); }
                // the gas pipes (yellow) from the ground to each meter, the meters' dials
                const gas = E.L(pc('#d9b33a'), pm, 0.1);
                for (const a of doors) {
                    E.line(Af(a - 0.2, 0.0, 0.05), Af(a - 0.2, 1.2, 0.05), gas, clamp(sc * 0.025, 1, 3), { dry: 0 });
                    for (const y0 of [0, 2.9]) { const d = E.pt(Af(a - 0.225, y0 + 1.42, 0.105)); P.dab(g, d[0], d[1], sc * 0.05, sc * 0.05, 0, E.L(T.white, pm, 0.5), { seed: 'dial' + a + y0 }); P.dab(g, d[0], d[1], sc * 0.025, sc * 0.025, 0, E.L(T.deep, pm, -0.2), { alpha: 0.6, seed: 'dl' + a + y0 }); }
                }
                // the post boxes, two rows of four, a name card on some
                for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
                    const a = 0.08 + i * 0.22, y = 0.95 + row * 0.3;
                    E.box(Af(a, y, 0.18), Af(a + 0.2, y + 0.28, 0), pc('#a9b0b4'), {});
                    const q = qOf(E, Af, a + 0.025, a + 0.175, y + 0.17, y + 0.22, 0.181);
                    poly(g, rect(q, 0, 1, 0, 1), E.L(mix(pc('#a9b0b4'), T.deep, 0.6), pm, -0.4));
                    if ((row * 4 + i) % 3 !== 1) poly(g, rect(qOf(E, Af, a + 0.04, a + 0.16, y + 0.05, y + 0.12, 0.181), 0, 1, 0, 1), E.L(T.white, pm, 0.4), 0.9);
                }
                // a broom against the wall by 102's door, a bucket at its foot
                E.line(Af(3.0 - 0.18, 0.02, 0.12), Af(3.0 - 0.3, 1.35, 0.03), E.L(C.woodPale, pm, 0.2), clamp(sc * 0.022, 1, 4), { dry: 0 });
                poly(g, [E.pt(Af(3.0 - 0.06, 0.02, 0.14)), E.pt(Af(3.0 - 0.3, 0.02, 0.14)), E.pt(Af(3.0 - 0.21, 0.3, 0.12)), E.pt(Af(3.0 - 0.14, 0.3, 0.12))], E.L(pc('#c9a04a'), pm, 0));
                E.cyl(Af(2.45, 0, 0.3), 0.15, 0.17, 0.3, pc('#4a7ab0'), { top: pc('#2f4f7a') });
            },
            end: (Z, ze, sg) => { if (sg < 0) { const pm = Z(xf + 3, 3), q = E.lr((u, v) => E.pt(Z(lerp(xf + 2.2, xf + 4.6, u), lerp(4.1, 4.9, v), 0.01))); if (E.sc(pm) > 8) { poly(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#f2ede0'), pm, 0)); E.text(q, 'コーポ大川', { u: 0.04, v: 0.85, cw: 0.18, ch: 0.7, col: E.L(pc('#2d5aa6'), pm, 0), bold: 0.12 }); }
                // the rubbish notice (its days, a bag drawn on it) pinned up by the corner, a hose on its reel under it
                const nq = E.lr((u, v) => E.pt(Z(lerp(xf + 0.5, xf + 1.15, u), lerp(1.1, 1.8, v), 0.01))), sc = E.sc(pm);
                poly(E.g, rect(nq, 0, 1, 0, 1), E.L(T.white, pm, 0.35));
                poly(E.g, rect(nq, 0, 1, 0.78, 1), E.L(pc('#3e8a5c'), pm, 0.15));
                if (sc > 24) { E.text(nq, 'ゴミ', { u: 0.25, v: 0.74, cw: 0.24, ch: 0.24, col: E.L(T.ink, pm, 0), bold: 0.14 }); for (let k = 0; k < 4; k++) rule(E.g, nq(0.1, 0.38 - k * 0.09), nq(0.9 - (k % 2) * 0.25, 0.38 - k * 0.09), E.L(T.ink, pm, 0), clamp(sc * 0.006, 0.8, 1.6), { dry: 0.3, alpha: 0.7 }); }
                if (sc > 16) { const hc = E.pt(Z(xf + 0.85, 0.55, 0.12)); P.dab(E.g, hc[0], hc[1], sc * 0.22, sc * 0.22, 0, E.L(pc('#3e8a5c'), pm, 0), { seed: 'hose' }); P.dab(E.g, hc[0], hc[1], sc * 0.09, sc * 0.09, 0, E.L(T.deep, pm, -0.3), { seed: 'hose2' }); }
            } },
        });
        // the walkway and its rail, a metre out from the front (a front of its own)
        const xw = xf - 1.1, Aw = faceOf(s, xw, za);
        E.put([s * xw, 3.4, (za + zb) / 2], () => {
            const { g } = E, pm = Aw(len / 2, 3.4), sc = E.sc(pm);
            E.fill([Aw(0, 2.75, 0), Aw(len, 2.75, 0), Aw(len, 2.75, -1.1), Aw(0, 2.75, -1.1)], E.L(pc('#c9c2b6'), pm, -0.6));
            E.box(Aw(0, 2.75, 0.02), Aw(len, 2.9, -0.02), pc('#d9d2c4'), {});
            const q = qOf(E, Aw, 0, len, 2.9, 3.95, 0.02);
            poly(g, rect(q, 0, 1, 0, 1), E.L(pc('#cfd6dc'), pm, 0.1), 0.92);
            if (sc > 10) for (let u = 0; u <= 1.001; u += 1 / Math.round(len / 1.2)) rule(g, q(u, 0), q(u, 1), E.L(T.steel, pm, 0.1), w(E, pm, 0.04, 0.6, 4), { dry: 0 });
            rule(g, q(0, 1), q(1, 1), E.L(T.steel, pm, 0.3), w(E, pm, 0.06, 0.6, 6), { dry: 0 });
            // the dirt run down the panels from the rail, an umbrella hung on it, a pot on the walkway's edge
            const r2 = P.rng('rd/flwk');
            if (sc > 10) for (let k = 0; k < Math.round(len * 2.2); k++) { const a = r2() * len; E.line(Aw(a, 3.92, 0.025), Aw(a, 3.55 - r2() * 0.55, 0.025), E.L(mix(pc('#cfd6dc'), T.tar, 0.55), pm, -0.2), clamp(sc * (0.02 + 0.03 * r2()), 1, 5), { alpha: 0.2 + 0.14 * r2(), dry: 0.4, t1: 0.2 }); }
            if (sc > 14) {
                const u0 = 5.15, hook = E.pt(Aw(u0, 3.97, 0.05)), top = E.pt(Aw(u0, 3.86, 0.06)), tip = E.pt(Aw(u0 + 0.03, 3.12, 0.06));
                P.stroke(g, [hook, top], clamp(sc * 0.012, 1, 2), E.L(T.ink, pm, 0), { t0: 1, t1: 1 });
                poly(g, [[top[0] - sc * 0.05, top[1]], [top[0] + sc * 0.05, top[1]], [tip[0] + sc * 0.012, tip[1]], [tip[0] - sc * 0.012, tip[1]]], E.L(pc('#2f5f8c'), pm, 0.1));
                const pp = E.pt(Aw(2.3, 2.95, -0.15)); P.dab(g, pp[0], pp[1] - sc * 0.08, sc * 0.16, sc * 0.12, 0, E.L(C.hedge, pm, 0.2), { seed: 'fpot' }); P.dab(g, pp[0] - sc * 0.05, pp[1] - sc * 0.14, sc * 0.04, sc * 0.04, 0, E.L(T.red, pm, 0.2), { seed: 'fpf' });
            }
            // the ceiling lamps under the walkway (lit from dusk) and those under the eaves
            for (const a of doors) for (const y of [2.72, 5.62]) {
                const p = Aw(a + 0.4, y, y > 5 ? -1.05 : -0.6), pp = E.pt(p);
                P.dab(g, pp[0], pp[1], sc * 0.14, sc * 0.06, 0, pc('#fff3d6'), { seed: a + y });
                S_unit(E, { p, c: pp, r: sc * 0.25, col: css(pc('#ffe9c2')) });
            }
            // a board with the name on the rail's end
            const nq = qOf(E, Aw, 0.15, 1.5, 3.2, 3.65, 0.03);
            poly(g, rect(nq, 0, 1, 0, 1), E.L(pc('#f4efe2'), pm, 0.2));
            E.text(nq, 'コーポ大川', { u: 0.06, v: 0.85, cw: 0.17, ch: 0.7, col: E.L(pc('#2d5aa6'), pm, 0), bold: 0.12 });
        }, 0, [[s * (xw - 0.1), 2.6, zb], [s * (xw + 1.2), 4.1, za]]);
        // the stair at the near end, up along the front to the walkway
        E.put([s * (xw + 0.3), 1.5, za - 0.6], () => {
            const pm = Aw(0.6, 1.5), sc = E.sc(pm), st = (u) => Aw(lerp(-0.3, 1.9, u), lerp(0, 2.75, u), 0);
            E.line(st(0), st(1), E.L(T.steelDark, pm, 0.1), w(E, pm, 0.08, 0.8, 7), { dry: 0 });
            for (let k = 1; k < 13; k++) { const u = k / 13; E.line(st(u), Aw(lerp(-0.3, 1.9, u), lerp(0, 2.75, u), -0.9), E.L(pc('#c9c2b6'), pm, 0.2), w(E, pm, 0.04, 0.6, 4), { dry: 0 }); }
            E.line(Aw(-0.3, 0.9, 0.02), Aw(1.9, 3.65, 0.02), E.L(T.steel, pm, 0.3), w(E, pm, 0.04, 0.6, 4), { dry: 0 });
            for (let k = 0; k <= 5; k++) { const u = k / 5; E.line(Aw(lerp(-0.3, 1.9, u), lerp(0, 2.75, u), 0.02), Aw(lerp(-0.3, 1.9, u), lerp(0.9, 3.65, u), 0.02), E.L(T.steel, pm, 0.2), w(E, pm, 0.025, 0.5, 3), { dry: 0 }); }
        }, 0, [[s * (xw - 0.1), 0, za - 2.2], [s * (xw + 1.0), 3.8, za + 0.5]]);
        E.tag = 'win';
        for (const y0 of [0, 2.9]) for (const a of doors) E.put(A(a + 1.2, y0 + 1.3, 0.06), () => windowOn(E, A, a + 0.95, a + 1.45, y0 + 1.0, y0 + 1.6, 'fl' + a + y0, { litOnly: true, frost: true, bars: true }), 0, [[s * (xf - 0.2), y0 + 0.9, za - a - 1.6], [s * (xf + 0.1), y0 + 1.7, za - a - 0.8]]);
        E.tag = null;
        // bicycles parked along the front below
        for (const [a, col] of [[2.0, 'red'], [3.1, 'blue'], [5.6, 'cream']]) E.put(A(a, 0.5, 0.9), () => K.bicycle(E, A(a, 0, 1.0), s > 0 ? Math.PI / 2 - 0.1 : -Math.PI / 2, T[col] ?? T.red, { r: 0.31 }), 0, [[s * (xf - 1.5), 0, za - a - 1.4], [s * (xf - 0.5), 1.2, za - a + 0.4]]);
    }

    // ------------------------------------------------------------------ the station カモメ
    // A single storey of cream boards under a slate-blue roof, its long side to the road behind a
    // concrete forecourt; in the middle a porch with its own gable to the road, the clock in the
    // gable and the name board on its beam; under the porch the glazed doors, beside them the
    // ticket window, the timetable, posters, a bench; a red post box at the forecourt's edge.
    function station(E, L) {
        const { s } = L, { xf, z0, z1, h } = STATION, len = z0 - z1, wall = pc('#e9dfc8'), A = faceOf(s, xf, z0);
        bldg(E, {
            s, xf, xb: xf + 6, za: z0, zb: z1, h, wall, seed: 'station', roof: { rise: 1.6, col: pc('#6c7891'), over: 0.6 },
            front: (Af) => {
                const { g } = E, pm = Af(len / 2, 1.5), sc = E.sc(pm), r = P.rng('rd/stn');
                // boards: vertical battens over the cream, a dark skirting
                const q = qOf(E, Af, 0, len, 0, h, 0.003);
                if (sc > 10) for (let u = 0.02; u < 1; u += 0.3 / len) {
                    rule(g, q(u, 0.3), q(u, 1), E.L(mix(wall, T.deep, 0.35), pm, -0.2), clamp(sc * 0.022, 1.1, 3.4), { alpha: 0.75, dry: 0 });
                    if (sc > 24) rule(g, q(u + 0.012 / len, 0.3), q(u + 0.012 / len, 1), E.L(mix(wall, T.white, 0.4), pm, 0.3), clamp(sc * 0.01, 0.8, 1.6), { alpha: 0.6, dry: 0 });
                }
                // the rain down the boards from the eave (the doors and windows go over it)
                if (sc > 8) for (let k = 0; k < 18; k++) { const a = r() * len; E.line(Af(a, h - 0.05, 0.004), Af(a, h - 0.4 - r() * 1.2, 0.004), E.L(T.deep, pm, -0.4), clamp(sc * (0.02 + 0.04 * r()), 0.8, 5), { alpha: 0.16 + 0.1 * r(), dry: 0.3 }); }
                // the wainscot: lapped boards stained dark to the rail, scuffed at the foot
                const wc = pc('#7f6a60'), wq = qOf(E, Af, 0, len, 0.12, h * 0.3, 0.006);
                grade(g, rect(wq, 0, 1, 0, 1), wq(0.5, 1), wq(0.5, 0), [E.L(wc, pm, 0.05), E.L(mix(wc, T.deep, 0.15), pm, -0.2)], { seed: 'rd/stnwc', drift: 0.03, streak: 0.5 });
                if (sc > 12) for (let v = 0.2; v < 1; v += 0.2) rule(g, wq(0, v), wq(1, v), E.L(mix(wc, T.deep, 0.45), pm, -0.3), clamp(sc * 0.012, 0.9, 2.2), { alpha: 0.7, dry: 0.2, seed: v });
                E.box(Af(-0.02, h * 0.3, 0.05), Af(len + 0.02, h * 0.3 + 0.06, 0), pc('#6b5650'), {});
                for (let k = 0; k < 12 && sc > 12; k++) { const a = r() * len, p = E.pt(Af(a, 0.18 + r() * 0.2, 0.008)); P.dab(g, p[0], p[1], sc * (0.08 + 0.12 * r()), sc * (0.03 + 0.04 * r()), 0, E.L(mix(wc, T.deep, 0.4), pm, -0.3), { alpha: 0.4, seed: k + 30 }); }
                poly(g, rect(q, 0, 1, 0, 0.12 / h), E.L(pc('#7a8190'), pm, -0.1));
                // the doors under the porch: two leaves of glass in steel, lit inside
                const pa0 = z0 - STATION.pz0, pa1 = z0 - STATION.pz1;
                const dq = qOf(E, Af, pa0 + 0.35, pa1 - 0.35, 0.02, 2.2, 0.01);
                poly(g, rect(dq, 0, 1, 0, 1), mix(E.I(pc('#f2ead6'), pm, 0.2), C.tube, 0.2));
                if (sc > 10) { // the hall beyond: a notice board, the bench, the gate to the platform
                    poly(g, rect(dq, 0.1, 0.42, 0.5, 0.75), E.I(pc('#c9b28f'), pm, 0));
                    for (let k = 0; k < 6; k++) poly(g, rect(dq, 0.12 + (k % 3) * 0.1, 0.2 + (k % 3) * 0.1, 0.53 + Math.floor(k / 3) * 0.1, 0.61 + Math.floor(k / 3) * 0.1), E.I([T.white, pc('#e8b4a0'), pc('#a8c8e0')][k % 3], pm, 0.2));
                    poly(g, rect(dq, 0.55, 0.95, 0.15, 0.24), E.I(pc('#8a6a55'), pm, 0));
                    for (const [a2, b2] of [[dq(0, 0), dq(1, 0)], [dq(1, 0), dq(1, 1)], [dq(1, 1), dq(0, 1)], [dq(0, 1), dq(0, 0)], [dq(0.5, 0), dq(0.5, 1)]]) rule(g, a2, b2, E.L(T.steelDark, pm, 0.2), w(E, pm, 0.05, 0.6, 5), { dry: 0 });
                }
                S_unit(E, { p: Af((pa0 + pa1) / 2, 1.2, 0), c: dq(0.5, 0.5), r: sc * 0.9, col: css(C.tube) });
                // the ticket window to the right of the doors, its little sign
                const ta0 = pa1 + 0.4, tq = qOf(E, Af, ta0, ta0 + 1.2, 0.95, 1.75, 0.01);
                poly(g, rect(tq, 0, 1, 0, 1), mix(E.I(pc('#f2ead6'), pm, 0.2), C.tube, 0.15));
                poly(g, rect(tq, 0, 1, 0, 0.12), E.L(T.steel, pm, 0.2));
                for (const [a2, b2] of [[tq(0, 0), tq(1, 0)], [tq(1, 0), tq(1, 1)], [tq(1, 1), tq(0, 1)], [tq(0, 1), tq(0, 0)]]) rule(g, a2, b2, E.L(T.steelDark, pm, 0.2), w(E, pm, 0.04, 0.6, 4), { dry: 0 });
                if (sc > 16) { const fp = tq(0.35, 0.45); P.dab(g, fp[0], fp[1], sc * 0.18, sc * 0.22, 0, E.I(pc('#5d6b8a'), pm, 0), { seed: 'clerk' }); P.dab(g, fp[0], fp[1] - sc * 0.22, sc * 0.1, sc * 0.11, 0, E.I(pc('#e8b49b'), pm, 0), { seed: 'clerkh' }); }
                S_unit(E, { p: Af(ta0 + 0.6, 1.3, 0), c: tq(0.5, 0.5), r: sc * 0.5, col: css(C.tube) });
                const kq = qOf(E, Af, ta0 + 0.2, ta0 + 1.0, 1.85, 2.15, 0.02);
                poly(g, rect(kq, 0, 1, 0, 1), E.L(pc('#2d5aa6'), pm, 0.1));
                E.text(kq, 'キップ', { u: 0.12, v: 0.85, cw: 0.24, ch: 0.7, col: E.L(T.white, pm, 0.2), bold: 0.14 });
                // the timetable (rows of figures) and the posters on the left of the porch
                const ttq = qOf(E, Af, 0.6, 1.6, 0.9, 2.0, 0.015);
                poly(g, rect(ttq, 0, 1, 0, 1), E.L(T.white, pm, 0.2));
                poly(g, rect(ttq, 0, 1, 0.88, 1), E.L(pc('#2d5aa6'), pm, 0.1));
                if (sc > 18) for (let row = 0; row < 8; row++) for (let k = 0; k < 4; k++) E.text(ttq, String(10 + ((row * 7 + k * 13) % 50)), { u: 0.06 + k * 0.23, v: 0.84 - row * 0.1, cw: 0.07, ch: 0.07, col: E.L(row % 2 ? pc('#c4372f') : T.ink, pm, 0), min: 1 });
                for (const [a, col, col2] of [[1.85, pc('#e8a85e'), pc('#3f74c9')], [2.55, pc('#9fd0c4'), pc('#d8463e')]]) {
                    const pq = qOf(E, Af, a, a + 0.55, 1.05, 1.85, 0.015);
                    poly(g, rect(pq, 0, 1, 0, 1), E.L(col, pm, 0.2));
                    poly(g, rect(pq, 0.1, 0.9, 0.35, 0.8), E.L(mix(col, T.white, 0.4), pm, 0.3));
                    P.dab(g, ...pq(0.5, 0.58), sc * 0.15, sc * 0.15, 0, E.L(col2, pm, 0.1), { seed: a });
                    poly(g, rect(pq, 0.1, 0.9, 0.08, 0.22), E.L(col2, pm, 0.1));
                }
                // its windows each side, a lamp over the doors
                windowOn(E, Af, len - 1.9, len - 0.5, 1.0, 2.1, 'stn-w', { dark: true, frost: true });
            },
        });
        // the porch: its ceiling (seen from under it), its gable with the clock, the posts
        const xp = xf - STATION.porch, pz0 = STATION.pz0, pz1 = STATION.pz1;
        E.put([s * (xp + 0.5), 2.95, (pz0 + pz1) / 2], () => {
            const q = (u, v) => E.pt([s * lerp(xp - 0.15, xf, v), 2.95, lerp(pz0 + 0.15, pz1 - 0.15, u)]), pm = [s * (xp + 0.5), 2.95, (pz0 + pz1) / 2], sc = E.sc(pm);
            poly(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#d9cdb4'), pm, -0.5));
            if (sc > 12) for (let u = 0.1; u < 1; u += 0.1) rule(E.g, q(u, 0), q(u, 1), E.L(C.woodDark, pm, -0.4), 0.8, { alpha: 0.5 });
            const lp = q(0.5, 0.5); P.dab(E.g, lp[0], lp[1], sc * 0.22, sc * 0.08, 0, C.tube, { seed: 'porchlamp' });
            S_unit(E, { p: pm, c: lp, r: sc * 0.4, col: css(C.tube) });
        }, 0, [[s * (xp - 0.2), 2.9, pz1 - 0.2], [s * xf, 3.0, pz0 + 0.2]], { mv: { plane: [0, 1, 2.95] } });
        E.put([s * xp, 3.6, (pz0 + pz1) / 2], () => porchGable(E, s, !E.noHands), 0, [[s * (xp - 0.3), 0, pz1 - 0.4], [s * (xp + 0.2), STATION.apex + 0.4, pz0 + 0.4]]);
        // the bench before the front, a red post box at the forecourt's edge, a sand bucket
        E.put(A(1.5, 0.45, 0.6), () => {
            const pm = A(1.5, 0.45, 0.6);
            const bc = pc('#8fb0c8');
            // its steel frame: the legs, the arms, then the slats of the seat and of the back
            for (const a of [0.88, 2.32]) {
                E.line(A(a, 0, 0.72), A(a, 0.44, 0.72), E.L(T.steelDark, pm, 0), w(E, pm, 0.035, 0.8, 4), { dry: 0 });
                E.line(A(a, 0, 0.42), A(a, 0.82, 0.42), E.L(T.steelDark, pm, -0.2), w(E, pm, 0.035, 0.8, 4), { dry: 0 });
                E.line(A(a, 0.62, 0.74), A(a, 0.62, 0.42), E.L(T.steelDark, pm, 0.1), w(E, pm, 0.03, 0.7, 3.5), { dry: 0 });
            }
            for (const [d0, d1] of [[0.74, 0.64], [0.62, 0.52], [0.5, 0.41]]) E.box(A(0.8, 0.42, d0), A(2.4, 0.46, d1), bc, {});
            for (const y of [0.55, 0.7]) E.box(A(0.8, y, 0.43), A(2.4, y + 0.1, 0.4), mix(bc, T.deep, 0.08), {});
            // an advertisement on its back, as station benches have
            const bq = E.lr((u, v) => E.pt(A(lerp(1.1, 2.1, u), lerp(0.56, 0.79, v), 0.435)));
            if (E.sc(pm) > 20) E.text(bq, '山田米店', { u: 0.08, v: 0.86, cw: 0.2, ch: 0.62, col: E.L(pc('#2f4f86'), pm, 0.1), bold: 0.13 });
        }, 0, [[s * (xf - 0.8), 0, z0 - 2.6], [s * (xf - 0.3), 0.9, z0 - 0.6]]);
        E.put([s * (HALF + 0.5), 0.7, z0 - 0.6], () => {
            const p = [s * (HALF + 0.5), 0, z0 - 0.6], sc = E.sc(p), red = pc('#d4433a');
            E.cyl(p, 0.2, 0.2, 1.05, red, { top: red });
            const top = [p[0], 1.05, p[2]], tp = E.pt(top); P.dab(E.g, tp[0], tp[1], sc * 0.42, sc * 0.16, 0, E.L(mix(red, T.white, 0.1), top, 0.5), { seed: 'pbtop' });
            const sq = E.lr((u, v) => E.pt([p[0] - s * 0.2, lerp(0.78, 0.86, v), p[2] + lerp(0.12, -0.12, u)]));
            poly(E.g, rect(sq, 0, 1, 0, 1), E.L(T.deep, p, -0.5));
            const pq = E.lr((u, v) => E.pt([p[0] - s * 0.201, lerp(0.45, 0.65, v), p[2] + lerp(0.1, -0.1, u)]));
            poly(E.g, rect(pq, 0, 1, 0, 1), E.L(T.white, p, 0.2), 0.9);
        }, 0, [[s * (HALF + 0.2), 0, z0 - 0.9], [s * (HALF + 0.8), 1.3, z0 - 0.3]]);
        // the block wall at the forecourt's far end (a cat sits on it, bar 41)
        E.put(A(len + 0.75, 0.6, 0), () => blockWall(E, faceOf(s, HALF, z1 - 0.6), 0, 1.0, 1.1, 'stnw', {
            // an enamel plate screwed to it (the bicycle park is the other way), a chalk mark, a rusted hook
            dress: (Aw, pm, sc) => {
                const q = qOf(E, Aw, 0.42, 0.9, 0.55, 0.82, 0.006);
                poly(E.g, rect(q, 0, 1, 0, 1), E.L(T.white, pm, 0.35));
                poly(E.g, rect(q, 0, 1, 0, 0.28), E.L(pc('#2d5aa6'), pm, 0.1));
                for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(E.g, a, b, E.L(T.deep, pm, -0.2), clamp(sc * 0.008, 1, 2), { dry: 0, alpha: 0.7 });
                if (sc > 20) E.text(q, '→ジテンシャ', { u: 0.06, v: 0.92, cw: 0.15, ch: 0.5, col: E.L(pc('#2d5aa6'), pm, 0), bold: 0.13 });
                for (const u of [0.04, 0.96]) { const p = q(u, 0.5); P.dab(E.g, p[0], p[1], sc * 0.012, sc * 0.012, 0, E.L(T.rust, pm, 0), { seed: 'pl' + u }); }
                E.line(Aw(0.85, 0.82, 0.006), Aw(0.85, 0.55, 0.006), E.L(T.rust, pm, -0.1), clamp(sc * 0.01, 1, 2.5), { alpha: 0.45, dry: 0.5, t1: 0.2 });
                if (sc > 30) P.stroke(E.g, [E.pt(Aw(0.12, 0.38, 0.005)), E.pt(Aw(0.2, 0.44, 0.005)), E.pt(Aw(0.3, 0.36, 0.005))], clamp(sc * 0.008, 1, 2), E.L(T.white, pm, 0.5), { t0: 0.8, t1: 0.4, alpha: 0.5 });
            },
        }), 0, [[s * (HALF - 0.2), 0, z1 - 1.7], [s * (HALF + 0.3), 1.3, z1 - 0.5]]);
        // a bicycle leant against it, along it, its front wheel turned in
        E.put([s * (HALF - 0.32), 0.5, z1 - 1.2], () => K.bicycle(E, [s * (HALF - 0.3), 0, z1 - 0.65], s > 0 ? -Math.PI / 2 - 0.04 : Math.PI / 2 + 0.04, pc('#6f8f6a'), { r: 0.31 }), 0, [[s * (HALF - 0.8), 0, z1 - 1.9], [s * (HALF + 0.1), 1.2, z1 - 0.4]]);
        E.tag = 'win';
        E.put(A(len - 1.2, 1.5, 0.06), () => windowOn(E, A, len - 1.9, len - 0.5, 1.0, 2.1, 'stn-w', { litOnly: true, frost: true }), 0, [[s * (xf - 0.2), 0.8, z1 + 0.3], [s * (xf + 0.1), 2.3, z1 + 2.1]]);
        E.tag = null;
    }
    // the porch's gable to the road: its boards, the bargeboards, the clock in it (o.hands: paint the
    // hands at 5:47; the insert draws them live), the beam with the name board, the posts
    function porchGable(E, s, hands) {
        const { g } = E, xp = STATION.xf - STATION.porch, pz0 = STATION.pz0, pz1 = STATION.pz1, y0 = 2.95, ya = STATION.apex, zm = (pz0 + pz1) / 2;
        const G = (z, y, d = 0) => [s * (xp - d), y, z], pm = G(zm, 3.6), sc = E.sc(pm), cream = pc('#efe6cf');
        // the gable's triangle of boards
        E.fill([G(pz0, y0), G(pz1, y0), G(zm, ya)], E.L(cream, pm, 0.1));
        if (sc > 14) for (let z = pz0 - 0.12; z > pz1; z -= 0.12) { const yt = ya - (Math.abs(z - zm) / ((pz0 - pz1) / 2)) * (ya - y0); E.line(G(z, y0, 0.002), G(z, yt, 0.002), E.L(mix(cream, T.deep, 0.32), pm, -0.2), clamp(sc * 0.01, 1, 2.4), { alpha: 0.7, dry: 0.2, seed: z }); }
        // the shade the bargeboards and the roof's edge cast down the boards, the rain's streaks
        for (const ze of [pz0, pz1]) E.fill([G(ze, y0, 0.003), G(zm, ya, 0.003), G(zm, ya - 0.3, 0.003), G(ze + (zm - ze) * 0.12, y0, 0.003)], E.L(mix(cream, T.deep, 0.45), pm, -0.4), 0.45);
        if (sc > 14) { const r = P.rng('rd/gbl'); for (let k = 0; k < 14; k++) { const z = lerp(pz0 - 0.3, pz1 + 0.3, r()), yt = ya - (Math.abs(z - zm) / ((pz0 - pz1) / 2)) * (ya - y0) - 0.15; E.line(G(z, yt, 0.004), G(z, yt - 0.3 - r() * 0.7, 0.004), E.L(mix(cream, T.tar, 0.5), pm, -0.3), clamp(sc * (0.015 + 0.03 * r()), 0.8, 5), { alpha: 0.2 + 0.15 * r(), dry: 0.6, seed: k }); } }
        // a louvred vent high in the gable
        const vy = 4.02, vq = E.lr((u, v) => E.pt(G(lerp(zm + 0.22, zm - 0.22, u), lerp(vy, vy + 0.3, v), 0.01)));
        poly(g, rect(vq, -0.08, 1.08, -0.1, 1.1), E.L(C.woodDark, pm, 0));
        poly(g, rect(vq, 0, 1, 0, 1), E.L(mix(T.deep, C.woodDark, 0.3), pm, -0.5));
        if (sc > 20) for (let v = 0.12; v < 1; v += 0.22) poly(g, [vq(0, v), vq(1, v), vq(1, v + 0.1), vq(0, v + 0.1)], E.L(mix(cream, C.woodDark, 0.5), pm, 0.2));
        // the bargeboards and the roof's edge over them
        for (const ze of [pz0 + 0.25, pz1 - 0.25]) {
            E.line(G(ze, y0 - 0.08, 0.06), G(zm, ya + 0.12, 0.06), E.L(mix(pc('#6c7891'), T.deep, 0.3), pm, 0.2), w(E, pm, 0.16, 1.2, 14), { dry: 0 });
            E.line(G(ze, y0 - 0.12, 0.08), G(zm, ya + 0.02, 0.08), E.L(C.woodDark, pm, 0.1), w(E, pm, 0.08, 0.8, 8), { dry: 0 });
        }
        const ap = E.pt(G(zm, ya + 0.12, 0.07)); P.dab(g, ap[0], ap[1], sc * 0.14, sc * 0.12, 0, E.L(mix(pc('#6c7891'), T.deep, 0.4), pm, 0.2), { seed: 'apex' });
        // the beam with the name board
        E.box(G(pz0 + 0.05, y0 - 0.32, 0.12), G(pz1 - 0.05, y0 + 0.02, -0.02), C.woodDark, {});
        const nq = E.lr((u, v) => E.pt(G(lerp(pz0 - 0.25, pz1 + 0.25, u), lerp(y0 - 0.3, y0 - 0.02, v), 0.121)));
        poly(g, rect(nq, 0, 1, 0, 1), E.L(T.white, pm, 0.3));
        E.text(nq, 'カモメ', { u: 0.2, v: 0.88, cw: 0.19, ch: 0.76, col: E.L(T.ink, pm, 0), bold: 0.15 });
        // the posts
        for (const z of [pz0 - 0.05, pz1 + 0.05]) E.box(G(z + 0.08, 0, 0.08), G(z - 0.08, y0 - 0.3, -0.08), C.woodDark, {});
        clockFace(E, s, hands ? { h: CLOCK.h, m: CLOCK.m } : null);
    }
    // The clock: a round steel case on the gable, a white face with its minute ticks and figures,
    // the glass's shine; its hands (at h:m) if asked
    function clockFace(E, s, hm) {
        const { g } = E, { x, y, z, r } = CLOCK, C0 = [s * x, y, z], sc = E.sc(C0);
        const at = (a, rr, d = 0) => [s * (x - d), y + Math.cos(a) * rr, z - Math.sin(a) * rr * s * (E.eye[0] < x * s ? 1 : -1)];
        // (a is clockwise from twelve as we face it: from the road the face's right is −z)
        const ring = (rr, d) => Array.from({ length: 40 }, (_, i) => E.pt(at((i / 40) * Math.PI * 2, rr, d)));
        // its shadow on the boards (the sky's light from above), the case's side, then its front
        { const sh0 = ring(r * 1.2, 0.002).map((p) => [p[0] + sc * 0.03, p[1] + sc * 0.07]); P.path(g, sh0); g.fillStyle = css(E.L(pc('#5b5048'), C0, -0.5), 0.38); g.fill(); }
        P.path(g, ring(r * 1.16, 0.0)); g.fillStyle = css(E.L(pc('#2b3039'), C0, -0.3)); g.fill();
        P.path(g, ring(r * 1.16, 0.05)); g.fillStyle = css(E.L(pc('#3d4350'), C0, 0)); g.fill();
        P.path(g, ring(r * 1.1, 0.07)); g.fillStyle = css(E.L(pc('#b9bec6'), C0, 0.3)); g.fill();
        P.path(g, ring(r, 0.08)); g.fillStyle = css(E.night ? mix(pc('#f6f1e2'), C.lit, 0.25) : E.L(pc('#f6f2e8'), C0, 0.5)); g.fill();
        const ink = E.night ? pc('#2b2b33') : E.L(pc('#24242c'), C0, 0);
        for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, big = i % 5 === 0; rule(g, E.pt(at(a, r * (big ? 0.8 : 0.88), 0.081)), E.pt(at(a, r * 0.94, 0.081)), ink, Math.max(0.5, sc * r * (big ? 0.045 : 0.015)), { dry: 0 }); }
        if (sc * r > 18) for (let i = 1; i <= 12; i++) {
            const a = (i / 12) * Math.PI * 2, c = E.pt(at(a, r * 0.66, 0.081)), str = String(i), cw = sc * r * 0.14, ch = sc * r * 0.2, wdt = cw * str.length * 1.05;
            P.letter(g, str, { o: [c[0] - wdt / 2, c[1] - ch / 2], u: [cw, 0], v: [0, ch] }, { col: ink, w: Math.max(0.6, sc * r * 0.028), seed: 'clk' + i, jitter: 0.008 });
        }
        if (hm) clockHands(g, (p) => E.pt(p), at, sc, hm.h, hm.m, ink);
        // the glass's shine
        const sh = [E.pt(at(-0.9, r * 0.9, 0.09)), E.pt(at(-0.5, r * 0.95, 0.09)), E.pt(at(-0.7, r * 0.45, 0.09))];
        P.path(g, sh); g.fillStyle = css(T.white, 0.18); g.fill();
        // the bracket under it
        E.box([s * (x - 0.02), y - r * 1.3, z + 0.05], [s * (x + 0.06), y - r * 1.1, z - 0.05], T.steelDark, {});
    }
    // the hands at h:m (fractional), on a face given by at(angle, radius, d)
    function clockHands(g, pt, at, sc, h, m, ink) {
        const { r } = CLOCK, am = (m / 60) * Math.PI * 2, ah = ((h % 12) / 12 + m / 720) * Math.PI * 2;
        const hand = (a, len, tail, wd) => { const p0 = pt(at(a + Math.PI, r * tail, 0.085)), p1 = pt(at(a, r * len, 0.085)); P.stroke(g, [p0, p1], Math.max(0.8, sc * r * wd), ink, { t0: 1, t1: 0.55 }); };
        hand(ah, 0.52, 0.12, 0.085);
        hand(am, 0.8, 0.14, 0.06);
        const c = pt(at(0, 0, 0.086)); P.dab(g, c[0], c[1], sc * r * 0.1, sc * r * 0.1, 0, ink, { seed: 'hub' });
    }

    // ------------------------------------------------------------------ the bicycle park and the verge
    // A rack of bicycles parked slantwise along the line (a cat under one), behind them the shed
    // with its corrugated roof on steel posts (a cat on its edge), more bicycles in its shade.
    const SHED = { xf: HALF + 1.4, xb: HALF + 5.0, z0: -98.2, z1: -105.4, yf: 2.25, yb: 2.7 };
    const BIKES = [[-98.6, 'silver'], [-99.25, 'red'], [-99.95, 'blue'], [-100.6, 'cream'], [-101.3, 'silver'], [-102.0, 'green'], [-102.7, 'red'], [-103.5, 'navy'], [-104.3, 'silver']];
    function bikes(E, L) {
        const { s, z0, z1 } = L, A = faceOf(s, HALF, z0);
        // the rack's rail
        E.put([s * (HALF + 0.95), 0.3, (z0 + z1) / 2], () => {
            const pm = [s * (HALF + 0.95), 0.3, (z0 + z1) / 2];
            E.line([s * (HALF + 0.95), 0.32, z0 - 0.6], [s * (HALF + 0.95), 0.32, z1 + 1.4], E.L(T.steel, pm, 0.3), w(E, pm, 0.04, 0.6, 4), { dry: 0 });
            for (let z = z0 - 0.6; z > z1 + 1.3; z -= 1.4) E.line([s * (HALF + 0.95), 0, z], [s * (HALF + 0.95), 0.32, z], E.L(T.steelDark, pm, 0), w(E, pm, 0.035, 0.6, 3), { dry: 0 });
        }, 0, [[s * (HALF + 0.9), 0, z1], [s * (HALF + 1.0), 0.4, z0]]);
        BIKES.forEach(([z, col], i) => E.put([s * (HALF + 0.5), 0.5, z], () => K.bicycle(E, [s * (HALF + 0.25), 0, z + 0.25], s > 0 ? -0.55 : Math.PI + 0.55, T[col] ?? T.steel, { r: 0.31, basket: i % 3 !== 1 }), 0, [[s * (HALF + 0.1), 0, z - 0.6], [s * (HALF + 1.4), 1.2, z + 0.6]]));
        // the shed: its roof (seen from under it) on its posts, the bicycles in its shade, its tube
        const { xf, xb, yf, yb } = SHED, sz0 = SHED.z0, sz1 = SHED.z1;
        E.put([s * xf, yf, (sz0 + sz1) / 2], () => {
            const q = (u, v) => E.pt([s * lerp(xf - 0.2, xb, v), lerp(yf, yb, v), lerp(sz0 + 0.2, sz1 - 0.2, u)]), pm = [s * (xf + 1), yf, (sz0 + sz1) / 2], sc = E.sc(pm);
            const see = E.eye[1] < yf;
            poly(E.g, rect(q, 0, 1, 0, 1), E.L(see ? pc('#a9b8bd') : pc('#c9d2d0'), pm, see ? -0.5 : 0.4));
            if (sc > 8) for (let u = 0; u < 1; u += 0.09 / (sz0 - sz1)) rule(E.g, q(u, 0), q(u, 1), E.L(mix(pc('#a9b8bd'), T.deep, 0.3), pm, -0.5), clamp(sc * 0.01, 0.4, 1.6), { alpha: 0.45 });
            E.line([s * (xf - 0.2), yf, sz0 + 0.2], [s * (xf - 0.2), yf, sz1 - 0.2], E.L(T.steel, pm, 0.2), w(E, pm, 0.07, 0.8, 7), { dry: 0 });
            for (let k = 0; k < 6; k++) E.line([s * (xf - 0.2), yf - 0.01, sz0 - 1 - k * 1.1], [s * (xf - 0.2), yf - 0.4 - 0.3 * (k % 2), sz0 - 1.1 - k * 1.1], E.L(T.rust, pm, 0), w(E, pm, 0.03, 0.5, 3), { alpha: 0.35, dry: 0.4 });
            const tp = q(0.5, 0.3); P.dab(E.g, tp[0], tp[1], sc * 0.6, sc * 0.05, 0, C.tube, { seed: 'shedtube' });
            S_unit(E, { p: [s * (xf + 1), yf, (sz0 + sz1) / 2], c: tp, r: sc * 0.6, col: css(C.tube) });
        }, 0, [[s * (xf - 0.3), yf - 0.4, sz1], [s * (xb + 0.1), yb + 0.1, sz0]], { mv: { plane: [yb - yf, -(s * xb - s * (xf - 0.2)), (yb - yf) * s * (xf - 0.2) - (s * xb - s * (xf - 0.2)) * yf] } });
        E.put([s * xf, 1.1, (sz0 + sz1) / 2], () => {
            const pm = [s * xf, 1.1, (sz0 + sz1) / 2];
            for (let z = sz0; z >= sz1 - 0.01; z -= 2.4) E.line([s * xf, 0, z], [s * xf, yf, z], E.L(T.steel, pm, 0.1), w(E, pm, 0.07, 0.7, 7), { dry: 0 });
        }, 0, [[s * (xf - 0.1), 0, sz1], [s * (xf + 0.1), yf, sz0]]);
        const r = P.rng('rd/shedbikes');
        for (let z = sz0 - 0.4; z > sz1 + 0.3; z -= 0.55) { const col = ['silver', 'navy', 'red', 'cream', 'green'][Math.floor(r() * 5)]; E.put([s * (xf + 0.8), 0.5, z], () => K.bicycle(E, [s * (xf + 0.4), 0, z], s > 0 ? 0.15 : Math.PI, mix(T[col] ?? T.steel, T.deep, 0.35), { r: 0.31, basket: false }), 0, [[s * (xf + 0.2), 0, z - 0.6], [s * (xf + 2.2), 1.2, z + 0.6]]); }
        // the back of the shed: a wall of corrugated sheet, lapped, rusted at its foot, lit from
        // the tube under the roof at night, a notice for the bicycles on it
        E.put([s * xb, 1.3, (sz0 + sz1) / 2], () => {
            const A2 = faceOf(s, xb, sz0), len = sz0 - sz1, pm = A2(len / 2, 1.2), q = qOf(E, A2, 0, len, 0, yb, 0.001), sc = E.sc(pm), sheet = pc('#a3b3b6'), r2 = P.rng('rd/shedw');
            grade(E.g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(sheet, pm, E.night ? -0.1 : -0.3), E.L(sheet, pm, -0.5), E.L(mix(sheet, T.rust, 0.3), pm, -0.6)], { seed: 'rd/shedw', drift: 0.04, streak: 0.6 });
            if (E.night) P.glow(E.g, ...q(0.5, 0.85), sc * 3.2, sc * 1.3, C.tube, 0.22, 'screen');
            if (sc > 8) for (let u = 0; u < 1; u += 0.15 / len) { rule(E.g, q(u, 0), q(u, 1), E.L(mix(sheet, T.deep, 0.5), pm, -0.6), clamp(sc * 0.018, 1.1, 2.4), { alpha: 0.55 }); rule(E.g, q(u + 0.06 / len, 0), q(u + 0.06 / len, 1), E.L(mix(sheet, T.white, 0.4), pm, -0.1), clamp(sc * 0.012, 0.9, 1.8), { alpha: 0.35 }); }
            for (let a = 2.4; a < len; a += 2.4) rule(E.g, q(a / len, 0), q(a / len, 1), E.L(mix(sheet, T.deep, 0.6), pm, -0.6), clamp(sc * 0.03, 1.2, 4), { alpha: 0.7 });
            for (let k = 0; k < Math.round(len * 3); k++) { const a = r2() * len; E.line(A2(a, 0.02, 0.003), A2(a, 0.2 + r2() * 0.7, 0.003), E.L(T.rust, pm, -0.2), clamp(sc * (0.03 + 0.05 * r2()), 1, 7), { alpha: 0.3 + 0.25 * r2(), dry: 0.15, t1: 0.2 }); }
            const nq = qOf(E, A2, len * 0.42, len * 0.42 + 0.7, 1.2, 1.7, 0.004);
            poly(E.g, rect(nq, 0, 1, 0, 1), E.L(T.white, pm, E.night ? 0.2 : -0.1));
            poly(E.g, rect(nq, 0, 1, 0.78, 1), E.L(pc('#2d5aa6'), pm, 0));
            if (sc > 14) E.text(nq, 'ジテンシャ', { u: 0.06, v: 0.68, cw: 0.17, ch: 0.3, col: E.L(T.ink, pm, 0), bold: 0.13 });
        }, 0, [[s * (xb - 0.1), 0, sz1], [s * (xb + 0.1), yb, sz0]]);
    }
    // shrubs on the grass, the railway's fence along z = −115.5, the warning sign for the crossing
    // (the grass is left open along the green light's bearing from the walk in bars 47–48, where it sets)
    function verge(E, L) {
        const { s, z0, z1 } = L;
        for (const [x, z, R, k] of [[HALF + 1.2, -107.2, 0.8, 0], [HALF + 3.0, -107.7, 1.0, 1], [HALF + 0.7, -106.6, 0.55, 2], [HALF + 6.2, -109.5, 1.15, 3], [HALF + 7.5, -108.6, 1.4, 4]]) {
            E.put([s * x, 0.6, z], () => shrub(E, [s * x, 0, z], R, 'vg' + k), 0, [[s * (x - R), 0, z - R], [s * (x + R), R * 1.4, z + R]]);
        }
        // the fence: concrete posts, three steel rails, the mesh, from the line out (square to the road)
        const zw = -115.5;
        E.put([s * (HALF + 6), 0.7, zw], () => {
            const pm = [s * (HALF + 6), 0.7, zw], sc = E.sc(pm);
            const xe = E.c.view.rig ? PLAT.x0 : 60, q = (u, v) => E.pt([s * lerp(HALF + 0.2, xe, u), lerp(0, 1.3, v), zw]);
            poly(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#6f7e6c'), pm, -0.3), 0.28);
            for (const v of [0.1, 0.55, 1]) rule(E.g, q(0, v), q(1, v), E.L(T.steel, pm, 0.2), w(E, pm, 0.03, 0.5, 3), { dry: 0 });
            for (let x = HALF + 0.2; x < xe + 0.01; x += xe < 10 ? 0.9 : 2) E.box([s * (x - 0.06), 0, zw - 0.06], [s * (x + 0.06), 1.4, zw + 0.06], C.lid, {});
        }, 0, [[s * HALF, 0, zw - 0.2], [s * 60, 1.5, zw + 0.2]], { mv: { zw }, at: zw + 6 });
        if (E.c.view.rig) {
            // the line's relay cabinet by the ramp's foot, on its plinth, its door and vents; susuki along the fence
            const cx0 = HALF + 0.9, cz = -113.05;
            E.put([s * (cx0 + 0.4), 0.8, cz], () => {
                const p = [s * (cx0 + 0.4), 0.8, cz], sc = E.sc(p), ccol = pc('#a7b3a6');
                E.box([s * cx0 - 0.1, 0, cz - 0.42], [s * (cx0 + 0.9), 0.18, cz + 0.42], pc('#b5ada2'), {});
                E.box([s * cx0, 0.18, cz - 0.35], [s * (cx0 + 0.8), 1.62, cz + 0.35], ccol, { k: 0.1 });
                E.box([s * cx0 - 0.05, 1.62, cz - 0.4], [s * (cx0 + 0.85), 1.7, cz + 0.4], mix(ccol, T.deep, 0.2), {});
                const q = E.lr((u, v) => E.pt([s * cx0 - 0.005, lerp(0.3, 1.5, v), lerp(cz + 0.3, cz - 0.3, u)]));
                for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)], [q(0.5, 0), q(0.5, 1)]]) rule(E.g, a, b, E.L(mix(ccol, T.deep, 0.5), p, -0.3), clamp(sc * 0.012, 1, 2.5), { dry: 0, alpha: 0.75 });
                if (sc > 20) for (let v = 0.75; v < 0.95; v += 0.05) rule(E.g, q(0.1, v), q(0.4, v), E.L(mix(ccol, T.deep, 0.5), p, -0.3), 1, { dry: 0, alpha: 0.6 });
                if (sc > 20) { const nq = E.lr((u, v) => E.pt([s * cx0 - 0.008, lerp(0.95, 1.12, v), lerp(cz - 0.05, cz - 0.27, u)])); poly(E.g, rect(nq, 0, 1, 0, 1), E.L(pc('#f2cf3c'), p, 0.2)); E.text(nq, 'キケン', { u: 0.1, v: 0.82, cw: 0.26, ch: 0.66, col: E.L(T.ink, p, 0), bold: 0.14 }); }
                for (let k = 0; k < 4; k++) E.line([s * (cx0 + 0.1 + k * 0.05), 1.6, cz + 0.35], [s * (cx0 + 0.1 + k * 0.05), 1.9 - k * 0.04, cz + 0.36], E.L(T.rust, p, -0.2), clamp(sc * 0.02, 0.8, 2), { alpha: 0.3, dry: 0.5 });
            }, 0, [[s * (cx0 - 0.2), 0, cz - 0.5], [s * (cx0 + 1), 1.8, cz + 0.5]]);
            for (const [x, z, k] of [[HALF + 0.3, -113.9, 0], [HALF + 5.9, -113.45, 1], [HALF + 7.8, -110.9, 2], [HALF + 9.8, -111.6, 3], [HALF + 2.0, -108.7, 4]]) E.put([s * x, 0.7, z], () => susuki(E, [s * x, 0, z], 'ss' + k), 0, [[s * (x - 0.8), 0, z - 0.6], [s * (x + 0.8), 1.9, z + 0.6]]);
        }
        // the sign: a yellow diamond with a train on it, on its pole by the line
        E.put([s * (HALF - 0.15), 2.0, -108.5], () => {
            const p = [s * (HALF - 0.15), 0, -108.5], sc = E.sc(p);
            E.line(p, [p[0], 2.6, p[2]], E.L(T.steel, p, 0.2), w(E, p, 0.05, 0.6, 5), { dry: 0 });
            const c0 = [p[0], 2.35, p[2]], dm = (a, b) => E.pt([p[0] - s * 0.03, c0[1] + b, p[2] - a]);
            const pts = [dm(0, 0.42), dm(0.42, 0), dm(0, -0.42), dm(-0.42, 0)];
            P.path(E.g, pts); E.g.fillStyle = css(E.L(pc('#f2cf3c'), c0, 0.3)); E.g.fill();
            E.g.lineWidth = Math.max(1, sc * 0.03); E.g.strokeStyle = css(E.L(T.ink, c0, 0)); E.g.stroke();
            if (sc > 10) {
                // the steam engine of the warning sign (facing left): boiler, chimney, dome, cab with its
                // window, the running board, the cowcatcher, four wheels
                const ink = css(E.L(T.ink, c0, 0)), fillP = (pts) => { P.path(E.g, pts); E.g.fillStyle = ink; E.g.fill(); };
                const R = (a0, a1, b0, b1) => [dm(a0, b0), dm(a1, b0), dm(a1, b1), dm(a0, b1)];
                fillP(R(-0.19, 0.06, -0.05, 0.07));
                fillP([dm(-0.19, -0.05), dm(-0.19, 0.07), dm(-0.215, 0.05), dm(-0.22, 0.01), dm(-0.215, -0.03)]);
                fillP([dm(-0.165, 0.07), dm(-0.12, 0.07), dm(-0.115, 0.17), dm(-0.17, 0.17)]);
                fillP(R(-0.05, -0.01, 0.07, 0.1));
                fillP(R(0.05, 0.2, -0.05, 0.15));
                fillP(R(0.03, 0.22, 0.15, 0.18));
                fillP(R(-0.22, 0.21, -0.09, -0.05));
                fillP([dm(-0.22, -0.09), dm(-0.255, -0.14), dm(-0.18, -0.14), dm(-0.18, -0.09)]);
                if (sc > 40) { P.path(E.g, R(0.09, 0.16, 0.05, 0.12)); E.g.fillStyle = css(E.L(pc('#f2cf3c'), c0, 0.3)); E.g.fill(); }
                for (const [a, rr] of [[-0.14, 0.035], [-0.05, 0.05], [0.06, 0.05], [0.17, 0.05]]) { const ctr = dm(a, -0.09 - rr * 0.6), rp = Math.abs(dm(a + rr, 0)[0] - dm(a, 0)[0]); P.path(E.g, P.oval(ctr[0], ctr[1], rp, rp, 14)); E.g.fillStyle = ink; E.g.fill(); }
            }
        }, 0, [[s * (HALF - 0.7), 0, -109], [s * (HALF + 0.4), 2.9, -108]]);
    }
    function susuki(E, p, seed) {
        const { g } = E, r = P.rng('rd/' + seed), sc = E.sc(p), base = E.pt(p);
        for (let i = 0; i < 26; i++) {
            const a = (r() - 0.5) * 1.6, l = 0.6 + r() * 0.8, tip = E.pt([p[0] + Math.sin(a) * l * 0.3, p[1] + l, p[2] + Math.sin(a) * l * 0.7]);
            const mid = [lerp(base[0], tip[0], 0.5) - (tip[0] - base[0]) * 0.2, lerp(base[1], tip[1], 0.55)];
            P.stroke(g, [base, mid, tip], clamp(sc * 0.012, 0.8, 3), E.L(i % 3 ? C.weed : C.weedDark, p, 0.1), { t0: 1, t1: 0.1, alpha: 0.9 });
        }
        for (let i = 0; i < 6; i++) {
            const a = (r() - 0.5) * 1.2, l = 1.3 + r() * 0.5, tip = E.pt([p[0] + Math.sin(a) * 0.5, p[1] + l, p[2] + Math.sin(a) * 0.6]), q = E.pt([p[0] + Math.sin(a) * 0.35, p[1] + l - 0.35, p[2] + Math.sin(a) * 0.45]);
            P.stroke(g, [base, q], clamp(sc * 0.01, 0.8, 2), E.L(C.weedDry, p, 0.2), { t0: 1, t1: 0.6, alpha: 0.9 });
            P.stroke(g, [q, tip], clamp(sc * 0.06, 1.2, 8), E.L(pc('#efe6d2'), p, 0.6), { t0: 0.6, t1: 0.1, alpha: 0.85 });
        }
    }
    function shrub(E, p, R, seed) {
        const { g } = E, r = P.rng('rd/sb' + seed), sc = E.sc(p);
        for (const [k, col, dy] of [[1, C.hedgeDark, 0.2], [0.85, C.hedge, 0], [0.55, C.hedgeLit, -0.25]]) for (let i = 0; i < 34; i++) {
            const a = r() * 6.28, rr = Math.sqrt(r()) * k, q = E.pt([p[0], R * 0.55 + Math.sin(a) * rr * R * 0.55 - dy * R * 0.3, p[2] + Math.cos(a) * rr * R]);
            P.dab(g, q[0], q[1], sc * R * 0.32, sc * R * 0.2, r() * 3, E.L(col, p, -dy * 2), { alpha: 0.92, seed: i });
        }
    }

    // ------------------------------------------------------------------ poles, lamps, wires
    // A concrete pole: tapered, its step bolts, the crossarms and their insulators, a transformer on
    // some, and on the lamps' the arm out over the road with the lamp (its tube is drawn live).
    const POLE_H = 10.5;
    function pole(E, P0) {
        const { g } = E, z = P0.z, x = POLE_X, p = [x, 0, z], sc = E.sc([x, 2, z]), r = P.rng('rd/pole' + z);
        E.cyl(p, 0.17, 0.11, POLE_H, C.pole, { top: C.poleDark, n: 10 });
        if (sc > 12) { for (let k = 0; k < 6; k++) { const y = 0.4 + r() * 3; E.line([x - 0.15, y, z + 0.05], [x - 0.15, y - 0.3 - r() * 0.6, z + 0.05], E.L(T.tar, p, 0), clamp(sc * 0.02, 0.5, 3), { alpha: 0.15, dry: 0.5 }); } E.fill([[x - 0.17, 1.0, z + 0.1], [x - 0.17, 1.0, z - 0.1], [x - 0.15, 1.6, z - 0.09], [x - 0.15, 1.6, z + 0.09]], E.L(pc('#e8e4d4'), p, 0.2)); }
        for (let y = 2.4; y < POLE_H - 0.6; y += 0.45) E.line([x - 0.14, y, z], [x - 0.36, y, z + (y * 7 % 2 > 1 ? 0.1 : -0.1)], E.L(T.steelDark, p, 0), w(E, [x, y, z], 0.025, 0.4, 2.5), { dry: 0 });
        for (const [y, l] of [[POLE_H - 0.35, 1.6], [POLE_H - 1.1, 1.3]]) {
            E.box([x - l / 2, y - 0.05, z - 0.05], [x + l / 2, y + 0.05, z + 0.05], C.poleDark, {});
            for (const u of [-0.45, -0.15, 0.15, 0.45]) { const ip = [x + u * l, y + 0.12, z]; E.cyl([ip[0], y + 0.05, z], 0.04, 0.03, 0.12, pc('#e9e4dc'), { n: 8 }); }
        }
        if (P0.tx) E.cyl([x + 0.35, POLE_H - 3.2, z], 0.24, 0.24, 0.9, pc('#9aa3a8'), { top: pc('#7f878c'), n: 10 });
        if (P0.lamp) {
            const l = P0.lamp, ay = l.y, tip = [x - l.arm, ay + 0.15, z];
            E.line([x - 0.1, ay - 0.15, z], [x - 0.5, ay + 0.2, z], E.L(C.pole, p, 0.2), w(E, [x, ay, z], 0.05, 0.6, 5), { dry: 0 });
            E.line([x - 0.5, ay + 0.2, z], tip, E.L(C.pole, p, 0.2), w(E, [x, ay, z], 0.05, 0.6, 5), { dry: 0 });
            E.line([x - 0.1, ay + 0.35, z], [x - 0.5, ay + 0.2, z], E.L(C.pole, p, 0.2), w(E, [x, ay, z], 0.03, 0.5, 3), { dry: 0 });
            // the lamp's housing: a shallow white cover, open under it (the tube is live)
            E.box([tip[0] - 0.55, ay - 0.02, z - 0.11], [tip[0] + 0.05, ay + 0.12, z + 0.11], C.lampHead, {});
            E.fill([[tip[0] - 0.53, ay - 0.021, z - 0.08], [tip[0] + 0.03, ay - 0.021, z - 0.08], [tip[0] + 0.03, ay - 0.021, z + 0.08], [tip[0] - 0.53, ay - 0.021, z + 0.08]], E.L(pc('#cfd8d4'), p, -0.3));
        }
        // a notice plate, the number on it
        if (sc > 18) { const q = E.lr((u, v) => E.pt([x - 0.13, lerp(2.0, 2.3, v), z + lerp(0.07, -0.07, u)])); poly(g, rect(q, 0, 1, 0, 1), E.L(T.white, p, 0.2)); E.text(q, String(30 + Math.round(-z / 3)), { u: 0.1, v: 0.8, cw: 0.38, ch: 0.5, col: E.L(T.ink, p, 0), min: 1 }); }
    }
    // the wires from pole to pole (a sag in each), on the road's line of poles at x = POLE_X
    const sag = (a, b, u, d) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u) - d * 4 * u * (1 - u), lerp(a[2], b[2], u)];
    function wires(E, z0, z1, x, ys, dd = 0.35) {
        const pm = [x, ys[0], (z0 + z1) / 2];
        for (const [y, dx, d] of ys.map((y, i) => [y, [-0.6, 0.6, -0.3, 0.3, 0][i % 5], dd * (1 + 0.15 * (i % 3))])) {
            const a = [x + dx, y, z0], b = [x + dx, y, z1], pts = [];
            for (let k = 0; k <= 16; k++) pts.push(sag(a, b, k / 16, d));
            E.stroke3(pts, w(E, pm, 0.02, 0.6, 2.2), E.L(C.wire, pm, 0), { t0: 1, t1: 1, alpha: 0.9 });
        }
    }

    // ------------------------------------------------------------------ the back street and the far town
    // tall poles along x = 16 behind the houses, their wires at 8 m (the gulls sit on them)
    function backPoles(E) {
        for (const z of BACK.poles) E.put([BACK.x, 4, z], () => {
            const p = [BACK.x, 0, z];
            E.cyl(p, 0.2, 0.13, BACK.y + 1.2, C.pole, { n: 8 });
            E.box([BACK.x - 0.8, BACK.y - 0.05, z - 0.05], [BACK.x + 0.8, BACK.y + 0.05, z + 0.05], C.poleDark, {});
            E.box([BACK.x - 0.6, BACK.y + 0.65, z - 0.05], [BACK.x + 0.6, BACK.y + 0.75, z + 0.05], C.poleDark, {});
        }, 0, [[BACK.x - 1, 0, z - 0.5], [BACK.x + 1, BACK.y + 1.3, z + 0.5]]);
        for (let i = 0; i < BACK.poles.length - 1; i++) {
            const za = BACK.poles[i], zb = BACK.poles[i + 1];
            E.put([BACK.x, BACK.y, (za + zb) / 2], () => {
                const pm = [BACK.x, BACK.y, (za + zb) / 2];
                for (const [dx, y, d] of [[-0.6, BACK.y + 0.06, 0.55], [0, BACK.y + 0.06, 0.62], [0.6, BACK.y + 0.06, 0.5], [0, BACK.y + 0.76, 0.45]]) {
                    const pts = []; for (let k = 0; k <= 20; k++) pts.push(sag([BACK.x + dx, y, za], [BACK.x + dx, y, zb], k / 20, d));
                    E.stroke3(pts, w(E, pm, 0.022, 0.6, 2), E.L(C.wire, pm, 0), { t0: 1, t1: 1, alpha: 0.85 });
                }
            }, 0, [[BACK.x - 1, BACK.y - 1, zb], [BACK.x + 1, BACK.y + 1, za]]);
        }
    }
    // the far town: low roofs over roofs at x 28–60 in chunks of 8 m (each at its own depth), aerials,
    // a few trees, the bathhouse's chimney; gaps over the single storeys where the light shows
    const FAR = { x0: 27, chunk: 8 };
    function farTown(E, z0, z1) {
        for (let za = z0; za > z1; za -= FAR.chunk) {
            const zb = za - FAR.chunk;
            for (const [band, x0] of [[0, 27], [1, 40]]) E.put([x0, 3, (za + zb) / 2], () => farChunk(E, za, zb, band, x0), 0, [[x0, 0, zb], [x0 + 14, 14, za]]);
        }
        E.put([46, 8, -38], () => {
            const p = [46, 0, -38], sc = E.sc(p), col = pc('#b7a49a');
            E.cyl(p, 0.75, 0.5, 21, col, { top: T.deep, n: 10 });
            for (const y of [6, 12, 18]) E.line([45.2, y, -38], [46.8, y, -38], E.L(mix(col, T.deep, 0.4), p, 0), w(E, [46, y, -38], 0.15, 0.6, 3), { alpha: 0.6 });
            const t = E.pt([46, 21, -38]); P.dab(E.g, t[0], t[1] - sc * 0.6, sc * 1.6, sc * 0.6, -0.3, E.L(pc('#c9c1cc'), p, 0.4), { alpha: 0.35, seed: 'smoke' });
        }, 0, [[45, 0, -39], [47, 22, -37]]);
    }
    function farChunk(E, za, zb, band, x0) {
        const r = P.rng('rd/far' + band + '/' + za), list = [];
        for (let z = za; z > zb; ) {
            const wz = 5 + r() * 5, tall = band === 1 && r() < 0.45, xf = x0 + r() * 3, d = 6 + r() * 3, h = tall ? 5.6 : 2.8, rise = 1.4 + r() * 0.4;
            list.push({ xf, xb: xf + d, za: z, zb: z - wz, h, rise, wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], win: r(), tree: r() < 0.25, k: list.length });
            z -= wz + 0.8 + r() * 2.5;
        }
        for (const b of list) {
            // (nothing on the line's strip, from the platform's back to beyond the far masts, nor on the car park beyond it)
            if (b.za > LOT[1] && b.zb < -112.5) continue;
            if (b.zb < RUN.T + 0.5) continue;   // (nor across the T's road)
            const pm = [b.xf, b.h / 2, (b.za + b.zb) / 2], q = qOf(E, faceOf(1, b.xf, b.za), 0, b.za - b.zb, 0, b.h, 0);
            if (b.tree) { const tp = [b.xf - 1.5, 0, b.za + 1]; for (let i = 0; i < 26; i++) { const a = r() * 6.28, rr = Math.sqrt(r()), p = E.pt([tp[0], 3.4 + Math.sin(a) * rr * 2.2, tp[2] + Math.cos(a) * rr * 2.6]); P.dab(E.g, p[0], p[1], E.sc(tp) * 1.1, E.sc(tp) * 0.7, r(), E.L(i % 3 ? C.pineDark : C.pine, tp, 0.2), { alpha: 0.95, seed: i }); } }
            poly(E.g, rect(q, 0, 1, 0, 1), E.L(b.wall, pm, -0.05));
            const xr = b.xf + (b.xb - b.xf) / 2, ov = 0.4;
            E.fill([[b.xf - ov, b.h, b.za + 0.3], [b.xf - ov, b.h, b.zb - 0.3], [xr, b.h + b.rise, b.zb - 0.3], [xr, b.h + b.rise, b.za + 0.3]], E.L(b.roof, pm, 0.35));
            E.line([b.xf - ov, b.h, b.za + 0.3], [b.xf - ov, b.h, b.zb - 0.3], E.L(mix(b.roof, T.deep, 0.5), pm, -0.3), w(E, pm, 0.12, 0.6, 3), { dry: 0 });
            E.line([xr, b.h + b.rise, b.za + 0.3], [xr, b.h + b.rise, b.zb - 0.3], E.L(mix(b.roof, T.deep, 0.3), pm, 0.2), w(E, pm, 0.15, 0.6, 3), { dry: 0 });
            // windows: dark at dusk, some lit in the night painting
            for (let k = 0; k < (b.h > 4 ? 2 : 1); k++) for (let u = 0.15; u < 0.85; u += 0.35) {
                const lit = E.night && P.rng('fw' + b.k + za + k + u)() < 0.55, v0 = k ? 0.62 : 0.3;
                poly(E.g, rect(q, u, u + 0.16, v0, v0 + 0.2), lit ? mix(C.lit, C.litDeep, 0.3) : E.L(C.glassDusk, pm, 0.3), lit ? 1 : 0.85);
            }
            if (r() < 0.6) { const ap = [xr, b.h + b.rise, b.za - 1]; E.line(ap, [xr, b.h + b.rise + 1.8, ap[2]], E.L(C.wire, pm, 0), w(E, pm, 0.04, 0.5, 1.2), { dry: 0 }); E.line([xr, b.h + b.rise + 1.6, ap[2]], [xr, b.h + b.rise + 1.6, ap[2] - 1.2], E.L(C.wire, pm, 0), w(E, pm, 0.04, 0.5, 1.2), { dry: 0 }); }
        }
    }

    // ------------------------------------------------------------------ the railway, as the walk sees it
    // Past the verge (the rigs only: crossing.js paints the line in its own views, and these follow
    // its plan, mirrored here: RAIL's tracks, ST's platform, its catenary's masts and wires). The
    // platform's end: its back wall to the road with the fence of posts and rails on it, the
    // ramp's handrail, the end's fence and its gate half open, the lamp at the ramp's head, the
    // back of the name board; the masts of the overhead line stepping away along the line on both
    // sides of it, their arms over the tracks, the wires. Beyond the line: a car park, houses, three
    // blocks of flats and the town beyond them, low, with a gap where the green light sets (its
    // bearing from the walk, z = zc − 0.446·(x + 3), is kept clear of anything tall).
    const RAILW = { track: [-118.25, -121.75], mz: [-115.1, -124.9], masts: [-12.5, 37.5, 87.5, 137.5, 187.5, 237.5, 287.5, 337.5, 387.5], i0: 3, wire: 5.2, msg: 6.3, feed: 7.5, top: 7.6 };
    const PLAT = { z0: -116.75, z1: -113.75, x0: 5.6, x1: 92, h: 1.1, top: 12.4 };
    const BEYOND = -125.5, LOT = [-125.5, -138];   // the line's strip ends here; the car park beyond it
    const RAIL_AT = -105;   // where the walk's planes along the line are painted from (bars 44–48)
    const platY = (x) => (x >= PLAT.top ? PLAT.h : lerp(0.04, PLAT.h, clamp((x - PLAT.x0) / (PLAT.top - PLAT.x0))));
    const stagger = (i) => ((i + RAILW.i0) % 2 ? 0.15 : -0.15);   // the contact wire's zigzag, as crossing.js has it
    function railside(E) {
        const { x0, x1, z0, z1, h, top } = PLAT;
        E.put([top - 0.4, 1.4, z1], () => platBack(E), 0, [[x0 - 0.2, 0, z1 - 0.15], [x1, h + 1.6, z1 + 0.1]], { mv: { zw: z1 }, at: RAIL_AT });
        // the line's ground (under everything beyond the verge: a horizontal plane, sheared as the ground's strips are)
        E.put([420, 0, -121], () => lineGround(E), 0, [[4, 0, -232], [420, 0.3, -116.3]], { mv: { plane: [0, 1, 0] }, at: RAIL_AT });
        // the ramp's deck, in its own slope's plane (n·p = k: −0.156 x + y = −0.833)
        const sl = (h - 0.04) / (top - x0);
        E.put([(x0 + top) / 2, 0.6, (z0 + z1) / 2], () => rampDeck(E), 0, [[x0, 0, z0], [top, h + 0.05, z1]], { mv: { plane: [-sl, 1, 0.04 - sl * x0] }, at: RAIL_AT });
        E.put([x0 + 0.02, 0.6, -115.3], () => platEnd(E), 0, [[x0 - 0.1, 0, z0], [x0 + 1.2, 1.3, z1]]);
        E.put([top + 0.4, 2.6, -114.4], () => platLamp(E), 0, [[top - 0.2, 1.0, -115.1], [top + 1.0, 4.6, -113.9]]);
        E.put([top + 4.2, 2.9, -115.15], () => nameBack(E), 0, [[top + 2.8, 1.0, -115.3], [top + 5.6, 3.6, -115.0]], { mv: { zw: -115.15 }, at: RAIL_AT });
        // the masts and their arms, then the wires span by span (each in its own plane along the line)
        RAILW.masts.forEach((mx, i) => {
            if (mx < 0) return;
            for (const zm of RAILW.mz) { const tk = zm > -120 ? RAILW.track[0] : RAILW.track[1]; E.put([mx, 3.8, zm], () => mast(E, mx, zm, i), 0, [[mx - 0.5, 0, Math.min(zm, tk) - 0.3], [mx + 0.5, RAILW.top + 0.3, Math.max(zm, tk) + 0.3]]); }
        });
        for (let i = 0; i < RAILW.masts.length - 1; i++) {
            const a = RAILW.masts[i], b = RAILW.masts[i + 1];
            for (const tz of RAILW.track) E.put([(a + b) / 2, 5.8, tz], () => span(E, a, b, tz, i), 0, [[a, 4.9, tz - 0.4], [b, 6.5, tz + 0.4]], { mv: { zw: tz }, at: RAIL_AT });
            for (const zm of RAILW.mz) E.put([(a + b) / 2, 7.2, zm], () => feeder(E, a, b, zm), 0, [[a, 6.4, zm - 0.1], [b, 7.7, zm + 0.1]], { mv: { zw: zm }, at: RAIL_AT });
        }
        beyond(E);
    }
    // the platform's back to the road: its wall (the ramp's along the slope), the coping, the
    // fence of posts and rails with its mesh, the handrail up the ramp, two boards tied to it
    function platBack(E) {
        const { g } = E, { x0, x1, z1, h, top } = PLAT, Q = (x, y, d = 0) => [x, y, z1 + d], r = P.rng('rd/plat');
        const con = pc('#a8a298'), cop = pc('#d2cdc0');
        // the wall in lengths (each its own distance in the haze)
        const xs = [x0, x0 + 2.2, x0 + 4.5, top]; for (let x = top + 5; x < x1; x += 5) xs.push(x); xs.push(x1);
        for (let k = 0; k < xs.length - 1; k++) {
            const xa = xs[k], xb = xs[k + 1], pm = Q((xa + xb) / 2, 0.5), ya = platY(xa) - 0.07, yb = platY(xb) - 0.07;
            const pts = [Q(xa, 0), Q(xb, 0), Q(xb, yb), Q(xa, ya)].map(E.pt);
            grade(g, pts, E.pt(Q(xa, ya)), E.pt(Q(xa, 0)), [E.L(con, Q(xa, h), 0.05), E.L(con, pm, -0.12), E.L(mix(con, C.tarDark, 0.35), Q(xa, 0), -0.3)], { seed: 'rd/plw' + k, drift: 0.03, streak: 0.6, wob: 0.3, flat: E.sc(pm) < 20 });
            // the coping along its top, catching the light
            E.fill([Q(xa, ya, 0.004), Q(xb, yb, 0.004), Q(xb, yb + 0.1, 0.004), Q(xa, ya + 0.1, 0.004)], E.L(cop, pm, 0.45));
            E.line(Q(xa, ya - 0.01, 0.006), Q(xb, yb - 0.01, 0.006), E.L(mix(con, T.deep, 0.5), pm, -0.4), w(E, pm, 0.025, 1, 2.5), { dry: 0, alpha: 0.7 });
        }
        // its panels' joints, the weep holes with the rust run from them, the weeds at its foot
        for (let x = x0 + 3; x < x1; x += 3) { const p = Q(x, 0.5), sc = E.sc(p); if (sc < 9) break; E.line(Q(x, 0.03, 0.004), Q(x, platY(x) - 0.1, 0.004), E.L(mix(con, T.deep, 0.45), p, -0.4), clamp(sc * 0.012, 1, 2.4), { alpha: 0.7, dry: 0.2, seed: x }); }
        for (let x = x0 + 4.5; x < Math.min(x1, 60); x += 4.5) {
            const p = Q(x, 0.6), sc = E.sc(p), y = Math.min(0.62, platY(x) - 0.3);
            if (sc < 10 || y < 0.2) continue;
            const hq = E.pt(Q(x, y, 0.004)); P.dab(g, hq[0], hq[1], sc * 0.05, sc * 0.05, 0, E.L(T.deep, p, -0.5), { alpha: 0.85, seed: x });
            E.line(Q(x, y - 0.04, 0.005), Q(x + 0.03, 0.05 + r() * 0.15, 0.005), E.L(T.rust, p, -0.2), clamp(sc * 0.06, 1, 6), { alpha: 0.32, dry: 0.5, t1: 0.15 });
        }
        for (let k = 0; k < 240; k++) {
            const x = x0 + Math.pow(r(), 1.6) * 34, p = Q(x, 0.1, 0.15), sc = E.sc(p), q = E.pt(Q(x, r() * 0.32 * Math.min(1, 0.4 + platY(x)), 0.1 + r() * 0.3));
            P.dab(g, q[0], q[1], sc * (0.04 + 0.05 * r()), sc * (0.1 + 0.12 * r()), (r() - 0.5) * 0.6, E.L(r() < 0.35 ? C.weedDry : r() < 0.6 ? C.weedDark : C.weed, p, 0.2), { alpha: 0.85, seed: k });
        }
        // the fence: posts every 2 m, three rails, the mesh between (and its weave, near)
        const fc = pc('#b2b7af'), fy0 = h + 0.3, fy1 = h + 1.45;
        for (let x = top; x < x1; x += 2) {
            const p = Q(x, h + 0.7), sc = E.sc(p);
            E.line(Q(x, h - 0.02), Q(x, h + 1.5), E.L(fc, p, 0.15), clamp(sc * 0.06, 1.1, 5), { dry: 0 });
            if (sc > 12) { const cq = E.pt(Q(x, h + 1.52)); P.dab(g, cq[0], cq[1], sc * 0.05, sc * 0.035, 0, E.L(fc, p, 0.5), { seed: x }); }
        }
        for (let k = 0; k < xs.length - 1; k++) {
            const xa = Math.max(top, xs[k]), xb = xs[k + 1];
            if (xb <= top) continue;
            const pm = Q((xa + xb) / 2, h + 0.9), sc = E.sc(pm);
            poly(g, [Q(xa, fy0, 0.002), Q(xb, fy0, 0.002), Q(xb, fy1, 0.002), Q(xa, fy1, 0.002)].map(E.pt), E.L(pc('#8f948e'), pm, 0.1), 0.2);
            for (const [y, wk] of [[h + 1.45, 0.04], [h + 0.9, 0.03], [h + 0.3, 0.03]]) E.line(Q(xa, y, 0.01), Q(xb, y, 0.01), E.L(fc, pm, 0.35), clamp(sc * wk, 1.1, 4), { dry: 0 });
            if (sc > 30) for (let x = xa; x < xb; x += 0.16) { E.line(Q(x, fy0, 0.004), Q(x + 0.16 * 3, fy1, 0.004), E.L(fc, pm, 0.1), 1, { alpha: 0.22, dry: 0.2 }); E.line(Q(x + 0.16 * 3, fy0, 0.004), Q(x, fy1, 0.004), E.L(fc, pm, 0.1), 1, { alpha: 0.22, dry: 0.2 }); }
        }
        // the handrail up the ramp's back, two rails on five posts
        const hr = pc('#b9beb6'), hd = -0.08;
        for (const y of [0.9, 0.55]) E.line(Q(x0 + 0.1, y, hd), Q(top, h + y, hd), E.L(hr, Q(x0 + 3, 1, 0), 0.4), w(E, Q(x0 + 3, 1), y > 0.6 ? 0.045 : 0.03, 1.1, 5), { dry: 0 });
        for (let k = 0; k <= 4; k++) { const x = lerp(x0 + 0.1, top, k / 4); E.line(Q(x, platY(x), hd), Q(x, platY(x) + 0.92, hd), E.L(hr, Q(x, 1, 0), 0.3), w(E, Q(x, 1), 0.04, 1, 4), { dry: 0 }); }
        // boards tied to the fence, to the road: no bicycles here; a crammer's
        const board = (xa, xb, ya, yb, bg, band, str, ink, seed) => {
            const q = E.lr((u, v) => E.pt(Q(lerp(xa, xb, u), lerp(ya, yb, v), 0.03))), pm = Q((xa + xb) / 2, (ya + yb) / 2), sc = E.sc(pm);
            poly(g, rect(q, 0, 1, 0, 1), E.L(bg, pm, 0.35));
            if (band) poly(g, rect(q, 0, 1, 0.74, 1), E.L(band, pm, 0.2));
            for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(g, a, b, E.L(T.deep, pm, -0.2), clamp(sc * 0.012, 0.8, 2), { dry: 0, alpha: 0.6 });
            if (sc > 12) E.text(q, str, { u: 0.08, v: band ? 0.66 : 0.8, cw: 0.84 / [...str].length, ch: band ? 0.5 : 0.6, col: E.L(ink, pm, 0), bold: 0.13, seed });
            for (const v of [0.85, 0.15]) for (const u of [0.04, 0.96]) { const p = q(u, v); P.dab(g, p[0], p[1], sc * 0.02, sc * 0.02, 0, E.L(T.steelDark, pm, 0), { seed: seed + u + v }); }
        };
        board(top + 5.6, top + 7.4, h + 0.45, h + 1.2, T.white, pc('#c8403a'), 'ジテンシャ', pc('#c8403a'), 'pb1');
        board(top + 13.2, top + 15.6, h + 0.4, h + 1.35, pc('#2f5f8c'), null, 'ジュク', T.white, 'pb2');
    }
    // the line's ground, at y 0: the ballast bed with its rails and the cable trough by it, the far
    // side's verge, the car park's gravel, the fields and lanes of the town beyond (each length
    // its own distance in the haze)
    function lineGround(E) {
        const [b0, b1] = [-116.3, -123.7], xs = [4, 12, 22, 36, 58, 90, 140, 210, 300, 420], quad = (xa, xb, za, zb) => [[xa, 0, za], [xb, 0, za], [xb, 0, zb], [xa, 0, zb]];
        for (let k = 0; k < xs.length - 1; k++) {
            const xa = xs[k], xb = xs[k + 1], xm = (xa + xb) / 2;
            E.fill(quad(xa, xb, b1, -232), E.L(mix(C.weedDark, C.earth, 0.45), [xm, 0, -150], 0.1));
            E.fill(quad(xa, xb, b0, b1), E.L(pc('#8a857b'), [xm, 0, -120], 0.2));
            E.fill(quad(xa, xb, b0 + 0.25, b0 - 0.25), E.L(pc('#b8b2a6'), [xm, 0, b0], 0.3));
            for (const rz of [-117.715, -118.785, -121.215, -122.285]) E.line([xa, 0.02, rz], [xb, 0.02, rz], E.L(pc('#c9ccc8'), [xm, 0, rz], 0.6), w(E, [xm, 0, rz], 0.07, 0.8, 3), { dry: 0 });
        }
        E.fill(quad(22, 58, LOT[0], LOT[1]), E.L(C.gravel, [40, 0, -131], 0));
        // the lanes of the grid beyond (x 48 and 76: crossing.js's), pale strips running away from the line
        for (const lx of [48, 76, 104]) E.fill(quad(lx - 2.2, lx + 2.2, LOT[1] - 1, -232), E.L(pc('#77757a'), [lx, 0, -150], 0));
    }
    // the ramp's deck: worn concrete, its grooves across it against slipping, the tactile strip at its head
    function rampDeck(E) {
        const { x0, z0, z1, top, h } = PLAT, Y = platY, pm = [(x0 + top) / 2, 0.6, (z0 + z1) / 2], sc = E.sc(pm);
        const pts = [[x0, Y(x0), z1], [top, h, z1], [top, h, z0], [x0, Y(x0), z0]];
        E.fill(pts, E.L(pc('#b3ada2'), pm, 0.55));
        if (sc > 8) for (let x = x0 + 0.15; x < top; x += 0.16) E.line([x, Y(x) + 0.005, z1 - 0.05], [x, Y(x) + 0.005, z0 + 0.05], E.L(pc('#8a857c'), pm, 0.2), 1, { alpha: 0.4, dry: 0.3 });
        E.fill([[top - 0.6, Y(top - 0.6) + 0.006, z0 + 0.75], [top, h + 0.006, z0 + 0.75], [top, h + 0.006, z0 + 1.05], [top - 0.6, Y(top - 0.6) + 0.006, z0 + 1.05]], E.L(pc('#d9b33a'), pm, 0.4));
    }
    // the end across the ramp's foot: two posts and three rails, the gate swung half open
    function platEnd(E) {
        const { x0, z0, z1 } = PLAT, x = x0 + 0.02, pm = [x, 0.6, -115.3], col = pc('#c2c6bf'), sc = E.sc(pm);
        for (const z of [z0 + 0.1, z0 + 0.95]) E.line([x, 0, z], [x, 1.15, z], E.L(col, pm, 0.3), w(E, pm, 0.05, 1.2, 5), { dry: 0 });
        for (const y of [1.1, 0.6, 0.15]) E.line([x, y, z0 + 0.1], [x, y, z0 + 0.95], E.L(col, pm, 0.3), w(E, pm, 0.032, 1, 3), { dry: 0 });
        const gz0 = z0 + 1.05, gz1 = z1 - 0.12, gw = gz1 - gz0, ga = 0.55, gq = (u, y) => [x + Math.sin(ga) * gw * u, y, gz1 - Math.cos(ga) * gw * u];
        E.line([x, 0, gz1], [x, 1.2, gz1], E.L(col, pm, 0.3), w(E, pm, 0.055, 1.2, 5), { dry: 0 });
        for (const y of [1.0, 0.12]) E.line(gq(0, y), gq(1, y), E.L(col, pm, 0.35), w(E, pm, 0.03, 1, 3), { dry: 0 });
        if (sc > 20) for (let u = 0.12; u < 1.01; u += 0.125) E.line(gq(u, 0.12), gq(u, 1.0), E.L(col, pm, 0.25), w(E, pm, 0.016, 1, 2), { dry: 0 });
        E.line(gq(1, 0.08), gq(1, 1.04), E.L(col, pm, 0.35), w(E, pm, 0.03, 1, 3), { dry: 0 });
        // a padlock and its chain hanging from the gate's latch
        if (sc > 30) { const p = E.pt(gq(1, 0.62)); P.dab(E.g, p[0], p[1], sc * 0.03, sc * 0.04, 0, E.L(T.brass, pm, 0.3), { seed: 'lock' }); }
    }
    // the platform's lamp: its post at the ramp's head, the arm out over the deck, the fitting (its tube is live)
    function platLamp(E) {
        const lx = PLAT.top + 0.4, lz = PLAT.z1 - 0.25, ly = PLAT.h + 3.3, p = [lx, 2.5, lz], post = pc('#8a9098');
        E.line([lx, PLAT.h, lz], [lx, ly + 0.1, lz], E.L(post, p, 0.2), w(E, p, 0.07, 1.4, 6), { dry: 0 });
        E.line([lx - 0.035, PLAT.h + 0.2, lz], [lx - 0.035, ly, lz], E.L(mix(post, T.white, 0.4), p, 0.6), w(E, p, 0.015, 0.8, 2), { dry: 0, alpha: 0.6 });
        E.line([lx, ly + 0.05, lz], [lx, ly + 0.05, lz - 0.9], E.L(post, p, 0.2), w(E, p, 0.045, 1.1, 4), { dry: 0 });
        E.box([lx - 0.42, ly - 0.1, lz - 1.0], [lx + 0.42, ly + 0.02, lz - 0.8], pc('#d6d8d0'), {});
        E.line([lx - 0.38, ly - 0.11, lz - 0.9], [lx + 0.38, ly - 0.11, lz - 0.9], E.night ? C.tube : E.L(pc('#e4e6dc'), p, 0.3), w(E, p, 0.05, 1.2, 4), { dry: 0 });
    }
    // the name board's back (its face is to the track): grey steel on two posts, its stiffeners
    function nameBack(E) {
        const nx = PLAT.top + 4.2, nz = -115.15, by0 = PLAT.h + 1.35, by1 = PLAT.h + 2.35, bw = 1.25, pm = [nx, 2.9, nz], sc = E.sc(pm), post = pc('#5f6670');
        for (const dx of [-bw + 0.15, bw - 0.15]) E.line([nx + dx, PLAT.h, nz + 0.05], [nx + dx, by1 + 0.05, nz + 0.05], E.L(post, pm, 0.1), w(E, pm, 0.06, 1.2, 5), { dry: 0 });
        const q = E.lr((u, v) => E.pt([lerp(nx - bw, nx + bw, u), lerp(by0, by1, v), nz + 0.02]));
        grade(E.g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(pc('#a2a7a6'), pm, 0.3), E.L(pc('#8f9494'), pm, 0), E.L(pc('#7d8282'), pm, -0.2)], { seed: 'rd/nb', flat: sc < 30 });
        for (const v of [0.22, 0.78]) rule(E.g, q(0, v), q(1, v), E.L(pc('#6b7178'), pm, -0.2), clamp(sc * 0.03, 1, 4), { dry: 0 });
        for (const [a, b] of [[q(0, 0), q(1, 0)], [q(1, 0), q(1, 1)], [q(1, 1), q(0, 1)], [q(0, 1), q(0, 0)]]) rule(E.g, a, b, E.L(pc('#6b7178'), pm, -0.1), clamp(sc * 0.02, 1, 3), { dry: 0 });
        E.line([nx - bw + 0.4, by0 + 0.2, nz + 0.025], [nx - bw + 0.42, by0 - 0.1, nz + 0.025], E.L(T.rust, pm, -0.1), clamp(sc * 0.05, 1, 4), { alpha: 0.35, dry: 0.5 });
    }
    // a mast of the overhead line: its concrete foot, the steel H (its flange to the road), the
    // arms to its track and their insulators, the stay, the registration arm, its number
    function mast(E, mx, zm, i) {
        const { g } = E, tk = zm > -120 ? RAILW.track[0] : RAILW.track[1], inw = zm > -120 ? -1 : 1, p = [mx, 3.8, zm], sc = E.sc(p);
        const col = pc('#9aa09a'), arm = E.L(pc('#5f6664'), p, 0.1), ins = E.L(pc('#c9cdc2'), p, 0.4);
        E.box([mx - 0.32, 0, zm - 0.32], [mx + 0.32, 0.4, zm + 0.32], pc('#aaa498'), {});
        E.box([mx - 0.14, 0.4, zm - 0.15], [mx + 0.14, RAILW.top, zm + 0.15], col, { k: 0.15 });
        E.line([mx - 0.145, 0.45, zm], [mx - 0.145, RAILW.top - 0.05, zm], E.L(mix(col, T.deep, 0.5), p, -0.4), w(E, p, 0.07, 1, 4), { dry: 0, alpha: 0.55 });
        E.line([mx - 0.145, 0.45, zm + 0.14], [mx - 0.145, RAILW.top - 0.05, zm + 0.14], E.L(mix(col, T.white, 0.35), p, 0.6), w(E, p, 0.02, 1, 2), { dry: 0, alpha: 0.8 });
        // the plates the arms are bolted to, the number
        for (const y of [5.55, 6.6]) E.box([mx - 0.17, y - 0.12, zm - 0.18], [mx + 0.17, y + 0.12, zm + 0.18], pc('#7d837e'), {});
        if (sc > 14) E.fill([[mx - 0.15, 2.2, zm - 0.1], [mx - 0.15, 2.2, zm + 0.1], [mx - 0.15, 2.55, zm + 0.1], [mx - 0.15, 2.55, zm - 0.1]], E.L(T.white, p, 0.3));
        // the arms over the track, the stay from the mast's head, the registration arm to the wire
        E.line([mx, 6.6, zm], [mx, 6.3, tk], arm, w(E, p, 0.07, 1.2, 5), { dry: 0 });
        E.line([mx, 5.55, zm], [mx, 5.5, tk + inw * 0.2], arm, w(E, p, 0.055, 1.1, 4), { dry: 0 });
        E.line([mx, RAILW.top - 0.3, zm], [mx, 6.55, zm + (tk - zm) * 0.55], arm, w(E, p, 0.035, 1, 3), { dry: 0 });
        E.line([mx, 5.5, tk + inw * 0.2], [mx, RAILW.wire + 0.03, tk + stagger(i)], arm, w(E, p, 0.03, 1, 2.5), { dry: 0 });
        for (const [y, dz] of [[6.58, 0.45], [5.53, 0.45], [6.36, (tk - zm) * 0.82]]) { const q = E.pt([mx, y, zm + inw * Math.abs(dz)]); P.dab(g, q[0], q[1], sc * 0.07, sc * 0.11, 0, ins, { alpha: 0.95, seed: mx + y + zm }); }
    }
    // a span of a track's wires between two masts: the messenger's sag, the contact wire's zigzag, the droppers
    function span(E, a, b, tz, i) {
        const wc = (p) => E.L(pc('#323844'), p, 0), sa = stagger(i), sb = stagger(i + 1);
        const segs = (f, n, wk) => { for (let k = 0; k < n; k++) { const p = f(k / n), q = f((k + 1) / n); E.line(p, q, wc(p), w(E, p, wk, 1.05, 3.2), { dry: 0 }); } };
        segs((u) => [lerp(a, b, u), RAILW.msg - 0.5 * 4 * u * (1 - u), tz], 24, 0.025);
        segs((u) => [lerp(a, b, u), RAILW.wire, tz + lerp(sa, sb, u)], 12, 0.022);
        for (let k = 1; k < 6; k++) { const u = k / 6, x = lerp(a, b, u), p = [x, RAILW.wire, tz]; if (E.sc(p) < 3) continue; E.line([x, RAILW.msg - 2 * u * (1 - u), tz], [x, RAILW.wire, tz + lerp(sa, sb, u)], wc(p), w(E, p, 0.012, 0.9, 1.6), { dry: 0, alpha: 0.85 }); }
    }
    function feeder(E, a, b, zm) {
        for (let k = 0; k < 24; k++) { const u0 = k / 24, u1 = (k + 1) / 24, p = [lerp(a, b, u0), RAILW.feed - 0.9 * 4 * u0 * (1 - u0), zm], q = [lerp(a, b, u1), RAILW.feed - 0.9 * 4 * u1 * (1 - u1), zm]; E.line(p, q, E.L(pc('#323844'), p, 0), w(E, p, 0.03, 1.1, 3.4), { dry: 0 }); }
    }

    // ------------------------------------------------------------------ beyond the line
    // Blocks of flats: x0 their face to the road's side, za its near end; n floors of balconies
    // (a parapet to each, a fin between), the sliding doors behind them, lit one by one (their own
    // pieces, on winbAt's clock), the end wall with its number, the roof's water tank.
    const BLOCKS = [
        { x0: 90, x1: 102, za: -126, zb: -142, n: 4, num: '2', wall: pc('#dcd6c8'), seed: 'B' },
        { x0: 60, x1: 72, za: -141.5, zb: -167, n: 5, num: '3', wall: pc('#d6d1c6'), seed: 'A' },
        { x0: 142, x1: 154, za: -126, zb: -150, n: 5, num: '5', wall: pc('#d2cdc2'), seed: 'C' },
    ];
    const FLOOR = 2.75, BAY = 4.0, BAL = 1.05;
    const blockH = (D) => 0.4 + D.n * FLOOR + 0.5;
    // the light's bearing from the walk (any of bars 44–48): what stands within 'clear' of it is left out
    const onBearing = (x, za, zb, clear = 4) => [-102, -108.4].some((zc) => { const z = zc - 0.4463 * (x + 3); return z < za + clear && z > zb - clear; });
    function beyond(E) {
        for (const D of BLOCKS) {
            const h = blockH(D), A = faceOf(1, D.x0, D.za), len = D.za - D.zb, bays = Math.floor(len / BAY);
            E.put([D.x0, h / 2, (D.za + D.zb) / 2], () => blockFace(E, D, A, h, len, bays), 1, [[D.x0 - 0.3, 0, D.zb], [D.x0 + 0.3, h + 0.2, D.za]]);
            E.put([D.x0 + 0.6, h / 2, D.za], () => blockEnd(E, D, h), 2, [[D.x0, 0, D.za - 0.2], [D.x1, h + 0.3, D.za + 0.2]], { mv: { zw: D.za }, at: RAIL_AT });
            E.put([D.x0 + 3, h + 1.2, D.za - 4], () => blockTop(E, D, h), 0, [[D.x0 + 1.5, h - 0.2, D.za - 6], [D.x0 + 5, h + 3, D.za - 2]]);
            E.tag = 'winb';
            for (let k = 0; k < D.n; k++) for (let j = 0; j < bays; j++) {
                if (P.rng('bw' + D.seed + k + '/' + j)() < 0.22) continue;   // (nobody home)
                const y0 = 0.4 + k * FLOOR, a = j * BAY + 0.3;
                E.put(A(a + 1.4, y0 + 1.2, 0.02), () => blockWin(E, D, A, a, y0, k, j), 0, [[D.x0 - 0.1, y0, D.za - a - 3.3], [D.x0 + 0.1, y0 + 2.2, D.za - a + 0.1]]);
            }
            E.tag = null;
            E.put(A(len / 2, h / 2, BAL), () => blockBalconies(E, D, A, h, len, bays), 0, [[D.x0 - BAL - 0.2, 0, D.zb], [D.x0, h, D.za]]);
        }
        // the town beyond, low: rows of houses facing the line (the gap on the light's bearing kept)
        for (const x0 of [76, 108, 124, 166, 196, 232, 270]) for (let za = -127; za > -230; za -= 16) E.put([x0, 3, za - 8], () => farRow(E, x0, za, za - 16), 0, [[x0, 0, za - 16], [x0 + 10, 9, za]]);
        // the car park beyond the line: a lamp on its pole, the cars nosed in
        E.put([44, 2.5, -131], () => carPark(E), 0, [[30, 0, LOT[1]], [58, 6, LOT[0]]]);
        // the back street's house behind the bicycle shed (its windows come on as the road's)
        const bk = { s: 1, xf: 18.5, xb: 25.5, za: -96.4, zb: -105.2, h: 5.5, wall: pc('#d8c9b2'), seed: 'bkst', roof: { rise: 1.6, col: pc('#6b6f7e'), over: 0.5, aerial: true }, endWin: false };
        bldg(E, { ...bk, front: (Af) => backFront(E, Af, bk) });
        const Ab = faceOf(1, bk.xf, bk.za);
        E.tag = 'win';
        for (const [a, y0, s0] of [[1.0, 3.3, 'a'], [3.6, 3.3, 'b'], [6.4, 3.3, 'c'], [1.0, 0.9, 'd'], [6.4, 0.9, 'e']]) E.put(Ab(a + 0.6, y0 + 0.6, 0.06), () => windowOn(E, Ab, a, a + 1.3, y0, y0 + 1.2, 'bk' + s0, { litOnly: true, box: 1 }), 0, [[bk.xf - 0.2, y0 - 0.1, bk.za - a - 1.4], [bk.xf + 0.1, y0 + 1.3, bk.za - a + 0.1]]);
        E.tag = null;
    }
    function blockFace(E, D, A, h, len, bays) {
        const { g } = E, pm = A(len / 2, h / 2), sc = E.sc(pm), r = P.rng('rd/blk' + D.seed);
        facade(E, A, 0, len, 0, h, D.wall, 'blk' + D.seed);
        for (let k = 0; k < D.n; k++) for (let j = 0; j < bays; j++) {
            const y0 = 0.4 + k * FLOOR, a = j * BAY + 0.3;
            windowOn(E, A, a, a + 2.6, y0 + 0.1, y0 + 2.05, 'blkd' + D.seed + k + j, { dark: true });
            windowOn(E, A, a + 2.85, a + 3.45, y0 + 1.1, y0 + 2.0, 'blks' + D.seed + k + j, { dark: true, frost: true });
        }
        // the roof's parapet, its coping
        E.fill([A(0, h - 0.5, 0.01), A(len, h - 0.5, 0.01), A(len, h, 0.01), A(0, h, 0.01)], E.L(mix(D.wall, T.white, 0.15), pm, 0.2));
        E.line(A(0, h - 0.5, 0.012), A(len, h - 0.5, 0.012), E.L(mix(D.wall, T.deep, 0.5), pm, -0.4), clamp(sc * 0.03, 1, 3), { dry: 0, alpha: 0.6 });
    }
    // the end wall: plain concrete, rain down it, its number large, a drain pipe, the gas meters at its foot
    function blockEnd(E, D, h) {
        const { g } = E, Z = (x, y, d = 0) => [x, y, D.za + d], pm = Z((D.x0 + D.x1) / 2, h / 2), sc = E.sc(pm), r = P.rng('rd/ble' + D.seed);
        const q = E.lr((u, v) => E.pt(Z(lerp(D.x0, D.x1, u), lerp(0, h, v))));
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [E.L(D.wall, Z(D.x0, h), -0.1), E.L(D.wall, pm, -0.25), E.L(D.wall, Z(D.x0, 0), -0.4)], { seed: 'rd/ble' + D.seed, drift: 0.03, streak: 0.5, wob: 0.4 });
        for (let k = 0; k < 16; k++) { const x = lerp(D.x0 + 0.3, D.x1 - 0.3, r()); E.line(Z(x, h - 0.05, 0.004), Z(x, h - 1 - r() * 5, 0.004), E.L(mix(D.wall, T.tar, 0.5), pm, -0.4), clamp(sc * (0.05 + 0.08 * r()), 1, 6), { alpha: 0.2 + 0.15 * r(), dry: 0.3, seed: k }); }
        for (let y = 0.4 + FLOOR; y < h - 0.6; y += FLOOR) E.line(Z(D.x0, y, 0.004), Z(D.x1, y, 0.004), E.L(mix(D.wall, T.deep, 0.35), pm, -0.4), clamp(sc * 0.02, 1, 2), { alpha: 0.4, dry: 0.3, seed: y });
        // the balconies' ends in section along its edge
        for (let k = 0; k < D.n; k++) { const y0 = 0.4 + k * FLOOR; E.fill([Z(D.x0 - BAL, y0 - 0.12), Z(D.x0, y0 - 0.12), Z(D.x0, y0 + 1.05), Z(D.x0 - BAL, y0 + 1.05)], E.L(mix(D.wall, T.white, 0.12), pm, 0.0)); }
        // the number, large, in the estate's green
        const nq = E.lr((u, v) => E.pt(Z(lerp(D.x0 + 3.5, D.x1 - 3.5, u), lerp(h - 4.6, h - 1.0, v), 0.01)));
        if (sc > 3) E.text(nq, D.num, { u: 0.12, v: 0.95, cw: 0.76, ch: 0.9, col: E.L(pc('#3f7f6a'), pm, 0.2), bold: 0.16, min: 1.5 });
        E.line(Z(D.x1 - 0.4, h, 0.08), Z(D.x1 - 0.4, 0.1, 0.08), E.L(T.tin, pm, -0.1), clamp(sc * 0.09, 1, 6), { dry: 0 });
        E.box(Z(D.x0 + 1.5, 0, 0.3), Z(D.x0 + 3.2, 1.1, 0), pc('#c9c4b8'), {});
    }
    // the water tank on its frame over the stair, the roof's lightning rod
    function blockTop(E, D, h) {
        const x = D.x0 + 3, z = D.za - 4, p = [x, h + 1.2, z], st = pc('#8c9290');
        for (const [dx, dz] of [[-0.9, 0.9], [0.9, 0.9], [-0.9, -0.9], [0.9, -0.9]]) E.line([x + dx, h - 0.4, z + dz], [x + dx, h + 0.9, z + dz], E.L(st, p, 0), w(E, p, 0.08, 1, 3), { dry: 0 });
        E.box([x - 1.1, h + 0.9, z - 1.1], [x + 1.1, h + 2.4, z + 1.1], pc('#d9dcd6'), {});
        E.line([x - 1.1, h + 1.65, z + 1.1], [x - 1.1, h + 1.65, z - 1.1], E.L(pc('#9aa09c'), p, -0.2), w(E, p, 0.05, 1, 2), { dry: 0, alpha: 0.7 });
        E.line([D.x0 + 0.5, h, D.za - 1], [D.x0 + 0.5, h + 2.5, D.za - 1], E.L(st, p, 0), w(E, p, 0.03, 1, 2), { dry: 0 });
    }
    // the balconies over the windows: the slab's edge, the parapet, the fins between flats; the
    // washing left out, a futon over a parapet, the air conditioners' units, pots
    function blockBalconies(E, D, A, h, len, bays) {
        const { g } = E, pm = A(len / 2, h / 2, BAL), sc = E.sc(pm), r = P.rng('rd/bb' + D.seed), pw = mix(D.wall, T.white, 0.18);
        for (let k = 0; k < D.n; k++) {
            const y0 = 0.4 + k * FLOOR, pk = A(len / 2, y0 + 0.5, BAL);
            for (let j = 0; j <= bays; j++) { const a = j * BAY + 0.15; E.fill([A(a, y0 - 0.1, 0), A(a, y0 + FLOOR - 0.1, 0), A(a, y0 + FLOOR - 0.1, BAL), A(a, y0 - 0.1, BAL)], E.L(mix(D.wall, T.deep, 0.15), pk, -0.45)); }
            // the washing on its pole (before the parapet: it hangs behind it)
            for (let j = 0; j < bays; j++) {
                const a = j * BAY + 0.3, roll = r();
                if (roll < 0.3) {
                    E.line(A(a + 0.2, y0 + 1.95, 0.5), A(a + 3.2, y0 + 1.95, 0.5), E.L(T.steelDark, pk, 0.2), clamp(sc * 0.02, 1, 2), { dry: 0 });
                    for (let u = a + 0.35; u < a + 3.1; u += 0.35 + r() * 0.25) { const c0 = TT.cloth[Math.floor(r() * TT.cloth.length)], wd = 0.25 + r() * 0.2; E.fill([A(u, y0 + 1.93, 0.5), A(u + wd, y0 + 1.93, 0.5), A(u + wd, y0 + 1.2 + r() * 0.3, 0.5), A(u, y0 + 1.3 + r() * 0.2, 0.5)], E.L(c0, pk, 0.1)); }
                } else if (roll < 0.55) { E.box(A(a + 2.2, y0, 0.9), A(a + 2.95, y0 + 0.62, 0.55), pc('#e6e4dc'), {}); }
            }
            // the slab's edge, the parapet and its coping
            E.fill([A(0, y0 - 0.14, BAL), A(len, y0 - 0.14, BAL), A(len, y0 + 1.05, BAL), A(0, y0 + 1.05, BAL)], E.L(pw, pk, 0.1));
            E.line(A(0, y0 + 1.04, BAL + 0.01), A(len, y0 + 1.04, BAL + 0.01), E.L(mix(pw, T.white, 0.4), pk, 0.6), clamp(sc * 0.05, 1, 3), { dry: 0 });
            E.line(A(0, y0 - 0.02, BAL + 0.01), A(len, y0 - 0.02, BAL + 0.01), E.L(mix(D.wall, T.deep, 0.45), pk, -0.4), clamp(sc * 0.04, 1, 3), { dry: 0, alpha: 0.6 });
            for (let j = 0; j < bays; j++) {
                const a = j * BAY + 0.3;
                // rain run down the parapet from its coping, a futon aired over it, a pot on it
                for (let m = 0; m < 3; m++) { const u = a + r() * 3.6; E.line(A(u, y0 + 1.0, BAL + 0.01), A(u, y0 + 0.4 + r() * 0.4, BAL + 0.01), E.L(mix(pw, T.tar, 0.5), pk, -0.2), clamp(sc * 0.04, 1, 3), { alpha: 0.25, dry: 0.4 }); }
                if (r() < 0.12) { const c0 = TT.cloth[Math.floor(r() * TT.cloth.length)]; E.fill([A(a + 0.6, y0 + 1.1, BAL + 0.05), A(a + 2.2, y0 + 1.1, BAL + 0.05), A(a + 2.2, y0 + 0.45, BAL + 0.06), A(a + 0.6, y0 + 0.45, BAL + 0.06)], E.L(c0, pk, 0.3)); }
                if (r() < 0.25) { const q = E.pt(A(a + 0.4 + r() * 3, y0 + 1.18, BAL)); P.dab(g, q[0], q[1], sc * 0.18, sc * 0.14, 0, E.L(C.hedge, pk, 0.1), { seed: k * 31 + j }); }
            }
        }
        // the hedge along its foot, the bicycles under the stair's canopy
        for (let k = 0; k < Math.round(len * 3); k++) { const a = r() * len, q = E.pt(A(a, 0.3 + r() * 0.4, BAL + 0.6)); P.dab(g, q[0], q[1], sc * 0.35, sc * 0.22, r(), E.L(r() < 0.5 ? C.hedgeDark : C.hedge, pm, 0), { alpha: 0.95, seed: k }); }
    }
    // a lit door to a balcony: its curtains, a lamp's shade in the room; the small window beside it, sometimes
    function blockWin(E, D, A, a, y0, k, j) {
        if (!E.night) return;
        const { g } = E, pm = A(a + 1.3, y0 + 1, 0), sc = E.sc(pm), r = P.rng('rd/bwn' + D.seed + k + '/' + j), q = qOf(E, A, a, a + 2.6, y0 + 0.1, y0 + 2.05, -0.02);
        const warm = r() < 0.7, lit = warm ? C.lit : pc('#e9f4e4'), deep = warm ? C.litDeep : pc('#b9d6c8');
        grade(g, rect(q, 0, 1, 0, 1), q(0.5, 1), q(0.5, 0), [mix(lit, T.white, 0.25), lit, deep], { seed: 'rd/bwg' + D.seed + k + j, flat: true });
        const cur = C.curtain[Math.floor(r() * C.curtain.length)], dr = r();
        if (dr < 0.5) poly(g, rect(q, dr < 0.25 ? 0 : 0.62, dr < 0.25 ? 0.38 : 1, 0, 1), mix(cur, deep, 0.35), 0.9);
        else poly(g, rect(q, 0, 1, 0, 1), mix(cur, lit, 0.4), 0.55);
        for (const u of [0.5]) rule(g, q(u, 0), q(u, 1), E.L(C.sash, pm, 0.1), clamp(sc * 0.035, 1, 3), { dry: 0 });
        if (r() < 0.5) { const s = qOf(E, A, a + 2.85, a + 3.45, y0 + 1.1, y0 + 2.0, -0.02); poly(g, rect(s, 0, 1, 0, 1), mix(lit, T.white, 0.35), 0.85); }
        S_unit(E, { p: pm, c: q(0.5, 0.75), r: sc * 0.45, col: css(lit) });
    }
    // a row of small houses facing the line: walls, roofs, a window or two lit at night
    function farRow(E, x0, za, zb) {
        const r = P.rng('rd/fr' + x0 + '/' + za);
        for (let z = za; z > zb; ) {
            const wz = 6 + r() * 4, b = { xf: x0 + r() * 2, za: z, zb: z - wz, h: r() < 0.55 ? 5.8 : 3.0, rise: 1.4 + r() * 0.5, wall: WALLS[Math.floor(r() * WALLS.length)], roof: ROOFS[Math.floor(r() * ROOFS.length)], lit: r() };
            z -= wz + 1 + r() * 3;
            if (onBearing(b.xf, b.za, b.zb, b.h > 4 ? 6 : 3) || BLOCKS.some((D) => b.xf + 8 > D.x0 - 2 && b.xf < D.x1 + 2 && b.za > D.zb - 2 && b.zb < D.za + 2)) continue;
            const pm = [b.xf, b.h / 2, (b.za + b.zb) / 2], q = qOf(E, faceOf(1, b.xf, b.za), 0, b.za - b.zb, 0, b.h, 0), xr = b.xf + 3.5;
            poly(E.g, rect(q, 0, 1, 0, 1), E.L(b.wall, pm, -0.05));
            E.fill([[b.xf - 0.4, b.h, b.za + 0.3], [b.xf - 0.4, b.h, b.zb - 0.3], [xr, b.h + b.rise, b.zb - 0.3], [xr, b.h + b.rise, b.za + 0.3]], E.L(b.roof, pm, 0.35));
            E.line([b.xf - 0.4, b.h, b.za + 0.3], [b.xf - 0.4, b.h, b.zb - 0.3], E.L(mix(b.roof, T.deep, 0.5), pm, -0.3), w(E, pm, 0.12, 1, 3), { dry: 0 });
            for (let k = 0; k < (b.h > 4 ? 2 : 1); k++) for (const u of [0.18, 0.6]) {
                const lit = E.night && P.rng('frw' + x0 + za + z + k + u)() < 0.5, v0 = k ? 0.6 : 0.28;
                poly(E.g, rect(q, u, u + 0.2, v0, v0 + 0.2), lit ? mix(C.lit, C.litDeep, 0.3) : E.L(C.glassDusk, pm, 0.3), lit ? 1 : 0.85);
            }
            if (r() < 0.5) { const ap = [xr, b.h + b.rise, b.za - 1]; E.line(ap, [xr, b.h + b.rise + 1.6, ap[2]], E.L(C.wire, pm, 0), w(E, pm, 0.04, 0.8, 1.2), { dry: 0 }); }
        }
    }
    // the car park beyond the line: gravel, a lamp on its pole (warm), cars nosed in to the line
    function carPark(E) {
        const lp = [46, 0, -133.5], p = [46, 3, -133.5], st = pc('#8c9290');
        E.line(lp, [46, 5.2, -133.5], E.L(st, p, 0), w(E, p, 0.08, 1, 3), { dry: 0 });
        E.line([46, 5.1, -133.5], [45.3, 5.2, -133.5], E.L(st, p, 0), w(E, p, 0.05, 1, 2), { dry: 0 });
        E.box([44.9, 5.05, -133.65], [45.5, 5.2, -133.35], pc('#d6d8d0'), {});
        const r = P.rng('rd/cars');
        for (let k = 0; k < 4; k++) {
            const z = LOT[0] - 1.5 - k * 2.7, x = 33 + r() * 2, col = [pc('#c9ccd0'), pc('#8a2f36'), pc('#f1efe8'), pc('#2f4f6f')][k], pm = [x + 2, 0.7, z];
            E.box([x, 0.3, z - 0.85], [x + 4.2, 0.9, z + 0.85], col, { k: 0.1 });
            E.box([x + 0.9, 0.9, z - 0.75], [x + 3.2, 1.45, z + 0.75], mix(col, pc('#3d4a5a'), 0.5), { k: 0.2 });
            for (const dx of [0.7, 3.4]) { const q = E.pt([x + dx, 0.3, z + 0.86]); P.dab(E.g, q[0], q[1], E.sc(pm) * 0.3, E.sc(pm) * 0.3, 0, E.L(T.tyre, pm, -0.4), { seed: k * 3 + dx }); }
        }
    }
    // the back street's house: two storeys, its windows (the lit ones are their own pieces), a
    // balcony with the washing in, an air conditioner's unit, a nameplate by the door
    function backFront(E, Af, b) {
        const { g } = E, pm = Af(4.4, 2.8), sc = E.sc(pm);
        for (const [a, y0, s0] of [[1.0, 3.3, 'a'], [3.6, 3.3, 'b'], [6.4, 3.3, 'c'], [1.0, 0.9, 'd'], [6.4, 0.9, 'e']]) windowOn(E, Af, a, a + 1.3, y0, y0 + 1.2, 'bk' + s0, { dark: true, box: 1 });
        E.box(Af(3.4, 0, 0.02), Af(4.3, 2.0, 0), pc('#8a7a6c'), {});
        E.box(Af(3.3, 3.05, 0.9), Af(5.2, 3.15, 0), pc('#c9c2b6'), {});
        for (let u = 3.4; u < 5.2; u += 0.12) E.line(Af(u, 3.15, 0.88), Af(u, 4.0, 0.88), E.L(T.steel, pm, 0.2), w(E, pm, 0.012, 0.8, 1.5), { dry: 0 });
        E.line(Af(3.3, 4.0, 0.9), Af(5.2, 4.0, 0.9), E.L(T.steel, pm, 0.3), w(E, pm, 0.03, 1, 3), { dry: 0 });
        E.box(Af(5.5, 0.05, 0.5), Af(6.3, 0.68, 0.05), pc('#e6e4dc'), {});
        if (sc > 12) { const q = E.pt(Af(5.9, 0.36, 0.51)); P.dab(g, q[0], q[1], sc * 0.2, sc * 0.2, 0, E.L(pc('#9aa09c'), pm, -0.3), { alpha: 0.8, seed: 'ac' }); }
    }

    // ------------------------------------------------------------------ the ground
    // Between z0 and z1, everything level: the asphalt with its repairs and cracks, the white edge
    // lines, manholes, the gutters' lids, the lots' ground (the forecourt's concrete, the vacant
    // lot's earth, the allotments' furrows, the shop's floor lit by its tubes, the verge's grass),
    // the far fields under the far town.
    const MANHOLES = [[1.0, -14.5], [-0.8, -38.0], [1.1, -61.0], [-0.9, -84.2], [0.9, -104.6]];
    // The road's wear, laid cell by cell (6 m of road each, its own seed), so that a strip of a pan
    // and a whole view paint the same road: patches of newer and older asphalt with their tarred
    // seams, a trench made good across a lane, cracks run with tar, oil, the grit of the surface,
    // a steel grating over the gutter now and then. Everything is cut to z from za down to zb.
    function asphalt(E, za, zb) {
        const { g } = E, cut = (a, b) => [Math.min(za, a), Math.max(zb, b)], xa = HALF - 0.35, quad = (x0, x1, a, b, y = 0) => [[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]];
        const seam = (pts, sc, k) => E.stroke3(pts, clamp(sc * 0.03, 0.5, 5), E.L(mix(C.tarDark, T.deep, 0.35), pts[0], -0.3), { t0: 0.9, t1: 0.9, alpha: 0.7, seed: k });
        const wob = (r, p0, p1, n, amp) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [lerp(p0[0], p1[0], u) + (i && i < n ? (r() - 0.5) * amp : 0), 0.004, lerp(p0[2], p1[2], u) + (i && i < n ? (r() - 0.5) * amp : 0)]; });
        for (let k = Math.floor(zb / 6); k <= Math.floor(za / 6); k++) {
            const r = P.rng('rd/asph/' + k), c0 = k * 6, mid = [0, 0, c0 + 3], sc = E.sc(mid);
            if (sc < 3) continue;
            // patches: rectangles of other asphalt, darker when newer, sealed round with tar
            for (let n = 0, N = 1 + Math.floor(r() * 2.2); n < N; n++) {
                const wx = 0.8 + r() * 1.8, x0 = clamp((r() - 0.5) * 2 * xa, -xa, xa - wx), ll = 1 + r() * 3.2, z0 = c0 + 0.2 + r() * Math.max(0.1, 5.6 - ll), newer = r() < 0.6;
                const [a, b] = cut(z0 + ll, z0);
                if (a <= b) continue;
                const pm2 = [x0 + wx / 2, 0, (a + b) / 2];
                const jx = () => (r() - 0.5) * 0.08;
                E.fill([[x0 + jx(), 0.002, a], [x0 + wx + jx(), 0.002, a], [x0 + wx + jx(), 0.002, b], [x0 + jx(), 0.002, b]], E.L(mix(C.tar, newer ? T.deep : T.white, newer ? 0.26 + 0.1 * r() : 0.26), pm2, 0.2), 0.88);
                if (E.sc(pm2) > 25) {
                    for (const x of [x0, x0 + wx]) seam(wob(r, [x, 0, a], [x, 0, b], 6, 0.03), E.sc(pm2), n + x);
                    for (const z of [z0 + ll, z0]) if (z <= za && z >= zb) seam(wob(r, [x0, 0, z], [x0 + wx, 0, z], 5, 0.03), E.sc(pm2), n + z);
                }
            }
            // a trench made good across the lane by the shops (a pipe laid to a house)
            if (r() < 0.35) {
                const z0 = c0 + 0.5 + r() * 4.5, x1 = -0.4 + r() * 1.4;
                const [a, b] = cut(z0 + 0.5, z0);
                if (a > b) {
                    const pm2 = [(x1 + xa) / 2, 0, z0];
                    E.fill(quad(x1, xa, a, b, 0.002), E.L(mix(C.tar, T.white, 0.3), pm2, 0.25), 0.92);
                    if (E.sc(pm2) > 25) for (const z of [z0 + 0.5, z0]) if (z <= za && z >= zb) seam(wob(r, [x1, 0, z], [xa, 0, z], 8, 0.04), E.sc(pm2), z);
                }
            }
            // cracks, run with tar: mostly along the road, wandering
            for (let n = 0, N = 2 + Math.floor(r() * 3); n < N; n++) {
                let x = (r() - 0.5) * 2 * (xa - 0.3), z = c0 + r() * 6;
                const pts = [], along = r() < 0.7, m = 6 + Math.floor(r() * 8);
                for (let j = 0; j < m; j++) {
                    if (z <= za && z >= zb) pts.push([x, 0.004, z]);
                    else if (pts.length) break;
                    if (along) { z -= 0.25 + r() * 0.2; x += (r() - 0.5) * 0.16; } else { x += 0.22 + r() * 0.15; z += (r() - 0.5) * 0.16; }
                }
                if (pts.length > 2 && E.sc(pts[0]) > 25) E.stroke3(pts, clamp(E.sc(pts[0]) * 0.016, 0.5, 3.2), E.L(mix(C.tarDark, T.deep, 0.3), pts[0], -0.4), { t0: 0.3, t1: 0.3, alpha: 0.75, seed: k * 7 + n });
            }
            // oil, where the cars stand to let one another by
            if (r() < 0.6) {
                const x = (r() < 0.5 ? -1 : 1) * 1.25 + (r() - 0.5) * 0.4, z = c0 + 0.5 + r() * 5;
                if (z <= za && z >= zb && E.vis([x, 0, z]) && E.sc([x, 0, z]) > 12) { const p = E.pt([x, 0, z]), ss = E.sc([x, 0, z]); P.dab(g, p[0], p[1], ss * 0.5, ss * 0.5 * Math.max(0.12, Math.abs(E.c.fwd[1]) + 0.1), 0, E.L(T.deep, [x, 0, z], 0), { alpha: 0.13, seed: k }); }
            }
            // the surface mottled where it has worn to its stones, or been darkened by the wet
            if (sc > 12) for (let n = 0; n < 30; n++) {
                const x = (r() - 0.5) * 2 * xa, z = c0 + r() * 6, pale = r() < 0.6, R = 0.2 + 0.45 * r();
                if (z > za || z < zb) continue;
                const pp = [x, 0, z], ss = E.sc(pp);
                if (ss < 12 || ss > 1100 || !E.vis(pp)) continue;
                const p = E.pt(pp);
                P.dab(g, p[0], p[1], ss * R, ss * R * (0.12 + 1.1 * Math.abs(E.c.fwd[1])), 0, E.L(mix(C.tar, pale ? T.white : T.deep, 0.35), pp, 0.2), { alpha: 0.2, seed: n + 900 });
            }
            // the grit: the stones of the surface, pale and dark, thicker where nobody drives
            if (sc > 12) for (let n = 0; n < 1600; n++) {
                const x = (r() - 0.5) * 2 * xa, z = c0 + r() * 6, pale = r() < 0.55, rr = r(), rs = r();
                if (z > za || z < zb) continue;
                const pp = [x, 0, z], ss = E.sc(pp);
                if (ss < 45 || ss > 1100 || !E.vis(pp) || (Math.abs(Math.abs(x) - 1.25) > 0.9 && rr < 0.4)) continue;
                const p = E.pt(pp);
                P.dab(g, p[0], p[1], ss * (0.018 + 0.022 * rs), ss * (0.009 + 0.01 * rs) * (1 + 4 * Math.abs(E.c.fwd[1])), 0, E.L(mix(C.tar, pale ? T.white : T.deep, 0.5), pp, 0.2), { alpha: 0.7, seed: n });
            }
            // a steel grating over the gutter, every other cell
            if ((k & 1) === 0) for (const s of [1, -1]) {
                const z0 = c0 + 2.6 + (s < 0 ? 1.4 : 0), z1 = z0 - 0.6, x0 = s * (HALF - 0.33), x1 = s * (HALF - 0.02);
                if (z0 > za || z1 < zb) continue;
                const pm2 = [s * (HALF - 0.17), 0, z0 - 0.3];
                E.fill(quad(Math.min(x0, x1), Math.max(x0, x1), z0, z1, 0.007), E.L(pc('#5d5a5e'), pm2, -0.1));
                if (E.sc(pm2) > 30) for (let z = z0 - 0.05; z > z1 + 0.02; z -= 0.05) E.stroke3([[x0, 0.008, z], [x1, 0.008, z]], clamp(E.sc(pm2) * 0.014, 0.4, 2.4), E.L(pc('#8b8689'), pm2, 0.3), { t0: 1, t1: 1, alpha: 0.9 });
            }
        }
    }
    // (the night of the pans: the crossing's grade keeps each paint's own colour, and our ground's
    // warm greys and beiges, right for the dusk, come out of it a neutral grey beside its cool
    // asphalt, the same road a different night; and darker, as its light has the ground take no
    // more than a wall does where crossing.js's has it take the sky's too. In the night painting
    // of a rig's camera, the ground's paints keep a third of their colour, take its asphalt's
    // cast and are lifted: our tar half as light again (measured against its asphalt at the T),
    // the light paints less, so that the pavements keep their shades)
    const ASPHN = (() => { const a = pc('#5d6168'), y = 0.299 * a[0] + 0.587 * a[1] + 0.114 * a[2]; return a.map((v) => v / y); })();
    const coolG = (col) => {
        col = pc(col);
        const y = Math.max(1, 0.299 * col[0] + 0.587 * col[1] + 0.114 * col[2]), yl = 255 * (1 - Math.pow(1 - Math.min(y, 255) / 255, 2.07)), k = yl / y;
        return col.map((v, j) => clamp(yl * ASPHN[j] + (v - y) * 0.35 * k, 0, 255));
    };
    // the night road's value before the grade (it lands on the ramp's slate blue), and how much of
    // the ground's own contrast is kept round it
    const NIGHT_ROAD = { y: 80, keep: 0.3 };
    function ground(E, z0, z1) {
        if (E.night && E.c.view?.rig && !E.cooled) {
            // (and its values are drawn in round the tar's own: the night's grade spreads a painting's
            // values threefold and its local contrast as much again, so that the road's wear, a few
            // percent of tone at dusk, came out of it as cream blots on a dark ground, a road one saw
            // through: «transparent streets». A night road is one dark tone, its wear barely there,
            // and the light on it is the lamps' and the windows', laid over the grade)
            const L0 = E.L, I0 = E.I, lum = (c) => 0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2];
            const y0 = lum(L0(coolG(C.tar), [0, 0, (z0 + z1) / 2], 0.2));
            const calm = (c) => { const y = Math.max(1, lum(c)), k = (NIGHT_ROAD.y + (y - y0) * NIGHT_ROAD.keep) / y; return c.map((v) => clamp(v * k, 0, 255)); };
            E.L = (col, ...a) => calm(L0(coolG(col), ...a)); E.I = (col, ...a) => calm(I0(coolG(col), ...a)); E.cooled = true;
            try { return ground(E, z0, z1); } finally { E.L = L0; E.I = I0; E.cooled = false; }
        }
        const { g } = E, za = Math.max(z0, z1), zb = Math.min(z0, z1), quad = (x0, x1, a, b, y = 0) => [[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]];
        const zm = (za + zb) / 2, pm = [0, 0, zm];
        // the far field first: a dull ground under the far town, out to the haze
        E.fill(quad(HALF, 400, za, zb), E.L(pc('#8c8f86'), [30, 0, zm], 0.1));
        E.fill(quad(-400, -HALF, za, zb), E.L(pc('#8c8f86'), [-30, 0, zm], 0.1));
        // the lots' ground on the pans' side
        for (const L of PLAN) {
            if (L.s < 0 || L.z1 > za || L.z0 < zb) continue;
            const a = Math.min(za, L.z0), b = Math.max(zb, L.z1), s = L.s;
            if (L.kind === 'vacant') {
                E.fill(quad(HALF, 12, a, b), E.L(C.earth, [7, 0, (a + b) / 2], 0.2));
                E.fill(quad(12, 27.5, a + 0.6, b - 0.8), E.L(mix(C.earth, T.deep, 0.15), [18, 0, (a + b) / 2], 0.15));
                // the furrows in the allotments, the path between them
                for (let x = 12.6; x < 27; x += 0.8) E.line([x, 0.004, a + 0.6], [x, 0.004, b - 0.8], E.L(mix(C.earth, T.deep, 0.35), [x, 0, (a + b) / 2], -0.3), w(E, [x, 0, (a + b) / 2], 0.18, 0.6, 12), { alpha: 0.6, dry: 0.3, seed: x });
                const r = P.rng('rd/lotg' + a);
                // the earth's own stains, a shade off it (weed-green blots at alpha 0.7 lay on it like puddles
                // one sees through: «transparent streets»); the weeds themselves stand on it, in vacant()
                for (let k = 0; k < 120; k++) { const x = lerp(HALF, 12, r()), z = lerp(a, b, r()), p = E.pt([x, 0, z]), ss = E.sc([x, 0, z]), dk = r() < 0.6; if (ss > 6 && E.vis([x, 0, z])) P.dab(g, p[0], p[1], ss * (0.3 + 0.3 * r()), ss * (0.05 + 0.05 * r()), 0, E.L(mix(C.earth, dk ? C.weedDark : T.white, dk ? 0.22 : 0.12), [x, 0, z], 0.15), { alpha: 0.55, seed: k }); }
            } else if (L.kind === 'station' || L.kind === 'bikes' || L.kind === 'flats') {
                const xr = L.kind === 'station' ? STATION.xf : L.kind === 'flats' ? FLATS.xf : SHED.xb;
                E.fill(quad(HALF, xr, a, b), E.L(pc('#cfc6bc'), [HALF + 1, 0, (a + b) / 2], 0.25));
                for (let z = Math.floor(a); z > b; z -= 2) E.line([HALF, 0.003, z], [xr, 0.003, z], E.L(pc('#a99f98'), [HALF + 1, 0, z], -0.3), w(E, [HALF + 1, 0, z], 0.01, 0.4, 1.4), { alpha: 0.6 });
                if (L.kind === 'station') E.fill(quad(STATION.xf - STATION.porch - 0.1, STATION.xf, Math.min(a, STATION.pz0), Math.max(b, STATION.pz1), 0.06), E.L(pc('#d9d0c4'), [STATION.xf - 0.5, 0, STATION.pz0], 0.3));
            } else if (L.kind === 'verge') {
                E.fill(quad(HALF, 60, a, b), E.L(pc('#93a77f'), [8, 0, (a + b) / 2], 0.2));
                const r = P.rng('rd/verge' + a);
                for (let k = 0; k < 260; k++) { const x = lerp(HALF, 20, r() * r()), z = lerp(a, b, r()), p = E.pt([x, 0, z]), ss = E.sc([x, 0, z]); if (ss > 6 && E.vis([x, 0, z])) P.dab(g, p[0], p[1], ss * (0.25 + 0.3 * r()), ss * 0.06, 0, E.L(r() < 0.5 ? C.weed : C.weedDark, [x, 0, z], 0.2), { alpha: 0.6, seed: k }); }
            } else if (L.kind === 'tv') {
                E.fill(quad(HALF, HALF + 3.0, a, b), E.I(pc('#d9d4c6'), [HALF + 1.5, 0, (a + b) / 2], 0.3));
                for (let x = HALF + 0.3; x < HALF + 3; x += 0.3) E.line([x, 0.003, a], [x, 0.003, b], E.I(pc('#b9b2a4'), [x, 0, a], 0), w(E, [x, 0, a], 0.01, 0.4, 1.2), { alpha: 0.5 });
            } else E.fill(quad(HALF, HALF + 0.6, a, b), E.L(pc('#c9c1b8'), [HALF + 0.3, 0, (a + b) / 2], 0.2));
        }
        // (the crossing's corridor beyond the fence: bare ballast, the crossing's own set paints it)
        if (zb < -115.5 && za > -124.5) E.fill(quad(HALF + 0.2, 400, Math.min(za, -115.5), Math.max(zb, -124.5)), E.L(pc('#9c958f'), [30, 0, -120], 0));
        // the asphalt: its tone, the lanes the tyres have polished, then what a town road gathers
        const xa = HALF - 0.35;
        grade(g, E.c.poly(quad(-xa, xa, za, zb)), E.pt([0, 0, za]), E.pt([0, 0, zb]), [E.L(C.tar, pm, 0.25), E.L(C.tar, pm, 0.2)], { seed: 'rd/tar' + za, drift: 0.02, streak: 0.4, flat: true });
        for (const sd of [-1, 1]) {
            for (const [x, wd, col, al] of [[0.55, 0.5, T.white, 0.1], [1.95, 0.5, T.white, 0.1], [1.25, 0.7, T.deep, 0.1]]) for (let j = 0; j < 3; j++) {
                const ww = wd * (1 - j * 0.3);
                E.fill(quad(sd * x - ww / 2, sd * x + ww / 2, za, zb, 0.001), E.L(mix(C.tar, col, 0.5), [sd * x, 0, zm], 0.2), al);
            }
        }
        asphalt(E, za, zb);
        const r = P.rng('rd/asph' + Math.round(za));
        // the edge lines, worn
        for (const sd of [-1, 1]) {
            E.fill(quad(sd * LINE - 0.075, sd * LINE + 0.075, za, zb, 0.004), E.L(C.lineW, [sd * LINE, 0, zm], 0.3), 0.92);
            for (let k = 0; k < Math.round((za - zb) * 1.2); k++) { const z = lerp(za, zb, r()); E.fill(quad(sd * LINE - 0.08, sd * LINE + 0.08, z, z - 0.1 - r() * 0.4, 0.005), E.L(C.tar, [sd * LINE, 0, z], 0.2), 0.45); }
        }
        // the stop line before the crossing (on the lane towards it)
        if (za > -114.8 && zb < -114.4) E.fill(quad(0.1, LINE - 0.2, -114.4, -114.85, 0.005), E.L(C.lineW, [1.5, 0, -114.6], 0.3), 0.95);
        // the manholes: an iron lid in its ring, a pattern cast on it
        for (const [x, z] of MANHOLES) {
            if (z > za + 0.4 || z < zb - 0.4 || !E.vis([x, 0, z + 0.4]) || !E.vis([x, 0, z - 0.4])) continue;
            const ring = (R) => Array.from({ length: 24 }, (_, i) => E.pt([x + Math.cos((i / 24) * 6.283) * R, 0.004, z + Math.sin((i / 24) * 6.283) * R]));
            P.path(g, ring(0.36)); g.fillStyle = css(E.L(pc('#8a8682'), [x, 0, z], 0.2)); g.fill();
            P.path(g, ring(0.3)); g.fillStyle = css(E.L(pc('#5f5b5c'), [x, 0, z], 0.1)); g.fill();
            if (E.sc([x, 0, z]) > 40) for (let i = 0; i < 6; i++) { const a = (i / 6) * 3.14; P.rule(g, E.pt([x + Math.cos(a) * 0.28, 0.005, z + Math.sin(a) * 0.28]), E.pt([x - Math.cos(a) * 0.28, 0.005, z - Math.sin(a) * 0.28]), E.L(pc('#77726f'), [x, 0, z], 0.3), 1, { alpha: 0.6 }); }
        }
        for (const s of [1, -1]) gutter(E, s, za, zb);
    }

    // ------------------------------------------------------------------ painting a view
    // c: a camera of the avenue's kind; L: 0 dusk, 1 night. o: sink(items, E) (the pieces of a pan:
    // the items are handed over instead of painted), units (what the lit things declare), floor
    // [z0, z1] (the ground alone, a strip of a pan), only: 'win' (the lit windows alone), noHands
    function paintRoad(g, c, L, o = {}) {
        const E = kitFor(g, c, L, o), v = c.view, items = [], seen = new Map();
        E.tag = null;
        E.noHands = !!o.noHands;
        E.put = (p, draw, first = 0, box, opt = {}) => {
            const id0 = (E.tag ?? '') + '|' + p.map((u) => u.toFixed(3)).join(',') + '|' + first, n = seen.get(id0) ?? 0;
            seen.set(id0, n + 1);
            if (o.only && E.tag !== o.only) return;
            if (!opt.at && v.near && c.depth(p) < v.near) return;
            if (!c.shows(box ?? [[p[0] - 1.5, 0, p[2] - 1.5], [p[0] + 1.5, Math.max(3.5, p[1] + 1.5), p[2] + 1.5]])) return;
            items.push({ z: c.depth(p), draw, first, p, box, zkey: false, x0: 0, tag: E.tag, id: id0 + '#' + n, mv: opt.mv, at: opt.at });
        };
        if (o.floor) {
            // (the run's strips: ours, then crossing.js's past the railway, the T's)
            const a = Math.max(...o.floor), b = Math.min(...o.floor);
            if (isRun(c)) return runGround(g, c, L, o, a, b);
            ground(E, a, b);
            return;
        }
        if (!o.sink && !o.only) ground(E, 0, -126);
        for (const Lt of PLAN) {
            const xs = Lt.s * HALF, xe = Lt.s * (HALF + (Lt.kind === 'vacant' ? 28 : 12));
            if (!c.shows([[Math.min(xs, xe), 0, Lt.z1], [Math.max(xs, xe), 9, Lt.z0]])) continue;
            ({ home, tv: tvShop, vacant, old: oldHouse, shop, garage, flats, station, bikes, verge })[Lt.kind]?.(E, Lt);
        }
        // the road's poles and their wires, the drops to the houses
        const ps = POLES.slice().sort((a, b) => b.z - a.z);
        ps.forEach((P0, i) => {
            E.put([POLE_X, 2, P0.z], () => pole(E, { ...P0, tx: i % 3 === 1 }), 0, [[POLE_X - 1.5, 0, P0.z - 0.4], [POLE_X + 1, POLE_H + 0.3, P0.z + 0.4]]);
            const nx = ps[i + 1];
            if (nx) E.put([POLE_X, 9, (P0.z + nx.z) / 2], () => {
                wires(E, P0.z, nx.z, POLE_X, [10.3, 10.3, 9.55, 9.55, 6.4]);
                const pm = [POLE_X, 8, P0.z];
                for (const [tx, ty, dz] of [[-HALF - 1.6, 5.4, -2.5], [HALF + 2.8, 5.2, 3.0]]) { const a = [POLE_X, 9.4, P0.z], b = [tx, ty, P0.z + dz], pts = []; for (let k = 0; k <= 10; k++) pts.push(sag(a, b, k / 10, 0.25)); E.stroke3(pts, w(E, pm, 0.015, 0.5, 1.6), E.L(C.wire, pm, 0), { t0: 1, t1: 1, alpha: 0.8 }); }
            }, 0, [[-HALF - 2, 5, nx.z], [HALF + 3, 10.6, P0.z]]);
        });
        backPoles(E);
        // (the run's far town past the railway is crossing.js's grid)
        farTown(E, 8, isRun(c) ? RUN.lot : -150);
        if (v.rig) railside(E);
        if (isRun(c)) { runside(E); if (o.sink) xItems(g, c, L, o.lg, items); }
        // the near end of the avenue, far up the road (seen from the crossing): its mouth lit warm
        if (c.fwd[2] > 0.9) E.put([0, 2.5, 0.2], () => {
            const Q = (u, v) => [lerp(-HALF, HALF, u), lerp(0, 4.6, v), 0.2], R3 = (u0, u1, v0, v1) => [Q(u0, v0), Q(u1, v0), Q(u1, v1), Q(u0, v1)], pm = [0, 2, 0.2];
            E.fill(R3(-0.15, 1.15, 0, 1.25), E.L(pc('#a99aa8'), pm, 0));
            E.fill(R3(0.05, 0.95, 0, 0.92), mix(T.inside, C.lit, 0.4));
            P.glow(E.g, ...E.pt(Q(0.5, 0.4)), E.sc(pm) * 4, E.sc(pm) * 2.5, C.lit, 0.4, 'screen');
            E.fill(R3(-0.2, 1.2, 1.15, 1.3), E.L(pc('#7c7f95'), pm, 0.3));
        }, 0, [[-HALF - 1, 0, 0], [HALF + 1, 6, 0.4]]);
        if (o.sink) return o.sink(items, E);
        items.sort((a, b) => b.z - a.z || b.first - a.first);
        for (const it of items) it.draw();
    }

    // ------------------------------------------------------------------ what comes on, and when
    const hash = (str) => P.rng(str)();
    /** When a window (an item tagged 'win', at z) comes on: through bars 34–39 near the mouth, 36–47 near the station. */
    const winOnAt = (id, z) => (z > -40 ? lerp(B(34), B(40), hash('won' + id)) : lerp(B(36), B(47), hash('won' + id)));
    function winMix(id, z, t) {
        const tt = twos(t), t0 = winOnAt(id, z);
        if (tt < t0) return 0;
        // (a tube in a kitchen starts with a flicker: on, off, on)
        if (hash('wfl' + id) < 0.35) { const k = Math.floor((tt - t0) * 12 + 1e-6); if (k === 1) return 0; }
        return 1;
    }
    /** When a window beyond the line comes on: a few by bar 41, the rest through bars 43–48, while the walk passes. */
    const winbAt = (id) => { const h = hash('wb' + id); return h < 0.3 ? lerp(B(37), B(41), h / 0.3) : lerp(B(43), B(48, 3), (h - 0.3) / 0.7); };
    function winbMix(id, t) {
        const tt = twos(t), t0 = winbAt(id);
        if (tt < t0) return 0;
        if (hash('wbf' + id) < 0.3 && Math.floor((tt - t0) * 12 + 1e-6) === 1) return 0;
        return 1;
    }
    // the platform's lamp (on with the street's, a tube's flicker), the name board's over its face
    // beyond it, the car park's sodium lamp beyond the line
    const PLAT_ON = B(37, 2);
    function railLights(g, c, t) {
        const tt = twos(t);
        if (tt < PLAT_ON) return;
        const k = Math.floor((tt - PLAT_ON) * 12 + 1e-6), on = k === 1 ? 0 : k === 2 ? 0.5 : 1, n = night(t);
        const at = (p) => (c.depth(p) > 1 ? [...c.pt(p), c.F / c.depth(p)] : null);
        const tp = at([PLAT.top + 0.4, PLAT.h + 3.18, PLAT.z1 - 1.15]);
        if (tp && on > 0) {
            const [x, y, sc] = tp;
            P.glow(g, x, y + sc * 0.6, sc * 2.2, sc * 1.6, C.tube, 0.2 * on * n, 'screen');
            P.glow(g, x, y, sc * 0.6, sc * 0.3, pc('#ffffff'), 0.55 * on, 'screen');
            P.rule(g, c.pt([PLAT.top + 0.02, PLAT.h + 3.19, PLAT.z1 - 1.15]), c.pt([PLAT.top + 0.78, PLAT.h + 3.19, PLAT.z1 - 1.15]), mix(C.tube, pc('#ffffff'), 0.5), Math.max(1.4, sc * 0.05), { dry: 0 });
            CelFilm.sparkle(g, x, y, sc * 0.9, 0, { color: '#f4fff0', alpha: 0.45 * on, twinkle: 0, seed: 41 });
        }
        const bp = at([PLAT.top + 4.2, PLAT.h + 2.6, -115.5]);
        if (bp && on > 0) P.glow(g, bp[0], bp[1], bp[2] * 1.5, bp[2] * 0.8, C.tube, 0.22 * on * n, 'screen');
        const cp = at([45.2, 5.0, -133.5]);
        if (cp) { P.glow(g, cp[0], cp[1] + cp[2] * 1.2, cp[2] * 3.5, cp[2] * 2.2, pc('#ffc98a'), 0.16 * n, 'screen'); P.glow(g, cp[0], cp[1], cp[2] * 0.5, cp[2] * 0.35, pc('#fff0d0'), 0.6 * n, 'screen'); }
    }
    /** A street lamp's light (0…1) at t: on at its time in the dusk with a tube's flicker; in bar 43 out in a row towards the crossing (the far one on the half beat after the cut, then one every half beat), dark through beat 3, and back together on 3½. */
    const LAMP_ON = [B(36, 1.5), B(37, 3), B(38, 2), B(39, 1), B(39, 3)], LAMP_OUT = [B(43, 0.5), B(43, 1), B(43, 1.5), B(43, 2), B(43, 2.5)], LAMP_BACK = B(43, 3.5);
    function lampOn(i, t) {
        const tt = twos(t);
        // (the lamps past the crossing, crossing.js's: on with the station road's last)
        if (i >= LAMP_ON.length) return tt >= LAMP_ON[LAMP_ON.length - 1] ? 1 : 0;
        if (tt < LAMP_ON[i]) return 0;
        const k = Math.floor((tt - LAMP_ON[i]) * 12 + 1e-6);
        let on = k === 1 ? 0 : k === 2 ? 0.45 : 1;
        if (tt >= LAMP_OUT[i] && tt < LAMP_BACK) on = 0;
        else if (tt >= LAMP_BACK && tt < LAMP_BACK + 0.34) on = [0.35, 0, 1, 0.5][Math.floor((tt - LAMP_BACK) * 12 + 1e-6)] ?? 1;
        return on;
    }
    // a lamp's pool of light on the road, and its tube with the halo round it
    function lampPool(g, c, l, on) {
        if (on <= 0.01) return;
        const lx = l.x - l.arm + 0.25, R = 3.6, p0 = [lx, 0, l.z];
        if (c.depth(p0) < 0.5) return;
        const q = [[lx, 0, l.z - R], [lx, 0, l.z + R], [lx - R, 0, l.z], [lx + R, 0, l.z]].filter((p) => c.depth(p) > 0.3).map((p) => c.pt(p));
        if (q.length < 2) return;
        const m = c.pt(p0), rx = Math.max(...q.map((p) => Math.abs(p[0] - m[0]))), ry = Math.max(...q.map((p) => Math.abs(p[1] - m[1])));
        P.glow(g, m[0], m[1], rx, Math.max(ry, rx * 0.08), C.tube, 0.34 * on, 'screen');
        P.glow(g, m[0], m[1], rx * 0.5, Math.max(ry * 0.5, rx * 0.05), pc('#fbfff4'), 0.22 * on, 'screen');
    }
    // (k: the glow's strength; min: its least size in px, so that a far lamp still reads as one, a
    // star of the cross filter on it)
    function lampHead(g, c, l, on, k = 1, min = 0) {
        const hp = [l.x - l.arm + 0.25, l.y - 0.03, l.z];
        if (c.depth(hp) < 0.5) return;
        const [x, y] = c.pt(hp), sc = c.F / c.depth(hp);
        if (x < -400 || x > W + 400 || y < -400) return;
        if (on > 0.01) {
            P.glow(g, x, y, Math.max(sc * 2.2, min * 2.2), Math.max(sc * 1.6, min * 1.5), C.tube, 0.35 * on * k, 'screen');
            P.glow(g, x, y, Math.max(sc * 0.7, min * 0.55), Math.max(sc * 0.4, min * 0.4), pc('#ffffff'), 0.55 * on * k, 'screen');
            if (min > 0 && sc <= 60) {
                P.glow(g, x, y, min * 0.9, min * 0.7, pc('#ffffff'), 0.7 * on, 'screen');
                CelFilm.sparkle(g, x, y, Math.max(min * 3.2, sc * 1.3), 0, { color: '#f4fff0', alpha: 0.75 * on, twinkle: 0, seed: l.i });
            }
        }
        // the tube itself, under the cover (seen from below)
        const a = c.pt([hp[0] - 0.24, hp[1], hp[2]]), b = c.pt([hp[0] + 0.24, hp[1], hp[2]]);
        P.rule(g, a, b, on > 0.01 ? mix(C.tube, pc('#ffffff'), 0.5 * on) : pc('#8f9796'), Math.max(1, sc * 0.05), { dry: 0 });
        if (on > 0.5 && sc > 60) CelFilm.sparkle(g, x, y, sc * 0.9, 0, { color: '#f4fff0', alpha: 0.5 * on, twinkle: 0, seed: l.i });
    }
    // the cats: one on the house's wall in bar 34; three in bar 41, each lifting its head on its own beat
    function catLive(g, c, cat, t, L) {
        const tt = twos(t), k = cat.at === null ? 0 : smooth(0, 2 / 12, tt - B(41, cat.at)), ear = cat.at === null ? (Math.floor(tt * 12) % 23 < 2 ? 1 : 0) : (tt > B(41, cat.at) && tt < B(41, cat.at) + 3 / 12 ? 1 : 0);
        const cam0 = (x, y, z) => { const p = c.P({ x, y: y + cat.y, z }); return [p.x, p.y, p.s]; };
        cam0.eye = [c.eye[0], c.eye[1] - cat.y, c.eye[2]]; cam0.fwd = c.fwd;
        const lit = (col, kk = 0) => L(pc(col), [cat.x, cat.y + 0.3, cat.z], kk);
        Mob.cat(g, cam0, cat.x, cat.z, lit, { psi: cat.psi, up: k, ear: ear * 0.8, tail: Math.sin(tt * 3 + cat.z) * 0.5, size: cat.size, coat: cat.coat, fur: cat.fur, furDark: cat.furDark, look: k * 0.3 });
    }
    // the gulls on the back street's wires: still, a head turned now and then (on twos)
    // (they keep their own colours by day; by night they take the night's light and its grade, as a
    // figure does: the gull's palette is swapped for the night's while they are drawn)
    const GULL_K = ['white', 'grey', 'tip', 'beak', 'red'];
    function gullsLive(g, c, t, z0, z1) {
        const tt = twos(t), n = night(t), C0 = GULL_K.map((k) => Gull.C[k]);
        try { gullsAt(g, c, tt, z0, z1, n, C0); } finally { GULL_K.forEach((k, i) => (Gull.C[k] = C0[i])); }
    }
    function gullsAt(g, c, tt, z0, z1, n, C0) {
        for (const [z, wi, dir] of GULLS) {
            if (z > z0 || z < z1) continue;
            const pi = BACK.poles.findIndex((pz, i) => pz >= z && BACK.poles[i + 1] < z);
            if (pi < 0) continue;
            const za = BACK.poles[pi], zb = BACK.poles[pi + 1], u = (za - z) / (za - zb), dx = [-0.6, 0, 0.6][wi], d = [0.55, 0.62, 0.5][wi];
            const p = sag([BACK.x + dx, BACK.y + 0.06, za], [BACK.x + dx, BACK.y + 0.06, zb], u, d), dd = c.depth(p);
            if (dd < 2) continue;
            const [x, y] = c.pt(p), size = (0.48 * c.F) / dd, flip = Math.floor(tt * 1.3 + z * 7) % 5 === 0 ? -1 : 1;
            if (x < -40 || x > W + 40) continue;
            if (n > 0.01) { const l1 = lightOf({ eye: [p[0] - 2.4, 1.2, p[2]], dist: () => 2.4 }, 1); GULL_K.forEach((k, i) => (Gull.C[k] = mix(C0[i], nightCol(l1(C0[i], p, 0.3)), n))); }
            Gull.sit(g, x, y, size, dir * flip);
        }
    }
    // the green light, low ahead: the crossing's own clock for it when that set is loaded, else the same
    const LIGHT = { x: 2000, z: -1000 };
    function greenAt(t) {
        if (typeof Crossing !== 'undefined' && Crossing.greenAt) return Crossing.greenAt(t);
        const y = t < B(47) ? 300 : t < B(48) ? lerp(300, 40, smooth(B(47), B(48), t)) : lerp(40, -120, clamp((t - B(48)) / (B(50) - B(48))));
        return { p: [LIGHT.x, y, LIGHT.z], glow: 1 - smooth(B(51), B(53) + 0.6, t) * 0.85 };
    }
    const GREEN = pc('#7de4b0'), PALE = pc('#d9ffe6');
    function greenLight(g, c, t) {
        if (t < B(33)) return;
        const L = greenAt(twos(t)), m = c.P({ x: L.p[0], y: L.p[1], z: L.p[2] });
        if (m.depth < 10 || m.x < -900 || m.x > W + 900) return;
        const br = 1 + 0.07 * Math.sin(t * 5.2), hor = c.cy;
        const y = Math.min(m.y, hor + 6);
        P.glow(g, m.x, y, 520 * L.glow, 300 * L.glow, GREEN, 0.22 * L.glow, 'source-over');
        P.glow(g, m.x, y, 190 * br, 160 * br, GREEN, 0.32 * L.glow, 'source-over');
        if (m.y < hor + 10) {
            P.glow(g, m.x, m.y, 70 * br, 70 * br, GREEN, 0.9, 'source-over');
            P.dab(g, m.x, m.y, 14, 14, 0, PALE, { seed: 1 });
            CelFilm.sparkle(g, m.x, m.y, 92, t, { color: '#b4ffd6', rot: 0.5 + 0.2 * Math.sin(t * 1.3), twinkle: 0.35, seed: 3 });
        }
    }
    // THE CROSSING'S NIGHT. When sets/crossing.js is loaded (the film), the road's night is its
    // night: the night paintings (the views' sprites, the rigs' pieces and ground strips) go
    // through Crossing.nightGrade once, when they are made; the live drawings' and the figures'
    // night colours through Crossing.nightCol; the sky is its sky. A night painted in dark greys
    // comes out olive from the film's 'print' finish; through the grade it is the crossing's
    // graded blue (indigo recesses, blue-violet walls, lilac where the light catches), what is
    // bright (lit windows, lamps, signs) kept as painted. Without that set the road keeps its own.
    const XN = () => (typeof Crossing !== 'undefined' && Crossing.nightGrade ? Crossing : null);
    const nightCol = (col) => (XN() ? XN().nightCol(col) : col);
    // a canvas through the grade (k: its pixels per unit). The grade's neighbourhood is a share of
    // its canvas's width (LCR px of a frame W wide): a narrower canvas, a piece, is graded inside
    // one a frame wide; a wider one, a strip of the ground, in frame-wide tiles that overlap.
    // light: the same canvas painted with its lights (crossing.js's paintings and pools are made
    // twice): what they add is laid over the graded painting as light, as nightGrade does
    let GT = null, GL = null;
    function gradeNight(g, k, light = null) {
        const X = XN();
        if (!X) return;
        const cv = g.canvas, w = cv.width, h = cv.height, fw = Math.round(W * k);
        if (Math.abs(w - fw) <= 1) { X.nightGrade(g, undefined, light); return; }
        GT = GT ?? document.createElement('canvas');
        GT.width = fw; GT.height = h;
        const tg = GT.getContext('2d', { willReadFrequently: true }), M = Math.ceil(6 * k) + 2;
        let lt = null;
        if (light) { GL = GL ?? document.createElement('canvas'); GL.width = fw; GL.height = h; lt = GL.getContext('2d', { willReadFrequently: true }); }
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.filter = 'none';
        for (let x0 = 0; ; x0 += fw - 2 * M) {
            const tw = Math.min(fw, w - x0), last = x0 + fw >= w, a = x0 === 0 ? 0 : M, b = last ? tw : fw - M;
            tg.setTransform(1, 0, 0, 1, 0, 0); tg.clearRect(0, 0, fw, h);
            tg.drawImage(cv, x0, 0, tw, h, 0, 0, tw, h);
            if (lt) { lt.setTransform(1, 0, 0, 1, 0, 0); lt.clearRect(0, 0, fw, h); lt.drawImage(light.canvas, x0, 0, tw, h, 0, 0, tw, h); }
            X.nightGrade(tg, undefined, lt);
            g.clearRect(x0 + a, 0, b - a, h);
            g.drawImage(GT, a, 0, b - a, h, x0 + a, 0, b - a, h);
            if (last) break;
        }
        g.restore();
    }
    // the night coming over the sky: the crossing's (indigo overhead, violet lower, the last
    // pink-violet band and the town's glow along the horizon: its stops, turned back through the
    // finish), else a veil of our own; the first stars of our own
    const NSKY = [[0, '#262a52'], [0.4, '#2f3160'], [0.66, '#40396c'], [0.82, '#5e4a7a'], [0.92, '#8a6386'], [0.975, '#b07d88'], [1, '#c49384']];
    let NSKYC = null;
    const STARS = (() => { const r = P.rng('road-stars'); return Array.from({ length: 90 }, (_, i) => ({ u: r(), v: r() * r(), s: 0.7 + r() * 1.1, i })); })();
    function nightSky(g, v, t) {
        const n = night(t);
        if (n <= 0.01) return;
        if (XN()) {
            // (asked of 'print' under the 'cel' finish, as the night's ramp is: sets/crossing.js LOOK)
            NSKYC = NSKYC ?? NSKY.map(([u, h]) => [u, pc(CelFilm.paint ? CelFilm.paint(h, 'print') : h)]);
            const gr = g.createLinearGradient(0, 0, 0, v.cy + 4);
            for (const [u, col] of NSKYC) gr.addColorStop(u, css(col, n));
            g.fillStyle = gr; g.fillRect(-20, -20, W + 40, v.cy + 24);
            g.fillStyle = css(NSKYC[NSKYC.length - 1][1], n); g.fillRect(-20, v.cy + 4, W + 40, H - v.cy + 20);
        } else {
            const gr = g.createLinearGradient(0, 0, 0, v.cy + 20);
            gr.addColorStop(0, css(pc('#1c2346'), 0.82 * n)); gr.addColorStop(0.6, css(pc('#2b3560'), 0.62 * n)); gr.addColorStop(1, css(pc('#46507a'), 0.42 * n));
            g.fillStyle = gr; g.fillRect(-20, -20, W + 40, v.cy + 40);
        }
        const d = Math.floor(t * 6 + 1e-6);
        for (const s of STARS) {
            const x = s.u * W, y = s.v * (v.cy - 120), a = smooth(0.3, 0.9, n) * (P.rng('rtw' + s.i + '/' + d)() < 0.15 ? 0.4 : 1);
            if (a < 0.02) continue;
            P.dab(g, x, y, 3.6 * s.s, 3.6 * s.s, 0, pc('#fff6ee'), { alpha: 0.9 * a, seed: s.i });
        }
    }

    // ------------------------------------------------------------------ beyond the crossing: the run (chorus 1)
    // In chorus 1 he runs back up the road from the store to the crossing, screen-left (towards
    // +z), seen by the walk's camera (Avenue's rig 'side'), at night: the rig 'run' is that camera
    // for the stretch past the crossing (z −121 … −207), painted at night only. The station road's
    // lots there are crossing.js's plan (Crossing.PLAN: LOTS, POLES, LAMPS, VENDS, XBAR), painted
    // by our painters as its own views have them painted (lent to PLAN and POLES while the rig's
    // pieces are made); what crossing.js stands there is its own (Crossing.paintFor: the grid's
    // houses, the T's shops, the store, the drinks machines, the poles' dress, the lamps' tubes,
    // the T's ground with the night's pools), each painting made with its lights and without them
    // and graded as crossing.js grades its own. Nothing in the crossing's views changes: what only
    // this camera sees (bar 75's dressing: runside, shopDress, the cat) is in the rig's paintings.
    const RUN = { z0: -121, z1: -207, T: -194.8, lot: -112, bed: -124.5 };
    // (its pieces from z −110, so that at the crossing the far rows still have their ground; its
    // strips of ground 4 m long: crossing.js's painters clip to a frame and 400 px round it; its
    // stations every half metre, for the paintings of the store and the T made for one place each)
    RIGS.run = { ...RIGS.side, name: 'run', worlds: ['road'], chunk: 4, step: 0.5 };
    const XP = () => (typeof Crossing !== 'undefined' && Crossing.PLAN ? Crossing.PLAN : null);
    const XF = () => (typeof Crossing !== 'undefined' && Crossing.paintFor ? Crossing : null);
    const isRun = (c) => c.view?.rig === 'run';
    function lent(c, fn) {
        const X = XP();
        if (!X || !isRun(c)) return fn();
        const n0 = PLAN.length, p0 = POLES.length;
        PLAN.push(...X.LOTS);
        POLES.push(...X.POLES);
        try { return fn(); } finally { PLAN.length = n0; POLES.length = p0; }
    }
    // the street lamps past the crossing (crossing.js's), and every lamp a figure on the road takes
    const runLamps = () => (XP() ? XP().LAMPS.filter((l) => l.z < -124) : []);
    const allLamps = () => [...LAMPS, ...runLamps()];
    // crossing.js's painters paint with a camera a frame wide (they clip to the frame and 400 px
    // round it); the rig's pieces are painted on a scratch wider by its pad each side: they paint
    // with the rig's camera at the frame's own centre, shifted onto the scratch
    function xcam(c) {
        const c0 = K.sideCam(RIGS[c.view.rig], c.eye[2]);
        return [c0, c.cx - c0.cx];
    }
    const shifted = (g, dx, fn) => () => { g.save(); g.translate(dx, 0); try { fn(); } finally { g.restore(); } };
    // what crossing.js stands along the run, as items of ours (with light(): the same painted with
    // its lights on lg). Not its catenary nor the lamps by the crossing (ours, as the walk has
    // them), nor the grid's houses this side of the railway (our far town). A house moves as its
    // face to us does (its depth is its near face's, x = const: exact); the store and the houses
    // at the T, too near and too deep to move as one, are painted again every half metre of the
    // camera's way past them, each painting drawn only there (mv.within)
    function xItems(g, c, L, lg, items) {
        const X = XF();
        if (!X || !L) return;
        const [c0, dx] = xcam(c), lit = new Map(), { XBAR } = XP();
        const keep = (it) => it.id !== 'crossing/catenary' && !(it.id.startsWith('crossing/lamp/') && Number(it.id.slice(14)) > -124) && !(it.id.startsWith('crossing/lot/') && it.box[1][2] > RUN.lot);
        if (lg) X.paintFor(lg, c0, L, { ground: false, lights: true, sink: (its) => { for (const it of its) lit.set(it.id, it.draw); } });
        X.paintFor(g, c0, L, { ground: false, lights: !lg, sink: (its) => {
            for (const it of its) {
                if (!keep(it)) continue;
                const lt = lit.get(it.id), lot = it.id.startsWith('crossing/lot/'), store = it.id === 'crossing/store';
                const xn = it.box[0][0] + 1, zm = (it.box[0][2] + it.box[1][2]) / 2;
                const p = store ? [0.5, 1, XBAR.front] : lot && xn > RIG_X + 1 ? [xn, it.p[1], it.p[2]] : it.p;
                const base = { draw: shifted(g, dx, it.draw), light: lt ? shifted(lg, dx, lt) : undefined, first: it.first ?? 0, p, box: it.box, zkey: false, x0: 0, tag: null };
                if (store || (lot && zm < -190 && xn > RIG_X + 1 && xn - RIG_X < 25)) {
                    // (the camera's way while it is in the frame, from the store's door)
                    const hi = Math.min(-186, it.box[1][2] - 1 + 0.75 * (it.box[1][0] - 1 - RIG_X));
                    for (let zs = RUN.z1; zs <= hi + 1e-6; zs += 0.5) {
                        const mv = { within: [zs - 0.25, zs + 0.25], ...(store ? { zw: XBAR.front } : {}) };
                        if (c.eye[2] === zs) items.push({ ...base, z: c.depth(p), id: it.id + '@' + zs, at: zs, mv });
                    }
                    continue;
                }
                items.push({ ...base, z: c.depth(p), id: it.id });
            }
        } });
    }
    // a strip of the run's ground: the station road's (ours) to the T, a dull earth under what
    // stands past it (and, from the last strip, out to the haze), crossing.js's ground over it cut
    // to the strip on the ground's own plane (the pools are laid on with 'screen': a sliver of them
    // past the strip's ground would be a bright seam) (the T, the store's pavement, the markings;
    // past the railway's bed: the crossing itself is ours); on lg the same with crossing.js's pools
    // of the night's lights
    function runGround(g, c, L, o, a, b) {
        const X = XF(), last = b <= RUN.z1 + 0.01, quad = (x0, x1, za, zb, y = 0) => [[x0, y, za], [x1, y, za], [x1, y, zb], [x0, y, zb]];
        const paint = (gg, lights) => {
            const E = kitFor(gg, c, L, o);
            if (b < RUN.T) { const za = Math.min(a, RUN.T), zb = last ? -600 : b; E.fill(quad(-400, 400, za, zb), E.L(pc('#8c8f86'), [30, 0, (za + zb) / 2], 0.1)); }
            if (a > RUN.T) ground(E, a, Math.max(b, RUN.T));
            if (!X || b > RUN.bed) return;
            const [c0, dx] = xcam(c), q = K.boxed(c.poly(quad(-400, 400, Math.min(a, RUN.bed), last ? -600 : b)));
            if (q.length < 3) return;
            gg.save();
            P.path(gg, q); gg.clip();
            shifted(gg, dx, () => X.paintFor(gg, c0, L, { ground: true, lights, sink: () => {} }))();
            gg.restore();
        };
        paint(g, !o.lg);
        if (!o.lg || !X) return false;
        paint(o.lg, true);
        return true;
    }
    function runside(E) {
        const X = XP();
        if (!X) return;
        for (const L of X.LOTS) if (L.s > 0 && L.kind === 'shop' && L.z1 < -170) shopDress(E, L);
    }
    // Bar 75's stretch (z −185 → −175), the best dressed: the rice shop's shutter down with its
    // name painted across it, its bench before it (the shop's cat on it), the delivery bicycle with
    // a sack in its basket, the pots; the chemist's still open, its packs stacked out front
    function shopDress(E, L) {
        const za = L.z0 - 0.2, zb = L.z1 + 0.2, l2 = za - zb, A = faceOf(1, HALF + 0.2, za), A0 = faceOf(1, HALF, L.z0), seed = 'sd' + L.seed;
        if (L.shut) {
            E.put(A(l2 / 2, 1.3, 0.03), () => {
                const pm = A(l2 / 2, 1.3, 0), sc = E.sc(pm), q = qOf(E, A, 0.3, l2 - 0.3, 0.02, 2.5, 0.012), g = E.g;
                // the name painted across the shutter, a red band under it, the slats' joints over the paint
                poly(g, rect(q, 0.16, 0.84, 0.4, 0.45), E.L(pc('#c4453b'), pm, 0.3), 0.95);
                const nm = '山田米店', cw = 0.1, ch = 0.3;
                E.text(q, nm, { u: 0.5 - (cw * E.text.width(nm)) / 2, v: 0.85, cw, ch, col: E.L(pc('#1f3a8c'), pm, 0.2), bold: 0.17, seed: seed + 'n' });
                if (sc > 10) for (let v = 0.5; v < 0.85; v += 0.075 / 2.48) rule(g, q(0.28, v), q(0.72, v), E.L(T.joint, pm, -0.4), clamp(sc * 0.008, 0.4, 1.4), { alpha: 0.35, dry: 0.1, seed: v });
                // its bottom bar with the two grips, the padlock
                E.box(A(0.3, 0.02, 0.05), A(l2 - 0.3, 0.1, 0), T.tin, {});
                for (const a of [l2 * 0.3, l2 * 0.7]) E.box(A(a - 0.12, 0.06, 0.09), A(a + 0.12, 0.09, 0.05), T.steelDark, {});
                if (sc > 20) { const lp = E.pt(A(l2 / 2, 0.08, 0.08)); P.dab(g, lp[0], lp[1], sc * 0.045, sc * 0.055, 0, E.L(pc('#b8933c'), pm, 0.4), { seed: seed + 'lk' }); }
                // the enamel plate on the pillar: お米, red on white
                const eq = qOf(E, A, 0.05, 0.27, 1.15, 2.15, 0.012);
                poly(g, rect(eq, 0, 1, 0, 1), E.L(pc('#f1ede2'), pm, 0.35));
                E.text(eq, 'お米', { u: 0.18, v: 0.9, cw: 0.64, ch: 0.36, down: true, col: E.L(pc('#c4453b'), pm, 0.2), bold: 0.14, min: 1.6 });
                if (sc > 25) for (const v of [0.04, 0.96]) { const sp = eq(0.5, v); P.dab(g, sp[0], sp[1], sc * 0.012, sc * 0.012, 0, E.L(T.steelDark, pm, 0), { seed: seed + v }); }
                // the meter on the far pillar, the rust run from the shutter's box
                E.box(A(l2 - 0.27, 1.5, 0.14), A(l2 - 0.05, 1.85, 0.02), pc('#c9ccc4'), {});
                if (sc > 18) for (const a of [0.9, 3.1, 5.6]) E.line(A(a, 2.5, 0.013), A(a + 0.03, 1.2 + (a % 1), 0.013), E.L(pc('#8a5a44'), pm, -0.2), clamp(sc * 0.012, 0.5, 2), { alpha: 0.4, dry: 0.5 });
            }, 0, [[HALF + 0.1, 0, zb - 0.1], [HALF + 0.25, 2.6, za + 0.1]]);
            // the bench before it, the cat's (drawn live), and the delivery bicycle, a sack in its basket
            const bz = L.z0 - 3.0;
            E.put([HALF - 0.4, 0.3, bz], () => bench(E, HALF - 0.6, HALF - 0.2, bz + 0.75, bz - 0.75), 0, [[HALF - 0.7, 0, bz - 0.9], [HALF - 0.1, 0.6, bz + 0.9]]);
            const kz = L.z0 - 5.4;
            E.put([HALF - 0.5, 0.5, kz - 0.7], () => K.bicycle(E, [HALF - 0.48, 0, kz], -Math.PI / 2 - 0.05, pc('#2f4f7a'), { r: 0.33, load: pc('#e9e2cf') }), 0, [[HALF - 1.0, 0, kz - 1.6], [HALF - 0.1, 1.3, kz + 0.3]]);
            E.put(A0(1.0, 0.4, 0.3), () => pots(E, A0, 0.4, 1.7, seed + 'p'), 0, [[HALF - 0.6, 0, L.z0 - 2], [HALF, 0.9, L.z0]]);
        } else {
            // packs of tissues and paper stacked on a low stand out front, the yellow price cards on them
            const pz = L.z0 - 1.6;
            E.put([HALF - 0.25, 0.5, pz], () => {
                const pm = [HALF - 0.25, 0.5, pz], sc = E.sc(pm), r = P.rng(seed + 'pk');
                E.box([HALF - 0.55, 0, pz + 0.9], [HALF - 0.05, 0.12, pz - 0.9], T.steel, {});
                for (let row = 0; row < 3; row++) for (let a = -0.85; a < 0.8; a += 0.3 + r() * 0.06) {
                    const y0 = 0.12 + row * 0.24, col = [pc('#f4f1ea'), pc('#f0c9d2'), pc('#c9dcef'), pc('#f3e6b8')][Math.floor(r() * 4)];
                    E.box([HALF - 0.5 + row * 0.04, y0, pz + a + 0.27], [HALF - 0.1, y0 + 0.23, pz + a], col, { k: 0.1 });
                    if (sc > 20 && r() < 0.6) { const q = qOf(E, faceOf(1, HALF - 0.5 + row * 0.04, pz + a + 0.25), 0.03, 0.22, y0 + 0.05, y0 + 0.17, 0.003); poly(E.g, rect(q, 0, 1, 0, 1), E.L(pc('#2f8fc8'), pm, 0.2), 0.8); }
                    if (sc > 20 && r() < 0.35) { const q = qOf(E, faceOf(1, HALF - 0.5 + row * 0.04, pz + a + 0.2), 0, 0.14, y0 + 0.12, y0 + 0.22, 0.006); poly(E.g, rect(q, 0, 1, 0, 1), E.G(pc('#f6d23a'), pm)); }
                }
            }, 0, [[HALF - 0.7, 0, pz - 1], [HALF, 0.9, pz + 1]]);
        }
    }
    // a backless wooden bench, its planks and its four legs
    function bench(E, x0, x1, z0, z1) {
        const pm = [(x0 + x1) / 2, 0.4, (z0 + z1) / 2], sc = E.sc(pm);
        for (const [z, d] of [[z0 - 0.1, 1], [z1 + 0.1, -1]]) for (const x of [x0 + 0.06, x1 - 0.06]) E.box([x - 0.03, 0, z - 0.03 * d], [x + 0.03, 0.4, z - 0.09 * d], C.woodDark, {});
        E.box([x0, 0.4, z0], [x1, 0.45, z1], C.woodPale, {});
        if (sc > 20) for (const u of [0.33, 0.66]) E.line([lerp(x0, x1, u), 0.452, z0], [lerp(x0, x1, u), 0.452, z1], E.L(C.woodDark, pm, -0.3), clamp(sc * 0.008, 0.5, 1.6), { dry: 0 });
    }
    // the rice shop's cat on its bench, its head following him as he runs past (on twos): a white
    // shop cat with a red patch and a black one, its back to the road, in the lamp's light (as he
    // takes it: figLight), pale against the shutter so that it reads at speed
    const RUN_CAT = { x: HALF - 0.4, y: 0.45, z: -178.15, psi: 0.2, size: 1.3 };
    function runCat(g, c, zc, t) {
        const cat = RUN_CAT, tt = twos(t), look = clamp((cat.z - zc) / 1.6, -1, 1), near = 1 - smooth(1.5, 5, Math.abs(cat.z - zc));
        const cam0 = (x, y, z) => { const p = c.P({ x, y: y + cat.y, z }); return [p.x, p.y, p.s]; };
        cam0.eye = [c.eye[0], c.eye[1] - cat.y, c.eye[2]]; cam0.fwd = c.fwd;
        Mob.cat(g, cam0, cat.x, cat.z, figLight(cat.x, cat.z, cat.y + 0.3, t), { psi: cat.psi, up: near, look: look * 0.8, ear: Math.floor(tt * 12) % 17 < 2 ? 0.8 : 0, tail: Math.sin(tt * 2.6) * 0.4 + near * 0.5, size: cat.size, coat: 'calico' });
    }
    const VENDC = pc('#dff0ee');
    // the light a figure takes on the road from what is lit near it: the street lamps (crossing.js's
    // under(): exp(−d²/40) of each tube, half of it at most), the drinks machines (their reach
    // 2.6 m, the front's white light), the shops still open and the store, as [lamp, white] weights
    function nearLight(x, z, t) {
        let lamp = 0, vend = 0;
        for (const l of allLamps()) { const on = lampOn(l.i, t); if (on > 0) lamp += on * Math.exp(-((l.x - l.arm + 0.25 - x) ** 2 + (l.z - z) ** 2) / 40); }
        const X = XP();
        // (a shop still open lights the road from its front: its light along the front, 5 m out)
        if (X) for (const L of X.LOTS) if (L.kind === 'shop' && !L.shut) { const zz = clamp(z, L.z1 + 0.5, L.z0 - 0.5), d2 = (L.s * (HALF + 0.2) - x) ** 2 + (zz - z) ** 2 * 4; vend += 0.4 * Math.exp(-d2 / 25); }
        if (X) for (const v of X.VENDS) { const fx = v.x + v.face[0] * 0.8, fz = v.z + v.face[2] * 0.8, d2 = (fx - x) ** 2 + (fz - z) ** 2, front = (x - v.x) * v.face[0] + (z - v.z) * v.face[2]; if (front > 0) vend += 0.7 * Math.exp(-d2 / (2.6 * 2.6)); }
        // (the store's white light out of its glass over its pavement and the T: crossing.js's
        // two lights of it, 3.4 m and 2.8 m out from its front, reaching 6 m and 3.6 m)
        if (X?.STORE && z > X.XBAR.front) for (const [lx, dz, R, k] of [[(X.STORE.x0 + X.STORE.x1) / 2, 3.4, 6, 0.95], [-8, 2.8, 3.6, 0.55]]) vend += k * Math.exp(-((lx - x) ** 2 + (X.XBAR.front + dz - z) ** 2) / (R * R));
        return [lamp, vend];
    }

    // ------------------------------------------------------------------ the run's smear
    // At running speed the pan smears what it passes, as the 90s cels of a fast pan were blurred:
    // each layer along the run by as far as it slides in a share of a drawing (o.smear seconds,
    // default 1/48: a quarter of a drawing on twos, ~21 px on the fronts across the road at 6 m/s), so the nearer the layer the longer its smear; the lamps'
    // light streaks with the layer it is in; the ground by its rows (each row is a depth); the sky
    // not at all. The pieces are drawn band by band (Avenue's sideBack, o.band), each band on its
    // own canvas, smeared, laid on.
    const RUN_BANDS = [[60, 1e9], [32, 60], [19, 32], [12.5, 19], [9, 12.5], [7, 9], [5.2, 7], [2.4, 5.2]];
    let SM = null;
    function smCanvas(i, g) {
        SM = SM ?? [];
        const cv = (SM[i] = SM[i] ?? document.createElement('canvas'));
        if (cv.width !== g.canvas.width || cv.height !== g.canvas.height) { cv.width = g.canvas.width; cv.height = g.canvas.height; }
        const cg = cv.getContext('2d');
        cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; cg.filter = 'none';
        cg.clearRect(0, 0, cv.width, cv.height);
        cg.setTransform(g.getTransform());
        return cg;
    }
    // a canvas's rows y0…y1 (px) smeared along x by len px: boxes of 1, 2, 4… px averaged in
    // (premultiplied: the 'lighter' sum of two halves) on a canvas wider by the smear each side,
    // its edge columns drawn out into the margins (what is just out of frame is much like what is
    // at its edge: the frame's edges do not fade), then centred back
    const WIDE = [null, null];
    function wideOf(i, w, h) {
        const cv = (WIDE[i] = WIDE[i] ?? document.createElement('canvas'));
        if (cv.width !== w || cv.height < h) { cv.width = w; cv.height = Math.max(h, cv.height); }
        const cg = cv.getContext('2d');
        cg.setTransform(1, 0, 0, 1, 0, 0); cg.globalAlpha = 1; cg.globalCompositeOperation = 'source-over'; cg.filter = 'none';
        cg.clearRect(0, 0, cv.width, cv.height);
        return cg;
    }
    function smearRows(src, y0, y1, len) {
        if (len < 1.5) return;
        const cv = src.canvas, w = cv.width, Y = Math.max(0, Math.floor(y0)), h = Math.min(cv.height, Math.ceil(y1)) - Y;
        if (h <= 0) return;
        const M = Math.ceil(len) + 2, WW = w + 2 * M;
        let A = wideOf(0, WW, h), Bc = wideOf(1, WW, h);
        A.drawImage(cv, 0, Y, w, h, M, 0, w, h);
        A.drawImage(cv, 0, Y, 1, h, 0, 0, M, h);
        A.drawImage(cv, w - 1, Y, 1, h, M + w, 0, M, h);
        let sum = 0;
        for (let st = 1; sum < len - 1; st *= 2) {
            const sh = Math.min(st, len - 1 - sum);
            Bc.globalCompositeOperation = 'source-over'; Bc.globalAlpha = 1; Bc.clearRect(0, 0, WW, h);
            Bc.globalAlpha = 0.5; Bc.drawImage(A.canvas, 0, 0, WW, h, 0, 0, WW, h);
            Bc.globalCompositeOperation = 'lighter'; Bc.drawImage(A.canvas, 0, 0, WW, h, sh, 0, WW, h);
            [A, Bc] = [Bc, A];
            sum += sh;
        }
        src.save(); src.setTransform(1, 0, 0, 1, 0, 0); src.globalAlpha = 1; src.globalCompositeOperation = 'source-over'; src.filter = 'none';
        src.clearRect(0, Y, w, h);
        // (the smear runs both ways from where the layer is at mid-exposure)
        src.drawImage(A.canvas, M + sum / 2, 0, w, h, 0, Y, w, h);
        src.restore();
    }
    function runPan(g, env, t, o, layer) {
        const rig = RIGS[o.rig ?? 'run'], zc = o.z ?? Z(t), v = Math.abs(o.run), tau = o.smear ?? 1 / 48, k = env.k, ga = rig.f * v * tau;
        const base = { ...o, z: zc, layer: 'all' };
        let c = null;
        if (layer !== 'fore') {
            // the sky, as it is; the ground smeared row by row (a row of the ground is at one depth)
            c = Avenue.sideBack(g, env, rig.name, t, { ...base, band: [-1, -1], noGround: true });
            const gg = smCanvas(0, g);
            Avenue.sideBack(gg, env, rig.name, t, { ...base, band: [-1, -1], noSky: true });
            for (let y = rig.cy - 8; y < H; y += 18) smearRows(gg, y * k, (y + 18) * k, (ga * Math.max(0, y + 9 - rig.cy)) / rig.y / rig.f * k);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(gg.canvas, 0, 0); g.restore();
        }
        const bands = layer === 'fore' ? [[0, rig.split]] : RUN_BANDS, dc = (RUN_CAT.x - rig.x) * rig.look - 0.05;
        for (const [d0, d1] of bands) {
            const bg = smCanvas(1, g);
            CAT_OWN = true;
            try { c = Avenue.sideBack(bg, env, rig.name, t, { ...base, band: [d0, d1], noSky: true, noGround: true }); } finally { CAT_OWN = false; }
            const dm = d1 > 1e8 ? 2 * d0 : Math.sqrt(Math.max(0.6, d0) * d1), len = Math.min(260, ga / dm) * k;
            smearRows(bg, 0, H * k, len);
            g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg.canvas, 0, 0); g.restore();
            // (the cat over its band, smeared a third as much: the eye catches it as he passes)
            if (rig.name === 'run' && dc >= d0 && dc < d1 && Math.abs(RUN_CAT.z - zc) < 12) {
                const cg = smCanvas(1, g);
                runCat(cg, K.sideCam(rig, zc), zc, t);
                smearRows(cg, 0, H * k, len / 3);
                g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(cg.canvas, 0, 0); g.restore();
            }
        }
        return c;
    }
    let CAT_OWN = false;

    // ------------------------------------------------------------------ the road as a world of the avenue's rigs
    const SPANS = [[-24, -0.4], [-117, -79]];
    // what each of the avenue's rigs sees of the road (the reels' insert: bar 33 just past the
    // mouth, bar 45 by the bicycle park, where Z holds at −103.4)
    const RIG_SPANS = { side: SPANS, reels: [[-9, -0.4], [-110, -97]], run: [[RUN.z1, -110]] };
    WORLDS.push({
        name: 'road', signAt: 2.0,
        // (the run's stretch is painted at night only)
        spans: (rig, L) => (rig.name === 'run' && !L ? [] : RIG_SPANS[rig.name] ?? []),
        items: (g, c, L, units, sink, lg) => lent(c, () => paintRoad(g, c, L, { sink, units, lg })),
        ground: (g, c, L, z0, z1, lg) => lent(c, () => paintRoad(g, c, L, { floor: [z0, z1], lg })),
        mix: (t, st) => st?.night ?? night(t),
        grade: gradeNight,
        pieceMix: (pb, t) => (pb.tag === 'win' ? winMix(pb.id, pb.zs, t) : pb.tag === 'winb' ? winbMix(pb.id, t) : undefined),
        sky: (g, env, rig, c, t) => {
            if (!RIG_SPANS[rig.name] || c.eye[2] > 6) return;
            // (a long lens keeps the sky's own: its clouds are painted for the walk's lenses)
            const v = { name: 'road-' + rig.name, yaw: AZ_Z + 90 * rig.look, f: Math.min(rig.f, 1150), cy: rig.cy };
            Sky.back(g, env, v, t);
            nightSky(g, v, t);
            greenLight(g, c, t);
        },
        onGround: (g, rig, c, t) => {
            if (!RIG_SPANS[rig.name]) return;
            // (the run's lamps past the crossing are crossing.js's: their pools are in its ground)
            for (const l of LAMPS) if (Math.abs(l.z - c.eye[2]) < 14) lampPool(g, c, l, lampOn(l.i, t));
        },
        live: (rig, zc, t) => {
            if (!RIG_SPANS[rig.name] || zc > 4) return [];
            const out = [], d = (x) => (x - rig.x) * rig.look, c0 = sideCamFor(rig, zc), L = lightOf(c0, 1);
            const mixL = (col, p, k) => mix(lightOf(c0, 0)(col, p, k), nightCol(L(col, p, k)), night(t));
            if (zc > -26 && zc < 6) out.push({ d: d(HALF - TV.d) - 0.02, draw: (g, c) => screens(g, c, t) });
            for (const l of LAMPS) if (Math.abs(l.z - zc) < 14) out.push({ d: d(l.x - l.arm) - 0.05, draw: (g, c) => lampHead(g, c, l, lampOn(l.i, t)) });
            for (const cat of CATS) if (Math.abs(cat.z - zc) < 12 && (cat.at !== null ? t >= B(40) : t < B(40))) out.push({ d: d(cat.x) + 0.08, draw: (g, c) => catLive(g, c, cat, t, mixL) });
            if (rig.name === 'run' && !CAT_OWN && Math.abs(RUN_CAT.z - zc) < 12) out.push({ d: d(RUN_CAT.x) - 0.05, draw: (g, c) => runCat(g, c, zc, t) });
            out.push({ d: d(BACK.x) - 0.1, draw: (g, c) => gullsLive(g, c, t, zc + 16, zc - 22) });
            // the platform's lamp and the name board's, the car park's beyond the line
            if (zc < -84) out.push({ d: d(PLAT.top + 0.4) - 0.3, draw: (g, c) => railLights(g, c, t) });
            return out;
        },
    });
    const sideCamFor = (rig, zc) => K.sideCam(rig, zc);

    // ------------------------------------------------------------------ the views
    // 'clock' (bar 39): close on the station's clock from the road, looking up at it; its hands
    // spin (three hours round in three beats, slowing) and stop at 5:47 on the fourth with a jolt.
    // 'lamps' (bar 43): from the road by the crossing up the road to the avenue, the lamps in a row.
    const VIEWS = {
        clock: { eye: [CLOCK.x - 3.3, CLOCK.y - 0.7, CLOCK.z + 0.5], target: [CLOCK.x, CLOCK.y + 0.05, CLOCK.z], level: false, f: 2350, cx: 720, cy: 540, near: 0.3, winAt: B(39) },
        lamps: { eye: [-0.3, 1.5, -113.6], target: [-0.3, 1.62, 0], level: false, f: 1100, cx: 720, cy: 590, near: 0.3, winAt: B(43) },
    };
    const cams = {};
    /** A view's camera (for the figures drawn on it). */
    function cam(view) { return (cams[view] = cams[view] ?? makeCam(view, VIEWS[view])); }
    function skyOf(view) {
        const c = cam(view), yaw = AZ_Z + Math.atan2(c.fwd[0], c.fwd[2]) / DEG, pitch = Math.asin(c.fwd[1]);
        // (a long lens keeps the sky's own: its clouds are painted for the walk's lenses)
        return { name: 'road-' + view, yaw, f: Math.min(c.F, 1150), cy: c.cy + c.F * Math.tan(pitch) };
    }
    function clockTime(t) {
        const tt = twos(t), u = clamp((tt - B(39)) / (B(39, 3) - B(39))), e = 1 - Math.pow(1 - u, 3);
        let T = 5 * 60 + CLOCK.m + 180 * (e - 1);
        if (tt >= B(39, 3)) { const k = Math.floor((tt - B(39, 3)) * 12 + 1e-6); T += [1.2, -0.5, 0.2][k] ?? 0; }
        return { h: Math.floor(T / 60), m: T - 60 * Math.floor(T / 60) };
    }
    /**
     * The road at t in a view, everything behind the figures:
     *   'pan'    the walk's pan (Avenue's rig 'side' on the road's z, Road.Z(t)); o as Avenue.sideBack
     *            (o.layer 'back' | 'fore' | 'all', default 'back'; o.z the camera's z; o.rig)
     *   'clock'  the insert on the station's clock (bar 39), its hands live
     *   'lamps'  up the road from the crossing (bar 43), its lamps live
     * Returns the camera, for the figures.
     */
    function back(g, env, view, t = 0, o = {}) {
        if (view === 'pan') {
            const z = o.z ?? Z(t), rig = o.rig ?? panRig(z, o);
            if (o.run) return runPan(g, env, t, { ...o, z, rig }, 'back');
            return Avenue.sideBack(g, env, rig, t, { ...o, z, layer: o.layer ?? 'back' });
        }
        const c = cam(view), v = VIEWS[view], n = o.night ?? night(t);
        Sky.back(g, env, skyOf(view), t);
        nightSky(g, skyOf(view), t);
        greenLight(g, c, t);
        const paint = (L, only) => (gg) => { paintRoad(gg, c, L, { noHands: view === 'clock', only }); P.gouache(gg, 1); if (L) gradeNight(gg, env.k); };
        Motion.sprite('road/' + view + '/0', { x: 0, y: 0, w: W, h: H }, env.k, paint(0)).draw(g);
        if (n > 0) { g.save(); g.globalAlpha = n; Motion.sprite('road/' + view + '/1', { x: 0, y: 0, w: W, h: H }, env.k, paint(1)).draw(g); g.restore(); }
        // the windows lit by the view's time (they came on one by one before it)
        const wins = Motion.sprite('road/' + view + '/win', { x: 0, y: 0, w: W, h: H }, env.k, (gg) => {
            const keep = [];
            paintRoad(gg, c, 1, { only: 'win', sink: (items) => { for (const it of items) if (winOnAt(it.id, it.box ? (it.box[0][2] + it.box[1][2]) / 2 : it.p[2]) <= v.winAt) keep.push(it); } });
            keep.sort((a, b) => b.z - a.z).forEach((it) => it.draw());
            P.gouache(gg, 1);
            gradeNight(gg, env.k);
        });
        wins.draw(g);
        if (view === 'clock') {
            const { h, m } = clockTime(t), at = (a, rr, d = 0) => [CLOCK.x - d, CLOCK.y + Math.cos(a) * rr, CLOCK.z - Math.sin(a) * rr], sc = c.F / c.depth([CLOCK.x, CLOCK.y, CLOCK.z]);
            const ink = mix(pc('#24242c'), pc('#2b2b33'), n);
            // the hands' shadow on the face, then the hands
            g.save(); g.globalAlpha = 0.18; clockHands(g, (p) => { const q = c.pt(p); return [q[0] + sc * 0.012, q[1] + sc * 0.016]; }, at, sc, h, m, pc('#000000')); g.restore();
            clockHands(g, (p) => c.pt(p), at, sc, h, m, ink);
        }
        if (view === 'lamps') {
            for (const l of LAMPS) lampPool(g, c, l, lampOn(l.i, t));
            for (const l of LAMPS) lampHead(g, c, l, lampOn(l.i, t), 1.3, 16);
        }
        return c;
    }
    // which of the avenue's rigs the pan is: in the avenue shut for the night (o.shut), Avenue's
    // 'anight'; past the crossing, 'run'; else the walk's 'side'
    const panRig = (z, o) => (o.shut && z > -0.4 ? 'anight' : z < RUN.z0 ? 'run' : 'side');
    /** What is in front of the figures: the pan's near layer (nothing for the other views). */
    function fore(g, env, view, t = 0, o = {}) {
        if (view === 'pan') {
            const z = o.z ?? Z(t), rig = o.rig ?? panRig(z, o);
            if (o.run) return runPan(g, env, t, { ...o, z, rig }, 'fore');
            return Avenue.sideBack(g, env, rig, t, { ...o, z, layer: 'fore' });
        }
        return cam(view);
    }
    /** The walk's camera z at t: the avenue's pan out of the mouth to bar 40, then from z −91 by the station, the walk's clock held through bars 45 and 47 (other shots). */
    const WALK_BARS = [40, 41, 42, 43, 44, 46, 48];
    function Z(t) {
        if (t < B(40)) return K.sideZ(t);
        let s = 0;
        for (const n of WALK_BARS) s += clamp(t - B(n), 0, B(n + 1) - B(n));
        return -91 - SPEED * s;
    }
    /** A figure's light on the road at (x, y, z) at t (the dusk's and the night's mixed), as (col, k) → paint. */
    // At night the street lamps near it light it (as crossing.js's under() has them: towards the
    // paint's own colour, a little of the tube's, half at most under a lamp) and so do the drinks
    // machines it passes in front of (their white light, close to); then the night's grade.
    function figLight(x, z, y = 1, t = 0, o = {}) {
        if (o.shut && z > -0.4) return avenueNight(x, z, y);
        const pc0 = { eye: [x - 2.4, 1.2, z], dist: () => 2.4 }, l0 = lightOf(pc0, 0), l1 = lightOf(pc0, 1), n = night(t), [lamp, vend] = n > 0.01 ? nearLight(x, z, t) : [0, 0];
        // (the figure is drawn over the paintings after their grade: its night paint goes through it too)
        return (col, k = 0) => {
            let v = l1(pc(col), [x, y, z], k);
            if (lamp > 0.003) v = mix(v, mix(pc(col), LAMPC, 0.15), clamp(lamp * 0.5 * (0.75 + 0.25 * k)));
            if (vend > 0.003) v = mix(v, mix(pc(col), VENDC, 0.12), clamp(vend * 0.45));
            return mix(l0(pc(col), [x, y, z], k), nightCol(v), n);
        };
    }
    const LAMPC = pc(typeof CelFilm !== 'undefined' && CelFilm.paint ? CelFilm.paint('#a6b898', 'print') : '#a6b898');
    // a figure's light in the avenue shut for the night (Avenue's hour 'night'): the night's light
    // through the grade, and what the lamps and the drinks machine add laid over it, as the
    // painting has them (nightGrade's light)
    function avenueNight(x, z, y) {
        const L0 = Avenue.hourLight('night', false), L1 = Avenue.hourLight('night', true);
        return (col, k = 0) => {
            col = pc(col);
            const a = L0(col, z, k, y, x), b = L1(col, z, k, y, x), base = nightCol(a);
            // (a figure stands in the light, where a wall only takes its edge: what the lamps add, half as much again)
            return base.map((v, j) => clamp(v + Math.max(0, b[j] - a[j]) * 1.65, 0, 255));
        };
    }
    return { night, Z, back, fore, cam, VIEWS, light: figLight, gradeNight, lampOn, clockTime, greenAt, PLAN, LAMPS, POLES, CATS, CLOCK, STATION, TVS, TV, SPANS, HALF, LINE, POLE_X, paint: paintRoad };
})();
