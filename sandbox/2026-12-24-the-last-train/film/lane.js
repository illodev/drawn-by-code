// D4 · 54 – 57.75 s · on the path of lights. The passengers walk right → left between two rows of neighbours who
// hold their lanterns up. The two groups see each other for the first time.
//
// Global: Shots.D4(g, t, env). Set: Path.lane. Cast: Passengers, Neighbours. `Lane.dev` is only for dev/lane/scene.js.
//
// EXPOSURE SHEET (on twos; half of the cast is drawn on the even frames, half on the odd ones)
//   conductor   54.0  already going out at the left, nearest to us; looks back over his shoulder, counting them
//               54.6  they are all there: he turns to the front · 55.9 out
//   nurse       54.0  going out behind him; 54.3 the woodcutter's lamp takes her: she looks up at it · 54.8 a smile · 56.6 out
//   sailor      carries the child on his back; bent under him, a hand under the knee, the kitbag in the other hand
//               54.8  the boy's lamp makes him look aside · 56.4 looks up sideways: what is he doing up there
//   child       54.0  chin on the sailor's shoulder, worn out, the horse leaning on it too
//               54.7  sees the boy with the saucepan (a child, like him); looks back at him as he goes past
//               55.6  the mother's lamp; the mouth opens · 56.3 the next one
//               56.75 has an idea: draws the horse in · 57.0–57.3 lifts it, high, so that it sees them too · holds it, turns it to the light
//   merchant    54.0  trudges, cross, chin in his fur · 55.1 a lantern comes up into his face; the steps die
//               55.3  stops: shuts his eyes, head back · 55.5 one look at the flame, offended · 55.65 follows the arm down: a boy
//               55.8  the brows go up, the mouth opens · 56.15 a crooked smile · 56.35 touches his bowler · 56.5 walks on · 57.1 looks up at the lamps
//   boy         54.5  sees the grumpy one coming · 55.0 gathers himself, down · 55.1–55.35 up on his toes, the lantern at arm's length
//               holds it (it weighs) · 56.4 comes down on his heels, pleased · 56.9 looks after him
//   violinist   54.0  asleep on her feet, hugging the case · 54.6 the bow: she wakes, slows down · 54.95–55.2 bows her head back
//   postman     54.0  the hand is on its way to the cap · 54.3 cap off · 54.45–54.8 bows his whole height, the cap at his chest · 55.2–55.75 comes up again, bald
//   couple      two steps of his to three of hers, arm in arm. 56.1 the tiny one looks up at the baker · 56.55 she is inside a shawl · 57 looks at him: look what I have
//   baker       55.6  sees the tiny one shiver · 55.95 pulls the shawl off her arm, back · 56.15–56.5 throws it round her · 56.95 the arm comes down: well, that is done
//   woodcutter  a giant: stoops under the fir to see the small people · 56.5–57 draws his lantern in to let the sailor by, close to the child's horse
//   mother, woodcutter, teacher: hold the light up; the arm gives way a little and is lifted again, each in their own time; the eyes go with whoever passes
//   near row (from behind): the same, with their backs: a weight that goes from one foot to the other
//
// THE LIGHT IS THE SHOT: a passenger's face takes the light of the lantern it is passing (lit()), and falls half dark
// between two of them.
//
// DEPTH, back to front: Path.lane.back · halos of the far lamps · far row (feet in the snow of the bank) and their flames ·
//   shadows on the path · couple, violinist, merchant, sailor + child, nurse, conductor (the nearer to us, the later) ·
//   the shawl in the air (over the tiny one) · breath · Path.lane.near · halos of the near lamps · near row, from the far
//   end to us · snow · Path.lane.front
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
    const W = {
        conductor: { s: 0.82, stride: 108, v: 352, at: [54, 158], ph: 0.1, off: 10 },
        nurse: { s: 0.94, stride: 112, v: 350, at: [54, 318], ph: 0.62, off: -6 },
        sailor: { s: 1.02, stride: 96, v: 290, at: [55.1, 524], ph: 0.33, off: 4, rate: [[54, 1], [55.9, 1], [56.5, 0.72]] },
        merchant: { s: 0.98, stride: 108, v: 340, at: [55.4, 764], ph: 0.05, off: 0, rate: [[54, 1], [54.95, 1], [55.38, 0], [56.45, 0], [56.8, 1]] },
        violinist: { s: 1.1, stride: 100, v: 335, at: [54.6, 1062], ph: 0.8, off: -4, rate: [[54, 1], [54.55, 1], [54.8, 0.4], [55.2, 0.4], [55.5, 1.1]] },
        couple: { s: 1.05, stride: 74, v: 222, at: [56.2, 1142], ph: 0.2, off: 0 },
    };
    for (const id in W) W[id].id = id;
    const rate = (w, t) => { if (!w.rate) return 1; const R = w.rate; if (t <= R[0][0]) return R[0][1]; for (let i = 0; i < R.length - 1; i++) if (t < R[i + 1][0]) return lerp(R[i][1], R[i + 1][1], sm((t - R[i][0]) / (R[i + 1][0] - R[i][0]))); return R[R.length - 1][1]; };
    const run = (w, t) => { const a = w.at[0], n = Math.max(1, Math.ceil(Math.abs(t - a) * 48)), h = (t - a) / n; let s = 0; for (let i = 0; i < n; i++) s += rate(w, a + (i + 0.5) * h) * h; return s * w.v; };
    const go = (w, t) => { const d = run(w, t), D = (w.D0 ??= distAt(w.at[1])) + d, adv = 2 * w.stride / 0.6 * w.s; return { D, ph: w.ph + d / adv, ...place(D, w.off) }; };
    const lift = (len) => lerp(1, 0.52, clamp((len - 300) / 200));          // Passengers lets long coats lift their feet less; the ground must not be scaled with it
    const planted = (w, D, feet, s, k = 1) => { const a = place(D, w.off); return feet.map(([x, y, r]) => { const b = place(D + x * s, w.off); return [(a.x - b.x) / (a.s * s), (b.y - a.y) / (a.s * s) / k + y, r]; }); };

    // ------------------------------------------------------------------------------- drawings kept on a canvas of their own
    // like Film.hold, but the scale is the person's, not the camera's: a slow push must not paint everybody again
    const cels = {}, SHARP = 1.06;
    function cel(g, env, id, key, { x, y, s }, face, B, fn) {
        const k = env.k * s * SHARP, C = cels[id] ??= { c: document.createElement('canvas') }, full = key + '|' + k.toFixed(5) + '|' + face, w = Math.ceil(B[2] * k), h = Math.ceil(B[3] * k);
        if (C.key !== full) { C.c.width = w; C.c.height = h; const c = C.c.getContext('2d'); c.setTransform(k * face, 0, 0, k, (face > 0 ? -B[0] : B[0] + B[2]) * k, -B[1] * k); fn(c); C.key = full; }
        g.drawImage(C.c, x + (face > 0 ? B[0] : -B[0] - B[2]) * s, y + B[1] * s, w / env.k / SHARP, h / env.k / SHARP);
    }
    const BOX = [-560, -1560, 1120, 1650], WIDE = [-560, -1560, 1460, 1650];       // WIDE: with a lantern at arm's length in front
    // whoever stands still stands IN the snow: it closes over the soles, uneven
    const inSnow = (c, seed, y = 2) => { const r = Motion.rng('snow' + seed), z = [[-900, -2200, 1], [900, -2200, 1], [900, y, 1]]; for (let x = 860; x >= -860; x -= 34) z.push([x + 8 * r(), y - 5 + 13 * r()]); z.push([-900, y, 1]); c.clip(P.shape(z)); };

    // ------------------------------------------------------------------------------- the neighbours
    const LAMP = 1.5, tin = (t, ph, sw = 0) => (c) => { c.save(); c.rotate(0.05 * Math.sin(t * 2.7 + ph) + sw); c.scale(LAMP, LAMP); Tin.draw(c, 1, Film.flick(t, ph)); c.restore(); };
    const hold = (p, t, ph, sw) => ({ ...p, t, far: { ...p.far, hold: tin(t, ph, sw) } });
    const breathe = (p, t, ph, a = 3) => { const b = a * Math.sin(t * 2.1 + ph * 5); return { ...p, neck: [p.neck[0] + b * 0.5, p.neck[1] + b] }; };
    const own = (dy = -0.05, w = 1.1) => F.light({ to: [1, dy], w, cool: 0.75 });         // the light of their own lantern, in front of them
    const EYES = {        // where they look: at whoever is passing. [time, look, turn of the head]
        woodcutter: [[54, { look: [-2, 2], rot: 0.02 }], [54.5, { look: [1, 2], rot: 0.06 }], [55.4, { look: [4, 0], rot: 0 }], [56.4, { look: [4, 1], rot: 0.02, brow: 0, mouth: 'shut' }], [57, { look: [3, 0], rot: 0.02, brow: -2 }], [57.35, { look: [3, -3], rot: -0.1, brow: -6, mouth: 'smile' }]],
        teacher: [[54, { look: [2, 0], rot: 0, mouth: 'shut' }], [55.3, { look: [3, 2], rot: 0.05 }], [56.4, { look: [-1, 2], rot: 0.03, mouth: 'smile' }]],
        mother: [[54, { look: [4, 0], rot: 0, mouth: 'shut', brow: 0 }], [54.8, { look: [3, -1], rot: -0.02 }], [55.5, { look: [1, -3], rot: -0.08, mouth: 'smile', brow: -3 }], [56.3, { look: [-3, -3], rot: -0.06 }], [57.3, { look: [-5, -3], rot: -0.08, brow: -5 }]],
    };
    const ROOM = [[54, { x: 330, y: -84 }], [56.4, {}], [56.5, { x: 338, y: -70 }], [57, { x: 196, y: -186 }], [57.75, { x: 188, y: -200 }]];          // he draws the lantern in, so that the two on one pair of legs can get by
    const N = {
        woodcutter: { x: 112, y: 770, face: 1, n: 4, o: 1, quick: [56.4, 57.1], ph: 0.35, blink: [54.9, 56.75], pose(t) { const p = A.light(1.02 + tired(t, 0.35)); p.neck = [p.neck[0] + 74, p.neck[1] + 38]; p.bulge = -16; const S = F.spine(p.waist, p.neck, -16).pt([86, -884]), k = track(ROOM, t); p.far = { ...p.far, exact: true, s: 1, at: [S[0] + k.x, S[1] + k.y - 260 * tired(t, 0.35)], rot: 0.25 }; return { p, eyes: track(EYES.woodcutter, t) }; } },
        mother: { x: 462, y: 663, face: 1, n: 4, o: 2, ph: 0.1, blink: [55.1, 56.9], pose(t) { return { p: A.light(0.86 + tired(t, 0.1)), eyes: track(EYES.mother, t) }; } },
        boy: { x: 618, y: 630, face: 1, n: 2, o: 1, ph: 0.5, blink: [54.3, 57.2], pose: boy },
        postman: { x: 866, y: 561, face: 1, n: 2, o: 0, ph: 0.2, blink: [54.2, 56.3], pose: postman },
        baker: { x: 1078, y: 503, face: 1, n: 2, o: 1, ph: 0.65, blink: [55.2, 57.2], pose: baker },
        teacher: { x: 1190, y: 477, face: 1, n: 6, o: 3, ph: 0.8, blink: [54.8, 56.6], pose(t) { return { p: A.light(0.95 + tired(t, 0.8)), eyes: track(EYES.teacher, t) }; } },
    };
    for (const id in N) Object.assign(N[id], { id, s: tall(N[id].y) / 1190 });

    const BOY = [[54, { up: 0.5, toe: 0, low: 0, reach: 0, look: [3, -1], rot: 0, brow: 0, mouth: 'shut' }], [54.6, { look: [5, -3], rot: -0.08, brow: -3 }], [54.85, {}], [55.02, { low: 1, reach: -0.25, rot: 0.06 }], [55.3, { low: 0, toe: 1.12, reach: 1.06, rot: -0.2, brow: -6 }], [55.42, { toe: 1, reach: 1 }], [55.9, { reach: 0.93 }], [56.05, { reach: 1 }], [56.25, { mouth: 'smile', brow: -4 }], [56.42, { toe: 1, reach: 0.95 }], [56.75, { toe: 0, low: 0.25, reach: 0.3, rot: -0.1, look: [5, -4] }], [56.95, { low: 0 }], [57.3, { reach: 0.2, look: [-1, -5], rot: -0.16, brow: -5 }], [57.75, { look: [-4, -5] }]];
    function boy(t) {
        const k = track(BOY, t), r = 0.4 * k.toe, dy = 74 * Math.sin(r), p = A.light(0.5), S = [148 + 46 * k.toe, -888 - dy + 40 * k.low];
        p.feet = [[-50, -dy, r], [70, -dy, r]]; p.waist = [-17 + 16 * k.toe, -632 - dy + 58 * k.low]; p.neck = [58 + 46 * k.toe - 10 * k.low, -950 - dy + 66 * k.low]; p.bulge = -4 - 6 * k.low;
        p.far = { at: lp([S[0] + 210, S[1] + 190], [S[0] + 330, S[1] - 290], k.reach), s: 1, kind: 'palm', exact: true, rot: lerp(0, 0.3, clamp(k.reach)) }; p.near = { at: lp([-10, -650], [-60, -640 - dy], clamp(k.toe)), s: 1, kind: 'hang', rot: 0.1 };
        return { p, eyes: k, w: 1.15, dy: lerp(-0.05, -0.55, clamp(k.reach)) };
    }
    const BOW = [[54, { b: 0, cap: 0, hand: 0.3, look: [3, 0], rot: 0, brow: -2, mouth: 'shut', bare: 0 }], [54.04, {}], [54.24, { hand: 1, rot: 0.08 }], [54.32, { hand: 1, b: -0.07 }], [54.44, { hand: 1.55, b: 0.08 }], [54.8, { hand: 2, b: 1, rot: 0.62, look: [2, 5], brow: -4 }], [55.2, { b: 0.97 }], [55.75, { b: 0.05, rot: -0.02, look: [0, 0], mouth: 'smile' }], [56, { b: 0.1 }], [56.9, { look: [-3, 1], rot: 0.02 }]];
    function postman(t) {
        const k = track(BOW, t), a = k.b * 1.12 + 0.04, w = [-17 - 54 * k.b, -632 + 34 * k.b], n = [w[0] + 326 * Math.sin(a + 0.19), w[1] - 326 * Math.cos(a + 0.19)], q = F.spine(w, n, -4 - 20 * k.b).pt, bare = t >= 54.32;
        const p = { ...A.light(0.9), waist: w, neck: n, bulge: -4 - 20 * k.b, lean: 0 };
        // the lantern stays where people can use it: the arm opens as the trunk goes down
        p.far = { ...p.far, exact: true, s: 1, at: lp([n[0] + 262, n[1] + 92], [n[0] + 330, n[1] + 330], sm(k.b)), rot: lerp(0.3, 0.1, k.b) };
        const H = q([26, -1240]).slice(0, 2), C = q([92, -856]).slice(0, 2), side = q([20, -700]).slice(0, 2), z = k.hand;
        const at = z < 1 ? lp(side, H, sm(z)) : z < 1.5 ? lp(H, [H[0] + 90, H[1] + 40], (z - 1) * 2) : lp([H[0] + 90, H[1] + 40], C, sm((z - 1.5) * 2));
        p.near = { at, s: 1, kind: 'fist', rot: z < 1 ? 0 : 0.2 }; if (bare) p.near.hold = (c) => { c.save(); c.rotate(lerp(-0.2, 1.3, clamp((z - 1)))); c.translate(-4, 226); Neighbours.props.postCap(c, { t, L: own() }); c.restore(); };
        return { p, eyes: k, hat: !bare, dy: -0.05 - 0.4 * k.b };
    }
    const BAKE = [[54, { up: 0.74, h: 0, look: [3, -1], rot: 0, brow: 0, mouth: 'shut', lean: 0 }], [55.5, {}], [55.75, { look: [3, 3], rot: 0.1, brow: -4 }], [55.9, {}], [56.12, { h: 1, lean: -0.5, up: 0.6 }], [56.42, { h: 2, lean: 1, rot: 0.12, look: [4, 3] }], [56.6, { h: 2.15 }], [56.95, { h: 3, lean: 0.1, up: 0.74, rot: 0, look: [3, 2], mouth: 'smile', brow: 0 }], [57.75, { look: [-1, 1] }]];
    const HANDS = [[88, -700], [-190, -870], [330, -800], [-118, -548]], along = (K, h) => { const i = Math.min(K.length - 2, Math.floor(h)); return lp(K[i], K[i + 1], sm(h - i)); };
    function baker(t) { const k = track(BAKE, t), p = A.light(k.up + tired(t, 0.65, 0.08)); p.neck = [p.neck[0] + 46 * k.lean, p.neck[1] + 12 * Math.abs(k.lean)]; p.near = { at: along(HANDS, k.h), s: 1, kind: k.h > 2.6 ? 'hang' : 'fist', rot: k.h > 2.6 ? 0.1 : 0.02 }; return { p, eyes: k }; }

    // everything of a neighbour's drawing at time u; memo, because the lights are asked for before anybody is painted
    const memo = {}, sheet = document.createElement('canvas').getContext('2d');
    function neighbour(id, t) {
        const o = N[id], u = drawn(t, o.quick && t > o.quick[0] && t < o.quick[1] ? 2 : o.n, o.o), key = id + '@' + u.toFixed(3), M = memo[id] ??= new Map(); if (M.has(key)) return M.get(key); if (M.size > 6) M.clear();
        const q = o.pose(u), e = q.eyes ?? {}, p = breathe(hold(q.p, u, o.ph * 9), u, o.ph); p.head = { ...p.head, rot: (p.head?.rot ?? 0) + (e.rot ?? 0), look: e.look, brow: e.brow ?? 0, mouth: e.mouth === 'shut' ? undefined : e.mouth, blink: blinks(u, o.blink), snow: true }; if (q.hat === false) p.head.hat = false;
        p.L = own(q.dy, q.w); const out = Neighbours[id].pose(sheet, p, 'flat'), l = [out.far[0], out.far[1] + 84 * LAMP];
        const N1 = { key, p, u, lamp: [o.x + o.face * l[0] * o.s, o.y + l[1] * o.s], near: [o.x + o.face * out.near[0] * o.s, o.y + out.near[1] * o.s] }; M.set(key, N1); return N1;
    }

    // ------------------------------------------------------------------------------- the light on a face
    // where the lamps are now, and how much of each one reaches a face at (x, y) of somebody h tall
    const HIDDEN = [[-60, 560, 0.9], [92, 585, 0.8]];          // two more of the row, outside the frame and behind the fir: whoever goes out goes out lit
    const high = (t) => sm((t - 56.55) / 0.45);          // the woodcutter's, held up close to the child: it reaches further
    function lights(t) { return [...HIDDEN, ...Object.keys(N).map((id) => [...neighbour(id, t).lamp, id === 'woodcutter' ? 1 + 0.4 * high(t) : 1]), ...BACKS.map((b) => [...backLamp(b), 0.8])]; }
    function lit(Ls, x, y, h, o = {}) {
        let w = 0, d = [0, 0]; const sg = h * (o.reach ?? 0.2);
        for (const [lx, ly, k] of Ls) { const a = k * Math.exp(-(((x - lx) / sg) ** 2)) * clamp(1.25 - Math.abs(ly - y) / h), u = unit([lx - x, (ly - y) * 0.8 + 2]); w += a; d = add(d, u, a + 0.004 / (0.01 + Math.abs(x - lx) / h)); }
        return F.flip(F.light({ to: d, w: Math.min(1.3, 0.16 + 1.3 * w), cool: 0.85 }));        // they face left: mirrored, as the drawing is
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
    const walk = (id, t) => { const w = W[id], m = go(w, t), p = A.stroll(m.ph, { stride: w.stride }), D = Passengers[id]?.D; p.feet = planted(w, m.D, p.feet, w.s, lift(D.skirt.len)); p.waist = [p.waist[0], p.waist[1] + DOWN]; p.neck = [p.neck[0], p.neck[1] + DOWN]; settle(p, lift(D.skirt.len)); return { w, m, p, u: t }; };
    const head = (m, w, p, x = 40, y = -90) => [m.x - (p.neck[0] + x) * w.s * m.s, m.y + (p.neck[1] + y) * w.s * m.s];

    const K_CON = [[54, { turn: -1, look: [3, 1], rot: 0.02, brow: -1 }], [54.45, { look: [1, 0] }], [54.62, { look: [0, 1], rot: 0.08 }], [54.72, { turn: 1, look: [2, 2] }], [55, { look: [2, -1], rot: 0 }]];
    const K_NUR = [[54, { look: [2, 1], rot: 0.04, brow: 0, mouth: 'shut' }], [54.3, { look: [3, -4], rot: -0.06, brow: -4 }], [54.8, { mouth: 'smile', rot: -0.1 }], [55.5, { look: [-1, -3], rot: -0.04 }]];
    const K_VIO = [[54, { look: [1, 4], rot: 0.1, lids: 0.6, brow: 1, mouth: 'shut', nod: 0 }], [54.56, {}], [54.74, { lids: 0, look: [3, 3], rot: 0, brow: -5 }], [54.92, {}], [55.2, { nod: 1, rot: 0.24, lids: 1, mouth: 'smile', brow: 0 }], [55.42, {}], [55.8, { nod: 0, rot: -0.02, lids: 0, look: [3, -2], brow: -2 }], [57, { look: [2, -4], rot: -0.08 }]];
    const K_MER = [[54, { look: [2, 4], rot: 0.08, brow: 7, mouth: 'shut', back: 0, sag: 1, hat: 0 }], [55.06, {}], [55.2, { look: [3, 1], rot: 0.02 }], [55.33, { lids: 1, rot: -0.2, back: 1.1, brow: 9 }], [55.46, { back: 0.9 }], [55.54, { lids: 0.35, look: [5, 1], rot: -0.12, brow: 7 }], [55.66, { lids: 0 }], [55.78, { look: [4, 6], rot: 0.12, brow: -2, back: 0.3 }], [55.88, { brow: -8, mouth: 'o', back: 0.45 }], [56.1, {}], [56.24, { mouth: 'smile', brow: -3, rot: 0.16, back: -0.3, sag: 0 }], [56.32, {}], [56.5, { hat: 1, rot: 0.2 }], [56.66, {}], [56.9, { hat: 0, rot: 0.02, look: [3, 1], brow: -2, back: 0 }], [57.3, { look: [3, -4], rot: -0.08, brow: -4 }]];
    const K_SAI = [[54, { look: [2, 3], rot: 0.02, brow: 1, mouth: 'pant' }], [54.7, { look: [3, 0], rot: -0.04, brow: -2 }], [55.3, { look: [2, 2], mouth: 'smile' }], [56.3, { look: [2, -1] }], [57.05, {}], [57.3, { look: [1, -6], rot: -0.16, brow: -5 }]];
    const K_CHI = [[54, { look: [3, 3], rot: 0.12, brow: 0, lids: 0.45, mouth: 'shut', h: 0, up: 0 }], [54.5, {}], [54.68, { look: [4, 3], rot: 0.02, lids: 0, brow: -5, up: 0.5 }], [55.2, { look: [-3, 4], rot: 0.04 }], [55.55, { look: [4, -4], rot: -0.06, brow: -8, mouth: 'o', up: 0.7 }], [56.1, { look: [1, -6], rot: -0.14 }], [56.4, { look: [5, -4], rot: -0.08 }], [56.66, {}], [56.86, { look: [4, 5], rot: 0.12, h: -0.35, up: 0.4 }], [56.96, {}], [57.24, { h: 1.05, up: 1.1, look: [4, -4], rot: -0.14, mouth: 'o' }], [57.36, { h: 1, up: 1 }], [57.75, { look: [2, -6], rot: -0.18, mouth: 'smile' }]];

    function conductor(t) { const q = walk('conductor', t), k = track(K_CON, t); return { ...q, p: face(q.p, k, t, [54.62, 55.6]) }; }
    function nurse(t) { const q = walk('nurse', t); return { ...q, p: face(q.p, track(K_NUR, t), t, [54.28, 55.4]) }; }
    function violinist(t) { const q = walk('violinist', t), k = track(K_VIO, t), n = q.p.neck; q.p.neck = [n[0] + 14 + 74 * k.nod, n[1] + 6 + 20 * k.nod]; q.p.case = true; return { ...q, p: face(q.p, k, t, [54.88, 56.4]) }; }
    function merchant(t) {
        const q = walk('merchant', t), k = track(K_MER, t), n = q.p.neck; q.p.neck = [n[0] + 26 * k.sag - 56 * k.back, n[1] + 14 * k.sag + 6 * Math.abs(k.back)]; q.p.suitcase = true;
        if (k.hat > 0.02) { const a = q.p.far.at, b = [q.p.neck[0] + 172, q.p.neck[1] - 168]; q.p.far = { at: lp(a, b, sm(k.hat)), s: lerp(1, 1, k.hat), kind: k.hat > 0.4 ? 'flat' : 'hang', rot: lerp(0.1, -0.5, k.hat) }; }
        return { ...q, p: face(q.p, k, t, [54.5, 56.94]) };
    }
    // the old couple, arm in arm (after Passengers.pair, with their feet on this ground): his stick finds the snow, she holds his arm
    function couple(t) {
        const w = W.couple, m = go(w, t), s2 = Passengers.couple2.D.s, x1 = -104, x2 = 84, sw = Math.sin(m.ph * TAU), LK = track([[54, { a: [1, 3], b: [1, 2], ra: 0.03, rb: 0, mb: 'shut', br: 0 }], [55.6, {}], [56, { b: [2, -4], rb: -0.08, br: -3 }], [56.5, { b: [1, -2], mb: 'o', br: -7 }], [56.8, { a: [1, 5] }], [57.05, { b: [-3, -5], rb: -0.12, mb: 'smile', br: -3 }]], t);
        const a = A.stroll(m.ph, { stride: 74 }), b = A.stroll(m.ph * 1.4384 + 0.2, { stride: 74 }), lo = (f) => f.map(([x, y, r]) => [x, y * 0.7, r * 0.75]), G = (d) => { const z = place(m.D + d, w.off); return [(m.x - z.x) / m.s, (z.y - m.y) / m.s]; };
        a.feet = planted(w, m.D + x1, lo(a.feet), w.s, lift(Passengers.couple1.D.skirt.len)); b.feet = planted(w, m.D + x2, lo(b.feet), s2, lift(Passengers.couple2.D.skirt.len));
        for (const X of [a, b]) { X.waist = [X.waist[0], X.waist[1] + DOWN * 0.8]; X.neck = [X.neck[0], X.neck[1] + DOWN * 0.8]; settle(X, lift(Passengers[X === a ? 'couple1' : 'couple2'].D.skirt.len)); }
        const g1 = G(x1), g2 = G(x2), n1 = [a.neck[0] + 6 * sw, a.neck[1]], cold = t < 56.5 ? 2.4 * Math.sin(t * 61) : 0; a.neck = n1; a.near = { at: [n1[0] + 86, n1[1] + 238 + 4 * sw], s: 1, kind: 'fist', rot: 0.16 }; a.stick = [n1[0] + 262, n1[1] + 300]; a.stickTo = n1[0] + 262 + 60 + A.stroll(m.ph + 0.5, { stride: 74 }).feet[0][0];
        b.neck = [b.neck[0] - 12 + 5 * sw + cold, b.neck[1]]; b.far = { at: [(g1[0] + (n1[0] + 86) * w.s - g2[0]) / s2 - 34, (g1[1] + (n1[1] + 238 + 4 * sw) * w.s - g2[1]) / s2 + 26], s: 1, kind: 'flat', abs: 1, rot: -0.34 }; b.near = { ...b.near, kind: 'hang' };
        a.head = { ...a.head, look: LK.a, rot: LK.ra, blink: blinks(t, [55.5, 57.3]) }; b.head = { ...b.head, look: LK.b, rot: LK.rb - 0.06, mouth: LK.mb, brow: LK.br, feather: -0.62, blink: blinks(t, [54.9, 56.05, 57.5]) };
        return { w, m, a: { ...a, t }, b: { ...b, t }, g1, g2, s2, u: t, p: a };
    }
    // the child on the sailor's back: his own weight, his own time. The sailor's near arm goes over the leg it holds
    const RIDE = [-122, -640], HK = 0.6 / 1.02;
    function sailor(t) {
        const q = walk('sailor', t), k = track(K_SAI, t), n = q.p.neck, w = q.p.waist; q.p.waist = [w[0] - 26, w[1] + 8]; q.p.neck = [n[0] + 58, n[1] + 26]; q.p.bulge = -16; settle(q.p, lift(Passengers.sailor.D.skirt.len));
        q.p.near = { at: [-36, -742 + (w[1] + 622) * 0.8], s: 1, kind: 'fist', rot: -0.35 }; const sw = 0.1 * Math.sin(q.m.ph * TAU + 0.6), bag = {};
        q.p.far = { at: [n[0] + 104 + 12 * Math.sin(q.m.ph * TAU), n[1] + 400], s: 1, kind: 'fist', rot: 0, hold: (c) => { c.save(); c.translate(0, 20); c.rotate(sw); Passengers.props.kitbag(F.painter(c, 'lit'), c, bag.L, 1.5, t); c.restore(); }, burn: false };
        const c = track(K_CHI, t), late = A.stroll(q.m.ph - 0.09).waist[1] + 622;                  // he comes down a drawing after the back that carries him
        return { ...q, p: face(q.p, k, t, [54.66, 56.1]), k: c, bag, bob: late * 1.1 };
    }
    function drawSailor(c, q, Lc) {
        const p = q.p, L = p.L, k = q.k, t = q.u, D = Passengers.sailor.D, up = clamp(k.up, 0, 1.2), h = k.h;
        q.bag.L = L; Passengers.sailor.pose(c, p);
        const wst = [-20, -400 - 26 * Math.max(0, h)], nk = [26 + 58 * up + 14 * Math.max(0, h), -716 - 16 * up - 46 * Math.max(0, h)], C = { lower: 'sit', t, L: Lc, waist: wst, neck: nk, bulge: -14 + 8 * up, knee: [236, -352], feet: [[236, -64, 0.42], [300, -84, 0.42]] };
        C.far = { at: [nk[0] + 128, nk[1] + 356], s: 1, kind: 'hang', rot: 0.5 }; const rest = [nk[0] + 62, nk[1] + 146], high = [nk[0] + 318, nk[1] - 84], low = [nk[0] + 20, nk[1] + 190];
        C.near = { at: h < 0 ? lp(rest, low, -h / 0.35) : lp(rest, high, h), s: 1, kind: 'fist', rot: lerp(0, -0.35, clamp(h)), burn: false, hold: (z) => { z.save(); z.rotate(lerp(-0.1, -0.02, clamp(h)) + 0.08 * Math.sin(t * 7) * clamp(h)); z.translate(18, -30 * clamp(h) - 12); z.scale(1.4, 1.4); Passengers.props.horse(F.painter(z, 'lit'), z, Lc); z.restore(); } };
        C.head = { scarf: false, rot: k.rot + 0.04, look: k.look, brow: k.brow, mouth: k.mouth, blink: Math.max(k.lids, blinks(t, [54.98, 56.0])) };
        c.save(); c.scale(1.02, 1.02); c.translate(RIDE[0], RIDE[1] + q.bob); c.scale(HK / 0.6, HK / 0.6); Passengers.child.pose(c, C); c.restore();
        // his forearm again, over the leg
        c.save(); c.scale(1.02, 1.02); const s = F.spine([p.waist[0], p.waist[1] - 20], [p.neck[0] - 12, p.neck[1] - 20], p.bulge), S = s.pt(D.shN), f = F.painter(c, 'lit'), [E, V] = F.ik(S, p.near.at, D.arm.l[0], D.arm.l[1], 1), u = unit(sub(E, S)), a = Math.atan2(V[1] - E[1], V[0] - E[0]) + p.near.rot;
        const cut = add(E, u, -120), nn = [-u[1], u[0]], far = (x, y) => [...add(add(cut, nn, x), u, y), 1]; c.clip(P.shape([far(-900, 0), far(900, 0), far(900, 1200), far(-900, 1200)]));
        F.sleeve(f, S, E, V, D.arm.w, L, D.coat); D.hand(f, c, 'fist', L, { at: V, rot: a, fy: 1, M: D.arm.mitt, cuff: D.arm.cuff }); c.restore();
    }

    // ------------------------------------------------------------------------------- the near row, from behind
    // four backs, each its own: the smith (his apron's straps crossed, tied in a bow), a man in a fur hat, a woman under a
    // shawl, a small one in a pointed hood. Dark against the gold; the light they face runs along their edge (rim)
    const m = (b, o) => F.mat(b, o), BK = { smoke: m('#1b2233', { local: '#4a5468' }), moss: m('#16241f', { local: '#47594e' }), wine: m('#2a1826', { local: '#5c4354' }), plum: m('#1f1a30', { local: '#4c4660' }), rust: m('#3a1c1c', { local: '#7a4238' }), hair: m('#241d28', { local: '#5a4a50' }), skin: m('#3c2a38', { mid: '#8a5650', warm: '#c87c5c', hot: '#ffc793', local: '#c0948a' }), lea: m('#241614', { local: '#6a4632' }), mitt: m('#241e26', { local: '#6a5f58' }), blue: m('#16293a', { local: '#47647c' }) };
    const pc = (f, pts, M, L, o = {}) => f(pts, o.fill ?? M.base, F.cloth(L, M, { core: 30, lit: 11, rim: 3.4, ...o }), { local: M.local, ...o.opt });
    const fuzz = (f, g, seed, z, n, l, L, c = [0, 0]) => { if (!f.lit) return; const r = Motion.rng(seed); for (let i = 0; i < n; i++) { const j = r() * z.length, a = z[Math.floor(j)], b = z[(Math.floor(j) + 1) % z.length], k = Math.sqrt(0.25 + 0.75 * r()), e = lp(a, b, j % 1), p = lp(c, e, k), u = unit(sub(e, c)), h = u[0] * L.d[0] + u[1] * L.d[1], q = l * (0.6 + 0.8 * r()), s = (r() - 0.5) * 0.9, v = unit([u[0] - u[1] * s, u[1] + u[0] * s + 0.25]); line(g, [p, add(p, v, q * 0.5), add(p, [v[0], v[1] + 0.2], q)], 5, k > 0.86 && h > 0.35 ? (r() < 0.5 ? '#c98a5a' : '#7a5044') : ['#1a1622', '#2c2632', '#3c3a4c', '#231c28'][Math.floor(r() * 4)], 0.95, 0.4, 0.05); } };
    const backHead = (kind) => (g, h, mode) => {
        const f = F.painter(g, mode), L = h.L, C = (pts, M, o) => pc(f, pts, M, L, o), sw = 6 * Math.sin((h.t ?? 0) * 2.3);
        if (kind === 'shawl') { C([[-98, 60, 1], [-108, -70], [-94, -172], [-50, -238], [6, -252], [60, -234], [98, -170], [108, -70], [102, 60, 1]], BK.rust, { core: 54, lit: 18 }); if (f.lit) for (const z of [[[-58, -206], [-66, -80], [-52, 50]], [[10, -250], [0, -100], [6, 60]], [[66, -200], [68, -80], [56, 50]], [[-100, -120], [0, -96], [102, -124]], [[-106, -20], [0, 6], [106, -24]]]) line(g, z, 6, '#5a3a34', 0.6, 0.5, 0.6); return; }
        C([[-46, 60, 1], [-48, -50], [-42, -110, 1], [44, -110, 1], [50, -50], [48, 60, 1]], BK.skin, { core: 26 }); C([[-72, -96], [-76, -150], [-54, -208], [0, -232], [56, -206], [78, -150], [72, -96], [42, -52], [-38, -52]], BK.hair);
        C([[70, -128, 1], [86, -148], [101, -142], [99, -112], [84, -90], [70, -94, 1]], BK.skin, { core: 10, lit: 6 });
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
        shawl: back({ s: 0.88, coat: 'plum', headAt: [16, -940], headS: 0.96, waistW: [-116, 112], shN: [-116, -866], shF: [108, -866], skirt: { len: 536, n: 5 }, head: 'shawl', leg: { w: [30, 26, 22] },
            torso: [[-50, -956], [-120, -920], [-156, -840], [-140, -720], [-118, -620, 1], [0, -606], [112, -620, 1], [132, -720], [150, -840], [114, -920], [50, -956]],
            near(f, g, q, L, p) { const w = 7 * Math.sin((p.t ?? 0) * 2.1), z = q([[-96, -952], [-160, -900], [-194, -800], [-176, -730, 1], [-90, -640 + w], [2 + w, -520 + w, 1], [84, -636 + w], [168, -742, 1], [176, -820], [146, -906], [92, -954], [0, -930]]); pc(f, z, BK.rust, L, { core: 60, lit: 18, more: [F.shadow(q([[-20, -900], [10, -760], [4, -560], [-30, -700]]), 0.5, 10), F.shadow(q([[-120, -900], [-90, -780], [-110, -680], [-140, -780]]), 0.4, 9)] });
                if (f.lit) { g.save(); g.clip(P.shape(z)); for (const a of [[[-190, -800], [-60, -690], [60, -560]], [[-170, -880], [-20, -760], [110, -620]], [[180, -810], [50, -690], [-60, -570]], [[160, -890], [20, -760], [-110, -630]]]) line(g, q(a), 7, '#5a3a34', 0.6, 0.5, 0.7); g.restore(); const r = Motion.rng('bfr'); for (const [a, b] of [[z[3], z[5]], [z[5], z[7]]]) for (let i = 0; i < 26; i++) { const e = lp(a, b, i / 26), d = [e[0] + (r() - 0.5) * 8, e[1] + 30 + 12 * r()]; line(g, [e, lp(e, d, 0.5), d], 4.6, r() < 0.5 ? '#4c302e' : '#6a4a44', 0.95, 0.4, 0.2); } } } }),
        small: back({ s: 0.56, coat: 'blue', headAt: [10, -936], headS: 1.3, waistW: [-140, 136], shN: [-110, -846], shF: [104, -846], skirt: { len: 400, n: 4 }, head: 'bobble', arm: { w: [58, 50, 44], l: [230, 220] }, leg: { w: [44, 40, 34] },
            torso: [[-50, -950], [-120, -910], [-158, -830], [-160, -720], [-146, -610, 1], [0, -596], [142, -610, 1], [152, -720], [150, -830], [112, -910], [50, -950]],
            over(f, g, q, L) { seamed(f, g, q, L, [[0, -930], [4, -780], [0, -600]]); seamed(f, g, q, L, [[-150, -850], [0, -826], [146, -852]]); },
            front(f, g, q, L, p) { const w = 9 * Math.sin((p.t ?? 0) * 2.3); pc(f, q([[-70, -930, 1], [-20, -930, 1], [-26 + w * 0.5, -800], [-44 + w, -690, 1], [-104 + w, -700, 1], [-88 + w * 0.5, -820]]), BK.moss, L, { core: 22, lit: 9 }); if (f.lit) for (const y of [-724, -746]) line(g, q([[-100 + w, y], [-72 + w, y + 6], [-40 + w, y + 6]]), 8, '#6a5a3c', 0.7, 0.5, 0.8); scarf(f, g, q, L, BK.moss, 1.3); } }),
    };
    const BACKS = [
        { who: 'shawl', x: 1484, y: 556, up: 0.8, ph: 0.6, o: 1 }, { who: 'fur', x: 1396, y: 634, up: 0.95, ph: 0.15, o: 4 }, { who: 'smith', x: 1290, y: 742, up: 0.5, ph: 0.45, o: 2 }, { who: 'small', x: 990, y: 874, up: 1.05, ph: 0.85, o: 5 },
    ];
    for (const b of BACKS) b.s = tall(b.y) / 1190;
    const armDown = { smith: [-196, -420], fur: [-150, -420], shawl: [-120, -560], small: [-190, -520] };
    const backPose = (b, u) => { const sh = 10 * Math.sin((u - T0) * 1.1 + b.ph * 9), p = breathe(hold(A.light(b.up + tired(u, b.ph)), u, b.ph * 9), u, b.ph); p.waist = [p.waist[0] + sh, p.waist[1]]; p.neck = [p.neck[0] + sh * 1.3 - 34, p.neck[1]]; p.near = { at: add(armDown[b.who], [sh, 0]), s: 1, kind: 'hang', rot: -0.1 }; p.head = { rot: 0.05 * Math.sin((u - T0) * 0.9 + b.ph * 7) }; if (b.who === 'small') { p.far = { ...p.far, at: [p.neck[0] + 262, p.neck[1] - 150 - 260 * tired(u, b.ph) * -1], s: 1, rot: 0.2 }; p.head.rot -= 0.1; } if (b.who === 'smith') p.far = { ...p.far, at: [p.neck[0] + 356, p.neck[1] + 168 - 300 * tired(u, b.ph)], s: 1, rot: 0.1 }; p.L = F.light({ to: [1, -0.3], w: 0.3, cool: 0.55 }); return p; };
    function backLamp(b) { return b.lamp ??= (() => { const o = backs[b.who].pose(sheet, backPose(b, T0), 'flat').far; return [b.x - o[0] * b.s, b.y + (o[1] + 84 * LAMP) * b.s]; })(); }
    // the light they are looking at, along their edge: what the figure has and the same figure moved (dx, dy) has not
    function rim(c, dx, dy, blur, col, a) {
        const w = c.canvas.width, h = c.canvas.height, k = document.createElement('canvas'); k.width = w; k.height = h; const u = k.getContext('2d');
        u.drawImage(c.canvas, 0, 0); u.globalCompositeOperation = 'source-in'; u.fillStyle = col; u.fillRect(0, 0, w, h); u.globalCompositeOperation = 'destination-out'; if (blur) u.filter = `blur(${blur}px)`; u.drawImage(c.canvas, dx, dy); u.drawImage(c.canvas, dx, dy);
        c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = a; c.drawImage(k, 0, 0); c.restore();
    }

    // ------------------------------------------------------------------------------- the shawl
    // sixteen points round a piece of thick cream wool. Four states, each in the frame of whoever has it: over the baker's arm,
    // pulled back, open in the air, round the tiny one. Between two states, the cloth is on its way from one to the other
    const CREAM = F.mat('#6b5a62', { local: '#dccdb0', deep: '#2e2538', mid: '#a47a64', warm: '#d8a672', hot: '#ffe0ac', soft: '#6a7ea6', cool: '#a9c0da' });
    const SH = {
        arm: [[-44, -22], [-20, -40], [10, -44], [40, -30], [50, 10], [54, 70], [46, 130], [52, 190], [24, 204], [2, 186], [-14, 200], [-40, 186], [-38, 130], [-50, 80], [-42, 40], [-50, 10]],
        back: [[-40, -34], [-14, -50], [18, -46], [48, -24], [92, 20], [150, 76], [196, 150], [220, 214], [184, 232], [150, 200], [116, 196], [84, 170], [46, 130], [14, 84], [-14, 50], [-36, 10]],
        air: [[-30, -26], [40, -90], [150, -130], [270, -118], [372, -52], [430, 40], [440, 140], [392, 204], [330, 168], [270, 190], [210, 150], [150, 160], [100, 116], [50, 92], [6, 54], [-26, 14]],
        on: [[-180, -951], [-88, -1034], [39, -941], [154, -1000], [210, -897], [244, -731], [259, -573], [190, -512], [105, -483], [39, -414], [-24, -336], [-102, -414], [-180, -483], [-273, -531], [-305, -658], [-266, -829]],
    };
    function shawl(g, t, cp) {
        const b = N.baker, nb = neighbour('baker', t), hb = nb.near, S = b.s * 1.18, B = (z) => z.map(([x, y]) => [hb[0] + x * S, hb[1] + y * S]);
        const ox = cp.m.x - cp.g2[0] * cp.m.s, oy = cp.m.y + cp.g2[1] * cp.m.s, s2 = cp.s2 * cp.m.s, nk = cp.b.neck, C = (z) => z.map(([x, y]) => [ox - (x + nk[0] - 40) * s2, oy + (y + nk[1] + 950) * s2]);
        const u = cp.u, a = sm((u - 55.9) / 0.22), f1 = sm((u - 56.12) / 0.2), f2 = sm((u - 56.28) / 0.24), k = Math.max(0, 1 - (u - 56.52) / 0.5), wob = u > 56.5 ? Math.sin((u - 56.5) * 15) * 14 * k * k : 0;
        // the settled cloth is written facing right and she walks to the left: its points run the other way round
        const on = C(SH.on.map(([x, y], i) => [x, y + (i > 7 && i < 14 ? wob : 0)])), z = B(SH.arm).map((p, i) => lp(lp(lp(p, B(SH.back)[i], a), B(SH.air)[i], f1), on[(21 - i) % 16], f2)), L = F.light({ to: unit(sub(nb.lamp, lp(z[2], z[10], 0.5))), w: lerp(1.05, 0.3 + 0.75 * clamp(cp.L?.w ?? 1), f2), cool: 0.7 }), kk = S * 1.0;
        const f = F.painter(g, 'lit'), c = (i, j, v) => lp(z[i], z[j], v);
        f(z, CREAM.base, F.cloth(L, CREAM, { core: 60 * kk, lit: 26 * kk, rim: 5 * kk, more: [F.shadow([c(1, 13, 0.15), c(2, 12, 0.5), c(3, 11, 0.86), c(4, 11, 0.8), c(3, 12, 0.5)], 0.5, 7 * kk, '#4a3a4a'), F.shadow([c(5, 14, 0.1), c(6, 13, 0.4), c(8, 12, 0.7), c(8, 11, 0.4)], 0.5, 7 * kk, '#4a3a4a')] }), { local: CREAM.local });
        g.save(); g.clip(P.shape(z)); for (const [v, w] of [[0.14, 22], [0.25, 8], [0.3, 8]]) line(g, [6, 7, 8, 9, 10, 11, 12, 13, 14].map((i) => lp(z[i], z[(18 - i + 16) % 16], v)), w * kk, '#8c3428', 0.85, 0.5, 0.6); g.restore();
        // crossed on her chest: one end lies over the other
        const lamps = [[nb.lamp, 1], ...(cp.Ls ?? []).filter(([x]) => Math.abs(x - z[2][0]) < 200).map(([x, y, w]) => [[x, y], 0.6 * w])];
        if (f2 > 0.6) { const e = C([[151, -985], [88, -829], [-20, -658], [-141, -517], [-200, -478]]), a0 = (f2 - 0.6) / 0.4, n = [0.82, 0.57]; g.save(); g.clip(P.shape(z)); for (const [d, w, a] of [[20, 44, 0.16], [13, 26, 0.24], [7, 13, 0.34]]) line(g, e.map((p) => add(p, n, d * kk)), w * kk, '#3a2438', a * a0, 0.6, 0.5); line(g, e.slice(0, 4), 7 * kk, CREAM.warm, 0.4 * a0, 0.6, 0.1); g.restore(); }
        // the wool takes the lanterns like everything else on the path
        g.save(); g.clip(P.shape(z)); for (const [mode, a] of [['overlay', 0.8], ['screen', 0.24]]) { g.globalCompositeOperation = mode; for (const [[x, y], w] of lamps) { const R = 640 * s2, G = g.createRadialGradient(x, y, 0, x, y, R); G.addColorStop(0, '#ffc070'); G.addColorStop(0.3, '#ff9a48b0'); G.addColorStop(1, '#e0702800'); g.globalAlpha = a * w; g.fillStyle = G; g.fillRect(x - R, y - R, 2 * R, 2 * R); } } g.restore();
        for (let i = 7; i < 13; i++) for (const v of [0, 0.33, 0.66]) { const p = lp(z[i], z[i + 1], v), o = unit(sub(p, c(3, 11, 0.4))); line(g, [p, add(p, o, 9 * kk), add(p, [o[0] * 14 * kk, o[1] * 14 * kk + 5 * kk])], 3.6 * kk, i % 2 ? '#f0d8b4' : '#a89a98', 0.95, 0.4, 0.2); }
    }

    // ------------------------------------------------------------------------------- small things
    const under = (g, m, h, L, k = 1) => { const x = m.x + L.d[0] * h * 0.1, y = m.y + h * 0.012; g.save(); g.globalCompositeOperation = 'multiply'; g.translate(x, y); g.transform(1, 0, L.d[0] * -0.6, 1, 0, 0); g.scale(1, 0.2); const r = h * 0.24, G = g.createRadialGradient(0, 0, r * 0.1, 0, 0, r); G.addColorStop(0, '#5a3a44'); G.addColorStop(0.55, '#8a6058'); G.addColorStop(1, '#ffffff'); g.globalAlpha = 0.75 * k; g.fillStyle = G; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); };
    // breath: it leaves the mouth, opens and is lost; one every `T` seconds, each person at their own time
    function breath(g, [x, y], h, t, ph, dir, T = 1.5) { const u = (((t / T + ph) % 1) + 1) % 1; if (u > 0.72) return; const k = u / 0.72, e = 1 - (1 - k) ** 2, a = 0.3 * Math.sin(Math.PI * Math.min(1, k * 1.05 + 0.04)) * (1 - 0.35 * k); g.save(); g.globalCompositeOperation = 'screen'; for (const [i, d] of [[0, 0], [1, 0.32], [2, 0.6]]) { const r = h * (0.012 + 0.04 * e) * (1 - 0.2 * i), px = x + dir * h * (0.015 + 0.13 * e * (1 - 0.3 * d)), py = y - h * (0.035 * e * (0.4 + d)) + i * h * 0.008, G = g.createRadialGradient(px, py, 0, px, py, r); G.addColorStop(0, '#d8dcd8'); G.addColorStop(0.5, '#a8b4bc88'); G.addColorStop(1, '#a8b4bc00'); g.globalAlpha = a; g.fillStyle = G; g.fillRect(px - r, py - r, r * 2, r * 2); } g.restore(); }

    // ------------------------------------------------------------------------------- the shot
    Shots.D4 = (g, t, env) => {
        const ln = Path.lane, on = (o) => drawn(t, 2, o);
        // the camera goes with them a little: a slow push towards where the child will be, from the first frame to the last
        const z = 1.012 + 0.016 * (t - T0), cam = (k = 1) => { const q = 1 + (z - 1) * k; g.translate(440, 590); g.scale(q, q); g.translate(-440, -590); };
        g.save(); cam(); ln.back(g, t, env);
        // --- far row
        for (const id in N) { const L = neighbour(id, t).lamp, h = tall(N[id].y); halo(g, t, L, h); }
        for (const id of ['teacher', 'baker', 'postman', 'boy', 'mother', 'woodcutter']) { const o = N[id], q = neighbour(id, t), h = tall(o.y); under(g, o, h * 0.9, { d: [-o.face * 0.7, 0] }, 0.7); cel(g, env, 'n:' + id, q.key, o, o.face, WIDE, (c) => { inSnow(c, id); Neighbours[id].pose(c, q.p); bathe(c, [[o.face * (q.lamp[0] - o.x) / o.s, (q.lamp[1] - o.y) / o.s, 1]], 0.95, 0.8); }); flame(g, t, q.lamp, h); if (id === 'baker' && drawn(t, 2, 0) < 56.12) shawl(g, t, couple(on(0))); }
        // --- the passengers
        const LU = {}, lightsAt = (u) => LU[u] ??= lights(u), Ls = lightsAt(t), who = [['couple', couple, 0], ['violinist', violinist, 1], ['merchant', merchant, 0], ['sailor', sailor, 1], ['nurse', nurse, 0], ['conductor', conductor, 1]], seen = [];
        for (const [id, fn, o] of who) { const u = on(o), q = fn(u), h = 1190 * q.m.s; if (q.m.x < -h * 0.3) continue; q.id = id; q.head = head(q.m, q.w, q.p); q.Ls = lightsAt(u); q.L = q.p.L = lit(q.Ls, ...q.head, h, { reach: id === 'merchant' ? 0.24 : id === 'sailor' ? 0.2 + 0.12 * high(u) : 0.2 }); under(g, q.m, h, F.flip(q.L)); seen.push(q); }
        for (const q of seen) {
            const k = q.id + '@' + q.u.toFixed(3);
            if (q.id === 'couple') { q.a.L = q.L; const h2 = [q.m.x - (q.g2[0] + 60 * q.s2) * q.m.s, q.m.y + (q.g2[1] - 1040 * q.s2) * q.m.s]; q.b.L = lit(q.Ls, ...h2, 1190 * q.m.s); q.h2 = h2; cel(g, env, 'p:couple', k, q.m, -1, BOX, (c) => { c.save(); c.translate(...q.g1); Passengers.couple1.pose(c, q.a); c.restore(); c.save(); c.translate(...q.g2); Passengers.couple2.pose(c, q.b); c.restore(); bathe(c, near(q.Ls, q.m), q.L.w); }); if (q.u >= 56.12) shawl(g, t, q); }
            else if (q.id === 'sailor') { const hc = [q.m.x + 60 * q.m.s, q.m.y - 1180 * q.m.s]; q.hc = hc; const Lc = lit(q.Ls, ...hc, 1190 * q.m.s, { reach: 0.2 + 0.14 * high(q.u) }); cel(g, env, 'p:sailor', k, q.m, -1, BOX, (c) => { drawSailor(c, q, Lc); bathe(c, near(q.Ls, q.m), (q.L.w + Lc.w) / 2); }); }
            else cel(g, env, 'p:' + q.id, k, q.m, -1, BOX, (c) => { Passengers[q.id].pose(c, q.p); bathe(c, near(q.Ls, q.m), q.L.w, q.id === 'conductor' ? 0.5 : q.id === 'nurse' ? 0.75 : 1, q.id === 'violinist' ? 0.34 : 0.62); });
            const h = 1190 * q.m.s, w = Math.max(0, q.L.w - 0.45); P.glow(g, q.head[0] - 0.05 * h, q.head[1] + 0.04 * h, h * 0.3, '#ff9a48', 0.42 * w);
        }
        for (const q of seen) { const h = 1190 * q.m.s, i = ['couple', 'violinist', 'merchant', 'sailor', 'nurse', 'conductor'].indexOf(q.id); const b = mouthOf(Passengers[q.id === 'couple' ? 'couple1' : q.id].D, q.p); if (q.id !== 'conductor') breath(g, [q.m.x - (b[0] + (q.g1?.[0] ?? 0)) * q.m.s, q.m.y + (b[1] + (q.g1?.[1] ?? 0)) * q.m.s], h, t, i * 0.37, -1, 1.3 + 0.12 * i); }
        for (const [id, ph] of [['mother', 0.2], ['boy', 0.9], ['postman', 0.5]]) { const o = N[id], h = tall(o.y), b = mouthOf(Neighbours[id].D, neighbour(id, t).p); breath(g, [o.x + o.face * b[0] * o.s, o.y + b[1] * o.s], h, t, ph, o.face, 1.8); }
        // --- the near row
        ln.near(g, t, env); for (const b of BACKS) halo(g, t, backLamp(b), tall(b.y), b.who === 'smith' ? 0.34 : 0.9);
        for (const b of BACKS) { const u = drawn(t, 6, b.o), q = backPose(b, u); under(g, b, tall(b.y) * 0.9, { d: [0.7, 0] }, 0.7); cel(g, env, 'b:' + b.who, b.who + '@' + u.toFixed(3), b, -1, WIDE, (c) => { inSnow(c, b.who, -4); backs[b.who].pose(c, q); const k = env.k * b.s; rim(c, 26 * k, 13 * k, 9 * k, '#e8843a', 0.6); rim(c, 9 * k, 5 * k, 2 * k, '#ffd08a', 0.85); }); flame(g, t, backLamp(b), tall(b.y), 0.8); }
        Film.snow(g, t, env, { n: 210, wind: 0.26, fall: 0.5, near: 5, seed: 'lane', avoid: seen.flatMap((q) => [[q.head[0], q.head[1], 60, 70], ...(q.hc ? [[q.hc[0], q.hc[1], 60, 70]] : []), ...(q.h2 ? [[q.h2[0], q.h2[1], 40, 50]] : [])]), warm: Ls.map(([x, y]) => [x, y, 120]) });
        g.restore();
        g.save(); cam(1.8); ln.front(g, t, env); g.restore();
    };
    const halo = (g, t, [x, y], h, k = 1) => { const f = Film.flick(t, x); P.glow(g, x, y, h * 1.15, '#ff8a2c', 0.32 * k * f); P.glow(g, x, y, h * 0.42, '#ffb055', 0.5 * k * f); };
    const flame = (g, t, [x, y], h, k = 1) => { const f = Film.flick(t, x); P.glow(g, x, y, h * 0.3, '#ff9030', 0.5 * k * f); P.glow(g, x, y, h * 0.13, '#ffb84e', 0.75 * k * f); P.glow(g, x, y, h * 0.045, '#ffe9a8', 0.9 * k * f); };

    // ------------------------------------------------------------------------------- dev/lane/scene.js
    root.Lane = { W, N, go, track, dev(g, t, env) {
        const G = g.createLinearGradient(0, 0, 0, 900); G.addColorStop(0, '#174570'); G.addColorStop(1, '#b8743a'); g.fillStyle = G; g.fillRect(0, 0, 1600, 900); const n = Math.floor(t + 1e-6), at = (x, y, s, fn, m = 1) => { g.save(); g.translate(x, y); g.scale(s * m, s); fn(g); g.restore(); }, L = F.light({ to: [0.8, 0.1], w: 1 });
        if (n === 0) [54.2, 55.7, 57.4].forEach((u, i) => { const q = sailor(u); q.p.L = L; at(330 + i * 500, 860, 0.56, (c) => drawSailor(c, q, L), -1); });
        if (n === 1) BACKS.forEach((b, i) => at(200 + i * 400, 860, 0.62, (c) => { const o = document.createElement('canvas'); o.width = c.canvas.width; o.height = c.canvas.height; const q = o.getContext('2d'); q.setTransform(c.getTransform()); backs[b.who].pose(q, backPose(b, 55)); const k = env.k * 0.62; rim(q, 26 * k, 13 * k, 9 * k, '#e8843a', 0.6); rim(q, 9 * k, 5 * k, 2 * k, '#ffd08a', 0.85); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, 0, 0); c.restore(); }, -1));
        if (n === 5) [56.2, 56.42, 56.7, 57.4].forEach((u, i) => { memo.baker = null; const q = couple(u); q.a.L = q.b.L = q.L = F.light({ to: [-0.8, 0.1], w: 0.9 }); g.save(); g.beginPath(); g.rect(i * 400, 0, 398, 900); g.clip(); g.translate(230 + i * 400, 830); g.scale(3.3, 3.3); g.translate(-q.m.x, -q.m.y); const b = N.baker; g.save(); g.translate(b.x, b.y); g.scale(b.s, b.s); Neighbours.baker.pose(g, neighbour('baker', u).p); g.restore(); g.save(); g.translate(q.m.x, q.m.y); g.scale(-q.m.s, q.m.s); g.save(); g.translate(...q.g1); Passengers.couple1.pose(g, q.a); g.restore(); g.translate(...q.g2); Passengers.couple2.pose(g, q.b); g.restore(); shawl(g, u, q); g.restore(); });
        if (n === 2) [54.3, 54.46, 54.7, 55.1].forEach((u, i) => { memo.postman = null; const q = neighbour('postman', u); at(160 + i * 390, 860, 0.58, (c) => Neighbours.postman.pose(c, q.p)); });
        if (n === 3) [54.5, 55.02, 55.4, 57.1].forEach((u, i) => { memo.boy = null; const q = neighbour('boy', u); at(160 + i * 390, 860, 0.9, (c) => Neighbours.boy.pose(c, q.p)); });
        if (n === 4) [54.5, 55.4, 55.95, 56.55].forEach((u, i) => { const q = merchant(u); q.p.L = L; at(230 + i * 390, 860, 0.62, (c) => Passengers.merchant.pose(c, q.p), -1); });
    } };
})(window);
