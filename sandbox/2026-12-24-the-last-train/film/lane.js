// D4 · 54 – 57.75 s · on the path of lights. The people of the train walk to the village between the lanterns of its
// people, because of her. One thread: THE CHILD, in front, by the hand of the violinist who sat beside him in the window.
//
// Global: Shots.D4(g, t, env). Set: Path.lane. Cast: Passengers, Neighbours, Keeper. `Lane.dev` is only for dev/lane/scene.js.
//
// EXPOSURE SHEET (on twos. The child, the violinist, the baker and the shawl share their drawings; the others are out of step with them)
//   child       54.0  in front, hand in hand, the wooden horse in the other mitten; two steps to one of hers. Looks up: the lantern on the trunk
//               54.8  the ones on our side · 55.3 the ones ahead, and a smile · 55.55 a big woman stops him: chin up · 55.95 stands
//               56.17 ducks under what comes over his head · 56.5 the shawl is on him, he shrinks · 56.66 opens his eyes, looks at her: a smile
//               56.92 walks on, wrapped · 57.1–57.3 looks back over his shoulder, to where the lamp of the keeper is; goes on looking
//   violinist   54.0  looks down at him · 54.7 up at the lights · 55.6 slows with him · 55.95 stands · 56.5 her smile · 57.0 walks on
//               her case on her back, on its strap; his hand in hers from the first frame to the last
//   baker       54.0  at the edge of the path in her shawl, her lantern planted in the snow · 55.55 sees him: that child is cold
//               55.65 a step to him; the shawl, a drawing each (OFF): 55.67 a hand opens it from inside · 55.75 both, wide · 55.83 off the near
//               shoulder · 55.92 off the other, a bunch in her hands · 56.0 held out · 56.08 open between her two hands
//               56.17–56.25 over his head · 56.33–56.5 two hands lower it on to his shoulders: 56.5 IT LANDS · 56.6–56.75 she closes it under his chin
//               56.9  the hands leave him · 57.0–57.4 a step back to let them by, her own arms round herself; looks after him
//   mother, woodcutter   (three more lanterns hang from the trunks along the way) hold their lanterns up at the left, where the path goes
//   sailor      somebody's trunk on his shoulder, behind his head, a hand on its corner · 55.7 slows behind them · 56.2 leans to see · 57.1 on
//   merchant    trudges, cross · 56.2 has to stop, looks over the sailor's arm · 56.6 the brows go up; it is not possible to go on being cross · 57.2 on
//   nurse       looks up at the lamps · 56.0 slows · couple: small steps, arm in arm, never stop
//   conductor   THE TAIL. 54.0 last down from his train: the keeper has him by the hand · 54.35 lets go · 54.6–55.8 counts them, one push of the hand each
//               55.95 all there: the hand comes down · 56.05–56.3 looks back at her, nods · 56.4 goes after them
//   keeper      small, by the engine, under its headlight: red kerchief, cap, navy coat, the lamp high. 54.0 helps the last one down
//               54.35 lets him go; the open hand stays in the air, 55.1 is down · 57.25–57.5 lifts the lamp a little more: he is looking. Stays
//   near row, from behind, each on its own drawings, every one of them follows the child with the head:
//     the small one  54.1 on tiptoe to see · 54.9 down · 55.9 on tiptoe again, up to the shawl · 56.8 down; the lantern swings with it
//     the smith      changes foot at 54.9 and 56.7, the lantern hanging from his hand swings after him
//     the fur hat    stamps with cold, left, right, 54.2–55.5 and 56.9; looks at the keeper at 57
//
// THE LIGHT IS THE SHOT: a face takes the light of the lantern it is passing (lit()) and falls half dark between two of
// them. The child is never let down below half: he is always the best lit of the passengers.
//
// DEPTH, back to front: Path.lane.back · halos of the far lamps · far row (feet in the snow of the bank) and their flames ·
//   the pool of the lantern in the snow, the baker in her shawl, that lantern · conductor, keeper, couple, nurse, merchant, sailor, violinist (the nearer to
//   us, the later) · the shawl on its way over the child's head · child · the shawl on him · his head again · the violinist's
//   hand on his · the baker's near arm · breath · Path.lane.near · near row, from the far end to us · snow · Path.lane.front
(function (root) {
    const P = PaintedLight, F = Figure, A = F.act, { lerp, clamp, add, lp, unit, sub } = F.u, { mix, line } = P, TAU = Math.PI * 2;
    const sm = (u) => { u = clamp(u); return u * u * (3 - 2 * u); }, tall = (y) => 0.857 * (y - 330), T0 = 54;

    // ------------------------------------------------------------------------------- the ground they walk on
    // the line of the path as a function of the distance walked, in figure units (1190 = 1.75 m): a foot that is on the
    // ground is worked out from the place where it was put, so it cannot slide, whatever the perspective does
    let TAB; const table = () => TAB ??= (() => {
        const K = [...Path.AXIS].sort((a, b) => a[0] - b[0]), n = K.length, d = K.slice(1).map((p, i) => (p[1] - K[i][1]) / (p[0] - K[i][0])), m = K.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])));
        const Y = (x) => { if (x <= K[0][0]) return K[0][1] + m[0] * (x - K[0][0]); if (x >= K[n - 1][0]) return K[n - 1][1] + m[n - 1] * (x - K[n - 1][0]); let i = 0; while (x > K[i + 1][0]) i++; const h = K[i + 1][0] - K[i][0], t = (x - K[i][0]) / h, t2 = t * t, t3 = t2 * t; return K[i][1] * (2 * t3 - 3 * t2 + 1) + h * m[i] * (t3 - 2 * t2 + t) + K[i + 1][1] * (3 * t2 - 2 * t3) + h * m[i + 1] * (t3 - t2); };
        const out = []; let D = 0; for (let x = 1500; x >= -900; x -= 2) { out.push([D, x, Y(x)]); D += 2 / (tall(Y(x - 1)) / 1190); } return out;
    })();
    const find = (j, v, up) => { const T = table(); let a = 0, b = T.length - 1; while (b - a > 1) { const c = (a + b) >> 1; if (up ? T[c][j] <= v : T[c][j] >= v) a = c; else b = c; } return [T[a], T[b], (v - T[a][j]) / (T[b][j] - T[a][j])]; };
    const distAt = (x) => { const [a, b, k] = find(1, x, false); return lerp(a[0], b[0], k); };
    const place = (D, off = 0) => { const [a, b, k] = find(0, D, true), y0 = lerp(a[2], b[2], k), y = y0 + off * tall(y0) / 330; return { x: lerp(a[1], b[1], k), y, s: tall(y) / 1190 }; };

    // ------------------------------------------------------------------------------- time
    const blinks = (t, B = []) => { for (const b of B) { if (t >= b - 1e-6 && t < b + 0.09) return 1; if (t >= b + 0.09 && t < b + 0.17) return 0.45; } return 0; };
    // keys that inherit what they do not say; eased from one to the next
    const filled = new WeakMap(), track = (K, t) => { let Q = filled.get(K); if (!Q) { let l = {}; Q = K.map(([a, o]) => [a, l = { ...l, ...o }]); filled.set(K, Q); } if (t <= Q[0][0]) return Q[0][1]; for (let i = 0; i < Q.length - 1; i++) if (t < Q[i + 1][0]) return F.blend(Q[i][1], Q[i + 1][1], sm((t - Q[i][0]) / (Q[i + 1][0] - Q[i][0]))); return Q[Q.length - 1][1]; };
    const drawn = (t, n, o) => { const f = Math.round(t * 24); return (f - (((f + o) % n) + n) % n) / 24; };       // the time of the drawing on screen: every n frames, o frames out of step
    // an arm that holds a lamp up gets tired: it sinks, and is lifted again
    const tired = (t, ph, a = 0.13) => { const u = (((t - T0) / 2.7 + ph) % 1 + 1) % 1; return -a * (u < 0.82 ? sm(u / 0.82) : 1 - sm((u - 0.82) / 0.18)); };

    // ------------------------------------------------------------------------------- the passengers' walk
    // s, stride, v (figure units a second) · at: [second, x], and ph: the phase of the walk there · off: across the path, + towards us
    // halt: [starts to slow, stands, starts again, walks]. ph 0.36 (or 0.86) at the halt is the drawing in which one foot passes the
    // other: it comes down beside it and they stand; when they go on, the same foot is the one that leaves
    const W = {
        conductor: { s: 0.82, stride: 92, v: 235, at: [55, 1124], ph: 0.36, off: -6, halt: [50, 51, 56.4, 56.75] },
        couple: { s: 1.05, stride: 74, v: 100, at: [56.5, 1032], ph: 0.2, off: -4 },
        nurse: { s: 0.94, stride: 104, v: 210, at: [56.5, 942], ph: 0.86, off: 8, halt: [55.85, 56.35, 56.95, 57.3] },
        merchant: { s: 0.98, stride: 100, v: 255, at: [56.5, 879], ph: 0.86, off: -6, halt: [55.8, 56.2, 57.1, 57.45] },
        sailor: { s: 1.02, stride: 104, v: 300, at: [56.5, 808], ph: 0.36, off: 6, halt: [55.7, 56.15, 57.0, 57.35] },
        violinist: { s: 1.1, stride: 104, v: 318, at: [56.4, 0], behind: 322, ph: 0.86, off: -26, halt: [55.6, 56.02, 56.94, 57.24] },
        child: { s: 0.6, stride: 110, v: 318, at: [56.4, 596], ph: 0.36, off: 18, halt: [55.55, 55.96, 56.9, 57.2] },
    };
    for (const id in W) W[id].id = id;
    const rate = (w, t) => { const H = w.halt; return !H || t <= H[0] || t >= H[3] ? 1 : t < H[1] ? 1 - sm((t - H[0]) / (H[1] - H[0])) : t <= H[2] ? 0 : sm((t - H[2]) / (H[3] - H[2])); };
    const run = (w, t) => { const a = w.at[0], n = Math.max(1, Math.ceil(Math.abs(t - a) * 48)), h = (t - a) / n; let s = 0; for (let i = 0; i < n; i++) s += rate(w, a + (i + 0.5) * h) * h; return s * w.v; };
    const go = (w, t) => { const d = run(w, t), D = (w.D0 ??= w.behind ? distAt(W.child.at[1]) - w.behind : distAt(w.at[1])) + d, adv = 2 * w.stride / 0.6 * w.s; return { D, ph: w.ph + d / adv, ...place(D, w.off) }; };
    const lift = (len) => lerp(1, 0.52, clamp((len - 300) / 200));          // Passengers lets long coats lift their feet less; the ground must not be scaled with it
    const planted = (w, D, feet, s, k = 1) => { const a = place(D, w.off); return feet.map(([x, y, r]) => { const b = place(D + x * s, w.off); return [(a.x - b.x) / (a.s * s), (b.y - a.y) / (a.s * s) / k + y, r]; }); };

    // ------------------------------------------------------------------------------- drawings kept on a canvas of their own
    // like Film.hold, but the scale is the person's, not the camera's: a slow push must not paint everybody again
    const cels = {}, SHARP = 1.24;
    function cel(g, env, id, key, { x, y, s }, face, B, fn) {
        const k = env.k * s * SHARP, C = cels[id] ??= { c: document.createElement('canvas') }, full = key + '|' + k.toFixed(5) + '|' + face, w = Math.ceil(B[2] * k), h = Math.ceil(B[3] * k);
        if (C.key !== full) { C.c.width = w; C.c.height = h; const c = C.c.getContext('2d'); c.setTransform(k * face, 0, 0, k, (face > 0 ? -B[0] : B[0] + B[2]) * k, -B[1] * k); fn(c); C.key = full; }
        g.drawImage(C.c, x + (face > 0 ? B[0] : -B[0] - B[2]) * s, y + B[1] * s, w / env.k / SHARP, h / env.k / SHARP);
    }
    const BOX = [-560, -1560, 1120, 1650], WIDE = [-560, -1560, 1460, 1650];       // WIDE: with a lantern at arm's length in front
    // whoever stands still stands IN the snow: it closes over the soles, uneven
    const inSnow = (c, seed, y = 2) => { const r = Motion.rng('snow' + seed), z = [[-900, -2200, 1], [900, -2200, 1], [900, y, 1]]; for (let x = 860; x >= -860; x -= 34) z.push([x + 8 * r(), y - 5 + 13 * r()]); z.push([-900, y, 1]); c.clip(P.shape(z)); };

    // ------------------------------------------------------------------------------- the neighbours
    const LAMP = 1.5, tin = (t, ph, sw = 0, s = 1) => (c) => { c.save(); c.rotate(0.05 * Math.sin(t * 2.7 + ph) + sw); c.scale(LAMP / s, LAMP / s); Tin.draw(c, 1, Film.flick(t, ph)); c.restore(); };
    const hold = (p, t, ph, s) => ({ ...p, t, far: { ...p.far, hold: tin(t, ph, 0, s) } });          // s: the size of who holds it; the lanterns are all the same
    const breathe = (p, t, ph, a = 3) => { const b = a * Math.sin(t * 2.1 + ph * 5); return { ...p, neck: [p.neck[0] + b * 0.5, p.neck[1] + b] }; };
    const own = (dy = -0.05, w = 1.1) => F.light({ to: [1, dy], w, cool: 0.75 });         // the light of their own lantern, in front of them
    const EYES = {        // where they look: at the child. [time, look, turn of the head]
        woodcutter: [[54, { look: [5, 0], rot: 0, brow: 0, mouth: 'shut' }], [55.6, { look: [5, 1], rot: 0.03 }], [56.6, { mouth: 'smile', brow: -3 }], [57.6, { look: [5, 2], rot: 0.06 }]],
        mother: [[54, { look: [4, -1], rot: 0, mouth: 'shut', brow: 0 }], [55.5, { look: [4, 1], rot: 0.02 }], [56.4, { brow: -5 }], [56.7, { mouth: 'smile', rot: 0.06, look: [4, 2] }]],
    };
    // one arm of theirs, placed from the shoulder: [x, y] of the wrist, the elbow down
    const from = (p, S0, [x, y], o = {}) => { const S = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(S0); return { at: [S[0] + x, S[1] + y], s: 1, kind: 'palm', exact: true, rot: 0.2, ...o }; };
    const N = {
        woodcutter: { x: 236, y: 732, n: 4, o: 1, ph: 0.35, blink: [54.9, 56.75], pose(t) { const p = A.light(1 + tired(t, 0.35)); p.neck = [p.neck[0] + 30, p.neck[1] + 12]; p.far = from(p, [86, -884], [236, 104 - 300 * tired(t, 0.35)], { rot: 0.1 }); return { p, eyes: track(EYES.woodcutter, t) }; } },
        mother: { x: 356, y: 694, n: 4, o: 2, ph: 0.1, blink: [55.1, 56.9], pose(t) { const p = A.light(0.7); p.far = from(p, Neighbours.mother.D.shF, [286, -250 - 300 * tired(t, 0.1)], { rot: 0.3 }); return { p, eyes: track(EYES.mother, t) }; } },
        baker: { x: 500, y: 716, n: 2, o: 0, ph: 0.65, blink: [55.2, 56.62, 57.4], bare: true, pose: baker },
    };
    for (const id in N) Object.assign(N[id], { id, s: tall(N[id].y) / 1190 });
    const TIN = { x: 552, y: 741 };          // the baker's lantern, planted in the snow in front of her
    // three more that they have hung on the trunks along the way, over everybody's head. x, y: the nail; k: its size, by the distance
    const HUNG = [{ x: 557, y: 312, k: 0.25 }, { x: 828, y: 316, k: 0.215 }, { x: 968, y: 344, k: 0.172 }], flameOf = (h) => [h.x + 2, h.y + 86 * h.k];

    // THE BAKER. Her hands go where the shawl is (HANDS, below); the body follows them, the feet follow the body
    const BAKE = [[54, { look: [4, -1], rot: 0, brow: 0, mouth: 'shut', bend: 0, cold: 0 }], [55.4, {}], [55.56, { look: [4, 3], rot: 0.08, brow: -4 }], [55.8, { brow: 2, bend: 0.2 }], [56.08, { bend: -0.15, look: [5, 2], rot: 0 }], [56.26, { bend: 0.7, rot: 0.3, look: [4, 5] }], [56.5, { bend: 1, look: [4, 6], rot: 0.36, brow: -3 }], [56.8, { bend: 0.95, mouth: 'smile' }], [57.1, { bend: 0, rot: 0.16 }], [57.2, { cold: 0 }], [57.42, { cold: 1, look: [4, 6], rot: 0.22 }]];
    const MOVES = [[55.64, 55.86, 500, 520], [56.98, 57.18, 520, 500], [57.2, 57.42, 500, 484]];          // her steps: a foot, then the other
    const stepped = (t, late) => { let x = MOVES[0][2], y = 0; for (const [a, b, p, q] of MOVES) { const u = clamp((t - a - late) / (b - a)); if (t >= a + late) { x = lerp(p, q, sm(u)); y = -46 * Math.sin(Math.PI * u); } } return [x, y]; };
    function baker(t) {
        const o = N.baker, S = o.s * Neighbours.baker.D.s, k = track(BAKE, t), D = Neighbours.baker.D, a = stepped(t, 0), b = stepped(t, 0.1), x = lerp(a[0], b[0], 0.5), p = A.stand(), at = { x, y: o.y, S };
        p.feet = [[-60 + (a[0] - x) / S, a[1], 0], [96 + (b[0] - x) / S, b[1], 0]]; p.waist = [-17 + 30 * k.bend, -632 + 14 * Math.max(0, k.bend)]; p.neck = [56 + 104 * k.bend, -950 + 34 * Math.max(0, k.bend)]; p.bulge = -4 - 8 * k.bend;
        { const s = Math.sin((t - 54) * 1.9) * (1 - sm((t - 55.4) / 0.3)); p.neck[0] += 12 * s; p.waist[0] -= 8 * s; }          // she shifts her weight while she waits
        const h = HANDS(t, at, p), q0 = F.spine(p.waist, p.neck, p.bulge).pt, hug = { near: q0([66, -760]), far: q0([70, -690]) }, rest = { near: q0([-168, -652]), far: q0([214, -500]) };
        if (h) for (let i = 0; i < 16; i++) {        // short arms: the trunk goes with them until both hands arrive
            const q = F.spine(p.waist, p.neck, p.bulge).pt, R = 0.965 * (D.arm.l[0] + D.arm.l[1]); let c = null, m = 1;
            for (const [w, S0] of [[h.near.at, D.shN], [h.far.at, D.shF]]) { const d = sub(w, q(S0)), l = Math.hypot(...d) * 1; if (l - R > m) { m = l - R; c = [d[0] / l * m, d[1] / l * m]; } }
            if (!c) break; const e = h.w; p.neck = [p.neck[0] + c[0] * 0.8 * e, p.neck[1] + c[1] * 0.4 * e]; p.waist = [p.waist[0] + c[0] * 0.25 * e, p.waist[1] + Math.max(0, c[1]) * 0.1 * e];
        }
        const e = h ? h.w : 0, calm = { near: lp(rest.near, hug.near, k.cold), far: lp(rest.far, hug.far, k.cold) };
        p.near = { at: h ? lp(calm.near, h.near.at, e) : calm.near, s: 1, kind: 'fist', abs: h && e > 0.5 ? 1 : 0, rot: h && e > 0.5 ? h.near.rot : 0.2 }; p.far = { at: h ? lp(calm.far, h.far.at, e) : calm.far, s: 1, kind: 'fist', exact: true, abs: h && e > 0.5 ? 1 : 0, rot: h && e > 0.5 ? h.far.rot : 0.1 };
        return { p, eyes: k, x, w: 1.05, dy: 0.12 };
    }

    // everything of a neighbour's drawing at time u; memo, because the lights are asked for before anybody is painted
    const memo = {}, sheet = document.createElement('canvas').getContext('2d');
    function neighbour(id, t) {
        const o = N[id], u = drawn(t, o.n, o.o), key = id + '@' + u.toFixed(3), M = memo[id] ??= new Map(); if (M.has(key)) return M.get(key); if (M.size > 6) M.clear();
        const q = o.pose(u), e = q.eyes ?? {}, p = breathe(o.bare ? { ...q.p, t: u } : hold(q.p, u, o.ph * 9, Neighbours[id].D.s), u, o.ph, o.bare ? 2 : 3), x = q.x ?? o.x; p.head = { ...p.head, rot: (p.head?.rot ?? 0) + (e.rot ?? 0), look: e.look, brow: e.brow ?? 0, mouth: e.mouth === 'shut' ? undefined : e.mouth, blink: blinks(u, o.blink), snow: true };
        p.L = own(q.dy, q.w); const out = Neighbours[id].pose(sheet, p, 'flat'), l = [out.far[0], out.far[1] + 84 * LAMP];
        const N1 = { key, p, u, o: { x, y: o.y, s: o.s }, lamp: o.bare ? [TIN.x, TIN.y - 26] : [x + l[0] * o.s, o.y + l[1] * o.s] }; M.set(key, N1); return N1;
    }

    // ------------------------------------------------------------------------------- the light on a face
    // where the lamps are now, and how much of each one reaches a face at (x, y) of somebody h tall
    const HIDDEN = [[60, 560, 0.9]];          // one more of the row, outside the frame
    function lights(t) { return [...HIDDEN, ...HUNG.map((h) => [...flameOf(h), 0.9]), ...Object.keys(N).map((id) => [...neighbour(id, t).lamp, id === 'baker' ? 0.8 : 1]), ...BACKS.map((b) => [...backAt(b, t).lamp, 0.8]), [...keeperAt(t).lamp, 1.1]]; }
    function lit(Ls, x, y, h, o = {}) {
        let w = 0, d = [0, 0]; const sg = h * (o.reach ?? 0.2);
        for (const [lx, ly, k] of Ls) { const a = k * Math.exp(-(((x - lx) / sg) ** 2)) * clamp(1.25 - Math.abs(ly - y) / h), u = unit([lx - x, (ly - y) * 0.8 + 2]); w += a; d = add(d, u, a + 0.004 / (0.01 + Math.abs(x - lx) / h)); }
        return F.flip(F.light({ to: d, w: Math.min(1.3, Math.max(o.least ?? 0, 0.16 + 1.3 * w)), cool: 0.85 }));        // they face left: mirrored, as the drawing is
    }

    // what a lamp does to a painted figure, over its own shading: the wash of gold on what is near the flame, and the night on
    // somebody who is between two of them. lamps in the drawing's units; w as in lit()
    function bathe(c, lamps, w, k = 1, dark = 0.72) {
        const o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const u = o.getContext('2d'), put = (mode, a) => { u.setTransform(1, 0, 0, 1, 0, 0); u.globalCompositeOperation = 'destination-in'; u.globalAlpha = 1; u.drawImage(copy, 0, 0); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = mode; c.globalAlpha = a; c.drawImage(o, 0, 0); c.restore(); };
        const copy = document.createElement('canvas'); copy.width = o.width; copy.height = o.height; copy.getContext('2d').drawImage(c.canvas, 0, 0);
        const night = clamp(1 - (w - 0.2) / 0.75) * dark * k; if (night > 0.02) { u.globalCompositeOperation = 'source-over'; u.fillStyle = '#6b6494'; u.fillRect(0, 0, o.width, o.height); put('multiply', night); u.clearRect(0, 0, o.width, o.height); }
        const glow = () => { u.globalCompositeOperation = 'source-over'; u.setTransform(1, 0, 0, 1, 0, 0); u.clearRect(0, 0, o.width, o.height); u.setTransform(c.getTransform()); u.globalCompositeOperation = 'lighter'; for (const [x, y, a] of lamps) { const G = u.createRadialGradient(x, y, 0, x, y, 640); G.addColorStop(0, '#ffb072'); G.addColorStop(0.25, '#ff8c4cc0'); G.addColorStop(0.6, '#e0683050'); G.addColorStop(1, '#e0683000'); u.globalAlpha = Math.min(1, a); u.fillStyle = G; u.fillRect(x - 640, y - 640, 1280, 1280); } };
        glow(); put('overlay', 0.85 * k); glow(); put('screen', 0.3 * k);
    }
    const near = (Ls, m) => Ls.map(([x, y, k]) => [(m.x - x) / m.s, (y - m.y) / m.s, k]).filter(([x]) => Math.abs(x) < 760);

    // ------------------------------------------------------------------------------- the passengers' drawings
    // where the breath comes out: the mouth of whoever it is, as Figure.person places the head
    const mouthOf = (D, p, at = [46, -46]) => { const a = Math.atan2(p.neck[0] - p.waist[0], p.waist[1] - p.neck[1]), r = (p.head?.rot ?? -0.05) + a * 0.45, C = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(D.headAt), h = D.headS ?? 1, x = at[0] * h, y = at[1] * h; return [(C[0] + x * Math.cos(r) - y * Math.sin(r)) * D.s, (C[1] + x * Math.sin(r) + y * Math.cos(r)) * D.s]; };
    const face = (p, k, t, B) => ({ ...p, t, head: { ...p.head, rot: (p.head.rot ?? 0) + (k.rot ?? 0), look: k.look, brow: k.brow ?? 0, mouth: k.mouth ?? 'shut', blink: Math.max(k.lids ?? 0, blinks(t, B)), turn: k.turn ?? 1 } });
    const DOWN = 30;         // on a slope the foot in front is lower than the body: the legs must reach it
    // a leg is only so long: at the widest of the step the body goes down with it (or the boot would part from the trouser)
    const settle = (p, k = 1) => { for (let i = 0; i < 2; i++) { const H = F.spine(p.waist, p.neck, p.bulge ?? -4).pt([-10, -590]); let d = 0; p.feet.forEach(([x, y, r = 0], j) => { const ax = x + Math.sin(r) * 58 - H[0] - (j ? 22 : -16), ay = y * k - Math.cos(r) * 58 - H[1]; d = Math.max(d, ay - Math.sqrt(Math.max(0, 536 * 536 - ax * ax))); }); p.waist = [p.waist[0], p.waist[1] + d]; p.neck = [p.neck[0], p.neck[1] + d]; } return p; };
    // walking on this ground. As somebody stops, the foot in the air comes down beside the other
    const walk = (id, t) => { const w = W[id], m = go(w, t), p = A.stroll(m.ph, { stride: w.stride }), D = Passengers[id].D, k = rate(w, t), still = (h, x) => ({ ...h, at: [lerp(x, h.at[0], k), h.at[1]] }); p.feet = planted(w, m.D, p.feet.map(([x, y, r]) => [x, y * k, r * k]), w.s, lift(D.skirt.len)); p.near = still(p.near, p.neck[0] - 40); p.far = still(p.far, p.neck[0] + 60); p.waist = [p.waist[0], p.waist[1] + DOWN]; p.neck = [p.neck[0], p.neck[1] + DOWN]; settle(p, lift(D.skirt.len)); return { w, m, p, u: t }; };
    const head = (m, w, p, x = 40, y = -90) => [m.x - (p.neck[0] + x) * w.s * m.s, m.y + (p.neck[1] + y) * w.s * m.s];
    // a hand that has to be at M (figure units, the middle of the fist), from the shoulder S: the wrist, and the way it points
    const to = (S, M, bias = 0) => { const a = Math.atan2(M[1] - S[1], M[0] - S[0]) + bias; return { at: [M[0] - 74 * Math.cos(a), M[1] - 74 * Math.sin(a)], abs: 1, rot: a, kind: 'fist', exact: true }; };
    const local = (m, s, [X, Y]) => [(m.x - X) / (m.s * s), (Y - m.y) / (m.s * s)];          // from the picture to the units of somebody who faces left

    const K_CHI = [[54, { look: [3, -5], rot: -0.12, brow: -5, mouth: 'shut', turn: 1, duck: 0, toy: 0, lids: 0 }], [54.5, { look: [4, -6], rot: -0.2, mouth: 'o' }], [54.8, {}], [54.95, { look: [-2, -4], rot: -0.14 }], [55.2, {}], [55.34, { look: [5, -4], rot: -0.14, mouth: 'smile', brow: -4 }], [55.54, {}], [55.66, { look: [5, -6], rot: -0.2, mouth: 'shut', brow: -7 }], [56.0, {}], [56.17, { look: [4, -7], rot: -0.16, mouth: 'o' }], [56.33, { duck: 0.8, rot: 0.04, lids: 0.5, look: [4, 0] }], [56.5, { duck: 1.25, lids: 1, mouth: 'shut', brow: 2, rot: 0.08 }], [56.6, { duck: 0.6 }], [56.68, { duck: 0, lids: 0, look: [5, -5], rot: -0.14, brow: -8, mouth: 'o' }], [56.8, { mouth: 'smile', brow: -4 }], [57.0, { look: [4, -3], rot: -0.08 }], [57.08, { lids: 1, rot: 0 }], [57.15, { turn: -1, look: [2, -1], rot: 0, lids: 0.3 }], [57.24, { lids: 0, look: [4, -2], rot: 0.08, brow: -6, mouth: 'smile' }], [57.4, { toy: 1 }]];
    const K_VIO = [[54, { look: [2, 7], rot: 0.12, lids: 0, brow: -1, mouth: 'smile', nod: 0.3 }], [54.45, {}], [54.75, { look: [3, -4], rot: -0.08, mouth: 'shut', brow: -4, nod: 0 }], [55.35, { look: [4, -2] }], [55.6, { look: [4, 2], rot: 0.02 }], [55.95, { brow: -5 }], [56.35, { look: [3, 7], rot: 0.12, nod: 0.3 }], [56.55, { mouth: 'smile', brow: -3 }], [57.1, {}], [57.35, { look: [3, -2], rot: -0.04, nod: 0 }]];
    const K_SAI = [[54, { look: [3, 2], rot: 0.05, brow: 1, mouth: 'shut', lean: 0 }], [54.9, { look: [3, -3], rot: -0.02, brow: -3 }], [55.7, { look: [4, 2], rot: 0.04 }], [56.05, {}], [56.3, { lean: 1, brow: -4 }], [56.6, { mouth: 'smile' }], [57.1, { lean: 0 }]];
    const K_MER = [[54, { look: [2, 4], rot: 0.08, brow: 7, mouth: 'shut', back: 0, sag: 1 }], [55.8, {}], [56.0, { look: [5, 1], rot: -0.04, sag: 0, back: 0.2 }], [56.5, { brow: 5 }], [56.72, { brow: -6, look: [5, 2] }], [56.95, { mouth: 'smile', brow: -2, rot: 0.06 }], [57.4, { back: 0 }]];
    const K_NUR = [[54, { look: [1, -3], rot: -0.06, brow: -3, mouth: 'shut' }], [54.6, { look: [4, -3] }], [55.2, { look: [-1, -4], rot: -0.1, mouth: 'smile' }], [56.1, { look: [4, 2], rot: 0.02 }], [57.3, { look: [3, -3], rot: -0.08 }]];
    const K_CON = [[54, { turn: 1, look: [2, 5], rot: 0.12, brow: 0, mouth: 'shut', hand: 1, count: 0, lids: 0 }], [54.32, {}], [54.56, { hand: 0, count: 1, look: [3, 1], rot: 0.02, brow: -2 }], [55.78, {}], [55.98, { count: 0, mouth: 'smile', brow: 0 }], [56.02, { lids: 0.6 }], [56.08, { turn: -1, look: [3, 0], rot: 0, lids: 0.4 }], [56.16, { lids: 0 }], [56.26, { rot: 0.16 }], [56.38, { rot: 0.02, lids: 0.5 }], [56.46, { turn: 1, look: [3, 1], lids: 0 }]];

    // THE TWO IN FRONT. Where their hands meet, on the picture: behind his shoulder, at the end of her arm; it swings with the walk
    const clasp = (m) => { const a = Math.sin(m.ph * Math.PI) * 10; return [m.x + (240 + a) * m.s, m.y - (572 + 0.3 * a) * m.s]; };
    const kids = new Map();
    function child(t) {
        const key = t.toFixed(3); if (kids.has(key)) return kids.get(key); if (kids.size > 12) kids.clear();
        const q = walk('child', t), k = track(K_CHI, t), p = q.p, n = p.neck, D = Passengers.child.D; p.neck = [n[0] - 8 + 8 * k.duck, n[1] + 22 * k.duck]; p.waist = [p.waist[0], p.waist[1] + 8 * k.duck];
        const s = F.spine(p.waist, p.neck, p.bulge ?? -4).pt, S = s(D.shN), sw = Math.sin(q.m.ph * TAU);
        p.near = { ...to(S, local(q.m, 0.6, clasp(q.m)), 0.04), s: -1 };
        p.far = { ...to(s(D.shF), add(s([lerp(252, 262, k.toy), lerp(-640, -800, k.toy)]), [10 * sw, 6 * Math.cos(2 * TAU * q.m.ph)]), -0.1), s: 1, burn: false, hold: (c) => { c.save(); c.rotate(-0.12 + 0.05 * sw); c.scale(1.42, 1.42); c.translate(6, -16); Passengers.props.horse(F.painter(c, 'lit'), c, q.p.L); c.restore(); } };
        q.p = face(p, k, t, [54.42, 55.24]); q.p.head.scarf = false; if (k.turn < 0) q.p.head.turnX = TURN.child; kids.set(key, q); return q;
    }
    const TURN = { child: -30, conductor: -30 };
    function violinist(t) {
        const q = walk('violinist', t), k = track(K_VIO, t), p = q.p, n = p.neck; p.neck = [n[0] + 14 + 50 * k.nod, n[1] + 4 + 12 * k.nod];
        const D = Passengers.violinist.D, w = [p.waist[0], p.waist[1] - 14], v = [p.neck[0] - 18, p.neck[1] - 14]; q.spine = F.spine(w, v, p.bulge ?? -4);          // as Passengers sets her on her legs
        p.near = { ...to(q.spine.pt(D.shN), local(q.m, 1.1, clasp(child(t).m)), 0.1), s: 1 }; p.far = { at: q.spine.pt([62, -432]).slice(0, 2), s: 1, kind: 'hang', exact: true, rot: 0.1 }; q.p = face(p, k, t, [54.62, 56.12, 57.3]); return q;
    }
    function drawViolinist(c, q) {
        const D = Passengers.violinist.D, p = q.p, L = p.L, s = q.spine.pt, sw = 0.03 * Math.sin(q.m.ph * TAU * 2), f = F.painter(c, 'lit');
        c.save(); c.scale(D.s, D.s); c.translate(...s([-120, -752]).slice(0, 2)); c.rotate(0.1 + sw); Passengers.props.violinCase(f, c, L); c.restore();
        // the strap it hangs from: over the near shoulder and across her chest, under the arm that goes to him
        const [E, V] = F.ik(s(D.shN), p.near.at, D.arm.l[0], D.arm.l[1], 1), out = new Path2D(); out.rect(-900, -1600, 2000, 2000); out.addPath(P.shape(limb(s(D.shN), E, V, 44)));
        Passengers.violinist.pose(c, { ...p, last(g) { g.save(); g.clip(out, 'evenodd'); const z = [[-30, -884], [4, -816], [36, -740], [64, -664]].map((v) => s(v)), w = 12, up = z.map(([x, y]) => [x + w, y - w * 0.5]), lo = z.map(([x, y]) => [x - w, y + w * 0.5]).reverse(); up[0][2] = up[3][2] = lo[0][2] = lo[3][2] = 1; f([...up, ...lo], STRAP.base, F.cloth(L, STRAP, { core: 8, lit: 4, rim: 2 }), { local: STRAP.local }); g.restore(); } });
    }
    // the outline of an arm, w wide each side: what lies over it or under it is cut along this
    const limb = (S, E, V, w, tip = 0) => { const a = unit(sub(E, S)), b = unit(sub(V, E)), n = [-a[1], a[0]], m = [-b[1], b[0]], e = add(V, b, tip); return [[...add(S, n, w), 1], [...add(E, n, w), 1], add(E, m, w), [...add(e, m, w), 1], [...add(e, m, -w), 1], add(E, m, -w), [...add(E, n, -w), 1], [...add(S, n, -w), 1]]; };
    const STRAP = F.mat('#2c1c1c', { local: '#6a4836' }), TRUNK = F.mat('#3a2a2e', { local: '#7c5a44', mid: '#7a4c38', warm: '#c08050', hot: '#ffd49a', soft: '#3c4668', cool: '#8ea4d0' });
    const handOf = (c, q, D, s = 0.96) => { const p = q.p, [, V] = F.ik(q.spine.pt(D.shN), p.near.at, D.arm.l[0], D.arm.l[1], p.near.s); F.mitt(F.painter(c, 'lit'), c, 'fist', p.L, { at: V, rot: p.near.rot, fy: 1, s, M: D.arm.mitt, cuff: D.arm.cuff }); };

    // the sailor carries somebody's trunk: behind his head, on both shoulders, a hand on its front corner
    function sailor(t) {
        const q = walk('sailor', t), k = track(K_SAI, t), p = q.p, n = p.neck; p.neck = [n[0] + 30 + 34 * k.lean, n[1] + 10 + 8 * k.lean]; p.bulge = -10; settle(p, lift(Passengers.sailor.D.skirt.len));
        const D = Passengers.sailor.D, s = q.spine = F.spine([p.waist[0], p.waist[1] - 20], [p.neck[0] - 12, p.neck[1] - 20], p.bulge), a = q.tilt = -0.05 + 0.02 * Math.sin(q.m.ph * TAU * 2) + 0.05 * k.lean, C = q.box = s.pt([-6, -1086]).slice(0, 2), c = Math.cos(a), d = Math.sin(a), M = [C[0] + 222 * c - 92 * d, C[1] + 222 * d + 92 * c];
        p.far = { ...to(s.pt(D.shF), M, 0), abs: 1, rot: -0.9, at: [M[0] - 74 * Math.cos(-0.9), M[1] - 74 * Math.sin(-0.9)], s: 1 }; q.p = face(p, k, t, [54.66, 56.1]); return q;
    }
    function drawSailor(c, q) {
        const L = q.p.L, f = F.painter(c, 'lit'); c.save(); c.scale(1.02, 1.02); c.translate(...q.box); c.rotate(q.tilt); const M = TRUNK, B = '#c98a2c';
        f([[-262, -92, 1], [-250, -108, 1], [246, -112, 1], [260, -96, 1], [262, 92, 1], [250, 106, 1], [-250, 108, 1], [-264, 92, 1]], M.base, F.cloth(L, M, { core: 60, lit: 18, rim: 4, more: [F.shadow([[-270, 40], [270, 30], [270, 120], [-270, 120]], 0.6, 16)] }), { local: M.local });
        for (const [y, h] of [[-38, 7]]) f([[-262, y - h, 1], [262, y - h - 3, 1], [262, y + h - 3, 1], [-262, y + h, 1]], STRAP.base, F.cloth(L, STRAP, { core: 6, lit: 3, rim: 2 }), { local: STRAP.local });          // the lid
        for (const x of [-168, 160]) f([[x - 20, -112, 1], [x + 20, -112, 1], [x + 20, 108, 1], [x - 20, 108, 1]], STRAP.base, F.cloth(L, STRAP, { core: 14, lit: 6, rim: 2.4 }), { local: STRAP.local });
        for (const [x, y] of [[-250, -98], [248, -100], [250, 94], [-252, 96]]) f(P.ell(x, y, 17, 17), B, [{ edge: [L.d[0] * 6, L.d[1] * 6], blur: 2, color: '#ffe7a8', a: 0.8 }, { edge: [-4, 4], blur: 2, color: '#4a2c1c', a: 0.9 }], { local: '#d9a640' });
        c.restore(); Passengers.sailor.pose(c, q.p);
    }
    function nurse(t) { const q = walk('nurse', t); return { ...q, p: face(q.p, track(K_NUR, t), t, [54.28, 55.4, 56.9]) }; }
    function merchant(t) { const q = walk('merchant', t), k = track(K_MER, t), n = q.p.neck; q.p.neck = [n[0] + 26 * k.sag - 40 * k.back, n[1] + 14 * k.sag]; q.p.suitcase = true; return { ...q, p: face(q.p, k, t, [54.5, 56.64]) }; }
    // the old couple, arm in arm (after Passengers.pair, with their feet on this ground): his stick finds the snow, she holds his arm
    function couple(t) {
        const w = W.couple, m = go(w, t), s2 = Passengers.couple2.D.s, x1 = -104, x2 = 84, sw = Math.sin(m.ph * TAU), LK = track([[54, { a: [2, 3], b: [1, 1], ra: 0.03, rb: 0, mb: 'shut', br: 0 }], [55, { b: [1, -4], rb: -0.08, br: -3 }], [56, { b: [4, 1], rb: 0, a: [4, 2] }], [56.8, { mb: 'smile' }]], t);
        const a = A.stroll(m.ph, { stride: 74 }), b = A.stroll(m.ph * 1.4384 + 0.2, { stride: 74 }), lo = (f) => f.map(([x, y, r]) => [x, y * 0.7, r * 0.75]), G = (d) => { const z = place(m.D + d, w.off); return [(m.x - z.x) / m.s, (z.y - m.y) / m.s]; };
        a.feet = planted(w, m.D + x1, lo(a.feet), w.s, lift(Passengers.couple1.D.skirt.len)); b.feet = planted(w, m.D + x2, lo(b.feet), s2, lift(Passengers.couple2.D.skirt.len));
        for (const X of [a, b]) { X.waist = [X.waist[0], X.waist[1] + DOWN * 0.8]; X.neck = [X.neck[0], X.neck[1] + DOWN * 0.8]; settle(X, lift(Passengers[X === a ? 'couple1' : 'couple2'].D.skirt.len)); }
        const g1 = G(x1), g2 = G(x2), n1 = [a.neck[0] + 6 * sw, a.neck[1]]; a.neck = n1; a.near = { at: [n1[0] + 86, n1[1] + 238 + 4 * sw], s: 1, kind: 'fist', rot: 0.16 }; a.stick = [n1[0] + 262, n1[1] + 300]; a.stickTo = n1[0] + 262 + 60 + A.stroll(m.ph + 0.5, { stride: 74 }).feet[0][0];
        b.neck = [b.neck[0] - 12 + 5 * sw, b.neck[1]]; b.far = { at: [(g1[0] + (n1[0] + 86) * w.s - g2[0]) / s2 - 34, (g1[1] + (n1[1] + 238 + 4 * sw) * w.s - g2[1]) / s2 + 26], s: 1, kind: 'flat', abs: 1, rot: -0.34 }; b.near = { ...b.near, kind: 'hang' };
        a.head = { ...a.head, look: LK.a, rot: LK.ra, blink: blinks(t, [55.5, 57.3]) }; b.head = { ...b.head, look: LK.b, rot: LK.rb - 0.06, mouth: LK.mb, brow: LK.br, feather: -0.62, blink: blinks(t, [54.9, 56.05, 57.5]) };
        return { w, m, a: { ...a, t }, b: { ...b, t }, g1, g2, s2, u: t, p: a };
    }

    // THE TAIL. The conductor is the last to leave his train, by the hand of the keeper; he counts them; she stays
    const KEEP = { x: 1236, y: 530 }, HANDS2 = [1166, 446]; KEEP.s = tall(KEEP.y) / 1190;
    function conductor(t) {
        const q = walk('conductor', t), k = track(K_CON, t), p = q.p, D = Passengers.conductor.D, step = 1 - sm((t - 54) / 0.21), s0 = 0.82;
        p.waist = [p.waist[0] - 14 * step, p.waist[1] - 26 * step]; p.neck = [p.neck[0] + 10 * step, p.neck[1] - 20 * step]; if (step > 0) p.feet = [[p.feet[0][0] - 50 * step, p.feet[0][1] - 66 * step, 0.2 * step], p.feet[1]];          // the last foot still on its way down
        const s = F.spine(p.waist, p.neck, p.bulge ?? -4).pt, S = s(D.shN), h = to(S, local(q.m, s0, HANDS2), 0.1);
        if (k.hand > 0.02) p.near = { ...h, at: lp([p.near.at[0] - 30, p.near.at[1]], h.at, k.hand), abs: k.hand > 0.5 ? 1 : 0, rot: k.hand > 0.5 ? h.rot : 0.1, s: k.hand > 0.3 ? -1 : 1, kind: k.hand > 0.5 ? 'fist' : 'hang' };
        if (k.count > 0.02) { const b = (t - 54.6) / 0.2, i = Math.floor(b), e = i >= 0 && i < 6 ? Math.sin(Math.PI * clamp((b - i) * 1.5)) : 0; p.near = { at: lp(p.near.at, [S[0] + 214 + 34 * e, S[1] - 40 + 84 * e], k.count), s: 1, kind: k.count > 0.4 ? 'flat' : 'hang', exact: true, rot: lerp(0.1, -0.35 + 0.5 * e, k.count) }; k.nod = 0.05 * e; }
        q.p = face(p, { ...k, rot: k.rot + (k.nod ?? 0) }, t, [55.2, 57.0]); if (k.turn < 0) q.p.head.turnX = TURN.conductor; return q;
    }
    const K_KEE = [[54, { hand: 1, up: 0.6, look: [3, 3], rot: 0.1, brow: 0, mouth: 'shut', bow: 1 }], [54.3, {}], [54.5, { hand: 0.72, look: [2, 1], rot: 0.02, bow: 0.4 }], [54.8, {}], [55.15, { hand: 0, bow: 0, up: 0, look: [2, 0], rot: -0.02 }], [56.1, {}], [56.3, { rot: 0.1, mouth: 'smile' }], [56.5, { rot: -0.02 }], [57.2, {}], [57.42, { up: 1.1, rot: -0.08, brow: -3 }], [57.55, { up: 1 }]];
    const lampOf = (swing, k) => (c) => { c.save(); c.rotate(swing); Lamp.draw(c, k); c.restore(); };
    let KM = new Map(); function keeperAt(t) {
        const u = drawn(t, 2, 1), key = 'k' + u.toFixed(3); if (KM.has(key)) return KM.get(key); if (KM.size > 8) KM.clear();
        const k = track(K_KEE, u), b = Math.sin((u - 54) * 2.3), p = A.stand(), D = Keeper.D; p.t = u; p.waist = [-17 + 10 * k.bow, -632]; p.neck = [56 + 40 * k.bow + b, -950 + 10 * k.bow + 3 * b]; p.skirt = { back: -0.42, front: 0.2, len: 520, wind: 0.7 };
        const s = F.spine(p.waist, p.neck, p.bulge ?? -4).pt, S = s(D.shN), h = to(S, local(KEEP, 1, HANDS2), 0.06), F0 = s(D.shF);
        p.near = { ...h, at: lp(s([28, -600]), h.at, k.hand), kind: k.hand > 0.9 ? 'fist' : k.hand > 0.3 ? 'flat' : 'hang', abs: k.hand > 0.3 ? 1 : 0, rot: k.hand > 0.3 ? h.rot : 0.1, s: 1 };
        p.far = { at: [F0[0] + 372, F0[1] - 140 - 70 * k.up + 10 * b], s: 1, kind: 'palm', rot: 0.25, hold: lampOf(0.04 * Math.sin(u * 2.4) + 0.05 * k.bow, 1.8) };
        p.head = { rot: k.rot, look: k.look, brow: k.brow, mouth: k.mouth, blink: blinks(u, [54.7, 55.9, 56.95]) }; p.L = F.light({ to: [1, 0.05], w: 1.15, cool: 0.9 });
        const o = Keeper.pose(sheet, p, 'flat'), l = [o.far[0], o.far[1] + 122 * 1.8], out = { key, p, lamp: [KEEP.x - l[0] * KEEP.s, KEEP.y + l[1] * KEEP.s] }; KM.set(key, out); return out;
    }

    // ------------------------------------------------------------------------------- the near row, from behind
    // three backs, each its own: the smith (his apron's straps crossed, tied in a bow), a man in a fur hat, a small one in a
    // bobble hat. Dark against the gold; the light they face runs along their edge (rim)
    const m = (b, o) => F.mat(b, o), BK = { smoke: m('#1b2233', { local: '#4a5468' }), moss: m('#16241f', { local: '#47594e' }), wine: m('#2a1826', { local: '#5c4354' }), plum: m('#1f1a30', { local: '#4c4660' }), rust: m('#3a1c1c', { local: '#7a4238' }), hair: m('#241d28', { local: '#5a4a50' }), skin: m('#3c2a38', { mid: '#8a5650', warm: '#c87c5c', hot: '#ffc793', local: '#c0948a' }), lea: m('#241614', { local: '#6a4632' }), mitt: m('#241e26', { local: '#6a5f58' }), blue: m('#16293a', { local: '#47647c' }) };
    const pc = (f, pts, M, L, o = {}) => f(pts, o.fill ?? M.base, F.cloth(L, M, { core: 30, lit: 11, rim: 3.4, ...o }), { local: M.local, ...o.opt });
    const fuzz = (f, g, seed, z, n, l, L, c = [0, 0]) => { if (!f.lit) return; const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const j = r() * z.length, a = z[Math.floor(j)], b = z[(Math.floor(j) + 1) % z.length], k = Math.sqrt(0.25 + 0.75 * r()), e = lp(a, b, j % 1), p = lp(c, e, k), u = unit(sub(e, c)), h = u[0] * L.d[0] + u[1] * L.d[1], q = l * (0.6 + 0.8 * r()), s = (r() - 0.5) * 0.9, v = unit([u[0] - u[1] * s, u[1] + u[0] * s + 0.25]); line(g, [p, add(p, v, q * 0.5), add(p, [v[0], v[1] + 0.2], q)], 5, k > 0.86 && h > 0.35 ? (r() < 0.5 ? '#c98a5a' : '#7a5044') : ['#1a1622', '#2c2632', '#3c3a4c', '#231c28'][Math.floor(r() * 4)], 0.95, 0.4, 0.05); } };
    const backHead = (kind) => (g, h, mode) => {
        const f = F.painter(g, mode), L = h.L, C = (pts, M, o) => pc(f, pts, M, L, o), sw = 6 * Math.sin((h.t ?? 0) * 2.3), pk = h.peek ?? 0, sd = pk < 0 ? -1 : 1, ch = clamp(Math.abs(pk) * 1.3 - 0.3);
// the neck stays, the rest turns on it: a cheek and the tip of a nose come out at the side it looks to
        if (ch > 0.02) C([[sd * 60, -168], [sd * (76 + 12 * ch), -150], [sd * (80 + 14 * ch), -124], [sd * (86 + 24 * ch), -106], [sd * (80 + 14 * ch), -92], [sd * (78 + 8 * ch), -66], [sd * 50, -44], [sd * 30, -90]], BK.skin, { core: 12, lit: 9 });
        C([[-46, 60, 1], [-48, -50], [-42, -110, 1], [44, -110, 1], [50, -50], [48, 60, 1]], BK.skin, { core: 26 }); g.translate(9 * pk, 0); C([[-72, -96], [-76, -150], [-54, -208], [0, -232], [56, -206], [78, -150], [72, -96], [42, -52], [-38, -52]], BK.hair);
        for (const e of [-1, 1]) if (e * pk < 0.75) { const v = 10 * e * pk; C([[e * (70 - v), -128, 1], [e * (86 - v), -148], [e * (101 - 2 * v), -142], [e * (99 - 2 * v), -112], [e * (84 - v), -90], [e * (70 - v), -94, 1]], BK.skin, { core: 10, lit: 6 }); }
        if (f.lit) for (let i = -4; i <= 4; i++) line(g, [[i * 15, -110], [i * 13, -84], [i * 9 + 2, -56 + Math.abs(i) * 3]], 3.4, i % 2 ? '#3a303c' : '#17121c', 0.8, 0.4, 0.1);
        if (kind === 'knit') { C([[-88, -122, 1], [-90, -170], [-68, -228], [-6, -254], [60, -232], [88, -172], [86, -126, 1], [0, -110]], BK.moss, { core: 48, lit: 15 }); C([[-94, -104, 1], [-97, -146, 1], [0, -134], [95, -150, 1], [94, -108, 1], [0, -90]], BK.moss, { core: 16, lit: 7 }); if (f.lit) for (let i = -6; i <= 6; i++) { line(g, [[i * 14.4, -136], [i * 13, -186], [i * 7, -240 + Math.abs(i) * 3]], 2.6, '#0a1412', 0.7, 0.5, 0.2); line(g, [[i * 15, -134], [i * 15.2, -98]], 2.6, '#0a1412', 0.6, 0.5, 0.2); } }
        if (kind === 'bobble') { C([[-94, -100, 1], [-98, -160], [-78, -224], [-8, -256], [66, -230], [96, -166], [94, -104, 1], [0, -84]], BK.rust, { core: 50, lit: 16 }); if (f.lit) for (const y of [-196, -166]) line(g, [[-90, y + 12], [0, y + 24], [92, y + 10]], 13, y < -180 ? '#6a4a48' : '#23202e', 0.8, 0.5, 0.8); C([[-104, -84, 1], [-106, -134, 1], [0, -120], [104, -138, 1], [102, -88, 1], [0, -68]], BK.rust, { core: 18, lit: 8 }); if (f.lit) for (let i = -6; i <= 6; i++) line(g, [[i * 16, -122], [i * 16.4, -78]], 3, '#180a0c', 0.6, 0.5, 0.2); const z = P.ell(8 + sw * 0.5, -290, 46, 42, 0, 12); C(z, BK.hair, { core: 24, lit: 9 }); fuzz(f, g, 'bob', z, 110, 18, L, [8 + sw * 0.5, -290]); for (const k of [-1, 1]) { C([[k * 88 - 8, -96, 1], [k * 100 + sw, -30], [k * 96 + sw, 16, 1], [k * 82 + sw, 16, 1], [k * 74 + sw, -30], [k * 72, -96, 1]], BK.rust, { core: 7, lit: 4 }); } }
        if (kind === 'fur') { const z = [[-104, -118], [-124, -170], [-112, -232], [-60, -274], [4, -286], [66, -272], [114, -230], [122, -168], [100, -118], [40, -104], [-46, -104]]; C(z, BK.hair, { core: 44, lit: 14 }); fuzz(f, g, 'bfur', z, 260, 26, L, [0, -190]); C([[-90, -112, 1], [-108, -90], [-112 + sw, -20], [-92 + sw, 2], [-76, -30], [-70, -108, 1]], BK.hair, { core: 14, lit: 7 }); }
    };
    const scarf = (f, g, q, L, M, w = 1) => { pc(f, q([[-92 * w, -936], [-88 * w, -986], [-40, -1002], [30, -1004], [84 * w, -992], [92 * w, -944], [40, -916], [-40, -912]]), M, L, { core: 26, lit: 11, more: [F.shadow(q([[-80, -930], [0, -950], [84, -940], [40, -905], [-50, -900]]), 0.6, 8), F.shadow(q([[-60, -1000], [-20, -960], [-30, -940], [-70, -970]]), 0.5, 5)] }); if (f.lit) for (const z of [[[-84, -960], [-20, -972], [84, -966]], [[-78, -944], [10, -946], [84, -950]]]) line(g, q(z), 3, '#080c14', 0.5, 0.5, 0.3); };
    const seamed = (f, g, q, L, z, w = 3) => { if (!f.lit) return; line(g, q(z), w, '#05080f', 0.8, 0.5, 0.3); line(g, q(z.map(([x, y]) => [x + 4, y + 1])), w * 0.5, '#5a6c8c', 0.4, 0.5, 0.3); };
    const back = (D) => F.person({ leg: { w: [32, 27, 22] }, ...D, coat: BK[D.coat], arm: { w: [54, 46, 40], ...D.arm, M: BK[D.sleeve ?? D.coat], cuff: BK[D.sleeve ?? D.coat], mitt: BK.mitt }, skirt: { lining: null, ...D.skirt }, head: backHead(D.head) });
    const backs = {
        smith: back({ s: 1.06, coat: 'smoke', headAt: [14, -962], headS: 0.92, shN: [-150, -872], shF: [140, -872], waistW: [-124, 118], arm: { w: [72, 58, 47] }, leg: { w: [42, 36, 32] }, skirt: { len: 300, n: 3 }, head: 'knit',
            torso: [[-60, -972], [-150, -950], [-206, -886], [-190, -780], [-140, -680], [-126, -620, 1], [0, -608], [120, -620, 1], [138, -690], [186, -790], [200, -886], [146, -950], [60, -972]],
            over(f, g, q, L) { seamed(f, g, q, L, [[-176, -860], [-60, -838], [40, -838], [172, -862]]);
                const band = (a, b, w) => { const u = unit(sub(b, a)), n = [-u[1] * w, u[0] * w]; return q([[...add(a, n), 1], lp(add(a, n), add(b, n), 0.5), [...add(b, n), 1], [...sub(b, n), 1], lp(sub(a, n), sub(b, n), 0.5), [...sub(a, n), 1]]); };
                pc(f, band([-96, -950], [84, -650], 13), BK.lea, L, { core: 9, lit: 4, rim: 2.4 }); pc(f, band([92, -950], [-88, -650], 13), BK.lea, L, { core: 9, lit: 4, rim: 2.4 }); pc(f, q([[-134, -664, 1], [0, -650], [132, -668, 1], [130, -636, 1], [0, -618], [-130, -634, 1]]), BK.lea, L, { core: 12, lit: 5, rim: 2.4 });
                for (const s of [-1, 1]) pc(f, q([[0, -640, 1], [s * 30, -676], [s * 62, -672], [s * 64, -642], [s * 30, -628]]), BK.lea, L, { core: 9, lit: 4, rim: 2.2 }); pc(f, q([[-4, -640, 1], [-26, -590], [-40, -540, 1], [-22, -536, 1], [-6, -590], [6, -636, 1]]), BK.lea, L, { core: 6, lit: 3, rim: 2 }); pc(f, q([[2, -640, 1], [22, -580], [26, -520, 1], [44, -522, 1], [40, -590], [14, -640, 1]]), BK.lea, L, { core: 6, lit: 3, rim: 2 }); pc(f, q(P.ell(0, -642, 13, 13)), BK.lea, L, { core: 7, lit: 4, rim: 2 }); },
            front(f, g, q, L) { scarf(f, g, q, L, BK.moss, 1.05); } }),
        fur: back({ s: 0.99, coat: 'moss', headAt: [12, -956], headS: 0.9, waistW: [-108, 104], shN: [-108, -880], shF: [102, -880], skirt: { len: 470, n: 4 }, head: 'fur',
            torso: [[-56, -968], [-120, -940], [-152, -870], [-136, -740], [-110, -620, 1], [0, -606], [106, -620, 1], [128, -740], [146, -870], [114, -940], [54, -968]],
            over(f, g, q, L) { seamed(f, g, q, L, [[0, -940], [4, -780], [0, -612]]); seamed(f, g, q, L, [[-134, -846], [0, -822], [130, -848]]); pc(f, q([[-86, -676, 1], [0, -668], [84, -678, 1], [84, -644, 1], [0, -634], [-86, -642, 1]]), BK.moss, L, { core: 12, lit: 5, rim: 2.4 }); for (const x of [-66, 64]) pc(f, q(P.ell(x, -659, 10, 10)), BK.lea, L, { core: 6, lit: 4, rim: 2 }); },
            front(f, g, q, L) { const z = q([[-124, -906], [-116, -962], [-54, -992], [30, -996], [104, -966], [120, -910], [60, -874], [-50, -872]]); pc(f, z, BK.hair, L, { core: 34, lit: 12 }); fuzz(f, g, 'bcol', z, 170, 22, L, q.pt([0, -930])); } }),
        small: back({ s: 0.56, coat: 'blue', headAt: [10, -936], headS: 1.3, waistW: [-140, 136], shN: [-110, -846], shF: [104, -846], skirt: { len: 400, n: 4 }, head: 'bobble', arm: { w: [58, 50, 44], l: [230, 220] }, leg: { w: [44, 40, 34] },
            torso: [[-50, -950], [-120, -910], [-158, -830], [-160, -720], [-146, -610, 1], [0, -596], [142, -610, 1], [152, -720], [150, -830], [112, -910], [50, -950]],
            over(f, g, q, L) { seamed(f, g, q, L, [[0, -930], [4, -780], [0, -600]]); seamed(f, g, q, L, [[-150, -850], [0, -826], [146, -852]]); },
            front(f, g, q, L, p) { const w = 9 * Math.sin((p.t ?? 0) * 2.3); pc(f, q([[-70, -930, 1], [-20, -930, 1], [-26 + w * 0.5, -800], [-44 + w, -690, 1], [-104 + w, -700, 1], [-88 + w * 0.5, -820]]), BK.moss, L, { core: 22, lit: 9 }); if (f.lit) for (const y of [-724, -746]) line(g, q([[-100 + w, y], [-72 + w, y + 6], [-40 + w, y + 6]]), 8, '#6a5a3c', 0.7, 0.5, 0.8); scarf(f, g, q, L, BK.moss, 1.3); } }),
    };
    const BACKS = [{ who: 'fur', x: 1462, y: 668, ph: 0.15, o: 1 }, { who: 'smith', x: 1352, y: 806, ph: 0.45, o: 0 }, { who: 'small', x: 1010, y: 902, ph: 0.85, o: 1 }];
    for (const b of BACKS) b.s = tall(b.y) / 1190;
    // w: the weight, -1 on our right foot … 1 on the left one · peek: the head, -1 to the right (the train) … 1 to the left (the village) · toe: up on the toes
    const K_BACK = {
        small: [[54, { w: 0, peek: -0.5, toe: 0, up: 0, rot: 0 }], [54.12, { low: 0 }], [54.24, { low: 1 }], [54.42, { low: 0, toe: 1, peek: -0.3, up: 1 }], [54.8, { rot: 0.04 }], [55.0, { toe: 0, up: 0.4, peek: 0 }], [55.4, { w: 0.8, peek: 0.3 }], [55.8, { w: 0.2 }], [55.92, { low: 1 }], [56.08, { low: 0, toe: 1.05, w: 0, peek: 0.5, up: 0.8 }], [56.15, { toe: 0.95 }], [56.7, { toe: 1, rot: -0.05 }], [56.88, { toe: 0, up: 0.3 }], [57.3, { w: -0.8, peek: 0.8, rot: -0.08 }], [57.75, { peek: 1 }]],
        smith: [[54, { w: -0.9, peek: -0.6, rot: 0.04, swing: 0 }], [54.8, { peek: -0.4 }], [55.25, { w: 0.9, peek: 0.1, rot: -0.02 }], [56.1, { peek: 0.5 }], [56.55, { rot: 0.05 }], [57.1, { w: -0.8, peek: 0.9 }], [57.75, { w: -0.7 }]],
        fur: [[54, { w: 0.6, peek: -0.2, rot: 0, stamp: 1 }], [55.4, { peek: 0.3 }], [55.6, { stamp: 0 }], [56.8, { w: -0.4, peek: 0.6 }], [57.0, { stamp: 1, peek: 0.9 }]],
    };
    function backPose(b, u) {
        const k = track(K_BACK[b.who], u), v = (track(K_BACK[b.who], u - 0.12).w - k.w), p = breathe({ ...A.stand(), t: u }, u, b.ph, 5), up = tired(u, b.ph), r = 0.62 * clamp(k.toe ?? 0, 0, 1.2), dy = 74 * Math.sin(r), heel = (z) => { const q = 0.34 * clamp(z * 1.6 - 0.5); return [-74 * Math.sin(q), q]; };
        const [ny, nr] = heel(k.w), [fy, fr] = heel(-k.w), beat = k.stamp ? (u - 54.17) / 0.34 : -1, i = Math.floor(beat), e = beat >= 0 ? k.stamp * Math.sin(Math.PI * clamp((beat - i) * 1.4)) : 0;
        p.feet = [[-58, -dy + ny - (i % 2 === 0 ? 70 * e : 0), r + nr], [74, -dy + fy - (i % 2 === 1 ? 70 * e : 0), r + fr]];
        const lean = 48 * k.w + (i % 2 === 0 ? 26 : -26) * e; p.waist = [p.waist[0] + lean, p.waist[1] - dy + 16 * Math.abs(k.w)]; p.neck = [p.neck[0] - 40 + lean * 0.1 + 26 * k.peek, p.neck[1] - dy + 22 * Math.abs(k.w) - 6 * e]; p.waist[1] += 46 * (k.low ?? 0); p.neck[1] += 60 * (k.low ?? 0); settle(p);
        const q = F.spine(p.waist, p.neck, p.bulge ?? -4).pt, D = backs[b.who].D, S = q(D.shF), Z = q(D.shN), lag = 0.9 * v + 0.05 * Math.sin(u * 2.7 + b.ph * 9), lamp = tin(u, b.ph * 9, lag, D.s);
        p.head = { rot: k.rot + 0.1 * k.peek, peek: k.peek };
        if (b.who === 'small') { p.far = { at: [S[0] + 372, S[1] - 40 - 130 * k.up - 60 * up], s: 1, kind: 'fist', abs: 1, rot: -0.2, hold: lamp }; p.near = { at: [Z[0] - 74 - 40 * k.toe, Z[1] + 330 - 60 * k.toe], s: 1, kind: 'hang', rot: 0.1 }; }          // the arm straight out: the lantern hangs clear of it
        if (b.who === 'smith') { p.near = { at: [Z[0] - 96, Z[1] + 400], s: 1, kind: 'fist', abs: 1, rot: 1.6, hold: lamp }; const hip = q([176, -664]); p.far = { at: hip, s: -1, kind: 'fist', abs: 1, rot: 2.7 }; }          // the other hand on his hip
        if (b.who === 'fur') { p.far = { at: [S[0] + 280, S[1] + 40 - 200 * up], s: 1, kind: 'palm', rot: 0.2, hold: lamp }; p.near = { at: [Z[0] - 30, Z[1] + 380], s: 1, kind: 'hang', rot: 0.1 }; }
        p.L = F.light({ to: [1, -0.3], w: 0.3, cool: 0.55 }); return p;
    }
    const BM = new Map(); function backAt(b, t) {
        const u = drawn(t, 2, b.o), key = b.who + u.toFixed(3); if (BM.has(key)) return BM.get(key); if (BM.size > 24) BM.clear();
        const p = backPose(b, u), o = backs[b.who].pose(sheet, p, 'flat')[b.who === 'smith' ? 'near' : 'far'], out = { key, u, p, lamp: [b.x - o[0] * b.s, b.y + (o[1] + 84 * LAMP) * b.s] }; BM.set(key, out); return out;
    }
    // the light they are looking at, along their edge: what the figure has and the same figure moved (dx, dy) has not
    function rim(c, dx, dy, blur, col, a) {
        const w = c.canvas.width, h = c.canvas.height, k = document.createElement('canvas'); k.width = w; k.height = h; const u = k.getContext('2d');
        u.drawImage(c.canvas, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = col; u.fillRect(0, 0, w, h); u.globalCompositeOperation = 'destination-out'; if (blur) u.filter = `blur(${blur}px)`; u.drawImage(c.canvas, dx, dy); u.drawImage(c.canvas, dx, dy);
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore();
    }

    // ------------------------------------------------------------------------------- the shawl
    // Sixteen points round a piece of thick cream wool: 0 – 4 the edge she holds (0 her near hand, 4 the far one), 5 – 7 one side,
    // 8 – 13 the hem, 14 and 15 the other side. Four states, each in the units of whoever has it: on the baker, open between
    // her hands, going over the hood of the child, on his shoulders. Its hands go with it (HANDS), and her arms with the hands
    const CREAM = F.mat('#8a7a80', { local: '#e8dcc4', deep: '#4a3c50', mid: '#c09a80', warm: '#f0cc98', hot: '#fff0cc', soft: '#7e90b4', cool: '#c4d6ea' });
    const SH = {
        worn: [[-242, 2], [-140, -62], [-14, 26], [104, -40], [172, 40], [218, 210], [236, 380], [160, 446], [72, 478], [6, 545], [-62, 624], [-146, 550], [-230, 480], [-318, 424], [-346, 290], [-306, 116]],          // from the neck of the baker
        open: [[-14, -8], [0.24, 10], [0.5, 26], [0.76, 12], [16, -6], [44, 110], [30, 250], [44, 372], [0.84, 402], [0.62, 372], [0.42, 416], [0.2, 384], [0.04, 420], [-62, 360], [-34, 240], [-44, 110]],          // from the hands: across, between them
        over: [[-128, -1352], [-50, -1398], [70, -1404], [190, -1350], [306, -1236], [372, -1090], [398, -930], [372, -800], [306, -776], [244, -838], [186, -806], [122, -880], [66, -980], [-4, -1110], [-84, -1240], [-126, -1300]],          // from his feet; + is behind him
        on: [[-132, 64], [-104, 12], [18, 40], [124, 2], [226, 34], [306, 130], [318, 330], [300, 520], [214, 566], [126, 610], [34, 636], [-44, 590], [-118, 552], [-182, 486], [-188, 330], [-172, 190]],          // from his neck
    };
    // HOW IT COMES OFF, a drawing at a time (from her neck; the fists and the edges they hold are the same points): she opens it
    // from inside, it goes off one shoulder, then off the other, it is a bunch in her two hands, and she holds it out
    // near, far: the middle of each fist · near2, far2: which part of each arm lies over the wool ('hand' or 'arm') · flaps: pieces of wool, the far one first
    const OFF = [
        { t: 55.6667, near: [8, 214], far: [120, 196], see: [1, 0], flaps: [
            { z: [[98, -8], [124, -44], [150, -40], [172, -8], [184, 40], [222, 180], [240, 330], [214, 412], [158, 446], [96, 486], [30, 540], [48, 440], [70, 330], [84, 214], [94, 110], [98, 40]], side: 1, folds: [[[112, 20], [150, 60], [196, 250], [168, 300], [130, 120]]] },
            { z: [[-242, 4], [-150, -62], [-60, -24], [10, 14], [80, -6], [54, 90], [4, 214], [-34, 340], [-70, 470], [-104, 616], [-160, 560], [-236, 486], [-318, 424], [-350, 300], [-336, 190], [-306, 104]], side: -1, folds: [[[0, 206], [-80, 160], [-190, 130], [-276, 150], [-190, 164], [-80, 190]], [[-4, 226], [-90, 270], [-190, 360], [-250, 440], [-170, 384], [-70, 304]], [[4, 236], [-30, 330], [-84, 470], [-66, 470], [-8, 340]]] } ] },
        { t: 55.75, near: [-70, 206], far: [160, 200], see: [1, 1], flaps: [
            { z: [[88, 14], [108, -34], [144, -40], [176, -6], [204, 54], [254, 190], [278, 330], [262, 430], [230, 480], [192, 520], [146, 560], [148, 460], [152, 330], [158, 200], [130, 100], [96, 48]], side: 1, folds: [[[160, 196], [180, 130], [190, 50], [204, 80], [200, 150]], [[166, 216], [206, 280], [240, 410], [222, 412], [184, 300]]] },
            { z: [[-244, 6], [-160, -60], [-80, -34], [-6, 0], [64, -8], [6, 84], [-74, 206], [-128, 330], [-172, 450], [-226, 590], [-278, 546], [-336, 482], [-392, 412], [-412, 290], [-380, 180], [-318, 92]], side: -1, folds: [[[-80, 196], [-150, 140], [-240, 96], [-310, 96], [-240, 124], [-150, 176]], [[-84, 216], [-170, 260], [-270, 340], [-330, 420], [-240, 368], [-140, 296]], [[-78, 230], [-120, 330], [-186, 460], [-166, 462], [-96, 336]], [[-10, 30], [-70, 70], [-120, 80], [-70, 90]]] } ] },
        { t: 55.8333, near: [44, 226], far: [194, 176], see: [1, 1], flaps: [
            { z: [[92, 26], [116, -20], [154, -20], [196, 20], [228, 84], [280, 210], [294, 330], [280, 420], [250, 470], [212, 510], [168, 545], [174, 440], [184, 310], [192, 176], [156, 100], [108, 62]], side: 1, folds: [[[194, 170], [204, 116], [196, 50], [220, 90], [226, 146]], [[200, 194], [232, 260], [260, 390], [242, 392], [214, 290]]] },
            { z: [[-352, 236], [-262, 196], [-150, 236], [-50, 262], [40, 226], [62, 320], [50, 430], [16, 530], [-24, 590], [-70, 640], [-140, 606], [-240, 548], [-330, 480], [-396, 410], [-412, 330], [-396, 262]], side: -1, folds: [[[34, 232], [-60, 290], [-190, 284], [-330, 260], [-190, 314], [-50, 318]], [[36, 248], [-30, 350], [-160, 400], [-320, 380], [-160, 436], [-10, 390]], [[44, 256], [24, 400], [-60, 540], [-30, 536], [44, 410]]] } ] },
        { t: 55.9167, near: [104, 178], far: [214, 132], see: [2, 1], flaps: [
            { z: [[96, 176], [128, 206], [158, 214], [190, 184], [222, 134], [258, 230], [272, 350], [256, 460], [214, 540], [150, 588], [70, 600], [-24, 580], [-124, 530], [-196, 440], [-110, 366], [30, 290]], side: 0, folds: [[[108, 190], [60, 300], [-60, 420], [-120, 480], [20, 420], [104, 290]], [[122, 204], [130, 330], [100, 520], [134, 530], [158, 340], [146, 214]], [[206, 160], [196, 300], [190, 470], [214, 470], [226, 300], [220, 170]]] } ] },
        { t: 56, near: [160, 104], far: [338, 50], see: [2, 1], flaps: [
            { z: [[150, 98], [196, 128], [250, 134], [300, 96], [350, 44], [384, 150], [388, 290], [370, 410], [320, 470], [250, 510], [170, 540], [80, 534], [6, 500], [-10, 410], [60, 310], [124, 200]], side: 0, folds: [[[162, 116], [130, 240], [60, 400], [90, 440], [160, 300], [186, 130]], [[204, 134], [214, 280], [190, 470], [226, 470], [250, 280], [236, 138]], [[332, 74], [320, 220], [310, 400], [338, 400], [352, 220], [346, 80]]] } ] },
    ];
    const offAt = (t) => { if (t > 56.07) return null; let d = null; for (const q of OFF) if (t >= q.t - 0.01) d = q; return d; };
    const U = (t) => ({ a: t > 56.07 ? 1 : 0, b: sm((t - 56.09) / 0.15), c: sm((t - 56.26) / 0.24) }), PULL = (t) => sm((t - 56.57) / 0.2);
    const onKid = (q, [x, y], neck) => { const s = 0.6 * q.m.s, n = neck ? q.p.neck : [0, 0]; return [q.m.x + (x - n[0]) * s, q.m.y + (y + n[1]) * s]; };
    const GRIP = { shut: [[92, -716], [140, -700]], open: [[240, -884], [506, -950]] };          // of the baker, before the child comes into it
    function hands(t) { const q = child(t), { a, b, c } = U(t), p = PULL(t); return { a, b, c, over: [onKid(q, [-134, -1346]), onKid(q, [-46, -1392])], on: [onKid(q, add(lp([-166, 112], [-126, 156], p), [-150 * Math.sin(Math.PI * c), 0]), true), onKid(q, add(lp([238, 58], [244, 120], p), [120 * Math.sin(Math.PI * c), 0]), true)] }; }          // the near hand comes down in front of his face, not across it; the far one behind his hood, on to the other shoulder
    // where the wrists of the baker go. w: how much of her arms the shawl has
    function HANDS(t, at, p) {
        const w = 1 - sm((t - 56.9) / 0.2); if (w < 0.01) return null; const k = hands(t), q = F.spine(p.waist, p.neck, p.bulge).pt, D = Neighbours.baker.D, loc = ([X, Y]) => [(X - at.x) / at.S, (Y - at.y) / at.S], off = offAt(t), out = { w };
        for (const [i, id, S0] of [[0, 'near', D.shN], [1, 'far', D.shF]]) { const M = off ? add(p.neck, off[id]) : lp(lp(lp(q(GRIP.shut[i]), GRIP.open[i], k.a), loc(k.over[i]), k.b), loc(k.on[i]), k.c); out[id] = to(q(S0), M, i ? -0.1 : 0.12); out[id].M = M; }
        return out;
    }
    // the sixteen points, on the picture
    function shawlAt(t) {
        const { a, b, c } = U(t), n = neighbour('baker', t), S = n.o.s * Neighbours.baker.D.s, q = child(t), B = ([x, y]) => [n.o.x + x * S, n.o.y + y * S], nk = n.p.neck, k = hands(t), p = PULL(t);
        const h = HANDS(t, { x: n.o.x, y: n.o.y, S }, n.p), H = [B(h?.near.M ?? [0, 0]), B(h?.far.M ?? [0, 0])], ss = S;
        const worn = SH.worn.map(([x, y]) => B([nk[0] + x, nk[1] + y])), open = SH.open.map(([x, y], i) => (Math.abs(x) < 1 ? add(lp(H[0], H[1], x), [0, y * ss]) : add(H[i > 3 && i < 8 ? 1 : 0], [x * ss, y * ss])));
        const e = Math.max(0, 1 - (t - 56.5) / 0.42), wob = t >= 56.49 ? 26 * e * e * Math.cos((t - 56.5) * 17) : 0, sw = 6 * Math.sin(q.m.ph * TAU);
        const on = SH.on.map(([x, y], i) => onKid(q, [x + (i > 6 && i < 14 ? sw : 0) + (i < 2 || i > 12 ? 10 * p : 0), y + (i > 5 && i < 15 ? wob : 0)], true)), over = SH.over.map((v) => onKid(q, v));
        return { z: worn.map((v, i) => lp(lp(lp(v, open[i], a), over[i], b), on[i], c)), a, b, c, p, kk: lerp(S, 0.6 * q.m.s * 1.3, b) };
    }
    // the wool: z in the units of the canvas it is painted on, k: how much a unit of the figure is there, e: the crossing of the two ends (0 … 1)
    // side: which half of the shawl it is (-1 near, 1 far, 0 all of it) · folds: the shadows that run from where it is held
    function wool(g, z, L, k, e, shut, { side = 0, folds } = {}) {
        const f = F.painter(g, 'lit'), c = (i, j, v) => lp(z[i], z[j], v), shape = P.shape(z);
        f(z, CREAM.base, F.cloth(L, CREAM, { core: 62 * k, lit: 28 * k, rim: 5 * k, more: folds ? folds.map((q) => F.shadow(q, 0.5, 7 * k, '#4a3a4a')) : [F.shadow([c(1, 13, 0.15), c(2, 12, 0.5), c(3, 11, 0.86), c(4, 11, 0.8), c(3, 12, 0.5)], 0.5, 8 * k, '#4a3a4a'), F.shadow([c(5, 14, 0.1), c(6, 13, 0.4), c(8, 12, 0.7), c(8, 11, 0.4)], 0.5, 8 * k, '#4a3a4a')] }), { local: CREAM.local });
        g.save(); g.clip(shape); for (const [v, w] of [[0.12, 24], [0.23, 9], [0.28, 9]]) line(g, (side < 0 ? [9, 10, 11, 12, 13] : side > 0 ? [6, 7, 8, 9, 10] : [6, 7, 8, 9, 10, 11, 12, 13, 14]).map((i) => lp(z[i], z[(18 - i + 16) % 16], v)), w * k, '#8c3428', 0.85, 0.5, 0.6); g.restore();
        // one end lies over the other, on the chest
        if (e > 0.02) { g.save(); g.clip(shape); const m = shut; for (const [d, w, a] of [[20, 44, 0.16], [13, 26, 0.24], [7, 13, 0.34]]) line(g, m.map((p) => add(p, [0.86 * Math.sign(m[2][0] - m[0][0] || 1), 0.4], d * k)), w * k, '#3a2438', a * e, 0.6, 0.5); line(g, m, 7 * k, CREAM.warm, 0.45 * e, 0.6, 0.1); g.restore(); }
        for (let i = side < 0 ? 9 : 7; i < (side > 0 ? 10 : 13); i++) for (const v of [0, 0.25, 0.5, 0.75]) { const p = lp(z[i], z[i + 1], v), o = unit(sub(p, c(3, 11, 0.4))); line(g, [p, add(p, o, 10 * k), add(p, [o[0] * 17 * k, o[1] * 17 * k + 6 * k])], 4.2 * k, i % 2 ? '#f0d8b4' : '#a89a98', 0.95, 0.4, 0.2); }
    }
    // the baker's arm once more, over what she holds: from `cut` (0 the shoulder, 1 the elbow, 2 the wrist)
    function bakerArm(c, p, near, only) {
        const D = Neighbours.baker.D, h = near ? p.near : p.far; Neighbours.baker.pose(sheet, p, 'flat');
        const f = F.painter(c, 'lit'), S = F.spine(p.waist, p.neck, p.bulge ?? -4).pt(near ? D.shN : D.shF), [E, V] = F.ik(S, h.at, D.arm.l[0], D.arm.l[1], h.s), a = h.abs ? h.rot : Math.atan2(V[1] - E[1], V[0] - E[0]) + h.rot, j = { A: S, E, W: V, a, mid: add(V, [Math.cos(a) * 74, Math.sin(a) * 74]), kind: h.kind, h };
        c.save(); c.scale(D.s, D.s); if (only) { const u = [Math.cos(a), Math.sin(a)], n = [-u[1], u[0]], b = near ? -14 : 18; c.clip(P.shape([[...add(add(V, u, b), n, 90), 1], [...add(add(V, u, 200), n, 90), 1], [...add(add(V, u, 200), n, -90), 1], [...add(add(V, u, b), n, -90), 1]])); }          // only the fingers: the cuff stays behind the wool
        else { F.sleeve(f, S, E, V, D.arm.w, p.L, D.arm.M); D.forearm(f, c, j, p.L, !near); }
        D.hand(f, c, h.kind, p.L, { at: V, rot: a, fy: 1, M: D.arm.mitt, cuff: D.arm.cuff }); c.restore();
    }
    // a drawing of somebody once more, only what is above the line under the chin (d below the chin of the head at rest)
    const above = (c, D, p, pts, again) => { const q = F.spine(p.waist, p.neck, p.bulge ?? -4).pt; c.save(); c.scale(D.s, D.s); c.clip(P.shape(pts.map(([x, y, k]) => { const v = q([x, y]); return [v[0], v[1], k]; }))); c.scale(1 / D.s, 1 / D.s); again(); c.restore(); };
    const CHIN = { baker: [[-300, -1500, 1], [400, -1500, 1], [260, -1010], [150, -944], [60, -926], [-30, -950], [-90, -990]], child: [[-420, -1700, 1], [420, -1700, 1], [330, -1040], [196, -920], [120, -806], [30, -778], [-70, -794], [-170, -858], [-240, -960], [-330, -1040]] };

    function drawBaker(c, n, t) {
        const p = n.p, k = shawlAt(t), o = n.o, loc = (z) => z.map(([X, Y]) => [(X - o.x) / o.s, (Y - o.y) / o.s]), D = Neighbours.baker.D;
        Neighbours.baker.pose(c, p); if (t >= 56.09) return;
        const off = offAt(t); if (off) {
            const at = (v) => [(p.neck[0] + v[0]) * D.s, (p.neck[1] + v[1]) * D.s];
            for (const f of off.flaps) {
                const z = f.z.map(at), front = f.side > 0 ? [15, 14, 13, 12, 11, 10] : f.side < 0 ? [4, 5, 6, 7, 8, 9] : null;
                if (front) { const dx = (f.side < 0 ? 16 : -16) * D.s; for (const [w, a] of [[70, 0.12], [46, 0.16], [26, 0.2]]) { c.save(); c.globalCompositeOperation = 'source-atop'; line(c, front.map((i) => add(z[i], [dx, 10 * D.s])), w * D.s, '#1c1230', a, 0.4, 0.3); c.restore(); } }          // what it throws on her
                wool(c, z, p.L, D.s, 0, null, { side: f.side, folds: f.folds.map((q) => q.map(at)) });
                if (front) line(c, front.map((i) => add(z[i], [(f.side < 0 ? -3 : 3) * D.s, 0])), 9 * D.s, CREAM.warm, 0.6, 0.5, 0.2);
            }
            above(c, D, p, CHIN.baker, () => Neighbours.baker.pose(c, p)); if (off.see[1]) bakerArm(c, p, false, true); bakerArm(c, p, true, off.see[0] < 2); return;
        }
        const z = loc(k.z), S = (v) => [(p.neck[0] + v[0]) * D.s, (p.neck[1] + v[1]) * D.s]; wool(c, z, p.L, D.s, 1 - k.a, [[96, -10], [60, 130], [6, 300], [-50, 470]].map(S));
        if (k.a < 0.9) above(c, D, p, CHIN.baker, () => Neighbours.baker.pose(c, p)); if (k.a > 0.3) bakerArm(c, p, false, true); bakerArm(c, p, true, k.a < 0.3);
    }
    const inFrame = (c, m, m2, f2, fn) => { c.save(); c.translate((m.x - m2.x) / m.s, (m2.y - m.y) / m.s); c.scale(-f2 * m2.s / m.s, m2.s / m.s); fn(); c.restore(); };          // c: a canvas in the frame of m, who faces left
    function drawChild(c, q, v) {
        const t = q.u, k = shawlAt(t), m = q.m, z = k.z.map(([X, Y]) => [(m.x - X) / m.s, (Y - m.y) / m.s]), D = Passengers.child.D, pose = () => Passengers.child.pose(c, q.p), n = q.p.neck, S = (w) => [(n[0] - w[0]) * 0.6, (n[1] + w[1]) * 0.6];
        const cloth = () => wool(c, z, q.p.L, k.kk / m.s, k.c * lerp(0.4, 1, k.p), [[-66, 70], [-40, 230], [10, 420], [48, 600]].map(S)); if (t >= 56.09 && t < 56.27) cloth(); pose();
        if (t >= 56.27) { cloth(); above(c, D, q.p, CHIN.child, pose); }
        inFrame(c, m, v.m, -1, () => { c.scale(1.1, 1.1); handOf(c, v, Passengers.violinist.D); });          // her hand is round his
    }

    // ------------------------------------------------------------------------------- small things
    // the lantern in the snow: its light on it, that dies out in sprayed grain, and the snow that has closed round its foot
    const round = (r, ry, col, a, e) => (c) => { c.save(); c.scale(1, ry); const G = c.createRadialGradient(0, 0, 0, 0, 0, r); const z = 1 - (7 / 255 / a) ** (1 / e); for (let i = 0; i <= 8; i++) G.addColorStop(i / 8 * z, col + Math.round(255 * a * (1 - i / 8 * z) ** e).toString(16).padStart(2, '0')); G.addColorStop(z, col + '00'); c.fillStyle = G; c.fillRect(-r, -r, 2 * r, 2 * r); c.restore(); };
    const pool = (g, env) => { const b = [-110, -46, 220, 92]; g.save(); g.translate(TIN.x, TIN.y + 6); Motion.sprite('lane:pool', { x: b[0], y: b[1], w: b[2], h: b[3] }, env.k * 1.24, (c) => {
        P.form(c, [[-110, -46, 1], [110, -46, 1], [110, 46, 1], [-110, 46, 1]], { box: [-110, -46, 110, 46], fill: '#ffcc7800', grain: 0, layers: [{ paint: round(104, 0.36, '#ffc766', 0.6, 1.3), spray: 0.85, dot: 0.8 }, { paint: round(62, 0.36, '#ffe09a', 0.8, 1.2), spray: 0.7, dot: 0.7 }, { paint: round(30, 0.34, '#fff0c0', 0.7, 1.2), spray: 0.3, dot: 0.6 }] });
    }).draw(g); g.restore(); };
    const heap = (g, env) => { g.save(); g.translate(TIN.x, TIN.y); Motion.sprite('lane:heap', { x: -40, y: -14, w: 80, h: 34 }, env.k * 1.24, (c) => {
        P.form(c, [[-40, -14, 1], [40, -14, 1], [40, 20, 1], [-40, 20, 1]], { box: [-40, -14, 40, 20], fill: '#ffdc9400', grain: 0, layers: [{ mass: [[-27, 3], [-19, -1], [-12, 3], [-4, 1], [4, 3.5], [13, 0], [22, -2], [29, 3], [20, 9], [2, 11], [-16, 9]], blur: 2.2, color: '#f6cf86', a: 0.95, spray: 0.45, dot: 0.6 }, { mass: [[-22, 1.5], [-17, -0.5], [-11, 3.5], [-3, 2], [5, 4], [14, 1], [21, -0.5], [14, 4], [4, 6], [-8, 6]], blur: 1.2, color: '#fff0c4', a: 0.75, spray: 0.4, dot: 0.6 }] });
    }).draw(g); g.restore(); };
    const under = (g, m, h, L, k = 1) => { const x = m.x + L.d[0] * h * 0.1, y = m.y + h * 0.012; g.save(); g.globalCompositeOperation = 'multiply'; g.translate(x, y); g.transform(1, 0, L.d[0] * -0.6, 1, 0, 0); g.scale(1, 0.2); const r = h * 0.24, G = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r); G.addColorStop(0, '#5a3a44'); G.addColorStop(0.55, '#8a6058'); G.addColorStop(1, '#ffffff'); g.globalAlpha = 0.75 * k; g.fillStyle = G; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    // breath: it leaves the mouth, opens and is lost; one every `T` seconds, each person at their own time
    function breath(g, [x, y], h, t, ph, dir, T = 1.5) { const u = (((t / T + ph) % 1) + 1) % 1; if (u > 0.72) return; const k = u / 0.72, e = 1 - (1 - k) ** 2, a = 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.04)) * (1 - 0.35 * k); g.save(); g.globalCompositeOperation = 'screen'; for (const [i, d] of [[0, 0], [1, 0.32], [2, 0.6]]) { const r = h * (0.012 + 0.04 * e) * (1 - 0.2 * i), px = x + dir * h * (0.015 + 0.13 * e * (1 - 0.3 * d)), py = y - h * (0.035 * e * (0.4 + d)) + i * h * 0.008, G = g.createRadialGradient(px, py, 0, px, py, r); G.addColorStop(0, '#d8dcd8'); G.addColorStop(0.5, '#a8b4bc88'); G.addColorStop(1, '#a8b4bc00'); g.globalAlpha = a; g.fillStyle = G; g.fillRect(px - r, py - r, r * 2, r * 2); } g.restore(); }

    // ------------------------------------------------------------------------------- the shot
    const KID = [-620, -1000, 1240, 1090], ORDER = [['conductor', conductor, 0], ['couple', couple, 1], ['nurse', nurse, 0], ['merchant', merchant, 1], ['sailor', sailor, 1], ['violinist', violinist, 0], ['child', child, 0]];
    const DARK = { conductor: [0.7, 0.6], couple: [0.9, 0.72], nurse: [0.8, 0.7], merchant: [0.95, 0.7], sailor: [0.95, 0.66], violinist: [0.95, 0.4], child: [0.8, 0.2] };
    const CAM = (t) => 1.1 + 0.2 * sm((t - T0) / 3.75 * 0.86 + 0.07);
    Shots.D4 = (g, t, env) => {
        const ln = Path.lane, on = (o) => drawn(t, 2, o);
        // one slow push towards the child, from the first frame to the last
        const z = CAM(t), cam = (k = 1) => { const q = 1 + (z - 1) * k; g.translate(520, 690); g.scale(q, q); g.translate(-520, -690); };
        g.save(); cam(); ln.back(g, t, env);
        g.save(); g.globalAlpha = 0.86 + 0.14 * Film.flick(t, 4); pool(g, env); g.restore();
        // --- far row
        const FAR = Object.keys(N).map((id) => [id, neighbour(id, t)]);
        for (const [id, q] of FAR) halo(g, t, q.lamp, tall(N[id].y), id === 'baker' ? 0.7 : 1);
        for (const id of ['mother', 'woodcutter', 'baker']) {
            const q = neighbour(id, t), o = q.o, h = tall(o.y), lamp = [(q.lamp[0] - o.x) / o.s, (q.lamp[1] - o.y) / o.s, id === 'baker' ? 0.7 : 1]; under(g, o, h * 0.9, { d: [-0.7, 0] }, 0.7);
            cel(g, env, 'n:' + id, q.key, o, 1, WIDE, (c) => { if (id === 'baker') { drawBaker(c, q, q.u); bathe(c, [lamp], 0.95, 0.7); return; } inSnow(c, id); Neighbours[id].pose(c, q.p); bathe(c, [lamp], 0.95, 0.8); }); if (id !== 'baker') flame(g, t, q.lamp, h);
        }
        for (const [i, h] of HUNG.entries()) { const [x, y] = flameOf(h), r = 1190 * h.k * 0.75; halo(g, t, [x, y], r, 0.75); g.save(); g.translate(h.x, h.y); P.line(g, [[-1, -3], [4, -5], [9, -4]], 2.6, '#0e1420', 0.95, 0.5, 0.4); g.rotate(0.05 * Math.sin(drawn(t, 2, i) * 2.1 + i * 2)); g.scale(h.k, h.k); Tin.draw(g, 1, Film.flick(t, 11 + i)); g.restore(); flame(g, t, [x, y], r, 0.8); }
        const tn = N.baker; g.save(); g.beginPath(); g.rect(TIN.x - 60, TIN.y - 120, 120, 118); [[30, 2], [22, 5], [12, 7.5], [2, 8], [-8, 6.5], [-16, 7], [-24, 4], [-30, 2]].forEach(([x, y], i) => (i ? g.lineTo : g.moveTo).call(g, TIN.x + x, TIN.y - 4 + y)); g.clip(); g.translate(TIN.x, TIN.y - 122 * LAMP * tn.s + 13); g.rotate(-0.07); g.scale(LAMP * tn.s, LAMP * tn.s); Tin.draw(g, 1, Film.flick(t, 4)); g.restore(); heap(g, env); flame(g, t, [TIN.x, TIN.y - 26], tall(tn.y), 0.5);
        // --- the people of the train
        const LU = {}, lightsAt = (u) => LU[u] ??= lights(u), Ls = lightsAt(t), seen = [];
        for (const [id, fn, o] of ORDER) { const u = on(o), q = { ...fn(u) }, h = 1190 * q.m.s; q.u = u; q.id = id; q.head = head(q.m, q.w, q.p); q.Ls = id === 'child' ? [...lightsAt(u), [q.m.x - 0.34 * h, q.head[1] - 0.02 * h, 0.7]] : lightsAt(u); q.L = lit(q.Ls, ...q.head, id === 'child' ? h * 0.75 : h, { least: id === 'child' ? 1 : id === 'violinist' ? 0.5 : 0.2, reach: id === 'child' ? 0.34 : 0.2 }); q.p = { ...q.p, L: q.L }; under(g, q.m, id === 'child' ? h * 0.7 : h, F.flip(q.L)); seen.push(q); }
        const kid = seen[6], vio = seen[5], paint = { child: (c, q) => { child(q.u).p.L = q.L; drawChild(c, q, vio); }, violinist: drawViolinist, sailor: drawSailor, couple: (c, q) => { c.save(); c.translate(...q.g1); Passengers.couple1.pose(c, q.a); c.restore(); c.save(); c.translate(...q.g2); Passengers.couple2.pose(c, q.b); c.restore(); } };
        for (const q of seen) {
            const k = q.id + '@' + q.u.toFixed(3), [a, d] = DARK[q.id]; if (q.id === 'couple') { q.a = { ...q.a, L: q.L }; q.b = { ...q.b, L: q.L }; }
            cel(g, env, 'p:' + q.id, k, q.m, -1, q.id === 'child' ? KID : BOX, (c) => { (paint[q.id] ?? ((x) => Passengers[q.id].pose(x, q.p)))(c, q); bathe(c, near(q.Ls, q.m), q.L.w, a, d); });
            const h = 1190 * q.m.s, w = Math.max(0, q.L.w - 0.45); if (q.id !== 'child') P.glow(g, q.head[0] - 0.05 * h, q.head[1] + 0.04 * h, h * 0.3, '#ff9a48', 0.36 * w);
            if (q.id === 'conductor') { const K = keeperAt(t); under(g, KEEP, tall(KEEP.y), { d: [0.6, 0] }, 0.7); halo(g, t, K.lamp, 260, 0.9); cel(g, env, 'keeper', K.key, KEEP, -1, WIDE, (c) => { Keeper.pose(c, K.p); }); flame(g, t, K.lamp, 250); }
        }
        // her near arm, over the child, while the shawl is between the two of them
        const nb = neighbour('baker', t); if (nb.u >= 56.09 && nb.u < 56.98) cel(g, env, 'arm', 'arm' + nb.key, nb.o, 1, WIDE, (c) => { bakerArm(c, nb.p, false, true); bakerArm(c, nb.p, true, false); bathe(c, [[(nb.lamp[0] - nb.o.x) / nb.o.s, (nb.lamp[1] - nb.o.y) / nb.o.s, 0.7]], 0.95, 0.7); });
        for (const [i, id] of [[0, 'child'], [1, 'violinist'], [2, 'merchant'], [3, 'sailor'], [4, 'nurse']]) { const q = seen.find((s) => s.id === id), h = 1190 * q.m.s * (id === 'child' ? 0.8 : 1), b = mouthOf(Passengers[id].D, q.p); if ((q.p.head.turn ?? 1) > 0) breath(g, [q.m.x - b[0] * q.m.s, q.m.y + b[1] * q.m.s], h, t, i * 0.37, -1, 1.3 + 0.12 * i); }
        for (const [id, ph] of [['mother', 0.2], ['baker', 0.35]]) { const q = neighbour(id, t), h = tall(q.o.y), b = mouthOf(Neighbours[id].D, q.p); breath(g, [q.o.x + b[0] * q.o.s, q.o.y + b[1] * q.o.s], h, t, ph, 1, 1.8); }
        // --- the near row
        ln.near(g, t, env);
        for (const b of BACKS) { const q = backAt(b, t), h = tall(b.y); halo(g, t, q.lamp, h, 0.6); under(g, b, h * 0.9, { d: [0.7, 0] }, 0.7); cel(g, env, 'b:' + b.who, q.key, b, -1, b.who === 'smith' ? [-900, -1560, 1460, 1650] : WIDE, (c) => { inSnow(c, b.who, -4); backs[b.who].pose(c, q.p); const k = env.k * b.s; rim(c, 26 * k, 13 * k, 9 * k, '#e8843a', 0.6); rim(c, 9 * k, 5 * k, 2 * k, '#ffd08a', 0.85); }); flame(g, t, q.lamp, h, 0.8); }
        Film.snow(g, t, env, { n: 210, wind: 0.26, fall: 0.5, near: 5, seed: 'lane', avoid: [...seen.map((q) => [q.head[0], q.head[1], 60, 70]), [KEEP.x, KEEP.y - 150, 40, 50]], warm: Ls.map(([x, y]) => [x, y, 120]) });
        g.restore();
        g.save(); cam(1.6); ln.front(g, t, env); g.restore();
    };
    const halo = (g, t, [x, y], h, k = 1) => { const f = Film.flick(t, x); P.glow(g, x, y, h * 1.15, '#ff8a2c', 0.32 * k * f); P.glow(g, x, y, h * 0.42, '#ffb055', 0.5 * k * f); };
    const flame = (g, t, [x, y], h, k = 1) => { const f = Film.flick(t, x); P.glow(g, x, y, h * 0.3, '#ff9030', 0.5 * k * f); P.glow(g, x, y, h * 0.13, '#ffb84e', 0.75 * k * f); P.glow(g, x, y, h * 0.045, '#ffe9a8', 0.9 * k * f); };

    // ------------------------------------------------------------------------------- dev/lane/scene.js
    // t: the whole seconds choose what is seen, one still at a time (0 … 6 in the header of dev/lane/scene.js)
    root.Lane = { W, N, BACKS, go, track, place, child, violinist, neighbour, backAt, keeperAt, conductor, couple, sailor, merchant, nurse, mouthOf, dev(g, t, env) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#b8743a'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); const n = Math.floor(t + 1e-6), L = F.light({ to: [0.8, 0.1], w: 1 });
        const at = (x, y, s, fn, m = 1) => { g.save(); g.translate(x, y); g.scale(s * m, s); fn(g); g.restore(); }, cell = (i, n, fn) => { g.save(); g.beginPath(); g.rect(i * 1600 / n, 0, 1600 / n - 3, 900); g.clip(); fn(); g.restore(); };
        // the two in front and the baker, as in the shot but large and without its light
        const trio = (u, i, n, k, cx) => cell(i, n, () => { const q = child(u), v = violinist(u), b = neighbour('baker', u); q.u = u; q.p.L = v.p.L = L; g.translate((i + 0.5) * 1600 / n, 860); g.scale(k, k); g.translate(-(cx ?? q.m.x), -q.m.y); at(b.o.x, b.o.y, b.o.s, (c) => drawBaker(c, b, u)); at(v.m.x, v.m.y, v.m.s, (c) => drawViolinist(c, v), -1); at(q.m.x, q.m.y, q.m.s, (c) => drawChild(c, q, v), -1); if (u >= 56.09 && u < 56.98) at(b.o.x, b.o.y, b.o.s, (c) => { bakerArm(c, b.p, false, true); bakerArm(c, b.p, true, false); }); });
        if (n === 0) [54.0, 54.5, 55.0].forEach((u, i) => trio(u, i, 3, 2.6 * 0.26 / child(u).m.s * 1.05, child(u).m.x + 40));
        if (n === 1) [55.5833, 55.6667, 55.75, 55.8333, 55.9167, 56, 56.0833, 56.1667].forEach((u, i) => { const b = neighbour('baker', u), k = i % 4; g.save(); g.beginPath(); g.rect(k * 400, i > 3 ? 450 : 0, 397, 447); g.clip(); at(k * 400 + 180, i > 3 ? 980 : 530, 0.44, (c) => drawBaker(c, b, u)); g.restore(); });
        if (n === 2) [56.1667, 56.25, 56.3333, 56.4167].forEach((u, i) => trio(u, i, 4, 2.2));
        if (n === 3) [56.5, 56.75, 57.0833, 57.6667].forEach((u, i) => trio(u, i, 4, 2.2));
        if (n === 4) BACKS.forEach((b, i) => [54.4, 56.1].forEach((u, j) => at(170 + (i * 2 + j) * 262, 860, 0.56, (c) => { const o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const q = o.getContext('2d'); q.setTransform(c.getTransform()); backs[b.who].pose(q, backPose(b, u)); const k = env.k * 0.56; rim(q, 26 * k, 13 * k, 9 * k, '#e8843a', 0.6); rim(q, 9 * k, 5 * k, 2 * k, '#ffd08a', 0.85); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore(); }, -1)));
        if (n === 5) [54.0, 54.7083, 56.2083, 57.5417].forEach((u, i) => cell(i, 4, () => { const q = conductor(u), K = keeperAt(u); q.p.L = L; g.translate((i + 0.5) * 400, 800); g.scale(4, 4); g.translate(-1176, -520); at(q.m.x, q.m.y, q.m.s, (c) => Passengers.conductor.pose(c, q.p), -1); at(KEEP.x, KEEP.y, KEEP.s, (c) => Keeper.pose(c, K.p), -1); }));
        if (n === 6) [[sailor, 54.5, drawSailor], [sailor, 56.4, drawSailor], [merchant, 56.8], [nurse, 55.4]].forEach(([fn, u, d], i) => { const q = fn(u); q.p.L = L; at(230 + i * 390, 860, 0.62, (c) => (d ? d(c, q) : Passengers[q.w.id].pose(c, q.p)), -1); });
    } };
})(window);
