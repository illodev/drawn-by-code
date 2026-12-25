// The dog track (rig/stadium.js), page by page.   node tools/shot.mjs cast-stadium --at 0,10,20 …   (page n lives at 10·n seconds; the second inside it is the shot's)
{ const { lerp, clamp, smooth } = Body, T = (n) => performance.now() - n, BEAT = 154 / 60;
const COAT = { 2: 'black', 3: 'brindle', 4: 'blue' }, DYE = { 2: '#1f5fae', 3: '#efe6d2', 4: '#1f8a5c' }, STEP = 1180, V = Stadium.PACE * BEAT;
// dogs: [{ s, lane, n, u }]
const body = (d) => World.body(Run.pose(d.u, STEP), Stadium.track(d.s, d.lane));
const run = (g, S, L, dogs, env, o = {}) => { for (const d of dogs.map((d) => ({ ...d, p: Stadium.track(d.s, d.lane) })).sort((a, b) => S.cam.at(b.p.x, 0.5, b.p.z)[2] - S.cam.at(a.p.x, 0.5, a.p.z)[2])) World.hound(g, S.cam, d.p, Run.pose(d.u, STEP), { style: 'deco', res: env.k, lamps: S.lamps, sky: S.sky, behind: [L], jacket: 1, number: d.n, coat: COAT[d.n], cap: !COAT[d.n], dye: DYE[d.n], ...o }); };
const four = (s, u, l = [3.9, 5, 5.8, 6.5], back = [0, 0.7, 1.7, 2.7]) => l.map((lane, i) => ({ s: s - back[i], lane, n: i + 1, u: u * BEAT + [0, 0.3, 0.55, 0.8][i] }));
// a frame of part B: sky, place, shadows, dogs, halos
function deco(g, u, env, cam, dogs, o = {}) {
    const t0 = performance.now(), S = Stadium.place({ cam, res: env.k, t: u, beats: u * BEAT, pack: dogs[0]?.s, kick: o.gate ? [] : dogs, ...o }), ta = performance.now(); Stadium.sky(g, cam, u, o.sky); const tb = performance.now(); let L = o.hold ? Stadium.hold(o.hold, env, S) : Stadium.shoot(S, o.rush ? { fine: 1 } : {}); const tc = performance.now(); if (o.rush) L = Stadium.rush(L, o.rush); L.put(g); if (dogs.length) Stadium.shade(g, S, L, dogs.flatMap(body)); const t1 = performance.now(); run(g, S, L, dogs, env, o.dog); Stadium.halos(g, S, [L]); console.log('tris', [...S.set, ...S.moving].reduce((a, q) => a + q.g.t.length / 3, 0), 'pieces', S.set.length + S.moving.length, 'build', (ta - t0) | 0, 'sky', (tb - ta) | 0, 'shoot', (tc - tb) | 0, 'shade', (t1 - tc) | 0, 'dogs', T(t1) | 0); return { S, L };
}
// a frame of part C: the violet sky and the smoke, the fire of paint/blaze.js behind, the place, fire before it, dogs in ink
function cel(g, u, env, cam, dogs, o = {}) {
    const t0 = performance.now(), S = Stadium.place({ paint: 'cel', cam, res: env.k, t: u, ...o }), fo = { res: env.k, breeze: o.breeze, ...(o.smoke === 0 ? { smoke: 0 } : {}) }; Stadium.skyCel(g, cam, u, o.sky); const t1 = performance.now(); Blaze.fires(g, cam, S.fires, u + 5, { ...fo, when: 'back' }); const t2 = performance.now(), L = Stadium.shoot(S); L.put(g); if (o.wash) Blaze.wash(g, L, S.fires.map((f) => [f, Math.hypot(f.at[0] - cam.E[0], f.at[2] - cam.E[2])]).sort((a, b) => a[1] - b[1]).slice(0, o.wash).map((q) => q[0]), u + 5, { a: 0.7, reach: 3, res: env.k }); const t3 = performance.now(); if (dogs.length) Stadium.shade(g, S, L, dogs.flatMap(body), 0.7);
    Blaze.fires(g, cam, S.fires, u + 5, { ...fo, when: 'front', layers: [L] }); if (cam.E[1] > 14) Stadium.glare(g, S, 0.8); const t4 = performance.now(); run(g, S, L, dogs, env, { style: 'cel', jacket: 0, dye: undefined, ...o.dog }); console.log('tris', [...S.set, ...S.moving].reduce((a, q) => a + q.g.t.length / 3, 0), 'sky', (t1 - t0) | 0, 'fire behind', (t2 - t1) | 0, 'shoot', (t3 - t2) | 0, 'fire before', (t4 - t3) | 0, S.fires.length, 'dogs', T(t4) | 0); return { S, L };
}
const PAGES = {
    // 0: B02, the race from the infield, the lens running with them: she, the rivals behind her, the fence, the disc
    0(g, u, env) { const s = 8 + u * V, at = (u) => Stadium.lens('B02', u); deco(g, u, env, at(u), four(s + 0.4, u, [3.1, 4.3, 5.4, 6.3], [0, 0.9, 1.9, 2.9]), { rush: at(u + 1 / 48), sky: { az: 50, el: 11, r: 11 } }); },
    // 1: the stand, whole, from the infield
    1(g, u, env) { deco(g, u, env, Stadium.lens('stand', u), four(-6 + u * V, u), { hold: 'stand', sky: { az: 40, el: 13, r: 8 } }); },
    // 2: B28, out of the boxes along the straight into the bend
    2(g, u, env) { const s = -30 + u * V; deco(g, u, env, Stadium.lens('B28', u), four(s, u, [2.2, 3.5, 4.8, 6.1], [0, 0.8, 0.4, 1.4]), { fine: 1, sky: { az: 88, el: 9, r: 10 } }); },
    // 3: B03, just ahead of the hare, looking back at the four in the bend
    3(g, u, env) { const s = 66 + u * V, a = Stadium.P(s + 7, 6.2, 0.55), b = Stadium.P(s - 5, 3.2, 0.6); deco(g, u, env, Stadium.lens('B03', u), four(s, u, [2.6, 3.8, 5, 6.2], [0, 1.4, 2.6, 3.6]), { fine: 1, sky: { az: -60, el: 10, r: 9 } }); },
    // 4: B08, from high above
    4(g, u, env) { const s = 20 + u * V; deco(g, u, env, Stadium.lens('B08', u), four(s, u), { sky: {} }); },
    // 5: B01, B16, B34, the boxes from the front; the gates go up at 0.2 s and drop at 1.2
    5(g, u, env) { const k = u < 1.2 ? Stadium.thrown(u - 0.2) : Stadium.dropped(u - 1.2), dogs = [1, 2, 3, 4].map((n) => { const b = Stadium.box(n), go = Math.max(0, u - 0.24 - 0.02 * n) * 9 * (1 - 0.04 * n); return { s: b.s + go, lane: b.lane, n, u: 0.6 + go / 4.85 }; }); deco(g, u, env, Stadium.lens('B01', u), dogs, { gate: k, sky: { az: -90, el: 14, r: 9 } }); },
    // 6: B28, inside box 1, from behind her head: the gate, the track, the hare gone
    6(g, u, env) { const b = Stadium.box(1); deco(g, u, env, Stadium.lens('B28in', u), [{ s: b.s, lane: b.lane, n: 1, u: 0.6 }], { gate: Stadium.thrown(u - 0.2), sky: { az: 88, el: 9, r: 10 } }); },
    // 7: B27, the stadium grows: a ring a beat, then the dome
    7(g, u, env) { const b = u * BEAT, k = smooth(0, 9, b); deco(g, u, env, Stadium.lens('B27', u), four(20 + u * V, u), { tiers: Math.min(7, b), land: true, dome: clamp((b - 7.4) / 2.2), sky: { az: 10, el: 14, r: 8 } }); },
    // 8: B26, nights and nights: she on the spot of the frame, the disc behind changes on every beat, the hands of the clock spin
    8(g, u, env) { const b = u * BEAT, n = Math.floor(b), s = -34 + u * V; deco(g, u, env, Stadium.lens('B26', u), [{ s, lane: 3.4, n: 1, u: b }], { hour: 9 + b * 6, zones: ['track', 'rails', 'bowl', 'masts', 'crowd'], sky: { az: 0, el: 9, r: 15, disc: ['gold', 'white', 'red', 'white'][n % 4], day: n % 2 } }); },
    // 9: B04, the rail at the height of her eye: the apron where the shoes stand, the hare's rail, the windows
    9(g, u, env) { deco(g, u, env, Stadium.lens('B04', u), four(-24 + u * V, u, [3.6, 4.4, 5.2, 6]), { sky: {} }); },
    // 10: B09, B10, the finish: the line, the post with its sun, the crowd up
    10(g, u, env) { deco(g, u, env, Stadium.lens('B09', u), four(9.4 + (u - 0.2) * V, u, [2.9, 4, 5.2, 6], [0, 1.2, 2.6, 3.9]), { hold: 'B09', wild: 1, sky: { az: -34, el: 16, r: 9 } }); },
    // 11: B20, the hole in the fence
    11(g, u, env) { deco(g, u, env, Stadium.lens('B20', u), [], { sky: { az: -10, el: 30, r: 9 } }); },
    // 12: B25, beside the paws, the lens skims the sand
    12(g, u, env) { const s = -24 + u * V; deco(g, u, env, Stadium.lens('B25', u), four(s, u, [3.1, 4.4, 5.6, 6.4], [0, 1.4, 0.3, 2.2]), { sky: { az: -30, el: 14, r: 9 } }); },
    // 13: B17, B36, the owner's place: the round bar, the shelf, the motor under them
    13(g, u, env) { deco(g, u, env, Stadium.lens('B17', u), [], { sky: {} }); },
    // 14: C13, C05, the burning stand from the infield
    14(g, u, env) { cel(g, u, env, Stadium.lens('C13', u), [{ s: -2 + u * V, lane: -3.5, n: 1, u: u * BEAT }], { burn: 0.8, smoke: 0, fall: u > 0.8 ? u - 0.8 : 0 }); },
    // 15: C03, beside the burning hare along the far bend: the fire has got as far as the hare
    15(g, u, env) { const s = 150 + u * 30, c = Stadium.P(s + 3, 1.6, 1.0), a = Stadium.P(s - 5, 9.5, 1.5); cel(g, u, env, Stadium.lens('C03', u), [], { wash: 24, sky: { az: 128 }, burn: (x) => { let d = s - x; if (d < -Stadium.LEN / 2) d += Stadium.LEN; return x < 28 && x > -47 ? 0.7 : smooth(-1, 7, d) * 0.85; } }); },
    // 16: C15, C16: the yard, the light tower on the wall; at 0.5 s it slips
    16(g, u, env) { cel(g, u, env, Stadium.lens('C16', u), [], { burn: 0.6, tower: { slip: u - 0.5 }, sky: { az: 60 }, outside: 1, smoke: 0 }); },
    // 17: C14, under the boards: the drone's beam comes through the gaps and passes over their backs
    17(g, u, env) { const s = 54.4 + u * 1.3, cam = Stadium.lens('C14'), S = { cam, res: env.k, t: u, beam: [s, 1.9] }; Stadium.arm(S); g.fillStyle = '#0a0816'; g.fillRect(0, 0, 1600, 900);
        const lamps = [Stadium.overhead(s, 12.4), { dir: [0.2, 0.25, -0.95], color: '#ff7a34', power: 0.16 }], t0 = performance.now(), L = World.shoot(Stadium.under(), cam, { style: 'painted', mats: Stadium.matsUnder(), lamps, sky: ['#6a5ab0', '#ff7a34', 0.16], res: env.k }); L.put(g); const t1 = performance.now();
        // two of them flat on the ground, for the scale: the same lamps as the boards
        if (typeof Moves !== 'undefined') for (const [d, l, turn, coat] of [[57.6, 12.6, 2.6, undefined], [56.6, 13.5, -2.5, 'black']]) { const T = Stadium.track(d, l), P = Moves.flat(u + d), pl = Moves.at({ ...T, turn: turn - T.turn }, P); Stadium.shade(g, { ...S, lamps }, L, World.body(P, pl), 0.6); World.hound(g, cam, pl, P, { style: 'cel', res: env.k, lamps, cast: lamps[0], haze: { color: '#2a2358', k: 0.46 }, sky: ['#4a3f92', '#7a3a4a', 0.2], behind: [L], ...(coat ? { coat } : {}) }); }
        const t2 = performance.now(); Stadium.blades(g, { ...S, layers: [L] }, s); console.log('under', (t1 - t0) | 0, 'dogs', (t2 - t1) | 0, 'blades', T(t2) | 0);
    },
    // 18: C25, from very high: the ring of fire
    18(g, u, env) { const h = lerp(60, 330, smooth(0, 4, u)); cel(g, u, env, Stadium.lens('C25', u), [], { burn: 0.95, open: 1, tower: 1.5, grass: false, dark: 0.5, sky: { burn: 0.4 } }); },
    // 25: the public from over their heads (the bowl; from 5 s on the stand): hats, and the dark they stand in
    25(g, u, env) { const T = Stadium.track(70, 13), cam = u < 5 ? World.look([T.x - 7, 14, T.z + 9], [T.x, 2, T.z], { mm: 40 }) : World.look([6, 15, 4], [8, 5, -11], { mm: 40 }); deco(g, u, env, cam, [], { pack: 60, wild: 1, sky: {}, town: true }); },
    // 19: the crowd near by, on the balcony
    19(g, u, env) { deco(g, u, env, Stadium.lens('crowd', u), [], { pack: 6, wild: 1, sky: {} }); },
    // 20: A14, the box in the dark, gouache: she waits, the light of the track comes through the bars
    20(g, u, env) { const b = Stadium.box(1), cam = Stadium.lens('A14'), S = { cam, res: env.k, t: u }; Stadium.arm(S); const set = [...Stadium.boxes(0), ...Stadium.gate(1, Stadium.thrown(u - 0.3))]; g.fillStyle = '#0a1518'; g.fillRect(0, 0, 1600, 900); { const q = g.createRadialGradient(900, 420, 20, 900, 420, 420); q.addColorStop(0, '#ffe6a8'); q.addColorStop(0.5, '#c89a50'); q.addColorStop(1, '#3a4a48'); g.fillStyle = q; g.fillRect(0, 0, 1600, 900); }
        const lamps = [{ at: [b.x + 5, 2.6, b.z - 1.4], to: [b.x + 0.4, 0.2, b.z], cone: 0.5, color: '#ffe2a8', power: 3.4, reach: 6, soft: 0.02, cast: set, map: 1024 }, { at: [b.x - 0.9, 2.1, b.z + 1.1], to: [b.x + 0.45, 0.78, b.z], cone: 0.2, color: '#ffdca0', power: 1.6, reach: 4, soft: 0.02 }], sky = ['#5f8a94', '#3a5a60', 0.16], L = World.shoot(set, cam, { style: 'gouache', mats: Stadium.matsDark(), lamps, sky, res: env.k }); L.put(g); World.hound(g, cam, b, Run.pose(0.6, STEP), { style: 'body', res: env.k, lamps, sky, behind: [L], jacket: 1, number: 1 }); },
    // 21: C02, the gate of box 1 torn open
    21(g, u, env) { const b = Stadium.box(1); cel(g, u, env, Stadium.lens('C02', u), [], { burn: 0.5, torn: [1, smooth(0, 0.6, u)], gate: 0, flames: true }); },
    // 23, 24: C15, the light tower lets go: from the street outside, it comes over the wall; and from its foot
    23(g, u, env) { cel(g, u, env, Stadium.lens('C15', u), [], { burn: 0.6, tower: { slip: u - 0.5 }, sky: { az: 60 }, outside: 1, smoke: 0 }); },
    24(g, u, env) { cel(g, u, env, Stadium.lens('C15in', u), [], { burn: 0.6, tower: { slip: u - 0.5 }, sky: { az: 60 }, outside: 1, smoke: 0 }); },
    // 22: B38, the gate falls before the lens (the puppy's place)
    22(g, u, env) { const b = Stadium.box(1); deco(g, u, env, Stadium.lens('B38', u), [], { gate: Stadium.dropped(u), fine: 1, sky: { az: 88, el: 9, r: 10 } }); },
};
Film.page = (g, t, env) => { const n = Math.floor(t / 10 + 1e-6), u = t - n * 10; g.fillStyle = '#05070f'; g.fillRect(0, 0, 1600, 900); (PAGES[n] ?? PAGES[0])(g, u, env); }; }
